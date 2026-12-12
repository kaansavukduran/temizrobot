window.adimModu =
  !new URLSearchParams(location.search).has("liste") && !!document.querySelector(".guide,.family,.metin");
(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const theme = $("#tema");
  if (theme) {
    const apply = () => {
      const light = document.documentElement.dataset.theme === "light";
      theme.textContent = light ? "Koyu tema" : "Açık tema";
      for (const a of all("[data-acik]")) a.href = light ? a.dataset.acik : a.dataset.koyu;
    };
    theme.hidden = false;
    theme.onclick = () => {
      document.documentElement.dataset.theme =
        document.documentElement.dataset.theme === "light" ? "dark" : "light";
      try {
        localStorage.tema = document.documentElement.dataset.theme;
      } catch {}
      apply();
    };
    apply();
  }

  const steps = all("[data-done]");
  const progress = $("#progress");
  function update() {
    if (!progress) return;
    const next = steps.find((el) => !el.checked),
      count = steps.filter((el) => el.checked).length;
    progress.querySelector("progress").value = count;
    progress.querySelector("span").textContent = count + " / 20 tamamlandı";
    const a = progress.querySelector("a");
    if (next) {
      const stage = next.closest(".stage").querySelector("a");
      a.href = stage.href;
      a.textContent = (count ? "Devam et · " : "Başla · ") + stage.textContent + " →";
    }
    a.hidden = !next;
    progress.hidden = false;
  }
  for (const el of steps) {
    const key = "temizrobot:adim:" + el.dataset.done;
    try {
      el.checked = localStorage.getItem(key) === "1";
    } catch {}
    el.closest("label").hidden = false;
    el.onchange = () => {
      try {
        localStorage.setItem(key, el.checked ? "1" : "0");
      } catch {}
      update();
    };
  }
  update();
  window.addEventListener("pageshow", () => {
    for (const el of steps) {
      try {
        el.checked = localStorage.getItem("temizrobot:adim:" + el.dataset.done) === "1";
      } catch {}
    }
    update();
  });
  const search = $(".search");
  if (search && !window.adimModu) {
    const input = $(".search input"),
      method = $(".search select");
    const normalize = (s) =>
      s.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "");
    const filter = () => {
      const value = normalize(input.value.trim());
      let count = 0;
      for (const row of all("[data-key]")) {
        row.hidden =
          !normalize(row.dataset.key).includes(value) ||
          (method?.value === "resin" && !row.hasAttribute("data-resin"));
        if (!row.hidden) count++;
      }
      for (const group of all(".family,.chapter,.results")) {
        group.hidden = !group.querySelector("li:not([hidden])") || (group.matches(".results") && !value);
      }
      for (const a of all(".jump a,.guide nav a")) a.hidden = $(a.hash).hidden;
      if ($(".guide nav")) $(".guide nav").hidden = !!value;
      if ($(".guide")) $(".guide").classList.toggle("filtered", !!value);
      $(".search output").textContent = count
        ? value || method
          ? count + " sonuç"
          : ""
        : "Sonuç yok. Aramayı değiştir.";
    };
    search.hidden = false;
    input.oninput = filter;
    if (method) method.onchange = filter;
    filter();
  }
  const article = $(".metin");
  if (article) {
    const toc = $("#icindekiler");
    for (const h of all(".metin h2")) {
      if (!h.id) h.id = "konu-" + toc.children.length;
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      toc.append(a);
    }
    // Küçük ekranda uzun listelerde de bir bölüme doğrudan atlanabilsin.
    if (!window.adimModu && toc.children.length) {
      const menu = document.createElement("details");
      menu.className = "mobileToc";
      menu.innerHTML = "<summary>Bu sayfada</summary>";
      const links = toc.cloneNode(true);
      links.removeAttribute("id");
      links.addEventListener("click", (e) => {
        if (e.target.closest("a")) menu.open = false;
      });
      menu.append(links);
      article.querySelector("h1")?.after(menu);
    }
    for (const table of all(".metin table")) {
      const labels = Array.from(table.querySelectorAll("thead th"), (th) => th.textContent);
      if (labels.length < 3) continue;
      table.classList.add("stack");
      for (const row of table.querySelectorAll("tbody tr")) {
        Array.from(row.cells).forEach((cell, i) => (cell.dataset.label = labels[i] || ""));
      }
    }
    for (const h of all(".metin h2")) {
      if (window.adimModu || !/^(Kaynaklar|Kararlar|Terimler)\b/.test(h.textContent)) continue;
      const more = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = h.textContent;
      more.append(summary);
      while (
        h.nextElementSibling &&
        !h.nextElementSibling.matches("h2,nav,label,blockquote,[id]") &&
        !/UYARI|TEHLİKE/.test(h.nextElementSibling.textContent)
      ) {
        more.append(h.nextElementSibling);
      }
      if (more.childElementCount > 1) {
        more.className = "reference";
        h.after(more);
        h.hidden = true;
        more.id = h.id;
        h.removeAttribute("id");
      }
    }
    for (const h of all(".metin h3,.metin h2")) {
      const code = h.textContent.match(/^P\d\d\b/);
      if (code && !document.getElementById(code[0].toLowerCase())) {
        const anchor = document.createElement("span");
        anchor.id = code[0].toLowerCase();
        h.prepend(anchor);
      }
    }
    function reveal() {
      const id = location.hash.slice(1);
      if (!id) return;
      let target;
      try {
        target = document.getElementById(decodeURIComponent(id));
      } catch {
        return;
      }
      if (!target) return;
      const details = target.closest("details.reference");
      if (details) details.open = true;
      target.scrollIntoView();
    }
    if (window.adimModu) return;
    addEventListener("hashchange", reveal);
    reveal();
  }
})();
