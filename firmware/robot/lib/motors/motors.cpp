// motors · Tekerlek motorları modülü. Açıklama: motors.h

#include "motors.h"
#include "config.h"

// TB6612 doğruluk tablosu (bir motor için):
//   IN1=1, IN2=0 → ileri      IN1=0, IN2=1 → geri      IN1=0, IN2=0 → serbest dur
// Hız PWM pininden gelir: 0 = dur, en büyük değer = tam hız.

namespace {

struct Motor {
  uint8_t in1, in2, pwm;
  bool invert;
  int target;   // hedef hız, PWM birimi (-MOTOR_PWM_MAX..MOTOR_PWM_MAX)
  int now;      // şu anki hız, PWM birimi
};

Motor L = {PIN_MOTOR_L_IN1, PIN_MOTOR_L_IN2, PIN_MOTOR_L_PWM, MOTOR_L_INVERT != 0, 0, 0};
Motor R = {PIN_MOTOR_R_IN1, PIN_MOTOR_R_IN2, PIN_MOTOR_R_PWM, MOTOR_R_INVERT != 0, 0, 0};
uint32_t lastRamp = 0;

// ESP32 Arduino çekirdeği 3.x ve 2.x farklı PWM komutları kullanır. İki sürüm de derlenir.
#if ESP_ARDUINO_VERSION_MAJOR >= 3
void pwmAttach(uint8_t pin, uint8_t) { ledcAttach(pin, MOTOR_PWM_FREQ, MOTOR_PWM_BITS); }
void pwmWrite(uint8_t pin, uint8_t, uint32_t duty) { ledcWrite(pin, duty); }
#else
void pwmAttach(uint8_t pin, uint8_t ch) { ledcSetup(ch, MOTOR_PWM_FREQ, MOTOR_PWM_BITS); ledcAttachPin(pin, ch); }
void pwmWrite(uint8_t, uint8_t ch, uint32_t duty) { ledcWrite(ch, duty); }
#endif

const uint8_t CH_L = 0, CH_R = 1;  // sadece çekirdek 2.x kullanır

int clampPct(int v) { return v < -100 ? -100 : (v > 100 ? 100 : v); }
int pctToPwm(int pct) { return clampPct(pct) * MOTOR_PWM_MAX / 100; }

void apply(Motor &m, uint8_t ch) {
  int v = m.invert ? -m.now : m.now;
  if (v > 0) {
    digitalWrite(m.in1, HIGH);
    digitalWrite(m.in2, LOW);
  } else if (v < 0) {
    digitalWrite(m.in1, LOW);
    digitalWrite(m.in2, HIGH);
  } else {
    digitalWrite(m.in1, LOW);
    digitalWrite(m.in2, LOW);
  }
  pwmWrite(m.pwm, ch, (uint32_t)abs(v));
}

void ramp(Motor &m) {
  int d = m.target - m.now;
  if (d > MOTOR_RAMP_STEP) d = MOTOR_RAMP_STEP;
  if (d < -MOTOR_RAMP_STEP) d = -MOTOR_RAMP_STEP;
  m.now += d;
}

}  // namespace

void motorsBegin() {
  for (Motor *m : {&L, &R}) {
    pinMode(m->in1, OUTPUT);
    pinMode(m->in2, OUTPUT);
    digitalWrite(m->in1, LOW);
    digitalWrite(m->in2, LOW);
  }
  pwmAttach(L.pwm, CH_L);
  pwmAttach(R.pwm, CH_R);
  motorsStopNow();
}

void motorsSet(int left, int right) {
  L.target = pctToPwm(left);
  R.target = pctToPwm(right);
}

void motorsStop() { motorsSet(0, 0); }

void motorsStopNow() {
  L.target = L.now = 0;
  R.target = R.now = 0;
  apply(L, CH_L);
  apply(R, CH_R);
}

void motorsUpdate() {
  uint32_t t = millis();
  if (t - lastRamp < 10) return;
  lastRamp = t;
  ramp(L);
  ramp(R);
  apply(L, CH_L);
  apply(R, CH_R);
}

int motorsLeft() { return L.now * 100 / MOTOR_PWM_MAX; }
int motorsRight() { return R.now * 100 / MOTOR_PWM_MAX; }
