// AŞAMA 2 üreticisi: hardware/bom.csv ve docs/02-malzeme-listesi.md dosyalarını yazar.
// Çalıştır: node hardware/src/build-bom.mjs
// Kaynak: visuals/src/parts.mjs (ad, adet, görev) + hardware/src/bom-data.mjs (arama, tanıma, alternatif).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PARTS } from "../../visuals/src/parts.mjs";
import { BOM, STORES, TOOLS } from "./bom-data.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// Satırlar: P01–P33 ve isteğe bağlı satır, B2 sırasıyla.
const rows = [
  ...PARTS.map((p) => ({ code: p.code, name: p.name, qty: p.qty, role: p.role, group: p.group, ...BOM[p.code] })),
  { group: "İsteğe bağlı", ...BOM.OPT },
];
for (const r of rows) if (!r.search || !r.check || !r.alt) throw new Error(`${r.code}: eksik veri`);

// ---------- CSV ----------
const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const altText = (r) => r.alt.map((a) => `${a.name} [${a.status}]: ${a.why}`).join(" | ");
const header = ["kod", "ad", "adet", "not", "gorev", "arama_anahtar_kelimesi", "alternatif", "dogru_parcayi_tanima", "magaza_turu"];
const csv = [header.join(",")]
  .concat(rows.map((r) => [r.code, r.name, r.qty, r.note, r.role, r.search, altText(r), r.check, r.store.split(" ").map((s) => STORES[s]).join("; ")].map(q).join(",")))
  .join("\r\n");
writeFileSync(join(ROOT, "hardware", "bom.csv"), "﻿" + csv + "\r\n");

// ---------- Rehber ----------
// Mağaza bilgisi: genel tür, isim yok.
const STORE_INFO = {
  K: ["Direnç, kondansatör, diyot, MOSFET, pin header, pertinaks, anahtar", "Değerleri ve kılıf tipini (TO-220, DO-41) kontrol et."],
  R: ["ESP32, sensör modülleri, motor sürücü, N20 motor, tekerlek, buck", "Modülün pin adlarını ürün fotoğrafında kontrol et."],
  M: ["XT60, silikon kablo, BMS, makaron, pil kutusu", "Konnektörün orijinal olup olmadığını satıcıya sor."],
  Y: ["Blower fan, vida ve aralık parçası", "Fanın 12 V olduğunu kontrol et. 24 V fanlar da satılır."],
  S: ["Yan fırça, HEPA filtre", "Ölçüleri not et. Robot modeline göre değişir."],
  H: ["Vida, somun, cırt bant, mikrofiber bez, sigorta yuvası", "Vida çapının M3 olduğunu kontrol et."],
  B: ["18650 hücre, şarj adaptörü", "Markalı hücre al. Aşırı ucuz hücreden kaçın."],
  P: ["Hemen her parça", "Satıcı puanını ve ürün yorumlarını oku. Sahte ürün riski daha yüksektir. Yurt dışı gönderiler uzun sürebilir."],
};


const storeTable = Object.entries(STORES)
  .map(([k, v]) => `| ${k} | ${v} | ${STORE_INFO[k][0]} | ${STORE_INFO[k][1]} |`)
  .join("\n");

const quick = rows.map((r) => `| [ ] | ${r.code} | ${r.name} | ${r.qty} | ${r.note || "—"} |`).join("\n");

const partSection = rows
  .map((r) => {
    const alts = r.alt.map((a) => `  - ${a.name} · **${a.status}**. ${a.why}`).join("\n");
    const stores = r.store.split(" ").map((s) => `${s} (${STORES[s]})`).join(", ");
    return `### ${r.code} · ${r.name}

- **Adet:** ${r.qty}
- **Görev:** ${r.role}
- **Arama anahtar kelimesi:** ${r.search}
- **Doğru parçayı nasıl tanırım:** ${r.check}
- **Mağaza türü:** ${stores}
- **Alternatifler:**
${alts}`;
  })
  .join("\n\n");

const tools = TOOLS.map((t, i) => `| A${String(i + 1).padStart(2, "0")} | ${t.name} | ${t.check} | ${t.alt} |`).join("\n");

const doc = `# 02 · Malzeme ve alet listesi (alışveriş listesi)

Bu sayfa robot için gereken tüm parçaları ve aletleri listeler. Tüm parçaları ilk lehimden önce al. Bir parça eksik olursa o aşamada durursun.

Bu rehberde fiyat, mağaza linki ve stok bilgisi yoktur. Bu bilgiler hızla değişir. Her parçada "satın alırken kontrol et" kuralı geçerlidir.

Dosyalar:

- [\`hardware/bom.csv\`](../hardware/bom.csv): tüm liste, tablo dosyası. BOM (Bill of Materials) malzeme listesi demektir. Dosyayı Excel, LibreOffice veya Google E-Tablolar ile açabilirsin.
- Bu sayfa: aynı liste, açıklamalı.

## İşaretler

| İşaret | Anlamı |
|---|---|
| UYUMLU | Alternatif parça çalışır. Güç mimarisi (B4) ve pin haritası (B5) değişmez. |
| UYUMLU, ÖNERİLMEZ | Alternatif parça çalışır. Bir dezavantajı vardır. Nedenini oku. |
| UYUMSUZ | Alternatif parça bu robotta çalışmaz veya tehlikelidir. Satın alma. |
| ÖNERİ | Rehberi yazanın önerisi. Zorunlu değil. |
| DOĞRULANMADI | Bu bilgi kontrol edilmedi. Satıcının bilgisini ve parçanın etiketini oku. |

## Adım 2.1 · Listeyi hazırla

GEREKENLER

- Bu sayfa ve \`hardware/bom.csv\`.
- Kalem veya tablo programı.
- Süre: 30 dakika.

1. \`hardware/bom.csv\` dosyasını indir.
2. Dosyayı tablo programında aç.
3. Aşağıdaki "Hızlı kontrol listesi" tablosunu yazdır veya kopyala.
4. Elinde olan parçaları listeden işaretle.
5. Kalan parçaları "Mağaza türü" sütununa göre grupla.

BAŞARI KONTROLÜ

- Listede 32 parça satırı ve 1 isteğe bağlı satır var.
- Her eksik parçanın yanında bir mağaza türü yazılı.

OLMAZSA

- CSV dosyasında Türkçe harfler bozuk görünüyorsa: tablo programında "UTF-8" kodlamasını seç.
- Tablo programın yoksa: bu sayfadaki "Hızlı kontrol listesi" tablosunu kullan.

NEDEN

Parçaları gruplarsan daha az siparişle hepsini alırsın. Daha az kargo ve daha az bekleme olur.

## Adım 2.2 · Mağaza türünü seç

GEREKENLER

- Adım 2.1'deki gruplanmış liste.
- Süre: 30 dakika.

1. Aşağıdaki mağaza türleri tablosunu oku.
2. Her parça grubu için bir mağaza türü seç.
3. Satıcının ürün sayfasında parçanın etiket fotoğrafını bul.
4. Etiketi bu sayfadaki "Doğru parçayı nasıl tanırım" satırıyla karşılaştır.
5. Uymayan ürünü sepete ekleme.

| Kod | Mağaza türü | Bu türden ne alınır | Dikkat |
|---|---|---|---|
${storeTable}

BAŞARI KONTROLÜ

- Her parça için ürün sayfasındaki etiket, "Doğru parçayı nasıl tanırım" satırına uyuyor.

OLMAZSA

- Satıcı etiket fotoğrafı vermiyorsa: satıcıya parça kodunu ve değerleri sor. Cevap gelmezse başka satıcı seç.
- Bir parçayı Türkiye'de bulamıyorsan: aynı satırdaki UYUMLU alternatife bak.

NEDEN

Aynı adla satılan parçaların değerleri farklı olabilir. Etiketi okumak yanlış parça riskini azaltır.

## Adım 2.3 · Pili ve hücreleri satın al

> **GÜVENLİK UYARISI · LİTYUM PİL**
>
> Sahte veya ikinci el 18650 hücre ısınabilir ve yanabilir.
> Hücreyi tanınmış bir pil satıcısından al.
> Ezik, şişkin veya kılıfı yırtık hücreyi kabul etme.
> Hücreleri kargodan çıkarınca metal bir yüzeye yan yana koyma.

GEREKENLER

- P09, P10, P11, P12 satırları.
- Süre: 20 dakika.

1. Üç hücreyi aynı satıcıdan, tek siparişte al.
2. Üç hücrenin aynı marka ve aynı model olduğunu kontrol et.
3. Hücre kapasitesinin 3500 mAh'ten yüksek yazmadığını kontrol et.
4. Pil yuvasının (P09) "seri" ve 3S olduğunu kontrol et.
5. Şarj adaptörünün (P12) çıkışının 12,6 V olduğunu kontrol et.

BAŞARI KONTROLÜ

- Üç hücre aynı model.
- Pil yuvası, BMS ve şarj adaptörü 3S (12,6 V) için.

OLMAZSA

- Hücreler farklı model geldiyse: kullanma. Satıcıya iade et.
- Şarj adaptörü 12 V yazıyorsa (12,6 V değil): kullanma. Bu adaptör Li-ion şarj etmez.

NEDEN

Seri bağlı hücreler eşit olmazsa biri aşırı boşalır veya aşırı dolar. BMS bunu sınırlar ama tamamen önlemez.

## Adım 2.4 · Gelen parçaları kontrol et

GEREKENLER

- Gelen tüm paketler.
- Bu sayfanın "Parça parça liste" bölümü.
- Etiketli küçük poşetler veya kutular.
- Süre: 45 dakika.

1. Paketleri tek tek aç.
2. Her parçayı "Doğru parçayı nasıl tanırım" satırıyla karşılaştır.
3. Uyan parçayı poşete koy.
4. Poşetin üstüne parça kodunu yaz (örnek: P03).
5. Hızlı kontrol listesinde parçayı işaretle.
6. Hücreleri (P10) kendi kutusunda, metalden uzak sakla.

BAŞARI KONTROLÜ

- Hızlı kontrol listesinde 33 satırın hepsi işaretli.
- Her poşetin üstünde bir parça kodu yazılı.

OLMAZSA

- Bir parça uymuyorsa: o parçayı ayrı bir poşete koy. Üstüne "UYMUYOR" yaz. Satıcıya iade et.
- Emin değilsen: parçanın fotoğrafını çek ve etiketini oku. AŞAMA 5'te multimetre ile ölçebilirsin.

NEDEN

Kodlu poşetler, lehim adımlarında doğru parçayı hızlı bulmanı sağlar. Yanlış parça bir sonraki aşamada zarar verebilir.

## Hızlı kontrol listesi

| Alındı | Kod | Parça | Adet | Not |
|---|---|---|---|---|
${quick}

## Parça parça liste

${partSection}

## Üretim malzemeleri

[STL dosyaları ve baskı listesi](../baski/) · [A4 kesim şablonu](../hardware/templates/sablonlar.pdf) · [Alışveriş listesi CSV](../hardware/bom.csv)

Filament yolunda PETG ve PLA gerekir. Miktarı dilimleyicide kontrol et. Montaj için kumpas, M2 ve M3 bağlantılar, epoksi, hızlı yapıştırıcı ve köpük conta bandını [Aşama 13](13-govde.md) ile karşılaştır. Yazıcısız üretimde iki plakayı kesersen kalan 32 parçayı atölyeye gönder.

## Alet listesi

Aletler B3 listesinden gelir. Her aletin kodu A ile başlar.

| Kod | Alet | Doğru aleti nasıl tanırım | Alternatif |
|---|---|---|---|
${tools}

## Açık sorular

Bu maddeler Bölüm B'yi değiştirmez. İlgili aşamadan önce kullanıcıya sorulur.

- S7 · Şarj bağlantısı. ÇÖZÜLDÜ (AŞAMA 6): şarj adaptörü (P12) DC panel soketine (P33) takılır. Soket, sigorta ile anahtar arasındaki hatta bağlanır. DOĞRULANMADI: adaptör fişinin 5,5×2,1 mm ve ortası artı olması. İlk şarjdan önce multimetre ile ölç.
- S8 · Yan fırça göbeği (AŞAMA 13). Robot süpürge fırçalarının göbeği N20 miline doğrudan oturmaz. AŞAMA 13'te bir ara parça basılır. Fırçayı aldıktan sonra göbeğin ölçüsünü not et.
- S1 · Uçurum sensörü beslemesi (AŞAMA 10). Bu soru sensör seçimini değiştirmez. P07 modülü 3,3 V ve 5 V ile çalışabilir. DOĞRULANMADI: kendi modülünün satıcı sayfasında çalışma voltajını kontrol et.
`;

writeFileSync(join(ROOT, "docs", "02-malzeme-listesi.md"), doc);
console.log("yazıldı: hardware/bom.csv,", rows.length, "satır · docs/02-malzeme-listesi.md");
