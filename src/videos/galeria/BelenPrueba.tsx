import React, { useEffect, useRef } from "react";
import { AbsoluteFill, delayRender, continueRender } from "remotion";
import { Pen } from "../../motor3d/toon";
import { burro, oveja, bebe, hoguera, pergamino, dormido, resplandor } from "../../motor25d/belen";
export const BelenPrueba: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = React.useState(() => delayRender("belen"));
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!; g.fillStyle = "#6a6a8a"; g.fillRect(0, 0, c.width, c.height);
    const at = (x: number, y: number, s: number, f: (p: Pen) => void) => { g.save(); g.translate(x, y); g.scale(s, s); f(new Pen(g)); g.restore(); };
    at(0, 0, 0.8, burro(0.2, true)); at(600, 60, 0.8, oveja(0.3)); at(1000, 60, 0.8, oveja(0.1, true, -1));
    at(1450, 60, 1, bebe(0)); at(1450, 330, 1, hoguera(1)); at(20, 520, 0.8, pergamino(9)); at(500, 520, 0.9, dormido(1.2)); at(1350, 600, 0.6, resplandor(0.5));
    continueRender(h);
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1100} /></AbsoluteFill>;
};
