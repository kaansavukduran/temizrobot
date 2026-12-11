// page.html → page.h. Sayfayı değiştirdikten sonra çalıştır: node firmware/robot/lib/webui/build-page.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "page.html"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).join("\n");
if (html.includes(')HTML"')) throw new Error("page.html içinde )HTML\" geçemez");
const out = `// ÜRETİLDİ: page.html dosyasından build-page.mjs ile. Elle düzenleme.\n#pragma once\n#include <pgmspace.h>\nstatic const char WEBUI_PAGE[] PROGMEM = R"HTML(${html})HTML";\n`;
writeFileSync(join(here, "page.h"), out);
console.log(`yazıldı: page.h (${Buffer.byteLength(html)} bayt)`);
