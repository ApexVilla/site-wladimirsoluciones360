import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Cable,
  CheckCircle2,
  Factory,
  HardHat,
  Shield,
  Truck,
  Zap,
} from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import novaBg from "@/assets/nova380-bg.png";
import { ContactForm } from "@/components/ContactForm";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { useReveal } from "@/hooks/useReveal";
import { useTilt } from "@/hooks/useTilt";
import { SITE, waLink } from "@/lib/site";

const services = [
  {
    icon: Zap,
    title: "Eléctrico & Electrodomésticos",
    items: ["Material eléctrico", "Iluminación LED", "Climatización", "Plantas eléctricas", "Servicio técnico"],
  },
  {
    icon: HardHat,
    title: "Construcción & Mantenimiento",
    items: ["Obra civil", "Remodelaciones", "Mantenimiento industrial", "Acabados"],
  },
  {
    icon: Truck,
    title: "Maquinaria & Vehículos",
    items: ["Maquinaria pesada", "Equipos de obra", "Vehículos de carga", "Soporte operativo"],
  },
  {
    icon: Shield,
    title: "Suministros Industriales",
    items: ["Ferretería industrial", "EPP", "Papelería corporativa", "Mobiliario"],
  },
  {
    icon: Cable,
    title: "Telecomunicaciones & Tecnología",
    items: ["Fibra óptica", "Redes y racks", "Torres / enlaces", "Soporte técnico"],
  },
];

const sectors = [
  { icon: Factory, title: "Manufactura & Minería" },
  { icon: Building2, title: "Comercio & Empresas Privadas" },
  { icon: HardHat, title: "Entes Públicos" },
  { icon: Zap, title: "Empresas Básicas / Energía" },
];

const advantages = [
  {
    title: "Solución Integral",
    text: "Un solo proveedor para múltiples necesidades: simplifica compras y contratos.",
  },
  {
    title: "Experiencia Técnica",
    text: "Más de 10 años respaldando operaciones industriales y comerciales en Venezuela.",
  },
  {
    title: "Compromiso con Plazos",
    text: "Trabajamos para que tu operación no se detenga por demoras evitables.",
  },
  {
    title: "Calidad Seleccionada",
    text: "Materiales y equipos con respaldo técnico, incluyendo líneas Eaton y fibra óptica.",
  },
  {
    title: "Equipo Capacitado",
    text: "Personal técnico por área de servicio, listo para atender requerimientos.",
  },
  {
    title: "Escala Flexible",
    text: "Desde PyMEs hasta operaciones industriales de mayor envergadura.",
  },
];

const projects = Array.from({ length: 13 }, (_, i) => {
  const n = i + 1;
  const ext = n === 2 || n === 13 ? "jpg" : "png";
  return {
    src: `/projects/image-${n}.${ext}`,
    alt: `Proyecto de telecomunicaciones e infraestructura ${n}`,
  };
});

export default function Home() {
  useReveal([]);

  return (
    <>
      <Hero />
      <Nosotros />
      <Servicios />
      <CatalogPreview />
      <Nova380 />
      <Proyectos />
      <Sectores />
      <Ventajas />
      <Contacto />
    </>
  );
}

function Hero() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const onScroll = () => {
      if (!layerRef.current) return;
      layerRef.current.style.transform = `translateY(${window.scrollY * 0.35}px) scale(1.08)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-end overflow-hidden bg-navy pb-20 pt-28 md:items-center md:pb-0">
      <div ref={layerRef} className="absolute inset-0 scale-110 will-change-transform">
        <img
          src={heroBg}
          alt=""
          className="h-full w-full object-cover animate-ken-burns"
          width={1920}
          height={1080}
          fetchPriority="high"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/45" />
      <div className="absolute inset-0 grid-overlay opacity-40" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-6">
        <p className="reveal reveal-delay-1 mb-4 font-display text-sm font-semibold uppercase tracking-[0.2em] text-gold">
          Venezuela · Soluciones Integrales
        </p>
        <h1
          className="reveal reveal-delay-2 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] text-white md:text-6xl lg:text-7xl"
          style={{ perspective: "800px" }}
        >
          <span className="block">Tu Proveedor</span>
          <span className="block text-gold">Integral</span>
          <span className="block">de Soluciones</span>
        </h1>
        <p className="reveal reveal-delay-3 mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
          Telecomunicaciones, construcción, suministros industriales y energía — con catálogo Eaton / fibra óptica y atención directa por WhatsApp.
        </p>
        <div className="reveal reveal-delay-3 mt-8 flex flex-wrap gap-4">
          <a href={waLink("Hola, me gustaría solicitar una cotización ahora.")} target="_blank" rel="noopener noreferrer" className="btn-gold">
            Solicitar Cotización Ahora
          </a>
          <Link to="/catalogo" className="btn-outline-gold">
            Ver Catálogo Completo
          </Link>
        </div>
        <div className="reveal mt-12 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["10+", "Años de experiencia"],
            ["5", "Áreas de servicio"],
            ["77", "Ítems en catálogo"],
            ["360°", "Enfoque integral"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur">
              <p className="font-display text-2xl font-bold text-gold">{n}</p>
              <p className="text-xs text-white/75">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <a href="#nosotros" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-gold/80 hover:text-gold" aria-label="Ir a quiénes somos">
        <ArrowDown className="animate-bounce" />
      </a>
    </section>
  );
}

function Nosotros() {
  return (
    <section id="nosotros" className="bg-[var(--surface)] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal max-w-3xl">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-dark">Quiénes somos</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-navy md:text-4xl">Experiencia en el sector industrial venezolano</h2>
          <p className="mt-5 text-base leading-relaxed text-navy/75 md:text-lg">
            {SITE.shortName} nació de la experiencia directa en el sector industrial venezolano, con la visión de simplificar la gestión de proveedores y entregar soluciones completas, con rigor técnico y tiempos claros.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Misión", "Integrar servicios y suministros para que tu operación avance con un solo interlocutor."],
            ["Visión", "Ser un aliado técnico confiable para empresas que necesitan ejecución seria en Venezuela."],
            ["Valores", "Claridad, puntualidad, calidad seleccionada y comunicación directa."],
            ["Filosofía", "Menos proveedores fragmentados. Más control, seguimiento y resultados."],
          ].map(([t, d], i) => (
            <article key={t} className={`reveal reveal-delay-${(i % 3) + 1} rounded-2xl border border-navy/10 bg-white p-6 shadow-sm`}>
              <h3 className="font-display text-lg font-bold text-navy">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/70">{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof Zap;
  title: string;
  items: string[];
}) {
  const tilt = useTilt(7);
  return (
    <article
      ref={tilt.ref as React.RefObject<HTMLElement>}
      onPointerMove={tilt.onMove}
      onPointerLeave={tilt.onLeave}
      className="tilt-card reveal rounded-2xl border border-navy/10 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold">
        <Icon size={22} aria-hidden />
      </div>
      <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
      <ul className="mt-4 space-y-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-sm text-navy/75">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden />
            {it}
          </li>
        ))}
      </ul>
    </article>
  );
}

function Servicios() {
  return (
    <section id="servicios" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal max-w-2xl">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-dark">Servicios</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-navy md:text-4xl">Nuestros Servicios</h2>
          <p className="mt-4 text-navy/70">¿Necesitas una solución integral? Combina múltiples servicios en un solo contrato.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.title} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CatalogPreview() {
  return (
    <section id="catalogo" className="bg-[var(--surface)] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-dark">Catálogo</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy md:text-4xl">Energía Eaton y Fibra Óptica</h2>
            <p className="mt-4 text-navy/70">Catálogo técnico por categoría, sin precios. Cotiza cada ítem por WhatsApp.</p>
          </div>
          <Link to="/catalogo" className="btn-gold">
            Abrir catálogo completo <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <div className="reveal">
          <CatalogBrowser compact />
        </div>
      </div>
    </section>
  );
}

function Nova380() {
  return (
    <section id="nova380" className="relative overflow-hidden section-dark py-20 md:py-28">
      <img src={novaBg} alt="" className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-cover opacity-30 mix-blend-screen" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-2 md:px-6">
        <div className="reveal">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold">División Tecnológica</p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Instalación Profesional Starlink</h2>
          <p className="mt-4 text-white/80">
            Conectividad satelital de alta velocidad para hogares, edificios y vehículos, con instalación técnica cuidadosa y optimización de señal.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-white/85">
            {["Instalación técnica certificada", "Optimización avanzada de señal", "Cobertura en zonas de difícil acceso", "Soporte técnico especializado"].map((t) => (
              <li key={t} className="flex gap-2">
                <CheckCircle2 className="shrink-0 text-gold" size={18} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <a href={waLink("Hola, me interesa el servicio de instalación Starlink / Nova380.")} target="_blank" rel="noopener noreferrer" className="btn-gold mt-8">
            Consultar Servicio
          </a>
        </div>
        <div className="reveal reveal-delay-2 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <p className="font-display text-lg font-bold text-gold">Nova380</p>
          <p className="mt-3 text-white/80">
            Equipo con herramientas profesionales y configuración experta para máxima eficiencia de señal en entornos residenciales, corporativos y móviles.
          </p>
        </div>
      </div>
    </section>
  );
}

function Proyectos() {
  const [active, setActive] = useState(0);
  return (
    <section id="proyectos" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal max-w-2xl">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-gold-dark">Proyectos</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-navy md:text-4xl">Galería de Proyectos</h2>
          <p className="mt-4 text-navy/70">Trabajos de telecomunicaciones e infraestructura con estándares técnicos exigentes.</p>
        </div>
        <div className="reveal mt-10 overflow-hidden rounded-3xl border border-navy/10 bg-navy/5">
          <img
            src={projects[active].src}
            alt={projects[active].alt}
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="reveal mt-4 flex gap-3 overflow-x-auto pb-2">
          {projects.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver ${p.alt}`}
              aria-current={i === active}
              className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                i === active ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <img src={p.src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sectores() {
  return (
    <section id="sectores" className="bg-[var(--surface)] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-navy md:text-4xl">Sectores que atendemos</h2>
          <p className="mt-4 text-navy/70">Experiencia en los principales sectores productivos e institucionales del país.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sectors.map((s) => (
            <article key={s.title} className="reveal flex items-center gap-4 rounded-2xl border border-navy/10 bg-white p-5">
              <s.icon className="text-gold" aria-hidden />
              <h3 className="font-display font-semibold text-navy">{s.title}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ventajas() {
  const ref = useRef<HTMLDivElement>(null);
  const [vals, setVals] = useState([0, 0, 0, 0]);
  const targets = [10, 500, 200, 6];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const start = performance.now();
        const dur = 1600;
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          setVals(targets.map((n) => Math.round(n * p)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="ventajas" className="section-dark py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="reveal max-w-2xl">
          <h2 className="font-display text-3xl font-bold md:text-4xl">¿Por qué elegirnos?</h2>
          <p className="mt-4 text-white/80">Razones concretas por las que empresas confían en {SITE.shortName} para sus operaciones.</p>
        </div>
        <div ref={ref} className="reveal mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            [`${vals[0]}+`, "Años"],
            [`${vals[1]}+`, "Proyectos acompañados"],
            [`${vals[2]}+`, "Clientes atendidos"],
            [`${vals[3]}`, "Líneas de servicio"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="font-display text-3xl font-bold text-gold">{n}</p>
              <p className="mt-1 text-sm text-white/75">{l}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {advantages.map((a) => (
            <article key={a.title} className="reveal rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="font-display text-lg font-bold text-gold">{a.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/80">{a.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contacto() {
  return (
    <section id="contacto" className="section-dark py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-2 md:px-6">
        <div className="reveal">
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">Ponte en Contacto</h2>
          <p className="mt-4 text-white/80">Cuéntanos tu requerimiento y te respondemos por WhatsApp o correo.</p>
          <ul className="mt-8 space-y-4 text-white/85">
            <li>
              <span className="block text-sm text-gold">Teléfono / WhatsApp</span>
              <a href={`tel:${SITE.phoneTel}`} className="block text-lg font-semibold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                {SITE.phoneDisplay}
              </a>
              <a href={`tel:${SITE.phone2Tel}`} className="mt-1 block text-lg font-semibold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                {SITE.phone2Display}
              </a>
            </li>
            <li>
              <span className="block text-sm text-gold">Correo</span>
              <a href={`mailto:${SITE.email}`} className="break-all hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                {SITE.email}
              </a>
            </li>
            <li>
              <span className="block text-sm text-gold">Ubicación</span>
              {SITE.country}
            </li>
            <li>
              <span className="block text-sm text-gold">Horario de atención</span>
              Lunes a viernes, 8:00–17:00
            </li>
          </ul>
        </div>
        <div className="reveal reveal-delay-2">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
