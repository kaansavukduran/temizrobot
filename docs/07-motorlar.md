# 07 · Tekerlek motorları

Bu aşamada kontrol kartını kurmaya başlarsın. ESP32 (P01) ve motor sürücü TB6612 (P02) ikinci pertinaksa (P25) yerleşir. İki tekerlek motoru (P03) bu karta bağlanır.

Sonuç: BOOT düğmesine basınca iki tekerlek sırayla ileri, geri, sola ve sağa döner.

Robotun neresindesin: AŞAMA 6'da güç kartını kurdun. Bu kart robotun "beyin" kartıdır. AŞAMA 8–12 bu karta yeni parçalar ekler. AŞAMA 14'te iki kart gövdeye vidalanır.

Motorlar masada denenir. Gövdeye takmadan önce [motor yataklarını ve kayışları](../baski/#G6) kontrol et.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 7.1 · 3B | [07-motorlar-3b.html](../visuals/07-motorlar-3b.html) | Kontrol kartı, iki motor ve test standı. Montaj sırası 7.1–7.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 7.1 · Tekerlek motorları 3B](../visuals/png/07-motorlar.png)

Figürü kullan:

1. Bir adım düğmesine bas (7.1–7.5).
2. Bir parçaya tıkla. Parçanın yanında bilgi balonu açılır. Balonda parçanın görevi görünür.
3. "Kartı saydam yap" düğmesine bas. Kartın altındaki kablolar görünür.
4. "Parçala" düğmesine bas veya E tuşuna bas.
5. 7.5 adımında "Adımları oynat" düğmesine bas. Tekerleklerin dönüş yönünü izle.

## Terimler

| Terim | Anlamı |
|---|---|
| Motor sürücü | ESP32'nin zayıf sinyalini motorun güçlü akımına çeviren kart (P02). |
| PWM | Darbe genişlik modülasyonu: gücü çok hızlı aç-kapa ile ayarlama yöntemi. Açık kalma oranı hızı belirler. |
| PWM tavanı | Motora giden en büyük PWM değeri. `config.h` içinde `MOTOR_PWM_MAX`. Değer 0–255 arasıdır. |
| AIN1, AIN2 | Sol motorun yön pinleri. Biri açık, diğeri kapalıysa motor döner. |
| PWMA, PWMB | Sol ve sağ motorun hız pinleri. |
| STBY | Bekleme pini. 3V3'e bağlıysa sürücü çalışır. |
| VM | Motor gücü girişi. VBAT buraya gelir. |
| VCC | Sürücünün mantık beslemesi: 3,3 V. |
| AO1, AO2, BO1, BO2 | Motor çıkışları. Sol motor A çıkışına, sağ motor B çıkışına bağlanır. |
| Rampa | Hızı birden değil, adım adım değiştirme. Ani akım darbesini önler. |
| Alt yüz | Pertinaksın lehim yapılan, parça olmayan yüzü. |

## Hazırlık

GEREKENLER

- Parçalar: P01, P02, P03 ×2, P04 ×2, P23 ×2, P24 ×1, P25 (ikinci kart), P26, P27, P28, P30 ×4.
- Aletler: A01–A09.
- Ev malzemesi: test standı (3 cm yüksekliğinde kitap veya karton kutu), kâğıt bant, kalem.
- Süre: toplam 3–4 saat.

1. AŞAMA 6'daki güç kartının anahtarını kapat.
2. XT60 fişini ayır.
3. İkinci pertinaksın dört köşesine aralık parçalarını vidala.
4. Test standının üstüne kalemle "ÖN" yazan bir ok çiz.

BAŞARI KONTROLÜ

- Güç kartında XT60 ayrık.
- Pertinaks dört aralık parçası üstünde düz durur.

OLMAZSA

1. Kart sallanırsa: aralık parçalarının boyunu kontrol et.

NEDEN

XT60 ayrıkken karta güç gelmez (KD-04). ÖN oku, "ileri" yönünü gösterir.

## Adım 7.1 · Motor kabloları ve kondansatör (lehim noktası 1)

> UYARI · HV-01: Havyayı her zaman standında tut. · GZ-01: Lehim yaparken koruyucu gözlük tak. · Motor ucuna 3 saniyeden uzun ısı verme: ucun plastiği erir.

GEREKENLER

- P03 motor ×2, P23 100 nF kondansatör ×2, P28 kablo (24 AWG kırmızı ve siyah, 4 × 20 cm), P04 tekerlek ×2.
- A01, A02, A03, A05, A07.
- Süre: 40 dakika.

1. Figürde 7.1 düğmesine bas.
2. Motorun arka ucundaki iki motor pedini bul. Pedlerin adı genelde M1 ve M2'dir.
3. Kabloların uçlarını 3 mm soy ve kalayla.
4. Kırmızı kabloyu M1 pedine lehimle.
5. Siyah kabloyu M2 pedine lehimle.
6. Kondansatörün bacaklarını 5 mm'ye kes.
7. Kondansatörü M1 ile M2 arasına lehimle.
8. Aynı işi ikinci motorda tekrarla.
9. Tekerlekleri motor millerine bastırarak tak.
10. Motorları standa koy: miller dışa, enkoder uçları ortaya baksın.
11. Motorları kâğıt bantla standa sabitle. Tekerlekler havada kalmalı.

BAŞARI KONTROLÜ

- Her motorda kırmızı ve siyah kablo uçları arasında multimetre 2–100 Ω arası gösterir.
- Tekerlekler elle çevrilince masaya değmez.

OLMAZSA

1. Direnç sonsuz ise: lehim pede tutmamış. Yeniden lehimle.
2. Direnç 0 Ω ise: lehim iki pedi birleştirmiş. Fazla lehimi lehim pompası veya fitil ile al.
3. Motorda pedler görünmüyorsa: motor 6 telli bir kabloyla gelmiş olabilir. Kablodaki M1 ve M2 tellerini kullan. DOĞRULANMADI: tel renkleri satıcıya göre değişir.

NEDEN

100 nF kondansatör motorun elektrik gürültüsünü yutar. Gürültü ESP32'yi yeniden başlatabilir.

## Adım 7.2 · ESP32 soketleri, TB6612 ve 5V header (lehim noktası 2)

> UYARI · HV-01: Havyayı standında tut. · GZ-05: Kesilen pin uçları göze sıçrayabilir, gözlük tak.

GEREKENLER

- P26 dişi soket ×2 (19 pin), P01 ESP32, P02 TB6612 (pinleri ile), P27 2 pinli erkek header.
- A01, A02, A03, A05.
- Süre: 50 dakika.

1. Figürde 7.2 düğmesine bas.
2. Dişi soketleri ESP32'nin pinlerine tak.
3. ESP32'yi soketleriyle birlikte pertinaksa yerleştir. USB ucu kartın sol kenarına baksın.
4. Kartı ters çevir.
5. Her sıranın ilk ve son pinini lehimle.
6. Kalan 34 pini lehimle.
7. ESP32'yi soketlerden çıkar ve kutusuna koy.
8. TB6612 kartını figürdeki yere yerleştir: kontrol pinleri ESP32'ye baksın.
9. TB6612'nin 16 pinini alt yüzden lehimle.
10. 2 pinli header'ı ESP32 soketinin 5V ucunun önüne lehimle.

BAŞARI KONTROLÜ

- 38 soket pini, 16 TB6612 pini ve 2 header pini parlak koni lehimle bağlı.
- Yan yana iki pin arasında multimetre bip VERMEZ. Her sırayı kontrol et.

OLMAZSA

1. İki pin arası bip veriyorsa: lehim köprüsü var. Havyayı köprüye değdir ve fazla lehimi sil.
2. ESP32 soketlere zor giriyorsa: soket sıraları eğik lehimlenmiş. Bir sıranın lehimini ısıt ve ESP32 takılıyken düzelt.

NEDEN

ESP32 sokete takılır, lehimlenmez. Kart bozulursa değiştirebilirsin. ESP32'yi soket lehimlerken takılı tutmak, iki sıranın arasını doğru yapar.

## Adım 7.3 · Alt yüz kabloları (lehim noktası 3)

> UYARI · KD-03: Bu adımda kartta güç yok. Güç kartının XT60'ı ayrık kalsın.

GEREKENLER

- P28 ince kablo (24–26 AWG): sarı, mavi, yeşil, turuncu, siyah, kırmızı.
- A01, A02, A06, A07.
- Süre: 60 dakika.

Bağlantı tablosu (alt yüz). Pinlerin adını kartların üstündeki yazıdan oku.

| No | ESP32 pini | TB6612 pini | Renk |
|---|---|---|---|
| K01 | GPIO27 | PWMA | Sarı |
| K02 | GPIO26 | AIN2 | Mavi |
| K03 | GPIO25 | AIN1 | Yeşil |
| K04 | GPIO14 | BIN1 | Yeşil |
| K05 | GPIO13 | BIN2 | Mavi |
| K06 | GPIO23 | PWMB | Sarı |
| K07 | 3V3 | STBY | Turuncu |
| K08 | STBY | VCC | Turuncu |
| K09 | GND | GND (kontrol sırası) | Siyah |
| K10 | 5V header sol pini | ESP32 5V (VIN) | Kırmızı |
| K11 | 5V header sağ pini | ESP32 GND | Siyah |

1. Figürde 7.3 düğmesine bas.
2. "Kartı saydam yap" düğmesine bas. Kabloların yolunu gör.
3. Kartı ters çevir.
4. K01 kablosunu ölç ve kes. Kablo iki pin arasından 1 cm uzun olsun.
5. Kablonun iki ucunu 3 mm soy ve kalayla.
6. Bir ucu ESP32 soketinin GPIO27 pinine lehimle.
7. Diğer ucu TB6612'nin PWMA pinine lehimle.
8. K02–K11 için 4–7. maddeleri tekrarla.
9. Her kabloyu bitirince tabloda işaretle.

BAŞARI KONTROLÜ

- Tablodaki her satırda iki uç arasında bip VAR.
- Komşu pinler arasında bip YOK.
- 3V3 ile GND arasında bip YOK.

OLMAZSA

1. Bip yoksa: lehimi ısıt ve yeniden lehimle.
2. Komşu pin bip veriyorsa: kablonun açık ucu komşu pine değiyor. Ucu kısalt.
3. 3V3 ile GND bip veriyorsa: bir kablo yanlış pine gitmiş. Tabloyu satır satır yeniden ölç.

NEDEN

GPIO pinleri yön ve hız sinyalini taşır. STBY 3V3'e bağlı olunca sürücü her zaman açıktır (B5). Kesişen iki kablo üst üste geçebilir, çünkü kablolar yalıtımlıdır.

## Adım 7.4 · Güç ve motor bağlantıları (lehim noktası 4)

> UYARI · KD-03: Kablo bağlarken anahtar kapalı. · KD-04: XT60 ayrık. · KD-09: Kırmızı sadece artı, siyah sadece eksi. · 470 µF kondansatör kutupludur: şeritli bacak GND'ye gider. Ters takılırsa ısınır ve patlayabilir.

GEREKENLER

- P24 470 µF kondansatör, P28 18 AWG kırmızı ve siyah kablo (2 × 25 cm), kalaylı tel (kesilmiş direnç bacağı olur).
- A01, A02, A06, A07.
- Süre: 40 dakika.

1. Figürde 7.4 düğmesine bas.
2. 470 µF kondansatörü TB6612'nin VM pinine yakın tak.
3. Kondansatörün artı bacağını alt yüzde VM pinine lehimle.
4. Şeritli (eksi) bacağını alt yüzde TB6612 GND pinine lehimle.
5. Güç kartının VBAT barasından 18 AWG kırmızı kabloyu VM pininin arkasındaki deliğe lehimle.
6. Güç kartının GND barasından 18 AWG siyah kabloyu GND pininin arkasındaki deliğe lehimle.
7. Alt yüzde her deliği kalaylı telle kendi TB6612 pinine bağla.
8. Sol motorun kırmızı kablosunu AO1 deliğine lehimle.
9. Sol motorun siyah kablosunu AO2 deliğine lehimle.
10. Sağ motorun kırmızı kablosunu BO1 deliğine lehimle.
11. Sağ motorun siyah kablosunu BO2 deliğine lehimle.
12. Dört motor deliğini alt yüzde kalaylı telle kendi pinine bağla.
13. Güç kartının 5 V Dupont fişlerini 5V header'ına tak: kırmızı sol, siyah sağ.

BAŞARI KONTROLÜ

- VM ile GND arasında bip YOK (kondansatör kısa bir bip verebilir, sonra susar).
- AO1 ile sol motorun kırmızı ucu arasında bip VAR.
- 5V header sol pini ile ESP32 soketinin 5V pini arasında bip VAR.

OLMAZSA

1. VM ile GND arası sürekli bip veriyorsa: kısa devre var. Kondansatör bacaklarını ve kalaylı telleri kontrol et.

NEDEN

470 µF kondansatör motor kalkarken VBAT'taki ani düşüşü doldurur. Böylece ESP32 yeniden başlamaz.

## Adım 7.5 · Programı yükle ve test et

> UYARI · S6: Kod yüklerken güç kartının anahtarı kapalı olsun. · Tekerlekler havada olmalı. · Saçını ve kabloları tekerlekten uzak tut.

GEREKENLER

- Bilgisayar, VS Code ve PlatformIO (AŞAMA 5), USB kablosu.
- Program: `firmware/tests/motors`.
- Süre: 20 dakika.

1. ESP32'yi soketlere tak. USB ucu kartın sol kenarına baksın.
2. Güç kartının anahtarının kapalı olduğunu kontrol et.
3. VS Code'da `firmware/tests/motors` klasörünü aç.
4. Programı yükle (PlatformIO → Upload).
5. USB kablosunu çıkar.
6. XT60'ı tak.
7. Anahtarı aç.
8. LED'in yavaş yanıp söndüğünü gör.
9. ESP32 üstündeki BOOT düğmesine bir kez bas.
10. Her hareketi ÖN okuna göre izle.

Beklenen hareketler (her biri 2 saniye):

| Sıra | Hareket | Sol tekerlek üst yüzü | Sağ tekerlek üst yüzü |
|---|---|---|---|
| 1 | İleri | ÖN'e gider | ÖN'e gider |
| 2 | Geri | Arkaya gider | Arkaya gider |
| 3 | Sola dön | Arkaya gider | ÖN'e gider |
| 4 | Sağa dön | ÖN'e gider | Arkaya gider |

BAŞARI KONTROLÜ

- Her iki motor iki yönde döner.
- "İleri" adımında iki tekerleğin üst yüzü ÖN okuna doğru gider.
- Test bitince iki motor durur. LED yeniden yavaş yanıp söner.

OLMAZSA

1. Bir tekerlek "ileri" adımında geri dönüyorsa: anahtarı kapat. `config.h` içinde o motorun ayarını 1 yap: sol için `MOTOR_L_INVERT`, sağ için `MOTOR_R_INVERT`. Programı yeniden yükle.
2. Sol ve sağ yer değiştirmişse: sol motor kablolarını B çıkışına, sağ motoru A çıkışına bağlamışsın. Kabloları yer değiştir.
3. Hiçbir motor dönmüyorsa: VM ile GND arasını ölç (9,0–12,6 V olmalı). STBY pininde 3,3 V ölç.
4. Motor çok hızlı dönüyorsa: `MOTOR_PWM_MAX` değerini düşür (örnek: 150).
5. Motor kalkınca ESP32 yeniden başlıyorsa: 470 µF kondansatörün yerini ve kutbunu kontrol et.
6. Motor vızıldıyor ama dönmüyorsa: `MOTOR_TEST_SPEED` değerini 80 yap.

İsteğe bağlı: seri ekranla test. Anahtar kapalıyken USB'yi tak, seri ekranı aç ve `w`, `s`, `a`, `d`, `x` harflerini gönder. Motorlar bu durumda dönmez, çünkü VM'de güç yoktur. Sadece yazılar görünür. ÖNERİ: motor gücüyle seri ekranı birlikte kullanma (S6).

NEDEN

Bu test her motoru iki yönde dener. Yön hatası şimdi bulunursa ana yazılım (AŞAMA 15) doğru çalışır.

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `MOTOR_PWM_MAX` | 200 | Robot çok hızlıysa düşür, yavaşsa artır (en çok 255). |
| `MOTOR_L_INVERT` | 0 | Sol tekerlek "ileri"de geri dönüyorsa 1 yap. |
| `MOTOR_R_INVERT` | 0 | Sağ tekerlek "ileri"de geri dönüyorsa 1 yap. |
| `MOTOR_TEST_SPEED` | 60 | Motor testte dönmüyorsa artır. |

## Bu aşamanın sonu

Kabul ölçütleri (PLAN.md AŞAMA 7):

- [ ] Her iki motor iki yönde dönüyor.
- [ ] "İleri" komutunda iki tekerlek de ileri dönüyor.

Bu iki ölçütü sen gözlersin. İkisi de tamamsa AŞAMA 8'e geç.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| TB6612FNG doğruluk tablosu (IN1/IN2/PWM) ve STBY davranışı | Üretici veri sayfası | Toshiba | Birincil kaynak; kartın pin sırası DOĞRULANMADI |
| ESP32 LEDC PWM komutları (ledcAttach, ledcWrite) | Resmî belge | Espressif Arduino-ESP32 | Birincil kaynak |
| Pin haritası | Proje kararı | PLAN.md B5 | Proje içi karar |

Erişim tarihi: 2026-12-10.
