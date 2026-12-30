import { Interface, isError } from "ethers";
import { milestoneEscrowAbi } from "./abi";

type ErrorSignature = Extract<
  (typeof milestoneEscrowAbi)[number],
  `error ${string}`
>;
type NameOf<Signature> = Signature extends `error ${infer Name}(${string})`
  ? Name
  : never;
export type EscrowErrorName = NameOf<ErrorSignature>;

export const contractErrorMessages = {
  NotClient: "Only the client of this project can do that.",
  NotFreelancer: "Only the freelancer of this project can do that.",
  NotArbiter: "Only the arbiter of this project can do that.",
  InvalidProjectStatus: "The project is not in a state that allows this.",
  InvalidMilestoneState: "This milestone is not in a state that allows this.",
  ProjectNotFound: "There is no project with this number.",
  MilestoneNotFound: "There is no milestone with this number.",
  ZeroAddress: "Every address must be filled in.",
  DuplicateAddress:
    "The client, the freelancer and the arbiter must be three different wallets.",
  TitleTooLong: "The title is too long. Use at most 100 bytes.",
  InvalidMilestoneCount: "A project needs between 1 and 10 milestones.",
  ZeroAmount: "Every milestone needs an amount above zero.",
  IncorrectPayment: "The ETH sent does not match the sum of the milestones.",
  TransferFailed: "The payment could not be sent to the receiving wallet.",
  ReviewPeriodNotOver: "The seven day review period is not over yet.",
  ReviewPeriodOver:
    "The seven day review period is over, so a dispute can no longer be opened.",
  InvalidWinner: "The winner must be the client or the freelancer.",
  MilestoneInReview:
    "A milestone is in review or in dispute, so the project cannot be cancelled now.",
  ReentrancyGuardReentrantCall: "The contract blocked a nested call.",
} satisfies Record<EscrowErrorName, string>;

export const walletMessages = {
  rejected: "You rejected the request in your wallet.",
  pending: "Your wallet already has a request waiting. Open it to continue.",
  unknownChain: "Your wallet does not know this network yet. Add it first.",
  funds: "Your wallet does not have enough ETH for this and the gas fee.",
  network: "The network changed or could not be reached. Try again.",
  noContract:
    "There is no MilestonePay contract at this address on this network.",
  badAddress: "Every address must be a valid wallet address.",
  replaced: "The transaction was cancelled or replaced in your wallet.",
  notConfirmed:
    "The transaction was sent but is not confirmed yet. Check your wallet before you try again.",
  refused: "The contract refused this transaction.",
  generic: "Something went wrong. Try again.",
} as const;

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : walletMessages.generic;
}

export class TransactionPendingError extends Error {
  readonly hash: string;

  constructor(hash: string, cause: unknown) {
    super(walletMessages.notConfirmed, { cause });
    this.name = "TransactionPendingError";
    this.hash = hash;
  }
}

const escrowInterface = new Interface(milestoneEscrowAbi);
const SELECTOR_HEX_LENGTH = 10;

function isEscrowErrorName(name: string): name is EscrowErrorName {
  return Object.hasOwn(contractErrorMessages, name);
}

function messageFor(name: string | undefined): string | null {
  return name !== undefined && isEscrowErrorName(name)
    ? contractErrorMessages[name]
    : null;
}

function walletCode(error: unknown): unknown {
  return typeof error === "object" && error !== null && "code" in error
    ? error.code
    : undefined;
}

function decodeRevert(data: string | null): string | null {
  if (data === null || data.length < SELECTOR_HEX_LENGTH) {
    return null;
  }
  try {
    return messageFor(escrowInterface.parseError(data)?.name);
  } catch {
    return null;
  }
}

export function describeError(error: unknown): string {
  if (error instanceof TransactionPendingError) {
    return error.message;
  }
  if (isError(error, "ACTION_REJECTED")) {
    return walletMessages.rejected;
  }
  if (isError(error, "INSUFFICIENT_FUNDS")) {
    return walletMessages.funds;
  }
  if (isError(error, "NETWORK_ERROR")) {
    return walletMessages.network;
  }
  if (isError(error, "BAD_DATA") && error.value === "0x") {
    return walletMessages.noContract;
  }
  if (isError(error, "CALL_EXCEPTION")) {
    const known = messageFor(error.revert?.name) ?? decodeRevert(error.data);
    if (known !== null) {
      return known;
    }
    console.error(error);
    return walletMessages.refused;
  }
  switch (walletCode(error)) {
    case 4001:
      return walletMessages.rejected;
    case 4902:
      return walletMessages.unknownChain;
    case -32002:
      return walletMessages.pending;
    default:
      console.error(error);
      return walletMessages.generic;
  }
}
