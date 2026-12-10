// battery · Pil voltajı modülü (3S Li-ion, 9,0–12,6 V)
//
// VBAT → 100 kΩ → GPIO32 → 33 kΩ → GND. GPIO32 pil voltajının 33/133'ünü görür (12,6 V → 3,13 V).
// ESP32 ADC'si bu aralığın üst ucunda doğrusal ölçmeyebilir (açık soru S3).
// Bu yüzden ölçüm iki sayıyla düzeltilir: BATTERY_CAL_GAIN ve BATTERY_CAL_OFFSET_V (config.h, Adım 11.4).
// Eşikler (B6): BATTERY_STOP_V (10,5 V) altında robot durur ve uyarır. BATTERY_CUTOFF_V (9,9 V) altında motorlar kapanır.

#pragma once
#include <Arduino.h>

enum BatteryState { BAT_OK = 0, BAT_LOW = 1, BAT_CUTOFF = 2 };

void  batteryBegin();            // ADC pinini hazırlar ve ilk ölçümü alır
void  batteryUpdate();           // her 100 ms'de yeni ölçüm. loop() içinde sık çağır.
float batteryVolts();            // yumuşatılmış ve düzeltilmiş pil voltajı, V
float batteryRawVolts();         // düzeltmesiz voltaj (ayar için), V
int   batteryPinMilliVolts();    // GPIO32 pinindeki voltaj, mV
BatteryState batteryState();     // BAT_OK, BAT_LOW, BAT_CUTOFF (süre ve geri dönüş payı ile)
int   batteryPercent();          // yaklaşık doluluk, % (9,9 V = 0, 12,6 V = 100). Sadece gösterge içindir.
const char* batteryStateName(BatteryState s);  // "NORMAL", "DUSUK", "KESME"
void  batteryTestOffset(float v);  // sadece test: ölçüme sahte kayma ekler (eşik testi, Adım 11.5). Ana programda kullanma.
