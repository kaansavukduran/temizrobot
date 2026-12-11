// G3 · Örümcek kabuğu. Kubbe + 4 dikme + gözler. Bacaklar ayrı basılır (bacak.scad).
// Kullanım: openscad -D parca=0 kabuk.scad
//   parca 0 = tam kabuk, 1–4 = çeyrek (220×220 tabla), 11–14 = dikiş ek şeridi (çeyrekleri içten birleştirir).
include <ortak.scad>

parca = 0;
yerlesim = 1;
$fn = 120;

GOZ = [[62, 6, 3.4], [62, -6, 3.4], [57, 15, 2.4], [57, -15, 2.4], [68, 13, 2], [68, -13, 2], [52, 4, 1.8], [52, -4, 1.8]];

module kubbe() { translate([0, 0, KABUK_Z0]) rotate_extrude($fn = 144) polygon(kubbe_profil()); }

module kabuk_tam() {
  difference() {
    union() {
      kubbe();
      // dikmeler: ara katın üstüne oturur, alttan M3 vida girer
      for (k = [0 : 3]) rotate(45 + k * 90) translate([DIKME_R, 0, ARA_UST])
        cylinder(r = DIKME_CAP, h = kubbe_z(DIKME_R) - KABUK_T + 0.3 - ARA_UST, $fn = 24);
      // gözler: yarı gömülü küreler
      // iç yüzün altına taşmaz
      difference() {
        for (g = GOZ) let(r = sqrt(g[0] * g[0] + g[1] * g[1])) translate([g[0], g[1], kubbe_z(r) - g[2] * 0.75]) sphere(r = g[2], $fn = 24);
        translate([0, 0, -KABUK_T]) kubbe_dolu();
      }
    }
    // dikme vida delikleri
    for (k = [0 : 3]) rotate(45 + k * 90) translate([DIKME_R, 0, ARA_UST - 1]) cylinder(d = M3_KILAVUZ, h = 12, $fn = 16);
    // mesafe sensörü pencereleri
    for (a = TOF_A) rotate(a) translate([120, -8, KABUK_Z0 + 0.6]) cube([30, 16, 9.5]);
    // anahtar (P15) penceresi
    translate([-127, -11, KABUK_Z0 - 1]) cube([17, 22, 40]);
    // şarj soketi (P33) deliği
    translate([-150, 17, 70]) rotate([0, 90, 0]) cylinder(d = 13, h = 40, $fn = 32);
    // bacak pim delikleri
    for (a = BACAK_A) let(p = bacak_nokta(a)[0]) rotate(a) translate([p[0], 0, KABUK_Z0]) cylinder(d = 3.3, h = 40, $fn = 16);
  }
}

// Ek şeridi: dikişin altına yapışır. Kubbenin iç yüzünü izler, kalınlık KABUK_T.
module ek_seridi(k) {
  rotate(k * 90) difference() {
    intersection() {
      translate([0, 0, -KABUK_T - YUZ_PAY]) kubbe();
      translate([35, -8, 0]) cube([83, 16, 200]);
    }
    translate([0, 0, -YUZ_PAY]) kubbe();
  }
}

module kabuk() {
  if (parca == 0) kabuk_tam();
  else if (parca <= 4) intersection() { kabuk_tam(); ceyrek_bolge(parca, 0, 0, 200); }
  else ek_seridi(parca - 11);
}

if (yerlesim == 1) kabuk();
else if (parca >= 11) rotate([180, 0, 0]) translate([0, 0, -95]) kabuk();   // şerit iç yüzü tabla üstünde
else translate([0, 0, -KABUK_Z0]) kabuk();
