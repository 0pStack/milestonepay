import type { ReactElement } from "react";
import { ButtonFace } from "./ButtonFace";

interface PlateButtonProps {
  children: string;
  onClick: () => void;
  variant?: "solid" | "ghost";
  small?: boolean;
  disabled?: boolean;
}

export function PlateButton({
  children,
  onClick,
  variant = "solid",
  small = false,
  disabled = false,
}: PlateButtonProps): ReactElement {
  return (
    <button
      type="button"
      className={`btn btn--${variant}${small ? " btn--small" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      <ButtonFace label={children} />
    </button>
  );
}
