// Şekil 1 · Robotun anatomisi: patlatılmış izometrik figür.
// Çalıştır: node visuals/src/build-anatomi.mjs            (açık tema)
//           node visuals/src/build-anatomi.mjs --dark     (koyu tema)
// Birim: milimetre. x = robotun önü, y = robotun solu, z = yukarı. z = 0 zemin.
// Ölçüler PLAN.md B1/B2 ile uyumludur. Yerleşim AŞAMA 13'e kadar ÖNERİ niteliğindedir.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geriHtml } from "./geri.mjs";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { ALL, byCode } from "./parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..");
const theme = process.argv.includes("--dark") ? "dark" : "light";

const WIDTH = 600;
const HEIGHT = 1000;
const AZ = 34;

// Patlatma: her katın tam ayrık durumdaki kayması (mm).
const LIFT = { A: [0, 0, -125], B: [0, 0, 0], BUMP: [52, 0, 0], C: [0, 0, 150], D: [0, 0, 300] };
const E_MIN = 0.12;

// ---------- Kamera ----------
const fitPts = [];
for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2;
  const c = [140 * Math.cos(a), 140 * Math.sin(a)];
  fitPts.push([c[0], c[1], LIFT.A[2] - 4], [c[0], c[1], 90 + LIFT.D[2]], [c[0] + LIFT.BUMP[0], c[1], 44]);
}
const CHG = { x: 40, y: 200, w: 64, d: 40, r: 6 };
fitPts.push(...k.boxCorners(CHG, LIFT.A[2], LIFT.A[2] + 26));
const P = k.fitProjection(fitPts, WIDTH, HEIGHT, { pad: 22, azimuth: AZ, elevation: 27 });

const at = (p) => k.iso(p, P);
const S = (paths, style = {}) => k.solidSvg(paths, { tone: "mid", ...style });
const L = (d, style = {}) => k.lineSvg(d, style);
const D = (pts, style = {}) => k.dotsSvg(pts, { size: 0.45, ...style });
const depth = (p) => k.depthOf(p, P);
const polar = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const rad = (deg) => (deg * Math.PI) / 180;

// Döndürülmüş dikdörtgen taban (merkez, radyal genişlik, teğet derinlik, açı).
function rotRect(cx, cy, w, d, deg) {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
}
// Halka dilimi (iç yarıçap, dış yarıçap, açı aralığı).
function arcBand(r0, r1, a0, a1, steps = 40) {
  const out = [];
  for (let i = 0; i <= steps; i++) out.push(polar(r1, a0 + ((a1 - a0) * i) / steps));
  for (let i = steps; i >= 0; i--) out.push(polar(r0, a0 + ((a1 - a0) * i) / steps));
  return out;
}
const arcPts = (r, a0, a1, steps = 40) => Array.from({ length: steps + 1 }, (_, i) => polar(r, a0 + ((a1 - a0) * i) / steps));

// ---------- Kat listeleri ----------
const layers = { A: [], B: [], BUMP: [], C: [], D: [] };
function put(layer, code, key, svg, bias = 0) {
  layers[layer].push({ code, key: (Array.isArray(key) ? depth(key) : key) + bias, svg });
}

// ============ KAT A · Tabanın altı (paspas, sarhoş teker, uçurum sensörleri, yan fırça) ============
{
  // P31 paspas: cırt bant + mikrofiber bez, arkada hilal.
  const cloth = arcBand(90, 132, 144, 216, 48);
  put("A", "P31", -1e6, `<path class="iso-halo" d="${k.extrude(cloth, 0, 5, P, { convex: false }).fill}"/>`);
  const clothLines = [96, 102, 108, 114, 120, 126].map((r) => k.onTop(arcPts(r, 144, 216, 36), 5, P)).join("");
  put("A", "P31", [-110, 0, 2], S(k.extrude(cloth, 0, 5, P, { convex: false, bevel: 0.6 }), { tone: "mid", inner: "" }) + L(clothLines, { tone: "faint" }));
  const velcro = arcBand(100, 122, 150, 210, 40);
  const hooks = [104, 108, 112, 116, 120].map((r) => k.onTop(arcPts(r, 150, 210, 30), 7, P)).join("");
  put("A", "P31", [-111, 0, 6], S(k.extrude(velcro, 5, 2, P, { convex: false }), { tone: "lo" }) + L(hooks, { tone: "lo" }));

  // P05 sarhoş teker.
  const cx = 116;
  put("A", "P05", [cx, 0, 2], S(G.sphereOf([cx, 0, 4.6], 4.6, P), { tone: "hi" }));
  put("A", "P05", [cx, 0, 5], S(k.cylinder(cx, 0, 7, 5.2, 2.8, P, 40, 0.4), { tone: "mid" }) + L(k.ring(cx, 0, 4.4, 8, P, 32), { tone: "lo" }));
  const mount = { x: cx - 4.5, y: -16, w: 9, d: 32, r: 2 };
  put("A", "P05", [cx, 0, 9], S(k.slabOf(mount, 8, 2, P, 4, 0.5), { tone: "mid" }) + D([at([cx, -12.5, 10]), at([cx, 12.5, 10])], { tone: "mid" }));

  // P07 uçurum sensörleri (TCRT5000), sol-ön ve sağ-ön.
  for (const side of [1, -1]) {
    const y = side * 34;
    const pcb = { x: 91, y: y - 6.5, w: 27, d: 13, r: 1 };
    const pre = [];
    for (const dy of [-3.2, 3.2]) pre.push(S(k.cylinder(113, y + dy, 2.5, 1.2, 6.6, P, 20), { tone: "hi" }));
    const head = S(k.slabOf({ x: 109.5, y: y - 6.3, w: 7, d: 12.6, r: 0.8 }, 5.6, 2.2, P, 2), { tone: "mid" });
    const board = S(k.slabOf(pcb, 7.8, 1.6, P, 2, 0.3), { tone: "mid" });
    const pot = { x: 97, y: y - 3, w: 6, d: 6, r: 0.6 };
    const potSvg = S(k.slabOf(pot, 9.4, 3.4, P, 2, 0.3), { tone: "mid" }) + L(k.ring(100, y, 1.9, 12.8, P, 20), { tone: "lo" }) + L(k.lineOnTop([98.1, y], [101.9, y], 12.8, P), { tone: "mid" });
    const chip = S(k.slabOf({ x: 103.5, y: y - 2.5, w: 4, d: 5, r: 0.3 }, 9.4, 1.2, P, 2), { tone: "lo", crease: "none" });
    const header = S(k.slabOf({ x: 91.6, y: y - 3.9, w: 2.4, d: 7.8, r: 0.3 }, 9.4, 2.4, P, 2), { tone: "mid" }) + D([-2.54, 0, 2.54].map((d) => at([92.8, y + d, 11.8])), { size: 0.4, tone: "hi" });
    put("A", "P07", [104, y, 6], pre.join("") + head + board + chip + potSvg + header);
  }

  // P19 yan fırça, sol-ön köşe. Üç tutam.
  const [bx, by] = [70, 92];
  const tufts = [];
  for (const a0 of [20, 140, 260]) {
    const tip = 40;
    const ring = [polar(7, a0 - 9), polar(tip, a0 - 7), polar(tip + 2, a0), polar(tip, a0 + 7), polar(7, a0 + 9)].map(([x, y]) => [bx + x, by + y]);
    const paths = k.extrude(ring, 3.2, 1.4, P);
    const bristle = [-4, 0, 4].map((o) => k.lineOnTop([bx + polar(8, a0 + o)[0], by + polar(8, a0 + o)[1]], [bx + polar(tip - 1, a0 + o * 0.6)[0], by + polar(tip - 1, a0 + o * 0.6)[1]], 4.6, P)).join("");
    tufts.push({ key: depth([bx + polar(20, a0)[0], by + polar(20, a0)[1], 4]), svg: S(paths, { tone: "mid" }) + L(bristle, { tone: "faint", free: true }) });
  }
  tufts.sort((a, b) => a.key - b.key).forEach((t) => put("A", "P19", t.key - 2, t.svg));
  put("A", "P19", [bx, by, 6], S(k.cylinder(bx, by, 7.5, 3, 5.2, P, 36, 0.4), { tone: "hi" }) + L(k.ring(bx, by, 4.2, 8.2, P, 28), { tone: "lo" }) + D([at([bx, by, 8.2])], { size: 0.6, tone: "hi" }));
}

// ============ KAT B · Taban plakası ve üstündekiler ============
const PLATE_Z = 10;
const PLATE_TOP = 14;
{
  // G1 taban: 280 mm disk, iki tekerlek yuvası.
  const ring = [];
  const N = 140;
  const nx = 26;
  const ny = 100;
  const yEdge = Math.sqrt(140 * 140 - nx * nx);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const p = [140 * Math.cos(a), 140 * Math.sin(a)];
    if (Math.abs(p[0]) < nx) continue;
    ring.push(p);
  }
  // Çentikleri doğru sıraya yerleştir.
  const top = ring.filter(([x, y]) => y >= 0 && x >= nx);
  const leftTop = ring.filter(([x, y]) => y >= 0 && x <= -nx);
  const leftBot = ring.filter(([x, y]) => y < 0 && x <= -nx);
  const botRight = ring.filter(([x, y]) => y < 0 && x >= nx);
  const plate = [...top, [nx, yEdge], [nx, ny], [-nx, ny], [-nx, yEdge], ...leftTop, ...leftBot, [-nx, -yEdge], [-nx, -ny], [nx, -ny], [nx, -yEdge], ...botRight];
  put("B", "G1", -1e6, `<path class="iso-halo" d="${k.extrude(plate, PLATE_Z, 4, P, { convex: false }).fill}"/>`);
  const holes = [[40, 62], [40, -62], [-75, 70], [-75, -70]];
  const vent = [-1, 0, 1].map((i) => k.planOutline({ x: -24 + i * 0, y: -40 + (i + 1) * 30, w: 70, d: 6, r: 3 }, PLATE_TOP, P, 4)).join("");
  put("B", "G1", -5e5, S(k.extrude(plate, PLATE_Z, 4, P, { convex: false, bevel: 1.2 }), { tone: "mid" }) + L(vent, { tone: "faint" }) + D(holes.map(([x, y]) => at([x, y, PLATE_TOP])), { tone: "lo" }));

  // P04 tekerlekler ve P03 motorlar.
  for (const s of [1, -1]) {
    const F = G.frameAlong([0, s * 106, 21.5], [0, s, 0]);
    const tire = S(G.disc(0, 10, 21.5, F, P), { tone: "mid" });
    const tread = k.fadedSvg(G.ribsOf(F, 0.8, 9.2, 21.5, 44, P, { fade: [0.05, 0.45], seams: true }), { tone: "lo" });
    const rim = S(G.disc(10, 11, 15, F, P), { tone: "mid" }) + S(G.disc(11, 12.6, 7, F, P), { tone: "hi" });
    const rimDots = D(G.dotsOf(F, 11, 11, 6, P, { all: true }), { tone: "mid" });
    // Uzak tekerlek tabandan önce çizilir.
    put("B", "P04", s > 0 ? [0, s * 111, 21.5] : -6e5, tire + tread + rim + rimDots, s > 0 ? 30 : 0);
    const shaft = G.frameAlong([0, s * 100, 21.5], [0, s, 0]);
    put("B", "P03", [0, s * 103, 21.5], S(G.disc(0, 6, 1.6, shaft, P), { tone: "hi" }), -2);
    // Motor yatağı (G6).
    const y0 = s > 0 ? 75 : -99;
    put("B", "G6", [0, s * 88, 14], S(k.slabOf({ x: -8.5, y: y0, w: 17, d: 24, r: 1.5 }, PLATE_TOP, 2.5, P, 3, 0.4), { tone: "mid" }) + D([[-6, y0 + 3], [6, y0 + 3], [-6, y0 + 21], [6, y0 + 21]].map(([x, y]) => at([x, y, 16.5])), { tone: "mid" }), -20);
    // Redüktör kutusu, motor gövdesi, enkoder.
    const gy = s > 0 ? 91 : -100;
    const gear = S(k.slabOf({ x: -6, y: gy, w: 12, d: 9, r: 1 }, 16.5, 10, P, 3, 0.4), { tone: "mid" }) + L(k.sideSeam({ x: -6, y: gy, w: 12, d: 9, r: 1 }, 21.5, P, 3), { tone: "faint" });
    const can = G.frameAlong([0, s * 91, 21.5], [0, -s, 0]);
    const motor = S(G.disc(0, 15, 5.8, can, P), { tone: "hi" }) + L(G.arcOf(can, 2, 5.8, P), { tone: "faint" });
    const enc = S(G.disc(15, 16.4, 6.8, can, P), { tone: "mid" }) + S(G.disc(16.4, 18.8, 3.4, can, P), { tone: "lo" });
    // P23 kondansatör enkoder kartının üstünde.
    const ey = s * 75.8;
    const capP23 = S(k.slabOf({ x: -2, y: ey - 0.8, w: 4, d: 1.6, r: 0.6 }, 28.1, 3.6, P, 2), { tone: "hi" });
    const pins = D([-3.8, -1.3, 1.3, 3.8].map((x) => at([x, ey, 28.3])), { size: 0.35, tone: "hi" });
    const parts = [
      { key: depth([0, s * 95.5, 21.5]), code: "P03", svg: gear },
      { key: depth([0, s * 83.5, 21.5]), code: "P03", svg: motor },
      { key: depth([0, s * 74, 21.5]), code: "P03", svg: enc + pins },
      { key: depth([0, s * 75.8, 30]) + 0.5, code: "P23", svg: capP23 },
    ];
    for (const p of parts) put("B", p.code, p.key, p.svg);
    // Motor kayışı (G6).
    const sy = s > 0 ? 93 : -98;
    put("B", "G6", [0, s * 95.5, 28], S(k.slabOf({ x: -8, y: sy, w: 16, d: 5, r: 1 }, 26.5, 1.8, P, 3, 0.3), { tone: "mid" }) + D([at([-6, sy + 2.5, 28.3]), at([6, sy + 2.5, 28.3])], { tone: "hi" }), 4);
  }

  // P30 aralık parçaları (tabandan ara kata).
  for (const [x, y] of [[40, 62], [40, -62], [-75, 70], [-75, -70]]) {
    put("B", "P30", [x, y, 30], S(k.cylinder(x, y, 3.4, PLATE_TOP, 2.4, P, 6), { tone: "mid" }) + S(k.cylinder(x, y, 2.8, PLATE_TOP + 2.4, 62 - PLATE_TOP - 2.4, P, 6), { tone: "mid" }) + L(k.ring(x, y, 1.5, 62, P, 16), { tone: "lo" }));
  }

  // G5 toz haznesi (üstü açık tepsi) ve P32 filtre.
  const BX = -27;
  const BW = 79;
  const BY = -50;
  const BD = 100;
  const BZ = PLATE_TOP;
  const BH = 42;
  const t = 2.6;
  const bin = [];
  bin.push(S(k.slabOf({ x: BX, y: BY, w: BW, d: BD, r: 4 }, BZ, 2, P, 4), { tone: "lo" }));
  bin.push(S(k.slabOf({ x: BX, y: BY, w: t, d: BD, r: 1 }, BZ, BH, P, 2, 0.4), { tone: "mid" }));
  bin.push(S(k.slabOf({ x: BX, y: BY, w: BW, d: t, r: 1 }, BZ, BH, P, 2, 0.4), { tone: "mid" }));
  // Hazne içindeki toz.
  const dust = [];
  for (let i = 0; i < 46; i++) {
    const u = ((i * 37) % 97) / 97;
    const v = ((i * 61) % 89) / 89;
    dust.push(at([BX + 10 + u * (BW - 18), BY + 8 + v * (BD - 16), BZ + 2]));
  }
  bin.push(D(dust, { size: 0.5, tone: "lo" }));
  const binFar = depth([BX, 0, BZ]) - 2;
  put("B", "G5", binFar, bin.join(""));
  // Filtre: hazne arka duvarında dikey kaset.
  const filt = { x: BX + t + 0.6, y: BY + t + 2, w: 5, d: BD - 2 * t - 4, r: 0.8 };
  const pleats = [];
  for (let y = filt.y + 3; y < filt.y + filt.d - 2; y += 3.2) pleats.push(k.segment([filt.x + filt.w, y, BZ + 2], [filt.x + filt.w, y, BZ + BH - 2], P));
  put("B", "P32", binFar + 0.1, S(k.slabOf(filt, BZ + 2, BH - 4, P, 2, 0.4), { tone: "hi" }) + L(pleats.join(""), { tone: "faint" }));
  const near = [];
  near.push(S(k.slabOf({ x: BX + BW - t, y: BY, w: t, d: BD, r: 1 }, BZ, BH, P, 2, 0.4), { tone: "mid" }));
  near.push(S(k.slabOf({ x: BX, y: BY + BD - t, w: BW, d: t, r: 1 }, BZ, BH, P, 2, 0.4), { tone: "mid" }));
  // Kulp.
  near.push(S(k.slabOf({ x: BX + BW, y: -10, w: 3, d: 20, r: 1 }, BZ + BH - 8, 6, P, 2, 0.3), { tone: "mid" }));
  put("B", "G5", [BX + BW, 0, BZ + 20], near.join(""), -50);

  // P17 radyal fan, arkada yatık.
  const FAN = { x: -128, y: -48.5, w: 97, d: 97, r: 16 };
  const fc = [FAN.x + FAN.w / 2, 0];
  const ftop = PLATE_TOP + 33;
  const fan = [];
  fan.push(S(k.slabOf({ x: -126, y: -58, w: 30, d: 10, r: 1.5 }, PLATE_TOP + 3, 27, P, 2, 0.4), { tone: "mid" }));
  fan.push(S(k.slabOf(FAN, PLATE_TOP, 33, P, 8, 1), { tone: "mid", inner: L(k.sideSeam(FAN, PLATE_TOP + 4, P, 8), { tone: "faint" }) }));
  fan.push(L(k.ring(fc[0], fc[1], 31, ftop, P, 72), { tone: "mid" }));
  fan.push(L(k.ring(fc[0], fc[1], 12, ftop, P, 40), { tone: "lo" }));
  const blades = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 360;
    const p0 = polar(12, a);
    const p1 = polar(31, a + 16);
    blades.push(k.lineOnTop([fc[0] + p0[0], fc[1] + p0[1]], [fc[0] + p1[0], fc[1] + p1[1]], ftop, P));
  }
  fan.push(L(blades.join(""), { tone: "lo" }));
  const fHoles = [[FAN.x + 8, FAN.y + 8], [FAN.x + FAN.w - 8, FAN.y + FAN.d - 8]];
  fan.push(L(fHoles.map(([x, y]) => k.ring(x, y, 2.4, ftop, P, 16)).join(""), { tone: "lo" }));
  fan.push(D(fHoles.map(([x, y]) => at([x, y, ftop])), { tone: "mid" }));
  const label = { x: FAN.x + FAN.w - 22, y: FAN.y + 6, w: 16, d: 22, r: 1 };
  fan.push(L(k.planOutline(label, ftop, P, 3), { tone: "faint" }));
  fan.push(L([0, 1, 2].map((i) => k.lineOnTop([label.x + 3 + i * 4, label.y + 4], [label.x + 3 + i * 4, label.y + 18 - i * 4], ftop, P)).join(""), { tone: "lo", free: true }));
  put("B", "P17", [fc[0], 0, PLATE_TOP + 16], fan.join(""), -40);

  // P09 pil yuvası ve P10 hücreler, önde.
  const HB = { x: 58, y: -39, w: 61, d: 78, r: 2 };
  put("B", "P09", [88, 0, 15], S(k.slabOf(HB, PLATE_TOP, 2.5, P, 3, 0.5), { tone: "mid" }) + S(k.slabOf({ x: HB.x, y: HB.y, w: HB.w, d: 3.5, r: 1 }, PLATE_TOP, 20, P, 2, 0.4), { tone: "mid" }), -30);
  for (const dx of [77.5, 97.5]) put("B", "P09", [dx, 0, 17], S(k.slabOf({ x: dx - 1, y: -34, w: 2, d: 68, r: 0.6 }, PLATE_TOP + 2.5, 4, P, 2), { tone: "mid" }), -25);
  const cells = [68, 88, 108];
  cells.forEach((x, i) => {
    const F = G.frameAlong([x, -32.6, 25.6], [0, 1, 0]);
    const body = S(G.disc(0, 65, 9, F, P), { tone: "hi", inner: L(G.arcOf(F, 7, 9, P) + G.arcOf(F, 58, 9, P), { tone: "faint" }) });
    const plus = i % 2 === 0 ? 65 : 0;
    const nub = i % 2 === 0 ? G.disc(65, 66.6, 3.2, F, P) : G.disc(-1.6, 0, 3.2, F, P);
    put("B", "P10", [x, 0, 25.6], (i % 2 ? S(nub, { tone: "hi" }) : "") + body + (i % 2 ? "" : S(nub, { tone: "hi" })), 0);
    void plus;
  });
  put("B", "P09", [88, 37, 24], S(k.slabOf({ x: HB.x, y: HB.y + HB.d - 3.5, w: HB.w, d: 3.5, r: 1 }, PLATE_TOP, 20, P, 2, 0.4), { tone: "mid" }) + D([68, 88, 108].map((x) => at([x, HB.y + HB.d - 1.75, PLATE_TOP + 20])), { tone: "hi" }), 40);

  // P27 denge fişi (JST-XH 4 pin) ve P28 pil kabloları.
  const jst = { x: 64, y: 44, w: 12, d: 6, r: 0.6 };
  const jstSvg = S(k.slabOf(jst, PLATE_TOP, 5.5, P, 2, 0.3), { tone: "hi" }) + D([0, 1, 2, 3].map((i) => at([jst.x + 1.5 + i * 3, jst.y + 3, PLATE_TOP + 5.5])), { size: 0.38, tone: "mid" });
  const wireLead = [];
  for (const [i, x] of [[0, 65.5], [1, 68.5], [2, 71.5], [3, 74.5]]) {
    const from = at([x - 2 + i * 0.2, 39, PLATE_TOP + 12 + i]);
    const to = at([x, 44, PLATE_TOP + 4.5]);
    wireLead.push(k.wireSvg(from, to, { tone: i === 3 ? "red" : "mid", size: 0.9 }));
  }
  put("B", "P28", [70, 42, 24], wireLead.join(""), 41);
  put("B", "P27", [70, 47, 16], jstSvg, 42);

  // P18 yan fırça motoru (dikey) ve P23 kondansatör.
  const [mx, my] = [70, 92];
  const bm = [];
  bm.push(S(k.slabOf({ x: mx - 8, y: my - 8, w: 16, d: 16, r: 2 }, PLATE_TOP, 2.5, P, 3, 0.4), { tone: "mid" }));
  bm.push(D(k.corners({ x: mx - 8, y: my - 8, w: 16, d: 16 }, 2.4).map(([x, y]) => at([x, y, 16.5])), { tone: "mid" }));
  bm.push(S(k.slabOf({ x: mx - 6, y: my - 5, w: 12, d: 10, r: 1 }, 16.5, 9, P, 3, 0.4), { tone: "mid" }));
  bm.push(S(k.cylinder(mx, my, 5.8, 25.5, 15, P, 32), { tone: "hi", inner: L(k.sideArc(mx, my, 5.8, 28, P, 20), { tone: "faint" }) }));
  bm.push(S(k.cylinder(mx, my, 4.2, 40.5, 1.6, P, 28), { tone: "mid" }));
  bm.push(S(k.slabOf({ x: mx - 3.4, y: my - 0.6, w: 1.2, d: 1.2, r: 0.2 }, 42.1, 2.4, P, 2), { tone: "hi", crease: "none" }));
  bm.push(S(k.slabOf({ x: mx + 2.2, y: my - 0.6, w: 1.2, d: 1.2, r: 0.2 }, 42.1, 2.4, P, 2), { tone: "hi", crease: "none" }));
  put("B", "P18", [mx, my, 28], bm.join(""), 0);
  put("B", "P23", [mx, my + 1, 45], S(k.slabOf({ x: mx - 2, y: my + 0.7, w: 4, d: 1.5, r: 0.6 }, 42.1, 3.8, P, 2), { tone: "hi" }), 1);

  // P08 tampon mikro switchleri, açı ±28°.
  for (const s of [1, -1]) {
    const a = s * 28;
    const [cx, cy] = polar(116, a);
    const body = k.extrude(rotRect(cx, cy, 6.5, 20, a), PLATE_TOP, 10, P, { bevel: 0.3 });
    const lever = k.extrude(rotRect(...polar(123, a + s * 2), 7, 3.6, a), PLATE_TOP + 7.5, 1, P);
    const [rx, ry] = polar(126.6, a + s * 2);
    const pins = [-6, 0, 6].map((o) => {
      const p = polar(116, a);
      const t = [-Math.sin(rad(a)), Math.cos(rad(a))];
      return at([p[0] + t[0] * o - Math.cos(rad(a)) * 3.25, p[1] + t[1] * o - Math.sin(rad(a)) * 3.25, PLATE_TOP + 10]);
    });
    put("B", "P08", [cx, cy, 20], S(body, { tone: "mid" }) + S(lever, { tone: "hi" }) + S(k.cylinder(rx, ry, 1.6, PLATE_TOP + 6.6, 2.8, P, 16), { tone: "hi" }) + D(pins, { size: 0.42, tone: "hi" }), 0);
  }
}

// ============ TAMPON (G4), öne doğru patlar ============
{
  const shell = arcBand(129, 137, -72, 72, 60);
  const rubber = arcBand(137, 139.5, -64, 64, 54);
  const ribs = [-50, -25, 0, 25, 50].map((a) => k.segment([...polar(139.5, a), 24], [...polar(139.5, a), 38], P)).join("");
  put("BUMP", "G4", 0, S(k.extrude(shell, 18, 26, P, { convex: false, bevel: 0.6 }), { tone: "mid", inner: L(k.ringSeam(arcPts(137, -72, 72, 60), 31, P), { tone: "faint" }) }));
  put("BUMP", "G4", 1, S(k.extrude(rubber, 24, 14, P, { convex: false }), { tone: "lo" }) + L(ribs, { tone: "faint" }));
}

// ============ KAT C · Ara kat ve elektronik ============
const DECK = 62;
const DT = DECK + 3;
{
  put("C", "G2", -1e6, `<path class="iso-halo" d="${k.cylinder(0, 0, 126, DECK, 3, P, 96).fill}"/>`);
  const holes = [[40, 62], [40, -62], [-75, 70], [-75, -70]];
  put("C", "G2", -9e5, S(k.cylinder(0, 0, 126, DECK, 3, P, 96, 1.2), { tone: "mid", inner: "" }) + L(k.ring(0, 0, 121, DT, P, 96), { tone: "faint" }));
  holes.forEach(([x, y]) => put("C", "P30", [x, y, DT], S(k.cylinder(x, y, 3, DT, 1.8, P, 20), { tone: "mid" }) + L(k.lineOnTop([x - 2.1, y - 2.1], [x + 2.1, y + 2.1], DT + 1.8, P), { tone: "lo" }), -100));

  // İki pertinaks (P25) ve ayak parçaları.
  const BZ0 = DT + 6;
  const BZ1 = BZ0 + 1.6;
  const boards = [
    { x: -30, y: -35, w: 92, d: 70, r: 2 },
    { x: -108, y: -46, w: 70, d: 92, r: 2 },
  ];
  for (const b of boards) {
    for (const [x, y] of k.corners(b, 3.5)) put("C", "P30", [x, y, DT + 3], S(k.cylinder(x, y, 2.2, DT, 6, P, 6), { tone: "mid" }), -80);
    const holesGrid = k.dotGrid(b.x + 3.5, b.y + 3.5, Math.floor((b.w - 7) / 5.08) + 1, Math.floor((b.d - 7) / 5.08) + 1, 5.08, BZ1, P);
    put("C", "P25", -7e5 + depth([b.x + b.w / 2, b.y + b.d / 2, 0]), S(k.slabOf(b, BZ0, 1.6, P, 3, 0.5), { tone: "mid" }) + D(holesGrid, { size: 0.32, tone: "lo" }) + D(k.corners(b, 3.5).map(([x, y]) => at([x, y, BZ1])), { size: 0.55, tone: "mid" }));
  }

  // --- Ana kart ---
  // P26 dişi soketler ve P01 ESP32.
  const sockH = 8.5;
  for (const y of [-12.7, 12.7]) {
    const sock = { x: -27, y: y - 1.3, w: 49, d: 2.6, r: 0.4 };
    put("C", "P26", [-2.5, y, BZ1 + 4], S(k.slabOf(sock, BZ1, sockH, P, 2, 0.3), { tone: "mid" }) + D(Array.from({ length: 19 }, (_, i) => at([sock.x + 1.6 + i * 2.54, y, BZ1 + sockH])), { size: 0.3, tone: "hi" }), -10);
  }
  const EZ = BZ1 + sockH;
  const esp = { x: -28, y: -14, w: 52, d: 28, r: 1.2 };
  const espParts = [];
  espParts.push(S(k.slabOf(esp, EZ, 1.6, P, 3, 0.4), { tone: "mid" }));
  const ET = EZ + 1.6;
  espParts.push(S(k.slabOf({ x: 6, y: -8.5, w: 16, d: 17, r: 0.6 }, ET, 3.2, P, 2, 0.5), { tone: "hi" }));
  espParts.push(k.faceTextSvg(k.topMatrix([14, 0], ET + 3.2, P, "x"), "ESP32", { size: 3.1, tone: "lo", anchor: "middle" }));
  const ant = [];
  for (let i = 0; i <= 6; i++) ant.push([22.6 + (i % 2) * 0.9, -7 + i * 2.3]);
  espParts.push(L(k.onTop([[22.6, -7], ...ant.slice(1)], ET, P), { tone: "lo", free: true }));
  espParts.push(S(k.slabOf({ x: -29.5, y: -4, w: 6, d: 8, r: 0.6 }, ET, 2.8, P, 2, 0.3), { tone: "mid" }));
  for (const [x, y, name] of [[-21, -10, "EN"], [-21, 10, "BOOT"]]) {
    espParts.push(S(k.slabOf({ x: x - 2.2, y: y - 1.6, w: 4.4, d: 3.2, r: 0.4 }, ET, 1.6, P, 2), { tone: "mid" }));
    espParts.push(S(k.cylinder(x, y, 0.9, ET + 1.6, 0.6, P, 12), { tone: "hi" }));
    void name;
  }
  espParts.push(S(k.slabOf({ x: -14, y: -4, w: 5, d: 8, r: 0.4 }, ET, 1, P, 2), { tone: "lo", crease: "none" }));
  espParts.push(D([at([-8, 6, ET])], { size: 0.8, tone: "hi" }));
  put("C", "P01", [-2, 0, EZ + 2], espParts.join(""), 0);

  // P02 TB6612 kartı, iki sıra header üstünde.
  const tb = { x: 31, y: 10, w: 21, d: 20, r: 1 };
  const tbParts = [];
  for (const y of [11.4, 27.2]) tbParts.push(S(k.slabOf({ x: 31.5, y: y - 1.2, w: 20, d: 2.4, r: 0.3 }, BZ1, 7, P, 2), { tone: "mid" }));
  tbParts.push(S(k.slabOf(tb, BZ1 + 7, 1.6, P, 3, 0.4), { tone: "mid" }));
  tbParts.push(S(k.slabOf({ x: 37.5, y: 16.5, w: 8, d: 7, r: 0.4 }, BZ1 + 8.6, 1.2, P, 2), { tone: "lo", crease: "none" }));
  tbParts.push(D(Array.from({ length: 8 }, (_, i) => at([32.6 + i * 2.54, 11.4, BZ1 + 8.6])), { size: 0.3, tone: "hi" }));
  tbParts.push(D(Array.from({ length: 8 }, (_, i) => at([32.6 + i * 2.54, 28.6, BZ1 + 8.6])), { size: 0.3, tone: "hi" }));
  put("C", "P02", [41, 20, BZ1 + 5], tbParts.join(""), 0);

  // P24 470 µF kondansatör (ana kart).
  const cap = (x, y, code, bias = 0) => {
    const h = 12;
    const vent = k.lineOnTop([x - 3.2, y], [x + 3.2, y], BZ1 + h, P) + k.lineOnTop([x, y - 3.2], [x, y + 3.2], BZ1 + h, P);
    put("C", code, [x, y, BZ1 + 6], S(k.cylinder(x, y, 5, BZ1, h, P, 40, 0.5), { tone: "hi", inner: L(k.sideArc(x, y, 5, BZ1 + h - 2, P, 24), { tone: "faint" }) }) + L(k.ring(x, y, 3.2, BZ1 + h, P, 32), { tone: "lo" }) + L(vent, { tone: "lo" }), bias);
  };
  cap(8, 25, "P24");

  // P20 MOSFET'ler (TO-220) ve P21 diyotlar, P22 dirençler.
  for (const [i, y] of [[0, -31], [1, -18]]) {
    const body = { x: 42, y, w: 4.5, d: 10, r: 0.4 };
    const tab = { x: 40.7, y, w: 1.3, d: 10, r: 0.2 };
    const legs = [2, 5, 8].map((o) => S(k.slabOf({ x: 43.8, y: y + o - 0.4, w: 0.8, d: 0.8, r: 0.1 }, BZ1, 3, P, 2), { tone: "hi", crease: "none" })).join("");
    const t = S(k.slabOf(tab, BZ1 + 3, 15.5, P, 2), { tone: "hi" }) + L(k.sideRing([41.35 + 0.66, y + 5, BZ1 + 15.2], 1.6, "x", P), { tone: "lo" });
    const b = S(k.slabOf(body, BZ1 + 3, 9, P, 2, 0.3), { tone: "mid" });
    put("C", "P20", [44, y + 5, BZ1 + 8], legs + t + b, 0);
    // Diyot: x yönünde yatık.
    const F = G.frameAlong([49, y + 5, BZ1 + 1.6], [1, 0, 0]);
    const lead = L(k.segment([47, y + 5, BZ1 + 1.6], [49, y + 5, BZ1 + 1.6], P) + k.segment([54.2, y + 5, BZ1 + 1.6], [56.2, y + 5, BZ1 + 1.6], P), { tone: "mid" });
    put("C", "P21", [52, y + 5, BZ1 + 1.6], lead + S(G.disc(0, 5.2, 1.35, F, P), { tone: "mid", inner: L(G.arcOf(F, 4.2, 1.35, P), { tone: "hi" }) }) + D([at([47, y + 5, BZ1]), at([56.2, y + 5, BZ1])], { size: 0.55, tone: "mid" }), 1);
    void i;
  }
  const resistor = (x, y, bands) => {
    const F = G.frameAlong([x, y, BZ1 + 1.2], [0, 1, 0]);
    const lead = L(k.segment([x, y - 2, BZ1 + 1.2], [x, y, BZ1 + 1.2], P) + k.segment([x, y + 6, BZ1 + 1.2], [x, y + 8, BZ1 + 1.2], P), { tone: "mid" });
    const inner = L(bands.map((s) => G.arcOf(F, s, 1.1, P)).join(""), { tone: "lo" });
    put("C", "P22", [x, y + 3, BZ1 + 1.2], lead + S(G.disc(0, 6, 1.1, F, P), { tone: "hi", inner }) + D([at([x, y - 2, BZ1]), at([x, y + 8, BZ1])], { size: 0.55, tone: "mid" }), 0);
  };
  resistor(30, -32, [1.2, 2.2, 3.2, 4.8]);
  resistor(34, -32, [1.2, 2.2, 3.2, 4.8]);
  resistor(30, -18, [1.2, 2.2, 3.2, 4.8]);
  resistor(34, -18, [1.2, 2.2, 3.2, 4.8]);

  // P27 JST konnektörleri (ana kart ön kenarı).
  for (const y of [-30, -20, -6, 4]) {
    const j = { x: 55, y, w: 5.8, d: 8, r: 0.5 };
    put("C", "P27", [58, y + 4, BZ1 + 3], S(k.slabOf(j, BZ1, 6, P, 2, 0.3), { tone: "hi" }) + D([1.5, 4, 6.5].map((o) => at([j.x + 2.9, y + o, BZ1 + 6])), { size: 0.34, tone: "mid" }), 0);
  }

  // --- Güç kartı ---
  // P11 BMS.
  const bms = { x: -104, y: -42, w: 24, d: 50, r: 1 };
  const bmsParts = [S(k.slabOf(bms, BZ1, 1.6, P, 3, 0.4), { tone: "mid" })];
  for (let i = 0; i < 6; i++) bmsParts.push(S(k.slabOf({ x: -100 + (i % 2) * 9, y: -38 + Math.floor(i / 2) * 9, w: 6, d: 5, r: 0.3 }, BZ1 + 1.6, 1.1, P, 2), { tone: "lo", crease: "none" }));
  bmsParts.push(S(k.slabOf({ x: -101, y: -6, w: 18, d: 5, r: 0.4 }, BZ1 + 1.6, 6, P, 2, 0.3), { tone: "hi" }));
  bmsParts.push(D([0, 1, 2, 3].map((i) => at([-98.5 + i * 4.3, -3.5, BZ1 + 7.6])), { size: 0.38, tone: "mid" }));
  put("C", "P11", [-92, -17, BZ1 + 2], bmsParts.join(""), 0);

  // P13 buck (MP1584 biçimi).
  const buck = { x: -74, y: -42, w: 17, d: 22, r: 0.8 };
  const bk = [S(k.slabOf(buck, BZ1, 1.6, P, 3, 0.4), { tone: "mid" })];
  bk.push(S(k.slabOf({ x: -71, y: -38, w: 7, d: 7, r: 0.6 }, BZ1 + 1.6, 4, P, 2, 0.4), { tone: "hi" }));
  bk.push(S(k.slabOf({ x: -71, y: -28, w: 6, d: 6, r: 0.4 }, BZ1 + 1.6, 3.4, P, 2, 0.3), { tone: "mid" }) + L(k.ring(-68, -25, 1.8, BZ1 + 5, P, 20), { tone: "lo" }) + L(k.lineOnTop([-69.3, -26.3], [-66.7, -23.7], BZ1 + 5, P), { tone: "hi" }));
  bk.push(S(k.slabOf({ x: -62, y: -36, w: 3.5, d: 4, r: 0.3 }, BZ1 + 1.6, 1.2, P, 2), { tone: "lo", crease: "none" }));
  bk.push(D([[-72.5, -40.5], [-58.5, -40.5], [-72.5, -21.5], [-58.5, -21.5]].map(([x, y]) => at([x, y, BZ1 + 1.6])), { size: 0.55, tone: "mid" }));
  put("C", "P13", [-65, -31, BZ1 + 2], bk.join(""), 0);

  // P14 sigorta yuvası + sigorta.
  const fh = { x: -102, y: 16, w: 24, d: 9, r: 1 };
  put("C", "P14", [-90, 20, BZ1 + 4], S(k.slabOf(fh, BZ1, 6.5, P, 3, 0.4), { tone: "mid" }) + S(k.slabOf({ x: -97, y: 17.5, w: 14, d: 6, r: 0.8 }, BZ1 + 6.5, 4.5, P, 3, 0.4), { tone: "hi" }) + L(k.planOutline({ x: -95, y: 18.6, w: 10, d: 3.8, r: 0.6 }, BZ1 + 11, P, 2), { tone: "lo" }), 0);

  // P16 XT60 (takılı çift).
  const xt = (x, y, len, tone) => {
    const ring = [[x, y], [x + 8, y], [x + 8, y + len], [x + 2.2, y + len], [x, y + len - 2.2]];
    return S(k.extrude(ring, BZ1, 8, P, { bevel: 0.3 }), { tone });
  };
  put("C", "P16", [-66, 28, BZ1 + 4], xt(-70, 18, 15, "hi") + xt(-70, 33, 11, "mid") + L(k.sideSeam({ x: -70, y: 18, w: 8, d: 26, r: 0 }, BZ1 + 4, P, 2), { tone: "faint" }), 0);
  // P28 kablolar ve P29 makaron (XT60 arkası).
  for (const [x, tone] of [[-68, "red"], [-64, "mid"]]) {
    const F = G.frameAlong([x, 44, BZ1 + 4], [0, 1, 0]);
    put("C", "P29", [x, 47, BZ1 + 4], S(G.disc(0, 6, 1.9, F, P), { tone: "hi" }), 2);
    put("C", "P28", [x, 52, BZ1 + 4], k.wireSvg(at([x, 50, BZ1 + 4]), at([-56 + (x + 66) * 0.6, 62, DT + 1.2]), { via: [at([x, 55, BZ1 + 3]), at([x + 4, 60, DT + 3])], tone, size: 0.9 }), 3);
  }
  // Ana karttan güç kartına kablolar (P28).
  for (const [y, tone] of [[-28, "red"], [-24, "mid"]]) put("C", "P28", [-34, y, BZ1 + 1], k.wireSvg(at([-55, y, BZ1]), at([-27, y + 2, BZ1]), { via: [at([-45, y, DT + 0.8]), at([-35, y + 1, DT + 0.8])], tone, size: 0.9 }), -50);

  // Kablo geçiş deliği (G2): pil kabloları buradan tabana iner.
  put("C", "G2", [-56, 62, DT], S(k.cylinder(-56, 62, 4.6, DT, 1.2, P, 32, 0.3), { tone: "mid" }) + `<path class="iso-shade" data-shade="0" d="${k.ring(-56, 62, 2.8, DT + 1.2, P, 28)}"/>` + L(k.ring(-56, 62, 2.8, DT + 1.2, P, 28), { tone: "mid" }), -60);
  // P24 ikinci kondansatör (güç kartı).
  cap(-48, -34, "P24");

  // P15 açma-kapama anahtarı (arka kenar).
  const sw = { x: -123, y: -10, w: 11, d: 20, r: 1.5 };
  put("C", "P15", [-118, 0, DT + 5], S(k.slabOf(sw, DT, 10, P, 3, 0.5), { tone: "mid" }) + S(k.slabOf({ x: -121, y: -7, w: 7, d: 7, r: 0.8 }, DT + 10, 2.8, P, 2, 0.3), { tone: "hi" }) + S(k.slabOf({ x: -121, y: 0, w: 7, d: 7, r: 0.8 }, DT + 10, 1.4, P, 2, 0.3), { tone: "mid" }) + D([at([-117.5, -3.5, DT + 12.8])], { size: 0.6, tone: "hi" }), 0);

  // P33 DC şarj soketi: arka kenarda dik braket, namlu dışa (-x) bakar.
  {
    const br = { x: -122, y: 11, w: 1.6, d: 12, r: 0.3 };
    const out = G.frameAlong([-122, 17, DT + 5], [-1, 0, 0]);
    const inn = G.frameAlong([-120.4, 17, DT + 5], [1, 0, 0]);
    put("C", "P33", [-118, 17, DT + 5],
      S(k.slabOf({ x: -122, y: 11, w: 9, d: 12, r: 0.6 }, DT, 1.4, P, 2, 0.3), { tone: "mid" }) +
      S(k.slabOf(br, DT + 1.4, 8.6, P, 2, 0.3), { tone: "mid" }) +
      S(G.disc(0, 8, 3.6, inn, P), { tone: "lo" }) +
      S(G.disc(0, 1.6, 4.6, out, P), { tone: "hi" }) +
      S(G.disc(1.6, 2.2, 3.2, out, P), { tone: "mid" }) +
      D([at([-120.4 + 8, 15.4, DT + 5]), at([-120.4 + 8, 18.6, DT + 5])], { size: 0.45, tone: "hi" }), 0);
  }

  // P06 VL53L0X sensörler: ön kenarda, dışa bakan dikey kartlar.
  for (const a of [-40, 0, 40]) {
    const [bx, by] = polar(117, a);
    const bracket = k.extrude(rotRect(bx, by, 9, 15, a), DT, 2, P, { bevel: 0.3 });
    const pcb = k.extrude(rotRect(...polar(120.5, a), 1.6, 13, a), DT + 2, 17, P);
    const chip = k.extrude(rotRect(...polar(122.2, a), 1.8, 4.6, a), DT + 11, 2.6, P);
    const t = [-Math.sin(rad(a)), Math.cos(rad(a))];
    const [px, py] = polar(121.3, a);
    const pins = [-5, -3, -1, 1, 3, 5].map((o) => at([px + t[0] * o, py + t[1] * o, DT + 19]));
    put("C", "P06", [bx, by, DT + 8], S(bracket, { tone: "mid" }) + S(pcb, { tone: "mid" }) + S(chip, { tone: "hi" }) + D(pins, { size: 0.32, tone: "hi" }), 0);
  }
  // P28 sensör kablosu: JST'den ön sensöre.
  put("C", "P28", [80, 0, DT], k.wireSvg(at([60.8, 8, BZ1 + 3]), at([116.5, 0, DT + 2]), { via: [at([66, 8, DT + 0.8]), at([100, 2, DT + 0.8])], tone: "mid", size: 0.9 }), -40);
}

// ============ KAT D · Örümcek kabuğu ve 8 bacak ============
{
  const Z0 = 63;
  const F = G.frameOf([0, 0, Z0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const R = 137;
  const H = 21;
  const zOn = (r) => Z0 + 3 + H * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
  const prof = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const u = Math.sin((i / n) * Math.PI / 2);
    const s = 3 + H * u;
    const r = R * Math.sqrt(Math.max(0, 1 - u * u));
    prof.push([s, r, i > 0 && i < n ? 1 : 0]);
  }
  put("D", "G3", -1e6, `<path class="iso-halo" d="${k.cylinder(0, 0, 140, Z0, 3, P, 96).fill}"/>`);
  const lip = S(G.disc(0, 3, 140, F, P), { tone: "mid" });
  const dome = S(G.lathe([[3, 0], [3, R], ...prof.slice(1)], F, P), { tone: "mid", inner: L(G.arcOf(F, 3.6, R - 0.5, P, { slope: -4 }), { tone: "faint" }) });
  // Kabuk deseni: baş-göğüs bölgesi sınırı (kapalı eğri) ve sırt çizgisi.
  const oval = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = 30 + 52 * Math.cos(t);
    const y = 42 * Math.sin(t);
    oval.push(at([x, y, zOn(Math.hypot(x, y)) + 0.2]));
  }
  const abd = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = -62 + 38 * Math.cos(t);
    const y = 30 * Math.sin(t);
    abd.push(at([x, y, zOn(Math.hypot(x, y)) + 0.2]));
  }
  const pattern = L(k.pathOf(oval, true), { tone: "lo" }) + L(k.pathOf(abd, true), { tone: "faint" }) + D([at([20, 0, zOn(20) + 0.2])], { size: 0.9, tone: "mid" });
  put("D", "G3", -9e5, lip + dome + pattern);
  // Gözler.
  const eyes = [[62, 6, 3.4], [62, -6, 3.4], [57, 15, 2.4], [57, -15, 2.4], [68, 13, 2], [68, -13, 2], [52, 4, 1.8], [52, -4, 1.8]];
  eyes.sort((a, b) => depth([a[0], a[1], 0]) - depth([b[0], b[1], 0])).forEach(([x, y, r]) => put("D", "G3", -8e5 + depth([x, y, 0]), S(G.sphereOf([x, y, zOn(Math.hypot(x, y)) + r * 0.45], r, P), { tone: "hi" })));
  // Bacaklar.
  const legAngles = [50, -50, 82, -82, 116, -116, 150, -150];
  for (const a of legAngles) {
    const front = Math.abs(a) === 50;
    const code = "G3";
    const w = front ? 4.6 : 3.6;
    const base = [...polar(66, a), 0];
    base[2] = zOn(66) + w / 2;
    const knee = [...polar(101, a), zOn(101) + 6];
    const foot = [...polar(134, a), Z0 + 3 + w / 2];
    const seg = (A, B, width) => {
      const d = G.sub3(B, A);
      const len = G.len3(d);
      const Fr = G.frameAlong(A, G.unit3(d));
      const h = width / 2;
      return G.prismOf(Fr, [[-h, -h], [h, -h], [h, h], [-h, h]], 0, len, P);
    };
    const pieces = [
      { k: depth(base), svg: S(G.sphereOf(base, w * 0.75, P), { tone: "mid" }) },
      { k: depth(G.lerp3(base, knee, 0.5)), svg: S(seg(base, knee, w), { tone: front ? "hi" : "mid" }) },
      { k: depth(G.lerp3(knee, foot, 0.5)), svg: S(seg(knee, foot, w * 0.85), { tone: front ? "hi" : "mid" }) },
      { k: depth(knee) + 1, svg: S(G.sphereOf(knee, w * 0.7, P), { tone: "mid" }) },
      { k: depth(foot) + 1, svg: S(G.sphereOf(foot, w * 0.6, P), { tone: "mid" }) },
    ];
    // Ön bacaklar fırça kolunu temsil eder: uçta küçük fırça göbeği.
    if (front && a > 0) pieces.push({ k: depth(foot) + 2, svg: S(k.cylinder(foot[0], foot[1], 3.4, foot[2] - 1.2, 2.4, P, 24), { tone: "hi" }) });
    const legKey = depth([...polar(100, a), 80]);
    const svg = pieces.sort((p, q) => p.k - q.k).map((p) => p.svg).join("");
    put("D", code, -7e5 + legKey, svg);
  }
}

// ============ Şarj adaptörü (P12), zeminde ============
const charger = [];
{
  const z = LIFT.A[2];
  charger.push(`<path class="iso-halo" d="${k.haloOf(CHG, z, 26, P)}"/>`);
  // Kablo: adaptörden XT60 tipi fişe.
  const plug = { x: 128, y: 196, w: 9, d: 16, r: 1 };
  charger.push(k.wireSvg(at([CHG.x + CHG.w, CHG.y + 20, z + 6]), at([plug.x, plug.y + 8, z + 4]), { via: [at([CHG.x + CHG.w + 10, CHG.y + 20, z + 3]), at([plug.x - 12, plug.y + 8, z + 3])], tone: "mid", size: 0.9 }));
  charger.push(S(k.slabOf(plug, z, 8, P, 2, 0.3), { tone: "mid" }));
  const wall = { x: CHG.x - 46, y: CHG.y + 4, w: 14, d: 18, r: 2 };
  charger.push(S(k.slabOf(wall, z, 12, P, 3, 0.5), { tone: "mid" }));
  charger.push(S(k.slabOf({ x: wall.x - 6, y: wall.y + 4, w: 6, d: 1.6, r: 0.3 }, z + 5, 1.6, P, 2), { tone: "hi" }) + S(k.slabOf({ x: wall.x - 6, y: wall.y + 12.4, w: 6, d: 1.6, r: 0.3 }, z + 5, 1.6, P, 2), { tone: "hi" }));
  charger.push(k.wireSvg(at([CHG.x, CHG.y + 20, z + 6]), at([wall.x + wall.w, wall.y + 9, z + 6]), { via: [at([CHG.x - 12, CHG.y + 22, z + 2])], tone: "mid", size: 0.9 }));
  charger.push(S(k.slabOf(CHG, z, 26, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(CHG, z + 13, P, 6), { tone: "faint" }) }));
  const lab = { x: CHG.x + 8, y: CHG.y + 8, w: 34, d: 24, r: 1.5 };
  charger.push(L(k.planOutline(lab, z + 26, P, 3), { tone: "lo" }));
  charger.push(L([0, 1, 2].map((i) => k.lineOnTop([lab.x + 5 + i * 6, lab.y + 4], [lab.x + 5 + i * 6, lab.y + 20 - i * 5], z + 26, P)).join(""), { tone: "lo", free: true }));
  charger.push(D([at([CHG.x + CHG.w - 8, CHG.y + CHG.d - 8, z + 26])], { size: 1.1, tone: "hi" }));
}

// ---------- Birleştirme ----------
const order = ["A", "B", "BUMP", "C", "D"];
const layerSvg = order.map((name) => {
  const items = layers[name].sort((a, b) => a.key - b.key);
  const body = items.map((it) => `<g class="pt" data-code="${it.code}">${it.svg}</g>`).join("");
  const off = LIFT[name];
  return `<g data-layer="${name}" transform="${k.translateAlong(P, off)}">${body}</g>`;
});
const chargerSvg = `<g class="pt" data-code="P12">${charger.join("")}</g>`;

const unit = { x: k.axisVector(P, [1, 0, 0]), z: k.axisVector(P, [0, 0, 1]) };
const label =
  "Örümcek temizlik robotunun patlatılmış izometrik çizimi. Alttan üste: paspas, sarhoş teker, uçurum sensörleri ve yan fırça; tekerlekler, motorlar, toz haznesi, fan ve pil yuvası olan taban; öne doğru ayrılmış tampon; devre kartları olan ara kat; en üstte sekiz bacaklı örümcek kabuğu. Yanda şarj adaptörü.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: [chargerSvg, ...layerSvg] });

// Lejant: kod listesi (düğmeler).
const groups = ["Beyin", "Güç", "Hareket", "Algılama", "Temizlik", "Devre", "Gövde"];
const listHtml = groups
  .map((g) => {
    const items = ALL.filter((p) => p.group === g)
      .map((p) => `<button type="button" class="an-code" data-pick="${p.code}"><b>${p.code}</b> ${p.name}</button>`)
      .join("");
    return `<div class="an-group"><span class="an-gname">${g}</span>${items}</div>`;
  })
  .join("");

const css = `
.pt{cursor:pointer}
.pt[data-on] .iso-edge{stroke:var(--anatomy-lit);stroke-width:1.1px}
.pt[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.pt[data-on] .iso-shade{fill:var(--anatomy-lit-shade)}
.pt[data-on] .iso-fill{fill:var(--anatomy-face)}
.pt[data-on] .iso-line[data-tone="faint"],.pt[data-on] .iso-line[data-tone="lo"]{stroke:var(--anatomy-mid)}
.an-info{min-height:4.8em;margin:14px 0 4px;padding:12px 14px;box-shadow:0 0 0 1px var(--anatomy-faint);color:var(--anatomy-text);font-size:14px;line-height:1.55}
.an-info b{color:var(--anatomy-strong);font-family:var(--anatomy-mono);font-weight:600;margin-right:6px}
.an-info .an-name{color:var(--anatomy-strong)}
.an-bar{display:flex;gap:10px;align-items:center;margin:10px 0 2px;flex-wrap:wrap}
.an-btn{font:inherit;font-size:13px;padding:6px 12px;background:var(--anatomy-card);color:var(--anatomy-strong);border:0;box-shadow:0 0 0 1px var(--anatomy-mid);cursor:pointer}
.an-btn:focus-visible,.an-code:focus-visible{outline:2px solid var(--anatomy-lit);outline-offset:2px}
.an-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px 18px;margin-top:14px}
.an-group{display:flex;flex-direction:column;gap:2px}
.an-gname{font-family:var(--anatomy-mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--anatomy-muted);margin-bottom:4px}
.an-code{all:unset;cursor:pointer;font-size:13px;line-height:1.4;color:var(--anatomy-text);padding:2px 4px}
.an-code b{font-family:var(--anatomy-mono);font-weight:600;color:var(--anatomy-strong);margin-right:4px}
.an-code[data-on]{background:var(--anatomy-faint);color:var(--anatomy-strong)}
`;

const bodyHtml =
  k.plateHtml({
    fig: "Şekil 1",
    title: "Robotun anatomisi",
    hint: "Bir parçanın üstüne gel",
    readout: "P01 · ESP32 DevKit V1",
    keys: [
      { mark: "lit", label: "Seçili parça" },
      { mark: "red", label: "Kırmızı kablo: artı (+)" },
    ],
    caption:
      "Robot beş kata ayrılmış olarak görünür. Alttan üste: tabanın altı, taban, ön tampon, ara kat ve örümcek kabuğu. Şarj adaptörü robotun dışındadır. Yerleşim AŞAMA 13'e kadar ÖNERİ niteliğindedir.",
    body: `<div class="iso-stage" tabindex="0" role="group" aria-label="Robot parçaları. Sol ve sağ ok tuşları parça seçer.">${svg}</div>`,
  }) +
  `<div class="an-bar"><button type="button" class="an-btn" data-explode>Katları birleştir</button><span class="an-hint">Kod listesinden bir parça seç. Seçilen parça çizimde koyu çizgiyle görünür.</span></div>
<div class="an-info" aria-live="polite" data-info></div>
<div class="an-list">${listHtml}</div>`;

const live = `
const PARTS = ${JSON.stringify(Object.fromEntries(ALL.map((p) => [p.code, { n: p.name, s: p.short, q: p.qty, r: p.role }])))};
const ORDER = ${JSON.stringify(ALL.map((p) => p.code))};
const LIFT = ${JSON.stringify(LIFT)};
const UX = ${JSON.stringify(unit.x)}, UZ = ${JSON.stringify(unit.z)};
const E_MIN = ${E_MIN};
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const info = document.querySelector("[data-info]");
const btn = document.querySelector("[data-explode]");
const layers = [...svg.querySelectorAll("[data-layer]")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
let current = null, touring = !still.matches, tourAt = 0, idle = 0, visible = false;
let e = 1, eTarget = 1, eRate = 0, frame = 0, last = 0;
function select(code, fromUser) {
  if (fromUser) { touring = false; clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; run(); }, 7000); }
  if (code === current) return;
  current = code;
  svg.querySelectorAll(".pt[data-on]").forEach((el) => el.removeAttribute("data-on"));
  document.querySelectorAll(".an-code[data-on]").forEach((el) => el.removeAttribute("data-on"));
  if (!code) return;
  svg.querySelectorAll('.pt[data-code="' + code + '"]').forEach((el) => el.setAttribute("data-on", ""));
  document.querySelectorAll('.an-code[data-pick="' + code + '"]').forEach((el) => el.setAttribute("data-on", ""));
  const p = PARTS[code];
  readout.textContent = code + " · " + p.s + (/^[0-9]+$/.test(p.q) && p.q !== "1" ? " ×" + p.q : "");
  info.innerHTML = "<b>" + code + "</b><span class='an-name'>" + p.n + "</span> · Adet: " + p.q + "<br>" + p.r;
}
function place() {
  for (const g of layers) {
    const off = LIFT[g.dataset.layer];
    const f = g.dataset.layer === "B" ? 0 : e;
    const dx = (UX[0] * off[0] + UZ[0] * off[2]) * f, dy = (UX[1] * off[0] + UZ[1] * off[2]) * f;
    g.setAttribute("transform", "translate(" + dx.toFixed(2) + " " + dy.toFixed(2) + ")");
  }
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (touring) { tourAt += dt; const i = Math.floor(tourAt / 2.4) % ORDER.length; select(ORDER[i], false); }
  if (still.matches) { e = eTarget; eRate = 0; }
  else { for (let i = 0; i < 4; i++) { eRate += ((eTarget - e) * 90 - eRate * 17) * dt / 4; e += eRate * dt / 4; } }
  if (Math.abs(eTarget - e) < 0.0005 && Math.abs(eRate) < 0.0005) { e = eTarget; eRate = 0; }
  place();
  const settled = e === eTarget && !touring;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
svg.addEventListener("pointerover", (ev) => { const pt = ev.target.closest(".pt"); if (pt) select(pt.dataset.code, true); });
svg.addEventListener("click", (ev) => { const pt = ev.target.closest(".pt"); if (pt) select(pt.dataset.code, true); });
document.querySelectorAll(".an-code").forEach((b) => {
  b.addEventListener("click", () => select(b.dataset.pick, true));
  b.addEventListener("mouseenter", () => select(b.dataset.pick, true));
  b.addEventListener("focus", () => select(b.dataset.pick, true));
});
stage.addEventListener("keydown", (ev) => {
  let i = ORDER.indexOf(current);
  if (ev.key === "ArrowRight" || ev.key === "ArrowDown") i = (i + 1) % ORDER.length;
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") i = (i - 1 + ORDER.length) % ORDER.length;
  else return;
  ev.preventDefault();
  select(ORDER[i], true);
});
btn.addEventListener("click", () => {
  eTarget = eTarget > 0.5 ? E_MIN : 1;
  btn.textContent = eTarget > 0.5 ? "Katları birleştir" : "Katları ayır";
  run();
});
select("P01", false);
place();
`;

const page = k
  .pageHtml({ title: "Şekil 1 · Robotun anatomisi", theme, body: geriHtml({ doc: "01-robot-anatomisi" }) + bodyHtml, script: live, width: 760 })
  .replace('<html lang="en">', '<html lang="tr">')
  .replace("</style>", css + "</style>");
const name = theme === "dark" ? "01-robot-anatomisi-koyu.html" : "01-robot-anatomisi.html";
writeFileSync(join(OUT, name), page);
console.log("yazıldı:", name, (page.length / 1024).toFixed(0) + " KB");
