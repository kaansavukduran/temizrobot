# visuals · Figürler

Bu klasör rehberin etkileşimli figürlerini tutar. Bütün 3B figürler `exploded-3d-q` skill'i ile üretilir (kullanıcı isteği 2026-12-10; kurallar: `PLAN.md` "3B STANDARDI"). AŞAMA 1–5'in düz izometrik SVG figürleri (`anatomy` skill) yerinde kalır.

## 3B figürler (exploded-3d-q)

Sayfa iki bölümdür. Üstte 3B model durur: okuyucu modeli döndürür, yakınlaştırır ve parçalara ayırır. Altta öğrenme paneli durur. Solda parça listesi vardır; her satırda yapım yolu yazar (kendin yap, hazırı uyarla, hazır al). Sağda üç sekme vardır:

- **Parça:** ne işe yarar, yapılabilir mi, nasıl yapılır veya uyarlanır (malzeme, araç, adım, doğru oldu mu testi), nereden temin edilir (piyasadaki adı, alırken bak, arama terimleri, satıcı türü), nasıl bağlanır, güvenlik.
- **Malzeme listesi:** bütün parçalar ve bütün iş için araçlar.
- **Montaj sırası:** numaralı adımlar. Sıra rehberdeki adım sırasıyla aynıdır. Bir adım seçilince modelde sadece o adıma kadar takılan parçalar kalır.

Kısayollar: E ayır, C renk kodu, L etiketler, I sadece seçili, R sıfırla, M hareket (varsa), ← → önceki ve sonraki parça, Esc seçimi kaldır.

| Dosya | İçerik |
|---|---|
| `01-robot-3b.html` | Şekil 1 · Bütün robot. Katlar ayrılır. Hareket: tekerlekler, fırça ve fan döner. |
| `04-lehim-noktasi-3b.html` | Şekil 4.1 · Lehim noktası: havya, lehim teli, ped ve pin. |
| `04-lehim-kalite-3b.html` | Şekil 4.2 · İyi ve kötü lehim: beş lehim türü. |
| `04-kablo-ekleme-3b.html` | Şekil 4.3 · Kablo ekleme ve daralan makaron. |
| `05-multimetre-3b.html` | Şekil 5.1 · Multimetre ve ESP32 ölçüm sahnesi. |
| `06-guc-sistemi-3b.html` | Şekil 6.1 · Güç kartı: pil yuvası, BMS, XT60, sigorta, anahtar, şarj soketi, buck. Montaj 6.1–6.5. |
| `07-motorlar-3b.html` | Şekil 7.1 · Kontrol kartı: ESP32, TB6612, iki N20 motor, test standı. Montaj 7.1–7.5. |
| `08-enkoder-3b.html` | Şekil 8.1 · Enkoder kabloları ve 10 kΩ çekme dirençleri. Montaj 8.1–8.5. |
| `09-mesafe-sensorleri-3b.html` | Şekil 9.1 · Üç VL53L0X ve karton tutucu. Montaj 9.1–9.5. |
| `10-ucurum-ve-tampon-3b.html` | Şekil 10.1 · İki TCRT5000, iki mikro switch, karton bloklar. Montaj 10.1–10.5. |
| `11-pil-olcumu-3b.html` | Şekil 11.1 · 100 kΩ / 33 kΩ bölücü ve 100 nF. Montaj 11.1–11.5. |
| `12-fan-ve-firca-3b.html` | Şekil 12.1 · İki MOSFET kanalı, radyal fan, fırça motoru ve yan fırça. Montaj 12.1–12.5. |
| `../.claude/skills/exploded-3d-q/` | Skill: motor (`assets/starter.html`), fizik denetimi (`scripts/audit.js`), test aracı (`scripts/check.mjs`), yapım kuralları (`references/making.md`). |
| `3b/q.js` | Köprü: kurucu modülleri exploded-3d-q motoruna `PARTS` olarak verir. mm ve z yukarı → cm ve y yukarı. |
| `3b/make.js` | Yapım ve temin verisi (`make`) ve kütle tablosu. Parça kodu başına tek kaynak. |
| `3b/kit.js` | Model yardımcıları (kutu, silindir, kablo, etiket). |
| `3b/robot.js`, `3b/multimetre.js`, `3b/lehim.js`, `3b/guc.js`, `3b/temizlik.js` | Kurucu modüller. Ölçüler mm. |
| `3b/kontrol.js` | Kontrol kartı tezgâhı (AŞAMA 7–11). `benchFor(n)` n. aşamanın modelini verir. Önceki aşamaların parçaları hazır görünür. |
| `3b/guc-data.mjs` | Güç kartı ölçüleri, kablo yolları, lehim noktaları ve adım metinleri. |
| `3b/parts.js` | `src/parts.mjs` kopyası. Elle düzenleme. |
| `3b/rope.js` | Fizik kablosu (Verlet ip modeli): sabit boy, yerçekimi, bükülme sınırı, sürtünme. |
| `src/build-q.mjs` | Sayfa üretici (sayfa listesi, izinli çakışmalar ve nedenleri). |

Üretme: `node visuals/src/build-3b.mjs`.

Denetim (her sayfa için):

```bash
mkdir -p /tmp/e3 && cd /tmp/e3 && npm i three three-mesh-bvh playwright-core
ln -sfn <depo>/visuals/3b /tmp/e3/3b
node <depo>/.claude/skills/exploded-3d-q/scripts/check.mjs <depo>/visuals/07-motorlar-3b.html /tmp/e3/shots-07
```

Sonuç: fizik hatası 0, içerik hatası 0, konsol hatası 0. Araç 7 ekran görüntüsü alır; hepsine bak. Bilerek iç içe olan çiftler (sokete giren pin, lehim içindeki kablo ucu) `src/build-q.mjs` içinde nedeniyle yazılır (`allowOverlap`). Sayfalar ES modül kullanır. Yerelde denemek için `visuals/` içinde bir HTTP sunucusu aç: `python3 -m http.server`.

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
