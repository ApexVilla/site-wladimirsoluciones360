/**
 * Búsqueda del catálogo: normaliza (sin acentos, minúsculas), AND por palabra,
 * sinónimos cortos y puntuación por campo. La usan /catalogo y el buscador del encabezado.
 */
import type { Product, Resumen } from "@/data/types";

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/(\d),(\d)/g, "$1.$2") // 1,5 m -> 1.5 m
    .replace(/(\d)\.(\d{3})\b/g, "$1$2") // 1.500 va -> 1500 va
    .replace(/(\d)\s+(va|kva|hz|gb|tb|mb|w|v|fo|u|m|km|mm|cm|k|ah)\b/g, "$1$2") // 3000 va -> 3000va
    .replace(/[^a-z0-9./+\-"ñ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const GROUPS = [
  ["audifono", "audifonos", "auricular", "auriculares", "headphone", "headphones", "headset"],
  ["ups", "sai"],
  ["laptop", "laptops", "portatil", "portatiles", "notebook", "notebooks"],
  ["mouse", "raton", "ratones"],
  ["tinta", "tintas", "ink", "cartucho", "cartuchos"],
  ["toner", "toners"],
  ["cable", "cables", "cabo", "cabos"],
  ["monitor", "monitores", "pantalla", "pantallas"],
];
const SYN = new Map<string, string[]>();
for (const g of GROUPS) for (const t of g) SYN.set(t, g);

function alternatives(tok: string): string[] {
  const set = new Set<string>(SYN.get(tok) ?? [tok]);
  if (tok.length > 4 && tok.endsWith("es")) set.add(tok.slice(0, -2));
  if (tok.length > 3 && tok.endsWith("s")) set.add(tok.slice(0, -1));
  return [...set];
}

type Entry = { p: Product; sku: string; skuCompact: string; title: string; brand: string; tipo: string; specs: string; source: string };

const W = { skuExact: 100, skuPrefix: 60, title: 30, brand: 20, tipo: 15, specs: 8, source: 3 };

const indexCache = new WeakMap<Product[], Entry[]>();
function indexOf(products: Product[]): Entry[] {
  let idx = indexCache.get(products);
  if (!idx) {
    idx = products.map((p) => ({
      p,
      sku: normalize(p.sku),
      skuCompact: normalize(p.sku).replace(/[\s\-/.]/g, ""),
      title: normalize(`${p.title} ${p.fullName}`),
      brand: normalize(p.brand),
      tipo: normalize(`${p.tipoLabel} ${p.tipo}`),
      specs: normalize(p.specs.map((s) => `${s.label} ${s.value}`).join(" ") + (p.color ? ` ${p.color}` : "")),
      source: normalize(p.source),
    }));
    indexCache.set(products, idx);
  }
  return idx;
}

const hasWord = (field: string, tok: string) => field.startsWith(tok) || field.includes(" " + tok);

function scoreToken(e: Entry, alts: string[]): number {
  let best = 0;
  for (const a of alts) {
    if (e.skuCompact === a.replace(/[\s\-/.]/g, "")) best = Math.max(best, W.skuExact / 2);
    else if (hasWord(e.sku, a) || (a.length >= 3 && e.skuCompact.startsWith(a))) best = Math.max(best, W.skuPrefix / 2);
    else if (a.length >= 3 && e.skuCompact.includes(a)) best = Math.max(best, 12);
    if (hasWord(e.title, a)) best = Math.max(best, W.title);
    else if (hasWord(e.brand, a)) best = Math.max(best, W.brand);
    else if (hasWord(e.tipo, a)) best = Math.max(best, W.tipo);
    else if (hasWord(e.specs, a)) best = Math.max(best, W.specs);
    else if (e.source.includes(a)) best = Math.max(best, W.source);
  }
  return best;
}

/** Devuelve los productos que cumplen TODAS las palabras, ordenados por relevancia. */
export function searchProducts(products: Product[], q: string): Product[] {
  const nq = normalize(q);
  if (!nq) return products;
  const toks = nq.split(" ").filter(Boolean);
  const altsList = toks.map(alternatives);
  const compactQ = nq.replace(/[\s\-/.]/g, "");
  const scored: { p: Product; s: number }[] = [];
  for (const e of indexOf(products)) {
    let total = 0;
    let ok = true;
    for (const alts of altsList) {
      const s = scoreToken(e, alts);
      if (!s) {
        ok = false;
        break;
      }
      total += s;
    }
    if (!ok) continue;
    if (e.skuCompact && e.skuCompact === compactQ) total += W.skuExact;
    else if (e.skuCompact.startsWith(compactQ)) total += W.skuPrefix / 2;
    scored.push({ p: e.p, s: total });
  }
  scored.sort((a, b) => b.s - a.s || a.p.title.localeCompare(b.p.title, "es"));
  return scored.map((x) => x.p);
}

export type Suggestions = {
  tipos: { slug: string; label: string; count: number }[];
  marcas: { name: string; count: number }[];
  productos: Product[];
};

/** Sugerencias para el combobox: tipos, marcas y hasta 5 productos. */
export function suggest(products: Product[] | null, resumen: Resumen, q: string, limit = 3): Suggestions {
  const nq = normalize(q);
  if (!nq) return { tipos: [], marcas: [], productos: [] };
  const toks = nq.split(" ").filter(Boolean);
  const altsList = toks.map(alternatives);
  const match = (label: string) => {
    const n = normalize(label);
    return altsList.every((alts) => alts.some((a) => hasWord(n, a)));
  };
  const seen = new Set<string>();
  const tipos = resumen.lineas
    .flatMap((l) => l.tipos)
    .filter((t) => (seen.has(t.slug) ? false : (seen.add(t.slug), match(t.label))))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ slug, label, count }) => ({ slug, label, count }));
  const marcas = resumen.marcas.filter((m) => match(m.name)).sort((a, b) => b.count - a.count).slice(0, limit);
  const productos = products ? searchProducts(products, q).slice(0, 5) : [];
  return { tipos, marcas, productos };
}
