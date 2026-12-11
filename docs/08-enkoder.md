# 08 · Enkoder ve düz gitme

Bu aşamada iki tekerleğin enkoderlerini kontrol kartına bağlarsın. Enkoder, tekerleğin kaç derece döndüğünü sayar. ESP32 bu sayıyla iki tekerleği aynı hızda tutar ve robot düz gider.

Sonuç: robot geçici bir karton şase üstünde 2 m düz gider. Sapma 10 cm'den azdır.

Robotun neresindesin: AŞAMA 7'de motorları kontrol kartına bağladın. Bu aşama aynı karta iki direnç ve altı kablo ekler.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 8.1 · 3B | [08-enkoder-3b.html](../visuals/08-enkoder-3b.html) | AŞAMA 7 kartı hazır durur. Montaj sırası 8.1–8.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 8.1 · Enkoder 3B](../visuals/png/08-enkoder.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Enkoder | Motor milinin dönüşünü elektrik darbesine çeviren küçük kart. N20 motorun arka ucundadır. |
| Darbe | Sinyalin 0 V'tan 3,3 V'a çıkışı. Her darbe tekerleğin küçük bir dönüşüdür. |
| A sinyali (C1) | Enkoderin birinci çıkışı. Bu robot sadece A sinyalini sayar. |
| Tur başı darbe | Tekerlek bir tam tur dönünce gelen darbe sayısı. `config.h` içinde `ENC_PULSES_PER_REV`. |
| Çekme direnci (pull-up) | Pini boşta 3,3 V'ta tutan direnç. GPIO34 ve GPIO36 iç çekme direnci içermez (S2). |
| Kesme (interrupt) | ESP32'nin her darbede o anki işini bırakıp darbeyi sayması. |
| P kontrol | Oransal kontrol: hata ne kadar büyükse düzeltme o kadar büyük. Burada hata, sol ve sağ darbe farkıdır. |
| Kalibrasyon | Bir sayıyı gerçek ölçümle bulma ve ayara yazma. |

## Hazırlık

GEREKENLER

- Parçalar: P22 10 kΩ direnç ×2, P28 ince kablo (turuncu, siyah, beyaz; 6 × 30 cm), P05 sarhoş teker.
- Aletler: A01–A07, cetvel veya kumpas.
- Ev malzemesi: 20 × 25 cm sert karton, kâğıt bant, 2 m şerit metre, beyaz bant parçası.
- Süre: toplam 3 saat.

1. Güç kartının anahtarını kapat.
2. XT60'ı ayır.
3. ESP32'yi soketten çıkar.

BAŞARI KONTROLÜ

- Kartta güç yok. ESP32 kutusunda.

OLMAZSA

1. XT60 ayrılmıyorsa: iki gövdeden tut ve düz çek. Kablodan çekme.

NEDEN

Lehim sırasında kartta güç olmamalı (KD-03, KD-04).

## Adım 8.1 · Enkoder kabloları (lehim noktası 1)

> UYARI · HV-01: Havyayı standında tut. · GZ-01: Gözlük tak. · Enkoder kartındaki pedlere 3 saniyeden uzun ısı verme.

GEREKENLER

- P28 ince kablo: her motor için turuncu, siyah, beyaz (30 cm).
- A01, A02, A03, A05, A07.
- Süre: 30 dakika.

1. Figürde 8.1 düğmesine bas.
2. Enkoder kartındaki ped adlarını oku: VCC, GND, C1 (A), C2 (B), M1, M2.
3. Turuncu kabloyu VCC pedine lehimle.
4. Siyah kabloyu GND pedine lehimle.
5. Beyaz kabloyu C1 pedine lehimle.
6. C2 pedini boş bırak.
7. İkinci motorda 3–6. maddeleri tekrarla.
8. Kabloları motor gövdesine kâğıt bantla tuttur.

BAŞARI KONTROLÜ

- Her kablonun iki ucu arasında bip VAR.
- VCC ile GND arasında bip YOK.

OLMAZSA

1. Motorun 6 telli kablosu varsa: tellerin rengi satıcıya göre değişir (DOĞRULANMADI). Multimetreyle pedden tele bip ölç ve teli bul.

NEDEN

Enkoder 3,3 V ile çalışır ve A pininden darbe verir. B sinyali yön içindir. Bu robotta yönü motor komutu belirler. Bu yüzden B gerekmez.

## Adım 8.2 · Çekme dirençleri (lehim noktası 2)

> UYARI · HV-01: Havyayı standında tut. · GZ-05: Kesilen bacak ucu sıçrayabilir, gözlük tak.

GEREKENLER

- P22 10 kΩ direnç ×2 (kahverengi, siyah, turuncu, altın).
- A01, A02, A06, A07.
- Süre: 20 dakika.

1. Figürde 8.2 düğmesine bas.
2. Multimetreyle direnci ölç: 9,5–10,5 kΩ olmalı.
3. Birinci direnci GPIO34 soket pininin önüne tak. Bacaklar arası 4 delik olsun.
4. İkinci direnci GPIO36 (VP) soket pininin önüne tak.
5. Bacakları alt yüzden lehimle.
6. Fazla bacakları kes.

BAŞARI KONTROLÜ

- Her direnç kartta düz yatar.
- Alt yüzde dört lehim noktası parlak.

OLMAZSA

1. Direnç 1 kΩ veya 100 kΩ ölçülüyorsa: yanlış direnç. Renk halkalarına yeniden bak.

NEDEN

GPIO34 ve GPIO36 boşta kalınca rastgele darbe sayar. 10 kΩ direnç pini 3,3 V'ta tutar. Enkoder kartında zaten direnç olsa da zarar vermez (ÖNERİ, S2).

## Adım 8.3 · Alt yüz bağlantıları (lehim noktası 3)

> UYARI · KD-03: Kartta güç yok. · KD-09: Turuncu sadece 3V3, siyah sadece GND.

GEREKENLER

- P28 ince kablo, kalaylı tel.
- A01, A02, A06, A07.
- Süre: 40 dakika.

Bağlantı tablosu:

| No | Nereden | Nereye | Renk |
|---|---|---|---|
| E01 | Sol enkoder A (beyaz) | ESP32 GPIO34 | Beyaz |
| E02 | Sağ enkoder A (beyaz) | ESP32 GPIO36 (VP) | Beyaz |
| E03 | Sol enkoder VCC (turuncu) | ESP32 3V3 | Turuncu |
| E04 | Sağ enkoder VCC (turuncu) | ESP32 3V3 | Turuncu |
| E05 | Sol enkoder GND (siyah) | TB6612 GND (kontrol sırası) | Siyah |
| E06 | Sağ enkoder GND (siyah) | TB6612 GND (kontrol sırası) | Siyah |
| E07 | GPIO34 direncinin ön bacağı | ESP32 3V3 | Turuncu |
| E08 | GPIO36 direncinin ön bacağı | ESP32 3V3 | Turuncu |
| E09 | GPIO34 direncinin arka bacağı | GPIO34 soket pini | Kalaylı tel |
| E10 | GPIO36 direncinin arka bacağı | GPIO36 soket pini | Kalaylı tel |

1. Figürde 8.3 düğmesine bas.
2. "Kartı saydam yap" düğmesine bas.
3. Altı enkoder kablosunu kartın sağ kenarındaki deliklere tak: sol motor üstte, sağ motor altta.
4. Kabloları üstten lehimle.
5. Kartı ters çevir.
6. Tablodaki E01–E10 bağlantılarını sırayla lehimle.

BAŞARI KONTROLÜ

- Her satırda iki uç arasında bip VAR.
- GPIO34 ile 3V3 arasında multimetre 9,5–10,5 kΩ gösterir.
- 3V3 ile GND arasında bip YOK.

OLMAZSA

1. GPIO34–3V3 direnci 0 Ω ise: E09 kalaylı teli yanlışlıkla 3V3'e değiyor.
2. 3V3–GND bip veriyorsa: turuncu ve siyah kablolardan biri yanlış pinde. Tabloyu yeniden ölç.

NEDEN

Enkoderler ESP32'nin 3V3 hattından beslenir (B4). A sinyali sadece-giriş pinlerine gider (B5).

## Adım 8.4 · Kalibrasyon: tur başı darbe

> UYARI · S6: Seri ekran için USB takılıyken güç kartının 5V Dupont fişlerini header'dan çıkar. · Tekerlekler havada.

GEREKENLER

- Program: `firmware/tests/encoders`. USB kablosu.
- Süre: 20 dakika.

1. Her tekerleğin jantına küçük bir beyaz bant yapıştır.
2. ESP32'yi soketlere tak.
3. 5V Dupont fişlerini header'dan çıkar.
4. USB'yi tak ve programı yükle.
5. XT60'ı tak ve anahtarı aç.
6. Seri ekranı aç (115200).
7. `z` gönder. Sayaçlar sıfırlanır.
8. `l` gönder. Sol tekerlek yavaş döner.
9. Beyaz bandın geçişini say. 10. geçişte `x` gönder.
10. Ekrandaki sol darbe sayısını 10'a böl.
11. `z` ve `r` ile sağ tekerlekte 8–10. maddeleri tekrarla.
12. İki sonucun ortalamasını al.
13. Anahtarı kapat.
14. `config.h` içinde `ENC_PULSES_PER_REV` değerini bu sayı yap.
15. Tekerleğin çapını ölç ve `WHEEL_DIAMETER_MM` değerine yaz.

BAŞARI KONTROLÜ

- Sol ve sağ sonuç arasındaki fark %3'ten az.
- Tekerlek dönerken sayaç sürekli artar, durunca sabit kalır.

OLMAZSA

1. Sayaç hiç artmıyorsa: enkoder VCC pininde 3,3 V ölç. A kablosunun GPIO34'e gittiğini kontrol et.
2. Sayaç tekerlek dururken artıyorsa: çekme direnci lehimini kontrol et. Motor kablolarını enkoder kablolarından ayır.
3. İki sonuç çok farklıysa: turları yeniden say. Dişli oranı iki motorda aynı olmalı.

NEDEN

Tur başı darbe motordan motora değişir. Satıcı değeri DOĞRULANMADI. Ölçülen değer mesafe hesabını doğru yapar.

## Adım 8.5 · Düz gitme testi (geçici şase)

> UYARI · LP-04: Pil yuvasını kartona bantla; hücre uçları açıkta kalmasın. · Testi masa üstünde değil, zeminde yap. · Robotun önünde 2,5 m boş alan bırak.

GEREKENLER

- Karton 20 × 25 cm, P05 sarhoş teker, kâğıt bant, şerit metre.
- Süre: 40 dakika.

1. Motorları kartonun altına bantla: miller dışa, iki teker aynı hizada.
2. Sarhoş tekeri kartonun ön ortasına bantla.
3. Güç kartını, pil yuvasını ve kontrol kartını kartonun üstüne bantla.
4. 5V Dupont fişlerini header'a geri tak.
5. USB'yi çıkar.
6. Zemine 2 m'lik düz bir bant çizgisi yapıştır.
7. Robotun teker ortasını çizginin başına koy. Robot çizgi boyunca baksın.
8. Anahtarı aç.
9. BOOT'a bas.
10. Robot durunca teker ortası ile çizgi arasındaki yan uzaklığı ölç.
11. Testi üç kez tekrarla.

BAŞARI KONTROLÜ

- Robot yaklaşık 2 m gider ve durur.
- Yan sapma her üç testte 10 cm'den az.

OLMAZSA

1. Robot hep aynı yöne sapıyorsa: `STRAIGHT_KP` değerini 0,25 yap ve yeniden dene.
2. Robot sağa-sola sallanıyorsa: `STRAIGHT_KP` değerini 0,08 yap.
3. Robot 2 m'den çok kısa veya uzun gidiyorsa: `WHEEL_DIAMETER_MM` ve `ENC_PULSES_PER_REV` değerlerini kontrol et.
4. Robot hiç gitmiyorsa: "Adım 7.5 · OLMAZSA" listesini uygula.

NEDEN

İki motor aynı komutta biraz farklı hızda döner. P kontrol farkı darbe sayısıyla ölçer ve hızlı tekerleği yavaşlatır. Geçici şase, gövde (AŞAMA 13) gelmeden bu testi yapar.

## Ayarlar (`config.h`)

| Ayar | Varsayılan | Ne zaman değiştirilir |
|---|---|---|
| `ENC_PULSES_PER_REV` | 700 | Adım 8.4 ölçümüyle değiştir. |
| `WHEEL_DIAMETER_MM` | 43,0 | Tekerleğini ölç. |
| `STRAIGHT_KP` | 0,15 | Sapma varsa artır, sallanma varsa azalt. |
| `STRAIGHT_SPEED` | 50 | Robot çok hızlıysa azalt. |

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 8):

- [ ] Robot 2 m düz zeminde 10 cm'den az sapıyor.

Bu ölçütü sen ölçersin. Tamamsa AŞAMA 9'a geç. Geçici şaseyi AŞAMA 13'e kadar sakla.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| ESP32 GPIO34–39 sadece giriştir ve iç çekme direnci içermez. | Resmî belge | Espressif ESP32 veri sayfası | Birincil kaynak |
| attachInterrupt ve portENTER_CRITICAL kullanımı | Resmî belge | Espressif Arduino-ESP32 | Birincil kaynak |
| N20 enkoderinin tur başı darbesi | Satıcı bilgisi | Satıcı | DOĞRULANMADI, Adım 8.4 ile ölç |

Erişim tarihi: 2026-12-10.
