"""CuraEngine 5 ile çevrimdışı denetim. Geçici çıktıları yazıcıya göndermez.

python3 hardware/src/check-slices.py /usr/share/cura/resources
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]


def check_paths(file, part):
    """Sadece aşağıdaki sabit Cura profili için mutlak E ve mm kullanılır."""
    layers, printed = [], set()
    layer, last_e, count = -1, 0.0, None
    model, supports = set(), set()
    support = False
    with file.open() as lines:
        for line in lines:
            if line.startswith(";LAYER_COUNT:"):
                count = int(line.split(":")[1])
            elif line.startswith(";LAYER:"):
                layer = int(line.split(":")[1])
                layers.append(layer)
            elif line.startswith(";TYPE:"):
                support = line.startswith(";TYPE:SUPPORT")
            elif line.startswith("G92 E"):
                last_e = float(line.split()[1][1:])
            elif layer >= 0 and line.startswith("G1 ") and " E" in line:
                fields = {s[0]: float(s[1:]) for s in line.split(";")[0].split()[1:]}
                if fields["E"] > last_e and "X" in fields and "Y" in fields:
                    if not all(0.2 <= fields[k] <= 219.8 for k in ("X", "Y")):
                        raise ValueError(f"{file.name} tabla sınırında veya dışarıda")
                    printed.add(layer)
                    (supports if support else model).add(layer)
                last_e = fields["E"]
    if not count or layers != list(range(count)) or printed != set(layers) or not model:
        raise ValueError(f"{file.name} eksik veya boş katman")
    if abs(count * 0.2 - part["mm"][2]) > 0.41:
        raise ValueError(f"{file.name} baskı yüksekliği modelle uyuşmuyor")
    if part["support"] != "Yok" and not supports:
        raise ValueError(f"{file.name} destek oluşmadı")
    return count


def check_part(resources, part, folder):
    stl = ROOT / part["stl"]
    out = folder / (stl.stem + ".gcode")
    settings = dict(machine_width=220, machine_depth=220, machine_height=250,
                    machine_center_is_zero="false", center_object="true",
                    machine_nozzle_size=0.4, layer_height_0=0.2, layer_height=0.2,
                    material_diameter=1.75, adhesion_type="none",
                    magic_mesh_surface_mode="normal", infill_pattern="lines",
                    line_width=0.4, infill_line_width=0.4, bottom_layers=4, top_layers=4,
                    wall_line_count=part["walls"] or 3, infill_line_distance=40 / part["infill"])
    if part["support"] != "Yok":
        settings.update(support_enable="true", support_type="buildplate",
                        support_structure="tree" if "ağaç" in part["support"] else "normal")
    cmd = ["CuraEngine", "slice", "-m1", "-j", str(resources / "definitions/fdmprinter.def.json")]
    for key, value in settings.items():
        cmd.extend(["-s", f"{key}={value}"])
    paths = os.pathsep.join(str(resources / p) for p in ("definitions", "extruders"))
    run = subprocess.run(cmd + ["-l", str(stl), "-o", str(out)],
                         env={**os.environ, "CURA_ENGINE_SEARCH_PATH": paths},
                         capture_output=True, timeout=900)
    if run.returncode:
        raise RuntimeError(stl.name + " " + run.stderr.decode(errors="replace")[-500:])
    print(stl.name, check_paths(out, part), "katman", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("resources", type=Path)
    args = parser.parse_args()
    parts = json.loads((ROOT / "baski/katalog.json").read_text())
    with ZipFile(ROOT / "baski/paketler/tum.zip") as archive:
        for part in parts:
            path = ROOT / part["stl"]
            mesh = path.read_bytes()
            if sha256(mesh).hexdigest() != part["sha256"] or archive.read(path.name) != mesh:
                raise ValueError(path.name + " katalog ve paketle uyuşmuyor")
            with TemporaryDirectory() as folder:
                check_part(args.resources.resolve(), part, Path(folder))


if __name__ == "__main__":
    main()
