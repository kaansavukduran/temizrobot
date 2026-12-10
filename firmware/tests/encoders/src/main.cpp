// Test programı: encoders (AŞAMA 8)
//
// İki iş yapar:
//   A. Kalibrasyon (seri ekran ile, Adım 8.4). Komutlar:
//        l  sol tekerlek yavaş döner          r  sağ tekerlek yavaş döner
//        x  dur ve darbe sayısını yaz         z  sayaçları sıfırla
//        p  sayaçları yaz
//      Tekerlekteki beyaz işaret 10 tur dönünce x gönder. Darbe sayısını 10'a böl.
//      Sonucu config.h içinde ENC_PULSES_PER_REV değerine yaz.
//   B. Düz gitme testi (seri ekran olmadan, Adım 8.5). BOOT'a bas: robot STRAIGHT_TEST_MM kadar düz gider.
//      P kontrol: sol ve sağ darbe farkı kadar hız düzeltmesi yapar.
//
// Seri ekran gereken testlerde 5V Dupont fişlerini çıkar: ESP32 USB'den, motorlar VBAT'tan beslenir (S6).

#include <Arduino.h>
#include "config.h"
#include "motors.h"
#include "encoders.h"

static const int CAL_SPEED = 35;  // kalibrasyon hızı, %: beyaz işareti saymak kolay olsun
static bool driving = false;
static long targetPulses = 0;
static uint32_t lastPrint = 0, lastCtrl = 0;
static bool lastButton = HIGH;
static uint32_t lastButtonChange = 0;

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

static void printCounts(const char *why) {
  long l = encLeft(), r = encRight();
  Serial.printf("%s: sol %ld darbe (%.0f mm), sag %ld darbe (%.0f mm), fark %ld\n", why, l, encMm(l), r, encMm(r), l - r);
}

static void startStraight() {
  encodersReset();
  encodersSetDir(1, 1);
  targetPulses = (long)(STRAIGHT_TEST_MM * ENC_PULSES_PER_REV / (PI * WHEEL_DIAMETER_MM));
  driving = true;
  motorsSet(STRAIGHT_SPEED, STRAIGHT_SPEED);
  Serial.printf("Duz gitme: hedef %ld darbe (%d mm)\n", targetPulses, STRAIGHT_TEST_MM);
}

static void stopAll(const char *why) {
  driving = false;
  motorsStop();
  printCounts(why);
}

void setup() {
  motorsBegin();
  encodersBegin();
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(SERIAL_BAUD);
  delay(300);
  Serial.println();
  Serial.println("Enkoder testi hazir.");
  Serial.println("Kalibrasyon: l / r / x / z / p. Duz gitme: BOOT dugmesi.");
  Serial.printf("Ayarlar: tur basi %d darbe, teker cap %.1f mm, KP %.2f\n", ENC_PULSES_PER_REV, WHEEL_DIAMETER_MM, STRAIGHT_KP);
}

void loop() {
  motorsUpdate();

  if (buttonPressed()) {
    if (driving) stopAll("BOOT ile durdu");
    else startStraight();
  }

  if (Serial.available()) {
    char c = Serial.read();
    switch (c) {
      case 'l': encodersSetDir(1, 1); motorsSet(CAL_SPEED, 0); Serial.println("Sol teker donuyor. 10 tur sonra x gonder."); break;
      case 'r': encodersSetDir(1, 1); motorsSet(0, CAL_SPEED); Serial.println("Sag teker donuyor. 10 tur sonra x gonder."); break;
      case 'x': stopAll("Durdu"); Serial.println("Tur basi darbe = darbe / 10. Sonucu config.h ENC_PULSES_PER_REV icine yaz."); break;
      case 'z': encodersReset(); Serial.println("Sayaclar sifir."); break;
      case 'p': printCounts("Sayac"); break;
      default: break;
    }
  }

  // Düz gitme: her 20 ms'de P kontrol. Sol önde ise sol yavaşlar, sağ hızlanır.
  if (driving && millis() - lastCtrl >= 20) {
    lastCtrl = millis();
    long l = encLeft(), r = encRight();
    float corr = STRAIGHT_KP * (float)(l - r);
    if (corr > 20) corr = 20;
    if (corr < -20) corr = -20;
    motorsSet((int)(STRAIGHT_SPEED - corr), (int)(STRAIGHT_SPEED + corr));
    if ((l + r) / 2 >= targetPulses) stopAll("Hedef mesafe");
  }

  if (millis() - lastPrint >= 500) {
    lastPrint = millis();
    if (driving || motorsLeft() || motorsRight()) printCounts("Sayac");
  }

  digitalWrite(PIN_LED, driving ? HIGH : ((millis() / 1000) % 2));
}
