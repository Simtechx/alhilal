import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadDelay: 0,
    // Hovering a link can reuse the page it just loaded instead of fetching it again.
    defaultPreloadStaleTime: 30_000,
  });

  return router;
};
