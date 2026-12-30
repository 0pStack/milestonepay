import type { ReactElement } from "react";
import { useParams } from "react-router";
import { AppSheet } from "../components/AppSheet";
import { pages } from "../content/site";
import { parseProjectId } from "../lib/projectId";
import { usePageMeta } from "../lib/usePageMeta";
import { ProjectView } from "../project/ProjectView";
import { NotFound } from "./NotFound";

export function ProjectDetails(): ReactElement {
  const id = parseProjectId(useParams().id);
  return id === null ? <NotFound /> : <ProjectSheet id={id} />;
}

interface ProjectSheetProps {
  id: bigint;
}

function ProjectSheet({ id }: ProjectSheetProps): ReactElement {
  const page = pages.details;
  const heading = `Project ${id}`;
  usePageMeta(`${heading} | MilestonePay`, page.description);

  return (
    <AppSheet
      heading={heading}
      lead={page.lead}
      emptyHeading={page.emptyHeading}
      emptyText={page.emptyText}
      back={page.back}
    >
      <ProjectView id={id} />
    </AppSheet>
  );
}
