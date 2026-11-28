import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE, waLink } from "@/lib/site";

const links = [
  { href: "/#inicio", label: "Inicio" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/#proyectos", label: "Proyectos" },
  { href: "/#contacto", label: "Contacto" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "bg-navy/95 shadow-lg backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <Link to="/" className="flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          <img src={logo} alt={SITE.name} className="h-11 w-11 object-contain" width={44} height={44} />
          <span className="hidden font-display text-sm font-bold leading-tight text-white sm:block">
            Wladimir Soluciones
            <span className="block text-gold">360</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Principal">
          {links.map((l) =>
            l.href.startsWith("/#") ? (
              <a
                key={l.href}
                href={l.href}
                className="font-display text-sm font-medium text-white/85 transition hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.href}
                to={l.href}
                className="font-display text-sm font-medium text-white/85 transition hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {l.label}
              </Link>
            ),
          )}
          <a
            href={waLink("Hola, me gustaría solicitar una cotización.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold !px-4 !py-2 text-sm"
          >
            Solicitar Cotización
          </a>
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 text-white lg:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div id="menu-mobile" className="border-t border-white/10 bg-navy px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) =>
              l.href.startsWith("/#") ? (
                <a key={l.href} href={l.href} className="py-2 font-display text-white" onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ) : (
                <Link key={l.href} to={l.href} className="py-2 font-display text-white" onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              ),
            )}
            <a
              href={waLink("Hola, me gustaría solicitar una cotización.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-2"
            >
              Solicitar Cotización
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
