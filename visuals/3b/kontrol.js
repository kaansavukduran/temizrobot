// Kontrol kartı tezgâhı, 3B. Birim: mm. Model ekseni: x ve y masa düzleminde, z yukarı. Masa üstü z = 0.
// Bu model aşama aşama büyür (lego gibi): AŞAMA 7 ESP32, TB6612 ve iki motoru kurar.
// Sonraki aşamalar (8–12) aynı karta yeni parçalar ekler. Hangi aşamanın gösterileceğini opts.stage seçer.
//
// Yerleşim (kart yerel koordinatı, kart x 0..92, y 0..70):
//   ESP32 dişi soketleri: A sırası y 22,3 (5V ucu x 4,6), B sırası y 47,7. Pin aralığı 2,54 mm. USB ucu x = 0 tarafı.
//   TB6612: kontrol sırası y 46,4, güç sırası y 63,6, pinler x 62,6 + i × 2,54.
//   Kartın altında yalıtımlı ince kablolar (24–26 AWG) pin uçlarını birleştirir. Kablolar kesişirse farklı derinlikten geçer.
// Pin sırası DOĞRULANMADI: kart üreticisine göre değişir. Rehber kartın üstündeki yazıya uymayı söyler.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, cylAlong, rod, label, perfTexture, headerRow, group, wire } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";

// ---------- Ölçüler ----------
export const BRD = { x: 0, y: 0, w: 92, d: 70 };
export const BZ = 10, BT = 11.6, TAIL = 7; // kart altı, kart üstü, pin ucu (alt yüz)
const P = 2.54;
const A_Y = 22.3, B_Y = 47.7, X0 = 4.6;
const SOCK_H = 8.5, EZ = BT + SOCK_H, ET = EZ + 1.6;
// ESP32 38 pin: USB ucundan başlayarak sıra (DOĞRULANMADI).
const ROW_A = ["5V", "CMD", "D3", "D2", "13", "GND", "12", "14", "27", "26", "25", "33", "32", "35", "34", "VN", "VP", "EN", "3V3"];
const ROW_B = ["CLK", "D0", "D1", "15", "2", "0", "4", "16", "17", "5", "18", "19", "GND", "21", "RX", "TX", "22", "23", "GND2"];
export const ESP = (name, row) => {
  if (row === 1) return [X0 + ROW_B.indexOf(name) * P, B_Y];
  let i = ROW_A.indexOf(name);
  if (i >= 0) return [X0 + i * P, A_Y];
  i = ROW_B.indexOf(name);
  if (i >= 0) return [X0 + i * P, B_Y];
  throw new Error("ESP pin yok: " + name);
};
const TB_X = 62.6, TB_C = 46.4, TB_P = 63.6;
const TB_CTRL = ["PWMA", "AIN2", "AIN1", "STBY", "BIN1", "BIN2", "PWMB", "GNDc"];
const TB_PWR = ["VM", "VCC", "GND", "AO1", "AO2", "BO2", "BO1", "GNDp"];
export const TB = (name) => {
  let i = TB_CTRL.indexOf(name);
  if (i >= 0) return [TB_X + i * P, TB_C];
  i = TB_PWR.indexOf(name);
  if (i >= 0) return [TB_X + i * P, TB_P];
  throw new Error("TB pin yok: " + name);
};
const HOLE_Y = 68.6; // dış kabloların girdiği delik sırası (TB güç sırasının arkasında)
const CAP = { x: 55, y: 61, r: 5, h: 12, legP: [56.27, 61], legM: [53.73, 61] };
const HDR5 = [[4.6, 12], [7.14, 12]]; // 5V girişi: 2 pinli erkek header (5V, GND)

// Motor test standı: iki motor sırt sırta, tekerlekler havada.
const ST = { x: 110, y: 84, w: 40, d: 62, h: 32 };
const MX = 130, MZ = ST.h + 6; // motor ekseni
const WR = 21.5; // tekerlek yarıçapı (P04 ~43 mm)
const MOT = { L: { s: 1, back: 120 }, R: { s: -1, back: 110 } }; // back: enkoder ucunun y değeri
const motorY = (k, d) => MOT[k].back + MOT[k].s * d; // enkoder ucundan d mm ileride
const WHEEL_Y = { L: motorY("L", 35), R: motorY("R", 35) };

// Güç kartı (AŞAMA 6) burada basit bir blok olarak durur.
const PWR = { x: -78, y: 6, w: 62, d: 58, h: 14 };

// ---------- Adımlar ----------
export const STEPS7 = [
  { n: 1, name: "7.1 Motor kabloları", text: "Her motorun iki ucuna 20 cm kablo lehimle. İki uç arasına 100 nF kondansatör lehimle. Lehim noktası 1." },
  { n: 2, name: "7.2 Soket ve TB6612", text: "ESP32 dişi soketlerini ve TB6612 kartını pertinaksa lehimle. 5V giriş header'ını lehimle. Lehim noktası 2." },
  { n: 3, name: "7.3 Alt yüz kabloları", text: "Kartın altında: GPIO27→PWMA, 26→AIN2, 25→AIN1, 14→BIN1, 13→BIN2, 23→PWMB. 3V3→STBY ve VCC. GND→GND. Lehim noktası 3." },
  { n: 4, name: "7.4 Güç ve motorlar", text: "VBAT→VM, GND→GND, 470 µF VM ile GND arasına. Sol motor AO1/AO2, sağ motor BO1/BO2. Buck 5 V fişleri 5V header'ına. Lehim noktası 4." },
  { n: 5, name: "7.5 Test", text: "ESP32'yi tak. Programı yükle. USB'yi çıkar. Anahtarı aç. BOOT'a bas: ileri, geri, sol, sağ, dur." },
];

export const STEPS8 = [
  { n: 1, name: "8.1 Enkoder kabloları", text: "Her motorun enkoder kartına üç kablo lehimle: VCC turuncu, GND siyah, C1 (A) beyaz. Lehim noktası 1." },
  { n: 2, name: "8.2 Çekme dirençleri", text: "İki 10 kΩ direnci kontrol kartına lehimle: GPIO34 ve GPIO36 pinlerinin önüne. Lehim noktası 2." },
  { n: 3, name: "8.3 Alt yüz", text: "Enkoder kablolarını kartın sağ kenarındaki deliklere lehimle. Alt yüzde: A→GPIO34/36, VCC→3V3, GND→GND. Lehim noktası 3." },
  { n: 4, name: "8.4 Kalibrasyon", text: "Seri ekrandan l ve r komutları: tekerlek 10 tur dönünce x. Darbe sayısını 10'a böl, config.h içine yaz." },
  { n: 5, name: "8.5 Düz gitme", text: "Geçici şaseyi zemine koy. BOOT'a bas: robot 2 m düz gider. Sapma 10 cm'den az olmalı." },
];
export const STEPS9 = [
  { n: 1, name: "9.1 Sensör tutucu", text: "Üç VL53L0X modülünü çift taraflı bantla karton tutucuya yapıştır: sol, ön, sağ. Koruyucu filmi sensörden çıkar." },
  { n: 2, name: "9.2 Sensör kabloları", text: "Her modülün VIN, GND, SCL, SDA ve XSHUT deliklerine 15 cm kablo lehimle. GPIO1 boş kalır. Lehim noktası 2." },
  { n: 3, name: "9.3 Kart ve alt yüz", text: "Kabloları kartın ön kenarındaki 15 deliğe lehimle. Alt yüzde: VIN→3V3, GND→GND, SDA→21, SCL→22, XSHUT→17/16/4. Lehim noktası 3." },
  { n: 4, name: "9.4 Adres verme", text: "Programı yükle. Seri ekran sensörleri sırayla açar: ön 0x30, sol 0x31, sağ 0x32. Tarama üç adresi gösterir." },
  { n: 5, name: "9.5 Test", text: "Beyaz kartonu sensörlerin önünde gezdir. Seri ekrandaki mm değeri karton yaklaşınca düşer." },
];
export const STEPS10 = [
  { n: 1, name: "10.1 Uçurum sensörleri", text: "İki TCRT5000 modülünü karton bloğa bantla. Göz ucu blok kenarından taşsın ve zemine baksın. VCC, GND, DO pinlerine kablo lehimle. Lehim noktası 1." },
  { n: 2, name: "10.2 Tampon switch'leri", text: "İki mikro switch'i ikinci bloğa bantla. C ucuna siyah, NO ucuna kahverengi kablo lehimle. NC boş kalır. Lehim noktası 2." },
  { n: 3, name: "10.3 Kart ve alt yüz", text: "Kabloları kartın sol ön kenarındaki 10 deliğe lehimle. Alt yüzde: VCC→3V3, GND→GND, DO→35/39, NO→18/19. Lehim noktası 3." },
  { n: 4, name: "10.4 Eşik ayarı", text: "Modül zemin üstündeyken potansiyometreyi çevir: yeşil LED yanmalı. Siyah kâğıt altına girince LED sönmeli." },
  { n: 5, name: "10.5 Test", text: "Siyah kâğıdı göz ucunun altına sür: UCURUM. Kalemle switch koluna bas: CARPMA." },
];
export const STEPS11 = [
  { n: 1, name: "11.1 Bölücü dirençleri", text: "100 kΩ ve 33 kΩ dirençleri ölç. ESP32 soketinin arkasına yan yana lehimle. Lehim noktası 1." },
  { n: 2, name: "11.2 100 nF kondansatör", text: "100 nF kondansatörü 33 kΩ direncin yanına lehimle. ADC gürültüsünü azaltır (ÖNERİ). Lehim noktası 2." },
  { n: 3, name: "11.3 Alt yüz", text: "Orta düğüm→GPIO32, 100 kΩ ucu→470 µF artı bacağı (VBAT), 33 kΩ ucu→GND. Lehim noktası 3." },
  { n: 4, name: "11.4 Kalibrasyon", text: "Multimetre ile VBAT ölç. Seri ekrana a ve ölçülen değeri yaz. Program düzeltme katsayısını verir." },
  { n: 5, name: "11.5 Eşik testi", text: "Seri ekrandan - gönder: sahte düşüş. 10,5 V altında DUSUK, 9,9 V altında KESME yazar. LED yanıp söner." },
];
export const STEPS = { 7: STEPS7, 8: STEPS8, 9: STEPS9, 10: STEPS10, 11: STEPS11 };

const G1 = "Kontrol kartı", G2 = "Motorlar", G3 = "Kablolar ve lehim", G4 = "Tezgâh", G5 = "Sensörler";
export const GROUPS7 = [G1, G2, G5, G3, G4];
export const INFO7 = {
  P01: { name: "ESP32 DevKit V1 (38 pin)", short: "ESP32", group: G1, role: "Robotun beyni. Programı çalıştırır, motor sürücüye yön ve hız sinyali gönderir.", like: "Bir orkestranın şefi: kendisi çalmaz, herkese ne zaman ne yapacağını söyler.", without: "Hiçbir motor hareket etmez. Kart sadece bekler.", detail: "Dişi soketlere takılır, lehimlenmez. Bozulursa çıkarıp yenisini takarsın. BOOT düğmesi motor testini başlatır (GPIO0)." },
  P26: { name: "Dişi pin soketi ×2 sıra (19 pin)", short: "ESP32 soketi", group: G1, role: "ESP32'yi karta lehimsiz bağlar. Bütün ESP32 bağlantıları bu soketlerin alt uçlarından yapılır.", like: "Ampul duyu: ampul takılır ve çıkarılır.", without: "ESP32'yi karta doğrudan lehimlersin. Değiştirmek çok zor olur.", detail: "Soketleri lehimlerken ESP32'yi soketlere takılı tut. Böylece iki sıranın arası tam karta uyar." },
  P02: { name: "TB6612FNG motor sürücü kartı", short: "TB6612", group: G1, role: "ESP32'nin zayıf sinyalini motorun ihtiyacı olan güçlü akıma çevirir. Her motorun yönünü ve hızını ayarlar.", like: "Bir musluk: ESP32 kolu çevirir, su (akım) pilden gelir.", without: "ESP32 motoru süremez. Doğrudan bağlarsan ESP32 bozulur.", detail: "Kontrol sırası: PWMA, AIN2, AIN1, STBY, BIN1, BIN2, PWMB, GND. Güç sırası: VM, VCC, GND, AO1, AO2, BO2, BO1, GND. Kartının yazısına uy (DOĞRULANMADI)." },
  P24: { name: "470 µF 25 V elektrolitik kondansatör", short: "470 µF", group: G1, role: "Motor kalkışında VBAT hattındaki ani düşüşü doldurur.", like: "Bir su deposu: ani ihtiyaçta suyu hemen verir.", without: "Motor kalkınca voltaj düşer. ESP32 yeniden başlayabilir.", detail: "Kutuplu parçadır. Gövdedeki şeritli (−) bacak GND'ye gider. Ters takılırsa ısınır ve patlayabilir." },
  P27: { name: "5V giriş header'ı (2 pin)", short: "5V header", group: G1, role: "Güç kartındaki buck çıkışının Dupont fişleri buraya takılır: 5V ve GND.", like: "Bir priz: fiş takılır, çıkarılır.", without: "ESP32 pil ile çalışmaz, sadece USB ile çalışır.", detail: "Sol pin 5V, sağ pin GND. Kırmızı fiş 5V'a, siyah fiş GND'ye." },
  P25: { name: "Pertinaks kontrol kartı (7×9 cm)", short: "Pertinaks", group: G1, role: "ESP32, TB6612 ve sonraki aşamaların parçaları bu kartın üstünde durur.", like: "Lego taban plakası.", without: "Parçalar havada kalır, kablolar kopar.", detail: "AŞAMA 14'te bu kart gövdeye vidalanır. Yerleşimi o yüzden şimdi doğru yap." },
  P30: { name: "M3 aralık parçası ×4", short: "Aralık parçası", group: G1, role: "Kartı masadan 10 mm yukarıda tutar. Alt yüzdeki kablolar ezilmez.", like: "Masanın ayakları.", without: "Alt yüzdeki lehimler masaya değer. Metal masada kısa devre olur." },
  P03: { name: "N20 enkoderli motor ×2 (12 V, ~200 rpm)", short: "Tekerlek motoru", group: G2, role: "Tekerleği döndürür. Arka uçtaki enkoder kartı dönüşü sayar (AŞAMA 8).", like: "Oyuncak arabanın motoru, ama dişli kutusu ile güçlü.", without: "Robot hareket edemez.", detail: "Motor uçları enkoder kartının üstündeki M1 ve M2 pedleridir (DOĞRULANMADI). Bu aşamada enkoder pinlerine dokunma." },
  P04: { name: "Tekerlek ×2 (~43 mm)", short: "Tekerlek", group: G2, role: "Motorun dönüşünü zemine aktarır. Testte havada döner.", like: "Bisiklet tekerleği.", without: "Motor döner ama robot ilerlemez." },
  P23: { name: "100 nF seramik kondansatör (motor ucunda)", short: "100 nF", group: G2, role: "Motorun fırçalarından çıkan elektrik gürültüsünü yutar.", like: "Bir susturucu.", without: "Gürültü ESP32'ye ulaşır. Kart takılabilir veya Wi-Fi bozulur.", detail: "Kutupsuzdur: yönü önemli değil. Bacaklarını kısa kes." },
  STAND: { name: "Test standı (kitap veya karton kutu)", short: "Test standı", group: G4, role: "Motorları tutar. Tekerlekler havada döner, robot masadan kaçmaz.", like: "Bisiklet tamircisinin askısı.", without: "Tekerlek masaya değer, motor masayı sürükler.", detail: "Yaklaşık 3 cm yükseklik yeterlidir. Kâğıt bantla (maskeleme bandı) motorları sabitle." },
  BANT: { name: "Kâğıt bant (maskeleme bandı)", short: "Kâğıt bant", group: G4, role: "Motorları standa geçici tutar.", like: "Not kâğıdı yapıştırıcısı: kolay söker, iz bırakmaz.", without: "Motor dönerken standdan kayar." },
  OK: { name: "ÖN ok işareti", short: "ÖN oku", group: G4, role: "Robotun ön yönünü gösterir. \"İleri\" bu yöndür.", like: "Haritadaki kuzey oku.", without: "Tekerleğin doğru yöne döndüğünü anlayamazsın.", detail: "Tekerleğin üst yüzü ÖN okuna doğru gidiyorsa motor ileri dönüyor." },
  GUC: { name: "Güç kartı (AŞAMA 6)", short: "Güç kartı", group: G4, role: "VBAT (9–12,6 V) ve 5,0 V verir. Bu aşamada sadece kabloları bağlanır.", like: "Evin elektrik panosu.", without: "Motorlar ve ESP32 pil ile çalışmaz.", detail: "Anahtar kapalıyken kablo bağla (KD-03)." },
  "P28-7.1": { name: "Motor kabloları (Adım 7.1)", short: "Motor kabloları", group: G3, role: "Her motordan iki kablo: kırmızı M1, siyah M2. Uç 20 cm.", like: "Uzatma kablosu.", without: "Motor sürücüden güç alamaz." },
  "P28-7.3": { name: "Alt yüz sinyal kabloları (Adım 7.3)", short: "Alt yüz kabloları", group: G3, role: "ESP32 soket pinlerini TB6612 pinlerine bağlar. Kartın altındadır.", like: "Evin duvar içindeki kablolar.", without: "ESP32'nin komutu sürücüye ulaşmaz.", detail: "Renkler: sarı PWM, mavi ve yeşil yön, turuncu 3V3, siyah GND. Kesişen kablo diğerinin altından geçer." },
  "P28-7.4": { name: "Güç kabloları (Adım 7.4)", short: "Güç kabloları", group: G3, role: "VBAT ve GND güç kartından TB6612'ye. Buck 5 V Dupont fişleri 5V header'ına.", like: "Ana su borusu.", without: "Motorlar güç alamaz. ESP32 pil ile çalışmaz." },
  "LEHIM-7.1": { name: "Lehim noktaları 7.1", short: "Lehim 7.1", group: G3, role: "Motor uçları ve 100 nF kondansatör: motor başına 2 nokta." },
  "LEHIM-7.2": { name: "Lehim noktaları 7.2", short: "Lehim 7.2", group: G3, role: "38 soket pini, 16 TB6612 pini, 2 header pini." },
  "LEHIM-7.3": { name: "Lehim noktaları 7.3", short: "Lehim 7.3", group: G3, role: "Alt yüz kablolarının iki ucu." },
  "LEHIM-7.4": { name: "Lehim noktaları 7.4", short: "Lehim 7.4", group: G3, role: "VBAT, GND, kondansatör bacakları ve dört motor kablosu." },
  "P28-7": { name: "AŞAMA 7 kabloları", short: "Kablolar (7)", group: G3, role: "Motor, alt yüz ve güç kabloları. AŞAMA 7'de lehimlendi.", like: "Evin hazır elektrik tesisatı.", without: "Kontrol kartı motorları süremez." },
  "LEHIM-7": { name: "AŞAMA 7 lehimleri", short: "Lehim (7)", group: G3, role: "Soket, TB6612, motor ve güç lehimleri. AŞAMA 7'de yapıldı." },
  P22: { name: "10 kΩ direnç ×2 (enkoder çekme direnci)", short: "10 kΩ", group: G1, role: "Enkoder sinyal pinini (GPIO34, GPIO36) boşta 3,3 V'ta tutar.", like: "Kapıyı kapalı tutan yay: kimse itmezse kapı yerinde kalır.", without: "Enkoder kartında çekme direnci yoksa pin boşta kalır ve sahte darbe sayar (S2).", detail: "Renk halkaları: kahverengi, siyah, turuncu, altın. Kutupsuzdur. Enkoder kartında zaten çekme direnci olsa bile zarar vermez (ÖNERİ)." },
  "P28-8.1": { name: "Enkoder kabloları (Adım 8.1)", short: "Enkoder kabloları", group: G3, role: "Her motorun enkoder kartından üç kablo: turuncu VCC (3,3 V), siyah GND, beyaz A sinyali.", like: "Bir sayaçtan gelen telefon hattı.", without: "ESP32 tekerleğin kaç tur döndüğünü bilemez.", detail: "B sinyali (C2) bu robotta kullanılmaz. Ucu boşta kalır, yalıt." },
  "P28-8.3": { name: "Enkoder alt yüz kabloları (Adım 8.3)", short: "Alt yüz (8)", group: G3, role: "Enkoder deliklerini GPIO34, GPIO36, 3V3 ve GND'ye bağlar. Dirençleri pinlere bağlar.", like: "Duvar içindeki ek hatlar.", without: "Enkoder sinyali ESP32'ye ulaşmaz." },
  "LEHIM-8.1": { name: "Lehim noktaları 8.1", short: "Lehim 8.1", group: G3, role: "Enkoder kartı pedleri: motor başına 3 nokta (VCC, GND, C1)." },
  "LEHIM-8.2": { name: "Lehim noktaları 8.2", short: "Lehim 8.2", group: G3, role: "İki direncin dört bacağı." },
  "LEHIM-8.3": { name: "Lehim noktaları 8.3", short: "Lehim 8.3", group: G3, role: "Enkoder kablolarının karttaki uçları ve alt yüz bağlantıları." },
  "P28-8": { name: "AŞAMA 8 kabloları", short: "Kablolar (8)", group: G3, role: "Enkoder kabloları ve alt yüz bağlantıları. AŞAMA 8'de lehimlendi." },
  "LEHIM-8": { name: "AŞAMA 8 lehimleri", short: "Lehim (8)", group: G3, role: "Enkoder pedleri, dirençler ve enkoder delikleri. AŞAMA 8'de yapıldı." },
  P06: { name: "VL53L0X mesafe sensörü ×3", short: "VL53L0X", group: "Sensörler", role: "Görünmez kızılötesi ışık gönderir. Işığın dönüş süresinden engelin uzaklığını mm olarak ölçer.", like: "Yarasanın sesi: ses gider, yankı döner, yarasa uzaklığı bilir. Burada ses yerine ışık var.", without: "Robot duvarı göremez. Sadece tampon ile çarpınca anlar.", detail: "Üç modül aynı adresle (0x29) gelir. XSHUT pini modülü kapatır. Program modülleri tek tek açar ve yeni adres verir: ön 0x30, sol 0x31, sağ 0x32. Ölçüm alanı yaklaşık 25°'lik bir konidir. Işık 940 nm'dir: göz görmez, telefon kamerası bazen görür." },
  TUTUCU: { name: "Karton sensör tutucu (geçici)", short: "Sensör tutucu", group: "Sensörler", role: "Test boyunca üç sensörü dik ve aynı yönde tutar.", like: "Fotoğraf çerçevesinin arka ayağı.", without: "Sensörler masaya yatar ve tavanı ölçer.", detail: "Karton veya köpük blok. Sensörler çift taraflı bantla yapışır. AŞAMA 14'te sensörler gövdedeki tutuculara taşınır." },
  ENGEL: { name: "Beyaz karton (engel)", short: "Engel kartonu", group: "Sensörler", role: "Test engelidir. Sensörün önünde gezdirilir.", like: "Göz doktorunun okuma kartı.", without: "Ölçümü elinle denersin. El de olur, ama beyaz karton daha düzgün yansıtır." },
  "P28-9.2": { name: "Sensör kabloları (Adım 9.2)", short: "Sensör kabloları", group: G3, role: "Her sensörden beş kablo: turuncu VIN (3,3 V), siyah GND, mor SDA, camgöbeği SCL, gri XSHUT.", like: "Bir apartmanın ortak hattı: hepsi aynı iki telden (SDA, SCL) konuşur, her birinin kendi zili (XSHUT) vardır.", without: "ESP32 sensörlere ulaşamaz.", detail: "SDA ve SCL I2C hattıdır (I2C: iki telle çok cihaz konuşturma yöntemi). Üç sensör bu iki teli paylaşır." },
  "P28-9.3": { name: "Sensör alt yüz kabloları (Adım 9.3)", short: "Alt yüz (9)", group: G3, role: "Ortak hatları (VIN, GND, SDA, SCL) kalay köprüyle birleştirir ve ESP32'ye bağlar. Her XSHUT ayrı pine gider.", like: "Duvar içindeki ek hatlar.", without: "Sensörler güç alamaz veya ESP32 onları açamaz." },
  "LEHIM-9.2": { name: "Lehim noktaları 9.2", short: "Lehim 9.2", group: G3, role: "Sensör modülü delikleri: modül başına 5 nokta." },
  "LEHIM-9.3": { name: "Lehim noktaları 9.3", short: "Lehim 9.3", group: G3, role: "Kart ön kenarındaki 15 delik ve alt yüz köprüleri." },
  "P28-9": { name: "AŞAMA 9 kabloları", short: "Kablolar (9)", group: G3, role: "Mesafe sensörü kabloları. AŞAMA 9'da lehimlendi." },
  "LEHIM-9": { name: "AŞAMA 9 lehimleri", short: "Lehim (9)", group: G3, role: "Sensör ve kart delikleri. AŞAMA 9'da yapıldı." },
  P07: { name: "TCRT5000 uçurum sensörü ×2", short: "TCRT5000", group: "Sensörler", role: "Zemine kızılötesi ışık tutar. Işık dönerse zemin var. Dönmezse önde uçurum (merdiven, masa kenarı) var.", like: "Karanlıkta yere tutulan el feneri: ışık yerden yansıyorsa yer oradadır.", without: "Robot merdivenden düşer.", detail: "Modülde bir göz (verici ve alıcı), bir karşılaştırıcı yonga (LM393) ve mavi potansiyometre var. Potansiyometre eşiği ayarlar. DO çıkışı dijitaldir: zemin var veya yok. Besleme 3V3 (S1, ÖNERİ). Siyah yüzey de ışığı yutar: koyu halı uçurum gibi görünebilir." },
  P08: { name: "Kollu mikro switch ×2 (tampon)", short: "Mikro switch", group: "Sensörler", role: "Ön tampon bir engele çarpınca kolu bastırır. Switch kapanır ve ESP32 çarpmayı anlar.", like: "Kapı zili düğmesi: basınca devre kapanır.", without: "Robot cam veya ince sandalye ayağı gibi mesafe sensörünün görmediği engellere sürtünerek devam eder.", detail: "Üç ucu var: C (ortak), NO (normalde açık), NC (normalde kapalı). C GND'ye, NO GPIO18/19'a gider. NC boş kalır. Uç adları gövdede yazar (DOĞRULANMADI: üreticiye göre sıra değişir)." },
  STUT: { name: "Karton blok: uçurum sensörleri (geçici)", short: "Uçurum bloğu", group: "Sensörler", role: "İki TCRT5000 modülünü zeminden 3 mm yukarıda tutar.", like: "Bir rafın kenarı.", without: "Göz ucu zemine değer veya çok yukarıda kalır. Ölçüm bozulur.", detail: "9 mm kalınlıkta karton veya köpük. Göz ucu bloğun ön kenarından 7 mm taşar. AŞAMA 14'te modüller gövde tabanına taşınır." },
  BTUT: { name: "Karton blok: tampon switch'leri (geçici)", short: "Tampon bloğu", group: "Sensörler", role: "İki mikro switch'i test için sabit tutar.", like: "Masa üstü zil tablası.", without: "Switch'e basınca kayar." },
  KAGIT: { name: "Siyah kâğıt (uçurum benzetimi)", short: "Siyah kâğıt", group: "Sensörler", role: "Işığı yutar. Göz ucunun altına girince sensör uçurum görür.", like: "Gece gökyüzü: fener ışığı geri dönmez.", without: "Testi masa kenarında yaparsın. Bu da doğru yöntemdir." },
  KALEM: { name: "Kalem (çarpma benzetimi)", short: "Kalem", group: "Sensörler", role: "Switch koluna basar. Tamponun engele çarpmasını taklit eder." },
  "P28-10.1": { name: "Uçurum sensörü kabloları (Adım 10.1)", short: "Uçurum kabloları", group: G3, role: "Her modülden üç kablo: turuncu VCC (3,3 V), siyah GND, pembe DO (dijital çıkış).", like: "Bir alarm kapısının hattı.", without: "ESP32 uçurumu bilemez." },
  "P28-10.2": { name: "Tampon kabloları (Adım 10.2)", short: "Tampon kabloları", group: G3, role: "Her switch'ten iki kablo: siyah C (GND), kahverengi NO (sinyal).", like: "Zil teli.", without: "ESP32 çarpmayı bilemez." },
  "P28-10.3": { name: "Alt yüz kabloları (Adım 10.3)", short: "Alt yüz (10)", group: G3, role: "VCC ve GND satırlarını köprüler. DO'ları GPIO35/39'a, NO'ları GPIO18/19'a bağlar." },
  "LEHIM-10.1": { name: "Lehim noktaları 10.1", short: "Lehim 10.1", group: G3, role: "Modül pinleri: modül başına 3 nokta." },
  "LEHIM-10.2": { name: "Lehim noktaları 10.2", short: "Lehim 10.2", group: G3, role: "Switch uçları: switch başına 2 nokta." },
  "LEHIM-10.3": { name: "Lehim noktaları 10.3", short: "Lehim 10.3", group: G3, role: "Kart sol ön kenarındaki 10 delik ve alt yüz köprüleri." },
  "P28-10": { name: "AŞAMA 10 kabloları", short: "Kablolar (10)", group: G3, role: "Uçurum ve tampon kabloları. AŞAMA 10'da lehimlendi." },
  "LEHIM-10": { name: "AŞAMA 10 lehimleri", short: "Lehim (10)", group: G3, role: "Modül, switch ve kart delikleri. AŞAMA 10'da yapıldı." },
  "P22-11": { name: "Bölücü dirençleri: 100 kΩ ve 33 kΩ", short: "Bölücü", group: G1, role: "Pil voltajını ESP32'nin ölçebileceği seviyeye indirir: 12,6 V → 3,13 V.", like: "Bir merdivenin basamakları: ESP32 sadece alt basamağın yüksekliğini görür. Toplam yüksekliği hesapla bulur.", without: "ESP32 pil voltajını bilemez. 12 V doğrudan pine gelirse ESP32 bozulur.", detail: "100 kΩ: kahverengi, siyah, sarı. 33 kΩ: turuncu, turuncu, turuncu. Oran 133/33 = 4,03. Dirençler pilden sürekli yaklaşık 0,1 mA çeker. Bu ihmal edilecek kadar azdır." },
  "P23-11": { name: "100 nF kondansatör (ADC girişi)", short: "100 nF (ADC)", group: G1, role: "GPIO32 ile GND arasında durur. Motor gürültüsünü süzer, ölçüm sakinleşir.", like: "Bir su bardağındaki çalkantıyı yatıştıran kapak.", without: "Ölçüm motor çalışırken dalgalanır. Yazılım ortalaması da yardım eder, ama daha yavaş.", detail: "ÖNERİ: B4 bu parçayı yazmaz. P23 setinde 6 adet var; 2 tanesi motorlarda kullanıldı." },
  "P28-11.3": { name: "Pil ölçüm alt yüz kabloları (Adım 11.3)", short: "Alt yüz (11)", group: G3, role: "Bölücünün orta düğümünü GPIO32'ye, üst ucunu VBAT'a, alt ucunu GND'ye bağlar.", like: "Bir gösterge borusu: ana borudan küçük bir dal ayrılır." },
  "LEHIM-11.1": { name: "Lehim noktaları 11.1", short: "Lehim 11.1", group: G3, role: "İki direncin dört bacağı." },
  "LEHIM-11.2": { name: "Lehim noktaları 11.2", short: "Lehim 11.2", group: G3, role: "Kondansatörün iki bacağı." },
  "LEHIM-11.3": { name: "Lehim noktaları 11.3", short: "Lehim 11.3", group: G3, role: "Alt yüz köprüleri ve kablo uçları." },
  "P28-11": { name: "AŞAMA 11 kabloları", short: "Kablolar (11)", group: G3, role: "Pil ölçüm kabloları. AŞAMA 11'de lehimlendi." },
  "LEHIM-11": { name: "AŞAMA 11 lehimleri", short: "Lehim (11)", group: G3, role: "Bölücü ve kondansatör lehimleri. AŞAMA 11'de yapıldı." },
  MAT: { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: G4, color: "#b9b4aa", role: "Çalışma yüzeyi (Adım 3.1)." },
};

const OX = -40, OY = -60, OZ = 2;

// Kartın alt yüzündeki kablolar: [kaynak, hedef, renk, adım]. Kaynak ve hedef [x, y].
const UNDER7 = [
  [ESP("27"), TB("PWMA"), "yellow"],
  [ESP("26"), TB("AIN2"), "blue"],
  [ESP("25"), TB("AIN1"), "green"],
  [ESP("14"), TB("BIN1"), "green"],
  [ESP("13"), TB("BIN2"), "blue"],
  [ESP("23"), TB("PWMB"), "yellow"],
  [ESP("3V3"), TB("STBY"), "orange"],
  [TB("STBY"), TB("VCC"), "orange"],
  [ESP("GND2"), TB("GNDc"), "black"],
  [HDR5[0], ESP("5V"), "red"],
  [HDR5[1], ESP("GND"), "black"],
  [CAP.legP, TB("VM"), "tin"],
  [CAP.legM, TB("GND"), "tin"],
  [[TB("VM")[0], HOLE_Y], TB("VM"), "tin"],
  [[TB("GND")[0], HOLE_Y], TB("GND"), "tin"],
  ...["AO1", "AO2", "BO2", "BO1"].map((p) => [[TB(p)[0], HOLE_Y], TB(p), "tin"]),
];

// AŞAMA 8: enkoder giriş delikleri (kartın sağ kenarı) ve 10 kΩ çekme dirençleri.
const EH = { L: { V: [88.9, 40.64], G: [88.9, 38.1], A: [88.9, 35.56] }, R: { V: [88.9, 30.48], G: [88.9, 27.94], A: [88.9, 25.4] } };
const RES = [{ x: ESP("34")[0], pin: "34" }, { x: ESP("VP")[0], pin: "VP" }].map((r) => ({ ...r, top: [r.x, A_Y - 2.54], bot: [r.x, A_Y - 2.54 * 5] }));
const UNDER8 = [
  [EH.L.A, ESP("34"), "white"],
  [EH.R.A, ESP("VP"), "white"],
  [EH.L.V, ESP("3V3"), "orange"],
  [EH.R.V, ESP("3V3"), "orange"],
  [EH.L.G, TB("GNDc"), "black"],
  [EH.R.G, TB("GNDc"), "black"],
  ...RES.map((r) => [r.bot, ESP("3V3"), "orange"]),
  ...RES.map((r) => [r.top, ESP(r.pin), "tin"]),
];

// AŞAMA 9: mesafe sensörleri. Kartın ön kenarında 3 sütun × 5 satır delik.
// Sütun = sensör (sol, ön, sağ). Satır = sinyal. Ortak satırlar (VIN, GND, SDA, SCL) alt yüzde kalay köprüyle birleşir.
const SIG = ["V", "G", "X", "D", "C"]; // satır sırası (en az kesişme için seçildi)
const SROW = Object.fromEntries(SIG.map((s, i) => [s, 3 + i * P]));
const SCOL = [56, 56 + 3 * P, 56 + 6 * P];
const SENS = [ // tutucu üstündeki modüller, soldan sağa
  { id: "sol", x: 50, xs: "17", addr: "0x31" },
  { id: "ön", x: 80, xs: "16", addr: "0x30" },
  { id: "sağ", x: 110, xs: "4", addr: "0x32" },
];
const TUT = { x: 34, y: -40, w: 92, d: 12, h: 14 }; // karton tutucu
const SPCB = { z0: 6, h: 10.7, w: 25, t: 1.6, holeZ: 15.4 }; // modül kartı (DOĞRULANMADI: ölçü üreticiye göre değişir)
const SPIN = ["VIN", "GND", "SCL", "SDA", "GPIO1", "XSHUT"]; // modül pin sırası (DOĞRULANMADI)
const SPIN_SIG = { VIN: "V", GND: "G", SCL: "C", SDA: "D", XSHUT: "X" };
const sHole = (k, pin) => [SENS[k].x - 6.35 + SPIN.indexOf(pin) * P, TUT.y, SPCB.holeZ];
const UNDER9 = [
  ...["V", "G", "D", "C"].flatMap((s) => [[[SCOL[0], SROW[s]], [SCOL[1], SROW[s]], "tin"], [[SCOL[1], SROW[s]], [SCOL[2], SROW[s]], "tin"]]),
  [[SCOL[0], SROW.V], ESP("3V3"), "orange"],
  [[SCOL[0], SROW.G], ESP("GND"), "black"],
  [[SCOL[0], SROW.D], ESP("21"), "purple"],
  [[SCOL[0], SROW.C], ESP("22"), "cyan"],
  ...SENS.map((s, k) => [[SCOL[k], SROW.X], ESP(s.xs), "gray"]),
];

// AŞAMA 10: uçurum (TCRT5000 ×2) ve tampon (mikro switch ×2). Kartın sol ön kenarında 4 sütun × 3 satır delik.
// Sütun: uçurum sol, uçurum sağ, tampon sol, tampon sağ. Satır (kenardan içe): V (3V3), G (GND), S (sinyal).
const KCOL = [18, 18 + 2 * P, 18 + 4 * P, 18 + 6 * P];
const KROW = { V: 3, G: 3 + P, S: 3 + 2 * P };
const STUT = { x: -95, y: -42, w: 40, d: 32, h: 9 }; // uçurum bloğu
const BTUT = { x: -45, y: -42, w: 52, d: 22, h: 9 }; // tampon bloğu
const TCRT = [{ x: -86, id: "sol", pin: "35" }, { x: -66, id: "sağ", pin: "VN" }]; // modül orta çizgisi (x)
const TC = { w: 14, y0: STUT.y - 7, y1: STUT.y + 25, z: STUT.h, t: 1.6, pinY: STUT.y + 22.5 }; // modül kartı ölçüsü (DOĞRULANMADI)
const TPIN = ["VCC", "GND", "DO"];
const tPin = (k, i) => [TCRT[k].x - P + i * P, TC.pinY];
const SW = [{ x: -40, id: "sol", pin: "18" }, { x: -15, id: "sağ", pin: "19" }]; // switch gövdesinin sol ucu (x)
const SWB = { y0: BTUT.y + 4, y1: BTUT.y + 14, z0: BTUT.h, h: 6.4, len: 20 };
const sPin = (k, i) => [SW[k].x + 2 + i * 8, SWB.y1]; // C, NO, NC (DOĞRULANMADI)
const UNDER10 = [
  [[KCOL[0], KROW.V], [KCOL[1], KROW.V], "tin"],
  ...[0, 1, 2].map((i) => [[KCOL[i], KROW.G], [KCOL[i + 1], KROW.G], "tin"]),
  [[KCOL[0], KROW.V], ESP("3V3"), "orange"],
  [[KCOL[0], KROW.G], ESP("GND"), "black"],
  [[KCOL[0], KROW.S], ESP("35"), "pink"],
  [[KCOL[1], KROW.S], ESP("VN"), "pink"],
  [[KCOL[2], KROW.S], ESP("18"), "brown"],
  [[KCOL[3], KROW.S], ESP("19"), "brown"],
];

// AŞAMA 11: pil ölçüm bölücüsü. ESP32 soketinin arkasında, y = 54 sırası.
// 33 kΩ: GND ucu (22,5) ile orta düğüm (32,66). 100 kΩ: orta düğüm (35,2) ile VBAT ucu (45,36). 100 nF: orta düğüm ile GND arası.
const DV = { y: 54, g: 22.5, m1: 22.5 + 4 * P, m2: 22.5 + 5 * P, v: 22.5 + 9 * P, cy: 54 + P, cg: 22.5 + P, cm: 22.5 + 3 * P };
const UNDER11 = [
  [[DV.m1, DV.y], [DV.m2, DV.y], "tin"],
  [[DV.cg, DV.cy], [DV.g, DV.y], "tin"],
  [[DV.cm, DV.cy], [DV.m1, DV.y], "tin"],
  [[DV.m1, DV.y], ESP("32"), "lime"],
  [[DV.v, DV.y], CAP.legP, "red"],
  [[DV.g, DV.y], ESP("GND", 1), "black"],
];

// İki düzlem doğrusu kesişiyor mu (uçlar hariç)?
function crosses(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  if (same(a, c) || same(a, d) || same(b, c) || same(b, d)) return false;
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
// Her kabloya bir derinlik seviyesi ver: kesişen iki kablo aynı seviyede olmaz.
function levels(list) {
  const lv = [];
  list.forEach(([a, b, col], i) => {
    const used = new Set();
    if (col === "tin") { lv.push(0); return; } // kalaylı köprüler pin ucunda, kabloların üstünde kalır
    for (let j = 0; j < i; j++) if (list[j][2] !== "tin" && crosses(a, b, list[j][0], list[j][1])) used.add(lv[j]);
    let k = 0;
    while (used.has(k)) k++;
    lv.push(k);
  });
  return lv;
}

// Aşamaya göre sayfa: benchFor(8) → { build, INFO, GROUPS, STEPS }.
export function benchFor(stage) {
  return { build: (api) => buildBench(api, { stage }), INFO: INFO7, GROUPS: GROUPS7, STEPS: STEPS[stage] };
}

export function buildBench(api, opts = {}) {
  const STG = opts.stage || 7;
  const dark = api.theme === "dark";
  const on = (obj) => { const g = group(obj); g.position.set(OX, OY, OZ); return g; };
  const steps = STEPS[STG];
  const byStep = {};
  // Parça bir aşamada eklenir (o.st, varsayılan 7). Sonraki aşamada parça hep görünür.
  // Kablo ve lehim kodları aşama ve adım taşır: "P28-7.1". Önceki aşamanınkiler birleşir: "P28-7".
  const add = (code, obj, o = {}) => {
    const st = o.st || 7;
    if (st > STG) return group();
    const m = /^(P28|LEHIM)-(\d)$/.exec(code);
    if (m) code = st === STG ? `${m[1]}-${st}.${m[2]}` : `${m[1]}-${st}`;
    const oo = { ...o };
    if (st < STG) delete oo.step;
    const g = api.add(code, on(obj), oo);
    if (oo.step) (byStep[oo.step] ||= []).push(g);
    return g;
  };
  const cur = (st) => st === STG; // rozetler sadece bu aşamada
  const C = {
    perf: mat(0xffffff, { rough: 0.7, map: perfTexture(BRD.w, BRD.d) }),
    red: mat(0xc62828, { rough: 0.55 }),
    black: mat(0x26292e, { rough: 0.6 }),
    yellow: mat(0xe0b020, { rough: 0.55 }),
    blue: mat(0x2f6fd6, { rough: 0.55 }),
    green: mat(0x2e9a4e, { rough: 0.55 }),
    orange: mat(0xe07a20, { rough: 0.55 }),
    white: mat(0xeeeeea, { rough: 0.55 }),
    purple: mat(0x8e44ad, { rough: 0.55 }),
    pink: mat(0xd85a9a, { rough: 0.55 }),
    brown: mat(0x8b5a2b, { rough: 0.55 }),
    lime: mat(0x7cb342, { rough: 0.55 }),
    cyan: mat(0x1aa0b0, { rough: 0.55 }),
    gray: mat(0x9aa0a8, { rough: 0.55 }),
    sensPcb: mat(0x4b2a7a, { rough: 0.5 }),
    card: mat(0xcfa86e, { rough: 0.95 }),
    tin: M.solder,
    gear: M.plastic(0xd8d4c8),
    wheel: M.rubber,
    rim: M.plastic(0xe8e6e0),
    stand: M.matte(0xb08a5a),
    tape: mat(0xe9dfb8, { rough: 0.9 }),
    capBlack: mat(0x1d2a4a, { rough: 0.4 }),
    ceramic: mat(0xd88b2a, { rough: 0.5 }),
    badge: mat(0x1b1d20, { rough: 0.5 }),
    dupont: M.black,
    pwr: M.plastic(0x4a4f57),
  };

  // ---------- Masa ----------
  api.add("MAT", box(-140, -125, 0, 300, 250, 2, mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 6), { shadow: false });

  // ---------- Pertinaks ve aralık parçaları ----------
  add("P25", group(box(BRD.x, BRD.y, BZ, BRD.w, BRD.d, BT - BZ, C.perf, 0.5)), { ex: [0, 0, 0], stage: 4, glass: true });
  {
    const sp = group();
    for (const [x, y] of [[3.5, 3.5], [88.5, 3.5], [3.5, 66.5], [88.5, 66.5]]) {
      sp.add(cylZ(x, y, 0, 2.2, BZ, M.brass, 6));
      sp.add(cylZ(x, y, BT, 2.6, 1, M.steel, 16));
    }
    add("P30", sp, { ex: [0, 0, 0], stage: 3 });
  }

  // ---------- ESP32 soketleri (P26) ----------
  const tails = group(); // pinlerin alt yüzdeki uçları (lehimle birlikte)
  {
    const s = group(headerRow(X0, A_Y, BT, 19, { female: true, body: SOCK_H }), headerRow(X0, B_Y, BT, 19, { female: true, body: SOCK_H }));
    for (let i = 0; i < 19; i++) for (const y of [A_Y, B_Y]) s.add(boxC(X0 + i * P, y, TAIL, 0.64, 0.64, BZ - TAIL, M.gold));
    add("P26", s, { ex: [0, 0, 30], stage: 4, step: 2 });
  }
  // ---------- ESP32 (P01) ----------
  let led;
  {
    const xc = X0 + 9 * P; // soket ortası
    const esp = group(
      box(xc - 25.4 - 2.6, A_Y - 1.7, EZ, 52, 28.8, 1.6, M.pcbBlack, 0.6),
      box(xc + 5, B_Y - 21.7, ET, 19, 18, 0.8, M.pcbBlue),
      box(xc + 6, B_Y - 21.2, ET + 0.8, 13.5, 17, 2.4, M.metal, 0.4),
      label("ESP32", [xc + 12.75, (A_Y + B_Y) / 2, ET + 3.22], 12, 6, { color: "#5b6068", size: 0.5, rotZ: 90 }),
      box(xc - 29.5, (A_Y + B_Y) / 2 - 4, ET, 6, 8, 2.8, M.metal, 0.3),
      ...[A_Y + 2.7, B_Y - 2.7].flatMap((y) => [boxC(xc - 21, y, ET, 4.4, 3.2, 1.6, M.steel, 0.3), cylZ(xc - 21, y, ET + 1.6, 0.9, 0.6, M.black, 12)]),
      label("EN", [xc - 21, A_Y + 5.1, ET + 0.01], 4, 2, { color: "#e8e8e8", size: 0.8 }),
      label("BOOT", [xc - 21, B_Y - 5.1, ET + 0.01], 6, 2, { color: "#e8e8e8", size: 0.8 }),
      box(xc - 14, (A_Y + B_Y) / 2 - 4, ET, 5, 8, 1, M.chip),
      ...Array.from({ length: 19 }, (_, i) => [A_Y, B_Y].map((y) => boxC(X0 + i * P, y, EZ - 6.5, 0.64, 0.64, 6.5, M.gold))).flat(),
      ...Array.from({ length: 19 }, (_, i) => [A_Y, B_Y].map((y) => cylZ(X0 + i * P, y, ET, 0.8, 0.2, M.solder, 10))).flat(),
      boxC(xc - 10, A_Y + 6, ET, 1.6, 1, 0.7, mat(0xd02020, { rough: 0.4 })),
    );
    led = boxC(xc - 8, B_Y - 6, ET, 1.6, 1, 0.7, mat(0x2060ff, { rough: 0.4, emissive: 0x000000 }));
    esp.add(led);
    add("P01", esp, { ex: [0, 0, 55], stage: 0, step: 5 });
  }
  // ---------- TB6612 (P02) ----------
  {
    const t = group(
      headerRow(TB_X, TB_C, BT, 8, { pin: 9.5, down: TAIL - BT, body: 2.5 }),
      headerRow(TB_X, TB_P, BT, 8, { pin: 9.5, down: TAIL - BT, body: 2.5 }),
      box(TB_X - 1.6, TB_C - 1.4, BT + 7, 21, 20, 1.6, M.pcbRed, 0.4),
      box(TB_X + 5, TB_C + 6.2, BT + 8.6, 8, 5, 1.2, M.chip),
      ...[[TB_X + 1, TB_C + 4], [TB_X + 1, TB_C + 11], [TB_X + 15, TB_C + 4], [TB_X + 15, TB_C + 11]].map(([x, y]) => box(x, y, BT + 8.6, 2, 1.2, 0.9, mat(0xc9a86a, { rough: 0.5 }))),
      label("TB6612", [TB_X + 9, TB_C + 14.5, BT + 8.61], 14, 3, { color: "#f2dede", size: 0.7 }),
    );
    add("P02", t, { ex: [0, 0, 40], stage: 2, step: 2 });
  }
  // ---------- 5V header (P27) ----------
  add("P27", group(headerRow(HDR5[0][0], HDR5[0][1], BT, 2, { pin: 11, down: TAIL - BT, body: 2.5 }), label("5V", [HDR5[0][0], HDR5[0][1] - 3.2, BT + 0.01], 4, 2.4, { color: "#ffffff", size: 0.8 }), label("G", [HDR5[1][0], HDR5[1][1] - 3.2, BT + 0.01], 3, 2.4, { color: "#ffffff", size: 0.8 })), { ex: [0, 0, 22], stage: 2, step: 2 });
  // ---------- 470 µF (P24) ----------
  add("P24", group(
    cylZ(CAP.x, CAP.y, BT + 0.4, CAP.r, CAP.h, C.capBlack, 36),
    cylZ(CAP.x, CAP.y, BT + 0.4 + CAP.h, CAP.r - 0.4, 0.3, M.steel, 30),
    box(CAP.x - CAP.r - 0.05, CAP.y - 1.6, BT + 1.4, 0.3, 3.2, CAP.h - 2, M.matte(0x9aa0a8)),
    ...[CAP.legP, CAP.legM].map(([x, y]) => boxC(x, y, TAIL, 0.6, 0.6, BT + 0.4 - TAIL, M.steel)),
  ), { ex: [0, 0, 35], stage: 1, step: 4 });

  // ---------- Alt yüz kabloları (P28-3) ----------
  {
    const ALL = [...UNDER7.map((u) => [...u, 7]), ...(STG >= 8 ? UNDER8.map((u) => [...u, 8]) : []), ...(STG >= 9 ? UNDER9.map((u) => [...u, 9]) : []), ...(STG >= 10 ? UNDER10.map((u) => [...u, 10]) : []), ...(STG >= 11 ? UNDER11.map((u) => [...u, 11]) : [])];
    const lv = levels(ALL);
    const G = { 7: [group(), group()], 8: [group(), group()], 9: [group(), group()], 10: [group(), group()], 11: [group(), group()] };
    ALL.forEach(([a, b, col, st], i) => {
      const [g3, g4] = G[st];
      const tin = col === "tin";
      const z = tin ? TAIL - 0.6 : TAIL - 0.9 - lv[i] * 0.85;
      const r = tin ? 0.35 : 0.4;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const pts = tin
        ? [[a[0], a[1], TAIL + 0.4], [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], TAIL + 0.4]]
        : [[a[0], a[1], TAIL + 0.3], [a[0], a[1], z + 0.6], ...[0.15, 0.5, 0.85].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]), [b[0], b[1], z + 0.6], [b[0], b[1], TAIL + 0.3]];
      const m = tin ? group(rod(pts[0], pts[1], r, C.tin, 8), rod(pts[1], pts[2], r, C.tin, 8), rod(pts[2], pts[3], r, C.tin, 8)) : wire(pts, r, C[col], Math.max(24, Math.round(L)));
      (tin ? g4 : g3).add(m);
    });
    add("P28-3", G[7][0], { ex: [0, 0, -30], stage: 0, step: 3 });
    // Kalaylı köprüler (dış kablo delikleri ve kondansatör bacakları → TB6612 pinleri) 7.4'te yapılır.
    add("LEHIM-4", G[7][1], { ex: [0, 0, -30], stage: 0, step: 4 });
    add("P28-3", G[8][0], { ex: [0, 0, -30], stage: 0, step: 3, st: 8 });
    add("LEHIM-3", G[8][1], { ex: [0, 0, -30], stage: 0, step: 3, st: 8 });
    add("P28-3", G[9][0], { ex: [0, 0, -30], stage: 0, step: 3, st: 9 });
    add("LEHIM-3", G[9][1], { ex: [0, 0, -30], stage: 0, step: 3, st: 9 });
    add("P28-3", G[10][0], { ex: [0, 0, -30], stage: 0, step: 3, st: 10 });
    add("LEHIM-3", G[10][1], { ex: [0, 0, -30], stage: 0, step: 3, st: 10 });
    add("P28-3", G[11][0], { ex: [0, 0, -30], stage: 0, step: 3, st: 11 });
    add("LEHIM-3", G[11][1], { ex: [0, 0, -30], stage: 0, step: 3, st: 11 });
  }
  // ---------- AŞAMA 8: 10 kΩ çekme dirençleri (P22) ----------
  {
    const g = group();
    for (const r of RES) {
      const yc = (r.top[1] + r.bot[1]) / 2, zc = BT + 1.6;
      g.add(cylAlong([r.x, yc, zc], [0, 1, 0], 1.15, 6.3, mat(0xd9c39a, { rough: 0.6 }), 16));
      [[0xa0522d, -2], [0x111111, -0.9], [0xe07a20, 0.2], [0xc9a24a, 2]].forEach(([c, d]) => g.add(cylAlong([r.x, yc + d, zc], [0, 1, 0], 1.2, 0.5, mat(c, { rough: 0.5 }), 16)));
      for (const end of [r.top, r.bot]) {
        const sgn = Math.sign(end[1] - yc);
        g.add(rod([r.x, yc + sgn * 3.1, zc], [r.x, end[1], zc], 0.3, M.steel, 6));
        g.add(rod([r.x, end[1], zc], [r.x, end[1], TAIL], 0.3, M.steel, 6));
      }
    }
    add("P22", g, { ex: [0, 0, 26], stage: 1, step: 2, st: 8 });
  }

  // ---------- AŞAMA 11: bölücü dirençleri ve 100 nF ----------
  if (STG >= 11) {
    // Yatık direnç: iki delik arasında x yönünde. Renk halkaları değeri gösterir.
    const resX = (x0, x1, y, bands) => {
      const g = group(), xc = (x0 + x1) / 2, zc = BT + 1.6;
      g.add(cylAlong([xc, y, zc], [1, 0, 0], 1.15, 6.3, mat(0xd9c39a, { rough: 0.6 }), 16));
      bands.forEach((c, i) => g.add(cylAlong([xc - 2 + i * 1.1 + (i === 3 ? 0.9 : 0), y, zc], [1, 0, 0], 1.2, 0.5, mat(c, { rough: 0.5 }), 16)));
      for (const end of [x0, x1]) {
        const sg = Math.sign(end - xc);
        g.add(rod([xc + sg * 3.1, y, zc], [end, y, zc], 0.3, M.steel, 6), rod([end, y, zc], [end, y, TAIL], 0.3, M.steel, 6));
      }
      return g;
    };
    const BR = 0xa0522d, BK = 0x111111, YE = 0xe8c020, OR = 0xe07a20, GO = 0xc9a24a;
    add("P22-11", group(resX(DV.g, DV.m1, DV.y, [OR, OR, OR, GO]), resX(DV.m2, DV.v, DV.y, [BR, BK, YE, GO]),
      label("33k", [(DV.g + DV.m1) / 2, DV.y - 2.6, BT + 0.01], 6, 2, { color: "#3a3a3a", size: 0.8 }),
      label("100k", [(DV.m2 + DV.v) / 2, DV.y - 2.6, BT + 0.01], 7, 2, { color: "#3a3a3a", size: 0.8 })), { ex: [0, 0, 26], stage: 1, step: 1, st: 11 });
    const cx = (DV.cg + DV.cm) / 2;
    add("P23-11", group(boxC(cx, DV.cy, BT + 3, 4, 2, 3, C.ceramic, 0.8), ...[DV.cg, DV.cm].map((x) => group(rod([cx + Math.sign(x - cx) * 1.2, DV.cy, BT + 3.2], [x, DV.cy, BT + 1.2], 0.25, M.steel, 6), rod([x, DV.cy, BT + 1.2], [x, DV.cy, TAIL], 0.25, M.steel, 6)))), { ex: [0, 0, 22], stage: 1, step: 2, st: 11 });
  }

  // ---------- AŞAMA 9: sensör tutucu, üç VL53L0X, engel kartonu ----------
  const chips = [], cones = [];
  let engel = null;
  if (STG >= 9) {
    add("TUTUCU", group(box(TUT.x, TUT.y, 0, TUT.w, TUT.d, TUT.h, C.card, 0.8)), { ex: [0, -25, 0], stage: 4, step: 1, st: 9 });
    const sg = group();
    SENS.forEach((s, k) => {
      const y0 = TUT.y - SPCB.t;
      sg.add(box(s.x - SPCB.w / 2, y0, SPCB.z0, SPCB.w, SPCB.t, SPCB.h, C.sensPcb, 0.3));
      // Sensör yongası: siyah gövde ve iki küçük pencere (gönderici, alıcı).
      const zc = SPCB.z0 + 4.6;
      const chip = box(s.x - 2.2, y0 - 1, zc - 1.2, 4.4, 1, 2.4, mat(0x15161a, { rough: 0.35, emissive: 0x000000 }));
      sg.add(chip, ...[-1, 1].map((d) => cylAlong([s.x + d * 1.1, y0 - 1.05, zc], [0, 1, 0], 0.45, 0.1, mat(0x3a3f4a, { rough: 0.1 }), 12)));
      chips.push(chip);
      // Regülatör ve küçük parçalar.
      sg.add(box(s.x + 5, y0 - 1.1, SPCB.z0 + 1.2, 3, 1.1, 1.6, M.chip), box(s.x - 9, y0 - 0.6, SPCB.z0 + 1.5, 2, 0.6, 1.2, mat(0xc9a86a, { rough: 0.5 })), box(s.x - 6.5, y0 - 0.6, SPCB.z0 + 1.5, 2, 0.6, 1.2, mat(0xc9a86a, { rough: 0.5 })));
      sg.add(label(s.id.toUpperCase(), [s.x, y0 - 0.02, SPCB.z0 + 0.15], 10, 1.4, { color: "#ffffff", size: 0.8, normal: [0, -1, 0] }));
      // Altı delik (GPIO1 boş), bakır halka.
      for (const pin of SPIN) { const h = sHole(k, pin); sg.add(cylAlong([h[0], y0 + SPCB.t / 2, h[2]], [0, 1, 0], 0.75, SPCB.t + 0.1, M.gold, 12)); }
    });
    add("P06", sg, { ex: [0, -25, 12], stage: 3, step: 1, st: 9 });
    // Ölçüm konileri (görünmez ışığı temsil eder). Parça değildir: seçilmez, denetime girmez.
    for (const s of SENS) {
      const g = new THREE.Group();
      const geo = new THREE.ConeGeometry(Math.tan((12.5 * Math.PI) / 180), 1, 32, 1, true);
      geo.translate(0, -0.5, 0);
      const cm = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
      g.add(cm);
      g.position.set(s.x + OX, TUT.y - SPCB.t - 1.1 + OY, SPCB.z0 + 4.6 + OZ);
      g.visible = false;
      api.root.add(g);
      cones.push(g);
    }
    engel = group(box(-20, -1, 0, 40, 2, 46, M.white, 0.5));
    engel.position.set(150, -55, 0);
    add("ENGEL", engel, { ex: [0, -20, 0], stage: 4, st: 9 });
  }

  // ---------- AŞAMA 10: uçurum sensörleri, tampon switch'leri ----------
  const tcLed = [], pots = [], levers = [];
  let kagit = null, kalem = null;
  if (STG >= 10) {
    add("STUT", group(box(STUT.x, STUT.y, 0, STUT.w, STUT.d, STUT.h, C.card, 0.8)), { ex: [-20, 0, 0], stage: 4, step: 1, st: 10 });
    add("BTUT", group(box(BTUT.x, BTUT.y, 0, BTUT.w, BTUT.d, BTUT.h, C.card, 0.8)), { ex: [0, -20, 0], stage: 4, step: 2, st: 10 });
    const tg = group();
    TCRT.forEach((m, k) => {
      const z1 = TC.z + TC.t;
      tg.add(box(m.x - TC.w / 2, TC.y0, TC.z, TC.w, TC.y1 - TC.y0, TC.t, M.pcbBlue, 0.3));
      // Göz: verici (koyu mavi) ve alıcı (siyah) yan yana, kartın altında, zemine bakar.
      tg.add(box(m.x - 5.1, TC.y0 + 0.6, TC.z - 6.2, 10.2, 5.6, 6.2, M.black, 0.4));
      tg.add(cylZ(m.x - 2.6, TC.y0 + 3.4, TC.z - 6.4, 1.6, 0.25, mat(0x2a3f8f, { rough: 0.2 }), 16), cylZ(m.x + 2.6, TC.y0 + 3.4, TC.z - 6.4, 1.6, 0.25, mat(0x111111, { rough: 0.2 }), 16));
      // Potansiyometre (mavi kutu, pirinç vida), LM393 yongası, iki LED.
      const pot = group(box(m.x - 3.25, TC.y0 + 14, z1, 6.5, 6.5, 4.5, mat(0x2a63c9, { rough: 0.5 }), 0.4));
      const screw = new THREE.Group();
      screw.add(cylZ(0, 0, 0, 1.8, 0.6, M.brass, 20), boxC(0, 0, 0.55, 3, 0.5, 0.3, M.black), boxC(0, 0, 0.55, 0.5, 3, 0.3, M.black));
      screw.position.set(m.x, TC.y0 + 17.25, z1 + 4.5);
      pot.add(screw);
      pots.push(screw);
      tg.add(pot, box(m.x - 2.5, TC.y0 + 22, z1, 5, 4, 1.5, M.chip));
      tg.add(boxC(m.x + 4.5, TC.y0 + 10, z1, 1.6, 1, 0.7, mat(0xd02020, { rough: 0.4, emissive: 0x400000 })));
      const led = boxC(m.x - 4.5, TC.y0 + 10, z1, 1.6, 1, 0.7, mat(0x20b040, { rough: 0.4, emissive: 0x000000 }));
      tg.add(led);
      tcLed.push(led);
      tg.add(headerRow(tPin(k, 0)[0], TC.pinY, z1, 3, { pin: 8, down: -1.6, body: 2.5 }));
      tg.add(label(m.id.toUpperCase(), [m.x, TC.y0 + 6.5, z1 + 0.01], 10, 3, { color: "#ffffff", size: 0.7 }));
    });
    add("P07", tg, { ex: [0, 0, 22], stage: 3, step: 1, st: 10 });
    const sg = group();
    SW.forEach((w, k) => {
      sg.add(box(w.x, SWB.y0, SWB.z0, SWB.len, SWB.y1 - SWB.y0, SWB.h, mat(0x22252a, { rough: 0.5 }), 0.4));
      sg.add(label(["C", "NO", "NC"].join("  "), [w.x + 10, (SWB.y0 + SWB.y1) / 2 + 2.5, SWB.z0 + SWB.h + 0.01], 14, 3, { color: "#d8d8d8", size: 0.6 }));
      for (let i = 0; i < 3; i++) { const [px, py] = sPin(k, i); sg.add(box(px - 1.5, py, SWB.z0 + 1.7, 3, 3.5, 3, M.steel)); }
      // Kol: sağ uçta menteşe, sol uca doğru gövdeden 3 mm uzaklaşır. Basınca gövdeye yaklaşır.
      const lv = new THREE.Group();
      lv.add(box(-20, -0.15, -2, 20, 0.3, 4, M.steel), cylZ(-20, -1.6, -2, 1.6, 4, M.white, 16));
      lv.position.set(w.x + SWB.len - 1, SWB.y0 - 0.4, SWB.z0 + SWB.h / 2);
      lv.rotation.z = -0.15;
      sg.add(lv);
      levers.push(lv);
    });
    add("P08", sg, { ex: [0, 0, 22], stage: 3, step: 2, st: 10 });
    kagit = group(box(-15, -10, 0, 30, 20, 0.3, M.black));
    kagit.position.set(TCRT[0].x, TC.y0 - 20, -OZ);
    kagit.visible = false;
    add("KAGIT", kagit, { ex: [0, -20, 0], stage: 4, st: 10 });
    kalem = group(cylAlong([0, -15, 0], [0, 1, 0], 3.5, 30, mat(0xe8b923, { rough: 0.6 }), 6), rod([0, 0, 0], [0, 5, 0], 3.5, mat(0xe9cfa0, { rough: 0.7 }), 16, 0.6));
    kalem.position.set(SW[0].x + 1, SWB.y0 - 14, 3.5); // dururken altlıkta yatar
    kalem.visible = false;
    add("KALEM", kalem, { ex: [0, -20, 0], stage: 4, st: 10 });
  }

  // ---------- Test standı, motorlar, tekerlekler ----------
  add("STAND", box(ST.x, ST.y, 0, ST.w, ST.d, ST.h, C.stand, 1.5), { ex: [0, 0, 0], stage: 4 });
  add("OK", group(
    box(ST.x + 6, ST.y + ST.d / 2 - 1.5, ST.h, 22, 3, 0.4, M.white),
    ...[1, -1].map((s) => rod([ST.x + 28, ST.y + ST.d / 2, ST.h + 0.2], [ST.x + 22, ST.y + ST.d / 2 + s * 6, ST.h + 0.2], 1.2, M.white, 8)),
    label("ÖN", [ST.x + 14, ST.y + ST.d / 2 + 5.5, ST.h + 0.45], 8, 4, { color: "#ffffff", size: 0.8 }),
  ), { ex: [0, 0, 6], stage: 4 });
  const wheels = {};
  for (const k of ["L", "R"]) {
    const s = MOT[k].s;
    const y = (d) => motorY(k, d);
    // Motor: enkoder mıknatısı, enkoder kartı, motor gövdesi, dişli kutusu, mil.
    const m = group(
      cylAlong([MX, y(1.2), MZ], [0, 1, 0], 3.4, 2.4, M.black, 20),
      cylAlong([MX, y(3.1), MZ], [0, 1, 0], 6.8, 1.4, M.pcbGreen, 24),
      cylAlong([MX, y(11.3), MZ], [0, 1, 0], 6, 15, M.metal, 32),
      box(MX - 6, Math.min(y(18.8), y(27.8)), ST.h, 12, 9, 12, C.gear, 0.8),
      cylAlong([MX, y(30.8), MZ], [0, 1, 0], 1.5, 6, M.steel, 12),
      // Motor uçları (M1, M2) enkoder kartının üstünde.
      ...[-2.5, 2.5].map((dx) => boxC(MX + dx, y(3.1), MZ + 6.6, 1, 0.6, 1.6, M.gold)),
    );
    add("P03", m, { ex: [0, s * 30, 0], stage: 2, step: 1 });
    // 100 nF: iki motor ucu arasında, enkoder kartının üstünde yatık.
    add("P23", group(boxC(MX, y(3.1) - s * 2.2, MZ + 8.2, 4, 2, 3, C.ceramic, 0.8), ...[-2.5, 2.5].map((dx) => rod([MX + dx * 0.6, y(3.1) - s * 2.2, MZ + 8.4], [MX + dx, y(3.1), MZ + 7.9], 0.25, M.steel, 6))), { ex: [0, 0, 22], stage: 1, step: 1 });
    // Tekerlek: göbek, jant, lastik. Testte döner.
    const w = new THREE.Group();
    w.add(cylAlong([0, 0, 0], [0, 1, 0], WR, 10, C.wheel, 48));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const t = boxC(0, 0, 0, 1.2, 10.4, 1.1, M.rubber);
      t.position.set(Math.cos(a) * (WR - 0.2), 0, Math.sin(a) * (WR - 0.2));
      t.rotation.y = -a;
      w.add(t);
    }
    w.add(cylAlong([0, s * 0.3, 0], [0, 1, 0], 15, 10.6, C.rim, 40));
    w.add(cylAlong([0, s * 0.8, 0], [0, 1, 0], 7, 11.4, M.plastic(0xcfccc4), 28));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      w.add(rod([Math.cos(a) * 7, s * 5.6, Math.sin(a) * 7], [Math.cos(a) * 14.5, s * 5.6, Math.sin(a) * 14.5], 1.4, M.plastic(0xbdb9b0), 8));
    }
    w.add(box(-3, s > 0 ? 5.6 : -6.6, -0.8, 6, 1, 1.6, M.white)); // dönüşü görmek için beyaz işaret
    w.position.set(MX, WHEEL_Y[k], MZ);
    add("P04", group(w), { ex: [0, s * 30, 0], stage: 3, step: 1 });
    wheels[k] = w;
    // Kâğıt bant: motor gövdesinin üstünden standa.
    add("BANT", group(
      box(MX - 8, y(8) - (s > 0 ? 0 : 9), ST.h, 1, 9, 6.1, C.tape),
      box(MX + 7, y(8) - (s > 0 ? 0 : 9), ST.h, 1, 9, 6.1, C.tape),
      box(MX - 8, y(8) - (s > 0 ? 0 : 9), MZ + 6.05, 16, 9, 0.5, C.tape),
    ), { ex: [0, 0, 16], stage: 4, step: 1 });
  }

  // ---------- Güç kartı (AŞAMA 6, basit blok) ----------
  add("GUC", group(
    box(PWR.x, PWR.y, 0, PWR.w, PWR.d, 2, C.pwr, 1),
    box(PWR.x + 2, PWR.y + 2, 2, PWR.w - 4, PWR.d - 4, PWR.h - 2, M.matte(0x8c7a5a), 1),
    label("GÜÇ KARTI · AŞAMA 6", [PWR.x + PWR.w / 2, PWR.y + PWR.d / 2, PWR.h + 0.02], 40, 6, { color: "#f4efe4", size: 0.55 }),
    label("VBAT", [PWR.x + PWR.w - 7, PWR.y + PWR.d - 8, PWR.h + 0.02], 10, 3.5, { color: "#ffb0b0", size: 0.7 }),
    label("5V", [PWR.x + PWR.w - 7, PWR.y + 10, PWR.h + 0.02], 8, 3.5, { color: "#b0ffc0", size: 0.7 }),
  ), { ex: [0, 0, 0], stage: 3 });

  // ---------- Dış kablolar: fizik kabloları ----------
  const cols = [
    { type: "floor", z: 0 },
    boxCol(BRD.x, BRD.y, BZ, BRD.w, BRD.d, BT - BZ),
    boxCol(X0 - 2, A_Y - 2, BT, 50, 28, SOCK_H + 4.6),
    boxCol(TB_X - 1.6, TB_C - 1.4, BT, 21, 20, 10.6),
    { type: "cylZ", c: [CAP.x, CAP.y], r: CAP.r, z0: BT, z1: BT + CAP.h + 0.8 },
    boxCol(ST.x, ST.y, 0, ST.w, ST.d, ST.h),
    boxCol(MX - 7, motorY("L", 2.4), ST.h, 14, 140 - motorY("L", 2.4), 13.5),
    boxCol(MX - 7, 90, ST.h, 14, motorY("R", 2.4) - 90, 13.5),
    boxCol(MX - WR, WHEEL_Y.L - 6, MZ - WR, 2 * WR, 12, 2 * WR),
    boxCol(MX - WR, WHEEL_Y.R - 6, MZ - WR, 2 * WR, 12, 2 * WR),
    boxCol(PWR.x, PWR.y, 0, PWR.w, PWR.d, PWR.h),
    ...HDR5.map(([x, y]) => boxCol(x - 1.3, y - 1.3, BT + 2.5, 2.6, 2.6, 14)),
    ...(STG >= 10 ? [boxCol(STUT.x, STUT.y, 0, STUT.w, STUT.d, STUT.h), boxCol(BTUT.x, BTUT.y, 0, BTUT.w, BTUT.d, BTUT.h), ...TCRT.map((m) => boxCol(m.x - TC.w / 2, TC.y0, 0, TC.w, TC.y1 - TC.y0, TC.z + TC.t + 7)), ...SW.map((w) => boxCol(w.x - 22, SWB.y0 - 4, SWB.z0, SWB.len + 22, SWB.y1 - SWB.y0 + 4, SWB.h))] : []),
    ...(STG >= 9 ? [boxCol(TUT.x, TUT.y, 0, TUT.w, TUT.d, TUT.h), ...SENS.map((s) => boxCol(s.x - SPCB.w / 2, TUT.y - SPCB.t - 1.2, SPCB.z0, SPCB.w, SPCB.t + 1.2, SPCB.h))] : []),
    ...[[3.5, 3.5], [88.5, 3.5], [3.5, 66.5], [88.5, 66.5]].map(([x, y]) => ({ type: "cylZ", c: [x, y], r: 2.6, z0: 0, z1: BT + 1 })),
  ];
  const top = (xy, z) => [xy[0], xy[1], z];
  const motorTerm = (k, dx) => [MX + dx, motorY(k, 3.1), MZ + 8.2];
  // Kablo yolu: uçtan çıkış yönü yola doğru eğik ve yukarı (lehim deliği kabloyu dik tutmaz, eğik tutar).
  const motorDown = (k, dx, xs, ys) => [[MX + dx - 3, motorY(k, 3.1), MZ + 10.5], [MX - 9, motorY(k, 3.1) - 1, MZ + 4], [ST.x - 1.5 - xs, motorY(k, 3.1) - 3, ST.h - 2], [ST.x - 3 - xs, motorY(k, 3.1) - 8, 6], [ST.x - 10 - xs, motorY(k, 3.1) - 20, 1], [ys[0], 90 + xs, 1], [ys[1], HOLE_Y + 9 + xs * 0.3, 6]];
  const WIRES = [
    // 7.1 · Motor kabloları: motor ucundan standın yanından masaya, oradan kartın arkasındaki deliklere.
    { step: 1, cls: "red", r: 0.6, a: motorTerm("L", -2.5), b: top([TB("AO1")[0], HOLE_Y], BT + 0.2), via: motorDown("L", -2.5, 0, [88, TB("AO1")[0] + 1]) },
    { step: 1, cls: "black", r: 0.6, a: motorTerm("L", 2.5), b: top([TB("AO2")[0], HOLE_Y], BT + 0.2), via: motorDown("L", 2.5, 1.6, [90, TB("AO2")[0] + 1]) },
    { step: 1, cls: "black", r: 0.6, a: motorTerm("R", 2.5), b: top([TB("BO2")[0], HOLE_Y], BT + 0.2), via: motorDown("R", 2.5, 3.2, [92, TB("BO2")[0] + 1]) },
    { step: 1, cls: "red", r: 0.6, a: motorTerm("R", -2.5), b: top([TB("BO1")[0], HOLE_Y], BT + 0.2), via: motorDown("R", -2.5, 4.8, [94, TB("BO1")[0] + 1]) },
    // 7.4 · Güç: VBAT ve GND güç kartından TB6612 arkasındaki deliklere. Buck 5 V Dupont fişleri 5V header'ına.
    { step: 4, cls: "red", r: 0.9, a: [PWR.x + PWR.w - 3, PWR.y + PWR.d - 4, PWR.h], b: top([TB("VM")[0], HOLE_Y], BT + 0.2), via: [[-12, 66, 15], [-4, 76, 5], [20, 82, 2], [50, 80, 4], [TB("VM")[0] - 1, HOLE_Y + 7, BT + 4]] },
    { step: 4, cls: "black", r: 0.9, a: [PWR.x + PWR.w - 3, PWR.y + PWR.d - 10, PWR.h], b: top([TB("GND")[0], HOLE_Y], BT + 0.2), via: [[-11, 60, 15], [-2, 80, 5], [24, 86, 2], [56, 84, 4], [TB("GND")[0] - 1, HOLE_Y + 7.5, BT + 4]] },
    { step: 4, cls: "red", r: 0.55, k: 1.07, a: [PWR.x + PWR.w - 3, PWR.y + 12, PWR.h], b: top(HDR5[0], BT + 17.2), via: [[-10, 19, 18], [-4, 20, 23], [1.5, 18.5, 27], [4.2, 15.5, 29]] },
    { step: 4, cls: "black", r: 0.55, a: [PWR.x + PWR.w - 3, PWR.y + 7, PWR.h], b: top(HDR5[1], BT + 17.2), via: [[-10, 6, 18], [0, 3, 24], [6.4, 7.5, 27]] },
  ];
  // AŞAMA 8 · Enkoder kabloları: enkoder kartının dış yüzünden motorların arasındaki boşluğa, standın arkasından masaya, kartın sağ kenarına.
  if (STG >= 8) {
    const encPad = (k, a) => { const r = 5, t = (a * Math.PI) / 180; return [MX + r * Math.cos(t), motorY(k, 2.2), MZ + r * Math.sin(t)]; };
    const ord = { V: 0, G: 1, A: 2 };
    for (const k of ["L", "R"]) for (const [sig, cls, ang] of [["V", "orange", 25], ["G", "black", 0], ["A", "white", -25]]) {
      const o = (k === "L" ? 0 : 3) + ord[sig];
      const gy = k === "L" ? 117.5 : 112.5;
      const h = EH[k][sig];
      WIRES.push({ st: 8, step: 1, cls, r: 0.5, a: encPad(k, ang), b: top(h, BT + 0.2), via: [[MX + 7, gy + (k === "L" ? 1 : -1) * ord[sig] * 0.9, MZ + 1 - ord[sig]], [ST.x + ST.w + 3 + o * 1.3, gy - 4, 22], [ST.x + ST.w + 5 + o * 1.3, gy - 14, 1], [ST.x + ST.w + 5 + o * 1.3, 60, 1], [118, h[1] + 3, 1], [97, h[1], 1.5], [94, h[1], 12], [91.5, h[1], 15]] });
    }
  }
  // AŞAMA 9 · Sensör kabloları: modülün arka yüzünden tutucunun üstüne, boşlukta masaya sarkar, kartın ön kenarındaki deliklere girer.
  if (STG >= 9) {
    const cls = { V: "orange", G: "black", X: "gray", D: "purple", C: "cyan" };
    SENS.forEach((s, k) => SPIN.filter((p) => SPIN_SIG[p]).forEach((pin, j) => {
      const sig = SPIN_SIG[pin];
      const a = sHole(k, pin);
      a[1] = TUT.y + 0.4;
      const hx = SCOL[k], hy = SROW[sig];
      const mx = (a[0] + hx) / 2;
      WIRES.push({ st: 9, step: 2, sk: k, cls: cls[sig], r: 0.5, k: 1.04, a, b: [hx, hy, BT + 0.2], via: [[a[0], -35, 18], [a[0] * 0.7 + hx * 0.3, -29, 17], [mx, -18, 4 + j * 1.1], [hx + (j - 2) * 1.2, -5, 5 + j * 1.1], [hx + (j - 2) * 0.6, -1, BT + 3 + j], [hx, hy - 1.5, BT + 6]] });
    }));
  }
  // AŞAMA 10 · Uçurum ve tampon kabloları: pin ucundan bloğun arkasına, masa üstünden kartın sol ön kenarına.
  if (STG >= 10) {
    const cls = { V: "orange", G: "black", S: "pink" };
    TCRT.forEach((m, k) => ["V", "G", "S"].forEach((sig, i) => {
      const [px, py] = tPin(k, i);
      const a = [px, py, TC.z + TC.t + 8.4];
      const hx = KCOL[k], hy = KROW[sig];
      WIRES.push({ st: 10, step: 1, sk: "c" + k, cls: cls[sig], r: 0.5, k: 1.04, a, b: [hx, hy, BT + 0.2], via: [[px, py + 4, 20], [px + 4, STUT.y + STUT.d + 6, 3 + i], [-12, -14 + k * 4 + i * 1.3, 1 + i], [hx - 6 + i, -6, 3 + i], [hx + (i - 1) * 0.6, -1, BT + 3 + i], [hx, hy - 1.5, BT + 6]] });
    }));
    SW.forEach((w, k) => [["G", "black", 0], ["S", "brown", 1]].forEach(([sig, cl, i]) => {
      const [px, py] = sPin(k, i);
      const a = [px, py + 3.2, SWB.z0 + 3.2];
      const hx = KCOL[2 + k], hy = KROW[sig];
      WIRES.push({ st: 10, step: 2, sk: "b" + k, cls: cl, r: 0.5, k: 1.04, a, b: [hx, hy, BT + 0.2], via: [[px, py + 8, SWB.z0 + 3], [px + 4, BTUT.y + BTUT.d + 5, 2], [hx - 4 + i, -8, 2 + i], [hx + (i - 0.5) * 0.6, -1, BT + 3 + i], [hx, hy - 1.5, BT + 6]] });
    }));
  }
  // Elle döşenen kablo köşe yapmaz: yol Chaikin yöntemiyle yumuşatılır (uçlar sabit).
  const smooth = (route, k = 3) => {
    let pts = route.map((p) => new THREE.Vector3(...p));
    for (let it = 0; it < k; it++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (i > 0) out.push(a.clone().lerp(b, 0.25));
        if (i < pts.length - 2) out.push(a.clone().lerp(b, 0.75));
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return pts;
  };
  const ropes = WIRES.map((w, i) => {
    const pts = smooth([w.a, ...w.via, w.b]);
    w.via = pts.slice(1, -1).map((v) => v.toArray());
    let L = 0;
    for (let k = 1; k < pts.length; k++) L += pts[k].distanceTo(pts[k - 1]);
    const tilt = (end, next) => { const d = new THREE.Vector3(...next).sub(new THREE.Vector3(...end)); d.z = 0; d.normalize().multiplyScalar(0.7); d.z = 0.71; return d.normalize().toArray(); };
    const r = new Rope({ a: w.a, b: w.b, aDir: tilt(w.a, w.via[0]), bDir: tilt(w.b, w.via[w.via.length - 1]), via: w.via, length: L * (w.k ?? 1.025) + 0.5, radius: w.r, n: Math.max(20, Math.min(90, Math.round(L / 1.6))), colliders: cols, material: C[w.cls], friction: 0.8, stiffness: 0.6 });
    r.name = `kablo ${w.step}.${i}`;
    r.wstep = w.step;
    r.wst = w.st || 7;
    r.sk = w.sk;
    return r;
  });
  // Sadece yan yana giden kablolar birbirine çarpar (hesap süresi kısa kalır): motor, güç ve enkoder demetleri.
  const bundle = (r) => (r.wst === 10 ? "k10" : r.wst === 9 ? "tof" + r.sk : r.wst === 8 ? "enc" : r.wstep === 1 ? "mot" : "pwr");
  for (const b of ["mot", "pwr", "enc", "tof0", "tof1", "tof2", "k10"]) linkRopes(...ropes.filter((r) => bundle(r) === b));
  // Benzetim süresi sayfa açılış süresini belirler: yol (via) şekli zaten verir, kısa benzetim yeterlidir.
  if (api.restoreWires) api.restoreWires(ropes);
  else {
    for (let t = 0; t < 0.7; t += 1 / 240) for (const r of ropes) r.step(1 / 240, 16);
    for (let k = 0; k < 110; k++) for (const r of ropes) r.relax(1);
    // Bükülmesi sınıra yakın kablolar ek dinlendirme alır (sadece onlar: açılış hızlı kalır).
    for (let pass = 0; pass < 3; pass++) {
      const hard = ropes.filter((r) => r.stats().maxBend > 32 || r.stats().stretch > 1.02);
      if (!hard.length) break;
      for (let k = 0; k < 80; k++) for (const r of hard) r.relax(1);
    }
  }
  for (const r of ropes) r.update();
  add("P28-1", group(...ropes.filter((r) => r.wst === 7 && r.wstep === 1).map((r) => r.mesh)), { ex: [0, 0, 60], stage: 0, step: 1 });
  add("P28-1", group(...ropes.filter((r) => r.wst === 8 && r.wstep === 1).map((r) => r.mesh)), { ex: [0, 0, 60], stage: 0, step: 1, st: 8 });
  add("P28-2", group(...ropes.filter((r) => r.wst === 9).map((r) => r.mesh)), { ex: [0, -10, 50], stage: 0, step: 2, st: 9 });
  add("P28-1", group(...ropes.filter((r) => r.wst === 10 && r.wstep === 1).map((r) => r.mesh)), { ex: [0, 0, 50], stage: 0, step: 1, st: 10 });
  add("P28-2", group(...ropes.filter((r) => r.wst === 10 && r.wstep === 2).map((r) => r.mesh)), { ex: [0, 0, 50], stage: 0, step: 2, st: 10 });
  // Dupont fişleri buck kablolarının ucunda (5V header'ının üstünde).
  add("P28-4", group(...ropes.filter((r) => r.wst === 7 && r.wstep === 4).map((r) => r.mesh), ...HDR5.map(([x, y]) => boxC(x, y, BT + 2.6, 2.5, 2.5, 14, C.dupont, 0.3))), { ex: [0, 0, 60], stage: 0, step: 4 });

  // ---------- Lehim noktaları ve rozetler ----------
  const J = { 1: [], 2: [], 3: [] };
  for (const k of ["L", "R"]) for (const dx of [-2.5, 2.5]) J[1].push([MX + dx, motorY(k, 3.1), MZ + 7.6]);
  for (let i = 0; i < 19; i++) for (const y of [A_Y, B_Y]) J[2].push([X0 + i * P, y, BZ - 1.1]);
  for (let i = 0; i < 8; i++) for (const y of [TB_C, TB_P]) J[2].push([TB_X + i * P, y, BZ - 1.1]);
  for (const [x, y] of HDR5) J[2].push([x, y, BZ - 1.1]);
  const solder = (pts, rr = 0.95, h = 1.1) => group(...pts.map(([x, y, z]) => cylZ(x, y, z, rr, h, M.solder, 12, 0.45)));
  const badge = (x, y, z, n, st = 7) => !cur(st) ? null : group(cylZ(x, y, z, 2.6, 0.4, C.badge, 24), label(String(n), [x, y, z + 0.42], 4, 4, { color: "#ffffff", size: 0.85 }));
  add("LEHIM-1", group(solder(J[1], 0.8, 1), badge(MX + 12, motorY("L", 6), ST.h + 0.1, 1), badge(MX + 12, motorY("R", 6), ST.h + 0.1, 1)), { ex: [0, 0, 40], stage: 0, step: 1 });
  add("LEHIM-2", group(solder(J[2]), badge(BRD.x + 30, BRD.y + 8, BT + 0.05, 2)), { ex: [0, 0, -20], stage: 0, step: 2 });
  add("LEHIM-3", group(badge(BRD.x + 60, BRD.y + 32, BT + 0.05, 3)), { ex: [0, 0, 20], stage: 0, step: 3 });
  add("LEHIM-4", group(solder([...["VM", "GND", "AO1", "AO2", "BO2", "BO1"].map((p) => [TB(p)[0], HOLE_Y, BT - 0.2])], 0.95, 1.2), badge(BRD.x + 86, BRD.y + 56, BT + 0.05, 4)), { ex: [0, 0, 20], stage: 0, step: 4 });

  if (STG >= 8) {
    const encJ = [];
    for (const k of ["L", "R"]) for (const a of [25, 0, -25]) { const t = (a * Math.PI) / 180; encJ.push(cylAlong([MX + 5 * Math.cos(t), motorY(k, 2.25), MZ + 5 * Math.sin(t)], [0, 1, 0], 0.8, 0.5, M.solder, 12)); }
    add("LEHIM-1", group(...encJ, badge(ST.x + ST.w - 4, ST.y + 4, ST.h + 0.1, 1, 8)), { ex: [0, 0, 40], stage: 0, step: 1, st: 8 });
    add("LEHIM-2", group(solder(RES.flatMap((r) => [[r.top[0], r.top[1], BZ - 1.1], [r.bot[0], r.bot[1], BZ - 1.1]])), badge(30, 10, BT + 0.05, 2, 8)), { ex: [0, 0, -20], stage: 0, step: 2, st: 8 });
    add("LEHIM-3", group(solder(Object.values(EH).flatMap((e) => Object.values(e)).map(([x, y]) => [x, y, BT - 0.2]), 0.95, 1.2), badge(82, 15, BT + 0.05, 3, 8)), { ex: [0, 0, 20], stage: 0, step: 3, st: 8 });
  }

  if (STG >= 9) {
    const sj = SENS.flatMap((s, k) => SPIN.filter((p) => SPIN_SIG[p]).map((pin) => { const h = sHole(k, pin); return cylAlong([h[0], TUT.y + 0.25, h[2]], [0, 1, 0], 0.85, 0.5, M.solder, 12); }));
    add("LEHIM-2", group(...sj, badge(TUT.x + TUT.w - 6, TUT.y + 6, TUT.h + 0.05, 2, 9)), { ex: [0, -10, 40], stage: 0, step: 2, st: 9 });
    add("LEHIM-3", group(solder(SCOL.flatMap((x) => SIG.map((sg) => [x, SROW[sg], BT - 0.2])), 0.95, 1.2), solder(SCOL.flatMap((x) => SIG.map((sg) => [x, SROW[sg], BZ - 1.1]))), badge(84, 8, BT + 0.05, 3, 9)), { ex: [0, 0, 20], stage: 0, step: 3, st: 9 });
  }

  if (STG >= 10) {
    add("LEHIM-1", group(solder(TCRT.flatMap((m, k) => [0, 1, 2].map((i) => [...tPin(k, i), TC.z + TC.t + 7.6])), 0.75, 1.1), badge(STUT.x + 5, STUT.y + STUT.d - 5, STUT.h + 0.05, 1, 10)), { ex: [0, 0, 40], stage: 0, step: 1, st: 10 });
    add("LEHIM-2", group(...SW.flatMap((w, k) => [0, 1].map((i) => { const [px, py] = sPin(k, i); return box(px - 1.7, py + 2.2, SWB.z0 + 1.5, 3.4, 1.6, 3.4, M.solder, 0.6); })), badge(BTUT.x + BTUT.w - 5, BTUT.y + BTUT.d - 4, BTUT.h + 0.05, 2, 10)), { ex: [0, 0, 40], stage: 0, step: 2, st: 10 });
    add("LEHIM-3", group(solder(KCOL.flatMap((x, c) => ["V", "G", "S"].filter((r) => c < 2 || r !== "V").map((r) => [x, KROW[r], BT - 0.2])), 0.95, 1.2), solder(KCOL.flatMap((x, c) => ["V", "G", "S"].filter((r) => c < 2 || r !== "V").map((r) => [x, KROW[r], BZ - 1.1]))), badge(14, 14, BT + 0.05, 3, 10)), { ex: [0, 0, 20], stage: 0, step: 3, st: 10 });
  }

  if (STG >= 11) {
    const dj = (pts) => solder(pts.map(([x, y]) => [x, y, BZ - 1.1]));
    add("LEHIM-1", group(dj([[DV.g, DV.y], [DV.m1, DV.y], [DV.m2, DV.y], [DV.v, DV.y]]), badge(DV.v + 1, DV.y + 6, BT + 0.05, 1, 11)), { ex: [0, 0, -20], stage: 0, step: 1, st: 11 });
    add("LEHIM-2", group(dj([[DV.cg, DV.cy], [DV.cm, DV.cy]]), badge(DV.g - 5, DV.cy + 3, BT + 0.05, 2, 11)), { ex: [0, 0, -20], stage: 0, step: 2, st: 11 });
    add("LEHIM-3", group(badge(DV.g - 5, DV.y - 4, BT + 0.05, 3, 11)), { ex: [0, 0, 20], stage: 0, step: 3, st: 11 });
  }

  // ---------- Adımlar ve test hareketi ----------
  const SEQ = [
    { t: "İleri", l: 1, r: 1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Geri", l: -1, r: -1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Sola dön", l: -1, r: 1 }, { t: "Dur", l: 0, r: 0 },
    { t: "Sağa dön", l: 1, r: -1 }, { t: "Dur", l: 0, r: 0 },
  ];
  let mode = steps.length - 1, modeT = 0, seqT = 0, spd = { l: 0, r: 0 };
  const cnt = { l: 0, r: 0 };
  const tofMm = [1200, 1200, 1200];
  let tofMsg = "";
  let safeMsg = "";
  let batMsg = "", batV = 12.3, batState = 0, batT = 0;
  function setMode(i) {
    mode = (i + steps.length) % steps.length;
    const n = steps[mode].n;
    for (const [s, objs] of Object.entries(byStep)) for (const o of objs) o.visible = Number(s) <= n;
    api.onMode?.({ id: `s${n}`, ...steps[mode] });
  }
  setMode(mode);
  const seqNow = () => SEQ[Math.floor(seqT / 1.5) % SEQ.length];
  return {
    MODES: steps,
    setMode,
    ropes,
    settle(i) { setMode(i); },
    status: (st) => {
      if (STG === 7 && steps[mode].n === 5 && st.run) return `7.5 Test · ${seqNow().t}`;
      if (STG === 11 && st.run && steps[mode].n >= 4) return `${steps[mode].name} · ${batMsg}`;
      if (STG === 10 && st.run && steps[mode].n >= 4) return `${steps[mode].name} · ${safeMsg}`;
      if (STG === 9 && st.run && steps[mode].n === 4) return `9.4 Adres verme · ${tofMsg}`;
      if (STG === 9 && st.run && steps[mode].n === 5) return `9.5 Test · ${SENS.map((s, k) => `${s.id} ${tofMm[k] >= 1200 ? "1200+" : Math.round(tofMm[k])} mm`).join(" | ")}${tofMm[1] < 150 ? " · ENGEL" : ""}`;
      if (STG === 8 && steps[mode].n >= 4 && st.run) return `${steps[mode].name} · sol ${Math.round(cnt.l)} darbe · sağ ${Math.round(cnt.r)} darbe`;
      return steps[mode].name + " · " + steps[mode].text;
    },
    tick(dt, st) {
      if (STG === 11) {
        if (!st.run) { led.material.emissive?.setHex(0); return; }
        modeT += dt;
        if (steps[mode].n < 4) { if (modeT > 4) { modeT = 0; setMode(mode + 1); } return; }
        if (steps[mode].n === 4) {
          // Ham ölçüm %1,2 düşük (örnek). a12.43 gönderilince kazanç hesaplanır.
          const raw = 12.28 + Math.sin(modeT * 3) * 0.01;
          batMsg = modeT < 3 ? `pil ${raw.toFixed(2)} V (ham ${raw.toFixed(2)} V) · multimetre 12,43 V` : `a12.43 → BATTERY_CAL_GAIN 1.0122f · pil 12,43 V`;
          if (modeT > 7) { modeT = 0; batV = 12.3; batState = 0; batT = 0; setMode(mode + 1); }
          return;
        }
        // 11.5: her 2,5 saniyede "-" (0,5 V düşüş). Eşik altında 3 saniye kalınca durum değişir.
        const target = 12.3 - 0.5 * Math.floor(modeT / 2.5);
        batV += (target - batV) * Math.min(1, dt * 3);
        const want = batV < 9.9 ? 2 : batV < 10.5 ? 1 : 0;
        if (want > batState) { batT += dt; if (batT >= 3) { batState = want; batT = 0; } } else batT = 0;
        const names = ["NORMAL", "DUSUK", "KESME"];
        batMsg = `pil ${batV.toFixed(2).replace(".", ",")} V · %${Math.max(0, Math.min(100, Math.round(((batV - 9.9) / 2.7) * 100)))} · ${names[batState]}`;
        const blink = batState === 0 ? false : batState === 1 ? Math.floor(modeT * 2) % 2 === 0 : Math.floor(modeT * 10) % 2 === 0;
        led.material.emissive?.setHex(blink ? 0x2060ff : 0);
        if (modeT > 18) { modeT = 0; batV = 12.3; batState = 0; setMode(0); }
        return;
      }
      if (STG === 10) {
        const t5 = st.run && steps[mode].n === 5;
        kagit.visible = kalem.visible = t5;
        if (!st.run) return;
        modeT += dt;
        if (steps[mode].n < 4) { if (modeT > 4) { modeT = 0; setMode(mode + 1); } return; }
        if (steps[mode].n === 4) {
          // Vida yavaş döner. Eşik geçilince yeşil LED yanar (zemin görülüyor).
          const a = Math.min(modeT / 5, 1);
          for (const p of pots) p.rotation.z = -a * Math.PI * 1.5;
          const on = a > 0.6;
          for (const l of tcLed) l.material.emissive?.setHex(on ? 0x20c040 : 0);
          safeMsg = on ? "yeşil LED yandı: zemin görülüyor · ucurum L:0 R:0" : "vidayı saat yönünde çevir · LED sönük";
          if (modeT > 7) { modeT = 0; setMode(mode + 1); }
          return;
        }
        // 10.5: kâğıt sol, sonra sağ gözün altına girer. Sonra kalem sol, sonra sağ switch'e basar.
        const ph = Math.floor(modeT / 2.5) % 6;
        const k = ph < 2 ? ph : ph < 4 ? ph - 2 : -1;
        const cliffOn = ph < 2, swOn = ph >= 2 && ph < 4;
        const u = (modeT % 2.5) / 2.5, slide = Math.sin(Math.min(u * 2, 1) * Math.PI / 2) * (u < 0.8 ? 1 : (1 - u) * 5);
        kagit.position.set(TCRT[Math.max(0, cliffOn ? k : 0)].x, TC.y0 - 20 + (cliffOn ? slide * 17 : 0), -OZ);
        kalem.position.set(SW[Math.max(0, swOn ? k : 0)].x + 1, SWB.y0 - 14 + (swOn ? slide * 7.5 : 0), swOn ? SWB.z0 + SWB.h / 2 : 3.5); // basarken elde
        kagit.visible = cliffOn;
        kalem.visible = swOn;
        const cl = [cliffOn && k === 0 && slide > 0.8, cliffOn && k === 1 && slide > 0.8];
        const bp = [swOn && k === 0 && slide > 0.8, swOn && k === 1 && slide > 0.8];
        tcLed.forEach((l, i) => l.material.emissive?.setHex(cl[i] ? 0 : 0x20c040));
        levers.forEach((l, i) => { l.rotation.z = (swOn && k === i) ? -0.15 * (1 - slide) : -0.15; });
        safeMsg = `${cl[0] ? "UCURUM sol" : cl[1] ? "UCURUM sag" : bp[0] ? "CARPMA sol" : bp[1] ? "CARPMA sag" : "zemin"} · ucurum L:${+cl[0]} R:${+cl[1]} | tampon L:${+bp[0]} R:${+bp[1]}`;
        led.material.emissive?.setHex(cl[0] || cl[1] || bp[0] || bp[1] ? 0x2060ff : 0);
        if (modeT > 15) { modeT = 0; setMode(0); }
        return;
      }
      if (STG === 9) {
        const show = st.run && steps[mode].n === 5;
        for (const c of cones) c.visible = show;
        if (!st.run) { for (const c of chips) c.material.emissive?.setHex(0); return; }
        modeT += dt;
        if (steps[mode].n < 4) { if (modeT > 4) { modeT = 0; setMode(mode + 1); } return; }
        if (steps[mode].n === 4) {
          // XSHUT sırası: hepsi kapalı → ön açılır, 0x30 → sol, 0x31 → sağ, 0x32 → tarama.
          const order = [1, 0, 2];
          const i = Math.min(3, Math.floor(modeT / 1.6));
          chips.forEach((c, k) => c.material.emissive?.setHex(order.indexOf(k) < i ? 0x203a20 : order.indexOf(k) === i ? 0x2f6f2f : 0));
          tofMsg = i < 3 ? `${SENS[order[i]].id} sensörü açılıyor → adres ${SENS[order[i]].addr}` : "I2C tarama: 0x30 0x31 0x32 (3 cihaz)";
          if (modeT > 8) { modeT = 0; setMode(mode + 1); }
          return;
        }
        // 9.5: engel kartonu sensörlerin önünde gezer. Uzaklık kartonun sensöre olan uzaklığıdır.
        const u = modeT / 12;
        const ex = 30 + 100 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2));
        const ey = TUT.y - SPCB.t - 25 - 70 * (0.5 + 0.5 * Math.sin(u * Math.PI * 4));
        engel.position.set(ex, ey, 0); // karton altlıkta kayar
        SENS.forEach((s, k) => {
          const d = Math.abs(ex - s.x) < 20 ? TUT.y - SPCB.t - 1.1 - (ey + 1) : 1200;
          tofMm[k] = d;
          const len = Math.min(d, 110);
          cones[k].scale.set(len, len, len);
          chips[k].material.emissive?.setHex(0x202020);
        });
        led.material.emissive?.setHex(tofMm[1] < 150 ? 0x2060ff : 0);
        if (modeT > 12) { modeT = 0; engel.position.set(150, -55, 0); setMode(0); }
        return;
      }
      if (!st.run) return;
      if (STG === 8) {
        // 8.4–8.5: iki tekerlek ileri döner, enkoder darbeleri sayılır (örnek: tur başı 700 darbe, DOĞRULANMADI).
        if (steps[mode].n < 4) { modeT += dt; if (modeT > 4) { modeT = 0; setMode(mode + 1); } return; }
        modeT += dt;
        const w = dt * 5;
        wheels.L.rotation.y += w;
        wheels.R.rotation.y += w * (steps[mode].n === 5 ? 1 : 0.97);
        cnt.l += (w / (2 * Math.PI)) * 700;
        cnt.r += ((w * (steps[mode].n === 5 ? 1 : 0.97)) / (2 * Math.PI)) * 700;
        led.material.emissive?.setHex(0x2060ff);
        if (modeT > 8) { modeT = 0; cnt.l = cnt.r = 0; setMode(mode + 1); }
        return;
      }
      if (steps[mode].n !== 5) {
        modeT += dt;
        if (modeT > 4) { modeT = 0; setMode(mode + 1); }
        return;
      }
      // 7.5: tekerlekler test sırasını oynar. Sol tekerlek ileri = üst yüzü ÖN'e (+x) gider.
      seqT += dt;
      const q = seqNow();
      spd.l += (q.l - spd.l) * Math.min(1, dt * 4);
      spd.r += (q.r - spd.r) * Math.min(1, dt * 4);
      wheels.L.rotation.y += spd.l * dt * 6;
      wheels.R.rotation.y += spd.r * dt * 6;
      led.material.emissive?.setHex(q.l || q.r ? 0x2060ff : 0x000000);
      if (seqT > SEQ.length * 1.5 * 2) { seqT = 0; setMode(0); }
    },
  };
}
