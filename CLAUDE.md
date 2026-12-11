# CLAUDE.md · Örümcek Temizlik Robotu · Claude Code kuralları

Bu dosya Claude Code için çalışma kurallarıdır. Tam plan `PLAN.md` içindedir. Bu dosya Bölüm A kurallarını ve Bölüm B kararlarını özetler. Çelişki olursa `PLAN.md` geçerlidir.

## 1. Proje

- Ad: Örümcek Temizlik Robotu.
- Hedef okuyucu: elektronik, lehim ve kodlama bilgisi sıfır olan bir yetişkin.
- Çıktı: Türkçe adım adım rehber (`docs/`), etkileşimli figürler (`visuals/`), donanım dosyaları (`hardware/`), robot yazılımı (`firmware/`), GitHub Pages sitesi (`site/`).
- Çalışma biçimi: kullanıcı her mesajda bir aşama ister. Sadece o aşamayı yap. Sonraki aşamaya kendiliğinden geçme.
- Kullanıcı isteği (2026-12-10): planı AŞAMA 19'a kadar sırayla, durmadan ve soru sormadan uygula. Her aşamayı ayrı commit ile bitir ve push et. Bu istek yukarıdaki maddenin yerine geçer.

## 2. Değişmez kural

Bölüm B kararlarını değiştirme. Bir kararı değiştirmen gerekirse önce kullanıcıya sor. Sorunun içinde nedeni ve etkilenen dosyaları yaz. Onay gelmeden değişikliği yapma.

Kullanıcı isteği (2026-12-10): kullanıcı teknik kararı kendisi vermek istemez. Açık sorularda (Bölüm 8) ve gerekli Bölüm B eklemelerinde en uygun ÖNERİ'yi uygula. Kararı, nedenini ve etkilenen dosyaları aşama raporunda yaz. Var olan bir B kararını (pin, voltaj, mimari) bozan değişiklik için yine sor.

## 3. Yazım kuralları (Bölüm A)

1. Rehber dili Türkçe. ASD-STE100 tarzı yaz.
   - Talimat cümlesi en çok 20 sözcük. Açıklama cümlesi en çok 25 sözcük.
   - Bir cümlede bir talimat. Etken çatı kullan. Edilgen kullanma.
   - Deyim, mecaz, şaka ve emoji kullanma.
   - Aynı şey için her yerde aynı terimi kullan.
2. Her teknik terimi ilk kullanımda tanımla. Örnek: "PWM (darbe genişlik modülasyonu: gücü hızlı aç-kapa ile ayarlama yöntemi)".
3. Her adım bu yapıda olur:
   - `GEREKENLER` (parça kodu, alet, süre)
   - numaralı adımlar (emir kipi)
   - `BAŞARI KONTROLÜ` (ölçülebilir sonuç)
   - `OLMAZSA` (kontrol sırası)
   - `NEDEN` (adımın amacı)
4. Her lehim ve bağlantı adımına bir görsel ekle. Görseli `exploded-3d` skill tarzında etkileşimli 3B model olarak üret (Bölüm 9). Görsel yoksa adım bitmemiştir.
5. Güvenlik uyarısını (lityum pil, havya, kısa devre) ilgili adımın başına koy. Sona koyma.
6. Fiyat, mağaza linki ve stok bilgisi uydurma. Bilmiyorsan "satın alırken kontrol et" yaz.
7. Kodu PlatformIO + Arduino framework ile yaz. Hedef kart: ESP32 DevKit V1 (`board = esp32doit-devkit-v1`).
8. Her donanım modülü için ayrı test programı yaz (`firmware/tests/<modül>`). Ana yazılımı en son birleştir.
9. Her aşamanın sonunda: değişen dosyaları listele, kabul ölçütlerini tek tek kontrol et, commit at.
10. Kendi önerini `ÖNERİ` ile işaretle. Doğrulamadığın bilgiyi `DOĞRULANMADI` ile işaretle.

## 4. Kullanıcının ek istekleri (PLAN.md Bölüm E)

- Rehber GitHub Pages ile yayınlanır. Figürler etkileşimlidir. Fare bir parçanın üstüne gelince ad ve görev görünür.
- Robot parça parça, parçalanabilir 3B modellerle anlatılır (lego yapar gibi sırayla).
- Alışveriş listesi rehberin başındadır. Her parça için en az bir alternatif yazılır.
- Alternatif B4 veya B5'i bozuyorsa "UYUMSUZ: neden" notu alır.
- Kullanıcı isteği (2026-12-11): site ve arayüzlerde varsayılan tema koyudur. Açık tema sayfadaki "Açık tema" düğmesiyle seçilir ve tarayıcıda saklanır (`localStorage` anahtarı `tema`). Tokenlar: `site/tema.css`. Rehber sayfa düzeni: `_layouts/default.html` + `site/rehber.css`.
- Tüm kodu Claude Code yazar. Okuyucu sadece kodu yükler ve `config.h` sayılarını değiştirir.

## 5. Sabit kararlar özeti (Bölüm B)

### 5.1 Robot (B1)

- Yuvarlak gövde, diferansiyel sürüş (iki tekerlek ayrı motorla döner, robot hız farkıyla döner).
- Çap 28 cm. Yükseklik en çok 9 cm.
- Üstte örümcek kabuğu. 8 bacak gövde çapı içinde kalır. Ön iki bacak yan fırça koludur.
- Temizlik: yan fırça + küçük emiş fanı + arka mikrofiber paspas.
- Zemin: fayans, parke, laminat. Halı hedef değil.
- Bacakla yürüme yok. Servo ile sallanan süs bacak sadece isteğe bağlıdır (AŞAMA 17).

### 5.2 Parçalar (B2)

Parça kodları P01–P33 sabittir. Tam tablo `PLAN.md` B2 içindedir. Her dosyada aynı kodu kullan.

| Kod | Parça | Kod | Parça |
|---|---|---|---|
| P01 | ESP32 DevKit V1 (38 pin) | P17 | 12 V radyal fan ~97×33 mm |
| P02 | TB6612FNG motor sürücü | P18 | N20 motor 12 V ~60 rpm (fırça) |
| P03 | N20 12 V ~200 rpm enkoderli ×2 | P19 | Yan fırça |
| P04 | N20 tekerlek ~43 mm ×2 | P20 | IRLZ44N MOSFET ×2 |
| P05 | Sarhoş teker (ball caster) | P21 | 1N5819 Schottky diyot ×2 |
| P06 | VL53L0X ToF sensör ×3 | P22 | Direnç seti 100 Ω, 10 kΩ, 33 kΩ, 100 kΩ |
| P07 | TCRT5000 IR modül ×2 | P23 | 100 nF seramik kondansatör ×6 |
| P08 | Kollu mikro switch ×2 | P24 | 470 µF 25 V elektrolitik ×2 |
| P09 | 3S 18650 pil yuvası | P25 | Pertinaks 7×9 cm ×2 |
| P10 | 18650 hücre ×3, aynı model | P26 | Dişi pin header ×2 sıra |
| P11 | 3S BMS, en az 10 A | P27 | Erkek header + JST-XH seti |
| P12 | 12,6 V Li-ion şarj adaptörü | P28 | Silikon kablo 18 AWG ve 24–26 AWG |
| P13 | MP1584 veya LM2596 buck | P29 | Daralan makaron |
| P14 | Bıçak sigorta yuvası + 5 A | P30 | M3 vida, somun, aralık parçası |
| P15 | Anahtar, en az 5 A | P31 | Cırt bant + mikrofiber bez |
| P16 | XT60 çifti | P32 | Toz haznesi filtresi |
| | | P33 | DC şarj soketi 5,5×2,1 mm |

İsteğe bağlı: PCA9685 servo kartı + SG90 servo ×2–6 + ayrı 5 V 3 A buck.

### 5.3 Aletler (B3)

Sıcaklık ayarlı havya (en az 60 W), 0,8 mm reçine özlü lehim, flux, pirinç sünger ve stand, üçüncü el, multimetre (süreklilik + DC voltaj), kablo soyucu, yan keski, cımbız, ısı tabancası, koruyucu gözlük, havalandırma. 3B yazıcı yoksa baskı hizmeti veya 5 mm dekota + maket bıçağı.

### 5.4 Güç mimarisi (B4)

```
3S pil (9,0–12,6 V) → BMS → XT60 → Sigorta 5 A → Anahtar → VBAT
Şarj: P12 → DC soket (P33) → Sigorta ile Anahtar arası. Şarjda anahtar kapalı.
VBAT → TB6612 VM (tekerlek motorları)
VBAT → Fan MOSFET → Fan
VBAT → Fırça MOSFET → Yan fırça motoru
VBAT → Buck (5,0 V) → ESP32 5V/VIN pini, sensörler
ESP32 3V3 → TB6612 VCC, VL53L0X VIN, enkoderler
VBAT → 100 kΩ / 33 kΩ bölücü → GPIO32 (pil ölçümü)
```

Kural: buck çıkışını ESP32'ye bağlamadan önce multimetre ile 5,0 V'a ayarla.

### 5.5 Pin haritası (B5) · ESP32 DevKit V1

Bu tablo kod (`config.h`), kablo tablosu (`hardware/wiring.md`) ve figürler için tek kaynaktır. Bir pini değiştirme.

| GPIO | Görev | Yön | Not |
|---|---|---|---|
| 25 | TB6612 AIN1 (sol motor) | Çıkış | |
| 26 | TB6612 AIN2 (sol motor) | Çıkış | |
| 27 | TB6612 PWMA (sol motor hız) | PWM | |
| 14 | TB6612 BIN1 (sağ motor) | Çıkış | |
| 13 | TB6612 BIN2 (sağ motor) | Çıkış | |
| 23 | TB6612 PWMB (sağ motor hız) | PWM | |
| — | TB6612 STBY | — | 3V3'e sabit bağlı |
| 34 | Sol enkoder A | Giriş | Sadece giriş pini |
| 36 | Sağ enkoder A | Giriş | Sadece giriş pini (VP) |
| 35 | Sol uçurum sensörü (TCRT5000 DO) | Giriş | Sadece giriş pini |
| 39 | Sağ uçurum sensörü (TCRT5000 DO) | Giriş | Sadece giriş pini (VN) |
| 32 | Pil voltajı (ADC1) | Analog | 100 kΩ / 33 kΩ bölücü |
| 21 | I2C SDA | — | VL53L0X ×3 (+ PCA9685) |
| 22 | I2C SCL | — | |
| 16 | VL53L0X ön XSHUT | Çıkış | Adres 0x30 |
| 17 | VL53L0X sol XSHUT | Çıkış | Adres 0x31 |
| 4 | VL53L0X sağ XSHUT | Çıkış | Adres 0x32 |
| 18 | Sol tampon switch | Giriş | INPUT_PULLUP, GND'ye kapanır |
| 19 | Sağ tampon switch | Giriş | INPUT_PULLUP, GND'ye kapanır |
| 33 | Fan MOSFET kapısı | PWM | 100 Ω seri, 10 kΩ GND'ye |
| 5 | Fırça MOSFET kapısı | PWM | 100 Ω seri, 10 kΩ GND'ye |
| 0 | BOOT düğmesi = Başlat/Durdur | Giriş | Kart üstündeki düğme |
| 2 | Kart LED'i = durum | Çıkış | |

VL53L0X adres sırası (AŞAMA 9): ön 0x30, sol 0x31, sağ 0x32.

### 5.6 Yazılım (B6)

- PlatformIO, Arduino framework, ESP32.
- `firmware/robot` ana program. `firmware/tests/<modül>` test programları.
- Modüller: `motors`, `encoders`, `tof`, `cliff`, `bumper`, `battery`, `cleaning`, `behavior`, `webui`, `config.h`.
- Tüm pin ve eşik değerleri sadece `config.h` içinde durur. Başka dosyada sabit pin numarası yazma.
- Durum makinesi: `IDLE` → `CLEAN_RANDOM` ↔ `WALL_FOLLOW` → `ESCAPE` → `CLIFF_BACKOFF` → `LOW_BATTERY` → `STOP`.
- Güvenlik önceliği: uçurum > tampon > düşük pil > engel > temizlik.
- Pil eşikleri: 10,5 V altında dur ve uyar. 9,9 V altında motorları kapat. Eve dönüş yok.
- Wi-Fi: robot kendi erişim noktasını açar. Sayfa: başlat, durdur, fan gücü, pil, sensör değerleri.

### 5.7 Depo yapısı (B7)

```
README.md · CLAUDE.md · PLAN.md
docs/              rehber, Türkçe, NN-ad.md
visuals/           anatomy skill SVG/HTML figürleri
hardware/bom.csv   malzeme listesi
hardware/wiring.md kablo tablosu
hardware/cad/      OpenSCAD modelleri
hardware/stl/      baskı dosyaları
hardware/templates/ dekota kesim şablonları
firmware/robot/    ana program
firmware/tests/    modül test programları
site/              GitHub Pages
```

## 6. Dosya adları

- Rehber: `docs/NN-kisa-ad.md`. NN aşama numarasıdır. Türkçe karakter yerine ASCII kullan (`guc`, `ucurum`).
- Figür: `visuals/NN-kisa-ad.html` (açık tema) ve `visuals/NN-kisa-ad-koyu.html`. Rehberdeki adım bu figüre link verir. GitHub önizlemesi için `visuals/png/NN-kisa-ad.png` ekle.
- Malzeme listesi kaynağı: `hardware/src/bom-data.mjs`. `node hardware/src/build-bom.mjs` komutu `hardware/bom.csv` ve `docs/02-malzeme-listesi.md` dosyalarını üretir. Bu iki dosyayı elle düzenleme.
- Figür kaynağı: `visuals/src/build-*.mjs`. Çizim kiti: `visuals/kit/` (anatomy kiti, MIT).
- Parça adı, adet ve görev için tek kaynak: `visuals/src/parts.mjs`. Ad değişirse `node visuals/src/check-codes.mjs` çalıştır.
- Figür bitmeden önce anatomy skill çizgi ucu denetimi (`scripts/lines.mjs`) 0 hata vermeli.
- Test programı: her klasör kendi `platformio.ini` dosyasını taşır.
- Modül kodu: `firmware/robot/lib/<modül>/` (ÖNERİ, AŞAMA 7). Test programları onu `lib_extra_dirs = ${PROJECT_DIR}/../../robot/lib` satırıyla kullanır. Kopyalama.
- `config.h` yeri: `firmware/robot/include/config.h`. Test programları onu `build_flags = -I ${PROJECT_DIR}/../../robot/include` satırıyla okur. Kopyalama.
- `node visuals/src/check-codes.mjs` ayrıca `config.h` pinlerini B5 tablosu ile karşılaştırır.

## 7. Aşama sonu kontrol listesi

1. Değişen dosyaları listele.
2. Aşamanın kabul ölçütlerini tek tek yaz. Her birinin yanına GEÇTİ, KALDI veya KULLANICI ÖLÇECEK yaz.
3. Fiziksel ölçüm gerektiren ölçütü "GEÇTİ" diye işaretleme. Onu kullanıcı ölçer.
4. Kodu derle (`pio run`). Derlenmezse commit atma.
5. README aşama tablosundaki durumu güncelle.
6. Commit at. Mesaj biçimi: `Asama N: kısa açıklama`.

## 8. Açık sorular ve doğrulanmamış noktalar

Bu maddeler Bölüm B'yi değiştirmez. İlgili aşamadan önce kullanıcıya sorulur.

- S1 · TCRT5000 besleme (AŞAMA 10'dan önce sor). B4 "Buck 5 V → sensörler" der. TCRT5000 modülü 5 V ile beslenirse DO çıkışı 5 V olabilir. ESP32 girişleri en çok 3,6 V kabul eder. ÖNERİ: TCRT5000 modülünü 3V3 ile besle. DOĞRULANMADI: modülün 3,3 V'ta yeterli algılama yapması.
- S2 · Enkoder çekme direnci (AŞAMA 8). GPIO34 ve GPIO36 iç pull-up (çekme direnci: pini varsayılan olarak 3,3 V'ta tutan direnç) içermez. Enkoder kartında pull-up yoksa sinyal kararsız olur. DOĞRULANMADI: N20 enkoder kartlarında pull-up olup olmadığı. ÖNERİ: gerekirse 10 kΩ ile 3V3'e çek.
- S3 · Pil ölçüm aralığı (AŞAMA 11). 12,6 V bölücüden sonra yaklaşık 3,13 V olur. ESP32 ADC (analog-dijital çevirici) bu değerin yakınında doğrusal ölçmeyebilir. DOĞRULANMADI. Kalibrasyonda tam dolu pil ile kontrol et.
- S4 · Açılış pinleri (AŞAMA 12 ve 15). GPIO0, GPIO2 ve GPIO5 açılış ayar (strapping) pinleridir. GPIO5 üstündeki 10 kΩ GND direnci açılışı etkileyebilir. DOĞRULANMADI. Test: güç ver, kart her seferinde normal açılmalı.
- S5 · MOSFET kapı voltajı (AŞAMA 12). IRLZ44N direnç değerleri 4 V ve 5 V kapı voltajı için verilir. ESP32 3,3 V verir. DOĞRULANMADI: fan akımında ısınmanın kabul edilebilir olması.
- S6 · USB ve pil birlikte (AŞAMA 5–14). ÖNERİ: kod yüklerken robot anahtarını kapat. DOĞRULANMADI: DevKit kartında USB 5 V hattında koruma diyotu olup olmadığı.
- S7 · Şarj bağlantısı. ÇÖZÜLDÜ (2026-12-10, kullanıcı onayı): DC panel soketi P33 eklendi. Bağlantı: P33 → Sigorta 5 A ile Anahtar arasındaki hat. Şarj akımı sigortadan geçer. Anahtar kapalıyken robot kapalı kalır. DOĞRULANMADI: adaptör fişinin 5,5×2,1 mm ve ortası artı olması; ilk şarjdan önce multimetre ile ölç.
- S8 · Yan fırça göbeği (AŞAMA 13). Robot süpürge fırçasının göbeği N20 miline doğrudan oturmaz. ÖNERİ: AŞAMA 13'te bir ara parça bas.

## 9. Görsel kuralları

- Kullanıcı isteği (2026-12-10): her 3B model, döndürülebilir görsel ve "parçaları göster" işi `exploded-3d-q` skill'i ile yapılır (`.claude/skills/exploded-3d-q/`). Tam kural: PLAN.md "3B STANDARDI".
- Her parçada `make` alanı olur: yol (kendin yap / hazırı uyarla / hazır al), malzeme, araç, adımlar, doğru oldu mu testi, piyasadaki adı, satıcı türü, nasıl bağlanır, güvenlik. Kaynak: `visuals/3b/make.js`. Mağaza adı, fiyat ve bağlantı uydurma.
- Sayfada üç sekme olur: Parça, Malzeme listesi, Montaj sırası. Montaj sırası rehberin adım sırasıyla aynıdır.
- Kullanıcı isteği (2026-12-11): parçaya tıklanınca parçanın yanında bilgi balonu açılır (`visuals/3b/balon.js`). Balon yolu (hazır al, kendin yap, uyarla), görevi, yapımı veya teminini ve bağlantısını kısa verir. Sayfa kendiliğinden kaymaz. Araç çubuğundaki "Montaj sırası" düğmesi adımları balonda gezdirir. Telefonda balon alttan açılan penceredir.
- `anatomy` skill'i sadece düz, sabit açılı SVG figür içindir. AŞAMA 1–5 için üretilmiş izometrik figürler yerinde kalır. 3B istenen yerde anatomy kullanma.
- Sayfa üretici: `node visuals/src/build-3b.mjs` (içinde `visuals/src/build-q.mjs`). Kurucu modüller: `visuals/3b/*.js`. Köprü: `visuals/3b/q.js`. Dosya adı: `visuals/NN-kisa-ad-3b.html`.
- 3B denetimi: `node .claude/skills/exploded-3d-q/scripts/check.mjs <sayfa> <klasör>`. Kabul: audit hatası 0, içerik hatası 0, konsol hatası 0, 7 görüntü denetlendi.
- Kullanıcı isteği (2026-12-11): her figür sayfası üstte gezinti çubuğu taşır: "← Geri", "Tüm aşamalar", "Rehber: AŞAMA N". Kaynak: `visuals/src/geri.mjs`. Yeni figür üreticisi bu modülü kullanır. Okuyucu hiçbir sayfada sıkışmaz.
- Kısayollar: E parçala, C renk kodu, L etiketler, I sadece seçili, R sıfırla, M hareket, Esc seçimi kaldır.
- Güç hattı ve sinyal hattı farklı renkte çizilir. Kırmızı = artı, siyah = eksi (GND).
- Lehim noktaları numaralıdır. Numara rehberdeki adım numarasıyla aynıdır.
