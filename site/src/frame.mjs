export function frame(title, body, base = "", page = "home") {
  const nav = (id, href, text) =>
    `<a href="${base}${href}"${id === page ? ' aria-current="page"' : ""}>${text}</a>`;
  return `<!doctype html>
<html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Örümcek Temizlik Robotu</title>
<link rel="icon" href="data:,">
<script>try{if(localStorage.tema==="light")document.documentElement.dataset.theme="light"}catch{}</script>
<link rel="stylesheet" href="${base}site/tema.css">
<link rel="stylesheet" href="${base}site/rehber.css">
<link rel="stylesheet" href="${base}site/atolye.css">
<link rel="stylesheet" href="${base}site/adim.css">
<script defer src="${base}site/atolye.js"></script>
<script defer src="${base}site/adim.js"></script>
</head>
<body><a class="skip" href="#icerik">İçeriğe geç</a>
<header class="mast wrap"><a class="brand" href="${base}index.html"><svg width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="18" r="15"/><path d="M5 13h7l3-6m16 6h-7l-3-6M5 23h7l3 6m16-6h-7l-3 6"/><circle cx="18" cy="18" r="4" fill="currentColor"/></svg>Örümcek</a>
<nav aria-label="Ana menü">${nav("home", "index.html#rehber", "Rehber")}${nav("model", "visuals/01-robot-3b.html", "3B model")}${nav("baski", "baski/", "Baskı dosyaları")}${nav("tools", "docs/02-malzeme-listesi.html", "Malzemeler")}</nav>
<button class="tema" type="button" id="tema" hidden>Açık tema</button></header>
<main id="icerik" tabindex="-1" class="wrap">${body}</main>
<footer class="wrap foot"><a href="${base}baski/rehber.html#surum">v2.0.0 · Sürüm notları</a><a href="${base}baski/LISANS.txt">Model lisansı</a><a href="https://github.com/kaansavukduran/temizrobot">Kaynak kod</a><a href="https://github.com/kaansavukduran/temizrobot/blob/HEAD/CREDITS.md">IBM Plex · Three.js · Katkılar</a></footer>
</body></html>`;
}
