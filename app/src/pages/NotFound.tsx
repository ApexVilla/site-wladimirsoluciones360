import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-navy px-4 pt-24 text-center text-white">
      <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-bold">Página no encontrada</h1>
      <p className="mt-4 max-w-md text-white/75">La ruta que buscas no existe o fue movida.</p>
      <Link to="/" className="btn-gold mt-8">
        Volver al inicio
      </Link>
    </main>
  );
}
