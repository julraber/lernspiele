// Baut aus den spiel.json-Dateien aller Spielordner die Datei spiele.js für die Startseite
// und aus den Unterordnern von musik/ die Datei musik.js (jeder Ordner ist ein Sender im Musik-Player).
// Läuft bei jeder Veröffentlichung automatisch bei Cloudflare (Build-Befehl: node werkzeuge/spieleliste.mjs).
// Ein neues Spiel braucht also nur seinen Ordner mit index.html und spiel.json, die Startseite bleibt unverändert.
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const spiele = [];
const warnungen = [];

for (const ordner of readdirSync(wurzel).sort()) {
  if (ordner.startsWith('.') || ordner.startsWith('_') || ordner === 'node_modules') continue;
  const pfad = join(wurzel, ordner);
  if (!statSync(pfad).isDirectory()) continue;
  const datei = join(pfad, 'spiel.json');
  if (!existsSync(datei)) continue;
  let d;
  try {
    d = JSON.parse(readFileSync(datei, 'utf8'));
  } catch (err) {
    // Ein kaputtes spiel.json soll nicht die ganze Seite lahmlegen: das Spiel fehlt dann nur
    warnungen.push(`${ordner}/spiel.json ist kein gültiges JSON und wird übersprungen (${err.message})`);
    continue;
  }
  if (!d || typeof d !== 'object' || !d.titel) {
    warnungen.push(`${ordner}/spiel.json hat keinen Titel und wird übersprungen`);
    continue;
  }
  if (!existsSync(join(pfad, 'index.html'))) warnungen.push(`${ordner}/ hat keine index.html`);
  const bild = typeof d.bild === 'string' && d.bild && !/^[a-z]+:|^\//i.test(d.bild) ? `${ordner}/${d.bild}` : d.bild || undefined;
  spiele.push({
    titel: String(d.titel),
    ordner: `${ordner}/`,
    beschreibung: String(d.beschreibung || ''),
    fach: String(d.fach || 'Sonstiges'),
    klassen: Array.isArray(d.klassen) ? d.klassen.map(Number) : [5, 12],
    dauer: String(d.dauer || ''),
    bild,
    symbol: d.symbol || undefined,
    sichtbar: d.sichtbar !== false,
    reihenfolge: Number.isFinite(Number(d.reihenfolge)) ? Number(d.reihenfolge) : 1000,
  });
}

spiele.sort((a, b) => a.reihenfolge - b.reihenfolge || a.titel.localeCompare(b.titel, 'de'));
const inhalt = `// Automatisch erzeugt von werkzeuge/spieleliste.mjs aus den spiel.json der Spielordner. Nicht von Hand bearbeiten.
window.LERNSPIELE_SPIELE = ${JSON.stringify(spiele, null, 2)};
`;
writeFileSync(join(wurzel, 'spiele.js'), inhalt);
console.log(`spiele.js geschrieben: ${spiele.length} Spiele (${spiele.map((s) => s.ordner).join(', ')})`);

// ---------- Musik: jeder Unterordner von musik/ ist ein Sender, sein Name steht im Player ----------
const MUSIK_ORDNER = join(wurzel, 'musik');
const ENDUNGEN = /\.(mp3|m4a|aac|ogg|oga|opus|wav)$/i;
const sender = [];
if (existsSync(MUSIK_ORDNER)) {
  for (const name of readdirSync(MUSIK_ORDNER).sort((a, b) => a.localeCompare(b, 'de'))) {
    if (name.startsWith('.') || name.startsWith('_')) continue;
    const pfad = join(MUSIK_ORDNER, name);
    if (!statSync(pfad).isDirectory()) continue;
    const dateien = readdirSync(pfad)
      .filter((d) => !d.startsWith('.') && ENDUNGEN.test(d))
      .sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))
      .map((d) => `musik/${encodeURIComponent(name)}/${encodeURIComponent(d)}`);
    if (dateien.length) sender.push({ name: name.normalize('NFC'), dateien });
    else warnungen.push(`musik/${name}/ enthält keine Musikdateien und wird übersprungen`);
  }
}
writeFileSync(join(wurzel, 'musik.js'), `// Automatisch erzeugt von werkzeuge/spieleliste.mjs aus den Unterordnern von musik/. Nicht von Hand bearbeiten.
window.LERNSPIELE_MUSIK = ${JSON.stringify(sender, null, 2)};
`);
console.log(`musik.js geschrieben: ${sender.length} Sender (${sender.map((x) => `${x.name}: ${x.dateien.length}`).join(', ')})`);
for (const w of warnungen) console.warn(`Achtung: ${w}`);
