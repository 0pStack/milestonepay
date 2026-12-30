import type { JsonRpcSigner } from "ethers";
import { createContext, useContext } from "react";
import type { Escrow } from "../contract/escrowService";

export type WalletState =
  | { readonly status: "unavailable" }
  | { readonly status: "disconnected" }
  | {
      readonly status: "connected";
      readonly account: string;
      readonly chainId: number;
      readonly signer: JsonRpcSigner;
    };

export interface WalletContextValue {
  readonly wallet: WalletState;
  readonly escrow: Escrow | null;
  readonly error: string | null;
  readonly busy: boolean;
  readonly connect: () => Promise<void>;
  readonly switchNetwork: () => Promise<void>;
}

export const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const value = useContext(WalletContext);
  if (value === null) {
    throw new Error("useWallet must be used inside WalletProvider");
  }
  return value;
}
