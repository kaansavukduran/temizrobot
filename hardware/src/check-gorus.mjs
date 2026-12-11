// AŞAMA 17 kabul denetimi: kabuk ve bacaklar mesafe sensörlerinin görüşünü kapatıyor mu?
// Her VL53L0X gözünden 25° koni (veri sayfası görüş alanı) içinde ışın atar.
// Işın 400 mm içinde robotun bir parçasına (kabuk, bacak, tampon, ara kat) çarparsa "kapalı" sayılır.
// Ayrıca bacakların en yüksek noktasını 90 mm sınırıyla karşılaştırır.
// Kullanım: node hardware/src/check-gorus.mjs     (STL dosyaları: node hardware/src/build-cad.mjs)
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readStl } from "./build-cad.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STL = (n) => join(ROOT, "stl", "yerinde", `${n}.stl`);

// Göz yeri: tutucu duvarı TOF_R = 117 mm, kart 3,5 mm önde, göz camı 5,6 mm önde, z 71,2 mm (olculer.scad, robot.js P06).
const TOF_A = [-40, 0, 40], EYE_R = 117 + 5.6, EYE_Z = 71.2;
const FOV = 25, STEPS = 25, RANGE = 400, H_MAX = 90;

const ENGEL = ["kabuk-tam", ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `bacak-${i}`), "tampon-tam", "ara-kat-tam"];
const mesh = ENGEL.filter((n) => existsSync(STL(n))).map((n) => ({ n, t: readStl(STL(n)) }));
if (mesh.length !== ENGEL.length) { console.error("KALDI: STL eksik. Önce node hardware/src/build-cad.mjs çalıştır."); process.exit(1); }

// Möller–Trumbore ışın-üçgen kesişimi. Çarpma uzaklığı veya Infinity.
function hit(o, d, t, i) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2];
  const e1x = t[i + 3] - ax, e1y = t[i + 4] - ay, e1z = t[i + 5] - az;
  const e2x = t[i + 6] - ax, e2y = t[i + 7] - ay, e2z = t[i + 8] - az;
  const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-9) return Infinity;
  const inv = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az;
  const u = (sx * px + sy * py + sz * pz) * inv;
  if (u < 0 || u > 1) return Infinity;
  const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
  const v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
  if (v < 0 || u + v > 1) return Infinity;
  const s = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return s > 1e-6 ? s : Infinity;
}

let fail = false;
for (const a of TOF_A) {
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const o = [EYE_R * c, EYE_R * s, EYE_Z];
  // Sadece göze 450 mm'den yakın ve göz önündeki üçgenleri tut (hız için).
  const near = mesh.map(({ n, t }) => {
    const keep = [];
    for (let i = 0; i < t.length; i += 9) {
      // Üç köşeden biri gözün önünde ve menzil içindeyse üçgeni tut.
      for (let k = 0; k < 9; k += 3) {
        const fx = t[i + k] - o[0], fy = t[i + k + 1] - o[1];
        if (fx * c + fy * s > -1 && Math.hypot(fx, fy) < RANGE + 50) { keep.push(i); break; }
      }
    }
    return { n, t, keep };
  });
  // Öz denetim: gözden dışarı ve yukarı (60°) giden ışın kabuğa çarpmalı. Çarpmazsa denetim bozuktur.
  {
    const d = [c * 0.5, s * 0.5, 0.866];
    let best = Infinity;
    for (const m of near) for (const i of m.keep) best = Math.min(best, hit(o, d, m.t, i));
    const all = mesh.reduce((k, m) => k + m.t.length / 9, 0), kept = near.reduce((k, m) => k + m.keep.length, 0);
    if (!(best < 60)) { console.error(`KALDI: öz denetim. Yukarı ışın kabuğa çarpmadı (${kept}/${all} üçgen).`); process.exit(1); }
  }
  let total = 0, blocked = 0;
  const by = {};
  for (let ih = 0; ih < STEPS; ih++) for (let iv = 0; iv < STEPS; iv++) {
    const h = ((ih / (STEPS - 1) - 0.5) * FOV * Math.PI) / 180, v = ((iv / (STEPS - 1) - 0.5) * FOV * Math.PI) / 180;
    if (h * h + v * v > ((FOV / 2) * Math.PI / 180) ** 2) continue;   // koni: dairesel görüş alanı
    const dl = [Math.cos(v) * Math.cos(h), Math.cos(v) * Math.sin(h), Math.sin(v)];
    const d = [dl[0] * c - dl[1] * s, dl[0] * s + dl[1] * c, dl[2]];
    total++;
    let best = Infinity, who = null;
    for (const m of near) for (const i of m.keep) { const k = hit(o, d, m.t, i); if (k < best) { best = k; who = m.n; } }
    if (best <= RANGE) { blocked++; by[who] = (by[who] || 0) + 1; }
  }
  const ad = a === 0 ? "ön" : a > 0 ? "sol" : "sağ";
  const ok = blocked === 0;
  if (!ok) fail = true;
  console.log(`${ok ? "GEÇTİ" : "KALDI"}: ${ad.padEnd(3)} sensör (${a}°): ${total} ışın, ${blocked} ışın robotun bir parçasına çarpar${blocked ? " · " + Object.entries(by).map(([k, n]) => `${k} ${n}`).join(", ") : ""}`);
}

let top = 0, topN = "";
for (let i = 1; i <= 8; i++) {
  const t = readStl(STL(`bacak-${i}`));
  for (let k = 2; k < t.length; k += 3) if (t[k] > top) { top = t[k]; topN = `bacak-${i}`; }
}
const kt = readStl(STL("kabuk-tam"));
let ktop = 0;
for (let k = 2; k < kt.length; k += 3) ktop = Math.max(ktop, kt[k]);
const hOk = top <= H_MAX && ktop <= H_MAX;
if (!hOk) fail = true;
console.log(`${hOk ? "GEÇTİ" : "KALDI"}: en yüksek bacak noktası ${top.toFixed(1)} mm (${topN}), kabuk tepesi ${ktop.toFixed(1)} mm. Sınır ${H_MAX} mm.`);
process.exit(fail ? 1 : 0);
