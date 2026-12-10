// Fizik kurallarına uyan kablo: Verlet ip modeli.
// Kablo sabit uzunlukta noktalar zinciridir. Yerçekimi aşağı çeker. Bükülme direnci kabloyu kırılmadan eğer.
// Çarpışma: zemin, kutu, dik silindir (delikli disk dahil), kapsül (prob sapı). Kablo cisimlerin içinden geçmez.
// Birim: mm, saniye. Eksen: z yukarı (model koordinatı).

import * as THREE from "three";

const G = -9810; // mm/s²

// Çarpıştırıcılar. Her biri: { type, ... }. Nokta yarıçapı r kadar şişirilir.
// box:     { min:[x,y,z], max:[x,y,z] }
// cylZ:    { c:[x,y], r, z0, z1, holes:[{c:[x,y], r}] }  (delikli disk: delik içindeki nokta serbest)
// capsule: { a:[x,y,z], b:[x,y,z], r, floor? }  (a ve b canlı Vector3 da olabilir; floor: kapsül masada yatabilir)
// floor:   { z }
// pipeX:   { x0, x1, c:[y,z], ri }  (yatay boru içi: kablo borunun içinde kalır)
function pushOut(p, c, r) {
  if (c.type === "floor") {
    if (p.z < c.z + r) { p.z = c.z + r; return 1; }
    return 0;
  }
  if (c.type === "box") {
    const [x0, y0, z0] = c.min, [x1, y1, z1] = c.max;
    if (p.x < x0 - r || p.x > x1 + r || p.y < y0 - r || p.y > y1 + r || p.z < z0 - r || p.z > z1 + r) return 0;
    // En kısa çıkış yönü.
    const d = [p.x - (x0 - r), x1 + r - p.x, p.y - (y0 - r), y1 + r - p.y, p.z - (z0 - r), z1 + r - p.z];
    let k = 0;
    for (let i = 1; i < 6; i++) if (d[i] < d[k] && !(c.noBottom && i === 4)) k = i;
    if (k === 0) p.x = x0 - r; else if (k === 1) p.x = x1 + r;
    else if (k === 2) p.y = y0 - r; else if (k === 3) p.y = y1 + r;
    else if (k === 4) p.z = z0 - r; else p.z = z1 + r;
    return 2;
  }
  if (c.type === "cylZ") {
    if (p.z < c.z0 - r || p.z > c.z1 + r) return 0;
    // Delik ağzının keskin kenarı: kablo kenarı kesmez, kenarın çevresinden kıvrılır.
    for (const h of c.holes || []) {
      const hx = p.x - h.c[0], hy = p.y - h.c[1];
      const hr = Math.hypot(hx, hy);
      if (hr < 1e-6 || hr > h.r + r) continue;
      for (const zr of [c.z0, c.z1]) {
        const dr = hr - h.r, dz = p.z - zr;
        const inSlab = p.z > c.z0 && p.z < c.z1;
        const d = Math.hypot(dr, dz);
        if (d >= r || d < 1e-6 || (inSlab && dr > 0)) continue;
        if (dr > 0 && dz * (zr === c.z1 ? 1 : -1) < 0) continue;
        const k = r / d;
        const nr = h.r + dr * k;
        p.x = h.c[0] + (hx / hr) * nr; p.y = h.c[1] + (hy / hr) * nr; p.z = zr + dz * k;
        return 3;
      }
    }
    const dx = p.x - c.c[0], dy = p.y - c.c[1];
    const rr = Math.hypot(dx, dy);
    if (rr > c.r + r) return 0;
    for (const h of c.holes || []) {
      const hx = p.x - h.c[0], hy = p.y - h.c[1];
      const hr = Math.hypot(hx, hy);
      if (hr < h.r - r) return 0; // delikten geçiyor
      if (hr < h.r + r && hr > 1e-6) {
        // Delik kenarına çarpıyor: deliğin içine doğru it.
        const k = (h.r - r) / hr;
        p.x = h.c[0] + hx * k; p.y = h.c[1] + hy * k;
        return 3;
      }
    }
    const up = c.z1 + r - p.z, down = p.z - (c.z0 - r), side = c.r + r - rr;
    if (side < up && side < down && rr > 1e-6) {
      const k = (c.r + r) / rr;
      p.x = c.c[0] + dx * k; p.y = c.c[1] + dy * k;
    } else if (up <= down) p.z = c.z1 + r;
    else p.z = c.z0 - r;
    return 4;
  }
  if (c.type === "pipeX") {
    // Yatay borunun (makaron) içi: nokta x aralığındaysa boru ekseninden en çok (ri − kablo yarıçapı) uzakta kalır.
    if (p.x < c.x0 || p.x > c.x1) return 0;
    const rr = c.ri - (r - 0.3);
    const dy = p.y - c.c[0], dz = p.z - c.c[1];
    const d = Math.hypot(dy, dz);
    if (d <= rr) return 0;
    const k = Math.max(0, rr) / d;
    p.y = c.c[0] + dy * k; p.z = c.c[1] + dz * k;
    return 6;
  }
  if (c.type === "capsule") {
    const a = c.a.isVector3 ? c.a : new THREE.Vector3(...c.a);
    const b = c.b.isVector3 ? c.b : new THREE.Vector3(...c.b);
    const ab = _v1.subVectors(b, a);
    const t = Math.max(0, Math.min(1, _v2.subVectors(p, a).dot(ab) / Math.max(1e-9, ab.lengthSq())));
    const q = _v3.copy(a).addScaledVector(ab, t);
    const d = p.distanceTo(q);
    const R = c.r + r;
    if (d >= R) return 0;
    if (d < 1e-6) { p.z += R; return 5; }
    // Kapsül masada yatıyorsa altından itme kabloyu zemine sıkıştırır: alttaki noktayı yana it.
    const n = _v2.subVectors(p, q);
    if (c.floor !== undefined && n.z < 0) {
      n.z = 0;
      const h = n.length();
      if (h < 1e-6) n.set(0, 1, 0); else n.multiplyScalar(1 / h);
      const off = Math.sqrt(Math.max(0, R * R - (p.z - q.z) ** 2));
      p.x = q.x + n.x * off; p.y = q.y + n.y * off;
      return 5;
    }
    p.copy(q).addScaledVector(n, R / d);
    return 5;
  }
  return 0;
}
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();

export class Rope {
  // a, b: uç noktalar. aDir, bDir: kablonun uçtan çıkış yönü (konnektör ekseni).
  // length: kablo boyu (mm). radius: kablo yarıçapı. colliders: çarpıştırıcı listesi.
  constructor({ a, b, aDir, bDir, length, radius = 1, n, colliders = [], stiffness = 0.35, damping = 0.985, friction = 0.6, material, radial = 10, via = null }) {
    // via: elle döşenmiş kablonun ara noktaları. Kablo bu yol boyunca serilir, sonra yerçekimiyle yerine oturur.
    this.via = via ? via.map((v) => new THREE.Vector3(...v)) : null;
    this.r = radius;
    this.len = length;
    this.n = n || Math.max(12, Math.min(90, Math.round(length / (radius * 3.2))));
    this.seg = length / (this.n - 1);
    this.colliders = colliders;
    this.stiffness = stiffness;
    this.damping = damping;
    this.friction = friction;
    this.radial = radial;
    this.p = [];
    this.q = [];
    this.contact = new Uint8Array(this.n);
    this.setEnds(a, b, aDir, bDir);
    // Başlangıç: uçlar arasında düz çizgi, ortası biraz yukarıda (kablo sonra düşer ve yerleşir).
    // Yol noktası varsa kablo o yol boyunca eşit aralıklı serilir.
    for (let i = 0; i < this.n; i++) { this.p.push(new THREE.Vector3()); this.q.push(new THREE.Vector3()); }
    this.lay(0.15);
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.others = [];
  }
  setEnds(a, b, aDir, bDir) {
    this.w = null;
    this.A = new THREE.Vector3(...(a.isVector3 ? a.toArray() : a));
    this.B = new THREE.Vector3(...(b.isVector3 ? b.toArray() : b));
    this.aDir = aDir ? new THREE.Vector3(...(aDir.isVector3 ? aDir.toArray() : aDir)).normalize() : null;
    this.bDir = bDir ? new THREE.Vector3(...(bDir.isVector3 ? bDir.toArray() : bDir)).normalize() : null;
  }
  pin() {
    const n = this.n, p = this.p;
    p[0].copy(this.A);
    p[n - 1].copy(this.B);
    // Konnektör kabloyu kendi ekseninde tutar: ilk iki nokta o yönde durur.
    if (this.aDir) { p[1].copy(this.A).addScaledVector(this.aDir, this.seg); p[2].copy(this.A).addScaledVector(this.aDir, this.seg * 2); }
    if (this.bDir) { p[n - 2].copy(this.B).addScaledVector(this.bDir, this.seg); p[n - 3].copy(this.B).addScaledVector(this.bDir, this.seg * 2); }
  }
  // Sabit (iğneli) noktalar: uçtaki ilk ve son 3 nokta (konnektör içinde). Ağırlıkları 0'dır.
  weights() {
    if (this.w) return this.w;
    const n = this.n, w = new Float32Array(n).fill(1);
    w[0] = w[n - 1] = 0;
    if (this.aDir) w[1] = w[2] = 0;
    if (this.bDir) w[n - 2] = w[n - 3] = 0;
    return (this.w = w);
  }
  // İki nokta arası uzaklık kısıtı. mode 0: tam eşit, 1: en az L0 (bükülme sınırı).
  link(i, j, L0, k, mode) {
    const w = this.w, wi = w[i], wj = w[j], ws = wi + wj;
    if (!ws) return;
    const a = this.p[i], b = this.p[j];
    const d = _v2.subVectors(b, a);
    const L = d.length() || 1e-9;
    if (mode === 1 && L >= L0) return;
    const c = ((L - L0) / L) * k / ws;
    a.addScaledVector(d, c * wi);
    b.addScaledVector(d, -c * wj);
  }
  step(dt, iters = 24) {
    const { p, q, n, seg } = this;
    const w = this.weights();
    this.pin();
    const g = G * dt * dt;
    for (let i = 0; i < n; i++) {
      if (!w[i]) continue;
      const v = _v1.subVectors(p[i], q[i]).multiplyScalar(this.damping);
      if (this.contact[i]) { v.x *= 1 - this.friction; v.y *= 1 - this.friction; }
      q[i].copy(p[i]);
      p[i].add(v);
      p[i].z += g;
    }
    // Bükülme sınırı: komşu iki parça arası açı en çok MAXB. Bunun altında kablo serbestçe eğilir;
    // ayrıca küçük bir esneklik kabloyu düzleşmeye çeker (gerçek kablonun yay etkisi).
    const MAXB = (22 * Math.PI) / 180;
    const minSkip = seg * 2 * Math.cos(MAXB / 2);
    const minSkip3 = seg * 3 * Math.cos(MAXB / 2) * 0.985;
    let near = this.colliders;
    for (let it = 0; it < iters; it++) {
      for (let i = 0; i < n - 1; i++) this.link(i, i + 1, seg, 1, 0);
      for (let i = 0; i < n - 2; i++) this.link(i, i + 2, minSkip, 1, 1);
      for (let i = 0; i < n - 3; i++) this.link(i, i + 3, minSkip3, 0.6, 1);
      for (let i = 0; i < n - 2; i++) this.link(i, i + 2, seg * 2, this.stiffness * 0.08, 1);
      // Çarpışma. Hız için: sadece kablonun kutusuna yakın çarpıştırıcılar denenir (sonuç aynıdır).
      if (it % 8 === 0) near = this.nearColliders(near);
      for (let i = 0; i < n; i++) {
        if (!w[i]) { this.contact[i] = 0; continue; }
        let hit = 0;
        for (const c of near) hit |= pushOut(p[i], c, this.r + 0.3); // 0,3 mm pay: eğri noktalar arasında cisme değmez
        this.contact[i] = hit ? 1 : 0;
      }
      // Diğer kablolarla çarpışma (kablolar birbirinin içinden geçmez). Uzak noktalar karekök almadan elenir.
      for (const o of this.others) {
        const R = this.r + o.r + (this.linkPad ?? 0.3), R2 = R * R;
        const op = o.p, on = o.n - 3;
        for (let i = 3; i < n - 3; i++) {
          const pi = p[i];
          for (let j = 3; j < on; j++) {
            const pj = op[j];
            const dx = pi.x - pj.x;
            if (dx > R || dx < -R) continue;
            const dy = pi.y - pj.y;
            if (dy > R || dy < -R) continue;
            const dz = pi.z - pj.z;
            if (dz > R || dz < -R) continue;
            const L2 = dx * dx + dy * dy + dz * dz;
            if (L2 >= R2 || L2 < 1e-12) continue;
            const L = Math.sqrt(L2), k = ((R - L) / L) * 0.5;
            pi.x += dx * k; pi.y += dy * k; pi.z += dz * k;
            pj.x -= dx * k; pj.y -= dy * k; pj.z -= dz * k;
          }
        }
      }
    }
  }
  // Kablonun kutusuna 12 mm'den yakın çarpıştırıcılar (zemin hep dahil).
  nearColliders() {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const v of this.p) { if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z; }
    const m = 12;
    return this.colliders.filter((c) => {
      if (c.type === "box") return !(c.max[0] < x0 - m || c.min[0] > x1 + m || c.max[1] < y0 - m || c.min[1] > y1 + m || c.max[2] < z0 - m || c.min[2] > z1 + m);
      if (c.type === "cylZ") return !(c.c[0] + c.r < x0 - m || c.c[0] - c.r > x1 + m || c.c[1] + c.r < y0 - m || c.c[1] - c.r > y1 + m || c.z1 < z0 - m || c.z0 > z1 + m);
      return true;
    });
  }
  // Kabloyu uçlar arasında yeniden ser (ani konum değişiminde: önceki şekil cisimlerin arasında takılı kalmasın).
  reset(lift = 0.15) {
    this.lay(lift);
    this.pin();
    return this;
  }
  lay(lift) {
    const A = this.A, B = this.B, n = this.n;
    if (this.via) {
      const pts = [A, ...this.via, B];
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
      const L = cum[cum.length - 1];
      let k = 1;
      for (let i = 0; i < n; i++) {
        const d = (i / (n - 1)) * L;
        while (k < pts.length - 1 && cum[k] < d) k++;
        const t = (d - cum[k - 1]) / Math.max(1e-9, cum[k] - cum[k - 1]);
        this.p[i].lerpVectors(pts[k - 1], pts[k], t);
        this.q[i].copy(this.p[i]);
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const v = A.clone().lerp(B, t);
      v.z += Math.sin(t * Math.PI) * Math.min(40, this.len * lift);
      this.p[i].copy(v);
      this.q[i].copy(v);
    }
  }
  // Kablo dengeye gelene kadar benzet (yapım anında).
  settle(seconds = 3, dt = 1 / 240) {
    for (let t = 0; t < seconds; t += dt) this.step(dt);
    this.relax(300);
    this.update();
    return this;
  }
  // Gevşetme: yerçekimi olmadan sadece kısıtlar. Kablonun kendi sertliği ağırlığını taşır
  // (bu boyda ince bir kablo zincir gibi sarkmaz). Hız sıfırlanır.
  relax(rounds = 40) {
    for (let k = 0; k < rounds; k++) {
      for (let i = 0; i < this.n; i++) this.q[i].copy(this.p[i]);
      this.step(0, 24);
    }
    for (let i = 0; i < this.n; i++) this.q[i].copy(this.p[i]);
    return this;
  }
  // Hareket enerjisi: küçükse kablo durmuştur.
  energy() {
    let e = 0;
    for (let i = 0; i < this.n; i++) e += this.p[i].distanceToSquared(this.q[i]);
    return e;
  }
  update() {
    const curve = new THREE.CatmullRomCurve3(this.p, false, "centripetal");
    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.TubeGeometry(curve, this.n * 3, this.r, this.radial, false);
  }
  // Denetim: en keskin bükülme (derece) ve uzama oranı.
  stats() {
    let maxBend = 0, total = 0, at = 0;
    for (let i = 1; i < this.n - 1; i++) {
      const a = _v1.subVectors(this.p[i], this.p[i - 1]).normalize();
      const b = _v2.subVectors(this.p[i + 1], this.p[i]).normalize();
      const ang = (Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * 180) / Math.PI;
      if (ang > maxBend) { maxBend = ang; at = i; }
    }
    for (let i = 0; i < this.n - 1; i++) total += this.p[i].distanceTo(this.p[i + 1]);
    return { maxBend, stretch: total / this.len, at: `${at}/${this.n - 1}`, where: this.p[at].toArray().map((x) => Math.round(x)) };
  }
}

// Birden çok kabloyu birlikte benzet (birbirine çarparlar).
export function linkRopes(...ropes) {
  for (const r of ropes) r.others = ropes.filter((o) => o !== r);
}

// Kutu çarpıştırıcısı: köşe (x,y,z0) ve boyut.
export const boxCol = (x, y, z0, w, d, h, o = {}) => ({ type: "box", min: [x, y, z0], max: [x + w, y + d, z0 + h], ...o });
