// ÜRETİLDİ: page.html dosyasından build-page.mjs ile. Elle düzenleme.
#pragma once
#include <pgmspace.h>
static const char WEBUI_PAGE[] PROGMEM = R"HTML(<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Örümcek Robot</title>
<script>try{if(localStorage.getItem("tema")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
<style>
/* Tokenlar: site/tema.css ile aynı renk rolleri. Varsayılan koyu tema; açık tema düğmeyle seçilir (localStorage "tema"). */
:root{color-scheme:dark;--bg:#141518;--surface:#1b1d21;--text:#ecebe6;--muted:#a9adb3;--line:#2e3238;--accent:#e3764b;--accent-text:#141518;--ok:#7cc28a;--warn:#e0b04f;--error:#f08a80;
--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--mono:ui-monospace,"Cascadia Mono",Consolas,monospace;--r:4px;--dur:120ms}
:root[data-theme="light"]{color-scheme:light;--bg:#f4f1ea;--surface:#fbfaf6;--text:#1b1c1e;--muted:#4f5359;--line:#d6d1c4;--accent:#b4441c;--accent-text:#fff;--ok:#2f6b3a;--warn:#8a5a00;--error:#a3241c}
@media (prefers-reduced-motion:reduce){:root{--dur:0ms}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.5 var(--sans)}
main{max-width:480px;margin:0 auto;padding:16px 16px 32px}
header{flex-wrap:wrap;display:flex;align-items:center;gap:12px;margin-bottom:16px}
h1{font-size:1.25rem;margin:0;flex:1;line-height:1.2}
.conn{font-size:.8125rem;color:var(--muted);display:flex;align-items:center;gap:6px}
.conn i{width:8px;height:8px;border-radius:50%;background:var(--error);display:inline-block}
.conn.on i{background:var(--ok)}
button{min-height:44px;font:inherit;color:inherit;cursor:pointer}
.ghost{background:none;border:1px solid var(--line);border-radius:var(--r);padding:6px 10px;font-size:.8125rem;color:var(--muted)}
.ghost:hover{border-color:var(--text);color:var(--text)}
section{border-top:1px solid var(--line);padding:16px 0}
.state{font-size:1.66rem;font-weight:600;line-height:1.2;margin:0}
.state.warn{color:var(--warn)}.state.err{color:var(--error)}
.hint{color:var(--muted);margin:4px 0 0;font-size:.9375rem}
#go{display:block;width:100%;min-height:64px;margin-top:16px;border:0;border-radius:var(--r);background:var(--accent);color:var(--accent-text);font-size:1.25rem;font-weight:600;transition:opacity var(--dur)}
#go.stop{background:var(--text);color:var(--bg)}
#go:disabled{opacity:.4;cursor:not-allowed}
#go:focus-visible,.ghost:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.lat{font:13px/1.4 var(--mono);color:var(--muted);margin-top:8px;min-height:1.4em}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.label{font-weight:600}
.val{font-family:var(--mono);font-variant-numeric:tabular-nums}
input[type=range]{width:100%;margin:12px 0 0;accent-color:var(--accent);height:44px}
.bar{position:relative;height:10px;border:1px solid var(--line);border-radius:2px;margin-top:10px;background:var(--surface)}
.bar b{position:absolute;left:0;top:0;bottom:0;background:var(--ok);transition:width var(--dur)}
.bar b.low{background:var(--warn)}.bar b.cut{background:var(--error)}
.bar s{position:absolute;top:-4px;bottom:-4px;width:1px;background:var(--muted)}
table{width:100%;border-collapse:collapse;font-size:.9375rem}
th{text-align:left;font-weight:400;color:var(--muted);padding:6px 0}
td{text-align:right;font-family:var(--mono);font-variant-numeric:tabular-nums;padding:6px 0}
tr+tr th,tr+tr td{border-top:1px solid var(--line)}
td.on{color:var(--warn);font-weight:600}
footer{color:var(--muted);font-size:.8125rem;border-top:1px solid var(--line);padding-top:16px}
summary{cursor:pointer;font-weight:600;padding:14px 0}
summary:focus-visible{outline:2px solid var(--accent)}
#controls{background:var(--bg);z-index:1}
@media(min-height:620px){#controls{position:sticky;top:0}}
#go.stop{background:var(--error);color:var(--bg)}
input:disabled{opacity:.45}
main{overflow-wrap:anywhere}
/* Teknik verileri kumandanın altında ayrı bir görünümde aç. */
main:has(details[open]) section:not(#controls){display:none}
@media(max-height:760px),(max-width:360px){
main{padding:6px 12px;font-size:16px;line-height:1.35}
header{gap:6px;margin-bottom:4px}
h1{font-size:1rem}
section{padding:9px 0}
.state{font-size:1.37rem}
.hint{font-size:.875rem}
.lat{margin-top:5px}
.lat:empty{display:none}
.ghost{padding:4px 7px}
#go{margin-top:8px;min-height:52px}
input[type=range]{margin:3px 0 0;display:block}
summary,footer{padding:9px 0}
summary{min-height:44px}
th,td{font-size:.875rem;padding:2px 0}
}
@media(orientation:landscape) and (min-width:560px) and (max-height:490px){
main{max-width:780px;display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
header{grid-column:1/-1}
#controls{grid-row:2/4}
details{grid-column:1}
main:has(details[open]) details{grid-row:2/5;grid-column:2}
th,td{padding:1px 0}
}
</style>
</head>
<body>
<main>
<header>
<h1>Örümcek Robot</h1>
<span class="conn" id="conn" aria-live="polite"><i></i><span>Bağlanıyor</span></span>
<button class="ghost" id="tema" type="button">Açık tema</button>
</header>
<section id="controls" aria-labelledby="st">
<p role="status" class="state" id="st">—</p>
<p class="hint" id="hint">Robotun durumu okunuyor.</p>
<button id="go" type="button" disabled>Başlat</button>
<div class="lat" id="lat" aria-live="polite"></div>
</section>
<section>
<div class="row"><span class="label">Pil</span><span class="val" id="batv">—</span></div>
<div class="bar" aria-hidden="true"><b id="batb" style="width:0"></b><s style="left:25%"></s><s style="left:41.7%"></s></div>
<p class="hint">Çizgiler: 9,9 V (robot durur) ve 10,5 V (pil düşük). Dolu pil 12,6 V.</p>
</section>
<section>
<div class="row"><label class="label" for="fan">Fan gücü</label><span class="val" id="fanv">—</span></div>
<input type="range" id="fan" disabled min="0" max="100" step="5" value="80" aria-describedby="fanh">
<p class="hint" id="fanh">Temizlik sırasında geçerlidir. 0 fanı kapatır.</p>
</section>
<details><summary>Sensörler ve teknik bilgiler</summary>
<table>
<tr><th>Ön mesafe</th><td id="tf">—</td></tr>
<tr><th>Sol mesafe</th><td id="tl">—</td></tr>
<tr><th>Sağ mesafe</th><td id="tr">—</td></tr>
<tr><th>Uçurum sol / sağ</th><td id="cl">—</td></tr>
<tr><th>Tampon sol / sağ</th><td id="bp">—</td></tr>
<tr><th>Motor sol / sağ</th><td id="mo">—</td></tr>
<tr><th>Fan / fırça</th><td id="fb">—</td></tr>
<tr><th>Kurtulma / uçurum</th><td id="sc">—</td></tr>
<tr><th>Açık kalma süresi</th><td id="up">—</td></tr>
</table>
</details>
<footer>Wi-Fi ağı: <span id="ssid">—</span> · Adres: 192.168.4.1 · Rehberde Aşama 16</footer>
</main>
<script>
const $=id=>document.getElementById(id);
const ACTIVE=["CLEAN_RANDOM","WALL_FOLLOW","ESCAPE","CLIFF_BACKOFF"];
const NAME={IDLE:["Bekliyor","Başlat düğmesine bas."],CLEAN_RANDOM:["Temizliyor","Odada dolaşır ve süpürür."],WALL_FOLLOW:["Duvar boyunca temizliyor","Yan sensörle duvarı izler."],
ESCAPE:["Engelden kurtuluyor","Geri gider ve döner."],CLIFF_BACKOFF:["Uçurumdan uzaklaşıyor","Durdu, geri gider, ters yöne döner."],
LOW_BATTERY:["Pil düşük","Pil 10,5 V altında. Robotu şarj et."],STOP:["Durdu","Yeniden başlatmak için robottaki EN düğmesine bas."]};
const WHY=["","Pil 9,9 V altına indi. Robotu hemen şarj et.","Uçurumdan 4 denemede çıkamadı. Robotu güvenli yere taşı.","Sıkıştı. Engeli kaldır."];
const num=(v,d)=>v.toFixed(d).replace(".",",");
let last=0,d=null,pend=null,fanBusy=0;
function render(x){
d=x;$("ssid").textContent=x.ssid;const n=NAME[x.state]||[x.state,""];const st=$("st");
st.textContent=n[0];st.className="state"+(x.state==="STOP"?" err":x.state==="LOW_BATTERY"?" warn":"");
$("hint").textContent=x.state==="STOP"&&x.reason?WHY[x.reason]+" "+n[1]:n[1];
const act=ACTIVE.includes(x.state),go=$("go");
go.textContent=act?"Durdur":"Başlat";go.classList.toggle("stop",act);
if(pend && (pend.want ? act : x.state==="IDLE")){$("lat").textContent="Son komutun tepkisi: "+(Date.now()-pend.t0)+" ms";pend=null}
if(!fanBusy&&!dragging)$("fan").value=x.fanSet;
fanLabel(+$("fan").value,x.fanMin);
const b=$("batb"),p=Math.max(0,Math.min(100,(x.volts-9.0)/(12.6-9.0)*100));
b.style.width=p+"%";b.className=x.battery===2?"cut":x.battery===1?"low":"";
$("batv").textContent=num(x.volts,2)+" V · "+["Normal","Düşük","Kesme"][x.battery];
const mm=v=>v>=x.tofMax?"engel yok":v+" mm";
$("tf").textContent=mm(x.tf);$("tl").textContent=mm(x.tl);$("tr").textContent=mm(x.tr);
const on=(id,a,b,t,f)=>{const e=$(id);e.textContent=(a?t:f)+" / "+(b?t:f);e.classList.toggle("on",a||b)};
on("cl",x.cl,x.cr,"VAR","yok");on("bp",x.bl,x.br,"BASILI","serbest");
$("mo").textContent=x.ml+" % / "+x.mr+" %";$("fb").textContent=x.fan+" % / "+x.brush+" %";
$("sc").textContent=x.esc+" / "+x.clf;
const s=Math.floor(x.ms/1000);$("up").textContent=Math.floor(s/60)+" dk "+(s%60)+" s";
}
function fanLabel(v,min){$("fanv").textContent=v===0?"Kapalı":v<min?v+" % (fan dönmez)":v+" %"}
let dragging=false;
const fresh=()=>d && Date.now()-last<2000;
function sync(){
const ok=!!fresh(), active=d&&ACTIVE.includes(d.state);
const c=$("conn");
c.classList.toggle("on",ok);
const label=ok?"Bağlı":"Bağlantı yok";
if(c.lastChild.textContent!==label)c.lastChild.textContent=label;
$("go").disabled=!ok || (!active && (d.state!=="IDLE" || !!pend));
$("fan").disabled=!ok || fanBusy>0 || d.state==="STOP" || d.state==="LOW_BATTERY";
if(!ok){
dragging=false;
$("st").textContent="Durum bilinmiyor";
$("hint").textContent="Wi-Fi bağlantısını kontrol et. Değerler eski olabilir. Robot hâlâ hareket ediyor olabilir.";
}
if(pend && Date.now()-pend.t0>=2000){
$("lat").textContent="Komut doğrulanamadı. Robotun durumunu kontrol et.";
pend=null;
}
}
async function request(path,method="GET"){
const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),1800);
try{
const r=await fetch(path,{method,signal:controller.signal,cache:"no-store"});
if(!r.ok)throw Error("HTTP "+r.status);
return await r.json();
}finally{clearTimeout(timer)}
}
async function poll(){
try{
const x=await request("/durum");
if(!Object.prototype.hasOwnProperty.call(NAME,x.state)||!Number.isFinite(x.volts)||!Number.isFinite(x.fanSet))throw Error();
render(x);last=Date.now();sync();
}catch{if(!fresh())sync()}
setTimeout(poll,pend?150:400);
}
setInterval(sync,250);
$("go").onclick=async()=>{
if(!fresh())return sync();
const act=ACTIVE.includes(d.state);
if(!act && (pend||d.state!=="IDLE"))return;
const cmd={want:!act,t0:Date.now()};
pend=cmd;sync();$("lat").textContent="Komut gönderiliyor…";
try{
if(!(await request("/komut?c="+(act?"durdur":"baslat"),"POST")).ok)throw Error();
}catch{
if(pend===cmd){$("lat").textContent="Komut doğrulanamadı. Robotu kontrol et.";pend=null;sync()}
}
};
$("fan").oninput=e=>{dragging=true;fanLabel(+e.target.value,d.fanMin)};
$("fan").onblur=$("fan").onpointercancel=()=>{dragging=false};
$("fan").onchange=async e=>{
dragging=false;
if(!fresh()||e.target.disabled)return sync();
const value=e.target.value;
fanBusy++;sync();
try{
if(!(await request("/fan?p="+value,"POST")).ok)throw Error();
}catch{$("lat").textContent="Fan ayarı doğrulanamadı. Bağlantıyı kontrol et."}
finally{fanBusy--;sync()}
};
const tb=$("tema"),setT=()=>{tb.textContent=document.documentElement.dataset.theme==="light"?"Koyu tema":"Açık tema"};setT();
tb.onclick=()=>{const l=document.documentElement.dataset.theme!=="light";if(l)document.documentElement.dataset.theme="light";else delete document.documentElement.dataset.theme;try{localStorage.setItem("tema",l?"light":"dark")}catch(e){}setT()};
poll();
</script>
</body>
</html>)HTML";
