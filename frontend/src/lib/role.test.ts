import { describe, expect, it } from "vitest";
import type { Project } from "../contract/types";
import { getRole } from "./role";

const project: Project = {
  id: 1n,
  client: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  freelancer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  arbiter: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  title: "Logo",
  status: "Active",
};

describe("getRole", () => {
  it.each([
    [project.client, "client"],
    [project.freelancer, "freelancer"],
    [project.arbiter, "arbiter"],
  ])("finds the role of %s", (account, role) => {
    expect(getRole(project, account)).toBe(role);
  });

  it("matches a lowercase account", () => {
    expect(getRole(project, project.freelancer.toLowerCase())).toBe(
      "freelancer",
    );
  });

  it("gives null for a stranger", () => {
    expect(getRole(project, "0x90F79bf6EB2c4f870365E785982E1f101E93b906")).toBe(
      null,
    );
  });

  it("gives null without an account", () => {
    expect(getRole(project, null)).toBe(null);
  });
});
