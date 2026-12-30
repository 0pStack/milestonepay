import type { ReactElement } from "react";
import { Link } from "react-router";
import { ButtonFace } from "./ButtonFace";

interface PlateLinkProps {
  to: string;
  children: string;
  variant?: "solid" | "ghost";
}

export function PlateLink({
  to,
  children,
  variant = "solid",
}: PlateLinkProps): ReactElement {
  return (
    <Link to={to} viewTransition className={`btn btn--${variant}`}>
      <ButtonFace label={children} />
    </Link>
  );
}
