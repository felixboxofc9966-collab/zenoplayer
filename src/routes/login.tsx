import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep old bookmarks working, but there is no account or login flow anymore.
export const Route = createFileRoute("/login")({
  beforeLoad: () => { throw redirect({ to: "/" }); },
});
