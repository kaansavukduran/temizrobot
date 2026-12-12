// Şekil 6.1 · Güç sistemi, 3B. Birim: mm. Model ekseni: x ve y masa düzleminde, z yukarı.
// Ölçüler ve kablo yolları guc-data.mjs içindedir.
// Sahne: masada pil yuvası (P09) ve pertinaks güç kartı (P25). Kartta BMS, XT60, sigorta, buck ve baralar.
// Anahtar (P15) ve şarj soketi (P33) kartın arkasındaki geçici tutucu plakada.
// Adım düğmeleri (6.1–6.5) kabloları ve lehim noktalarını adım adım gösterir. Hücreler sadece 6.5'te takılıdır.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, cylAlong, label, perfTexture, group } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";
import * as D from "./guc-data.mjs";

const { WALL, CELL_X, CZ, CR, LUG, BRD, BT, BZ, BMSZ, BMS, PAD, BUCK, BPAD, BUCKZ, XT, SLEEVE, XTEND, FUSE, FLUG, PLATE, SW, SWLUG, JK, JKLUG, RAIL, WIRES, DUPONT, JOINTS, BADGES, STEPS } = D;
export { STEPS };

const G1 = "Pil tarafı", G2 = "Güç kartı", G3 = "Arka kenar", G4 = "Kablolar ve lehim";
export const GROUPS = [G1, G2, G3, G4, "Çalışma yeri"];
export const INFO = {
  P09: { name: "3S 18650 pil yuvası", short: "Pil yuvası", group: G1, role: "Üç hücreyi seri tutar: 3 × 3,7 V = 11,1 V (dolu 12,6 V).", like: "Üç kalemi uç uca dizen bir kalemlik.", without: "Hücreler birbirine bağlanmaz. Robot güç alamaz.", detail: "Kulaklara (lehim uçlarına) sadece hücreler yuvada DEĞİLKEN lehim yap (LP-01). Ortadaki hücre ters takılır: yuvadaki + ve − işaretlerine uy." },
  P10: { name: "18650 Li-ion hücre ×3", short: "Hücreler", group: G1, role: "Enerjiyi depolar. Her hücre 3,0–4,2 V arası verir.", like: "Şarj edilebilen büyük bir kalem pil.", without: "Enerji yok. Bütün ölçümler 0 V gösterir.", detail: "Sadece Adım 6.5'te takılır. Üç hücre aynı model ve aynı şarj seviyesinde olmalı (LP-08)." },
  P11: { name: "3S BMS (pil koruma kartı)", short: "BMS", group: G1, role: "Pili aşırı şarj, aşırı boşalma ve kısa devreden korur.", like: "Bir sigortalı uzatma kablosu: sorun olunca akımı keser.", without: "Bir hücre aşırı boşalır veya aşırı dolar. Hücre ısınır ve bozulur (LP-03).", detail: "B−, B1, B2, B+ pedleri pil yuvasına gider. P− ve P+ çıkıştır. Ped yerleri karttan karta değişir: kartın üstündeki yazıya uy. Çift taraflı köpük bantla karta yapışır." },
  "P16-D": { name: "XT60 dişi fiş (BMS tarafı)", short: "XT60 dişi", group: G2, role: "BMS çıkışı buraya lehimlenir. Pil tarafında her zaman dişi fiş durur.", like: "Prizin kendisi: metal kısım içeride, dokunulmaz.", without: "Pili ayırmak için lehim sökmen gerekir.", detail: "Gövdedeki + ve − yazısına uy. Kırmızı kablo + kaba, siyah kablo − kaba." },
  "P16-E": { name: "XT60 erkek fiş (robot tarafı)", short: "XT60 erkek", group: G2, role: "Robotun güç girişi. Fişi ayırınca robotun gücü tamamen kesilir.", like: "Elektrikli aletin fişi.", without: "Bakım sırasında gücü kesemezsin (KD-04).", detail: "+ kap sigortaya, − kap GND barasına gider." },
  P29: { name: "Daralan makaron", short: "Makaron", group: G4, role: "XT60 lehim kaplarını yalıtır.", like: "Isıyla büzülen plastik çorap.", without: "Açık lehim kabı komşu kaba veya metale değer: kısa devre (KD-05).", detail: "Makaronu lehimden ÖNCE kabloya geçir. Lehimden sonra kaba kaydır ve ısı tabancasıyla daralt." },
  P14: { name: "Bıçak sigorta yuvası + 5 A sigorta", short: "Sigorta 5 A", group: G2, role: "Kısa devrede yanar ve akımı keser.", like: "Evdeki sigorta kutusu.", without: "Kısa devrede kablolar ısınır ve yanabilir (KD-06).", detail: "Pilin artı hattında, XT60'tan hemen sonra durur. Yerine asla tel takma." },
  P13: { name: "Buck voltaj düşürücü (MP1584 veya LM2596)", short: "Buck 5 V", group: G2, role: "VBAT'ı (9–12,6 V) 5,0 V'a düşürür. ESP32 ve sensörler bu 5 V ile çalışır.", like: "Su borusundaki basınç düşürücü vana.", without: "ESP32 12 V alır ve bozulur.", detail: "Mavi ayar vidası çıkış voltajını değiştirir. ESP32'yi bağlamadan önce çıkışı multimetreyle 5,0 V'a ayarla (Adım 6.4)." },
  "BARA-V": { name: "VBAT barası (kırmızı hat)", short: "VBAT barası", group: G2, role: "Anahtardan sonraki ortak artı hat. Buck, motor sürücü ve MOSFET'ler buradan beslenir.", like: "Bir çoklu prizin artı tarafı.", without: "Her yük için anahtara ayrı kablo gerekir.", detail: "Kalaylı tel: pertinaks deliklerine yatırılır ve her deliğe lehimlenir." },
  "BARA-G": { name: "GND barası (siyah hat)", short: "GND barası", group: G2, role: "Ortak eksi hat. Bütün eksi kablolar buraya bağlanır.", like: "Bir çoklu prizin eksi tarafı.", without: "Devre kapanmaz. Hiçbir parça çalışmaz.", detail: "XT60 erkek −, şarj soketi − ve buck IN− buraya lehimlenir." },
  P25: { name: "Pertinaks güç kartı 9×7 cm", short: "Pertinaks", group: G2, role: "Güç parçalarını taşır. 2,54 mm aralıklı delikleri vardır.", like: "Parçalar için delikli bir tabla.", without: "Parçalar havada kalır ve birbirine değer.", detail: "Köşelerde 6 mm M3 aralık parçaları (P30) durur. Kart masaya değmez." },
  P30: { name: "M3 aralık parçası ×4", short: "Aralık parçası", group: G2, role: "Kartı tabandan 6 mm yukarıda tutar.", like: "Masanın ayakları.", without: "Kartın altındaki lehimler metal bir yüzeye değebilir.", detail: "Robotta ara kata vidalanır (AŞAMA 13)." },
  P15: { name: "Açma-kapama anahtarı, en az 5 A", short: "Anahtar", group: G3, role: "VBAT'ı açar ve kapar.", like: "Duvardaki ışık anahtarı.", without: "Robotu kapatmak için XT60'ı ayırman gerekir.", detail: "Giriş kulağı: sigorta çıkışı ve şarj soketi artısı. Çıkış kulağı: VBAT barası. Şarjda anahtar kapalı." },
  P33: { name: "DC şarj soketi 5,5×2,1 mm", short: "Şarj soketi", group: G3, role: "Şarj adaptörü (P12) buraya takılır.", like: "Dizüstü bilgisayarın şarj girişi.", without: "Şarj için pili robottan çıkarman gerekir.", detail: "Orta pin = artı: anahtarın girişine. Dış kovan = eksi: GND barasına. DOĞRULANMADI: adaptör fişinin ortası artı olmalı; ilk şarjdan önce multimetreyle ölç." },
  PLAKA: { name: "Geçici tutucu plaka", short: "Tutucu plaka", group: G3, role: "Anahtarı ve soketi masada dik tutar.", like: "Bir resim çerçevesinin ayağı.", without: "Anahtar ve soket kablolarından sarkar.", detail: "Karton veya dekota olur. AŞAMA 13'te anahtar ve soket robot gövdesinin arka kenarına taşınır." },
  "P28-1": { name: "Pil kabloları (Adım 6.1)", short: "Kablolar 6.1", group: G4, role: "Pil yuvasından BMS'ye dört kablo: B− siyah, B1 ve B2 mavi (denge), B+ kırmızı.", like: "Her hücrenin voltajını BMS'ye taşıyan dört haber hattı.", without: "BMS hücreleri ölçemez ve korumaz.", detail: "B1 ve B2 ince kablodur (24–26 AWG). B− ve B+ en az 24 AWG." },
  "P28-2": { name: "BMS çıkış kabloları (Adım 6.2)", short: "Kablolar 6.2", group: G4, role: "BMS P− ve P+ pedlerinden dişi XT60'a. Kalın kablo (18 AWG).", like: "Ana su borusu.", without: "Pil gücü BMS'den çıkamaz." },
  "P28-3": { name: "Ana hat kabloları (Adım 6.3)", short: "Kablolar 6.3", group: G4, role: "XT60 → sigorta → anahtar → VBAT. Şarj soketi anahtarın girişine. Eksiler GND barasına.", like: "Evin ana elektrik hattı.", without: "Sigorta ve anahtar devreye girmez." },
  "P28-4": { name: "Buck kabloları (Adım 6.4)", short: "Kablolar 6.4", group: G4, role: "Buck girişleri baralara. Çıkışlar Dupont fişlerine.", like: "Uzatma kablosu.", without: "Buck beslenmez; ESP32 5 V alamaz." },
  P27: { name: "Dupont dişi fiş ×2 (buck çıkışı)", short: "Dupont fiş", group: G4, role: "Kırmızı = 5 V, siyah = GND. ESP32'ye sonra takılır.", like: "Kulaklığın fişi.", without: "Buck çıkışını ESP32'ye lehimlemen gerekir.", detail: "Şimdilik hiçbir yere takma. Uçlar açıkta kalmasın." },
  "LEHIM-1": { name: "Lehim noktaları 1 (Adım 6.1)", short: "Lehim 1", group: G4, role: "Pil yuvası kulakları ve BMS B pedleri: 8 nokta.", detail: "Hücreler yuvada DEĞİLKEN lehimle." },
  "LEHIM-2": { name: "Lehim noktaları 2 (Adım 6.2)", short: "Lehim 2", group: G4, role: "BMS P− ve P+ pedleri, dişi XT60 kapları: 4 nokta." },
  "LEHIM-3": { name: "Lehim noktaları 3 (Adım 6.3)", short: "Lehim 3", group: G4, role: "Erkek XT60, sigorta, anahtar, şarj soketi ve bara bağlantıları: 11 nokta." },
  "LEHIM-4": { name: "Lehim noktaları 4 (Adım 6.4)", short: "Lehim 4", group: G4, role: "Buck pedleri ve bara uçları: 6 nokta." },
  MAT: { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: "Çalışma yeri", color: "#b9b4aa", role: "Çalışma yüzeyi (Adım 3.1)." },
};

const OX = -91, OY = -30, OZ = 2; // modeli masanın ortasına al; masa üst yüzü z = 2

export function buildPower(api, opts = {}) {
  const dark = api.theme === "dark";
  const on = (obj) => { const g = group(obj); g.position.set(OX, OY, OZ); return g; };
  const byStep = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  const add = (code, obj, o = {}) => {
    const g = api.add(code, on(obj), o);
    if (o.step) byStep[o.step].push(g);
    return g;
  };
  const C = {
    holder: M.plastic(0x2a2c30),
    cell: mat(0x2f6fb5, { rough: 0.35 }),
    cellTop: M.metal,
    foam: M.matte(0xe9e6df),
    xt: mat(0xe8b400, { rough: 0.5 }),
    fuse: mat(0xd98a00, { rough: 0.35, opacity: 0.85, depthWrite: true }),
    shrink: mat(0x1d1e21, { rough: 0.75 }),
    red: mat(0xc62828, { rough: 0.55 }),
    black: mat(0x26292e, { rough: 0.6 }),
    bal: mat(0x2f6fd6, { rough: 0.55 }),
    tinRed: mat(0xd98a8a, { rough: 0.25, metal: 0.7 }),
    tinBlack: mat(0x6c7078, { rough: 0.25, metal: 0.7 }),
    plate: M.matte(0xd9d2c3),
    badge: mat(0x1b1d20, { rough: 0.5 }),
  };

  // ---------- Masa ----------
  api.add("MAT", box(-130, -95, 0, 260, 175, 2, mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 6), { shadow: false });

  // ---------- Pil yuvası (P09) ----------
  {
    const h = group(
      box(0, 0, 0, 62, 77, 2, C.holder, 0.6),
      box(0, 3.5, 2, 1.6, 70, 10, C.holder, 0.3),
      box(60.4, 3.5, 2, 1.6, 70, 10, C.holder, 0.3),
      box(20.4, 3.5, 2, 0.8, 70, 8, C.holder, 0.2),
      box(40.8, 3.5, 2, 0.8, 70, 8, C.holder, 0.2),
      box(0, 0, 2, 62, 3.5, WALL - 2, C.holder, 0.6),
      box(0, 73.5, 2, 62, 3.5, WALL - 2, C.holder, 0.6),
    );
    // Kontaklar: − uçlarda yay, + uçlarda düz plaka. Hücre 2 ters.
    CELL_X.forEach((x, i) => {
      const minusNear = i !== 1;
      h.add(cylAlong([x, minusNear ? 4.7 : 72.3, CZ], [0, 1, 0], 3.6, 2.4, M.steel, 16));
      h.add(box(x - 4, minusNear ? 73.0 : 3.5, CZ - 4, 8, 0.5, 8, M.steel));
    });
    // Lehim kulakları (uç duvarların dış yüzünde, yukarı çıkar).
    for (const [x, y] of Object.values(LUG)) h.add(box(x - 2, y < 0 ? -0.6 : 77, 13, 4, 0.6, 11.4, M.steel));
    add("P09", h, { ex: [-45, 0, 0], stage: 2 });
  }
  // Hücreler (P10): sadece 6.5'te.
  {
    const cells = group();
    CELL_X.forEach((x, i) => {
      const flip = i === 1;
      const y0 = flip ? 7.0 : 5.95, y1 = flip ? 71.05 : 70.0;
      cells.add(cylAlong([x, (y0 + y1) / 2, CZ], [0, 1, 0], CR, y1 - y0, C.cell, 40));
      cells.add(cylAlong([x, flip ? 5.5 : 71.45, CZ], [0, 1, 0], 2.6, 2.9, C.cellTop, 20));
      cells.add(cylAlong([x, flip ? 7.5 : 69.5, CZ], [0, 1, 0], CR + 0.05, 1, M.white, 40));
    });
    add("P10", cells, { ex: [0, 0, 50], stage: 0, step: 5 });
  }

  // ---------- Güç kartı (P25) ve aralık parçaları (P30) ----------
  const perf = perfTexture(BRD.w, BRD.d);
  add("P25", box(BRD.x, BRD.y, 6, BRD.w, BRD.d, 1.6, mat(0xc9a46a, { rough: 0.7, map: perf }), 0.4));
  add("P30", group(...[[96, 4], [178, 4], [96, 66], [178, 66]].map(([x, y]) => cylZ(x, y, 0, 2.4, 6, M.brass, 6))));

  // ---------- Baralar ----------
  add("BARA-G", cylAlong([(RAIL.gnd.x0 + RAIL.gnd.x1) / 2, RAIL.gnd.y, BT + 0.55], [1, 0, 0], 0.55, RAIL.gnd.x1 - RAIL.gnd.x0, C.tinBlack, 10), { ex: [0, 0, 12], stage: 1, step: 3 });
  add("BARA-V", cylAlong([(RAIL.vbat.x0 + RAIL.vbat.x1) / 2, RAIL.vbat.y, BT + 0.55], [1, 0, 0], 0.55, RAIL.vbat.x1 - RAIL.vbat.x0, C.tinRed, 10), { ex: [0, 0, 12], stage: 1, step: 3 });

  // ---------- BMS (P11) ----------
  {
    const b = group(
      box(BMS.x + 1, BMS.y + 1, BT, BMS.w - 2, BMS.d - 2, 1, C.foam, 0.2),
      box(BMS.x, BMS.y, BZ, BMS.w, BMS.d, 1.6, M.pcbGreen, 0.3),
      ...[0, 1, 2, 3].map((i) => box(103 + (i % 2) * 7, 33 + Math.floor(i / 2) * 18, BZ + 1.6, 5.5, 6, 1.2, M.chip, 0.2)),
      box(105, 46, BZ + 1.6, 6, 4, 1, M.chip, 0.2),
      ...Object.values(PAD).map(([x, y]) => box(x - 1.8, y - 2, BZ + 1.6, 3.6, 4, 0.15, M.gold)),
    );
    const lbl = { Bm: "B-", B1: "B1", B2: "B2", Bp: "B+", Pm: "P-", Pp: "P+" };
    for (const [k, [x, y]] of Object.entries(PAD)) b.add(label(lbl[k], [x + (x < 100 ? 4.2 : -4.2), y, BZ + 1.62], 4.4, 2.6, { color: "#f2f2f2", size: 0.8 }));
    add("P11", b, { ex: [0, 0, 25], stage: 1 });
  }
  // ---------- Buck (P13) ----------
  {
    const T = BZ + 1.6;
    const b = group(
      box(BUCK.x + 1, BUCK.y + 1, BT, BUCK.w - 2, BUCK.d - 2, 1, C.foam, 0.2),
      box(BUCK.x, BUCK.y, BZ, BUCK.w, BUCK.d, 1.6, M.pcbBlue, 0.3),
      box(103, 6, T, 7, 7, 4, M.matte(0x2e2f31), 0.6),
      box(111, 6.5, T, 3, 4, 1.2, M.chip),
      box(102, 14, T, 6.5, 3.6, 3.4, mat(0x2b5fbf, { rough: 0.4 }), 0.3),
      cylZ(103.4, 15.8, T + 3.4, 0.9, 0.4, M.metal, 12),
      ...Object.values(BPAD).map(([x, y]) => box(x - 1.6, y - 1.6, T, 3.2, 3.2, 0.15, M.gold)),
    );
    const lbl = { INp: "IN+", INm: "IN-", OUTp: "OUT+", OUTm: "OUT-" };
    for (const [k, [x, y]] of Object.entries(BPAD)) b.add(label(lbl[k], [x + (x > 110 ? -4 : 4.4), y, T + 0.02], 5, 2.2, { color: "#f2f2f2", size: 0.75 }));
    add("P13", b, { ex: [0, 0, 25], stage: 1, step: 4 });
  }
  // ---------- XT60 çifti (P16) ve makaronlar (P29) ----------
  {
    const cups = (x0, dir) => [XT.cm, XT.cp].map((y) => cylAlong([x0 + (dir * XT.cup) / 2, y, XT.z], [1, 0, 0], 1.5, XT.cup, M.gold, 16));
    const f = group(box(XT.fx, XT.y0, BT, XT.mx - XT.fx, XT.w, 8.2, C.xt, 1), ...cups(XT.fx, -1));
    const m = group(box(XT.mx, XT.y0 + 0.6, BT + 0.3, XT.x1 - XT.mx, XT.w - 1.2, 7.6, C.xt, 1), ...cups(XT.x1, 1));
    m.add(label("+", [(XT.mx + XT.x1) / 2, XT.cp, BT + 7.92], 4, 4, { color: "#6a4a00", size: 0.9 }));
    m.add(label("−", [(XT.mx + XT.x1) / 2, XT.cm, BT + 7.92], 4, 4, { color: "#6a4a00", size: 0.9 }));
    add("P16-D", f, { ex: [-6, 0, 45], stage: 1, step: 2 });
    add("P16-E", m, { ex: [6, 0, 45], stage: 1, step: 3 });
    const sl = (x0, dir, step) => [XT.cm, XT.cp].map((y) => cylAlong([x0 + (dir * SLEEVE) / 2, y, XT.z], [1, 0, 0], 2.05, SLEEVE - 0.2, C.shrink, 20));
    add("P29", group(...sl(XT.fx, -1)), { ex: [-6, 0, 80], stage: 0, step: 2 });
    add("P29", group(...sl(XT.x1, 1)), { ex: [6, 0, 80], stage: 0, step: 3 });
  }
  // ---------- Sigorta (P14) ----------
  {
    const f = group(
      box(FUSE.x, FUSE.y, BT, FUSE.w, FUSE.d, 6.5, M.black, 0.8),
      box(FUSE.x + 1.5, FUSE.y + 5, BT + 6.5, 6, 14, 4.5, C.fuse, 0.5),
      label("5", [FUSE.x + 4.5, FUSE.y + 12, BT + 11.02], 4, 4, { color: "#3a2a10", size: 0.9 }),
      ...Object.values(FLUG).map(([x, y, z]) => box(x - 1.5, y - 1.2, z - 1.5, 3, 2.4, 3, M.steel)),
    );
    add("P14", f, { ex: [0, 0, 25], stage: 1, step: 3 });
  }
  // ---------- Plaka, anahtar (P15), şarj soketi (P33) ----------
  add("PLAKA", group(box(PLATE.x, -16, 0, PLATE.w, 10, 2, C.plate, 0.4), box(PLATE.x, PLATE.y, 2, PLATE.w, PLATE.d, PLATE.h - 2, C.plate, 0.4)));
  {
    const s = group(
      box(SW.x - 6, -6, SW.z - 7, 12, 13, 14, M.black, 0.6),
      box(SW.x - 7, -10.2, SW.z - 8.5, 14, 1.2, 17, M.black, 0.4),
      box(SW.x - 4.5, -12.4, SW.z - 6, 9, 2.2, 12, M.red, 0.6),
      ...Object.values(SWLUG).map(([x, , z]) => box(x - 1.2, 7, z - 2.5, 2.4, 3, 5, M.steel)),
    );
    add("P15", s, { ex: [0, -36, 0], stage: 1, step: 3 });
    const j = group(
      cylAlong([JK.x, -1.8, JK.z], [0, 1, 0], 3.8, 8.4, M.black, 24),
      cylAlong([JK.x, -10.0, JK.z], [0, 1, 0], 5.2, 1.6, M.metal, 6),
      cylAlong([JK.x, -11.4, JK.z], [0, 1, 0], 3.4, 1.2, M.metal, 24),
      cylAlong([JK.x, -12.05, JK.z], [0, 1, 0], 1.4, 0.1, M.chip, 16),
      ...Object.values(JKLUG).map(([x, , z]) => box(x - 1, 2.4, z - 2.5, 2, 4, 5, M.steel)),
    );
    add("P33", j, { ex: [0, 26, 0], stage: 2, step: 3 });
  }
  // ---------- Dupont fişleri (P27) ----------
  add("P27", group(...DUPONT.map((x) => box(x - 1.4, -27, 0, 2.8, 13, 2.8, M.black, 0.2))), { ex: [0, 0, 80], stage: 0, step: 4 });

  // ---------- Kablolar (P28): fizik kablosu, elle döşenmiş yol boyunca ----------
  const cols = [
    { type: "floor", z: 0 },
    boxCol(0, 0, 0, 62, 77, WALL),
    boxCol(BRD.x, BRD.y, 0, BRD.w, BRD.d, BT),
    boxCol(BMS.x, BMS.y, BT, BMS.w, BMS.d, 2.6),
    boxCol(BUCK.x, BUCK.y, BT, BUCK.w, BUCK.d, 2.6),
    boxCol(103, 6, BT, 7, 7, 6.6),
    boxCol(XT.fx, XT.y0, BT, XT.x1 - XT.fx, XT.w, 8.2),
    ...[[XT.fx - SLEEVE, XT.fx], [XT.x1, XT.x1 + SLEEVE]].flatMap(([a, b]) => [XT.cm, XT.cp].map((y) => boxCol(a, y - 2.05, XT.z - 2.05, b - a, 4.1, 4.1))),
    boxCol(FUSE.x, FUSE.y, BT, FUSE.w, FUSE.d, 11),
    boxCol(PLATE.x, PLATE.y, 0, PLATE.w, PLATE.d, PLATE.h),
    boxCol(SW.x - 7, -6, SW.z - 8.5, 14, 13, 17),
    boxCol(JK.x - 3.8, -6, JK.z - 3.8, 7.6, 8.4, 7.6),
    ...DUPONT.map((x) => boxCol(x - 1.4, -27, 0, 2.8, 13, 2.8)),
  ];
  const mats = { red: C.red, black: C.black, bal: C.bal };
  // Elle döşenen kablo köşe yapmaz: yol Chaikin yöntemiyle yumuşatılır (uçlar sabit), sonra kablo bu yola serilir.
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
    const pts = smooth(w.route);
    let L = 0;
    for (let k = 1; k < pts.length; k++) L += pts[k].distanceTo(pts[k - 1]);
    const r = new Rope({ a: w.route[0], b: w.route[w.route.length - 1], aDir: w.aDir, bDir: w.bDir, via: pts.slice(1, -1).map((v) => v.toArray()), length: L * (w.k ?? 1.08) + (w.slack ?? 3), radius: w.r, n: w.n ?? Math.max(16, Math.min(90, Math.round(L / 0.9))), colliders: cols, material: mats[w.cls], friction: 0.8, stiffness: 0.6 });
    r.name = `kablo ${w.id} ${i}`;
    r.wstep = w.step;
    return r;
  });
  linkRopes(...ropes);
  // Yerçekimiyle otur (kısa süre: elle döşenmiş kablo sürtünmeyle yerinde kalır), sonra gevşet.
  if (api.restoreWires) api.restoreWires(ropes);
  else {
    for (let t = 0; t < 1.2; t += 1 / 240) for (const r of ropes) r.step(1 / 240, 16);
    for (let k = 0; k < 200; k++) for (const r of ropes) r.relax(1);
  }
  for (const r of ropes) r.update();
  for (const s of [1, 2, 3, 4]) add(`P28-${s}`, group(...ropes.filter((r) => r.wstep === s).map((r) => r.mesh)), { ex: [0, 0, 80], stage: 0, step: s });

  // ---------- Lehim noktaları ve numara rozetleri ----------
  for (const s of [1, 2, 3, 4]) {
    const g = group();
    for (const [p, , step] of JOINTS) if (step === s) {
      g.add(cylZ(p[0], p[1], p[2] - 0.8, 1.15, 1.3, M.solder, 16, 0.55));
    }
    // Rozetler sadece AŞAMA 6 sayfasında görünür (opts.badges === false: sonraki aşama bu kartı hazır gösterir).
    if (opts.badges !== false) for (const [x, y, z, n] of BADGES) if (n === s) {
      g.add(cylZ(x, y, z, 2.3, 0.4, C.badge, 24));
      g.add(label(String(n), [x, y, z + 0.42], 3.6, 3.6, { color: "#ffffff", size: 0.85 }));
    }
    add(`LEHIM-${s}`, g, { ex: [0, 0, 80], stage: 0, step: s });
  }

  // ---------- Adımlar ----------
  let mode = 4;
  function setMode(i) {
    mode = (i + STEPS.length) % STEPS.length;
    const n = STEPS[mode].n;
    for (const [s, objs] of Object.entries(byStep)) for (const o of objs) o.visible = Number(s) <= n;
    api.onMode?.({ id: `s${n}`, ...STEPS[mode] });
  }
  setMode(4);
  let modeT = 0;
  return {
    MODES: STEPS,
    setMode,
    ropes,
    settle(i) { setMode(i); },
    status: () => STEPS[mode].name + " · " + STEPS[mode].text,
    tick(dt, st) {
      if (!st.run) return;
      modeT += dt;
      if (modeT > 4) { modeT = 0; setMode(mode + 1); }
    },
  };
}
