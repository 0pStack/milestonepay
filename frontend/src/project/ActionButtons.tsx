import type { ReactElement } from "react";
import { PlateButton } from "../components/PlateButton";
import { type Action, actionLabel } from "../lib/actions";

interface ActionButtonsProps {
  actions: readonly Action[];
  busy: boolean;
  onAction: (action: Action) => void;
}

const QUIET: ReadonlySet<Action["kind"]> = new Set(["cancel", "dispute"]);

export function ActionButtons({
  actions,
  busy,
  onAction,
}: ActionButtonsProps): ReactElement | null {
  if (actions.length === 0) {
    return null;
  }
  return (
    <div className="actions">
      {actions.map((action) => {
        const label = actionLabel(action);
        return (
          <PlateButton
            key={label}
            small
            variant={QUIET.has(action.kind) ? "ghost" : "solid"}
            disabled={busy}
            onClick={() => onAction(action)}
          >
            {label}
          </PlateButton>
        );
      })}
    </div>
  );
}
