// Test: telefon kontrol sayfası (AŞAMA 16).
// Motorlar, fan ve fırça kapalı kalır. Sadece kart LED'i ve pil ölçümü çalışır.
// Sayfada Başlat: LED yanar, durum "Temizliyor" olur. Durdur: LED söner.
// Seri ekran her komutu zamanıyla yazar.
#include <Arduino.h>
#include <WiFi.h>
#include "config.h"
#include "battery.h"
#include "webui.h"

static bool on = false;
static int fanSet = FAN_DEFAULT_PCT;
static uint32_t lastClientsMs = 0;
static int lastClients = -1;

void setup() {
  Serial.begin(SERIAL_BAUD);
  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_LED, LOW);
  delay(300);
  Serial.println("\n== Test: telefon sayfasi (ASAMA 16) ==");
  batteryBegin();
  if (!webuiBegin()) {
    Serial.println("KALDI: Wi-Fi erisim noktasi acilmadi.");
    return;
  }
  Serial.printf("Wi-Fi agi: %s  Sifre: config.h WIFI_AP_PASS\n", WIFI_AP_SSID);
  Serial.printf("Sayfa: http://%s\n", WiFi.softAPIP().toString().c_str());
  if (String(WIFI_AP_PASS) == "temizlik2026") Serial.println("UYARI: Wi-Fi sifresi varsayilan. config.h icinde WIFI_AP_PASS degerini degistir.");
  Serial.println("Telefonu bu aga bagla ve sayfayi ac. Baslat: LED yanar. Durdur: LED soner.");
}

void loop() {
  batteryUpdate();
  if (webuiTakeStart()) { on = true; Serial.printf("[%7lu ms] Baslat geldi. LED yandi.\n", millis()); }
  if (webuiTakeStop()) { on = false; Serial.printf("[%7lu ms] Durdur geldi. LED sondu.\n", millis()); }
  int f = webuiTakeFan();
  if (f >= 0) { fanSet = f; Serial.printf("[%7lu ms] Fan gucu %d %% (test: fan donmez)\n", millis(), f); }
  digitalWrite(PIN_LED, on ? HIGH : LOW);

  if (millis() - lastClientsMs > 1000) {
    lastClientsMs = millis();
    int n = webuiClients();
    if (n != lastClients) { Serial.printf("Bagli telefon: %d\n", n); lastClients = n; }
  }

  WebStatus s = {};
  s.state = on ? "CLEAN_RANDOM" : "IDLE";
  s.volts = batteryVolts();
  s.battery = (int)batteryState();
  s.tofFront = s.tofLeft = s.tofRight = TOF_MAX_MM;
  s.fanSet = fanSet;
  s.ms = millis();
  webuiLoop(s);
  delay(2);
}
