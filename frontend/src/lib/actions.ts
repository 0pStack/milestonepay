import type { Milestone, Project, Role } from "../contract/types";
import { isReviewOver } from "./reviewTime";

export type Winner = Exclude<Role, "arbiter">;

export type Action =
  | { readonly kind: "accept" | "cancel" }
  | {
      readonly kind: "submit" | "approve" | "dispute" | "claim";
      readonly milestoneId: number;
    }
  | {
      readonly kind: "resolve";
      readonly milestoneId: number;
      readonly winner: Winner;
    };

export function projectActions(
  project: Project,
  milestones: readonly Milestone[],
  role: Role | null,
): Action[] {
  if (role === "freelancer" && project.status === "Created") {
    return [{ kind: "accept" }];
  }
  const open = project.status === "Created" || project.status === "Active";
  const inReview = milestones.some(
    (milestone) =>
      milestone.state === "Submitted" || milestone.state === "Disputed",
  );
  if (role === "client" && open && !inReview) {
    return [{ kind: "cancel" }];
  }
  return [];
}

export function milestoneActions(
  project: Project,
  milestone: Milestone,
  role: Role | null,
  now: bigint,
): Action[] {
  const milestoneId = milestone.id;
  switch (milestone.state) {
    case "Pending":
      return role === "freelancer" && project.status === "Active"
        ? [{ kind: "submit", milestoneId }]
        : [];
    case "Submitted": {
      const over = isReviewOver(milestone.submittedAt, now);
      if (role === "client") {
        return over
          ? [{ kind: "approve", milestoneId }]
          : [
              { kind: "approve", milestoneId },
              { kind: "dispute", milestoneId },
            ];
      }
      return role === "freelancer" && over
        ? [{ kind: "claim", milestoneId }]
        : [];
    }
    case "Disputed":
      return role === "arbiter"
        ? [
            { kind: "resolve", milestoneId, winner: "freelancer" },
            { kind: "resolve", milestoneId, winner: "client" },
          ]
        : [];
    case "Paid":
    case "Resolved":
    case "Cancelled":
      return [];
  }
}

export function actionLabel(action: Action): string {
  switch (action.kind) {
    case "accept":
      return "Accept project";
    case "cancel":
      return "Cancel project and refund";
    case "submit":
      return `Submit milestone ${action.milestoneId + 1}`;
    case "approve":
      return `Approve milestone ${action.milestoneId + 1}`;
    case "dispute":
      return `Dispute milestone ${action.milestoneId + 1}`;
    case "claim":
      return `Claim milestone ${action.milestoneId + 1}`;
    case "resolve":
      return action.winner === "client"
        ? `Refund milestone ${action.milestoneId + 1} to the client`
        : `Pay milestone ${action.milestoneId + 1} to the freelancer`;
  }
}
