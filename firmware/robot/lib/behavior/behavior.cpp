// behavior · Davranış modülü. Açıklama: behavior.h
//
// Hareketler iki türlüdür:
//   Sürüş: CLEAN_RANDOM ve WALL_FOLLOW durumunda motorlara sürekli hız verilir.
//   Manevra: "geri git X mm", "ileri git X mm" veya "yerinde Y derece dön". Enkoder yolu hedefe ulaşınca biter.
// Manevra, zaman aşımına (MANEUVER_TIMEOUT_MS) uğrarsa sıkışma sayılır.
//
// Uçurum hafızası: modül enkoderlerden konumunu hesaplar (odometri). Uçurum görülünce bir kenar çizgisi
// saklar: çizgi uçurumu gören gözden geçer, robotun o andaki yönüne diktir, boyu 2 × CLIFF_EDGE_HALF_MM.
// Kural 1: yerinde dönmeden önce merkez kenara CLIFF_CLEAR_MM'den yakınsa önce ondan uzaklaşır.
// Kural 2: sürüşte merkez kenara CLIFF_VIRTUAL_MM'den yakınsa ve kenara doğru gidiyorsa sanal uçurum sayar.
// Neden: tekerlek merkezden 111 mm yandadır. Kenara paralele yakın gidişte tekerlek sensörden önce taşar.

#include "behavior.h"
#include <math.h>
#include "config.h"

namespace {

const float PI_F = 3.14159265f;

enum ManKind { MAN_NONE = 0, MAN_BACK, MAN_FWD, MAN_TURN };

struct Maneuver {
  ManKind kind;
  float target;        // mm (geri) veya derece (dönüş, + = sola)
  float startL, startR;
  uint32_t startMs;
};

RobotState state = ST_IDLE;
StopReason stopReason = STOP_NONE;
uint32_t stateMs = 0;        // duruma giriş zamanı
uint32_t rng = 1;
int fanPctSet = FAN_DEFAULT_PCT;

// Manevra kuyruğu: en çok 4 (uzaklaş + geri + dön).
const int QMAX = 4;
Maneuver queue[QMAX];
int qLen = 0, qPos = 0;
bool qStarted = false;

// Sürüş durumu
int wallSide = 0;            // +1 duvar solda, -1 duvar sağda
uint32_t wallLostMs = 0;
uint32_t randomUntil = 0;    // bu zamana kadar CLEAN_RANDOM, sonra duvar aranır
uint32_t stuckSinceMs = 0;
float stuckL = 0, stuckR = 0;
int cliffRetries = 0;
uint32_t escapeTimes[ESCAPE_LIMIT];
int escapeIdx = 0;
uint32_t escapesTotal = 0, cliffsTotal = 0;

// Odometri: açılıştaki yere göre konum (mm) ve yön (radyan).
float poseX = 0, poseY = 0, poseH = 0, lastEncL = 0, lastEncR = 0;
bool poseInit = false;

// Uçurum hafızası: kenar çizgisi. (x, y) gözün yeri, (nx, ny) uçuruma doğru birim vektör.
struct CliffMark { float x, y, nx, ny; uint32_t ms; bool used; };
const int MEM = 8;
CliffMark marks[MEM];
int markIdx = 0;

void updatePose(const BehaviorInput& in) {
  if (!poseInit) {
    lastEncL = in.encLmm;
    lastEncR = in.encRmm;
    poseInit = true;
    return;
  }
  float dl = in.encLmm - lastEncL, dr = in.encRmm - lastEncR;
  lastEncL = in.encLmm;
  lastEncR = in.encRmm;
  float ds = (dl + dr) * 0.5f, dh = (dr - dl) / WHEEL_BASE_MM;
  poseX += ds * cosf(poseH + dh * 0.5f);
  poseY += ds * sinf(poseH + dh * 0.5f);
  poseH += dh;
}

void rememberCliff(bool left, bool right, uint32_t ms) {
  for (int s = 0; s < 2; s++) {
    if (!(s == 0 ? left : right)) continue;
    float ly = s == 0 ? CLIFF_EYE_Y_MM : -CLIFF_EYE_Y_MM;
    float c = cosf(poseH), sn = sinf(poseH);
    marks[markIdx] = { poseX + CLIFF_EYE_X_MM * c - ly * sn, poseY + CLIFF_EYE_X_MM * sn + ly * c, c, sn, ms, true };
    markIdx = (markIdx + 1) % MEM;
  }
}

// En yakın taze kenar. Dönüş: merkezin kenara uzaklığı (mm; kenarı geçtiyse 0), yoksa çok büyük sayı.
// toward: robot yönünün kenara doğru bileşeni (−1..1). awayDeg: kenardan uzağa bakan yön (derece, odometri).
float nearestEdge(uint32_t ms, float& toward, float& awayDeg) {
  float best = 1e9f;
  toward = 0;
  awayDeg = 0;
  for (int i = 0; i < MEM; i++) {
    const CliffMark& m = marks[i];
    if (!m.used || ms - m.ms > CLIFF_MEMORY_MS) continue;
    float dx = m.x - poseX, dy = m.y - poseY;
    float along = dx * -m.ny + dy * m.nx;            // kenar boyunca uzaklık
    if (fabsf(along) > CLIFF_EDGE_HALF_MM) continue;
    float d = dx * m.nx + dy * m.ny;                 // kenara dik uzaklık
    if (d < 0) d = 0;
    if (d < best) {
      best = d;
      toward = cosf(poseH) * m.nx + sinf(poseH) * m.ny;
      awayDeg = atan2f(-m.ny, -m.nx) * 180.0f / PI_F;
    }
  }
  return best;
}

float wrapDeg(float a) {
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
}

uint32_t rnd() {             // xorshift32
  rng ^= rng << 13;
  rng ^= rng >> 17;
  rng ^= rng << 5;
  return rng;
}
int rndRange(int lo, int hi) { return lo + (int)(rnd() % (uint32_t)(hi - lo + 1)); }

int clampi(int v, int lo, int hi) { return v < lo ? lo : (v > hi ? hi : v); }

void enter(RobotState s, uint32_t ms) {
  state = s;
  stateMs = ms;
  qLen = qPos = 0;
  qStarted = false;
  stuckSinceMs = 0;
}

void push(ManKind k, float target) {
  if (qLen >= QMAX) return;
  queue[qLen++] = { k, target, 0, 0, 0 };
}

// Yerinde dönüşte bir tekerleğin yolu: açı / 360 × π × tekerlekler arası.
float turnArcMm(float deg) { return fabsf(deg) / 360.0f * PI_F * WHEEL_BASE_MM; }

// Manevrayı yürütür. Dönüş: true = kuyruk bitti.
// timedOut: zaman aşımı oldu mu.
bool runQueue(const BehaviorInput& in, BehaviorOutput& out, bool& timedOut) {
  timedOut = false;
  if (qPos >= qLen) return true;
  if (!qStarted && queue[qPos].kind == MAN_TURN && qLen < QMAX) {
    // Kural 1: dönmeden önce kenara çok yakınsa yönü boyunca ondan uzaklaş.
    float toward, away, d = nearestEdge(in.ms, toward, away);
    if (d < CLIFF_CLEAR_MM && fabsf(toward) > 0.2f) {
      float need = (CLIFF_CLEAR_MM - d) / fabsf(toward) + 10;
      if (need > 120) need = 120;
      for (int i = qLen; i > qPos; i--) queue[i] = queue[i - 1];
      queue[qPos] = { toward > 0 ? MAN_BACK : MAN_FWD, need, 0, 0, 0 };
      qLen++;
    }
  }
  Maneuver& m = queue[qPos];
  if (!qStarted) {
    m.startL = in.encLmm;
    m.startR = in.encRmm;
    m.startMs = in.ms;
    qStarted = true;
  }
  float dl = fabsf(in.encLmm - m.startL), dr = fabsf(in.encRmm - m.startR);
  float done = (dl + dr) * 0.5f;
  float goal = m.kind == MAN_TURN ? turnArcMm(m.target) : m.target;
  if (done >= goal) {
    qPos++;
    qStarted = false;
    out.motorL = out.motorR = 0;
    return qPos >= qLen;
  }
  if (in.ms - m.startMs > MANEUVER_TIMEOUT_MS) {
    timedOut = true;
    qPos = qLen;
    return true;
  }
  if (m.kind == MAN_BACK) {
    out.motorL = out.motorR = -BACK_SPEED;
  } else if (m.kind == MAN_FWD) {
    out.motorL = out.motorR = BACK_SPEED;
  } else {
    int s = m.target > 0 ? 1 : -1;   // + = sola dön: sol geri, sağ ileri
    out.motorL = -s * TURN_SPEED;
    out.motorR = s * TURN_SPEED;
  }
  return false;
}

void startEscape(const BehaviorInput& in, int side) {
  // side: +1 sol tampon, -1 sağ tampon, 0 iki taraf veya sıkışma
  escapesTotal++;
  escapeTimes[escapeIdx] = in.ms;
  escapeIdx = (escapeIdx + 1) % ESCAPE_LIMIT;
  uint32_t oldest = escapeTimes[escapeIdx];
  if (escapesTotal >= ESCAPE_LIMIT && in.ms - oldest < ESCAPE_WINDOW_MS) {
    stopReason = STOP_STUCK;
    enter(ST_STOP, in.ms);
    return;
  }
  // Son 10 s içindeki deneme sayısı: arttıkça daha çok geri git ve daha çok dön.
  int recent = 0;
  for (int i = 0; i < ESCAPE_LIMIT; i++)
    if (escapeTimes[i] && in.ms - escapeTimes[i] < 10000) recent++;
  int extra = recent > 2 ? (recent - 2) : 0;
  enter(ST_ESCAPE, in.ms);
  push(MAN_BACK, BUMPER_BACKOFF_MM + extra * 15);
  int lo = 60 + extra * 20, hi = 120 + extra * 20;
  if (hi > 200) { lo = 140; hi = 200; }
  if (side > 0) push(MAN_TURN, -rndRange(lo, hi));        // sol çarptı: sağa dön
  else if (side < 0) push(MAN_TURN, rndRange(lo, hi));    // sağ çarptı: sola dön
  else push(MAN_TURN, (rnd() & 1 ? 1 : -1) * rndRange(lo + 60 > 200 ? 140 : lo + 60, hi + 60 > 220 ? 220 : hi + 60));
}

void startCliff(const BehaviorInput& in, bool retry) {
  if (!retry) {
    cliffsTotal++;
    cliffRetries = 0;
  } else if (++cliffRetries > CLIFF_RETRY_LIMIT) {
    stopReason = STOP_CLIFF;
    enter(ST_STOP, in.ms);
    return;
  }
  rememberCliff(in.cliffL, in.cliffR, in.ms);
  enter(ST_CLIFF_BACKOFF, in.ms);
  push(MAN_BACK, CLIFF_BACKOFF_MM);
  // Dönüş en az 130°: robot kenara paralel kalmaz, kenardan uzaklaşır.
  if (in.cliffL && !in.cliffR) push(MAN_TURN, -rndRange(130, 170));
  else if (in.cliffR && !in.cliffL) push(MAN_TURN, rndRange(130, 170));
  else push(MAN_TURN, (rnd() & 1 ? 1 : -1) * rndRange(150, 200));
}

// Kural 2: hatırlanan kenara yakın ve ona doğru gidiyorsa dur, geri git ve kenardan uzağa dön.
bool virtualCliff(const BehaviorInput& in) {
  float toward, away, d = nearestEdge(in.ms, toward, away);
  if (d >= CLIFF_VIRTUAL_MM || toward <= 0.05f) return false;
  enter(ST_CLIFF_BACKOFF, in.ms);
  if (toward > 0.2f) push(MAN_BACK, (CLIFF_CLEAR_MM - d) / toward + 10 > 120 ? 120 : (CLIFF_CLEAR_MM - d) / toward + 10);
  float turn = wrapDeg(away + rndRange(-40, 40) - poseH * 180.0f / PI_F);
  if (fabsf(turn) < 20) turn = turn < 0 ? -20 : 20;
  push(MAN_TURN, turn);
  return true;
}

void startClean(uint32_t ms) {
  enter(ST_CLEAN_RANDOM, ms);
  randomUntil = ms + (uint32_t)rndRange(RANDOM_MIN_MS / 1000, RANDOM_MAX_MS / 1000) * 1000u;
}

// İleri sürüşte hız: önde engel yaklaştıkça yavaşla.
int cruise(int front) {
  if (front >= TOF_SLOW_MM) return CRUISE_SPEED;
  if (front <= TOF_OBSTACLE_MM) return SLOW_SPEED;
  return SLOW_SPEED + (CRUISE_SPEED - SLOW_SPEED) * (front - TOF_OBSTACLE_MM) / (TOF_SLOW_MM - TOF_OBSTACLE_MM);
}

// Sürüşte sıkışma: hız komutu var ama tekerlek ilerlemiyor.
bool stuck(const BehaviorInput& in, const BehaviorOutput& out) {
  bool driving = (out.motorL > 15 || out.motorL < -15) && (out.motorR > 15 || out.motorR < -15);
  if (!driving) {
    stuckSinceMs = 0;
    return false;
  }
  if (stuckSinceMs == 0 || fabsf(in.encLmm - stuckL) + fabsf(in.encRmm - stuckR) > STUCK_MM) {
    stuckSinceMs = in.ms;
    stuckL = in.encLmm;
    stuckR = in.encRmm;
    return false;
  }
  return in.ms - stuckSinceMs > STUCK_MS;
}

bool ledPattern(RobotState s, uint32_t ms) {
  switch (s) {
    case ST_IDLE: return ms % 2000 < 100;                 // kısa çakma, 2 s'de bir
    case ST_CLEAN_RANDOM:
    case ST_WALL_FOLLOW: return true;                     // sürekli yanar
    case ST_ESCAPE:
    case ST_CLIFF_BACKOFF: return ms % 200 < 100;         // hızlı yanıp söner
    case ST_LOW_BATTERY: return ms % 1000 < 500;          // yavaş yanıp söner
    case ST_STOP: {                                       // 3 kısa çakma, sonra ara
      uint32_t t = ms % 2000;
      return t < 900 && (t % 300) < 150;
    }
    default: return false;
  }
}

}  // namespace

void behaviorBegin(uint32_t seed) {
  rng = seed ? seed : 0x9E3779B9u;
  state = ST_IDLE;
  stopReason = STOP_NONE;
  stateMs = 0;
  qLen = qPos = 0;
  escapesTotal = cliffsTotal = 0;
  for (int i = 0; i < ESCAPE_LIMIT; i++) escapeTimes[i] = 0;
  escapeIdx = 0;
  poseX = poseY = poseH = 0;
  poseInit = false;
  for (int i = 0; i < MEM; i++) marks[i].used = false;
}

BehaviorOutput behaviorStep(const BehaviorInput& in) {
  BehaviorOutput out = { 0, 0, false, 0, 0, false };
  updatePose(in);
  bool running = state == ST_CLEAN_RANDOM || state == ST_WALL_FOLLOW || state == ST_ESCAPE || state == ST_CLIFF_BACKOFF;

  // 1. Kalıcı dur.
  if (state != ST_STOP && in.battery >= 2) {
    stopReason = STOP_BATTERY;
    enter(ST_STOP, in.ms);
  }
  if (state == ST_STOP) {
    out.motorsHard = true;
    out.led = ledPattern(state, in.ms);
    return out;
  }

  // 2. Durdur komutu.
  if (in.cmdStop && state != ST_IDLE && state != ST_LOW_BATTERY) {
    enter(ST_IDLE, in.ms);
    running = false;
  }

  // 3. Güvenlik önceliği: uçurum > tampon > düşük pil.
  if (running) {
    bool cliff = in.cliffL || in.cliffR;
    bool cliffBacking = state == ST_CLIFF_BACKOFF && qPos == 0;
    if (cliff && !cliffBacking) {
      startCliff(in, state == ST_CLIFF_BACKOFF);
      out.motorsHard = true;
      out.led = ledPattern(state, in.ms);
      if (state == ST_STOP) return out;
      out.fan = fanPctSet;
      out.brush = BRUSH_DEFAULT_PCT;
      return out;   // bu döngüde motorlar hemen durur; geri gitme sonraki döngüde başlar
    }
    bool escBacking = state == ST_ESCAPE && qPos == 0;
    if ((in.bumpL || in.bumpR) && state != ST_CLIFF_BACKOFF && !escBacking) {
      startEscape(in, in.bumpL && in.bumpR ? 0 : (in.bumpL ? 1 : -1));
    } else if (in.battery == 1) {
      enter(ST_LOW_BATTERY, in.ms);
    }
  }

  // 4. Durum işleri.
  bool timedOut = false;
  switch (state) {
    case ST_IDLE:
      if (in.cmdStart && in.battery == 0) startClean(in.ms);
      break;

    case ST_LOW_BATTERY:
      if (in.battery == 0) enter(ST_IDLE, in.ms);   // şarjdan sonra (geri dönüş payı battery modülünde)
      break;

    case ST_ESCAPE:
    case ST_CLIFF_BACKOFF:
      if (runQueue(in, out, timedOut)) {
        if (timedOut) startEscape(in, 0);
        else startClean(in.ms);
      }
      break;

    case ST_CLEAN_RANDOM: {
      if (qLen > 0) {                       // engel dönüşü sürüyor
        if (runQueue(in, out, timedOut)) {
          qLen = qPos = 0;
          if (timedOut) startEscape(in, 0);
        }
        break;
      }
      if (virtualCliff(in)) break;
      if (in.tofFront <= TOF_OBSTACLE_MM) {
        int dir = in.tofLeft >= in.tofRight ? 1 : -1;   // açık tarafa dön
        push(MAN_TURN, dir * rndRange(60, 150));
        break;
      }
      int sp = cruise(in.tofFront);
      out.motorL = out.motorR = sp;
      if (in.ms > randomUntil) {
        int near = TOF_WALL_MM * 2;
        if (in.tofLeft < near || in.tofRight < near) {
          wallSide = in.tofLeft <= in.tofRight ? 1 : -1;
          wallLostMs = 0;
          enter(ST_WALL_FOLLOW, in.ms);
        }
      }
      if (state == ST_CLEAN_RANDOM && stuck(in, out)) startEscape(in, 0);
      break;
    }

    case ST_WALL_FOLLOW: {
      if (qLen > 0) {                       // köşe dönüşü sürüyor
        if (runQueue(in, out, timedOut)) {
          qLen = qPos = 0;
          if (timedOut) startEscape(in, 0);
        }
        break;
      }
      if (in.ms - stateMs > WALL_TIME_MS) {
        startClean(in.ms);
        break;
      }
      if (virtualCliff(in)) break;
      if (in.tofFront <= TOF_OBSTACLE_MM) {
        push(MAN_TURN, -wallSide * rndRange(70, 100));   // duvardan uzağa dön
        break;
      }
      int side = wallSide > 0 ? in.tofLeft : in.tofRight;
      int base = cruise(in.tofFront);
      if (side > TOF_WALL_MM * 3) {         // duvar kayboldu: duvara doğru kavis çiz
        if (wallLostMs == 0) wallLostMs = in.ms;
        if (in.ms - wallLostMs > WALL_LOST_MS) {
          startClean(in.ms);
          break;
        }
        int slow = base * 4 / 10;
        out.motorL = wallSide > 0 ? slow : base;
        out.motorR = wallSide > 0 ? base : slow;
      } else {
        wallLostMs = 0;
        int steer = clampi((int)lroundf(WALL_KP * (side - TOF_WALL_MM)), -WALL_STEER_MAX, WALL_STEER_MAX);
        // steer > 0: duvar uzak, duvara doğru dön
        out.motorL = base - wallSide * steer;
        out.motorR = base + wallSide * steer;
      }
      if (stuck(in, out)) startEscape(in, 0);
      break;
    }

    default:
      break;
  }

  if (state == ST_CLEAN_RANDOM || state == ST_WALL_FOLLOW || state == ST_ESCAPE || state == ST_CLIFF_BACKOFF) {
    out.fan = fanPctSet;
    out.brush = BRUSH_DEFAULT_PCT;
  } else {
    out.motorL = out.motorR = 0;
  }
  if (state == ST_STOP) out.motorsHard = true;
  out.motorL = clampi(out.motorL, -100, 100);
  out.motorR = clampi(out.motorR, -100, 100);
  out.led = ledPattern(state, in.ms);
  return out;
}

RobotState behaviorState() { return state; }
StopReason behaviorStopReason() { return stopReason; }

const char* behaviorStateName(RobotState s) {
  static const char* N[] = { "IDLE", "CLEAN_RANDOM", "WALL_FOLLOW", "ESCAPE", "CLIFF_BACKOFF", "LOW_BATTERY", "STOP" };
  return s < ST_COUNT ? N[s] : "?";
}

void behaviorSetFan(int pct) { fanPctSet = clampi(pct, 0, 100); }
int behaviorFan() { return fanPctSet; }
uint32_t behaviorEscapes() { return escapesTotal; }
uint32_t behaviorCliffs() { return cliffsTotal; }
