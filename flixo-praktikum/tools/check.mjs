// Prüft alle Inhalte: Antworten, Bilder, Texte. Aufruf: node tools/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { DEPTS, PEOPLE, TOPICS, FEED_TITLES, FEED_DAYS, MIA_START, MOMENTS, TAGS, FAIR, FAIR_PICK, FEATURES, INFLUENCER } from '../js/content.js';
import { PHONES } from '../js/phone.js';
import { ICON_NAMES } from '../js/icons.js';
import { avatarSvg, CATEGORIES, DEFAULT, allowed } from '../js/avatar.js';

const here = new URL('..', import.meta.url);
const errors = [];
const err = (m) => errors.push(m);
const STEP_TYPES = ['sort', 'quiz', 'builder', 'feed', 'profile', 'track'];
const icons = new Set(ICON_NAMES);
// Interface-Texte ohne Ausrufezeichen (unslop). Erlaubt sind sie nur in Posts und Nachrichten aus der App-Welt.
const calm = (where, t) => /!/.test(t) && err(`${where}: Ausrufezeichen im Interface-Text: ${t}`);

const ids = DEPTS.map((d) => d.id);
if (ids.join() !== DEPTS.map((_, i) => i + 1).join()) err('Abteilungen müssen 1, 2, 3 … heißen');
for (const d of DEPTS) {
  const at = `Abteilung ${d.id}`;
  if (!icons.has(d.icon)) err(`${at}: unbekanntes Icon ${d.icon}`);
  if (!d.terms.length) err(`${at}: keine Fachbegriffe`);
  calm(at, d.intro);
  d.plan.forEach((p) => calm(at, p));
  d.steps.forEach((s, k) => {
    const st = `${at}, Schritt ${k + 1}`;
    if (!STEP_TYPES.includes(s.type)) err(`${st}: unbekannte Art ${s.type}`);
    if (s.type === 'sort') {
      const cats = new Set(s.cats.map((c) => c.id));
      s.cats.forEach((c) => icons.has(c.icon) || err(`${st}: unbekanntes Icon ${c.icon}`));
      if (cats.size !== s.cats.length) err(`${st}: doppelte Kategorie`);
      for (const c of cats) if (!s.items.some((it) => it.a === c)) err(`${st}: Kategorie ${c} kommt nie vor`);
      s.items.forEach((it, j) => {
        if (!cats.has(it.a)) err(`${st}, Karte ${j + 1}: Antwort ${it.a} gibt es nicht`);
        if (!it.why) err(`${st}, Karte ${j + 1}: Erklärung fehlt`);
        if (!it.text && !it.post) err(`${st}, Karte ${j + 1}: kein Inhalt`);
        if (it.post && !INFLUENCER[it.post.who]) err(`${st}, Karte ${j + 1}: unbekannter Influencer`);
        calm(st, it.why);
      });
      if (s.ada) calm(st, s.ada);
      calm(st, s.prompt);
    }
    if (s.type === 'quiz') {
      if (s.opts.filter((o) => o.ok).length !== 1) err(`${st}: genau eine richtige Antwort nötig`);
      s.opts.forEach((o) => {
        if (!o.ok && !o.why) err(`${st}: Erklärung für falsche Antwort fehlt: ${o.t}`);
        calm(st, o.t);
        if (o.why) calm(st, o.why);
      });
      if (s.phone && !PHONES.includes(s.phone)) err(`${st}: unbekannter Handy-Bildschirm ${s.phone}`);
      calm(st, s.why);
      calm(st, s.q);
    }
  });
}

// Feed
for (const t of Object.keys(FEED_TITLES)) {
  if (!TOPICS[t]) err(`Feed: Thema ${t} fehlt in TOPICS`);
  if (FEED_TITLES[t].length < FEED_DAYS) err(`Feed: ${t} braucht ${FEED_DAYS} Titel`);
}
if (Object.keys(FEED_TITLES).length !== 6) err('Feed: genau 6 Themen nötig');
for (const t of Object.keys(TOPICS)) {
  if (!(t in MIA_START)) err(`Feed: Startwert für ${t} fehlt`);
  if (!icons.has(TOPICS[t].icon)) err(`Feed: unbekanntes Icon ${TOPICS[t].icon}`);
}
FEATURES.forEach((f) => icons.has(f.icon) || err(`Baukasten: unbekanntes Icon ${f.icon}`));
if (FEATURES.filter((f) => f.need).length !== 4) err('Baukasten: genau 4 richtige Funktionen nötig');
if (MOMENTS.length < 4 || MOMENTS.filter((m) => m.nice).length < 3) err('Profil: mindestens 3 schöne Momente nötig');
if (!TAGS.some((t) => !t.ok)) err('Tracking: Ablenker fehlen');
if (FAIR.length <= FAIR_PICK) err('Abschluss: zu wenige Vorschläge');

// Avatar: jede Variante muss sich zeichnen lassen
for (const g of ['m', 'w', 'd']) {
  for (const c of CATEGORIES) {
    if (!allowed(c, g)) continue;
    c.options(g).forEach((name, i) => {
      const svg = avatarSvg({ ...DEFAULT[g], [c.key]: i }, { crop: c.crop });
      if (/undefined|NaN/.test(svg)) err(`Avatar ${g}: ${c.name} „${name}“ ist kaputt`);
    });
  }
}

// Bilder: alle Dateien, die das Spiel lädt, müssen in BILDER.md beschrieben sein
const files = new Set([
  'start-buero.png',
  ...Object.values(PEOPLE).map((p) => p.bild),
  ...DEPTS.map((d) => d.bild),
  ...Object.values(TOPICS).map((t) => t.bild),
  ...MOMENTS.map((m) => m.bild),
  ...DEPTS.flatMap((d) => d.steps.flatMap((s) => (s.items || []).filter((it) => it.post).map((it) => it.post.bild))),
]);
const bilderMd = readFileSync(new URL('BILDER.md', here), 'utf8');
const missing = [];
for (const f of files) {
  if (!bilderMd.includes('`' + f + '`')) err(`BILDER.md beschreibt ${f} nicht`);
  const base = 'bilder/' + f.replace(/\.png$/, '');
  if (!existsSync(new URL(base + '.webp', here)) && !existsSync(new URL(base + '.png', here))) missing.push(f);
}

if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`\n${errors.length} Fehler`);
  process.exit(1);
}
console.log(`Alles in Ordnung: ${DEPTS.length} Abteilungen, ${DEPTS.reduce((a, d) => a + d.steps.length, 0)} Schritte, ${files.size} Bilder.`);
console.log(missing.length ? `Noch nicht im Ordner bilder/: ${missing.length} von ${files.size} Bildern (${missing.join(', ')})` : 'Alle Bilder sind da.');
