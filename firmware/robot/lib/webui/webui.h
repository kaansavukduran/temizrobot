// webui: telefon kontrol sayfası (AŞAMA 16).
// Robot Wi-Fi erişim noktası açar (WIFI_AP_SSID, WIFI_AP_PASS, config.h).
// Sayfa: http://192.168.4.1 · Durum: GET /durum (JSON) · Komut: POST /komut?c=baslat|durdur · Fan: POST /fan?p=0..100
#pragma once
#include <stdint.h>

// Sayfada görünen değerler. Ana program her döngüde doldurur.
struct WebStatus {
  const char* state;     // "IDLE", "CLEAN_RANDOM", ... (behaviorStateName)
  int stopReason;        // 0 yok, 1 pil, 2 uçurum, 3 sıkışma (StopReason)
  float volts;           // pil voltajı, V
  int battery;           // 0 normal, 1 düşük, 2 kesme (BatteryState)
  int tofFront, tofLeft, tofRight;  // mm
  bool cliffL, cliffR, bumpL, bumpR;
  int motorL, motorR;    // %
  int fan, brush;        // şu anki güç, %
  int fanSet;            // temizlikte istenen fan gücü, %
  uint32_t escapes, cliffs;
  uint32_t ms;           // açılıştan beri süre, ms
};

bool webuiBegin();                     // erişim noktasını ve sunucuyu açar. Hata: false
void webuiLoop(const WebStatus& s);    // her döngüde çağır. İstekleri yanıtlar.
bool webuiTakeStart();                 // sayfadan "Başlat" geldiyse bir kez true
bool webuiTakeStop();                  // sayfadan "Durdur" geldiyse bir kez true
int  webuiTakeFan();                   // sayfadan yeni fan gücü geldiyse 0..100, yoksa -1
int  webuiClients();                   // bağlı telefon sayısı
