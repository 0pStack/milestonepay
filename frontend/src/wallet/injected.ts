import type { Eip1193Provider } from "ethers";

type WalletEvent = "accountsChanged" | "chainChanged";

export interface InjectedProvider extends Eip1193Provider {
  on(event: WalletEvent, listener: () => void): void;
  removeListener(event: WalletEvent, listener: () => void): void;
}

declare global {
  interface Window {
    ethereum?: unknown;
  }
}

function isInjectedProvider(value: unknown): value is InjectedProvider {
  return (
    typeof value === "object" &&
    value !== null &&
    "request" in value &&
    typeof value.request === "function" &&
    "on" in value &&
    typeof value.on === "function" &&
    "removeListener" in value &&
    typeof value.removeListener === "function"
  );
}

export function getInjectedProvider(): InjectedProvider | null {
  if (typeof window === "undefined") {
    return null;
  }
  const candidate = window.ethereum;
  return isInjectedProvider(candidate) ? candidate : null;
}
