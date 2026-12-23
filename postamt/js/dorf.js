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
  { id: 'w1', wer: 'Opa Kalle', bild: null, text: 'Baue etwas mit einer lokalen und einer modalen Bestimmung.', lohn: 'polarlicht', lohnText: 'Polarlicht',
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

// Ein Iglu im Stil der gemalten Bilder: Eisblöcke in Reihen, Schneekappe, Eingangstunnel, Holzfenster.
// Licht kommt von rechts oben, darum liegt der Schatten links.
const EIS = { hell: '#f6f9fc', mitte: '#dce8f1', schatten: '#b4c9da', fuge: '#a3bbcd', kante: '#9db5c8' };
const HOLZ = '#8a5a2e';

function iglu(i, ig, nacht, koerper, licht) {
  const p = PLAETZE[i];
  const sc = p.s * IGLU_SKALA[ig.groesse];
  const { x, y } = p;
  const W = 110 * sc, H = 100 * sc;
  const r = (n) => Math.round(n * 10) / 10;
  const kuppel = `M${r(x - W)} ${y} A${r(W)} ${r(H)} 0 0 1 ${r(x + W)} ${y}Z`;
  const halb = (k) => W * Math.sqrt(Math.max(0, 1 - k * k));
  const bogen = (k) => 7 * sc * (1 - k);

  koerper.push(`<defs>
    <linearGradient id="igv${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${EIS.hell}"/><stop offset="1" stop-color="${EIS.mitte}"/></linearGradient>
    <clipPath id="igc${i}"><path d="${kuppel}"/></clipPath>
  </defs>`);

  // Schatten am Boden, nach links versetzt
  koerper.push(`<ellipse cx="${r(x - 0.12 * W)}" cy="${y + 4}" rx="${r(W + 26 * sc)}" ry="${r(13 * sc)}" fill="#8fa8bd" opacity="0.3"/>`);

  // Kuppel mit Schattenrand links
  koerper.push(`<path d="${kuppel}" fill="url(#igv${i})"/>`);
  koerper.push(`<path clip-path="url(#igc${i})" fill-rule="evenodd" fill="${EIS.schatten}" opacity="0.5"
    d="${kuppel} M${r(x - W + 0.16 * W)} ${y + 2} A${r(W)} ${r(H * 1.02)} 0 0 1 ${r(x + W + 0.16 * W)} ${y + 2}Z"/>`);

  // Fugen: Reihen werden nach oben schmaler, Stoßfugen versetzt
  const reihen = [0, 0.2, 0.39, 0.56, 0.71];
  const anzahl = [8, 7, 6, 5];
  const fugen = [], glanz = [];
  reihen.slice(1).forEach((k) => {
    const hw = halb(k), yk = y - H * k;
    fugen.push(`M${r(x - hw)} ${r(yk)} Q${r(x)} ${r(yk + 2 * bogen(k))} ${r(x + hw)} ${r(yk)}`);
    glanz.push(`M${r(x - hw * 0.9)} ${r(yk + 2.5 * sc)} Q${r(x)} ${r(yk + 2 * bogen(k) + 2.5 * sc)} ${r(x + hw * 0.9)} ${r(yk + 2.5 * sc)}`);
  });
  anzahl.forEach((n, z) => {
    const ka = reihen[z], kb = reihen[z + 1];
    const hwa = halb(ka), hwb = halb(kb), hwm = halb((ka + kb) / 2);
    const versatz = z % 2 ? 0.5 : 0;
    for (let j = 1; j < n + (versatz ? 1 : 0); j++) {
      const c = Math.cos((Math.PI * (j - versatz)) / n);
      if (Math.abs(c) > 0.95) continue;
      const xm = x - hwm * c;
      const ya = y - H * ka + (ka ? bogen(ka) * 2 * (1 - ((xm - x) / hwa) ** 2) : 0);
      const yb = y - H * kb + bogen(kb) * 2 * (1 - ((xm - x) / hwb) ** 2);
      fugen.push(`M${r(xm)} ${r(ya)} L${r(xm)} ${r(yb)}`);
    }
  });
  koerper.push(`<g clip-path="url(#igc${i})" fill="none" stroke-linecap="round">
    <path d="${glanz.join(' ')}" stroke="#ffffff" stroke-width="${r(1.8 * sc)}" opacity="0.7"/>
    <path d="${fugen.join(' ')}" stroke="${EIS.fuge}" stroke-width="${r(1.6 * sc)}"/>
  </g>`);
  koerper.push(`<path d="${kuppel}" fill="none" stroke="${EIS.kante}" stroke-width="1.5"/>`);

  // Schneekappe mit welliger Unterkante
  const kc = 0.72, hwc = halb(kc) + 3 * sc, yc = y - H * kc;
  const wellen = 6;
  let kappe = `M${r(x - hwc)} ${r(yc)} A${r(W + 3 * sc)} ${r(H + 4 * sc)} 0 0 1 ${r(x + hwc)} ${r(yc)}`;
  for (let j = wellen - 1; j >= 0; j--) {
    const xa = x - hwc + (2 * hwc * j) / wellen;
    const tief = (j % 2 ? 5 : 9) * sc;
    kappe += ` Q${r(xa + hwc / wellen)} ${r(yc + tief + bogen(kc) * 1.5)} ${r(xa)} ${r(yc + (j ? bogen(kc) * 1.2 : 0))}`;
  }
  koerper.push(`<path d="${kappe}Z" fill="#ffffff" stroke="#c3d4e2" stroke-width="1.5" stroke-linejoin="round"/>`);

  // Eisrutsche
  if (ig.rutsche) {
    const bahn = `M${r(x + W * 0.42)} ${r(y - H * 0.9)} C${r(x + W * 1.2)} ${r(y - H * 0.78)} ${r(x + W * 0.9)} ${r(y - 6 * sc)} ${r(x + W + 84 * sc)} ${y + 6}`;
    koerper.push(`<path d="${bahn}" stroke="${EIS.kante}" stroke-width="${r(17 * sc)}" fill="none" stroke-linecap="round"/>`);
    koerper.push(`<path d="${bahn}" stroke="#d3ebf8" stroke-width="${r(11 * sc)}" fill="none" stroke-linecap="round"/>`);
    koerper.push(`<path d="${bahn}" stroke="#ffffff" stroke-width="${r(2 * sc)}" fill="none" stroke-linecap="round" opacity="0.8" transform="translate(${r(-2 * sc)} ${r(-2 * sc)})"/>`);
  }

  // Fenster mit Holzrahmen
  [[-0.56, 0.34], [0.56, 0.34], [0, 0.56]].slice(0, ig.fenster).forEach(([fx, fy]) => {
    const cx = r(x + W * fx), cy = r(y - H * fy), fr = 12 * sc;
    const teile = [];
    if (nacht) licht.push(`<circle cx="${cx}" cy="${cy}" r="${r(34 * sc)}" fill="url(#schein)" opacity="0.55"/>`);
    teile.push(`<circle cx="${cx}" cy="${cy}" r="${r(fr)}" fill="${nacht ? '#f6c766' : '#b9d0e2'}" stroke="${HOLZ}" stroke-width="${r(3.2 * sc)}"/>`);
    if (!nacht) teile.push(`<path d="M${r(cx - fr * 0.55)} ${r(cy - fr * 0.1)} a${r(fr * 0.6)} ${r(fr * 0.6)} 0 0 1 ${r(fr * 0.5)} ${r(-fr * 0.45)}" stroke="#ffffff" stroke-width="${r(1.6 * sc)}" fill="none" opacity="0.8"/>`);
    teile.push(`<path d="M${r(cx - fr)} ${cy} H${r(cx + fr)} M${cx} ${r(cy - fr)} V${r(cy + fr)}" stroke="${HOLZ}" stroke-width="${r(1.6 * sc)}"/>`);
    (nacht ? licht : koerper).push(teile.join(''));
  });

  // Eingangstunnel, ragt nach vorn und steht darum etwas tiefer
  const yt = y + 6 * sc, tw = 42 * sc, th = 50 * sc, iw = 21 * sc, ih = 34 * sc;
  const tunnel = `M${r(x - tw)} ${r(yt)} V${r(yt - th + tw)} A${r(tw)} ${r(tw)} 0 0 1 ${r(x + tw)} ${r(yt - th + tw)} V${r(yt)}Z`;
  const tuer = `M${r(x - iw)} ${r(yt)} V${r(yt - ih + iw)} A${r(iw)} ${r(iw)} 0 0 1 ${r(x + iw)} ${r(yt - ih + iw)} V${r(yt)}Z`;
  koerper.push(`<path d="${tunnel}" fill="url(#igv${i})" stroke="${EIS.kante}" stroke-width="1.5"/>`);
  const ringFugen = [-0.8, -0.45, 0, 0.45, 0.8].map((t) => {
    const w = (Math.PI / 2) * t;
    const mx = x, my = yt - th + tw;
    return `M${r(mx + Math.sin(w) * (iw + 1))} ${r(my - Math.cos(w) * (iw + 1) + (ih - iw - (th - tw)))} L${r(mx + Math.sin(w) * tw)} ${r(my - Math.cos(w) * tw)}`;
  });
  koerper.push(`<path d="${ringFugen.join(' ')} M${r(x - tw)} ${r(yt - 16 * sc)} H${r(x - iw)} M${r(x + iw)} ${r(yt - 16 * sc)} H${r(x + tw)}" stroke="${EIS.fuge}" stroke-width="${r(1.5 * sc)}" fill="none"/>`);
  koerper.push(`<path d="M${r(x - tw + 3 * sc)} ${r(yt - th + tw)} A${r(tw - 3 * sc)} ${r(tw - 3 * sc)} 0 0 1 ${r(x + tw - 3 * sc)} ${r(yt - th + tw)}" stroke="#ffffff" stroke-width="${r(2 * sc)}" fill="none" opacity="0.8"/>`);
  // Tür in der Farbe des Iglus, mit Brettern und Knauf
  const tf = FARBEN[ig.farbe];
  koerper.push(`<path d="${tuer}" fill="${tf}"/>`);
  koerper.push(`<path d="M${r(x - iw * 0.33)} ${r(yt)} V${r(yt - ih + 3 * sc)} M${r(x + iw * 0.33)} ${r(yt)} V${r(yt - ih + 3 * sc)}" stroke="#000000" stroke-opacity="0.18" stroke-width="${r(1.4 * sc)}"/>`);
  koerper.push(`<path d="${tuer}" fill="none" stroke="#000000" stroke-opacity="0.22" stroke-width="${r(2 * sc)}"/>`);
  koerper.push(`<circle cx="${r(x + iw * 0.6)}" cy="${r(yt - ih * 0.42)}" r="${r(2.4 * sc)}" fill="#e2ae3c" stroke="#8a6420" stroke-width="0.8"/>`);
  if (nacht) {
    licht.push(`<ellipse cx="${r(x)}" cy="${r(yt + 6 * sc)}" rx="${r(56 * sc)}" ry="${r(12 * sc)}" fill="url(#schein)" opacity="0.6"/>`);
    licht.push(`<path d="${tuer}" fill="none" stroke="#f6c766" stroke-width="${r(1.6 * sc)}" opacity="0.85"/>`);
  }

  // Schneewehe am Fuß
  let wehe = `M${r(x - W - 16 * sc)} ${y + 3}`;
  const stuecke = 9;
  for (let j = 0; j < stuecke; j++) {
    const xa = x - W - 16 * sc + ((2 * W + 32 * sc) * (j + 1)) / stuecke;
    const xm = xa - (W + 16 * sc) / stuecke;
    const vorTuer = Math.abs(xm - x) < tw;
    wehe += ` Q${r(xm)} ${r(y - (vorTuer ? 0 : (j % 2 ? 7 : 11) * sc))} ${r(xa)} ${y + 3}`;
  }
  koerper.push(`<path d="${wehe} V${y + 10}H${r(x - W - 16 * sc)}Z" fill="#f8fbfd" stroke="#c9d8e4" stroke-width="1.2"/>`);

  // Fahne auf der Kappe
  if (ig.fahne) {
    const top = y - H - 3 * sc, mast = 58 * sc;
    koerper.push(`<path d="M${x} ${r(top + 6 * sc)} V${r(top - mast)}" stroke="#5b4630" stroke-width="${r(3 * sc)}" stroke-linecap="round"/>`);
    koerper.push(`<circle cx="${x}" cy="${r(top - mast - 2 * sc)}" r="${r(3 * sc)}" fill="#e2ae3c"/>`);
    koerper.push(`<path d="M${x + 1} ${r(top - mast + 2 * sc)} q${r(12 * sc)} ${r(-6 * sc)} ${r(22 * sc)} 0 t${r(18 * sc)} ${r(1 * sc)} v${r(22 * sc)} q${r(-9 * sc)} ${r(-6 * sc)} ${r(-18 * sc)} ${r(-1 * sc)} t${r(-22 * sc)} 0Z" fill="${FARBEN[ig.fahne]}"/>`);
  }
  if (ig.figur) schneePinguin(x - W - 34 * sc, y, sc, koerper);
}

function schneePinguin(x, y, sc, koerper) {
  koerper.push(`<ellipse cx="${x}" cy="${y - 26 * sc}" rx="${20 * sc}" ry="${28 * sc}" fill="#f5f9fc" stroke="#a9bccb" stroke-width="2"/>`);
  koerper.push(`<circle cx="${x}" cy="${y - 62 * sc}" r="${13 * sc}" fill="#f5f9fc" stroke="#a9bccb" stroke-width="2"/>`);
  koerper.push(`<path d="M${x + 10 * sc} ${y - 62 * sc} l${10 * sc} ${3 * sc} l${-10 * sc} ${3 * sc}Z" fill="#e2913c"/>`);
  koerper.push(`<circle cx="${x + 4 * sc}" cy="${y - 65 * sc}" r="${2 * sc}" fill="#26313b"/>`);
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

  switch (d.ding) {
    case 'laterne': {
      const f = farbeNr(farbe(d, '#3a4652'), 0);
      const top = y - 78 * sc;
      if (d.praed === 'hängt') {
        k1.push(`<path d="M${x - 24 * sc} ${y} V${top - 14 * sc} H${x}" stroke="${f}" stroke-width="${4 * sc}" fill="none"/>`);
        k1.push(`<path d="M${x} ${top - 14 * sc} v${10 * sc}" stroke="${f}" stroke-width="2"/>`);
      } else {
        k1.push(`<path d="M${x} ${y} V${top + 14 * sc}" stroke="${f}" stroke-width="${4 * sc}"/>`);
      }
      const glas = `<rect x="${x - 9 * sc}" y="${top - 4 * sc}" width="${18 * sc}" height="${20 * sc}" rx="3" fill="${an ? '#f6c453' : '#dbe3ea'}" stroke="${f}" stroke-width="2.5"/>`;
      if (an) { l1.push(`<circle cx="${x}" cy="${top + 6 * sc}" r="${(40 + 60 * staerke) * sc}" fill="url(#schein)" opacity="${0.35 + 0.45 * staerke}"/>`); l1.push(glas); } else k1.push(glas);
      k1.push(`<path d="M${x - 11 * sc} ${top - 4 * sc} l${11 * sc} ${-9 * sc} l${11 * sc} ${9 * sc}Z" fill="${f}"/>`);
      break;
    }
    case 'fahne': {
      const f = farbe(d, '#c8372d');
      k1.push(`<path d="M${x} ${y} v${-90 * sc}" stroke="#3a4652" stroke-width="${3.5 * sc}"/>`);
      const t = y - 90 * sc;
      let pfad;
      if (d.art === 'schlaff' || d.praed === 'steht') pfad = `M${x + 1} ${t} h${10 * sc} q${4 * sc} ${20 * sc} ${-2 * sc} ${40 * sc} h${-8 * sc}Z`;
      else { const a = (d.art === 'kräftig' ? 9 : 5) * sc; pfad = `M${x + 1} ${t} q${14 * sc} ${-a} ${28 * sc} 0 t${28 * sc} 0 v${28 * sc} q${-14 * sc} ${a} ${-28 * sc} 0 t${-28 * sc} 0Z`; }
      if (f === 'bunt') {
        k1.push(`<clipPath id="fa${d.id}"><path d="${pfad}"/></clipPath>`);
        BUNT.forEach((c, i) => k1.push(`<rect x="${x}" y="${t - 12 * sc + i * 12 * sc}" width="${60 * sc}" height="${12 * sc}" fill="${c}" clip-path="url(#fa${d.id})"/>`));
      } else k1.push(`<path d="${pfad}" fill="${f}"/>`);
      break;
    }
    case 'schneemann': {
      const f = farbeNr(farbe(d, '#3d7fc1'), 1);
      k1.push(`<circle cx="${x}" cy="${y - 24 * sc}" r="${26 * sc}" fill="#f5f9fc" stroke="#a9bccb" stroke-width="2"/>`);
      k1.push(`<circle cx="${x}" cy="${y - 66 * sc}" r="${19 * sc}" fill="#f5f9fc" stroke="#a9bccb" stroke-width="2"/>`);
      k1.push(`<circle cx="${x}" cy="${y - 98 * sc}" r="${14 * sc}" fill="#f5f9fc" stroke="#a9bccb" stroke-width="2"/>`);
      k1.push(`<path d="M${x - 15 * sc} ${y - 84 * sc} h${30 * sc}" stroke="${f}" stroke-width="${6 * sc}" stroke-linecap="round"/>`);
      const hut = d.art === 'stolz' ? 30 : 16;
      k1.push(`<rect x="${x - 10 * sc}" y="${y - (110 + hut) * sc}" width="${20 * sc}" height="${hut * sc}" fill="#26313b"/><rect x="${x - 16 * sc}" y="${y - 112 * sc}" width="${32 * sc}" height="${4 * sc}" fill="#26313b"/>`);
      k1.push(`<path d="M${x + 4 * sc} ${y - 98 * sc} l${12 * sc} ${3 * sc} l${-12 * sc} ${3 * sc}Z" fill="#e2913c"/>`);
      break;
    }
    case 'pinguin': {
      const f = farbeNr(farbe(d, '#c8372d'), 2);
      const liegt = d.praed === 'schläft';
      const dreh = liegt ? ` transform="rotate(-78 ${x} ${y - 10 * sc})"` : d.praed === 'tanzt' ? ` transform="rotate(-8 ${x} ${y})"` : '';
      const hoch = d.art === 'fröhlich' || d.praed === 'tanzt';
      const g = [];
      g.push(`<ellipse cx="${x}" cy="${y - 28 * sc}" rx="${18 * sc}" ry="${28 * sc}" fill="#26313b"/>`);
      g.push(`<ellipse cx="${x + 3 * sc}" cy="${y - 24 * sc}" rx="${11 * sc}" ry="${20 * sc}" fill="#f5f9fc"/>`);
      g.push(`<path d="M${x - 16 * sc} ${y - 36 * sc} l${-10 * sc} ${hoch ? -18 * sc : 16 * sc}" stroke="#26313b" stroke-width="${6 * sc}" stroke-linecap="round"/>`);
      g.push(`<path d="M${x + 16 * sc} ${y - 36 * sc} l${10 * sc} ${hoch ? -18 * sc : 16 * sc}" stroke="#26313b" stroke-width="${6 * sc}" stroke-linecap="round"/>`);
      g.push(`<path d="M${x - 12 * sc} ${y - 46 * sc} h${24 * sc}" stroke="${f}" stroke-width="${5 * sc}" stroke-linecap="round"/>`);
      g.push(`<path d="M${x + 6 * sc} ${y - 54 * sc} l${9 * sc} ${2 * sc} l${-9 * sc} ${3 * sc}Z" fill="#e2913c"/>`);
      if (d.art === 'müde' || liegt) g.push(`<path d="M${x - 2 * sc} ${y - 58 * sc} h${6 * sc}" stroke="#f5f9fc" stroke-width="1.5"/>`);
      else g.push(`<circle cx="${x + 1 * sc}" cy="${y - 58 * sc}" r="${2 * sc}" fill="#f5f9fc"/>`);
      g.push(`<ellipse cx="${x - 6 * sc}" cy="${y}" rx="${7 * sc}" ry="${3 * sc}" fill="#e2913c"/><ellipse cx="${x + 8 * sc}" cy="${y}" rx="${7 * sc}" ry="${3 * sc}" fill="#e2913c"/>`);
      k1.push(`<g${dreh}>${g.join('')}</g>`);
      break;
    }
    case 'schlitten': {
      const f = farbeNr(farbe(d, '#b8743a'), 3);
      k1.push(`<path d="M${x - 40 * sc} ${y} h${74 * sc} q${12 * sc} 0 ${12 * sc} ${-10 * sc}" stroke="#3a4652" stroke-width="${3 * sc}" fill="none"/>`);
      k1.push(`<path d="M${x - 30 * sc} ${y} v${-12 * sc} M${x + 24 * sc} ${y} v${-12 * sc}" stroke="#3a4652" stroke-width="${3 * sc}"/>`);
      k1.push(`<rect x="${x - 38 * sc}" y="${y - 22 * sc}" width="${72 * sc}" height="${10 * sc}" rx="3" fill="${f}"/>`);
      break;
    }
    case 'polarlicht': {
      const f = farbe(d, '#5fd3a5');
      const farben = f === 'bunt' ? ['#5fd3a5', '#6fb4f0', '#e2706a'] : [f, f, f];
      const deck = (nacht ? 0.55 : 0.05) * (0.5 + staerke * 0.6);
      const welle = d.praed === 'tanzt' ? 46 : 24;
      farben.forEach((c, i) => {
        const yy = 70 + i * 34;
        l1.push(`<path d="M80 ${yy} C300 ${yy - welle} 420 ${yy + welle} 640 ${yy} S980 ${yy - welle} 1120 ${yy + 10}" stroke="${c}" stroke-width="${22 * sc - i * 4}" fill="none" stroke-linecap="round" opacity="${deck}" filter="url(#weich)"/>`);
      });
      break;
    }
    case 'eisbahn': {
      const f = farbe(d, '#bfe0f3');
      const c = f === 'bunt' ? '#bfe0f3' : f;
      k1.push(`<ellipse cx="${x}" cy="${y}" rx="${92 * sc}" ry="${22 * sc}" fill="#d7ecf8" stroke="${c}" stroke-width="4"/>`);
      k1.push(`<path d="M${x - 50 * sc} ${y - 4 * sc} q${40 * sc} ${-10 * sc} ${80 * sc} 2" stroke="#ffffff" stroke-width="2" fill="none"/>`);
      if (an) [[-40, -6], [10, 4], [52, -4]].forEach(([dx, dy], i) => {
        const r = (5 + 4 * staerke) * sc;
        l1.push(`<path d="M${x + dx * sc - r} ${y + dy * sc} h${2 * r} M${x + dx * sc} ${y + dy * sc - r} v${2 * r}" stroke="${farbeNr(f === 'bunt' ? 'bunt' : '#ffffff', i)}" stroke-width="2" stroke-linecap="round"/>`);
      });
      break;
    }
    case 'lichterkette': {
      const f = farbe(d, 'bunt');
      let punkte;
      if (basis.dach) {
        const h = hauptIglu(stand);
        punkte = Array.from({ length: 9 }, (_, i) => {
          const w = Math.PI * (0.12 + 0.76 * (i / 8));
          return [h.x - Math.cos(w) * h.breite * 0.98, h.y - Math.sin(w) * h.hoehe * 0.98];
        });
      } else {
        punkte = Array.from({ length: 7 }, (_, i) => [x - 60 * sc + i * 20 * sc, y - 70 * sc + Math.sin((i / 6) * Math.PI) * 18 * sc]);
        k1.push(`<path d="M${x - 64 * sc} ${y} V${y - 72 * sc} M${x + 64 * sc} ${y} V${y - 72 * sc}" stroke="#3a4652" stroke-width="3"/>`);
      }
      k1.push(`<polyline points="${punkte.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#3a4652" stroke-width="1.5"/>`);
      punkte.forEach(([px, py], i) => {
        const c = farbeNr(f, i);
        if (an) { l1.push(`<circle cx="${px}" cy="${py}" r="${(7 + 8 * staerke) * sc}" fill="${c}" opacity="0.22"/>`); l1.push(`<circle cx="${px}" cy="${py + 3}" r="${4.5 * sc}" fill="${c}"/>`); }
        else k1.push(`<circle cx="${px}" cy="${py + 3}" r="${4.5 * sc}" fill="#c9d3dc" stroke="${c}" stroke-width="1.5"/>`);
      });
      break;
    }
    default: break;
  }
  koerper.push(`<g${kipp}>${k1.join('')}</g>`);
  if (l1.length) licht.push(`<g${kipp}>${l1.join('')}</g>`);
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
  hinten.push(`<path d="M0 395 C40 330 120 315 190 330 C250 342 300 372 330 400Z" fill="#f4f8fb"/>`);
  hinten.push(`<path d="M150 326 C210 334 270 360 330 400 H230 C220 372 196 346 150 326Z" fill="#c4d6e4" opacity="0.55"/>`);
  hinten.push(`<path d="M24 352 C70 326 130 318 176 326" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  hinten.push(`<path d="M0 395 C40 330 120 315 190 330 C250 342 300 372 330 400" stroke="#c3d4e2" stroke-width="1.5" fill="none"/>`);
  vorn.push(`<ellipse cx="1040" cy="564" rx="90" ry="25" fill="#f8fbfd" stroke="#c9d8e4" stroke-width="1.5"/>`);
  vorn.push(`<ellipse cx="1040" cy="562" rx="72" ry="17" fill="#2b587d"/>`);
  vorn.push(`<path d="M972 560 A72 17 0 0 1 1108 560" stroke="#1d4262" stroke-width="5" fill="none"/>`);
  vorn.push(`<path d="M1004 566 q20 -4 40 0 M1056 570 q14 -3 26 0" stroke="#7fa7c6" stroke-width="2" fill="none" stroke-linecap="round"/>`);

  stand.dinge.filter((d) => d.ding === 'polarlicht').forEach((d) => zeichneDing(d, stand, nacht, himmel, himmel));
  stand.dinge.filter((d) => d.ding !== 'polarlicht' && ortPunkt(d.ort, stand)?.hinten).forEach((d) => zeichneDing(d, stand, nacht, hinten, licht));
  const iglus = [];
  [1, 2, 0].forEach((i) => { if (stand.iglus[i]) iglu(i, stand.iglus[i], nacht, iglus, licht); });
  stand.dinge.filter((d) => d.ding !== 'polarlicht' && d.ort && !ortPunkt(d.ort, stand)?.hinten).forEach((d) => zeichneDing(d, stand, nacht, vorn, licht));

  return `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dein Iglu-Dorf ${nacht ? 'bei Nacht' : 'am Tag'}">
    <defs>
      <radialGradient id="schein"><stop offset="0" stop-color="#f6c453" stop-opacity="0.9"/><stop offset="0.45" stop-color="#f6c453" stop-opacity="0.35"/><stop offset="1" stop-color="#f6c453" stop-opacity="0"/></radialGradient>
      <filter id="weich" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    ${ersatz}${himmel.join('')}${hinten.join('')}${iglus.join('')}${vorn.join('')}
    ${nacht ? '<rect width="1200" height="600" fill="#0a1b36" opacity="0.32"/>' : ''}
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
      <div class="frieda-zeile" style="margin-top:0">${figur('frieda-eisblock', '')}<p class="sprechblase"><span class="nur-vorlesen">Frieda Flosse sagt: </span>Kleines Geheimnis: Pinguine bauen eigentlich gar keine Iglus. Die Idee haben wir uns am Nordpol abgeschaut.</p></div>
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
        ${stand.dinge.length ? `<ul class="liste">${stand.dinge.map((d) => `
          <li><span class="wachsen">${esc(satzText(d))}</span>
            <button class="knopf leise" type="button" data-abriss="${d.id}" data-fokus="abriss-${d.id}" aria-label="Abreißen: ${esc(satzText(d))}">${icon('muell')}</button></li>`).join('')}</ul>`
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
