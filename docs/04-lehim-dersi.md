# 04 · Lehim dersi (pratik)

Bu aşamada robotun parçalarına dokunmazsın. Boş bir pertinaks (P25) üstünde lehim pratiği yaparsın. Amaç: 10 temiz header lehimi ve bir kablo eki.

Lehim, iki metal parçayı erimiş bir alaşımla birleştirme işidir. Alaşım soğuyunca parçalar elektrik olarak bağlı kalır.

## Figürler

| Figür | Açık tema | Koyu tema | 3B | Ne gösterir |
|---|---|---|---|---|
| Şekil 4.1 · Lehim noktası | [04-lehim-noktasi.html](../visuals/04-lehim-noktasi.html) | [koyu](../visuals/04-lehim-noktasi-koyu.html) | [3B](../visuals/04-lehim-noktasi-3b.html) | Havya ucu, ped, pin ve lehim teli. Doğru açı ve sıra, 8 adımlık animasyon. |
| Şekil 4.2 · İyi ve kötü lehim | [04-lehim-kalite.html](../visuals/04-lehim-kalite.html) | [koyu](../visuals/04-lehim-kalite-koyu.html) | [3B](../visuals/04-lehim-kalite-3b.html) | İyi lehim, soğuk lehim, fazla lehim, köprü ve az lehim yan yana. |
| Şekil 4.3 · Kablo ekleme | [04-kablo-ekleme.html](../visuals/04-kablo-ekleme.html) | [koyu](../visuals/04-kablo-ekleme-koyu.html) | [3B](../visuals/04-kablo-ekleme-3b.html) | İki kabloyu uç uca ekleme ve daralan makaronla kapatma. |

![Şekil 4.1 · Lehim noktası](../visuals/png/04-lehim-noktasi.png)

Figürde fareyi bir parçanın üstüne getir. Parçanın adı ve görevi görünür. "Önceki adım" ve "Sonraki adım" düğmeleri animasyonu adım adım gösterir.

## Terimler

| Terim | Anlamı |
|---|---|
| Ped | Pertinaksta deliğin çevresindeki bakır halka. Lehim bu yüzeye yapışır. |
| Header | Bir sıra metal pin. Plastik gövde pinleri 2,54 mm arayla tutar. P27 setinde erkek header vardır. |
| Lehim teli | Kalay alaşımından ince tel (A02). İçinde reçine (flux) vardır. |
| Flux | Metal yüzeyini temizleyen ve lehimin akmasını kolaylaştıran madde (A03). |
| Kalaylama | Havya ucunu veya bir teli ince bir lehim katmanıyla kaplama. Kalaylı yüzey parlak görünür. |
| Lehim noktası | Lehimin pedi ve pini birleştirdiği yer. |
| Soğuk lehim | Yeterince ısınmadan donan lehim. Mat ve pürüzlü görünür. Bağlantı zayıftır. |
| Lehim köprüsü | İki komşu pedi birleştiren lehim. Kısa devreye neden olur. |
| Daralan makaron | Isıtınca çapı küçülen plastik boru (P29). Lehim noktasını yalıtır. |
| Süreklilik testi | Multimetrenin (A06) iki ucu arasında bağlantı varsa bip sesi vermesi. |

## Adım 4.1 · Havyayı hazırla

> **GÜVENLİK UYARISI · HAVYA**
> Havya ucu 300 °C'den sıcaktır. Havyayı sadece sap kısmından tut. Havyayı her zaman standına koy. Kurallar: [HV-01, HV-02, HV-05](03-guvenlik.md#3-havya-ve-sıcak-aletler), [DM-01](03-guvenlik.md#4-lehim-dumanı-ve-havalandırma), [GZ-01](03-guvenlik.md#6-göz-koruması).

GEREKENLER

- A01 havya, A04 stand ve pirinç sünger, A09 gözlük ve fan.
- Adım 3.1'de hazırlanan çalışma alanı.
- Süre: 10 dakika.

1. [Adım 3.3](03-guvenlik.md#adım-33--her-çalışmadan-önce-kontrol-et) kontrol listesini uygula.
2. Havyayı standına koy.
3. Havyanın fişini prize tak.
4. Sıcaklığı 330–350 °C'ye ayarla.
5. Ekranda veya göstergede ayarlanan sıcaklığa ulaşmasını bekle.
6. Ucu pirinç süngere iki kez sür.

BAŞARI KONTROLÜ

- Havyanın göstergesi 330–350 °C gösterir.
- Lehim teli uca değince 1 saniyeden kısa sürede erir.

OLMAZSA

1. Havya ısınmazsa: fişi ve prizi kontrol et.
2. Göstergesi yoksa: 3 dakika bekle ve lehim teliyle dene.
3. Lehim erimezse: sıcaklığı 10 °C artır. 370 °C'yi geçme.

NEDEN

Doğru sıcaklık lehimin hızlı ve temiz akmasını sağlar. Düşük sıcaklık soğuk lehim yapar. Çok yüksek sıcaklık pedi karttan kaldırabilir.

Not: 330–350 °C, kurşunlu lehim (Sn63/Pb37) için uygundur. Kurşunsuz lehim kullanırsan makaradaki üretici önerisini kontrol et. DOĞRULANMADI: kurşunsuz lehim için gereken sıcaklık markaya göre değişir.

## Adım 4.2 · Havya ucunu kalayla

> **GÜVENLİK UYARISI · HAVYA VE DUMAN**
> Yüzünü dumanın üstüne eğme. Fanı açık tut. Kurallar: [HV-02](03-guvenlik.md#3-havya-ve-sıcak-aletler), [DM-02, DM-03](03-guvenlik.md#4-lehim-dumanı-ve-havalandırma).

Görsel: [Şekil 4.1](../visuals/04-lehim-noktasi.html), adım 2 "Ucu kalayla".

GEREKENLER

- A01 havya (330–350 °C), A02 lehim teli, A04 pirinç sünger.
- Süre: 2 dakika.

1. Ucu pirinç süngere sür.
2. Lehim telinin ucunu havya ucuna değdir.
3. Ucun ilk 5 mm'sini lehimle kapla.
4. Fazla lehimi pirinç süngerde temizle.
5. Havyayı standına koy.

BAŞARI KONTROLÜ

- Uç parlak ve gümüş renklidir.
- Ucun üstünde siyah leke yoktur.

OLMAZSA

1. Uç siyah kalırsa: ucu pirinç süngere sür ve 2. maddeyi tekrarla.
2. Lehim uca yapışmazsa: uca biraz flux (A03) sür ve tekrar dene.
3. Uç hâlâ siyahsa: ucu değiştir. Satın alırken havya modeline uyan ucu kontrol et.

NEDEN

Kalaylı uç ısıyı pede hızlı geçirir. Kalaysız uç oksitlenir ve ısıyı iyi iletmez.

ÖNERİ: her 3–4 lehim noktasından sonra ucu süngere sür ve yeniden kalayla.

## Adım 4.3 · Header'ı karta yerleştir

GEREKENLER

- P25 pertinaks (pratik için birini kullan), P27 erkek header, A07 yan keski, A05 üçüncü el.
- Süre: 10 dakika.

1. Erkek header şeridinden 10 pinlik bir parça say.
2. 10. pin ile 11. pin arasındaki plastikten yan keski ile kes.
3. Header'ın kısa uçlarını pertinaksın bileşen yüzünden (pedsiz yüz) deliklere tak.
4. Header'ı karta tam oturt.
5. Kartı ters çevir. Ped yüzü yukarı bakar.
6. Kartı üçüncü ele tak.
7. Pinleri soldan sağa 1'den 10'a kadar numarala. Numaraları not defterine yaz.

BAŞARI KONTROLÜ

- 10 pinin hepsi pedin ortasından çıkar.
- Header'ın plastik gövdesi karta boşluksuz dayanır.
- Kart üçüncü elde oynamaz.

OLMAZSA

1. Pin deliğe girmezse: pini yan keski ile değil, parmakla düzelt.
2. Header eğik durursa: kartı masaya ters koy. Header'ın ağırlığı onu düz tutar.

NEDEN

Pin pedin ortasında durursa lehim pinin her yanına eşit akar. Eğik header sonra konnektörün takılmasını zorlaştırır.

Not: pertinaksın tek yüzünde bakır ped vardır. Ped yüzü lehim yüzüdür. Kartın çift yüzü pedliyse header'ı istediğin yüze tak.

## Adım 4.4 · 10 header pinini lehimle

> **GÜVENLİK UYARISI · HAVYA, DUMAN VE KURŞUN**
> Gözlüğü tak. Fanı aç. Lehim telini ağzına alma. Kurallar: [HV-01, HV-02](03-guvenlik.md#3-havya-ve-sıcak-aletler), [DM-02](03-guvenlik.md#4-lehim-dumanı-ve-havalandırma), [KR-03, KR-04](03-guvenlik.md#5-kurşun-ve-temizlik), [GZ-01](03-guvenlik.md#6-göz-koruması).

Görsel: [Şekil 4.1](../visuals/04-lehim-noktasi.html), adım 3–8. Figürde havya arkadan, lehim teli karşı taraftan gelir.

GEREKENLER

- Adım 4.3'teki kart, A01 havya (kalaylı uç), A02 lehim teli, A04 sünger.
- Süre: 30 dakika.

Önce 1. pini lehimle. Sonra 10. pini lehimle. Bu sıra header'ı düz tutar.

1. Havya ucunu 1. pinin pedine ve pinine aynı anda değdir.
2. Havyayı yatayla yaklaşık 45° açıda tut.
3. Pedi ve pini 1–2 saniye ısıt.
4. Lehim telini havyanın karşı tarafından pede ve pine değdir.
5. Lehim pedi kaplayınca teli çek.
6. Teli çektikten sonra havyayı pinin yönünde yukarı çek.
7. Lehim noktasına 3 saniye dokunma.
8. Header'ın düz durduğunu kontrol et.
9. 1–8. maddeleri 10. pin için tekrarla.
10. 1–7. maddeleri 2. pinden 9. pine kadar sırayla tekrarla.

BAŞARI KONTROLÜ

- Her pin için havyanın toplam temas süresi 2–4 saniyedir.
- Her lehim noktası pedi tamamen kaplar.
- Header karta dik ve boşluksuz durur.

OLMAZSA

1. Lehim pede akmazsa: ped yeterince ısınmadı. Havyayı 1 saniye daha tut.
2. Lehim havyaya yapışıp pede gitmezse: lehim telini havyaya değil, pede ve pine ver.
3. Header eğikse: 1. pinin lehimini havyayla erit ve header'ı düzelt. Bu sırada header'ın plastiğini tut, pini tutma.
4. Ped karttan kalkarsa: o pedi bırak ve başka bir sırada pratik yap.

NEDEN

Havya önce pedi ve pini ısıtır. Sıcak metal lehimi kendine çeker. Lehimi havyaya verirsen lehim sıcak metale değil uca yapışır ve soğuk lehim olur.

## Adım 4.5 · Lehim noktalarını kontrol et

Görsel: [Şekil 4.2](../visuals/04-lehim-kalite.html). Figürde her lehim türünün üstüne gel. Nedeni ve düzeltme yolu görünür.

![Şekil 4.2 · İyi ve kötü lehim](../visuals/png/04-lehim-kalite.png)

GEREKENLER

- Adım 4.4'teki kart, iyi ışık, A06 multimetre.
- Süre: 15 dakika.

1. Havyayı standına koy.
2. Kartı ışığa tut.
3. Her pin için aşağıdaki 5 maddeyi kontrol et.
4. Sonucu not defterindeki tabloya yaz.
5. Multimetreyi süreklilik moduna (bip simgesi) getir.
6. Multimetrenin iki ucunu birbirine değdir.
7. Multimetrenin bip verdiğini kontrol et.
8. Multimetrenin uçlarını 1. ve 2. pine değdir.
9. Bip sesi olmadığını kontrol et.
10. 8–9. maddeleri her komşu pin çifti için tekrarla (2–3, 3–4 … 9–10).

Lehim noktası kontrol listesi:

| No | Kontrol | Doğru sonuç |
|---|---|---|
| K1 | Biçim | Lehim, pedden pine doğru incelen bir konidir. Top gibi şişkin değildir. |
| K2 | Kaplama | Lehim pedin tamamını kaplar. Bakır halka açıkta kalmaz. |
| K3 | Yüzey | Lehim parlak ve düzgündür. Mat, gri veya pürüzlü değildir. |
| K4 | Köprü | Lehim komşu pede değmez. İki ped arasında boşluk görünür. |
| K5 | Sağlamlık | Pini parmağınla hafifçe it. Pin oynamaz. |

Not defterindeki tablo:

| Pin | K1 | K2 | K3 | K4 | K5 |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
| 7 | | | | | |
| 8 | | | | | |
| 9 | | | | | |
| 10 | | | | | |

BAŞARI KONTROLÜ

- 10 pinin her biri K1–K5 maddelerinin 5'ini de geçer. Tabloda 50 onay vardır.
- Komşu pin çiftlerinin 9'unda da multimetre bip vermez.

OLMAZSA

Kötü lehimi aşağıdaki tabloya göre düzelt. Düzelttikten sonra o pini yeniden kontrol et.

| Görünüm | Ad | Neden | Düzeltme |
|---|---|---|---|
| Mat, gri, pürüzlü topak | Soğuk lehim | Ped ve pin yeterince ısınmadı. Lehim soğurken kart oynadı. | Havyayı pede ve pine 2 saniye tut. Biraz taze lehim ver. |
| Top gibi şişkin lehim, pinin şekli görünmez | Fazla lehim | Lehim teli çok uzun süre verildi. | Fazla lehimi lehim emme teli veya lehim pompası ile al. |
| İki pedi birleştiren lehim | Lehim köprüsü | Fazla lehim. Havya iki pede birden değdi. | Temiz havya ucunu iki ped arasından çek. Olmazsa lehim emme teli kullan. |
| Pedin bakırı açıkta | Az lehim | Lehim teli çok erken çekildi. | Havyayı pede ve pine değdir. Biraz daha lehim ver. |

ÖNERİ: lehim emme teli (desoldering braid) ve lehim pompası B3 alet listesinde yoktur. İkisi de hataları düzeltmeyi kolaylaştırır. İsteğe bağlı olarak al.

NEDEN

Kötü lehim, robotta en sık görülen arıza nedenidir. Soğuk lehim sallantıyla kopar. Köprü kısa devre yapar. Kontrol listesi bu hataları parçaya güç vermeden önce bulur.

## Adım 4.6 · İki kabloyu uç uca ekle ve makaronla kapat

> **GÜVENLİK UYARISI · HAVYA VE ISI TABANCASI**
> Isı tabancasının ucu ve havası çok sıcaktır. Isı tabancasını kendine, kâğıda ve pile doğru tutma. Kurallar: [HV-08, HV-09, HV-10](03-guvenlik.md#3-havya-ve-sıcak-aletler), [GZ-02](03-guvenlik.md#6-göz-koruması).

Görsel: [Şekil 4.3](../visuals/04-kablo-ekleme.html). Figür 8 adımı sırayla gösterir.

![Şekil 4.3 · Kablo ekleme](../visuals/png/04-kablo-ekleme.png)

GEREKENLER

- P28 ince silikon kablo (24–26 AWG), 2 parça, her biri yaklaşık 10 cm.
- P29 daralan makaron. ÖNERİ: 4 mm çap, 20 mm boy.
- A01 havya, A02 lehim teli, A05 üçüncü el, A07 kablo soyucu ve yan keski, A08 ısı tabancası.
- Süre: 20 dakika.

1. İki kablonun ucundan 7 mm yalıtım soy.
2. Her kablonun bakır tellerini parmağınla aynı yönde bük.
3. Makaronu kablolardan birine geçir.
4. Makaronu lehim yerinden en az 1 cm uzağa it.
5. İki bakır ucu üst üste koy.
6. Kabloları üçüncü el ile sabitle.
7. Havya ucunu bakır uçlara değdir.
8. Bakırı 2 saniye ısıt.
9. Lehim telini havyanın karşı tarafından bakıra ver.
10. Lehim tellerin arasına akınca teli ve havyayı çek.
11. Lehimin 5 saniye soğumasını bekle.
12. Makaronu lehim noktasının üstüne kaydır.
13. Isı tabancasını makaronun 3–5 cm uzağında tut.
14. Makaronu her yönden ısıt.
15. Makaron kabloya sıkıca oturunca ısıtmayı bırak.

BAŞARI KONTROLÜ

- Makaron bakırı tamamen kaplar. Makaron iki yalıtımın da üstüne en az 5 mm biner.
- Kabloları iki yöne hafifçe çek. Bağlantı kopmaz.
- Multimetre süreklilik modunda kablonun iki serbest ucu arasında bip verir.

OLMAZSA

1. Makaronu geçirmeyi unuttuysan: lehimi kes. 1. maddeden yeniden başla.
2. Lehim bakır tellerin arasına girmezse: bakır yeterince ısınmadı. Havyayı 1 saniye daha tut.
3. Makaron daralmazsa: ısı tabancasını 1 cm yaklaştır. Makaronu eritme.
4. Bip yoksa: lehimi kes ve eki yeniden yap.

NEDEN

Robotta pil, motor ve anahtar kabloları bu yöntemle uzatılır. Makaron açıkta kalan bakırı yalıtır ve kısa devreyi önler ([KD-05](03-guvenlik.md#2-kısa-devre-kuralları)).

## Adım 4.7 · Havyayı kapat ve masayı temizle

GEREKENLER

- Süre: 5 dakika.

1. Havya ucunu yeniden kalayla.
2. Havyayı standına koy.
3. Havyanın fişini prizden çek.
4. Lehim artıklarını ve kesilmiş tel uçlarını kapaklı kutuya koy.
5. Ellerini sabun ve suyla yıka.

BAŞARI KONTROLÜ

- Havyanın fişi prizden çekilidir.
- Masada lehim artığı ve tel ucu yoktur.

OLMAZSA

1. Havya standında değilse: havyayı sadece sapından tut ve standına koy.

NEDEN

Kalaylı uç, saklama sırasında oksitlenmez. Temiz masa sonraki çalışmada kısa devreyi önler ([KD-08](03-guvenlik.md#2-kısa-devre-kuralları)). El yıkama kurşunu temizler ([KR-01](03-guvenlik.md#5-kurşun-ve-temizlik)).

## Aşama sonucu

Bu aşamayı bitirmek için:

- Adım 4.5 tablosunda 50 onay olmalı.
- Adım 4.6 eki çekme testini ve süreklilik testini geçmeli.

Bir madde geçmezse yeni bir header ile pratiğe devam et. Sonraki aşamaya geçme.
