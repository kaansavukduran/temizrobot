// Şekil 12.1 · Fan ve yan fırça, 3B. Birim: mm. Model ekseni: x ve y masa düzleminde, z yukarı.
// Sahne: AŞAMA 6 güç kartı hazır durur (guc.js). Kartın arka boş bölgesine iki MOSFET kanalı eklenir: fan ve fırça.
// ÖNERİ: MOSFET devresi güç kartında durur. Yük akımı (fan, fırça) kontrol kartına girmez. Kontrol kartından sadece
// iki kapı sinyali (GPIO33, GPIO5) ve GND gelir. Kontrol kartı (AŞAMA 7–11) burada basit bir blok olarak durur.
//
// Kanal yerleşimi (kanal başlangıcı x0, pertinaks delik aralığı 2,54 mm):
//   y 50    (L sırası): Lm (x0+12,7) yük eksi, DA (15,24) diyot anot, DK (17,78) diyot katot, Lp (20,32) yük artı
//   y 52,54 (R sırası): I (x0) kapı girişi, 100 Ω (2,54–5,08), 10 kΩ (7,62–10,16, 10,16 = GND düğümü)
//   y 57,62 (P sırası): MOSFET G (12,7), D (15,24), S (17,78). Gövde arkada, dik durur.
//   y 67,5  (arka sıra): In (2,54) sinyal kablosu, Gc (7,62, sadece fan) GND kablosu, LmB (22,86) ve LpB (25,4) yük kabloları.
// Alt yüz: ince kablolar kapı devresini, kalın kablolar (18 AWG) yük akımını taşır. S → GND barası, Lp → VBAT barası.
// MOSFET pin sırası (G, D, S: önden bakınca soldan sağa) IRLZ44N veri sayfasına göredir.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, cylAlong, rod, label, group, wire } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";
import { buildPower, INFO as PINFO, GROUPS as PGROUPS } from "./guc.js";
import * as D from "./guc-data.mjs";

const { BRD, BT, RAIL } = D;
const P = 2.54;
const OX = -91, OY = -30, OZ = 2; // guc.js ile aynı yerleşim
const BOT = 6; // kartın alt yüzü (aralık parçası 6 mm)
const TAILZ = 4.6; // bacak ucu (alt yüz)
const Y = { L: 50, R: 52.54, P: 57.62, B: 67.5 };
const CH = [
  { id: "fan", x0: 122, sig: "yellow", gpio: "GPIO33", gc: true },
  { id: "fırça", x0: 148, sig: "lime", gpio: "GPIO5", gc: false },
];
const H = (c) => ({
  I: [c.x0, Y.R], Ra: [c.x0 + P, Y.R], Rb: [c.x0 + 2 * P, Y.R], Ka: [c.x0 + 3 * P, Y.R], Kb: [c.x0 + 4 * P, Y.R],
  G: [c.x0 + 5 * P, Y.P], D: [c.x0 + 6 * P, Y.P], S: [c.x0 + 7 * P, Y.P],
  Lm: [c.x0 + 5 * P, Y.L], DA: [c.x0 + 6 * P, Y.L], DK: [c.x0 + 7 * P, Y.L], Lp: [c.x0 + 8 * P, Y.L],
  In: [c.x0 + P, Y.B], Gc: [c.x0 + 3 * P, Y.B], LmB: [c.x0 + 9 * P, Y.B], LpB: [c.x0 + 10 * P, Y.B],
});

// Masa üstündeki parçalar.
const KON = { x: -30, y: 100, w: 92, d: 70, h: 14 }; // kontrol kartı bloğu
const FAN = { c: [150, 142], r: 40, h: 33, out: { x: 102, y: 102, w: 48, d: 26 } }; // radyal fan (P17), ~97×33 mm (DOĞRULANMADI)
const FST = { x: 230, y: 95, w: 32, d: 45, h: 46 }; // fırça motoru standı
const BM = { x: 246, z: FST.h + 6, back: 100 }; // fırça motoru ekseni; back: motor ucunun y değeri
const BR = { y: 146, r: 45 }; // fırça düzlemi ve yarıçapı

export const STEPS = [
  { n: 1, name: "12.1 MOSFET ve dirençler", text: "Güç kartının arka boş bölgesine iki IRLZ44N, iki 100 Ω ve iki 10 kΩ lehimle. Dirençler dik durur. Lehim noktası 1." },
  { n: 2, name: "12.2 Diyotlar ve alt yüz", text: "İki 1N5819'u dik lehimle: bant (katot) artı tarafta. Alt yüzde ince ve kalın kabloları tabloya göre lehimle. Lehim noktası 2." },
  { n: 3, name: "12.3 Fan, fırça, kablolar", text: "Fan ve fırça motoru kablolarını arka deliklere lehimle. Kontrol kartından GPIO33, GPIO5 ve GND kablolarını getir. Lehim noktası 3." },
  { n: 4, name: "12.4 Fan testi", text: "BOOT'a bas: fan %40, %70, %100, sonra yavaşlar. Seri ekranda pil voltajı izlenir. ESP32 resetlenmemeli." },
  { n: 5, name: "12.5 Fırça ve birlikte", text: "Fırça %40, %70, %100 döner. Sonra fan ve fırça birlikte. Açılış sayısı artmamalı: reset yok." },
];

const G1 = "MOSFET kanalları", G2 = "Temizlik", G3 = "Kablolar ve lehim", G4 = "Tezgâh";
export const GROUPS = [G1, G2, G3, ...PGROUPS.filter((g) => g !== "Çalışma yeri"), G4, "Çalışma yeri"];
export const INFO = {
  ...PINFO,
  "P28-6": { name: "AŞAMA 6 kabloları", short: "Kablolar (6)", group: G3, role: "Pil, BMS, XT60, sigorta, anahtar ve buck kabloları. AŞAMA 6'da lehimlendi." },
  "LEHIM-6": { name: "AŞAMA 6 lehimleri", short: "Lehim (6)", group: G3, role: "Güç kartı lehimleri. AŞAMA 6'da yapıldı." },
  P20: { name: "IRLZ44N MOSFET ×2", short: "IRLZ44N", group: G1, role: "Elektronik anahtar. Kapısına 3,3 V gelince fanın veya fırçanın eksi ucunu GND'ye bağlar.", like: "Bir su vanası: ESP32 küçük bir kolu çevirir, büyük akım vanadan geçer.", without: "ESP32 fanı süremez. Fanı doğrudan pine bağlarsan ESP32 bozulur.", detail: "Pinler önden bakınca soldan: G (kapı), D (akaç), S (kaynak). Metal sırt D'ye bağlıdır: başka metale değmesin. IRLZ44N değerleri 4 V ve 5 V kapı için verilir. ESP32 3,3 V verir (S5, DOĞRULANMADI): Adım 12.4'te ısıyı elle kontrol et." },
  P21: { name: "1N5819 Schottky diyot ×2", short: "1N5819", group: G1, role: "Motor kapanınca oluşan ters gerilimi yutar. MOSFET'i korur.", like: "Bir su darbesi emicisi: vana kapanınca borudaki darbeyi alır.", without: "Her kapanışta yüksek gerilim darbesi MOSFET'e çarpar. MOSFET zamanla bozulur.", detail: "Gövdedeki gümüş bant katottur. Katot yükün artı (VBAT) ucuna, anot yükün eksi ucuna (MOSFET D) gider. Ters takılırsa VBAT kısa devre olur ve sigorta atar." },
  "P22-12": { name: "Kapı dirençleri: 100 Ω ×2 ve 10 kΩ ×2", short: "Kapı dirençleri", group: G1, role: "100 Ω: ESP32 pinini kapının ani akımından korur. 10 kΩ: ESP32 açılırken kapıyı GND'de tutar, motor kendiliğinden dönmez.", like: "100 Ω bir kapı yayı freni, 10 kΩ kapıyı kapalı tutan yay.", without: "100 Ω yoksa pin zorlanır. 10 kΩ yoksa açılışta fan bir an çalışabilir.", detail: "100 Ω: kahverengi, siyah, kahverengi. 10 kΩ: kahverengi, siyah, turuncu. Dik durur: bir bacak gövdenin üstünden döner." },
  "P28-12.2": { name: "Alt yüz kabloları (Adım 12.2)", short: "Alt yüz (12)", group: G3, role: "İnce kablolar kapı devresini bağlar. Kalın kablolar (18 AWG) yük akımını taşır: S → GND barası, yük artı → VBAT barası.", like: "Evin duvar içindeki ince zil teli ve kalın priz hattı.", without: "Fan ve fırça akım alamaz." },
  "P28-12.3": { name: "Fan, fırça ve sinyal kabloları (Adım 12.3)", short: "Dış kablolar (12)", group: G3, role: "Fan ve fırça motorunun kırmızı (+) ve siyah (−) kabloları. Kontrol kartından sarı GPIO33, açık yeşil GPIO5 ve siyah GND.", like: "Uzatma kablosu.", without: "Yükler veya kapı sinyali karta ulaşmaz." },
  "LEHIM-12.1": { name: "Lehim noktaları 12.1", short: "Lehim 12.1", group: G3, role: "MOSFET pinleri (6) ve direnç bacakları (8)." },
  "LEHIM-12.2": { name: "Lehim noktaları 12.2", short: "Lehim 12.2", group: G3, role: "Diyot bacakları, alt yüz köprüleri ve baralara giden kalın kablolar." },
  "LEHIM-12.3": { name: "Lehim noktaları 12.3", short: "Lehim 12.3", group: G3, role: "Arka sıradaki kablo delikleri ve motor uçları." },
  P17: { name: "12 V radyal fan (~97×33 mm)", short: "Radyal fan", group: G2, role: "Havayı ortasından emer, yan ağızdan üfler. Robotta toz haznesinden havayı çeker.", like: "Elektrikli süpürgenin küçük kardeşi.", without: "Robot tozu emmez, sadece süpürür.", detail: "Çoğu 12 V radyal fan fırçasızdır ve içinde sürücü devresi taşır. Bu yüzden PWM frekansı düşük tutulur (250 Hz, ÖNERİ). Üçüncü (sarı) veya dördüncü (mavi) kablo varsa boşta bırak ve yalıt (DOĞRULANMADI)." },
  P18: { name: "N20 motor 12 V ~60 rpm (fırça)", short: "Fırça motoru", group: G2, role: "Yan fırçayı yavaş döndürür.", like: "Saat mekanizması gibi yavaş ama güçlü.", without: "Köşedeki toz robotun önüne gelmez." },
  P19: { name: "Yan fırça", short: "Yan fırça", group: G2, role: "Duvar dibindeki ve köşedeki tozu robotun önüne süpürür.", like: "Sokak süpürge aracının dönen fırçası.", without: "Robot duvar dibini temizleyemez.", detail: "Göbeği N20 miline doğrudan oturmaz (S8). AŞAMA 13'te ara parça basılır. Bu modelde göbek ile mil arasında kısa bir ara parça durur (ÖNERİ)." },
  FSTAND: { name: "Fırça test standı (kutu)", short: "Fırça standı", group: G4, role: "Fırça motorunu yüksekte tutar. Fırça masaya değmeden döner.", like: "Bir lamba ayağı.", without: "Fırça masaya sürtünür, motor zorlanır." },
  KONTROL: { name: "Kontrol kartı (AŞAMA 7–11)", short: "Kontrol kartı", group: G4, role: "ESP32 burada. GPIO33 fan, GPIO5 fırça kapı sinyalini verir.", like: "Beyin: emri verir, işi kaslar yapar.", without: "MOSFET'ler kapı sinyali almaz. Fan ve fırça durur.", detail: "Bu aşamada kontrol kartına yeni parça eklenmez. Sadece üç kablo lehimlenir: GPIO33, GPIO5 ve GND soket pinlerinin alt ucuna." },
  BANT: { name: "Kâğıt bant (maskeleme bandı)", short: "Kâğıt bant", group: G4, role: "Fırça motorunu standa geçici tutar." },
};

// Kesişen iki kabloya farklı derinlik ver (kontrol.js ile aynı yöntem).
function crosses(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  if (same(a, c) || same(a, d) || same(b, c) || same(b, d)) return false;
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}

export function buildClean(api) {
  const dark = api.theme === "dark";
  const on = (obj) => { const g = group(obj); g.position.set(OX, OY, OZ); return g; };

  // ---------- AŞAMA 6 güç kartı: hazır, rozetsiz, kabloları birleşik kodla ----------
  const rename = (code) => code.replace(/^(P28|LEHIM)-\d$/, "$1-6");
  const papi = { ...api, onMode: null, add: (code, obj, o = {}) => (code === "MAT" ? new THREE.Group() : api.add(rename(code), obj, { ...o, st: 6, glass: code === "P25" || o.glass })) };
  const power = buildPower(papi, { badges: false });

  // Daha büyük masa: fan ve fırça standı da sığar.
  api.add("MAT", box(-136, -100, 0, 355, 275, 2, mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 6), { shadow: false });

  const byStep = {};
  const add = (code, obj, o = {}) => {
    const g = api.add(code, on(obj), { st: 12, ...o });
    if (o.step) (byStep[o.step] ||= []).push(g);
    return g;
  };
  const C = {
    red: mat(0xc62828, { rough: 0.55 }),
    black: mat(0x26292e, { rough: 0.6 }),
    yellow: mat(0xe0b020, { rough: 0.55 }),
    lime: mat(0x7cb342, { rough: 0.55 }),
    tin: M.solder,
    to220: mat(0x1d1e21, { rough: 0.45 }),
    tab: mat(0xcfd3d8, { rough: 0.3, metal: 0.9 }),
    resBody: mat(0xd9c39a, { rough: 0.6 }),
    diode: mat(0x1b1b1e, { rough: 0.4 }),
    band: mat(0xd8d8d8, { rough: 0.35, metal: 0.4 }),
    fan: M.plastic(0x2b2e33),
    fanBlade: M.plastic(0x3a3e45),
    stand: M.matte(0xb08a5a),
    tape: mat(0xe9dfb8, { rough: 0.9 }),
    gear: M.plastic(0xd8d4c8),
    brushHub: M.plastic(0x2a2c30),
    bristle: mat(0x2d2d2d, { rough: 0.9 }),
    kon: M.plastic(0x4a4f57),
    badge: mat(0x1b1d20, { rough: 0.5 }),
  };
  const solder = (pts, z, rr = 0.95, h = 1.1) => group(...pts.map(([x, y]) => cylZ(x, y, z, rr, h, M.solder, 12, 0.45)));
  const badge = (x, y, z, n) => group(cylZ(x, y, z, 2.3, 0.4, C.badge, 24), label(String(n), [x, y, z + 0.42], 3.6, 3.6, { color: "#ffffff", size: 0.85 }));

  // ---------- 12.1 · MOSFET'ler (P20) ----------
  {
    const g = group();
    for (const c of CH) {
      const h = H(c), xc = h.D[0], y0 = Y.P - 1.7, zb = BT + 3;
      for (const k of ["G", "D", "S"]) g.add(rod([h[k][0], Y.P, TAILZ], [h[k][0], Y.P, zb + 0.5], 0.4, M.steel, 6));
      g.add(box(xc - 5.1, y0, zb, 10.2, 4.5, 9.2, C.to220, 0.3));
      const tab = box(xc - 5.1, y0 + 4.5, zb, 10.2, 1.3, 15.5, C.tab, 0.2);
      g.add(tab, cylAlong([xc, y0 + 5.15, zb + 12.4], [0, 1, 0], 1.8, 1.4, C.badge, 20));
      g.add(label("IRLZ44N", [xc, y0 - 0.01, zb + 6.5], 9, 2.2, { color: "#e8e8e8", size: 0.6, normal: [0, -1, 0] }));
      g.add(label(c.id === "fan" ? "FAN" : "FIRÇA", [xc, y0 - 0.01, zb + 3.2], 9, 2.2, { color: "#e0b020", size: 0.6, normal: [0, -1, 0] }));
    }
    add("P20", g, { ex: [0, 0, 30], stage: 2, step: 1 });
  }
  // ---------- 12.1 · Kapı dirençleri (P22-12): dik durur ----------
  const standing = (a, b, bands, body = C.resBody, r = 1.15, len = 6.3, bandTop = false) => {
    const g = group(), z0 = BT + 0.8, z1 = z0 + len;
    g.add(cylZ(a[0], a[1], z0, r, len, body, 16));
    if (bands) bands.forEach((col, i) => g.add(cylZ(a[0], a[1], z0 + 1 + i * 1.2 + (i === 3 ? 0.6 : 0), r + 0.05, 0.5, mat(col, { rough: 0.5 }), 16)));
    if (bandTop) g.add(cylZ(a[0], a[1], z1 - 1.4, r + 0.04, 1, C.band, 16));
    g.add(rod([a[0], a[1], TAILZ], [a[0], a[1], z0], 0.3, M.steel, 6));
    g.add(rod([a[0], a[1], z1], [a[0], a[1], z1 + 1.2], 0.3, M.steel, 6));
    g.add(rod([a[0], a[1], z1 + 1.2], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z1 + 2], 0.3, M.steel, 6));
    g.add(rod([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z1 + 2], [b[0], b[1], z1 + 1.2], 0.3, M.steel, 6));
    g.add(rod([b[0], b[1], z1 + 1.2], [b[0], b[1], TAILZ], 0.3, M.steel, 6));
    return g;
  };
  const BRN = 0xa0522d, BLK = 0x111111, ORG = 0xe07a20, GLD = 0xc9a24a;
  add("P22-12", group(...CH.flatMap((c) => { const h = H(c); return [standing(h.Ra, h.Rb, [BRN, BLK, BRN, GLD]), standing(h.Ka, h.Kb, [BRN, BLK, ORG, GLD])]; })), { ex: [0, 0, 24], stage: 1, step: 1 });
  // ---------- 12.2 · Diyotlar (P21): gövde anotta, bant (katot) üstte, üst bacak katot deliğine ----------
  add("P21", group(...CH.map((c) => { const h = H(c); return standing(h.DA, h.DK, null, C.diode, 1.35, 5.2, true); })), { ex: [0, 0, 24], stage: 1, step: 2 });

  // ---------- Alt yüz kabloları ----------
  {
    const thin = [], thick = [], tins = [];
    for (const c of CH) {
      const h = H(c);
      thin.push([h.In, h.I, c.sig], [h.Ka, h.G, c.sig], [h.Kb, h.S, "black"]);
      if (c.gc) thin.push([h.Gc, h.Kb, "black"]);
      tins.push([h.I, h.Ra], [h.Rb, h.Ka], [h.D, h.DA], [h.DA, h.Lm], [h.DK, h.Lp]);
      thick.push([h.Lm, h.LmB, "black"], [h.Lp, h.LpB, "red"], [h.S, [h.S[0], RAIL.gnd.y], "black"], [h.Lp, [h.Lp[0], RAIL.vbat.y], "red"]);
    }
    const lv = [];
    thin.forEach(([a, b], i) => { const used = new Set(); for (let j = 0; j < i; j++) if (crosses(a, b, thin[j][0], thin[j][1])) used.add(lv[j]); let k = 0; while (used.has(k)) k++; lv.push(k); });
    const gThin = group(), gTin = group();
    thin.forEach(([a, b, col], i) => {
      const z = 4.2 - lv[i] * 0.8, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      gThin.add(wire([[a[0], a[1], TAILZ + 0.3], [a[0], a[1], z + 0.6], ...[0.15, 0.5, 0.85].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]), [b[0], b[1], z + 0.6], [b[0], b[1], TAILZ + 0.3]], 0.4, C[col], Math.max(24, Math.round(L))));
    });
    thick.forEach(([a, b, col]) => {
      const z = 1.2, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      gThin.add(wire([[a[0], a[1], BOT + 0.4], [a[0], a[1], z + 1.6], ...[0.1, 0.5, 0.9].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]), [b[0], b[1], z + 1.6], [b[0], b[1], BOT + 0.4]], 0.9, C[col], Math.max(24, Math.round(L))));
    });
    for (const [a, b] of tins) {
      const z = TAILZ - 0.4;
      gTin.add(rod([a[0], a[1], BOT - 0.2], [a[0], a[1], z], 0.35, C.tin, 8), rod([a[0], a[1], z], [b[0], b[1], z], 0.35, C.tin, 8), rod([b[0], b[1], z], [b[0], b[1], BOT - 0.2], 0.35, C.tin, 8));
    }
    add("P28-12.2", gThin, { ex: [0, 0, -25], stage: 0, step: 2 });
    // Alt yüz lehimleri: her delik, kalın kabloların bara delikleri dahil.
    const holes = CH.flatMap((c) => { const h = H(c); return Object.entries(h).filter(([k]) => c.gc || k !== "Gc").map(([, v]) => v); });
    const rails = CH.flatMap((c) => { const h = H(c); return [[h.S[0], RAIL.gnd.y], [h.Lp[0], RAIL.vbat.y]]; });
    add("LEHIM-12.2", group(gTin, solder([...holes, ...rails], BOT - 1.1), solder(rails, BT - 0.1, 1.05, 1.2), badge(CH[1].x0 + 9 * P, Y.L - 1, BT + 0.02, 2)), { ex: [0, 0, -25], stage: 0, step: 2 });
    add("LEHIM-12.1", group(badge(CH[0].x0 + 1.5, Y.P + 3, BT + 0.02, 1)), { ex: [0, 0, 20], stage: 0, step: 1 });
  }

  // ---------- Masa: kontrol kartı bloğu, fan, fırça standı, fırça ----------
  add("KONTROL", group(
    box(KON.x, KON.y, 0, KON.w, KON.d, 2, C.kon, 1),
    box(KON.x + 2, KON.y + 2, 2, KON.w - 4, KON.d - 4, KON.h - 2, M.matte(0xc9a46a), 1),
    label("KONTROL KARTI · AŞAMA 7–11", [KON.x + KON.w / 2, KON.y + KON.d / 2, KON.h + 0.02], 60, 6, { color: "#3a2f22", size: 0.55 }),
    ...["33", "5", "GND"].map((t, i) => label(t, [KON.x + KON.w - 9, KON.y + 8 + i * 5, KON.h + 0.02], 8, 3, { color: "#3a2f22", size: 0.7 })),
  ), { ex: [0, 0, 0], stage: 4 });

  const impeller = new THREE.Group();
  {
    const f = FAN, g = group();
    g.add(cylZ(f.c[0], f.c[1], 0, f.r, f.h, C.fan, 64));
    g.add(box(f.out.x, f.out.y, 0, f.out.w, f.out.d, f.h, C.fan, 1.5));
    g.add(cylZ(f.c[0], f.c[1], f.h, 22, 0.6, M.matte(0x15171a), 48)); // emiş ağzı
    g.add(box(f.out.x - 0.6, f.out.y + 3, 3, 0.6, f.out.d - 6, f.h - 6, M.matte(0x15171a))); // üfleme ağzı
    g.add(label("12V · RADYAL FAN", [f.c[0], f.c[1] - 30, f.h + 0.02], 34, 4, { color: "#bfc4cc", size: 0.55 }));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const b = boxC(0, 0, 0, 13, 1, 10, C.fanBlade);
      b.position.set(Math.cos(a) * 13, Math.sin(a) * 13, 0);
      b.rotation.z = a + 0.5;
      impeller.add(b);
    }
    impeller.add(cylZ(0, 0, 0, 7, 10.5, C.fanBlade, 32));
    impeller.position.set(f.c[0], f.c[1], f.h - 11);
    g.add(impeller);
    add("P17", g, { ex: [0, 40, 0], stage: 3, step: 3 });
  }
  add("FSTAND", box(FST.x, FST.y, 0, FST.w, FST.d, FST.h, C.stand, 1.5), { ex: [0, 0, 0], stage: 4 });
  const by = (d) => BM.back + d;
  add("P18", group(
    cylAlong([BM.x, by(1.5), BM.z], [0, 1, 0], 6, 3, M.black, 24),
    cylAlong([BM.x, by(10.5), BM.z], [0, 1, 0], 6, 15, M.metal, 32),
    box(BM.x - 6, by(18), FST.h, 12, 9, 12, C.gear, 0.8),
    cylAlong([BM.x, by(30.5), BM.z], [0, 1, 0], 1.5, 6, M.steel, 12),
    ...[-2.5, 2.5].map((dx) => boxC(BM.x + dx, by(0.2), BM.z + 3, 1, 0.6, 2.4, M.gold)),
  ), { ex: [0, -20, 0], stage: 2, step: 3 });
  add("BANT", group(box(BM.x - 8, by(6), FST.h, 1, 9, 6.1, C.tape), box(BM.x + 7, by(6), FST.h, 1, 9, 6.1, C.tape), box(BM.x - 8, by(6), BM.z + 6.05, 16, 9, 0.5, C.tape)), { ex: [0, 0, 14], stage: 4, step: 3 });
  const brush = new THREE.Group();
  {
    brush.add(cylAlong([0, 0, 0], [0, 1, 0], 7, 4, C.brushHub, 32));
    // Ara parça (S8, ÖNERİ): göbeği N20 miline bağlar. Mil ucuna 0,3 mm geçer.
    brush.add(cylAlong([0, -7.1, 0], [0, 1, 0], 2.5, 11, C.brushHub, 16));
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const arm = new THREE.Group();
      arm.add(rod([0, 0, 0], [BR.r - 12, 0, 0], 1.6, C.brushHub, 10));
      for (let t = 0; t < 7; t++) arm.add(rod([BR.r - 14 + t * 0.6, 0, 0], [BR.r + 2 + t * 0.4, 0, (t - 3) * 1.6], 0.45, C.bristle, 6));
      arm.rotation.y = a;
      brush.add(arm);
    }
    brush.position.set(BM.x, BR.y, BM.z);
    add("P19", group(brush), { ex: [0, 30, 0], stage: 3, step: 3 });
  }

  // ---------- 12.3 · Dış kablolar ----------
  const cols = [
    { type: "floor", z: 0 },
    boxCol(BRD.x, BRD.y, 0, BRD.w, BRD.d, BT),
    ...CH.map((c) => boxCol(H(c).D[0] - 5.2, Y.P - 1.8, BT, 10.4, 6, 19)),
    ...CH.flatMap((c) => { const h = H(c); return [h.Ra, h.Ka, h.DA].map((p) => boxCol(p[0] - 1.6, p[1] - 1.6, BT, 4.2, 3.2, 10)); }),
    boxCol(KON.x, KON.y, 0, KON.w, KON.d, KON.h),
    { type: "cylZ", c: FAN.c, r: FAN.r, z0: 0, z1: FAN.h },
    boxCol(FAN.out.x, FAN.out.y, 0, FAN.out.w, FAN.out.d, FAN.h),
    boxCol(FST.x, FST.y, 0, FST.w, FST.d, FST.h),
    boxCol(BM.x - 7, by(0.5), FST.h, 14, 30, 13),
    ...[[96, 66], [178, 66]].map(([x, y]) => ({ type: "cylZ", c: [x, y], r: 2.6, z0: 0, z1: BT })),
  ];
  const fc = CH[0], bc = CH[1];
  const hf = H(fc), hb = H(bc);
  const top = (xy, z) => [xy[0], xy[1], z];
  const intoHole = (h, dx = 0) => [[h[0] + dx, 74, 3], [h[0] + dx * 0.5, Y.B + 4, BT + 5], [h[0], Y.B + 1.5, BT + 7]];
  const WIRES = [
    // Kontrol kartından kapı sinyalleri ve GND: blok kenarından masaya, kartın arkasından deliklere.
    { b: "g", cls: "yellow", r: 0.5, a: [KON.x + KON.w - 3, KON.y + 8, KON.h + 0.4], to: top(hf.In, BT + 0.2), via: [[KON.x + KON.w + 4, KON.y + 6, 6], [70, 92, 1], [100, 80, 1], ...intoHole(hf.In, -2)] },
    { b: "g", cls: "black", r: 0.5, a: [KON.x + KON.w - 3, KON.y + 18, KON.h + 0.4], to: top(hf.Gc, BT + 0.2), via: [[KON.x + KON.w + 4, KON.y + 17, 6], [72, 95, 1], [104, 82, 1], ...intoHole(hf.Gc, -2)] },
    { b: "g", cls: "lime", r: 0.5, a: [KON.x + KON.w - 3, KON.y + 13, KON.h + 0.4], to: top(hb.In, BT + 0.2), via: [[KON.x + KON.w + 4, KON.y + 11, 6], [71, 93, 1], [102, 84, 1], [135, 82, 1], ...intoHole(hb.In, -2)] },
    // Fan: gövdenin önünden kartın arkasına.
    { b: "f", cls: "red", r: 0.6, a: [170, 107.5, 14], to: top(hf.LpB, BT + 0.2), via: [[166, 101, 8], [158, 88, 1.5], ...intoHole(hf.LpB, 2)] },
    { b: "f", cls: "black", r: 0.6, a: [167.5, 106, 14], to: top(hf.LmB, BT + 0.2), via: [[163, 100, 8], [154, 87, 1.5], ...intoHole(hf.LmB, 2)] },
    // Fırça motoru: motor ucundan standın önüne, masaya, kartın arkasına.
    { b: "f", cls: "red", r: 0.6, a: [BM.x - 2.5, by(-0.6), BM.z + 4.6], to: top(hb.LpB, BT + 0.2), via: [[BM.x - 4, FST.y - 3, BM.z], [BM.x - 6, FST.y - 6, 20], [BM.x - 12, FST.y - 10, 1.5], [200, 82, 1.5], ...intoHole(hb.LpB, 2)] },
    { b: "f", cls: "black", r: 0.6, a: [BM.x + 2.5, by(-0.6), BM.z + 4.6], to: top(hb.LmB, BT + 0.2), via: [[BM.x + 1, FST.y - 3, BM.z], [BM.x - 2, FST.y - 7, 20], [BM.x - 9, FST.y - 12, 1.5], [196, 80, 1.5], ...intoHole(hb.LmB, 2)] },
  ];
  const smooth = (route, k = 3) => {
    let pts = route.map((p) => new THREE.Vector3(...p));
    for (let it = 0; it < k; it++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (i > 0) out.push(a.clone().lerp(b, 0.25));
        if (i < pts.length - 2) out.push(a.clone().lerp(b, 0.75));
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return pts;
  };
  const tilt = (end, next) => { const d = new THREE.Vector3(...next).sub(new THREE.Vector3(...end)); d.z = 0; d.normalize().multiplyScalar(0.7); d.z = 0.71; return d.normalize().toArray(); };
  const ropes = WIRES.map((w, i) => {
    const pts = smooth([w.a, ...w.via, w.to]);
    const via = pts.slice(1, -1).map((v) => v.toArray());
    let L = 0;
    for (let k = 1; k < pts.length; k++) L += pts[k].distanceTo(pts[k - 1]);
    const r = new Rope({ a: w.a, b: w.to, aDir: tilt(w.a, via[0]), bDir: tilt(w.to, via[via.length - 1]), via, length: L * 1.025 + 0.5, radius: w.r, n: Math.max(20, Math.min(90, Math.round(L / 1.6))), colliders: cols, material: C[w.cls], friction: 0.8, stiffness: 0.6 });
    r.name = `kablo 12.${i}`;
    r.bundle = w.b;
    return r;
  });
  for (const b of ["g", "f"]) linkRopes(...ropes.filter((r) => r.bundle === b));
  if (api.restoreWires) api.restoreWires(ropes);
  else {
    for (let t = 0; t < 0.7; t += 1 / 240) for (const r of ropes) r.step(1 / 240, 16);
    for (let k = 0; k < 110; k++) for (const r of ropes) r.relax(1);
    for (let pass = 0; pass < 3; pass++) {
      const hard = ropes.filter((r) => r.stats().maxBend > 32 || r.stats().stretch > 1.02);
      if (!hard.length) break;
      for (let k = 0; k < 80; k++) for (const r of hard) r.relax(1);
    }
  }
  for (const r of ropes) r.update();
  add("P28-12.3", group(...ropes.map((r) => r.mesh)), { ex: [0, 0, 50], stage: 0, step: 3 });

  // ---------- Lehim noktaları ----------
  {
    const p1 = CH.flatMap((c) => { const h = H(c); return [h.G, h.D, h.S, h.Ra, h.Rb, h.Ka, h.Kb]; });
    add("LEHIM-12.1", group(solder(p1, BOT - 1.1)), { ex: [0, 0, -25], stage: 0, step: 1 });
    const p3 = CH.flatMap((c) => { const h = H(c); return [h.In, h.LmB, h.LpB, ...(c.gc ? [h.Gc] : [])]; });
    const motorJ = [-2.5, 2.5].map((dx) => cylAlong([BM.x + dx, by(-0.3), BM.z + 4.6], [0, 1, 0], 0.8, 0.8, M.solder, 12));
    add("LEHIM-12.3", group(solder(p3, BT - 0.2, 0.95, 1.2), ...motorJ, badge(hb.LpB[0] + 3.5, Y.B - 4.5, BT + 0.02, 3)), { ex: [0, 0, 20], stage: 0, step: 3 });
  }

  // ---------- Adımlar ve test hareketi ----------
  let mode = STEPS.length - 1, modeT = 0;
  const pw = { fan: 0, brush: 0 };
  let msg = "";
  function setMode(i) {
    mode = (i + STEPS.length) % STEPS.length;
    const n = STEPS[mode].n;
    for (const [s, objs] of Object.entries(byStep)) for (const o of objs) o.visible = Number(s) <= n;
    modeT = 0;
    api.onMode?.({ id: `s${n}`, ...STEPS[mode] });
  }
  setMode(mode);
  // Sıra (her basamak 2 s): firmware/tests/cleaning ile aynı.
  const SEQ4 = [[0, 0], [40, 0], [70, 0], [100, 0], [40, 0], [0, 0]];
  const SEQ5 = [[0, 40], [0, 70], [0, 100], [0, 40], [0, 0], [80, 60], [100, 100], [0, 0]];
  return {
    MODES: STEPS,
    setMode,
    ropes: [...(power.ropes || []), ...ropes],
    settle(i) { setMode(i); },
    status: (st) => (st.run && STEPS[mode].n >= 4 ? `${STEPS[mode].name} · ${msg}` : STEPS[mode].name + " · " + STEPS[mode].text),
    tick(dt, st) {
      if (!st.run) return;
      modeT += dt;
      const n = STEPS[mode].n;
      if (n < 4) { if (modeT > 4) setMode(mode + 1); return; }
      const seq = n === 4 ? SEQ4 : SEQ5;
      const k = Math.min(seq.length - 1, Math.floor(modeT / 2));
      const [tf, tb] = seq[k];
      // Rampa: saniyede en çok %100 (CLEAN_RAMP_PCT_S).
      pw.fan += Math.max(-dt * 100, Math.min(dt * 100, tf - pw.fan));
      pw.brush += Math.max(-dt * 100, Math.min(dt * 100, tb - pw.brush));
      impeller.rotation.z += dt * pw.fan * 0.6;
      brush.rotation.y -= dt * pw.brush * 0.06;
      const v = 11.9 - pw.fan * 0.002 - pw.brush * 0.0012;
      msg = `fan %${Math.round(pw.fan)} | fırça %${Math.round(pw.brush)} | pil ${v.toFixed(2).replace(".", ",")} V | açılış #1 (reset yok)`;
      if (modeT > seq.length * 2 + 1) setMode(n === 4 ? mode + 1 : 0);
    },
  };
}
