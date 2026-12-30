import type { ReactElement } from "react";
import { getDeployment } from "../contract/deployments";
import { walletCopy } from "../content/site";
import { shortAddress } from "../lib/format";
import { useWallet } from "../wallet/walletContext";
import { PlateButton } from "./PlateButton";

export function WalletButton(): ReactElement {
  const { wallet, busy, connect } = useWallet();

  if (wallet.status === "unavailable") {
    return (
      <a className="wallet-chip inline-link" href={walletCopy.installUrl}>
        {walletCopy.install}
      </a>
    );
  }

  if (wallet.status === "disconnected") {
    return (
      <PlateButton
        variant="ghost"
        small
        disabled={busy}
        onClick={() => void connect()}
      >
        {busy ? walletCopy.waiting : walletCopy.connect}
      </PlateButton>
    );
  }

  const network =
    getDeployment(wallet.chainId)?.name ?? walletCopy.unsupportedNetwork;

  return (
    <p className="wallet-chip">
      <span className="wallet-chip__network">{network}</span>
      <span className="mono">{shortAddress(wallet.account)}</span>
    </p>
  );
}
