import { writeFile } from "node:fs/promises";
import { Interface } from "ethers";
import hre from "hardhat";

const target = new URL("../../frontend/src/contract/abi.ts", import.meta.url);

const artifact = await hre.artifacts.readArtifact("MilestoneEscrow");
const signatures = new Interface(artifact.abi).format();
const lines = signatures.map((signature) => `  ${JSON.stringify(signature)},`);

await writeFile(
  target,
  `export const milestoneEscrowAbi = [\n${lines.join("\n")}\n] as const;\n`,
);
