import { describe, expect, it } from "vitest";
import { formatEth, formatTotal, shortAddress, shortHash } from "./format";

describe("formatEth", () => {
  it("shows zero", () => {
    expect(formatEth(0n)).toBe("0 ETH");
  });

  it("shows whole ether without decimals", () => {
    expect(formatEth(10n ** 18n)).toBe("1 ETH");
  });

  it("shows fractions in full", () => {
    expect(formatEth(8n * 10n ** 17n)).toBe("0.8 ETH");
    expect(formatEth(1n)).toBe("0.000000000000000001 ETH");
  });

  it("never rounds", () => {
    expect(formatEth(1_234_567_890_123_456_789n)).toBe(
      "1.234567890123456789 ETH",
    );
  });
});

describe("shortAddress", () => {
  it("keeps the first six and last four characters", () => {
    expect(shortAddress("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266")).toBe(
      "0xf39F…2266",
    );
  });

  it("returns anything that is not an address unchanged", () => {
    expect(shortAddress("not an address")).toBe("not an address");
  });
});

describe("formatTotal", () => {
  it("adds every milestone, whatever its state", () => {
    const ETH = 10n ** 18n;
    expect(
      formatTotal([
        { id: 0, amount: ETH, state: "Paid", submittedAt: 1n },
        { id: 1, amount: ETH / 2n, state: "Cancelled", submittedAt: 0n },
      ]),
    ).toBe("1.5 ETH");
  });

  it("shows zero for no milestones", () => {
    expect(formatTotal([])).toBe("0 ETH");
  });
});

describe("shortHash", () => {
  it("keeps the start and the end of a transaction hash", () => {
    expect(shortHash(`0x${"ab".repeat(32)}`)).toBe("0xabababab…abababab");
  });

  it("leaves a short value alone", () => {
    expect(shortHash("0xabc")).toBe("0xabc");
  });
});
