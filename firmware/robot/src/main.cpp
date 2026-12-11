// Ana program: Örümcek Temizlik Robotu (AŞAMA 15)
//
// Her döngüde:
//   1. Modüller sensörleri okur (uçurum, tampon, mesafe, pil, enkoder).
//   2. behavior modülü durumu seçer ve komut verir (B6 durum makinesi).
//   3. Komutlar motorlara, fana ve fırçaya gider.
// BOOT düğmesi: başlat / durdur. Kart LED'i: durum kodu (docs/15-ana-yazilim.md).
// Seri ekran (115200): durum değişimleri ve her saniye bir durum satırı.

#include <Arduino.h>
#include <Wire.h>
#include "config.h"
#include "battery.h"
#include "tof.h"
#include "cliff.h"
#include "bumper.h"
#include "motors.h"
#include "encoders.h"
#include "cleaning.h"
#include "behavior.h"

static bool btnLast = true, btnStable = true;
static uint32_t btnChangeMs = 0;
static RobotState lastState = ST_COUNT;
static uint32_t lastStatusMs = 0;
static bool remoteStart = false, remoteStop = false;

// BOOT düğmesi: basınca LOW. Sıçrama filtresiyle bir basış = bir olay.
static bool buttonPressed() {
  bool raw = digitalRead(PIN_BUTTON);
  uint32_t t = millis();
  if (raw != btnLast) {
    btnLast = raw;
    btnChangeMs = t;
  }
  if (t - btnChangeMs >= BUTTON_DEBOUNCE_MS && raw != btnStable) {
    btnStable = raw;
    return btnStable == LOW;
  }
  return false;
}

// Seri ekran komutları: "b" başlat, "d" durdur.
static void readSerial() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'b' || c == 'B') remoteStart = true;
    if (c == 'd' || c == 'D') remoteStop = true;
  }
}

static int sign(int v) { return v > 0 ? 1 : (v < 0 ? -1 : 0); }

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  delay(300);
  Serial.println("\n== Orumcek Temizlik Robotu (ASAMA 15) ==");
  motorsBegin();
  cleaningBegin();
  encodersBegin();
  cliffBegin();
  bumperBegin();
  batteryBegin();
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL, I2C_FREQ_HZ);
  int n = tofBegin();
  Serial.printf("Mesafe sensoru: %d/3 calisiyor\n", n);
  if (n < 3) Serial.println("UYARI: eksik sensor 'engel yok' okur. Robotu kullanmadan once ASAMA 9 testini yap.");
  behaviorBegin(esp_random());
  Serial.println("Baslatmak icin BOOT dugmesine bas (veya seri ekranda b). Durdurmak icin tekrar bas (veya d).");
}

void loop() {
  readSerial();
  bool press = buttonPressed();

  batteryUpdate();
  tofUpdate();
  cliffUpdate();
  bumperUpdate();

  RobotState st = behaviorState();
  bool active = st == ST_CLEAN_RANDOM || st == ST_WALL_FOLLOW || st == ST_ESCAPE || st == ST_CLIFF_BACKOFF;

  BehaviorInput in;
  in.ms = millis();
  in.cliffL = cliffLeft();
  in.cliffR = cliffRight();
  in.bumpL = bumperLeft();
  in.bumpR = bumperRight();
  in.tofFront = tofMm(TOF_FRONT);
  in.tofLeft = tofMm(TOF_LEFT);
  in.tofRight = tofMm(TOF_RIGHT);
  in.battery = (int)batteryState();
  in.encLmm = encMm(encLeft());
  in.encRmm = encMm(encRight());
  in.cmdStart = (press && !active) || remoteStart;
  in.cmdStop = (press && active) || remoteStop;
  remoteStart = remoteStop = false;

  BehaviorOutput out = behaviorStep(in);

  if (out.motorsHard) {
    motorsStopNow();
  } else {
    motorsSet(out.motorL, out.motorR);
  }
  motorsUpdate();
  // Enkoder tek sinyal sayar; yönü motorun şu anki dönüş yönünden alır.
  encodersSetDir(sign(motorsLeft()), sign(motorsRight()));

  if (out.fan == 0 && out.brush == 0 && behaviorState() == ST_STOP) {
    cleaningStop();
  } else {
    fanSet(out.fan);
    brushSet(out.brush);
  }
  cleaningUpdate();
  digitalWrite(PIN_LED, out.led ? HIGH : LOW);

  RobotState now = behaviorState();
  if (now != lastState) {
    Serial.printf("[%7lu ms] durum: %s\n", (unsigned long)in.ms, behaviorStateName(now));
    if (now == ST_STOP) {
      static const char* R[] = { "-", "pil 9,9 V altinda", "ucurumdan cikamadi", "sikisti" };
      Serial.printf("           neden: %s. Yeniden baslatmak icin EN dugmesine bas.\n", R[behaviorStopReason()]);
    }
    if (now == ST_LOW_BATTERY) Serial.println("           pil 10,5 V altinda. Robotu sarj et.");
    lastState = now;
  }
  if (in.ms - lastStatusMs >= STATUS_PERIOD_MS) {
    lastStatusMs = in.ms;
    Serial.printf("%s | pil %.2f V | on %d sol %d sag %d mm | ucurum %d%d tampon %d%d | motor %d %d | fan %d firca %d | kurtulma %lu ucurum %lu\n",
                  behaviorStateName(now), batteryVolts(), in.tofFront, in.tofLeft, in.tofRight,
                  in.cliffL, in.cliffR, in.bumpL, in.bumpR, motorsLeft(), motorsRight(), fanPct(), brushPct(),
                  (unsigned long)behaviorEscapes(), (unsigned long)behaviorCliffs());
  }
  delay(2);
}
