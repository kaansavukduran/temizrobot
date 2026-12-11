// Figür sayfaları için ortak gezinti çubuğu: Geri · Tüm aşamalar · Rehber.
// Her figür sayfası bunu kullanır. Okuyucu hiçbir sayfada sıkışmaz.
// Kullanan: build-anatomi, build-blok, build-lehim, build-multimetre, build-q.

const CSS = `
.geri{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px;font:13px/1.2 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:auto}
.geri a{display:inline-flex;align-items:center;min-height:34px;padding:6px 12px;border-radius:8px;text-decoration:none;color:#e6e6e6;background:#1d1f24;border:1px solid #3a3d45}
.geri a:hover,.geri a:focus-visible{border-color:#8ab4ff;color:#fff;outline:none}
.geri a.g-geri{font-weight:600}
[data-theme="light"] .geri a{color:#18181a;background:#ffffff;border-color:#c9c9cf}
[data-theme="light"] .geri a:hover,[data-theme="light"] .geri a:focus-visible{border-color:#3e63dd;color:#000}
@media print{.geri{display:none}}
/* Telefonda uzun ipucu satırı kartın dışına taşmasın. */
@media (max-width:520px){.iso-plate-corner[data-corner="hint"]{white-space:normal;right:0;line-height:1.3}}
`;

// Geri: aynı siteden gelindiyse tarayıcı geçmişine dön. Yoksa site ana sayfasına git.
const BACK = "var r=document.referrer;if(r&&r.indexOf(location.origin)===0&&history.length>1){history.back();return false}";

/**
 * @param {{ doc: string, label?: string, inline?: boolean }} o
 *   doc: rehber dosyası, örnek "06-guc-sistemi.md" ya da "06-guc-sistemi".
 *   inline: true ise <style> eklenmez (CSS ayrı verilir).
 */
export function geriHtml({ doc, label, inline = false }) {
  const base = doc.replace(/\.md$/, "");
  const n = base.match(/^(\d+)/)?.[1];
  const text = label || (n ? `Rehber: AŞAMA ${Number(n)}` : "Rehber");
  const nav = `<nav class="geri" aria-label="Gezinti"><a class="g-geri" href="../" onclick='${BACK}'>← Geri</a><a href="../">Tüm aşamalar</a><a href="../docs/${base}.html">${text}</a></nav>`;
  return inline ? nav : `<style>${CSS}</style>${nav}`;
}

export const GERI_CSS = CSS;
