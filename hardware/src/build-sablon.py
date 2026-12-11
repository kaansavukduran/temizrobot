#!/usr/bin/env python3
# AŞAMA 13 · Dekota kesim şablonları: 1:1 ölçek, A4 sayfalara bölünmüş PDF.
# Kullanım: python3 hardware/src/build-sablon.py
#   Girdi: hardware/stl/yerinde/taban-tam.stl ve ara-kat-tam.stl (önce: node hardware/src/build-cad.mjs)
#   Çıktı: hardware/templates/sablonlar.pdf
# Gerekli: OpenSCAD (kesit için), Python reportlab, DejaVu Sans fontu.
import math, os, re, subprocess, tempfile
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
YER = os.path.join(ROOT, "stl", "yerinde")
OUT = os.path.join(ROOT, "templates", "sablonlar.pdf")

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
pdfmetrics.registerFont(TTFont("DV", FONT))
pdfmetrics.registerFont(TTFont("DVB", FONT_B))

# [kod, ad, STL, kesit yüksekliği (mm), levha]
SABLONLAR = [
    ("G1", "Taban plakası", "taban-tam", 12.0, "4–5 mm dekota"),
    ("G2", "Ara kat", "ara-kat-tam", 63.5, "3 mm dekota"),
]

PW, PH = A4
KENAR = 12 * mm                  # yazıcının basamadığı kenar payı
ALAN_W, ALAN_H = PW - 2 * KENAR, PH - 2 * KENAR - 14 * mm   # alt şeritte sayfa etiketi
BINDIRME = 10 * mm               # komşu sayfalar bu kadar üst üste biner


def kesit(stl, z):
    """OpenSCAD ile STL'nin z yüksekliğindeki kesitini alır. Dönüş: kapalı çizgi listesi (mm, y yukarı)."""
    with tempfile.TemporaryDirectory() as d:
        scad, svg = os.path.join(d, "k.scad"), os.path.join(d, "k.svg")
        with open(scad, "w") as f:
            f.write(f'projection(cut = true) translate([0, 0, {-z}]) import("{os.path.join(YER, stl)}.stl");\n')
        subprocess.run(["openscad", "-o", svg, scad], check=True, capture_output=True)
        txt = open(svg).read()
    yollar = []
    for d_attr in re.findall(r'd="([^"]+)"', txt):
        for parca in re.split(r"[Mm]", d_attr):
            sayilar = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?(?:e-?\d+)?", parca)]
            if len(sayilar) >= 6:
                yollar.append([(sayilar[i], -sayilar[i + 1]) for i in range(0, len(sayilar) - 1, 2)])  # SVG y aşağı
    return yollar


def kutu(noktalar):
    xs, ys = [p[0] for p in noktalar], [p[1] for p in noktalar]
    return min(xs), min(ys), max(xs), max(ys)


def kapak(c, toplam):
    c.setFont("DVB", 18)
    c.drawString(KENAR, PH - KENAR - 10 * mm, "Örümcek Temizlik Robotu · Dekota kesim şablonları")
    c.setFont("DV", 10)
    satir = [
        "Bu dosya AŞAMA 13 için gövde plakalarının 1:1 kesim şablonudur.",
        "1. Yazdırırken ölçek olarak \"Gerçek boyut\" veya \"%100\" seç. \"Sayfaya sığdır\" seçme.",
        "2. Aşağıdaki kareyi cetvelle ölç. Kenarı 50 mm olmalı. Değilse yazdırma ayarını düzelt.",
        "3. Her şablonun sayfalarını etiket sırasıyla yan yana koy (A1, A2, B1 ...).",
        "4. Komşu sayfalar 10 mm üst üste biner. Çizgileri ve artı işaretlerini üst üste getir, bantla.",
        "5. Şablonu levhaya sprey yapıştırıcı veya bantla tuttur.",
        "6. Dış çizgiyi maket bıçağı ve çelik cetvelle kes. Kıvrımlarda bıçağı kısa adımlarla çek.",
        "7. Delik merkezlerini çivi ile işaretle. Delikleri yazılı çapta matkapla del.",
        "",
        "GÜVENLİK: Bıçağı kendinden uzağa çek. Eldiven kullan. Levhayı masaya sabitle.",
        "",
        "Şablonlar:",
    ]
    for kod, ad, _, _, levha in SABLONLAR:
        satir.append(f"   {kod} · {ad} · {levha}")
    satir += ["", f"Toplam {toplam} sayfa. Kaynak: hardware/src/build-sablon.py (OpenSCAD kesiti)."]
    y = PH - KENAR - 20 * mm
    for s in satir:
        c.drawString(KENAR, y, s)
        y -= 6 * mm
    # kalibrasyon karesi
    x0, y0 = KENAR, y - 60 * mm
    c.setLineWidth(0.6)
    c.rect(x0, y0, 50 * mm, 50 * mm)
    c.setFont("DV", 9)
    c.drawString(x0 + 55 * mm, y0 + 22 * mm, "Kalibrasyon karesi: 50 mm × 50 mm")
    c.showPage()


def sayfa_cerceve(c, etiket, kod, ad, ox, oy, sutun, satir_):
    c.setFont("DV", 8)
    c.drawString(KENAR, KENAR - 2 * mm, f"{kod} · {ad} · sayfa {etiket} · ölçek 1:1 · 10 mm bindirme")
    # 20 mm ölçek çizgisi
    c.setLineWidth(0.5)
    c.line(PW - KENAR - 20 * mm, KENAR - 1 * mm, PW - KENAR, KENAR - 1 * mm)
    c.drawRightString(PW - KENAR - 22 * mm, KENAR - 2 * mm, "20 mm")
    # basılabilir alan sınırı (ince gri)
    c.setStrokeGray(0.75)
    c.setDash(2, 2)
    c.rect(KENAR, KENAR + 8 * mm, ALAN_W, ALAN_H)
    c.setDash()
    c.setStrokeGray(0)


def sablon_sayfalari(c, kod, ad, yollar):
    x0, y0, x1, y1 = kutu([p for y in yollar for p in y])
    x0 -= 5; y0 -= 5; x1 += 5; y1 += 5            # mm
    adim_w = (ALAN_W - BINDIRME) / mm               # mm
    adim_h = (ALAN_H - BINDIRME) / mm
    n_sut = math.ceil((x1 - x0 - BINDIRME / mm) / adim_w)
    n_sat = math.ceil((y1 - y0 - BINDIRME / mm) / adim_h)
    # sayfa ızgarasını şeklin ortasına hizala: kenar sayfalar eşit pay alır
    fx = n_sut * adim_w + BINDIRME / mm - (x1 - x0)
    fy = n_sat * adim_h + BINDIRME / mm - (y1 - y0)
    x0 -= fx / 2; y1 += fy / 2
    for r in range(n_sat):
        for s in range(n_sut):
            etiket = f"{chr(65 + r)}{s + 1}"
            # bu sayfanın sol-üst köşesi (model mm)
            mx = x0 + s * adim_w
            my = y1 - r * adim_h
            sayfa_cerceve(c, etiket, kod, ad, mx, my, s, r)
            px0, py1 = KENAR, KENAR + 8 * mm + ALAN_H
            def P(x, y):
                return px0 + (x - mx) * mm, py1 - (my - y) * mm
            c.saveState()
            path = c.beginPath()
            path.rect(KENAR, KENAR + 8 * mm, ALAN_W, ALAN_H)
            c.clipPath(path, stroke=0, fill=0)
            c.setLineWidth(0.35)
            for yol in yollar:
                bx0, by0, bx1, by1 = kutu(yol)
                p = c.beginPath()
                p.moveTo(*P(*yol[0]))
                for q in yol[1:]:
                    p.lineTo(*P(*q))
                p.close()
                c.drawPath(p, stroke=1, fill=0)
                cap = max(bx1 - bx0, by1 - by0)
                if cap < 16 and abs((bx1 - bx0) - (by1 - by0)) < 0.6:   # yuvarlak delik: merkez ve çap
                    cx, cy = P((bx0 + bx1) / 2, (by0 + by1) / 2)
                    c.line(cx - 1.5 * mm, cy, cx + 1.5 * mm, cy)
                    c.line(cx, cy - 1.5 * mm, cx, cy + 1.5 * mm)
                    c.setFont("DV", 5.5)
                    c.drawString(cx + 1.2 * mm, cy + 1.2 * mm, f"⌀{cap:.1f}".replace(".", ","))
            # hizalama artıları: model ızgarasında her 100 mm (bindirme bölgesine de düşer)
            c.setLineWidth(0.3)
            gx = math.floor(mx / 100) * 100
            while gx < mx + ALAN_W / mm:
                gy = math.floor((my - ALAN_H / mm) / 100) * 100
                while gy < my:
                    ax, ay = P(gx, gy)
                    c.line(ax - 3 * mm, ay, ax + 3 * mm, ay)
                    c.line(ax, ay - 3 * mm, ax, ay + 3 * mm)
                    gy += 100
                gx += 100
            # robotun önü (+x) yönü
            ox, oy = P(0, 0)
            c.setFont("DV", 7)
            c.drawString(ox + 4 * mm, oy + 1 * mm, "merkez · ön → +x")
            c.restoreState()
            c.showPage()
    return n_sat * n_sut


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    kesitler = [(kod, ad, kesit(stl, z)) for kod, ad, stl, z, _ in SABLONLAR]
    # önce sayfa sayısını bul
    sayac = canvas.Canvas(os.devnull, pagesize=A4)
    toplam = 1 + sum(sablon_sayfalari(sayac, k, a, y) for k, a, y in kesitler)
    c = canvas.Canvas(OUT, pagesize=A4)
    c.setTitle("Örümcek Temizlik Robotu · dekota kesim şablonları")
    c.setAuthor("temizrobot")
    kapak(c, toplam)
    for k, a, y in kesitler:
        n = sablon_sayfalari(c, k, a, y)
        print(f"{k} {a}: {len(y)} çizgi, {n} sayfa")
    c.save()
    print(f"yazıldı: {os.path.relpath(OUT, os.path.join(ROOT, '..'))} ({toplam} sayfa)")


if __name__ == "__main__":
    main()
