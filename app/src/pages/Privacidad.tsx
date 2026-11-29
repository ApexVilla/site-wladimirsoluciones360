import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SITE } from "@/lib/site";
import { useMeta } from "@/lib/meta";

const SECTIONS = [
  ["responsable", "Responsable"],
  ["datos", "Datos que tratamos"],
  ["almacenamiento", "Almacenamiento en tu navegador"],
  ["cookies", "Cookies y medición"],
  ["registros", "Registros técnicos"],
  ["finalidades", "Finalidades"],
  ["terceros", "Con quién se comparte"],
  ["derechos", "Tus derechos"],
  ["plazo", "Plazo de respuesta"],
  ["cambios", "Cambios a esta política"],
] as const;

const h2 = "scroll-mt-24 font-display text-3xl font-extrabold uppercase tracking-wide text-navy";
const p = "mt-3 leading-relaxed text-body";
const ul = "mt-3 list-disc space-y-1.5 pl-5 text-body";

export default function Privacidad() {
  useMeta({
    title: `Política de Privacidad | ${SITE.shortName}`,
    description: `Cómo ${SITE.name} trata los datos de quienes usan el sitio, el formulario y la lista de cotización por WhatsApp.`,
    canonical: "https://wladimirsoluciones360.com/privacidad",
  });

  return (
    <main id="main" className="bg-paper pb-24 pt-10">
      <div className="mx-auto max-w-prose px-4 md:px-6">
        <Link to="/" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy underline-offset-4 hover:underline">
          <ArrowLeft size={16} aria-hidden /> Volver al inicio
        </Link>
        <h1 className="mt-4 font-display text-5xl font-extrabold uppercase leading-none tracking-wide text-navy">Política de Privacidad</h1>
        <p className="mt-3 font-mono text-sm text-body">Última actualización: 30 de noviembre de 2026</p>

        <p className={`${p} mt-6`}>
          Esta política explica qué datos trata {SITE.name} (“nosotros”) cuando usas {SITE.url} o nos escribes, para qué los usamos y cómo puedes ejercer tus derechos.
        </p>

        <nav aria-label="Índice" className="mt-8 rounded-xl border border-navy/15 bg-white p-5">
          <p className="kicker text-gold-t">Contenido</p>
          <ol className="mt-3 columns-1 gap-8 sm:columns-2">
            {SECTIONS.map(([id, label], i) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-[44px] items-center text-navy underline underline-offset-4 hover:text-gold-t">
                  {i + 1}. {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="mt-12" aria-labelledby="responsable">
          <h2 id="responsable" className={h2}>1. Responsable</h2>
          <ul className={ul}>
            <li>{SITE.name}</li>
            <li>País: {SITE.country}</li>
            <li>RIF: pendiente de publicación</li>
            <li>Domicilio: pendiente de publicación</li>
            <li>Correo: <a className="text-navy underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li>WhatsApp / teléfono: {SITE.phoneDisplay} · {SITE.phone2Display}</li>
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="datos">
          <h2 id="datos" className={h2}>2. Datos que tratamos</h2>
          <p className={p}>
            El formulario de contacto y la lista de cotización de este sitio <strong>no envían nada a un servidor</strong>. Lo que escribes se usa para armar un mensaje que tú mismo envías por WhatsApp; solo cuando lo envías, ese contenido (por ejemplo nombre, empresa, teléfono, correo, servicio de interés, mensaje y productos con cantidades) llega al WhatsApp de la empresa.
          </p>
          <p className={p}>
            Si nos escribes por correo, teléfono o WhatsApp, trataremos el contenido de esa conversación para responderte. WhatsApp pertenece a Meta, que lo trata bajo su propia política.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="almacenamiento">
          <h2 id="almacenamiento" className={h2}>3. Almacenamiento en tu navegador</h2>
          <p className={p}>
            La lista de cotización se guarda en el almacenamiento local (<code>localStorage</code>) de tu navegador. Contiene solo productos y cantidades, sin datos personales, y no se envía a ningún servidor. Puedes borrarla con el botón “Vaciar lista” o limpiando los datos del sitio en tu navegador.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="cookies">
          <h2 id="cookies" className={h2}>4. Cookies y medición</h2>
          <p className={p}>
            Este sitio no usa cookies de medición, de publicidad ni de terceros. Las tipografías se sirven desde el propio dominio, sin solicitudes a servicios externos de fuentes. Por eso no mostramos aviso de cookies. Si en el futuro añadimos herramientas de medición, actualizaremos esta política y pediremos tu consentimiento antes de cargarlas.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="registros">
          <h2 id="registros" className={h2}>5. Registros técnicos</h2>
          <p className={p}>
            Por seguridad y funcionamiento, el servidor que aloja el sitio y la red de entrega (servidor propio y Cloudflare) pueden registrar la dirección IP, la fecha y hora y la dirección (URL) solicitada. Estos registros se conservan por el tiempo necesario para la seguridad y la operación del servicio. <strong>Plazo concreto: pendiente de definir.</strong>
          </p>
        </section>

        <section className="mt-12" aria-labelledby="finalidades">
          <h2 id="finalidades" className={h2}>6. Finalidades</h2>
          <ul className={ul}>
            <li>Responder cotizaciones y consultas comerciales o técnicas.</li>
            <li>Coordinar visitas, instalaciones o entregas cuando aplique.</li>
            <li>Mantener el historial necesario de la relación comercial.</li>
            <li>Proteger el sitio contra abusos y mantenerlo en funcionamiento.</li>
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="terceros">
          <h2 id="terceros" className={h2}>7. Con quién se comparte</h2>
          <ul className={ul}>
            <li>WhatsApp / Meta, cuando tú envías el mensaje.</li>
            <li>Proveedores de alojamiento y red (servidor propio y Cloudflare), para publicar el sitio y registrar su funcionamiento.</li>
          </ul>
          <p className={p}>No vendemos tus datos ni los usamos para publicidad de terceros.</p>
        </section>

        <section className="mt-12" aria-labelledby="derechos">
          <h2 id="derechos" className={h2}>8. Tus derechos</h2>
          <p className={p}>
            Puedes solicitar acceso, rectificación, cancelación (supresión) u oposición al tratamiento de tus datos personales escribiendo a{" "}
            <a className="text-navy underline" href={`mailto:${SITE.email}`}>{SITE.email}</a> o por WhatsApp al {SITE.phoneDisplay}.
          </p>
        </section>

        <section className="mt-12" aria-labelledby="plazo">
          <h2 id="plazo" className={h2}>9. Plazo de respuesta</h2>
          <p className={p}>Responderemos tu solicitud en un plazo razonable, por el mismo canal por el que nos escribiste.</p>
        </section>

        <section className="mt-12" aria-labelledby="cambios">
          <h2 id="cambios" className={h2}>10. Cambios a esta política</h2>
          <p className={p}>
            Podemos actualizar esta política. La fecha de “Última actualización” al inicio indica la versión vigente.
          </p>
        </section>

        <p className="mt-12 border-t border-navy/15 pt-4 text-sm text-body">
          Texto sujeto a revisión jurídica conforme la normativa venezolana aplicable.
        </p>
      </div>
    </main>
  );
}
