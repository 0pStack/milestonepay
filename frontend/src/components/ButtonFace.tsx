import type { ReactElement } from "react";
import { RegisterMark } from "./RegisterMark";

interface ButtonFaceProps {
  label: string;
}

const PLATES = ["c", "m", "y"] as const;

export function ButtonFace({ label }: ButtonFaceProps): ReactElement {
  return (
    <>
      <RegisterMark className="btn__mark" />
      <span className="btn__label">{label}</span>
      {PLATES.map((plate) => (
        <span
          key={plate}
          className={`btn__plate btn__plate--${plate}`}
          aria-hidden="true"
        />
      ))}
    </>
  );
}
