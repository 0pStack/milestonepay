import type { ReactElement } from "react";
import { useWallet } from "../wallet/walletContext";

export function WalletAlert(): ReactElement | null {
  const { error } = useWallet();

  return error === null ? null : (
    <p className="wallet-alert" role="alert">
      {error}
    </p>
  );
}
