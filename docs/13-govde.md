# 13 · Gövde

Bu aşamada robotun gövdesini üretir ve birleştirirsin. Gövde parçaları 3B yazıcıda basılır. Yazıcın yoksa iki düz plakayı dekotadan keser, kalan parçaları baskı hizmetine yaptırırsın.

Sonuç: elektroniği taşıyacak boş gövde hazırdır. Taban, motor yatakları, hazne, tampon, ara kat ve örümcek kabuğu yerindedir. Kartları AŞAMA 14'te takarsın.

Robotun neresindesin: AŞAMA 7–12'de her modülü masada test ettin. Bu aşamada lehim yoktur. Bu aşama modüllerin gireceği kutuyu yapar.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 13.1 · 3B | [13-govde-3b.html](../visuals/13-govde-3b.html) | Bütün gövde parçaları gerçek CAD (bilgisayarla tasarım) ölçüsüyle. Montaj sırası 13.1–13.6 adımlarıyla aynıdır. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir parçaya tıkla: parçanın yanında bilgi balonu açılır. Balon baskı veya dekota yolunu, malzemeyi ve adımları gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. |

![Şekil 13.1 · Gövde 3B](../visuals/png/13-govde-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| 3B yazıcı | Eritilmiş plastik teli kat kat dizerek parça yapan makine. |
| Filament | 3B yazıcının kullandığı plastik tel. Burada PLA veya PETG. |
| PLA | Kolay basılan, sert plastik. Yaklaşık 55 °C üstünde yumuşar. |
| PETG | Biraz daha zor basılan, daha dayanıklı ve ısıya daha dirençli plastik. |
| STL | 3B yazıcıya giden parça dosyası. `hardware/stl/` klasöründe durur. |
| Dilimleyici (slicer) | STL dosyasını yazıcının anlayacağı komutlara çeviren bilgisayar programı. Örnek: PrusaSlicer, Cura. |
| Doluluk (infill) | Parçanın içindeki plastik oranı. %30: içi üçte bir dolu, kalanı boş petek. |
| Destek (support) | Havada kalan yüzeyin altına basılan, sonra koparılan geçici plastik. |
| Tabla | Yazıcının parçayı üstüne bastığı düz yüzey. Bu rehber en az 220 × 220 mm tabla kabul eder. |
| Çeyrek | 280 mm plaka tablaya sığmaz. Plakayı dört parça olarak basarsın. |
| Bindirme | İki çeyreğin üst üste gelen, yarı kalınlıktaki kenarı. Yapıştırma yüzeyidir. |
| Dekota | Hafif, köpük çekirdekli PVC levha. Maket bıçağıyla kesilir. |
| Aralık parçası (P30) | İki ucu dişli metal çubuk. İki plakayı belli uzaklıkta tutar. |
| Kelebek vida | Elle çevrilen kanatlı vida. Hazneyi aletsiz söker ve takarsın. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Çap 280 mm ve yükseklik 90 mm sınırı korunur.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Taban, ara kat ve kabuk dört çeyrek olarak basılır. Çeyrekler bindirme, epoksi ve M3 vidayla birleşir. | 280 mm parça 220 × 220 mm tablaya sığmaz. | `hardware/cad/ortak.scad`, `taban.scad`, `ara-kat.scad`, `kabuk.scad` |
| Kabuk dikişleri içten dört ek şeridiyle (G3-S) güçlenir. | Kubbe dikişinde bindirme basılamaz. Şerit iç yüzü izler. | `kabuk.scad` |
| Hazne taban plakasının açıklığına alttan girer ve iki kelebek vidayla tutulur. | Kabuğu ve kartları sökmeden boşaltılır. | `hazne.scad`, `taban.scad` |
| Hava yolu: emiş yarıkları → hazne → filtre (P32) → kanal → fan. | Toz fana girmeden filtrede kalır. DOĞRULANMADI: emiş gücünün yeterli olması (AŞAMA 18). | `hazne.scad` |
| Kabuk yüksekliği 20,4 mm. Tepe 89,4 mm, göz tepesi 89,8 mm. | B1 en çok 90 mm der. | `olculer.scad` |
| Bacaklar ayrı basılır ve pimle kabuğa yapışır. Ön iki bacak (±27°) yan fırça kolunu temsil eder. | Bacaklı kubbe tek parça basılamaz. | `bacak.scad` |
| Mesafe sensörü pencereleri, anahtar penceresi ve şarj soketi deliği kabukta açılır. | Sensörün görüşü ve anahtar erişimi açık kalır. | `kabuk.scad` |
| Tampon iki yarıdır. Kılavuz dilleri tabandaki yarıklarda 3–6 mm kayar. | Çarpınca tampon geri kayar ve switch'e basar. | `tampon.scad`, `taban.scad` |
| Yeni gövde kodları: G7 (sensör ve switch tutucuları), G8 (yan fırça ara parçası, S8). | P01–P33 kodları değişmez. Gövde parçaları G ile başlar. | `visuals/3b/make.js`, `visuals/3b/govde.js` |
| Üst üste oturan yüzler arasında 0,6 mm oturma payı vardır. | Baskı ölçü sapmasını karşılar. Parçalar zorlamadan oturur. | `ortak.scad` (`YUZ_PAY`) |

## Dosyalar

| Kod | Parça | STL dosyaları (`hardware/stl/`) | Kaynak (`hardware/cad/`) |
|---|---|---|---|
| G1 | Taban plakası | `taban-1` … `taban-4` | `taban.scad` |
| G2 | Ara kat | `ara-kat-1` … `ara-kat-4` | `ara-kat.scad` |
| G3 | Kabuk, ek şeritleri, bacaklar | `kabuk-1` … `kabuk-4`, `kabuk-serit-1` … `4`, `bacak-1` … `8` | `kabuk.scad`, `bacak.scad` |
| G4 | Tampon | `tampon-sol`, `tampon-sag` | `tampon.scad` |
| G5 | Hazne, kapak, hava kanalı | `hazne`, `hazne-kapak`, `hava-kanali` | `hazne.scad` |
| G6 | Motor yatakları | `yatak-sol`, `yatak-sag`, `yatak-firca`, `kayis-sol`, `kayis-sag` | `motor-yatagi.scad` |
| G7 | Tutucular | `tof-tutucu-sag`, `-on`, `-sol`, `switch-tutucu-sol`, `-sag` | `tutucu.scad` |
| G8 | Yan fırça ara parçası | `firca-ara-parca` | `firca-ara-parca.scad` |

Bütün ölçüler `hardware/cad/olculer.scad` dosyasındadır. `-tam` ile biten dosyalar sadece önizleme içindir. Onları basma.

Dosyaları yeniden üretmek için (sadece ölçü değiştirirsen):

```
node hardware/src/build-cad.mjs
node hardware/src/check-cad.mjs
python3 hardware/src/build-sablon.py
```

## Baskı ayarları

ÖNERİ: 0,4 mm meme, 0,2 mm katman yüksekliği. Dosyalar baskı yönünde kaydedilmiştir. Dilimleyicide parçayı döndürme.

| Dosya | Malzeme | Doluluk | Duvar | Destek | Tabladaki yüz | Ölçü (mm) | Süre (yaklaşık) |
|---|---|---|---|---|---|---|---|
| `taban-1` … `4` | PETG (PLA olur) | %30 | 3 | Yok | Alt yüz | 156 × 153 × 4 | 4 × 1,5 saat |
| `ara-kat-1` … `4` | PETG veya PLA | %25 | 3 | Yok | Alt yüz | 142 × 142 × 3 | 4 × 1 saat |
| `kabuk-1` … `4` | PLA | %15 | 3 | Ağaç destek, sadece tabla üstünden | Kenar (alt yüz) | 140 × 140 × 25 | 4 × 3 saat |
| `kabuk-serit-1` … `4` | PLA | %100 | — | Yok | İç yüz | 83 × 16 × 9 | 4 × 15 dakika |
| `bacak-1` … `8` | PLA | %100 | — | Yok | Düz yan yüz | 32 × 20 × 3 | 8 × 10 dakika |
| `tampon-sol`, `tampon-sag` | PETG | %40 | 4 | Yok | Kılavuz dilleri | Yarı yay | 2 × 1,5 saat |
| `hazne` | PETG | %25 | 3 | Yok | Taban | 95 × 116 × 36 | 2 saat |
| `hazne-kapak` | PETG | %25 | 3 | Yok | Üst yüz | 79 × 100 × 9 | 40 dakika |
| `hava-kanali` | PETG | %20 | 3 | Yok | Üst yüz | 126 × 89 × 13 | 1 saat |
| `yatak-*`, `kayis-*` | PETG | %50 | 4 | Yok | Alt yüz | 22 × 24 × 13 | 40 dakika (hepsi) |
| `tof-tutucu-*`, `switch-tutucu-*` | PLA | %50 | 3 | Yok | Alt yüz | 17 × 21 × 10 | 30 dakika (hepsi) |
| `firca-ara-parca` | PETG | %100 | — | Yok | Alt yüz | 5 × 5 × 6 | 10 dakika |

Neden PETG: tabandaki motorlar ve fan ısınır. PETG, PLA'dan daha geç yumuşar. Kabuk motorlardan uzaktır; PLA yeterlidir.

DOĞRULANMADI: süreler yazıcıya göre değişir. Filament miktarı: toplam yaklaşık 700 g. Bir makara (1 kg) yeter.

## Yazıcı yoksa

İki yol vardır. İkisini birlikte de kullanabilirsin.

1. Baskı hizmeti: `hardware/stl/` klasöründeki dosyaları (`-tam` hariç) ve yukarıdaki tabloyu bir 3B baskı hizmetine gönder. Fiyat ve teslim süresini satın alırken kontrol et.
2. Dekota: taban (G1) ve ara katı (G2) dekotadan kes. Şablon: `hardware/templates/sablonlar.pdf` (1:1, A4 sayfalara bölünmüş). Kabuk, tampon, hazne ve küçük parçalar eğri veya küçük olduğu için baskı hizmetine gider.

Dekota yolunda çeyrek yoktur. Plakayı tek parça kesersin (30 × 30 cm levha yeter).

## Hazırlık

> UYARI · 3B yazıcının memesi yaklaşık 230 °C olur. Çalışırken memeye ve tablaya dokunma. · Yazıcıyı havalandırılan bir odada çalıştır (DM-01). · Maket bıçağıyla keserken eldiven giy ve bıçağı kendinden uzağa çek.

GEREKENLER

- Bütün basılmış parçalar (yukarıdaki tablo) veya dekota plakalar ve baskı hizmetinden gelen parçalar.
- P30 aralık parçası ×4 (M3, 48 mm), M3 vida ve somun seti, M2 × 6 vida ×11, M3 kelebek vida ×2, M3 × 16 vida ×2, pul ve kontra somun ×2.
- İki bileşenli epoksi, 240 kum zımpara, kauçuk kapı conta şeridi (10–14 mm), köpük conta bandı (3 mm), çift taraflı köpük bant, P32 filtre.
- Aletler: yıldız ve düz tornavida, pense, maket bıçağı, matkap ve 3,5 mm uç, kumpas veya cetvel, eldiven.
- Dört destek bloğu (DESTEK): yaklaşık 40 × 40 × 65 mm. Kitap, tahta parçası veya basılmış blok olur.
- Süre: baskı hariç 3 saat. Epoksi kurusun diye ek 24 saat.

1. Bütün parçaları masaya diz.
2. Her parçayı dosya tablosundaki adla eşleştir.
3. Destekleri, çapakları ve ipliksi artıkları maket bıçağıyla temizle.
4. Bindirme ve dikiş yüzlerini zımparala.

BAŞARI KONTROLÜ

- 4 taban, 4 ara kat, 4 kabuk çeyreği, 4 ek şeridi, 8 bacak, 2 tampon yarısı, hazne, kapak, kanal, 5 yatak parçası, 5 tutucu ve 1 ara parça hazır (toplam 43 parça).

OLMAZSA

1. Bir parça eğik basıldıysa (köşesi kalkık): tablayı temizle ve o parçayı yeniden bas.
2. Bindirmeler üst üste oturmuyorsa: yüzleri biraz daha zımparala. Zorlama.

NEDEN

Eksik parçayı montajın ortasında fark etmek epoksi kurumuş parçaları söktürür.

## Adım 13.1 · Destekler ve taban plakası

> UYARI · Epoksi cilde yapışır. Eldiven giy. Odayı havalandır.

GEREKENLER

- G1 taban çeyrekleri ×4 (veya dekota taban), M3 × 10 vida ve somun ×4, epoksi, dört destek bloğu.
- Süre: 30 dakika + 24 saat kuruma.

1. Figürde Montaj sırası sekmesini aç ve 1. adımı seç.
2. Dört destek bloğunu masaya kare biçiminde koy. Bloklar arası yaklaşık 180 mm olsun.
3. Taban çeyreklerini bloklara kuru (epoksisiz) yerleştir. Çeyrek numarası figürdeki adla aynı yerde olsun.
4. Bindirmelerin üst üste oturduğunu kontrol et.
5. Bindirme yüzlerine ince epoksi sür.
6. Çeyrekleri yeniden yerleştir.
7. Dikiş deliklerine dört M3 × 10 vidayı tak ve somunla sık.
8. Taşan epoksiyi kurumadan sil.
9. Plakayı 24 saat bloklar üstünde kurumaya bırak.
10. Delikleri 3,5 mm uçla temizle.

Dekota yolu: şablonu 1:1 bas, levhaya yapıştır, dış çizgiyi kes, delikleri del. Bindirme ve vida yoktur.

BAŞARI KONTROLÜ

- Plakanın çapı 280 mm ± 1 mm.
- Plaka masada düz durur. Bir kenarına basınca karşı kenar kalkmaz.
- Hazne açıklığı 80,2 × 101,2 mm (± 0,5 mm).

OLMAZSA

1. Plaka eğikse: epoksi kurumadan önce üstüne düz ve ağır bir kitap koy.
2. Vida deliği hizalanmıyorsa: çeyrek sırası yanlıştır. Figürle karşılaştır.

NEDEN

Taban bütün alt kat parçalarını taşır. Bloklar, alttaki hazne ve motorlar takılırken plakayı masadan yukarıda tutar.

## Adım 13.2 · Motor yatakları, switch tutucuları ve fırça

GEREKENLER

- G6 yatak-sol, yatak-sag, yatak-firca, kayis-sol, kayis-sag; G7 switch-tutucu-sol ve -sag; G8 ara parça.
- P03 tekerlek motorları ×2, P04 tekerlekler ×2, P05 sarhoş teker, P08 switch ×2, P18 fırça motoru, P19 yan fırça.
- M3 × 8 havşa vida ×6, M2 × 6 vida ×8, M3 × 10 vida ve somun ×4, kablo bağı ×1, kumpas.
- Süre: 45 dakika.

1. Figürde 2. adımı seç.
2. Sol ve sağ yatağı tabana ikişer M3 havşa vidayla alttan vidala.
3. Her motorun dişli kutusunu yatağın iki dikmesi arasına oturt. Mil dışarı baksın.
4. Kayışı dikmelerin üstüne koy ve iki M2 vidayla sık.
5. Tekerlekleri millere it.
6. Sarhoş tekeri (P05) öndeki iki deliğe M3 vidayla vidala.
7. Fırça yatağını sol ön köşeye iki M3 vidayla vidala.
8. Fırça motorunu yatağa koy. Mil aşağı baksın. Kablo bağıyla sık.
9. Fırça göbeğinin deliğini kumpasla ölç.
10. Ölçü 5,0 mm değilse `hardware/cad/firca-ara-parca.scad` içinde `GOBEK_D` değerini değiştir ve G8'i yeniden bas.
11. G8 ara parçayı fırça miline it. Yan fırçayı ara parçaya geçir.
12. Switch tutucularını ön kenara birer M3 vidayla tuttur.
13. Switch'leri tutucunun yan yüzüne ikişer M2 vidayla vidala. Kol dışarı baksın.

BAŞARI KONTROLÜ

- Motor yatağında elle oynamaz.
- Tekerlek mili plakaya paralel. Fırça mili plakaya dik.
- Fırça elle çevrilince mil ile birlikte döner.
- Robot dört tekerlek üstünde (iki tekerlek, sarhoş teker, masa) düz durur.

OLMAZSA

1. Motor yatakta oynuyorsa: kayış vidalarını biraz daha sık. Gerekirse kayışın altına 1 mm köpük bant koy.
2. Ara parça milde boşta dönüyorsa: D kesit yüzünü kontrol et. 1 damla CA yapıştırıcı sür.

NEDEN

Yataklar motor milini doğru eksende tutar. Mil eğik olursa robot düz gitmez (AŞAMA 8). Fırça göbeği N20 miline doğrudan oturmaz (S8). G8 bu boşluğu doldurur.

## Adım 13.3 · Fan, hazne ve hava kanalı

GEREKENLER

- G5 hazne, hazne-kapak, hava-kanali; P17 fan; P32 filtre; M3 kelebek vida ×2; köpük conta bandı.
- Süre: 30 dakika.

1. Figürde 3. adımı seç.
2. Fanı (P17) tabanın arka bölümüne koy. Emiş ağzı yukarı baksın.
3. Filtreyi kapak penceresinin altındaki cebe sığacak boyda makasla kes.
4. Filtreyi cebe it.
5. Kanalın alt kenarına köpük conta bandı yapıştır.
6. Kanalı fanın üstüne koy. Kanal deliği fan emiş ağzının üstüne gelsin.
7. Fan vidalarını kanal dillerinden geçir ve tabana sık.
8. Kapağı hazneye bastır.
9. Hazneyi alttan tabandaki açıklığa it.
10. İki kelebek vidayı alttan tak ve elle sık.

BAŞARI KONTROLÜ

- Hazne elle çıkar ve takılır. Kelebek vidalar aletsiz döner.
- Hazne takılıyken kanalın ön ucu kapağın üstüne gelir. Aradaki boşluk 1 mm'den az.
- Robotun altından bakınca emiş yarıkları görünür.

OLMAZSA

1. Hazne açıklığa girmiyorsa: açıklığın kenarlarını zımparala. Hazneyi zorlama.
2. Kanal fanın üstünde sallanıyorsa: conta bandını bir kat daha yapıştır.

NEDEN

Hazne kabuğu açmadan boşaltılır. Robotu ters çevir, iki vidayı sök, hazneyi çek. Filtre tozun fana girmesini önler. Emiş gücünü AŞAMA 18'de ölçersin (DOĞRULANMADI).

## Adım 13.4 · Tampon

GEREKENLER

- G4 tampon-sol ve tampon-sag, M3 × 16 vida ×2, pul ×2, kontra somun ×2, epoksi, kauçuk conta şeridi.
- Süre: 20 dakika + 24 saat kuruma.

1. Figürde 4. adımı seç.
2. İki yarıyı bindirmeden epoksiyle yapıştır. 24 saat kurusun.
3. İki kılavuz dilini tabandaki ±40° yarıklarına oturt.
4. Vidayı alttan yarıktan geçir. Pulu ve kontra somunu tak.
5. Somunu sık, sonra çeyrek tur geri gevşet.
6. Kauçuk şeridi tamponun dış yuvasına yapıştır.

BAŞARI KONTROLÜ

- Tampon elle 3–5 mm geri kayar.
- Tampona bastırınca iki switch'ten tık sesi gelir.
- Bırakınca switch kolu tamponu geri iter.

OLMAZSA

1. Tampon kaymıyorsa: kontra somunu biraz gevşet. Yarığın kenarını zımparala.
2. Switch tık demiyorsa: switch tutucusunu tampona 1 mm yaklaştır.

NEDEN

Tampon çarpmayı switch'e iletir (AŞAMA 10). Kontra somun gevşemeyi önler ve tamponun kaymasına izin verir.

## Adım 13.5 · Ara kat

GEREKENLER

- G2 ara kat çeyrekleri ×4 (veya dekota ara kat), P30 aralık parçası ×4, M3 vida ×8, G7 tof-tutucu-sag, -on, -sol, M2 × 6 vida ×3, epoksi.
- Süre: 30 dakika + 24 saat kuruma.

1. Ara kat çeyreklerini Adım 13.1 gibi birleştir ve kurut.
2. Figürde 5. adımı seç.
3. Dört aralık parçasını tabana alttan M3 vidayla vidala.
4. Ara katı aralık parçalarının üstüne koy. Kablo delikleri arkada kalsın.
5. Ara katı dört M3 vidayla üstten sık.
6. Üç mesafe sensörü tutucusunu ön kenara birer M2 vidayla tuttur.

BAŞARI KONTROLÜ

- Ara kat tabana paralel. Dört köşede yükseklik 48 mm ± 1 mm.
- Tutucular dik durur ve dışarı bakar.

OLMAZSA

1. Ara kat eğikse: aralık parçalarının aynı boyda olduğunu ölç.
2. Vida aralık parçasına girmiyorsa: diş tipini kontrol et (M3).

NEDEN

Ara kat iki pertinaks kartı (AŞAMA 14) ve mesafe sensörlerini taşır. Kartlar motor ve fan kablolarından uzak durur.

## Adım 13.6 · Kabuk ve bacaklar

GEREKENLER

- G3 kabuk çeyrekleri ×4, ek şeritleri ×4, bacaklar ×8, M3 × 8 vida ×4, epoksi veya CA yapıştırıcı, zımpara.
- Süre: 45 dakika + 24 saat kuruma.

1. Figürde 6. adımı seç.
2. Kabuk çeyreklerini masaya ters (iç yüz yukarı) yan yana koy.
3. Dikiş yüzlerine ince epoksi sür ve çeyrekleri birleştir.
4. Her dikişin iç yüzüne bir ek şeridi yapıştır. Şerit dikişin iki yanına eşit taşsın.
5. 24 saat kurusun.
6. Kabuğu ters çevir.
7. Her bacağın pimine bir damla yapıştırıcı sür.
8. Pimi kabuktaki 3 mm deliğe it. Kalın iki bacak (fırça kolu) ön iki deliğe girer.
9. Kabuğu ara katın üstüne koy. Dört dikme ara kattaki deliklere gelsin.
10. Ara katın altından dört M3 × 8 vidayı dikmelere vidala.

BAŞARI KONTROLÜ

- Kabuk masada sallanmaz.
- Robotun en yüksek noktası 90 mm'den alçak (göz tepesi ölçüsü 89,8 mm).
- Bacak uçları 280 mm çap dışına taşmaz. Cetvelle ölç.
- Mesafe sensörü pencereleri ve anahtar penceresi açık.

OLMAZSA

1. Dikiş açıksa: ek şeridini sök, yüzü zımparala, yeniden yapıştır.
2. Bacak pimi deliğe girmiyorsa: deliği 3,5 mm uçla elle aç.
3. Kabuk dikmeye oturmuyorsa: dikme deliklerini kontrol et. Kabuğu döndür.

NEDEN

Kabuk elektroniği tozdan ve darbeden korur. Dikmeler kabuğu ara kata bağlar. Kabuğu AŞAMA 14'te kartları takmak için yeniden sökersin.

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 13):

- [ ] Bütün parçalar 280 mm çap ve 90 mm yükseklik içinde. CAD denetimi: `node hardware/src/check-cad.mjs` → 44 parça GEÇTİ. Gerçek parçayı sen ölçersin.
- [ ] Motor ve sensör ölçüleri BOM ile uyumlu: N20 motor yatakta oturur, VL53L0X tutucuda durur, switch kolu tampona değer. Bunu sen kontrol edersin.
- [ ] Baskı ayarı tablosu ve dekota şablonu var (`hardware/templates/sablonlar.pdf`).

Tamamsa AŞAMA 14'e geç.

## Açık noktalar

- DOĞRULANMADI: emiş gücü. Hava yolu tasarımdır. Fan ve filtre ile gerçek emişi AŞAMA 18'de ölçersin.
- DOĞRULANMADI: TCRT5000 uçurum sensörü deliklerinin yeri senin modülüne uyar mı. Modül kartları farklı olabilir. Deliği kartına göre büyüt.
- DOĞRULANMADI: yan fırça göbek deliği 5 mm. Kumpasla ölç ve `GOBEK_D` değerini değiştir.
- AŞAMA 14 taban plakasına ve ara kata delik ekledi: pil yuvası kablo bağı delikleri, yeni TCRT5000 kablo deliği, havşalı vida delikleri, dört yeni kablo deliği. STL ve şablon dosyaları günceldir. Eski baskıda bu delikleri elle aç (docs/14 "Kararlar").
- 3B robot sayfası (Şekil 1.1) hâlâ basit gövde çizer. CAD gövdesi Şekil 13.1 ve 14.1'de vardır.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| PLA yaklaşık 55–60 °C'de yumuşar; PETG daha yüksek sıcaklıkta yumuşar | Üretici belgesi | Filament üreticilerinin teknik veri sayfaları | Birincil kaynak; değer markaya göre değişir |
| OpenSCAD 2021.01 `projection(cut = true)` ve STL dışa aktarma | Resmî belge | OpenSCAD kullanım kılavuzu | Birincil kaynak |
| 0,4 mm meme ve 0,2 mm katman genel başlangıç ayarıdır | Üretici belgesi | Yazıcı ve dilimleyici belgeleri (ör. Prusa, Ultimaker) | İkincil kaynak |
| Baskı süreleri ve filament miktarı | Kendi hesabım | Bu proje | DOĞRULANMADI, dilimleyicide kontrol et |

Erişim tarihi: 2026-12-11.
