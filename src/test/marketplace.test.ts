import { describe, expect, it } from "vitest";
import { canDownloadRobux, commissionFor, requirePurchaseConnection } from "@/lib/marketplace";

describe("Marketplace rules", () => {
  it("allocates 10% of net Roblox proceeds, not the gross pass price", () => {
    expect(commissionFor(700)).toBe(70);
    expect(commissionFor(701)).toBe(70.1);
    expect(() => commissionFor(-1)).toThrow();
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
});