# Kablo tablosu

Bu dosya robotun bütün bağlantılarını tablo olarak verir. Pin numaraları için tek kaynak `CLAUDE.md` 5.5 (B5) ve `firmware/robot/include/config.h` dosyasıdır.

Renk kuralı: kırmızı = artı, siyah = eksi (GND). Denge kabloları ince ve renklidir.

Durum: "Güç" (AŞAMA 6), "Motorlar" (AŞAMA 7), "Enkoderler" (AŞAMA 8) "Mesafe sensörleri" (AŞAMA 9) "Uçurum ve tampon" (AŞAMA 10) "Pil ölçümü" (AŞAMA 11) "Fan ve fırça" (AŞAMA 12) ve "Montaj" (AŞAMA 14) bölümleri hazır. AŞAMA 13 gövdesinde kablo yoktur.

## Güç (AŞAMA 6)

Figür: [Şekil 6.1 · 3B](../visuals/06-guc-sistemi-3b.html). Rehber: [docs/06-guc-sistemi.md](../docs/06-guc-sistemi.md).

| No | Nereden | Nereye | Kablo | Renk | Adım | Lehim noktası |
|---|---|---|---|---|---|---|
| G01 | P09 yuva B− kulağı | P11 BMS B− | 18 AWG | Siyah | 6.1 | 1 |
| G02 | P09 yuva B1 kulağı | P11 BMS B1 | 24–26 AWG | İnce renkli | 6.1 | 1 |
| G03 | P09 yuva B2 kulağı | P11 BMS B2 | 24–26 AWG | İnce renkli | 6.1 | 1 |
| G04 | P09 yuva B+ kulağı | P11 BMS B+ | 18 AWG | Kırmızı | 6.1 | 1 |
| G05 | P11 BMS P− | P16 XT60 dişi "−" | 18 AWG | Siyah | 6.2 | 2 |
| G06 | P11 BMS P+ | P16 XT60 dişi "+" | 18 AWG | Kırmızı | 6.2 | 2 |
| G07 | P16 XT60 erkek "+" | P14 sigorta girişi | 18 AWG | Kırmızı | 6.3 | 3 |
| G08 | P14 sigorta çıkışı | P15 anahtar girişi | 18 AWG | Kırmızı | 6.3 | 3 |
| G09 | P33 şarj soketi "+" (orta pim) | P15 anahtar girişi | 18 AWG | Kırmızı | 6.3 | 3 |
| G10 | P33 şarj soketi "−" | GND barası | 18 AWG | Siyah | 6.3 | 3 |
| G11 | P15 anahtar çıkışı | VBAT barası | 18 AWG | Kırmızı | 6.3 | 3 |
| G12 | P16 XT60 erkek "−" | GND barası | 18 AWG | Siyah | 6.3 | 3 |
| G13 | VBAT barası | P13 buck IN+ | 18 AWG | Kırmızı | 6.4 | 4 |
| G14 | GND barası | P13 buck IN− | 18 AWG | Siyah | 6.4 | 4 |
| G15 | P13 buck OUT+ (5,0 V) | Dupont fişi (AŞAMA 14: ESP32 5V/VIN) | 24–26 AWG | Kırmızı | 6.4 | 4 |
| G16 | P13 buck OUT− | Dupont fişi (AŞAMA 14: ESP32 GND) | 24–26 AWG | Siyah | 6.4 | 4 |

Sonraki aşamalarda VBAT barasına eklenecekler (B4): TB6612 VM (AŞAMA 7), fan ve fırça MOSFET'leri (AŞAMA 12), 100 kΩ / 33 kΩ bölücü → GPIO32 (AŞAMA 11).

Ölçüm değerleri (Adım 6.5):

| Nokta | Anahtar | Beklenen |
|---|---|---|
| VBAT barası – GND barası | Açık | 9,0–12,6 V |
| Buck OUT+ – OUT− | Açık | 4,9–5,1 V (ayar: 5,0 V) |
| VBAT barası – GND barası | Kapalı | 0 V |

DOĞRULANMADI: BMS ped dizilimi modele göre değişir. Pedlerin adını kartın üstünden oku.

## Motorlar (AŞAMA 7)

Figür: [Şekil 7.1 · 3B](../visuals/07-motorlar-3b.html). Rehber: [docs/07-motorlar.md](../docs/07-motorlar.md). Kart: kontrol kartı (ikinci P25). K01–K11 kartın alt yüzündedir.

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| K01 | ESP32 GPIO27 | TB6612 PWMA | 24–26 AWG | Sarı | 7.3 |
| K02 | ESP32 GPIO26 | TB6612 AIN2 | 24–26 AWG | Mavi | 7.3 |
| K03 | ESP32 GPIO25 | TB6612 AIN1 | 24–26 AWG | Yeşil | 7.3 |
| K04 | ESP32 GPIO14 | TB6612 BIN1 | 24–26 AWG | Yeşil | 7.3 |
| K05 | ESP32 GPIO13 | TB6612 BIN2 | 24–26 AWG | Mavi | 7.3 |
| K06 | ESP32 GPIO23 | TB6612 PWMB | 24–26 AWG | Sarı | 7.3 |
| K07 | ESP32 3V3 | TB6612 STBY | 24–26 AWG | Turuncu | 7.3 |
| K08 | TB6612 STBY | TB6612 VCC | 24–26 AWG | Turuncu | 7.3 |
| K09 | ESP32 GND | TB6612 GND (kontrol sırası) | 24–26 AWG | Siyah | 7.3 |
| K10 | 5V header sol pini | ESP32 5V (VIN) | 24–26 AWG | Kırmızı | 7.3 |
| K11 | 5V header sağ pini | ESP32 GND | 24–26 AWG | Siyah | 7.3 |
| K12 | Güç kartı VBAT barası | TB6612 VM | 18 AWG | Kırmızı | 7.4 |
| K13 | Güç kartı GND barası | TB6612 GND (güç sırası) | 18 AWG | Siyah | 7.4 |
| K14 | P24 470 µF artı bacağı | TB6612 VM | Bacak | — | 7.4 |
| K15 | P24 470 µF eksi (şeritli) bacağı | TB6612 GND | Bacak | — | 7.4 |
| K16 | Sol motor M1 | TB6612 AO1 | 24 AWG | Kırmızı | 7.1 / 7.4 |
| K17 | Sol motor M2 | TB6612 AO2 | 24 AWG | Siyah | 7.1 / 7.4 |
| K18 | Sağ motor M1 | TB6612 BO1 | 24 AWG | Kırmızı | 7.1 / 7.4 |
| K19 | Sağ motor M2 | TB6612 BO2 | 24 AWG | Siyah | 7.1 / 7.4 |
| K20 | Buck OUT+ Dupont (G15) | 5V header sol pini | Fiş | Kırmızı | 7.4 |
| K21 | Buck OUT− Dupont (G16) | 5V header sağ pini | Fiş | Siyah | 7.4 |

Her motorun M1 ile M2 pedi arasında bir P23 100 nF kondansatör vardır (Adım 7.1).

## Enkoderler (AŞAMA 8)

Figür: [Şekil 8.1 · 3B](../visuals/08-enkoder-3b.html). Rehber: [docs/08-enkoder.md](../docs/08-enkoder.md).

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| E01 | Sol enkoder C1 (A) | ESP32 GPIO34 | 24–26 AWG | Beyaz | 8.1 / 8.3 |
| E02 | Sağ enkoder C1 (A) | ESP32 GPIO36 (VP) | 24–26 AWG | Beyaz | 8.1 / 8.3 |
| E03 | Sol enkoder VCC | ESP32 3V3 | 24–26 AWG | Turuncu | 8.1 / 8.3 |
| E04 | Sağ enkoder VCC | ESP32 3V3 | 24–26 AWG | Turuncu | 8.1 / 8.3 |
| E05 | Sol enkoder GND | TB6612 GND (kontrol sırası) | 24–26 AWG | Siyah | 8.1 / 8.3 |
| E06 | Sağ enkoder GND | TB6612 GND (kontrol sırası) | 24–26 AWG | Siyah | 8.1 / 8.3 |
| E07 | P22 10 kΩ (GPIO34) ön bacağı | ESP32 3V3 | 24–26 AWG | Turuncu | 8.3 |
| E08 | P22 10 kΩ (GPIO36) ön bacağı | ESP32 3V3 | 24–26 AWG | Turuncu | 8.3 |
| E09 | P22 10 kΩ (GPIO34) arka bacağı | GPIO34 soket pini | Kalaylı tel | — | 8.3 |
| E10 | P22 10 kΩ (GPIO36) arka bacağı | GPIO36 soket pini | Kalaylı tel | — | 8.3 |

Enkoder C2 (B) pedi boş kalır.

## Mesafe sensörleri (AŞAMA 9)

Figür: [Şekil 9.1 · 3B](../visuals/09-mesafe-sensorleri-3b.html). Rehber: [docs/09-mesafe-sensorleri.md](../docs/09-mesafe-sensorleri.md).

Kartın ön kenarında 3 sütun × 5 satır delik. Sütun: SOL, ÖN, SAĞ. Satır (kenardan içe): VIN, GND, XSHUT, SDA, SCL.

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| T01 | VL53L0X ×3 VIN | VIN satırı, kendi sütunu | 24–26 AWG | Turuncu | 9.2 / 9.3 |
| T02 | VL53L0X ×3 GND | GND satırı, kendi sütunu | 24–26 AWG | Siyah | 9.2 / 9.3 |
| T03 | VL53L0X ×3 XSHUT | XSHUT satırı, kendi sütunu | 24–26 AWG | Gri | 9.2 / 9.3 |
| T04 | VL53L0X ×3 SDA | SDA satırı, kendi sütunu | 24–26 AWG | Mor | 9.2 / 9.3 |
| T05 | VL53L0X ×3 SCL | SCL satırı, kendi sütunu | 24–26 AWG | Camgöbeği | 9.2 / 9.3 |
| T06–T09 | VIN, GND, SDA, SCL satırları | Satırın 3 deliği birbirine (alt yüz) | Kalaylı tel | — | 9.3 |
| T10 | VIN satırı | ESP32 3V3 | 24–26 AWG | Turuncu | 9.3 |
| T11 | GND satırı | ESP32 GND (A sırası) | 24–26 AWG | Siyah | 9.3 |
| T12 | SDA satırı | ESP32 GPIO21 | 24–26 AWG | Mor | 9.3 |
| T13 | SCL satırı | ESP32 GPIO22 | 24–26 AWG | Camgöbeği | 9.3 |
| T14 | XSHUT, SOL | ESP32 GPIO17 (adres 0x31) | 24–26 AWG | Gri | 9.3 |
| T15 | XSHUT, ÖN | ESP32 GPIO16 (adres 0x30) | 24–26 AWG | Gri | 9.3 |
| T16 | XSHUT, SAĞ | ESP32 GPIO4 (adres 0x32) | 24–26 AWG | Gri | 9.3 |

Modülün GPIO1 deliği boş kalır.

## Uçurum ve tampon (AŞAMA 10)

Figür: [Şekil 10.1 · 3B](../visuals/10-ucurum-ve-tampon-3b.html). Rehber: [docs/10-ucurum-ve-tampon.md](../docs/10-ucurum-ve-tampon.md).

Kartın sol ön kenarında 4 sütun × 3 satır delik. Sütun: uçurum SOL, uçurum SAĞ, tampon SOL, tampon SAĞ. Satır (kenardan içe): V (3V3), G (GND), S (sinyal). TCRT5000 3V3 ile beslenir (S1, ÖNERİ).

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| U01 | TCRT5000 ×2 VCC | V satırı, kendi sütunu | 24–26 AWG | Turuncu | 10.1 / 10.3 |
| U02 | TCRT5000 ×2 GND | G satırı, kendi sütunu | 24–26 AWG | Siyah | 10.1 / 10.3 |
| U03 | TCRT5000 ×2 DO | S satırı, kendi sütunu | 24–26 AWG | Pembe | 10.1 / 10.3 |
| U04 | Mikro switch ×2 C | G satırı, kendi sütunu | 24–26 AWG | Siyah | 10.2 / 10.3 |
| U05 | Mikro switch ×2 NO | S satırı, kendi sütunu | 24–26 AWG | Kahverengi | 10.2 / 10.3 |
| U06 | V satırı (2 delik) | Birbirine (alt yüz) | Kalaylı tel | — | 10.3 |
| U07 | G satırı (4 delik) | Birbirine (alt yüz) | Kalaylı tel | — | 10.3 |
| U08 | V satırı | ESP32 3V3 | 24–26 AWG | Turuncu | 10.3 |
| U09 | G satırı | ESP32 GND (A sırası) | 24–26 AWG | Siyah | 10.3 |
| U10 | S, uçurum SOL | ESP32 GPIO35 | 24–26 AWG | Pembe | 10.3 |
| U11 | S, uçurum SAĞ | ESP32 GPIO39 (VN) | 24–26 AWG | Pembe | 10.3 |
| U12 | S, tampon SOL | ESP32 GPIO18 | 24–26 AWG | Kahverengi | 10.3 |
| U13 | S, tampon SAĞ | ESP32 GPIO19 | 24–26 AWG | Kahverengi | 10.3 |

Switch'in NC ucu ve modülün AO pini boş kalır.

## Pil ölçümü (AŞAMA 11)

Figür: [Şekil 11.1 · 3B](../visuals/11-pil-olcumu-3b.html). Rehber: [docs/11-pil-olcumu.md](../docs/11-pil-olcumu.md).

Bölücü ESP32 soketinin arkasında, tek sırada durur: 33 kΩ (sol) ve 100 kΩ (sağ). 100 nF arka sırada durur (ÖNERİ).

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| B01 | 33 kΩ sağ bacağı | 100 kΩ sol bacağı (orta düğüm) | Kalaylı tel | — | 11.3 |
| B02 | 100 nF sol bacağı | 33 kΩ sol bacağı (GND ucu) | Kalaylı tel | — | 11.3 |
| B03 | 100 nF sağ bacağı | 33 kΩ sağ bacağı (orta düğüm) | Kalaylı tel | — | 11.3 |
| B04 | Orta düğüm | ESP32 GPIO32 | 24–26 AWG | Açık yeşil | 11.3 |
| B05 | 100 kΩ sağ bacağı | 470 µF artı bacağı (VBAT) | 24–26 AWG | Kırmızı | 11.3 |
| B06 | 33 kΩ sol bacağı | ESP32 GND (B sırası) | 24–26 AWG | Siyah | 11.3 |

## Fan ve fırça (AŞAMA 12)

Figür: [Şekil 12.1 · 3B](../visuals/12-fan-ve-firca-3b.html). Rehber: [docs/12-fan-ve-firca.md](../docs/12-fan-ve-firca.md).

İki MOSFET kanalı güç kartının arka boş bölgesinde durur (ÖNERİ). Fan kanalı solda (GPIO33), fırça kanalı sağda (GPIO5). M01–M13 her kanalda aynıdır; M13 sadece fan kanalındadır.

| No | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| M01 | Sinyal deliği (arka sıra) | Kapı girişi | 24–26 AWG | Sarı (fan), açık yeşil (fırça) | 12.2 |
| M02 | 100 Ω sol bacağı | Kapı girişi | Kalaylı tel | — | 12.2 |
| M03 | 100 Ω sağ bacağı | 10 kΩ üst bacağı | Kalaylı tel | — | 12.2 |
| M04 | 10 kΩ üst bacağı | MOSFET G | 24–26 AWG | Sarı veya açık yeşil | 12.2 |
| M05 | 10 kΩ alt bacağı | MOSFET S | 24–26 AWG | Siyah | 12.2 |
| M06 | MOSFET D | 1N5819 anot | Kalaylı tel | — | 12.2 |
| M07 | 1N5819 anot | Yük eksi deliği | Kalaylı tel | — | 12.2 |
| M08 | 1N5819 katot (bant) | Yük artı deliği | Kalaylı tel | — | 12.2 |
| M09 | Yük eksi deliği | Arka sıra yük eksi deliği | 18 AWG | Siyah | 12.2 |
| M10 | Yük artı deliği | Arka sıra yük artı deliği | 18 AWG | Kırmızı | 12.2 |
| M11 | MOSFET S | GND barası | 18 AWG | Siyah | 12.2 |
| M12 | Yük artı deliği | VBAT barası | 18 AWG | Kırmızı | 12.2 |
| M13 | GND kablo deliği (fan kanalı) | 10 kΩ alt bacağı | 24–26 AWG | Siyah | 12.2 |
| M14 | ESP32 GPIO33 | Fan kanalı sinyal deliği | 24–26 AWG | Sarı | 12.3 |
| M15 | ESP32 GPIO5 | Fırça kanalı sinyal deliği | 24–26 AWG | Açık yeşil | 12.3 |
| M16 | ESP32 GND | Fan kanalı GND kablo deliği | 24–26 AWG | Siyah | 12.3 |
| M17 | P17 fan kırmızı (+) | Fan kanalı arka yük artı deliği | Fan kablosu | Kırmızı | 12.3 |
| M18 | P17 fan siyah (−) | Fan kanalı arka yük eksi deliği | Fan kablosu | Siyah | 12.3 |
| M19 | P18 fırça motoru + ucu | Fırça kanalı arka yük artı deliği | 24–26 AWG | Kırmızı | 12.3 |
| M20 | P18 fırça motoru − ucu | Fırça kanalı arka yük eksi deliği | 24–26 AWG | Siyah | 12.3 |

Kapı devresi (B5 notu): 100 Ω seri, 10 kΩ GND'ye. Yüke ters paralel 1N5819.

## Montaj (AŞAMA 14)

Figür: [Şekil 14.1 · 3B](../visuals/14-ana-kart-3b.html). Rehber: [docs/14-ana-kart-ve-montaj.md](../docs/14-ana-kart-ve-montaj.md).

Koordinatlar mm'dir: x robotun önüne, y soluna doğru artar. Delikler ara kattadır (`hardware/cad/olculer.scad`, `KABLO_DELIK`). Kablolar ara kat ile pertinaks arasındaki 6 mm boşlukta yürür. Boylar hesaptır (DOĞRULANMADI); gerçek robotta ölç.

### Kablo demetleri

| Demet | Kablolar | Nereden | Delik (x, y, çap) | Nereye | Boy (yaklaşık) | Adım |
|---|---|---|---|---|---|---|
| H1 | G01–G04 | P09 pil yuvası | Arka sağ (−56, −62, 14) | Güç kartı, P11 BMS | 30 cm (uzatılır) | 14.3 / 14.4 |
| H2 sol | K16–K17, E01, E03, E05 | Sol N20 motor | Orta sol (15, 58, 10) | Kontrol kartı, TB6612 ve enkoder fişi | 20 cm motor, 30 cm enkoder | 14.4 |
| H2 sağ | K18–K19, E02, E04, E06 | Sağ N20 motor | Orta sağ (15, −58, 10) | Kontrol kartı, TB6612 ve enkoder fişi | 20 cm motor, 30 cm enkoder | 14.4 |
| H3 sol | U01–U05 (sol) | Sol TCRT5000, sol switch | Ön sol (88, 50, 10) | Kontrol kartı, uçurum ve tampon delikleri | 20 cm | 14.4 |
| H3 sağ | U01–U05 (sağ) | Sağ TCRT5000, sağ switch | Ön sağ (88, −50, 10) | Kontrol kartı, uçurum ve tampon delikleri | 20 cm | 14.4 |
| H5 | M17–M18 | P17 fan | Arka sağ (−56, −62, 14) | Güç kartı, fan kanalı yük delikleri | 25 cm | 14.4 |
| H6 | M19–M20 | P18 fırça motoru | Arka sol (−56, 62, 14) | Güç kartı, fırça kanalı yük delikleri | 30 cm | 14.4 |
| — | T01–T05 | VL53L0X ×3 | Delik yok (ara kat üstünde) | Kontrol kartı, ön kenar | 15 cm | 14.5 |

### Pil kablosu ekleri

| No | Kablo | Ek | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| H1-E1 | G01 (B−) | 20 cm | 18 AWG | Siyah | 14.3 |
| H1-E2 | G02 (B1) | 20 cm | 24–26 AWG | İnce renkli | 14.3 |
| H1-E3 | G03 (B2) | 20 cm | 24–26 AWG | İnce renkli | 14.3 |
| H1-E4 | G04 (B+) | 20 cm | 18 AWG | Kırmızı | 14.3 |

Ek yöntemi: Adım 4.6 (uç uca lehim + makaron). Fiş veya iki ucu lehimli kablo delikten geçmezse kabloyu deliğin altında kes, geçir ve aynı yöntemle ekle. Eki `<demet>-E<n>` diye numarala ve bu tabloya ekle.

### ESP32 pin listesi (süreklilik testi, Adım 14.1)

B5 tablosunun her pini burada bir kabloya bağlanır. Ölçüm: multimetre süreklilikte, bir uç ESP32 soket deliğinde, öteki uç "Ölç" sütunundaki noktada.

| GPIO | Görev | Kablo | Ölç |
|---|---|---|---|
| 25 | TB6612 AIN1 | K03 | TB6612 AIN1 pini |
| 26 | TB6612 AIN2 | K02 | TB6612 AIN2 pini |
| 27 | TB6612 PWMA | K01 | TB6612 PWMA pini |
| 14 | TB6612 BIN1 | K04 | TB6612 BIN1 pini |
| 13 | TB6612 BIN2 | K05 | TB6612 BIN2 pini |
| 23 | TB6612 PWMB | K06 | TB6612 PWMB pini |
| 34 | Sol enkoder A | E01, E09 | Sol enkoder fişi C1 |
| 36 | Sağ enkoder A | E02, E10 | Sağ enkoder fişi C1 |
| 35 | Sol uçurum | U10 | Sol TCRT5000 DO |
| 39 | Sağ uçurum | U11 | Sağ TCRT5000 DO |
| 32 | Pil voltajı | B04 | 100 kΩ / 33 kΩ orta düğüm |
| 21 | I2C SDA | T12 | Üç VL53L0X SDA |
| 22 | I2C SCL | T13 | Üç VL53L0X SCL |
| 16 | VL53L0X ön XSHUT | T15 | Ön sensör XSHUT |
| 17 | VL53L0X sol XSHUT | T14 | Sol sensör XSHUT |
| 4 | VL53L0X sağ XSHUT | T16 | Sağ sensör XSHUT |
| 18 | Sol tampon | U12 | Sol switch NO |
| 19 | Sağ tampon | U13 | Sağ switch NO |
| 33 | Fan MOSFET kapısı | M14 | Fan kanalı sinyal deliği |
| 5 | Fırça MOSFET kapısı | M15 | Fırça kanalı sinyal deliği |
| 0 | BOOT düğmesi | — | Kart üstünde, kablo yok |
| 2 | Kart LED'i | — | Kart üstünde, kablo yok |
| 3V3 | Besleme | K07, K08, E03–E04, E07–E08, T10, U08 | TB6612 STBY ve VCC, enkoder VCC, VL53L0X VIN, TCRT5000 VCC |
| 5V (VIN) | Besleme | G15, K10, K20 | Buck OUT+ |
| GND | Ortak eksi | G16, K09, K11, K21, T11, U09, M16 | Buck OUT−, TB6612 GND, GND barası |

Kısa devre ölçümü (bip OLMAMALI): VBAT–GND, buck OUT+–OUT−, VIN–GND, 3V3–GND.


## Servo bacak, isteğe bağlı (AŞAMA 17)

Pin değişmez. PCA9685 aynı I2C hattını (GPIO21, GPIO22) kullanır. Adres 0x40, VL53L0X adresleriyle (0x30–0x32) çakışmaz. Figür: `visuals/17-servo-3b.html`.

| Kod | Nereden | Nereye | Kablo | Renk | Adım |
|---|---|---|---|---|---|
| J-I2C | 5 pin erkek header | Sensör sütunlarının sağı; VIN, GND, SDA, SCL satırlarına köprü (XSHUT boş) | Kalaylı tel | — | 17.5 |
| S01 | J-I2C VIN (3V3) | PCA9685 VCC | Dupont dişi-dişi | Turuncu | 17.6 |
| S02 | J-I2C GND | PCA9685 GND | Dupont dişi-dişi | Siyah | 17.6 |
| S03 | J-I2C SDA (GPIO21) | PCA9685 SDA | Dupont dişi-dişi | Mor | 17.6 |
| S04 | J-I2C SCL (GPIO22) | PCA9685 SCL | Dupont dişi-dişi | Camgöbeği | 17.6 |
| S05 | Servo buck OUT+ (5,0 V) | PCA9685 V+ vidalı soket | 22 AWG veya kalın | Kırmızı | 17.6 |
| S06 | Servo buck OUT− | PCA9685 GND vidalı soket | 22 AWG veya kalın | Siyah | 17.6 |
| S07 | Servo buck IN+ | Masada adaptör; robotta VBAT (anahtardan sonra) | 22 AWG veya kalın | Kırmızı | 17.6 |
| S08 | Servo buck IN− | Masada adaptör; robotta GND barası | 22 AWG veya kalın | Siyah | 17.6 |
