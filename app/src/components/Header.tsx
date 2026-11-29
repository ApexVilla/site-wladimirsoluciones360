import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ClipboardList,
  Menu,
  Search,
  X,
} from "lucide-react";
import logo from "@/assets/logo-132.webp";
import { SearchBox } from "@/components/SearchBox";
import { resumen } from "@/data/catalog-store";
import { LINEAS, LINEA_ORDER } from "@/lib/lineas";
import { useQuote } from "@/lib/quote";
import { SITE } from "@/lib/site";

const EMPRESA = [
  { to: "/#nosotros", label: "Nosotros" },
  { to: "/#servicios", label: "Servicios" },
  { to: "/#proyectos", label: "Proyectos" },
  { to: "/#contacto", label: "Contacto" },
];

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

function tiposDe(id: string) {
  return resumen.lineas.find((l) => l.id === id);
}

function QuoteButton({ className = "" }: { className?: string }) {
  const { count, bump, setOpen } = useQuote();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`on-dark inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-gold/80 px-3 font-semibold text-gold-light transition hover:bg-gold/10 sm:px-4 ${className}`}
    >
      <ClipboardList size={18} aria-hidden />
      <span className="hidden sm:inline">Cotización</span>
      <span className="sr-only sm:hidden">Cotización</span>
      <span
        key={bump}
        aria-live="polite"
        aria-atomic="true"
        className={`grid h-6 min-w-[1.5rem] place-items-center rounded-full px-1 text-sm font-bold ${count ? "bg-gold text-ink" : "bg-white/15 text-white"} ${bump ? "animate-pop" : ""}`}
      >
        <span className="sr-only">Productos en la cotización: </span>
        {count}
      </span>
    </button>
  );
}

export function Header() {
  const location = useLocation();
  const [mega, setMega] = useState<"catalogo" | "empresa" | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [acc, setAcc] = useState<string | null>("energia");
  const megaBtn = useRef<HTMLButtonElement>(null);
  const empBtn = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);

  const closeAll = useCallback(() => {
    setMega(null);
    setDrawer(false);
    setSearchOpen(false);
  }, []);

  useEffect(() => {
    closeAll();
  }, [location.pathname, location.search, location.hash, closeAll]);

  // Esc + clic fuera del mega menú.
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const btn = mega === "catalogo" ? megaBtn.current : empBtn.current;
        setMega(null);
        btn?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node))
        setMega(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [mega]);

  // Drawer móvil: foco atrapado, Esc, scroll bloqueado.
  useEffect(() => {
    if (!drawer) return;
    const node = drawerRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawer(false);
        burger.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const f = Array.from(
        node.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawer]);

  const trigger =
    "on-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 font-semibold text-white/90 transition hover:text-gold-light";

  return (
    <header className="on-dark fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 md:gap-4 md:px-6">
        <Link
          to="/"
          className="on-dark flex shrink-0 items-center gap-3 rounded-lg"
          aria-label={`${SITE.name}, inicio`}
        >
          <img
            src={logo}
            alt=""
            className="h-10 w-10 object-contain"
            width={40}
            height={40}
          />
          <span className="hidden font-display text-lg font-extrabold uppercase leading-none tracking-wide text-white xl:block">
            Wladimir Cova
            <span className="mt-0.5 block font-mono text-[0.7rem] font-medium tracking-[0.2em] text-mist">
              Soluciones Integrales 360
            </span>
          </span>
        </Link>

        {/* Escritorio */}
        <div ref={navRef} className="hidden flex-1 items-center gap-2 lg:flex">
          <nav aria-label="Principal" className="flex items-center">
            <button
              ref={megaBtn}
              type="button"
              className={trigger}
              aria-expanded={mega === "catalogo"}
              aria-controls="mega-catalogo"
              onClick={() => setMega(mega === "catalogo" ? null : "catalogo")}
            >
              Catálogo{" "}
              <ChevronDown
                size={16}
                aria-hidden
                className={mega === "catalogo" ? "rotate-180" : ""}
              />
            </button>
            {mega === "catalogo" && (
              <div
                id="mega-catalogo"
                className="absolute inset-x-0 top-full border-b border-white/10 bg-ink shadow-lift"
              >
                <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 md:grid-cols-3">
                  {LINEA_ORDER.map((id) => {
                    const L = LINEAS[id];
                    const r = tiposDe(id);
                    return (
                      <div key={id}>
                        <p
                          className="font-display text-2xl font-extrabold uppercase"
                          style={{ color: L.accent }}
                        >
                          {L.label}
                        </p>
                        <ul className="mt-3 space-y-0.5">
                          {(r?.tipos ?? []).slice(0, 8).map((t) => (
                            <li key={t.slug}>
                              <Link
                                to={`/catalogo?linea=${id}&tipo=${t.slug}`}
                                className="on-dark flex min-h-[40px] items-center justify-between rounded-lg px-2 text-white/90 hover:bg-white/10"
                              >
                                <span>{t.label}</span>
                                <span className="font-mono text-sm text-mist">
                                  {t.count}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <Link
                          to={`/catalogo?linea=${id}`}
                          className="on-dark mt-2 inline-flex min-h-[44px] items-center gap-1.5 px-2 font-semibold"
                          style={{ color: L.accent }}
                        >
                          Ver todo {L.label.toLowerCase()}{" "}
                          {r ? `(${r.count})` : ""}{" "}
                          <ArrowRight size={16} aria-hidden />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="relative">
              <button
                ref={empBtn}
                type="button"
                className={trigger}
                aria-expanded={mega === "empresa"}
                aria-controls="menu-empresa"
                onClick={() => setMega(mega === "empresa" ? null : "empresa")}
              >
                Empresa{" "}
                <ChevronDown
                  size={16}
                  aria-hidden
                  className={mega === "empresa" ? "rotate-180" : ""}
                />
              </button>
              {mega === "empresa" && (
                <ul
                  id="menu-empresa"
                  className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-white/10 bg-ink p-2 shadow-lift"
                >
                  {EMPRESA.map((l) => (
                    <li key={l.to}>
                      <Link
                        to={l.to}
                        className="on-dark flex min-h-[44px] items-center rounded-lg px-3 text-white/90 hover:bg-white/10"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </nav>
          <div className="mx-auto w-full max-w-md">
            <SearchBox variant="header" id="hdr-search" />
          </div>

          <QuoteButton />
        </div>

        {/* Móvil */}
        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <button
            ref={searchBtn}
            type="button"
            className="on-dark grid h-11 w-11 place-items-center rounded-xl text-white"
            aria-expanded={searchOpen}
            aria-controls="hdr-search-m"
            aria-label={searchOpen ? "Cerrar búsqueda" : "Buscar productos"}
            onClick={() => setSearchOpen((v) => !v)}
          >
            {searchOpen ? (
              <X size={22} aria-hidden />
            ) : (
              <Search size={22} aria-hidden />
            )}
          </button>
          <QuoteButton />
          <button
            ref={burger}
            type="button"
            className="on-dark grid h-11 w-11 place-items-center rounded-xl text-white"
            aria-expanded={drawer}
            aria-controls="menu-mobile"
            aria-label="Abrir menú"
            onClick={() => setDrawer(true)}
          >
            <Menu size={24} aria-hidden />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div
          id="hdr-search-m"
          className="border-t border-white/10 px-4 pb-3 pt-2 lg:hidden"
        >
          <SearchBox
            variant="header"
            id="hdr-search-mobile"
            autoFocus
            onNavigate={() => setSearchOpen(false)}
          />
        </div>
      )}

      {drawer &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => {
                setDrawer(false);
                burger.current?.focus();
              }}
              aria-hidden
            />
            <div
              ref={drawerRef}
              id="menu-mobile"
              role="dialog"
              aria-modal="true"
              aria-label="Menú"
              className="on-dark absolute inset-y-0 right-0 flex w-[min(22rem,92vw)] flex-col overflow-y-auto bg-ink p-4 text-white shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-extrabold uppercase">
                  Menú
                </span>
                <button
                  type="button"
                  className="grid h-11 w-11 place-items-center rounded-xl"
                  aria-label="Cerrar menú"
                  onClick={() => {
                    setDrawer(false);
                    burger.current?.focus();
                  }}
                >
                  <X size={24} aria-hidden />
                </button>
              </div>
              <p className="kicker mt-4 text-mist">Catálogo</p>
              <div className="mt-2 divide-y divide-white/10 border-y border-white/10">
                {LINEA_ORDER.map((id) => {
                  const L = LINEAS[id];
                  const r = tiposDe(id);
                  const isOpen = acc === id;
                  return (
                    <div key={id}>
                      <h2 className="font-body">
                        <button
                          type="button"
                          className="flex min-h-[48px] w-full items-center justify-between text-left text-lg font-semibold"
                          style={{ color: L.accent }}
                          aria-expanded={isOpen}
                          aria-controls={`acc-${id}`}
                          onClick={() => setAcc(isOpen ? null : id)}
                        >
                          {L.label}{" "}
                          {r ? (
                            <span className="font-mono text-sm text-mist">
                              {r.count}
                            </span>
                          ) : null}
                          <ChevronDown
                            size={18}
                            aria-hidden
                            className={isOpen ? "rotate-180" : ""}
                          />
                        </button>
                      </h2>
                      {isOpen && (
                        <ul id={`acc-${id}`} className="pb-2">
                          {(r?.tipos ?? []).map((t) => (
                            <li key={t.slug}>
                              <Link
                                to={`/catalogo?linea=${id}&tipo=${t.slug}`}
                                className="flex min-h-[44px] items-center justify-between rounded-lg px-2 text-white/90"
                              >
                                <span>{t.label}</span>
                                <span className="font-mono text-sm text-mist">
                                  {t.count}
                                </span>
                              </Link>
                            </li>
                          ))}
                          <li>
                            <Link
                              to={`/catalogo?linea=${id}`}
                              className="flex min-h-[44px] items-center gap-1.5 px-2 font-semibold"
                              style={{ color: L.accent }}
                            >
                              Ver todo <ArrowRight size={16} aria-hidden />
                            </Link>
                          </li>
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="kicker mt-6 text-mist">Empresa</p>
              <ul className="mt-2">
                {EMPRESA.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="flex min-h-[48px] items-center text-lg"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
}
