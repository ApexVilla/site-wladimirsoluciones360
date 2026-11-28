import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { useReveal } from "@/hooks/useReveal";

export default function Catalogo() {
  useReveal([]);

  return (
    <main className="bg-[var(--surface)] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-navy/70 hover:text-navy">
          <ArrowLeft size={16} aria-hidden /> Volver al inicio
        </Link>
        <div className="reveal mt-6 max-w-3xl">
          <h1 className="font-display text-4xl font-bold text-navy">Catálogo de Productos</h1>
          <p className="mt-4 text-navy/70">
            Líneas Eaton / Tripp Lite (UPS y PDU) y fibra óptica STC. Sin precios publicados — cotiza por WhatsApp.
          </p>
        </div>
        <div className="reveal mt-10">
          <CatalogBrowser />
        </div>
      </div>
    </main>
  );
}
