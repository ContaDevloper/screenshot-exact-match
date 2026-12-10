import { describe, expect, it } from "vitest";
import { canDownloadRobux, commissionFor, requirePurchaseConnection, sellerTakeHomeFor } from "@/lib/marketplace";
import { isRobuxTestProduct, ROBUX_TEST_GAME_PASS_ID, ROBUX_TEST_PRICE, robuxTestConfirmationPayload } from "@/lib/robux-test";

describe("Marketplace rules", () => {
  it("allocates 10% of net Roblox proceeds, not the gross pass price", () => {
    expect(commissionFor(700)).toBe(70);
    expect(commissionFor(701)).toBe(70.1);
    expect(() => commissionFor(-1)).toThrow();
  });
  it("desconta o 10% do divulgador da parte do vendedor em vendas indicadas", () => {
    expect(sellerTakeHomeFor(700)).toBe(630);
    expect(sellerTakeHomeFor(700, true)).toBe(560);
    expect(() => sellerTakeHomeFor(-1)).toThrow();
  });
  it("blocks download until payment has been confirmed", () => {
    expect(canDownloadRobux({ buyer_id: "buyer", status: "pending", paid_at: null }, "buyer")).toBe(false);
    expect(canDownloadRobux({ buyer_id: "buyer", status: "paid", paid_at: null }, "buyer")).toBe(false);
    expect(canDownloadRobux({ buyer_id: "buyer", status: "paid", paid_at: "2026-11-16" }, "buyer")).toBe(true);
  });
  it("never gives another buyer or seller access to the purchaser's download", () => {
    expect(canDownloadRobux({ buyer_id: "buyer", status: "paid", paid_at: "2026-11-16" }, "seller")).toBe(false);
    expect(canDownloadRobux(null, "buyer")).toBe(false);
  });
  it("cannot start a real purchase before the Roblox connection is validated", () => {
    expect(() => requirePurchaseConnection()).toThrow();
  });
  it("pins the admin-only fixture to Flying Wood at exactly 15 Robux", () => {
    expect(ROBUX_TEST_GAME_PASS_ID).toBe("1793239396");
    expect(ROBUX_TEST_PRICE).toBe(15);
    expect(isRobuxTestProduct({ slug: "teste-flying-wood", game_pass_id: "1793239396", price_robux: 15, file_path: "private/test.rbxmx", active: false })).toBe(true);
    expect(isRobuxTestProduct({ slug: "teste-flying-wood", game_pass_id: "1793239396", price_robux: 20, file_path: "private/test.rbxmx", active: false })).toBe(false);
  });
  it("cannot enable the test fixture as a public catalog product", () => {
    expect(isRobuxTestProduct({ slug: "teste-flying-wood", game_pass_id: "1793239396", price_robux: 15, file_path: "private/test.rbxmx", active: true })).toBe(false);
    expect(isRobuxTestProduct({ slug: "teste-flying-wood", game_pass_id: "1793239396", price_robux: 15, file_path: null, active: false })).toBe(false);
  });
  it("accepts only the verified player and pass fields from the game server", () => {
    expect(robuxTestConfirmationPayload.safeParse({ roblox_user_id: 1802541842, game_pass_id: "1793239396" }).success).toBe(true);
    expect(robuxTestConfirmationPayload.safeParse({ roblox_user_id: 1802541842, game_pass_id: "1793239396", buyer_id: "claimed" }).success).toBe(false);
    expect(robuxTestConfirmationPayload.safeParse({ roblox_user_id: -1, game_pass_id: "1793239396" }).success).toBe(false);
  });
});
import { sellerStats } from "@/components/SellerStats";
describe("painel do vendedor", () => {
  it("soma vendas e separa comissão de 10% pendente e repassada", () => {
    const s = sellerStats([
      { product_id: "a", price_robux: 1000, net_robux: 700, settlement_status: "pending", created_at: new Date().toISOString(), products: { name: "A" } },
      { product_id: "a", price_robux: 1000, net_robux: 700, settlement_status: "confirmed", created_at: new Date().toISOString(), products: { name: "A" } },
    ], [{ status: "approved", name: "A" }]);
    expect([s.count, s.gross, s.net, s.commissionDue, s.commissionPaid, s.published]).toEqual([2, 2000, 1400, 70, 70, 1]);
  });
});
