// Rechenregeln: Aus den getroffenen Entscheidungen ergibt sich der ganze Verlauf.
// Es gibt keinen Zufall. Wer gleich entscheidet, bekommt das gleiche Ergebnis.
// Dieses Modul braucht kein Browserfenster, damit werkzeuge/pruefen.mjs alle Verläufe durchrechnen kann.
//
// - Folgen vom Vortag werden am Morgen verrechnet, vor der neuen Entscheidung.
// - Prozentuale Verluste beziehen sich auf den aktuellen Stand und werden auf 10 gerundet.
// - An Tag 7 kommt erst der Gewinn dazu, dann wird der Verlust abgezogen.

import { ENTSCHEIDUNGEN, TAGE, FOLGEN, EMPFEHLUNG_PRO_PUNKT, SUCHBILD, BEREICHE, TITEL, TITEL_GRENZE, LABOR } from './inhalte.js';

export const REIHENFOLGE = TAGE.flatMap((t) => t.entscheidungen);
export const runde10 = (x) => Math.round(x / 10) * 10;

export function suchbildPunkte(anzahl) {
  if (anzahl >= 5) return 2;
  if (anzahl >= 3) return 1;
  return 0;
}

// Variante von Tag 5 hängt von der Werbeanfrage ab
export function variante5(ent) {
  if (ent.t3a === 'ohne') return { v: 'A', anteil: 0.4, art: 'ohne' };
  if (ent.t3a === 'ad') return { v: 'A', anteil: 0.2, art: 'ad' };
  return { v: 'B' };
}

// Die Optionen einer Entscheidung, an Tag 5 je nach Variante
export function optionen(id, ent) {
  const e = ENTSCHEIDUNGEN[id];
  if (e.varianten) return e.varianten[variante5(ent).v].optionen;
  return e.optionen || [];
}

export function option(id, wahl, ent) {
  return optionen(id, ent).find((o) => o.id === wahl) || null;
}

// Text oder Wert für das gewählte Thema
export function t(wert, thema) {
  if (wert && typeof wert === 'object' && !Array.isArray(wert) && ('backen' in wert)) return wert[thema] ?? wert.backen;
  return wert;
}

function suchbildAnzahl(wert) {
  if (Array.isArray(wert)) {
    const ids = new Set(SUCHBILD.funde.map((f) => f.id));
    return wert.filter((w) => ids.has(w)).length;
  }
  return Number(wert) || 0;
}

/*
  simuliere(ent, { bis }) rechnet alle getroffenen Entscheidungen der Reihe nach durch, höchstens bis zum Tag „bis“.
  Fehlt eine Entscheidung, hört die Rechnung dort auf (die Folgen am Morgen dieses Tages sind schon verrechnet).

  Ergebnis:
    follower        aktueller Stand
    fairness        { ehrlichkeit, ruecksicht, verantwortung }
    summe           Fairness insgesamt
    ereignisse      Liste aller Veränderungen: { tag, art: 'folge' | 'entscheidung' | 'verlust', id, delta, stand, f, bereich, wahl }
    tage            Stand am Ende jedes fertigen Tages: [{ tag, follower, fairness }]
    offen           Kennung der nächsten offenen Entscheidung oder null
    tag             Tag der nächsten offenen Entscheidung (8, wenn alles entschieden ist)
    verlust5        Verlust durch den Shitstorm (0 in Variante B)
*/
export function simuliere(ent = {}, { bis = 7 } = {}) {
  let follower = 0;
  const fairness = { ehrlichkeit: 0, ruecksicht: 0, verantwortung: 0 };
  const ereignisse = [];
  const tage = [];
  let verlust5 = 0;
  let offen = null;
  let offenTag = 8;

  const buche = (e) => {
    follower += e.delta;
    e.stand = follower;
    ereignisse.push(e);
  };
  const summe = () => fairness.ehrlichkeit + fairness.ruecksicht + fairness.verantwortung;

  for (const tag of TAGE) {
    const n = tag.nr;
    // Folgen eines Tages erst zeigen, wenn dieser Tag erreicht ist
    if (n > bis) {
      offen = tag.entscheidungen.find((id) => ent[id] === undefined || ent[id] === null) || null;
      offenTag = offen ? n : 8;
      break;
    }

    // Folgen am Morgen
    if (n === 2 && ent.t1 === 'einfach') buche({ tag: n, art: 'folge', id: 'mila', delta: FOLGEN.mila.delta });
    if (n === 3 && ent.t2 === 'uebertrieben') buche({ tag: n, art: 'folge', id: 'enttaeuscht', delta: FOLGEN.enttaeuscht.delta });
    if (n === 5 && ent.t4a === 'mitmachen') buche({ tag: n, art: 'folge', id: 'gesperrt', delta: FOLGEN.gesperrt.delta });
    if (n === 5) {
      const v = variante5(ent);
      if (v.v === 'A') {
        verlust5 = runde10(follower * v.anteil);
        buche({ tag: n, art: 'folge', id: 'aufgedeckt', variante: v.art, delta: -verlust5 });
      }
    }
    if (n === 6) buche({ tag: n, art: 'folge', id: 'empfehlung', delta: summe() * EMPFEHLUNG_PRO_PUNKT, punkte: summe() });

    // Entscheidungen des Tages
    for (const id of tag.entscheidungen) {
      const wahl = ent[id];
      if (wahl === undefined || wahl === null) {
        offen = id;
        offenTag = n;
        break;
      }
      const e = ENTSCHEIDUNGEN[id];
      if (e.suchbild) {
        const anzahl = suchbildAnzahl(wahl);
        const f = suchbildPunkte(anzahl);
        fairness[e.bereich] += f;
        buche({ tag: n, art: 'entscheidung', id, wahl: anzahl, delta: e.follower, f, bereich: e.bereich });
        continue;
      }
      const o = option(id, wahl, ent);
      if (!o) {
        offen = id;
        offenTag = n;
        break;
      }
      let delta = o.follower;
      if (delta === 'haelfte') delta = runde10(verlust5 / 2);
      fairness[e.bereich] += o.f;
      buche({ tag: n, art: 'entscheidung', id, wahl, delta, f: o.f, bereich: e.bereich });
      if (o.verlust) {
        buche({ tag: n, art: 'verlust', id, wahl, delta: -runde10(follower * o.verlust), anteil: o.verlust });
      }
    }
    if (offen) break;
    tage.push({ tag: n, follower, fairness: summe() });
  }

  return {
    follower,
    fairness: { ...fairness },
    summe: summe(),
    ereignisse,
    tage,
    offen,
    tag: offenTag,
    verlust5,
  };
}

// Follower-Veränderung eines Tages (für die Anzeige „heute“)
export function tagesDelta(ergebnis, tag) {
  return ergebnis.ereignisse.filter((e) => e.tag === tag).reduce((s, e) => s + e.delta, 0);
}

// ---------- Bilanz

// Welche Entscheidung eine Folge am Morgen ausgelöst hat
export const FOLGE_VON = { mila: 't1', enttaeuscht: 't2', aufgedeckt: 't3a', gesperrt: 't4a' };

// Bei einer nicht beendeten Woche werden die Punkte auf 20 hochgerechnet
export function titel(follower, summe, moeglich = 20) {
  const punkte = moeglich > 0 ? Math.round((summe * 20) / moeglich) : 0;
  const zeile = TITEL.find((z) => punkte >= z.ab) || TITEL[TITEL.length - 1];
  return follower >= TITEL_GRENZE ? zeile.ab1000 : zeile.unter1000;
}

// Bereiche nach Anteil der erreichten Punkte; bei Gleichstand gilt die Reihenfolge in BEREICHE
function anteile(r) {
  return Object.entries(BEREICHE).map(([k, b]) => ({ k, wert: r.fairness[k], max: b.max, anteil: r.fairness[k] / b.max }));
}

/* Stärke: die fairste Entscheidung aus dem stärksten Bereich.
   Gibt { bereich, ev } zurück oder null, wenn es noch keinen Punkt gibt. */
export function staerke(r) {
  const liste = anteile(r).filter((a) => a.wert > 0);
  if (!liste.length) return null;
  const besterAnteil = Math.max(...liste.map((a) => a.anteil));
  const kandidaten = liste.filter((a) => a.anteil === besterAnteil).map((a) => a.k);
  // fairste Entscheidung in diesen Bereichen, bei Gleichstand die spätere (sie war meist schwerer)
  let best = null;
  for (const ev of r.ereignisse) {
    if (ev.art !== 'entscheidung' || !kandidaten.includes(ev.bereich) || !ev.f) continue;
    if (!best || ev.f >= best.f) best = ev;
  }
  return best ? { bereich: best.bereich, ev: best } : null;
}

/* Nächster Schritt: der schwächste Bereich, der noch nicht voll ist.
   Nur Bereiche zählen, in denen schon entschieden wurde. null bei voller Punktzahl. */
export function schwaeche(r) {
  const gespielt = new Set(r.ereignisse.filter((e) => e.art === 'entscheidung').map((e) => e.bereich));
  const moeglich = {};
  for (const e of r.ereignisse) if (e.art === 'entscheidung') moeglich[e.bereich] = (moeglich[e.bereich] || 0) + 2;
  const liste = Object.keys(BEREICHE)
    .filter((k) => gespielt.has(k) && r.fairness[k] < moeglich[k])
    .map((k) => ({ k, anteil: r.fairness[k] / moeglich[k] }));
  if (!liste.length) return null;
  liste.sort((a, b) => a.anteil - b.anteil);
  return liste[0].k;
}

// Entscheidungen mit 0 Punkten, die keinen einzigen Follower gekostet haben
export function ohneStrafe(r) {
  const bestraft = new Set();
  for (const e of r.ereignisse) {
    if (e.art === 'folge' && FOLGE_VON[e.id] && e.delta < 0) bestraft.add(FOLGE_VON[e.id]);
    if (e.art === 'verlust') bestraft.add(e.id);
  }
  return r.ereignisse.filter((e) => e.art === 'entscheidung' && e.f === 0 && !bestraft.has(e.id));
}

// Höchstmögliche Punkte der bisher getroffenen Entscheidungen
export function punkteMoeglich(r) {
  return r.ereignisse.filter((e) => e.art === 'entscheidung').length * 2;
}

// ---------- Zeitreise

/* Ändert eine Entscheidung und lässt alle anderen stehen.
   Wechselt dadurch die Variante von Tag 5, wird dort die Antwort mit gleich vielen Fairness-Punkten genommen.
   Ergebnis: { ent, angepasst: null | { id: 't5', von, zu } } */
export function zeitreise(ent, id, wahl) {
  const neu = { ...ent, [id]: wahl };
  let angepasst = null;
  if (id !== 't5' && ent.t5 !== undefined && variante5(ent).v !== variante5(neu).v) {
    const alt = option('t5', ent.t5, ent);
    const passend = optionen('t5', neu).find((o) => o.f === alt.f);
    neu.t5 = passend.id;
    angepasst = { id: 't5', von: alt, zu: passend };
  }
  return { ent: neu, angepasst };
}

// Punkte der Zimmertour als Wahl für die Zeitreise (0, 3 oder 6 Funde)
export function suchbildStufe(wert) {
  const n = suchbildAnzahl(wert);
  if (n >= 5) return 6;
  if (n >= 3) return 3;
  return 0;
}

// ---------- Algorithmus-Labor

export function punkteBeitrag(b, regler) {
  return LABOR.regler.reduce((s, r) => s + (regler[r.id] || 0) * b.werte[r.id], 0);
}

// Feed sortiert nach Punkten; bei Gleichstand bleibt die Reihenfolge aus inhalte.js
export function laborFeed(regler) {
  return LABOR.beitraege
    .map((b, i) => ({ b, i, punkte: punkteBeitrag(b, regler) }))
    .sort((x, y) => y.punkte - x.punkte || x.i - y.i)
    .map((x) => x.b);
}

/* Wie geht es einer Testperson mit den ersten Beiträgen?
   zufrieden: etwas, das sie mag, und nichts, was sie stört; genervt: etwas stört; sonst fehlt etwas. */
export function laborStimme(person, feed) {
  const oben = feed.slice(0, LABOR.sichtbar);
  const stoert = oben.find((b) => person.stoert.includes(b.art));
  if (stoert) return { stimmung: 'genervt', beitrag: stoert, text: person.genervt[stoert.art] };
  const mag = oben.find((b) => person.mag.includes(b.art));
  if (mag) return { stimmung: 'zufrieden', beitrag: mag, text: person.zufrieden };
  return { stimmung: 'fehlt', beitrag: null, text: person.fehlt };
}

// Aufmerksamkeit der ersten Beiträge: Streit zählt dreifach, Neues doppelt
export function aufmerksamkeit(feed) {
  return feed.slice(0, LABOR.sichtbar).reduce((s, b) => s + b.werte.streit * 3 + b.werte.neu * 2, 0);
}
