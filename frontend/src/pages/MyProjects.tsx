import type { ReactElement } from "react";
import { AppSheet } from "../components/AppSheet";
import { pages } from "../content/site";
import { usePageMeta } from "../lib/usePageMeta";
import { ProjectList } from "../project/ProjectList";

export function MyProjects(): ReactElement {
  const page = pages.projects;
  usePageMeta(page.title, page.description);

  return (
    <AppSheet
      heading={page.heading}
      lead={page.lead}
      emptyHeading={page.emptyHeading}
      emptyText={page.emptyText}
    >
      <ProjectList />
    </AppSheet>
  );
}
