import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: auth guards need a live
// session, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    { path: "/", routeId: "/" },
    { path: "/auth", routeId: "/auth" },
    { path: "/signup", routeId: "/signup" },
    { path: "/app", routeId: "/_authenticated/app" },
  ])("matches $path to its page", ({ path, routeId }) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).toBe(routeId);
  });
});
