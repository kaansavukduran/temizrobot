// G3 · Örümcek bacakları (8 adet). Ön iki bacak (±27°) yan fırça kolunu temsil eder ve biraz kalındır.
// Kullanım: openscad -D bacak=1 bacak.scad   (bacak 1–8 = BACAK_A sırası)
// Bacağın bir yan yüzü 0,8 mm düzlenir. Bu yüz baskıda tablaya yatar; destek gerekmez.
include <ortak.scad>

bacak = 1;
yerlesim = 1;
$fn = 28;
KES = 0.8;     // düz yan yüz: bacak ekseninden bu kadar uzakta

// Bacak, yerel düzlemde kurulur: x = yarıçap yönü, z = yukarı, y = kalınlık.
module bacak_yerel(a) {
  p = bacak_nokta(a);
  intersection() {
    union() {
      for (i = [0 : 2]) hull() {
        translate([p[i][0], 0, p[i][1]]) sphere(r = p[i][2]);
        translate([p[i + 1][0], 0, p[i + 1][1]]) sphere(r = p[i + 1][2]);
      }
      // pim: kabuktaki 3 mm deliğe girer
      translate([p[0][0], 0, kubbe_z(p[0][0]) - 6]) cylinder(d = 2.8, h = 6 + p[0][2], $fn = 16);
    }
    translate([0, -KES, 0]) cube([200, 20, 200]);
  }
}

a = BACAK_A[bacak - 1];
if (yerlesim == 1) rotate(a) bacak_yerel(a);
else rotate([90, 0, 0]) translate([0, KES, 0]) bacak_yerel(a);   // düz yüz tablaya
