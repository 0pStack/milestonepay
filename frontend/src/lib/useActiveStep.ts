import { useEffect, useState, type RefObject } from "react";

export function useActiveStep(listRef: RefObject<HTMLElement | null>): number {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (!(hit?.target instanceof HTMLElement)) {
          return;
        }
        const index = Number(hit.target.dataset.step);
        if (Number.isInteger(index)) {
          setActive(index);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    list
      .querySelectorAll("[data-step]")
      .forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [listRef]);

  return active;
}
