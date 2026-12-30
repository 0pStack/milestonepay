import { type ReactElement, useCallback } from "react";
import { PlateButton } from "../components/PlateButton";
import { Plates } from "../components/Plates";
import { TxStatus } from "../components/TxStatus";
import { detailsCopy, projectLook, roleCopy } from "../content/projectCopy";
import {
  getChainTime,
  getMilestones,
  getProject,
} from "../contract/escrowService";
import { runAction } from "../contract/runAction";
import type { Milestone, Project, Role } from "../contract/types";
import { type Action, actionLabel, projectActions } from "../lib/actions";
import { formatTotal } from "../lib/format";
import { getRole } from "../lib/role";
import { useLoad } from "../lib/useLoad";
import { useTransaction } from "../lib/useTransaction";
import { useConnected } from "../wallet/walletContext";
import { ActionButtons } from "./ActionButtons";
import { LoadProblem } from "./LoadProblem";
import { MilestoneRow } from "./MilestoneRow";

interface ProjectViewProps {
  id: bigint;
}

interface ProjectData {
  readonly project: Project;
  readonly milestones: readonly Milestone[];
  readonly now: bigint;
}

interface PartyProps {
  label: string;
  address: string;
  mine: boolean;
}

function Party({ label, address, mine }: PartyProps): ReactElement {
  return (
    <div className="party">
      <dt>
        {label}
        {mine && <span className="party__you"> ({detailsCopy.you})</span>}
      </dt>
      <dd>
        <code className="party__address">{address}</code>
      </dd>
    </div>
  );
}

const PARTY_ROLES: readonly Role[] = ["client", "freelancer", "arbiter"];

export function ProjectView({ id }: ProjectViewProps): ReactElement {
  const { account } = useConnected();
  return <ProjectContent key={`${account}:${id}`} id={id} />;
}

function ProjectContent({ id }: ProjectViewProps): ReactElement {
  const { account, escrow, provider } = useConnected();
  const { tx, busy, run } = useTransaction();

  const load = useCallback(async (): Promise<ProjectData> => {
    const [project, milestones, now] = await Promise.all([
      getProject(escrow, id),
      getMilestones(escrow, id),
      getChainTime(provider),
    ]);
    return { project, milestones, now };
  }, [escrow, id, provider]);

  const { state, refreshing, reloadError, reload } = useLoad(load);
  const locked = busy || refreshing;
  const actionsLocked = locked || reloadError !== null;

  if (state.status === "loading") {
    return (
      <p className="sheet-note" role="status">
        {detailsCopy.loading}
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <LoadProblem
        heading={detailsCopy.loadFailed}
        message={state.message}
        onRetry={reload}
        retrying={refreshing}
      />
    );
  }

  const { project, milestones, now } = state.data;
  const role = getRole(project, account);
  const look = projectLook[project.status];
  const actions = projectActions(project, milestones, role);
  const showSubmitNote =
    role === "freelancer" && project.status !== "Completed";

  const handleAction = async (action: Action): Promise<void> => {
    await run(actionLabel(action), (onSent) =>
      runAction(escrow, project, action, onSent),
    );
    reload();
  };

  const onAction = (action: Action): void => {
    void handleAction(action);
  };

  return (
    <div className="project">
      <section className="project__head" aria-labelledby="project-title">
        <Plates
          as="h2"
          id="project-title"
          lines={[project.title]}
          register={look.register}
          className="project__title"
        />
        <dl className="project__facts">
          <div>
            <dt>{detailsCopy.status}</dt>
            <dd>{look.label}</dd>
          </div>
          <div>
            <dt>{detailsCopy.yourRole}</dt>
            <dd>{role === null ? detailsCopy.noRole : roleCopy[role]}</dd>
          </div>
          <div>
            <dt>{detailsCopy.total}</dt>
            <dd>{formatTotal(milestones)}</dd>
          </div>
        </dl>
      </section>

      <section className="project__parties" aria-labelledby="parties-title">
        <h2 id="parties-title" className="sheet-label">
          {detailsCopy.parties}
        </h2>
        <dl>
          {PARTY_ROLES.map((partyRole) => (
            <Party
              key={partyRole}
              label={roleCopy[partyRole]}
              address={project[partyRole]}
              mine={partyRole === role}
            />
          ))}
        </dl>
        {project.status === "Created" && role === "freelancer" && (
          <p className="project__note">{detailsCopy.arbiterNote}</p>
        )}
      </section>

      <section className="project__controls" aria-label={detailsCopy.actions}>
        <ActionButtons
          actions={actions}
          busy={actionsLocked}
          onAction={onAction}
        />
        <TxStatus tx={tx} />
        {reloadError !== null && (
          <p className="sheet-problem__text" role="alert">
            {reloadError}
          </p>
        )}
        <PlateButton small variant="ghost" disabled={locked} onClick={reload}>
          {detailsCopy.refresh}
        </PlateButton>
      </section>

      <section className="project__milestones" aria-labelledby="ms-title">
        <h2 id="ms-title" className="sheet-label">
          {detailsCopy.milestones}
        </h2>
        {showSubmitNote && (
          <p className="project__note">{detailsCopy.submitNote}</p>
        )}
        <ol className="milestones">
          {milestones.map((milestone) => (
            <MilestoneRow
              key={milestone.id}
              project={project}
              milestone={milestone}
              role={role}
              now={now}
              busy={actionsLocked}
              onAction={onAction}
            />
          ))}
        </ol>
      </section>
    </div>
  );
}
