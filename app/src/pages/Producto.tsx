import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useCatalog } from "@/data/catalog-store";
import type { Product } from "@/data/types";
import { LINEAS } from "@/lib/lineas";
import { FAMILY_LABEL } from "@/lib/iso";
import { useMeta } from "@/lib/meta";
import { waLink } from "@/lib/site";
import { IsoArt } from "@/components/IsoArt";
import { ProductCard, ColorDot, CopySku, QuoteControl } from "@/components/ProductCard";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const consultLink = (p: Pick<Product, "brand" | "title" | "sku">) =>
  waLink(`Hola, quisiera consultar por: ${[p.brand, p.title].filter(Boolean).join(" ")} — SKU ${p.sku}`);

const ORIGIN = "https://wladimirsoluciones360.com";

function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Migas de pan" className="text-sm text-body">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {it.to ? (
              <Link to={it.to} className="inline-flex min-h-[24px] items-center font-semibold underline-offset-2 hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-navy">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Detail({ p, all }: { p: Product; all: Product[] }) {
  const L = LINEAS[p.linea];
  const name = [p.brand, p.fullName].filter(Boolean).join(" ");
  const related = useMemo(() => {
    const same = all.filter((x) => x.id !== p.id && x.tipo === p.tipo);
    const sameBrand = same.filter((x) => p.brand && x.brand === p.brand);
    const rest = same.filter((x) => !sameBrand.includes(x));
    const extra = all.filter((x) => x.id !== p.id && x.tipo !== p.tipo && p.brand && x.brand === p.brand);
    return [...sameBrand, ...rest, ...extra].slice(0, 4);
  }, [all, p]);

  const description = [p.brand, p.fullName, p.specs.slice(0, 4).map((s) => `${s.label}: ${s.value}`).join(", ")].filter(Boolean).join(" · ");
  useMeta({
    title: `${name} (${p.sku}) | Wladimir Cova Soluciones 360`,
    description: `${description}. Cotiza por WhatsApp; precio y disponibilidad con un asesor.`,
    canonical: `${ORIGIN}/catalogo/${encodeURIComponent(p.id)}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.fullName,
      sku: p.sku,
      ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
      category: p.tipoLabel,
      description,
      url: `${ORIGIN}/catalogo/${encodeURIComponent(p.id)}`,
    },
  });

  return (
    <>
      <Crumbs
        items={[
          { label: "Inicio", to: "/" },
          { label: "Catálogo", to: "/catalogo" },
          { label: L.label, to: `/catalogo?linea=${p.linea}` },
          { label: p.tipoLabel, to: `/catalogo?linea=${p.linea}&tipo=${encodeURIComponent(p.tipo)}` },
          { label: p.sku },
        ]}
      />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <figure className="self-start">
          <div className="overflow-hidden rounded-3xl bg-ink shadow-lift" style={{ viewTransitionName: `p-${p.id}` }}>
            <IsoArt family={p.family} linea={p.linea} size="lg" title={`Ilustración referencial: ${FAMILY_LABEL[p.family]}`} className="aspect-[4/3] w-full" />
          </div>
          <div aria-hidden className="mx-6 h-[3px] rounded-b" style={{ background: L.accent }} />
          <figcaption className="mt-3 text-sm text-body">Ilustración referencial; no es una foto del producto.</figcaption>
        </figure>

        <div>
          <p className={`font-mono text-sm font-medium uppercase tracking-wider ${L.tw.text}`}>
            {L.label} · {p.tipoLabel}
          </p>
          {p.brand && <p className="mt-2 font-mono text-sm font-medium uppercase tracking-widest text-body">{p.brand}</p>}
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-[1.02] text-navy md:text-5xl">{p.fullName}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4">
            <CopySku sku={p.sku} />
            {p.color && <ColorDot color={p.color} />}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="sm:w-64">
              <QuoteControl product={p} />
            </div>
            <a href={consultLink(p)} target="_blank" rel="noopener noreferrer" className="btn-gold min-h-[48px]">
              <WhatsAppIcon className="h-5 w-5" /> Consultar por WhatsApp
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </div>
          <p className="mt-3 text-sm text-body">Sin precios publicados. Te respondemos por WhatsApp con disponibilidad y precio.</p>

          <h2 className="mt-8 font-display text-2xl font-extrabold uppercase text-navy">Especificaciones</h2>
          {p.specs.length > 0 ? (
            <table className="mt-2 w-full border-collapse text-left text-sm">
              <caption className="sr-only">Especificaciones de {p.fullName}</caption>
              <tbody>
                {p.specs.map((s) => (
                  <tr key={s.key + s.value} className="border-b border-navy/10">
                    <th scope="row" className="w-2/5 py-2.5 pr-4 align-top font-semibold text-body">
                      {s.label}
                    </th>
                    <td className="py-2.5 text-navy">{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-2 text-body">La lista del proveedor no detalla especificaciones para este producto. Consúltalas con un asesor.</p>
          )}

          <details className="mt-5 rounded-xl border border-navy/15 bg-paper p-4">
            <summary className="cursor-pointer text-sm font-semibold text-navy">Texto de la lista del proveedor</summary>
            <p className="mt-2 break-words font-mono text-xs leading-relaxed text-body">{p.source}</p>
          </details>
          <p className="mt-4 rounded-xl border border-gold-t/30 bg-gold/10 p-3 text-sm text-navy">
            Datos tomados de la lista del proveedor; confirma disponibilidad y ficha técnica con un asesor.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel-title" className="mt-14">
          <h2 id="rel-title" className="font-display text-3xl font-extrabold uppercase text-navy">
            También te puede interesar
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id} className="flex [&>article]:w-full">
                <ProductCard product={r} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Meta de los estados sin producto; va en un hijo para no pisar la del detalle (los efectos del padre corren después). */
function PageMeta({ title, robots }: { title: string; robots?: string }) {
  useMeta({ title, robots });
  return null;
}

export default function Producto() {
  const { id = "" } = useParams();
  const { products, loading } = useCatalog();
  const product = useMemo(() => products?.find((p) => p.id === id), [products, id]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <main id="main" className="bg-paper pb-20 pt-6 md:pt-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {loading ? (
          <div aria-busy="true" role="status">
            <PageMeta title="Producto | Wladimir Cova Soluciones 360" />
            <span className="sr-only">Cargando producto…</span>
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="aspect-[4/3] animate-pulse rounded-3xl bg-navy/15" />
              <div className="space-y-4">
                <div className="h-4 w-1/3 animate-pulse rounded bg-navy/10" />
                <div className="h-12 w-4/5 animate-pulse rounded bg-navy/10" />
                <div className="h-12 animate-pulse rounded bg-navy/10" />
              </div>
            </div>
          </div>
        ) : product && products ? (
          <Detail p={product} all={products} />
        ) : (
          <div className="mx-auto max-w-xl py-16 text-center">
            <PageMeta title="Producto no encontrado | Wladimir Cova Soluciones 360" robots="noindex" />
            <p className="kicker text-body">Error 404</p>
            <h1 className="mt-2 font-display text-5xl font-extrabold uppercase text-navy">No encontramos este producto</h1>
            <p className="mt-3 text-body">Puede que el enlace esté desactualizado o que el producto ya no esté en la lista. Búscalo en el catálogo o pídelo por WhatsApp.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/catalogo" className="btn-navy">
                Ver el catálogo
              </Link>
              <a href={waLink(`Hola, busco un producto que no encuentro en el catálogo (enlace: /catalogo/${id})`)} target="_blank" rel="noopener noreferrer" className="btn-gold">
                <WhatsAppIcon className="h-5 w-5" /> Preguntar por WhatsApp
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
