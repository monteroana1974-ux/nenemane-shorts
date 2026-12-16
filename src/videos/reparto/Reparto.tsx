// Hojas de reparto de la Navidad: cada personaje en su imagen, con variantes, para elegir con Ana antes de tocar el vídeo
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, delayRender, continueRender } from "remotion";
import { Pen } from "../../motor3d/toon";
import { muneco, Ropa, MunecoOpts } from "../../motor25d/muneco";
import { oveja } from "../../motor25d/belen";
import { MARIA, JOSE_J, JOSE_M, GABRIEL, GABRIEL_SH, GABRIEL_OS, AUG_A, AUG_B, ESCRIBA, SOLDADO, DUENO1, DUENO2, DUENA, ANGEL, PAST_VIEJO, PAST_JOVEN, PAST_DORMI, V1, V2, NINO1, NINA, ANCIANO, VENDEDOR, OVEJERO } from "../navidad/reparto";


type F = { r?: Ropa; o?: MunecoOpts; dx: number; esc: number; oveja?: boolean };
type V = { r: Ropa; o: MunecoOpts; n: string; esc?: number; grupo?: F[] };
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
  puertas: { titulo: "Los de las puertas de Belén", v: [
    { n: "1 · calvo con delantal", r: DUENO1, o: { gesto: "enfado", pose: "alto" } },
    { n: "2 · turbante y bigote", r: DUENO2, o: { gesto: "chulo", pose: "brazosCruzados" } },
    { n: "3 · mujer con su niño", r: DUENA, o: { gesto: "triste", pose: "manosJuntas" } },
    { n: "1 · diciendo que no (de lado)", r: DUENO1, o: { gesto: "enfado", pose: "alto", giro: -0.7, mira: -1 } },
  ] },
  angeles: { titulo: "Los ángeles del coro (cada uno distinto)", v: [
    { n: "cantando", r: ANGEL("#5a3a22", 13), o: { gesto: "normal", habla: 0.9, bocaForma: "o", pose: "manosJuntas" } },
    { n: "brazos abiertos", r: ANGEL("#2a1a12", 14, "#fdf6e4"), o: { gesto: "sonrisa", pose: "brazosAbiertos" } },
    { n: "riendo de alegría", r: ANGEL("#c9602a", 15, "#f8f4ff", "#d8b8f0"), o: { gesto: "risa", pose: "brazosArriba" } },
    { n: "mirando hacia abajo", r: ANGEL("#e0c27a", 16, "#fbfaf5", "#9ac8e8"), o: { gesto: "sonrisa", pose: "manosJuntas", giro: -0.6, mira: -1 } },
  ] },
  pastores: { titulo: "Los pastores", v: [
    { n: "el viejo (barba blanca)", r: PAST_VIEJO, o: { gesto: "sonrisa", pose: "quieto" } },
    { n: "el joven con su corderito", r: PAST_JOVEN, o: { gesto: "sonrisa" }, esc: 0.88 },
    { n: "el dormilón", r: PAST_DORMI, o: { gesto: "ojosCerrados", pose: "quieto" } },
    { n: "el viejo, asustado", r: { ...PAST_VIEJO, cayado: false }, o: { gesto: "susto", pose: "manosCabeza" } },
  ] },
  vecinos: { titulo: "Los vecinos, en grupitos haciendo cosas", v: [
    { n: "dos vecinas charlando", r: V1, o: {}, grupo: [
      { r: V1, o: { gesto: "sonrisa", giro: 0.6, mira: 1, habla: 0.6, bocaForma: "e" }, dx: -110, esc: 0.6 },
      { r: V2, o: { gesto: "risa", giro: -0.6, mira: -1 }, dx: 110, esc: 0.6 } ] },
    { n: "niños jugando", r: NINO1, o: {}, grupo: [
      { r: NINO1, o: { gesto: "risa", pose: "anda", fase: 0.2, giro: 0.7, mira: 1 }, dx: -85, esc: 0.5 },
      { r: NINA, o: { gesto: "risa", pose: "brazosArriba" }, dx: 90, esc: 0.47 } ] },
    { n: "el vendedor y un anciano", r: VENDEDOR, o: {}, grupo: [
      { r: ANCIANO, o: { gesto: "duda", giro: 0.5, mira: 1 }, dx: -100, esc: 0.6 },
      { r: VENDEDOR, o: { gesto: "sonrisa", giro: -0.4, mira: -1, habla: 0.6, bocaForma: "a" }, dx: 95, esc: 0.62 } ] },
    { n: "un hombre con su oveja", r: OVEJERO, o: {}, grupo: [
      { r: OVEJERO, o: { gesto: "sonrisa", giro: 0.5, mira: 1 }, dx: -70, esc: 0.66 },
      { oveja: true, dx: 110, esc: 0.6 } ] },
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
      const x0 = i * 480, sc = 0.78 * (e.esc ?? 1);
      g.fillStyle = "rgba(60,40,70,0.25)"; g.beginPath(); g.ellipse(x0 + 240, 150 + 975 * sc, 130, 22, 0, 0, Math.PI * 2); g.fill();
      if (e.grupo) for (const f of e.grupo) { const s2 = f.esc; g.save();
        if (f.oveja) { g.translate(x0 + 240 + f.dx - 240 * s2, 150 + 975 * sc - 350 * s2); g.scale(s2, s2); oveja(0.2, false, -1)(new Pen(g)); }
        else { g.translate(x0 + 240 + f.dx - 300 * s2, 150 + 975 * sc - 975 * s2); g.scale(s2, s2); muneco(new Pen(g), f.r!, f.o!); }
        g.restore(); }
      else { g.save(); g.translate(x0 + 240 - 300 * sc, 150); g.scale(sc, sc); muneco(new Pen(g), e.r, e.o); g.restore(); }
      g.fillStyle = "#3a2a20"; g.font = "bold 34px sans-serif"; g.fillText(e.n, x0 + 240, 1040);
    });
    continueRender(h);
  }, [h, H]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} /></AbsoluteFill>;
};
