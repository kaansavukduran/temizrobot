"""Aynı kaynaklarla tekrar üretilebilen, klasörsüz baskı paketleri."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

for pack in json.load(sys.stdin):
    parts = pack["parts"]
    name = pack["name"]
    files = [Path(p["stl"]) for p in parts]
    if name == "cad":
        files = sorted(Path("hardware/cad").glob("*.scad"))
    if name == "dekota":
        files.append(Path("hardware/templates/sablonlar.pdf"))
    text = [
        f'Örümcek Temizlik Robotu v{pack["version"]} • {pack["title"]}',
        'https://kaansavukduran.github.io/temizrobot/baski/',
        'Birim mm. Her STL bir adet. Ölçek %100. Fiziksel baskı doğrulanmadı.',
        'Önce G8 göbek çapını ölç. 5 mm değilse CAD kaynağını uyarla.',
        'Filament başlangıç ayarı: 0,4 mm meme, 0,2 mm katman.',
        'Baskı ayarları öneridir. Katman önizlemesini kontrol et.',
    ]
    if name == "recine":
        text += ['Deneysel. Aşağıdaki dolgu ve yön yalnız filament içindir.',
                 'Reçine için üretici güvenlik bilgi formunu ve baskı rehberini oku.']
    if name == "dekota":
        text += ['PDF: A4, gerçek boyut, 50 mm kalibrasyon karesini ölç. G1 4 mm, G2 3 mm.']
    if name == "cad":
        text += ['OpenSCAD ile aynı klasörde aç. Baskı yönü için yerlesim=0.',
                 'Çeyrek ve yarım parçalarda parca=0 yalnız önizlemedir.']
    text += [f'{p["id"]}.stl | {p["name"]} | {p["mm"]} mm | {p["material"]} | %{p["infill"]} | duvar: {p["walls"] or "—"} | {p["face"]} | destek: {p["support"]} | 13.{p["step"]}' for p in parts]
    assets = {p.name: p.read_bytes() for p in files + [Path("baski/LISANS.txt")]}
    assets["OKU.txt"] = ("\n".join(text) + "\n").encode()
    path = Path("baski/paketler") / (name + ".zip")
    with ZipFile(path, "w") as z:
        for key, data in assets.items():
            z.writestr(ZipInfo(key), data, compress_type=ZIP_DEFLATED)
    with ZipFile(path) as z:
        assert z.namelist() == list(assets)
        for key, data in assets.items():
            assert z.read(key) == data
