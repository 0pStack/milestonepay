import type { ReactElement } from "react";
import { AppSheet } from "../components/AppSheet";
import { pages } from "../content/site";
import { usePageMeta } from "../lib/usePageMeta";
import { ProjectForm } from "../project/ProjectForm";

export function NewProject(): ReactElement {
  const page = pages.newProject;
  usePageMeta(page.title, page.description);

  return (
    <AppSheet
      heading={page.heading}
      lead={page.lead}
      emptyHeading={page.emptyHeading}
      emptyText={page.emptyText}
    >
      <ProjectForm />
    </AppSheet>
  );
}
