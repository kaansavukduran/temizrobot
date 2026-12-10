// 3B figür denetimi: iç içe geçme ve kablo bükülmesi.
// Çalıştır: node visuals/src/audit-3b.cjs [sayfa.html ...]
// Gerekir: Playwright ve Chromium (bulut ortamında kurulu). Sayfaları yerel bir HTTP sunucusundan açar.
// Her sayfa window.__audit = { poses: [{ name, do(v) }], allow: [[kod, kod]] } tanımlayabilir.
// Çıkış kodu: sorun varsa 1.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".css": "text/css" };
const pages = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(ROOT).filter((f) => /-3b\.html$/.test(f));

const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});

server.listen(0, async () => {
  const port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  for (const name of pages) {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    await page.goto(`http://localhost:${port}/${name}?denetim=1`);
    await page.waitForFunction(() => window.__viewer, null, { timeout: 30000 });
    const result = await page.evaluate(async () => {
      const { auditScene } = await import("./3b/audit.js");
      const v = window.__viewer;
      v.state.touched = true;
      const spec = window.__audit || {};
      const poses = spec.poses || [{ name: "birleşik", do: () => {} }];
      const out = [];
      const inv = v.api.root.matrixWorld.clone().invert();
      for (const p of poses) {
        await p.do(v);
        v.scene.updateMatrixWorld(true);
        const inv2 = v.api.root.matrixWorld.clone().invert();
        const hits = auditScene(v, { allow: spec.allow || [] }).map((h) => {
          if (!h.at) return h;
          const q = new v.api.THREE.Vector3(...h.at).applyMatrix4(inv2);
          return { ...h, at: q.toArray().map((x) => Math.round(x)) };
        });
        const RS = v.model.ropes || [];
        const ropes = RS.map((r) => ({ name: r.name, ...r.stats() }));
        // Kablo–kablo: iki kablonun merkez eğrileri yarıçaplar toplamından yakın olmamalı (uçlardaki 3 nokta hariç).
        for (let i = 0; i < RS.length; i++) for (let j = i + 1; j < RS.length; j++) {
          const a = RS[i], b = RS[j];
          let min = Infinity;
          for (let s = 3; s < a.n - 3; s++) for (let t = 3; t < b.n - 3; t++) min = Math.min(min, a.p[s].distanceTo(b.p[t]));
          if (min < a.r + b.r - 0.15) hits.push({ pair: `kablo ${a.name} ↔ kablo ${b.name}`, n: 1, at: `aralık ${min.toFixed(2)} mm` });
        }
        out.push({ pose: p.name, hits, ropes });
      }
      void inv;
      return out;
    });
    console.log(`\n== ${name}`);
    for (const r of result) {
      console.log(`-- poz: ${r.pose} · çakışma: ${r.hits.length}`);
      for (const h of r.hits) console.log(`   ${h.pair}  (${h.n} nokta, model mm ~ ${h.at})`);
      for (const k of r.ropes) {
        const flag = k.maxBend > 35 || k.stretch > 1.03 ? "  << SORUN" : "";
        console.log(`   kablo ${k.name}: en keskin bükülme ${k.maxBend.toFixed(1)}°, uzama ${(k.stretch * 100 - 100).toFixed(1)}%${flag}${flag ? ` (nokta ${k.at}, mm ${k.where})` : ""}`);
        if (flag) bad++;
      }
      bad += r.hits.length;
    }
    if (errs.length) { console.log("sayfa hatası:", errs.join(" | ")); bad++; }
    await page.close();
  }
  await browser.close();
  server.close();
  console.log(bad ? `\nHATA: ${bad} sorun` : "\nGEÇTİ: çakışma yok, kablolar fizik sınırları içinde.");
  process.exitCode = bad ? 1 : 0;
});
