import { useEffect } from "react";

/** Marca .reveal como .is-visible cuando entran en viewport. */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    if (!nodes.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: [0, 0.05, 0.12], rootMargin: "0px 0px 10% 0px" },
    );

    nodes.forEach((n) => {
      const rect = n.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 1.15 && rect.bottom > -80;
      if (inView) {
        n.classList.add("is-visible");
      } else {
        io.observe(n);
      }
    });

    // Seguridad: si algo quedó oculto tras 1.2s y está cerca del viewport, mostrar.
    const safety = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)").forEach((n) => {
        const rect = n.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.4) n.classList.add("is-visible");
      });
    }, 1200);

    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
