import { describe, expect, it } from "vitest";
import { matchesSharedSecret, robloxPinPayload, secondsRemaining, PIN_TTL_SECONDS } from "@/lib/roblox-link";

describe("Roblox PIN linking", () => {
  it("accepts only exactly six numeric PIN digits, including leading zeroes", () => {
    const player = { roblox_user_id: 12345, roblox_username: "Player_Name" };
    expect(robloxPinPayload.safeParse({ ...player, pin_code: "012345" }).success).toBe(true);
    for (const pin_code of ["12345", "1234567", "abcdef"]) expect(robloxPinPayload.safeParse({ ...player, pin_code }).success).toBe(false);
  });
  it("counts down a five-minute lifetime and never goes below zero", () => {
    const now = Date.parse("2026-11-24T03:06:00Z");
    expect(PIN_TTL_SECONDS).toBe(300);
    expect(secondsRemaining("2026-11-24T03:11:00Z", now)).toBe(300);
    expect(secondsRemaining("2026-11-24T03:11:00Z", now + 300000)).toBe(0);
    expect(secondsRemaining("2026-11-24T03:11:00Z", now + 301000)).toBe(0);
  });
  it("rejects missing or incorrect shared authentication", async () => {
    expect(await matchesSharedSecret(null, "test-only")).toBe(false);
    expect(await matchesSharedSecret("test-only", undefined)).toBe(false);
    expect(await matchesSharedSecret("incorrect", "test-only")).toBe(false);
    expect(await matchesSharedSecret("test-only", "test-only")).toBe(true);
  });
  it("rejects claimed site identity and invalid Roblox IDs", () => {
    expect(robloxPinPayload.safeParse({ pin_code: "123456", roblox_user_id: 0, roblox_username: "Player" }).success).toBe(false);
    expect(robloxPinPayload.safeParse({ pin_code: "123456", roblox_user_id: 12345, roblox_username: "Player", user_id: "other" }).success).toBe(false);
  });
});