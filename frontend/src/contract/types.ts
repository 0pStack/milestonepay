// Same order as the Solidity enums: decode.ts maps the uint8 by index.
export const PROJECT_STATUSES = [
  "Created",
  "Active",
  "Completed",
  "Cancelled",
] as const;

export const MILESTONE_STATES = [
  "Pending",
  "Submitted",
  "Paid",
  "Disputed",
  "Resolved",
  "Cancelled",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type MilestoneState = (typeof MILESTONE_STATES)[number];
export type Role = "client" | "freelancer" | "arbiter";

export interface Project {
  readonly id: bigint;
  readonly client: string;
  readonly freelancer: string;
  readonly arbiter: string;
  readonly title: string;
  readonly status: ProjectStatus;
}

export interface Milestone {
  readonly id: number;
  readonly amount: bigint;
  readonly state: MilestoneState;
  readonly submittedAt: bigint;
}

export interface NewProjectInput {
  readonly title: string;
  readonly freelancer: string;
  readonly arbiter: string;
  readonly amounts: readonly bigint[];
}
