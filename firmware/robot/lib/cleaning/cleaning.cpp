// cleaning · Fan ve yan fırça modülü. Açıklama: cleaning.h
#include "cleaning.h"
#include "config.h"

struct Load {
  uint8_t pin, ch;
  uint32_t freq;
  int minPct;
  float now;        // şu anki güç, %
  int target;       // hedef güç, %
  uint32_t kickUntil;
};
static Load F = { PIN_FAN, 2, FAN_PWM_FREQ, FAN_MIN_PCT, 0, 0, 0 };
static Load B = { PIN_BRUSH, 3, BRUSH_PWM_FREQ, BRUSH_MIN_PCT, 0, 0, 0 };
static uint32_t last = 0;
static const int MAXD = (1 << CLEAN_PWM_BITS) - 1;

static void attach(Load& l) {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttach(l.pin, l.freq, CLEAN_PWM_BITS);
#else
  ledcSetup(l.ch, l.freq, CLEAN_PWM_BITS);
  ledcAttachPin(l.pin, l.ch);
#endif
}

static void write(Load& l, float pct) {
  uint32_t d = (uint32_t)(pct / 100.0f * MAXD + 0.5f);
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(l.pin, d);
#else
  ledcWrite(l.ch, d);
#endif
}

static void setTarget(Load& l, int pct) {
  pct = constrain(pct, 0, 100);
  if (pct > 0 && pct < l.minPct) pct = 0;    // dönmeyeceği güçte motoru boşuna ısıtma
  if (pct > 0 && l.now <= 0.5f && l.target == 0) l.kickUntil = millis() + CLEAN_KICK_MS;
  l.target = pct;
}

static void step(Load& l, uint32_t now, float dt) {
  if (now < l.kickUntil && l.target > 0) { l.now = l.target; write(l, 100); return; }
  float maxStep = CLEAN_RAMP_PCT_S * dt;
  float d = l.target - l.now;
  l.now += constrain(d, -maxStep, maxStep);
  write(l, l.now);
}

void cleaningBegin() {
  // Kapı pinleri açılışta düşük kalır: 10 kΩ GND direnci ESP32 açılırken MOSFET'i kapalı tutar.
  attach(F);
  attach(B);
  write(F, 0);
  write(B, 0);
  last = millis();
}

void cleaningUpdate() {
  uint32_t now = millis();
  if (now - last < 10) return;
  float dt = (now - last) / 1000.0f;
  last = now;
  step(F, now, dt);
  step(B, now, dt);
}

void fanSet(int pct)   { setTarget(F, pct); }
void brushSet(int pct) { setTarget(B, pct); }
void fanSetRaw(int pct) {
  pct = constrain(pct, 0, 100);
  F.target = pct;
  F.now = pct;
  F.kickUntil = 0;
  write(F, pct);
}
void cleaningStop() {
  F.target = B.target = 0;
  F.now = B.now = 0;
  F.kickUntil = B.kickUntil = 0;
  write(F, 0);
  write(B, 0);
}
int fanPct()   { return (int)(F.now + 0.5f); }
int brushPct() { return (int)(B.now + 0.5f); }
