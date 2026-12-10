# 05 · Multimetre ve ilk program

Bu aşamada iki beceri öğrenirsin. Birincisi: multimetre (A06) ile ölçüm. İkincisi: ESP32'ye (P01) program yükleme.

Bu aşamada pil, havya ve motor kullanmazsın. ESP32 sadece USB kablosundan beslenir. USB 5 V düşük bir voltajdır, ama pinler arası kısa devre kartı bozabilir.

Sonuç: kart üstündeki LED yanıp söner. Bilgisayardaki seri ekranda "ESP32 hazir" yazısı görünür.

## Figürler

| Figür | Açık tema | Koyu tema | Ne gösterir |
|---|---|---|---|
| Şekil 5.1 · 3B | [05-multimetre-3b.html](../visuals/05-multimetre-3b.html) | — | Aynı sahne 3B (exploded-3d-q). Döndür, yakınlaş, parçala. Parça, Malzeme listesi ve Montaj sırası sekmeleri vardır. |
| Şekil 5.1 · Multimetre ile ölçüm | [05-multimetre.html](../visuals/05-multimetre.html) | [koyu](../visuals/05-multimetre-koyu.html) | Multimetre, problar, USB ile beslenen ESP32 ve kablo eki. Dört mod: 5V pini, 3V3 pini, ters prob, süreklilik. |

![Şekil 5.1 · Multimetre ile ölçüm](../visuals/png/05-multimetre.png)

Figürde fareyi bir parçanın üstüne getir. Parçanın adı ve görevi görünür. Mod düğmeleri veya ok tuşları prob yerini ve ekran değerini değiştirir.

## Terimler

| Terim | Anlamı |
|---|---|
| Multimetre | Voltaj, direnç ve sürekliliği ölçen el aleti (A06). |
| Prob | Multimetrenin ölçüm ucu. Kırmızı prob artı (+), siyah prob eksi (GND) içindir. |
| COM soketi | Multimetrenin ortak (eksi) soketi. Siyah prob buraya takılır. |
| VΩ soketi | Voltaj ve direnç soketi. Kırmızı prob buraya takılır. |
| DC voltaj | Yönü değişmeyen voltaj. Pil ve USB DC voltaj verir. Kadranda "V" ve düz çizgi ile gösterilir. |
| GND | Toprak: devrenin eksi tarafı. Bütün voltajlar GND'ye göre ölçülür. |
| Süreklilik testi | İki nokta arasında bağlantı varsa multimetrenin bip sesi vermesi. Kadranda ses dalgası simgesi ile gösterilir. |
| Kutup | Bir bağlantının artı ve eksi tarafı. Ters kutup bazı parçaları bozar. |
| 5V pini | ESP32 kartında USB'den veya buck kartından (P13) 5 V alan pin. Bazı kartlarda adı "VIN"dir. |
| 3V3 pini | ESP32 kartının ürettiği 3,3 V çıkışı. |
| GPIO | Genel amaçlı giriş-çıkış pini. Programla açılıp kapanır. Örnek: GPIO2 kart LED'ini sürer. |
| VS Code | Microsoft'un ücretsiz kod düzenleyicisi. |
| PlatformIO | VS Code eklentisi. Kodu derler ve karta yükler. |
| Derleme | Kodu kartın anlayacağı makine koduna çevirme. |
| USB sürücüsü | Bilgisayarın karttaki USB-seri çipini tanımasını sağlayan program. Çip CP2102 veya CH340 olur. |
| Seri ekran | Kartın USB üzerinden gönderdiği yazıları gösteren pencere (Serial Monitor). |
| Baud hızı | Seri iletişim hızı. Bu rehberde her zaman 115200. |
| `config.h` | Bütün pin numaralarını ve ayar sayılarını tutan tek dosya: `firmware/robot/include/config.h`. |

## Adım 5.1 · Multimetreyi hazırla

GEREKENLER

- A06 multimetre ve iki probu.
- Süre: 5 dakika.

1. Kırmızı probun fişini VΩ soketine tak.
2. Siyah probun fişini COM soketine tak.
3. Kadranı süreklilik moduna (ses dalgası simgesi) çevir.
4. İki probun metal uçlarını birbirine değdir.
5. Bip sesini dinle.
6. Probları ayır.

BAŞARI KONTROLÜ

- Uçlar değince multimetre bip verir.
- Ekran 0 ile 1 Ω arası bir değer gösterir.
- Uçlar ayrılınca ekran "OL" veya "1" gösterir. "OL" ölçüm aralığının dışında demektir.

OLMAZSA

1. Ekran boşsa: pili kontrol et. Multimetrelerin çoğu 9 V veya AAA pil kullanır.
2. Bip yoksa: kadranın süreklilik modunda olduğunu kontrol et.
3. Hâlâ bip yoksa: prob fişlerinin sokete tam oturduğunu kontrol et.
4. Hâlâ bip yoksa: probun kablosu kopuk olabilir. Diğer prob ile değiştirerek dene.

NEDEN

Süreklilik testi multimetrenin ve probların çalıştığını kanıtlar. Bozuk bir prob ile yapılan ölçüm yanlış sonuç verir.

## Adım 5.2 · Kablo ekinde süreklilik testi yap

> **GÜVENLİK UYARISI · SÜREKLİLİK**
> Süreklilik testini sadece gücü olmayan devrede yap. Ölçülen kabloya güç bağlı olmamalı. Kural: [KD-10](03-guvenlik.md#2-kısa-devre-kuralları).

GEREKENLER

- Adım 4.6'da yaptığın kablo eki.
- A06 multimetre, süreklilik modunda.
- Süre: 5 dakika.

Görsel: [Şekil 5.1](../visuals/05-multimetre.html), "Süreklilik" modu.

1. Kırmızı probu kablo ekinin sol ucundaki açık tele değdir.
2. Siyah probu sağ ucundaki açık tele değdir.
3. Bip sesini dinle.
4. Ekin makaronlu kısmını iki parmakla hafifçe bük.
5. Bip sesinin kesilmediğini kontrol et.

BAŞARI KONTROLÜ

- Multimetre sürekli bip verir.
- Ekran 1 Ω'dan düşük bir değer gösterir.
- Bükme sırasında bip kesilmez.

OLMAZSA

1. Bip yoksa: prob uçlarının bakır tele değdiğini kontrol et. Kılıfa değen prob ölçmez.
2. Bip yoksa ve uçlar doğruysa: lehim ekinde bağlantı yok. Adım 4.6'yı tekrarla.
3. Bükünce bip kesiliyorsa: ek gevşek veya soğuk lehim. Adım 4.6'yı tekrarla.

NEDEN

Robotun her kablosunu bu yöntemle kontrol edeceksin. Süreklilik testi gözle görülmeyen kopuk bağlantıyı bulur.

## Adım 5.3 · VS Code ve PlatformIO'yu kur

GEREKENLER

- İnternet bağlantısı olan Windows, macOS veya Linux bilgisayar.
- Diskte en az 2 GB boş yer. DOĞRULANMADI: PlatformIO ilk derlemede ESP32 araçlarını indirir. Bu araçların boyutu sürüme göre değişir.
- Süre: 20–40 dakika. İndirme hızına bağlıdır.

1. Tarayıcıda [code.visualstudio.com](https://code.visualstudio.com/) adresini aç.
2. İşletim sistemine uygun indirme düğmesine tıkla.
3. İndirilen kurulum dosyasını çalıştır.
4. Kurulumu varsayılan ayarlarla bitir.
5. VS Code'u aç.
6. Sol kenardaki Eklentiler (Extensions) simgesine tıkla. Kısayol: Ctrl+Shift+X (macOS: Cmd+Shift+X).
7. Arama kutusuna `PlatformIO IDE` yaz.
8. Sonuçta "PlatformIO IDE" eklentisini seç.
9. "Install" düğmesine tıkla.
10. Kurulum bitince VS Code'u kapat ve yeniden aç.

BAŞARI KONTROLÜ

- Sol kenarda karınca başı biçiminde PlatformIO simgesi görünür.
- Alttaki mavi durum çubuğunda ev simgesi (PlatformIO Home) görünür.

OLMAZSA

1. Eklenti kurulmazsa: internet bağlantısını kontrol et.
2. "Python" hatası görünürse: PlatformIO kurulum belgesindeki adımları uygula. Link: [PlatformIO IDE for VSCode](https://docs.platformio.org/en/stable/integration/ide/vscode.html).
3. Simge görünmezse: VS Code'u tamamen kapat ve yeniden aç.

NEDEN

PlatformIO, robot yazılımını derler ve ESP32'ye yükler. Bütün test programları ve ana program bu araçla yüklenir.

## Adım 5.4 · Rehber dosyalarını bilgisayara indir

GEREKENLER

- Adım 5.3 bitmiş olmalı.
- Süre: 5 dakika.

1. Tarayıcıda [github.com/kaansavukduran/temizrobot](https://github.com/kaansavukduran/temizrobot) adresini aç.
2. Yeşil "Code" düğmesine tıkla.
3. "Download ZIP" seçeneğine tıkla.
4. İndirilen ZIP dosyasını Belgeler klasörüne aç.
5. Açılan klasörün içinde `firmware` klasörünü bul.

BAŞARI KONTROLÜ

- `firmware/tests/blink/platformio.ini` dosyası bilgisayarında var.
- `firmware/robot/include/config.h` dosyası bilgisayarında var.

OLMAZSA

1. "Code" düğmesi yoksa: sayfanın depo ana sayfası olduğunu kontrol et.
2. ZIP açılmazsa: dosyaya sağ tıkla ve "Tümünü ayıkla" seçeneğini kullan.

NEDEN

Bütün kod bu depodadır. Sen kodu yazmazsın. Sadece klasörü açar ve yüklersin.

ÖNERİ: Klasör yolunda Türkçe karakter ve boşluk olmasın. Örnek: `C:\robot\temizrobot`. DOĞRULANMADI: bazı derleme araçları bu karakterlerde hata verebilir.

## Adım 5.5 · ESP32'yi USB ile bağla ve sürücüyü kur

> **GÜVENLİK UYARISI · KISA DEVRE**
> Kartı metal masaya, folyoya veya kesilmiş tel parçalarının üstüne koyma. Alt yüzdeki pinler birbirine değerse kart bozulur. Kural: [KD-08](03-guvenlik.md#2-kısa-devre-kuralları).

GEREKENLER

- P01 ESP32 DevKit V1.
- Micro USB veri kablosu. Sadece şarj kablosu veri taşımaz.
- Kuru karton veya kartın kutusundan çıkan açık renkli köpük.
- Süre: 10–20 dakika.

Görsel: [Şekil 5.1](../visuals/05-multimetre.html). Fareyi USB kablosunun ve köpüğün üstüne getir.

1. Kartı kartonun veya köpüğün üstüne koy.
2. Kartın USB girişinin yanındaki çipin üstündeki yazıyı oku. Yazı "CP2102" veya "CH340" olur.
3. Çipe uygun sürücüyü aşağıdaki tablodan indir.
4. Sürücüyü kur.
5. USB kablosunu önce karta tak.
6. Kablonun diğer ucunu bilgisayara tak.
7. Kartın kırmızı güç LED'ini kontrol et.
8. Windows'ta Aygıt Yöneticisi'ni aç.
9. "Bağlantı noktaları (COM ve LPT)" bölümünü aç.
10. Kartın COM numarasını not et.

| Çip | Sürücü | Not |
|---|---|---|
| CP2102 | [Silicon Labs CP210x VCP sürücüsü](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers) | Üretici sitesi. İşletim sistemine uygun dosyayı seç. |
| CH340 | [SparkFun CH340 sürücü rehberi](https://learn.sparkfun.com/tutorials/how-to-install-ch340-drivers/all) | Rehber, üretici WCH'nin sürücü sayfasına link verir. |

DOĞRULANMADI: Windows 10 ve 11 bazı kartlarda sürücüyü kendiliğinden kurar. Aygıt Yöneticisi'nde COM numarası görünürse 3. ve 4. talimatı atlayabilirsin.

macOS'ta port adı `/dev/cu.usbserial-...` veya `/dev/cu.SLAB_USBtoUART` olur. Linux'ta port adı `/dev/ttyUSB0` olur.

BAŞARI KONTROLÜ

- Kartın kırmızı güç LED'i yanar.
- Aygıt Yöneticisi'nde "Silicon Labs CP210x" veya "USB-SERIAL CH340" satırı ve bir COM numarası görünür.

OLMAZSA

1. Güç LED'i yanmazsa: başka bir USB girişi dene.
2. LED yanıyor ama COM yoksa: kablo sadece şarj kablosu olabilir. Başka bir kablo dene.
3. Sarı ünlemli "Bilinmeyen aygıt" görünürse: sürücüyü yeniden kur ve bilgisayarı yeniden başlat.
4. Linux'ta "Permission denied" görünürse: terminalde `sudo usermod -a -G dialout $USER` komutunu çalıştır. Sonra oturumu kapat ve yeniden aç.

NEDEN

Bilgisayar karta sadece sürücü ile kod gönderebilir. COM numarası kartın bilgisayardaki adresidir.

## Adım 5.6 · Blink programını yükle

GEREKENLER

- Adım 5.3, 5.4 ve 5.5 bitmiş olmalı.
- Kart USB ile bilgisayara bağlı.
- Süre: ilk yüklemede 10–20 dakika. PlatformIO ESP32 araçlarını indirir.

1. VS Code'da sol kenardaki PlatformIO simgesine tıkla.
2. "Open Project" seçeneğine tıkla.
3. `firmware/tests/blink` klasörünü seç.
4. "Open" düğmesine tıkla.
5. Alt durum çubuğundaki onay işaretine (✓, Build) tıkla.
6. Alttaki terminalde `SUCCESS` yazısını bekle.
7. Alt durum çubuğundaki sağ ok işaretine (→, Upload) tıkla.
8. Terminalde `Connecting....` yazısını izle.
9. Terminalde `SUCCESS` yazısını bekle.
10. Kart üstündeki mavi LED'e bak.

Kod `config.h` dosyasından iki sayı okur: `PIN_LED` (2) ve `BLINK_PERIOD_MS` (500). Bu aşamada bir sayı değiştirme.

BAŞARI KONTROLÜ

- Build sonunda terminal `[SUCCESS]` yazar.
- Upload sonunda terminal `[SUCCESS]` yazar.
- Kart üstündeki LED saniyede bir kez yanıp söner. Yarım saniye yanık, yarım saniye sönük kalır.

OLMAZSA

1. Terminal `Connecting....` yazısında bekliyorsa: kart üstündeki BOOT düğmesini basılı tut. Yükleme yüzde göstermeye başlayınca bırak.
2. "could not open port" hatası görünürse: seri ekranı veya kartı kullanan başka programı kapat.
3. Port bulunamazsa: Adım 5.5'i tekrarla.
4. Build hata verirse: açtığın klasörün `firmware/tests/blink` olduğunu kontrol et. Bu klasörde `platformio.ini` dosyası durur.
5. Upload başarılı ama LED yanmıyorsa: kartın EN düğmesine bir kez bas.
6. LED hâlâ yanmıyorsa: kartın LED'i farklı bir pine bağlı olabilir. DOĞRULANMADI: bazı DevKit kopyalarında LED yoktur. 5.7'deki seri ekran yazısı programın çalıştığını yine kanıtlar.

NEDEN

Blink, en basit test programıdır. Bilgisayar, kablo, sürücü ve kart zincirinin çalıştığını kanıtlar. Sonraki her test programı aynı yöntemle yüklenir.

## Adım 5.7 · Seri ekranı aç

GEREKENLER

- Adım 5.6 bitmiş olmalı. LED yanıp sönüyor.
- Süre: 5 dakika.

1. Alt durum çubuğundaki fiş simgesine (Serial Monitor) tıkla.
2. Terminalde yazıların akmasını bekle.
3. Kart üstündeki EN düğmesine bir kez bas.
4. Terminaldeki ilk satırları oku.
5. Seri ekranı kapatmak için terminale tıkla ve Ctrl+C tuşlarına bas.

BAŞARI KONTROLÜ

- EN düğmesinden sonra terminalde `ESP32 hazir` satırı görünür.
- Her LED yanışında `LED yandi: ...` satırı görünür. Satırdaki sayı her seferinde büyür.

OLMAZSA

1. Anlamsız karakterler görünürse: hız 115200 değildir. Bu sayı `platformio.ini` içinde `monitor_speed = 115200` satırında durur.
2. Hiç yazı yoksa: EN düğmesine yeniden bas.
3. "could not open port" görünürse: açık olan diğer seri ekranları kapat.

NEDEN

Seri ekran, robotun bilgisayara mesaj gönderdiği yoldur. Sonraki aşamalarda sensör değerlerini bu ekranda okuyacaksın.

## Adım 5.8 · 5V ve 3V3 pinlerini ölç

> **GÜVENLİK UYARISI · KISA DEVRE**
> Prob ucunu sadece bir pine değdir. Kayan prob iki komşu pini birleştirirse kart bozulabilir. Probları pinlerin yan yüzüne değil, ucuna değdir. Kural: [KD-02](03-guvenlik.md#2-kısa-devre-kuralları).

GEREKENLER

- Kart USB ile bağlı ve LED yanıp sönüyor.
- A06 multimetre, DC voltaj modunda (V ve düz çizgi). Aralık seçmeli multimetrede 20 V aralığını seç.
- Süre: 10 dakika.

Görsel: [Şekil 5.1](../visuals/05-multimetre.html), "5V pini", "3V3 pini" ve "Ters prob" modları.

1. Kart üstündeki pin yazılarını oku. "5V" (veya "VIN"), "GND" ve "3V3" pinlerini bul.
2. Kadranı DC voltaj moduna çevir.
3. Siyah probu GND pinine değdir.
4. Kırmızı probu 5V pinine değdir.
5. Ekrandaki değeri not et.
6. Kırmızı probu 3V3 pinine değdir.
7. Ekrandaki değeri not et.
8. Probları ters değdir: kırmızıyı GND'ye, siyahı 3V3'e değdir.
9. Ekrandaki eksi işaretini kontrol et.
10. Probları kaldır ve kadranı OFF konumuna çevir.

Pinlerin yeri kart modeline göre değişir. Pin sırasını sayma. Kart üstündeki yazıyı oku.

BAŞARI KONTROLÜ

| Ölçüm | Beklenen | Not |
|---|---|---|
| 5V pini – GND | 4,3–5,2 V | DOĞRULANMADI: kart USB hattında bir diyot taşırsa değer 5 V'tan düşük olur. Değer bilgisayarın USB girişine göre de değişir. |
| 3V3 pini – GND | 3,2–3,4 V | Kart üstündeki regülatör bu voltajı üretir. |
| Ters prob | Eksi işaretli değer, örnek: −3,3 V | Eksi işareti probların ters olduğunu gösterir. Multimetre bozulmaz. |

OLMAZSA

1. Ekran 0 gösterirse: siyah probun GND pinine değdiğini kontrol et.
2. Değer oynuyorsa: prob uçlarını pine sabit bastır.
3. 3V3 değeri 3,0 V'tan düşükse: başka bir USB kablosu ve USB girişi dene.
4. 5V değeri 4,0 V'tan düşükse: kabloyu değiştir. Uzun ve ince kablolar voltajı düşürür.

NEDEN

AŞAMA 6'da buck kartının (P13) çıkışını bu yöntemle 5,0 V'a ayarlayacaksın. Ters prob testi kutup hatasını tanımayı öğretir. Robotta kırmızı her zaman artı, siyah her zaman eksidir (KD-09).

## Adım 5.9 · Kartı ayır

GEREKENLER

- Süre: 1 dakika.

1. Seri ekranı kapat.
2. USB kablosunu bilgisayardan çıkar.
3. USB kablosunu karttan çıkar.
4. Kartı kutusuna koy.

BAŞARI KONTROLÜ

- Kartın güç LED'i söner.

OLMAZSA

1. LED sönmezse: kartta başka bir güç kaynağı bağlı. Bu aşamada başka kaynak olmamalı. Bağlantıyı kontrol et.

NEDEN

Kartı güç bağlı olmadan saklamak kısa devre riskini kaldırır.

## Bu aşamanın sonu

Kabul ölçütleri (PLAN.md AŞAMA 5):

- [ ] Kart üstündeki LED (GPIO2) yanıp sönüyor.
- [ ] Seri ekranda `ESP32 hazir` yazısı görünüyor.

Bu iki ölçütü sen ölçersin. İkisi de tamamsa AŞAMA 6'ya geç.

Not (S6): Sonraki aşamalarda robot pille de beslenecek. ÖNERİ: kod yüklerken robotun anahtarını (P15) kapat. DOĞRULANMADI: DevKit kartında USB 5 V hattında koruma diyotu olup olmadığı.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Link | Kanıt |
|---|---|---|---|---|
| VS Code indirme | Resmî site | Microsoft | [code.visualstudio.com](https://code.visualstudio.com/) | Birincil kaynak |
| PlatformIO IDE kurulumu VS Code eklentisi ile yapılır. | Resmî belge | PlatformIO | [PlatformIO IDE for VSCode](https://docs.platformio.org/en/stable/integration/ide/vscode.html) | Birincil kaynak |
| CP210x sürücüsü | Üretici sitesi | Silicon Labs | [USB to UART Bridge VCP Drivers](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers) | Birincil kaynak |
| CH340 sürücüsü ve kurulumu | Rehber | SparkFun | [How to Install CH340 Drivers](https://learn.sparkfun.com/tutorials/how-to-install-ch340-drivers/all) | Güçlü ikincil kaynak |

Erişim tarihi: 2026-12-10. Link açılmazsa üreticinin ana sitesinde ara.
