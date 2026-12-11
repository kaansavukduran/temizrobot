// config.h · Örümcek Temizlik Robotu · tüm pin ve eşik değerleri
//
// Bu dosya tek kaynaktır (PLAN.md B5 ve B6). Başka dosyada pin numarası yazma.
// Ana program (firmware/robot) ve tüm test programları (firmware/tests/<modül>) bu dosyayı kullanır.
// Okuyucu sadece "AYARLANABİLİR" bölümündeki sayıları değiştirir. Pin numaralarını değiştirme.
//
// Kart: ESP32 DevKit V1 (board = esp32doit-devkit-v1).

#pragma once

// ---------------------------------------------------------------------------
// PİN HARİTASI (B5). DEĞİŞTİRME.
// ---------------------------------------------------------------------------

// Motor sürücü TB6612FNG (P02). STBY pini 3V3'e sabit bağlıdır.
#define PIN_MOTOR_L_IN1   25   // AIN1, sol motor
#define PIN_MOTOR_L_IN2   26   // AIN2, sol motor
#define PIN_MOTOR_L_PWM   27   // PWMA, sol motor hızı
#define PIN_MOTOR_R_IN1   14   // BIN1, sağ motor
#define PIN_MOTOR_R_IN2   13   // BIN2, sağ motor
#define PIN_MOTOR_R_PWM   23   // PWMB, sağ motor hızı

// Enkoderler (P03). Sadece giriş pinleri, iç pull-up yok (açık soru S2).
#define PIN_ENC_L_A       34   // sol enkoder A
#define PIN_ENC_R_A       36   // sağ enkoder A (VP)

// Uçurum sensörleri TCRT5000 (P07), DO çıkışı. Sadece giriş pinleri.
#define PIN_CLIFF_L       35   // sol uçurum
#define PIN_CLIFF_R       39   // sağ uçurum (VN)

// Pil voltajı: 100 kΩ / 33 kΩ bölücü, ADC1.
#define PIN_BATTERY       32

// I2C: VL53L0X ×3 (P06) ve isteğe bağlı PCA9685.
#define PIN_I2C_SDA       21
#define PIN_I2C_SCL       22

// VL53L0X XSHUT pinleri ve I2C adresleri (AŞAMA 9).
#define PIN_TOF_FRONT_XSHUT 16
#define PIN_TOF_LEFT_XSHUT  17
#define PIN_TOF_RIGHT_XSHUT 4
#define TOF_FRONT_ADDR    0x30
#define TOF_LEFT_ADDR     0x31
#define TOF_RIGHT_ADDR    0x32

// Tampon switch'leri (P08). INPUT_PULLUP, basınca GND'ye kapanır.
#define PIN_BUMPER_L      18
#define PIN_BUMPER_R      19

// MOSFET kapıları (P20). 100 Ω seri, 10 kΩ GND'ye.
#define PIN_FAN           33
#define PIN_BRUSH         5

// Kart üstündeki parçalar.
#define PIN_BUTTON        0    // BOOT düğmesi = Başlat/Durdur
#define PIN_LED           2    // kart LED'i = durum

// ---------------------------------------------------------------------------
// SABİT DEĞERLER (B4, B6). DEĞİŞTİRME.
// ---------------------------------------------------------------------------

#define SERIAL_BAUD       115200   // seri ekran hızı (platformio.ini monitor_speed ile aynı)
#define BATTERY_R_TOP     100000.0f  // bölücü üst direnç, Ω (VBAT tarafı)
#define BATTERY_R_BOTTOM  33000.0f   // bölücü alt direnç, Ω (GND tarafı)
#define BATTERY_STOP_V    10.5f    // bu değerin altında robot durur ve uyarır
#define BATTERY_CUTOFF_V  9.9f     // bu değerin altında motorlar kapanır

// ---------------------------------------------------------------------------
// AYARLANABİLİR. Rehber bir değeri değiştirmeni isterse sadece burayı düzenle.
// ---------------------------------------------------------------------------

#define BLINK_PERIOD_MS   500      // blink testi: LED'in açık ve kapalı kalma süresi, ms

// Tekerlek motorları (AŞAMA 7).
#define MOTOR_PWM_FREQ    20000    // PWM frekansı, Hz. 20 kHz insan kulağının duyma sınırının üstündedir.
#define MOTOR_PWM_BITS    8        // PWM çözünürlüğü: 8 bit = 0–255 adım. DEĞİŞTİRME.
#define MOTOR_PWM_MAX     200      // PWM tavanı, 0–255. Hız komutu %100 iken motora giden en büyük değer.
#define MOTOR_RAMP_STEP   8        // hız her 10 ms'de en çok bu kadar değişir. Ani akım darbesini önler.
#define MOTOR_L_INVERT    0        // sol motor ters dönüyorsa 1 yap
#define MOTOR_R_INVERT    0        // sağ motor ters dönüyorsa 1 yap
#define MOTOR_TEST_SPEED  60       // motor testi hızı, % (0–100)
#define MOTOR_TEST_STEP_MS 2000    // motor testi: her hareketin süresi, ms

// Enkoderler ve düz gitme (AŞAMA 8).
#define ENC_PULSES_PER_REV 700     // tekerlek turu başına A sinyali darbesi. Kalibrasyonla ölç (Adım 8.4). DOĞRULANMADI.
#define WHEEL_DIAMETER_MM 43.0f    // tekerlek çapı, mm. Kumpasla veya cetvelle ölç.
#define WHEEL_BASE_MM     222.0f   // iki tekerleğin orta çizgileri arası, mm (AŞAMA 13 gövdesi). Dönüş hesabında kullanılır.
#define STRAIGHT_KP       0.15f    // düz gitme düzeltme katsayısı: sol-sağ darbe farkı başına hız yüzdesi
#define STRAIGHT_SPEED    50       // düz gitme testi hızı, %
#define STRAIGHT_TEST_MM  2000     // düz gitme testi mesafesi, mm

// Mesafe sensörleri VL53L0X (AŞAMA 9).
#define TOF_TIMING_US     33000    // bir ölçümün süresi, µs. 33000 = varsayılan doğruluk. Kısaltma.
#define TOF_TIMEOUT_MS    100      // sensör bu sürede cevap vermezse ölçüm geçersiz sayılır, ms
#define TOF_MAX_MM        1200     // bu değerin üstü "engel yok" sayılır, mm
#define TOF_OBSTACLE_MM   150      // ön sensör bu değerin altını görürse engel var, mm
#define TOF_WALL_MM       80       // duvar takibinde yan sensörün hedef uzaklığı, mm
#define TOF_XSHUT_DRIVE   0        // 0 = XSHUT pinini bırak (modüldeki direnç yükseltir). Sensör açılmazsa 1 yap. DOĞRULANMADI.
#define I2C_FREQ_HZ       400000   // I2C saat hızı, Hz. Kablolar uzunsa 100000 yap.

// Uçurum sensörleri TCRT5000 ve tampon switch'leri (AŞAMA 10).
#define CLIFF_ACTIVE_HIGH 1        // 1 = DO pini HIGH iken uçurum (zemin yansıtmıyor). Test ters gösterirse 0 yap. DOĞRULANMADI.
#define CLIFF_CONFIRM_MS  15       // uçurum bu süre boyunca sürerse kabul edilir, ms. Tek parazit darbesini eler.
#define BUMPER_DEBOUNCE_MS 30      // tampon switch'i sıçrama süresi, ms. Bu süreden kısa değişim yok sayılır.
#define CLIFF_BACKOFF_MM  60       // uçurumda robot bu kadar geri gider (AŞAMA 15), mm
#define BUMPER_BACKOFF_MM 40       // çarpmada robot bu kadar geri gider (AŞAMA 15), mm

// Pil ölçümü (AŞAMA 11). Bölücü değerleri yukarıda (BATTERY_R_TOP, BATTERY_R_BOTTOM).
#define BATTERY_CAL_GAIN  1.000f   // düzeltme katsayısı. Adım 11.4 ile bul. Örnek: 1.012
#define BATTERY_CAL_OFFSET_V 0.00f // düzeltme kayması, V. İki noktalı ayar kullanırsan yaz. Yoksa 0.
#define BATTERY_SAMPLES   32       // bir ölçümde alınan ADC örneği sayısı (ortalama gürültüyü azaltır)
#define BATTERY_FILTER    0.15f    // yumuşatma: 0–1. Küçük = daha sakin, daha yavaş.
#define BATTERY_CONFIRM_MS 3000    // eşik altında bu süre kalırsa durum değişir, ms. Motor kalkışındaki kısa düşüş sayılmaz.
#define BATTERY_HYST_V    0.20f    // geri dönüş payı, V. Pil 10,5 V altına inip 10,7 V üstüne çıkmadan "normal" olmaz.

// Fan ve yan fırça (AŞAMA 12). MOSFET kapıları: PIN_FAN (GPIO33), PIN_BRUSH (GPIO5).
#define FAN_PWM_FREQ      250      // fan PWM frekansı, Hz. Fırçasız fanın iç devresi yüksek frekansı sevmez (ÖNERİ). DOĞRULANMADI.
#define BRUSH_PWM_FREQ    1000     // fırça motoru PWM frekansı, Hz
#define CLEAN_PWM_BITS    10       // PWM çözünürlüğü: 10 bit = 0–1023 adım. DEĞİŞTİRME.
#define FAN_MIN_PCT       35       // fan bu yüzdenin altında dönmeyebilir. Daha düşük komut 0 sayılır. Adım 12.4 ile ölç.
#define BRUSH_MIN_PCT     25       // fırça motoru için aynı sınır
#define CLEAN_KICK_MS     300      // duran motor çalışırken bu süre tam güç alır (ilk itme), ms
#define CLEAN_RAMP_PCT_S  100      // güç en çok saniyede bu kadar yüzde değişir. Ani akımı ve resetlenmeyi önler.
#define FAN_DEFAULT_PCT   80       // temizlikte fan gücü, %. Web sayfası değiştirir (AŞAMA 16).
#define BRUSH_DEFAULT_PCT 60       // temizlikte fırça gücü, %

// Davranış (AŞAMA 15). Hız birimi: %, mesafe: mm, süre: ms.
#define CRUISE_SPEED      45       // engel yokken ileri hız, %
#define SLOW_SPEED        25       // engele yaklaşınca en düşük hız, %
#define TOF_SLOW_MM       350      // ön sensör bu değerin altını görünce yavaşlamaya başla, mm
#define TURN_SPEED        35       // yerinde dönüş hızı, %
#define BACK_SPEED        30       // geri gitme hızı, %
#define RANDOM_MIN_MS     20000    // rastgele dolaşmanın en kısa süresi; sonra duvar aranır, ms
#define RANDOM_MAX_MS     40000    // rastgele dolaşmanın en uzun süresi, ms
#define WALL_TIME_MS      20000    // duvar takibi bu kadar sürer, sonra rastgele dolaşmaya döner, ms
#define WALL_LOST_MS      2500     // duvar bu süre görünmezse duvar takibi biter, ms
#define WALL_KP           0.15f    // duvar takibi düzeltme katsayısı: hedeften mm sapma başına hız farkı, %
#define WALL_STEER_MAX    15       // duvar takibinde en büyük hız farkı, %
#define STUCK_MS          1500     // tekerlek bu süre ilerlemezse sıkışma sayılır, ms
#define STUCK_MM          10       // bu süre içinde gereken en az yol (iki tekerlek toplamı), mm
#define MANEUVER_TIMEOUT_MS 4000   // geri gitme veya dönüş bu sürede bitmezse sıkışma sayılır, ms
#define ESCAPE_LIMIT      10       // ESCAPE_WINDOW_MS içinde bu kadar kurtulma denemesi olursa robot durur
#define ESCAPE_WINDOW_MS  30000    // sıkışma penceresi, ms
#define CLIFF_RETRY_LIMIT 4        // uçurumdan bu kadar denemede çıkamazsa robot durur
#define BUTTON_DEBOUNCE_MS 40      // BOOT düğmesi sıçrama süresi, ms
#define STATUS_PERIOD_MS  1000     // seri ekrana durum satırı yazma aralığı, ms
#define CLIFF_EYE_X_MM    80       // uçurum sensörü gözü: robot merkezinin önünde, mm (olculer.scad UCURUM). DEĞİŞTİRME.
#define CLIFF_EYE_Y_MM    98       // uçurum sensörü gözü: merkezin solunda/sağında, mm. DEĞİŞTİRME.
#define CLIFF_MEMORY_MS   120000   // uçurum kenarı bu süre hatırlanır, ms. Odometri zamanla kayar; uzatma.
#define CLIFF_CLEAR_MM    145      // yerinde dönmeden önce merkezin kenara en az uzaklığı, mm (tekerlek 111 mm yanda)
#define CLIFF_VIRTUAL_MM  150      // sürüşte merkez hatırlanan kenara bu kadar yaklaşırsa sanal uçurum, mm
#define CLIFF_EDGE_HALF_MM 400     // hatırlanan kenarın yarı boyu, mm

// Telefon kontrol sayfası (AŞAMA 16). Robot kendi Wi-Fi erişim noktasını açar. Sayfa: http://192.168.4.1
#define WIFI_AP_SSID      "Orumcek-Robot"  // Wi-Fi ağının adı. Telefonda bu ad görünür.
#define WIFI_AP_PASS      "temizlik2026"   // Wi-Fi şifresi. En az 8 karakter. İlk kullanımdan önce DEĞİŞTİR (docs/16, Adım 16.1).
#define WIFI_AP_CHANNEL   6                // Wi-Fi kanalı, 1–13. Evdeki modemle çakışırsa 1 veya 11 yap.
#define WIFI_MAX_CLIENTS  2                // aynı anda bağlanabilen telefon sayısı
#define WEB_PORT          80               // sayfa portu. DEĞİŞTİRME.

// İsteğe bağlı servo bacak (AŞAMA 17). PCA9685 servo kartı I2C hattındadır (SDA 21, SCL 22).
// Servolar ayrı 5 V 3 A buck ile beslenir. ESP32'nin 5 V hattını kullanma (PLAN.md AŞAMA 17).
#define PCA9685_ADDR      0x40     // PCA9685 adresi (A0–A5 köprüleri açık). VL53L0X adresleriyle (0x30–0x32) çakışmaz.
#define SERVO_FREQ_HZ     50       // servo sinyal frekansı, Hz. DEĞİŞTİRME.
#define SERVO_COUNT       2        // bağlı servo sayısı: kanal 0'dan başlar (en çok 6)
#define SERVO_MIN_US      500      // 0° darbe genişliği, µs. Servo sona dayanıp vızlıyorsa 600 yap.
#define SERVO_MAX_US      2400     // 180° darbe genişliği, µs. Servo sona dayanıp vızlıyorsa 2300 yap.
#define LEG_CENTER_DEG    90       // bacağın orta açısı, derece
#define LEG_WAVE_DEG      20       // sallanma genliği: ortadan ± bu kadar, derece
#define LEG_WAVE_MS       1500     // bir tam sallanma süresi, ms
