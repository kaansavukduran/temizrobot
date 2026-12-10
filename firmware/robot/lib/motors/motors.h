// motors · Tekerlek motorları modülü (TB6612FNG, P02)
//
// Ana program (firmware/robot) ve test programı (firmware/tests/motors) bu modülü kullanır.
// Pinler, PWM tavanı ve yön ters çevirme ayarları config.h içindedir.
//
// Hız birimi: yüzde, -100 ile +100 arası. Artı = ileri, eksi = geri, 0 = dur.
// Modül hızı yavaşça değiştirir (rampa). Bu yüzden motorsUpdate() her döngüde çağrılmalıdır.

#pragma once
#include <Arduino.h>

void motorsBegin();                    // pinleri ve PWM'i hazırlar, motorları durdurur
void motorsSet(int left, int right);   // hedef hız, % (-100..100). Rampa ile ulaşılır.
void motorsStop();                     // hedef hız 0. Rampa ile durur.
void motorsStopNow();                  // rampa olmadan hemen durur (acil durum)
void motorsUpdate();                   // rampayı ilerletir. Her loop() içinde çağır.
int motorsLeft();                      // sol motorun şu anki hızı, %
int motorsRight();                     // sağ motorun şu anki hızı, %
