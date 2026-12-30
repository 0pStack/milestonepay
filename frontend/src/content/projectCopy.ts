import type { MilestoneState, ProjectStatus, Role } from "../contract/types";
import type { Patch, Register } from "./site";

interface Look {
  readonly label: string;
  readonly register: Register;
}

interface MilestoneLook extends Look {
  readonly patch: Patch;
}

export const milestoneLook: Readonly<Record<MilestoneState, MilestoneLook>> = {
  Pending: { label: "Locked", register: "out", patch: "locked" },
  Submitted: { label: "In review", register: "near", patch: "review" },
  Paid: { label: "Approved and paid", register: "in", patch: "paid" },
  Disputed: {
    label: "With the arbiter",
    register: "pulled",
    patch: "disputed",
  },
  Resolved: {
    label: "Resolved by the arbiter",
    register: "in",
    patch: "paid",
  },
  Cancelled: { label: "Refunded", register: "none", patch: "refunded" },
};

export const projectLook: Readonly<Record<ProjectStatus, Look>> = {
  Created: { label: "Waiting for the freelancer", register: "out" },
  Active: { label: "Active", register: "near" },
  Completed: { label: "Completed", register: "in" },
  Cancelled: { label: "Cancelled and refunded", register: "none" },
};

export const roleCopy: Readonly<Record<Role, string>> = {
  client: "Client",
  freelancer: "Freelancer",
  arbiter: "Arbiter",
};

export const detailsCopy = {
  loading: "Reading the project from the contract.",
  loadFailed: "The project could not be loaded.",
  retry: "Try again",
  refresh: "Refresh",
  yourRole: "Your role",
  noRole: "Viewer",
  status: "Status",
  actions: "Actions",
  total: "Total",
  parties: "Parties",
  milestones: "Milestones",
  milestone: "Milestone",
  you: "you",
  arbiterNote:
    "The arbiter decides any dispute. Check that you trust this wallet before you accept.",
  submitNote:
    "Hand over the work only after the submit is confirmed. Until then the client can still cancel.",
} as const;

export const listCopy = {
  loading: "Reading your projects from the contract.",
  loadFailed: "Your projects could not be loaded.",
  emptyHeading: "No projects yet",
  emptyText:
    "Projects show up here when your wallet is the client, the freelancer or the arbiter.",
  start: "Start a project",
  milestoneCount: (count: number): string =>
    count === 1 ? "1 milestone" : `${count} milestones`,
} as const;

export const formCopy = {
  title: "Project title",
  titleHint: "Shown to everyone in the project. At most 100 bytes.",
  freelancer: "Freelancer wallet",
  freelancerHint: "The wallet that does the work and gets paid.",
  arbiter: "Arbiter wallet",
  arbiterHint:
    "Decides any dispute. Pick someone both of you trust, not a second wallet of your own.",
  milestones: "Milestones",
  amount: (index: number): string => `Milestone ${index + 1}, amount in ETH`,
  add: "Add milestone",
  remove: "Remove last milestone",
  total: "Total to deposit",
  submit: "Create and deposit",
  checkProjects: "Open My projects",
  checkText:
    "Check My projects before you try again, so the deposit is not made twice.",
  action: "Create project",
} as const;

export const txCopy = {
  signing: "confirm it in your wallet",
  mining: "sent, waiting for the block",
  confirmed: "confirmed",
  unconfirmed: "sent, not confirmed yet",
  failed: "not done",
  hash: "Transaction",
} as const;

export const formErrors = {
  titleRequired: "Give the project a title.",
  titleTooLong: "The title is too long. Use at most 100 bytes.",
  address: "Enter a valid wallet address.",
  freelancerIsYou: "The freelancer must be another wallet than yours.",
  arbiterIsYou: "The arbiter must be another wallet than yours.",
  arbiterIsFreelancer:
    "The arbiter must be another wallet than the freelancer.",
  milestones: "A project needs between 1 and 10 milestones.",
  amount: "Enter an amount in ETH above zero, for example 0.5.",
} as const;
