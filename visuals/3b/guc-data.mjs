// Şekil 6.1 · Güç sistemi: ölçüler, kablo yolları, lehim noktaları ve adımlar.
// 3B model (visuals/3b/guc.js) ve rehber (docs/06-guc-sistemi.md) bu dosyadaki sayıları kullanır.
// Birim: mm. x ve y masa düzleminde, z yukarı. Kablo yolu: elle döşenmiş kablonun geçtiği noktalar.

export const WALL = 19; // pil yuvası uç duvarı yüksekliği
export const CELL_X = [11, 31, 51]; // hücre eksenleri (y yönünde)
export const CZ = 11.2; // hücre ekseni yüksekliği
export const CR = 9.2; // 18650 yarıçapı
// Seri bağlantı: hücre 1 − arka uçta (y 0), hücre 2 − ön uçta (y 77), hücre 3 − arka uçta.
// Lehim kulakları: arka uçta B− ve B2, ön uçta B1 ve B+. Nokta: kulağın üst ucu.
export const LUG = {
  Bm: [11, -0.3, 24.4],
  B2: [41, -0.3, 24.4],
  B1: [21, 77.3, 24.4],
  Bp: [51, 77.3, 24.4],
};

export const BRD = { x: 92, y: 0, w: 90, d: 70 }; // pertinaks P25, 9×7 cm
export const BT = 7.6; // kart üst yüzü (aralık parçası 6 mm + kart 1,6 mm)
export const BZ = BT + 1; // köpük bant üstü
export const BMSZ = BZ + 1.75; // BMS ped üstü
export const BMS = { x: 95, y: 24, w: 25, d: 45 };
// BMS pedleri: sol kenarda B−, B1, B2, B+; sağ kenarda P− (arka) ve P+ (ön).
export const PAD = { Bm: [97.5, 30], B1: [97.5, 41], B2: [97.5, 52], Bp: [97.5, 63], Pm: [117.5, 34], Pp: [117.5, 60] };
export const BUCK = { x: 96, y: 2, w: 22, d: 17 };
export const BPAD = { INp: [116, 15], INm: [116, 5], OUTp: [98, 15], OUTm: [98, 5] };
export const BUCKZ = BZ + 1.75; // buck ped üstü

// XT60 çifti: dişi BMS tarafında, erkek kart tarafında. Arka sırada eksi (cm), ön sırada artı (cp).
// Gövde: dişi x 129..145, erkek x 145..161. Lehim kapları gövdenin dışında 2,4 mm; makaron (P29) kabı örter.
export const XT = { fx: 129, mx: 145, x1: 161, y0: 30, w: 15.5, cm: 34, cp: 41.5, z: BT + 4.1, cup: 2.4 };
export const SLEEVE = 5.5; // makaron boyu
export const XTEND = { f: XT.fx - SLEEVE, m: XT.x1 + SLEEVE }; // makaron uçları: kablo buradan çıkar

export const FUSE = { x: 172, y: 16, w: 9, d: 24 };
export const FLUG = { in: [176.5, 41.2, BT + 3.2], out: [176.5, 14.8, BT + 3.2] };

export const PLATE = { x: 146, y: -9, w: 40, d: 3, h: 32 };
export const SW = { x: 178, z: 20 };
export const SWLUG = { in: [175.5, 9, 20], out: [180.5, 9, 20] };
export const JK = { x: 156, z: 20 };
export const JKLUG = { m: [154.5, 4.6, 20], p: [157.5, 4.6, 20] };

export const RAIL = { gnd: { y: 4, x0: 125, x1: 170 }, vbat: { y: 10, x0: 125, x1: 181 } };

const up = (p, dz) => [p[0], p[1], p[2] + dz];
const top = (xy, z) => [xy[0], xy[1], z];
const dy = (p, d) => [p[0], p[1] + d, p[2]];

// Kablolar. cls: kırmızı = artı, siyah = eksi, mavi = denge. r: yarıçap (18 AWG ≈ 1 mm, 24 AWG ≈ 0,6 mm).
// aDir / bDir: kablonun uçtan çıkış yönü (3B fizik kablosu için).
export const WIRES = [
  // Adım 6.1 · Pil yuvası → BMS.
  { id: "w1", step: 1, cls: "black", r: 0.65, aDir: [0, -0.6, 0.8], bDir: [0, 0, 1], route: [LUG.Bm, [11, -3.3, 28.6], [11.5, -6.5, 29.6], [12, -9.5, 27.5], [16, -11.5, 22], [40, -10, 6], [78, 14, 1.2], [90, 28, 9], [94, PAD.Bm[1], BMSZ + 3], top(PAD.Bm, BMSZ)] },
  { id: "w1", step: 1, cls: "bal", r: 0.6, aDir: [0, -0.6, 0.8], bDir: [0, 0, 1], route: [LUG.B2, [41, -3.3, 28.6], [41.5, -6.5, 29.6], [42.5, -9.5, 27.5], [46, -10.5, 21], [62, -4, 6], [84, 30, 1.2], [92, 48, 9], [94.5, PAD.B2[1], BMSZ + 3], top(PAD.B2, BMSZ)] },
  { id: "w1", step: 1, cls: "bal", r: 0.6, aDir: [0, 0.6, 0.8], bDir: [0, 0, 1], route: [LUG.B1, [21, 80.6, 28.6], [21.5, 83.8, 29.6], [22.5, 86.8, 27.5], [27, 88, 20], [40, 86, 3], [70, 70, 1.2], [88, 48, 6], [93, PAD.B1[1] + 1, BMSZ + 3], top(PAD.B1, BMSZ)] },
  { id: "w1", step: 1, cls: "red", r: 0.65, aDir: [0, 0.6, 0.8], bDir: [0, 0, 1], route: [LUG.Bp, [51, 80.6, 28.6], [51.3, 83.5, 30.4], [52, 86.8, 29.6], [54, 89, 25], [58, 89.5, 19], [70, 82, 1.2], [88, 70, 5], [94, PAD.Bp[1], BMSZ + 3], top(PAD.Bp, BMSZ)] },
  // Adım 6.2 · BMS P−/P+ → dişi XT60.
  { id: "w2", step: 2, cls: "black", r: 1, k: 1.0, slack: 0.08, n: 12, aDir: [1, 0, 0.12], bDir: [-1, 0, 0], route: [top(PAD.Pm, BMSZ + 1), [120, XT.cm, BMSZ + 1.3], [XTEND.f, XT.cm, XT.z]] },
  { id: "w2", step: 2, cls: "red", r: 1, aDir: [0, 0, 1], bDir: [-1, 0, 0], route: [top(PAD.Pp, BMSZ), [117.5, PAD.Pp[1], BMSZ + 3], [117.5, XT.cp + 6, XT.z + 1], [XTEND.f - 0.5, XT.cp, XT.z], [XTEND.f, XT.cp, XT.z]] },
  // Adım 6.3 · Erkek XT60 → sigorta → anahtar; soket → anahtar ve GND; anahtar → VBAT barası.
  { id: "w3", step: 3, cls: "red", r: 1, aDir: [0.6, 0.8, 0], bDir: [0, 1, 0], route: [[XTEND.m, XT.cp, XT.z], [XTEND.m + 2, XT.cp + 2.5, XT.z], [171, 45, BT + 3.2], [FLUG.in[0], 44.5, FLUG.in[2]], dy(FLUG.in, 1.2)] },
  { id: "w3", step: 3, cls: "black", r: 1, aDir: [0.5, -0.86, 0], bDir: [0, 0, 1], route: [[XTEND.m, XT.cm, XT.z], [XTEND.m + 1.4, XT.cm - 2.4, XT.z], [166.8, 14, BT + 3], [166.6, RAIL.gnd.y + 2, BT + 2.6], [166.6, RAIL.gnd.y, BT + 1.2]] },
  { id: "w3", step: 3, cls: "red", r: 1, aDir: [0, -0.45, 0.9], bDir: [0, 1, 0], route: [up(FLUG.out, 1.5), [FLUG.out[0], 13, BT + 8], [176, 12.6, 16.5], [SWLUG.in[0], SWLUG.in[1] + 3.4, 19.8], dy(SWLUG.in, 1.2)] },
  { id: "w3", step: 3, cls: "red", r: 0.8, aDir: [0, 1, 0], bDir: [0, 0, 1], route: [dy(JKLUG.p, 1.6), [158, 8.5, 22], [164, 8.5, 26.5], [172, 8.5, 28], [SWLUG.in[0], 8.5, 26.5], [SWLUG.in[0], 8.5, 23.6]] },
  { id: "w3", step: 3, cls: "black", r: 0.8, aDir: [0, 1, 0], bDir: [0, 0, 1], route: [dy(JKLUG.m, 1.6), [154.5, 8.6, 19], [154.5, 9.4, 15], [154.5, 7, BT + 4.5], [154.5, RAIL.gnd.y + 0.8, BT + 2.6], [154.5, RAIL.gnd.y, BT + 1.2]] },
  { id: "w3", step: 3, cls: "red", r: 1, aDir: [0, 1, 0], bDir: [0, 0, 1], route: [dy(SWLUG.out, 1.2), [180.5, 12, 16], [RAIL.vbat.x1, RAIL.vbat.y + 1.6, BT + 3], [RAIL.vbat.x1, RAIL.vbat.y, BT + 1.2]] },
  // Adım 6.4 · Buck girişleri baralara, çıkışları Dupont fişlerine.
  { id: "w4", step: 4, cls: "red", r: 0.8, aDir: [0, 0, 1], bDir: [0, 0, 1], route: [top(BPAD.INp, BUCKZ), [118, BPAD.INp[1], BUCKZ + 2.5], [122, RAIL.vbat.y + 0.5, BT + 3], [RAIL.vbat.x0, RAIL.vbat.y, BT + 1.2]] },
  { id: "w4", step: 4, cls: "black", r: 0.8, aDir: [0, 0, 1], bDir: [0, 0, 1], route: [top(BPAD.INm, BUCKZ), [118, BPAD.INm[1], BUCKZ + 2.5], [122, RAIL.gnd.y, BT + 3], [RAIL.gnd.x0, RAIL.gnd.y, BT + 1.2]] },
  { id: "w4", step: 4, cls: "red", r: 0.8, aDir: [0, 0, 1], bDir: [0, 1, 0], route: [top(BPAD.OUTp, BUCKZ), [95.5, BPAD.OUTp[1], BUCKZ + 2], [88, 15, 6], [82, 4, 1.2], [80, -14, 1.2]] },
  { id: "w4", step: 4, cls: "black", r: 0.8, aDir: [0, 0, 1], bDir: [0, 1, 0], route: [top(BPAD.OUTm, BUCKZ), [95.5, BPAD.OUTm[1], BUCKZ + 2], [90, 2, 5], [87.5, -6, 1.2], [87.5, -14, 1.2]] },
];
export const DUPONT = [80, 87.5]; // Dupont fişleri: x, y −27..−14, masada

// Lehim noktaları: [nokta, id, adım].
export const JOINTS = [
  [LUG.Bm, "j1a", 1], [LUG.B2, "j1a", 1], [LUG.B1, "j1c", 1], [LUG.Bp, "j1c", 1],
  [top(PAD.Bm, BMSZ), "j1e", 1], [top(PAD.B1, BMSZ), "j1e", 1], [top(PAD.B2, BMSZ), "j1e", 1], [top(PAD.Bp, BMSZ), "j1e", 1],
  [top(PAD.Pm, BMSZ), "j2a", 2], [top(PAD.Pp, BMSZ), "j2a", 2], [[XT.fx - XT.cup, XT.cm, XT.z], "j2b", 2], [[XT.fx - XT.cup, XT.cp, XT.z], "j2b", 2],
  [[XT.x1 + XT.cup, XT.cm, XT.z], "j3a", 3], [[XT.x1 + XT.cup, XT.cp, XT.z], "j3a", 3],
  [up(FLUG.in, 1.5), "j3b", 3], [up(FLUG.out, 1.5), "j3c", 3],
  [up(SWLUG.in, 2.5), "j3d", 3], [up(SWLUG.out, 2.5), "j3d", 3],
  [up(JKLUG.p, 2.5), "j3e", 3], [up(JKLUG.m, 2.5), "j3e", 3],
  [[166.6, RAIL.gnd.y, BT + 1.3], "j3f", 3], [[154.5, RAIL.gnd.y, BT + 1.3], "j3f", 3], [[RAIL.vbat.x1, RAIL.vbat.y, BT + 1.3], "j3f", 3],
  [top(BPAD.INp, BUCKZ), "j4a", 4], [top(BPAD.INm, BUCKZ), "j4a", 4], [[RAIL.vbat.x0, RAIL.vbat.y, BT + 1.3], "j4b", 4], [[RAIL.gnd.x0, RAIL.gnd.y, BT + 1.3], "j4b", 4],
  [top(BPAD.OUTp, BUCKZ), "j4c", 4], [top(BPAD.OUTm, BUCKZ), "j4c", 4],
];
// Numara rozetleri: [x, y, z, adım, id]. Rozet yüzeye yapışık durur.
export const BADGES = [
  [26, 1.75, WALL, 1, "j1a"], [36, 75.25, WALL, 1, "j1c"], [101.5, 46.5, BZ + 1.6, 1, "j1e"],
  [113.5, 46, BZ + 1.6, 2, "j2a"], [121, 50, BT, 2, "j2b"],
  [163.5, 48, BT, 3, "j3a"], [179.2, 47.5, BT, 3, "j3b"], [164, 17, BT, 3, "j3d"], [148, 9, BT, 3, "j3e"],
  [122, 22, BT, 4, "j4b"], [101, 21.5, BT, 4, "j4c"],
];

export const STEPS = [
  { n: 1, name: "6.1 Pil → BMS", text: "Hücreler yuvada DEĞİL. Dört kablo: B− (siyah), B1, B2 (ince, mavi), B+ (kırmızı). Lehim noktası 1: yuva kulakları ve BMS B pedleri." },
  { n: 2, name: "6.2 BMS → XT60", text: "BMS P− siyah, P+ kırmızı. Kablolar dişi XT60'a. Makaronu lehimden önce geçir. Lehim noktası 2." },
  { n: 3, name: "6.3 Sigorta, anahtar, soket", text: "XT60 erkek + → sigorta → anahtar girişi. Şarj soketi + anahtar girişine, − GND barasına. Anahtar çıkışı VBAT barasına. Lehim noktası 3." },
  { n: 4, name: "6.4 Buck", text: "IN+ VBAT barasına, IN− GND barasına. Çıkış Dupont fişlerine. ESP32'yi bağlama. Çıkışı 5,0 V'a ayarla. Lehim noktası 4." },
  { n: 5, name: "6.5 Hücreler ve ölçüm", text: "Hücreleri tak. Anahtar açık: VBAT 9,0–12,6 V. Buck çıkışı 4,9–5,1 V. Anahtar kapalı: VBAT barası 0 V." },
];
