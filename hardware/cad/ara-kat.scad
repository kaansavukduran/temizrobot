// G2 · Ara kat (elektronik katı). 252 mm disk, 3 mm.
// Kullanım: openscad -D parca=0 ara-kat.scad   (0 = tam, 1–4 = çeyrek)
include <ortak.scad>

parca = 0;
yerlesim = 1;
BINDIRME = 16;

module ara2d() {
  difference() {
    circle(r = ARA_R, $fn = 160);
    for (p = ARALIK) translate(p) circle(d = M3, $fn = 20);
    for (k = KABLO_DELIK) translate([k[0], k[1]]) circle(r = k[2], $fn = 24);
    for (p = KART_DELIK) translate(p) circle(d = M3, $fn = 20);
    // kabuk dikmeleri (G3): vida alttan dikmeye girer
    for (k = [0 : 3]) rotate(45 + k * 90) translate([DIKME_R, 0]) circle(d = M3, $fn = 20);
    // mesafe sensörü tutucuları (P06)
    for (a = TOF_A) rotate(a) translate([TOF_R - 2, 0]) circle(d = M2, $fn = 16);
    // anahtar (P15) ve şarj soketi (P33) braketleri
    for (p = [[-117.5, 0], [-117.5, 17]]) translate(p) circle(d = M3, $fn = 20);
    // dikiş vidaları
    for (p = DIKIS_VIDA2) translate(p) circle(d = M3, $fn = 20);
  }
}

DIKIS_VIDA2 = [[8, 100], [8, -100], [100, 8], [-100, 8]];

module ara3d() {
  ceyrek_kes(parca, BINDIRME, ARA_Z, ARA_T)
    translate([0, 0, ARA_Z]) linear_extrude(ARA_T) ara2d();
}

if (yerlesim == 1) ara3d();
else translate([0, 0, -ARA_Z]) ara3d();
