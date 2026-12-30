import {
  BaseContract,
  type Block,
  Contract,
  type ContractRunner,
  type Provider,
  type TransactionReceipt,
  isAddress,
  isError,
} from "ethers";
import { getRole } from "../lib/role";
import { milestoneEscrowAbi } from "./abi";
import { projectIdFromLogs, toMilestones, toProject, uint } from "./decode";
import {
  TransactionPendingError,
  describeError,
  walletMessages,
} from "./errors";
import type { Milestone, NewProjectInput, Project } from "./types";

export interface Escrow {
  readonly contract: BaseContract;
  readonly address: string;
  readonly chainId: number;
}

export interface SentTransaction {
  readonly hash: string;
  wait(confirms?: number, timeout?: number): Promise<TransactionReceipt | null>;
}

type WriteName =
  | "createProject"
  | "acceptProject"
  | "submitMilestone"
  | "approveMilestone"
  | "claimAfterTimeout"
  | "openDispute"
  | "resolveDispute"
  | "cancelProject";

type ReadName = "projectCount" | "getProject" | "getMilestones";

interface WriteOverrides {
  readonly value?: bigint;
}

export type OnSent = (hash: string) => void;

interface SendOptions extends WriteOverrides {
  readonly onSent?: OnSent;
}

const CONFIRMATIONS = 1;
const WAIT_TIMEOUT_MS = 180_000;

function readableError(error: unknown): Error {
  return new Error(describeError(error), { cause: error });
}

export function connectEscrow(
  runner: ContractRunner,
  chainId: number,
  address: string,
): Escrow {
  return {
    contract: new Contract(address, milestoneEscrowAbi, runner),
    address,
    chainId,
  };
}

async function read(
  escrow: Escrow,
  name: ReadName,
  ...args: readonly unknown[]
): Promise<unknown> {
  try {
    const result: unknown = await escrow.contract.getFunction(name)(...args);
    return result;
  } catch (error) {
    throw readableError(error);
  }
}

function sentHash(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("info" in error)) {
    return null;
  }
  const info: unknown = error.info;
  if (
    typeof info !== "object" ||
    info === null ||
    !("sendTransactionHash" in info)
  ) {
    return null;
  }
  return typeof info.sendTransactionHash === "string"
    ? info.sendTransactionHash
    : null;
}

export function sendFailure(error: unknown): Error {
  const hash = sentHash(error);
  return hash === null
    ? readableError(error)
    : new TransactionPendingError(hash, error);
}

async function assertDeployed(escrow: Escrow): Promise<void> {
  let code: string | null;
  try {
    code = await escrow.contract.getDeployedCode();
  } catch (error) {
    throw readableError(error);
  }
  if (code === null) {
    throw new Error(walletMessages.noContract);
  }
}

async function submit(
  escrow: Escrow,
  name: WriteName,
  args: readonly unknown[],
  overrides: WriteOverrides,
): Promise<SentTransaction> {
  try {
    return await escrow.contract
      .getFunction(name)
      .send(...args, { ...overrides, chainId: escrow.chainId });
  } catch (error) {
    throw sendFailure(error);
  }
}

export async function confirmTransaction(
  tx: SentTransaction,
): Promise<TransactionReceipt> {
  try {
    const receipt = await tx.wait(CONFIRMATIONS, WAIT_TIMEOUT_MS);
    if (receipt === null) {
      throw new TransactionPendingError(tx.hash, null);
    }
    return receipt;
  } catch (error) {
    if (error instanceof TransactionPendingError) {
      throw error;
    }
    if (isError(error, "TRANSACTION_REPLACED")) {
      if (error.cancelled) {
        throw new Error(walletMessages.replaced, { cause: error });
      }
      if (error.receipt.status === 1) {
        return error.receipt;
      }
      throw new Error(walletMessages.refused, { cause: error });
    }
    if (isError(error, "CALL_EXCEPTION")) {
      throw readableError(error);
    }
    throw new TransactionPendingError(tx.hash, error);
  }
}

async function send(
  escrow: Escrow,
  name: WriteName,
  args: readonly unknown[],
  { onSent, ...overrides }: SendOptions = {},
): Promise<TransactionReceipt> {
  await assertDeployed(escrow);
  const tx = await submit(escrow, name, args, overrides);
  onSent?.(tx.hash);
  return confirmTransaction(tx);
}

export async function getProjectCount(escrow: Escrow): Promise<bigint> {
  return uint(await read(escrow, "projectCount"));
}

export async function getProject(
  escrow: Escrow,
  projectId: bigint,
): Promise<Project> {
  return toProject(projectId, await read(escrow, "getProject", projectId));
}

export async function getMilestones(
  escrow: Escrow,
  projectId: bigint,
): Promise<Milestone[]> {
  return toMilestones(await read(escrow, "getMilestones", projectId));
}

export async function getMyProjects(
  escrow: Escrow,
  account: string,
): Promise<Project[]> {
  const count = await getProjectCount(escrow);
  const ids = Array.from({ length: Number(count) }, (_, index) =>
    BigInt(index + 1),
  );
  const projects = await Promise.all(ids.map((id) => getProject(escrow, id)));
  return projects.filter((project) => getRole(project, account) !== null);
}

export async function getChainTime(provider: Provider): Promise<bigint> {
  let block: Block | null;
  try {
    block = await provider.getBlock("latest");
  } catch (error) {
    throw readableError(error);
  }
  if (block === null) {
    throw new Error(walletMessages.network);
  }
  return BigInt(block.timestamp);
}

export async function createProject(
  escrow: Escrow,
  input: NewProjectInput,
  onSent?: OnSent,
): Promise<bigint | null> {
  if (!isAddress(input.freelancer) || !isAddress(input.arbiter)) {
    throw new Error(walletMessages.badAddress);
  }
  const total = input.amounts.reduce((sum, amount) => sum + amount, 0n);
  const receipt = await send(
    escrow,
    "createProject",
    [input.title, input.freelancer, input.arbiter, [...input.amounts]],
    { value: total, onSent },
  );
  try {
    return projectIdFromLogs(receipt.logs, escrow.address);
  } catch (error) {
    console.error("Project created, but its id could not be read", error);
    return null;
  }
}

export function acceptProject(
  escrow: Escrow,
  projectId: bigint,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "acceptProject", [projectId], { onSent });
}

export function submitMilestone(
  escrow: Escrow,
  projectId: bigint,
  milestoneId: number,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "submitMilestone", [projectId, milestoneId], { onSent });
}

export function approveMilestone(
  escrow: Escrow,
  projectId: bigint,
  milestoneId: number,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "approveMilestone", [projectId, milestoneId], { onSent });
}

export function claimAfterTimeout(
  escrow: Escrow,
  projectId: bigint,
  milestoneId: number,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "claimAfterTimeout", [projectId, milestoneId], {
    onSent,
  });
}

export function openDispute(
  escrow: Escrow,
  projectId: bigint,
  milestoneId: number,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "openDispute", [projectId, milestoneId], { onSent });
}

export function resolveDispute(
  escrow: Escrow,
  projectId: bigint,
  milestoneId: number,
  winner: string,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "resolveDispute", [projectId, milestoneId, winner], {
    onSent,
  });
}

export function cancelProject(
  escrow: Escrow,
  projectId: bigint,
  onSent?: OnSent,
): Promise<TransactionReceipt> {
  return send(escrow, "cancelProject", [projectId], { onSent });
}
