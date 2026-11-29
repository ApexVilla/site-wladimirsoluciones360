import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Minus, Plus } from "lucide-react";
import type { Product } from "@/data/types";
import { LINEAS } from "@/lib/lineas";
import { useQuote } from "@/lib/quote";
import { waLink } from "@/lib/site";
import { IsoArt } from "@/components/IsoArt";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const COLOR_CSS: Record<string, string> = {
  negro: "#111827",
  blanco: "#ffffff",
  gris: "#8A97A8",
  plateado: "#C0C7D1",
  plata: "#C0C7D1",
  azul: "#2563EB",
  rojo: "#DC2626",
  verde: "#16A34A",
  rosado: "#EC77A8",
  rosa: "#EC77A8",
  morado: "#7C3AED",
  amarillo: "#EAB308",
  naranja: "#F97316",
  dorado: "#C9A227",
  beige: "#D8C3A0",
  marron: "#7B4A2B",
  celeste: "#7DD3FC",
  transparente: "#E5ECF4",
};

export function ColorDot({ color }: { color: string }) {
  const k = color
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[\s/,-]+/)[0];
  const css = COLOR_CSS[k];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-body">
      <span aria-hidden className="h-3 w-3 rounded-full border border-navy/30" style={{ background: css ?? "transparent" }} />
      {color}
    </span>
  );
}

/** SKU como botón: copia al portapapeles y avisa con aria-live. */
export function CopySku({ sku, className = "" }: { sku: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const t = useRef<number>();
  useEffect(() => () => window.clearTimeout(t.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sku);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = sku;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* sin portapapeles */
      }
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <span className={`inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={copy}
        title="Copiar SKU"
        className="-my-2 inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-md py-2 pr-2 font-mono text-xs font-medium text-body hover:text-navy"
      >
        <span className="truncate">SKU {sku}</span>
        {copied ? <Check size={13} aria-hidden className="shrink-0 text-led-t" /> : <Copy size={13} aria-hidden className="shrink-0" />}
        <span className="sr-only">: copiar</span>
      </button>
      <span role="status" aria-live="polite" className={copied ? "ml-1 text-xs font-semibold text-led-t" : "sr-only"}>
        {copied ? "Copiado" : ""}
      </span>
    </span>
  );
}

/** Botón "Agregar a cotización" que pasa a stepper − N + una vez agregado. */
export function QuoteControl({ product, block = true }: { product: Product; block?: boolean }) {
  const { qtyOf, add, setQty } = useQuote();
  const qty = qtyOf(product.id);
  const addRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef<"add" | "plus" | null>(null);
  useEffect(() => {
    if (refocus.current === "add" && qty === 0) addRef.current?.focus();
    if (refocus.current === "plus" && qty > 0) plusRef.current?.focus();
    refocus.current = null;
  }, [qty]);
  const name = [product.brand, product.title].filter(Boolean).join(" ");
  if (qty === 0) {
    return (
      <button
        ref={addRef}
        type="button"
        onClick={() => {
          refocus.current = "plus";
          add(product);
        }}
        aria-label={`Agregar a cotización: ${name}`}
        className={`btn-navy min-h-[48px] ${block ? "w-full" : ""}`}
      >
        <Plus size={16} aria-hidden /> Agregar a cotización
      </button>
    );
  }
  return (
    <div role="group" aria-label={`Cantidad en cotización: ${name}`} className={`flex min-h-[48px] items-stretch overflow-hidden rounded-xl bg-gold text-ink ${block ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={() => {
          if (qty === 1) refocus.current = "add";
          setQty(product.id, qty - 1);
        }}
        aria-label={qty === 1 ? `Quitar de la cotización: ${name}` : `Quitar una unidad: ${name}`}
        className="flex min-w-[48px] items-center justify-center hover:bg-gold-light"
      >
        <Minus size={18} aria-hidden />
      </button>
      <output aria-live="polite" className="flex flex-1 items-center justify-center gap-1.5 text-sm font-semibold">
        <Check size={15} aria-hidden /> En cotización · {qty}
      </output>
      <button
        ref={plusRef}
        type="button"
        onClick={() => add(product)}
        aria-label={`Agregar una unidad: ${name}`}
        className="flex min-w-[48px] items-center justify-center hover:bg-gold-light"
      >
        <Plus size={18} aria-hidden />
      </button>
    </div>
  );
}

function consultLink(p: Pick<Product, "brand" | "title" | "sku">) {
  return waLink(`Hola, quisiera consultar por: ${[p.brand, p.title].filter(Boolean).join(" ")} — SKU ${p.sku}`);
}

const supportsVT = typeof document !== "undefined" && "startViewTransition" in document;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const ProductCard = memo(function ProductCard({ product: p, headingLevel = "h3" }: { product: Product; headingLevel?: "h2" | "h3" }) {
  const L = LINEAS[p.linea];
  const H = headingLevel;
  const name = [p.brand, p.title].filter(Boolean).join(" ");
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-navy/10 bg-white shadow-card transition duration-200 focus-within:shadow-lift focus-within:ring-2 focus-within:ring-navy active:scale-[.99] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-lift"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 470px" }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink [perspective:600px]">
        <div className="h-full w-full" style={{ viewTransitionName: `p-${p.id}` }}>
          <IsoArt
            family={p.family}
            linea={p.linea}
            className="h-full w-full origin-center transition-transform duration-300 ease-out [transform-style:preserve-3d] motion-safe:group-focus-within:[transform:translate3d(0,-2%,30px)_scale(1.05)] motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:[transform:translate3d(0,-2%,30px)_scale(1.05)]"
            size="sm"
          />
        </div>
        {p.brand && (
          <span className="absolute left-3 top-3 rounded-md bg-ink/80 px-2 py-1 font-mono text-xs font-medium uppercase tracking-wider text-white ring-1 ring-white/20">
            {p.brand}
          </span>
        )}
      </div>
      <div aria-hidden className="h-[3px]" style={{ background: L.accent }} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className={`font-mono text-xs font-medium uppercase tracking-wider ${L.tw.text}`}>{p.tipoLabel}</p>
        <H className="font-display text-[1.35rem] font-extrabold uppercase leading-[1.05] text-navy">
          <Link
            to={`/catalogo/${encodeURIComponent(p.id)}`}
            viewTransition={supportsVT && !reduce()}
            aria-label={name}
            className="rounded after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none"
          >
            {p.title}
          </Link>
        </H>
        {p.chips.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Características">
            {p.chips.slice(0, 4).map((c) => (
              <li key={c} className="chip">
                {c}
              </li>
            ))}
          </ul>
        )}
        {p.color && <ColorDot color={p.color} />}
        <CopySku sku={p.sku} className="relative z-10 self-start" />
        <div className="relative z-10 mt-auto flex flex-col gap-2 pt-2">
          <QuoteControl product={p} />
          <a
            href={consultLink(p)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Consultar por WhatsApp: ${name} (abre en una pestaña nueva)`}
            className="btn-ghost min-h-[44px] !py-2 text-sm"
          >
            <WhatsAppIcon className="h-4 w-4" /> Consultar
          </a>
        </div>
      </div>
    </article>
  );
});
