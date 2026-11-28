import { useEffect, useMemo, useState } from "react";
import {
  BatteryCharging,
  Cable,
  Cpu,
  HardDrive,
  Laptop,
  Monitor,
  Plug,
  Printer,
  Search,
  Server,
  Shield,
  Wrench,
  Zap,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { catalogo, CATALOG_CATEGORIES, groupBySubcategory, type CatalogItem } from "@/data/catalogo";
import { waLink } from "@/lib/site";

type CategoryFilter = "all" | "energia" | "fibra" | "tecnologia";

type Props = {
  compact?: boolean;
  initialCategory?: CategoryFilter;
};

const SUB_ICON: Record<string, typeof Zap> = {
  "UPS Online Double-Conversion (9PX)": BatteryCharging,
  "Bancos de Baterías (EBM)": BatteryCharging,
  "Accesorios UPS (Bypass / Transformador)": Cpu,
  "PDU — ATS": Plug,
  "PDU — Monitorables": Server,
  "PDU — Básicas": Plug,
  "Accesorios de Red / Gestión": Cpu,
  "Cabos Drop": Cable,
  "Cabos Aéreos (ASU / ADSS / Plano)": Cable,
  "Conectores y Adaptadores": Cable,
  "Patch Cords": Cable,
  Pigtails: Cable,
  "Splitters PLC": Cable,
  "ODF / Paneles": Server,
  "Cajas de Terminación (OTB)": Server,
  "Cajas de Empalme": Wrench,
  Rosetas: Cable,
  "Preformados de Tensión": Wrench,
  "Herramientas e Instalación": Wrench,
  Monitores: Monitor,
  "Monitores Gaming": Monitor,
  Portátiles: Laptop,
  Tablets: Laptop,
  "All-in-One": Laptop,
  Almacenamiento: HardDrive,
  Memoria: HardDrive,
  Pendrive: HardDrive,
  Impresoras: Printer,
  Consumibles: Printer,
  "UPS y Reguladores": BatteryCharging,
  Redes: Server,
  "SAT / POS": Printer,
  Havit: Cpu,
  Logitech: Cpu,
  "Cooling / Case": Wrench,
};

function iconFor(item: CatalogItem) {
  if (SUB_ICON[item.subcategory]) return SUB_ICON[item.subcategory];
  if (item.category === "energia") return Zap;
  if (item.category === "fibra") return Cable;
  return Laptop;
}

function accent(item: CatalogItem) {
  if (item.category === "energia") {
    return {
      bar: "from-amber-500/90 to-gold",
      chip: "bg-amber-500/15 text-amber-900 border-amber-500/25",
      panel: "from-navy via-navy-light to-[#1a3a5c]",
      glow: "rgba(201,162,39,0.35)",
    };
  }
  if (item.category === "fibra") {
    return {
      bar: "from-sky-400 to-cyan-300",
      chip: "bg-sky-500/15 text-sky-950 border-sky-500/25",
      panel: "from-[#06263f] via-[#0a3a5c] to-navy",
      glow: "rgba(56,189,248,0.35)",
    };
  }
  return {
    bar: "from-violet-400 to-fuchsia-300",
    chip: "bg-violet-500/15 text-violet-950 border-violet-500/25",
    panel: "from-[#1a1030] via-[#2a1848] to-navy",
    glow: "rgba(167,139,250,0.4)",
  };
}

export function CatalogBrowser({ compact = false, initialCategory = "all" }: Props) {
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [q, setQ] = useState("");

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return catalogo.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!query) return true;
      return (
        item.sku.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.subcategory.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query)
      );
    });
  }, [category, q]);

  const grouped = useMemo(() => groupBySubcategory(filtered), [filtered]);
  const entries = [...grouped.entries()];
  const limited = compact ? entries.slice(0, 3) : entries;

  const energiaCount = catalogo.filter((i) => i.category === "energia").length;
  const fibraCount = catalogo.filter((i) => i.category === "fibra").length;
  const techCount = catalogo.filter((i) => i.category === "tecnologia").length;

  return (
    <div>
      {!compact && (
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => setCategory("energia")}
            className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              category === "energia" ? "border-gold shadow-gold" : "border-navy/10 hover:border-gold/40"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy-light to-[#1a3a5c]" />
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gold/20 blur-2xl transition group-hover:bg-gold/35" />
            <div className="relative z-10 flex items-start justify-between gap-4 text-white">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-gold">Línea energía</p>
                <h3 className="mt-2 font-display text-xl font-bold md:text-2xl">UPS Eaton & PDU</h3>
                <p className="mt-2 max-w-sm text-sm text-white/75">Protección eléctrica y rack.</p>
                <p className="mt-4 font-display text-3xl font-bold text-gold">{energiaCount}</p>
                <p className="text-xs text-white/60">productos</p>
              </div>
              <Zap className="text-gold" size={36} aria-hidden />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCategory("fibra")}
            className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              category === "fibra" ? "border-sky-300 shadow-[0_12px_40px_-12px_rgba(56,189,248,0.45)]" : "border-navy/10 hover:border-sky-300/50"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#06263f] via-[#0a3a5c] to-navy" />
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-sky-400/20 blur-2xl transition group-hover:bg-sky-400/35" />
            <div className="relative z-10 flex items-start justify-between gap-4 text-white">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Línea óptica</p>
                <h3 className="mt-2 font-display text-xl font-bold md:text-2xl">Fibra Óptica STC</h3>
                <p className="mt-2 max-w-sm text-sm text-white/75">Drop, ODF, FTTH y empalme.</p>
                <p className="mt-4 font-display text-3xl font-bold text-sky-300">{fibraCount}</p>
                <p className="text-xs text-white/60">productos</p>
              </div>
              <Cable className="text-sky-300" size={36} aria-hidden />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCategory("tecnologia")}
            className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              category === "tecnologia"
                ? "border-violet-300 shadow-[0_12px_40px_-12px_rgba(167,139,250,0.5)]"
                : "border-navy/10 hover:border-violet-300/50"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a1030] via-[#2a1848] to-navy" />
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-violet-400/25 blur-2xl transition group-hover:bg-violet-400/40" />
            <div className="relative z-10 flex items-start justify-between gap-4 text-white">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Línea tecnología</p>
                <h3 className="mt-2 font-display text-xl font-bold md:text-2xl">Computación SUPRICOM</h3>
                <p className="mt-2 max-w-sm text-sm text-white/75">Laptops, monitores, periféricos y más.</p>
                <p className="mt-4 font-display text-3xl font-bold text-violet-300">{techCount}</p>
                <p className="text-xs text-white/60">productos</p>
              </div>
              <Laptop className="text-violet-300" size={36} aria-hidden />
            </div>
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-navy/10 bg-white/80 p-4 shadow-sm backdrop-blur md:flex-row md:items-center md:justify-between md:p-5">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categorías del catálogo">
          <CatBtn active={category === "all"} onClick={() => setCategory("all")}>
            Todos · {catalogo.length}
          </CatBtn>
          {CATALOG_CATEGORIES.map((c) => (
            <CatBtn key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              {c.label}
            </CatBtn>
          ))}
        </div>
        <label className="relative block w-full md:max-w-sm">
          <span className="sr-only">Buscar producto</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" size={18} aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar SKU, marca o tipo…"
            className="w-full rounded-xl border border-navy/15 bg-[var(--surface)] py-3 pl-10 pr-4 text-navy shadow-inner focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
        </label>
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-navy/65">
        <Shield size={14} className="text-gold" aria-hidden />
        {filtered.length} producto{filtered.length === 1 ? "" : "s"} visibles · sin precios · cotización por WhatsApp
      </p>

      <div className="mt-8 space-y-12">
        {limited.map(([sub, items]) => {
          const Icon = SUB_ICON[sub] ?? Zap;
          const cat = items[0]?.category;
          const badge =
            cat === "energia"
              ? "bg-navy text-gold"
              : cat === "fibra"
                ? "bg-[#0a3a5c] text-sky-300"
                : "bg-[#2a1848] text-violet-300";
          const lineLabel = cat === "energia" ? "Energía" : cat === "fibra" ? "Fibra óptica" : "Tecnología";

          return (
            <section key={sub} aria-labelledby={`sub-${sub}`}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-navy/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${badge}`}>
                    <Icon size={20} aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/45">
                      {lineLabel}
                    </p>
                    <h3 id={`sub-${sub}`} className="font-display text-xl font-bold text-navy md:text-2xl">
                      {sub}
                    </h3>
                  </div>
                </div>
                <p className="rounded-full bg-navy/5 px-3 py-1 font-display text-xs font-semibold text-navy/70">
                  {items.length} ítems
                </p>
              </div>

              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {(compact ? items.slice(0, 3) : items).map((item) => (
                  <CatalogCard key={item.sku} item={item} />
                ))}
              </ul>
            </section>
          );
        })}

        {!limited.length && (
          <p className="rounded-2xl border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
            No hay productos con ese filtro. Prueba otra categoría o limpia la búsqueda.
          </p>
        )}
      </div>
    </div>
  );
}

function CatBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-xl px-4 py-2.5 font-display text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        active ? "bg-navy text-white shadow-md" : "bg-navy/5 text-navy hover:bg-navy/10"
      }`}
    >
      {children}
    </button>
  );
}

function CatalogCard({ item }: { item: CatalogItem }) {
  const Icon = iconFor(item);
  const a = accent(item);
  const tags = item.description
    .split(";")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <li
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-[0_10px_40px_-24px_rgba(11,31,58,0.45)] transition duration-300 hover:-translate-y-1 hover:border-gold/35 hover:shadow-[0_20px_50px_-20px_rgba(11,31,58,0.55)]"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${a.panel}`}>
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
          aria-hidden
        />
        <div
          className="absolute -right-8 -top-10 h-36 w-36 rounded-full blur-2xl transition duration-500 group-hover:scale-125"
          style={{ background: a.glow }}
          aria-hidden
        />
        <div className="relative z-10 flex h-full items-center justify-between px-5">
          <div>
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{item.brand}</p>
            <p className="mt-1 font-mono text-xs text-white/85">{item.sku}</p>
          </div>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur">
            <Icon size={26} aria-hidden />
          </span>
        </div>
        <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${a.bar}`} />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h4 className="font-display text-lg font-bold leading-snug text-navy">{item.name}</h4>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy/70">{item.description}</p>

        {tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${a.chip}`}>
                {tag.length > 42 ? `${tag.slice(0, 40)}…` : tag}
              </li>
            ))}
          </ul>
        )}

        <a
          href={waLink(`Hola, me interesa cotizar el producto ${item.sku} (${item.name}).`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold mt-5 w-full !rounded-2xl py-3 text-sm"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Cotizar por WhatsApp
        </a>
      </div>
    </li>
  );
}
