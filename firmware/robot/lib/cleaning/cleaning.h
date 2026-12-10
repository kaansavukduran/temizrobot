// cleaning · Fan ve yan fırça modülü (P17 fan, P18 fırça motoru, P20 IRLZ44N ×2, P21 1N5819 ×2)
//
// Her yük bir MOSFET ile eksi tarafından anahtarlanır (alt taraf anahtarı). Artı uç doğrudan VBAT'tadır.
// ESP32 kapıya PWM gönderir: kapı 3,3 V iken MOSFET iletir, 0 V iken keser.
// Kapı devresi: 100 Ω seri direnç, 10 kΩ kapıdan GND'ye. Yüke ters paralel 1N5819 diyot.
// Yumuşak kalkış: güç saniyede CLEAN_RAMP_PCT_S yüzde değişir. Duran motor önce CLEAN_KICK_MS tam güç alır.

#pragma once
#include <Arduino.h>

void cleaningBegin();          // iki PWM kanalını hazırlar, ikisini kapalı başlatır
void cleaningUpdate();         // rampa ve ilk itmeyi uygular. loop() içinde sık çağır.
void fanSet(int pct);          // hedef fan gücü, 0–100 %
void brushSet(int pct);        // hedef fırça gücü, 0–100 %
void fanSetRaw(int pct);       // sadece test: rampa, ilk itme ve en düşük sınır olmadan yazar (Adım 12.4)
void cleaningStop();           // ikisini rampasız hemen kapatır (güvenlik)
int  fanPct();                 // fan gücü şu an, %
int  brushPct();               // fırça gücü şu an, %
