// AŞAMA 5 · Şekil 5.1 · Multimetre ile ölçüm.
// Çalıştır: node visuals/src/build-multimetre.mjs            (açık tema)
//           node visuals/src/build-multimetre.mjs --dark     (koyu tema)
// Birim: milimetre. Masa üstünde bir multimetre (A06), köpüğe takılı ESP32 (P01) ve Adım 4.6'daki kablo eki durur.
// Dört mod: 5V pini, 3V3 pini, ters prob, süreklilik. Her modda problar ve ekran değeri değişir.
// ESP32 USB ile beslenir. Ekran değerleri örnektir: gerçek değer kart ve kabloya göre biraz değişir.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geriHtml } from "./geri.mjs";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..");
const theme = process.argv.includes("--dark") ? "dark" : "light";
const WIDTH = 760;
const HEIGHT = 520;

const MAT = { x: -14, y: -14, w: 290, d: 220, r: 6 };
const fit = [...k.boxCorners({ x: -4, y: -4, w: 270, d: 196 }, -3, 0), [0, 0, 32], [270, 60, 110]];
const P = k.fitProjection(fit, WIDTH, HEIGHT, { pad: 8, azimuth: 40, elevation: 42 });
const at = (p) => k.iso(p, P);
const S = (paths, style = {}) => k.solidSvg(paths, { tone: "mid", ...style });
const L = (d, style = {}) => k.lineSvg(d, style);
const D = (pts, style = {}) => k.dotsSvg(pts, { size: 0.5, ...style });
const depth = (p) => k.depthOf(p, P);
const part = (id, svg) => `<g class="mm-part" data-id="${id}">${svg}</g>`;
const rad = (d) => (d * Math.PI) / 180;

// ---------- Multimetre (A06) ----------
const MM = { x: 0, y: 0, w: 76, d: 150, r: 9 };
const MZ = 30; // gövde üst yüzü
const DIAL = { cx: 38, cy: 88, r: 17 };
const JACK = { "10A": [16, 132], COM: [38, 132], VO: [60, 132] };
const DIAL_ANGLES = { OFF: -150, DCV: -105, ACV: -60, OHM: -15, BIP: 30 }; // derece, ekranda saat yönü
function meter() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(MM, 0, MZ, P)}"/>`);
  // Lastik kılıf ve gövde.
  out.push(S(k.slabOf(MM, 0, MZ - 2, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(MM, 10, P, 8), { tone: "faint" }) }));
  const face = k.insetPlan(MM, 5);
  out.push(S(k.slabOf(face, MZ - 2, 2, P, 6, 0.6), { tone: "mid" }));
  // Ekran çerçevesi ve LCD.
  const bezel = { x: 10, y: 10, w: 56, d: 34, r: 2 };
  out.push(S(k.slabOf(bezel, MZ, 0.8, P, 3, 0.3), { tone: "lo" }));
  const lcd = { x: 13, y: 13, w: 50, d: 28, r: 1 };
  out.push(S(k.slabOf(lcd, MZ + 0.8, 0.2, P, 2), { tone: "lo", flat: true }));
  // Düğmeler: HOLD, ışık, mod.
  for (const x of [14, 33, 52]) out.push(S(k.slabOf({ x, y: 50, w: 10, d: 6, r: 2 }, MZ, 1.6, P, 3, 0.4), { tone: "mid" }));
  // Kadran halkası, işaretler ve etiketler.
  out.push(S(k.cylinder(DIAL.cx, DIAL.cy, DIAL.r + 7, MZ, 0.6, P, 48), { tone: "lo", crease: "none" }));
  const ticks = Object.values(DIAL_ANGLES)
    .map((a) => {
      const c = Math.cos(rad(a));
      const s = Math.sin(rad(a));
      return k.lineOnTop([DIAL.cx + c * (DIAL.r + 2), DIAL.cy + s * (DIAL.r + 2)], [DIAL.cx + c * (DIAL.r + 7), DIAL.cy + s * (DIAL.r + 7)], MZ + 0.6, P);
    })
    .join("");
  out.push(L(k.ring(DIAL.cx, DIAL.cy, DIAL.r + 2, MZ + 0.6, P, 56), { tone: "lo" }) + L(ticks, { tone: "hi" }));
  const LABEL = { OFF: "OFF", DCV: "V=", ACV: "V~", OHM: "Ω", BIP: "•))" };
  for (const [key, a] of Object.entries(DIAL_ANGLES)) {
    const r = DIAL.r + 11;
    out.push(k.faceTextSvg(k.topMatrix([DIAL.cx + Math.cos(rad(a)) * r, DIAL.cy + Math.sin(rad(a)) * r + 1.2], MZ, P, "x"), LABEL[key], { size: 3.6, tone: "mid", anchor: "middle" }));
  }
  // Döner düğme: taban, tırtıllı gövde.
  out.push(S(k.cylinder(DIAL.cx, DIAL.cy, DIAL.r, MZ + 0.6, 3, P, 56, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(DIAL.cx, DIAL.cy, DIAL.r - 3, MZ + 3.6, 3.4, P, 48, 0.5), { tone: "mid", inner: L(k.knurl(DIAL.cx, DIAL.cy, DIAL.r - 3, MZ + 3.6, MZ + 7, 36, P), { tone: "lo" }) }));
  // Soketler.
  for (const [name, [x, y]] of Object.entries(JACK)) {
    out.push(S(k.cylinder(x, y, 5.5, MZ, 1.6, P, 32, 0.4), { tone: name === "VO" ? "hi" : "mid" }));
    out.push(`<path class="mm-hole" d="${k.ring(x, y, 2.2, MZ + 1.6, P, 20)}"/>` + L(k.ring(x, y, 2.2, MZ + 1.6, P, 20), { tone: "lo" }));
    const label = { "10A": "10A", COM: "COM", VO: "VΩ" }[name];
    out.push(k.faceTextSvg(k.topMatrix([x, y - 8.5], MZ, P, "x"), label, { size: 3.2, tone: "mid", anchor: "middle" }));
  }
  // Köşe vidaları.
  out.push(L(k.corners(face, 5).map(([x, y]) => k.ring(x, y, 1.6, MZ, P, 16)).join(""), { tone: "lo" }) + D(k.corners(face, 5).map(([x, y]) => at([x, y, MZ])), { size: 0.5 }));
  return out.join("");
}
// Kadran ibresi: her mod için ayrı.
function pointer(angle) {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  const pt = (u, v) => [DIAL.cx + c * u - s * v, DIAL.cy + s * u + c * v];
  const ring = [pt(-9, -2.2), pt(13, -1.4), pt(13, 1.4), pt(-9, 2.2)];
  return S(k.extrude(ring, MZ + 7, 2.2, P, { bevel: 0.3 }), { tone: "hi" }) + D([at([...pt(11, 0), MZ + 9.2])], { size: 0.8, tone: "hi" });
}
// Ekran değerleri: LCD düzleminde yazı.
function display(value, unit) {
  const big = k.faceTextSvg(k.topMatrix([59, 33], MZ + 1.1, P, "x"), value, { size: 13, tone: "hi", anchor: "end" });
  const small = k.faceTextSvg(k.topMatrix([59, 39.5], MZ + 1.1, P, "x"), unit, { size: 4, tone: "mid", anchor: "end" });
  return big + small;
}

// ---------- Köpük ve ESP32 (P01) ----------
const FOAM = { x: 108, y: 46, w: 78, d: 52, r: 2 };
const FZ = 9;
const PCB = { x: 115, y: 58, w: 55, d: 28, r: 1.2 };
const PZ = FZ + 2.5; // PCB alt yüzü
const PT = PZ + 1.6; // PCB üst yüzü
const ROWS = { front: PCB.y + PCB.d - 1.8, back: PCB.y + 1.8 };
const pinX = (n) => PCB.x + 4.5 + (n - 1) * 2.54; // n = 1..19
// Ön sıra: 1 = 3V3 ... 14 = GND ... 19 = 5V (38 pin DevKit).
const PIN = { V33: [pinX(1), ROWS.front], GND: [pinX(14), ROWS.front], V5: [pinX(19), ROWS.front] };
function esp32() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(FOAM, 0, FZ, P)}"/>`);
  const pores = [];
  for (let i = 0; i < 70; i++) pores.push(at([FOAM.x + 3 + ((i * 37) % 72), FOAM.y + FOAM.d - 0.01, 1.5 + ((i * 13) % 6)]));
  out.push(part("foam", S(k.slabOf(FOAM, 0, FZ, P, 3, 0.8), { tone: "lo", inner: k.dotsSvg(pores.filter((_, i) => i % 2 === 0), { size: 0.45, tone: "mid" }) })));
  // Header plastikleri köpüğe gömülü.
  const strips = Object.values(ROWS).map((y) => S(k.slabOf({ x: pinX(1) - 1.27, y: y - 1.27, w: 19 * 2.54, d: 2.54, r: 0.3 }, FZ, 2.5, P, 2, 0.2), { tone: "lo" })).join("");
  out.push(part("header", strips));
  const board = [];
  board.push(S(k.slabOf(PCB, PZ, 1.6, P, 3, 0.3), { tone: "mid" }));
  // Modül (ESP32-WROOM): anten bölümü ve metal kapak.
  const mod = { x: PCB.x - 1, y: PCB.y + 4.8, w: 25.5, d: 18.4, r: 0.4 };
  board.push(S(k.slabOf(mod, PT, 0.8, P, 2), { tone: "mid" }));
  const can = { x: mod.x + 7.4, y: mod.y + 0.8, w: 17.4, d: 16.8, r: 0.4 };
  board.push(S(k.slabOf(can, PT + 0.8, 2.4, P, 2, 0.3), { tone: "hi" }));
  board.push(k.faceTextSvg(k.topMatrix([can.x + can.w / 2, can.y + can.d / 2 + 1.2], PT + 3.2, P, "x"), "ESP32", { size: 3.4, tone: "lo", anchor: "middle" }));
  const zig = [];
  for (let i = 0; i < 5; i++) zig.push([mod.x + 1.2 + (i % 2) * 4, mod.y + 2 + i * 3.4]);
  board.push(L(k.onTop(zig, PT + 0.8, P), { tone: "lo", free: true }));
  // Regülatör, USB-UART yongası, düğmeler, LED, USB yuvası.
  board.push(S(k.slabOf({ x: PCB.x + 33, y: PCB.y + 6, w: 6.5, d: 3.5, r: 0.2 }, PT, 1.6, P, 2), { tone: "lo" }));
  board.push(S(k.slabOf({ x: PCB.x + 33.6, y: PCB.y + 10.2, w: 5.3, d: 1.6, r: 0.2 }, PT, 1.2, P, 2), { tone: "mid" }));
  board.push(S(k.slabOf({ x: PCB.x + 41, y: PCB.y + 10, w: 5, d: 5, r: 0.3 }, PT, 0.9, P, 2), { tone: "lo" }));
  for (const [x, y, id] of [[PCB.x + 44, PCB.y + 3.2, "en"], [PCB.x + 44, PCB.y + 19.8, "boot"]]) {
    board.push(S(k.slabOf({ x, y, w: 6, d: 4.4, r: 0.4 }, PT, 1.6, P, 2, 0.2), { tone: "mid" }));
    board.push(S(k.cylinder(x + 3, y + 2.2, 1.1, PT + 1.6, 0.6, P, 16), { tone: "hi" }));
  }
  board.push(part("led", S(k.slabOf({ x: PCB.x + 37, y: PCB.y + 20, w: 1.6, d: 0.8, r: 0.1 }, PT, 0.6, P, 2), { tone: "hi" }) + `<g class="mm-led">${D([at([PCB.x + 37.8, PCB.y + 20.4, PT + 0.6])], { size: 2.4, tone: "hi" })}</g>`));
  board.push(S(k.slabOf({ x: PCB.x + PCB.w - 5.5, y: PCB.y + PCB.d / 2 - 3.9, w: 6.5, d: 7.8, r: 0.6 }, PT, 2.8, P, 2, 0.3), { tone: "hi" }));
  // Lehim noktaları ve pin uçları (38 adet).
  const joints = [];
  for (const y of Object.values(ROWS))
    for (let n = 1; n <= 19; n++) {
      const x = pinX(n);
      const F = G.frameAlong([x, y, PT], [0, 0, 1]);
      const key = n === 1 && y === ROWS.front ? "pin3v3" : n === 14 && y === ROWS.front ? "pingnd" : n === 19 && y === ROWS.front ? "pin5v" : null;
      const svg = S(G.lathe([[0, 0], [0, 1.0], [0.4, 0.75, 1], [0.9, 0.42], [0.9, 0]], F, P), { tone: "hi" }) + S(k.slabOf({ x: x - 0.32, y: y - 0.32, w: 0.64, d: 0.64, r: 0.05 }, PT + 0.8, 0.6, P, 2), { tone: "hi" });
      joints.push({ key: depth([x, y, PT]), svg: key ? part(key, svg) : svg });
    }
  joints.sort((a, b) => a.key - b.key);
  out.push(part("esp", board.join("") + joints.map((j) => j.svg).join("")));
  return out.join("");
}

// ---------- USB kablosu ----------
const USB_PLUG = { x: PCB.x + PCB.w + 0.8, y: PCB.y + PCB.d / 2 - 4, w: 9, d: 8, r: 1 };
function usb() {
  const zc = PT + 1.4;
  const plug = S(k.slabOf(USB_PLUG, zc - 2.6, 5.2, P, 3, 0.6), { tone: "mid" });
  const route = G.fillet([[USB_PLUG.x + USB_PLUG.w, PCB.y + PCB.d / 2, zc], [USB_PLUG.x + 22, PCB.y + PCB.d / 2, zc], [USB_PLUG.x + 30, PCB.y + PCB.d / 2 - 14, 2.2], [USB_PLUG.x + 60, PCB.y + PCB.d / 2 - 40, 2.2]], 8, 7);
  const pieces = tubePieces(route, 2, P, { maxLength: 40, caps: [false, false] });
  return part("usb", plug + pieces.map((pc) => tubeSvg(pc, { tone: "mid" })).join(""));
}

// ---------- Kablo eki (Adım 4.6) ----------
const SPL = { y: 124, z: 0.75, x0: 112, x1: 206 };
function splice() {
  const F = G.frameAlong([SPL.x0, SPL.y, SPL.z], [1, 0, 0]);
  const len = SPL.x1 - SPL.x0;
  const ins = S(G.lathe([[3, 0], [3, 0.75], [len - 3, 0.75], [len - 3, 0]], F, P), { tone: "mid", className: "mm-red" });
  const cuA = S(G.disc(0, 3.2, 0.32, F, P), { tone: "hi" });
  const cuB = S(G.disc(len - 3.2, len, 0.32, F, P), { tone: "hi" });
  const shrink = S(G.disc(len / 2 - 10, len / 2 + 10, 1.15, F, P), { tone: "lo" });
  return part("splice", ins + shrink + cuA + cuB);
}

// ---------- Problar ve kablolar ----------
const PROBE_LEN = 112;
function probe(tip, dir, color) {
  const F = G.frameAlong(tip, dir);
  const cls = color === "red" ? "mm-red" : "mm-black";
  const needle = S(G.lathe([[0, 0], [0, 0.15], [1.5, 0.45, 1], [16, 0.7], [16, 0]], F, P), { tone: "hi" });
  const body = S(G.lathe([[16, 0], [16, 2.6], [18, 3.4], [26, 3.4], [27, 6.2], [30, 6.2], [31, 4.4], [100, 4.6], [104, 4.0], [112, 2.6], [112, 0]], F, P), { tone: "mid", className: cls, inner: L(G.ribsOf(F, 40, 92, 4.5, 20, P, { seams: true }), { tone: "lo" }) });
  return { svg: needle + body, end: G.add3(tip, G.mul3(dir, PROBE_LEN)) };
}
function cable(from, dir, jack, color) {
  const [jx, jy] = JACK[jack];
  const plugTop = [jx, jy, MZ + 13];
  const out1 = G.add3(from, G.mul3(dir, 14));
  const over = [[jx, 162, MZ + 14], [jx, jy + 4, MZ + 26], plugTop];
  let route;
  if (color === "red") {
    const ex = Math.min(out1[0] + 10, 268);
    route = [from, out1, [ex, out1[1], 4], [ex, 176, 2], [jx + 4, 176, 2], ...over];
  } else {
    route = [from, out1, [(out1[0] + jx) / 2, Math.max(out1[1], 166), MZ + 18], ...over];
  }
  const pts = G.fillet(route, 12, 9);
  const pieces = tubePieces(pts, 1.5, P, { maxLength: 14, caps: [false, false] });
  const cls = color === "red" ? "mm-red" : "mm-black";
  const plugF = G.frameAlong([jx, jy, MZ + 1.6], [0, 0, 1]);
  const plug = S(G.lathe([[0, 0], [0, 2.1], [1, 2.1], [1, 3.6], [9, 3.4], [11.4, 2.2], [11.4, 0]], plugF, P), { tone: "mid", className: cls });
  return { plug, pieces: pieces.map((pc) => ({ key: depth(pc.mid), svg: `<g class="${cls}">${tubeSvg(pc, { tone: "mid" })}</g>` })) };
}

const TIP_Z = PT + 1.4;
const MODES = [
  { id: "v5", name: "5V pini", value: "4,92", unit: "V DC", dial: "DCV", red: [...PIN.V5, TIP_Z], black: [...PIN.GND, TIP_Z], text: "Kadran V= konumunda. Kırmızı prob 5V pininde, siyah prob GND pininde. Ekran yaklaşık 5 V gösterir. Beklenen aralık 4,6–5,2 V (DOĞRULANMADI)." },
  { id: "v33", name: "3V3 pini", value: "3,30", unit: "V DC", dial: "DCV", red: [...PIN.V33, TIP_Z], black: [...PIN.GND, TIP_Z], text: "Kırmızı prob 3V3 pininde, siyah prob GND pininde. Ekran 3,2–3,4 V gösterir." },
  { id: "rev", name: "Ters prob", value: "-3,30", unit: "V DC", dial: "DCV", red: [...PIN.GND, TIP_Z], black: [...PIN.V33, TIP_Z], text: "Problar ters: kırmızı GND'de, siyah 3V3'te. Ekranda eksi işareti çıkar. Eksi işareti, kırmızı probun eksi uçta olduğunu gösterir." },
  { id: "bip", name: "Süreklilik", value: "0,3", unit: "Ω  •))", dial: "BIP", red: [SPL.x1 - 1.6, SPL.y, 1.1], black: [SPL.x0 + 1.6, SPL.y, 1.1], text: "Kadran •)) konumunda. Problar kablo ekinin iki ucunda. Multimetre bip sesi verir. Ekran 0'a yakın bir direnç gösterir." },
];
const RED_DIR = G.unit3([0.9, -0.6, 0.8]);
const BLACK_DIR = G.unit3([-0.9, 0.6, 0.8]);

const modeSvgs = MODES.map((m) => {
  const r = probe(m.red, RED_DIR, "red");
  const b = probe(m.black, BLACK_DIR, "black");
  const rc = cable(r.end, RED_DIR, "VO", "red");
  const bc = cable(b.end, BLACK_DIR, "COM", "black");
  const cables = [...rc.pieces, ...bc.pieces].sort((a, c) => a.key - c.key).map((x) => x.svg).join("");
  const probes = [{ key: depth(m.red), svg: part("probeRed", r.svg) }, { key: depth(m.black), svg: part("probeBlack", b.svg) }].sort((a, c) => a.key - c.key).map((x) => x.svg).join("");
  return {
    plugs: part("plugs", bc.plug + rc.plug),
    back: part("cables", cables),
    front: probes,
    dial: part("dial", pointer(DIAL_ANGLES[m.dial])),
    lcd: part("lcd", display(m.value, m.unit)),
  };
});
const layer = (key) => modeSvgs.map((s, i) => `<g class="mm-mode" data-m="${MODES[i].id}"${i === 0 ? " data-show" : ""}>${s[key]}</g>`).join("");

const base = `<path class="iso-halo" d="${k.haloOf(MAT, -3, 3, P)}"/>` + part("mat", S(k.slabOf(MAT, -3, 3, P, 6, 0.8), { tone: "lo" }));

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "Masada bir dijital multimetre, köpüğe takılı ve USB kablosuyla beslenen bir ESP32 kartı ve kırmızı bir kablo eki durur. Kırmızı prob multimetrenin VΩ soketinden, siyah prob COM soketinden çıkar. Problar kartın 5V, 3V3 ve GND pinlerine veya kablo ekinin iki ucuna değer. Ekran ölçülen değeri gösterir.",
  body: [base, part("meter", meter()), layer("lcd"), layer("dial"), splice(), esp32(), usb(), layer("plugs"), layer("back"), layer("front")],
});

const INFO = {
  meter: { code: "A06", name: "Multimetre", role: "Voltaj, direnç ve süreklilik ölçer. Bu rehberde iki modu kullanırsın: V= (DC voltaj) ve •)) (süreklilik)." },
  dial: { code: "A06", name: "Kadran (döner düğme)", role: "Ölçüm modunu seçer. Problar bir devreye değerken kadranı çevirme." },
  lcd: { code: "A06", name: "Ekran", role: "Ölçülen değeri gösterir. Eksi işareti probların ters olduğunu gösterir." },
  plugs: { code: "A06", name: "Soketler: COM ve VΩ", role: "Siyah prob COM soketine, kırmızı prob VΩ soketine takılır. 10A soketini bu rehberde kullanma." },
  cables: { code: "A06", name: "Prob kabloları", role: "Probları multimetreye bağlar. Kırmızı = artı (+), siyah = eksi (GND)." },
  probeRed: { code: "A06", name: "Kırmızı prob", role: "Ölçülen noktanın artı tarafına değer." },
  probeBlack: { code: "A06", name: "Siyah prob", role: "GND'ye (eksi) değer." },
  esp: { code: "P01", name: "ESP32 DevKit V1 (38 pin)", role: "Robotun beyni. Bu aşamada USB kablosundan beslenir." },
  pin5v: { code: "P01", name: "5V pini (ön sıra, 19. pin)", role: "Kart üstünde 5V veya VIN yazar. USB'den gelen 5 V. Sonra buck çıkışı (P13) buraya bağlanır." },
  pin3v3: { code: "P01", name: "3V3 pini (ön sıra, 1. pin)", role: "Kartın ürettiği 3,3 V. Sensörler ve TB6612 mantık beslemesi buradan alır." },
  pingnd: { code: "P01", name: "GND pini (ön sıra, 14. pin)", role: "Eksi (toprak). Siyah prob buraya değer." },
  led: { code: "P01", name: "Kart LED'i (GPIO2)", role: "Blink programı bu LED'i yakıp söndürür." },
  header: { code: "P01", name: "Pin başlıkları", role: "Kart köpüğe takılıdır. Köpük pinleri korur ve kısa devreyi önler." },
  foam: { code: "", name: "İletken olmayan altlık", role: "Kartı sabit tutar ve pinleri masadan ayırır. Siyah köpük iletken olabilir. Siyah köpük yerine karton kullan." },
  usb: { code: "", name: "USB kablosu (veri kablosu)", role: "Bilgisayarı karta bağlar. Kartı besler ve programı yükler. Sadece şarj kablosu veri taşımaz." },
  splice: { code: "P28", name: "Kablo eki (Adım 4.6)", role: "Süreklilik testi için örnek. İki uç arasında bağlantı varsa multimetre bip verir." },
  mat: { code: "", name: "Yanmaz altlık", role: "Çalışma yüzeyi (Adım 3.1)." },
};

const css = `
.iso-stage svg{overflow:hidden}
.mm-hole{fill:var(--anatomy-shade-0);stroke:none}
.mm-part{cursor:pointer}
.mm-part[data-on] .iso-edge{stroke:var(--anatomy-lit);stroke-width:1.1px}
.mm-part[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.mm-mode{display:none}
.mm-mode[data-show]{display:inline}
.mm-red>.iso-edge,.mm-red .tb-edge{stroke:var(--anatomy-red)}
.mm-red>.iso-top,.mm-red>.iso-shade,.mm-red .tb-body{fill:color-mix(in srgb,var(--anatomy-red) 24%,var(--anatomy-paper))}
.mm-red .tb-shade,.mm-red>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--anatomy-red) 42%,var(--anatomy-paper))}
.mm-black>.iso-top,.mm-black>.iso-shade,.mm-black .tb-body{fill:color-mix(in srgb,var(--anatomy-strong) 30%,var(--anatomy-paper))}
.mm-black .tb-shade,.mm-black>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--anatomy-strong) 48%,var(--anatomy-paper))}
.mm-led circle{opacity:0;transition:opacity .15s}
.mm-stage[data-led] .mm-led circle{opacity:.9}
.mm-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}
.mm-btn{font:inherit;font-size:13px;padding:6px 12px;background:var(--anatomy-card);color:var(--anatomy-strong);border:0;box-shadow:0 0 0 1px var(--anatomy-lo);cursor:pointer}
.mm-btn[aria-pressed="true"]{box-shadow:0 0 0 1.5px var(--anatomy-hi)}
.mm-btn:focus-visible{outline:2px solid var(--anatomy-lit);outline-offset:2px}
.mm-info{min-height:4.4em;margin:10px 0 0;padding:12px 14px;box-shadow:0 0 0 1px var(--anatomy-faint);font-size:14px;line-height:1.55}
.mm-info b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);margin-right:6px}
@media (prefers-reduced-motion:reduce){.mm-led circle{transition:none}}
`;

const body =
  k.plateHtml({
    fig: "Şekil 5.1",
    title: "Multimetre ile ölçüm",
    hint: "Bir parçanın üstüne gel. Ok tuşları modu değiştirir.",
    readout: "",
    keys: [
      { mark: "red", label: "Kırmızı prob: VΩ soketi, artı (+)" },
      { mark: "raised", label: "Siyah prob: COM soketi, eksi (GND)" },
    ],
    caption: "Kart USB ile beslenir. Ekrandaki değerler örnektir. Kartın LED'i blink programı yüklüyse yanıp söner. Ölçek: multimetre yaklaşık 76 × 150 mm.",
    body: `<div class="iso-stage mm-stage" tabindex="0" role="group" aria-label="Multimetre ölçüm figürü. Ok tuşları ölçüm modunu değiştirir.">${svg}</div>`,
  }) +
  `<div class="mm-bar" role="group" aria-label="Ölçüm modu">${MODES.map((m, i) => `<button class="mm-btn" data-mode="${m.id}" aria-pressed="${i === 0}">${m.name}</button>`).join("")}</div><div class="mm-info" aria-live="polite" data-info></div>`;

const live = `
const INFO = ${JSON.stringify(INFO)};
const MODES = ${JSON.stringify(MODES.map(({ id, name, value, unit, text }) => ({ id, name, value, unit, text })))};
const stage = document.querySelector(".mm-stage");
const svg = stage.querySelector("svg");
const info = document.querySelector("[data-info]");
const readout = document.querySelector("[data-readout]");
const btns = [...document.querySelectorAll("[data-mode]")];
const groups = [...svg.querySelectorAll(".mm-mode")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let mode = 0, hover = null, touched = false, visible = true;
function setMode(i) {
  mode = (i + MODES.length) % MODES.length;
  const id = MODES[mode].id;
  groups.forEach((g) => (g.dataset.m === id ? g.setAttribute("data-show", "") : g.removeAttribute("data-show")));
  btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === id)));
  if (!hover) show();
}
function show() {
  const m = MODES[mode];
  readout.textContent = m.name + " · " + m.value + " " + m.unit.replace("•))", "").trim();
  info.innerHTML = "<b>" + m.name + "</b>" + m.text;
}
function showPart(id) {
  const m = INFO[id];
  if (!m) return;
  hover = id;
  svg.querySelectorAll(".mm-part").forEach((g) => (g.dataset.id === id ? g.setAttribute("data-on", "") : g.removeAttribute("data-on")));
  readout.textContent = (m.code ? m.code + " · " : "") + m.name;
  info.innerHTML = "<b>" + (m.code || "·") + "</b>" + m.name + "<br>" + m.role;
}
svg.addEventListener("pointerover", (ev) => { const g = ev.target.closest(".mm-part"); if (g) showPart(g.dataset.id); });
stage.addEventListener("pointerleave", () => { hover = null; svg.querySelectorAll(".mm-part[data-on]").forEach((g) => g.removeAttribute("data-on")); show(); });
btns.forEach((b, i) => b.addEventListener("click", () => { touched = true; setMode(i); }));
stage.addEventListener("keydown", (ev) => {
  if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
  ev.preventDefault();
  touched = true;
  setMode(mode + (ev.key === "ArrowRight" ? 1 : -1));
});
new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(stage);
// Kart LED'i: blink programı gibi 500 ms açık, 500 ms kapalı.
if (!reduce) setInterval(() => { if (visible) stage.toggleAttribute("data-led"); }, 500);
// Boşta tur: kimse dokunmazsa mod her 4 saniyede değişir.
if (!reduce) setInterval(() => { if (!touched && !hover && visible) setMode(mode + 1); }, 4000);
setMode(0);
`;

const page = k
  .pageHtml({ title: "Şekil 5.1 · Multimetre ile ölçüm", theme, body: geriHtml({ doc: "05-multimetre-ve-ilk-program" }) + body, script: live, width: 820 })
  .replace('<html lang="en">', '<html lang="tr">')
  .replace("</style>", css + "</style>");
const name = theme === "dark" ? "05-multimetre-koyu.html" : "05-multimetre.html";
writeFileSync(join(OUT, name), page);
console.log("yazıldı:", name, (page.length / 1024).toFixed(0) + " KB");
