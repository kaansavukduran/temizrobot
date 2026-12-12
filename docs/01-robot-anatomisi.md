# 01 · Robotun anatomisi

Bu sayfa robotun her parçasını ve görevini anlatır. Bu sayfada lehim ve elektrik işi yoktur. Sadece okur ve figürleri incelersin.

## Figürler

| Figür | Etkileşimli dosya | Önizleme |
|---|---|---|
| Şekil 1 · Patlatılmış robot | [visuals/01-robot-anatomisi.html](../visuals/01-robot-anatomisi.html) ([koyu tema](../visuals/01-robot-anatomisi-koyu.html)) | [PNG](../visuals/png/01-robot-anatomisi.png) |
| Şekil 1 · 3B robot (döndür, parçala, çalıştır) | [visuals/01-robot-3b.html](../visuals/01-robot-3b.html) (exploded-3d-q: Parça, Malzeme listesi, Montaj sırası sekmeleri) | [PNG](../visuals/png/01-robot-3b.png) |
| Şekil 2 · Güç ve sinyal akışı | [visuals/01-blok-sema.html](../visuals/01-blok-sema.html) ([koyu tema](../visuals/01-blok-sema-koyu.html)) | [PNG](../visuals/png/01-blok-sema.png) |

[3B robotu aç](https://kaansavukduran.github.io/temizrobot/visuals/01-robot-3b.html). Parmağınla modeli döndür. Bir parçaya dokun veya **Parça seç** listesini kullan. **Montaj sırası** ile parçaları sırayla gör. **Ayrıntılar** içinde malzeme listesi ve bağlantı bilgileri yer alır.

![Şekil 1: Robotun patlatılmış izometrik çizimi](../visuals/png/01-robot-anatomisi.png)

## Terimler

Bu sayfada kullanılan terimler:

| Terim | Anlamı |
|---|---|
| İzometrik çizim | Nesneyi üç boyutlu gösteren, ölçüleri bozmayan eğik çizim. |
| Patlatılmış çizim | Parçaları birbirinden ayrılmış olarak gösteren çizim. Hangi parçanın nereye oturduğunu gösterir. |
| Diferansiyel sürüş | İki tekerlek ayrı motorla döner. Robot, iki tekerleğin hız farkıyla döner. |
| VBAT | Pilden gelen ana güç hattı. Voltajı 9,0 V (boş) ile 12,6 V (dolu) arasındadır. |
| GND | Eksi (−) hattı. Tüm parçaların eksi uçları bu hatta birleşir. |
| Buck | Voltaj düşürücü kart. Pil voltajını 5,0 V'a düşürür. |
| BMS | Pil koruma kartı (Battery Management System). Pili aşırı şarjdan, aşırı boşalmadan ve kısa devreden korur. |
| GPIO | ESP32 üstündeki genel amaçlı giriş-çıkış pini. Her pinin bir numarası vardır (örnek: GPIO25). |
| PWM | Darbe genişlik modülasyonu. Gücü çok hızlı aç-kapa ile ayarlama yöntemi. Motor hızı ve fan gücü PWM ile ayarlanır. |
| I2C | İki kablo ile birden çok sensörü okuyan haberleşme yolu. Kablolar: SDA (veri) ve SCL (saat). |
| ToF | Işık uçuş süresi (Time of Flight). Sensör ışık gönderir ve ışığın dönüş süresinden uzaklığı ölçer. |
| Enkoder | Motor milinin kaç tur döndüğünü sayan küçük kart. |
| MOSFET | Elektronik anahtar. Küçük bir sinyalle büyük bir akımı açar ve kapatır. |
| Pertinaks | Üstünde düzenli delikler olan devre kartı. Parçalar bu deliklere lehimlenir. |

## Robotun beş katı

Şekil 1 robotu beş kata ayrılmış olarak gösterir. Gerçek robotta katlar üst üste oturur. Şekil 1'deki "Katları birleştir" düğmesi katları birbirine yaklaştırır.

1. **Taban altı.** Zemine bakan parçalar: paspas (P31), sarhoş teker (P05), iki uçurum sensörü (P07), yan fırça (P19).
2. **Taban.** Taban plakası (G1) ve üstündekiler: iki tekerlek motoru (P03) ve tekerlekler (P04), motor yatakları (G6), yan fırça motoru (P18), toz haznesi (G5) ve filtre (P32), fan (P17), pil yuvası (P09) ve üç hücre (P10), tampon mikro switchleri (P08), aralık parçaları (P30).
3. **Ön tampon.** Tampon (G4) bir şeye çarpınca geriye kayar ve iki mikro switche (P08) basar.
4. **Ara kat.** Ara kat plakası (G2) iki pertinaks (P25) taşır. Ana kartta ESP32 (P01), motor sürücü (P02), MOSFET'ler (P20), diyotlar (P21), dirençler (P22) ve kondansatör (P24) durur. Güç kartında BMS (P11), buck (P13), sigorta (P14), XT60 (P16) ve ikinci kondansatör (P24) durur. Ön kenarda üç mesafe sensörü (P06) dışa bakar. Arka kenarda açma-kapama anahtarı (P15) ve DC şarj soketi (P33) durur.
5. **Kabuk.** Örümcek kabuğu ve 8 bacak (G3). Ön iki bacak yan fırça kolunu temsil eder. Bacaklar 28 cm çapın içinde kalır.

Şarj adaptörü (P12) robotun içinde değildir. Adaptör prizde durur. Pili şarj ederken robota takılır.

## Parça tablosu

Kod sütunu her dosyada aynıdır: bu sayfa, Şekil 1, `PLAN.md` B2 tablosu ve ileride `hardware/bom.csv`.

| Kod | Parça | Adet | Kat | Görev |
|---|---|---|---|---|
| P01 | ESP32 DevKit V1 (38 pin) | 1 | 4 Ara kat | Robotun beyni. Sensörleri okur, motorlara komut verir, Wi-Fi sayfasını açar. |
| P02 | TB6612FNG motor sürücü kartı | 1 | 4 Ara kat | ESP32'nin zayıf sinyalini motorları döndürecek güce çevirir. İki tekerlek motorunu sürer. |
| P03 | N20 redüktörlü motor, 12 V, ~200 rpm, enkoderli | 2 | 2 Taban | Tekerleği döndürür. Arkasındaki enkoder, tekerleğin kaç tur döndüğünü sayar. |
| P04 | N20 uyumlu tekerlek, ~43 mm | 2 | 2 Taban | Robotu zeminde taşır. İki tekerlek farklı hızla dönünce robot döner. |
| P05 | Sarhoş teker (ball caster), küçük | 1 | 1 Taban altı | Önde üçüncü destek noktasıdır. Her yöne serbest döner. |
| P06 | VL53L0X mesafe sensörü (ToF: ışık uçuş süresi) | 3 | 4 Ara kat | Önündeki engele olan uzaklığı milimetre olarak ölçer. Ön, sol-ön ve sağ-ön. |
| P07 | TCRT5000 IR sensör modülü | 2 | 1 Taban altı | Zemini görür. Zemin kaybolunca (merdiven kenarı) robotu durdurur. |
| P08 | Mikro switch, kollu | 2 | 2 Taban | Ön tampon bir şeye çarpınca kapanır. ESP32 çarpmayı bu düğmeden öğrenir. |
| P09 | 3S 18650 pil yuvası | 1 | 2 Taban | Üç pili seri tutar. Pile lehim yapmadan bağlantı sağlar. |
| P10 | 18650 Li-ion hücre, aynı model ve şarj seviyesi | 3 | 2 Taban | Enerji kaynağı. Üç hücre seri bağlanınca 9,0–12,6 V verir. |
| P11 | 3S BMS (pil koruma kartı), en az 10 A | 1 | 4 Ara kat | Pili aşırı şarjdan, aşırı boşalmadan ve kısa devreden korur. |
| P12 | 12,6 V Li-ion şarj adaptörü, 1–2 A | 1 | Robotun dışı | Pili şarj eder. Robotun içinde değil, prizde durur. |
| P13 | MP1584 veya LM2596 voltaj düşürücü (buck) | 1 | 4 Ara kat | Pil voltajını 5,0 V'a düşürür. ESP32 ve sensörler bu 5 V ile çalışır. |
| P14 | Bıçak sigorta yuvası + 5 A sigorta | 1 | 4 Ara kat | Kısa devrede erir ve akımı keser. Kabloları ve pili korur. |
| P15 | Açma-kapama anahtarı, en az 5 A | 1 | 4 Ara kat | Robotun tüm gücünü açar ve kapatır. |
| P16 | XT60 konnektör çifti | 1 | 4 Ara kat | Pil bloğunu robottan güvenle ayırmaya yarar. Ters takılmaz. |
| P17 | 12 V radyal (blower) fan, ~97×33 mm | 1 | 2 Taban | Havayı emer. Toz ve saç havayla birlikte hazneye girer. |
| P18 | N20 motor, 12 V, düşük devir (~60 rpm) | 1 | 2 Taban | Yan fırçayı döndürür. |
| P19 | Yan fırça (robot süpürge yedek parçası) | 1 | 1 Taban altı | Köşedeki ve duvar dibindeki tozu robotun önüne süpürür. |
| P20 | IRLZ44N MOSFET (lojik seviye transistör) | 2 | 4 Ara kat | Elektronik anahtar. ESP32'nin sinyaliyle fanı ve fırça motorunu açar. |
| P21 | 1N5819 Schottky diyot | 2 | 4 Ara kat | Motor kapanınca oluşan ters gerilimi yutar. MOSFET'i korur. |
| P22 | Direnç seti: 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ | 1 | 4 Ara kat | Akımı sınırlar ve voltajı böler. Pil ölçümü ve MOSFET kapısı için. |
| P23 | 100 nF seramik kondansatör | 6 | 2 Taban (motor uçları) | Motor fırçalarının elektrik gürültüsünü bastırır. Motor uçlarına lehimlenir. |
| P24 | 470 µF 25 V elektrolitik kondansatör | 2 | 4 Ara kat | Güç hattında enerji deposu. Motor kalkışında voltaj düşüşünü yumuşatır. |
| P25 | Delikli pertinaks (perfboard), 7×9 cm | 2 | 4 Ara kat | Ana devre kartı. Parçalar bu delikli karta lehimlenir. |
| P26 | Dişi pin header (ESP32 için soket) | 2 sıra | 4 Ara kat | ESP32'yi karta lehimsiz takar. Kart sökülebilir kalır. |
| P27 | Erkek pin header, JST-XH konnektör seti | 1 | 2 ve 4 | Sensör ve motor kablolarını karta takılıp çıkarılabilir yapar. |
| P28 | Silikon kablo: 18 AWG (güç), 24–26 AWG (sinyal) | 1 | 2 ve 4 | Parçaları birbirine bağlar. Kalın kablo güç, ince kablo sinyal taşır. |
| P29 | Daralan makaron seti | 1 | 4 Ara kat | Lehim noktasını yalıtır. Isıtınca kablonun üstüne sıkıca oturur. |
| P30 | M3 vida, somun, aralık parçası seti | 1 | 2 ve 4 | Katları ve kartları gövdeye sabitler. Aralık parçası katlar arasında boşluk bırakır. |
| P31 | Cırt bant + mikrofiber bez | 1 | 1 Taban altı | Arkadaki paspas. Robot ilerlerken zemini kuru veya hafif nemli siler. |
| P32 | Toz haznesi filtresi (HEPA parçası veya ince sünger) | 1 | 2 Taban | Tozu haznede tutar. Fana toz gitmesini önler. |
| P33 | DC panel soketi 5,5×2,1 mm (dişi), en az 3 A | 1 | 4 Ara kat | Şarj adaptörü buraya takılır. Şarj akımı sigortadan geçip pile gider. Şarjda anahtar kapalı kalır. |

### Gövde parçaları

Bu parçalar B2 tablosunda yoktur. Onları AŞAMA 13'te 3B yazıcı veya dekota (PVC köpük levha) ile üretirsin. G kodları bu rehberin önerisidir. (ÖNERİ)

| Kod | Parça | Adet | Kat | Görev |
|---|---|---|---|---|
| G1 | Taban plakası | 1 | 2 Taban | Tekerlekleri, motorları, hazneyi ve fanı taşır. Robotun iskeletidir. |
| G2 | Ara kat (elektronik katı) | 1 | 4 Ara kat | Devre kartlarını taşır. Aralık parçalarıyla tabana bağlanır. |
| G3 | Örümcek kabuğu ve 8 bacak | 1 | 5 Kabuk | Üst kapak. İçi korur. Ön iki bacak yan fırça kolunu temsil eder. |
| G4 | Ön tampon | 1 | 3 Tampon | Çarpmada geriye kayar ve mikro switchlere basar. |
| G5 | Toz haznesi | 1 | 2 Taban | Emilen tozu ve saçı toplar. Elle çıkarılıp boşaltılır. |
| G6 | Motor yatağı | 3 | 2 Taban | Motorları tabana sabitler. İki kayışı da bas. |
| G7 | Sensör ve anahtar tutucuları | 5 | 2 Taban ve 4 Ara kat | Üç mesafe sensörünü ve iki tampon anahtarını tutar. |
| G8 | Yan fırça adaptörü | 1 | 2 Taban | Motor milini fırça göbeğine bağlar. |

Şekil 1, G1–G6 gruplarını özetler. [G7 tutucularını](../baski/#G7) ve [G8 adaptörünü](../visuals/13-govde-3b.html#G8) üretim modelinde incele. Tüm gruplar için [baskı dosyalarını aç](../baski/).

## Güç akışı

![Şekil 2: Güç ve sinyal akışı](../visuals/png/01-blok-sema.png)

Şekil 2'de kırmızı kablo pil gücünü taşır. Güç bu sırayla akar:

1. Üç hücre (P10) pil yuvasında (P09) seri bağlıdır. Toplam voltaj 9,0–12,6 V olur.
2. BMS (P11) pili korur.
3. XT60 (P16) pil bloğunu robottan ayırmaya yarar.
4. Sigorta (P14) kısa devrede erir.
5. Anahtar (P15) tüm gücü açar ve kapatır.
6. Anahtardan sonra ana güç hattı (VBAT) başlar.
7. VBAT tekerlek motor sürücüsünü (P02), fanı (P17), fırça motorunu (P18) ve buck kartını (P13) besler.
8. Buck kartı 5,0 V üretir. ESP32 (P01) ve uçurum sensörleri (P07) 5,0 V ile çalışır.
9. ESP32 kendi üstünde 3,3 V üretir. Motor sürücünün mantık girişi, mesafe sensörleri (P06) ve enkoderler 3,3 V ile çalışır.
10. Bölücü dirençler (P22) VBAT'ı ölçülebilir bir voltaja düşürür. ESP32 pil seviyesini buradan okur.
11. Şarj adaptörü (P12) DC şarj soketine (P33) takılır. Soket, sigorta ile anahtar arasındaki hatta bağlıdır. Şarj akımı sigortadan geçer ve pile gider. Şarjda anahtarı kapalı tut.

GND (eksi) kabloları Şekil 2'de yoktur. Tüm GND noktaları birbirine bağlıdır.

## Sinyal akışı

Şekil 2'de mavi kablo sinyali taşır. Sinyal, bilgi taşıyan zayıf elektriktir. Sinyal bir parçayı döndürmez. Sadece komut verir veya ölçüm bildirir.

| Yön | GPIO | Bağlantı |
|---|---|---|
| ESP32 → motor sürücü | 25, 26, 27 | Sol motor: AIN1, AIN2, PWMA |
| ESP32 → motor sürücü | 14, 13, 23 | Sağ motor: BIN1, BIN2, PWMB |
| Enkoder → ESP32 | 34, 36 | Sol ve sağ enkoder A sinyali |
| Uçurum sensörü → ESP32 | 35, 39 | Sol ve sağ TCRT5000 DO çıkışı |
| ESP32 ↔ mesafe sensörleri | 21, 22 | I2C: SDA ve SCL |
| ESP32 → mesafe sensörleri | 16, 17, 4 | XSHUT: ön, sol, sağ sensörü sırayla açar |
| Tampon → ESP32 | 18, 19 | Sol ve sağ mikro switch |
| Bölücü → ESP32 | 32 | Pil voltajı ölçümü |
| ESP32 → MOSFET | 33, 5 | Fan ve fırça gücü (PWM) |
| Düğme → ESP32 | 0 | Kart üstündeki BOOT düğmesi: başlat ve durdur |
| ESP32 → LED | 2 | Kart üstündeki LED: durum göstergesi |

Bu tablo `PLAN.md` B5 pin haritası ile aynıdır.

## Adım 1.1 · Parçaları tanı

GEREKENLER

- Telefon veya bilgisayar ve WebGL 2 destekleyen bir tarayıcı.
- Süre yaklaşık 20 dakika.

1. [3B parça dersini aç](../index.html#a1). Kabuğun yönünü görmek için robotu döndür.
2. **Ayır** ile katları ayır. Bir parçaya dokunup kodunu ve görevini oku.
3. **Derse dön** ile kamerayı geri getir. **Modelde bul** ile adı verilen parçayı bulmayı dene.
4. **İleri** ile kontrol kartını, tekerleği ve sensörleri incele.
5. Pil yuvasındaki üç hücreyi bul. Gücün fana nasıl ulaştığını yukarıdaki güç akışından takip et.
6. **Birleştir** ile ayrılmış parçaları yerine getir.

BAŞARI KONTROLÜ

- Her kat için en az iki parçanın kodunu ve görevini söyleyebiliyorsun.
- Pil gücünün fana hangi sırayla ulaştığını söyleyebiliyorsun: pil, BMS, XT60, sigorta, anahtar, VBAT, fan.

OLMAZSA

- Model açılmıyorsa tarayıcıda donanım hızlandırmayı kontrol et. Parça tablosu ve yazılı adımlar model olmadan da okunabilir.
- Fare yoksa (telefon): parçaya dokun. Kod listesindeki satıra da dokunabilirsin.
- Bir parçanın görevini anlamadıysan: "Terimler" tablosunu tekrar oku.

NEDEN

Lehim ve bağlantı adımları parça kodlarını kullanır. Kodları ve görevleri şimdi öğrenirsen, sonraki aşamalarda yanlış parçayı bağlamazsın.

## Notlar

- Şekil 1'deki yerleşim bir ÖNERİ'dir. Kesin yerleşim ve ölçüler [Aşama 13](13-govde.md) içinde verilmiştir.
- Şekil 1'deki parça biçimleri temsilidir. Senin aldığın parça biraz farklı görünebilir. Parçanın doğru olup olmadığını AŞAMA 2'deki "doğru parçayı nasıl tanırım" satırıyla kontrol et.
- DOĞRULANMADI: ESP32 DevKit V1 kartındaki iki pin sırası arasındaki mesafe. Bazı kartlar farklıdır. AŞAMA 14'te kartını ölç.
- Açık soru S1 (`CLAUDE.md` bölüm 8): B4'e göre uçurum sensörleri (P07) 5,0 V ile beslenir. Bu durumda sensör çıkışı ESP32'ye 5 V verebilir. ESP32 girişleri en çok 3,6 V kabul eder. ÖNERİ: sensörleri 3,3 V ile besle. Bu karar AŞAMA 10'dan önce kullanıcıya sorulur. Şekil 2 şimdilik B4'ü olduğu gibi gösterir.
