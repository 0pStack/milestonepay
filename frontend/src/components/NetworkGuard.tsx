import type { ReactElement, ReactNode } from "react";
import { TARGET_CHAIN_ID, getDeployment } from "../contract/deployments";
import { walletCopy } from "../content/site";
import { useWallet } from "../wallet/walletContext";
import { ButtonFace } from "./ButtonFace";
import { PlateButton } from "./PlateButton";

interface NetworkGuardProps {
  disconnectedHeading: string;
  disconnectedText: string;
  children?: ReactNode;
}

interface NoticeProps {
  heading: string;
  text: string;
  children?: ReactNode;
}

function Notice({ heading, text, children }: NoticeProps): ReactElement {
  return (
    <>
      <h2 className="app-sheet__empty-heading">{heading}</h2>
      <p className="app-sheet__empty-text">{text}</p>
      {children}
    </>
  );
}

export function NetworkGuard({
  disconnectedHeading,
  disconnectedText,
  children,
}: NetworkGuardProps): ReactNode {
  const { wallet, escrow, busy, connect, switchNetwork } = useWallet();

  if (wallet.status === "unavailable") {
    return (
      <Notice
        heading={walletCopy.unavailableHeading}
        text={walletCopy.unavailableText}
      >
        <a className="btn btn--solid" href={walletCopy.installUrl}>
          <ButtonFace label={walletCopy.install} />
        </a>
      </Notice>
    );
  }

  if (wallet.status === "disconnected") {
    return (
      <Notice heading={disconnectedHeading} text={disconnectedText}>
        <PlateButton disabled={busy} onClick={() => void connect()}>
          {busy ? walletCopy.waiting : walletCopy.connect}
        </PlateButton>
      </Notice>
    );
  }

  if (wallet.chainId !== TARGET_CHAIN_ID) {
    const target = getDeployment(TARGET_CHAIN_ID)?.name ?? "";
    return (
      <Notice
        heading={walletCopy.wrongNetworkHeading}
        text={walletCopy.wrongNetworkText}
      >
        <PlateButton disabled={busy} onClick={() => void switchNetwork()}>
          {`${walletCopy.switchTo} ${target}`}
        </PlateButton>
      </Notice>
    );
  }

  if (escrow === null) {
    return (
      <Notice
        heading={walletCopy.notDeployedHeading}
        text={walletCopy.notDeployedText}
      />
    );
  }

  return (
    children ?? (
      <Notice heading={walletCopy.readyHeading} text={walletCopy.readyText} />
    )
  );
}
