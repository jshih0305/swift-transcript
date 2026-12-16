import { matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/routes";

// Match routes without rendering: auth guards need a live Supabase session.
describe("App routing", () => {
  it.each([
    { path: "/", expected: undefined, index: true },
    { path: "/auth", expected: "auth", index: false },
    { path: "/signup", expected: "signup", index: false },
    { path: "/app", expected: "app", index: false },
    { path: "/sign-in", expected: "sign-in", index: false },
    { path: "/sign-up", expected: "sign-up", index: false },
    { path: "/does-not-exist", expected: "*", index: false },
  ])("matches $path to its page", ({ path, expected, index }) => {
    const matches = matchRoutes(routes, path);
    const leaf = matches?.at(-1)?.route;

    expect(leaf?.path).toBe(expected);
    expect(Boolean(leaf?.index)).toBe(index);
  });
});
