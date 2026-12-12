// Kaydırılabilir HTML, betiksiz kullanımda ve ?liste görünümünde olduğu gibi kalır.
(() => {
  const $ = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => [...parent.querySelectorAll(s)];
  function node(html) {
    const t = document.createElement("template");
    t.innerHTML = html;
    return t.content.firstElementChild;
  }
  const main = $("main"),
    mast = $(".mast"),
    theme = $("#tema");
  const toggle = node('<a class="mode"></a>');
  toggle.textContent = window.adimModu ? "Tümünü listele" : "Adım adım";
  function hash() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return "";
    }
  }
  function remember(id) {
    history.replaceState(null, "", "#" + encodeURIComponent(id));
    toggle.hash = id;
  }
  toggle.href = location.pathname + (window.adimModu ? "?liste" : "") + location.hash;
  if (!window.adimModu) {
    mast.append(toggle);
    addEventListener("hashchange", () => (toggle.hash = location.hash));
    return;
  }
  document.body.classList.add("manual");
  const menu = sheet("Menü", mast, "Menü");
  menu.append($(".mast nav"), toggle);
  const foot = $("footer");
  if (foot) menu.append(foot);
  const themeIcon = () => {
    theme.setAttribute("aria-label", theme.textContent);
    theme.title = theme.textContent;
    theme.textContent = document.documentElement.dataset.theme === "light" ? "☾" : "☼";
  };
  themeIcon();
  theme.addEventListener("click", themeIcon);
  function sheet(title, parent, label) {
    const button = node('<button type="button" aria-haspopup="dialog"></button>');
    button.textContent = label;
    const box = node(
      '<dialog class="sheet"><form method="dialog"><h2></h2><button>Kapat</button></form></dialog>',
    );
    $("h2", box).textContent = title;
    box.setAttribute("aria-label", title);
    parent.append(button);
    document.body.append(box);
    button.onclick = () => box.showModal();
    box.addEventListener("click", (e) => {
      if (e.target.closest("a")) box.close();
    });
    return box;
  }

  // Ortak alt gezinme. Seçim kutusu, klavyeden ve dokunarak doğrudan geçiş sağlar.
  function pager(label, move) {
    const bar = node(`<nav class="pager" aria-label="${label}"><button class="back">← Geri</button>
      <label><span aria-live="polite"></span><select aria-label="${label} seç"></select></label>
      <button class="next">İleri →</button></nav>`);
    main.append(bar);
    addEventListener("keydown", (e) => {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        $("dialog[open]") ||
        e.target.closest("input,select,textarea,[contenteditable]")
      )
        return;
      if (e.key === "ArrowRight") next.click();
      if (e.key === "ArrowLeft") prev.click();
    });
    const [prev, next] = all("button", bar),
      select = $("select", bar);
    let index = 0;
    prev.onclick = () => move(index - 1);
    next.onclick = () => move(index + 1);
    select.onchange = () => move(select.selectedIndex);
    return {
      options(titles) {
        select.replaceChildren(...titles.map((t, i) => new Option(t, i)));
      },
      show(i, count, forward = false) {
        index = i;
        bar.hidden = !count;
        prev.disabled = !i;
        next.disabled = i === count - 1 && !forward;
        next.textContent = i === count - 1 && forward ? forward : "İleri →";
        select.selectedIndex = i;
        $("span", bar).textContent =
          label === "Aşama" ? "Aşamalar ▾" : label + " " + (i + 1) + " / " + count + " ▾";
      },
    };
  }
  const normalize = (s) =>
    s.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "");
  if ($(".guide")) home();
  else if ($(".family")) catalog();
  else reader();

  function home() {
    main.classList.add("workshop");
    const rows = all(".chapter li"),
      hero = $(".heroArt");
    const title = (row) => $(".num", row).textContent + " · " + $(".stage a", row).textContent;
    const find = sheet("Aşama veya parça ara", mast, "Ara");
    mast.insertBefore(mast.lastElementChild, theme);
    const input = $(".search input"),
      results = $(".results");
    find.append(input, results);
    input.setAttribute("aria-label", "Aşama veya parça ara");
    input.autofocus = true;
    const entries = all("li", results);
    for (const row of rows) {
      const li = node("<li></li>"),
        a = $(".stage a", row).cloneNode(true);
      a.textContent = title(row);
      li.dataset.key = row.dataset.key;
      li.append(a);
      results.append(li);
      entries.push(li);
    }
    const pages = node(
      '<div class="findNav"><button>← Geri</button><output></output><button>İleri →</button></div>',
    );
    find.append(pages);

    function search(from) {
      const term = normalize(input.value.trim());
      const matches = entries.filter((el) => normalize(el.dataset.key).includes(term));
      const start = from;
      const size = innerHeight < 680 ? 3 : 5;
      const shown = matches.slice(start, start + size);
      for (const li of entries) li.hidden = !shown.includes(li);
      results.hidden = false;
      pages.firstChild.disabled = !from;
      pages.lastChild.disabled = from + size >= matches.length;
      $("output", pages).textContent = matches.length
        ? `${from + 1}–${from + shown.length} / ${matches.length}`
        : "Sonuç yok";
      pages.firstChild.onclick = () => search(Math.max(0, start - size));
      pages.lastChild.onclick = () => search(start + size);
    }
    input.oninput = () => search(0);
    search(0);
    menu.insertBefore($(".quick"), toggle);
    const scene = node(
      '<section class="drawing"><div class="view"></div><div class="legend"><button aria-label="Önceki görsel">←</button><a></a><button aria-label="Sonraki görsel">→</button></div></section>',
    );
    const head = node(
      '<div class="heading"><h1>Temizlik robotu</h1><a href="baski/">Baskı dosyaları ↓</a></div>',
    );
    const guide = $(".guide");
    const panel = node(
      '<div class="lesson"><div class="status"></div><h2></h2><p></p><div class="run"><a class="primary"></a></div></div>',
    );
    $(".status", panel).append($("#progress"));
    $(".run", panel).append(guide);
    main.replaceChildren(head, scene, panel);
    $("h2", panel).setAttribute("aria-live", "polite");
    const nav = pager("Aşama", (i) => show(rows[i]));
    nav.options(rows.map(title));
    const view = $(".view"),
      legend = $(".legend"),
      caption = $("a", legend);
    function show(row) {
      const i = rows.indexOf(row);
      for (const r of rows) r.hidden = r !== row;
      for (const c of all(".chapter")) c.hidden = !c.contains(row);
      const stage = $(".stage a", row);
      $("h2", panel).textContent = title(row);
      $("p", panel).textContent = row.dataset.hint;
      const open = $(".primary", panel);
      open.href = stage.href;
      open.textContent = i === 0 ? "Rehbere başla →" : "Aşamayı aç →";
      const figures = all(".figure", row);
      if (!figures.length) figures.push(hero);
      function draw(j) {
        const fig = figures[j].cloneNode(true);
        const text = $("span", fig).textContent;
        const image = $("img", fig);
        image.loading = "eager";
        image.alt = text;
        fig.replaceChildren(image);
        fig.className = "plate";
        view.classList.toggle("robot", figures[j] === hero);
        view.replaceChildren(fig);
        caption.href = fig.href;
        caption.title = text;
        caption.textContent =
          (figures.length > 1 ? `${j + 1}/${figures.length} · ` : "") +
          (fig.href.includes("-3b.") ? "3B modeli aç →" : "Görseli aç →");
        for (const b of all("button", legend)) b.hidden = figures.length === 1;
        legend.firstChild.onclick = () => draw((j + figures.length - 1) % figures.length);
        legend.lastChild.onclick = () => draw((j + 1) % figures.length);
      }
      draw(0);
      refresh = () => draw(0);
      nav.show(i, rows.length);
      remember(row.id);
    }
    let refresh;
    theme.addEventListener("click", () => refresh());
    function restore() {
      const target = document.getElementById(hash());
      show(
        rows.find((row) => target === row || (target?.matches(".chapter") && target.contains(row))) ||
          rows.find((row) => !$("input", row).checked) ||
          rows[0],
      );
    }
    restore();
    addEventListener("hashchange", restore);
  }

  function catalog() {
    main.classList.add("catalog");
    const heading = node('<div class="heading"></div>');
    heading.append($(".intro h1"), $(".intro .btn"));
    $(".btn", heading).textContent = "Tüm set ↓ ZIP";
    const extras = node('<div class="extras"></div>');
    extras.append($(".intro .actions a"));
    const packs = sheet("Diğer dosyalar", extras, "Paketler ve CAD");
    packs.append($(".packs"), $(".intro aside"));
    const note = $(".note");
    packs.append($('a[href="LISANS.txt"]', note));
    note.replaceChildren(
      $('a[href="rehber.html#surum"]', note),
      " · Baskı denenmedi. ",
      $('a[href="rehber.html#recine"]', note),
    );
    const search = $(".search"),
      input = $("input", search),
      method = $("select", search);
    search.hidden = false;
    input.placeholder = "Parça ara";
    for (const label of all("label", search)) {
      const text = node('<span class="sr"></span>');
      text.append(label.firstChild);
      label.prepend(text);
    }
    const families = all(".family"),
      rows = all("[data-part]");
    const body = node('<div class="pieceList"></div>');
    body.append(...families);
    $(".intro").remove();
    $("#paketler").remove();
    $(".jump").remove();
    main.prepend(heading, search, body, note, extras);
    let matches;
    const nav = pager("Parça", show);

    function show(i) {
      const active = matches[i];
      for (const row of rows) row.hidden = row !== active;
      for (const group of families) group.hidden = !active || !group.contains(active);
      if (active && active.hasAttribute("data-resin")) {
        const link = $('a[href="rehber.html#recine"]', active);
        link.textContent = method.value ? "Reçine ayarları · deneysel" : "Reçine adayı · deneysel";
      }
      $("output", search).textContent = active ? "" : "Sonuç yok. Aramayı değiştir.";
      nav.show(i, matches.length);
      if (active) remember(active.id);
    }
    function filter(target) {
      matches = rows.filter(
        (row) =>
          normalize(row.dataset.key).includes(normalize(input.value.trim())) &&
          (!method.value || row.hasAttribute("data-resin")),
      );
      nav.options(matches.map((r) => r.closest(".family").id + " · " + $("h3", r).textContent));
      show(
        Math.max(
          0,
          matches.findIndex((r) => r.id === target || r.closest(".family").id === target),
        ),
      );
    }
    input.oninput = method.onchange = () => filter();
    addEventListener("hashchange", () => {
      input.value = method.value = "";
      filter(hash());
    });
    filter(hash());
  }

  function reader() {
    const article = $(".metin"),
      done = $("[data-done]", article);
    const next = $(".sonraki", article);
    const toHome = $(".brand");
    if (done) toHome.hash = "a" + done.dataset.done;
    main.className = "wrap reader";
    const top = node('<div class="topic"><a></a><select aria-label="Konuya git"></select></div>');
    const link = $("a", top);
    link.href = done ? toHome.href : "./";
    link.textContent = done ? "← Aşamalar" : "← Baskı dosyaları";
    const topics = $("select", top);
    const leaf = node('<article class="metin leaf"></article>');
    main.replaceChildren(top, leaf);
    const nav = pager("Sayfa", show);
    const blocks = [];
    // Bölünürken madde numaralarını ve tablodaki alan adlarını koru.
    for (const el of [...article.children]) {
      if (el.matches("nav.gezinti")) continue;
      if (el.matches("p") && /^(GEREKENLER|BAŞARI KONTROLÜ|OLMAZSA|NEDEN)$/.test(el.textContent.trim()))
        el.classList.add("cue");
      if (el.matches("ol,ul")) {
        [...el.children].forEach((li, i) => {
          const list = el.cloneNode(false);
          if (list.tagName === "OL") list.start = el.start + i;
          list.append(li);
          blocks.push(list);
        });
      } else if (el.matches("table")) {
        const labels = all("thead th", el);
        for (const row of all("tbody tr", el)) {
          const record = node('<div class="record"></div>');
          [...row.cells].forEach((cell, i) => {
            const item = node("<div><b></b> </div>");
            $("b", item).textContent = labels[i]?.textContent || "";
            item.append(...cell.childNodes);
            record.append(item);
          });
          blocks.push(record);
        }
      } else if (el.matches("details")) {
        const title = node("<h3></h3>");
        title.textContent = $("summary", el).textContent;
        blocks.push(title, ...all(":scope > :not(summary)", el));
      } else blocks.push(el);
    }
    for (const img of blocks.flatMap((el) => all("img", el))) {
      if (img.closest("a")) continue;
      const a = node("<a></a>");
      a.href = img.src;
      img.replaceWith(a);
      a.append(img);
    }
    const headings = blocks.filter(
      (el) => el.matches("h1,h2") || (el.matches("h3") && /^P\d\d\b/.test(el.textContent)),
    );
    headings.forEach((el, i) => topics.add(new Option(el.textContent, i)));
    let pages = [],
      current = 0;
    const anchors = new Map();
    function jump() {
      const id = hash();
      let i = pages.findIndex((p) => p.key === id || p.nodes.includes(anchors.get(id)));
      const point = id.match(/^oku-(\d+)-\d+$/);
      if (i < 0 && point) i = pages.findLastIndex((p) => p.block <= Number(point[1]));
      show(Math.max(0, i), false);
    }
    function show(i, save = true) {
      if (i === pages.length) {
        location.href = next?.href || link.href;
        return;
      }
      const page = pages[i];
      current = i;
      leaf.replaceChildren(...page.nodes);
      topics.selectedIndex = page.topic;
      if (save) remember(page.key);
      toggle.hash = headings[page.topic]?.id || "";
      leaf.setAttribute("aria-label", headings[page.topic]?.textContent || "Rehber");
      nav.show(i, pages.length, next ? "Sonraki →" : done ? "Bitir ✓" : "Baskı →");
    }
    topics.onchange = () => show(pages.findIndex((p) => p.topic === topics.selectedIndex));
    addEventListener("hashchange", jump);

    // Yalnızca tek başına bir ekrana sığmayan blokları sözcük sınırında böl.
    // Range, satır içindeki bağlantıları ve vurgu biçimlerini de taşır.
    function split(el, limit) {
      el.remove(); // Canlı Range uçları ölçüm sırasında üst elemana taşınmasın.
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const cuts = [];
      while (walker.nextNode()) {
        const text = walker.currentNode;
        for (const match of text.data.matchAll(/\s+/g)) cuts.push([text, match.index + match[0].length]);
      }
      const range = document.createRange();
      range.selectNodeContents(el);
      let low = 0,
        high = cuts.length - 1,
        fit = -1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        range.setEnd(...cuts[mid]);
        const test = el.cloneNode(false);
        test.append(range.cloneContents());
        leaf.replaceChildren(test);
        if (test.offsetHeight <= limit) {
          fit = mid;
          low = mid + 1;
        } else high = mid - 1;
      }
      if (fit < 0 || !el.textContent.trim()) return [el];
      range.setEnd(...cuts[fit]);
      const first = el.cloneNode(false),
        rest = el.cloneNode(false);
      first.append(range.cloneContents());
      range.selectNodeContents(el);
      range.setStart(...cuts[fit]);
      rest.append(range.cloneContents());
      rest.removeAttribute("id");
      if (!rest.textContent.trim() || !first.textContent.trim()) return [el];
      leaf.replaceChildren(rest);
      return [first, ...(rest.offsetHeight > limit ? split(rest, limit) : [rest])];
    }
    function layout() {
      const restore = pages[current]?.block;
      pages = [];
      anchors.clear();
      const limit = leaf.clientHeight - 4;
      leaf.style.setProperty("--picture", Math.max(80, limit - 30) + "px");
      leaf.replaceChildren(...blocks);
      const sizes = blocks.map((el) => el.getBoundingClientRect().height);
      const gap = parseFloat(getComputedStyle(leaf).rowGap);
      let used = 0,
        topic = 0,
        part,
        pending = [];
      blocks.forEach((el, index) => {
        if (!el.textContent.trim() && !$("img,input,hr", el) && !el.matches("hr,img")) {
          pending.push(el);
          return;
        }
        const head = headings.includes(el);
        if (head) topic = headings.indexOf(el);
        const chunks = sizes[index] > limit ? split(el, limit) : [el];
        chunks.forEach((chunk, k) => {
          let height = sizes[index];
          if (chunk !== el) {
            leaf.replaceChildren(chunk);
            height = chunk.getBoundingClientRect().height;
          }
          const withNext = el.matches("h3,h4,.cue") ? Math.min(sizes[index + 1] || 0, 90) + gap : 0;
          if (!part || head || used + gap + height + withNext > limit) {
            part = { topic, nodes: [], block: index, key: chunk.id || `oku-${index}-${k}` };
            pages.push(part);
            used = 0;
          }
          for (const item of [...pending, chunk]) {
            for (const a of [item, ...all("[id]", item)]) if (a.id) anchors.set(a.id, chunk);
          }
          pending = [];
          part.nodes.push(chunk);
          used += height + (used ? gap : 0);
        });
      });
      nav.options(pages.map((p, i) => i + 1 + " · " + headings[p.topic]?.textContent));
      const target = hash();
      if (restore == null || anchors.has(target) || pages.some((p) => p.key === target)) jump();
      else
        show(
          Math.max(
            0,
            pages.findLastIndex((p) => p.block <= restore),
          ),
        );
    }
    layout();
    new ResizeObserver(layout).observe(leaf);
    document.fonts.ready.then(layout);
  }
})();
