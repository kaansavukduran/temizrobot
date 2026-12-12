// sim · Davranış modülünün bilgisayar benzetimi (AŞAMA 15)
//
// behavior.cpp dosyasını ESP32 olmadan, 2B bir oda modelinde çalıştırır.
// Oda: duvarlar, engeller (kutu, daire) ve merdiven boşluğu (zemin yok).
// Robot: diferansiyel sürüş, enkoder, üç mesafe sensörü (ışın), iki uçurum sensörü, ön tampon.
// Ölçüler config.h ve hardware/cad/olculer.scad ile aynıdır.
//
// Derle ve çalıştır (Linux, macOS):
//   g++ -O2 -std=c++17 -I ../include -I ../lib/behavior sim.cpp ../lib/behavior/behavior.cpp -o sim && ./sim
// Varsayılan: 15 dk, oda başına 25 tohum (125 deneme). Ölçüt (ÖNERİ): düşme oranı en çok %5. Çıkış kodu 0 = geçti.
// Kullanım: ./sim [dakika] [tohum]   Tek oda izi: ODA=salon TOHUM=3 ./sim
// Ölçü denemesi: CX, CY (sol göz), CXR, CYR (sağ göz), KX (sarhoş teker), BRAKE (mm/s²), VMAX (mm/s).
//
// Bu benzetim mantığı denetler. Gerçek motor, sürtünme ve sensör gürültüsü farklıdır (DOĞRULANMADI).
// Gerçek kabul ölçütünü AŞAMA 15 rehberindeki 15 dakikalık deneme verir.

#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
#include "config.h"
#include "behavior.h"

namespace {

const double PI = 3.14159265358979;
const double R_BODY = 140;        // gövde yarıçapı, mm
const double TOF_R = 117;         // sensör yarıçapı, mm (olculer.scad TOF_R)
const double TOF_A[3] = { 0, 40, -40 };   // ön, sol, sağ (olculer.scad TOF_A)
double CLIFF_X = 80, CLIFF_Y = 98;        // sol TCRT5000 göz noktası (olculer.scad UCURUM)
double CLIFF_XR = 80, CLIFF_YR = 98;      // sağ TCRT5000 göz noktası (y eksi)
double CASTER_X = 66;             // sarhoş teker teması (olculer.scad SARHOS)
double MAX_MM_S = 350;            // %100 komutta tekerlek hızı, mm/s. DOĞRULANMADI (N20 200 rpm, 43 mm, PWM tavanı 200/255).
double BRAKE_MM_S2 = 2000;        // ani durmada yavaşlama, mm/s². DOĞRULANMADI.
const double DT = 0.005;          // adım, s

struct Box { double x0, y0, x1, y1; };
struct Circle { double x, y, r; };
struct Room {
  const char* name;
  double w, h;                    // duvarlar: 0..w, 0..h
  std::vector<Box> boxes;
  std::vector<Circle> circles;
  std::vector<Box> holes;         // zemin yok (merdiven)
  double sx, sy, sa;              // başlangıç
};

bool inBox(const Box& b, double x, double y) { return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1; }

bool overHole(const Room& r, double x, double y) {
  for (auto& h : r.holes) if (inBox(h, x, y)) return true;
  return false;
}

// Gövde dairesi bir engele veya duvara giriyor mu. Giriyorsa temas yönü (dünya açısı) döner.
bool collides(const Room& r, double x, double y, double& contactAng) {
  if (x - R_BODY < 0) { contactAng = PI; return true; }
  if (x + R_BODY > r.w) { contactAng = 0; return true; }
  if (y - R_BODY < 0) { contactAng = -PI / 2; return true; }
  if (y + R_BODY > r.h) { contactAng = PI / 2; return true; }
  for (auto& b : r.boxes) {
    double cx = std::fmax(b.x0, std::fmin(x, b.x1)), cy = std::fmax(b.y0, std::fmin(y, b.y1));
    double dx = cx - x, dy = cy - y;
    if (dx * dx + dy * dy < R_BODY * R_BODY) { contactAng = std::atan2(dy, dx); return true; }
  }
  for (auto& c : r.circles) {
    double dx = c.x - x, dy = c.y - y, rr = R_BODY + c.r;
    if (dx * dx + dy * dy < rr * rr) { contactAng = std::atan2(dy, dx); return true; }
  }
  return false;
}

// Işın: (x, y) noktasından a yönünde ilk engele uzaklık, mm.
double ray(const Room& r, double x, double y, double a, double maxD) {
  double dx = std::cos(a), dy = std::sin(a), best = maxD;
  auto wall = [&](double t) { if (t > 0 && t < best) best = t; };
  if (dx > 1e-9) wall((r.w - x) / dx);
  if (dx < -1e-9) wall(-x / dx);
  if (dy > 1e-9) wall((r.h - y) / dy);
  if (dy < -1e-9) wall(-y / dy);
  for (auto& b : r.boxes) {         // kutu: dilim yöntemi
    double t0 = 0, t1 = best;
    bool hit = true;
    for (int k = 0; k < 2 && hit; k++) {
      double o = k ? y : x, d = k ? dy : dx, lo = k ? b.y0 : b.x0, hi = k ? b.y1 : b.x1;
      if (std::fabs(d) < 1e-9) { if (o < lo || o > hi) hit = false; continue; }
      double ta = (lo - o) / d, tb = (hi - o) / d;
      if (ta > tb) std::swap(ta, tb);
      t0 = std::fmax(t0, ta);
      t1 = std::fmin(t1, tb);
      if (t0 > t1) hit = false;
    }
    if (hit && t0 > 0) best = std::fmin(best, t0);
  }
  for (auto& c : r.circles) {
    double ox = x - c.x, oy = y - c.y, b = ox * dx + oy * dy, cc = ox * ox + oy * oy - c.r * c.r, disc = b * b - cc;
    if (disc >= 0) { double t = -b - std::sqrt(disc); if (t > 0 && t < best) best = t; }
  }
  return best;
}

struct Result { bool fell; double fellT; int stop; double coverage; unsigned escapes, cliffs; double maxOvershoot; double wallFrac; };

Result run(const Room& room, uint32_t seed, double minutes, bool quiet) {
  behaviorBegin(seed);
  double x = room.sx, y = room.sy, a = room.sa;
  double vl = 0, vr = 0, encL = 0, encR = 0;
  int pctL = 0, pctR = 0;                 // rampalı komut (motors modülü gibi)
  bool bumpL = false, bumpR = false;
  uint32_t cliffSinceL = 0, cliffSinceR = 0;
  double cell = 20;
  int gw = (int)(room.w / cell), gh = (int)(room.h / cell);
  std::vector<char> seen(gw * gh, 0);
  Result res = { false, 0, 0, 0, 0, 0, 0, 0 };
  double cliffFirstX = 0, cliffFirstY = 0;
  bool inCliff = false;
  long wallSteps = 0, steps = (long)(minutes * 60 / DT);
  bool started = false;

  for (long i = 0; i < steps; i++) {
    uint32_t ms = (uint32_t)(i * DT * 1000);
    double ca = std::cos(a), sa = std::sin(a);
    auto world = [&](double px, double py, double& wx, double& wy) { wx = x + px * ca - py * sa; wy = y + px * sa + py * ca; };

    BehaviorInput in;
    in.ms = ms;
    double wx, wy;
    world(CLIFF_X, CLIFF_Y, wx, wy);
    bool rawL = overHole(room, wx, wy);
    world(CLIFF_XR, -CLIFF_YR, wx, wy);
    bool rawR = overHole(room, wx, wy);
    if (rawL) { if (!cliffSinceL) cliffSinceL = ms + 1; } else cliffSinceL = 0;
    if (rawR) { if (!cliffSinceR) cliffSinceR = ms + 1; } else cliffSinceR = 0;
    in.cliffL = cliffSinceL && ms + 1 - cliffSinceL >= CLIFF_CONFIRM_MS;
    in.cliffR = cliffSinceR && ms + 1 - cliffSinceR >= CLIFF_CONFIRM_MS;
    in.bumpL = bumpL;
    in.bumpR = bumpR;
    int* dst[3] = { &in.tofFront, &in.tofLeft, &in.tofRight };
    for (int k = 0; k < 3; k++) {
      double ta = a + TOF_A[k] * PI / 180;
      double d = TOF_MAX_MM;
      for (int s = -1; s <= 1; s++) {       // görüş konisi yaklaşık ±12°
        double sx = x + TOF_R * std::cos(ta), sy = y + TOF_R * std::sin(ta);
        d = std::fmin(d, ray(room, sx, sy, ta + s * 12 * PI / 180, TOF_MAX_MM));
      }
      *dst[k] = (int)d;
    }
    in.battery = 0;
    in.encLmm = (float)encL;
    in.encRmm = (float)encR;
    in.cmdStart = !started && ms >= 1000;
    if (in.cmdStart) started = true;
    in.cmdStop = false;

    BehaviorOutput out = behaviorStep(in);
    RobotState st = behaviorState();
    if (st == ST_WALL_FOLLOW) wallSteps++;
    if (st == ST_STOP) { res.stop = behaviorStopReason(); break; }

    // Motor rampası: her 10 ms'de en çok MOTOR_RAMP_STEP PWM adımı (motors modülü).
    double tl, tr;
    if (out.motorsHard) {
      pctL = pctR = 0;
      double dv = BRAKE_MM_S2 * DT;
      vl = vl > 0 ? std::fmax(0, vl - dv) : std::fmin(0, vl + dv);
      vr = vr > 0 ? std::fmax(0, vr - dv) : std::fmin(0, vr + dv);
    } else {
      if (i % 2 == 0) {
        double step = MOTOR_RAMP_STEP * 100.0 / MOTOR_PWM_MAX;
        auto rampTo = [&](int& p, int t) { if (p < t) p = (int)std::fmin(t, p + step); else if (p > t) p = (int)std::fmax(t, p - step); };
        rampTo(pctL, out.motorL);
        rampTo(pctR, out.motorR);
      }
      tl = pctL / 100.0 * MAX_MM_S;
      tr = pctR / 100.0 * MAX_MM_S;
      vl = tl;
      vr = tr;
    }

    // Hareket ve çarpışma.
    double v = (vl + vr) / 2, w = (vr - vl) / WHEEL_BASE_MM;
    double nx = x + v * std::cos(a) * DT, ny = y + v * std::sin(a) * DT, na = a + w * DT;
    double cang;
    bumpL = bumpR = false;
    // Kayma: hareketin engele doğru bileşenini at, teğet bileşeni kalsın (duvar boyunca sürtünerek gitme).
    // Önden değerse (tampon yayı) tampon basılır. Yandan değerse robot engel boyunca kayar.
    if (collides(room, nx, ny, cang)) {
      double mx = nx - x, my = ny - y, ncx = std::cos(cang), ncy = std::sin(cang), dn = mx * ncx + my * ncy;
      if (dn > 0) { mx -= dn * ncx; my -= dn * ncy; }
      double c2, fx = 0, fy = 0;
      bool ok = false;
      for (int k = 0; k <= 8 && !ok; k++) {   // eğri engelde teğet adım biraz girer: dışarı it (en çok 2 mm)
        double px = x + mx - ncx * 0.25 * k, py = y + my - ncy * 0.25 * k;
        if (!collides(room, px, py, c2)) { fx = px; fy = py; ok = true; }
      }
      double rel0 = std::remainder(cang - a, 2 * PI);
      bool front = std::fabs(rel0) < 72 * PI / 180 && dn > 0;
      if (ok && !front) {
        x = fx; y = fy; a = na;
        encL += vl * DT;
        encR += vr * DT;
        goto moved;
      }
    }
    if (collides(room, nx, ny, cang)) {
      double rel = std::remainder(cang - a, 2 * PI);
      if (std::fabs(rel) < 72 * PI / 180) {   // ön tampon yayı (tampon.scad T_A)
        if (rel > 0.10) bumpL = true;
        else if (rel < -0.10) bumpR = true;
        else bumpL = bumpR = true;
      }
      // Gövde ilerlemez; tekerlekler kayar. Enkoder az sayar (yarı yol).
      encL += vl * DT * 0.1;
      encR += vr * DT * 0.1;
      if (!collides(room, x, y, cang)) a = na;
      vl = vr = 0;
    } else {
      x = nx; y = ny; a = na;
      encL += vl * DT;
      encR += vr * DT;
    }
  moved:

    // Düşme: sarhoş teker veya bir tekerlek zemin dışında.
    world(CASTER_X, 0, wx, wy);
    bool fell = overHole(room, wx, wy);
    double w1x, w1y, w2x, w2y;
    world(0, WHEEL_BASE_MM / 2, w1x, w1y);
    world(0, -WHEEL_BASE_MM / 2, w2x, w2y);
    fell = fell || overHole(room, w1x, w1y) || overHole(room, w2x, w2y);
    if (fell) { res.fell = true; res.fellT = ms / 1000.0;
      if (getenv("SIMDBG")) fprintf(stderr, "  dustu %s @%.2f s: durum %s, x %.0f y %.0f a %.0f, teker %d sol %d sag %d\n", room.name, ms / 1000.0, behaviorStateName(st), x, y, a * 180 / PI,
        overHole(room, x + CASTER_X * ca, y + CASTER_X * sa), overHole(room, w1x, w1y), overHole(room, w2x, w2y));
      break; }

    // Uçurumdan sonra ne kadar ileri gitti (ham algılamadan durana kadar).
    if ((rawL || rawR) && !inCliff) { inCliff = true; cliffFirstX = x; cliffFirstY = y; }
    if (inCliff) {
      double d = (x - cliffFirstX) * std::cos(a) + (y - cliffFirstY) * std::sin(a);
      res.maxOvershoot = std::fmax(res.maxOvershoot, d);
      if (!rawL && !rawR) inCliff = false;
    }

    // Kapsama: emiş ağzı ve fırça bandı (gövde ekseninin iki yanında 100 mm).
    if (st == ST_CLEAN_RANDOM || st == ST_WALL_FOLLOW) {
      for (int k = -5; k <= 5; k++) {
        double px, py;
        world(0, k * 20.0, px, py);
        int gx = (int)(px / cell), gy = (int)(py / cell);
        if (gx >= 0 && gy >= 0 && gx < gw && gy < gh) seen[gy * gw + gx] = 1;
      }
    }
    if (getenv("IZ") && !quiet && ms + 3000 > (uint32_t)(atof(getenv("IZ")) * 1000) && ms < (uint32_t)(atof(getenv("IZ")) * 1000) && i % 20 == 0)
      printf("  %8.2f s %-13s x %6.0f y %6.0f a %5.0f cl %d%d bp %d%d m %4d %4d\n", ms / 1000.0, behaviorStateName(st), x, y, std::remainder(a, 2 * PI) * 180 / PI, in.cliffL, in.cliffR, bumpL, bumpR, out.motorL, out.motorR);
    if (!quiet && !getenv("IZ") && i % (long)(20 / DT) == 0) printf("  %5.0f s  %-13s x %5.0f y %5.0f\n", ms / 1000.0, behaviorStateName(st), x, y);
  }

  // Kapsama oranı: robot merkezinin girebileceği hücreler üzerinden.
  long free = 0, cov = 0;
  for (int gy = 0; gy < gh; gy++)
    for (int gx = 0; gx < gw; gx++) {
      double px = (gx + 0.5) * cell, py = (gy + 0.5) * cell, c;
      bool solid = overHole(room, px, py);
      for (auto& b : room.boxes) if (inBox(b, px, py)) solid = true;
      for (auto& ci : room.circles) if (std::hypot(px - ci.x, py - ci.y) < ci.r) solid = true;
      (void)c;
      if (solid) continue;
      free++;
      cov += seen[gy * gw + gx];
    }
  res.coverage = free ? 100.0 * cov / free : 0;
  res.escapes = behaviorEscapes();
  res.cliffs = behaviorCliffs();
  res.wallFrac = steps ? 100.0 * wallSteps / steps : 0;
  return res;
}

}  // namespace

int main(int argc, char** argv) {
  if (getenv("CX")) CLIFF_X = atof(getenv("CX"));
  if (getenv("CY")) CLIFF_Y = atof(getenv("CY"));
  CLIFF_XR = getenv("CXR") ? atof(getenv("CXR")) : CLIFF_X;
  CLIFF_YR = getenv("CYR") ? atof(getenv("CYR")) : CLIFF_Y;
  if (getenv("KX")) CASTER_X = atof(getenv("KX"));
  if (getenv("BRAKE")) BRAKE_MM_S2 = atof(getenv("BRAKE"));
  if (getenv("VMAX")) MAX_MM_S = atof(getenv("VMAX"));
  double minutes = argc > 1 ? atof(argv[1]) : 15;
  int seeds = argc > 2 ? atoi(argv[2]) : 25;
  std::vector<Room> rooms;
  // Gerçek ev zemini (B1). Merdiven ağzı tek açık kenardır; yanları duvar veya korkuluktur.
  // Oda 1: salon. Kanepe, masa ve sandalye ayakları, sağ alt köşede merdiven (açık kenar x = 3200, korkuluk y = 900).
  rooms.push_back({ "salon", 4000, 3000,
    { { 1200, 2400, 2400, 3000 }, { 200, 200, 500, 500 }, { 3200, 900, 4000, 940 } },
    { { 900, 900, 25 }, { 900, 1500, 25 }, { 1600, 900, 25 }, { 1600, 1500, 25 }, { 2600, 1300, 30 } },
    { { 3200, 0, 4000, 900 } }, 600, 1500, 0 });
  // Oda 2: koridor. 1 m genişlik, sonunda merdiven (bütün genişlik).
  rooms.push_back({ "koridor", 5000, 1000, {}, {}, { { 4200, 0, 5000, 1000 } }, 400, 500, 0 });
  // Oda 3: basamak. Odanın bir yanı boyunca 1 basamak aşağı inen bölüm (bütün kenar açık).
  rooms.push_back({ "basamak", 3500, 2500, { { 1500, 1200, 1900, 1500 } }, { { 700, 700, 25 } },
    { { 0, 1900, 3500, 2500 } }, 500, 600, 1.2 });
  // Oda 4: dar alan. Yatak altı gibi: çok engel, sıkışma denemesi.
  rooms.push_back({ "dar", 2000, 1500, { { 700, 0, 760, 900 }, { 1300, 600, 1360, 1500 } },
    { { 400, 1100, 30 }, { 1000, 300, 30 }, { 1600, 400, 30 }, { 1650, 1200, 30 } }, {}, 300, 300, 0.8 });
  // Oda 5: AŞAMA 18 test parkuru (docs/18). 200 × 150 cm alan, dört yanı duvar veya kutu. Bir uzun kenar boyunca
  // 50 cm mat siyah karton şerit (y = 1500–2000): uçurum sensörü onu basamak gibi görür. İki kutu ve dört sandalye ayağı.
  rooms.push_back({ "parkur", 2000, 2000, { { 1300, 200, 1600, 450 }, { 250, 900, 500, 1100 } },
    { { 700, 400, 15 }, { 1100, 400, 15 }, { 700, 800, 15 }, { 1100, 800, 15 } },
    { { 0, 1500, 2000, 2000 } }, 400, 400, 0.6 });
  // Bilgi (hedef değil, sonuca sayılmaz): masa üstü. Dört yanı ve dört köşesi açık.
  rooms.push_back({ "masa*", 2000, 1600, {}, {},
    { { 0, 0, 2000, 400 }, { 0, 1200, 2000, 1600 }, { 0, 0, 400, 1600 }, { 1600, 0, 2000, 1600 } }, 1000, 800, 0.3 });

  int runs = 0, falls = 0, stops = 0;
  double covSum = 0;
  printf("Davranis benzetimi: %.0f dk, oda basina %d tohum\n", minutes, seeds);
  printf("%-8s %5s %6s %8s %8s %8s %8s %9s %7s\n", "oda", "tohum", "dustu", "dur", "kapsama", "kurtulma", "ucurum", "asma(mm)", "duvar%");
  if (getenv("ODA")) {   // tek oda, tek tohum, dakikada bir satır: ODA=salon TOHUM=8 ./sim
    for (auto& r : rooms)
      if (std::string(r.name) == getenv("ODA")) {
        Result res = run(r, 1000u * atoi(getenv("TOHUM") ? getenv("TOHUM") : "1") + 7, minutes, false);
        printf("dustu %d, kapsama %.1f%%\n", res.fell, res.coverage);
      }
    return 0;
  }
  for (auto& r : rooms) {
    for (int s = 1; s <= seeds; s++) {
      Result res = run(r, 1000u * s + 7, minutes, true);
      const char* stopName[] = { "-", "pil", "ucurum", "sikisma" };
      printf("%-8s %5d %6s %8s %7.1f%% %8u %8u %9.1f %6.1f%%\n", r.name, s, res.fell ? "EVET" : "hayir", stopName[res.stop],
             res.coverage, res.escapes, res.cliffs, res.maxOvershoot, res.wallFrac);
      bool info = r.name[0] && r.name[std::char_traits<char>::length(r.name) - 1] == '*';
      if (res.fell) printf("         DUSTU: %.1f s\n", res.fellT);
      if (!info) { runs++; falls += res.fell; stops += res.stop != 0; covSum += res.coverage; }
    }
  }
  printf("* bilgi: hedef zemin degil, sonuca sayilmaz.\n");
  if (falls) printf("UYARI: %d dusme kaydedildi. Acik kenarlari fiziksel engelle kapat.\n", falls);
  printf("Ozet: %d deneme, dusme %d (%%%.1f), guvenli durma %d (%%%.1f), ortalama kapsama %%%.0f\n", runs, falls, 100.0 * falls / runs, stops,
         100.0 * stops / runs, covSum / runs);
  // Benzetim ölçütü (ÖNERİ): düşme oranı en çok %5. Gerçek kabul ölçütü fiziksel denemedir (docs/15).
  bool pass = falls * 100 <= 5 * runs;
  printf(pass ? "SONUC: GECTI (dusme orani <= %%5)\n" : "SONUC: KALDI (dusme orani > %%5)\n");
  return pass ? 0 : 1;
}
