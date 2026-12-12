// Üretildi: node site/src/build-index.mjs
export const scenes = {
  "06-guc-sistemi-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildPower, INFO, GROUPS } = await import("../visuals/3b/guc.js");
    return toParts(buildPower, { restoreWires, ...{ info: INFO, groups: GROUPS, ex: { P33: [0, -30, 0] }, allowPairs: [
  ["LEHIM-*", "P09", "lehim kulağı sarar"], ["LEHIM-*", "P11", "lehim pedi sarar"], ["LEHIM-*", "P13", "lehim pedi sarar"], ["LEHIM-*", "P14", "lehim kulağı sarar"], ["LEHIM-*", "P15", "lehim kulağı sarar"],
  ["LEHIM-*", "P16-D", "lehim kabı doldurur"], ["LEHIM-*", "P16-E", "lehim kabı doldurur"], ["LEHIM-*", "P25", "lehim pedin üstünde"], ["LEHIM-*", "P33", "lehim kulağı sarar"], ["LEHIM-*", "BARA-*", "lehim baraya akar"],
  ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"], ["LEHIM-*", "P29", "makaron lehim kabını örter"],
  ["P29", "P16-D", "makaron lehim kabını örter"], ["P29", "P16-E", "makaron lehim kabını örter"], ["P29", "P28*", "makaron kabloyu sarar"],
  ["P15", "PLAKA", "anahtar plakadaki delikten geçer"], ["P33", "PLAKA", "soket plakadaki delikten geçer"], ["P10", "P09", "hücre kontak yayına dayanır"],
  ["P28*", "BARA-*", "kablo ucu baraya lehimli"], ["P27", "P28*", "Dupont fişi kablo ucunu sarar"], ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"],
  ["P28*", "P09", "kablo ucu kulağa lehimli"], ["P28*", "P11", "kablo ucu pede lehimli"], ["P28*", "P13", "kablo ucu pede lehimli"], ["P28*", "P14", "kablo ucu kulağa lehimli"], ["P28*", "P15", "kablo ucu kulağa lehimli"], ["P28*", "P16-*", "kablo ucu lehim kabına girer"], ["P28*", "P33", "kablo ucu kulağa lehimli"], ["P28*", "P25", "kablo delikten geçer"]
] } });
  },
  "07-motorlar-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { benchFor } = await import("../visuals/3b/kontrol.js");
    const B = benchFor(7);
    return toParts(B.build, { restoreWires, ...{ info: B.INFO, groups: B.GROUPS, st0: 7, make: { "P23-11": { joins: "Bacakları GPIO32 hattı ile GND barası arasına, 33 kΩ direncin yanına lehimlenir. Yönü yoktur.", connects: ["P25"] } }, under: [0, 0, 0], exMul: { P04: 2, P03: 1.5 }, ex: { OK: [0, 0, 12], "P04-2": [0, 0, 40] }, stages: { BANT: 0, P04: 0, P28: 2, P23: 2, P03: 3, OK: 4 }, allowPairs: [
  ["LEHIM-*", "P01", "lehim pini sarar"], ["LEHIM-*", "P02", "lehim pini sarar"], ["LEHIM-*", "P03", "lehim motor ucunu sarar"], ["LEHIM-*", "P06", "lehim pini sarar"], ["LEHIM-*", "P07", "lehim pini sarar"], ["LEHIM-*", "P08", "lehim switch ucunu sarar"],
  ["LEHIM-*", "P22*", "lehim direnç bacağını sarar"], ["LEHIM-*", "P23*", "lehim kondansatör bacağını sarar"], ["LEHIM-*", "P24", "lehim bacağı sarar"], ["LEHIM-*", "P25", "lehim pedin üstünde, pin delikten geçer"],
  ["LEHIM-*", "P26", "lehim soket pinini sarar"], ["LEHIM-*", "P27", "lehim header pinini sarar"], ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"],
  ["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler karttaki deliklerden geçer"], ["P26", "P25", "soket pinleri delikten geçer"], ["P27", "P25", "header pinleri delikten geçer"],
  ["P24", "P25", "bacaklar delikten geçer"], ["P30", "P25", "vida kart deliğinden geçer"], ["P04", "P03", "mil tekerleğe girer"], ["P23*", "P03", "kondansatör bacağı motor ucuna lehimli"],
  ["BANT", "P03", "bant motoru sarar"], ["BANT", "STAND", "bant standı sarar"], ["P03", "STAND", "motor standa bastırılır"], ["OK", "STAND", "kâğıt ok standa yapışık"],
  ["GUC", "P28*", "kablo güç kartına girer"], ["P22*", "P25", "direnç bacakları delikten geçer"], ["P23*", "P25", "kondansatör bacakları delikten geçer"], ["P06", "TUTUCU", "sensör tutucu kesiğine oturur"], ["P07", "STUT", "sensör bloğa bantlı"], ["P08", "BTUT", "switch bloğa bantlı"],
  ["P28*", "P26", "kablo ucu soket pinine lehimli"], ["P28*", "P02", "kablo ucu pine lehimli"], ["P28*", "P27", "Dupont fişi kablo ucunu sarar"], ["P28*", "P24", "kablo ucu bacağa lehimli"], ["P28*", "P03", "kablo ucu motor ucuna lehimli"],
  ["P28*", "P23*", "kablo ucu bacağa lehimli"], ["P28*", "P25", "kablo delikten geçer"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P06", "kablo ucu pine lehimli"], ["P28*", "P07", "kablo ucu pine lehimli"], ["P28*", "P08", "kablo ucu switch ucuna lehimli"],
  ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"]
] } });
  },
  "08-enkoder-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { benchFor } = await import("../visuals/3b/kontrol.js");
    const B = benchFor(8);
    return toParts(B.build, { restoreWires, ...{ info: B.INFO, groups: B.GROUPS, st0: 7, make: { "P23-11": { joins: "Bacakları GPIO32 hattı ile GND barası arasına, 33 kΩ direncin yanına lehimlenir. Yönü yoktur.", connects: ["P25"] } }, under: [0, 0, 0], exMul: { P04: 2, P03: 1.5 }, ex: { OK: [0, 0, 12], "P04-2": [0, 0, 40] }, stages: { BANT: 0, P04: 0, P28: 2, P23: 2, P03: 3, OK: 4 }, allowPairs: [
  ["LEHIM-*", "P01", "lehim pini sarar"], ["LEHIM-*", "P02", "lehim pini sarar"], ["LEHIM-*", "P03", "lehim motor ucunu sarar"], ["LEHIM-*", "P06", "lehim pini sarar"], ["LEHIM-*", "P07", "lehim pini sarar"], ["LEHIM-*", "P08", "lehim switch ucunu sarar"],
  ["LEHIM-*", "P22*", "lehim direnç bacağını sarar"], ["LEHIM-*", "P23*", "lehim kondansatör bacağını sarar"], ["LEHIM-*", "P24", "lehim bacağı sarar"], ["LEHIM-*", "P25", "lehim pedin üstünde, pin delikten geçer"],
  ["LEHIM-*", "P26", "lehim soket pinini sarar"], ["LEHIM-*", "P27", "lehim header pinini sarar"], ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"],
  ["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler karttaki deliklerden geçer"], ["P26", "P25", "soket pinleri delikten geçer"], ["P27", "P25", "header pinleri delikten geçer"],
  ["P24", "P25", "bacaklar delikten geçer"], ["P30", "P25", "vida kart deliğinden geçer"], ["P04", "P03", "mil tekerleğe girer"], ["P23*", "P03", "kondansatör bacağı motor ucuna lehimli"],
  ["BANT", "P03", "bant motoru sarar"], ["BANT", "STAND", "bant standı sarar"], ["P03", "STAND", "motor standa bastırılır"], ["OK", "STAND", "kâğıt ok standa yapışık"],
  ["GUC", "P28*", "kablo güç kartına girer"], ["P22*", "P25", "direnç bacakları delikten geçer"], ["P23*", "P25", "kondansatör bacakları delikten geçer"], ["P06", "TUTUCU", "sensör tutucu kesiğine oturur"], ["P07", "STUT", "sensör bloğa bantlı"], ["P08", "BTUT", "switch bloğa bantlı"],
  ["P28*", "P26", "kablo ucu soket pinine lehimli"], ["P28*", "P02", "kablo ucu pine lehimli"], ["P28*", "P27", "Dupont fişi kablo ucunu sarar"], ["P28*", "P24", "kablo ucu bacağa lehimli"], ["P28*", "P03", "kablo ucu motor ucuna lehimli"],
  ["P28*", "P23*", "kablo ucu bacağa lehimli"], ["P28*", "P25", "kablo delikten geçer"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P06", "kablo ucu pine lehimli"], ["P28*", "P07", "kablo ucu pine lehimli"], ["P28*", "P08", "kablo ucu switch ucuna lehimli"],
  ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"]
] } });
  },
  "09-mesafe-sensorleri-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { benchFor } = await import("../visuals/3b/kontrol.js");
    const B = benchFor(9);
    return toParts(B.build, { restoreWires, ...{ info: B.INFO, groups: B.GROUPS, st0: 7, make: { "P23-11": { joins: "Bacakları GPIO32 hattı ile GND barası arasına, 33 kΩ direncin yanına lehimlenir. Yönü yoktur.", connects: ["P25"] } }, under: [0, 0, 0], exMul: { P04: 2, P03: 1.5 }, ex: { OK: [0, 0, 12], "P04-2": [0, 0, 40] }, stages: { BANT: 0, P04: 0, P28: 2, P23: 2, P03: 3, OK: 4 }, allowPairs: [
  ["LEHIM-*", "P01", "lehim pini sarar"], ["LEHIM-*", "P02", "lehim pini sarar"], ["LEHIM-*", "P03", "lehim motor ucunu sarar"], ["LEHIM-*", "P06", "lehim pini sarar"], ["LEHIM-*", "P07", "lehim pini sarar"], ["LEHIM-*", "P08", "lehim switch ucunu sarar"],
  ["LEHIM-*", "P22*", "lehim direnç bacağını sarar"], ["LEHIM-*", "P23*", "lehim kondansatör bacağını sarar"], ["LEHIM-*", "P24", "lehim bacağı sarar"], ["LEHIM-*", "P25", "lehim pedin üstünde, pin delikten geçer"],
  ["LEHIM-*", "P26", "lehim soket pinini sarar"], ["LEHIM-*", "P27", "lehim header pinini sarar"], ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"],
  ["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler karttaki deliklerden geçer"], ["P26", "P25", "soket pinleri delikten geçer"], ["P27", "P25", "header pinleri delikten geçer"],
  ["P24", "P25", "bacaklar delikten geçer"], ["P30", "P25", "vida kart deliğinden geçer"], ["P04", "P03", "mil tekerleğe girer"], ["P23*", "P03", "kondansatör bacağı motor ucuna lehimli"],
  ["BANT", "P03", "bant motoru sarar"], ["BANT", "STAND", "bant standı sarar"], ["P03", "STAND", "motor standa bastırılır"], ["OK", "STAND", "kâğıt ok standa yapışık"],
  ["GUC", "P28*", "kablo güç kartına girer"], ["P22*", "P25", "direnç bacakları delikten geçer"], ["P23*", "P25", "kondansatör bacakları delikten geçer"], ["P06", "TUTUCU", "sensör tutucu kesiğine oturur"], ["P07", "STUT", "sensör bloğa bantlı"], ["P08", "BTUT", "switch bloğa bantlı"],
  ["P28*", "P26", "kablo ucu soket pinine lehimli"], ["P28*", "P02", "kablo ucu pine lehimli"], ["P28*", "P27", "Dupont fişi kablo ucunu sarar"], ["P28*", "P24", "kablo ucu bacağa lehimli"], ["P28*", "P03", "kablo ucu motor ucuna lehimli"],
  ["P28*", "P23*", "kablo ucu bacağa lehimli"], ["P28*", "P25", "kablo delikten geçer"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P06", "kablo ucu pine lehimli"], ["P28*", "P07", "kablo ucu pine lehimli"], ["P28*", "P08", "kablo ucu switch ucuna lehimli"],
  ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"]
] } });
  },
  "10-ucurum-ve-tampon-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { benchFor } = await import("../visuals/3b/kontrol.js");
    const B = benchFor(10);
    return toParts(B.build, { restoreWires, ...{ info: B.INFO, groups: B.GROUPS, st0: 7, make: { "P23-11": { joins: "Bacakları GPIO32 hattı ile GND barası arasına, 33 kΩ direncin yanına lehimlenir. Yönü yoktur.", connects: ["P25"] } }, under: [0, 0, 0], exMul: { P04: 2, P03: 1.5 }, ex: { OK: [0, 0, 12], "P04-2": [0, 0, 40] }, stages: { BANT: 0, P04: 0, P28: 2, P23: 2, P03: 3, OK: 4 }, allowPairs: [
  ["LEHIM-*", "P01", "lehim pini sarar"], ["LEHIM-*", "P02", "lehim pini sarar"], ["LEHIM-*", "P03", "lehim motor ucunu sarar"], ["LEHIM-*", "P06", "lehim pini sarar"], ["LEHIM-*", "P07", "lehim pini sarar"], ["LEHIM-*", "P08", "lehim switch ucunu sarar"],
  ["LEHIM-*", "P22*", "lehim direnç bacağını sarar"], ["LEHIM-*", "P23*", "lehim kondansatör bacağını sarar"], ["LEHIM-*", "P24", "lehim bacağı sarar"], ["LEHIM-*", "P25", "lehim pedin üstünde, pin delikten geçer"],
  ["LEHIM-*", "P26", "lehim soket pinini sarar"], ["LEHIM-*", "P27", "lehim header pinini sarar"], ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"],
  ["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler karttaki deliklerden geçer"], ["P26", "P25", "soket pinleri delikten geçer"], ["P27", "P25", "header pinleri delikten geçer"],
  ["P24", "P25", "bacaklar delikten geçer"], ["P30", "P25", "vida kart deliğinden geçer"], ["P04", "P03", "mil tekerleğe girer"], ["P23*", "P03", "kondansatör bacağı motor ucuna lehimli"],
  ["BANT", "P03", "bant motoru sarar"], ["BANT", "STAND", "bant standı sarar"], ["P03", "STAND", "motor standa bastırılır"], ["OK", "STAND", "kâğıt ok standa yapışık"],
  ["GUC", "P28*", "kablo güç kartına girer"], ["P22*", "P25", "direnç bacakları delikten geçer"], ["P23*", "P25", "kondansatör bacakları delikten geçer"], ["P06", "TUTUCU", "sensör tutucu kesiğine oturur"], ["P07", "STUT", "sensör bloğa bantlı"], ["P08", "BTUT", "switch bloğa bantlı"],
  ["P28*", "P26", "kablo ucu soket pinine lehimli"], ["P28*", "P02", "kablo ucu pine lehimli"], ["P28*", "P27", "Dupont fişi kablo ucunu sarar"], ["P28*", "P24", "kablo ucu bacağa lehimli"], ["P28*", "P03", "kablo ucu motor ucuna lehimli"],
  ["P28*", "P23*", "kablo ucu bacağa lehimli"], ["P28*", "P25", "kablo delikten geçer"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P06", "kablo ucu pine lehimli"], ["P28*", "P07", "kablo ucu pine lehimli"], ["P28*", "P08", "kablo ucu switch ucuna lehimli"],
  ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"]
] } });
  },
  "11-pil-olcumu-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { benchFor } = await import("../visuals/3b/kontrol.js");
    const B = benchFor(11);
    return toParts(B.build, { restoreWires, ...{ info: B.INFO, groups: B.GROUPS, st0: 7, make: { "P23-11": { joins: "Bacakları GPIO32 hattı ile GND barası arasına, 33 kΩ direncin yanına lehimlenir. Yönü yoktur.", connects: ["P25"] } }, under: [0, 0, 0], exMul: { P04: 2, P03: 1.5 }, ex: { OK: [0, 0, 12], "P04-2": [0, 0, 40] }, stages: { BANT: 0, P04: 0, P28: 2, P23: 2, P03: 3, OK: 4 }, allowPairs: [
  ["LEHIM-*", "P01", "lehim pini sarar"], ["LEHIM-*", "P02", "lehim pini sarar"], ["LEHIM-*", "P03", "lehim motor ucunu sarar"], ["LEHIM-*", "P06", "lehim pini sarar"], ["LEHIM-*", "P07", "lehim pini sarar"], ["LEHIM-*", "P08", "lehim switch ucunu sarar"],
  ["LEHIM-*", "P22*", "lehim direnç bacağını sarar"], ["LEHIM-*", "P23*", "lehim kondansatör bacağını sarar"], ["LEHIM-*", "P24", "lehim bacağı sarar"], ["LEHIM-*", "P25", "lehim pedin üstünde, pin delikten geçer"],
  ["LEHIM-*", "P26", "lehim soket pinini sarar"], ["LEHIM-*", "P27", "lehim header pinini sarar"], ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"],
  ["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler karttaki deliklerden geçer"], ["P26", "P25", "soket pinleri delikten geçer"], ["P27", "P25", "header pinleri delikten geçer"],
  ["P24", "P25", "bacaklar delikten geçer"], ["P30", "P25", "vida kart deliğinden geçer"], ["P04", "P03", "mil tekerleğe girer"], ["P23*", "P03", "kondansatör bacağı motor ucuna lehimli"],
  ["BANT", "P03", "bant motoru sarar"], ["BANT", "STAND", "bant standı sarar"], ["P03", "STAND", "motor standa bastırılır"], ["OK", "STAND", "kâğıt ok standa yapışık"],
  ["GUC", "P28*", "kablo güç kartına girer"], ["P22*", "P25", "direnç bacakları delikten geçer"], ["P23*", "P25", "kondansatör bacakları delikten geçer"], ["P06", "TUTUCU", "sensör tutucu kesiğine oturur"], ["P07", "STUT", "sensör bloğa bantlı"], ["P08", "BTUT", "switch bloğa bantlı"],
  ["P28*", "P26", "kablo ucu soket pinine lehimli"], ["P28*", "P02", "kablo ucu pine lehimli"], ["P28*", "P27", "Dupont fişi kablo ucunu sarar"], ["P28*", "P24", "kablo ucu bacağa lehimli"], ["P28*", "P03", "kablo ucu motor ucuna lehimli"],
  ["P28*", "P23*", "kablo ucu bacağa lehimli"], ["P28*", "P25", "kablo delikten geçer"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P06", "kablo ucu pine lehimli"], ["P28*", "P07", "kablo ucu pine lehimli"], ["P28*", "P08", "kablo ucu switch ucuna lehimli"],
  ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"]
] } });
  },
  "12-fan-ve-firca-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildClean, INFO, GROUPS } = await import("../visuals/3b/temizlik.js");
    return toParts(buildClean, { restoreWires, ...{ info: INFO, groups: GROUPS, under: [0, 0, 0], ex: { P33: [0, -30, 0] }, allowPairs: [
  ["LEHIM-*", "P09", "lehim kulağı sarar"], ["LEHIM-*", "P11", "lehim pedi sarar"], ["LEHIM-*", "P13", "lehim pedi sarar"], ["LEHIM-*", "P14", "lehim kulağı sarar"], ["LEHIM-*", "P15", "lehim kulağı sarar"],
  ["LEHIM-*", "P16-D", "lehim kabı doldurur"], ["LEHIM-*", "P16-E", "lehim kabı doldurur"], ["LEHIM-*", "P25", "lehim pedin üstünde"], ["LEHIM-*", "P33", "lehim kulağı sarar"], ["LEHIM-*", "BARA-*", "lehim baraya akar"],
  ["LEHIM-*", "P28*", "kablo ucu lehimin içindedir"], ["LEHIM-*", "P29", "makaron lehim kabını örter"],
  ["P29", "P16-D", "makaron lehim kabını örter"], ["P29", "P16-E", "makaron lehim kabını örter"], ["P29", "P28*", "makaron kabloyu sarar"],
  ["P15", "PLAKA", "anahtar plakadaki delikten geçer"], ["P33", "PLAKA", "soket plakadaki delikten geçer"], ["P10", "P09", "hücre kontak yayına dayanır"],
  ["P28*", "BARA-*", "kablo ucu baraya lehimli"], ["P27", "P28*", "Dupont fişi kablo ucunu sarar"], ["P28*", "P28*", "kablolar aynı lehim noktasında birleşir"],
  ["P28*", "P09", "kablo ucu kulağa lehimli"], ["P28*", "P11", "kablo ucu pede lehimli"], ["P28*", "P13", "kablo ucu pede lehimli"], ["P28*", "P14", "kablo ucu kulağa lehimli"], ["P28*", "P15", "kablo ucu kulağa lehimli"], ["P28*", "P16-*", "kablo ucu lehim kabına girer"], ["P28*", "P33", "kablo ucu kulağa lehimli"], ["P28*", "P25", "kablo delikten geçer"]
].concat([
      ["LEHIM-*", "P20", "lehim pini sarar"], ["LEHIM-*", "P21", "lehim bacağı sarar"], ["LEHIM-*", "P22*", "lehim bacağı sarar"], ["LEHIM-*", "P17", "lehim kablo ucunu sarar"], ["LEHIM-*", "P18", "lehim motor ucunu sarar"],
      ["P20", "P25", "pinler delikten geçer"], ["P21", "P25", "bacaklar delikten geçer"], ["P22*", "P25", "bacaklar delikten geçer"],
      ["P28*", "P20", "kablo ucu pine lehimli"], ["P28*", "P21", "kablo ucu bacağa lehimli"], ["P28*", "P22*", "kablo ucu bacağa lehimli"], ["P28*", "P17", "kablo fan kablosuna lehimli"], ["P28*", "P18", "kablo motor ucuna lehimli"], ["P19", "P18", "ara parça mile geçer"], ["LEHIM-*", "LEHIM-*", "aynı delikte lehimler birleşir"], ["P28*", "KONTROL", "kablo kontrol kartına lehimli"],
      ["BANT", "P18", "bant motoru sarar"], ["BANT", "FSTAND", "bant standı sarar"], ["P18", "FSTAND", "motor standa bastırılır"], ["P19", "P18", "fırça göbeği mile geçer"]]) } });
  },
  "01-robot-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildRobot } = await import("../visuals/3b/robot.js");
    const { INFO, GROUPS } = await import("../visuals/3b/parts.js");
    return toParts(buildRobot, { restoreWires, ...{ info: INFO, groups: GROUPS, layers: { A: [0, 0, 45], B: [0, 0, 140], BUMP: [95, 0, 140], C: [0, 0, 260], D: [0, 0, 395] }, allowPairs: [["P01", "P26", "ESP32 pinleri sokete girer"], ["G4", "P08", "switch kolu tampona dayanır"], ["G2", "P28", "kablo ara kattaki delikten geçer"], ["P02", "P25", "pinler kart deliğinden geçer"], ["P20", "P25", "bacaklar kart deliğinden geçer"], ["P23", "P03", "kondansatör bacakları motor pinlerine lehimli"]] } });
  },
  "05-multimetre-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildMultimeter, INFO, GROUPS, MAKE } = await import("../visuals/3b/multimetre.js");
    return toParts(buildMultimeter, { restoreWires, ...{ info: INFO, groups: GROUPS, make: MAKE, allowPairs: [["A06-soket", "A06-kirmizi", "prob fişi sokete girer"], ["A06-soket", "A06-siyah", "prob fişi sokete girer"], ["A06", "A06-soket", "soket gövdeye gömülü"], ["P28", "P29", "makaron kabloyu sarar"], ["KOPUK", "P01", "pinler altlığa batar"], ["P01", "USB", "USB fişi kart soketine girer"]] } });
  },
  "04-lehim-noktasi-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildJoint, JOINT_INFO, JOINT_GROUPS } = await import("../visuals/3b/lehim.js");
    return toParts(buildJoint, { restoreWires, ...{ info: JOINT_INFO, groups: JOINT_GROUPS, make: { P25: { joins: "Kart desteğinin (A05) üstüne konur. Header pinleri alttan deliklere takılır." }, "P25-ped": { joins: "Pertinaksın parçasıdır. Pin ped deliğinden geçer. Lehim pede ve pine birlikte akar.", connects: ["P27", "LEHIM"] } }, order: (c) => ["MAT", "A05", "P25", "P27", "P25-ped", "A01", "A02", "LEHIM"].indexOf(c), lift: 2, mode: 4, ex: { P25: [0, 0, 25], "P25-ped": [0, 0, 25], LEHIM: [0, 0, 45], A05: [0, 0, 0], P27: [0, 0, 0] }, stages: { A01: 0, A02: 0, LEHIM: 1, P25: 2 }, allowPairs: [["P27", "P25", "pin delikten geçer"], ["P27", "P25-ped", "pin pedin deliğinden geçer"], ["LEHIM", "P27", "lehim pini sarar"], ["LEHIM", "A01", "havya ucu lehime değer"], ["LEHIM", "A02", "tel ucu lehimde erir"], ["LEHIM", "P25-ped", "lehim pede akar"], ["LEHIM", "P25", "lehim kartın yüzeyinde"]] } });
  },
  "04-lehim-kalite-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildQuality, QUALITY_INFO, QUALITY_GROUPS } = await import("../visuals/3b/lehim.js");
    return toParts(buildQuality, { restoreWires, ...{ info: QUALITY_INFO, groups: QUALITY_GROUPS, make: { P25: { joins: "Kart desteğinin (A05) üstüne konur. Header pinleri alttan deliklere takılır." } }, lift: 2, ex: { P25: [0, 0, 25], "J-*": [0, 0, 45], A05: [0, 0, 0], P27: [0, 0, 0] }, allowPairs: [["J-*", "P27", "lehim pini sarar"], ["J-*", "P25", "lehim pedin üstünde"], ["P27", "P25", "pin delikten geçer"]] } });
  },
  "04-kablo-ekleme-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildSplice, SPLICE_INFO, SPLICE_GROUPS } = await import("../visuals/3b/lehim.js");
    return toParts(buildSplice, { restoreWires, ...{ info: SPLICE_INFO, groups: SPLICE_GROUPS, order: (c) => ["MAT", "A05", "P28-A", "P28-B", "YALITIM", "P29", "A01", "LEHIM", "A08"].indexOf(c), lift: 2, mode: 3, allowPairs: [["P28-A", "P29", "makaron kabloyu sarar"], ["P28-B", "P29", "makaron kabloyu sarar"], ["LEHIM", "P28-A", "kablo ucu lehimin içindedir"], ["LEHIM", "P28-B", "kablo ucu lehimin içindedir"], ["P28-A", "P28-B", "bakır uçlar üst üste biner"], ["YALITIM", "P28-A", "soyulan kılıf kablo ucunda"], ["YALITIM", "P28-B", "soyulan kılıf kablo ucunda"]] } });
  },
  "13-govde-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildGovde, INFO, GROUPS, MAKE } = await import("../visuals/3b/govde.js");
    return toParts(buildGovde, { restoreWires, ...{ info: INFO, groups: GROUPS, make: MAKE, masses: { "G1-1": 0.042, "G1-2": 0.042, "G1-3": 0.042, "G1-4": 0.042, "G2-1": 0.027, "G2-2": 0.027, "G2-3": 0.027, "G2-4": 0.027, "G3-1": 0.05, "G3-2": 0.05, "G3-3": 0.05, "G3-4": 0.05, "G3-S": 0.008, "G3-B": 0.006, "G3-K": 0.002, "G4-1": 0.022, "G4-2": 0.022, "G5": 0.045, "G5-K": 0.015, "G5-H": 0.035, "G6": 0.012, "G6-K": 0.001, "G7-S": 0.004, "G7-T": 0.003, "G8": 0.001, P30: 0.012 }, allowPairs: [["G8", "P18", "mil ara parçanın deliğine girer"], ["G3-1", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-1", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-2", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-2", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-3", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-3", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-4", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-4", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"]] } });
  },
  "14-ana-kart-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildMontaj, INFO, GROUPS, MAKE } = await import("../visuals/3b/montaj.js");
    return toParts(buildMontaj, { restoreWires, ...{ info: INFO, groups: GROUPS, make: MAKE, layers: { A: [0, 0, 45], B: [0, 0, 140], BUMP: [95, 0, 140], C: [0, 0, 260], D: [0, 0, 395] }, masses: { G1: 0.17, G2: 0.11, G3: 0.21, "G3-B": 0.008, G5: 0.045, "G5-K": 0.015, "G5-H": 0.035, G6: 0.012, "G7-S": 0.004, "G7-T": 0.003, G8: 0.001, P32: 0.004, H1: 0.02, H2: 0.006, "H2-R": 0.006, H3: 0.006, "H3-R": 0.006, H5: 0.004, H6: 0.005 }, allowPairs: [["P01", "P26", "ESP32 pinleri sokete girer"], ["P02", "P25", "pinler kart deliğinden geçer"], ["P20", "P25", "bacaklar kart deliğinden geçer"], ["P23", "P03", "kondansatör bacakları motor pinlerine lehimli"], ["G8", "P18", "mil ara parçanın deliğine girer"], ["G8", "P19", "ara parça fırça göbeğinin deliğine girer"], ["P17", "G5-H", "fan vidaları kanal dilinden geçer"], ["P08", "G7-S", "switch tutucunun yan yüzüne vidalı"], ["G3", "G3-B", "bacak pimi kabuktaki deliğe girer"], ["G6", "P03", "dişli kutusu yatağın iki dikmesi arasına sıkışır"], ["G6", "P18", "dişli kutusu fırça yatağının duvarları arasına sıkışır"], ["G7-T", "P06", "sensör kartı tutucu duvarına bantla yapışır"], ["P18", "P19", "mil göbeğin içindeki ara parçaya girer"], ["H3", "P08", "kablo ucu switch ucuna lehimli"], ["H3-R", "P08", "kablo ucu switch ucuna lehimli"]] } });
  },
  "17-orumcek-kabugu-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildKabuk, INFO, GROUPS, MAKE } = await import("../visuals/3b/kabuk.js");
    return toParts(buildKabuk, { restoreWires, ...{ info: INFO, groups: GROUPS, make: MAKE, masses: { DESTEK: 0.4, GOVDE: 0.95, P06: 0.006, "G3-1": 0.05, "G3-2": 0.05, "G3-3": 0.05, "G3-4": 0.05, "G3-S": 0.008, "G3-B": 0.006, "G3-K": 0.002, VIDA: 0.002 }, allowPairs: [["G3-1", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-1", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-1", "VIDA", "vida dikmenin kılavuz deliğine diş açar"], ["G3-2", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-2", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-2", "VIDA", "vida dikmenin kılavuz deliğine diş açar"], ["G3-3", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-3", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-3", "VIDA", "vida dikmenin kılavuz deliğine diş açar"], ["G3-4", "G3-B", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-4", "G3-K", "bacak pimi kabuktaki deliğe girer, kalça kabuğa yapışır"], ["G3-4", "VIDA", "vida dikmenin kılavuz deliğine diş açar"], ["GOVDE", "P06", "sensör kartı tutucu duvarına bantla yapışır"]]} });
  },
  "17-servo-3b.html": async (restoreWires) => {
    const { toParts } = await import("../visuals/3b/q.js");
    const { buildServo, INFO, GROUPS, MAKE } = await import("../visuals/3b/servo.js");
    return toParts(buildServo, { restoreWires, ...{ info: INFO, groups: GROUPS, make: MAKE, masses: { MAT: 0.3, KART: 0.06, "J-I2C": 0.001, PCA: 0.01, "SG90-1": 0.009, "SG90-2": 0.009, BUCK5: 0.012, ADAPTOR: 0.02, DUPONT: 0.004, "S05-06": 0.003, "S07-08": 0.003 }, allowPairs: [["J-I2C", "KART", "pinler kart deliğinden geçer"], ["DUPONT", "J-I2C", "dişi uç pine geçer"], ["DUPONT", "PCA", "dişi uç giriş pinine geçer"], ["SG90-1", "PCA", "servo fişi kanal pinlerine geçer"], ["SG90-2", "PCA", "servo fişi kanal pinlerine geçer"], ["S05-06", "PCA", "kablo ucu vidalı sokete sıkılır"], ["S05-06", "BUCK5", "kablo ucu vidalı sokete sıkılır"], ["S07-08", "BUCK5", "kablo ucu vidalı sokete sıkılır"], ["S07-08", "ADAPTOR", "soket teli"]] } });
  }
};
