// encoders · Tekerlek enkoderleri modülü (N20 motor enkoderi, P03)
//
// Her tekerlekte sadece A sinyali kullanılır (GPIO34 sol, GPIO36 sağ). Bu pinler kesme (interrupt) ile sayılır.
// Tek sinyal yönü göstermez. Yönü motor komutu belirler: encodersSetDir() ile bildir.
// Pinler ve tur başı darbe sayısı config.h içindedir.

#pragma once
#include <Arduino.h>

void encodersBegin();                  // pinleri ve kesmeleri hazırlar, sayaçları sıfırlar
void encodersReset();                  // iki sayacı sıfırlar
void encodersSetDir(int left, int right);  // yön işareti: +1 ileri, -1 geri (0 = değiştirme)
long encLeft();                        // sol tekerlek işaretli darbe sayısı
long encRight();                       // sağ tekerlek işaretli darbe sayısı
float encMm(long pulses);              // darbe → mm (tekerlek çevresi / tur başı darbe)
