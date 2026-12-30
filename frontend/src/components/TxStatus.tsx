import { type ReactElement, useEffect, useRef } from "react";
import { txCopy } from "../content/projectCopy";
import { shortHash } from "../lib/format";
import type { TxState } from "../lib/useTransaction";

interface TxStatusProps {
  tx: TxState;
}

function focusWasLost(): boolean {
  const active = document.activeElement;
  return (
    active === null ||
    active === document.body ||
    (active instanceof HTMLButtonElement && active.disabled)
  );
}

function hashOf(tx: TxState): string | null {
  return tx.status === "idle" || tx.status === "signing" ? null : tx.hash;
}

export function TxStatus({ tx }: TxStatusProps): ReactElement {
  const region = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tx.status !== "idle" && focusWasLost()) {
      region.current?.focus();
    }
  }, [tx.status]);

  const hash = hashOf(tx);

  return (
    <div
      ref={region}
      role="status"
      tabIndex={-1}
      className={`tx-status tx-status--${tx.status}`}
    >
      {tx.status !== "idle" && (
        <>
          <p className="tx-status__line">
            <span className="tx-status__label">{tx.label}</span>{" "}
            {txCopy[tx.status]}
          </p>
          {(tx.status === "failed" || tx.status === "unconfirmed") && (
            <p className="tx-status__message">{tx.message}</p>
          )}
          {hash !== null && (
            <p className="tx-status__hash">
              {txCopy.hash} <code title={hash}>{shortHash(hash)}</code>
            </p>
          )}
        </>
      )}
    </div>
  );
}
