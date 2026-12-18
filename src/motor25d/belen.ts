// Figuras del especial de Navidad que no son muñecos: burro, oveja, niño en pañales, hoguera, pergamino,
// José dormido y el resplandor de los ángeles. Mismo trazo que muneco.ts (tinta gruesa, sombra suave).
import { Pen } from "../motor3d/toon";

type P2 = [number, number];
const INK = "#16101c";
const two = Math.PI * 2;
const elp = (cx: number, cy: number, rx: number, ry: number, n = 40, a0 = 0, a1 = 360): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * i / n) * Math.PI) / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return o;
};
const forma = (p: Pen, pts: P2[], fill: string | CanvasGradient, ol = 8) => {
  const g = p.g; p.path(pts, true); g.fillStyle = fill; g.fill();
  if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
};
const sombra = (p: Pen, pts: P2[], w: number, h: number, alpha = 0.25) => p.clip(pts, () => {
  const g = p.g, [x0, y0] = pts.reduce((a, b) => [a[0] + b[0] / pts.length, a[1] + b[1] / pts.length], [0, 0]);
  const gr = g.createRadialGradient(x0 + 30, y0 + 30, 10, x0 + 30, y0 + 30, Math.max(w, h) * 0.8);
  gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.55, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(20,10,40,${alpha})`);
  g.fillStyle = gr; g.fillRect(0, 0, 2000, 2000);
});

/** Burro de perfil mirando a la derecha (700 x 620, patas en y = 600). anda: fase 0..1 del paso; carga: manta y alforjas */
export const burro = (fase: number, anda: boolean, carga = true, izq = false) => (p: Pen) => {
  const g = p.g, gris = "#8d8a86", claro = "#d9d4cc";
  if (izq) { g.translate(700, 0); g.scale(-1, 1); }
  g.translate(-50, 60); // la cabeza no se sale del lienzo (Ana: hocico cortado)
  const bob = anda ? Math.abs(Math.sin(two * fase)) * 6 : 0;
  // patas (las de atrás primero)
  const pata = (x: number, ph: number, oscuro: boolean) => {
    const sw = anda ? Math.sin(two * (fase + ph)) * 34 : 0, lift = anda ? Math.max(0, Math.sin(two * (fase + ph))) * 16 : 0;
    p.stroke([[x, 330 - bob], [x + sw * 0.5, 440], [x + sw, 520 - lift]], 22, oscuro ? "#6b6864" : gris);
    p.stroke([[x, 330 - bob], [x + sw * 0.5, 440], [x + sw, 520 - lift]], 4, INK);
    forma(p, elp(x + sw + 4, 528 - lift, 18, 12, 16), "#2a2624", 5);
  };
  pata(200, 0.5, true); pata(470, 0, true);
  // cola
  p.stroke([[150, 250 - bob], [118, 300 + Math.sin(two * fase) * 10], [112, 360]], 10, gris);
  forma(p, elp(112, 372, 14, 22, 16), "#3a3532", 5);
  // cuerpo
  const cuerpo = elp(330, 270 - bob, 200, 105, 48);
  forma(p, cuerpo, gris, 9);
  p.clip(cuerpo, () => { g.fillStyle = claro; g.beginPath(); g.ellipse(340, 350 - bob, 170, 60, 0, 0, two); g.fill(); });
  sombra(p, cuerpo, 400, 210, 0.3); p.poly(cuerpo, null, 9);
  if (carga) { // manta y alforjas
    forma(p, [[250, 180 - bob], [430, 180 - bob], [450, 320 - bob], [230, 320 - bob]], "#b0402f", 7);
    g.fillStyle = "#e8c35a"; for (let k = 0; k < 6; k++) g.fillRect(240 + k * 36, 300 - bob, 18, 10);
    forma(p, elp(260, 300 - bob, 46, 56, 24), "#a8834e", 6); forma(p, elp(420, 300 - bob, 46, 56, 24), "#a8834e", 6);
    p.stroke([[240, 262 - bob], [280, 262 - bob]], 4, "#5a3a22"); p.stroke([[400, 262 - bob], [440, 262 - bob]], 4, "#5a3a22");
  }
  pata(240, 0, false); pata(500, 0.5, false);
  // cuello y cabeza
  const cab = Math.sin(two * fase) * (anda ? 0.06 : 0.02);
  g.save(); g.translate(500, 210 - bob); g.rotate(cab);
  forma(p, [[-20, 0], [60, -110], [110, -90], [60, 60]], gris, 9);
  for (let k = 0; k < 6; k++) p.stroke([[50 + k * 8 - 40, -60 + k * 18 - 30], [60 + k * 8 - 40, -70 + k * 18 - 30]], 6, "#3a3532"); // crin
  // orejas
  forma(p, [[60, -110], [40, -230], [80, -120]], gris, 7); forma(p, [[52, -130], [46, -205], [70, -128]], "#e4b8b0", 0);
  forma(p, [[90, -108], [120, -225], [112, -100]], gris, 7);
  const cabeza = elp(120, -60, 80, 52, 32);
  forma(p, cabeza, gris, 9);
  forma(p, elp(176, -42, 44, 36, 24), "#b8b0a4", 7);            // hocico gris claro (el blanco con boca parecía una carita)
  forma(p, elp(196, -50, 7, 10, 12), "#4a4440", 0); p.stroke([[160, -18], [192, -20]], 5);
  // ojo con pestañas
  p.ell(110, -78, 12, 14, "#ffffff", 5); p.ell(114, -76, 6, 8, INK, 0); p.dot(112, -80, 2, "#ffffff");
  p.stroke([[100, -92], [94, -100]], 4); p.stroke([[110, -94], [108, -104]], 4);
  g.restore();
};

/** Oveja de perfil (480 x 380, patas en y = 360). come: baja la cabeza */
export const oveja = (fase: number, come = false, mira = 1) => (p: Pen) => {
  const g = p.g;
  if (mira < 0) { g.translate(480, 0); g.scale(-1, 1); }
  for (const [x, ph] of [[150, 0.5], [330, 0]] as const) { const sw = Math.sin(two * (fase + ph)) * 4; p.stroke([[x, 260], [x + sw, 350]], 16, INK); }
  const lana: P2[] = [];
  for (let k = 0; k < 14; k++) { const a = (k / 14) * two, rx = 160, ry = 95; lana.push([240 + Math.cos(a) * rx, 200 + Math.sin(a) * ry]); }
  for (let k = 0; k < 14; k++) { const a = (k / 14) * two; forma(p, elp(240 + Math.cos(a) * 140, 200 + Math.sin(a) * 78, 46, 42, 18), "#f4f1ea", 7); }
  forma(p, elp(240, 200, 150, 86, 32), "#f4f1ea", 0);
  for (let k = 0; k < 7; k++) p.arc(150 + k * 32, 175 + (k % 2) * 30, 14, 10, 200, 340, 3, "rgba(120,110,100,0.5)");
  for (const [x, ph] of [[190, 0], [370, 0.5]] as const) { const sw = Math.sin(two * (fase + ph)) * 4; p.stroke([[x, 260], [x + sw, 352]], 16, INK); }
  const hy = come ? 270 + Math.sin(two * fase * 2) * 6 : 170;
  forma(p, elp(400, hy, 52, 40, 24), "#2a2624", 7);
  forma(p, elp(372, hy - 34, 24, 12, 16), "#2a2624", 5);
  p.ell(410, hy - 8, 9, 10, "#ffffff", 0); p.dot(413, hy - 7, 5, INK);
  forma(p, elp(352, hy - 40, 32, 26, 16), "#f4f1ea", 6);
};

/** Niño Jesús envuelto en pañales, dormido, metido en la paja del pesebre (360 x 240): fardo de tela crema con pliegues
 *  cruzados (no rayas), carita con un rizo, manita asomando y paja por delante para que se vea dentro del pesebre */
export const bebe = (t: number) => (p: Pen) => {
  const g = p.g;
  const gl = g.createRadialGradient(170, 110, 10, 170, 110, 190); gl.addColorStop(0, `rgba(255,240,180,${0.5 + 0.1 * Math.sin(t * 2)})`); gl.addColorStop(1, "rgba(255,240,180,0)");
  g.fillStyle = gl; g.fillRect(0, 0, 360, 240);
  // fardo: forma de gota tumbada, más ancho junto a la cabeza
  const fardo: P2[] = [];
  for (let k = 0; k <= 40; k++) { const a = (k / 40) * two, rx = 112, ry = 50 - 14 * Math.max(0, Math.cos(a)); fardo.push([205 + Math.cos(a) * rx, 128 + Math.sin(a) * ry]); }
  forma(p, fardo, "#f6efdf", 7);
  p.clip(fardo, () => {
    g.strokeStyle = "rgba(150,120,80,0.45)"; g.lineWidth = 4; g.lineCap = "round";
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(140 + k * 52, 70); g.quadraticCurveTo(175 + k * 52, 120, 150 + k * 52, 190); g.stroke(); }   // pliegues que cruzan en diagonal
    g.beginPath(); g.moveTo(120, 150); g.quadraticCurveTo(220, 110, 320, 150); g.stroke();
    g.fillStyle = "rgba(160,130,90,0.18)"; g.beginPath(); g.ellipse(230, 160, 110, 30, 0, 0, two); g.fill();
  });
  // borde de la tela alrededor de la cara
  forma(p, elp(104, 118, 62, 58, 30), "#efe4cc", 7);
  forma(p, elp(100, 116, 46, 44, 28), "#fbfbf8", 6);                // carita
  p.arc(102, 76, 10, 9, 200, 360, 4);                                 // rizo
  p.arc(86, 118, 8, 5, 20, 160, 4); p.arc(112, 118, 8, 5, 20, 160, 4);    // ojos cerrados
  p.arc(99, 132, 8, 5, 20, 160, 3.5);
  p.ell(78, 130, 8, 5, "rgba(240,110,120,0.45)", 0); p.ell(122, 130, 8, 5, "rgba(240,110,120,0.45)", 0);
  forma(p, elp(150, 112, 13, 11, 16), "#fbfbf8", 5);                 // manita
  // paja por delante: el niño está dentro del pesebre (montón irregular de briznas, sin bordes rectos)
  // briznas sueltas del color de la paja del fondo, por encima del borde inferior del fardo (sin mancha de color plana)
  for (let k = 0; k < 70; k++) {
    const x = 70 + (k * 47) % 250, y = 168 + (k * 19) % 26, a = Math.PI + 0.25 - ((k * 29) % 30) / 60, l = 22 + (k * 11) % 26;
    g.strokeStyle = ["#c9a258", "#a8823e", "#e2c27a", "#8f6c30"][k % 4]; g.lineWidth = 2 + (k % 3) * 0.6; g.lineCap = "round";
    const sx = k % 2 ? 1 : -1;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sx * l * 0.5, y - 6, x + sx * Math.cos(a) * -l, y + Math.sin(a) * l * 0.4); g.stroke();
  }
};

/** Hoguera (300 x 300) con llamas que bailan y resplandor */
export const hoguera = (t: number) => (p: Pen) => {
  const g = p.g;
  const gl = g.createRadialGradient(150, 200, 10, 150, 200, 150); gl.addColorStop(0, "rgba(255,170,60,0.55)"); gl.addColorStop(1, "rgba(255,170,60,0)");
  g.fillStyle = gl; g.fillRect(0, 0, 300, 300);
  p.stroke([[70, 270], [230, 240]], 22, "#5a3a22"); p.stroke([[80, 240], [225, 272]], 22, "#6b4426");
  for (const [dx, h, c] of [[0, 1, "#ff7a2a"], [-26, 0.7, "#ff9a3a"], [26, 0.75, "#ff9a3a"], [0, 0.55, "#ffe06a"]] as const) {
    const fl = 1 + 0.12 * Math.sin(t * 13 + dx), hh = 150 * h * fl, x = 150 + dx + Math.sin(t * 9 + dx) * 6;
    forma(p, [[x - 34 * h, 250], [x - 22 * h, 250 - hh * 0.5], [x + Math.sin(t * 7) * 8, 250 - hh], [x + 22 * h, 250 - hh * 0.5], [x + 34 * h, 250]], c, dx === 0 && h === 1 ? 6 : 0);
  }
};

/** Pergamino (420 x 520): hoja vertical entre dos rodillos de madera con pomos, letras a mano que van apareciendo */
// Isaías 7,14 y Miqueas 5,1 (sin vocales, para que se lea a ese tamaño)
const HEBREO = ["הנה העלמה הרה", "וילדת בן", "וקראת שמו", "עמנו אל", "· · ·", "ואתה בית לחם", "אפרתה", "ממך לי יצא"];
// Lucas 2,1 en la Vulgata: «exiit edictum a Caesare Augusto ut describeretur universus orbis»
const LATIN = ["EXIIT EDICTVM", "A CAESARE", "AVGVSTO", "VT DESCRIBERETVR", "VNIVERSVS", "ORBIS"];
export const pergamino = (lineas: number, texto?: "hebreo" | "latin") => (p: Pen) => {
  const g = p.g;
  const hoja: P2[] = [[80, 80], [340, 80], [348, 200], [338, 320], [346, 440], [74, 440], [82, 320], [72, 200]];
  const pg = g.createLinearGradient(80, 0, 340, 0); pg.addColorStop(0, "#d8c08a"); pg.addColorStop(0.15, "#f1e2b8"); pg.addColorStop(0.85, "#f1e2b8"); pg.addColorStop(1, "#d8c08a");
  forma(p, hoja, pg, 6);
  g.strokeStyle = "#3a2414"; g.lineWidth = 4; g.lineCap = "round";
  if (texto) { // texto de verdad: hebreo (de derecha a izquierda) o latín
    const L = texto === "hebreo" ? HEBREO : LATIN, fs = texto === "hebreo" ? 34 : 24;
    g.fillStyle = "#3a2414"; g.font = `bold ${fs}px FreeSerif, "DejaVu Serif", serif`; g.textBaseline = "middle";
    g.textAlign = texto === "hebreo" ? "right" : "center"; g.direction = texto === "hebreo" ? "rtl" : "ltr";
    const n = Math.min(L.length, lineas), dy = Math.min(44, 300 / n);
    L.slice(0, n).forEach((t, k) => g.fillText(t, texto === "hebreo" ? 318 : 210, 128 + k * dy + (300 - dy * n) / 2, 236));
    g.direction = "ltr";
  } else for (let k = 0; k < Math.min(10, lineas); k++) {        // renglones de letras (de derecha a izquierda)
    let x = 310; const y = 118 + k * 32, n = 5 + ((k * 7) % 4);
    for (let j = 0; j < n && x > 110; j++) { const w = 12 + ((k * 13 + j * 7) % 14); g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x - w, y - 8); g.lineTo(x - w, y + 6); if (j % 2) { g.moveTo(x - w * 0.5, y - 8); g.lineTo(x - w * 0.5, y + 2); } g.stroke(); x -= w + 10; }
  }
  const rodillo = (y: number) => {
    forma(p, [[56, y - 20], [364, y - 20], [364, y + 20], [56, y + 20]], "#c9a06b", 6);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(62, y - 14, 296, 6);
    for (const x of [36, 384]) { forma(p, elp(x, y, 22, 26, 18), "#7a4a24", 6); p.dot(x - 6, y - 8, 5, "rgba(255,255,255,0.3)"); }
  };
  rodillo(78); rodillo(442);
};

/** Mesa de madera (560 x 300) para el empadronamiento, con tintero */
export const mesa = (p: Pen) => {
  forma(p, [[20, 60], [540, 60], [520, 110], [40, 110]], "#9a6a3e", 7);
  for (const x of [70, 470]) forma(p, [[x, 108], [x + 30, 108], [x + 26, 290], [x + 4, 290]], "#7a4a24", 6);
  forma(p, elp(470, 52, 22, 10, 16), "#2a2624", 5); p.stroke([[480, 50], [500, 10]], 4, "#f4efe2");
};

/** Puerta abierta (300 x 540): interior en penumbra con luz de candil y la hoja de madera abierta hacia dentro */
export const puertaAbierta = (p: Pen) => {
  const g = p.g;
  const hueco: P2[] = [[40, 30], [260, 30], [260, 530], [40, 530]];
  const ig = g.createRadialGradient(170, 260, 20, 170, 260, 260); ig.addColorStop(0, "#8a5a2a"); ig.addColorStop(0.5, "#3a2414"); ig.addColorStop(1, "#140c08");
  forma(p, hueco, ig, 8);
  forma(p, [[40, 30], [110, 70], [110, 500], [40, 530]], "#7a5030", 7);          // hoja abierta
  for (const y of [140, 400]) p.stroke([[46, y], [104, y + 10]], 6, "#3a2414");
  p.dot(96, 290, 7, "#2a2624");
};

/** José dormido en la estera (900 x 420): manta, cabeza con barba y pañuelo, «Zzz» */
export const dormido = (t: number) => (p: Pen) => {
  // José dormido con el estilo nuevo: cabeza a la derecha sobre la almohada del fondo (Ana), manta redondeada sin rectas
  const g = p.g;
  const resp = Math.sin(t * 2.2) * 6;
  const manta: P2[] = [];
  for (let k = 0; k <= 20; k++) { const u = k / 20; manta.push([90 + u * 600, 300 - Math.sin(u * Math.PI) * (95 + resp) - (u > 0.75 ? (u - 0.75) * 120 : 0)]); }
  manta.push([700, 335]); for (let k = 0; k <= 10; k++) { const u = k / 10; manta.push([700 - u * 620, 335 + Math.sin(u * Math.PI) * 8]); }
  g.save(); g.translate(-8, 6); forma(p, manta, INK, 0); g.restore();
  forma(p, manta, "#a87445", 8);
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 12; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(230 + k * 150, 250 - resp); g.quadraticCurveTo(250 + k * 150, 290, 236 + k * 150, 332); g.stroke(); }
  sombra(p, manta, 380, 140, 0.25);
  forma(p, elp(70, 318, 30, 16, 16), "#4a3020", 6);                    // pie asomando
  // almohada y cabeza (a la derecha)
  forma(p, elp(760, 300, 118, 42, 24), "#e6dcc6", 7);
  const hx = 740, hy = 222;
  forma(p, elp(hx, hy, 98, 94, 40), "#fbfbf8", 9);
  // pelo de época (casquete) y barba recortada
  const pelo: P2[] = []; for (let k = 0; k <= 20; k++) { const a2 = Math.PI * (1.1 + 0.8 * k / 20); pelo.push([hx + Math.cos(a2) * 101, hy + Math.sin(a2) * 97]); }
  for (let k = 0; k <= 6; k++) { const u = k / 6; pelo.push([hx + 90 - 180 * u, hy - 48 + Math.sin(u * Math.PI * 3) * 8]); }
  forma(p, pelo, "#3a2418", 8);
  const barba: P2[] = []; for (let k = 0; k <= 16; k++) { const a2 = Math.PI * (0.08 + 0.84 * k / 16); barba.push([hx + Math.cos(a2) * 90, hy + 16 + Math.sin(a2) * 80]); }
  for (let k = 0; k <= 8; k++) { const u = k / 8; barba.push([hx + 64 - 128 * u, hy + 64 + Math.sin(u * Math.PI) * 5]); }
  forma(p, barba, "#3a2418", 7);
  p.arc(hx - 32, hy + 4, 16, 10, 20, 160, 7); p.arc(hx + 32, hy + 4, 16, 10, 20, 160, 7);   // ojos cerrados
  p.ell(hx, hy + 52, 10, 6, "#5a1a26", 0);
  // Zzz flotando hacia la izquierda, por encima de la cabeza
  g.font = "900 64px Montserrat, sans-serif"; g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = "#ffffff";
  for (let k = 0; k < 3; k++) { const q = (t * 0.5 + k / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); const x = 600 - q * 120 - k * 20, y = 150 - q * 130, s2 = 0.6 + q * 0.6;
    g.save(); g.translate(x, y); g.scale(s2, s2); g.strokeText("Z", 0, 0); g.fillText("Z", 0, 0); g.restore(); }
  g.globalAlpha = 1;
};

/** Resplandor celestial (800 x 800): rayos que giran despacio y núcleo de luz */
export const resplandor = (t: number, fuerza = 1) => (p: Pen) => {
  const g = p.g;
  g.save(); g.translate(400, 400); g.rotate(t * 0.15);
  for (let k = 0; k < 16; k++) { g.rotate(two / 16); g.fillStyle = `rgba(255,236,170,${0.16 * fuerza})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-26, -400); g.lineTo(26, -400); g.closePath(); g.fill(); }
  g.restore();
  const gl = g.createRadialGradient(400, 400, 10, 400, 400, 380); gl.addColorStop(0, `rgba(255,250,220,${0.9 * fuerza})`); gl.addColorStop(0.35, `rgba(255,230,150,${0.45 * fuerza})`); gl.addColorStop(1, "rgba(255,230,150,0)");
  g.fillStyle = gl; g.fillRect(0, 0, 800, 800);
};
