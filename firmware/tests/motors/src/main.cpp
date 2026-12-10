// Test programı: motors (AŞAMA 7)
//
// Ne yapar:
//   1. Açılışta motorlar durur. Kart LED'i yavaş yanıp söner: "hazır, BOOT'a bas".
//   2. BOOT düğmesine (GPIO0) basınca test sırası başlar:
//        ileri → dur → geri → dur → sola dön → dur → sağa dön → dur
//      Her hareket MOTOR_TEST_STEP_MS sürer. Hareket sırasında LED sürekli yanar.
//   3. Test sırasında BOOT'a basarsan motorlar hemen durur.
//   4. Seri ekran bağlıysa her adımın adını yazar. Seri ekrandan tek harf komutu da gönderebilirsin:
//        w ileri, s geri, a sola, d sağa, x dur, t test sırası
//
// Güvenlik: tekerlekler havada olmalı (test standı). USB ve pil birlikte bağlıyken dikkat (açık soru S6).
// Pin ve ayar değerleri config.h içindedir.

#include <Arduino.h>
#include "config.h"
#include "motors.h"

struct Move {
  const char *name;
  int left, right;  // %
};

static const int S = MOTOR_TEST_SPEED;
static const Move SEQ[] = {
  {"ileri", S, S}, {"dur", 0, 0},
  {"geri", -S, -S}, {"dur", 0, 0},
  {"sola don", -S, S}, {"dur", 0, 0},
  {"saga don", S, -S}, {"dur", 0, 0},
};
static const int SEQ_N = sizeof(SEQ) / sizeof(SEQ[0]);

static int step = -1;          // -1: test çalışmıyor
static uint32_t stepStart = 0;
static bool lastButton = HIGH;
static uint32_t lastButtonChange = 0;

static void startStep(int i) {
  step = i;
  stepStart = millis();
  motorsSet(SEQ[i].left, SEQ[i].right);
  Serial.printf("Adim %d/%d: %s (sol %d%%, sag %d%%)\n", i + 1, SEQ_N, SEQ[i].name, SEQ[i].left, SEQ[i].right);
}

static void stopTest(const char *why) {
  step = -1;
  motorsStopNow();
  Serial.printf("Durdu: %s\n", why);
}

// BOOT düğmesi: basınca LOW. 30 ms titreşim süzgeci.
static bool buttonPressed() {
  bool b = digitalRead(PIN_BUTTON);
  uint32_t t = millis();
  if (b != lastButton && t - lastButtonChange > 30) {
    lastButtonChange = t;
    lastButton = b;
    return b == LOW;
  }
  return false;
}

static void manual(const char *name, int l, int r) {
  step = -1;
  motorsSet(l, r);
  Serial.printf("Elle: %s\n", name);
}

void setup() {
  motorsBegin();
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(SERIAL_BAUD);
  delay(300);
  Serial.println();
  Serial.println("Motor testi hazir. BOOT'a bas veya seri ekrana t yaz.");
  Serial.printf("PWM tavani %d/255, test hizi %d%%, ters: sol %d, sag %d\n", MOTOR_PWM_MAX, MOTOR_TEST_SPEED, MOTOR_L_INVERT, MOTOR_R_INVERT);
}

void loop() {
  motorsUpdate();

  if (buttonPressed()) {
    if (step >= 0) stopTest("BOOT dugmesi");
    else startStep(0);
  }

  if (Serial.available()) {
    char c = Serial.read();
    switch (c) {
      case 'w': manual("ileri", S, S); break;
      case 's': manual("geri", -S, -S); break;
      case 'a': manual("sola don", -S, S); break;
      case 'd': manual("saga don", S, -S); break;
      case 'x': stopTest("x komutu"); break;
      case 't': startStep(0); break;
      default: break;
    }
  }

  if (step >= 0 && millis() - stepStart >= MOTOR_TEST_STEP_MS) {
    if (step + 1 < SEQ_N) startStep(step + 1);
    else {
      step = -1;
      motorsStop();
      Serial.println("Test bitti. Tekrar icin BOOT'a bas.");
    }
  }

  // LED: test sırasında sürekli yanar, beklerken yavaş yanıp söner.
  bool moving = motorsLeft() != 0 || motorsRight() != 0 || step >= 0;
  digitalWrite(PIN_LED, moving ? HIGH : ((millis() / 1000) % 2));
}
