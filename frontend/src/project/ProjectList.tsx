import { type ReactElement, useCallback } from "react";
import { Link } from "react-router";
import { ColorBar } from "../components/ColorBar";
import { PlateLink } from "../components/PlateLink";
import {
  listCopy,
  milestoneLook,
  projectLook,
  roleCopy,
} from "../content/projectCopy";
import { getMilestones, getMyProjects } from "../contract/escrowService";
import type { Milestone, Project } from "../contract/types";
import { formatTotal } from "../lib/format";
import { getRole } from "../lib/role";
import { useLoad } from "../lib/useLoad";
import { useConnected } from "../wallet/walletContext";
import { LoadProblem } from "./LoadProblem";

interface Row {
  readonly project: Project;
  readonly milestones: readonly Milestone[];
}

export function ProjectList(): ReactElement {
  const { account, escrow } = useConnected();

  const load = useCallback(async (): Promise<readonly Row[]> => {
    const projects = await getMyProjects(escrow, account);
    const rows = await Promise.all(
      projects.map(async (project) => ({
        project,
        milestones: await getMilestones(escrow, project.id),
      })),
    );
    return rows.toReversed();
  }, [escrow, account]);

  const { state, refreshing, reload } = useLoad(load);

  if (state.status === "loading") {
    return (
      <p className="sheet-note" role="status">
        {listCopy.loading}
      </p>
    );
  }
  if (state.status === "error") {
    return (
      <LoadProblem
        heading={listCopy.loadFailed}
        message={state.message}
        onRetry={reload}
        retrying={refreshing}
      />
    );
  }
  if (state.data.length === 0) {
    return (
      <div className="sheet-empty">
        <h2 className="app-sheet__empty-heading">{listCopy.emptyHeading}</h2>
        <p className="app-sheet__empty-text">{listCopy.emptyText}</p>
        <PlateLink to="/projects/new">{listCopy.start}</PlateLink>
      </div>
    );
  }

  return (
    <ol className="project-list">
      {state.data.map(({ project, milestones }) => {
        const role = getRole(project, account);
        return (
          <li key={String(project.id)} className="project-list__row">
            <Link
              to={`/projects/${project.id}`}
              viewTransition
              className="project-list__link"
            >
              <span className="project-list__id">#{String(project.id)}</span>
              <span className="project-list__title">{project.title}</span>
            </Link>
            <span className="project-list__meta">
              {role === null ? "" : roleCopy[role]}
            </span>
            <span className="project-list__meta">
              {projectLook[project.status].label}
            </span>
            <span className="project-list__meta">
              {listCopy.milestoneCount(milestones.length)},{" "}
              {formatTotal(milestones)}
            </span>
            <ColorBar
              patches={milestones.map(
                (item) => milestoneLook[item.state].patch,
              )}
            />
          </li>
        );
      })}
    </ol>
  );
}
