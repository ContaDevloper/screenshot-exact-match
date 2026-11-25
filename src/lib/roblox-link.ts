import { z } from "zod";

// Set the verification game's Place ID here. No unrelated game is used as a fallback.
export const ROBLOX_PLACE_ID: string | null = "111761565407129";
export const PIN_TTL_SECONDS = 300;
export const robloxPinPayload = z.object({
  pin_code: z.string().regex(/^[0-9]{6}$/),
  roblox_user_id: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  roblox_username: z.string().regex(/^[A-Za-z0-9_]{3,20}$/),
}).strict();

export function secondsRemaining(expiresAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
}

export async function matchesSharedSecret(received: string | null, expected: string | undefined) {
  if (!received || !expected) return false;
  const encode = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encode.encode(received)),
    crypto.subtle.digest("SHA-256", encode.encode(expected)),
  ]);
  const first = new Uint8Array(a);
  const second = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < first.length; i++) difference |= (first[i] ?? 0) ^ (second[i] ?? 0);
  return difference === 0;
}