import type { ReactElement } from "react";
import { PlateButton } from "../components/PlateButton";
import { detailsCopy } from "../content/projectCopy";

interface LoadProblemProps {
  heading: string;
  message: string;
  onRetry: () => void;
  retrying: boolean;
}

export function LoadProblem({
  heading,
  message,
  onRetry,
  retrying,
}: LoadProblemProps): ReactElement {
  return (
    <div className="sheet-problem" role="alert">
      <h2 className="sheet-problem__heading">{heading}</h2>
      <p className="sheet-problem__text">{message}</p>
      <PlateButton small variant="ghost" disabled={retrying} onClick={onRetry}>
        {detailsCopy.retry}
      </PlateButton>
    </div>
  );
}
