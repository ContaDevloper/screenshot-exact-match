import { createFileRoute } from "@tanstack/react-router";
import { syncPayment } from "@/lib/shop.functions";

// Mercado Pago notifies us; we never trust the body — we re-fetch the payment
// from Mercado Pago with our token before changing any order.
export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        let id = url.searchParams.get("data.id") ?? url.searchParams.get("id");
        try {
          const body = await request.json();
          id = body?.data?.id ?? id;
        } catch { /* empty body */ }
        if (id && /^\d{1,30}$/.test(String(id))) await syncPayment(String(id));
        return new Response("ok");
      },
    },
  },
});
