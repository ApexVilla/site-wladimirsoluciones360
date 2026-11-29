import { useEffect, useRef } from "react";
import "./HeroScene.css";

/**
 * Póster isométrico: racks de energía con LEDs + fibra con pulso de luz.
 * Tres capas SVG a distinta profundidad (CSS perspective + translateZ) que
 * reaccionan al puntero solo con puntero fino y sin reduced-motion.
 * Es decorativo: aria-hidden. No bloquea el LCP (SVG inline, sin JS para pintar).
 */

const STEP_X = 77.94;
const STEP_Y = 45;
const W = 60.62;
const RACKS = [150, 174, 150, 174];

function Rack({ i, h }: { i: number; h: number }) {
  const ox = 168.92 + i * STEP_X;
  const oy = 273 + i * STEP_Y;
  const rows = h === 150 ? 9 : 11;
  const pts = (a: number[][]) => a.map((p) => p.join(",")).join(" ");
  const stroke = { stroke: "#5E86B8", strokeOpacity: 0.45, strokeWidth: 0.6, strokeLinejoin: "round" as const };
  const units = Array.from({ length: rows }, (_, r) => {
    const y = 10 + r * 14;
    const hot = (r + i) % 3 === 0;
    return (
      <g key={r}>
        <rect x="9" y={y} width="52" height="9" fill="#0E2441" stroke="#2C4D78" strokeWidth=".5" />
        <circle cx="14" cy={y + 4.5} r="1.5" className={`hs-led hs-l${(r + i) % 4}`} fill="#4ADE9A" />
        <rect x="40" y={y + 2.5} width="16" height="4" fill={hot ? "#E0BD4F" : "#173558"} />
      </g>
    );
  });
  return (
    <g>
      <polygon points={pts([[ox + W + 48.5, oy + 7], [ox + W, oy + 35], [ox + W, oy + 35 - h], [ox + W + 48.5, oy + 7 - h]])} fill="#0E2441" {...stroke} />
      <polygon points={pts([[ox, oy], [ox + W, oy + 35], [ox + W, oy + 35 - h], [ox, oy - h]])} fill="#173558" {...stroke} />
      <polygon points={pts([[ox + 48.5, oy - h - 28], [ox + W + 48.5, oy + 7 - h], [ox + W, oy + 35 - h], [ox, oy - h]])} fill="#2C4D78" {...stroke} />
      <g transform={`matrix(0.87 0.5 0 -1 ${ox} ${oy})`}>
        <rect x="5" y="6" width="60" height={h - 12} fill="#06152A" />
        {units}
      </g>
    </g>
  );
}

const CABLE = "M168.92,269 C174.12,330 252.06,345 269.38,395 S399.28,440 407.94,485";

export function HeroScene({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    // Las animaciones (pulso de la fibra, LED) arrancan después de la carga y en reposo
    // del hilo principal, para no competir con el primer render ni con la interacción.
    let ready = false;
    const sync = () => {
      el.dataset.paused = ready && visible ? "false" : "true";
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    let idle = 0;
    const start = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const go = () => {
        ready = true;
        sync();
      };
      idle = ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--rx", `${ty * -7}deg`);
      el.style.setProperty("--ry", `${tx * 9}deg`);
    };
    const onMove = (e: PointerEvent) => {
      if (!visible || !fine.matches || reduced.matches || e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("load", start);
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (cic) cic(idle);
      else window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrap} className={`hero-scene ${className}`} aria-hidden="true" data-paused="true">
      <div className="hs-stage">
        <svg className="hs-layer hs-back" viewBox="0 0 700 560" focusable="false">
          <defs>
            <radialGradient id="hs-glow" cx="50%" cy="45%" r="55%">
              <stop offset="0" stopColor="#3CD6E8" stopOpacity=".22" />
              <stop offset="1" stopColor="#3CD6E8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="350" cy="300" rx="330" ry="250" fill="url(#hs-glow)" />
          <g fill="none" stroke="#5E86B8" strokeOpacity=".25" strokeWidth="1">
            <ellipse cx="350" cy="470" rx="260" ry="52" />
            <ellipse cx="350" cy="470" rx="190" ry="38" />
            <ellipse cx="350" cy="470" rx="120" ry="24" />
          </g>
        </svg>
        <svg className="hs-layer hs-mid" viewBox="0 0 700 560" focusable="false">
          <g transform="translate(20,-10)">
            {RACKS.map((h, i) => (
              <Rack key={i} i={i} h={h} />
            ))}
          </g>
        </svg>
        <svg className="hs-layer hs-front" viewBox="0 0 700 560" focusable="false">
          <defs>
            <filter id="hs-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <g transform="translate(20,-10)" fill="none" strokeLinecap="round">
            <path d={CABLE} stroke="#3CD6E8" strokeOpacity=".3" strokeWidth="9" filter="url(#hs-blur)" />
            <path d={CABLE} stroke="#3CD6E8" strokeWidth="2" />
            <path className="hs-pulse" d={CABLE} stroke="#fff" strokeWidth="3.2" pathLength="100" />
            <path className="hs-pulse hs-p2" d={CABLE} stroke="#E0BD4F" strokeWidth="2.4" pathLength="100" />
            <circle cx="407.94" cy="485" r="4" fill="#3CD6E8" />
          </g>
        </svg>
      </div>
    </div>
  );
}

