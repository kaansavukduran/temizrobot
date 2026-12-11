// G8 · Yan fırça ara parçası (S8). N20 milinin (3 mm, D kesitli) üstüne geçer; fırça göbeği bunun üstüne geçer.
// Göbek deliği ölçüsü fırçaya göre değişir (DOĞRULANMADI). Kumpasla ölç ve GOBEK_D değerini değiştir.
include <ortak.scad>

yerlesim = 1;
$fn = 40;
MIL_D = 3.1;      // N20 mili + 0,1 mm boşluk
MIL_DUZ = 2.6;    // D kesitinin düz yüzüne uzaklık
GOBEK_D = 5;      // fırça göbeğinin deliği
BOY = 6.4;      // göbeğin altından taban plakasının 0,2 mm altına kadar

module ara_parca() {
  difference() {
    cylinder(d = GOBEK_D, h = BOY);
    translate([0, 0, -1]) linear_extrude(BOY + 2) intersection() { circle(d = MIL_D); translate([-MIL_D, -MIL_D / 2]) square([2 * MIL_D, MIL_DUZ]); }
  }
}
// Yerinde: mil ekseni (70, 92), z = 3,4..9,8. Alt kısmı fırça göbeğine, üst kısmı mile geçer.
if (yerlesim == 1) translate([FIRCA_MIL[0], FIRCA_MIL[1], 3.4]) ara_parca();
else ara_parca();
