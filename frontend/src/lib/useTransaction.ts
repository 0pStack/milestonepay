import { useCallback, useRef, useState } from "react";
import { TransactionPendingError, errorMessage } from "../contract/errors";
import type { OnSent } from "../contract/escrowService";

export type TxState =
  | { readonly status: "idle" }
  | { readonly status: "signing"; readonly label: string }
  | { readonly status: "mining"; readonly label: string; readonly hash: string }
  | {
      readonly status: "confirmed";
      readonly label: string;
      readonly hash: string | null;
    }
  | {
      readonly status: "unconfirmed";
      readonly label: string;
      readonly message: string;
      readonly hash: string;
    }
  | {
      readonly status: "failed";
      readonly label: string;
      readonly message: string;
      readonly hash: string | null;
    };

export type RunResult<T> =
  { readonly ok: true; readonly value: T } | { readonly ok: false };

type Run = <T>(
  label: string,
  send: (onSent: OnSent) => Promise<T>,
) => Promise<RunResult<T>>;

interface UseTransaction {
  readonly tx: TxState;
  readonly busy: boolean;
  readonly run: Run;
}

const FAILED = { ok: false } as const;

export function useTransaction(): UseTransaction {
  const [tx, setTx] = useState<TxState>({ status: "idle" });
  const running = useRef(false);

  const run = useCallback<Run>(async (label, send) => {
    if (running.current) {
      return FAILED;
    }
    running.current = true;
    setTx({ status: "signing", label });
    let sentHash: string | null = null;
    try {
      const value = await send((hash) => {
        sentHash = hash;
        setTx({ status: "mining", label, hash });
      });
      setTx({ status: "confirmed", label, hash: sentHash });
      return { ok: true, value };
    } catch (error) {
      if (error instanceof TransactionPendingError) {
        setTx({
          status: "unconfirmed",
          label,
          message: error.message,
          hash: error.hash,
        });
        return FAILED;
      }
      const message = errorMessage(error);
      setTx({ status: "failed", label, message, hash: sentHash });
      return FAILED;
    } finally {
      running.current = false;
    }
  }, []);

  const busy = tx.status === "signing" || tx.status === "mining";
  return { tx, busy, run };
}
