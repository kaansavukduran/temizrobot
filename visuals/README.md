# visuals · Figürler

Bu klasör rehberin etkileşimli figürlerini tutar. Figürleri `anatomy` skill yöntemiyle üretiriz: izometrik, katı (solid) SVG çizim, HTML kart içinde.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `01-robot-anatomisi.html` | Şekil 1 · Patlatılmış robot. Parçanın üstüne gelince kod, ad ve görev görünür. |
| `01-robot-anatomisi-koyu.html` | Şekil 1, koyu tema. |
| `01-blok-sema.html` | Şekil 2 · Güç ve sinyal akışı. Kırmızı = VBAT, yeşil = 5 V ve 3,3 V, mavi = sinyal. |
| `01-blok-sema-koyu.html` | Şekil 2, koyu tema. |
| `png/` | GitHub önizlemesi için durağan görüntüler. |
| `src/parts.mjs` | Parça kodu, ad, adet ve görev için tek kaynak. |
| `src/build-*.mjs` | Figürü üreten betikler. |
| `src/check-codes.mjs` | Kod tutarlılık denetimi: PLAN.md B2, parts.mjs, Şekil 1 ve docs/01. |
| `kit/` | anatomy çizim kiti (MIT lisansı, `kit/LICENSE-anatomy-kit`). |

## Figürü yeniden üret

Node.js 18 veya üstü gerekir.

```
node visuals/src/build-anatomi.mjs
node visuals/src/build-anatomi.mjs --dark
node visuals/src/build-blok.mjs
node visuals/src/build-blok.mjs --dark
node visuals/src/check-codes.mjs
```

Parça adını veya görevini değiştirmek için sadece `src/parts.mjs` dosyasını düzenle. Sonra figürleri yeniden üret ve denetimi çalıştır.
