import { useId, type ReactElement } from "react";
import { Link } from "react-router";
import { ColorBar } from "./ColorBar";
import { Plates } from "./Plates";
import { Slug } from "./Slug";

interface BackLink {
  readonly to: string;
  readonly label: string;
}

interface AppSheetProps {
  heading: string;
  lead: string;
  emptyHeading: string;
  emptyText: string;
  back?: BackLink;
}

export function AppSheet({
  heading,
  lead,
  emptyHeading,
  emptyText,
  back,
}: AppSheetProps): ReactElement {
  const emptyHeadingId = useId();

  return (
    <div className="app-sheet">
      <header className="app-sheet__intro">
        {back && (
          <Link to={back.to} viewTransition className="app-sheet__back">
            <span aria-hidden="true">←</span> {back.label}
          </Link>
        )}
        <Plates
          as="h1"
          lines={[heading]}
          register="out"
          className="app-sheet__title"
        />
        <p className="app-sheet__lead">{lead}</p>
      </header>
      <section
        className="app-sheet__body crop"
        aria-labelledby={emptyHeadingId}
      >
        <ColorBar patches={["locked", "locked", "locked"]} />
        <h2 id={emptyHeadingId} className="app-sheet__empty-heading">
          {emptyHeading}
        </h2>
        <p className="app-sheet__empty-text">{emptyText}</p>
      </section>
      <Slug sheet={heading} />
    </div>
  );
}
