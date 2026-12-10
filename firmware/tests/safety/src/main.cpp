// Test programı: safety (AŞAMA 10)
//
// Ne yapar:
// 1. Her değişimde bir satır yazar: "UCURUM sol", "zemin sol", "CARPMA sag", "serbest sag".
// 2. Her 1 saniyede durum satırı yazar: "ucurum L:0 R:0 (ham 0 0) | tampon L:0 R:0".
// 3. Kart LED'i: uçurum veya çarpma varken yanar.
// Potansiyometre ayarı için ham değerler satırda görünür (Adım 10.4).

#include <Arduino.h>
#include "config.h"
#include "cliff.h"
#include "bumper.h"

static bool pcl, pcr, pbl, pbr;

static void edge(bool now, bool& prev, const char* on, const char* off, const char* side) {
  if (now != prev) {
    prev = now;
    Serial.printf("%s %s\n", now ? on : off, side);
  }
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  delay(500);
  Serial.println("\n== safety testi (ASAMA 10) ==");
  cliffBegin();
  bumperBegin();
  delay(50);
  cliffUpdate();
  bumperUpdate();
  pcl = cliffLeft(); pcr = cliffRight(); pbl = bumperLeft(); pbr = bumperRight();
  Serial.printf("Baslangic: ucurum L:%d R:%d | tampon L:%d R:%d\n", pcl, pcr, pbl, pbr);
  if (pcl || pcr) Serial.println("UYARI: zeminde baslarken ucurum goruluyor. Rehber 10.4 ayarini yap.");
}

void loop() {
  cliffUpdate();
  bumperUpdate();
  edge(cliffLeft(), pcl, "UCURUM", "zemin", "sol");
  edge(cliffRight(), pcr, "UCURUM", "zemin", "sag");
  edge(bumperLeft(), pbl, "CARPMA", "serbest", "sol");
  edge(bumperRight(), pbr, "CARPMA", "serbest", "sag");
  digitalWrite(PIN_LED, (cliffAny() || bumperAny()) ? HIGH : LOW);

  static uint32_t last = 0;
  if (millis() - last >= 1000) {
    last = millis();
    Serial.printf("ucurum L:%d R:%d (ham %d %d) | tampon L:%d R:%d\n",
                  cliffLeft(), cliffRight(), cliffRawLeft(), cliffRawRight(), bumperLeft(), bumperRight());
  }
}
