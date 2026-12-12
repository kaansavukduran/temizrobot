// GitHub Pages açılış sayfası: aşamalar, figür önizlemeleri ve 3B model linkleri.
// Kullanım: node site/src/build-index.mjs  →  index.html (depo kökü)
// Pages kökten yayınlar. index.html, README.md yerine açılış sayfası olur.
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { PAGES, IMPORTMAP } from "../../visuals/src/build-q.mjs";
import { frame } from "./frame.mjs";
import { course } from "./lessons.mjs";
import { PARTS } from "../../visuals/src/parts.mjs";
import { catalog } from "./catalog.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const v = (png, html, cap) => ({ png: `visuals/png/${png}`, html: `visuals/${html}`, cap });

const STAGES = [
  { n: 0, t: "Başlamadan önce", doc: "00-baslamadan-once", figs: [] },
  {
    n: 1,
    t: "Robotun anatomisi",
    doc: "01-robot-anatomisi",
    figs: [
      v("01-robot-3b.png", "01-robot-3b.html", "Bütün robot, 3B. Parçala ve parçaya tıkla."),
      v("01-robot-anatomisi.png", "01-robot-anatomisi.html", "Patlatılmış izometrik figür."),
      v("01-blok-sema.png", "01-blok-sema.html", "Güç ve sinyal blok şeması."),
    ],
  },
  { n: 2, t: "Malzeme ve alet listesi", doc: "02-malzeme-listesi", figs: [] },
  { n: 3, t: "Güvenlik ve çalışma alanı", doc: "03-guvenlik", figs: [] },
  {
    n: 4,
    t: "Lehim dersi",
    doc: "04-lehim-dersi",
    figs: [
      v("04-lehim-noktasi-3b.png", "04-lehim-noktasi-3b.html", "Lehim noktası, 3B."),
      v("04-lehim-kalite-3b.png", "04-lehim-kalite-3b.html", "İyi ve kötü lehim, 3B."),
      v("04-kablo-ekleme-3b.png", "04-kablo-ekleme-3b.html", "Kablo ekleme, 3B."),
    ],
  },
  {
    n: 5,
    t: "Multimetre ve ilk program",
    doc: "05-multimetre-ve-ilk-program",
    figs: [v("05-multimetre-3b.png", "05-multimetre-3b.html", "Multimetre ile ölçüm, 3B.")],
  },
  {
    n: 6,
    t: "Güç sistemi",
    doc: "06-guc-sistemi",
    figs: [v("06-guc-sistemi.png", "06-guc-sistemi-3b.html", "Güç kartı ve kablo yolu, 3B.")],
  },
  {
    n: 7,
    t: "Tekerlek motorları",
    doc: "07-motorlar",
    figs: [v("07-motorlar.png", "07-motorlar-3b.html", "Kontrol kartı ve motorlar, 3B.")],
  },
  {
    n: 8,
    t: "Enkoder ve düz gitme",
    doc: "08-enkoder",
    figs: [v("08-enkoder.png", "08-enkoder-3b.html", "Enkoder kabloları, 3B.")],
  },
  {
    n: 9,
    t: "Mesafe sensörleri",
    doc: "09-mesafe-sensorleri",
    figs: [v("09-mesafe-sensorleri.png", "09-mesafe-sensorleri-3b.html", "Üç mesafe sensörü, 3B.")],
  },
  {
    n: 10,
    t: "Uçurum sensörü ve tampon",
    doc: "10-ucurum-ve-tampon",
    figs: [
      v(
        "10-ucurum-ve-tampon.png",
        "10-ucurum-ve-tampon-3b.html",
        "Uçurum sensörleri ve tampon switch'leri, 3B.",
      ),
    ],
  },
  {
    n: 11,
    t: "Pil ölçümü",
    doc: "11-pil-olcumu",
    figs: [v("11-pil-olcumu.png", "11-pil-olcumu-3b.html", "Pil voltaj bölücüsü, 3B.")],
  },
  {
    n: 12,
    t: "Fan ve yan fırça",
    doc: "12-fan-ve-firca",
    figs: [v("12-fan-ve-firca-3b.png", "12-fan-ve-firca-3b.html", "MOSFET kanalları, fan ve fırça, 3B.")],
  },
  {
    n: 13,
    t: "Gövde tasarımı ve üretimi",
    doc: "13-govde",
    figs: [v("13-govde-3b.png", "13-govde-3b.html", "Gövde parçaları, 3B.")],
  },
  {
    n: 14,
    t: "Ana devre kartı ve montaj",
    doc: "14-ana-kart-ve-montaj",
    figs: [v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Kartlar, kablo demetleri ve gövde montajı, 3B.")],
  },
  {
    n: 15,
    t: "Ana yazılım (davranış)",
    doc: "15-ana-yazilim",
    figs: [
      v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Monte robot, yeni sensör ve teker yerleşimi, 3B."),
    ],
  },
  {
    n: 16,
    t: "Telefon kontrol sayfası",
    doc: "16-telefon-sayfasi",
    figs: [
      v("16-telefon-sayfasi.png", "png/16-telefon-sayfasi.png", "Telefondaki kontrol sayfası, koyu tema."),
    ],
  },
  {
    n: 17,
    t: "Örümcek kabuğu ve bacaklar",
    doc: "17-orumcek-kabugu",
    figs: [
      v(
        "17-orumcek-kabugu-3b.png",
        "17-orumcek-kabugu-3b.html",
        "Kabuk, bacaklar ve sensör görüş konileri, 3B.",
      ),
      v("17-servo-3b.png", "17-servo-3b.html", "İsteğe bağlı servo bağlantısı, 3B."),
    ],
  },
  {
    n: 18,
    t: "Kalibrasyon, test parkuru, sorun giderme",
    doc: "18-test-ve-sorun-giderme",
    figs: [
      v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Monte robot: sorun ararken parçanın yerini bul, 3B."),
    ],
  },
  {
    n: 19,
    t: "Bakım ve yayın",
    doc: "19-bakim",
    figs: [v("01-robot-3b.png", "01-robot-3b.html", "Bütün robot: paspas, fırça, hazne ve sensörler, 3B.")],
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// Düz figürün koyu sürümü varsa varsayılan bağlantı odur. Açık temada betik data-acik adresine geçer.
const koyu = (h) => {
  const k = h.replace(/\.html$/, "-koyu.html");
  return !h.includes("-3b") && existsSync(join(ROOT, k)) ? k : h;
};

const chapters = [
  [0, 3, "Hazırlık ve malzemeler"],
  [4, 12, "Elektroniği öğren"],
  [13, 13, "Gövdeyi üret"],
  [14, 14, "Robotu birleştir"],
  [15, 16, "Yazılımı yükle"],
  [17, 19, "Test et ve kullan"],
];
process.chdir(ROOT);
const hints = [
  "Önce çalışma alanını hazırla ve rehberin nasıl kullanıldığını öğren.",
  "Robotu 3B modelde aç. Motorları, sensörleri ve hava yolunu bul.",
  "Alışverişten önce parça kodlarını ve gerekli aletleri kontrol et.",
  "Pil, lehim ve dönen parçalar için güvenlik kurallarını oku.",
  "Deneme kartında lehim yap ve bağlantılarını kontrol et.",
  "Ölçü aletini tanı ve ilk deneme programını karta yükle.",
  "Güç bağlantılarını kur ve çıkış gerilimini ölç.",
  "Sağ ve sol motorların dönüş yönlerini kontrol et.",
  "Tekerleklerin dönüşünü say ve düz gidişi ayarla.",
  "Ön ve yan sensörlerin ölçtüğü uzaklıkları karşılaştır.",
  "Kenar algılamayı ve tampon anahtarlarını ayrı ayrı dene.",
  "Pil gerilimini ölç ve yazılımın gösterdiği değerle karşılaştır.",
  "Emiş fanını ve yan fırçayı sırayla dene.",
  "Baskı dosyalarını indir, parçaları hazırla ve gövdeyi kur.",
  "Modülleri ana karta bağla ve bağlantıları denetle.",
  "Robotun temizleme programını karta yükle.",
  "Telefonu robota bağla ve kumandayı dene.",
  "Kabuğu ve sekiz süs bacağını tak.",
  "Sensörleri ayarla ve robotu test parkurunda dene.",
  "Temizlik sonrası bakımı ve son kontrolleri öğren.",
];
const card = (s) => {
  const fig = s.figs
    .map(
      (f) =>
        `<a class="figure" href="${koyu(f.html)}" data-acik="${f.html}" data-koyu="${koyu(f.html)}"><img src="${f.png}" loading="lazy" alt=""><span>${esc(f.cap)}</span></a>`,
    )
    .join("");
  return `<li id="a${s.n}" data-hint="${hints[s.n]}" data-key="${s.t} ${s.n} ${s.figs.map((f) => f.cap).join(" ")}">
<div class="stage"><span class="num">${String(s.n).padStart(2, "0")}</span><a href="docs/${s.doc}.html">${s.t}</a>
<label hidden><input type="checkbox" data-done="${s.n}" aria-label="${s.t} tamamlandı">Tamam</label></div>
${fig ? `<div class="figs">${fig}</div>` : ""}</li>`;
};
const list = chapters
  .map(
    ([start, end, title]) => `<section class="chapter" id="bolum-${start}"><h3>${title}</h3>
<ol>${STAGES.slice(start, end + 1)
      .map(card)
      .join("\n")}</ol></section>`,
  )
  .join("");
const matches = [
  ...PARTS.map((p) => [p.code, p.name, "docs/02-malzeme-listesi.html#" + p.code.toLowerCase()]),
  ...catalog().map((p) => [p.group, p.name, "baski/#" + p.id]),
];
const body = `<section class="hero">
<div><h1>Örümcek<br>Temizlik Robotu</h1>
<p>Parçaları tanı, gövdeyi bas ve kendi robotunu kur. İlk kez lehim yapıyorsan da adım adım ilerleyebilirsin.</p>
<div class="actions"><a class="btn" href="docs/00-baslamadan-once.html">Yapmaya başla →</a><a href="baski/">Baskı dosyaları ↓</a></div></div>
<a class="heroArt" href="visuals/01-robot-3b.html"><img width="1440" height="1080" src="site/robot.webp" loading="lazy" alt="Örümcek kabuklu, tekerlekli robot"><span>3B olarak incele →</span></a>
</section>
<div class="quick"><a href="docs/03-guvenlik.html">Güvenlik</a><a href="baski/rehber.html">İlk baskım</a><a href="baski/rehber.html#hizmet">Yazıcım yok</a><a href="docs/16-telefon-sayfasi.html">Telefon kumandası</a><a href="docs/18-test-ve-sorun-giderme.html">Sorun giderme</a></div>
<div id="rehber" class="sectionTitle"><h2>Yapım rehberi</h2>
<div class="search" hidden><label><span class="sr">Aşama veya parça ara</span><input type="search" placeholder="Aşama, parça veya kod ara"></label><output aria-live="polite"></output></div></div>
<div id="progress" hidden><progress value="0" max="20" aria-label="Tamamlanan aşamalar"></progress><span></span><a></a></div>
<ul class="results" hidden>${matches.map(([code, name, url]) => `<li data-key="${esc(code + " " + name).replaceAll('"', "&quot;")}"><a href="${url}">${code} · ${esc(name)}</a></li>`).join("")}</ul>
<div class="guide"><nav aria-label="Bölümler">${chapters.map(([n, , t]) => `<a href="#bolum-${n}">${t}</a>`).join("")}</nav>
<div>${list}</div></div>`;
// Kullanıcı bir aşamaya geçtiğinde yalnızca o sahnenin kurucusunu yükle.
const loaders = PAGES.map(({ file, imports, build, opts }) => {
  const lazy = imports.replace(
    /import (\{[^}]+\}) from "\.\/3b\/([^"]+)";/g,
    'const $1 = await import("../visuals/3b/$2");',
  );
  if (/^import /m.test(lazy)) throw Error(file + " için sahne yükleyicisi oluşturulamadı");
  return `  "${file}": async (restoreWires) => {
    ${lazy.replaceAll("\n", "\n    ")}
    return toParts(${build}, { restoreWires, ...${opts} });
  }`;
});
writeFileSync(
  join(ROOT, "site/scenes.js"),
  `// Üretildi: node site/src/build-index.mjs
export const scenes = {
${loaders.join(",\n")}
};
`,
);
const lessons = course(
  STAGES,
  PAGES.map((p) => p.file),
  (doc) => readFileSync(join(ROOT, "docs", doc + ".md"), "utf8"),
);
writeFileSync(
  join(ROOT, "site/steps.js"),
  `// Üretildi: node site/src/build-index.mjs
window.lessons = [
${lessons.map((stage) => "  [\n" + stage.map((row) => "    " + JSON.stringify(row)).join(",\n") + "\n  ]").join(",\n")}
];
`,
);
const head = '<script defer src="site/steps.js"></script>\n' + IMPORTMAP.replaceAll("./3b/", "./visuals/3b/");
writeFileSync(
  join(ROOT, "index.html"),
  frame("Yapım rehberi", body).replace("<script defer", head + "\n<script defer"),
);
