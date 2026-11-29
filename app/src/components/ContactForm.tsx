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
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});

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

  const onChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setReady(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) err.name = "Escribe tu nombre.";
    if (!form.phone.trim()) err.phone = "Escribe un teléfono de contacto.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      err.email = "Escribe un correo válido, por ejemplo nombre@empresa.com.";
    if (!form.service) err.service = "Selecciona un servicio.";
    setErrors(err);
    setReady(Object.keys(err).length === 0);
    if (Object.keys(err).length) {
      const first = (["name", "phone", "email", "service"] as const).find(
        (k) => err[k],
      );
      if (first) document.getElementById(first)?.focus();
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="on-dark rounded-3xl border border-white/15 bg-ink/60 p-6 shadow-lift md:p-8"
      noValidate
    >
      <p className="mb-5 text-sm leading-relaxed text-white/85">
        Los datos del formulario se usan para preparar el mensaje que revisarás
        y enviarás en WhatsApp. No se envía automáticamente desde este sitio.{" "}
        <Link
          to="/privacidad"
          className="text-gold-light underline underline-offset-2"
        >
          Política de Privacidad
        </Link>
        .
      </p>

      <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <Field id="name" error={errors.name} label="Nombre *" required>
          <input
            id="name"
            name="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-err" : undefined}
            value={form.name}
            onChange={onChange}
            className="field"
            placeholder="Tu nombre"
          />
        </Field>
        <Field id="company" label="Empresa / Organización">
          <input
            id="company"
            name="company"
            value={form.company}
            onChange={onChange}
            className="field"
            placeholder="Nombre de la empresa"
          />
        </Field>
        <Field id="phone" error={errors.phone} label="Teléfono *" required>
          <input
            id="phone"
            name="phone"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-err" : undefined}
            type="tel"
            value={form.phone}
            onChange={onChange}
            className="field"
            placeholder={SITE.phoneDisplay}
          />
        </Field>
        <Field
          id="email"
          error={errors.email}
          label="Correo electrónico *"
          required
        >
          <input
            id="email"
            name="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-err" : undefined}
            type="email"
            value={form.email}
            onChange={onChange}
            className="field"
            placeholder="correo@empresa.com"
          />
        </Field>
      </div>

      <Field
        id="service"
        error={errors.service}
        label="Servicio requerido *"
        required
        className="mb-5"
      >
        <select
          id="service"
          name="service"
          aria-invalid={!!errors.service}
          aria-describedby={errors.service ? "service-err" : undefined}
          value={form.service}
          onChange={onChange}
          className="field"
        >
          <option value="">Selecciona un servicio</option>
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field
        id="message"
        label="Mensaje / Descripción del requerimiento"
        className="mb-6"
      >
        <textarea
          id="message"
          name="message"
          rows={4}
          value={form.message}
          onChange={onChange}
          className="field resize-y"
          placeholder="Cuéntanos qué necesitas"
        />
      </Field>

      <button type="submit" className="btn-gold w-full py-4 text-base">
        <WhatsAppIcon className="h-[18px] w-[18px]" />
        Revisar solicitud para WhatsApp
      </button>

      {ready && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-gold/30 bg-navy-deep/60 p-4 text-sm text-white"
        >
          <p>
            Tu solicitud aún no se ha enviado. Revisa el borrador y continúa en
            WhatsApp para enviarla.
          </p>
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
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-white"
      >
        {label}
        {required ? <span className="sr-only"> (obligatorio)</span> : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-err`}
          className="mt-1.5 text-sm font-semibold text-[#ffb4a8]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
