import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep previously published checkout links useful without any payment code.
export const Route = createFileRoute("/_authenticated/checkout/$id")({
  beforeLoad: () => {
    throw redirect({ to: "/conta", statusCode: 301 });
  },
});
