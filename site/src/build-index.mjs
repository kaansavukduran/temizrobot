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
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const card = (s) => {
  const hasDoc = existsSync(join(ROOT, "docs", `${s.doc}.md`));
  const figs = s.figs.filter((f) => existsSync(join(ROOT, f.png)) && existsSync(join(ROOT, f.html)));
  if (!hasDoc && !figs.length) return "";
  return `<section class="st" id="a${s.n}">
  <h2><span>AŞAMA ${s.n}</span> ${esc(s.t)}</h2>
  ${hasDoc ? `<p><a class="doc" href="docs/${s.doc}.html">Rehberi aç</a></p>` : ""}
  ${figs.length ? `<div class="figs">${figs.map((f) => `<a class="fig${f.html.includes("-3b") ? " q" : ""}" href="${f.html}"><div class="im"><img loading="lazy" src="${f.png}" alt="${esc(f.cap)}"></div><span>${esc(f.cap)}</span></a>`).join("")}</div>` : ""}
</section>`;
};

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Örümcek Temizlik Robotu · Rehber</title>
<link rel="icon" href="data:,">
<style>
:root { color-scheme: light dark; --bg: #f6f5f1; --fg: #1d1f22; --mut: #5d6168; --card: #ffffff; --line: #dedbd3; --acc: #b5502c; }
@media (prefers-color-scheme: dark) { :root { --bg: #15171a; --fg: #e8e6e1; --mut: #a2a6ad; --card: #1e2125; --line: #30343a; --acc: #e0794f; } }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; background: var(--bg); color: var(--fg); }
main { max-width: 1100px; margin: 0 auto; padding: 24px 16px 64px; }
h1 { font-size: 1.8rem; margin: 0 0 6px; }
.lead { color: var(--mut); margin: 0 0 20px; max-width: 70ch; }
.top { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 28px; }
.top a, a.doc { display: inline-block; padding: 7px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--fg); text-decoration: none; }
.top a:hover, a.doc:hover { border-color: var(--acc); }
.st { border-top: 1px solid var(--line); padding: 18px 0 8px; }
.st h2 { font-size: 1.2rem; margin: 0 0 8px; }
.st h2 span { color: var(--acc); font-size: .85rem; letter-spacing: .04em; margin-right: 6px; }
.figs { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; margin: 8px 0 12px; }
.fig { display: block; background: var(--card); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; color: var(--fg); text-decoration: none; }
.fig:hover { border-color: var(--acc); }
.fig .im { overflow: hidden; aspect-ratio: 16 / 10; background: #1b1d21; }
.fig img { display: block; width: 100%; height: 100%; object-fit: contain; background: #fff; }
.fig.q img { object-fit: cover; object-position: 50% 0; transform: scale(1.9); transform-origin: 50% 12%; background: none; }
.fig span { display: block; padding: 8px 10px; font-size: .9rem; color: var(--mut); }
footer { color: var(--mut); font-size: .85rem; margin-top: 32px; }
</style>
</head>
<body>
<main>
<h1>Örümcek Temizlik Robotu</h1>
<p class="lead">Evde kendi temizlik robotunu yapman için adım adım rehber. Her aşamada bir rehber ve etkileşimli 3B model var. Bir resme tıkla: 3B model açılır. Modeli parmağınla veya fareyle döndür. <b>Ayır</b> düğmesi parçaları ayırır. Bir parçaya tıkla: alttaki kart ne işe yaradığını ve nasıl yapıldığını gösterir.</p>
<nav class="top">
  <a href="docs/00-baslamadan-once.html">Başlamadan önce</a>
  <a href="docs/02-malzeme-listesi.html">Alışveriş listesi</a>
  <a href="docs/03-guvenlik.html">Güvenlik</a>
  <a href="https://github.com/kaansavukduran/temizrobot">Kaynak kod</a>
</nav>
${STAGES.map(card).filter(Boolean).join("\n")}
<footer>Bu sayfa <code>node site/src/build-index.mjs</code> komutuyla üretilir. Elle düzenleme.</footer>
</main>
</body>
</html>
`;
writeFileSync(join(ROOT, "index.html"), html);
console.log("yazıldı: index.html");
