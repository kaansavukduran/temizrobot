// Şekil 1 · Robotun anatomisi, 3B. Ölçüler ve yerleşim visuals/src/build-anatomi.mjs ile aynıdır.
// Birim: mm. x = robotun önü, y = robotun solu, z = yukarı. z = 0 zemin.
// Yerleşim AŞAMA 13'e kadar ÖNERİ niteliğindedir.

import * as THREE from "three";
import { Rope, linkRopes, boxCol } from "./rope.js";
import { M, mat, box, boxC, cylZ, rod, cylAlong, sphere, extrude, circlePts, arcBand, polar, wire, label, perfTexture, headerRow, group } from "./kit.js";

// Katlar ve ayrılınca kaymaları (mm).
export const LAYERS = { A: [0, 0, -95], B: [0, 0, 0], BUMP: [95, 0, 0], C: [0, 0, 120], D: [0, 0, 255] };
const LIFT_ALL = 110; // Ayrılınca bütün robot yükselir, alt kat zeminin üstünde kalır.

const PLATE_Z = 10, PLATE_TOP = 14;
const DECK = 62, DT = DECK + 3;
const BZ0 = DT + 6, BZ1 = BZ0 + 1.6;
const WHEEL_R = 21.5, TRACK = 212; // tekerlek yarıçapı ve iki tekerlek arası (mm)

export function buildRobot(api) {
  const { add } = api;
  let led = null;
  const ropes = [];
  // Kablo: fizik benzetimiyle yerleşir (yerçekimi, sabit boy, bükülme direnci, çarpışma).
  const cable = (name, o) => {
    const r = new Rope(o);
    if (api.restoreWires) { api.restoreWires([r]); r.update(); }
    else r.settle(o.settle ?? 3);
    r.name = name;
    ropes.push(r);
    return r;
  };
  // Birlikte yerleşen kablolar: birbirine çarpar, iç içe geçmez.
  const cableSet = (specs) => {
    const rs = specs.map(([name, o]) => { const r = new Rope(o); r.name = name; ropes.push(r); return r; });
    linkRopes(...rs);
    if (api.restoreWires) api.restoreWires(rs);
    else {
      for (let t = 0; t < 3; t += 1 / 240) for (const r of rs) r.step(1 / 240);
      for (let k = 0; k < 300; k++) for (const r of rs) r.relax(1);
    }
    for (const r of rs) r.update();
    return rs;
  };
  const C = {
    plate: M.plastic(0x3b3f45),
    deck: M.plastic(0x8d9198),
    shell: mat(0x2c2f33, { rough: 0.45 }),
    shellHi: mat(0x3a3e44, { rough: 0.4 }),
    eye: mat(0x0d0d0e, { rough: 0.08, metal: 0.3 }),
    eyeRed: mat(0x7a1010, { rough: 0.1, metal: 0.2 }),
    bumper: M.plastic(0x4b5058),
    binGlass: mat(0x9fb4c6, { rough: 0.15, opacity: 0.38 }),
    filter: M.matte(0xf3f1ea),
    mop: M.matte(0x6aa6d8),
    velcro: M.matte(0x2a2c30),
    cell: mat(0x2563a8, { rough: 0.35 }),
    cellTop: M.metal,
    fan: M.plastic(0x232528),
    blade: M.plastic(0x34373b),
    wheel: M.rubber,
    rim: M.plastic(0xe8e6e0),
    gear: M.plastic(0xd8d4c8),
    motor: M.metal,
    jst: M.plastic(0xf2efe6),
    xt60: M.plastic(0xf0c419),
    fuse: M.plastic(0xd8b483),
    perf: mat(0xffffff, { rough: 0.7, map: perfTexture(92, 70) }),
    perf2: mat(0xffffff, { rough: 0.7, map: perfTexture(70, 92) }),
    capBlue: M.plastic(0x1d3f8a),
    capBlack: M.plastic(0x1e1f22),
    resistor: M.plastic(0xd9c49a),
    bristle: M.matte(0xc23b2b),
    bristle2: M.matte(0xe9e6df),
    wireRed: M.plastic(0xd32f2f),
    wireBlack: M.plastic(0x1e1f22),
    wireYel: M.plastic(0xe0b32b),
    wireBlu: M.plastic(0x2a6fd6),
    wireGrn: M.plastic(0x2e8b57),
    shrink: M.matte(0x18191b),
    led: mat(0x2a6bff, { rough: 0.3, emissive: 0x000000 }),
    ledRed: mat(0xff3b30, { rough: 0.3, emissive: 0x5a0000 }),
    window: mat(0x0a0b0c, { rough: 0.05, metal: 0.2 }),
  };

  // ================= KAT A · Tabanın altı =================
  // P31 paspas: cırt bant + mikrofiber bez, arkada hilal.
  add("P31", group(extrude(arcBand(90, 132, 144, 216, 60), 0.9, 3.3, C.mop, { bevel: 0.8 }), extrude(arcBand(100, 122, 150, 210, 50), 5, 2.5, C.velcro)), { layer: "A", ex: [-25, 0, -15] });

  // P05 sarhoş teker.
  {
    const cx = 66;   // AŞAMA 15: uçurum sensörlerinin arkasında (olculer.scad SARHOS)
    add("P05", group(sphere([cx, 0, 4.6], 4.6, M.steel), cylZ(cx, 0, 5.2, 7, 2.8, M.black, 32), boxC(cx, 0, 8, 9, 32, 2, M.black, 0.8), cylZ(cx, -12.5, 7.4, 1.4, 0.6, M.steel, 12), cylZ(cx, 12.5, 7.4, 1.4, 0.6, M.steel, 12)), { layer: "A", ex: [15, 0, -15] });
  }

  // P07 uçurum sensörleri (TCRT5000), sol ve sağ tekerleğin önünde. Göz (80, ±98): olculer.scad UCURUM.
  // Kart aşağıda x 113 gözüyle çizilir, sonra grup (−33, ±64) kaydırılır.
  for (const side of [1, -1]) {
    const y = side * 34;
    const g = group(
      // Kart taban plakasının altına vidalanır; parçalar aşağı, zemine bakar.
      box(91, y - 6.5, 8.4, 27, 13, 1.6, M.pcbBlue, 0.4),
      box(109.5, y - 6.3, 6.2, 7, 12.6, 2.2, M.black, 0.4),
      cylZ(113, y - 3.2, 1.6, 2.5, 4.6, mat(0x5a8fd8, { rough: 0.15 }), 20),
      cylZ(113, y + 3.2, 1.6, 2.5, 4.6, M.chip, 20),
      box(97, y - 3, 5, 6, 6, 3.4, mat(0x2b5fbf, { rough: 0.4 }), 0.5),
      cylZ(100, y, 4.6, 1.6, 0.4, M.white, 16),
      box(103.5, y - 2.5, 7.2, 4, 5, 1.2, M.chip),
      headerRow(92.8, y - 2.54, 5.9, 3, { axis: "y", pin: 6, down: -3.5 }),
    );
    g.position.set(-33, side * 64, 0);
    add("P07", g, { layer: "A", ex: [10, side * 10, -20] });
  }

  // P19 yan fırça, sol-ön köşe: göbek + üç tutam kıl. Çalışınca döner.
  {
    const [bx, by] = [103, 52];   // olculer.scad FIRCA_MIL
    const brush = new THREE.Group();
    brush.position.set(bx, by, 0);
    brush.add(cylZ(0, 0, 3, 7.5, 5.2, M.plastic(0x2a2c30), 36));
    brush.add(cylZ(0, 0, 8.2, 4.2, 0.4, M.steel, 24));
    for (const a0 of [20, 140, 260]) {
      const arm = extrude([polar(6, a0 - 10), polar(16, a0 - 5), polar(16, a0 + 5), polar(6, a0 + 10)], 3.6, 1.6, M.plastic(0x2a2c30));
      brush.add(arm);
      for (let i = 0; i < 9; i++) {
        const o = -8 + i * 2;
        const [x0, y0] = polar(15, a0 + o * 0.25);
        const [x1, y1] = polar(44, a0 + o * 0.9);
        brush.add(rod([x0, y0, 4.2], [x1, y1, 1.2], 0.35, i % 3 ? C.bristle : C.bristle2, 5));
      }
    }
    add("P19", brush, { layer: "A", ex: [10, 25, -30] });
    api.spin(brush, [0, 0, 1], -7, "run");
  }

  // ================= KAT B · Taban plakası ve üstündekiler =================
  {
    // G1 taban: 280 mm disk, iki tekerlek yuvası, emiş delikleri, aralık parçası delikleri.
    const nx = 26, ny = 100, yEdge = Math.sqrt(140 * 140 - nx * nx);
    const ring = circlePts(0, 0, 140, 180);
    const top = ring.filter(([x, y]) => y >= 0 && x >= nx);
    const leftTop = ring.filter(([x, y]) => y >= 0 && x <= -nx);
    const leftBot = ring.filter(([x, y]) => y < 0 && x <= -nx);
    const botRight = ring.filter(([x, y]) => y < 0 && x >= nx);
    const plate = [...top, [nx, yEdge], [nx, ny], [-nx, ny], [-nx, yEdge], ...leftTop, ...leftBot, [-nx, -yEdge], [-nx, -ny], [nx, -ny], [nx, -yEdge], ...botRight];
    const slot = (y) => [...circlePts(-21, y + 3, 3, 12, 90, 270), ...circlePts(43, y + 3, 3, 12, -90, 90)];
    const holes = [slot(-40), slot(-10), slot(20), ...[[40, 62], [40, -62], [-75, 70], [-75, -70]].map(([x, y]) => circlePts(x, y, 1.7, 16).reverse()), circlePts(103, 52, 2.4, 16).reverse()];
    add("G1", extrude(plate, PLATE_Z, 4, C.plate, { holes }), { layer: "B" });
  }

  // P04 tekerlekler, P03 motorlar, G6 motor yatakları. Tekerlek çalışınca döner.
  const wheels = {};
  for (const s of [1, -1]) {
    const w = new THREE.Group();
    w.position.set(0, s * 111, WHEEL_R);
    const tire = cylAlong([0, 0, 0], [0, 1, 0], WHEEL_R, 10, C.wheel, 48);
    w.add(tire);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const t = boxC(0, 0, 0, 1.2, 10.4, 1.1, M.rubber);
      t.position.set(Math.cos(a) * (WHEEL_R - 0.2), 0, Math.sin(a) * (WHEEL_R - 0.2));
      t.rotation.y = -a;
      w.add(t);
    }
    w.add(cylAlong([0, s * 0.3, 0], [0, 1, 0], 15, 10.6, C.rim, 40));
    w.add(cylAlong([0, s * 0.8, 0], [0, 1, 0], 7, 11.4, M.plastic(0xcfccc4), 28));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      w.add(rod([Math.cos(a) * 7, s * 5.6, Math.sin(a) * 7], [Math.cos(a) * 14.5, s * 5.6, Math.sin(a) * 14.5], 1.4, M.plastic(0xbdb9b0), 8));
    }
    w.add(cylAlong([0, s * 6.2, 0], [0, 1, 0], 1.6, 1, M.steel, 12));
    add("P04", w, { layer: "B", ex: [0, s * 70, 0] });
    wheels[s > 0 ? "L" : "R"] = w;

    const gy = s > 0 ? 91 : -100;
    const motor = group(
      box(-6, gy, 15.7, 12, 9, 11.6, C.gear, 0.8),
      cylAlong([0, s * 101.5, WHEEL_R], [0, 1, 0], 1.5, 3, M.steel, 12),
      cylAlong([0, s * 83.5, WHEEL_R], [0, 1, 0], 5.8, 15, C.motor, 32),
      cylAlong([0, s * 75.3, WHEEL_R], [0, 1, 0], 6.8, 1.4, M.pcbGreen, 24),
      cylAlong([0, s * 73.4, WHEEL_R], [0, 1, 0], 3.4, 2.4, M.black, 20),
      ...[-3.8, -1.3, 1.3, 3.8].map((x) => boxC(x, s * 75.3, 27.6, 0.6, 0.6, 2.4, M.gold)),
    );
    add("P03", motor, { layer: "B", ex: [0, s * 38, 0] });
    add("P23", boxC(0, s * 75.8, 28.1, 4, 1.6, 3.6, mat(0xd88b2a, { rough: 0.5 }), 0.6), { layer: "B", ex: [0, s * 38, 14] });
    const y0 = s > 0 ? 77 : -101;
    add("G6", box(-8.5, y0, PLATE_TOP, 17, 24, 1.7, M.plastic(0x5c6068), 0.8), { layer: "B", ex: [0, s * 38, 0] });
    add("G6", group(box(-8, s > 0 ? 93 : -98, 27.3, 16, 5, 1.8, M.plastic(0x5c6068), 0.6), ...[-6, 6].map((x) => cylZ(x, s > 0 ? 95.5 : -95.5, 29.1, 1.2, 0.8, M.steel, 12))), { layer: "B", ex: [0, s * 38, 10] });
  }

  // P30 aralık parçaları (tabandan ara kata), pirinç altıgen.
  for (const [x, y] of [[40, 62], [40, -62], [-75, 70], [-75, -70]]) add("P30", group(cylZ(x, y, PLATE_TOP, 3.4, 2.4, M.steel, 6), cylZ(x, y, PLATE_TOP + 2.4, 2.8, DECK - PLATE_TOP - 2.4, M.brass, 6)), { layer: "B", ex: [0, 0, 40] });

  // G5 toz haznesi (saydam tepsi) ve P32 filtre.
  {
    const BX = -27, BW = 79, BY = -50, BD = 100, BZ = PLATE_TOP, BH = 42, t = 2.6;
    const bin = group(
      box(BX, BY, BZ, BW, BD, 2, C.binGlass, 1),
      box(BX, BY, BZ, t, BD, BH, C.binGlass, 0.8),
      box(BX + BW - t, BY, BZ, t, BD, BH, C.binGlass, 0.8),
      box(BX, BY, BZ, BW, t, BH, C.binGlass, 0.8),
      box(BX, BY + BD - t, BZ, BW, t, BH, C.binGlass, 0.8),
      box(BX + BW, -10, BZ + BH - 8, 4, 20, 6, M.plastic(0x5c6068), 1),
    );
    for (let i = 0; i < 70; i++) {
      const u = ((i * 37) % 97) / 97, v = ((i * 61) % 89) / 89;
      bin.add(sphere([BX + 10 + u * (BW - 18), BY + 8 + v * (BD - 16), BZ + 2.5 + ((i * 13) % 7) * 0.4], 0.8 + ((i * 7) % 5) * 0.25, M.matte(0x8a8378), 6));
    }
    add("G5", bin, { layer: "B", ex: [0, 0, 70] });
    const filt = group(box(BX + t + 0.6, BY + t + 2, BZ + 2, 5, BD - 2 * t - 4, BH - 4, C.filter, 0.6));
    for (let y = BY + t + 4; y < BY + BD - t - 3; y += 3.2) filt.add(box(BX + t + 5.6, y, BZ + 3, 0.9, 1.2, BH - 6, M.matte(0xdcd8cc)));
    add("P32", filt, { layer: "B", ex: [0, 0, 120] });
  }

  // P17 radyal fan: gövde + emiş ağzı + pervane (çalışınca döner).
  {
    const FX = -128, FY = -48.5, FW = 97, FD = 97, fz = PLATE_TOP;
    const cx = FX + FW / 2;
    const rr = (x, y, w, d, r) => [...circlePts(x + w - r, y + d - r, r, 6, 0, 90), ...circlePts(x + r, y + d - r, r, 6, 90, 180), ...circlePts(x + r, y + r, r, 6, 180, 270), ...circlePts(x + w - r, y + r, r, 6, 270, 360)];
    const outline = rr(FX, FY, FW, FD, 16);
    const fan = group(
      extrude(outline, fz, 3, C.fan),
      extrude(outline, fz + 3, 27, C.fan, { holes: [rr(FX + 3, FY + 3, FW - 6, FD - 6, 13).reverse()] }),
      extrude(outline, fz + 30, 3, C.fan, { holes: [circlePts(cx, 0, 31, 48).reverse()] }),
      box(-126, -58, fz + 3, 30, 10, 27, C.fan, 1.2),
      ...[[FX + 8, FY + 8], [FX + FW - 8, FY + FD - 8]].map(([x, y]) => cylZ(x, y, fz + 33, 2.4, 0.6, M.steel, 16)),
      label("12V DC", [FX + FW - 15, FY + 18, fz + 33.05], 18, 8, { color: "#bfc3c9", size: 0.5, rotZ: 90 }),
    );
    add("P17", fan, { layer: "B", ex: [0, 0, 45] });
    const imp = new THREE.Group();
    imp.position.set(cx, 0, 0);
    imp.add(cylZ(0, 0, fz + 3, 12, 26, C.blade, 32));
    imp.add(cylZ(0, 0, fz + 29, 5, 1.5, M.steel, 20));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 360;
      const p0 = polar(12, a), p1 = polar(31, a + 16);
      const blade = boxC(0, 0, -13, 1.2, 20, 26, C.blade);
      blade.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, fz + 16);
      blade.rotation.z = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) - Math.PI / 2;
      blade.scale.y = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 20;
      imp.add(blade);
    }
    add("P17", imp, { layer: "B", ex: [0, 0, 45] });
    api.spin(imp, [0, 0, 1], 28, "run");
  }

  // P09 pil yuvası, P10 hücreler.
  {
    const HB = { x: 58, y: -39, w: 61, d: 78 };
    const holder = group(
      box(HB.x, HB.y, PLATE_TOP, HB.w, HB.d, 2.5, M.black, 0.8),
      box(HB.x, HB.y, PLATE_TOP, HB.w, 3.5, 20, M.black, 0.6),
      box(HB.x, HB.y + HB.d - 3.5, PLATE_TOP, HB.w, 3.5, 20, M.black, 0.6),
      ...[77.5, 97.5].map((x) => box(x - 1, -34, PLATE_TOP + 2.5, 2, 68, 4, M.black, 0.4)),
      ...[68, 88, 108].flatMap((x) => [cylAlong([x, -34.8, 25.6], [0, 1, 0], 5, 0.6, M.steel, 16), cylAlong([x, 34.8, 25.6], [0, 1, 0], 5, 0.6, M.steel, 16)]),
    );
    add("P09", holder, { layer: "B", ex: [0, 0, 20] });
    [68, 88, 108].forEach((x, i) => {
      const flip = i % 2 ? -1 : 1;
      const cell = group(
        cylAlong([x, 0, 25.6], [0, 1, 0], 9, 65, C.cell, 36),
        cylAlong([x, flip * 33.3, 25.6], [0, 1, 0], 3.2, 1.6, C.cellTop, 20),
        cylAlong([x, -flip * 32.6, 25.6], [0, 1, 0], 8.2, 0.3, C.cellTop, 30),
        label("+", [x, flip * 26, 34.65], 6, 6, { color: "#ffffff", size: 0.9 }),
      );
      add("P10", cell, { layer: "B", ex: [0, 0, 55 + i * 18] });
    });
    // P27 denge fişi (JST-XH 4 pin) ve P28 pil kabloları.
    add("P27", group(box(64, 44, PLATE_TOP, 12, 6, 5.5, C.jst, 0.4), ...[0, 1, 2, 3].map((i) => boxC(65.5 + i * 3, 47, PLATE_TOP + 5.4, 1, 1, 0.3, M.chip))), { layer: "B", ex: [0, 0, 100] });
    const cols = [C.wireBlack, C.wireYel, C.wireBlu, C.wireRed];
    const balCol = [{ type: "floor", z: PLATE_TOP }, boxCol(58, 35.5, PLATE_TOP, 61, 3.5, 20), boxCol(64, 44, PLATE_TOP, 12, 6, 5.5), boxCol(58, -39, PLATE_TOP, 61, 78, 2.5)];
    const bal = cableSet(cols.map((m, i) => [`denge ${i + 1}`, { a: [66 + i * 14, 37.2, PLATE_TOP + 20.6], aDir: [0, 0, 1], b: [65.5 + i * 3, 47, PLATE_TOP + 5.5], bDir: [0, 0, 1], length: 40 + i * 8, radius: 0.6, colliders: balCol, material: m }]));
    add("P28", group(...bal.map((r) => r.mesh)), { layer: "B", ex: [0, 0, 100] });
  }

  // P18 yan fırça motoru (dikey) ve P23 kondansatör.
  {
    const [mx, my] = [103, 52];
    add("P18", group(
      boxC(mx, my, PLATE_TOP, 16, 16, 2.5, M.plastic(0x5c6068), 1),
      boxC(mx, my, 16.5, 12, 10, 9, C.gear, 0.8),
      cylZ(mx, my, 25.5, 5.8, 15, C.motor, 32),
      cylZ(mx, my, 40.5, 4.2, 1.6, M.pcbGreen, 24),
      cylZ(mx, my, 8.6, 1.5, 7.9, M.steel, 12),
      boxC(mx - 2.8, my, 42.1, 1.2, 1.2, 2.4, M.copper),
      boxC(mx + 2.8, my, 42.1, 1.2, 1.2, 2.4, M.copper),
    ), { layer: "B", ex: [0, 0, 35] });
    add("P23", boxC(mx, my + 1.4, 42.1, 4, 1.5, 3.8, mat(0xd88b2a, { rough: 0.5 }), 0.6), { layer: "B", ex: [0, 0, 50] });
  }

  // P08 tampon mikro switchleri, ±50° (olculer.scad SWITCH_A).
  for (const s of [1, -1]) {
    const a = s * 50;
    const [cx, cy] = polar(116, a);
    const sw = new THREE.Group();
    sw.position.set(cx, cy, 0);
    sw.rotation.z = (a * Math.PI) / 180;
    sw.add(boxC(0, 0, PLATE_TOP, 6.5, 20, 10, M.black, 0.5));
    sw.add(boxC(1.5, s * 5, PLATE_TOP + 7.5, 0.6, 14, 1.2, M.steel));
    const lever = rod([1.8, -s * 2, PLATE_TOP + 8.1], [8.5, s * 7, PLATE_TOP + 8.1], 0.4, M.steel, 6);
    sw.add(lever);
    sw.add(cylAlong([10.6, s * 7.5, PLATE_TOP + 8], [0, 0, 1], 1.6, 2.8, M.steel, 16));
    for (const o of [-6, 0, 6]) sw.add(boxC(-3.25, o, PLATE_TOP + 9.5, 0.6, 2.4, 2.5, M.gold));
    add("P08", sw, { layer: "B", ex: [40, s * 10, 18] });
  }

  // ================= TAMPON (G4) =================
  add("G4", group(
    extrude(arcBand(129, 137, -72, 72, 60), 18, 26, C.bumper, { bevel: 0.6 }),
    extrude(arcBand(137, 139.5, -64, 64, 54), 24, 14, M.rubber),
    ...[-50, -25, 0, 25, 50].map((a) => { const [x, y] = polar(139.6, a); return boxC(x, y, 25, 0.8, 0.8, 12, M.matte(0x3a3d42)); }),
  ), { layer: "BUMP" });

  // ================= KAT C · Ara kat ve elektronik =================
  {
    // Kablo çarpıştırıcıları: ara kat (delikli disk), iki pertinaks, XT60, sensör kartı ve braketi.
    C.deckCol = [
      { type: "cylZ", c: [0, 0], r: 126, z0: DECK, z1: DT, holes: [{ c: [-56, 62], r: 3.6 }] },
      boxCol(-30, -35, BZ0, 92, 70, 1.6), boxCol(-108, -46, BZ0, 70, 92, 1.6),
      boxCol(-70, 18, BZ1, 8, 26, 8), boxCol(56, -27, BZ1, 5.8, 37, 6),
      boxCol(117 - 4.5, -7.5, DT, 9, 15, 2), boxCol(117 + 2.7, -6.5, DT + 2, 1.6, 13, 10),
      ...[[-104.5, -42.5], [-104.5, 42.5], [-41.5, -42.5], [-41.5, 42.5], [-26.5, -31.5], [58.5, -31.5], [-26.5, 31.5], [58.5, 31.5]].map(([x, y]) => ({ type: "cylZ", c: [x, y], r: 2.4, z0: DT, z1: BZ1 + 1 })),
    ];
    // G2 ara kat diski: aralık parçası delikleri ve kablo geçiş deliği.
    add("G2", extrude(circlePts(0, 0, 126, 120), DECK, 3, C.deck, { holes: [...[[40, 62], [40, -62], [-75, 70], [-75, -70]].map(([x, y]) => circlePts(x, y, 1.7, 16).reverse()), circlePts(-56, 62, 4, 24).reverse()] }), { layer: "C" });
    for (const [x, y] of [[40, 62], [40, -62], [-75, 70], [-75, -70]]) add("P30", group(cylZ(x, y, DT, 3, 1.8, M.steel, 24), boxC(x, y, DT + 1.75, 4.2, 0.7, 0.1, M.chip)), { layer: "C", ex: [0, 0, 25] });

    // P25 iki pertinaks ve ayak parçaları.
    const boards = [{ x: -30, y: -35, w: 92, d: 70, m: C.perf }, { x: -108, y: -46, w: 70, d: 92, m: C.perf2 }];
    for (const b of boards) {
      add("P25", box(b.x, b.y, BZ0, b.w, b.d, 1.6, b.m, 0.5), { layer: "C", ex: [0, 0, 10] });
      for (const [x, y] of [[b.x + 3.5, b.y + 3.5], [b.x + b.w - 3.5, b.y + 3.5], [b.x + 3.5, b.y + b.d - 3.5], [b.x + b.w - 3.5, b.y + b.d - 3.5]]) add("P30", cylZ(x, y, DT, 2.2, 6, M.brass, 6), { layer: "C", ex: [0, 0, 5] }), add("P30", cylZ(x, y, BZ1, 2.3, 1, M.steel, 16), { layer: "C", ex: [0, 0, 16] });
    }

    // P26 dişi soketler, P01 ESP32.
    add("P26", group(headerRow(-25.4, -12.7, BZ1, 19, { female: true, body: 8.5 }), headerRow(-25.4, 12.7, BZ1, 19, { female: true, body: 8.5 })), { layer: "C", ex: [0, 0, 25] });
    const EZ = BZ1 + 8.5, ET = EZ + 1.6;
    const esp = group(
      box(-28, -14, EZ, 52, 28, 1.6, M.pcbBlack, 0.6),
      box(5, -9, ET, 19, 18, 0.8, M.pcbBlue),
      box(6, -8.5, ET + 0.8, 13.5, 17, 2.4, M.metal, 0.4),
      label("ESP32", [12.75, 0, ET + 3.22], 12, 6, { color: "#5b6068", size: 0.5, rotZ: 90 }),
      ...Array.from({ length: 6 }, (_, i) => box(20.2 + (i % 2) * 1.6, -7 + i * 2.4, ET + 0.8, 0.6, 2.4, 0.05, M.gold)),
      box(-29.5, -4, ET, 6, 8, 2.8, M.metal, 0.3),
      box(-29.6, -3, ET + 0.6, 0.2, 6, 1.6, M.chip),
      ...[-10, 10].flatMap((y) => [boxC(-21, y, ET, 4.4, 3.2, 1.6, M.steel, 0.3), cylZ(-21, y, ET + 1.6, 0.9, 0.6, M.black, 12)]),
      box(-14, -4, ET, 5, 8, 1, M.chip),
      boxC(-6, -6, ET, 3, 5, 1.4, M.chip),
      label("EN", [-21, -14 + 1.6, ET + 0.01], 4, 2, { color: "#e8e8e8", size: 0.8 }),
      label("BOOT", [-21, 14 - 1.6, ET + 0.01], 6, 2, { color: "#e8e8e8", size: 0.8 }),
      ...Array.from({ length: 19 }, (_, i) => [cylZ(-25.4 + i * 2.54, -12.7, ET, 0.8, 0.2, M.solder, 10), cylZ(-25.4 + i * 2.54, 12.7, ET, 0.8, 0.2, M.solder, 10)]).flat(),
      ...Array.from({ length: 19 }, (_, i) => [boxC(-25.4 + i * 2.54, -12.7, EZ - 7, 0.64, 0.64, 7, M.gold), boxC(-25.4 + i * 2.54, 12.7, EZ - 7, 0.64, 0.64, 7, M.gold)]).flat(),
      boxC(-10, -8, ET, 1.6, 1, 0.7, C.ledRed),
    );
    led = boxC(-8, 6, ET, 1.6, 1, 0.7, C.led);
    esp.add(led);
    add("P01", esp, { layer: "C", ex: [0, 0, 45] });

    // P02 TB6612 kartı.
    add("P02", group(
      headerRow(32.6, 11.4, BZ1, 8, { pin: 10.6, down: -1.6, body: 2.5 }),
      headerRow(32.6, 28.6, BZ1, 8, { pin: 10.6, down: -1.6, body: 2.5 }),
      box(31, 10, BZ1 + 7, 21, 20, 1.6, M.pcbRed, 0.4),
      box(37.5, 16.5, BZ1 + 8.6, 8, 7, 1.2, M.chip),
      ...[[34, 15], [34, 24], [48, 15], [48, 24]].map(([x, y]) => box(x, y, BZ1 + 8.6, 2, 1.2, 0.9, mat(0xc9a86a, { rough: 0.5 }))),
    ), { layer: "C", ex: [0, 0, 40] });

    // P24 470 µF kondansatörler.
    const cap = (x, y) => group(cylZ(x, y, BZ1, 5, 12, C.capBlack, 36), cylZ(x, y, BZ1 + 12, 4.6, 0.3, M.steel, 30), box(x - 5.05, y - 1.6, BZ1 + 1, 0.3, 3.2, 10, M.matte(0x9aa0a8)));
    add("P24", cap(8, 25), { layer: "C", ex: [0, 0, 30] });
    add("P24", cap(-48, -34), { layer: "C", ex: [0, 0, 30] });

    // P20 MOSFET'ler (TO-220), P21 diyotlar, P22 dirençler.
    for (const y of [-31, -18]) {
      // Yatık montaj: bacaklar 90° bükülür, gövde soğutma levhası altta kalarak dirençlerin üstüne yatar.
      // Dik montajda MOSFET kabuğa değerdi (kabuk iç yüzeyi bu bölgede yaklaşık 88 mm).
      add("P20", group(
        box(26.5, y, BZ1 + 3, 15.5, 10, 1.3, M.steel),
        cylZ(29.1, y + 5, BZ1 + 4.3, 1.6, 0.4, M.chip, 16),
        box(33, y, BZ1 + 4.3, 9, 10, 4.5, M.chip, 0.3),
        ...[2, 5, 8].map((o) => box(43.8, y + o - 0.4, BZ1 - 1.6, 0.8, 0.8, 9.1, M.steel)),
        ...[2, 5, 8].map((o) => box(42, y + o - 0.4, BZ1 + 6.2, 2.6, 0.8, 0.8, M.steel)),
      ), { layer: "C", ex: [0, 0, 32] });
      add("P21", group(
        cylAlong([51.6, y + 5, BZ1 + 1.6], [1, 0, 0], 1.35, 5.2, M.chip, 18),
        cylAlong([53.6, y + 5, BZ1 + 1.6], [1, 0, 0], 1.4, 0.8, M.matte(0xd6d6d6), 18),
        rod([46.6, y + 5, BZ1], [49, y + 5, BZ1 + 1.6], 0.3, M.steel, 6),
        rod([54.2, y + 5, BZ1 + 1.6], [55.2, y + 5, BZ1], 0.3, M.steel, 6),
      ), { layer: "C", ex: [0, 0, 24] });
    }
    const bandCols = [0x8b4513, 0x111111, 0xd32f2f, 0xc9a24a];
    for (const [x, y] of [[30, -32], [34, -32], [30, -18], [34, -18]]) {
      add("P22", group(
        cylAlong([x, y + 3, BZ1 + 1.2], [0, 1, 0], 1.1, 6, C.resistor, 16),
        ...[1.2, 2.2, 3.2, 4.8].map((s, i) => cylAlong([x, y + s, BZ1 + 1.2], [0, 1, 0], 1.15, 0.6, M.plastic(bandCols[i]), 16)),
        rod([x, y - 2, BZ1], [x, y, BZ1 + 1.2], 0.3, M.steel, 6),
        rod([x, y + 6, BZ1 + 1.2], [x, y + 8, BZ1], 0.3, M.steel, 6),
      ), { layer: "C", ex: [0, 0, 20] });
    }
    // P27 JST konnektörleri (ana kart ön kenarı).
    for (const y of [-27, -18, -8, 2]) add("P27", group(box(56, y, BZ1, 5.8, 8, 6, C.jst, 0.4), ...[1.5, 4, 6.5].map((o) => boxC(58.9, y + o, BZ1 + 1.5, 0.64, 0.64, 4.4, M.gold))), { layer: "C", ex: [0, 0, 15] });

    // P11 BMS.
    add("P11", group(
      box(-100, -40, BZ1, 24, 50, 1.6, M.pcbGreen, 0.4),
      ...Array.from({ length: 6 }, (_, i) => box(-96 + (i % 2) * 9, -36 + Math.floor(i / 2) * 9, BZ1 + 1.6, 6, 5, 1.1, M.chip)),
      box(-97, -4, BZ1 + 1.6, 18, 5, 6, C.jst, 0.4),
      ...[["B-", -96, 6.5], ["B+", -81, 6.5]].map(([t, x, y]) => label(t, [x, y, BZ1 + 1.61], 4, 2.4, { color: "#f2f2f2", size: 0.8 })),
    ), { layer: "C", ex: [0, 0, 35] });
    // P13 buck (MP1584 biçimi).
    add("P13", group(
      box(-74, -42, BZ1, 17, 22, 1.6, M.pcbBlue, 0.4),
      box(-71, -38, BZ1 + 1.6, 7, 7, 4, M.matte(0x2e2f31), 0.6),
      box(-71, -28, BZ1 + 1.6, 6, 6, 3.4, mat(0x2b5fbf, { rough: 0.4 }), 0.4),
      cylZ(-68, -25, BZ1 + 5, 1.8, 0.4, M.metal, 16),
      box(-62, -36, BZ1 + 1.6, 3.5, 4, 1.2, M.chip),
      ...[[-72.5, -40.5], [-58.5, -40.5], [-72.5, -21.5], [-58.5, -21.5]].map(([x, y]) => cylZ(x, y, BZ1 + 1.6, 0.9, 0.5, M.solder, 12)),
    ), { layer: "C", ex: [0, 0, 35] });
    // P14 sigorta yuvası + 5 A sigorta.
    add("P14", group(box(-102, 16, BZ1, 24, 9, 6.5, M.black, 0.8), box(-97, 17.5, BZ1 + 6.5, 14, 6, 4.5, C.fuse, 0.6), label("5", [-90, 20.5, BZ1 + 11.01], 3, 3, { color: "#4a3a20", size: 0.8 })), { layer: "C", ex: [0, 0, 30] });
    // P16 XT60 çifti (takılı).
    add("P16", group(box(-70, 18, BZ1, 8, 15, 8, C.xt60, 0.8), box(-70, 33, BZ1, 8, 11, 8, C.xt60, 0.8), label("+", [-66, 25.5, BZ1 + 8.01], 3, 3, { color: "#7a5a00", size: 0.9 })), { layer: "C", ex: [0, 0, 30] });
    // P29 makaron ve P28 kablolar (XT60 arkasından kablo deliğine).
    // XT60 arkasından ara kattaki deliğe, oradan aşağı pil katına iner.
    const xt = [[-68, C.wireRed], [-64, C.wireBlack]];
    const xtR = cableSet(xt.map(([x, m]) => [`XT60 ${x}`, { a: [x, 50, BZ1 + 4], aDir: [0, 1, 0], b: [-56 + (x + 66) * 0.6, 62, DT - 14], bDir: [0, 0, 1], length: 44, radius: 0.9, n: 44, colliders: C.deckCol, material: m }]));
    xt.forEach(([x], i) => {
      add("P29", cylAlong([x, 47, BZ1 + 4], [0, 1, 0], 1.9, 6, C.shrink, 16), { layer: "C", ex: [0, 0, 30] });
      add("P28", xtR[i].mesh, { layer: "C", ex: [0, 0, 30] });
    });
    // Güç kartından ana karta: iki kablo kart kenarından kıvrılarak geçer.
    for (const r of cableSet([[-28, C.wireRed], [-24, C.wireBlack]].map(([y, m]) => [`kart ${y}`, { a: [-55, y, BZ1], aDir: [0, 0, 1], b: [-27, y + 2, BZ1], bDir: [0, 0, 1], length: 46, radius: 0.9, colliders: C.deckCol, material: m }]))) add("P28", r.mesh, { layer: "C", ex: [0, 0, 15] });
    // Sensör kablosu: JST'den ön mesafe sensörünün pinine.
    add("P28", cable("ön sensör", { a: [61.8, 6, BZ1 + 3], aDir: [1, 0, 0], b: [116.5, 0, DT + 10], bDir: [-1, 0, 0], length: 74, radius: 0.6, colliders: C.deckCol, material: C.wireGrn }).mesh, { layer: "C", ex: [0, 0, 15] });

    // P15 açma-kapama anahtarı (arka kenar).
    add("P15", group(box(-123, -10, DT, 11, 20, 10, M.black, 1), box(-121.5, -8, DT + 10, 8, 16, 1.2, M.black, 0.4), (() => { const r = box(-121, -7, DT + 10.5, 7, 7, 2.8, M.red, 0.6); r.rotation.y = 0.18; return r; })(), box(-121, 0, DT + 10.5, 7, 7, 1.4, M.black, 0.6)), { layer: "C", ex: [-20, 0, 30] });

    // P33 DC şarj soketi: dik braket, namlu dışa (-x) bakar, gövde içeride.
    add("P33", group(
      box(-122, 11, DT, 9, 12, 1.4, M.black, 0.3),
      box(-122, 11, DT + 1.4, 1.6, 12, 8.6, M.black, 0.3),
      cylAlong([-116.4, 17, DT + 5], [1, 0, 0], 3.6, 8, M.black, 24),
      cylAlong([-122.8, 17, DT + 5], [1, 0, 0], 4.6, 1.6, M.metal, 6),
      cylAlong([-123.9, 17, DT + 5], [1, 0, 0], 3.2, 0.6, M.metal, 24),
      cylAlong([-124.25, 17, DT + 5], [1, 0, 0], 1.6, 0.1, M.black, 16),
      ...[15.4, 18.6].map((y) => box(-112.4, y - 0.4, DT + 4.6, 1.6, 0.8, 0.8, M.solder, 0.1)),
    ), { layer: "C", ex: [-20, 0, 30] });

    // P06 VL53L0X sensörler: ön kenarda, dışa bakan dik kartlar.
    for (const a of [-40, 0, 40]) {
      const g = new THREE.Group();
      const [bx, by] = polar(117, a);
      g.position.set(bx, by, 0);
      g.rotation.z = (a * Math.PI) / 180;
      g.add(boxC(0, 0, DT, 9, 15, 2, M.plastic(0x5c6068), 0.5));
      g.add(boxC(3.5, 0, DT + 2, 1.6, 13, 10, M.pcbPurple, 0.3));
      g.add(boxC(4.9, 0, DT + 5, 1.2, 4.6, 2.4, M.chip));
      g.add(boxC(5.55, -1, DT + 5.7, 0.1, 1, 1, C.window));
      g.add(boxC(5.55, 1, DT + 5.7, 0.1, 1, 1, C.window));
      // Pinler kartın arkasından içeri bakar (kabuğa değmez).
      for (const o of [-5, -3, -1, 1, 3, 5]) g.add(boxC(1.2, o, DT + 9.7, 3, 0.64, 0.64, M.gold));
      add("P06", g, { layer: "C", ex: [polar(35, a)[0], polar(35, a)[1], 10] });
    }
  }

  // ================= KAT D · Örümcek kabuğu (G3) =================
  {
    // Kabuk: kalınlığı 1,8 mm olan kapalı bir kubbe. Profil düz tepeli (üstel 4): kenarda dik iner,
    // böylece içteki kartlar ve sensörler kabuğa değmez. Tepe en çok 90 mm (B1: yükseklik en çok 9 cm).
    const Z0 = 66, R = 137, H = 21, T = 1.8;
    const f = (r) => Math.sqrt(Math.max(0, 1 - (r / R) ** 4));
    const zOn = (r) => Z0 + 3 + H * f(r);
    const prof = [new THREE.Vector2(140, 0), new THREE.Vector2(140, 3)];
    const N = 60;
    const rs = Array.from({ length: N + 1 }, (_, i) => R * (1 - (i / N) ** 1.6)); // kenarda sık nokta
    for (const r of rs) prof.push(new THREE.Vector2(Math.max(0.001, r), 3 + H * f(r)));
    for (const r of rs.slice().reverse()) if (r <= R - T) prof.push(new THREE.Vector2(Math.max(0.001, r), 3 + H * f(r) - T));
    prof.push(new THREE.Vector2(R - T, 0), new THREE.Vector2(140, 0));
    const lathe = new THREE.LatheGeometry(prof, 144);
    const dome = new THREE.Mesh(lathe, new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: 0.45, side: THREE.DoubleSide }));
    dome.rotation.x = Math.PI / 2;
    dome.position.z = Z0;
    const shell = group(dome);
    // Kabuk dikmeleri: kabuk ara kata dört dikme ile vidalanır (ÖNERİ, AŞAMA 17). Dikme ara katın üstüne 0,2 mm oturur.
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2, r = 110;
      shell.add(cylZ(r * Math.cos(a), r * Math.sin(a), DT - 0.2, 2.5, zOn(r) - T + 0.3 - (DT - 0.2), C.shell, 16));
    }
    // Baş-göğüs ve karın tümsekleri (yassı elipsoid).
    // Tümsek kabuğun yüzeyine oturur: üst yarısı h kadar yükselir, alt yarısı kabuk kalınlığı içinde kalır
    // (kabuğun altından içeri sarkmaz, içteki parçalara değmez).
    const bump = (x, y, rx, ry, h, m) => {
      const g = new THREE.SphereGeometry(1, 48, 24);
      g.rotateX(Math.PI / 2);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i), v = pos.getY(i), w = pos.getZ(i);
        const px = x + rx * u, py = y + ry * v;
        pos.setXYZ(i, px, py, zOn(Math.hypot(px, py)) - T * 0.5 + (w > 0 ? h * w : T * 0.4 * w));
      }
      g.computeVertexNormals();
      const s = new THREE.Mesh(g, m);
      s.castShadow = s.receiveShadow = true;
      return s;
    };
    shell.add(bump(30, 0, 52, 42, 7, C.shellHi));
    shell.add(bump(-62, 0, 38, 30, 6, C.shellHi));
    shell.add(bump(-62, 0, 22, 6, 6.6, mat(0x8a2a1d, { rough: 0.4 })));
    // Sensör pencereleri (ToF önünde koyu cam).
    for (const a of [-40, 0, 40]) {
      const [x, y] = polar(124, a);
      const w = boxC(0, 0, -3, 2, 14, 7, C.window, 0.8);
      w.position.set(x, y, zOn(124) + 0.5);
      w.rotation.z = (a * Math.PI) / 180;
      w.rotation.y = -0.5;
      shell.add(w);
    }
    // Gözler.
    for (const [x, y, r, m] of [[62, 6, 3.4, C.eye], [62, -6, 3.4, C.eye], [57, 15, 2.4, C.eye], [57, -15, 2.4, C.eye], [68, 13, 2, C.eyeRed], [68, -13, 2, C.eyeRed], [52, 4, 1.8, C.eye], [52, -4, 1.8, C.eye]]) shell.add(sphere([x, y, zOn(Math.hypot(x, y)) + 4.8 + r * 0.2], r, m, 20));
    // 8 bacak: üç parça (kalça, diz, ayak). Ön iki bacak yan fırça kolunu temsil eder.
    for (const a of [27, -27, 82, -82, 116, -116, 150, -150]) {
      const front = Math.abs(a) === 27;
      const w = front ? 2.6 : 2.0;
      const base = [...polar(66, a), zOn(66) + w];
      const knee = [...polar(104, a), zOn(104) + 11];
      const ankle = [...polar(128, a), zOn(128) + 4 + w];
      const foot = [...polar(138.2, a), Z0 + 3 + w * 0.8];
      shell.add(sphere(base, w * 1.5, C.shellHi, 16));
      shell.add(rod(base, knee, w, C.shell, 12, w * 0.9));
      shell.add(sphere(knee, w * 1.1, C.shellHi, 14));
      shell.add(rod(knee, ankle, w * 0.9, C.shell, 12, w * 0.75));
      shell.add(sphere(ankle, w * 0.85, C.shellHi, 12));
      shell.add(rod(ankle, foot, w * 0.75, C.shell, 12, w * 0.6));
      shell.add(sphere(foot, w * 0.8, front ? mat(0xd0562c, { rough: 0.4 }) : C.shellHi, 12));
    }
    add("G3", shell, { layer: "D", glass: true });
  }

  // ================= Sürüş animasyonu =================
  // Robot zeminde rastgele temizlik yapar: düz git, kenara gelince yerinde dön (CLEAN_RANDOM benzeri).
  // Tekerlek hızları diferansiyel sürüşten gelir: v = (vL + vR) / 2, ω = (vR − vL) / iz genişliği.
  const pose = { x: 0, y: 0, th: 0 };
  const drive = { vL: 0, vR: 0, mode: "İLERİ", t: 0, dur: 3, turnDir: 1 };
  const ARENA = 420, V = 120;
  let ledT = 0;
  const ledMesh = led;
  api.spin(wheels.L, [0, 1, 0], () => drive.vL / WHEEL_R, "run");
  api.spin(wheels.R, [0, 1, 0], () => drive.vR / WHEEL_R, "run");

  const focusV = new THREE.Vector3();
  return {
    ropes,
    focus: () => focusV.set(pose.x, 0, -pose.y),
    status: () => `${drive.mode} · sol ${Math.round(drive.vL)} mm/s · sağ ${Math.round(drive.vR)} mm/s`,
    onExplode(e) {
      api.root.position.y = e * LIFT_ALL;
    },
    tick(dt, st) {
      // LED: çalışırken yarım saniyede bir yanar.
      if (ledMesh) {
        ledT += dt;
        const on = st.run && Math.floor(ledT / 0.5) % 2 === 0;
        ledMesh.material.emissive.setHex(on ? 0x2a6bff : 0x000000);
        ledMesh.material.emissiveIntensity = on ? 3 : 1;
      }
      const assembled = st.explode === 0 && st.explodeGoal === 0;
      if (st.run && assembled) {
        drive.t += dt;
        if (drive.mode === "DUR") { drive.mode = "İLERİ"; drive.t = 0; }
        const out = Math.hypot(pose.x, pose.y) > ARENA && Math.cos(Math.atan2(pose.y, pose.x) - pose.th) > 0;
        if (drive.mode === "İLERİ" && out) { drive.mode = "DÖNÜŞ"; drive.t = 0; drive.dur = 0.9 + ((pose.x * 7 + pose.y * 3) % 1 + 1) % 1 * 1.1; drive.turnDir = pose.y * Math.cos(pose.th) - pose.x * Math.sin(pose.th) > 0 ? 1 : -1; }
        else if (drive.mode === "DÖNÜŞ" && drive.t > drive.dur) { drive.mode = "İLERİ"; drive.t = 0; }
        const [tL, tR] = drive.mode === "İLERİ" ? [V, V * 0.93] : [-70 * drive.turnDir, 70 * drive.turnDir];
        const k = 1 - Math.exp(-dt * 6);
        drive.vL += (tL - drive.vL) * k;
        drive.vR += (tR - drive.vR) * k;
        const v = (drive.vL + drive.vR) / 2, w = (drive.vR - drive.vL) / TRACK;
        pose.th += w * dt;
        pose.x += v * Math.cos(pose.th) * dt;
        pose.y += v * Math.sin(pose.th) * dt;
      } else {
        drive.vL *= 0.9; drive.vR *= 0.9;
        if (!assembled) {
          // Parçalara ayrılırken robot ortaya döner.
          const k = 1 - Math.exp(-dt * 5);
          pose.x -= pose.x * k; pose.y -= pose.y * k;
          const th = Math.atan2(Math.sin(pose.th), Math.cos(pose.th));
          pose.th = th - th * k;
        }
        if (!st.run) drive.mode = "DUR";
      }
      api.root.position.x = pose.x;
      api.root.position.z = -pose.y;
      api.root.rotation.z = pose.th;
    },
  };
}
