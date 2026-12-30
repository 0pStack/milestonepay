import { useEffect } from "react";

export function useNoIndex(): void {
  useEffect(() => {
    document.querySelector('link[rel="canonical"]')?.remove();
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
    return () => meta.remove();
  }, []);
}
