// Zusatzaufgabe: das Iglu-Dorf. Sätze sind Baupläne, Satzgliedblöcke um ein Prädikat
// verändern das Bild. Kein Tempo, keine Punkte, kein festes Ende.
import * as Sp from './speicher.js';
import { icon, figur } from './ui.js';
import { esc } from './satz.js';

// ---------- Bausteine ----------

const DINGE = {
  laterne:      { wort: 'Laterne',      genus: 'f', praed: ['leuchtet', 'steht', 'hängt'], art: ['hell', 'schwach', 'schief'], licht: true },
  fahne:        { wort: 'Fahne',        genus: 'f', praed: ['weht', 'steht'],               art: ['kräftig', 'schlaff', 'schief'] },
  schneemann:   { wort: 'Schneemann',   genus: 'm', praed: ['steht', 'wacht'],              art: ['stolz', 'schief'] },
  pinguin:      { wort: 'Pinguin',      genus: 'm', praed: ['sitzt', 'tanzt', 'schläft'],   art: ['fröhlich', 'müde', 'schief'] },
  schlitten:    { wort: 'Schlitten',    genus: 'm', praed: ['steht', 'wartet'],             art: ['schief'] },
  polarlicht:   { wort: 'Polarlicht',   genus: 'n', praed: ['leuchtet', 'tanzt'],           art: ['hell', 'sanft'], licht: true, selten: true, orte: ['am Himmel'] },
  eisbahn:      { wort: 'Eisbahn',      genus: 'f', praed: ['glitzert', 'liegt'],           art: ['hell', 'sanft'], licht: true, selten: true, orte: ['am Eisloch', 'vor dem Iglu', 'auf dem Hügel'] },
  lichterkette: { wort: 'Lichterkette', genus: 'f', praed: ['leuchtet', 'hängt'],           art: ['hell', 'schwach'], licht: true, selten: true },
};
const LICHT_VERBEN = new Set(['leuchtet', 'glitzert']);

const FARBEN = { rot: '#c8372d', blau: '#3d7fc1', gelb: '#e2ae3c', grün: '#3f9a5b', golden: '#c9962f' };
const ADJEKTIVE = ['rot', 'blau', 'gelb', 'grün', 'bunt', 'groß', 'klein'];
const ENDUNG = { m: 'er', f: 'e', n: 'es' };
const ARTIKEL = { m: 'ein', f: 'eine', n: 'ein' };

const ORTE = ['vor dem Iglu', 'neben dem Iglu', 'hinter dem Iglu', 'auf dem Dach', 'am Eisloch', 'auf dem Hügel'];
const IGLU_ORTE = new Set(['vor dem Iglu', 'neben dem Iglu', 'hinter dem Iglu', 'auf dem Dach']);
const ZEITEN = ['nachts', 'am Tag', 'immer'];

const PREIS_DING = 3;
const MAX_DINGE = 24;
const IGLU_PREIS = { klein: 8, mittel: 12, groß: 16 };
const IGLU_SKALA = { klein: 0.78, mittel: 1, groß: 1.22 };
const PREIS = { fenster: 2, farbe: 1, fahne: 3, rutsche: 5, figur: 4, groesse: 2 };
const PLAETZE = [
  { name: 'Mitte', x: 600, y: 470, s: 1 },
  { name: 'Links', x: 270, y: 430, s: 0.8 },
  { name: 'Rechts', x: 900, y: 430, s: 0.8 },
];

const WUENSCHE = [
  { id: 'w1', wer: 'Opa Kalle', bild: 'opa-kalle', text: 'Baue etwas mit einer lokalen und einer modalen Bestimmung.', lohn: 'polarlicht', lohnText: 'Polarlicht',
    pruefe: (d) => d.ort && d.art },
  { id: 'w2', wer: 'Mo', bild: 'mo', text: 'Baue etwas mit einer temporalen und einer lokalen Bestimmung.', lohn: 'eisbahn', lohnText: 'Eisbahn',
    pruefe: (d) => d.zeit && d.ort },
  { id: 'w3', wer: 'Pit', bild: 'pit', text: 'Baue einen Satz mit Subjekt, lokaler, temporaler und modaler Bestimmung.', lohn: 'lichterkette', lohnText: 'Lichterkette',
    pruefe: (d) => d.ort && d.zeit && d.art },
  { id: 'w4', wer: 'Frieda', bild: 'frieda-freundlich', text: 'Stelle einen Satz so um, dass eine adverbiale Bestimmung vorn steht.', lohn: 'golden', lohnText: 'goldene Farbe',
    pruefe: (d) => satzTeile(d)[0]?.art !== 'Subjekt' },
];

// ---------- Zustand ----------

function dorfStand() {
  const st = Sp.get();
  if (!st.dorf) {
    st.dorf = { iglus: [null, null, null], dinge: [], nacht: false, frei: {}, wuensche: {}, naechste: 1 };
  }
  return st.dorf;
}

let bildFehlt = { tag: false, nacht: false };

// ---------- Satz aus den Blöcken ----------

function subjektText(d) {
  const ding = DINGE[d.ding];
  const adj = d.adj ? `${d.adj}${ENDUNG[ding.genus]} ` : '';
  return `${ARTIKEL[ding.genus]} ${adj}${ding.wort}`;
}

// Liefert die Satzglieder in der gewählten Reihenfolge (Verbzweitstellung)
export function satzTeile(d) {
  if (!d.ding) return [];
  const glieder = {
    Subjekt: subjektText(d),
    lokal: d.ort || null,
    temporal: d.zeit || null,
    modal: d.art || null,
  };
  const verfuegbar = ['Subjekt', 'lokal', 'temporal', 'modal'].filter((k) => glieder[k]);
  const vorn = verfuegbar[(d.vorfeld || 0) % verfuegbar.length];
  const rest = vorn === 'Subjekt' ? ['temporal', 'modal', 'lokal'] : ['temporal', 'lokal', 'Subjekt', 'modal'];
  const teile = [{ art: vorn, text: glieder[vorn] }];
  if (d.praed) teile.push({ art: 'Prädikat', text: d.praed });
  rest.filter((k) => k !== vorn && glieder[k]).forEach((k) => teile.push({ art: k, text: glieder[k] }));
  return teile;
}

function grossAnfang(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function satzText(d) {
  const t = satzTeile(d).map((x) => x.text);
  if (!t.length) return '';
  t[0] = grossAnfang(t[0]);
  return `${t.join(' ')}.`;
}

// ---------- Zeichnen ----------

function hauptIglu(stand) {
  const i = [0, 1, 2].find((k) => stand.iglus[k]);
  if (i === undefined) return null;
  const p = PLAETZE[i];
  const sc = p.s * IGLU_SKALA[stand.iglus[i].groesse];
  return { x: p.x, y: p.y, sc, hoehe: 100 * sc, breite: 110 * sc, fahne: !!stand.iglus[i].fahne, rutsche: !!stand.iglus[i].rutsche, figur: !!stand.iglus[i].figur };
}

function ortPunkt(ort, stand) {
  const h = hauptIglu(stand);
  if (IGLU_ORTE.has(ort) && !h) return null;
  switch (ort) {
    case 'vor dem Iglu': return { x: h.x - 80 * h.sc, y: h.y + 64, vorn: true };
    // Rechts liegt die Rutsche, dann steht das Ding links (neben der Schneefigur, falls es eine gibt)
    case 'neben dem Iglu': return h.rutsche
      ? { x: h.x - h.breite - (h.figur ? 96 : 48) * h.sc, y: h.y + 8 }
      : { x: h.x + h.breite + 56, y: h.y + 8 };
    case 'hinter dem Iglu': return { x: h.x - h.breite * 0.5, y: h.y - 44, hinten: true };
    case 'auf dem Dach': return { x: h.x - (h.fahne ? 40 * h.sc : 0), y: h.y - h.hoehe + (h.fahne ? 10 * h.sc : 4), dach: true };
    case 'am Eisloch': return { x: 1040, y: 548, vorn: true };
    case 'auf dem Hügel': return { x: 150, y: 352, hinten: true };
    case 'am Himmel': return { x: 600, y: 120 };
    default: return { x: 600, y: 520 };
  }
}

function leuchtet(d, nacht) {
  if (d.zeit === 'immer') return true;
  if (d.zeit === 'am Tag') return !nacht;
  return nacht;
}

function sichtbar(d, nacht) {
  if (DINGE[d.ding].licht && (LICHT_VERBEN.has(d.praed) || d.ding === 'polarlicht')) return true;
  if (d.zeit === 'nachts') return nacht;
  if (d.zeit === 'am Tag') return !nacht;
  return true;
}

function farbe(d, standard) {
  if (!d.adj || d.adj === 'groß' || d.adj === 'klein') return standard;
  if (d.adj === 'bunt') return 'bunt';
  return FARBEN[d.adj];
}
const BUNT = ['#c8372d', '#e2ae3c', '#3f9a5b', '#3d7fc1'];
const farbeNr = (f, i) => (f === 'bunt' ? BUNT[i % BUNT.length] : f);

// Ein Iglu im Stil der gemalten Bilder: einzelne Eisblöcke in Reihen, Schneekappe, Eingangstunnel aus Bogensteinen,
// Holzfenster. Das Licht kommt von rechts oben, darum sind die Blöcke links dunkler.
const EIS = { hell: '#f7fafc', schatten: '#b7cbdb', fuge: '#9fb7ca', kante: '#93abbf' };
const HOLZ = '#8a5a2e';
const rd = (n) => Math.round(n * 10) / 10;

// Farbe zwischen Schatten und Licht, t von 0 bis 1
function eisTon(t) {
  const a = [0xb7, 0xcb, 0xdb], b = [0xf7, 0xfa, 0xfc];
  const k = Math.max(0, Math.min(1, t));
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

// Ein Block als Vieleck. Die Fuge entsteht, weil der Block etwas kleiner ist als sein Feld;
// der gleichfarbige Rand mit runden Ecken macht die Ecken weich.
function block(punkte, ton, sc) {
  const p = punkte.map(([a, b]) => `${rd(a)},${rd(b)}`).join(' ');
  // oben ein heller Rand, unten ein leichter Schatten: so wirkt jeder Block gewölbt
  return `<polygon points="${p}" fill="${ton}" stroke="${ton}" stroke-width="${rd(1.5 * sc)}" stroke-linejoin="round"/><polygon points="${p}" fill="url(#stein)"/>`;
}

// Fahnentuch mit parallelen Kanten: die Unterkante ist die Oberkante, nur nach unten verschoben
function fahnePfad(x0, y0, laenge, hoehe, welle) {
  const c1 = `${rd(x0 + laenge / 3)} ${rd(y0 - welle)}`, c2 = `${rd(x0 + (2 * laenge) / 3)} ${rd(y0 + welle)}`;
  const u1 = `${rd(x0 + laenge / 3)} ${rd(y0 - welle + hoehe)}`, u2 = `${rd(x0 + (2 * laenge) / 3)} ${rd(y0 + welle + hoehe)}`;
  return `M${rd(x0)} ${rd(y0)} C${c1} ${c2} ${rd(x0 + laenge)} ${rd(y0)} V${rd(y0 + hoehe)} C${u2} ${u1} ${rd(x0)} ${rd(y0 + hoehe)}Z`;
}

function iglu(i, ig, nacht, koerper, licht) {
  const p = PLAETZE[i];
  const sc = p.s * IGLU_SKALA[ig.groesse];
  const { x, y } = p;
  const W = 110 * sc, H = 100 * sc;
  const kuppel = `M${rd(x - W)} ${y} A${rd(W)} ${rd(H)} 0 0 1 ${rd(x + W)} ${y}Z`;
  const halb = (k) => W * Math.sqrt(Math.max(0, 1 - k * k));
  const bogen = (k) => 7 * sc * (1 - k);
  // Höhe einer Lagerfuge an der Stelle X: die Reihen sind Ringe, von leicht oben gesehen, darum hängen sie in der Mitte durch
  const fugeY = (k, X) => {
    if (k === 0) return y + 2;
    const u = Math.max(-1, Math.min(1, (X - x) / halb(k)));
    return y - H * k + bogen(k) * (1 - u * u);
  };

  koerper.push(`<defs><clipPath id="igc${i}"><path d="${kuppel}"/></clipPath></defs>`);
  koerper.push(`<ellipse cx="${rd(x - 0.12 * W)}" cy="${y + 4}" rx="${rd(W + 26 * sc)}" ry="${rd(13 * sc)}" fill="#8fa8bd" opacity="0.3"/>`);
  koerper.push(`<path d="${kuppel}" fill="${EIS.fuge}"/>`);

  // Blöcke Reihe für Reihe; jede Stoßfuge endet genau an der Lagerfuge darüber und darunter
  const reihen = [0, 0.16, 0.31, 0.45, 0.58, 0.7, 0.82];
  const anzahl = [9, 8, 7, 6, 5, 4];
  const g = 1.6 * sc;
  const bloecke = [], glanz = [];
  anzahl.forEach((n, z) => {
    const ka = reihen[z], kb = reihen[z + 1];
    const hwm = halb((ka + kb) / 2);
    const versatz = z % 2 ? 0.5 : 0;
    const schnitte = [x - W - 8 * sc];
    for (let j = 1; j < n + (versatz ? 1 : 0); j++) {
      const c = Math.cos((Math.PI * (j - versatz)) / n);
      if (Math.abs(c) < 0.97) schnitte.push(x - hwm * c);
    }
    schnitte.push(x + W + 8 * sc);
    for (let j = 0; j < schnitte.length - 1; j++) {
      const xa = schnitte[j] + g, xb = schnitte[j + 1] - g;
      const xs = Array.from({ length: 6 }, (_, s) => xa + ((xb - xa) * s) / 5);
      const oben = xs.map((X) => [X, fugeY(kb, X) + g]);
      const unten = xs.slice().reverse().map((X) => [X, fugeY(ka, X) - g]);
      const xm = (xa + xb) / 2;
      const zufall = (((z * 7 + j * 13 + i * 5) % 5) / 5 - 0.4) * 0.14;
      const ton = eisTon(0.5 + 0.32 * ((xm - x) / W) + 0.28 * ((ka + kb) / 2) + zufall);
      bloecke.push(block([...oben, ...unten], ton, sc));
      glanz.push(`M${oben.map(([a, b]) => `${rd(a)} ${rd(b + 1.4 * sc)}`).join(' L')}`);
    }
  });
  koerper.push(`<g clip-path="url(#igc${i})">${bloecke.join('')}
    <path d="${glanz.join(' ')}" stroke="#ffffff" stroke-width="${rd(1.1 * sc)}" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path fill-rule="evenodd" fill="#7f9bb3" opacity="0.18" d="${kuppel} M${rd(x - W + 0.2 * W)} ${y + 4} A${rd(W)} ${rd(H * 1.02)} 0 0 1 ${rd(x + W + 0.2 * W)} ${y + 4}Z"/>
  </g>`);
  koerper.push(`<path d="${kuppel}" fill="none" stroke="${EIS.kante}" stroke-width="1.5"/>`);

  // Schneekappe mit welliger Unterkante und kleinem Schatten darunter
  const kc = 0.74, hwc = halb(kc) + 3 * sc, yc = y - H * kc;
  const wellen = 7;
  let kante = '';
  for (let j = wellen - 1; j >= 0; j--) {
    const xa = x - hwc + (2 * hwc * j) / wellen;
    const tief = (j % 2 ? 5 : 9) * sc + (j === 3 ? 4 * sc : 0);
    kante += ` Q${rd(xa + hwc / wellen)} ${rd(yc + tief + bogen(kc))} ${rd(xa)} ${rd(yc + (j ? bogen(kc) * 0.9 : 0))}`;
  }
  const kappe = `M${rd(x - hwc)} ${rd(yc)} A${rd(W + 3 * sc)} ${rd(H + 5 * sc)} 0 0 1 ${rd(x + hwc)} ${rd(yc)}${kante}Z`;
  koerper.push(`<path d="${kappe}" fill="#8fa8bd" opacity="0.35" transform="translate(${rd(-1.5 * sc)} ${rd(3 * sc)})"/>`);
  koerper.push(`<path d="${kappe}" fill="#ffffff" stroke="#c3d4e2" stroke-width="1.2" stroke-linejoin="round"/>`);
  koerper.push(`<path d="M${rd(x - hwc * 0.2)} ${rd(y - H - 1 * sc)} q${rd(hwc * 0.45)} ${rd(2 * sc)} ${rd(hwc * 0.75)} ${rd(H * 0.13)}" stroke="#dce8f1" stroke-width="${rd(2 * sc)}" fill="none" stroke-linecap="round"/>`);

  if (ig.rutsche) rutsche(x, y, W, H, sc, koerper);

  // Fenster mit Holzrahmen
  [[-0.56, 0.37], [0.56, 0.37], [0, 0.55]].slice(0, ig.fenster).forEach(([fx, fy]) => {
    const cx = rd(x + W * fx), cy = rd(y - H * fy), fr = 12 * sc;
    const teile = [];
    if (nacht) licht.push(`<circle cx="${cx}" cy="${cy}" r="${rd(34 * sc)}" fill="url(#schein)" opacity="0.55"/>`);
    teile.push(`<circle cx="${cx}" cy="${cy}" r="${rd(fr + 2 * sc)}" fill="${EIS.fuge}"/>`);
    teile.push(`<circle cx="${cx}" cy="${cy}" r="${rd(fr)}" fill="${nacht ? '#f6c766' : '#b9d0e2'}" stroke="${HOLZ}" stroke-width="${rd(3.2 * sc)}"/>`);
    if (!nacht) teile.push(`<path d="M${rd(cx - fr * 0.55)} ${rd(cy - fr * 0.1)} a${rd(fr * 0.6)} ${rd(fr * 0.6)} 0 0 1 ${rd(fr * 0.5)} ${rd(-fr * 0.45)}" stroke="#ffffff" stroke-width="${rd(1.6 * sc)}" fill="none" opacity="0.8"/>`);
    teile.push(`<path d="M${rd(cx - fr)} ${cy} H${rd(cx + fr)} M${cx} ${rd(cy - fr)} V${rd(cy + fr)}" stroke="${HOLZ}" stroke-width="${rd(1.6 * sc)}"/>`);
    (nacht ? licht : koerper).push(teile.join(''));
  });

  // Eingangstunnel: Bogen aus fünf Keilsteinen über zwei Wandsteinen, er ragt nach vorn und steht darum etwas tiefer
  const yt = y + 6 * sc, R = 42 * sc, ri = 21 * sc, cyb = yt - 12 * sc;
  const tunnel = `M${rd(x - R)} ${rd(yt)} V${rd(cyb)} A${rd(R)} ${rd(R)} 0 0 1 ${rd(x + R)} ${rd(cyb)} V${rd(yt)}Z`;
  const tuer = `M${rd(x - ri)} ${rd(yt)} V${rd(cyb)} A${rd(ri)} ${rd(ri)} 0 0 1 ${rd(x + ri)} ${rd(cyb)} V${rd(yt)}Z`;
  koerper.push(`<path d="${tunnel}" fill="${EIS.fuge}" stroke="${EIS.kante}" stroke-width="1.5"/>`);
  const steine = [];
  const auf = (r, w) => [x + r * Math.cos(w), cyb - r * Math.sin(w)];
  for (let j = 0; j < 5; j++) {
    const wa = Math.PI - (Math.PI * j) / 5, wb = Math.PI - (Math.PI * (j + 1)) / 5;
    const d = 0.05;
    const bogenPkt = (r, von, bis) => Array.from({ length: 5 }, (_, s) => auf(r, von + ((bis - von) * s) / 4));
    const pkt = [...bogenPkt(ri + g, wa - d, wb + d), ...bogenPkt(R - g, wb + d * 0.6, wa - d * 0.6)];
    steine.push(block(pkt, eisTon(0.66 + 0.22 * Math.cos((wa + wb) / 2)), sc));
  }
  [[-1, 0.5], [1, 0.85]].forEach(([s, t]) => {
    const xa = s < 0 ? x - R + g : x + ri + g, xb = s < 0 ? x - ri - g : x + R - g;
    steine.push(block([[xa, cyb + g], [xb, cyb + g], [xb, yt - g], [xa, yt - g]], eisTon(t), sc));
  });
  koerper.push(steine.join(''));
  koerper.push(`<path d="M${rd(x - R + 3 * sc)} ${rd(cyb)} A${rd(R - 3 * sc)} ${rd(R - 3 * sc)} 0 0 1 ${rd(x + R - 3 * sc)} ${rd(cyb)}" stroke="#ffffff" stroke-width="${rd(1.6 * sc)}" fill="none" opacity="0.8"/>`);
  // Tür in der Farbe des Iglus, mit Brettern und Knauf
  koerper.push(`<path d="${tuer}" fill="${FARBEN[ig.farbe]}"/>`);
  koerper.push(`<path d="M${rd(x - ri * 0.34)} ${rd(yt)} V${rd(cyb - ri + 3 * sc)} M${rd(x + ri * 0.34)} ${rd(yt)} V${rd(cyb - ri + 3 * sc)}" stroke="#000000" stroke-opacity="0.18" stroke-width="${rd(1.4 * sc)}"/>`);
  koerper.push(`<path d="M${rd(x - ri)} ${rd(cyb)} A${rd(ri)} ${rd(ri)} 0 0 1 ${rd(x + ri)} ${rd(cyb)} V${rd(yt)} H${rd(x - ri)}Z" fill="none" stroke="#000000" stroke-opacity="0.22" stroke-width="${rd(2 * sc)}"/>`);
  koerper.push(`<circle cx="${rd(x + ri * 0.6)}" cy="${rd(yt - 14 * sc)}" r="${rd(2.4 * sc)}" fill="#e2ae3c" stroke="#8a6420" stroke-width="0.8"/>`);
  if (nacht) {
    licht.push(`<ellipse cx="${rd(x)}" cy="${rd(yt + 6 * sc)}" rx="${rd(56 * sc)}" ry="${rd(12 * sc)}" fill="url(#schein)" opacity="0.6"/>`);
    licht.push(`<path d="${tuer}" fill="none" stroke="#f6c766" stroke-width="${rd(1.6 * sc)}" opacity="0.85"/>`);
  }

  // Schneewehe am Fuß, vor der Tür flach
  let wehe = `M${rd(x - W - 16 * sc)} ${y + 3}`;
  const stuecke = 9;
  for (let j = 0; j < stuecke; j++) {
    const xa = x - W - 16 * sc + ((2 * W + 32 * sc) * (j + 1)) / stuecke;
    const xm = xa - (W + 16 * sc) / stuecke;
    const vorTuer = Math.abs(xm - x) < R;
    wehe += ` Q${rd(xm)} ${rd(y - (vorTuer ? 0 : (j % 2 ? 7 : 11) * sc))} ${rd(xa)} ${y + 3}`;
  }
  koerper.push(`<path d="${wehe} V${y + 10}H${rd(x - W - 16 * sc)}Z" fill="#f8fbfd" stroke="#c9d8e4" stroke-width="1.2"/>`);

  // Fahne auf der Kappe
  if (ig.fahne) {
    const top = y - H - 4 * sc, mast = 58 * sc;
    koerper.push(`<path d="M${x} ${rd(top + 6 * sc)} V${rd(top - mast)}" stroke="#5b4630" stroke-width="${rd(3 * sc)}" stroke-linecap="round"/>`);
    koerper.push(`<circle cx="${x}" cy="${rd(top - mast - 2 * sc)}" r="${rd(3 * sc)}" fill="#e2ae3c"/>`);
    koerper.push(`<path d="${fahnePfad(x + 1, top - mast + 3 * sc, 40 * sc, 22 * sc, 5 * sc)}" fill="${FARBEN[ig.fahne]}"/>`);
    koerper.push(`<path d="${fahnePfad(x + 1, top - mast + 3 * sc, 40 * sc, 22 * sc, 5 * sc)}" fill="url(#falten)" stroke="#000000" stroke-opacity="0.15" stroke-width="1"/>`);
  }
  if (ig.figur) schneePinguin(x - W - 34 * sc, y, sc, koerper);
}

// Eisrutsche vom Dach bis auf den Boden: Rinne mit erhöhten Rändern und sichtbarer Seitenwand aus Eisblöcken,
// zwei Stützen, unten läuft sie flach aus und endet in einem Schneehaufen
function rutsche(x, y, W, H, sc, koerper) {
  const P = [[x + 0.4 * W, y - 0.93 * H], [x + 1.22 * W, y - 0.86 * H], [x + W + 14 * sc, y + 8 * sc], [x + W + 92 * sc, y + 8 * sc]];
  const punkt = (t) => {
    const m = 1 - t;
    const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
    return [0, 1].map((a) => k.reduce((s, f, j) => s + f * P[j][a], 0));
  };
  const N = 36;
  const mitte = Array.from({ length: N + 1 }, (_, j) => punkt(j / N));
  const normale = mitte.map((pt, j) => {
    const a = mitte[Math.max(0, j - 1)], b = mitte[Math.min(N, j + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  });
  const breite = (j) => (6 + 5 * (j / N)) * sc;
  const kante = (j, extra, seite) => [mitte[j][0] + seite * normale[j][0] * (breite(j) + extra), mitte[j][1] + seite * normale[j][1] * (breite(j) + extra)];
  const band = (extra) => {
    const a = mitte.map((_, j) => kante(j, extra, 1));
    const b = mitte.map((_, j) => kante(j, extra, -1)).reverse();
    return [...a, ...b].map(([u, v]) => `${rd(u)},${rd(v)}`).join(' ');
  };
  const linie = (versatz) => mitte.map(([px, py], j) => `${rd(px - normale[j][0] * breite(j) * versatz)},${rd(py - normale[j][1] * breite(j) * versatz)}`).join(' ');
  const wand = 8 * sc;
  // untere Kante: die Seite der Rinne, die näher am Boden liegt
  const unterkante = (j) => { const a = kante(j, 3 * sc, 1), b = kante(j, 3 * sc, -1); return a[1] > b[1] ? a : b; };

  koerper.push(`<ellipse cx="${rd(x + W + 40 * sc)}" cy="${rd(y + 12 * sc)}" rx="${rd(74 * sc)}" ry="${rd(7 * sc)}" fill="#8fa8bd" opacity="0.25"/>`);
  // Stützen aus Eisblöcken
  [0.6].forEach((t) => {
    const j = Math.round(t * N);
    const [px, oben] = unterkante(j);
    const top = oben + wand;
    const boden = y + 6 * sc;
    if (boden - top < 12 * sc) return;
    const sw = 14 * sc, lagen = Math.max(2, Math.round((boden - top) / (13 * sc)));
    const hoch = (boden - top) / lagen;
    koerper.push(`<rect x="${rd(px - sw / 2 - 1)}" y="${rd(top)}" width="${rd(sw + 2)}" height="${rd(boden - top)}" fill="${EIS.fuge}"/>`);
    for (let l = 0; l < lagen; l++) {
      const ya = top + l * hoch;
      koerper.push(block([[px - sw / 2, ya + 1.2 * sc], [px + sw / 2, ya + 1.2 * sc], [px + sw / 2, ya + hoch - 1.2 * sc], [px - sw / 2, ya + hoch - 1.2 * sc]], eisTon(0.6 + 0.18 * (l % 2)), sc));
    }
  });
  // Seitenwand mit Blockfugen, darüber Rand und Bahn
  koerper.push(`<polygon points="${band(3 * sc)}" fill="#a4bccf" transform="translate(0 ${rd(wand)})"/>`);
  const fugen = [];
  for (let j = 3; j < N - 2; j += 4) {
    const [u, v] = unterkante(j);
    fugen.push(`M${rd(u)} ${rd(v + 1)} v${rd(wand - 1)}`);
  }
  koerper.push(`<path d="${fugen.join(' ')}" stroke="#8aa4b9" stroke-width="${rd(1.2 * sc)}"/>`);
  koerper.push(`<polygon points="${band(3 * sc)}" fill="#dfeef8" stroke="${EIS.kante}" stroke-width="1" stroke-linejoin="round"/>`);
  koerper.push(`<polygon points="${band(0)}" fill="#b5d7ee"/>`);
  koerper.push(`<polyline points="${linie(0.3)}" fill="none" stroke="#ffffff" stroke-width="${rd(2.2 * sc)}" stroke-linecap="round" opacity="0.85"/>`);
  koerper.push(`<polyline points="${linie(-0.4)}" fill="none" stroke="#ffffff" stroke-width="${rd(1 * sc)}" stroke-linecap="round" opacity="0.6" stroke-dasharray="${rd(12 * sc)} ${rd(9 * sc)}"/>`);
  // Absatz oben am Dach, Schneehaufen am Ende
  const [sx, sy] = mitte[0], [ex, ey] = mitte[N];
  // oben: ein schmaler, hoher Schneehaufen aus zwei Klumpen, der das harte Ende der Rinne verdeckt
  koerper.push(`<path d="M${rd(sx - 16 * sc)} ${rd(sy + 12 * sc)} C${rd(sx - 15 * sc)} ${rd(sy + 4 * sc)} ${rd(sx - 12 * sc)} ${rd(sy - 2 * sc)} ${rd(sx - 9 * sc)} ${rd(sy - 6 * sc)} C${rd(sx - 9 * sc)} ${rd(sy - 13 * sc)} ${rd(sx - 3 * sc)} ${rd(sy - 18 * sc)} ${rd(sx + 1 * sc)} ${rd(sy - 15 * sc)} C${rd(sx + 5 * sc)} ${rd(sy - 19 * sc)} ${rd(sx + 11 * sc)} ${rd(sy - 13 * sc)} ${rd(sx + 10 * sc)} ${rd(sy - 7 * sc)} C${rd(sx + 13 * sc)} ${rd(sy - 2 * sc)} ${rd(sx + 15 * sc)} ${rd(sy + 5 * sc)} ${rd(sx + 15 * sc)} ${rd(sy + 12 * sc)} Q${rd(sx + 0 * sc)} ${rd(sy + 17 * sc)} ${rd(sx - 16 * sc)} ${rd(sy + 12 * sc)}Z" fill="url(#schnee)" stroke="#c3d4e2" stroke-width="1"/>`);
  koerper.push(`<path d="M${rd(sx - 15 * sc)} ${rd(sy + 11 * sc)} C${rd(sx - 14 * sc)} ${rd(sy + 3 * sc)} ${rd(sx - 11 * sc)} ${rd(sy - 3 * sc)} ${rd(sx - 7 * sc)} ${rd(sy - 7 * sc)} C${rd(sx - 10 * sc)} ${rd(sy + 0 * sc)} ${rd(sx - 10 * sc)} ${rd(sy + 7 * sc)} ${rd(sx - 7 * sc)} ${rd(sy + 14 * sc)}Z" fill="#b9cbdb" opacity="0.55"/>`);
  koerper.push(`<path d="M${rd(sx - 6 * sc)} ${rd(sy - 11 * sc)} q${rd(3 * sc)} ${rd(-4 * sc)} ${rd(7 * sc)} ${rd(-3 * sc)} M${rd(sx + 3 * sc)} ${rd(sy - 14 * sc)} q${rd(3 * sc)} ${rd(-2 * sc)} ${rd(5 * sc)} ${rd(1 * sc)}" stroke="#ffffff" stroke-width="${rd(1.5 * sc)}" fill="none" stroke-linecap="round"/>`);
  koerper.push(`<path d="M${rd(sx - 6 * sc)} ${rd(sy + 6 * sc)} q${rd(5 * sc)} ${rd(3 * sc)} ${rd(10 * sc)} 0" stroke="#b3c6d6" stroke-width="${rd(1.1 * sc)}" fill="none" stroke-linecap="round" opacity="0.7"/>`);
  // unten: eine Schneewehe, in der die Rinne endet, mit ein paar losen Brocken
  // Die Rinne reicht mit Rand und Seitenwand bis etwa 22 Einheiten unter ihre Mittellinie; die Wehe reicht tiefer
  koerper.push(`<ellipse cx="${rd(ex + 4 * sc)}" cy="${rd(ey + 25 * sc)}" rx="${rd(38 * sc)}" ry="${rd(5 * sc)}" fill="#8fa8bd" opacity="0.3"/>`);
  koerper.push(`<path d="M${rd(ex - 36 * sc)} ${rd(ey + 27 * sc)} C${rd(ex - 35 * sc)} ${rd(ey - 6 * sc)} ${rd(ex - 20 * sc)} ${rd(ey - 21 * sc)} ${rd(ex - 2 * sc)} ${rd(ey - 18 * sc)} C${rd(ex + 12 * sc)} ${rd(ey - 25 * sc)} ${rd(ex + 36 * sc)} ${rd(ey - 10 * sc)} ${rd(ex + 38 * sc)} ${rd(ey + 27 * sc)} Q${rd(ex + 1 * sc)} ${rd(ey + 31 * sc)} ${rd(ex - 36 * sc)} ${rd(ey + 27 * sc)}Z" fill="url(#schnee)" stroke="#c3d4e2" stroke-width="1.1"/>`);
  koerper.push(`<path d="M${rd(ex - 18 * sc)} ${rd(ey - 10 * sc)} q${rd(8 * sc)} ${rd(-8 * sc)} ${rd(16 * sc)} ${rd(-5 * sc)}" stroke="#ffffff" stroke-width="${rd(1.8 * sc)}" fill="none" stroke-linecap="round"/>`);
  [[-34, 24, 3.5], [40, 23, 3], [46, 26, 2.2]].forEach(([dx, dy, r]) => koerper.push(`<circle cx="${rd(ex + dx * sc)}" cy="${rd(ey + dy * sc)}" r="${rd(r * sc)}" fill="url(#schnee)" stroke="#c3d4e2" stroke-width="0.8"/>`));
}

// Schneemann aus drei gerundeten Kugeln, mit Ästen als Armen, Kohleaugen, Karottennase, Schal und Hut
function schneemann(x, y, sc, f, stolz, koerper) {
  const kugel = (cy, r) => `<circle cx="${rd(x)}" cy="${rd(cy)}" r="${rd(r)}" fill="url(#schnee)" stroke="#b3c6d6" stroke-width="1.2"/>`;
  const k1 = { y: y - 26 * sc, r: 27 * sc }, k2 = { y: y - 66 * sc, r: 20 * sc }, k3 = { y: y - 98 * sc, r: 15 * sc };
  const t = [];
  t.push(`<ellipse cx="${rd(x - 6 * sc)}" cy="${rd(y + 1)}" rx="${rd(34 * sc)}" ry="${rd(6 * sc)}" fill="#8fa8bd" opacity="0.3"/>`);
  // Arme hinter dem Körper
  const ast = '#6b4a2e';
  t.push(`<path d="M${rd(x - 14 * sc)} ${rd(k2.y - 2 * sc)} L${rd(x - 44 * sc)} ${rd(k2.y - 20 * sc)} M${rd(x - 34 * sc)} ${rd(k2.y - 14 * sc)} l${rd(-4 * sc)} ${rd(-10 * sc)} M${rd(x - 40 * sc)} ${rd(k2.y - 18 * sc)} l${rd(-9 * sc)} ${rd(1 * sc)}" stroke="${ast}" stroke-width="${rd(2.4 * sc)}" stroke-linecap="round" fill="none"/>`);
  t.push(`<path d="M${rd(x + 14 * sc)} ${rd(k2.y)} L${rd(x + 44 * sc)} ${rd(k2.y - 8 * sc)} M${rd(x + 34 * sc)} ${rd(k2.y - 5 * sc)} l${rd(5 * sc)} ${rd(-9 * sc)} M${rd(x + 40 * sc)} ${rd(k2.y - 7 * sc)} l${rd(8 * sc)} ${rd(4 * sc)}" stroke="${ast}" stroke-width="${rd(2.4 * sc)}" stroke-linecap="round" fill="none"/>`);
  t.push(kugel(k1.y, k1.r), kugel(k2.y, k2.r), kugel(k3.y, k3.r));
  // Schneestruktur
  // Kugeln sitzen ineinander: kleiner Schatten unter der oberen Kugel
  [[k2, k1], [k3, k2]].forEach(([o, u]) => t.push(`<path d="M${rd(x - o.r * 0.8)} ${rd(o.y + o.r * 0.62)} Q${rd(x)} ${rd(o.y + o.r * 1.18)} ${rd(x + o.r * 0.8)} ${rd(o.y + o.r * 0.62)}" stroke="#a9bfd1" stroke-width="${rd(2 * sc)}" fill="none" opacity="0.55" stroke-linecap="round"/>`));
  // Knöpfe
  [-8, 2, 12].forEach((dy) => t.push(`<circle cx="${rd(x + 1 * sc)}" cy="${rd(k2.y + dy * sc)}" r="${rd(2.2 * sc)}" fill="#2a2f35"/>`));
  // Schal mit herabhängendem Ende und Fransen
  const sy = k3.y + k3.r - 2 * sc;
  t.push(`<path d="M${rd(x - 15 * sc)} ${rd(sy - 3 * sc)} Q${rd(x)} ${rd(sy + 5 * sc)} ${rd(x + 15 * sc)} ${rd(sy - 3 * sc)} L${rd(x + 15 * sc)} ${rd(sy + 3 * sc)} Q${rd(x)} ${rd(sy + 11 * sc)} ${rd(x - 15 * sc)} ${rd(sy + 3 * sc)}Z" fill="${f}" stroke="#000000" stroke-opacity="0.2" stroke-width="1"/>`);
  t.push(`<path d="M${rd(x + 6 * sc)} ${rd(sy + 4 * sc)} l${rd(4 * sc)} ${rd(20 * sc)} l${rd(8 * sc)} ${rd(-1 * sc)} l${rd(-3 * sc)} ${rd(-20 * sc)}Z" fill="${f}" stroke="#000000" stroke-opacity="0.2" stroke-width="1"/>`);
  t.push(`<path d="M${rd(x + 10.5 * sc)} ${rd(sy + 24 * sc)} v${rd(4 * sc)} M${rd(x + 13.5 * sc)} ${rd(sy + 24 * sc)} v${rd(4 * sc)} M${rd(x + 16.5 * sc)} ${rd(sy + 23.5 * sc)} v${rd(4 * sc)}" stroke="${f}" stroke-width="${rd(1.3 * sc)}" stroke-linecap="round"/>`);
  // Gesicht
  t.push(`<circle cx="${rd(x - 5 * sc)}" cy="${rd(k3.y - 4 * sc)}" r="${rd(1.9 * sc)}" fill="#2a2f35"/><circle cx="${rd(x + 5 * sc)}" cy="${rd(k3.y - 4 * sc)}" r="${rd(1.9 * sc)}" fill="#2a2f35"/>`);
  t.push(`<path d="M${rd(x + 1 * sc)} ${rd(k3.y - 1.5 * sc)} L${rd(x + 16 * sc)} ${rd(k3.y + 1 * sc)} L${rd(x + 1 * sc)} ${rd(k3.y + 2.5 * sc)}Z" fill="#e07b2c" stroke="#b85c1c" stroke-width="0.8" stroke-linejoin="round"/>`);
  [-6, -3, 0, 3, 6].forEach((dx) => t.push(`<circle cx="${rd(x + dx * sc)}" cy="${rd(k3.y + 7 * sc - Math.abs(dx) * 0.35 * sc)}" r="${rd(1.1 * sc)}" fill="#2a2f35"/>`));
  // Zylinder mit Band in Schalfarbe
  const hut = (stolz ? 28 : 16) * sc, krempe = k3.y - k3.r + 3 * sc;
  t.push(`<rect x="${rd(x - 10 * sc)}" y="${rd(krempe - hut)}" width="${rd(20 * sc)}" height="${rd(hut)}" rx="${rd(2 * sc)}" fill="#2a2f35"/>`);
  t.push(`<rect x="${rd(x - 10 * sc)}" y="${rd(krempe - 6 * sc)}" width="${rd(20 * sc)}" height="${rd(3.5 * sc)}" fill="${f}"/>`);
  t.push(`<ellipse cx="${rd(x)}" cy="${rd(krempe)}" rx="${rd(16 * sc)}" ry="${rd(3 * sc)}" fill="#2a2f35"/>`);
  t.push(`<path d="M${rd(x + 6 * sc)} ${rd(krempe - hut + 3 * sc)} v${rd(hut - 9 * sc)}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="${rd(1.5 * sc)}"/>`);
  koerper.push(t.join(''));
}

// Schneefigur in Pinguinform, aus einem Stück geformt: Kopf und Körper sind eine Silhouette,
// Gesichtsmaske und Bauch sind eingeritzt, dazu Kieselaugen, Karottenschnabel, ein gestrickter Schal und ein Schneesockel
function schneePinguin(x, y, sc, koerper) {
  const t = [];
  const p = (dx, dy) => `${rd(x + dx * sc)} ${rd(y + dy * sc)}`;
  const ritz = (d) => `<path d="${d}" stroke="#b3c6d6" stroke-width="${rd(1.4 * sc)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffffff" stroke-width="${rd(1.2 * sc)}" fill="none" stroke-linecap="round" transform="translate(${rd(0.9 * sc)} ${rd(1.1 * sc)})"/>`;
  // Sockel aus Schnee mit Schatten
  t.push(`<ellipse cx="${rd(x - 4 * sc)}" cy="${rd(y + 2)}" rx="${rd(30 * sc)}" ry="${rd(6 * sc)}" fill="#8fa8bd" opacity="0.3"/>`);
  t.push(`<path d="M${p(-26, 2)} C${p(-24, -6)} ${p(-12, -9)} ${p(0, -8)} C${p(12, -9)} ${p(24, -6)} ${p(26, 2)} Q${p(0, 6)} ${p(-26, 2)}Z" fill="url(#schnee)" stroke="#b3c6d6" stroke-width="1"/>`);
  // Silhouette: runder Kopf geht in den breiteren Körper über
  const umriss = `M${p(0, -78)} C${p(11, -78)} ${p(16, -70)} ${p(15, -60)} C${p(15, -54)} ${p(20, -46)} ${p(21, -32)} C${p(23, -16)} ${p(16, -6)} ${p(0, -6)} C${p(-16, -6)} ${p(-23, -16)} ${p(-21, -32)} C${p(-20, -46)} ${p(-15, -54)} ${p(-15, -60)} C${p(-16, -70)} ${p(-11, -78)} ${p(0, -78)}Z`;
  const sid = `sp${rd(x)}`;
  t.push(`<clipPath id="${sid}"><path d="${umriss}"/></clipPath>`);
  t.push(`<g clip-path="url(#${sid})"><path d="${umriss}" fill="#a9bfd1"/><path d="${umriss}" fill="url(#schnee)" transform="translate(${rd(4 * sc)} ${rd(-2 * sc)})"/></g>`);
  t.push(`<path d="${umriss}" fill="none" stroke="#b3c6d6" stroke-width="1.2"/>`);
  // angesetzte Flossen mit Schatten am Körper
  [-1, 1].forEach((s) => {
    t.push(`<path d="M${p(s * 16, -44)} C${p(s * 22, -40)} ${p(s * 25, -28)} ${p(s * 24, -18)} C${p(s * 20, -24)} ${p(s * 17, -32)} ${p(s * 16, -44)}Z" fill="#9fb7ca" opacity="0.45" transform="translate(${rd(-s * 1.5 * sc)} ${rd(1.5 * sc)})"/>`);
    t.push(`<path d="M${p(s * 16, -45)} C${p(s * 23, -41)} ${p(s * 26, -29)} ${p(s * 25, -18)} C${p(s * 21, -24)} ${p(s * 17, -32)} ${p(s * 16, -45)}Z" fill="url(#schnee)" stroke="#b3c6d6" stroke-width="1"/>`);
  });
  // eingeritzte Gesichtsmaske und Bauch
  t.push(ritz(`M${p(-9, -57)} C${p(-11, -66)} ${p(-5, -72)} ${p(0, -70)} C${p(5, -72)} ${p(11, -66)} ${p(9, -57)}`));
  t.push(ritz(`M${p(-11, -42)} C${p(-15, -28)} ${p(-11, -12)} ${p(0, -10)} C${p(11, -12)} ${p(15, -28)} ${p(11, -42)}`));
  // Schal aus Wolle mit Streifen und Fransen
  t.push(`<path d="M${p(-15, -54)} Q${p(0, -48)} ${p(15, -54)} L${p(15.5, -48)} Q${p(0, -42)} ${p(-15.5, -48)}Z" fill="#c8372d" stroke="#8e1f17" stroke-opacity="0.5" stroke-width="0.8"/>`);
  t.push(`<path d="M${p(-8, -50.5)} v${rd(5 * sc)} M${p(-3, -49.3)} v${rd(5 * sc)} M${p(3, -49.3)} v${rd(5 * sc)} M${p(8, -50.5)} v${rd(5 * sc)}" stroke="#ffffff" stroke-opacity="0.35" stroke-width="${rd(1.2 * sc)}"/>`);
  t.push(`<path d="M${p(6, -46)} l${rd(3 * sc)} ${rd(16 * sc)} l${rd(6 * sc)} ${rd(-1.5 * sc)} l${rd(-2 * sc)} ${rd(-16 * sc)}Z" fill="#c8372d" stroke="#8e1f17" stroke-opacity="0.5" stroke-width="0.8"/>`);
  t.push(`<path d="M${p(9.4, -29)} v${rd(4 * sc)} M${p(12, -29.4)} v${rd(4 * sc)} M${p(14.6, -29.8)} v${rd(4 * sc)}" stroke="#c8372d" stroke-width="${rd(1.2 * sc)}" stroke-linecap="round"/>`);
  // Kieselaugen mit Glanz und Karottenschnabel
  [-4.5, 4.5].forEach((dx) => t.push(`<circle cx="${rd(x + dx * sc)}" cy="${rd(y - 64 * sc)}" r="${rd(2 * sc)}" fill="#2a2f35"/><circle cx="${rd(x + dx * sc + 0.7 * sc)}" cy="${rd(y - 64.8 * sc)}" r="${rd(0.6 * sc)}" fill="#ffffff"/>`));
  t.push(`<path d="M${p(-2.5, -61)} L${p(2.5, -61)} L${p(0, -53.5)}Z" fill="#e07b2c" stroke="#b85c1c" stroke-width="0.7" stroke-linejoin="round"/>`);
  t.push(`<path d="M${p(-1.2, -58.8)} l${rd(2.4 * sc)} 0" stroke="#b85c1c" stroke-width="0.6"/>`);
  koerper.push(t.join(''));
}

function zeichneDing(d, stand, nacht, koerper, licht) {
  if (!sichtbar(d, nacht)) return;
  const ding = DINGE[d.ding];
  if (IGLU_ORTE.has(d.ort) && !hauptIglu(stand)) return;
  const basis = ortPunkt(d.ort, stand);
  const k = d.platzNr || 0;
  const versatz = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 52;
  const x = basis.x + (basis.dach ? 0 : versatz);
  const y = basis.y - (basis.dach ? k * 18 : 0);
  const sc = (d.adj === 'groß' ? 1.3 : d.adj === 'klein' ? 0.72 : 1) * (basis.hinten ? 0.85 : 1);
  const an = ding.licht && (LICHT_VERBEN.has(d.praed) || d.ding === 'polarlicht' || d.ding === 'lichterkette') && leuchtet(d, nacht);
  const staerke = d.art === 'hell' ? 1 : d.art === 'schwach' || d.art === 'sanft' ? 0.45 : 0.7;
  const kipp = d.art === 'schief' ? ` transform="rotate(14 ${x} ${y})"` : '';
  const k1 = [], l1 = [];

  // Weicher Lichtschein in einer Farbe; die Verläufe dazu stehen in den defs der Szene
  const schein = (cx, cy, r, c, op) => `<circle cx="${rd(cx)}" cy="${rd(cy)}" r="${rd(r)}" fill="url(#g${c.slice(1)})" opacity="${rd(op * 100) / 100}"/>`;
  const bodenSchatten = (cx, cy, rx) => `<ellipse cx="${rd(cx - 4 * sc)}" cy="${rd(cy + 1)}" rx="${rd(rx)}" ry="${rd(rx * 0.2)}" fill="#8fa8bd" opacity="0.3"/>`;
  const schneeHaeufchen = (cx, cy, b) => `<path d="M${rd(cx - b)} ${rd(cy + 2)} q${rd(b * 0.3)} ${rd(-b * 0.45)} ${rd(b * 0.7)} ${rd(-b * 0.35)} q${rd(b * 0.45)} ${rd(-b * 0.25)} ${rd(b * 0.75)} ${rd(b * 0.1)} q${rd(b * 0.4)} ${rd(b * 0.1)} ${rd(b * 0.55)} ${rd(b * 0.25)}Z" fill="url(#schnee)" stroke="#c3d4e2" stroke-width="1"/>`;

  switch (d.ding) {
    case 'laterne': {
      const f = farbeNr(farbe(d, '#3a4652'), 0);
      const haengt = d.praed === 'hängt';
      // Kopf der Laterne: Boden, Glas mit Sprossen, geschwungenes Dach mit Ring
      const kx = haengt ? x + 26 * sc : x;
      const unten = haengt ? y - 70 * sc : y - 66 * sc;
      const gb = 8 * sc, go = 10 * sc, gh = 20 * sc;
      const glasPfad = `M${rd(kx - gb)} ${rd(unten)} L${rd(kx - go)} ${rd(unten - gh)} H${rd(kx + go)} L${rd(kx + gb)} ${rd(unten)}Z`;
      k1.push(bodenSchatten(x, y, 18 * sc));
      if (haengt) {
        k1.push(`<path d="M${rd(x)} ${rd(y)} V${rd(y - 112 * sc)} H${rd(x + 32 * sc)}" stroke="${f}" stroke-width="${rd(4 * sc)}" fill="none" stroke-linejoin="round"/>`);
        k1.push(`<path d="M${rd(x + 1)} ${rd(y - 100 * sc)} q${rd(10 * sc)} ${rd(-2 * sc)} ${rd(12 * sc)} ${rd(-12 * sc)}" stroke="${f}" stroke-width="${rd(2.2 * sc)}" fill="none"/>`);
        [0, 1, 2].forEach((n) => k1.push(`<ellipse cx="${rd(kx)}" cy="${rd(y - 108 * sc + n * 5 * sc)}" rx="${rd(1.6 * sc)}" ry="${rd(2.6 * sc)}" fill="none" stroke="${f}" stroke-width="${rd(1.1 * sc)}"/>`));
      } else {
        k1.push(`<path d="M${rd(x - 9 * sc)} ${rd(y)} L${rd(x - 5 * sc)} ${rd(y - 8 * sc)} H${rd(x + 5 * sc)} L${rd(x + 9 * sc)} ${rd(y)}Z" fill="${f}"/>`);
        k1.push(`<path d="M${rd(x)} ${rd(y - 8 * sc)} V${rd(unten)}" stroke="${f}" stroke-width="${rd(4 * sc)}"/>`);
        k1.push(`<path d="M${rd(x + 1 * sc)} ${rd(y - 10 * sc)} V${rd(unten + 2 * sc)}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="${rd(1.2 * sc)}"/>`);
        k1.push(`<path d="M${rd(x - 6 * sc)} ${rd(y - 40 * sc)} h${rd(12 * sc)}" stroke="${f}" stroke-width="${rd(2.4 * sc)}" stroke-linecap="round"/>`);
        k1.push(schneeHaeufchen(x, y, 16 * sc));
      }
      const glas = [];
      if (an) {
        l1.push(schein(kx, unten - gh / 2, (44 + 56 * staerke) * sc, '#f6c453', 0.45 + 0.4 * staerke));
        glas.push(`<path d="${glasPfad}" fill="#f8d77a"/>`);
        glas.push(`<path d="M${rd(kx)} ${rd(unten - 3 * sc)} c${rd(-4 * sc)} ${rd(-4 * sc)} ${rd(-2 * sc)} ${rd(-9 * sc)} 0 ${rd(-12 * sc)} c${rd(2 * sc)} ${rd(3 * sc)} ${rd(4 * sc)} ${rd(8 * sc)} 0 ${rd(12 * sc)}Z" fill="#fff6d8"/>`);
      } else {
        glas.push(`<path d="${glasPfad}" fill="#d6e2eb"/>`);
        glas.push(`<path d="M${rd(kx - go + 3 * sc)} ${rd(unten - gh + 3 * sc)} l${rd(1.5 * sc)} ${rd(gh - 6 * sc)}" stroke="#ffffff" stroke-width="${rd(1.6 * sc)}" opacity="0.8"/>`);
      }
      glas.push(`<path d="${glasPfad} M${rd(kx)} ${rd(unten)} V${rd(unten - gh)}" fill="none" stroke="${f}" stroke-width="${rd(1.8 * sc)}" stroke-linejoin="round"/>`);
      glas.push(`<rect x="${rd(kx - 11 * sc)}" y="${rd(unten)}" width="${rd(22 * sc)}" height="${rd(3.5 * sc)}" rx="${rd(1 * sc)}" fill="${f}"/>`);
      glas.push(`<path d="M${rd(kx - 13 * sc)} ${rd(unten - gh)} Q${rd(kx - 6 * sc)} ${rd(unten - gh - 4 * sc)} ${rd(kx)} ${rd(unten - gh - 11 * sc)} Q${rd(kx + 6 * sc)} ${rd(unten - gh - 4 * sc)} ${rd(kx + 13 * sc)} ${rd(unten - gh)}Z" fill="${f}"/>`);
      glas.push(`<path d="M${rd(kx - 9 * sc)} ${rd(unten - gh - 1.5 * sc)} Q${rd(kx - 4 * sc)} ${rd(unten - gh - 4 * sc)} ${rd(kx - 1 * sc)} ${rd(unten - gh - 8 * sc)}" stroke="#ffffff" stroke-opacity="0.3" stroke-width="${rd(1.2 * sc)}" fill="none"/>`);
      glas.push(`<circle cx="${rd(kx)}" cy="${rd(unten - gh - 13 * sc)}" r="${rd(2.4 * sc)}" fill="none" stroke="${f}" stroke-width="${rd(1.4 * sc)}"/>`);
      (an ? l1 : k1).push(glas.join(''));
      break;
    }
    case 'fahne': {
      const f = farbe(d, '#c8372d');
      const t = y - 92 * sc;
      k1.push(bodenSchatten(x, y, 14 * sc));
      k1.push(`<path d="M${rd(x)} ${rd(y)} V${rd(t - 2 * sc)}" stroke="#4a5560" stroke-width="${rd(3.6 * sc)}" stroke-linecap="round"/>`);
      k1.push(`<path d="M${rd(x + 0.8 * sc)} ${rd(y - 4 * sc)} V${rd(t)}" stroke="#a7b2bc" stroke-width="${rd(1 * sc)}"/>`);
      k1.push(`<circle cx="${rd(x)}" cy="${rd(t - 4 * sc)}" r="${rd(3.4 * sc)}" fill="#d9a63a"/><circle cx="${rd(x + 1 * sc)}" cy="${rd(t - 5 * sc)}" r="${rd(1.1 * sc)}" fill="#fff3c4"/>`);
      let pfad;
      const schlaff = d.art === 'schlaff' || d.praed === 'steht';
      if (schlaff) pfad = `M${rd(x + 1)} ${rd(t)} h${rd(12 * sc)} q${rd(5 * sc)} ${rd(20 * sc)} ${rd(-2 * sc)} ${rd(42 * sc)} h${rd(-10 * sc)}Z`;
      else { const a = (d.art === 'kräftig' ? 9 : 5) * sc; pfad = fahnePfad(x + 1, t + 2 * sc, 56 * sc, 28 * sc, a); }
      if (f === 'bunt') {
        k1.push(`<clipPath id="fa${d.id}"><path d="${pfad}"/></clipPath>`);
        BUNT.forEach((c, i) => k1.push(`<rect x="${rd(x)}" y="${rd(t - 12 * sc + i * 12 * sc)}" width="${rd(60 * sc)}" height="${rd(12 * sc)}" fill="${c}" clip-path="url(#fa${d.id})"/>`));
      } else k1.push(`<path d="${pfad}" fill="${f}"/>`);
      // Falten: Licht und Schatten folgen der Welle, am Mast ein Saum
      k1.push(`<path d="${pfad}" fill="url(#${schlaff ? 'faltenHaengend' : 'falten'})"/>`);
      k1.push(`<path d="${pfad}" fill="none" stroke="#000000" stroke-opacity="0.18" stroke-width="1"/>`);
      k1.push(`<path d="M${rd(x + 3.5 * sc)} ${rd(t + 2 * sc)} V${rd(t + (schlaff ? 40 : 29) * sc)}" stroke="#ffffff" stroke-opacity="0.35" stroke-width="${rd(1.2 * sc)}"/>`);
      k1.push(schneeHaeufchen(x, y, 13 * sc));
      break;
    }
    case 'schneemann': {
      schneemann(x, y, sc, farbeNr(farbe(d, '#3d7fc1'), 1), d.art === 'stolz', k1);
      break;
    }
    case 'pinguin': {
      const f = farbeNr(farbe(d, '#c8372d'), 2);
      const liegt = d.praed === 'schläft';
      const dreh = liegt ? ` transform="rotate(-78 ${rd(x)} ${rd(y - 10 * sc)})"` : d.praed === 'tanzt' ? ` transform="rotate(-8 ${rd(x)} ${rd(y)})"` : '';
      const hoch = d.art === 'fröhlich' || d.praed === 'tanzt';
      const g = [];
      // Flosse: dunkle Oberseite, helle Unterseite, am Schultergelenk gedreht
      // Flosse: außen dunkel, an der Innenkante die helle Unterseite als eigene Fläche
      const flosse = (seite) => {
        const sx = x + seite * 16 * sc, sy = y - 42 * sc;
        const w = seite * (hoch ? -128 : 18);
        const form = `M${rd(sx)} ${rd(sy - 3 * sc)} C${rd(sx + seite * 10 * sc)} ${rd(sy + 2 * sc)} ${rd(sx + seite * 10 * sc)} ${rd(sy + 18 * sc)} ${rd(sx + seite * 4 * sc)} ${rd(sy + 27 * sc)} C${rd(sx + seite * 1 * sc)} ${rd(sy + 18 * sc)} ${rd(sx - seite * 2.5 * sc)} ${rd(sy + 6 * sc)} ${rd(sx)} ${rd(sy - 3 * sc)}Z`;
        const id = `fl${d.id}${seite < 0 ? 'l' : 'r'}`;
        return `<g transform="rotate(${w} ${rd(sx)} ${rd(sy)})">
          <clipPath id="${id}"><path d="${form}"/></clipPath>
          <path d="${form}" fill="url(#gefieder)"/>
          <g clip-path="url(#${id})"><path d="M${rd(sx + seite * 4 * sc)} ${rd(sy + 27 * sc)} C${rd(sx + seite * 1 * sc)} ${rd(sy + 18 * sc)} ${rd(sx - seite * 2.5 * sc)} ${rd(sy + 6 * sc)} ${rd(sx)} ${rd(sy - 3 * sc)} C${rd(sx + seite * 2.5 * sc)} ${rd(sy + 4 * sc)} ${rd(sx + seite * 4.8 * sc)} ${rd(sy + 16 * sc)} ${rd(sx + seite * 4 * sc)} ${rd(sy + 27 * sc)}Z" fill="#dbe4ec"/></g>
          <path d="${form}" fill="none" stroke="#161c22" stroke-opacity="0.35" stroke-width="0.8"/>
        </g>`;
      };
      if (!liegt) g.push(bodenSchatten(x, y, 22 * sc));
      g.push(`<path d="M${rd(x)} ${rd(y - 66 * sc)} C${rd(x + 14 * sc)} ${rd(y - 66 * sc)} ${rd(x + 21 * sc)} ${rd(y - 46 * sc)} ${rd(x + 20 * sc)} ${rd(y - 26 * sc)} C${rd(x + 19 * sc)} ${rd(y - 6 * sc)} ${rd(x + 10 * sc)} ${rd(y)} ${rd(x)} ${rd(y)} C${rd(x - 10 * sc)} ${rd(y)} ${rd(x - 19 * sc)} ${rd(y - 6 * sc)} ${rd(x - 20 * sc)} ${rd(y - 26 * sc)} C${rd(x - 21 * sc)} ${rd(y - 46 * sc)} ${rd(x - 14 * sc)} ${rd(y - 66 * sc)} ${rd(x)} ${rd(y - 66 * sc)}Z" fill="url(#gefieder)"/>`);
      g.push(`<path d="M${rd(x + 2 * sc)} ${rd(y - 46 * sc)} C${rd(x + 13 * sc)} ${rd(y - 44 * sc)} ${rd(x + 15 * sc)} ${rd(y - 20 * sc)} ${rd(x + 12 * sc)} ${rd(y - 8 * sc)} C${rd(x + 8 * sc)} ${rd(y - 1 * sc)} ${rd(x - 6 * sc)} ${rd(y - 1 * sc)} ${rd(x - 10 * sc)} ${rd(y - 8 * sc)} C${rd(x - 13 * sc)} ${rd(y - 20 * sc)} ${rd(x - 9 * sc)} ${rd(y - 44 * sc)} ${rd(x + 2 * sc)} ${rd(y - 46 * sc)}Z" fill="url(#schnee)"/>`);
      g.push(flosse(-1), flosse(1));
      // Gesicht: weißer Augenfleck, Auge mit Glanzpunkt, zweifarbiger Schnabel
      g.push(`<ellipse cx="${rd(x + 6 * sc)}" cy="${rd(y - 54 * sc)}" rx="${rd(5 * sc)}" ry="${rd(4.4 * sc)}" fill="#f5f9fc"/>`);
      if (d.art === 'müde' || liegt) g.push(`<path d="M${rd(x + 3.5 * sc)} ${rd(y - 54 * sc)} q${rd(2.5 * sc)} ${rd(2 * sc)} ${rd(5 * sc)} 0" stroke="#26313b" stroke-width="${rd(1.2 * sc)}" fill="none" stroke-linecap="round"/>`);
      else g.push(`<circle cx="${rd(x + 7 * sc)}" cy="${rd(y - 54 * sc)}" r="${rd(2.2 * sc)}" fill="#1a2128"/><circle cx="${rd(x + 7.8 * sc)}" cy="${rd(y - 54.8 * sc)}" r="${rd(0.7 * sc)}" fill="#ffffff"/>`);
      g.push(`<path d="M${rd(x + 12 * sc)} ${rd(y - 52 * sc)} l${rd(11 * sc)} ${rd(2.5 * sc)} l${rd(-11 * sc)} ${rd(1.2 * sc)}Z" fill="#f0a13c"/>`);
      g.push(`<path d="M${rd(x + 12 * sc)} ${rd(y - 48.3 * sc)} l${rd(9 * sc)} ${rd(-1 * sc)} l${rd(-9 * sc)} ${rd(3 * sc)}Z" fill="#d97f22"/>`);
      // Schal in der gewählten Farbe
      g.push(`<path d="M${rd(x - 15 * sc)} ${rd(y - 45 * sc)} Q${rd(x)} ${rd(y - 39 * sc)} ${rd(x + 16 * sc)} ${rd(y - 45 * sc)} L${rd(x + 16 * sc)} ${rd(y - 40 * sc)} Q${rd(x)} ${rd(y - 34 * sc)} ${rd(x - 15 * sc)} ${rd(y - 40 * sc)}Z" fill="${f}" stroke="#000000" stroke-opacity="0.2" stroke-width="0.8"/>`);
      g.push(`<path d="M${rd(x - 10 * sc)} ${rd(y - 39 * sc)} l${rd(-4 * sc)} ${rd(14 * sc)} l${rd(6 * sc)} ${rd(1 * sc)} l${rd(2 * sc)} ${rd(-14 * sc)}Z" fill="${f}" stroke="#000000" stroke-opacity="0.2" stroke-width="0.8"/>`);
      // Füße mit Zehen
      [[-7, 0], [7, 0]].forEach(([dx]) => g.push(`<path d="M${rd(x + dx * sc - 7 * sc)} ${rd(y + 1 * sc)} q${rd(2 * sc)} ${rd(-5 * sc)} ${rd(7 * sc)} ${rd(-4 * sc)} q${rd(5 * sc)} ${rd(-1 * sc)} ${rd(7 * sc)} ${rd(4 * sc)} q${rd(-2.3 * sc)} ${rd(1.2 * sc)} ${rd(-4.6 * sc)} 0 q${rd(-2.4 * sc)} ${rd(1.2 * sc)} ${rd(-4.8 * sc)} 0 q${rd(-2.3 * sc)} ${rd(1.2 * sc)} ${rd(-4.6 * sc)} 0Z" fill="#e8933a"/>`));
      k1.push(`<g${dreh}>${g.join('')}</g>`);
      break;
    }
    case 'schlitten': {
      const f = farbeNr(farbe(d, '#b8743a'), 3);
      k1.push(bodenSchatten(x, y, 50 * sc));
      // hintere Kufe, etwas höher und blasser (sie steht weiter weg)
      const kufe = (dx, dy, farbeKufe) => `<path d="M${rd(x - 44 * sc + dx)} ${rd(y + dy)} H${rd(x + 32 * sc + dx)} Q${rd(x + 46 * sc + dx)} ${rd(y + dy)} ${rd(x + 46 * sc + dx)} ${rd(y - 10 * sc + dy)} Q${rd(x + 46 * sc + dx)} ${rd(y - 17 * sc + dy)} ${rd(x + 39 * sc + dx)} ${rd(y - 17 * sc + dy)}" stroke="${farbeKufe}" stroke-width="${rd(3 * sc)}" fill="none" stroke-linecap="round"/>`;
      k1.push(kufe(8 * sc, -6 * sc, '#8995a0'));
      // Streben
      [-32, -4, 24].forEach((sx) => {
        k1.push(`<path d="M${rd(x + sx * sc)} ${rd(y)} L${rd(x + sx * sc + 3 * sc)} ${rd(y - 14 * sc)} M${rd(x + sx * sc + 8 * sc)} ${rd(y - 6 * sc)} L${rd(x + sx * sc + 9 * sc)} ${rd(y - 15 * sc)}" stroke="#5b4630" stroke-width="${rd(2.6 * sc)}" stroke-linecap="round"/>`);
      });
      // Sitzfläche aus drei Brettern, oben heller
      const brett = (dy, hell) => `<rect x="${rd(x - 40 * sc + dy * 0.6)}" y="${rd(y - 22 * sc + dy)}" width="${rd(76 * sc)}" height="${rd(5 * sc)}" rx="${rd(1.5 * sc)}" fill="${f}" stroke="#000000" stroke-opacity="${hell ? 0.18 : 0.28}" stroke-width="0.8"/>`;
      k1.push(brett(-4 * sc, false), brett(1 * sc, false), brett(6 * sc, true));
      k1.push(`<rect x="${rd(x - 40 * sc)}" y="${rd(y - 26 * sc)}" width="${rd(76 * sc)}" height="${rd(15 * sc)}" fill="url(#holz)" pointer-events="none"/>`);
      k1.push(`<path d="M${rd(x - 30 * sc)} ${rd(y - 14.5 * sc)} q${rd(12 * sc)} ${rd(-1 * sc)} ${rd(24 * sc)} 0 M${rd(x + 4 * sc)} ${rd(y - 19.5 * sc)} q${rd(10 * sc)} ${rd(1 * sc)} ${rd(22 * sc)} 0" stroke="#000000" stroke-opacity="0.15" stroke-width="0.8" fill="none"/>`);
      k1.push(kufe(0, 0, '#5f6b76'));
      k1.push(`<path d="M${rd(x - 40 * sc)} ${rd(y - 1 * sc)} H${rd(x + 30 * sc)}" stroke="#c7d0d8" stroke-width="${rd(0.9 * sc)}"/>`);
      // Zugseil
      k1.push(`<path d="M${rd(x + 38 * sc)} ${rd(y - 17 * sc)} C${rd(x + 52 * sc)} ${rd(y - 14 * sc)} ${rd(x + 58 * sc)} ${rd(y - 2 * sc)} ${rd(x + 70 * sc)} ${rd(y + 2 * sc)}" stroke="#a3221a" stroke-width="${rd(1.8 * sc)}" fill="none" stroke-linecap="round"/>`);
      break;
    }
    case 'polarlicht': {
      // Vorhänge aus vielen senkrechten Lichtstreifen entlang einer geschwungenen Linie, wie am Nachthimmel im Bild
      const f = farbe(d, '#5fd3a5');
      const farben = f === 'bunt' ? ['#5fd3a5', '#6fb4f0', '#e2706a'] : [f];
      const deck = (nacht ? 0.42 : 0.05) * (0.55 + staerke * 0.5);
      const welle = d.praed === 'tanzt' ? 70 : 46;
      farben.forEach((c, n) => {
        const streifen = [];
        for (let px = 40; px < 1160; px += 7) {
          const u = px / 1200;
          const linie = 150 + n * 34 + welle * Math.sin(u * Math.PI * 2.1 + 0.6 + n * 0.7) - 60 * u;
          const z = Math.sin(px * 0.37 + n) * 0.5 + Math.sin(px * 0.11) * 0.5;
          const hoehe = 70 + 40 * Math.sin(u * 7 + n) + 26 * z;
          const rand = Math.min(1, px / 160, (1160 - px) / 160);
          streifen.push(`<rect x="${px}" y="${rd(linie - hoehe)}" width="8" height="${rd(hoehe + 10)}" fill="url(#strahl${c.slice(1)})" opacity="${rd((0.55 + 0.45 * z) * rand * 100) / 100}"/>`);
        }
        l1.push(`<g filter="url(#weich)" opacity="${rd(deck * 100) / 100}">${streifen.join('')}</g>`);
      });
      break;
    }
    case 'eisbahn': {
      const f = farbe(d, '#3d7fc1');
      const c = f === 'bunt' ? null : f;
      const rx = 92 * sc, ry = 22 * sc;
      const id = `eb${d.id}`;
      k1.push(`<ellipse cx="${rd(x - 6 * sc)}" cy="${rd(y + 6 * sc)}" rx="${rd(rx + 16 * sc)}" ry="${rd(ry + 8 * sc)}" fill="#8fa8bd" opacity="0.25"/>`);
      // Schneewall rundherum, Eisfläche mit Spiegelung, Kufenspuren
      k1.push(`<ellipse cx="${rd(x)}" cy="${rd(y)}" rx="${rd(rx + 12 * sc)}" ry="${rd(ry + 7 * sc)}" fill="url(#schnee)" stroke="#c3d4e2" stroke-width="1.2"/>`);
      k1.push(`<clipPath id="${id}"><ellipse cx="${rd(x)}" cy="${rd(y + 1 * sc)}" rx="${rd(rx)}" ry="${rd(ry)}"/></clipPath>`);
      k1.push(`<ellipse cx="${rd(x)}" cy="${rd(y + 1 * sc)}" rx="${rd(rx)}" ry="${rd(ry)}" fill="url(#eisflaeche)"/>`);
      k1.push(`<g clip-path="url(#${id})">
        <ellipse cx="${rd(x)}" cy="${rd(y - ry * 0.7)}" rx="${rd(rx * 1.02)}" ry="${rd(ry * 0.6)}" fill="none" stroke="#6f9cc0" stroke-width="${rd(4 * sc)}" opacity="0.35"/>
        <path d="M${rd(x - rx * 0.7)} ${rd(y + ry)} L${rd(x - rx * 0.35)} ${rd(y - ry)} L${rd(x - rx * 0.2)} ${rd(y - ry)} L${rd(x - rx * 0.55)} ${rd(y + ry)}Z M${rd(x + rx * 0.1)} ${rd(y + ry)} L${rd(x + rx * 0.35)} ${rd(y - ry)} L${rd(x + rx * 0.42)} ${rd(y - ry)} L${rd(x + rx * 0.17)} ${rd(y + ry)}Z" fill="#ffffff" opacity="0.4"/>
        <path d="M${rd(x - rx * 0.6)} ${rd(y + 2 * sc)} C${rd(x - rx * 0.3)} ${rd(y - 12 * sc)} ${rd(x + rx * 0.05)} ${rd(y + 12 * sc)} ${rd(x + rx * 0.35)} ${rd(y)} C${rd(x + rx * 0.6)} ${rd(y - 9 * sc)} ${rd(x + rx * 0.55)} ${rd(y + 10 * sc)} ${rd(x + rx * 0.3)} ${rd(y + 8 * sc)} M${rd(x - rx * 0.4)} ${rd(y + 12 * sc)} q${rd(rx * 0.25)} ${rd(-8 * sc)} ${rd(rx * 0.5)} ${rd(-2 * sc)}" stroke="#ffffff" stroke-width="${rd(1 * sc)}" fill="none" opacity="0.75"/>
      </g>`);
      // vier Markierungspfosten in der gewählten Farbe
      [[-1.02, -0.2], [-0.45, -1.15], [0.45, -1.15], [1.02, -0.2]].forEach(([u, v], i) => {
        const px = x + rx * u, py = y + (ry + 4 * sc) * v + 4 * sc;
        const pf = c || BUNT[i % BUNT.length];
        k1.push(`<path d="M${rd(px)} ${rd(py)} v${rd(-14 * sc)}" stroke="#5b4630" stroke-width="${rd(2.4 * sc)}" stroke-linecap="round"/><path d="M${rd(px)} ${rd(py - 14 * sc)} v${rd(5 * sc)}" stroke="${pf}" stroke-width="${rd(2.6 * sc)}" stroke-linecap="round"/>`);
      });
      if (an) [[-0.5, -0.1, 1], [0.05, 0.35, 0.7], [0.48, -0.2, 0.85], [-0.15, -0.5, 0.6], [0.7, 0.3, 0.55]].forEach(([u, v, gr]) => {
        const px = x + rx * u, py = y + ry * v, r = (3 + 3 * staerke) * sc * gr;
        l1.push(schein(px, py, r * 3, '#ffffff', 0.5 * staerke));
        l1.push(`<path d="M${rd(px)} ${rd(py - r)} Q${rd(px + r * 0.15)} ${rd(py - r * 0.15)} ${rd(px + r)} ${rd(py)} Q${rd(px + r * 0.15)} ${rd(py + r * 0.15)} ${rd(px)} ${rd(py + r)} Q${rd(px - r * 0.15)} ${rd(py + r * 0.15)} ${rd(px - r)} ${rd(py)} Q${rd(px - r * 0.15)} ${rd(py - r * 0.15)} ${rd(px)} ${rd(py - r)}Z" fill="#ffffff" opacity="${rd((0.55 + 0.4 * staerke) * 100) / 100}"/>`);
      });
      break;
    }
    case 'lichterkette': {
      const f = farbe(d, 'bunt');
      let punkte, draht;
      if (basis.dach) {
        const h = hauptIglu(stand);
        punkte = Array.from({ length: 11 }, (_, i) => {
          const w = Math.PI * (0.1 + 0.8 * (i / 10));
          return [h.x - Math.cos(w) * h.breite * 0.97, h.y - Math.sin(w) * h.hoehe * 0.97 + 3 * sc];
        });
        draht = `M${punkte.map(([a, b]) => `${rd(a)} ${rd(b - 2 * sc)}`).join(' L')}`;
      } else {
        // zwei Holzpfosten mit Schneehaube, dazwischen hängt der Draht durch
        const l = x - 64 * sc, r = x + 64 * sc, top = y - 74 * sc;
        [l, r].forEach((px) => {
          k1.push(bodenSchatten(px, y, 9 * sc));
          k1.push(`<rect x="${rd(px - 2.5 * sc)}" y="${rd(top - 4 * sc)}" width="${rd(5 * sc)}" height="${rd(y - top + 4 * sc)}" rx="${rd(1 * sc)}" fill="#7a5a3a"/><path d="M${rd(px + 1 * sc)} ${rd(top)} V${rd(y)}" stroke="#ffffff" stroke-opacity="0.2" stroke-width="${rd(1 * sc)}"/>`);
          k1.push(`<ellipse cx="${rd(px)}" cy="${rd(top - 4 * sc)}" rx="${rd(4.5 * sc)}" ry="${rd(2.5 * sc)}" fill="#ffffff" stroke="#c3d4e2" stroke-width="0.8"/>`);
          k1.push(schneeHaeufchen(px, y, 9 * sc));
        });
        const durch = 20 * sc;
        const auf = (t) => [l + (r - l) * t, top + 4 * durch * t * (1 - t)];
        punkte = Array.from({ length: 9 }, (_, i) => auf(0.06 + 0.88 * (i / 8)));
        draht = `M${rd(l)} ${rd(top)} Q${rd(x)} ${rd(top + 2 * durch)} ${rd(r)} ${rd(top)}`;
      }
      k1.push(`<path d="${draht}" fill="none" stroke="#2f3a44" stroke-width="${rd(1.4 * sc)}"/>`);
      punkte.forEach(([px, py], i) => {
        const c = farbeNr(f, i);
        const birne = [];
        birne.push(`<rect x="${rd(px - 1.8 * sc)}" y="${rd(py - 1 * sc)}" width="${rd(3.6 * sc)}" height="${rd(3 * sc)}" rx="${rd(0.6 * sc)}" fill="#2f3a44"/>`);
        birne.push(`<ellipse cx="${rd(px)}" cy="${rd(py + 6 * sc)}" rx="${rd(3 * sc)}" ry="${rd(4.4 * sc)}" fill="${c}" opacity="${an ? 1 : 0.55}"/>`);
        birne.push(`<ellipse cx="${rd(px - 0.9 * sc)}" cy="${rd(py + 4.6 * sc)}" rx="${rd(0.9 * sc)}" ry="${rd(1.5 * sc)}" fill="#ffffff" opacity="${an ? 0.85 : 0.6}"/>`);
        if (an) { l1.push(schein(px, py + 6 * sc, (12 + 10 * staerke) * sc, c, 0.35 + 0.35 * staerke)); l1.push(birne.join('')); }
        else k1.push(birne.join(''));
      });
      break;
    }
    default: break;
  }
  koerper.push(`<g${kipp}>${k1.join('')}</g>`);
  if (l1.length) licht.push(`<g${kipp}>${l1.join('')}</g>`);
}

// Verläufe für die Szene: Lichtschein je Farbe, Polarlicht-Streifen je Farbe, Schattierungen
function verlaeufe() {
  const lichtFarben = [...new Set([...Object.values(FARBEN), ...BUNT, '#f6c453', '#ffffff'])];
  const himmelFarben = [...new Set([...Object.values(FARBEN), '#5fd3a5', '#6fb4f0', '#e2706a'])];
  return [
    ...lichtFarben.map((c) => `<radialGradient id="g${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${c}" stop-opacity="0.35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`),
    ...himmelFarben.map((c) => `<linearGradient id="strahl${c.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="0.55" stop-color="${c}" stop-opacity="0.35"/><stop offset="0.9" stop-color="${c}" stop-opacity="0.9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`),
    '<linearGradient id="stein" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.3" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.62" stop-color="#1f3a52" stop-opacity="0"/><stop offset="1" stop-color="#1f3a52" stop-opacity="0.24"/></linearGradient>',
    '<linearGradient id="falten" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000000" stop-opacity="0.1"/><stop offset="0.2" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="0.43" stop-color="#000000" stop-opacity="0.18"/><stop offset="0.64" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="0.86" stop-color="#000000" stop-opacity="0.16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.06"/></linearGradient>',
    '<linearGradient id="faltenHaengend" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/><stop offset="0.55" stop-color="#000000" stop-opacity="0.2"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.08"/></linearGradient>',
    '<radialGradient id="gefieder" cx="0.66" cy="0.28" r="0.85"><stop offset="0" stop-color="#4a5764"/><stop offset="0.55" stop-color="#26313b"/><stop offset="1" stop-color="#161c22"/></radialGradient>',
    '<linearGradient id="eisflaeche" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dcf0fa"/><stop offset="1" stop-color="#a6cde7"/></linearGradient>',
    '<linearGradient id="holz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.18"/></linearGradient>',
  ].join('');
}

function szeneSvg(stand, nacht) {
  const hinten = [], vorn = [], licht = [], himmel = [];
  // Platznummer je Ort, damit mehrere Dinge am selben Ort nebeneinander stehen
  const zaehler = {};
  stand.dinge.forEach((d) => { d.platzNr = zaehler[d.ort] = (zaehler[d.ort] ?? -1) + 1; });

  const ersatz = nacht
    ? `<g class="ersatz"><rect width="1200" height="600" fill="#142744"/><path d="M0 300 L140 230 L260 280 L420 210 L560 290 L720 220 L880 285 L1020 225 L1200 290 V300 H0Z" fill="#26405f"/><rect y="300" width="1200" height="300" fill="#b9c9d8"/></g>`
    : `<g class="ersatz"><rect width="1200" height="600" fill="#cfe3f1"/><path d="M0 300 L140 230 L260 280 L420 210 L560 290 L720 220 L880 285 L1020 225 L1200 290 V300 H0Z" fill="#e8f1f7" stroke="#b9cddc" stroke-width="2"/><rect y="300" width="1200" height="300" fill="#f1f6f9"/></g>`;

  // feste Orte: Hügel und Eisloch
  // Der Hügel beginnt links außerhalb des Bildes und liegt mit einer Schneewehe auf dem Boden auf
  const huegelOben = 'M-40 404 C10 352 90 322 180 324 C250 326 300 360 348 404';
  hinten.push(`<clipPath id="huegel"><path d="${huegelOben}Z"/></clipPath>`);
  hinten.push(`<path d="${huegelOben}Z" fill="url(#huegelton)"/>`);
  hinten.push(`<g clip-path="url(#huegel)">
    <path d="${huegelOben}" transform="translate(6 7)" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M96 360 q18 -6 34 0 M190 352 q16 -4 30 2 M140 384 q14 -5 28 0" stroke="#c9d8e4" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </g>`);
  hinten.push(`<path d="${huegelOben}" stroke="#c3d4e2" stroke-width="1.5" fill="none"/>`);
  hinten.push(`<path d="M-40 406 Q20 394 70 404 Q130 392 190 404 Q250 394 300 404 Q330 398 360 406 V412 H-40Z" fill="#f8fbfd" stroke="#c9d8e4" stroke-width="1.2"/>`);
  vorn.push(`<ellipse cx="1040" cy="564" rx="90" ry="25" fill="#f8fbfd" stroke="#c9d8e4" stroke-width="1.5"/>`);
  vorn.push(`<ellipse cx="1040" cy="562" rx="72" ry="17" fill="#2b587d"/>`);
  vorn.push(`<path d="M972 560 A72 17 0 0 1 1108 560" stroke="#1d4262" stroke-width="5" fill="none"/>`);
  vorn.push(`<path d="M1004 566 q20 -4 40 0 M1056 570 q14 -3 26 0" stroke="#7fa7c6" stroke-width="2" fill="none" stroke-linecap="round"/>`);

  stand.dinge.filter((d) => d.ding === 'polarlicht').forEach((d) => zeichneDing(d, stand, nacht, himmel, himmel));
  // Licht von Iglus und Dingen im Hintergrund liegt hinter allem, was vorn steht
  const lichtHinten = [];
  stand.dinge.filter((d) => d.ding !== 'polarlicht' && ortPunkt(d.ort, stand)?.hinten).forEach((d) => zeichneDing(d, stand, nacht, hinten, lichtHinten));
  const iglus = [];
  [1, 2, 0].forEach((i) => { if (stand.iglus[i]) iglu(i, stand.iglus[i], nacht, iglus, lichtHinten); });
  stand.dinge.filter((d) => d.ding !== 'polarlicht' && d.ort && !ortPunkt(d.ort, stand)?.hinten).forEach((d) => zeichneDing(d, stand, nacht, vorn, licht));

  return `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dein Iglu-Dorf ${nacht ? 'bei Nacht' : 'am Tag'}">
    <defs>
      <radialGradient id="schein"><stop offset="0" stop-color="#f6c453" stop-opacity="0.9"/><stop offset="0.45" stop-color="#f6c453" stop-opacity="0.35"/><stop offset="1" stop-color="#f6c453" stop-opacity="0"/></radialGradient>
      <filter id="nachtton" filterUnits="userSpaceOnUse" x="0" y="0" width="1200" height="600" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.68 0 0 0 0.0125 0 0.68 0 0 0.0339 0 0 0.68 0 0.0678 0 0 0 1 0"/></filter>
      <filter id="weich" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
      <radialGradient id="schnee" cx="0.62" cy="0.34" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#eef4f8"/><stop offset="1" stop-color="#c7d7e4"/></radialGradient>
      ${verlaeufe()}
      <radialGradient id="huegelton" cx="0.62" cy="0.15" r="0.95"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#eef4f8"/><stop offset="1" stop-color="#cddbe6"/></radialGradient>
    </defs>
    ${ersatz}${himmel.join('')}${hinten.join('')}${iglus.join('')}
    ${nacht ? '<rect width="1200" height="600" fill="#0a1b36" opacity="0.32"/>' : ''}
    ${lichtHinten.join('')}
    ${nacht ? `<g filter="url(#nachtton)">${vorn.join('')}</g>` : vorn.join('')}
    ${licht.join('')}
  </svg>`;
}

function szeneHtml(stand, mitSchalter = true) {
  const n = stand.nacht;
  const ohne = (n ? bildFehlt.nacht : bildFehlt.tag) ? ' ohne-bild' : '';
  return `<div class="dorf-szene${ohne}" id="szene">
    <div class="himmel" style="opacity:${n ? 0 : 1}"><img src="bilder/dorf-tag.webp" alt="" data-bild="tag"></div>
    <div class="himmel" style="opacity:${n ? 1 : 0}"><img src="bilder/dorf-nacht.webp" alt="" data-bild="nacht"></div>
    ${szeneSvg(stand, n)}
    ${mitSchalter ? `<div class="tageszeit" role="group" aria-label="Tageszeit">
      <button class="knopf${n ? '' : ' gewaehlt'}" type="button" data-zeit="tag" aria-label="Tag" aria-pressed="${!n}">${icon('sonne')}<span>Tag</span></button>
      <button class="knopf${n ? ' gewaehlt' : ''}" type="button" data-zeit="nacht" aria-label="Nacht" aria-pressed="${n}">${icon('mond')}<span>Nacht</span></button>
    </div>` : ''}
  </div>`;
}

// ---------- Ansicht ----------

export function dorf(app) {
  const stand = dorfStand();
  const ui = { reiter: 'bauplan', wahl: { vorfeld: 0 }, platz: 0, meldung: null };

  function eisAenderung(n) {
    Sp.get().eis += n;
    Sp.speichern();
    app.dispatchEvent(new CustomEvent('eis'));
  }

  function zeichnen() {
    const fokus = document.activeElement?.dataset?.fokus;
    app.innerHTML = `
      <div class="seiten-kopf">
        <div><h1 class="titel">Das Iglu-Dorf</h1><p class="unter">Rund um das Postamt entsteht dein eigenes Dorf. Die Sätze sind die Baupläne.</p></div>
      </div>
      ${szeneHtml(stand)}
      <div class="frieda-zeile ragt">${figur('frieda-eisblock', '')}<p class="sprechblase"><span class="nur-vorlesen">Frieda Flosse sagt: </span>Kleines Geheimnis: Pinguine bauen eigentlich gar keine Iglus. Die Idee haben wir uns am Nordpol abgeschaut.</p></div>
      <div class="reiter" role="tablist">
        ${[['bauplan', 'Baupläne'], ['iglus', 'Iglus'], ['wuensche', 'Wünsche'], ['postkarte', 'Postkarte']].map(([id, name]) =>
          `<button class="reiter-knopf${ui.reiter === id ? ' gewaehlt' : ''}" type="button" role="tab" aria-selected="${ui.reiter === id}" data-reiter="${id}" data-fokus="reiter-${id}">${name}</button>`).join('')}
      </div>
      <div id="tafel">${ui.reiter === 'bauplan' ? bauplanHtml() : ui.reiter === 'iglus' ? igluHtml() : ui.reiter === 'wuensche' ? wunschHtml() : postkarteHtml()}</div>`;
    app.querySelectorAll('.himmel img').forEach((img) => {
      img.addEventListener('error', () => {
        bildFehlt[img.dataset.bild] = true;
        img.parentNode.classList.add('fehlt');
        if ((img.dataset.bild === 'nacht') === stand.nacht) app.querySelector('#szene')?.classList.add('ohne-bild');
      }, { once: true });
      if (bildFehlt[img.dataset.bild]) img.parentNode.classList.add('fehlt');
    });
    if (ui.reiter === 'postkarte') postkarteVerbinden();
    if (fokus) app.querySelector(`[data-fokus="${fokus}"]`)?.focus();
  }

  // ----- Baupläne -----

  function wahlGruppe(titel, art, feld, werte, optional, beschriftung = (w) => w) {
    return `<div class="wahl">
      <div class="wahl-kopf"><span class="wahl-titel">${titel}</span><span class="klein">${art}${optional ? ', freiwillig' : ''}</span></div>
      <div class="chips">${werte.map(({ wert, aus }) => {
        const an = ui.wahl[feld] === wert;
        return `<button class="chip${an ? ' gewaehlt' : ''}" type="button" data-feld="${feld}" data-wert="${esc(wert)}" aria-pressed="${an}" data-fokus="${feld}-${esc(wert)}" ${aus ? 'disabled' : ''}>${esc(beschriftung(wert))}</button>`;
      }).join('')}</div>
    </div>`;
  }

  function bauplanHtml() {
    const w = ui.wahl;
    const ding = w.ding ? DINGE[w.ding] : null;
    const hatIglu = !!hauptIglu(stand);
    const dingWerte = Object.entries(DINGE).map(([k, v]) => ({ wert: k, aus: v.selten && !stand.frei[k] }));
    const adj = [...ADJEKTIVE, ...(stand.frei.golden ? ['golden'] : [])];
    const teile = satzTeile(w);
    const vorschau = teile.length
      ? teile.map((t, i) => `<span class="block${t.art === 'Prädikat' ? ' praed' : ''}"><span class="block-art">${t.art}</span><span class="block-text">${esc(i === 0 ? grossAnfang(t.text) : t.text)}</span></span>`).join('') + '<span class="satz-punkt">.</span>'
      : '<span class="satz-leer">Wähle zuerst, was gebaut werden soll.</span>';
    const fehlt = !w.ding ? 'Subjekt' : !w.praed ? 'Prädikat' : !w.ort ? 'Ort' : null;
    const zuWenig = Sp.get().eis < PREIS_DING;
    const voll = stand.dinge.length >= MAX_DINGE;
    let hinweis = '';
    if (!hatIglu) hinweis = `<p class="hinweis">${icon('info')}<span>Baue zuerst unter „Iglus“ ein Iglu. Dann kannst du Dinge vor, neben, hinter oder auf das Iglu stellen.</span></p>`;
    if (ui.meldung) hinweis += `<p class="hinweis ${ui.meldung.art}">${icon(ui.meldung.art === 'gut' ? 'haken' : 'info')}<span>${esc(ui.meldung.text)}</span></p>`;

    const orte = ding?.orte || ORTE;
    return `<div class="bau-raster">
      <section>
        <h2 class="abschnitt-titel">Bauplan</h2>
        <div class="satz-vorschau" aria-live="polite">${vorschau}</div>
        <div class="knopfreihe" style="margin-bottom:16px">
          <button class="knopf primaer" type="button" id="bauen" data-fokus="bauen" ${fehlt || zuWenig || voll ? 'disabled' : ''}>${icon('plus')} Bauen <span class="taste" style="color:inherit;background:transparent;border-color:currentColor">${PREIS_DING}</span></button>
          <button class="knopf" type="button" id="umstellen" data-fokus="umstellen" ${teile.length > 2 ? '' : 'disabled'}>${icon('umstellen')} Umstellen</button>
          <span class="klein">${fehlt ? `Es fehlt noch: ${fehlt}` : zuWenig ? 'Zu wenige Eisblöcke' : voll ? 'Das Dorf ist voll. Reiße etwas ab.' : `Kostet ${PREIS_DING} Eisblöcke`}</span>
        </div>
        ${hinweis}
        ${wahlGruppe('Was?', 'Subjekt', 'ding', dingWerte, false, (k) => DINGE[k].wort)}
        ${ding ? wahlGruppe('Wie sieht es aus?', 'Attribut im Subjekt', 'adj', adj.map((a) => ({ wert: a })), true) : ''}
        ${ding ? wahlGruppe('Was tut es?', 'Prädikat', 'praed', ding.praed.map((p) => ({ wert: p })), false) : ''}
        ${ding ? wahlGruppe('Wo?', 'lokal', 'ort', orte.map((o) => ({ wert: o, aus: IGLU_ORTE.has(o) && !hatIglu })), false) : ''}
        ${ding ? wahlGruppe('Wann?', 'temporal', 'zeit', ZEITEN.map((z) => ({ wert: z })), true) : ''}
        ${ding ? wahlGruppe('Wie?', 'modal', 'art', ding.art.map((a) => ({ wert: a })), true) : ''}
      </section>
      <aside>
        <h2 class="abschnitt-titel">Gebaut</h2>
        ${stand.dinge.length ? `<p class="klein liste-hinweis">Oben steht, was im Bild vorn ist. Mit den Pfeilen schiebst du etwas nach vorn oder nach hinten.</p>
        <ul class="liste">${stand.dinge.map((d, i) => ({ d, i })).reverse().map(({ d, i }) => `
          <li><span class="wachsen">${esc(satzText(d))}</span>
            <span class="liste-knoepfe">
              <button class="knopf leise" type="button" data-schieben="vor" data-id="${d.id}" data-fokus="vor-${d.id}" aria-label="Nach vorn: ${esc(satzText(d))}" ${i === stand.dinge.length - 1 ? 'disabled' : ''}>${icon('hoch')}</button>
              <button class="knopf leise" type="button" data-schieben="zurueck" data-id="${d.id}" data-fokus="zurueck-${d.id}" aria-label="Nach hinten: ${esc(satzText(d))}" ${i === 0 ? 'disabled' : ''}>${icon('runter')}</button>
              <button class="knopf leise" type="button" data-abriss="${d.id}" data-fokus="abriss-${d.id}" aria-label="Abreißen: ${esc(satzText(d))}">${icon('muell')}</button>
            </span></li>`).join('')}</ul>`
          : '<p class="klein">Noch nichts gebaut. Jeder Bauplan ist ein Satz.</p>'}
      </aside>
    </div>`;
  }

  function bauen() {
    const w = ui.wahl;
    if (!w.ding || !w.praed || !w.ort || Sp.get().eis < PREIS_DING) return;
    const d = { id: stand.naechste++, ding: w.ding, adj: w.adj || null, praed: w.praed, ort: w.ort, zeit: w.zeit || null, art: w.art || null, vorfeld: w.vorfeld || 0 };
    stand.dinge.push(d);
    if (d.zeit === 'nachts') stand.nacht = true;
    if (d.zeit === 'am Tag') stand.nacht = false;
    const erfuellt = WUENSCHE.filter((x) => !stand.wuensche[x.id] && x.pruefe(d));
    erfuellt.forEach((x) => { stand.wuensche[x.id] = true; stand.frei[x.lohn] = true; });
    ui.meldung = erfuellt.length
      ? { art: 'gut', text: `Wunsch erfüllt: ${erfuellt.map((x) => x.wer).join(', ')}. Neu freigeschaltet: ${erfuellt.map((x) => x.lohnText).join(', ')}.` }
      : { art: '', text: `Gebaut: ${satzText(d)}` };
    ui.wahl = { vorfeld: 0, ding: w.ding };
    eisAenderung(-PREIS_DING);
    zeichnen();
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    app.querySelector('#szene')?.scrollIntoView({ block: 'nearest', behavior: ruhig ? 'auto' : 'smooth' });
  }

  // ----- Iglus -----

  function igluHtml() {
    const i = ui.platz;
    const ig = stand.iglus[i];
    const eis = Sp.get().eis;
    const plaetze = `<div class="chips" role="group" aria-label="Bauplatz" style="margin-bottom:16px">${PLAETZE.map((p, k) =>
      `<button class="chip${k === i ? ' gewaehlt' : ''}" type="button" data-platz="${k}" aria-pressed="${k === i}" data-fokus="platz-${k}">${p.name}${stand.iglus[k] ? '' : ' (frei)'}</button>`).join('')}</div>`;
    if (!ig) {
      return `<h2 class="abschnitt-titel">Bauplatz ${PLAETZE[i].name}</h2>${plaetze}
        <p class="klein" style="margin:0 0 12px">Wie groß soll das Iglu werden?</p>
        <div class="chips">${Object.entries(IGLU_PREIS).map(([g, preis]) =>
          `<button class="chip" type="button" data-neu="${g}" data-fokus="neu-${g}" ${eis < preis ? 'disabled' : ''}>${g === 'groß' ? 'Großes' : g === 'klein' ? 'Kleines' : 'Mittleres'} Iglu<span class="preis">${preis}</span></button>`).join('')}</div>`;
    }
    const knopf = (aktion, text, preis, an = false, aus = false) =>
      `<button class="chip${an ? ' gewaehlt' : ''}" type="button" data-aktion="${aktion}" data-fokus="${aktion}" aria-pressed="${an}" ${aus ? 'disabled' : ''}>${text}${preis ? `<span class="preis">${preis}</span>` : ''}</button>`;
    return `<h2 class="abschnitt-titel">Iglu ${PLAETZE[i].name}</h2>${plaetze}
      <div class="wahl"><div class="wahl-kopf"><span class="wahl-titel">Größe</span><span class="klein">je ${PREIS.groesse} Eisblöcke</span></div><div class="chips">
        ${['klein', 'mittel', 'groß'].map((g) => knopf(`groesse-${g}`, g, '', ig.groesse === g, ig.groesse !== g && eis < PREIS.groesse)).join('')}</div></div>
      <div class="wahl"><div class="wahl-kopf"><span class="wahl-titel">Tür</span><span class="klein">je ${PREIS.farbe} Eisblock</span></div><div class="chips">
        ${['rot', 'blau', 'gelb', 'grün'].map((f) => knopf(`farbe-${f}`, f, '', ig.farbe === f, ig.farbe !== f && eis < PREIS.farbe)).join('')}</div></div>
      <div class="wahl"><div class="wahl-kopf"><span class="wahl-titel">Fenster</span><span class="klein">je ${PREIS.fenster} Eisblöcke</span></div><div class="chips">
        ${[0, 1, 2, 3].map((n) => knopf(`fenster-${n}`, `${n}`, '', ig.fenster === n, n > ig.fenster && eis < (n - ig.fenster) * PREIS.fenster)).join('')}</div></div>
      <div class="wahl"><div class="wahl-kopf"><span class="wahl-titel">Fahne auf dem Dach</span><span class="klein">${PREIS.fahne} Eisblöcke</span></div><div class="chips">
        ${knopf('fahne-keine', 'keine', '', !ig.fahne)}
        ${['rot', 'blau', 'gelb', 'grün'].map((f) => knopf(`fahne-${f}`, f, '', ig.fahne === f, !ig.fahne && eis < PREIS.fahne)).join('')}</div></div>
      <div class="wahl"><div class="wahl-kopf"><span class="wahl-titel">Extras</span></div><div class="chips">
        ${knopf('rutsche', 'Rutsche', PREIS.rutsche, ig.rutsche, !ig.rutsche && eis < PREIS.rutsche)}
        ${knopf('figur', 'Schneefigur', PREIS.figur, ig.figur, !ig.figur && eis < PREIS.figur)}</div></div>
      <button class="knopf leise" type="button" data-aktion="abriss" data-fokus="abriss">${icon('muell')} Iglu abreißen, ${ig.wert} Eisblöcke zurück</button>`;
  }

  function igluAktion(aktion) {
    const ig = stand.iglus[ui.platz];
    const eis = Sp.get().eis;
    const [art, wert] = aktion.split('-');
    let kosten = 0;
    if (art === 'groesse' && ig.groesse !== wert) { kosten = PREIS.groesse; if (eis < kosten) return; ig.groesse = wert; }
    else if (art === 'farbe' && ig.farbe !== wert) { kosten = PREIS.farbe; if (eis < kosten) return; ig.farbe = wert; }
    else if (art === 'fenster') {
      const n = Number(wert);
      kosten = (n - ig.fenster) * PREIS.fenster;
      if (kosten > eis) return;
      ig.fenster = n;
    } else if (art === 'fahne') {
      if (wert === 'keine') { if (ig.fahne) kosten = -PREIS.fahne; ig.fahne = null; }
      else { if (!ig.fahne) { kosten = PREIS.fahne; if (eis < kosten) return; } ig.fahne = wert; }
    } else if (art === 'rutsche' || art === 'figur') {
      kosten = ig[art] ? -PREIS[art] : PREIS[art];
      if (kosten > eis) return;
      ig[art] = !ig[art];
    } else if (art === 'abriss') {
      const zurueck = ig.wert;
      stand.iglus[ui.platz] = null;
      if (!hauptIglu(stand)) stand.dinge = stand.dinge.filter((d) => !IGLU_ORTE.has(d.ort));
      eisAenderung(zurueck);
      return zeichnen();
    }
    ig.wert += kosten;
    eisAenderung(-kosten);
    zeichnen();
  }

  // ----- Wünsche -----

  function wunschHtml() {
    return `<h2 class="abschnitt-titel">Wünsche der Bewohner</h2>
      <p class="klein" style="margin:0 0 12px">Freiwillig. Für jeden erfüllten Wunsch gibt es ein seltenes Teil für deine Baupläne.</p>
      ${WUENSCHE.map((w) => `<div class="wunsch">
        ${w.bild ? figur(w.bild, '') : '<span class="wunsch-platz"></span>'}
        <div><p class="wunsch-text"><b style="font-weight:500">${esc(w.wer)}:</b> ${esc(w.text)}</p><span class="wunsch-lohn">Belohnung: ${esc(w.lohnText)}</span></div>
        ${stand.wuensche[w.id] ? `<span class="erledigt-marke">${icon('haken')} Erfüllt</span>` : '<span class="klein">offen</span>'}
      </div>`).join('')}`;
  }

  // ----- Postkarte -----

  function postkarteHtml() {
    return `<div class="seiten-kopf" style="margin-bottom:16px">
        <p class="unter" style="margin:0">Dein Dorf wird zur Postkarte. Schreibe zwei eigene Sätze dazu. Sie bleiben nur auf diesem Gerät.</p>
        <button class="knopf" type="button" id="karte-drucken">${icon('drucken')} Drucken</button>
      </div>
      <article class="postkarte">
        <div class="postkarte-bild">${szeneHtml(stand, false).replace('class="dorf-szene', 'class="dorf-szene karte').replace('id="szene"', '')}</div>
        <div class="postkarte-text">
          <div class="postkarte-kopf"><span style="font-size:18px">Grüße aus dem Iglu-Dorf</span>${briefmarke()}</div>
          <label class="klein" for="satz-a">Erster Satz</label>
          <textarea class="postkarte-zeile" id="satz-a" rows="2" maxlength="160" placeholder="Nachts leuchtet …"></textarea>
          <label class="klein" for="satz-b">Zweiter Satz</label>
          <textarea class="postkarte-zeile" id="satz-b" rows="2" maxlength="160" placeholder="Vor dem Iglu …"></textarea>
        </div>
      </article>`;
  }

  function postkarteVerbinden() {
    const daten = Sp.postkarteLaden();
    const a = app.querySelector('#satz-a'), b = app.querySelector('#satz-b');
    a.value = daten.a || ''; b.value = daten.b || '';
    const merken = () => Sp.postkarteSpeichern({ a: a.value, b: b.value });
    a.addEventListener('input', merken); b.addEventListener('input', merken);
    app.querySelector('#karte-drucken').addEventListener('click', () => window.print());
  }

  // ----- Ereignisse -----

  const klick = (e) => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.dataset.zeit) { stand.nacht = t.dataset.zeit === 'nacht'; Sp.speichern(); return zeichnen(); }
    if (t.dataset.reiter) { ui.reiter = t.dataset.reiter; ui.meldung = null; return zeichnen(); }
    if (t.dataset.feld) {
      const { feld, wert } = t.dataset;
      const w = ui.wahl;
      if (feld === 'ding') {
        ui.wahl = { vorfeld: 0, ding: wert };
        const d = DINGE[wert];
        if (d.orte?.length === 1) ui.wahl.ort = d.orte[0];
      } else {
        w[feld] = w[feld] === wert && feld !== 'praed' && feld !== 'ort' ? null : wert;
      }
      ui.meldung = null;
      return zeichnen();
    }
    if (t.id === 'bauen') return bauen();
    if (t.id === 'umstellen') { ui.wahl.vorfeld = (ui.wahl.vorfeld || 0) + 1; return zeichnen(); }
    if (t.dataset.schieben) {
      const id = Number(t.dataset.id);
      const i = stand.dinge.findIndex((d) => d.id === id);
      const j = t.dataset.schieben === 'vor' ? i + 1 : i - 1;
      if (i < 0 || j < 0 || j >= stand.dinge.length) return;
      [stand.dinge[i], stand.dinge[j]] = [stand.dinge[j], stand.dinge[i]];
      Sp.speichern();
      const satz = satzText(stand.dinge[j]);
      ui.meldung = { art: '', text: t.dataset.schieben === 'vor' ? `Nach vorn geschoben: ${satz}` : `Nach hinten geschoben: ${satz}` };
      zeichnen();
      // Ist das Ende erreicht, ist der Knopf jetzt gesperrt: dann den anderen Pfeil fokussieren
      const knopf = app.querySelector(`[data-fokus="${t.dataset.schieben}-${id}"]`);
      if (knopf?.disabled) app.querySelector(`[data-fokus="${t.dataset.schieben === 'vor' ? 'zurueck' : 'vor'}-${id}"]`)?.focus();
      return;
    }
    if (t.dataset.abriss) {
      const id = Number(t.dataset.abriss);
      stand.dinge = stand.dinge.filter((d) => d.id !== id);
      ui.meldung = { art: '', text: `Abgerissen. Du bekommst ${PREIS_DING} Eisblöcke zurück.` };
      eisAenderung(PREIS_DING);
      return zeichnen();
    }
    if (t.dataset.platz) { ui.platz = Number(t.dataset.platz); return zeichnen(); }
    if (t.dataset.neu) {
      const g = t.dataset.neu;
      if (Sp.get().eis < IGLU_PREIS[g]) return;
      stand.iglus[ui.platz] = { groesse: g, farbe: 'rot', fenster: 1, fahne: null, rutsche: false, figur: false, wert: IGLU_PREIS[g] };
      eisAenderung(-IGLU_PREIS[g]);
      return zeichnen();
    }
    if (t.dataset.aktion) return igluAktion(t.dataset.aktion);
  };
  app.addEventListener('click', klick);

  zeichnen();
  return () => app.removeEventListener('click', klick);
}

function briefmarke() {
  return `<svg class="briefmarke" viewBox="0 0 56 68" aria-hidden="true">
    <rect x="1" y="1" width="54" height="66" fill="#ffffff" stroke="#c4b28c" stroke-dasharray="3 2"/>
    <rect x="6" y="6" width="44" height="56" fill="#cfe3f1"/>
    <path d="M6 44 C20 40 36 46 50 42 V62 H6Z" fill="#f5f9fc"/>
    <ellipse cx="28" cy="38" rx="9" ry="14" fill="#26313b"/><ellipse cx="29.5" cy="40" rx="5.5" ry="10" fill="#f5f9fc"/>
    <path d="M31 27 l5 1.5 l-5 1.5Z" fill="#e2913c"/><path d="M22 30 h12" stroke="#a3221a" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}
