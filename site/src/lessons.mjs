// Her satır bir ders. İlk alan sahnedeki kimlik, gerekirse @ ile özel sahne.
const lessons = [
  `- Robotunu tanı|Parmağınla döndür. Bir parçaya dokunup ne işe yaradığını gör. İçini görmek için “Ayır”a bas.`,
  `G3 Kabuğu incele|Üstteki kabuk kartları örter. “Ayır”a bas ve kabuğun altındaki katı bul.
P01 Beyni bul|Bu kart sensörleri okur ve motorları yönetir. USB girişini bulmak için kartı döndür.
P04 Tekerleği incele|Modeli yandan incele. İki büyük tekerleğin her biri ayrı bir motora bağlı.
P06 Gözleri bul|Öndeki üç küçük mesafe sensörü engelleri algılar. Alt taraftaki sensörler zemine bakar.
P10 Gücü izle|Üç hücre pil yuvasına oturur. Güç, koruma kartı ve sigorta üzerinden anahtara ulaşır.
P17 Hava yolunu izle|Fan havayı hazneden çeker. Hazne ile fan arasındaki filtre tozu tutar.`,
  `P01 Listeyi hazırla|Malzeme listesindeki her kodun yanına gereken adedi yaz. P01 kontrol kartıdır.
P03 Parçaları karşılaştır|Motorun milini, voltajını ve enkoderini listedeki özelliklerle karşılaştır.
P10 Hücreleri seç|Önce güvenlik kurallarını oku. Üç hücre de aynı model, yeni ve hasarsız olmalı.
P04 Teslimatı kontrol et|Güç bağlamadan parçaları say. Tekerlek göbeğini motor milinin şekliyle karşılaştır.`,
  `MAT@04-lehim-noktasi Masanı hazırla|Isıya dayanıklı altlık, gözlük ve duman emişi hazır olsun. Pili çalışma alanından çıkar.
P33 Şarj yerini ayır|Yanmaz yüzey seç. Şarj cihazının tipini ve kutupları doğrula. Şarjı gözetimsiz bırakma.
P15 Gücü kes|Lehimden önce pili ve USB’yi çıkar. Her çalışmada güvenlik listesini yeniden kontrol et.`,
  `A01 Havyayı hazırla|Önce deneme kartında çalış. Gözlüğünü tak, duman emişini aç ve havyayı standına koy.
A01 Ucu kalayla|Temiz havya ucuna az lehim sür. Uç ince ve kesintisiz bir tabakayla kaplanmalı.
P27 Pinleri yerleştir|Pin sırasını delikli karta oturt. Yandan bakınca pinler karta dik durmalı.
P25-ped Pini lehimle|Havya ucuyla pimi ve bakır halkayı birlikte ısıt. Teli birleşme yerine değdir.
J-iyi@04-lehim-kalite Lehimleri karşılaştır|İyi lehim pimin çevresine yayılır. Komşu iki pim arasında lehim köprüsü olmamalı.
P29@04-kablo-ekleme Kabloyu ekle|Önce makaronu kabloya geçir. Ek soğuduktan sonra makaronla açık metali tamamen ört.
A01 Masayı temizle|Havyayı kapat ve standında soğut. Tel artıklarını topla, ellerini yıka.`,
  `A06-soket Probları tak|Siyah ucu COM’a, kırmızı ucu VΩ girişine tak. Akım girişini boş bırak.
A06-kadran Kabloyu ölç|Enerjisiz kablonun iki ucuna süreklilik modunda dokun. Sağlam ek bip sesi verir.
P01 Programı kur|ESP32’ye kod yüklemek için bilgisayarına VS Code ve PlatformIO eklentisini kur.
P01 Dosyaları indir|Proje arşivini aç. PlatformIO’da platformio.ini dosyasının bulunduğu klasörü seç.
USB Kartı bağla|Pil bağlı olmasın. Veri taşıyan bir USB kablosuyla kartı bilgisayara bağla.
P01-LED Işığı yak|Blink denemesini yükle. Karttaki küçük ışığın düzenli yanıp söndüğünü gör.
P01 Seri ekranı aç|Kartın gönderdiği mesajları oku. Harfler bozuksa seri port hızını kontrol et.
P01-3V3 Gerilimi ölç|DC voltaj modunu seç. Siyah prob GND’deyken 5V ve 3V3 uçlarını ayrı ayrı ölç.
USB USB’yi çıkar|Ölçümü bitir ve USB kablosunu ayır. Karttaki ışıklar sönmeli.`,
  `P11 Koruma kartını bağla|Hücreleri takma. BMS üzerindeki dört ucu üretici şemasıyla doğrula. Emin değilsen dur.
P16-D Pil fişini hazırla|Yuva boşken dişi XT60’ın artı ve eksi işaretlerini bul. Bağlantıları ayrı ayrı yalıt.
P14 Sigortayı yerleştir|Hücreler hâlâ dışarıda olsun. Sigorta, anahtar ve şarj soketini şemaya göre bağla.
P13 Dönüştürücüyü bağla|Giriş ve çıkış etiketlerini kontrol et. Ölçüm tamamlanana kadar ESP32’yi bağlama.
P10 Çıkışı doğrula|Kısa devre kontrolü ve hücre sırası için yapılışı izle. Çıkış 4,9–5,1 V olmadan ilerleme.`,
  `P03 Motoru hazırla|Gücü ayır. Motorun iki ucunu bul ve kondansatörün bacaklarını bu uçlara yerleştir.
P02 Sürücüyü yerleştir|ESP32 soketlerini ve motor sürücüsünü diz. Pin yönünü lehimden önce kontrol et.
P25 Kartı ters çevir|Güç yokken alt yüzdeki telleri sırayla bağla. Her bağlantıyı iki ucundan ölç.
P24 Kutupları kontrol et|Kondansatörün eksi şeridini bul. Güç ve motor uçlarını bağlamadan yönleri doğrula.
P04 Dönüşü dene|Tekerlekleri havada tut. Test programıyla sağ ve sol tekerleği ayrı ayrı dene.`,
  `P03 Enkoderi bul|Motorun arkasındaki küçük kart dönüşleri sayar. Enerjiyi kesip kabloları etiketle.
P22 Dirençleri yerleştir|Çekme dirençlerini bağlamadan önce değerlerini multimetreyle ölç.
P25 Sinyal yolunu izle|Kartın altından bak. Her sinyal telini doğru pine kadar tek tek kontrol et.
P04 Bir tur say|Tekerleğe bantla işaret koy. Dönüş sayısını ekrandaki darbe sayısıyla karşılaştır.
BANT Düz sürüşü dene|Kenarsız, çevrili bir zeminde düz bir çizgi işaretle. Sapmayı ölç.`,
  `TUTUCU Tutucuyu hazırla|Üç sensörü öne ve yanlara bakacak şekilde yerleştir. Görüşleri açık kalsın.
P06 Sensörleri bağla|Gücü kes. Her sensörün kablolarını bağlamadan önce sol, orta ve sağ diye ayır.
P25 Kartı kontrol et|Alt yüzde veri ve saat hatlarını ayırt et. Komşu uçlar arasında köprü kalmasın.
P01 Adresleri dene|Sensörleri sırayla açan programı yükle. Ekranda üç ayrı adres görmelisin.
ENGEL Mesafeyi ölç|Kartonu sensörün önüne koy. Kartonu uzaklaştırdığında ölçülen değer artmalı.`,
  `P07 Zemine bakan gözler|Sensörlerin alt yüzünü bul. İkisini de aynı yükseklikte zemine bakacak şekilde tut.
P08 Tamponu dene|Mikro anahtarın koluna hafifçe bas. Bırakınca kol geri dönmeli.
P25 Bağlantıları ölç|Gücü ayır. Sağ ve sol anahtarın sinyal yollarını ayrı ayrı kontrol et.
KAGIT Eşiği ayarla|Beyaz zemin ve siyah kâğıt okumalarını karşılaştır. Açık kenarda deneme yapma.
P08 Duruşu doğrula|Tekerlekler havadayken tamponu ve zemin algısını dene. Merdivenden uzak dur.`,
  `P22-11 Gerilimi böl|Gücü ayırıp iki direnci ölç. Pil gerilimini doğrudan ESP32’ye bağlama.
P23-11 Paraziti azalt|100 nF kondansatörü ölçüm girişine yakın tak. Lehim köprüsü kalmamalı.
P25 Ölçüm yolunu izle|Kartı ters çevir. Bölücünün orta ucundan ölçüm pinine giden teli kontrol et.
P01 Değerleri karşılaştır|Seri ekrandaki pil değerini multimetreyle karşılaştır. Farkı ayarlara işle.
P01 Uyarıyı dene|Yazılımdaki deneme eşiğini kullan. Pili derin deşarja sokma.`,
  `P20 Anahtarı yerleştir|Gücü kes. Fanı ve fırçayı açıp kapatan MOSFET’in üç bacağını veri sayfasından doğrula.
P21 Diyot yönünü kontrol et|Diyotun çizgili ucunu şemayla karşılaştır. Sonra alt yüzü kontrol et.
P18 Motoru bağla|Güç yokken fan ve fırça kablolarını ayrı ayrı etiketle. Teller milden uzak kalsın.
P17 Fanı dene|Fanı sabitle ve parmaklarını girişten uzak tut. Açma ve durdurma komutunu dene.
P19 Fırçayı dene|Fırça serbest dönebilsin. Önce tek başına, sonra fanla birlikte dene.`,
  `G1-1 Tabanı birleştir|Baskı dosyalarından dört çeyreği hazırla. Düz zeminde birleştir ve çapı ölç. Hedef 280 ± 1 mm.
G6 Motorları sabitle|Yatakları ve tutucuları yerleştir. Tekerlek mili tabana paralel, fırça mili dik olmalı.
G5 Hazneyi yerleştir|Hazne, kapak ve kanalı hizala. Hazneyi elinle çıkarıp yeniden takabilmelisin.
G4-1 Tamponu tak|İki yarıyı hizala. Sağdan ve soldan bastırınca tampon serbestçe geri gelmeli.
G2-1 Ara katı kur|Dört çeyreği birleştir. Deliklerin alttaki desteklerle hizalandığını kontrol et.
G3-1 Kabuğu birleştir|Çeyrekleri içten şeritlerle tuttur. Bacakları takarken sensörlerin önünü boş bırak.`,
  `P25 Kısa devreyi ara|Pili, USB’yi ve ESP32’yi çıkar. Enerjisiz kartın besleme hatlarını ölç.
P01 Kartı tak|Önce boş sokette gerilimi doğrula. Gücü kesip ESP32’yi doğru yönde tak.
H1 Pil yolunu hazırla|Hücreler dışarıdayken pil yuvası kablolarını uzat. Her ekin yalıtımını kontrol et.
H2 Demetleri geçir|Motor kablolarını geçişlerden geçir. Kablolar tekerleğe ve fırçaya değmemeli.
G2 Kartları sabitle|Ara katı indirirken kabloları sıkıştırma. Kartların altı metale değmemeli.
P04 Modülleri dene|Tekerlekler havadayken her modülü ayrı ayrı dene. Sorun varsa kapağı kapatma.
G3 Kabuğu kapat|Gücü kes. Kabuğu indirirken kabloları izle ve tamponun hareketini kontrol et.`,
  `P01 Yazılımı yükle|Pili ayır. PlatformIO’da ana programı seç, USB ile yükle ve seri ekranı aç.
P04 Havada dene|Robotu sağlam desteklere oturt. Tekerleklerin yönünü ve dur komutunu kontrol et.
P08 İlk sürüşü yap|Sadece çevrili, düz ve kenarsız zeminde dene. Anahtar elinin altında olsun.
P03 15 dakika gözle|Başından ayrılma. Aşırı ısınma, koku veya takılma olursa hemen gücü kes.
P10 Pil uyarısını dene|Deneme eşiğiyle durmayı doğrula. Hücreleri boşaltma. Sonra normal eşiği geri yükle.`,
  `P01 Şifreni değiştir|ESP32 kendi ağını kurar. Yazılımı yüklemeden önce ağ adını ve şifresini değiştir.
P01 Telefonu bağla|Test yazılımını yükle. Robotun ağına bağlanıp tarayıcıda 192.168.4.1 adresini aç.
P01 Tepkiyi ölç|Test sayfasında bir komut ver. Ekrandaki yanıt süresini kontrol et.
P04 Telefondan durdur|Ana yazılımı yükle. Tekerlekler havadayken önce başlat ve durdur komutlarını dene.`,
  `G3-S Dikişleri düzelt|Kabuğu sök. Koruyucu ekipmanla ekleri doldur ve yüzeyi düzleştir.
G3-1 Kabuğu boya|Elektronikten uzakta çalış. Bağlantı yerlerini maskele ve katların kurumasını bekle.
G3-B Bacakları kontrol et|Kabuğu tak. Bacaklar tekerleklere, fırçaya ve tampona sürtmemeli.
P06 Görüşü doğrula|Önden bak. Sensörlerin önünde kabuk veya bacak kalmasın.
J-I2C@17-servo İsteğe bağlı soket|Hareketli bacak istiyorsan gücü kes ve I²C bağlantı pinlerini hazırla.
SG90-1@17-servo Servo denemesi|İsteğe bağlı servoyu önce masada ayrı beslemeyle dene. Kolu serbest bırak.`,
  `P04 Sayıları ayarla|Tekerlek çapını ve tur başına darbe sayısını kendi robotunda ölç. Ayarlara işle.
P08 Parkuru hazırla|Çevrili ve düz bir alan seç. Açık kenar veya merdiven kullanma.
P07 Parkuru dene|Simülasyonda 500 koşunun 18’inde düşüş oldu. Yalnızca çevrili, düz alanda gözetimle dene.
P01 Sorunu ayır|Belirtiyi yaz. Gücü kes, sorun tablosundan tek bir nedeni kontrol et ve yeniden dene.`,
  `P31 Paspası tak|Gücü ayır. Bezi kesip sabitle. Islak bez ve damlayan su kullanma.
P32 Filtreyi temizle|Gücü ayır ve hazneyi çıkar. Filtreyi kuru temizle, yerine boşluksuz oturt.
P19 Saçları çıkar|Gücü ayır. Fırçaya ve millere dolanan saçları temizle. Elle serbestçe dönmeli.
P31 Paspası yıka|Bezi robottan ayırıp yıka. Tamamen kurumadan geri takma.
P06 Gözleri sil|Gücü ayır. Ön ve alt sensörleri yumuşak, kuru bezle sil.
P10 Pili sakla|Anahtarı kapat ve XT60 fişini ayır. Hasarlı hücreleri kullanma.
P15 Aylık kontrol|Güç kapalıyken fişleri, yalıtımı ve vidaları kontrol et. Sonucu bakım kaydına yaz.`,
];

// Uyarılar, hazırlık ve her kontrol ayrı ekranda. Tam tablo ve şemalar ders bağlantısında.
function instructions(section) {
  const list = [];
  let cue = "Hazırlık";
  for (const line of section.split("\n")) {
    if (line === "OLMAZSA" || line === "NEDEN") break;
    if (line === "BAŞARI KONTROLÜ") {
      cue = "Kontrol et";
      continue;
    }
    if (line === "GEREKENLER") {
      cue = "Gerekenler";
      continue;
    }
    if (line.startsWith("|") && !line.includes("---")) {
      list.push([
        cue === "Kontrol et" ? cue : "Tablo",
        line
          .slice(1, -1)
          .trim()
          .replaceAll("|", "·")
          .replaceAll("`", "")
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      ]);
      continue;
    }
    const warning = line.startsWith("> ");
    const action = /^\d+\. /.test(line);
    if (!warning && !action && !line.startsWith("- ")) continue;
    if (/^\d+\. (Figürde|Şekil 14\.1'i aç)/.test(line) && !line.includes("işaretle")) continue;
    const text = line
      .replace(/^(> |[-] |\d+\. )/, "")
      .replace(/^UYARI · /, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*]/g, "")
      .replace('Figürde "Güç kartı" görünümünü aç. ', "");
    for (const message of warning ? text.split(" · ") : [text]) {
      if (!message || message === "GÜVENLİK UYARISI") continue;
      // Küçük yatay ekranlarda uzun uyarıları yalnızca tam cümleler arasından böl.
      const sentences = message.length > 180 ? message.split(/(?<=\.) (?=[A-ZÇĞİÖŞÜ])/) : [message];
      for (const sentence of sentences) list.push([warning ? "Güvenlik" : action ? "Uygula" : cue, sentence]);
    }
  }
  return list;
}

export function course(stages, files, read) {
  return stages.map(({ n, doc }) => {
    const sections = read(doc).split(/^## /m);
    const steps = sections.filter((s) => s.startsWith("Adım "));
    const prep = sections.find((s) => s.startsWith("Hazırlık\n"));
    const rows = lessons[n].split("\n");
    if (n > 1 && rows.length !== steps.length) throw Error(doc + " adım sayısı değişti");
    return rows.map((line, i) => {
      const [, code, title, task] = line.match(/^(\S+) ([^|]+)\|(.+)$/);
      const [id, override] = code.split("@");
      const prefix =
        override ||
        (n === 4
          ? "04-lehim-noktasi"
          : n === 17
            ? "17-orumcek"
            : n >= 5 && n <= 14
              ? String(n).padStart(2, "0")
              : "01");
      const file = files.find((f) => f.startsWith(prefix));
      if (!file) throw Error(prefix + " modeli yok");
      const step = n === 1 ? 1 : i + 1;
      const actions =
        n < 2 ? [] : [...(i === 0 && prep ? instructions(prep) : []), ...instructions(steps[i])];
      if (
        n > 1 &&
        (!actions.some(([type]) => type === "Uygula") || !actions.some(([type]) => type === "Kontrol et"))
      )
        throw Error(doc + " " + step + " eksik");
      return { file, id: id === "-" ? "" : id, title, task, step, actions };
    });
  });
}
