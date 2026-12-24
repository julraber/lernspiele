// Erzeugt vorschau.svg (2 : 1) für die Karte auf der Startseite aus der Zimmer-Grafik.
// Aufruf aus dem Ordner der Website:  node sieben-tage-ruhm/werkzeuge/vorschau.mjs
import { writeFileSync } from 'node:fs';
import { zimmer } from '../js/grafik.js';

let svg = zimmer({ zeit: 'morgen', thema: 'backen', algoAuge: 0.8, titel: 'Sieben Tage Ruhm: ein Jugendzimmer mit Algo, dem Algorithmus-Roboter' });
svg = svg
  .replace('<svg class="zimmer"', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"')
  .replace('viewBox="0 0 1200 760"', 'viewBox="0 118 1200 600"');
writeFileSync(new URL('../vorschau.svg', import.meta.url), svg);
console.log('vorschau.svg geschrieben');
