import type { ReactElement } from "react";
import { TARGET_CHAIN_ID, getDeployment } from "../contract/deployments";
import { walletCopy } from "../content/site";

interface SlugProps {
  sheet: string;
}

export function Slug({ sheet }: SlugProps): ReactElement {
  const deployment = getDeployment(TARGET_CHAIN_ID);

  return (
    <dl className="slug">
      <div>
        <dt>Network</dt>
        <dd>{deployment?.name ?? walletCopy.unsupportedNetwork}</dd>
      </div>
      <div>
        <dt>Contract</dt>
        {deployment?.address ? (
          <dd className="mono">{deployment.address}</dd>
        ) : (
          <dd>{walletCopy.notDeployed}</dd>
        )}
      </div>
      <div>
        <dt>Sheet</dt>
        <dd>{sheet}</dd>
      </div>
    </dl>
  );
}
