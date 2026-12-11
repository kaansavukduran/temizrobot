// G1 · Taban plakası. 280 mm disk, 4 mm.
// Kullanım: openscad -D parca=0 taban.scad   (0 = tam plaka, 1–4 = çeyrek, 220×220 tablaya sığar)
include <ortak.scad>

parca = 0;
yerlesim = 1;        // 1 = robottaki yerinde, 0 = baskı yönünde (z = 0 tabla)
BINDIRME = 16;       // çeyrek dikişlerinde bindirme genişliği

// Hazne açıklığı: toz haznesi (G5) alttan bu açıklığa girer.
HAZNE_ACIK = [-27.6, -50.6, 80.2, 101.2];   // [x, y, genişlik, derinlik]

module taban2d() {
  difference() {
    circle(r = R_GOVDE, $fn = 180);
    // tekerlek yuvaları
    for (s = [1, -1]) translate([-TEK_X, s > 0 ? TEK_Y : -TEK_Y - 60]) square([2 * TEK_X, 60]);
    // hazne açıklığı
    translate([HAZNE_ACIK[0], HAZNE_ACIK[1]]) square([HAZNE_ACIK[2], HAZNE_ACIK[3]]);
    // aralık parçaları (P30)
    for (p = ARALIK) translate(p) circle(d = M3, $fn = 20);
    // dikiş vidaları
    for (p = DIKIS_VIDA) translate(p) circle(d = M3, $fn = 20);
    // hazne kelebek vidaları
    for (s = [1, -1]) translate([12.5, s * 54.5]) circle(d = M3, $fn = 20);
    // tekerlek motor yatakları (G6)
    for (s = [1, -1], x = [-8.5, 8.5]) translate([x, s * 80]) circle(d = M3, $fn = 20);
    // fırça motoru yatağı (G6) ve mil deliği
    translate(FIRCA_MIL) circle(r = 4, $fn = 24);
    for (p = [[-7, -7], [7, 7]]) translate(FIRCA_MIL + p) circle(d = M3, $fn = 20);
    // sarhoş teker (P05)
    for (s = [1, -1]) translate([SARHOS[0], s * 12.5]) circle(d = M3, $fn = 20);
    // uçurum sensörleri (P07): vida ve kablo deliği
    // göz tekerleğin önünde (AŞAMA 15); kablo deliği switch tutucusunun dışında kalır
    for (s = [1, -1]) { translate([UCURUM[0] - UCURUM_VIDA, s * UCURUM[1]]) circle(d = M3, $fn = 20); translate(UCURUM_KABLO * [[1, 0], [0, s]]) circle(r = 3, $fn = 20); }
    // pil yuvası (P09) kablo bağı delikleri: bağ yuvanın üstünden y yönünde geçer
    for (s = [1, -1]) translate([PIL[0] + PIL[2] / 2, s * (PIL[3] / 2 + 4)]) circle(d = 4, $fn = 16);
    // tampon switch tutucuları
    for (s = [1, -1]) translate([108 * cos(s * SWITCH_A), 108 * sin(s * SWITCH_A)]) circle(d = M3, $fn = 20);
    // tampon kılavuz yarıkları (radyal, tampon 5 mm geri kayar)
    for (s = [1, -1]) rotate(s * TAMPON_KILAVUZ_A) hull() { translate([117, 0]) circle(d = M3, $fn = 20); translate([123, 0]) circle(d = M3, $fn = 20); }
    // fan (P17) vidaları
    for (p = [[-120, -40.5], [-39, 40.5]]) translate(p) circle(d = M3, $fn = 20);
    // paspas (P31) cırt bandı için kablo bağı delikleri
    for (a = [160, 200]) translate([110 * cos(a), 110 * sin(a)]) circle(d = 4, $fn = 16);
  }
}

DIKIS_VIDA = [[8, 62], [8, -62], [125, 8], [-134, 8]];

// Havşa: vida başı plakanın üst yüzüyle aynı düzlemde kalır (pil yuvası üstüne oturur).
HAVSA = [[UCURUM[0] - UCURUM_VIDA, UCURUM[1]], [UCURUM[0] - UCURUM_VIDA, -UCURUM[1]], [SARHOS[0], 12.5], [SARHOS[0], -12.5]];

module taban3d() {
  ceyrek_kes(parca, BINDIRME, TABAN_Z, TABAN_T)
    difference() {
      translate([0, 0, TABAN_Z]) linear_extrude(TABAN_T) taban2d();
      for (p = HAVSA) translate([p[0], p[1], TABAN_UST - 1.7]) cylinder(d1 = M3, d2 = 6.8, h = 1.71, $fn = 24);
    }
}

if (yerlesim == 1) taban3d();
else translate([0, 0, -TABAN_Z]) taban3d();
