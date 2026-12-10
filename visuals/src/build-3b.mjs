// 3B figür sayfalarını üretir (Three.js). Çalıştır: node visuals/src/build-3b.mjs
// Yazar: visuals/3b/parts.js (parts.mjs kopyası, tarayıcı için) ve visuals/NN-ad-3b.html sayfaları.
// Koyu tema: sayfa adresine ?tema=koyu ekle.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL } from "./parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const VIS = join(HERE, "..");

// 1. Parça bilgisi (tek kaynak parts.mjs).
const info = Object.fromEntries(ALL.map((p) => [p.code, { name: p.name, short: p.short, qty: p.qty, group: p.group, role: p.role }]));
writeFileSync(join(VIS, "3b", "parts.js"), `// Üretildi: node visuals/src/build-3b.mjs. Elle düzenleme. Kaynak: visuals/src/parts.mjs.\nexport const INFO = ${JSON.stringify(info, null, 1)};\nexport const GROUPS = ${JSON.stringify([...new Set(ALL.map((p) => p.group))])};\n`);

// 2. Sayfalar.
const page = ({ title, module }) => `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<script type="importmap">{ "imports": { "three": "./3b/vendor/three/three.module.min.js" } }</script>
</head>
<body>
<noscript>Bu 3B figür JavaScript ister. Rehberdeki PNG görüntüsünü kullan.</noscript>
<script type="module">
${module.trim()}
</script>
</body>
</html>
`;

const PAGES = [
  {
    file: "01-robot-3b.html",
    title: "Şekil 1 · Robotun anatomisi (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildRobot, LAYERS } from "./3b/robot.js";
import { INFO, GROUPS } from "./3b/parts.js";
mountViewer({
  fig: "Şekil 1 · 3B",
  title: "Robotun anatomisi",
  ariaLabel: "Örümcek temizlik robotunun döndürülebilir 3B modeli",
  info: INFO,
  groups: GROUPS,
  layers: LAYERS,
  build: buildRobot,
  shadowSize: 520,
  explodeLabel: "Parçala",
  runLabel: "Çalıştır",
  runText: "Sürüş",
  infoTitle: "Robotu incele",
  infoText: "Fareyi bir parçanın üstüne getir: kodu, adı ve görevi görünür. Tıklayınca seçilir. <b>Parçala</b> katları ayırır. <b>Çalıştır</b> tekerlekleri, fırçayı ve fanı döndürür; robot birleşikken zeminde dolaşır.",
  readout: "P01–P33 · G1–G6",
  views: {
    genel: { label: "Genel", pos: [300, 250, 370], target: [0, 40, 0] },
    on: { label: "Önden", pos: [720, 140, 0], target: [0, 60, 0] },
    yan: { label: "Yandan", pos: [0, 140, 720], target: [0, 60, 0] },
    ust: { label: "Üstten", pos: [1, 820, 0], target: [0, 0, 0] },
    alt: { label: "Alttan", pos: [380, -260, 260], target: [0, 60, 0] },
  },
  explodeView: { pos: [640, 560, 820], target: [0, 215, 0] },
  tour: [
    { after: 2.5, do: (v) => v.setExplode(1) },
    { after: 4.5, do: (v) => v.select("P01") },
    { after: 3.5, do: (v) => { v.select(null); v.setExplode(0); } },
    { after: 2.5, do: (v) => v.setRun(true) },
    { after: 9, do: (v) => v.setRun(false) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>E</b> parçala / birleştir, <b>Boşluk</b> çalıştır, <b>Esc</b> seçimi kaldır. Bir parçaya çift tıklarsan kamera ona yaklaşır. Ölçüler PLAN.md B1 ve B2 ile uyumludur. Yerleşim AŞAMA 13\\'e kadar ÖNERİ niteliğindedir. Renkler gerçek parçaların genel görünüşüdür; satın aldığın parçanın rengi farklı olabilir. Durağan sürüm: <a href="01-robot-anatomisi.html">Şekil 1 (izometrik)</a>.',
});
// Denetim: ESP32 pinleri dişi header içine takılıdır (bilerek iç içe).
window.__audit = { allow: [["P01", "P26"]] };
`,
  },
  {
    file: "05-multimetre-3b.html",
    title: "Şekil 5.1 · Multimetre ile ölçüm (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildMultimeter, INFO, GROUPS, MODES } from "./3b/multimetre.js";
const v = mountViewer({
  fig: "Şekil 5.1 · 3B",
  title: "Multimetre ile ölçüm",
  ariaLabel: "Multimetre, problar ve USB ile beslenen ESP32 kartının 3B modeli",
  info: INFO,
  groups: GROUPS,
  build: buildMultimeter,
  shadowSize: 300,
  floorRadius: 900,
  minDistance: 40,
  maxDistance: 1400,
  runLabel: "Modları gez",
  explodeLabel: "Parçala",
  infoTitle: "Ölçüm modunu seç",
  infoText: "Alttaki düğmelerle modu seç: 5V pini, 3V3 pini, ters prob, süreklilik, kapalı. Kadran döner, problar yerine gider, ekran değeri gösterir. Fareyi bir parçanın üstüne getir: adı ve görevi görünür.",
  readout: "A06 · P01",
  extraLabel: "Ölçüm modu",
  extra: MODES.map((m, i) => ({ id: m.id, label: m.label, title: m.text, pressed: m.id === "off", do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [330, 260, 200], target: [-20, 10, -5] },
    kart: { label: "Kart", pos: [180, 120, 60], target: [60, 10, 5] },
    olcer: { label: "Multimetre", pos: [120, 220, 30], target: [-80, 10, 0] },
    ust: { label: "Üstten", pos: [1, 560, 0], target: [-20, 0, 0] },
  },
  explodeView: { pos: [360, 320, 220], target: [-20, 40, -5] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 22, do: (h) => h.setRun(false) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>Boşluk</b> modları sırayla gezer, <b>E</b> parçala / birleştir. Ekrandaki değerler örnektir: 5V pini için 4,3–5,2 V aralığı DOĞRULANMADI. Pin yerleri kart modeline göre değişir; kart üstündeki yazıyı oku. Adımlar: <a href="../docs/05-multimetre-ve-ilk-program.md">docs/05</a>. Durağan sürüm: <a href="05-multimetre.html">Şekil 5.1 (izometrik)</a>.',
});
v.api.onMode = (m) => {
  for (const b of v.bar.querySelectorAll("[data-extra]")) b.setAttribute("aria-pressed", String(b.dataset.extra === m.id));
};
// Denetim: her ölçüm modunda iç içe geçme ve kablo bükülmesi. Bilerek iç içe: fiş sokete, soket panele,
// makaron kabloya, kart pinleri köpüğe, USB fişi kart soketine girer.
window.__audit = {
  allow: [["A06-soket", "A06-kirmizi"], ["A06-soket", "A06-siyah"], ["A06", "A06-soket"], ["P28", "P29"], ["KOPUK", "P01"], ["P01", "USB"]],
  poses: MODES.map((m, i) => ({ name: m.label, do: (h) => h.model.settle(i) })),
};
`,
  },
  {
    file: "06-guc-sistemi-3b.html",
    title: "Şekil 6.1 · Güç sistemi (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildPower, INFO, GROUPS, STEPS } from "./3b/guc.js";
const v = mountViewer({
  fig: "Şekil 6.1 · 3B",
  title: "Güç sistemi kablo yolu",
  ariaLabel: "Pil yuvası, BMS, XT60, sigorta, anahtar, şarj soketi ve buck kartının parçalanabilir 3B modeli",
  info: INFO,
  groups: GROUPS,
  build: buildPower,
  shadowSize: 260,
  floorRadius: 900,
  minDistance: 30,
  maxDistance: 1200,
  runLabel: "Adımları oynat",
  runText: "Adımlar",
  explodeLabel: "Parçala",
  infoTitle: "Güç sistemini incele",
  infoText: "Alttaki düğmelerle 6.1–6.5 adımlarını gör. Rozetteki sayı adım numarasıdır. Bir parçaya tıkla: ne olduğu, neye benzediği ve yoksa ne olacağı görünür. <b>Parçala</b> parçaları sökme sırasıyla ayırır. <b>Renk kodu</b> her parçayı tek renkle gösterir.",
  readout: "P09–P16 · P25 · P27–P30 · P33",
  extraLabel: "Adım",
  extra: STEPS.map((m, i) => ({ id: "s" + m.n, label: m.name, title: m.text, pressed: i === 4, do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [150, 165, -175], target: [-2, 4, -4] },
    kart: { label: "Güç kartı", pos: [150, 120, -110], target: [45, 8, 0] },
    arka: { label: "Anahtar ve soket", pos: [150, 90, 40], target: [70, 15, 28] },
    pil: { label: "Pil yuvası", pos: [-20, 120, -150], target: [-60, 8, 0] },
    ust: { label: "Üstten", pos: [1, 420, 0], target: [0, 0, 0] },
  },
  explodeView: { pos: [210, 250, -250], target: [-5, 35, -5] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 21, do: (h) => h.setRun(false) },
    { after: 1, do: (h) => h.setExplode(1) },
    { after: 5, do: (h) => h.setExplode(0) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>E</b> parçala / birleştir, <b>C</b> renk kodu, <b>L</b> etiketler, <b>I</b> sadece seçili, <b>R</b> sıfırla, <b>Boşluk</b> adımları oynat, <b>Esc</b> seçimi kaldır. Kırmızı kablo = artı, siyah kablo = eksi (GND), mavi = denge kablosu. Rozetteki sayı adım numarasıdır. BMS ped yerleri karttan karta değişir: kartın üstündeki yazıya uy. Ölçek: kart 90 × 70 mm. Yerleşim AŞAMA 13\\'e kadar ÖNERİ niteliğindedir. Adımlar: <a href="../docs/06-guc-sistemi.md">docs/06</a>.',
});
v.api.onMode = (m) => {
  for (const b of v.bar.querySelectorAll("[data-extra]")) b.setAttribute("aria-pressed", String(b.dataset.extra === m.id));
};
// Denetim: her adımda ve tam ayrılmış hâlde. Bilerek iç içe: lehim ped ve kulağı sarar, kablo ucu lehimin içindedir,
// makaron lehim kabını örter, anahtar ve soket plakadaki delikten geçer, hücre kontak yayına dayanır.
const J = ["LEHIM-1", "LEHIM-2", "LEHIM-3", "LEHIM-4"];
const T = ["P09", "P11", "P13", "P14", "P15", "P16-D", "P16-E", "P25", "P33", "BARA-V", "BARA-G", "P28-1", "P28-2", "P28-3", "P28-4"];
window.__audit = {
  allow: J.flatMap((j) => T.map((t) => [j, t])).concat(J.map((j) => [j, "P29"])).concat([["P29", "P16-D"], ["P29", "P16-E"], ["P29", "P28-2"], ["P29", "P28-3"], ["P15", "PLAKA"], ["P33", "PLAKA"], ["P10", "P09"], ["P28-3", "BARA-V"], ["P28-3", "BARA-G"], ["P28-4", "BARA-V"], ["P28-4", "BARA-G"], ["P27", "P28-4"]]),
  poses: STEPS.map((m, i) => ({ name: m.name, do: (h) => h.model.settle(i) })).concat([{ name: "Ayrılmış", do: (h) => { h.model.settle(4); h.setExplodeNow(1); } }, { name: "Birleşik", do: (h) => h.setExplodeNow(0) }]),
};
`,
  },
  ...[
    { n: 7, file: "07-motorlar-3b.html", doc: "07-motorlar.md", title: "Kontrol kartı ve tekerlek motorları", aria: "ESP32, TB6612 motor sürücü, iki N20 motor ve test standının parçalanabilir 3B modeli", readout: "P01–P04 · P23–P28 · P30", runHint: "7.5'te <b>Adımları oynat</b> tekerleklerin test sırasını oynatır.", colors: "Kırmızı = artı, siyah = eksi (GND), sarı = PWM (hız), mavi ve yeşil = yön, turuncu = 3V3.", extraAllow: [] },
    { n: 8, file: "08-enkoder-3b.html", doc: "08-enkoder.md", title: "Enkoderler ve düz gitme", aria: "Kontrol kartı, iki N20 motorun enkoder kabloları ve 10 kΩ çekme dirençlerinin parçalanabilir 3B modeli", readout: "P01–P04 · P22–P28 · P30", runHint: "8.4–8.5'te <b>Adımları oynat</b> tekerlekleri döndürür ve enkoder darbelerini sayar.", colors: "Turuncu = 3V3, siyah = GND, beyaz = enkoder A sinyali.", extraAllow: [["P22", "P25"], ["P28-3", "P22"]] },
    { n: 9, file: "09-mesafe-sensorleri-3b.html", doc: "09-mesafe-sensorleri.md", title: "Mesafe sensörleri", aria: "Kontrol kartı, üç VL53L0X mesafe sensörü, karton tutucu ve sensör kablolarının parçalanabilir 3B modeli", readout: "P01–P06 · P22–P28 · P30", runHint: "9.4'te sensörler sırayla açılır ve adres alır. 9.5'te karton sensörlerin önünde gezer, kırmızı koni ölçüm alanını gösterir.", colors: "Turuncu = 3V3, siyah = GND, mor = SDA, camgöbeği = SCL, gri = XSHUT.", extraAllow: [["P22", "P25"], ["P28-3", "P22"], ["P06", "TUTUCU"]] },
    { n: 10, file: "10-ucurum-ve-tampon-3b.html", doc: "10-ucurum-ve-tampon.md", title: "Uçurum sensörü ve tampon", aria: "Kontrol kartı, iki TCRT5000 uçurum sensörü, iki mikro switch ve kablolarının parçalanabilir 3B modeli", readout: "P01–P08 · P22–P28 · P30", runHint: "10.4'te potansiyometre döner ve yeşil LED yanar. 10.5'te siyah kâğıt uçurumu, kalem çarpmayı taklit eder.", colors: "Turuncu = 3V3, siyah = GND, pembe = uçurum DO, kahverengi = tampon NO.", extraAllow: [["P22", "P25"], ["P28-3", "P22"], ["P06", "TUTUCU"], ["P07", "STUT"], ["P08", "BTUT"]] },
    { n: 11, file: "11-pil-olcumu-3b.html", doc: "11-pil-olcumu.md", title: "Pil ölçümü", aria: "Kontrol kartı ve pil voltajı bölücüsünün (100 kΩ, 33 kΩ, 100 nF) parçalanabilir 3B modeli", readout: "P01–P08 · P22–P28 · P30", runHint: "11.4'te kalibrasyon, 11.5'te sahte voltaj düşüşü ve DUSUK, KESME durumları durum satırında görünür.", colors: "Kırmızı = VBAT, siyah = GND, açık yeşil = GPIO32 (pil ölçümü).", extraAllow: [["P22", "P25"], ["P28-3", "P22"], ["P06", "TUTUCU"], ["P07", "STUT"], ["P08", "BTUT"], ["P22-11", "P25"], ["P23-11", "P25"], ["P28-3", "P22-11"], ["P28-3", "P23-11"]] },
  ].map((b) => ({
    file: b.file,
    title: `Şekil ${b.n}.1 · ${b.title} (3B)`,
    module: `
import { mountViewer } from "./3b/viewer.js";
import { benchFor } from "./3b/kontrol.js";
const B = benchFor(${b.n});
const v = mountViewer({
  fig: "Şekil ${b.n}.1 · 3B",
  title: "${b.title}",
  ariaLabel: "${b.aria}",
  info: B.INFO,
  groups: B.GROUPS,
  build: B.build,
  glassLabel: "Kartı saydam yap",
  glassTitle: "Pertinaksı saydam yap: alt yüzdeki kablolar görünür",
  shadowSize: 300,
  floorRadius: 900,
  minDistance: 30,
  maxDistance: 1200,
  runLabel: "Adımları oynat",
  runText: "Adımlar",
  explodeLabel: "Parçala",
  infoTitle: "Kontrol kartını incele",
  infoText: "Alttaki düğmelerle ${b.n}.1–${b.n}.5 adımlarını gör. Rozetteki sayı adım numarasıdır. Bir parçaya tıkla: ne olduğu, neye benzediği ve yoksa ne olacağı görünür. <b>Kartı saydam yap</b> kartın altındaki kabloları gösterir. ${b.runHint}",
  readout: "${b.readout}",
  extraLabel: "Adım",
  extra: B.STEPS.map((m, i) => ({ id: "s" + m.n, label: m.name, title: m.text, pressed: i === B.STEPS.length - 1, do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [230, 270, -300], target: [10, 10, 5] },
    kart: { label: "Kontrol kartı", pos: [40, 110, -90], target: [5, 15, -5] },
    alt: { label: "Alt yüz", pos: [6, 150, 150], target: [6, 6, 25] },
    motor: { label: "Motorlar", pos: [190, 90, -40], target: [90, 35, -55] },
    ust: { label: "Üstten", pos: [1, 460, 0], target: [10, 0, -5] },${b.n >= 9 ? `
    sensor: { label: "Sensörler", pos: [70, 110, 260], target: [40, 10, 90] },` : ""}${b.n >= 10 ? `
    guvenlik: { label: "Uçurum ve tampon", pos: [-60, 110, 230], target: [-80, 5, 85] },` : ""}
  },
  explodeView: { pos: [240, 280, -290], target: [5, 35, -5] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 30, do: (h) => h.setRun(false) },
    { after: 1, do: (h) => h.setExplode(1) },
    { after: 5, do: (h) => h.setExplode(0) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>E</b> parçala / birleştir, <b>C</b> renk kodu, <b>L</b> etiketler, <b>I</b> sadece seçili, <b>R</b> sıfırla, <b>Boşluk</b> adımları oynat, <b>Esc</b> seçimi kaldır. ${b.colors} Rozetteki sayı adım numarasıdır. Önceki aşamaların parçaları hazır görünür. Tekerlekteki beyaz işaret dönüş yönünü gösterir: üst yüz ÖN okuna gidiyorsa motor ileri döner. Pin sırası karttan karta değişir: kartın üstündeki yazıya uy. Adımlar: <a href="../docs/${b.doc}">docs/${b.doc.slice(0, 2)}</a>.',
});
v.api.onMode = (m) => {
  for (const btn of v.bar.querySelectorAll("[data-extra]")) btn.setAttribute("aria-pressed", String(btn.dataset.extra === m.id));
};
// Denetim. Bilerek iç içe: pinler sokete ve karta girer, lehim pini sarar, kablo ucu lehimin içindedir,
// Dupont fişi pini örter, mil tekerleğe girer, bant motoru ve standı sarar.
const codes = [...v.byCode.keys()];
const J = codes.filter((c) => c.startsWith("LEHIM"));
const W = codes.filter((c) => c.startsWith("P28"));
const T = ["P01", "P02", "P03", "P06", "P07", "P08", "P22", "P22-11", "P23", "P23-11", "P24", "P25", "P26", "P27", ...W];
const pairs = [["P01", "P26"], ["P02", "P25"], ["P26", "P25"], ["P27", "P25"], ["P24", "P25"], ["P30", "P25"], ["P04", "P03"], ["P23", "P03"], ["BANT", "P03"], ["BANT", "STAND"], ["P03", "STAND"], ["OK", "STAND"], ["GUC", "P28-7.4"], ["GUC", "P28-7"], ...${JSON.stringify(b.extraAllow)}];
for (const w of W) pairs.push([w, "P26"], [w, "P02"], [w, "P27"], [w, "P24"], [w, "P03"], [w, "P23"], [w, "P25"], [w, "P22"], [w, "P06"], [w, "P07"], [w, "P08"]);
window.__audit = {
  allow: J.flatMap((j) => T.map((t) => [j, t])).concat(pairs),
  poses: B.STEPS.map((m, i) => ({ name: m.name, do: (h) => h.model.settle(i) })).concat([{ name: "Ayrılmış", do: (h) => { h.model.settle(B.STEPS.length - 1); h.setExplodeNow(1); } }, { name: "Birleşik", do: (h) => h.setExplodeNow(0) }]),
};
`,
  })),
  {
    file: "12-fan-ve-firca-3b.html",
    title: "Şekil 12.1 · Fan ve yan fırça (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildClean, INFO, GROUPS, STEPS } from "./3b/temizlik.js";
const v = mountViewer({
  fig: "Şekil 12.1 · 3B",
  title: "Fan ve yan fırça",
  ariaLabel: "Güç kartına eklenen iki MOSFET kanalı, radyal fan, fırça motoru ve yan fırçanın parçalanabilir 3B modeli",
  info: INFO,
  groups: GROUPS,
  build: buildClean,
  glassLabel: "Kartı saydam yap",
  glassTitle: "Pertinaksı saydam yap: alt yüzdeki kablolar görünür",
  shadowSize: 320,
  floorRadius: 900,
  minDistance: 30,
  maxDistance: 1300,
  runLabel: "Adımları oynat",
  runText: "Adımlar",
  explodeLabel: "Parçala",
  infoTitle: "Fan ve fırçayı incele",
  infoText: "Alttaki düğmelerle 12.1–12.5 adımlarını gör. Rozetteki sayı adım numarasıdır. Bir parçaya tıkla: ne olduğu, neye benzediği ve yoksa ne olacağı görünür. <b>Kartı saydam yap</b> kartın altındaki kabloları gösterir. 12.4 ve 12.5'te <b>Adımları oynat</b> fanı ve fırçayı test sırasıyla döndürür.",
  readout: "P17–P22 · P25 · P28",
  extraLabel: "Adım",
  extra: STEPS.map((m, i) => ({ id: "s" + m.n, label: m.name, title: m.text, pressed: i === STEPS.length - 1, do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [150, 300, 200], target: [40, 10, -45] },
    kart: { label: "MOSFET'ler", pos: [55, 75, 40], target: [48, 12, -27] },
    ust: { label: "Üstten", pos: [48, 170, -26], target: [48, 0, -27] },
    alt: { label: "Alt yüz", pos: [50, -60, 20], target: [50, 3, -15] },
    fan: { label: "Fan", pos: [60, 140, 10], target: [55, 15, -100] },
    firca: { label: "Fırça", pos: [230, 120, 0], target: [155, 40, -110] },
  },
  explodeView: { pos: [180, 340, 260], target: [40, 30, -45] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 45, do: (h) => h.setRun(false) },
    { after: 1, do: (h) => h.setExplode(1) },
    { after: 5, do: (h) => h.setExplode(0) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>E</b> parçala / birleştir, <b>C</b> renk kodu, <b>L</b> etiketler, <b>I</b> sadece seçili, <b>R</b> sıfırla, <b>Boşluk</b> adımları oynat, <b>Esc</b> seçimi kaldır. Kırmızı = VBAT (artı), siyah = GND, sarı = GPIO33 (fan kapısı), açık yeşil = GPIO5 (fırça kapısı). Rozetteki sayı adım numarasıdır. AŞAMA 6 güç kartı hazır görünür. MOSFET pin sırası (G, D, S) veri sayfasına göredir: kendi parçanın yazısına bak. Adımlar: <a href="../docs/12-fan-ve-firca.md">docs/12</a>.',
});
v.api.onMode = (m) => {
  for (const btn of v.bar.querySelectorAll("[data-extra]")) btn.setAttribute("aria-pressed", String(btn.dataset.extra === m.id));
};
// Denetim. Bilerek iç içe: pinler ve bacaklar karta girer, lehim bacağı sarar, kablo ucu lehimin içindedir,
// makaron lehim kabını örter, anahtar ve soket plakadaki delikten geçer, bant motoru ve standı sarar.
const J6 = ["LEHIM-6"];
const T6 = ["P09", "P11", "P13", "P14", "P15", "P16-D", "P16-E", "P25", "P33", "BARA-V", "BARA-G", "P28-6"];
const J = ["LEHIM-6", "LEHIM-12.1", "LEHIM-12.2", "LEHIM-12.3"];
const T = [...T6, "P20", "P21", "P22-12", "P28-12.2", "P28-12.3", "P17", "P18", "P19"];
const pairs = [["P29", "P16-D"], ["P29", "P16-E"], ["P29", "P28-6"], ["P15", "PLAKA"], ["P33", "PLAKA"], ["P10", "P09"], ["P28-6", "BARA-V"], ["P28-6", "BARA-G"], ["P27", "P28-6"], ["LEHIM-6", "P29"],
  ["P20", "P25"], ["P21", "P25"], ["P22-12", "P25"], ["P28-12.2", "P25"], ["P28-12.3", "P25"], ["P28-12.2", "P20"], ["P28-12.2", "P21"], ["P28-12.2", "P22-12"], ["P28-12.2", "BARA-V"], ["P28-12.2", "BARA-G"], ["P28-12.3", "P17"], ["P28-12.3", "P18"], ["P28-12.3", "KONTROL"],
  ["BANT", "P18"], ["BANT", "FSTAND"], ["P18", "FSTAND"], ["P19", "P18"]];
window.__audit = {
  allow: J.flatMap((j) => T.map((t) => [j, t])).concat(pairs),
  poses: STEPS.map((m, i) => ({ name: m.name, do: (h) => h.model.settle(i) })).concat([{ name: "Ayrılmış", do: (h) => { h.model.settle(STEPS.length - 1); h.setExplodeNow(1); } }, { name: "Birleşik", do: (h) => h.setExplodeNow(0) }]),
};
`,
  },
  {
    file: "04-lehim-noktasi-3b.html",
    title: "Şekil 4.1 · Lehim noktası (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildJoint, JOINT_INFO, JOINT_GROUPS, JOINT_PHASES } from "./3b/lehim.js";
const v = mountViewer({
  fig: "Şekil 4.1 · 3B",
  title: "Lehim noktası: açı ve sıra",
  ariaLabel: "Havya, lehim teli, bakır ped ve header pininin döndürülebilir 3B modeli",
  info: JOINT_INFO,
  groups: JOINT_GROUPS,
  build: buildJoint,
  shadowSize: 140,
  floorRadius: 400,
  minDistance: 8,
  maxDistance: 400,
  runLabel: "Adımları oynat",
  explodeLabel: "Parçala",
  infoTitle: "Adımı seç",
  infoText: "Alttaki düğmelerle 8 adımı tek tek gör. <b>Adımları oynat</b> hepsini sırayla gösterir. Havya arkadan 45° ile gelir, lehim teli karşı taraftan pede ve pine değer. Lehim teli fizik kablosudur: sarkar, karta ve pinlere girmez.",
  readout: "A01 · A02 · P25 · P27",
  extraLabel: "Adım",
  extra: JOINT_PHASES.map((m, i) => ({ id: m.id, label: (i + 1) + " " + m.name, title: m.text, pressed: i === 0, do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [70, 55, 60], target: [0, 16, 0] },
    yakin: { label: "Yakın", pos: [18, 24, 12], target: [0, 16, 0] },
    yan: { label: "Yandan", pos: [0, 22, 60], target: [0, 18, 0] },
    ust: { label: "Üstten", pos: [1, 120, 0], target: [0, 15, 0] },
  },
  explodeView: { pos: [110, 80, 90], target: [0, 18, 0] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 22, do: (h) => h.setRun(false) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>Boşluk</b> adımları oynatır, <b>E</b> parçala / birleştir. Ölçek: delikler arası 2,54 mm. Havya yatayla yaklaşık 45° açı yapar. Toplam temas süresi 2–4 saniyedir. Süreler ÖNERİ niteliğindedir. Adımlar: <a href="../docs/04-lehim-dersi.md">docs/04</a>. Durağan sürüm: <a href="04-lehim-noktasi.html">Şekil 4.1 (izometrik)</a>.',
});
v.api.onMode = (m) => {
  for (const b of v.bar.querySelectorAll("[data-extra]")) b.setAttribute("aria-pressed", String(b.dataset.extra === m.id));
};
// Denetim: pinler kart deliklerinden geçer, lehim pini ıslatır; 5–6. adımda havya ucu ve tel erimiş lehimin içindedir.
window.__audit = {
  allow: [["P27", "P25"], ["P27", "P25-ped"], ["LEHIM", "P27"], ["LEHIM", "A01"], ["LEHIM", "A02"], ["LEHIM", "P25-ped"], ["LEHIM", "P25"]],
  poses: JOINT_PHASES.map((m, i) => ({ name: m.name, do: (h) => h.model.settle(i) })),
};
`,
  },
  {
    file: "04-lehim-kalite-3b.html",
    title: "Şekil 4.2 · İyi ve kötü lehim (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildQuality, QUALITY_INFO, QUALITY_GROUPS, QUALITY_MODES } from "./3b/lehim.js";
mountViewer({
  fig: "Şekil 4.2 · 3B",
  title: "İyi lehim ve kötü lehim",
  ariaLabel: "Beş lehim türünün yan yana döndürülebilir 3B modeli",
  info: QUALITY_INFO,
  groups: QUALITY_GROUPS,
  build: buildQuality,
  shadowSize: 120,
  floorRadius: 400,
  minDistance: 8,
  maxDistance: 300,
  runLabel: "Döndür",
  runText: "Tabla",
  explodeLabel: "Parçala",
  infoTitle: "Lehim türünü incele",
  infoText: "Bir lehim türünün üstüne gel veya alttaki düğmeye bas: adı, nedeni ve düzeltme yolu görünür. Yakından bak: iyi lehim parlak bir koni, soğuk lehim mat ve pürüzlüdür.",
  readout: "P25 · P27",
  extraLabel: "Lehim",
  extra: QUALITY_MODES.map((m) => ({ id: m.id, label: m.name, title: m.label, do: (h) => { h.state.touched = true; h.select(m.id); } })),
  views: {
    genel: { label: "Genel", pos: [34, 30, 24], target: [0, 16, 0] },
    yakin: { label: "Yakın", pos: [14, 21, 0], target: [0, 16, 0] },
    yan: { label: "Yandan", pos: [30, 17, 0], target: [0, 16.5, 0] },
    ust: { label: "Üstten", pos: [1, 60, 0], target: [0, 15, 0] },
  },
  explodeView: { pos: [60, 50, 45], target: [0, 16, 0] },
  tour: [
    { after: 2, do: (h) => h.select("J-iyi") },
    { after: 3, do: (h) => h.select("J-soguk") },
    { after: 3, do: (h) => h.select("J-fazla") },
    { after: 3, do: (h) => h.select("J-kopru") },
    { after: 3, do: (h) => h.select("J-az") },
    { after: 3, do: (h) => h.select(null) },
  ],
  caption: 'Soldan sağa: iyi lehim, soğuk lehim, fazla lehim, lehim köprüsü (iki pin), az lehim. Ölçek: delikler arası 2,54 mm. Döndürmek için sürükle. <b>Döndür</b> kartı yavaşça çevirir. Adımlar: <a href="../docs/04-lehim-dersi.md">docs/04</a>. Durağan sürüm: <a href="04-lehim-kalite.html">Şekil 4.2 (izometrik)</a>.',
});
window.__audit = { allow: ["J-iyi", "J-soguk", "J-fazla", "J-kopru", "J-az"].flatMap((j) => [[j, "P27"], [j, "P25"]]).concat([["P27", "P25"]]) };
`,
  },
  {
    file: "04-kablo-ekleme-3b.html",
    title: "Şekil 4.3 · Kablo ekleme (3B)",
    module: `
import { mountViewer } from "./3b/viewer.js";
import { buildSplice, SPLICE_INFO, SPLICE_GROUPS, SPLICE_PHASES } from "./3b/lehim.js";
const v = mountViewer({
  fig: "Şekil 4.3 · 3B",
  title: "Kablo ekleme ve makaron",
  ariaLabel: "İki kablonun lehimle eklenmesi ve daralan makaron ile kapatılmasının 3B modeli",
  info: SPLICE_INFO,
  groups: SPLICE_GROUPS,
  build: buildSplice,
  shadowSize: 260,
  floorRadius: 600,
  minDistance: 8,
  maxDistance: 600,
  runLabel: "Adımları oynat",
  explodeLabel: "Parçala",
  infoTitle: "Adımı seç",
  infoText: "Alttaki düğmelerle 8 adımı tek tek gör. Kablolar fizik kablosudur: yerçekimiyle masaya yatar, takoz kanalından geçer, makaronun içinden geçer ve birbirine girmez.",
  readout: "P28 · P29 · A01 · A08",
  extraLabel: "Adım",
  extra: SPLICE_PHASES.map((m, i) => ({ id: m.id, label: (i + 1) + " " + m.name, title: m.text, pressed: i === 0, do: (h) => { h.state.touched = true; h.setRun(false); h.model.setMode(i); } })),
  views: {
    genel: { label: "Genel", pos: [110, 90, 110], target: [0, 5, 0] },
    yakin: { label: "Yakın", pos: [26, 16, -22], target: [0, 2, 0] },
    yan: { label: "Yandan", pos: [0, 30, 120], target: [0, 4, 0] },
    ust: { label: "Üstten", pos: [1, 220, 0], target: [0, 0, 0] },
  },
  explodeView: { pos: [150, 130, 150], target: [0, 12, 0] },
  tour: [
    { after: 1.5, do: (h) => h.setRun(true) },
    { after: 24, do: (h) => h.setRun(false) },
  ],
  caption: 'Döndürmek için sürükle. Yakınlaşmak için fare tekerleğini veya iki parmağı kullan. Klavye: <b>Boşluk</b> adımları oynatır, <b>E</b> parçala / birleştir. Ölçü: soyma boyu 7 mm, makaron boyu 20 mm. Makaron 2:1 daralır: çapı en çok yarıya iner. Kabloya oturunca durur; burada 4,2 mm\\'den yaklaşık 2,9 mm\\'ye iner. Ölçüler ÖNERİ niteliğindedir. Adımlar: <a href="../docs/04-lehim-dersi.md">docs/04</a>. Durağan sürüm: <a href="04-kablo-ekleme.html">Şekil 4.3 (izometrik)</a>.',
});
v.api.onMode = (m) => {
  for (const b of v.bar.querySelectorAll("[data-extra]")) b.setAttribute("aria-pressed", String(b.dataset.extra === m.id));
};
// Denetim: lehim bakır telleri sarar; iki bakır uç birbirine değer; soyulan kılıf soyulmadan önce bakırın üstündedir.
window.__audit = {
  allow: [["LEHIM", "P28-A"], ["LEHIM", "P28-B"], ["P28-A", "P28-B"], ["YALITIM", "P28-A"], ["YALITIM", "P28-B"]],
  poses: SPLICE_PHASES.map((m, i) => ({ name: m.name, do: (h) => h.model.settle(i) })),
};
`,
  },
];

for (const p of PAGES) {
  writeFileSync(join(VIS, p.file), page(p));
  console.log("yazıldı:", p.file);
}
