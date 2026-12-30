import { Interface, isAddress } from "ethers";
import { milestoneEscrowAbi } from "./abi";
import {
  MILESTONE_STATES,
  PROJECT_STATUSES,
  type Milestone,
  type Project,
} from "./types";

interface RawLog {
  readonly address: string;
  readonly topics: readonly string[];
  readonly data: string;
}

const escrowInterface = new Interface(milestoneEscrowAbi);

function tuple(raw: unknown, length: number): readonly unknown[] {
  if (!Array.isArray(raw) || raw.length !== length) {
    throw new Error("Unexpected data from the contract");
  }
  return raw;
}

function address(value: unknown): string {
  if (typeof value !== "string" || !isAddress(value)) {
    throw new Error("Expected an address from the contract");
  }
  return value;
}

export function uint(value: unknown): bigint {
  if (typeof value !== "bigint") {
    throw new Error("Expected a number from the contract");
  }
  return value;
}

function enumValue<T>(values: readonly T[], index: unknown): T {
  const value = values[Number(uint(index))];
  if (value === undefined) {
    throw new Error("Unknown state from the contract");
  }
  return value;
}

export function toProject(id: bigint, raw: unknown): Project {
  const [client, freelancer, arbiter, title, status] = tuple(raw, 5);
  if (typeof title !== "string") {
    throw new Error("Expected a title from the contract");
  }
  return {
    id,
    client: address(client),
    freelancer: address(freelancer),
    arbiter: address(arbiter),
    title,
    status: enumValue(PROJECT_STATUSES, status),
  };
}

export function toMilestones(raw: unknown): Milestone[] {
  if (!Array.isArray(raw)) {
    throw new Error("Unexpected data from the contract");
  }
  return raw.map((item: unknown, id) => {
    const [amount, state, submittedAt] = tuple(item, 3);
    return {
      id,
      amount: uint(amount),
      state: enumValue(MILESTONE_STATES, state),
      submittedAt: uint(submittedAt),
    };
  });
}

export function projectIdFromLogs(
  logs: readonly RawLog[],
  escrowAddress: string,
): bigint {
  const fromEscrow = logs.filter(
    (log) =>
      log.address.toLowerCase() === escrowAddress.toLowerCase() &&
      log.topics.length > 0,
  );
  for (const log of fromEscrow) {
    const event = escrowInterface.parseLog({
      topics: [...log.topics],
      data: log.data,
    });
    if (event?.name === "ProjectCreated") {
      return uint(event.args.getValue("projectId"));
    }
  }
  throw new Error("The transaction did not create a project");
}
