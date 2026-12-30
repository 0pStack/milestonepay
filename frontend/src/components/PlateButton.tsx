import type { ReactElement } from "react";
import { ButtonFace } from "./ButtonFace";

interface PlateButtonProps {
  children: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "solid" | "ghost";
  small?: boolean;
  disabled?: boolean;
  pressed?: boolean;
}

export function PlateButton({
  children,
  onClick,
  type = "button",
  variant = "solid",
  small = false,
  disabled = false,
  pressed,
}: PlateButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={`btn btn--${variant}${small ? " btn--small" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
    >
      <ButtonFace label={children} />
    </button>
  );
}
