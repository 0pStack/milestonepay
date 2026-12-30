import {
  type JsonRpcApiProvider,
  JsonRpcProvider,
  JsonRpcSigner,
  getAddress,
} from "ethers";
import { demoCopy } from "../content/demoCopy";

export const DEMO_RPC_URL = "http://127.0.0.1:8545";
export const DEMO_CHAIN_ID = 31337;
export const REVIEW_SKIP_SECONDS = 7 * 24 * 60 * 60;

export const DEMO_ROLES = ["client", "freelancer", "arbiter"] as const;

export type DemoRole = (typeof DEMO_ROLES)[number];

export type DemoParties = Readonly<Record<DemoRole, string>>;

export function demoProvider(url: string = DEMO_RPC_URL): JsonRpcProvider {
  return new JsonRpcProvider(url, DEMO_CHAIN_ID, {
    staticNetwork: true,
    pollingInterval: 500,
    cacheTimeout: -1,
  });
}

async function checkChain(provider: JsonRpcApiProvider): Promise<void> {
  let chainHex: unknown;
  try {
    chainHex = await provider.send("eth_chainId", []);
  } catch (error) {
    throw new Error(demoCopy.noChain, { cause: error });
  }
  if (typeof chainHex !== "string" || Number(chainHex) !== DEMO_CHAIN_ID) {
    throw new Error(demoCopy.wrongChain);
  }
}

export async function demoParties(
  provider: JsonRpcApiProvider,
): Promise<DemoParties> {
  await checkChain(provider);
  try {
    const accounts: unknown = await provider.send("eth_accounts", []);
    const [client, freelancer, arbiter]: readonly unknown[] = Array.isArray(
      accounts,
    )
      ? accounts
      : [];
    if (
      typeof client !== "string" ||
      typeof freelancer !== "string" ||
      typeof arbiter !== "string"
    ) {
      throw new Error("Fewer than three accounts");
    }
    return {
      client: getAddress(client),
      freelancer: getAddress(freelancer),
      arbiter: getAddress(arbiter),
    };
  } catch (error) {
    throw new Error(demoCopy.noAccounts, { cause: error });
  }
}

export async function connectDemo(
  provider: JsonRpcApiProvider,
  role: DemoRole,
): Promise<JsonRpcSigner> {
  const parties = await demoParties(provider);
  return new JsonRpcSigner(provider, parties[role]);
}

export async function skipReviewPeriod(
  provider: JsonRpcApiProvider,
): Promise<void> {
  try {
    const latest = await provider.getBlock("latest");
    if (latest === null) {
      throw new Error("No latest block");
    }
    await provider.send("evm_setNextBlockTimestamp", [
      latest.timestamp + REVIEW_SKIP_SECONDS,
    ]);
    await provider.send("evm_mine", []);
  } catch (error) {
    throw new Error(demoCopy.skipFailed, { cause: error });
  }
}
