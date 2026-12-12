# 15 · Ana yazılım (davranış)

Bu aşamada robotun ana programını yüklersin. Robot ilk kez kendi başına sürer ve temizler. Program engelde yavaşlar, tamponda geri gider, uçurumda durur ve düşük pilde durur.

Hedef, gözetim altında 15 dakika boyunca düşmeden dolaşması, sıkışınca kurtulması ve düşük pilde durmasıdır. Bu hedefler gerçek robotta henüz doğrulanmadı.

> UYARI · Benzetimde 500 sürüşün 18’inde bir tekerlek kenarı geçti. Robotu yalnızca merdiven ve açık kenarlara erişemeyeceği, çevrili düz bir zeminde çalıştır. Gözetimsiz bırakma.

Robotun neresindesin: AŞAMA 14'te robotu birleştirdin ve her modülü monte robotta test ettin. Bu aşama modülleri tek programda birleştirir. Lehim yoktur.

[Telefon kumandası](16-telefon-sayfasi.md) da ana programla yüklenir. İlk kullanımdan önce Adım 16.1’deki Wi-Fi şifresi ayarını yap.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 14.1 · 3B | [14-ana-kart-3b.html](../visuals/14-ana-kart-3b.html) | Monte robot. Bu aşama uçurum sensörlerinin, sarhoş tekerin, yan fırçanın ve switchlerin yerini değiştirdi. Şekil yeni yerleri gösterir. |
| Şekil 13.1 · 3B | [13-govde-3b.html](../visuals/13-govde-3b.html) | Gövde parçaları. Taban plakası yeni deliklerle çizilir. |
| Kesim şablonu | [hardware/templates/sablonlar.pdf](../hardware/templates/sablonlar.pdf) | Yeni delik yerleri ile taban ve ara kat şablonu. |

![Şekil 14.1 · Monte robot, yeni yerleşim](../visuals/png/14-ana-kart-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Durum makinesi | Programın her an tek bir durumda (örnek: temizlik, kaçış) olduğu yapı. Bir olay olunca program başka duruma geçer. |
| Durum | Robotun o anki görevi. Bu rehberde büyük harfle yazılır: `IDLE`, `CLEAN_RANDOM`. |
| Manevra | Kısa, sabit hareket: geri git, ileri git veya yerinde dön. Kaçış ve uçurum durumları manevraları sırayla yapar. |
| Odometri | Robotun konumunu tekerlek enkoderlerinden hesaplama. Kayma olunca hata birikir. |
| Kenar hafızası | Programın gördüğü uçurum kenarlarını 2 dakika saklaması. Robot o kenara tekrar yaklaşınca önceden yavaşlar ve uzaklaşır. |
| Benzetim (simülasyon) | Programın bilgisayarda sanal bir odada çalıştırılması. Gerçek robotu riske atmadan hata bulur. |
| Seri ekran | Bilgisayarda robotun yazdığı satırları gösteren pencere. PlatformIO'da "Serial Monitor" adını taşır. Hız 115200. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Pinler, voltajlar, güç sırası ve parça listesi aynıdır. Değişen sadece bazı parçaların gövdedeki yeridir.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Uçurum sensörleri (P07) (113, ±34) noktasından (80, ±98) noktasına taşındı. | Benzetimde eski yerleşimle robot 100 denemenin 68'inde düştü. Sensörler sarhoş tekerin arkasındaydı ve tekerlekler kenarı sensörden önce geçiyordu. | `olculer.scad` (`UCURUM`, `UCURUM_VIDA`), `taban.scad`, `robot.js` |
| Sarhoş teker (P05) x 116 noktasından x 66 noktasına taşındı. | Teker sensörlerin arkasında kalır. Sensör kenarı görünce teker hâlâ zemindedir. | `olculer.scad` (`SARHOS`), `robot.js` |
| TCRT5000 kablo deliği (52, ±86) noktasına taşındı. | Sensörün yeni yerine en kısa yol. | `olculer.scad` (`UCURUM_KABLO`), `taban.scad`, `montaj.js` |
| Yan fırça motoru (P18) (103, 52) noktasına taşındı. | Fırça kılları sol sensörün gözüne değmez. Yatak pil yuvasına değmez. | `olculer.scad` (`FIRCA_MIL`), `robot.js`, `govde.js`, `montaj.js` |
| Tampon switchleri (P08) ±50° açısına, ön bacaklar ±27° açısına taşındı. | Yeni sensör yerine yer açar. Bacaklar yine gövde çapı içinde kalır. | `olculer.scad` (`SWITCH_A`, `BACAK_A`), `robot.js` |
| Ana program `firmware/robot` içinde. Davranış kodu `lib/behavior` modülündedir. Bu modül Arduino komutu kullanmaz. | Aynı kod hem robotta hem bilgisayardaki benzetimde çalışır. | `lib/behavior/`, `src/main.cpp` |
| Benzetim programı `firmware/robot/sim/sim.cpp`. Benzetimde toplam düşme sınırı %5. Fiziksel denemede düşmeye izin verilmez. | Gerçek robotla 100 kez merdiven denemesi güvenli değildir. Benzetim hatayı önce bulur. | `sim/sim.cpp` |
| Uçurum kenar hafızası ve iki kural eklendi. Kural 1: robot hafızadaki bir kenara 145 mm'den yakınsa yerinde dönmeden önce uzaklaşır. Kural 2: robot kenara 150 mm'den yakın ve kenara doğru gidiyorsa bunu uçurum sayar. | Benzetimde kenara paralel gelen robot dönerken tekerleği boşluğa düşürüyordu. Kurallar bu düşmeleri azalttı. | `behavior.cpp`, `config.h` (`CLIFF_*`) |
| Eşik ve hız değerleri `config.h` sonundaki AŞAMA 15 bölümündedir. | B6 kuralı: sayılar sadece `config.h` içinde durur. | `include/config.h` |

Bu değişiklik AŞAMA 13 ve 14 dosyalarını etkiler. Taban plakasını önceden bastıysan veya kestiysen yeni şablonla yenisini yap. Eski plakada sensör ve teker delikleri yanlış yerdedir. Yeni şablon: `hardware/templates/sablonlar.pdf`. Yeni STL dosyaları: `hardware/stl/`.

## Dosyalar

| Dosya | Görev |
|---|---|
| `firmware/robot/platformio.ini` | Ana programın derleme ayarı. |
| `firmware/robot/src/main.cpp` | Sensörleri okur, davranış modülünü çağırır, motorlara ve temizliğe komut verir, seri ekrana yazar. |
| `firmware/robot/lib/behavior/behavior.h`, `behavior.cpp` | Durum makinesi, manevralar, odometri, kenar hafızası, LED kodu. |
| `firmware/robot/include/config.h` | AŞAMA 15 hız, süre ve mesafe değerleri. |
| `firmware/robot/sim/sim.cpp` | Bilgisayarda benzetim. Robotta çalışmaz. |

## Durumlar ve LED kodu

Güvenlik önceliği (B6): uçurum > tampon > düşük pil > engel > temizlik.

| Durum | Ne yapar | Kart LED'i (GPIO2) | Çıkış |
|---|---|---|---|
| `IDLE` | Bekler. Motorlar, fan ve fırça kapalı. | 2 saniyede bir kısa çakar. | BOOT → `CLEAN_RANDOM` |
| `CLEAN_RANDOM` | Düz gider ve temizler. Önde engel 350 mm'den yakınsa yavaşlar. Engelde açık tarafa 60–150° döner. | Sürekli yanar. | 20–40 s sonra yanda duvar varsa → `WALL_FOLLOW` |
| `WALL_FOLLOW` | Yan sensörle duvarı izler. Duvar 2,5 s kaybolursa yay çizer. | Sürekli yanar. | 20 s sonra → `CLEAN_RANDOM` |
| `ESCAPE` | Tampon veya sıkışma: geri gider ve döner. Art arda kaçışta dönüş büyür. | Hızlı yanıp söner. | Manevra bitince → `CLEAN_RANDOM` |
| `CLIFF_BACKOFF` | Uçurum: hemen durur, geri gider, ters yöne 130–200° döner. | Hızlı yanıp söner. | Manevra bitince → `CLEAN_RANDOM` |
| `LOW_BATTERY` | Pil 10,5 V altında: durur ve uyarır. | Saniyede bir yanıp söner. | Şarjdan sonra → `IDLE` |
| `STOP` | Kalıcı dur. Nedenler: pil 9,9 V altında, uçurumdan 4 denemede çıkamadı, 30 s içinde 10 kaçış (sıkıştı). | 3 kısa çakma, sonra ara. | Sadece EN (reset) düğmesi |

Seri ekran komutları: `b` başlatır, `d` durdurur. BOOT düğmesi aynı işi yapar.

## Hazırlık

> UYARI · Lityum pil: hücreleri sadece AŞAMA 14 testleri geçtiyse tak. Robot ilk kez kendi başına sürer. Merdiven, balkon ve masa kenarı olan odada ilk testi yapma.

- AŞAMA 14 montaj testi altı satırda GECTI yazmalı.
- Pil dolu olmalı: 12,0 V üstü.
- Boş bir oda seç. Yerde kablo, çorap ve ince halı bırakma.
- Merdiven, basamak ve balkon girişlerini robotun itemeyeceği sağlam bir engelle kapat. Sensörlere tek başına güvenme.

## Adım 15.1 · Ana programı yükle

> UYARI · Kod yüklerken anahtarı kapat (S6).

GEREKENLER

- Monte robot, USB kablo, bilgisayar (VS Code + PlatformIO).
- Süre: 10 dakika.

1. Anahtarı kapat.
2. USB kablosunu ESP32'ye tak.
3. VS Code'da `firmware/robot` klasörünü aç.
4. PlatformIO ile programı yükle (Upload).
5. Seri ekranı aç (115200).
6. ESP32 üstündeki EN düğmesine bas.

BAŞARI KONTROLÜ

- Seri ekranda `== Orumcek Temizlik Robotu (ASAMA 15) ==` satırı görünür.
- `Mesafe sensoru: 3/3 calisiyor` satırı görünür.
- Kart LED'i 2 saniyede bir kısa çakar (`IDLE`).

OLMAZSA

1. Yükleme başlamıyorsa: BOOT düğmesini basılı tut, "Connecting..." yazınca bırak.
2. `3/3` yerine daha az sensör yazıyorsa: AŞAMA 9 testini yükle ve eksik sensörü bul. Ana programı eksik sensörle kullanma. Eksik sensör "engel yok" okur.
3. Seri ekranda anlamsız karakter varsa: hızı 115200 yap.

NEDEN

Ana program bütün modülleri birlikte çalıştırır. İlk satırlar her modülün açıldığını gösterir.

## Adım 15.2 · Tekerlekler havada ilk çalıştırma

> UYARI · Tekerlekler ve yan fırça döner. Parmağını tekerleğe ve fırçaya yaklaştırma.

GEREKENLER

- Robotu tekerlekler havada kalacak biçimde tutan kutu.
- Süre: 10 dakika.

1. USB kablosunu çıkar.
2. Robotu kutunun üstüne koy. Tekerlekler ve fırça havada kalsın.
3. Anahtarı aç.
4. USB kablosunu tekrar tak ve seri ekranı aç.
5. BOOT düğmesine bir kez bas.
6. Seri ekranda `durum: CLEAN_RANDOM` satırını bekle.
7. Robotu kutuyla birlikte havaya kaldır. Uçurum sensörleri boşluk görsün.
8. Seri ekranda durumu oku.
9. Robotu kutuya geri koy.
10. Tamponun sol köşesine bastır.
11. BOOT düğmesine tekrar bas.

BAŞARI KONTROLÜ

- 5. adımdan sonra iki tekerlek ileri döner. Fan ve fırça çalışır. LED sürekli yanar.
- 7. adımda iki tekerlek hemen durur. Seri ekranda `CLIFF_BACKOFF` görünür. Sensörler boşluk görmeye devam ederse 4 denemeden sonra `STOP` ve `ucurumdan cikamadi` görünür.
- 10. adımda seri ekranda `ESCAPE` görünür. Tekerlekler önce geri, sonra ters yönde döner.
- 11. adımda motorlar, fan ve fırça durur. Durum `IDLE` olur.

OLMAZSA

1. Tekerlekler geri dönüyorsa: AŞAMA 14.6 OLMAZSA 3'ü uygula. Motorun iki kablosunu yer değiştir.
2. Uçurumda tekerlek durmuyorsa: seri ekrandaki `ucurum` değerine bak. Havada `11` yazmalı. Yazmıyorsa TCRT5000 ayar vidasını AŞAMA 10'daki gibi ayarla.
3. `STOP` durumundan çıkmak için EN düğmesine bas. Bu bilinçli bir tasarımdır.

NEDEN

Robot yerde ilk kez sürmeden önce her güvenlik kuralını havada denersin. Hata varsa robot düşmez, çarpmaz.

## Adım 15.3 · Yerde ilk sürüş

> UYARI · İlk sürüşte robotun yanında dur. Kenar, merdiven veya basamak varsa önüne engel koy.

GEREKENLER

- Boş oda, en az 2 × 2 m.
- Süre: 10 dakika.

1. Robotu odanın ortasına koy. Ön tarafı boş alana baksın.
2. BOOT düğmesine bas.
3. Robotun bir duvara yaklaşmasını izle.
4. Elini robotun önüne 20 cm uzağa tut.
5. Robotun yanına bir sandalye bacağı koy.
6. 5 dakika izle.
7. BOOT düğmesine bas ve robotu durdur.

BAŞARI KONTROLÜ

- Duvara yaklaşırken robot yavaşlar. Duvara çarpmadan veya hafif çarpıp döner.
- Elini görünce yavaşlar ve açık tarafa döner.
- Sandalye bacağına çarparsa geri gider ve döner. Takılı kalmaz.
- 5 dakikada en az bir kez `WALL_FOLLOW` durumuna geçer ve duvarı izler.

OLMAZSA

1. Robot çok hızlıysa: `config.h` içinde `CRUISE_SPEED` değerini 45'ten 35'e indir ve programı yeniden yükle.
2. Robot duvardan uzak duruyorsa: `TOF_SLOW_MM` değerini 350'den 250'ye indir.
3. Robot duvar izlerken duvara sürtünüyorsa: `WALL_KP` değerini 0,15'ten 0,10'a indir.
4. Robot dar yerde sık sık `STOP` ve `sikisti` yazıyorsa: `ESCAPE_LIMIT` değerini 10'dan 15'e çıkar.

NEDEN

Gerçek zemin, gerçek motor ve gerçek sensör benzetimden farklıdır. Bu adım ayar sayılarını kendi robotuna göre bulur.

## Adım 15.4 · 15 dakikalık kabul testi

> UYARI · Lityum pil: testten önce pili şarj et. Test boyunca odadan çıkma.

GEREKENLER

- Mobilyalı bir oda. Merdiven veya basamak varsa önüne engel.
- Saat veya telefon zamanlayıcısı.
- Süre: 20 dakika.

1. Pili şarj et. Seri ekranda pil 12,0 V üstü olmalı.
2. Robotu odanın ortasına koy.
3. BOOT düğmesine bas ve zamanlayıcıyı başlat.
4. Robotun bir dar köşeye girmesini bekle. Girmezse robotu sandalye ayakları arasına koy.
5. 15 dakika izle.
6. Robot takılıp kalırsa süreyi ve yeri yaz.
7. 15 dakikada BOOT düğmesine bas.
8. Seri ekrandaki son satırdan `kurtulma` ve `ucurum` sayılarını yaz.

BAŞARI KONTROLÜ

- 15 dakika boyunca robot hiçbir yerden düşmez.
- Robot her sıkışmadan kendi kurtulur. Sen elle müdahale etmezsin.
- Robot odanın büyük bölümünden geçer.

OLMAZSA

1. Robot bir kenardan düştüyse veya tekerleği boşluğa indiyse: testi durdur. O kenarı engelle kapat. Sensör yüksekliğini ve ayar vidasını AŞAMA 10'daki gibi kontrol et.
2. Robot aynı köşede 3 kez `STOP` olduysa: o köşedeki engelin yüksekliğine bak. Tampon altından geçen alçak engel (örnek: kanepe ayağı arası) robotu sıkıştırır. Engeli kaldır veya kapat.
3. Robot sık sık aynı alanda dönüyorsa: `RANDOM_MIN_MS` değerini 20000'den 30000'e çıkar.

NEDEN

Bu PLAN.md kabul ölçütüdür. Kısa test, uzun çalışmadaki hataları göstermez.

## Adım 15.5 · Düşük pil testi

> UYARI · Lityum pil: 3S pili 9,0 V altına indirme. Program 9,9 V altında motorları kapatır. Pili bu değerde bırakma, hemen şarj et.

GEREKENLER

- Yarı boş pil veya 15.4 sonrası pil.
- Süre: pilin boşalmasına bağlı, 30–90 dakika.

1. Robotu boş odada başlat.
2. Seri ekranda pil voltajını izle.
3. `durum: LOW_BATTERY` satırını bekle.
4. Pil voltajını yaz.
5. Robotu şarj et.

BAŞARI KONTROLÜ

- Pil 10,5 V altına inince robot durur. Seri ekranda `pil 10,5 V altinda. Robotu sarj et.` yazar.
- LED saniyede bir yanıp söner.
- Robot `LOW_BATTERY` durumunda BOOT düğmesiyle tekrar başlamaz.

OLMAZSA

1. Robot 10,5 V üstünde duruyorsa: AŞAMA 11 kalibrasyonunu tekrarla. Multimetre ile pil voltajını ölç ve seri ekrandaki değerle karşılaştır.
2. Robot 10,5 V altında hâlâ sürüyorsa: hemen anahtarı kapat. AŞAMA 11 testini yükle ve ölçümü kontrol et.

NEDEN

Pil çok boşalırsa hücre zarar görür. Program pil koruma kartından (BMS) önce durur.

## Benzetim (isteğe bağlı)

Benzetim ana programın davranış kodunu bilgisayarda sanal odalarda çalıştırır. Robotu kullanmak için gerekmez. Ayar sayılarını değiştirdikten sonra güvenliği kontrol etmek için kullanılır.

GEREKENLER

- Linux veya macOS bilgisayar, `g++` derleyici. Windows'ta WSL.
- Süre: 5 dakika.

1. Terminali aç ve `firmware/robot/sim` klasörüne gir.
2. Bu komutu çalıştır:

   ```
   g++ -O2 -std=c++17 -I ../include -I ../lib/behavior sim.cpp ../lib/behavior/behavior.cpp -o sim
   ```

3. Hızlı deneme için `./sim`, aşağıdaki genişletilmiş test için `./sim 15 100` komutunu çalıştır.
4. Son iki satırı oku.

BAŞARI KONTROLÜ

- Son satır `SONUC: GECTI (dusme orani <= %5)` yazar.

OLMAZSA

1. `g++` bulunamazsa: derleyiciyi kur (Ubuntu: `sudo apt install g++`).
2. `SONUC: KALDI` yazıyorsa: son değiştirdiğin `config.h` sayısını geri al.

NEDEN

Varsayılan test beş odada 25’er sürüşü kapsar. Genişletilmiş testte her odada 100 farklı başlangıçla en çok 15 dakika sürüş denenir. Modelde herhangi bir tekerleğin temas noktası boşluğa geçerse deneme düşme olarak kaydedilir.

## Benzetim sonuçları

12 Aralık 2026 tarihinde `./sim 15 100` çalıştırıldı. Her satır 100 denemeyi gösterir.

| Ortam | Düşme | Güvenli durma | Ortalama kapsama |
|---|---|---|---|
| Salon | 3 | 8 | %74,0 |
| Koridor | 3 | 0 | %87,7 |
| Basamak | 6 | 17 | %77,9 |
| Dar alan | 0 | 1 | %53,5 |
| Test parkuru | 6 | 28 | %53,7 |

Toplam 500 denemede 18 düşme (%3,6) ve 54 güvenli durma görüldü. Ortalama kapsama %69 oldu. Basamak ve parkurda ayrı ayrı %6 düşme görüldü. Toplam için belirlenen %5 sınırının altında kalmak gerçek kullanım güvenliğini kanıtlamaz.

Düşme görülen 18 denemeyi aynı ayarlarla tekrar çalıştırdık. 11’inde sol, 7’sinde sağ sürüş tekerleği kenarı geçti. 17’si normal sürüşte, biri geri çekilme sırasında oldu. Geri çekilme örneğini bilgisayarda `SIMDBG=1 ODA=parkur TOHUM=63 ./sim` ile inceleyebilirsin.

Masa üstü senaryosunda 100 denemede 25 düşme oldu. Bu senaryo toplamın dışında tutuldu. Robotu masa üstünde çalıştırma.

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 15):

- [x] B6 durum makinesi uygulandı. `pio run` başarılı.
- [x] Benzetimde 500 denemede düşme oranı %3,6. Toplam için sınır %5.
- [ ] 15 dakika boyunca robot düşmüyor. Bunu sen ölçersin (15.4).
- [ ] Sıkışınca robot kendini kurtarıyor. Bunu sen ölçersin (15.3, 15.4).
- [ ] Düşük pilde robot duruyor. Bunu sen ölçersin (15.5).

Tamamsa AŞAMA 16'ya geç. AŞAMA 16 telefondan kontrol sayfası ekler.

## Açık noktalar

- DOĞRULANMADI: benzetim gerçek robotu tam temsil etmez. Zemin kayması, sensör gecikmesi ve parlak zemin yansıması benzetimde basittir. 15.4 testi esastır.
- DOĞRULANMADI: kenara çok dar açıyla (kenarın dikine göre yaklaşık 81°'den fazla) gelen robot tekerleğini boşluğa indirebilir. Benzetimdeki düşmelerin çoğu bu durumdur. Merdiven ağzını her kullanımda kapat.
- DOĞRULANMADI: hafızada olmayan bir kenarın yanında yerinde dönüş risklidir. Kenar hafızası 2 dakika sonra silinir.
- DOĞRULANMADI: yan fırça çapı. Hesap 88 mm çaplı fırçaya göre yapıldı. Fırçan 90 mm'den büyükse kılları 45 mm boya kısalt. Uzun kıl sol sensörün önünden geçer ve yanlış uçurum okutur.
- Şekil 1.1 (robot anatomisi) ve AŞAMA 1 düz figürü eski bacak açılarını (±50°) gösterir. Ölçü kaynağı `hardware/cad/olculer.scad` dosyasıdır.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| Düşme oranları, kapsama, eski ve yeni yerleşim karşılaştırması | Kendi benzetimim | Bu proje, `firmware/robot/sim/sim.cpp` | Benzetim sonucu; gerçek robotta ölç |
| 3S Li-ion hücre başına güvenli alt sınır yaklaşık 3,0 V (pil 9,0 V) | Veri sayfası | 18650 hücre üreticilerinin veri sayfaları | Birincil kaynak; değer modele göre değişir |
| GPIO0 BOOT düğmesi ve GPIO2 kart LED'i | Veri sayfası | Espressif, ESP32 Series Datasheet; DevKit V1 şeması | Birincil kaynak |

Erişim tarihi: 2026-12-11.
