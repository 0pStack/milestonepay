import type { ReactElement } from "react";
import { site } from "../content/site";

interface SlugProps {
  sheet: string;
}

export function Slug({ sheet }: SlugProps): ReactElement {
  return (
    <dl className="slug">
      <div>
        <dt>Network</dt>
        <dd>{site.network}</dd>
      </div>
      <div>
        <dt>Contract</dt>
        {site.contractAddress === null ? (
          <dd>Not deployed yet</dd>
        ) : (
          <dd className="mono">{site.contractAddress}</dd>
        )}
      </div>
      <div>
        <dt>Sheet</dt>
        <dd>{sheet}</dd>
      </div>
    </dl>
  );
}
