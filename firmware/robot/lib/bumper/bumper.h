// bumper · Tampon switch'leri modülü (kollu mikro switch ×2, P08)
//
// Ön tampon bir engele çarpınca geriye kayar ve switch kolunu bastırır.
// Switch'in C (ortak) ucu GND'ye, NO (normalde açık) ucu GPIO'ya bağlıdır. Pin INPUT_PULLUP ile hazırlanır.
// Basılı değilken pin HIGH, basılıyken LOW okunur.

#pragma once
#include <Arduino.h>

void bumperBegin();         // pinleri INPUT_PULLUP yapar
void bumperUpdate();        // pinleri okur ve sıçramayı filtreler. loop() içinde sık çağır.
bool bumperLeft();          // sol switch basılı
bool bumperRight();         // sağ switch basılı
bool bumperAny();           // herhangi biri basılı
bool bumperHit();           // son çağrıdan beri yeni bir çarpma oldu mu (bir kez true döner)
