import type { JsonRpcSigner, Provider } from "ethers";
import { createContext, useContext } from "react";
import type { Escrow } from "../contract/escrowService";
import type { DemoRole } from "../demo/demoChain";

export type WalletState =
  | { readonly status: "unavailable" }
  | { readonly status: "disconnected" }
  | {
      readonly status: "connected";
      readonly account: string;
      readonly chainId: number;
      readonly signer: JsonRpcSigner;
    };

export interface DemoControls {
  readonly role: DemoRole | null;
  readonly actAs: (role: DemoRole | null) => Promise<void>;
  readonly skipReviewPeriod: () => Promise<boolean>;
}

export interface WalletContextValue {
  readonly wallet: WalletState;
  readonly escrow: Escrow | null;
  readonly error: string | null;
  readonly busy: boolean;
  readonly connect: () => Promise<void>;
  readonly switchNetwork: () => Promise<void>;
  readonly demo: DemoControls | null;
}

export const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const value = useContext(WalletContext);
  if (value === null) {
    throw new Error("useWallet must be used inside WalletProvider");
  }
  return value;
}

export interface ConnectedWallet {
  readonly account: string;
  readonly escrow: Escrow;
  readonly provider: Provider;
}

export function useConnected(): ConnectedWallet {
  const { wallet, escrow } = useWallet();
  if (wallet.status !== "connected" || escrow === null) {
    throw new Error("useConnected must be used inside a ready NetworkGuard");
  }
  return { account: wallet.account, escrow, provider: wallet.signer.provider };
}
