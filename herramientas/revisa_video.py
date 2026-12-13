"""Revisión automática de un vídeo: tirones (saltos bruscos dentro de una toma), congelados (cuadros idénticos seguidos)
y bordes negros abajo. Uso: python3 herramientas/revisa_video.py out/navidad_es_borrador.mp4 [--cierre 3092]"""
import argparse, re, subprocess, numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("--cierre", type=int, default=None, help="cuadro donde empieza la tarjeta final (se ignora)")
ap.add_argument("--src", default="src/videos/navidad/Navidad.tsx")
a = ap.parse_args()
W, H = 90, 160
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
n = len(fr); fin = a.cierre or n
cortes = {int(x) for x in re.findall(r"\n  T\((\d+), \"", open(a.src).read())}
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))           # d[i] = cambio del cuadro i al i+1
problemas = []
# congelados: 8 o más cuadros seguidos sin cambio
run = 0
for i in range(min(fin, n) - 1):
    run = run + 1 if d[i] < 0.12 else 0
    if run == 8: problemas.append(f"congelado desde el cuadro {i - 7}")
# tirones: un cambio mucho mayor que sus vecinos, que no sea un corte
for i in range(2, min(fin, n) - 3):
    if (i + 1) in cortes or i in cortes: continue
    vec = np.median(np.r_[d[i - 2:i], d[i + 1:i + 3]])
    if d[i] > max(4.0, 5 * vec): problemas.append(f"tirón en el cuadro {i + 1} (cambio {d[i]:.1f} frente a {vec:.1f})")
# bordes negros abajo
neg = [i for i in range(min(fin, n)) if fr[i, -2:, :].mean() < 6]
if neg: problemas.append(f"borde negro abajo en {len(neg)} cuadros, p. ej. {neg[:5]}")
print(f"{n} cuadros revisados")
print("\n".join(problemas) if problemas else "sin tirones, congelados ni bordes negros")
