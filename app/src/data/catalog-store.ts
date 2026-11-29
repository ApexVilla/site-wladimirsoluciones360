/**
 * Acceso al catálogo enriquecido.
 * - `resumen` es pequeño y entra en el bundle inicial (home, header, mega menú).
 * - El catálogo completo (~730 productos) va en un chunk aparte y se carga
 *   bajo demanda: al abrir /catalogo, al enfocar el buscador o al abrir un producto.
 */
import { useEffect, useState } from "react";
import resumenJson from "./generated/resumen.json";
import type { Product, Resumen } from "./types";

export const resumen = resumenJson as Resumen;

let cache: Product[] | null = null;
let pending: Promise<Product[]> | null = null;
const listeners = new Set<(p: Product[]) => void>();

export function loadCatalog(): Promise<Product[]> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = import("./generated/catalogo.json").then((m) => {
      cache = (m.default as unknown as Product[]) ?? [];
      listeners.forEach((fn) => fn(cache!));
      return cache;
    });
  }
  return pending;
}

/** Precarga sin esperar (p. ej. en focus/hover del buscador). */
export function prefetchCatalog() {
  void loadCatalog();
}

/**
 * `lazy: true` no dispara la descarga: solo recibe el catálogo cuando otro
 * (foco en el buscador, /catalogo) lo cargue. Así la home no paga los ~46 KB.
 */
export function useCatalog(opts: { lazy?: boolean } = {}): { products: Product[] | null; loading: boolean } {
  const [products, setProducts] = useState<Product[] | null>(cache);
  useEffect(() => {
    if (cache) {
      setProducts(cache);
      return;
    }
    let alive = true;
    const onLoad = (p: Product[]) => alive && setProducts(p);
    listeners.add(onLoad);
    if (!opts.lazy) void loadCatalog();
    return () => {
      alive = false;
      listeners.delete(onLoad);
    };
  }, [opts.lazy]);
  return { products, loading: products === null };
}
