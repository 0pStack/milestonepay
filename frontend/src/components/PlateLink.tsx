import type { ReactElement } from "react";
import { Link } from "react-router";
import { RegisterMark } from "./RegisterMark";

interface PlateLinkProps {
  to: string;
  children: string;
  variant?: "solid" | "ghost";
}

const PLATES = ["c", "m", "y"] as const;

export function PlateLink({
  to,
  children,
  variant = "solid",
}: PlateLinkProps): ReactElement {
  return (
    <Link to={to} viewTransition className={`btn btn--${variant}`}>
      <RegisterMark className="btn__mark" />
      <span className="btn__label">{children}</span>
      {PLATES.map((plate) => (
        <span
          key={plate}
          className={`btn__plate btn__plate--${plate}`}
          aria-hidden="true"
        />
      ))}
    </Link>
  );
}
