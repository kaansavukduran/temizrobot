import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { catalog, packs, groups, version } from "./catalog.mjs";
import { frame } from "./frame.mjs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
mkdirSync("baski/paketler", { recursive: true });
const parts = catalog();
const packages = packs.map(([name, title, include]) => ({
  name,
  title,
  version,
  parts: parts.filter(include),
}));
execFileSync("python3", ["site/src/package.py"], { input: JSON.stringify(packages) });
writeFileSync("baski/katalog.json", JSON.stringify(parts, null, 2) + "\n");
writeFileSync(
  "visuals/3b/baski.js",
  "// node site/src/build-print.mjs\nexport const prints = " +
    JSON.stringify(
      parts.map(({ id, name, group, model }) => ({ id, name, group, model })),
      null,
      2,
    ) +
    ";\n",
);

const size = (p) => p.mm.map((v) => v.toLocaleString("tr-TR")).join(" × ") + " mm";
const settings = (p) => `${p.material} · %${p.infill} dolgu${p.walls ? " · " + p.walls + " duvar" : ""}`;
const packLinks = packages
  .slice(1)
  .map(
    (p) =>
      `<a download href="paketler/${p.name}.zip">${p.title}${p.parts.length ? " (" + p.parts.length + ")" : ""} ↓</a>`,
  )
  .join("\n");
const row = (
  p,
) => `<li id="${p.id}" data-part data-key="${p.group} ${p.id} ${p.model} ${p.name} ${p.material}" ${p.resin ? "data-resin" : ""}>
<div><h3>${p.name}</h3><code>${p.id}.stl</code><p>${size(p)} · 1 adet</p>
<a href="../visuals/13-govde-3b.html#${p.model}">Robotta göster</a> · <a href="../docs/13-govde.html#montaj-${p.step}">Adım 13.${p.step}</a></div>
<div><strong>Filament · ${settings(p)}</strong><p>Tablada ${p.face.toLocaleLowerCase("tr")} · Destek: ${p.support}</p>
${p.resin ? '<a href="rehber.html#recine">Reçine adayı · deneysel</a>' : ""}
${p.group === "G8" ? '<strong class="warn">Önce fırça göbeğini ölç. Bu model 5 mm içindir.</strong>' : ""}</div>
<div class="downloads"><button type="button" hidden data-preview="${p.id}" aria-label="${p.name} 3B önizleme">3B incele</button>
<a class="outline" download href="../${p.stl}" aria-label="${p.name} STL indir">STL indir ↓</a></div></li>`;

const body = `<section class="intro"><div><h1>Baskı dosyaları</h1>
<p>Bir robot için <b>40 parça</b>. Tüm seti indir veya aşağıdan yedek parçanı seç. Dosyalar milimetre cinsinden ve filament baskı yönünde.</p>
<div class="actions"><a class="btn" href="paketler/tum.zip" download>Tüm seti indir ↓ ZIP</a><a href="rehber.html">İlk baskım</a></div></div>
<aside><b>Yazıcın yok mu?</b><p>Parçaları bir atölyeye gönder veya iki plakayı kendin kes.</p><a href="rehber.html#hizmet">Sipariş ve kesim rehberi</a> · <a download href="../hardware/templates/sablonlar.pdf">A4 PDF</a></aside></section>
<details id="paketler"><summary>Grup paketleri ve düzenlenebilir CAD dosyaları</summary><div class="packs">${packLinks}</div></details>
<p class="note"><a href="rehber.html#surum">v${version}</a> · Dijital olarak denetlendi. Fiziksel baskı doğrulanmadı. Ayarlar filament için öneridir. <a href="rehber.html#recine">Reçine uyarıları</a> · <a href="LISANS.txt">Kişisel ve eğitim amaçlı kullanım</a></p>
<div class="search" hidden><label>Parça bul<input type="search" placeholder="Örn. G3, tampon, PETG"></label>
<label>Üretim yöntemi<select><option value="">Filament · tümü</option><option value="resin">Reçine adayları</option></select></label><output aria-live="polite"></output></div>
<nav class="jump" aria-label="Parça grupları">${groups.map((g, i) => `<a href="#G${i + 1}">G${i + 1} ${g}</a>`).join("")}</nav>
${groups
  .map(
    (g, i) =>
      `<section class="family" id="G${i + 1}"><h2><span>G${i + 1}</span> ${g}</h2><ul>${parts
        .filter((p) => p.group === "G" + (i + 1))
        .map(row)
        .join("\n")}</ul></section>`,
  )
  .join("\n")}
<dialog id="preview" aria-labelledby="piece"><form method="dialog"><h2 id="piece"></h2><button>Kapat</button></form>
<div id="viewport"></div><p id="info" role="status"></p><div class="actions"><button type="button" id="direction">Montaj yönüne geç</button><a id="save" download>STL indir ↓</a></div></dialog>
<script type="importmap">{"imports":{"three":"../visuals/3b/vendor/three/three.module.min.js"}}</script>
<script type="module" src="../site/preview.js"></script>`;
writeFileSync("baski/index.html", frame("Baskı dosyaları", body, "../", "baski"));
const doc = "docs/13-govde.md";
const table = parts
  .map((p) => `| [${p.id}](../baski/#${p.id}) | ${settings(p)} | ${p.face} | ${p.support} | ${size(p)} |`)
  .join("\n");
writeFileSync(
  doc,
  readFileSync(doc, "utf8").replace(
    /## Baskı ayarları[\s\S]*?(?=## Yazıcı yoksa)/,
    `## Baskı ayarları

[40 parçayı indir](../baski/) · [Filament ve reçine rehberi](../baski/rehber.html)

Filament için başlangıç önerisi 0,4 mm meme ve 0,2 mm katmandır. Her dosyadan bir adet bas. Ölçek %100 olsun. Baskı süresi ve malzeme miktarını kendi dilimleyicinde kontrol et. Fiziksel baskı doğrulanmadı.

v2.0.1 öncesinde indirdiysen taban, ara kat ve tampon dosyalarını yenile. Eski sürümde iki yarı arasında boşluk vardı. Tamponun üst kenarı tablaya gelsin. Kılavuz dillerinin ve plaka çıkıntılarının altında destek olduğunu katman önizlemesinde kontrol et.

<!-- node site/src/build-print.mjs -->
| Dosya | Öneri | Tabladaki yüz | Destek | Ölçü |
|---|---|---|---|---|
${table}

G8 dosyasını basmadan önce fırça göbeğini ölç. Çap 5 mm değilse Adım 13.2'yi oku.

`,
  ),
);
writeFileSync(
  "baski/rehber.html",
  frame("Üretim rehberi", readFileSync("site/src/print-guide.tmpl", "utf8"), "../", "baski"),
);
