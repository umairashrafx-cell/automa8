import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // The page scrolls smoothly to anchors, but a new page should simply start at the top.
    scrollRestorationBehavior: "instant",
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultViewTransition: true,
    // Show a screen's loading state quickly, and never for less than a readable moment.
    defaultPendingMs: 200,
    defaultPendingMinMs: 300,
  });

  return router;
};
