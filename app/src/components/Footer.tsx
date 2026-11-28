import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { SITE, waLink } from "@/lib/site";

export function Footer() {
  return (
    <footer className="section-dark border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3 md:px-6">
        <div>
          <p className="font-display text-lg font-bold text-white">{SITE.name}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
            Proveedor integral de telecomunicaciones, construcción, suministros industriales y energía en Venezuela.
          </p>
        </div>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-gold">Contacto</p>
          <ul className="mt-4 space-y-3 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 text-gold" aria-hidden />
              <span>{SITE.country}</span>
            </li>
            <li>
              <a href={`tel:${SITE.phoneTel}`} className="inline-flex items-center gap-2 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <Phone size={16} className="text-gold" aria-hidden />
                {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`tel:${SITE.phone2Tel}`} className="inline-flex items-center gap-2 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <Phone size={16} className="text-gold" aria-hidden />
                {SITE.phone2Display}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 break-all hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <Mail size={16} className="text-gold" aria-hidden />
                {SITE.email}
              </a>
            </li>
            <li>
              <a
                href={waLink("Hola, escribo desde el sitio web.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold" />
                WhatsApp {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={waLink("Hola, escribo desde el sitio web.", "secondary")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold" />
                WhatsApp {SITE.phone2Display}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-wider text-gold">Enlaces</p>
          <ul className="mt-4 space-y-2 text-sm text-white/85">
            <li><a href="/#servicios" className="hover:text-gold">Servicios</a></li>
            <li><Link to="/catalogo" className="hover:text-gold">Catálogo</Link></li>
            <li><a href="/#proyectos" className="hover:text-gold">Proyectos</a></li>
            <li><a href="/#contacto" className="hover:text-gold">Contacto</a></li>
            <li><Link to="/privacidad" className="hover:text-gold">Política de Privacidad</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-white/65 md:px-6">
        © {new Date().getFullYear()} {SITE.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
