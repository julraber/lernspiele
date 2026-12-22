// Rotstift: Texte zerlegen und bewerten (ohne Oberfläche, mit node prüfbar)

// [a|Wort] ist ein Trefferbereich von Fehler a, [a~|Wort] zählt als Treffer, wird in der Auswertung aber nicht markiert
const MARKE = /\[([a-z])(~?)\|([^\]]+)\]/g;
const WORT = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
// Satzende: Punkt, Frage- oder Ausrufezeichen (auch nach schließendem Anführungszeichen), nicht nach einer Zahl („12. März“)
const SATZENDE = /^[“”"»)]*[.!?]/;

export const ohneMarken = (quelle) => quelle.replace(MARKE, '$3');

// Zerlegt einen Absatz in Stücke: Wörter (art 'w', anklickbar) und alles dazwischen (art 't').
// Jedes Stück trägt den Fehler (id), ob es nur zusätzlicher Treffer ist (extra) und die Nummer seines Satzes.
export function stuecke(quelle) {
  const bereiche = [];
  let pos = 0;
  for (const m of quelle.matchAll(MARKE)) {
    if (m.index > pos) bereiche.push({ text: quelle.slice(pos, m.index), id: null, extra: false });
    bereiche.push({ text: m[3], id: m[1], extra: m[2] === '~' });
    pos = m.index + m[0].length;
  }
  if (pos < quelle.length) bereiche.push({ text: quelle.slice(pos), id: null, extra: false });

  const liste = [];
  for (const b of bereiche) {
    let p = 0;
    for (const m of b.text.matchAll(WORT)) {
      if (m.index > p) liste.push({ art: 't', text: b.text.slice(p, m.index), id: b.id, extra: b.extra });
      liste.push({ art: 'w', text: m[0], id: b.id, extra: b.extra });
      p = m.index + m[0].length;
    }
    if (p < b.text.length) liste.push({ art: 't', text: b.text.slice(p), id: b.id, extra: b.extra });
  }

  let satz = 0;
  let w = 0;
  liste.forEach((s, i) => {
    s.satz = satz;
    if (s.art === 'w') s.w = w++;
    const vorher = liste[i - 1];
    if (s.art === 't' && SATZENDE.test(s.text) && !(vorher && /^\d+$/.test(vorher.text)) && i < liste.length - 1) satz++;
  });
  return liste;
}

// Sätze als Text, zum Prüfen
export function saetze(quelle) {
  const out = [];
  for (const s of stuecke(quelle)) out[s.satz] = (out[s.satz] || '') + s.text;
  return out.map((t) => t.trim());
}

// Die markierte Stelle als kurzes Zitat: „machen … Streit“
export function zitat(quelle, id) {
  return [...quelle.matchAll(MARKE)].filter((m) => m[1] === id && !m[2]).map((m) => m[3]).join(' … ');
}

// ---------- Bewertung
// Je Fehlerstelle: gefunden 1 (nicht nach einem Hinweis), Typ 1 oder 0,5, Verbesserung 1 oder 0,5
export const WERT = { r: 1, m: 0.5, f: 0 };

export function typStufe(f, typ) {
  if (typ === f.typ) return 'r';
  if (f.zweit && f.zweit.typ === typ) return 'm';
  return 'f';
}

// d = { g: gefunden, h: mit Hinweis, t: Stufe des Typs, v: Stufe der Verbesserung }
export function punkteStelle(d) {
  if (!d || !d.g) return 0;
  return (d.h ? 0 : 1) + (WERT[d.t] || 0) + (WERT[d.v] || 0);
}

export function textErgebnis(a, details = {}) {
  const punkte = Object.keys(a.fehler).reduce((s, id) => s + punkteStelle(details[id]), 0);
  const stufe = punkte === a.max ? 'richtig' : punkte >= a.max / 2 ? 'moeglich' : 'fehler';
  return { punkte, stufe };
}

// Punkte je Fehlertyp über alle bearbeiteten Texte
export function statistik(aufgaben, alle = {}) {
  const stat = {};
  for (const a of aufgaben) {
    const det = alle[a.id];
    if (!det) continue;
    for (const [id, f] of Object.entries(a.fehler)) {
      const s = (stat[f.typ] = stat[f.typ] || { punkte: 0, max: 0, anzahl: 0, gefunden: 0 });
      s.punkte += punkteStelle(det[id]);
      s.max += 3;
      s.anzahl += 1;
      if (det[id]?.g) s.gefunden += 1;
    }
  }
  return stat;
}

// Der Typ mit dem kleinsten Anteil an Punkten; null, wenn alles sitzt
export function schwaechster(stat, reihenfolge) {
  let best = null;
  for (const id of reihenfolge) {
    const s = stat[id];
    if (!s || s.punkte === s.max) continue;
    if (!best || s.punkte / s.max < stat[best].punkte / stat[best].max) best = id;
  }
  return best;
}
