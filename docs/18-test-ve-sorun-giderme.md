# 18 · Kalibrasyon, test parkuru ve sorun giderme

Bu aşamada robotun ayar sayılarını kendi parçalarına göre düzeltirsin. Sonra robotu güvenli bir test parkurunda denersin. Bir sorun çıkarsa sorun tablosunu kullanırsın.

[Baskı hataları](../baski/rehber.html#hata) · [Yedek parça bul](../baski/rehber.html#yedek)

Kabul hedefi: `config.h` sayıları senin robotuna göre ayarlıdır. Robot parkurda 15 dakika düşmeden ve sıkışıp kalmadan temizler. Bir sorun çıkınca nedenini tablodan bulursun.

Robotun neresindesin: robot AŞAMA 17'de bitti. Bu aşamada lehim yoktur. Sadece `config.h` sayılarını değiştirirsin ve programı yeniden yüklersin.

## Figür

Bu aşamada yeni bağlantı yoktur. Parçanın yerini bulmak için bu şekilleri kullan.

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 14.1 · 3B | [14-ana-kart-3b.html](../visuals/14-ana-kart-3b.html) | Monte robot: kartlar, kablolar, sensörler, fan ve fırça. |
| Şekil 17.1 · 3B | [17-orumcek-kabugu-3b.html](../visuals/17-orumcek-kabugu-3b.html) | Kabuk ve mesafe sensörlerinin görüş konileri. |

![Şekil 14.1 · Monte robot](../visuals/png/14-ana-kart-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Kalibrasyon | Programdaki bir sayıyı ölçümle düzeltme. Örnek: tekerlek çapını cetvelle ölçüp `config.h` içine yazma. |
| Test parkuru | Robotu güvenle denediğin küçük alan. Engel, sandalye ayağı ve basamak taklidi içerir. |
| Basamak taklidi | Yere serilen mat siyah karton. Kızılötesi ışığı yansıtmaz. Uçurum sensörü onu basamak gibi görür. Robot düşmez. |
| Belirti | Gözle gördüğün sorun. Örnek: "robot sürekli sola çekiyor". |
| Durum satırı | Seri ekranda her saniye yazan satır. Pil, mesafe, uçurum, tampon, motor, fan ve fırça değerlerini verir. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Pinler, voltajlar ve mimari aynıdır.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Basamak taklidi mat siyah kartondur. Yükseltilmiş levha kullanılmaz. | TCRT5000 (kızılötesi yansıma sensörü) siyah mat yüzeyden ışık almaz ve uçurum okur. Robot gerçekten düşmez. | `docs/18` |
| Test parkuru benzetime yeni oda olarak eklendi: `parkur`. | Parkurdaki gerçek deneme öncesinde aynı yerleşimi bilgisayarda denersin. | `firmware/robot/sim/sim.cpp` |
| Kalibrasyon sırası: motor yönü → enkoder → tekerlek çapı → düz gitme → mesafe → uçurum → pil → fan ve fırça. | Her ayar bir öncekine dayanır. Örnek: düz gitme ayarı doğru enkoder sayısı ister. | `docs/18` |
| Gerçek merdiven testi bu aşamada yapılmaz. | Gerçek düşme robotu kırar. AŞAMA 15 benzetimi ve AŞAMA 10 masa kenarı testi gerçek kenarı denedi. | `docs/18` |

## Dosyalar

| Dosya | Görev |
|---|---|
| `firmware/robot/include/config.h` | Bütün ayar sayıları. Bu aşamada sadece bu dosyayı değiştirirsin. |
| `firmware/tests/*` | Modül test programları. Kalibrasyon bu programlarla yapılır. |
| `firmware/robot/sim/sim.cpp` | Benzetim. Yeni `parkur` odası bu aşamanın parkurudur. |

## Hazırlık

> UYARI · Lityum pil: şişmiş, ısınan veya kokan pili kullanma. Şarjı gözetimsiz bırakma. Kod yüklerken anahtarı kapat (S6).

- Pil dolu olmalı: 12,0 V üstü. Kalibrasyon için dolu pil gerekir.
- Multimetre, cetvel veya şerit metre, maskeleme bandı ve kalem hazırla.
- Bilgisayarda VS Code + PlatformIO açık olsun.
- Kalibrasyon kayıt tablosunu (aşağıda) yazdır veya bir kâğıda çiz.

## Adım 18.1 · Ayar sayılarını kalibre et

> UYARI · Motor testlerinde tekerlekler havada olmalı. Robotu test standına koy. Dönen fırçaya ve fana parmağını yaklaştırma.

GEREKENLER

- Monte robot, test standı (AŞAMA 7), USB kablo, bilgisayar, multimetre, şerit metre, maskeleme bandı.
- Süre: 60–90 dakika.

1. Tabloyu yukarıdan aşağı sırayla uygula.
2. Her satırda test programını yükle ve ölçümü yap.
3. Ölçtüğün değeri `config.h` içine yaz.
4. Değeri kayıt tablosuna da yaz.
5. Bütün satırlar bitince ana programı (`firmware/robot`) yeniden yükle.

| Sıra | `config.h` değeri | Test programı | Nasıl ölçülür | Rehber adımı |
|---|---|---|---|---|
| 1 | `MOTOR_L_INVERT`, `MOTOR_R_INVERT` | `tests/motors` | `w` komutunda iki tekerlek de ileri dönmeli. Ters dönen tekerleğin değerini 1 yap. | 7.5 |
| 2 | `ENC_PULSES_PER_REV` | `tests/encoders` | Tekerleği `l` ile 10 tur döndür, `x` gönder. Darbe sayısını 10'a böl. | 8.4 |
| 3 | `WHEEL_DIAMETER_MM` | `tests/encoders` | Robotu yere koy, BOOT'a bas. Robot 2000 mm gider. Gerçek yolu ölç. Yeni çap = eski çap × ölçülen yol ÷ 2000. | 8.5 |
| 4 | `STRAIGHT_KP` | `tests/encoders` | 2 m yolda robot 5 cm'den çok sapıyorsa değeri 0,05 artır. Robot sağa sola salınıyorsa 0,05 azalt. | 8.5 |
| 5 | `TOF_OBSTACLE_MM` | `tests/tof` | Önde 150 mm'deki kutuyu 130–170 mm okumalı. Okumuyorsa AŞAMA 9 sorununu çöz. Değeri değiştirme. | 9.5 |
| 6 | `CLIFF_ACTIVE_HIGH` ve TCRT5000 potansiyometresi | `tests/safety` | Robot zemindeyken `zemin`, havadayken ve siyah kartonun üstündeyken `UCURUM` yazmalı. | 10.4 |
| 7 | `BATTERY_CAL_GAIN` | `tests/battery` | Multimetre ile pil voltajını ölç. Seri ekrana `a12.43` gibi yaz. Programın verdiği satırı kopyala. | 11.4 |
| 8 | `FAN_MIN_PCT`, `BRUSH_MIN_PCT` | `tests/cleaning` | `m` komutu ile fanın dönmeye başladığı gücü bul. Bu değere 5 ekle. | 12.4 |

BAŞARI KONTROLÜ

- Kayıt tablosunun 8 satırı doludur.
- `tests/encoders` düz gitme testinde robot 2000 mm ± 40 mm gider ve en çok 5 cm sapar.
- `tests/battery` ölçümü multimetreden en çok 0,1 V farklıdır.
- Ana program derlenir ve yüklenir.

OLMAZSA

1. Program derlenmiyorsa: `config.h` içinde değiştirdiğin satırı kontrol et. Ondalık ayırıcı nokta olmalı: `43.5f`, `43,5f` değil.
2. Bir ölçüm iki denemede çok farklı çıkıyorsa: pili şarj et ve ölçümü üç kez tekrarla. Ortalamayı yaz.
3. Bir değer tablodaki aralığın çok dışındaysa: sorun tablosunda (Adım 18.4) o modülün satırına bak.

NEDEN

Her parçanın gerçek değeri biraz farklıdır. Örnek: iki "43 mm" tekerlek 42,1 mm ve 43,6 mm olabilir. Program bu sayılarla mesafe ve dönüş hesaplar. Yanlış sayı robotu yanlış yere götürür.

Kayıt tablosu:

| `config.h` değeri | Varsayılan | Senin değerin | Tarih |
|---|---|---|---|
| `MOTOR_L_INVERT` / `MOTOR_R_INVERT` | 0 / 0 | | |
| `ENC_PULSES_PER_REV` | 700 | | |
| `WHEEL_DIAMETER_MM` | 43.0 | | |
| `STRAIGHT_KP` | 0.15 | | |
| `TOF_OBSTACLE_MM` | 150 | | |
| `CLIFF_ACTIVE_HIGH` | 1 | | |
| `BATTERY_CAL_GAIN` | 1.000 | | |
| `FAN_MIN_PCT` / `BRUSH_MIN_PCT` | 35 / 25 | | |

## Adım 18.2 · Test parkurunu kur

GEREKENLER

- Düz zemin (fayans, parke veya laminat), en az 2 m × 2 m boş alan.
- Kutu ×2 (en az 25 × 15 cm taban, robottan yüksek), sandalye ×1 veya dört ayaklı tabure.
- Mat siyah karton veya siyah kumaş, en az 50 cm × 2 m (birkaç parça yan yana olur). Parlak siyah kâğıt kullanma.
- Duvar olmayan kenar için kitap, karton veya yastık.
- Maskeleme bandı, şerit metre.
- Süre: 20 dakika.

1. Odada 200 cm × 200 cm bir alan seç. Mümkünse iki kenarı duvar olsun.
2. Açık kenarları kitap veya kartonla kapat. Engel robottan yüksek olmalı.
3. Bir kenar boyunca, alanın içine 50 cm genişliğinde siyah karton şerit ser.
4. Kartonun kenarlarını bantla zemine yapıştır. Kenar düz ve kalkık olmamalı.
5. Siyah şeridin karşı yarısına iki kutuyu koy. Kutular duvardan en az 25 cm uzak olmalı.
6. Sandalyeyi alanın ortasına koy. Robot sandalyenin altından geçebilmeli.
7. Başlangıç noktasını bantla işaretle: siyah şeritten en az 1 m uzakta, duvara 40 cm.

BAŞARI KONTROLÜ

- Parkurun dört yanı kapalıdır.
- `tests/safety` programı yüklüyken robotu elinle siyah kartonun üstüne getir. Seri ekranda `UCURUM sol` veya `UCURUM sag` yazar.
- Robotu zemine geri getir. `zemin` yazar.

OLMAZSA

1. Siyah kartonda `UCURUM` yazmıyorsa: daha mat bir malzeme kullan (siyah keçe, siyah fon kartonu).
2. Yine yazmıyorsa: TCRT5000 potansiyometresini Adım 10.4'teki gibi yeniden ayarla. Zeminde `zemin`, kartonda `UCURUM` yazmalı.
3. Normal zeminde de `UCURUM` yazıyorsa: zemin çok koyu olabilir. Parkuru daha açık renkli bir zemine taşı.

NEDEN

Parkur gerçek bir odanın küçük örneğidir: duvar, kutu, ince sandalye ayağı ve basamak. Siyah karton robotu düşürmeden uçurum davranışını dener. DOĞRULANMADI: senin TCRT5000 modülünün siyah kartonu uçurum okuması. Modüller ve kartonlar farklıdır; bu adımın kontrolü esastır.

İsteğe bağlı: aynı parkuru önce benzetimde çalıştır. `firmware/robot/sim` klasöründe AŞAMA 15 "Benzetim" bölümündeki gibi derle ve şunu çalıştır:

```
ODA=parkur TOHUM=1 ./sim
```

Bu proje benzetiminde parkur odası 25 denemenin 25'inde düşmeden bitti (aşağıda kabul ölçütü).

## Adım 18.3 · Parkur testini yap

> UYARI · Robot kendi başına sürer. Parkurun yanından ayrılma. Bir sorun olursa BOOT düğmesine bas veya robotu kaldır. Robotu kaldırınca uçurum sensörleri zemini görmez ve robot durur.

GEREKENLER

- Kalibre edilmiş robot, dolu pil, parkur, telefon (isteğe bağlı, AŞAMA 16 sayfası), saat.
- Süre: 30 dakika.

1. Ana programın yüklü olduğunu kontrol et.
2. Robotu başlangıç noktasına koy. Ön yüz parkurun ortasına baksın.
3. Anahtarı aç.
4. BOOT düğmesine bas (veya telefonda Başlat).
5. Saati başlat.
6. 15 dakika robotu izle. Aşağıdaki sayıları kayda geçir.
7. 15 dakika sonunda BOOT düğmesine bas.
8. Pil voltajını seri ekrandan veya telefondan oku.
9. Testi iki kez daha yap. Başlangıç yönünü her seferinde 90° çevir.

| Ölçüm | Nasıl sayılır | Hedef |
|---|---|---|
| Siyah şeride geçme | Bir tekerlek tamamen siyah kartonun üstüne çıkarsa 1 say. | 0 |
| Uçurum tepkisi | Robot siyah şeridin kenarında durup geri giderse 1 say. | En az 1 |
| Çarpma tepkisi | Tampon basılınca robot geri gidip dönerse 1 say. | Her çarpmada |
| Takılıp kalma | Robot 30 s aynı yerde kalırsa 1 say. | 0 |
| `STOP` durumu | LED 3 kısa çakarsa yaz. Nedeni seri ekranda okunur. | 0 (veya pil) |
| Temizlenen alan | Teste kâğıt kırpıntısı serp. Sonda kalan kırpıntıyı say. | Kırpıntının çoğu toplanır |

BAŞARI KONTROLÜ

- Üç testin üçünde siyah şeride geçme sayısı 0'dır.
- Robot en az bir kez siyah şeridin kenarından geri döner.
- Robot sandalye ayaklarının arasından geçer veya dönerek çıkar. Takılıp kalma sayısı 0'dır.
- ESP32 test boyunca resetlenmez. Seri ekranda açılış satırı yeniden görünmez.

OLMAZSA

1. Robot siyah şeride geçiyorsa: Adım 18.2 kontrolünü yinele. Sonra sorun tablosunda 9–11. satırlara bak.
2. Robot takılıyorsa: nerede takıldığını not al. Sorun tablosunda 14–16. satırlara bak.
3. ESP32 resetleniyorsa: sorun tablosunda 1–3. satırlara bak.

NEDEN

PLAN.md kabul ölçütü güvenli ve tekrar edilebilir bir denemedir. Üç tekrar, tek bir şanslı denemeyi eler. Gerçek odada kullanmadan önce robotu burada denersin.

## Adım 18.4 · Sorun tablosunu kullan

GEREKENLER

- Seri ekranlı bilgisayar, multimetre, Şekil 14.1.
- Süre: soruna göre.

1. Belirtiyi tablonun ilk sütununda bul.
2. Olası nedenleri sırayla kontrol et.
3. Kontrol sütunundaki ölçümü yap.
4. Çözümü uygula.
5. Çözümden sonra ilgili test programını yeniden çalıştır.

BAŞARI KONTROLÜ

- İlgili test programı `GECTI` yazar veya belirti kaybolur.

OLMAZSA

1. Belirti tabloda yoksa: seri ekranın son 30 satırını kopyala. Hangi adımda olduğunu yaz. Sorunu "OLMAZSA" bölümüyle birlikte kaydet (PLAN.md Bölüm D).
2. Çözüm işe yaramadıysa: bir önceki aşamanın test programını yeniden çalıştır. Sorun o modülde başlamış olabilir.

NEDEN

Bir sorunun birden fazla nedeni olabilir. Tablo nedenleri en olasıdan en az olasıya sıralar. Kolay ve güvenli kontrol önce gelir.

### Sorun tablosu

Durum satırı örneği: `CLEAN_RANDOM | pil 11.84 V | on 640 sol 310 sag 1200 mm | ucurum 00 tampon 00 | motor 45 45 | fan 80 firca 60 | kurtulma 3 ucurum 1`.

| No | Belirti | Olası neden | Kontrol | Çözüm |
|---|---|---|---|---|
| 1 | ESP32 fan açılınca resetleniyor. | Güç gürültüsü veya voltaj düşmesi. | Buck çıkışını fan çalışırken ölç: 4,8 V altına düşüyor mu? 470 µF kondansatör (P24) ve 1N5819 diyot (P21) yerinde ve yönü doğru mu? | Kondansatörü ve diyotu Adım 12.3'teki gibi lehimle. `CLEAN_RAMP_PCT_S` değerini 50 yap. |
| 2 | ESP32 motorlar kalkarken resetleniyor. | Pil zayıf veya kablo ince. | Kalkışta pil voltajı 10 V altına düşüyor mu? | Pili şarj et. Güç kablolarının 18 AWG olduğunu kontrol et. `MOTOR_RAMP_STEP` değerini 4 yap. |
| 3 | Açılışta seri ekranda tekrar tekrar açılış satırı var. | GPIO0, GPIO2 veya GPIO5 açılış pinleri (S4). | Fırça MOSFET kapı kablosunu (GPIO5) çıkar. Kart normal açılıyor mu? | Açılıyorsa GPIO5 üstündeki 10 kΩ direnci kontrol et. Değerini değiştirmeden önce sor (B5). |
| 4 | Robot hiç hareket etmiyor, LED 2 saniyede bir çakıyor. | Program `IDLE` durumunda bekliyor. | Seri ekranda `durum: IDLE` yazıyor mu? | BOOT düğmesine bas veya seri ekranda `b` gönder. |
| 5 | Robot hiç hareket etmiyor, LED 3 kısa çakıyor. | `STOP` durumu. | Seri ekranda `neden:` satırını oku. | Neden pil ise şarj et. Uçurum veya sıkışma ise robotu açık alana taşı ve EN düğmesine bas. |
| 6 | Bir tekerlek ters dönüyor. | Motor kablosu ters. | `tests/motors` ile `w` gönder. Hangi tekerlek geri dönüyor? | `MOTOR_L_INVERT` veya `MOTOR_R_INVERT` değerini 1 yap. |
| 7 | Bir tekerlek hiç dönmüyor. | TB6612 bağlantısı, STBY pini veya motor fişi. | STBY pininde 3,3 V var mı? Motor uçlarında hareket sırasında voltaj var mı? | STBY'yi 3V3'e bağla. JST fişini yeniden tak. AŞAMA 7 testini yinele. |
| 8 | Robot düz gitmiyor, bir yana çekiyor. | Enkoder sayısı veya `STRAIGHT_KP` yanlış. Bir tekerlekte saç sarılı. | `tests/encoders` düz gitme testinde sol ve sağ darbe sayısı farklı mı? Tekerlek elle serbest dönüyor mu? | Mili temizle. Adım 18.1 sıra 2–4'ü yinele. |
| 9 | Robot siyah şerit veya kenar görmüyor. | TCRT5000 potansiyometresi veya `CLIFF_ACTIVE_HIGH`. | `tests/safety` programında kaldırınca `UCURUM` yazıyor mu? | Yazmıyorsa potansiyometreyi ayarla (Adım 10.4). Ters yazıyorsa `CLIFF_ACTIVE_HIGH` değerini değiştir. |
| 10 | Robot zeminde sürekli `UCURUM` görüyor ve geri gidiyor. | Zemin koyu veya sensör çok yüksek. | Durum satırında `ucurum 11` mi? Sensör gözü zemine AŞAMA 13'teki kadar yakın mı? | Potansiyometreyi ayarla (Adım 10.4). Sensör tutucusu gevşekse vidasını sık. |
| 11 | Robot kenarı görüyor ama yine kenardan taşıyor. | Hız yüksek veya sensör geç tepki veriyor. | Durum satırında `motor` değerleri `CRUISE_SPEED` üstünde mi? | `CRUISE_SPEED` değerini 35 yap. `CLIFF_CONFIRM_MS` değerini 10 yap. |
| 12 | Robot duvara yavaşlamadan çarpıyor. | Ön mesafe sensörü çalışmıyor veya kabuk penceresi kapalı. | Açılışta `Mesafe sensoru: 3/3` yazıyor mu? Durum satırında `on` değeri engele göre değişiyor mu? | Sensör kablolarını kontrol et (AŞAMA 9). Pencerede boya veya toz varsa temizle. |
| 13 | Robot boş alanda engel varmış gibi dönüyor. | Mesafe sensörü kabuğu, bacağı veya zemini görüyor. | Durum satırında `on` değeri boş alanda 1200 altında mı? | Kabuğu kontrol et (Adım 17.4). Sensör tutucusu eğikse düzelt. |
| 14 | Robot sandalye ayağına takılıyor. | İnce ayak sensör konisinin dışında kalıyor. | Tampon çarpmada basılıyor mu? Durum satırında `tampon` değişiyor mu? | Switch kolunu tampon yayına değecek şekilde ayarla. Değişmiyorsa AŞAMA 10 tampon testini yinele. |
| 15 | Robot aynı köşede uzun süre dönüp duruyor. | Kaçış dönüşü yetersiz. | Durum satırında `kurtulma` sayısı hızla artıyor mu? | `TURN_SPEED` değerini 40 yap. Köşedeki engeli kaldır. |
| 16 | Robot `sikisti` nedeniyle `STOP` durumuna geçiyor. | Tekerlek kayıyor veya robot bir şeyin altına sıkıştı. | Robot nerede durdu? Tekerlekte toz veya saç var mı? | Tekerleği silerek temizle. Robotun altına giremeyeceği yerleri kapat. |
| 17 | Tampon basılı değilken çarpma görünüyor. | Switch kablosu GND'ye değiyor veya switch kolu sıkışık. | `tests/safety` programında `CARPMA` sürekli mi? | Kablo yalıtımını kontrol et. Switch kolunun serbest döndüğünü kontrol et. |
| 18 | Fan dönmüyor. | `FAN_MIN_PCT` yüksek veya MOSFET bağlantısı. | `tests/cleaning` ile `f100` gönder. Fan dönüyor mu? Fan uçlarında 11–12 V var mı? | Dönmüyorsa MOSFET ve diyot bağlantısını kontrol et (AŞAMA 12). Düşük güçte dönmüyorsa `FAN_MIN_PCT` değerini artır. |
| 19 | Fan veya MOSFET çok ısınıyor. | IRLZ44N 3,3 V ile tam açılmıyor olabilir (S5). | Gücü kes. Sıcak parçaya dokunma. | Yeniden çalıştırmadan önce Adım 12.4 ve sürücü uygunluğunu uzmanla kontrol et. |
| 20 | Yan fırça dönmüyor veya zorlanıyor. | Saç sarılması veya ara parça kaydı. | Fırçayı elle çevir. Serbest dönüyor mu? | Saçı makasla kes. Ara parçayı mile yeniden oturt (AŞAMA 13). |
| 21 | Robot süpürmüyor, toz kalıyor. | Hazne dolu, filtre tıkalı veya kanal açık. | Hazneyi aç. Filtre toz kaplı mı? | Hazneyi boşalt ve filtreyi silkele (AŞAMA 19). Kanal ekini bantla kapat. |
| 22 | Pil yüzdesi gerçekten farklı görünüyor. | `BATTERY_CAL_GAIN` ayarlı değil (S3). | Multimetre ile pili ölç. Durum satırındaki `pil` değeriyle karşılaştır. | Adım 18.1 sıra 7'yi yinele. |
| 23 | Robot dolu pille kısa sürede `LOW_BATTERY` oluyor. | Hücreler zayıf veya dengesiz. | Her hücreyi ayrı ölç (pil yuvası uçlarından). Fark 0,1 V'tan çok mu? | Hücreleri değiştir. Aynı model ve aynı yaşta üç hücre kullan. |
| 24 | Şarj olmuyor. | Adaptör fişi, sigorta veya BMS koruması. | Soket uçlarında adaptör voltajı var mı? Sigorta sağlam mı? | Sigortayı değiştir. Adaptörün 12,6 V ve ortası artı olduğunu ölç (S7). |
| 25 | Telefonda `Orumcek-Robot` ağı görünmüyor. | Wi-Fi açılmadı veya kanal çakışıyor. | Seri ekranda `HATA: Wi-Fi erisim noktasi acilmadi` yazıyor mu? | Robotu EN ile yeniden başlat. `WIFI_AP_CHANNEL` değerini 1 veya 11 yap. |
| 26 | Telefon sayfası açılmıyor. | Telefon mobil veriye geçti. | Tarayıcıya `http://192.168.4.1` yaz. Açılıyor mu? | Telefonda mobil veriyi kapat. Wi-Fi ağına yeniden bağlan (AŞAMA 16). |
| 27 | Kart bilgisayarda görünmüyor (yükleme olmuyor). | USB kablosu sadece şarj kablosu veya sürücü eksik. | Başka bir kabloyla deneyince port görünüyor mu? | Veri kablosu kullan. CP2102 veya CH340 sürücüsünü kur (AŞAMA 5). |
| 28 | Robotun altından tıkırtı sesi geliyor. | Gevşek vida, sarhoş teker veya fırça kolu. | Robotu ters çevir ve tekerlekleri elle çevir. Ses nereden geliyor? | Vidayı sık. Sarhoş teker bilyesini temizle. |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 18):

- [x] Sorun tablosunda en az 20 satır var: 28 satır. Her satır belirti, olası neden, kontrol ve çözüm içerir.
- [x] Test parkuru tanımlı: kutu engeller, sandalye ayağı, yere serilen basamak taklidi.
- [x] Benzetim: `parkur` odası 15 dakikalık 25 denemede 0 düşme, 7 güvenli durma, ortalama kapsama %53. Bütün odalar: 125 deneme, 4 düşme (%3,2). Benzetim ölçütü en çok %5: GEÇTİ.
- [x] Ana program ve bütün test programları derlenir (`pio run`).
- [ ] Kalibrasyon kayıt tablosu dolu. Bunu sen ölçersin (18.1).
- [ ] Parkurda üç 15 dakikalık testte 0 siyah şerit geçişi. Bunu sen ölçersin (18.3).

Tamamsa AŞAMA 19'a geç. AŞAMA 19 bakımı ve rehberin yayınını anlatır.

## Açık noktalar

- DOĞRULANMADI: TCRT5000 modülünün mat siyah kartonu uçurum okuması. Adım 18.2 kontrolü esastır.
- DOĞRULANMADI: siyah karton gerçek bir basamaktan farklıdır. Gerçek kenarda sensör ışığı hiç geri gelmez; kartonda biraz gelir. AŞAMA 10 masa kenarı testi gerçek kenarı dener.
- Benzetim sonucu gerçek robotun sonucu değildir. Benzetim tekerlek kaymasını ve sensör gürültüsünü basit modeller. Gerçek kabul ölçütü parkur testidir.
- S3, S4 ve S5 açık soruları bu aşamada da açıktır. Sorun tablosunun 3, 19 ve 22. satırları onları kontrol eder.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| TCRT5000 kızılötesi yansıma ile çalışır; koyu ve mat yüzey az yansıtır | Veri sayfası | Vishay, TCRT5000 datasheet | Birincil kaynak; siyah kartonun davranışı DOĞRULANMADI |
| IRLZ44N kapı eşiği ve direnç değerleri 4 V ve 5 V içindir | Veri sayfası | Infineon, IRLZ44N datasheet | Birincil kaynak |
| ESP32 GPIO0, GPIO2, GPIO5 açılış ayar pinleridir | Veri sayfası | Espressif, ESP32 Series Datasheet | Birincil kaynak |
| Parkur benzetim sonuçları | Kendi hesabım | Bu proje, `firmware/robot/sim/sim.cpp` | Benzetim sonucu; gerçek robotta ölç |

Erişim tarihi: 2026-12-11.
