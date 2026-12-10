// Üretildi: node visuals/src/build-3b.mjs. Elle düzenleme. Kaynak: visuals/src/parts.mjs.
export const INFO = {
 "P01": {
  "name": "ESP32 DevKit V1 (38 pin)",
  "short": "ESP32 DevKit V1",
  "qty": "1",
  "group": "Beyin",
  "role": "Robotun beyni. Sensörleri okur, motorlara komut verir, Wi-Fi sayfasını açar."
 },
 "P02": {
  "name": "TB6612FNG motor sürücü kartı",
  "short": "TB6612FNG motor sürücü",
  "qty": "1",
  "group": "Hareket",
  "role": "ESP32'nin zayıf sinyalini motorları döndürecek güce çevirir. İki tekerlek motorunu sürer."
 },
 "P03": {
  "name": "N20 redüktörlü motor, 12 V, ~200 rpm, enkoderli",
  "short": "N20 tekerlek motoru",
  "qty": "2",
  "group": "Hareket",
  "role": "Tekerleği döndürür. Arkasındaki enkoder, tekerleğin kaç tur döndüğünü sayar."
 },
 "P04": {
  "name": "N20 uyumlu tekerlek, ~43 mm",
  "short": "Tekerlek",
  "qty": "2",
  "group": "Hareket",
  "role": "Robotu zeminde taşır. İki tekerlek farklı hızla dönünce robot döner."
 },
 "P05": {
  "name": "Sarhoş teker (ball caster), küçük",
  "short": "Sarhoş teker",
  "qty": "1",
  "group": "Hareket",
  "role": "Önde üçüncü destek noktasıdır. Her yöne serbest döner."
 },
 "P06": {
  "name": "VL53L0X mesafe sensörü (ToF: ışık uçuş süresi)",
  "short": "VL53L0X mesafe sensörü",
  "qty": "3",
  "group": "Algılama",
  "role": "Önündeki engele olan uzaklığı milimetre olarak ölçer. Ön, sol-ön ve sağ-ön."
 },
 "P07": {
  "name": "TCRT5000 IR sensör modülü",
  "short": "TCRT5000 uçurum sensörü",
  "qty": "2",
  "group": "Algılama",
  "role": "Zemini görür. Zemin kaybolunca (merdiven kenarı) robotu durdurur."
 },
 "P08": {
  "name": "Mikro switch, kollu",
  "short": "Tampon mikro switchi",
  "qty": "2",
  "group": "Algılama",
  "role": "Ön tampon bir şeye çarpınca kapanır. ESP32 çarpmayı bu düğmeden öğrenir."
 },
 "P09": {
  "name": "3S 18650 pil yuvası",
  "short": "3S pil yuvası",
  "qty": "1",
  "group": "Güç",
  "role": "Üç pili seri tutar. Pile lehim yapmadan bağlantı sağlar."
 },
 "P10": {
  "name": "18650 Li-ion hücre, aynı model ve şarj seviyesi",
  "short": "18650 hücre",
  "qty": "3",
  "group": "Güç",
  "role": "Enerji kaynağı. Üç hücre seri bağlanınca 9,0–12,6 V verir."
 },
 "P11": {
  "name": "3S BMS (pil koruma kartı), en az 10 A",
  "short": "3S BMS",
  "qty": "1",
  "group": "Güç",
  "role": "Pili aşırı şarjdan, aşırı boşalmadan ve kısa devreden korur."
 },
 "P12": {
  "name": "12,6 V Li-ion şarj adaptörü, 1–2 A",
  "short": "Şarj adaptörü",
  "qty": "1",
  "group": "Güç",
  "role": "Pili şarj eder. Robotun içinde değil, prizde durur."
 },
 "P13": {
  "name": "MP1584 veya LM2596 voltaj düşürücü (buck)",
  "short": "Buck voltaj düşürücü",
  "qty": "1",
  "group": "Güç",
  "role": "Pil voltajını 5,0 V'a düşürür. ESP32 ve sensörler bu 5 V ile çalışır."
 },
 "P14": {
  "name": "Bıçak sigorta yuvası + 5 A sigorta",
  "short": "Sigorta 5 A",
  "qty": "1",
  "group": "Güç",
  "role": "Kısa devrede erir ve akımı keser. Kabloları ve pili korur."
 },
 "P15": {
  "name": "Açma-kapama anahtarı, en az 5 A",
  "short": "Açma-kapama anahtarı",
  "qty": "1",
  "group": "Güç",
  "role": "Robotun tüm gücünü açar ve kapatır."
 },
 "P16": {
  "name": "XT60 konnektör çifti",
  "short": "XT60 konnektör",
  "qty": "1",
  "group": "Güç",
  "role": "Pil bloğunu robottan güvenle ayırmaya yarar. Ters takılmaz."
 },
 "P17": {
  "name": "12 V radyal (blower) fan, ~97×33 mm",
  "short": "Radyal fan",
  "qty": "1",
  "group": "Temizlik",
  "role": "Havayı emer. Toz ve saç havayla birlikte hazneye girer."
 },
 "P18": {
  "name": "N20 motor, 12 V, düşük devir (~60 rpm)",
  "short": "Yan fırça motoru",
  "qty": "1",
  "group": "Temizlik",
  "role": "Yan fırçayı döndürür."
 },
 "P19": {
  "name": "Yan fırça (robot süpürge yedek parçası)",
  "short": "Yan fırça",
  "qty": "1",
  "group": "Temizlik",
  "role": "Köşedeki ve duvar dibindeki tozu robotun önüne süpürür."
 },
 "P20": {
  "name": "IRLZ44N MOSFET (lojik seviye transistör)",
  "short": "IRLZ44N MOSFET",
  "qty": "2",
  "group": "Temizlik",
  "role": "Elektronik anahtar. ESP32'nin sinyaliyle fanı ve fırça motorunu açar."
 },
 "P21": {
  "name": "1N5819 Schottky diyot",
  "short": "1N5819 diyot",
  "qty": "2",
  "group": "Temizlik",
  "role": "Motor kapanınca oluşan ters gerilimi yutar. MOSFET'i korur."
 },
 "P22": {
  "name": "Direnç seti: 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ",
  "short": "Direnç",
  "qty": "1",
  "group": "Devre",
  "role": "Akımı sınırlar ve voltajı böler. Pil ölçümü ve MOSFET kapısı için."
 },
 "P23": {
  "name": "100 nF seramik kondansatör",
  "short": "100 nF kondansatör",
  "qty": "6",
  "group": "Devre",
  "role": "Motor fırçalarının elektrik gürültüsünü bastırır. Motor uçlarına lehimlenir."
 },
 "P24": {
  "name": "470 µF 25 V elektrolitik kondansatör",
  "short": "470 µF kondansatör",
  "qty": "2",
  "group": "Devre",
  "role": "Güç hattında enerji deposu. Motor kalkışında voltaj düşüşünü yumuşatır."
 },
 "P25": {
  "name": "Delikli pertinaks (perfboard), 7×9 cm",
  "short": "Pertinaks",
  "qty": "2",
  "group": "Devre",
  "role": "Ana devre kartı. Parçalar bu delikli karta lehimlenir."
 },
 "P26": {
  "name": "Dişi pin header (ESP32 için soket)",
  "short": "Dişi pin header",
  "qty": "2 sıra",
  "group": "Devre",
  "role": "ESP32'yi karta lehimsiz takar. Kart sökülebilir kalır."
 },
 "P27": {
  "name": "Erkek pin header, JST-XH konnektör seti",
  "short": "JST-XH konnektör",
  "qty": "1",
  "group": "Devre",
  "role": "Sensör ve motor kablolarını karta takılıp çıkarılabilir yapar."
 },
 "P28": {
  "name": "Silikon kablo: 18 AWG (güç), 24–26 AWG (sinyal)",
  "short": "Silikon kablo",
  "qty": "1",
  "group": "Devre",
  "role": "Parçaları birbirine bağlar. Kalın kablo güç, ince kablo sinyal taşır."
 },
 "P29": {
  "name": "Daralan makaron seti",
  "short": "Daralan makaron",
  "qty": "1",
  "group": "Devre",
  "role": "Lehim noktasını yalıtır. Isıtınca kablonun üstüne sıkıca oturur."
 },
 "P30": {
  "name": "M3 vida, somun, aralık parçası seti",
  "short": "M3 vida ve aralık parçası",
  "qty": "1",
  "group": "Gövde",
  "role": "Katları ve kartları gövdeye sabitler. Aralık parçası katlar arasında boşluk bırakır."
 },
 "P31": {
  "name": "Cırt bant + mikrofiber bez",
  "short": "Paspas",
  "qty": "1",
  "group": "Temizlik",
  "role": "Arkadaki paspas. Robot ilerlerken zemini kuru veya hafif nemli siler."
 },
 "P32": {
  "name": "Toz haznesi filtresi (HEPA parçası veya ince sünger)",
  "short": "Toz filtresi",
  "qty": "1",
  "group": "Temizlik",
  "role": "Tozu haznede tutar. Fana toz gitmesini önler."
 },
 "P33": {
  "name": "DC panel soketi 5,5×2,1 mm (dişi), en az 3 A",
  "short": "DC şarj soketi",
  "qty": "1",
  "group": "Güç",
  "role": "Şarj adaptörü buraya takılır. Şarj akımı sigortadan geçip pile gider. Şarjda anahtar kapalı kalır."
 },
 "G1": {
  "name": "Taban plakası",
  "short": "Taban plakası",
  "qty": "1",
  "group": "Gövde",
  "role": "Tekerlekleri, motorları, hazneyi ve fanı taşır. Robotun iskeletidir."
 },
 "G2": {
  "name": "Ara kat (elektronik katı)",
  "short": "Ara kat",
  "qty": "1",
  "group": "Gövde",
  "role": "Devre kartlarını taşır. Aralık parçalarıyla tabana bağlanır."
 },
 "G3": {
  "name": "Örümcek kabuğu ve 8 bacak",
  "short": "Örümcek kabuğu",
  "qty": "1",
  "group": "Gövde",
  "role": "Üst kapak. İçi korur. Ön iki bacak yan fırça kolunu temsil eder."
 },
 "G4": {
  "name": "Ön tampon",
  "short": "Ön tampon",
  "qty": "1",
  "group": "Gövde",
  "role": "Çarpmada geriye kayar ve mikro switchlere basar."
 },
 "G5": {
  "name": "Toz haznesi",
  "short": "Toz haznesi",
  "qty": "1",
  "group": "Gövde",
  "role": "Emilen tozu ve saçı toplar. Elle çıkarılıp boşaltılır."
 },
 "G6": {
  "name": "Motor yatağı",
  "short": "Motor yatağı",
  "qty": "3",
  "group": "Gövde",
  "role": "Motorları tabana sabitler."
 }
};
export const GROUPS = ["Beyin","Hareket","Algılama","Güç","Temizlik","Devre","Gövde"];
