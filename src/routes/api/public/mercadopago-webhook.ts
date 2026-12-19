import { createFileRoute } from "@tanstack/react-router";
import { syncVerifiedPayment } from "@/lib/mercadopago.server";

async function hmacHex(secret: string, message: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Mercado Pago signs notifications (x-signature: ts=...,v1=...). We verify the
// signature before acting, then still re-fetch the payment from Mercado Pago.
export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["MERCADOPAGO_WEBHOOK_SECRET"];
        if (!secret) return new Response("not configured", { status: 503 });
        const url = new URL(request.url);
        const id = url.searchParams.get("data.id") ?? url.searchParams.get("id");
        if (!id || !/^\d{1,30}$/.test(id)) return new Response("bad request", { status: 400 });
        const parts = Object.fromEntries((request.headers.get("x-signature") ?? "").split(",").map((p) => p.trim().split("=", 2) as [string, string]));
        const ts = parts["ts"]; const v1 = parts["v1"];
        const requestId = request.headers.get("x-request-id") ?? "";
        if (!ts || !v1) return new Response("unauthorized", { status: 401 });
        const manifest = `id:${id.toLowerCase()};${requestId ? `request-id:${requestId};` : ""}ts:${ts};`;
        if (!safeEqual(await hmacHex(secret, manifest), v1.toLowerCase())) return new Response("unauthorized", { status: 401 });
        await syncVerifiedPayment(id);
        return new Response("ok");
      },
    },
  },
});
