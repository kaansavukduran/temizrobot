// AŞAMA 4 · Lehim dersi figürleri.
// Çalıştır: node visuals/src/build-lehim.mjs            (açık tema)
//           node visuals/src/build-lehim.mjs --dark     (koyu tema)
// Üç sayfa yazar:
//   04-lehim-noktasi.html  Şekil 4.1 · Havya ucu, ped, pin ve lehim teli. Doğru açı ve sıra, animasyonlu.
//   04-lehim-kalite.html   Şekil 4.2 · İyi lehim ve kötü lehim: soğuk, fazla, köprü, az.
//   04-kablo-ekleme.html   Şekil 4.3 · İki kabloyu uç uca ekle ve makaronla kapat.
// Birim: 0,1 mm. Pin aralığı 2,54 mm = 25,4 birim. z = 0 kartın ped yüzü.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { geriHtml } from "./geri.mjs";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..");
const theme = process.argv.includes("--dark") ? "dark" : "light";
const suffix = theme === "dark" ? "-koyu" : "";

const PITCH = 25.4;
const PAD_R = 9;
const HOLE_R = 5;
const PIN_W = 6.4;
const PIN_TOP = 30;
const BOARD_T = 16;

const fine = (v) => Math.round(v * 100) / 100;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function tools(P) {
  return {
    at: (p) => k.iso(p, P),
    S: (paths, style = {}) => k.solidSvg(paths, { tone: "mid", ...style }),
    L: (d, style = {}) => k.lineSvg(d, style),
    D: (pts, style = {}) => k.dotsSvg(pts, { size: 0.5, ...style }),
    depth: (p) => k.depthOf(p, P),
    vec: (v) => k.axisVector(P, v).map(fine),
  };
}

// ---------- Ortak parçalar ----------

// Lehim konisi: pedden pine iç bükey profil. f = 0..1 dolum.
function filletProfile(f, { base = PAD_R, pinR = 3.7, height = 13 } = {}) {
  const top = 2 + (height - 2) * f;
  const r0 = pinR + 0.6 + (base - pinR - 0.6) * clamp(f * 1.25);
  const rows = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    rows.push([fine(top * t), fine(pinR + (r0 - pinR) * (1 - t) ** 2.2), i > 0 && i < 6 ? 1 : 0]);
  }
  rows.unshift([0, 0]);
  rows.push([fine(top), 0]);
  return rows;
}

// Havya: uç (konik), uç gövdesi, somun ve ısıtıcı borusu. s = 0 uç noktası.
function ironParts(P, tip, dir, { S, L }) {
  const F = G.frameAlong(tip, dir);
  const tipDull = S(G.lathe([[0, 0], [0, 2.2], [3, 3.6, 1], [40, 8.5], [70, 11], [70, 0]], F, P), { tone: "mid" });
  const tipLit = S(G.lathe([[0, 0], [0, 2.2], [3, 3.6, 1], [40, 8.5], [70, 11], [70, 0]], F, P), { tone: "lit", lit: true });
  const body =
    S(G.disc(70, 150, 12.5, F, P), { tone: "mid" }) +
    S(G.lathe([[150, 0], [150, 20], [154, 24], [190, 24], [194, 20], [194, 0]], F, P), { tone: "mid", inner: k.lineSvg(G.ribsOf(F, 156, 188, 24, 24, P, { seams: true }), { tone: "lo" }) }) +
    S(G.disc(194, 900, 17, F, P), { tone: "mid", inner: k.lineSvg(G.arcOf(F, 260, 17, P), { tone: "faint" }) + k.lineSvg(G.arcOf(F, 330, 17, P), { tone: "faint" }) });
  return { F, tipDull, tipLit, body };
}

// Delikli kart (P25) kesiti, pedler ve delikler.
function boardParts(P, { cols, rows, pinsAt = [], plan }, { S, L, at }) {
  const out = [];
  out.push(S(k.slabOf(plan, -BOARD_T, BOARD_T, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(plan, -BOARD_T / 2, P, 4), { tone: "faint" }) }));
  const pads = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const cx = plan.x + PITCH / 2 + i * PITCH;
      const cy = plan.y + PITCH / 2 + j * PITCH;
      const pinned = pinsAt.some(([a, b]) => a === i && b === j);
      let svg = S(k.cylinder(cx, cy, PAD_R, 0, 0.6, P, 36), { tone: "lo", crease: "none" });
      if (!pinned) svg += `<path class="lh-hole" d="${k.ring(cx, cy, HOLE_R, 0.6, P, 28)}"/>` + L(k.ring(cx, cy, HOLE_R, 0.6, P, 28), { tone: "lo" });
      pads.push({ i, j, cx, cy, svg });
    }
  return { board: out.join(""), pads };
}

// Erkek header pini: kare kesit, ucu pahlı.
function pinUpper(P, cx, cy, { S }, z0 = 0.6) {
  const h = PIN_W / 2;
  return (
    S(k.slabOf({ x: cx - h, y: cy - h, w: PIN_W, d: PIN_W, r: 0.3 }, z0, PIN_TOP - 2.6 - z0, P, 2, 0.2), { tone: "hi" }) +
    S(k.slabOf({ x: cx - h + 1.2, y: cy - h + 1.2, w: PIN_W - 2.4, d: PIN_W - 2.4, r: 0.3 }, PIN_TOP - 2, 2, P, 2), { tone: "hi" }) +
    S(k.extrude(
      [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]],
      PIN_TOP - 2.6, 0.6, P,
    ), { tone: "hi", crease: "none" })
  );
}

const CSS_COMMON = `
.iso-stage svg{overflow:hidden}
.lh-hole{fill:var(--anatomy-shade-0);stroke:none}
.lh-part{cursor:pointer}
.lh-part[data-on] .iso-edge{stroke:var(--anatomy-lit);stroke-width:1.1px}
.lh-part[data-on] .iso-top{fill:var(--anatomy-lit-top)}
.lh-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px;align-items:center}
.lh-btn{font:inherit;font-size:13px;padding:6px 12px;background:var(--anatomy-card);color:var(--anatomy-strong);border:0;box-shadow:0 0 0 1px var(--anatomy-lo);cursor:pointer}
.lh-btn[aria-pressed="true"],.lh-btn[aria-current="step"]{box-shadow:0 0 0 1.5px var(--anatomy-hi)}
.lh-btn:focus-visible{outline:2px solid var(--anatomy-lit);outline-offset:2px}
.lh-info{min-height:4.4em;margin:10px 0 0;padding:12px 14px;box-shadow:0 0 0 1px var(--anatomy-faint);font-size:14px;line-height:1.55}
.lh-info b{font-family:var(--anatomy-mono);color:var(--anatomy-strong);margin-right:6px}
.lh-steps{margin:10px 0 0;padding-left:22px;font-size:14px;line-height:1.6}
.lh-steps li[aria-current="step"]{color:var(--anatomy-strong);font-weight:600}
.lh-red>.iso-edge{stroke:var(--anatomy-red)}
.lh-red>.iso-top,.lh-red>.iso-shade{fill:color-mix(in srgb,var(--anatomy-red) 22%,var(--anatomy-paper))}
.lh-red>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--anatomy-red) 40%,var(--anatomy-paper))}
.lh-red>.iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--anatomy-red) 32%,var(--anatomy-paper))}
.lh-f{display:none}
.lh-f[data-show]{display:inline}
`;

// Ortak canlı kod: adım oynatıcı + fareyle parça bilgisi.
// Her figür window.FIG = { phases, apply(i, u, t) } tanımlar.
const PLAYER = `
const FIG = window.FIG;
const stage = document.querySelector(".lh-stage");
const svg = stage.querySelector("svg");
const info = document.querySelector("[data-info]");
const readout = document.querySelector("[data-readout]");
const items = [...document.querySelectorAll("[data-step]")];
const play = document.querySelector("[data-play]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const total = FIG.phases.reduce((a, p) => a + p.ms, 0);
let t = 0, running = !reduce, last = 0, hover = null, visible = true;
function phaseAt(time) {
  let acc = 0;
  for (let i = 0; i < FIG.phases.length; i++) {
    const p = FIG.phases[i];
    if (time < acc + p.ms) return [i, (time - acc) / p.ms, time];
    acc += p.ms;
  }
  return [FIG.phases.length - 1, 1, total];
}
const startOf = (i) => FIG.phases.slice(0, i).reduce((a, p) => a + p.ms, 0);
let shown = -1;
function render() {
  const [i, u] = phaseAt(t);
  const extra = FIG.apply(i, u, t) || "";
  if (i !== shown) {
    shown = i;
    items.forEach((li, n) => (n === i ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
  }
  if (!hover) {
    readout.textContent = (i + 1) + "/" + FIG.phases.length + " · " + FIG.phases[i].name + (extra ? " · " + extra : "");
    info.innerHTML = "<b>" + (i + 1) + "/" + FIG.phases.length + "</b>" + FIG.phases[i].text;
  }
}
function frame(now) {
  const dt = last ? Math.min(64, now - last) : 0;
  last = now;
  if (running && visible) { t = (t + dt) % total; render(); }
  requestAnimationFrame(frame);
}
function setRunning(on) {
  running = on;
  play.textContent = on ? "Durdur" : "Oynat";
  play.setAttribute("aria-pressed", String(on));
}
function go(i) { setRunning(false); const p = FIG.phases[i]; t = startOf(i) + Math.min(p.ms - 1, p.ms * (p.at ?? 1)); render(); }
play.addEventListener("click", () => setRunning(!running));
document.querySelector("[data-prev]").addEventListener("click", () => go((shown + FIG.phases.length - 1) % FIG.phases.length));
document.querySelector("[data-next]").addEventListener("click", () => go((shown + 1) % FIG.phases.length));
items.forEach((li, n) => li.addEventListener("click", () => go(n)));
const INFO = window.INFO;
const parts = [...svg.querySelectorAll(".lh-part")];
function showPart(id) {
  const m = INFO[id];
  if (!m) return;
  hover = id;
  parts.forEach((g) => (g.dataset.id === id ? g.setAttribute("data-on", "") : g.removeAttribute("data-on")));
  readout.textContent = (m.code ? m.code + " · " : "") + m.name;
  info.innerHTML = "<b>" + (m.code || "·") + "</b>" + m.name + "<br>" + m.role;
}
svg.addEventListener("pointerover", (ev) => { const g = ev.target.closest(".lh-part"); if (g) showPart(g.dataset.id); });
stage.addEventListener("pointerleave", () => { hover = null; parts.forEach((g) => g.removeAttribute("data-on")); render(); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight") { ev.preventDefault(); go((shown + 1) % FIG.phases.length); }
  if (ev.key === "ArrowLeft") { ev.preventDefault(); go((shown + FIG.phases.length - 1) % FIG.phases.length); }
  if (ev.key === " ") { ev.preventDefault(); setRunning(!running); }
});
new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(stage);
if (reduce) { t = startOf(FIG.start ?? FIG.phases.length - 1) + FIG.phases[FIG.start ?? FIG.phases.length - 1].ms - 1; setRunning(false); }
else t = startOf(FIG.start ?? 0) + FIG.phases[FIG.start ?? 0].ms - 1;
render();
requestAnimationFrame(frame);
`;

const ease = "const ease = (u) => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u)); const clamp = (v) => Math.max(0, Math.min(1, v)); const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];";

function stepperHtml(phases) {
  return `<div class="lh-bar" role="group" aria-label="Oynatıcı"><button class="lh-btn" data-prev>Önceki adım</button><button class="lh-btn" data-play aria-pressed="true">Durdur</button><button class="lh-btn" data-next>Sonraki adım</button></div>
<ol class="lh-steps">${phases.map((p) => `<li data-step tabindex="0">${p.name}</li>`).join("")}</ol>
<div class="lh-info" aria-live="polite" data-info></div>`;
}

function writePage(file, title, body, script, width = 820) {
  const page = k
    .pageHtml({ title, theme, body: geriHtml({ doc: "04-lehim-dersi" }) + body, script, width })
    .replace('<html lang="en">', '<html lang="tr">')
    .replace("</style>", CSS_COMMON + "</style>");
  writeFileSync(join(OUT, file), page);
  console.log("yazıldı:", file, (page.length / 1024).toFixed(0) + " KB");
}

// =====================================================================
// Şekil 4.1 · Lehim noktası
// =====================================================================
function figPoint() {
  const W = 760, H = 440;
  const plan = { x: 0, y: 0, w: 8 * PITCH, d: 3 * PITCH, r: 3 };
  const pinCols = [1, 2, 3, 4, 5, 6];
  const ACTIVE = 4;
  const DONE = [1, 2, 3];
  const pinXY = (i) => [plan.x + PITCH / 2 + i * PITCH, plan.y + PITCH * 1.5];
  const MAT_Z = -112;
  const SUP_Z = MAT_Z;
  const mat = { x: -70, y: -60, w: plan.w + 140, d: plan.d + 150, r: 8 };
  const fit = [...k.boxCorners({ ...plan, x: plan.x + 6, w: plan.w - 12 }, -BOARD_T - 26, 0), [pinXY(4)[0], pinXY(4)[1], 60]];
  const P = k.fitProjection(fit, W, H, { pad: 10, azimuth: 45, elevation: 35 });
  const T = tools(P);
  const { S, L, D, at, depth, vec } = T;

  const [ax, ay] = pinXY(ACTIVE);
  // Havya arkadan (−y) ve yukarıdan gelir. Eksen yatayla yaklaşık 45° yapar.
  const IRON_DIR = G.unit3([-0.25, -1, 1.05]);
  const IRON_TIP = [ax - 0.4, ay - 6.2, 2.4];
  // Lehim teli önden (+y) ve soldan gelir. Uç, havyanın karşı tarafında pede ve pine değer.
  const WIRE_DIR = G.unit3([-0.6, 1, 0.38]);
  const WIRE_TIP = [ax - 1.2, ay + 6.6, 2.2];
  const iron = ironParts(P, IRON_TIP, IRON_DIR, T);
  const WF = G.frameAlong(WIRE_TIP, WIRE_DIR);
  const wire = S(G.lathe([[0, 0], [0, 3], [1, 4, 1], [700, 4], [700, 0]], WF, P), { tone: "hi", inner: L(G.arcOf(WF, 90, 4, P), { tone: "lo" }) + L(G.arcOf(WF, 180, 4, P), { tone: "lo" }) });

  const items = [];
  const put = (key, id, svg) => items.push({ key, svg: id ? `<g class="lh-part" data-id="${id}">${svg}</g>` : svg });

  const base = [];
  // Kart destekleri (iki blok). Üçüncü el (A05) yerine de kullanılır.
  const sups = [{ x: plan.x + 2, y: plan.y + 6, w: 18, d: plan.d - 12, r: 2 }, { x: plan.x + plan.w - 20, y: plan.y + 6, w: 18, d: plan.d - 12, r: 2 }];
  for (const s of sups) put(depth([s.x, s.y + s.d, SUP_Z]) - 1000, "support", S(k.slabOf(s, SUP_Z, -BOARD_T - SUP_Z, P, 2, 0.8), { tone: "lo", inner: L(k.sideSeam(s, SUP_Z + 20, P, 2), { tone: "faint" }) }));

  // Header altı: uzun pinler ve plastik gövde.
  const lower = [];
  for (const i of pinCols) {
    const [cx, cy] = pinXY(i);
    lower.push({ key: depth([cx, cy, -60]), svg: S(k.slabOf({ x: cx - 3.2, y: cy - 3.2, w: PIN_W, d: PIN_W, r: 0.3 }, -101, 60, P, 2, 0.2), { tone: "hi" }) });
  }
  lower.sort((a, b) => a.key - b.key);
  const spacer = { x: pinXY(1)[0] - PITCH / 2, y: plan.y + PITCH, w: PITCH * 6, d: PITCH, r: 1 };
  const spacerSeams = pinCols.slice(1).map((i) => k.segment([pinXY(i)[0] - PITCH / 2, spacer.y + spacer.d, -41], [pinXY(i)[0] - PITCH / 2, spacer.y + spacer.d, -16], P)).join("");
  const under = `<g class="lh-part" data-id="pinlow">${lower.map((x) => x.svg).join("")}</g><g class="lh-part" data-id="spacer">${S(k.slabOf(spacer, -41, 25, P, 2, 0.8), { tone: "mid", inner: L(spacerSeams, { tone: "faint" }) })}</g>`;

  const { board, pads } = boardParts(P, { cols: 8, rows: 3, pinsAt: pinCols.map((i) => [i, 1]), plan }, T);

  // Pinler ve lehim konileri.
  const filletFrames = [];
  for (const i of pinCols) {
    const [cx, cy] = pinXY(i);
    const F = G.frameAlong([cx, cy, 0.6], [0, 0, 1]);
    const TOP = filletProfile(1).at(-1)[0];
    let svg = `<g class="lh-part" data-id="pin">${pinUpper(P, cx, cy, T)}</g>`;
    if (DONE.includes(i)) svg += `<g class="lh-part" data-id="joint">${S(G.lathe(filletProfile(1), F, P), { tone: "hi" })}</g><g class="lh-part" data-id="pin">${pinUpper(P, cx, cy, T, TOP - 0.4)}</g>`;
    if (i === ACTIVE) {
      for (let f = 1; f <= 10; f++) {
        const prof = filletProfile(f / 10);
        filletFrames.push(`<g class="lh-f" data-f="${f}">${S(G.lathe(prof, F, P), { tone: "lit", lit: true })}${pinUpper(P, cx, cy, T, prof.at(-1)[0] - 0.4)}</g>`);
      }
      const cool = S(G.lathe(filletProfile(1), F, P), { tone: "hi" }) + pinUpper(P, cx, cy, T, TOP - 0.4);
      svg += `<g class="lh-part" data-id="joint">${filletFrames.join("")}<g class="lh-f" data-f="cool">${cool}</g></g>`;
    }
    put(depth([cx, cy, 0]), null, svg);
  }

  // Havya: pedlerden sonra, pinlerden önce çizilir (pinin arkasında durur).
  const ironSvg = `<g data-move="iron"><g class="lh-part" data-id="iron">${iron.body}</g><g class="lh-part" data-id="tip"><g data-tip="dull">${iron.tipDull}</g><g data-tip="lit" opacity="0">${iron.tipLit}</g></g></g>`;
  const wireSvg = `<g data-move="wire"><g class="lh-part" data-id="wire">${wire}</g></g>`;

  items.sort((a, b) => a.key - b.key);
  const svg = k.figureSvg({
    width: W,
    height: H,
    label: "Yakın plan: delikli kartın bakır pedlerinden header pinleri çıkar. Havya ucu arkadan 45 derece açıyla pede ve pine aynı anda değer. Lehim teli karşı taraftan pede ve pine değer. Lehim akar ve pinin çevresinde konik bir lehim noktası oluşur.",
    body: [base.join(""), ...items.filter((x) => x.key < -500).map((x) => x.svg), under, `<g class="lh-part" data-id="board">${board}</g>`, ...pads.map((p) => `<g class="lh-part" data-id="pad">${p.svg}</g>`), ironSvg, ...items.filter((x) => x.key >= -500).map((x) => x.svg), wireSvg],
  });

  // Hareket vektörleri (ekran birimi). Havya ekseni boyunca, tel kendi ekseni boyunca kayar.
  const ironUnit = vec(IRON_DIR);
  const wireUnit = vec(WIRE_DIR);
  const READY = 28;
  const tipReady = G.add3(IRON_TIP, G.mul3(IRON_DIR, READY));
  const tinPoint = G.add3(tipReady, [-3.6, 3.2, 6]);
  const wireTin = vec(G.sub3(tinPoint, WIRE_TIP));

  const phases = [
    { name: "Hazırla", ms: 1400, text: "Havya 330–350 °C'de ve standında. Kart sabit. Pin pedin ortasında." },
    { name: "Ucu kalayla", ms: 2000, at: 0.72, text: "Lehim telini havyanın ucuna değdir. Uç parlak ve gümüş renkli olur." },
    { name: "Havyayı yerleştir", ms: 1100, text: "Havya ucunu pede ve pine aynı anda değdir. Havya yatayla yaklaşık 45° açı yapar." },
    { name: "Isıt", ms: 1500, text: "Ped ve pini 1–2 saniye ısıt. Havyayı oynatma." },
    { name: "Lehim ver", ms: 1400, text: "Lehim telini havyanın karşı tarafından pede ve pine değdir. Lehimi havyaya değil, birleşme yerine ver." },
    { name: "Teli çek", ms: 600, text: "Lehim pedi kaplayınca lehim telini çek." },
    { name: "Havyayı çek", ms: 700, text: "Teli çektikten sonra havyayı pinin yönünde yukarı çek." },
    { name: "Soğut", ms: 2600, text: "Lehim noktasına 3 saniye dokunma. Kartı oynatma. Sonuç: parlak, düzgün bir koni." },
  ];
  const script = `
${ease}
const ironUnit = ${JSON.stringify(ironUnit)}, wireUnit = ${JSON.stringify(wireUnit)}, wireTin = ${JSON.stringify(wireTin)};
const FAR_I = 150, READY = ${READY}, FAR_W = 170;
const ironG = document.querySelector('[data-move="iron"]');
const wireG = document.querySelector('[data-move="wire"]');
const tipLit = document.querySelector('[data-tip="lit"]');
const frames = [...document.querySelectorAll('.lh-f')];
const wireFar = [wireUnit[0] * FAR_W, wireUnit[1] * FAR_W];
let fShown = null;
function fillet(f) {
  const key = f === "cool" ? "cool" : f <= 0 ? null : String(Math.max(1, Math.min(10, Math.round(f * 10))));
  if (key === fShown) return;
  fShown = key;
  frames.forEach((g) => (g.dataset.f === key ? g.setAttribute("data-show", "") : g.removeAttribute("data-show")));
}
const C0 = ${phases.slice(0, 3).reduce((a, p) => a + p.ms, 0)};
window.FIG = {
  start: 4,
  phases: ${JSON.stringify(phases)},
  apply(i, u, t) {
    let io = FAR_I, w = wireFar, shine = 0, f = 0, contact = 0;
    const e = ease(u);
    if (i === 0) { io = FAR_I; }
    if (i === 1) { io = FAR_I + (READY - FAR_I) * ease(u / 0.35); const a = ease((u - 0.3) / 0.35), b = ease((u - 0.8) / 0.2); w = mix(mix(wireFar, wireTin, a), wireFar, b); shine = clamp((u - 0.55) / 0.3); }
    if (i >= 2) shine = 1;
    if (i === 2) { io = READY * (1 - e); }
    if (i === 3) { io = 0; contact = t - C0; }
    if (i === 4) { io = 0; w = mix(wireFar, [0, 0], ease(u / 0.35)); f = clamp((u - 0.3) / 0.7); contact = t - C0; }
    if (i === 5) { io = 0; w = mix([0, 0], wireFar, e); f = 1; contact = t - C0; }
    if (i === 6) { io = READY * e; f = 1; }
    if (i === 7) { io = READY + (FAR_I - READY) * e; f = u > 0.55 ? "cool" : 1; }
    ironG.setAttribute("transform", "translate(" + (ironUnit[0] * io).toFixed(2) + " " + (ironUnit[1] * io).toFixed(2) + ")");
    wireG.setAttribute("transform", "translate(" + w[0].toFixed(2) + " " + w[1].toFixed(2) + ")");
    tipLit.setAttribute("opacity", shine.toFixed(2));
    fillet(f);
    if (i >= 3 && i <= 5) return "havya teması " + (contact / 1000).toFixed(1).replace(".", ",") + " s";
    if (i === 2) return "açı 45°";
    return "";
  },
};
window.INFO = ${JSON.stringify({
    support: { code: "", name: "Kart desteği", role: "Kartı masadan yukarıda ve sabit tutar. Üçüncü el (A05) da bu işi yapar." },
    board: { code: "P25", name: "Delikli pertinaks (perfboard)", role: "Pratik kartı. Delikler arası 2,54 mm'dir." },
    pad: { code: "P25", name: "Bakır ped", role: "Deliğin çevresindeki bakır halka. Lehim bu yüzeye yapışır." },
    pinlow: { code: "P27", name: "Header pinlerinin uzun ucu", role: "Kartın altında kalır. Sonra buraya konnektör takılır." },
    spacer: { code: "P27", name: "Header plastik gövdesi", role: "Pinleri 2,54 mm arayla tutar. Kartın altına dayanır." },
    pin: { code: "P27", name: "Header pini", role: "Kare kesitli metal pin. Pedin ortasından çıkar." },
    joint: { code: "", name: "Lehim noktası", role: "İyi lehim pedin tamamını kaplar ve pine doğru incelen parlak bir koni olur." },
    iron: { code: "A01", name: "Havya", role: "Ucu 330–350 °C'ye ayarlanır. Sadece sap kısmından tutulur (HV-02)." },
    tip: { code: "A01", name: "Havya ucu", role: "Kalaylı uç parlak görünür. Isıyı pede ve pine aynı anda verir." },
    wire: { code: "A02", name: "Lehim teli, 0,8 mm", role: "Havyanın karşı tarafından birleşme yerine verilir. Erir ve pede akar." },
  })};
${PLAYER}`;

  const body =
    k.plateHtml({
      fig: "Şekil 4.1",
      title: "Lehim noktası: açı ve sıra",
      hint: "Bir parçanın üstüne gel. Ok tuşları adım değiştirir.",
      readout: "",
      keys: [
        { mark: "lit", label: "Erimiş lehim (sıcak)" },
        { mark: "raised", label: "Soğumuş lehim" },
      ],
      caption: "Ölçek: kartta delikler arası 2,54 mm. Havya yatayla yaklaşık 45° açı yapar. Havyanın pede ve pine toplam temas süresi 2–4 saniyedir. Süreler ÖNERİ niteliğindedir.",
      body: `<div class="iso-stage lh-stage" tabindex="0" role="group" aria-label="Lehim noktası animasyonu. Ok tuşları adım değiştirir. Boşluk tuşu oynatır veya durdurur.">${svg}</div>`,
    }) + stepperHtml(phases);
  writePage(`04-lehim-noktasi${suffix}.html`, "Şekil 4.1 · Lehim noktası", body, script);
}

// =====================================================================
// Şekil 4.2 · İyi lehim ve kötü lehim
// =====================================================================
function figQuality() {
  const W = 760, H = 340;
  const plan = { x: 0, y: 0, w: 8 * PITCH, d: 2 * PITCH, r: 3 };
  const pinXY = (i) => [plan.x + PITCH / 2 + i * PITCH, plan.y + PITCH * 1.5];
  const pinCols = [1, 2, 3, 4, 5, 6];
  const fit = [...k.boxCorners(plan, -BOARD_T - 30, PIN_TOP)];
  const P = k.fitProjection(fit, W, H, { pad: 16, azimuth: 66, elevation: 36 });
  const T = tools(P);
  const { S, L, D, at, depth } = T;

  const { board, pads } = boardParts(P, { cols: 8, rows: 2, pinsAt: pinCols.map((i) => [i, 1]), plan }, T);
  const spacer = { x: pinXY(1)[0] - PITCH / 2, y: plan.y + PITCH, w: PITCH * 6, d: PITCH, r: 1 };
  const under = S(k.slabOf(spacer, -41, 25, P, 2, 0.8), { tone: "mid", inner: L(pinCols.slice(1).map((i) => k.segment([pinXY(i)[0] - PITCH / 2, spacer.y + spacer.d, -41], [pinXY(i)[0] - PITCH / 2, spacer.y + spacer.d, -16], P)).join(""), { tone: "faint" }) });
  const lowPins = pinCols.map((i) => { const [cx, cy] = pinXY(i); return S(k.slabOf({ x: cx - 3.2, y: cy - 3.2, w: PIN_W, d: PIN_W, r: 0.3 }, -70, 29, P, 2, 0.2), { tone: "hi" }); }).join("");

  const JOINTS = {
    good: { col: 1, name: "İyi lehim", role: "Parlak ve düzgün bir koni. Pedin tamamını kaplar. Pinin şekli lehimin altından görünür. Kontrol listesindeki 5 maddeyi geçer." },
    cold: { col: 2, name: "Soğuk lehim", role: "Mat, gri ve pürüzlü bir topak. Pedin kenarına yayılmaz. Neden: ped ve pin yeterince ısınmadı veya lehim soğurken kart oynadı. Düzelt: havyayı pede ve pine 2 saniye tut, biraz taze lehim ver." },
    blob: { col: 3, name: "Fazla lehim", role: "Pinin çevresinde top gibi şişkin bir lehim. Pinin şekli görünmez. Neden: lehim teli çok uzun süre verildi. Düzelt: fazla lehimi lehim pompası veya lehim emme teli ile al." },
    bridge: { col: 4, name: "Lehim köprüsü", role: "İki komşu pedi birleştiren lehim. Kısa devreye neden olur. Neden: fazla lehim veya havya iki pede birden değdi. Düzelt: temiz havya ucunu iki ped arasından çek; olmazsa lehim emme teli kullan. Multimetre süreklilik modunda bip vermemeli." },
    thin: { col: 6, name: "Az lehim", role: "Ped tam kaplanmaz. Pedin bakırı görünür. Pinin çevresinde boşluk kalır. Neden: lehim teli çok erken çekildi. Düzelt: pede ve pine havyayı değdir, biraz daha lehim ver." },
  };

  const items = [];
  for (const i of pinCols) {
    const [cx, cy] = pinXY(i);
    const F = G.frameAlong([cx, cy, 0.6], [0, 0, 1]);
    const pin = pinUpper(P, cx, cy, T);
    let joint = "", id = null, top = 0;
    const good = filletProfile(1);
    if (i === 1) { id = "good"; top = good.at(-1)[0]; joint = S(G.lathe(good, F, P), { tone: "hi" }); }
    if (i === 2) {
      id = "cold";
      const prof = [[0, 0], [0, 6.4], [2, 8, 1], [5, 8.6, 1], [8, 7.4, 1], [10.5, 5.8, 1], [12, 4.6], [12, 0]];
      top = 12;
      const grain = [2.5, 5, 7.5, 10].flatMap((z, n) => G.dotsOf(F, z, [8.0, 8.5, 7.0, 5.3][n], 22, P, { phase: n * 0.4 }));
      joint = S(G.lathe(prof, F, P), { tone: "mid", inner: k.dotsSvg(grain, { size: 0.45, tone: "mid" }) });
    }
    if (i === 3) {
      id = "blob";
      top = 24.5;
      joint = S(G.lathe([[0, 0], [0, 7], [3, 10.5, 1], [9, 12, 1], [15, 11, 1], [20, 8, 1], [23, 5, 1], [24.5, 3.6], [24.5, 0]], F, P), { tone: "hi" });
    }
    if (i === 4 || i === 5) { id = "bridge"; top = good.at(-1)[0]; joint = S(G.lathe(good, F, P), { tone: "hi" }); }
    if (i === 6) { id = "thin"; top = 3.4; joint = S(G.lathe([[0, 0], [0, 5.6], [1.6, 5.1, 1], [3.4, 4.5], [3.4, 0]], F, P), { tone: "hi" }); }
    const svg = pin + joint + pinUpper(P, cx, cy, T, top - 0.4);
    items.push({ key: depth([cx, cy, 0]), svg: `<g class="lh-part" data-id="${id}">${svg}</g>` });
  }
  // Köprü: iki ped arasında lehim şeridi.
  {
    const [x4, y4] = pinXY(4);
    const bridge = { x: x4, y: y4 - 4.5, w: PITCH, d: 9, r: 4.5 };
    items.push({ key: depth([x4 + PITCH / 2, y4, 0]) - 0.5, svg: `<g class="lh-part" data-id="bridge">${S(k.slabOf(bridge, 0.6, 5.5, P, 6, 2), { tone: "hi" })}</g>` });
  }
  items.sort((a, b) => a.key - b.key);

  const base = `<path class="iso-halo" d="${k.haloOf(plan, -BOARD_T, BOARD_T, P)}"/>`;
  const svg = k.figureSvg({
    width: W,
    height: H,
    label: "Altı header pini yan yana. Soldan sağa: iyi lehim (parlak koni), soğuk lehim (mat topak), fazla lehim (top), iki pedi birleştiren lehim köprüsü ve az lehim (ped açıkta).",
    body: [base, `<g>${lowPins}</g>`, `<g>${under}</g>`, `<g class="lh-part" data-id="board">${board}</g>`, ...pads.map((p) => p.svg), ...items.map((x) => x.svg)],
  });
  const INFO = { ...Object.fromEntries(Object.entries(JOINTS).map(([id, j]) => [id, { code: "", name: j.name, role: j.role }])), board: { code: "P25", name: "Delikli pertinaks (perfboard)", role: "Pratik kartı. Delikler arası 2,54 mm'dir." } };
  const order = ["good", "cold", "blob", "bridge", "thin"];
  const script = `
const INFO = ${JSON.stringify(INFO)};
const ORDER = ${JSON.stringify(order)};
const stage = document.querySelector(".lh-stage");
const svg = stage.querySelector("svg");
const info = document.querySelector("[data-info]");
const readout = document.querySelector("[data-readout]");
const parts = [...svg.querySelectorAll(".lh-part")];
const btns = [...document.querySelectorAll("[data-j]")];
function show(id) {
  const m = INFO[id];
  if (!m) return;
  parts.forEach((g) => (g.dataset.id === id ? g.setAttribute("data-on", "") : g.removeAttribute("data-on")));
  btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.j === id)));
  readout.textContent = m.name;
  info.innerHTML = "<b>" + m.name + "</b><br>" + m.role;
}
svg.addEventListener("pointerover", (ev) => { const g = ev.target.closest(".lh-part"); if (g) show(g.dataset.id); });
btns.forEach((b) => b.addEventListener("click", () => show(b.dataset.j)));
let idx = 0;
stage.addEventListener("keydown", (ev) => {
  if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
  ev.preventDefault();
  idx = (idx + (ev.key === "ArrowRight" ? 1 : ORDER.length - 1)) % ORDER.length;
  show(ORDER[idx]);
});
show("good");
`;
  const body =
    k.plateHtml({
      fig: "Şekil 4.2",
      title: "İyi lehim ve kötü lehim",
      hint: "Bir lehim noktasının üstüne gel",
      readout: "",
      caption: "Soldan sağa: iyi lehim, soğuk lehim, fazla lehim, lehim köprüsü (iki pin), az lehim. Ölçek: delikler arası 2,54 mm.",
      body: `<div class="iso-stage lh-stage" tabindex="0" role="group" aria-label="Lehim kalitesi karşılaştırması. Ok tuşları lehim noktasını değiştirir.">${svg}</div>`,
    }) +
    `<div class="lh-bar" role="group" aria-label="Lehim türü">${order.map((id) => `<button class="lh-btn" data-j="${id}" aria-pressed="false">${JOINTS[id].name}</button>`).join("")}</div><div class="lh-info" aria-live="polite" data-info></div>`;
  writePage(`04-lehim-kalite${suffix}.html`, "Şekil 4.2 · İyi lehim ve kötü lehim", body, script);
}

// =====================================================================
// Şekil 4.3 · Kablo ekleme ve makaron
// =====================================================================
function figSplice() {
  const W = 760, H = 360;
  // Kablo ekseni ekranda yatay durur: dünya yönü (1, −1, 0). Makaronun uç yüzleri böylece kenardan görünür.
  const AX = G.unit3([1, -0.62, 0]);
  const UP = [0, 0, 1];
  const SIDE = G.cross3(UP, AX); // eksene dik, yatay
  const O = [0, 0, 34];
  const along = (s, dz = 0, dside = 0) => G.add3(G.add3(G.add3(O, G.mul3(AX, s)), G.mul3(UP, dz)), G.mul3(SIDE, dside));
  const INS_R = 7, CU_R = 2.6, OFF = 2.6, STRIP = 70;
  const SH_BIG = 21, SH_SMALL = 11.5, SH_LEN = 200;
  const PARK = -270;
  const MAT_Z = 0;
  const mat = { x: -330, y: -260, w: 660, d: 520, r: 10 };
  const fitPts = [along(-290, 30), along(290, 30), along(-290, -34), along(290, -34)];
  const P = k.fitProjection(fitPts, W, H, { pad: 0, azimuth: 45, elevation: 30 });
  const T = tools(P);
  const { S, L, D, at, depth, vec } = T;

  const frameAt = (s, dz) => G.frameOf(along(s, dz), AX, SIDE, UP);
  // Kablo A (sol, kırmızı): yalıtım −900..−35, bakır −35..35, z = +OFF.
  const FA = frameAt(0, OFF);
  const FB = frameAt(0, -OFF);
  const insul = (F, s0, s1) => S(G.lathe([[s0, 0], [s0, INS_R - 0.8], [s0 + 0.8, INS_R], [s1 - 0.8, INS_R], [s1, INS_R - 0.8], [s1, 0]], F, P), { tone: "mid", className: "lh-red" });
  const copper = (F, s0, s1, collar = false) =>
    (collar ? k.lineSvg(G.circleOf(F, s0, CU_R + 0.15, P), { tone: "lo" }) : "") +
    S(G.disc(s0, s1, CU_R, F, P), { tone: "hi", inner: k.lineSvg(G.ribsOf(F, s0, s1, CU_R, 10, P, { twist: (s1 - s0) / 12, seams: collar ? "first" : true, least: 0.62 }), { tone: "lo" }) });
  const wireA = insul(FA, -900, -STRIP / 2) + copper(FA, -STRIP / 2, STRIP / 2, true);
  const wireB = copper(FB, -STRIP / 2, STRIP / 2, true) + insul(FB, STRIP / 2, 900);

  // Lehim: iki bakır ucu saran kapsül. Kareler büyüyerek görünür.
  const FS = frameAt(-STRIP / 2 + 3, 0);
  const solderFrames = [];
  for (let f = 1; f <= 8; f++) {
    const len = (STRIP - 6) * (0.35 + 0.65 * (f / 8));
    const s0 = (STRIP - 6 - len) / 2;
    const r = 4.2 + 2.6 * (f / 8);
    solderFrames.push(`<g class="lh-f" data-f="${f}">${S(G.lathe([[s0, 0], [s0, r * 0.6], [s0 + 2, r * 0.92, 1], [s0 + 5, r, 1], [s0 + len - 5, r, 1], [s0 + len - 2, r * 0.92, 1], [s0 + len, r * 0.6], [s0 + len, 0]], FS, P), { tone: f < 8 ? "lit" : "hi", lit: f < 8 })}</g>`);
  }
  const solderCool = S(G.lathe([[0, 0], [0, 4], [2, 6, 1], [5, 6.8, 1], [STRIP - 11, 6.8, 1], [STRIP - 8, 6, 1], [STRIP - 6, 4], [STRIP - 6, 0]], FS, P), { tone: "hi" });

  // Makaron: içi boş tüp. Büyük (ısıtmadan önce) ve küçük (ısıttıktan sonra) arası 6 kare.
  const FH = frameAt(-SH_LEN / 2, 0);
  const shrinkFrames = [];
  for (let f = 0; f <= 6; f++) {
    const r = SH_BIG + (SH_SMALL - SH_BIG) * (f / 6);
    const len = SH_LEN * (1 - 0.06 * (f / 6));
    const s0 = (SH_LEN - len) / 2;
    shrinkFrames.push(`<g class="lh-f" data-s="${f}">${S(G.ringBand(s0, s0 + len, r - 1.2, r, FH, P), { tone: "mid", inner: k.lineSvg(G.arcOf(FH, SH_LEN / 2, r, P), { tone: "faint" }) })}</g>`);
  }

  // Havya: arkadan ve yukarıdan lehim kapsülüne değer.
  const IRON_DIR = G.unit3(G.add3(G.mul3(SIDE, -1), [0, 0, 1.1]));
  const IRON_TIP = G.add3(along(0, 6.4), G.mul3(SIDE, -2));
  const iron = ironParts(P, IRON_TIP, IRON_DIR, T);
  // Isı tabancası ağzı: yukarıdan ve arkadan.
  const GUN_DIR = G.unit3(G.add3(G.mul3(SIDE, -0.5), [0, 0, 1]));
  const GF = G.frameAlong(G.add3(along(0, 40), G.mul3(SIDE, -18)), GUN_DIR);
  const gun =
    S(G.lathe([[0, 0], [0, 20], [2, 22], [60, 22], [60, 0]], GF, P), { tone: "mid", inner: k.lineSvg(G.ribsOf(GF, 6, 54, 22, 18, P, { seams: true }), { tone: "lo" }) }) +
    S(G.lathe([[60, 0], [60, 30], [64, 34], [700, 34], [700, 0]], GF, P), { tone: "mid" });

  // Taban: kesim matı ve mm ölçek şeridi (cetvel). Kablolar matın 60 birim üstünde, iki küçük takozla tutulur.
  const ruler = { x: -330, y: 250, w: 600, d: 22, r: 1 };
  const base =
    `<path class="iso-halo" d="${k.haloOf(mat, -6, 6, P)}"/>` +
    `<g class="lh-part" data-id="mat">${S(k.slabOf(mat, -6, 6, P, 8, 1), { tone: "lo" })}${L([-220, -110, 0, 110, 220].map((v) => k.lineOnTop([v, mat.y], [v, mat.y + mat.d], 0, P)).join("") + [-130, 0, 130].map((v) => k.lineOnTop([mat.x, v], [mat.x + mat.w, v], 0, P)).join(""), { tone: "faint" })}</g>`;
  const blocks = [-240, 240].map((s) => {
    const c = along(s, -34);
    const pl = { x: c[0] - 14, y: c[1] - 14, w: 28, d: 28, r: 3 };
    return { key: depth(c), svg: `<g class="lh-part" data-id="clip">${S(k.slabOf(pl, 0, 34 - INS_R - OFF + 0.4, P, 3, 0.8), { tone: "lo", inner: L(k.sideSeam(pl, 12, P, 3), { tone: "faint" }) })}</g>` };
  });

  const svg = k.figureSvg({
    width: W,
    height: H,
    label: "İki kırmızı kablonun soyulmuş bakır uçları üst üste durur. Havya arkadan değer ve lehim iki ucu sarar. Daralan makaron önce sol kablonun üstünde bekler. Sonra lehim noktasının üstüne kayar ve ısıyla daralır.",
    body: [
      base,
      `<g data-move="gun" opacity="0"><g class="lh-part" data-id="gun">${gun}</g></g>`,
      `<g data-move="iron"><g class="lh-part" data-id="iron">${iron.body}</g><g class="lh-part" data-id="tip">${iron.tipLit}</g></g>`,
      ...blocks.map((b) => b.svg),
      `<g data-move="b"><g class="lh-part" data-id="wireB">${wireB}</g></g>`,
      `<g class="lh-part" data-id="wireA">${wireA}</g>`,
      `<g class="lh-part" data-id="solder">${solderFrames.join("")}<g class="lh-f" data-f="cool">${solderCool}</g></g>`,
      `<g data-move="shrink"><g class="lh-part" data-id="shrink">${shrinkFrames.join("")}</g></g>`,
    ],
  });

  const axU = vec(AX);
  const upU = vec(UP);
  const ironU = vec(IRON_DIR);
  const gunU = vec(GUN_DIR);
  const phases = [
    { name: "Kabloları soy", ms: 1400, text: "İki kablonun ucundan 7 mm yalıtım soy. Bakır telleri parmağınla bük ve düzle." },
    { name: "Makaronu geçir", ms: 1600, text: "Makaronu kablolardan birine geçir. Makaronu lehim yerinden en az 1 cm uzakta tut." },
    { name: "Uçları üst üste koy", ms: 1500, text: "İki bakır ucu üst üste koy. Kabloları takozlar veya üçüncü el ile sabitle." },
    { name: "Lehimle", ms: 2200, at: 0.8, text: "Havyayı bakır uçlara değdir. 2 saniye ısıt. Lehim telini bakıra ver. Lehim tellerin arasına akar." },
    { name: "Soğut", ms: 1800, text: "Havyayı çek. Lehimin 5 saniye soğumasını bekle. Kabloları oynatma." },
    { name: "Makaronu kaydır", ms: 1600, text: "Makaronu lehim noktasının üstüne kaydır. Makaron iki yalıtımı da en az 5 mm kaplamalı." },
    { name: "Makaronu ısıt", ms: 2200, at: 0.6, text: "Isı tabancasını (A08) makaronun 3–5 cm uzağında tut. Makaron daralıp kabloya oturana kadar ısıt." },
    { name: "Bitti", ms: 2000, text: "Makaron sıkı oturur ve bakır görünmez. Kabloları iki yöne hafifçe çek. Bağlantı kopmamalı." },
  ];
  const script = `
${ease}
const axU = ${JSON.stringify(axU)}, upU = ${JSON.stringify(upU)}, ironU = ${JSON.stringify(ironU)}, gunU = ${JSON.stringify(gunU)};
const PARK = ${PARK}, OFF = ${OFF};
const gB = document.querySelector('[data-move="b"]');
const gS = document.querySelector('[data-move="shrink"]');
const gI = document.querySelector('[data-move="iron"]');
const gG = document.querySelector('[data-move="gun"]');
const sol = [...document.querySelectorAll('[data-id="solder"] .lh-f')];
const shr = [...document.querySelectorAll('[data-id="shrink"] .lh-f')];
const tr = (g, v) => g.setAttribute("transform", "translate(" + v[0].toFixed(2) + " " + v[1].toFixed(2) + ")");
const at = (s, dz) => [axU[0] * s + upU[0] * dz, axU[1] * s + upU[1] * dz];
function pick(list, key, attr) { list.forEach((g) => (g.dataset[attr] === key ? g.setAttribute("data-show", "") : g.removeAttribute("data-show"))); }
window.FIG = {
  start: 7,
  phases: ${JSON.stringify(phases)},
  apply(i, u) {
    const e = ease(u);
    let b = 160, sh = null, shPos = [PARK, OFF], io = 220, f = null, s = 0, gun = 240, gunOn = 0;
    if (i >= 1) { sh = String(0); shPos = [i === 1 ? -760 + (PARK + 760) * e : PARK, OFF]; }
    if (i === 2) b = 160 * (1 - e);
    if (i >= 3) b = 0;
    if (i === 3) { io = 220 * (1 - ease(u / 0.3)); f = String(Math.max(1, Math.min(8, Math.ceil(clamp((u - 0.35) / 0.6) * 8)))); if (u < 0.35) f = null; }
    if (i === 4) { io = 220 * e; f = u > 0.4 ? "cool" : "8"; }
    if (i >= 5) f = "cool";
    if (i === 5) shPos = [PARK * (1 - e), OFF * (1 - e)];
    if (i >= 6) shPos = [0, 0];
    if (i === 6) { gun = 240 * (1 - ease(u / 0.25)) + 240 * ease((u - 0.85) / 0.15); gunOn = 1; s = Math.round(clamp((u - 0.25) / 0.55) * 6); }
    if (i === 7) s = 6;
    if (sh !== null) sh = String(s);
    tr(gB, at(b, 0));
    tr(gS, at(shPos[0], shPos[1]));
    tr(gI, [ironU[0] * io, ironU[1] * io]);
    tr(gG, [gunU[0] * gun, gunU[1] * gun]);
    gG.setAttribute("opacity", gunOn ? "1" : "0");
    pick(sol, f, "f");
    pick(shr, sh, "s");
    if (i === 6) return "makaron çapı " + ((${SH_BIG * 2} + (${SH_SMALL * 2 - SH_BIG * 2}) * s / 6) / 10).toFixed(1).replace(".", ",") + " mm";
    return "";
  },
};
window.INFO = ${JSON.stringify({
    mat: { code: "", name: "Kesim matı (yanmaz altlık)", role: "Çalışma yüzeyini korur. Izgara çizgileri 11 mm arayla durur." },
    clip: { code: "A05", name: "Takoz veya üçüncü el", role: "Kabloları lehim sırasında sabit tutar. Elinle tutma: bakır çok ısınır." },
    wireA: { code: "P28", name: "Silikon kablo, 24–26 AWG (sol)", role: "Ucundan 7 mm yalıtım soyulur. Bakır teller bükülüp düzlenir." },
    wireB: { code: "P28", name: "Silikon kablo, 24–26 AWG (sağ)", role: "Bakır ucu sol kablonun bakırının üstüne konur." },
    solder: { code: "A02", name: "Lehim", role: "İki bakır ucu tek parça yapar. İyi lehim parlak ve düzgündür. Tellerin şekli altından görünür." },
    shrink: { code: "P29", name: "Daralan makaron", role: "Lehimden ÖNCE kabloya geçirilir. Isıyla çapı yaklaşık yarıya iner ve bağlantıyı yalıtır." },
    iron: { code: "A01", name: "Havya", role: "Bakır uçları ısıtır. Lehim teli havyaya değil, bakıra verilir." },
    tip: { code: "A01", name: "Havya ucu", role: "Kalaylı uç parlak görünür." },
    gun: { code: "A08", name: "Isı tabancası", role: "Makaronu daraltır. Pile ve plastik parçalara doğru tutma (HV-09)." },
  })};
${PLAYER}`;
  const body =
    k.plateHtml({
      fig: "Şekil 4.3",
      title: "Kablo ekleme ve makaron",
      hint: "Bir parçanın üstüne gel. Ok tuşları adım değiştirir.",
      readout: "",
      keys: [
        { mark: "red", label: "Kırmızı yalıtım: artı (+) kablosu" },
        { mark: "lit", label: "Erimiş lehim (sıcak)" },
      ],
      caption: "Ölçü: soyma boyu 7 mm, makaron boyu 20 mm. Makaron 2:1 daralır: 4,2 mm'den yaklaşık 2,3 mm'ye. Ölçüler ÖNERİ niteliğindedir.",
      body: `<div class="iso-stage lh-stage" tabindex="0" role="group" aria-label="Kablo ekleme animasyonu. Ok tuşları adım değiştirir. Boşluk tuşu oynatır veya durdurur.">${svg}</div>`,
    }) + stepperHtml(phases);
  writePage(`04-kablo-ekleme${suffix}.html`, "Şekil 4.3 · Kablo ekleme ve makaron", body, script);
}

figPoint();
figQuality();
figSplice();
