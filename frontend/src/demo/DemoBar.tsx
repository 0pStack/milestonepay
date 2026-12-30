import { type ReactElement, useRef, useState } from "react";
import { demoCopy } from "../content/demoCopy";
import { useWallet } from "../wallet/walletContext";
import { DEMO_ROLES } from "./demoChain";
import "../styles/demo.css";

export function DemoBar(): ReactElement | null {
  const { demo } = useWallet();
  const [note, setNote] = useState<string | null>(null);
  const skipping = useRef(false);

  if (demo === null || demo.role === null) {
    return null;
  }
  const current = demo.role;

  const skip = async (): Promise<void> => {
    if (skipping.current) {
      return;
    }
    skipping.current = true;
    setNote(null);
    const moved = await demo.skipReviewPeriod();
    skipping.current = false;
    setNote(moved ? demoCopy.skipped : null);
  };

  const leave = (): void => {
    setNote(null);
    document.getElementById("main")?.focus();
    void demo.actAs(null);
  };

  return (
    <section className="demo-bar" aria-label={demoCopy.barLabel}>
      <p className="demo-bar__note">
        <span className="sheet-label">{demoCopy.barLabel}</span>{" "}
        {demoCopy.barNote}
      </p>
      <div
        className="demo-bar__roles"
        role="group"
        aria-label={demoCopy.rolesHeading}
      >
        {DEMO_ROLES.map((role) => (
          <button
            key={role}
            type="button"
            className="demo-chip"
            aria-pressed={role === current}
            onClick={() => void demo.actAs(role)}
          >
            {demoCopy.roleNames[role]}
          </button>
        ))}
      </div>
      <div className="demo-bar__tools">
        <button type="button" className="demo-chip" onClick={() => void skip()}>
          {demoCopy.skipAction}
        </button>
        <button type="button" className="demo-chip" onClick={leave}>
          {demoCopy.leave}
        </button>
      </div>
      <p className="demo-bar__status" role="status">
        {note}
      </p>
    </section>
  );
}
