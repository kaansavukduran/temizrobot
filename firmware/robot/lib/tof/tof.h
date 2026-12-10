// tof · Mesafe sensörleri modülü (VL53L0X ×3, P06)
//
// Üç sensör aynı adresle (0x29) açılır. XSHUT pinleri sensörleri sırayla açar.
// Her sensör açılınca kendi adresini alır: ön 0x30, sol 0x31, sağ 0x32 (config.h).
// Kütüphane: pololu/VL53L0X (platformio.ini lib_deps).

#pragma once
#include <Arduino.h>

enum TofId { TOF_FRONT = 0, TOF_LEFT = 1, TOF_RIGHT = 2, TOF_COUNT = 3 };

int  tofBegin();             // sensörleri sırayla açar, adres verir. Dönüş: çalışan sensör sayısı (0–3)
void tofUpdate();            // yeni ölçümü olan sensörleri okur. loop() içinde sık çağır.
int  tofMm(TofId id);        // son ölçüm, mm. Engel yoksa veya hata varsa TOF_MAX_MM döner.
bool tofOk(TofId id);        // sensör açıldı ve son ölçüm geçerli ise true
bool tofAlive(TofId id);     // sensör açıldı ve adres aldı ise true
const char* tofName(TofId id);  // "on", "sol", "sag"
