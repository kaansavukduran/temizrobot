// Test programı: montaj (AŞAMA 14)
//
// Monte edilmiş robotta bütün modülleri sırayla dener. Her adımdan önce seri ekranda ne yapacağını yazar.
// İlerlemek için BOOT düğmesine bas veya seri ekranda Enter'a bas. "s" yazıp Enter: adımı atla.
//
// Adımlar:
//   1 Pil        voltaj 9,9–12,7 V arasında mı
//   2 Mesafe     üç VL53L0X açıldı mı, ölçüm geçerli mi
//   3 Uçurum     robot yerdeyken uçurum yok, kaldırınca iki sensör de uçurum görüyor mu
//   4 Tampon     sol ve sağ switch ayrı ayrı basılıyor mu
//   5 Motor      robot havadayken sol ve sağ tekerlek ayrı ayrı ileri dönüyor ve enkoder sayıyor mu
//   6 Temizlik   fan ve fırça birlikte %60'ta 5 s çalışırken ESP32 resetlenmiyor ve pil 9,9 V üstünde kalıyor mu
// Sonunda özet tablo yazar. Bütün satırlar GECTI ise montaj tamamdır.

#include <Arduino.h>
#include <Wire.h>
#include <esp_system.h>
#include "config.h"
#include "battery.h"
#include "tof.h"
#include "cliff.h"
#include "bumper.h"
#include "motors.h"
#include "encoders.h"
#include "cleaning.h"

enum Result { NOT_RUN, PASS, FAIL, SKIP };
static const char* NAMES[] = { "Pil", "Mesafe", "Ucurum", "Tampon", "Motor", "Temizlik" };
static const int STEPS = 6;
static Result results[STEPS];

RTC_NOINIT_ATTR static uint32_t boots;

static void updateAll() {
  batteryUpdate();
  tofUpdate();
  cliffUpdate();
  bumperUpdate();
  motorsUpdate();
  cleaningUpdate();
}

// Bekler: ms süre boyunca modülleri günceller.
static void wait(uint32_t ms) {
  uint32_t t0 = millis();
  while (millis() - t0 < ms) { updateAll(); delay(2); }
}

// Kullanıcıdan BOOT veya Enter bekler. Dönüş: false = atla ("s").
static bool waitUser(const char* msg) {
  Serial.printf("\n>>> %s\n    Hazir olunca BOOT dugmesine veya Enter'a bas. Atlamak icin s + Enter.\n", msg);
  String line;
  while (true) {
    updateAll();
    if (digitalRead(PIN_BUTTON) == LOW) {
      while (digitalRead(PIN_BUTTON) == LOW) delay(5);
      delay(50);
      return true;
    }
    while (Serial.available()) {
      char c = Serial.read();
      if (c == '\n' || c == '\r') {
        line.trim();
        if (line == "s") return false;
        return true;
      }
      line += c;
    }
    digitalWrite(PIN_LED, (millis() / 250) % 2);
    delay(5);
  }
}

// Koşul en çok ms süre içinde gerçekleşirse true.
template <typename F>
static bool waitFor(F cond, uint32_t ms) {
  uint32_t t0 = millis();
  while (millis() - t0 < ms) {
    updateAll();
    if (cond()) return true;
    delay(2);
  }
  return false;
}

static Result report(int i, bool ok, const char* why) {
  Serial.printf("[%d] %-8s : %s  %s\n", i + 1, NAMES[i], ok ? "GECTI" : "KALDI", why);
  return ok ? PASS : FAIL;
}

static void stepBattery() {
  wait(1500);
  float v = batteryVolts();
  char why[64];
  snprintf(why, sizeof why, "(%.2f V; beklenen 9,9-12,7 V)", v);
  results[0] = report(0, v >= BATTERY_CUTOFF_V && v <= 12.7f, why);
}

static void stepTof() {
  int n = tofBegin();
  wait(1000);
  Serial.printf("    calisan sensor: %d / 3\n", n);
  const char* nm[] = { "on", "sol", "sag" };
  bool ok = n == 3;
  for (int i = 0; i < TOF_COUNT; i++) {
    TofId id = (TofId)i;
    Serial.printf("    %-3s: %s %d mm\n", nm[i], tofOk(id) ? "olcuyor" : "OLCMUYOR", tofMm(id));
    ok = ok && tofOk(id);
  }
  results[1] = report(1, ok, ok ? "(uc sensor de olcuyor)" : "(kablo T01-T16 ve kabuk penceresini kontrol et)");
}

static void stepCliff() {
  if (!waitUser("UCURUM 1/2: Robotu duz zemine koy.")) { results[2] = SKIP; return; }
  wait(300);
  bool floorOk = !cliffAny();
  Serial.printf("    zeminde: sol %s, sag %s\n", cliffLeft() ? "UCURUM" : "zemin", cliffRight() ? "UCURUM" : "zemin");
  if (!waitUser("UCURUM 2/2: Robotu 10 cm kaldir ve havada tut.")) { results[2] = SKIP; return; }
  bool both = waitFor([] { return cliffLeft() && cliffRight(); }, 5000);
  Serial.printf("    havada: sol %s, sag %s\n", cliffLeft() ? "UCURUM" : "zemin", cliffRight() ? "UCURUM" : "zemin");
  results[2] = report(2, floorOk && both, floorOk ? (both ? "" : "(havada bir sensor zemin goruyor)") : "(zeminde ucurum goruyor: sensor yuksekligi veya potansiyometre)");
}

static void stepBumper() {
  if (!waitUser("TAMPON: Robotu yere koy. Sonra tamponun SOL on kosesine bastir.")) { results[3] = SKIP; return; }
  Serial.println("    10 s icinde SOL kosesine bastir.");
  bool l = waitFor([] { return bumperLeft() && !bumperRight(); }, 10000);
  wait(800);
  Serial.println("    10 s icinde SAG kosesine bastir.");
  bool r = waitFor([] { return bumperRight() && !bumperLeft(); }, 10000);
  wait(300);
  bool released = !bumperAny();
  results[3] = report(3, l && r && released, !l ? "(sol switch basilmadi)" : !r ? "(sag switch basilmadi)" : !released ? "(birakinca switch acilmadi)" : "");
}

// Tek tekerleği çevirir. Dönüş: o tekerleğin ve öbürünün darbe sayısı.
static void spin(int left, int right, long& dl, long& dr) {
  encodersReset();
  encodersSetDir(left >= 0 ? 1 : -1, right >= 0 ? 1 : -1);
  motorsSet(left, right);
  wait(1500);
  motorsStop();
  wait(600);
  dl = encLeft();
  dr = encRight();
}

static void stepMotors() {
  if (!waitUser("MOTOR: Robotu ters cevir veya altina kutu koy. Tekerlekler havada donebilmeli.")) { results[4] = SKIP; return; }
  long l1, r1, l2, r2;
  Serial.println("    SOL tekerlek ileri doner (1,5 s).");
  spin(40, 0, l1, r1);
  Serial.printf("    sol %ld darbe, sag %ld darbe\n", l1, r1);
  Serial.println("    SAG tekerlek ileri doner (1,5 s).");
  spin(0, 40, l2, r2);
  Serial.printf("    sol %ld darbe, sag %ld darbe\n", l2, r2);
  // Dönen tekerlek en az 100 darbe sayar. Duran tekerlek en çok 20 darbe sayar (titreşim payı).
  bool ok = l1 > 100 && labs(r1) < 20 && r2 > 100 && labs(l2) < 20;
  const char* why = l1 <= 100 ? "(sol tekerlek donmedi, geri dondu veya sol enkoder saymadi)"
                  : r2 <= 100 ? "(sag tekerlek donmedi, geri dondu veya sag enkoder saymadi)"
                  : (labs(r1) >= 20 || labs(l2) >= 20) ? "(enkoder kablolari yer degistirmis olabilir: E01/E02)" : "";
  results[4] = report(4, ok, why);
}

static void stepCleaning() {
  if (!waitUser("TEMIZLIK: Fan ve firca %60'ta 5 s calisir. Firca kollarindan elini uzak tut.")) { results[5] = SKIP; return; }
  uint32_t b0 = boots;
  float vMin = 99;
  fanSet(60);
  brushSet(60);
  uint32_t t0 = millis();
  while (millis() - t0 < 5000) { updateAll(); vMin = min(vMin, batteryVolts()); delay(2); }
  cleaningStop();
  wait(500);
  char why[64];
  snprintf(why, sizeof why, "(en dusuk pil %.2f V)", vMin);
  results[5] = report(5, boots == b0 && vMin >= BATTERY_CUTOFF_V, why);
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  esp_reset_reason_t r = esp_reset_reason();
  if (r == ESP_RST_POWERON) boots = 0;
  boots++;
  batteryBegin();
  cliffBegin();
  bumperBegin();
  motorsBegin();
  encodersBegin();
  cleaningBegin();
  delay(500);
  Serial.println("\n=== Montaj testi (ASAMA 14) ===");
  Serial.printf("acilis sayisi: %u, reset nedeni: %d\n", boots, (int)r);
  if (boots > 1) Serial.println("UYARI: ESP32 test sirasinda resetlendi. Pil ve GND kablolarini kontrol et.");
  for (int i = 0; i < STEPS; i++) results[i] = NOT_RUN;

  stepBattery();
  stepTof();
  stepCliff();
  stepBumper();
  stepMotors();
  stepCleaning();

  Serial.println("\n=== Ozet ===");
  int pass = 0;
  for (int i = 0; i < STEPS; i++) {
    const char* s = results[i] == PASS ? "GECTI" : results[i] == FAIL ? "KALDI" : results[i] == SKIP ? "ATLANDI" : "-";
    Serial.printf("%d %-8s %s\n", i + 1, NAMES[i], s);
    if (results[i] == PASS) pass++;
  }
  Serial.printf("%d / %d adim gecti. %s\n", pass, STEPS, pass == STEPS ? "MONTAJ TAMAM." : "KALDI satirlarini rehberdeki OLMAZSA listesine gore duzelt.");
  digitalWrite(PIN_LED, pass == STEPS ? HIGH : LOW);
}

void loop() {
  updateAll();
  delay(5);
}
