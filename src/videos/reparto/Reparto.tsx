// Hojas de reparto de la Navidad: cada personaje en su imagen, con variantes, para elegir con Ana antes de tocar el vídeo
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, delayRender, continueRender } from "remotion";
import { Pen } from "../../motor3d/toon";
import { muneco, Ropa, MunecoOpts } from "../../motor25d/muneco";

const MARIA: Ropa = { camisa: "#efe6d2", pantalon: "#efe6d2", tunica: "#efe6d2", fajin: "#c9a06b", velo: "#3f6fb5", zapatos: "#6b4426", sombrero: "pelo", pelo: "#3a2418", epoca: { ancho: 0.88, semilla: 1 } };
const JOSE_J: Ropa = { camisa: "#a87445", pantalon: "#a87445", tunica: "#a87445", fajin: "#5a3a22", manto: "#dcc8a0", barba: "#3a2418", pelo: "#3a2418", sombrero: "pelo", zapatos: "#4a3020", epoca: { ancho: 1.0, rayas: "#8a5a3a", herramientas: true, semilla: 2 } };
const JOSE_M: Ropa = { ...JOSE_J, barba: "#9a9690", pelo: "#9a9690", epoca: { ...JOSE_J.epoca, semilla: 5 } };
const GABRIEL: Ropa = { camisa: "#fbfaf5", pantalon: "#fbfaf5", tunica: "#fbfaf5", fajin: "#e8c35a", alas: "#ffffff", halo: true, sombrero: "pelo", pelo: "#c9a06b", zapatos: "#e8c35a", epoca: { ancho: 0.95, brillo: true, semilla: 3 } };
const GABRIEL_SH: Ropa = { ...GABRIEL, halo: false };
const GABRIEL_OS: Ropa = { ...GABRIEL, pelo: "#5a3a22", epoca: { ...GABRIEL.epoca, semilla: 4 } };

const AUG_A: Ropa = { camisa: "#f4efe2", pantalon: "#f4efe2", tunica: "#f4efe2", manto: "#7a2a7a", laurel: true, sombrero: "pelo", pelo: "#3a2a20", zapatos: "#8a5a30", epoca: { ancho: 1.18, banda: "#7a2a7a", semilla: 6 } };
const AUG_B: Ropa = { ...AUG_A, tunica: "#7a2a7a", camisa: "#7a2a7a", manto: "#f2d27a", pelo: "#c9a06b", epoca: { ancho: 1.05, banda: "#f2d27a", semilla: 7 } };
const ESCRIBA: Ropa = { camisa: "#c9b48a", pantalon: "#c9b48a", tunica: "#c9b48a", fajin: "#6a4a2a", sombrero: "pelo", pelo: "#5a4a3a", zapatos: "#5a3a22", epoca: { ancho: 1.05, calvo: true, tablilla: true, semilla: 8 } };
const SOLDADO: Ropa = { camisa: "#b0352a", pantalon: "#b0352a", tunica: "#b0352a", sombrero: "nada", zapatos: "#5a3a22", epoca: { ancho: 1.0, corta: true, armadura: true, casco: "#c9a64a", lanza: true, semilla: 9 } };
type V = { r: Ropa; o: MunecoOpts; n: string };
export const HOJAS: Record<string, { titulo: string; v: V[] }> = {
  maria: { titulo: "María", v: [
    { n: "A · de frente", r: MARIA, o: { gesto: "sonrisa" } },
    { n: "B · hablando", r: MARIA, o: { gesto: "normal", habla: 0.7, bocaForma: "a", pose: "manosJuntas" } },
    { n: "C · embarazada", r: { ...MARIA, epoca: { ...MARIA.epoca, embarazada: true } }, o: { gesto: "sonrisa", giro: 0.5, mira: 1 } },
    { n: "D · andando hacia la derecha", r: { ...MARIA, epoca: { ...MARIA.epoca, embarazada: true } }, o: { gesto: "normal", pose: "anda", fase: 0.15, giro: 0.7, mira: 1 } },
  ] },
  jose: { titulo: "José", v: [
    { n: "A · joven (unos 30)", r: JOSE_J, o: { gesto: "sonrisa" } },
    { n: "A · joven, con bastón en el viaje", r: { ...JOSE_J, cayado: true, epoca: { ...JOSE_J.epoca, herramientas: false } }, o: { gesto: "normal", pose: "anda", fase: 0.15, giro: 0.7, mira: 1 } },
    { n: "B · mayor, con canas", r: JOSE_M, o: { gesto: "sonrisa" } },
    { n: "B · mayor, preocupado", r: JOSE_M, o: { gesto: "duda", pose: "brazosCruzados" } },
  ] },
  andando: { titulo: "De lado: la cara mira hacia donde andan", v: [
    { n: "María → derecha", r: { ...MARIA, epoca: { ...MARIA.epoca, embarazada: true } }, o: { gesto: "normal", pose: "anda", fase: 0.15, giro: 0.8, mira: 1 } },
    { n: "María ← izquierda", r: { ...MARIA, epoca: { ...MARIA.epoca, embarazada: true } }, o: { gesto: "sonrisa", pose: "anda", fase: 0.65, giro: -0.8, mira: -1 } },
    { n: "José → derecha", r: { ...JOSE_J, cayado: true, epoca: { ...JOSE_J.epoca, herramientas: false } }, o: { gesto: "normal", pose: "anda", fase: 0.15, giro: 0.8, mira: 1 } },
    { n: "Gabriel ← izquierda", r: GABRIEL_SH, o: { gesto: "sonrisa", pose: "quieto", giro: -0.8, mira: -1 } },
  ] },
  roma: { titulo: "Augusto, el escriba y el soldado", v: [
    { n: "Augusto A · toga blanca", r: AUG_A, o: { gesto: "chulo", pose: "senala" } },
    { n: "Augusto B · túnica morada", r: AUG_B, o: { gesto: "chulo", pose: "brazosCruzados" } },
    { n: "Escriba del censo", r: ESCRIBA, o: { gesto: "duda", pose: "sostiene" } },
    { n: "Soldado romano", r: SOLDADO, o: { gesto: "enfado", pose: "quieto" } },
  ] },
  gabriel: { titulo: "Gabriel (estilo Rick, sencillo)", v: [
    { n: "A · con aro de luz", r: GABRIEL, o: { gesto: "sonrisa", pose: "brazosAbiertos" } },
    { n: "B · sin aro, solo brillo", r: GABRIEL_SH, o: { gesto: "sonrisa", pose: "brazosAbiertos" } },
    { n: "C · pelo oscuro", r: GABRIEL_OS, o: { gesto: "sonrisa", pose: "brazosAbiertos" } },
    { n: "A · hablando", r: GABRIEL, o: { gesto: "normal", habla: 0.7, bocaForma: "e", pose: "quieto" } },
  ] },
};
export const Reparto: React.FC<{ hoja?: string }> = ({ hoja = "maria" }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = React.useState(() => delayRender("reparto"));
  const H = HOJAS[hoja] ?? HOJAS.maria;
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, "#f3e6cc"); gr.addColorStop(0.72, "#e8d3ab"); gr.addColorStop(1, "#cfb184"); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#3a2a20"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.fillText(H.titulo, c.width / 2, 90);
    H.v.forEach((e, i) => {
      const x0 = i * 480, sc = 0.78;
      g.fillStyle = "rgba(60,40,70,0.25)"; g.beginPath(); g.ellipse(x0 + 240, 150 + 975 * sc, 130, 22, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(x0 + 240 - 300 * sc, 150); g.scale(sc, sc); muneco(new Pen(g), e.r, e.o); g.restore();
      g.fillStyle = "#3a2a20"; g.font = "bold 34px sans-serif"; g.fillText(e.n, x0 + 240, 1040);
    });
    continueRender(h);
  }, [h, H]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} /></AbsoluteFill>;
};
