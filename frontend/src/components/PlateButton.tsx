import type { ReactElement } from "react";
import { ButtonFace } from "./ButtonFace";

interface PlateButtonProps {
  children: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "solid" | "ghost";
  small?: boolean;
  disabled?: boolean;
}

export function PlateButton({
  children,
  onClick,
  type = "button",
  variant = "solid",
  small = false,
  disabled = false,
}: PlateButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={`btn btn--${variant}${small ? " btn--small" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      <ButtonFace label={children} />
    </button>
  );
}
