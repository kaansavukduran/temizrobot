# 14 · Ana kart ve montaj

Bu aşamada iki pertinaks kartı (güç kartı ve kontrol kartı) son kez test edersin. Sonra kartları, pili ve kabloları gövdeye takarsın. En sonda bütün modülleri robotun içinde bir test programıyla tekrar denersin.

Sonuç: robot tek parçadır. Pil içeride, kartlar ara katta, kablolar deliklerden geçer. Montaj testi altı satırın hepsinde GECTI yazar.

Robotun neresindesin: AŞAMA 6–12'de kartları parça parça lehimledin ve her modülü masada test ettin. AŞAMA 13'te gövdeyi yaptın. Bu aşama ikisini birleştirir. Yeni lehim sadece kablo eklerindedir.

[Üretim listesinden](../baski/) gövdeyi, [bağlantı rehberinden](../baski/rehber.html#vida) vida ve aralık parçalarını kontrol et.

## Figür

| Figür | Adres | Ne gösterir |
|---|---|---|
| Şekil 14.1 · 3B | [14-ana-kart-3b.html](../visuals/14-ana-kart-3b.html) | Bütün robot: gövde, kartların üst yüzü, kartların altındaki kablo demetleri (H1–H6) ve kabuk. Montaj sırası 14.3–14.7 adımlarıyla aynıdır. Döndür, yakınlaş, <b>Ayır</b> ile parçala. Bir kablo demetine tıkla: demetin yanında bilgi balonu açılır. Balon yolu, deliği ve kablo numaralarını gösterir. <b>Montaj sırası</b> düğmesi adımları balonda tek tek gösterir. |
| Kablo tablosu | [hardware/wiring.md · Montaj (AŞAMA 14)](../hardware/wiring.md#montaj-aşama-14) | Her demetin kabloları, deliği, boyu ve ESP32 pin listesinin tamamı. |

![Şekil 14.1 · Ana kart ve montaj 3B](../visuals/png/14-ana-kart-3b.png)

## Terimler

| Terim | Anlamı |
|---|---|
| Güç kartı | AŞAMA 6'da yaptığın arka pertinaks (P25). BMS, XT60, sigorta, anahtar, şarj soketi, buck kartı, baralar ve iki MOSFET kanalı üstündedir. |
| Kontrol kartı | AŞAMA 7'de başlayan ön pertinaks (P25). ESP32 soketi, TB6612, sensör konnektörleri ve pil bölücüsü üstündedir. |
| Kablo demeti | Aynı yoldan giden kabloların bağla toplanmış grubu. Bu rehberde H1–H6 numarasını taşır. |
| Süreklilik testi | Multimetrenin iki ucu arasında kesintisiz bağlantı olup olmadığını ölçme. Bağlantı varsa multimetre öter (bip). |
| Kısa devre | Artı ile eksinin direnç olmadan birleşmesi. Büyük akım akar, kablo ısınır, sigorta atar. |
| VBAT | Anahtardan sonraki pil hattı. 9,0–12,6 V. |
| VIN | ESP32'nin 5 V giriş pini. Buck kartı onu besler. |
| 3V3 | ESP32'nin kendi 3,3 V çıkışı. Sensörleri ve TB6612 mantık girişini besler. |

## Kararlar (ÖNERİ, uygulandı)

Bu kararlar B kararlarını değiştirmez. Pinler, voltajlar ve güç sırası aynıdır.

| Karar | Neden | Etkilenen dosyalar |
|---|---|---|
| Pil yuvası (P09) taban plakasının önünde durur: x 58–119 mm, y ±39 mm. Cırt bantla ve bir kablo bağıyla tutulur. | En ağır parça sarhoş teker ile tekerlekler arasında kalır. Ağırlık merkezi ortada durur. | `olculer.scad` (`PIL`), `taban.scad` |
| Taban plakasına iki kablo bağı deliği (4 mm) eklendi. | Kablo bağı yuvayı plakaya sabitler. | `taban.scad` |
| TCRT5000 kablo deliği pil yuvasının dışına taşındı: (76, ±45). AŞAMA 15 deliği (52, ±86) noktasına taşıdı. | Eski delik yuvanın altında kalıyordu. | `olculer.scad` (`UCURUM_KABLO`), `taban.scad` |
| Sarhoş teker ve TCRT5000 vidaları havşalı oldu. | Vida başı plakanın üstüne taşmaz. Yuva düz yatar. | `taban.scad` (`HAVSA`) |
| Ara kata dört yeni kablo deliği eklendi: orta (15, ±58) motor ve enkoder için, ön (88, ±50) uçurum ve tampon için. Arka iki delik 14 mm oldu. | Her kablo kendi kartına en kısa yoldan gider. Arka sağ delikten iki demet (pil ve fan) geçer. | `olculer.scad` (`KABLO_DELIK`), `ara-kat.scad` |
| Kablolar kartların altında, ara kat ile pertinaks arasındaki 6 mm boşlukta yürür. | Kartın üst yüzü açık kalır. Kablo fırçaya ve tekerleğe yaklaşmaz. | Şekil 14.1 |
| Pil kabloları G01–G04 yaklaşık 30 cm'ye uzatılır. | AŞAMA 6'daki 12 cm kablo yuvadan BMS'e yetmez. | `hardware/wiring.md` (H1-E1…E4) |
| Yeni test programı: `firmware/tests/montaj`. Bütün modülleri sırayla dener. | Kabul ölçütü bütün testlerin monte robotta geçmesidir. Tek program bunu tek seferde gösterir. | `firmware/tests/montaj/` |

Bu değişiklik AŞAMA 13 dosyalarını da etkiler. Taban plakasını bu aşamadan önce bastıysan üç işi elle yap: kablo bağı deliklerini 4 mm matkapla del, TCRT5000 kablo deliğini yeni yerde aç, vida deliklerini havşa ucuyla genişlet. Yeni şablon: `hardware/templates/sablonlar.pdf`.

## Dosyalar

| Dosya | Görev |
|---|---|
| `firmware/tests/montaj/` | Montaj testi. Pil, mesafe, uçurum, tampon, motor ve temizlik adımları. |
| `firmware/tests/<modül>/` | AŞAMA 7–12 test programları. 14.6'da hepsini tekrar yüklersin. |
| `hardware/wiring.md` | Bütün kablo tabloları. "Montaj (AŞAMA 14)" bölümü demetleri ve pin listesini verir. |
| `hardware/stl/taban-*.stl`, `ara-kat-*.stl` | Bu aşamada değişen gövde parçaları. |

## Hazırlık

> UYARI · Lityum pil: hücreleri sadece 14.2 ve 14.6'da tak. Kablo kesme, ekleme ve geçirme sırasında hücreler yuvanın dışında durur. · Havya ucu yaklaşık 350 °C olur. Havyayı her zaman standına koy. · Lehimde havalandırma aç ve gözlük tak.

GEREKENLER

- AŞAMA 6–12'de bitirdiğin güç kartı ve kontrol kartı, ESP32 (P01), üç 18650 hücre (P10), P12 şarj adaptörü.
- AŞAMA 13'te bitirdiğin gövde: taban plakası (G1) üstünde motorlar, tekerlekler, fan, hazne, tampon; ara kat (G2); kabuk (G3).
- P28 kablo: 18 AWG kırmızı ve siyah 50 cm, 24–26 AWG renkli 1 m. P29 makaron. Küçük kablo bağı ×20. Cırt bant (P31).
- Aletler: havya, lehim, multimetre, kablo soyucu, yan keski, ısı tabancası, yıldız tornavida, USB kablo, bilgisayar.
- Süre: 3–4 saat.

1. Pil hücrelerini yuvadan çıkar.
2. Robot anahtarını (P15) kapat.
3. İki kartı ve gövdeyi temiz bir masaya koy.
4. Şekil 14.1'i aç ve Montaj sırası sekmesini seç.

## Adım 14.1 · Kartlarda süreklilik ve kısa devre testi

> UYARI · Bu adımda pil hücreleri yuvanın dışındadır. ESP32 soketten çıkmıştır.

GEREKENLER

- Güç kartı, kontrol kartı, multimetre. ESP32 sokette olmasın.
- Süre: 20 dakika.

1. Multimetreyi süreklilik konumuna getir.
2. Uçları birbirine değdir. Multimetre ötmeli.
3. Güç kartında VBAT barası ile GND barası arasını ölç.
4. Buck çıkışı OUT+ ile OUT− arasını ölç.
5. Kontrol kartında ESP32 soketinin VIN deliği ile GND deliği arasını ölç.
6. Soketin 3V3 deliği ile GND deliği arasını ölç.
7. `hardware/wiring.md` Montaj bölümündeki pin listesini aç.
8. Listedeki her satırı ölç: ESP32 soket deliği → hedef konnektör pini. Her satırda bip duy.

BAŞARI KONTROLÜ

- 3–6 numaralı ölçümlerde multimetre ötmez. Bu dört ölçüm kısa devre yok demektir.
- 8 numaralı ölçümde her satırda bip duyulur.

OLMAZSA

1. VBAT ile GND arasında bip varsa: iki baraya yakın lehim noktalarına büyüteçle bak. İki noktayı birleştiren lehim köprüsünü havya ve lehim emme teliyle temizle.
2. Buck çıkışında bip varsa: buck kartını sök ve tek başına ölç. Kart bozuksa değiştir.
3. Pin satırında bip yoksa: kabloyu iki uçtan da kontrol et. Soğuk lehimi (mat, topak) yeniden ısıt.

NEDEN

Kısa devre ile güç verirsen sigorta atar veya parça yanar. Bu ölçüm hatayı güç vermeden bulur.

## Adım 14.2 · ESP32 olmadan güç ver, sonra ESP32'yi tak

> UYARI · Lityum pil: bu adımda hücreleri takarsın. Takmadan önce 14.1'in geçtiğinden emin ol. Bir parça ısınırsa veya koku gelirse anahtarı hemen kapat.

GEREKENLER

- 14.1'i geçmiş iki kart, üç dolu 18650 hücre, multimetre, ESP32.
- Süre: 15 dakika.

1. Kartları masada AŞAMA 6–12'deki gibi kablolarla bağlı bırak.
2. ESP32'yi soketin dışında tut.
3. Hücreleri yuvaya + işaretine göre tak.
4. Multimetreyi DC voltaj konumuna getir.
5. Anahtarı aç.
6. VBAT barası ile GND barası arasını ölç.
7. Kontrol kartında soketin VIN deliği ile GND deliği arasını ölç.
8. Anahtarı kapat.
9. ESP32'yi sokete tak. USB ucu kart kenarına baksın.
10. Anahtarı aç.
11. ESP32'nin 3V3 pini ile GND pini arasını ölç.
12. Anahtarı kapat.

BAŞARI KONTROLÜ

- VBAT: 11,1–12,6 V (dolu pil).
- VIN: 4,9–5,1 V.
- 3V3: 3,2–3,4 V. Kart LED'i açılışta kısa bir an yanar.
- Hiçbir parça ısınmaz.

OLMAZSA

1. VBAT 0 V ise: sigortayı ve anahtarı kontrol et. BMS koruma modunda olabilir: adaptörü bir kez tak ve çıkar (AŞAMA 6.5).
2. VIN 5,1 V'tan yüksekse: anahtarı kapat. ESP32'yi takma. Buck ayar vidasını AŞAMA 6.4'teki gibi 5,0 V'a ayarla.
3. 3V3 düşükse: ESP32'yi çıkar. 3V3 hattındaki sensör kablolarını tek tek ayır. Düşüşü yapan kabloyu bul.

NEDEN

ESP32 en pahalı ve en hassas parçadır. Yanlış voltajı önce ESP32 olmadan bulursun. Kural B4: buck çıkışını ESP32'ye bağlamadan önce 5,0 V'a ayarla.

## Adım 14.3 · Pil yuvası ve pil kablolarını uzat

> UYARI · Lityum pil: hücreleri yuvadan çıkar. Kablo keserken hücre takılı olursa uçlar kısa devre yapabilir. · Havya ucu sıcaktır.

GEREKENLER

- P09 pil yuvası, cırt bant (P31), kablo bağı ×1, 18 AWG kırmızı ve siyah 20 cm, 24–26 AWG ince kablo 2 × 20 cm, P29 makaron.
- Havya, kablo soyucu, ısı tabancası, multimetre.
- Süre: 40 dakika.

1. Hücreleri yuvadan çıkar.
2. Anahtarı kapat.
3. Figürde 3. adımı seç. Alt kat bitmiş görünür.
4. Taban plakasının ön bölgesine cırt bandın bir yüzünü yapıştır.
5. Pil yuvasının altına cırt bandın öteki yüzünü yapıştır.
6. Yuvayı plakaya bastır. Yuvanın uzun kenarı robotun önüne baksın.
7. Kablo bağını plakadaki iki delikten geçir ve yuvanın üstünden sık.
8. G01–G04 kablolarını BMS tarafında, ortadan kes.
9. Her kabloya aynı renk ve kesitte 20 cm ek kablo koy (Adım 4.6 yöntemi).
10. Her eki makaronla kapat ve ısı tabancasıyla daralt.
11. Her ekte süreklilik ölç.

BAŞARI KONTROLÜ

- Yuva elle itince kaymaz.
- Dört ekte de bip duyulur. Ek yerinde çıplak bakır görünmez.
- Her pil kablosunun boyu yaklaşık 30 cm.

OLMAZSA

1. Yuva kayıyorsa: kablo bağını yeniden sık. Cırt bandı temiz, yağsız yüzeye yapıştır.
2. Ekte bip yoksa: makaronu kes ve eki yeniden lehimle.
3. Yuva sarhoş teker vidasına değiyorsa: vida başının havşaya girdiğini kontrol et.

NEDEN

Pil en ağır parçadır. Plakaya sabit durmazsa robot dönerken yuva kayar ve kablo kopar. Uzun kablo ara katı kaldırmana izin verir.

## Adım 14.4 · Kablo demetlerini geçir

> UYARI · Lityum pil: hücreler yuvanın dışında kalır.

GEREKENLER

- Taban plakası üstündeki bütün kablolar, kablo bağı ×12, yan keski, P28 ek kablo, P29 makaron.
- Süre: 45 dakika.

1. Figürde 4. adımı seç.
2. Her demete tıkla ve Parça sekmesinde yolunu oku.
3. Aşağıdaki tabloya göre her demeti kendi deliğine yönlendir.
4. Her demetin boyunu ölç: kablo, ara kat 5 cm yukarıdayken gerilmemeli.
5. Kısa kabloya Adım 4.6 yöntemiyle ek koy.
6. Fiş veya iki ucu lehimli kablo delikten geçmezse kabloyu deliğin altında kes.
7. Kesik ucu alttan delikten geçir ve Adım 4.6 ile yeniden ekle. Eki her seferinde tek kabloda yap.
8. Her demeti iki yerden kablo bağıyla topla.
9. Demeti tekerlekten, fırçadan ve fan ağzından en az 1 cm uzak tut.

| Demet | Kablolar | Nereden | Ara kat deliği | Nereye |
|---|---|---|---|---|
| H1 | G01–G04 (uzatılmış) | Pil yuvası | Arka sağ (−56, −62) | Güç kartı, BMS |
| H2 | K16–K17, E01, E03, E05 | Sol motor | Orta sol (15, 58) | Kontrol kartı |
| H2 | K18–K19, E02, E04, E06 | Sağ motor | Orta sağ (15, −58) | Kontrol kartı |
| H3 | U01–U05 (sol) | Sol TCRT5000 ve sol switch | Ön sol (88, 50) | Kontrol kartı |
| H3 | U01–U05 (sağ) | Sağ TCRT5000 ve sağ switch | Ön sağ (88, −50) | Kontrol kartı |
| H5 | M17–M18 | Fan | Arka sağ (−56, −62) | Güç kartı, fan kanalı |
| H6 | M19–M20 | Fırça motoru | Arka sol (−56, 62) | Güç kartı, fırça kanalı |

Koordinatlar mm'dir. x robotun önüne, y soluna doğru artar. Tam liste: `hardware/wiring.md` Montaj bölümü.

BAŞARI KONTROLÜ

- Her demetin ucu kendi deliğinden en az 5 cm yukarı çıkar.
- Tekerlekleri elle çevir. Hiçbir kablo tekerleğe veya fırçaya değmez.
- Hazne aşağı çıkarken hiçbir kabloya takılmaz.

OLMAZSA

1. Kablo deliğe yetmiyorsa: Adım 4.6 ile ek koy. Eki deliğin altında bırak, delikten geçirme.
2. Kablo tekerleğe değiyorsa: kablo bağını tabandaki yakın bir deliğe bağla.
3. Arka sağ delik dar geliyorsa: önce H1'i, sonra H5'i geçir.
4. Kesip eklediğin kabloda sinyal yoksa: eki süreklilik konumunda ölç. Renkleri `hardware/wiring.md` ile karşılaştır.

NEDEN

Her kablonun bir yolu ve bir deliği vardır. Gezen kablo tekerleğe veya fırçaya sarılır ve kopar.

## Adım 14.5 · Ara katı ve kartları tak

> UYARI · Lityum pil: hücreler yuvanın dışında kalır. · Kartları kenarlarından tut. ESP32 statik elektriğe duyarlıdır.

GEREKENLER

- Ara kat (G2) ve dört P30 aralık parçası (AŞAMA 13.5), güç kartı ve kontrol kartı, P30 kart ayağı ×8 (6 mm) ve M3 vida ×16, üç VL53L0X, M2 × 6 vida ×3.
- Yıldız tornavida, pense.
- Süre: 40 dakika.

1. Figürde 5. adımı seç.
2. Ara katı aralık parçalarının üstüne koy.
3. Her demeti kendi deliğinden yukarı çek.
4. Ara katı dört M3 vidayla sık.
5. Üç VL53L0X'i tutuculara tak. Göz deliği dışarı baksın.
6. Figürde 6. adımı seç.
7. Sekiz kart ayağını ara kattaki kart deliklerine vidala.
8. Güç kartını arka dört ayağa koy. Anahtar arka pencereye, şarj soketi arka sola baksın.
9. Kontrol kartını ön dört ayağa koy. ESP32'nin USB ucu arkaya, güç kartına baksın.
10. Demetleri kartın altından konnektörlere götür.
11. H1, H5 ve H6 uçlarını güç kartına AŞAMA 6 ve 12'deki yerlerine tak veya lehimle.
12. H2 ve VL53L0X fişlerini kontrol kartındaki JST-XH konnektörlerine tak. H3 kabloları AŞAMA 10'daki deliklerde lehimli kalır.
13. Kartları sekiz M3 vidayla sık.

BAŞARI KONTROLÜ

- Kartlar ara kata paralel. Hiçbir kart ayağı boşta değil.
- Kartın altında kablo sıkışmaz. Kartı vidalarken kablo ezilmez.
- Her JST-XH fişi sonuna kadar oturur.
- `hardware/wiring.md` Montaj tablosundaki her satırın kablosu takılıdır.

OLMAZSA

1. Kart eğikse: altına sıkışan kabloyu bul ve kenara çek.
2. Fiş oturmuyorsa: yönünü kontrol et. JST-XH fişi tek yönde girer.
3. Anahtar kabuğun penceresine gelmiyorsa: güç kartını ayaklarda 180° çevir.

NEDEN

Kartlar kabloların üstünde durur. Böylece kart kolayca sökülür ve kablolar görünmez.

## Adım 14.6 · Montaj testi ve modül testleri

> UYARI · Lityum pil: hücreleri tak. Robotu havada tutacak bir kutu hazırla. Motor adımında tekerlekler döner. · Kod yüklerken anahtarı kapat (S6).

GEREKENLER

- Monte robot (kabuk takılmadan), dolu hücreler, USB kablo, bilgisayar (VS Code + PlatformIO).
- Robotu tekerlekler havada kalacak biçimde tutan kutu veya kitap yığını.
- Süre: 30 dakika.

1. Hücreleri yuvaya tak.
2. Anahtarı kapat.
3. USB kablosunu ESP32'ye tak.
4. VS Code'da `firmware/tests/montaj` klasörünü aç.
5. PlatformIO ile programı yükle (Upload).
6. USB kablosunu çıkar.
7. Robotu yere koy ve anahtarı aç.
8. USB kablosunu tekrar tak ve seri ekranı aç (115200).
9. Seri ekrandaki her adımı oku ve söyleneni yap.
10. Motor adımından önce robotu kutunun üstüne koy. Tekerlekler havada kalsın.
11. Temizlik adımında robotu yere geri koy.
12. Sonda özet tabloyu oku.
13. AŞAMA 7–12 test programlarını (`motors`, `encoders`, `tof`, `cliff` ve `bumper` için `safety`, `battery`, `cleaning`) sırayla yükle ve her birinin BAŞARI KONTROLÜ'nü tekrarla.

Montaj testinin adımları:

| Adım | Ne yaparsın | GECTI şartı |
|---|---|---|
| Pil | Hiçbir şey | Voltaj 9,9–12,7 V |
| Mesafe | Üç sensörün önüne elini tut | Üç sensör açılır ve geçerli ölçer |
| Uçurum | Robotu yerde tut, sonra kaldır | Yerde uçurum yok; havada iki sensör de uçurum görür |
| Tampon | Tamponun sol, sonra sağ köşesine bastır | Her switch kendi tarafında basılır |
| Motor | Tekerlekler havada | Dönen tekerleğin enkoderi 100'den çok, öteki 20'den az sayar |
| Temizlik | Robot yerde | Fan ve fırça %60'ta 5 s döner. ESP32 resetlenmez. Pil 9,9 V üstünde kalır |

BAŞARI KONTROLÜ

- Özet tabloda altı satırın hepsi GECTI. Kart LED'i sürekli yanar.
- AŞAMA 7–12 test programlarının hepsi monte robotta da geçer.

OLMAZSA

1. Mesafe KALDI ise: seri ekranda hangi sensörün açılmadığına bak. O sensörün XSHUT kablosunu (GPIO16, 17 veya 4) ve fişini kontrol et.
2. Uçurum KALDI ise: TCRT5000 kartındaki ayar vidasını AŞAMA 10'daki gibi ayarla.
3. Motor KALDI ve tekerlek ters dönüyorsa: o motorun iki kablosunu (K16–K17 veya K18–K19) konnektörde yer değiştir. Kod değiştirme.
4. Motor KALDI ve enkoder 0 sayıyorsa: E01–E06 fişini kontrol et. AŞAMA 8 S2 notunu oku.
5. Temizlik adımında ESP32 resetleniyorsa: GND kablolarını ve 470 µF kondansatörleri kontrol et. Pil zayıfsa önce şarj et.
6. Bir test eski aşamada geçti, burada geçmiyorsa: değişen tek şey kablo yoludur. O modülün demetinde kopuk ek ara.

NEDEN

Her modül masada çalıştı. Montaj kabloları uzattı, büktü ve yeni yollara soktu. Bu test her kablonun montajdan sonra da çalıştığını gösterir.

## Adım 14.7 · Kabuğu tak

> UYARI · Lityum pil: anahtarı kapat. Kabuğu takarken kabloları kabukla ara kat arasında ezme.

GEREKENLER

- Kabuk (G3) ve bacaklar (AŞAMA 13.6), M3 × 8 vida ×4.
- Süre: 10 dakika.

1. Anahtarı kapat.
2. Figürde 7. adımı seç.
3. Kartların üstünde kabuğa değecek kablo var mı bak. Varsa kartın yanına bağla.
4. Kabuğu ara katın üstüne koy. Anahtar arka pencereye gelsin.
5. Dört M3 × 8 vidayı ara katın altından kabuk dikmelerine vidala.
6. Anahtarı aç ve kapat.
7. Şarj adaptörünü sokete tak ve çıkar.

BAŞARI KONTROLÜ

- Anahtar pencereden elle açılır ve kapanır.
- Şarj fişi sokete kabuğa değmeden girer.
- Üç mesafe sensörünün göz deliği kabuk penceresinden görünür.
- Robotun yüksekliği 90 mm'den az. Cetvelle ölç.

OLMAZSA

1. Kabuk oturmuyorsa: kartın üstünde yüksek bir parça (kondansatör, fiş) olabilir. Onu yatır.
2. Sensör penceresi kapalıysa: tutucuyu düzelt. Sensör tam dışarı bakmalı.

NEDEN

Kabuk kartları tozdan ve çarpmadan korur. Anahtar ve soket kabuğu sökmeden kullanılır.

## Bu aşamanın sonu

Kabul ölçütü (PLAN.md AŞAMA 14):

- [ ] 14.1 süreklilik ve kısa devre testi geçti. Bunu sen ölçersin.
- [ ] VIN 4,9–5,1 V ve 3V3 3,2–3,4 V. Bunu sen ölçersin.
- [ ] Montaj testi altı satırda GECTI yazar. Bunu sen çalıştırırsın.
- [ ] Bütün test programları monte robotta tekrar geçer. Bunu sen çalıştırırsın.
- [ ] Her kablo `hardware/wiring.md` tablosunda numaralıdır.

Tamamsa AŞAMA 15'e geç. AŞAMA 15 ana yazılımı yükler ve robotu ilk kez kendi başına sürer.

## Açık noktalar

- DOĞRULANMADI: kablo boyları. Rehber AŞAMA 7–12 kablolarının yeteceğini hesapla tahmin eder (motor 20 cm, enkoder 30 cm, TCRT5000 ve switch 20 cm, VL53L0X 15 cm). Her demeti ölç; kısaysa ekle.
- DOĞRULANMADI: fan kablosunun fabrika boyu. Fan kablosu 25 cm'den kısaysa ekle.
- DOĞRULANMADI: anahtar tutucusu ile pil yuvası arasındaki boşluk. CAD hesabı yaklaşık 2 mm verir. Yuva anahtara değerse yuvayı 2 mm öne kaydır.
- S6 (USB ve pil birlikte): kod yüklerken anahtarı kapat. Seri ekranı izlerken USB ve pil birlikte bağlıdır. DOĞRULANMADI: DevKit kartında USB 5 V hattında koruma diyotu olması.
- 3B robot sayfası (Şekil 1.1) hâlâ basit gövde çizer. CAD gövdesi Şekil 13.1 ve 14.1'de vardır.

## Kaynaklar

| İddia | Kaynak türü | Kurum | Kanıt |
|---|---|---|---|
| ESP32 GPIO giriş voltajı en çok 3,6 V; 3V3 çıkışı 3,3 V | Veri sayfası | Espressif, ESP32 Series Datasheet | Birincil kaynak |
| JST-XH fişi tek yönde girer (kilitli yuva) | Veri sayfası | J.S.T. Mfg., XH serisi katalog | Birincil kaynak |
| Kablo boyları, delik yerleri, pil yuvası yeri | Kendi hesabım | Bu proje, `hardware/cad/olculer.scad` | DOĞRULANMADI, gerçek parçada ölç |

Erişim tarihi: 2026-12-11.
