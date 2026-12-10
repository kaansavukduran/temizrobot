// Test programı: battery (AŞAMA 11)
//
// Ne yapar:
// 1. Her saniye yazar: "pil 12.31 V (ham 12.18 V, pin 3022 mV) %89 NORMAL".
// 2. Düzeltme katsayısını hesaplar. Seri ekrana multimetre değerini yaz:
//      a12.43   → A noktası: şu anki ham değer ile multimetre değeri 12,43 V eşlenir.
//      b11.20   → B noktası (isteğe bağlı, daha düşük voltajda). İki nokta ile kazanç ve kayma hesaplanır.
//    Program config.h içine yazılacak satırları gösterir.
// 3. Eşik testi: "-" ölçümden 0,5 V düşer (sahte), "+" 0,5 V geri ekler, "0" sıfırlar.
//    Durum 3 saniye sonra değişir: NORMAL → DUSUK → KESME.
// 4. Kart LED'i: NORMAL sönük, DUSUK yavaş yanıp söner, KESME hızlı yanıp söner.
// Not: USB'den beslenirken de ölçüm çalışır, çünkü bölücü VBAT'tan beslenir (anahtar açık olmalı).

#include <Arduino.h>
#include "config.h"
#include "battery.h"

static float aRaw = 0, aTrue = 0, bRaw = 0, bTrue = 0;
static String line;
static float fake = 0;

static void report() {
  if (aTrue > 0 && bTrue > 0 && fabsf(aRaw - bRaw) > 0.5f) {
    float gain = (aTrue - bTrue) / (aRaw - bRaw);
    float off = aTrue - gain * aRaw;
    Serial.println("Iki noktali ayar. config.h icine yaz:");
    Serial.printf("  #define BATTERY_CAL_GAIN  %.4ff\n  #define BATTERY_CAL_OFFSET_V %.3ff\n", gain, off);
  } else if (aTrue > 0) {
    Serial.println("Tek noktali ayar. config.h icine yaz:");
    Serial.printf("  #define BATTERY_CAL_GAIN  %.4ff\n  #define BATTERY_CAL_OFFSET_V 0.00f\n", aTrue / aRaw);
    Serial.println("(Daha iyi sonuc icin pil 11 V civarindayken b komutunu da gonder.)");
  }
}

static void command(const String& c) {
  if (c.length() < 2) return;
  float v = c.substring(1).toFloat();
  if (v < 5 || v > 14) { Serial.println("Deger 5-14 V arasinda olmali. Ornek: a12.43"); return; }
  float raw = batteryRawVolts();
  if (c[0] == 'a') { aRaw = raw; aTrue = v; Serial.printf("A noktasi: ham %.3f V = olculen %.2f V\n", raw, v); }
  else if (c[0] == 'b') { bRaw = raw; bTrue = v; Serial.printf("B noktasi: ham %.3f V = olculen %.2f V\n", raw, v); }
  else return;
  report();
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  delay(500);
  Serial.println("\n== battery testi (ASAMA 11) ==");
  Serial.printf("Esikler: DUSUK < %.1f V, KESME < %.1f V. Kazanc %.4f, kayma %.3f V\n", BATTERY_STOP_V, BATTERY_CUTOFF_V, BATTERY_CAL_GAIN, BATTERY_CAL_OFFSET_V);
  batteryBegin();
}

void loop() {
  batteryUpdate();

  while (Serial.available()) {
    char ch = Serial.read();
    if (ch == '-' || ch == '+' || ch == '0') {
      fake = ch == '0' ? 0 : fake + (ch == '-' ? -0.5f : 0.5f);
      batteryTestOffset(fake);
      Serial.printf("Sahte kayma: %.1f V (test). Sifirlamak icin 0 gonder.\n", fake);
      continue;
    }
    if (ch == '\n' || ch == '\r') { command(line); line = ""; }
    else line += ch;
  }

  BatteryState s = batteryState();
  uint32_t t = millis();
  digitalWrite(PIN_LED, s == BAT_OK ? LOW : s == BAT_LOW ? ((t / 500) & 1) : ((t / 100) & 1));

  static uint32_t last = 0;
  if (t - last >= 1000) {
    last = t;
    Serial.printf("pil %.2f V (ham %.2f V, pin %d mV) %%%d %s\n", batteryVolts(), batteryRawVolts(), batteryPinMilliVolts(), batteryPercent(), batteryStateName(s));
    if (batteryPinMilliVolts() < 100) Serial.println("UYARI: pinde voltaj yok. Anahtar acik mi? Bolucu lehimini kontrol et.");
  }
}
