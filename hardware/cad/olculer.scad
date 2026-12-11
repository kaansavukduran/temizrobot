// Örümcek Temizlik Robotu · ortak ölçüler (mm).
// Eksenler: x = robotun önü, y = robotun solu, z = yukarı. z = 0 zemin.
// Bu sayılar visuals/3b/robot.js ile aynıdır. Birini değiştirirsen ötekini de değiştir.
// Kontrol: node hardware/src/check-cad.mjs

R_GOVDE   = 140;    // gövde yarıçapı (çap 280 mm, B1)
H_EN_COK  = 90;     // en büyük yükseklik (9 cm, B1)

// G1 taban plakası
TABAN_Z   = 10;     // plakanın alt yüzü (zemin boşluğu)
TABAN_T   = 4;      // kalınlık
TABAN_UST = TABAN_Z + TABAN_T;   // 14
TEK_X     = 26;     // tekerlek yuvasının yarı genişliği
TEK_Y     = 100;    // tekerlek yuvasının iç kenarı
ARALIK    = [[40, 62], [40, -62], [-75, 70], [-75, -70]];   // P30 aralık parçası delikleri
EMIS_Y    = [-40, -10, 20];        // emiş yarıkları (y alt kenarı)
FIRCA_MIL = [103, 52];             // P18 fırça motoru mili (AŞAMA 15: uçurum sensörü yerleşimi için 26,8°)
SARHOS    = [66, 0];               // P05 sarhoş teker merkezi (AŞAMA 15: uçurum sensörlerinin arkasında)
UCURUM    = [80, 98];              // P07 uçurum sensörü göz noktası (x, ±y): tekerleklerin önünde (AŞAMA 15)
UCURUM_VIDA = 17.5;                // P07 kart vidası gözün bu kadar arkasında (x yönünde)
UCURUM_KABLO = [52, 86];           // P07 kablo deliği (x, ±y), switch tutucusunun dışında
PIL       = [58, -39, 61, 78];     // P09 pil yuvası tabanı [x, y, gen, der] (AŞAMA 14)
SWITCH_A  = 50;                    // P08 tampon switch açısı ± (AŞAMA 15: fırça yatağına yer açar)
TAMPON_KILAVUZ_A = 40;             // G4 kılavuz dilleri ±

// G2 ara kat
ARA_Z     = 62;     // ara katın alt yüzü
ARA_T     = 3;
ARA_UST   = ARA_Z + ARA_T;       // 65
ARA_R     = 126;
KABLO_DELIK = [[-56, 62, 7], [-56, -62, 7],    // arka: pil, fan, fırça → güç kartı (14 mm: iki demet)
               [15, 58, 5], [15, -58, 5],      // orta: motor ve enkoder → kontrol kartı (AŞAMA 14)
               [88, 50, 5], [88, -50, 5]];     // ön: uçurum ve tampon → kontrol kartı (AŞAMA 14)
KART_DELIK = [[-104.5, -42.5], [-104.5, 42.5], [-41.5, -42.5], [-41.5, 42.5],
              [-26.5, -31.5], [58.5, -31.5], [-26.5, 31.5], [58.5, 31.5]];   // pertinaks ayakları
TOF_A     = [-40, 0, 40];          // P06 mesafe sensörleri açıları
TOF_R     = 117;

// G3 kabuk
KABUK_Z0  = 66;     // kenarın alt yüzü (ara katın 1 mm üstü)
KABUK_R   = 137;    // kubbe yarıçapı
KABUK_H   = 20.4;   // kubbe yüksekliği: tepe = KABUK_Z0 + 3 + KABUK_H = 89,4
KABUK_T   = 1.8;    // duvar kalınlığı
DIKME_R   = 110;    // dört dikmenin yarıçapı (45°, 135°, 225°, 315°)
DIKME_CAP = 3;      // dikme yarıçapı
BACAK_A   = [27, -27, 82, -82, 116, -116, 150, -150];   // ±27 = yan fırça kolu (fırça 26,8°'de)

// Vida delikleri
M3 = 3.4;  M3_KILAVUZ = 2.6;  M2 = 2.2;  M2_KILAVUZ = 1.7;

// Kubbe yüzeyi: düz tepeli profil (üstel 4).
function kubbe_f(r) = sqrt(max(0, 1 - pow(r / KABUK_R, 4)));
function kubbe_z(r) = KABUK_Z0 + 3 + KABUK_H * kubbe_f(r);

// Bacak noktaları [r, z, yarıçap]: kalça, diz, bilek, ayak.
// Kalça kubbeye, ayak kenara 0,2–0,3 mm boşlukla yaklaşır (yapıştırıcı payı). Aradaki çubuklar kubbeye girmez.
// Tepe 90 mm'yi geçmez. Kontrol: hardware/src/check-cad.mjs (en yüksek nokta) ve 3B denetim (iç içe geçme).
function bacak_w(a) = abs(a) == BACAK_A[0] ? 2.2 : 2.0;
function bacak_nokta(a) = let(w = bacak_w(a)) [
  [110,   kubbe_z(110) + w * 1.2,      w],
  [120,   kubbe_z(120) + w * 0.9 + 1,  w * 0.9],
  [135,   kubbe_z(135) + w * 0.75 + 7, w * 0.75],
  [138.4, KABUK_Z0 + 3 + w * 0.6 + 0.3, w * 0.6]];
