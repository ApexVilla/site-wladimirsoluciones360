import { ClipboardList } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useQuote } from "@/lib/quote";
import { waLink } from "@/lib/site";

export function WhatsAppFloat() {
  const { count, setOpen, open } = useQuote();
  return (
    <div
      className="on-dark fixed right-4 z-40 flex flex-col items-end gap-3"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))", right: "max(1rem, env(safe-area-inset-right))" }}
    >
      {count > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/60 bg-ink px-4 font-semibold text-gold-light shadow-lift hover:bg-navy"
        >
          <ClipboardList size={18} aria-hidden />
          Mi cotización ({count})
        </button>
      )}
      <a
        href={waLink("Hola, me gustaría solicitar información sobre sus servicios.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-navy text-gold shadow-[0_12px_32px_-8px_rgba(11,31,58,0.65)] transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-navy-light hover:text-gold-light"
        aria-label="Contactar por WhatsApp"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
