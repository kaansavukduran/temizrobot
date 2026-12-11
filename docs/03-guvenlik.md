# 03 · Güvenlik ve çalışma alanı

Bu sayfa robotu yaparken uyacağın güvenlik kurallarını verir. Her kural tek cümledir. Her kuralın bir kodu vardır. Rehberin sonraki adımları bu kodlara link verir.

Kural kodları:

| Önek | Konu |
|---|---|
| LP | Lityum pil |
| KD | Kısa devre |
| HV | Havya ve sıcak aletler |
| DM | Lehim dumanı ve havalandırma |
| KR | Kurşun ve temizlik |
| GZ | Göz koruması |
| AD | Acil durum |

Bu aşamada lehim veya kablo bağlantısı yoktur. Bu yüzden bu sayfada figür yoktur.

## 1. Lityum pil kuralları

Lityum pil bu projedeki en büyük risktir. Hasarlı veya kısa devre olan bir hücre çok ısınır. Isınan hücre alev alabilir. Bu bölüm bu yüzden en üsttedir.

Terimler:

- Hücre: tek bir 18650 lityum iyon pil (P10). 18650, hücrenin ölçüsüdür: 18 mm çap, 65 mm boy.
- Paket: pil yuvasına (P09) seri takılı üç hücre. Paketin voltajı 9,0–12,6 V arasındadır.
- BMS (pil yönetim kartı, P11): paketi aşırı şarjdan, aşırı boşalmadan ve kısa devreden koruyan kart.

Kurallar:

- **LP-01** · Hücreye (P10) lehim yapma.
- **LP-02** · Hücreleri sadece pil yuvasına (P09) tak.
- **LP-03** · Paketi BMS (P11) olmadan kullanma.
- **LP-04** · Pilin artı ve eksi ucunu hiçbir metalle birbirine değdirme.
- **LP-05** · Ezilmiş, delinmiş, şişmiş veya akıntı yapan hücreyi kullanma.
- **LP-06** · Dış kılıfı yırtık veya soyulmuş hücreyi kullanma.
- **LP-07** · Yere düşen hücrede ezik varsa o hücreyi kullanma.
- **LP-08** · Paketteki üç hücreyi aynı model ve aynı yaştan seç.
- **LP-09** · Paketi sadece 12,6 V Li-ion şarj adaptörü (P12) ile şarj et.
- **LP-10** · Şarjı gözetimsiz bırakma.
- **LP-11** · Şarjı uyurken veya evde kimse yokken yapma.
- **LP-12** · Şarjı yanmaz bir zeminde yap.
- **LP-13** · Şarj yerinin yakınına kâğıt, kumaş veya yanıcı sıvı koyma.
- **LP-14** · Şarj sırasında pil elle tutulamayacak kadar ısınırsa adaptörü prizden çek.
- **LP-15** · Hücreyi güneşte, arabada veya ısıtıcının yanında bırakma.
- **LP-16** · Robotu kullanmadığın zaman anahtarı (P15) kapat.
- **LP-17** · Robotu bir haftadan uzun saklayacaksan XT60 (P16) bağlantısını ayır.
- **LP-18** · Eski veya hasarlı hücreyi çöpe atma, pil toplama kutusuna ver.

Bu kuralların nedeni:

- Havya hücrenin içini ısıtır. Isı hücreye zarar verir. Bu yüzden hücreye kablo lehimlenmez. Hücre yuvaya takılır (LP-01, LP-02).
- Yırtık kılıf, hücrenin metal gövdesini açığa çıkarır. Metal gövde eksi uçtur. Yanındaki metale değerse kısa devre olur (LP-06).
- Farklı hücreler farklı hızda boşalır. Zayıf hücre aşırı boşalır ve zarar görür (LP-08).
- Şarj sırasında bir sorun olursa hemen müdahale etmen gerekir. Bu yüzden şarjın yanında kal (LP-10, LP-11).

## 2. Kısa devre kuralları

Kısa devre, artı ucun eksi uca direnç olmadan bağlanmasıdır. Kısa devrede çok büyük akım akar. Kablo ve parçalar çok ısınır. Kıvılcım çıkabilir. Bu robotun 12,6 V voltajı elektrik çarpmasına neden olmaz. Asıl tehlike ısı ve yangındır.

Kurallar:

- **KD-01** · Pille çalışırken yüzük, saat ve bileziği çıkar.
- **KD-02** · Metal bir aletle pilin iki ucuna aynı anda dokunma.
- **KD-03** · Kablo bağlarken anahtarı (P15) kapalı tut.
- **KD-04** · Bir bağlantıyı değiştirmeden önce XT60 (P16) bağlantısını ayır.
- **KD-05** · Açıkta kalan her kablo ucunu daralan makaron (P29) ile yalıt.
- **KD-06** · Sigorta (P14) yerine asla tel veya folyo takma.
- **KD-07** · Yanan sigortayı sadece 5 A bıçak sigorta ile değiştir.
- **KD-08** · Masada açıkta vida, somun ve kesilmiş tel ucu bırakma.
- **KD-09** · Kırmızı kabloyu sadece artı, siyah kabloyu sadece eksi için kullan.
- **KD-10** · İlk kez güç vermeden önce artı ile eksi arasını multimetre (A06) ile ölç.

Bu kuralların nedeni:

- Sigorta (P14), kısa devrede kendini yakar ve akımı keser. Sigortanın yerine tel takarsan koruma kalmaz (KD-06, KD-07).
- Kırmızı-siyah kuralı, ters bağlantıyı önler. Ters bağlantı parçaları bozar (KD-09).
- İlk güç ölçümünü AŞAMA 6 adım adım anlatır (KD-10).

3B yazıcı kullanacaksan [filament güvenliğini](../baski/rehber.html#filament) ve [sıvı reçine önlemlerini](../baski/rehber.html#recine) işe başlamadan oku.

## 3. Havya ve sıcak aletler

Havyanın (A01) ucu yaklaşık 300–400 °C olur. Isı tabancası (A08) da yüzlerce derece sıcak hava üfler. İkisi de kapattıktan sonra birkaç dakika sıcak kalır. DOĞRULANMADI: soğuma süresi havya modeline göre değişir.

Kurallar:

- **HV-01** · Havyayı her zaman standında (A04) tut.
- **HV-02** · Havyayı sadece sap kısmından tut.
- **HV-03** · Düşen havyayı yakalamaya çalışma.
- **HV-04** · Havya kablosunu masanın kenarından sarkıtma.
- **HV-05** · Havya açıkken masadan ayrılma.
- **HV-06** · İş bitince havyanın fişini prizden çek.
- **HV-07** · Havyayı soğumadan kutusuna koyma.
- **HV-08** · Isı tabancasının (A08) ucuna ve sıcak havaya elini tutma.
- **HV-09** · Isı tabancasını pile (P10) doğru tutma.
- **HV-10** · Açık alkol şişesini havyanın veya ısı tabancasının yanına koyma.
- **HV-11** · Lehim yaparken uzun saçını topla.
- **HV-12** · Sıcak aletleri çocukların ve evcil hayvanların ulaşabileceği yerde bırakma.

Bu kuralların nedeni:

- Düşen havyayı yakalarsan sıcak ucu tutabilirsin. Havyayı düşmeye bırak ve sonra fişini çek (HV-03).
- Isı tabancasının havası pili ısıtır. Isınan pil zarar görür (HV-09).

## 4. Lehim dumanı ve havalandırma

Lehim telinin (A02) içinde reçine (flux) vardır. Reçine erirken duman çıkarır. Bu duman solunum yollarını tahriş eder. HSE (Birleşik Krallık İş Sağlığı ve Güvenliği Kurumu), reçine dumanını meslek astımının önemli nedenlerinden biri olarak sayar.

Kurallar:

- **DM-01** · Lehimden önce pencereyi aç.
- **DM-02** · Yüzünü dumanın üstüne eğme.
- **DM-03** · Küçük bir fanla dumanı yüzünden uzağa, pencereye doğru it.
- **DM-04** · Her 30 dakikada bir mola ver.
- **DM-05** · Öksürük, hırıltı veya göğüs sıkışması olursa lehimi hemen bırak.
- **DM-06** · Astımın varsa lehime başlamadan önce doktoruna danış.

Bu kuralların nedeni:

- Duman havyadan yukarı yükselir. Yüzün havyanın tam üstündeyse dumanı solursun (DM-02).
- DM-04 bir ÖNERİ'dir. Mola, odanın havalanmasına zaman verir.

## 5. Kurşun ve temizlik

Kurşunlu lehim (Sn63/Pb37: %63 kalay, %37 kurşun) daha kolay erir. Kurşun zehirlidir. Kurşun ele bulaşır ve ağız yoluyla vücuda girer. Kurşunsuz lehim de reçine içerir. Bu yüzden bu kurallar iki lehim türü için de geçerlidir.

Kurallar:

- **KR-01** · Lehimden sonra ellerini sabun ve suyla yıka.
- **KR-02** · Lehim masasında yiyecek ve içecek bulundurma.
- **KR-03** · Lehim yaparken yüzüne ve ağzına dokunma.
- **KR-04** · Lehim telini ağzına alma.
- **KR-05** · Mutfak tezgâhında veya yemek masasında lehim yapma.
- **KR-06** · Lehim artıklarını ve kesilmiş tel uçlarını kapaklı küçük bir kutuda topla.
- **KR-07** · Lehim telini çocukların ulaşamayacağı yerde sakla.

## 6. Göz koruması

Kesilen tel uçları hızla fırlar. Sıcak lehim ve reçine sıçrayabilir.

Kurallar:

- **GZ-01** · Lehim yaparken koruyucu gözlük (A09) tak.
- **GZ-02** · Tel ucu keserken de gözlük tak.
- **GZ-03** · Keserken tel ucunu parmağınla tut.
- **GZ-04** · Havyadaki fazla lehimi silkeleyerek atma.
- **GZ-05** · Pil yuvası ve BMS ile çalışırken de gözlük tak.

Bu kuralların nedeni:

- Tutulan tel ucu fırlamaz (GZ-03).
- Silkelenen lehim damlası göze, cilde veya zemine sıçrar. Fazla lehimi pirinç süngerde (A04) temizle (GZ-04).

## 7. Acil durum

Bu bölümü işe başlamadan önce oku. Acil durumda okumaya zamanın olmaz.

Kurallar:

- **AD-01** · Yanan yeri hemen 20 dakika serin akan su altında tut.
- **AD-02** · Yanığa buz, yağ veya krem koyma.
- **AD-03** · Yanık avucundan büyükse veya yüzündeyse acil servise git.
- **AD-04** · Göze bir şey sıçrarsa gözü bol temiz suyla yıka.
- **AD-05** · Gözü yıkadıktan sonra doktora git.
- **AD-06** · Pilden duman, ıslık sesi veya alev çıkarsa pile dokunma.
- **AD-07** · Pil alev alırsa odadan çık ve kapıyı kapat.
- **AD-08** · Yangında hemen 112'yi ara.

Bu kuralların nedeni:

- Akan su yanığın derinleşmesini durdurur. Buz cilde ayrıca zarar verir (AD-01, AD-02). Kaynak: NHS yanık rehberi (aşağıda).
- Lityum pil yangını kendi kendine yeniden alevlenebilir. Yangını söndürmeye çalışma. Odadan çık ve itfaiyeyi ara (AD-07, AD-08). DOĞRULANMADI: söndürme yöntemleri bu rehberin kapsamı dışındadır.

## Adım 3.1 · Çalışma alanını hazırla

> **GÜVENLİK UYARISI · HAVYA VE DUMAN**
> Bu adımda havyayı prize takma. Sadece yerini hazırla. Kurallar: HV-01, HV-04, DM-01, KR-05.

GEREKENLER

- Sağlam bir masa. ÖNERİ: en az 60 × 90 cm.
- Yanmaz bir altlık: seramik fayans veya metal tepsi. ÖNERİ: en az 30 × 30 cm.
- Havya standı ve pirinç sünger (A04).
- Koruyucu gözlük ve küçük bir fan (A09).
- Masa lambası.
- Topraklı priz. Uzatma kablosu gerekirse topraklı olsun.
- Kapaklı küçük bir kutu (lehim artıkları için).
- Süre: 30 dakika.

1. Pencereye yakın bir masa seç.
2. Masanın mutfakta olmadığını kontrol et.
3. Masanın üstünden kâğıt, kumaş ve yanıcı sıvıları kaldır.
4. Yanmaz altlığı masanın ortasına koy.
5. Havya standını altlığın üstüne koy.
6. Standı elini kullandığın tarafa koy.
7. Prizi standın arka tarafında kalacak biçimde konumla.
8. Fanı masanın pencere tarafına koy.
9. Fanın yönünü pencereye doğru çevir.
10. Lambayı altlığın üstünü aydınlatacak biçimde konumla.
11. Gözlüğü ve kapaklı kutuyu masanın üstüne koy.
12. Yiyecek ve içecekleri masadan kaldır.

BAŞARI KONTROLÜ

- Havya standı yanmaz altlığın üstündedir.
- Havya kablosu stand ile priz arasında gergin değildir ve masanın kenarından sarkmaz.
- Pencere açılır ve fan çalışır.
- Masanın üstünde yanıcı madde, yiyecek ve içecek yoktur.
- Altlığın üstü gölgesiz aydınlıktır.

OLMAZSA

1. Kablo kısaysa: standı prize yaklaştır. Masa kenarından sarkan kablo bırakma.
2. Pencere yoksa: kapıyı aç ve fanı kapıya doğru çevir.
3. Masa küçükse: altlık ve stand için yer aç. Diğer eşyaları başka bir masaya koy.

NEDEN

Düzenli bir alan kazayı önler. Sıcak havya yanmaz zemin üstünde durur. Duman yüzünden uzağa gider. Kablo takılıp havyayı düşürmez.

## Adım 3.2 · Şarj yerini hazırla

> **GÜVENLİK UYARISI · LİTYUM PİL**
> Bu adımda pili şarj etme. Sadece şarj yerini seç. Kurallar: LP-10, LP-11, LP-12, LP-13.

GEREKENLER

- Yanmaz bir altlık: seramik fayans veya metal tepsi.
- Topraklı priz.
- Süre: 15 dakika.

1. Gün içinde yanında kalabileceğin bir oda seç.
2. Odada prize yakın bir yer seç.
3. Seçtiğin yerin halı, perde veya mobilya kumaşı üstünde olmadığını kontrol et.
4. Yanmaz altlığı bu yere koy.
5. Altlığın çevresindeki kâğıt, kumaş ve yanıcı sıvıları kaldır.
6. Odadan çıkış yolunun açık olduğunu kontrol et.
7. Bu yeri not defterine yaz.

BAŞARI KONTROLÜ

- Şarj yeri yanmaz bir altlığın üstündedir.
- Altlığın çevresinde en az 1 m boyunca yanıcı madde yoktur. ÖNERİ: 1 m mesafe.
- Şarj yerinden odanın kapısına engelsiz yürünür.

OLMAZSA

1. Uygun bir yer bulamazsan: mutfakta, ocaktan uzak bir tezgâhı seç.
2. Bu tezgâhta yiyecek varsa: şarj öncesi yiyecekleri kaldır.

NEDEN

Hasarlı bir pil şarj sırasında ısınabilir. Yanmaz zemin, ısının çevreye geçmesini yavaşlatır. Açık çıkış yolu, acil durumda odadan hızla çıkmanı sağlar.

ÖNERİ: odaya bir duman dedektörü tak. Duman dedektörü B3 listesinde yoktur. İsteğe bağlıdır.

## Adım 3.3 · Her çalışmadan önce kontrol et

GEREKENLER

- Bu sayfa (basılı veya ekranda).
- Süre: 2 dakika.

1. Pencereyi aç.
2. Gözlüğü tak.
3. Yüzüğü, saati ve bileziği çıkar.
4. Robotun anahtarını (P15) kapat.
5. XT60 (P16) bağlantısını ayır.
6. Masada yiyecek ve içecek olmadığını kontrol et.
7. Havyanın standında olduğunu kontrol et.

BAŞARI KONTROLÜ

- Yedi maddenin hepsi tamamdır.

OLMAZSA

1. Bir madde eksikse: o maddeyi tamamla ve listeye baştan başla.

NEDEN

Kısa bir kontrol listesi, yorgunken bile kuralları uygulamanı sağlar. ÖNERİ: bu listeyi yazdır ve çalışma masasının yanına as.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Link | Kanıt |
|---|---|---|---|---|
| Yanığı 20 dakika serin akan su altında tut. Buz, yağ veya krem kullanma. | Resmî sağlık rehberi | NHS (Birleşik Krallık Ulusal Sağlık Hizmeti) | [Burns and scalds · Treatment](https://www.nhs.uk/conditions/burns-and-scalds/treatment/) | Resmî öneri |
| Reçine bazlı lehim dumanı meslek astımının önemli bir nedenidir. | Resmî iş güvenliği rehberi | HSE | [Electronics (Soldering)](https://hse.gov.uk/lung-disease/electronics-soldering.htm), [INDG249](https://hse.gov.uk/pubns/indg249.htm) | Resmî öneri |

Erişim tarihi: 2026-12-10.
