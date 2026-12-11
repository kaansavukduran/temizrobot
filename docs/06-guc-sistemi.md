# 06 · Güç sistemi

Bu aşamada robotun güç kartını kurarsın. Pil paketi, BMS, sigorta, anahtar, şarj soketi ve 5 V buck kartı tek bir hatta birleşir.

Sonuç: anahtar açıkken VBAT barasında 9,0–12,6 V, buck çıkışında 4,9–5,1 V ölçersin. Anahtar kapalıyken VBAT barası 0 V gösterir.

Bu aşamada ESP32 (P01), motor ve sensör bağlamazsın. Sadece güç hattını kurar ve ölçersin.

Robotun neresindesin: güç kartı robotun "kalbi"dir. AŞAMA 7'den başlayarak her modül bu karttan güç alır.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 6.1 · 3B | [06-guc-sistemi-3b.html](../visuals/06-guc-sistemi-3b.html) | Güç kartı. Montaj sırası 6.1–6.5 adımlarıyla aynıdır. exploded-3d-q modeli. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon hazır al mı kendin yap mı, ne işe yaradığını, nasıl yapılacağını veya nereden alınacağını ve neye bağlandığını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. Uzun açıklama sayfanın altındadır. |

![Şekil 6.1 · Güç sistemi 3B](../visuals/png/06-guc-sistemi.png)

Figürü kullan:

1. Bir adım düğmesine bas (6.1–6.5). Sadece o adıma kadar olan parçalar görünür.
2. Bir parçaya tıkla. Parçanın yanında bilgi balonu açılır.
3. "Parçala" düğmesine bas veya E tuşuna bas. Parçalar sökme sırasıyla ayrılır.
4. "Renk kodu" düğmesine bas veya C tuşuna bas. Her parça tek bir renk alır.
5. I tuşu sadece seçili parçayı gösterir. R tuşu görünümü sıfırlar.

Rozetteki sayı lehim noktasının numarasıdır. Numara adım numarasıyla aynıdır. Örnek: rozet 3, Adım 6.3'ün lehimidir.

## Güç hattı (B4)

```
3S pil (9,0–12,6 V) → BMS → XT60 → Sigorta 5 A → Anahtar → VBAT barası
Şarj: P12 adaptör → DC soket (P33) → Sigorta ile Anahtar arası. Şarjda anahtar kapalı.
VBAT barası → Buck (5,0 V) → Dupont fişleri (AŞAMA 14'te ESP32 5V pinine)
GND barası: bütün eksiler burada birleşir.
```

Kablo tablosu: [hardware/wiring.md](../hardware/wiring.md), "Güç" bölümü.

## Terimler

| Terim | Anlamı |
|---|---|
| 3S | Üç hücre seri bağlı. Hücre voltajları toplanır: 3 × 3,0–4,2 V = 9,0–12,6 V. |
| BMS | Pil yönetim kartı (P11). Aşırı şarjı, aşırı boşalmayı ve kısa devreyi keser. Hücreleri dengeler. |
| B−, B1, B2, B+ | BMS'in pil tarafı pedleri. B− paketin eksisi, B1 ve B2 hücre araları, B+ paketin artısı. |
| P−, P+ | BMS'in çıkış pedleri. Robot gücü buradan alır. |
| Denge kablosu | B1 ve B2'ye giden ince kablo. BMS bu kablolarla her hücrenin voltajını ölçer. |
| VBAT | Anahtardan sonraki pil voltajı. Motorlar, fan ve buck bu hattan beslenir. |
| Bara | Pertinaks üstünde uzun bir lehim şeridi. Birçok kablo aynı noktaya bağlanır. VBAT barası artı, GND barası eksidir. |
| Buck | Voltaj düşürücü kart (P13). VBAT'ı 5,0 V'a düşürür. |
| Trimpot | Buck üstündeki küçük ayar vidası. Çıkış voltajını değiştirir. |
| XT60 | Yüksek akım konnektörü (P16). Pili robottan ayırmak için kullanılır. Dişi taraf pilde, erkek taraf kartta durur. |
| Makaron | Isıyla daralan plastik kılıf (P29). Lehimli ucu yalıtır. |
| AWG | Kablo kalınlık ölçüsü. Sayı küçüldükçe kablo kalınlaşır. Güç için 18 AWG, denge için 24–26 AWG kullanılır. |

## Hazırlık

GEREKENLER

- Parçalar: P09, P10 ×3, P11, P13, P14 (5 A sigorta ile), P15, P16, P25, P27, P28, P29, P30, P33.
- Aletler: A01–A09.
- Süre: toplam 2–3 saat. Bir oturumda bitirme zorunluluğu yok.

1. AŞAMA 3 güvenlik kurallarını bir kez daha oku.
2. Hücreleri (P10) ayrı bir kutuda tut. Adım 6.5'e kadar hücreleri yuvaya takma.
3. Pertinaksı (P25) silikon altlığın üstüne koy.
4. Pertinaksın dört köşesine aralık parçalarını (P30) vidala.
5. Figürde "Güç kartı" görünümünü aç. Parçaların yerini figüre göre işaretle.

BAŞARI KONTROLÜ

- Hücreler kutuda, masada değil.
- Pertinaks dört aralık parçası üstünde düz durur.

OLMAZSA

1. Pertinaks sallanırsa: aralık parçalarının boyunu kontrol et. Dördü aynı boyda olmalı.

NEDEN

Hücresiz çalışma, lehim sırasında kısa devre olasılığını kaldırır. Aralık parçası, kartın altındaki lehimleri masadan ayırır.

## Adım 6.1 · Pil yuvası → BMS (lehim noktası 1)

> UYARI · LP-01: Hücreye (P10) lehim yapma. Lehimi sadece yuva kulağına yap. · LP-02: Hücreler bu adımda yuvada DEĞİL. · LP-03: Paketi BMS olmadan kullanma. · HV-01: Havyayı her zaman standında tut. · GZ-01: Lehim yaparken koruyucu gözlük tak.

GEREKENLER

- P09 pil yuvası, P11 BMS, P28 kablo (18 AWG kırmızı ve siyah, 24–26 AWG iki renkli ince kablo).
- A01 havya (350 °C), A02 lehim, A03 flux, A07 kablo soyucu, A06 multimetre.
- Süre: 40 dakika.

1. Figürde 6.1 düğmesine bas.
2. Pil yuvasının dört lehim kulağını bul: B−, B1, B2, B+.
3. BMS'i pertinaksın sol yarısına yerleştir.
4. 18 AWG siyah kablodan 12 cm kes.
5. 18 AWG kırmızı kablodan 12 cm kes.
6. İnce kablodan iki parça kes, her biri 12 cm.
7. Bütün uçları 5 mm soy.
8. Bütün uçları kalayla (ince lehim tabakası kapla).
9. Siyah kabloyu B− kulağına lehimle.
10. Siyah kablonun diğer ucunu BMS B− pedine lehimle.
11. Birinci ince kabloyu B1 kulağından BMS B1 pedine lehimle.
12. İkinci ince kabloyu B2 kulağından BMS B2 pedine lehimle.
13. Kırmızı kabloyu B+ kulağından BMS B+ pedine lehimle.
14. Multimetreyi süreklilik moduna al.
15. Her kablonun iki ucu arasını ölç.

BAŞARI KONTROLÜ

- Dört kablonun her birinde iki uç arasında bip sesi var.
- B− ile B+ arasında bip sesi yok.
- Her lehim parlak ve koni biçiminde (AŞAMA 4, Adım 4.6).

OLMAZSA

1. Bip yoksa: lehimi yeniden ısıt ve flux ekle.
2. B− ile B+ arası bip veriyorsa: iki kablo bir yerde değiyor. Kabloları ayır ve ara.
3. Pedlerin adı farklıysa: BMS'in üretici şemasına bak. DOĞRULANMADI: ped dizilimi BMS modeline göre değişir.

NEDEN

BMS her hücreyi ayrı izler. Bu yüzden hücre aralarına (B1, B2) ince kablo gider. Hücresiz lehim yapmak kısa devre riskini kaldırır.

Not: yuvanda B1 ve B2 kulağı yoksa hücreler arasındaki metal şeride lehimle. Hücrenin kendisine lehim yapma (LP-01). DOĞRULANMADI: yuva modeline göre ara kulaklar olmayabilir.

## Adım 6.2 · BMS → dişi XT60 (lehim noktası 2)

> UYARI · KD-05: Açıkta kalan her kablo ucunu makaron ile yalıt. · KD-09: Kırmızı sadece artı, siyah sadece eksi. · HV-08: Isı tabancasının ucuna elini tutma.

GEREKENLER

- P16 XT60 dişi parça, P28 18 AWG kırmızı ve siyah kablo, P29 makaron.
- A01, A02, A03, A05 üçüncü el, A08 ısı tabancası.
- Süre: 30 dakika.

1. Figürde 6.2 düğmesine bas.
2. Dişi XT60'ı üçüncü ele tak.
3. XT60 gövdesindeki "+" ve "−" işaretlerini bul.
4. Kırmızı ve siyah kablodan birer kısa parça kes, her biri 4 cm.
5. Uçları 5 mm soy ve kalayla.
6. Her kabloya 1,5 cm makaron geçir.
7. Makaronu lehim yerinden 3 cm uzağa it.
8. XT60'ın iki kabını lehimle doldur.
9. Siyah kabloyu "−" kabına lehimle.
10. Kırmızı kabloyu "+" kabına lehimle.
11. Siyah kablonun diğer ucunu BMS P− pedine lehimle.
12. Kırmızı kablonun diğer ucunu BMS P+ pedine lehimle.
13. Soğuyunca makaronları XT60 kaplarının üstüne kaydır.
14. Makaronları ısı tabancası ile daralt.

BAŞARI KONTROLÜ

- XT60 "+" kabı ile BMS P+ arasında bip sesi var.
- XT60 "−" kabı ile BMS P− arasında bip sesi var.
- XT60 "+" ile "−" arasında bip sesi yok.
- Makaron metalin tamamını kapatır.

OLMAZSA

1. Makaronu geçirmeyi unuttuysan: lehimi sök, makaronu geçir, yeniden lehimle.
2. XT60 plastiği eridiyse: havyayı kapa birkaç saniyeden uzun tutma. Erkek parçayı tak, sonra lehimle. Erkek parça pimleri düz tutar.
3. İşaretleri göremiyorsan: DOĞRULANMADI: XT60 işareti üretici gövdesinde kabartmadır. Işık altında yandan bak.

NEDEN

XT60, pili robottan tek hareketle ayırır (KD-04). Makaron, açık metalin başka bir metale değmesini önler.

## Adım 6.3 · Sigorta, anahtar ve şarj soketi (lehim noktası 3)

> UYARI · KD-03: Kablo bağlarken anahtarı (P15) kapalı tut. · KD-06: Sigorta yerine asla tel veya folyo takma. · KD-08: Masada açıkta tel ucu bırakma.

GEREKENLER

- P16 XT60 erkek parça, P14 sigorta yuvası ve 5 A sigorta, P15 anahtar, P33 DC şarj soketi, P28 18 AWG kablo, P29 makaron, tutucu plaka (P30 vida ile).
- A01–A08.
- Süre: 50 dakika.

1. Figürde 6.3 düğmesine bas.
2. Pertinaksın arka kenarına tutucu plakayı vidala.
3. Anahtarı (P15) plakaya tak.
4. Şarj soketini (P33) plakaya tak.
5. Sigorta yuvasını (P14) pertinaksa lehimle.
6. Pertinaksın altına iki uzun bara çek: ön bara GND, arka bara VBAT.
7. Erkek XT60'ı pertinaksa lehimle.
8. XT60 erkek "+" pimini sigorta girişine kırmızı kabloyla bağla.
9. Sigorta çıkışını anahtar girişine kırmızı kabloyla bağla.
10. Şarj soketi "+" ucunu anahtar girişine kırmızı kabloyla bağla.
11. Şarj soketi "−" ucunu GND barasına siyah kabloyla bağla.
12. Anahtar çıkışını VBAT barasına kırmızı kabloyla bağla.
13. XT60 erkek "−" pimini GND barasına siyah kabloyla bağla.
14. Bütün açık uçları makaronla yalıt.
15. Sigortayı yuvaya tak.
16. Anahtarı kapalı konuma al.

BAŞARI KONTROLÜ

- Anahtar kapalı: XT60 "+" ile VBAT barası arasında bip YOK.
- Anahtar açık: XT60 "+" ile VBAT barası arasında bip VAR.
- XT60 "−" ile GND barası arasında bip VAR.
- VBAT barası ile GND barası arasında bip YOK. Anahtarı aç ve kapat, iki konumda da ölç.
- Şarj soketi "+" ile sigorta çıkışı arasında bip VAR.

OLMAZSA

1. VBAT ile GND arası bip veriyorsa: bir lehim iki barayı birleştiriyor. Baraların arasını büyüteçle kontrol et.
2. Anahtar açıkken bip yoksa: anahtar uçlarını kontrol et. Giriş ve çıkış ucunu multimetreyle bul.
3. Sigorta yuvasında bip yoksa: sigortayı çıkar, tak ve yeniden ölç.

NEDEN

Sigorta kısa devrede yanar ve pili korur. Şarj soketi sigortadan sonra bağlanır. Bu yüzden şarj akımı da sigortadan geçer. Anahtar kapalıyken robot kapalı kalır, ama şarj çalışır (S7 kararı).

## Adım 6.4 · Buck kartı (lehim noktası 4)

> UYARI · KD-03: Kablo bağlarken anahtarı kapalı tut. · KD-10: İlk güç vermeden önce artı ile eksi arasını ölç.

GEREKENLER

- P13 buck kartı, P27 Dupont fiş ve erkek header, P28 kablo.
- A01–A07.
- Süre: 30 dakika.

1. Figürde 6.4 düğmesine bas.
2. Buck kartındaki IN+, IN−, OUT+ ve OUT− yazılarını bul.
3. Buck kartını pertinaksa yerleştir.
4. IN+ ucunu VBAT barasına kırmızı kabloyla bağla.
5. IN− ucunu GND barasına siyah kabloyla bağla.
6. OUT+ ucunu bir Dupont fişine kırmızı kabloyla bağla.
7. OUT− ucunu ikinci Dupont fişine siyah kabloyla bağla.
8. Dupont fişlerini boşta bırak. ESP32'yi bu aşamada bağlama.

BAŞARI KONTROLÜ

- IN+ ile VBAT barası arasında bip var.
- IN− ile GND barası arasında bip var.
- OUT+ ile OUT− arasında bip yok.

OLMAZSA

1. Kartında IN/OUT yazısı yoksa: kartın satıcı sayfasındaki şemaya bak. Ters bağlantı kartı bozar.

NEDEN

ESP32 en çok 5 V alır. VBAT 12,6 V olabilir. Buck bu farkı düşürür. Çıkışı ayarlamadan ESP32'yi bağlamak kartı bozabilir. Ayar Adım 6.5'te yapılır.

## Adım 6.5 · Hücreleri tak ve ölç

> UYARI · LP-04: Pilin artı ve eksi ucunu hiçbir metalle birbirine değdirme. · LP-05: Ezik, şişmiş veya akıntılı hücreyi kullanma. · LP-08: Üç hücre aynı model ve aynı yaşta olmalı. · KD-01: Yüzük, saat ve bileziği çıkar. · KD-04: Bağlantı değiştirmeden önce XT60'ı ayır. · LP-17: Robotu bir haftadan uzun saklayacaksan XT60'ı ayır.

GEREKENLER

- P10 hücre ×3, A06 multimetre, küçük düz tornavida (buck trimpotu için).
- Süre: 20 dakika.

1. Anahtarı kapalı konuma al.
2. XT60 dişi ile erkeği ayrı tut.
3. Multimetreyi direnç (Ω) moduna al.
4. VBAT barası ile GND barası arasını ölç.
5. Değer 0–10 Ω ise dur ve OLMAZSA bölümüne git.
6. Hücreleri yuvadaki "+" işaretine göre tak.
7. Multimetreyi DC voltaj moduna al (20 V aralığı).
8. Dişi XT60'ın iki kabı arasını ölç.
9. XT60 dişi ile erkeği birleştir.
10. Anahtarı aç.
11. VBAT barası ile GND barası arasını ölç.
12. Buck OUT+ ile OUT− arasını ölç.
13. Değer 5,0 V değilse trimpotu yavaşça çevir.
14. Ölçümü 5,0 V görünceye kadar tekrarla.
15. Anahtarı kapat.
16. VBAT barası ile GND barası arasını yeniden ölç.

BAŞARI KONTROLÜ

- Dişi XT60: 9,0–12,6 V.
- Anahtar açık, VBAT barası: 9,0–12,6 V.
- Anahtar açık, buck çıkışı: 4,9–5,1 V.
- Anahtar kapalı, VBAT barası: 0 V (0,1 V altı).
- Hiçbir parça ısınmıyor. Koku yok.

OLMAZSA

1. Herhangi bir parça ısınırsa veya koku gelirse: XT60'ı hemen ayır. Hücreleri çıkar.
2. Adım 5'te direnç 0–10 Ω ise: VBAT ile GND arasında kısa devre var. Hücre takma. Adım 6.3'ün kontrolünü tekrarla.
3. Dişi XT60'ta 0 V varsa: BMS koruma modunda olabilir. Şarj adaptörünü (P12) 10 saniye tak, sonra çıkar ve yeniden ölç. DOĞRULANMADI: bazı BMS modelleri ilk kurulumda şarjla uyanır.
4. Ters voltaj (eksi işaretli değer) görürsen: problar veya XT60 kabloları ters. XT60'ı ayır ve Adım 6.2'yi kontrol et.
5. Trimpot çevrildiğinde voltaj değişmiyorsa: trimpot çok tur döner. Aynı yönde 10 tur daha çevir.
6. Anahtar kapalıyken VBAT 0 V değilse: anahtar giriş ve çıkış uçları karışık. Adım 6.3, madde 9 ve 12'yi kontrol et.

NEDEN

İlk güç verme, bütün güç hattını ölçerek doğrular. Buck 5,0 V'a ayarlanınca ESP32 AŞAMA 14'te güvenle bağlanır.

## İlk şarj

> UYARI · LP-09: Sadece 12,6 V Li-ion adaptör (P12) kullan. · LP-10: Şarjı gözetimsiz bırakma. · LP-12: Şarjı yanmaz zeminde yap.

1. Adaptörün fiş ucunu multimetreyle ölç: orta pim "+", dış kovan "−" olmalı.
2. Adaptör 12,6 V'tan fazla gösteriyorsa kullanma.
3. Robot anahtarını kapat.
4. Adaptörü şarj soketine (P33) tak.
5. Adaptör ışığı yeşile dönünce adaptörü çıkar.

DOĞRULANMADI: adaptör fişinin 5,5×2,1 mm ve ortası artı olması. Bu yüzden 1. madde zorunludur.

## Bu aşamanın sonu

Kabul ölçütleri (PLAN.md AŞAMA 6):

- [ ] Anahtar açık: VBAT 9,0–12,6 V.
- [ ] Buck çıkışı 4,9–5,1 V.
- [ ] Anahtar kapalı: VBAT 0 V.

Bu üç ölçütü sen ölçersin. Üçü de tamamsa AŞAMA 7'ye geç.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| Li-ion hücre 3,0–4,2 V arasında çalışır; 3S paket 9,0–12,6 V verir. | Proje kararı | PLAN.md B4 | Proje içi karar |
| Ped dizilimi, XT60 işaretleri, adaptör kutbu | Üretici belgesi | Satıcı ve üretici | DOĞRULANMADI, satın alırken kontrol et |

Erişim tarihi: 2026-12-10.
