import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/check-robux-test-order")({
  server: { handlers: {
    POST: async ({ request }) => {
      const { checkRobuxTestOrder } = await import("@/lib/robux-test.server");
      return checkRobuxTestOrder(request);
    },
    GET: () => new Response(null, { status: 405, headers: { Allow: "POST" } }),
  } },
});
