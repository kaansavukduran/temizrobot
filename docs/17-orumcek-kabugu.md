# 17 · Örümcek kabuğu ve bacaklar

Bu aşamada kabuğu ve bacakları bitirirsin. Kabuğun yüzeyini düzlersin, boyarsın ve robota son kez takarsın. Sonra kabuğun mesafe sensörlerini kapatmadığını ölçersin.

Sonuç: robot örümcek görünüşündedir. Kabuk takılıyken üç mesafe sensörü doğru ölçer. Robotun yüksekliği 90 mm'den azdır.

Robotun neresindesin: AŞAMA 13.6'da kabuğu ve bacakları bastın ve birleştirdin. AŞAMA 14–16'da kabuğu kartlar için söktün ve taktın. Bu aşama son kat işidir. İsteğe bağlı servo deneyi masada yapılır. Kabukta servo yuvası yoktur.

[Kabuk ve sekiz bacak paketini indir](../baski/paketler/kabuk.zip) · [Reçineyle deneme](../baski/rehber.html#recine)

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 17.1 · 3B | [17-orumcek-kabugu-3b.html](../visuals/17-orumcek-kabugu-3b.html) | Kabuk çeyrekleri, ek şeritleri, bacaklar, kabuk vidaları ve kabuksuz robot. Saydam koniler mesafe sensörlerinin görüş alanıdır (25°). Koniler kabuk pencerelerinden engelsiz çıkar. <b>Ayır</b> ile parçala. <b>Montaj sırası</b> sekmesi 17.1–17.3 adımlarıyla aynıdır. |

| Şekil 17.2 · 3B | [17-servo-3b.html](../visuals/17-servo-3b.html) | İsteğe bağlı servo bağlantısı: I2C genişleme header'ı, PCA9685, servo buck'ı, DC adaptör ve iki SG90. Kablo renkleri S01–S08 tablosuyla aynıdır. <b>Montaj sırası</b> sekmesi 17.5–17.6 adımlarıyla aynıdır. |

![Şekil 17.1 · Örümcek kabuğu ve bacaklar 3B](../visuals/png/17-orumcek-kabugu-3b.png)

![Şekil 17.2 · Servo bağlantısı 3B](../visuals/png/17-servo-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Dolgu macunu | Küçük çatlakları ve dikişleri dolduran macun. Kuruyunca zımparalanır. |
| Astar | Boyadan önce sürülen ilk kat. Boyanın plastiğe tutunmasını sağlar. |
| Maskeleme bandı | Boya değmemesi gereken yeri kapatan kâğıt bant. |
| Görüş alanı | Sensörün gördüğü koni. VL53L0X için yaklaşık 25°. |
| Servo | Mili belli bir açıya dönen ve orada duran küçük motor. SG90 en yaygın küçük servodur. |
| PCA9685 | 16 servoyu I2C ile süren kart. ESP32 iki kabloyla (SDA, SCL) bütün servoları yönetir. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Pinler ve güç sırası aynıdır.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Kabuk boyanır, iç yüz boyanmaz. Sensör pencereleri, vida delikleri ve pim delikleri maskelenir. | Boya delikleri daraltır. İç yüzdeki boya kartlara dökülebilir. | `docs/17` |
| Sensör görüşü bilgisayarda ışın denetimiyle ölçülür: `node hardware/src/check-gorus.mjs`. | Kabul ölçütü "sensör görüşü kapanmıyor". Denetim her sensörün 25° konisini kabuk, bacak, tampon ve ara kata karşı dener. | `hardware/src/check-gorus.mjs` |
| Yeni 3B sayfa: Şekil 17.1. Gövde geometrisi CAD dosyasından gelir. | 3B görsel ile baskı dosyası aynıdır. | `visuals/3b/kabuk.js`, `visuals/src/build-q.mjs` |
| Servo bacak isteğe bağlıdır. Bu rehber servo sürücüsünü ve masa testini verir. Kabuğa servo yuvası eklemez. | SG90 dik dururken yaklaşık 31 mm yüksektir. Kabuk altında en çok yaklaşık 22 mm boşluk vardır. Servo dik sığmaz. Yatık servonun mili kabuğun dışına bir yarıkla çıkmalıdır; bu yarık sensör ve dikme yerleriyle birlikte tasarlanmadı. | `lib/legs/`, `firmware/tests/servo/`, `config.h` |
| PCA9685, kontrol kartına lehimlenen 5 pinlik bir I2C genişleme header'ına (J-I2C) Dupont ile takılır. Header sensör sütunlarının sağına, aynı satırlara lehimlenir. | Lehimsiz sök-tak. Pin ve hat değişmez (B5). | `docs/17`, `hardware/wiring.md`, `visuals/3b/servo.js` |
| Servo kartı ek kütüphane kullanmaz. `lib/legs` PCA9685 kaydına doğrudan yazar. | Program belleği %80 dolu. Kurulum kolaylaşır. | `lib/legs/legs.cpp` |
| Servo ayrı 5 V 3 A buck ile beslenir. Bütün GND hatları ortaktır. | PLAN.md kuralı. Servo kalkışta 0,5 A'ya kadar çekebilir. ESP32'nin 5 V hattı düşerse kart resetlenir. | `docs/17`, `config.h` |

## Dosyalar

| Dosya | Görev |
|---|---|
| `hardware/stl/kabuk-1` … `4.stl`, `kabuk-serit-*.stl`, `bacak-*.stl` | Baskı dosyaları (AŞAMA 13). |
| `hardware/src/check-gorus.mjs` | Sensör görüşü ve yükseklik denetimi. |
| `visuals/17-orumcek-kabugu-3b.html` | Şekil 17.1. |
| `visuals/17-servo-3b.html` | Şekil 17.2. |
| `firmware/robot/lib/legs/` | İsteğe bağlı servo sürücüsü. |
| `firmware/tests/servo/` | İsteğe bağlı servo masa testi. |

## Hazırlık

- AŞAMA 13.6'daki kabuk ve sekiz bacak hazır olmalı.
- Boyayı açık havada veya pencereleri açık bir odada yap.
- Boya için bir karton kutu, eski gazete ve tek kullanımlık eldiven hazırla.

## Adım 17.1 · Dikişleri doldur ve yüzeyi düzle

> UYARI · Zımpara tozu solunmamalı. Zımparayı ıslak yap veya toz maskesi tak.

GEREKENLER

- G3 kabuk (birleşik), plastik dolgu macunu, 400 ve 800 numara su zımparası, su kabı, bez.
- Süre: 30 dakika + macun kuruma süresi (ambalajda yazar).

1. Kabuğu robottan sök. Dört M3 vidayı ara katın altından çıkar.
2. Kabuğu ters çevirmeden masaya koy.
3. Dikişlerdeki boşluğa ince kat dolgu macunu sür.
4. Macunun kurumasını bekle.
5. Zımparayı suya batır.
6. Dikişleri 400 numara zımparayla düzle.
7. Bütün dış yüzeyi 800 numara zımparayla hafifçe zımparala.
8. Kabuğu nemli bezle sil ve kurut.

BAŞARI KONTROLÜ

- Parmağını dikişin üstünden geçir. Basamak hissetmezsin.
- Yüzeyde parlak nokta kalmaz. Yüzey mattır.

OLMAZSA

1. Dikişte çukur kalırsa: ikinci kat macun sür ve tekrar zımparala.
2. Zımpara bacağa takılırsa: bacak çevresini elle, küçük zımpara parçasıyla düzle.

NEDEN

Mat yüzeye boya daha iyi tutunur. Dolgu dikiş çizgisini gizler.

## Adım 17.2 · Maskele, astar sür ve boya

> UYARI · Sprey boya yanıcıdır ve solunmamalıdır. Açık havada veya havalandırılan yerde çalış. Maske ve eldiven tak. Ateş ve havyadan uzak tut.

GEREKENLER

- Maskeleme bandı, kürdan, plastik astarı (sprey), akrilik boya veya sprey boya (koyu gri veya siyah), kırmızı ve turuncu akrilik boya, ince fırça, şeffaf vernik (isteğe bağlı).
- Süre: 1 saat iş + kuruma (her kat için ambalajda yazar).

1. Üç sensör penceresini içten maskeleme bandıyla kapat.
2. Anahtar penceresini ve şarj soketi deliğini içten kapat.
3. Dört dikmenin alt ucunu bantla sar.
4. Kabuğun iç yüzünü gazeteyle doldur. İç yüz boyanmaz.
5. Kabuğu karton kutunun üstüne koy.
6. 25–30 cm uzaktan ince bir kat astar sık.
7. Astarın kurumasını bekle.
8. Kabuğa iki ince kat koyu renk boya sık. Katlar arasında bekle.
9. Bacakları ince fırçayla kırmızıya boya.
10. Ön iki bacağın (fırça kolu) ayak ucunu turuncuya boya.
11. Gözleri parlak siyah veya vernikle boya (isteğe bağlı).
12. Boya kuruyunca bantları ve gazeteyi çıkar.

BAŞARI KONTROLÜ

- Sensör pencerelerinin içinde boya yoktur.
- Dikme uçlarında ve vida deliklerinde boya yoktur.
- Boya elle dokununca yapışmaz.

OLMAZSA

1. Boya akarsa: kurumasını bekle, akıntıyı 800 numarayla zımparala ve ince kat tekrar sık.
2. Pencereye boya girerse: kuruyunca maket bıçağıyla kazı.
3. Bacak pimi deliğine boya girerse: deliği 3,5 mm uçla elle temizle.

NEDEN

Boya kabuğu güneşten ve çizikten korur. Maskeleme sensör görüşünü ve vida yerlerini açık tutar.

## Adım 17.3 · Bacakları kontrol et ve kabuğu tak

> UYARI · Lityum pil: kabuğu takarken anahtarı kapat. Kabloları kabuk ile ara kat arasında ezme.

GEREKENLER

- Boyalı kabuk, M3 × 8 vida ×4, yıldız tornavida, CA yapıştırıcı (gevşek bacak için).
- Süre: 15 dakika.

1. Anahtarı kapat.
2. Figürde "Montaj sırası" sekmesini aç ve 9. adımı seç.
3. Her bacağı parmağınla hafifçe it.
4. Oynayan bacağın pimine bir damla CA sür ve 30 s bastır.
5. Ara katın üstündeki kabloları kartların yanına topla.
6. Kabuğu ara katın üstüne koy. Anahtar arka pencereye gelsin.
7. Ara katın altından dört M3 × 8 vidayı dikmelere vidala. Fazla sıkma.

BAŞARI KONTROLÜ

- Bacaklar elle itilince oynamaz.
- Kabuk elle sallanınca oynamaz.
- Anahtar pencereden açılır ve kapanır. Şarj fişi sokete girer.

OLMAZSA

1. Vida dönüp tutmuyorsa: dikme deliği genişlemiştir. Bir damla CA sür, kurut ve vidayı tekrar tak.
2. Kabuk oturmuyorsa: kartların üstünde yüksek kablo veya fiş vardır. Onu yatır.

NEDEN

Kabuk kartları korur. Vidalar kabuğu sökülebilir tutar.

## Adım 17.4 · Sensör görüşünü ve yüksekliği ölç

> UYARI · Kod yüklerken anahtarı kapat (S6).

GEREKENLER

- Kabuklu robot, USB kablo, bilgisayar, cetvel, düz bir kutu (en az 20 × 20 cm).
- Süre: 15 dakika.

1. Bilgisayarda `node hardware/src/check-gorus.mjs` komutunu çalıştır (isteğe bağlı; Node.js gerekir).
2. Robotu düz zemine koy.
3. Cetveli robotun yanına dik tut ve en yüksek noktayı oku.
4. `firmware/tests/tof` test programını yükle ve seri ekranı aç.
5. Robotun önünde 1,5 m boyunca boş alan bırak.
6. Üç sensörün değerini oku.
7. Kutuyu ön sensörün 30 cm önüne koy.
8. Ön sensörün değerini oku.
9. Kutuyu sırayla sol ve sağ sensörün 30 cm önüne koy ve değeri oku.

BAŞARI KONTROLÜ

- 1. adım dört satırda GEÇTİ yazar (her sensör 0 ışın, en yüksek nokta 90 mm altı).
- Robotun yüksekliği 90 mm'den az.
- 6. adımda üç sensör de "engel yok" veya 1000 mm üstü okur. 100 mm altı değer kabuk görüşü kapatıyor demektir.
- 7–9. adımlarda okunan değer 270–330 mm arasındadır.

OLMAZSA

1. Bir sensör kısa değer (100 mm altı) okursa: pencerede boya veya bant kalmıştır. Pencereyi temizle.
2. Değer hâlâ kısaysa: sensör tutucuda yana yatmıştır. Kartı tutucu duvarına dik yapıştır.
3. Robot 90 mm'den yüksekse: kabuk dikmeye tam oturmamıştır. Vidaları gevşet, kabuğu bastır ve tekrar sık.

NEDEN

Bu PLAN.md kabul ölçütüdür. Kabuk penceresi sensörün görüş konisini kesmemelidir. Kesilirse robot her yerde engel görür ve dolaşamaz.

## Adım 17.5 · I2C genişleme header'ını lehimle (isteğe bağlı)

> UYARI · Havya ucu yaklaşık 330 °C'dir. Sadece sapından tut. Kartı lehimlemeden önce pili çıkar ve USB kablosunu sök. Koruyucu gözlük tak.

Bu adım servo kartı içindir. Servo istemiyorsan 17.5 ve 17.6'yı atla.

GEREKENLER

- Kontrol kartı (AŞAMA 7–11), P27 erkek header şeridi, kalaylı tel (yaklaşık 4 cm), 0,8 mm lehim.
- Havya, yan keski, cımbız, multimetre.
- Süre: 20 dakika.
- Şekil 17.2: [17-servo-3b.html](../visuals/17-servo-3b.html). <b>Montaj sırası</b> sekmesinde 3. adım bu adımdır.

1. Erkek header şeridinden 5 pinlik bir parça kes.
2. Kartta sensör sütunlarının sağındaki ilk boş sütunu bul.
3. Header'ı bu sütuna tak. Pinler VIN, GND, XSHUT, SDA ve SCL satırlarına denk gelir.
4. Kartı ters çevir ve 5 pini lehimle.
5. VIN satırında yeni pinin pedini komşu sütunun pedine kalaylı telle bağla.
6. GND, SDA ve SCL satırlarında aynı köprüyü yap.
7. Orta pini (XSHUT satırı) hiçbir yere bağlama.

BAŞARI KONTROLÜ

- Multimetre yeni VIN pini ile ESP32 3V3 pini arasında öter.
- Multimetre yeni GND pini ile ESP32 GND pini arasında öter.
- Multimetre yeni SDA pini ile GPIO21 arasında, yeni SCL pini ile GPIO22 arasında öter.
- Multimetre komşu iki pin arasında ötmez.

OLMAZSA

1. Pin ötmüyorsa: köprü telinin iki pede de lehimli olduğunu büyüteçle kontrol et.
2. Komşu pinler ötüyorsa: pinler arasındaki lehim taşmasını havya ve lehim emme teliyle temizle.
3. Sütun dolu ise: bir sonraki boş sütunu kullan ve aynı köprüleri yap.

NEDEN

PCA9685 aynı I2C hattını (SDA, SCL) VL53L0X sensörleriyle paylaşır. Header sayesinde servo kartı lehim yapmadan takılır ve sökülür. Pin değişmez: GPIO21 ve GPIO22 B5 tablosundaki görevindedir. DOĞRULANMADI: kartında sensör sütunlarının sağında boş delik olduğu. AŞAMA 9 yerleşimi orayı boş bırakır; kendi kartına bak.

## Adım 17.6 · Servo bacak masa testi (isteğe bağlı)

> UYARI · Servoları ESP32'nin 5 V pininden besleme. Ayrı 5 V 3 A buck kullan. Buck çıkışını servoya bağlamadan önce multimetre ile 5,0 V'a ayarla. Adaptör fişinin ortası artı olmalı; ilk kullanımdan önce ölç.

GEREKENLER

- PCA9685 servo kartı, SG90 servo ×2, ayrı 5 V 3 A buck kartı, 12 V adaptör ve kablolu DC dişi soket, Dupont kablo dişi-dişi ×4, P28 kablo (kırmızı ve siyah).
- Multimetre, küçük düz tornavida, USB kablo, bilgisayar.
- Süre: 30 dakika.
- Şekil 17.2: [17-servo-3b.html](../visuals/17-servo-3b.html). <b>Montaj sırası</b> sekmesinde 4–11. adımlar bu adımdır.

1. Robotun anahtarını kapat.
2. DC soketin kırmızı telini buck IN+ soketine sık (S07).
3. Siyah teli IN− soketine sık (S08).
4. Adaptörü tak.
5. Buck çıkışını multimetre ile 5,0 V'a ayarla.
6. Adaptörü çıkar.
7. Buck OUT+ çıkışını PCA9685 yeşil soketinin V+ ucuna sık (S05).
8. Buck OUT− çıkışını yeşil soketin GND ucuna sık (S06).
9. I2C header'ın VIN pinini PCA9685 VCC pinine Dupont ile bağla (S01).
10. GND pinini PCA9685 GND pinine bağla (S02).
11. SDA pinini PCA9685 SDA pinine bağla (S03).
12. SCL pinini PCA9685 SCL pinine bağla (S04).
13. İki servoyu kanal 0 ve kanal 1'e tak. Kahverengi tel GND satırına bakar.
14. `firmware/tests/servo` programını yükle.
15. Adaptörü tekrar tak.
16. Seri ekranı aç ve EN düğmesine bas.

BAŞARI KONTROLÜ

- Seri ekranda `PCA9685 bulundu (0x40)` yazar.
- Her servo sırayla ortaya, sonra iki yana döner.
- 10 s boyunca iki servo birlikte sallanır. Sonda `GECTI` yazar.
- ESP32 test boyunca resetlenmez.

OLMAZSA

1. `KALDI: PCA9685 0x40 adresinde yok` yazıyorsa: SDA ve SCL kablolarının yerini kontrol et. Kartın VCC pininde 3,3 V ölç.
2. Servo dönmüyorsa: V+ soketinde 5 V ölç. Servo fişinin yönünü kontrol et.
3. Servo uçta vızlıyorsa: `config.h` içinde `SERVO_MIN_US` değerini 600, `SERVO_MAX_US` değerini 2300 yap.
4. ESP32 resetleniyorsa: GND hatlarının ortak olduğunu ve servoların ESP32 5 V pinine bağlı olmadığını kontrol et.

NEDEN

Servo sürücüsünü ve güç hattını robot dışında denersin. Bacağa bağlamak için kabukta yarık gerekir. Bu rehber yarığı tasarlamadı (Açık noktalar).

Servo bağlantı tablosu (Şekil 17.2 ile aynı renkler):

| Kablo | Başlangıç | Bitiş | Renk | Not |
|---|---|---|---|---|
| S01 | I2C header VIN (ESP32 3V3) | PCA9685 VCC | Turuncu | Kartın mantık beslemesi |
| S02 | I2C header GND | PCA9685 GND | Siyah | Ortak GND |
| S03 | I2C header SDA (GPIO21) | PCA9685 SDA | Mor | VL53L0X ile aynı hat |
| S04 | I2C header SCL (GPIO22) | PCA9685 SCL | Camgöbeği | VL53L0X ile aynı hat |
| S05 | Servo buck OUT+ | PCA9685 V+ (vidalı soket) | Kırmızı | 22 AWG veya kalın |
| S06 | Servo buck OUT− | PCA9685 GND (vidalı soket) | Siyah | |
| S07 | Servo buck IN+ | Masada adaptör; robotta VBAT (anahtardan sonra) | Kırmızı | |
| S08 | Servo buck IN− | Masada adaptör; robotta GND barası | Siyah | |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 17):

- [x] CAD denetimi: üç sensörün 25° görüş konisi kabuk, bacak, tampon ve ara kata 0 ışınla çarpar (`check-gorus.mjs`, 3 × 441 ışın). Koni 29°'ye kadar açık kalır.
- [x] CAD denetimi: en yüksek bacak noktası 89,4 mm, kabuk tepesi 89,8 mm. Sınır 90 mm.
- [x] Şekil 17.1: 3B denetim hatası 0, içerik hatası 0, konsol hatası 0. 11 parça, 1,574 kg, denge payı 9,06 cm.
- [ ] Kabuk takılıyken sensör görüşü kapanmıyor. Bunu sen ölçersin (17.4).
- [ ] Robot 90 mm'den alçak. Bunu sen ölçersin (17.4).
- [x] Şekil 17.2: 3B denetim hatası 0, içerik hatası 0, konsol hatası 0. 11 parça, 0,431 kg, denge payı 8,04 cm.
- [x] `firmware/tests/servo` derlenir (`pio run`).
- [ ] İsteğe bağlı: servo masa testi GECTI. Bunu sen çalıştırırsın (17.6).

Tamamsa AŞAMA 18'e geç. AŞAMA 18 kalibrasyon, test parkuru ve sorun gidermeyi anlatır.

## Açık noktalar

- DOĞRULANMADI: SG90 ölçüleri. Satıcı sayfaları yaklaşık 22–23 × 12 × 29–31 mm (mil dahil) verir. Kendi servonu kumpasla ölç.
- Servolu bacak için kabukta yarık ve servo tutucusu gerekir. Bu rehber onları CAD'e eklemedi. ÖNERİ: robotu sabit bacakla bitir. Servo isteğe bağlı bir süstür (B1).
- DOĞRULANMADI: boya kalınlığı. İki ince kat yaklaşık 0,1 mm ekler. Pim delikleri ve dikmeler maskelenmezse daralır.
- DOĞRULANMADI: koyu boya güneşte ısınır. PLA yaklaşık 55 °C'de yumuşar. Robotu güneşli pencere önünde bırakma.
- VL53L0X görüş alanı veri sayfasında 25° olarak verilir. Gerçek koni yansıyan yüzeye göre biraz değişir. 17.4 ölçümü esastır.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| VL53L0X görüş alanı 25° | Veri sayfası | STMicroelectronics, VL53L0X datasheet | Birincil kaynak |
| PCA9685: 25 MHz iç osilatör, ön bölücü formülü, varsayılan adres 0x40 | Veri sayfası | NXP, PCA9685 datasheet | Birincil kaynak |
| SG90 ölçüsü ve akımı | Ürün sayfası | Servo üreticisi ve satıcı sayfaları | DOĞRULANMADI, kendi servonu ölç |
| Sensör görüşü 0 ışın, yükseklik 89,8 mm | Kendi hesabım | Bu proje, `hardware/src/check-gorus.mjs` | CAD sonucu; gerçek robotta ölç |
| PLA yaklaşık 55–60 °C'de yumuşar | Üretici belgesi | Filament üreticilerinin teknik veri sayfaları | Birincil kaynak; değer markaya göre değişir |

Erişim tarihi: 2026-12-11.
