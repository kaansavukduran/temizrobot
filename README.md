# Örümcek Temizlik Robotu

Bu depo, evde kendi temizlik robotunu yapman için adım adım bir rehberdir. Rehber elektronik, lehim ve kodlama bilgisi olmayan bir yetişkin için yazıldı. Robotun tüm yazılımı bu depoda hazır gelir. Sen kod yazmazsın. Sen parçaları alırsın, lehimlersin, birleştirirsin ve kodu yüklersin.

[Yapım rehberi](https://kaansavukduran.github.io/temizrobot/) · [40 baskı dosyası](https://kaansavukduran.github.io/temizrobot/baski/) · [Tüm STL seti](baski/paketler/tum.zip) · [Kullanım koşulları](baski/LISANS.txt)

**v2.0.1** · Daha önce indirdiysen [taban, ara kat ve tampon dosyalarını yenile](baski/paketler/tum.zip). Eski dosyalarda alt ve üst yarıları ayıran bir boşluk vardı. [Düzeltmeler ve dilimleme sonuçları](https://kaansavukduran.github.io/temizrobot/baski/rehber.html#surum).

[Filament, reçine ve yazıcısız üretim](https://kaansavukduran.github.io/temizrobot/baski/rehber.html). Fiziksel baskı ve robot testleri tamamlanmış kabul edilmemelidir. Aşağıdaki özellikler tasarım hedefleridir.

## 3B atölyede başla

[Robotu döndür ve parçaları bul](https://kaansavukduran.github.io/temizrobot/#a1). **Ayır** ile içini incele. Bir parçaya dokun veya listeden seç. **Modelde bul** ile kendini sına.

[Gövde montajında](https://kaansavukduran.github.io/temizrobot/#a13) her adımda yeni parçalar eklenir. **Nasıl yapılır?** ile işlemleri ve ölçümleri tek tek izle. **Rehber** ile ilgili tablo ve sorun giderme bölümüne git. 3B görünüm için WebGL 2 gerekir. [Tümünü listele](https://kaansavukduran.github.io/temizrobot/?liste) görünümü yazılı rehbere doğrudan erişim sağlar.

## Robot ne yapar

- Sert zeminde dolaşır ve toz, saç ve küçük kiri toplar.
- Yan fırça ile köşedeki tozu ortaya süpürür.
- Küçük bir fan ile tozu hazneye çeker.
- Arkadaki mikrofiber bez ile zemini siler. Bu bez kuru veya hafif nemli kullanılır.
- Engeli üç mesafe sensörü ile görür ve yavaşlar.
- Çarpınca ön tampon ile durur, geri gider ve döner.
- İki sensörle zemin kaybını algılamaya çalışır. Düşebilir. Merdiven önünü fiziksel bir engelle kapat ve robotu gözetim altında kullan.
- Pil azalınca durur ve uyarır.
- Telefondan Wi-Fi ile başlatılır ve durdurulur. Telefonda pil ve sensör değerleri görünür.
- Üstünde örümcek görünümlü bir kabuk taşır. Ön iki bacak dekoratiftir. Yan fırçayı tabandaki motor döndürür.

## Robot ne yapmaz

- Halıda çalışmaz. Hedef zemin: fayans, parke, laminat.
- Bacakla yürümez. Robot tekerlekle gider. Bacaklar süstür. İsteğe bağlı servo deneyi masada yapılır. Kabukta servo yuvası bulunmaz.
- Şarj istasyonuna kendisi dönmez. Pil azalınca durur. Sen pili şarj edersin.
- Oda haritası çıkarmaz. Rastgele dolaşır ve duvar takip eder. Bazı alanları iki kez, bazı alanları hiç geçmeyebilir.
- Islak paspas yapmaz. Su deposu yoktur.
- Fabrika yapımı bir robot süpürgenin emiş gücüne sahip değildir.
- 9 cm'den alçak mobilyanın altına giremez.

## Temel ölçüler

| Özellik | Değer |
|---|---|
| Gövde çapı | 28 cm |
| Yükseklik | en çok 9 cm |
| Beyin | ESP32 DevKit V1 (Wi-Fi içeren küçük bilgisayar kartı) |
| Pil | 3S 18650 Li-ion (seri bağlı 3 lityum hücre, 9,0–12,6 V) |
| Sürüş | iki tekerlek, her biri ayrı motorlu |

## Doğrulama

- Ders özetleri `site/src/lessons.mjs` içinde. Ayrıntılı işlemler ve kontroller `docs/` içindeki numaralı adımlardan geliyor. Bu kaynakları veya 3B sahne tanımlarını değiştirdiğinde `node site/src/build-index.mjs` çalıştır.
- Kablo yolları veya fizik modeli değiştiğinde, yerel sunucu açıkken `node site/src/bake-wires.cjs http://127.0.0.1:4377/` ile konumları yeniden üret. Betik Playwright Core ve Chromium kullanır. Konum dosyası yoksa atölye kabloları tarayıcıda hesaplar.

- Katalog üretimi her STL’nin tek bir kapalı gövde oluşturduğunu ve tabladaki ölçülerini denetler. Depo kökünde `node site/src/build-print.mjs` çalıştır.
- CuraEngine 5.0.0 ve Cura kaynakları kuruluysa `python3 hardware/src/check-slices.py /usr/share/cura/resources` ile 40 parçayı ayrı ayrı dilimleyebilirsin. Dizin farklıysa kendi Cura kaynak yolunu kullan. Denetim ZIP içeriğini, eksik katmanı, yüksekliği ve tabla sınırlarını kontrol eder. Yazıcıya dosya göndermez.
- [Sürüş benzetiminde](docs/15-ana-yazilim.md) 500 denemede 18 düşme görüldü. Açık kenarları fiziksel olarak kapat. Robotu gözetimsiz çalıştırma.

## Başlamadan önce

1. [docs/00-baslamadan-once.md](docs/00-baslamadan-once.md) dosyasını oku.
2. Aşamaları sırayla izle. Bir aşamanın başarı kontrolü geçmeden sonrakine geçme.
3. Lityum pil ve havya kurallarını (AŞAMA 3) okumadan hiçbir parçaya güç verme.

## Resimli rehber

[Yapım rehberini aç](https://kaansavukduran.github.io/temizrobot/). **Rehbere başla** ile ilk aşamaya gir. **Geri** ve **İleri** ile sayfaları çevir. Ortadaki sayfa numarasına dokunarak istediğin sayfaya geçebilirsin. Tüm metni okumak veya yazdırmak için **Menü → Tümünü listele** seçeneğini kullan.

Ana ekrandaki **Aşamalar** ile doğrudan bir aşamaya geçebilirsin. **Ara** ile parça adı veya kodu bul. **Baskı dosyaları** sayfasında tek bir STL veya 40 parçalık ZIP setini indir.

## Aşamalar

| No | Aşama | Çıktı | Durum |
|---|---|---|---|
| 0 | Başlamadan önce | [İlk adımlar](docs/00-baslamadan-once.md) | Rehber hazır |
| 1 | Robotun anatomisi | [docs/01-robot-anatomisi.md](docs/01-robot-anatomisi.md), patlatılmış figür, blok şema | Rehber hazır |
| 2 | Malzeme ve alet listesi (alışveriş listesi) | `hardware/bom.csv`, [docs/02-malzeme-listesi.md](docs/02-malzeme-listesi.md) | Rehber hazır |
| 3 | Güvenlik ve çalışma alanı | [docs/03-guvenlik.md](docs/03-guvenlik.md) | Rehber hazır |
| 4 | Lehim dersi (pratik) | [docs/04-lehim-dersi.md](docs/04-lehim-dersi.md) | Rehber hazır |
| 5 | Multimetre ve ilk program | [docs/05-multimetre-ve-ilk-program.md](docs/05-multimetre-ve-ilk-program.md), `firmware/tests/blink` | Rehber hazır |
| 6 | Güç sistemi | [docs/06-guc-sistemi.md](docs/06-guc-sistemi.md), `hardware/wiring.md` | Rehber hazır |
| 7 | Tekerlek motorları | [docs/07-motorlar.md](docs/07-motorlar.md), `firmware/tests/motors` | Rehber hazır |
| 8 | Enkoder ve düz gitme | [docs/08-enkoder.md](docs/08-enkoder.md), `firmware/tests/encoders` | Rehber hazır |
| 9 | Mesafe sensörleri | [docs/09-mesafe-sensorleri.md](docs/09-mesafe-sensorleri.md), `firmware/tests/tof` | Rehber hazır |
| 10 | Uçurum sensörü ve tampon | [docs/10-ucurum-ve-tampon.md](docs/10-ucurum-ve-tampon.md), `firmware/tests/safety` | Rehber hazır |
| 11 | Pil ölçümü | [docs/11-pil-olcumu.md](docs/11-pil-olcumu.md), `firmware/tests/battery` | Rehber hazır |
| 12 | Fan ve yan fırça | [docs/12-fan-ve-firca.md](docs/12-fan-ve-firca.md), `firmware/tests/cleaning` | Rehber hazır |
| 13 | Gövde tasarımı ve üretimi | [docs/13-govde.md](docs/13-govde.md), `hardware/cad/`, `hardware/stl/`, `hardware/templates/` | Rehber hazır |
| 14 | Ana devre kartı ve montaj | [docs/14-ana-kart-ve-montaj.md](docs/14-ana-kart-ve-montaj.md), `hardware/wiring.md`, `firmware/tests/montaj/` | Rehber hazır |
| 15 | Ana yazılım (davranış) | [docs/15-ana-yazilim.md](docs/15-ana-yazilim.md), `firmware/robot`, `firmware/robot/sim` | Rehber hazır |
| 16 | Telefon kontrol sayfası | [docs/16-telefon-sayfasi.md](docs/16-telefon-sayfasi.md), `firmware/robot/lib/webui`, `firmware/tests/webui` | Rehber hazır |
| 17 | Örümcek kabuğu ve bacaklar | [docs/17-orumcek-kabugu.md](docs/17-orumcek-kabugu.md) | Rehber hazır |
| 18 | Kalibrasyon, test parkuru, sorun giderme | [docs/18-test-ve-sorun-giderme.md](docs/18-test-ve-sorun-giderme.md) | Rehber hazır |
| 19 | Bakım ve yayın | [docs/19-bakim.md](docs/19-bakim.md), GitHub Pages sitesi | Rehber hazır |

## Depo yapısı

```
README.md            bu dosya
CLAUDE.md            Claude Code çalışma kuralları, pin haritası
PLAN.md              tam iş planı ve sabit kararlar
docs/                rehber (Türkçe, adım adım)
visuals/             etkileşimli 3B modeller (Three.js) ve AŞAMA 1–5 izometrik figürleri
hardware/            malzeme listesi, kablo tablosu, 3B modeller, kesim şablonları
firmware/robot/      robotun ana yazılımı
firmware/tests/      her modül için ayrı test programı
site/                GitHub Pages sitesi
```

## Bu rehberdeki işaretler

- `ÖNERİ`: rehberi yazanın önerisi. Zorunlu değil.
- `DOĞRULANMADI`: bu bilgi kontrol edilmedi. Kendi parçanda ölç veya etiketini oku.
- "Satın alırken kontrol et": fiyat, stok ve mağaza bilgisi bu rehberde yoktur. Sen satıcıda kontrol et.
