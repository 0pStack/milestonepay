import type { ReactElement } from "react";
import { ColorBar } from "../components/ColorBar";
import { PlateLink } from "../components/PlateLink";
import { Plates } from "../components/Plates";
import { Slug } from "../components/Slug";
import { home, site, walletCopy } from "../content/site";
import { TARGET_CHAIN_ID, getDeployment } from "../contract/deployments";
import { HowItWorks } from "../home/HowItWorks";
import { usePageMeta } from "../lib/usePageMeta";

const targetNetwork =
  getDeployment(TARGET_CHAIN_ID)?.name ?? walletCopy.unsupportedNetwork;

export function Home(): ReactElement {
  usePageMeta(home.title, site.description);

  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <Plates
          as="h1"
          id="hero-heading"
          lines={home.heading}
          register="out"
          className="hero__plates"
        />
        <p className="hero__lead">{home.lead}</p>
        <div className="hero__actions">
          <PlateLink to={home.primary.to}>{home.primary.label}</PlateLink>
          <PlateLink to={home.secondary.to} variant="ghost">
            {home.secondary.label}
          </PlateLink>
        </div>
        <figure className="hero__sample">
          <ColorBar patches={home.sample.patches} label="Example project" />
          <figcaption>{home.sample.caption}</figcaption>
        </figure>
        <p className="hero__network">{targetNetwork}</p>
      </section>

      <HowItWorks />

      <section className="roles" aria-labelledby="roles-heading">
        <h2 id="roles-heading" className="roles__heading">
          {home.roles.heading}
        </h2>
        <ul className="roles__list">
          {home.roles.items.map((role) => (
            <li key={role.name} className="roles__item">
              <h3 className="roles__name">{role.name}</h3>
              <p className="roles__text">{role.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rules" aria-labelledby="rules-heading">
        <h2 id="rules-heading" className="rules__heading">
          {home.rules.heading}
        </h2>
        <dl className="rules__list">
          {home.rules.items.map((rule) => (
            <div key={rule.text} className="rules__item">
              <dt className="rules__value">{rule.value}</dt>
              <dd className="rules__text">{rule.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Slug sheet="Home" />
    </>
  );
}
