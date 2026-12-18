// Especial de Navidad · «Cristo Redentor» (NeNeMaNé). Parte 1: del anuncio del Mesías al «Gloria».
// Mismo motor que la serie: fondos pintados (Nano Banana) en relieve con su mapa de profundidad, personajes de la serie
// con ropa de época, una toma ≈ cada 2 s, cada toma un acercamiento continuo y corte directo, subtítulos de una palabra.
// Voz de Martín (ES) + «Cristo Redentor»: el golpe fuerte de la canción cae en «nació Jesús».
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getInputProps, delayRender, continueRender, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import "@fontsource/montserrat/900.css";
import { Pen } from "../../motor3d/toon";
import { Pool, Actor, Fx, Stage, tier, light2D, blob } from "../../motor3d/troop";
import { TONE, CHAR } from "../../motor3d/shade";
import { NOINK } from "../../motor3d/ink";
import { IH, PH, Prof, cargaProf, mundo, profEn, mallaRelieve, camEncuadre, Encuadre } from "../../motor25d/relieve";
import { rotulo } from "../../motor25d/props";
import { muneco, Ropa, MunecoOpts, Gesto, Pose } from "../../motor25d/muneco";
import { burro, oveja, bebe, hoguera, pergamino, dormido, resplandor, mesa, puertaAbierta } from "../../motor25d/belen";
import { W, TINTA } from "../../motor2d/base";
import { MARIA, JOSE_J, GABRIEL_SH, ANGEL, AUG_B, ESCRIBA, SOLDADO, DUENO1, DUENO2, DUENA, PAST_VIEJO, PAST_JOVEN, PAST_DORMI, V1, V2, NINO1, NINA, ANCIANO, VENDEDOR, OVEJERO } from "./reparto";
// reparto aprobado por Ana: María embarazada desde el viaje; José con martillo en Nazaret y con bastón en el camino
const MARIA_EMB: Ropa = { ...MARIA, epoca: { ...MARIA.epoca, embarazada: true } };
const JOSE_V: Ropa = { ...JOSE_J, cayado: true, epoca: { ...JOSE_J.epoca, herramientas: false } };
const JOSE_B: Ropa = { ...JOSE_J, epoca: { ...JOSE_J.epoca, herramientas: false } };
const ANGELES: Ropa[] = [ANGEL("#5a3a22", 13), ANGEL("#2a1a12", 14, "#fdf6e4"), ANGEL("#c9602a", 15, "#f8f4ff", "#d8b8f0"), ANGEL("#e0c27a", 16, "#fbfaf5", "#9ac8e8"), ANGEL("#8a5a3a", 27, "#fff8ec", "#f2a7c3"), ANGEL("#3a2a1a", 28, "#f4f8ff", "#e8c35a")];
const PASTORES: Ropa[] = [PAST_VIEJO, PAST_JOVEN, PAST_DORMI];
const enCamino = (f: number) => (f >= 1945 && f < 2036) || (f >= 2255 && f < 2326);
import TL_ES from "../../../datos/navidad_es.json";
import BOCA_ES from "../../../datos/boca_navidad_es.json";

type TLt = typeof TL_ES;
const idioma = () => ((getInputProps() as { lang?: string }).lang === "en" ? "en" : "es");
const TL: TLt = TL_ES;
const FPS = 30, BPM = TL.bpm, BEAT = FPS * 60 / BPM;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
// quién habla en cada frase entre comillas (la boca sigue el volumen de la voz, con un cuadro de adelanto)
const HABLAN: [number, number, string][] = [[489, 701, "gabriel"], [734, 771, "maria"], [827, 1111, "gabriel"], [1148, 1176, "maria"], [1381, 1407, "gabriel"], [2705, 2832, "gabriel"], [2948, 3084, "angel"]];
const BOCA: number[] = BOCA_ES;
// boca por sílabas (como el lipsync de Rick): cambia cada 2 cuadros, con 1 cuadro de adelanto; la abertura sigue el volumen
const VOC = /[aeiouáéíóúü]+/g;
const silabas = (w: string) => { const t = w.toLowerCase().replace(/[^a-záéíóúüñ]/g, ""); const out: { on: string; v: string }[] = []; let last = 0; let m: RegExpExecArray | null;
  VOC.lastIndex = 0; while ((m = VOC.exec(t))) { out.push({ on: t.slice(last, m.index), v: m[0] }); last = m.index + m[0].length; } return out.length ? out : [{ on: t, v: "e" }]; };
type Boca = { forma: string; abre: number; acento: number };
const bocaEn = (f: number, key: string): Boca | null => {
  const h = HABLAN.find(([a, b, k]) => f >= a - 1 && f <= b + 2 && key.startsWith(k)); if (!h) return null;
  const fq = f - (f % 2) + 1, ps = TL.palabras;
  const w = ps.find((p) => fq >= p.a && fq < p.b);
  if (!w) { const sig = ps.find((p) => p.a > fq), prev = [...ps].reverse().find((p) => p.a <= f + 2), fr = prev ? (f + 2 - prev.a) / 10 : 1;
    return { forma: sig && sig.a - fq < 10 && fq < h[1] ? "rest" : "m", abre: 0.3, acento: fr > 0 && fr < 1 ? Math.sin(Math.PI * fr) ** 2 : 0 }; }
  const sy = silabas(w.t), n = sy.length, dur = (w.b - w.a) / n, k = Math.min(n - 1, Math.floor((fq - w.a) / dur)), t = (fq - w.a - k * dur) / dur;
  const on = sy[k].on, v = sy[k].v.replace(/[áà]/, "a").replace(/[éè]/, "e").replace(/[íì]/, "i").replace(/[óò]/, "o").replace(/[úùü]/, "u");
  const vol = BOCA[Math.min(BOCA.length - 1, f + 1)] ?? 0, abre = Math.round(Math.min(1, 0.45 + 0.75 * vol) * 3) / 3;
  let forma = v.includes("a") ? "a" : v[0] === "o" ? "o" : v[0] === "u" ? "u" : "e";
  if (t < 0.3 && /[mbp]$/.test(on)) forma = "m"; else if (t < 0.3 && /[fv]$/.test(on)) forma = "f"; else if (t > 0.85) forma = "rest";
  const fr = (f + 2 - w.a) / 10, acento = fr > 0 && fr < 1 ? Math.sin(Math.PI * fr) ** 2 : 0;
  return { forma, abre, acento };
};
// vida en las esperas: respiración y balanceo suaves, distintos en cada personaje (rotación sobre los pies)
const vida = (f: number, i: number, acento: number) => {
  const ph = hh(i, 21) * 6.28, ph2 = hh(i, 22) * 6.28, ph3 = hh(i, 23) * 6.28;
  const roll = 1.1 * Math.sin(6.283 * f / 71 + ph) + 0.6 * Math.sin(6.283 * f / 23 + ph2) + 1.4 * acento;
  const resp = 0.012 * Math.sin(6.283 * f / 46 + ph3) - 0.01 * acento;
  return { roll: THREE.MathUtils.degToRad(roll), sy: 1 + resp, sx: 1 - resp * 0.5 };
};
// parpadeos como Rick: cada 0,5-2,3 s, 4 cuadros (medio, cerrado, cerrado, medio)
const parpadeoEn = (f: number, i: number) => {
  let t = Math.floor(hh(i, 11) * 40);
  for (let k = 0; t <= f; k++) { if (f - t < 4) return f - t === 0 || f - t === 3 ? 0.5 : 1; t += 15 + Math.floor(hh(i * 31 + k, 5) * 54); }
  return 0;
};
// cámara como Rick: tras el corte se desliza con una curva suave de ida y vuelta (~24 cuadros), «aterriza» y sigue acercándose despacio
const sm5 = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * u * (u * (6 * u - 15) + 10); };
const curvaRick = (d: number) => (u: number) => { const n = u * d, g = Math.min(24, Math.max(14, d * 0.5)); return n < g ? 0.72 * sm5(n / g) : 0.72 + 0.28 * (n - g) / Math.max(1, d - g); };
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

// ---------------- luz de cada fondo ----------------
type Luz = { lit: [number, number, number]; shade: [number, number, number]; lift: [number, number, number]; tint: [number, number, number]; side: [number, number, number]; cs: number; sol: [number, number, number] };
const CALIDA: Luz = { lit: [1.3, 1.08, 0.82], shade: [0.34, 0.26, 0.24], lift: [0.08, 0.06, 0.05], tint: [1.0, 0.92, 0.8], side: [0.95, 0.85, 0.8], cs: 0.86, sol: [-0.4, 0.7, 0.6] };
const DIA: Luz = { lit: [1.3, 1.15, 0.95], shade: [0.42, 0.36, 0.34], lift: [0.1, 0.08, 0.07], tint: [1.0, 0.95, 0.86], side: [0.9, 0.88, 0.9], cs: 0.88, sol: [0.3, 0.8, 0.5] };
const NOCHE: Luz = { lit: [1.05, 1.0, 1.15], shade: [0.16, 0.16, 0.3], lift: [0.04, 0.04, 0.09], tint: [0.9, 0.9, 1.02], side: [1.0, 0.85, 0.65], cs: 0.8, sol: [0, 0.85, 0.5] };
const ATARDECER: Luz = { lit: [1.35, 1.0, 0.85], shade: [0.3, 0.2, 0.3], lift: [0.08, 0.05, 0.08], tint: [1.02, 0.88, 0.84], side: [1.0, 0.8, 0.7], cs: 0.84, sol: [0.6, 0.5, 0.5] };
const LUCES: Record<string, Luz> = {
  nazaret_casa: CALIDA, nazaret_sueno: CALIDA, establo: CALIDA, establo_puertas: CALIDA,
  nazaret_calle: DIA, nazaret_taller: DIA, roma: DIA, roma2: DIA,
  camino: ATARDECER, camino2: ATARDECER, camino3: ATARDECER, camino4: ATARDECER,
  belen: NOCHE, belen2: NOCHE, cielo: NOCHE, cielo2: NOCHE,
};

// ---------------- piezas ----------------
type Ctx = { f: number; u: number; prof: Prof };
type Persona = { t: "p"; key: string; r: Ropa; px: number; py: number; alto: number; m: MunecoOpts; i: number; dOv?: number; vuela?: boolean; espejo?: boolean };
type Obj = { t: "o"; key: string; cw: number; ch: number; draw: (p: Pen) => void; px: number; py: number; wpx: number; hpx: number; dOv?: number; soft?: boolean };
type Pieza = Persona | Obj;
type Toma = { a: number; fondo: string; A: Encuadre; B: Encuadre; piezas: (c: Ctx) => Pieza[]; filtro?: string };
const T = (a: number, fondo: string, A: Encuadre, B: Encuadre, piezas: (c: Ctx) => Pieza[] = () => [], filtro?: string): Toma => ({ a, fondo, A, B, piezas, filtro });

/** persona de pie en (px, py) del suelo; su altura se ajusta a la profundidad del punto */
const M = (c: Ctx, key: string, r: Ropa, px: number, py: number, base: number, m: MunecoOpts, i = 0, extra: Partial<Persona> = {}): Persona => {
  const d = extra.dOv ?? profEn(c.prof, Math.max(10, Math.min(1428, px)), Math.max(10, Math.min(2566, py)));
  return { t: "p", key, r, px, py, alto: base * (0.62 + 1.25 * d) / 0.679, m, i, ...extra };
};
/** persona con una altura fija en píxeles de la imagen (p. ej. dentro de una puerta) */
const Mfix = (c: Ctx, key: string, r: Ropa, px: number, py: number, alto: number, m: MunecoOpts, i: number, dOv: number): Persona => ({ t: "p", key, r, px, py, alto, m, i, dOv });
const O = (key: string, cw: number, ch: number, draw: (p: Pen) => void, px: number, py: number, wpx: number, hpx: number, dOv?: number, soft = false): Obj => ({ t: "o", key, cw, ch, draw, px, py, wpx, hpx, dOv, soft });
/** objeto apoyado en el suelo en (px, py): se coloca por su centro a la profundidad de ese punto */
const OS = (c: Ctx, key: string, cw: number, ch: number, draw: (p: Pen) => void, px: number, py: number, wpx: number, pie = 0.95) => {
  const hpx = wpx * ch / cw, d = profEn(c.prof, Math.max(10, Math.min(1428, px)), Math.max(10, Math.min(2566, py)));
  return O(key, cw, ch, draw, px, py - hpx * (pie - 0.5), wpx, hpx, d);
};
const fase = (c: Ctx, k = 1, off = 0) => ((c.f / (2 * BEAT)) * k + off) % 1;
const paso = (c: Ctx, vel = 1.1, off = 0) => ((c.f / FPS) * vel + off) % 1;
const aparece = (c: Ctx, f0: number, dur = 10) => sm((c.f - f0) / dur);
const brillo = (c: Ctx, key: string, px: number, py: number, w: number, d: number, fuerza = 1) => O(`${key}|${Math.floor(c.f / 2)}`, 800, 800, resplandor(c.f / FPS, fuerza), px, py, w, w, d, true);
const pop = (c: Ctx, f0: number) => sm((c.f - f0) / 6);
const rot = (c: Ctx, key: string, txt: string, col: string, f0: number, px: number, py: number, w: number, d: number) =>
  c.f >= f0 ? [O(key, txt.length <= 1 ? 256 : 512, 256, rotulo(txt, col), px, py, w * pop(c, f0), w * (txt.length <= 1 ? 1 : 0.5) * pop(c, f0), d)] : [];

// reparto en escena
const maria = (c: Ctx, px: number, py: number, m: MunecoOpts, base = 300, extra: Partial<Persona> = {}) => M(c, c.f >= 1882 ? "mariaE" : "maria", c.f >= 1882 ? MARIA_EMB : MARIA, px, py, base, m, 1, extra);
const jose = (c: Ctx, px: number, py: number, m: MunecoOpts, base = 320, extra: Partial<Persona> = {}) => M(c, enCamino(c.f) ? "joseV" : c.f >= 1882 ? "joseB" : "jose", enCamino(c.f) ? JOSE_V : c.f >= 1882 ? JOSE_B : JOSE_J, px, py, base, m, 2, extra);
const gabriel = (c: Ctx, px: number, py: number, m: MunecoOpts, f0: number, base = 330, extra: Partial<Persona> = {}) => {
  const k = aparece(c, f0, 12);
  return k <= 0.02 ? [] : [brillo(c, "brG", px, py - base * 0.55, base * 2.6 * k, (extra.dOv ?? profEn(c.prof, px, py)) - 0.01, 0.8 * k),
    M(c, "gabriel", GABRIEL_SH, px, py, base * (0.6 + 0.4 * k), { fase: fase(c, 0.5), ...m }, 3, extra)];
};
const burroP = (c: Ctx, px: number, py: number, w: number, anda: boolean, vel = 1.1, izq = false) => OS(c, `burro${izq ? 'i' : ''}|${anda ? Math.floor(c.f / 2) : 0}`, 700, 620, burro(anda ? paso(c, vel) : 0.1, anda, true, izq), px, py, w, 0.96);
const ovejaP = (c: Ctx, i: number, px: number, py: number, w: number) => OS(c, `oveja${i}|${Math.floor(c.f / 4) % 8}`, 480, 380, oveja(((c.f / 4) % 8) / 8 * 0.2, i % 3 === 1, i % 2 ? -1 : 1), px, py, w, 0.94);
const nino = (c: Ctx, px: number, py: number, w: number, d?: number) => O(`bebe|${Math.floor(c.f / 3)}`, 360, 240, bebe(c.f / FPS), px, py, w, w * 240 / 360, d ?? profEn(c.prof, px, py + 120) + 0.04);
const fuego = (c: Ctx, px: number, py: number, w: number) => OS(c, `fuego|${Math.floor(c.f / 2)}`, 300, 300, hoguera(c.f / FPS), px, py, w, 0.88);
// gente en grupitos, cada grupo haciendo algo (Ana: nada de filas)
const charlaBoca = (c: Ctx, k: number): MunecoOpts => { const on = Math.floor((c.f + k * 17) / 40) % 2 === 0, t = Math.floor(c.f / 4) + k;
  return on ? { habla: [0.4, 0.8, 0.3, 0.6][t % 4], bocaForma: ["a", "e", "m", "o"][t % 4] } : {}; };
const charla = (c: Ctx, id: string, x: number, y: number, base = 290) => [
  M(c, `${id}a`, V1, x - base * 0.42, y, base, { gesto: "sonrisa", giro: 0.6, mira: 1, ...charlaBoca(c, 0) }, 40 + id.length),
  M(c, `${id}b`, V2, x + base * 0.42, y + 6, base * 1.02, { gesto: Math.floor(c.f / 40) % 2 ? "risa" : "sonrisa", giro: -0.6, mira: -1, ...charlaBoca(c, 1) }, 41 + id.length)];
const mercado = (c: Ctx, id: string, x: number, y: number, base = 290) => [
  M(c, `${id}a`, ANCIANO, x - base * 0.45, y, base, { gesto: "duda", giro: 0.5, mira: 1 }, 42),
  M(c, `${id}b`, VENDEDOR, x + base * 0.4, y + 8, base * 1.04, { gesto: "sonrisa", giro: -0.4, mira: -1, ...charlaBoca(c, 2) }, 43)];
const ninos = (c: Ctx, id: string, x: number, y: number, base = 290) => { const v = Math.cos(c.f / 22);
  return [M(c, `${id}a`, NINO1, x + Math.sin(c.f / 22) * base * 0.5, y, base * 0.6, { gesto: "risa", pose: "anda", fase: paso(c, 1.6), giro: v > 0 ? 0.7 : -0.7, mira: v > 0 ? 1 : -1 }, 44),
    M(c, `${id}b`, NINA, x + base * 0.55, y + 10, base * 0.56, { gesto: "risa", pose: "brazosArriba", fase: fase(c, 1) }, 45)]; };
const conOveja = (c: Ctx, id: string, x: number, y: number, base = 290) => [
  M(c, `${id}a`, OVEJERO, x - base * 0.3, y, base, { gesto: "sonrisa", giro: 0.5, mira: 1 }, 46), ovejaP(c, 7, x + base * 0.45, y + 10, base * 0.85)];
const paseante = (c: Ctx, id: string, x0: number, y: number, dx: number, base = 290) =>
  M(c, id, DUENO2, x0 + c.u * dx, y, base, { gesto: "normal", pose: "anda", fase: paso(c), giro: dx > 0 ? 0.7 : -0.7, mira: dx > 0 ? 1 : -1 }, 47);
// el Mesías esperado: villanos mirando al horizonte
const SITIOS_CALLE: [number, number][] = [[1000, 1560], [420, 1640], [1260, 1780], [720, 1820], [240, 1990], [1060, 2060], [600, 2260]];
// el coro de ángeles en el cielo
const coro = (c: Ctx, f0: number, n = 12) => Array.from({ length: n }, (_, i) => {
  const k = aparece(c, f0 + i * 4, 10); if (k <= 0.02) return null;
  const col = i % 4, fila = Math.floor(i / 4), x = 260 + col * 300 + (fila % 2) * 150 + Math.sin(c.f / 30 + i) * 14, y = 640 + fila * 260 + Math.sin(c.f / 22 + i * 2) * 16;
  return M(c, `angel${i}`, ANGELES[i % ANGELES.length], x, y, 200 * (0.62 + 0.3 * k + (hh(i, 8) - 0.5) * 0.25), { gesto: (["risa", "sonrisa", "normal", "risa"] as Gesto[])[i % 4], habla: i % 4 === 2 ? 0.8 : undefined, bocaForma: i % 4 === 2 ? "o" : undefined, pose: (["brazosArriba", "brazosAbiertos", "manosJuntas", "brazosAbiertos"] as Pose[])[i % 4], fase: fase(c, 0.5, i * 0.17), giro: (hh(i, 7) - 0.5) }, 30 + i, { dOv: 0.08 + (i % 3) * 0.02, vuela: true });
}).filter(Boolean) as Persona[];
const pastores = (c: Ctx, m: (i: number) => MunecoOpts, base = 300) => [
  M(c, "pastor0", PASTORES[0], 470, 2180, base, m(0), 20), M(c, "pastor1", PASTORES[1], 820, 2290, base * 0.85, m(1), 21), M(c, "pastor2", PASTORES[2], 1120, 2170, base, m(2), 22)];
const rebano = (c: Ctx) => [ovejaP(c, 0, 250, 2380, 230), ovejaP(c, 1, 1250, 2420, 240), ovejaP(c, 2, 620, 2480, 250), ovejaP(c, 3, 1000, 2500, 230)];

// haz de luz que baja del cielo (suave, con motas que caen)
const rayoCielo = (t: number) => (p: Pen) => { const g = p.g;
  const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, "rgba(255,240,190,0.85)"); gr.addColorStop(0.7, "rgba(255,236,180,0.35)"); gr.addColorStop(1, "rgba(255,236,180,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(140, 0); g.lineTo(260, 0); g.lineTo(380, 1000); g.lineTo(20, 1000); g.closePath(); g.fill();
  for (let k = 0; k < 26; k++) { const x = 60 + ((k * 97) % 280), y = ((k * 131 + t * 90) % 1000); g.fillStyle = `rgba(255,250,220,${0.5 + 0.5 * Math.sin(t * 3 + k)})`; g.beginPath(); g.arc(x, y, 4 + (k % 3) * 2, 0, Math.PI * 2); g.fill(); } };
// ---------------- guion visual ----------------
// las frases y sus cuadros están en datos/navidad_es.json; los cortes caen justo antes de la palabra
const BEBE_EST: [number, number] = [930, 1345];
const TOMAS: Toma[] = [
  // ¿Por qué el niño más esperado de la historia nació en un establo, lejos de su casa?
  T(0, "establo", { x: 720, y: 1500, z: 1.0 }, { x: 860, y: 1420, z: 1.5 }, (c) => [nino(c, ...BEBE_EST, 270)]),
  T(73, "establo", { x: 880, y: 1380, z: 2.3 }, { x: 880, y: 1370, z: 3.0 }, (c) => [nino(c, ...BEBE_EST, 270)]),
  T(107, "nazaret_taller", { x: 1000, y: 1700, z: 1.6 }, { x: 1010, y: 1700, z: 1.95 }, (c) => [jose(c, 900, 1850, { gesto: "normal", pose: "martilla", fase: fase(c, 0.5), giro: 0.5, mira: 1 }), OS(c, "mesaJ", 560, 300, mesa, 1080, 1880, 380)]),
  // Hace más de dos mil años, todo un pueblo esperaba al Mesías, el rey que vendría a liberarlos.
  T(154, "nazaret_calle", { x: 760, y: 1560, z: 1.25 }, { x: 720, y: 1500, z: 1.0 }, (c) => [...charla(c, "ch", 430, 1700), ...mercado(c, "me", 1080, 1860), ...ninos(c, "ni", 640, 2280)]),

  T(225, "nazaret_calle", { x: 720, y: 1700, z: 1.5 }, { x: 720, y: 1690, z: 1.9 }, (c) => [M(c, "esp1", ANCIANO, 560, 2000, 290, { gesto: "sonrisa", giro: 0.4, mira: 1 }, 48), M(c, "esp2", V2, 880, 2010, 290, { gesto: "sonrisa", pose: "manosJuntas", giro: -0.4, mira: -1 }, 49)]),

  T(269, "cielo", { x: 720, y: 900, z: 1.3 }, { x: 720, y: 640, z: 2.1 }),
  // En Nazaret vivía una joven llamada María.
  T(327, "nazaret_calle", { x: 720, y: 1550, z: 1.25 }, { x: 760, y: 1640, z: 1.7 }, (c) => [maria(c, 560 + c.u * 140, 2120, { gesto: "sonrisa", pose: "anda", fase: paso(c, 1), giro: 0.7, mira: 1 })]),
  T(387, "nazaret_calle", { x: 700, y: 1500, z: 2.1 }, { x: 700, y: 1480, z: 2.5 }, (c) => [maria(c, 700, 2120, { gesto: "sonrisa", mira: 0.5 })]),
  // Un día, el ángel Gabriel se le apareció: «No temas, María.
  T(406, "nazaret_casa", { x: 720, y: 1700, z: 1.15 }, { x: 760, y: 1720, z: 1.45 }, (c) => [maria(c, 470, 2080, { gesto: c.f > 455 ? "sorpresa" : "normal", pose: "manosJuntas", mira: 1 }), ...gabriel(c, 1030, 2000, { gesto: "sonrisa", pose: "brazosAbiertos" }, 437)]),
  T(487, "nazaret_casa", { x: 1020, y: 1600, z: 2.4 }, { x: 1020, y: 1590, z: 2.9 }, (c) => [...gabriel(c, 1030, 2000, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0)]),
  // Darás a luz un hijo y le pondrás por nombre Jesús.
  T(522, "nazaret_casa", { x: 480, y: 1680, z: 2.6 }, { x: 480, y: 1670, z: 3.1 }, (c) => [maria(c, 470, 2080, { gesto: "sorpresa", pose: "manosJuntas", mira: 1, rubor: true })]),
  T(574, "nazaret_casa", { x: 1020, y: 1600, z: 2.7 }, { x: 1020, y: 1590, z: 3.2 }, (c) => [...gabriel(c, 1030, 2000, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0)]),
  // Será grande, y su reino no tendrá fin».
  T(619, "cielo2", { x: 720, y: 1000, z: 1.25 }, { x: 760, y: 640, z: 2.0 }),
  // María preguntó: «¿Cómo será eso?».
  T(708, "nazaret_casa", { x: 480, y: 1720, z: 2.3 }, { x: 480, y: 1710, z: 2.7 }, (c) => [maria(c, 470, 2080, { gesto: "duda", pose: "manosJuntas", mira: 1, inclina: -8 }), ...rot(c, "preg", "?", "#ffe14d", 734, 640, 1560, 150, 0.34)]),
  // Y el ángel le contestó: «La fuerza del Altísimo te cubrirá con su sombra; por eso el Santo que va a nacer será llamado Hijo de Dios.
  T(778, "nazaret_casa", { x: 740, y: 1720, z: 1.2 }, { x: 760, y: 1700, z: 1.5 }, (c) => [maria(c, 470, 2080, { gesto: "normal", pose: "manosJuntas", mira: 1 }), ...gabriel(c, 1030, 2000, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0)]),
  T(825, "nazaret_casa", { x: 480, y: 1660, z: 2.2 }, { x: 480, y: 1650, z: 2.9 }, (c) => [brillo(c, "brM", 470, 1650, 900 * (0.5 + 0.5 * aparece(c, 830, 40)), 0.33, 0.7), maria(c, 470, 2080, { gesto: "ojosCerrados", pose: "manosJuntas" })]),
  T(910, "nazaret_casa", { x: 1020, y: 1600, z: 2.5 }, { x: 1020, y: 1590, z: 3.0 }, (c) => [...gabriel(c, 1030, 2000, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0)]),
  // «será llamado Hijo de Dios»: María recogida y la luz del cielo bajando sobre ella (Ana: el pesebre vacío se quedaba en poca cosa)
  T(978, "nazaret_casa", { x: 480, y: 1520, z: 1.9 }, { x: 480, y: 1560, z: 2.4 }, (c) => [O(`rayo|${Math.floor(c.f / 2)}`, 400, 1000, rayoCielo(c.f / FPS), 470, 1350, 520, 1300, 0.36, true),
    brillo(c, "brM3", 470, 1700, 760, 0.34, 0.6), maria(c, 470, 2080, { gesto: c.f > 1000 ? "sonrisa" : "ojosCerrados", pose: "manosJuntas", rubor: c.f > 1000 })]),
  // Porque para Dios nada hay imposible».
  T(1036, "nazaret_casa", { x: 1020, y: 1620, z: 2.2 }, { x: 1020, y: 1600, z: 3.0 }, (c) => [...gabriel(c, 1030, 2000, { gesto: "risa", pose: "brazosAbiertos" }, 0)]),
  // Y María respondió: «Adelante».
  T(1118, "nazaret_casa", { x: 480, y: 1700, z: 2.2 }, { x: 480, y: 1680, z: 3.4 }, (c) => [brillo(c, "brM2", 470, 1650, 700, 0.33, 0.5), maria(c, 470, 2080, { gesto: c.f > 1146 ? "sonrisa" : "normal", pose: "manosJuntas", rubor: c.f > 1146 })]),
  // Estaba prometida con José, un carpintero.
  T(1183, "nazaret_taller", { x: 900, y: 1700, z: 1.3 }, { x: 960, y: 1720, z: 1.7 }, (c) => [jose(c, 1000, 2060, { gesto: "normal", pose: "sostiene", mira: 1 })]),
  T(1232, "nazaret_taller", { x: 1000, y: 1700, z: 2.6 }, { x: 1000, y: 1690, z: 3.1 }, (c) => [jose(c, 1000, 2060, { gesto: "sonrisa", pose: "sostiene" })]),
  // Él no entendía nada… hasta que en sueños un ángel le dijo: «No tengas miedo».
  T(1262, "nazaret_taller", { x: 940, y: 1640, z: 2.1 }, { x: 950, y: 1630, z: 2.5 }, (c) => [jose(c, 1000, 2060, { gesto: "duda", pose: "manosCabeza", sudor: true })]),
  T(1308, "nazaret_sueno", { x: 560, y: 1450, z: 1.4 }, { x: 560, y: 1460, z: 1.9 }, (c) => [O(`dorm|${Math.floor(c.f / 3)}`, 900, 420, dormido(c.f / FPS), 520, 1440, 760, 355, profEn(c.prof, 520, 1520) + 0.02)]),
  T(1339, "nazaret_sueno", { x: 760, y: 1600, z: 1.15 }, { x: 780, y: 1600, z: 1.4 }, (c) => [O(`dorm|${Math.floor(c.f / 3)}`, 900, 420, dormido(c.f / FPS), 520, 1440, 760, 355, profEn(c.prof, 520, 1520) + 0.02), ...gabriel(c, 1060, 1900, { gesto: "sonrisa", pose: "brazosAbiertos" }, 1345)]),
  T(1379, "nazaret_sueno", { x: 1060, y: 1520, z: 2.5 }, { x: 1060, y: 1510, z: 3.0 }, (c) => [...gabriel(c, 1060, 1900, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0)]),
  // Pero había un problema: los profetas habían anunciado que el Mesías nacería en Belén, la ciudad del rey David.
  T(1415, "nazaret_calle", { x: 700, y: 1700, z: 1.6 }, { x: 700, y: 1720, z: 2.0 }, (c) => [maria(c, 600, 2140, { gesto: "duda", mira: 1 }), jose(c, 820, 2150, { gesto: "duda", mira: -1, pose: "brazosCruzados" })]),
  T(1461, "nazaret_sueno", { x: 720, y: 1700, z: 1.5 }, { x: 720, y: 1700, z: 2.0 }, (c) => [O("perg", 420, 520, pergamino(10, "hebreo"), 720, 1700, 420, 520, profEn(c.prof, 720, 1900))]),
  T(1528, "camino", { x: 1000, y: 1100, z: 1.6 }, { x: 1000, y: 980, z: 2.6 }),
  // Y ellos vivían muy lejos, en Nazaret.
  T(1607, "camino2", { x: 1000, y: 1000, z: 2.6 }, { x: 720, y: 1350, z: 1.0 }),
  // Fíjate: en Roma, el emperador Augusto se empeñó en hacer un censo, y cada uno tenía que inscribirse en su ciudad.
  T(1685, "roma", { x: 860, y: 1250, z: 1.25 }, { x: 760, y: 1330, z: 1.0 }, (c) => [M(c, "augusto", AUG_B, 820, 2050, 330, { gesto: "chulo" }, 5)]),
  T(1719, "roma", { x: 820, y: 1660, z: 2.4 }, { x: 820, y: 1650, z: 2.9 }, (c) => [M(c, "augusto", AUG_B, 820, 2050, 330, { gesto: "chulo" }, 5)]),
  T(1753, "roma", { x: 960, y: 1720, z: 1.8 }, { x: 980, y: 1720, z: 2.2 }, (c) => [M(c, "augusto", AUG_B, 820, 2050, 330, { gesto: "dientes", pose: "senala" }, 5), O(`perg2|${Math.floor(c.u * 10)}`, 420, 520, pergamino(Math.floor(c.u * 10) + 1, "latin"), 1230, 1640, 280, 347, profEn(c.prof, 1230, 1760))]),
  T(1796, "nazaret_calle", { x: 760, y: 1700, z: 1.25 }, { x: 800, y: 1760, z: 1.6 }, (c) => [OS(c, "mesa", 560, 300, mesa, 1020, 1900, 420), O("perg3", 420, 520, pergamino(6, "latin"), 990, 1760, 110, 136, profEn(c.prof, 1000, 1910)),
    M(c, "escriba", ESCRIBA, 1150, 1820, 290, { gesto: "chulo", pose: "sostiene", giro: -0.5, mira: -1 }, 6), M(c, "soldado", SOLDADO, 1330, 1880, 300, { gesto: "enfado" }, 9),
    ...([[V1, 800, 1960], [ANCIANO, 600, 2070], [OVEJERO, 400, 2200], [V2, 230, 2350]] as [Ropa, number, number][]).map(([r, x, y], i) => M(c, `cola${i}`, r, x, y, 300, { gesto: (["duda", "normal", "triste", "sonrisa"] as Gesto[])[i], giro: 0.6, mira: 1, ...(i === 1 ? charlaBoca(c, 3) : {}) }, 50 + i))]),
  // Y José era de la familia de David.
  T(1882, "nazaret_calle", { x: 720, y: 1560, z: 2.2 }, { x: 720, y: 1550, z: 2.7 }, (c) => [jose(c, 720, 2100, { gesto: "chulo" }), ...rot(c, "corona", "♛", "#ffd23f", 1925, 720, 1430, 160, 0.4)]),
  // Así que tuvieron que ponerse en camino… hacia Belén.
  T(1945, "camino4", { x: 760, y: 1700, z: 1.8 }, { x: 720, y: 1800, z: 1.4 }, (c) => [burroP(c, 520 + c.u * 170, 2260 - c.u * 90, 560, true), jose(c, 800 + c.u * 170, 2220 - c.u * 90, { gesto: "normal", pose: "anda", fase: paso(c), giro: 0.7, mira: 1 }), maria(c, 420 + c.u * 170, 2280 - c.u * 90, { gesto: "normal", pose: "anda", fase: paso(c, 1.1, 0.4), giro: 0.7, mira: 1 })]),
  T(1989, "camino3", { x: 720, y: 1300, z: 1.0 }, { x: 740, y: 1240, z: 1.25 }, (c) => [burroP(c, 700 - c.u * 40, 1560 - c.u * 10, 110, true, 1.1, true), jose(c, 620 - c.u * 40, 1560 - c.u * 10, { pose: "anda", fase: paso(c), giro: -0.7, mira: -1 }, 90), maria(c, 780 - c.u * 40, 1570 - c.u * 10, { pose: "anda", fase: paso(c, 1.1, 0.4), giro: -0.7, mira: -1 }, 85)]),
  T(2011, "camino2", { x: 960, y: 1120, z: 1.7 }, { x: 975, y: 1050, z: 2.1 }),
  // Al llegar, Belén estaba llena.
  T(2036, "belen2", { x: 740, y: 1700, z: 1.25 }, { x: 720, y: 1650, z: 1.0 }, (c) => [...mercado(c, "bm", 1160, 1620), ...charla(c, "bc", 300, 1720), paseante(c, "bp", 760, 1900, 160), ...conOveja(c, "bo", 1080, 2200), ...ninos(c, "bn", 380, 2380)]),
  // Llamaron a una puerta. Y a otra. Y a otra.
  T(2098, "belen", { x: 420, y: 1500, z: 2.0 }, { x: 420, y: 1490, z: 2.4 }, (c) => [jose(c, 520, 1760, { gesto: "normal", pose: "llama", fase: fase(c, 2), giro: 0.6, mira: 1 }, 300, { espejo: true }), ...rot(c, "toc", "¡TOC TOC!", "#ffe14d", 2110, 380, 1250, 380, 0.3)]),
  T(2136, "belen2", { x: 380, y: 1450, z: 2.0 }, { x: 390, y: 1440, z: 2.4 }, (c) => [O("puerta2", 300, 540, puertaAbierta, 222, 1352, 172, 520, profEn(c.prof, 222, 1350)),
    Mfix(c, "casa1", DUENO1, 228, 1600, 400, { gesto: "triste", pose: "alto", fase: fase(c, 2), inclina: Math.sin(c.f / 3) * 10, giro: 0.6, mira: 1 }, 7, profEn(c.prof, 222, 1350) + 0.03),
    jose(c, 470, 1700, { gesto: "duda", mira: -1, giro: -0.6 }, 300)]),
  T(2161, "belen", { x: 380, y: 1450, z: 2.2 }, { x: 380, y: 1440, z: 2.6 }, (c) => [O("puerta1", 300, 540, puertaAbierta, 240, 1405, 186, 530, profEn(c.prof, 240, 1400)),
    Mfix(c, "casa2", DUENA, 246, 1660, 410, { gesto: "triste", pose: "alto", fase: fase(c, 2), inclina: Math.sin(c.f / 3) * 10, giro: 0.6, mira: 1 }, 8, profEn(c.prof, 240, 1400) + 0.03),
    jose(c, 500, 1760, { gesto: "triste", mira: -1, giro: -0.6 }, 300)]),
  // No había sitio para ellos en la posada.
  T(2187, "belen2", { x: 740, y: 1680, z: 1.65 }, { x: 720, y: 1650, z: 1.3 }, (c) => [burroP(c, 520, 2060, 540, false), maria(c, 760, 2030, { gesto: "triste" }), jose(c, 930, 2010, { gesto: "triste", mira: -1 })]),
  // Y aquella noche, en un establo, nació Jesús.
  T(2255, "establo_puertas", { x: 1000, y: 1520, z: 1.4 }, { x: 960, y: 1540, z: 1.75 }, (c) => [burroP(c, 1240 - c.u * 160, 1730, 460, true, 1.1, true), maria(c, 1060 - c.u * 160, 1740, { gesto: "normal", pose: "anda", fase: paso(c, 1.1, 0.4), giro: -0.6 }), jose(c, 1150 - c.u * 160, 1760, { gesto: "sonrisa", pose: "anda", fase: paso(c), giro: -0.6 })]),
  T(2326, "establo", { x: 880, y: 1440, z: 1.7 }, { x: 880, y: 1400, z: 2.3 }, (c) => [nino(c, ...BEBE_EST, 270), maria(c, 700, 1660, { gesto: "sonrisa", pose: "manosJuntas", mira: 1, rubor: true }, 290), jose(c, 1110, 1670, { gesto: "sonrisa", mira: -1 }, 310), burroP(c, 300, 1560, 300, false)]),
  // María lo envolvió en pañales y lo acostó en un pesebre.
  T(2354, "establo", { x: 620, y: 1360, z: 2.6 }, { x: 640, y: 1350, z: 3.1 }, (c) => [nino(c, ...BEBE_EST, 270), maria(c, 590, 1640, { gesto: "ojosCerrados", pose: "manosJuntas", rubor: true }, 290)]),
  T(2403, "establo", { x: 880, y: 1330, z: 3.0 }, { x: 880, y: 1325, z: 3.8 }, (c) => [nino(c, ...BEBE_EST, 270)]),
  // En el campo, unos pastores velaban su rebaño.
  T(2451, "cielo", { x: 740, y: 2080, z: 1.9 }, { x: 720, y: 2050, z: 1.6 }, (c) => [fuego(c, 760, 2330, 200), ...pastores(c, (i) => ({ gesto: i === 1 ? "ojosCerrados" : "normal", giro: [0.6, 0, -0.6][i] })), ...rebano(c)], "brightness(0.5) saturate(0.8) hue-rotate(-10deg)"),
  T(2497, "cielo", { x: 780, y: 1950, z: 1.7 }, { x: 780, y: 1950, z: 2.0 }, (c) => [fuego(c, 760, 2330, 200), ...pastores(c, (i) => ({ gesto: i === 1 ? "ojosCerrados" : "normal", giro: [0.6, 0, -0.6][i] }))], "brightness(0.55) saturate(0.8)"),
  // De repente, un ángel se les presentó, y se llenaron de miedo.
  T(2537, "cielo", { x: 720, y: 1550, z: 1.05 }, { x: 720, y: 1500, z: 1.3 }, (c) => [...gabriel(c, 720, 1500, { gesto: "sonrisa", pose: "brazosAbiertos" }, 2556, 360, { dOv: 0.25, vuela: true }), fuego(c, 760, 2330, 200), ...pastores(c, () => ({ gesto: c.f > 2575 ? "susto" : "normal", mira: 0 })), ...rebano(c)]),
  T(2600, "cielo", { x: 780, y: 1900, z: 1.7 }, { x: 780, y: 1890, z: 2.1 }, (c) => [fuego(c, 760, 2330, 200), ...pastores(c, (i) => ({ gesto: i === 1 ? "grito" : "susto", pose: i === 1 ? "manosCabeza" : "quieto", sudor: true }))]),
  // Pero el ángel les dijo: «No temáis: hoy, en la ciudad de David, os ha nacido un Salvador».
  T(2654, "cielo", { x: 720, y: 1250, z: 2.0 }, { x: 720, y: 1240, z: 2.5 }, (c) => [...gabriel(c, 720, 1500, { gesto: "sonrisa", pose: "brazosAbiertos" }, 0, 360, { dOv: 0.25, vuela: true })]),
  T(2732, "establo", { x: 880, y: 1340, z: 2.6 }, { x: 880, y: 1330, z: 3.3 }, (c) => [nino(c, ...BEBE_EST, 270)]),
  // Y de pronto, el cielo se llenó de ángeles que cantaban: «Gloria a Dios en el cielo, y en la tierra paz a los hombres de buena voluntad».
  T(2839, "cielo2", { x: 720, y: 1350, z: 1.25 }, { x: 720, y: 1430, z: 1.08 }, (c) => [...coro(c, 2846), ...pastores(c, () => ({ gesto: "sorpresa", pose: "quieto", mira: 0 }), 280)]),
  T(2946, "cielo2", { x: 720, y: 950, z: 1.7 }, { x: 720, y: 700, z: 2.3 }, (c) => [...coro(c, 0)]),
  T(2987, "cielo2", { x: 720, y: 1700, z: 1.6 }, { x: 720, y: 1500, z: 1.15 }, (c) => [...coro(c, 0), ...pastores(c, (i) => ({ gesto: "risa", pose: i === 1 ? "brazosArriba" : "manosJuntas", fase: fase(c, 0.5, i * 0.3), rubor: true }), 280)]),
  T(3042, "cielo2", { x: 720, y: 900, z: 1.35 }, { x: 720, y: 1300, z: 1.0 }, (c) => [...coro(c, 0)]),
];
export const TOTAL = TL.total;
const CIERRE = TL.cierre;

// ---------------- una toma en relieve ----------------
const Escena: React.FC<{ toma: Toma; d: number }> = ({ toma, d }) => {
  const f0 = useCurrentFrame(), f = f0 + toma.a, u = f0 / d;
  const { camera, scene, gl, invalidate } = useThree();
  const [prof, setProf] = React.useState<Prof | null>(null);
  const [tex, setTex] = React.useState<THREE.Texture | null>(null);
  const [h] = React.useState(() => delayRender("fondo " + toma.fondo));
  React.useEffect(() => {
    const tl = new Promise<THREE.Texture>((res) => new THREE.TextureLoader().load(staticFile(`fondos/${toma.fondo}.jpg`), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }));
    Promise.all([tl, cargaProf(staticFile(`fondos/${toma.fondo}_prof.png`))]).then(([t, p]) => { setTex(t); setProf(p); requestAnimationFrame(() => continueRender(h)); });
  }, [toma.fondo, h]);
  const mesh = useMemo(() => (prof && tex ? mallaRelieve(prof, tex) : null), [prof, tex]);
  const pool = useMemo(() => new Pool(), []), root = useMemo(() => new THREE.Group(), []);
  const actors = useMemo(() => [] as Actor[], []), fxs = useMemo(() => [] as Fx[], []);
  const luz = useMemo(() => { const g = new THREE.Group(); const s = new THREE.DirectionalLight("#ffffff", 2.4); s.position.set(-3, 6, 8); g.add(s, s.target, new THREE.HemisphereLight("#ffffff", "#806070", 0.4)); return g; }, []);
  const cam = camera as THREE.PerspectiveCamera, c = camEncuadre(toma.A, toma.B, u, f, curvaRick(d));
  cam.position.copy(c.pos); cam.lookAt(c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  if (prof) { // que nunca se vea el negro de fuera del fondo: el suelo cercano «se encoge» al acercar la cámara; si el borde entra en cuadro, subimos/movemos la cámara lo justo
    const bordes: [number, number][] = [[0.0005, 0.9995], [0.5, 0.9995], [0.9995, 0.9995], [0.0005, 0.0005], [0.5, 0.0005], [0.9995, 0.0005], [0.0005, 0.5], [0.9995, 0.5]];
    for (let it = 0; it < 4; it++) {
      let dy = 0, dx = 0; const th = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), asp = 1080 / 1920;
      for (const [bx, by] of bordes) {
        const wp = mundo(bx * 1438, by * 2576, prof).p, q = wp.clone().project(cam), zc = -wp.clone().applyMatrix4(cam.matrixWorldInverse).z, hgt = zc * th;
        if (by > 0.9 && q.y > -1) dy = Math.max(dy, (q.y + 1) * hgt);          // borde de abajo visible → subir
        if (by < 0.1 && q.y < 1) dy = Math.min(dy, (q.y - 1) * hgt);           // borde de arriba visible → bajar
        if (bx < 0.1 && q.x > -1) dx = Math.max(dx, (q.x + 1) * hgt * asp);    // borde izquierdo visible → mover a la derecha
        if (bx > 0.9 && q.x < 1) dx = Math.min(dx, (q.x - 1) * hgt * asp);     // borde derecho visible → mover a la izquierda
      }
      if (Math.abs(dy) < 1e-4 && Math.abs(dx) < 1e-4) break;
      cam.position.y += dy * 1.02; cam.position.x += dx * 1.02; cam.updateMatrixWorld();
    }
  }
  scene.background = new THREE.Color("#000");
  const Lz = LUCES[toma.fondo] ?? DIA;
  TONE.uLitCol.value.set(...Lz.lit); TONE.uShadeCol.value.set(...Lz.shade); TONE.uShadeLift.value.set(...Lz.lift);
  CHAR.uCharTint.value.set(...Lz.tint); CHAR.uCharShade.value = Lz.cs; CHAR.uSideTint.value.set(...Lz.side);
  if (prof) {
    const sunDir = new THREE.Vector3(...Lz.sol).normalize(), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); void light2D(sunDir, right);
    const st: Stage = { places: [], fx: [] };
    const ctx: Ctx = { f, u, prof };
    for (const p of toma.piezas(ctx)) {
      if (p.t === "p") {
        const w = mundo(p.px, p.py, prof, p.dOv), s = (p.alto / IH) * PH * w.k / 1.68, dist = cam.position.distanceTo(w.p);
        if (dist < 0.15) continue;
        const [tw, th, tk] = tier(dist / s * 0.9 * (cam.fov / 50));
        const mo: MunecoOpts = { parpadeo: parpadeoEn(f, p.i), ...p.m }; const bk = bocaEn(f, p.key); if (bk) { mo.habla = bk.abre; mo.bocaForma = bk.forma; }
        const vd = vida(f, p.i, bk ? bk.acento : 0);
        const ro = p.r, esp = !!p.espejo;
        st.places.push(Object.assign({ key: `${p.key}|${esp ? "e" : ""}${JSON.stringify(mo)}`, x: w.p.x, y: w.p.y, z: w.p.z, size: [tw, th, tk], scale: s,
          draw: (pp: Pen) => { if (esp) { pp.g.save(); pp.g.translate(600, 0); pp.g.scale(-1, 1); } muneco(pp, ro, mo); if (esp) pp.g.restore(); } }, { vd }) as unknown as Stage["places"][number]);
        if (!p.vuela) blob(st, sunDir, w.p.x, w.p.y, w.p.z, s * 1.1, 1.0);
      } else {
        const w = mundo(p.px, p.py, prof, p.dOv), k = PH / IH * w.k;
        st.fx.push({ key: p.key, cw: p.cw, ch: p.ch, draw: p.draw, x: w.p.x, y: w.p.y, z: w.p.z + 0.01, w: p.wpx * k, h: p.hpx * k, soft: p.soft });
      }
    }
    st.places.sort((a, b) => a.z - b.z);
    let ai = 0;
    for (const p of st.places) {
      while (actors.length <= ai) actors.push(new Actor(root));
      const a = actors[ai++], [w, hh2, k] = p.size, s = p.scale ?? 1;
      a.r = pool.req(p.key, w, hh2, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      const vd = (p as unknown as { vd?: { roll: number; sx: number; sy: number } }).vd;
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), vd ? vd.roll : 0); a.mesh.scale.set(s * (vd?.sx ?? 1), s * (vd?.sy ?? 1), s); a.mesh.renderOrder = 10 + ai;
    }
    for (let i = ai; i < actors.length; i++) actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of st.fx) {
      while (fxs.length <= fi) fxs.push(new Fx(root));
      const e = fxs[fi++]; e.r = pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else e.mesh.rotation.set(0, 0, 0);
      e.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < fxs.length; i++) fxs[i].mesh.visible = false;
    pool.flush(); for (let i = 0; i < ai; i++) actors[i].bind(); for (let i = 0; i < fi; i++) fxs[i].bind();
  }
  // cada cuadro espera a que la escena esté pintada antes de la captura (evita cuadros a medio dibujar o del cuadro anterior)
  React.useLayoutEffect(() => {
    const hd = delayRender("cuadro " + f); invalidate(); gl.render(scene, camera);
    requestAnimationFrame(() => { gl.render(scene, camera); requestAnimationFrame(() => continueRender(hd)); });
  });
  return (<>{mesh && <primitive object={mesh} />}<primitive object={root} /><primitive object={luz} /></>);
};

// ---------------- textos ----------------
const limpia = (s: string) => s.replace(/[.,:;«»…]+/g, "").replace(/^[¿¡]+/, "");
// nombres propios siempre con mayúscula; el resto en minúscula salvo lo que el guion ya escribe con mayúscula a mitad de frase
const PROPIOS = new Set(["maría", "josé", "dios", "david", "mesías", "belén", "nazaret", "roma", "augusto", "gabriel", "jesús", "altísimo", "santo", "salvador",
  "mary", "joseph", "god", "messiah", "bethlehem", "nazareth", "rome", "augustus", "jesus", "savior", "king", "most", "high"]);
const texto = (k: number) => {
  const ps = TL.palabras, w = limpia(ps[k].t), low = w.toLowerCase();
  if (low === "adelante") return "¡Adelante!";
  if (PROPIOS.has(low)) return w.charAt(0).toUpperCase() + w.slice(1);
  if (low === "hijo" && ps[k + 2] && limpia(ps[k + 2].t).toLowerCase() === "dios") return "Hijo";
  const prev = ps[k - 1]?.t ?? ".";
  const inicial = /[.?!»]$/.test(prev) || /^[«¿¡]/.test(ps[k].t);
  return inicial ? low : (w.charAt(0) === w.charAt(0).toUpperCase() && w.length > 1 && w.slice(1) === w.slice(1).toLowerCase() ? w : low);
};
const Palabra: React.FC<{ f: number }> = ({ f }) => {
  if (f >= CIERRE.a) return null;
  const ps = TL.palabras;
  let k = -1;
  for (let i = 0; i < ps.length; i++) if (f >= ps[i].a - 1) k = i;
  if (k < 0) return null;
  const p = ps[k], sig = ps[k + 1];
  if (!sig && f > p.b + 10) return null;
  const pp = interpolate(f - p.a, [-1, 2, 5], [0.8, 1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t = texto(k);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 1290, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${pp})`, fontFamily: "Montserrat", fontWeight: 900, fontSize: t.length > 11 ? 66 : 78, color: "#ffffff",
        WebkitTextStroke: `11px ${TINTA}`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.3)", letterSpacing: -0.5 }}>{t}</div>
    </div>
  );
};
const TXT = {
  es: { serie: "ESPECIAL DE NAVIDAD", titulo: "El niño más esperado", guarda: "Guárdala en Spotify", sigue: "y sigue a NeNeMaNé", prox: "Próximamente: los Reyes Magos y Herodes" },
  en: { serie: "CHRISTMAS SPECIAL", titulo: "The most awaited child", guarda: "Save it on Spotify", sigue: "& follow NeNeMaNé", prox: "Coming soon: the Wise Men and Herod" },
};
const Cierre: React.FC = () => {
  const f = useCurrentFrame(), beat = f / BEAT, pulso = Math.pow(1 - (beat % 1), 2), tx = TXT[idioma()];
  const entra = (k: number) => interpolate(f, [k, k + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const estrellas = Array.from({ length: 60 }, (_, i) => ({ x: hh(i, 1) * 1080, y: hh(i, 2) * 1920, r: 1.5 + hh(i, 3) * 3, a: 0.3 + 0.7 * Math.abs(Math.sin(f / 12 + i)) }));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #2a2a5a 0%, #0c0a22 70%)", alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {estrellas.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff6d0" opacity={s.a} />)}
        <g transform={`translate(540 330) scale(${1 + 0.05 * pulso})`}>
          <circle r={140} fill="rgba(255,226,140,0.18)" />
          <path d="M0 -110 L14 -14 L110 0 L14 14 L0 110 L-14 14 L-110 0 L-14 -14 Z" fill="#ffe9a0" stroke={TINTA} strokeWidth={6} />
        </g>
      </svg>
      <div style={{ marginTop: 160, fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", color: "#fff", WebkitTextStroke: `10px ${TINTA}`, paintOrder: "stroke fill" }}>
        <div style={{ fontSize: 46, letterSpacing: 8, color: "#ffe14d", opacity: entra(0) }}>{tx.serie}</div>
        <div style={{ fontSize: 72, marginTop: 20, opacity: entra(4), padding: "0 60px", lineHeight: 1.05 }}>{tx.titulo}</div>
        <div style={{ fontSize: 150, marginTop: 70, opacity: entra(10), transform: `scale(${1 + 0.04 * pulso})` }}>NeNeMaNé</div>
        <div style={{ fontSize: 52, marginTop: 10, opacity: entra(14), color: "#9ec5ff", WebkitTextStroke: `8px ${TINTA}` }}>nenemane.com</div>
        <div style={{ fontSize: 48, marginTop: 56, opacity: entra(18), color: "#ffd27a", letterSpacing: 2 }}>♪ Cristo Redentor</div>
        <div style={{ fontSize: 54, marginTop: 34, opacity: entra(24), color: "#7dff6a" }}>{tx.guarda}</div>
        <div style={{ fontSize: 46, marginTop: 6, opacity: entra(26), color: "#7dff6a" }}>{tx.sigue}</div>
        <div style={{ fontSize: 36, marginTop: 56, opacity: entra(34), color: "#ffffff", padding: "0 80px", lineHeight: 1.2 }}>{tx.prox}</div>
      </div>
    </AbsoluteFill>
  );
};

const dpr = () => (getInputProps() as { dpr?: number }).dpr;
export const Navidad: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = React.useState(() => delayRender("fuentes"));
  React.useEffect(() => { document.fonts.ready.then(() => continueRender(h)); }, [h]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "brightness(1.08) contrast(1.12) saturate(1.05)" }}>
      {TOMAS.map((tm, i) => {
        const b = TOMAS[i + 1]?.a ?? CIERRE.a;
        return (
          <Sequence key={i} from={tm.a} durationInFrames={b - tm.a}>
            <AbsoluteFill style={tm.filtro ? { filter: tm.filtro } : undefined}>
              <ThreeCanvas width={1080} height={1920} {...(dpr() ? { dpr: dpr() } : {})} flat linear={false} camera={{ fov: 50 }} gl={{ antialias: true, preserveDrawingBuffer: true }}><Escena toma={tm} d={b - tm.a} /></ThreeCanvas>
            </AbsoluteFill>
          </Sequence>
        );
      })}
      </AbsoluteFill>
      <Sequence from={CIERRE.a} durationInFrames={CIERRE.b - CIERRE.a}><Cierre /></Sequence>
      <Palabra f={f} />
      {!(getInputProps() as { mute?: boolean }).mute && <Audio src={staticFile(`mezcla_navidad_${idioma()}.wav`)} />}
    </AbsoluteFill>
  );
};
