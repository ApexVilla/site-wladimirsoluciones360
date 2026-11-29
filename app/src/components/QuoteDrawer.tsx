import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Minus, Plus, Trash2, X } from "lucide-react";
import { buildQuoteMessage, useQuote, WA_TEXT_LIMIT } from "@/lib/quote";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

/**
 * Panel de cotización. Usa <dialog> modal nativo: foco atrapado, Esc cierra,
 * el foco vuelve al botón que lo abrió y el fondo queda inerte.
 */
export function QuoteDrawer() {
  const { open, setOpen, lines, count, setQty, remove, clear } = useQuote();
  const dlg = useRef<HTMLDialogElement>(null);
  const [contact, setContact] = useState({ nombre: "", empresa: "", ciudad: "", notas: "" });
  const [confirmClear, setConfirmClear] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) {
      document.body.style.overflow = "";
      setConfirmClear(false);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const text = useMemo(() => buildQuoteMessage(lines, contact), [lines, contact]);
  const tooLong = text.length > WA_TEXT_LIMIT;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* sin portapapeles */
    }
  };

  return (
    <dialog
      ref={dlg}
      aria-labelledby="quote-title"
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/70 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <div className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-2xl bg-white text-navy shadow-lift animate-fade-up md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[460px] md:rounded-none">
          <header className="flex items-start justify-between gap-3 border-b border-navy/10 px-5 py-4">
            <div>
              <h2 id="quote-title" className="font-display text-3xl font-extrabold uppercase leading-none">
                Mi cotización
              </h2>
              <p className="mt-1 text-sm text-body">
                {count === 0 ? "Aún no has agregado productos." : `${count} ${count === 1 ? "unidad" : "unidades"} · ${lines.length} ${lines.length === 1 ? "producto" : "productos"}`}
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar cotización" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-paper">
              <X size={22} aria-hidden />
            </button>
          </header>

          {lines.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-body">Agrega productos desde el catálogo y envía la lista completa en un solo mensaje.</p>
              <Link to="/catalogo" onClick={() => setOpen(false)} className="btn-navy mt-5">
                Ir al catálogo
              </Link>
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <ul className="divide-y divide-navy/10">
                {lines.map((l) => {
                  const name = [l.brand, l.title].filter(Boolean).join(" ");
                  return (
                    <li key={l.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-snug">{name}</p>
                        <p className="font-mono text-xs text-body">SKU {l.sku}</p>
                      </div>
                      <div role="group" aria-label={`Cantidad: ${name}`} className="flex items-center rounded-xl border border-navy/20">
                        <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Quitar una unidad: ${name}`} className="flex h-11 w-11 items-center justify-center rounded-l-xl hover:bg-paper">
                          <Minus size={16} aria-hidden />
                        </button>
                        <output aria-live="polite" className="min-w-8 text-center text-sm font-semibold">
                          {l.qty}
                        </output>
                        <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Agregar una unidad: ${name}`} className="flex h-11 w-11 items-center justify-center rounded-r-xl hover:bg-paper">
                          <Plus size={16} aria-hidden />
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(l.id)} aria-label={`Eliminar de la cotización: ${name}`} className="flex h-11 w-11 items-center justify-center rounded-xl text-body hover:bg-paper hover:text-navy">
                        <Trash2 size={17} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <fieldset className="mt-4 grid grid-cols-2 gap-3">
                <legend className="mb-2 text-sm font-semibold">Datos para tu cotización (opcionales)</legend>
                {(
                  [
                    ["nombre", "Nombre", "name"],
                    ["empresa", "Empresa", "organization"],
                    ["ciudad", "Ciudad", "address-level2"],
                  ] as const
                ).map(([k, label, ac]) => (
                  <div key={k} className={k === "ciudad" ? "col-span-2" : ""}>
                    <label htmlFor={`q-${k}`} className="mb-1 block text-sm font-semibold text-body">
                      {label}
                    </label>
                    <input id={`q-${k}`} className="field-light !py-2.5" autoComplete={ac} value={contact[k]} onChange={(e) => setContact((c) => ({ ...c, [k]: e.target.value }))} />
                  </div>
                ))}
                <div className="col-span-2">
                  <label htmlFor="q-notas" className="mb-1 block text-sm font-semibold text-body">
                    Notas
                  </label>
                  <textarea id="q-notas" rows={2} className="field-light !py-2.5" value={contact.notas} onChange={(e) => setContact((c) => ({ ...c, notas: e.target.value }))} />
                </div>
              </fieldset>

              <details className="mt-4 rounded-xl border border-navy/15 bg-paper p-3">
                <summary className="cursor-pointer text-sm font-semibold">Vista previa del mensaje</summary>
                <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs text-body">{text}</pre>
              </details>
              {tooLong && (
                <p role="alert" className="mt-3 rounded-xl border border-gold-t/40 bg-gold/10 p-3 text-sm">
                  La lista es larga ({text.length} caracteres) y WhatsApp podría cortar el mensaje. Usa «Copiar lista» y pégala en el chat, o envía por partes.
                </p>
              )}
            </div>
          )}

          {lines.length > 0 && (
            <footer className="border-t border-navy/10 bg-white px-5 py-4">
              <p className="mb-3 text-sm text-body">Sin precios publicados. Te respondemos por WhatsApp con disponibilidad y precio.</p>
              <a href={waLink(text)} target="_blank" rel="noopener noreferrer" className="btn-gold w-full min-h-[48px]">
                <WhatsAppIcon className="h-5 w-5" /> Enviar cotización por WhatsApp
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={copy} className="btn-ghost flex-1 !px-3 text-sm">
                  {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />} {copied ? "Copiado" : "Copiar lista"}
                </button>
                {confirmClear ? (
                  <div role="group" aria-label="Confirmar vaciado" className="flex flex-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clear();
                        setConfirmClear(false);
                      }}
                      className="btn-navy flex-1 !px-3 text-sm"
                    >
                      Sí, vaciar
                    </button>
                    <button type="button" onClick={() => setConfirmClear(false)} className="btn-ghost !px-3 text-sm">
                      No
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmClear(true)} className="btn-ghost flex-1 !px-3 text-sm">
                    <Trash2 size={15} aria-hidden /> Vaciar lista
                  </button>
                )}
              </div>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? "Lista copiada al portapapeles" : confirmClear ? "¿Vaciar la lista? Confirma o cancela." : ""}
              </span>
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
