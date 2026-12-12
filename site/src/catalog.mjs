// Node ile çalışır. STL'nin birimi bu projede mm.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { PARTS, readStl } from "../../hardware/src/build-cad.mjs";

export const version = "2.0.1";
export const groups = [
  "Taban plakası",
  "Elektronik ara katı",
  "Kabuk ve bacaklar",
  "Ön tampon",
  "Hazne ve hava yolu",
  "Motor bağlantıları",
  "Sensör tutucuları",
  "Fırça adaptörü",
];

// aile, ad, doluluk, duvar, tablaya gelen yüz, adım, 3B seçim kimliği
const rules = [
  ["taban", "Taban", 30, 3, "Alt yüz", 1],
  ["ara-kat", "Ara kat", 25, 3, "Alt yüz", 5],
  ["kabuk", "Kabuk", 15, 3, "Alt kenar", 6],
  ["kabuk-serit", "Kabuk ek şeridi", 100, null, "İç yüz", 6, "G3-S"],
  ["bacak", "Süs bacağı", 100, null, "Düz yan", 6, "G3-B"],
  ["tampon", "Tampon", 40, 4, "Üst kenar", 4],
  ["hazne", "Toz haznesi", 25, 3, "Taban", 3, "G5"],
  ["hazne-kapak", "Hazne kapağı", 25, 3, "Üst yüz", 3, "G5-K"],
  ["hava-kanali", "Hava kanalı", 20, 3, "Üst yüz", 3, "G5-H"],
  ["yatak", "Motor yatağı", 50, 4, "Alt yüz", 2, "G6"],
  ["kayis", "Motor kayışı", 50, 4, "Alt yüz", 2, "G6-K"],
  ["tof-tutucu", "Mesafe sensörü tutucusu", 50, 3, "Alt yüz", 5, "G7-T"],
  ["switch-tutucu", "Tampon anahtarı tutucusu", 50, 3, "Alt yüz", 2, "G7-S"],
  ["firca-ara-parca", "Yan fırça adaptörü", 100, null, "Alt yüz", 2, "G8"],
];

function measure(file) {
  const data = readFileSync(file);
  assert(data.length > 84 && data.length === 84 + 50 * data.readUInt32LE(80), file);
  const tri = readStl(file),
    edges = new Map();
  // İki ayrı kapalı katı da kenar denetimini geçebilir. Ortak kenarlı
  // üçgenleri birleştirerek her baskı parçasının tek gövde olduğunu doğrula.
  const parent = Int32Array.from({ length: tri.length / 9 }, (_, i) => i);
  function root(i) {
    while (i !== parent[i]) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  let volume = 0;
  for (let i = 0; i < tri.length; i += 9) {
    const pts = [0, 3, 6].map((j) => tri.subarray(i + j, i + j + 3));
    const [a, b, c] = pts;
    const u = Array.from(b, (v, k) => v - a[k]),
      v = Array.from(c, (v, k) => v - a[k]);
    const normal = [0, 1, 2].map((k) => u[(k + 1) % 3] * v[(k + 2) % 3] - u[(k + 2) % 3] * v[(k + 1) % 3]);
    assert(Math.hypot(...normal) > 0, file + " bozuk yüz");
    for (let k = 0; k < 3; k++) {
      volume += (a[k] * normal[k]) / 6;
      lo[k] = Math.min(lo[k], a[k], b[k], c[k]);
      hi[k] = Math.max(hi[k], a[k], b[k], c[k]);
      const key = pts[k] + ":" + pts[(k + 1) % 3];
      assert(!edges.has(key), file + " tekrarlanan kenar");
      edges.set(key, i / 9);
    }
  }
  for (const [edge, face] of edges) {
    const adjacent = edges.get(edge.split(":").reverse().join(":"));
    assert(adjacent !== undefined, file + " açık kenar");
    parent[root(face)] = root(adjacent);
  }
  assert(
    parent.every((_, i) => root(i) === root(0)),
    file + " ayrık gövdeler",
  );
  assert(volume > 0 && Number.isFinite(volume) && lo[2] === 0, file);
  const mm = hi.map((x, k) => +(x - lo[k]).toFixed(2));
  assert(mm[0] <= 220 && mm[1] <= 220, file);
  return { mm, bytes: data.length, sha256: createHash("sha256").update(data).digest("hex") };
}

export function catalog() {
  const list = PARTS.filter(([id]) => !id.endsWith("-tam")).map(([id, cad, params, group]) => {
    const suffix = id.match(/-(\d+|sol|sag|on|firca)$/)?.[1];
    const key = suffix ? id.slice(0, -suffix.length - 1) : id;
    const [, title, infill, walls, face, step, selection] = rules.find((r) => r[0] === key);
    const side = { sol: "sol", sag: "sağ", on: "ön", firca: "fırça" }[suffix] || suffix;
    const quadrant = ["taban", "ara-kat", "kabuk"].includes(key);
    const name =
      title +
      (side ? " · " + side : "") +
      (quadrant ? " (" + ["sol ön", "sol arka", "sağ arka", "sağ ön"][+suffix - 1] + ")" : "");
    const model = key === "bacak" && +suffix <= 2 ? "G3-K" : selection || group + "-" + params.parca;
    const stl = "hardware/stl/" + id + ".stl";
    assert(existsSync("hardware/cad/" + cad) && existsSync("hardware/stl/yerinde/" + id + ".stl"), id);
    return {
      id,
      group,
      name,
      model,
      stl,
      cad,
      qty: 1,
      step,
      version,
      ...measure(stl),
      material: ["G3", "G7"].includes(group) ? "PLA" : "PETG",
      resin: key === "bacak",
      face,
      infill,
      walls,
      support:
        key === "kabuk"
          ? "Tabladan ağaç destek"
          : key === "tampon" || (["taban", "ara-kat"].includes(key) && suffix !== "1")
            ? "Tabladan"
            : "Yok",
      physicalTest: false,
    };
  });
  assert.deepEqual(
    list.map((x) => x.id + ".stl").sort(),
    readdirSync("hardware/stl")
      .filter((f) => f.endsWith(".stl") && !f.endsWith("-tam.stl"))
      .sort(),
  );
  assert.equal(list.length, 40);
  assert.equal(new Set(list.map((x) => x.id)).size, 40);
  return list;
}

export const packs = [
  ["tum", "Tüm baskı dosyaları", () => true],
  ["plakalar", "Taban ve ara kat", (p) => ["G1", "G2"].includes(p.group)],
  ["kabuk", "Kabuk ve bacaklar", (p) => p.group === "G3"],
  ["temizlik", "Tampon ve temizlik", (p) => ["G4", "G5"].includes(p.group)],
  ["baglantilar", "Motor, sensör ve fırça bağlantıları", (p) => ["G6", "G7", "G8"].includes(p.group)],
  ["recine", "Reçine adayları · deneysel", (p) => p.resin],
  ["dekota", "Dekota için PDF ve kalan parçalar", (p) => !["G1", "G2"].includes(p.group)],
  ["cad", "OpenSCAD kaynakları", () => false],
];
