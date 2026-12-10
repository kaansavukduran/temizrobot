// Parça kodu tutarlılık denetimi (AŞAMA 1 kabul ölçütü).
// Çalıştır: node visuals/src/check-codes.mjs
// Kontrol eder:
//   1. PLAN.md B2 tablosundaki P01–P33 adları parts.mjs ile aynı mı?
//   2. Şekil 1 (visuals/01-robot-anatomisi.html) her P kodunu çizimde ve listede içeriyor mu?
//   3. docs/01-robot-anatomisi.md her P kodunu ve B2 adını içeriyor mu?
//   4. hardware/bom.csv B2 tablosu ile birebir aynı mı? (kod, ad, adet, not; isteğe bağlı satır dahil)
//   5. docs/03 kuralları, 6. rehber adımlarının beş bölümü ve figür linkleri.
//   7. firmware/robot/include/config.h pinleri PLAN.md ve CLAUDE.md B5 tabloları ile aynı mı?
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
if (rows.length !== PARTS.length) errors.push(`PLAN.md B2: ${PARTS.length} satır bekleniyordu, ${rows.length} bulundu`);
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

// 7. config.h pinleri = B5 tablosu (PLAN.md ve CLAUDE.md). Görev metninin başı → config.h adı.
const B5_NAMES = [
  ["TB6612 AIN1", "PIN_MOTOR_L_IN1"], ["TB6612 AIN2", "PIN_MOTOR_L_IN2"], ["TB6612 PWMA", "PIN_MOTOR_L_PWM"],
  ["TB6612 BIN1", "PIN_MOTOR_R_IN1"], ["TB6612 BIN2", "PIN_MOTOR_R_IN2"], ["TB6612 PWMB", "PIN_MOTOR_R_PWM"],
  ["Sol enkoder A", "PIN_ENC_L_A"], ["Sağ enkoder A", "PIN_ENC_R_A"],
  ["Sol uçurum", "PIN_CLIFF_L"], ["Sağ uçurum", "PIN_CLIFF_R"], ["Pil voltajı", "PIN_BATTERY"],
  ["I2C SDA", "PIN_I2C_SDA"], ["I2C SCL", "PIN_I2C_SCL"],
  ["VL53L0X ön XSHUT", "PIN_TOF_FRONT_XSHUT"], ["VL53L0X sol XSHUT", "PIN_TOF_LEFT_XSHUT"], ["VL53L0X sağ XSHUT", "PIN_TOF_RIGHT_XSHUT"],
  ["Sol tampon", "PIN_BUMPER_L"], ["Sağ tampon", "PIN_BUMPER_R"],
  ["Fan MOSFET", "PIN_FAN"], ["Fırça MOSFET", "PIN_BRUSH"], ["BOOT düğmesi", "PIN_BUTTON"], ["Kart LED", "PIN_LED"],
];
const cfg = read("firmware/robot/include/config.h");
const defs = new Map([...cfg.matchAll(/^#define\s+(PIN_\w+)\s+(\d+)/gm)].map((m) => [m[1], +m[2]]));
let pinCount = 0;
for (const file of ["PLAN.md", "CLAUDE.md"]) {
  const text = read(file);
  const at = text.search(/^#{2,3} .*\(?B5\)?/m);
  const table = text.slice(at).split(/\n#{2,3} /)[0];
  const rows5 = [...table.matchAll(/^\| (\d+) \| ([^|]+) \|/gm)].map((m) => ({ gpio: +m[1], task: m[2].trim() }));
  if (rows5.length !== B5_NAMES.length) errors.push(`${file} B5: ${rows5.length} pin satırı, ${B5_NAMES.length} bekleniyor`);
  for (const r of rows5) {
    const hit = B5_NAMES.find(([t]) => r.task.startsWith(t));
    if (!hit) { errors.push(`${file} B5: "${r.task}" için config.h adı yok`); continue; }
    if (defs.get(hit[1]) !== r.gpio) errors.push(`config.h: ${hit[1]} = ${defs.get(hit[1])}, ${file} B5 = ${r.gpio}`);
    pinCount++;
  }
}
for (const name of defs.keys()) if (!B5_NAMES.some(([, n]) => n === name)) errors.push(`config.h: ${name} B5 tablosunda yok`);
for (const [n, a] of [["TOF_FRONT_ADDR", "0x30"], ["TOF_LEFT_ADDR", "0x31"], ["TOF_RIGHT_ADDR", "0x32"]])
  if (!new RegExp(`^#define\\s+${n}\\s+${a}\\b`, "m").test(cfg)) errors.push(`config.h: ${n} ${a} değil`);
// Sabit pin numarası sadece config.h içinde durur: firmware kaynaklarında pinMode/digitalWrite'a sayı verilmez.
for (const dir of ["firmware/tests", "firmware/robot/src"]) {
  if (!existsSync(join(ROOT, dir))) continue;
  const walk = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.name === ".pio" ? [] : e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of walk(dir).filter((f) => /\.(c|cpp|h|ino)$/.test(f)))
    for (const m of read(f).matchAll(/\b(pinMode|digitalWrite|digitalRead|analogRead|ledcAttachPin)\s*\(\s*\d+/g)) errors.push(`${f}: ${m[1]} sabit pin numarası alıyor`);
}

// 8. 3B figürlerin parça bilgisi (visuals/3b/parts.js) parts.mjs ile aynı mı?
{
  const txt = read("visuals/3b/parts.js");
  const info = JSON.parse(txt.slice(txt.indexOf("{"), txt.indexOf(";\nexport const GROUPS")));
  const want = Object.fromEntries([...PARTS, ...BODY].map((p) => [p.code, { name: p.name, short: p.short, qty: p.qty, group: p.group, role: p.role }]));
  if (JSON.stringify(info) !== JSON.stringify(want)) errors.push("visuals/3b/parts.js eski. Çalıştır: node visuals/src/build-3b.mjs");
}

if (errors.length) {
  console.log(`HATA: ${errors.length} sorun`);
  for (const e of errors) console.log("  - " + e);
  process.exitCode = 1;
} else {
  console.log(`GEÇTİ: ${rows.length} B2 kodu PLAN.md, parts.mjs, Şekil 1 ve docs/01 içinde aynı. Gövde kodları (G1–G${BODY.length}) figürde ve metinde var.`);
  console.log(`GEÇTİ: hardware/bom.csv ${bom.length} satır, B2 tablosu ile birebir aynı (kod, ad, adet, not).`);
  console.log(`GEÇTİ: docs/03 ${rules.length} kural, her biri tek cümle ve en çok 20 sözcük. Pil bölümü en üstte.`);
  console.log(`GEÇTİ: config.h ${defs.size} pin tanımı PLAN.md ve CLAUDE.md B5 tabloları ile aynı (${pinCount} satır). Kaynak kodda sabit pin numarası yok.`);
  console.log(`GEÇTİ: docs/ içinde ${stepCount} adım beş bölümü taşır. Figür linkleri dosyaya gider.`);
}
