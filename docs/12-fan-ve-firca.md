# 12 · Fan ve yan fırça

Bu aşamada emiş fanını ve yan fırça motorunu ESP32 ile sürersin. İki MOSFET (elektronik anahtar) büyük akımı taşır. ESP32 sadece küçük bir kapı sinyali verir.

Sonuç: fan ve fırça PWM ile yavaşlar ve hızlanır. ESP32 bu sırada resetlenmez.

Robotun neresindesin: AŞAMA 11'de pil ölçümünü bitirdin. Bu aşama güç kartına iki MOSFET kanalı ekler. Kontrol kartına sadece üç kablo lehimlenir.

[Hazne ve hava yolu](../baski/#G5) ile [fırça adaptörünü](../baski/#G8) incele. Adaptörü basmadan önce fırça göbeğini ölç.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 12.1 · 3B | [12-fan-ve-firca-3b.html](../visuals/12-fan-ve-firca-3b.html) | AŞAMA 6 güç kartı hazır durur. İki MOSFET kanalı, radyal fan, fırça motoru ve yan fırça. Montaj sırası 12.1–12.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 12.1 · Fan ve yan fırça 3B](../visuals/png/12-fan-ve-firca-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| MOSFET | Elektronik anahtar. Kapı (G) pinine voltaj gelince akaç (D) ile kaynak (S) arasında akım geçer. |
| Kapı (G), akaç (D), kaynak (S) | MOSFET'in üç pini. IRLZ44N'de önden bakınca soldan: G, D, S. |
| Alt taraf anahtarı | MOSFET yükün eksi ucu ile GND arasında durur. Yükün artı ucu doğrudan VBAT'a bağlıdır. |
| PWM (darbe genişlik modülasyonu) | Gücü hızlı aç-kapa ile ayarlama yöntemi. %50: yarı süre açık, yarı süre kapalı. |
| Schottky diyot | Akımı tek yönde geçiren, hızlı bir diyot. Burada motorun kapanırken ürettiği ters gerilimi yutar. |
| Katot | Diyotun gümüş bantlı ucu. |
| Yumuşak kalkış (rampa) | Gücün bir anda değil, saniyede belli bir yüzdeyle artması. |
| Brownout | Voltaj düşüşü. ESP32 voltajı çok düşerse kendini resetler. |

## Devre

Her kanal aynıdır. Fan kanalı GPIO33, fırça kanalı GPIO5 kullanır (B5).

```
VBAT ──┬───────────── yük artı (+)        yük: fan (P17) veya fırça motoru (P18)
       │
   1N5819 katot (bant)
   1N5819 anot
       │
       └──── yük eksi (−) ──── MOSFET D
                                MOSFET S ──── GND barası
GPIO ── 100 Ω ──┬── MOSFET G
                └── 10 kΩ ── GND
```

## Açık sorular S4 ve S5 kararı

ÖNERİ (uygulandı): MOSFET devresi güç kartının arka boş bölgesinde durur.

- Neden: yük akımı kontrol kartına girmez. Kontrol kartından sadece iki kapı sinyali ve bir GND kablosu gelir.
- Etkilenen dosyalar: bu rehber, `hardware/wiring.md`, `visuals/3b/temizlik.js`.

S4 · Açılış pini GPIO5. GPIO5 bir açılış ayar (strapping) pinidir. Kapıdaki 10 kΩ GND direnci açılışı etkileyebilir (DOĞRULANMADI).

- ÖNERİ: Adım 12.5'te gücü 10 kez kapatıp aç. Kart her seferinde normal açılmalı.
- Test programı her açılışta açılış sayısını ve reset nedenini yazar.

S5 · Kapı voltajı. IRLZ44N değerleri 4 V ve 5 V kapı voltajı için verilir. ESP32 3,3 V verir (DOĞRULANMADI).

> Sıcaklığı elle kontrol etme. Sıcak yüzey yanığa yol açabilir. Temassız sıcaklık ölçer kullan. Uygun ölçüm yapamıyorsan tam güç testine geçmeden teknik destek al.

## Hazırlık

GEREKENLER

- Parçalar: P17 fan, P18 fırça motoru, P19 yan fırça, P20 IRLZ44N ×2, P21 1N5819 ×2, P22 100 Ω ×2 ve 10 kΩ ×2, P28 ince ve 18 AWG kablo, kalaylı tel.
- Aletler: A01–A07, multimetre, kâğıt bant, fırça motoru için küçük bir kutu (test standı).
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

## Adım 12.1 · MOSFET ve dirençler (lehim noktası 1)

> UYARI · HV-01: Havyayı standında tut. · GZ-05: Kesilen bacak ucu sıçrayabilir, gözlük tak. · MOSFET'in metal sırtı D pinine bağlıdır. Sırt başka bir metale değmemeli.

GEREKENLER

- P20 IRLZ44N ×2, P22 100 Ω ×2 (kahverengi, siyah, kahverengi), 10 kΩ ×2 (kahverengi, siyah, turuncu).
- A01, A02, A05, A06, A07, multimetre.
- Süre: 40 dakika.

1. Figürde Montaj sırası sekmesini aç ve 12.1 adımını seç.
2. Dirençleri multimetreyle ölç. 100 Ω: 95–105 Ω. 10 kΩ: 9,5–10,5 kΩ.
3. Güç kartının arka boş bölgesini bul. İki kanal yan yana durur: fan solda, fırça sağda.
4. Her kanalda MOSFET'i dik tak. Yazılı yüz öne baksın. Pin sırası soldan: G, D, S.
5. 100 Ω direnci MOSFET'in önündeki sıraya dik tak. Bir bacak gövdenin üstünden döner.
6. 10 kΩ direnci 100 Ω'un sağına dik tak.
7. Bütün bacakları alt yüzden lehimle.
8. Fazla bacakları kes.

BAŞARI KONTROLÜ

- İki MOSFET dik durur ve metal sırtları birbirine değmez.
- 14 lehim noktası parlak (her kanalda 3 MOSFET pini ve 4 direnç bacağı).

OLMAZSA

1. MOSFET yan yatıyorsa: bir pini lehimle, gövdeyi düzelt, sonra diğer iki pini lehimle.
2. Direnç değeri çok farklıysa: renk halkalarını yeniden oku.

NEDEN

100 Ω, ESP32 pinini kapının ani akımından korur. 10 kΩ, ESP32 açılırken kapıyı GND'de tutar. Böylece motor açılışta kendiliğinden dönmez.

## Adım 12.2 · Diyotlar ve alt yüz (lehim noktası 2)

> UYARI · KD-03: Kartta güç yok. · Diyotu ters takma. Ters diyot VBAT'ı GND'ye bağlar ve sigorta atar.

GEREKENLER

- P21 1N5819 ×2, P28 ince kablo (sarı, açık yeşil, siyah) ve 18 AWG (kırmızı, siyah), kalaylı tel.
- A01, A02, A06, A07, multimetre.
- Süre: 45 dakika.

Bağlantı tablosu (her kanal için):

| No | Nereden | Nereye | Kablo | Renk |
|---|---|---|---|---|
| M01 | Sinyal deliği (arka sıra) | Kapı girişi (100 Ω sol bacağı) | İnce | Sarı (fan), açık yeşil (fırça) |
| M02 | 100 Ω sol bacağı | Kapı girişi | Kalaylı tel | — |
| M03 | 100 Ω sağ bacağı | 10 kΩ üst bacağı | Kalaylı tel | — |
| M04 | 10 kΩ üst bacağı | MOSFET G | İnce | Sarı veya açık yeşil |
| M05 | 10 kΩ alt bacağı | MOSFET S | İnce | Siyah |
| M06 | MOSFET D | Diyot anodu | Kalaylı tel | — |
| M07 | Diyot anodu | Yük eksi deliği | Kalaylı tel | — |
| M08 | Diyot katodu (bant) | Yük artı deliği | Kalaylı tel | — |
| M09 | Yük eksi deliği | Arka sıra yük eksi deliği | 18 AWG | Siyah |
| M10 | Yük artı deliği | Arka sıra yük artı deliği | 18 AWG | Kırmızı |
| M11 | MOSFET S | GND barası | 18 AWG | Siyah |
| M12 | Yük artı deliği | VBAT barası | 18 AWG | Kırmızı |
| M13 | GND kablo deliği (sadece fan kanalı) | 10 kΩ alt bacağı | İnce | Siyah |

1. Figürde 12.2 adımını seç.
2. Diyotu dik tak. Gövde anot deliğinde dursun. Gümüş bant üstte olsun.
3. Diyotun üst bacağını katot deliğine indir.
4. Diyot bacaklarını lehimle.
5. Kartı ters çevir.
6. M02, M03, M06, M07 ve M08 kalay köprülerini lehimle.
7. İnce kabloları (M01, M04, M05, M13) lehimle.
8. Kalın kabloları (M09–M12) lehimle.

BAŞARI KONTROLÜ

- Anahtar kapalı ve XT60 ayrıyken VBAT barası ile GND barası arasında bip YOK.
- Her kanalda multimetre diyot ayarında: kırmızı prob yük eksi deliğinde, siyah prob yük artı deliğinde 0,15–0,45 V okur.
- Her kanalda MOSFET G ile S arasında yaklaşık 10 kΩ okunur.

OLMAZSA

1. VBAT–GND bip veriyorsa: diyot ters takılı olabilir. Bandın yerini kontrol et.
2. Diyot ayarında "OL" okunuyorsa: diyot ters veya M07/M08 köprüsü kopuk.
3. G–S 0 Ω ise: M04 ile M05 birbirine değiyor.

NEDEN

Motor bir bobindir. Akım kesilince bobin ters gerilim üretir. Diyot bu gerilimi yükün içinde dolaştırır ve MOSFET'i korur.

## Adım 12.3 · Fan, fırça ve sinyal kabloları (lehim noktası 3)

> UYARI · KD-03: Kartta güç yok. · KD-05: Açıkta kalan her kablo ucunu makaronla yalıt. · HV-08: Isı tabancasının ucuna elini tutma.

GEREKENLER

- P17 fan, P18 fırça motoru, P19 yan fırça, P28 ince kablo, P29 makaron, kâğıt bant, test standı (küçük kutu).
- A01, A02, A06, A07, A08.
- Süre: 45 dakika.

| No | Nereden | Nereye | Kablo | Renk |
|---|---|---|---|---|
| M14 | ESP32 GPIO33 (soket pininin alt ucu) | Fan kanalı sinyal deliği | İnce | Sarı |
| M15 | ESP32 GPIO5 (soket pininin alt ucu) | Fırça kanalı sinyal deliği | İnce | Açık yeşil |
| M16 | ESP32 GND (soket pininin alt ucu) | Fan kanalı GND kablo deliği | İnce | Siyah |
| M17 | Fan kırmızı (+) | Fan kanalı arka yük artı deliği | Fanın kablosu | Kırmızı |
| M18 | Fan siyah (−) | Fan kanalı arka yük eksi deliği | Fanın kablosu | Siyah |
| M19 | Fırça motoru + ucu | Fırça kanalı arka yük artı deliği | İnce | Kırmızı |
| M20 | Fırça motoru − ucu | Fırça kanalı arka yük eksi deliği | İnce | Siyah |

1. Figürde 12.3 adımını seç.
2. Fanın kırmızı ve siyah kablosunu fan kanalının arka deliklerine lehimle.
3. Fanda üçüncü (sarı) veya dördüncü (mavi) kablo varsa ucunu makaronla yalıt ve boşta bırak (DOĞRULANMADI: fan modeline göre değişir).
4. Fırça motorunun iki ucuna kablo lehimle.
5. Kabloları fırça kanalının arka deliklerine lehimle.
6. Kontrol kartında M14, M15 ve M16 kablolarını soket pinlerinin alt ucuna lehimle.
7. Kabloların diğer ucunu güç kartındaki sinyal ve GND deliklerine lehimle.
8. Fırça motorunu kutunun üstüne kâğıt bantla tuttur. Mil kutunun kenarından dışarı baksın.
9. Yan fırçanın göbeğini mile tak (S8, aşağıya bak).

BAŞARI KONTROLÜ

- Fan kanalında GPIO33 sinyal deliği ile MOSFET G arasında yaklaşık 100 Ω okunur.
- Fırça kanalında aynı ölçüm GPIO5 için yaklaşık 100 Ω okunur.
- Fırça masaya değmeden serbest döner (elle çevir).

OLMAZSA

1. 100 Ω okunmuyorsa: M01 veya M02 lehimi kopuk.
2. Fırça masaya değiyorsa: motoru kutunun daha yüksek kenarına taşı.

NEDEN

ÖNERİ (S8): yan fırça göbeği N20 miline doğrudan oturmaz. Testte kısa bir ara parça (sıkı geçen makaron veya plastik boru) kullan. AŞAMA 13'te ara parça basılır.

## Adım 12.4 · Fan testi

> UYARI · Dönen fana parmak sokma. Fanın ağzını boş bırak. · S6: Seri ekran için USB takılıyken güç kartının 5V Dupont fişlerini header'dan çıkar.

GEREKENLER

- Program: `firmware/tests/cleaning`. USB kablosu.
- Süre: 20 dakika.

1. ESP32'yi soketlere tak.
2. 5V Dupont fişlerini header'dan çıkar.
3. USB'yi tak.
4. `firmware/tests/cleaning` klasöründe programı yükle (`pio run -t upload`).
5. XT60'ı tak ve anahtarı aç.
6. Seri ekranı aç (115200).
7. Seri ekrana `m` yaz ve Enter'a bas. Fan %5 adımlarla hızlanır.
8. Fan dönmeye başlayınca Enter'a bas. Ekran bir `FAN_MIN_PCT` değeri yazar.
9. Bu değeri `config.h` içine yaz.
10. `f40`, `f70`, `f100` komutlarını sırayla gönder. Her birinde 5 saniye bekle.
11. `f100` ile fanı en fazla 2 dakika çalıştır. MOSFET sıcaklığını temassız izle. Hızlı artışta veya yanık kokusunda hemen gücü kes.
12. `x` gönder ve fanı durdur.
13. Gücü ayır. MOSFET yüzey sıcaklığı ölçümünü kaydet ve soğumasını bekle (S5).

BAŞARI KONTROLÜ

- Fan hızı %40, %70 ve %100'de duyulur şekilde değişir.
- Seri ekranda "Acilis #1" satırı tekrar etmez: ESP32 resetlenmez.
- Aşırı ısınma belirtisi yoktur. Yüzey ölçümü tek başına iç sıcaklığın güvenli olduğunu kanıtlamaz.

OLMAZSA

1. Fan hiç dönmüyorsa: M17/M18 lehimini ve diyot yönünü kontrol et.
2. Fan sadece %100'de dönüyorsa: `FAN_PWM_FREQ` değerini 250'den 100'e indir ve yeniden dene (ÖNERİ, DOĞRULANMADI).
3. Aşırı ısınma varsa kullanmayı bırak. Kapı sürme gerilimini, yük akımını ve soğutmayı bir elektronik uzmanına kontrol ettir.

NEDEN

Fırçasız fanların iç devresi düşük güçte dönmeye başlamayabilir. En düşük güç sınırı bu durumu önler.

## Adım 12.5 · Fırça ve birlikte çalışma

> UYARI · Dönen fırçaya parmak ve saç yaklaştırma.

GEREKENLER

- Kurulu test programı.
- Süre: 15 dakika.

1. `b40`, `b70`, `b100` komutlarını sırayla gönder.
2. `x` gönder.
3. BOOT düğmesine bas. Sıra testi başlar: fan, sonra fırça, sonra ikisi birlikte.
4. Sıra bitince ekrandaki "En dusuk pil" değerini oku.
5. Anahtarı kapat. 3 saniye bekle. Anahtarı aç.
6. 5. maddeyi 10 kez tekrarla (S4).

BAŞARI KONTROLÜ

- Fırça hızı %40, %70 ve %100'de değişir.
- Sıra testinde ESP32 resetlenmez. "VOLTAJ DUSTU" yazısı çıkmaz.
- 10 açılışın hepsinde seri ekran "neden: guc acildi" yazar ve program çalışır.

OLMAZSA

1. "VOLTAJ DUSTU (brownout)" yazıyorsa: `CLEAN_RAMP_PCT_S` değerini 100'den 50'ye indir.
2. Kart bazı açılışlarda takılıyorsa: GPIO5 açılış sorunudur (S4). Bulguyu not et. Pin değişikliği bir B5 kararıdır; kullanıcı onayı gerekir.
3. Fırça ters yönde dönüyorsa: fırça motorunun iki kablosunu yer değiştir.

NEDEN

Fan ve fırça birlikte kalkınca pil voltajı bir an düşer. Rampa bu düşüşü küçültür. Kabul ölçütü bu adımda ölçülür.

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `FAN_MIN_PCT` | 35 | Adım 12.4 ile bul ve yaz. |
| `BRUSH_MIN_PCT` | 25 | Fırça bu değerde dönmüyorsa artır. |
| `FAN_PWM_FREQ` | 250 | Fan düşük güçte dönmüyorsa 100 dene. |
| `BRUSH_PWM_FREQ` | 1000 | Değiştirme. |
| `CLEAN_KICK_MS` | 300 | Değiştirme. |
| `CLEAN_RAMP_PCT_S` | 100 | Reset olursa 50 yap. |
| `FAN_DEFAULT_PCT`, `BRUSH_DEFAULT_PCT` | 80 / 60 | Temizlik gücü. Web sayfası değiştirir (AŞAMA 16). |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 12):

- [ ] Fan ve fırça PWM ile yavaş-hızlı değişiyor.
- [ ] ESP32 resetlenmiyor.

Bu ölçütleri sen ölçersin. Tamamsa AŞAMA 13'e geç.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| IRLZ44N pin sırası G, D, S ve kapı eşiği 1–2 V; RDS(on) 4 V ve 5 V için verilir | Resmî belge | Infineon IRLZ44N veri sayfası | Birincil kaynak |
| 1N5819 Schottky, 40 V, 1 A | Resmî belge | Üretici veri sayfası (ör. onsemi, Vishay) | Birincil kaynak |
| GPIO0, GPIO2, GPIO5 açılış ayar pinleridir | Resmî belge | Espressif ESP32 veri sayfası | Birincil kaynak |
| Fırçasız radyal fanın PWM ile hız ayarı | Topluluk deneyimi | Elektronik forumları | DOĞRULANMADI, kendi fanınla dene |

Erişim tarihi: 2026-12-10.
