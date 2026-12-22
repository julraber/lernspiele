// Satzbau-Werkstatt: Regeln für die Stellung der Satzglieder. Keine KI, keine Oberfläche.
//
// Ein Baustein ist { t: Text, r: Rolle } mit den Rollen
//   VF   konjugiertes Verb            VI   Infinitiv oder Partizip
//   VP   abgetrennte Verbpartikel     EIN  Einleitewort (dass, weil, obwohl, Relativpronomen)
//   PRON kurzes Pronomen              SG   sonstiges Satzglied
// und den Zusätzen
//   subjekt: true   das Subjekt (für R6: Pronomen dürfen direkt danach stehen)
//   vgl: 'Wort'     Vergleich mit „als“ oder „wie“; steht direkt hinter diesem Wort (z. B. „schwieriger“) oder im Nachfeld
//   s: Nummer       in Teil B: zu welchem Teilsatz der Baustein gehört
//   nachtrag: true  in Teil B: der nachgeschobene Baustein
//
// Das Programm meldet nur den ersten Regelverstoß, in dieser Reihenfolge: R1, R2e, R5v, R2, R2w, R3, R4, R5, R6.
// R2e und R5v ergänzen die Liste aus dem Konzept für Fälle, die dort nicht vorkommen.

const q = (s) => `‚${s}‘`;
const istGlied = (b) => (b.r === 'SG' || b.r === 'PRON') && !b.vgl;
const istVerb = (b) => b.r === 'VF' || b.r === 'VI' || b.r === 'VP';
const stellen = (bl, test) => bl.map((b, i) => (test(b, i) ? i : -1)).filter((i) => i >= 0);
const texte = (bl, idx) => idx.map((i) => bl[i].t).join(' ');
export const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const REGEL_TEXT = {
  R1: (vf) => `Im Hauptsatz steht das konjugierte Verb ${q(vf)} an zweiter Stelle (linke Satzklammer). Davor steht genau ein Satzglied (Vorfeld). Stehen mehrere Satzglieder vor dem Verb, gehört eines davon ins Mittelfeld.`,
  R5v: (wort) => `Ein Vergleich mit ‚als‘ oder ‚wie‘ steht direkt hinter dem Wort, mit dem verglichen wird (${q(wort)}), oder ganz am Ende (Nachfeld). Mitten im Satz reißt er die Teile auseinander, die zusammengehören.`,
  R2e: (ein) => `${q(ein)} leitet den Nebensatz ein und steht deshalb ganz vorn (linke Satzklammer). Nur so erkennt der Leser sofort, dass ein Nebensatz beginnt.`,
  R2: (ein) => `Nach ${q(ein)} steht das konjugierte Verb am Ende des Satzes (rechte Satzklammer). Das gilt für alle Nebensätze mit Einleitewörtern wie dass, weil, obwohl oder wenn.`,
  R2w: () => 'Im Gespräch sagt man oft ‚weil der Staat kann …‘. Im geschriebenen Text steht das Verb nach ‚weil‘ am Ende (rechte Satzklammer). In einer Klausur wirkt die Stellung aus dem Gespräch wie ein Grammatikfehler.',
  R3: (rk, vf) => `${q(rk)} gehört ans Satzende (rechte Satzklammer). ${q(vf)} (linke Satzklammer) und ${q(rk)} bilden eine Klammer, die anderen Satzglieder stehen dazwischen (Mittelfeld). Zieh den zweiten Verbteil nicht nach vorn, so wie man es aus dem Englischen kennt.`,
  R4: (vi, vf) => `Am Satzende (rechte Satzklammer) steht zuerst ${q(vi)}, dann das konjugierte Verb ${q(vf)}. Im Nebensatz rückt das konjugierte Verb also ganz ans Ende, hinter alle anderen Verbteile.`,
  R5: (nf) => `${q(nf)} steht hinter dem Verb (Nachfeld) und wirkt nachgeschoben. Bau es vor dem Verb ein (Mittelfeld). Ins Nachfeld gehören im Aufsatz nur Vergleiche mit ‚als/wie‘ und Nebensätze.`,
  R6: () => 'Kurze Pronomen wie ‚ihr‘, ‚ihm‘ oder ‚es‘ stehen möglichst weit vorn im Mittelfeld, direkt nach dem Verb oder dem Subjekt. Wichtige neue Information steht dagegen weiter hinten, wo sie mehr Gewicht hat.',
  R0: () => 'Grammatisch möglich, aber ungewohnt. Vergleiche mit der Musterlösung: Welche klingt flüssiger?',
};

// Mittelfeld als Liste von Stellen: im Hauptsatz zwischen konjugiertem Verb und rechter Klammer,
// im Nebensatz zwischen Einleitewort und dem ersten Verb
function mittelfeld(bl, v, e) {
  if (e < 0) {
    const rk = bl.findIndex((b, i) => i > v && (b.r === 'VI' || b.r === 'VP'));
    return stellen(bl, (b, i) => i > v && (rk < 0 || i < rk) && !istVerb(b));
  }
  const erstesVerb = bl.findIndex(istVerb);
  return stellen(bl, (b, i) => i > e && i < erstesVerb && !istVerb(b));
}

// Prüft einen Teilsatz (Liste von Bausteinen in der gelegten Reihenfolge).
// Ergebnis: null (keine Regel verletzt) oder { regel, mark: [Stellen], text }
export function pruefen(bl) {
  const v = bl.findIndex((b) => b.r === 'VF');
  const e = bl.findIndex((b) => b.r === 'EIN');
  const fund = (regel, mark, ...arg) => ({ regel, mark, text: REGEL_TEXT[regel](...arg) });

  if (e < 0 && v !== 1) return fund('R1', [v], bl[v].t);
  if (e > 0) return fund('R2e', [e], bl[e].t);

  // Vergleich: direkt hinter dem verglichenen Wort oder hinter dem letzten Verb
  const g = bl.findIndex((b) => b.vgl);
  if (g >= 0) {
    const bezug = bl.findIndex((b) => b.t === bl[g].vgl);
    const letztesVerb = Math.max(...stellen(bl, istVerb));
    if (bezug < 0 || (g !== bezug + 1 && !(bezug < letztesVerb && g > letztesVerb))) return fund('R5v', [g], bl[g].vgl);
  }

  if (e < 0) {
    // Hauptsatz: Vorfeld | VF | Mittelfeld | VI/VP | Nachfeld
    const rk = stellen(bl, (b) => b.r === 'VI' || b.r === 'VP');
    const vorn = rk.filter((i) => i < v);
    if (vorn.length) return fund('R3', vorn, texte(bl, vorn), bl[v].t);
    if (rk.length) {
      const nach = stellen(bl, (b, i) => i > rk[0] && istGlied(b));
      if (nach.length) {
        const mf = stellen(bl, (b, i) => i > v && i < rk[0] && istGlied(b));
        // Klammer gar nicht geöffnet: das Partizip steht direkt hinter dem Verb, alles andere dahinter
        if (!mf.length && nach.length > 1) return fund('R3', rk, texte(bl, rk), bl[v].t);
        return fund('R5', nach, texte(bl, nach));
      }
    }
  } else {
    // Nebensatz: Einleitewort | Mittelfeld | VI VF | Nachfeld
    const vi = bl.findIndex((b) => b.r === 'VI');
    const nach = stellen(bl, (b, i) => i > v && istGlied(b));
    if (nach.length) {
      // Verb an zweiter Stelle wie im Hauptsatz
      if (v <= 2) return /^weil$/i.test(bl[0].t) ? fund('R2w', [v]) : fund('R2', [v], bl[0].t);
      if (vi === v + 1) return fund('R4', [vi, v], bl[vi].t, bl[v].t);
      if (vi < 0 || vi === v - 1) return fund('R5', nach, texte(bl, nach));
      return fund('R2', [v], bl[0].t);
    }
    if (vi >= 0 && vi !== v - 1) return fund('R4', [vi, v], bl[vi].t, bl[v].t);
  }

  // R6: Pronomen weit vorn im Mittelfeld, höchstens hinter dem Subjekt oder anderen Pronomen
  const mf = mittelfeld(bl, v, e);
  for (let k = 0; k < mf.length; k++) {
    if (bl[mf[k]].r !== 'PRON') continue;
    if (mf.slice(0, k).some((i) => !(bl[i].subjekt || bl[i].r === 'PRON'))) return fund('R6', [mf[k]]);
  }
  return null;
}

// ---------- Felder für die Satzklammer-Ansicht
export const FELDER = [
  ['vf', 'Vorfeld'],
  ['lk', 'linke Satzklammer'],
  ['mf', 'Mittelfeld'],
  ['rk', 'rechte Satzklammer'],
  ['nf', 'Nachfeld'],
];

// Teilsatz in Felder zerlegen; Ergebnis { vf, lk, mf, rk, nf } als Texte
export function felder(bl, { anfang = false } = {}) {
  const f = { vf: [], lk: [], mf: [], rk: [], nf: [] };
  const v = bl.findIndex((b) => b.r === 'VF');
  const e = bl.findIndex((b) => b.r === 'EIN');
  let zuordnung;
  if (e >= 0) {
    const verben = stellen(bl, istVerb);
    const a = Math.min(...verben);
    const z = Math.max(...verben);
    zuordnung = (i) => (i < e ? 'vf' : i === e ? 'lk' : i < a ? 'mf' : i <= z ? 'rk' : 'nf');
  } else {
    const rk = stellen(bl, (b, i) => i > v && (b.r === 'VI' || b.r === 'VP'));
    const a = rk.length ? rk[0] : bl.length;
    const z = rk.length ? rk[rk.length - 1] : bl.length - 1;
    zuordnung = (i) => (i < v ? 'vf' : i === v ? 'lk' : i < a ? 'mf' : i <= z ? 'rk' : 'nf');
  }
  bl.forEach((b, i) => f[zuordnung(i)].push(anfang && i === 0 ? gross(b.t) : b.t));
  return Object.fromEntries(Object.entries(f).map(([k, l]) => [k, l.join(' ')]));
}

// ---------- Vergleich mit den Lösungen
export const norm = (s) => String(s).toLowerCase().replace(/[.,;:!?„“"‚‘'()…]/g, ' ').replace(/\s+/g, ' ').trim();
const passt = (satz, liste) => liste.find((l) => norm(l) === norm(satz));

// Reihenfolge der Bausteine aus einem Lösungssatz gewinnen (für Musterlösung und Tests)
export function ordnungAus(bloecke, satz) {
  const woerter = norm(satz).split(' ');
  const frei = bloecke.map((_, i) => i);
  const linie = [];
  let pos = 0;
  while (pos < woerter.length) {
    let best = -1;
    let laenge = 0;
    for (const i of frei) {
      const w = norm(bloecke[i].t).split(' ');
      if (w.length > laenge && w.every((x, k) => woerter[pos + k] === x)) { best = i; laenge = w.length; }
    }
    if (best < 0) return null;
    linie.push(best);
    frei.splice(frei.indexOf(best), 1);
    pos += laenge;
  }
  return frei.length ? null : linie;
}

// ---------- Teil A: Satzglieder ordnen
export const ordnenText = (a, linie) => {
  const t = linie.map((i) => a.bloecke[i].t).join(' ');
  return a.vorgabe ? t : gross(t);
};

// Ergebnis: { stufe, text, regel?, mark: [Baustein-Nummern] }
export function bewerteOrdnung(a, linie) {
  const satz = ordnenText(a, linie);
  if (passt(satz, a.richtig)) return { stufe: 'richtig', mark: [] };
  const m = Object.keys(a.moeglich || {}).find((k) => norm(k) === norm(satz));
  if (m) return { stufe: 'moeglich', text: a.moeglich[m], mark: [] };
  const v = pruefen(linie.map((i) => a.bloecke[i]));
  if (v) return { stufe: 'fehler', regel: v.regel, text: v.text, mark: v.mark.map((k) => linie[k]) };
  return { stufe: 'unbekannt', regel: 'R0', text: REGEL_TEXT.R0(), mark: [] };
}

// ---------- Teil B: Nachtrag reparieren
// Zu welchem Teilsatz gehört ein verschobener Baustein? Zum linken Nachbarn, am Satzanfang zum rechten.
// Für die Anzeige der Kommas bleibt er an seiner alten Stelle in seinem eigenen Teilsatz.
function teilsatzVon(a, linie, id, bewegt, fuerAnzeige) {
  if (id !== bewegt) return a.bloecke[id].s;
  const p = linie.indexOf(id);
  if (fuerAnzeige && p === id) return a.bloecke[id].s;
  return a.bloecke[p > 0 ? linie[p - 1] : linie[1]].s;
}

// Satz mit Kommas zwischen den Teilsätzen; liefert Stücke für die Anzeige und den Text
export function nachtragStuecke(a, linie, bewegt = null) {
  return linie.map((id, k) => {
    const s = teilsatzVon(a, linie, id, bewegt, true);
    const naechster = linie[k + 1];
    const komma = naechster !== undefined && teilsatzVon(a, linie, naechster, bewegt, true) !== s;
    return { id, t: k === 0 ? gross(a.bloecke[id].t) : a.bloecke[id].t, komma };
  });
}
export const nachtragText = (a, linie, bewegt = null) => `${nachtragStuecke(a, linie, bewegt).map((x) => x.t + (x.komma ? ',' : '')).join(' ')}.`;

// Teilsätze in der gelegten Reihenfolge: [{ s, ids }]
export function teilsaetze(a, linie, bewegt = null) {
  const liste = [];
  for (const id of linie) {
    const s = teilsatzVon(a, linie, id, bewegt, false);
    let ts = liste.find((x) => x.s === s);
    if (!ts) liste.push((ts = { s, ids: [] }));
    ts.ids.push(id);
  }
  return liste;
}

export function bewerteNachtrag(a, linie, bewegt) {
  const satz = nachtragText(a, linie, bewegt);
  if (passt(satz, a.richtig)) return { stufe: 'richtig', mark: [] };
  const m = Object.keys(a.moeglich || {}).find((k) => norm(k) === norm(satz));
  if (m) return { stufe: 'moeglich', text: a.moeglich[m], mark: [bewegt] };
  const p = linie.indexOf(bewegt);
  const links = a.bloecke[linie[p - 1]]?.s;
  const rechts = a.bloecke[linie[p + 1]]?.s;
  // Mitten in einen bestimmten Teilsatz gesetzt (aufgabenspezifische Rückmeldung)
  if (links !== undefined && links === rechts && a.inSatz?.[links]) return { stufe: 'fehler', text: a.inSatz[links], mark: [bewegt] };
  const s = teilsatzVon(a, linie, bewegt, bewegt, false);
  const ids = teilsaetze(a, linie, bewegt).find((x) => x.s === s).ids;
  const v = pruefen(ids.map((i) => a.bloecke[i]));
  if (v) return { stufe: 'fehler', regel: v.regel, text: v.text, mark: v.mark.map((k) => ids[k]) };
  return { stufe: 'unbekannt', regel: 'R0', text: REGEL_TEXT.R0(), mark: [] };
}

// Zeilen der Satzklammer-Ansicht für einen Satz aus Teil B
export function nachtragZeilen(a, linie, bewegt = null) {
  const ts = teilsaetze(a, linie, bewegt);
  return ts.map((x, k) => {
    const f = felder(x.ids.map((i) => a.bloecke[i]), { anfang: k === 0 });
    const folgt = ts[k + 1] && a.bloecke[ts[k + 1].ids[0]].r === 'EIN' ? `${a.bloecke[ts[k + 1].ids[0]].t} …` : '';
    if (folgt) f.nf = f.nf ? `${f.nf} ${folgt}` : folgt;
    return f;
  });
}

// ---------- Teil E: automatische Hinweise zur freien Überarbeitung (grob, deshalb als Fragen)
const ARTIKEL = new Set(['der', 'die', 'das', 'dem', 'den']);
const NEBENSATZ_ANFANG = new Set(['was', 'wo', 'deren', 'dessen', ...ARTIKEL]);
const anfangVon = (satz, n = 6) => {
  const w = satz.split(/\s+/);
  return w.length > n ? `${w.slice(0, n).join(' ')} …` : satz.replace(/[.!?]$/, '');
};

export function freiPruefen(a, text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (!t) return [{ art: 'leer', text: 'Schreib zuerst deine Fassung in das Feld.' }];
  const saetze = t.split(/(?<=[.!?])\s+/).filter(Boolean);
  const hinweise = [];
  for (const s of saetze) {
    const n = s.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
    if (n > a.maxWoerter) hinweise.push({ art: 'laenge', text: `Dein Satz ‚${anfangVon(s)}‘ hat ${n} Wörter. Kannst du ihn teilen?` });
  }
  const woerter = t.toLowerCase().split(/[^\p{L}-]+/u).filter(Boolean);
  const fehlt = a.schluessel.filter((varianten) => !varianten.some((k) => woerter.some((w) => w.startsWith(k.toLowerCase()))));
  if (fehlt.length) hinweise.push({ art: 'inhalt', text: `In deiner Fassung fehlt: ${fehlt.map((v) => `‚${v[0]}‘`).join(', ')}. Ist diese Information verloren gegangen?` });
  saetze.slice(1).forEach((s) => {
    const [erstes, zweites = ''] = s.split(/\s+/);
    const w = erstes.toLowerCase().replace(/[^\p{L}]/gu, '');
    // „Die Nachbarin …“ ist ein Artikel vor einem Nomen und kein Nebensatz
    const artikel = ARTIKEL.has(w) && /^\p{Lu}/u.test(zweites);
    if (NEBENSATZ_ANFANG.has(w) && !artikel) hinweise.push({ art: 'anfang', text: `Der Satz ‚${anfangVon(s)}‘ beginnt wie ein Nebensatz. Kann er allein stehen?` });
  });
  return hinweise;
}
