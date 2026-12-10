// Test programı: cleaning (AŞAMA 12)
//
// Açılışta: reset nedenini ve açılış sayısını yazar (ESP32 resetlendi mi?).
// BOOT düğmesi: sıra testi. Fan 0 → 100 → 0 %, sonra fırça 0 → 100 → 0 %, sonra ikisi birlikte. Her basamak 2 s.
// Seri ekran komutları:
//   f50  fan gücünü %50 yap      b30  fırça gücünü %30 yap      x  ikisini hemen durdur
//   m    en düşük çalışma gücünü bul: fanı %5 adımlarla yükseltir. Fan dönmeye başlayınca Enter'a bas.
// Her saniye yazar: "fan 50% | firca 30% | pil 11.84 V (en dusuk 11.62 V)".

#include <Arduino.h>
#include <esp_system.h>
#include "config.h"
#include "cleaning.h"
#include "battery.h"

RTC_NOINIT_ATTR static uint32_t boots;   // yazılım resetinden sonra korunur
static String line;
static float vMin = 99;
static int seq = -1;
static uint32_t seqT = 0;
static int minProbe = -1;

static const char* resetName(esp_reset_reason_t r) {
  switch (r) {
    case ESP_RST_POWERON: return "guc acildi";
    case ESP_RST_BROWNOUT: return "VOLTAJ DUSTU (brownout)";
    case ESP_RST_SW: return "yazilim";
    case ESP_RST_PANIC: return "hata (panic)";
    case ESP_RST_EXT: return "EN dugmesi";
    default: return "diger";
  }
}

// Sıra: her eleman { fan %, fırça % }.
static const int SEQ[][2] = { {0,0},{40,0},{70,0},{100,0},{40,0},{0,0}, {0,40},{0,70},{0,100},{0,40},{0,0}, {80,60},{100,100},{0,0} };
static const int SEQN = sizeof(SEQ) / sizeof(SEQ[0]);

static void command(String c) {
  c.trim();
  if (!c.length()) {
    if (minProbe >= 0) { Serial.printf("Fan %d%%'de dondu. config.h: FAN_MIN_PCT %d\n", minProbe, minProbe + 5); minProbe = -1; cleaningStop(); }
    return;
  }
  if (c[0] == 'x') { cleaningStop(); seq = -1; minProbe = -1; Serial.println("DUR"); return; }
  if (c[0] == 'm') { minProbe = 0; Serial.println("Fan %5 adimlarla yukseliyor. Donmeye baslayinca Enter'a bas."); return; }
  int v = c.substring(1).toInt();
  if (c[0] == 'f') { fanSet(v); Serial.printf("fan hedef %d%%\n", v); }
  if (c[0] == 'b') { brushSet(v); Serial.printf("firca hedef %d%%\n", v); }
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  cleaningBegin();
  batteryBegin();
  delay(300);
  esp_reset_reason_t r = esp_reset_reason();
  if (r == ESP_RST_POWERON) boots = 0;
  boots++;
  Serial.println("\n== cleaning testi (ASAMA 12) ==");
  Serial.printf("Acilis #%u, neden: %s\n", boots, resetName(r));
  if (r == ESP_RST_BROWNOUT) Serial.println("UYARI: ESP32 voltaj dususu ile resetlendi. Rehber 12.5 OLMAZSA bolumune bak.");
  Serial.println("BOOT: sira testi. Komutlar: f50, b30, x, m");
}

void loop() {
  cleaningUpdate();
  batteryUpdate();
  float v = batteryVolts();
  if (v > 5 && v < vMin) vMin = v;

  while (Serial.available()) {
    char ch = Serial.read();
    if (ch == '\n' || ch == '\r') { command(line); line = ""; } else line += ch;
  }

  // BOOT düğmesi: sıra testini başlat / durdur.
  static bool prev = true;
  bool now = digitalRead(PIN_BUTTON);
  if (prev && !now) {
    if (seq < 0) { seq = 0; seqT = millis(); vMin = 99; Serial.println("Sira testi basladi"); }
    else { seq = -1; cleaningStop(); Serial.println("Sira testi durdu"); }
    delay(30);
  }
  prev = now;

  if (seq >= 0 && millis() - seqT >= 2000) {
    seqT = millis();
    if (++seq >= SEQN) { seq = -1; cleaningStop(); Serial.printf("Sira testi bitti. En dusuk pil: %.2f V\n", vMin); }
    else { fanSet(SEQ[seq][0]); brushSet(SEQ[seq][1]); Serial.printf("adim %d: fan %d%%, firca %d%%\n", seq, SEQ[seq][0], SEQ[seq][1]); }
  }

  static uint32_t probeT = 0;
  if (minProbe >= 0 && millis() - probeT >= 1500) {
    probeT = millis();
    minProbe += 5;
    if (minProbe > 100) { minProbe = -1; cleaningStop(); Serial.println("Fan %100'de de donmedi. Kablolari kontrol et."); }
    else { Serial.printf("fan %d%%\n", minProbe); }
    // Ölçüm için en düşük güç sınırı ve rampa yok sayılır: doğrudan yaz.
    if (minProbe > 0 && minProbe <= 100) fanSetRaw(minProbe);
  }

  digitalWrite(PIN_LED, (fanPct() || brushPct()) ? HIGH : LOW);
  static uint32_t last = 0;
  if (millis() - last >= 1000) {
    last = millis();
    Serial.printf("fan %3d%% | firca %3d%% | pil %.2f V (en dusuk %.2f V)\n", fanPct(), brushPct(), v, vMin < 90 ? vMin : v);
  }
}
