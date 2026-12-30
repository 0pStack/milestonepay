import type { ReactElement } from "react";
import type { Patch } from "../content/site";

interface ColorBarProps {
  patches: readonly Patch[];
  label?: string;
}

const PATCH_LABELS: Record<Patch, string> = {
  paid: "paid",
  review: "in review",
  locked: "locked",
  disputed: "with the arbiter",
  refunded: "refunded",
};

export function ColorBar({ patches, label }: ColorBarProps): ReactElement {
  const decorative = !label;

  return (
    <ol
      className="colorbar"
      aria-label={decorative ? undefined : label}
      role={decorative ? undefined : "list"}
      aria-hidden={decorative ? true : undefined}
    >
      {patches.map((patch, index) => (
        <li key={index} className={`colorbar__patch colorbar__patch--${patch}`}>
          {!decorative && (
            <span className="sr-only">
              Milestone {index + 1}, {PATCH_LABELS[patch]}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
