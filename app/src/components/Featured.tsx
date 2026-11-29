import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { resumen } from "@/data/catalog-store";
import { LINEAS, LINEA_ORDER } from "@/lib/lineas";
import type { Linea } from "@/data/types";

export function Featured() {
  const [active, setActive] = useState<Linea>("energia");
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const items = resumen.destacados[active] ?? [];
  const L = LINEAS[active];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % LINEA_ORDER.length;
    else if (e.key === "ArrowLeft") n = (i + LINEA_ORDER.length - 1) % LINEA_ORDER.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = LINEA_ORDER.length - 1;
    else return;
    e.preventDefault();
    setActive(LINEA_ORDER[n]);
    tabs.current[LINEA_ORDER[n]]?.focus();
  };

  if (!resumen.total) return null;

  return (
    <section id="destacados" className="bg-paper py-16 md:py-24" aria-labelledby="dest-h">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h2 id="dest-h" className="font-display text-4xl font-extrabold uppercase leading-none text-navy md:text-6xl">
            Destacados
          </h2>
          <div role="tablist" aria-label="Líneas de producto" className="flex flex-wrap gap-2">
            {LINEA_ORDER.map((id, i) => (
              <button
                key={id}
                ref={(el) => {
                  tabs.current[id] = el;
                }}
                role="tab"
                id={`tab-${id}`}
                type="button"
                aria-selected={active === id}
                aria-controls="panel-destacados"
                tabIndex={active === id ? 0 : -1}
                onClick={() => setActive(id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-[44px] rounded-full border px-5 font-semibold transition ${
                  active === id ? "border-navy bg-navy text-white" : "border-navy/25 bg-white text-navy hover:border-navy/50"
                }`}
              >
                {LINEAS[id].label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="tabpanel"
          id="panel-destacados"
          aria-labelledby={`tab-${active}`}
          className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4"
        >
          {items.slice(0, 8).map((p) => (
            <div key={p.id} className="flex w-[78%] shrink-0 snap-start sm:w-auto [&>article]:w-full">
              <ProductCard product={p} headingLevel="h3" />
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Link to={`/catalogo?linea=${active}`} className="btn-navy">
            Ver todo {L.label.toLowerCase()} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
