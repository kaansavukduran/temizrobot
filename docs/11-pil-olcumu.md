# 11 · Pil ölçümü

Bu aşamada ESP32'nin pil voltajını ölçmesini sağlarsın. İki direnç pil voltajını küçültür. ESP32 küçük voltajı ölçer ve gerçek pil voltajını hesaplar. Robot pil azalınca durur ve uyarır.

Sonuç: seri ekrandaki pil voltajı ile multimetre arasındaki fark 0,1 V'tan azdır.

Robotun neresindesin: AŞAMA 10'da uçurum ve tampon sensörlerini bağladın. Bu aşama karta iki direnç, bir kondansatör ve üç alt yüz kablosu ekler.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 11.1 · 3B | [11-pil-olcumu-3b.html](../visuals/11-pil-olcumu-3b.html) | AŞAMA 7–10 kartı hazır durur. Montaj sırası 11.1–11.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 11.1 · Pil ölçümü 3B](../visuals/png/11-pil-olcumu.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Bölücü (gerilim bölücü) | Seri bağlı iki direnç. Ortadaki noktanın voltajı, toplam voltajın sabit bir kesridir. |
| ADC (analog-dijital çevirici) | Pin voltajını sayıya çeviren devre. ESP32 GPIO32 bu işi yapar. |
| Orta düğüm | İki direncin birleştiği nokta. GPIO32 buraya bağlanır. |
| Kalibrasyon | Kodun ölçtüğü değeri multimetreyle karşılaştırıp düzeltme sayısını bulma. |
| Kazanç (gain) | Ölçümü çarpan düzeltme sayısı. Örnek: 1,012. |
| Kayma (offset) | Ölçüme eklenen düzeltme sayısı, V. |
| Geri dönüş payı (histerezis) | Durumun eşik çevresinde gidip gelmesini önleyen küçük pay. |

## Hesap

Pil voltajı 100 kΩ ve 33 kΩ arasında bölünür. GPIO32 toplamın 33/133 kesrini görür.

| Pil (VBAT) | GPIO32 |
|---|---|
| 12,6 V (tam dolu) | 3,13 V |
| 11,1 V (orta) | 2,75 V |
| 10,5 V (DUSUK eşiği) | 2,61 V |
| 9,9 V (KESME eşiği) | 2,46 V |
| 9,0 V (boş) | 2,23 V |

Kod bu hesabı tersine yapar: pin voltajı × 4,03 = pil voltajı.

## Açık soru S3 kararı

ÖNERİ (uygulandı): bölücüyü değiştirme (B4). Ölçümü iki sayıyla düzelt: kazanç ve kayma.

- Neden: ESP32 ADC'si 2,5 V üstünde doğrusal ölçmeyebilir. Tam dolu pil 3,13 V verir (DOĞRULANMADI: sapma karttan karta değişir).
- Önemli aralık 9,9–10,5 V'tur (2,46–2,61 V). Bu aralıkta ADC daha doğrudur.
- İki noktalı ayar (Adım 11.4, isteğe bağlı B noktası) bu aralığı da düzeltir.
- Etkilenen dosyalar: bu rehber, `config.h`, `firmware/robot/lib/battery`.

## Hazırlık

GEREKENLER

- Parçalar: P22 100 kΩ ×1 ve 33 kΩ ×1, P23 100 nF ×1, P28 ince kablo (kırmızı, siyah, açık yeşil), kalaylı tel.
- Aletler: A01–A07, multimetre.
- Süre: toplam 1,5 saat.

1. Güç kartının anahtarını kapat.
2. XT60'ı ayır.
3. ESP32'yi soketten çıkar.

BAŞARI KONTROLÜ

- Kartta güç yok. ESP32 kutusunda.

OLMAZSA

1. XT60 ayrılmıyorsa: iki gövdeden tut ve düz çek. Kablodan çekme.

NEDEN

Lehim sırasında kartta güç olmamalı (KD-03, KD-04).

## Adım 11.1 · Bölücü dirençleri (lehim noktası 1)

> UYARI · HV-01: Havyayı standında tut. · GZ-05: Kesilen bacak ucu sıçrayabilir, gözlük tak.

GEREKENLER

- P22 100 kΩ (kahverengi, siyah, sarı, altın), 33 kΩ (turuncu, turuncu, turuncu, altın).
- A01, A02, A05, A06, A07, multimetre.
- Süre: 25 dakika.

1. Figürde 11.1 düğmesine bas.
2. Multimetreyle 100 kΩ direnci ölç: 95–105 kΩ olmalı.
3. 33 kΩ direnci ölç: 31,4–34,6 kΩ olmalı.
4. İki değeri bir kâğıda yaz.
5. 33 kΩ direnci ESP32 soketinin arkasına, kartın sol tarafına yatır. Bacaklar arası 4 delik olsun.
6. 100 kΩ direnci aynı sıraya, 33 kΩ'un sağına yatır. İki direncin komşu bacakları yan yana iki deliğe gelsin.
7. Bacakları alt yüzden lehimle.
8. Fazla bacakları kes.

BAŞARI KONTROLÜ

- İki direnç aynı sırada, kartta düz yatar.
- Dört lehim noktası parlak.

OLMAZSA

1. Ölçülen değer çok farklıysa: renk halkalarını yeniden oku. 10 kΩ (kahverengi, siyah, turuncu) ile karıştırma.

NEDEN

Dirençlerin gerçek değeri kodun hesabını belirler. Küçük sapmayı Adım 11.4 düzeltir.

## Adım 11.2 · 100 nF kondansatör (lehim noktası 2)

> UYARI · HV-01: Havyayı standında tut.

GEREKENLER

- P23 100 nF seramik kondansatör.
- A01, A02, A06, A07.
- Süre: 10 dakika.

1. Figürde 11.2 düğmesine bas.
2. Kondansatörü 33 kΩ direncin arkasındaki sıraya tak. Bacakları 33 kΩ'un iki ucundan birer delik içeride dursun.
3. Bacakları alt yüzden lehimle.
4. Fazla bacakları kes.

BAŞARI KONTROLÜ

- Kondansatör 33 kΩ direncin arkasında durur.

OLMAZSA

1. Bacaklar delik aralığına uymuyorsa: pense ile hafifçe aç.

NEDEN

ÖNERİ: kondansatör GPIO32 ile GND arasındaki hızlı dalgalanmayı süzer. Motor gürültüsü ölçümü bozmaz. Kutupsuzdur: yönü önemli değil.

## Adım 11.3 · Alt yüz bağlantıları (lehim noktası 3)

> UYARI · KD-03: Kartta güç yok. · Kırmızı kablo VBAT taşır (12,6 V'a kadar). Bu kablo ESP32 pinine değmemeli.

GEREKENLER

- P28 ince kablo, kalaylı tel.
- A01, A02, A06, A07.
- Süre: 30 dakika.

Bağlantı tablosu:

| No | Nereden | Nereye | Renk |
|---|---|---|---|
| B01 | 33 kΩ sağ bacağı | 100 kΩ sol bacağı (orta düğüm) | Kalaylı tel |
| B02 | 100 nF sol bacağı | 33 kΩ sol bacağı (GND ucu), çapraz | Kalaylı tel |
| B03 | 100 nF sağ bacağı | 33 kΩ sağ bacağı (orta düğüm), çapraz | Kalaylı tel |
| B04 | Orta düğüm | ESP32 GPIO32 | Açık yeşil |
| B05 | 100 kΩ sağ bacağı | 470 µF artı (+) bacağı (VBAT) | Kırmızı |
| B06 | 33 kΩ sol bacağı | ESP32 GND (B sırası) | Siyah |

1. Figürde 11.3 düğmesine bas.
2. "Kartı saydam yap" düğmesine bas.
3. Kartı ters çevir.
4. B01–B03 kalay köprülerini lehimle.
5. B04–B06 kablolarını sırayla lehimle.

BAŞARI KONTROLÜ

- GPIO32 ile GND arasında multimetre yaklaşık 33 kΩ gösterir (100 kΩ yolu da paralel ölçülür: 24–26 kΩ arası da doğru).
- VBAT (470 µF artı) ile GPIO32 arasında yaklaşık 100 kΩ okunur (ESP32 takılı değilken).
- VBAT ile GND arasında bip YOK.

OLMAZSA

1. GPIO32–GND 0 Ω ise: B02 veya B03 köprüsü yanlış deliğe gidiyor. Kondansatör bacaklarını kontrol et.
2. VBAT–GPIO32 0 Ω ise: B05 kırmızı kablo orta düğüme değiyor. Hemen düzelt. Bu hata ESP32'yi bozar.

NEDEN

470 µF kondansatörün artı bacağı TB6612 VM pinine bağlıdır (AŞAMA 7). Orası VBAT'tır. Bölücü pil voltajını oradan alır (B4).

## Adım 11.4 · Kalibrasyon

> UYARI · S6: Seri ekran için USB takılıyken güç kartının 5V Dupont fişlerini header'dan çıkar. · Multimetre problarını kısa devre yapma (KD-01).

GEREKENLER

- Program: `firmware/tests/battery`. USB kablosu, multimetre (DC voltaj).
- Mümkünse tam dolu pil (12,4–12,6 V).
- Süre: 20 dakika.

1. ESP32'yi soketlere tak.
2. 5V Dupont fişlerini header'dan çıkar.
3. USB'yi tak.
4. `firmware/tests/battery` klasöründe programı yükle (`pio run -t upload`).
5. XT60'ı tak ve anahtarı aç.
6. Seri ekranı aç (115200).
7. Multimetreyi DC voltaj (20 V) ayarına getir.
8. Kırmızı probu 470 µF artı bacağına, siyah probu GND'ye değdir.
9. Multimetre değerini oku. Örnek: 12,43.
10. Seri ekrana `a12.43` yaz ve Enter'a bas.
11. Ekranın verdiği iki `#define` satırını `config.h` içine yaz.
12. Programı yeniden yükle.
13. Seri ekrandaki değeri multimetreyle yeniden karşılaştır.
14. İsteğe bağlı: pil 11 V civarına inince (robotu çalıştırarak) `b11.05` gibi ikinci noktayı gönder. Yeni iki satırı `config.h` içine yaz.

BAŞARI KONTROLÜ

- Seri ekrandaki "pil" değeri ile multimetre farkı 0,1 V'tan az.

OLMAZSA

1. Ekran "pinde voltaj yok" yazıyorsa: anahtar kapalıdır veya B04/B05 lehimi kopuktur.
2. Fark 0,3 V'tan büyükse ve kazanç 0,9–1,1 dışında çıkıyorsa: dirençlerin yerini kontrol et. 100 kΩ ile 33 kΩ yer değiştirmiş olabilir.
3. Değer çok dalgalanıyorsa (±0,1 V): 100 nF lehimini kontrol et. `BATTERY_FILTER` değerini 0,08 yap.

NEDEN

ESP32 ADC'si ve dirençler küçük sapma taşır. Kazanç bu sapmayı düzeltir. Kabul ölçütü bu adımda ölçülür.

## Adım 11.5 · Eşik testi

> UYARI · Pili gerçekten 10,5 V altına indirme. Bu test sahte bir düşüş kullanır.

GEREKENLER

- Kurulu test programı.
- Süre: 10 dakika.

1. Seri ekrana `-` gönder. Ölçüm 0,5 V düşük görünür.
2. `-` göndermeyi voltaj 10,5 V altına inene kadar tekrarla.
3. 3 saniye bekle.
4. Satır sonunda "DUSUK" yazısını gör. Kart LED'i yavaş yanıp söner.
5. `-` göndermeyi voltaj 9,9 V altına inene kadar tekrarla.
6. 3 saniye bekle.
7. "KESME" yazısını gör. LED hızlı yanıp söner.
8. `0` gönder. Sahte düşüş sıfırlanır.
9. EN düğmesine bas. Program baştan başlar ve "NORMAL" yazar.

BAŞARI KONTROLÜ

- 10,5 V altında 3 saniye sonra "DUSUK" yazar.
- 9,9 V altında 3 saniye sonra "KESME" yazar.
- "KESME" durumu EN düğmesine basana kadar kalır.

OLMAZSA

1. Durum hemen değişiyorsa: `BATTERY_CONFIRM_MS` değerini kontrol et (3000 olmalı).
2. Durum hiç değişmiyorsa: `-` komutunun "Sahte kayma" satırı yazdığını kontrol et.

NEDEN

Motor kalkarken pil voltajı bir an düşer. 3 saniyelik bekleme bu kısa düşüşü yok sayar. KESME durumundan kendiliğinden çıkış yoktur: robotu kapat ve şarj et (B6: eve dönüş yok).

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `BATTERY_CAL_GAIN` | 1,000 | Adım 11.4 ile bul ve yaz. |
| `BATTERY_CAL_OFFSET_V` | 0,00 | İki noktalı ayar yaparsan yaz. |
| `BATTERY_SAMPLES` | 32 | Değiştirme. |
| `BATTERY_FILTER` | 0,15 | Değer dalgalanıyorsa azalt. |
| `BATTERY_CONFIRM_MS` | 3000 | Değiştirme. |
| `BATTERY_HYST_V` | 0,20 | Değiştirme. |
| `BATTERY_STOP_V`, `BATTERY_CUTOFF_V` | 10,5 / 9,9 | Sabit değer (B6). Değiştirme. |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 11):

- [ ] Kod ile multimetre farkı 0,1 V'tan az.

Bu ölçütü sen ölçersin. Tamamsa AŞAMA 12'ye geç.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| ESP32 ADC 11 dB zayıflatmada yaklaşık 0–3,1 V ölçer. Önerilen doğrusal aralık daha dardır. | Resmî belge | Espressif ESP-IDF ADC belgesi | Birincil kaynak |
| `analogReadMilliVolts` fabrika ADC ayarını kullanır | Resmî belge | Espressif Arduino-ESP32 | Birincil kaynak |
| 3S Li-ion hücre başına 4,2 V dolu, 3,3 V kesme yakını | Resmî belge | Hücre üreticisi veri sayfası (kullandığın hücre) | DOĞRULANMADI, kendi hücrenin veri sayfasına bak |

Erişim tarihi: 2026-12-10.
