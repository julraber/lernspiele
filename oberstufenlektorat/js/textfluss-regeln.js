// Textfluss: Regeln ohne Oberfläche (mit node prüfbar)
// A Bezüge (BR1–BR5) · B Verknüpfungen (Beziehung aus dem Kompass, Abhängigkeiten) · C Satzanfänge (Vorfeld) · D Reihenfolge (K1–K5)

export const WERT = { r: 1, m: 0.5, f: 0 };
export const stufeAus = (p, max) => (p === max ? 'richtig' : p >= max / 2 ? 'moeglich' : 'fehler');
export const STUFE = { r: 'richtig', m: 'moeglich', f: 'fehler' };

// ---------- Teil A
// „{lena|Lena} trifft … [1|Sie erkennt sie] …“ → Stücke { art: 't' | 'n' | 'p' }
const MARKE = /\{([a-z]+)\|([^}]+)\}|\[(\d+)\|([^\]]+)\]/g;
export function zerlegen(quelle) {
  const out = [];
  let pos = 0;
  for (const m of quelle.matchAll(MARKE)) {
    if (m.index > pos) out.push({ art: 't', text: quelle.slice(pos, m.index) });
    out.push(m[1] ? { art: 'n', id: m[1], text: m[2] } : { art: 'p', nr: Number(m[3]), text: m[4] });
    pos = m.index + m[0].length;
  }
  if (pos < quelle.length) out.push({ art: 't', text: quelle.slice(pos) });
  return out;
}
export const klartext = (quelle) => zerlegen(quelle).map((s) => s.text).join('');

const MERKMAL = { 'm.sg': 'Maskulinum Singular', 'f.sg': 'Femininum Singular', 'n.sg': 'Neutrum Singular', pl: 'Plural' };
const NUM = { sg: 'Singular', pl: 'Plural' };
const liste = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} oder ${l[l.length - 1]}`);
const q = (t) => `‚${t}‘`;

// Das Wort, um das es geht: bei Paaren wie „Sie erkennt sie“ das Pronomen selbst
export const pronomenWort = (a, nr) => a.pronomen[nr].wort || zerlegen(a.text).find((s) => s.nr === Number(nr)).text;

// Passt das Nomen grammatisch zum Pronomen?
export function passt(nomen, p) {
  const [g, n] = nomen;
  if (p.m.includes('alle')) return true;
  return n === 'pl' ? p.m.includes('pl') : p.m.includes(`${g}.sg`);
}
const verbPasst = (nomen, p) => !p.verb || nomen[1] === p.verb[1];

// Grammatische Begründung, warum ein Nomen nicht passt (BR2 vor BR1), sonst null
function grammatik(a, nr, id) {
  const p = a.pronomen[nr];
  const nomen = a.nomen[id];
  if (!verbPasst(nomen, p)) return { code: 'BR2', text: `Das Verb ${q(p.verb[0])} steht im ${NUM[p.verb[1]]}. Deshalb muss auch das Bezugswort im ${NUM[p.verb[1]]} stehen. ${q(nomen[2])} steht im ${NUM[nomen[1]]}.` };
  if (!passt(nomen, p)) {
    const im = p.m.map((x, i) => `${i ? 'im ' : ''}${MERKMAL[x]}`);
    return { code: 'BR1', text: `${q(pronomenWort(a, nr))} kann sich nur auf ein Nomen im ${liste(im)} beziehen. ${q(nomen[2])} passt grammatisch nicht.` };
  }
  return null;
}

// Antwort in Schritt 1: Nomen-id oder 'unklar' → { s, code, text }
export function bewerteBezug(a, nr, antwort) {
  const p = a.pronomen[nr];
  const name = (id) => a.nomen[id][2];
  if (p.bezug) {
    if (antwort === p.bezug) return { s: 'r', code: 'ok', text: p.richtig };
    if (antwort === 'unklar') {
      if (p.unklarMoeglich) return { s: 'm', code: 'BR3', text: p.unklarMoeglich };
      return { s: 'f', code: 'BR3', text: `Hier ist der Bezug eindeutig: Nur ${q(name(p.bezug))} passt grammatisch und inhaltlich. „Bezug unklar“ wählst du nur, wenn mehrere Nomen infrage kommen.` };
    }
    if (p.falsch?.[antwort]) return { s: 'f', code: 'BR5', text: p.falsch[antwort] };
    const gr = grammatik(a, nr, antwort);
    if (gr) return { s: 'f', ...gr };
    return { s: 'f', code: 'BR5', text: `${q(name(antwort))} passt zwar grammatisch, aber nicht zum Inhalt. Gemeint ist ${q(name(p.bezug))}.` };
  }
  // Unklarer Bezug
  if (antwort === 'unklar') return { s: 'r', code: 'ok', text: `Richtig, der Bezug ist unklar: ${p.warum} Wer hier einfach ein Nomen antippt, rät nur. Im nächsten Schritt machst du die Stelle eindeutig.` };
  if (p.falsch?.[antwort]) return { s: 'f', code: 'BR5', text: p.falsch[antwort] };
  if (p.kandidaten.includes(antwort)) {
    const andere = p.kandidaten.filter((k) => k !== antwort).map((k) => `${q(name(k))}${k === p.gemeint ? ' (vermutlich gemeint)' : ''}`);
    const vorne = antwort === p.gemeint ? 'Das ist vermutlich gemeint, aber auch' : `${q(name(antwort))} passt grammatisch, aber auch`;
    return { s: 'f', code: 'BR4', text: `${vorne} ${liste(andere)}${antwort === p.gemeint ? ` ${andere.length > 1 ? 'passen' : 'passt'} grammatisch` : ''}. Ein Leser muss raten. Deshalb ist der Bezug unklar, auch wenn man das Gemeinte erschließen kann.` };
  }
  const gr = grammatik(a, nr, antwort);
  const rest = `Außerdem ist der Bezug hier unklar: ${p.warum}`;
  if (gr) return { s: 'f', code: gr.code, text: `${gr.text} ${rest}` };
  return { s: 'f', code: 'BR5', text: `${q(name(antwort))} ist hier nicht gemeint. ${rest}` };
}

export const punkteBezug = (a) => Object.values(a.pronomen).reduce((s, p) => s + (p.bezug ? 1 : 2), 0);

// Text, den eine Reparatur einsetzt: ein, sonst die Option ohne „…“ am Rand
export const reparaturText = (o) => o.ein ?? o.text.replace(/^… /, '').replace(/ …$/, '');

// Nachher-Text: jede unklare Stelle durch die gewählte ✔-Reparatur ersetzen (sonst die erste ✔).
// Rückgabe: Stücke { text, neu } für die Anzeige
export function nachher(a, gewaehlt = {}) {
  let stuecke = [{ text: klartext(a.text), neu: false }];
  for (const [nr, p] of Object.entries(a.pronomen)) {
    if (p.bezug) continue;
    const g = gewaehlt[nr];
    const o = g && g.s === 'r' ? g : p.reparatur.find((x) => x.s === 'r');
    const ein = reparaturText(o);
    stuecke = stuecke.flatMap((s) => {
      if (s.neu) return [s];
      const i = s.text.indexOf(p.ersetzt);
      if (i < 0) return [s];
      return [{ text: s.text.slice(0, i), neu: false }, { text: ein, neu: true }, { text: s.text.slice(i + p.ersetzt.length), neu: false }];
    });
  }
  return stuecke.filter((s) => s.text);
}

// Ziel eines Pfeils: das passende Vorkommen des Nomens (das letzte davor, sonst das erste danach) als Stück-Index
export function pfeilZiel(stuecke, pIndex, id) {
  let best = -1;
  stuecke.forEach((s, i) => { if (s.art === 'n' && s.id === id && i < pIndex) best = i; });
  if (best >= 0) return best;
  return stuecke.findIndex((s, i) => s.art === 'n' && s.id === id && i > pIndex);
}

// ---------- Teil B
// Beziehungen aus dem Verknüpfungs-Kompass (längere Wörter zuerst)
const BEZIEHUNG = [
  ['zum beispiel', 'Beispiel'], ['von nun an', 'Zeit'], ['darüber hinaus', 'Ergänzung'], ['erst am ende', 'Zeit'], ['vor allem', 'Hervorhebung'],
  ['infolgedessen', 'Folge'], ['insbesondere', 'Hervorhebung'], ['andererseits', 'Gegensatz'], ['allerdings', 'Gegensatz'],
  ['schließlich', 'Zeit'], ['trotzdem', 'Zugeständnis'], ['insgesamt', 'Zusammenfassung'], ['außerdem', 'Ergänzung'],
  ['dadurch', 'Folge'], ['deshalb', 'Folge'], ['nämlich', 'Grund'], ['dennoch', 'Zugeständnis'], ['zunächst', 'Zeit'],
  ['jedoch', 'Gegensatz'], ['folglich', 'Folge'], ['obwohl', 'Gegensatz'], ['daher', 'Folge'], ['zudem', 'Ergänzung'],
  ['dann', 'Zeit'], ['denn', 'Grund'], ['weil', 'Grund'], ['zwar', 'Zugeständnis'], ['aber', 'Gegensatz'], ['da', 'Grund'], ['so', 'Beispiel'],
];
// Verknüpfungswort und Beziehung einer Option: { wort, rel }
export function beziehung(o) {
  const t = ` ${o.text.toLowerCase().replace(/[,.…]/g, ' ')} `;
  let treffer = null;
  for (const [w, rel] of BEZIEHUNG) {
    const i = t.indexOf(` ${w} `);
    if (i >= 0 && (!treffer || i < treffer.i)) treffer = { i, w, rel };
  }
  if (!treffer) return null;
  // Wort in der Schreibung des Textes, am Satzanfang klein: „Zum Beispiel“ → „zum Beispiel“
  const wort = o.text.slice(treffer.i, treffer.i + treffer.w.length);
  return { wort: wort.charAt(0).toLowerCase() + wort.slice(1), rel: o.rel || treffer.rel };
}

export const einsatzText = (o) => o.text.replace(/ …$/, '');

// Bewertung mit Abhängigkeit: gewaehlt = { nr: Option } der anderen Lücken bzw. Sätze
export function bewerteOption(o, gewaehlt, schluessel = 'luecke') {
  if (o.abh) {
    const andere = gewaehlt[o.abh[schluessel]];
    if (andere && einsatzText(andere).replace(/\|/g, ' ').startsWith(o.abh.beginnt)) return { s: o.abh.s, erkl: o.abh.erkl };
  }
  return { s: o.s, erkl: o.erkl };
}

// Die eingesetzte Fassung: die gewählte, wenn sie ✔ war, sonst die erste ✔
export function eingesetzt(optionen, gewaehlt, bew) {
  if (bew.s === 'r') return gewaehlt;
  return optionen.find((x) => x.s === 'r' && !x.abh) || optionen.find((x) => x.s === 'r');
}

// Lückentext füllen: [1] [2] [3] durch Texte ersetzen
export function fuellen(text, ein) {
  return text.replace(/\[(\d)\]/g, (_, n) => (ein[n] != null ? ein[n] : '___')).replace(/ {2,}/g, ' ');
}

// ---------- Teil C
export const vorfeld = (satz) => satz.split('|')[0].trim();
export const satzOhne = (satz) => satz.replace('|', ' ').replace(/ {2,}/g, ' ');
const norm = (t) => t.toLowerCase().replace(/[,.]/g, '').trim();
// Vorfelder einer Folge von Sätzen; gleich = derselbe Anfang wie im Satz davor
export function leiste(saetze) {
  return saetze.map((s, i) => {
    if (!s) return { vorfeld: '', gleich: false };
    const v = vorfeld(s);
    const davor = i > 0 && saetze[i - 1] ? vorfeld(saetze[i - 1]) : null;
    return { vorfeld: v, gleich: davor !== null && norm(v) === norm(davor) };
  });
}

// ---------- Teil D
const anfang = (t, n = 5) => {
  const w = t.split(' ');
  return w.length <= n ? t.replace(/\.$/, '') : `${w.slice(0, n).join(' ')} …`;
};
export const kartenAnfang = anfang;

// Prüft eine Regel in der Reihenfolge ordnung (Liste von Karten-ids). true = erfüllt
export function regelOk(regel, id, ordnung) {
  const pos = (x) => ordnung.indexOf(x);
  const p = pos(id);
  const refs = [].concat(regel.ref || []);
  switch (regel.k) {
    case 'K1': return p === 0;
    case 'K5': return p === ordnung.length - 1;
    case 'K2': return refs.every((r) => pos(r) < p);
    case 'K3': return regel.direkt === false ? refs.every((r) => pos(r) < p) : pos(refs[0]) === p - 1;
    case 'K4': return regel.nach ? pos(regel.nach) < p : pos(regel.vor) > p;
    default: return true;
  }
}

// Feedback-Text zu einer verletzten Regel
export function regelText(regel, karte, karten) {
  const k = (id) => karten.find((x) => x.id === id);
  switch (regel.k) {
    case 'K1': return `${q(anfang(karte.text))} nennt ${regel.was}. Das ist der Einstieg und gehört an den Anfang. Erst danach können andere Sätze darauf verweisen.`;
    case 'K5': return `${q(anfang(karte.text))} fasst zusammen oder zieht eine Folgerung. Das steht am Ende, weil es alles davor voraussetzt.`;
    case 'K2': return `Der Satz ${q(anfang(karte.text))} enthält ${q(regel.wort)}. Worauf bezieht sich das? Das Bezugswort ${q(regel.ziel)} muss vorher genannt werden.`;
    case 'K3': return `${q(regel.wort)} braucht ${regel.direkt === false ? 'davor' : 'direkt davor'} ${regel.was}. Ein Signalwort verbindet zwei Sätze, deshalb muss der passende Satz an dieser Stelle stehen.`;
    case 'K4': return regel.nach
      ? `${q(regel.wort)} beschreibt einen späteren Zeitpunkt und passt erst nach ${q(anfang(k(regel.nach).text))}. Zeitangaben und Textstellen legen die Reihenfolge fest.`
      : `${q(regel.wort)} beschreibt einen früheren Zeitpunkt und gehört vor ${q(anfang(k(regel.vor).text))}. Zeitangaben und Textstellen legen die Reihenfolge fest.`;
    default: return '';
  }
}

// Rückmeldung für eine Karte, die selbst keine Regel verletzt, aber von einer anderen Karte gebraucht wird
function fremdText(regel, andere) {
  const wo = q(anfang(andere.text));
  if (regel.k === 'K2') return `Der Satz ${wo} enthält ${q(regel.wort)} und braucht das Bezugswort ${q(regel.ziel)} vorher. Es steht in dieser Karte.`;
  if (regel.k === 'K3') return `${q(regel.wort)} in ${wo} braucht ${regel.direkt === false ? 'davor' : 'direkt davor'} ${regel.was}. Das steht in dieser Karte.`;
  if (regel.vor) return `${q(regel.wort)} in ${wo} beschreibt einen früheren Zeitpunkt. Diese Karte gehört dahinter.`;
  return `${q(regel.wort)} in ${wo} beschreibt einen späteren Zeitpunkt. Diese Karte gehört davor.`;
}

// Bewertung einer Reihenfolge: für jede Karte { richtig, text }
export function pruefeOrdnung(karten, ordnung) {
  const soll = karten.map((x) => x.id);
  const out = {};
  for (const id of ordnung) {
    const karte = karten.find((x) => x.id === id);
    if (soll.indexOf(id) === ordnung.indexOf(id)) { out[id] = { richtig: true, text: '' }; continue; }
    const eigene = karte.regeln.find((r) => !regelOk(r, id, ordnung));
    if (eigene) { out[id] = { richtig: false, text: regelText(eigene, karte, karten) }; continue; }
    // Keine eigene Regel verletzt: eine andere Karte braucht diese?
    const fremd = karten.flatMap((x) => x.regeln.map((r) => ({ r, x })))
      .find(({ r, x }) => [].concat(r.ref || [], r.nach || [], r.vor || []).includes(id) && !regelOk(r, x.id, ordnung));
    out[id] = {
      richtig: false,
      text: fremd ? fremdText(fremd.r, fremd.x)
        : `Diese Karte steht noch nicht an ihrem Platz. Sie gehört weiter nach ${soll.indexOf(id) < ordnung.indexOf(id) ? 'vorn' : 'hinten'}.`,
    };
  }
  return out;
}

// Verbindungen für die Lösung: Pronomen → Bezugswort, Verknüpfungswort → Satz davor, Zeitangabe → früherer Satz.
// Mehrere Wörter zwischen denselben Karten werden zusammengefasst.
export function verbindungen(karten) {
  const out = [];
  karten.forEach((x, i) => {
    for (const r of x.regeln) {
      if (!['K2', 'K3', 'K4'].includes(r.k) || (r.k === 'K4' && !r.nach)) continue;
      const refs = [].concat(r.ref || r.nach);
      const nach = karten.findIndex((y) => y.id === refs[refs.length - 1]);
      const da = out.find((v) => v.von === i && v.nach === nach);
      if (da) da.woerter.push(r.wort);
      else out.push({ von: i, nach, woerter: [r.wort] });
    }
  });
  return out;
}

// Das Signalwort in einer Karte finden (ganzes Wort, erst genau, dann ohne Groß/klein)
export function wortStelle(text, wort) {
  const re = (fl) => new RegExp(`(^|[^\\p{L}])(${wort.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^\\p{L}]|$)`, `u${fl}`);
  const m = text.match(re('')) || text.match(re('i'));
  if (!m) return null;
  const i = m.index + m[1].length;
  return [i, i + m[2].length];
}
