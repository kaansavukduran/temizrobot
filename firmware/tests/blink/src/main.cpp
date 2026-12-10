// Test programı: blink (AŞAMA 5)
//
// Ne yapar:
//   1. Seri ekrana "ESP32 hazir" yazar.
//   2. Kart LED'ini (GPIO2) BLINK_PERIOD_MS aralıkla yakıp söndürür.
//   3. Her yanışta seri ekrana sayaç yazar.
// Pin ve süre değerleri config.h içindedir.

#include <Arduino.h>
#include "config.h"

static uint32_t count = 0;

void setup() {
  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_LED, LOW);
  Serial.begin(SERIAL_BAUD);
  delay(300);  // seri bağlantının açılması için kısa bekleme
  Serial.println();
  Serial.println("ESP32 hazir");
}

void loop() {
  digitalWrite(PIN_LED, HIGH);
  count++;
  Serial.printf("LED yandi: %lu\n", (unsigned long)count);
  delay(BLINK_PERIOD_MS);
  digitalWrite(PIN_LED, LOW);
  delay(BLINK_PERIOD_MS);
}
