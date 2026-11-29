import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { resumen, useCatalog } from "@/data/catalog-store";
import type { Linea, Product } from "@/data/types";
import { LINEAS, LINEA_ORDER, isLinea } from "@/lib/lineas";
import { searchProducts } from "@/lib/search";
import { useMeta } from "@/lib/meta";
import { waLink } from "@/lib/site";
import { ProductCard } from "@/components/ProductCard";
import { SearchBox } from "@/components/SearchBox";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const PAGE = 24;
const ORDENES = [
  ["relevancia", "Relevancia"],
  ["nombre", "Nombre A-Z"],
  ["marca", "Marca"],
  ["specs", "Más especificaciones primero"],
] as const;
type Orden = (typeof ORDENES)[number][0];

type Filters = { linea?: Linea; tipo?: string; marcas: string[]; specs: Record<string, string[]> };
type Skip = "linea" | "tipo" | "marca" | `spec:${string}` | undefined;

function passes(p: Product, f: Filters, skip?: Skip) {
  if (skip !== "linea" && f.linea && p.linea !== f.linea) return false;
  if (skip !== "tipo" && f.tipo && p.tipo !== f.tipo) return false;
  if (skip !== "marca" && f.marcas.length && !f.marcas.includes(p.brand)) return false;
  for (const [k, vals] of Object.entries(f.specs)) {
    if (skip === `spec:${k}` || !vals.length) continue;
    if (!p.specs.some((s) => s.key === k && vals.includes(s.value))) return false;
  }
  return true;
}

type Count = { value: string; label: string; count: number };
type SpecFacet = { key: string; label: string; values: Count[] };

const tally = (items: string[]) => {
  const m = new Map<string, number>();
  for (const i of items) m.set(i, (m.get(i) ?? 0) + 1);
  return m;
};

function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Migas de pan" className="text-sm text-body">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {it.to ? (
              <Link to={it.to} className="inline-flex min-h-[24px] items-center font-semibold underline-offset-2 hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-navy">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function CheckList({
  legend,
  name,
  items,
  selected,
  onToggle,
  dense,
  limit = 8,
  type = "checkbox",
}: {
  legend: string;
  name: string;
  items: Count[];
  selected: string[];
  onToggle: (v: string) => void;
  dense: boolean;
  limit?: number;
  type?: "checkbox" | "radio";
}) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.filter((it, i) => i < limit || selected.includes(it.value));
  if (!items.length) return null;
  return (
    <fieldset className="border-t border-navy/10 pt-3">
      <legend className="kicker mb-1 text-body">{legend}</legend>
      <ul>
        {shown.map((it) => {
          const id = `${name}-${it.value}`;
          return (
            <li key={it.value}>
              <label htmlFor={id} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-1 text-sm hover:bg-paper ${dense ? "min-h-[36px]" : "min-h-[44px]"}`}>
                <input id={id} type={type} name={type === "radio" ? name : undefined} checked={selected.includes(it.value)} onChange={() => onToggle(it.value)} className="h-4 w-4 shrink-0 accent-navy" />
                <span className="min-w-0 flex-1 truncate">{it.label}</span>
                <span className="font-mono text-xs text-body">{it.count}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {items.length > limit && (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className="mt-1 min-h-[36px] px-1 text-sm font-semibold text-navy underline underline-offset-2">
          {all ? "Ver menos" : `Ver más (${items.length - limit})`}
        </button>
      )}
    </fieldset>
  );
}

type PanelProps = {
  dense: boolean;
  prefix: string;
  lineaCounts: Count[];
  linea?: Linea;
  onLinea: (l?: Linea) => void;
  tipos: Count[];
  tipo?: string;
  onTipo: (t?: string) => void;
  marcas: Count[];
  marcaSel: string[];
  onMarca: (m: string) => void;
  specFacets: SpecFacet[];
  specSel: Record<string, string[]>;
  onSpec: (k: string, v: string) => void;
};

function FacetsPanel(p: PanelProps) {
  return (
    <div className="space-y-4">
      <CheckList
        legend="Línea"
        name={`${p.prefix}-linea`}
        type="radio"
        dense={p.dense}
        items={[{ value: "", label: "Todas", count: p.lineaCounts.reduce((s, c) => s + c.count, 0) }, ...p.lineaCounts]}
        selected={[p.linea ?? ""]}
        onToggle={(v) => p.onLinea(isLinea(v) ? v : undefined)}
        limit={9}
      />
      <CheckList
        legend="Tipo"
        name={`${p.prefix}-tipo`}
        type="radio"
        dense={p.dense}
        items={p.tipos.length ? [{ value: "", label: "Todos", count: p.tipos.reduce((s, c) => s + c.count, 0) }, ...p.tipos] : []}
        selected={[p.tipo ?? ""]}
        onToggle={(v) => p.onTipo(v || undefined)}
        limit={7}
      />
      <CheckList legend="Marca" name={`${p.prefix}-marca`} dense={p.dense} items={p.marcas} selected={p.marcaSel} onToggle={p.onMarca} />
      {p.specFacets.map((sf) => (
        <CheckList key={sf.key} legend={sf.label} name={`${p.prefix}-s-${sf.key}`} dense={p.dense} items={sf.values} selected={p.specSel[sf.key] ?? []} onToggle={(v) => p.onSpec(sf.key, v)} />
      ))}
    </div>
  );
}

export default function Catalogo() {
  const [sp, setSp] = useSearchParams();
  const location = useLocation();
  const navType = useNavigationType();
  const { products, loading } = useCatalog();

  /* ---------- estado en la URL ---------- */
  const q = sp.get("q") ?? "";
  const lineaP = sp.get("linea");
  const linea = isLinea(lineaP) ? lineaP : undefined;
  const tipoP = sp.get("tipo") || undefined;
  const marcas = useMemo(() => (sp.get("marca") ?? "").split(",").map((s) => s.trim()).filter(Boolean), [sp]);
  const ordenP = sp.get("orden");
  const orden: Orden = ORDENES.some(([v]) => v === ordenP) ? (ordenP as Orden) : "relevancia";
  const specs = useMemo(() => {
    const o: Record<string, string[]> = {};
    sp.forEach((v, k) => {
      if (k.startsWith("f-") && v) o[k.slice(2)] = v.split("|").filter(Boolean);
    });
    return o;
  }, [sp]);

  const patch = useCallback(
    (changes: Record<string, string | string[] | null>, replace = false) => {
      setSp(
        (prev) => {
          const n = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(changes)) {
            const val = Array.isArray(v) ? v.join(k.startsWith("f-") ? "|" : ",") : v;
            if (val) n.set(k, val);
            else n.delete(k);
          }
          return n;
        },
        { replace },
      );
    },
    [setSp],
  );
  const specKeys = Object.keys(specs).map((k) => `f-${k}`);
  const clearSpecs = Object.fromEntries(specKeys.map((k) => [k, null]));

  const filters: Filters = useMemo(() => ({ linea, tipo: tipoP, marcas, specs }), [linea, tipoP, marcas, specs]);
  const dq = useDeferredValue(q);

  /* ---------- derivados ---------- */
  const pool = useMemo(() => (products ? searchProducts(products, dq) : []), [products, dq]);

  const results = useMemo(() => {
    const r = pool.filter((p) => passes(p, filters));
    if (orden === "nombre") return [...r].sort((a, b) => a.title.localeCompare(b.title, "es"));
    if (orden === "marca") return [...r].sort((a, b) => (a.brand || "￿").localeCompare(b.brand || "￿", "es") || a.title.localeCompare(b.title, "es"));
    if (orden === "specs") return [...r].sort((a, b) => b.specs.length - a.specs.length || a.title.localeCompare(b.title, "es"));
    return r;
  }, [pool, filters, orden]);

  const lineaCounts: Count[] = useMemo(() => {
    const m = tally(pool.map((p) => p.linea));
    return LINEA_ORDER.map((l) => ({ value: l, label: LINEAS[l].label, count: products ? (m.get(l) ?? 0) : (resumen.lineas.find((x) => x.id === l)?.count ?? 0) }));
  }, [pool, products]);

  const tipos: Count[] = useMemo(() => {
    const base = pool.filter((p) => passes(p, filters, "tipo"));
    const m = tally(base.map((p) => p.tipo));
    const labels = new Map<string, string>();
    resumen.lineas.forEach((l) => l.tipos.forEach((t) => labels.set(t.slug, t.label)));
    base.forEach((p) => labels.set(p.tipo, p.tipoLabel));
    const list = [...m.entries()].map(([value, count]) => ({ value, label: labels.get(value) ?? value, count })).sort((a, b) => b.count - a.count);
    if (tipoP && !m.has(tipoP)) list.push({ value: tipoP, label: labels.get(tipoP) ?? tipoP, count: 0 });
    return list;
  }, [pool, filters, tipoP]);

  const marcaCounts: Count[] = useMemo(() => {
    const m = tally(pool.filter((p) => passes(p, filters, "marca")).map((p) => p.brand).filter(Boolean));
    marcas.forEach((b) => m.has(b) || m.set(b, 0));
    return [...m.entries()].map(([value, count]) => ({ value, label: value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "es"));
  }, [pool, filters, marcas]);

  // Facetas de especificaciones: solo con un tipo elegido y con cobertura >= 30 % del tipo.
  const specDefs = useMemo(() => {
    if (!products || !tipoP) return [] as { key: string; label: string; values: string[] }[];
    const base = products.filter((p) => p.tipo === tipoP && (!linea || p.linea === linea));
    if (!base.length) return [];
    const by = new Map<string, { label: string; cover: number; values: Set<string> }>();
    for (const p of base) {
      const seen = new Set<string>();
      for (const s of p.specs) {
        let e = by.get(s.key);
        if (!e) by.set(s.key, (e = { label: s.label, cover: 0, values: new Set() }));
        e.values.add(s.value);
        if (!seen.has(s.key)) {
          seen.add(s.key);
          e.cover++;
        }
      }
    }
    return [...by.entries()]
      .filter(([, e]) => e.cover / base.length >= 0.3 && e.values.size >= 2 && e.values.size <= 40)
      .sort((a, b) => b[1].cover - a[1].cover)
      .slice(0, 5)
      .map(([key, e]) => ({ key, label: e.label, values: [...e.values] }));
  }, [products, tipoP, linea]);

  const specFacets: SpecFacet[] = useMemo(
    () =>
      specDefs.map((d) => {
        const sub = pool.filter((p) => passes(p, filters, `spec:${d.key}`));
        const m = new Map<string, number>(d.values.map((v) => [v, 0]));
        for (const p of sub) for (const s of p.specs) if (s.key === d.key && m.has(s.value)) m.set(s.value, (m.get(s.value) ?? 0) + 1);
        const sel = specs[d.key] ?? [];
        const values = [...m.entries()]
          .filter(([v, c]) => c > 0 || sel.includes(v))
          .map(([value, count]) => ({ value, label: value, count }))
          .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "es", { numeric: true }));
        return { key: d.key, label: d.label, values };
      }),
    [specDefs, pool, filters, specs],
  );

  const tipoLabel = tipoP ? (tipos.find((t) => t.value === tipoP)?.label ?? resumen.lineas.flatMap((l) => l.tipos).find((t) => t.slug === tipoP)?.label ?? tipoP) : undefined;
  const lineaLabel = linea ? LINEAS[linea].label : undefined;

  /* ---------- acciones ---------- */
  const setLinea = (l?: Linea) => patch({ linea: l ?? null, tipo: null, ...clearSpecs });
  const setTipo = (t?: string) => {
    const owners = t ? resumen.lineas.filter((l) => l.tipos.some((x) => x.slug === t)) : [];
    const owner = owners.length === 1 ? owners[0].id : undefined;
    patch({ tipo: t ?? null, ...(owner && !linea ? { linea: owner } : {}), ...clearSpecs });
  };
  const toggleMarca = (m: string) => patch({ marca: marcas.includes(m) ? marcas.filter((x) => x !== m) : [...marcas, m] });
  const toggleSpec = (k: string, v: string) => {
    const cur = specs[k] ?? [];
    patch({ [`f-${k}`]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  const clearAll = () => setSp(new URLSearchParams(), {});

  const activeChips: { key: string; label: string; remove: () => void }[] = [];
  if (q) activeChips.push({ key: "q", label: `Búsqueda: ${q}`, remove: () => patch({ q: null }) });
  if (linea) activeChips.push({ key: "linea", label: `Línea: ${lineaLabel}`, remove: () => setLinea(undefined) });
  if (tipoP) activeChips.push({ key: "tipo", label: `Tipo: ${tipoLabel}`, remove: () => setTipo(undefined) });
  marcas.forEach((m) => activeChips.push({ key: `m-${m}`, label: `Marca: ${m}`, remove: () => toggleMarca(m) }));
  Object.entries(specs).forEach(([k, vals]) => {
    const label = specDefs.find((d) => d.key === k)?.label ?? k;
    vals.forEach((v) => activeChips.push({ key: `s-${k}-${v}`, label: `${label}: ${v}`, remove: () => toggleSpec(k, v) }));
  });
  const nFilters = activeChips.filter((c) => c.key !== "q").length;

  /* ---------- "Cargar más" + restaurar posición al volver del detalle ---------- */
  const storeKey = `wc360-cat:${location.search}`;
  const restore = useRef<{ n: number; y: number } | null>(null);
  const [n, setN] = useState(() => {
    if (navType === "POP") {
      try {
        const raw = sessionStorage.getItem(storeKey);
        if (raw) {
          restore.current = JSON.parse(raw);
          return Math.max(PAGE, restore.current?.n ?? PAGE);
        }
      } catch {
        /* sin sessionStorage */
      }
    }
    return PAGE;
  });
  const firstKey = useRef(storeKey);
  useEffect(() => {
    if (firstKey.current === storeKey) return;
    firstKey.current = storeKey;
    setN(PAGE);
  }, [storeKey]);

  const nRef = useRef(n);
  nRef.current = n;
  useEffect(() => {
    let raf = 0;
    const save = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(storeKey, JSON.stringify({ n: nRef.current, y: window.scrollY }));
        } catch {
          /* sin sessionStorage */
        }
      });
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      window.removeEventListener("scroll", save);
      cancelAnimationFrame(raf);
    };
  }, [storeKey]);

  useEffect(() => {
    if (restore.current) return;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);
  useEffect(() => {
    if (!products || !restore.current) return;
    const y = restore.current.y;
    restore.current = null;
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior }));
  }, [products]);

  /* ---------- SEO ---------- */
  const h1 = tipoLabel ? `${tipoLabel}${lineaLabel ? ` · ${lineaLabel}` : ""}` : (lineaLabel ?? (q ? `Resultados para «${q}»` : "Catálogo de productos"));
  useMeta({
    title: `${h1 === "Catálogo de productos" ? h1 : `${h1} · Catálogo`} | Wladimir Cova Soluciones 360`,
    description:
      tipoLabel || lineaLabel
        ? `Catálogo de ${tipoLabel ?? lineaLabel}: productos de la lista del proveedor con especificaciones, sin precios publicados. Cotiza por WhatsApp.`
        : `Catálogo de UPS Eaton, fibra óptica y tecnología: ${resumen.total} productos de la lista del proveedor, sin precios publicados. Cotiza por WhatsApp.`,
    canonical: `https://wladimirsoluciones360.com/catalogo${linea || tipoP ? `?${new URLSearchParams({ ...(linea ? { linea } : {}), ...(tipoP ? { tipo: tipoP } : {}) }).toString()}` : ""}`,
  });

  /* ---------- filtros móviles (dialog nativo) ---------- */
  const fdlg = useRef<HTMLDialogElement>(null);
  const [fopen, setFopen] = useState(false);
  useEffect(() => {
    const d = fdlg.current;
    if (!d) return;
    if (fopen && !d.open) d.showModal();
    else if (!fopen && d.open) d.close();
    document.body.style.overflow = fopen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fopen]);

  const panelProps = (dense: boolean, prefix: string): PanelProps => ({
    dense,
    prefix,
    lineaCounts,
    linea,
    onLinea: setLinea,
    tipos,
    tipo: tipoP,
    onTipo: setTipo,
    marcas: marcaCounts,
    marcaSel: marcas,
    onMarca: toggleMarca,
    specFacets,
    specSel: specs,
    onSpec: toggleSpec,
  });

  const shown = results.slice(0, n);
  const remaining = results.length - shown.length;
  const summary = [`${results.length} ${results.length === 1 ? "producto" : "productos"}`, tipoLabel ?? lineaLabel ? `en ${tipoLabel ?? lineaLabel}` : "", marcas.length ? `Marca: ${marcas.join(", ")}` : "", q ? `«${q}»` : ""].filter(Boolean).join(" · ");

  const crumbs: { label: string; to?: string }[] = [{ label: "Inicio", to: "/" }];
  if (linea || tipoP || q || marcas.length) {
    crumbs.push({ label: "Catálogo", to: "/catalogo" });
    if (linea && tipoP) crumbs.push({ label: lineaLabel!, to: `/catalogo?linea=${linea}` }, { label: tipoLabel! });
    else if (linea) crumbs.push({ label: lineaLabel! });
    else if (tipoP) crumbs.push({ label: tipoLabel! });
    else crumbs.push({ label: "Resultados" });
  } else crumbs.push({ label: "Catálogo" });

  const popularTipos = resumen.lineas.flatMap((l) => l.tipos).sort((a, b) => b.count - a.count).slice(0, 6);
  const pedido = q || [tipoLabel, ...marcas].filter(Boolean).join(" ") || "un producto";

  return (
    <main id="main" className="bg-paper pb-20 pt-6 md:pt-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Crumbs items={crumbs} />
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none text-navy md:text-6xl">{h1}</h1>
        <p className="mt-2 max-w-2xl text-body">Sin precios publicados: arma tu lista y te respondemos por WhatsApp con disponibilidad y precio.</p>

        {/* Línea (segmented) */}
        <div role="group" aria-label="Línea de producto" className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 shadow-card sm:inline-flex">
          {([undefined, ...LINEA_ORDER] as (Linea | undefined)[]).map((l) => {
            const on = linea === l;
            const c = l ? lineaCounts.find((x) => x.value === l)?.count : lineaCounts.reduce((s, x) => s + x.count, 0);
            return (
              <button
                key={l ?? "todas"}
                type="button"
                aria-pressed={on}
                onClick={() => setLinea(l)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${on ? "bg-navy text-white" : "text-navy hover:bg-paper"}`}
              >
                {l && <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: LINEAS[l].accent }} />}
                {l ? LINEAS[l].label : "Todas"}
                <span className={`font-mono text-xs ${on ? "text-white/80" : "text-body"}`}>{c}</span>
              </button>
            );
          })}
        </div>

        {/* Tipos */}
        {tipos.length > 0 && (
          <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
            <div role="group" aria-label="Tipo de producto" className="flex w-max gap-2">
              {[{ value: "", label: "Todos", count: 0 }, ...tipos.slice(0, linea ? 40 : 12)].map((t) => {
                const on = (tipoP ?? "") === t.value;
                return (
                  <button
                    key={t.value || "todos"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTipo(t.value || undefined)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold ${on ? "border-navy bg-navy text-white" : "border-navy/20 bg-white text-navy hover:border-navy/50"}`}
                  >
                    {t.label}
                    {t.value && <span className={`font-mono text-xs ${on ? "text-white/80" : "text-body"}`}>{t.count}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Barra */}
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <SearchBox
              variant="page"
              id="cat-search"
              placeholder="Busca por SKU, marca o producto…"
              local={{ value: q, onChange: (v) => patch({ q: v || null }, true), onPickTipo: setTipo, onPickMarca: (m) => patch({ marca: marcas.includes(m) ? marcas : [...marcas, m] }) }}
            />
          </div>
          <div>
            <label htmlFor="orden" className="mb-1 block text-sm font-semibold text-body">
              Ordenar por
            </label>
            <select id="orden" value={orden} onChange={(e) => patch({ orden: e.target.value === "relevancia" ? null : e.target.value })} className="field-light min-h-[44px] !w-auto !py-2.5">
              {ORDENES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <button type="button" onClick={() => setFopen(true)} className="btn-ghost lg:hidden">
            <SlidersHorizontal size={16} aria-hidden /> Filtros ({nFilters})
          </button>
        </div>

        {/* Filtros activos */}
        {activeChips.length > 0 && (
          <ul aria-label="Filtros activos" className="mt-3 flex flex-wrap items-center gap-2">
            {activeChips.map((c) => (
              <li key={c.key}>
                <button type="button" onClick={c.remove} aria-label={`Quitar filtro: ${c.label}`} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-navy/25 bg-white px-3.5 text-sm font-semibold text-navy hover:border-navy">
                  {c.label}
                  <X size={14} aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className="min-h-[44px] px-2 text-sm font-semibold text-navy underline underline-offset-2">
                Limpiar todo
              </button>
            </li>
          </ul>
        )}

        <div className="mt-6 lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          <aside aria-label="Filtros" className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl bg-white p-4 shadow-card">
              <FacetsPanel {...panelProps(true, "d")} />
            </div>
          </aside>

          <section aria-label="Resultados">
            <p role="status" aria-live="polite" className="mb-4 text-sm font-semibold text-navy">
              {loading ? "Cargando catálogo…" : summary}
            </p>

            {loading ? (
              <div aria-hidden className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 lg:max-xl:grid-cols-3">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="overflow-hidden rounded-[18px] border border-navy/10 bg-white">
                    <div className="aspect-[4/3] animate-pulse bg-navy/15" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-navy/10" />
                      <div className="h-6 w-4/5 animate-pulse rounded bg-navy/10" />
                      <div className="h-11 animate-pulse rounded-xl bg-navy/10" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-2xl bg-white p-6 text-center shadow-card md:p-10">
                <h2 className="font-display text-3xl font-extrabold uppercase text-navy">{q ? `No encontramos «${q}»` : "Sin resultados con estos filtros"}</h2>
                <p className="mx-auto mt-2 max-w-lg text-body">Revisa la ortografía, prueba con menos palabras o el SKU, o quita algún filtro. Si no está en la lista, te lo conseguimos.</p>
                {activeChips.length > 0 && (
                  <button type="button" onClick={clearAll} className="btn-navy mt-5">
                    Quitar todos los filtros
                  </button>
                )}
                <p className="kicker mt-6 text-body">Tipos populares</p>
                <ul className="mt-2 flex flex-wrap justify-center gap-2">
                  {popularTipos.map((t) => (
                    <li key={t.slug}>
                      <Link to={`/catalogo?tipo=${encodeURIComponent(t.slug)}`} className="inline-flex min-h-[44px] items-center rounded-full border border-navy/20 px-4 text-sm font-semibold text-navy hover:border-navy">
                        {t.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <a href={waLink(`Hola, busco este producto y no lo encuentro en el catálogo: ${pedido}`)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6">
                  <WhatsAppIcon className="h-5 w-5" /> Pedir este producto
                  <span className="sr-only"> por WhatsApp (abre en una pestaña nueva)</span>
                </a>
              </div>
            ) : (
              <>
                <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 lg:max-xl:grid-cols-3">
                  {shown.map((p) => (
                    <li key={p.id} className="flex [&>article]:w-full">
                      <ProductCard product={p} headingLevel="h2" />
                    </li>
                  ))}
                </ul>
                {remaining > 0 && (
                  <div className="mt-8 text-center">
                    <button type="button" onClick={() => setN((v) => v + PAGE)} className="btn-navy">
                      Cargar {Math.min(PAGE, remaining)} más · quedan {remaining}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>

      {/* Filtros en celular */}
      <dialog
        ref={fdlg}
        aria-labelledby="filtros-title"
        onClose={() => setFopen(false)}
        onClick={(e) => e.target === e.currentTarget && setFopen(false)}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/70 lg:hidden"
      >
        {fopen && (
          <div className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-2xl bg-white text-navy">
            <div className="flex items-center justify-between border-b border-navy/10 px-5 py-3">
              <h2 id="filtros-title" className="font-display text-2xl font-extrabold uppercase">
                Filtros
              </h2>
              <button type="button" onClick={() => setFopen(false)} aria-label="Cerrar filtros" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-paper">
                <X size={22} aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <FacetsPanel {...panelProps(false, "m")} />
            </div>
            <div className="flex gap-2 border-t border-navy/10 px-5 py-3">
              {nFilters > 0 && (
                <button type="button" onClick={clearAll} className="btn-ghost">
                  Limpiar
                </button>
              )}
              <button type="button" onClick={() => setFopen(false)} className="btn-navy flex-1">
                Ver {results.length} {results.length === 1 ? "producto" : "productos"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
