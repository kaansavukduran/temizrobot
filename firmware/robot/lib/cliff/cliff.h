// cliff · Uçurum sensörleri modülü (TCRT5000 ×2, P07)
//
// Modül zemine kızılötesi ışık tutar. Zemin ışığı yansıtırsa DO çıkışı bir yöne, yansıtmazsa öbür yöne geçer.
// Merdiven veya masa kenarında zemin yoktur: ışık dönmez, bu "uçurum" demektir.
// Pinler (GPIO35 sol, GPIO39 sağ) sadece giriştir ve iç çekme direnci içermez. Modül kartındaki direnç yeterlidir.
// Besleme: 3V3 (açık soru S1, ÖNERİ). Eşik modülün üstündeki mavi potansiyometre ile ayarlanır.

#pragma once
#include <Arduino.h>

void cliffBegin();          // pinleri hazırlar
void cliffUpdate();         // pinleri okur ve süre filtresini uygular. loop() içinde sık çağır.
bool cliffLeft();           // sol sensör uçurum görüyor
bool cliffRight();          // sağ sensör uçurum görüyor
bool cliffAny();            // herhangi biri uçurum görüyor
bool cliffRawLeft();        // filtresiz anlık değer (ayar için)
bool cliffRawRight();
