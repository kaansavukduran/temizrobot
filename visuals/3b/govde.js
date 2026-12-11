// Şekil 13.1 · Gövde parçaları, 3B. Birim: mm. x = robotun önü, y = sol, z = yukarı.
// Gövde parçalarının geometrisi OpenSCAD modelinden gelir (hardware/cad → govde-mesh.js). 3B görsel = baskı dosyası.
// Sahne: taban plakası dört destek bloğunun (kitap veya kutu) üstünde durur. Böylece hazne alttan takılır.
// Montaj sırası rehberdeki 13.1–13.6 adımlarıyla aynıdır.

import * as THREE from "three";
import { M, mat, box, cylZ, group } from "./kit.js";
import { govdeGeo } from "./govde-mesh.js";

export const LIFT = 55; // destek yüksekliği (mm): plaka 55 mm yukarıda
const G = "Gövde (3B baskı)", A = "Alt kat", U = "Üst kat ve kabuk", D = "Hazır parça ve destek";

export const INFO = {
  "DESTEK": { name: "Çalışma desteği (4 blok)", short: "Destek blokları", group: D, role: "Taban plakasını masadan 55 mm kaldırır. Hazne alttan takılır, vidalar alttan sıkılır.", like: "Araba kaldırma sehpası.", without: "Plakanın altına el giremez." },
  "G1-1": { name: "Taban plakası · sol-ön çeyrek", short: "Taban 1 (sol-ön)", group: A, role: "Taban plakasının dörtte biri. Bindirme kenarı komşu çeyreğin altına veya üstüne girer.", detail: "Taban 280 mm çaplıdır. 220 × 220 mm tablaya sığması için dört çeyrek basılır." },
  "G1-2": { name: "Taban plakası · sol-arka çeyrek", short: "Taban 2 (sol-arka)", group: A, role: "Taban plakasının dörtte biri. Fanı ve paspas bağ deliklerini taşır." },
  "G1-3": { name: "Taban plakası · sağ-arka çeyrek", short: "Taban 3 (sağ-arka)", group: A, role: "Taban plakasının dörtte biri. Fan ve sağ tekerlek yuvasının arka kenarı buradadır." },
  "G1-4": { name: "Taban plakası · sağ-ön çeyrek", short: "Taban 4 (sağ-ön)", group: A, role: "Taban plakasının dörtte biri. Sarhoş teker ve sağ uçurum sensörü deliklerini taşır." },
  "G5": { name: "Toz haznesi", short: "Hazne", group: A, role: "Tozu toplar. Tabanındaki üç yarıktan hava ve toz girer. Alttan çıkar ve boşaltılır." },
  "G5-K": { name: "Hazne kapağı ve filtre cebi", short: "Hazne kapağı", group: A, role: "Hazneyi üstten kapatır. Penceresinin altındaki cepte filtre (P32) durur." },
  "G5-H": { name: "Hava kanalı", short: "Hava kanalı", group: A, role: "Hazne kapağının penceresini fanın emiş ağzına bağlar. Hava hazneden fana bu yoldan gider." },
  "P17": { name: "Radyal fan (12 V, ~97×33 mm)", short: "Fan", group: D, role: "Hazneden havayı çeker. Bu sayfada sadece yerini göstermek için basit blok olarak çizildi." },
  "G6": { name: "Motor yatakları (×3)", short: "Motor yatakları", group: A, role: "İki tekerlek motorunu ve fırça motorunu tabana sabitler." },
  "G6-K": { name: "Motor kayışları (×2)", short: "Kayışlar", group: A, role: "Tekerlek motorunun dişli kutusunu üstten bastırır. İki M2 vidayla dikmelere sıkılır." },
  "G7-S": { name: "Switch tutucuları (×2)", short: "Switch tutucuları", group: A, role: "Tampon mikro switch'lerini (P08) tamponun arkasında tutar." },
  "P18": { name: "N20 fırça motoru (12 V, ~60 rpm)", short: "Fırça motoru", group: D, role: "Yan fırçayı döndürür. Bu sayfada yatağın ve ara parçanın yerini göstermek için çizildi." },
  "G8": { name: "Yan fırça ara parçası", short: "Fırça ara parçası", group: A, role: "N20 milini yan fırça göbeğine bağlar (S8)." },
  "G4-1": { name: "Ön tampon · sol yarı", short: "Tampon sol", group: A, role: "Çarpınca geri kayar ve sol switch'e basar." },
  "G4-2": { name: "Ön tampon · sağ yarı", short: "Tampon sağ", group: A, role: "Çarpınca geri kayar ve sağ switch'e basar. Sol yarıya bindirmeyle yapışır." },
  "P30": { name: "Aralık parçası (M3, 48 mm)", short: "Aralık parçaları", group: D, role: "Ara katı tabandan 48 mm yukarıda tutar. Arasındaki boşlukta fan, hazne ve motorlar durur." },
  "G2-1": { name: "Ara kat · sol-ön çeyrek", short: "Ara kat 1", group: U, role: "Elektronik katının dörtte biri. Ön sensör tutucuları bu kenardadır." },
  "G2-2": { name: "Ara kat · sol-arka çeyrek", short: "Ara kat 2", group: U, role: "Elektronik katının dörtte biri. Kablo geçiş deliği ve şarj soketi braketi buradadır." },
  "G2-3": { name: "Ara kat · sağ-arka çeyrek", short: "Ara kat 3", group: U, role: "Elektronik katının dörtte biri. Anahtar braketi buradadır." },
  "G2-4": { name: "Ara kat · sağ-ön çeyrek", short: "Ara kat 4", group: U, role: "Elektronik katının dörtte biri." },
  "G7-T": { name: "Mesafe sensörü tutucuları (×3)", short: "Sensör tutucuları", group: U, role: "Üç mesafe sensörünü (P06) dik tutar. Sensörler kabuk pencerelerinden dışarı bakar." },
  "G3-S": { name: "Kabuk ek şeritleri (×4)", short: "Ek şeritleri", group: U, role: "Kabuk çeyreklerini içten birleştirir. Her şerit bir dikişin altına yapışır." },
  "G3-1": { name: "Kabuk · sol-ön çeyrek", short: "Kabuk 1", group: U, role: "Örümcek kabuğunun dörtte biri. Gözler ve ön sensör pencereleri buradadır." },
  "G3-2": { name: "Kabuk · sol-arka çeyrek", short: "Kabuk 2", group: U, role: "Örümcek kabuğunun dörtte biri. Şarj soketi deliği buradadır." },
  "G3-3": { name: "Kabuk · sağ-arka çeyrek", short: "Kabuk 3", group: U, role: "Örümcek kabuğunun dörtte biri. Anahtar penceresi buradadır." },
  "G3-4": { name: "Kabuk · sağ-ön çeyrek", short: "Kabuk 4", group: U, role: "Örümcek kabuğunun dörtte biri." },
  "G3-B": { name: "Örümcek bacakları (×6)", short: "Bacaklar", group: U, role: "Süs bacaklarıdır. Pimleri kabuktaki deliklere yapışır. Robot tekerlekle gider." },
  "G3-K": { name: "Ön bacaklar: fırça kolları (×2)", short: "Fırça kolları", group: U, role: "Ön iki bacak biraz kalındır ve yan fırça kolunu temsil eder (B1)." },
};
export const GROUPS = [A, U, D];

// Parça başına yapım kartı. q.js bunu make.js kaydının üstüne yazar.
const BASKI = "3B baskı hizmeti veren atölyeler", KIRT = "Kırtasiye", HIRD = "Hırdavat", ELEK = "Elektronik komponent mağazaları";
const ceyrek = (ad, n, dekota) => ({ steps: [`hardware/stl/${ad}-${n}.stl dosyasını aç ve dilimleyicide bas (%${ad==="taban"?30:25} dolgu, 0,2 mm katman, destek yok).`, "Bindirme yüzlerindeki çapağı zımparala.", "Komşu çeyrekle masada dene: yüzeyler aynı hizada olmalı.", dekota] });
export const MAKE = {
  DESTEK: { mode: "diy", difficulty: 1, time: "5 dk", why: "Evdeki dört eş yükseklikte kitap veya kutu yeter.", materials: ["Eş yükseklikte 4 kitap, kutu veya tahta blok (yaklaşık 55 mm)"], tools: ["Cetvel"], steps: ["Dört bloğu 20 cm aralıkla kare yap.", "Yüksekliklerini cetvelle karşılaştır.", "Taban plakasını tekerlek yuvaları bloklara değmeyecek şekilde koy."], check: "Plaka sallanmaz. Altına elin rahat girer.", joins: "Taban plakası blokların üstüne konur. Vidalanmaz.", connects: ["G1-1"] },
  "G1-1": ceyrek("taban", 1, "Dekota: şablonun G1 sayfalarını kullan; çeyreğe bölme."),
  "G1-2": ceyrek("taban", 2, "Dekota: şablonun G1 sayfalarını kullan; çeyreğe bölme."),
  "G1-3": ceyrek("taban", 3, "Dekota: şablonun G1 sayfalarını kullan; çeyreğe bölme."),
  "G1-4": ceyrek("taban", 4, "Dekota: şablonun G1 sayfalarını kullan; çeyreğe bölme."),
  "G2-1": ceyrek("ara-kat", 1, "Dekota: şablonun G2 sayfalarını kullan."),
  "G2-2": ceyrek("ara-kat", 2, "Dekota: şablonun G2 sayfalarını kullan."),
  "G2-3": ceyrek("ara-kat", 3, "Dekota: şablonun G2 sayfalarını kullan."),
  "G2-4": ceyrek("ara-kat", 4, "Dekota: şablonun G2 sayfalarını kullan."),
  "G3-1": { steps: ["hardware/stl/kabuk-1.stl dosyasını kenarı tablaya bakacak şekilde bas.", "Ağaç (tree) destek aç; destek sadece iç yüze değer.", "Destekleri pense ile kopar, dikiş yüzlerini zımparala.", "Göz çıkıntılarını boyayla renklendir (isteğe bağlı)."] },
  "G3-S": { why: "Dikişleri içten tutan kavisli şeritlerdir. Desteksiz basılır.", steps: ["kabuk-serit-1 … 4 dosyalarını iç yüzü tablaya bakacak şekilde bas.", "Şeridi kabuğun iç yüzünde dikişin altına yerleştir.", "İnce kat epoksi sür ve 24 saat beklet."], check: "Çeyrekler birleşince dikişte basamak yoktur. Kabuk elle bükülünce dikiş açılmaz.", joins: "Dikişin iki yanındaki çeyreğin iç yüzüne yapışır.", connects: ["G3-1", "G3-2", "G3-3", "G3-4"] },
  "G3-B": { why: "İnce, uzun parçalardır. Yan yüzü düz olduğu için desteksiz basılır.", materials: ["PLA filament (yaklaşık 6 g)", "CA (japon) yapıştırıcı"], steps: ["bacak-3 … bacak-8 dosyalarını düz yüzü tablaya bakacak şekilde bas.", "Pimi kabuktaki 3 mm deliğe dene.", "Pime bir damla yapıştırıcı sür ve tak.", "Ayak ucunu kabuk kenarına değdir ve 30 s tut."], check: "Bacak elle hafif itilince oynamaz. Ayak ucu 280 mm çap içinde kalır.", joins: "Pim kabuktaki 3 mm deliğe girer. Kalça kubbeye, ayak kabuk kenarına değer.", connects: ["G3-1", "G3-2", "G3-3", "G3-4"] },
  "G3-K": { why: "Ön iki bacak fırça kolunu temsil eder. Desteksiz basılır.", materials: ["PLA filament (yaklaşık 2 g)", "CA yapıştırıcı", "Turuncu boya (isteğe bağlı)"], steps: ["bacak-1 ve bacak-2 dosyalarını düz yüzü tablaya bakacak şekilde bas.", "Ayak ucunu turuncuya boya (isteğe bağlı).", "Pimi kabuktaki 3 mm deliğe yapıştır."], check: "İki ön bacak simetrik durur. Ayak ucu kabuk kenarına değer.", joins: "Pim kabuktaki 3 mm deliğe girer.", connects: ["G3-1", "G3-4"] },
  "G4-1": { steps: ["hardware/stl/tampon-sol.stl dosyasını kılavuz dili tablaya bakacak şekilde bas.", "Bindirme yüzünü zımparala.", "Sağ yarıyla birlikte tabana dene."] },
  "G4-2": { steps: ["hardware/stl/tampon-sag.stl dosyasını kılavuz dili tablaya bakacak şekilde bas.", "Bindirme yüzüne epoksi sür ve sol yarıya yapıştır.", "Kuruyunca dış yuvaya kauçuk şeridi yapıştır."] },
  "G5-K": { why: "Hazneyle birlikte basılır.", materials: ["PETG filament (yaklaşık 15 g)", "Filtre (P32)"], steps: ["hardware/stl/hazne-kapak.stl dosyasını üst yüzü tablaya bakacak şekilde bas.", "Filtreyi 25 × 69 mm kes.", "Filtreyi pencerenin altındaki cebe it.", "Kapağı hazneye bastır."], check: "Kapak hazneye sıkı oturur. Filtre cepte kaymaz.", joins: "İç dudağı hazne duvarlarının içine geçer.", connects: ["G5", "G5-H"] },
  "G5-H": { why: "Fan emiş ağzını hazneye bağlayan kapalı kanaldır.", materials: ["PETG filament (yaklaşık 35 g)", "Köpük conta bandı (3 mm)"], steps: ["hardware/stl/hava-kanali.stl dosyasını üst yüzü tablaya bakacak şekilde bas.", "Ön alt kenara köpük conta yapıştır.", "Kanalı fanın üstüne koy. Fan vidaları kanal dillerinden geçer.", "Vidaları sık."], check: "Kanal fanın üstünde oynamaz. Hazne takılınca conta kapağa basar.", joins: "Fanın üstüne oturur. Ön ucu hazne kapağının penceresine iner.", connects: ["P17", "G5-K"] },
  "G6-K": { why: "Yatakla birlikte basılır.", materials: ["PETG filament (1 g)", "M2 × 6 vida ×4"], steps: ["kayis-sol.stl ve kayis-sag.stl dosyalarını bas.", "Kayışı motor dişli kutusunun üstüne koy.", "İki M2 vidayı dikmelere sık."], check: "Motor elle çekilince yataktan çıkmaz.", joins: "Yatağın iki dikmesine M2 vidayla vidalanır.", connects: ["G6"] },
  "G7-S": { steps: ["switch-tutucu-sol.stl ve switch-tutucu-sag.stl dosyalarını bas.", "Tutucuyu tabana M3 vidayla tuttur.", "Switch'i yan yüze iki M2 vidayla vidala; kol tampona bakar."], check: "Switch kolu tamponun iç yüzüne yaklaşık 2 mm uzaktadır.", joins: "Taban plakasının ön kenarına vidalanır.", connects: ["G1-1", "G1-4", "G4-1", "G4-2"] },
  "G7-T": { steps: ["tof-tutucu-sag, -on ve -sol dosyalarını bas.", "Tutucuyu ara kata M2 vidayla tuttur.", "Sensör kartını duvara köpük bantla yapıştır; göz dışarı bakar."], check: "Sensör dik durur ve kabuk penceresinin ortasına bakar.", joins: "Ara katın ön kenarına vidalanır.", connects: ["G2-1", "G2-4"] },
  P30: { joins: "Alt ucu taban plakasına, üst ucu ara kata M3 vidayla bağlanır.", connects: ["G1-1", "G2-1"] },
  P17: { joins: "Taban plakasının arka bölümüne iki M3 vidayla oturur. Üstünde hava kanalı durur.", connects: ["G1-2", "G5-H"] },
};

export function buildGovde(api) {
  const dark = api.theme === "dark";
  const C = {
    alt: mat(0xd9d4c7, { rough: 0.6 }), alt2: mat(0xc9c2b2, { rough: 0.6 }),
    ara: mat(0x8fb3c9, { rough: 0.55 }), ara2: mat(0x7ea3ba, { rough: 0.55 }),
    kab: mat(0x2c2f33, { rough: 0.45 }), kab2: mat(0x3a3e44, { rough: 0.45 }), bacak: mat(0x8a2a1d, { rough: 0.45 }), kol: mat(0xd0562c, { rough: 0.4 }),
    tampon: mat(0x4a4f57, { rough: 0.5 }), hazne: mat(0x9fc7c0, { rough: 0.35, opacity: 0.75 }), kanal: mat(0x6f8a86, { rough: 0.5 }),
    yatak: M.plastic(0x5c6068), tut: mat(0x9b6fd0, { rough: 0.5 }), fan: mat(0x26292d, { rough: 0.6 }),
    destek: mat(dark ? 0x6b5a45 : 0x8b7355, { rough: 0.8 }), motor: mat(0xb8bcc2, { metal: 0.7, rough: 0.35 }), ser: mat(0x56606a, { rough: 0.5 }),
  };
  const mesh = (ad, m) => { const o = new THREE.Mesh(govdeGeo(ad), m); o.castShadow = o.receiveShadow = true; o.position.z = LIFT; return o; };
  const up = (o) => { o.position.z += LIFT; return o; };
  const add = (code, obj, o) => api.add(code, obj, o);
  const rad = (k, d, z) => { const a = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k - 1]; return [a[0] * d, a[1] * d, z]; };

  // 13.1 destekler ve taban
  add("DESTEK", group(...[[90, 0], [0, 90], [-90, 0], [0, -90]].map(([x, y]) => box(x - 20, y - 20, 0, 40, 40, LIFT + 10 - 0.1, C.destek, 2))), { ex: [0, 0, 0], step: 1 });
  for (const k of [1, 2, 3, 4]) add(`G1-${k}`, mesh(`taban-${k}`, k % 2 ? C.alt : C.alt2), { ex: rad(k, 22, 0), stage: 6, step: 1 });
  // 13.2 alt kat
  add("G6", group(mesh("yatak-sol", C.yatak), mesh("yatak-sag", C.yatak), mesh("yatak-firca", C.yatak)), { ex: [0, 0, 18], stage: 5, step: 2 });
  add("G6-K", group(mesh("kayis-sol", C.yatak), mesh("kayis-sag", C.yatak)), { ex: [0, 0, 30], stage: 4, step: 2 });
  add("G7-S", group(mesh("switch-tutucu-sol", C.tut), mesh("switch-tutucu-sag", C.tut)), { ex: [0, 0, 22], stage: 5, step: 2 });
  // Fırça motoru (P18): yatağın üstünde durur, mili plakanın altına iner. Ara parça (G8) mile geçer.
  const [mx, my] = [103, 52];   // olculer.scad FIRCA_MIL
  add("P18", group(up(box(mx - 6, my - 5, 16.55, 12, 10, 9, C.yatak, 0.8)), up(cylZ(mx, my, 25.55, 5.8, 15, C.motor, 32)), up(cylZ(mx, my, 6.5, 1.5, 10.05, M.steel, 16))), { ex: [0, 0, 40], stage: 4, step: 2 });
  add("G8", mesh("firca-ara-parca", C.yatak), { ex: [0, 0, -14], stage: 0, step: 2 });
  add("P17", up(box(-128, -48.5, TOP, 97, 97, 33, C.fan, 8)), { ex: [-70, 0, 0], stage: 5, step: 3 });
  add("G5-H", mesh("hava-kanali", C.kanal), { ex: [0, 0, 30], stage: 4, step: 3 });
  add("G5", mesh("hazne", C.hazne), { ex: [0, 0, -36], stage: 0, step: 3 });
  add("G5-K", mesh("hazne-kapak", C.hazne), { ex: [0, 0, -26], stage: 5, step: 3 });
  // 13.3 tampon
  add("G4-1", mesh("tampon-sol", C.tampon), { ex: [26, 8, 0], stage: 3, step: 4 });
  add("G4-2", mesh("tampon-sag", C.tampon), { ex: [26, -8, 0], stage: 3, step: 4 });
  // 13.4 ara kat
  add("P30", group(...[[40, 62], [40, -62], [-75, 70], [-75, -70]].map(([x, y]) => up(cylZ(x, y, TOP, 2.8, 48, M.brass, 6)))), { ex: [0, 0, 30], stage: 4, step: 5 });
  for (const k of [1, 2, 3, 4]) add(`G2-${k}`, mesh(`ara-kat-${k}`, k % 2 ? C.ara : C.ara2), { ex: rad(k, 14, 50), stage: 3, step: 5 });
  add("G7-T", group(mesh("tof-tutucu-sag", C.tut), mesh("tof-tutucu-on", C.tut), mesh("tof-tutucu-sol", C.tut)), { ex: [0, 0, 26], stage: 2, step: 5 });
  // 13.5 kabuk
  add("G3-S", group(...[1, 2, 3, 4].map((k) => mesh(`kabuk-serit-${k}`, C.ser))), { ex: [0, 0, 60], stage: 1, step: 6 });
  for (const k of [1, 2, 3, 4]) add(`G3-${k}`, mesh(`kabuk-${k}`, k % 2 ? C.kab : C.kab2), { ex: rad(k, 28, 95), stage: 1, step: 6 });
  add("G3-B", group(...[3, 4, 5, 6, 7, 8].map((k) => mesh(`bacak-${k}`, C.bacak))), { ex: [0, 0, 135], stage: 0, step: 6 });
  add("G3-K", group(mesh("bacak-1", C.kol), mesh("bacak-2", C.kol)), { ex: [0, 0, 135], stage: 0, step: 6 });
}
const TOP = 14; // taban plakasının üst yüzü (mm)
