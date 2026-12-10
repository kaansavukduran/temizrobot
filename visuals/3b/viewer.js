// Ortak 3B görüntüleyici (Three.js). Bütün 3B figürler bu dosyayı kullanır.
// Özellikler: döndür / yakınlaş / kaydır, parçalara ayır (patlatma), parça üstüne gelince bilgi,
// tıklayınca seç, "sadece bunu göster", parça listesi ile gizle / göster, kabuğu saydam yap,
// hazır bakış açıları, çalıştırma animasyonu, açık / koyu tema.
// Birim: milimetre. Model z yukarı kurulur; kök grup onu Three.js'nin y yukarı düzenine çevirir.

import * as THREE from "three";
import { OrbitControls } from "./vendor/three/OrbitControls.js";
import { RoomEnvironment } from "./vendor/three/RoomEnvironment.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ---------- Sayfa iskeleti ----------
const CSS = `
:root{color-scheme:light dark}
*{box-sizing:border-box}
body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink)}
body[data-theme=light]{--bg:#f4f3ef;--card:#fff;--ink:#1d1f23;--mute:#6b6f76;--line:#d9d7d0;--accent:#c2410c;--btn:#f0eee8;--btnOn:#1d1f23;--btnOnInk:#fff}
body[data-theme=dark]{--bg:#141518;--card:#1c1e22;--ink:#e8e6e1;--mute:#9a9da3;--line:#30333a;--accent:#fb923c;--btn:#26292e;--btnOn:#e8e6e1;--btnOnInk:#141518}
.v3-wrap{max-width:1280px;margin:0 auto;padding:16px}
.v3-card{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}
.v3-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 16px;border-bottom:1px solid var(--line);font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
.v3-body{display:grid;grid-template-columns:minmax(0,1fr) 300px;grid-template-areas:'stage side' 'bar side'}
.v3-stage{grid-area:stage}.v3-side{grid-area:side}.v3-bar{grid-area:bar}
.v3-stage{position:relative;min-height:420px;height:min(72vh,720px);touch-action:none}
.v3-stage canvas{display:block;width:100%;height:100%;outline:none}
.v3-tip{position:absolute;pointer-events:none;max-width:260px;padding:8px 10px;border-radius:8px;background:var(--card);border:1px solid var(--line);box-shadow:0 6px 20px rgba(0,0,0,.18);font-size:13px;line-height:1.35;opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s}
.v3-tip[data-on]{opacity:1;transform:none}
.v3-tip b{display:block;font-size:13px}
.v3-tip code{font:12px ui-monospace,Menlo,Consolas,monospace;color:var(--accent)}
.v3-hint{position:absolute;left:12px;bottom:10px;font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;color:var(--mute);pointer-events:none;letter-spacing:.04em}
.v3-load{position:absolute;inset:0;display:grid;place-items:center;color:var(--mute);font-size:14px}
.v3-side{border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0;max-height:min(72vh,720px)}
.v3-info{padding:14px 16px;border-bottom:1px solid var(--line);min-height:150px}
.v3-info h2{margin:0 0 2px;font-size:16px}
.v3-info .code{font:12px ui-monospace,Menlo,Consolas,monospace;color:var(--accent)}
.v3-info p{margin:6px 0 10px;font-size:14px}
.v3-info .row{display:flex;gap:6px;flex-wrap:wrap}
.v3-list{overflow:auto;padding:8px 8px 12px;flex:1}
.v3-list h3{margin:10px 8px 4px;font:11px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
.v3-item{display:flex;align-items:center;gap:8px;padding:3px 8px;border-radius:6px;font-size:13px;cursor:pointer}
.v3-item:hover,.v3-item[data-sel]{background:var(--btn)}
.v3-item input{margin:0;accent-color:var(--accent)}
.v3-item code{font:11px ui-monospace,Menlo,Consolas,monospace;color:var(--mute);min-width:28px}
.v3-item span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v3-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;border-top:1px solid var(--line)}
.v3-bar .grp{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.v3-bar label{font-size:13px;color:var(--mute);display:flex;align-items:center;gap:6px}
.v3-bar input[type=range]{width:150px;accent-color:var(--accent)}
button.v3b{font:13px system-ui,sans-serif;padding:6px 10px;border-radius:6px;border:1px solid var(--line);background:var(--btn);color:var(--ink);cursor:pointer}
button.v3b:hover{border-color:var(--mute)}
button.v3b[aria-pressed=true]{background:var(--btnOn);color:var(--btnOnInk);border-color:var(--btnOn)}
.v3-foot{display:flex;justify-content:space-between;gap:12px;padding:8px 16px;border-top:1px solid var(--line);font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;color:var(--mute);letter-spacing:.04em}
.v3-cap{max-width:1280px;margin:10px auto 30px;padding:0 16px;color:var(--mute);font-size:14px}
.v3-cap a{color:var(--accent)}
@media (max-width:860px){.v3-body{grid-template-columns:1fr;grid-template-areas:'stage' 'bar' 'side'}.v3-hint{display:none}.v3-side{border-left:0;border-top:1px solid var(--line);max-height:none}.v3-list{max-height:320px}.v3-stage{height:62vh;min-height:340px}}
.v3-lab{position:absolute;left:0;top:0;pointer-events:none;font:11px/1.2 ui-monospace,Menlo,Consolas,monospace;padding:2px 6px;border-radius:4px;background:var(--card);color:var(--ink);border-left:3px solid var(--c);white-space:nowrap;opacity:0;transition:opacity .2s;box-shadow:0 1px 4px rgba(0,0,0,.18)}
.v3-lab[data-on]{opacity:.95}
.v3-sw{width:10px;height:10px;border-radius:2px;flex:none;background:var(--c)}
.v3-info dl{margin:8px 0 0;font-size:13px;line-height:1.5}
.v3-info dt{font-weight:600;margin-top:6px}
.v3-info dd{margin:0}
`;

function el(tag, attrs = {}, html = "") {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}

// ---------- Görüntüleyici ----------
// opts: { fig, title, caption, info: {code:{name,role,qty,group}}, groups: [..], build(api), views, camera, explodeLabel, runLabel, layers }
export function mountViewer(opts) {
  const theme = new URLSearchParams(location.search).get("tema") === "koyu" || opts.theme === "dark" ? "dark" : "light";
  document.body.dataset.theme = theme;
  document.head.append(el("style", {}, CSS));

  const wrap = el("div", { class: "v3-wrap" });
  const card = el("div", { class: "v3-card" });
  card.append(el("div", { class: "v3-head" }, `<span>${opts.fig}</span><span>${opts.title}</span>`));
  const body = el("div", { class: "v3-body" });
  const stage = el("div", { class: "v3-stage" });
  const canvas = el("canvas", { tabindex: "0", "aria-label": opts.ariaLabel || opts.title });
  const tip = el("div", { class: "v3-tip", role: "status" });
  const load = el("div", { class: "v3-load" }, "3B model yükleniyor…");
  stage.append(canvas, tip, el("div", { class: "v3-hint" }, opts.hint || "SÜRÜKLE: DÖNDÜR · TEKERLEK / İKİ PARMAK: YAKINLAŞ · SAĞ TIK: KAYDIR · TIKLA: SEÇ"), load);
  const side = el("div", { class: "v3-side" });
  const info = el("div", { class: "v3-info", "aria-live": "polite" });
  const list = el("div", { class: "v3-list" });
  side.append(info, list);
  body.append(stage, side);
  const bar = el("div", { class: "v3-bar" });
  body.append(bar);
  card.append(body);
  const foot = el("div", { class: "v3-foot" }, `<span data-mode></span><span data-readout></span>`);
  card.append(foot);
  wrap.append(card);
  document.body.append(wrap);
  if (opts.caption) document.body.append(el("div", { class: "v3-cap" }, opts.caption));
  const readout = foot.querySelector("[data-readout]");
  const modeText = foot.querySelector("[data-mode]");

  // ---------- Three.js ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  } catch (e) {
    load.textContent = "Bu tarayıcı WebGL desteklemiyor. Rehberdeki PNG görüntüsünü kullan.";
    throw e;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = theme === "dark" ? 1.05 : 1.0;

  const scene = new THREE.Scene();
  const BG = theme === "dark" ? 0x1c1e22 : 0xf1efea;
  scene.background = new THREE.Color(BG);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;

  const camera = new THREE.PerspectiveCamera(opts.fov || 34, 1, 5, 20000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = opts.minDistance || 80;
  controls.maxDistance = opts.maxDistance || 2400;
  controls.screenSpacePanning = true;

  scene.add(new THREE.HemisphereLight(0xfff6ea, theme === "dark" ? 0x202326 : 0x8a8478, theme === "dark" ? 0.7 : 0.9));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
  const S = opts.shadowSize || 700;
  key.position.set(S * 0.6, S * 1.3, S * 0.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 10, far: S * 4 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.6;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc8d8ff, 0.6);
  fill.position.set(-S, S * 0.5, -S * 0.3);
  scene.add(fill);

  // Zemin: gölge alan yuvarlak düzlem.
  const floorMat = new THREE.MeshStandardMaterial({ color: theme === "dark" ? 0x25282d : 0xe6e2d8, roughness: 0.95 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(opts.floorRadius || 1400, 96), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = opts.floorY ?? -0.5;
  floor.receiveShadow = true;
  scene.add(floor);
  if (opts.grid !== false) {
    const grid = new THREE.PolarGridHelper(opts.floorRadius || 1400, 16, 14, 96, theme === "dark" ? 0x34383f : 0xd2cdc1, theme === "dark" ? 0x2c3036 : 0xdcd8ce);
    grid.position.y = (opts.floorY ?? -0.5) + 0.3;
    scene.add(grid);
  }

  // Model kökü: model z yukarı kurulur; Three.js y yukarıdır.
  const root = new THREE.Group();
  root.rotation.x = -Math.PI / 2;
  scene.add(root);

  // ---------- Parça kaydı ----------
  const parts = []; // { code, obj, home, ex, layer, label }
  const layers = {}; // ad → { group, lift: Vector3 }
  const byCode = new Map();
  const spinners = [];
  const glass = []; // kabuk saydamlığı için
  function layer(name, lift = [0, 0, 0]) {
    if (!layers[name]) {
      const g = new THREE.Group();
      g.name = name;
      root.add(g);
      layers[name] = { group: g, lift: new THREE.Vector3(...lift) };
    }
    return layers[name];
  }
  // add(code, obj, { layer, ex, label }): obj model koordinatında (mm, z yukarı) kurulmuş bir Object3D.
  function add(code, obj, o = {}) {
    const L = layer(o.layer || "main");
    const g = new THREE.Group();
    g.add(obj);
    g.userData.code = code;
    L.group.add(g);
    const p = { code, obj: g, home: new THREE.Vector3(), ex: new THREE.Vector3(...(o.ex || [0, 0, 0])), layer: o.layer || "main", label: o.label, stage: o.stage || 0 };
    obj.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = o.shadow !== false;
        m.receiveShadow = true;
        m.userData.part = p;
        // Vurgu için her parça kendi malzeme kopyasını taşır.
        m.material = m.material.clone();
        m.userData.baseEmissive = m.material.emissive ? m.material.emissive.clone() : null;
        m.userData.base = { color: m.material.color?.clone(), map: m.material.map || null, metal: m.material.metalness, rough: m.material.roughness, opacity: m.material.opacity, transparent: m.material.transparent };
        if (o.glass) glass.push(m);
      }
    });
    parts.push(p);
    if (!byCode.has(code)) byCode.set(code, []);
    byCode.get(code).push(p);
    return g;
  }
  function spin(obj, axis, rate, when = "run") {
    spinners.push({ obj, axis: new THREE.Vector3(...axis).normalize(), rate, when, angle: 0, base: obj.quaternion.clone() });
  }

  // ---------- Model ----------
  const api = { THREE, add, layer, spin, theme, root, scene, renderer };
  for (const [n, l] of Object.entries(opts.layers || {})) layer(n, l);
  const model = opts.build(api) || {};

  // ---------- Kamera ve bakış açıları ----------
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const VIEWS = opts.views || {};
  let camGoal = null;
  function goView(name, instant = false) {
    const v = VIEWS[name];
    if (!v) return;
    const target = new THREE.Vector3(...v.target);
    const pos = new THREE.Vector3(...v.pos);
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    if (aspect < 1.1) pos.sub(target).multiplyScalar(Math.min(2.1, 1.1 / aspect ** 0.85)).add(target);
    if (instant || reduced) {
      camera.position.copy(pos);
      controls.target.copy(target);
    } else camGoal = { from: camera.position.clone(), fromT: controls.target.clone(), pos, target, t0: performance.now() };
    view = name;
  }
  let view = "genel";

  // ---------- Durum ----------
  const state = { explode: 0, explodeGoal: 0, run: false, glass: false, sel: null, hover: null, iso: null, touched: false, time: 0, colors: false, labels: false };

  let handle = null;
  // ---------- Renk kodu ----------
  // Her parça kodu tek düz renk alır. Kaynak: info[code].color; yoksa grubun ton ailesinden sırayla.
  const FAM = [[0, 72], [210, 70], [32, 85], [140, 55], [275, 55], [50, 80], [185, 60], [330, 60]];
  const colorOf = new Map();
  {
    const grps = opts.groups || [...new Set(Object.values(opts.info).map((i) => i.group))];
    const codes = [...byCode.keys()];
    grps.forEach((gname, gi) => {
      const cs = codes.filter((c) => opts.info[c]?.group === gname).sort();
      const [h, sat] = FAM[gi % FAM.length];
      cs.forEach((c, k) => {
        const l = theme === "dark" ? 58 : 50;
        const hue = h + (k % 2 ? 12 : -12) * Math.ceil(k / 2);
        colorOf.set(c, opts.info[c]?.color || `hsl(${(hue + 360) % 360}, ${sat}%, ${l + (k % 3) * 7 - 7}%)`);
      });
    });
    for (const c of codes) if (!colorOf.has(c)) colorOf.set(c, opts.info[c]?.color || "hsl(0, 0%, 60%)");
  }
  function setColors(v) {
    state.colors = v;
    bColors?.setAttribute("aria-pressed", String(v));
    for (const p of parts) {
      const col = new THREE.Color(colorOf.get(p.code));
      p.obj.traverse((m) => {
        if (!m.isMesh || !m.userData.base?.color) return;
        const b = m.userData.base;
        if (v) { m.material.color.copy(col); m.material.map = null; m.material.metalness = 0; m.material.roughness = 0.6; }
        else { m.material.color.copy(b.color); m.material.map = b.map; m.material.metalness = b.metal; m.material.roughness = b.rough; }
        m.material.needsUpdate = true;
      });
    }
  }
  let bColors = null, bLabels = null;
  // ---------- Kontrol çubuğu ----------
  const mk = (label, title, fn, pressed) => {
    const b = el("button", { class: "v3b", type: "button", title }, label);
    if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click", () => { state.touched = true; fn(b); });
    return b;
  };
  const g1 = el("div", { class: "grp" });
  const bExplode = mk(opts.explodeLabel || "Parçala", "Parçaları ayır veya birleştir (E)", () => setExplode(state.explodeGoal > 0.5 ? 0 : 1), false);
  const range = el("input", { type: "range", min: "0", max: "100", value: "0", "aria-label": "Ayrılma miktarı" });
  range.addEventListener("input", () => { state.touched = true; state.explodeGoal = state.explode = range.value / 100; sync(); });
  const lab = el("label", {}, "Ayır");
  lab.append(range);
  g1.append(bExplode, lab);
  const g2 = el("div", { class: "grp" });
  const bRun = mk(opts.runLabel || "Çalıştır", "Animasyonu başlat veya durdur (Boşluk)", () => setRun(!state.run), false);
  g2.append(bRun);
  let bGlass = null;
  if (glass.length) {
    bGlass = mk(opts.glassLabel || "Kabuğu saydam yap", opts.glassTitle || "Üst kabuğu saydam yap", () => setGlass(!state.glass), false);
    g2.append(bGlass);
  }
  bColors = mk("Renk kodu", "Her parçayı tek renkle göster (C)", () => setColors(!state.colors), false);
  bLabels = mk("Etiketler", "Parça adlarını göster (L)", () => setLabels(!state.labels), false);
  g1.append(bColors, bLabels);
  const g3 = el("div", { class: "grp" });
  for (const [name, v] of Object.entries(VIEWS)) if (v.label) g3.append(mk(v.label, `${v.label} bakış`, () => goView(name)));
  const g4 = el("div", { class: "grp" });
  g4.append(mk("Hepsini göster", "Gizlenen parçaları geri getir", () => showAll()));
  const themeLink = el("button", { class: "v3b", type: "button" }, theme === "dark" ? "Açık tema" : "Koyu tema");
  themeLink.addEventListener("click", () => {
    const u = new URL(location.href);
    if (theme === "dark") u.searchParams.delete("tema");
    else u.searchParams.set("tema", "koyu");
    location.href = u.toString();
  });
  g4.append(themeLink);
  const g0 = el("div", { class: "grp", role: "group", "aria-label": opts.extraLabel || "Modlar" });
  for (const x of opts.extra || []) {
    const b = mk(x.label, x.title || x.label, () => x.do(handle, b), x.pressed ?? undefined);
    b.dataset.extra = x.id || x.label;
    g0.append(b);
  }
  if ((opts.extra || []).length) bar.append(g0);
  bar.append(g1, g2, g3, g4);

  function setExplode(v, moveCam = true) {
    if (moveCam && opts.explodeView && !state.iso) {
      const ev = opts.explodeView;
      VIEWS.__ex = ev;
      if (v > 0.5) goView("__ex"); else goView(view === "__ex" ? "genel" : view);
      if (v > 0.5) view = "__ex";
    }
    state.explodeGoal = v;
    bExplode.setAttribute("aria-pressed", String(v > 0.5));
    bExplode.textContent = v > 0.5 ? opts.joinLabel || "Birleştir" : opts.explodeLabel || "Parçala";
    if (reduced) { state.explode = v; sync(); }
  }
  function setRun(v) {
    state.run = v;
    bRun.setAttribute("aria-pressed", String(v));
    bRun.textContent = v ? "Durdur" : opts.runLabel || "Çalıştır";
    modeText.textContent = v ? (opts.runText || "Çalışıyor") : "";
  }
  function setGlass(v) {
    state.glass = v;
    bGlass?.setAttribute("aria-pressed", String(v));
    for (const m of glass) {
      m.material.transparent = v;
      m.material.opacity = v ? 0.18 : 1;
      m.material.depthWrite = !v;
      m.castShadow = !v;
      m.material.needsUpdate = true;
    }
  }

  // ---------- Parça listesi ----------
  const checks = new Map();
  const rows = new Map();
  const groups = opts.groups || [...new Set(Object.values(opts.info).map((i) => i.group))];
  for (const gname of groups) {
    const codes = [...byCode.keys()].filter((c) => opts.info[c]?.group === gname).sort();
    if (!codes.length) continue;
    list.append(el("h3", {}, gname));
    for (const c of codes) {
      const i = opts.info[c];
      const row = el("div", { class: "v3-item", role: "button", tabindex: "0" });
      const cb = el("input", { type: "checkbox", "aria-label": `${c} göster` });
      cb.checked = true;
      cb.addEventListener("click", (e) => e.stopPropagation());
      cb.addEventListener("change", () => { state.touched = true; setVisible(c, cb.checked); });
      const n = byCode.get(c).length;
      row.append(cb, el("i", { class: "v3-sw", style: `--c:${colorOf.get(c)}` }), el("code", {}, c), el("span", { title: i.name }, `${i.short || i.name}${n > 1 ? ` ×${n}` : ""}`));
      row.addEventListener("click", () => { state.touched = true; select(c, true); });
      row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(c, true); } });
      list.append(row);
      checks.set(c, cb);
      rows.set(c, row);
    }
  }
  const unknown = [...byCode.keys()].filter((c) => !opts.info[c]);
  if (unknown.length) console.warn("Bilgisi olmayan parça kodları:", unknown);

  function setVisible(code, v) {
    for (const p of byCode.get(code) || []) p.obj.visible = v;
    const cb = checks.get(code);
    if (cb) cb.checked = v;
  }
  function showAll() {
    state.iso = null;
    for (const c of byCode.keys()) setVisible(c, true);
    renderInfo();
  }
  function isolate(code) {
    state.iso = code;
    state.sel = code;
    paint();
    for (const c of byCode.keys()) setVisible(c, c === code);
    frameCode(code);
    renderInfo();
  }
  function frameCode(code) {
    const b = new THREE.Box3();
    for (const p of byCode.get(code)) b.expandByObject(p.obj);
    const c = b.getCenter(new THREE.Vector3());
    const r = Math.max(30, b.getSize(new THREE.Vector3()).length() * 0.75);
    const dir = camera.position.clone().sub(controls.target).normalize();
    const pos = c.clone().add(dir.multiplyScalar(r / Math.tan((camera.fov * Math.PI) / 360)));
    camGoal = { from: camera.position.clone(), fromT: controls.target.clone(), pos, target: c, t0: performance.now() };
  }

  // ---------- Bilgi kutusu ----------
  function renderInfo() {
    const c = state.sel;
    if (!c) {
      info.innerHTML = `<h2>${opts.infoTitle || "Bir parça seç"}</h2><p>${opts.infoText || "Bir parçanın üstüne gel veya tıkla. Listeden bir parça seçebilirsin."}</p>`;
      readout.textContent = opts.readout || "";
      return;
    }
    const i = opts.info[c] || { name: c, role: "" };
    const n = byCode.get(c)?.length || 0;
    info.innerHTML = `<div class="code">${c}${i.qty ? ` · adet ${i.qty}` : ""}${n > 1 ? ` · figürde ${n}` : ""}</div><h2>${i.name}</h2><p>${i.role}</p>${i.like || i.without || i.detail ? `<dl>${i.like ? `<dt>Neye benzer</dt><dd>${i.like}</dd>` : ""}${i.without ? `<dt>Bu parça yoksa</dt><dd>${i.without}</dd>` : ""}${i.detail ? `<dt>Ayrıntı</dt><dd>${i.detail}</dd>` : ""}</dl>` : ""}<div class="row"></div>`;
    const row = info.querySelector(".row");
    if (state.iso === c) row.append(mk("Hepsini göster", "Bütün parçaları göster", () => { showAll(); goView(view); }));
    else row.append(mk("Sadece bunu göster", "Diğer parçaları gizle", () => isolate(c)));
    row.append(mk("Gizle", "Bu parçayı gizle", () => { setVisible(c, false); select(null); }));
    row.append(mk("Seçimi kaldır", "Seçimi kaldır", () => select(null)));
    readout.textContent = `${c} · ${i.short || i.name}`;
  }

  // ---------- Vurgu ----------
  const HL = new THREE.Color(theme === "dark" ? 0xff8a3d : 0xff6a00);
  function paint() {
    for (const p of parts) {
      const on = (state.hover === p.code || state.sel === p.code) && state.iso !== p.code;
      const k = (state.sel === p.code ? 0.3 : 0.18) * (theme === "dark" ? 0.7 : 1);
      p.obj.traverse((m) => {
        if (!m.isMesh || !m.material.emissive || !m.userData.baseEmissive) return;
        if (on) m.material.emissive.copy(HL).multiplyScalar(k);
        else m.material.emissive.copy(m.userData.baseEmissive);
      });
    }
    // Seçim varken diğer parçalar solar (%28 görünür).
    for (const p of parts) {
      const dim = state.sel && !state.iso && p.code !== state.sel;
      p.obj.traverse((m) => {
        if (!m.isMesh || !m.userData.base || glass.includes(m)) return;
        const b = m.userData.base;
        const want = dim ? 0.28 : b.opacity;
        if (m.material.opacity === want && m.material.transparent === (dim || b.transparent)) return;
        m.material.opacity = want;
        m.material.transparent = dim || b.transparent;
        m.material.depthWrite = !dim;
        m.material.needsUpdate = true;
      });
    }
    for (const [c, row] of rows) c === state.sel ? row.setAttribute("data-sel", "") : row.removeAttribute("data-sel");
  }
  function select(code, fromList = false) {
    state.sel = code;
    paint();
    renderInfo();
    if (code && fromList) {
      rows.get(code)?.scrollIntoView({ block: "nearest" });
      if (!checks.get(code)?.checked) setVisible(code, true);
    }
  }

  // ---------- İşaretçi ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObject(root, true).filter((h) => h.object.userData.part && isShown(h.object) && !(state.glass && glass.includes(h.object)));
    return hits[0]?.object.userData.part || null;
  }
  const isShown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const p = pick(e);
    const code = p?.code || null;
    if (code !== state.hover) { state.hover = code; paint(); }
    canvas.style.cursor = code ? "pointer" : "grab";
    if (code) {
      const i = opts.info[code] || { name: code, role: "" };
      tip.innerHTML = `<code>${code}</code><b>${i.name}</b>${i.role}`;
      const r = stage.getBoundingClientRect();
      let x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
      if (x + 270 > r.width) x = e.clientX - r.left - 276;
      if (y + 120 > r.height) y = e.clientY - r.top - 120;
      tip.style.left = `${Math.max(4, x)}px`;
      tip.style.top = `${Math.max(4, y)}px`;
      tip.setAttribute("data-on", "");
    } else tip.removeAttribute("data-on");
  });
  canvas.addEventListener("pointerleave", () => { state.hover = null; paint(); tip.removeAttribute("data-on"); });
  canvas.addEventListener("pointerdown", (e) => { state.touched = true; downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointerup", (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const p = pick(e);
    select(p ? p.code : null);
  });
  canvas.addEventListener("dblclick", (e) => { const p = pick(e); if (p) frameCode(p.code); });
  // Kısayollar sayfanın her yerinde çalışır; yazı alanı ve düğme odaktayken Boşluk ve harfler ona bırakılır.
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input[type=text],textarea,select")) return;
    if (e.key === " " && e.target !== canvas) return;
    if (e.key === "e" || e.key === "E") setExplode(state.explodeGoal > 0.5 ? 0 : 1);
    else if (e.key === " ") { e.preventDefault(); setRun(!state.run); }
    else if (e.key === "Escape") { select(null); showAll(); }
    else if (e.key === "c" || e.key === "C") setColors(!state.colors);
    else if (e.key === "l" || e.key === "L") setLabels(!state.labels);
    else if (e.key === "i" || e.key === "I") { if (state.sel) state.iso === state.sel ? showAll() : isolate(state.sel); }
    else if (e.key === "r" || e.key === "R") { select(null); showAll(); setExplode(0); goView("genel"); }
  });
  controls.addEventListener("start", () => { state.touched = true; camGoal = null; });

  // ---------- Patlatma ----------
  function sync() {
    const e = ease(state.explode);
    for (const L of Object.values(layers)) L.group.position.copy(L.lift).multiplyScalar(e);
    // Kademeli ayırma: aşama 0 önce gider; bir aşama yarıya gelince sonraki başlar.
    const N = Math.max(...parts.map((p) => p.stage), 0);
    const T = N / 2 + 1;
    for (const p of parts) {
      const ep = N ? ease(Math.min(1, Math.max(0, state.explode * T - p.stage / 2))) : e;
      p.obj.position.copy(p.home).addScaledVector(p.ex, ep);
    }
    range.value = String(Math.round(state.explode * 100));
    model.onExplode?.(e, state);
  }

  // ---------- Etiketler ----------
  const labs = new Map();
  for (const c of byCode.keys()) {
    const i = opts.info[c] || { name: c };
    const d = el("div", { class: "v3-lab", style: `--c:${colorOf.get(c)}` }, `${c} · ${i.short || i.name}`);
    stage.append(d);
    labs.set(c, d);
  }
  function setLabels(v) { state.labels = v; bLabels?.setAttribute("aria-pressed", String(v)); }
  const _b = new THREE.Box3(), _c = new THREE.Vector3();
  function placeLabels() {
    const show = state.labels || state.explode > 0.35;
    const w = stage.clientWidth, h = stage.clientHeight;
    // Etiketler üst üste binmez: seçili ve üstüne gelinen önce yerleşir, sonra listedeki sırayla; çakışan etiket gizlenir.
    const order = [...labs.keys()].sort((x, y) => (y === state.sel || y === state.hover) - (x === state.sel || x === state.hover));
    const placed = [];
    for (const c of order) {
      const d = labs.get(c);
      const on = (show || state.hover === c) && byCode.get(c).some((p) => isShown(p.obj));
      if (!on) { d.removeAttribute("data-on"); continue; }
      _b.makeEmpty();
      for (const p of byCode.get(c)) if (isShown(p.obj)) _b.expandByObject(p.obj);
      _b.getCenter(_c).project(camera);
      if (_c.z > 1) { d.removeAttribute("data-on"); continue; }
      const x = ((_c.x + 1) / 2) * w, y = ((1 - _c.y) / 2) * h;
      const lw = (d._w || (d._w = d.offsetWidth) || 8 * d.textContent.length) + 6, lh = 22;
      const r = [x - lw / 2, y - lh * 1.2, x + lw / 2, y - lh * 0.2];
      if (placed.some((q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3])) { d.removeAttribute("data-on"); continue; }
      placed.push(r);
      d.style.transform = `translate(${x}px,${y}px) translate(-50%,-120%)`;
      d.setAttribute("data-on", "");
    }
  }

  // ---------- Boyut ----------
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  goView(opts.startView || Object.keys(VIEWS)[0] || "genel", true);
  if (!VIEWS[view]) {
    camera.position.set(center.x + 500, center.y + 400, center.z + 600);
    controls.target.copy(center);
  }
  renderInfo();
  sync();
  load.remove();

  // ---------- Döngü ----------
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(stage);
  let last = performance.now();
  let idleT = 0;
  const tour = opts.tour || [];
  let tourI = 0;
  const q = new THREE.Quaternion();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    state.time += dt;
    if (camGoal) {
      const t = Math.min(1, (now - camGoal.t0) / 900);
      const k = ease(t);
      camera.position.lerpVectors(camGoal.from, camGoal.pos, k);
      controls.target.lerpVectors(camGoal.fromT, camGoal.target, k);
      if (t >= 1) camGoal = null;
    }
    if (state.explode !== state.explodeGoal) {
      const d = state.explodeGoal - state.explode;
      state.explode += Math.sign(d) * Math.min(Math.abs(d), dt / 1.4);
      sync();
    }
    // Boşta tur: kimse dokunmazsa model yavaşça döner, parçalanır, birleşir.
    if (!state.touched && !reduced) {
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.6;
      idleT += dt;
      if (tour.length && idleT > tour[tourI].after) {
        idleT = 0;
        tour[tourI].do({ setExplode, setRun, select, goView });
        tourI = (tourI + 1) % tour.length;
      }
    } else controls.autoRotate = false;
    for (const s of spinners) {
      const on = s.when === "always" || (s.when === "run" && state.run);
      if (!on) continue;
      const rate = typeof s.rate === "function" ? s.rate(state) : s.rate;
      s.angle += rate * dt;
      s.obj.quaternion.copy(s.base).multiply(q.setFromAxisAngle(s.axis, s.angle));
    }
    model.tick?.(dt, state);
    // Çalışırken kamera hareket eden modeli izler.
    if (model.focus && state.run && !camGoal) {
      const f = model.focus();
      if (f) {
        const k = 1 - Math.exp(-dt * 2.5);
        const d = f.clone().sub(controls.target);
        d.y = 0;
        d.multiplyScalar(k);
        controls.target.add(d);
        camera.position.add(d);
      }
    }
    if (model.status && state.run) modeText.textContent = model.status(state);
    controls.update();
    renderer.render(scene, camera);
    placeLabels();
  }
  requestAnimationFrame(frame);

  handle = { state, model, bar, api, setExplodeNow: (v) => { state.explode = state.explodeGoal = v; sync(); }, setExplode, setRun, setGlass, setColors, setLabels, colorOf, select, isolate, showAll, goView, parts, byCode, camera, controls, renderer, scene };
  window.__viewer = handle;
  return handle;
}
