import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canDownloadRobux, requirePurchaseConnection } from "./marketplace";
import { hasChristmasCoupon, withChristmasCoupon } from "./christmas";
import { isRobuxTestProduct } from "./robux-test";

export const MAX_SELLER_FILE_BYTES = 100 * 1024 * 1024;

const listingSchema = z.object({
  name: z.string().trim().min(3).max(120), category: z.enum(["Jogo", "Script", "Mapa", "Interface"]),
  description: z.string().trim().min(10).max(10000), price_robux: z.number().int().positive().max(100000000),
  game_pass_id: z.string().regex(/^[1-9][0-9]{0,19}$/), cover_url: z.string().url().startsWith("https://").or(z.literal("")),
});

export const saveSellerListing = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => listingSchema.parse(d)).handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("seller_listings").insert({ ...data, cover_url: data.cover_url || null, seller_id: context.userId }).select("id").single();
    if (error) throw new Error("Não foi possível salvar o produto.");
    return row;
  });

export const prepareSellerUpload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), name: z.string().max(200).regex(/\.(rbxl|rbxm|rbxmx|zip)$/i), size: z.number().int().positive().max(MAX_SELLER_FILE_BYTES) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: listing } = await context.supabase.from("seller_listings").select("id,seller_id,status").eq("id", data.id).maybeSingle();
    if (!listing || listing.seller_id !== context.userId || listing.status !== "draft") throw new Error("Acesso negado");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const extension = data.name.split(".").pop()?.toLowerCase();
    const path = `seller/${context.userId}/${listing.id}/${crypto.randomUUID()}.${extension}`;
    const { data: signed, error } = await supabaseAdmin.storage.from("product-files").createSignedUploadUrl(path);
    if (error) throw new Error("Não foi possível preparar o envio.");
    const { error: updateError } = await supabaseAdmin.from("seller_listings").update({ file_path: path }).eq("id", listing.id).eq("status", "draft");
    if (updateError) throw new Error("Não foi possível registrar o arquivo.");
    return { path, token: signed.token };
  });

export const submitSellerListing = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    const { data: listing } = await context.supabase.from("seller_listings").select("*").eq("id", data.id).maybeSingle();
    if (!listing || listing.seller_id !== context.userId || listing.status !== "draft" || !listing.file_path) throw new Error("Envie o arquivo antes de pedir a revisão.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const folder = listing.file_path.slice(0, listing.file_path.lastIndexOf("/"));
    const filename = listing.file_path.split("/").pop();
    if (!filename) throw new Error("Arquivo inválido.");
    const { data: objects, error: fileError } = await supabaseAdmin.storage.from("product-files").list(folder, { search: filename });
    const uploaded = objects?.find((f) => f.name === filename);
    if (fileError || !uploaded) throw new Error("O envio do arquivo ainda não terminou.");
    const size = Number((uploaded.metadata as { size?: unknown } | null)?.size ?? NaN);
    if (!Number.isFinite(size) || size > MAX_SELLER_FILE_BYTES) {
      await supabaseAdmin.storage.from("product-files").remove([listing.file_path]);
      await supabaseAdmin.from("seller_listings").update({ file_path: null }).eq("id", listing.id).eq("status", "draft");
      throw new Error("Arquivo maior que 100 MB. Envie um arquivo menor.");
    }
    const { error } = await supabaseAdmin.from("seller_listings").update({ status: "pending" }).eq("id", data.id).eq("seller_id", context.userId).eq("status", "draft");
    if (error) throw new Error("Não foi possível enviar para revisão.");
    return { ok: true };
  });

export const reviewSellerListing = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), approve: z.boolean() }).parse(d)).handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Acesso negado");
    const { data: listing } = await context.supabase.from("seller_listings").select("*").eq("id", data.id).maybeSingle();
    if (!listing || listing.status !== "pending") throw new Error("Produto não está aguardando revisão.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let productId = listing.product_id;
    if (data.approve) {
      if (!listing.file_path) throw new Error("Produto sem arquivo.");
      const { data: product, error } = await supabaseAdmin.from("products").upsert({
        slug: `vendedor-${listing.id}`, name: listing.name, category: listing.category, description: listing.description,
        short_description: listing.description.slice(0, 150), seller_id: listing.seller_id, price_robux: listing.price_robux,
        game_pass_id: listing.game_pass_id, cover_url: listing.cover_url, file_path: listing.file_path, active: true,
      }, { onConflict: "slug" }).select("id").single();
      if (error) throw new Error("Não foi possível publicar o produto.");
      productId = product.id;
    }
    const { error } = await supabaseAdmin.from("seller_listings").update({ status: data.approve ? "approved" : "rejected", product_id: productId }).eq("id", listing.id).eq("status", "pending");
    if (error) throw new Error("Não foi possível concluir a revisão.");
    return { ok: true };
  });

export const recordSettlement = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), reference: z.string().trim().min(3).max(500), confirm: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: sale } = await context.supabase.from("robux_sales").select("*").eq("id", data.id).maybeSingle();
    if (!sale || sale.status !== "paid" || sale.net_robux === null || sale.settlement_status === "confirmed") throw new Error("Repasse indisponível.");
    if (data.confirm) {
      const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
      if (error || !admin) throw new Error("Acesso negado");
      if (sale.settlement_status !== "submitted") throw new Error("O vendedor ainda não informou o repasse.");
    } else if (sale.seller_id !== context.userId) throw new Error("Acesso negado");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("robux_sales").update({ settlement_status: data.confirm ? "confirmed" : "submitted", settlement_reference: data.reference })
      .eq("id", sale.id).eq("settlement_status", sale.settlement_status);
    if (error) throw new Error("Não foi possível registrar o repasse.");
    return { ok: true };
  });

export const startRobuxPurchase = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ productId: z.string().uuid() }).parse(d)).handler(async ({ data, context }): Promise<{ orderId: string }> => {
    const { data: product } = await context.supabase.from("products").select("*").eq("id", data.productId).maybeSingle();
    if (!product || !isRobuxTestProduct(product)) requirePurchaseConnection();
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Acesso negado");
    const { data: rows, error } = await context.supabase.rpc("create_robux_test_order");
    if (error) throw new Error(error.message);
    const order = rows?.[0];
    if (!order) throw new Error("Não foi possível criar o pedido de teste.");
    return { orderId: order.id };
  });

export const getRobuxOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    const { data: sale, error } = await context.supabase.from("robux_sales").select("*,products(name,slug)").eq("id", data.id).maybeSingle();
    if (error || !sale || sale.buyer_id !== context.userId) throw new Error("Pedido não encontrado");
    return sale;
  });

export const getChristmasCoupon = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("products").select("id,features").eq("seller_id", context.userId);
    if (error) throw new Error("Não foi possível carregar o cupom de Natal.");
    const rows = data ?? [];
    return { published: rows.length, enabled: rows.some((p) => hasChristmasCoupon(p.features)) };
  });

export const setChristmasCoupon = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enabled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("products").select("id,features").eq("seller_id", context.userId);
    if (error) throw new Error("Não foi possível carregar seus produtos.");
    if (!rows?.length) throw new Error("Publique um produto para ativar o cupom de Natal.");
    for (const row of rows) {
      const { error: updateError } = await supabaseAdmin.from("products")
        .update({ features: withChristmasCoupon(row.features, data.enabled) }).eq("id", row.id);
      if (updateError) throw new Error("Não foi possível atualizar o cupom de Natal.");
    }
    return { updated: rows.length, enabled: data.enabled };
  });

export const getRobuxDownload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    const { data: sale } = await context.supabase.from("robux_sales").select("*,products(file_path)").eq("id", data.id).maybeSingle();
    if (!canDownloadRobux(sale, context.userId)) throw new Error("Acesso negado");
    const path = sale?.products?.file_path;
    if (!path) throw new Error("Arquivo indisponível.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage.from("product-files").createSignedUrl(path, 300, { download: true });
    if (error) throw new Error("Não foi possível gerar o download.");
    return { url: signed.signedUrl };
  });