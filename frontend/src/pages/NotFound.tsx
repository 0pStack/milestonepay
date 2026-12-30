import type { ReactElement } from "react";
import { PlateLink } from "../components/PlateLink";
import { Plates } from "../components/Plates";
import { Slug } from "../components/Slug";
import { pages } from "../content/site";
import { useNoIndex } from "../lib/useNoIndex";
import { usePageMeta } from "../lib/usePageMeta";

export function NotFound(): ReactElement {
  const page = pages.notFound;
  usePageMeta(page.title, page.description);
  useNoIndex();

  return (
    <div className="not-found">
      <Plates lines={[page.code]} register="out" className="not-found__code" />
      <h1 className="not-found__heading">{page.heading}</h1>
      <p className="not-found__text">{page.text}</p>
      <PlateLink to="/">{page.backLabel}</PlateLink>
      <Slug sheet="Not found" />
    </div>
  );
}
