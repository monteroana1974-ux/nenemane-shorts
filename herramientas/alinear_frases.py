"""Alinea frases del guion con las pausas de la voz (sin reconocimiento de voz).
Programación dinámica: cada frase termina en una pausa; coste = desajuste entre su duración hablada
y la esperada por sílabas + castigo a pausas largas dentro de una frase - premio a pausas largas al final.
Uso: python3 alinear_frases.py guion.txt voz.mp3 [salida.json]"""
import re, subprocess, sys, json
txt, voz = sys.argv[1], sys.argv[2]
L = [l for l in open(txt).read().split('\n') if l.strip()]
F = []
for l in L:
    F += [x.strip() for x in re.split(r'(?<=[.?»])\s+(?=[A-ZÁÉÍÓÚ¿«])', l) if x.strip()]
out = subprocess.run(["ffmpeg", "-i", voz, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
S = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]))
dur = float(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", out)[0][2]) + 60 * int(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", out)[0][1])
ESP = {"1987": 11}
def syl(t): return sum(ESP.get(w.lower(), max(1, len(re.findall(r"[aeiouáéíóúü]+", w.lower())))) for w in re.findall(r"\w+", t))
sy = [syl(f) for f in F]
# inicio y fin del habla
t0 = S[0][1] if S and S[0][0] < 0.05 else 0.0
tend = S[-1][0] if S and S[-1][1] > dur - 0.1 else dur
P = [p for p in S if p[0] > t0 + 0.1 and p[1] < tend - 0.05]   # pausas candidatas (internas)
def habla(a, b):   # tiempo hablado entre a y b descontando pausas
    return (b - a) - sum(max(0, min(b, q) - max(a, p)) for p, q in P)
r = sum(sy) / habla(t0, tend)
N, M = len(F), len(P)
INF = 1e18
# B[i][j]: frase i termina en la pausa j (j = M: fin del audio)
def ends(j): return (tend if j == M else P[j][0])
def starts(j): return (t0 if j < 0 else P[j][1])
def coste(i, ja, jb):
    a, b = starts(ja), ends(jb)
    if b <= a: return INF
    h = habla(a, b); e = sy[i] / r
    dentro = sum(q - p for p, q in P[ja + 1:jb]) if jb > ja + 1 else 0
    fin = (P[jb][1] - P[jb][0]) if jb < M else 0.5
    return (h - e) ** 2 / max(e, 0.5) * 4 + 0.6 * dentro - 1.2 * fin
D = [[INF] * (M + 1) for _ in range(N)]; A = [[-1] * (M + 1) for _ in range(N)]
for jb in range(M + 1):
    D[0][jb] = coste(0, -1, jb)
for i in range(1, N):
    for jb in range(M + 1):
        best, arg = INF, -1
        for ja in range(i - 1, jb):
            if D[i - 1][ja] < INF:
                c = D[i - 1][ja] + coste(i, ja, jb)
                if c < best: best, arg = c, ja
        D[i][jb], A[i][jb] = best, arg
# reconstruir
j = M; idx = []
for i in range(N - 1, -1, -1):
    idx.append(j); j = A[i][j]
idx = idx[::-1]
res = []; prev = -1
for i, j in enumerate(idx):
    a, b = starts(prev), ends(j); prev = j
    res.append({"frase": F[i], "a": round(a, 2), "b": round(b, 2)})
    print(f"{a:6.2f}-{b:6.2f}  {F[i][:70]}")
if len(sys.argv) > 3: json.dump(res, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
