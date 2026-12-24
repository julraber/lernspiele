// Erzeugt vorschau.svg (2 : 1) für die Karte auf der Startseite aus dem Titelbild.
// Aufruf aus dem Ordner der Website:  node ein-leben-in-80-karten/werkzeuge/vorschau.mjs
import { writeFileSync } from 'node:fs';
import { titelbild } from '../js/grafik.js';

const svg = titelbild({ titel: 'Ein Leben in 80 Karten: ein Holztisch mit Kartenstapel, Taschenuhr und Tee' })
  .replace('<svg class="titelbild"', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"');
writeFileSync(new URL('../vorschau.svg', import.meta.url), svg);
console.log('vorschau.svg geschrieben');
