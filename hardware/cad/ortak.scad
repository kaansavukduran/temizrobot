// Ortak modüller. Her parça dosyası bunu çağırır.
include <olculer.scad>

BUYUK = 1000;
BOSLUK = 0.1;   // birleşen iki baskı parçası arasındaki boşluk (mm)
YUZ_PAY = 0.6;  // üst üste oturan iki yüz arasındaki oturma payı (mm): flanş, kapak, ek şeridi

// Çeyrek bölme: büyük düz parçalar 220×220 mm yazıcı tablasına sığmaz.
// Parça dört çeyreğe bölünür. Alt yarı kalınlık eksenlerden, üst yarı L kadar kaydırılmış çizgilerden bölünür.
// Böylece her dikiş L genişliğinde bindirmeli (yarım geçme) olur. Bindirme yapıştırılır ve vidalanır.
// i: 1 = sol-ön (+x +y), 2 = sol-arka (-x +y), 3 = sağ-arka (-x -y), 4 = sağ-ön (+x -y). 0 = bölme yok.
function ceyrek_isaret(i) = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i - 1];

// Bölge kenarı BOSLUK / 2 içeri çekilir: komşu çeyrekler arasında BOSLUK kadar aralık kalır.
module ceyrek_bolge(i, ofs, z0, h) {
  s = ceyrek_isaret(i);
  g = BOSLUK / 2;
  translate([ofs + (s[0] > 0 ? g : -BUYUK - g), ofs + (s[1] > 0 ? g : -BUYUK - g), z0]) cube([BUYUK, BUYUK, h]);
}

// Parçanın z0..z0+t aralığındaki düz levhasını çeyreğe böler. Levhanın üstündeki çıkıntılar üst yarıya katılır.
module ceyrek_kes(i, L, z0, t, h_ust = 200) {
  if (i == 0) children();
  else intersection() {
    children();
    union() {
      // Z boşluğu yalnızca iki ayrı parçanın bindirmesinde kalmalı.
      // Aynı çeyreğin alt ve üst izdüşümü kesiştiği yerde levha kesintisizdir.
      intersection() {
        ceyrek_bolge(i, 0, z0 - 1, t + 2);
        ceyrek_bolge(i, L, z0 - 1, t + 2);
      }
      ceyrek_bolge(i, 0, z0 - 1, t / 2 + 1 - BOSLUK / 2);
      ceyrek_bolge(i, L, z0 + t / 2 + BOSLUK / 2, h_ust);
    }
  }
}

module delik(p, d, z0 = -50, h = 200) { translate([p[0], p[1], z0]) cylinder(d = d, h = h, $fn = 24); }

// Kubbe kesiti (r, z) profili. dis = 1: dış yüzey, 0: iç yüzey.
function kubbe_profil(n = 48) = let(
  rs = [for (i = [0 : n]) KABUK_R * (1 - pow(i / n, 1.6))],
  dis = [for (r = rs) [max(0.001, r), 3 + KABUK_H * kubbe_f(r)]],
  ic  = [for (i = [n : -1 : 0]) let(r = rs[i]) if (r <= KABUK_R - KABUK_T) [max(0.001, r), 3 + KABUK_H * kubbe_f(r) - KABUK_T]]
) concat([[R_GOVDE, 0], [R_GOVDE, 3]], dis, ic, [[KABUK_R - KABUK_T, 0]]);

// Dış yüzün altındaki dolu bölge (gözleri iç yüzde kırpmak için).
module kubbe_dolu(n = 48) {
  rs = [for (i = [0 : n]) KABUK_R * (1 - pow(i / n, 1.6))];
  translate([0, 0, KABUK_Z0]) rotate_extrude($fn = 144) polygon(concat([[0.001, -60], [KABUK_R, -60]], [for (r = rs) [max(0.001, r), 3 + KABUK_H * kubbe_f(r)]]));
}

module yazi(t, s = 5) { linear_extrude(0.6) text(t, size = s, font = "DejaVu Sans:style=Bold", halign = "center", valign = "center"); }
