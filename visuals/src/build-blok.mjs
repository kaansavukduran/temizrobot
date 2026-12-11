// Şekil 2 · Blok şema: güç akışı ve sinyal akışı.
// Çalıştır: node visuals/src/build-blok.mjs [--dark]
// Modüller bir test tahtası üstünde durur. Kablolar tahta yüzeyinde akar.
// Kırmızı = pil gücü (VBAT, 9,0–12,6 V). Yeşil düz = 5 V. Yeşil noktalı = 3,3 V. Mavi = sinyal.
// Bağlantılar PLAN.md B4 (güç) ve B5 (pin haritası) ile aynıdır.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geriHtml } from "./geri.mjs";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { byCode } from "./parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--dark") ? "dark" : "light";
const WIDTH = 760;
const HEIGHT = 380;

const BOARD = { x: -14, y: 0, w: 668, d: 312, r: 8 };
const P = k.fitProjection([...k.boxCorners(BOARD, -10, 0), [BOARD.x, BOARD.y, 30], [BOARD.x + BOARD.w, BOARD.y, 30]], WIDTH, HEIGHT, { pad: 14, azimuth: 90, elevation: 58 });
const at = (p) => k.iso(p, P);
const S = (paths, style = {}) => k.solidSvg(paths, { tone: "mid", ...style });
const L = (d, style = {}) => k.lineSvg(d, style);
const D = (pts, style = {}) => k.dotsSvg(pts, { size: 0.45, ...style });
const depth = (p) => k.depthOf(p, P);
const ZW = 0.25;

// ---------- Modüller ----------
const M = {
  CHG: { code: "P12", cx: 30, cy: 40, w: 36, d: 26, h: 14, name: "Şarj adaptörü" },
  BAT: { code: "P10", cx: 98, cy: 40, w: 58, d: 42, h: 20, name: "3 hücre + pil yuvası (P09)" },
  BMS: { code: "P11", cx: 166, cy: 40, w: 30, d: 22, h: 4, name: "BMS" },
  XT: { code: "P16", cx: 211, cy: 40, w: 16, d: 10, h: 8, name: "XT60" },
  FUSE: { code: "P14", cx: 250, cy: 40, w: 24, d: 10, h: 10, name: "Sigorta 5 A" },
  SW: { code: "P15", cx: 290, cy: 40, w: 14, d: 18, h: 12, name: "Anahtar" },
  BUCK: { code: "P13", cx: 340, cy: 105, w: 22, d: 18, h: 6, name: "Buck 5,0 V" },
  DIV: { code: "P22", cx: 400, cy: 105, w: 16, d: 8, h: 3, name: "Bölücü 100k/33k" },
  ESP: { code: "P01", cx: 340, cy: 190, w: 64, d: 30, h: 7, name: "ESP32" },
  TB: { code: "P02", cx: 470, cy: 175, w: 24, d: 22, h: 8, name: "TB6612" },
  ML: { code: "P03", cx: 470, cy: 262, w: 26, d: 12, h: 12, name: "Sol motor" },
  MR: { code: "P03", cx: 520, cy: 262, w: 26, d: 12, h: 12, name: "Sağ motor" },
  FAN: { code: "P17", cx: 560, cy: 175, w: 40, d: 40, h: 14, name: "Fan" },
  BR: { code: "P18", cx: 618, cy: 175, w: 16, d: 16, h: 20, name: "Fırça motoru" },
  MOS1: { code: "P20", cx: 560, cy: 255, w: 12, d: 8, h: 14, name: "Fan MOSFET" },
  MOS2: { code: "P20", cx: 618, cy: 255, w: 12, d: 8, h: 14, name: "Fırça MOSFET" },
  TOF1: { code: "P06", cx: 160, cy: 270, w: 16, d: 12, h: 3, name: "ToF ön" },
  TOF2: { code: "P06", cx: 205, cy: 270, w: 16, d: 12, h: 3, name: "ToF sol" },
  TOF3: { code: "P06", cx: 250, cy: 270, w: 16, d: 12, h: 3, name: "ToF sağ" },
  CL1: { code: "P07", cx: 150, cy: 192, w: 24, d: 10, h: 3, name: "Uçurum sol" },
  CL2: { code: "P07", cx: 200, cy: 192, w: 24, d: 10, h: 3, name: "Uçurum sağ" },
  BU1: { code: "P08", cx: 150, cy: 128, w: 18, d: 9, h: 8, name: "Tampon sol" },
  BU2: { code: "P08", cx: 200, cy: 128, w: 18, d: 9, h: 8, name: "Tampon sağ" },
};
for (const [id, m] of Object.entries(M)) if (!["ESP", "BAT", "FAN"].includes(id)) { m.w *= 1.4; m.d *= 1.4; }
for (const m of Object.values(M)) m.plan = { x: m.cx - m.w / 2, y: m.cy - m.d / 2, w: m.w, d: m.d, r: Math.min(2, m.w / 6, m.d / 6) };
const port = (id, side, t = 0.5) => {
  const m = M[id];
  const { x, y, w, d } = m.plan;
  if (side === "n") return [x + w * t, y];
  if (side === "s") return [x + w * t, y + d];
  if (side === "w") return [x, y + d * t];
  return [x + w, y + d * t];
};
const BUS = { x: 304, y: 37.5, w: 324, d: 5, r: 1 };
const busAt = (x) => [x, BUS.y + BUS.d];

// ---------- Kablolar ----------
// kind: vbat | v5 | v3 | sig. pts: [x, y] noktaları (kaynaktan hedefe). ids: bağlı modüller.
const W = [];
const wire = (kind, ids, label, pts, extra = {}) => W.push({ kind, ids, label, pts, ...extra });
const VB = "VBAT (9,0–12,6 V)";
wire("vbat", ["BAT", "BMS"], `${VB}: pil → BMS (B−, B1, B2, B+)`, [port("BAT", "e"), port("BMS", "w")]);
wire("vbat", ["BMS", "XT"], `${VB}: BMS P+ → XT60`, [port("BMS", "e"), port("XT", "w")]);
wire("vbat", ["XT", "FUSE"], `${VB}: XT60 → sigorta`, [port("XT", "e"), port("FUSE", "w")]);
wire("vbat", ["FUSE", "SW"], `${VB}: sigorta → anahtar`, [port("FUSE", "e"), port("SW", "w")]);
wire("vbat", ["SW", "BUS"], `${VB}: anahtar → ana güç hattı`, [port("SW", "e"), [BUS.x, 40]]);
wire("vbat", ["CHG", "BAT"], "Şarj: 12,6 V, sadece şarj sırasında takılı", [port("CHG", "e"), port("BAT", "w")], { dashed: true });
wire("vbat", ["BUS", "BUCK"], `${VB} → buck girişi`, [busAt(340), port("BUCK", "n")]);
wire("vbat", ["BUS", "DIV"], `${VB} → bölücü (pil ölçümü)`, [busAt(400), port("DIV", "n")]);
wire("vbat", ["BUS", "TB"], `${VB} → TB6612 VM (motor gücü)`, [busAt(470), port("TB", "n")]);
wire("vbat", ["BUS", "FAN"], `${VB} → fan artı ucu`, [busAt(560), port("FAN", "n")]);
wire("vbat", ["BUS", "BR"], `${VB} → fırça motoru artı ucu`, [busAt(618), port("BR", "n")]);
wire("vbat", ["TB", "ML"], "TB6612 AO1/AO2 → sol motor", [port("TB", "s", 0.3), [port("TB", "s", 0.3)[0], 236], [470, 236], port("ML", "n")]);
wire("vbat", ["TB", "MR"], "TB6612 BO1/BO2 → sağ motor", [port("TB", "s", 0.7), [port("TB", "s", 0.7)[0], 236], [520, 236], port("MR", "n")]);
wire("vbat", ["FAN", "MOS1"], "Fan eksi ucu → MOSFET drain (1N5819 diyot fana ters paralel)", [port("FAN", "s"), port("MOS1", "n")]);
wire("vbat", ["BR", "MOS2"], "Fırça eksi ucu → MOSFET drain (1N5819 diyot motora ters paralel)", [port("BR", "s"), port("MOS2", "n")]);

wire("v5", ["BUCK", "ESP"], "5,0 V: buck → ESP32 VIN (5V pini)", [port("BUCK", "s"), port("ESP", "n", 0.5)]);
wire("v5", ["BUCK", "CL1", "CL2"], "5,0 V: buck → uçurum sensörleri VCC (B4). Açık soru S1: 3,3 V önerisi", [port("BUCK", "w", 0.7), [300, port("BUCK", "w", 0.7)[1]], [300, 162], [M.CL1.cx, 162], port("CL1", "n")]);
wire("v5", ["BUCK", "CL2"], "5,0 V: buck → uçurum sensörü sağ", [[M.CL2.cx, 162], port("CL2", "n")], { bare: "start" });

wire("v3", ["ESP", "TB"], "3,3 V: ESP32 3V3 → TB6612 VCC ve STBY", [port("ESP", "e", 0.2), [420, M.ESP.plan.y + 6], [420, port("TB", "w", 0.3)[1]], port("TB", "w", 0.3)]);
wire("v3", ["ESP", "TOF1", "TOF2", "TOF3"], "3,3 V: ESP32 3V3 → VL53L0X VIN (×3)", [port("ESP", "s", 0.15), [M.ESP.plan.x + 9.6, 242], [M.TOF1.cx - 4, 242], [M.TOF1.cx - 4, M.TOF1.plan.y]]);
wire("v3", ["TOF2"], "3,3 V → ToF sol", [[M.TOF2.cx - 4, 242], [M.TOF2.cx - 4, M.TOF2.plan.y]], { bare: "start" });
wire("v3", ["TOF3"], "3,3 V → ToF sağ", [[M.TOF3.cx - 4, 242], [M.TOF3.cx - 4, M.TOF3.plan.y]], { bare: "start" });
wire("v3", ["ESP", "ML", "MR"], "3,3 V: ESP32 3V3 → enkoder kartları", [port("ESP", "s", 0.6), [M.ESP.plan.x + 38.4, 292], [500, 292], [500, 262], port("ML", "e")]);
wire("v3", ["MR"], "3,3 V → sağ enkoder", [[500, 262], port("MR", "w")], { bare: "start" });

wire("sig", ["ESP", "TB"], "GPIO25, 26, 27 → AIN1, AIN2, PWMA (sol motor)", [port("ESP", "e", 0.45), port("TB", "w", 0.55).map((v, i) => (i ? M.ESP.plan.y + 13.5 : v))]);
wire("sig", ["ESP", "TB"], "GPIO14, 13, 23 → BIN1, BIN2, PWMB (sağ motor)", [port("ESP", "e", 0.65), [440, M.ESP.plan.y + 19.5], [440, port("TB", "w", 0.85)[1]], port("TB", "w", 0.85)]);
wire("sig", ["ML", "ESP"], "Sol enkoder A → GPIO34", [port("ML", "w", 0.5), [430, 262], [430, 202], [M.ESP.plan.x + M.ESP.w, 202]]);
wire("sig", ["ESP", "MOS1"], "GPIO33 → fan MOSFET kapısı (100 Ω seri, 10 kΩ GND'ye)", [port("ESP", "s", 0.8), [M.ESP.plan.x + 51.2, 302], [556, 302], [556, M.MOS1.plan.y + M.MOS1.d]]);
wire("sig", ["ESP", "MOS2"], "GPIO5 → fırça MOSFET kapısı (100 Ω seri, 10 kΩ GND'ye)", [port("ESP", "s", 0.9), [M.ESP.plan.x + 57.6, 298], [614, 298], [614, M.MOS2.plan.y + M.MOS2.d]]);
wire("sig", ["MR", "ESP"], "Sağ enkoder A → GPIO36", [port("MR", "s", 0.5), [520, 286], [M.ESP.plan.x + 44.8, 286], [M.ESP.plan.x + 44.8, M.ESP.plan.y + M.ESP.d]]);
wire("sig", ["DIV", "ESP"], "Bölücü orta noktası → GPIO32 (ADC1)", [port("DIV", "s"), [400, 150], [M.ESP.plan.x + 57.6, 150], [M.ESP.plan.x + 57.6, M.ESP.plan.y]]);
wire("sig", ["ESP", "TOF1", "TOF2", "TOF3"], "I2C: GPIO21 SDA, GPIO22 SCL. XSHUT: GPIO16 ön, GPIO17 sol, GPIO4 sağ", [port("ESP", "w", 0.6), [280, port("ESP", "w", 0.6)[1]], [280, 252], [M.TOF1.cx + 4, 252], [M.TOF1.cx + 4, M.TOF1.plan.y]]);
wire("sig", ["TOF2"], "I2C → ToF sol", [[M.TOF2.cx + 4, 252], [M.TOF2.cx + 4, M.TOF2.plan.y]], { bare: "start" });
wire("sig", ["TOF3"], "I2C → ToF sağ", [[M.TOF3.cx + 4, 252], [M.TOF3.cx + 4, M.TOF3.plan.y]], { bare: "start" });
wire("sig", ["CL2", "ESP"], "Uçurum sağ DO → GPIO39", [port("CL2", "e"), [M.ESP.plan.x, 192]]);
wire("sig", ["CL1", "ESP"], "Uçurum sol DO → GPIO35", [port("CL1", "s"), [150, 214], [288, 214], [288, 199], [M.ESP.plan.x, 199]]);
wire("sig", ["BU2", "ESP"], "Sağ tampon → GPIO19 (INPUT_PULLUP)", [port("BU2", "e"), [292, 128], [292, 181], [M.ESP.plan.x, 181]]);
wire("sig", ["BU1", "ESP"], "Sol tampon → GPIO18 (INPUT_PULLUP)", [port("BU1", "n"), [150, 116], [296, 116], [296, 185], [M.ESP.plan.x, 185]]);

const TONE = { vbat: "red", v5: "green", v3: "green", sig: "blue" };
const wireSvgs = W.map((w, i) => {
  const pts = w.pts.map(([x, y]) => [x, y]);
  const d = k.onTop(pts, ZW, P);
  const ends = [];
  if (w.bare !== "start") ends.push(at([...pts[0], ZW]));
  ends.push(at([...pts[pts.length - 1], ZW]));
  const style = w.kind === "v3" ? ' data-dotted=""' : w.dashed ? ' data-dashed=""' : "";
  return `<g class="bw" data-kind="${w.kind}" data-ids="${w.ids.join(" ")}" data-label="${w.label}" data-i="${i}"><path class="bw-hit" d="${d}"/><path class="iso-line bw-line" data-tone="${TONE[w.kind]}"${style} d="${d}"/><path class="iso-line bw-flow" data-tone="${TONE[w.kind]}" d="${d}"/>${D(ends, { size: 0.9, tone: "hi" })}</g>`;
});

// ---------- Modül çizimleri ----------
function moduleSvg(id) {
  const m = M[id];
  const p = m.plan;
  const top = m.h;
  const out = [];
  if (id === "BAT") {
    out.push(S(k.slabOf(p, 0, 3, P, 3, 0.4), { tone: "mid" }));
    for (const i of [0, 1, 2]) {
      const F = G.frameAlong([p.x + 4, p.y + 8 + i * 13, 9.5], [1, 0, 0]);
      out.push(S(G.disc(0, p.w - 8, 6.5, F, P), { tone: "hi" }));
    }
    out.push(S(k.slabOf({ x: p.x, y: p.y, w: 3, d: p.d, r: 0.6 }, 0, 17, P, 2, 0.3), { tone: "mid" }));
    out.push(S(k.slabOf({ x: p.x + p.w - 3, y: p.y, w: 3, d: p.d, r: 0.6 }, 0, 17, P, 2, 0.3), { tone: "mid" }));
    return out.join("");
  }
  if (id === "ESP") {
    out.push(S(k.slabOf({ ...p, x: p.x + 2, w: p.w - 4, y: p.y + 2, d: 3 }, 0, 4, P, 2), { tone: "mid" }));
    out.push(S(k.slabOf({ ...p, x: p.x + 2, w: p.w - 4, y: p.y + p.d - 5, d: 3 }, 0, 4, P, 2), { tone: "mid" }));
    out.push(S(k.slabOf(p, 4, 1.6, P, 3, 0.4), { tone: "mid" }));
    out.push(S(k.slabOf({ x: p.x + 30, y: p.y + 6, w: 24, d: 18, r: 0.6 }, 5.6, 2.6, P, 2, 0.4), { tone: "hi" }));
    out.push(k.faceTextSvg(k.topMatrix([p.x + 42, p.y + 15], 8.2, P, "x"), "P01", { size: 5.5, tone: "lo", anchor: "middle" }));
    out.push(D([at([p.x + 12, p.y + 10, 5.6]), at([p.x + 12, p.y + 20, 5.6])], { size: 0.9, tone: "mid" }));
    return out.join("");
  }
  if (id === "FAN") {
    out.push(S(k.slabOf({ ...p, r: 7 }, 0, m.h, P, 6, 0.6), { tone: "mid" }));
    out.push(L(k.ring(m.cx, m.cy, 13, top, P, 48), { tone: "mid" }) + L(k.ring(m.cx, m.cy, 5, top, P, 24), { tone: "lo" }));
    const blades = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return k.lineOnTop([m.cx + 5 * Math.cos(a), m.cy + 5 * Math.sin(a)], [m.cx + 13 * Math.cos(a + 0.4), m.cy + 13 * Math.sin(a + 0.4)], top, P);
    }).join("");
    out.push(L(blades, { tone: "lo" }));
    return out.join("");
  }
  if (id === "ML" || id === "MR") {
    out.push(S(k.slabOf({ x: p.x, y: p.y, w: 8, d: p.d, r: 1 }, 0, 12, P, 2, 0.3), { tone: "mid" }));
    const F = G.frameAlong([p.x + 8, m.cy, 6], [1, 0, 0]);
    out.push(S(G.disc(0, 15, 5.6, F, P), { tone: "hi" }));
    out.push(S(G.disc(15, 16.5, 6.2, F, P), { tone: "mid" }));
    const shaft = G.frameAlong([p.x, m.cy, 6], [-1, 0, 0]);
    out.push(S(G.disc(0, 3, 1.4, shaft, P), { tone: "hi" }));
    return out.join("");
  }
  if (id === "BR") {
    out.push(S(k.slabOf(p, 0, 8, P, 2, 0.3), { tone: "mid" }));
    out.push(S(k.cylinder(m.cx, m.cy, 6, 8, 12, P, 28), { tone: "hi" }));
    return out.join("");
  }
  if (id === "MOS1" || id === "MOS2") {
    out.push(S(k.slabOf({ x: p.x, y: p.y, w: p.w, d: 2, r: 0.3 }, 0, m.h + 5, P, 2), { tone: "hi" }) + L(k.sideRing([m.cx, p.y + 2, m.h + 2], 1.5, "y", P), { tone: "lo" }));
    out.push(S(k.slabOf({ x: p.x, y: p.y + 2, w: p.w, d: p.d - 2, r: 0.3 }, 0, m.h, P, 2, 0.3), { tone: "mid" }));
    return out.join("");
  }
  if (id === "CHG") {
    out.push(S(k.slabOf({ ...p, r: 4 }, 0, m.h, P, 4, 0.6), { tone: "mid" }));
    out.push(D([at([p.x + p.w - 6, p.y + 6, top])], { size: 1, tone: "hi" }));
    out.push(k.faceTextSvg(k.topMatrix([m.cx - 2, m.cy + 2], top, P, "x"), m.code, { size: 5, tone: "lo", anchor: "middle" }));
    return out.join("");
  }
  // Genel modül: kart + çip + pinler.
  out.push(S(k.slabOf(p, 0, m.h, P, 3, 0.4), { tone: m.h > 6 ? "mid" : "mid" }));
  if (p.w > 15 && p.d > 9) out.push(S(k.slabOf({ x: m.cx - p.w * 0.22, y: m.cy - p.d * 0.2, w: p.w * 0.44, d: p.d * 0.4, r: 0.4 }, m.h, 1.2, P, 2), { tone: "lo", crease: "none" }));
  out.push(k.faceTextSvg(k.topMatrix([m.cx, p.y + p.d - 1.6], m.h + (p.w > 15 && p.d > 9 ? 0 : 0), P, "x"), m.code, { size: Math.min(6.4, p.d * 0.5), tone: "mid", anchor: "middle" }));
  return out.join("");
}

const modules = Object.keys(M)
  .map((id) => ({ id, key: depth([M[id].cx, M[id].cy, 0]) + M[id].d * 0.2, svg: moduleSvg(id) }))
  .sort((a, b) => a.key - b.key)
  .map(({ id, svg }) => `<g class="bm" data-id="${id}" data-code="${M[id].code}">${svg}</g>`);

const busSvg = `<g class="bm" data-id="BUS" data-code="P28">${S(k.slabOf(BUS, 0, 3, P, 2, 0.4), { tone: "hi", inner: "" })}${D([304, 340, 400, 470, 560, 618].map((x) => at([x === 304 ? 306 : x, BUS.y + 2.5, 3])), { size: 0.7, tone: "mid" })}</g>`;

const base = [
  `<path class="iso-halo" d="${k.haloOf(BOARD, -10, 10, P)}"/>`,
  S(k.slabOf(BOARD, -10, 10, P, 8, 1.4), { tone: "mid" }),
  L(k.planOutline(k.insetPlan(BOARD, 5), 0, P), { tone: "faint" }),
  L(k.corners(BOARD, 11).map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(""), { tone: "lo" }),
  D(k.corners(BOARD, 11).map(([x, y]) => at([x, y, 0])), { size: 0.5 }),
].join("");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Robotun blok şeması. Bir test tahtası üstünde pil, koruma kartı, sigorta, anahtar ve ana güç hattı arka sırada durur. Güç hattından buck, motor sürücü, fan ve fırça motoru beslenir. ESP32 ortadadır; sensörler solda, motorlar ve MOSFET'ler sağdadır. Kırmızı kablolar pil gücünü, yeşil kablolar 5 V ve 3,3 V'u, mavi kablolar sinyali taşır.",
  body: [base, ...wireSvgs, busSvg, ...modules],
});

const INFO = {
  ...Object.fromEntries(Object.entries(M).map(([id, m]) => [id, { code: m.code, name: m.name, role: byCode[m.code].role }])),
  BUS: { code: "P28", name: "Ana güç hattı (VBAT)", role: "Anahtardan sonra pil gücünü dağıtır. 18 AWG kalın kablo ile yapılır." },
};

const css = `
.bw-hit{fill:none;stroke:transparent;stroke-width:10px;pointer-events:stroke;cursor:pointer}
.bw-line{stroke-width:1.5px}
.bw-flow{stroke-width:1.5px;stroke-dasharray:2 10;opacity:0;pointer-events:none}
.bw[data-on] .bw-line{stroke-width:2.4px}
.bw[data-on] .bw-flow{opacity:1;stroke:var(--anatomy-paper);animation:bw-flow 900ms linear infinite}
@keyframes bw-flow{to{stroke-dashoffset:-24}}
.bm{cursor:pointer}
.bm[data-on] .iso-edge{stroke:var(--anatomy-lit);stroke-width:1.1px}
.bm[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.blk[data-show="vbat"] .bw:not([data-kind="vbat"]),.blk[data-show="sig"] .bw:not([data-kind="sig"]),.blk[data-show="low"] .bw:not([data-kind="v5"]):not([data-kind="v3"]){opacity:.12}
.blk[data-focus] .bw:not([data-on]){opacity:.18}
.bk-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}
.bk-btn{font:inherit;font-size:13px;padding:6px 12px;background:var(--anatomy-card);color:var(--anatomy-strong);border:0;box-shadow:0 0 0 1px var(--anatomy-lo);cursor:pointer}
.bk-btn[aria-pressed="true"]{box-shadow:0 0 0 1.5px var(--anatomy-hi)}
.bk-btn:focus-visible{outline:2px solid var(--anatomy-lit);outline-offset:2px}
.bk-info{min-height:4.4em;margin:10px 0 0;padding:12px 14px;box-shadow:0 0 0 1px var(--anatomy-faint);font-size:14px;line-height:1.55}
.bk-info b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);margin-right:6px}
@media (prefers-reduced-motion:reduce){.bw[data-on] .bw-flow{animation:none;opacity:0}}
`;

const body =
  k.plateHtml({
    fig: "Şekil 2",
    title: "Güç ve sinyal akışı",
    hint: "Bir modülün veya kablonun üstüne gel",
    readout: "Tüm hatlar",
    keys: [
      { mark: "red", label: "Pil gücü VBAT, 9,0–12,6 V" },
      { mark: "green", label: "5,0 V" },
      { mark: "dotted", label: "Yeşil noktalı: 3,3 V" },
      { mark: "blue", label: "Sinyal" },
      { mark: "dashed", label: "Sadece şarjda" },
    ],
    caption:
      "GND (eksi) kabloları çizimde yoktur. Tüm GND noktaları birbirine bağlıdır: pil eksisi, BMS P−, buck, ESP32, TB6612, MOSFET source ve sensörler. Bağlantılar PLAN.md B4 ve B5 ile aynıdır.",
    body: `<div class="iso-stage blk" tabindex="0" role="group" aria-label="Blok şema. Modülün üstüne gelince bağlantıları görünür.">${svg}</div>`,
  }) +
  `<div class="bk-bar" role="group" aria-label="Hat filtresi"><button class="bk-btn" data-show="all" aria-pressed="true">Hepsi</button><button class="bk-btn" data-show="vbat" aria-pressed="false">Sadece pil gücü</button><button class="bk-btn" data-show="low" aria-pressed="false">Sadece 5 V ve 3,3 V</button><button class="bk-btn" data-show="sig" aria-pressed="false">Sadece sinyal</button></div>
<div class="bk-info" aria-live="polite" data-info>Bir modülün üstüne gel. Modülün görevi ve kabloları burada görünür.</div>`;

const live = `
const INFO = ${JSON.stringify(INFO)};
const stage = document.querySelector(".blk");
const svg = stage.querySelector("svg");
const info = document.querySelector("[data-info]");
const readout = document.querySelector("[data-readout]");
const wires = [...svg.querySelectorAll(".bw")];
const mods = [...svg.querySelectorAll(".bm")];
const KIND = { vbat: "pil gücü", v5: "5 V", v3: "3,3 V", sig: "sinyal" };
function clear() {
  stage.removeAttribute("data-focus");
  wires.forEach((w) => w.removeAttribute("data-on"));
  mods.forEach((m) => m.removeAttribute("data-on"));
}
function showModule(id) {
  clear();
  const m = INFO[id];
  if (!m) return;
  stage.setAttribute("data-focus", "");
  mods.filter((g) => g.dataset.id === id).forEach((g) => g.setAttribute("data-on", ""));
  const mine = wires.filter((w) => w.dataset.ids.split(" ").includes(id) || (id === "BUS" && w.dataset.ids.includes("BUS")));
  mine.forEach((w) => w.setAttribute("data-on", ""));
  readout.textContent = m.code + " · " + m.name;
  const list = [...new Set(mine.map((w) => w.dataset.label))].map((l) => "<li>" + l + "</li>").join("");
  info.innerHTML = "<b>" + m.code + "</b>" + m.name + "<br>" + m.role + (list ? "<ul style='margin:6px 0 0;padding-left:18px'>" + list + "</ul>" : "");
}
function showWire(w) {
  clear();
  stage.setAttribute("data-focus", "");
  w.setAttribute("data-on", "");
  w.dataset.ids.split(" ").forEach((id) => mods.filter((g) => g.dataset.id === id).forEach((g) => g.setAttribute("data-on", "")));
  readout.textContent = KIND[w.dataset.kind];
  info.innerHTML = "<b>" + KIND[w.dataset.kind].toUpperCase() + "</b>" + w.dataset.label;
}
svg.addEventListener("pointerover", (ev) => {
  const w = ev.target.closest(".bw");
  if (w) return showWire(w);
  const m = ev.target.closest(".bm");
  if (m) return showModule(m.dataset.id);
});
svg.addEventListener("click", (ev) => { const m = ev.target.closest(".bm"); if (m) showModule(m.dataset.id); });
stage.addEventListener("pointerleave", () => { clear(); readout.textContent = "Tüm hatlar"; });
const ids = Object.keys(INFO);
let idx = -1;
stage.addEventListener("keydown", (ev) => {
  if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
  ev.preventDefault();
  idx = (idx + (ev.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length;
  showModule(ids[idx]);
});
document.querySelectorAll(".bk-btn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".bk-btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  stage.setAttribute("data-show", b.dataset.show);
}));
`;

const page = k
  .pageHtml({ title: "Şekil 2 · Güç ve sinyal akışı", theme, body: geriHtml({ doc: "01-robot-anatomisi" }) + body, script: live, width: 820 })
  .replace('<html lang="en">', '<html lang="tr">')
  .replace("</style>", css + "</style>");
const name = theme === "dark" ? "01-blok-sema-koyu.html" : "01-blok-sema.html";
writeFileSync(join(HERE, "..", name), page);
console.log("yazıldı:", name, (page.length / 1024).toFixed(0) + " KB");
