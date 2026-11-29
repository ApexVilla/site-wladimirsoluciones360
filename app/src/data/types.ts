/**
 * Contrato de datos del catálogo enriquecido.
 *
 * Los archivos `generated/catalogo.json` y `generated/resumen.json` los escribe
 * `scripts/enriquecer_catalogo.py` a partir de `catalogo.ts` y
 * `catalogo-supricom.ts` (fuentes limpias, sin precios). Nunca editarlos a mano.
 * Todo lo derivado (marca, título, specs, tipo) sale del texto de la lista del
 * proveedor: si el texto no lo dice, el campo queda vacío.
 */

export type Linea = "energia" | "fibra" | "tecnologia";

/** Familia visual: decide la ilustración isométrica del producto. */
export type Family =
  | "ups"
  | "ebm"
  | "pdu"
  | "carrete"
  | "patchcord"
  | "conector"
  | "caja"
  | "herramienta"
  | "monitor"
  | "portatil"
  | "tablet"
  | "teclado"
  | "mouse"
  | "audio"
  | "camara"
  | "almacenamiento"
  | "memoria"
  | "impresora"
  | "tinta"
  | "red"
  | "mochila"
  | "componente";

export type Spec = {
  /** Clave estable para facetas, p. ej. "pantalla", "potencia", "fibras". */
  key: string;
  /** Rótulo en español para mostrar, p. ej. "Pantalla". */
  label: string;
  /** Valor normalizado para mostrar, p. ej. `27"`, "1.500 VA", "SC/APC". */
  value: string;
};

export type Product = {
  /** Slug único y estable (sku normalizado + sufijo si el SKU se repite). Se usa en la URL /catalogo/:id. */
  id: string;
  sku: string;
  /** Marca corregida. "" cuando el texto no trae marca. */
  brand: string;
  /** Nombre limpio corto para la tarjeta (tipo + modelo, sin repetir la marca). */
  title: string;
  /** Nombre limpio completo (title case inteligente). */
  fullName: string;
  linea: Linea;
  /** Slug del tipo de producto, p. ej. "monitores", "ups", "patch-cord". */
  tipo: string;
  /** Rótulo del tipo, p. ej. "Monitores", "UPS", "Patch cord". */
  tipoLabel: string;
  family: Family;
  /** Todas las especificaciones extraídas, en orden de prioridad del tipo. */
  specs: Spec[];
  /** 0–4 valores cortos para los chips de la tarjeta (subconjunto de specs). */
  chips: string[];
  /** Color si el texto lo dice ("Negro", "Blanco"…). */
  color?: string;
  /** Texto original de la lista del proveedor (transparencia: se muestra en el detalle). */
  source: string;
  /** true cuando alguna parte (marca, SKU duplicado, typo) pide revisión humana. */
  review?: boolean;
};

export type TipoResumen = { slug: string; label: string; count: number; family: Family };

export type LineaResumen = {
  id: Linea;
  label: string;
  count: number;
  tipos: TipoResumen[];
};

export type Resumen = {
  total: number;
  lineas: LineaResumen[];
  marcas: { name: string; count: number }[];
  /** 8 productos por línea para la vitrina de la home (los de specs más completas). */
  destacados: Record<Linea, Product[]>;
};
