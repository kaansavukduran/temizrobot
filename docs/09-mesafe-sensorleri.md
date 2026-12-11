# 09 · Mesafe sensörleri

Bu aşamada üç VL53L0X mesafe sensörünü kontrol kartına bağlarsın. Sensörler önde, solda ve sağda engeli mm olarak ölçer. Robot bu sayılarla duvara çarpmadan döner (AŞAMA 15).

Sonuç: seri ekranda üç ayrı mm değeri görünür. Sensörün önüne karton tutunca değer düşer.

Robotun neresindesin: AŞAMA 8'de enkoderleri bağladın. Bu aşama aynı karta 15 delik, alt yüz kabloları ve üç sensör ekler. Sensörler şimdilik karton bir tutucuda durur. AŞAMA 14'te gövdeye taşınır.

Bu aşamadaki geçici tutucuyu kalıcı parçalarla karıştırma. [Üç sensör tutucusu](../baski/#G7) ara kata takılır.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 9.1 · 3B | [09-mesafe-sensorleri-3b.html](../visuals/09-mesafe-sensorleri-3b.html) | AŞAMA 7–8 kartı hazır durur. Montaj sırası 9.1–9.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 9.1 · Mesafe sensörleri 3B](../visuals/png/09-mesafe-sensorleri.png)

## Terimler

| Terim | Anlamı |
|---|---|
| VL53L0X | Işıkla uzaklık ölçen küçük sensör. Görünmez kızılötesi ışık gönderir. Işığın dönüş süresinden uzaklığı bulur. |
| ToF (time of flight: uçuş süresi) | Işığın gidip dönme süresi. Sensör bu süreyi uzaklığa çevirir. |
| I2C | İki telle (SDA veri, SCL saat) çok cihazı konuşturma yöntemi. Her cihazın bir adresi vardır. |
| Adres | I2C hattında bir cihazın numarası. Örnek: 0x30. "0x" sayının on altılık yazıldığını gösterir. |
| XSHUT | Sensörün kapatma pini. LOW iken sensör kapalıdır. |
| Kalay köprü | Alt yüzde yan yana iki deliği birleştiren kalaylı tel. |

## Neden üç sensör sırayla açılır

Üç sensör fabrikadan aynı adresle (0x29) gelir. Aynı adresli iki cihaz aynı hatta konuşamaz. Program bu yüzden şu sırayı uygular:

1. Üç sensörün XSHUT pinini LOW yapar. Üçü de kapanır.
2. Ön sensörü açar. Ona 0x30 adresini verir.
3. Sol sensörü açar. Ona 0x31 adresini verir.
4. Sağ sensörü açar. Ona 0x32 adresini verir.

Adres sensörün belleğinde kalmaz. Her açılışta program bu sırayı yeniden yapar.

## Hazırlık

GEREKENLER

- Parçalar: P06 VL53L0X ×3, P28 ince kablo (turuncu, siyah, mor, camgöbeği, gri; her renkten 3 × 15 cm), kalaylı tel.
- Aletler: A01–A07.
- Ev malzemesi: köpük veya sert karton blok (yaklaşık 9 × 1,2 × 1,4 cm), çift taraflı bant, beyaz karton (yaklaşık 4 × 5 cm).
- Süre: toplam 2,5 saat.

1. Güç kartının anahtarını kapat.
2. XT60'ı ayır.
3. ESP32'yi soketten çıkar.

BAŞARI KONTROLÜ

- Kartta güç yok. ESP32 kutusunda.

OLMAZSA

1. XT60 ayrılmıyorsa: iki gövdeden tut ve düz çek. Kablodan çekme.

NEDEN

Lehim sırasında kartta güç olmamalı (KD-03, KD-04).

## Adım 9.1 · Sensör tutucu

> UYARI · Sensörün camına parmakla dokunma. Yağ ölçümü bozar.

GEREKENLER

- P06 ×3, karton blok, çift taraflı bant, kalem.
- Süre: 15 dakika.

1. Figürde 9.1 düğmesine bas.
2. Her modülün arkasına kalemle adını yaz: SOL, ÖN, SAĞ.
3. Sensörün üstündeki koruyucu filmi çıkar. Film genelde sarı veya turuncudur.
4. Bloğun ön yüzüne üç parça çift taraflı bant yapıştır.
5. Modülleri banda yapıştır: soldan sağa SOL, ÖN, SAĞ.
6. Delik sırası yukarıda kalsın. Delikler bloğun üst yüzünü 1–2 mm aşsın.

BAŞARI KONTROLÜ

- Üç modül dik durur. Sensör yongaları aynı yöne bakar.
- Delikler bloğun üstünde açıkta.

OLMAZSA

1. Film çıkmıyorsa: cımbızla kenarından kaldır. Yongaya bastırma.

NEDEN

Sensör yatarsa tavanı veya masayı ölçer. Delikler açıkta kalınca kabloyu arkadan lehimlersin.

## Adım 9.2 · Sensör kabloları (lehim noktası 2)

> UYARI · HV-01: Havyayı standında tut. · GZ-01: Gözlük tak. · Modül deliklerine 3 saniyeden uzun ısı verme.

GEREKENLER

- P28 ince kablo: her modül için turuncu, siyah, camgöbeği, mor, gri (15 cm).
- A01, A02, A03, A05, A07.
- Süre: 40 dakika.

Modülün delik sırası (soldan, DOĞRULANMADI: kartın yazısına uy):

| Delik | Kablo rengi | Görev |
|---|---|---|
| VIN | Turuncu | Besleme 3,3 V |
| GND | Siyah | Toprak (eksi) |
| SCL | Camgöbeği | I2C saat |
| SDA | Mor | I2C veri |
| GPIO1 | — | Boş kalır |
| XSHUT | Gri | Kapatma pini |

1. Figürde 9.2 düğmesine bas.
2. Kartın üstündeki delik yazılarını oku.
3. Kablo uçlarını 3 mm soy ve kalayla.
4. Turuncu kabloyu VIN deliğine arkadan tak ve lehimle.
5. Siyah kabloyu GND deliğine lehimle.
6. Camgöbeği kabloyu SCL deliğine lehimle.
7. Mor kabloyu SDA deliğine lehimle.
8. Gri kabloyu XSHUT deliğine lehimle.
9. GPIO1 deliğini boş bırak.
10. İki modülde 3–9. maddeleri tekrarla.

BAŞARI KONTROLÜ

- Her kablonun iki ucu arasında bip VAR.
- VIN ile GND arasında bip YOK.
- Komşu iki delik arasında bip YOK.

OLMAZSA

1. Komşu delikler bip veriyorsa: aradaki lehim köprüsünü havya ucuyla ayır. Gerekirse lehim pompası kullan.
2. Modülün delik yazısı farklıysa: bu tablodaki adlara göre bağla, sıraya göre değil.

NEDEN

Kabloyu doğrudan lehimlemek gevşemeyi önler. Robot titrer; Dupont fişleri titreşimde çıkabilir (ÖNERİ).

## Adım 9.3 · Kart delikleri ve alt yüz (lehim noktası 3)

> UYARI · KD-03: Kartta güç yok. · KD-09: Turuncu sadece 3V3, siyah sadece GND.

GEREKENLER

- P28 ince kablo, kalaylı tel.
- A01, A02, A06, A07.
- Süre: 50 dakika.

Kartın ön kenarında 3 sütun × 5 satır delik kullanılır. Sütun bir sensördür: soldan SOL, ÖN, SAĞ. Sütunlar arasında 2 boş delik kalır. Satır bir sinyaldir: kenardan içe VIN, GND, XSHUT, SDA, SCL.

Bağlantı tablosu:

| No | Nereden | Nereye | Renk |
|---|---|---|---|
| T01 | Üç sensörün VIN kablosu | VIN satırı, kendi sütunu | Turuncu |
| T02 | Üç sensörün GND kablosu | GND satırı, kendi sütunu | Siyah |
| T03 | Üç sensörün XSHUT kablosu | XSHUT satırı, kendi sütunu | Gri |
| T04 | Üç sensörün SDA kablosu | SDA satırı, kendi sütunu | Mor |
| T05 | Üç sensörün SCL kablosu | SCL satırı, kendi sütunu | Camgöbeği |
| T06 | VIN satırı: 3 delik | Birbirine (alt yüz) | Kalaylı tel |
| T07 | GND satırı: 3 delik | Birbirine (alt yüz) | Kalaylı tel |
| T08 | SDA satırı: 3 delik | Birbirine (alt yüz) | Kalaylı tel |
| T09 | SCL satırı: 3 delik | Birbirine (alt yüz) | Kalaylı tel |
| T10 | VIN satırı, sol delik | ESP32 3V3 | Turuncu |
| T11 | GND satırı, sol delik | ESP32 GND (A sırası) | Siyah |
| T12 | SDA satırı, sol delik | ESP32 GPIO21 | Mor |
| T13 | SCL satırı, sol delik | ESP32 GPIO22 | Camgöbeği |
| T14 | XSHUT, SOL sütunu | ESP32 GPIO17 | Gri |
| T15 | XSHUT, ÖN sütunu | ESP32 GPIO16 | Gri |
| T16 | XSHUT, SAĞ sütunu | ESP32 GPIO4 | Gri |

1. Figürde 9.3 düğmesine bas.
2. Kabloları T01–T05 tablosuna göre deliklere üstten tak.
3. Kabloları alt yüzden lehimle.
4. "Kartı saydam yap" düğmesine bas.
5. Kartı ters çevir.
6. T06–T09 kalay köprülerini lehimle. XSHUT satırını birleştirme.
7. T10–T16 kablolarını sırayla lehimle.

BAŞARI KONTROLÜ

- Her satırda iki uç arasında bip VAR.
- Üç XSHUT deliği arasında bip YOK.
- 3V3 ile GND arasında bip YOK.
- GPIO21 ile GPIO22 arasında bip YOK.

OLMAZSA

1. XSHUT delikleri birbirine bip veriyorsa: XSHUT satırında kalay köprü var. Köprüyü kes.
2. 3V3–GND bip veriyorsa: turuncu ve siyah kablo yer değiştirmiş. Modül deliğinden başlayarak ölç.

NEDEN

VIN, GND, SDA ve SCL üç sensörde ortaktır (I2C hattı). XSHUT her sensörde ayrıdır: program her sensörü ayrı açar. Sensörler 3V3 ile beslenir (B4). Pinler B5 tablosundan gelir.

## Adım 9.4 · Adres verme

> UYARI · S6: Seri ekran için USB takılıyken güç kartının 5V Dupont fişlerini header'dan çıkar.

GEREKENLER

- Program: `firmware/tests/tof`. USB kablosu.
- Süre: 15 dakika.

1. ESP32'yi soketlere tak.
2. 5V Dupont fişlerini header'dan çıkar.
3. USB'yi tak.
4. `firmware/tests/tof` klasöründe programı yükle (`pio run -t upload`).
5. Seri ekranı aç (115200).
6. EN düğmesine bas. Program baştan başlar.
7. "Calisan sensor: 3 / 3" satırını oku.
8. "I2C tarama" satırını oku.

BAŞARI KONTROLÜ

- Ekran "Calisan sensor: 3 / 3" yazar.
- Tarama satırı 0x30, 0x31 ve 0x32 adreslerini gösterir.

OLMAZSA

1. "0 / 3" ise: SDA ve SCL kabloları yer değiştirmiş olabilir. T12 ve T13'ü kontrol et. 3V3 hattında 3,3 V ölç.
2. Bir sensör eksikse: o sensörün XSHUT kablosunu (T14–T16) kontrol et.
3. Tarama 0x29 gösteriyorsa: bir sensörün XSHUT pini bağlı değil. Sensör hep açık kalır ve adres alamaz.
4. Hiçbir sensör açılmıyorsa: `config.h` içinde `TOF_XSHUT_DRIVE` değerini 1 yap. Yeniden yükle. Bazı modüllerde XSHUT çekme direnci yoktur (DOĞRULANMADI).
5. Değerler arada "----" oluyorsa: `I2C_FREQ_HZ` değerini 100000 yap. Kabloları kısalt.

NEDEN

Tarama hattaki adresleri sayar. Üç farklı adres, üç sensörün ayrı konuştuğunu gösterir.

## Adım 9.5 · Ölçüm testi

> UYARI · Sensörün ışığı görünmezdir ve göze zararsız sınıftadır (Class 1). Yine de yakından içine bakma.

GEREKENLER

- Beyaz karton, cetvel.
- Süre: 15 dakika.

1. Tutucuyu masanın kenarına koy. Sensörler boş alana baksın.
2. Seri ekrandaki satırı oku: "sol .... mm | on .... mm | sag .... mm".
3. Kartonu ÖN sensörün önüne 20 cm uzağa tut.
4. Ön değeri cetvel ile karşılaştır.
5. Kartonu 10 cm'ye yaklaştır.
6. Kartonu SOL sensörün önüne tut.
7. Kartonu SAĞ sensörün önüne tut.
8. `s` gönder. Tarama satırı yeniden yazılır.

BAŞARI KONTROLÜ

- Üç sensör ayrı değer verir.
- Karton yaklaşınca sadece önündeki sensörün değeri düşer.
- 20 cm'de değer 180–220 mm arasındadır.
- Ön değer 150 mm altına inince satır sonunda "ENGEL" yazar ve kart LED'i yanar.

OLMAZSA

1. Değer hep 1200+ ise: koruyucu film hâlâ üstünde olabilir. Filmi çıkar.
2. Yanlış sensörün değeri düşüyorsa: XSHUT kabloları yer değiştirmiş. T14–T16'yı kontrol et. Ya da modülleri tutucuda doğru sıraya koy.
3. Değer 30–50 mm hep sabitse: sensörün önünde bir engel var (bant, kablo, tutucu kenarı). Önünü aç.
4. Değer çok dalgalanıyorsa: parlak veya siyah yüzey ışığı az yansıtır. Beyaz kartonla dene.

NEDEN

Bu test kabul ölçütünü doğrular. Robot ileride bu üç sayıyla engelden kaçar ve duvarı takip eder.

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `TOF_OBSTACLE_MM` | 150 | Robot engele çok yaklaşıyorsa artır. Erken dönüyorsa azalt. |
| `TOF_WALL_MM` | 80 | Duvar takibinde (AŞAMA 15) duvara olan hedef uzaklık. |
| `TOF_MAX_MM` | 1200 | Bu değerin üstü "engel yok" sayılır. Değiştirme. |
| `TOF_TIMING_US` | 33000 | Ölçüm süresi. Kısaltırsan ölçüm hızlanır ama dalgalanır. |
| `TOF_XSHUT_DRIVE` | 0 | Sensör açılmıyorsa 1 yap (Adım 9.4 OLMAZSA 4). |
| `I2C_FREQ_HZ` | 400000 | Kablolar uzun veya ölçüm kopuyorsa 100000 yap. |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 9):

- [ ] Seri ekranda üç sensör ayrı mm değeri veriyor.
- [ ] Sensörün önü elle kapatılınca değer düşüyor.

Bu ölçütleri sen ölçersin. Tamamsa AŞAMA 10'a geç. Tutucuyu AŞAMA 14'e kadar sakla.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| VL53L0X varsayılan adresi 0x29, adres her açılışta yeniden verilir, ölçüm alanı yaklaşık 25°, ışık 940 nm, Class 1 lazer. | Resmî belge | STMicroelectronics VL53L0X veri sayfası | Birincil kaynak |
| XSHUT ile çoklu sensör kurulumu | Resmî belge | STMicroelectronics AN4846 uygulama notu | Birincil kaynak |
| `setAddress`, `startContinuous`, `readRangeContinuousMillimeters` | Kütüphane belgesi | Pololu VL53L0X Arduino kütüphanesi | Birincil kaynak |
| Modül delik sırası ve XSHUT çekme direnci | Satıcı bilgisi | Satıcı | DOĞRULANMADI, kartın yazısına uy |

Erişim tarihi: 2026-12-10.
