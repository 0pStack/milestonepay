import { describe, expect, it } from "vitest";
import { getDeployment } from "./deployments";

describe("getDeployment", () => {
  it("knows the local Hardhat chain", () => {
    expect(getDeployment(31337)?.address).toBe(
      "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    );
  });

  it("knows Sepolia", () => {
    expect(getDeployment(11155111)?.name).toBe("Sepolia testnet");
  });

  it("gives null for any other chain", () => {
    expect(getDeployment(1)).toBe(null);
  });
});
