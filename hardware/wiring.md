# Kablo tablosu

Bu dosya robotun bütün bağlantılarını tablo olarak verir. Pin numaraları için tek kaynak `CLAUDE.md` 5.5 (B5) ve `firmware/robot/include/config.h` dosyasıdır.

Renk kuralı: kırmızı = artı, siyah = eksi (GND). Denge kabloları ince ve renklidir.

Durum: sadece "Güç" bölümü hazır (AŞAMA 6). Diğer bölümler AŞAMA 7–14'te eklenir.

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
