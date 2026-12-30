export interface Deployment {
  readonly chainId: number;
  readonly name: string;
  readonly address: string | null;
}

const deployments: readonly Deployment[] = [
  {
    chainId: 31337,
    name: "Hardhat local",
    address: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  },
  {
    chainId: 11155111,
    name: "Sepolia testnet",
    address: "0xd5f47C81d306E2E4D0A5f32FE9537c7470Fa1Ae7",
  },
];

export const TARGET_CHAIN_ID = import.meta.env.DEV ? 31337 : 11155111;

export function getDeployment(chainId: number): Deployment | null {
  return deployments.find((item) => item.chainId === chainId) ?? null;
}
