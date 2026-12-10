// 3B figür sayfalarını üretir. Çalıştır: node visuals/src/build-3b.mjs
// 1. visuals/3b/parts.js (parts.mjs kopyası, tarayıcı için) yazar.
// 2. Sayfaları exploded-3d-q standardıyla üretir: visuals/src/build-q.mjs (2026-12-10'dan beri).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL } from "./parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const VIS = join(HERE, "..");

// 1. Parça bilgisi (tek kaynak parts.mjs).
const info = Object.fromEntries(ALL.map((p) => [p.code, { name: p.name, short: p.short, qty: p.qty, group: p.group, role: p.role }]));
writeFileSync(join(VIS, "3b", "parts.js"), `// Üretildi: node visuals/src/build-3b.mjs. Elle düzenleme. Kaynak: visuals/src/parts.mjs.\nexport const INFO = ${JSON.stringify(info, null, 1)};\nexport const GROUPS = ${JSON.stringify([...new Set(ALL.map((p) => p.group))])};\n`);

// 2. Sayfalar: exploded-3d-q standardı.
await import("./build-q.mjs");
