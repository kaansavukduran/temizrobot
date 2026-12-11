// hardware/stl/yerinde/*.stl → visuals/3b/govde-mesh.js
// 3B sayfalar gövde parçalarını OpenSCAD modelinden okur. Böylece 3B görsel ile baskı dosyası aynı olur.
// Kullanım: node hardware/src/build-cad.mjs && node visuals/src/build-govde-mesh.mjs
// "-tam" dosyaları alınmaz: tam parça, parçalarının birleşimidir.
// Biçim: konum 0,01 mm adımlı Int16, normal Int8 (kırışık açısı 30°), indeks Uint16/Uint32, base64.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PARTS, readStl } from "../../hardware/src/build-cad.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CREASE = Math.cos((30 * Math.PI) / 180);
const b64 = (ta) => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString("base64");

function encode(tri) {
  const nT = tri.length / 9;
  // köşe noktalarını birleştir
  const key = (i) => `${Math.round(tri[i] * 100)},${Math.round(tri[i + 1] * 100)},${Math.round(tri[i + 2] * 100)}`;
  const vid = new Map(), verts = [], corner = new Int32Array(nT * 3);
  for (let c = 0; c < nT * 3; c++) {
    const k = key(c * 3);
    if (!vid.has(k)) { vid.set(k, verts.length); verts.push(k.split(",").map(Number)); }
    corner[c] = vid.get(k);
  }
  const fn = new Float64Array(nT * 3), area = new Float64Array(nT);
  for (let t = 0; t < nT; t++) {
    const o = t * 9, ux = tri[o + 3] - tri[o], uy = tri[o + 4] - tri[o + 1], uz = tri[o + 5] - tri[o + 2], vx = tri[o + 6] - tri[o], vy = tri[o + 7] - tri[o + 1], vz = tri[o + 8] - tri[o + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    fn[t * 3] = nx / l; fn[t * 3 + 1] = ny / l; fn[t * 3 + 2] = nz / l; area[t] = l / 2;
  }
  const around = verts.map(() => []);
  for (let c = 0; c < nT * 3; c++) around[corner[c]].push((c / 3) | 0);
  const outPos = [], outNor = [], idx = [], seen = new Map();
  for (let c = 0; c < nT * 3; c++) {
    const t = (c / 3) | 0, v = corner[c];
    let nx = 0, ny = 0, nz = 0;
    for (const u of around[v]) {
      const d = fn[u * 3] * fn[t * 3] + fn[u * 3 + 1] * fn[t * 3 + 1] + fn[u * 3 + 2] * fn[t * 3 + 2];
      if (d >= CREASE) { nx += fn[u * 3] * area[u]; ny += fn[u * 3 + 1] * area[u]; nz += fn[u * 3 + 2] * area[u]; }
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    const q = [Math.round((nx / l) * 127), Math.round((ny / l) * 127), Math.round((nz / l) * 127)];
    const k = `${v}|${q}`;
    if (!seen.has(k)) { seen.set(k, outPos.length / 3); outPos.push(...verts[v]); outNor.push(...q); }
    idx.push(seen.get(k));
  }
  const n = outPos.length / 3;
  return { p: b64(Int16Array.from(outPos)), n: b64(Int8Array.from(outNor)), i: b64(n < 65536 ? Uint16Array.from(idx) : Uint32Array.from(idx)), w: n < 65536 ? 16 : 32 };
}

const out = {};
for (const [name, , , code] of PARTS) if (!name.endsWith("-tam")) out[name] = { code, ...encode(readStl(join(ROOT, "hardware", "stl", "yerinde", `${name}.stl`))) };
const src = `// ÜRETİLDİ: node visuals/src/build-govde-mesh.mjs. Elle düzenleme.
// Kaynak: hardware/cad/*.scad → hardware/stl/yerinde/*.stl. Birim mm, z yukarı, robottaki yerinde.
import * as THREE from "three";
const D = ${JSON.stringify(out)};
const bin = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const cache = {};
export const GOVDE_PARCALAR = Object.keys(D);
export const govdeKod = (ad) => D[ad].code;
export function govdeGeo(ad) {
  if (cache[ad]) return cache[ad];
  const d = D[ad];
  if (!d) throw new Error("gövde parçası yok: " + ad);
  const g = new THREE.BufferGeometry();
  const p = new Int16Array(bin(d.p)), pos = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) pos[i] = p[i] / 100;
  const n = new Int8Array(bin(d.n)), nor = new Float32Array(n.length);
  for (let i = 0; i < n.length; i++) nor[i] = n[i] / 127;
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(new THREE.BufferAttribute(d.w === 16 ? new Uint16Array(bin(d.i)) : new Uint32Array(bin(d.i)), 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return (cache[ad] = g);
}
`;
writeFileSync(join(ROOT, "visuals", "3b", "govde-mesh.js"), src);
console.log(`yazıldı: visuals/3b/govde-mesh.js (${(src.length / 1024).toFixed(0)} KB, ${Object.keys(out).length} parça)`);
