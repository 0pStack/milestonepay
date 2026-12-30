import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router";
import { ColorBar } from "./ColorBar";
import { NetworkGuard } from "./NetworkGuard";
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
  children?: ReactNode;
}

export function AppSheet({
  heading,
  lead,
  emptyHeading,
  emptyText,
  back,
  children,
}: AppSheetProps): ReactElement {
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
      <div className="app-sheet__body crop">
        <ColorBar patches={["locked", "locked", "locked"]} />
        <NetworkGuard
          disconnectedHeading={emptyHeading}
          disconnectedText={emptyText}
        >
          {children}
        </NetworkGuard>
      </div>
      <Slug sheet={heading} />
    </div>
  );
}
