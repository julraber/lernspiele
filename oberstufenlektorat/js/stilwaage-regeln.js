// Stilwaage: Text mit markierten Stellen zerlegen, Ersatz einsetzen, Punkte und Neigung der Waage (ohne Oberfläche, mit node prüfbar)

const MARKE = /\[([a-z])\|([^\]]+)\]/g;

// „Der Autor [a|zeigt] …“ → [{ art: 't', text: 'Der Autor ' }, { art: 'm', id: 'a', wort: 'zeigt' }, …]
export function zerlegen(quelle) {
  const out = [];
  let pos = 0;
  for (const m of quelle.matchAll(MARKE)) {
    if (m.index > pos) out.push({ art: 't', text: quelle.slice(pos, m.index) });
    out.push({ art: 'm', id: m[1], wort: m[2] });
    pos = m.index + m[0].length;
  }
  if (pos < quelle.length) out.push({ art: 't', text: quelle.slice(pos) });
  return out;
}

// Was eine Option in den Text setzt: „so lassen“ (text null) behält das Wort, '' streicht es
export const ersatzVon = (o, wort) => (o.text === null ? wort : o.text);
// Beschriftung der Option
export const optionLabel = (o) => (o.text === null ? 'so lassen' : o.text === '' ? 'streichen' : o.text);

// Text mit Ersatz: ersatz = { id: Text }. Wird ein Wort gestrichen, fällt das Leerzeichen davor weg.
export function zusammensetzen(stuecke, ersatz = {}) {
  let out = '';
  for (const s of stuecke) {
    if (s.art === 't') { out += s.text; continue; }
    const t = s.id in ersatz ? ersatz[s.id] : s.wort;
    if (t === '') out = out.replace(/ $/, '');
    out += t;
  }
  return out;
}

// Die richtige Fassung, die nach einem Fehlgriff eingesetzt wird: die gewählte, wenn sie ✔ war, sonst die erste ✔
export function eingesetzt(optionen, wort, gewaehlt) {
  const o = gewaehlt && gewaehlt.s === 'r' ? gewaehlt : optionen.find((x) => x.s === 'r');
  return ersatzVon(o, wort);
}

// Rückmeldung: Bedeutung des Redeeinleitungsverbs, dann die Erklärung zur Stelle
export const erklaerung = (o, verben) => [o.v ? verben[o.v] : '', o.erkl || ''].filter(Boolean).join(' ');

export const WERT = { r: 1, m: 0.5, f: 0 };
export const stufeAus = (p, max) => (p === max ? 'richtig' : p >= max / 2 ? 'moeglich' : 'fehler');

// Neigung der Waage in Grad: links (umgangssprachlich) unten am Anfang, rechts (sachlich) unten, wenn alles sitzt
export const NEIGUNG = 10;
export function neigung(werte, n) {
  const summe = werte.reduce((s, w) => s + WERT[w], 0);
  return -NEIGUNG + (2 * NEIGUNG * summe) / n;
}
