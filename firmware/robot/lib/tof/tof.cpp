// tof · Mesafe sensörleri modülü. Açıklama: tof.h
#include "tof.h"
#include <Wire.h>
#include <VL53L0X.h>
#include "config.h"

static VL53L0X sensor[TOF_COUNT];
static const uint8_t XSHUT[TOF_COUNT] = { PIN_TOF_FRONT_XSHUT, PIN_TOF_LEFT_XSHUT, PIN_TOF_RIGHT_XSHUT };
static const uint8_t ADDR[TOF_COUNT]  = { TOF_FRONT_ADDR, TOF_LEFT_ADDR, TOF_RIGHT_ADDR };
static const char*   NAME[TOF_COUNT]  = { "on", "sol", "sag" };
static bool alive[TOF_COUNT];
static bool valid[TOF_COUNT];
static int  mm[TOF_COUNT];

int tofBegin() {
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL, I2C_FREQ_HZ);

  // 1. Bütün sensörleri kapat (XSHUT = LOW).
  for (int i = 0; i < TOF_COUNT; i++) {
    pinMode(XSHUT[i], OUTPUT);
    digitalWrite(XSHUT[i], LOW);
    alive[i] = valid[i] = false;
    mm[i] = TOF_MAX_MM;
  }
  delay(10);

  // 2. Sensörleri tek tek aç. Açılan sensör 0x29 adresindedir; ona yeni adres ver.
  int count = 0;
  for (int i = 0; i < TOF_COUNT; i++) {
#if TOF_XSHUT_DRIVE
    digitalWrite(XSHUT[i], HIGH);              // pini 3,3 V ile sür
#else
    // Pini bırak: modül kartındaki çekme direnci XSHUT'u yükseltir (ÖNERİ: 3,3 V sürmekten güvenli).
    pinMode(XSHUT[i], INPUT);
#endif
    delay(10);
    sensor[i].setTimeout(TOF_TIMEOUT_MS);
    if (!sensor[i].init()) continue;           // cevap yok: kablo, besleme veya lehim sorunu
    sensor[i].setAddress(ADDR[i]);
    sensor[i].setMeasurementTimingBudget(TOF_TIMING_US);
    sensor[i].startContinuous();               // sürekli ölçüm: sensör kendi kendine ölçer
    alive[i] = true;
    count++;
  }
  return count;
}

void tofUpdate() {
  for (int i = 0; i < TOF_COUNT; i++) {
    if (!alive[i]) continue;
    // Sonuç hazır mı? (RESULT_INTERRUPT_STATUS, yazmaç 0x13, alt 3 bit)
    if ((sensor[i].readReg(VL53L0X::RESULT_INTERRUPT_STATUS) & 0x07) == 0) continue;
    uint16_t v = sensor[i].readRangeContinuousMillimeters();
    if (sensor[i].timeoutOccurred() || v == 65535) { valid[i] = false; mm[i] = TOF_MAX_MM; continue; }
    valid[i] = true;
    mm[i] = (v > TOF_MAX_MM) ? TOF_MAX_MM : v;  // 8190 ve üstü "hedef yok" demektir
  }
}

int tofMm(TofId id)            { return mm[id]; }
bool tofOk(TofId id)           { return alive[id] && valid[id]; }
bool tofAlive(TofId id)        { return alive[id]; }
const char* tofName(TofId id)  { return NAME[id]; }
