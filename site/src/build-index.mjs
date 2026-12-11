// GitHub Pages açılış sayfası: aşamalar, figür önizlemeleri ve 3B model linkleri.
// Kullanım: node site/src/build-index.mjs  →  index.html (depo kökü)
// Pages kökten yayınlar. index.html, README.md yerine açılış sayfası olur.
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const v = (png, html, cap) => ({ png: `visuals/png/${png}`, html: `visuals/${html}`, cap });

const STAGES = [
  { n: 0, t: "Başlamadan önce", doc: "00-baslamadan-once", figs: [] },
  { n: 1, t: "Robotun anatomisi", doc: "01-robot-anatomisi", figs: [
    v("01-robot-3b.png", "01-robot-3b.html", "Bütün robot, 3B. Parçala ve parçaya tıkla."),
    v("01-robot-anatomisi.png", "01-robot-anatomisi.html", "Patlatılmış izometrik figür."),
    v("01-blok-sema.png", "01-blok-sema.html", "Güç ve sinyal blok şeması.")] },
  { n: 2, t: "Malzeme ve alet listesi", doc: "02-malzeme-listesi", figs: [] },
  { n: 3, t: "Güvenlik ve çalışma alanı", doc: "03-guvenlik", figs: [] },
  { n: 4, t: "Lehim dersi", doc: "04-lehim-dersi", figs: [
    v("04-lehim-noktasi-3b.png", "04-lehim-noktasi-3b.html", "Lehim noktası, 3B."),
    v("04-lehim-kalite-3b.png", "04-lehim-kalite-3b.html", "İyi ve kötü lehim, 3B."),
    v("04-kablo-ekleme-3b.png", "04-kablo-ekleme-3b.html", "Kablo ekleme, 3B.")] },
  { n: 5, t: "Multimetre ve ilk program", doc: "05-multimetre-ve-ilk-program", figs: [
    v("05-multimetre-3b.png", "05-multimetre-3b.html", "Multimetre ile ölçüm, 3B.")] },
  { n: 6, t: "Güç sistemi", doc: "06-guc-sistemi", figs: [v("06-guc-sistemi.png", "06-guc-sistemi-3b.html", "Güç kartı ve kablo yolu, 3B.")] },
  { n: 7, t: "Tekerlek motorları", doc: "07-motorlar", figs: [v("07-motorlar.png", "07-motorlar-3b.html", "Kontrol kartı ve motorlar, 3B.")] },
  { n: 8, t: "Enkoder ve düz gitme", doc: "08-enkoder", figs: [v("08-enkoder.png", "08-enkoder-3b.html", "Enkoder kabloları, 3B.")] },
  { n: 9, t: "Mesafe sensörleri", doc: "09-mesafe-sensorleri", figs: [v("09-mesafe-sensorleri.png", "09-mesafe-sensorleri-3b.html", "Üç mesafe sensörü, 3B.")] },
  { n: 10, t: "Uçurum sensörü ve tampon", doc: "10-ucurum-ve-tampon", figs: [v("10-ucurum-ve-tampon.png", "10-ucurum-ve-tampon-3b.html", "Uçurum sensörleri ve tampon switch'leri, 3B.")] },
  { n: 11, t: "Pil ölçümü", doc: "11-pil-olcumu", figs: [v("11-pil-olcumu.png", "11-pil-olcumu-3b.html", "Pil voltaj bölücüsü, 3B.")] },
  { n: 12, t: "Fan ve yan fırça", doc: "12-fan-ve-firca", figs: [v("12-fan-ve-firca-3b.png", "12-fan-ve-firca-3b.html", "MOSFET kanalları, fan ve fırça, 3B.")] },
  { n: 13, t: "Gövde tasarımı ve üretimi", doc: "13-govde", figs: [v("13-govde-3b.png", "13-govde-3b.html", "Gövde parçaları, 3B.")] },
  { n: 14, t: "Ana devre kartı ve montaj", doc: "14-ana-kart-ve-montaj", figs: [v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Kartlar, kablo demetleri ve gövde montajı, 3B.")] },
  { n: 15, t: "Ana yazılım (davranış)", doc: "15-ana-yazilim", figs: [v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Monte robot, yeni sensör ve teker yerleşimi, 3B.")] },
  { n: 16, t: "Telefon kontrol sayfası", doc: "16-telefon-sayfasi", figs: [v("16-telefon-sayfasi.png", "png/16-telefon-sayfasi.png", "Telefondaki kontrol sayfası, koyu tema.")] },
  { n: 17, t: "Örümcek kabuğu ve bacaklar", doc: "17-orumcek-kabugu", figs: [v("17-orumcek-kabugu-3b.png", "17-orumcek-kabugu-3b.html", "Kabuk, bacaklar ve sensör görüş konileri, 3B."), v("17-servo-3b.png", "17-servo-3b.html", "İsteğe bağlı servo bağlantısı, 3B.")] },
  { n: 18, t: "Kalibrasyon, test parkuru, sorun giderme", doc: "18-test-ve-sorun-giderme", figs: [v("14-ana-kart-3b.png", "14-ana-kart-3b.html", "Monte robot: sorun ararken parçanın yerini bul, 3B.")] },
  { n: 19, t: "Bakım ve yayın", doc: "19-bakim", figs: [v("01-robot-3b.png", "01-robot-3b.html", "Bütün robot: paspas, fırça, hazne ve sensörler, 3B.")] },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// Düz figürün koyu sürümü varsa varsayılan bağlantı odur. Açık temada betik data-acik adresine geçer.
const koyu = (h) => { const k = h.replace(/\.html$/, "-koyu.html"); return !h.includes("-3b") && existsSync(join(ROOT, k)) ? k : h; };

const card = (s) => {
  const hasDoc = existsSync(join(ROOT, "docs", `${s.doc}.md`));
  const figs = s.figs.filter((f) => existsSync(join(ROOT, f.png)) && existsSync(join(ROOT, f.html)));
  if (!hasDoc && !figs.length) return "";
  const title = hasDoc ? `<a href="docs/${s.doc}.html">${esc(s.t)}</a>` : esc(s.t);
  return `<li class="st" id="a${s.n}">
  <div class="no">${String(s.n).padStart(2, "0")}</div>
  <div class="body">
    <h2>${title}</h2>
    ${figs.length ? `<div class="figs">${figs.map((f) => `<a class="fig${f.html.includes("-3b") ? " q" : ""}" href="${koyu(f.html)}"${koyu(f.html) !== f.html ? ` data-acik="${f.html}" data-koyu="${koyu(f.html)}"` : ""}><span class="im"><img loading="lazy" src="${f.png}" alt="${esc(f.cap)}"></span><span class="cap">${esc(f.cap)}</span></a>`).join("")}</div>` : ""}
  </div>
</li>`;
};

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Örümcek Temizlik Robotu · Rehber</title>
<link rel="icon" href="data:,">
<link rel="preload" href="site/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try { if (localStorage.getItem("tema") === "light") document.documentElement.dataset.theme = "light"; } catch (e) {}</script>
<link rel="stylesheet" href="site/tema.css">
<style>
* { box-sizing: border-box; }
body { margin: 0; font: var(--fs-1)/var(--lh-body) var(--font-sans); background: var(--color-bg); color: var(--color-text); }
a { color: inherit; }
main { max-width: 1080px; margin: 0 auto; padding: var(--space-8) var(--space-4) var(--space-12); }
header { border-bottom: 2px solid var(--color-line-strong); padding-bottom: var(--space-6); margin-bottom: var(--space-2); }
h1 { font-size: var(--fs-4); line-height: var(--lh-head); font-weight: 600; margin: 0 0 var(--space-3); letter-spacing: -0.01em; }
.lead { color: var(--color-muted); max-width: var(--measure); margin: 0 0 var(--space-6); }
.acts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-6); }
.btn { display: inline-block; padding: var(--space-3) var(--space-6); background: var(--color-accent); color: var(--color-accent-text); font-weight: 600; text-decoration: none; border-radius: var(--radius-2); min-height: 44px; }
.btn:hover { filter: brightness(1.08); }
.acts .link { color: var(--color-text); text-underline-offset: 3px; text-decoration-thickness: 1px; padding: var(--space-2) 0; }
.acts .link:hover { color: var(--color-accent); }
ol.stages { list-style: none; margin: 0; padding: 0; }
.st { display: grid; grid-template-columns: 56px 1fr; gap: var(--space-4); padding: var(--space-6) 0; border-bottom: var(--line-1) solid var(--color-line); }
.no { font: var(--fs-2)/1 var(--font-mono); color: var(--color-accent); padding-top: 4px; }
.st h2 { font-size: var(--fs-2); line-height: var(--lh-head); font-weight: 600; margin: 0 0 var(--space-3); }
.st h2 a { text-decoration: none; }
.st h2 a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; color: var(--color-accent); }
.figs { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--space-4); }
.fig { display: block; text-decoration: none; }
.fig .im { display: block; overflow: hidden; aspect-ratio: 16 / 10; border: var(--line-1) solid var(--color-line); border-radius: var(--radius-1); background: var(--color-figure); }
.fig img { display: block; width: 100%; height: 100%; object-fit: contain; background: #fff; transition: transform var(--dur-1) var(--ease); }
.fig.q img { object-fit: cover; object-position: 50% 0; transform: scale(2.4); transform-origin: 50% 20%; background: none; }
.fig:hover .im { border-color: var(--color-accent); }
.fig .cap { display: block; font-size: var(--fs-0); color: var(--color-muted); padding-top: var(--space-2); }
.fig:hover .cap { color: var(--color-text); }
.top { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); }
.tema { font: inherit; font-size: var(--fs-0); color: var(--color-text); background: none; border: var(--line-1) solid var(--color-line); border-radius: var(--radius-2); padding: var(--space-2) var(--space-3); min-height: 44px; cursor: pointer; white-space: nowrap; }
.tema:hover { border-color: var(--color-accent); }
.tema:focus-visible, a:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
footer { color: var(--color-muted); font-size: var(--fs-0); margin-top: var(--space-8); max-width: var(--measure); }
footer code { font-family: var(--font-mono); }
@media (max-width: 560px) { .st { grid-template-columns: 1fr; gap: var(--space-2); } h1 { font-size: var(--fs-3); } }
</style>
</head>
<body>
<main>
<header>
<div class="top"><h1>Örümcek Temizlik Robotu</h1><button type="button" id="tema" class="tema" aria-pressed="false">Açık tema</button></div>
<p class="lead">Evde kendi temizlik robotunu yapman için adım adım rehber. Her aşamada bir rehber ve bir 3B model var. Bir resme dokun: 3B model açılır. Modeli parmağınla döndür. <b>Ayır</b> düğmesi parçaları ayırır. Bir parçaya dokun: alttaki kart ne işe yaradığını ve nasıl yapıldığını gösterir.</p>
<div class="acts">
  <a class="btn" href="docs/00-baslamadan-once.html">AŞAMA 0'dan başla</a>
  <a class="link" href="docs/02-malzeme-listesi.html">Alışveriş listesi</a>
  <a class="link" href="docs/03-guvenlik.html">Güvenlik kuralları</a>
  <a class="link" href="https://github.com/kaansavukduran/temizrobot">Kaynak kod</a>
</div>
</header>
<ol class="stages">
${STAGES.map(card).filter(Boolean).join("\n")}
</ol>
<footer>
<p>Yazı tipi: IBM Plex Sans ve IBM Plex Mono, SIL Open Font License 1.1. 3B çizim: three.js (MIT). Ayrıntı: <a href="https://github.com/kaansavukduran/temizrobot/blob/HEAD/CREDITS.md">CREDITS.md</a>.</p>
<p>Bu sayfa <code>node site/src/build-index.mjs</code> komutuyla üretilir. Elle düzenleme.</p>
</footer>
</main>
<script>
(() => {
  const b = document.getElementById("tema"), r = document.documentElement;
  const yaz = () => { const acik = r.dataset.theme === "light"; b.textContent = acik ? "Koyu tema" : "Açık tema"; b.setAttribute("aria-pressed", String(acik));
    document.querySelectorAll("a[data-acik]").forEach((a) => { a.href = acik ? a.dataset.acik : a.dataset.koyu; }); };
  b.addEventListener("click", () => {
    if (r.dataset.theme === "light") delete r.dataset.theme; else r.dataset.theme = "light";
    try { localStorage.setItem("tema", r.dataset.theme === "light" ? "light" : "dark"); } catch (e) {}
    yaz();
  });
  yaz();
})();
</script>
</body>
</html>
`;
writeFileSync(join(ROOT, "index.html"), html);
console.log("yazıldı: index.html");
