import { describe, expect, it } from "vitest";
import {
  type NewProjectForm,
  liveTotal,
  parseAmount,
  validateNewProject,
} from "./newProject";

const account = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const freelancer = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const arbiter = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const ETH = 10n ** 18n;

const valid: NewProjectForm = {
  title: "  Logo redesign  ",
  freelancer,
  arbiter,
  amounts: ["1", "0.5"],
};

function errorsOf(form: NewProjectForm): readonly string[] {
  const result = validateNewProject(form, account);
  return result.ok ? [] : Object.keys(result.errors);
}

describe("parseAmount", () => {
  it.each([
    ["0.5", ETH / 2n],
    ["0,5", ETH / 2n],
    [" 1 ", ETH],
  ])("reads %j", (text, wei) => {
    expect(parseAmount(text)).toBe(wei);
  });

  it.each([[""], ["abc"], ["0"], ["-1"], ["1e3"], ["0.0000000000000000001"]])(
    "rejects %j",
    (text) => {
      expect(parseAmount(text)).toBe(null);
    },
  );
});

describe("liveTotal", () => {
  it("adds the amounts that can be read", () => {
    expect(liveTotal(["1", "abc", "0.5"])).toBe(ETH + ETH / 2n);
  });
});

describe("validateNewProject", () => {
  it("accepts a valid form and cleans it up", () => {
    const result = validateNewProject(
      { ...valid, freelancer: freelancer.toLowerCase() },
      account,
    );
    expect(result).toEqual({
      ok: true,
      input: {
        title: "Logo redesign",
        freelancer,
        arbiter,
        amounts: [ETH, ETH / 2n],
      },
    });
  });

  it("needs a title", () => {
    expect(errorsOf({ ...valid, title: "   " })).toEqual(["title"]);
  });

  it("counts the title in bytes, like the contract", () => {
    expect(errorsOf({ ...valid, title: "å".repeat(50) })).toEqual([]);
    expect(errorsOf({ ...valid, title: "å".repeat(51) })).toEqual(["title"]);
  });

  it.each([
    ["0x123", "freelancer"],
    ["0x0000000000000000000000000000000000000000", "freelancer"],
    [account.toLowerCase(), "freelancer"],
  ])("rejects the freelancer %s", (value, field) => {
    expect(errorsOf({ ...valid, freelancer: value })).toEqual([field]);
  });

  it.each([[freelancer], [account]])("rejects the arbiter %s", (value) => {
    expect(errorsOf({ ...valid, arbiter: value })).toEqual(["arbiter"]);
  });

  it("points at the milestone row that is wrong", () => {
    expect(errorsOf({ ...valid, amounts: ["1", "0"] })).toEqual(["amount-1"]);
  });

  it.each([[[]], [Array.from({ length: 11 }, () => "1")]])(
    "needs between 1 and 10 milestones",
    (amounts) => {
      expect(errorsOf({ ...valid, amounts })).toEqual(["milestones"]);
    },
  );

  it("lists the errors in the order of the fields", () => {
    expect(
      errorsOf({ title: "", freelancer: "x", arbiter: "y", amounts: ["0"] }),
    ).toEqual(["title", "freelancer", "arbiter", "amount-0"]);
  });
});
