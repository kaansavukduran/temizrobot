# 16 · Telefon kontrol sayfası

Bu aşamada robotu telefondan yönetirsin. Robot kendi Wi-Fi ağını açar. Telefon bu ağa bağlanır ve bir sayfa açar. Sayfada başlat, durdur, fan gücü, pil ve sensör değerleri vardır.

Kabul hedefi: telefondaki Başlat düğmesine basınca robot 1 saniye içinde harekete geçer. Durdur düğmesi robotu 1 saniye içinde durdurur.

Robotun neresindesin: AŞAMA 15'te robot BOOT düğmesiyle çalıştı. Bu aşama aynı programa Wi-Fi ve sayfa ekler. Lehim ve yeni parça yoktur.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 16.1 · Koyu tema | [16-telefon-sayfasi.png](../visuals/png/16-telefon-sayfasi.png) | Telefondaki sayfa. Varsayılan görünüm. |
| Şekil 16.2 · Açık tema | [16-telefon-sayfasi-acik.png](../visuals/png/16-telefon-sayfasi-acik.png) | Sağ üstteki "Açık tema" düğmesiyle seçilen görünüm. |

![Şekil 16.1 · Telefon kontrol sayfası, koyu tema](../visuals/png/16-telefon-sayfasi.png)

Görseller benzetim verisiyle hazırlandı. Ekrandaki tepki süresi gerçek robot ölçümü değildir.

Sayfanın bölümleri, yukarıdan aşağıya:

1. Bağlantı işareti. Yeşil "Bağlı": sayfa robottan veri alır. Kırmızı "Bağlantı yok": iki saniyedir geçerli veri alınmadı. Robot hâlâ çalışabilir. Durduğunu varsayma. Başlatma ve fan ayarı bağlantı dönünce açılır.
2. Durum. Robotun o anki görevi Türkçe yazılır (örnek: "Temizliyor"). Altında kısa açıklama vardır.
3. Ana düğme. Robot beklerken "Başlat", çalışırken "Durdur" yazar. Pil düşükse veya robot kalıcı durduysa düğme kapalıdır.
4. Tepki süresi. Komuttan sonra robotun durum değiştirmesine kadar geçen süre, ms.
5. Pil. Voltaj ve durum (Normal, Düşük, Kesme). Çubuk 9,0–12,6 V aralığını gösterir.
6. Fan gücü. Temizlikte fanın gücü, %. 0 fanı kapatır.
7. Sensörler ve teknik bilgiler. Başlığa dokununca pil ve fan ayarlarının yerini ölçüm tablosu alır. Tekrar dokununca ayarlara dönersin. Durdur düğmesi üstte kalır. Üç mesafe sensörü, iki uçurum sensörü, iki tampon, motor hızları ve sayaçlar.

Komut doğrulanamadıysa ekrandaki eski değerlere güvenme. Robotun hareketini kontrol et. Gerekirse fiziksel anahtarla kapat. Sayfa kendiliğinden komut tekrarlamaz. Başlat ve Durdur için bir saniye hedefi fiziksel deneme gerektirir.

## Terimler

| Terim | Anlamı |
|---|---|
| Erişim noktası (AP) | Telefonun bağlandığı Wi-Fi ağı. Burada ağı robot açar. Ev modemi gerekmez. İnternet yoktur. |
| SSID | Wi-Fi ağının adı. Telefonun Wi-Fi listesinde görünür. Bu robotta `Orumcek-Robot`. |
| IP adresi | Ağdaki cihazın numarası. Robotun sayfası `192.168.4.1` adresindedir. |
| Tepki süresi | Düğmeye basmaktan robotun yeni duruma geçmesine kadar geçen süre. |
| Oturum açma bildirimi | Telefonun "ağda oturum aç" uyarısı. Robot her adresi kendi sayfasına yönlendirir. Telefon bu yüzden uyarı gösterir. Uyarıya dokununca sayfa açılır. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Pinler, voltajlar ve durum makinesi aynıdır.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Modül yeri `firmware/robot/lib/webui/`. PLAN.md `firmware/robot/webui` yazar. | Diğer modüller de `lib/` altındadır (AŞAMA 7 ÖNERİ). Test programı modülü kopyalamadan kullanır. | `lib/webui/` |
| Sunucu ESP32 Arduino çekirdeğindeki `WebServer` ve `DNSServer` ile yazıldı. Ek kütüphane yok. | Kurulum kolaylaşır. Kütüphane sürümü kırılmaz. | `webui.cpp` |
| Sayfa her 0,4 s robotu sorar. Komuttan sonra 0,15 s aralıkla sorar. | 1 s tepki ölçütünü karşılar. Telefonu ve robotu yormaz. | `page.html` |
| Robot her bilinmeyen adresi sayfaya yönlendirir. | Telefon "ağda oturum aç" bildirimi gösterir. Adres yazmadan sayfa açılır. | `webui.cpp` |
| Wi-Fi uyku modu kapalı. | Uyku modu komut gecikmesini 100–300 ms artırabilir. DOĞRULANMADI. | `webui.cpp` |
| Sayfa kaynağı `page.html`. `node firmware/robot/lib/webui/build-page.mjs` komutu `page.h` dosyasını üretir. `page.h` dosyasını elle düzenleme. | HTML ayrı dosyada okunur ve tarayıcıda denenir. | `page.html`, `page.h`, `build-page.mjs` |
| Sayfa sitedeki renkleri kullanır (`site/tema.css`). Varsayılan tema koyudur. Açık tema düğmeyle seçilir ve telefonda saklanır (`localStorage` anahtarı `tema`). | Kullanıcı isteği (2026-12-11, E7). | `page.html` |
| Sayfa sistem yazı tipini kullanır. Sitedeki IBM Plex yazı tipi robota yüklenmez. | Program belleğinin %80'i dolu. Yazı tipi dosyası yer kaplar. | `page.html` |
| Tek ana düğme: robot beklerken "Başlat", çalışırken "Durdur". | Yanlış düğmeye basma riski azalır. Durdur her zaman aynı yerdedir. | `page.html` |
| Şifre 8 karakterden kısaysa program derlenmez. Şifre varsayılan ise seri ekran uyarır. | WPA2 (Wi-Fi şifreleme) en az 8 karakter ister. Varsayılan şifre herkesin bildiği şifredir. | `config.h`, `webui.cpp`, `main.cpp` |
| Yeni test programı: `firmware/tests/webui`. Motor çalıştırmaz. Başlat kart LED'ini yakar. | Tepki süresini robot sürmeden, güvenli ölçersin. | `firmware/tests/webui/` |

## Dosyalar

| Dosya | Görev |
|---|---|
| `firmware/robot/include/config.h` | `WIFI_AP_SSID`, `WIFI_AP_PASS`, `WIFI_AP_CHANNEL`, `WIFI_MAX_CLIENTS`. |
| `firmware/robot/lib/webui/webui.h`, `webui.cpp` | Erişim noktası, sayfa, `/durum`, `/komut`, `/fan` adresleri. |
| `firmware/robot/lib/webui/page.html` | Sayfa kaynağı. |
| `firmware/robot/src/main.cpp` | Sayfadan gelen komutu durum makinesine verir. Değerleri sayfaya gönderir. |
| `firmware/tests/webui/` | Motorsuz sayfa testi. |

## Adım 16.1 · Wi-Fi şifresini değiştir

GEREKENLER

- Bilgisayar (VS Code + PlatformIO).
- Süre: 5 dakika.

1. VS Code'da `firmware/robot/include/config.h` dosyasını aç.
2. `WIFI_AP_PASS` satırını bul.
3. Tırnak içindeki `temizlik2026` yazısını sil.
4. Yerine en az 8 karakterli yeni bir şifre yaz. Türkçe karakter ve boşluk kullanma.
5. Şifreyi bir kâğıda yaz.
6. İstersen `WIFI_AP_SSID` değerini de değiştir. Örnek: `"Orumcek-Kaan"`.
7. Dosyayı kaydet.

BAŞARI KONTROLÜ

- PlatformIO "Build" komutu `SUCCESS` yazar.
- Şifre 8 karakterden kısaysa derleme `WIFI_AP_PASS en az 8 karakter olmalı` hatası verir. Bu beklenen sonuçtur; şifreyi uzat.

OLMAZSA

1. Derleme tırnak hatası verirse: şifrenin başında ve sonunda `"` işareti olduğunu kontrol et.
2. Şifrede `"` veya `\` karakteri kullanma.

NEDEN

Varsayılan şifre bu rehberde yazılıdır. Şifreyi değiştirmezsen rehberi okuyan herkes robotunu yönetebilir.

## Adım 16.2 · Sayfa testini yükle ve telefonu bağla

> UYARI · Kod yüklerken robot anahtarını kapat (S6).

GEREKENLER

- Robot, USB kablo, bilgisayar, telefon.
- Süre: 10 dakika.

1. Anahtarı kapat.
2. USB kablosunu ESP32'ye tak.
3. VS Code'da `firmware/tests/webui` klasörünü aç.
4. Programı yükle (Upload).
5. Seri ekranı aç (115200).
6. EN düğmesine bas.
7. Seri ekranda `Sayfa: http://192.168.4.1` satırını bekle.
8. Telefonda Wi-Fi ayarlarını aç.
9. `Orumcek-Robot` ağına dokun (veya 16.1'deki adına).
10. 16.1'deki şifreyi yaz.
11. "Ağda oturum aç" bildirimi gelirse ona dokun. Gelmezse tarayıcıda `192.168.4.1` adresini aç.

BAŞARI KONTROLÜ

- Seri ekranda `Bagli telefon: 1` yazar.
- Sayfa açılır. Sağ üstte yeşil "Bağlı" yazar.
- Pil satırı multimetrenin ölçtüğü pil voltajını ±0,2 V farkla gösterir. USB ile pil yoksa 0 V yakını gösterir.

OLMAZSA

1. Ağ listede yoksa: seri ekranda `KALDI: Wi-Fi erisim noktasi acilmadi` var mı bak. Varsa EN düğmesine tekrar bas.
2. Telefon "İnternet yok" deyip ağdan çıkıyorsa: telefonda "Bu ağa bağlı kal" seçeneğini seç. Robotun ağında internet yoktur.
3. Sayfa açılmıyorsa: mobil veriyi kapat ve `http://192.168.4.1` adresini yeniden yaz.
4. "Bağlantı yok" yazıyorsa: telefonu robota 5 m'den yakın tut.

NEDEN

Test programı motorları çalıştırmaz. Wi-Fi ve sayfayı robot sürmeden denersin.

## Adım 16.3 · Tepki süresini ölç

GEREKENLER

- 16.2'deki bağlı telefon ve robot.
- Süre: 5 dakika.

1. Kart LED'ine bak.
2. Sayfada Başlat düğmesine bas.
3. LED'in yandığını gör.
4. Sayfadaki "Son komutun tepkisi" değerini yaz.
5. Durdur düğmesine bas.
6. LED'in söndüğünü gör ve değeri yaz.
7. Başlat ve Durdur adımlarını 5 kez tekrarla.

BAŞARI KONTROLÜ

- LED her basışta gecikmeden (göz kararı 1 s altında) değişir.
- 10 ölçümün hepsinde "Son komutun tepkisi" 1000 ms altındadır.
- Seri ekran her komutu `Baslat geldi` veya `Durdur geldi` diye yazar.

OLMAZSA

1. Tepki 1000 ms üstündeyse: telefonu robota yaklaştır ve tekrar ölç.
2. Hâlâ yavaşsa: evdeki modem aynı kanalda olabilir. `config.h` içinde `WIFI_AP_CHANNEL` değerini 6'dan 1'e veya 11'e değiştir ve programı yükle.
3. Seri ekranda komut görünmüyorsa: sayfayı yenile ve "Bağlı" yazısını bekle.

NEDEN

Bu PLAN.md kabul ölçütüdür. Sayfa kendi ölçümünü gösterir. Ölçüm, komutun gitmesini ve robotun yeni durumunun geri gelmesini içerir.

## Adım 16.4 · Ana programı yükle ve robotu telefondan yönet

> UYARI · Robot telefondan başlayınca hemen sürer. Robotu yere koymadan Başlat'a basma. Kod yüklerken anahtarı kapat (S6).

GEREKENLER

- Robot, USB kablo, bilgisayar, telefon, boş oda (AŞAMA 15 hazırlığı).
- Süre: 15 dakika.

1. Anahtarı kapat.
2. `firmware/robot` klasörünü aç ve programı yükle.
3. USB kablosunu çıkar.
4. Robotu odanın ortasına koy ve anahtarı aç.
5. Telefonu robotun ağına bağla ve sayfayı aç.
6. Başlat düğmesine bas.
7. Robot çalışırken fan gücünü %50'ye indir.
8. “Sensörler ve teknik bilgiler” bölümünü aç. Elini ön sensörün önüne tut.
9. Durdur düğmesine bas.

BAŞARI KONTROLÜ

- 6. adımda robot 1 s içinde sürmeye başlar. Durum "Temizliyor" olur.
- 7. adımda fanın sesi azalır. "Fan / fırça" satırı 50 % gösterir.
- 8. adımda "Ön mesafe" elinin uzaklığını mm olarak gösterir.
- 9. adımda robot 1 s içinde durur. Durum "Bekliyor" olur.
- BOOT düğmesi de çalışmaya devam eder.

OLMAZSA

1. Fan gücü değişmiyorsa: %35 altındaki değer fanı durdurur (`FAN_MIN_PCT`). %50 veya üstünü seç.
2. Robot telefondan başlamıyorsa ve düğme kapalıysa: durum satırını oku. "Pil düşük" yazıyorsa şarj et. "Durdu" yazıyorsa EN düğmesine bas.
3. Robot çalışırken sayfa donuyorsa: telefonu robota yaklaştır. Motor gürültüsü Wi-Fi'yi etkileyebilir. DOĞRULANMADI.

NEDEN

Ana program sayfayı, düğmeyi ve seri ekranı birlikte dinler. Üçü de aynı komutu verir.

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 16):

- [x] Erişim noktası ve kumanda kodu derlendi. `pio run` başarılı (ana program RAM %16,3, Flash %80,9, test programı da derlendi).
- [x] Wi-Fi şifresi `config.h` içinde. Değiştirme talimatı Adım 16.1'de.
- [x] Benzetimde komutlar, fan, bağlantı kaybı, tekrar bağlanma, düşük pil ve kalıcı durma denendi. Konsol hatası 0. 320 px genişlikte yatay taşma yok.
- [ ] Telefondan başlat/durdur 1 saniyede tepki veriyor. Bunu sen ölçersin (16.3, 16.4).

Tamamsa AŞAMA 17'ye geç. AŞAMA 17 örümcek kabuğunu ve bacakları tamamlar.

## Açık noktalar

- DOĞRULANMADI: Wi-Fi menzili. Gövde plastiktir; menzil açık alanda 10 m üstü beklenir. Duvar arkasında bağlantı kopabilir.
- DOĞRULANMADI: Wi-Fi açıkken ESP32 akımı yaklaşık 100–250 mA artar. Buck kartı (P13) bunu karşılar. Pil süresi biraz kısalır.
- Pil ölçümü GPIO32 üstündedir. GPIO32 ADC1 kanalıdır. ESP32'de Wi-Fi açıkken ADC2 çalışmaz; ADC1 etkilenmez.
- Program belleği %80,7 dolu. AŞAMA 17 servo kodu eklenince sınır yaklaşırsa `platformio.ini` içinde daha büyük uygulama bölümü seçilir (`board_build.partitions = huge_app.csv`). DOĞRULANMADI: bu bölümün OTA (kablosuz güncelleme) desteği yoktur; bu projede OTA kullanılmaz.
- Sayfayı bilen ve şifreyi bilen herkes robotu yönetir. Şifreyi kimseyle paylaşma.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| ESP32 Wi-Fi açıkken ADC2 kullanılamaz; ADC1 kullanılabilir | Resmî belge | Espressif, ESP-IDF Programming Guide, ADC bölümü | Birincil kaynak |
| GPIO32 ADC1 kanalıdır (ADC1_CH4) | Veri sayfası | Espressif, ESP32 Series Datasheet | Birincil kaynak |
| WPA2 kişisel şifresi en az 8 karakterdir | Standart | IEEE 802.11i; Wi-Fi Alliance WPA2 | Birincil kaynak |
| `WebServer`, `DNSServer`, `WiFi.softAP` | Resmî belge | Espressif, Arduino-ESP32 belgeleri | Birincil kaynak |
| Önceki sürümde benzetim süresi 88–214 ms | Kendi testim | Bu proje, sahte sunucu ile tarayıcı testi | Gerçek robotta ölç |

Erişim tarihi: 2026-12-11.
