// G5 · Toz haznesi, kapağı ve hava kanalı.
// Hazne taban plakasının (G1) açıklığına alttan girer ve iki kelebek vidayla tutulur.
// Boşaltma: robotu ters çevir, iki vidayı sök, hazneyi aşağı çek, kapağı çıkar, tozu dök.
// Hava yolu: emiş yarıkları (hazne tabanı) → hazne → filtre (P32, kapak penceresinin altında) → kanal → fan (P17).
// Kullanım: openscad -D parca=1 hazne.scad   (1 = hazne, 2 = kapak, 3 = kanal)
include <ortak.scad>

parca = 1;
yerlesim = 1;

HX = -27; HY = -50; HW = 79; HD = 100;   // hazne dış ölçüsü (taban açıklığından her yanda 0,6 mm küçük)
HZ0 = 8;                                  // hazne tabanının alt yüzü
HZ1 = 44;                                 // duvarların üstü
DUVAR = 2.6; FLANS = 8;
KAPAK_T = 2;
KAPAK_UST = HZ1 + YUZ_PAY + KAPAK_T;      // kapağın üst yüzü
PENCERE = [-22, -33, 22, 66];             // kapak penceresi [x, y, gen, der]
FAN_C = [-79.5, 0]; FAN_R = 31;           // fan emiş ağzı
FAN_UST = TABAN_UST + 33;                 // fanın üst yüzü (47)
K_X0 = -113; K_X1 = 2; K_Y = 37; K_UST = 60;

module hazne() {
  difference() {
    union() {
      translate([HX, HY, HZ0]) cube([HW, HD, HZ1 - HZ0]);
      // flanş: taban plakasının altına dayanır
      translate([HX - FLANS, HY - FLANS, HZ0]) cube([HW + 2 * FLANS, HD + 2 * FLANS, TABAN_Z - HZ0 - YUZ_PAY]);
    }
    translate([HX + DUVAR, HY + DUVAR, HZ0 + 2]) cube([HW - 2 * DUVAR, HD - 2 * DUVAR, 100]);
    // emiş yarıkları
    for (y = EMIS_Y) hull() { translate([-21, y + 3, 0]) cylinder(r = 3, h = 50, $fn = 20); translate([43, y + 3, 0]) cylinder(r = 3, h = 50, $fn = 20); }
    // kelebek vida delikleri
    for (s = [1, -1]) delik([12.5, s * 54.5], M3);
  }
}

module kapak() {
  difference() {
    union() {
      translate([HX, HY, HZ1 + YUZ_PAY]) cube([HW, HD, KAPAK_T]);
      // iç dudak: kapak duvarların içine geçer
      translate([HX + DUVAR + YUZ_PAY, HY + DUVAR + YUZ_PAY, HZ1 - 3]) cube([HW - 2 * DUVAR - 2 * YUZ_PAY, HD - 2 * DUVAR - 2 * YUZ_PAY, 3 + YUZ_PAY]);
    }
    translate([HX + DUVAR + 2, HY + DUVAR + 2, HZ1 - 4]) cube([HW - 2 * DUVAR - 4, HD - 2 * DUVAR - 4, 6]);
    translate([PENCERE[0], PENCERE[1], HZ1 - 5]) cube([PENCERE[2], PENCERE[3], 10]);
  }
  // filtre cebi: pencerenin altında, filtre (5 mm) içine sıkışır
  translate([0, 0, HZ1 - 6]) difference() {
    translate([PENCERE[0] - 1.6, PENCERE[1] - 1.6, 0]) cube([PENCERE[2] + 3.2, PENCERE[3] + 3.2, 6]);
    translate([PENCERE[0], PENCERE[1], -1]) cube([PENCERE[2], PENCERE[3], 8]);
  }
}

module kanal() {
  difference() {
    union() {
      // fan üstündeki taban (alt plaka) ve hazne kapağına inen ön kısım
      translate([K_X0, -K_Y, FAN_UST]) cube([HX - K_X0, 2 * K_Y, K_UST - FAN_UST]);
      translate([HX, -K_Y, KAPAK_UST + YUZ_PAY]) cube([K_X1 - HX, 2 * K_Y, K_UST - KAPAK_UST - YUZ_PAY]);
      // fan vidalarına giden diller
      for (p = [[-120, -40.5], [-39, 40.5]]) hull() { translate([p[0], p[1], FAN_UST]) cylinder(r = 4, h = 2, $fn = 24); translate([p[0] > -80 ? p[0] : p[0] + 8, p[1] > 0 ? 30 : -30, FAN_UST]) cylinder(r = 4, h = 2, $fn = 24); }
    }
    // iç boşluk
    translate([K_X0 + 2, -K_Y + 2, FAN_UST + 2]) cube([HX - K_X0 - 2 + 0.01, 2 * K_Y - 4, K_UST - FAN_UST - 4]);
    translate([HX - 0.01, -K_Y + 2, HZ1 + KAPAK_T - 1]) cube([K_X1 - HX - 2, 2 * K_Y - 4, K_UST - HZ1 - KAPAK_T - 1]);
    // fan emiş ağzı
    translate([FAN_C[0], FAN_C[1], FAN_UST - 1]) cylinder(r = FAN_R, h = 4, $fn = 64);
    for (p = [[-120, -40.5], [-39, 40.5]]) delik(p, M3);
  }
}

module secili() { if (parca == 1) hazne(); else if (parca == 2) kapak(); else kanal(); }

if (yerlesim == 1) secili();
else if (parca == 1) translate([0, 0, -HZ0]) secili();
else rotate([180, 0, 0]) translate([0, 0, -(parca == 2 ? KAPAK_UST : K_UST)]) secili();
