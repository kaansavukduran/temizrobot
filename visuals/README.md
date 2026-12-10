# visuals · Figürler

Bu klasör rehberin etkileşimli figürlerini tutar. AŞAMA 6'dan başlayarak bütün figürler `exploded-3d` skill tarzında parçalanabilir 3B modeldir (kullanıcı isteği 2026-12-10). AŞAMA 1–5'in izometrik SVG figürleri (`anatomy` skill) yerinde kalır.

## 3B figürler

3B figürler Three.js (MIT lisanslı 3B çizim kütüphanesi, `3b/vendor/three/`) ile çalışır. Okuyucu modeli fareyle döndürür, yakınlaştırır ve parçalara ayırır. Bir parçaya tıklayınca kodu, adı ve görevi görünür. "Sadece bunu göster" düğmesi parçayı tek başına gösterir. "Çalıştır" düğmesi hareketli parçaları oynatır. Bir parça seçilince diğerleri solar (%28). Bilgi kartı parçanın görevini, neye benzediğini ve yoksa ne olacağını yazar. Parçalar sökme sırasıyla (kademeli) ayrılır. Koyu tema için adrese `?tema=koyu` ekle.

Kısayollar: E parçala / birleştir, C renk kodu (her parça tek renk; aynı grup aynı renk ailesi), L etiketler, I sadece seçili, R sıfırla, Esc seçimi kaldır, Boşluk adımları oynat. Etiketler üst üste binmez; çakışan etiket gizlenir.

| Dosya | İçerik |
|---|---|
| `01-robot-3b.html` | Şekil 1 · 3B robot. Katlar ayrılır. Çalıştırınca tekerlekler, fırça ve fan döner; robot zeminde dolaşır. |
| `04-lehim-noktasi-3b.html` | Şekil 4.1 · 3B lehim noktası. 8 adım: havya, lehim teli, ped ve pin. Lehim teli fizik kablosudur. |
| `04-lehim-kalite-3b.html` | Şekil 4.2 · 3B iyi ve kötü lehim. Beş lehim türü; düğme veya fare ile nedeni ve düzeltmesi görünür. |
| `04-kablo-ekleme-3b.html` | Şekil 4.3 · 3B kablo ekleme. 8 adım: soy, makaronu geçir, lehimle, makaronu kaydır ve daralt. Kablolar fizik kablosudur. |
| `05-multimetre-3b.html` | Şekil 5.1 · 3B multimetre sahnesi. Mod düğmeleri kadranı çevirir, probları pine taşır, ekran değerini gösterir. |
| `06-guc-sistemi-3b.html` | Şekil 6.1 · 3B güç kartı. 5 adım (6.1–6.5): pil yuvası, BMS, XT60, sigorta, anahtar, şarj soketi, buck. 16 fizik kablosu, numaralı lehim noktaları. |
| `07-motorlar-3b.html` | Şekil 7.1 · 3B kontrol kartı: ESP32, TB6612, iki N20 motor, test standı. 5 adım; 7.5 tekerlek test sırasını oynatır. "Kartı saydam yap" alt yüz kablolarını gösterir. |
| `08-enkoder-3b.html` | Şekil 8.1 · 3B: AŞAMA 7 kartına enkoder kabloları ve 10 kΩ çekme dirençleri. 8.4–8.5 tekerlekleri döndürür, darbe sayar. |
| `09-mesafe-sensorleri-3b.html` | Şekil 9.1 · 3B: üç VL53L0X, karton tutucu, 15 delik ve alt yüz köprüleri. 9.4 adres verme sırası, 9.5 ölçüm konisi ve engel kartonu. |
| `10-ucurum-ve-tampon-3b.html` | Şekil 10.1 · 3B: iki TCRT5000, iki mikro switch, karton bloklar, 10 delik. 10.4 eşik ayarı, 10.5 siyah kâğıt ve kalem testi. |
| `11-pil-olcumu-3b.html` | Şekil 11.1 · 3B: 100 kΩ / 33 kΩ bölücü ve 100 nF. 11.4 kalibrasyon, 11.5 DUSUK ve KESME durumları. |
| `3b/viewer.js` | Ortak görüntüleyici: döndürme, parçalama, seçim, liste, bakış açıları, tema. |
| `3b/kit.js` | Model yardımcıları (kutu, silindir, kablo, etiket). |
| `3b/robot.js`, `3b/multimetre.js`, `3b/lehim.js`, `3b/guc.js` | Modeller. Ölçüler mm. |
| `3b/kontrol.js` | Kontrol kartı tezgâhı (AŞAMA 7–12). Aşama aşama büyür: `benchFor(n)` n. aşamanın sayfasını verir. Önceki aşamaların parçaları hazır görünür. |
| `3b/guc-data.mjs` | Güç kartı ölçüleri, kablo yolları, lehim noktaları ve adım metinleri. |
| `3b/parts.js` | `src/parts.mjs` kopyası. Elle düzenleme. |
| `3b/rope.js` | Fizik kablosu (Verlet ip modeli): sabit boy, yerçekimi, bükülme sınırı (komşu parçalar arası en çok 22°), sürtünme. Kablo cisimlerin ve diğer kabloların içinden geçmez. |
| `3b/audit.js` | İç içe geçme denetimi: bir parçanın yüzey noktası başka bir parçanın kapalı hacmine girerse raporlar. |
| `src/audit-3b.cjs` | Denetim aracı. Her 3B sayfayı tarayıcıda açar, her pozda çakışmaları ve kablo bükülmesini ölçer. |

Üretme: `node visuals/src/build-3b.mjs`.

Denetim: `node visuals/src/audit-3b.cjs` (veya tek sayfa: `node visuals/src/audit-3b.cjs 01-robot-3b.html`). Sonuç "GEÇTİ" olmalı: hiçbir parça başka bir parçanın içine girmez, hiçbir kablo 35°'den keskin kırılmaz ve %3'ten çok uzamaz. Bilerek iç içe olan çiftler (pin header içindeki pin, soket içindeki fiş) sayfadaki `window.__audit.allow` listesinde durur. Sayfalar ES modül kullanır. Yerelde denemek için bir HTTP sunucusu aç: `python3 -m http.server` (`visuals/` içinde). Dosyaya çift tıklayınca tarayıcı modülleri yüklemez.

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
| `png/06-guc-sistemi.png` | Şekil 6.1 · 3B güç kartının durağan görüntüsü. |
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
