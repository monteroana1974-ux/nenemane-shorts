// Elenco del especial de Navidad (mismo estilo de muñeco que la serie, con ropa de época)
import { Ropa } from "../../motor25d/muneco";
export const MARIA: Ropa = { camisa: "#e9e4d8", pantalon: "#e9e4d8", tunica: "#eae3d2", fajin: "#c9a06b", velo: "#3f6fb5", zapatos: "#8a5a30" };
export const JOSE: Ropa = { camisa: "#9a6a3e", pantalon: "#9a6a3e", tunica: "#a87445", fajin: "#5a3a22", manto: "#c9a560", panuelo: "#e2d6b8", barba: "#4a2e1c", pelo: "#4a2e1c", zapatos: "#6b4426" };
export const GABRIEL: Ropa = { camisa: "#ffffff", pantalon: "#ffffff", tunica: "#fbf8ee", fajin: "#e8c35a", alas: "#ffffff", halo: true, sombrero: "rizos", pelo: "#e8c35a", zapatos: "#e8c35a" };
export const ANGEL = (i: number): Ropa => ({ camisa: "#ffffff", pantalon: "#ffffff", tunica: ["#fbf8ee", "#fff1d6", "#eef3ff"][i % 3], fajin: ["#e8c35a", "#9ec5ff", "#f2a7c3"][i % 3], alas: "#ffffff", halo: true,
  sombrero: (["rizos", "pelo", "melena"] as const)[i % 3], pelo: ["#e8c35a", "#7a4a2a", "#2b1d1a"][i % 3], zapatos: "#e8c35a" });
export const AUGUSTO: Ropa = { camisa: "#ffffff", pantalon: "#ffffff", tunica: "#f4efe2", fajin: "#7a2a5a", manto: "#7a2a7a", laurel: true, sombrero: "pelo", pelo: "#3a2a20", zapatos: "#8a5a30" };
export const PASTOR = (i: number): Ropa => ({ camisa: "#8a7a62", pantalon: "#8a7a62", tunica: ["#8c7b5e", "#6f6a58", "#9a6a4a"][i % 3], fajin: ["#5a3a22", "#3a3a2a", "#7a2a2a"][i % 3], manto: i % 2 ? "#5e5040" : undefined,
  panuelo: ["#d8ccb0", "#b8a88a", "#e6dcc6"][i % 3], barba: i === 1 ? undefined : ["#3a2a20", "#3a2a20", "#8a8a8a"][i % 3], pelo: "#3a2a20", cayado: i !== 1, zapatos: "#6b4426" });
export const GENTE = (i: number): Ropa => ({ camisa: "#8a7a62", pantalon: "#8a7a62", tunica: ["#a87445", "#7a8a6a", "#b89a6a", "#6a6a8a", "#9a5a4a", "#c9b48a"][i % 6], fajin: ["#5a3a22", "#3a3a2a", "#7a2a2a", "#2a3a5a"][i % 4],
  manto: i % 3 === 0 ? "#5e5040" : undefined, panuelo: i % 2 ? ["#d8ccb0", "#b8a88a", "#e6dcc6"][i % 3] : undefined, velo: i % 2 ? undefined : ["#9a5a6a", "#5a7a9a", "#c9a06b"][i % 3],
  barba: i % 4 === 1 ? "#3a2a20" : undefined, pelo: "#3a2a20", zapatos: "#6b4426" });
