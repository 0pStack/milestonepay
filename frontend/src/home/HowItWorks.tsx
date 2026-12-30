import { useRef, type ReactElement } from "react";
import { Plates } from "../components/Plates";
import { home } from "../content/site";
import { useActiveStep } from "../lib/useActiveStep";

export function HowItWorks(): ReactElement {
  const { heading, card, steps } = home.how;
  const listRef = useRef<HTMLOListElement>(null);
  const active = useActiveStep(listRef);
  const step = steps[active] ?? steps[0];

  return (
    <section className="how" aria-labelledby="how-heading">
      <h2 id="how-heading" className="how__heading">
        {heading}
      </h2>
      <div className="how__stage" aria-hidden="true">
        <div className="proof crop" data-register={step.register}>
          <p className="proof__label">{card.label}</p>
          <Plates
            lines={[card.title]}
            register={step.register}
            className="proof__title"
          />
          <p className="proof__amount mono">{card.amount}</p>
          <p className="proof__state">{step.state}</p>
        </div>
      </div>
      <ol ref={listRef} className="how__steps" role="list">
        {steps.map((item, index) => (
          <li
            key={item.name}
            data-step={index}
            data-active={index === active}
            className="how__step"
          >
            <span className="how__index mono">{index + 1}</span>
            <Plates
              as="h3"
              lines={[item.name]}
              register={item.register}
              className="how__name"
            />
            <p className="how__text">{item.text}</p>
            <p className="how__state" data-register={item.register}>
              {item.state}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
