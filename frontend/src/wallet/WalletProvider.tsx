import { BrowserProvider, JsonRpcSigner, getAddress, toQuantity } from "ethers";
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
import { describeError, walletMessages } from "../contract/errors";
import { connectEscrow } from "../contract/escrowService";
import { getInjectedProvider } from "./injected";
import { WalletContext, type WalletState } from "./walletContext";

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

  const sync = useCallback(async (): Promise<void> => {
    const injected = getInjectedProvider();
    if (injected === null) {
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
      if (syncId !== latestSync.current) {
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
      if (syncId === latestSync.current) {
        setWallet({ status: "disconnected" });
        setError(describeError(syncError));
      }
    }
  }, []);

  useEffect(() => {
    const injected = getInjectedProvider();
    if (injected === null) {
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
  }, [sync]);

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
    () => ({ wallet, escrow, error, busy, connect, switchNetwork }),
    [wallet, escrow, error, busy, connect, switchNetwork],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}
