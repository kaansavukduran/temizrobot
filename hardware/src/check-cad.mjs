// AŞAMA 13 kabul denetimi: STL dosyalarının ölçüsü.
// Kullanım: node hardware/src/check-cad.mjs   (önce build-cad.mjs çalışır)
// 1. Yerindeki her parça 280 mm çap (r ≤ 140) ve 0 ≤ z ≤ 90 içinde.
// 2. Baskı dosyası 220 × 220 mm tablaya sığar ("-tam" dosyaları hariç; onlar baskı hizmeti veya şablon içindir).
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PARTS, readStl } from "./build-cad.mjs";

const STL = join(dirname(fileURLToPath(import.meta.url)), "..", "stl");
const TABLA = 220, R_MAX = 140, Z_MAX = 90;
let fail = 0;
const row = [];
for (const [name, , , code] of PARTS) {
  const y = join(STL, "yerinde", `${name}.stl`), b = join(STL, `${name}.stl`);
  if (!existsSync(y) || !existsSync(b)) { console.log(`KALDI: ${name} STL yok`); fail++; continue; }
  const t = readStl(y);
  let r = 0, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < t.length; i += 3) { r = Math.max(r, Math.hypot(t[i], t[i + 1])); z0 = Math.min(z0, t[i + 2]); z1 = Math.max(z1, t[i + 2]); }
  const p = readStl(b);
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[i + k]); mx[k] = Math.max(mx[k], p[i + k]); }
  const w = mx[0] - mn[0], d = mx[1] - mn[1], h = mx[2] - mn[2];
  const okR = r <= R_MAX + 0.01, okZ = z0 >= -0.01 && z1 <= Z_MAX + 0.01;
  const okT = name.endsWith("-tam") || (w <= TABLA && d <= TABLA);
  if (!okR || !okZ || !okT) fail++;
  row.push(`${okR && okZ && okT ? "GEÇTİ" : "KALDI"}: ${code} ${name.padEnd(18)} r ${r.toFixed(1)} mm, z ${z0.toFixed(1)}–${z1.toFixed(1)} mm, baskı ${w.toFixed(0)}×${d.toFixed(0)}×${h.toFixed(0)} mm${name.endsWith("-tam") ? " (tam parça)" : ""}`);
}
console.log(row.join("\n"));
console.log(fail ? `\n${fail} parça KALDI.` : `\nGEÇTİ: ${row.length} parça 280 mm çap ve 90 mm yükseklik içinde. Baskı parçaları 220×220 mm tablaya sığar.`);
process.exit(fail ? 1 : 0);
