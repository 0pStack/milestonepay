import { parseEther } from "ethers";
import { type ReactElement, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { PlateButton } from "../components/PlateButton";
import { Plates } from "../components/Plates";
import { TxStatus } from "../components/TxStatus";
import { demoCopy } from "../content/demoCopy";
import { createProject } from "../contract/escrowService";
import { DEMO_ROLES, demoParties } from "../demo/demoChain";
import { shortAddress } from "../lib/format";
import { usePageMeta } from "../lib/usePageMeta";
import { useTransaction } from "../lib/useTransaction";
import { useWallet } from "../wallet/walletContext";
import "../styles/demo.css";

export function Demo(): ReactElement {
  usePageMeta(demoCopy.title, demoCopy.description);
  const { wallet, escrow, demo } = useWallet();
  const { tx, busy: sending, run } = useTransaction();
  const navigate = useNavigate();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const role = demo?.role ?? null;
  const account = wallet.status === "connected" ? wallet.account : null;
  const locked =
    sending || tx.status === "unconfirmed" || tx.status === "confirmed";

  const createSample = async (): Promise<void> => {
    if (role !== "client" || escrow === null || wallet.status !== "connected") {
      return;
    }
    const provider = wallet.signer.provider;
    const result = await run(demoCopy.sampleAction, async (onSent) => {
      const parties = await demoParties(provider);
      return createProject(
        escrow,
        {
          title: demoCopy.sampleTitle,
          freelancer: parties.freelancer,
          arbiter: parties.arbiter,
          amounts: demoCopy.sampleAmounts.map((amount) => parseEther(amount)),
        },
        onSent,
      );
    });
    if (result.ok && mounted.current) {
      const target =
        result.value === null ? "/projects" : `/projects/${result.value}`;
      await navigate(target, { viewTransition: true });
    }
  };

  return (
    <div className="app-sheet demo">
      <header className="app-sheet__intro">
        <Plates
          as="h1"
          lines={demoCopy.heading}
          register="out"
          className="app-sheet__title"
        />
        <p className="app-sheet__lead">{demoCopy.lead}</p>
      </header>
      <div className="app-sheet__body demo__body">
        <p className="sheet-note">{demoCopy.localOnly}</p>

        <section className="demo__section" aria-labelledby="demo-roles">
          <h2 id="demo-roles" className="demo__heading">
            {demoCopy.rolesHeading}
          </h2>
          <div className="demo__buttons">
            {DEMO_ROLES.map((item) => (
              <PlateButton
                key={item}
                variant={item === role ? "solid" : "ghost"}
                pressed={item === role}
                disabled={demo === null}
                onClick={() => void demo?.actAs(item)}
              >
                {demoCopy.roles[item]}
              </PlateButton>
            ))}
          </div>
          {role !== null && account !== null && (
            <p className="sheet-note">
              {demoCopy.current} {demoCopy.roleNames[role].toLowerCase()}:{" "}
              <span className="mono">{shortAddress(account)}</span>
            </p>
          )}
        </section>

        <section className="demo__section" aria-labelledby="demo-sample">
          <h2 id="demo-sample" className="demo__heading">
            {demoCopy.sampleHeading}
          </h2>
          <p className="demo__text">{demoCopy.sampleText}</p>
          <PlateButton
            disabled={role !== "client" || escrow === null || locked}
            onClick={() => void createSample()}
          >
            {demoCopy.sampleAction}
          </PlateButton>
          {role !== "client" && (
            <p className="sheet-note">{demoCopy.sampleNeedsClient}</p>
          )}
          <TxStatus tx={tx} />
        </section>

        <section className="demo__section" aria-labelledby="demo-skip">
          <h2 id="demo-skip" className="demo__heading">
            {demoCopy.skipHeading}
          </h2>
          <p className="demo__text">{demoCopy.skipText}</p>
        </section>

        <section className="demo__section" aria-labelledby="demo-script">
          <h2 id="demo-script" className="demo__heading">
            {demoCopy.scriptHeading}
          </h2>
          <ol className="demo__script">
            {demoCopy.script.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
