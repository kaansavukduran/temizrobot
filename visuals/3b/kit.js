// 3B model yardımcıları. Birim: mm. Model ekseni: x ön, y sol, z yukarı.
// Her yardımcı bir THREE.Mesh veya THREE.Group döndürür.

import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/three/RoundedBoxGeometry.js";

const cache = new Map();
// Malzeme: renk + pürüz + metal. Aynı ayar aynı malzemeyi döndürür (görüntüleyici sonra kopyalar).
export function mat(color, o = {}) {
  const k = JSON.stringify([color, o]);
  if (!cache.has(k)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, map: o.map || null, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1, flatShading: !!o.flat });
    if (o.opacity) m.depthWrite = o.depthWrite ?? false;
    cache.set(k, m);
  }
  return cache.get(k);
}

// Malzeme paleti. Renkler gerçek parçaların genel görünüşüdür; marka ve modele göre değişir.
export const M = {
  plastic: (c) => mat(c, { rough: 0.55 }),
  matte: (c) => mat(c, { rough: 0.85 }),
  rubber: mat(0x1b1c1e, { rough: 0.9 }),
  metal: mat(0xc9ced6, { rough: 0.3, metal: 0.9 }),
  steel: mat(0x9aa1ab, { rough: 0.35, metal: 0.85 }),
  brass: mat(0xc49a3c, { rough: 0.3, metal: 0.9 }),
  copper: mat(0xc27a45, { rough: 0.35, metal: 0.85 }),
  gold: mat(0xd9b45a, { rough: 0.25, metal: 1 }),
  solder: mat(0xd4d7db, { rough: 0.2, metal: 1 }),
  pcbGreen: mat(0x1d5e38, { rough: 0.5 }),
  pcbBlue: mat(0x1f4f9a, { rough: 0.5 }),
  pcbBlack: mat(0x1b1d20, { rough: 0.45 }),
  pcbRed: mat(0xa32424, { rough: 0.5 }),
  pcbPurple: mat(0x5b2d8a, { rough: 0.5 }),
  chip: mat(0x18191b, { rough: 0.4 }),
  red: mat(0xc62828, { rough: 0.5 }),
  black: mat(0x202124, { rough: 0.55 }),
  white: mat(0xf1f1ee, { rough: 0.6 }),
};

// Merkez (cx,cy) ve taban z0 ile kutu. Köşe yarıçapı r > 0 ise yuvarlak köşeli.
export function box(x, y, z0, w, d, h, material, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, d, h, 2, Math.min(r, w / 2, d / 2, h / 2) - 0.001) : new THREE.BoxGeometry(w, d, h);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x + w / 2, y + d / 2, z0 + h / 2);
  return m;
}
// Köşe değil merkezden kutu.
export function boxC(cx, cy, z0, w, d, h, material, r = 0) {
  return box(cx - w / 2, cy - d / 2, z0, w, d, h, material, r);
}

// z ekseninde silindir (dik). n: kenar sayısı.
export function cylZ(cx, cy, z0, r, h, material, n = 32, rTop = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, n), material);
  m.rotation.x = Math.PI / 2;
  m.position.set(cx, cy, z0 + h / 2);
  return m;
}

// İki nokta arasında silindir (çubuk, bacak, kablo parçası).
export function rod(a, b, r, material, n = 16, r2 = r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, n), material);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

// Eksen boyunca silindir: merkez c, yön dir, uzunluk len.
export function cylAlong(c, dir, r, len, material, n = 32) {
  const D = new THREE.Vector3(...dir).normalize();
  const C = new THREE.Vector3(...c);
  return rod(C.clone().addScaledVector(D, -len / 2).toArray(), C.clone().addScaledVector(D, len / 2).toArray(), r, material, n);
}

export function sphere(c, r, material, n = 24) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.75)), material);
  m.position.set(...c);
  return m;
}

// 2B çokgeni (x,y) z0'dan h kadar yukarı çıkar. holes: iç çokgenler.
export function extrude(points, z0, h, material, o = {}) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const hole of o.holes || []) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !!o.bevel, bevelSize: o.bevel || 0, bevelThickness: o.bevel || 0, bevelSegments: 2, curveSegments: 24 });
  const m = new THREE.Mesh(geo, material);
  m.position.z = z0;
  return m;
}

export const circlePts = (cx, cy, r, n = 48, a0 = 0, a1 = 360) => {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return a1 - a0 >= 360 ? out.slice(0, -1) : out;
};
// Halka dilimi (iç r0, dış r1, açı aralığı derece).
export function arcBand(r0, r1, a0, a1, n = 48) {
  return [...circlePts(0, 0, r1, n, a0, a1), ...circlePts(0, 0, r0, n, a0, a1).reverse()];
}
export const polar = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

// Kablo: noktalardan geçen yumuşak boru.
export function wire(points, r, material, seg = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), material);
}

// Yüzey yazısı: düz bir levha üstünde metin. c: merkez, w×h mm, rotZ derece, z yüzey yüksekliği.
export function label(text, c, w, h, o = {}) {
  const px = 12;
  const cv = document.createElement("canvas");
  cv.width = Math.max(64, Math.round(w * px));
  cv.height = Math.max(32, Math.round(h * px));
  const g = cv.getContext("2d");
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, cv.width, cv.height); }
  g.fillStyle = o.color || "#e8e8e8";
  g.font = `${o.weight || 600} ${Math.round(cv.height * (o.size || 0.62))}px ${o.font || "ui-monospace,Menlo,Consolas,monospace"}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, cv.width / 2, cv.height / 2 + 1);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: !o.bg, roughness: 0.6, depthWrite: !!o.bg }));
  m.position.set(...c);
  m.rotation.z = ((o.rotZ || 0) * Math.PI) / 180;
  if (o.normal) {
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...o.normal).normalize());
    if (o.rotZ) m.rotateZ((o.rotZ * Math.PI) / 180);
  }
  m.castShadow = false;
  return m;
}

// Delikli pertinaks dokusu: 2,54 mm aralıklı bakır pedler.
export function perfTexture(w, d, pitch = 2.54, base = "#c9a46a") {
  const px = 8;
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * px);
  cv.height = Math.round(d * px);
  const g = cv.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, cv.width, cv.height);
  for (let x = pitch; x < w - 1; x += pitch)
    for (let y = pitch; y < d - 1; y += pitch) {
      g.fillStyle = "#b8784a";
      g.beginPath(); g.arc(x * px, y * px, 0.85 * px, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3a2a1a";
      g.beginPath(); g.arc(x * px, y * px, 0.4 * px, 0, Math.PI * 2); g.fill();
    }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Pin sırası (header): n pin, x yönünde 2,54 mm aralık.
export function headerRow(x0, y, z0, n, o = {}) {
  const g = new THREE.Group();
  const pitch = o.pitch || 2.54;
  const along = o.axis === "y" ? [0, 1] : [1, 0];
  const len = n * pitch;
  const cx = x0 + along[0] * (len / 2 - pitch / 2), cy = y + along[1] * (len / 2 - pitch / 2);
  g.add(boxC(cx, cy, z0, along[0] ? len : 2.5, along[1] ? len : 2.5, o.body ?? 2.5, o.female ? M.black : M.black));
  for (let i = 0; i < n; i++) {
    const px = x0 + along[0] * i * pitch, py = y + along[1] * i * pitch;
    if (o.female) g.add(boxC(px, py, z0 + (o.body ?? 2.5) - 0.01, 1, 1, 0.05, M.chip));
    else g.add(boxC(px, py, z0 + (o.down ?? -3), 0.64, 0.64, (o.pin ?? 8.5), M.gold));
  }
  return g;
}

export function group(...items) {
  const g = new THREE.Group();
  for (const i of items.flat()) if (i) g.add(i);
  return g;
}
