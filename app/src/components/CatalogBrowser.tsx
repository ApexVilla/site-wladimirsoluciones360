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
  X,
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

function lineMeta(cat: CatalogItem["category"]) {
  if (cat === "energia") {
    return {
      label: "Energía",
      panel: "from-[#0b1f3a] to-[#1a3a5c]",
      badge: "bg-gold/20 text-gold",
      ring: "group-hover:ring-gold/50",
      bar: "bg-gold",
    };
  }
  if (cat === "fibra") {
    return {
      label: "Fibra óptica",
      panel: "from-[#06263f] to-[#0a4a6c]",
      badge: "bg-sky-400/20 text-sky-200",
      ring: "group-hover:ring-sky-300/50",
      bar: "bg-sky-400",
    };
  }
  return {
    label: "Tecnología",
    panel: "from-[#1a1030] to-[#2f1b55]",
    badge: "bg-violet-400/20 text-violet-200",
    ring: "group-hover:ring-violet-300/50",
    bar: "bg-violet-400",
  };
}

function shortText(text: string, max = 88) {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trim()}…`;
}

export function CatalogBrowser({ compact = false, initialCategory = "all" }: Props) {
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<CatalogItem | null>(null);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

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
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          <LineChip
            active={category === "energia"}
            onClick={() => setCategory("energia")}
            title="UPS Eaton & PDU"
            count={energiaCount}
            tone="energia"
          />
          <LineChip
            active={category === "fibra"}
            onClick={() => setCategory("fibra")}
            title="Fibra Óptica STC"
            count={fibraCount}
            tone="fibra"
          />
          <LineChip
            active={category === "tecnologia"}
            onClick={() => setCategory("tecnologia")}
            title="Tecnología SUPRICOM"
            count={techCount}
            tone="tecnologia"
          />
        </div>
      )}

      <div className="sticky top-[4.5rem] z-20 mb-6 flex flex-col gap-3 rounded-2xl border border-navy/10 bg-white/95 p-3 shadow-sm backdrop-blur md:flex-row md:items-center md:justify-between md:p-4">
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
        <label className="relative block w-full md:max-w-xs">
          <span className="sr-only">Buscar producto</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" size={18} aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar producto o SKU…"
            className="w-full rounded-xl border border-navy/15 bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm text-navy focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
        </label>
      </div>

      <p className="mb-6 flex items-center gap-2 text-sm text-navy/60">
        <Shield size={14} className="text-gold" aria-hidden />
        {filtered.length} productos · sin precios · toca una tarjeta para ver el detalle
      </p>

      <div className="space-y-12">
        {limited.map(([sub, items]) => {
          const Icon = SUB_ICON[sub] ?? iconFor(items[0]);
          const meta = lineMeta(items[0].category);
          return (
            <section key={sub} aria-labelledby={`sub-${sub}`}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.panel} text-white`}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-navy/45">{meta.label}</p>
                    <h3 id={`sub-${sub}`} className="font-display text-lg font-bold text-navy md:text-xl">
                      {sub}
                    </h3>
                  </div>
                </div>
                <span className="rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold text-navy/65">{items.length}</span>
              </div>

              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {(compact ? items.slice(0, 5) : items).map((item) => (
                  <CatalogCard key={`${item.sku}-${item.name}`} item={item} onOpen={() => setSelected(item)} />
                ))}
              </ul>
            </section>
          );
        })}

        {!limited.length && (
          <p className="rounded-2xl border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
            No hay productos con ese filtro.
          </p>
        )}
      </div>

      {selected && <ProductModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function LineChip({
  active,
  onClick,
  title,
  count,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  count: number;
  tone: "energia" | "fibra" | "tecnologia";
}) {
  const colors =
    tone === "energia"
      ? active
        ? "border-gold bg-navy text-white"
        : "border-navy/10 bg-white hover:border-gold/40"
      : tone === "fibra"
        ? active
          ? "border-sky-400 bg-[#06263f] text-white"
          : "border-navy/10 bg-white hover:border-sky-300/50"
        : active
          ? "border-violet-400 bg-[#1a1030] text-white"
          : "border-navy/10 bg-white hover:border-violet-300/50";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${colors}`}
    >
      <p className="font-display text-sm font-bold">{title}</p>
      <p className={`mt-1 text-xs ${active ? "text-white/70" : "text-navy/55"}`}>{count} productos</p>
    </button>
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
      className={`rounded-lg px-3 py-2 font-display text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:text-sm ${
        active ? "bg-navy text-white" : "bg-navy/5 text-navy hover:bg-navy/10"
      }`}
    >
      {children}
    </button>
  );
}

function CatalogCard({ item, onOpen }: { item: CatalogItem; onOpen: () => void }) {
  const Icon = iconFor(item);
  const meta = lineMeta(item.category);

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white text-left shadow-sm ring-1 ring-transparent transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${meta.ring} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`}
      >
        <div className={`relative aspect-[4/3] bg-gradient-to-br ${meta.panel}`}>
          <div className="absolute left-2.5 top-2.5 rounded-md bg-black/35 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
            {item.brand}
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-sm transition group-hover:scale-105">
              <Icon size={28} aria-hidden />
            </span>
          </div>
          <div className={`absolute inset-x-0 bottom-0 h-0.5 ${meta.bar}`} />
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <p className="font-mono text-[10px] text-navy/45">{item.sku}</p>
          <h4 className="font-display text-sm font-bold leading-snug text-navy line-clamp-2">{item.name}</h4>
          <p className="line-clamp-2 text-xs leading-relaxed text-navy/60">{shortText(item.description, 96)}</p>
          <span className="mt-auto pt-2 font-display text-xs font-semibold text-gold-dark group-hover:underline">
            Ver detalle →
          </span>
        </div>
      </button>
    </li>
  );
}

function ProductModal({ item, onClose }: { item: CatalogItem; onClose: () => void }) {
  const Icon = iconFor(item);
  const meta = lineMeta(item.category);
  const specs = item.description
    .split(/[;|•]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="product-title">
      <button type="button" className="absolute inset-0 bg-navy/60 backdrop-blur-sm" aria-label="Cerrar" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:mx-4 sm:rounded-3xl">
        <div className={`relative h-40 shrink-0 bg-gradient-to-br ${meta.panel}`}>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            aria-label="Cerrar detalle"
          >
            <X size={18} />
          </button>
          <div className="absolute left-4 top-4 rounded-md bg-black/35 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
            {meta.label} · {item.brand}
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-white backdrop-blur">
              <Icon size={40} aria-hidden />
            </span>
          </div>
          <div className={`absolute inset-x-0 bottom-0 h-1 ${meta.bar}`} />
        </div>

        <div className="overflow-y-auto p-5 md:p-6">
          <p className="font-mono text-xs text-navy/50">SKU {item.sku}</p>
          <h2 id="product-title" className="mt-1 font-display text-2xl font-bold leading-tight text-navy">
            {item.name}
          </h2>
          <p className="mt-1 text-sm text-navy/55">{item.subcategory}</p>

          <div className="mt-5 rounded-2xl border border-navy/10 bg-[var(--surface)] p-4">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-navy/45">Descripción</p>
            <p className="mt-2 text-sm leading-relaxed text-navy/80">{item.description}</p>
          </div>

          {specs.length > 1 && (
            <ul className="mt-4 space-y-2">
              {specs.map((s) => (
                <li key={s} className="flex gap-2 text-sm text-navy/75">
                  <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${meta.bar}`} aria-hidden />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={waLink(`Hola, me interesa cotizar el producto ${item.sku} (${item.name}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex-1 !rounded-2xl py-3.5 text-sm"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Cotizar por WhatsApp
            </a>
            <button type="button" onClick={onClose} className="rounded-2xl border border-navy/15 px-5 py-3.5 font-display text-sm font-semibold text-navy hover:bg-navy/5">
              Seguir mirando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
