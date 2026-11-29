/**
 * Lista de cotización (carrito sin precios).
 * Guarda solo id/sku/título/marca/cantidad en localStorage (ningún dato personal).
 * Se envía en UN solo mensaje de WhatsApp con waLink().
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/types";

const STORAGE_KEY = "wc360-cotizacion-v1";
/** Límite práctico de texto en un enlace wa.me antes de que algunos teléfonos lo corten. */
export const WA_TEXT_LIMIT = 1500;

export type QuoteLine = {
  id: string;
  sku: string;
  title: string;
  brand: string;
  qty: number;
};

type QuoteContextValue = {
  lines: QuoteLine[];
  /** Suma de cantidades. */
  count: number;
  has: (id: string) => boolean;
  qtyOf: (id: string) => number;
  add: (p: Pick<Product, "id" | "sku" | "title" | "brand">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Panel lateral de la cotización. */
  open: boolean;
  setOpen: (v: boolean) => void;
  /** Se incrementa en cada add() para animar el contador (pop). */
  bump: number;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

function read(): QuoteLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((l) => l && typeof l.id === "string" && typeof l.sku === "string")
      .map((l) => ({
        id: String(l.id),
        sku: String(l.sku),
        title: String(l.title ?? ""),
        brand: String(l.brand ?? ""),
        qty: Math.max(1, Math.min(999, Number(l.qty) || 1)),
      }));
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<QuoteLine[]>(() => (typeof window === "undefined" ? [] : read()));
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* modo privado / cuota llena: la lista vive solo en memoria */
    }
  }, [lines]);

  // Sincroniza entre pestañas.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback<QuoteContextValue["add"]>((p, qty = 1) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => l.id === p.id);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: Math.min(999, next[i].qty + qty) };
        return next;
      }
      return [...prev, { id: p.id, sku: p.sku, title: p.title, brand: p.brand, qty }];
    });
    setBump((b) => b + 1);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(999, qty) } : l)),
    );
  }, []);

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<QuoteContextValue>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      has: (id) => lines.some((l) => l.id === id),
      qtyOf: (id) => lines.find((l) => l.id === id)?.qty ?? 0,
      add,
      setQty,
      remove,
      clear,
      open,
      setOpen,
      bump,
    }),
    [lines, add, setQty, remove, clear, open, bump],
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote debe usarse dentro de <QuoteProvider>");
  return ctx;
}

export type QuoteContact = { nombre?: string; empresa?: string; ciudad?: string; notas?: string };

/** Mensaje único para WhatsApp. Sin precios; solo lo que el cliente pidió. */
export function buildQuoteMessage(lines: QuoteLine[], contact: QuoteContact = {}) {
  const rows = lines.map((l, i) => {
    const name = [l.brand, l.title].filter(Boolean).join(" ");
    return `${i + 1}) ${name} — SKU ${l.sku} — x${l.qty}`;
  });
  const extra = [
    contact.nombre?.trim() && `Nombre: ${contact.nombre.trim()}`,
    contact.empresa?.trim() && `Empresa: ${contact.empresa.trim()}`,
    contact.ciudad?.trim() && `Ciudad: ${contact.ciudad.trim()}`,
    contact.notas?.trim() && `Notas: ${contact.notas.trim()}`,
  ].filter(Boolean);
  return ["Hola, quisiera cotizar:", ...rows, ...(extra.length ? ["", ...extra] : [])].join("\n");
}
