import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SITE } from "@/lib/site";

export default function Privacidad() {
  return (
    <main className="bg-white pb-20 pt-28">
      <article className="prose-custom mx-auto max-w-3xl px-4 md:px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-navy/70 hover:text-navy no-underline">
          <ArrowLeft size={16} aria-hidden /> Volver al inicio
        </Link>
        <h1 className="mt-6 font-display text-4xl font-bold text-navy">Política de Privacidad</h1>
        <p className="mt-2 text-sm text-navy/55">Última actualización: 28 de noviembre de 2026</p>

        <p className="mt-6 leading-relaxed text-navy/80">
          Esta política describe cómo {SITE.name} (“nosotros”) trata los datos personales que nos envías a través del sitio {SITE.url} y de nuestros canales de contacto. Opera en Venezuela. Esta versión refleja los hechos del sitio; una revisión jurídica local puede complementar bases legales específicas.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">1. Responsable</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-navy/80">
          <li>{SITE.name}</li>
          <li>País: {SITE.country}</li>
          <li>Correo: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          <li>Teléfono / WhatsApp: {SITE.phoneDisplay} · {SITE.phone2Display}</li>
        </ul>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">2. Datos que recogemos</h2>
        <p className="mt-3 text-navy/80">
          En el formulario de contacto puedes indicar: nombre, empresa, teléfono, correo, servicio de interés y mensaje. Esos datos se usan para preparar un borrador que tú envías por WhatsApp; el sitio no almacena el envío en un servidor propio de formularios.
        </p>
        <p className="mt-3 text-navy/80">
          Si nos escribes por correo o WhatsApp, trataremos el contenido de esa conversación para responder tu solicitud.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">3. Finalidad</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-navy/80">
          <li>Responder cotizaciones y requerimientos comerciales o técnicos.</li>
          <li>Coordinar visitas, instalaciones o entregas cuando aplique.</li>
          <li>Mantener el historial necesario de la relación comercial.</li>
        </ul>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">4. Con quién se comparte</h2>
        <p className="mt-3 text-navy/80">
          El sitio se publica mediante infraestructura de hospedaje y CDN (por ejemplo, servidor de la operación ApexVilla/Sfera y Cloudflare para DNS/proxy). WhatsApp / Meta procesa los mensajes que envías a nuestro número. No vendemos tus datos.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">5. Conservación</h2>
        <p className="mt-3 text-navy/80">
          Conservamos conversaciones y datos de contacto el tiempo necesario para atender la solicitud y obligaciones comerciales razonables, o hasta que pidas su eliminación cuando proceda.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">6. Cookies y medición</h2>
        <p className="mt-3 text-navy/80">
          Este sitio no carga herramientas de analítica ni publicidad de terceros. Pueden existir cookies técnicas del propio navegador o de la infraestructura de entrega. Si en el futuro se añaden medidores, actualizaremos esta política y pediremos consentimiento cuando corresponda.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">7. Tus derechos</h2>
        <p className="mt-3 text-navy/80">
          Puedes solicitar acceso, corrección o eliminación de tus datos personales escribiendo a{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Responderemos en un plazo razonable.
        </p>

        <h2 className="mt-10 font-display text-2xl font-bold text-navy">8. Cambios</h2>
        <p className="mt-3 text-navy/80">
          Podemos actualizar esta política. La fecha de “última actualización” indica la versión vigente.
        </p>
      </article>
    </main>
  );
}
