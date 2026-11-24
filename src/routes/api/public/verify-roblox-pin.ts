import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/verify-roblox-pin")({
  server: { handlers: {
    POST: async ({ request }) => {
      const { verifyRobloxPin } = await import("@/lib/roblox-webhook.server");
      return verifyRobloxPin(request);
    },
    GET: () => new Response(null, { status: 405, headers: { Allow: "POST" } }),
  } },
});