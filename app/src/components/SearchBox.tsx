import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Tag, Layers, X } from "lucide-react";
import { prefetchCatalog, resumen, useCatalog } from "@/data/catalog-store";
import { suggest } from "@/lib/search";

type Option = { key: string; kind: "tipo" | "marca" | "producto" | "buscar"; label: string; hint?: string; go: () => void };

/** Modo "local": filtra en la propia página (Catálogo) en vez de navegar. */
export type LocalSearch = {
  value: string;
  onChange: (v: string) => void;
  onPickTipo: (slug: string) => void;
  onPickMarca: (name: string) => void;
};

export function SearchBox({
  variant,
  autoFocus,
  onNavigate,
  id,
  local,
  placeholder = "Busca un SKU, marca o producto…",
}: {
  variant: "header" | "hero" | "page";
  autoFocus?: boolean;
  onNavigate?: () => void;
  id?: string;
  local?: LocalSearch;
  placeholder?: string;
}) {
  const nav = useNavigate();
  const uid = useId().replace(/:/g, "");
  const inputId = id ?? `sb-${uid}`;
  const listId = `lb-${uid}`;
  // lazy: no descarga el catálogo al montar; llega al enfocar/pasar el puntero (prefetchCatalog).
  const { products } = useCatalog({ lazy: true });
  const [inner, setInner] = useState("");
  const value = local ? local.value : inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const setValue = (v: string) => (local ? local.onChange(v) : setInner(v));
  const done = () => {
    setOpen(false);
    setActive(-1);
    onNavigate?.();
  };

  const sug = useMemo(() => suggest(products, resumen, value), [products, value]);
  const options = useMemo<Option[]>(() => {
    const q = value.trim();
    if (!q) return [];
    const o: Option[] = [];
    sug.tipos.forEach((t) =>
      o.push({
        key: `t-${t.slug}`,
        kind: "tipo",
        label: t.label,
        hint: `${t.count} productos`,
        go: () => (local ? local.onPickTipo(t.slug) : nav(`/catalogo?tipo=${encodeURIComponent(t.slug)}`)),
      }),
    );
    sug.marcas.forEach((m) =>
      o.push({
        key: `m-${m.name}`,
        kind: "marca",
        label: m.name,
        hint: `${m.count} productos`,
        go: () => (local ? local.onPickMarca(m.name) : nav(`/catalogo?marca=${encodeURIComponent(m.name)}`)),
      }),
    );
    sug.productos.forEach((p) =>
      o.push({
        key: `p-${p.id}`,
        kind: "producto",
        label: [p.brand, p.title].filter(Boolean).join(" "),
        hint: p.sku,
        go: () => nav(`/catalogo/${encodeURIComponent(p.id)}`),
      }),
    );
    o.push({
      key: "buscar",
      kind: "buscar",
      label: `Buscar «${q}» en el catálogo`,
      go: () => (local ? local.onChange(q) : nav(`/catalogo?q=${encodeURIComponent(q)}`)),
    });
    return o;
  }, [sug, value, nav, local]);

  const showList = open && options.length > 0;

  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  // Cierra al hacer clic fuera.
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);

  const choose = (o: Option) => {
    o.go();
    done();
  };
  const submit = () => {
    const q = value.trim();
    if (local) {
      local.onChange(q);
      setOpen(false);
      return;
    }
    nav(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
    done();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!options.length) return;
      setOpen(true);
      setActive((a) => (a + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!options.length) return;
      setOpen(true);
      setActive((a) => (a <= 0 ? options.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showList && active >= 0 && options[active]) choose(options[active]);
      else submit();
    } else if (e.key === "Escape") {
      if (showList) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        setActive(-1);
      } else if (value) {
        setValue("");
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const hero = variant === "hero";
  const header = variant === "header";
  const groups: { label: string; kind: Option["kind"]; icon: typeof Tag }[] = [
    { label: "Tipos", kind: "tipo", icon: Layers },
    { label: "Marcas", kind: "marca", icon: Tag },
    { label: "Productos", kind: "producto", icon: Search },
    { label: "", kind: "buscar", icon: Search },
  ];

  return (
    <div ref={wrap} className="relative w-full">
      <form
        role="search"
        aria-label="Buscar en el catálogo"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={
          hero
            ? "flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-lift"
            : header
              ? "flex items-center"
              : "flex items-center rounded-xl border border-navy/25 bg-white focus-within:border-navy focus-within:ring-2 focus-within:ring-navy/30"
        }
      >
        <label htmlFor={inputId} className="sr-only">
          Buscar productos por SKU, marca o nombre
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            size={18}
            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${header ? "text-mist" : "text-body"}`}
          />
          <input
            ref={input}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
            value={value}
            placeholder={placeholder}
            onFocus={() => {
              prefetchCatalog();
              setOpen(true);
            }}
            onPointerEnter={prefetchCatalog}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={onKey}
            className={
              hero
                ? "min-h-[48px] w-full rounded-xl bg-transparent py-3 pl-10 pr-9 text-base text-navy placeholder:text-body/80 focus:outline-none"
                : header
                  ? "field min-h-[44px] !rounded-full !py-2 pl-10 pr-9 text-sm"
                  : "min-h-[44px] w-full rounded-xl bg-transparent py-2.5 pl-10 pr-9 text-base text-navy placeholder:text-body/80 focus:outline-none"
            }
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue("");
                input.current?.focus();
              }}
              aria-label="Borrar búsqueda"
              className={`absolute right-1 top-1/2 flex h-11 w-9 -translate-y-1/2 items-center justify-center rounded-lg ${header ? "text-mist hover:text-white" : "text-body hover:text-navy"}`}
            >
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
        {hero && (
          <button type="submit" className="btn-gold !rounded-xl !px-6">
            Buscar
          </button>
        )}
        {!hero && !header && (
          <button type="submit" className="mr-1 flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-navy hover:bg-paper">
            Buscar
          </button>
        )}
      </form>

      <p role="status" aria-live="polite" className="sr-only">
        {showList ? `${options.length - 1} sugerencias disponibles` : ""}
      </p>

      {showList && (
        <div
          id={listId}
          role="listbox"
          aria-label="Sugerencias de búsqueda"
          className="absolute left-0 right-0 top-full z-[70] mt-2 max-h-[70vh] overflow-auto rounded-2xl border border-navy/10 bg-white p-2 text-navy shadow-lift"
        >
          {groups.map((g) => {
            const items = options.map((o, i) => ({ o, i })).filter((x) => x.o.kind === g.kind);
            if (!items.length) return null;
            return (
              <div key={g.kind} role="group" aria-label={g.label || "Buscar"} className={g.kind === "buscar" ? "mt-1 border-t border-navy/10 pt-1" : ""}>
                {g.label && (
                  <div aria-hidden className="kicker px-3 pb-1 pt-2 text-body">
                    {g.label}
                  </div>
                )}
                {items.map(({ o, i }) => (
                  <div
                    key={o.key}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => choose(o)}
                    onPointerMove={() => i !== active && setActive(i)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm ${i === active ? "bg-navy text-white" : "hover:bg-paper"}`}
                  >
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      <g.icon size={15} aria-hidden className="shrink-0" />
                      <span className="truncate">{o.label}</span>
                    </span>
                    {o.hint && <span className={`shrink-0 font-mono text-xs ${i === active ? "text-white/80" : "text-body"}`}>{o.hint}</span>}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
