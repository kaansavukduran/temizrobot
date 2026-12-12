// G4 · Ön tampon. Yay biçimli bant (±72°), iki kılavuz dili. Çarpınca 3–6 mm geri kayar ve mikro switchlere (P08) basar.
// Kullanım: openscad -D parca=0 tampon.scad   (0 = tam, 1 = sol yarı, 2 = sağ yarı; yarılar 220×220 tablaya sığar)
include <ortak.scad>

parca = 0;
yerlesim = 1;
$fn = 160;

T_IC = 129; T_DIS = 137; T_Z0 = 18; T_H = 26; T_A = 72;
BIND_A = 5;        // yarılar arasındaki bindirme açısı (derece)

module yay(r0, r1, a0, a1, z0, h) {
  translate([0, 0, z0]) linear_extrude(h) intersection() {
    difference() { circle(r = r1); circle(r = r0); }
    polygon(concat([[0, 0]], [for (i = [0 : 32]) let(a = a0 + (a1 - a0) * i / 32) 400 * [cos(a), sin(a)]]));
  }
}

module tampon_tam() {
  difference() {
    union() {
      yay(T_IC, T_DIS, -T_A, T_A, T_Z0, T_H);
      // kılavuz dilleri: taban plakasının üstünde kayar
      for (s = [1, -1]) rotate(s * TAMPON_KILAVUZ_A) translate([113, -5, TABAN_UST]) cube([T_IC - 113 + 1, 10, T_Z0 - TABAN_UST + 4]);
    }
    for (s = [1, -1]) rotate(s * TAMPON_KILAVUZ_A) translate([123, 0, 0]) cylinder(d = M3, h = 100, $fn = 20);
    // kauçuk şerit yuvası (dış yüzde 1 mm derin)
    yay(T_DIS - 1, T_DIS + 1, -64, 64, T_Z0 + 6, 14);
  }
}

module tampon() {
  if (parca == 0) tampon_tam();
  else intersection() {
    tampon_tam();
    s = parca == 1 ? 1 : -1;
    union() {
      // alt yarı 0°'den, üst yarı BIND_A'dan bölünür
      // açı boşluğu: r = 137'de yaklaşık BOSLUK mm
      g = BOSLUK / 2 / 137 * 180 / PI;
      // Dar açılı dilim tüm yükseklik boyunca devam eder. Yalnızca
      // 0° ile BIND_A arasındaki bindirmede iki yarı arasında pay bırak.
      yay(0, 300, s > 0 ? g : -90, s > 0 ? 90 : -g, 0, s > 0 ? T_Z0 + T_H / 2 - BOSLUK / 2 : 100);
      yay(0, 300, s > 0 ? BIND_A + g : -90, s > 0 ? 90 : BIND_A - g, s > 0 ? 0 : T_Z0 + T_H / 2 + BOSLUK / 2, 100);
    }
  }
}

if (yerlesim == 1) tampon();
// Geniş üst kenarı tablaya yatır. Kılavuz dillerinin altında destek gerekir.
else translate([0, 0, T_Z0 + T_H]) rotate([180, 0, 0]) tampon();
