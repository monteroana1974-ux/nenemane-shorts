"""Render por tomas con caché: cada toma se guarda en out/tomas/<huella>.mp4 y solo se vuelve a renderizar si cambia
su línea del guion visual, sus palabras, su boca, o el código común (motor, muñecos, dibujos).
Luego se pegan las tomas sin recodificar y se añade la mezcla.

Uso: python3 herramientas/render_tomas.py [es|en] [--dpr 0.6] [--solo 2036,2136] [--forzar]
"""
import argparse, hashlib, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("lang", nargs="?", default="es")
ap.add_argument("--dpr", type=float, default=0.6)
ap.add_argument("--forzar", action="store_true", help="renderizar todas aunque estén en caché")
ap.add_argument("--solo", default="", help="lista de cuadros de inicio de toma que se fuerzan")
ap.add_argument("--conc", type=int, default=1)  # con 2 pestañas el GL por software mezcla cuadros
a = ap.parse_args()
L = a.lang
COMP = "src/videos/navidad/Navidad.tsx"
src = open(COMP).read()
tl = json.load(open(f"datos/navidad_{L}.json"))
boca = json.load(open(f"datos/boca_navidad_{L}.json")) if os.path.exists(f"datos/boca_navidad_{L}.json") else []

# tomas en orden: (inicio, línea del guion)
lineas = [(int(m.group(1)), m.group(0)) for m in re.finditer(r"\n  T\((\d+), \"[^\n]*", src)]
ini, fin = src.index("const TOMAS: Toma[] = ["), src.index("];", src.index("const TOMAS: Toma[] = ["))
comun_tsx = src[:ini] + src[fin:]
cierre = tl["cierre"]
segs = []
for i, (s, lin) in enumerate(lineas):
    e = lineas[i + 1][0] if i + 1 < len(lineas) else cierre["a"]
    segs.append((s, e, lin))
segs.append((cierre["a"], cierre["b"], "CIERRE"))

# huella común: todo el código menos el bloque de tomas + fondos usados
h = hashlib.sha256()
for raiz, _, fs in sorted(os.walk("src")):
    for fn in sorted(fs):
        p = os.path.join(raiz, fn)
        if p == COMP or not fn.endswith((".ts", ".tsx")):
            continue
        h.update(p.encode()); h.update(open(p, "rb").read())
h.update(comun_tsx.encode()); h.update(f"dpr={a.dpr}|lang={L}".encode())
COMUN = h.hexdigest()

def huella(s, e, lin):
    k = hashlib.sha256(COMUN.encode())
    k.update(f"{s}-{e}|{lin}".encode())
    k.update(json.dumps([w for w in tl["palabras"] if w["a"] - 1 < e and w["b"] + 12 >= s]).encode())
    k.update(json.dumps(boca[s:e + 2]).encode())
    for fondo in re.findall(r'"([a-z0-9_]+)"', lin)[:1]:
        for ext in (".jpg", "_prof.png"):
            p = f"public/fondos/{fondo}{ext}"
            if os.path.exists(p):
                st = os.stat(p); k.update(f"{p}{st.st_size}{int(st.st_mtime)}".encode())
    return k.hexdigest()[:16]

os.makedirs("out/tomas", exist_ok=True)
solo = {int(x) for x in a.solo.split(",") if x}
falta = []
for s, e, lin in segs:
    f = f"out/tomas/{L}_{s:04d}_{huella(s, e, lin)}.mp4"
    if a.forzar or s in solo or not os.path.exists(f):
        falta.append((s, e, f))
print(f"{len(segs)} tomas · {len(falta)} por renderizar")

if falta:
    subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", "out/bundle"], check=True, stdout=subprocess.DEVNULL)
    props = json.dumps({"dpr": a.dpr, "mute": True, "lang": L})
    subprocess.run(["node", "herramientas/render_tramos.mjs", "out/bundle", "Navidad", props, str(a.conc)] + [f"{s}:{e - 1}:{f}" for s, e, f in falta], check=True)

# pegar
lista = "out/tomas/lista.txt"
with open(lista, "w") as fh:
    for s, e, lin in segs:
        fh.write(f"file '{os.path.abspath(f'out/tomas/{L}_{s:04d}_{huella(s, e, lin)}.mp4')}'\n")
video = f"out/navidad_{L}_video.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", video], check=True)
final = f"out/navidad_{L}_borrador.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", f"public/mezcla_navidad_{L}.wav", "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", final], check=True)
# limpiar tomas viejas que ya no se usan
usadas = {l.split("'")[1] for l in open(lista)}
for fn in os.listdir("out/tomas"):
    p = os.path.abspath(os.path.join("out/tomas", fn))
    if fn.startswith(f"{L}_") and fn.endswith(".mp4") and p not in usadas:
        os.remove(p)
print("listo:", final)
