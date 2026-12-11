// webui: telefon kontrol sayfası (AŞAMA 16). Ayrıntı: webui.h, docs/16-telefon-sayfasi.md.
#include "webui.h"
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include "config.h"
#include "page.h"

static_assert(sizeof(WIFI_AP_PASS) - 1 >= 8, "WIFI_AP_PASS en az 8 karakter olmalı (config.h)");

static WebServer server(WEB_PORT);
static DNSServer dns;
static WebStatus cur = {};
static volatile bool wantStart = false, wantStop = false;
static int wantFan = -1;
static bool running = false;

static void sendJson(const String& s) {
  server.sendHeader("Cache-Control", "no-store");
  server.send(200, "application/json", s);
}

static void handleStatus() {
  char b[420];
  snprintf(b, sizeof(b),
           "{\"state\":\"%s\",\"reason\":%d,\"volts\":%.2f,\"battery\":%d,"
           "\"tf\":%d,\"tl\":%d,\"tr\":%d,\"tofMax\":%d,"
           "\"cl\":%s,\"cr\":%s,\"bl\":%s,\"br\":%s,"
           "\"ml\":%d,\"mr\":%d,\"fan\":%d,\"brush\":%d,\"fanSet\":%d,\"fanMin\":%d,"
           "\"esc\":%lu,\"clf\":%lu,\"ms\":%lu,\"ssid\":\"%s\"}",
           cur.state ? cur.state : "IDLE", cur.stopReason, cur.volts, cur.battery,
           cur.tofFront, cur.tofLeft, cur.tofRight, TOF_MAX_MM,
           cur.cliffL ? "true" : "false", cur.cliffR ? "true" : "false",
           cur.bumpL ? "true" : "false", cur.bumpR ? "true" : "false",
           cur.motorL, cur.motorR, cur.fan, cur.brush, cur.fanSet, FAN_MIN_PCT,
           (unsigned long)cur.escapes, (unsigned long)cur.cliffs, (unsigned long)cur.ms, WIFI_AP_SSID);
  sendJson(b);
}

static void handleCommand() {
  String c = server.arg("c");
  if (c == "baslat") wantStart = true;
  else if (c == "durdur") wantStop = true;
  else { server.send(400, "text/plain", "c=baslat veya c=durdur"); return; }
  sendJson("{\"ok\":true}");
}

static void handleFan() {
  if (!server.hasArg("p")) { server.send(400, "text/plain", "p=0..100"); return; }
  int p = server.arg("p").toInt();
  wantFan = p < 0 ? 0 : (p > 100 ? 100 : p);
  sendJson("{\"ok\":true}");
}

// Bilinmeyen adres (telefonun internet denetimi dahil): sayfaya yönlendir.
// Telefon "ağda oturum aç" bildirimi gösterir; dokununca sayfa açılır.
static void handleOther() {
  server.sendHeader("Location", "http://192.168.4.1/", true);
  server.send(302, "text/plain", "");
}

bool webuiBegin() {
  WiFi.mode(WIFI_AP);
  WiFi.setSleep(false);  // uyku kapalı: komut gecikmesi azalır
  if (!WiFi.softAP(WIFI_AP_SSID, WIFI_AP_PASS, WIFI_AP_CHANNEL, 0, WIFI_MAX_CLIENTS)) return false;
  dns.start(53, "*", WiFi.softAPIP());
  server.on("/", HTTP_GET, [] {
    server.sendHeader("Cache-Control", "no-store");
    server.send_P(200, "text/html; charset=utf-8", WEBUI_PAGE);
  });
  server.on("/durum", HTTP_GET, handleStatus);
  server.on("/komut", HTTP_POST, handleCommand);
  server.on("/fan", HTTP_POST, handleFan);
  server.onNotFound(handleOther);
  server.begin();
  running = true;
  return true;
}

void webuiLoop(const WebStatus& s) {
  cur = s;
  if (!running) return;
  dns.processNextRequest();
  server.handleClient();
}

bool webuiTakeStart() { bool v = wantStart; wantStart = false; return v; }
bool webuiTakeStop() { bool v = wantStop; wantStop = false; return v; }
int webuiTakeFan() { int v = wantFan; wantFan = -1; return v; }
int webuiClients() { return running ? WiFi.softAPgetStationNum() : 0; }
