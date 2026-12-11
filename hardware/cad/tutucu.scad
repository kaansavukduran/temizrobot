// G7 · Sensör ve switch tutucuları.
// 1–3 = mesafe sensörü (P06) tutucusu (açı TOF_A sırası), 4–5 = tampon switch (P08) tutucusu (+SWITCH_A, −SWITCH_A).
include <ortak.scad>

parca = 1;
yerlesim = 1;
$fn = 20;

module tof_tutucu(a) {
  rotate(a) translate([TOF_R, 0, 0]) difference() {
    union() {
      translate([-4.5, -7.5, ARA_UST]) cube([9, 15, 2]);
      translate([0.7, -6.5, ARA_UST + 2]) cube([2, 13, 6]);    // kartın arkasındaki duvar
    }
    translate([-2, 0, 0]) cylinder(d = M2, h = 100);
    // kart çift taraflı bantla duvara yapışır; M2 delik kartın deliğine göre açılır (DOĞRULANMADI)
  }
}
module switch_tutucu(s) {
  a = s * SWITCH_A;
  rotate(a) translate([116, 0, 0]) difference() {
    translate([-10, -10, TABAN_UST]) cube([6.75, 20, 10]);
    // taban vidası (G1'deki r = 108 deliği)
    translate([-8, 0, 0]) cylinder(d = M3, h = 100);
    translate([-8, 0, TABAN_UST + 4]) cylinder(d = 6.4, h = 20);
    // switch vidaları (M2, yatay), switch gövdesinin deliklerine göre
    for (o = [-4.75, 4.75]) translate([-20, o, TABAN_UST + 6]) rotate([0, 90, 0]) cylinder(d = M2_KILAVUZ, h = 30);
  }
}
module secili() { if (parca <= 3) tof_tutucu(TOF_A[parca - 1]); else switch_tutucu(parca == 4 ? 1 : -1); }
if (yerlesim == 1) secili();
else translate([0, 0, parca <= 3 ? -ARA_UST : -TABAN_UST]) secili();
