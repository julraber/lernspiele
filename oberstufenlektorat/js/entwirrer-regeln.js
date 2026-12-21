// Satz-Entwirrer: Schnitte bewerten, neue Sätze zusammensetzen, Punkte berechnen (ohne Oberfläche, mit node prüfbar)
//
// Ein Satz besteht aus Teilen. Vor jedem Teil außer dem ersten steht ein Komma, also eine Schnittstelle:
//   { id, text, schnitt: { s: 'r' | 'm' | 'f', n: 'N1'…'N5', erkl, verb, paar } }
// Ein Einschub ist ein Teil mit { einschub: { s, erkl, ersatz } }. Sein zweites Komma steht vor dem folgenden Teil (nachEinschub).
// Wird er herausgelöst, steht er als eigener Satz vorn, und ersatz ersetzt den Hauptsatz-Anfang (Teil davor + Teil danach).

export const REGELN = {
  N1: ({ teil, verb }) => `‚${teil}‘ ergänzt das Verb ‚${verb}‘. Ohne diesen Teil bliebe der Satz davor unvollständig. Hier darf nicht geschnitten werden.`,
  N2: ({ paar }) => `Hier würdest du ‚${paar}‘ auseinanderreißen. Beide Teile gehören zusammen. Getrennt stünde der erste Teil ohne seinen Partner da.`,
  N3: () => 'Ein kurzer Relativsatz direkt hinter seinem Bezugswort ist gut lesbar und darf bleiben. Ein eigener Satz ist aber auch möglich.',
  N4: () => 'Hier beginnt eine neue Aussage. Das ist ein guter Ort für einen Schnitt. Weiterführende Nebensätze mit was, weshalb, wodurch oder wo lassen sich fast immer als eigener Satz abtrennen.',
  N5: () => 'Mit ‚und‘ beginnt hier eine neue Handlung. Ein eigener Satz macht das übersichtlicher. Er braucht dann ein eigenes Subjekt.',
  U1: ({ wort }) => `Ein Satz, der mit ‚${wort}‘ beginnt, ist ein Nebensatz und kann nicht allein stehen. Mach daraus einen Hauptsatz: ein Wort wie ‚das‘, ‚dort‘ oder ‚deshalb‘ an den Anfang, das Verb an die zweite Stelle.`,
  U2: () => 'Beim Umbau zum Hauptsatz wandert das konjugierte Verb von hinten (rechte Satzklammer) an die zweite Stelle (linke Satzklammer). Hier steht es noch am Ende, wie im Nebensatz.',
  U3: ({ wort }) => `‚${wort}‘ als Pronomen am Satzanfang klingt mündlich und wirkt wie ein Relativsatz. Nimm ‚er/sie/es‘, ‚dieser/diese/dieses‘ oder das Nomen.`,
  U4: () => 'Ohne Subjekt ist das kein vollständiger Satz. Ein abgetrennter Satz braucht ein eigenes Subjekt. Ein ‚und‘ am Anfang ersetzt es nicht.',
  U5: ({ wort }) => `‚${wort}‘ könnte sich jetzt auf mehrere Wörter beziehen. Nenne das gemeinte Nomen. Durch die neue Satzgrenze ist der Zusammenhang verloren gegangen, der den Bezug vorher klar gemacht hat.`,
};

const ersteWort = (text) => text.replace(/^…\s*,?\s*/, '').split(/\s+/)[0].replace(/[,.]$/, '');

// Rückmeldung zu einer Schnittstelle
export function schnittText(teil) {
  const sch = teil.einschub || teil.schnitt;
  const regel = sch.n ? REGELN[sch.n]({ teil: teil.text, verb: sch.verb, paar: sch.paar }) : '';
  return [regel, sch.erkl].filter(Boolean).join(' ');
}

// Rückmeldung zu einer Umbau-Option
export function optionText(o) {
  const wort = o.fuell || (o.u === 'U1' ? ersteWort(o.text).toLowerCase() : ersteWort(o.text));
  const regel = o.u ? REGELN[o.u]({ wort }) : '';
  return [regel, o.erkl].filter(Boolean).join(' ');
}

// Aus „Diese machen ihm ständig Vorschriften, …“ wird der Text, der im neuen Satz steht
export const neuText = (text) => text.replace(/^…\s*/, '').replace(/,?\s*…$/, '').replace(/\.$/, '');

// ---------- Schnittstellen
// Liste der Stellen, an denen geschnitten werden kann; ein Einschub zählt als eine Stelle
export function schnittstellen(a) {
  return a.teile.filter((t) => t.einschub || t.schnitt).map((t) => ({ id: t.id, s: (t.einschub || t.schnitt).s, einschub: !!t.einschub, teil: t }));
}

// Bewertet die Schnitte der Schüler. roh: Menge der Teil-ids, vor denen geschnitten wurde (bei Einschüben die id des Einschubs).
// Ergebnis: endgültige Schnitte (✔ ergänzt, ✘ zurückgenommen, Bedingungen erfüllt), eine Zeile je Stelle, Hinweise zu Bedingungen, Punkte.
export function bewerteSchnitte(a, roh) {
  const final = new Set();
  const zeilen = schnittstellen(a).map((p) => {
    const geschnitten = roh.has(p.id);
    let ergebnis;
    let punkt;
    if (p.s === 'r') {
      punkt = geschnitten ? 1 : 0;
      ergebnis = geschnitten ? 'geschnitten' : 'ergaenzt';
      final.add(p.id);
    } else if (p.s === 'm') {
      punkt = 1;
      ergebnis = geschnitten ? 'geschnitten' : 'nicht';
      if (geschnitten) final.add(p.id);
    } else {
      punkt = geschnitten ? 0 : 1;
      ergebnis = geschnitten ? 'zurueck' : 'nicht';
    }
    return { ...p, geschnitten, ergebnis, punkt, text: schnittText(p.teil) };
  });
  const hinweise = [];
  for (const b of a.bedingungen || []) {
    if (roh.has(b.wenn) && !roh.has(b.dann)) hinweise.push(b.erkl);
    if (final.has(b.wenn)) final.add(b.dann);
  }
  return { final, zeilen, hinweise, punkte: zeilen.reduce((s, z) => s + z.punkt, 0), max: zeilen.length };
}

// ---------- Umbau
// Reihenfolge: herausgelöster Einschub zuerst (er steht vorn), dann die Schnitte von vorn nach hinten
export function umbauSchritte(a, final) {
  const ein = a.teile.filter((t) => t.einschub && final.has(t.id)).map((t) => t.id);
  const rest = a.teile.filter((t) => t.schnitt && final.has(t.id)).map((t) => t.id);
  return [...ein, ...rest];
}

// Optionen eines Umbaus; manche hängen davon ab, ob an einer anderen Stelle geschnitten wurde
export function optionenFuer(a, id, final) {
  const u = a.umbau[id];
  if (Array.isArray(u)) return u;
  return final.has(u.wenn) ? u.ja : u.nein;
}

// Text, der für einen Umbau eingesetzt wird: die gewählte Fassung, wenn sie richtig war, sonst die erste richtige
export function eingesetzt(a, id, final, gewaehlt) {
  const opts = optionenFuer(a, id, final);
  const o = gewaehlt && gewaehlt.s === 'r' ? gewaehlt : opts.find((x) => x.s === 'r');
  return neuText(o.text);
}

// Setzt den Text aus den Teilen zusammen. ersatz: id → Text des neuen Satzes (fehlt er, steht der Original-Teilsatz da).
// Ergebnis: Liste von Sätzen, jeder als Liste von Stücken { text, id } (id = Umbau, zu dem das Stück gehört)
export function saetze(a, final, ersatz = {}) {
  const out = [];
  let satz = null;
  const t = a.teile;
  const einschub = t.find((x) => x.einschub);
  const herausgeloest = einschub && final.has(einschub.id);
  if (herausgeloest) out.push([{ text: ersatz[einschub.id] ?? einschub.text, id: einschub.id, offen: !(einschub.id in ersatz) }]);
  const umfasst = new Set();
  for (let i = 0; i < t.length; i++) {
    const p = t[i];
    if (umfasst.has(p.id)) continue;
    if (i === 0) {
      satz = [{ text: herausgeloest ? einschub.einschub.ersatz : p.text }];
      continue;
    }
    if (p.einschub || (p.nachEinschub && herausgeloest)) {
      if (!herausgeloest) satz.push({ text: `, ${p.text}` });
      continue;
    }
    if (p.nachEinschub) {
      satz.push({ text: `, ${p.text}` });
      continue;
    }
    if (final.has(p.id)) {
      out.push(satz);
      const hat = p.id in ersatz;
      satz = [{ text: hat ? ersatz[p.id] : p.text, id: p.id, offen: !hat }];
      if (hat) for (const x of a.umfasst?.[p.id] || []) umfasst.add(x);
    } else {
      satz.push({ text: `, ${p.text}` });
    }
  }
  out.push(satz);
  return out;
}

// Sätze als fertiger Text (mit Punkt am Satzende)
export const satzText = (s) => `${s.map((x) => x.text).join('')}.`;
export const text = (liste) => liste.map(satzText).join(' ');

export const woerter = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}₂\-]*/gu) || []).length;

// Vergleich: „Vorher: 1 Satz mit 41 Wörtern. Nachher: 3 Sätze, längster Satz 17 Wörter.“
export function vergleich(a, liste) {
  const vorher = woerter(a.satz);
  const laengen = liste.map((s) => woerter(satzText(s)));
  return { vorher, anzahl: liste.length, laengster: Math.max(...laengen) };
}

// ---------- Punkte
export const WERT = { r: 1, m: 0.5, f: 0 };
export const halb = (x) => Math.round(x * 2) / 2;

// Punkte einer Schnippel-Aufgabe: Schnitte je 1 Punkt, dazu der Umbau.
// Der Umbau zählt so viele Punkte, wie die Musterlösung neue Sätze hat; wer mehr oder weniger schneidet, bekommt den Anteil richtiger Umbauten.
export const umbauMax = (a) => umbauSchritte(a, new Set(a.muster)).length;
export const maxSchnippeln = (a) => schnittstellen(a).length + umbauMax(a);

export function punkteSchnippeln(a, schnittPunkte, umbauWerte) {
  const anteil = umbauWerte.length ? umbauWerte.reduce((s, w) => s + WERT[w], 0) / umbauWerte.length : 1;
  const punkte = schnittPunkte + halb(anteil * umbauMax(a));
  const max = maxSchnippeln(a);
  return { punkte, max, stufe: punkte === max ? 'richtig' : punkte >= max / 2 ? 'moeglich' : 'fehler' };
}
