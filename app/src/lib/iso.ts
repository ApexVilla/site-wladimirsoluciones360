/**
 * Kit isométrico: ilustraciones SVG generadas en código (sin imágenes ni libs).
 * Proyección: X=(x-y)·cos30  Y=(x+y)·sin30 - z. Caras visibles: arriba, "izq" (plano y=y+d) y "der" (plano x=x+w).
 * Porte de `design/iso-kit.mjs`, con dos cambios de rendimiento:
 *  - sin `<filter>` (los brillos son gradientes radiales);
 *  - la ilustración se encuadra sola (bounding box) para que las 22 familias queden centradas y del mismo tamaño.
 * El markup usa `__ID__` como marcador de ids; `IsoArt` lo sustituye por un id único (useId).
 */
import type { Family, Linea } from "@/data/types";
import { LINEAS } from "./lineas";

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;
const FACE = { top: "#2C4D78", left: "#173558", right: "#0E2441", edge: "#5E86B8" };
const W = 320;
const H = 240;
const f = (n: number) => +n.toFixed(2);

type Pt = [number, number];
type BoxOpts = { top?: string; left?: string; right?: string; stroke?: string };

function makeKit() {
  const bb = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const p = (x: number, y: number, z: number): Pt => {
    const X = f((x - y) * C30);
    const Y = f((x + y) * S30 - z);
    if (X < bb.x0) bb.x0 = X;
    if (X > bb.x1) bb.x1 = X;
    if (Y < bb.y0) bb.y0 = Y;
    if (Y > bb.y1) bb.y1 = Y;
    return [X, Y];
  };
  const poly = (pts: Pt[], fill: string, extra = "") =>
    `<polygon points="${pts.map((q) => q.join(",")).join(" ")}" fill="${fill}" ${extra}/>`;
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, o: BoxOpts = {}) => {
    const t = o.top ?? FACE.top;
    const l = o.left ?? FACE.left;
    const r = o.right ?? FACE.right;
    const st = o.stroke ?? FACE.edge;
    const e = `stroke="${st}" stroke-opacity=".45" stroke-width=".6" stroke-linejoin="round"`;
    return [
      poly([p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)], r, e),
      poly([p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)], l, e),
      poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], t, e),
    ].join("");
  };
  /** Detalles planos sobre la cara izquierda (u → +x, v ↑ z), en unidades del mundo. */
  const faceL = (x: number, y: number, d: number, z: number, inner: string) => {
    const [e, g] = p(x, y + d, z);
    return `<g transform="matrix(${f(C30)} ${f(S30)} 0 -1 ${e} ${g})">${inner}</g>`;
  };
  /** Idem sobre la cara derecha (u → -y). */
  const faceR = (x: number, y: number, w: number, d: number, z: number, inner: string) => {
    const [e, g] = p(x + w, y + d, z);
    return `<g transform="matrix(${f(C30)} ${f(-S30)} 0 -1 ${e} ${g})">${inner}</g>`;
  };
  /** Elipse (círculo si rx=ry) en un plano: "x" (x=cte), "y" (y=cte) o "z" (z=cte). */
  const ring = (plane: "x" | "y" | "z", c: [number, number, number], r: number, n = 28, r2 = r): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r2;
      pts.push(plane === "x" ? p(c[0], c[1] + u, c[2] + v) : plane === "y" ? p(c[0] + u, c[1], c[2] + v) : p(c[0] + u, c[1] + v, c[2]));
    }
    return pts;
  };
  const path = (pts: Pt[], stroke: string, w: number, extra = "") =>
    `<path d="M${pts.map((q) => q.join(",")).join(" L")}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const led = (q: Pt, c: string, r = 1.6) =>
    `<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${c}"/><circle cx="${q[0]}" cy="${q[1]}" r="${f(r * 2.4)}" fill="${c}" opacity=".22"/>`;
  const glow = (x: number, y: number, z: number, rx: number, ry: number, o = 0.5) => {
    const [X, Y] = p(x, y, z);
    return `<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${ry}" fill="url(#gw__ID__)" opacity="${o}"/>`;
  };
  return { p, poly, box, faceL, faceR, ring, path, led, glow, bb };
}
type Kit = ReturnType<typeof makeKit>;

const dark = "#0A1B33";

/* ---------------- familias base ---------------- */

/** UPS rack 2U sobre banco EBM (ups) o dos bancos de baterías (ebm). */
function upsBase(k: Kit, acc: string, ebm: boolean) {
  const { box, faceL } = k;
  const cells = (z: number) =>
    faceL(-64, -40, 84, z, `<rect x="5" y="5" width="118" height="16" rx="1.5" fill="${dark}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${10 + i * 13}" y="8" width="9" height="10" rx="1" fill="#4ADE9A" opacity="${0.3 + i * 0.09}"/>`).join("")}<rect x="0" y="26" width="128" height="1.4" fill="${acc}"/>`);
  let b = box(-64, -40, 0, 128, 84, 26, { top: "#22406a" }) + cells(0);
  if (ebm) {
    b += box(-64, -40, 26, 128, 84, 26, { top: "#22406a" }) + cells(26);
    return b;
  }
  b += box(-64, -40, 26, 128, 84, 26, { top: "#2E5486" });
  b += faceL(
    -64,
    -40,
    84,
    26,
    `<rect x="5" y="4" width="118" height="18" rx="2" fill="${dark}"/><rect x="10" y="7" width="34" height="12" rx="1" fill="#0F2B45"/><rect x="12" y="9" width="30" height="8" fill="${acc}" opacity=".95"/>${[0, 1, 2].map((i) => `<circle cx="${58 + i * 9}" cy="13" r="2.2" fill="${["#4ADE9A", "#4ADE9A", acc][i]}"/>`).join("")}${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${92 + i * 3.6}" y="7" width="1.6" height="12" fill="#264a78"/>`).join("")}<rect x="0" y="22" width="128" height="1.4" fill="${acc}"/>`,
  );
  return b;
}

function pdu(k: Kit, acc: string) {
  const { box, faceL } = k;
  return (
    box(-70, -8, 0, 150, 16, 24, { top: "#2C4D78" }) +
    faceL(-70, -8, 16, 0, `<rect x="0" y="0" width="150" height="2" fill="${acc}"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${8 + i * 17.5}" y="6" width="14" height="14" rx="2" fill="#07162B" stroke="${acc}" stroke-opacity=".7" stroke-width=".8"/><rect x="${12 + i * 17.5}" y="10" width="2.2" height="6" fill="${acc}"/><rect x="${17.5 + i * 17.5}" y="10" width="2.2" height="6" fill="${acc}"/>`).join("")}`)
  );
}

/** Carrete de fibra con hilo de luz. */
function carrete(k: Kit, acc: string) {
  const { p, ring, poly, led } = k;
  const R = 46;
  const Rd = 30;
  const cz = R;
  let b = poly(ring("x", [-32, 0, cz], R), "#16355a", `stroke="#5E86B8" stroke-opacity=".4"`);
  for (let i = 0; i <= 12; i++) b += poly(ring("x", [-26 + i * 4.3, 0, cz], Rd), i % 2 ? "#1B3F6A" : "#16355a", `stroke="${dark}" stroke-opacity=".5" stroke-width=".5"`);
  b += poly(ring("x", [32, 0, cz], R), "#244a7a", `stroke="#8BB0DE" stroke-opacity=".6"`);
  b += poly(ring("x", [32, 0, cz], 10), dark);
  b += poly(ring("x", [32, 0, cz], 3.5, 12), acc, `opacity=".9"`);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const A = p(32, Math.cos(a) * 12, cz + Math.sin(a) * 12);
    const B = p(32, Math.cos(a) * 40, cz + Math.sin(a) * 40);
    b += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${dark}" stroke-width="2.2" opacity=".6"/>`;
  }
  const pts = [p(32, 0, 14), p(50, 10, 0), p(70, 34, 0), p(60, 56, 0), p(84, 70, 0), p(104, 70, 0)];
  const d = `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]} S${pts[4]} ${pts[5]}`;
  b += `<path d="${d}" fill="none" stroke="${acc}" stroke-width="6" opacity=".3"/><path d="${d}" fill="none" stroke="url(#fb__ID__)" stroke-width="2.2" stroke-linecap="round"/>`;
  b += led(pts[5], "#fff", 2);
  return b;
}

/** Patch cord: espiras de cable con dos conectores. */
function patchcord(k: Kit, acc: string) {
  const { ring, path, box, p, led } = k;
  let b = "";
  for (let i = 0; i < 4; i++) b += path(ring("z", [0, 0, i * 3], 44 - i * 5, 40, 30 - i * 3), i % 2 ? "#2C4D78" : "#3A6196", 4.2, `stroke-opacity=".95"`);
  b += path(ring("z", [0, 0, 9], 22, 40, 14), acc, 1.2, `stroke-opacity=".6"`);
  b += box(40, 18, 0, 26, 12, 9, { top: "#8CA0BA", left: "#5C7090", right: "#3D4F6B" });
  b += box(40, -34, 0, 26, 12, 9, { top: "#8CA0BA", left: "#5C7090", right: "#3D4F6B" });
  b += led(p(68, 24, 4), acc, 2) + led(p(68, -28, 4), acc, 2);
  return b;
}

function conector(k: Kit, acc: string) {
  const { box, p, poly, ring, path, glow } = k;
  let b = box(-40, -12, 0, 62, 24, 22, { top: "#8CA0BA", left: "#5C7090", right: "#3D4F6B" });
  for (let i = 0; i <= 8; i++) b += poly(ring("x", [22 + i * 2.6, 0, 11], 6, 20), i % 2 ? "#E8EEF6" : "#C7D2E0", `stroke="#5C7090" stroke-width=".4"`);
  b += poly(ring("x", [44, 0, 11], 2.4, 12), acc);
  b += glow(48, 0, 11, 24, 14, 0.7);
  b += path([p(-40, 0, 11), p(-60, 20, 8), p(-70, 50, 0), p(-100, 90, 0)], acc, 3, `opacity=".9"`);
  return b;
}

/** Caja de empalme / ODF: tapa con puertos. */
function caja(k: Kit, acc: string) {
  const { box, faceL } = k;
  return (
    box(-54, -36, 0, 108, 72, 26, { top: "#2C4D78" }) +
    box(-48, -30, 26, 96, 60, 4, { top: "#37608F" }) +
    faceL(-54, -36, 72, 0, `<rect x="0" y="0" width="108" height="2" fill="${acc}"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${10 + i * 12.5}" cy="14" r="4.4" fill="${dark}" stroke="${acc}" stroke-width="1"/><circle cx="${10 + i * 12.5}" cy="14" r="1.5" fill="${acc}"/>`).join("")}`)
  );
}

function herramienta(k: Kit, acc: string) {
  const { box, faceL, path, p } = k;
  let b = box(-60, -12, 0, 78, 24, 16, { top: "#2C4D78" });
  b += faceL(-60, -12, 24, 0, `<rect x="6" y="5" width="50" height="6" rx="3" fill="${acc}" opacity=".9"/><rect x="62" y="3" width="8" height="10" fill="${dark}"/>`);
  b += box(18, -16, 0, 34, 32, 22, { top: "#8CA0BA", left: "#5C7090", right: "#3D4F6B" });
  b += box(52, -8, 8, 14, 16, 6, { top: "#E8EEF6", left: "#9FB0C8", right: "#6C7E9A" });
  b += path([p(66, 0, 11), p(80, 14, 4), p(90, 40, 0)], acc, 2.4);
  return b;
}

function monitor(k: Kit, acc: string) {
  const { box, faceL } = k;
  let b = box(-30, -16, 0, 60, 40, 4);
  b += box(-5, -4, 4, 10, 10, 52);
  b += box(-62, -6, 50, 124, 7, 66, { top: "#37608F" });
  b += faceL(
    -62,
    -6,
    7,
    50,
    `<rect x="3" y="3" width="118" height="60" fill="#06182C"/><path d="M8 50 L30 38 L48 44 L74 22 L96 30 L116 12" fill="none" stroke="${acc}" stroke-width="2"/><path d="M8 50 L30 38 L48 44 L74 22 L96 30 L116 12 L116 62 L8 62Z" fill="${acc}" opacity=".14"/>${[0, 1, 2, 3].map((i) => `<rect x="10" y="${8 + i * 6}" width="${28 - i * 4}" height="2.4" fill="#E0BD4F" opacity=".85"/>`).join("")}`,
  );
  return b;
}

function portatil(k: Kit, acc: string) {
  const { box, p, poly } = k;
  let b = box(-56, -34, 0, 112, 78, 5);
  b += poly([p(-52, -34, 5), p(52, -34, 5), p(52, -44, 82), p(-52, -44, 82)], "#06182C", `stroke="#5E86B8" stroke-opacity=".6"`);
  b += poly([p(-46, -35, 12), p(46, -35, 12), p(46, -44, 76), p(-46, -44, 76)], acc, `opacity=".15"`);
  b += `<path d="M${p(-44, -36, 18)} L${p(-20, -38, 34)} L${p(0, -38, 28)} L${p(26, -41, 54)} L${p(44, -42, 62)}" fill="none" stroke="${acc}" stroke-width="2"/>`;
  b += poly([p(-48, -20, 5.5), p(48, -20, 5.5), p(48, 6, 5.5), p(-48, 6, 5.5)], "#0E2441");
  return b;
}

function tablet(k: Kit, acc: string) {
  const { box, p, poly, led } = k;
  let b = box(-44, -32, 0, 88, 62, 5, { top: "#37608F" });
  b += poly([p(-39, -27, 5.2), p(39, -27, 5.2), p(39, 25, 5.2), p(-39, 25, 5.2)], "#06182C");
  b += poly([p(-39, -27, 5.3), p(39, -27, 5.3), p(39, 25, 5.3), p(-39, 25, 5.3)], acc, `opacity=".12"`);
  b += `<path d="M${p(-32, 18, 5.4)} L${p(-14, 6, 5.4)} L${p(2, 10, 5.4)} L${p(20, -8, 5.4)} L${p(32, -14, 5.4)}" fill="none" stroke="${acc}" stroke-width="2"/>`;
  b += led(p(0, 28, 5.4), acc, 1.2);
  return b;
}

function teclado(k: Kit, acc: string) {
  const { box, p, poly } = k;
  let b = box(-76, -26, 0, 152, 52, 7, { top: "#22406a" });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 11; c++) {
      const x = -70 + c * 13.2;
      const y = -21 + r * 11.6;
      const wide = r === 3 && c >= 2 && c <= 7;
      if (r === 3 && c > 2 && c <= 7) continue;
      const w = wide ? 5 * 13.2 + 9.4 : 10;
      const hot = (r + c) % 7 === 0;
      b += poly([p(x, y, 7.6), p(x + w, y, 7.6), p(x + w, y + 8.6, 7.6), p(x, y + 8.6, 7.6)], hot ? acc : "#3A6196", `opacity="${hot ? 0.9 : 1}" stroke="${dark}" stroke-opacity=".5" stroke-width=".5"`);
    }
  }
  return b;
}

/** Elipse extruida (mouse, base de cilindros). */
function slab(k: Kit, c: [number, number], z0: number, h: number, rx: number, ry: number, c1: string, c2: string, steps = 8) {
  const { ring, poly } = k;
  let b = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    b += poly(ring("z", [c[0], c[1], z0 + h * t], rx, 28, ry), i === steps ? c2 : c1, i === steps ? `stroke="#8BB0DE" stroke-opacity=".5" stroke-width=".6"` : `stroke="${dark}" stroke-opacity=".25" stroke-width=".4"`);
  }
  return b;
}

function mouse(k: Kit, acc: string) {
  const { p, path, poly, ring } = k;
  let b = slab(k, [0, 0], 0, 16, 24, 38, "#1B3F6A", "#2C4D78", 9);
  b += path([p(-24, -4, 16), p(24, -4, 16)], dark, 1.2, `opacity=".7"`);
  b += path([p(0, -4, 16), p(0, -38, 16)], dark, 1.2, `opacity=".7"`);
  b += poly(ring("z", [0, -18, 16.4], 3, 14, 7), acc);
  b += path([p(-18, 24, 16), p(18, 24, 16)], acc, 1.4, `opacity=".6"`);
  return b;
}

function audio(k: Kit, acc: string) {
  const { ring, poly, path, p } = k;
  let b = path([p(0, -38, 30), p(0, -34, 52), p(0, -16, 76), p(0, 0, 80), p(0, 16, 76), p(0, 34, 52), p(0, 38, 30)], "#2C4D78", 8);
  b += path([p(0, -38, 30), p(0, -34, 52), p(0, -16, 76), p(0, 0, 80), p(0, 16, 76), p(0, 34, 52), p(0, 38, 30)], acc, 1.4, `opacity=".7"`);
  for (const sgn of [-1, 1]) {
    const y0 = sgn * 38;
    for (let i = 0; i <= 6; i++) b += poly(ring("y", [0, y0 + (sgn > 0 ? i : -i) * 1.6, 26], 22, 24), i === 6 ? "#2E5486" : "#173558", `stroke="${dark}" stroke-opacity=".4" stroke-width=".5"`);
    b += poly(ring("y", [0, y0 + sgn * 12, 26], 10, 18), dark);
  }
  b += poly(ring("y", [0, 52, 26], 4, 10), acc, `opacity=".9"`);
  return b;
}

function camara(k: Kit, acc: string) {
  const { box, ring, poly, led, p } = k;
  let b = box(-36, -18, 0, 72, 40, 36);
  b += box(-10, -12, 36, 30, 26, 6, { top: "#37608F" });
  for (let i = 0; i <= 5; i++) b += poly(ring("y", [4, 22 + i * 2, 18], 15 - i * 0.6, 26), i === 5 ? "#0A1B33" : "#22406a", `stroke="#8BB0DE" stroke-opacity=".35" stroke-width=".5"`);
  b += poly(ring("y", [4, 33, 18], 6, 20), "#0F2B45") + poly(ring("y", [4, 33.4, 18], 2.4, 12), acc);
  b += led(p(-26, 24, 30), acc, 1.6);
  return b;
}

function almacenamiento(k: Kit, acc: string) {
  const { box, faceL, p, poly } = k;
  let b = box(-46, -32, 0, 92, 64, 12, { top: "#2C4D78" });
  b += poly([p(-36, -22, 12.2), p(8, -22, 12.2), p(8, 14, 12.2), p(-36, 14, 12.2)], "#37608F", `stroke="${acc}" stroke-opacity=".6" stroke-width=".7"`);
  b += faceL(-46, -32, 64, 0, `<rect x="6" y="4" width="20" height="3" fill="${acc}"/><circle cx="82" cy="6" r="2.2" fill="${acc}"/><rect x="60" y="4" width="14" height="3" fill="${dark}"/>`);
  return b;
}

function memoria(k: Kit, acc: string) {
  const { box, faceL } = k;
  return (
    box(-56, -4, 0, 112, 5, 40, { top: "#37608F", left: "#1B5E4A", right: "#0F3A30" }) +
    faceL(-56, -4, 5, 0, `${Array.from({ length: 4 }, (_, i) => `<rect x="${12 + i * 24}" y="12" width="18" height="22" rx="1.5" fill="${dark}" stroke="${acc}" stroke-opacity=".6" stroke-width=".7"/>`).join("")}<rect x="0" y="0" width="112" height="5" fill="#E0BD4F" opacity=".9"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${3 + i * 5}" y="0" width="1.6" height="5" fill="#0B1F3A" opacity=".55"/>`).join("")}`)
  );
}

function impresora(k: Kit, acc: string) {
  const { box, faceL, p, poly, led } = k;
  let b = box(-58, -36, 0, 116, 76, 28, { top: "#2C4D78" });
  b += box(-46, -30, 28, 92, 50, 8, { top: "#37608F" });
  b += poly([p(-34, -26, 36.2), p(34, -26, 36.2), p(34, -4, 52), p(-34, -4, 52)], "#E8EEF6", `opacity=".92"`);
  b += poly([p(-34, 24, 8), p(34, 24, 8), p(34, 40, 8), p(-34, 40, 8)], "#E8EEF6", `opacity=".9"`);
  b += faceL(-58, -36, 76, 0, `<rect x="8" y="9" width="62" height="5" rx="1" fill="${dark}"/><rect x="88" y="8" width="14" height="8" rx="1" fill="${dark}"/>`);
  b += led(p(-40, 40, 20), acc, 1.8);
  return b;
}

function tinta(k: Kit, acc: string) {
  const { box, faceL } = k;
  const cols = ["#22C7DD", "#E0568C", "#E0BD4F", "#0A1B33"];
  let b = "";
  cols.forEach((c, i) => {
    const x = -64 + i * 34;
    b += box(x, -14, 0, 28, 24, 34 + (i % 2) * 6, { top: "#2C4D78" });
    b += faceL(x, -14, 24, 0, `<rect x="3" y="14" width="22" height="9" rx="1" fill="${c}"/><rect x="3" y="26" width="22" height="2" fill="${acc}" opacity=".8"/>`);
  });
  return b;
}

function red(k: Kit, acc: string) {
  const { box, faceL, p, led } = k;
  let b = box(-50, -22, 0, 100, 44, 12, { top: "#2C4D78" });
  b += box(-46, -22, 12, 4, 4, 52, { top: "#37608F" }) + box(40, -22, 12, 4, 4, 52, { top: "#37608F" });
  b += box(-4, -22, 12, 4, 4, 40, { top: "#37608F" });
  b += faceL(-50, -22, 44, 0, `<rect x="6" y="3" width="88" height="6" rx="1" fill="${dark}"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="${14 + i * 12}" cy="6" r="1.8" fill="${i < 4 ? "#4ADE9A" : acc}"/>`).join("")}`);
  b += led(p(-46, -20, 66), acc, 1.8) + led(p(44, -20, 66), acc, 1.8);
  return b;
}

function mochila(k: Kit, acc: string) {
  const { box, faceL, path, p } = k;
  let b = box(-34, -16, 0, 68, 44, 74, { top: "#37608F" });
  b += box(-28, 28, 0, 56, 10, 34, { top: "#2C4D78", left: "#1B3F6A" });
  b += faceL(-28, 28, 10, 0, `<rect x="2" y="30" width="52" height="1.6" fill="${acc}"/><rect x="22" y="26" width="12" height="7" rx="1.5" fill="${acc}" opacity=".9"/>`);
  b += faceL(-34, -16, 44, 0, `<rect x="2" y="60" width="64" height="1.6" fill="${acc}" opacity=".8"/>`);
  b += path([p(-10, 4, 74), p(-10, 4, 84), p(10, 4, 84), p(10, 4, 74)], "#5E86B8", 3);
  return b;
}

function componente(k: Kit, acc: string) {
  const { box, p, poly } = k;
  let b = "";
  for (let i = 0; i < 6; i++) {
    b += box(-34 + i * 12.4, 40, 1, 5, 7, 2, { top: "#E0BD4F", left: "#B8962E", right: "#8A6F1E" });
    b += box(40, -34 + i * 12.4, 1, 7, 5, 2, { top: "#E0BD4F", left: "#B8962E", right: "#8A6F1E" });
  }
  b += box(-40, -40, 0, 80, 80, 10, { top: "#2C4D78" });
  b += poly([p(-26, -26, 10.2), p(26, -26, 10.2), p(26, 26, 10.2), p(-26, 26, 10.2)], "#06182C", `stroke="${acc}" stroke-opacity=".7" stroke-width=".8"`);
  b += poly([p(-12, -12, 10.4), p(12, -12, 10.4), p(12, 12, 10.4), p(-12, 12, 10.4)], acc, `opacity=".85"`);
  return b;
}

const BUILDERS: Record<Family, (k: Kit, acc: string) => string> = {
  ups: (k, a) => upsBase(k, a, false),
  ebm: (k, a) => upsBase(k, a, true),
  pdu,
  carrete,
  patchcord,
  conector,
  caja,
  herramienta,
  monitor,
  portatil,
  tablet,
  teclado,
  mouse,
  audio,
  camara,
  almacenamiento,
  memoria,
  impresora,
  tinta,
  red,
  mochila,
  componente,
};

/** Rejilla de suelo isométrica (fija, centrada). */
function grid(acc: string) {
  const o = { x: 160, y: 150 };
  const q = (x: number, y: number): Pt => [f(o.x + (x - y) * C30), f(o.y + (x + y) * S30)];
  let g = "";
  for (let i = -7; i <= 7; i++) {
    const a = q(i * 20, -140);
    const b = q(i * 20, 140);
    const c = q(-140, i * 20);
    const d = q(140, i * 20);
    g += `<path d="M${a} L${b} M${c} L${d}"/>`;
  }
  return `<g stroke="${acc}" stroke-opacity=".10" stroke-width=".7" fill="none">${g}</g>`;
}

const cache = new Map<string, string>();

/** Markup interno del SVG (viewBox 0 0 320 240). Contiene `__ID__` como marcador de ids. */
export function renderIso(family: Family, linea: Linea, size: "sm" | "lg" = "sm"): string {
  const ck = `${family}|${linea}|${size}`;
  const hit = cache.get(ck);
  if (hit) return hit;
  const acc = LINEAS[linea].accent;
  const k = makeKit();
  const body = BUILDERS[family](k, acc);
  const { x0, y0, x1, y1 } = k.bb;
  const w = x1 - x0;
  const h = y1 - y0;
  const maxW = size === "lg" ? 232 : 216;
  const maxH = size === "lg" ? 150 : 138;
  const s = Math.min(maxW / w, maxH / h, 1.7);
  const cx = W / 2;
  const cy = 122;
  const tx = f(cx - ((x0 + x1) / 2) * s);
  const ty = f(cy - ((y0 + y1) / 2) * s);
  const sx = (x0 + x1) / 2;
  const sy = y1 - 3;
  const defs = `<defs>
<radialGradient id="st__ID__" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#1B3E68"/><stop offset="1" stop-color="#071426"/></radialGradient>
<radialGradient id="gw__ID__"><stop offset="0" stop-color="${acc}" stop-opacity=".75"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient>
<radialGradient id="sh__ID__"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="fb__ID__" x1="0" x2="1"><stop offset="0" stop-color="${acc}" stop-opacity="0"/><stop offset=".5" stop-color="${acc}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`;
  const shadow = `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(w * 0.62)}" ry="${f(Math.max(10, w * 0.13))}" fill="url(#sh__ID__)"/>`;
  const out = `${defs}<rect width="${W}" height="${H}" fill="url(#st__ID__)"/>${grid(acc)}<g transform="translate(${tx} ${ty}) scale(${f(s)})">${shadow}${body}</g>`;
  cache.set(ck, out);
  return out;
}

export const ISO_VIEWBOX = `0 0 ${W} ${H}`;

/** Textos alternativos por familia (para `title` del detalle). */
export const FAMILY_LABEL: Record<Family, string> = {
  ups: "UPS",
  ebm: "banco de baterías",
  pdu: "regleta PDU",
  carrete: "carrete de fibra óptica",
  patchcord: "patch cord",
  conector: "conector de fibra",
  caja: "caja o ODF",
  herramienta: "herramienta de fibra",
  monitor: "monitor",
  portatil: "portátil",
  tablet: "tablet",
  teclado: "teclado",
  mouse: "mouse",
  audio: "audífonos",
  camara: "cámara",
  almacenamiento: "unidad de almacenamiento",
  memoria: "memoria",
  impresora: "impresora",
  tinta: "cartuchos de tinta",
  red: "equipo de red",
  mochila: "mochila",
  componente: "componente",
};
