// Bağlantı ve görsel denetimi (AŞAMA 19). Kullanım: node site/src/check-links.mjs
// Rehberdeki (docs/*.md, README.md, CREDITS.md, index.html) ve figürlerdeki (visuals/*.html) göreli bağlantıları
// dosya sistemine karşı dener. Dış bağlantılar (https://) denenmez. Her eksik dosya bir hata satırıdır.
// GitHub Pages .md bağlantısını .html sayfasına çevirir (jekyll-relative-links). .md dosyası olan .html hedefi de geçerlidir.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const files = [
  ...readdirSync(join(ROOT, "docs")).filter((f) => f.endsWith(".md")).map((f) => join(ROOT, "docs", f)),
  ...["README.md", "CREDITS.md", "index.html", "baski/index.html", "baski/rehber.html", "_layouts/default.html"].map((f) => join(ROOT, f)).filter(existsSync),
  ...readdirSync(join(ROOT, "visuals")).filter((f) => f.endsWith(".html")).map((f) => join(ROOT, "visuals", f)),
];

const md = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const attr = /\b(?:href|src)\s*=\s*"([^"]+)"/g;
let checked = 0, images = 0;
const errors = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const targets = [];
  if (file.endsWith(".md")) for (const m of text.matchAll(md)) targets.push([m[1], m[0].startsWith("!")]);
  for (const m of text.matchAll(attr)) targets.push([m[1], /<img[^>]*$/.test(text.slice(Math.max(0, m.index - 200), m.index))]);
  for (const [raw, isImg] of targets) {
    if (/^(https?:|mailto:|data:|#|javascript:)/.test(raw) || raw.includes("{{") || raw.includes("${")) continue;
    const path = decodeURI(raw.split("#")[0].split("?")[0]);
    if (!path) continue;
    let target = path.startsWith("/") ? join(ROOT, path.replace(/^\/temizrobot\//, "/").slice(1)) : resolve(dirname(file), path);
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, existsSync(join(target, "index.html")) ? "index.html" : "README.md");
    checked++;
    if (isImg) images++;
    // Jekyll her .md dosyasından aynı adlı .html sayfası üretir.
    if (!existsSync(target) && target.endsWith(".html") && existsSync(target.replace(/\.html$/, ".md"))) target = target.replace(/\.html$/, ".md");
    if (!existsSync(target)) errors.push(`${relative(ROOT, file)}: ${raw} → yok`);
    else if (isImg && statSync(target).size < 100) errors.push(`${relative(ROOT, file)}: ${raw} → dosya boş`);
  }
}

for (const e of errors) console.log("HATA:", e);
console.log(`${files.length} dosya, ${checked} göreli bağlantı (${images} görsel) denetlendi.`);
console.log(errors.length ? `KALDI: ${errors.length} kırık bağlantı.` : "GEÇTİ: kırık bağlantı yok.");
process.exit(errors.length ? 1 : 0);
