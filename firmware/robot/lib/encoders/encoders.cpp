// encoders · Tekerlek enkoderleri modülü. Açıklama: encoders.h

#include "encoders.h"
#include "config.h"

namespace {
volatile long cntL = 0, cntR = 0;
volatile int dirL = 1, dirR = 1;
portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

void IRAM_ATTR isrL() { cntL += dirL; }
void IRAM_ATTR isrR() { cntR += dirR; }
}  // namespace

void encodersBegin() {
  // GPIO34 ve GPIO36 iç çekme direnci içermez. Kartta 10 kΩ dış çekme direnci vardır (Adım 8.2).
  pinMode(PIN_ENC_L_A, INPUT);
  pinMode(PIN_ENC_R_A, INPUT);
  encodersReset();
  attachInterrupt(digitalPinToInterrupt(PIN_ENC_L_A), isrL, RISING);
  attachInterrupt(digitalPinToInterrupt(PIN_ENC_R_A), isrR, RISING);
}

void encodersReset() {
  portENTER_CRITICAL(&mux);
  cntL = 0;
  cntR = 0;
  portEXIT_CRITICAL(&mux);
}

void encodersSetDir(int left, int right) {
  if (left) dirL = left > 0 ? 1 : -1;
  if (right) dirR = right > 0 ? 1 : -1;
}

long encLeft() {
  portENTER_CRITICAL(&mux);
  long v = cntL;
  portEXIT_CRITICAL(&mux);
  return v;
}

long encRight() {
  portENTER_CRITICAL(&mux);
  long v = cntR;
  portEXIT_CRITICAL(&mux);
  return v;
}

float encMm(long pulses) {
  return pulses * (PI * WHEEL_DIAMETER_MM) / ENC_PULSES_PER_REV;
}
