"""Envolvente de la voz por cuadro (0..1) para mover las bocas de los personajes que hablan.
Uso: python3 herramientas/boca.py es|en  → datos/boca_navidad_<L>.json"""
import json, sys, numpy as np, soundfile as sf
L = sys.argv[1] if len(sys.argv) > 1 else "es"
tl = json.load(open(f"datos/navidad_{L}.json")); n = tl["total"]
x, sr = sf.read(f"public/voz_navidad_{L}.wav"); x = x.mean(1) if x.ndim > 1 else x
ret = 0.1  # la mezcla mete la voz con 100 ms de retraso
env = []
for f in range(n):
    a = int((f / 30 - ret) * sr); b = int(((f + 1) / 30 - ret) * sr)
    seg = x[max(0, a):max(0, b)]
    env.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
env = np.array(env); ref = np.percentile(env[env > 1e-4], 95)
env = np.clip(env / ref, 0, 1) ** 0.7
json.dump([round(float(v), 2) for v in env], open(f"datos/boca_navidad_{L}.json", "w"))
print("cuadros", n, "con voz", int((env > 0.15).sum()))
