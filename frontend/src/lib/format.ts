import { formatEther, isAddress } from "ethers";
import type { Milestone } from "../contract/types";

export function formatEth(wei: bigint): string {
  const ether = formatEther(wei);
  return `${ether.endsWith(".0") ? ether.slice(0, -2) : ether} ETH`;
}

export function formatTotal(milestones: readonly Milestone[]): string {
  return formatEth(milestones.reduce((sum, item) => sum + item.amount, 0n));
}

export function shortAddress(address: string): string {
  return isAddress(address)
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : address;
}

export function shortHash(hash: string): string {
  return hash.length > 20 ? `${hash.slice(0, 10)}…${hash.slice(-8)}` : hash;
}
