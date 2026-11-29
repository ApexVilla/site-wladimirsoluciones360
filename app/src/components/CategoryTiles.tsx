import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { IsoArt } from "@/components/IsoArt";
import { resumen } from "@/data/catalog-store";
import type { Family, Linea } from "@/data/types";
import { useTilt } from "@/hooks/useTilt";
import { LINEAS, LINEA_ORDER } from "@/lib/lineas";
import "./CategoryTiles.css";

const REP: Record<Linea, Family> = {
  energia: "ups",
  fibra: "carrete",
  tecnologia: "monitor",
};
const RING: Record<Linea, string> = {
  energia: "focus-visible:outline-[#E0BD4F]",
  fibra: "focus-visible:outline-[#3CD6E8]",
  tecnologia: "focus-visible:outline-[#4ADE9A]",
};

function Tile({ linea, count }: { linea: Linea; count: number }) {
  const L = LINEAS[linea];
  const tilt = useTilt<HTMLAnchorElement>(8);
  return (
    <div className="ct-persp">
      <Link
        ref={tilt.ref}
        to={`/catalogo?linea=${linea}`}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        className={`ct-tile group on-dark ${RING[linea]}`}
        style={{ ["--acc" as string]: L.accent }}
        aria-label={`${L.label}: ver ${count} productos`}
      >
        <span className="ct-bg" aria-hidden />
        <span className="ct-num" aria-hidden>
          {count}
        </span>
        <span className="ct-top font-mono">{L.kicker}</span>
        <span className="ct-art" aria-hidden>
          <IsoArt
            family={REP[linea]}
            linea={linea}
            size="lg"
            className="h-full w-full"
          />
        </span>
        <span className="ct-text">
          <span className="ct-title font-display">{L.label}</span>
          <span className="ct-blurb">{L.blurb}</span>
          <span className="ct-cta">
            Ver {count} productos{" "}
            <ArrowRight
              size={16}
              aria-hidden
              className="transition group-hover:translate-x-1"
            />
          </span>
        </span>
      </Link>
    </div>
  );
}

export function CategoryTiles() {
  const counts = new Map(resumen.lineas.map((l) => [l.id, l.count]));
  return (
    <section
      id="lineas"
      className="section-dark relative overflow-hidden py-16 md:py-24"
      aria-labelledby="lineas-h"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2
            id="lineas-h"
            className="font-display text-4xl font-extrabold uppercase leading-[0.95] md:text-6xl"
          >
            Tres líneas,
            <br />
            un solo proveedor
          </h2>
          <p className="max-w-sm text-mist">
            Elige por dónde empezar. Cada línea abre su catálogo filtrado, con
            búsqueda por SKU.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3 md:gap-6">
          {LINEA_ORDER.map((id) => (
            <Tile key={id} linea={id} count={counts.get(id) ?? 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

