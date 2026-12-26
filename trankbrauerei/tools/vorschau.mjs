// Vorschaubild (2:1) aus Hintergrund 5 und den Gegenständen. Schreibt eine HTML-Seite, die das Bild zeichnet.
// Aufruf: node trankbrauerei/tools/vorschau.mjs > vorschau.html, im Browser öffnen, Bild als vorschau.webp speichern.
import { readFileSync } from 'node:fs';
import { DEFS } from '../js/farben.js';
import { flasche, kessel, kunigunde } from '../js/grafik.js';

const bg = readFileSync(new URL('../bilder/bg-5-brauhalle.webp', import.meta.url)).toString('base64');
const setze = (x, s, [cx, cy], i) => `<g transform="translate(${(x - cx * s).toFixed(1)},${(840 - cy * s).toFixed(1)}) scale(${s})">${i}</g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 152 1536 768" width="1200" height="600">${DEFS.replace(/^<svg[^>]*>|<\/svg>$/g, '')}${setze(420, 0.92, [230, 528], kunigunde('freut'))}${setze(948, 0.98, [300, 606], kessel({ fuell: [11, 12], nenner: 12, gross: 24 }))}${setze(1318, 1.15, [100, 260], flasche({ z: 1, n: 4, farbe: 'org', form: 1, tag: 36 }))}</svg>`;
process.stdout.write(`<!doctype html><meta charset="utf-8"><img id="b"><script>
const lade = (src) => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = src; });
(async () => {
  const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 600 }); const x = c.getContext('2d');
  x.drawImage(await lade('data:image/webp;base64,${bg}'), 0, 152, 1536, 768, 0, 0, 1200, 600);
  x.drawImage(await lade('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg)})), 0, 0);
  b.src = c.toDataURL('image/webp', 0.86);
})();
</script>`);
