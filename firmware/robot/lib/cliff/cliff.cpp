// cliff · Uçurum sensörleri modülü. Açıklama: cliff.h
#include "cliff.h"
#include "config.h"

struct Cliff { uint8_t pin; bool raw; bool state; uint32_t since; };
static Cliff L = { PIN_CLIFF_L, false, false, 0 };
static Cliff R = { PIN_CLIFF_R, false, false, 0 };

static bool readRaw(uint8_t pin) {
  bool high = digitalRead(pin) == HIGH;
  return CLIFF_ACTIVE_HIGH ? high : !high;
}

static void step(Cliff& c, uint32_t now) {
  bool r = readRaw(c.pin);
  if (r != c.raw) { c.raw = r; c.since = now; }
  // Uçurum kısa süre bile sürse önemlidir, ama tek parazit darbesi değildir: CLIFF_CONFIRM_MS bekle.
  // Zemine dönüş de aynı süreyle onaylanır.
  if (c.state != c.raw && now - c.since >= CLIFF_CONFIRM_MS) c.state = c.raw;
}

void cliffBegin() {
  pinMode(L.pin, INPUT);
  pinMode(R.pin, INPUT);
  L.raw = L.state = readRaw(L.pin);
  R.raw = R.state = readRaw(R.pin);
}

void cliffUpdate() {
  uint32_t now = millis();
  step(L, now);
  step(R, now);
}

bool cliffLeft()     { return L.state; }
bool cliffRight()    { return R.state; }
bool cliffAny()      { return L.state || R.state; }
bool cliffRawLeft()  { return readRaw(L.pin); }
bool cliffRawRight() { return readRaw(R.pin); }
