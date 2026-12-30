import { site } from "../content/site";

export function pageUrl(pathname: string): string {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return `${site.url}${path}`;
}
