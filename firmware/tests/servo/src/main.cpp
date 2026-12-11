// Test: isteğe bağlı servo bacak (AŞAMA 17). Robot dışında, masada yap.
// 1. PCA9685 kartını I2C hattında arar.
// 2. Her servoyu sırayla ortaya, sonra ±LEG_WAVE_DEG açıya götürür.
// 3. 10 s boyunca bütün servoları birlikte sallar, sonra servoları serbest bırakır.
// Seri ekran (115200) her adımı yazar. Sonda GECTI veya KALDI yazar.
#include <Arduino.h>
#include <Wire.h>
#include "config.h"
#include "legs.h"

void setup() {
  Serial.begin(SERIAL_BAUD);
  delay(300);
  Serial.println("\n== Test: servo bacak (ASAMA 17, istege bagli) ==");
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL, I2C_FREQ_HZ);
  if (!legsBegin()) {
    Serial.printf("KALDI: PCA9685 0x%02X adresinde yok. SDA/SCL/VCC/GND kablolarini kontrol et.\n", PCA9685_ADDR);
    return;
  }
  Serial.printf("PCA9685 bulundu (0x%02X). %d servo, orta aci %d derece.\n", PCA9685_ADDR, SERVO_COUNT, LEG_CENTER_DEG);
  for (uint8_t c = 0; c < SERVO_COUNT; c++) {
    Serial.printf("Servo %d: orta, +%d, -%d derece\n", c, LEG_WAVE_DEG, LEG_WAVE_DEG);
    legsSet(c, LEG_CENTER_DEG);
    delay(600);
    legsSet(c, LEG_CENTER_DEG + LEG_WAVE_DEG);
    delay(600);
    legsSet(c, LEG_CENTER_DEG - LEG_WAVE_DEG);
    delay(600);
    legsSet(c, LEG_CENTER_DEG);
    delay(600);
  }
  Serial.println("Hepsi birlikte: 10 s salla.");
  uint32_t t0 = millis();
  while (millis() - t0 < 10000) {
    legsWave(millis() - t0);
    delay(20);
  }
  for (uint8_t c = 0; c < SERVO_COUNT; c++) legsSet(c, LEG_CENTER_DEG);
  delay(500);
  legsOff();
  Serial.println("GECTI: kart yanit verdi. Her servonun sirayla ve birlikte dondugunu gozle kontrol et.");
}

void loop() {}
