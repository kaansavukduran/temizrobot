import { prints } from "./baski.js";
// Parça balonu: modelde bir parça seçilince parçanın yanında kısa bilgi kartı açılır.
// Kullanıcı sayfayı aşağı kaydırmadan öğrenir: hazır al mı, kendin yap mı, nasıl, neye bağlanır.
// Motor (exploded-3d-q starter) değişmez. Bu modül window.__exploded kancasını okur ve seçimi her karede izler.
// Alttaki uzun kart yerinde kalır; balondaki "Tüm ayrıntı" düğmesi oraya götürür.

const MODES = {
  buy: { t: "Hazır al", d: "Evde yapılmaz. Satın al." },
  diy: { t: "Kendin yap", d: "Bu parçayı sen yaparsın." },
  mod: { t: "Hazırı uyarla", d: "Hazır al, sonra küçük bir iş yap." },
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cut = (s, n) => { s = String(s ?? ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };

// Anatomide G kodları birer gruptur, üretim görünümünde ayrı çeyreklerdir.
function downloads(id) {
  const page=location.pathname.split("/").pop();
  const group=page==="01-robot-3b.html" || (page==="14-ana-kart-3b.html" && ["G1","G2","G4","G6"].includes(id));
  const files=prints.filter(p=>{
    if(page==="14-ana-kart-3b.html" && id==="G3-B")return p.id.startsWith("bacak-");
    if(page==="14-ana-kart-3b.html" && id==="G3")return p.id.startsWith("kabuk-");
    return group?p.group===id:p.model===id;
  });
  if(!files.length)return "";
  const links=files.map(p=>`<a download href="../hardware/stl/${p.id}.stl">${esc(p.name)} · STL ↓</a>`).join("");
  return `<div class="indir"><a href="../baski/#${files.length===1?files[0].id:files[0].group}">Baskı ayarları ve ölçüler →</a>${files.length===1?links:`<details><summary>STL indir (${files.length} dosya)</summary>${links}</details>`}</div>`;
}

const CSS = `
#balon .indir{border-block:1px solid #464950;padding:5px 0;margin:8px 0}
#balon .indir a{display:block;color:#ffaf83;padding:5px 0;text-underline-offset:3px}

#balon { position:absolute; z-index:5; width:340px; max-width:calc(100% - 16px); background:rgba(28,31,35,.97); color:var(--fg,#e8e6e1);
  border:1px solid var(--line,#33373d); border-top:3px solid var(--bc,#f2b84b); border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,.45);
  padding:10px 12px 10px; font-size:14px; line-height:1.45; display:none; overflow:auto; overscroll-behavior:contain; }
#balon.acik { display:block; }
#balon .ust { display:flex; align-items:flex-start; gap:8px; }
#balon h3 { margin:0; font-size:16px; flex:1; line-height:1.3; }
#balon .kapat { background:none; border:0; color:var(--dim,#9aa0a6); font-size:20px; line-height:1; padding:0 2px; cursor:pointer; }
#balon .karar { display:flex; align-items:center; gap:8px; margin:6px 0 4px; flex-wrap:wrap; }
#balon .yol { font-weight:700; font-size:13px; border-radius:6px; padding:2px 8px; color:#15171a; }
#balon .yol.buy { background:var(--buy,#4895ef); } #balon .yol.diy { background:var(--diy,#2a9d8f); } #balon .yol.mod { background:var(--mod,#e9c46a); }
#balon .kucuk { color:var(--dim,#9aa0a6); font-size:12.5px; }
#balon p { margin:4px 0; }
#balon .etiket { color:var(--dim,#9aa0a6); font-size:12.5px; font-weight:600; margin-top:8px; }
#balon .cips { display:flex; flex-wrap:wrap; gap:5px; margin-top:3px; }
#balon .cip { font-size:12.5px; background:#2a2e33; border:1px solid var(--line,#33373d); border-radius:999px; padding:2px 9px; cursor:pointer; color:inherit; }
#balon details { margin-top:6px; }
#balon summary { cursor:pointer; color:var(--acc,#f2b84b); font-weight:600; font-size:13px; }
#balon ol { margin:4px 0 0; padding-left:20px; } #balon ol li { margin:1px 0; }
#balon .guv { margin-top:8px; border-left:3px solid #d62828; padding-left:8px; color:#ffb3ad; font-size:13px; }
#balon .alt { display:flex; gap:6px; margin:10px -12px -10px; padding:8px 12px 10px; position:sticky; bottom:-10px; background:rgba(28,31,35,.98); border-top:1px solid var(--line,#33373d); }
body.balon-acik #stepBadge { display:none !important; }
#balon .alt button { flex:1; padding:5px 6px; font-size:13px; }
#balonCizgi { position:absolute; inset:0; pointer-events:none; z-index:4; }
#toCard { display:none !important; }
#stage { height:76vh; min-height:420px; }
@media (max-width: 820px) {
  #stage { height:68vh; min-height:360px; }
  #balon { position:fixed; left:0 !important; right:0; bottom:0; top:auto !important; width:auto; max-width:none; max-height:46vh !important;
    border-radius:14px 14px 0 0; border-left:0; border-right:0; border-bottom:0; padding-top:14px; }
  #balon::before { content:""; position:absolute; left:50%; top:5px; width:40px; height:4px; margin-left:-20px; border-radius:2px; background:#555b63; }
  body.balon-acik #bar { display:none; }
  #balonCizgi { display:none; }
}
/* Modeli ve ana kontrolleri ekranın ayrı satırlarında tut. */
body.model-view { display:flex; flex-direction:column; height:100dvh; --acc:#89e3de; }
.model-view #stage { flex:1; height:auto; min-height:112px; }
.model-view header { position:static; padding:8px 12px; pointer-events:auto; }
.model-view header .geri { margin:0 0 6px; flex-wrap:nowrap; }
.model-view .geri a,.model-view .geri button { min-height:40px; border-radius:5px; }
.model-view header h1 { display:inline; }
.model-view header p { display:inline; margin-left:12px; }
#pickPart { min-width:0; max-width:360px; flex:1; min-height:40px; font:16px system-ui; background:var(--panel); color:inherit; border:1px solid var(--line); border-radius:5px; }
.model-view #bar { position:static; width:100%; transform:none; border-radius:0; flex-wrap:wrap; justify-content:center; }
.model-view #bar button { min-height:40px; }
.model-view #learn { display:none; }
.model-view.library #learn { display:grid; width:100%; }
.model-view.library #stage,.model-view.library #bar,.model-view.library #balon { display:none; }
.model-view.library header { position:sticky; top:0; background:var(--bg); z-index:6; }
.model-view.library #tabs {flex-wrap:wrap}
.model-view.library #main {min-width:0;scroll-margin-top:150px}
#balon .kapat {min-width:38px;min-height:36px}
#balon .alt button {min-height:42px}
@media(max-width:820px){
 .model-view header{padding:6px 8px}
 .model-view header p,.model-view .geri a:nth-child(2){display:none}
 .model-view header h1{display:block;font-size:14px;line-height:1.25}
 .model-view .geri a,.model-view .geri button {padding:4px 7px}
 .model-view header .geri{gap:4px;flex-wrap:wrap}
 .model-view .geri a:last-of-type{margin-right:auto}
 #pickPart{flex:1 0 100%;max-width:none}
 .model-view #bar{gap:4px}
 .model-view #bar button{flex:auto;padding:4px 6px;border-radius:5px}
 .model-view #balon {position:static;max-height:60dvh!important;width:100%;border-radius:0;line-height:1.3;padding:6px 10px 10px}
 .model-view #balon::before{display:none}
 .model-view #balon .alt{margin:6px -10px -10px;padding:6px 10px}
 .model-view #balon .ust{align-items:center}
 .model-view #balon .indir{display:flex;flex-wrap:wrap;gap:2px 12px;margin:3px 0;padding:0}
 .model-view #balon .karar{margin:2px 0}
 .model-view #balon .guv{margin-top:4px}
}
@media(max-height:650px) and (max-width:820px){
 .model-view.balon-acik header h1,.model-view #balon .karar,.model-view #balon:has(.guv) .plain{display:none}
 .model-view #balon .plain{font-size:13px}
}
@media(orientation:landscape) and (max-height:500px){
 .model-view .geri #pickPart{flex:1}
 .model-view header h1 {display:none}
 .model-view.balon-acik:not(.library){display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr}
 .model-view header{grid-column:1/-1}
 .model-view #balon{max-height:calc(100dvh - 64px)!important}
}
`;

function start(E) {
  const stage = document.getElementById("stage");
  const heal = healer(E, stage);
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "balonCizgi";
  svg.innerHTML = `<line stroke-width="1.5" /><circle r="4" />`;
  const line = svg.querySelector("line"), dot = svg.querySelector("circle");
  const b = document.createElement("div"); b.id = "balon"; b.setAttribute("role", "dialog"); b.setAttribute("aria-live", "polite");
  stage.append(svg, b);
  // Araç çubuğu: montaj sırası balonda adım adım gezilir.
  const mb = document.createElement("button"); mb.id = "btnMontaj"; mb.textContent = "Montaj sırası"; mb.title = "Adım adım birleştir"; mb.setAttribute("aria-pressed", "false");
  const reset = document.getElementById("btnReset"); reset.before(mb);
  mb.addEventListener("click", () => {
    if (E.S.step === null) { E.showTab("build"); E.setStep(0); }
    else { E.showTab("card"); E.select(null); }
  });

  // Seçim değişince sayfa aşağı kaymasın: liste düğmesi sadece kendi kutusunda görünür olur.
  for (const [, p] of E.P) if (p.btn) p.btn.scrollIntoView = () => {};

  const { S, P, PARTS, ORDER, THREE } = E;
  const ids = PARTS.map((d) => d.id);
  const header = stage.querySelector("header");
  const bar = document.getElementById("bar");
  const library = document.createElement("button");
  library.id = "btnAyrinti";   // denetim betiği (check.mjs) ayrıntı panelini bu kimlikle açar
  const picker = document.createElement("select");
  picker.id = "pickPart";
  picker.setAttribute("aria-label", "Parça seç");
  picker.add(new Option("Parça seç", ""));
  for (const d of PARTS) picker.add(new Option(d.name, d.id));
  picker.onchange = () => {
    E.showTab("card");
    E.select(picker.value || null, true);
  };
  const links = header.querySelector(".geri");
  links.lastElementChild.textContent = links.lastElementChild.textContent.replace("Rehber: AŞAMA", "Aşama");
  links.append(library, picker);
  stage.before(header);
  stage.after(bar);
  document.body.classList.add("model-view");
  const narrow = matchMedia("(max-width:820px)");
  function dock() {
    if (narrow.matches) bar.after(b);
    else stage.append(b);
  }
  narrow.addEventListener("change", dock);
  dock();
  let savedStep = null;
  function showLibrary(open) {
    if(open && S.step!==null){
      savedStep = S.step;
      E.showTab("card");
    } else if (!open && savedStep!==null) {
      if(S.step===null && S.sel===ORDER[savedStep]){
        E.showTab("build");
        E.setStep(savedStep);
      }
      savedStep = null;
    }
    document.body.classList.toggle("library", open);
    library.textContent = open ? "Modele dön" : "Ayrıntılar";
    library.setAttribute("aria-expanded",String(open));
    if (open) document.getElementById("main").scrollIntoView({block:"start"});
    else window.scrollTo(0,0);
  }
  library.textContent = "Ayrıntılar";
  library.onclick = () => showLibrary(!document.body.classList.contains("library"));
  let shownId = null, shownStep = null;
  function selectHash(){
    const code=location.hash.slice(1);
    if(P.has(code)) E.select(code,true);
  }
  window.addEventListener("hashchange",selectHash);
  selectHash();

  function html(d) {
    const m = d.make || {}, mode = m.mode || "buy", M = MODES[mode];

    const n = ORDER.indexOf(d.id);
    let h = `<div class="ust"><h3>${esc(d.name)}</h3><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></div>
      <div class="karar"><span class="yol ${mode}">${M.t}</span><span class="kucuk">${[m.qty ? "Adet " + esc(m.qty) : "", m.difficulty ? "Zorluk " + m.difficulty + "/5" : "", m.time && m.time !== "—" ? esc(m.time) : ""].filter(Boolean).join(" · ")}</span></div>
      <p class="plain">${esc(cut(d.plain, 150))}</p>${downloads(d.id)}`;
    if (m.safety) h += `<div class="guv">Güvenlik: ${esc(m.safety)}</div>`;
    if (S.step !== null) {
      h = `<div class="kucuk" style="font-weight:700;color:var(--acc,#f2b84b)">Montaj adımı ${S.step + 1} / ${ORDER.length}</div>` + h;
      h += `<div class="alt"><button data-k="s-1" ${S.step === 0 ? "disabled" : ""}>‹ Geri</button><button data-k="detay">Ayrıntı</button><button data-k="s1" ${S.step === ORDER.length - 1 ? "disabled" : ""}>İleri ›</button></div>`;
      return h;
    }
    h += `<div class="alt"><button data-k="-1" ${ids.indexOf(d.id) === 0 ? "disabled" : ""}>‹ Önceki</button><button data-k="detay" title="Montaj sırası ${n + 1}/${ORDER.length}">Tüm ayrıntı</button><button data-k="1" ${ids.indexOf(d.id) === ids.length - 1 ? "disabled" : ""}>Sonraki ›</button></div>`;
    return h;
  }

  b.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const k = t.dataset.k;
    if (k === "kapat") { if (S.step !== null) E.showTab("card"); E.select(null); }
    else if (k === "s1" || k === "s-1") { const n = Math.min(Math.max(S.step + (k === "s1" ? 1 : -1), 0), ORDER.length - 1); E.setStep(n); }
    else if (k === "detay") { showLibrary(true); }
    else if (k === "1" || k === "-1") { const i = ids.indexOf(S.sel) + +k; if (ids[i]) { E.showTab("card"); E.select(ids[i], true); } }
  });
  for (const ev of ["pointerdown", "wheel"]) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });

  const box = new THREE.Box3(), v = new THREE.Vector3();
  let bx = null, by = null;
  function tick() {
    const id = S.sel;
    if (id !== shownId || S.step !== shownStep) {
      shownId = id; shownStep = S.step; picker.value = id || "";
      if (id && P.get(id)) { b.innerHTML = html(P.get(id).def); b.style.setProperty("--bc", P.get(id).def.color); b.classList.add("acik"); b.scrollTop = 0; bx = by = null; }
      else b.classList.remove("acik");
      document.body.classList.toggle("balon-acik", b.classList.contains("acik"));
      mb.setAttribute("aria-pressed", String(S.step !== null));
    }
    heal();
    if (id && P.get(id) && b.classList.contains("acik")) {
      const obj = P.get(id).obj;
      obj.updateWorldMatrix(true, true);
      box.setFromObject(obj); box.getCenter(v); v.project(E.camera);
      const W = stage.clientWidth, H = stage.clientHeight;
      const px = ((v.x + 1) / 2) * W, py = ((1 - v.y) / 2) * H;
      const narrow = W <= 820;
      // Sahne gizliyse (Ayrıntılar paneli) ya da konum hesaplanamıyorsa çizgiyi gizle. Geçersiz (NaN) değer yazma.
      const ok = W > 0 && H > 0 && Number.isFinite(px) && Number.isFinite(py);
      if (!ok) { svg.style.display = "none"; bx = by = null; }
      if (ok && !narrow) {
        // Başlık ve gezinti çubuğu payı: balon Geri düğmesini örtmez. Alt pay: araç çubuğu.
        const hd = document.querySelector("header");
        const TOP = hd ? Math.max(58, Math.round(hd.getBoundingClientRect().bottom - stage.getBoundingClientRect().top) + 8) : 58, BOT = 72;
        b.style.maxHeight = H - TOP - BOT + "px";
        const w = b.offsetWidth, h = b.offsetHeight;
        let x = px + 40 + w < W - 10 ? px + 40 : px - 40 - w;
        x = Math.min(Math.max(x, 10), W - w - 10);
        const y = Math.max(Math.min(py - h / 2, H - BOT - h), TOP);
        bx = bx === null || !Number.isFinite(bx) ? x : bx + (x - bx) * 0.25; by = by === null || !Number.isFinite(by) ? y : by + (y - by) * 0.25;
        b.style.left = bx + "px"; b.style.top = by + "px";
        const ex = bx > px ? bx : bx + w, ey = Math.min(Math.max(py, by + 14), by + h - 14);
        const onScreen = v.z < 1 && px > 0 && px < W && py > 0 && py < H && Number.isFinite(ex + ey + bx + by);
        if (onScreen) {
          line.setAttribute("x1", px); line.setAttribute("y1", py); line.setAttribute("x2", ex); line.setAttribute("y2", ey);
          line.setAttribute("stroke", P.get(id).def.color); dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.setAttribute("fill", P.get(id).def.color);
        }
        svg.style.display = onScreen ? "block" : "none";
      }
    } else svg.style.display = "none";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Kamera onarımı: "Ayrıntılar" açıkken sahnenin boyu 0 olur. O sırada kamera hesaplanırsa (montaj adımı, parça seçimi)
// konum geçersiz (NaN) olur ve modele dönünce sahne boş görünür. Sahne yeniden görününce bütün modeli kadraja al.
function healer(E, stage) {
  const { camera, controls, root, THREE } = E;
  const bad = (v) => !Number.isFinite(v.x + v.y + v.z);
  return function heal() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    if (!Number.isFinite(camera.aspect) || camera.aspect <= 0) { camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix(); }
    if (!bad(camera.position) && !bad(controls.target)) return;
    root.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3());
    const r = box.getSize(new THREE.Vector3()).length() * 0.5;
    const v = THREE.MathUtils.degToRad(camera.fov / 2), h = Math.atan(Math.tan(v) * camera.aspect);
    const dist = (r / Math.sin(Math.min(v, h))) * 1.08;
    controls.target.copy(c);
    camera.position.copy(c).addScaledVector(new THREE.Vector3(1.1, 0.75, 1.6).normalize(), dist);
    camera.updateMatrixWorld(); controls.update?.();
  };
}

(function wait() { if (window.__exploded) start(window.__exploded); else setTimeout(wait, 50); })();
