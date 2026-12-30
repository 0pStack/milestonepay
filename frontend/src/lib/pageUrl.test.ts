import { describe, expect, it } from "vitest";
import { site } from "../content/site";
import { pageUrl } from "./pageUrl";

describe("pageUrl", () => {
  it("uses the production address for the home page", () => {
    expect(pageUrl("/")).toBe("https://milestonepay-seven.vercel.app/");
  });

  it("keeps the path of an inner page", () => {
    expect(pageUrl("/projects/7")).toBe(`${site.url}/projects/7`);
  });

  it("drops a trailing slash so one page has one address", () => {
    expect(pageUrl("/projects/")).toBe(`${site.url}/projects`);
  });
});
