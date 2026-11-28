import { useMemo, useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { catalogo, CATALOG_CATEGORIES, groupBySubcategory, type CatalogItem } from "@/data/catalogo";
import { waLink } from "@/lib/site";

type Props = {
  compact?: boolean;
};

export function CatalogBrowser({ compact = false }: Props) {
  const [category, setCategory] = useState<"all" | "energia" | "fibra">("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return catalogo.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!query) return true;
      return (
        item.sku.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.subcategory.toLowerCase().includes(query)
      );
    });
  }, [category, q]);

  const grouped = useMemo(() => groupBySubcategory(filtered), [filtered]);
  const entries = [...grouped.entries()];
  const limited = compact ? entries.slice(0, 4) : entries;

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categorías del catálogo">
          <CatBtn active={category === "all"} onClick={() => setCategory("all")}>
            Todos ({catalogo.length})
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
            placeholder="Buscar por SKU, nombre o tipo…"
            className="w-full rounded-xl border border-navy/15 bg-white py-3 pl-10 pr-4 text-navy shadow-sm focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
        </label>
      </div>

      <p className="mt-4 text-sm text-navy/65">
        {filtered.length} producto{filtered.length === 1 ? "" : "s"} · sin precios — solicita cotización por WhatsApp
      </p>

      <div className="mt-8 space-y-10">
        {limited.map(([sub, items]) => (
          <section key={sub} aria-labelledby={`sub-${sub}`}>
            <h3 id={`sub-${sub}`} className="font-display text-xl font-bold text-navy">
              {sub}
            </h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <CatalogCard key={item.sku} item={item} />
              ))}
            </ul>
          </section>
        ))}
        {!limited.length && (
          <p className="rounded-xl border border-dashed border-navy/20 p-8 text-center text-navy/70">
            No hay productos con ese filtro.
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
      className={`rounded-xl px-4 py-2 font-display text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        active ? "bg-navy text-white" : "bg-navy/5 text-navy hover:bg-navy/10"
      }`}
    >
      {children}
    </button>
  );
}

function CatalogCard({ item }: { item: CatalogItem }) {
  return (
    <li className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition hover:border-gold/40 hover:shadow-gold">
      <p className="font-display text-xs font-semibold uppercase tracking-wide text-gold-dark">{item.brand}</p>
      <h4 className="mt-1 font-display text-base font-bold text-navy">{item.name}</h4>
      <p className="mt-1 font-mono text-xs text-navy/55">{item.sku}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-navy/75">{item.description}</p>
      <a
        href={waLink(`Hola, me interesa cotizar el producto ${item.sku} (${item.name}).`)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline-gold mt-4 !border-navy/20 !px-4 !py-2 !text-sm !text-navy hover:!border-gold hover:!bg-gold/10 hover:!text-navy"
      >
        <MessageCircle size={16} aria-hidden />
        Cotizar
      </a>
    </li>
  );
}
