# 19 · Bakım ve yayın

Bu aşamada robotun düzenli bakımını öğrenirsin. Paspası takarsın, hazneyi boşaltırsın, fırçadaki saçı temizlersin ve pili doğru saklarsın. Son bölüm rehberin internet sitesini anlatır.

Sonuç: robot uzun süre aynı güçle temizler. Pil güvenle saklanır. Rehberin tamamı GitHub Pages sitesinde açılır.

Robotun neresindesin: robot AŞAMA 18'de kalibre edildi ve parkurda denendi. Bu aşamada lehim yoktur.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 1.1 · 3B | [01-robot-3b.html](../visuals/01-robot-3b.html) | Bütün robot. Taban altında paspas (P31), yan fırça (P19) ve sarhoş teker (P05) görünür. <b>Ayır</b> ile parçala. Paspasa tıkla: kart yapımını ve bağlantısını gösterir. |
| Şekil 13.1 · 3B | [13-govde-3b.html](../visuals/13-govde-3b.html) | Gövde parçaları: taban plakası, toz haznesi (G5), filtre (P32), fırça ara parçası (G8). |

![Şekil 1.1 · Robot 3B](../visuals/png/01-robot-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Bakım | Robotun parçalarını düzenli temizleme ve kontrol etme. |
| Toz haznesi (G5) | Emilen tozu ve saçı toplayan kutu. Robotun altından çıkar. |
| Filtre (P32) | Haznedeki tozun fana geçmesini önleyen ince sünger veya HEPA parçası. |
| Paspas (P31) | Robotun arkasındaki mikrofiber bez. Cırt bantla takılır ve sökülür. |
| Saklama voltajı | Uzun süre kullanılmayacak lityum pilin bekletildiği yarı dolu seviye. |
| GitHub Pages | GitHub'ın depodaki dosyalardan ücretsiz web sitesi yapan hizmeti. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Paspas takma adımı bu aşamaya eklendi (19.1). Paspas, taban altındaki iki 4 mm deliğin arasına yapışan cırt bantla tutulur. Kablo bağı kullanılmaz. | AŞAMA 13–14 paspası takmadı. Kablo bağı tabanın üst yüzünden fanın altından geçmek zorunda kalır; delikler yer işareti olarak kalır. | `docs/19` |
| Paspas zemine hafifçe değer. Kalınlık taban altı boşluğu kadardır: 10 mm. | Paspas çok bastırırsa tekerlek yükü azalır ve tekerlek kayar. | `docs/19` |
| Uzun saklama voltajı: hücre başına yaklaşık 3,7–3,8 V, yani pil 11,1–11,4 V. | Lityum hücre tam dolu veya tam boş beklerken daha hızlı yaşlanır. DOĞRULANMADI: senin hücre modelinin önerisi; veri sayfasını oku. | `docs/19` |
| Bağlantı ve görsel denetimi: `node site/src/check-links.mjs`. | Kabul ölçütü "tüm linkler çalışıyor, tüm görseller açılıyor". | `site/src/check-links.mjs` |
| Her rehber sayfasının altına önceki ve sonraki aşama bağlantısı eklendi. | Okuyucu rehberi 00'dan 19'a sırayla gezer. Bağlantıları Jekyll sayfa listesinden üretir; elle bakım gerekmez. | `_layouts/default.html`, `site/rehber.css` |
| Site, depodaki dosyalardan GitHub Pages ile yayınlanır. Yeni iş akışı (workflow) dosyası eklenmedi. | Site zaten yayında. Her push sonrası Pages kendini yeniler. | `README.md` |

## Dosyalar

| Dosya | Görev |
|---|---|
| `docs/19-bakim.md` | Bu rehber. |
| `site/src/check-links.mjs` | Rehber ve figürlerdeki bütün göreli bağlantıları ve görselleri dener. |
| `site/src/build-index.mjs` | Açılış sayfasını (`index.html`) üretir. |

## Bakım takvimi

| Ne zaman | İş | Adım |
|---|---|---|
| Her temizlikten sonra | Hazneyi boşalt. Filtreyi silkele. | 19.2 |
| Haftada bir | Yan fırçadaki ve tekerlek millerindeki saçı temizle. | 19.3 |
| Haftada bir | Paspası yıka. | 19.4 |
| Haftada bir | Mesafe sensörü pencerelerini ve uçurum sensörü gözlerini sil. | 19.5 |
| Ayda bir | Filtreyi değiştir. Vidaları ve kabloları kontrol et. | 19.2, 19.7 |
| 2 haftadan uzun kullanmayacaksan | Pili saklama voltajına getir ve ayır. | 19.6 |

## Adım 19.1 · Paspası yap ve tak

> UYARI · Robotu ters çevirmeden önce anahtarı kapat. Yan fırça ve tekerlekler elle dönebilir; parmağını sıkıştırma.

GEREKENLER

- P31: mikrofiber bez (en az 70 × 120 mm), yapışkanlı cırt bant (sert ve yumuşak yüz, 25 mm genişlik, 2 × 65 mm).
- Kumaş yapıştırıcısı veya iğne iplik, izopropil alkol ve bez, makas, cetvel, kalem.
- Süre: 30 dakika (yapıştırıcının kuruması hariç).
- Şekil 1.1: [01-robot-3b.html](../visuals/01-robot-3b.html), parça P31.

1. Robotu yumuşak bir bezin üstüne ters koy.
2. Taban plakasının arka bölümünde iki küçük deliği (4 mm) bul. Aralarında yaklaşık 75 mm vardır.
3. İki deliğin arasındaki yüzeyi alkollü bezle sil ve kurut.
4. Sert cırt banttan 25 × 65 mm bir parça kes.
5. Sert parçayı iki deliğin tam arasına yapıştır. Parça delikleri kapatmasın.
6. Parçayı 30 s parmağınla bastır.
7. Mikrofiber bezi 65 mm uzunluğunda kes.
8. Bezi 25 mm genişlikte birkaç kat katla. Katlı bezin kalınlığı yaklaşık 10 mm olsun.
9. Katları kumaş yapıştırıcısıyla veya iplikle birleştir.
10. Yumuşak cırt banttan 25 × 65 mm kes ve katlı bezin bir yüzüne yapıştır.
11. Yapıştırıcının kurumasını bekle (paketteki süre kadar).
12. Paspası sert cırt banda bastır.
13. Robotu düz zemine çevir.

BAŞARI KONTROLÜ

- Paspas elle hafifçe çekince yerinde kalır. Kuvvetle çekince sökülür.
- Robot düz zemindeyken bir kâğıt şeridi paspasın altına hafif zorlanarak girer.
- `tests/encoders` düz gitme testi paspas takılıyken de 2000 mm ± 40 mm verir (Adım 18.1 sıra 3).

OLMAZSA

1. Kâğıt şerit paspasın altına kolay giriyorsa: paspas zemine değmiyor. Bezi bir kat daha katla.
2. Robot düz gitmiyor veya tekerlek kayıyorsa: paspas çok bastırıyor. Bir kat azalt.
3. Sert cırt bant tabandan kalkıyorsa: yüzeyi yeniden alkolle sil ve yeni bant yapıştır. Yine kalkarsa bandın iki ucuna birer damla hızlı yapıştırıcı sür.

NEDEN

Paspas süpürmeden sonra kalan ince tozu siler (B1). Tabandaki iki delik paspasın yerini gösterir. DOĞRULANMADI: paspasın tekerlek tutuşuna etkisi. Düz gitme testi bunu ölçer.

## Adım 19.2 · Hazneyi boşalt ve filtreyi temizle

> UYARI · Anahtarı kapat. Fan dururken hazneyi çıkar. Tozu açık havada veya çöp kutusunun içinde silkele; tozu soluma.

GEREKENLER

- Çöp kutusu, kuru fırça (eski diş fırçası), yeni filtre malzemesi (P32, ayda bir).
- Süre: 5 dakika.

1. Anahtarı kapat.
2. Robotu ters çevir.
3. Hazneyi tutan iki kelebek vidayı elle sök.
4. Hazneyi aşağı doğru çek.
5. Hazne kapağını çıkar.
6. Hazneyi çöp kutusuna boşalt.
7. Filtreyi kapaktaki cebinden çıkar ve çöp kutusunun içinde silkele.
8. Filtrenin iki yüzünü kuru fırçayla temizle.
9. Filtreyi cebine geri it.
10. Kapağı hazneye bastır.
11. Hazneyi açıklığa geri it ve kelebek vidaları elle sık.

BAŞARI KONTROLÜ

- Hazne boştur. Filtrenin iki yüzünde de toz tabakası görünmez.
- Hazne açıklığa tam oturur. Kelebek vidalar elle sıkıdır.

OLMAZSA

1. Filtre silkelenince temizlenmiyorsa: filtreyi yenisiyle değiştir. P32 malzemesinden aynı boyda kes (Adım 13.3).
2. Hazne açıklığa girmiyorsa: kapağın tam oturduğunu kontrol et. Kenara toz sıkışmışsa sil.

NEDEN

Dolu hazne ve tıkalı filtre hava akışını azaltır. Fan dönse bile toz emilmez. Filtreyi su ile yıkama; ıslak filtre fanı zorlar ve küflenebilir.

## Adım 19.3 · Yan fırçayı ve tekerlekleri temizle

> UYARI · Anahtarı kapat. Makası kendinden uzağa doğru kullan. Fırça kılına ve kablolara kesme.

GEREKENLER

- Küçük makas veya dikiş sökücü, cımbız, kuru bez.
- Süre: 10 dakika.

1. Anahtarı kapat ve robotu ters çevir.
2. Yan fırçayı (P19) ara parçadan (G8) yukarı çekerek çıkar.
3. Fırça göbeğine ve mile sarılı saçı makasla kes.
4. Kesilen saçı cımbızla çek.
5. Ara parçanın mile sıkı oturduğunu kontrol et.
6. Fırçayı ara parçaya geri tak.
7. İki tekerleği elle çevir. Mil ile gövde arasındaki saçı cımbızla çek.
8. Sarhoş tekerin (P05) bilyesini elle çevir. Bilye takılıyorsa çevresindeki tozu bezle sil.

BAŞARI KONTROLÜ

- Fırça elle çevrilince serbest döner ve takılmaz.
- İki tekerlek elle aynı kolaylıkta döner.
- Sarhoş teker bilyesi her yöne serbest döner.

OLMAZSA

1. Fırça kılları eğilmişse: fırçayı 1 dakika sıcak suda tut ve kurut. Düzelmezse yenisini tak (P19).
2. Ara parça milde boşluk yapıyorsa: yenisini bas (G8, AŞAMA 13).
3. Tekerlek zor dönüyorsa: motor yatağındaki saçı kontrol et. Sorun tablosunun 8. satırına bak (AŞAMA 18).

NEDEN

Saç, mile sarılınca motoru zorlar. Fırça motoru ısınır ve tekerlek yavaşlar. Robot bu yüzden düz gitmez veya sıkışma sanar.

## Adım 19.4 · Paspası yıka

GEREKENLER

- Ilık su, az miktarda sıvı sabun, leğen.
- Süre: 10 dakika (kuruma hariç).

1. Paspası cırt banttan çek ve çıkar.
2. Paspası ılık sabunlu suda elle yıka.
3. Paspası temiz suyla durula.
4. Suyunu elle sık. Bükerek sıkma.
5. Paspası düz bir yerde tamamen kurut.
6. Kuru paspası cırt banda bastır.

BAŞARI KONTROLÜ

- Paspas kuru ve temizdir. Katları ayrılmamıştır.

OLMAZSA

1. Katlar ayrılmışsa: yeniden yapıştır veya dik (Adım 19.1, 9. madde).
2. Cırt bant tutmuyorsa: yumuşak yüzdeki tüyü temizle veya bandı değiştir.

NEDEN

Kirli paspas zemini siler ama kiri yayar. Islak paspas robotun altına su damlatır. Robot yalnızca kuru veya hafif nemli paspasla çalışır; elektronik suya dayanıklı değildir.

## Adım 19.5 · Sensörleri sil

> UYARI · Anahtarı kapat. Sensörlere sıvı püskürtme. Bezi sadece hafif nemlendir.

GEREKENLER

- Mikrofiber bez veya kulak çubuğu, kuru.
- Süre: 5 dakika.

1. Anahtarı kapat.
2. Üç mesafe sensörü penceresini (kabuğun önü, solu ve sağı) kuru bezle sil.
3. Robotu ters çevir.
4. İki uçurum sensörünün (P07) gözlerini kulak çubuğuyla sil.
5. Tamponun (G4) arkasında sıkışan tozu ve kılı çek.
6. Robotu düz zemine koy ve tamponu elle it. Tampon geri yaylanmalı.

BAŞARI KONTROLÜ

- Ana programın durum satırında boş alanda `on` değeri 1200'dür ("engel yok").
- Durum satırında robot zemindeyken `ucurum 00` yazar.
- Tamponu itince `tampon` değeri değişir, bırakınca geri döner.

OLMAZSA

1. `ucurum 11` gösteriyorsa: göz hâlâ kirli olabilir. Yeniden sil. Düzelmezse sorun tablosunun 10. satırına bak (AŞAMA 18).
2. Tampon geri gelmiyorsa: tampon ile gövde arasındaki tozu temizle.

NEDEN

Toz kızılötesi ışığı keser. Kirli uçurum gözü zemini görmez ve robotu boşuna durdurur. Kirli mesafe penceresi engeli geç görür.

## Adım 19.6 · Pili sakla

> UYARI · Lityum pil: şişmiş, ezik, ısınan veya kokan pili kullanma ve şarj etme. Pili metal eşyalarla aynı kutuya koyma. Şarjı gözetimsiz bırakma. Hasarlı hücreyi çöpe atma; pil toplama noktasına götür.

GEREKENLER

- Multimetre veya telefon sayfası (AŞAMA 16), şarj adaptörü (P12).
- Kuru, serin bir yer (oda sıcaklığı). Yanmaz bir kutu (metal kutu, içi bezle kaplı; hücreler metale değmesin).
- Süre: 10 dakika, şarj veya boşaltma hariç.

1. Pil voltajını oku (telefon sayfası veya multimetre).
2. Pil 11,4 V üstündeyse: robotu parkurda çalıştır ve voltaj 11,4 V'a inince durdur.
3. Pil 11,1 V altındaysa: şarj et ve voltaj 11,1 V'u geçince şarjı durdur.
4. Anahtarı kapat.
5. XT60 fişini (P16) ayır.
6. Robotu serin ve kuru bir yerde sakla. Güneş alan pencere önüne ve ısıtıcı yanına koyma.
7. Ayda bir voltajı ölç. Voltaj 10,8 V altına inerse 11,1–11,4 V'a kadar şarj et.
8. Robotu yeniden kullanmadan önce pili tam şarj et.

BAŞARI KONTROLÜ

- Saklamada pil voltajı 11,1–11,4 V arasındadır.
- XT60 fişi ayrıdır.
- Ayda bir ölçüm kaydı vardır.

OLMAZSA

1. Pil saklamada hızlı düşüyorsa (bir ayda 0,3 V'tan çok): XT60'ın ayrı olduğunu kontrol et. Hücreleri tek tek ölç. Düşük hücreyi değiştir (AŞAMA 6 hücre kuralları).
2. Pil 9,0 V altına inmişse: şarj etme. Hücreleri tek tek ölç. Hücre başına 3,0 V altındaki hücreyi kullanma ve değiştir.

NEDEN

XT60 ayrıyken BMS ve gerilim bölücü pilden akım çekmez. Lityum hücre yarı dolu ve serin beklerken daha yavaş yaşlanır. DOĞRULANMADI: saklama voltajı aralığı genel öneridir; kendi hücre modelinin veri sayfasındaki öneriye uy.

## Adım 19.7 · Aylık kontrol

> UYARI · Kabuğu sökmeden önce anahtarı kapat ve XT60 fişini ayır.

GEREKENLER

- Tornavida, multimetre, el feneri.
- Süre: 20 dakika.

1. Anahtarı kapat ve XT60 fişini ayır.
2. Kabuğun dört vidasını alttan sök ve kabuğu kaldır (Adım 17.3'ün tersi).
3. Kartlardaki kabloları el feneriyle kontrol et. Kopuk, ezik veya erimiş yalıtım ara.
4. JST fişlerinin yuvaya tam oturduğunu kontrol et.
5. Aralık parçalarının (P30) vidalarını sık.
6. Sigortayı (P14) çıkar ve multimetre ile süreklilik ölç. Öterse geri tak.
7. Kabuğu tak ve vidaları sık.
8. XT60 fişini tak.
9. `tests/montaj` programını yükle ve altı testi çalıştır (AŞAMA 14).
10. Ana programı yeniden yükle.

BAŞARI KONTROLÜ

- `tests/montaj` altı satırda `GECTI` yazar.
- Kablolarda kopuk veya erimiş yalıtım yoktur.

OLMAZSA

1. Bir test `KALDI` yazıyorsa: AŞAMA 18 sorun tablosunda o modülün satırına bak.
2. Erimiş yalıtım varsa: robotu kullanma. O hattın kablosunu değiştir ve akımı ölç. Kablo kesiti 18 AWG olmalıdır.

NEDEN

Robot sürekli titrer. Vidalar gevşer ve fişler yerinden çıkabilir. Erken bulunan küçük bir gevşeklik kısa devreyi önler.

## Yayın · GitHub Pages sitesi

Rehberin tamamı internette açılır: <https://kaansavukduran.github.io/temizrobot/>.

- Açılış sayfasında 20 aşama altı gruba ayrılır. Görsel olan aşamalarda resme tıkla. [Baskı kataloğundan](../baski/) yedek parça indir.
- Her rehber sayfası (`docs/NN-ad.md`) sitede `docs/NN-ad.html` olarak açılır.
- Her rehber sayfasının altında önceki ve sonraki aşamanın bağlantısı vardır.
- Varsayılan tema koyudur. Sağ üstteki "Açık tema" düğmesi açık temayı seçer. Tarayıcı seçimi saklar.
- Depoya her push sonrası GitHub Pages siteyi kendiliğinden yeniler. Yenileme birkaç dakika sürebilir.
- Baskı paketi ve açılış sayfasını sırasıyla `node site/src/build-print.mjs` ve `node site/src/build-index.mjs` komutlarıyla üret.
- Bağlantıları denetle: `node site/src/check-links.mjs`.

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 19):

- [x] Bakım rehberi: hazne boşaltma (19.2), fırça temizliği ve saç sarılması (19.3), paspas yıkama (19.4), pil saklama (19.6). Ek: paspas takma (19.1), sensör temizliği (19.5), aylık kontrol (19.7).
- [x] Tüm göreli bağlantılar çalışıyor ve tüm görseller dosyada var: `check-links.mjs` GEÇTİ.
- [x] Tüm test programları derleniyor: ana program ve 10 test programı `pio run` SUCCESS.
- [x] Önceki sürümde her 3B sayfa exploded-3d-q denetiminden 0 hatayla geçiyor: 16 sayfa.
- [x] Önceki sürümde rehber sayfaları sırayla bağlı: yerel Jekyll derlemesinde 20 sayfanın her biri önceki ve sonraki aşamaya bağlanır.
- [x] Önceki sürümde GitHub Pages adresi açılıyor: açılış sayfası ve örnek rehber sayfaları HTTP 200 döndü (2026-12-11).
- [ ] Rehber baştan sona gezilebiliyor. Bunu sen dener ve onaylarsın: açılış sayfasından 00'dan 19'a kadar her rehberi aç.
- [ ] Paspas takılıyken düz gitme testi 2000 mm ± 40 mm. Bunu sen ölçersin (19.1).

Bu son aşamadır. Fiziksel kontrollerini tamamlayıp ölçümlerini kaydet.

## Açık noktalar

- DOĞRULANMADI: lityum hücrenin saklama voltajı aralığı. Genel öneri hücre başına 3,7–3,8 V'tur. Hücre modelinin veri sayfası esastır.
- DOĞRULANMADI: paspasın tekerlek tutuşuna etkisi. Düz gitme testi bunu ölçer.
- Paspas Şekil 1.1'de hilal biçiminde çizilmiştir. Bu rehber 25 × 65 mm düz şerit paspas önerir. İkisi de tabanın arka bölümüne, iki delik arasına takılır.
- Ön bacakların açısı ±27°'dir (`olculer.scad`).

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| Lityum iyon hücre yarı dolu ve serin saklanınca daha yavaş yaşlanır | Veri sayfası ve uygulama notu | Hücre üreticilerinin teknik belgeleri | Genel bilgi; kendi hücre modelinin belgesini oku. Değer aralığı DOĞRULANMADI |
| GitHub Pages, depo dosyalarından site üretir; .md dosyaları Jekyll ile .html olur | Resmî belge | GitHub Docs, "About GitHub Pages and Jekyll" | Birincil kaynak |
| Paspas delikleri tabanda var | Kendi tasarımım | Bu proje, `hardware/cad/taban.scad` | CAD dosyası |

Erişim tarihi: 2026-12-11.
