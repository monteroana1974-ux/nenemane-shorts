// Muñeco al estilo de los shorts de referencia: cabeza blanca grande con tinta gruesa y sombra suave,
// cejas muy expresivas, ojos pequeños, bocas con dientes; cuerpo de judía con ropa detallada (botones,
// costuras, parches, pajaritas, chalecos con cadena, sombreros con cinta); brazos y piernas de palito negro.
// Tarjeta de 600 x 1000 unidades, pies en y = 975 (igual que bodyFront, para usar el mismo motor).
import { Pen } from "../motor3d/toon";

type P2 = [number, number];
const INK = "#16101c";
const elp = (cx: number, cy: number, rx: number, ry: number, n = 48, a0 = 0, a1 = 360): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * i / n) * Math.PI) / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return o;
};
const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export type Sombrero = "nada" | "pelo" | "gorra" | "bombin" | "canotier" | "chistera" | "gorro" | "auriculares" | "melena" | "gorraAtras" | "cinta" | "cresta" | "rizos";
export type Ropa = {
  camisa: string; pantalon: string; zapatos?: string;
  chaleco?: string; chaqueta?: string; peto?: string; parche?: string;
  pajarita?: string; corbata?: string; lunares?: string; rayas?: string; tirantes?: string; cadena?: boolean;
  sombrero?: Sombrero; colorSombrero?: string; pelo?: string; bigote?: boolean; gafas?: boolean; auriculares?: boolean; gafasSol?: string; estampado?: "rayo" | "estrella" | "cara"; colorEstampado?: string;
  // ropa de época (Navidad): túnica larga, fajín, manto, velo (María), pañuelo con cordón (José, pastores), barba,
  // corona de laurel (emperador), alas y aureola (ángeles), cayado (pastores)
  tunica?: string; fajin?: string; manto?: string; velo?: string; panuelo?: string; barba?: string; laurel?: boolean; alas?: string; halo?: boolean; cayado?: boolean;
  // estilo Rick para la Navidad: cuerpo de judía/barril sin rectas, la ropa dentro de un solo contorno, pies que apuntan hacia donde anda
  epoca?: { cantaro?: string; cesta?: boolean; cordero?: boolean; delantal?: string; turbante?: string; bigote?: string; bebe?: boolean; tablilla?: boolean; casco?: string; armadura?: boolean; lanza?: boolean; calvo?: boolean; ancho?: number; corta?: boolean; embarazada?: boolean; rayas?: string; piel?: string; herramientas?: boolean; brillo?: boolean; banda?: string; semilla?: number };
};
export type Gesto = "normal" | "sonrisa" | "risa" | "sorpresa" | "susto" | "enfado" | "dientes" | "duda" | "nervioso" | "chulo" | "triste" | "grito" | "ojosCerrados";
export type Pose = "quieto" | "anda" | "baila" | "brazosArriba" | "manosCabeza" | "sostiene" | "senala" | "brazosCruzados" | "puno" | "manosJuntas" | "brazosAbiertos" | "llama" | "alto" | "martilla";
export type MunecoOpts = { gesto?: Gesto; pose?: Pose; fase?: number; mira?: number; parpadeo?: number; luz?: number; sudor?: boolean; rubor?: boolean; inclina?: number; giro?: number; espaldas?: boolean; habla?: number; bocaForma?: string };

export const muneco = (p: Pen, r: Ropa, o: MunecoOpts = {}) => {
  const g = p.g;
  const { gesto = "normal", pose = "quieto", fase = 0, mira = 0, parpadeo = 0, sudor = false, rubor = false, inclina = 0, giro = 0, espaldas = false, habla = 0, bocaForma = "" } = o;
  const two = Math.PI * 2;
  // proporciones
  const sole = 975, legL = 265, torH = 215, torW = 178, headR = 122;
  // baile acid: pies casi quietos, rodillas que rebotan a cada golpe, balanceo de cadera/torso cada dos golpes,
  // hombros que suben y bajan alternos y la cabeza que se deja llevar
  const bailando = pose === "baila" || pose === "brazosArriba";
  const S = bailando ? Math.sin(two * fase) : 0;
  const bob = pose === "anda" ? 10 * Math.abs(Math.cos(two * fase)) : bailando ? 12 * Math.abs(Math.sin(two * fase * 2)) : 0;
  const hip = sole - legL - bob, torTop = hip - torH, cx = 300 + S * 18;
  const hcx = cx + inclina * 1.2 + S * 16, hcy = torTop - headR * 0.78 + Math.abs(S) * 4;
  const OL = 9;
  const stroke = (pts: P2[], w: number, col = INK) => p.stroke(pts, w, col);
  const shape = (pts: P2[], fill: string | CanvasGradient, ol = OL) => {
    p.path(pts, true); g.fillStyle = fill; g.fill();
    if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  };
  const sombreado = (pts: P2[], dx: number, dy: number, alpha = 0.22) => { // media luna de sombra (luz desde arriba-izquierda)
    p.clip(pts, () => { const [x0, y0] = pts.reduce((a, b) => [a[0] + b[0] / pts.length, a[1] + b[1] / pts.length], [0, 0]);
      const gr = g.createRadialGradient(x0 - dx, y0 - dy, 10, x0 - dx, y0 - dy, Math.hypot(dx, dy) * 3.2);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.62, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(20,10,40,${alpha})`);
      g.fillStyle = gr; g.fillRect(0, 0, 600, 1000); });
  };

  // ---------- alas (detrás de todo) ----------
  if (r.alas) {
    const al = Math.sin(two * fase) * 0.12;
    for (const lado of [-1, 1]) {
      g.save(); g.translate(cx + lado * 40, torTop + 60); g.rotate(lado * (-0.25 + al)); g.scale(lado * (r.epoca ? 0.72 : 1), r.epoca ? 0.72 : 1);
      const pl: P2[] = [[0, 0]];
      for (let k = 0; k <= 16; k++) { const t = k / 16, ang = -1.25 + t * 1.9, rr = 150 + 80 * Math.sin(t * Math.PI) ; pl.push([Math.cos(ang) * rr + 40, Math.sin(ang) * rr * 0.9 - 40 + (k % 2 ? 18 : 0)]); }
      pl.push([60, 60]);
      shape(pl, r.alas, 7);
      g.strokeStyle = "rgba(120,140,180,0.45)"; g.lineWidth = 4;
      for (const [a, b] of [[[40, 10], [200, -150]], [[50, 30], [190, -60]], [[50, 45], [140, 20]]] as [P2, P2][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 - 20, b[0], b[1]); g.stroke(); }
      g.restore();
    }
  }
  // manto: capa detrás del cuerpo
  if (r.epoca && r.epoca.brillo) { const gl = g.createRadialGradient(cx, torTop + 40, 40, cx, torTop + 40, 380); gl.addColorStop(0, "rgba(255,244,200,0.75)"); gl.addColorStop(1, "rgba(255,244,200,0)"); g.fillStyle = gl; g.fillRect(0, 0, 600, 1000); }
  if (r.manto && !r.epoca) shape([[cx - torW * 0.5, torTop + 10], [cx + torW * 0.5, torTop + 10], [cx + torW * 0.72, sole - 40], [cx - torW * 0.72, sole - 40]], mix(r.manto, "#000000", 0.18), OL);
  // ---------- piernas y zapatos ----------
  const pierna = (lado: number, ph: number) => {
    const hx = cx + lado * 40, sw = pose === "anda" ? Math.sin(two * (fase + ph)) * 34 : 0;
    const fx = (bailando ? 300 + lado * 46 : hx + sw) + lado * 6, fy = sole - (pose === "anda" ? Math.max(0, Math.sin(two * (fase + ph))) * 22 : 0);
    const kx = (hx + fx) / 2 + lado * (6 + (bailando ? bob * 0.9 : 0)), ky = (hip + fy) / 2;
    stroke([[hx, hip - 10], [kx, ky], [fx, fy - 12]], 15);
    const zc = r.zapatos ?? INK;
    shape(elp(fx + lado * 16, fy - 8, 30, 15), zc, zc === INK ? 0 : 6);
  };
  // dirección: +1 derecha, -1 izquierda, 0 de frente (los pies se abren un poco)
  const dir = giro > 0.15 ? 1 : giro < -0.15 ? -1 : 0;
  const E = r.epoca, EA = E?.ancho ?? 1, hem = E ? (E.corta ? sole - 175 : sole - 50) : 0;
  if (E) {
    for (const lado of [-1, 1]) {
      const ph = lado > 0 ? 0.5 : 0, st = pose === "anda" ? Math.sin(two * (fase + ph)) : 0, lift = pose === "anda" ? Math.max(0, Math.cos(two * (fase + ph))) * 16 : 0;
      const fx = cx + lado * 34 * EA + (dir !== 0 ? dir * st * 48 : st * 10), fy = sole - lift;
      stroke([[cx + lado * 30 * EA, hem - 30], [fx, fy - 10]], 15);
      const rot = dir !== 0 ? 0 : lado * 0.28, ox = dir !== 0 ? dir * 16 : lado * 8;
      g.save(); g.translate(fx + ox, fy - 9); g.rotate(rot); shape(elp(0, 0, 27, 12, 24), r.zapatos ?? "#2a1d18", 0); g.restore();
    }
  } else if (r.tunica) {
    for (const lado of [-1, 1]) { const sw = pose === "anda" ? Math.sin(two * (fase + (lado > 0 ? 0.5 : 0))) * 22 : 0; const fx = cx + lado * 44 + sw;
      stroke([[fx - lado * 4, sole - 60], [fx, sole - 14]], 15); shape(elp(fx + lado * 14, sole - 8, 30, 13), r.zapatos ?? "#8a5a30", 6); stroke([[fx - 10, sole - 18], [fx + 22 * lado, sole - 10]], 4, "#3a2414"); }
  } else { pierna(-1, 0); pierna(1, 0.5); }

  // ---------- brazos (detrás el izquierdo, delante el derecho) ----------
  // en el cuerpo de época los hombros van en el borde de la judía, así las manos caen por fuera y se ven las dos
  const WE = r.epoca ? 104 * (r.epoca.ancho ?? 1) * (1 - 0.12 * Math.min(1, Math.abs(giro))) : 0;
  const hombro = (lado: number): P2 => r.epoca ? [cx + lado * WE * 0.7, torTop + 40] : [cx + lado * torW * 0.44, torTop + 46 - (bailando ? lado * S * 12 : 0)];
  type Brazo = { codo: P2; mano: P2 };
  const brazo = (lado: number): Brazo => {
    const [sx, sy] = hombro(lado), osc = Math.sin(two * fase) * lado;
    if (r.epoca && pose === "anda") { const sw = Math.sin(two * fase) * lado, dS = giro > 0.15 ? 1 : giro < -0.15 ? -1 : 0;
      return dS ? { codo: [sx + lado * 14 + dS * sw * 22, sy + 76], mano: [sx + lado * 18 + dS * sw * 52, sy + 146 - Math.abs(sw) * 16] }
                : { codo: [sx + lado * 30, sy + 76 - sw * 6], mano: [sx + lado * 40, sy + 150 - sw * 18] }; }
    if (r.epoca?.cesta) return { codo: [sx + lado * 34, sy + 95], mano: [cx + lado * 70, sy + 128] };
    if (r.epoca?.cantaro && lado === (giro > 0.15 ? -1 : 1)) return { codo: [sx + lado * 40, sy + 70], mano: [sx + lado * 52, sy + 150] };
    if (r.epoca?.bebe || r.epoca?.cordero) return { codo: [sx + lado * 34, sy + 100], mano: [cx + (lado < 0 ? -6 : 54), sy + (lado < 0 ? 142 : 122)] };   // acuna al niño con las dos manos
    // brazos cruzados en época = manos en la cintura (los brazos cruzados con palitos quedaban raros)
    if (r.epoca && pose === "brazosCruzados") return { codo: [sx + lado * 78, sy + 66], mano: [cx + lado * WE * 0.98, sy + 140] };
    if (r.epoca && (pose === "quieto" || (pose === "alto" && lado < 0) || (pose === "senala" && lado < 0))) return { codo: [sx + lado * 34, sy + 80], mano: [sx + lado * 44, sy + 160] };
    switch (pose) {
      case "anda": return { codo: [sx + lado * 22 + osc * 18, sy + 70], mano: [sx + lado * 30 + osc * 46, sy + 150] };
      case "baila": return { codo: [sx + lado * 96 + S * 30, sy - 110 + lado * S * 18], mano: [sx + lado * 66 + S * 80, sy - 290 + lado * S * 26] };
      case "brazosArriba": return { codo: [sx + lado * 80 + S * 14, sy - 140], mano: [sx + lado * 118 + S * 40, sy - 300 + Math.abs(Math.sin(two * fase * 2)) * 14] };
      case "manosCabeza": return { codo: [sx + lado * 95, sy - 60], mano: [hcx + lado * (headR * 0.98), hcy + 10] };
      case "sostiene": return { codo: [sx + lado * 40, sy + 85], mano: [cx + lado * 62, sy + 120] };
      case "senala": return lado > 0 ? { codo: [sx + 70, sy + 10], mano: [sx + 150, sy - 10] } : { codo: [sx - 22, sy + 70], mano: [sx - 26, sy + 150] };
      case "brazosCruzados": return { codo: [sx + lado * 36, sy + 92], mano: [cx - lado * 40, sy + 70] };
      case "puno": return lado > 0 ? { codo: [sx + 60, sy - 30], mano: [sx + 70, sy - 140] } : { codo: [sx - 22, sy + 70], mano: [sx - 26, sy + 150] };
      case "manosJuntas": return { codo: [sx + lado * 30, sy + 80], mano: [cx + lado * 12, sy + 60] };
      case "brazosAbiertos": return { codo: [sx + lado * 80, sy + 10], mano: [sx + lado * 150, sy - 50 + Math.sin(two * fase) * 8] };
      case "llama": { const k = Math.max(0, Math.sin(two * fase * 2)); return lado > 0 ? { codo: [sx + 70, sy + 20], mano: [sx + 120 + k * 22, sy - 30] } : { codo: [sx - 22, sy + 70], mano: [sx - 26, sy + 150] }; }
      case "martilla": { const k = Math.abs(Math.sin(two * fase * 2)); return lado > 0 ? { codo: [sx + 70, sy + 30 - k * 50], mano: [sx + 110, sy - 50 + (1 - k) * 210] } : { codo: [sx + 10, sy + 90], mano: [sx + 70, sy + 170] }; }
      case "alto": return lado > 0 ? { codo: [sx + 60, sy + 40], mano: [sx + 70 + Math.sin(two * fase * 2) * 10, sy - 50] } : { codo: [sx - 26, sy + 75], mano: [sx - 32, sy + 155] };
      default: return { codo: [sx + lado * 26, sy + 75], mano: [sx + lado * 32, sy + 155] };
    }
  };
  const pintaBrazo = (lado: number) => {
    const b = brazo(lado);
    stroke([hombro(lado), b.codo, b.mano], 14);
    p.dot(b.mano[0], b.mano[1], 21, INK);
    p.dot(b.mano[0] - 6, b.mano[1] - 6, 5, "rgba(255,255,255,0.18)");
  };
  if (!r.epoca) pintaBrazo(-1);

  // ---------- torso: judía con camisa, chaleco/chaqueta/peto y detalles ----------
  const tor: P2[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * two, sx = Math.cos(a), sy = Math.sin(a);
    const w = torW / 2 * (sy > 0 ? 1.0 : 0.86 + 0.14 * (1 + sy)), h = torH / 2;
    tor.push([cx + sx * w, torTop + torH / 2 + sy * h]);
  }
  if (E) {
    // silueta: hombros redondos, ensancha hacia la cadera, bajo redondeado; tripa hacia donde mira si está embarazada
    const W = 104 * EA * (1 - 0.12 * Math.min(1, Math.abs(giro))), top = torTop - 6, sw = pose === "anda" ? Math.sin(two * fase) * 6 : 0, bel = E.embarazada ? 1 : 0, bs = dir === 0 ? 1 : dir;
    const lado = (s0: number): P2[] => { const o: P2[] = []; for (let k = 0; k <= 24; k++) { const t = k / 24, y = top + 48 + t * (hem - top - 48);
      let w = W * (0.74 + 0.3 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2)) + Math.sin(t * Math.PI) * 6;
      // embarazo: sin bulto en la silueta, solo la curvita gris (Ana)
      o.push([cx + s0 * w + sw * t, y]); } return o; };
    const sil: P2[] = [];
    for (let k = 0; k <= 16; k++) { const a = Math.PI * (1 + k / 16); sil.push([cx + Math.cos(a) * W * 0.74, top + 48 + Math.sin(a) * 58]); }
    sil.push(...lado(1));
    const hw = W * 1.04 + sw; for (let k = 1; k < 12; k++) { const u = k / 12; sil.push([cx + sw + hw - 2 * hw * u, hem + Math.sin(u * Math.PI) * 14]); }
    sil.push(...lado(-1).reverse());
    // sombra negra desplazada detrás (contorno más grueso por un lado, como Rick)
    g.save(); g.translate(-9, 5); shape(sil, INK, 0); g.restore();
    shape(sil, r.tunica ?? r.camisa, 0);
    p.clip(sil, () => {
      const base = r.tunica ?? r.camisa;
      // pliegues suaves
      g.strokeStyle = "rgba(20,10,40,0.16)"; g.lineWidth = 5;
      for (const k of [-0.45, 0.05, 0.5]) { g.beginPath(); g.moveTo(cx + k * W, hip - 40); g.quadraticCurveTo(cx + k * W * 1.15 + sw, (hip + hem) / 2, cx + k * W * 1.3 + sw, hem + 10); g.stroke(); }
      if (r.velo) { // manto de María: cae por los dos lados desde la cabeza, deja ver la túnica en el centro
        for (const s0 of [-1, 1]) { const pts: P2[] = [[cx + s0 * 260, top - 40], [cx + s0 * 20, top - 40]];
          for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([cx + s0 * (22 + 40 * t + 20 * Math.sin(t * Math.PI)) + sw * t, top + t * (hem - top - 70)]); }
          pts.push([cx + s0 * 260, hem]); g.fillStyle = r.velo; p.path(pts, true); g.fill();
          g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 5; p.path(pts.slice(2, 13), false); g.stroke(); }
      }
      if (r.manto && E.rayas) { // manto a rayas cruzado del hombro a la cadera
        const m: P2[] = [[cx - W * 1.2, top - 20], [cx - W * 0.25, top - 30], [cx + W * 1.3, hip + 40], [cx + W * 1.3, hip + 130], [cx - W * 1.2, top + 140]];
        g.fillStyle = r.manto; p.path(m, true); g.fill();
        p.clip(m, () => { g.strokeStyle = E.rayas!; g.lineWidth = 12; for (const d of [40, 80]) { g.beginPath(); g.moveTo(cx - W * 1.2, top - 20 + d); g.lineTo(cx + W * 1.3, hip + 40 + d); g.stroke(); } });
        g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - W * 0.25, top - 30); g.lineTo(cx + W * 1.3, hip + 40); g.stroke();
      } else if (r.manto) { // toga / manto con banda
        const m: P2[] = [[cx - W * 1.2, top - 20], [cx - W * 0.3, top - 30], [cx + W * 1.3, hip + 10], [cx + W * 1.3, hip + 110], [cx - W * 1.2, top + 120]];
        g.fillStyle = r.manto; p.path(m, true); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - W * 0.3, top - 30); g.lineTo(cx + W * 1.3, hip + 10); g.stroke();
      }
      if (E.piel) { // chaleco de piel de oveja: bordes rizados
        for (const s0 of [-1, 1]) { const pts: P2[] = [[cx + s0 * 260, top - 20], [cx + s0 * 30, top - 20]];
          for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([cx + s0 * (34 + 10 * t + (k % 2 ? 10 : 0)), top + t * (hip - top + 10)]); }
          pts.push([cx + s0 * 260, hip + 10]); g.fillStyle = E.piel; p.path(pts, true); g.fill();
          for (let k = 0; k < 14; k++) p.arc(cx + s0 * (60 + (k % 3) * 30), top + 20 + Math.floor(k / 3) * 44, 12, 9, 200, 340, 3, "rgba(120,100,70,0.45)"); }
      }
      if (r.fajin) { // fajín curvado con la forma del cuerpo
        const fy = hip - 36 + (bel ? 24 : 0); g.fillStyle = r.fajin; g.beginPath(); g.moveTo(cx - 260, fy); g.quadraticCurveTo(cx, fy + 26, cx + 260, fy); g.lineTo(cx + 260, fy + 26); g.quadraticCurveTo(cx, fy + 52, cx - 260, fy + 26); g.fill();
        g.strokeStyle = "rgba(20,10,40,0.5)"; g.lineWidth = 4; g.stroke();
      }
      if (bel) { const by = top + 48 + 0.34 * (hem - top - 48), bx = cx + (dir === 0 ? 0 : dir * 26);
        g.strokeStyle = "rgba(20,10,40,0.35)"; g.lineWidth = 6; g.beginPath(); g.ellipse(bx, by - 6, 72, 64, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
      if (E.delantal) { const dy0 = hip - 80, dl: P2[] = []; // delantal con lados curvos y bajo redondeado
        for (let k = 0; k <= 12; k++) { const t = k / 12; dl.push([cx - W * (0.46 + 0.3 * Math.sin(t * Math.PI / 2)), dy0 + t * (hem - 40 - dy0)]); }
        for (let k = 1; k < 10; k++) { const u = k / 10; dl.push([cx - W * 0.76 + 1.52 * W * u, hem - 40 + Math.sin(u * Math.PI) * 16]); }
        for (let k = 12; k >= 0; k--) { const t = k / 12; dl.push([cx + W * (0.46 + 0.3 * Math.sin(t * Math.PI / 2)), dy0 + t * (hem - 40 - dy0)]); }
        shape(dl, E.delantal, 6); g.strokeStyle = "rgba(20,10,40,0.18)"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 24, dy0 + 40); g.quadraticCurveTo(cx - 30, (dy0 + hem) / 2, cx - 34, hem - 40); g.stroke();
        stroke([[cx - W * 0.46, dy0], [cx - W * 0.6, dy0 - 18]], 7, E.delantal); stroke([[cx + W * 0.46, dy0], [cx + W * 0.6, dy0 - 18]], 7, E.delantal); }
      if (E.armadura) { const ay0 = top + 20, ay1 = hip + 10; g.fillStyle = "#9aa0aa"; g.fillRect(cx - 260, ay0, 520, ay1 - ay0);
        g.strokeStyle = "rgba(30,30,40,0.55)"; g.lineWidth = 5; for (let yy = ay0 + 60; yy < ay1; yy += 34) { g.beginPath(); g.moveTo(cx - 260, yy); g.quadraticCurveTo(cx, yy + 14, cx + 260, yy); g.stroke(); }
        g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(cx - 50, ay0 + 10, 26, ay1 - ay0 - 30);
        for (let k = -3; k <= 3; k++) { g.fillStyle = "#6a3a22"; g.fillRect(cx + k * 30 - 9, ay1, 18, 70); } }
      if (E.banda) { g.fillStyle = E.banda; g.fillRect(cx - 260, hem - 26, 520, 22); }
      void base;
    });
    sombreado(sil, -30, -40, (r.tunica ?? r.camisa) > "#e" ? 0.12 : 0.26); p.poly(sil, null, OL + 1);
    if (r.fajin) { const fy = hip - 10 + (bel ? 24 : 0); stroke([[cx + 20 * (dir || 1), fy], [cx + 30 * (dir || 1), fy + 60]], 11, r.fajin); }
    if (E.herramientas) { const hx = cx - 64, hy = hip - 4; // martillo colgado del cinto
      stroke([[hx, hy], [hx - 4, hy + 96]], 12, "#9a6a3a"); g.save(); g.translate(hx, hy + 2); shape([[-30, -14], [26, -14], [30, 0], [26, 12], [-30, 12]], "#8a8a96", 6); g.restore(); }
    if (E.semilla === undefined) void 0;
  } else if (r.tunica) {
    const tb = sole - 56, sw = pose === "anda" ? Math.sin(two * fase) * 10 : 0;
    const tun: P2[] = [[cx - torW * 0.42, torTop + 4], [cx - torW * 0.2, torTop - 10], [cx + torW * 0.2, torTop - 10], [cx + torW * 0.42, torTop + 4],
      [cx + torW * 0.52, hip], [cx + torW * 0.62 + sw, tb], [cx - torW * 0.62 + sw, tb], [cx - torW * 0.52, hip]];
    shape(tun, r.tunica);
    p.clip(tun, () => {
      g.strokeStyle = "rgba(20,10,40,0.22)"; g.lineWidth = 5;
      for (const k of [-0.32, 0, 0.3]) { g.beginPath(); g.moveTo(cx + k * torW, hip - 20); g.quadraticCurveTo(cx + k * torW * 1.2 + sw * 0.5, (hip + tb) / 2, cx + k * torW * 1.35 + sw, tb); g.stroke(); }
      g.fillStyle = mix(r.tunica!, "#000000", 0.2); g.fillRect(cx - 200, tb - 16, 400, 16);
      if (r.fajin) { g.fillStyle = r.fajin; g.fillRect(cx - 200, hip - 30, 400, 26); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(cx - 200, hip - 26, 400, 4); }
    });
    sombreado(tun, -30, -40, 0.3); p.poly(tun, null, OL);
    if (r.fajin) { stroke([[cx + 24, hip - 6], [cx + 34, hip + 70]], 12, r.fajin); stroke([[cx + 36, hip - 6], [cx + 54, hip + 62]], 12, r.fajin); }
    // cuello en pico
    p.stroke([[cx - 26, torTop - 6], [cx, torTop + 34], [cx + 26, torTop - 6]], 6);
    if (r.manto) { // banda del manto cruzando el pecho
      shape([[cx - torW * 0.46, torTop - 2], [cx - torW * 0.22, torTop - 12], [cx + torW * 0.56, hip + 30], [cx + torW * 0.5, hip + 80]], r.manto, 7);
      g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - torW * 0.3, torTop + 4); g.lineTo(cx + torW * 0.48, hip + 46); g.stroke();
    }
  } else {
  shape(tor, r.camisa);
  p.clip(tor, () => {
    if (r.lunares) for (let y = torTop + 20; y < hip; y += 34) for (let x = cx - 100 + ((y / 34) % 2) * 17; x < cx + 100; x += 34) p.dot(x, y, 6.5, r.lunares);
    if (r.rayas) for (let x = cx - 100; x < cx + 100; x += 26) { g.fillStyle = r.rayas; g.fillRect(x, torTop, 11, torH); }
    if (r.estampado && !espaldas) {
      const ex = cx, ey = torTop + torH * 0.42, ce = r.colorEstampado ?? "#ffe14a";
      if (r.estampado === "rayo") shape([[ex + 8, ey - 52], [ex - 30, ey + 6], [ex - 4, ey + 6], [ex - 14, ey + 54], [ex + 30, ey - 8], [ex + 4, ey - 8]], ce, 5);
      else if (r.estampado === "estrella") { const pts: P2[] = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 20 : 46; pts.push([ex + Math.cos(a) * rr, ey + Math.sin(a) * rr]); } shape(pts, ce, 5); }
      else { p.ell(ex, ey, 44, 44, ce, 5); p.ell(ex - 15, ey - 10, 5, 9, INK, 0); p.ell(ex + 15, ey - 10, 5, 9, INK, 0); p.arc(ex, ey + 2, 26, 22, 20, 160, 5); }
    }
    if (r.chaqueta) {
      shape([[cx - 120, torTop - 10], [cx - 14, torTop + 70], [cx - 22, hip + 10], [cx - 120, hip + 10]], r.chaqueta, 6);
      shape([[cx + 120, torTop - 10], [cx + 14, torTop + 70], [cx + 22, hip + 10], [cx + 120, hip + 10]], r.chaqueta, 6);
      shape([[cx - 60, torTop + 8], [cx - 14, torTop + 70], [cx - 50, torTop + 70]], mix(r.chaqueta, "#000000", 0.25), 5);
      shape([[cx + 60, torTop + 8], [cx + 14, torTop + 70], [cx + 50, torTop + 70]], mix(r.chaqueta, "#000000", 0.25), 5);
    }
    if (r.chaleco) {
      shape([[cx - 110, torTop + 20], [cx - 10, torTop + 66], [cx - 4, hip - 18], [cx - 110, hip]], r.chaleco, 6);
      shape([[cx + 110, torTop + 20], [cx + 10, torTop + 66], [cx + 4, hip - 18], [cx + 110, hip]], r.chaleco, 6);
      for (let k = 0; k < 4; k++) p.dot(cx + 16, torTop + 88 + k * 26, 6, "#e8e2d0");
      if (r.cadena) { const pts: P2[] = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([cx + 18 + t * 64, torTop + 140 + Math.sin(t * Math.PI) * 26]); }
        pts.forEach(([x, y], k) => k % 1 === 0 && p.ell(x, y, 5, 3.5, "#d9b44a", 2)); }
    }
    if (r.peto) {
      shape([[cx - 62, torTop + 70], [cx + 62, torTop + 70], [cx + 70, hip + 10], [cx - 70, hip + 10]], r.peto, 6);
      g.setLineDash([9, 7]); g.lineWidth = 3; g.strokeStyle = "#f2d16a";
      p.path([[cx - 50, torTop + 82], [cx + 50, torTop + 82], [cx + 56, hip], [cx - 56, hip]], true); g.stroke(); g.setLineDash([]);
      stroke([[cx - 62, torTop + 72], [cx - 74, torTop + 4]], 16, r.peto); stroke([[cx + 62, torTop + 72], [cx + 74, torTop + 4]], 16, r.peto);
      p.dot(cx - 60, torTop + 80, 9, "#e8c35a"); p.dot(cx + 60, torTop + 80, 9, "#e8c35a");
      if (r.parche) { shape([[cx + 6, torTop + 110], [cx + 52, torTop + 106], [cx + 54, torTop + 148], [cx + 8, torTop + 150]], r.parche, 4);
        g.lineWidth = 4; g.strokeStyle = "#fff4e0"; for (let k = 0; k < 3; k++) { const x = cx + 14 + k * 14; p.stroke([[x, torTop + 116], [x + 10, torTop + 128]], 4, "#fff4e0"); p.stroke([[x + 10, torTop + 116], [x, torTop + 128]], 4, "#fff4e0"); } }
    }
    if (r.tirantes) { stroke([[cx - 52, torTop - 4], [cx - 44, hip + 6]], 12, r.tirantes); stroke([[cx + 52, torTop - 4], [cx + 44, hip + 6]], 12, r.tirantes); }
    if (!r.chaleco && !r.chaqueta && !r.peto) for (let k = 0; k < 3; k++) p.dot(cx, torTop + 70 + k * 36, 5.5, mix(r.camisa, "#ffffff", 0.55));
    // cinturilla del pantalón
    shape([[cx - 120, hip - 22], [cx + 120, hip - 22], [cx + 120, hip + 20], [cx - 120, hip + 20]], r.pantalon, 0);
  });
  sombreado(tor, -30, -26, 0.3);
  p.poly(tor, null, OL);
  }
  // cuello: corbata o pajarita
  if (r.corbata) shape([[cx - 10, torTop + 6], [cx + 10, torTop + 6], [cx + 16, torTop + 110], [cx, torTop + 128], [cx - 16, torTop + 110]], r.corbata, 5);
  if (r.pajarita) {
    const pjY = torTop + 30;
    shape([[cx, pjY], [cx - 46, pjY - 22], [cx - 46, pjY + 22]], r.pajarita, 5); shape([[cx, pjY], [cx + 46, pjY - 22], [cx + 46, pjY + 22]], r.pajarita, 5);
    p.dot(cx - 28, pjY - 7, 5, "#ffffff"); p.dot(cx - 32, pjY + 10, 5, "#ffffff"); p.dot(cx + 28, pjY - 7, 5, "#ffffff"); p.dot(cx + 32, pjY + 10, 5, "#ffffff");
    shape(elp(cx, pjY, 11, 13, 16), mix(r.pajarita, "#000000", 0.2), 5);
  }

  // ---------- cabeza ----------
  const head: P2[] = r.epoca ? (() => { const o: P2[] = [], sd = (r.epoca!.semilla ?? 0) * 0.7; for (let k = 0; k <= 64; k++) { const a = (k / 64) * two;
      const rr = 1 + 0.03 * Math.cos(4 * a + Math.PI + sd) + 0.022 * Math.cos(3 * a + Math.PI / 2 + sd * 0.5) + 0.008 * Math.cos(5 * a + 0.9);
      o.push([hcx + Math.cos(a) * headR * 0.97 * rr, hcy + Math.sin(a) * headR * 1.0 * rr]); } return o; })() : elp(hcx, hcy, headR, headR * 0.94, 64);
  const tela = r.velo ?? r.panuelo;
  if (tela && r.epoca) { // capucha estilo época: cae suave de la cabeza a los hombros, sin esquinas
    const W = 104 * (r.epoca.ancho ?? 1), R2 = headR * 1.2, cap: P2[] = [];
    for (let k = 0; k <= 30; k++) { const a = Math.PI * (1 + k / 30); cap.push([hcx + Math.cos(a) * R2, hcy + Math.sin(a) * R2 * 1.02]); }
    cap.push([hcx + R2 * 1.02, hcy + headR * 0.5], [cx + W * 0.98, torTop + 60]);
    for (let k = 1; k < 10; k++) { const u = k / 10; cap.push([cx + W * 0.98 - 2 * W * 0.98 * u, torTop + 60 + Math.sin(u * Math.PI) * 26]); }
    cap.push([cx - W * 0.98, torTop + 60], [hcx - R2 * 1.02, hcy + headR * 0.5]);
    shape(cap, mix(tela, "#000000", 0.12), OL);
  } else if (tela) { // capucha de tela: rodea la cabeza y cae hasta los hombros (María, hasta el pecho)
    const fondo = hcy + headR * (r.velo ? 1.65 : 1.05), anchoB = headR * (r.velo ? 1.32 : 1.2);
    const cap: P2[] = [];
    for (let k = 0; k <= 30; k++) { const a = Math.PI * (1 - 0.06) - Math.PI * 0.88 * (k / 30) * -1; void a; }
    cap.push([hcx - anchoB, fondo]);
    for (let k = 0; k <= 30; k++) { const a = Math.PI * (0.92 + 1.16 * k / 30); cap.push([hcx + Math.cos(a) * headR * 1.17, hcy - 4 + Math.sin(a) * headR * 1.15]); }
    cap.push([hcx + anchoB, fondo]);
    for (let k = 1; k < 12; k++) { const t = k / 12; cap.push([hcx + anchoB - 2 * anchoB * t, fondo + Math.sin(t * Math.PI) * 18]); }
    shape(cap, mix(tela, "#000000", 0.14), OL);
    g.strokeStyle = "rgba(20,10,40,0.18)"; g.lineWidth = 4;
    for (const lado of [-1, 1]) { g.beginPath(); g.moveTo(hcx + lado * headR * 1.05, hcy + headR * 0.3); g.quadraticCurveTo(hcx + lado * headR * 1.2, fondo - 40, hcx + lado * anchoB * 0.92, fondo - 6); g.stroke(); }
  }
  if (r.sombrero === "melena") shape(elp(hcx, hcy + 20, headR * 1.08, headR * 1.0, 48, 150, 390), r.pelo ?? "#3a2a20", OL);
  shape(head, "#fbfbf8");
  sombreado(head, -34, -36, 0.28);
  p.poly(head, null, OL + 2);
  // la cara se desplaza hacia un lado si la persona está girada; de espaldas no se ve
  // estilo época: de lado la cara mira hacia donde va (tres cuartos): rasgos desplazados, ojos más juntos y nariz asomando por el perfil
  const tres = !!r.epoca && Math.abs(giro) > 0.15, gs = Math.sign(giro);
  const fcx = hcx + giro * (r.epoca ? 85 : 50);
  let barbaEpoca = (): void => {};
  // sin nariz para nadie (Ana: en José llamando a la puerta quedaba rara); al girar solo se desplaza la cara
  void gs;
  if (!espaldas) {
  if (rubor) { p.ell(fcx - 64, hcy + 30, 22, 12, "rgba(240,110,120,0.45)", 0); p.ell(fcx + 64, hcy + 30, 22, 12, "rgba(240,110,120,0.45)", 0); }

  // ---------- cara ----------
  const ex = tres ? 40 * (1 - 0.38 * Math.min(1, Math.abs(giro))) : 40, ey = hcy - 8, mx = mira * 7;
  const ojoPunto = (x: number) => { p.ell(x + mx, ey, 9, 13, INK, 0); p.dot(x + mx - 3, ey - 5, 3, "#ffffff"); };
  const ojoGrande = (x: number) => { p.ell(x, ey, 22, 25, "#ffffff", 6); p.ell(x + mx * 1.4, ey + 2, 10, 12, INK, 0); p.dot(x + mx * 1.4 - 3, ey - 3, 3, "#ffffff"); };
  const ojoCerrado = (x: number, arriba = true) => p.arc(x, ey + (arriba ? 6 : -4), 17, 11, arriba ? 200 : 20, arriba ? 340 : 160, 7);
  const parpa = parpadeo > 0.75 && gesto !== "risa" && gesto !== "ojosCerrados";
  const medio = parpadeo > 0.25 && !parpa && gesto !== "risa" && gesto !== "ojosCerrados";   // parpadeo con cuadro intermedio (medio cerrado)
  // cejas
  const ceja = (x: number, lado: number, tipo: string) => {
    const y = ey - 42;
    const pts: Record<string, P2[]> = {
      normal: [[x - 22, y + 2], [x + 22, y - 2]],
      arriba: [[x - 22, y - 2], [x, y - 14], [x + 22, y - 4]],
      // en el cuerpo de época las cejas van bien: enfado = extremo de dentro abajo; triste = extremo de dentro arriba
      enfado: r.epoca ? [[x - 24 * lado, y + 10], [x + 22 * lado, y - 12]] : [[x - 24 * lado, y - 12], [x + 22 * lado, y + 10]],
      triste: r.epoca ? [[x - 22 * lado, y - 10], [x + 22 * lado, y + 8]] : [[x - 22 * lado, y + 8], [x + 22 * lado, y - 10]],
      duda: lado < 0 ? [[x - 22, y + 4], [x + 22, y + 4]] : [[x - 22, y - 6], [x, y - 20], [x + 22, y - 8]],
      chulo: lado < 0 ? [[x - 22, y + 6], [x + 22, y + 2]] : [[x - 22, y - 6], [x + 22, y - 14]],
    };
    p.stroke(pts[tipo] ?? pts.normal, 11);
  };
  const tipoCeja: Record<Gesto, string> = { normal: "normal", sonrisa: "normal", risa: "arriba", sorpresa: "arriba", susto: "arriba", enfado: "enfado", dientes: "enfado",
    duda: "duda", nervioso: "triste", chulo: "chulo", triste: "triste", grito: "enfado", ojosCerrados: "normal" };
  ceja(fcx - ex, -1, tipoCeja[gesto]); ceja(fcx + ex, 1, tipoCeja[gesto]);
  // ojos
  for (const [x, lado] of [[fcx - ex, -1], [fcx + ex, 1]] as const) {
    if (parpa) { ojoCerrado(x, false); continue; }
    if (medio) { p.ell(x + mx, ey + 4, 9, 7, INK, 0); p.stroke([[x - 16, ey - 2], [x + 16, ey - 2]], 6); continue; }
    if (gesto === "risa" || gesto === "ojosCerrados") ojoCerrado(x, true);
    else if (gesto === "sorpresa" || gesto === "susto") ojoGrande(x);
    else if (gesto === "chulo") { ojoPunto(x); p.stroke([[x - 14, ey - 6], [x + 14, ey - 6]], 7); }
    else if (gesto === "enfado" || gesto === "dientes" || gesto === "grito") { ojoPunto(x); p.stroke([[x - 14 * lado, ey - 12], [x + 14 * lado, ey - 2]], 6); }
    else ojoPunto(x);
  }
  if (r.gafas) { p.ell(fcx - ex, ey, 30, 26, null, 6); p.ell(fcx + ex, ey, 30, 26, null, 6); p.stroke([[fcx - 10, ey], [fcx + 10, ey]], 6); }
  if (r.gafasSol) { shape([[fcx - ex - 36, ey - 22], [fcx - 8, ey - 22], [fcx - 12, ey + 14], [fcx - ex - 30, ey + 18]], r.gafasSol, 6); shape([[fcx + ex + 36, ey - 22], [fcx + 8, ey - 22], [fcx + 12, ey + 14], [fcx + ex + 30, ey + 18]], r.gafasSol, 6);
    p.stroke([[fcx - 8, ey - 16], [fcx + 8, ey - 16]], 6); p.stroke([[fcx - ex - 24, ey - 12], [fcx - ex - 8, ey - 2]], 4, "rgba(255,255,255,0.45)"); p.stroke([[fcx + ex - 4, ey - 12], [fcx + ex + 12, ey - 2]], 4, "rgba(255,255,255,0.45)"); }
  // boca
  const my = hcy + 52;
  const boca = () => {
    switch (gesto) {
      case "sonrisa": p.arc(fcx, my - 16, 34, 20, 20, 160, 8); break;
      case "risa": shape([[fcx - 44, my - 10], [fcx + 44, my - 10], [fcx + 30, my + 26], [fcx, my + 36], [fcx - 30, my + 26]], "#5a1a26", 7);
        shape([[fcx - 36, my - 8], [fcx + 36, my - 8], [fcx + 30, my + 4], [fcx - 30, my + 4]], "#ffffff", 0); p.ell(fcx, my + 22, 18, 9, "#e06070", 0); break;
      case "sorpresa": shape(elp(fcx, my, 16, 22, 24), "#5a1a26", 7); break;
      case "susto": shape(elp(fcx, my + 4, 28, 30, 28), "#5a1a26", 7); p.ell(fcx, my + 22, 16, 8, "#e06070", 0); break;
      case "grito": shape([[fcx - 40, my - 18], [fcx + 40, my - 18], [fcx + 26, my + 34], [fcx - 26, my + 34]], "#5a1a26", 7);
        shape([[fcx - 34, my - 15], [fcx + 34, my - 15], [fcx + 31, my - 4], [fcx - 31, my - 4]], "#ffffff", 0); break;
      case "dientes": shape([[fcx - 40, my - 14], [fcx + 40, my - 14], [fcx + 40, my + 14], [fcx - 40, my + 14]], "#ffffff", 7);
        p.stroke([[fcx - 40, my], [fcx + 40, my]], 4); for (let k = -2; k <= 2; k++) p.stroke([[fcx + k * 16, my - 14], [fcx + k * 16, my + 14]], 4); break;
      case "enfado": p.arc(fcx, my + 16, 30, 16, 200, 340, 8); break;
      case "triste": p.arc(fcx, my + 14, 26, 14, 200, 340, 7); break;
      case "duda": p.stroke([[fcx - 26, my + 4], [fcx + 24, my - 6]], 8); break;
      case "nervioso": { const pts: P2[] = []; for (let k = 0; k <= 8; k++) pts.push([fcx - 30 + k * 7.5, my + (k % 2 ? -6 : 6)]); p.stroke(pts, 6); break; }
      case "chulo": p.stroke([[fcx - 28, my + 2], [fcx + 6, my + 4], [fcx + 32, my - 10]], 8); break;
      case "ojosCerrados": p.arc(fcx, my - 10, 22, 12, 20, 160, 7); break;
      default: p.stroke([[fcx - 22, my], [fcx + 22, my]], 8);
    }
  };
  barbaEpoca = () => { // barba recortada: solo mandíbula y barbilla, la boca queda a la vista; bigote fino
    const bpts: P2[] = [];
    const bo = tres ? giro * 26 : 0; for (let k = 0; k <= 20; k++) { const a = Math.PI * (0.06 + 0.88 * k / 20); bpts.push([hcx + bo + Math.cos(a) * headR * (0.93 - Math.abs(bo) / 260), hcy + 18 + Math.sin(a) * headR * 0.86]); }
    const bw = 70 - Math.abs(bo) * 0.9; for (let k = 0; k <= 10; k++) { const u = k / 10; bpts.push([hcx + bo * 1.6 - bw + 2 * bw * u, my + 22 + Math.sin(u * Math.PI) * 6]); }
    shape(bpts, r.barba!, 7);
    shape([[fcx - 4, my - 20], [fcx - 40, my - 10], [fcx - 44, my - 20], [fcx - 14, my - 28]], r.barba!, 0); shape([[fcx + 4, my - 20], [fcx + 40, my - 10], [fcx + 44, my - 20], [fcx + 14, my - 28]], r.barba!, 0);
  };
  if (r.barba && r.epoca) { barbaEpoca();  } else if (r.barba) {
    const bpts: P2[] = [];
    for (let k = 0; k <= 20; k++) { const a = Math.PI * (0.02 + 0.96 * k / 20); bpts.push([hcx + Math.cos(a) * headR * 0.88, hcy + 28 + Math.sin(a) * headR * 0.9]); }
    bpts.push([fcx + 30, my + 10], [fcx + 44, my - 22], [fcx - 44, my - 22], [fcx - 30, my + 10]);
    shape(bpts, r.barba, 7);
    shape([[fcx, my - 22], [fcx - 46, my - 12], [fcx - 52, my - 28], [fcx - 16, my - 34]], r.barba, 0); shape([[fcx, my - 22], [fcx + 46, my - 12], [fcx + 52, my - 28], [fcx + 16, my - 34]], r.barba, 0);
    p.arc(fcx - 30, my + 40, 10, 8, 20, 160, 3, "rgba(255,255,255,0.2)"); p.arc(fcx + 26, my + 54, 10, 8, 20, 160, 3, "rgba(255,255,255,0.2)");
  }
  // boca que habla, como Rick: media luna ancha con los dientes de arriba siempre a la vista; la forma sigue la sílaba
  // (m/b/p cerrada, f/v dientes sobre el labio, a grande, e/i ancha, o redonda, u pequeña) y la abertura sigue el volumen
  const bocaHabla = () => {
    const k = habla, f = bocaForma || "e";
    if (f === "m") { p.arc(fcx, my - 14, 30, 14, 20, 160, 8); return; }
    if (f === "f") { p.stroke([[fcx - 22, my - 4], [fcx + 22, my - 4]], 8); return; }
    if (f === "o" || f === "u") {
      const rx = f === "o" ? 16 : 11, ry = (f === "o" ? 19 : 12) * (0.5 + 0.5 * k), poly = elp(fcx, my + 4, rx, ry, 28);
      shape(poly, "#1f1a2c", 7);
      return;
    }
    const w = f === "a" ? 30 : f === "rest" ? 20 : 32, d = (f === "a" ? 30 : f === "rest" ? 9 : 18) * (0.45 + 0.55 * k), top = my - 10;
    const poly: P2[] = [];
    for (let t = 0; t <= 12; t++) { const u = t / 6 - 1; poly.push([fcx + w * u, top - 3 * (1 - u * u) + 6 * u * u]); }
    for (let t = 12; t >= 0; t--) { const u = t / 6 - 1; poly.push([fcx + w * u * 0.96, top + 6 * u * u + d * (1 - u * u)]); }
    shape(poly, "#1f1a2c", 7);
    p.clip(poly, () => {
      // como Rick: al hablar, boca oscura pequeña; los dientes solo asoman en las aes más fuertes
      if (f === "a" && k > 0.9) { const th = Math.min(7, d * 0.25); g.fillStyle = "#fbf8f0"; g.fillRect(fcx - w * 0.6, top - 6, w * 1.2, th + 6); }
      if (d > 24) { g.fillStyle = "#d84a5c"; g.beginPath(); g.ellipse(fcx, top + d + 2, w * 0.45, d * 0.32, 0, 0, Math.PI * 2); g.fill(); }
    });
  };
  if (habla > 0) bocaHabla(); else boca();
  if (r.bigote) { shape([[fcx, my - 22], [fcx - 46, my - 12], [fcx - 54, my - 26], [fcx - 20, my - 36]], r.pelo ?? INK, 0); shape([[fcx, my - 22], [fcx + 46, my - 12], [fcx + 54, my - 26], [fcx + 20, my - 36]], r.pelo ?? INK, 0); }
  if (sudor) { shape([[fcx + headR * 0.78, hcy - 44], [fcx + headR * 0.7, hcy - 10], [fcx + headR * 0.86, hcy - 8]], "#7fd0ff", 4); }

  }
  // ---------- sombrero / pelo ----------
  const cs = r.colorSombrero ?? "#2a2430";
  const top = hcy - headR * 0.94;
  if (espaldas && r.sombrero !== "gorro") {
    const col = tela ? mix(tela, "#000000", 0.08) : r.sombrero === "cresta" ? mix(r.pelo ?? "#2b1d1a", "#ffffff", 0.15) : r.pelo ?? "#2b1d1a";
    p.clip(head, () => { g.fillStyle = col; g.beginPath(); g.ellipse(hcx, hcy - headR * 0.25, headR * 1.05, headR * 0.95, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hcx + k * 24, hcy - headR * 0.8); g.quadraticCurveTo(hcx + k * 30, hcy, hcx + k * 26, hcy + headR * 0.5); g.stroke(); } });
    p.poly(head, null, OL + 2);
  }
  switch (r.sombrero ?? "pelo") {
    case "rizos": {
      const col = r.pelo ?? "#2b1d1a";
      for (let k = 0; k <= 12; k++) { const a = Math.PI * (0.92 + (k / 12) * 1.16); p.ell(hcx + Math.cos(a) * headR * 0.98, hcy + Math.sin(a) * headR * 0.92 - 6, 34, 32, col, 6); }
      shape(elp(hcx, hcy - headR * 0.55, headR * 0.92, headR * 0.5, 30, 180, 360), col, 0);
      for (let k = 0; k < 5; k++) p.arc(hcx - 60 + k * 30, hcy - headR * 0.8, 10, 9, 200, 340, 3, "rgba(255,255,255,0.22)");
      break;
    }
    case "cresta": {
      const col = r.colorSombrero ?? "#ff3d8b";
      shape(elp(hcx, hcy, headR * 1.0, headR * 0.98, 24, 205, 335), mix(r.pelo ?? "#2b1d1a", "#ffffff", 0.15), 5);
      const pts: P2[] = [[hcx - 56, top + 40]];
      for (let k = 0; k < 5; k++) { const x = hcx - 46 + k * 23; pts.push([x - 4, top - 60 - (k === 2 ? 20 : k % 2 ? 6 : 0)]); pts.push([x + 10, top + 16]); }
      pts.push([hcx + 60, top + 40]);
      shape(pts, col, 7); break;
    }
    case "pelo": case "melena": case "cinta": if (r.epoca && r.epoca.calvo) {
      // pelo a los lados; al girar, el del lado de la cara se esconde y el de atrás se mete hacia el centro
      const gT = Math.abs(giro) > 0.15 ? Math.sign(giro) : 0;
      for (const sd of [-1, 1]) { if (gT && sd === gT) continue; shape(elp(hcx + sd * headR * (gT ? 0.72 : 0.9), hcy - headR * 0.02, gT ? 20 : 15, 34, 20), r.pelo ?? "#3a2a20", 5); }
      g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 6; g.beginPath(); g.ellipse(hcx - 20, hcy - headR * 0.7, 30, 12, -0.3, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      break;
    } else if (r.epoca && !(r.velo || r.panuelo)) { // pelo de época: casquete suave con flequillo ondulado, sin picos
      const pts: P2[] = [];
      for (let k = 0; k <= 28; k++) { const a = Math.PI * (1.1 + 0.8 * k / 28); pts.push([hcx + Math.cos(a) * headR * 1.03, hcy + Math.sin(a) * headR * 1.04]); }
      for (let k = 0; k <= 6; k++) { const u = k / 6, x = hcx + headR * 0.92 - 2 * headR * 0.92 * u; pts.push([x, hcy - headR * 0.5 + Math.sin(u * Math.PI * 3) * 9 - Math.sin(u * Math.PI) * 6 + (Math.abs(giro) > 0.15 ? -Math.sign(giro) * (u - 0.5) * 30 : 0)]); }
      shape(pts, r.pelo ?? "#3a2a20", 8);
      g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 5; g.beginPath(); g.ellipse(hcx - 10, hcy - headR * 0.7, headR * 0.6, headR * 0.22, -0.15, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
      break;
    } else {
      const largo = r.sombrero === "melena", pts: P2[] = [];
      for (let k = 0; k <= 24; k++) { const a = Math.PI * (1 + k / 24); pts.push([hcx + Math.cos(a) * headR * 1.04, hcy + Math.sin(a) * headR * 1.0]); }
      // flequillo: mechones de derecha a izquierda
      const fy = hcy - headR * 0.6, n = 6;
      for (let k = 0; k <= n; k++) { const x = hcx + headR * 1.0 - (2 * headR * 1.0 * k) / n; pts.push([x, fy + (k % 2 ? 26 : 0) + (largo && (k === 0 || k === n) ? 90 : 0)]); }
      shape(pts, r.pelo ?? "#3a2a20", 8);
      p.stroke([[hcx - 30, top + 20], [hcx - 10, fy + 6]], 4, "rgba(255,255,255,0.18)"); p.stroke([[hcx + 26, top + 18], [hcx + 40, fy + 4]], 4, "rgba(255,255,255,0.18)");
      if (r.sombrero === "cinta") { shape(elp(hcx, fy + 14, headR * 1.06, 22, 40), cs, 6); p.clip(elp(hcx, fy + 14, headR * 1.06, 22, 40), () => { g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(hcx - headR * 1.1, fy + 8, headR * 2.2, 6); }); }
      break;
    }
    case "gorra": {
      shape(elp(hcx, top + 46, headR * 0.98, 70, 40, 180, 360), cs, OL);
      shape([[hcx - 20, top + 40], [hcx + headR * 1.25, top + 34], [hcx + headR * 1.3, top + 52], [hcx - 10, top + 58]], mix(cs, "#000000", 0.2), 7);
      g.setLineDash([8, 6]); p.arc(hcx, top + 46, headR * 0.8, 52, 200, 340, 3, "#fff2d0"); g.setLineDash([]);
      p.dot(hcx, top - 22, 9, mix(cs, "#000000", 0.3)); break;
    }
    case "gorraAtras": {
      shape(elp(hcx, top + 46, headR * 0.98, 70, 40, 180, 360), cs, OL);
      shape([[hcx + 10, top + 40], [hcx - headR * 1.22, top + 18], [hcx - headR * 1.26, top + 36], [hcx, top + 58]], mix(cs, "#000000", 0.25), 7);
      shape([[hcx - 20, top + 2], [hcx + 20, top + 2], [hcx + 18, top + 18], [hcx - 18, top + 18]], mix(cs, "#ffffff", 0.35), 4);
      p.dot(hcx, top - 22, 9, mix(cs, "#000000", 0.3)); break;
    }
    case "bombin": shape(elp(hcx, top + 34, headR * 1.15, 20, 32), cs, OL); shape(elp(hcx, top + 20, headR * 0.72, 62, 40, 180, 360), cs, OL);
      shape([[hcx - headR * 0.72, top + 14], [hcx + headR * 0.72, top + 14], [hcx + headR * 0.72, top + 26], [hcx - headR * 0.72, top + 26]], "#7a2a2a", 0); break;
    case "canotier": shape(elp(hcx, top + 36, headR * 1.2, 18, 32), "#e6c27a", OL);
      shape([[hcx - 76, top + 30], [hcx - 72, top - 20], [hcx + 72, top - 20], [hcx + 76, top + 30]], "#e6c27a", OL);
      shape([[hcx - 75, top + 4], [hcx + 75, top + 4], [hcx + 75, top + 22], [hcx - 75, top + 22]], cs, 5); break;
    case "chistera": shape(elp(hcx, top + 34, headR * 1.15, 18, 32), cs, OL); shape([[hcx - 66, top + 30], [hcx - 66, top - 110], [hcx + 66, top - 110], [hcx + 66, top + 30]], cs, OL);
      shape([[hcx - 66, top + 4], [hcx + 66, top + 4], [hcx + 66, top + 24], [hcx - 66, top + 24]], "#a02a2a", 0); break;
    case "gorro": shape(elp(hcx, top + 50, headR * 0.98, 80, 40, 180, 360), cs, OL);
      shape([[hcx - headR, top + 40], [hcx + headR, top + 40], [hcx + headR, top + 66], [hcx - headR, top + 66]], mix(cs, "#ffffff", 0.25), 7); p.dot(hcx, top - 34, 18, "#fff4e0"); break;
    default: break;
  }
  if (tela && !espaldas && r.epoca) {
    // hueco de la cara ovalado: la tela tapa la parte de arriba y los lados de la cabeza; asoma el pelo
    const co = r.epoca && Math.abs(giro) > 0.15 ? giro * 34 : 0, cara: P2[] = elp(hcx + co, hcy + headR * 0.08, headR * 0.84, headR * 0.86, 48);
    if (r.velo) p.clip(cara, () => { g.fillStyle = r.pelo ?? "#3a2418"; g.beginPath(); g.moveTo(hcx - headR, hcy - headR);
      g.lineTo(hcx + headR, hcy - headR); g.lineTo(hcx + headR, hcy - headR * 0.38); g.quadraticCurveTo(hcx + co + headR * 0.45, hcy - headR * 0.66, hcx + co, hcy - headR * 0.56);
      g.quadraticCurveTo(hcx + co - headR * 0.45, hcy - headR * 0.66, hcx - headR, hcy - headR * 0.38); g.fill(); });
    const banda: P2[] = [];
    for (let k = 0; k <= 32; k++) { const a = Math.PI * (0.78 + 1.44 * k / 32); banda.push([hcx + Math.cos(a) * headR * 1.2, hcy + Math.sin(a) * headR * 1.224]); }
    for (let k = 32; k >= 0; k--) { const a = Math.PI * (0.78 + 1.44 * k / 32); banda.push([hcx + co + Math.cos(a) * headR * 0.84, hcy + headR * 0.08 + Math.sin(a) * headR * 0.86]); }
    shape(banda, tela, OL);
    g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 5; g.beginPath(); g.ellipse(hcx, hcy - headR * 0.05, headR * 1.02, headR * 1.02, 0, Math.PI * 1.2, Math.PI * 1.5); g.stroke();
    if (r.panuelo) p.arc(hcx, hcy - headR * 0.55, headR * 0.98, headR * 0.3, 195, 345, 11, "#3a2414");
    if (r.barba) barbaEpoca();
    // con capucha no asoma la nariz (Ana): basta con desplazar la cara
  } else if (tela && !espaldas) {
    p.clip(head, () => { g.fillStyle = tela; g.beginPath(); g.ellipse(hcx, hcy - headR * 0.62, headR * 1.1, headR * 0.5, 0, Math.PI, Math.PI * 2); g.lineTo(hcx + headR * 1.1, hcy - headR * 0.4); g.lineTo(hcx - headR * 1.1, hcy - headR * 0.4); g.fill(); });
    shape([[hcx - headR * 1.02, hcy - headR * 0.42], [hcx - headR * 0.9, hcy - headR * 0.9], [hcx, hcy - headR * 1.12], [hcx + headR * 0.9, hcy - headR * 0.9], [hcx + headR * 1.02, hcy - headR * 0.42], [hcx + headR * 0.86, hcy - headR * 0.3], [hcx, hcy - headR * 0.5], [hcx - headR * 0.86, hcy - headR * 0.3]], tela, 7);
    // caída a los lados de la cara
    shape([[hcx - headR * 1.02, hcy - headR * 0.42], [hcx - headR * 0.86, hcy - headR * 0.3], [hcx - headR * 0.98, hcy + headR * 0.4], [hcx - headR * 1.2, hcy + headR * 0.5]], tela, 6);
    shape([[hcx + headR * 1.02, hcy - headR * 0.42], [hcx + headR * 0.86, hcy - headR * 0.3], [hcx + headR * 0.98, hcy + headR * 0.4], [hcx + headR * 1.2, hcy + headR * 0.5]], tela, 6);
    if (r.panuelo) { p.arc(hcx, hcy - headR * 0.5, headR * 1.0, headR * 0.28, 190, 350, 12, "#3a2414"); }
    if (r.velo) { g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 5; g.beginPath(); g.ellipse(hcx, hcy - headR * 0.52, headR * 0.92, headR * 0.3, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
  }
  if (r.laurel) {
    for (let k = 0; k < 9; k++) for (const lado of [-1, 1]) { const a = Math.PI * (1.5 + lado * (0.12 + k * 0.08)); const x = hcx + Math.cos(a) * headR * 0.98, y = hcy - 20 + Math.sin(a) * headR * 0.72;
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + lado * 0.6); shape(elp(0, 0, 18, 8, 14), "#d9b13a", 3); g.restore(); }
  }
  if (r.halo) {
    const hg = g.createRadialGradient(hcx, hcy - headR * 1.15, 10, hcx, hcy - headR * 1.15, 140); hg.addColorStop(0, "rgba(255,240,170,0.55)"); hg.addColorStop(1, "rgba(255,240,170,0)");
    g.fillStyle = hg; g.fillRect(hcx - 150, hcy - headR * 1.15 - 150, 300, 300);
    g.lineWidth = 10; g.strokeStyle = "#f5d76a"; g.beginPath(); g.ellipse(hcx, hcy - headR * 1.18, headR * 0.72, 22, 0, 0, two); g.stroke();
    g.lineWidth = 3; g.strokeStyle = "#fff6c8"; g.stroke();
  }
  if (r.auriculares) {
    p.arc(hcx, hcy - 10, headR * 1.04, headR * 1.0, 190, 350, 16);
    shape([[hcx - headR - 16, hcy - 30], [hcx - headR + 12, hcy - 30], [hcx - headR + 12, hcy + 34], [hcx - headR - 16, hcy + 34]], "#3a3a48", 7);
    shape([[hcx + headR - 12, hcy - 30], [hcx + headR + 16, hcy - 30], [hcx + headR + 16, hcy + 34], [hcx + headR - 12, hcy + 34]], "#3a3a48", 7);
  }
  if (r.epoca?.turbante) { const tc = r.epoca.turbante, ty = hcy - headR * 0.42; // turbante enrollado
    const tu: P2[] = []; for (let k = 0; k <= 30; k++) { const a = Math.PI * (1 + k / 30); tu.push([hcx + Math.cos(a) * headR * 1.12, ty + Math.sin(a) * headR * 0.85]); }
    tu.push([hcx + headR * 1.1, ty + 26]); for (let k = 1; k < 10; k++) { const u = k / 10; tu.push([hcx + headR * 1.1 - 2.2 * headR * u, ty + 26 + Math.sin(u * Math.PI) * 10]); } tu.push([hcx - headR * 1.1, ty + 26]);
    shape(tu, tc, OL); p.clip(tu, () => { g.strokeStyle = "rgba(20,10,40,0.3)"; g.lineWidth = 7; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(hcx - headR * 1.2, ty + 10 - k * 30); g.quadraticCurveTo(hcx, ty - 30 - k * 30, hcx + headR * 1.2, ty - 10 - k * 34); g.stroke(); } });
    shape(elp(hcx + headR * 0.3, ty - headR * 0.55, 18, 14, 20), mix(tc, "#000000", 0.2), 5);
  }
  if (r.epoca?.bigote && !espaldas) { const bc = r.epoca.bigote, my = hcy + 52; for (const sd of [-1, 1]) shape([[fcx, my - 22], [fcx + sd * 46, my - 18], [fcx + sd * 58, my - 2], [fcx + sd * 40, my - 10], [fcx, my - 12]], bc, 5); }
  if (r.epoca?.bebe) { const bx = cx + 6, by = torTop + 140; // niño en brazos
    g.save(); g.translate(bx, by); g.rotate(-0.25); shape(elp(0, 0, 70, 38, 30), "#e8dcc4", 6); shape(elp(-48, -6, 30, 30, 24), "#fbfbf8", 6); p.dot(-56, -10, 4, INK); p.dot(-42, -10, 4, INK); p.arc(-49, 2, 8, 5, 20, 160, 4); g.restore(); }
  if (r.epoca?.cantaro) { const jl = giro > 0.15 ? -1 : 1, b = brazo(jl), [jx0, jy] = b.mano, jx = jl > 0 ? jx0 : jx0 - 60, jc = r.epoca.cantaro; // cántaro apoyado en la cadera, cogido por el asa
    const jar: P2[] = []; for (let k = 0; k <= 24; k++) { const t = k / 24, a = t * two; jar.push([jx + 30 + Math.cos(a) * 54 * (0.7 + 0.3 * Math.sin(a + 1.2) ** 2), jy + 48 + Math.sin(a) * 64]); }
    shape(jar, jc, 6); shape([[jx + 14, jy - 14], [jx + 46, jy - 14], [jx + 42, jy - 30], [jx + 18, jy - 30]], mix(jc, "#000000", 0.15), 5);
    p.arc(jx + 30, jy + 34, 34, 12, 20, 160, 5, "rgba(255,255,255,0.35)"); }
  if (r.epoca?.cesta) { const by = torTop + 168; // cesta con panes
    for (const [dx, dy] of [[-40, -18], [0, -26], [40, -18], [-18, -34], [22, -38]]) shape(elp(cx + dx, by + dy, 24, 14, 16), "#d9a35a", 5);
    const cs: P2[] = [[cx - 86, by - 20], [cx + 86, by - 20], [cx + 70, by + 40], [cx - 70, by + 40]]; shape(cs, "#b0854a", 7);
    p.clip(cs, () => { g.strokeStyle = "rgba(60,35,15,0.45)"; g.lineWidth = 4; for (let k = -90; k < 90; k += 18) { g.beginPath(); g.moveTo(cx + k, by - 20); g.lineTo(cx + k + 20, by + 40); g.stroke(); } });
  }
  if (r.epoca?.cordero) { const bx = cx + 4, by = torTop + 132; // corderito en brazos
    for (let k = 0; k < 9; k++) { const a = (k / 9) * two; shape(elp(bx + 8 + Math.cos(a) * 46, by + Math.sin(a) * 26, 22, 20, 16), "#f4f0e6", 5); }
    shape(elp(bx + 8, by, 50, 30, 24), "#f4f0e6", 0);
    shape(elp(bx - 52, by - 14, 22, 26, 20), "#3a3030", 5); shape(elp(bx - 70, by - 30, 14, 7, 12), "#3a3030", 4); shape(elp(bx - 34, by - 34, 14, 7, 12), "#3a3030", 4);
    p.dot(bx - 59, by - 18, 4, "#ffffff"); p.dot(bx - 45, by - 18, 4, "#ffffff");
  }
  if (r.epoca?.casco) { const c0 = r.epoca.casco, ty = hcy - headR * 0.35;
    // penacho rojo
    const pen: P2[] = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (1.05 + 0.9 * k / 16); pen.push([hcx + Math.cos(a) * headR * 0.9, hcy - headR * 0.95 + Math.sin(a) * headR * 0.55]); }
    for (let k = 16; k >= 0; k--) { const a = Math.PI * (1.05 + 0.9 * k / 16); pen.push([hcx + Math.cos(a) * headR * 0.7, hcy - headR * 0.92 + Math.sin(a) * headR * 0.3]); }
    shape(pen, "#c2302a", 6);
    const cas: P2[] = []; for (let k = 0; k <= 30; k++) { const a = Math.PI * (1 + k / 30); cas.push([hcx + Math.cos(a) * headR * 1.06, hcy - headR * 0.1 + Math.sin(a) * headR * 0.98]); }
    cas.push([hcx + headR * 1.06, ty + 20], [hcx - headR * 1.06, ty + 20]);
    shape(cas, c0, OL); p.arc(hcx - 20, hcy - headR * 0.7, headR * 0.5, headR * 0.3, 200, 300, 6, "rgba(255,255,255,0.55)");
    shape([[hcx - headR * 1.12, ty + 6], [hcx + headR * 1.12, ty + 6], [hcx + headR * 1.08, ty + 30], [hcx - headR * 1.08, ty + 30]], mix(c0, "#000000", 0.25), 6);
    for (const sd of [-1, 1]) shape([[hcx + sd * headR * 0.98, ty + 26], [hcx + sd * headR * 0.74, ty + 26], [hcx + sd * headR * 0.76, hcy + headR * 0.55], [hcx + sd * headR * 0.96, hcy + headR * 0.5]], c0, 6);
  }
  if (r.epoca?.lanza) { const b = brazo(1), [lx, ly] = b.mano; stroke([[lx + 6, sole - 8], [lx - 4, ly - 330]], 11, "#7a4a26"); shape([[lx - 4, ly - 400], [lx + 14, ly - 330], [lx - 22, ly - 330]], "#b8bcc6", 6); }
  if (r.epoca?.tablilla) { const ty = torTop + 150; g.save(); g.translate(cx, ty); g.rotate(-0.06);
    shape([[-78, -56], [78, -56], [78, 56], [-78, 56]], "#9a6a3a", 7); shape([[-64, -44], [64, -44], [64, 44], [-64, 44]], "#d8c27a", 4);
    for (let k = 0; k < 4; k++) p.stroke([[-50, -26 + k * 18], [30 - (k % 2) * 30, -26 + k * 18]], 4, "rgba(60,40,20,0.7)");
    stroke([[60, -80], [96, 20]], 7, "#e8dcc0"); g.restore(); }
  if (r.cayado) { const b = brazo(1), [mx2, my2] = b.mano;
    stroke([[mx2 + 4, my2 + 10], [mx2 + 8, sole - 10]], 12, "#6b4426"); stroke([[mx2 + 4, my2 + 10], [mx2 + 2, my2 - 150]], 12, "#6b4426");
    p.arc(mx2 + 36, my2 - 150, 34, 34, 180, 360, 12, "#6b4426"); stroke([[mx2 + 70, my2 - 150], [mx2 + 70, my2 - 128]], 12, "#6b4426"); }
  if (r.epoca) pintaBrazo(-1);
  if (pose === "martilla") { const b = brazo(1), [hx, hy] = b.mano, k = Math.abs(Math.sin(two * fase * 2)); // martillo: arriba en vertical, abajo golpeando de plano
    const an = -Math.PI / 2 + (1 - k) * 1.3, ex2 = hx + Math.cos(an) * 84, ey2 = hy + Math.sin(an) * 84;
    stroke([[hx - Math.cos(an) * 12, hy - Math.sin(an) * 12], [ex2, ey2]], 12, "#9a6a3a"); g.save(); g.translate(ex2, ey2); g.rotate(an + Math.PI / 2); shape([[-34, -16], [30, -16], [34, 0], [30, 14], [-34, 14]], "#8a8a96", 6); g.restore(); }
  pintaBrazo(1);
};
