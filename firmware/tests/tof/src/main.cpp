// Test programı: tof (AŞAMA 9)
//
// Ne yapar:
// 1. I2C hattını tarar ve bulunan adresleri yazar.
// 2. Üç sensörü sırayla açar ve 0x30, 0x31, 0x32 adreslerini verir.
// 3. Her 200 ms'de üç mesafeyi yazar: "on  312 mm | sol 85 mm | sag 1200+ mm".
// Seri ekran komutları: s = I2C taraması, b = sensörleri yeniden başlat.
// Kart LED'i: ön sensör TOF_OBSTACLE_MM altını görünce yanar.

#include <Arduino.h>
#include <Wire.h>
#include "config.h"
#include "tof.h"

static void scan() {
  Serial.print("I2C tarama:");
  int n = 0;
  for (uint8_t a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) { Serial.printf(" 0x%02X", a); n++; }
  }
  Serial.printf("  (%d cihaz)\n", n);
}

static void start() {
  int n = tofBegin();
  Serial.printf("Calisan sensor: %d / 3\n", n);
  for (int i = 0; i < TOF_COUNT; i++) {
    TofId id = (TofId)i;
    Serial.printf("  %-3s : %s\n", tofName(id), tofAlive(id) ? "baslatildi" : "YOK");
  }
  scan();
  if (n < 3) Serial.println("UYARI: eksik sensor var. Rehber 9.5 OLMAZSA bolumune bak.");
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  delay(500);
  Serial.println("\n== tof testi (ASAMA 9) ==");
  start();
}

void loop() {
  tofUpdate();

  if (Serial.available()) {
    char c = Serial.read();
    if (c == 's') scan();
    if (c == 'b') start();
  }

  static uint32_t last = 0;
  if (millis() - last >= 200) {
    last = millis();
    for (int i = 0; i < TOF_COUNT; i++) {
      TofId id = (TofId)i;
      int v = tofMm(id);
      if (!tofOk(id))           Serial.printf("%-3s  ---- mm", tofName(id));
      else if (v >= TOF_MAX_MM) Serial.printf("%-3s %4d+ mm", tofName(id), TOF_MAX_MM);
      else                      Serial.printf("%-3s %5d mm", tofName(id), v);
      Serial.print(i < TOF_COUNT - 1 ? " | " : "");
    }
    bool engel = tofOk(TOF_FRONT) && tofMm(TOF_FRONT) < TOF_OBSTACLE_MM;
    Serial.println(engel ? "   ENGEL" : "");
    digitalWrite(PIN_LED, engel ? HIGH : LOW);
  }
}
