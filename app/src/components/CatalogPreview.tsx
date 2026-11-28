import { Link } from "react-router-dom";
import { ArrowRight, BatteryCharging, Cable, Zap } from "lucide-react";
import { catalogo } from "@/data/catalogo";

const energia = catalogo.filter((i) => i.category === "energia");
const fibra = catalogo.filter((i) => i.category === "fibra");

const energiaHighlights = [
  "UPS Eaton 9PX online",
  "Bancos EBM y bypass",
  "PDU ATS / metered / básicas",
];

const fibraHighlights = [
  "Cables drop y aéreos",
  "ODF, OTB y empalme",
  "Splitters, patch y herramientas",
];

export function CatalogPreview() {
  return (
    <section id="catalogo" className="relative overflow-hidden bg-[var(--surface)] py-20 md:py-28">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal mb-12 max-w-2xl">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-dark">Catálogo técnico</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-navy md:text-4xl">Energía Eaton y Fibra Óptica</h2>
          <p className="mt-4 text-navy/70">
            {catalogo.length} productos organizados por línea. Sin precios — cotiza cada ítem por WhatsApp.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <PreviewCard
            to="/catalogo?linea=energia"
            eyebrow="Línea energía"
            title="UPS Eaton & PDU"
            count={energia.length}
            icon={BatteryCharging}
            highlights={energiaHighlights}
            tone="energia"
          />
          <PreviewCard
            to="/catalogo?linea=fibra"
            eyebrow="Línea óptica"
            title="Fibra Óptica STC"
            count={fibra.length}
            icon={Cable}
            highlights={fibraHighlights}
            tone="fibra"
          />
        </div>

        <div className="reveal mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-navy/10 bg-navy px-6 py-6 text-white md:px-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Zap size={22} aria-hidden />
            </span>
            <div>
              <p className="font-display text-lg font-bold">Catálogo completo con búsqueda y filtros</p>
              <p className="mt-1 text-sm text-white/70">SKU, marca, subcategoría y cotización directa.</p>
            </div>
          </div>
          <Link to="/catalogo" className="btn-gold">
            Abrir catálogo <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function PreviewCard({
  to,
  eyebrow,
  title,
  count,
  icon: Icon,
  highlights,
  tone,
}: {
  to: string;
  eyebrow: string;
  title: string;
  count: number;
  icon: typeof Zap;
  highlights: string[];
  tone: "energia" | "fibra";
}) {
  const isEnergia = tone === "energia";
  return (
    <Link
      to={to}
      className="reveal group relative block overflow-hidden rounded-[1.75rem] border border-navy/10 shadow-[0_20px_60px_-30px_rgba(11,31,58,0.55)] transition duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${isEnergia ? "from-navy via-navy-light to-[#1a3a5c]" : "from-[#06263f] via-[#0a3a5c] to-navy"}`} />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />
      <div
        className={`absolute -right-10 -top-10 h-48 w-48 rounded-full blur-3xl transition duration-500 group-hover:scale-125 ${
          isEnergia ? "bg-gold/30" : "bg-sky-400/30"
        }`}
        aria-hidden
      />

      <div className="relative z-10 p-7 text-white md:p-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={`font-display text-xs font-semibold uppercase tracking-[0.2em] ${isEnergia ? "text-gold" : "text-sky-300"}`}>
              {eyebrow}
            </p>
            <h3 className="mt-3 font-display text-3xl font-bold">{title}</h3>
          </div>
          <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 ${isEnergia ? "text-gold" : "text-sky-300"}`}>
            <Icon size={28} aria-hidden />
          </span>
        </div>

        <p className={`mt-6 font-display text-5xl font-extrabold ${isEnergia ? "text-gold" : "text-sky-300"}`}>{count}</p>
        <p className="text-sm text-white/65">referencias en catálogo</p>

        <ul className="mt-6 space-y-2">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm text-white/85">
              <span className={`h-1.5 w-1.5 rounded-full ${isEnergia ? "bg-gold" : "bg-sky-300"}`} aria-hidden />
              {h}
            </li>
          ))}
        </ul>

        <span className={`mt-8 inline-flex items-center gap-2 font-display text-sm font-semibold ${isEnergia ? "text-gold" : "text-sky-300"}`}>
          Ver productos <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
