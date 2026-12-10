// Kontrol kartı tezgâhı, 3B. Birim: mm. Model ekseni: x ve y masa düzleminde, z yukarı. Masa üstü z = 0.
// Bu model aşama aşama büyür (lego gibi): AŞAMA 7 ESP32, TB6612 ve iki motoru kurar.
// Sonraki aşamalar (8–12) aynı karta yeni parçalar ekler. Hangi aşamanın gösterileceğini opts.stage seçer.
//
// Yerleşim (kart yerel koordinatı, kart x 0..92, y 0..70):
//   ESP32 dişi soketleri: A sırası y 22,3 (5V ucu x 4,6), B sırası y 47,7. Pin aralığı 2,54 mm. USB ucu x = 0 tarafı.
//   TB6612: kontrol sırası y 46,4, güç sırası y 63,6, pinler x 62,6 + i × 2,54.
//   Kartın altında yalıtımlı ince kablolar (24–26 AWG) pin uçlarını birleştirir. Kablolar kesişirse farklı derinlikten geçer.
// Pin sırası DOĞRULANMADI: kart üreticisine göre değişir. Rehber kartın üstündeki yazıya uymayı söyler.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, cylAlong, rod, label, perfTexture, headerRow, group, wire } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";

// ---------- Ölçüler ----------
export const BRD = { x: 0, y: 0, w: 92, d: 70 };
export const BZ = 10, BT = 11.6, TAIL = 7; // kart altı, kart üstü, pin ucu (alt yüz)
const P = 2.54;
const A_Y = 22.3, B_Y = 47.7, X0 = 4.6;
const SOCK_H = 8.5, EZ = BT + SOCK_H, ET = EZ + 1.6;
// ESP32 38 pin: USB ucundan başlayarak sıra (DOĞRULANMADI).
const ROW_A = ["5V", "CMD", "D3", "D2", "13", "GND", "12", "14", "27", "26", "25", "33", "32", "35", "34", "VN", "VP", "EN", "3V3"];
const ROW_B = ["CLK", "D0", "D1", "15", "2", "0", "4", "16", "17", "5", "18", "19", "GND", "21", "RX", "TX", "22", "23", "GND2"];
export const ESP = (name) => {
  let i = ROW_A.indexOf(name);
  if (i >= 0) return [X0 + i * P, A_Y];
  i = ROW_B.indexOf(name);
  if (i >= 0) return [X0 + i * P, B_Y];
  throw new Error("ESP pin yok: " + name);
};
const TB_X = 62.6, TB_C = 46.4, TB_P = 63.6;
const TB_CTRL = ["PWMA", "AIN2", "AIN1", "STBY", "BIN1", "BIN2", "PWMB", "GNDc"];
const TB_PWR = ["VM", "VCC", "GND", "AO1", "AO2", "BO2", "BO1", "GNDp"];
export const TB = (name) => {
  let i = TB_CTRL.indexOf(name);
  if (i >= 0) return [TB_X + i * P, TB_C];
  i = TB_PWR.indexOf(name);
  if (i >= 0) return [TB_X + i * P, TB_P];
  throw new Error("TB pin yok: " + name);
};
const HOLE_Y = 68.6; // dış kabloların girdiği delik sırası (TB güç sırasının arkasında)
const CAP = { x: 55, y: 61, r: 5, h: 12, legP: [56.27, 61], legM: [53.73, 61] };
const HDR5 = [[4.6, 12], [7.14, 12]]; // 5V girişi: 2 pinli erkek header (5V, GND)

// Motor test standı: iki motor sırt sırta, tekerlekler havada.
const ST = { x: 110, y: 84, w: 40, d: 62, h: 32 };
const MX = 130, MZ = ST.h + 6; // motor ekseni
const WR = 21.5; // tekerlek yarıçapı (P04 ~43 mm)
const MOT = { L: { s: 1, back: 120 }, R: { s: -1, back: 110 } }; // back: enkoder ucunun y değeri
const motorY = (k, d) => MOT[k].back + MOT[k].s * d; // enkoder ucundan d mm ileride
const WHEEL_Y = { L: motorY("L", 35), R: motorY("R", 35) };

// Güç kartı (AŞAMA 6) burada basit bir blok olarak durur.
const PWR = { x: -78, y: 6, w: 62, d: 58, h: 14 };

// ---------- Adımlar ----------
export const STEPS7 = [
  { n: 1, name: "7.1 Motor kabloları", text: "Her motorun iki ucuna 20 cm kablo lehimle. İki uç arasına 100 nF kondansatör lehimle. Lehim noktası 1." },
  { n: 2, name: "7.2 Soket ve TB6612", text: "ESP32 dişi soketlerini ve TB6612 kartını pertinaksa lehimle. 5V giriş header'ını lehimle. Lehim noktası 2." },
  { n: 3, name: "7.3 Alt yüz kabloları", text: "Kartın altında: GPIO27→PWMA, 26→AIN2, 25→AIN1, 14→BIN1, 13→BIN2, 23→PWMB. 3V3→STBY ve VCC. GND→GND. Lehim noktası 3." },
  { n: 4, name: "7.4 Güç ve motorlar", text: "VBAT→VM, GND→GND, 470 µF VM ile GND arasına. Sol motor AO1/AO2, sağ motor BO1/BO2. Buck 5 V fişleri 5V header'ına. Lehim noktası 4." },
  { n: 5, name: "7.5 Test", text: "ESP32'yi tak. Programı yükle. USB'yi çıkar. Anahtarı aç. BOOT'a bas: ileri, geri, sol, sağ, dur." },
];

const G1 = "Kontrol kartı", G2 = "Motorlar", G3 = "Kablolar ve lehim", G4 = "Tezgâh";
export const GROUPS7 = [G1, G2, G3, G4];
export const INFO7 = {
  P01: { name: "ESP32 DevKit V1 (38 pin)", short: "ESP32", group: G1, role: "Robotun beyni. Programı çalıştırır, motor sürücüye yön ve hız sinyali gönderir.", like: "Bir orkestranın şefi: kendisi çalmaz, herkese ne zaman ne yapacağını söyler.", without: "Hiçbir motor hareket etmez. Kart sadece bekler.", detail: "Dişi soketlere takılır, lehimlenmez. Bozulursa çıkarıp yenisini takarsın. BOOT düğmesi motor testini başlatır (GPIO0)." },
  P26: { name: "Dişi pin soketi ×2 sıra (19 pin)", short: "ESP32 soketi", group: G1, role: "ESP32'yi karta lehimsiz bağlar. Bütün ESP32 bağlantıları bu soketlerin alt uçlarından yapılır.", like: "Ampul duyu: ampul takılır ve çıkarılır.", without: "ESP32'yi karta doğrudan lehimlersin. Değiştirmek çok zor olur.", detail: "Soketleri lehimlerken ESP32'yi soketlere takılı tut. Böylece iki sıranın arası tam karta uyar." },
  P02: { name: "TB6612FNG motor sürücü kartı", short: "TB6612", group: G1, role: "ESP32'nin zayıf sinyalini motorun ihtiyacı olan güçlü akıma çevirir. Her motorun yönünü ve hızını ayarlar.", like: "Bir musluk: ESP32 kolu çevirir, su (akım) pilden gelir.", without: "ESP32 motoru süremez. Doğrudan bağlarsan ESP32 bozulur.", detail: "Kontrol sırası: PWMA, AIN2, AIN1, STBY, BIN1, BIN2, PWMB, GND. Güç sırası: VM, VCC, GND, AO1, AO2, BO2, BO1, GND. Kartının yazısına uy (DOĞRULANMADI)." },
  P24: { name: "470 µF 25 V elektrolitik kondansatör", short: "470 µF", group: G1, role: "Motor kalkışında VBAT hattındaki ani düşüşü doldurur.", like: "Bir su deposu: ani ihtiyaçta suyu hemen verir.", without: "Motor kalkınca voltaj düşer. ESP32 yeniden başlayabilir.", detail: "Kutuplu parçadır. Gövdedeki şeritli (−) bacak GND'ye gider. Ters takılırsa ısınır ve patlayabilir." },
  P27: { name: "5V giriş header'ı (2 pin)", short: "5V header", group: G1, role: "Güç kartındaki buck çıkışının Dupont fişleri buraya takılır: 5V ve GND.", like: "Bir priz: fiş takılır, çıkarılır.", without: "ESP32 pil ile çalışmaz, sadece USB ile çalışır.", detail: "Sol pin 5V, sağ pin GND. Kırmızı fiş 5V'a, siyah fiş GND'ye." },
  P25: { name: "Pertinaks kontrol kartı (7×9 cm)", short: "Pertinaks", group: G1, role: "ESP32, TB6612 ve sonraki aşamaların parçaları bu kartın üstünde durur.", like: "Lego taban plakası.", without: "Parçalar havada kalır, kablolar kopar.", detail: "AŞAMA 14'te bu kart gövdeye vidalanır. Yerleşimi o yüzden şimdi doğru yap." },
  P30: { name: "M3 aralık parçası ×4", short: "Aralık parçası", group: G1, role: "Kartı masadan 10 mm yukarıda tutar. Alt yüzdeki kablolar ezilmez.", like: "Masanın ayakları.", without: "Alt yüzdeki lehimler masaya değer. Metal masada kısa devre olur." },
  P03: { name: "N20 enkoderli motor ×2 (12 V, ~200 rpm)", short: "Tekerlek motoru", group: G2, role: "Tekerleği döndürür. Arka uçtaki enkoder kartı dönüşü sayar (AŞAMA 8).", like: "Oyuncak arabanın motoru, ama dişli kutusu ile güçlü.", without: "Robot hareket edemez.", detail: "Motor uçları enkoder kartının üstündeki M1 ve M2 pedleridir (DOĞRULANMADI). Bu aşamada enkoder pinlerine dokunma." },
  P04: { name: "Tekerlek ×2 (~43 mm)", short: "Tekerlek", group: G2, role: "Motorun dönüşünü zemine aktarır. Testte havada döner.", like: "Bisiklet tekerleği.", without: "Motor döner ama robot ilerlemez." },
  P23: { name: "100 nF seramik kondansatör (motor ucunda)", short: "100 nF", group: G2, role: "Motorun fırçalarından çıkan elektrik gürültüsünü yutar.", like: "Bir susturucu.", without: "Gürültü ESP32'ye ulaşır. Kart takılabilir veya Wi-Fi bozulur.", detail: "Kutupsuzdur: yönü önemli değil. Bacaklarını kısa kes." },
  STAND: { name: "Test standı (kitap veya karton kutu)", short: "Test standı", group: G4, role: "Motorları tutar. Tekerlekler havada döner, robot masadan kaçmaz.", like: "Bisiklet tamircisinin askısı.", without: "Tekerlek masaya değer, motor masayı sürükler.", detail: "Yaklaşık 3 cm yükseklik yeterlidir. Kâğıt bantla (maskeleme bandı) motorları sabitle." },
  BANT: { name: "Kâğıt bant (maskeleme bandı)", short: "Kâğıt bant", group: G4, role: "Motorları standa geçici tutar.", like: "Not kâğıdı yapıştırıcısı: kolay söker, iz bırakmaz.", without: "Motor dönerken standdan kayar." },
  OK: { name: "ÖN ok işareti", short: "ÖN oku", group: G4, role: "Robotun ön yönünü gösterir. \"İleri\" bu yöndür.", like: "Haritadaki kuzey oku.", without: "Tekerleğin doğru yöne döndüğünü anlayamazsın.", detail: "Tekerleğin üst yüzü ÖN okuna doğru gidiyorsa motor ileri dönüyor." },
  GUC: { name: "Güç kartı (AŞAMA 6)", short: "Güç kartı", group: G4, role: "VBAT (9–12,6 V) ve 5,0 V verir. Bu aşamada sadece kabloları bağlanır.", like: "Evin elektrik panosu.", without: "Motorlar ve ESP32 pil ile çalışmaz.", detail: "Anahtar kapalıyken kablo bağla (KD-03)." },
  "P28-1": { name: "Motor kabloları (Adım 7.1)", short: "Motor kabloları", group: G3, role: "Her motordan iki kablo: kırmızı M1, siyah M2. Uç 20 cm.", like: "Uzatma kablosu.", without: "Motor sürücüden güç alamaz." },
  "P28-3": { name: "Alt yüz sinyal kabloları (Adım 7.3)", short: "Alt yüz kabloları", group: G3, role: "ESP32 soket pinlerini TB6612 pinlerine bağlar. Kartın altındadır.", like: "Evin duvar içindeki kablolar.", without: "ESP32'nin komutu sürücüye ulaşmaz.", detail: "Renkler: sarı PWM, mavi ve yeşil yön, turuncu 3V3, siyah GND. Kesişen kablo diğerinin altından geçer." },
  "P28-4": { name: "Güç kabloları (Adım 7.4)", short: "Güç kabloları", group: G3, role: "VBAT ve GND güç kartından TB6612'ye. Buck 5 V Dupont fişleri 5V header'ına.", like: "Ana su borusu.", without: "Motorlar güç alamaz. ESP32 pil ile çalışmaz." },
  "LEHIM-1": { name: "Lehim noktaları 1 (Adım 7.1)", short: "Lehim 1", group: G3, role: "Motor uçları ve 100 nF kondansatör: motor başına 2 nokta." },
  "LEHIM-2": { name: "Lehim noktaları 2 (Adım 7.2)", short: "Lehim 2", group: G3, role: "38 soket pini, 16 TB6612 pini, 2 header pini." },
  "LEHIM-3": { name: "Lehim noktaları 3 (Adım 7.3)", short: "Lehim 3", group: G3, role: "Alt yüz kablolarının iki ucu." },
  "LEHIM-4": { name: "Lehim noktaları 4 (Adım 7.4)", short: "Lehim 4", group: G3, role: "VBAT, GND, kondansatör bacakları ve dört motor kablosu." },
  MAT: { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: G4, color: "#b9b4aa", role: "Çalışma yüzeyi (Adım 3.1)." },
};

const OX = -40, OY = -60, OZ = 2;

// Kartın alt yüzündeki kablolar: [kaynak, hedef, renk, adım]. Kaynak ve hedef [x, y].
const UNDER7 = [
  [ESP("27"), TB("PWMA"), "yellow"],
  [ESP("26"), TB("AIN2"), "blue"],
  [ESP("25"), TB("AIN1"), "green"],
  [ESP("14"), TB("BIN1"), "green"],
  [ESP("13"), TB("BIN2"), "blue"],
  [ESP("23"), TB("PWMB"), "yellow"],
  [ESP("3V3"), TB("STBY"), "orange"],
  [TB("STBY"), TB("VCC"), "orange"],
  [ESP("GND2"), TB("GNDc"), "black"],
  [HDR5[0], ESP("5V"), "red"],
  [HDR5[1], ESP("GND"), "black"],
  [CAP.legP, TB("VM"), "tin"],
  [CAP.legM, TB("GND"), "tin"],
  [[TB("VM")[0], HOLE_Y], TB("VM"), "tin"],
  [[TB("GND")[0], HOLE_Y], TB("GND"), "tin"],
  ...["AO1", "AO2", "BO2", "BO1"].map((p) => [[TB(p)[0], HOLE_Y], TB(p), "tin"]),
];

// İki düzlem doğrusu kesişiyor mu (uçlar hariç)?
function crosses(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  if (same(a, c) || same(a, d) || same(b, c) || same(b, d)) return false;
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
// Her kabloya bir derinlik seviyesi ver: kesişen iki kablo aynı seviyede olmaz.
function levels(list) {
  const lv = [];
  list.forEach(([a, b], i) => {
    const used = new Set();
    for (let j = 0; j < i; j++) if (crosses(a, b, list[j][0], list[j][1])) used.add(lv[j]);
    let k = 0;
    while (used.has(k)) k++;
    lv.push(k);
  });
  return lv;
}

export function buildBench(api, opts = {}) {
  const dark = api.theme === "dark";
  const on = (obj) => { const g = group(obj); g.position.set(OX, OY, OZ); return g; };
  const steps = STEPS7;
  const byStep = {};
  const add = (code, obj, o = {}) => {
    const g = api.add(code, on(obj), o);
    if (o.step) (byStep[o.step] ||= []).push(g);
    return g;
  };
  const C = {
    perf: mat(0xffffff, { rough: 0.7, map: perfTexture(BRD.w, BRD.d) }),
    red: mat(0xc62828, { rough: 0.55 }),
    black: mat(0x26292e, { rough: 0.6 }),
    yellow: mat(0xe0b020, { rough: 0.55 }),
    blue: mat(0x2f6fd6, { rough: 0.55 }),
    green: mat(0x2e9a4e, { rough: 0.55 }),
    orange: mat(0xe07a20, { rough: 0.55 }),
    tin: M.solder,
    gear: M.plastic(0xd8d4c8),
    wheel: M.rubber,
    rim: M.plastic(0xe8e6e0),
    stand: M.matte(0xb08a5a),
    tape: mat(0xe9dfb8, { rough: 0.9 }),
    capBlack: mat(0x1d2a4a, { rough: 0.4 }),
    ceramic: mat(0xd88b2a, { rough: 0.5 }),
    badge: mat(0x1b1d20, { rough: 0.5 }),
    dupont: M.black,
    pwr: M.plastic(0x4a4f57),
  };

  // ---------- Masa ----------
  api.add("MAT", box(-140, -125, 0, 300, 250, 2, mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 6), { shadow: false });

  // ---------- Pertinaks ve aralık parçaları ----------
  add("P25", group(box(BRD.x, BRD.y, BZ, BRD.w, BRD.d, BT - BZ, C.perf, 0.5)), { ex: [0, 0, 0], stage: 4, glass: true });
  {
    const sp = group();
    for (const [x, y] of [[3.5, 3.5], [88.5, 3.5], [3.5, 66.5], [88.5, 66.5]]) {
      sp.add(cylZ(x, y, 0, 2.2, BZ, M.brass, 6));
      sp.add(cylZ(x, y, BT, 2.6, 1, M.steel, 16));
    }
    add("P30", sp, { ex: [0, 0, 0], stage: 3 });
  }

  // ---------- ESP32 soketleri (P26) ----------
  const tails = group(); // pinlerin alt yüzdeki uçları (lehimle birlikte)
  {
    const s = group(headerRow(X0, A_Y, BT, 19, { female: true, body: SOCK_H }), headerRow(X0, B_Y, BT, 19, { female: true, body: SOCK_H }));
    for (let i = 0; i < 19; i++) for (const y of [A_Y, B_Y]) s.add(boxC(X0 + i * P, y, TAIL, 0.64, 0.64, BZ - TAIL, M.gold));
    add("P26", s, { ex: [0, 0, 30], stage: 4, step: 2 });
  }
  // ---------- ESP32 (P01) ----------
  let led;
  {
    const xc = X0 + 9 * P; // soket ortası
    const esp = group(
      box(xc - 25.4 - 2.6, A_Y - 1.7, EZ, 52, 28.8, 1.6, M.pcbBlack, 0.6),
      box(xc + 5, B_Y - 21.7, ET, 19, 18, 0.8, M.pcbBlue),
      box(xc + 6, B_Y - 21.2, ET + 0.8, 13.5, 17, 2.4, M.metal, 0.4),
      label("ESP32", [xc + 12.75, (A_Y + B_Y) / 2, ET + 3.22], 12, 6, { color: "#5b6068", size: 0.5, rotZ: 90 }),
      box(xc - 29.5, (A_Y + B_Y) / 2 - 4, ET, 6, 8, 2.8, M.metal, 0.3),
      ...[A_Y + 2.7, B_Y - 2.7].flatMap((y) => [boxC(xc - 21, y, ET, 4.4, 3.2, 1.6, M.steel, 0.3), cylZ(xc - 21, y, ET + 1.6, 0.9, 0.6, M.black, 12)]),
      label("EN", [xc - 21, A_Y + 5.1, ET + 0.01], 4, 2, { color: "#e8e8e8", size: 0.8 }),
      label("BOOT", [xc - 21, B_Y - 5.1, ET + 0.01], 6, 2, { color: "#e8e8e8", size: 0.8 }),
      box(xc - 14, (A_Y + B_Y) / 2 - 4, ET, 5, 8, 1, M.chip),
      ...Array.from({ length: 19 }, (_, i) => [A_Y, B_Y].map((y) => boxC(X0 + i * P, y, EZ - 6.5, 0.64, 0.64, 6.5, M.gold))).flat(),
      ...Array.from({ length: 19 }, (_, i) => [A_Y, B_Y].map((y) => cylZ(X0 + i * P, y, ET, 0.8, 0.2, M.solder, 10))).flat(),
      boxC(xc - 10, A_Y + 6, ET, 1.6, 1, 0.7, mat(0xd02020, { rough: 0.4 })),
    );
    led = boxC(xc - 8, B_Y - 6, ET, 1.6, 1, 0.7, mat(0x2060ff, { rough: 0.4, emissive: 0x000000 }));
    esp.add(led);
    add("P01", esp, { ex: [0, 0, 55], stage: 0, step: 5 });
  }
  // ---------- TB6612 (P02) ----------
  {
    const t = group(
      headerRow(TB_X, TB_C, BT, 8, { pin: 9.5, down: TAIL - BT, body: 2.5 }),
      headerRow(TB_X, TB_P, BT, 8, { pin: 9.5, down: TAIL - BT, body: 2.5 }),
      box(TB_X - 1.6, TB_C - 1.4, BT + 7, 21, 20, 1.6, M.pcbRed, 0.4),
      box(TB_X + 5, TB_C + 6.2, BT + 8.6, 8, 5, 1.2, M.chip),
      ...[[TB_X + 1, TB_C + 4], [TB_X + 1, TB_C + 11], [TB_X + 15, TB_C + 4], [TB_X + 15, TB_C + 11]].map(([x, y]) => box(x, y, BT + 8.6, 2, 1.2, 0.9, mat(0xc9a86a, { rough: 0.5 }))),
      label("TB6612", [TB_X + 9, TB_C + 14.5, BT + 8.61], 14, 3, { color: "#f2dede", size: 0.7 }),
    );
    add("P02", t, { ex: [0, 0, 40], stage: 2, step: 2 });
  }
  // ---------- 5V header (P27) ----------
  add("P27", group(headerRow(HDR5[0][0], HDR5[0][1], BT, 2, { pin: 11, down: TAIL - BT, body: 2.5 }), label("5V", [HDR5[0][0], HDR5[0][1] - 3.2, BT + 0.01], 4, 2.4, { color: "#ffffff", size: 0.8 }), label("G", [HDR5[1][0], HDR5[1][1] - 3.2, BT + 0.01], 3, 2.4, { color: "#ffffff", size: 0.8 })), { ex: [0, 0, 22], stage: 2, step: 2 });
  // ---------- 470 µF (P24) ----------
  add("P24", group(
    cylZ(CAP.x, CAP.y, BT + 0.4, CAP.r, CAP.h, C.capBlack, 36),
    cylZ(CAP.x, CAP.y, BT + 0.4 + CAP.h, CAP.r - 0.4, 0.3, M.steel, 30),
    box(CAP.x - CAP.r - 0.05, CAP.y - 1.6, BT + 1.4, 0.3, 3.2, CAP.h - 2, M.matte(0x9aa0a8)),
    ...[CAP.legP, CAP.legM].map(([x, y]) => boxC(x, y, TAIL, 0.6, 0.6, BT + 0.4 - TAIL, M.steel)),
  ), { ex: [0, 0, 35], stage: 1, step: 4 });

  // ---------- Alt yüz kabloları (P28-3) ----------
  {
    const lv = levels(UNDER7);
    const g3 = group(), g4 = group();
    UNDER7.forEach(([a, b, col], i) => {
      const tin = col === "tin";
      const z = tin ? TAIL - 0.6 : TAIL - 1.2 - lv[i] * 1.25;
      const r = tin ? 0.35 : 0.45;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const pts = tin
        ? [[a[0], a[1], TAIL + 0.4], [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], TAIL + 0.4]]
        : [[a[0], a[1], TAIL + 0.3], [a[0], a[1], z + 0.6], ...[0.15, 0.5, 0.85].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]), [b[0], b[1], z + 0.6], [b[0], b[1], TAIL + 0.3]];
      const m = tin ? group(rod(pts[0], pts[1], r, C.tin, 8), rod(pts[1], pts[2], r, C.tin, 8), rod(pts[2], pts[3], r, C.tin, 8)) : wire(pts, r, C[col], Math.max(24, Math.round(L)));
      (tin ? g4 : g3).add(m);
    });
    add("P28-3", g3, { ex: [0, 0, -30], stage: 0, step: 3 });
    // Kalaylı köprüler (dış kablo delikleri ve kondansatör bacakları → TB6612 pinleri) 7.4'te yapılır.
    add("LEHIM-4", g4, { ex: [0, 0, -30], stage: 0, step: 4 });
  }

  // ---------- Test standı, motorlar, tekerlekler ----------
  add("STAND", box(ST.x, ST.y, 0, ST.w, ST.d, ST.h, C.stand, 1.5), { ex: [0, 0, 0], stage: 4 });
  add("OK", group(
    box(ST.x + 6, ST.y + ST.d / 2 - 1.5, ST.h, 22, 3, 0.4, M.white),
    ...[1, -1].map((s) => rod([ST.x + 28, ST.y + ST.d / 2, ST.h + 0.2], [ST.x + 22, ST.y + ST.d / 2 + s * 6, ST.h + 0.2], 1.2, M.white, 8)),
    label("ÖN", [ST.x + 14, ST.y + ST.d / 2 + 5.5, ST.h + 0.45], 8, 4, { color: "#ffffff", size: 0.8 }),
  ), { ex: [0, 0, 6], stage: 4 });
  const wheels = {};
  for (const k of ["L", "R"]) {
    const s = MOT[k].s;
    const y = (d) => motorY(k, d);
    // Motor: enkoder mıknatısı, enkoder kartı, motor gövdesi, dişli kutusu, mil.
    const m = group(
      cylAlong([MX, y(1.2), MZ], [0, 1, 0], 3.4, 2.4, M.black, 20),
      cylAlong([MX, y(3.1), MZ], [0, 1, 0], 6.8, 1.4, M.pcbGreen, 24),
      cylAlong([MX, y(11.3), MZ], [0, 1, 0], 6, 15, M.metal, 32),
      box(MX - 6, Math.min(y(18.8), y(27.8)), ST.h, 12, 9, 12, C.gear, 0.8),
      cylAlong([MX, y(30.8), MZ], [0, 1, 0], 1.5, 6, M.steel, 12),
      // Motor uçları (M1, M2) enkoder kartının üstünde.
      ...[-2.5, 2.5].map((dx) => boxC(MX + dx, y(3.1), MZ + 6.6, 1, 0.6, 1.6, M.gold)),
    );
    add("P03", m, { ex: [0, s * 30, 0], stage: 2, step: 1 });
    // 100 nF: iki motor ucu arasında, enkoder kartının üstünde yatık.
    add("P23", group(boxC(MX, y(3.1) - s * 2.2, MZ + 8.2, 4, 2, 3, C.ceramic, 0.8), ...[-2.5, 2.5].map((dx) => rod([MX + dx * 0.6, y(3.1) - s * 2.2, MZ + 8.4], [MX + dx, y(3.1), MZ + 7.9], 0.25, M.steel, 6))), { ex: [0, 0, 22], stage: 1, step: 1 });
    // Tekerlek: göbek, jant, lastik. Testte döner.
    const w = new THREE.Group();
    w.add(cylAlong([0, 0, 0], [0, 1, 0], WR, 10, C.wheel, 48));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const t = boxC(0, 0, 0, 1.2, 10.4, 1.1, M.rubber);
      t.position.set(Math.cos(a) * (WR - 0.2), 0, Math.sin(a) * (WR - 0.2));
      t.rotation.y = -a;
      w.add(t);
    }
    w.add(cylAlong([0, s * 0.3, 0], [0, 1, 0], 15, 10.6, C.rim, 40));
    w.add(cylAlong([0, s * 0.8, 0], [0, 1, 0], 7, 11.4, M.plastic(0xcfccc4), 28));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      w.add(rod([Math.cos(a) * 7, s * 5.6, Math.sin(a) * 7], [Math.cos(a) * 14.5, s * 5.6, Math.sin(a) * 14.5], 1.4, M.plastic(0xbdb9b0), 8));
    }
    w.add(box(-3, s > 0 ? 5.6 : -6.6, -0.8, 6, 1, 1.6, M.white)); // dönüşü görmek için beyaz işaret
    w.position.set(MX, WHEEL_Y[k], MZ);
    add("P04", group(w), { ex: [0, s * 30, 0], stage: 3, step: 1 });
    wheels[k] = w;
    // Kâğıt bant: motor gövdesinin üstünden standa.
    add("BANT", group(
      box(MX - 8, y(8) - (s > 0 ? 0 : 9), ST.h, 1, 9, 6.1, C.tape),
      box(MX + 7, y(8) - (s > 0 ? 0 : 9), ST.h, 1, 9, 6.1, C.tape),
      box(MX - 8, y(8) - (s > 0 ? 0 : 9), MZ + 6.05, 16, 9, 0.5, C.tape),
    ), { ex: [0, 0, 16], stage: 4, step: 1 });
  }

  // ---------- Güç kartı (AŞAMA 6, basit blok) ----------
  add("GUC", group(
    box(PWR.x, PWR.y, 0, PWR.w, PWR.d, 2, C.pwr, 1),
    box(PWR.x + 2, PWR.y + 2, 2, PWR.w - 4, PWR.d - 4, PWR.h - 2, M.matte(0x8c7a5a), 1),
    label("GÜÇ KARTI · AŞAMA 6", [PWR.x + PWR.w / 2, PWR.y + PWR.d / 2, PWR.h + 0.02], 40, 6, { color: "#f4efe4", size: 0.55 }),
    label("VBAT", [PWR.x + PWR.w - 7, PWR.y + PWR.d - 8, PWR.h + 0.02], 10, 3.5, { color: "#ffb0b0", size: 0.7 }),
    label("5V", [PWR.x + PWR.w - 7, PWR.y + 10, PWR.h + 0.02], 8, 3.5, { color: "#b0ffc0", size: 0.7 }),
  ), { ex: [0, 0, 0], stage: 3 });

  // ---------- Dış kablolar: fizik kabloları ----------
  const cols = [
    { type: "floor", z: 0 },
    boxCol(BRD.x, BRD.y, BZ, BRD.w, BRD.d, BT - BZ),
    boxCol(X0 - 2, A_Y - 2, BT, 50, 28, SOCK_H + 4.6),
    boxCol(TB_X - 1.6, TB_C - 1.4, BT, 21, 20, 10.6),
    { type: "cylZ", c: [CAP.x, CAP.y], r: CAP.r, z0: BT, z1: BT + CAP.h + 0.8 },
    boxCol(ST.x, ST.y, 0, ST.w, ST.d, ST.h),
    boxCol(MX - 7, 90, ST.h, 14, 50, 13.5),
    boxCol(MX - WR, WHEEL_Y.L - 6, MZ - WR, 2 * WR, 12, 2 * WR),
    boxCol(MX - WR, WHEEL_Y.R - 6, MZ - WR, 2 * WR, 12, 2 * WR),
    boxCol(PWR.x, PWR.y, 0, PWR.w, PWR.d, PWR.h),
    ...HDR5.map(([x, y]) => boxCol(x - 1.3, y - 1.3, BT + 2.5, 2.6, 2.6, 14)),
    ...[[3.5, 3.5], [88.5, 3.5], [3.5, 66.5], [88.5, 66.5]].map(([x, y]) => ({ type: "cylZ", c: [x, y], r: 2.6, z0: 0, z1: BT + 1 })),
  ];
  const top = (xy, z) => [xy[0], xy[1], z];
  const motorTerm = (k, dx) => [MX + dx, motorY(k, 3.1), MZ + 8.2];
  // Kablo yolu: uçtan çıkış yönü yola doğru eğik ve yukarı (lehim deliği kabloyu dik tutmaz, eğik tutar).
  const motorDown = (k, dx, xs, ys) => [[MX + dx - 3, motorY(k, 3.1), MZ + 10.5], [MX - 9, motorY(k, 3.1) - 1, MZ + 4], [ST.x - 1.5 - xs, motorY(k, 3.1) - 3, ST.h - 2], [ST.x - 3 - xs, motorY(k, 3.1) - 8, 6], [ST.x - 10 - xs, motorY(k, 3.1) - 20, 1], [ys[0], 90 + xs, 1], [ys[1], HOLE_Y + 9 + xs * 0.3, 6]];
  const WIRES = [
    // 7.1 · Motor kabloları: motor ucundan standın yanından masaya, oradan kartın arkasındaki deliklere.
    { step: 1, cls: "red", r: 0.6, a: motorTerm("L", -2.5), b: top([TB("AO1")[0], HOLE_Y], BT + 0.2), via: motorDown("L", -2.5, 0, [88, TB("AO1")[0] + 1]) },
    { step: 1, cls: "black", r: 0.6, a: motorTerm("L", 2.5), b: top([TB("AO2")[0], HOLE_Y], BT + 0.2), via: motorDown("L", 2.5, 1.6, [90, TB("AO2")[0] + 1]) },
    { step: 1, cls: "black", r: 0.6, a: motorTerm("R", 2.5), b: top([TB("BO2")[0], HOLE_Y], BT + 0.2), via: motorDown("R", 2.5, 3.2, [92, TB("BO2")[0] + 1]) },
    { step: 1, cls: "red", r: 0.6, a: motorTerm("R", -2.5), b: top([TB("BO1")[0], HOLE_Y], BT + 0.2), via: motorDown("R", -2.5, 4.8, [94, TB("BO1")[0] + 1]) },
    // 7.4 · Güç: VBAT ve GND güç kartından TB6612 arkasındaki deliklere. Buck 5 V Dupont fişleri 5V header'ına.
    { step: 4, cls: "red", r: 0.9, a: [PWR.x + PWR.w - 3, PWR.y + PWR.d - 4, PWR.h], b: top([TB("VM")[0], HOLE_Y], BT + 0.2), via: [[-12, 66, 15], [-4, 76, 5], [20, 82, 2], [50, 80, 4], [TB("VM")[0] - 1, HOLE_Y + 7, BT + 4]] },
    { step: 4, cls: "black", r: 0.9, a: [PWR.x + PWR.w - 3, PWR.y + PWR.d - 10, PWR.h], b: top([TB("GND")[0], HOLE_Y], BT + 0.2), via: [[-11, 60, 15], [-2, 80, 5], [24, 86, 2], [56, 84, 4], [TB("GND")[0] - 1, HOLE_Y + 7.5, BT + 4]] },
    { step: 4, cls: "red", r: 0.55, k: 1.07, a: [PWR.x + PWR.w - 3, PWR.y + 12, PWR.h], b: top(HDR5[0], BT + 17.2), via: [[-10, 19, 18], [-4, 20, 23], [1.5, 18.5, 27], [4.2, 15.5, 29]] },
    { step: 4, cls: "black", r: 0.55, a: [PWR.x + PWR.w - 3, PWR.y + 7, PWR.h], b: top(HDR5[1], BT + 17.2), via: [[-10, 6, 18], [0, 3, 24], [6.4, 7.5, 27]] },
  ];
  // Elle döşenen kablo köşe yapmaz: yol Chaikin yöntemiyle yumuşatılır (uçlar sabit).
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
  const ropes = WIRES.map((w, i) => {
    const pts = smooth([w.a, ...w.via, w.b]);
    w.via = pts.slice(1, -1).map((v) => v.toArray());
    let L = 0;
    for (let k = 1; k < pts.length; k++) L += pts[k].distanceTo(pts[k - 1]);
    const tilt = (end, next) => { const d = new THREE.Vector3(...next).sub(new THREE.Vector3(...end)); d.z = 0; d.normalize().multiplyScalar(0.7); d.z = 0.71; return d.normalize().toArray(); };
    const r = new Rope({ a: w.a, b: w.b, aDir: tilt(w.a, w.via[0]), bDir: tilt(w.b, w.via[w.via.length - 1]), via: w.via, length: L * (w.k ?? 1.025) + 0.5, radius: w.r, n: Math.max(20, Math.min(90, Math.round(L / 1.6))), colliders: cols, material: C[w.cls], friction: 0.8, stiffness: 0.6 });
    r.name = `kablo ${w.step}.${i}`;
    r.wstep = w.step;
    return r;
  });
  linkRopes(...ropes);
  for (let t = 0; t < 1.2; t += 1 / 240) for (const r of ropes) r.step(1 / 240, 16);
  for (let k = 0; k < 200; k++) for (const r of ropes) r.relax(1);
  for (const r of ropes) r.update();
  add("P28-1", group(...ropes.filter((r) => r.wstep === 1).map((r) => r.mesh)), { ex: [0, 0, 60], stage: 0, step: 1 });
  // Dupont fişleri buck kablolarının ucunda (5V header'ının üstünde).
  add("P28-4", group(...ropes.filter((r) => r.wstep === 4).map((r) => r.mesh), ...HDR5.map(([x, y]) => boxC(x, y, BT + 2.6, 2.5, 2.5, 14, C.dupont, 0.3))), { ex: [0, 0, 60], stage: 0, step: 4 });

  // ---------- Lehim noktaları ve rozetler ----------
  const J = { 1: [], 2: [], 3: [] };
  for (const k of ["L", "R"]) for (const dx of [-2.5, 2.5]) J[1].push([MX + dx, motorY(k, 3.1), MZ + 7.6]);
  for (let i = 0; i < 19; i++) for (const y of [A_Y, B_Y]) J[2].push([X0 + i * P, y, BZ - 1.1]);
  for (let i = 0; i < 8; i++) for (const y of [TB_C, TB_P]) J[2].push([TB_X + i * P, y, BZ - 1.1]);
  for (const [x, y] of HDR5) J[2].push([x, y, BZ - 1.1]);
  const solder = (pts, rr = 0.95, h = 1.1) => group(...pts.map(([x, y, z]) => cylZ(x, y, z, rr, h, M.solder, 12, 0.45)));
  const badge = (x, y, z, n) => group(cylZ(x, y, z, 2.6, 0.4, C.badge, 24), label(String(n), [x, y, z + 0.42], 4, 4, { color: "#ffffff", size: 0.85 }));
  add("LEHIM-1", group(solder(J[1], 0.8, 1), badge(MX + 12, motorY("L", 6), ST.h + 0.1, 1), badge(MX + 12, motorY("R", 6), ST.h + 0.1, 1)), { ex: [0, 0, 40], stage: 0, step: 1 });
  add("LEHIM-2", group(solder(J[2]), badge(BRD.x + 30, BRD.y + 8, BT + 0.05, 2)), { ex: [0, 0, -20], stage: 0, step: 2 });
  add("LEHIM-3", group(badge(BRD.x + 60, BRD.y + 32, BT + 0.05, 3)), { ex: [0, 0, 20], stage: 0, step: 3 });
  add("LEHIM-4", group(solder([...["VM", "GND", "AO1", "AO2", "BO2", "BO1"].map((p) => [TB(p)[0], HOLE_Y, BT - 0.2])], 0.95, 1.2), badge(BRD.x + 86, BRD.y + 56, BT + 0.05, 4)), { ex: [0, 0, 20], stage: 0, step: 4 });

  // ---------- Adımlar ve test hareketi ----------
  const SEQ = [
    { t: "İleri", l: 1, r: 1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Geri", l: -1, r: -1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Sola dön", l: -1, r: 1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Sağa dön", l: 1, r: -1 }, { t: "Dur", l: 0, r: 0 },
  ];
  let mode = steps.length - 1, modeT = 0, seqT = 0, spd = { l: 0, r: 0 };
  function setMode(i) {
    mode = (i + steps.length) % steps.length;
    const n = steps[mode].n;
    for (const [s, objs] of Object.entries(byStep)) for (const o of objs) o.visible = Number(s) <= n;
    api.onMode?.({ id: `s${n}`, ...steps[mode] });
  }
  setMode(mode);
  const seqNow = () => SEQ[Math.floor(seqT / 1.5) % SEQ.length];
  return {
    MODES: steps,
    setMode,
    ropes,
    settle(i) { setMode(i); },
    status: (st) => (steps[mode].n === 5 && st.run ? `7.5 Test · ${seqNow().t}` : steps[mode].name + " · " + steps[mode].text),
    tick(dt, st) {
      if (!st.run) return;
      if (steps[mode].n !== 5) {
        modeT += dt;
        if (modeT > 4) { modeT = 0; setMode(mode + 1); }
        return;
      }
      // 7.5: tekerlekler test sırasını oynar. Sol tekerlek ileri = üst yüzü ÖN'e (+x) gider.
      seqT += dt;
      const q = seqNow();
      spd.l += (q.l - spd.l) * Math.min(1, dt * 4);
      spd.r += (q.r - spd.r) * Math.min(1, dt * 4);
      wheels.L.rotation.y += spd.l * dt * 6;
      wheels.R.rotation.y += spd.r * dt * 6;
      led.material.emissive?.setHex(q.l || q.r ? 0x2060ff : 0x000000);
      if (seqT > SEQ.length * 1.5 * 2) { seqT = 0; setMode(0); }
    },
  };
}
