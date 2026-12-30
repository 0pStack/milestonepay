import type { ReactElement } from "react";
import { Plates } from "../components/Plates";
import { detailsCopy, milestoneLook } from "../content/projectCopy";
import type { Milestone, Project, Role } from "../contract/types";
import { type Action, milestoneActions } from "../lib/actions";
import { formatEth } from "../lib/format";
import { timeLeft } from "../lib/reviewTime";
import { ActionButtons } from "./ActionButtons";

interface MilestoneRowProps {
  project: Project;
  milestone: Milestone;
  role: Role | null;
  now: bigint;
  busy: boolean;
  onAction: (action: Action) => void;
}

export function MilestoneRow({
  project,
  milestone,
  role,
  now,
  busy,
  onAction,
}: MilestoneRowProps): ReactElement {
  const look = milestoneLook[milestone.state];
  const actions = milestoneActions(project, milestone, role, now);
  const remaining =
    milestone.state === "Submitted"
      ? timeLeft(milestone.submittedAt, now)
      : null;

  return (
    <li className={`milestone milestone--${look.patch}`}>
      <p className="milestone__number">
        {detailsCopy.milestone} {milestone.id + 1}
      </p>
      <p className="milestone__amount">{formatEth(milestone.amount)}</p>
      <div className="milestone__state">
        <Plates lines={[look.label]} register={look.register} />
        {remaining !== null && <p className="milestone__time">{remaining}</p>}
      </div>
      <ActionButtons actions={actions} busy={busy} onAction={onAction} />
    </li>
  );
}
