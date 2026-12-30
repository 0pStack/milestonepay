import type { ReactElement } from "react";
import { PlateLink } from "../components/PlateLink";
import { Plates } from "../components/Plates";
import { pages } from "../content/site";
import { useNoIndex } from "../lib/useNoIndex";
import { usePageMeta } from "../lib/usePageMeta";

export function RouteError(): ReactElement {
  const page = pages.error;
  usePageMeta(page.title, page.description);
  useNoIndex();

  return (
    <main id="main" className="not-found">
      <Plates
        lines={[page.code]}
        register="pulled"
        className="not-found__code"
      />
      <h1 className="not-found__heading">{page.heading}</h1>
      <p className="not-found__text">{page.text}</p>
      <PlateLink to="/">{page.backLabel}</PlateLink>
    </main>
  );
}
