import type { ReactElement } from "react";
import { Link, NavLink } from "react-router";
import { RegisterMark } from "../components/RegisterMark";
import { WalletButton } from "../components/WalletButton";
import { demoCopy } from "../content/demoCopy";
import { site } from "../content/site";

const nav = import.meta.env.DEV
  ? [...site.nav, { to: "/demo", label: demoCopy.navLabel }]
  : site.nav;

export function Header(): ReactElement {
  return (
    <header className="site-header">
      <Link to="/" viewTransition className="wordmark">
        <RegisterMark />
        <span>{site.name}</span>
      </Link>
      <nav aria-label="Main">
        <ul className="site-nav">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end
                viewTransition
                className="site-nav__link"
              >
                <RegisterMark className="site-nav__mark" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <WalletButton />
    </header>
  );
}
