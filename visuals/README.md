# visuals · Figürler

Bu klasör rehberin etkileşimli figürlerini tutar. Figürleri `anatomy` skill yöntemiyle üretiriz: izometrik, katı (solid) SVG çizim, HTML kart içinde.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `01-robot-anatomisi.html` | Şekil 1 · Patlatılmış robot. Parçanın üstüne gelince kod, ad ve görev görünür. |
| `01-robot-anatomisi-koyu.html` | Şekil 1, koyu tema. |
| `01-blok-sema.html` | Şekil 2 · Güç ve sinyal akışı. Kırmızı = VBAT, yeşil = 5 V ve 3,3 V, mavi = sinyal. |
| `01-blok-sema-koyu.html` | Şekil 2, koyu tema. |
| `04-lehim-noktasi.html` | Şekil 4.1 · Havya ucu, ped, pin ve lehim teli. Doğru açı ve sıra, 8 adımlık animasyon. |
| `04-lehim-kalite.html` | Şekil 4.2 · İyi lehim, soğuk lehim, fazla lehim, köprü, az lehim. |
| `04-kablo-ekleme.html` | Şekil 4.3 · Kablo ekleme ve daralan makaron, 8 adımlık animasyon. |
| `04-*-koyu.html` | Şekil 4.1–4.3, koyu tema. |
| `05-multimetre.html` | Şekil 5.1 · Multimetre, problar ve USB ile beslenen ESP32. Dört mod: 5V, 3V3, ters prob, süreklilik. |
| `05-multimetre-koyu.html` | Şekil 5.1, koyu tema. |
| `png/` | GitHub önizlemesi için durağan görüntüler. |
| `src/parts.mjs` | Parça kodu, ad, adet ve görev için tek kaynak. |
| `src/build-*.mjs` | Figürü üreten betikler. |
| `src/check-codes.mjs` | Tutarlılık denetimi: B2 kodları, bom.csv, güvenlik kuralları, adım yapısı ve figür linkleri. |
| `kit/` | anatomy çizim kiti (MIT lisansı, `kit/LICENSE-anatomy-kit`). |

## Figürü yeniden üret

Node.js 18 veya üstü gerekir.

```
node visuals/src/build-anatomi.mjs
node visuals/src/build-anatomi.mjs --dark
node visuals/src/build-blok.mjs
node visuals/src/build-blok.mjs --dark
node visuals/src/build-lehim.mjs
node visuals/src/build-lehim.mjs --dark
node visuals/src/build-multimetre.mjs
node visuals/src/build-multimetre.mjs --dark
node visuals/src/check-codes.mjs
```

Parça adını veya görevini değiştirmek için sadece `src/parts.mjs` dosyasını düzenle. Sonra figürleri yeniden üret ve denetimi çalıştır.
