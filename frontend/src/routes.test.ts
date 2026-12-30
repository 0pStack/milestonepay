import { matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";
import { routes } from "./routes";

function leafPath(pathname: string): string | undefined {
  const matches = matchRoutes(routes, pathname) ?? [];
  const leaf = matches.at(-1)?.route;
  return leaf?.index ? "index" : leaf?.path;
}

describe("routes", () => {
  it.each([
    ["/", "index"],
    ["/projects", "projects"],
    ["/projects/new", "projects/new"],
    ["/projects/7", "projects/:id"],
    ["/demo", "demo"],
    ["/projects/new/x", "*"],
    ["/somewhere", "*"],
  ])("sends %s to %s", (pathname, expected) => {
    expect(leafPath(pathname)).toBe(expected);
  });
});
