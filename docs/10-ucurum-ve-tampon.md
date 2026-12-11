# 10 · Uçurum sensörü ve tampon

Bu aşamada robotun iki güvenlik duyusunu bağlarsın. Uçurum sensörü zemin kaybını algılamaya çalışır. Her yüzeyde başarılı olmayabilir. Testte robotu sabitle, gerçek merdivene yaklaştırma. Tampon switch'i çarpmayı hisseder. Bu iki duyu robotun en yüksek önceliğidir: uçurum > tampon > düşük pil > engel > temizlik (B6).

Sonuç: sensör masa kenarına gelince seri ekran "UCURUM" yazar. Switch'e basınca "CARPMA" yazar.

Robotun neresindesin: AŞAMA 9'da mesafe sensörlerini bağladın. Bu aşama aynı karta 10 delik, iki TCRT5000 modülü ve iki mikro switch ekler. Modüller şimdilik karton bloklarda durur. AŞAMA 14'te gövdeye taşınır.

Gövdeye geçerken [iki tampon yarısını](../baski/#G4) ve [iki anahtar tutucusunu](../baski/#G7) hazırla.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 10.1 · 3B | [10-ucurum-ve-tampon-3b.html](../visuals/10-ucurum-ve-tampon-3b.html) | AŞAMA 7–9 kartı hazır durur. Montaj sırası 10.1–10.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 10.1 · Uçurum ve tampon 3B](../visuals/png/10-ucurum-ve-tampon.png)

## Terimler

| Terim | Anlamı |
|---|---|
| TCRT5000 modülü | Kızılötesi verici, alıcı ve karşılaştırıcı yongadan oluşan küçük kart. Zemin var mı yok mu söyler. |
| Göz | Modülün ucundaki siyah parça. İçinde bir verici LED ve bir alıcı vardır. |
| DO (dijital çıkış) | Modülün "zemin var / yok" çıkışı. İki değer verir: HIGH veya LOW. |
| Potansiyometre | Vidası çevrilince direnci değişen parça. Burada algılama eşiğini ayarlar. |
| Mikro switch | Kolu bastırılınca iç kontağı kapanan küçük anahtar. |
| C, NO, NC | Switch uçları. C: ortak. NO (normalde açık): basınca C'ye bağlanır. NC (normalde kapalı): basınca C'den ayrılır. |
| Sıçrama (bounce) | Switch kapanırken kontağın birkaç ms boyunca açılıp kapanması. Program bunu süre ile filtreler. |

## Açık soru S1 kararı

ÖNERİ (uygulandı): TCRT5000 modülünü 3V3 ile besle, 5 V ile değil.

- Neden: modül 5 V ile beslenirse DO çıkışı 5 V olabilir. ESP32 girişleri en çok 3,6 V kabul eder.
- Etkilenen dosyalar: bu rehber, `hardware/wiring.md`, `firmware/robot/lib/cliff`.
- DOĞRULANMADI: modülün 3,3 V'ta yeterli algılama yapması. Adım 10.4 bunu ölçer.

## Hazırlık

GEREKENLER

- Parçalar: P07 TCRT5000 ×2, P08 kollu mikro switch ×2, P28 ince kablo (turuncu, siyah, pembe, kahverengi; 10 × 20 cm), kalaylı tel.
- Aletler: A01–A07, küçük düz tornavida.
- Ev malzemesi: 9 mm kalın köpük veya karton ×2 (yaklaşık 4 × 3 cm ve 5 × 2 cm), çift taraflı bant, siyah kâğıt (yaklaşık 3 × 2 cm), kalem.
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

## Adım 10.1 · Uçurum sensörleri (lehim noktası 1)

> UYARI · HV-01: Havyayı standında tut. · GZ-01: Gözlük tak. · Göze (siyah parça) havya değdirme.

GEREKENLER

- P07 ×2, 9 mm blok, çift taraflı bant, P28 turuncu, siyah ve pembe kablo (her modül için 20 cm).
- A01, A02, A03, A05, A07.
- Süre: 40 dakika.

Modülün pin sırası (DOĞRULANMADI: kartın yazısına uy):

| Pin | Kablo rengi | Görev |
|---|---|---|
| VCC | Turuncu | Besleme 3,3 V (S1) |
| GND | Siyah | Toprak |
| DO | Pembe | Dijital çıkış: zemin var / yok |
| AO | — | Varsa boş kalır |

1. Figürde 10.1 düğmesine bas.
2. Her modülün arkasına kalemle adını yaz: SOL, SAĞ.
3. Modülleri bloğun üstüne bantla. Göz ucu bloğun kenarından 7 mm taşsın.
4. Göz aşağı, zemine baksın. Göz ile masa arasında 2–5 mm kalsın.
5. Turuncu kabloyu VCC pininin dibine lehimle.
6. Siyah kabloyu GND pinine lehimle.
7. Pembe kabloyu DO pinine lehimle.
8. İkinci modülde 5–7. maddeleri tekrarla.

BAŞARI KONTROLÜ

- Her kablonun iki ucu arasında bip VAR.
- VCC ile GND arasında bip YOK.
- Göz masaya değmiyor.

OLMAZSA

1. Göz masaya değiyorsa: bloğun altına bir kat karton ekle.
2. Modülde 4 pin varsa: AO pinini boş bırak.

NEDEN

TCRT5000 en iyi birkaç mm uzaklıkta çalışır (DOĞRULANMADI: veri sayfası en iyi aralığı 1–5 mm verir). Robotta da göz zeminden bu kadar yukarıda durur (AŞAMA 13).

## Adım 10.2 · Tampon switch'leri (lehim noktası 2)

> UYARI · HV-01: Havyayı standında tut. · Switch ucuna 3 saniyeden uzun ısı verme. Plastik gövde erir.

GEREKENLER

- P08 ×2, ikinci blok, çift taraflı bant, P28 siyah ve kahverengi kablo (her switch için 20 cm).
- A01, A02, A03, A05, A07.
- Süre: 30 dakika.

1. Figürde 10.2 düğmesine bas.
2. Switch gövdesindeki uç yazılarını oku: C (veya COM), NO, NC.
3. Multimetreyi süreklilik ayarına getir.
4. C ile NO arasını ölç: bip YOK. Kola bas: bip VAR.
5. Switch'leri bloğa bantla. Kol dışa baksın.
6. Siyah kabloyu C ucuna lehimle.
7. Kahverengi kabloyu NO ucuna lehimle.
8. NC ucunu boş bırak.
9. İkinci switch'te 6–8. maddeleri tekrarla.

BAŞARI KONTROLÜ

- Kola basınca siyah ve kahverengi kablo uçları arasında bip VAR. Bırakınca bip YOK.

OLMAZSA

1. Basmadan bip varsa: kahverengi kablo NC ucunda. NO ucuna taşı.
2. Uçlarda yazı yoksa: 3. ve 4. maddelerle ölçerek NO ucunu bul.

NEDEN

NO ucu basılınca C'ye bağlanır. C GND'ye gider. Basınca GPIO pini GND'ye çekilir ve LOW okunur.

## Adım 10.3 · Kart delikleri ve alt yüz (lehim noktası 3)

> UYARI · KD-03: Kartta güç yok. · KD-09: Turuncu sadece 3V3, siyah sadece GND.

GEREKENLER

- P28 ince kablo, kalaylı tel.
- A01, A02, A06, A07.
- Süre: 50 dakika.

Kartın sol ön kenarında 4 sütun × 3 satır delik kullanılır. Sütunlar soldan: uçurum SOL, uçurum SAĞ, tampon SOL, tampon SAĞ. Sütunlar arasında 1 boş delik kalır. Satırlar kenardan içe: V (3V3), G (GND), S (sinyal). Tampon sütunlarında V deliği boş kalır.

Bağlantı tablosu:

| No | Nereden | Nereye | Renk |
|---|---|---|---|
| U01 | İki TCRT5000 VCC | V satırı, kendi sütunu | Turuncu |
| U02 | İki TCRT5000 GND | G satırı, kendi sütunu | Siyah |
| U03 | İki TCRT5000 DO | S satırı, kendi sütunu | Pembe |
| U04 | İki switch C | G satırı, kendi sütunu | Siyah |
| U05 | İki switch NO | S satırı, kendi sütunu | Kahverengi |
| U06 | V satırı: 2 delik | Birbirine (alt yüz) | Kalaylı tel |
| U07 | G satırı: 4 delik | Birbirine (alt yüz) | Kalaylı tel |
| U08 | V satırı, sol delik | ESP32 3V3 | Turuncu |
| U09 | G satırı, sol delik | ESP32 GND (A sırası) | Siyah |
| U10 | S, uçurum SOL | ESP32 GPIO35 | Pembe |
| U11 | S, uçurum SAĞ | ESP32 GPIO39 (VN) | Pembe |
| U12 | S, tampon SOL | ESP32 GPIO18 | Kahverengi |
| U13 | S, tampon SAĞ | ESP32 GPIO19 | Kahverengi |

1. Figürde 10.3 düğmesine bas.
2. Kabloları U01–U05 tablosuna göre deliklere üstten tak.
3. Kabloları alt yüzden lehimle.
4. "Kartı saydam yap" düğmesine bas.
5. Kartı ters çevir.
6. U06 ve U07 kalay köprülerini lehimle. S satırını birleştirme.
7. U08–U13 kablolarını sırayla lehimle.

BAŞARI KONTROLÜ

- Her satırda iki uç arasında bip VAR.
- Dört S deliği arasında bip YOK.
- 3V3 ile GND arasında bip YOK.

OLMAZSA

1. S delikleri birbirine bip veriyorsa: S satırında kalay köprü var. Köprüyü kes.
2. GPIO18 ile GND arasında bip varsa ve switch basılı değilse: kahverengi kablo NC ucunda. Adım 10.2'yi yeniden yap.

NEDEN

Uçurum DO pinleri sadece-giriş pinlerine gider (GPIO35, GPIO39). Bu pinlerde iç çekme direnci yoktur. Modülün kendi direnci DO'yu sürer (DOĞRULANMADI). Tampon pinleri (GPIO18, GPIO19) iç çekme direncini kullanır (INPUT_PULLUP).

## Adım 10.4 · Uçurum eşiği ayarı

> UYARI · S6: Seri ekran için USB takılıyken güç kartının 5V Dupont fişlerini header'dan çıkar.

GEREKENLER

- Program: `firmware/tests/safety`. USB kablosu, küçük düz tornavida, siyah kâğıt.
- Süre: 20 dakika.

1. ESP32'yi soketlere tak.
2. 5V Dupont fişlerini header'dan çıkar.
3. USB'yi tak.
4. `firmware/tests/safety` klasöründe programı yükle (`pio run -t upload`).
5. Seri ekranı aç (115200).
6. Uçurum bloğunu masanın ortasına koy. Gözler masaya baksın.
7. Modülün kırmızı LED'ine bak. Kırmızı LED beslemeyi gösterir.
8. Potansiyometre vidasını yavaşça saat yönünde çevir. Yeşil LED yanınca dur.
9. Vidayı aynı yönde çeyrek tur daha çevir.
10. Siyah kâğıdı gözün altına sür. Yeşil LED sönmeli.
11. Bloğu yavaşça masa kenarına it. Göz kenarı geçince yeşil LED sönmeli.
12. Satırdaki "ham" değerleri oku.
13. İkinci modülde 8–12. maddeleri tekrarla.

BAŞARI KONTROLÜ

- Göz masa üstündeyken yeşil LED yanar. Satır "ucurum L:0 R:0" yazar.
- Göz masa kenarını geçince yeşil LED söner. Satır "UCURUM sol" veya "UCURUM sag" yazar.

OLMAZSA

1. Kırmızı LED yanmıyorsa: VCC ve GND kablosunu kontrol et. VCC pininde 3,3 V ölç.
2. Yeşil LED hiç yanmıyorsa: vidayı ters yöne çevir. Göz ile masa arası 5 mm'den fazlaysa bloğu incelt.
3. Yeşil LED hep yanıyorsa ve kenarda sönmüyorsa: vidayı ters yöne çeyrek tur çevir.
4. LED doğru ama ekran ters yazıyorsa (masada UCURUM): `config.h` içinde `CLIFF_ACTIVE_HIGH` değerini 0 yap. Yeniden yükle.
5. 3,3 V ile hiçbir ayar çalışmıyorsa (S1): modülün DO çıkışında 3,3 V'tan yüksek voltaj olmadığını ölçerek doğrula. Bu durumu not al ve AŞAMA 18'deki sorun giderme listesine bak. Modülü 5 V ile besleme.

NEDEN

Zemin rengi ve göz yüksekliği evden eve değişir. Eşik, gerçek zeminin ışığı yeterli, boşluğun yetersiz olduğu noktaya ayarlanır.

## Adım 10.5 · Test

> UYARI · Bloğu masadan düşürme. Testi masa kenarında elinle tutarak yap.

GEREKENLER

- Kurulu test programı, siyah kâğıt, kalem.
- Süre: 15 dakika.

1. Sol modülün gözünü masa kenarından dışarı taşı.
2. Ekranda "UCURUM sol" satırını gör.
3. Bloğu geri çek. "zemin sol" satırını gör.
4. Sağ modülde 1–3. maddeleri tekrarla.
5. Kalemle sol switch'in koluna bas.
6. Ekranda "CARPMA sol" satırını gör.
7. Kalemi çek. "serbest sol" satırını gör.
8. Sağ switch'te 5–7. maddeleri tekrarla.
9. Kola 10 kez hızlı bas.

BAŞARI KONTROLÜ

- Masa kenarında "UCURUM" yazar.
- Switch'e basınca "CARPMA" yazar.
- Her hızlı basışta tek bir "CARPMA" satırı çıkar.
- Uçurum veya çarpma varken kart LED'i yanar.

OLMAZSA

1. Sol ve sağ yer değiştirmiş yazıyorsa: U10–U11 veya U12–U13 kablolarını değiştir. Ya da modülleri bloklarda yer değiştir.
2. Bir basışta birden çok "CARPMA" çıkıyorsa: `BUMPER_DEBOUNCE_MS` değerini 50 yap.
3. Uçurum kenarda geç yazıyorsa: `CLIFF_CONFIRM_MS` değerini 10 yap. Bunu 5'in altına indirme.

NEDEN

Bu test kabul ölçütünü doğrular. AŞAMA 15'te robot "UCURUM" gelince hemen durur ve geri gider. "CARPMA" gelince geri gider ve döner.

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `CLIFF_ACTIVE_HIGH` | 1 | Masa üstünde "UCURUM" yazıyorsa 0 yap. |
| `CLIFF_CONFIRM_MS` | 15 | Uçurum geç algılanıyorsa azalt (en az 5). Sahte uçurum varsa artır. |
| `BUMPER_DEBOUNCE_MS` | 30 | Tek basışta birden çok çarpma varsa artır. |
| `CLIFF_BACKOFF_MM` | 60 | Uçurumda geri gitme mesafesi (AŞAMA 15). |
| `BUMPER_BACKOFF_MM` | 40 | Çarpmada geri gitme mesafesi (AŞAMA 15). |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 10):

- [ ] Sensör masa kenarına gelince seri ekran "UCURUM" yazıyor.
- [ ] Tampona basınca seri ekran "CARPMA" yazıyor.

Bu ölçütleri sen ölçersin. Tamamsa AŞAMA 11'e geç. Blokları AŞAMA 14'e kadar sakla.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| TCRT5000 yansıma sensörü ve en iyi çalışma uzaklığı | Resmî belge | Vishay TCRT5000 veri sayfası | Birincil kaynak |
| GPIO34–39 sadece giriştir, iç çekme direnci yoktur. Giriş voltajı en çok 3,6 V. | Resmî belge | Espressif ESP32 veri sayfası | Birincil kaynak |
| Modülün DO çıkış seviyesi ve pin sırası | Satıcı bilgisi | Satıcı | DOĞRULANMADI, Adım 10.4 ile ölç |
| Mikro switch C/NO/NC uç sırası | Satıcı bilgisi | Üretici | DOĞRULANMADI, Adım 10.2 ile ölç |

Erişim tarihi: 2026-12-10.
