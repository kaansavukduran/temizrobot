// legs: isteğe bağlı servo bacak (AŞAMA 17). PCA9685 servo kartını doğrudan I2C ile sürer; ek kütüphane yok.
// Bağlantı: PCA9685 VCC → 3V3, GND → GND, SDA → GPIO21, SCL → GPIO22. V+ → ayrı 5 V 3 A buck. Bütün GND'ler ortak.
#pragma once
#include <stdint.h>

bool legsBegin();                       // kartı bulur, 50 Hz kurar, servoları ortaya alır. Kart yoksa false.
void legsSet(uint8_t ch, int deg);      // kanal ch servosunu deg açısına götürür (0–180)
void legsOff();                         // bütün kanalları kapatır: servo serbest kalır, akım çekmez
void legsWave(uint32_t ms);             // sallanma: servolar sırayla ±LEG_WAVE_DEG salınır. Her döngüde çağır.
