import { describe, expect, it } from "vitest";
import { getDeployment } from "./deployments";

describe("getDeployment", () => {
  it("knows the local Hardhat chain", () => {
    expect(getDeployment(31337)?.address).toBe(
      "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    );
  });

  it("knows the Sepolia deployment", () => {
    expect(getDeployment(11155111)).toEqual({
      chainId: 11155111,
      name: "Sepolia testnet",
      address: "0xd5f47C81d306E2E4D0A5f32FE9537c7470Fa1Ae7",
    });
  });

  it("gives null for any other chain", () => {
    expect(getDeployment(1)).toBe(null);
  });
});
