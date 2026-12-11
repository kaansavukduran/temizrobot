// G6 · Motor yatakları. 1 = sol tekerlek, 2 = sağ tekerlek, 3 = yan fırça motoru.
// Tekerlek yatağı: taban + iki dikme + üst kayış. N20 dişli kutusu dikmeler arasına sıkışır, kayış M2 vidayla üstten bastırır.
// Kullanım: openscad -D parca=1 motor-yatagi.scad   (kayış 11 = sol kayış, 12 = sağ kayış)
include <ortak.scad>

parca = 1;
yerlesim = 1;
$fn = 24;

DK_Z0 = 15.7; DK_Z1 = 27.3;    // N20 dişli kutusunun altı ve üstü
DIKME_Y = 95.5; DIKME_X = 8.5;

module tekerlek_yatak(s) {
  y0 = s > 0 ? 77 : -101;
  difference() {
    union() {
      translate([-11, y0, TABAN_UST]) cube([22, 24, DK_Z0 - TABAN_UST]);
      for (x = [-DIKME_X, DIKME_X]) translate([x, s * DIKME_Y, TABAN_UST]) cylinder(r = 2.5, h = DK_Z1 - TABAN_UST);
    }
    for (x = [-DIKME_X, DIKME_X]) { delik([x, s * 80], M3); translate([x, s * 80, DK_Z0 - 1.2]) cylinder(d1 = M3, d2 = 6.2, h = 1.21); }
    for (x = [-DIKME_X, DIKME_X]) delik([x, s * DIKME_Y], M2_KILAVUZ, DK_Z0);
  }
}
module kayis(s) {
  difference() {
    translate([-11, s * DIKME_Y - 2.5, DK_Z1]) cube([22, 5, 2]);
    for (x = [-DIKME_X, DIKME_X]) delik([x, s * DIKME_Y], M2);
  }
}
module firca_yatak() {
  translate([FIRCA_MIL[0], FIRCA_MIL[1], 0]) difference() {
    union() {
      translate([-11, -11, TABAN_UST]) cube([22, 22, 2.5]);
      // dişli kutusunu iki yandan tutan duvarlar
      for (s = [1, -1]) translate([-8, s > 0 ? 5 : -7, TABAN_UST + 2.5]) cube([16, 2, 7]);
    }
    translate([0, 0, 0]) cylinder(r = 4, h = 50);
    for (p = [[-7, -7], [7, 7]]) { delik(p, M3); translate([p[0], p[1], TABAN_UST + 1.3]) cylinder(d1 = M3, d2 = 6.2, h = 1.21); }
    // kablo bağı (cable tie) yarıkları
    for (x = [-3.5, 3.5]) translate([x - 1, -20, TABAN_UST + 6]) cube([2, 40, 2.5]);
  }
}

module secili() {
  if (parca == 1) tekerlek_yatak(1);
  else if (parca == 2) tekerlek_yatak(-1);
  else if (parca == 3) firca_yatak();
  else kayis(parca == 11 ? 1 : -1);
}
if (yerlesim == 1) secili();
else if (parca >= 11) translate([0, 0, -DK_Z1]) secili();
else translate([0, 0, -TABAN_UST]) secili();
