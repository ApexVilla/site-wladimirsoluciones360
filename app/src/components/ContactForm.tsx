import { FormEvent, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { SITE, waLink } from "@/lib/site";

type FormState = {
  name: string;
  company: string;
  phone: string;
  email: string;
  service: string;
  message: string;
};

const initial: FormState = {
  name: "",
  company: "",
  phone: "",
  email: "",
  service: "",
  message: "",
};

const services = [
  "Eléctrico & Electrodomésticos",
  "Construcción & Mantenimiento",
  "Maquinaria & Vehículos",
  "Suministros / Ferretería",
  "Telecomunicaciones & Tecnología",
  "Catálogo UPS / PDU",
  "Catálogo Fibra Óptica",
  "Starlink / Nova380",
  "Otro",
];

export function ContactForm() {
  const [form, setForm] = useState<FormState>(initial);
  const [ready, setReady] = useState(false);

  const draft = useMemo(() => {
    return (
      `Hola, soy ${form.name || "(nombre)"}` +
      (form.company ? ` de ${form.company}` : "") +
      `. Me interesa información sobre: ${form.service || "sus servicios"}.` +
      ` Teléfono: ${form.phone || "no indicado"}.` +
      ` Correo: ${form.email || "no indicado"}.` +
      (form.message ? ` ${form.message}` : "")
    );
  }, [form]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setReady(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReady(true);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur md:p-8"
      noValidate={false}
    >
      <p className="mb-5 text-sm leading-relaxed text-white/80">
        Los datos del formulario se usan para preparar el mensaje que revisarás y enviarás en WhatsApp.
        No se envía automáticamente desde este sitio.{" "}
        <Link to="/privacidad" className="text-gold underline-offset-2 hover:underline">
          Política de Privacidad
        </Link>
        .
      </p>

      <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Nombre *" required>
          <input id="name" name="name" required value={form.name} onChange={onChange} className="field" placeholder="Tu nombre" />
        </Field>
        <Field id="company" label="Empresa / Organización">
          <input id="company" name="company" value={form.company} onChange={onChange} className="field" placeholder="Nombre de la empresa" />
        </Field>
        <Field id="phone" label="Teléfono *" required>
          <input id="phone" name="phone" type="tel" required value={form.phone} onChange={onChange} className="field" placeholder={SITE.phoneDisplay} />
        </Field>
        <Field id="email" label="Correo electrónico *" required>
          <input id="email" name="email" type="email" required value={form.email} onChange={onChange} className="field" placeholder="correo@empresa.com" />
        </Field>
      </div>

      <Field id="service" label="Servicio requerido *" required className="mb-5">
        <select id="service" name="service" required value={form.service} onChange={onChange} className="field">
          <option value="">Selecciona un servicio</option>
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field id="message" label="Mensaje / Descripción del requerimiento" className="mb-6">
        <textarea id="message" name="message" rows={4} value={form.message} onChange={onChange} className="field resize-y" placeholder="Cuéntanos qué necesitas" />
      </Field>

      <button type="submit" className="btn-gold w-full py-4 text-base">
        <WhatsAppIcon className="h-[18px] w-[18px]" />
        Revisar solicitud para WhatsApp
      </button>

      {ready && (
        <div role="status" className="mt-4 rounded-xl border border-gold/30 bg-navy-deep/60 p-4 text-sm text-white">
          <p>Tu solicitud aún no se ha enviado. Revisa el borrador y continúa en WhatsApp para enviarla.</p>
          <a
            href={waLink(draft)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-4 w-full py-4 text-base"
          >
            Continuar en WhatsApp
          </a>
        </div>
      )}
    </form>
  );
}

function Field({
  id,
  label,
  required,
  className = "",
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-display text-sm font-medium text-white">
        {label}
        {required ? <span className="sr-only"> (obligatorio)</span> : null}
      </label>
      {children}
    </div>
  );
}
