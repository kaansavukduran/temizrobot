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
}`;

function start(E) {
  const stage = document.getElementById("stage");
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
  let shownId = null, shownStep = null;
  function selectHash(){
    const code=location.hash.slice(1);
    if(P.has(code)) E.select(code,true);
  }
  window.addEventListener("hashchange",selectHash);
  selectHash();

  function html(d) {
    const m = d.make || {}, mode = m.mode || "buy", M = MODES[mode];
    const s = m.source || {};
    const n = ORDER.indexOf(d.id);
    let h = `<div class="ust"><h3>${esc(d.name)}</h3><button class="kapat" data-k="kapat" aria-label="Kapat">×</button></div>
      <div class="karar"><span class="yol ${mode}">${M.t}</span><span class="kucuk">${[m.qty ? "Adet " + esc(m.qty) : "", m.difficulty ? "Zorluk " + m.difficulty + "/5" : "", m.time && m.time !== "—" ? esc(m.time) : ""].filter(Boolean).join(" · ")}</span></div>
      <p>${esc(cut(d.plain, 150))}</p>${downloads(d.id)}
      <p class="kucuk">${esc(cut(m.why || M.d, 120))}</p>`;
    if (mode === "buy" || mode === "mod") {
      if (s.names?.length) h += `<div class="etiket">Satıcıda bu adla ara</div><div class="cips">${(s.search?.length ? s.search : s.names).slice(0, 3).map((q) => `<button class="cip" data-copy="${esc(q)}" title="Kopyala">${esc(q)}</button>`).join("")}</div>`;
      if (s.spec) h += `<p class="kucuk" style="margin-top:6px">Alırken bak: ${esc(cut(s.spec, 160))}</p>`;
    }
    if (mode !== "buy") {
      if (m.materials?.length) h += `<div class="etiket">Malzeme</div><p>${esc(cut(m.materials.slice(0, 3).join(" · "), 130))}</p>`;
      if (m.steps?.length) h += `<details><summary>Nasıl ${mode === "mod" ? "uyarlanır" : "yapılır"} (${m.steps.length} adım)</summary><ol>${m.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>${m.check ? `<p class="kucuk">Doğru oldu mu: ${esc(m.check)}</p>` : ""}</details>`;
    }
    const nb = (m.connects || []).map((id) => P.get(id)?.def).filter(Boolean);
    if (m.joins || nb.length) h += `<div class="etiket">Nasıl bağlanır</div>${m.joins ? `<p>${esc(cut(m.joins, 140))}</p>` : ""}${nb.length ? `<div class="cips">${nb.map((x) => `<button class="cip" data-go="${x.id}" style="border-color:${x.color}">${esc(x.name)}</button>`).join("")}</div>` : ""}`;
    if (m.safety) h += `<div class="guv">Güvenlik: ${esc(cut(m.safety, 170))}</div>`;
    if (S.step !== null) {
      h = `<div class="kucuk" style="font-weight:700;color:var(--acc,#f2b84b)">Montaj adımı ${S.step + 1} / ${ORDER.length}</div>` + h;
      h += `<div class="alt"><button data-k="s-1" ${S.step === 0 ? "disabled" : ""}>‹ Önceki adım</button><button data-k="s1" ${S.step === ORDER.length - 1 ? "disabled" : ""}>Sonraki adım ›</button></div>`;
      return h;
    }
    h += `<div class="alt"><button data-k="-1" ${ids.indexOf(d.id) === 0 ? "disabled" : ""}>‹ Önceki</button><button data-k="detay" title="Montaj sırası ${n + 1}/${ORDER.length}">Tüm ayrıntı</button><button data-k="1" ${ids.indexOf(d.id) === ids.length - 1 ? "disabled" : ""}>Sonraki ›</button></div>`;
    return h;
  }

  b.addEventListener("click", async (e) => {
    const t = e.target.closest("button"); if (!t) return;
    const k = t.dataset.k;
    if (k === "kapat") { if (S.step !== null) E.showTab("card"); E.select(null); }
    else if (k === "s1" || k === "s-1") { const n = Math.min(Math.max(S.step + (k === "s1" ? 1 : -1), 0), ORDER.length - 1); E.setStep(n); }
    else if (k === "detay") { E.showTab("card"); document.getElementById("main").scrollIntoView({ behavior: "smooth" }); }
    else if (k === "1" || k === "-1") { const i = ids.indexOf(S.sel) + +k; if (ids[i]) { E.showTab("card"); E.select(ids[i], true); } }
    else if (t.dataset.go) { E.showTab("card"); E.select(t.dataset.go, true); }
    else if (t.dataset.copy) { try { await navigator.clipboard.writeText(t.dataset.copy); const o = t.textContent; t.textContent = "Kopyalandı"; setTimeout(() => (t.textContent = o), 1100); } catch { /* pano kapalı: metin görünür */ } }
  });
  for (const ev of ["pointerdown", "wheel"]) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });

  const box = new THREE.Box3(), v = new THREE.Vector3();
  let bx = null, by = null;
  function tick() {
    const id = S.sel;
    if (id !== shownId || S.step !== shownStep) {
      shownId = id; shownStep = S.step;
      if (id && P.get(id)) { b.innerHTML = html(P.get(id).def); b.style.setProperty("--bc", P.get(id).def.color); b.classList.add("acik"); b.scrollTop = 0; bx = by = null; }
      else b.classList.remove("acik");
      document.body.classList.toggle("balon-acik", b.classList.contains("acik"));
      mb.setAttribute("aria-pressed", String(S.step !== null));
    }
    if (id && P.get(id) && b.classList.contains("acik")) {
      const obj = P.get(id).obj;
      obj.updateWorldMatrix(true, true);
      box.setFromObject(obj); box.getCenter(v); v.project(E.camera);
      const W = stage.clientWidth, H = stage.clientHeight;
      const px = ((v.x + 1) / 2) * W, py = ((1 - v.y) / 2) * H;
      const narrow = W <= 820;
      if (!narrow) {
        // Başlık ve gezinti çubuğu payı: balon Geri düğmesini örtmez. Alt pay: araç çubuğu.
        const hd = document.querySelector("header");
        const TOP = hd ? Math.max(58, Math.round(hd.getBoundingClientRect().bottom - stage.getBoundingClientRect().top) + 8) : 58, BOT = 72;
        b.style.maxHeight = H - TOP - BOT + "px";
        const w = b.offsetWidth, h = b.offsetHeight;
        let x = px + 40 + w < W - 10 ? px + 40 : px - 40 - w;
        x = Math.min(Math.max(x, 10), W - w - 10);
        const y = Math.max(Math.min(py - h / 2, H - BOT - h), TOP);
        bx = bx === null ? x : bx + (x - bx) * 0.25; by = by === null ? y : by + (y - by) * 0.25;
        b.style.left = bx + "px"; b.style.top = by + "px";
        const ex = bx > px ? bx : bx + w, ey = Math.min(Math.max(py, by + 14), by + h - 14);
        const onScreen = v.z < 1 && px > 0 && px < W && py > 0 && py < H;
        line.setAttribute("x1", px); line.setAttribute("y1", py); line.setAttribute("x2", ex); line.setAttribute("y2", ey);
        line.setAttribute("stroke", P.get(id).def.color); dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.setAttribute("fill", P.get(id).def.color);
        svg.style.display = onScreen ? "block" : "none";
      }
    } else svg.style.display = "none";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

(function wait() { if (window.__exploded) start(window.__exploded); else setTimeout(wait, 50); })();
