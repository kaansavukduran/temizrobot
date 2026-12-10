// Şekil 4.1–4.3 · Lehim figürleri, 3B. Birim: mm. x = izleyiciye doğru, y = sol, z = yukarı.
// 4.1 Lehim noktası: havya, ped, pin ve lehim teli; 8 adım.
// 4.2 İyi ve kötü lehim: beş lehim türü yan yana.
// 4.3 Kablo ekleme: iki kablo uç uca lehimlenir, daralan makaron ile kapatılır; 8 adım.
// Kablolar ve lehim teli fizik kablosudur (rope.js): sabit boy, yerçekimi, bükülme sınırı, cisimlerden geçmez.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, rod, cylAlong, sphere, group } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";

const UP = new THREE.Vector3(0, 1, 0);
const V = (...a) => new THREE.Vector3(...a);
const smooth = (t) => t * t * (3 - 2 * t);

// Dönel (lathe) katı: profil [r, z] çiftleri, z ekseni etrafında. Profil kapalı çizilir (iç yarıçap > 0 ise halka).
// Profil kendiliğinden kapatılır (son nokta = ilk nokta): kapalı katı olur, iç yüzey de çizilir.
function closeProfile(p) {
  const [a, b] = [p[0], p[p.length - 1]];
  return a[0] === b[0] && a[1] === b[1] ? p : [...p, a];
}
function latheZ(profile, material, seg = 48) {
  const g = new THREE.LatheGeometry(closeProfile(profile).map(([r, z]) => new THREE.Vector2(Math.max(0.001, r), z)), seg);
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Ortak adım oynatıcı. phases: [{ name, text, dur }]. enter(i, instant): hedefleri kurar. Çalıştır: adımlar sırayla gelir.
function phaseRunner(api, phases, enter) {
  const st = { i: 0, t: 0 };
  function setMode(i, instant = false) {
    st.i = (i + phases.length) % phases.length;
    st.t = 0;
    enter(st.i, instant);
    api.onMode?.(phases[st.i]);
  }
  function tickRun(dt, run) {
    st.t += dt;
    if (run && st.t > phases[st.i].dur) setMode(st.i + 1);
  }
  return { st, setMode, tickRun, status: () => `${st.i + 1}/${phases.length} · ${phases[st.i].name}: ${phases[st.i].text}` };
}

// Havya (A01): yerel eksen +y = uçtan sapa. Uç (0,0,0).
function makeIron() {
  const g = new THREE.Group();
  const tipMat = mat(0x6d6a66, { rough: 0.5, metal: 0.7 });
  const tip = new THREE.Group();
  tip.add(sphere([0, 0, 0], 0.5, tipMat, 16));
  tip.add(rod([0, 0, 0], [0, 9, 0], 0.5, tipMat, 20, 1.6));
  g.add(tip);
  g.add(rod([0, 9, 0], [0, 12, 0], 1.6, M.steel, 20, 1.6));
  g.add(rod([0, 12, 0], [0, 40, 0], 2.4, M.steel, 24));
  g.add(rod([0, 22, 0], [0, 26, 0], 3.0, mat(0x8c939c, { rough: 0.3, metal: 0.9 }), 6));
  g.add(rod([0, 40, 0], [0, 46, 0], 3.4, mat(0x2b2c2f, { rough: 0.6 }), 24, 5));
  g.add(rod([0, 46, 0], [0, 104, 0], 5, mat(0x2f6fd0, { rough: 0.55 }), 28, 5.4));
  for (let i = 0; i < 9; i++) g.add(rod([0, 50 + i * 5.5, 0], [0, 52 + i * 5.5, 0], 5.25, mat(0x1d1f22, { rough: 0.9 }), 28, 5.65));
  g.add(rod([0, 104, 0], [0, 116, 0], 5.4, mat(0x1d1f22, { rough: 0.7 }), 24, 2.4));
  return { g, tipMat };
}

// ======================================================================
// Şekil 4.1 · Lehim noktası
// ======================================================================
export const JOINT_INFO = {
  "A05": { name: "Kart desteği / üçüncü el", short: "Kart desteği", group: "Çalışma yeri", role: "Kartı masadan yukarıda ve sabit tutar. Lehim soğurken kart oynamamalı." },
  "P25": { name: "Delikli pertinaks (perfboard)", short: "Pertinaks", group: "Kart", role: "Pratik kartı. Delikler arası 2,54 mm'dir. Bakır pedler üst yüzdedir." },
  "P25-ped": { name: "Bakır ped", short: "Bakır ped", group: "Kart", role: "Deliğin çevresindeki bakır halka. Lehim bu yüzeye yapışır. Havya pedi ve pini birlikte ısıtır." },
  "P27": { name: "Header pinleri ve plastik gövde", short: "Header pinleri", group: "Kart", role: "Kare kesitli metal pinler. Plastik gövde kartın altına dayanır, pinler pedlerin ortasından çıkar." },
  "LEHIM": { name: "Lehim noktası", short: "Lehim noktası", group: "Kart", role: "İyi lehim pedin tamamını kaplar ve pine doğru incelen parlak bir koni olur. Erirken parlak sarı, soğuyunca gümüş renkli." },
  "A01": { name: "Havya", short: "Havya", group: "Aletler", role: "Ucu 330–350 °C'ye ayarlanır. Sadece sap kısmından tutulur (HV-02). Uç yatayla yaklaşık 45° açı yapar." },
  "A02": { name: "Lehim teli, 0,8 mm", short: "Lehim teli", group: "Aletler", role: "Havyanın karşı tarafından birleşme yerine verilir. Erir ve pede akar. Tel elde tutulur ve hafifçe sarkar." },
  "MAT": { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: "Çalışma yeri", role: "Çalışma yüzeyi (Adım 3.1)." },
};
export const JOINT_GROUPS = ["Kart", "Aletler", "Çalışma yeri"];
export const JOINT_PHASES = [
  { id: "hazirla", name: "Hazırla", dur: 2.2, text: "Havya 330–350 °C'de. Kart sabit. Pin pedin ortasında." },
  { id: "kalayla", name: "Ucu kalayla", dur: 2.8, text: "Lehim telini havyanın ucuna değdir. Uç parlak ve gümüş renkli olur." },
  { id: "yerlestir", name: "Havyayı yerleştir", dur: 2.2, text: "Havya ucunu pede ve pine aynı anda değdir. Havya yatayla yaklaşık 45° açı yapar." },
  { id: "isit", name: "Isıt", dur: 2.2, text: "Ped ve pini 1–2 saniye ısıt. Havyayı oynatma." },
  { id: "ver", name: "Lehim ver", dur: 2.6, text: "Lehim telini karşı taraftan pede ve pine değdir. Lehimi havyaya değil, birleşme yerine ver." },
  { id: "tel", name: "Teli çek", dur: 1.6, text: "Lehim pedi kaplayınca lehim telini çek." },
  { id: "havya", name: "Havyayı çek", dur: 2, text: "Teli çektikten sonra havyayı pinin yönünde yukarı çek." },
  { id: "sogut", name: "Soğut", dur: 3.4, text: "Lehim noktasına 3 saniye dokunma. Kartı oynatma. Sonuç: parlak, düzgün bir koni." },
];

const PITCH = 2.54;
const BT = 15.6; // kart üst yüzü
// İyi lehim profili [r, z] (pin çevresinde, ped üstünde). İç yarıçap pinin içinde kalır (lehim pini ıslatır).
const GOOD = [[0.2, 1.55], [0.42, 1.45], [0.5, 1.15], [0.62, 0.8], [0.82, 0.45], [1.05, 0.16], [1.18, 0.02], [1.18, 0], [0.2, 0]];

function perfBoard(api, { x0, x1, y0, y1 }, holes) {
  // Kart gövdesi + her deliğin bakır pedi (InstancedMesh) ve koyu delik ağzı.
  const board = box(x0, y0, BT - 1.6, x1 - x0, y1 - y0, 1.6, mat(0xc9a46a, { rough: 0.75 }), 0.3);
  const ring = new THREE.LatheGeometry([new THREE.Vector2(0.5, 0), new THREE.Vector2(0.95, 0), new THREE.Vector2(0.95, 0.05), new THREE.Vector2(0.5, 0.05), new THREE.Vector2(0.5, 0)], 24);
  ring.rotateX(Math.PI / 2);
  const pads = new THREE.InstancedMesh(ring, M.copper, holes.length);
  const dark = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 16), mat(0x1a1410, { rough: 1 }), holes.length);
  const m4 = new THREE.Matrix4();
  holes.forEach(([x, y], i) => {
    pads.setMatrixAt(i, m4.makeTranslation(x, y, BT));
    dark.setMatrixAt(i, m4.makeTranslation(x, y, BT + 0.01));
  });
  api.add("P25", group(board, pads, dark));
}

export function buildJoint(api) {
  const { add } = api;
  add("MAT", box(-70, -60, -2, 140, 120, 2, mat(api.theme === "dark" ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 3), { shadow: false });
  // Kart desteği: iki blok, kart uçları üstlerine oturur.
  add("A05", group(box(-9, -15, 0, 18, 6, BT - 1.6, mat(0x8b8f96, { rough: 0.6 }), 0.8), box(-9, 9, 0, 18, 6, BT - 1.6, mat(0x8b8f96, { rough: 0.6 }), 0.8)), { ex: [0, 0, -10] });
  const holes = [];
  for (let i = -3; i <= 3; i++) for (let j = -5; j <= 5; j++) {
    const x = i * PITCH, y = j * PITCH + PITCH / 2;
    if (Math.abs(x) < 0.1 && Math.abs(y - PITCH * 0.5) < 0.1) continue; // hedef ped ayrı parça
    holes.push([x, y]);
  }
  perfBoard(api, { x0: -9.5, x1: 9.5, y0: -15, y1: 15 }, holes);

  // Header: 4 pin, y boyunca. Pin 0 lehimli, pin 1 hedef, pin 2–3 boş.
  const PY = [-1.5, -0.5, 0.5, 1.5].map((k) => k * PITCH);
  const header = group(box(-1.25, PY[0] - 1.27, BT - 1.6 - 2.5, 2.5, 4 * PITCH, 2.5, mat(0x1d1e20, { rough: 0.6 }), 0.2));
  for (const y of PY) header.add(boxC(0, y, BT - 1.6 - 2.5 - 6, 0.64, 0.64, 6 + 2.5 + 1.6 + 3, M.gold));
  add("P27", header, { ex: [0, 0, -12] });
  // Hedef ped (ısınınca hafif kızarır).
  const padMesh = latheZ([[0.5, 0], [0.95, 0], [0.95, 0.05], [0.5, 0.05]], M.copper, 32);
  padMesh.position.set(0, PY[1], BT);
  add("P25-ped", padMesh);
  // Lehim: pin 0 hazır (soğumuş), pin 1 adımlarla büyür.
  const done = latheZ(GOOD, M.solder);
  done.position.set(0, PY[0], BT + 0.05);
  const joint = latheZ(GOOD, mat(0xd4d7db, { rough: 0.15, metal: 1 }));
  joint.position.set(0, PY[1], BT + 0.05);
  joint.scale.setScalar(0.001);
  add("LEHIM", group(done, joint), { ex: [0, 0, 6] });

  // Havya: arkadan (-x) 45° ile gelir. Uç küresi pin yüzüne ve pede değer.
  const iron = makeIron();
  add("A01", iron.g, { ex: [-30, 0, 20] });
  const IDIR = V(-1, 0, 1).normalize();
  const C_I = V(-0.32 - 0.55, PY[1], BT + 0.05 + 0.5);
  // Lehim teli: önden (+x) ve hafif yandan gelir. Teli el tutar (sahne dışında); tel hafifçe sarkar.
  const WDIR = V(0.82, 0.3, 0.5).normalize();
  const C_W = V(0.32 + 0.48, PY[1] + 0.15, BT + 0.05 + 0.48);
  const wireCols = [{ type: "floor", z: 0 }, boxCol(-9.5, -15, BT - 1.6, 19, 30, 1.6), boxCol(-9, -15, 0, 18, 6, BT - 1.6), boxCol(-9, 9, 0, 18, 6, BT - 1.6), ...PY.map((y) => boxCol(-0.32, y - 0.32, BT, 0.64, 0.64, 3))];
  const wire = new Rope({ a: C_W.toArray(), aDir: WDIR.toArray(), b: C_W.clone().addScaledVector(WDIR, 70).toArray(), length: 74, radius: 0.4, n: 32, colliders: wireCols, material: mat(0xc9ccd0, { rough: 0.3, metal: 0.9 }) });
  wire.name = "lehim teli";
  add("A02", wire.mesh, { ex: [20, 0, 15] });

  const P = { iron: C_I.clone(), ironGoal: C_I.clone(), wire: C_W.clone(), wireGoal: C_W.clone(), fill: 0, fillGoal: 0, lit: 0, heat: 0, tin: 0 };
  const ironAt = (d, up = 0) => C_I.clone().addScaledVector(IDIR, d).add(V(0, 0, up));
  const READY = ironAt(18, 4);
  const wireAt = (d) => C_W.clone().addScaledVector(WDIR, d);
  const POSES = [
    () => [ironAt(48, 10), wireAt(34)],
    () => [READY, READY.clone().add(V(0.95, 0, 0.1))],
    () => [C_I, wireAt(12)],
    () => [C_I, wireAt(12)],
    () => [C_I, C_W],
    () => [C_I, wireAt(16)],
    () => [C_I.clone().add(V(0, 0, 9)), wireAt(30)],
    () => [ironAt(48, 10), wireAt(34)],
  ];
  const run = phaseRunner(api, JOINT_PHASES, (i, instant) => {
    const [ig, wg] = POSES[i]();
    P.ironGoal.copy(ig);
    P.wireGoal.copy(wg);
    P.fillGoal = i >= 4 ? 1 : 0;
    if (i < 4) P.fill = 0;
    if (instant) { P.iron.copy(ig); P.wire.copy(wg); P.fill = P.fillGoal; P.tin = i >= 1 ? 1 : 0; P.lit = i >= 4 && i < 7 ? 1 : 0; P.heat = i >= 3 && i < 7 ? 1 : 0; }
    wake = 3;
  });

  const ironMeshes = [];
  let wake = 3;
  function place() {
    iron.g.position.copy(P.iron);
    iron.g.quaternion.setFromUnitVectors(UP, IDIR);
    wire.setEnds(P.wire, P.wire.clone().addScaledVector(WDIR, 70), WDIR, WDIR.clone().negate());
    const f = Math.max(0.001, P.fill);
    joint.scale.set(f, f, Math.max(0.001, f ** 0.8));
  }
  function settle() {
    place();
    wire.reset(0.03);
    for (let t = 0; t < 1.5; t += 1 / 120) wire.step(1 / 120, 40);
    wire.relax(200);
    wire.update();
  }
  run.setMode(0, true);
  settle();
  iron.g.traverse((m) => m.isMesh && ironMeshes.push(m));

  const k = (dt, r) => 1 - Math.exp(-dt * r);
  return {
    ropes: [wire],
    MODES: JOINT_PHASES,
    setMode: run.setMode,
    settle(i) { run.setMode(i, true); settle(); },
    status: run.status,
    tick(dt, s) {
      run.tickRun(dt, s.run);
      const i = run.st.i;
      // Havya önce yukarı, sonra hedefe gider (ped üstünde kaymaz).
      const d = P.iron.distanceTo(P.ironGoal);
      if (d > 0.01) {
        const next = P.iron.clone().lerp(P.ironGoal, k(dt, 4));
        if (d > 3 && P.ironGoal.z < P.iron.z) next.z = Math.max(next.z, P.iron.z - 0.5);
        P.iron.copy(next);
        wake = 2;
      }
      if (P.wire.distanceTo(P.wireGoal) > 0.01) { P.wire.lerp(P.wireGoal, k(dt, 4)); wake = 2; }
      // Lehim: tel değince akar (ver adımında), sonra soğur.
      if (i === 4 && P.wire.distanceTo(C_W) < 0.6) P.fill = Math.min(1, P.fill + dt / 1.4);
      else if (i > 4) P.fill = 1;
      if (i === 1 && P.wire.distanceTo(P.wireGoal) < 0.3) P.tin = Math.min(1, P.tin + dt * 1.5);
      P.heat += ((i >= 3 && i < 7 ? 1 : 0) - P.heat) * k(dt, i === 7 ? 0.8 : 2.5);
      P.lit += ((i >= 4 && i < 7 ? 1 : 0) - P.lit) * k(dt, i === 7 ? 0.9 : 4);
      place();
      // Renkler: kalaylı uç parlak gümüş; sıcak lehim sarı-turuncu ışır; ped ısınınca hafif kızarır.
      iron.tipMat.color.setRGB(0.43 + 0.4 * P.tin, 0.42 + 0.42 * P.tin, 0.4 + 0.45 * P.tin);
      ironMeshes[0].material.color.copy(iron.tipMat.color);
      ironMeshes[1].material.color.copy(iron.tipMat.color);
      ironMeshes[0].material.roughness = ironMeshes[1].material.roughness = 0.5 - 0.35 * P.tin;
      joint.material.emissive.setRGB(1, 0.62, 0.18);
      joint.material.emissiveIntensity = 0.9 * P.lit;
      padMesh.material.emissive.setRGB(0.9, 0.25, 0.05);
      padMesh.material.emissiveIntensity = 0.35 * P.heat;
      if (wake > 0) {
        wake -= dt;
        const n = Math.min(6, Math.ceil(dt * 120));
        for (let j = 0; j < n; j++) wire.step(1 / 120, 24);
        if (wake <= 0) wire.relax(30);
        wire.update();
      }
    },
  };
}

// ======================================================================
// Şekil 4.2 · İyi ve kötü lehim
// ======================================================================
export const QUALITY_INFO = {
  "J-iyi": { name: "İyi lehim", short: "İyi lehim", group: "Lehim türleri", role: "Parlak ve düzgün bir koni. Pedin tamamını kaplar. Pinin şekli lehimin altından görünür. Kontrol listesindeki 5 maddeyi geçer." },
  "J-soguk": { name: "Soğuk lehim", short: "Soğuk lehim", group: "Lehim türleri", role: "Mat, gri ve pürüzlü bir topak. Pedin kenarına yayılmaz. Neden: ped ve pin yeterince ısınmadı veya lehim soğurken kart oynadı. Düzelt: havyayı pede ve pine 2 saniye tut, biraz taze lehim ver." },
  "J-fazla": { name: "Fazla lehim", short: "Fazla lehim", group: "Lehim türleri", role: "Pinin çevresinde top gibi şişkin bir lehim. Pinin şekli görünmez. Neden: lehim teli çok uzun süre verildi. Düzelt: fazla lehimi lehim pompası veya lehim emme teli ile al." },
  "J-kopru": { name: "Lehim köprüsü", short: "Lehim köprüsü", group: "Lehim türleri", role: "İki komşu pedi birleştiren lehim. Kısa devreye neden olur. Neden: fazla lehim veya havya iki pede birden değdi. Düzelt: temiz havya ucunu iki ped arasından çek; olmazsa lehim emme teli kullan. Multimetre süreklilik modunda bip vermemeli." },
  "J-az": { name: "Az lehim", short: "Az lehim", group: "Lehim türleri", role: "Ped tam kaplanmaz. Pedin bakırı görünür. Pinin çevresinde boşluk kalır. Neden: lehim teli çok erken çekildi. Düzelt: pede ve pine havyayı değdir, biraz daha lehim ver." },
  "P25": JOINT_INFO["P25"],
  "P27": JOINT_INFO["P27"],
  "A05": JOINT_INFO["A05"],
  "MAT": JOINT_INFO["MAT"],
};
export const QUALITY_GROUPS = ["Lehim türleri", "Kart", "Çalışma yeri"];
export const QUALITY_MODES = [
  { id: "J-iyi", name: "İyi", label: "İyi lehim" },
  { id: "J-soguk", name: "Soğuk", label: "Soğuk lehim" },
  { id: "J-fazla", name: "Fazla", label: "Fazla lehim" },
  { id: "J-kopru", name: "Köprü", label: "Lehim köprüsü" },
  { id: "J-az", name: "Az", label: "Az lehim" },
];

export function buildQuality(api) {
  const { add } = api;
  add("MAT", box(-70, -60, -2, 140, 120, 2, mat(api.theme === "dark" ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 3), { shadow: false });
  add("A05", group(box(-9, -15, 0, 18, 5, BT - 1.6, mat(0x8b8f96, { rough: 0.6 }), 0.8), box(-9, 10, 0, 18, 5, BT - 1.6, mat(0x8b8f96, { rough: 0.6 }), 0.8)), { ex: [0, 0, -10] });
  // Altı pin y boyunca. Sıra: iyi, soğuk, fazla, köprü (iki pin), az.
  const PY = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * PITCH);
  const holes = [];
  for (let i = -3; i <= 3; i++) for (let j = -5; j <= 5; j++) {
    const x = i * PITCH, y = j * PITCH + PITCH / 2;
    const pin = Math.abs(x) < 0.1 && PY.some((p) => Math.abs(p - y) < 0.1);
    holes.push([x, y, pin]);
  }
  // Pinli pedler lehimin altında kalır; az lehimde ped görünür (açık bakır).
  perfBoard(api, { x0: -9.5, x1: 9.5, y0: -15, y1: 15 }, holes.map(([x, y]) => [x, y]));
  const header = group(box(-1.25, PY[0] - 1.27, BT - 1.6 - 2.5, 2.5, 6 * PITCH, 2.5, mat(0x1d1e20, { rough: 0.6 }), 0.2));
  for (const y of PY) header.add(boxC(0, y, BT - 1.6 - 2.5 - 6, 0.64, 0.64, 6 + 2.5 + 1.6 + 3, M.gold));
  add("P27", header, { ex: [0, 0, -12] });

  const shiny = mat(0xd4d7db, { rough: 0.15, metal: 1 });
  const dull = mat(0x9a9ca0, { rough: 0.85, metal: 0.4 });
  const put = (code, prof, y, m) => { const j = latheZ(prof, m); j.position.set(0, y, BT + 0.05); add(code, j, { ex: [6, 0, 4] }); return j; };
  put("J-iyi", GOOD, PY[0], shiny);
  // Soğuk: pedin ortasında topak, kenara yayılmaz; yüzey pürüzlü (köşe sesi).
  const cold = latheZ([[0.2, 1.5], [0.55, 1.42], [0.82, 1.15], [0.92, 0.75], [0.85, 0.35], [0.68, 0.08], [0.62, 0], [0.2, 0]], dull, 40);
  {
    const pos = cold.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const r = Math.hypot(x, y);
      if (r < 0.3 || z < 0.02) continue;
      const n = 1 + 0.06 * Math.sin(x * 23 + z * 17) * Math.cos(y * 19);
      pos.setXYZ(i, x * n, y * n, z);
    }
    cold.geometry.computeVertexNormals();
  }
  cold.position.set(0, PY[1], BT + 0.05);
  add("J-soguk", cold, { ex: [6, 0, 4] });
  put("J-fazla", [[0.2, 2.6], [0.45, 2.55], [0.95, 2.35], [1.35, 1.95], [1.55, 1.4], [1.5, 0.8], [1.3, 0.3], [1.15, 0.05], [1.12, 0], [0.2, 0]], PY[2], shiny);
  // Köprü: iki komşu pinin lehimi ve aralarındaki lehim şeridi tek parça.
  const br = group();
  for (const y of [PY[3], PY[4]]) { const j = latheZ(GOOD, shiny); j.position.set(0, y, BT + 0.05); br.add(j); }
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, PITCH - 0.6, 6, 16), shiny);
  bar.position.set(0, (PY[3] + PY[4]) / 2, BT + 0.05 + 0.25);
  bar.scale.set(1.6, 1, 0.75);
  br.add(bar);
  add("J-kopru", br, { ex: [6, 0, 4] });
  put("J-az", [[0.2, 0.75], [0.42, 0.62], [0.52, 0.3], [0.6, 0.06], [0.62, 0], [0.2, 0]], PY[5], shiny);

  // Çalıştır: kart döner tabla gibi yavaşça döner (her açıdan bak).
  const root = api.root;
  let ang = 0;
  return {
    MODES: QUALITY_MODES,
    status: () => "Bir lehim türünün üstüne gel veya alttaki düğmeye bas: adı, nedeni ve düzeltme yolu görünür.",
    tick(dt, s) {
      if (s.run) ang += dt * 0.5;
      root.rotation.z = ang;
    },
  };
}

// ======================================================================
// Şekil 4.3 · Kablo ekleme ve makaron
// ======================================================================
export const SPLICE_INFO = {
  "MAT": { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: "Çalışma yeri", role: "Çalışma yüzeyi. Isıya dayanır; kablolar ve ek üstünde durur." },
  "A05": { name: "Ağırlık takozları", short: "Takozlar", group: "Çalışma yeri", role: "Kabloları kanallarından tutar, lehim sırasında oynamaz. Elinle tutma: bakır çok ısınır." },
  "P28-A": { name: "Silikon kablo, 24–26 AWG (sol)", short: "Sol kablo", group: "Kablolar", role: "Ucundan 7 mm yalıtım soyulur. Bakır teller bükülüp düzlenir. Kablo esnektir; masada serbest kıvrılır." },
  "P28-B": { name: "Silikon kablo, 24–26 AWG (sağ)", short: "Sağ kablo", group: "Kablolar", role: "Bakır ucu sol kablonun bakırının yanına konur. Uçlar 7 mm üst üste biner." },
  "YALITIM": { name: "Soyulan yalıtım parçaları", short: "Soyulan yalıtım", group: "Kablolar", role: "Kablo soyucu ile çıkarılan 7 mm'lik silikon kılıflar. At." },
  "LEHIM": { name: "Lehim", short: "Lehim", group: "Kablolar", role: "İki bakır ucu tek parça yapar. İyi lehim parlak ve düzgündür. Tellerin şekli altından görünür." },
  "P29": { name: "Daralan makaron", short: "Makaron", group: "Kablolar", role: "Lehimden ÖNCE kabloya geçirilir. Isıyla en çok yarı çapa iner. Kabloya oturunca durur (burada 4,2 → yaklaşık 2,9 mm) ve bağlantıyı yalıtır." },
  "A01": { name: "Havya", short: "Havya", group: "Aletler", role: "Bakır uçları ısıtır. Lehim teli havyaya değil, bakıra verilir." },
  "A08": { name: "Isı tabancası", short: "Isı tabancası", group: "Aletler", role: "Makaronu daraltır. Makaronun 3–5 cm uzağında tut. Pile ve plastik parçalara doğru tutma (HV-09)." },
};
export const SPLICE_GROUPS = ["Kablolar", "Aletler", "Çalışma yeri"];
export const SPLICE_PHASES = [
  { id: "soy", name: "Kabloları soy", dur: 2.4, text: "İki kablonun ucundan 7 mm yalıtım soy. Bakır telleri parmağınla bük ve düzle." },
  { id: "makaron", name: "Makaronu geçir", dur: 2.6, text: "Makaronu kablolardan birine geçir. Makaronu lehim yerinden en az 1 cm uzakta tut." },
  { id: "ustuste", name: "Uçları üst üste koy", dur: 2.8, text: "İki bakır ucu yan yana, üst üste bindir. Kabloları takozlarla sabitle." },
  { id: "lehimle", name: "Lehimle", dur: 2.8, text: "Havyayı bakır uçlara değdir. 2 saniye ısıt. Lehim telini bakıra ver. Lehim tellerin arasına akar." },
  { id: "sogut", name: "Soğut", dur: 2.4, text: "Havyayı çek. Lehimin 5 saniye soğumasını bekle. Kabloları oynatma." },
  { id: "kaydir", name: "Makaronu kaydır", dur: 2.6, text: "Makaronu lehim noktasının üstüne kaydır. Makaron iki yalıtımı da en az 5 mm kaplamalı." },
  { id: "isit", name: "Makaronu ısıt", dur: 3, text: "Isı tabancasını makaronun 3–5 cm uzağında tut. Makaron daralıp kabloya oturana kadar ısıt." },
  { id: "bitti", name: "Bitti", dur: 3, text: "Makaron sıkı oturur ve bakır görünmez. Kabloları iki yöne hafifçe çek. Bağlantı kopmamalı." },
];

export function buildSplice(api) {
  const { add } = api;
  add("MAT", box(-135, -45, -2, 270, 90, 2, mat(api.theme === "dark" ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 3), { shadow: false });
  const RW = 0.7; // kablo yarıçapı (yalıtım)
  const JZ = 1.5; // ek ekseninin yüksekliği
  const STRIP = 7;
  // Takozlar: kablo alttaki kanaldan geçer (kanal 3,2 mm geniş, 2,6 mm yüksek).
  const blockMat = mat(0x9a7b55, { rough: 0.8 });
  const blocks = [];
  for (const x of [-80, 80]) {
    blocks.push(boxCol(x - 7, -9, 0, 14, 7.4, 9), boxCol(x - 7, 1.6, 0, 14, 7.4, 9), boxCol(x - 7, -1.6, 2.6, 14, 3.2, 6.4));
  }
  add("A05", group(...blocks.map((b) => box(b.min[0], b.min[1], b.min[2], b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2], blockMat, 0.5))), { ex: [0, 0, 15] });

  // Bakır uç: 7 tel, hafif bükülmüş (sarmal). Yerel: +x yönünde STRIP boyunda, eksen (0,0,0)'dan başlar.
  const copperEnd = () => {
    const g = new THREE.Group();
    const strands = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * 0.2, Math.sin((i * Math.PI) / 3) * 0.2])];
    for (const [a, b] of strands) {
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const t = s / 12, th = t * 1.6 * Math.PI;
        pts.push(V(t * STRIP, a * Math.cos(th) - b * Math.sin(th), a * Math.sin(th) + b * Math.cos(th)));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.1, 6, false), M.copper));
    }
    return g;
  };
  // Kablolar: uzak uç takozun ötesinde masada, yakın uç (bakırın başladığı yer) ekte.
  const shrinkWall = { type: "pipeX", x0: -70, x1: -50, c: [0, 2.1], ri: 1.85 }; // makaronun içi (kablo içinde kalır), canlı güncellenir
  const cols = [{ type: "floor", z: 0 }, ...blocks, shrinkWall];
  const red = mat(0xc62828, { rough: 0.5 });
  const ropeA = new Rope({ a: [-112, -0.3, RW], aDir: [1, 0, 0], b: [-3.5, -0.3, JZ], bDir: [-1, 0, 0], length: 109.5, radius: RW, n: 80, colliders: cols, material: red });
  const ropeB = new Rope({ a: [3.5, 0.3, JZ], aDir: [1, 0, 0], b: [112, 0.3, RW], bDir: [-1, 0, 0], length: 109.5, radius: RW, n: 80, colliders: cols, material: red.clone() });
  ropeA.name = "sol kablo"; ropeB.name = "sağ kablo";
  linkRopes(ropeA, ropeB);
  const cuA = copperEnd(), cuB = copperEnd();
  cuB.rotation.z = Math.PI;
  const gA = group(ropeA.mesh), gB = group(ropeB.mesh);
  const endA = new THREE.Group(), endB = new THREE.Group();
  endA.add(cuA); endB.add(cuB);
  gA.add(endA); gB.add(endB);
  add("P28-A", gA, { ex: [0, -14, 0] });
  add("P28-B", gB, { ex: [0, 14, 0] });
  // Soyulan yalıtım: uçtaki 7 mm'lik kılıflar (halka), soyma adımında uçtan çıkıp masaya düşer.
  const sleeve = () => latheZ([[0.32, 0], [RW, 0], [RW, STRIP], [0.32, STRIP]], red.clone(), 20);
  const slA = sleeve(), slB = sleeve();
  slA.rotation.y = Math.PI / 2; slB.rotation.y = Math.PI / 2;
  const slG = group(slA, slB);
  add("YALITIM", slG);
  // Lehim: iki bakırı saran parlak kapsül.
  const solder = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 5.6, 6, 18), mat(0xd4d7db, { rough: 0.15, metal: 1 }));
  solder.rotation.z = Math.PI / 2;
  solder.position.set(0, 0, JZ);
  add("LEHIM", solder, { ex: [0, 0, 8] });
  // Makaron: kalın duvarlı halka (kapalı katı). Boy 20 mm. Dış yarıçap ısıyla 2,1 → 1,45 mm.
  const shrinkG = new THREE.Group();
  const shrinkMesh = latheZ([[1.85, 0], [2.1, 0], [2.1, 20], [1.85, 20]], mat(0x18191b, { rough: 0.6 }), 32);
  shrinkMesh.rotation.y = Math.PI / 2;
  shrinkMesh.position.x = -10;
  shrinkG.add(shrinkMesh);
  let shrinkR = 2.1;
  add("P29", shrinkG, { ex: [0, 0, 10] });
  // Havya ve ısı tabancası.
  const iron = makeIron();
  add("A01", iron.g, { ex: [-20, -20, 25] });
  const IDIR = V(-0.35, -0.75, 0.56).normalize();
  const gun = new THREE.Group();
  {
    const body = mat(0xd9822b, { rough: 0.55 });
    gun.add(cylAlong([0, 0, 0], [0, 0, 1], 9, 4, mat(0x3a3d42, { rough: 0.5, metal: 0.6 }), 32));
    gun.add(cylAlong([0, 0, 4], [0, 0, 1], 11, 40, M.steel, 32));
    gun.add(cylAlong([0, 0, 44], [0, 0, 1], 22, 46, body, 40));
    gun.add(box(-8, -60, 64, 16, 44, 22, body, 6));
    gun.add(box(-7, -62, 14, 14, 18, 56, mat(0x2b2c2f, { rough: 0.7 }), 5));
    const glow = cylZ(0, 0, -0.01, 8.5, 0.02, mat(0x000000, { rough: 1 }), 24);
    gun.add(glow);
    gun.userData.glow = glow;
  }
  add("A08", gun, { ex: [0, -20, 40] });

  const P = {
    b: V(19, 0.3, JZ), bGoal: V(19, 0.3, JZ), sx: -60, sxGoal: -60, fillGoal: 0, sr: 1, srGoal: 1, strip: 1, stripGoal: 1, fill: 0, lit: 0, heat: 0,
    iron: V(0, 0, 0), ironGoal: V(0, 0, 0), gun: V(0, 0, 0), gunGoal: V(0, 0, 0), flip: 1,
  };
  const C_I = V(0, -0.85, JZ + 0.9);
  const IRON_FAR = C_I.clone().addScaledVector(IDIR, 60).add(V(0, 0, 10));
  // Tabanca kullanılmazken masanın yanında arka ucunun üstünde dik durur (ağız yukarı).
  const GUN_FAR = V(60, 75, 84), GUN_ON = V(0, -6, 40);
  const FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI), NOQ = new THREE.Quaternion();
  const POSES = [
    // [b ucu, makaron x, makaron r, soyma, lehim, havya, tabanca]
    [V(19, 0.3, JZ), -60, 1, 1, 0, IRON_FAR, GUN_FAR],
    [V(19, 0.3, JZ), -36, 1, 0, 0, IRON_FAR, GUN_FAR],
    [V(3.5, 0.3, JZ), -36, 1, 0, 0, IRON_FAR, GUN_FAR],
    [V(3.5, 0.3, JZ), -36, 1, 0, 1, C_I, GUN_FAR],
    [V(3.5, 0.3, JZ), -36, 1, 0, 1, IRON_FAR, GUN_FAR],
    [V(3.5, 0.3, JZ), 0, 1, 0, 1, IRON_FAR, GUN_FAR],
    [V(3.5, 0.3, JZ), 0, 0, 0, 1, IRON_FAR, GUN_ON],
    [V(3.5, 0.3, JZ), 0, 0, 0, 1, IRON_FAR, GUN_FAR],
  ];
  let wake = 3;
  const run = phaseRunner(api, SPLICE_PHASES, (i, instant) => {
    const [b, sx, sr, strip, fill, ig, gg] = POSES[i];
    P.bGoal.copy(b); P.sxGoal = sx; P.srGoal = sr; P.stripGoal = i === 0 ? 1 : 0; P.ironGoal.copy(ig); P.gunGoal.copy(gg);
    P.fillGoal = fill;
    if (i === 0) { P.strip = 1; P.fill = 0; P.sr = 1; P.sx = -60; P.b.copy(b); }
    if (instant) { P.b.copy(b); P.sx = sx; P.sr = sr; P.strip = strip; P.fill = fill; P.iron.copy(ig); P.gun.copy(gg); P.flip = gg === GUN_FAR ? 1 : 0; P.lit = i === 3 ? 1 : 0; P.heat = i === 6 ? 1 : 0; }
    wake = 3;
  });
  const ironMeshes = [];
  iron.g.traverse((m) => m.isMesh && ironMeshes.push(m));

  // Makaron geometrisi (yarıçap ve merkez yüksekliği): r = 2,1 → 1,45 mm (iç yarıçap kablolara oturur, daha çok daralamaz). Makaron masada yatar (alt yüzü z = 0'da),
  // daraldıkça ekin ekseni üstünde ortalanır.
  function shrinkShape() {
    const s = P.sr; // 1 = geniş, 0 = daralmış
    const ro = 1.45 + 0.65 * s, ri = ro - 0.25 - 0.15 * (1 - s);
    return { ro, ri, cz: ro + (JZ - ro) * (1 - s) };
  }
  function place() {
    // Sol kablo sabit. Sağ kablonun ucu P.b'ye gider.
    // Sağ kablo bütün olarak kayar (takoz kanalında): uzak ucu da ucuyla birlikte gider.
    ropeB.setEnds(P.b, [P.b.x + 108.5, 0.3, RW], [1, 0, 0], [-1, 0, 0]);
    ropeA.setEnds([-112, -0.3, RW], [-3.5, -0.3, JZ], [1, 0, 0], [-1, 0, 0]);
    endA.position.set(-3.5, -0.3, JZ);
    endB.position.copy(P.b);
    // Soyulan kılıflar: soy adımında uçtan çıkar, masaya iner.
    const t = smooth(1 - P.strip);
    slA.position.set(-3.5 + 10 * t, -0.3 - 9 * t, JZ + (RW - JZ) * t);
    slB.position.set(19 - 10 * t, 0.3 + 9 * t, JZ + (RW - JZ) * t);
    slB.rotation.y = -Math.PI / 2;
    const f = Math.max(0.001, P.fill);
    solder.scale.set(f, f, f);
    const sh = shrinkShape();
    if (Math.abs(sh.ro - shrinkR) > 0.002) {
      shrinkR = sh.ro;
      shrinkMesh.geometry.dispose();
      const g = new THREE.LatheGeometry(closeProfile([[sh.ri, 0], [sh.ro, 0], [sh.ro, 20], [sh.ri, 20]]).map(([r, z]) => new THREE.Vector2(r, z)), 32);
      g.rotateX(Math.PI / 2);
      g.computeVertexNormals();
      shrinkMesh.geometry = g;
    }
    shrinkG.position.set(P.sx, 0, sh.cz);
    shrinkWall.x0 = P.sx - 11.5; shrinkWall.x1 = P.sx + 11.5; // uçtan 1,5 mm dışarıda da (kablo makaron ağzında kırılmaz)
    shrinkWall.c[1] = sh.cz; shrinkWall.ri = sh.ri;
    iron.g.position.copy(P.iron);
    iron.g.quaternion.setFromUnitVectors(UP, IDIR);
    gun.position.copy(P.gun);
    gun.quaternion.slerpQuaternions(NOQ, FLIP, P.flip);
  }
  function settle() {
    place();
    ropeA.reset(0); ropeB.reset(0);
    for (let t = 0; t < 2; t += 1 / 120) { ropeA.step(1 / 120, 40); ropeB.step(1 / 120, 40); }
    for (let k = 0; k < 200; k++) { ropeA.relax(1); ropeB.relax(1); }
    ropeA.update(); ropeB.update();
  }
  run.setMode(0, true);
  settle();
  const k = (dt, r) => 1 - Math.exp(-dt * r);
  return {
    ropes: [ropeA, ropeB],
    MODES: SPLICE_PHASES,
    setMode: run.setMode,
    settle(i) { run.setMode(i, true); settle(); },
    status: run.status,
    tick(dt, s) {
      run.tickRun(dt, s.run);
      const i = run.st.i;
      const kk = k(dt, 3.5);
      if (P.b.distanceTo(P.bGoal) > 0.01) { P.b.lerp(P.bGoal, kk); wake = 2; }
      P.sx += (P.sxGoal - P.sx) * kk;
      P.sr += (P.srGoal - P.sr) * k(dt, i === 6 ? 1.6 : 6);
      P.strip += (P.stripGoal - P.strip) * k(dt, 2.5);
      if (i === 3 && P.iron.distanceTo(C_I) < 0.4) P.fill = Math.min(1, P.fill + dt / 1.2);
      else if (i > 3) P.fill = 1;
      else if (i < 3) P.fill = 0;
      P.iron.lerp(P.ironGoal, k(dt, 3));
      P.gun.lerp(P.gunGoal, k(dt, 2.5));
      P.flip += ((P.gunGoal === GUN_FAR ? 1 : 0) - P.flip) * k(dt, 2.5);
      P.lit += ((i === 3 ? 1 : 0) - P.lit) * k(dt, i === 4 ? 1 : 4);
      P.heat += ((i === 6 ? 1 : 0) - P.heat) * k(dt, 3);
      place();
      solder.material.emissive.setRGB(1, 0.62, 0.18);
      solder.material.emissiveIntensity = 0.9 * P.lit;
      const glow = gun.userData.glow;
      glow.material.emissive.setRGB(1, 0.35, 0.08);
      glow.material.emissiveIntensity = 2.5 * P.heat;
      ironMeshes[0].material.color.setRGB(0.83, 0.84, 0.85);
      ironMeshes[1].material.color.setRGB(0.83, 0.84, 0.85);
      if (wake > 0) {
        wake -= dt;
        const n = Math.min(6, Math.ceil(dt * 120));
        for (let j = 0; j < n; j++) { ropeA.step(1 / 120, 24); ropeB.step(1 / 120, 24); }
        if (wake <= 0) for (let q = 0; q < 30; q++) { ropeA.relax(1); ropeB.relax(1); }
        ropeA.update(); ropeB.update();
      }
    },
  };
}
