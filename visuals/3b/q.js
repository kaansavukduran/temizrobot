// exploded-3d-q köprüsü. Var olan model kurucularını (guc.js, kontrol.js, robot.js …) değiştirmeden
// exploded-3d-q motoruna PARTS ve MOTIONS olarak verir.
// Kurucu birimi: mm, z yukarı. Motor birimi: cm, y yukarı. Dönüşüm: (x, y, z) mm → (x, z, −y) / 10 cm.
// Her api.add(code, …) çağrısı o kodun parçasına eklenir. Aynı kod birden çok kez eklenirse tek parça olur.

import * as THREE from "three";
import { makeFor, massFor } from "./make.js";

const MM = 0.1;
// Grup başına renk ailesi (renk kodu görünümü). Komşu parçalar farklı ton alır.
const FAMILIES = [
  ["#e76f51", "#f4a261", "#e9c46a", "#d62828", "#f77f00"],
  ["#4895ef", "#4cc9f0", "#90caf9", "#5e60ce", "#64b5f6"],
  ["#2a9d8f", "#52b788", "#95d5b2", "#40916c", "#74c69d"],
  ["#c77dff", "#e0aaff", "#9d4edd", "#ff99c8", "#b388eb"],
  ["#ffd166", "#ffb703", "#fcbf49", "#f6bd60", "#ffe066"],
  ["#b9b4aa", "#a8a29e", "#d6ccc2", "#9ca3af", "#cbd5e1"],
];

const v3 = (ex = [0, 0, 0]) => [ex[0] * MM, ex[2] * MM, -ex[1] * MM];

// build(api, buildOpts) → model. o: { info, groups, layers, mode, allow, order, masses, rename, motion, title }
// Bütün alt nesnelerin konumunu ve geometrisini k ile ölçekle (bir kez). Dönüşler ve ölçekler değişmez.
const scaledGeo = new WeakSet();
function bakeScale(root, k) {
  const tmp = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  root.traverse((o) => {
    o.position.multiplyScalar(k);
    if (o.geometry && !scaledGeo.has(o.geometry)) { o.geometry.scale(k, k, k); scaledGeo.add(o.geometry); }
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, tmp); tmp.decompose(p, q, sc); p.multiplyScalar(k); tmp.compose(p, q, sc); o.setMatrixAt(i, tmp); }
      o.instanceMatrix.needsUpdate = true;
    }
  });
}

export function toParts(build, o = {}) {
  const items = new Map();
  const spinners = [];
  const loose = new THREE.Group(); // api.root'a doğrudan eklenen görsel yardımcılar (ölçüm konisi)
  const api = {
    THREE, restoreWires: o.restoreWires, theme: "dark", root: loose, scene: new THREE.Scene(), renderer: null,
    layer: () => ({}),
    spin(obj, axis, rate, when = "run") { spinners.push({ obj, axis: new THREE.Vector3(...axis).normalize(), rate, base: obj.quaternion.clone() }); },
    add(code, obj, opt = {}) {
      code = o.rename?.(code) ?? code;
      const w = new THREE.Group();
      w.add(obj);
      // Aynı kod farklı ayrılma yönüyle eklenirse ayrı parça olur (sağ ve sol motor gibi): "P03", "P03-2".
      const ex = opt.ex || [0, 0, 0];
      const same = (a) => a.ex.every((v, i) => Math.abs(v - ex[i]) < 1e-6);
      let it = items.get(code);
      if (it && !same(it)) {
        let k = 2;
        while (items.has(`${code}-${k}`) && !same(items.get(`${code}-${k}`))) k++;
        it = items.get(`${code}-${k}`);
        if (!it) { it = { code: `${code}-${k}`, base: code, n: k, objs: [], ex, stage: opt.stage || 0, step: opt.step ?? null, layer: opt.layer }; items.set(it.code, it); items.get(code).split = true; }
      }
      if (!it) items.set(code, (it = { code, objs: [], ex, stage: opt.stage || 0, step: opt.step ?? null, layer: opt.layer }));
      if (opt.step != null && (it.step == null || opt.step < it.step)) it.step = opt.step;
      // st: parçanın takıldığı aşama (önceki aşamaların parçaları montaj sırasında önce gelir).
      if (opt.st != null && (it.st == null || opt.st < it.st)) it.st = opt.st;
      it.objs.push(w);
      return w;
    },
  };
  const model = build(api, o.buildOpts) || {};
  // Bütün adımlar görünür: montaj sırasını motor yönetir.
  if (model.MODES && model.setMode && o.mode !== false) {
    // Sahne durumu anında kurulur (geçiş animasyonu yok); kablolar varsa yeniden oturtulur.
    const mi = o.mode ?? model.MODES.length - 1;
    if (model.settle) model.settle(mi); else model.setMode(mi, true);
  }
  // Konileri ve benzeri yardımcıları gizle (motor her nesneyi bir parçaya bağlar).
  loose.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });

  const info = o.info || {};
  const groups = o.groups || [];
  const ids = [...items.keys()];
  const made = [...ids]; // ekleme sırası = kurucunun montaj sırası
  const groupOf = (code) => (info[code] || info[items.get(code)?.base])?.group || "Diğer";
  const gIndex = (g) => { const i = groups.indexOf(g); return i < 0 ? groups.length : i; };
  // Grup sırasına göre listele (motor grubu başlık olarak gösterir).
  ids.sort((a, b) => gIndex(groupOf(a)) - gIndex(groupOf(b)));
  const famCount = new Map();
  const resolve = (c) => (items.has(c) ? c : ids.find((k) => k.startsWith(c + "-")) || null);

  const PARTS = ids.map((code) => {
    const it = items.get(code);
    const inf = info[code] || info[it.base] || {};
    const parts = it.base ? items.get(it.base) : it.split ? it : null;
    const nOf = parts ? ids.filter((k) => k === parts.code || items.get(k).base === parts.code).length : 1;
    const g = groupOf(code);
    const fi = gIndex(g) % FAMILIES.length;
    const n = famCount.get(fi) || 0;
    famCount.set(fi, n + 1);
    const base = makeFor(code);
    const make = base || o.make?.[code] ? { ...(base || {}), ...(o.make?.[code] || {}) } : { mode: "buy", joins: "—" };
    make.connects = [...new Set((make.connects || []).map(resolve).filter((c) => c && c !== code))];
    const layerEx = it.layer && o.layers?.[it.layer] ? o.layers[it.layer] : [0, 0, 0];
    let ex0 = o.ex?.[code] || Object.entries(o.ex || {}).find(([k]) => k.endsWith("*") && code.startsWith(k.slice(0, -1)))?.[1] || it.ex;
    // Alt yüz parçaları aşağı ayrılamaz (zemin). o.under verilirse yana çıkar.
    if (o.under && ex0[2] < 0) ex0 = o.under;
    const mul = o.exMul?.[code.split("-")[0]] ?? o.exMul?.[code];
    if (mul) ex0 = ex0.map((v) => v * mul);
    const st = o.stages?.[code] ?? o.stages?.[code.split("-")[0]];
    if (st != null) it.stage = st;
    const ex = [ex0[0] + layerEx[0], ex0[1] + layerEx[1], ex0[2] + layerEx[2]];
    const def = {
      id: code,
      name: (inf.short || inf.name || code) + (it.base ? ` (${it.n})` : it.split ? " (1)" : ""),
      group: g,
      color: inf.color || FAMILIES[fi][n % FAMILIES[fi].length],
      explode: v3(ex),
      stage: it.stage,
      installStep: it.step,
      mass: o.masses?.[code] ?? massFor(code) / nOf,
      plain: inf.role || inf.name || code,
      like: inf.like, without: inf.without,
      detail: [inf.short && inf.name && inf.short !== inf.name ? `Tam adı: ${inf.name}.` : "", inf.detail || ""].filter(Boolean).join(" ") || undefined,
      make,
      build() {
        const g = new THREE.Group();
        g.rotation.x = -Math.PI / 2;
        // Ölçeği geometriye göm: denetim payları (temas 0,12 cm, çakışma 0,05 cm) geometri biriminde ölçülür.
        // Grup ölçeği 0,1 kalsaydı paylar 10 kat dar olurdu.
        if (!it.baked) { for (const w of it.objs) bakeScale(w, MM); it.baked = true; }
        for (const w of it.objs) g.add(w);
        // o.lift (mm): bütün sahneyi kaldırır. Zeminin altında kalan altlık (MAT) için.
        if (o.lift) g.position.y = o.lift * MM;
        // Düz yazı levhaları ve boyutsuz yardımcılar çarpışmaya girmez.
        g.traverse((m) => { if (m.isMesh && m.geometry?.type === "PlaneGeometry") m.userData.noCollide = true; });
        return g;
      },
    };
    if (o.order) def.order = o.order(code, it);
    else def.order = code === "MAT" ? -1 : ((it.st ?? o.st0 ?? 0) * 100 + (it.step ?? 0)) * 1000 + made.indexOf(code);
    if (o.allow?.[code]) def.allowOverlap = o.allow[code];
    return def;
  });
  // İzinli çakışmalar iki yönlüdür; liste [a, b, neden] biçiminde de verilebilir.
  for (const [a, b, why] of o.allowPairs || []) {
    for (const [x, y] of [[a, b]]) {
      const xs = PARTS.filter((p) => p.id === x || p.id.startsWith(x + "-") || (x.endsWith("*") && p.id.startsWith(x.slice(0, -1))));
      const ys = PARTS.filter((p) => p.id === y || p.id.startsWith(y + "-") || (y.endsWith("*") && p.id.startsWith(y.slice(0, -1))));
      for (const p of xs) for (const q of ys) if (p !== q) (p.allowOverlap ||= {})[q.id] = why;
    }
  }
  // Döner parçalar için hareket: her döner parça t boyunca tam tur sayısıyla döner (döngü kesintisiz).
  const MOTIONS = [];
  if (spinners.length && o.motion !== false) {
    const q = new THREE.Quaternion();
    MOTIONS.push({ name: o.motionName || "Döner parçaları çalıştır", duration: 6, apply(t) {
      for (const s of spinners) { const turns = s.turns ?? 2; q.setFromAxisAngle(s.axis, 2 * Math.PI * turns * t); s.obj.quaternion.copy(s.base).multiply(q); }
    } });
  }
  if (o.motions) MOTIONS.push(...o.motions(model, api));
  return { PARTS, MOTIONS, model, api };
}
