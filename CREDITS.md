# CREDITS · Kullanılan dış varlıklar

Kontrol tarihi: 2026-12-10. Bu liste yasal güvence değildir.

| Varlık | Kaynak | Yazar | Lisans | Koşul | Kullanıldığı yer |
|---|---|---|---|---|---|
| IBM Plex Sans 400, 600 (latin, latin-ext) | https://github.com/IBM/plex · paket `@fontsource/ibm-plex-sans` 5.3.1 | IBM Corp. | SIL Open Font License 1.1 | Lisans metni fontla birlikte dağıtılır (`site/fonts/OFL.txt`). Font tek başına satılmaz. Değiştirilirse "Plex" ayrılmış adı kullanılmaz. | `site/fonts/`, `site/tema.css`, `index.html` |
| IBM Plex Mono 400 (latin, latin-ext) | https://github.com/IBM/plex · paket `@fontsource/ibm-plex-mono` 5.3.1 | IBM Corp. | SIL Open Font License 1.1 | Aynı koşullar. | `site/fonts/`, `site/tema.css` |
| three.js r181 (çekirdek, OrbitControls, RoomEnvironment, RoundedBoxGeometry) | https://github.com/mrdoob/three.js | three.js authors | MIT | Telif satırı ve lisans metni korunur (`visuals/3b/vendor/three/LICENSE`). | `site/model.js`, `visuals/3b/`, `visuals/*-3b.html` |
| anatomy çizim kiti | anatomy skill | Ryan | MIT | Telif satırı korunur (`visuals/kit/LICENSE-anatomy-kit`). | `visuals/kit/`, düz SVG figürler |

Fontlar woff2 dosyası olarak sitede barındırılır. Dış font sunucusuna istek gitmez.

Sitedeki görünür atıf: `index.html` alt bandı.

## Üretim dosyaları ve görseller · v2.0.1

- [Model kullanım koşulları](baski/LISANS.txt) özgün OpenSCAD, STL ve kesim şablonları içindir.
- `site/robot.webp` projenin Three.js robot modelinden saydam zeminde oluşturuldu.
- Telefon kumandası görüntüleri tarayıcıda örnek sensör verileriyle alındı.
