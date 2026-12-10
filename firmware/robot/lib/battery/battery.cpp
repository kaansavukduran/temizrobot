// battery · Pil voltajı modülü. Açıklama: battery.h
#include "battery.h"
#include "config.h"

static const float RATIO = (BATTERY_R_TOP + BATTERY_R_BOTTOM) / BATTERY_R_BOTTOM;  // 133/33 = 4,03
static float vFilt = 0, vRaw = 0;
static int pinMv = 0;
static BatteryState state = BAT_OK;
static uint32_t lastRead = 0, belowSince = 0, aboveSince = 0;

static void sample() {
  // analogReadMilliVolts: ESP32'nin fabrika ADC ayarını (eFuse) kullanır. Ham sayıdan daha doğrudur.
  uint32_t sum = 0;
  for (int i = 0; i < BATTERY_SAMPLES; i++) sum += analogReadMilliVolts(PIN_BATTERY);
  pinMv = sum / BATTERY_SAMPLES;
  vRaw = pinMv / 1000.0f * RATIO;
}

static float testOffset = 0;
static float corrected(float v) { return v * BATTERY_CAL_GAIN + BATTERY_CAL_OFFSET_V + testOffset; }
void batteryTestOffset(float v) { testOffset = v; }

void batteryBegin() {
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_BATTERY, ADC_11db);  // 0–3,1 V aralığı
  sample();
  vFilt = corrected(vRaw);
  state = vFilt < BATTERY_CUTOFF_V ? BAT_CUTOFF : vFilt < BATTERY_STOP_V ? BAT_LOW : BAT_OK;
  lastRead = millis();
}

void batteryUpdate() {
  uint32_t now = millis();
  if (now - lastRead < 100) return;
  lastRead = now;
  sample();
  vFilt += (corrected(vRaw) - vFilt) * BATTERY_FILTER;

  // Durum sadece kötüye doğru kendiliğinden gider. KESME durumundan çıkış yoktur: robotu kapat ve şarj et.
  BatteryState want = vFilt < BATTERY_CUTOFF_V ? BAT_CUTOFF : vFilt < BATTERY_STOP_V ? BAT_LOW : BAT_OK;
  if (want > state) {
    if (!belowSince) belowSince = now;
    if (now - belowSince >= BATTERY_CONFIRM_MS) { state = want; belowSince = 0; }
  } else {
    belowSince = 0;
  }
  // DÜŞÜK → NORMAL: voltaj eşiğin BATTERY_HYST_V üstüne çıkarsa (örnek: şarj adaptörü takıldı).
  if (state == BAT_LOW && vFilt > BATTERY_STOP_V + BATTERY_HYST_V) {
    if (!aboveSince) aboveSince = now;
    if (now - aboveSince >= BATTERY_CONFIRM_MS) { state = BAT_OK; aboveSince = 0; }
  } else {
    aboveSince = 0;
  }
}

float batteryVolts()          { return vFilt; }
float batteryRawVolts()       { return vRaw; }
int   batteryPinMilliVolts()  { return pinMv; }
BatteryState batteryState()   { return state; }

int batteryPercent() {
  float p = (vFilt - BATTERY_CUTOFF_V) / (12.6f - BATTERY_CUTOFF_V) * 100.0f;
  return p < 0 ? 0 : p > 100 ? 100 : (int)(p + 0.5f);
}

const char* batteryStateName(BatteryState s) {
  return s == BAT_CUTOFF ? "KESME" : s == BAT_LOW ? "DUSUK" : "NORMAL";
}
