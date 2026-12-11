# 02 · Malzeme ve alet listesi (alışveriş listesi)

Bu sayfa robot için gereken tüm parçaları ve aletleri listeler. Tüm parçaları ilk lehimden önce al. Bir parça eksik olursa o aşamada durursun.

Bu rehberde fiyat, mağaza linki ve stok bilgisi yoktur. Bu bilgiler hızla değişir. Her parçada "satın alırken kontrol et" kuralı geçerlidir.

Dosyalar:

- [`hardware/bom.csv`](../hardware/bom.csv): tüm liste, tablo dosyası. BOM (Bill of Materials) malzeme listesi demektir. Dosyayı Excel, LibreOffice veya Google E-Tablolar ile açabilirsin.
- Bu sayfa: aynı liste, açıklamalı.

## İşaretler

| İşaret | Anlamı |
|---|---|
| UYUMLU | Alternatif parça çalışır. Güç mimarisi (B4) ve pin haritası (B5) değişmez. |
| UYUMLU, ÖNERİLMEZ | Alternatif parça çalışır. Bir dezavantajı vardır. Nedenini oku. |
| UYUMSUZ | Alternatif parça bu robotta çalışmaz veya tehlikelidir. Satın alma. |
| ÖNERİ | Rehberi yazanın önerisi. Zorunlu değil. |
| DOĞRULANMADI | Bu bilgi kontrol edilmedi. Satıcının bilgisini ve parçanın etiketini oku. |

## Adım 2.1 · Listeyi hazırla

GEREKENLER

- Bu sayfa ve `hardware/bom.csv`.
- Kalem veya tablo programı.
- Süre: 30 dakika.

1. `hardware/bom.csv` dosyasını indir.
2. Dosyayı tablo programında aç.
3. Aşağıdaki "Hızlı kontrol listesi" tablosunu yazdır veya kopyala.
4. Elinde olan parçaları listeden işaretle.
5. Kalan parçaları "Mağaza türü" sütununa göre grupla.

BAŞARI KONTROLÜ

- Listede 32 parça satırı ve 1 isteğe bağlı satır var.
- Her eksik parçanın yanında bir mağaza türü yazılı.

OLMAZSA

- CSV dosyasında Türkçe harfler bozuk görünüyorsa: tablo programında "UTF-8" kodlamasını seç.
- Tablo programın yoksa: bu sayfadaki "Hızlı kontrol listesi" tablosunu kullan.

NEDEN

Parçaları gruplarsan daha az siparişle hepsini alırsın. Daha az kargo ve daha az bekleme olur.

## Adım 2.2 · Mağaza türünü seç

GEREKENLER

- Adım 2.1'deki gruplanmış liste.
- Süre: 30 dakika.

1. Aşağıdaki mağaza türleri tablosunu oku.
2. Her parça grubu için bir mağaza türü seç.
3. Satıcının ürün sayfasında parçanın etiket fotoğrafını bul.
4. Etiketi bu sayfadaki "Doğru parçayı nasıl tanırım" satırıyla karşılaştır.
5. Uymayan ürünü sepete ekleme.

| Kod | Mağaza türü | Bu türden ne alınır | Dikkat |
|---|---|---|---|
| K | Elektronik komponent mağazası | Direnç, kondansatör, diyot, MOSFET, pin header, pertinaks, anahtar | Değerleri ve kılıf tipini (TO-220, DO-41) kontrol et. |
| R | Robotik ve maker mağazası | ESP32, sensör modülleri, motor sürücü, N20 motor, tekerlek, buck | Modülün pin adlarını ürün fotoğrafında kontrol et. |
| M | Model ve RC hobi mağazası | XT60, silikon kablo, BMS, makaron, pil kutusu | Konnektörün orijinal olup olmadığını satıcıya sor. |
| Y | 3B yazıcı yedek parça satıcısı | Blower fan, vida ve aralık parçası | Fanın 12 V olduğunu kontrol et. 24 V fanlar da satılır. |
| S | Robot süpürge yedek parça satıcısı | Yan fırça, HEPA filtre | Ölçüleri not et. Robot modeline göre değişir. |
| H | Hırdavat veya tuhafiye | Vida, somun, cırt bant, mikrofiber bez, sigorta yuvası | Vida çapının M3 olduğunu kontrol et. |
| B | Pil ve şarj ürünleri satıcısı | 18650 hücre, şarj adaptörü | Markalı hücre al. Aşırı ucuz hücreden kaçın. |
| P | Genel pazaryeri | Hemen her parça | Satıcı puanını ve ürün yorumlarını oku. Sahte ürün riski daha yüksektir. Yurt dışı gönderiler uzun sürebilir. |

BAŞARI KONTROLÜ

- Her parça için ürün sayfasındaki etiket, "Doğru parçayı nasıl tanırım" satırına uyuyor.

OLMAZSA

- Satıcı etiket fotoğrafı vermiyorsa: satıcıya parça kodunu ve değerleri sor. Cevap gelmezse başka satıcı seç.
- Bir parçayı Türkiye'de bulamıyorsan: aynı satırdaki UYUMLU alternatife bak.

NEDEN

Aynı adla satılan parçaların değerleri farklı olabilir. Etiketi okumak yanlış parça riskini azaltır.

## Adım 2.3 · Pili ve hücreleri satın al

> **GÜVENLİK UYARISI · LİTYUM PİL**
>
> Sahte veya ikinci el 18650 hücre ısınabilir ve yanabilir.
> Hücreyi tanınmış bir pil satıcısından al.
> Ezik, şişkin veya kılıfı yırtık hücreyi kabul etme.
> Hücreleri kargodan çıkarınca metal bir yüzeye yan yana koyma.

GEREKENLER

- P09, P10, P11, P12 satırları.
- Süre: 20 dakika.

1. Üç hücreyi aynı satıcıdan, tek siparişte al.
2. Üç hücrenin aynı marka ve aynı model olduğunu kontrol et.
3. Hücre kapasitesinin 3500 mAh'ten yüksek yazmadığını kontrol et.
4. Pil yuvasının (P09) "seri" ve 3S olduğunu kontrol et.
5. Şarj adaptörünün (P12) çıkışının 12,6 V olduğunu kontrol et.

BAŞARI KONTROLÜ

- Üç hücre aynı model.
- Pil yuvası, BMS ve şarj adaptörü 3S (12,6 V) için.

OLMAZSA

- Hücreler farklı model geldiyse: kullanma. Satıcıya iade et.
- Şarj adaptörü 12 V yazıyorsa (12,6 V değil): kullanma. Bu adaptör Li-ion şarj etmez.

NEDEN

Seri bağlı hücreler eşit olmazsa biri aşırı boşalır veya aşırı dolar. BMS bunu sınırlar ama tamamen önlemez.

## Adım 2.4 · Gelen parçaları kontrol et

GEREKENLER

- Gelen tüm paketler.
- Bu sayfanın "Parça parça liste" bölümü.
- Etiketli küçük poşetler veya kutular.
- Süre: 45 dakika.

1. Paketleri tek tek aç.
2. Her parçayı "Doğru parçayı nasıl tanırım" satırıyla karşılaştır.
3. Uyan parçayı poşete koy.
4. Poşetin üstüne parça kodunu yaz (örnek: P03).
5. Hızlı kontrol listesinde parçayı işaretle.
6. Hücreleri (P10) kendi kutusunda, metalden uzak sakla.

BAŞARI KONTROLÜ

- Hızlı kontrol listesinde 33 satırın hepsi işaretli.
- Her poşetin üstünde bir parça kodu yazılı.

OLMAZSA

- Bir parça uymuyorsa: o parçayı ayrı bir poşete koy. Üstüne "UYMUYOR" yaz. Satıcıya iade et.
- Emin değilsen: parçanın fotoğrafını çek ve etiketini oku. AŞAMA 5'te multimetre ile ölçebilirsin.

NEDEN

Kodlu poşetler, lehim adımlarında doğru parçayı hızlı bulmanı sağlar. Yanlış parça bir sonraki aşamada zarar verebilir.

## Hızlı kontrol listesi

| Alındı | Kod | Parça | Adet | Not |
|---|---|---|---|---|
| [ ] | P01 | ESP32 DevKit V1 (38 pin) | 1 | Robotun beyni |
| [ ] | P02 | TB6612FNG motor sürücü kartı | 1 | İki tekerlek motoru |
| [ ] | P03 | N20 redüktörlü motor, 12 V, ~200 rpm, enkoderli | 2 | Tekerlek motoru |
| [ ] | P04 | N20 uyumlu tekerlek, ~43 mm | 2 | — |
| [ ] | P05 | Sarhoş teker (ball caster), küçük | 1 | Ön destek |
| [ ] | P06 | VL53L0X mesafe sensörü (ToF: ışık uçuş süresi) | 3 | Ön, sol-ön, sağ-ön |
| [ ] | P07 | TCRT5000 IR sensör modülü | 2 | Uçurum (merdiven) algılama |
| [ ] | P08 | Mikro switch, kollu | 2 | Ön tampon |
| [ ] | P09 | 3S 18650 pil yuvası | 1 | Hücreye lehim YOK |
| [ ] | P10 | 18650 Li-ion hücre, aynı model ve şarj seviyesi | 3 | Markalı hücre al |
| [ ] | P11 | 3S BMS (pil koruma kartı), en az 10 A | 1 | — |
| [ ] | P12 | 12,6 V Li-ion şarj adaptörü, 1–2 A | 1 | Sadece 3S için |
| [ ] | P13 | MP1584 veya LM2596 voltaj düşürücü (buck) | 1 | 5,0 V'a ayarlanır |
| [ ] | P14 | Bıçak sigorta yuvası + 5 A sigorta | 1 | — |
| [ ] | P15 | Açma-kapama anahtarı, en az 5 A | 1 | — |
| [ ] | P16 | XT60 konnektör çifti | 1 | Pil bağlantısı |
| [ ] | P17 | 12 V radyal (blower) fan, ~97×33 mm | 1 | Emiş |
| [ ] | P18 | N20 motor, 12 V, düşük devir (~60 rpm) | 1 | Yan fırça |
| [ ] | P19 | Yan fırça (robot süpürge yedek parçası) | 1 | — |
| [ ] | P20 | IRLZ44N MOSFET (lojik seviye transistör) | 2 | Fan ve fırça anahtarı |
| [ ] | P21 | 1N5819 Schottky diyot | 2 | MOSFET koruması |
| [ ] | P22 | Direnç seti: 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ | 1 | — |
| [ ] | P23 | 100 nF seramik kondansatör | 6 | Motor gürültü filtresi |
| [ ] | P24 | 470 µF 25 V elektrolitik kondansatör | 2 | Güç hattı |
| [ ] | P25 | Delikli pertinaks (perfboard), 7×9 cm | 2 | Ana devre kartı |
| [ ] | P26 | Dişi pin header (ESP32 için soket) | 2 sıra | ESP32 sökülebilir kalır |
| [ ] | P27 | Erkek pin header, JST-XH konnektör seti | 1 | — |
| [ ] | P28 | Silikon kablo: 18 AWG (güç), 24–26 AWG (sinyal) | 1 | Kırmızı/siyah + renkli |
| [ ] | P29 | Daralan makaron seti | 1 | — |
| [ ] | P30 | M3 vida, somun, aralık parçası seti | 1 | — |
| [ ] | P31 | Cırt bant + mikrofiber bez | 1 | Paspas |
| [ ] | P32 | Toz haznesi filtresi (HEPA parçası veya ince sünger) | 1 | — |
| [ ] | P33 | DC panel soketi 5,5×2,1 mm (dişi), en az 3 A | 1 | Şarj girişi |
| [ ] | İsteğe bağlı | PCA9685 servo kartı + SG90 servo ×2–6 + ayrı 5 V 3 A buck | 1 | Hareketli süs bacak |

## Parça parça liste

### P01 · ESP32 DevKit V1 (38 pin)

- **Adet:** 1
- **Görev:** Robotun beyni. Sensörleri okur, motorlara komut verir, Wi-Fi sayfasını açar.
- **Arama anahtar kelimesi:** ESP32 DevKit V1 38 pin; ESP-WROOM-32 geliştirme kartı
- **Doğru parçayı nasıl tanırım:** Üstünde metal kapaklı ESP-WROOM-32 modülü olmalı. Her iki kenarda 19 pin olmalı (toplam 38). Kartta EN ve BOOT adlı iki düğme olmalı. USB çipi CP2102 veya CH340 olmalı.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - ESP32 DevKit V1, 30 pin · **UYUMLU**. B5'teki tüm GPIO'lar 30 pinli kartta da vardır. Kart kısa olduğu için dişi soket boyu ve figür değişir. DOĞRULANMADI: pin etiketlerini kendi kartında kontrol et.
  - ESP32-DevKitC (38 pin) · **UYUMLU**. Aynı ESP-WROOM-32 modülünü kullanır. DOĞRULANMADI: pin sırası DevKit V1'den farklı olabilir. Kablolamayı kartın etiketlerine göre yap.
  - ESP32-S2, ESP32-S3, ESP32-C3 kartları · **UYUMSUZ**. GPIO numaraları ve sadece-giriş pinleri farklıdır. B5 pin haritası bozulur.

### P02 · TB6612FNG motor sürücü kartı

- **Adet:** 1
- **Görev:** ESP32'nin zayıf sinyalini motorları döndürecek güce çevirir. İki tekerlek motorunu sürer.
- **Arama anahtar kelimesi:** TB6612FNG motor sürücü modülü
- **Doğru parçayı nasıl tanırım:** Küçük kart (yaklaşık 2×2 cm). Çipin üstünde TB6612FNG yazmalı. 16 pin olmalı. Pin adları: VM, VCC, GND, AO1, AO2, BO1, BO2, PWMA, AIN1, AIN2, STBY, BIN1, BIN2, PWMB.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - L298N motor sürücü kartı · **UYUMLU, ÖNERİLMEZ**. Pin mantığı benzerdir (IN1, IN2, ENA). Kart büyüktür ve ısınır. Motora giden voltajda yaklaşık 2 V kayıp olur. DOĞRULANMADI: kartın 3,3 V sinyali tanıması.
  - DRV8833 motor sürücü kartı · **UYUMSUZ**. En yüksek motor voltajı yaklaşık 10,8 V'tur. Dolu 3S pil 12,6 V verir.

### P03 · N20 redüktörlü motor, 12 V, ~200 rpm, enkoderli

- **Adet:** 2
- **Görev:** Tekerleği döndürür. Arkasındaki enkoder, tekerleğin kaç tur döndüğünü sayar.
- **Arama anahtar kelimesi:** N20 12V 200 rpm enkoderli redüktörlü motor; N20 encoder gear motor 12V 200RPM
- **Doğru parçayı nasıl tanırım:** Metal dişli kutusu yaklaşık 12×10 mm olmalı. Etikette 12 V ve yaklaşık 200 rpm yazmalı. Motorun arkasında küçük bir enkoder kartı ve mıknatıs disk olmalı. Enkoder kartında 6 pin olmalı (motor +, motor −, VCC, GND, A, B).
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - N20 12 V, 150–300 rpm, enkoderli · **UYUMLU**. Hız değişir. Yazılım enkoderle hızı ayarlar. 300 rpm üstü robotu kontrol etmeyi zorlaştırır.
  - N20 6 V veya 3 V motor · **UYUMSUZ**. Motor 12,6 V'a dayanmaz. B4'te motor sürücü VBAT ile beslenir.
  - JGA25-370 12 V enkoderli motor · **UYUMLU, ÖNERİLMEZ**. Elektrik bağlantısı aynıdır. Motor çok büyüktür. Motor yatağı ve gövde (AŞAMA 13) değişir.

### P04 · N20 uyumlu tekerlek, ~43 mm

- **Adet:** 2
- **Görev:** Robotu zeminde taşır. İki tekerlek farklı hızla dönünce robot döner.
- **Arama anahtar kelimesi:** N20 tekerlek 43 mm 3 mm D mil
- **Doğru parçayı nasıl tanırım:** Tekerleğin göbek deliği 3 mm D biçimli olmalı (N20 mili). Çap yaklaşık 43 mm olmalı. Lastik yüzeyi kaymaz olmalı.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - N20 tekerlek, 34–48 mm · **UYUMLU**. Robot yüksekliği ve hızı biraz değişir. Enkoder kalibrasyonu (AŞAMA 8) farkı düzeltir. Sarhoş teker yüksekliğini yeniden kontrol et.

### P05 · Sarhoş teker (ball caster), küçük

- **Adet:** 1
- **Görev:** Önde üçüncü destek noktasıdır. Her yöne serbest döner.
- **Arama anahtar kelimesi:** ball caster sarhoş teker küçük metal bilye
- **Doğru parçayı nasıl tanırım:** Bir yuva içinde serbest dönen bir bilye olmalı. Toplam yükseklik yaklaşık 10 mm olmalı. DOĞRULANMADI: seçtiğin tekerleklerle tabanın yere paralel kaldığını ölç.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - Plastik bilyeli sarhoş teker · **UYUMLU**. Daha hafiftir. Parkede iz bırakmaz.
  - Mobilya tekerleği (döner) · **UYUMSUZ**. Çok yüksektir. Robot öne eğilir.

### P06 · VL53L0X mesafe sensörü (ToF: ışık uçuş süresi)

- **Adet:** 3
- **Görev:** Önündeki engele olan uzaklığı milimetre olarak ölçer. Ön, sol-ön ve sağ-ön.
- **Arama anahtar kelimesi:** VL53L0X lazer mesafe sensörü modülü GY-VL53L0XV2
- **Doğru parçayı nasıl tanırım:** Küçük kart üstünde siyah, iki camlı sensör çipi olmalı. Pinlerde mutlaka XSHUT yazmalı. Diğer pinler: VIN, GND, SCL, SDA, GPIO1.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - VL53L1X modülü · **UYUMLU, ÖNERİLMEZ**. Bağlantı aynıdır (I2C + XSHUT). Menzil daha uzundur. Kod kütüphanesi farklıdır. Bu rehberin kodu VL53L0X içindir.
  - HC-SR04 ultrasonik sensör · **UYUMSUZ**. I2C kullanmaz. Her sensör iki ayrı pin ister. Çıkışı 5 V'tur. B5 pin haritası bozulur.
  - XSHUT pini olmayan VL53L0X kartı · **UYUMSUZ**. Üç sensöre ayrı adres verilemez (AŞAMA 9).

### P07 · TCRT5000 IR sensör modülü

- **Adet:** 2
- **Görev:** Zemini görür. Zemin kaybolunca (merdiven kenarı) robotu durdurur.
- **Arama anahtar kelimesi:** TCRT5000 kızılötesi çizgi izleme sensör modülü
- **Doğru parçayı nasıl tanırım:** Kartın bir ucunda yan yana iki küçük göz olmalı (biri mavi veya şeffaf, biri siyah). Kartta mavi bir ayar potansiyometresi ve LM393 çipi olmalı. Pinlerde DO yazmalı.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - TCRT5000 3 pinli modül (VCC, GND, DO) · **UYUMLU**. Robot sadece DO çıkışını kullanır.
  - Çıplak TCRT5000 sensör (kartsız) · **UYUMSUZ**. Karşılaştırıcı devre ve ayar potansiyometresi yoktur. Ek devre gerekir.

### P08 · Mikro switch, kollu

- **Adet:** 2
- **Görev:** Ön tampon bir şeye çarpınca kapanır. ESP32 çarpmayı bu düğmeden öğrenir.
- **Arama anahtar kelimesi:** kollu mikro switch KW11-3Z
- **Doğru parçayı nasıl tanırım:** Küçük siyah gövde, üstünde metal kol olmalı. Kola basınca 'klik' sesi gelmeli. Üç bacak olmalı: COM, NO, NC.
- **Mağaza türü:** K (Elektronik komponent mağazası), R (Robotik ve maker mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - Makaralı kollu mikro switch · **UYUMLU**. Makara tamponun kaymasını kolaylaştırır.

### P09 · 3S 18650 pil yuvası

- **Adet:** 1
- **Görev:** Üç pili seri tutar. Pile lehim yapmadan bağlantı sağlar.
- **Arama anahtar kelimesi:** 3S 18650 pil yuvası seri
- **Doğru parçayı nasıl tanırım:** Üç hücre yeri olmalı. Hücreler SERİ bağlanmalı: bir hücrenin artısı sonrakinin eksisine bağlı olmalı. Etikette 11,1 V veya 12 V yazmalı. Paralel yuvada etiket 3,7 V yazar.
- **Mağaza türü:** K (Elektronik komponent mağazası), M (Model ve RC hobi mağazası), B (Pil ve şarj ürünleri satıcısı), P (Genel pazaryeri)
- **Alternatifler:**
  - Tek hücrelik yuva ×3 (seri kablolu) · **UYUMLU**. Yuvaları kabloyla seri bağlarsın. Bağlantı noktası çoğalır.
  - Hazır 3S 18650 pil paketi (BMS dahil) · **UYUMLU, ÖNERİLMEZ**. Hücre değiştirilemez. BMS akımını ve dengeleme özelliğini kontrol et.
  - Paralel 18650 yuvası · **UYUMSUZ**. 3,7 V verir. B4'teki 9,0–12,6 V elde edilemez.

### P10 · 18650 Li-ion hücre, aynı model ve şarj seviyesi

- **Adet:** 3
- **Görev:** Enerji kaynağı. Üç hücre seri bağlanınca 9,0–12,6 V verir.
- **Arama anahtar kelimesi:** 18650 Li-ion hücre orijinal; 18650 2500–3500 mAh
- **Doğru parçayı nasıl tanırım:** Boy 65 mm, çap 18 mm olmalı. Üç hücre aynı marka ve aynı model olmalı. Gövde ezik, delik veya yırtık olmamalı. 3500 mAh üstü kapasite yazan hücre büyük olasılıkla sahtedir. Korumalı (protected) hücre 69 mm civarındadır ve yuvaya sığmayabilir.
- **Mağaza türü:** B (Pil ve şarj ürünleri satıcısı), K (Elektronik komponent mağazası), M (Model ve RC hobi mağazası)
- **Alternatifler:**
  - Korumalı 18650 hücre · **UYUMLU, ÖNERİLMEZ**. Daha uzundur. Yuvaya sığdığını kontrol et. BMS zaten koruma yapar.
  - 21700 hücre · **UYUMSUZ**. Daha büyüktür. P09 yuvasına sığmaz.
  - Söküm (ikinci el) hücre · **UYUMSUZ**. Kapasitesi ve iç direnci bilinmez. Hücreler eşit olmaz.

### P11 · 3S BMS (pil koruma kartı), en az 10 A

- **Adet:** 1
- **Görev:** Pili aşırı şarjdan, aşırı boşalmadan ve kısa devreden korur.
- **Arama anahtar kelimesi:** 3S BMS 10A 12.6V lityum pil koruma kartı
- **Doğru parçayı nasıl tanırım:** Kartta 3S yazmalı. Akım değeri en az 10 A olmalı. Lehim pedleri: B−, B1, B2, B+ (bazı kartlarda BM) ve P−, P+ (veya C−) olmalı.
- **Mağaza türü:** M (Model ve RC hobi mağazası), K (Elektronik komponent mağazası), R (Robotik ve maker mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - 3S BMS 15–20 A · **UYUMLU**. Daha büyük akım payı verir.
  - 4S veya 2S BMS · **UYUMSUZ**. Hücre sayısı 3 değildir. Kesme voltajları yanlış olur.

### P12 · 12,6 V Li-ion şarj adaptörü, 1–2 A

- **Adet:** 1
- **Görev:** Pili şarj eder. Robotun içinde değil, prizde durur.
- **Arama anahtar kelimesi:** 12.6V 2A lityum pil şarj adaptörü
- **Doğru parçayı nasıl tanırım:** Etiketteki çıkış değeri 12,6 V DC olmalı. Akım 1 A veya 2 A olmalı. Etikette Li-ion veya lityum yazmalı. Şarj bitince adaptör üstündeki ışık renk değiştirmeli.
- **Mağaza türü:** B (Pil ve şarj ürünleri satıcısı), M (Model ve RC hobi mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - 3S denge (balance) şarj cihazı · **UYUMLU**. Hücreleri tek tek dengeler. Daha güvenlidir. Kullanımı daha karmaşıktır.
  - 12 V adaptör (normal) · **UYUMSUZ**. 12,6 V'a ulaşmaz veya akım sınırı yoktur. Li-ion şarj için yapılmamıştır.
  - Kurşun-asit akü şarj cihazı · **UYUMSUZ**. Şarj voltajı ve yöntemi farklıdır. Yangın tehlikesi vardır.

### P13 · MP1584 veya LM2596 voltaj düşürücü (buck)

- **Adet:** 1
- **Görev:** Pil voltajını 5,0 V'a düşürür. ESP32 ve sensörler bu 5 V ile çalışır.
- **Arama anahtar kelimesi:** MP1584EN ayarlı voltaj düşürücü; LM2596 step down modül
- **Doğru parçayı nasıl tanırım:** Kartta IN+, IN−, OUT+, OUT− yazmalı. Üstünde küçük bir ayar potansiyometresi (vida başlı) olmalı. Giriş voltajı en az 16 V'a dayanmalı.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - Sabit 5 V çıkışlı buck modülü (en az 2 A) · **UYUMLU**. Ayar gerekmez. Girişin 12,6 V'a dayandığını kontrol et.
  - 7805 doğrusal regülatör · **UYUMLU, ÖNERİLMEZ**. Fazla gücü ısıya çevirir. Soğutucu gerekir. Pil daha çabuk biter.

### P14 · Bıçak sigorta yuvası + 5 A sigorta

- **Adet:** 1
- **Görev:** Kısa devrede erir ve akımı keser. Kabloları ve pili korur.
- **Arama anahtar kelimesi:** bıçak sigorta yuvası kablolu + 5A bıçak sigorta
- **Doğru parçayı nasıl tanırım:** Sigorta ve yuva aynı boyda olmalı: mini veya standart bıçak. Sigortanın üstünde 5 yazmalı. Yuvanın kablosu en az 18 AWG kalınlıkta olmalı.
- **Mağaza türü:** H (Hırdavat veya tuhafiye), K (Elektronik komponent mağazası), M (Model ve RC hobi mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - Cam sigorta 5×20 mm, 5 A + kablolu yuva · **UYUMLU**. Aynı korumayı verir. Boyu biraz uzundur.

### P15 · Açma-kapama anahtarı, en az 5 A

- **Adet:** 1
- **Görev:** Robotun tüm gücünü açar ve kapatır.
- **Arama anahtar kelimesi:** rocker anahtar 2 pin 6A; açma kapama anahtarı
- **Doğru parçayı nasıl tanırım:** Akım değeri en az 5 A olmalı. DOĞRULANMADI: birçok anahtarın etiketi sadece AC (örnek: 6 A 250 V AC) değerini verir. DC değeri yazan anahtarı tercih et.
- **Mağaza türü:** K (Elektronik komponent mağazası), H (Hırdavat veya tuhafiye), P (Genel pazaryeri)
- **Alternatifler:**
  - Toggle (kollu) anahtar, en az 5 A · **UYUMLU**. Gövdeye montaj biçimi değişir (AŞAMA 13).
  - Kayar anahtar (slide switch) küçük · **UYUMSUZ**. Genelde 0,5 A gibi küçük akım taşır. Motor akımında ısınır.

### P16 · XT60 konnektör çifti

- **Adet:** 1
- **Görev:** Pil bloğunu robottan güvenle ayırmaya yarar. Ters takılmaz.
- **Arama anahtar kelimesi:** XT60 erkek dişi konnektör çifti
- **Doğru parçayı nasıl tanırım:** Sarı plastik gövde, bir köşesi pahlı olmalı. Çiftte bir erkek ve bir dişi olmalı. Arkada lehim kapları olmalı.
- **Mağaza türü:** M (Model ve RC hobi mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - XT30 konnektör çifti · **UYUMLU**. Daha küçüktür. Bu robotun akımına yeter.
  - Kutupsuz konnektör (örnek: banana fiş) · **UYUMSUZ**. Ters takılabilir. Ters bağlantı kartları yakar.

### P17 · 12 V radyal (blower) fan, ~97×33 mm

- **Adet:** 1
- **Görev:** Havayı emer. Toz ve saç havayla birlikte hazneye girer.
- **Arama anahtar kelimesi:** 9733 blower fan 12V; 97x97x33 radyal fan 12V
- **Doğru parçayı nasıl tanırım:** Salyangoz biçimli gövde olmalı. Hava üstten girmeli, yandan çıkmalı. Etikette 12 V DC yazmalı. İki kablo olmalı (kırmızı +, siyah −). DOĞRULANMADI: fan akımı modele göre değişir. Etiketteki akım değerini not et.
- **Mağaza türü:** Y (3B yazıcı yedek parça satıcısı), R (Robotik ve maker mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - 5015 blower fan 12 V · **UYUMLU, ÖNERİLMEZ**. Elektrik bağlantısı aynıdır. Fan küçüktür, emiş zayıflar. Hazne bağlantısı değişir (AŞAMA 13).
  - 12 V kare eksenel fan (PC fanı) · **UYUMLU, ÖNERİLMEZ**. Elektrik bağlantısı aynıdır. Emiş basıncı düşüktür. Filtre arkasında zayıf kalır.
  - 5 V blower fan · **UYUMSUZ**. B4'te fan VBAT ile beslenir. 5 V fan 12,6 V'ta bozulur.

### P18 · N20 motor, 12 V, düşük devir (~60 rpm)

- **Adet:** 1
- **Görev:** Yan fırçayı döndürür.
- **Arama anahtar kelimesi:** N20 12V 60 rpm redüktörlü motor
- **Doğru parçayı nasıl tanırım:** P03 ile aynı gövde olmalı. Etikette 12 V ve yaklaşık 60 rpm yazmalı. Enkoder gerekmez.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - N20 12 V, 30–100 rpm · **UYUMLU**. Fırça hızı değişir. PWM ile ayarlanır.
  - N20 6 V motor · **UYUMSUZ**. B4'te fırça motoru VBAT ile beslenir. 6 V motor 12,6 V'ta bozulur.

### P19 · Yan fırça (robot süpürge yedek parçası)

- **Adet:** 1
- **Görev:** Köşedeki ve duvar dibindeki tozu robotun önüne süpürür.
- **Arama anahtar kelimesi:** robot süpürge yan fırça yedek
- **Doğru parçayı nasıl tanırım:** Ortada bir göbek ve 3 veya 5 fırça kolu olmalı. Göbek N20 miline doğrudan oturmaz. AŞAMA 13'te bir ara parça (adaptör) basılır. ÖNERİ: göbeği ölçülebilir, düz tabanlı bir model seç.
- **Mağaza türü:** S (Robot süpürge yedek parça satıcısı), P (Genel pazaryeri)
- **Alternatifler:**
  - Elle yapılmış fırça (diş fırçası kılı + 3B baskı göbek) · **UYUMLU, ÖNERİLMEZ**. Ucuzdur. Kıllar çabuk dağılır.

### P20 · IRLZ44N MOSFET (lojik seviye transistör)

- **Adet:** 2
- **Görev:** Elektronik anahtar. ESP32'nin sinyaliyle fanı ve fırça motorunu açar.
- **Arama anahtar kelimesi:** IRLZ44N MOSFET TO-220
- **Doğru parçayı nasıl tanırım:** Üç bacaklı siyah gövde, arkada delikli metal plaka (TO-220) olmalı. Üstünde IRLZ44N yazmalı. 'L' harfi önemlidir: L, düşük kapı voltajıyla çalışır demektir.
- **Mağaza türü:** K (Elektronik komponent mağazası)
- **Alternatifler:**
  - IRLB8721 · **UYUMLU**. Lojik seviye MOSFET'tir. 3,3 V kapı voltajıyla iyi açılır.
  - IRFZ44N (L harfi yok) · **UYUMSUZ**. Lojik seviye değildir. ESP32'nin 3,3 V'u ile tam açılmaz ve ısınır.

### P21 · 1N5819 Schottky diyot

- **Adet:** 2
- **Görev:** Motor kapanınca oluşan ters gerilimi yutar. MOSFET'i korur.
- **Arama anahtar kelimesi:** 1N5819 schottky diyot
- **Doğru parçayı nasıl tanırım:** Siyah küçük silindir gövde, bir ucunda gri çizgi olmalı. Gri çizgi katot (eksi) tarafıdır. Üstünde 1N5819 yazmalı.
- **Mağaza türü:** K (Elektronik komponent mağazası)
- **Alternatifler:**
  - 1N5822 schottky diyot · **UYUMLU**. Daha büyük akım taşır. Gövdesi biraz büyüktür.
  - 1N4007 diyot · **UYUMLU, ÖNERİLMEZ**. Daha yavaştır. Küçük motorlarda yine de korur.

### P22 · Direnç seti: 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ

- **Adet:** 1
- **Görev:** Akımı sınırlar ve voltajı böler. Pil ölçümü ve MOSFET kapısı için.
- **Arama anahtar kelimesi:** 1/4W direnç 100 ohm 10K 33K 100K metal film
- **Doğru parçayı nasıl tanırım:** Renk bantları (4 bantlı direnç, son bant altın): 100 Ω kahverengi-siyah-kahverengi, 10 kΩ kahverengi-siyah-turuncu, 33 kΩ turuncu-turuncu-turuncu, 100 kΩ kahverengi-siyah-sarı. Emin değilsen multimetreyle ölç (AŞAMA 5).
- **Mağaza türü:** K (Elektronik komponent mağazası)
- **Alternatifler:**
  - Karışık direnç seti (yüzlerce değer) · **UYUMLU**. İhtiyaç olan dört değeri içerdiğini kontrol et.

### P23 · 100 nF seramik kondansatör

- **Adet:** 6
- **Görev:** Motor fırçalarının elektrik gürültüsünü bastırır. Motor uçlarına lehimlenir.
- **Arama anahtar kelimesi:** 100nF seramik kondansatör 104 50V
- **Doğru parçayı nasıl tanırım:** Küçük, yassı, genelde turuncu veya mavi gövde olmalı. Üstünde 104 yazmalı (104 = 100 nF). Bacakların kutbu yoktur.
- **Mağaza türü:** K (Elektronik komponent mağazası)
- **Alternatifler:**
  - 47–220 nF seramik (473, 224) · **UYUMLU**. Aynı gürültü filtreleme görevini yapar.

### P24 · 470 µF 25 V elektrolitik kondansatör

- **Adet:** 2
- **Görev:** Güç hattında enerji deposu. Motor kalkışında voltaj düşüşünü yumuşatır.
- **Arama anahtar kelimesi:** 470uF 25V elektrolitik kondansatör
- **Doğru parçayı nasıl tanırım:** Silindir gövde olmalı. Üstünde 470 µF ve 25 V yazmalı. Gövdedeki açık renkli şerit eksi (−) bacağı gösterir. Uzun bacak artıdır.
- **Mağaza türü:** K (Elektronik komponent mağazası)
- **Alternatifler:**
  - 470 µF 35 V · **UYUMLU**. Daha yüksek voltaja dayanır. Gövdesi biraz büyüktür.
  - 470 µF 10 V veya 16 V · **UYUMSUZ**. 12,6 V'a karşı güvenlik payı yetersizdir veya yoktur.

### P25 · Delikli pertinaks (perfboard), 7×9 cm

- **Adet:** 2
- **Görev:** Ana devre kartı. Parçalar bu delikli karta lehimlenir.
- **Arama anahtar kelimesi:** delikli pertinaks 7x9 cm çift yüzlü 2.54 mm
- **Doğru parçayı nasıl tanırım:** Delik aralığı 2,54 mm olmalı. Boyut 7×9 cm olmalı. ÖNERİ: yeşil, çift yüzlü, delikleri metal kaplı kartı seç. Kahverengi tek yüzlü kart lehimde daha kolay bozulur.
- **Mağaza türü:** K (Elektronik komponent mağazası), R (Robotik ve maker mağazası)
- **Alternatifler:**
  - Şeritli pertinaks (stripboard) · **UYUMLU, ÖNERİLMEZ**. Şeritler bağlantıyı kolaylaştırır. Şeritleri doğru yerden kesmek gerekir.

### P26 · Dişi pin header (ESP32 için soket)

- **Adet:** 2 sıra
- **Görev:** ESP32'yi karta lehimsiz takar. Kart sökülebilir kalır.
- **Arama anahtar kelimesi:** dişi pin header 1x20 2.54 mm
- **Doğru parçayı nasıl tanırım:** Siyah plastik sıra, içinde metal yaylı delikler olmalı. Aralık 2,54 mm olmalı. İki sıra gerekir. Her sıra en az 19 delikli olmalı.
- **Mağaza türü:** K (Elektronik komponent mağazası), R (Robotik ve maker mağazası)
- **Alternatifler:**
  - 1×40 dişi header (kesilerek) · **UYUMLU**. Keserken bir delik kaybolur. Bunu hesaba kat.

### P27 · Erkek pin header, JST-XH konnektör seti

- **Adet:** 1
- **Görev:** Sensör ve motor kablolarını karta takılıp çıkarılabilir yapar.
- **Arama anahtar kelimesi:** erkek pin header 1x40 2.54; JST-XH 2.54 konnektör seti kablolu
- **Doğru parçayı nasıl tanırım:** Erkek header: siyah plastik sıra, iki yönde metal pin, aralık 2,54 mm. JST-XH: beyaz plastik yuva, aralık 2,5 mm. ÖNERİ: hazır kablolu (sıkılmış) JST-XH seti al. Gevşek pinleri sıkmak için ayrı bir pens gerekir.
- **Mağaza türü:** K (Elektronik komponent mağazası), R (Robotik ve maker mağazası)
- **Alternatifler:**
  - Dupont jumper kablo seti · **UYUMLU, ÖNERİLMEZ**. Kolay takılır. Titreşimde kolay çıkar.

### P28 · Silikon kablo: 18 AWG (güç), 24–26 AWG (sinyal)

- **Adet:** 1
- **Görev:** Parçaları birbirine bağlar. Kalın kablo güç, ince kablo sinyal taşır.
- **Arama anahtar kelimesi:** silikon kablo 18 AWG kırmızı siyah; silikon kablo 24 AWG renkli
- **Doğru parçayı nasıl tanırım:** Kılıf yumuşak silikon olmalı. Isıda erimemeli. Kılıfta AWG değeri yazmalı. 18 AWG güç için, 24–26 AWG sinyal için.
- **Mağaza türü:** M (Model ve RC hobi mağazası), K (Elektronik komponent mağazası), R (Robotik ve maker mağazası)
- **Alternatifler:**
  - 20 AWG güç kablosu · **UYUMLU**. Kısa mesafede 5 A'ya yeter.
  - PVC kılıflı zil teli · **UYUMLU, ÖNERİLMEZ**. Sinyal için kullanılabilir. Kılıf havya ısısında erir.

### P29 · Daralan makaron seti

- **Adet:** 1
- **Görev:** Lehim noktasını yalıtır. Isıtınca kablonun üstüne sıkıca oturur.
- **Arama anahtar kelimesi:** daralan makaron seti 2:1
- **Doğru parçayı nasıl tanırım:** Farklı çaplarda yumuşak plastik borular olmalı. Paket üstünde 2:1 yazmalı (ısınınca yarı çapa iner).
- **Mağaza türü:** K (Elektronik komponent mağazası), H (Hırdavat veya tuhafiye), M (Model ve RC hobi mağazası)
- **Alternatifler:**
  - Elektrik bandı · **UYUMLU, ÖNERİLMEZ**. Zamanla gevşer. Makaron daha güvenlidir.

### P30 · M3 vida, somun, aralık parçası seti

- **Adet:** 1
- **Görev:** Katları ve kartları gövdeye sabitler. Aralık parçası katlar arasında boşluk bırakır.
- **Arama anahtar kelimesi:** M3 vida somun pirinç aralık parçası seti
- **Doğru parçayı nasıl tanırım:** Vida çapı 3 mm (M3) olmalı. Sette farklı boyda vida, somun ve dişli aralık parçası olmalı. Katlar arasında dört adet 48 mm aralık parçası kullan.
- **Mağaza türü:** H (Hırdavat veya tuhafiye), R (Robotik ve maker mağazası), K (Elektronik komponent mağazası)
- **Alternatifler:**
  - Naylon M3 aralık parçası seti · **UYUMLU**. Elektriği iletmez. Daha hafiftir.

### P31 · Cırt bant + mikrofiber bez

- **Adet:** 1
- **Görev:** Arkadaki paspas. Robot ilerlerken zemini kuru veya hafif nemli siler.
- **Arama anahtar kelimesi:** cırt bant yapışkanlı; mikrofiber bez
- **Doğru parçayı nasıl tanırım:** Cırt bandın bir yüzü yapışkanlı olmalı. Mikrofiber bez ince ve sık dokulu olmalı. Bez, cırt bandın yumuşak tarafına tutunmalı.
- **Mağaza türü:** H (Hırdavat veya tuhafiye), P (Genel pazaryeri)
- **Alternatifler:**
  - Robot süpürge yedek paspas bezi · **UYUMLU**. Boyutunu gövdeye göre kes.

### P32 · Toz haznesi filtresi (HEPA parçası veya ince sünger)

- **Adet:** 1
- **Görev:** Tozu haznede tutar. Fana toz gitmesini önler.
- **Arama anahtar kelimesi:** robot süpürge HEPA filtre yedek; ince filtre süngeri
- **Doğru parçayı nasıl tanırım:** Hava geçirmeli ama tozu tutmalı. Kalınlık 5 mm civarında olmalı. Haznenin filtre yuvasına göre kesilebilmeli.
- **Mağaza türü:** S (Robot süpürge yedek parça satıcısı), H (Hırdavat veya tuhafiye), P (Genel pazaryeri)
- **Alternatifler:**
  - Akvaryum filtre süngeri (ince) · **UYUMLU, ÖNERİLMEZ**. Hava geçirir. İnce tozu iyi tutmaz.

### P33 · DC panel soketi 5,5×2,1 mm (dişi), en az 3 A

- **Adet:** 1
- **Görev:** Şarj adaptörü buraya takılır. Şarj akımı sigortadan geçip pile gider. Şarjda anahtar kapalı kalır.
- **Arama anahtar kelimesi:** DC panel soket 5.5x2.1 dişi vidalı; DC-022 power jack
- **Doğru parçayı nasıl tanırım:** Delik ölçüsü 5,5×2,1 mm olmalı ve şarj adaptörünün (P12) fişine oturmalı. Somunlu (panel tipi) olmalı. Akım değeri en az 3 A olmalı. Arkada iki veya üç lehim ucu olmalı.
- **Mağaza türü:** K (Elektronik komponent mağazası), R (Robotik ve maker mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - DC soket 5,5×2,5 mm · **UYUMSUZ**. Adaptörün 2,1 mm fişi gevşek oturur. Temas kopar ve ısınır. Adaptörün fiş ölçüsünü kontrol et.
  - Kablolu DC dişi pigtail (5,5×2,1 mm) · **UYUMLU**. Aynı bağlantıyı verir. Gövdeye montajı için kelepçe veya yapıştırıcı gerekir (AŞAMA 13).
  - İkinci bir XT60 dişi (şarj için) · **UYUMLU, ÖNERİLMEZ**. Adaptörün fişini kesip XT60 erkek lehimlemen gerekir. Fiş yanlış takılırsa pil ile adaptör doğrudan birleşir.

### İsteğe bağlı · PCA9685 servo kartı + SG90 servo ×2–6 + ayrı 5 V 3 A buck

- **Adet:** 1
- **Görev:** Bacakları servo motorla sallar. Sadece süs içindir. AŞAMA 17'de kullanılır.
- **Arama anahtar kelimesi:** PCA9685 16 kanal servo sürücü; SG90 mikro servo; 5V 3A step down
- **Doğru parçayı nasıl tanırım:** PCA9685 kartında 16 adet üçlü servo pini olmalı. SG90 mavi, küçük servo olmalı (yaklaşık 9 g). Servo buck'ı en az 3 A vermeli.
- **Mağaza türü:** R (Robotik ve maker mağazası), K (Elektronik komponent mağazası), P (Genel pazaryeri)
- **Alternatifler:**
  - MG90S metal dişli servo · **UYUMLU**. Daha dayanıklıdır. Biraz daha fazla akım çeker.
  - Servoyu ESP32'nin 5 V hattından beslemek · **UYUMSUZ**. PLAN.md AŞAMA 17 bunu yasaklar. Servo akımı ESP32'yi resetler.

## Üretim malzemeleri

[STL dosyaları ve baskı listesi](../baski/) · [A4 kesim şablonu](../hardware/templates/sablonlar.pdf) · [Alışveriş listesi CSV](../hardware/bom.csv)

Filament yolunda PETG ve PLA gerekir. Miktarı dilimleyicide kontrol et. Montaj için kumpas, M2 ve M3 bağlantılar, epoksi, hızlı yapıştırıcı ve köpük conta bandını [Aşama 13](13-govde.md) ile karşılaştır. Yazıcısız üretimde iki plakayı kesersen kalan 32 parçayı atölyeye gönder.

## Alet listesi

Aletler B3 listesinden gelir. Her aletin kodu A ile başlar.

| Kod | Alet | Doğru aleti nasıl tanırım | Alternatif |
|---|---|---|---|
| A01 | Sıcaklık ayarlı havya (en az 60 W) ve ince uç | Üstünde sıcaklık ayar düğmesi veya ekranı olmalı. Güç en az 60 W olmalı. Konik veya ince keski uç olmalı. | Ayarsız havya: UYUMLU, ÖNERİLMEZ. Sıcaklık kontrolü olmadığı için pad kalkabilir. |
| A02 | Lehim teli: 0,8 mm, reçine özlü | Makarada 0,8 mm ve 'flux core' veya 'reçine özlü' yazmalı. Kurşunlu (Sn63/Pb37) daha kolay erir. Kurşunsuz daha yüksek sıcaklık ister. | 1,0 mm tel: UYUMLU. İnce pinlerde fazla lehim akabilir. |
| A03 | Flux (sıvı veya jel) | Ambalajda 'flux' yazmalı. Lehim pastası ile karıştırma: lehim pastası içinde metal toz vardır. | Flux kalemi: UYUMLU. |
| A04 | Pirinç uç temizleme süngeri ve havya standı | Pirinç tel yumağı olmalı. Stand havyayı güvenle tutmalı. | Islak selüloz sünger: UYUMLU, ÖNERİLMEZ. Ucu soğutur. |
| A05 | Üçüncü el (tutucu) veya küçük mengene | En az iki timsah kıskacı olmalı. Taban ağır olmalı. | Kartı masaya bantla sabitlemek: UYUMLU, ÖNERİLMEZ. |
| A06 | Multimetre | Kadranda süreklilik (bip simgesi) ve DC voltaj (V ile düz çizgi) modu olmalı. | Yok. Multimetre şarttır. |
| A07 | Kablo soyucu, yan keski, cımbız | Kablo soyucuda 18–26 AWG delikleri olmalı. | Maket bıçağıyla soymak: UYUMSUZ. Teli çizer ve koparır. |
| A08 | Isı tabancası | Sıcak hava üfleyen el aleti olmalı. Makaronu daraltır. | Saç kurutma makinesi: UYUMSUZ. Yeterince ısınmaz. Çakmak: UYUMSUZ (B3). Makaronu yakar ve kablo kılıfını eritir. |
| A09 | Koruyucu gözlük, havalandırma veya duman fanı | Gözlük yanlardan da korumalı. Duman fanı veya açık pencere olmalı. | Yok. Gözlük şarttır. |
| A10 | 3B yazıcı (yoksa: 3B baskı hizmeti veya G1 için 4 mm ve G2 için 3 mm dekota + kesim aletleri) | Önerilen tabla 22 × 22 cm. Taban, ara kat ve kabuk dörder parçaya ayrıldı. Destek payını dilimleyicide kontrol et. | 3B baskı hizmeti: UYUMLU. Dekota: UYUMLU. AŞAMA 13 kesim şablonu verir. |

## Açık sorular

Bu maddeler Bölüm B'yi değiştirmez. İlgili aşamadan önce kullanıcıya sorulur.

- S7 · Şarj bağlantısı. ÇÖZÜLDÜ (AŞAMA 6): şarj adaptörü (P12) DC panel soketine (P33) takılır. Soket, sigorta ile anahtar arasındaki hatta bağlanır. DOĞRULANMADI: adaptör fişinin 5,5×2,1 mm ve ortası artı olması. İlk şarjdan önce multimetre ile ölç.
- S8 · Yan fırça göbeği (AŞAMA 13). Robot süpürge fırçalarının göbeği N20 miline doğrudan oturmaz. AŞAMA 13'te bir ara parça basılır. Fırçayı aldıktan sonra göbeğin ölçüsünü not et.
- S1 · Uçurum sensörü beslemesi (AŞAMA 10). Bu soru sensör seçimini değiştirmez. P07 modülü 3,3 V ve 5 V ile çalışabilir. DOĞRULANMADI: kendi modülünün satıcı sayfasında çalışma voltajını kontrol et.
