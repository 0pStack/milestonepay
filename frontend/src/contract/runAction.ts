import type { TransactionReceipt } from "ethers";
import type { Action } from "../lib/actions";
import {
  type Escrow,
  type OnSent,
  acceptProject,
  approveMilestone,
  cancelProject,
  claimAfterTimeout,
  openDispute,
  resolveDispute,
  submitMilestone,
} from "./escrowService";
import type { Project } from "./types";

export function runAction(
  escrow: Escrow,
  project: Project,
  action: Action,
  onSent: OnSent,
): Promise<TransactionReceipt> {
  const id = project.id;
  switch (action.kind) {
    case "accept":
      return acceptProject(escrow, id, onSent);
    case "cancel":
      return cancelProject(escrow, id, onSent);
    case "submit":
      return submitMilestone(escrow, id, action.milestoneId, onSent);
    case "approve":
      return approveMilestone(escrow, id, action.milestoneId, onSent);
    case "dispute":
      return openDispute(escrow, id, action.milestoneId, onSent);
    case "claim":
      return claimAfterTimeout(escrow, id, action.milestoneId, onSent);
    case "resolve":
      return resolveDispute(
        escrow,
        id,
        action.milestoneId,
        project[action.winner],
        onSent,
      );
  }
}
