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
  readout: "P01–P32 · G1–G6",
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
];

for (const p of PAGES) {
  writeFileSync(join(VIS, p.file), page(p));
  console.log("yazıldı:", p.file);
}
