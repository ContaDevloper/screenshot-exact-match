import { z } from "zod";
import { commissionFor } from "./marketplace";

export const PROMOTER_GROUP_ID = "32646818";
export const PROMOTER_GROUP_URL = "https://www.roblox.com/pt/communities/32646818/Loja-da-capivara#!/about";

export function promoterCommission(sale: { status: string; paid_at: string | null; net_robux: number | null; promoter_group_id: string | null }) {
  if (sale.status !== "paid" || !sale.paid_at || sale.net_robux === null || sale.promoter_group_id !== PROMOTER_GROUP_ID) return 0;
  return commissionFor(sale.net_robux);
}

export const promoterActionSchema = z.discriminatedUnion("action", [
  z.object({ id: z.string().uuid(), action: z.literal("assign") }).strict(),
  z.object({ id: z.string().uuid(), action: z.literal("remove") }).strict(),
  z.object({ id: z.string().uuid(), action: z.literal("settle"), reference: z.string().trim().min(3).max(500), confirmed: z.literal(true) }).strict(),
]);