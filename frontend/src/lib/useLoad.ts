import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../contract/errors";

export type LoadState<T> =
  | { readonly status: "loading" }
  | { readonly status: "error"; readonly message: string }
  | { readonly status: "ready"; readonly data: T };

interface Loaded<T> {
  readonly load: () => Promise<T>;
  readonly version: number;
  readonly state: LoadState<T>;
  readonly reloadError: string | null;
}

interface UseLoad<T> {
  readonly state: LoadState<T>;
  readonly refreshing: boolean;
  readonly reloadError: string | null;
  readonly reload: () => void;
}

const LOADING = { status: "loading" } as const;

export function useLoad<T>(load: () => Promise<T>): UseLoad<T> {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) {
          setLoaded({
            load,
            version,
            state: { status: "ready", data },
            reloadError: null,
          });
        }
      },
      (error: unknown) => {
        if (current) {
          const message = errorMessage(error);
          setLoaded((previous) =>
            previous !== null &&
            previous.load === load &&
            previous.state.status === "ready"
              ? { load, version, state: previous.state, reloadError: message }
              : {
                  load,
                  version,
                  state: { status: "error", message },
                  reloadError: null,
                },
          );
        }
      },
    );
    return () => {
      current = false;
    };
  }, [load, version]);

  const reload = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);

  const mine = loaded !== null && loaded.load === load ? loaded : null;
  return {
    state: mine === null ? LOADING : mine.state,
    refreshing: mine !== null && mine.version !== version,
    reloadError: mine === null ? null : mine.reloadError,
    reload,
  };
}
