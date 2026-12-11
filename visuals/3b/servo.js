// Şekil 17.2 · İsteğe bağlı servo bacak: masa bağlantısı, 3B. Birim: mm. Masa yüzeyi z = 2.
// Kontrol kartı (AŞAMA 7–11) sade çizilir. Yeni parça: I2C genişleme header'ı (J-I2C), sensör sütunlarının sağında.
// PCA9685 dört Dupont kabloyla (S01–S04) bu header'a, ayrı 5 V buck'a (S05–S06) ve iki SG90 servoya bağlanır.
// Kablo renkleri hardware/wiring.md ile aynıdır: 3V3 turuncu, GND siyah, SDA mor, SCL camgöbeği. Güç: kırmızı artı, siyah eksi.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, cylAlong, wire, group, headerRow, perfTexture } from "./kit.js";

const K = "Kontrol kartı", S = "Servo sistemi", G = "Güç", T = "Kablolar ve tezgâh";
export const INFO = {
  MAT: { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: T, role: "Çalışma yüzeyi. Kartlar ve kablolar bunun üstünde durur." },
  KART: { name: "Kontrol kartı (AŞAMA 7–11)", short: "Kontrol kartı", group: K, role: "ESP32'yi ve sensör konnektörünü taşır. Sensör sütunlarının VIN, GND, SDA ve SCL satırları alttan köprülüdür (T06–T09).", detail: "Bu şekil kartı sade çizer. Motor sürücü ve diğer parçalar Şekil 7.1–11.1'dedir." },
  "J-I2C": { name: "I2C genişleme header'ı (5 pin)", short: "I2C header", group: K, role: "PCA9685'i kartın I2C hattına bağlar. Sensör sütunlarının sağına, aynı satırlara lehimlenir. Orta pin (XSHUT satırı) boş kalır." },
  PCA: { name: "PCA9685 16 kanal servo kartı", short: "PCA9685", group: S, role: "ESP32'den I2C komutu alır ve servolara 50 Hz darbe üretir. Servo gücünü yeşil vidalı soketten (V+) alır." },
  "SG90-1": { name: "SG90 mikro servo · kanal 0", short: "Servo 0", group: S, role: "Bacağı sallayan küçük motor. Kablosu PCA9685 kanal 0'a takılır." },
  "SG90-2": { name: "SG90 mikro servo · kanal 1", short: "Servo 1", group: S, role: "İkinci bacak servosu. Kablosu kanal 1'e takılır." },
  BUCK5: { name: "Servo buck'ı (5 V, en az 3 A)", short: "Servo buck'ı", group: G, role: "9–12 V girişi servolar için 5 V'a düşürür. ESP32'nin 5 V hattından ayrıdır." },
  ADAPTOR: { name: "DC adaptör fişi ve dişi soket", short: "DC adaptör", group: G, role: "Masa testinde buck'ı besler. Robota takılınca buck girişi VBAT'a bağlanır." },
  DUPONT: { name: "Dupont kablo, dişi-dişi ×4 (S01–S04)", short: "I2C kabloları", group: T, role: "I2C header'ını PCA9685'in giriş pinlerine bağlar: 3V3, GND, SDA, SCL." },
  "S05-06": { name: "Servo güç kabloları (S05–S06)", short: "Servo güç kabloları", group: T, role: "Buck çıkışını PCA9685 V+ soketine taşır. Kırmızı artı, siyah eksi." },
  "S07-08": { name: "Buck giriş kabloları (S07–S08)", short: "Buck giriş kabloları", group: T, role: "DC soketini buck girişine bağlar. Kırmızı artı, siyah eksi." },
};
export const GROUPS = [K, S, G, T];

const ELEK = "Elektronik komponent mağazaları", ROBOT = "Robot ve maker mağazaları";
export const MAKE = {
  MAT: { mode: "buy", difficulty: 1, time: "—", why: "AŞAMA 3'teki altlıktır.", joins: "Masaya serilir.", connects: ["KART", "PCA"], source: { names: ["Silikon lehim altlığı"], spec: "Isıya dayanıklı silikon", search: ["silikon lehim matı"], where: [ELEK] } },
  KART: { mode: "diy", difficulty: 3, time: "AŞAMA 7–11", why: "AŞAMA 7–11'de lehimlediğin karttır.", materials: ["AŞAMA 7–11 kontrol kartı"], tools: ["Multimetre"], steps: ["ESP32'yi soketinden çıkarma.", "Sensör konnektörünün sağında iki sütun boş delik olduğunu kontrol et.", "Kartı altlığa koy."], check: "Sensör sütunlarının VIN satırı ile ESP32 3V3 pini arasında multimetre öter.", joins: "Altlığın üstünde durur. ESP32 sokettedir.", connects: ["J-I2C", "MAT"] },
  "J-I2C": { mode: "mod", difficulty: 2, time: "20 dk", why: "Hazır erkek header (P27) kesilir ve karta lehimlenir.", materials: ["P27 erkek header, 5 pinlik parça", "Kalaylı tel (yaklaşık 4 cm)", "0,8 mm lehim"], tools: ["Havya", "Yan keski", "Cımbız", "Multimetre"], steps: ["Erkek header şeridinden 5 pinlik bir parça kes.", "Header'ı sensör sütunlarının sağındaki ilk boş sütuna, VIN–SCL satırlarına tak.", "Kartı ters çevir ve 5 pini lehimle.", "VIN, GND, SDA ve SCL satırlarında yeni pini komşu sütunun pedine kalaylı telle bağla. Orta pini (XSHUT) bağlama.", "Komşu pinler arasında kısa devre olmadığını multimetreyle ölç."], check: "Yeni VIN pini ile ESP32 3V3 arasında, yeni SDA pini ile GPIO21 arasında multimetre öter. Komşu pinler arasında ötmez.", joins: "Pinler karta lehimli. Üstüne Dupont dişi uçlar takılır.", connects: ["KART", "DUPONT"], source: { names: ["Erkek pin header 2,54 mm"], spec: "2,54 mm aralık, tek sıra", search: ["erkek pin header 2.54 40 pin"], where: [ELEK] }, safety: "Havya ucu yaklaşık 330 °C'dir. Kartı lehimlerken pili çıkar." },
  PCA: { mode: "buy", difficulty: 1, time: "—", why: "Çipli kart evde yapılmaz.", joins: "Giriş pinlerine Dupont uçları (S01–S04), yeşil sokete servo gücü (S05–S06), servo pinlerine servo fişleri takılır.", connects: ["DUPONT", "S05-06", "SG90-1", "SG90-2"], source: { names: ["PCA9685 16 kanal 12 bit PWM servo sürücü kartı"], spec: "16 kanal, I2C, 3,3–5 V mantık, vidalı V+ soketi", search: ["PCA9685 servo sürücü", "PCA9685 16 kanal"], where: [ELEK, ROBOT], alt: "Aynı çipli başka kart; pin sırası farklı olabilir, etiketi oku." } },
  "SG90-1": { mode: "buy", difficulty: 1, time: "—", why: "Dişli kutulu motor evde yapılmaz.", joins: "Üç telli fişi PCA9685 kanal 0'a takılır. Kahverengi tel GND satırına bakar.", connects: ["PCA"], source: { names: ["SG90 mikro servo 9 g"], spec: "4,8–6 V, 180°", search: ["SG90 servo"], where: [ELEK, ROBOT], alt: "MG90S (metal dişli, aynı ölçü, daha çok akım)" } },
  "SG90-2": { mode: "buy", difficulty: 1, time: "—", why: "Dişli kutulu motor evde yapılmaz.", joins: "Üç telli fişi PCA9685 kanal 1'e takılır.", connects: ["PCA"], source: { names: ["SG90 mikro servo 9 g"], spec: "4,8–6 V, 180°", search: ["SG90 servo"], where: [ELEK, ROBOT] } },
  BUCK5: { mode: "buy", difficulty: 2, time: "10 dk ayar", why: "Hazır modül ucuz ve güvenlidir.", joins: "Giriş soketi S07–S08'i, çıkış soketi S05–S06'yı alır.", connects: ["S05-06", "S07-08"], source: { names: ["5 V 3 A step down (buck) modülü"], spec: "Giriş 7–24 V, çıkış ayarlı veya sabit 5 V, en az 3 A", search: ["5V 3A step down modül", "XL4015 buck"], where: [ELEK] }, safety: "Çıkışı servoya bağlamadan önce multimetreyle 5,0 V'a ayarla." },
  ADAPTOR: { mode: "buy", difficulty: 1, time: "—", why: "Hazır adaptör kullanılır.", joins: "Fiş dişi sokete girer. Soketin iki teli buck girişine gider.", connects: ["S07-08"], source: { names: ["12 V DC adaptör (en az 1 A)", "DC dişi soket kablolu 5,5 × 2,1 mm"], spec: "12 V, en az 1 A, 5,5 × 2,1 mm, ortası artı", search: ["12V 1A adaptör 5.5x2.1", "DC dişi jak kablolu"], where: [ELEK] }, safety: "Fişin ortası artı olmalı. İlk kullanımdan önce multimetreyle ölç." },
  DUPONT: { mode: "buy", difficulty: 1, time: "5 dk", why: "Hazır Dupont kablo seti kullanılır.", joins: "Bir ucu I2C header'ına, öteki ucu PCA9685 giriş pinine takılır.", connects: ["J-I2C", "PCA"], source: { names: ["Dupont jumper kablo dişi-dişi 20 cm"], spec: "Dişi-dişi, 2,54 mm", search: ["dupont kablo dişi dişi 20cm"], where: [ELEK] } },
  "S05-06": { mode: "diy", difficulty: 1, time: "10 dk", why: "P28 kablodan kesilir.", materials: ["P28 kablo 22 AWG veya kalın, kırmızı ve siyah, 15 cm"], tools: ["Kablo soyucu", "Küçük düz tornavida"], steps: ["İki kabloyu 15 cm kes.", "Uçları 6 mm soy ve bük.", "Buck çıkış soketine (OUT+, OUT−) sık.", "Öteki uçları PCA9685 yeşil soketine (V+, GND) sık."], check: "Kablo elle çekilince soketten çıkmaz. V+ ile GND arasında 5,0 V ölçülür.", joins: "Vidalı soketlere sıkılır. Lehim yok.", connects: ["BUCK5", "PCA"] },
  "S07-08": { mode: "diy", difficulty: 1, time: "10 dk", why: "Soketin kendi telleri veya P28 kablo.", materials: ["P28 kablo kırmızı ve siyah, 15 cm"], tools: ["Kablo soyucu", "Küçük düz tornavida"], steps: ["DC soketin kırmızı telini buck IN+ soketine sık.", "Siyah teli IN− soketine sık.", "Adaptörü takmadan önce bağlantıyı gözle kontrol et."], check: "Adaptör takılınca buck girişinde 12 V ölçülür.", joins: "Vidalı soketlere sıkılır.", connects: ["ADAPTOR", "BUCK5"] },
};

export function buildServo(api) {
  const dark = api.theme === "dark";
  const C = {
    mat: mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }),
    perf: mat(0xc9a46a, { rough: 0.7, map: perfTexture(92, 70) }),
    pcaBlue: M.pcbBlue, green: mat(0x2e8b57, { rough: 0.5 }), servo: mat(0x2f6fd6, { rough: 0.5 }), horn: mat(0xf1f1ee, { rough: 0.6 }),
    orange: mat(0xe0802a, { rough: 0.5 }), black: mat(0x1e1f22, { rough: 0.55 }), purple: mat(0x7b4bc4, { rough: 0.5 }), cyan: mat(0x2fb6c9, { rough: 0.5 }),
    red: mat(0xc62828, { rough: 0.5 }), brown: mat(0x6b4226, { rough: 0.55 }), sig: mat(0xf0a020, { rough: 0.5 }), housing: mat(0x16171a, { rough: 0.5 }),
  };
  const add = (code, obj, o) => api.add(code, obj, o);
  const P = 2.54;

  api.add("MAT", box(-142, -94, 0, 242, 162, 2, C.mat, 6), { shadow: false });

  // Kontrol kartı: x -130…-38, y -35…35. Ayaklar 10 mm, kart z 12–13,6.
  const KX = -130, KY = -35, KZ = 12, KT = 1.6, KTOP = KZ + KT;
  const kart = group(
    ...[[KX + 4, KY + 4], [KX + 88, KY + 4], [KX + 4, KY + 66], [KX + 88, KY + 66]].map(([x, y]) => cylZ(x, y, 2, 3, KZ - 2, M.brass, 12)),
    box(KX, KY, KZ, 92, 70, KT, C.perf),
    box(KX + 10, -12.7 - 1.25, KTOP, 48.3, 2.5, 8.5, M.black), box(KX + 10, 12.7 - 1.25, KTOP, 48.3, 2.5, 8.5, M.black),
    boxC(KX + 34, 0, KTOP + 8.5, 52, 28, 1.6, M.pcbBlack, 0.5), boxC(KX + 44, 0, KTOP + 10.1, 18, 25.5, 3.2, M.steel, 0.4),
    // sensör sütunları (3 × 5 lehim noktası): x 56, 63.6, 71.2 (kart yerel)
    ...[56, 56 + 3 * P, 56 + 6 * P].flatMap((cx) => [0, 1, 2, 3, 4].map((i) => cylZ(KX + cx, KY + 3 + i * P, KTOP, 0.9, 0.5, M.solder, 10))),
  );
  add("KART", kart, { ex: [0, 0, 0], step: 1 });

  // J-I2C: 5 pin, sütun x = 56 + 9P (kart yerel), satırlar VIN, GND, (XSHUT), SDA, SCL.
  const JX = KX + 56 + 9 * P, JY = (i) => KY + 3 + i * P;
  add("J-I2C", group(headerRow(JX, JY(0), KTOP, 5, { axis: "y" }), ...[0, 1, 2, 3, 4].map((i) => cylZ(JX, JY(i), KTOP, 0.9, 0.5, M.solder, 10))), { ex: [0, 0, 22], stage: 3, step: 2 });

  // PCA9685: x -10…52, y -12,5…12,5. Ayak 3 mm, kart z 5–6,6.
  const PZ = 5, PT = PZ + 1.6;
  const pins6 = { GND: -6.35, OE: -3.81, SCL: -1.27, SDA: 1.27, VCC: 3.81, "V+": 6.35 };
  const servoCols = [...Array(16)].map((_, i) => 10 + i * P), servoRows = [4.5, 4.5 + P, 4.5 + 2 * P];   // GND, V+, PWM
  const pca = group(
    ...[[-7, -9.5], [49, -9.5], [-7, 9.5], [49, 9.5]].map(([x, y]) => cylZ(x, y, 2, 2.5, PZ - 2, M.rubber, 12)),
    box(-10, -12.5, PZ, 62, 25, 1.6, C.pcaBlue, 0.6),
    headerRow(-6.5, -6.35, PT, 6, { axis: "y" }),
    boxC(29, 7.04, PT, 16 * P, 3 * P, 2.5, M.black),
    ...servoCols.flatMap((x) => servoRows.map((y) => boxC(x, y, PT - 3, 0.64, 0.64, 8.5, M.gold))),
    box(24, -12, PT, 12, 7.5, 10, C.green, 0.6), cylZ(27, -8.25, PT + 10, 1.4, 0.6, M.steel, 12), cylZ(33, -8.25, PT + 10, 1.4, 0.6, M.steel, 12),
    boxC(20, -4, PT, 7, 7, 1.2, M.chip, 0.3),
  );
  add("PCA", pca, { ex: [0, 0, 0], stage: 0, step: 3 });

  // Dupont S01–S04: header ↔ PCA giriş. Gövdeler 14 mm, pinin üstüne oturur.
  const HZ = KTOP + 2.5, PHZ = PT + 2.5, DH = 14;
  const link = [["VIN", 0, "VCC", C.orange, 44], ["GND", 1, "GND", C.black, 52], ["SDA", 3, "SDA", C.purple, 60], ["SCL", 4, "SCL", C.cyan, 68]];
  add("DUPONT", group(...link.flatMap(([, i, to, m, top]) => {
    const a = [JX, JY(i)], b = [-6.5, pins6[to]];
    return [
      boxC(a[0], a[1], HZ, 2.5, 2.5, DH, C.housing, 0.3), boxC(b[0], b[1], PHZ, 2.5, 2.5, DH, C.housing, 0.3),
      wire([[a[0], a[1], HZ + DH - 0.5], [a[0], a[1], HZ + DH + 6], [a[0] + 14, (a[1] + b[1]) / 2, top], [b[0] - 12, b[1], top - 8], [b[0], b[1], PHZ + DH + 6], [b[0], b[1], PHZ + DH - 0.5]], 0.6, m, 64),
    ];
  })), { ex: [0, 0, 40], stage: 2, step: 4 });

  // Servo buck'ı: x -10…33, y -62…-41.
  const BZ = 5, BT = BZ + 1.6;
  add("BUCK5", group(
    ...[[-7, -59], [30, -59], [-7, -44], [30, -44]].map(([x, y]) => cylZ(x, y, 2, 2.5, BZ - 2, M.rubber, 12)),
    box(-10, -62, BZ, 43, 21, 1.6, M.pcbBlue, 0.5),
    box(-9, -59, BT, 7, 15, 10, C.green, 0.6), box(25, -59, BT, 7, 15, 10, C.green, 0.6),
    cylZ(11, -51.5, BT, 6, 7, M.black, 24), boxC(4, -45, BT, 6, 4, 6, M.pcbBlue, 0.4), cylZ(4, -45, BT + 6, 1.2, 1, M.white, 12),
  ), { ex: [0, -14, 0], stage: 1, step: 5 });

  // S05–S06: buck OUT (x 32 yüzü) → PCA yeşil soket (y -12 yüzü).
  add("S05-06", group(
    wire([[31.5, -55, 11.5], [40, -55, 9], [44, -36, 8], [27, -22, 10], [27, -16, 11.5], [27, -11.5, 11.5]], 0.75, C.red, 48),
    wire([[31.5, -48, 11.5], [37, -48, 9], [40, -34, 8], [33, -22, 10], [33, -16, 11.5], [33, -11.5, 11.5]], 0.75, C.black, 48),
  ), { ex: [0, 0, 24], stage: 2, step: 7 });

  // DC dişi soket (kablolu) ve fiş: masada yatar. Soket ucu x -44, fiş soldan girer.
  add("ADAPTOR", group(
    cylAlong([-52, -70, 7.1], [1, 0, 0], 4, 16, M.black, 24),
    cylAlong([-66, -70, 7.1], [1, 0, 0], 5, 12, M.black, 24),
    wire([[-72, -70, 7.1], [-90, -72, 4.5], [-120, -80, 3.8], [-136, -88, 3.8]], 1.6, M.black, 32),
  ), { ex: [-30, 0, 0], stage: 1, step: 6 });

  // S07–S08: soketin iki teli → buck IN (x -9 yüzü).
  add("S07-08", group(
    wire([[-44.5, -69.2, 7.6], [-30, -66, 3.5], [-18, -58, 6], [-12, -55, 11.5], [-8.5, -55, 11.5]], 0.75, C.red, 40),
    wire([[-44.5, -70.8, 6.6], [-28, -70, 3.5], [-16, -50, 6], [-12, -48, 11.5], [-8.5, -48, 11.5]], 0.75, C.black, 40),
  ), { ex: [0, 0, 24], stage: 0, step: 6 });

  // SG90 ×2: gövde 22,5 × 11,8 × 22,7 mm (DOĞRULANMADI), kulaklar, mil ve kol. Kablo PCA kanalına.
  const sg90 = (x, y, ch, code, ex, step, route) => {
    const top = 2 + 22.7, cx = ch === 0 ? servoCols[0] : servoCols[1];
    const g = group(
      boxC(x, y, 2, 22.5, 11.8, 22.7, C.servo, 0.8),
      boxC(x, y, 17, 32.2, 11.8, 2.5, C.servo, 0.6),
      cylZ(x + 5.9, y, top, 5.9, 4, C.servo, 24), cylZ(x + 5.9, y, top + 4, 2.4, 3, M.white, 16),
      cylZ(x + 5.9, y, top + 7, 3.2, 1.6, C.horn, 20), boxC(x + 5.9 + 7, y, top + 7, 16, 4.5, 1.6, C.horn, 0.6),
      // fiş: üç pinin üstünde, 14 mm
      boxC(cx, servoRows[1], PHZ - 2.5 + 2.5, 2.5, 3 * P, 12, C.housing, 0.3),
      ...[C.brown, C.red, C.sig].map((m, k) => wire([[x - 11.4, y - 1.1 + k * 1.1, 4.5], ...route(k), [cx, servoRows[k], PHZ + 12 + 4], [cx, servoRows[k], PHZ + 12 - 0.5]], 0.5, m, 64)),
    );
    add(code, g, { ex, stage: 1, step });
  };
  sg90(25, 55, 0, "SG90-1", [0, 30, 0], 8, (k) => [[2, 55 + k, 4], [-4, 40, 6], [2, 24, 26], [servoCols[0], 14, 32]]);
  sg90(70, 55, 1, "SG90-2", [0, 30, 0], 8, (k) => [[50, 55 + k, 4], [44, 38, 8], [26, 26, 40], [servoCols[1] + 1, 14, 38]]);
}
