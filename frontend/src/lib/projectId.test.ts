import { describe, expect, it } from "vitest";
import { parseProjectId } from "./projectId";

describe("parseProjectId", () => {
  it.each([
    ["1", 1n],
    ["42", 42n],
    ["9007199254740993", 9007199254740993n],
  ])("accepts %s", (input, expected) => {
    expect(parseProjectId(input)).toBe(expected);
  });

  it.each(["0", "-1", "1.5", "1e3", "abc", "", " 7", "07", "+3", "0x10"])(
    "rejects %j",
    (input) => {
      expect(parseProjectId(input)).toBeNull();
    },
  );

  it("rejects a missing id", () => {
    expect(parseProjectId(undefined)).toBeNull();
  });

  it("accepts the largest uint256", () => {
    const max = 2n ** 256n - 1n;
    expect(parseProjectId(max.toString())).toBe(max);
  });

  it("rejects a value above uint256", () => {
    expect(parseProjectId((2n ** 256n).toString())).toBeNull();
  });
});
