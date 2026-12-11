// Şekil 14.1 · Ana kart ve robot montajı, 3B. Birim: mm. x = robotun önü, y = sol, z = yukarı.
// Elektronik: Şekil 1.1 modeli (robot.js). Gövde: OpenSCAD modeli (govde-mesh.js), Şekil 13.1 ile aynı.
// Kablo demetleri H1–H6 hardware/wiring.md "Montaj (AŞAMA 14)" tablosuyla aynı numarayı taşır.
// Montaj sırası rehberdeki 14.3–14.7 adımlarıyla aynıdır.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, wire, group } from "./kit.js";
import { buildRobot } from "./robot.js";
import { govdeGeo } from "./govde-mesh.js";
import { INFO as PINFO } from "./parts.js";

const H = "Kablo demetleri (AŞAMA 14)";
// Gövde parça adları: parts.js (G1–G6) + AŞAMA 13 ekleri.
export const INFO = {
  ...PINFO,
  G1: { ...PINFO.G1, role: "Taban plakası (4 çeyrek, AŞAMA 13). Alt kattaki her parça buna vidalanır." },
  G2: { ...PINFO.G2, role: "Ara kat (4 çeyrek, AŞAMA 13). İki pertinaks kart bunun üstünde durur. Kablolar altı delikten geçer." },
  G3: { ...PINFO.G3, role: "Örümcek kabuğu ve dört ek şeridi (AŞAMA 13). En son takılır, dört dikmeyle ara kata vidalanır." },
  "G3-B": { name: "Örümcek bacakları (×8)", short: "Bacaklar", group: "Gövde", role: "Süs bacakları. Ön ikisi yan fırça kolunu temsil eder. Pimleri kabuğa yapışır." },
  G5: { ...PINFO.G5, role: "Toz haznesi. Taban açıklığına alttan girer, iki kelebek vidayla tutulur." },
  "G5-K": { name: "Hazne kapağı ve filtre cebi", short: "Hazne kapağı", group: "Gövde", role: "Hazneyi kapatır. Penceresinin altındaki cepte filtre (P32) durur." },
  "G5-H": { name: "Hava kanalı", short: "Hava kanalı", group: "Gövde", role: "Hazne kapağını fanın emiş ağzına bağlar." },
  G6: { ...PINFO.G6, role: "Tekerlek ve fırça motoru yatakları, kayışlarıyla (AŞAMA 13)." },
  "G7-S": { name: "Switch tutucuları (×2)", short: "Switch tutucuları", group: "Gövde", role: "Tampon switch'lerini tamponun arkasında tutar." },
  "G7-T": { name: "Mesafe sensörü tutucuları (×3)", short: "Sensör tutucuları", group: "Gövde", role: "Üç mesafe sensörünü kabuk pencerelerinin arkasında dik tutar." },
  G8: { name: "Yan fırça ara parçası", short: "Fırça ara parçası", group: "Gövde", role: "N20 milini yan fırça göbeğine bağlar (S8)." },
  H1: { name: "H1 · Pil kabloları (G01–G04, uzatılmış)", short: "H1 pil → BMS", group: H, role: "Pil yuvasının dört ucunu (B−, B1, B2, B+) güç kartındaki BMS'e taşır. Arka sağ delikten yukarı çıkar." },
  H2: { name: "H2 · Sol motor ve enkoder kabloları", short: "H2 sol motor", group: H, role: "Sol motorun iki güç ve enkoder kablolarını (K16–K17, E01, E03, E05) kontrol kartının altına taşır." },
  "H2-R": { name: "H2 · Sağ motor ve enkoder kabloları", short: "H2 sağ motor", group: H, role: "Sağ motorun kablolarını (K18–K19, E02, E04, E06) kontrol kartının altına taşır." },
  H3: { name: "H3 · Sol uçurum ve tampon kabloları", short: "H3 sol sensörler", group: H, role: "Sol TCRT5000 ve sol switch kablolarını (U01–U05) ön sol delikten kontrol kartının altına taşır." },
  "H3-R": { name: "H3 · Sağ uçurum ve tampon kabloları", short: "H3 sağ sensörler", group: H, role: "Sağ TCRT5000 ve sağ switch kablolarını ön sağ delikten kontrol kartının altına taşır." },
  H5: { name: "H5 · Fan kablosu (M17–M18)", short: "H5 fan", group: H, role: "Fanın iki kablosunu arka sağ delikten güç kartının altındaki fan kanalına taşır." },
  H6: { name: "H6 · Fırça motoru kablosu (M19–M20)", short: "H6 fırça", group: H, role: "Fırça motorunun iki kablosunu arka sol delikten güç kartının altındaki fırça kanalına taşır." },
};
export const GROUPS = [...new Set([...Object.values(PINFO).map((i) => i.group), "Gövde", H])];

const HARNESS = (codes, from, to, hole) => ({
  mode: "mod", difficulty: 2, time: "15 dk",
  why: "Kablo hazırdır (P28). Boyunu ölçer, keser, ekler ve yolunu bağlarla sabitlersin.",
  materials: ["P28 kablo (renkler wiring.md tablosunda)", "P29 makaron", "Kablo bağı (küçük)"],
  tools: ["Kablo soyucu", "Havya", "Yan keski"],
  steps: [`Kablo yolunu ${from} → ${hole} → ${to} olarak izle.`, "Kablo kısaysa AŞAMA 4.3 yöntemiyle ekle ve makaronla kapat.", "Kabloyu deliğe geçir. Ara kat 5 cm kalkabilecek kadar pay bırak.", "Kabloyu iki yerden kablo bağıyla toparla."],
  check: "Ara kat 5 cm kalkınca kablo gerilmez. Kablo hiçbir tekerleğe, fırçaya veya fana değmez.",
  joins: `${codes}. Uçları AŞAMA 6–12'de lehimlenen yerlerde kalır.`,
  source: { names: ["Silikon kablo 24–26 AWG", "Silikon kablo 18 AWG"], spec: "Renkli, esnek silikon kılıf.", search: ["silikon kablo 26 awg", "silikon kablo 18 awg"], where: ["Elektronik komponent mağazaları"] },
  safety: "Pil kablolarında çalışırken hücreleri yuvadan çıkar. Uçları birbirine değdirme.",
});
export const MAKE = {
  H1: { ...HARNESS("G01–G04", "pil yuvası", "BMS", "arka sağ delik"), connects: ["P09", "P11", "G2"],
    steps: ["Hücreleri yuvadan çıkar.", "AŞAMA 6'daki dört 12 cm kabloyu BMS tarafında, ortadan kes.", "Her kabloya aynı kesitte ve renkte 20 cm ek kablo koy (Adım 4.6 yöntemi). Toplam boy yaklaşık 30 cm olur.", "Her eki makaronla kapat ve süreklilik ölç.", "Kabloyu haznenin sağından arka sağ delikten yukarı geçir. Ara kat 5 cm kalkabilecek kadar pay bırak."],
    check: "Dört ekte de süreklilik var (bip). Hücreler takılınca BMS B+ ile B− arası 11,1–12,6 V. Ara kat 5 cm kalkınca kablo gerilmez.",
    joins: "G01–G04 uzatılır (H1-E1…E4). Uçlar AŞAMA 6'da lehimlenen yuva kulaklarında ve BMS pedlerinde kalır." },
  H2: { ...HARNESS("K16–K17, E01, E03, E05", "sol motor", "kontrol kartının altı", "orta sol delik"), connects: ["P03", "P02", "G2"] },
  "H2-R": { ...HARNESS("K18–K19, E02, E04, E06", "sağ motor", "kontrol kartının altı", "orta sağ delik"), connects: ["P03", "P02", "G2"] },
  H3: { ...HARNESS("U01–U05 (sol)", "sol TCRT5000 ve sol switch", "kontrol kartının altı", "ön sol delik"), connects: ["P07", "P08", "G2"] },
  "H3-R": { ...HARNESS("U01–U05 (sağ)", "sağ TCRT5000 ve sağ switch", "kontrol kartının altı", "ön sağ delik"), connects: ["P07", "P08", "G2"] },
  H5: { ...HARNESS("M17–M18", "fan", "güç kartının altı", "arka sağ delik"), connects: ["P17", "P25", "G2"] },
  H6: { ...HARNESS("M19–M20", "fırça motoru", "güç kartının altı", "arka sol delik"), connects: ["P18", "P25", "G2"] },
  P32: { joins: "Hazne kapağının penceresinin altındaki cebe sıkışır.", connects: ["G5-K"] },
  P18: { joins: "Fırça yatağının (G6) duvarları arasına oturur. Mili tabandaki delikten aşağı iner, ara parçaya (G8) girer.", connects: ["G6", "G8"] },
  G8: { joins: "D kesitli delik N20 miline geçer. Dış yüzüne yan fırça göbeği geçer.", connects: ["P18", "P19"] },
};

// Montaj adımı (rehber 14.3–14.7): 3 alt kat, 4 pil ve kablolar, 5 ara kat, 6 kartlar, 7 kabuk.
const STEP_BY_CODE = { P09: 4, P10: 4, H1: 4, H2: 4, "H2-R": 4, H3: 4, "H3-R": 4, H5: 4, H6: 4, G2: 5, "G7-T": 5, P06: 5, G3: 7, "G3-B": 7 };
const STEP_BY_LAYER = { A: 3, B: 3, BUMP: 3, C: 6, D: 7 };

export function buildMontaj(api) {
  const C = {
    alt: mat(0xd9d4c7, { rough: 0.6 }), ara: mat(0x8fb3c9, { rough: 0.55 }),
    kab: mat(0x2c2f33, { rough: 0.45 }), ser: mat(0x56606a, { rough: 0.5 }), bacak: mat(0x8a2a1d, { rough: 0.45 }), kol: mat(0xd0562c, { rough: 0.4 }),
    tampon: mat(0x4a4f57, { rough: 0.5 }), hazne: mat(0x9fc7c0, { rough: 0.35, opacity: 0.75 }), kanal: mat(0x6f8a86, { rough: 0.5 }),
    yatak: M.plastic(0x5c6068), tut: mat(0x9b6fd0, { rough: 0.5 }), motor: mat(0xb8bcc2, { metal: 0.7, rough: 0.35 }), gear: mat(0xc9a86a, { metal: 0.5, rough: 0.4 }),
    filtre: mat(0xece6d6, { rough: 0.9 }),
    red: mat(0xc0392b, { rough: 0.5 }), black: mat(0x24262a, { rough: 0.5 }), blue: mat(0x3a6fd8, { rough: 0.5 }), yel: mat(0xe0b030, { rough: 0.5 }),
    white: mat(0xe8e8e8, { rough: 0.5 }), orange: mat(0xe07a2a, { rough: 0.5 }), pink: mat(0xe07aa8, { rough: 0.5 }), brown: mat(0x8a5a33, { rough: 0.5 }), green: mat(0x7cc24a, { rough: 0.5 }),
  };
  const mesh = (ad, m) => { const o = new THREE.Mesh(govdeGeo(ad), m); o.castShadow = o.receiveShadow = true; return o; };

  // robot.js'i çağır: eski basit gövde parçalarını ve AŞAMA 14'te değişen parçaları atla.
  const skip = (code, o) =>
    ["G1", "G2", "G3", "G4", "G5", "G6", "P32", "P18", "P29"].includes(code) ||
    (code === "P23" && o.ex?.[2] === 50) || // fırça motorunun kondansatörü: aşağıda yeniden eklenir
    (code === "P28" && (o.layer === "B" || o.ex?.[2] === 30)) || // eski denge kablosu ve XT60 kablosu
    (code === "P27" && o.layer === "B");
  const add = (code, obj, o = {}) => {
    const step = STEP_BY_CODE[code] ?? STEP_BY_LAYER[o.layer] ?? 3;
    return api.add(code, obj, { ...o, step });
  };
  const robotApi = {
    ...api,
    add(code, obj, o = {}) {
      if (skip(code, o)) return new THREE.Group();
      // P06: alt levhası CAD tutucusuyla (G7-T) değişir.
      if (code === "P06") obj.remove(obj.children[0]);
      return add(code, obj, o);
    },
  };
  const model = buildRobot(robotApi);

  // ===== Gövde (CAD) =====
  add("G1", group(...[1, 2, 3, 4].map((k) => mesh(`taban-${k}`, C.alt))), { layer: "B" });
  add("G6", group(...["yatak-sol", "yatak-sag", "yatak-firca", "kayis-sol", "kayis-sag"].map((n) => mesh(n, C.yatak))), { layer: "B", ex: [0, 0, 0] });
  add("G7-S", group(mesh("switch-tutucu-sol", C.tut), mesh("switch-tutucu-sag", C.tut)), { layer: "B", ex: [0, 0, 22] });
  add("G4", group(mesh("tampon-sol", C.tampon), mesh("tampon-sag", C.tampon)), { layer: "BUMP" });
  add("G5", mesh("hazne", C.hazne), { layer: "B", ex: [0, 0, -50] });
  add("G5-K", mesh("hazne-kapak", C.hazne), { layer: "B", ex: [0, 0, 62] });
  add("P32", box(-21.4, -32.4, 38.6, 20.8, 64.8, 4.8, C.filtre, 0.6), { layer: "B", ex: [0, 0, 80] });
  add("G5-H", mesh("hava-kanali", C.kanal), { layer: "B", ex: [0, 0, 75] });
  add("G8", mesh("firca-ara-parca", C.yatak), { layer: "A", ex: [10, 25, -30] });
  {
    // P18 fırça motoru: dişli kutusu yatağın duvarları arasında, mil aşağıda.
    const [mx, my] = [103, 52];   // olculer.scad FIRCA_MIL
    add("P18", group(
      box(mx - 6, my - 5, 16.55, 12, 10, 9, C.gear, 0.8),
      cylZ(mx, my, 25.55, 5.8, 15, C.motor, 32),
      cylZ(mx, my, 40.55, 4.2, 1.55, M.pcbGreen, 24),
      cylZ(mx, my, 6.5, 1.5, 10.05, M.steel, 16),
    ), { layer: "B", ex: [0, 0, 60] });
    add("P23", boxC(mx + 1, my + 1.4, 42.1, 4, 1.5, 3.8, mat(0xd88b2a, { rough: 0.5 }), 0.6), { layer: "B", ex: [0, 0, 78] });
  }
  add("G2", group(...[1, 2, 3, 4].map((k) => mesh(`ara-kat-${k}`, C.ara))), { layer: "C" });
  add("G7-T", group(mesh("tof-tutucu-sag", C.tut), mesh("tof-tutucu-on", C.tut), mesh("tof-tutucu-sol", C.tut)), { layer: "C", ex: [0, 0, 6] });
  add("G3", group(...[1, 2, 3, 4].map((k) => mesh(`kabuk-${k}`, C.kab)), ...[1, 2, 3, 4].map((k) => mesh(`kabuk-serit-${k}`, C.ser))), { layer: "D" });
  add("G3-B", group(...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => mesh(`bacak-${k}`, k <= 2 ? C.kol : C.bacak))), { layer: "D", ex: [0, 0, 40] });

  // ===== Kablo demetleri =====
  // Bir demet: aynı yolu izleyen birkaç kablo. off: her kablonun yan kayması (x, y), r: yarıçap.
  const bundle = (pts, wires, seg = 96) => group(...wires.map(([dx, dy, r, m]) => wire(pts.map(([x, y, z]) => [x + dx, y + dy, z]), r, m, seg)));
  // H1 pil → BMS: yuvanın sağ ucundan, haznenin sağından, arka sağ delikten (−56, −62) yukarı.
  // Uç ara katın 6 mm üstünde biter: burada AŞAMA 6'daki 12 cm kabloya eklenir (AŞAMA 4.3, makaronlu).
  add("H1", bundle([[66, -40.3, 24], [58, -50, 18], [45, -55.5, 17.5], [0, -55.5, 17.5], [-42, -56, 17.5], [-52, -61, 26], [-53.5, -62, 40], [-53.5, -62, 71]],
    [[-2.4, 0, 0.9, C.black], [-0.8, 0, 0.5, C.blue], [0.8, 0, 0.5, C.yel], [2.4, 0, 0.9, C.red]]), { layer: "C", ex: [0, 0, 0] });
  // H2 motor + enkoder: motor pinlerinden orta deliğe (15, ±58), ara katın altından kontrol kartının altına.
  for (const s of [1, -1]) {
    add(s > 0 ? "H2" : "H2-R", bundle([[3.8, s * 75.3, 30.5], [5, s * 72, 36], [12, s * 62, 48], [15, s * 58, 60], [15, s * 58, 66], [20, s * 46, 68], [30, s * 30, 68.4], [40, s * 16, 69.8]],
      [[-1.3, 0, 0.6, C.red], [0, 0, 0.6, C.black], [1.3, 0, 0.6, C.white]]), { layer: "C", ex: [0, 0, 0] });
  }
  // H3 uçurum + tampon: taban deliğinden (52, ±86) ön deliğe (88, ±50), kartın ön kenarının altına.
  for (const s of [1, -1]) {
    add(s > 0 ? "H3" : "H3-R", group(
      bundle([[52, s * 86, 14.7], [51, s * 84, 24], [62, s * 70, 40], [82, s * 55, 52], [88, s * 50, 62], [88, s * 50, 66], [78, s * 42, 68], [66, s * 28, 68.4], [52, s * 22, 69.8]], [[-1.3, 0, 0.6, C.orange], [0, 0, 0.6, C.black], [1.3, 0, 0.6, C.pink]]),
      bundle([[72.5, s * 86.4, 24.7], [70, s * 80, 32], [63.5, s * 70.5, 40]], [[0, -0.8, 0.6, C.black], [0, 0.8, 0.6, C.brown]], 32),
    ), { layer: "C", ex: [0, 0, 0] });
  }
  // H5 fan: fanın kablo çıkışından arka sağ deliğe, güç kartının altına.
  add("H5", bundle([[-110, -60.4, 30], [-86, -60.6, 30], [-66, -61, 34], [-60.5, -62, 44], [-60.5, -62, 66], [-62, -50, 68], [-66, -32, 69.8]], [[0, -0.8, 0.6, C.red], [0, 0.8, 0.6, C.black]]), { layer: "C", ex: [0, 0, 0] });
  // H6 fırça: motorun üstünden arka sol deliğe (−56, 62), güç kartının altına.
  add("H6", bundle([[99.5, 52, 42.7], [92, 58, 47], [70, 68, 50], [40, 71, 50], [0, 68, 50], [-40, 64, 51], [-56, 62, 56], [-56, 62, 66], [-60, 50, 68], [-62, 32, 69.8]], [[0, -0.8, 0.6, C.red], [0, 0.8, 0.6, C.black]]), { layer: "C", ex: [0, 0, 0] });

  return model;
}
