// Parça kodu tutarlılık denetimi (AŞAMA 1 kabul ölçütü).
// Çalıştır: node visuals/src/check-codes.mjs
// Kontrol eder:
//   1. PLAN.md B2 tablosundaki P01–P32 adları parts.mjs ile aynı mı?
//   2. Şekil 1 (visuals/01-robot-anatomisi.html) her P kodunu çizimde ve listede içeriyor mu?
//   3. docs/01-robot-anatomisi.md her P kodunu ve B2 adını içeriyor mu?
//   4. hardware/bom.csv B2 tablosu ile birebir aynı mı? (kod, ad, adet, not; isteğe bağlı satır dahil)
// Bir hata varsa çıkış kodu 1 olur.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PARTS, BODY } from "./parts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const errors = [];

// 1. PLAN.md B2
const plan = read("PLAN.md");
const b2 = plan.slice(plan.indexOf("### B2."), plan.indexOf("### B3."));
const rows = [...b2.matchAll(/^\| (P\d\d) \| ([^|]+) \| ([^|]+) \|/gm)].map((m) => ({ code: m[1], name: m[2].trim(), qty: m[3].trim() }));
if (rows.length !== 32) errors.push(`PLAN.md B2: 32 satır bekleniyordu, ${rows.length} bulundu`);
for (const row of rows) {
  const part = PARTS.find((p) => p.code === row.code);
  if (!part) errors.push(`${row.code}: parts.mjs içinde yok`);
  else {
    if (part.name !== row.name) errors.push(`${row.code}: ad farklı. B2 "${row.name}" · parts.mjs "${part.name}"`);
    if (part.qty !== row.qty) errors.push(`${row.code}: adet farklı. B2 "${row.qty}" · parts.mjs "${part.qty}"`);
  }
}

// 2. Şekil 1
const fig = read("visuals/01-robot-anatomisi.html");
for (const p of [...PARTS, ...BODY]) {
  if (!fig.includes(`class="pt" data-code="${p.code}"`)) errors.push(`${p.code}: Şekil 1 çiziminde yok`);
  if (!fig.includes(`data-pick="${p.code}"`)) errors.push(`${p.code}: Şekil 1 kod listesinde yok`);
}

// 3. Rehber metni
const doc = read("docs/01-robot-anatomisi.md");
for (const p of [...PARTS, ...BODY]) {
  if (!doc.includes(`| ${p.code} | ${p.name} |`)) errors.push(`${p.code}: docs/01 tablosunda "${p.name}" adıyla yok`);
}

// 4. hardware/bom.csv
const parseCsv = (text) => {
  const out = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); out.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
};
const b2All = [...b2.matchAll(/^\| (P\d\d|İsteğe bağlı) \| ([^|]+) \| ([^|]+) \|[ ]*([^|]*?)[ ]*\|/gm)].map((m) => [m[1], m[2].trim(), m[3].trim(), m[4].trim()]);
const csv = parseCsv(read("hardware/bom.csv").replace(/^\ufeff/, ""));
const head = csv[0];
const bom = csv.slice(1).filter((r) => r.length > 1).map((r) => [r[0], r[1], r[2], r[3]]);
if (head.slice(0, 4).join(",") !== "kod,ad,adet,not") errors.push(`bom.csv başlığı beklenmiyor: ${head.slice(0, 4).join(",")}`);
for (const need of ["gorev", "arama_anahtar_kelimesi", "alternatif"]) if (!head.includes(need)) errors.push(`bom.csv: "${need}" sütunu yok`);
if (bom.length !== b2All.length) errors.push(`bom.csv: ${b2All.length} satır bekleniyordu, ${bom.length} bulundu`);
b2All.forEach((want, i) => {
  const got = bom[i] || [];
  if (want.join(" | ") !== got.join(" | ")) errors.push(`bom.csv satır ${i + 1}: B2 "${want.join(" | ")}" · CSV "${got.join(" | ")}"`);
});

// 5. docs/03-guvenlik.md: her kural tek cümle, en çok 20 sözcük; pil bölümü ilk kural bölümü
const sec = read("docs/03-guvenlik.md");
const rules = [...sec.matchAll(/^- \*\*([A-Z]{2})-(\d\d)\*\* · (.+)$/gm)].map((m) => ({ pre: m[1], id: `${m[1]}-${m[2]}`, text: m[3].trim() }));
const ruleIds = new Set();
for (const r of rules) {
  if (ruleIds.has(r.id)) errors.push(`docs/03: ${r.id} iki kez var`);
  ruleIds.add(r.id);
  const ends = (r.text.match(/[.!?](?=\s|$)/g) || []).length;
  if (ends !== 1 || !/[.!?]$/.test(r.text)) errors.push(`docs/03: ${r.id} tek cümle değil: "${r.text}"`);
  const words = r.text.replace(/\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
  if (words > 20) errors.push(`docs/03: ${r.id} ${words} sözcük (en çok 20)`);
}
const firstSec = (sec.match(/^## (.+)$/m) || [])[1] || "";
if (!/Lityum pil/.test(firstSec)) errors.push(`docs/03: ilk bölüm pil bölümü değil: "${firstSec}"`);
if (rules[0]?.pre !== "LP") errors.push("docs/03: ilk kural LP değil");
for (const [pre, n] of Object.entries(rules.reduce((a, r) => ((a[r.pre] = (a[r.pre] || 0) + 1), a), {}))) {
  for (let i = 1; i <= n; i++) if (!ruleIds.has(`${pre}-${String(i).padStart(2, "0")}`)) errors.push(`docs/03: ${pre}-${String(i).padStart(2, "0")} eksik`);
}
for (const m of sec.matchAll(/\b([A-Z]{2}-\d\d)\b/g)) if (!ruleIds.has(m[1])) errors.push(`docs/03: ${m[1]} metinde geçiyor ama kural yok`);

// 6. Rehber adımları: her "## Adım" bölümü beş parçayı taşır. Linklenen figür dosyaları vardır.
let stepCount = 0;
for (const f of readdirSync(join(ROOT, "docs")).filter((n) => /^\d\d-.*\.md$/.test(n))) {
  const text = read(`docs/${f}`);
  const parts = text.split(/^## /m).slice(1).filter((x) => x.startsWith("Adım "));
  for (const sec of parts) {
    stepCount++;
    const title = sec.split("\n")[0];
    for (const need of ["GEREKENLER", "BAŞARI KONTROLÜ", "OLMAZSA", "NEDEN"]) if (!new RegExp(`^${need}$`, "m").test(sec)) errors.push(`docs/${f} "${title}": ${need} yok`);
    if (!/^1\. /m.test(sec)) errors.push(`docs/${f} "${title}": numaralı adım yok`);
  }
  for (const m of text.matchAll(/\]\(\.\.\/(visuals\/[^)#]+)\)/g)) if (!existsSync(join(ROOT, m[1]))) errors.push(`docs/${f}: link bozuk: ${m[1]}`);
}

if (errors.length) {
  console.log(`HATA: ${errors.length} sorun`);
  for (const e of errors) console.log("  - " + e);
  process.exitCode = 1;
} else {
  console.log(`GEÇTİ: ${rows.length} B2 kodu PLAN.md, parts.mjs, Şekil 1 ve docs/01 içinde aynı. Gövde kodları (G1–G${BODY.length}) figürde ve metinde var.`);
  console.log(`GEÇTİ: hardware/bom.csv ${bom.length} satır, B2 tablosu ile birebir aynı (kod, ad, adet, not).`);
  console.log(`GEÇTİ: docs/03 ${rules.length} kural, her biri tek cümle ve en çok 20 sözcük. Pil bölümü en üstte.`);
  console.log(`GEÇTİ: docs/ içinde ${stepCount} adım beş bölümü taşır. Figür linkleri dosyaya gider.`);
}
