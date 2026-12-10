// İç içe geçme denetimi (tarayıcıda çalışır). İki farklı parça birbirinin içine giriyorsa raporlar.
// Yöntem: A parçasının yüzeyinden nokta örnekle (köşe + üçgen merkezi). Nokta B'nin kapalı hacminin içindeyse
// (ışın tek sayıda yüzey keserse) çakışma sayılır. Değme (temas) çakışma değildir: nokta A'nın merkezine doğru
// tol kadar kaydırılır. Saydam yazı levhaları (PlaneGeometry) ve açık yüzeyler B olarak kullanılmaz.
// Kullanım: auditScene(window.__viewer, { tol: 0.25, allow: [["P01","P26"]] }) → [{a, b, n, at}]

import * as THREE from "three";

export function auditScene(v, o = {}) {
  const tol = o.tol ?? 0.25;
  const allow = new Set((o.allow || []).flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  const items = [];
  v.scene.updateMatrixWorld(true);
  v.scene.traverse((m) => {
    if (!m.isMesh || !m.userData.part) return;
    // Çoğaltılmış küçük parçalar (InstancedMesh: kart pedleri) denetlenmez: örnekleme örnek matrislerini bilmez.
    if (m.isInstancedMesh) return;
    for (let x = m; x; x = x.parent) if (!x.visible) return;
    const g = m.geometry;
    const type = g.type;
    if (type === "PlaneGeometry" || type === "CircleGeometry") return;
    const box = new THREE.Box3().setFromObject(m);
    items.push({ m, code: m.userData.part.code, box, closed: type !== "TubeGeometry" && !m.userData.open, tube: type === "TubeGeometry" });
  });
  // Örnek noktalar (dünya koordinatı).
  const samples = new Map();
  const sampleOf = (it) => {
    if (samples.has(it)) return samples.get(it);
    const g = it.m.geometry;
    const pos = g.attributes.position;
    const idx = g.index;
    const pts = [];
    const v3 = (i) => new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(it.m.matrixWorld);
    for (let i = 0; i < pos.count; i++) pts.push(v3(i));
    const tri = idx ? idx.count / 3 : pos.count / 3;
    for (let t = 0; t < tri; t++) {
      const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      pts.push(v3(a).add(v3(b)).add(v3(c)).multiplyScalar(1 / 3));
    }
    // Tüp için merkez eğrisi de örneklenir (kablo bir cismin içinden geçiyor mu?).
    if (it.tube && g.parameters?.path) for (let s = 0; s <= 80; s++) pts.push(g.parameters.path.getPoint(s / 80).applyMatrix4(it.m.matrixWorld));
    const c = it.box.getCenter(new THREE.Vector3());
    for (const p of pts) p.add(c.clone().sub(p).normalize().multiplyScalar(Math.min(tol, p.distanceTo(c))));
    samples.set(it, pts);
    return pts;
  };
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(0.31, 0.52, 0.795).normalize();
  const inside = (p, B) => {
    ray.set(p, dir);
    const side = B.m.material.side;
    B.m.material.side = THREE.DoubleSide;
    const hits = ray.intersectObject(B.m, false);
    B.m.material.side = side;
    // Aynı noktadaki çift kesişleri (kenar) tek say.
    let n = 0, last = -1;
    for (const h of hits) { if (h.distance - last > 1e-4) n++; last = h.distance; }
    return n % 2 === 1;
  };
  const out = new Map();
  for (const B of items) {
    if (!B.closed) continue;
    const Bs = B.box.clone().expandByScalar(-tol);
    for (const A of items) {
      if (A === B || A.code === B.code || allow.has(`${A.code}|${B.code}`)) continue;
      if (!A.box.intersectsBox(Bs)) continue;
      let n = 0, at = null;
      for (const p of sampleOf(A)) {
        if (!Bs.containsPoint(p)) continue;
        if (inside(p, B)) { n++; at = at || p.clone(); }
      }
      if (n) {
        const key = [A.code, B.code].sort().join(" ↔ ");
        const r = out.get(key) || { pair: key, n: 0, at: null };
        r.n += n;
        r.at = r.at || at;
        out.set(key, r);
      }
    }
  }
  return [...out.values()].sort((a, b) => b.n - a.n).map((r) => ({ ...r, at: r.at && r.at.toArray().map((x) => Math.round(x)) }));
}
