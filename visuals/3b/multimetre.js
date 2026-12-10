// Şekil 5.1 · Multimetre ile ölçüm, 3B. Birim: mm. x = izleyiciye doğru, y = sol, z = yukarı.
// Sahne: multimetre (A06), köpüğe takılı ESP32 (P01, USB ile beslenir), Adım 4.6'daki kablo eki.
// Modlar: 5V pini, 3V3 pini, ters prob, süreklilik, kapalı. Değerler örnektir; gerçek değer kart ve USB girişine göre değişir.

import * as THREE from "three";
import { M, mat, box, boxC, cylZ, rod, cylAlong, sphere, extrude, circlePts, wire, label, headerRow, group } from "./kit.js";
import { Rope, linkRopes, boxCol } from "./rope.js";

export const INFO = {
  "A06": { name: "Multimetre", short: "Multimetre gövdesi", group: "Multimetre", role: "Voltaj, direnç ve süreklilik ölçer. Bu rehberde iki modu kullanırsın: V⎓ (DC voltaj) ve •)) (süreklilik)." },
  "A06-kadran": { name: "Kadran (döner düğme)", short: "Kadran", group: "Multimetre", role: "Ölçüm modunu seçer. Problar bir devreye değerken kadranı çevirme." },
  "A06-ekran": { name: "Ekran", short: "Ekran", group: "Multimetre", role: "Ölçülen değeri gösterir. Eksi işareti probların ters olduğunu gösterir. OL: ölçüm aralığının dışında." },
  "A06-soket": { name: "Soketler: 10A, COM, VΩ", short: "Soketler", group: "Multimetre", role: "Siyah prob COM soketine, kırmızı prob VΩ soketine takılır. 10A soketini bu rehberde kullanma." },
  "A06-kirmizi": { name: "Kırmızı prob ve kablosu", short: "Kırmızı prob", group: "Multimetre", role: "Ölçülen noktanın artı (+) tarafına değer. VΩ soketine takılır." },
  "A06-siyah": { name: "Siyah prob ve kablosu", short: "Siyah prob", group: "Multimetre", role: "GND'ye (eksi) değer. COM soketine takılır." },
  "P01": { name: "ESP32 DevKit V1 (38 pin)", short: "ESP32 DevKit V1", group: "ESP32 ve kablo", role: "Robotun beyni. Bu aşamada USB kablosundan beslenir. Blink programı yüklüyse mavi LED yanıp söner." },
  "P01-5V": { name: "5V pini", short: "5V pini", group: "ESP32 ve kablo", role: "USB'den gelen 5 V. Kart üstünde 5V veya VIN yazar. Pin sırasını sayma, yazıyı oku." },
  "P01-3V3": { name: "3V3 pini", short: "3V3 pini", group: "ESP32 ve kablo", role: "Kartın ürettiği 3,3 V. Sensörler ve TB6612 mantık beslemesi buradan alır." },
  "P01-GND": { name: "GND pini", short: "GND pini", group: "ESP32 ve kablo", role: "Eksi (toprak). Siyah prob buraya değer." },
  "P01-LED": { name: "Kart LED'i (GPIO2)", short: "Kart LED'i", group: "ESP32 ve kablo", role: "Blink programı bu LED'i yarım saniye yakar, yarım saniye söndürür." },
  "USB": { name: "USB kablosu (veri kablosu)", short: "USB kablosu", group: "ESP32 ve kablo", role: "Bilgisayarı karta bağlar. Kartı besler ve programı yükler. Sadece şarj kablosu veri taşımaz." },
  "P28": { name: "Kablo eki (Adım 4.6)", short: "Kablo eki", group: "ESP32 ve kablo", role: "Süreklilik testi için örnek. İki uç arasında bağlantı varsa multimetre bip verir." },
  "P29": { name: "Daralan makaron", short: "Makaron", group: "ESP32 ve kablo", role: "Lehimli eki yalıtır." },
  "KOPUK": { name: "İletken olmayan altlık", short: "Altlık (karton / köpük)", group: "Çalışma yeri", role: "Kartı sabit tutar ve pinleri masadan ayırır. Siyah köpük iletken olabilir. Siyah köpük yerine karton kullan." },
  "MAT": { name: "Yanmaz silikon altlık", short: "Silikon altlık", group: "Çalışma yeri", role: "Çalışma yüzeyi (Adım 3.1)." },
};
export const GROUPS = ["Multimetre", "ESP32 ve kablo", "Çalışma yeri"];

// Kadran açıları (derece) ve modlar.
const DIAL = { OFF: 55, DCV: 20, ACV: -15, OHM: -50, BIP: -85 };
export const MODES = [
  { id: "v5", label: "5V pini", dial: "DCV", value: "4,92", unit: "V ⎓", red: "5V+", black: "GND-", text: "Kırmızı prob 5V pinine, siyah prob GND'ye değer. Beklenen: 4,3–5,2 V (DOĞRULANMADI)." },
  { id: "v33", label: "3V3 pini", dial: "DCV", value: "3,30", unit: "V ⎓", red: "3V3-", black: "GND+", text: "Kırmızı prob 3V3 pinine, siyah prob GND'ye değer. Beklenen: 3,2–3,4 V." },
  { id: "rev", label: "Ters prob", dial: "DCV", value: "-3,30", unit: "V ⎓", red: "GND+", black: "3V3-", text: "Problar ters: ekranda eksi işareti görünür. Multimetre bozulmaz." },
  { id: "bip", label: "Süreklilik", dial: "BIP", value: "0,3", unit: "Ω  •))", red: "SPL_A", black: "SPL_B", text: "Problar kablo ekinin iki ucuna değer. Bağlantı varsa bip sesi gelir. Gücü olmayan devrede ölç." },
  { id: "off", label: "Kapalı", dial: "OFF", value: "", unit: "", red: "REST_R", black: "REST_B", text: "Ölçüm bitti. Kadranı OFF konumuna çevir." },
];

export function buildMultimeter(api) {
  const { add } = api;
  const dark = api.theme === "dark";

  // ---------- Çalışma yeri ----------
  add("MAT", box(-200, -150, 0, 400, 300, 2, mat(dark ? 0x2b3540 : 0x3d5363, { rough: 0.9 }), 6), { shadow: false });

  // ---------- Multimetre ----------
  // Gövde: sarı kauçuk kılıf + koyu ön panel. Ekran -x ucunda, soketler +x ucunda.
  const MX = -150, MY = -40, MW = 150, MD = 80, MH = 32; // x: uzunluk, y: genişlik
  const top = 2 + MH;
  const body = group(
    box(MX, MY, 2, MW, MD, MH, mat(0xf0b419, { rough: 0.7 }), 8),
    box(MX + 6, MY + 6, top - 0.6, MW - 12, MD - 12, 1.2, mat(0x2b2e33, { rough: 0.5 }), 3),
    ...[[MX + 10, MY + 10], [MX + 10, MY + MD - 10], [MX + MW - 10, MY + 10], [MX + MW - 10, MY + MD - 10]].map(([x, y]) => cylZ(x, y, top + 0.6, 1.4, 0.3, M.steel, 14)),
  );
  // Düğmeler (HOLD, ışık).
  for (const y of [-22, 0, 22]) body.add(boxC(MX + 50, y, top + 0.6, 7, 12, 2, mat(0x4a4f57, { rough: 0.5 }), 1.5));
  add("A06", body);

  // Ekran: kanvas dokusu, moda göre yeniden çizilir.
  const lcdCv = document.createElement("canvas");
  lcdCv.width = 520; lcdCv.height = 300;
  const lcdTex = new THREE.CanvasTexture(lcdCv);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  const lcdMat = new THREE.MeshStandardMaterial({ map: lcdTex, roughness: 0.25 });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(52, 30), lcdMat);
  lcd.position.set(MX + 27, 0, top + 1.0);
  lcd.rotation.z = Math.PI / 2;
  add("A06-ekran", group(box(MX + 12, MY + 10, top + 0.4, 30, 60, 0.5, mat(0x15171a, { rough: 0.3 }), 1), lcd));
  function drawLcd(value, unit, bip) {
    const g = lcdCv.getContext("2d");
    g.fillStyle = value ? "#b9c7a5" : "#8d987e";
    g.fillRect(0, 0, 520, 300);
    g.fillStyle = "#1b2118";
    g.textAlign = "right";
    g.textBaseline = "middle";
    g.font = "700 150px ui-monospace,Menlo,Consolas,monospace";
    if (value) g.fillText(value, 470, 130);
    g.font = "600 48px ui-monospace,Menlo,Consolas,monospace";
    if (unit) g.fillText(unit, 470, 245);
    if (bip) { g.textAlign = "left"; g.fillText("BİP", 40, 245); }
    lcdTex.needsUpdate = true;
  }

  // Kadran ölçeği (panele basılı yazılar) ve döner düğme.
  const DX = MX + 85, DY = 0, DR = 20;
  const scaleCv = document.createElement("canvas");
  scaleCv.width = scaleCv.height = 512;
  {
    const g = scaleCv.getContext("2d");
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = "#c9ccd1"; g.fillStyle = "#e6e7ea"; g.lineWidth = 4;
    g.beginPath(); g.arc(256, 256, 170, 0, Math.PI * 2); g.stroke();
    g.font = "700 38px ui-monospace,Menlo,Consolas,monospace";
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const [k, t] of [["OFF", "OFF"], ["DCV", "V⎓"], ["ACV", "V~"], ["OHM", "Ω"], ["BIP", "•))"]]) {
      const [dx, dy] = dialDir(DIAL[k]);
      // Ölçek levhası 90° döndürülür: kanvas sağı = model +y, kanvas aşağısı = model +x.
      const tx = 256 + dy * 215, ty = 256 + dx * 215;
      g.fillText(t, tx, ty);
      g.beginPath(); g.moveTo(256 + dy * 170, 256 + dx * 170); g.lineTo(256 + dy * 190, 256 + dx * 190); g.stroke();
    }
  }
  const scaleTex = new THREE.CanvasTexture(scaleCv);
  scaleTex.colorSpace = THREE.SRGBColorSpace;
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(62, 62), new THREE.MeshStandardMaterial({ map: scaleTex, transparent: true, roughness: 0.6, depthWrite: false }));
  scale.position.set(DX, DY, top + 0.65);
  scale.rotation.z = Math.PI / 2;
  body.add(scale);

  const knob = new THREE.Group();
  knob.position.set(DX, DY, top + 0.6);
  knob.add(cylZ(0, 0, 0, DR, 5, mat(0x3a3e45, { rough: 0.5 }), 48));
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    knob.add(boxC(Math.cos(a) * DR, Math.sin(a) * DR, 0.3, 0.9, 0.9, 4.4, mat(0x30343a, { rough: 0.6 })));
  }
  knob.add(boxC(0, 0, 5, 30, 7, 5, mat(0x30343a, { rough: 0.45 }), 2.5));
  knob.add(boxC(-11.5, 0, 9.9, 7, 2, 0.4, M.white));
  add("A06-kadran", knob, { ex: [0, 0, 40] });
  let dialAngle = DIAL.OFF, dialGoal = DIAL.OFF;
  // Kadran açısı θ (derece) = düğmenin z ekseni etrafındaki dönüşü. Gösterge yönü: (-cos θ, -sin θ).
  function dialDir(deg) {
    const a = (deg * Math.PI) / 180;
    return [-Math.cos(a), -Math.sin(a)];
  }

  // Soketler.
  const JX = MX + MW - 16;
  const jacks = { "10A": [JX, -24], COM: [JX, 0], VO: [JX, 24] };
  const jk = group();
  for (const [name, [x, y]] of Object.entries(jacks)) {
    jk.add(cylZ(x, y, top - 1, 5.5, 1.8, mat(name === "VO" ? 0xb3261e : 0x26292e, { rough: 0.5 }), 28));
    jk.add(cylZ(x, y, top - 1, 2.6, 1.85, mat(0x0b0b0c, { rough: 0.8 }), 20));
    jk.add(label(name === "VO" ? "VΩ" : name, [x - 9, y, top + 0.66], 12, 5, { color: "#e6e7ea", size: 0.75, rotZ: 90 }));
  }
  add("A06-soket", jk);

  // ---------- ESP32 köpük üstünde ----------
  const FX = 30, FY = -52, FW = 60, FD = 104, FZ = 2 + 9;
  add("KOPUK", box(FX, FY, 2, FW, FD, 9, mat(0xe8d2d6, { rough: 0.95 }), 2));
  // Kart: uzun kenar y yönünde. Ön sıra pinler x = FX + 46 (izleyiciye yakın).
  const PZ = FZ + 2.5, PT = PZ + 1.6;
  const BX = FX + 16, BY = -26, BW = 28, BD = 52;
  const rowNear = BX + BW - 1.7, rowFar = BX + 1.7;
  const pinY = (n) => BY + 3 + (n - 1) * 2.54; // 1 = USB tarafı değil, anten ucu tarafı
  const esp = group(
    box(BX, BY, PZ, BW, BD, 1.6, M.pcbBlack, 0.6),
    box(BX + 5, BY + 32, PT, 18, 19, 0.8, M.pcbBlue),
    box(BX + 5.5, BY + 33, PT + 0.8, 17, 13.5, 2.4, M.metal, 0.4),
    label("ESP32", [BX + 14, BY + 39.7, PT + 3.22], 12, 6, { color: "#5b6068", size: 0.5 }),
    ...Array.from({ length: 6 }, (_, i) => box(BX + 6 + i * 2.6, BY + 47.5 + (i % 2) * 1.4, PT + 0.8, 2.2, 0.6, 0.05, M.gold)),
    box(BX + 10, BY - 1.5, PT, 8, 6, 2.8, M.metal, 0.3),
    box(BX + 11, BY - 1.6, PT + 0.6, 6, 0.2, 1.6, M.chip),
    ...[[BX + 4.5, BY + 7], [BX + BW - 4.5, BY + 7]].flatMap(([x, y]) => [boxC(x, y, PT, 3.2, 4.4, 1.6, M.steel, 0.3), cylZ(x, y, PT + 1.6, 0.9, 0.6, M.black, 12)]),
    box(BX + 10, BY + 12, PT, 8, 5, 1, M.chip),
    boxC(BX + 20, BY + 18, PT, 1, 1.6, 0.7, mat(0xff3b30, { rough: 0.3, emissive: 0x7a0000 })),
    label("EN", [BX + 4.5, BY + 11, PT + 0.01], 4, 2, { color: "#e8e8e8", size: 0.8 }),
    label("BOOT", [BX + BW - 4.5, BY + 11, PT + 0.01], 6, 2, { color: "#e8e8e8", size: 0.8 }),
  );
  for (const x of [rowNear, rowFar]) for (let n = 1; n <= 19; n++) {
    esp.add(cylZ(x, pinY(n), PT, 0.8, 0.35, M.solder, 10));
    esp.add(boxC(x, pinY(n), FZ - 3, 0.64, 0.64, PZ - FZ + 3, M.gold));
  }
  add("P01", esp, { ex: [0, 0, 30] });
  // Ölçülen pinler ayrı parça (vurgulanır). Ön sıra: 1 = 3V3, 14 = GND, 19 = 5V (DevKitC düzeni; kart yazısını oku).
  const PINS = { "3V3": [rowNear, pinY(1)], GND: [rowNear, pinY(14)], "5V": [rowNear, pinY(19)] };
  for (const [k, [x, y]] of Object.entries(PINS)) {
    add(`P01-${k}`, group(cylZ(x, y, PT, 1.05, 0.5, mat(0xe8eaed, { rough: 0.15, metal: 1 }), 14), label(k, [x - 3.6, y, PT + 0.02], 5, 2.2, { color: "#ffffff", size: 0.9, rotZ: 90 })), { ex: [0, 0, 30] });
  }
  const led = boxC(BX + 20, BY + 22, PT, 1, 1.6, 0.7, mat(0x2a6bff, { rough: 0.3 }));
  add("P01-LED", led, { ex: [0, 0, 30] });

  // USB kablosu: micro USB fişi, kablo bilgisayara (sahne dışına) gider.
  // Kablo fizik kablosudur (Rope): fişten çıkar, köpüğün kenarından masaya iner. Uç sahne dışına (bilgisayara) gider.
  const usbRope = new Rope({ a: [BX + 14, BY - 13, PT + 1.3], aDir: [0, -1, 0], b: [BX - 60, BY - 140, 3.8], bDir: [0.42, 0.9, 0], length: 185, radius: 1.8, material: mat(0x2a2c30, { rough: 0.6 }) });
  usbRope.name = "USB";
  add("USB", group(
    box(BX + 9.5, BY - 9, PT - 0.2, 9, 8, 3.6, M.black, 1),
    box(BX + 10.5, BY - 13, PT, 7, 5, 2.6, M.black, 1),
    usbRope.mesh,
  ), { ex: [0, -20, 30] });

  // Kablo eki (Adım 4.6): iki kırmızı kablo, ortada makaron, uçlar açık bakır.
  const SY = 95, SX0 = -100, SX1 = 60;
  add("P28", group(
    wire([[SX0 + 6, SY, 4], [-60, SY + 3, 4], [-30, SY, 4]], 1.2, M.red, 24),
    wire([[0, SY, 4], [30, SY - 3, 4], [SX1 - 6, SY, 4]], 1.2, M.red, 24),
    cylAlong([SX0 + 3, SY, 4], [1, 0, 0], 0.6, 6, M.copper, 10),
    cylAlong([SX1 - 3, SY, 4], [1, 0, 0], 0.6, 6, M.copper, 10),
  ), { ex: [0, 30, 10] });
  add("P29", cylAlong([-15, SY, 4], [1, 0, 0], 1.9, 34, mat(0x18191b, { rough: 0.6 }), 20), { ex: [0, 30, 20] });

  // ---------- Problar ----------
  // Prob: metal uç + gövde + parmak korumalığı. Uç noktası "tip" ve yönü "dir" ile konumlanır.
  function makeProbe(color) {
    const g = new THREE.Group();
    const c = mat(color, { rough: 0.45 });
    // Yerel eksen: +y = uçtan sapa doğru. Uç (0,0,0).
    g.add(rod([0, 0, 0], [0, 14, 0], 0.5, M.steel, 10, 0.8));
    g.add(rod([0, 14, 0], [0, 18, 0], 2.6, c, 20, 2.2));
    g.add(rod([0, 18, 0], [0, 21, 0], 5.2, c, 24, 5.2));
    g.add(rod([0, 21, 0], [0, 70, 0], 3.6, c, 24, 3.2));
    for (let i = 0; i < 8; i++) g.add(rod([0, 26 + i * 5, 0], [0, 27.4 + i * 5, 0], 3.75, mat(color, { rough: 0.7 }), 24, 3.6));
    g.add(rod([0, 70, 0], [0, 82, 0], 3.2, c, 20, 2));
    return g;
  }
  const probes = {};
  for (const [key, color, jack] of [["kirmizi", 0xc62828, "VO"], ["siyah", 0x26292e, "COM"]]) {
    const pr = makeProbe(color);
    const cableMat = mat(color, { rough: 0.55 });
    // Fiş gövdesi soketin üstüne oturur (metal pim soketin içinde kalır, görünmez).
    const plug = group(cylZ(0, 0, 6.7, 4.2, 13.3, cableMat, 24), cylZ(0, 0, 20, 2.8, 6, cableMat, 20));
    const [jx, jy] = jacks[jack];
    plug.position.set(jx, jy, top - 6);
    // Prob kablosu: soketten proba giden fizik kablosu (uzunluk sabit, yerçekimi ile sarkar, cisimlerden geçmez).
    const rope = new Rope({ a: [jx, jy, top + 20], aDir: [0, 0, 1], b: [jx + 120, jy, 20], length: 280, radius: 1.6, n: 90, material: cableMat, damping: 0.97, friction: 0.8, stiffness: 3 });
    rope.name = `prob ${key}`;
    add(`A06-${key}`, group(pr, plug, rope.mesh), { ex: [0, 0, 50] });
    probes[key] = { g: pr, rope, capA: new THREE.Vector3(), capB: new THREE.Vector3(), capC: new THREE.Vector3(), capD: new THREE.Vector3(), top: new THREE.Vector3(jx, jy, top + 20), tip: new THREE.Vector3(), dir: new THREE.Vector3(), goalTip: new THREE.Vector3(), goalDir: new THREE.Vector3(), from: new THREE.Vector3(), fromDir: new THREE.Vector3(), t: 1 };
  }
  // Kablo çarpıştırıcıları: masa, multimetre gövdesi, kadran, fişler, köpük, kart, USB fişi, kablo eki, problar.
  const cols = [
    { type: "floor", z: 2 },
    boxCol(MX, MY, 2, MW, MD, MH + 0.6),
    { type: "cylZ", c: [DX, DY], r: DR + 1, z0: top, z1: top + 11 },
    ...Object.values(jacks).map(([x, y]) => ({ type: "cylZ", c: [x, y], r: 4.4, z0: top - 6, z1: top + 20 })),
    boxCol(FX, FY, 2, FW, FD, 9),
    boxCol(BX, BY, PZ, BW, BD, PT + 3.4 - PZ),
    boxCol(BX + 9.5, BY - 13, PT - 0.2, 9, 12, 3.8),
    { type: "capsule", a: [SX0, SY, 4], b: [SX1, SY, 4], r: 2 },
    ...Object.values(probes).flatMap((p) => [
      { type: "capsule", a: p.capA, b: p.capB, r: 2.9, floor: 2 },
      { type: "capsule", a: p.capB, b: p.capD, r: 5.4, floor: 2 },
      { type: "capsule", a: p.capD, b: p.capC, r: 3.9, floor: 2 },
    ]),
  ];
  for (const p of Object.values(probes)) p.rope.colliders = cols;
  usbRope.colliders = cols.slice(0, 7);
  const ropes = [probes.kirmizi.rope, probes.siyah.rope, usbRope];
  // Prob kabloları arasında 1,2 mm pay: düğümler arasındaki doğru parçaları da birbirine girmez.
  for (const r of ropes) r.linkPad = 1.2;
  linkRopes(...ropes);

  // Hedef noktalar: prob ucu ve sapın yönü (uçtan sapa).
  // Aynı ölçümde iki prob sapı birbirinden uzağa ve multimetreye doğru bakar (kesişmez, kablo sarkarak sokete döner). Dinlenme: problar masada yatar;
  // parmak korumalığı ve arka uç masaya değer (eksen 1,8° eğik).
  const T = {
    "5V+": [[PINS["5V"][0], PINS["5V"][1], PT + 0.95], [-0.35, 0.5, 0.8]],
    "GND-": [[PINS.GND[0], PINS.GND[1], PT + 0.95], [-0.3, -0.45, 0.85]],
    "3V3-": [[PINS["3V3"][0], PINS["3V3"][1], PT + 0.95], [-0.3, -0.45, 0.85]],
    "GND+": [[PINS.GND[0], PINS.GND[1], PT + 0.95], [-0.35, 0.5, 0.8]],
    SPL_A: [[SX0 + 1, SY, 5], [0.55, -0.6, 0.8]],
    SPL_B: [[SX1 - 1, SY, 5], [-0.2, -0.75, 0.8]],
    REST_R: [[95, 66, 7.82], [-1, -0.05, -0.032]],
    REST_B: [[100, 84, 7.82], [-1, -0.05, -0.032]],
  };
  const setGoal = (p, key, instant) => {
    const [tip, dir] = T[key];
    p.from.copy(p.tip);
    p.fromDir.copy(p.dir);
    p.goalTip.set(...tip);
    p.goalDir.set(...dir).normalize();
    p.t = 0;
    if (instant) { p.tip.copy(p.goalTip); p.dir.copy(p.goalDir); p.t = 1; }
  };
  const up = new THREE.Vector3(0, 1, 0);
  function placeProbe(p) {
    p.g.position.copy(p.tip);
    p.g.quaternion.setFromUnitVectors(up, p.dir);
    // Çarpıştırıcı kapsüller: uç, parmak korumalığı, sap (kablo probun içinden geçmez).
    p.capA.copy(p.tip).addScaledVector(p.dir, 6);
    p.capB.copy(p.tip).addScaledVector(p.dir, 16.5);
    p.capD.copy(p.tip).addScaledVector(p.dir, 22.5);
    p.capC.copy(p.tip).addScaledVector(p.dir, 84);
    // Kablo sap ucundan prob ekseni yönünde çıkar.
    const end = p.tip.clone().addScaledVector(p.dir, 82);
    p.rope.setEnds(p.top, end, [0, 0, 1], p.dir);
  }
  // Kabloları benzet. Problar hareket ederken her karede, durunca bir süre daha; sonra kablolar uyur.
  let ropeAwake = 2, sinceMove = 0;
  function stepRopes(dt) {
    const h = 1 / 120;
    const n = Math.min(8, Math.ceil(dt / h));
    for (let i = 0; i < n; i++) for (const r of ropes) r.step(h, 10);
  }
  function settleRopes(seconds = 3) {
    for (let t = 0; t < seconds; t += 1 / 120) for (const r of ropes) r.step(1 / 120, 16);
    for (let k = 0; k < 300; k++) for (const r of ropes) r.relax(1);
    for (const r of ropes) r.update();
  }

  // ---------- Mod ----------
  let mode = 0;
  const state = { modeT: 0 };
  function setMode(i, instant = false) {
    mode = (i + MODES.length) % MODES.length;
    const m = MODES[mode];
    setGoal(probes.kirmizi, m.red, instant);
    setGoal(probes.siyah, m.black, instant);
    dialGoal = DIAL[m.dial];
    if (instant) dialAngle = dialGoal;
    drawLcd("", "", false);
    state.pending = m;
    state.modeT = 0;
    api.onMode?.(m);
  }
  setMode(4, true);
  for (const p of Object.values(probes)) placeProbe(p);
  settleRopes(4);
  drawLcd("", "", false);

  let ledT = 0;
  return {
    MODES,
    setMode,
    ropes,
    // Denetim için: modu anında kur ve kabloları dengeye getir.
    settle(i) { setMode(i, true); for (const p of Object.values(probes)) placeProbe(p); settleRopes(4); state.pending = null; },
    get mode() { return MODES[mode]; },
    status: () => MODES[mode].text,
    tick(dt, st) {
      ledT += dt;
      const on = Math.floor(ledT / 0.5) % 2 === 0;
      led.material.emissive.setHex(on ? 0x2a6bff : 0x000000);
      led.material.emissiveIntensity = on ? 3 : 1;
      // Çalıştır: modları sırayla gez.
      if (st.run) {
        state.modeT += dt;
        if (state.modeT > 4.2) setMode(mode + 1);
      }
      // Kadran ve problar yumuşak hareket eder.
      const k = 1 - Math.exp(-dt * 5);
      dialAngle += (dialGoal - dialAngle) * k;
      knob.rotation.z = (dialAngle * Math.PI) / 180;
      let moving = Math.abs(dialGoal - dialAngle) > 0.5;
      for (const p of Object.values(probes)) {
        if (p.t < 1) {
          // Prob kalkar, güvenli yükseklikten (z 70) hedefin üstüne gelir, sonra iner. Süre: 1,6 s.
          p.t = Math.min(1, p.t + dt / 1.6);
          const e = p.t * p.t * (3 - 2 * p.t);
          p.tip.lerpVectors(p.from, p.goalTip, e);
          const hump = Math.sin(Math.PI * Math.min(1, e * 1.08));
          p.tip.z += Math.max(0, 70 - Math.max(p.from.z, p.goalTip.z)) * hump;
          p.dir.copy(p.fromDir).lerp(p.goalDir, e).normalize();
          placeProbe(p);
          moving = true;
          ropeAwake = 2.5;
          sinceMove = 0;
        }
      }
      if (ropeAwake > 0) {
        // Kablolar durana kadar benzetilir (en az 2,5 s, en çok 6 s). Durunca son bir gevşetme yapılır ve kablo uyur.
        ropeAwake -= dt;
        sinceMove += dt;
        stepRopes(dt);
        const still = ropes.every((r) => r.energy() < r.n * 4e-5);
        if (ropeAwake < 1 && !still && sinceMove < 6) ropeAwake = 1;
        if (ropeAwake <= 0) for (let k = 0; k < 30; k++) for (const r of ropes) r.relax(1);
        for (const r of ropes) r.update();
      }
      // Problar yerine oturunca ekran değeri görünür.
      if (state.pending && !moving) {
        const m = state.pending;
        drawLcd(m.value, m.unit, m.id === "bip");
        state.pending = null;
      }
    },
  };
}

// Alt parçaların yapım kartı. Pin ve multimetre parçaları ayrı alınmaz.
// q.js bu alanları make.js kaydının üstüne yazar.
const ELEK = "Elektronik komponent mağazaları", PAZAR = "Büyük çevrim içi pazar yerleri", HIRD = "Hırdavat";
const PIN = (joins, connects) => ({ mode: "buy", difficulty: 1, time: "—",
  why: "Kartın bir pinidir. ESP32 kartı (P01) ile birlikte gelir; ayrı alınmaz.",
  materials: [], tools: [], steps: [], check: "", joins, connects,
  source: { names: ["ESP32 DevKit V1 (P01) üstünde"], spec: "Pin adını kartın üstündeki yazıdan oku. Pin sırasını sayma.", search: ["ESP32 DevKit V1 pinout"], where: [ELEK, PAZAR] },
  safety: "Probu tek pine değdir. İki pine birden değerse kısa devre olur." });
const PARCA = (why, joins, connects) => ({ mode: "buy", difficulty: 1, time: "—", why,
  materials: [], tools: [], steps: [], check: "", joins, connects,
  source: { names: ["Dijital multimetre (A06) ile gelir"], spec: "Ayrı alınmaz. Prob kablosu kopunca yedek prob seti alınabilir.", search: ["multimetre prob seti"], where: [ELEK, HIRD] } });
export const MAKE = {
  "P01-5V": PIN("Kırmızı prob bu pine değer. Siyah prob GND pinine değer. Ekran 4,7–5,2 V gösterir.", ["A06-kirmizi", "P01-GND"]),
  "P01-3V3": PIN("Kırmızı prob bu pine değer. Siyah prob GND pinine değer. Ekran 3,2–3,4 V gösterir.", ["A06-kirmizi", "P01-GND"]),
  "P01-GND": PIN("Siyah prob bu pine değer. Bütün voltaj ölçümleri bu pine göre yapılır.", ["A06-siyah"]),
  "P01-LED": { ...PIN("Kart üstünde GPIO2'ye bağlıdır. Ölçüm gerekmez; Blink programı yüklenince yanıp söner.", ["P01"]), safety: "" },
  "A06-kadran": PARCA("Multimetrenin parçasıdır; gövdeyle birlikte gelir.", "Gövdenin ortasındadır. Ölçümden önce çevrilir. Problar devreye değerken çevrilmez.", ["A06"]),
  "A06-ekran": PARCA("Multimetrenin parçasıdır; gövdeyle birlikte gelir.", "Gövdenin üst kısmındadır. Ayrı bağlantısı yoktur.", ["A06"]),
  "A06-soket": PARCA("Multimetrenin parçasıdır; gövdeyle birlikte gelir.", "Gövdenin alt kısmındadır. COM soketine siyah prob, VΩ soketine kırmızı prob takılır. 10A soketi bu rehberde boş kalır.", ["A06-kirmizi", "A06-siyah"]),
  "A06-kirmizi": PARCA("Multimetreyle birlikte gelir. Kopan prob yedek setle değişir.", "Fişi VΩ soketine takılır. Ucu ölçülen noktanın artı tarafına değer.", ["A06-soket", "P01-5V", "P01-3V3"]),
  "A06-siyah": PARCA("Multimetreyle birlikte gelir. Kopan prob yedek setle değişir.", "Fişi COM soketine takılır. Ucu GND pinine değer.", ["A06-soket", "P01-GND"]),
  P28: { joins: "Süreklilik testinde iki prob kablonun iki ucuna değer. Bip sesi bağlantının sağlam olduğunu gösterir.", connects: ["A06-kirmizi", "A06-siyah", "P29"] },
};
