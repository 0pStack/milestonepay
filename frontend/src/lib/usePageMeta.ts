import { useEffect } from "react";
import { useLocation } from "react-router";
import { pageUrl } from "./pageUrl";

function canonicalLink(): HTMLLinkElement {
  const existing = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (existing !== null) {
    return existing;
  }
  const link = document.createElement("link");
  link.rel = "canonical";
  document.head.append(link);
  return link;
}

export function usePageMeta(title: string, description: string): void {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    canonicalLink().href = pageUrl(pathname);
  }, [title, description, pathname]);
}
