"""Mezcla del especial de Navidad: voz recortada + «Cristo Redentor» con el golpe fuerte (349,6 s del tema) en «nació Jesús»
+ cortes limpios (sin soplos, como Rick). Uso: python3 mezcla_navidad.py es|en [--soplos]"""
import json, re, subprocess, sys, os, numpy as np, soundfile as sf
L = sys.argv[1] if len(sys.argv) > 1 else "es"
SR = 48000
tl = json.load(open(f"datos/navidad_{L}.json")); total = tl["total"] / 30
src = open("src/videos/navidad/Navidad.tsx").read()
cortes = sorted({int(x) for x in re.findall(r"\n  T\((\d+), \"", src)} - {0})
ta = next(t["a"] for t in tl["tomas"] if t["id"] == "nace")
naci = next(w["a"] for w in tl["palabras"] if w["a"] >= ta and re.sub(r"\W", "", w["t"].lower()) in ("nació", "born"))
DROP = naci / 30
rng = np.random.default_rng(5)
fx = np.zeros(int(total * SR) + SR)
def soplo(dur, f0, f1):
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); y1 = y2 = 0.0
    for i in range(n):
        f = f0 + (f1 - f0) * (i / n); r = 0.985; th = 2 * np.pi * f / SR
        yy = x[i] + 2 * r * np.cos(th) * y1 - r * r * y2; y2, y1 = y1, yy; y[i] = yy
    y = y * np.sin(np.pi * np.linspace(0, 1, n)) ** 2; return y / (np.max(np.abs(y)) + 1e-9)
for k, c in enumerate(cortes if "--soplos" in sys.argv else []):
    if abs(c / 30 - DROP) < 0.3: continue
    w = soplo(0.4, 400 + 200 * (k % 3), 1800 + 300 * (k % 2)) * 0.1
    i = int(max(0, c / 30 - 0.2) * SR); fx[i:i + len(w)] += w[: len(fx) - i]
sf.write(f"public/fx_navidad_{L}.wav", fx[: int(total * SR)], SR)
S = 349.6 - DROP
out = f"public/mezcla_navidad_{L}.wav"
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{S:.3f}", "-t", f"{total:.3f}", "-i", "public/cristo_redentor.wav", "-i", f"public/voz_navidad_{L}.wav", "-i", f"public/fx_navidad_{L}.wav", "-filter_complex",
  "[1:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-2:LRA=7,adelay=100|100,apad,asplit=2[voz][sc];"
  "[0:a]aresample=48000,volume=0.3[cama];[cama][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[duck];"
  f"[duck]volume='if(gt(t,{DROP:.3f}),1.5,0.9)*if(gt(t,{tl['finVoz']/30:.2f}),min(1+(t-{tl['finVoz']/30:.2f})*3,2.0),1)':eval=frame,afade=t=out:st={total-1.2:.2f}:d=1.2[d2];"
  "[2:a]aresample=48000,aformat=channel_layouts=stereo[fx];"
  f"[d2][voz][fx]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95,apad,atrim=0:{total:.3f}[m]", "-map", "[m]", "-ar", "48000", out]
subprocess.run(cmd, check=True)
o = subprocess.run(["ffmpeg", "-i", out, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
gain = -14 - float(json.loads(o[o.rindex("{"):])["input_i"])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89", out + ".tmp.wav"], check=True)
os.replace(out + ".tmp.wav", out)
print(f"inicio del tema {S:.2f} s · golpe en el cuadro {naci} · {len(cortes)} cortes · ganancia {gain:.1f} dB · total {total:.1f} s")
