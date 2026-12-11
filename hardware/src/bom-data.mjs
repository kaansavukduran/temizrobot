// Alışveriş listesi verisi (AŞAMA 2).
// Ad, adet ve görev visuals/src/parts.mjs dosyasından gelir. "not" sütunu PLAN.md B2 ile aynıdır.
// Bu dosya: arama anahtar kelimesi, doğru parçayı tanıma satırı, alternatifler, mağaza türü.
// Fiyat, link ve stok bilgisi bilerek YOKTUR. Satın alırken kontrol et.
//
// Alternatif durumları:
//   UYUMLU            : B4 güç mimarisini ve B5 pin haritasını bozmaz.
//   UYUMLU, ÖNERİLMEZ : çalışır ama bir dezavantajı vardır.
//   UYUMSUZ           : B4 veya B5'i bozar. Neden yazılıdır. Kullanma.

// Mağaza türleri (kısa kodlar). Açıklama docs/02 içinde.
export const STORES = {
  K: "Elektronik komponent mağazası",
  R: "Robotik ve maker mağazası",
  M: "Model ve RC hobi mağazası",
  Y: "3B yazıcı yedek parça satıcısı",
  S: "Robot süpürge yedek parça satıcısı",
  H: "Hırdavat veya tuhafiye",
  B: "Pil ve şarj ürünleri satıcısı",
  P: "Genel pazaryeri",
};

export const BOM = {
  P01: {
    note: "Robotun beyni",
    store: "R K P",
    search: "ESP32 DevKit V1 38 pin; ESP-WROOM-32 geliştirme kartı",
    check: "Üstünde metal kapaklı ESP-WROOM-32 modülü olmalı. Her iki kenarda 19 pin olmalı (toplam 38). Kartta EN ve BOOT adlı iki düğme olmalı. USB çipi CP2102 veya CH340 olmalı.",
    alt: [
      { name: "ESP32 DevKit V1, 30 pin", status: "UYUMLU", why: "B5'teki tüm GPIO'lar 30 pinli kartta da vardır. Kart kısa olduğu için dişi soket boyu ve figür değişir. DOĞRULANMADI: pin etiketlerini kendi kartında kontrol et." },
      { name: "ESP32-DevKitC (38 pin)", status: "UYUMLU", why: "Aynı ESP-WROOM-32 modülünü kullanır. DOĞRULANMADI: pin sırası DevKit V1'den farklı olabilir. Kablolamayı kartın etiketlerine göre yap." },
      { name: "ESP32-S2, ESP32-S3, ESP32-C3 kartları", status: "UYUMSUZ", why: "GPIO numaraları ve sadece-giriş pinleri farklıdır. B5 pin haritası bozulur." },
    ],
  },
  P02: {
    note: "İki tekerlek motoru",
    store: "R K P",
    search: "TB6612FNG motor sürücü modülü",
    check: "Küçük kart (yaklaşık 2×2 cm). Çipin üstünde TB6612FNG yazmalı. 16 pin olmalı. Pin adları: VM, VCC, GND, AO1, AO2, BO1, BO2, PWMA, AIN1, AIN2, STBY, BIN1, BIN2, PWMB.",
    alt: [
      { name: "L298N motor sürücü kartı", status: "UYUMLU, ÖNERİLMEZ", why: "Pin mantığı benzerdir (IN1, IN2, ENA). Kart büyüktür ve ısınır. Motora giden voltajda yaklaşık 2 V kayıp olur. DOĞRULANMADI: kartın 3,3 V sinyali tanıması." },
      { name: "DRV8833 motor sürücü kartı", status: "UYUMSUZ", why: "En yüksek motor voltajı yaklaşık 10,8 V'tur. Dolu 3S pil 12,6 V verir." },
    ],
  },
  P03: {
    note: "Tekerlek motoru",
    store: "R K P",
    search: "N20 12V 200 rpm enkoderli redüktörlü motor; N20 encoder gear motor 12V 200RPM",
    check: "Metal dişli kutusu yaklaşık 12×10 mm olmalı. Etikette 12 V ve yaklaşık 200 rpm yazmalı. Motorun arkasında küçük bir enkoder kartı ve mıknatıs disk olmalı. Enkoder kartında 6 pin olmalı (motor +, motor −, VCC, GND, A, B).",
    alt: [
      { name: "N20 12 V, 150–300 rpm, enkoderli", status: "UYUMLU", why: "Hız değişir. Yazılım enkoderle hızı ayarlar. 300 rpm üstü robotu kontrol etmeyi zorlaştırır." },
      { name: "N20 6 V veya 3 V motor", status: "UYUMSUZ", why: "Motor 12,6 V'a dayanmaz. B4'te motor sürücü VBAT ile beslenir." },
      { name: "JGA25-370 12 V enkoderli motor", status: "UYUMLU, ÖNERİLMEZ", why: "Elektrik bağlantısı aynıdır. Motor çok büyüktür. Motor yatağı ve gövde (AŞAMA 13) değişir." },
    ],
  },
  P04: {
    note: "",
    store: "R K P",
    search: "N20 tekerlek 43 mm 3 mm D mil",
    check: "Tekerleğin göbek deliği 3 mm D biçimli olmalı (N20 mili). Çap yaklaşık 43 mm olmalı. Lastik yüzeyi kaymaz olmalı.",
    alt: [
      { name: "N20 tekerlek, 34–48 mm", status: "UYUMLU", why: "Robot yüksekliği ve hızı biraz değişir. Enkoder kalibrasyonu (AŞAMA 8) farkı düzeltir. Sarhoş teker yüksekliğini yeniden kontrol et." },
    ],
  },
  P05: {
    note: "Ön destek",
    store: "R K P",
    search: "ball caster sarhoş teker küçük metal bilye",
    check: "Bir yuva içinde serbest dönen bir bilye olmalı. Toplam yükseklik yaklaşık 10 mm olmalı. DOĞRULANMADI: seçtiğin tekerleklerle tabanın yere paralel kaldığını ölç.",
    alt: [
      { name: "Plastik bilyeli sarhoş teker", status: "UYUMLU", why: "Daha hafiftir. Parkede iz bırakmaz." },
      { name: "Mobilya tekerleği (döner)", status: "UYUMSUZ", why: "Çok yüksektir. Robot öne eğilir." },
    ],
  },
  P06: {
    note: "Ön, sol-ön, sağ-ön",
    store: "R K P",
    search: "VL53L0X lazer mesafe sensörü modülü GY-VL53L0XV2",
    check: "Küçük kart üstünde siyah, iki camlı sensör çipi olmalı. Pinlerde mutlaka XSHUT yazmalı. Diğer pinler: VIN, GND, SCL, SDA, GPIO1.",
    alt: [
      { name: "VL53L1X modülü", status: "UYUMLU, ÖNERİLMEZ", why: "Bağlantı aynıdır (I2C + XSHUT). Menzil daha uzundur. Kod kütüphanesi farklıdır. Bu rehberin kodu VL53L0X içindir." },
      { name: "HC-SR04 ultrasonik sensör", status: "UYUMSUZ", why: "I2C kullanmaz. Her sensör iki ayrı pin ister. Çıkışı 5 V'tur. B5 pin haritası bozulur." },
      { name: "XSHUT pini olmayan VL53L0X kartı", status: "UYUMSUZ", why: "Üç sensöre ayrı adres verilemez (AŞAMA 9)." },
    ],
  },
  P07: {
    note: "Uçurum (merdiven) algılama",
    store: "R K P",
    search: "TCRT5000 kızılötesi çizgi izleme sensör modülü",
    check: "Kartın bir ucunda yan yana iki küçük göz olmalı (biri mavi veya şeffaf, biri siyah). Kartta mavi bir ayar potansiyometresi ve LM393 çipi olmalı. Pinlerde DO yazmalı.",
    alt: [
      { name: "TCRT5000 3 pinli modül (VCC, GND, DO)", status: "UYUMLU", why: "Robot sadece DO çıkışını kullanır." },
      { name: "Çıplak TCRT5000 sensör (kartsız)", status: "UYUMSUZ", why: "Karşılaştırıcı devre ve ayar potansiyometresi yoktur. Ek devre gerekir." },
    ],
  },
  P08: {
    note: "Ön tampon",
    store: "K R P",
    search: "kollu mikro switch KW11-3Z",
    check: "Küçük siyah gövde, üstünde metal kol olmalı. Kola basınca 'klik' sesi gelmeli. Üç bacak olmalı: COM, NO, NC.",
    alt: [
      { name: "Makaralı kollu mikro switch", status: "UYUMLU", why: "Makara tamponun kaymasını kolaylaştırır." },
    ],
  },
  P09: {
    note: "Hücreye lehim YOK",
    store: "K M B P",
    search: "3S 18650 pil yuvası seri",
    check: "Üç hücre yeri olmalı. Hücreler SERİ bağlanmalı: bir hücrenin artısı sonrakinin eksisine bağlı olmalı. Etikette 11,1 V veya 12 V yazmalı. Paralel yuvada etiket 3,7 V yazar.",
    alt: [
      { name: "Tek hücrelik yuva ×3 (seri kablolu)", status: "UYUMLU", why: "Yuvaları kabloyla seri bağlarsın. Bağlantı noktası çoğalır." },
      { name: "Hazır 3S 18650 pil paketi (BMS dahil)", status: "UYUMLU, ÖNERİLMEZ", why: "Hücre değiştirilemez. BMS akımını ve dengeleme özelliğini kontrol et." },
      { name: "Paralel 18650 yuvası", status: "UYUMSUZ", why: "3,7 V verir. B4'teki 9,0–12,6 V elde edilemez." },
    ],
  },
  P10: {
    note: "Markalı hücre al",
    store: "B K M",
    search: "18650 Li-ion hücre orijinal; 18650 2500–3500 mAh",
    check: "Boy 65 mm, çap 18 mm olmalı. Üç hücre aynı marka ve aynı model olmalı. Gövde ezik, delik veya yırtık olmamalı. 3500 mAh üstü kapasite yazan hücre büyük olasılıkla sahtedir. Korumalı (protected) hücre 69 mm civarındadır ve yuvaya sığmayabilir.",
    alt: [
      { name: "Korumalı 18650 hücre", status: "UYUMLU, ÖNERİLMEZ", why: "Daha uzundur. Yuvaya sığdığını kontrol et. BMS zaten koruma yapar." },
      { name: "21700 hücre", status: "UYUMSUZ", why: "Daha büyüktür. P09 yuvasına sığmaz." },
      { name: "Söküm (ikinci el) hücre", status: "UYUMSUZ", why: "Kapasitesi ve iç direnci bilinmez. Hücreler eşit olmaz." },
    ],
  },
  P11: {
    note: "",
    store: "M K R P",
    search: "3S BMS 10A 12.6V lityum pil koruma kartı",
    check: "Kartta 3S yazmalı. Akım değeri en az 10 A olmalı. Lehim pedleri: B−, B1, B2, B+ (bazı kartlarda BM) ve P−, P+ (veya C−) olmalı.",
    alt: [
      { name: "3S BMS 15–20 A", status: "UYUMLU", why: "Daha büyük akım payı verir." },
      { name: "4S veya 2S BMS", status: "UYUMSUZ", why: "Hücre sayısı 3 değildir. Kesme voltajları yanlış olur." },
    ],
  },
  P12: {
    note: "Sadece 3S için",
    store: "B M P",
    search: "12.6V 2A lityum pil şarj adaptörü",
    check: "Etiketteki çıkış değeri 12,6 V DC olmalı. Akım 1 A veya 2 A olmalı. Etikette Li-ion veya lityum yazmalı. Şarj bitince adaptör üstündeki ışık renk değiştirmeli.",
    alt: [
      { name: "3S denge (balance) şarj cihazı", status: "UYUMLU", why: "Hücreleri tek tek dengeler. Daha güvenlidir. Kullanımı daha karmaşıktır." },
      { name: "12 V adaptör (normal)", status: "UYUMSUZ", why: "12,6 V'a ulaşmaz veya akım sınırı yoktur. Li-ion şarj için yapılmamıştır." },
      { name: "Kurşun-asit akü şarj cihazı", status: "UYUMSUZ", why: "Şarj voltajı ve yöntemi farklıdır. Yangın tehlikesi vardır." },
    ],
  },
  P13: {
    note: "5,0 V'a ayarlanır",
    store: "R K P",
    search: "MP1584EN ayarlı voltaj düşürücü; LM2596 step down modül",
    check: "Kartta IN+, IN−, OUT+, OUT− yazmalı. Üstünde küçük bir ayar potansiyometresi (vida başlı) olmalı. Giriş voltajı en az 16 V'a dayanmalı.",
    alt: [
      { name: "Sabit 5 V çıkışlı buck modülü (en az 2 A)", status: "UYUMLU", why: "Ayar gerekmez. Girişin 12,6 V'a dayandığını kontrol et." },
      { name: "7805 doğrusal regülatör", status: "UYUMLU, ÖNERİLMEZ", why: "Fazla gücü ısıya çevirir. Soğutucu gerekir. Pil daha çabuk biter." },
    ],
  },
  P14: {
    note: "",
    store: "H K M P",
    search: "bıçak sigorta yuvası kablolu + 5A bıçak sigorta",
    check: "Sigorta ve yuva aynı boyda olmalı: mini veya standart bıçak. Sigortanın üstünde 5 yazmalı. Yuvanın kablosu en az 18 AWG kalınlıkta olmalı.",
    alt: [
      { name: "Cam sigorta 5×20 mm, 5 A + kablolu yuva", status: "UYUMLU", why: "Aynı korumayı verir. Boyu biraz uzundur." },
    ],
  },
  P15: {
    note: "",
    store: "K H P",
    search: "rocker anahtar 2 pin 6A; açma kapama anahtarı",
    check: "Akım değeri en az 5 A olmalı. DOĞRULANMADI: birçok anahtarın etiketi sadece AC (örnek: 6 A 250 V AC) değerini verir. DC değeri yazan anahtarı tercih et.",
    alt: [
      { name: "Toggle (kollu) anahtar, en az 5 A", status: "UYUMLU", why: "Gövdeye montaj biçimi değişir (AŞAMA 13)." },
      { name: "Kayar anahtar (slide switch) küçük", status: "UYUMSUZ", why: "Genelde 0,5 A gibi küçük akım taşır. Motor akımında ısınır." },
    ],
  },
  P16: {
    note: "Pil bağlantısı",
    store: "M K P",
    search: "XT60 erkek dişi konnektör çifti",
    check: "Sarı plastik gövde, bir köşesi pahlı olmalı. Çiftte bir erkek ve bir dişi olmalı. Arkada lehim kapları olmalı.",
    alt: [
      { name: "XT30 konnektör çifti", status: "UYUMLU", why: "Daha küçüktür. Bu robotun akımına yeter." },
      { name: "Kutupsuz konnektör (örnek: banana fiş)", status: "UYUMSUZ", why: "Ters takılabilir. Ters bağlantı kartları yakar." },
    ],
  },
  P17: {
    note: "Emiş",
    store: "Y R P",
    search: "9733 blower fan 12V; 97x97x33 radyal fan 12V",
    check: "Salyangoz biçimli gövde olmalı. Hava üstten girmeli, yandan çıkmalı. Etikette 12 V DC yazmalı. İki kablo olmalı (kırmızı +, siyah −). DOĞRULANMADI: fan akımı modele göre değişir. Etiketteki akım değerini not et.",
    alt: [
      { name: "5015 blower fan 12 V", status: "UYUMLU, ÖNERİLMEZ", why: "Elektrik bağlantısı aynıdır. Fan küçüktür, emiş zayıflar. Hazne bağlantısı değişir (AŞAMA 13)." },
      { name: "12 V kare eksenel fan (PC fanı)", status: "UYUMLU, ÖNERİLMEZ", why: "Elektrik bağlantısı aynıdır. Emiş basıncı düşüktür. Filtre arkasında zayıf kalır." },
      { name: "5 V blower fan", status: "UYUMSUZ", why: "B4'te fan VBAT ile beslenir. 5 V fan 12,6 V'ta bozulur." },
    ],
  },
  P18: {
    note: "Yan fırça",
    store: "R K P",
    search: "N20 12V 60 rpm redüktörlü motor",
    check: "P03 ile aynı gövde olmalı. Etikette 12 V ve yaklaşık 60 rpm yazmalı. Enkoder gerekmez.",
    alt: [
      { name: "N20 12 V, 30–100 rpm", status: "UYUMLU", why: "Fırça hızı değişir. PWM ile ayarlanır." },
      { name: "N20 6 V motor", status: "UYUMSUZ", why: "B4'te fırça motoru VBAT ile beslenir. 6 V motor 12,6 V'ta bozulur." },
    ],
  },
  P19: {
    note: "",
    store: "S P",
    search: "robot süpürge yan fırça yedek",
    check: "Ortada bir göbek ve 3 veya 5 fırça kolu olmalı. Göbek N20 miline doğrudan oturmaz. AŞAMA 13'te bir ara parça (adaptör) basılır. ÖNERİ: göbeği ölçülebilir, düz tabanlı bir model seç.",
    alt: [
      { name: "Elle yapılmış fırça (diş fırçası kılı + 3B baskı göbek)", status: "UYUMLU, ÖNERİLMEZ", why: "Ucuzdur. Kıllar çabuk dağılır." },
    ],
  },
  P20: {
    note: "Fan ve fırça anahtarı",
    store: "K",
    search: "IRLZ44N MOSFET TO-220",
    check: "Üç bacaklı siyah gövde, arkada delikli metal plaka (TO-220) olmalı. Üstünde IRLZ44N yazmalı. 'L' harfi önemlidir: L, düşük kapı voltajıyla çalışır demektir.",
    alt: [
      { name: "IRLB8721", status: "UYUMLU", why: "Lojik seviye MOSFET'tir. 3,3 V kapı voltajıyla iyi açılır." },
      { name: "IRFZ44N (L harfi yok)", status: "UYUMSUZ", why: "Lojik seviye değildir. ESP32'nin 3,3 V'u ile tam açılmaz ve ısınır." },
    ],
  },
  P21: {
    note: "MOSFET koruması",
    store: "K",
    search: "1N5819 schottky diyot",
    check: "Siyah küçük silindir gövde, bir ucunda gri çizgi olmalı. Gri çizgi katot (eksi) tarafıdır. Üstünde 1N5819 yazmalı.",
    alt: [
      { name: "1N5822 schottky diyot", status: "UYUMLU", why: "Daha büyük akım taşır. Gövdesi biraz büyüktür." },
      { name: "1N4007 diyot", status: "UYUMLU, ÖNERİLMEZ", why: "Daha yavaştır. Küçük motorlarda yine de korur." },
    ],
  },
  P22: {
    note: "",
    store: "K",
    search: "1/4W direnç 100 ohm 10K 33K 100K metal film",
    check: "Renk bantları (4 bantlı direnç, son bant altın): 100 Ω kahverengi-siyah-kahverengi, 10 kΩ kahverengi-siyah-turuncu, 33 kΩ turuncu-turuncu-turuncu, 100 kΩ kahverengi-siyah-sarı. Emin değilsen multimetreyle ölç (AŞAMA 5).",
    alt: [
      { name: "Karışık direnç seti (yüzlerce değer)", status: "UYUMLU", why: "İhtiyaç olan dört değeri içerdiğini kontrol et." },
    ],
  },
  P23: {
    note: "Motor gürültü filtresi",
    store: "K",
    search: "100nF seramik kondansatör 104 50V",
    check: "Küçük, yassı, genelde turuncu veya mavi gövde olmalı. Üstünde 104 yazmalı (104 = 100 nF). Bacakların kutbu yoktur.",
    alt: [
      { name: "47–220 nF seramik (473, 224)", status: "UYUMLU", why: "Aynı gürültü filtreleme görevini yapar." },
    ],
  },
  P24: {
    note: "Güç hattı",
    store: "K",
    search: "470uF 25V elektrolitik kondansatör",
    check: "Silindir gövde olmalı. Üstünde 470 µF ve 25 V yazmalı. Gövdedeki açık renkli şerit eksi (−) bacağı gösterir. Uzun bacak artıdır.",
    alt: [
      { name: "470 µF 35 V", status: "UYUMLU", why: "Daha yüksek voltaja dayanır. Gövdesi biraz büyüktür." },
      { name: "470 µF 10 V veya 16 V", status: "UYUMSUZ", why: "12,6 V'a karşı güvenlik payı yetersizdir veya yoktur." },
    ],
  },
  P25: {
    note: "Ana devre kartı",
    store: "K R",
    search: "delikli pertinaks 7x9 cm çift yüzlü 2.54 mm",
    check: "Delik aralığı 2,54 mm olmalı. Boyut 7×9 cm olmalı. ÖNERİ: yeşil, çift yüzlü, delikleri metal kaplı kartı seç. Kahverengi tek yüzlü kart lehimde daha kolay bozulur.",
    alt: [
      { name: "Şeritli pertinaks (stripboard)", status: "UYUMLU, ÖNERİLMEZ", why: "Şeritler bağlantıyı kolaylaştırır. Şeritleri doğru yerden kesmek gerekir." },
    ],
  },
  P26: {
    note: "ESP32 sökülebilir kalır",
    store: "K R",
    search: "dişi pin header 1x20 2.54 mm",
    check: "Siyah plastik sıra, içinde metal yaylı delikler olmalı. Aralık 2,54 mm olmalı. İki sıra gerekir. Her sıra en az 19 delikli olmalı.",
    alt: [
      { name: "1×40 dişi header (kesilerek)", status: "UYUMLU", why: "Keserken bir delik kaybolur. Bunu hesaba kat." },
    ],
  },
  P27: {
    note: "",
    store: "K R",
    search: "erkek pin header 1x40 2.54; JST-XH 2.54 konnektör seti kablolu",
    check: "Erkek header: siyah plastik sıra, iki yönde metal pin, aralık 2,54 mm. JST-XH: beyaz plastik yuva, aralık 2,5 mm. ÖNERİ: hazır kablolu (sıkılmış) JST-XH seti al. Gevşek pinleri sıkmak için ayrı bir pens gerekir.",
    alt: [
      { name: "Dupont jumper kablo seti", status: "UYUMLU, ÖNERİLMEZ", why: "Kolay takılır. Titreşimde kolay çıkar." },
    ],
  },
  P28: {
    note: "Kırmızı/siyah + renkli",
    store: "M K R",
    search: "silikon kablo 18 AWG kırmızı siyah; silikon kablo 24 AWG renkli",
    check: "Kılıf yumuşak silikon olmalı. Isıda erimemeli. Kılıfta AWG değeri yazmalı. 18 AWG güç için, 24–26 AWG sinyal için.",
    alt: [
      { name: "20 AWG güç kablosu", status: "UYUMLU", why: "Kısa mesafede 5 A'ya yeter." },
      { name: "PVC kılıflı zil teli", status: "UYUMLU, ÖNERİLMEZ", why: "Sinyal için kullanılabilir. Kılıf havya ısısında erir." },
    ],
  },
  P29: {
    note: "",
    store: "K H M",
    search: "daralan makaron seti 2:1",
    check: "Farklı çaplarda yumuşak plastik borular olmalı. Paket üstünde 2:1 yazmalı (ısınınca yarı çapa iner).",
    alt: [
      { name: "Elektrik bandı", status: "UYUMLU, ÖNERİLMEZ", why: "Zamanla gevşer. Makaron daha güvenlidir." },
    ],
  },
  P30: {
    note: "",
    store: "H R K",
    search: "M3 vida somun pirinç aralık parçası seti",
    check: "Vida çapı 3 mm (M3) olmalı. Sette farklı boyda vida, somun ve dişli aralık parçası olmalı. Katlar arasında dört adet 48 mm aralık parçası kullan.",
    alt: [
      { name: "Naylon M3 aralık parçası seti", status: "UYUMLU", why: "Elektriği iletmez. Daha hafiftir." },
    ],
  },
  P31: {
    note: "Paspas",
    store: "H P",
    search: "cırt bant yapışkanlı; mikrofiber bez",
    check: "Cırt bandın bir yüzü yapışkanlı olmalı. Mikrofiber bez ince ve sık dokulu olmalı. Bez, cırt bandın yumuşak tarafına tutunmalı.",
    alt: [
      { name: "Robot süpürge yedek paspas bezi", status: "UYUMLU", why: "Boyutunu gövdeye göre kes." },
    ],
  },
  P32: {
    note: "",
    store: "S H P",
    search: "robot süpürge HEPA filtre yedek; ince filtre süngeri",
    check: "Hava geçirmeli ama tozu tutmalı. Kalınlık 5 mm civarında olmalı. Haznenin filtre yuvasına göre kesilebilmeli.",
    alt: [
      { name: "Akvaryum filtre süngeri (ince)", status: "UYUMLU, ÖNERİLMEZ", why: "Hava geçirir. İnce tozu iyi tutmaz." },
    ],
  },
  P33: {
    note: "Şarj girişi",
    store: "K R P",
    search: "DC panel soket 5.5x2.1 dişi vidalı; DC-022 power jack",
    check: "Delik ölçüsü 5,5×2,1 mm olmalı ve şarj adaptörünün (P12) fişine oturmalı. Somunlu (panel tipi) olmalı. Akım değeri en az 3 A olmalı. Arkada iki veya üç lehim ucu olmalı.",
    alt: [
      { name: "DC soket 5,5×2,5 mm", status: "UYUMSUZ", why: "Adaptörün 2,1 mm fişi gevşek oturur. Temas kopar ve ısınır. Adaptörün fiş ölçüsünü kontrol et." },
      { name: "Kablolu DC dişi pigtail (5,5×2,1 mm)", status: "UYUMLU", why: "Aynı bağlantıyı verir. Gövdeye montajı için kelepçe veya yapıştırıcı gerekir (AŞAMA 13)." },
      { name: "İkinci bir XT60 dişi (şarj için)", status: "UYUMLU, ÖNERİLMEZ", why: "Adaptörün fişini kesip XT60 erkek lehimlemen gerekir. Fiş yanlış takılırsa pil ile adaptör doğrudan birleşir." },
    ],
  },
  OPT: {
    code: "İsteğe bağlı",
    name: "PCA9685 servo kartı + SG90 servo ×2–6 + ayrı 5 V 3 A buck",
    qty: "1",
    note: "Hareketli süs bacak",
    role: "Bacakları servo motorla sallar. Sadece süs içindir. AŞAMA 17'de kullanılır.",
    store: "R K P",
    search: "PCA9685 16 kanal servo sürücü; SG90 mikro servo; 5V 3A step down",
    check: "PCA9685 kartında 16 adet üçlü servo pini olmalı. SG90 mavi, küçük servo olmalı (yaklaşık 9 g). Servo buck'ı en az 3 A vermeli.",
    alt: [
      { name: "MG90S metal dişli servo", status: "UYUMLU", why: "Daha dayanıklıdır. Biraz daha fazla akım çeker." },
      { name: "Servoyu ESP32'nin 5 V hattından beslemek", status: "UYUMSUZ", why: "PLAN.md AŞAMA 17 bunu yasaklar. Servo akımı ESP32'yi resetler." },
    ],
  },
};

// B3 alet listesi.
export const TOOLS = [
  { name: "Sıcaklık ayarlı havya (en az 60 W) ve ince uç", check: "Üstünde sıcaklık ayar düğmesi veya ekranı olmalı. Güç en az 60 W olmalı. Konik veya ince keski uç olmalı.", alt: "Ayarsız havya: UYUMLU, ÖNERİLMEZ. Sıcaklık kontrolü olmadığı için pad kalkabilir." },
  { name: "Lehim teli: 0,8 mm, reçine özlü", check: "Makarada 0,8 mm ve 'flux core' veya 'reçine özlü' yazmalı. Kurşunlu (Sn63/Pb37) daha kolay erir. Kurşunsuz daha yüksek sıcaklık ister.", alt: "1,0 mm tel: UYUMLU. İnce pinlerde fazla lehim akabilir." },
  { name: "Flux (sıvı veya jel)", check: "Ambalajda 'flux' yazmalı. Lehim pastası ile karıştırma: lehim pastası içinde metal toz vardır.", alt: "Flux kalemi: UYUMLU." },
  { name: "Pirinç uç temizleme süngeri ve havya standı", check: "Pirinç tel yumağı olmalı. Stand havyayı güvenle tutmalı.", alt: "Islak selüloz sünger: UYUMLU, ÖNERİLMEZ. Ucu soğutur." },
  { name: "Üçüncü el (tutucu) veya küçük mengene", check: "En az iki timsah kıskacı olmalı. Taban ağır olmalı.", alt: "Kartı masaya bantla sabitlemek: UYUMLU, ÖNERİLMEZ." },
  { name: "Multimetre", check: "Kadranda süreklilik (bip simgesi) ve DC voltaj (V ile düz çizgi) modu olmalı.", alt: "Yok. Multimetre şarttır." },
  { name: "Kablo soyucu, yan keski, cımbız", check: "Kablo soyucuda 18–26 AWG delikleri olmalı.", alt: "Maket bıçağıyla soymak: UYUMSUZ. Teli çizer ve koparır." },
  { name: "Isı tabancası", check: "Sıcak hava üfleyen el aleti olmalı. Makaronu daraltır.", alt: "Saç kurutma makinesi: UYUMSUZ. Yeterince ısınmaz. Çakmak: UYUMSUZ (B3). Makaronu yakar ve kablo kılıfını eritir." },
  { name: "Koruyucu gözlük, havalandırma veya duman fanı", check: "Gözlük yanlardan da korumalı. Duman fanı veya açık pencere olmalı.", alt: "Yok. Gözlük şarttır." },
  { name: "3B yazıcı (yoksa: 3B baskı hizmeti veya G1 için 4 mm ve G2 için 3 mm dekota + kesim aletleri)", check: "Önerilen tabla 22 × 22 cm. Taban, ara kat ve kabuk dörder parçaya ayrıldı. Destek payını dilimleyicide kontrol et.", alt: "3B baskı hizmeti: UYUMLU. Dekota: UYUMLU. AŞAMA 13 kesim şablonu verir." },
];
