import type { ReactElement } from "react";
import type { Register } from "../content/site";

type PlateTag = "h1" | "h2" | "h3" | "p";

interface PlatesProps {
  as?: PlateTag;
  lines: readonly [string, ...string[]];
  register: Register;
  className?: string;
  id?: string;
}

const PLATES = ["c", "m", "y"] as const;

export function Plates({
  as: Tag = "p",
  lines,
  register,
  className = "",
  id,
}: PlatesProps): ReactElement {
  const text = lines.map((line, index) => (
    <span key={`${index}-${line}`} className="plates__line">
      {line}
    </span>
  ));

  return (
    <div className={`plates ${className}`} data-register={register}>
      <Tag id={id} className="plates__key">
        {text}
      </Tag>
      {register !== "none" &&
        PLATES.map((plate) => (
          <span
            key={plate}
            className={`plates__plate plates__plate--${plate}`}
            aria-hidden="true"
          >
            {text}
          </span>
        ))}
    </div>
  );
}
