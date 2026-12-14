"""Pasa motion_check.py (el revisor de cámara del kit de Rick) toma a toma sobre un vídeo terminado.
Uso: python3 herramientas/revisa_camara.py out/navidad_es_borrador.mp4"""
import os, re, shutil, subprocess, sys, json
vid = sys.argv[1]; src = open("src/videos/navidad/Navidad.tsx").read()
tl = json.load(open("datos/navidad_es.json"))
ini = sorted({int(x) for x in re.findall(r"\n  T\((\d+), \"", src)}) + [tl["cierre"]["a"]]
tmp = "out/_mc"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", "scale=270:480", "-start_number", "0", f"{tmp}/f%05d.png"], check=True)
malas = []
for a, b in zip(ini, ini[1:]):
    if b - a < 6: continue
    r = subprocess.run([sys.executable, "-I", "herramientas/motion_check.py", tmp, "--fps", "30", "--start", str(a), "--end", str(b - 1)], capture_output=True, text=True)
    lineas = [l for l in r.stdout.splitlines() if l.strip().startswith(("FIX", "check"))]
    if r.returncode: malas.append(a)
    if lineas: print(f"toma {a}-{b - 1}:", *lineas, sep="\n  ")
print(f"{len(ini) - 1} tomas · {len(malas)} con algo que arreglar: {malas}")
shutil.rmtree(tmp)
