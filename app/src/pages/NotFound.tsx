import { Link } from "react-router-dom";
import { SearchBox } from "@/components/SearchBox";
import { LINEAS, LINEA_ORDER } from "@/lib/lineas";
import { useMeta } from "@/lib/meta";

export default function NotFound() {
  useMeta({ title: "Página no encontrada | Wladimir Cova Soluciones 360", robots: "noindex" });
  return (
    <main className="section-dark relative flex min-h-[70vh] flex-col items-center justify-center px-4 pb-16 pt-16 text-center">
      <p className="kicker text-gold-light">Error 404</p>
      <h1 className="mt-3 text-5xl font-extrabold uppercase md:text-7xl">Página no encontrada</h1>
      <p className="mt-4 max-w-md text-mist">La ruta que buscas no existe o fue movida. Busca un producto o elige una línea.</p>
      <div className="mt-8 w-full max-w-xl text-left">
        <SearchBox variant="hero" id="nf-search" />
      </div>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {LINEA_ORDER.map((id) => (
          <li key={id}>
            <Link to={`/catalogo?linea=${id}`} className="on-dark inline-flex min-h-[44px] items-center rounded-full border border-white/30 px-5 text-white hover:border-gold-light">
              {LINEAS[id].label}
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/" className="btn-gold mt-8">
        Volver al inicio
      </Link>
    </main>
  );
}
