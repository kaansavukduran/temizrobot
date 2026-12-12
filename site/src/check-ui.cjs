// NODE_PATH=... CHROME=/usr/bin/chromium node site/src/check-ui.cjs
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { resolve, sep } = require("node:path");
const { createServer } = require("node:http");
const root = resolve(__dirname, "../..");
const prefix = "/temizrobot/";
const server = createServer((req, res) => {
  try {
    let name = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (!name.startsWith(prefix)) throw Error();
    if (name.endsWith("/")) name += "index.html";
    const file = resolve(root, name.slice(prefix.length));
    if (!file.startsWith(root + sep)) throw Error();
    const type = {
      js: "text/javascript",
      mjs: "text/javascript",
      html: "text/html",
      css: "text/css",
      webp: "image/webp",
      png: "image/png",
      woff2: "font/woff2",
    };
    const data = readFileSync(file);
    res.setHeader("Content-Type", type[name.split(".").pop()] || "application/octet-stream");
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
async function test() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = "http://127.0.0.1:" + server.address().port + prefix;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() === 404) errors.push(r.url());
    });
    // Okuyucu sayfaları ResizeObserver içinde yeniden böler. Eski genişlikte
    // hesaplanan sayfa listesini ölçmemek için bir çizim döngüsünü tamamla.
    async function resize(width, height) {
      await page.setViewportSize({ width, height });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      });
    }
    async function checkWidth() {
      for (const [width, height] of [
        [320, 568],
        [375, 667],
        [430, 932],
        [768, 1024],
        [1280, 720],
        [1440, 820],
      ]) {
        await resize(width, height);
        assert(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <= innerWidth &&
              document.documentElement.scrollHeight <= innerHeight,
          ),
          page.url() + " " + width,
        );
      }
    }
    // Her seçenekten sonra hem belgeyi hem okuma alanını ölç.
    async function checkPages() {
      await resize(320, 568);
      await page.waitForFunction(() => document.querySelector(".pager select")?.options.length > 0);
      const overflow = await page.evaluate(() => {
        const select = document.querySelector(".pager select"),
          root = document.documentElement;
        const leaf = document.querySelector(".leaf"),
          bad = [];
        const old = select.selectedIndex;
        function choose(i) {
          select.selectedIndex = i;
          select.dispatchEvent(new Event("change"));
        }
        for (let i = 0; i < select.options.length; i++) {
          choose(i);
          if (
            root.scrollWidth > innerWidth ||
            root.scrollHeight > innerHeight ||
            (leaf && leaf.scrollHeight > leaf.clientHeight + 1)
          )
            bad.push(i + 1);
        }
        choose(old);
        return bad;
      });
      assert.deepEqual(overflow, [], page.url());
    }
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth();
    await checkPages();
    assert.equal(await page.locator(".stage").count(), 20);
    await page.check("#a0 input");
    await page.click("#tema");
    await page.reload();
    assert(await page.isChecked("#a0 input"));
    assert.equal(await page.getAttribute("html", "data-theme"), "light");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const waitModel = () => page.waitForSelector(".legend .split:enabled", { timeout: 20000 });
    await waitModel();
    assert(
      await page.evaluate(async () => {
        const glyphs = "ğüşıöçİĞŞ";
        const fonts = await document.fonts.load('16px "Plex Sans"', glyphs);
        return fonts.length > 0 && fonts.every((f) => f.status === "loaded");
      }),
    );
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    await page.locator(".view canvas").click();
    assert.equal(await page.innerText(".how"), "Derse dön");
    await page.click(".how");
    await page.click(".split");
    assert.equal(await page.getAttribute(".split", "aria-pressed"), "true");
    await page.click(".reset");
    assert.equal(await page.getAttribute(".split", "aria-pressed"), "false");
    await page.click(".pager .next");
    await page.waitForFunction(() => document.querySelector(".legend select").value === "G3");
    assert.equal(await page.inputValue(".legend select"), "G3");
    await page.click(".how");
    await page.selectOption(".legend select", "P01");
    assert.match(await page.innerText(".lesson p"), /Tekrar dene/);
    await page.selectOption(".legend select", "G3");
    assert.match(await page.innerText(".status"), /Doğru/);
    await page.click(".pager .next");
    await page.waitForFunction(() => document.querySelector(".legend select").value === "P01");
    assert.equal(await page.inputValue(".legend select"), "P01");
    await page.click(".pager .back");
    await page.click(".pager .back");
    assert(await page.isVisible("#a0 input"));
    for (const [width, height] of [
      [568, 320],
      [320, 568],
    ]) {
      await resize(width, height);
      const overflow = await page.evaluate(() => {
        const bad = [];
        // Bu döngü yalnızca yerleşimi ölçer. Binlerce yapay tıklamayla Chrome'un
        // gezinme sınırını doldurma. Gerçek URL geçişleri ayrıca sınanır.
        const save = history.replaceState;
        history.replaceState = () => {};
        let screen;
        const select = document.querySelector(".pager select");
        const next = document.querySelector(".pager .next"),
          how = document.querySelector(".how");
        function measure() {
          const root = document.documentElement;
          if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth)
            bad.push([screen, root.scrollWidth - innerWidth, root.scrollHeight - innerHeight]);
        }
        function choose(i) {
          select.selectedIndex = i;
          select.dispatchEvent(new Event("change"));
        }
        for (const [i, rows] of window.lessons.entries()) {
          choose(i);
          for (const [j, row] of rows.entries()) {
            screen = i + "." + (j + 1);
            if (j) next.click();
            if (document.querySelector(".lesson h2").textContent !== row.title) throw Error(row.title);
            measure();
            if (!row.actions.length) continue;
            how.click();
            for (const [k, [, text]] of row.actions.entries()) {
              screen = i + "." + (j + 1) + " işlem " + (k + 1);
              if (document.querySelector(".lesson p").textContent !== text) throw Error(location.hash);
              measure();
              next.click();
            }
          }
        }
        history.replaceState = save;
        choose(0);
        return bad;
      });
      assert.deepEqual(overflow, [], width + "×" + height + " " + JSON.stringify(overflow.slice(0, 4)));
    }
    const tours = await page.evaluate(() =>
      window.lessons.map((group) => group.map(({ file, id }) => ({ file, id }))),
    );
    const seen = new Set();
    for (const [i, group] of tours.entries()) {
      for (const [j, { file }] of group.entries()) {
        if (seen.has(file)) continue;
        seen.add(file);
        await page.goto(url + "#a" + i + (j ? "-" + (j + 1) : ""));
        await page.waitForFunction((file) => document.querySelector(".expand").href.includes(file), file);
        await waitModel();
        const keys = await page.locator(".legend option").evaluateAll((opts) => opts.map((o) => o.value));
        for (const step of tours.flat().filter((s) => s.file === file))
          assert(keys.includes(step.id), file + " " + step.id);
      }
    }
    assert.equal(seen.size, 16);
    await page.goto(url + "#a13");
    await page.waitForSelector('.legend option[value="G1-1"]', { state: "attached" });
    await page.selectOption(".legend select", "G1-2");
    assert.equal(await page.getAttribute(".detail", "href"), "baski/#taban-2");
    await page.click(".how");
    await page.click(".how");
    assert.match(page.url(), /#a13~1$/);
    await page.click(".pager .next");
    await page.reload();
    assert.match(page.url(), /#a13~2$/);
    await page.click(".how");
    assert.match(await page.getAttribute(".detail", "href"), /#adim-13-1$/);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "Ara", exact: true }).click();
    await page.fill("input[type=search]", "fırça");
    assert((await page.locator(".results li:visible").count()) > 0);
    await page.getByRole("button", { name: "Kapat", exact: true }).click();
    await page.getByRole("button", { name: "Menü", exact: true }).click();
    await page.click(".mode");
    assert.equal(await page.locator(".stage:visible").count(), 20);
    await page.goto(url + "baski/rehber.html");
    await checkWidth();
    await checkPages();
    await page.goto(url + "baski/rehber.html#recine");
    await page.waitForSelector("#recine");
    await page.click(".pager .next");
    assert(await page.isVisible(".pager .back:enabled"));
    await page.goto(url + "baski/");
    await checkWidth();
    await checkPages();
    assert.equal(await page.locator("[data-part]").count(), 40);
    await page.selectOption(".search select", "resin");
    assert.equal(await page.locator(".pager option").count(), 8);
    for (let i = 0; i < 8; i++) {
      await page.selectOption(".pager select", String(i));
      assert.equal(await page.locator("[data-part][data-resin]:visible").count(), 1);
    }
    await page.selectOption(".search select", "");
    for (const p of require("../../baski/katalog.json")) {
      const href = await page.getAttribute("#" + p.id + " [download]", "href");
      const body = await (await page.request.get(new URL(href, page.url()).href)).body();
      assert.equal(createHash("sha256").update(body).digest("hex"), p.sha256);
    }
    for (const selector of ["#taban-1 a[download]", ".btn[download]"]) {
      const [download] = await Promise.all([page.waitForEvent("download"), page.click(selector)]);
      assert.equal(await download.failure(), null);
    }
    await page.click("#taban-1 button");
    await page.waitForSelector("#viewport canvas");
    await page.click("#direction");
    await page.waitForFunction(() => document.getElementById("info").textContent.startsWith("Montaj yönü"));
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    // Modeldeki her seçimin gerçekten doğru indirmelere bağlandığını dene.
    page.setDefaultTimeout(120000);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(url + "visuals/13-govde-3b.html#G1-1");
    await page.waitForSelector("#balon a[download]");
    assert.equal(await page.getAttribute("#balon a[download]", "href"), "../hardware/stl/taban-1.stl");
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollHeight <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(await page.inputValue("#pickPart"), "G1-1");
    await page.click("#balon .kapat");
    await page.click("#btnMontaj");
    await page.click('#balon [data-k="s1"]');
    await page.waitForFunction(() => window.__exploded.S.step === 1);
    await page.click("#balon .kapat");
    const files = await page.evaluate(async () => {
      const engine = window.__exploded,
        selected = {};
      for (const { id } of engine.PARTS) {
        if (!/^G[1-8]/.test(id)) continue;
        engine.select(id, true);
        await new Promise(requestAnimationFrame);
        selected[id] = Array.from(document.querySelectorAll("#balon a[download]"), (a) =>
          a.getAttribute("href"),
        );
      }
      return selected;
    });
    const catalog = require("../../baski/katalog.json");
    assert.equal(Object.values(files).flat().length, catalog.length);
    for (const p of catalog) assert(files[p.model]?.includes("../" + p.stl), p.id);
    let status = {
      state: "IDLE",
      reason: 0,
      volts: 11.8,
      battery: 0,
      tf: 420,
      tl: 310,
      tr: 280,
      tofMax: 2000,
      cl: false,
      cr: false,
      bl: false,
      br: false,
      ml: 0,
      mr: 0,
      fan: 0,
      brush: 0,
      fanSet: 80,
      fanMin: 30,
      esc: 0,
      clf: 0,
      ms: 30000,
      ssid: "Örümcek",
    };
    let offline = false,
      fail = false,
      posts = 0;
    await page.route("**/durum", (r) => (offline ? r.abort() : r.fulfill({ json: status })));
    await page.route(/\/(komut|fan)\?/, (r) => {
      posts++;
      if (fail || r.request().method() !== "POST") return r.fulfill({ status: 400 });
      const query = new URL(r.request().url()).searchParams;
      if (query.has("c")) status.state = query.get("c") === "baslat" ? "CLEAN_RANDOM" : "IDLE";
      if (query.has("p")) status.fanSet = Number(query.get("p"));
      return r.fulfill({ json: { ok: true } });
    });
    await page.goto(url + "firmware/robot/lib/webui/page.html");
    await page.waitForSelector("#go:enabled");
    await checkWidth();
    await page.click("details summary");
    await checkWidth();
    await page.click("details summary");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click("#go");
    await page.waitForSelector("#go.stop");
    if (process.env.CAPTURE) {
      await page.screenshot({ path: "visuals/png/16-telefon-sayfasi-acik.png", fullPage: true });
      await page.click("#tema");
      await page.screenshot({ path: "visuals/png/16-telefon-sayfasi.png", fullPage: true });
    }
    await page.click("#go");
    await page.waitForSelector("#go:not(.stop)");
    await page.press("#fan", "ArrowLeft");
    await page.waitForSelector("#fan:enabled");
    assert.equal(status.fanSet, 75);
    fail = true;
    await page.click("#go");
    await page.waitForFunction(() => document.querySelector("#lat").textContent.includes("doğrulanamadı"));
    status.state = "LOW_BATTERY";
    await page.waitForSelector("#go:disabled");
    status.state = "STOP";
    status.reason = 3;
    await page.waitForSelector("#st.err");
    assert(await page.isDisabled("#go"));
    status.state = "IDLE";
    await page.waitForSelector("#fan:enabled");
    offline = true;
    await page.waitForSelector("#conn:not(.on)");
    assert((await page.isDisabled("#go")) && (await page.isDisabled("#fan")));
    offline = false;
    await page.waitForSelector("#go:enabled");
    assert.equal(posts, 4);
    assert.deepEqual(errors, []);
    console.log(
      "GEÇTİ: 6 ekran genişliği, 16 canlı model, tüm dersler ve işlemler, ilerleme, arama, 40 STL, ZIP, 3B yön ve kumanda benzetimi.",
    );
  } finally {
    await browser.close();
  }
}
test()
  .catch((error) => {
    if (process.env.GITHUB_ACTIONS) {
      const summary = error.stack
        .slice(0, 800)
        .replaceAll("%", "%25")
        .replaceAll("\n", "%0A")
        .replaceAll("\r", "%0D");
      console.error("::error file=site/src/check-ui.cjs::" + summary);
    }
    throw error;
  })
  .finally(() => server.close());
