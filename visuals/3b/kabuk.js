// Şekil 17.1 · Örümcek kabuğu ve bacaklar, 3B. Birim: mm. x = robotun önü, y = sol, z = yukarı.
// Geometri OpenSCAD modelinden gelir (hardware/cad → govde-mesh.js). 3B görsel = baskı dosyası.
// Sahne: AŞAMA 14'te birleşen gövde (kabuksuz) dört destek bloğunun üstünde durur. Kabuk, şeritler, bacaklar ve vidalar ayrı parçadır.
// Saydam koniler mesafe sensörlerinin görüş alanıdır (25°). Kabuk takılıyken koniler pencereden çıkar.
// Montaj sırası rehberdeki 17.1–17.4 adımlarıyla aynıdır.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, group } from "./kit.js";
import { govdeGeo } from "./govde-mesh.js";
import { LIFT, MAKE as GMAKE } from "./govde.js";

const H = "Kabuk ve bacaklar", R = "Robot (AŞAMA 14)", D = "Hazır parça ve destek";

export const INFO = {
  DESTEK: { name: "Çalışma desteği (4 blok)", short: "Destek blokları", group: D, role: "Robotu masadan 55 mm kaldırır. Kabuk vidaları alttan sıkılır.", like: "Araba kaldırma sehpası.", without: "Ara katın altına tornavida giremez." },
  GOVDE: { name: "Monte gövde (kabuksuz)", short: "Monte gövde", group: R, role: "AŞAMA 14'te birleşen robot: taban, tampon, aralık parçaları, ara kat ve sensör tutucuları. Kabuk bunun üstüne oturur.", detail: "Kartlar, pil ve kablolar bu şekilde çizilmedi. Onlar Şekil 14.1'dedir." },
  P06: { name: "VL53L0X mesafe sensörü (×3)", short: "Mesafe sensörleri", group: R, role: "Önü, solu ve sağı ölçer. Saydam koni sensörün görüş alanıdır (25°). Kabuk pencereleri koniyi kesmez.", like: "El feneri ışığı: koni içinde ne varsa sensör onu görür." },
  "G3-S": { name: "Kabuk ek şeritleri (×4)", short: "Ek şeritleri", group: H, role: "Kabuk çeyreklerini içten birleştirir. Her şerit bir dikişin altına yapışır." },
  "G3-1": { name: "Kabuk · sol-ön çeyrek", short: "Kabuk 1", group: H, role: "Örümcek kabuğunun dörtte biri. Gözler, ön ve sol sensör pencereleri buradadır." },
  "G3-2": { name: "Kabuk · sol-arka çeyrek", short: "Kabuk 2", group: H, role: "Örümcek kabuğunun dörtte biri. Şarj soketi deliği buradadır." },
  "G3-3": { name: "Kabuk · sağ-arka çeyrek", short: "Kabuk 3", group: H, role: "Örümcek kabuğunun dörtte biri. Anahtar penceresi buradadır." },
  "G3-4": { name: "Kabuk · sağ-ön çeyrek", short: "Kabuk 4", group: H, role: "Örümcek kabuğunun dörtte biri. Sağ sensör penceresi buradadır." },
  "G3-B": { name: "Örümcek bacakları (×6)", short: "Bacaklar", group: H, role: "Süs bacaklarıdır. Pimleri kabuktaki deliklere yapışır. Robot tekerlekle gider; bacak yürümez (B1)." },
  "G3-K": { name: "Ön bacaklar: fırça kolları (×2)", short: "Fırça kolları", group: H, role: "Ön iki bacak biraz kalındır ve yan fırça kolunu temsil eder (B1). ±27° açıdadır; sensör konilerine girmez." },
  VIDA: { name: "M3 × 8 vida (×4, P30)", short: "Kabuk vidaları", group: D, role: "Kabuğun dört dikmesini ara kata alttan bağlar. Kabuk sökülebilir kalır." },
};
export const GROUPS = [H, R, D];

const BASKI = "3B baskı hizmeti veren atölyeler", HIRD = "Hırdavat";
const ceyrek = (n) => ({
  ...GMAKE[`G3-${n}`],
  mode: "diy", difficulty: 2, time: "3 saat baskı + 20 dk", why: "Kubbe 280 mm çaplıdır. 220 × 220 mm tablaya sığması için dört çeyrek basılır.",
  materials: ["PLA filament (yaklaşık 50 g)", "Ağaç destek (dilimleyici ayarı)", "400 ve 800 numara zımpara"],
  tools: ["3B yazıcı veya baskı hizmeti", "Yan keski", "Zımpara bloğu"],
  steps: [`hardware/stl/kabuk-${n}.stl dosyasını kenarı tablaya bakacak şekilde bas (%15 dolgu, 3 duvar).`, "Ağaç desteği pense ile kopar.", "Dikiş yüzlerini 400 numara zımparayla düzle.", "Komşu çeyrekle masada dene: kenarlar aynı hizada olmalı."],
  check: "Dört çeyrek masada birleşince kenar halkası düz bir daire olur. Dikişte 0,5 mm'den büyük basamak yoktur.",
  joins: "Dikişler içten ek şeridiyle (G3-S) yapışır. Dikmeler ara kata alttan M3 vidayla bağlanır.",
  connects: ["G3-S", "VIDA", "G3-B"],
  source: { names: ["PLA filament 1,75 mm"], spec: "Siyah veya koyu gri PLA, 1,75 mm", search: ["PLA filament 1.75 siyah"], where: [BASKI, "3B yazıcı malzemecileri"] },
  safety: "Yazıcı memesi yaklaşık 210–230 °C olur. Baskı sürerken memeye dokunma.",
});
export const MAKE = {
  DESTEK: GMAKE.DESTEK && { ...GMAKE.DESTEK, connects: ["GOVDE"], joins: "Taban plakası blokların üstüne konur. Vidalanmaz.", steps: ["Dört bloğu 20 cm aralıkla kare yap.", "Yüksekliklerini cetvelle karşılaştır.", "Robotu tekerlekleri bloklara değmeyecek şekilde koy."] },
  GOVDE: { mode: "diy", difficulty: 3, time: "AŞAMA 13–14", why: "AŞAMA 13'te bastığın ve AŞAMA 14'te birleştirdiğin gövdedir.", materials: ["AŞAMA 13 gövde parçaları", "AŞAMA 14 kartlar ve kablolar"], tools: ["Tornavida seti"], steps: ["AŞAMA 14 montaj testinin altı satırda GECTI yazdığını kontrol et.", "Ara katın üstündeki kabloları kartların yanına bağla.", "Dört dikme deliğinin (45°, 135°, 225°, 315°) boş olduğunu kontrol et."], check: "Ara katın üstünde 20 mm'den yüksek parça yoktur. Dört vida deliği açıktır.", joins: "Kabuk dikmeleri ara katın üst yüzüne oturur.", connects: ["DESTEK", "VIDA", "P06"] },
  P06: { joins: "Sensör kartı ara kattaki tutucuya (G7-T) köpük bantla yapışır. Göz kabuk penceresine bakar.", connects: ["GOVDE", "G3-1", "G3-4"] },
  "G3-S": { ...GMAKE["G3-S"], mode: "diy", difficulty: 2, time: "1 saat baskı + 24 saat kuruma", materials: ["PLA filament (yaklaşık 8 g)", "İki bileşenli epoksi (5 dakikalık)"], tools: ["3B yazıcı veya baskı hizmeti", "Tahta çubuk (epoksi karıştırma)", "Mandal veya bant (tutturma)"], source: { names: ["PLA filament 1,75 mm", "İki bileşenli epoksi yapıştırıcı"], spec: "5 dakikada donan epoksi", search: ["iki bileşenli epoksi 5 dakika"], where: [BASKI, HIRD] }, safety: "Epoksiyi havalandırılan yerde ve eldivenle kullan. Cilde değerse sabunla yıka." },
  "G3-1": ceyrek(1), "G3-2": ceyrek(2), "G3-3": ceyrek(3), "G3-4": ceyrek(4),
  "G3-B": { ...GMAKE["G3-B"], mode: "diy", difficulty: 1, time: "1 saat baskı + 15 dk", tools: ["3B yazıcı veya baskı hizmeti", "Zımpara", "Cımbız"], connects: ["G3-1", "G3-2", "G3-3", "G3-4"], source: { names: ["PLA filament 1,75 mm"], spec: "Kırmızı veya kahverengi PLA", search: ["PLA filament 1.75 kırmızı"], where: [BASKI] } },
  "G3-K": { ...GMAKE["G3-K"], mode: "diy", difficulty: 1, time: "20 dk baskı + 10 dk", tools: ["3B yazıcı veya baskı hizmeti", "İnce fırça"], connects: ["G3-1", "G3-4"], source: { names: ["PLA filament 1,75 mm"], spec: "Turuncu PLA veya akrilik boya", search: ["PLA filament 1.75 turuncu"], where: [BASKI] } },
  VIDA: { mode: "buy", difficulty: 1, time: "5 dk", why: "Standart bağlantı elemanıdır.", joins: "Ara katın altından deliğe girer ve dikmenin 2,6 mm kılavuz deliğine kendi yolunu açar.", connects: ["GOVDE", "G3-1", "G3-2", "G3-3", "G3-4"], source: { names: ["M3 × 8 yıldız başlı vida"], spec: "M3, 8 mm boy", search: ["M3x8 vida", "M3 8mm yıldız vida"], where: [HIRD, "Elektronik komponent mağazaları"] }, safety: "Vidayı fazla sıkma. PLA dikme çatlar." },
};

export function buildKabuk(api) {
  const C = {
    alt: mat(0xd9d4c7, { rough: 0.6 }), ara: mat(0x8fb3c9, { rough: 0.55 }), tampon: mat(0x4a4f57, { rough: 0.5 }), tut: mat(0x9b6fd0, { rough: 0.5 }),
    kab: mat(0x2c2f33, { rough: 0.45 }), kab2: mat(0x3a3e44, { rough: 0.45 }), bacak: mat(0x8a2a1d, { rough: 0.45 }), kol: mat(0xd0562c, { rough: 0.4 }),
    ser: mat(0x56606a, { rough: 0.5 }), destek: mat(api.theme === "dark" ? 0x6b5a45 : 0x8b7355, { rough: 0.8 }),
    koni: Object.assign(mat(0x5fb3d9, { rough: 0.9, opacity: 0.14 }), { depthWrite: false, side: THREE.DoubleSide }),
    pencere: mat(0x101418, { rough: 0.2 }),
  };
  const mesh = (ad, m) => { const o = new THREE.Mesh(govdeGeo(ad), m); o.castShadow = o.receiveShadow = true; o.position.z = LIFT; return o; };
  const up = (o) => { o.position.z += LIFT; return o; };
  const add = (code, obj, o) => api.add(code, obj, o);
  const rad = (k, d, z) => { const a = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k - 1]; return [a[0] * d, a[1] * d, z]; };
  const DT = 65;   // ara katın üst yüzü (olculer.scad ARA_UST)

  add("DESTEK", group(...[[90, 0], [0, 90], [-90, 0], [0, -90]].map(([x, y]) => box(x - 20, y - 20, 0, 40, 40, LIFT + 10 - 0.1, C.destek, 2))), { ex: [0, 0, 0], step: 1 });
  add("GOVDE", group(
    ...[1, 2, 3, 4].map((k) => mesh(`taban-${k}`, C.alt)),
    mesh("tampon-sol", C.tampon), mesh("tampon-sag", C.tampon),
    ...[[40, 62], [40, -62], [-75, 70], [-75, -70]].map(([x, y]) => up(cylZ(x, y, 14, 2.8, 48, M.brass, 6))),
    ...[1, 2, 3, 4].map((k) => mesh(`ara-kat-${k}`, C.ara)),
    mesh("tof-tutucu-sag", C.tut), mesh("tof-tutucu-on", C.tut), mesh("tof-tutucu-sol", C.tut),
  ), { ex: [0, 0, 0], step: 1 });

  // P06: kart tutucunun duvarına yapışık. Koni: göz camından dışarı, 25° görüş alanı. Çizim 150 mm; sensör 1,2 m görür.
  const sens = new THREE.Group();
  for (const a of [-40, 0, 40]) {
    const g = new THREE.Group();
    const r = (a * Math.PI) / 180;
    g.position.set(117 * Math.cos(r), 117 * Math.sin(r), LIFT);
    g.rotation.z = r;
    g.add(boxC(3.5, 0, DT + 2, 1.6, 13, 10, M.pcbPurple, 0.3));
    g.add(boxC(4.9, 0, DT + 5, 1.2, 4.6, 2.4, M.chip));
    g.add(boxC(5.55, -1, DT + 5.7, 0.1, 1, 1, C.pencere));
    g.add(boxC(5.55, 1, DT + 5.7, 0.1, 1, 1, C.pencere));
    const L = 150, cone = new THREE.Mesh(new THREE.ConeGeometry(L * Math.tan((12.5 * Math.PI) / 180), L, 40, 1, true), C.koni);
    cone.rotation.z = Math.PI / 2;               // koni ekseni +x (dışarı); tepe gözde
    cone.position.set(5.6 + L / 2, 0, DT + 6.2);
    cone.userData.noCollide = true;
    cone.castShadow = cone.receiveShadow = false;
    g.add(cone);
    sens.add(g);
  }
  add("P06", sens, { ex: [0, 0, 0], step: 1 });

  // 17.1 kabuk: şeritler ve çeyrekler
  add("G3-S", group(...[1, 2, 3, 4].map((k) => mesh(`kabuk-serit-${k}`, C.ser))), { ex: [0, 0, 60], stage: 1, step: 2 });
  for (const k of [1, 2, 3, 4]) add(`G3-${k}`, mesh(`kabuk-${k}`, k % 2 ? C.kab : C.kab2), { ex: rad(k, 28, 95), stage: 1, step: 2 });
  // 17.3 bacaklar
  add("G3-B", group(...[3, 4, 5, 6, 7, 8].map((k) => mesh(`bacak-${k}`, C.bacak))), { ex: [0, 0, 135], stage: 0, step: 3 });
  add("G3-K", group(mesh("bacak-1", C.kol), mesh("bacak-2", C.kol)), { ex: [0, 0, 135], stage: 0, step: 3 });
  // 17.4 vidalar: ara katın altından dikmeye. Baş ara katın alt yüzüne değer (ARA_Z = 62).
  const vida = [0, 1, 2, 3].map((k) => {
    const r = ((45 + k * 90) * Math.PI) / 180, x = 110 * Math.cos(r), y = 110 * Math.sin(r);
    return group(up(cylZ(x, y, 62 - 2.4, 2.75, 2.4, M.steel, 20)), up(cylZ(x, y, 62, 1.4, 8, M.steel, 12)));
  });
  add("VIDA", group(...vida), { ex: [0, 0, -22], stage: 2, step: 4 });
}
