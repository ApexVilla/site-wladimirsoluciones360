#!/usr/bin/env python3
"""Genera el catálogo enriquecido del sitio a partir de las fuentes limpias (sin precios).

Uso (desde app/):  python3 -I scripts/enriquecer_catalogo.py

Lee SOLO src/data/catalogo.ts y src/data/catalogo-supricom.ts. Nunca lee planillas ni
supricom-raw.json (contienen precios). Escribe:
  src/data/generated/catalogo.json   array de Product (contrato en src/data/types.ts)
  src/data/generated/resumen.json    Resumen (conteos, marcas, destacados)

Todo lo derivado (marca, título, tipo, specs, chips) sale únicamente del texto de la lista:
si el texto no lo dice, el campo queda vacío. Al terminar valida que ningún campo tenga
patrón de precio y aborta con error si encuentra alguno.
"""
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
SRC = APP / "src" / "data"
OUT = SRC / "generated"

# --------------------------------------------------------------------------------------
# 1. Lectura de las fuentes .ts (tokenizador de strings TS: comillas simples y dobles)
# --------------------------------------------------------------------------------------
STR = r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\''
KV = re.compile(r"\b(sku|name|brand|category|subcategory|description)\s*:\s*(" + STR + ")")
ESC = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}


def unquote(tok):
    body = tok[1:-1]

    def rep(m):
        g = m.group(1)
        if g[0] == "u" and len(g) == 5:
            return chr(int(g[1:], 16))
        if g[0] == "x" and len(g) == 3:
            return chr(int(g[1:], 16))
        return ESC.get(g, g)

    return re.sub(r"\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)", rep, body)


def parse_ts(path):
    text = path.read_text(encoding="utf8")
    out, cur = [], None
    for m in KV.finditer(text):
        k, v = m.group(1), unquote(m.group(2))
        if k == "sku":
            cur = {}
            out.append(cur)
        if cur is not None:
            cur[k] = v
    bad = [o for o in out if len(o) != 6]
    if bad:
        raise SystemExit(f"ERROR: {len(bad)} objetos incompletos en {path.name}: {bad[:2]}")
    return out


# --------------------------------------------------------------------------------------
# 2. Utilidades de texto
# --------------------------------------------------------------------------------------
def strip_acc(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


QUOTES = [("“", '"'), ("”", '"'), ("″", '"'), ("´´", '"'), ("''", '"'), ("¨", '"'), ("’", "'"), ("‘", "'")]


def norm(s):
    for a, b in QUOTES:
        s = s.replace(a, b)
    return strip_acc(s).upper()


def f1(rx, T, g=1, flags=0):
    m = re.search(rx, T, flags)
    return m.group(g) if m else None


def dec(s):
    """1.5 -> 1,5 (decimal con coma, como se lee en español)."""
    return s.replace(".", ",")


def miles(n):
    return f"{int(n):,}".replace(",", ".")


# --------------------------------------------------------------------------------------
# 3. Marcas
# --------------------------------------------------------------------------------------
BRANDS = {  # alias normalizado -> nombre canónico
    "HAVIT": "Havit", "LOGITECH": "Logitech", "HP": "HP", "KLIPXTREME": "Klip Xtreme", "KLIP XTREME": "Klip Xtreme",
    "TARGUS": "Targus", "XTECH": "Xtech", "EPSON": "Epson", "REDRAGON": "Redragon", "SAT": "SAT", "NEXXT": "Nexxt",
    "APC": "APC", "CANON": "Canon", "KINGSTON": "Kingston", "ASUS": "ASUS", "PRIMUS": "Primus", "AEROCOOL": "Aerocool",
    "SKULLCANDY": "Skullcandy", "HIKVISION": "Hikvision", "FORZA": "Forza", "MSI": "MSI", "ACER": "Acer",
    "BLUETTI": "Bluetti", "AMAZON": "Amazon", "AOC": "AOC", "XEROX": "Xerox", "DELL": "Dell", "ASROCK": "ASRock",
    "BROTHER": "Brother", "LINKSYS": "Linksys", "SMARTBITT": "SmartBitt", "TP-LINK": "TP-Link", "TP LINK": "TP-Link",
    "TPLINK": "TP-Link", "LENOVO": "Lenovo", "TOSHIBA": "Toshiba", "NINTENDO": "Nintendo", "SONY": "Sony",
    "PLAYSTATION": "Sony", "FORGE": "Forge", "EATON": "Eaton", "STC": "STC", "TRIPP LITE": "Tripp Lite",
    "EATON / TRIPP LITE": "Eaton / Tripp Lite",
}
# Palabras de producto o códigos de modelo que figuran como "marca" en la fuente: nunca son marca.
NOT_BRANDS = {
    "TINTA", "IMPRESORA", "CARTUCHO", "PRINTHEAD", "ROUTER", "SWITCH", "SSD", "MONITOR", "TONER", "BANDEJA", "PLACA",
    "CAJA", "FUENTE", "UPS", "CAMARA", "REGLETA", "ARCHER", "PREMIER", "ULTIMATE", "HD650", "UR350", "HM800", "EC600",
}
# Cómo se escribe la marca dentro del nombre (para quitarla del título).
BRAND_NAME_FORMS = {
    "Klip Xtreme": ["KLIPXTREME", "KLIP XTREME", "KLIP", "KX"], "TP-Link": ["TP-LINK", "TP LINK", "TPLINK"], "Sony": ["SONY"],
    "Eaton / Tripp Lite": ["EATON / TRIPP LITE"],
}
ALIAS_RX = re.compile(
    r"(?<![A-Z0-9])(" + "|".join(sorted((re.escape(a) for a in BRANDS), key=len, reverse=True)) + r")(?![A-Z0-9])"
)


def derive_brand(it):
    """-> (marca | '', motivo, review?)"""
    b = it["brand"]
    nb = norm(b).strip()
    if nb in BRANDS and nb != "PLAYSTATION":
        canon = BRANDS[nb]
        return canon, ("ok" if canon == b else "normalizada"), False
    txt = norm(it["name"])
    if nb == "PLAYSTATION":
        return "Sony", "derivada del nombre (SONY PLAYSTATION)", False
    for m in ALIAS_RX.finditer(txt):
        a = m.group(1)
        if a == "SAT":
            continue  # "SAT" suelto en un nombre ajeno no es marca
        return BRANDS[a], f'derivada del nombre (marca original "{b}")', False
    return "", f'sin marca en el texto (marca original "{b}")', True


# --------------------------------------------------------------------------------------
# 4. Taxonomía de tipos
# --------------------------------------------------------------------------------------
TIPOS = {  # slug: (rótulo, familia, singular para el título)
    "ups": ("UPS", "ups", "UPS"),
    "bancos-baterias": ("Bancos de baterías", "ebm", "Banco de baterías"),
    "accesorios-ups": ("Accesorios UPS", "ups", "Accesorio UPS"),
    "pdu": ("PDU y regletas", "pdu", "PDU"),
    "gestion-red-ups": ("Gestión y red UPS", "red", "Tarjeta de red"),
    "energia-portatil": ("Energía portátil y solar", "ebm", "Energía portátil"),
    "cables-drop": ("Cables drop", "carrete", "Cable drop"),
    "cables-aereos": ("Cables aéreos", "carrete", "Cable"),
    "patch-cords": ("Patch cords", "patchcord", "Patch cord"),
    "pigtails": ("Pigtails", "patchcord", "Pigtail"),
    "conectores": ("Conectores y adaptadores", "conector", "Conector"),
    "splitters": ("Splitters", "conector", "Splitter"),
    "odf-paneles": ("ODF y paneles", "caja", "ODF"),
    "cajas-rosetas": ("Cajas y rosetas", "caja", "Caja"),
    "herrajes-herramientas": ("Herrajes y herramientas", "herramienta", "Herraje"),
    "monitores": ("Monitores", "monitor", "Monitor"),
    "laptops": ("Laptops y tablets", "portatil", "Laptop"),
    "mini-pc-aio": ("Mini PC y All-in-One", "componente", "Mini PC"),
    "tablets": ("Tablets", "tablet", "Tablet"),
    "teclados": ("Teclados", "teclado", "Teclado"),
    "mouse": ("Mouse", "mouse", "Mouse"),
    "combos": ("Combos teclado y mouse", "teclado", "Combo teclado y mouse"),
    "mouse-pads": ("Mouse pads", "mouse", "Mouse pad"),
    "audifonos": ("Audífonos", "audio", "Audífonos"),
    "parlantes": ("Parlantes", "audio", "Parlante"),
    "microfonos": ("Micrófonos", "audio", "Micrófono"),
    "camaras": ("Cámaras y timbres", "camara", "Cámara"),
    "discos-ssd": ("Discos y SSD", "almacenamiento", "Disco"),
    "memorias-ram": ("Memorias RAM", "memoria", "Memoria RAM"),
    "pendrives": ("Pendrives y memorias", "almacenamiento", "Pendrive"),
    "impresoras": ("Impresoras", "impresora", "Impresora"),
    "tintas-toner": ("Tintas y tóner", "tinta", "Tinta"),
    "papel-rollos": ("Papel y rollos", "tinta", "Papel"),
    "redes": ("Redes", "red", "Equipo de red"),
    "bolsos-mochilas": ("Bolsos y mochilas", "mochila", "Mochila"),
    "gaming": ("Gaming", "componente", "Gaming"),
    "componentes-pc": ("Componentes de PC", "componente", "Componente"),
    "cargadores": ("Cargadores y power banks", "ebm", "Cargador"),
    "punto-venta": ("Punto de venta", "impresora", "Punto de venta"),
    "cables-adaptadores": ("Hubs, cables y adaptadores", "conector", "Adaptador"),
    "relojes": ("Relojes y wearables", "componente", "Reloj"),
    "hogar-inteligente": ("Hogar inteligente", "componente", "Hogar inteligente"),
    "proyectores": ("Proyectores", "monitor", "Proyector"),
    "accesorios": ("Accesorios de cómputo", "componente", "Accesorio"),
    "otros": ("Otros", "componente", "Producto"),
}
FOLDABLE = {  # tipos de tecnología que, con menos de 4 ítems, se agrupan en "Accesorios de cómputo"
    "microfonos", "mouse-pads", "papel-rollos", "mini-pc-aio", "tablets", "gaming", "punto-venta", "cargadores",
    "componentes-pc", "pendrives", "camaras", "energia-portatil", "relojes", "hogar-inteligente", "proyectores",
}
MIN_TIPO = 4

BASE_TIPO = {
    "UPS Online Double-Conversion (9PX)": "ups", "Bancos de Baterías (EBM)": "bancos-baterias",
    "Accesorios UPS (Bypass / Transformador)": "accesorios-ups", "PDU — ATS": "pdu", "PDU — Monitorables": "pdu",
    "PDU — Básicas": "pdu", "Accesorios de Red / Gestión": "gestion-red-ups", "Cabos Drop": "cables-drop",
    "Cabos Aéreos (ASU / ADSS / Plano)": "cables-aereos", "Conectores y Adaptadores": "conectores",
    "Patch Cords": "patch-cords", "Pigtails": "pigtails", "Splitters PLC": "splitters", "ODF / Paneles": "odf-paneles",
    "Cajas de Terminación (OTB)": "cajas-rosetas", "Cajas de Empalme": "cajas-rosetas", "Rosetas": "cajas-rosetas",
    "Preformados de Tensión": "herrajes-herramientas", "Herramientas e Instalación": "herrajes-herramientas",
}
FIBRA_TIPOS = {"cables-drop", "cables-aereos", "patch-cords", "pigtails", "conectores", "splitters", "odf-paneles",
               "cajas-rosetas", "herrajes-herramientas"}

TIPO_RULES = [  # (slug, regex sobre texto normalizado), en orden de prioridad
    ("papel-rollos", r"ROLLO TERMICO|CAJA DE PAPEL|\bPAPEL\b"),
    ("tintas-toner", r"^(?!.*CANDADO)(?!(?:[A-Z]+ )?IMPRESORA\b)(?=.*(?:\bCINTA\b|\bTINTA\b|\bINK\b|TONER|CARTUCHO|CARTRIDGE|CARTRIGE|BOTELLA|PRINTHEAD|CABEZAL|MAINTENANCE BOX|MANTEMINIETO|BANDEJA CANON|\bGI-\d|\bPFI-)).*"),
    ("punto-venta", r"LECTOR DE CODIGO|CONTADORA DE BILLETES|DETECTOR DE BILLETES|VERIFICADOR DE DINERO|PUNTO DE VENTA|MONITOR POSTERIOR|IMPRESORA T[EH]?ERR?MICA|IMPRESORA PORTATIL, USB|IMPRESORA MATRIZ|MATRIZ DE PUNTO|SAT AF330"),
    ("impresoras", r"IMPRESORA|PRINTER|PLOTTER|\bMFP\b|HLL5215DW|CANON G3170"),
    ("accesorios", r"PLACA DE LAN"),
    ("bolsos-mochilas", r"BOLSO|MOCHILA|MALETIN|BKPK|BACKPACK|ORGANIZADOR|SLEEVE|ESTUCHE|FUNDA.*(LAPTOP|TABLET)"),
    ("mini-pc-aio", r"MINI PC|BAREBONE|DELL PRO SLIM|ALL IN ONE"),
    ("laptops", r"LAPTOP|NOTEBOOK|VIVOBOOK|\b15IN FHD\b|(CORE.{0,4}I[3579]|RYZEN).*1[3-7](\.\d)?\""),
    ("tablets", r"^(?:[A-Z]+ )?TABLET\b"),
    ("memorias-ram", r"MEMORY MODULE|MODULO DE MEMORIA|\bDDR[345]\b.*(DIMM)"),
    ("pendrives", r"PEN ?DRIVE|FLASH DRIVE|MEMORIA USB|DATATRAVEL"),
    ("discos-ssd", r"\bSSD\b|SOLID STATE|ESTADO SOLIDO|HARD DRIVE|DISCO DURO|ENCLOSURE"),
    ("camaras", r"BABY MONITOR|MONITOR .*BEBE"),
    ("accesorios-ups", r"KIT DE RIELES"),
    ("gestion-red-ups", r"TARJETA INTELIGENTE SNMP"),
    ("monitores", r"(?<!PARA )\bMONITOR\b(?!.*(BEBE|INTELIGENTE|POSTERIOR))|MONITOR (IPS|LED)"),
    ("ups", r"\bUPS\b|SMART-UPS|REGULADOR"),
    ("pdu", r"\bPDU\b|REGLETA|FSP-512"),
    ("energia-portatil", r"POWER STATION|EXPANSION BATTERY|PANEL SOLAR"),
    ("redes", r"\bROUTER\b|(?<!NINTENDO )(?<!RED )(?<!BLUE )(?<!BROWN )(?<!BLACK )\bSWITCH\b(?!.*NINTENDO)|PUNTO DE ACCESO|\bCPE\b|MESH|ADAPTADOR USB ARCHER"),
    ("camaras", r"CAMARA|\bCAM\b|TIMBRE|DOORBELL|BABY MONITOR|WEBCAM"),
    ("hogar-inteligente", r"BOMBILLA|ENCHUFE INTELIGENTE|CONTROLADOR INTELIGENTE|LAMPARA LED"),
    ("gaming", r"CONSOLA"),
    ("accesorios", r"SOPORTE DE PARED|SOPORTE DE TV"),
    ("componentes-pc", r"POWER SUPPLY|FUENTE PODER|CHASIS|\bCASE\b|DISIPADOR|FUENTE DE PODER|\bCOOLER\b|TAPETE DE ENFRIAMIENTO|BARRA DE LUZ"),
    ("cargadores", r"POWER BANK|CARGADOR|CHARGER|ADAPTADOR DE CORRIENTE|FUENTE DE ALIMENTACION|MAGGRIP|ESTACION DE CARGA"),
    ("mouse-pads", r"MOUSE ?PAD|MSE PAD|PADGAMING|ALFOMBRILLA"),
    ("combos", r"COMBO.*(TECLADO|KEYBOARD)|(TECLADO|KEYBOARD).*\b(Y|AND|\+)\b.*MOUSE|KEYBOARD AND MOUSE|GAMING COMBO|COMBO TECLADO"),
    ("teclados", r"TECLADO|KEYBOARD|KYBD|\bKB\d{3}|GAMING MECANICO"),
    ("mouse", r"\bMOUSES?\b|\bMSE\b|\bMS\d{3,4}\b"),
    ("audifonos", r"AUDIFONO|AURICULAR|HEADPHONE|HEADSET|EARBUD|EARPHONE|IN-EAR|\bTWS\b"),
    ("parlantes", r"ALTAVOZ|BOCINA|SPEAKER|PARLANTE|WONDERBOOM|ECHO DOT"),
    ("microfonos", r"MICROFONO|MICROPHONE"),
    ("gaming", r"GAMEPAD|VOLANTE|JOYSTICK|PALANCA|DRIVING FORCE|CONTROLLER|\bG923\b"),
    ("relojes", r"SMART ?WATCH|SMART RING|WEARABLE|RELOJ"),
    ("accesorios", r"PRESENTADOR"),
    ("accesorios", r"REPOSAMU|SUPPORT STAND|CAR HOLDER|HOLDER|SOPORTE PARA AUDIFONO"),
    ("accesorios", r"PROJECTOR MOUNT|SOPORTE PARA PORTATIL|SELFIE|CUATRIPODO"),
    ("proyectores", r"PROJECTOR|PROYECTOR"),
    ("cables-adaptadores", r"\bHUB\b|DOCK|CONCENTRADOR|LECTOR DE MEMORIA|CBLS|ADPT|ADAPTADOR|\bCABLE\b|USB 2\.0 DE \d PUERTOS|CANDADO"),
    ("accesorios", r"FUNDA PARA TELEFONO|LAPIZ OPTICO|SELFIE STICK|TRIPODE|LUZ"),
]
TIPO_RX = [(t, re.compile(r, re.I)) for t, r in TIPO_RULES]
SUBHINT = {"Consumibles": "tintas-toner", "Toner": "tintas-toner", "Kit De Mant.": "tintas-toner",
           "Fuente De Poder": "componentes-pc", "Portátiles": "laptops", "Monitores": "monitores",
           "Monitores Gaming": "monitores", "Tablets": "tablets", "Almacenamiento": "discos-ssd", "Pendrive": "pendrives"}


def product_type(it, T):
    if it["_src"] == "base":
        return BASE_TIPO[it["subcategory"]]
    for t, rx in TIPO_RX:
        if rx.search(T):
            return t
    return SUBHINT.get(it["subcategory"], "otros")


# --------------------------------------------------------------------------------------
# 5. Specs
# --------------------------------------------------------------------------------------
LABELS = {
    "pantalla": "Pantalla", "resolucion": "Resolución", "frecuencia": "Frecuencia", "panel": "Panel", "entradas": "Entradas",
    "respuesta": "Tiempo de respuesta", "curvo": "Pantalla curva", "uso": "Uso", "procesador": "Procesador", "ram": "Memoria RAM",
    "almacenamiento": "Almacenamiento", "tipo_ram": "Tipo de RAM", "gpu": "Gráficos", "so": "Sistema operativo",
    "tactil": "Táctil", "potencia_va": "Potencia", "potencia_w": "Potencia real", "voltaje": "Voltaje", "corriente": "Corriente",
    "topologia": "Topología", "rack": "Montaje en rack", "tomas": "Tomas", "ebm": "Bancos EBM", "fase": "Fase",
    "tipo": "Tipo", "orientacion": "Orientación", "formato": "Formato", "puertos": "Puertos", "pantalla_ups": "Pantalla",
    "fibras": "Fibras", "tipo_fibra": "Tipo de fibra", "cubierta": "Cubierta", "longitud": "Longitud", "conector": "Conectores",
    "modo": "Modo", "vano": "Vano (span)", "diametro": "Diámetro", "relacion": "Relación", "capacidad": "Capacidad",
    "variante": "Variante", "diametro_cable": "Diámetro de cable", "largo": "Largo", "velocidad": "Velocidad", "wifi": "Wi-Fi",
    "clase": "Clase", "banda": "Banda", "poe": "PoE", "mesh": "Mesh", "montaje": "Montaje", "conexion": "Conexión",
    "anc": "Cancelación de ruido", "microfono": "Micrófono", "rgb": "RGB", "potencia": "Potencia", "portatil": "Portátil",
    "woofer": "Woofer", "asistente": "Asistente", "botones": "Botones", "dpi": "DPI", "bateria": "Batería", "sensor": "Sensor",
    "ergonomico": "Ergonómico", "idioma": "Idioma", "retroiluminacion": "Retroiluminación", "switch": "Switch",
    "interfaz": "Interfaz", "tecnologia": "Tecnología", "lectura": "Lectura", "escritura": "Escritura", "velocidad_ram": "Velocidad",
    "usb": "USB", "funcion": "Función", "impresion": "Impresión", "duplex": "Dúplex", "referencia": "Referencia",
    "volumen": "Volumen", "rendimiento": "Rendimiento", "origen": "Origen", "color": "Color", "laptop": "Laptop compatible",
    "resolucion_cam": "Resolución", "ptz": "PTZ", "alimentacion": "Alimentación", "ancho": "Ancho de papel", "codigos": "Códigos",
    "carga_inalambrica": "Carga inalámbrica", "puerto": "Puerto", "brillo": "Brillo", "certificacion": "Certificación",
    "lector": "Lector", "categoria": "Categoría", "calibre": "Calibre", "medidas": "Medidas", "talla": "Talla",
    "plataforma": "Plataforma", "pantalla_ref": "Pantalla",
}

ORDER = {
    "monitores": ["pantalla", "resolucion", "frecuencia", "panel", "entradas", "respuesta", "curvo", "uso"],
    "laptops": ["pantalla", "procesador", "ram", "almacenamiento", "resolucion", "tipo_ram", "gpu", "so", "tactil"],
    "mini-pc-aio": ["pantalla", "procesador", "ram", "almacenamiento", "tipo_ram", "gpu", "so"],
    "tablets": ["pantalla", "ram", "almacenamiento"],
    "ups": ["potencia_va", "voltaje", "topologia", "rack", "formato", "tomas", "potencia_w", "puertos", "pantalla", "ebm"],
    "accesorios-ups": ["voltaje", "rack"], "bancos-baterias": ["voltaje", "rack"],
    "pdu": ["corriente", "voltaje", "tomas", "rack", "orientacion", "fase", "tipo"],
    "cables-drop": ["fibras", "tipo_fibra", "cubierta", "longitud", "variante", "color"],
    "cables-aereos": ["fibras", "tipo_fibra", "vano", "longitud"],
    "patch-cords": ["conector", "longitud", "tipo_fibra", "cubierta", "modo", "diametro", "color"],
    "pigtails": ["conector", "longitud", "modo", "diametro"],
    "conectores": ["conector", "modo"], "splitters": ["relacion", "conector", "longitud"],
    "odf-paneles": ["puertos", "conector", "rack"], "cajas-rosetas": ["puertos", "capacidad", "conector", "relacion", "color"],
    "herrajes-herramientas": ["diametro_cable", "largo"],
    "discos-ssd": ["capacidad", "tecnologia", "formato", "interfaz", "lectura", "escritura"],
    "memorias-ram": ["capacidad", "tipo", "velocidad_ram", "formato", "uso"], "pendrives": ["capacidad", "usb"],
    "impresoras": ["funcion", "tecnologia", "impresion", "wifi", "duplex", "formato"],
    "tintas-toner": ["formato", "referencia", "rendimiento", "volumen", "origen"],
    "redes": ["puertos", "velocidad", "wifi", "clase", "banda", "poe", "mesh", "montaje"],
    "teclados": ["conexion", "idioma", "tipo", "retroiluminacion", "formato", "switch", "uso"],
    "combos": ["conexion", "idioma", "retroiluminacion"],
    "mouse": ["conexion", "botones", "dpi", "sensor", "bateria", "rgb", "ergonomico", "uso"],
    "audifonos": ["conexion", "tipo", "anc", "microfono", "rgb", "uso"],
    "parlantes": ["conexion", "potencia", "portatil", "woofer", "asistente", "rgb"],
    "bolsos-mochilas": ["formato", "laptop"],
    "camaras": ["resolucion_cam", "uso", "wifi", "ptz", "alimentacion"],
    "cargadores": ["capacidad", "potencia", "puerto", "carga_inalambrica"],
}
CHIPS = {
    "monitores": ["pantalla", "resolucion", "frecuencia", "panel"],
    "laptops": ["pantalla", "procesador", "ram", "almacenamiento"], "mini-pc-aio": ["procesador", "ram", "almacenamiento"],
    "tablets": ["pantalla", "ram", "almacenamiento"],
    "ups": ["potencia_va", "voltaje", "topologia", "rack"], "bancos-baterias": ["voltaje", "rack"],
    "accesorios-ups": ["voltaje", "rack"],
    "pdu": ["corriente", "voltaje", "tomas", "tipo"],
    "cables-drop": ["fibras", "tipo_fibra", "longitud", "cubierta"], "cables-aereos": ["fibras", "tipo_fibra", "longitud", "vano"],
    "patch-cords": ["conector", "longitud", "tipo_fibra"], "pigtails": ["conector", "longitud"],
    "conectores": ["conector", "modo"], "splitters": ["relacion", "conector"],
    "odf-paneles": ["puertos", "conector", "rack"], "cajas-rosetas": ["puertos", "capacidad", "conector"],
    "herrajes-herramientas": ["diametro_cable", "largo"],
    "discos-ssd": ["capacidad", "tecnologia", "formato", "interfaz"], "memorias-ram": ["capacidad", "tipo", "velocidad_ram"],
    "pendrives": ["capacidad", "usb"],
    "impresoras": ["funcion", "tecnologia", "impresion", "wifi"], "tintas-toner": ["formato", "referencia", "volumen", "rendimiento"],
    "redes": ["puertos", "velocidad", "wifi", "poe"],
    "teclados": ["conexion", "idioma", "retroiluminacion", "tipo"], "combos": ["conexion", "idioma", "retroiluminacion"],
    "mouse": ["conexion", "uso", "botones", "dpi", "rgb", "sensor"],
    "audifonos": ["conexion", "tipo", "anc", "uso", "microfono"], "parlantes": ["conexion", "potencia", "portatil", "asistente"],
    "bolsos-mochilas": ["formato", "laptop"], "camaras": ["resolucion_cam", "uso", "wifi", "ptz"],
    "cargadores": ["capacidad", "potencia", "puerto"],
    "cables-adaptadores": ["interfaz", "puertos", "potencia", "categoria"], "componentes-pc": ["formato", "potencia", "rgb"],
    "mouse-pads": ["medidas", "talla", "rgb"], "relojes": ["pantalla", "conexion"], "proyectores": ["brillo"],
    "energia-portatil": ["capacidad", "potencia"], "gaming": ["plataforma", "conexion"],
    "punto-venta": ["ancho", "interfaz", "conexion"], "microfonos": ["conexion", "uso", "rgb"],
    "gestion-red-ups": [], "accesorios": [],
}


class Specs:
    def __init__(self):
        self.d = {}  # key -> (label, value, chip)

    def add(self, key, value, chip=None, label=None):
        if value and key not in self.d:
            self.d[key] = (label or LABELS[key], value, chip)

    def __contains__(self, k):
        return k in self.d


COLORS = [("Negro", r"NEGRO|BLACK|\bBK\b"), ("Blanco", r"BLANCO|WHITE|WITHE|WHIT\b|\bWH\b"), ("Azul", r"AZUL|BLUE|\bBL\b"),
          ("Rojo", r"ROJO|\bRED\b"), ("Verde", r"VERDE|GREEN"), ("Rosa", r"ROSA\b|ROSADO|PINK"),
          ("Gris", r"GRIS|GRAY|GREY"), ("Plata", r"PLATA|SILVER|SL\b"), ("Amarillo", r"AMARILLO|YELLOW"),
          ("Morado", r"MORADO|PURPURA|PURPLE"), ("Naranja", r"NARANJA|ORANGE"), ("Beige", r"BEIGE"), ("Cian", r"CYAN"),
          ("Magenta", r"MAGENTA"), ("Tricolor", r"TRICOLOR")]


def find_color(T):
    best = None
    for n, rx in COLORS:
        m = re.search(r"(?<![A-Z0-9])(?:" + rx + r")(?![A-Z0-9])(?!\s+SWITCH)", T)
        if m and (best is None or m.start() < best[0]):
            best = (m.start(), n)
    return best[1] if best else None


def inches(T):
    m = re.search(r'(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:"|IN\b|INCH|PULGADAS|-\s?\d{2}")', T)
    if m:
        return m.group(1).replace(",", ".")
    m = re.search(r"(?:^|\s)(\d{2}[.,]\d)\s*$", T)
    return m.group(1).replace(",", ".") if m else None


def conectividad(T):
    c = []
    if re.search(r"INALAMBRIC|INLAMBRICO|INALABRICO|WIRELESS|\b2\.4 ?G(HZ|Z)?\b|\bWIS\b|\bWL\b", T) and not re.search(
            r"ALAMBRICO,? ?(?!IN)", T.replace("INALAMBRICO", "")):
        c.append("Inalámbrico")
    elif re.search(r"(?<!IN)ALAMBRIC|\bWIRED\b|CON CABLE|CABLEADO", T):
        c.append("Alámbrico")
    bt = f1(r"(?:BLUETOOTH|\bBT)\s*(?:V|VERSION)?\s*(\d(?:\.\d)?)", T)
    if bt:
        c.append(f"Bluetooth {bt}")
    elif re.search(r"BLUETOOTH|\bBT\b|DUAL-MODE|TRI-MODE", T):
        c.append("Bluetooth")
    return " + ".join(c) or None


def cpu(T):
    m = re.search(r"CORE\s?(?:TM)?\s?(ULTRA\s?)?(I[3579])[- ]?(\d{4,5}[A-Z]{0,2})", T)
    if m:
        v = f"Core {'Ultra ' if m.group(1) else ''}{m.group(2).lower()}-{m.group(3)}"
        return v, f"Core {'Ultra ' if m.group(1) else ''}{m.group(2).lower()}"
    m = re.search(r"\bI([3579])[- ]?(\d{4,5}[A-Z]{0,2})\b", T)
    if m:
        return f"Core i{m.group(1)}-{m.group(2)}", f"Core i{m.group(1)}"
    m = re.search(r"CORE\s(I[3579])\b", T)
    if m:
        return "Core " + m.group(1).lower(), "Core " + m.group(1).lower()
    m = re.search(r"RYZEN\s?(AI\s)?([3579])\s?(\d{3,4}[A-Z]{0,2})?", T)
    if m:
        base = "Ryzen " + ("AI " if m.group(1) else "") + m.group(2)
        return base + (" " + m.group(3) if m.group(3) else ""), base
    m = re.search(r"\b(R[3579])\s(\d{4}[A-Z]{0,2})\b", T)
    if m:
        return f"Ryzen {m.group(1)[1]} {m.group(2)}", f"Ryzen {m.group(1)[1]}"
    m = re.search(r"CELERON\s?(\w+)", T)
    if m:
        return "Celeron " + m.group(1), "Celeron"
    m = re.search(r"\b(U[579]) (\d{3})\b", T)
    if m:
        return f"Core Ultra {m.group(1)[1]} {m.group(2)}", f"Core Ultra {m.group(1)[1]}"
    m = re.search(r"\b(C\d{4}U)\b", T)
    if m:
        return m.group(1), m.group(1)
    return None, None


def volt(T):
    m = re.search(r"(\d{2,3})\s?V\s?[-–/]\s?(\d{2,3})\s?V\b", T)
    if m:
        return f"{m.group(1)}–{m.group(2)} V"
    m = re.search(r"\b(\d{2,3}(?:[-/–]\d{2,3})?)\s?V\b", T)
    if m:
        return m.group(1).replace("-", "–") + " V"
    return None


def ex_monitor(T, s):
    v = inches(T) or f1(r"(?:MONITOR|LED)[^0-9]{0,30}?(\d{2}\.\d{1,2})\b", T)
    if v:
        s.add("pantalla", f'{dec(v)}"')
    if re.search(r"QHD|2560\s?X\s?1440|\b2K\b", T):
        s.add("resolucion", "QHD 2560×1440", "QHD")
    elif re.search(r"FULL ?HD|\bFHD\b|1080P?|1920\s?X\s?1080", T):
        s.add("resolucion", "Full HD 1920×1080", "Full HD")
    elif re.search(r"\b4K\b|UHD|3840", T):
        s.add("resolucion", "4K UHD", "4K")
    hz = f1(r"(\d{2,3})\s?HZ", T)
    if hz:
        s.add("frecuencia", f"{hz} Hz")
    p = f1(r"\b(IPS|VA|TN|OLED)\b", T)
    if p:
        s.add("panel", p, f"Panel {p}")
    ports = [l for rx, l in [(r"HDMI(?:\s?\d\.\d)?", "HDMI"), (r"DISPLAYPORT|\bDP\b", "DisplayPort"), (r"\bVGA\b", "VGA"),
                              (r"USB-?C", "USB-C")] if re.search(rx, T)]
    if ports:
        s.add("entradas", ", ".join(ports))
    ms = f1(r"(\d)\s?MS\b", T)
    if ms:
        s.add("respuesta", f"{ms} ms")
    if re.search(r"CURVATURA|CURVO|CURVED", T):
        s.add("curvo", "Sí", "Curvo")
    if re.search(r"GAMING", T):
        s.add("uso", "Gaming", "Gaming")


def ex_laptop(T, s, infer):
    v = inches(T) or f1(r"\b(1[3-7](?:[.,]\d)?)\s?(?:IN|\"|\'\')", T)
    if v:
        s.add("pantalla", f'{dec(v.replace(",", "."))}"')
    if re.search(r"QHD", T):
        s.add("resolucion", "QHD")
    elif re.search(r"FULL ?HD|\bFHD\b|1080P?|1920\s?X\s?1080", T):
        s.add("resolucion", "Full HD")
    c, cs = cpu(T)
    if c:
        s.add("procesador", c, cs)
    ram = sto = None
    for m in re.finditer(r"(\d+(?:[.,]\d+)?)\s?(TB|GB)", T):
        val = f"{m.group(1)} {m.group(2)}"
        a = T[max(0, m.start() - 8):m.start()]
        b = T[m.end():m.end() + 14]
        if re.search(r"RAM\s*$", a) or re.match(r"\s*,?\s*(RAM|DDR|LPDDR)", b):
            ram = ram or val
        elif re.search(r"SSD\s*$", a) or re.match(r"\s*(SSD|NVME|HDD|M\.2)", b):
            sto = sto or val
    if not ram:
        un = [m for m in re.finditer(r"(?<![\d.,/])(\d{1,2})\s?GB\b", T)
              if f"{m.group(1)} GB" != sto and int(m.group(1)) <= 64]
        if len(un) == 1 and sto:
            ram = f"{un[0].group(1)} GB"
    inferred = False
    if not ram or not sto:
        m = re.search(r"\b(8|16|32|64)\s?(?:GB)?\s?/\s?(256|512|1024)\b", T) or re.search(r"\b(8|16|32|64)GB (256|512)GB\b", T)
        if m:
            if not ram:
                ram = f"{m.group(1)} GB"
                s.add("ram", ram + " (según lista)", ram)
            if not sto:
                sto = f"{m.group(2)} GB"
                s.add("almacenamiento", sto + (" SSD" if "SSD" in T else "") + " (según lista)",
                      sto + (" SSD" if "SSD" in T else ""))
            infer.append(True)
            inferred = True
    if ram:
        s.add("ram", ram)
    if sto:
        s.add("almacenamiento", sto + (" SSD" if "SSD" in T else ""))
    ddr = f1(r"\b(L?PDDR?\d|DDR\d)\b", T)
    if ddr and ram:
        s.add("tipo_ram", ddr)
    g = f1(r"((?:NVIDIA\s)?(?:GEFORCE\s)?RTX\s?\d{4}|RADEON(?: GRAPHICS)?)", T)
    if g:
        s.add("gpu", g.title().replace("Rtx", "RTX").replace("Nvidia", "NVIDIA"))
    so = f1(r"(WIN(?:DOWS)?\s?11(?:P|\sPRO)?|W11P|LINUX|ESHELL|NO OS|FREEDOS)", T)
    if so:
        s.add("so", {"W11P": "Windows 11 Pro", "LINUX": "Linux", "NO OS": "Sin SO", "ESHELL": "eShell"}.get(so, "Windows 11"))
    if re.search(r"TOUCHSCREEN|TACTIL", T):
        s.add("tactil", "Sí")


def ex_tablet(T, s):
    v = inches(T)
    if v:
        s.add("pantalla", f'{dec(v)}"')
    r = f1(r"(\d+)\s?GB RAM", T)
    if r:
        s.add("ram", r + " GB")


def ex_storage(T, s, tipo):
    cap = f1(r"(\d+(?:[.,]\d+)?)\s?(TB|GB)\b", T, 0)
    if cap:
        s.add("capacidad", re.sub(r"\s+", " ", re.sub(r"(\d)(TB|GB)", r"\1 \2", cap)).replace(".", ","))
    if tipo == "discos-ssd":
        if re.search(r"ENCLOSURE", T):
            s.add("formato", "Gabinete externo")
        elif re.search(r"EXTERNAL|EXTERNO", T):
            s.add("formato", "Externo")
        elif re.search(r"M\.2", T):
            d = f1(r"M\.2\s(\d{4})", T)
            s.add("formato", "M.2" + (" " + d if d else ""), "M.2")
        elif re.search(r"2\.5", T):
            s.add("formato", '2,5"')
        i = f1(r"(SATA\s?(?:III|3)?|NVME|USB\s?3\.\d(?:\s?GEN\s?\d)?)", T)
        if i:
            v = i.strip().title().replace("Sata", "SATA").replace("Nvme", "NVMe").replace("Usb", "USB").replace("Iii", "III")
            s.add("interfaz", v)
        if re.search(r"ENCLOSURE", T):
            pass
        elif re.search(r"\bSSD\b|SOLID STATE|ESTADO SOLIDO", T):
            s.add("tecnologia", "SSD")
        elif re.search(r"HARD DRIVE|DISCO DURO", T):
            s.add("tecnologia", "HDD")
        l = f1(r"LECTURA\s*(\d+)\s?MB/S", T)
        if l:
            s.add("lectura", f"{l} MB/s")
        w = f1(r"ESCRITURA\s*(\d+)\s?MB/S", T)
        if w:
            s.add("escritura", f"{w} MB/s")
    elif tipo == "memorias-ram":
        d = f1(r"\b(DDR[345])\b", T)
        if d:
            s.add("tipo", d)
        sp = f1(r"DDR\d\s(\d{4})", T) or f1(r"(\d{4})\s?MHZ", T)
        if sp:
            s.add("velocidad_ram", sp + (" MT/s" if f1(r"DDR\d\s(\d{4})", T) else " MHz"))
        f = f1(r"\b(SO-DIMM|U-DIMM|DIMM)\b", T)
        if f:
            s.add("formato", f)
        if "SERVIDOR" in T:
            s.add("uso", "Servidor")
    elif tipo == "pendrives":
        u = f1(r"USB\s?(\d\.\d)", T)
        if u:
            s.add("usb", "USB " + u, "USB " + u)


def ex_impresora(T, s):
    if re.search(r"MULTIFUNCIONAL|\bMFP\b|\bMF\d{3}|G3170|G4170", T):
        s.add("funcion", "Multifunción")
    if re.search(r"SUBLIMACION", T):
        s.add("tecnologia", "Sublimación")
    elif re.search(r"ECOTANK|T\. TINTA|PIXMA|\bL\d{4}\b|TINTA", T):
        s.add("tecnologia", "Tinta")
    elif re.search(r"LASER", T):
        s.add("tecnologia", "Láser")
    if re.search(r"MONOCROMATIC", T):
        s.add("impresion", "Monocromática", "Mono")
    elif re.search(r"\bCOLOR\b|SURECOLOR", T):
        s.add("impresion", "Color")
    if re.search(r"WI-?FI|WIFI|INALAMBR|WIRELESS", T):
        s.add("wifi", "Sí", "Wi-Fi")
    if re.search(r"DUPLEX", T):
        s.add("duplex", "Sí", "Dúplex")
    f = f1(r"(\b\d{2}\s?(?:IN|\"|¨)|\bA[34]\b)", T)
    if f:
        s.add("formato", f.replace("IN", '"').replace(" ", ""))


def ex_consumible(T, s):
    t = f1(r"(TONER|TINTA|INK|CARTUCHO|CARTRIDGE|PRINTHEAD|CABEZAL|BOTELLA)", T)
    if t:
        s.add("formato", {"TONER": "Tóner", "TINTA": "Tinta", "INK": "Tinta", "CARTUCHO": "Cartucho", "CARTRIDGE": "Cartucho",
                          "PRINTHEAD": "Cabezal", "CABEZAL": "Cabezal", "BOTELLA": "Botella"}[t])
    m = (f1(r"\b(GI-\d{2,3}|PG-\d{3}|CL-\d{3}|PFI-\d{3}\w*|T\d{2}[A-Z]?|\d{3}A|\d{3}X?)\b(?=.*(TINTA|TONER|INK|CARTUCHO|CARTRIDGE|BOTELLA|NEGRO|CYAN|MAGENTA|YELLOW))", T)
         or f1(r"\b(GI-\d{2,3}|PG-\d{3}|CL-\d{3}|PFI-\d{3}\w*|\d{3}A)\b", T))
    if m:
        s.add("referencia", m)
    if re.search(r"\bXL\b", T):
        s.add("rendimiento", "XL")
    ml = f1(r"(\d{2,4})\s?ML", T)
    if ml:
        s.add("volumen", ml + " ml")
    if re.search(r"ORIGINAL", T):
        s.add("origen", "Original")
    c = find_color(T)
    if c:
        s.add("color", c)


def ex_ups(T, s):
    m = re.search(r"(\d+(?:[.,]\d+)?)\s?(KVA|VA)\b", T)
    if m:
        v = float(m.group(1).replace(",", "."))
        va = int(round(v * 1000)) if m.group(2) == "KVA" else int(v)
        s.add("potencia_va", f"{miles(va)} VA")
    v = volt(T)
    if v:
        s.add("voltaje", v)
    if re.search(r"ON-?LINE|DOBLE CONVERSION|DOUBLE-CONVERSION", T):
        s.add("topologia", "Online doble conversión", "Online")
    elif re.search(r"LINE[- ]INTERACTIV|INTERACTIV|AVR", T):
        s.add("topologia", "Interactivo / AVR", "Interactivo")
    u = f1(r"(?<![A-Z0-9-])(\d{1,2})U\b", T)
    if u:
        s.add("rack", f"{u}U")
    elif re.search(r"\bRM\b|RACK|PARA RACK", T):
        s.add("rack", "Rack", "Rack")
    elif re.search(r"TORRE|TOWER", T):
        s.add("formato", "Torre")
    sal = f1(r"(\d+)\s?(?:SALIDAS|TOMAS|OUTLETS)", T) or f1(r"(\d+)-NEMA", T) or f1(r"\((\d+)\)\s?(?:5-15|5-20|C13|NEMA)", T)
    if sal:
        s.add("tomas", sal, f"{sal} tomas")
    w = f1(r"(\d{3,5})\s?W\b", T)
    if w:
        s.add("potencia_w", f"{miles(w)} W")
    ports = [p for p, rx in [("USB-C", r"USB C\b|USB-C"), ("USB-A", r"USB A\b|USB-A"), ("USB", r"\bUSB\b")] if re.search(rx, T)]
    if ports:
        s.add("puertos", ports[0])
    if re.search(r"LCD|PANTALLA", T):
        s.add("pantalla", "LCD")
    if re.search(r"\bEBM\b", T):
        s.add("ebm", f1(r"(?:HASTA )?(\d+) EBM", T) or "Sí")


def ex_pdu(T, s):
    a = f1(r"(\d{2})\s?A\b", T)
    if a:
        s.add("corriente", a + " A")
    v = volt(T)
    if v:
        s.add("voltaje", v)
    o = f1(r"(\d+)\s?(?:TOMAS|SALIDAS)", T)
    if not o:
        groups = re.findall(r"\((\d+)\)\s?(?:C1[39]|5-1?[05]|5-15/20R|NEMA)", T)
        if groups:
            o = str(sum(int(g) for g in groups))
        else:
            m = re.search(r"\b(\d{1,2})\s?(?:5-15R|5-20R|C13)", T)
            o = m.group(1) if m else None
    if o:
        s.add("tomas", o, f"{o} tomas")
    f = f1(r"\b(0U|1U|2U)\b", T)
    if f:
        s.add("rack", f)
    if re.search(r"VERTICAL", T):
        s.add("orientacion", "Vertical")
    elif re.search(r"HORIZONTAL", T):
        s.add("orientacion", "Horizontal")
    if re.search(r"TRIFASIC", T):
        s.add("fase", "Trifásica")
    elif re.search(r"MONOFASIC|\b1PH\b", T):
        s.add("fase", "Monofásica")
    if re.search(r"\bATS\b", T):
        s.add("tipo", "ATS")
    elif re.search(r"MONITOREABLE|MONITORABLE|MEDIDOR|METERED", T):
        s.add("tipo", "Monitorable")
    elif re.search(r"BASICA", T):
        s.add("tipo", "Básica")


def ex_ups_acc(T, s):
    v = volt(T)
    if v:
        s.add("voltaje", v)
    u = f1(r"\b(\d)U\b", T)
    if u:
        s.add("rack", u + "U")


def ex_fibra(T, s, tipo):
    fo = f1(r"(\d+)\s?FO\b", T)
    if fo and tipo != "cajas-rosetas":
        s.add("fibras", fo, f"{fo} FO")
    if tipo == "cajas-rosetas" and "EMPALME" in T:
        m = f1(r"HASTA (\d+)\s?FO", T)
        if m:
            s.add("capacidad", f"hasta {m} fibras", f"hasta {m} FO")
        elif fo:
            s.add("capacidad", f"{fo} fibra" + ("s" if fo != "1" else ""), f"{fo} FO")
    tf = f1(r"(G65[27][A-D]\d?)", T)
    if tf:
        s.add("tipo_fibra", tf)
    cons = re.findall(r"\b([SL]C)/(APC|UPC)", T)
    if cons:
        seen = []
        for a, b in cons:
            if f"{a}/{b}" not in seen:
                seen.append(f"{a}/{b}")
        s.add("conector", " – ".join(seen))
    elif re.search(r"SIN CONECTOR", T):
        s.add("conector", "Sin conector")
    if f1(r"\b(LSZH|LSHZ)\b", T):
        s.add("cubierta", "LSZH")
    if re.search(r"SIMPLEX", T):
        s.add("modo", "Simplex")
    elif re.search(r"DUPLEX", T):
        s.add("modo", "Dúplex")
    m = re.search(r"(?<![XxX×/-])\b(\d+(?:[.,]\d+)?)\s?(KMS?|M)\b(?!M)", T)
    if m and not re.search(r"SPAN", T[max(0, m.start() - 6):m.start()]):
        s.add("longitud", f"{dec(m.group(1).replace(',', '.'))} {'km' if m.group(2).startswith('K') else 'm'}")
    sp = f1(r"SPAN (\d+)\s?M", T)
    if sp:
        s.add("vano", sp + " m")
    d = f1(r"(\d\.\d)\s?MM", T)
    if d and tipo in ("patch-cords", "pigtails"):
        s.add("diametro", dec(d) + " mm")
    sr = f1(r"(1[×X]\d{1,2})", T)
    if sr and tipo in ("splitters", "cajas-rosetas"):
        s.add("relacion", sr.replace("X", "×"))
    p = f1(r"(\d+)\s?PUERTOS", T)
    if p:
        s.add("puertos", p, f"{p} puertos")
    u = f1(r"\b(\d)U\b", T)
    if u and tipo == "odf-paneles":
        s.add("rack", u + "U")
    if tipo == "herrajes-herramientas":
        m = re.search(r"(\d+(?:\.\d+)?)\s?[–-]\s?(\d+(?:\.\d+)?)\s?MM", T)
        if m:
            s.add("diametro_cable", f"{dec(m.group(1))}–{dec(m.group(2))} mm")
        l = f1(r"[×X]\s?(\d{3})\s?MM", T)
        if l:
            s.add("largo", l + " mm")
    if tipo in ("patch-cords", "cables-drop", "cajas-rosetas"):
        c = find_color(T)
        if c:
            s.add("color", c)
    if re.search(r"EASY PULL", T):
        s.add("variante", "Easy pull")


def ex_red(T, s):
    p = f1(r"(\d{1,2})[- ]?(?:PORT|PUERTOS)", T)
    if p:
        s.add("puertos", p, f"{p} puertos")
    sp = f1(r"(10/100(?:/1000)?)\s?(?:MBPS|MBS)?|\b(GIGABIT)\b", T)
    if sp:
        s.add("velocidad", (sp + " Mbps") if "/" in sp else sp.title())
    mb = f1(r"(\d{3,4})\s?(?:MBPS|M\b)", T)
    if mb and "velocidad" not in s:
        s.add("velocidad", mb + " Mbps")
    m = re.search(r"WI-?FI\s?(\d)|WIFI\s?(\d)", T)
    if m:
        n = m.group(1) or m.group(2)
        s.add("wifi", n, f"Wi-Fi {n}")
    cl = f1(r"\b(A[XC]\d{3,4})\b", T)
    if cl:
        s.add("clase", cl)
    if re.search(r"DUAL BAND|DOBLE BANDA|DUAL-BAND", T):
        s.add("banda", "Dual", "Dual banda")
    ghz = f1(r"(\d\.\d)\s?GHZ", T)
    if ghz and "banda" not in s:
        s.add("banda", dec(ghz) + " GHz")
    if re.search(r"\bPOE\b", T):
        s.add("poe", "Sí", "PoE")
    if re.search(r"MESH", T):
        s.add("mesh", "Sí", "Mesh")
    if re.search(r"RACKMOUNT", T):
        s.add("montaje", "Rack")


def ex_audio(T, s, tipo):
    c = conectividad(T)
    if c:
        s.add("conexion", c)
    if tipo == "audifonos":
        t = f1(r"(IN-EAR|OVER-EAR|EARBUDS?|DIADEMA|PLEGABLES)", T)
        if t:
            s.add("tipo", {"IN-EAR": "In-ear", "OVER-EAR": "Over-ear", "EARBUD": "Earbuds", "EARBUDS": "Earbuds",
                           "PLEGABLES": "Plegable", "DIADEMA": "Diadema"}[t])
        if re.search(r"CANCELACION DE RUIDO|NOISE CANCEL|\bANC\b", T):
            s.add("anc", "Sí", "ANC")
        if re.search(r"MICROFONO|WITH MIC|\bMIC\b", T):
            s.add("microfono", "Sí", "Con micrófono")
    if re.search(r"GAMING|GAMER", T):
        s.add("uso", "Gaming", "Gaming")
    if re.search(r"RGB", T):
        s.add("rgb", "Sí", "RGB")
    if tipo == "parlantes":
        w = f1(r"(\d{2,4})\s?W\b", T)
        if w:
            s.add("potencia", w + " W")
        if re.search(r"PORTATIL|PORTABLE", T):
            s.add("portatil", "Sí", "Portátil")
        if re.search(r"WOOFER", T):
            s.add("woofer", "Sí")
        if re.search(r"ALEXA", T):
            s.add("asistente", "Alexa")


def ex_mouse(T, s):
    c = conectividad(T)
    if c:
        s.add("conexion", c)
    b = f1(r"(\d{1,2})[- ]?(?:BOTONES|BTN|BUTTONS)", T)
    if b:
        s.add("botones", b, f"{b} botones")
    d = f1(r"(\d{3,5})\s?DPI", T)
    if d:
        s.add("dpi", d, f"{d} DPI")
    if re.search(r"OPTICO|OPTICAL", T):
        s.add("sensor", "Óptico")
    if re.search(r"RECARGABLE|RECHARGEABLE", T):
        s.add("bateria", "Recargable")
    if re.search(r"RGB", T):
        s.add("rgb", "Sí", "RGB")
    if re.search(r"ERGONOMIC", T):
        s.add("ergonomico", "Sí")
    if re.search(r"GAMING|GAMER", T):
        s.add("uso", "Gaming", "Gaming")


def ex_teclado(T, s):
    c = conectividad(T)
    if c:
        s.add("conexion", c)
    if re.search(r"\bESP\b|ESPANOL|SPANISH|\bSP\b|\bSPA\b", T):
        s.add("idioma", "Español")
    elif re.search(r"\bING\b|INGLES|ENGLISH|\bUS\b", T):
        s.add("idioma", "Inglés")
    if re.search(r"MECANIC|MECHANICAL", T):
        s.add("tipo", "Mecánico")
    elif re.search(r"MEMBRANA", T):
        s.add("tipo", "Membrana")
    if re.search(r"\bTKL\b", T):
        s.add("formato", "TKL")
    if re.search(r"RGB", T):
        s.add("retroiluminacion", "RGB", "RGB")
    elif re.search(r"LED|BACKLIT", T):
        s.add("retroiluminacion", "LED", "Retroiluminado")
    sw = f1(r"(RED|BROWN|BLUE|BLACK) SWITCH|MEMBRANA (BROWN|RED|BLUE)", T)
    if sw:
        s.add("switch", sw.title())
    if re.search(r"GAMING|GAMER", T):
        s.add("uso", "Gaming", "Gaming")


def ex_carga(T, s):
    m = f1(r"(\d{3,6})\s?MAH", T)
    if m:
        s.add("capacidad", f"{miles(m)} mAh")
    w = f1(r"(\d{2,3})\s?W\b", T)
    if w:
        s.add("potencia", w + " W")
    if re.search(r"USB-?C|TYPE-?C", T):
        s.add("puerto", "USB-C")
    if re.search(r"MAGSAFE|\bQI2?\b|WIRELESS CHARG|INALAMBRIC", T):
        s.add("carga_inalambrica", "Sí", "Inalámbrico")


def ex_bolso(T, s):
    m = re.search(r"(\d{2}(?:[.,]\d)?)(?:\"|IN)?\s?-\s?(\d{2}(?:[.,]\d)?)\"", T)
    if m:
        s.add("laptop", f'{dec(m.group(1).replace(",", "."))}–{dec(m.group(2).replace(",", "."))}"')
    else:
        v = (f1(r"(\d{2}(?:[.,]\d{1,2})?)\s?(?:\"|”|IN\b)", T) or f1(r"LAPTOP(?: DE)? (\d{2}(?:[.,]\d)?)", T)
             or f1(r"(\d{2}\.\d)\b", T))
        if v:
            s.add("laptop", dec(v.replace(",", ".")) + '"')
    t = "MOCHILA" if re.search(r"MOCHILA|BACKPACK|BKPK", T) else f1(r"(BOLSO|MALETIN)", T)
    if t:
        s.add("formato", {"MOCHILA": "Mochila", "BOLSO": "Bolso", "MALETIN": "Maletín"}[t])


def ex_camara(T, s):
    mp = f1(r"(\d)\s?MP", T)
    if mp:
        s.add("resolucion_cam", mp + " MP")
    elif re.search(r"\b2K\b", T):
        s.add("resolucion_cam", "2K")
    elif re.search(r"1080", T):
        s.add("resolucion_cam", "1080p")
    if re.search(r"EXTERIOR|OUTDOOR", T) and re.search(r"INTERIOR|INDOOR", T):
        s.add("uso", "Interior / exterior")
    elif re.search(r"EXTERIOR|OUTDOOR", T):
        s.add("uso", "Exterior")
    elif re.search(r"INTERIOR|INDOOR", T):
        s.add("uso", "Interior")
    if re.search(r"WI-?FI|WIFI", T):
        s.add("wifi", "Sí", "Wi-Fi")
    if re.search(r"\bPTZ\b|\bPZT\b|MOTORIZADA", T):
        s.add("ptz", "Sí", "PTZ")
    if re.search(r"BATERIA|BATTERY", T):
        s.add("alimentacion", "Batería")


def ex_pos(T, s):
    m = f1(r"(\d{2,3})\s?MM", T)
    if m:
        s.add("ancho", m + " mm")
    i = [l for l, rx in [("USB", r"\bUSB\b"), ("RJ45", r"RJ45"), ("RJ11", r"RJ11"), ("Bluetooth", r"BLUETOOTH"), ("Serial", r"SERIAL")]
         if re.search(rx, T)]
    if i:
        s.add("interfaz", ", ".join(i))
    if re.search(r"\b1D\b", T):
        s.add("codigos", "1D")
    if re.search(r"INALAMBRIC", T):
        s.add("conexion", "Inalámbrico")
    v = inches(T)
    if v:
        s.add("pantalla", dec(v) + '"')


def ex_energia_portatil(T, s):
    wh = f1(r"(\d[\d,.]*)\s?WH", T)
    if wh:
        s.add("capacidad", miles(wh.replace(",", "").replace(".", "")) + " Wh")
    kwh = f1(r"(\d+(?:\.\d+)?)\s?KWH", T)
    if kwh:
        s.add("capacidad", dec(kwh) + " kWh")
    w = f1(r"(\d[\d,.]*)\s?W\b", T)
    if w:
        s.add("potencia", miles(w.replace(",", "").replace(".", "")) + " W")


def ex_comp(T, s):
    f = f1(r"\b(E-ATX|MICRO ATX|ATX|MINI TORRE)\b", T)
    if f:
        s.add("formato", f)
    if re.search(r"RGB", T):
        s.add("rgb", "Sí", "RGB")
    w = f1(r"(\d{3})\s?W\b", T)
    if w:
        s.add("potencia", w + " W")
    if re.search(r"BRONCE", T):
        s.add("certificacion", "80+ Bronze (según lista: bronce)")


def ex_cables(T, s):
    m = re.search(r"(\d)[- ]?IN[- ]?1|(\d) PUERTOS|DE (\d) PUERTOS", T)
    if m:
        s.add("puertos", m.group(1) or m.group(2) or m.group(3))
    i = f1(r"(USB ?3\.\d|USB ?2\.0|HDMI|DISPLAYPORT|DIS PT)", T)
    if i:
        s.add("interfaz", dec(i.replace("DIS PT", "DisplayPort").replace("DISPLAYPORT", "DisplayPort")))
    if re.search(r"MICRO SD", T):
        s.add("lector", "microSD")
    w = f1(r"(\d{2,3})\s?W\b", T)
    if w:
        s.add("potencia", w + " W")
    c = f1(r"CAT\s?(\d[A]?)", T)
    if c:
        s.add("categoria", "Cat " + c)
    awg = f1(r"(\d{2})\s?AWG", T)
    if awg:
        s.add("calibre", awg + " AWG")


def ex_pad(T, s):
    m = re.search(r"(\d{2,3})\s?X\s?(\d{2,3})(?:\s?X\s?(\d(?:\.\d+)?))?", T)
    if m:
        s.add("medidas", f"{m.group(1)}×{m.group(2)}" + (f"×{dec(m.group(3))} mm" if m.group(3) else " mm"))
    z = f1(r"TAMANO ([SML])\b", T)
    if z:
        s.add("talla", z)
    if re.search(r"GAMING", T):
        s.add("uso", "Gaming")
    if re.search(r"RGB", T):
        s.add("rgb", "Sí", "RGB")


def ex_gaming(T, s):
    p = [l for l, rx in [("PC", r"\bPC\b"), ("Xbox", r"XBOX"), ("PS5", r"\bPS5\b"), ("PS4", r"\bPS4\b"), ("PlayStation", r"PLAYSTATION")]
         if re.search(rx, T)]
    if p:
        s.add("plataforma", ", ".join(p))
    c = conectividad(T)
    if c:
        s.add("conexion", c)


def ex_accesorio(T, s):
    v = f1(r"(\d\.\d{1,2})\s?(?:\"|INCH)", T)
    if v and re.search(r"WATCH|RELOJ|RING", T):
        s.add("pantalla", dec(v) + '"')
    if re.search(r"WATCH|RELOJ|PRESENTADOR|AUDIFON", T):
        c = conectividad(T)
        if c:
            s.add("conexion", c)
    l = f1(r"(\d+)\s?ANSI", T)
    if l:
        s.add("brillo", l + " lúmenes ANSI")


def extract(tipo, T, infer):
    s = Specs()
    if tipo in FIBRA_TIPOS:
        ex_fibra(T, s, tipo)
    elif tipo in ("discos-ssd", "memorias-ram", "pendrives"):
        ex_storage(T, s, tipo)
    elif tipo in ("audifonos", "parlantes", "microfonos"):
        ex_audio(T, s, tipo)
    elif tipo == "monitores":
        ex_monitor(T, s)
    elif tipo in ("laptops", "mini-pc-aio"):
        ex_laptop(T, s, infer)
    elif tipo == "tablets":
        ex_tablet(T, s)
    elif tipo == "impresoras":
        ex_impresora(T, s)
    elif tipo == "tintas-toner":
        ex_consumible(T, s)
    elif tipo == "ups":
        ex_ups(T, s)
    elif tipo == "pdu":
        ex_pdu(T, s)
    elif tipo in ("accesorios-ups", "bancos-baterias"):
        ex_ups_acc(T, s)
    elif tipo == "redes":
        ex_red(T, s)
    elif tipo == "mouse":
        ex_mouse(T, s)
    elif tipo in ("teclados", "combos"):
        ex_teclado(T, s)
    elif tipo == "cargadores":
        ex_carga(T, s)
    elif tipo == "bolsos-mochilas":
        ex_bolso(T, s)
    elif tipo == "camaras":
        ex_camara(T, s)
    elif tipo == "punto-venta":
        ex_pos(T, s)
    elif tipo == "energia-portatil":
        ex_energia_portatil(T, s)
    elif tipo == "componentes-pc":
        ex_comp(T, s)
    elif tipo == "cables-adaptadores":
        ex_cables(T, s)
    elif tipo == "mouse-pads":
        ex_pad(T, s)
    elif tipo == "gaming":
        ex_gaming(T, s)
    elif tipo in ("relojes", "proyectores", "accesorios"):
        ex_accesorio(T, s)
    return s


# --------------------------------------------------------------------------------------
# 6. Nombre limpio (title case inteligente)
# --------------------------------------------------------------------------------------
ACR = set("""UPS TUF XL MFP KVM LTE AIO PDU SSD HDD NVME HDMI FHD QHD UHD HD RGB LED LCD IPS VA TN OLED USB DP VGA ATX RAM ROM
DDR LAN WAN PTZ ANC PC TV AVR NEMA RJ45 RJ11 POE SAT POS APC UPC SC LC FO FTTH ODF OTB PLC ASU ADSS EBM ATS NFC AI OS TKL CPU
GPU PD SNMP AC DC BT MP GB TB MB KB IP ID SATA III TLC DIMM SODIMM LSZH LSHZ FRP ABS GEN HP MSI AOC SMA 3D 2K 4K 5G 1D 2D
DJ GPS SD II KX LX GYFXBY VRLA MIMO AMOLED PS5 PS4 CL ECC NFC UV WIFI WI-FI DVD CD HIFI""".split())
SMALL = set("de del la las el los y e o u para con sin por en a al x".split())
ACCENT = {
    "ANFITRION": "Anfitrión", "TONER": "Tóner", "INALAMBRICO": "Inalámbrico", "INALAMBRICOS": "Inalámbricos", "INALAMBRICA": "Inalámbrica",
    "INALAMBRICAS": "Inalámbricas", "ALAMBRICO": "Alámbrico", "ALAMBRICOS": "Alámbricos", "AUDIFONO": "Audífono",
    "AUDIFONOS": "Audífonos", "CAMARA": "Cámara", "CAMARAS": "Cámaras", "MECANICO": "Mecánico", "MECANICA": "Mecánica",
    "TERMICA": "Térmica", "TERMICO": "Térmico", "MONOCROMATICA": "Monocromática", "PORTATIL": "Portátil",
    "PORTATILES": "Portátiles", "OPTICO": "Óptico", "TECNOLOGICO": "Tecnológico", "MICROFONO": "Micrófono",
    "ESPANOL": "Español", "BATERIA": "Batería", "LAPIZ": "Lápiz", "ELECTRICO": "Eléctrico", "COMBINACION": "Combinación",
    "CANCELACION": "Cancelación", "CONEXION": "Conexión", "ALIMENTACION": "Alimentación", "MONITOREABLE": "Monitoreable",
    "BASICA": "Básica", "MODULO": "Módulo", "CODIGO": "Código", "MALETIN": "Maletín", "CLASICO": "Clásico",
    "ERGONOMICO": "Ergonómico", "HIBRIDO": "Híbrido", "DISPOSICION": "Disposición", "INGLES": "Inglés",
    "ANTIMICROBIANO": "Antimicrobiano", "ELECTRONICO": "Electrónico", "TELEFONO": "Teléfono", "LASER": "Láser",
    "PLASTICO": "Plástico", "METALICO": "Metálico", "MONOFASICO": "Monofásico", "MONOFASICA": "Monofásica",
    "TRIFASICO": "Trifásico", "TRIFASICA": "Trifásica", "EDICION": "Edición", "SUBLIMACION": "Sublimación",
    "MULTIFUNCION": "Multifunción", "ESTANDAR": "Estándar", "MAXIMA": "Máxima", "ESTEREO": "Estéreo", "RAPIDO": "Rápido",
    "TENSION": "Tensión", "TERMINACION": "Terminación", "OPTICA": "Óptica", "CAIMAN": "Caimán", "PERDIDA": "Pérdida",
    "CONVERSION": "Conversión", "ULTRALIGERO": "Ultraligero", "ILUMINACION": "Iluminación", "CORRIENTE": "Corriente",
    "SOLIDO": "Sólido", "PIXELES": "Píxeles", "DIAMETRO": "Diámetro", "NUMERICO": "Numérico", "ESTERILIZADO": "Esterilizado",
    "AUTOMATICO": "Automático", "TECNICO": "Técnico", "MAGNETICO": "Magnético", "VOLTAJE": "Voltaje",
}
TYPOS = {  # typos conocidos en la lista -> corrección (cada una se reporta en la revisión)
    "INALABRICO": "Inalámbrico", "TERRMICA": "Térmica", "MANTEMINIETO": "Mantenimiento", "EMPQAQUE": "Empaque",
    "WI-FW": "Wi-Fi", "OUDOOR": "Outdoor", "GAMINIG": "Gaming", "TRAVELELER": "Traveler", "WITHE": "White", "PZT": "PTZ",
    "IOOODPI": "1000 DPI", "INLAMBRICO": "Inalámbrico", "USD": "USB", "USBB": "USB", "PADGAMING": "Pad Gaming", "CARTRIGE": "Cartridge", "CABOS": "Cables", "USBW": "USB",
}
ABBREV = {  # abreviaturas de la lista que se expanden (no piden revisión, se reportan)
    "CBLS": "Cables", "ADPT": "Adaptador", "KYBD": "Teclado", "MSE": "Mouse", "BKPK": "Mochila",
}
BRAND_TOK = {norm(v): v for v in set(BRANDS.values())}
BRAND_TOK.update({"INTEL": "Intel", "AMD": "AMD", "NVIDIA": "NVIDIA", "RYZEN": "Ryzen", "RADEON": "Radeon", "GEFORCE": "GeForce",
                  "KLIPXTREME": "Klip Xtreme", "PLAYSTATION": "PlayStation", "SMARTWATCH": "Smartwatch"})
UNITS = [("GHZ", "GHz"), ("MHZ", "MHz"), ("HZ", "Hz"), ("MAH", "mAh"), ("WH", "Wh"), ("KWH", "kWh"), ("GB", "GB"), ("TB", "TB"),
         ("ML", "ml"), ("MM", "mm"), ("KVA", "kVA"), ("VA", "VA"), ("MBPS", "Mbps"), ("DPI", "DPI"), ("FO", "FO"),
         ("MB/S", "MB/s"), ("GB/S", "GB/s"), ("KMS", "km"), ("KM", "km")]
UNIT_RX = re.compile(r"^(\d+(?:[.,]\d+)?)(" + "|".join(re.escape(u) for u, _ in UNITS) + r")$", re.I)
UNIT_MAP = dict(UNITS)
UNIT_MAP.update({"V": "V", "W": "W", "A": "A"})


def is_model(tok):
    return bool(re.search(r"\d", tok) and re.search(r"[A-Za-z]", tok))


def unit_token(core):
    m = UNIT_RX.match(core)
    return m.group(1) + " " + UNIT_MAP[m.group(2).upper()] if m else None


class Fixes:
    """Acumula las correcciones de typos aplicadas (se reportan en la revisión)."""
    def __init__(self):
        self.items = []


FIXES = Fixes()
_CUR = {"sku": ""}


def title_token(tok, first=False):
    if re.search(r"[-–/]", tok) and not is_model(tok) and not re.fullmatch(r"[\d.,\-–/]+", tok):
        core0 = re.sub(r"^[(\"\[]+|[)\",.;:\]]+$", "", tok)
        if strip_acc(core0).upper() in TYPOS or strip_acc(core0).upper() in ABBREV:
            pass
        elif strip_acc(core0).upper() in ACR:
            return tok.upper() if strip_acc(core0).upper() != "WI-FI" else tok.replace(core0, "Wi-Fi")
        else:
            parts = re.split(r"([-–/])", tok)
            if all(p in "-–/" or strip_acc(re.sub(r"[^A-Za-z]", "", p)).upper() in ACR for p in parts if p):
                return tok.upper()
            out = [p if p in "-–/" else title_token(p, first=first and i == 0) for i, p in enumerate(parts)]
            return "".join(out)
    core = re.sub(r"^[(\"\[]+|[)\",.;:\]]+$", "", tok)
    if not core:
        return tok
    up = strip_acc(core).upper()
    pre = tok[:len(tok) - len(tok.lstrip("(\"["))]
    suf = tok[len(pre) + len(core):]
    if up in TYPOS:
        FIXES.items.append((_CUR["sku"], core, TYPOS[up], "typo"))
        return pre + TYPOS[up] + suf
    if up in ABBREV:
        FIXES.items.append((_CUR["sku"], core, ABBREV[up], "abrev"))
        return pre + ABBREV[up] + suf
    u = unit_token(core)
    if u:
        return pre + u + suf
    if re.fullmatch(r"[A-Za-z]{2}/[A-Za-z]{3}", core):
        return pre + core.upper() + suf
    m = re.fullmatch(r"(\d+)-(PORT|PORTS)", core, re.I)
    if m:
        return pre + m.group(1) + "-Port" + suf
    if is_model(core):
        return tok
    if up in ACR:
        return pre + up + suf
    if up == "WIFI":
        return pre + "Wi-Fi" + suf
    if up in BRAND_TOK:
        return pre + BRAND_TOK[up] + suf
    if up in ACCENT:
        return pre + (ACCENT[up] if (core.isupper() or first or core[0].isupper()) else ACCENT[up].lower()) + suf
    if re.fullmatch(r"[\d.,]+", core):
        return tok
    if core.isupper() or (core.islower() and first):
        t = core.lower()
        if not first and t in SMALL:
            return pre + t + suf
        return pre + t.capitalize() + suf
    if core.islower():
        return pre + (core if not first else core.capitalize()) + suf
    return tok


UNIT_PRE = re.compile(
    r"(?<![A-Za-z0-9.,])(?<![A-Za-z]-)(\d+(?:[.,]\d+)?)(GHZ|MHZ|HZ|MAH|KWH|WH|GB|TB|ML|MM|KVA|VA|MBPS|DPI|FO|V|W|(?<=\d\d)A)\b", re.I)


def pre_units(n, meters=False):
    n = re.sub(r",(?=[A-Za-z])", ", ", n)
    if meters:
        n = re.sub(r"(?<![A-Za-z0-9.,-])(\d+(?:[.,]\d+)?)M(?![\w-])", "\\1\u00a0m", n)
    n = re.sub(r"(?i)(\d(?:VA|W))-(?=\d)", r"\1 - ", n)
    def rep(m):
        u = m.group(2).upper()
        return f"{m.group(1)}\u00a0{UNIT_MAP.get(u, u)}"
    return UNIT_PRE.sub(rep, n)


def smart_title(text, sku="", meters=False):
    _CUR["sku"] = sku
    n = re.sub(r"(?i)\bDIS PT\b", "DisplayPort", re.sub(r"\s+", " ", text.strip()))
    n = pre_units(n, meters)
    n = re.sub(r"\s*[-,+]\s*$", "", n)
    n = re.sub(r"(?<=\w)- ", " – ", n)
    n = re.sub(r"(?i)\bTP[ -]?LINK\b", "TP-Link", n)
    n = re.sub(r"(?<=\d)\s?(MBPS|MBS)\b", " Mbps", n, flags=re.I)
    toks = n.split(" ")
    s = " ".join(title_token(t, first=(i == 0)) for i, t in enumerate(toks))
    s = re.sub(r"(?i)\bUSB-([ac])\b", lambda m: "USB-" + m.group(1).upper(), s)
    s = re.sub(r"(?i)\bcore (i[3579])\b", lambda m: "Core " + m.group(1).lower(), s)
    s = s.replace("Coretm", "Core™").replace("CORETM", "Core™")
    s = re.sub(r"Core™ (I[3579])\b", lambda m: "Core™ " + m.group(1).lower(), s)
    s = re.sub(r"(?i)\bTP[ -]link\b", "TP-Link", s)
    s = re.sub(r"\b(\d+) (?=FO\b)", r"\1 ", s)
    s = s.replace("\u00a0", " ")
    s = re.sub(r"\s{2,}", " ", s).strip(" ,-–")
    return s[:1].upper() + s[1:]


def strip_brand_words(name, brand):
    """Quita la marca (todas las apariciones) del nombre, para el título."""
    if not brand:
        return name
    forms = BRAND_NAME_FORMS.get(brand, [brand])
    forms = list(forms) + [brand]
    out = name
    for f in sorted(set(forms), key=len, reverse=True):
        out = re.sub(r"(?i)(?<![A-Za-z0-9])" + re.escape(f) + r"(?![A-Za-z0-9])\s*[-–:]?\s*", "", out)
    out = re.sub(r"\s{2,}", " ", out).strip(" -–,:")
    return out or name


def strip_leading_brand(name, brand):
    if not brand:
        return name
    forms = list(BRAND_NAME_FORMS.get(brand, [brand])) + [brand]
    for f in sorted(set(forms), key=len, reverse=True):
        o = re.sub(r"(?i)^\s*" + re.escape(f) + r"\b[\s\-–:]*", "", name, count=1)
        if o != name:
            return o.strip() or name
    return name


# --------------------------------------------------------------------------------------
# 7. Título corto de la tarjeta
# --------------------------------------------------------------------------------------
TIPO_WORD = {  # palabras que indican que el título ya nombra el tipo
    "ups": r"\bUPS\b", "monitores": r"\bMonitor", "laptops": r"\bLaptop|Notebook|Vivobook|Tablet", "mouse": r"\bMouse",
    "teclados": r"\bTeclado|Keyboard", "combos": r"\bCombo", "audifonos": r"Aud[ií]fon|Auricular|Headphone|Headset|Earbud",
    "parlantes": r"Parlante|Altavoz|Bocina|Speaker", "camaras": r"C[aá]mara|Timbre|Webcam|Monitor", "impresoras": r"Impresora|Printer|Plotter",
    "tintas-toner": r"Tinta|T[oó]ner|Cartucho|Cartridge|Botella|Cabezal|Printhead|Cinta", "redes": r"Router|Switch|Punto de acceso|Mesh|CPE|Access",
    "bolsos-mochilas": r"Mochila|Bolso|Malet[ií]n|Backpack|Funda|Organizador|Sleeve", "pdu": r"PDU|Regleta", "tablets": r"Tablet",
    "memorias-ram": r"Memoria|Memory", "discos-ssd": r"SSD|Disco|Drive|Enclosure", "pendrives": r"Pendrive|Flash|Drive|Memoria",
}
DANGLING = {"Full", "Intel", "AMD", "NVIDIA", "Core", "Ryzen", "Wi-Fi", "Dual", "Solid", "State"}
TRAIL = re.compile(r"(?i)[\s,;:–-]+(?:de|del|la|las|el|los|y|e|o|para|con|sin|por|en|a|al|x|\+)$")
CUT = re.compile(r"\s[-–]\s|,\s|;\s|\s\|\s|\s/\s")


def make_title(fullname, brand, tipo, color):
    t = strip_brand_words(fullname, brand)
    if color:
        crx = dict(COLORS).get(color, re.escape(color))
        crx = crx.replace(r"\bBK\b", "BK")
        t = re.sub(r"(?i)[\s,]*\bcolor\s+(?:" + crx + r")\b", "", t)
        t = re.sub(r"(?i)[\s,–-]+(?:" + crx + r")(?:[+/ ](?:" + "|".join(r for _, r in COLORS) + r"))*$", "", t)
    t = re.sub(r"\s{2,}", " ", t).strip(" ,-–")
    model = None
    mm = re.match(r"^((?:[A-Za-z0-9._/+-]+ ){0,2}[A-Za-z0-9._/+-]*\d[A-Za-z0-9._/+-]*) [-–] (.+)$", t)
    if mm and re.search(r"[A-Za-zÁ-ú]{4}", mm.group(2)):
        model, t = mm.group(1), mm.group(2)
        mc = CUT.search(t)
        if mc and mc.start() >= 8:
            t = t[:mc.start()]
    m = CUT.search(t)
    if m and m.start() >= 14:
        t = t[:m.start()]
    elif m and len(t) > 60:
        nxt = CUT.search(t, m.end())
        t = t[:nxt.start()] if nxt else t
    word = TIPO_WORD.get(tipo)
    singular = TIPOS[tipo][2]
    if word and not re.search(word, t, re.I):
        if tipo not in ("memorias-ram", "pendrives", "discos-ssd") or not re.search(r"(?i)\bGB\b|\bTB\b", t):
            t = f"{singular} {t}"
    elif tipo == "discos-ssd" and not re.search(TIPO_WORD["discos-ssd"], t, re.I):
        t = f"SSD {t}"
    if model:
        room = 59 - len(model)
        if len(t) > room:
            t = t[:room]
            t = t[:t.rfind(" ")] if " " in t else t
            t = TRAIL.sub("", t)
        t = f"{t} {model}"
    if len(t) > 60:
        cut = t[:60]
        cut = cut[:cut.rfind(" ")] if " " in cut[40:] else cut
        rest = t[len(cut):].strip()
        t = cut
        toks = t.split(" ")
        # no cortar en medio de una medida ("... 64" + "GB") ni de un término compuesto ("Full" + "HD")
        if len(toks) > 3 and ((re.fullmatch(r"[\d.,]+", toks[-1]) and re.match(r"(?i)(GB|TB|Hz|mm|ml|W|V|VA|MHz|GHz|FO|km|m)\b", rest))
                              or toks[-1] in DANGLING):
            t = " ".join(toks[:-1])
        while True:
            n = TRAIL.sub("", t)
            if n == t:
                break
            t = n
    t = re.sub(r"[\s,;:–-]+$", "", t)
    if t.count("(") > t.count(")"):
        t = t[:t.rfind("(")].rstrip(" ,;:–-")
    t = re.sub(r"(?i)\s+color$", "", t)
    t = dedupe_title(t, singular)
    return t[:1].upper() + t[1:]


def dedupe_title(t, singular):
    """Quita repeticiones que aparecen al anteponer el tipo ("Mouse Inalámbrico Mouse MS46WB")."""
    # 1) Si el prefijo de tipo añadido ya está contenido en el resto, dejar solo su primera palabra.
    if singular and t.lower().startswith(singular.lower() + " "):
        rest = t[len(singular):]
        words = [strip_acc(w.lower()) for w in re.findall(r"[^\W\d_]+", singular) if len(w) >= 4]
        need = words[1:]
        if need and all(re.search(r"\b" + re.escape(w) + r"\b", strip_acc(rest.lower())) for w in need):
            t = singular.split(" ")[0] + rest
    # 2) Secuencias repetidas de 1–3 palabras seguidas ("WIFI 6 2PK WIFI 6 2PK").
    t = re.sub(r"(?i)(?<!\S)((?:\S+\s+){1,2}\S+)\s+\1(?!\S)", r"\1", t)
    # 3) Palabras alfabéticas (≥ 4 letras) repetidas: se queda la primera.
    seen, out = set(), []
    for tok in t.split(" "):
        key = strip_acc(tok.lower()).strip(",.;:–-()")
        prev = out[-1].lower() if out else ""
        if key.isalpha() and len(key) >= 4 and key in seen and prev not in ("y", "and", "&", "+", "para", "con", "de"):
            continue
        if key.isalpha():
            seen.add(key)
        out.append(tok)
    return re.sub(r"\s{2,}", " ", " ".join(out)).strip(" ,-–")


# --------------------------------------------------------------------------------------
# 8. Construcción de productos
# --------------------------------------------------------------------------------------
def slugify(sku):
    s = strip_acc(sku).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "item"


def full_text(it):
    """Texto original más completo entre name y description."""
    n, d = it["name"].strip(), it["description"].strip()
    if d.lower().startswith(n.lower()) or n.lower() in d.lower():
        return d if len(d) >= len(n) else n
    if n.lower().startswith(d.lower()):
        return n
    return f"{n} — {d}"


def clip_chip(v):
    if len(v) > 24:
        v = re.split(r" \+ |, ", v)[0]
    return v


def build_products(items, fixes=None):
    infer = []
    prods = []
    for it in items:
        sku = re.sub(r"\s+", " ", it["sku"]).strip()
        src = full_text(it)
        # nombre completo: el name; si está truncado (prefijo de la description) usa la description
        nm = it["name"].strip()
        if it["_src"] == "supricom" and len(it["description"]) > len(nm) and it["description"].startswith(nm):
            nm = it["description"].strip()
        T = norm(nm if nm == it["description"].strip() else nm + " | " + it["description"])
        T = re.sub(r"\s+", " ", T)
        tipo = product_type(it, norm(nm))
        brand, motivo, brand_review = derive_brand(it)
        s = extract(tipo, T, infer)
        s_col = find_color(norm(nm)) if tipo not in ("tintas-toner",) and tipo not in FIBRA_TIPOS else None
        if s_col and "color" not in s:
            s.add("color", s_col)
        color = s.d["color"][1] if "color" in s.d else None
        pre = len(FIXES.items)
        full = smart_title(strip_leading_brand(nm, brand), sku, meters=tipo in FIBRA_TIPOS or tipo == "cables-adaptadores")
        full = re.sub(r"\bCabos\b", "Cables", full)
        typo_hits = [f for f in FIXES.items[pre:] if f[3] == "typo"]
        prods.append({
            "_it": it, "_tipo": tipo, "_sku": sku, "_src": src, "_brand": brand, "_motivo": motivo, "_full": full,
            "_specs": s, "_color": color, "_typos": typo_hits, "_brand_review": brand_review,
            "_text_nm": nm,
        })
    return prods, infer


def fold_tipos(prods):
    for p in prods:
        if p["_tipo"] == "tablets":  # una sola tablet: va con laptops, conservando su ilustración de tablet
            p["_tipo"], p["_family"] = "laptops", "tablet"
    counts = Counter(p["_tipo"] for p in prods)
    for p in prods:
        t = p["_tipo"]
        if t in FOLDABLE and counts[t] < MIN_TIPO:
            p["_tipo_orig"] = t
            p["_tipo"] = "accesorios"
    counts = Counter(p["_tipo"] for p in prods)
    if counts.get("accesorios", 0) and counts["accesorios"] < MIN_TIPO:
        pass


def finalize(prods):
    out = []
    seen = Counter()
    sku_count = Counter(p["_sku"].lower() for p in prods)
    slug_seen = Counter()
    for p in prods:
        it, tipo = p["_it"], p["_tipo"]
        s = p["_specs"]
        order = ORDER.get(tipo, [])
        keys = [k for k in order if k in s.d] + [k for k in s.d if k not in order and k != "color"]
        if "color" in s.d and "color" not in keys:
            keys.append("color")
        specs = [{"key": k, "label": s.d[k][0], "value": s.d[k][1]} for k in keys]
        chips = []
        for k in CHIPS.get(tipo, []):
            if k in s.d:
                v = s.d[k][2] or s.d[k][1]
                v = re.sub(r"\s*\(según lista\)$", "", v)
                v = clip_chip(v)
                if v not in chips:
                    chips.append(v)
            if len(chips) == 4:
                break
        base_id = slugify(p["_sku"])
        slug_seen[base_id] += 1
        pid = base_id if slug_seen[base_id] == 1 else f"{base_id}-{slug_seen[base_id]}"
        reasons = []
        brand = p["_brand"]
        if p["_brand_review"]:
            reasons.append("sin marca en el texto")
        if sku_count[p["_sku"].lower()] > 1:
            reasons.append("SKU duplicado en la lista")
        if p["_typos"]:
            reasons.append("typo corregido: " + ", ".join(f"{a}→{b}" for _, a, b, _k in p["_typos"]))
        if tipo == "otros":
            reasons.append("tipo no identificado")
        if any(v[1].endswith("(según lista)") for v in s.d.values()):
            reasons.append("RAM/disco inferidos de la convención 16/512 (marcados 'según lista')")
        title = make_title(p["_full"], brand, tipo, None if tipo == "tintas-toner" else p["_color"])
        prod = {
            "id": pid, "sku": p["_sku"], "brand": brand, "title": title, "fullName": p["_full"],
            "linea": it["category"], "tipo": tipo, "tipoLabel": TIPOS[tipo][0], "family": p.get("_family", TIPOS[tipo][1]),
            "specs": specs, "chips": chips,
        }
        if p["_color"]:
            prod["color"] = p["_color"]
        prod["source"] = p["_src"]
        review = bool(p["_brand_review"] or sku_count[p["_sku"].lower()] > 1 or p["_typos"] or tipo == "otros")
        if review:
            prod["review"] = True
        out.append((prod, reasons))
    return out


# --------------------------------------------------------------------------------------
# 9. Validación anti-precio
# --------------------------------------------------------------------------------------
PRICE_RX = [
    ("símbolo $", re.compile(r"\$")),
    ("USD con número", re.compile(r"(?i)\bUSD\s*\d|\d\s*USD\b")),
    ("Bs", re.compile(r"\bBs\b\.?", re.I)),
    ("precio", re.compile(r"precio", re.I)),
    ("decimal de 2 cifras aislado", re.compile(r"(?<![\d.,/\-A-Za-z])\d{1,6}[.,]\d{2}(?![\d])(?!\s*(?:[A-Za-z\"%°/]|x\b|×))")),
]


def strings_of(p):
    yield "id", p["id"]
    yield "sku", p["sku"]
    for k in ("brand", "title", "fullName", "tipo", "tipoLabel", "color", "source"):
        if p.get(k):
            yield k, p[k]
    for sp in p["specs"]:
        yield "spec:" + sp["key"], sp["value"]
    for c in p["chips"]:
        yield "chip", c


def price_scan(products):
    hits = []
    for p in products:
        for field, text in strings_of(p):
            if field in ("sku", "id"):
                continue
            for name, rx in PRICE_RX:
                m = rx.search(text)
                if m:
                    hits.append((p["id"], field, name, text[:90]))
    return hits


# --------------------------------------------------------------------------------------
# 10. Resumen
# --------------------------------------------------------------------------------------
LINEA_LABEL = {"energia": "Energía", "fibra": "Fibra óptica", "tecnologia": "Tecnología"}


def build_resumen(products):
    lineas = []
    for lid in ("energia", "fibra", "tecnologia"):
        ps = [p for p in products if p["linea"] == lid]
        c = Counter(p["tipo"] for p in ps)
        tipos = [{"slug": t, "label": TIPOS[t][0], "count": n, "family": TIPOS[t][1]}
                 for t, n in sorted(c.items(), key=lambda x: (-x[1], TIPOS[x[0]][0]))]
        lineas.append({"id": lid, "label": LINEA_LABEL[lid], "count": len(ps), "tipos": tipos})
    mc = Counter(p["brand"] for p in products if p["brand"])
    marcas = [{"name": n, "count": c} for n, c in sorted(mc.items(), key=lambda x: (-x[1], x[0].lower()))]
    dest = {}
    for lid in ("energia", "fibra", "tecnologia"):
        ps = [p for p in products if p["linea"] == lid and not p.get("review") and p["brand"]]
        ps.sort(key=lambda p: (-len(p["specs"]) - len(p["chips"]) * 0.01, p["id"]))
        pick, per = [], Counter()
        for p in ps:
            if per[p["tipo"]] >= 2:
                continue
            pick.append(p)
            per[p["tipo"]] += 1
            if len(pick) == 8:
                break
        dest[lid] = pick
    return {"total": len(products), "lineas": lineas, "marcas": marcas, "destacados": dest}


# --------------------------------------------------------------------------------------
# 11. Main
# --------------------------------------------------------------------------------------
def load_items():
    base = parse_ts(SRC / "catalogo.ts")
    sup = parse_ts(SRC / "catalogo-supricom.ts")
    for b in base:
        b["_src"] = "base"
    for b in sup:
        b["_src"] = "supricom"
    return base + sup


def build():
    items = load_items()
    FIXES.items.clear()
    prods, infer = build_products(items)
    fold_tipos(prods)
    final = finalize(prods)
    products = [p for p, _ in final]
    return items, final, products, infer


def main():
    items, final, products, infer = build()
    hits = price_scan(products)
    if hits:
        print("ERROR: patrón de precio en los datos generados; no se escribe nada:", file=sys.stderr)
        for h in hits:
            print("  ", h, file=sys.stderr)
        sys.exit(1)
    ids = [p["id"] for p in products]
    if len(set(ids)) != len(ids) or not all(re.fullmatch(r"[a-z0-9-]+", i) for i in ids):
        raise SystemExit("ERROR: ids no únicos o con caracteres inválidos")
    resumen = build_resumen(products)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "catalogo.json").write_text(json.dumps(products, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    (OUT / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=2), encoding="utf8")
    n_urls = write_sitemap(products, resumen)
    print(f"sitemap.xml: {n_urls} URLs")
    by = Counter(p["linea"] for p in products)
    n2 = sum(len(p["specs"]) - (1 if p.get("color") else 0) >= 2 for p in products)
    n3 = sum(len(p["specs"]) - (1 if p.get("color") else 0) >= 3 for p in products)
    print(f"OK: {len(products)} productos | por línea {dict(by)} | {len(set(p['tipo'] for p in products))} tipos | "
          f"{len(resumen['marcas'])} marcas | specs>=2: {n2} specs>=3: {n3} | review: {sum(1 for p in products if p.get('review'))}")


SITE = "https://wladimirsoluciones360.com"
PUBLIC = Path(__file__).resolve().parent.parent / "public"


def write_sitemap(products, resumen):
    """public/sitemap.xml: páginas fijas, una por línea y tipo, y una por producto (/catalogo/<id>)."""
    from datetime import date
    from xml.sax.saxutils import escape

    today = date.today().isoformat()
    urls = ["/", "/catalogo"]
    for l in resumen["lineas"]:
        urls.append(f"/catalogo?linea={l['id']}")
        urls += [f"/catalogo?linea={l['id']}&tipo={t['slug']}" for t in l["tipos"]]
    urls += [f"/catalogo/{p['id']}" for p in products]
    urls.append("/privacidad")
    body = "\n".join(f"  <url><loc>{escape(SITE + u)}</loc><lastmod>{today}</lastmod></url>" for u in urls)
    xml = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}\n</urlset>\n'
    (PUBLIC / "sitemap.xml").write_text(xml, encoding="utf8")
    return len(urls)


if __name__ == "__main__":
    main()
