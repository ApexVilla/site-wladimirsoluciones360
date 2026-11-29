import type { Linea } from "@/data/types";

/**
 * Identidad por línea. `accent` es para usar SOBRE FONDO OSCURO (ink/navy);
 * `text` es la variante con contraste AA para texto sobre blanco/paper.
 */
export const LINEAS: Record<
  Linea,
  { id: Linea; label: string; kicker: string; blurb: string; accent: string; text: string; tw: { accent: string; text: string; bg: string; ring: string } }
> = {
  energia: {
    id: "energia",
    label: "Energía",
    kicker: "Línea 01",
    blurb: "UPS Eaton 9PX, bancos de baterías, PDU y gestión",
    accent: "#E0BD4F",
    text: "#7A5F0A",
    tw: { accent: "text-gold-light", text: "text-gold-t", bg: "bg-gold", ring: "ring-gold" },
  },
  fibra: {
    id: "fibra",
    label: "Fibra óptica",
    kicker: "Línea 02",
    blurb: "Cables drop y aéreos, patch cords, ODF, cajas y herramientas STC",
    accent: "#3CD6E8",
    text: "#0A6577",
    tw: { accent: "text-cyan", text: "text-cyan-t", bg: "bg-cyan", ring: "ring-cyan" },
  },
  tecnologia: {
    id: "tecnologia",
    label: "Tecnología",
    kicker: "Línea 03",
    blurb: "Monitores, laptops, periféricos, impresión, redes y almacenamiento",
    accent: "#4ADE9A",
    text: "#0B6B43",
    tw: { accent: "text-led", text: "text-led-t", bg: "bg-led", ring: "ring-led" },
  },
};

export const LINEA_ORDER: Linea[] = ["energia", "fibra", "tecnologia"];

export function isLinea(v: string | null | undefined): v is Linea {
  return v === "energia" || v === "fibra" || v === "tecnologia";
}
