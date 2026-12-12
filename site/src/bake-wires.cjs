// Önce depoyu yerel sunucudan açılabilir yap. Örnek: python3 -m http.server 4377
// NODE_PATH=... CHROME=... node site/src/bake-wires.cjs http://127.0.0.1:4377/
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage();
    await page.goto(new URL("?liste", process.argv[2]).href);
    const dir = path.join(__dirname, "../wires");
    fs.mkdirSync(dir, { recursive: true });
    for (const id of ["01", "06", "07", "08", "09", "10", "11", "12"]) {
      const coords = await page.evaluate(async (id) => {
        const { scenes } = await import("./site/scenes.js");
        const file = Object.keys(scenes).find((name) => name.startsWith(id));
        const { model } = await scenes[file]();
        return model.ropes.flatMap((r) => [r.n, ...r.p.flatMap((p) => p.toArray())]);
      }, id);
      const buffer = Buffer.alloc(coords.length * 4);
      coords.forEach((v, i) => buffer.writeFloatLE(v, i * 4));
      fs.writeFileSync(path.join(dir, id + ".bin"), buffer);
      console.log(id, buffer.length);
    }
  } finally {
    await browser.close();
  }
})();
