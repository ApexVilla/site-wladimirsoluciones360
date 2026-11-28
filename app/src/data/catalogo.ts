/** Catálogo sem precios — Eaton/FO + SUPRICOM Nov 2026 */
import { catalogoSupricom } from "./catalogo-supricom";

export type CatalogItem = {
  sku: string;
  name: string;
  brand: string;
  category: "energia" | "fibra" | "tecnologia";
  subcategory: string;
  description: string;
};

export const CATALOG_CATEGORIES = [
  { id: "energia", label: "Energía — UPS y PDU" },
  { id: "fibra", label: "Fibra Óptica" },
  { id: "tecnologia", label: "Tecnología / Computación" },
] as const;

const catalogoBase: CatalogItem[] = [
  // UPS Eaton 9PX
  { sku: "9PX1500RT", name: "UPS 9PX 1500VA", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS online doble conversión rack/torre; entrada 5-15P; (8) 5-15R 120 V; VRLA; hasta 4 EBM; 2U; bypass interno." },
  { sku: "9PX2000RT", name: "UPS 9PX 2000VA", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS online doble conversión rack/torre; entrada 5-20P; (6) 5-20R + (1) L5-20R 120 V; VRLA; hasta 4 EBM; 2U." },
  { sku: "9PX3000RT", name: "UPS 9PX 3000VA", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS online doble conversión rack/torre; entrada L5-30P; (6) 5-20R + (1) L5-30R 120 V; VRLA; hasta 4 EBM; 2U." },
  { sku: "9PX3000GRT", name: "UPS 9PX 3000VA 208V", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS online doble conversión rack/torre; entrada L6-20P; (8) C13 + (2) C19 208 V; VRLA; hasta 4 EBM; 2U." },
  { sku: "9PX6KG2", name: "UPS 9PX Gen2 6kVA", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS online doble conversión rack/torre; Hardwired/L6-30P; salidas Hardwired/(2) L6-30R/(2) L6-20R 208 V; hasta 12 EBM; 3U." },
  { sku: "9PX11KG2", name: "UPS 9PX Gen2 11kVA", brand: "Eaton", category: "energia", subcategory: "UPS Online Double-Conversion (9PX)", description: "UPS 9PX Gen2 11000VA/11000W rack/torre; online doble conversión; Hardwired 208 V; hasta 12 EBM; 4U." },
  // EBM
  { sku: "9PXEBM180RTG2", name: "EBM 180V Gen2", brand: "Eaton", category: "energia", subcategory: "Bancos de Baterías (EBM)", description: "Banco EBM externo 180 V para 9PX6KG2; VRLA hot-swap; 3U." },
  { sku: "9PXEBM240RTG2", name: "EBM 240V Gen2", brand: "Eaton", category: "energia", subcategory: "Bancos de Baterías (EBM)", description: "Banco EBM externo 240 V 9PX Gen2; VRLA hot-swap; 3U; compatible con 9PX11KG2." },
  // Accesorios UPS
  { sku: "9PXPPDM2G2", name: "Bypass de Mantenimiento Gen2", brand: "Eaton", category: "energia", subcategory: "Accesorios UPS (Bypass / Transformador)", description: "Módulo de Bypass de Mantenimiento 9PX Gen2; Hardwired; 3U." },
  { sku: "9PXTFMR11G2", name: "Transformador 120V Gen2", brand: "Eaton", category: "energia", subcategory: "Accesorios UPS (Bypass / Transformador)", description: "Transformador reductor de aislamiento 120 V 9PX Gen2; (8) 5-20R + (2) L14-30R; 3U." },
  // PDU ATS
  { sku: "PDUMH30HVAT", name: "PDU ATS 30A 208-240V", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — ATS", description: "PDU ATS monofásico 30A 208-240V horizontal 2U; 2× L6-30P; 19 tomas (16 C13, 2 C19, 1 L6-30R)." },
  { sku: "PDUMH15AT", name: "PDU ATS 15A 120V", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — ATS", description: "PDU ATS monofásico 15A 120V horizontal 1U; 2× 5-15P; (8) 5-15R." },
  { sku: "PDUMH20AT", name: "PDU ATS 20A 120V", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — ATS", description: "PDU ATS monofásico 20A 120V horizontal 1U; 2× L5-20/5-20P; (16) 5-20R." },
  { sku: "PDUMH15HVAT", name: "PDU ATS 15A 208-240V", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — ATS", description: "PDU ATS monofásico 15A 208-240V horizontal 1U; 2× C14; (10) C13; conmutación ~5 ms." },
  // PDU metered
  { sku: "PDUMNV30HV2LX", name: "PDU Monitorable 30A Vertical", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Monitorables", description: "PDU monitoreable 30A 208-240V vertical 0U; L6-30P; 42 tomas (36 C13, 6 C19); interfaz LX." },
  // PDU básicas
  { sku: "PDUV15", name: "PDU Básica 15A Vertical", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica 15A 120V vertical 0U; 5-15P; (14) 5-15R." },
  { sku: "PDUV20", name: "PDU Básica 20A Vertical", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica 20A 120V vertical 0U; L5-20P (adapter 5-20P); (14) 5-15/20R." },
  { sku: "PDU1215", name: "PDU Básica 15A Horizontal", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica 15A 120V horizontal 1U; 5-15P; (13) 5-15R." },
  { sku: "PDU1220", name: "PDU Básica 20A Horizontal", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica 20A 120V horizontal 1U; 5-20P; (13) 5-15/20R." },
  { sku: "PDU1230", name: "PDU Básica 30A Horizontal", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica horizontal 1U; L6-30P; (16) C13 + (4) C19; 200-240 V." },
  { sku: "PDU3V6L2130", name: "PDU Básica Trifásica 30A", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "PDU — Básicas", description: "PDU básica trifásica 30A 208/120V vertical 0U; L21-30P; 48 tomas (36 C13, 6 C19, 6 5-15/20R)." },
  // Network
  { sku: "NETWORK-M3", name: "Tarjeta de Red Mini-Slot-3", brand: "Eaton", category: "energia", subcategory: "Accesorios de Red / Gestión", description: "Tarjeta de red Gigabit Mini-Slot-3 para SAI monofásico; USB." },
  { sku: "WEBCARDLXE", name: "Tarjeta de Gestión LX", brand: "Eaton / Tripp Lite", category: "energia", subcategory: "Accesorios de Red / Gestión", description: "Tarjeta de administración de red UPS Interfaz LX; RJ45 / Micro-USB / USB-A." },

  // FO — Drop
  { sku: "STC-FO-DC1F01KM1BWD", name: "Cable Drop 1FO", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 1FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM." },
  { sku: "STC-FO-DC2F01KM1BWD", name: "Cable Drop 2FO", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 2FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM." },
  { sku: "STC-FO-DC1F01KM1BEP", name: "Cable Drop 1FO Easy Pull", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 1FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM, easy pull." },
  { sku: "STC-FO-DC2F01KM1BEP", name: "Cable Drop 2FO Easy Pull", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 2FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM, easy pull." },
  { sku: "STC-FO-DC2F01KM1WWD", name: "Cable Drop 2FO Blanco", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 2FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM, Blanco." },
  { sku: "STC-FO-DC4F01KM1BWD", name: "Cable Drop 4FO", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 4FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM." },
  { sku: "STC-FO-DC6F01KM1BWD", name: "Cable Drop 6FO", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 6FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM." },
  { sku: "STC-FO-DC8F01KM1BWD", name: "Cable Drop 8FO", brand: "STC", category: "fibra", subcategory: "Cabos Drop", description: "Cable Drop 8FO, 2FRP, G657A2, mensajero acero, LSHZ, 1KM." },
  // Aerial
  { sku: "STC-FO-ASU12FM1S84K", name: "Cable ASU 12FO", brand: "STC", category: "fibra", subcategory: "Cabos Aéreos (ASU / ADSS / Plano)", description: "Cable ASU 12FO, G652D, span 80 m, 4KMS." },
  { sku: "STC-FO-ASU24FM1S84K", name: "Cable ASU 24FO", brand: "STC", category: "fibra", subcategory: "Cabos Aéreos (ASU / ADSS / Plano)", description: "Cable ASU 24FO, G652D, span 80 m, 4KMS." },
  { sku: "STC-FO-ADSS48FM1S84K", name: "Cable ADSS 48FO", brand: "STC", category: "fibra", subcategory: "Cabos Aéreos (ASU / ADSS / Plano)", description: "Cable ADSS 48FO, G652D, span 80 m, 4KMS." },
  { sku: "STC-FO-GYFXBY6FM12K", name: "Cable Plano GYFXBY 6FO", brand: "STC", category: "fibra", subcategory: "Cabos Aéreos (ASU / ADSS / Plano)", description: "Cable plano GYFXBY 6FO, G652D, span 80 m, 2KMS." },
  { sku: "STC-FO-GYFXBY8FM12K", name: "Cable Plano GYFXBY 8FO", brand: "STC", category: "fibra", subcategory: "Cabos Aéreos (ASU / ADSS / Plano)", description: "Cable plano GYFXBY 8FO, G652D, span 80 m, 2KMS." },
  // Connectors
  { sku: "STC-FO-FCSAPCM1B10", name: "Conector Rápido SC/APC", brand: "STC", category: "fibra", subcategory: "Conectores y Adaptadores", description: "Conector rápido baja pérdida tipo caimán SC/APC; blister 10 u." },
  { sku: "STC-FO-FCSUPCM1B10", name: "Conector Rápido SC/UPC", brand: "STC", category: "fibra", subcategory: "Conectores y Adaptadores", description: "Conector rápido baja pérdida tipo caimán SC/UPC; blister 10 u." },
  { sku: "STC-FO-ADOBCS", name: "Adaptador SC/APC Simplex", brand: "STC", category: "fibra", subcategory: "Conectores y Adaptadores", description: "Adaptadores SC/APC Simplex." },
  // Patch cords
  { sku: "STC-FO-PCSASASM115W", name: "Patch Cord SC/APC–SC/APC 1.5M Blanco", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/APC, G657A2, LSZH, Simplex, 1.5M, 2.0mm, blanco." },
  { sku: "STC-FO-PCSASUSM115W", name: "Patch Cord SC/APC–SC/UPC 1.5M Blanco", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/UPC, G657A2, LSZH, Simplex, 1.5M, 2.0mm, blanco." },
  { sku: "STC-FO-PCSASASM115Y", name: "Patch Cord SC/APC–SC/APC 1.5M Amarillo", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/APC, G657A2, LSZH, Simplex, 1.5M, 3.0mm, amarillo." },
  { sku: "STC-FO-PCSASASM130Y", name: "Patch Cord SC/APC–SC/APC 3M Amarillo", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/APC, G657A2, LSZH, Simplex, 3M, 3.0mm, amarillo." },
  { sku: "STC-FO-PCSASASM120W", name: "Patch Cord SC/APC–SC/APC 2M Blanco", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/APC, G657A2, LSZH, Simplex, 2M, 2.0mm, blanco." },
  { sku: "STC-FO-PCSASASM130W", name: "Patch Cord SC/APC–SC/APC 3M Blanco", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "SC/APC–SC/APC, G657A2, LSZH, Simplex, 3M, 2.0mm, blanco." },
  { sku: "STC-FO-PCLUSUSM110Y", name: "Patch Cord LC/UPC–SC/UPC 1M", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "LC/UPC–SC/UPC, G657A2, LSZH, Simplex, 1M." },
  { sku: "STC-FO-PCLUSASM110Y", name: "Patch Cord LC/UPC–SC/APC 1M", brand: "STC", category: "fibra", subcategory: "Patch Cords", description: "LC/UPC–SC/APC, G657A2, LSZH, Simplex, 1M." },
  // Pigtails
  { sku: "STC-FO-PTSAM110", name: "PigTail SC/APC 1M", brand: "STC", category: "fibra", subcategory: "Pigtails", description: "PigTail SC/APC Simplex 1.0M / 0,9 mm." },
  { sku: "STC-FO-PTSUM110", name: "PigTail SC/UPC 1M", brand: "STC", category: "fibra", subcategory: "Pigtails", description: "PigTail SC/UPC Simplex 1.0M / 0,9 mm." },
  // Splitters
  { sku: "STC-FO-SP12SAPC", name: "Splitter 1×2 PLC SC/APC", brand: "STC", category: "fibra", subcategory: "Splitters PLC", description: "Splitter óptico 1×2 PLC SC/APC." },
  { sku: "STC-FO-SP12SUPC", name: "Splitter 1×2 PLC SC/UPC", brand: "STC", category: "fibra", subcategory: "Splitters PLC", description: "Splitter óptico 1×2 PLC SC/UPC." },
  { sku: "STC-FO-SP12M1NC", name: "Splitter 1×2 PLC sin conector", brand: "STC", category: "fibra", subcategory: "Splitters PLC", description: "Splitter óptico 1×2 PLC, 1M, sin conector." },
  { sku: "STC-FO-SP14M1NC", name: "Splitter 1×4 PLC sin conector", brand: "STC", category: "fibra", subcategory: "Splitters PLC", description: "Splitter óptico 1×4 PLC, 1M, sin conector." },
  { sku: "STC-FO-SP18M1NC", name: "Splitter 1×8 PLC sin conector", brand: "STC", category: "fibra", subcategory: "Splitters PLC", description: "Splitter óptico 1×8 PLC, 1M, sin conector." },
  // ODF
  { sku: "STC-FO-ODF48APCM1", name: "ODF 48 puertos SC/APC", brand: "STC", category: "fibra", subcategory: "ODF / Paneles", description: "ODF 19\" 2U, acople frontal, 48 puertos SC/APC." },
  { sku: "STC-FO-ODF24APCM1", name: "ODF 24 puertos SC/APC", brand: "STC", category: "fibra", subcategory: "ODF / Paneles", description: "ODF 19\" 1U, acople frontal, 24 puertos SC/APC." },
  { sku: "STC-FO-ODF12APCM1", name: "ODF 12 puertos SC/APC", brand: "STC", category: "fibra", subcategory: "ODF / Paneles", description: "ODF 19\" 1U, acople frontal, 12 puertos SC/APC." },
  // OTB
  { sku: "STC-FO-OTBLM11608SA", name: "OTB 16 puertos + splitter 1×8", brand: "STC", category: "fibra", subcategory: "Cajas de Terminación (OTB)", description: "Caja de terminación óptica 16 puertos con splitter 1×8 APC." },
  { sku: "STC-FO-OTBLM11616SA", name: "OTB 16 puertos + splitter 1×16", brand: "STC", category: "fibra", subcategory: "Cajas de Terminación (OTB)", description: "Caja de terminación óptica 16 puertos con splitter 1×16 APC." },
  // Splice
  { sku: "STC-FO-VSC96F", name: "Caja de Empalme 96FO", brand: "STC", category: "fibra", subcategory: "Cajas de Empalme", description: "Caja de empalme vertical tipo manga hasta 96FO." },
  { sku: "STC-FO-VSC144F", name: "Caja de Empalme 144FO", brand: "STC", category: "fibra", subcategory: "Cajas de Empalme", description: "Caja de empalme vertical tipo manga hasta 144FO." },
  { sku: "STC-FO-VSC72F", name: "Caja de Empalme 72FO", brand: "STC", category: "fibra", subcategory: "Cajas de Empalme", description: "Caja de empalme vertical tipo manga hasta 72FO." },
  { sku: "STC-FO-VSC48F", name: "Caja de Empalme 48FO", brand: "STC", category: "fibra", subcategory: "Cajas de Empalme", description: "Caja de empalme vertical tipo manga hasta 48FO." },
  { sku: "STC-FO-DB1SAM1", name: "Caja de Empalme Exterior 1FO", brand: "STC", category: "fibra", subcategory: "Cajas de Empalme", description: "Caja de empalme exterior para 1FO." },
  // Rosettes
  { sku: "STC-FO-FPL1SA", name: "Roseta 1× SC/APC", brand: "STC", category: "fibra", subcategory: "Rosetas", description: "Roseta cargada con 1 SC/APC, ABS blanco." },
  { sku: "STC-FO-FPL4SA", name: "Roseta 4× SC/APC", brand: "STC", category: "fibra", subcategory: "Rosetas", description: "Roseta cargada con 4 SC/APC, ABS blanco." },
  // Tension
  { sku: "STC-FO-TP708065", name: "Preformado 7–8 mm", brand: "STC", category: "fibra", subcategory: "Preformados de Tensión", description: "Preformado de tensión 7–8 mm × 650 mm." },
  { sku: "STC-FO-TP869670", name: "Preformado 8.6–9.6 mm", brand: "STC", category: "fibra", subcategory: "Preformados de Tensión", description: "Preformado de tensión 8.6–9.6 mm × 700 mm." },
  { sku: "STC-FO-TP9610680", name: "Preformado 9.6–10.6 mm", brand: "STC", category: "fibra", subcategory: "Preformados de Tensión", description: "Preformado de tensión 9.6–10.6 mm × 800 mm." },
  { sku: "STC-FO-TP10611680", name: "Preformado 10.6–11.6 mm", brand: "STC", category: "fibra", subcategory: "Preformados de Tensión", description: "Preformado de tensión 10.6–11.6 mm × 800 mm." },
  // Tools
  { sku: "STC-FO-ST3043430M", name: "Fleje Acero Inoxidable", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Fleje acero inoxidable C304 3/4 × 0.7 mm, 30.5 m." },
  { sku: "STC-FO-STOOLM1", name: "Herramienta para Flejes", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Herramienta para tensar y cortar flejes de acero inoxidable." },
  { sku: "STC-FO-DCCLPLM1", name: "Tensor Metálico Drop (centro plástico)", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Tensor metálico para cable drop con centro plástico." },
  { sku: "STC-FO-DCCLPPLM1", name: "Tensor Plástico Drop", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Tensor 100% plástico para cable drop." },
  { sku: "STC-FO-DCCLMTM1", name: "Tensor Metálico Drop", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Tensor metálico para cable drop." },
  { sku: "STC-FO-TKM1", name: "Kit de Herramientas FTTH", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Kit de herramientas FTTH." },
  { sku: "STC-FO-SPTM1", name: "Tubo Protector de Fusión", brand: "STC", category: "fibra", subcategory: "Herramientas e Instalación", description: "Tubo protector transparente para fusiones de fibra." },
];

export const catalogo: CatalogItem[] = [...catalogoBase, ...catalogoSupricom];

export function groupBySubcategory(items: CatalogItem[]) {
  const map = new Map<string, CatalogItem[]>();
  for (const item of items) {
    const list = map.get(item.subcategory) ?? [];
    list.push(item);
    map.set(item.subcategory, list);
  }
  return map;
}
