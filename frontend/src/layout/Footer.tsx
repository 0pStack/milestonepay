import type { ReactElement } from "react";
import { useLocation } from "react-router";
import { RegisterMark } from "../components/RegisterMark";
import { site } from "../content/site";

export function Footer(): ReactElement {
  const isHome = useLocation().pathname === "/";

  return (
    <footer
      className={isHome ? "site-footer" : "site-footer site-footer--compact"}
    >
      {isHome && (
        <div className="site-footer__finale">
          <RegisterMark className="site-footer__mark" />
          <p className="site-footer__line">{site.footer.line}</p>
        </div>
      )}
      <div className="site-footer__meta">
        <p>{site.footer.note}</p>
        <a className="inline-link" href={site.repoUrl}>
          {site.footer.sourceLabel}
        </a>
        <p className="site-footer__colophon">{site.footer.colophon}</p>
      </div>
    </footer>
  );
}
