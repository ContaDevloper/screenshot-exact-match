import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { promoterActionSchema } from "./promoters";

export const getPromoterSales = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ page: z.number().int().min(0).max(100000) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Acesso negado");
    const { data: sales, count, error } = await context.supabase.from("robux_sales")
      .select("id,created_at,paid_at,status,price_robux,net_robux,commission_robux,promoter_group_id,promoter_commission_robux,promoter_settlement_reference,promoter_settled_at,products(name)", { count: "exact" })
      .eq("status", "paid").not("paid_at", "is", null).not("net_robux", "is", null)
      .order("created_at", { ascending: false }).order("id").range(data.page * 25, data.page * 25 + 24);
    if (error) throw new Error("Não foi possível carregar as vendas.");
    return { sales: sales ?? [], count: count ?? 0 };
  });

export const managePromoterSale = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => promoterActionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("manage_promoter_sale", {
      _sale_id: data.id, _action: data.action,
      ...(data.action === "settle" ? { _reference: data.reference } : {}),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });