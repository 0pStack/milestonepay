import { formatEther, isAddress } from "ethers";

export function formatEth(wei: bigint): string {
  const ether = formatEther(wei);
  return `${ether.endsWith(".0") ? ether.slice(0, -2) : ether} ETH`;
}

export function shortAddress(address: string): string {
  return isAddress(address)
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : address;
}
