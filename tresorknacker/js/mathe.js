// Reine Rechenlogik ohne Oberfläche. Alle Lösungen und Rückmeldungen werden hier berechnet,
// nie aus einer Liste gelesen. tools/test.mjs prüft diese Datei gegen die Tabellen im Konzept.

export const quersumme = (n) => String(n).split('').reduce((s, d) => s + Number(d), 0);
export const ziffern = (n) => String(n).split('').map(Number);
export const endziffer = (n) => n % 10;
export const teilbar = (n, t) => n % t === 0;

// 1 ist nie eine Primzahl, 2 immer
export function istPrim(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

export function primfaktoren(n) {
  const f = [];
  let r = n;
  for (let p = 2; p * p <= r; p++) while (r % p === 0) { f.push(p); r /= p; }
  if (r > 1) f.push(r);
  return f;
}

export function kleinsterTeiler(n) {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
}

export const mal = (liste) => liste.join(' · ');
export const summeText = (n) => ziffern(n).join(' + ');

function liste(werte, und = 'und') {
  if (werte.length <= 1) return werte.join('');
  return `${werte.slice(0, -1).join(', ')} ${und} ${werte[werte.length - 1]}`;
}

const zufall = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mischen = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// ---------------------------------------------------------------------------
// Stockwerk 1: Schließfächer, Endziffern 2, 5 und 10

export const LAMPEN = [2, 5, 10];
export const lampenFuer = (n) => LAMPEN.filter((t) => teilbar(n, t));

const ENDREGEL = {
  2: 'Durch 2 teilbar ist nur, was auf 0, 2, 4, 6 oder 8 endet.',
  5: 'Durch 5 teilbar ist nur, was auf 0 oder 5 endet.',
  10: 'Durch 10 teilbar ist nur, was auf 0 endet.',
};
export const ENDZIFFERN = { 2: [0, 2, 4, 6, 8], 5: [0, 5], 10: [0] };

// gewaehlt: Liste der eingeschalteten Lampen, keine: „Keine passt“ gedrückt
// Ergebnis: { richtig, leer, text, falscheLampe }
export function pruefeFach(n, gewaehlt, keine) {
  const soll = lampenFuer(n);
  const g = LAMPEN.filter((t) => gewaehlt.includes(t));
  const e = endziffer(n);
  if (!keine && g.length === 0) return { leer: true, text: 'Schalte die passenden Lampen ein oder drücke „Keine passt“.' };
  if (keine) {
    if (soll.length === 0) return { richtig: true };
    return { richtig: false, text: `Hier passt mindestens eine Lampe. ${n} endet auf ${e}. Welche Lampen gehören zu dieser Endziffer?`, falscheLampe: 'keine' };
  }
  const zuViel = g.find((t) => !soll.includes(t));
  if (zuViel) return { richtig: false, text: `${n} endet auf ${e}. ${ENDREGEL[zuViel]}`, falscheLampe: String(zuViel) };
  const fehlt = soll.filter((t) => !g.includes(t));
  if (fehlt.length) {
    const schon = g.length === 1 ? `${g[0]} passt schon.` : `${liste(g)} passen schon.`;
    return { richtig: false, text: `${schon} Prüfe noch die ${fehlt[0]}: Welche Endziffern gehören zu ihr?`, falscheLampe: `fehlt-${fehlt[0]}` };
  }
  return { richtig: true };
}

// Eine Zahl mit demselben Lampenbild, aber anderer Endziffer, wenn möglich
export function aehnlichesFach(n) {
  const soll = lampenFuer(n).join(',');
  for (let i = 0; i < 200; i++) {
    const k = zufall(101, 989);
    if (k !== n && lampenFuer(k).join(',') === soll && (endziffer(k) !== endziffer(n) || i > 100)) return k;
  }
  return n + 20;
}

export function beispielFach(k) {
  const e = endziffer(k);
  const passt = LAMPEN.filter((t) => ENDZIFFERN[t].includes(e));
  const nicht = LAMPEN.filter((t) => !passt.includes(t));
  const zeilen = [`${k} endet auf ${e}.`];
  if (passt.length === 3) zeilen.push(`Die ${e} gehört zur 2, zur 5 und zur 10. Also leuchten alle drei Lampen.`);
  else if (passt.length === 0) zeilen.push(`Die ${e} gehört weder zur 2 noch zur 5 noch zur 10. Also passt keine Lampe.`);
  else zeilen.push(`Die ${e} gehört zur ${liste(passt, 'und zur')}, aber nicht zur ${liste(nicht, 'und nicht zur')}. Also leuchtet nur ${passt.length === 1 ? `die Lampe ${passt[0]}` : `die Lampen ${liste(passt)}`}.`);
  return zeilen;
}

export function zufallsFaecher(anzahl = 8) {
  // Je zwei Fächer pro Lampenbild, damit „Keine passt“ und alle drei Lampen vorkommen
  const bilder = ['2,5,10', '5', '2', ''];
  const out = [];
  for (let i = 0; out.length < anzahl && i < 2000; i++) {
    const ziel = bilder[out.length % 4];
    const k = zufall(i % 3 === 0 ? 1001 : 101, i % 3 === 0 ? 1999 : 989);
    if (lampenFuer(k).join(',') === ziel && !out.includes(k)) out.push(k);
  }
  return mischen(out);
}

// ---------------------------------------------------------------------------
// Stockwerk 2: Zahlenrad, Quersummen

export const zahlAus = (muster, d) => Number(muster.replace('_', String(d)));
export const ziffernAus = (muster, d) => muster.replace('_', String(d)).split('').map(Number);
export const ziffernErlaubt = (muster, d) => !(muster[0] === '_' && d === 0);

function bedingungErfuellt(n, b) {
  const ok = teilbar(n, b.t);
  return b.nicht ? !ok : ok;
}

export function bedingungText(bed) {
  const ja = bed.filter((b) => !b.nicht).map((b) => b.t);
  const nein = bed.filter((b) => b.nicht).map((b) => b.t);
  let s = `teilbar durch ${ja.join(' und durch ')}`;
  if (nein.length) s += `, aber nicht durch ${nein.join(' und nicht durch ')}`;
  return s;
}

export function loesungRad(schloss) {
  const out = [];
  for (let d = 0; d <= 9; d++) {
    if (!ziffernErlaubt(schloss.muster, d)) continue;
    const n = zahlAus(schloss.muster, d);
    if (schloss.bed.every((b) => bedingungErfuellt(n, b))) out.push(d);
  }
  return out;
}

// Warum passt die Ziffer d nicht?
export function grundRad(schloss, d) {
  const roh = schloss.muster.replace('_', String(d));
  if (!ziffernErlaubt(schloss.muster, d)) return `${roh} hat vorne eine 0. Dann wäre es keine dreistellige Zahl mehr.`;
  const n = Number(roh);
  const b = schloss.bed.find((x) => !bedingungErfuellt(n, x));
  if (!b) return '';
  const q = quersumme(n);
  if (b.nicht) return `${n} hat die Quersumme ${summeText(n)} = ${q}. ${q} ist durch ${b.t} teilbar, also auch ${n}. Gesucht sind aber Zahlen, die nicht durch ${b.t} teilbar sind.`;
  if (b.t === 3 || b.t === 9) return `${n} hat die Quersumme ${summeText(n)} = ${q}. ${q} ist nicht durch ${b.t} teilbar.`;
  return `${n} endet auf ${endziffer(n)}. ${ENDREGEL[b.t]}`;
}

export function pruefeRad(schloss, markiert) {
  const soll = loesungRad(schloss);
  const m = [...markiert].sort((a, b) => a - b);
  if (!m.length) return { leer: true, text: 'Markiere alle Ziffern, die das Schloss öffnen. Dann zieh den Hebel.' };
  const falsch = m.filter((d) => !soll.includes(d));
  if (falsch.length) return { richtig: false, text: grundRad(schloss, falsch[0]), falscheZiffer: falsch[0] };
  const fehlt = soll.filter((d) => !m.includes(d));
  if (fehlt.length) {
    const nurDrei = schloss.bed.length === 1 && schloss.bed[0].t === 3;
    const nurNeun = schloss.bed.length === 1 && schloss.bed[0].t === 9;
    let frage = 'Prüfe jede Ziffer von 0 bis 9.';
    if (nurDrei) frage = 'In welchen Schritten wächst die Quersumme?';
    if (nurNeun) frage = 'Welche Quersummen sind noch durch 9 teilbar?';
    const anfang = m.length === 1 ? 'Diese Ziffer stimmt.' : m.length === 2 ? 'Beide stimmen.' : 'Alle markierten stimmen.';
    return { richtig: false, text: `${anfang} Es gibt noch weitere. ${frage}`, fehltNoch: true };
  }
  return { richtig: true };
}

export function aehnlichesSchloss(schloss) {
  const pos = schloss.muster.indexOf('_');
  for (let i = 0; i < 500; i++) {
    const z = [zufall(1, 9), zufall(0, 9), zufall(0, 9)];
    const m = z.map((d, j) => (j === pos ? '_' : String(d))).join('');
    if (m === schloss.muster) continue;
    const neu = { muster: m, bed: schloss.bed };
    const l = loesungRad(neu);
    if (l.length >= 1 && l.length <= 4) return neu;
  }
  return schloss;
}

// Frieda rechnet vor: alle zehn Ziffern mit Zahl, Quersumme und Ergebnis
export function beispielRad(schloss) {
  const zeilen = [];
  for (let d = 0; d <= 9; d++) {
    const erlaubt = ziffernErlaubt(schloss.muster, d);
    const n = zahlAus(schloss.muster, d);
    const ok = erlaubt && schloss.bed.every((b) => bedingungErfuellt(n, b));
    zeilen.push({ d, n: schloss.muster.replace('_', String(d)), q: quersumme(n), ok, erlaubt });
  }
  return zeilen;
}

export function zufallsSchloss() {
  const arten = [[{ t: 3 }], [{ t: 9 }], [{ t: 2 }, { t: 3 }], [{ t: 3 }, { t: 5 }], [{ t: 3 }, { t: 9, nicht: true }], [{ t: 2 }, { t: 9 }]];
  const bed = arten[zufall(0, arten.length - 1)];
  const pos = zufall(0, 2);
  for (let i = 0; i < 500; i++) {
    const z = [zufall(1, 9), zufall(0, 9), zufall(0, 9)];
    const muster = z.map((d, j) => (j === pos ? '_' : String(d))).join('');
    const l = loesungRad({ muster, bed });
    if (l.length >= 1 && l.length <= 4) return { muster, bed, id: `zufall-${muster.replace('_', 'x')}` };
  }
  return { muster: '5_4', bed: [{ t: 3 }], id: 'zufall-5x4' };
}

// ---------------------------------------------------------------------------
// Stockwerk 3: Lasergitter, Primzahlen

export function nachbarn(z, s, zeilen, spalten) {
  return [[z - 1, s], [z + 1, s], [z, s - 1], [z, s + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < zeilen && b < spalten);
}

// Zählt alle einfachen Wege über Primzahlfelder von der linken zur rechten Spalte.
// Ein Weg endet, sobald er die rechte Spalte erreicht.
export function sichereWege(gitter, grenze = 10) {
  const Z = gitter.length;
  const S = gitter[0].length;
  const wege = [];
  const besucht = gitter.map((r) => r.map(() => false));
  const pfad = [];
  function gehe(z, s) {
    if (wege.length >= grenze) return;
    besucht[z][s] = true;
    pfad.push([z, s]);
    if (s === S - 1) wege.push(pfad.slice());
    else for (const [a, b] of nachbarn(z, s, Z, S)) if (!besucht[a][b] && istPrim(gitter[a][b])) gehe(a, b);
    pfad.pop();
    besucht[z][s] = false;
  }
  for (let z = 0; z < Z; z++) if (istPrim(gitter[z][0])) gehe(z, 0);
  return wege;
}

export function grundKeinePrimzahl(n) {
  if (n === 1) return '1 hat nur einen Teiler. Eine Primzahl hat genau zwei.';
  if (n === 0) return '0 ist durch jede Zahl teilbar und keine Primzahl.';
  const p = kleinsterTeiler(n);
  const q = n / p;
  if (p === 2) return `${n} ist gerade, also durch 2 teilbar: ${n} = 2 · ${q}.`;
  if (p === 3) return `${n} hat die Quersumme ${summeText(n)} = ${quersumme(n)}. Die ist durch 3 teilbar, also auch ${n}: ${n} = 3 · ${q}.`;
  if (p === 5) return `${n} endet auf 5, also ist ${n} durch 5 teilbar: ${n} = 5 · ${q}.`;
  if (p === 7) return `${n} = 7 · ${q}. Prüfe bei großen Zahlen auch die 7.`;
  return `${n} = ${p} · ${q}. Damit hat ${n} mehr als zwei Teiler.`;
}

// Prüflupe: Teilbarkeit durch 2, 3, 5 und 7
export function pruefLupe(n) {
  const tests = [2, 3, 5, 7].filter((p) => p < n).map((p) => ({ p, ja: teilbar(n, p) }));
  return { n, tests, prim: istPrim(n) };
}

// Frieda prüft zwei Zahlen, die nicht im Raum liegen
export function beispielPrim(gitter) {
  const imRaum = new Set(gitter.flat());
  const zusammen = [57, 87, 51, 91, 69, 39, 93, 81, 77, 63].filter((x) => !imRaum.has(x));
  const prim = [53, 67, 71, 79, 89, 83, 97].filter((x) => !imRaum.has(x));
  const a = zusammen[0] ?? 57;
  const b = prim[0] ?? 53;
  return [
    { n: a, text: `${a}: ${grundKeinePrimzahl(a)} Also keine Primzahl.` },
    { n: b, text: `${b}: nicht durch 2 teilbar (ungerade), nicht durch 3 (Quersumme ${quersumme(b)}), nicht durch 5 (Endziffer ${endziffer(b)}), nicht durch 7 (${b} : 7 = ${Math.floor(b / 7)} Rest ${b % 7}). Also ist ${b} eine Primzahl.` },
  ];
}

// Neuer Raum: zufälliger Weg von links nach rechts, alle übrigen Felder zusammengesetzt.
// Wird nur genommen, wenn es genau einen sicheren Weg gibt.
const KNIFFLIG = [1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99];
export function zufallsRaum(zeilen = 4, spalten = 6) {
  const primzahlen = [];
  for (let i = 2; i < 100; i++) if (istPrim(i)) primzahlen.push(i);
  for (let versuch = 0; versuch < 400; versuch++) {
    const start = zufall(0, zeilen - 1);
    const pfad = [[start, 0]];
    const drin = new Set([`${start},0`]);
    let z = start;
    let s = 0;
    let ok = true;
    while (s < spalten - 1) {
      const moeglich = nachbarn(z, s, zeilen, spalten).filter(([a, b]) => !drin.has(`${a},${b}`) && b >= s && b !== 0)
        // kein Feld darf zwei Wegfelder berühren (sonst Abkürzungen)
        .filter(([a, b]) => nachbarn(a, b, zeilen, spalten).filter(([c, d]) => drin.has(`${c},${d}`)).length === 1);
      if (!moeglich.length) { ok = false; break; }
      const rechts = moeglich.filter(([, b]) => b > s);
      const wahl = rechts.length && Math.random() < 0.45 ? rechts[0] : moeglich[zufall(0, moeglich.length - 1)];
      [z, s] = wahl;
      pfad.push(wahl);
      drin.add(`${z},${s}`);
      if (pfad.length > 14) { ok = false; break; }
    }
    if (!ok || pfad.length < 8) continue;
    const prims = mischen(primzahlen);
    const fuell = mischen(KNIFFLIG);
    const gitter = Array.from({ length: zeilen }, () => Array(spalten).fill(0));
    pfad.forEach(([a, b], i) => { gitter[a][b] = prims[i]; });
    let k = 0;
    for (let a = 0; a < zeilen; a++) for (let b = 0; b < spalten; b++) if (!gitter[a][b]) gitter[a][b] = fuell[k++ % fuell.length];
    if (sichereWege(gitter, 3).length === 1) return gitter;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Stockwerk 4: Zahnradwerk, Primfaktorzerlegung

export const RAEDER = [2, 3, 5, 7, 11, 13];
export const BLENDER = [4, 6, 9];

// rest: die Zahl, die gerade in der Mitte steht
export function pruefeRad4(rest, rad) {
  const prim = istPrim(rad);
  const passt = teilbar(rest, rad);
  if (prim && passt) return { richtig: true, neu: rest / rad };
  if (prim) return { richtig: false, art: 'teilt-nicht', text: `${rest} : ${rad} = ${Math.floor(rest / rad)} Rest ${rest % rad}. Das Rad greift nicht.` };
  const [a, b] = [kleinsterTeiler(rad), rad / kleinsterTeiler(rad)];
  if (passt) return { richtig: false, art: 'blender-teilt', text: `${rad} teilt ${rest}, ist aber keine Primzahl. Aus welchen zwei Rädern besteht die ${rad}?` };
  return { richtig: false, art: 'blender', text: `${rad} ist keine Primzahl, denn ${rad} = ${a} · ${b}. Nur Primzahl-Räder rasten ein.` };
}

export function aehnlicheZahl(n) {
  const anzahl = primfaktoren(n).length;
  for (let i = 0; i < 400; i++) {
    const f = Array.from({ length: anzahl }, () => [2, 2, 3, 3, 5, 7][zufall(0, 5)]);
    const k = f.reduce((a, b) => a * b, 1);
    if (k !== n && k >= 10 && k < 400) return k;
  }
  return 90;
}

export function beispielZerlegung(k) {
  const schritte = [];
  let r = k;
  for (const p of primfaktoren(k)) { schritte.push(`${r} : ${p} = ${r / p}`); r /= p; }
  return { schritte, ergebnis: `${k} = ${mal(primfaktoren(k))}` };
}

export function zufallsZahl4() {
  for (let i = 0; i < 400; i++) {
    const n = zufall(3, 5);
    const f = Array.from({ length: n }, () => [2, 2, 3, 3, 5, 7, 11, 13][zufall(0, 7)]);
    const k = f.reduce((a, b) => a * b, 1);
    if (k >= 20 && k <= 500) return k;
  }
  return 210;
}

// ---------------------------------------------------------------------------
// Stockwerk 5: Haupttresor. Rätsel als Liste von Bedingungen.

export function bedingungPasst(n, b) {
  switch (b.art) {
    case 'prim': return istPrim(n);
    case 'qs': return quersumme(n) === b.w;
    case 'gt': return n > b.w;
    case 'lt': return n < b.w;
    case 'zw': return n > b.w[0] && n < b.w[1];
    case 'teil': return b.w.every((t) => teilbar(n, t));
    case 'nicht': return !teilbar(n, b.w);
    case 'end': return endziffer(n) === b.w;
    case 'ungerade': return n % 2 === 1;
    case 'gerade': return n % 2 === 0;
    case 'faktoren': return mal(primfaktoren(n)) === mal(b.w);
    default: return false;
  }
}

export function bedingungWort(b) {
  switch (b.art) {
    case 'prim': return 'Primzahl';
    case 'qs': return `Quersumme ${b.w}`;
    case 'gt': return `größer als ${b.w}`;
    case 'lt': return `kleiner als ${b.w}`;
    case 'zw': return `zwischen ${b.w[0]} und ${b.w[1]}`;
    case 'teil': return `teilbar durch ${b.w.join(' und ')}`;
    case 'nicht': return `nicht durch ${b.w}`;
    case 'end': return `Endziffer ${b.w}`;
    case 'ungerade': return 'ungerade';
    case 'gerade': return 'gerade';
    case 'faktoren': return `hat genau die Primfaktoren ${mal(b.w)}`;
    default: return '';
  }
}

export function raetselText(r) {
  const s = r.map(bedingungWort).join(', ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function loesungenRaetsel(r, von = 10, bis = 99) {
  const out = [];
  for (let n = von; n <= bis; n++) if (r.every((b) => bedingungPasst(n, b))) out.push(n);
  return out;
}

// Für die Anzeige nach dem Prüfen: jede Bedingung mit Haken oder Kreuz
export function pruefeRaetsel(r, n, zweistellig = true) {
  const zeilen = r.map((b) => ({ text: bedingungWort(b), ok: zweistellig && bedingungPasst(n, b) }));
  return { zeilen, richtig: zweistellig && zeilen.every((z) => z.ok) };
}

// Frieda rechnet vor: Bedingungen nacheinander anwenden
export function beispielRaetsel(r) {
  let menge = [];
  for (let n = 10; n <= 99; n++) menge.push(n);
  const schritte = [];
  // Bedingungen mit wenigen Treffern zuerst, damit die Listen kurz bleiben
  const reihenfolge = r.slice().sort((a, b) => loesungenRaetsel([a]).length - loesungenRaetsel([b]).length);
  for (const b of reihenfolge) {
    menge = menge.filter((n) => bedingungPasst(n, b));
    schritte.push({ text: bedingungWort(b), menge: menge.slice() });
  }
  return { schritte, loesung: menge };
}

// ---------------------------------------------------------------------------
// Werkstatt

export function produkt(raeder) { return raeder.reduce((a, b) => a * b, 1); }
