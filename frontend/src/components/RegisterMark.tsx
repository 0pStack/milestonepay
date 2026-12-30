import type { ReactElement } from "react";
interface RegisterMarkProps {
  className?: string;
}

export function RegisterMark({
  className = "",
}: RegisterMarkProps): ReactElement {
  return (
    <svg
      className={`register-mark ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="12"
        cy="12"
        r="6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M12 1v22M1 12h22" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
