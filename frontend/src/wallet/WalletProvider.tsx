import {
  BrowserProvider,
  type JsonRpcApiProvider,
  JsonRpcSigner,
  getAddress,
  toQuantity,
} from "ethers";
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { TARGET_CHAIN_ID, getDeployment } from "../contract/deployments";
import {
  describeError,
  errorMessage,
  walletMessages,
} from "../contract/errors";
import { connectEscrow } from "../contract/escrowService";
import type { DemoRole } from "../demo/demoChain";
import { getInjectedProvider } from "./injected";
import {
  type DemoControls,
  WalletContext,
  type WalletState,
} from "./walletContext";

const DEMO_ROLE_KEY = "milestonepay.demoRole";

interface WalletProviderProps {
  children: ReactNode;
}

function initialState(): WalletState {
  return getInjectedProvider() === null
    ? { status: "unavailable" }
    : { status: "disconnected" };
}

export function WalletProvider({
  children,
}: WalletProviderProps): ReactElement {
  const [wallet, setWallet] = useState<WalletState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const latestSync = useRef(0);
  const [demoRole, setDemoRole] = useState<DemoRole | null>(null);
  const demoActive = useRef(false);
  const demoProvider = useRef<JsonRpcApiProvider | null>(null);
  const demoAttempt = useRef(0);

  const sync = useCallback(async (): Promise<void> => {
    const injected = getInjectedProvider();
    if (injected === null || demoActive.current) {
      return;
    }
    const syncId = ++latestSync.current;
    try {
      const accounts: unknown = await injected.request({
        method: "eth_accounts",
      });
      const chainHex: unknown = await injected.request({
        method: "eth_chainId",
      });
      if (syncId !== latestSync.current || demoActive.current) {
        return;
      }
      setError(null);
      const first: unknown = Array.isArray(accounts) ? accounts[0] : undefined;
      if (typeof first !== "string") {
        setWallet({ status: "disconnected" });
        return;
      }
      const chainId = typeof chainHex === "string" ? Number(chainHex) : NaN;
      if (!Number.isSafeInteger(chainId)) {
        console.error("Unexpected chain id from the wallet", chainHex);
        setWallet({ status: "disconnected" });
        setError(walletMessages.generic);
        return;
      }
      const account = getAddress(first);
      setWallet((previous) =>
        previous.status === "connected" &&
        previous.account === account &&
        previous.chainId === chainId
          ? previous
          : {
              status: "connected",
              account,
              chainId,
              signer: new JsonRpcSigner(new BrowserProvider(injected), account),
            },
      );
    } catch (syncError) {
      if (syncId === latestSync.current && !demoActive.current) {
        setWallet({ status: "disconnected" });
        setError(describeError(syncError));
      }
    }
  }, []);

  useEffect(() => {
    const injected = getInjectedProvider();
    if (injected === null || demoRole !== null) {
      return;
    }
    const handleChange = (): void => {
      void sync();
    };
    handleChange();
    injected.on("accountsChanged", handleChange);
    injected.on("chainChanged", handleChange);
    return () => {
      injected.removeListener("accountsChanged", handleChange);
      injected.removeListener("chainChanged", handleChange);
    };
  }, [sync, demoRole]);

  const request = useCallback(
    async (method: string, params?: readonly unknown[]): Promise<void> => {
      const injected = getInjectedProvider();
      if (injected === null) {
        return;
      }
      setBusy(true);
      setError(null);
      try {
        await injected.request({ method, params: params ? [...params] : [] });
        await sync();
      } catch (requestError) {
        setError(describeError(requestError));
      } finally {
        setBusy(false);
      }
    },
    [sync],
  );

  const connect = useCallback(() => request("eth_requestAccounts"), [request]);

  const switchNetwork = useCallback(
    () =>
      request("wallet_switchEthereumChain", [
        { chainId: toQuantity(TARGET_CHAIN_ID) },
      ]),
    [request],
  );

  const actAs = useCallback(async (role: DemoRole | null): Promise<void> => {
    if (!import.meta.env.DEV) {
      return;
    }
    const attempt = ++demoAttempt.current;
    setError(null);
    if (role === null) {
      sessionStorage.removeItem(DEMO_ROLE_KEY);
      demoActive.current = false;
      setBusy(false);
      setDemoRole(null);
      setWallet(initialState());
      return;
    }
    setBusy(true);
    try {
      const demoChain = await import("../demo/demoChain");
      const provider = demoProvider.current ?? demoChain.demoProvider();
      demoProvider.current = provider;
      const signer = await demoChain.connectDemo(provider, role);
      if (attempt !== demoAttempt.current) {
        return;
      }
      latestSync.current += 1;
      sessionStorage.setItem(DEMO_ROLE_KEY, role);
      demoActive.current = true;
      setDemoRole(role);
      setWallet({
        status: "connected",
        account: signer.address,
        chainId: demoChain.DEMO_CHAIN_ID,
        signer,
      });
    } catch (demoError) {
      if (attempt !== demoAttempt.current) {
        return;
      }
      if (!demoActive.current) {
        sessionStorage.removeItem(DEMO_ROLE_KEY);
      }
      setError(errorMessage(demoError));
    } finally {
      if (attempt === demoAttempt.current) {
        setBusy(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }
    const saved = sessionStorage.getItem(DEMO_ROLE_KEY);
    if (saved !== "client" && saved !== "freelancer" && saved !== "arbiter") {
      return;
    }
    let current = true;
    import("../demo/demoChain").then(
      () => {
        if (current) {
          void actAs(saved);
        }
      },
      (error: unknown) => {
        if (current) {
          setError(errorMessage(error));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [actAs]);

  const skipReviewPeriod = useCallback(async (): Promise<boolean> => {
    const provider = demoProvider.current;
    if (!import.meta.env.DEV || provider === null) {
      return false;
    }
    setError(null);
    try {
      const demoChain = await import("../demo/demoChain");
      await demoChain.skipReviewPeriod(provider);
    } catch (skipError) {
      setError(errorMessage(skipError));
      return false;
    }
    if (!demoActive.current) {
      return false;
    }
    // A new signer gives every screen a new escrow, so each one reloads and reads the new chain time.
    setWallet((previous) =>
      previous.status === "connected"
        ? { ...previous, signer: new JsonRpcSigner(provider, previous.account) }
        : previous,
    );
    return true;
  }, []);

  const demo = useMemo<DemoControls | null>(
    () =>
      import.meta.env.DEV ? { role: demoRole, actAs, skipReviewPeriod } : null,
    [demoRole, actAs, skipReviewPeriod],
  );

  const escrow = useMemo(() => {
    if (wallet.status !== "connected" || wallet.chainId !== TARGET_CHAIN_ID) {
      return null;
    }
    const address = getDeployment(wallet.chainId)?.address;
    return address
      ? connectEscrow(wallet.signer, wallet.chainId, address)
      : null;
  }, [wallet]);

  const value = useMemo(
    () => ({ wallet, escrow, error, busy, connect, switchNetwork, demo }),
    [wallet, escrow, error, busy, connect, switchNetwork, demo],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}
