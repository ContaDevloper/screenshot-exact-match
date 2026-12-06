import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/confirm-robux-test-order")({
  server: { handlers: {
    POST: async ({ request }) => {
      const { confirmRobuxTestOrder } = await import("@/lib/robux-test.server");
      return confirmRobuxTestOrder(request);
    },
    GET: () => new Response(null, { status: 405, headers: { Allow: "POST" } }),
  } },
});
