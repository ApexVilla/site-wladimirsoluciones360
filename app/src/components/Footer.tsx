import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { resumen } from "@/data/catalog-store";
import { LINEAS, LINEA_ORDER } from "@/lib/lineas";
import { SITE, waLink } from "@/lib/site";

const link =
  "inline-flex min-h-[44px] items-center gap-2 text-white/90 underline-offset-4 hover:text-gold-light hover:underline";

export function Footer() {
  const countOf = (id: string) => resumen.lineas.find((l) => l.id === id)?.count;
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-12 md:px-6">
        <div className="md:col-span-4">
          <p className="font-display text-2xl font-extrabold uppercase leading-tight tracking-wide text-white">{SITE.name}</p>
          <p className="mt-3 text-sm text-mist">{SITE.country}</p>
          <p className="mt-1 font-mono text-sm text-mist">RIF: pendiente de publicación</p>
        </div>

        <nav aria-label="Catálogo y secciones" className="md:col-span-4">
          <p className="kicker text-gold-light">Explorar</p>
          <ul className="mt-3">
            <li>
              <Link to="/catalogo" className={link}>Catálogo</Link>
            </li>
            {LINEA_ORDER.map((id) => {
              const n = countOf(id);
              return (
                <li key={id}>
                  <Link to={`/catalogo?linea=${id}`} className={`${link} pl-4`}>
                    {LINEAS[id].label}
                    {n ? <span className="font-mono text-sm text-mist">({n})</span> : null}
                  </Link>
                </li>
              );
            })}
            <li><a href="/#servicios" className={link}>Servicios</a></li>
            <li><a href="/#proyectos" className={link}>Proyectos</a></li>
            <li><a href="/#contacto" className={link}>Contacto</a></li>
            <li><Link to="/privacidad" className={link}>Política de Privacidad</Link></li>
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="kicker text-gold-light">Contacto</p>
          <ul className="mt-3">
            <li>
              <a href={waLink("Hola, escribo desde el sitio web.")} target="_blank" rel="noopener noreferrer" className={link}>
                <WhatsAppIcon className="h-4 w-4 text-gold-light" />
                WhatsApp {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={waLink("Hola, escribo desde el sitio web.", "secondary")} target="_blank" rel="noopener noreferrer" className={link}>
                <WhatsAppIcon className="h-4 w-4 text-gold-light" />
                WhatsApp {SITE.phone2Display}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className={`${link} break-all`}>
                <Mail size={16} className="shrink-0 text-gold-light" aria-hidden />
                {SITE.email}
              </a>
            </li>
            <li>
              <a href={`tel:${SITE.phoneTel}`} className={link}>
                <Phone size={16} className="shrink-0 text-gold-light" aria-hidden />
                Tel. {SITE.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-6 md:px-6">
        <div className="mx-auto max-w-7xl space-y-1 text-sm text-mist">
          <p>Catálogo sin precios publicados; las especificaciones provienen de las listas de los fabricantes/proveedores.</p>
          <p>Ilustraciones de productos referenciales. Las marcas mencionadas pertenecen a sus respectivos titulares.</p>
          <p className="pt-2">© {new Date().getFullYear()} {SITE.name.replace(/\.$/, "")}. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
