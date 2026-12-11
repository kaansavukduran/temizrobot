// AŞAMA 13 · OpenSCAD modellerinden STL üretir.
// Kullanım: node hardware/src/build-cad.mjs [--only ad]
//   hardware/stl/<ad>.stl        baskı yönünde, en alt nokta z = 0 (ikili STL)
//   hardware/stl/yerinde/<ad>.stl robottaki yerinde (3B sayfa ve ölçü denetimi için)
// Gerekli: OpenSCAD 2021.01 veya yenisi (openscad komutu).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CAD = join(ROOT, "cad"), OUT = join(ROOT, "stl"), YER = join(OUT, "yerinde");

// [ad, dosya, parametreler, kod]
export const PARTS = [
  ["taban-tam", "taban.scad", { parca: 0 }, "G1"],
  ...[1, 2, 3, 4].map((i) => [`taban-${i}`, "taban.scad", { parca: i }, "G1"]),
  ["ara-kat-tam", "ara-kat.scad", { parca: 0 }, "G2"],
  ...[1, 2, 3, 4].map((i) => [`ara-kat-${i}`, "ara-kat.scad", { parca: i }, "G2"]),
  ["kabuk-tam", "kabuk.scad", { parca: 0 }, "G3"],
  ...[1, 2, 3, 4].map((i) => [`kabuk-${i}`, "kabuk.scad", { parca: i }, "G3"]),
  ...[1, 2, 3, 4].map((i) => [`kabuk-serit-${i}`, "kabuk.scad", { parca: 10 + i }, "G3"]),
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`bacak-${i}`, "bacak.scad", { bacak: i }, "G3"]),
  ["tampon-tam", "tampon.scad", { parca: 0 }, "G4"],
  ["tampon-sol", "tampon.scad", { parca: 1 }, "G4"],
  ["tampon-sag", "tampon.scad", { parca: 2 }, "G4"],
  ["hazne", "hazne.scad", { parca: 1 }, "G5"],
  ["hazne-kapak", "hazne.scad", { parca: 2 }, "G5"],
  ["hava-kanali", "hazne.scad", { parca: 3 }, "G5"],
  ["yatak-sol", "motor-yatagi.scad", { parca: 1 }, "G6"],
  ["yatak-sag", "motor-yatagi.scad", { parca: 2 }, "G6"],
  ["yatak-firca", "motor-yatagi.scad", { parca: 3 }, "G6"],
  ["kayis-sol", "motor-yatagi.scad", { parca: 11 }, "G6"],
  ["kayis-sag", "motor-yatagi.scad", { parca: 12 }, "G6"],
  ["tof-tutucu-sag", "tutucu.scad", { parca: 1 }, "G7"],
  ["tof-tutucu-on", "tutucu.scad", { parca: 2 }, "G7"],
  ["tof-tutucu-sol", "tutucu.scad", { parca: 3 }, "G7"],
  ["switch-tutucu-sol", "tutucu.scad", { parca: 4 }, "G7"],
  ["switch-tutucu-sag", "tutucu.scad", { parca: 5 }, "G7"],
  ["firca-ara-parca", "firca-ara-parca.scad", {}, "G8"],
];

// ASCII STL → üçgen dizisi (Float32Array, 9 sayı/üçgen).
export function readStl(file) {
  const buf = readFileSync(file);
  if (buf.slice(0, 5).toString() === "solid" && buf.includes("facet")) {
    const nums = [];
    for (const m of buf.toString().matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) nums.push(+m[1], +m[2], +m[3]);
    return new Float32Array(nums);
  }
  const n = buf.readUInt32LE(80), out = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) out[i * 9 + k] = buf.readFloatLE(84 + i * 50 + 12 + k * 4);
  return out;
}
// STL hassasiyeti yüzünden bir köşe karşı kenarın tam üzerine düşebilir.
// Uzun kenarı paylaşan komşuyu o köşeden ikiye böl. Koordinatları koru.
function splitCollinear(tri) {
  const same = (a, b) => a.every((x, k) => x === b[k]);
  const point = (i, k) => tri.subarray(i + 3 * (k % 3), i + 3 * (k % 3) + 3);
  let pending;
  do {
    pending = false;
    let changed = false;
    for (let i = 0; i < tri.length; i += 9) {
      const pts = [0, 1, 2].map((k) => point(i, k));
      const [a, b, c] = pts;
      const u = Array.from(b, (x, k) => x - a[k]),
        v = Array.from(c, (x, k) => x - a[k]);
      if (u.some((x, k) => x * v[(k + 1) % 3] !== v[k] * u[(k + 1) % 3])) continue;
      const m = pts.findIndex((p) => p.every((x, k) => x === pts.map((q) => q[k]).sort((a, b) => a - b)[1]));
      const left = pts[(m + 1) % 3],
        right = pts[(m + 2) % 3];
      let found = false;
      for (let j = 0; j < tri.length && !found; j += 9)
        for (let k = 0; k < 3; k++) {
          if (j === i || !same(point(j, k), right) || !same(point(j, k + 1), left)) continue;
          const other = Array.from(point(j, k + 2));
          // Yan yüz de aynı doğru üzerindeyse dıştaki üçgeni önce işle.
          const axis = [0, 1, 2].find((k) => left[k] !== right[k]);
          if (
            left.every(
              (x, t) =>
                (other[t] - x) * (right[axis] - left[axis]) === (right[t] - x) * (other[axis] - left[axis]),
            )
          )
            continue;
          const first = [...right, ...pts[m], ...other],
            second = [...pts[m], ...left, ...other];
          tri.set(first, i);
          tri.set(second, j);
          found = true;
          break;
        }
      if (found) changed = true;
      else pending = true;
    }
    if (pending && !changed) throw new Error("Eşleşmeyen STL kenarı");
  } while (pending);
}
function writeBinStl(file, tri, name) {
  splitCollinear(tri);
  const n = tri.length / 9, buf = Buffer.alloc(84 + n * 50);
  buf.write(`temizrobot ${name}`.padEnd(80, " "), 0, "ascii");
  buf.writeUInt32LE(n, 80);
  for (let i = 0; i < n; i++) {
    const o = 84 + i * 50, t = tri.subarray(i * 9, i * 9 + 9);
    const ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2], vx = t[6] - t[0], vy = t[7] - t[1], vz = t[8] - t[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    buf.writeFloatLE(nx / l, o); buf.writeFloatLE(ny / l, o + 4); buf.writeFloatLE(nz / l, o + 8);
    for (let k = 0; k < 9; k++) buf.writeFloatLE(t[k], o + 12 + k * 4);
  }
  writeFileSync(file, buf);
}
function scad(file, params, out) {
  const args = ["-o", out];
  for (const [k, v] of Object.entries(params)) args.push("-D", `${k}=${v}`);
  args.push(join(CAD, file));
  execFileSync("openscad", args, { stdio: ["ignore", "ignore", "pipe"] });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
  mkdirSync(YER, { recursive: true });
  const tmp = join(tmpdir(), `cad-${process.pid}`);
  mkdirSync(tmp, { recursive: true });
  for (const [name, file, params] of PARTS) {
    if (only && !name.startsWith(only)) continue;
    const t0 = Date.now();
    scad(file, { ...params, yerlesim: 1 }, join(tmp, "y.stl"));
    writeBinStl(join(YER, `${name}.stl`), readStl(join(tmp, "y.stl")), name);
    scad(file, { ...params, yerlesim: 0 }, join(tmp, "b.stl"));
    const tri = readStl(join(tmp, "b.stl"));
    let zmin = Infinity;
    for (let i = 2; i < tri.length; i += 3) zmin = Math.min(zmin, tri[i]);
    for (let i = 2; i < tri.length; i += 3) tri[i] -= zmin;
    writeBinStl(join(OUT, `${name}.stl`), tri, name);
    console.log(`yazıldı: ${name}.stl (${tri.length / 9} üçgen, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  rmSync(tmp, { recursive: true, force: true });
}
