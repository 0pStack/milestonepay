import type { ReactElement } from "react";
import { Link, NavLink } from "react-router";
import { RegisterMark } from "../components/RegisterMark";
import { WalletButton } from "../components/WalletButton";
import { site } from "../content/site";

export function Header(): ReactElement {
  return (
    <header className="site-header">
      <Link to="/" viewTransition className="wordmark">
        <RegisterMark />
        <span>{site.name}</span>
      </Link>
      <nav aria-label="Main">
        <ul className="site-nav">
          {site.nav.map((item) => (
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
