// bumper · Tampon switch'leri modülü. Açıklama: bumper.h
#include "bumper.h"
#include "config.h"

struct Sw { uint8_t pin; bool raw; bool state; uint32_t since; };
static Sw L = { PIN_BUMPER_L, false, false, 0 };
static Sw R = { PIN_BUMPER_R, false, false, 0 };
static bool hitFlag = false;

static void step(Sw& s, uint32_t now) {
  bool r = digitalRead(s.pin) == LOW;  // LOW = basılı
  if (r != s.raw) { s.raw = r; s.since = now; }
  if (s.state != s.raw && now - s.since >= BUMPER_DEBOUNCE_MS) {
    s.state = s.raw;
    if (s.state) hitFlag = true;
  }
}

void bumperBegin() {
  pinMode(L.pin, INPUT_PULLUP);
  pinMode(R.pin, INPUT_PULLUP);
}

void bumperUpdate() {
  uint32_t now = millis();
  step(L, now);
  step(R, now);
}

bool bumperLeft()  { return L.state; }
bool bumperRight() { return R.state; }
bool bumperAny()   { return L.state || R.state; }
bool bumperHit()   { bool h = hitFlag; hitFlag = false; return h; }
