import { useState } from "react";
import { Link } from "react-router-dom";
import { Cable, CheckCircle2, ClipboardList, HardHat, Search, Send, Shield, Truck, Zap } from "lucide-react";
import novaBg from "@/assets/nova380-bg.png";
import { CategoryTiles } from "@/components/CategoryTiles";
import { ContactForm } from "@/components/ContactForm";
import { Featured } from "@/components/Featured";
import { HeroScene } from "@/components/HeroScene";
import { SearchBox } from "@/components/SearchBox";
import { resumen } from "@/data/catalog-store";
import { PROYECTOS } from "@/data/proyectos";
import { useMeta } from "@/lib/meta";
import { SITE, waLink } from "@/lib/site";

const services = [
  { icon: Zap, title: "Eléctrico & Electrodomésticos", items: ["Material eléctrico", "Iluminación LED", "Climatización", "Plantas eléctricas", "Servicio técnico"] },
  { icon: HardHat, title: "Construcción & Mantenimiento", items: ["Obra civil", "Remodelaciones", "Mantenimiento industrial", "Acabados"] },
  { icon: Truck, title: "Maquinaria & Vehículos", items: ["Maquinaria pesada", "Equipos de obra", "Vehículos de carga", "Soporte operativo"] },
  { icon: Shield, title: "Suministros Industriales", items: ["Ferretería industrial", "EPP", "Papelería corporativa", "Mobiliario"] },
  { icon: Cable, title: "Telecomunicaciones & Tecnología", items: ["Fibra óptica", "Redes y racks", "Torres / enlaces", "Soporte técnico"] },
];

const sectors = ["Manufactura y minería", "Comercio y empresas privadas", "Entes públicos", "Empresas básicas y energía"];

const steps = [
  { icon: Search, t: "Busca", d: "Escribe un SKU, marca o producto, o explora por línea." },
  { icon: ClipboardList, t: "Agrega a tu cotización", d: "Suma los productos y ajusta cantidades. No hay precios públicos." },
  { icon: Send, t: "Envía por WhatsApp", d: "Un solo mensaje con tu lista; un asesor te responde." },
];

export default function Home() {
  useMeta({
    title: "Wladimir Cova Soluciones Integrales 360 · UPS, fibra óptica y tecnología en Venezuela",
    description:
      "Catálogo de UPS y PDU Eaton, fibra óptica STC y equipos de computación. Arma tu lista y cotiza sin compromiso por WhatsApp.",
    canonical: `${SITE.url}/`,
  });

  return (
    <main>
      <Hero />
      <CategoryTiles />
      <Featured />
      <ComoCotizar />
      <Servicios />
      <Nova380 />
      <Proyectos />
      <Contacto />
    </main>
  );
}

function Hero() {
  // Dos tipos con más productos de cada línea, para que la entrada muestre las tres.
  const tipos = resumen.lineas.flatMap((l) => l.tipos.slice(0, 2).map((t) => ({ ...t, linea: l.id })));
  const marcas = Array.from(new Set(["Eaton", "STC", ...resumen.marcas.slice(0, 5).map((m) => m.name)])).slice(0, 5);

  return (
    <section
      id="inicio"
      aria-labelledby="h1"
      className="section-dark relative isolate overflow-hidden bg-ink px-4 pb-10 pt-10 md:px-6 md:pb-14 md:pt-16"
      style={{
        backgroundImage:
          "radial-gradient(60% 60% at 78% 40%,rgba(60,214,232,.16),transparent 70%),radial-gradient(50% 50% at 20% 100%,rgba(201,162,39,.14),transparent 70%),linear-gradient(180deg,#07142A,#050E1C)",
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(169,184,204,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(169,184,204,.06) 1px,transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(80% 70% at 60% 45%,#000,transparent)",
          WebkitMaskImage: "radial-gradient(80% 70% at 60% 45%,#000,transparent)",
        }}
      />
      <div className="mx-auto grid max-w-7xl items-center gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
        <div>
          <p className="kicker flex items-center gap-3 text-gold-light">
            <span aria-hidden className="h-0.5 w-9 bg-gradient-to-r from-gold to-cyan" />
            Venezuela · Energía, fibra y tecnología
          </p>
          <h1 id="h1" className="mt-4 text-[clamp(3rem,11.5vw,7.2rem)] font-extrabold uppercase leading-[0.9]">
            La <span className="text-gold-light">energía</span> no se detiene.{" "}
            <span className="text-cyan" style={{ textShadow: "0 0 28px rgba(60,214,232,.45)" }}>
              La luz
            </span>{" "}
            tampoco.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-mist">
            UPS y PDU Eaton, bancos de baterías, fibra óptica STC y equipos de computación para empresas y técnicos. Encuentra el SKU,
            agrégalo a tu cotización y te respondemos por WhatsApp.
          </p>
          <div className="mt-6 max-w-xl">
            <SearchBox variant="hero" id="hero-search" />
          </div>
          {tipos.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tipos populares">
              {tipos.map((t) => (
                <li key={`${t.linea}-${t.slug}`}>
                  <Link
                    to={`/catalogo?linea=${t.linea}&tipo=${t.slug}`}
                    className="on-dark inline-flex min-h-[44px] items-center rounded-full border border-mist/40 px-4 text-sm text-white/90 hover:border-gold-light hover:text-white"
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <HeroScene className="mx-auto max-w-[34rem] lg:max-w-none" />
      </div>
      <ul className="mx-auto mt-8 flex max-w-7xl flex-wrap gap-x-10 gap-y-3 font-mono text-[0.78rem] font-medium uppercase tracking-[0.14em] text-mist">
        {resumen.total > 0 && <Fact>{resumen.total} productos en catálogo</Fact>}
        {marcas.length > 0 && <Fact>{marcas.join(" · ")}</Fact>}
        <Fact>Cotización sin compromiso por WhatsApp</Fact>
      </ul>
    </section>
  );
}

function Fact({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-led shadow-[0_0_10px_#4ADE9A]" />
      {children}
    </li>
  );
}

function ComoCotizar() {
  return (
    <section id="como-cotizar" className="scroll-mt-16 bg-white py-16 md:py-24" aria-labelledby="cc-h">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 id="cc-h" className="font-display text-4xl font-extrabold uppercase leading-none text-navy md:text-6xl">
          Cómo cotizar
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="relative rounded-2xl border border-navy/10 bg-paper p-6">
              <span aria-hidden className="absolute right-5 top-3 font-display text-6xl font-extrabold text-navy/10">
                {i + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-gold-light">
                <s.icon size={22} aria-hidden />
              </span>
              <h3 className="mt-4 text-2xl font-extrabold uppercase text-navy">{s.t}</h3>
              <p className="mt-2 text-body">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <Link to="/catalogo" className="btn-navy">
            Explorar el catálogo
          </Link>
        </div>
      </div>
    </section>
  );
}

function Servicios() {
  return (
    <section id="servicios" className="scroll-mt-16 bg-paper py-16 md:py-24" aria-labelledby="sv-h">
      <div id="nosotros" className="scroll-mt-16" />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="kicker text-gold-t">Nosotros y servicios</p>
            <h2 id="sv-h" className="mt-3 text-4xl font-extrabold uppercase leading-none text-navy md:text-6xl">
              Un solo interlocutor para tu operación
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-body">
              {SITE.shortName} nació de la experiencia directa en el sector industrial venezolano, con la idea de simplificar la gestión
              de proveedores y entregar soluciones completas, con rigor técnico y tiempos claros.
            </p>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy/10 bg-white p-5">
              <dt className="text-xl font-extrabold uppercase text-navy">Misión</dt>
              <dd className="mt-1 text-sm text-body">Integrar servicios y suministros para que tu operación avance con un solo interlocutor.</dd>
            </div>
            <div className="rounded-2xl border border-navy/10 bg-white p-5">
              <dt className="text-xl font-extrabold uppercase text-navy">Visión</dt>
              <dd className="mt-1 text-sm text-body">Ser un aliado técnico confiable para empresas que necesitan ejecución seria en Venezuela.</dd>
            </div>
          </dl>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.title} className="rounded-2xl border border-navy/10 bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold-light">
                  <s.icon size={20} aria-hidden />
                </span>
                <h3 className="text-xl font-extrabold uppercase leading-tight text-navy">{s.title}</h3>
              </div>
              <p className="mt-3 text-sm text-body">{s.items.join(" · ")}</p>
            </li>
          ))}
          <li className="flex items-center rounded-2xl bg-navy p-5 text-white">
            <p className="text-sm text-white/85">
              Sectores que atendemos: <span className="font-semibold text-white">{sectors.join(", ")}.</span>
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}

function Nova380() {
  return (
    <section id="nova380" className="section-dark relative overflow-hidden py-16 md:py-24" aria-labelledby="nv-h">
      <img src={novaBg} alt="" loading="lazy" className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-cover opacity-30 mix-blend-screen" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-2 md:px-6">
        <div>
          <p className="kicker text-gold-light">División tecnológica</p>
          <h2 id="nv-h" className="mt-3 text-4xl font-extrabold uppercase leading-none md:text-5xl">
            Instalación profesional Starlink
          </h2>
          <p className="mt-4 text-white/85">
            Conectividad satelital de alta velocidad para hogares, edificios y vehículos, con instalación técnica cuidadosa y optimización de señal.
          </p>
          <ul className="mt-6 space-y-3 text-white/90">
            {["Instalación técnica cuidadosa", "Optimización avanzada de señal", "Cobertura en zonas de difícil acceso", "Soporte técnico especializado"].map((t) => (
              <li key={t} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 shrink-0 text-gold-light" size={18} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <a href={waLink("Hola, me interesa el servicio de instalación Starlink / Nova380.")} target="_blank" rel="noopener noreferrer" className="btn-gold mt-8">
            Consultar servicio
          </a>
        </div>
        <div className="rounded-3xl border border-white/15 bg-ink/50 p-8 backdrop-blur">
          <p className="text-3xl font-extrabold uppercase text-gold-light">Nova380</p>
          <p className="mt-3 text-white/85">
            Equipo con herramientas profesionales y configuración experta para máxima eficiencia de señal en entornos residenciales, corporativos y móviles.
          </p>
        </div>
      </div>
    </section>
  );
}

function Proyectos() {
  const [active, setActive] = useState(0);
  if (!PROYECTOS.length) return <div id="proyectos" />;
  const cur = PROYECTOS[active];
  return (
    <section id="proyectos" className="scroll-mt-16 bg-white py-16 md:py-24" aria-labelledby="pr-h">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 id="pr-h" className="text-4xl font-extrabold uppercase leading-none text-navy md:text-6xl">
          Proyectos
        </h2>
        <p className="mt-4 max-w-2xl text-body">Trabajos de telecomunicaciones e infraestructura.</p>
        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="flex items-center justify-center overflow-hidden rounded-3xl border border-navy/10 bg-ink">
            <img
              key={cur.src}
              src={cur.src}
              alt={cur.alt}
              width={cur.width}
              height={cur.height}
              className="max-h-[70vh] w-auto max-w-full object-contain"
              loading="lazy"
              decoding="async"
            />
          </div>
          <ul className="flex gap-3 overflow-x-auto pb-2 lg:max-h-[70vh] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-2" aria-label="Miniaturas de proyectos">
            {PROYECTOS.map((p, i) => (
              <li key={p.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Ver proyecto ${i + 1} de ${PROYECTOS.length}: ${p.alt}`}
                  aria-pressed={i === active}
                  className={`block h-20 w-24 overflow-hidden rounded-xl border-2 ${i === active ? "border-gold" : "border-navy/15 opacity-80 hover:opacity-100"}`}
                >
                  <img src={p.src} alt="" width={96} height={80} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Contacto() {
  const link = "on-dark rounded font-semibold hover:text-gold-light";
  return (
    <section id="contacto" className="section-dark scroll-mt-16 py-16 md:py-24" aria-labelledby="ct-h">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-2 md:px-6">
        <div>
          <h2 id="ct-h" className="text-4xl font-extrabold uppercase leading-none md:text-6xl">
            Ponte en contacto
          </h2>
          <p className="mt-4 text-white/85">Cuéntanos tu requerimiento y te respondemos por WhatsApp o correo.</p>
          <ul className="mt-8 space-y-5 text-white/90">
            <li>
              <span className="kicker block text-gold-light">Teléfono / WhatsApp</span>
              <a href={`tel:${SITE.phoneTel}`} className={`${link} block min-h-[44px] pt-2 text-lg`}>
                {SITE.phoneDisplay}
              </a>
              <a href={`tel:${SITE.phone2Tel}`} className={`${link} block min-h-[44px] pt-2 text-lg`}>
                {SITE.phone2Display}
              </a>
            </li>
            <li>
              <span className="kicker block text-gold-light">Correo</span>
              <a href={`mailto:${SITE.email}`} className={`${link} break-all`}>
                {SITE.email}
              </a>
            </li>
            <li>
              <span className="kicker block text-gold-light">Ubicación</span>
              {SITE.country}
            </li>
            <li>
              <span className="kicker block text-gold-light">Horario de atención</span>
              Lunes a viernes, 8:00–17:00
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
