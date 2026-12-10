import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const MP = "https://api.mercadopago.com/v1/payments";

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ productId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: product } = await context.supabase
      .from("products").select("id,name,price_cents").eq("id", data.productId).maybeSingle();
    if (!product) throw new Error("Produto não encontrado");
    const token = process.env["MERCADOPAGO_ACCESS_TOKEN"];
    if (!token) throw new Error("Pagamento Pix ainda não configurado pela loja.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({ user_id: context.userId, product_id: product.id, amount_cents: product.price_cents })
      .select("id").single();
    if (error) throw error;

    const email = (context.claims as { email?: string }).email ?? "cliente@nrgloja.com";
    const res = await fetch(MP, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": order.id },
      body: JSON.stringify({
        transaction_amount: product.price_cents / 100,
        description: product.name,
        payment_method_id: "pix",
        external_reference: order.id,
        payer: { email },
      }),
    });
    const pay = await res.json();
    if (!res.ok) {
      console.error("MP error", pay);
      await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", order.id);
      throw new Error("Não foi possível gerar o Pix. Tente novamente.");
    }
    const tx = pay.point_of_interaction?.transaction_data ?? {};
    await supabaseAdmin.from("orders").update({
      mp_payment_id: String(pay.id), qr_code: tx.qr_code ?? null, qr_code_base64: tx.qr_code_base64 ?? null,
    }).eq("id", order.id);
    return { orderId: order.id };
  });

export const getOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    // Só o dono do pedido (e o admin) consegue lê-lo, e a sincronização abaixo
    // fica amarrada a esse mesmo pedido: o pagamento devolvido pelo Mercado Pago
    // precisa ter external_reference igual a este pedido. Nenhum valor vindo do
    // cliente decide o status — quem decide é a resposta da API do Mercado Pago.
    const { data: order } = await context.supabase
      .from("orders").select("*, products(name,slug,cover_url)")
      .eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!order) throw new Error("Pedido não encontrado");
    if (order.status === "pending" && order.mp_payment_id) {
      const status = await syncPayment(order.mp_payment_id, order.id);
      if (status) order.status = status;
    }
    return order;
  });

export async function syncPayment(paymentId: string, expectedOrderId?: string): Promise<string | null> {
  const token = process.env["MERCADOPAGO_ACCESS_TOKEN"];
  if (!token) return null;
  const res = await fetch(`${MP}/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  const pay = await res.json();
  const map: Record<string, string> = { approved: "paid", rejected: "failed", cancelled: "failed", expired: "failed" };
  const status = map[pay.status];
  if (!status || !pay.external_reference) return null;
  // Chamada pelo comprador: o pagamento tem de pertencer ao pedido que ele abriu.
  if (expectedOrderId && pay.external_reference !== expectedOrderId) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("orders")
    .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null })
    .eq("id", pay.external_reference).eq("mp_payment_id", String(pay.id)).eq("status", "pending");
  return status;
}

export const getDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orderId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase
      .from("orders").select("status, user_id, products(file_path)").eq("id", data.orderId).maybeSingle();
    if (!order || order.user_id !== context.userId || order.status !== "paid") throw new Error("Acesso negado");
    const path = order.products?.file_path;
    if (!path) throw new Error("Arquivo ainda não disponível. Fale com o suporte.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage.from("product-files").createSignedUrl(path, 300, { download: true });
    if (error) throw error;
    return { url: signed.signedUrl };
  });
