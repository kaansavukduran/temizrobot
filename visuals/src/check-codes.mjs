// Parça kodu tutarlılık denetimi (AŞAMA 1 kabul ölçütü).
// Çalıştır: node visuals/src/check-codes.mjs
// Kontrol eder:
//   1. PLAN.md B2 tablosundaki P01–P32 adları parts.mjs ile aynı mı?
//   2. Şekil 1 (visuals/01-robot-anatomisi.html) her P kodunu çizimde ve listede içeriyor mu?
//   3. docs/01-robot-anatomisi.md her P kodunu ve B2 adını içeriyor mu?
// Bir hata varsa çıkış kodu 1 olur.

import { readFileSync } from "node:fs";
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

if (errors.length) {
  console.log(`HATA: ${errors.length} sorun`);
  for (const e of errors) console.log("  - " + e);
  process.exitCode = 1;
} else {
  console.log(`GEÇTİ: ${rows.length} B2 kodu PLAN.md, parts.mjs, Şekil 1 ve docs/01 içinde aynı. Gövde kodları (G1–G${BODY.length}) figürde ve metinde var.`);
}
