import { describe, expect, it } from "vitest";
import { commissionFor } from "@/lib/marketplace";
import { promoterCommission, promoterActionSchema, PROMOTER_GROUP_ID } from "@/lib/promoters";

const paid = { status: "paid", paid_at: "2026-12-10", net_robux: 700, promoter_group_id: "32646818" };

describe("Comissão manual da Loja da capivara", () => {
  it("destina 10% do líquido de 700 ao grupo 32646818", () => {
    expect(PROMOTER_GROUP_ID).toBe("32646818");
    expect(promoterCommission(paid)).toBe(70);
    expect(promoterCommission({ ...paid, net_robux: 701 })).toBe(70.1);
  });
  it("mantém os 70 do grupo além dos 70 da NRG", () => {
    expect(commissionFor(700)).toBe(70);
    expect(promoterCommission(paid) + commissionFor(700)).toBe(140);
  });
  it("não atribui vendas sem indicação manual ao grupo", () => {
    expect(promoterCommission({ ...paid, promoter_group_id: null })).toBe(0);
    expect(promoterCommission({ ...paid, promoter_group_id: "outro" })).toBe(0);
  });
  it("não calcula comissão de compras pendentes ou sem líquido confirmado", () => {
    expect(promoterCommission({ ...paid, status: "pending" })).toBe(0);
    expect(promoterCommission({ ...paid, paid_at: null })).toBe(0);
    expect(promoterCommission({ ...paid, net_robux: null })).toBe(0);
  });
  it("exige referência e confirmação explícita do repasse manual", () => {
    const id = "026e339d-7cde-43d0-90f4-2395502b5c5d";
    expect(promoterActionSchema.safeParse({ id, action: "settle", reference: "repasse-123", confirmed: true }).success).toBe(true);
    expect(promoterActionSchema.safeParse({ id, action: "settle", reference: "repasse-123", confirmed: false }).success).toBe(false);
    expect(promoterActionSchema.safeParse({ id, action: "settle", reference: "", confirmed: true }).success).toBe(false);
    expect(promoterActionSchema.safeParse({ id, action: "assign", amount: 999 }).success).toBe(false);
  });
});