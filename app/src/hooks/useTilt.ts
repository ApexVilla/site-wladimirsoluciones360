import { useCallback, useRef } from "react";

/**
 * Tilt 3D leve para las tarjetas de la vitrina. Escribe --rx/--ry en el elemento
 * (las capas hijas usan translateZ). Solo con puntero fino real y sin reduced-motion.
 */
export function useTilt<T extends HTMLElement = HTMLElement>(max = 8) {
  const ref = useRef<T | null>(null);
  const raf = useRef(0);

  const allowed = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse" || !allowed()) return;
      const { clientX, clientY } = e;
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (clientX - r.left) / r.width - 0.5;
        const y = (clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--rx", `${(-y * 2 * max).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(x * 2 * max).toFixed(2)}deg`);
      });
    },
    [max],
  );

  const onPointerLeave = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
