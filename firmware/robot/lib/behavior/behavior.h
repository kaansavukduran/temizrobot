// behavior · Davranış modülü (durum makinesi, B6)
//
// Bu modül sensör değerlerini alır, motor ve temizlik komutlarını verir. Donanıma dokunmaz.
// Arduino kütüphanesi kullanmaz. Bu yüzden bilgisayarda da derlenir (firmware/robot/sim, AŞAMA 15).
//
// Durumlar: IDLE → CLEAN_RANDOM ↔ WALL_FOLLOW → ESCAPE → CLIFF_BACKOFF → LOW_BATTERY → STOP.
// Güvenlik önceliği: uçurum > tampon > düşük pil > engel > temizlik.
// Bütün eşik ve hızlar config.h içindedir.

#pragma once
#include <stdint.h>

enum RobotState {
  ST_IDLE = 0,        // bekler. Motorlar ve temizlik kapalı.
  ST_CLEAN_RANDOM,    // rastgele dolaşır ve temizler
  ST_WALL_FOLLOW,     // yan sensörle duvarı izler ve temizler
  ST_ESCAPE,          // tampon veya sıkışma: geri gider ve döner
  ST_CLIFF_BACKOFF,   // uçurum: durur, geri gider, ters yöne döner
  ST_LOW_BATTERY,     // pil 10,5 V altında: durur ve uyarır
  ST_STOP,            // kalıcı dur: pil 9,9 V altında veya çözülemeyen hata. Sadece reset çıkarır.
  ST_COUNT
};

enum StopReason { STOP_NONE = 0, STOP_BATTERY, STOP_CLIFF, STOP_STUCK };

// Sensör girişleri. Ana program her döngüde doldurur.
struct BehaviorInput {
  uint32_t ms;          // açılıştan beri geçen süre, ms
  bool cliffL, cliffR;  // uçurum (filtreli)
  bool bumpL, bumpR;    // tampon basılı (filtreli)
  int  tofFront, tofLeft, tofRight;  // mm. Engel yok veya hata: TOF_MAX_MM
  int  battery;         // 0 = normal, 1 = düşük (10,5 V), 2 = kesme (9,9 V). BatteryState ile aynı.
  float encLmm, encRmm; // tekerleklerin açılıştan beri işaretli yolu, mm
  bool cmdStart;        // başlat komutu (düğme veya web). Bir döngü boyunca true.
  bool cmdStop;         // durdur komutu (düğme veya web)
};

// Komut çıkışları. Ana program motorlara ve fana uygular.
struct BehaviorOutput {
  int motorL, motorR;   // hız, % (-100..100)
  bool motorsHard;      // true: rampasız hemen dur (uçurum, kesme)
  int fan, brush;       // güç, % (0..100)
  bool led;             // kart LED'i
};

void behaviorBegin(uint32_t seed);              // durum IDLE. seed: rastgele dönüş açıları için
BehaviorOutput behaviorStep(const BehaviorInput& in);  // her döngüde bir kez çağır
RobotState behaviorState();
StopReason behaviorStopReason();
const char* behaviorStateName(RobotState s);    // "IDLE", "CLEAN_RANDOM", ...
void behaviorSetFan(int pct);                   // temizlikte fan gücü (web sayfası, AŞAMA 16)
int  behaviorFan();
uint32_t behaviorEscapes();                     // açılıştan beri kaç kez ESCAPE'e girildi
uint32_t behaviorCliffs();                      // açılıştan beri kaç kez CLIFF_BACKOFF'a girildi
