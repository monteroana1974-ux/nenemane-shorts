// Renderiza varios tramos de una composición reutilizando un solo navegador (mucho más rápido que lanzar el CLI por toma).
// Uso: node herramientas/render_tramos.mjs <bundleDir> <comp> <propsJSON> <conc> <s:e:salida> [...]
import { openBrowser, selectComposition, renderMedia } from "@remotion/renderer";
import path from "node:path";
const [bundle, id, propsS, conc, ...tramos] = process.argv.slice(2);
const inputProps = JSON.parse(propsS);
const serveUrl = path.resolve(bundle);
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromiumOptions: { gl: "swangle" } });
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromiumOptions: { gl: "swangle" } });
for (const [i, t] of tramos.entries()) {
  const [s, e, out] = t.split(":");
  const t0 = Date.now();
  await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 20, muted: true, outputLocation: out, frameRange: [Number(s), Number(e)],
    concurrency: Number(conc), puppeteerInstance: browser, chromiumOptions: { gl: "swangle" }, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", logLevel: "error" });
  console.log(`  [${i + 1}/${tramos.length}] cuadros ${s}-${e} en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
await browser.close({ silent: true });
