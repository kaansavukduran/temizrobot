// legs: PCA9685 ile servo bacak. Ayrıntı: legs.h, docs/17-orumcek-kabugu.md.
#include "legs.h"
#include <Arduino.h>
#include <Wire.h>
#include <math.h>
#include "config.h"

namespace {
const uint8_t MODE1 = 0x00, MODE2 = 0x01, LED0 = 0x06, ALL_LED = 0xFA, PRESCALE = 0xFE;
const float OSC_HZ = 25000000.0f;   // PCA9685 iç osilatörü (veri sayfası). Gerçek değer ±%5 olabilir.
bool ok = false;

void write8(uint8_t reg, uint8_t v) {
  Wire.beginTransmission(PCA9685_ADDR);
  Wire.write(reg);
  Wire.write(v);
  Wire.endTransmission();
}

uint8_t read8(uint8_t reg) {
  Wire.beginTransmission(PCA9685_ADDR);
  Wire.write(reg);
  Wire.endTransmission();
  Wire.requestFrom((int)PCA9685_ADDR, 1);
  return Wire.available() ? Wire.read() : 0;
}

void setPwm(uint8_t ch, uint16_t on, uint16_t off) {
  Wire.beginTransmission(PCA9685_ADDR);
  Wire.write(LED0 + 4 * ch);
  Wire.write(on & 0xFF);
  Wire.write(on >> 8);
  Wire.write(off & 0xFF);
  Wire.write(off >> 8);
  Wire.endTransmission();
}
}  // namespace

bool legsBegin() {
  Wire.beginTransmission(PCA9685_ADDR);
  if (Wire.endTransmission() != 0) return false;
  uint8_t pre = (uint8_t)lroundf(OSC_HZ / (4096.0f * SERVO_FREQ_HZ)) - 1;   // 50 Hz → 121
  write8(MODE1, 0x10);          // uyku: ön bölücü sadece uykuda yazılır
  write8(PRESCALE, pre);
  write8(MODE2, 0x04);          // çıkışlar itme-çekme (totem pole)
  write8(MODE1, 0x20);          // uyan, adres otomatik artsın
  delay(5);
  write8(MODE1, 0xA0);          // yeniden başlat
  ok = (read8(PRESCALE) == pre);
  if (ok) for (uint8_t c = 0; c < SERVO_COUNT; c++) legsSet(c, LEG_CENTER_DEG);
  return ok;
}

void legsSet(uint8_t ch, int deg) {
  if (!ok || ch >= 16) return;
  deg = constrain(deg, 0, 180);
  float us = SERVO_MIN_US + (SERVO_MAX_US - SERVO_MIN_US) * deg / 180.0f;
  uint16_t off = (uint16_t)lroundf(us * 4096.0f * SERVO_FREQ_HZ / 1000000.0f);
  setPwm(ch, 0, off);
}

void legsOff() {
  if (!ok) return;
  Wire.beginTransmission(PCA9685_ADDR);
  Wire.write(ALL_LED);
  Wire.write(0); Wire.write(0); Wire.write(0); Wire.write(0x10);   // tam kapalı
  Wire.endTransmission();
}

void legsWave(uint32_t ms) {
  if (!ok) return;
  for (uint8_t c = 0; c < SERVO_COUNT; c++) {
    float ph = 2.0f * (float)M_PI * ((float)(ms % LEG_WAVE_MS) / LEG_WAVE_MS + (float)c / SERVO_COUNT);
    legsSet(c, LEG_CENTER_DEG + (int)lroundf(LEG_WAVE_DEG * sinf(ph)));
  }
}
