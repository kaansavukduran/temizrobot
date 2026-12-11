# Örümcek Temizlik Robotu · Claude Code İçin Aşamalı Plan

Bu dosya Claude Code için bir iş planıdır. Claude Code bu plana göre bir GitHub deposu kurar. Depo, sıfır bilgili bir kişiye robotu adım adım yaptırır.

Kullanım:

1. Yeni bir boş GitHub deposu aç. Örnek ad: `orumcek-temizlik-robotu`.
2. Bu dosyayı depoya `PLAN.md` adıyla koy.
3. Claude Code'u depoda aç.
4. Önce "BÖLÜM A · Ana prompt" metnini gönder.
5. Sonra "BÖLÜM C" içindeki aşamaları sırayla gönder. Bir aşama bitmeden sonrakini gönderme.
6. Her aşamada "Kabul ölçütü" maddelerini kontrol et.

---

## 3B STANDARDI (kullanıcı isteği 2026-12-10)

Bu bölüm bütün aşamalar için geçerlidir. Başka bir maddeyle çelişirse bu bölüm geçerlidir.

Kurallar:

1. Her 3B model, her döndürülebilir görsel ve her "parçaları göster" işi `exploded-3d-q` skill'i ile yapılır. Skill depodadır: `.claude/skills/exploded-3d-q/`.
2. Her parçada `make` alanı olur: yol (kendin yap / hazırı uyarla / hazır al), malzeme, araç, adımlar, "doğru oldu mu" testi, piyasadaki adı, satıcı türü, nasıl bağlanır ve güvenlik. Kaynak: `visuals/3b/make.js`. Kurallar: `.claude/skills/exploded-3d-q/references/making.md`.
3. Sayfada üç sekme olur: Parça, Malzeme listesi, Montaj sırası. Parçaya tıklanınca parçanın yanında kısa bilgi balonu açılır (kullanıcı isteği 2026-12-11, `visuals/3b/balon.js`).
4. Montaj sırası sekmesi rehberdeki montaj adımlarıyla aynı sıradadır (adım N.1, N.2 …). Kurucudaki `step` değeri bu sırayı verir.
5. Mağaza adı, fiyat ve bağlantı uydurulmaz. Satıcı türü yazılır. Model kodu "Örnek:" ile verilir.
6. `anatomy` skill'i sadece düz, sabit açılı SVG figür için kalır. 3B istenen yerde `anatomy` kullanılmaz.
7. Sayfa üretimi: `node visuals/src/build-3b.mjs` (içinde `visuals/src/build-q.mjs`). Kurucu modüller `visuals/3b/*.js` içindedir. Köprü: `visuals/3b/q.js`.
8. Fizik kuralları skill'in güncel sürümündedir (2026-12-10 18:39). Havada duran parça `floating: true` ile susturulmaz. Parça gerçek bir yere dayanır: elde tutulan alet çalışma anında işe değer, test nesnesi altlıkta durur.
9. Bilerek iç içe olan çift (delikten geçen pin, lehim içindeki kablo ucu) sadece `allowOverlap` ile ve nedeni yazılarak izinlidir. Liste: `visuals/src/build-q.mjs`.
10. Köprü ölçeği geometriye gömer (mm → cm). Böylece denetim payları (temas 0,12 cm, çakışma 0,05 cm) gerçek cm ile ölçülür.

Kabul ölçütleri (her 3B sayfa için):

- Denetim: `node .claude/skills/exploded-3d-q/scripts/check.mjs <sayfa.html> <klasör>` çalışır.
- Fizik denetimi (audit) hatası 0.
- İçerik denetimi (content) hatası 0.
- Konsol hatası 0.
- 7 ekran görüntüsü denetlendi: monte, ayrılmış, renk kodu, seçili parça kartı, malzeme listesi, montaj adımı, telefon. Kartta boş bölüm yok. Telefonda yatay taşma yok.
- Denetim çalıştırılamazsa (tarayıcı yok, paket kurulmadı) bu açıkça yazılır. "Fiziğe uygun" denmez.

Test ortamı:

```bash
mkdir -p /tmp/e3 && cd /tmp/e3 && npm i three three-mesh-bvh playwright-core
ln -sfn <depo>/visuals/3b /tmp/e3/3b   # sayfa ./3b/ modüllerini buradan yükler
node <depo>/.claude/skills/exploded-3d-q/scripts/check.mjs <depo>/visuals/<sayfa>.html /tmp/e3/shots-<ad>
```

Revize edilen işler: AŞAMA 1, 4, 5, 6–12 bölümlerindeki "revize edildi" satırlarına bak.

---

## BÖLÜM A · Ana prompt (ilk mesaj)

Aşağıdaki metni olduğu gibi Claude Code'a gönder:

```text
Bu depoda bir rehber ve yazılım projesi kuracaksın: "Örümcek Temizlik Robotu".
Hedef okuyucu: elektronik, lehim ve kodlama bilgisi sıfır olan bir yetişkin.
PLAN.md dosyasını oku. BÖLÜM B'deki sabit kararları değiştirme. Bir kararı değiştirmen gerekirse önce bana sor ve nedenini yaz.

Kurallar:
1. Rehber dili Türkçe. ASD-STE100 tarzı yaz: kısa cümle, bir cümlede bir talimat, edilgen yok, deyim yok, emoji yok.
2. Her teknik terimi ilk kullanımda tanımla.
3. Her adım şu yapıda olsun: GEREKENLER > numaralı adımlar > BAŞARI KONTROLÜ > OLMAZSA > NEDEN.
4. Her lehim ve bağlantı adımına bir görsel ekle. Görselleri "exploded-3d-q" skill'i ile, parçalanabilir etkileşimli 3B model olarak üret. Her parçada yapım ve temin bilgisi olsun. Kurallar: "3B STANDARDI" bölümü (kullanıcı isteği 2026-12-10). AŞAMA 1–5'in düz izometrik SVG figürleri anatomy skill'i ile yerinde kalır. Görsel yoksa adımı bitmiş sayma.
5. Güvenlik uyarılarını (lityum pil, havya, kısa devre) ilgili adımın başına koy, sonuna değil.
6. Fiyat, mağaza linki ve stok bilgisi uydurma. Bilmiyorsan "satın alırken kontrol et" yaz.
7. Kodu PlatformIO + Arduino framework ile yaz. Hedef kart: ESP32 DevKit V1.
8. Her donanım modülü için ayrı bir test programı yaz. Ana yazılımı en son birleştir.
9. Her aşamanın sonunda: değişen dosyaları listele, kabul ölçütlerini kontrol et, commit at.
10. Kendi önerini "ÖNERİ" diye işaretle. Doğrulamadığın bilgiyi "DOĞRULANMADI" diye işaretle.

Şimdi sadece AŞAMA 0'ı yap.
```

---

## BÖLÜM B · Sabit tasarım kararları

Claude Code bu kararları değiştirmemeli. Bu kararlar parçaların, pinlerin ve kodun birbiriyle uyumlu kalmasını sağlar.

### B1. Robot tipi

- Gövde: yuvarlak, tekerlekli (diferansiyel sürüş: iki tekerlek ayrı motorla döner, robot hız farkıyla döner).
- Çap: 28 cm. Yükseklik: en çok 9 cm. Robot mobilya altına girer.
- Görünüm: üstte örümcek kabuğu. 8 bacak gövde çapı içinde kalır. Bacaklar mobilyaya takılmaz.
- Ön iki bacak "yan fırça kolu" olur. Yan fırça tozu ortaya süpürür.
- Temizlik: yan fırça + küçük emiş fanı + arka mikrofiber paspas.
- Zemin: fayans, parke, laminat. Halı hedef değil. Rehber bunu açıkça yazmalı.
- Bacaklı yürüyen örümcek: ana robot değil. Sadece isteğe bağlı aşamada, servo ile sallanan süs bacak olarak var.

### B2. Parça listesi (BOM: malzeme listesi)

| Kod | Parça | Adet | Not |
|---|---|---|---|
| P01 | ESP32 DevKit V1 (38 pin) | 1 | Robotun beyni |
| P02 | TB6612FNG motor sürücü kartı | 1 | İki tekerlek motoru |
| P03 | N20 redüktörlü motor, 12 V, ~200 rpm, enkoderli | 2 | Tekerlek motoru |
| P04 | N20 uyumlu tekerlek, ~43 mm | 2 | |
| P05 | Sarhoş teker (ball caster), küçük | 1 | Ön destek |
| P06 | VL53L0X mesafe sensörü (ToF: ışık uçuş süresi) | 3 | Ön, sol-ön, sağ-ön |
| P07 | TCRT5000 IR sensör modülü | 2 | Uçurum (merdiven) algılama |
| P08 | Mikro switch, kollu | 2 | Ön tampon |
| P09 | 3S 18650 pil yuvası | 1 | Hücreye lehim YOK |
| P10 | 18650 Li-ion hücre, aynı model ve şarj seviyesi | 3 | Markalı hücre al |
| P11 | 3S BMS (pil koruma kartı), en az 10 A | 1 | |
| P12 | 12,6 V Li-ion şarj adaptörü, 1–2 A | 1 | Sadece 3S için |
| P13 | MP1584 veya LM2596 voltaj düşürücü (buck) | 1 | 5,0 V'a ayarlanır |
| P14 | Bıçak sigorta yuvası + 5 A sigorta | 1 | |
| P15 | Açma-kapama anahtarı, en az 5 A | 1 | |
| P16 | XT60 konnektör çifti | 1 | Pil bağlantısı |
| P17 | 12 V radyal (blower) fan, ~97×33 mm | 1 | Emiş |
| P18 | N20 motor, 12 V, düşük devir (~60 rpm) | 1 | Yan fırça |
| P19 | Yan fırça (robot süpürge yedek parçası) | 1 | |
| P20 | IRLZ44N MOSFET (lojik seviye transistör) | 2 | Fan ve fırça anahtarı |
| P21 | 1N5819 Schottky diyot | 2 | MOSFET koruması |
| P22 | Direnç seti: 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ | 1 | |
| P23 | 100 nF seramik kondansatör | 6 | Motor gürültü filtresi |
| P24 | 470 µF 25 V elektrolitik kondansatör | 2 | Güç hattı |
| P25 | Delikli pertinaks (perfboard), 7×9 cm | 2 | Ana devre kartı |
| P26 | Dişi pin header (ESP32 için soket) | 2 sıra | ESP32 sökülebilir kalır |
| P27 | Erkek pin header, JST-XH konnektör seti | 1 | |
| P28 | Silikon kablo: 18 AWG (güç), 24–26 AWG (sinyal) | 1 | Kırmızı/siyah + renkli |
| P29 | Daralan makaron seti | 1 | |
| P30 | M3 vida, somun, aralık parçası seti | 1 | |
| P31 | Cırt bant + mikrofiber bez | 1 | Paspas |
| P32 | Toz haznesi filtresi (HEPA parçası veya ince sünger) | 1 | |
| P33 | DC panel soketi 5,5×2,1 mm (dişi), en az 3 A | 1 | Şarj girişi |
| İsteğe bağlı | PCA9685 servo kartı + SG90 servo ×2–6 + ayrı 5 V 3 A buck | 1 | Hareketli süs bacak |

### B3. Alet listesi

- Sıcaklık ayarlı havya (en az 60 W) ve ince uç.
- Lehim teli: 0,8 mm, reçine özlü.
- Flux (lehim pastası değil, sıvı veya jel flux).
- Pirinç uç temizleme süngeri, havya standı.
- Üçüncü el (tutucu) veya küçük mengene.
- Multimetre (ölçü aleti). Süreklilik ve DC voltaj modu şart.
- Kablo soyucu, yan keski, cımbız.
- Sıcak hava tabancası veya çakmak yerine ısı tabancası (makaron için).
- Koruyucu gözlük. Havalandırma veya duman fanı.
- 3B yazıcı. Yoksa: 3B baskı hizmeti veya 5 mm dekota (PVC köpük levha) + maket bıçağı.

### B4. Güç mimarisi

```
3S pil (9,0–12,6 V) → BMS → XT60 → Sigorta 5 A → Anahtar → Ana güç hattı (VBAT)
Şarj: P12 adaptör → DC soket (P33) → Sigorta 5 A ile Anahtar arasındaki hat. Şarjda anahtar kapalı.
VBAT → TB6612 VM (tekerlek motorları)
VBAT → Fan MOSFET → Fan
VBAT → Fırça MOSFET → Yan fırça motoru
VBAT → Buck (5,0 V) → ESP32 5V/VIN pini, sensörler
ESP32 3V3 → TB6612 VCC, VL53L0X VIN, enkoderler
VBAT → 100 kΩ / 33 kΩ bölücü → GPIO32 (pil ölçümü)
```

Kural: buck çıkışını ESP32'ye bağlamadan önce multimetre ile 5,0 V'a ayarla.

### B5. Pin haritası (ESP32)

| GPIO | Görev | Yön | Not |
|---|---|---|---|
| 25 | TB6612 AIN1 (sol motor) | Çıkış | |
| 26 | TB6612 AIN2 | Çıkış | |
| 27 | TB6612 PWMA | PWM | |
| 14 | TB6612 BIN1 (sağ motor) | Çıkış | |
| 13 | TB6612 BIN2 | Çıkış | |
| 23 | TB6612 PWMB | PWM | |
| — | TB6612 STBY | — | 3V3'e sabit bağlı |
| 34 | Sol enkoder A | Giriş | Sadece giriş pini |
| 36 | Sağ enkoder A | Giriş | Sadece giriş pini |
| 35 | Sol uçurum sensörü (TCRT5000 DO) | Giriş | |
| 39 | Sağ uçurum sensörü | Giriş | |
| 32 | Pil voltajı (ADC1) | Analog | 100k/33k bölücü |
| 21 | I2C SDA | — | VL53L0X ×3 (+ PCA9685) |
| 22 | I2C SCL | — | |
| 16 | VL53L0X ön XSHUT | Çıkış | Adres atama |
| 17 | VL53L0X sol XSHUT | Çıkış | |
| 4 | VL53L0X sağ XSHUT | Çıkış | |
| 18 | Sol tampon switch | Giriş | INPUT_PULLUP, GND'ye kapanır |
| 19 | Sağ tampon switch | Giriş | INPUT_PULLUP |
| 33 | Fan MOSFET kapısı | PWM | 100 Ω seri, 10 kΩ GND'ye |
| 5 | Fırça MOSFET kapısı | PWM | 100 Ω seri, 10 kΩ GND'ye |
| 0 | BOOT düğmesi = Başlat/Durdur | Giriş | Kart üstündeki düğme |
| 2 | Kart LED'i = durum | Çıkış | |

### B6. Yazılım mimarisi

- Araç: PlatformIO, Arduino framework, ESP32.
- Klasör: `firmware/robot` (ana program) ve `firmware/tests/<modül>` (test programları).
- Modüller: `motors`, `encoders`, `tof`, `cliff`, `bumper`, `battery`, `cleaning` (fan + fırça), `behavior` (durum makinesi), `webui`, `config.h` (tüm pin ve eşikler).
- Durum makinesi: `IDLE` → `CLEAN_RANDOM` ↔ `WALL_FOLLOW` → `ESCAPE` → `CLIFF_BACKOFF` → `LOW_BATTERY` → `STOP`.
- Güvenlik önceliği: uçurum > tampon > düşük pil > engel > temizlik.
- Wi-Fi: robot kendi erişim noktasını açar. Telefondan basit kontrol sayfası: başlat, durdur, fan gücü, pil, sensör değerleri.

### B7. Depo yapısı

```
README.md
CLAUDE.md                 (Claude Code kuralları)
PLAN.md
docs/                     (rehber, Türkçe, adım adım)
  00-baslamadan-once.md
  01-robot-anatomisi.md
  ...
visuals/                  (3B: exploded-3d-q sayfaları NN-ad-3b.html; düz SVG: anatomy figürleri)
hardware/
  bom.csv
  wiring.md               (kablo tablosu)
  cad/                    (OpenSCAD parametrik modeller)
  stl/                    (dışa aktarılmış baskı dosyaları)
  templates/              (dekota için 1:1 kesim şablonu, PDF/SVG)
firmware/
  robot/
  tests/
site/                     (GitHub Pages: rehber + 3B STL görüntüleyici)
```

---

## BÖLÜM C · Aşamalar (sırayla gönder)

Her aşamayı ayrı mesaj olarak gönder. Mesaj şablonu:

```text
AŞAMA N'i yap. PLAN.md içindeki AŞAMA N tanımına uy. Bitince kabul ölçütlerini tek tek kontrol et ve commit at.
```

### AŞAMA 0 · Depo kurulumu

- Yap: B7 klasör yapısını kur. `CLAUDE.md` dosyasına Bölüm A kurallarını ve Bölüm B kararlarını özet olarak yaz. `README.md` içine proje amacı, sınırları (halı yok, bacaklı yürüme yok) ve aşama listesini koy.
- Kabul ölçütü: klasörler var. `CLAUDE.md` pin haritasını içeriyor. README okununca robotun ne yapıp ne yapmadığı anlaşılıyor.

### AŞAMA 1 · Robotun anatomisi

- Yap: `docs/01-robot-anatomisi.md`. Robotun her parçasını ve görevini anlat.
- Görsel: anatomy skill ile patlatılmış (parçaları ayrık) izometrik figür. Kullanıcı bir parçanın üstüne gelince adı ve görevi görünsün.
- İkinci görsel: blok şema. Güç akışı ve sinyal akışı ayrı renkte.
- 3B görsel: exploded-3d-q ile bütün robot (`visuals/01-robot-3b.html`). Kabul ölçütleri: 3B STANDARDI. (revize edildi: 32884c0; ortak altyapı: bed7d65)
- Kabul ölçütü: P01–P33 kodları figürde ve metinde aynı.

### AŞAMA 2 · Malzeme ve alet listesi

- Yap: `hardware/bom.csv` (kod, ad, adet, görev, arama anahtar kelimesi, alternatif). `docs/02-malzeme-listesi.md`.
- Her parça için "doğru parçayı nasıl tanırım" satırı yaz. Örnek: "N20 motor: 12 V yazmalı, arkasında küçük enkoder kartı olmalı."
- Türkiye'de elektronik satan genel mağaza türlerini yaz. Link ve fiyat uydurma.
- Kabul ölçütü: BOM ile B2 tablosu birebir aynı.

### AŞAMA 3 · Güvenlik ve çalışma alanı

- Yap: `docs/03-guvenlik.md`.
- Konular: havya sıcaklığı ve yanık, lehim dumanı ve havalandırma, kurşunlu lehim sonrası el yıkama, gözlük.
- Lityum pil kuralları: hücreye lehim yapma, kısa devre yapma, ezilmiş veya şişmiş hücreyi kullanma, şarjı gözetimsiz bırakma, yanmaz zeminde şarj et.
- Kabul ölçütü: her kural tek cümle. Pil bölümü ayrı ve en üstte.

### AŞAMA 4 · Lehim dersi (pratik)

- Yap: `docs/04-lehim-dersi.md`. Gerçek parçaya geçmeden önce pratik.
- Adımlar: havyayı 330–350 °C'ye ayarla, ucu kalayla, pertinaksa 10 pin header lehimle, iki kabloyu uç uca ekle ve makaronla kapat.
- İyi lehim ve kötü lehim (soğuk lehim, köprü, fazla lehim) karşılaştırması.
- Görsel: anatomy skill ile "havya ucu – pad – pin – lehim teli" yakın plan izometrik figür; doğru açı ve sıra animasyonlu.
- 3B görsel: exploded-3d-q ile lehim noktası, iyi ve kötü lehim, kablo ekleme (`visuals/04-*-3b.html`). Kabul ölçütleri: 3B STANDARDI. (revize edildi: 067f1bf; ortak altyapı: bed7d65)
- Kabul ölçütü: okuyucu 10 temiz header lehimini kontrol listesiyle doğrulayabiliyor.

### AŞAMA 5 · Multimetre ve ilk program

- Yap: `docs/05-multimetre-ve-ilk-program.md`, `firmware/tests/blink`.
- Multimetre: DC voltaj ölçme, süreklilik testi (bip), kutup (artı/eksi) kontrolü.
- Bilgisayar: VS Code + PlatformIO kurulumu, USB sürücüsü (CP2102 veya CH340), ESP32'ye LED yakma programı yükleme.
- 3B görsel: exploded-3d-q ile multimetre ve ESP32 ölçümü (`visuals/05-multimetre-3b.html`). Kabul ölçütleri: 3B STANDARDI. (revize edildi: 0604fee; ortak altyapı: bed7d65)
- Kabul ölçütü: GPIO2 LED'i yanıp sönüyor. Seri ekranda "ESP32 hazir" yazısı görünüyor.

### AŞAMA 6 · Güç sistemi

- Yap: `docs/06-guc-sistemi.md`, `hardware/wiring.md` güç bölümü.
- Sıra:
  1. Pil yuvasını BMS'ye bağla (BMS etiketindeki B-, B1, B2, B+ sırası).
  2. BMS P+/P- çıkışına XT60 lehimle. Kırmızı = artı.
  3. Sigorta ve anahtarı seri bağla.
  4. Buck kartını bağla. ESP32 bağlamadan çıkışı 5,0 V'a ayarla.
  5. Pilleri tak. Multimetreyle VBAT ve 5 V'u ölç.
- Görsel: exploded-3d-q ile kablo yolu 3B modeli (`visuals/06-guc-sistemi-3b.html`); her lehim noktası numaralı. Kabul ölçütleri: 3B STANDARDI. (revize edildi: d88ae9c; ortak altyapı: bed7d65)
- Kabul ölçütü: VBAT 9,0–12,6 V arası. Buck çıkışı 4,9–5,1 V. Anahtar kapalıyken çıkış 0 V.

### AŞAMA 7 · Tekerlek motorları

- Yap: `docs/07-motorlar.md`, `firmware/tests/motors`.
- Lehim: her motor ucuna kablo; iki uç arasına 100 nF kondansatör. TB6612 kartına header.
- Masa üstü test: robot tekerlekleri havada. İleri, geri, sol, sağ, dur.
- Kod: PWM tavanı ayarlanabilir. Yön yanlışsa koddan ters çevirme seçeneği.
- Görsel: exploded-3d-q ile kontrol kartı ve motorlar (`visuals/07-motorlar-3b.html`). Montaj sırası sekmesi 7.1–7.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: a04fd0b; ortak altyapı: bed7d65)
- Kabul ölçütü: her iki motor iki yönde dönüyor. "İleri" komutunda iki tekerlek de ileri dönüyor.

### AŞAMA 8 · Enkoder ve düz gitme

- Yap: `docs/08-enkoder.md`, `firmware/tests/encoders`.
- Enkoder darbelerini say. Tekerlek tur başı darbe sayısını kalibre et.
- Basit hız eşitleme (P kontrol) ile düz gitme.
- Görsel: exploded-3d-q ile enkoder kabloları ve çekme dirençleri (`visuals/08-enkoder-3b.html`). Montaj sırası sekmesi 8.1–8.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: a04fd0b; ortak altyapı: bed7d65)
- Kabul ölçütü: robot 2 m düz zeminde 10 cm'den az sapıyor.

### AŞAMA 9 · Mesafe sensörleri

- Yap: `docs/09-mesafe-sensorleri.md`, `firmware/tests/tof`.
- Üç VL53L0X aynı I2C adresiyle gelir. XSHUT ile sırayla aç ve 0x30, 0x31, 0x32 adresi ver.
- Görsel: exploded-3d-q ile üç mesafe sensörü ve tutucu (`visuals/09-mesafe-sensorleri-3b.html`). Montaj sırası sekmesi 9.1–9.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: a04fd0b; ortak altyapı: bed7d65)
- Kabul ölçütü: seri ekranda üç sensör ayrı mm değeri veriyor. Elle kapatınca değer düşüyor.

### AŞAMA 10 · Uçurum sensörü ve tampon

- Yap: `docs/10-ucurum-ve-tampon.md`, `firmware/tests/safety`.
- TCRT5000 potansiyometresini masa kenarında ayarla.
- Tampon: mikro switch, ön tampon kolu bastırır.
- Görsel: exploded-3d-q ile uçurum sensörleri ve tampon switch'leri (`visuals/10-ucurum-ve-tampon-3b.html`). Montaj sırası sekmesi 10.1–10.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: a04fd0b; ortak altyapı: bed7d65)
- Kabul ölçütü: sensör masa kenarına gelince "UCURUM" yazıyor. Tampona basınca "CARPMA" yazıyor.

### AŞAMA 11 · Pil ölçümü

- Yap: `docs/11-pil-olcumu.md`, `firmware/tests/battery`.
- 100 kΩ / 33 kΩ bölücü. Multimetre değeriyle kod değerini karşılaştırıp düzeltme katsayısı bul.
- Eşikler: 10,5 V altında "düşük pil" ve eve dönüş yok, sadece dur ve uyar. 9,9 V altında motorları kapat.
- Görsel: exploded-3d-q ile pil voltaj bölücüsü (`visuals/11-pil-olcumu-3b.html`). Montaj sırası sekmesi 11.1–11.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: a04fd0b; ortak altyapı: bed7d65)
- Kabul ölçütü: kod ile multimetre farkı 0,1 V'tan az.

### AŞAMA 12 · Fan ve yan fırça

- Yap: `docs/12-fan-ve-firca.md`, `firmware/tests/cleaning`.
- MOSFET devresi: kapıya 100 Ω seri, 10 kΩ GND'ye, yüke ters paralel 1N5819.
- Görsel: exploded-3d-q ile pertinaks üstünde MOSFET yerleşimi, fan ve fırça (`visuals/12-fan-ve-firca-3b.html`). Montaj sırası sekmesi 12.1–12.5 sırasındadır. Kabul ölçütleri: 3B STANDARDI. (revize edildi: 664cd7f; ortak altyapı: bed7d65)
- Kabul ölçütü: fan ve fırça PWM ile yavaş-hızlı değişiyor. ESP32 resetlenmiyor.

### AŞAMA 13 · Gövde tasarımı ve üretimi

- Yap: `hardware/cad/` içinde OpenSCAD parametrik modeller: taban, toz haznesi, tampon, motor yuvası, sensör tutucu, örümcek kabuk, 8 bacak (2'si fırça kolu).
- STL dışa aktar. Baskı ayarı tablosu (PLA veya PETG, doluluk, destek).
- Yazıcı yoksa: dekota için 1:1 kesim şablonu (A4 sayfalara bölünmüş PDF).
- Görsel: exploded-3d-q ile gövde montaj modeli (`visuals/13-govde-3b.html`): her gövde parçasında baskı veya dekota yapım adımları. Kabul ölçütleri: 3B STANDARDI.
- `site/` içindeki döndürülebilir model de exploded-3d-q sayfasıdır. Ayrı bir STL görüntüleyici yazılmaz.
- Kabul ölçütü: tüm parçalar 28 cm çap ve 9 cm yükseklik içinde. Motor ve sensör ölçüleri BOM ile uyumlu.

### AŞAMA 14 · Ana devre kartı ve montaj

- Yap: `docs/14-ana-kart-ve-montaj.md`, `hardware/wiring.md` tam tablo.
- Pertinaks üstünde: ESP32 dişi soket, güç dağıtımı, 470 µF kondansatörler, MOSFET'ler, bölücü, JST konnektörler.
- Sıra: kartı lehimle > süreklilik testi > ESP32 takmadan güç ver > 5 V ve 3,3 V ölç > ESP32'yi tak > gövdeye monte et.
- Görsel: exploded-3d-q ile ana kart ve robot montajı (`visuals/14-ana-kart-3b.html`): kartın üst yüzü, alt yüzdeki kablolar ve gövdeye montaj sırası. Her kablo tabloda numaralı. Kabul ölçütleri: 3B STANDARDI.
- Kabul ölçütü: tüm test programları monte edilmiş robotta tekrar geçiyor.

### AŞAMA 15 · Ana yazılım (davranış)

- Yap: `firmware/robot`. B6 durum makinesini uygula.
- Davranış: rastgele dolaşma + duvar takibi. Engelde yavaşla. Tamponda geri git ve dön. Uçurumda dur, geri git, ters yöne dön.
- BOOT düğmesi: başlat/durdur. LED: durum kodları.
- Kabul ölçütü: 15 dakika boyunca robot düşmüyor, sıkışınca kendini kurtarıyor, düşük pilde duruyor.

### AŞAMA 16 · Telefon kontrol sayfası

- Yap: `firmware/robot/webui`. Robot Wi-Fi erişim noktası açar. Sayfa: başlat, durdur, fan gücü, pil, sensörler.
- Wi-Fi şifresi `config.h` içinde. Varsayılan şifreyi değiştirme talimatı yaz.
- Kabul ölçütü: telefondan başlat/durdur 1 saniyede tepki veriyor.

### AŞAMA 17 · Örümcek kabuğu ve bacaklar

- Yap: `docs/17-orumcek-kabugu.md`. Kabuk ve bacak montajı, boyama.
- İsteğe bağlı: PCA9685 + SG90 servo ile bacak sallama. Servolar için ayrı 5 V 3 A buck kullan. ESP32'nin 5 V hattını kullanma.
- Görsel: exploded-3d-q ile kabuk ve bacaklar (`visuals/17-orumcek-kabugu-3b.html`). Başlangıç: `.claude/skills/exploded-3d-q/examples/spider-robot.html`. Ölçüler, parçalar ve kararlar bu projenin değerleridir (28 cm çap, 9 cm yükseklik, bacakla yürüme yok, servo sadece isteğe bağlı). Kabul ölçütleri: 3B STANDARDI.
- Kabul ölçütü: kabuk takılıyken sensör görüşü kapanmıyor. Bacaklar 9 cm yükseklik sınırını aşmıyor.

### AŞAMA 18 · Kalibrasyon, test parkuru, sorun giderme

- Yap: `docs/18-test-ve-sorun-giderme.md`.
- Test parkuru: kutu engeller, masa kenarı yerine yere konmuş basamak taklidi, sandalye ayağı.
- Sorun tablosu: belirti > olası neden > kontrol > çözüm. Örnek: "ESP32 fan açılınca resetleniyor > güç gürültüsü > 470 µF kondansatör ve diyot kontrol".
- Kabul ölçütü: en az 20 sorun satırı.

### AŞAMA 19 · Bakım ve yayın

- Yap: `docs/19-bakim.md` (hazne boşaltma, fırça temizliği, saç sarılması, paspas yıkama, pil saklama). `site/` GitHub Pages yayını.
- Son kontrol: tüm linkler çalışıyor, tüm görseller açılıyor, tüm test programları derleniyor. Her 3B sayfa exploded-3d-q denetiminden 0 hatayla geçiyor.
- Kabul ölçütü: GitHub Pages adresi açılıyor. Rehber baştan sona gezilebiliyor.

---

## BÖLÜM D · Senin kontrol listen

- [ ] Her aşamadan sonra Claude Code'un yazdığı kabul ölçütü raporunu oku.
- [ ] Parça almadan önce AŞAMA 2 listesini kendin bir kez kontrol et.
- [ ] Gerçek pile ilk kez bağlamadan önce AŞAMA 6 ölçümlerini yap.
- [ ] Bir adım başarısız olursa sonraki aşamaya geçme. Sorunu Claude Code'a "OLMAZSA" bölümüyle birlikte yaz.

---

## BÖLÜM E · Kullanıcının ek istekleri (AŞAMA 0'da eklendi)

Bu bölüm, ilk konuşmadaki ek istekleri kayda alır. Bölüm B kararlarını değiştirmez. Sadece C aşamalarının çıktısına şart ekler.

- E1. Rehber GitHub Pages ile yayınlanır. Site etkileşimlidir: okuyucu figürlerde parçaların üstüne gelir, adı ve görevi görür.
- E2. Robot, bir bilgisayar kasasının parça parça anlatımı gibi gösterilir: her parça ayrı, 3B görünümlü bir figürdedir. Bütün 3B figürler `exploded-3d-q` skill'i ile parçalanabilir 3B modeldir. Her parçada yapım ve temin bilgisi vardır (kullanıcı isteği 2026-12-10; 3B STANDARDI bölümü).
- E3. Alışveriş listesi rehberin başındadır. Okuyucu ilk lehimden önce tüm parçaları alır. Sıra: AŞAMA 2 (liste) önce, AŞAMA 4 (lehim) sonra.
- E4. Her parça için en az bir alternatif yazılır. Alternatif, Bölüm B'deki pin haritasını ve güç mimarisini bozmamalıdır. Bozan alternatif "UYUMSUZ: neden" notuyla yazılır.
- E5. Robotun tüm kodunu Claude Code yazar. Okuyucu kod yazmaz. Okuyucu sadece kodu yükler ve gerekirse `config.h` içindeki sayıları değiştirir.
- E6. Rehber kronolojiktir: her adım bir öncekinin üstüne kurulur. Her adım "şunu şöyle yap" biçiminde, sıfır bilgili kişiye göre yazılır.
- E7. (2026-12-11) Site ve arayüzlerde varsayılan tema koyudur. Açık tema "Açık tema" düğmesiyle seçilir ve tarayıcıda saklanır. AŞAMA 16 telefon sayfası ve AŞAMA 19 sitesi de bu kurala uyar. Tasarım tokenları: `site/tema.css`.
