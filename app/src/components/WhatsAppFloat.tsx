import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { waLink } from "@/lib/site";

export function WhatsAppFloat() {
  return (
    <a
      href={waLink("Hola, me gustaría solicitar información sobre sus servicios.")}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-navy text-gold shadow-[0_12px_32px_-8px_rgba(11,31,58,0.65)] transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-navy-light hover:text-gold-light hover:shadow-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      aria-label="Contactar por WhatsApp"
    >
      <span className="absolute inset-0 rounded-full bg-gold/10 opacity-0 transition group-hover:opacity-100" aria-hidden />
      <WhatsAppIcon className="relative z-10 h-7 w-7" />
    </a>
  );
}
