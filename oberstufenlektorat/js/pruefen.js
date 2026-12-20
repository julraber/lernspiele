// Antworten prüfen: Auswahl und offene Eingabe
//
// Offene Eingabe in dieser Reihenfolge:
//   1. normalisieren (Groß-/Kleinschreibung, Leerzeichen, Satzzeichen, ß = ss)
//   2. in den Listen suchen: richtig, möglich, bekannte Fehler
//   3. Tippfehler: ein bis zwei Buchstaben neben einer bekannten Antwort → „Meintest du …?“
//   4. Wortart (Teil A): keine Präposition → Hinweis, neuer Versuch
//      bekannte Präposition, aber nicht in der Liste → falsch, „passt nicht zu …“
//   5. Verbform (Teil B): nicht die er/sie/es-Form → Hinweis, neuer Versuch
//   6. sonst unbekannt: Musterlösung zum Vergleichen, keine Punkte, kein Fehler

export const PUNKTE = { richtig: 2, moeglich: 1, fehler: 0, unbekannt: 0 };

export const norm = (s) => String(s ?? '')
  .normalize('NFC')
  .toLowerCase()
  .replace(/ß/g, 'ss')
  .replace(/[.,;:!?„“”"‚‘’'»«()]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

// Präpositionen (ohne Verschmelzungen wie „vom“ oder „zum“, damit diese als Tippfehler erkannt werden)
export const PRAEPOSITIONEN = new Set([
  'ab', 'abseits', 'abzüglich', 'an', 'angesichts', 'anhand', 'anlässlich', 'anstatt', 'anstelle', 'auf', 'aufgrund',
  'aus', 'ausser', 'ausserhalb', 'bei', 'betreffs', 'bezüglich', 'binnen', 'bis', 'dank', 'durch', 'entgegen',
  'entlang', 'entsprechend', 'für', 'gegen', 'gegenüber', 'gemäss', 'hinsichtlich', 'hinter', 'in', 'infolge',
  'inmitten', 'innerhalb', 'jenseits', 'kraft', 'längs', 'laut', 'mangels', 'mit', 'mithilfe', 'mittels', 'nach',
  'nahe', 'neben', 'nebst', 'oberhalb', 'ohne', 'per', 'pro', 'samt', 'seit', 'seitens', 'statt', 'trotz', 'über',
  'um', 'ungeachtet', 'unter', 'unterhalb', 'unweit', 'via', 'von', 'vonseiten', 'vor', 'während', 'wegen', 'wider',
  'zu', 'zufolge', 'zugunsten', 'zuliebe', 'zuzüglich', 'zwecks', 'zwischen', 'gen', 'ob',
]);

export function abstand(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let vor = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const jetzt = [i];
    for (let j = 1; j <= n; j++) {
      jetzt[j] = Math.min(vor[j] + 1, jetzt[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vor = jetzt;
  }
  return vor[n];
}

// Alle bekannten Antworten einer Aufgabe mit Bewertung, richtige zuerst
export function bekannte(aufgabe) {
  const liste = [];
  for (const w of aufgabe.richtig) liste.push({ wort: w, stufe: 'richtig', text: '' });
  for (const [w, t] of Object.entries(aufgabe.moeglich || {})) liste.push({ wort: w, stufe: 'moeglich', text: t });
  for (const [w, t] of Object.entries(aufgabe.fehler || {})) liste.push({ wort: w, stufe: 'fehler', text: t });
  return liste;
}

// Optionen für die Auswahl: erste richtige, alle möglichen, alle Fehler
export function optionen(aufgabe) {
  return [aufgabe.richtig[0], ...Object.keys(aufgabe.moeglich || {}), ...Object.keys(aufgabe.fehler || {})];
}

export function bewerteAuswahl(aufgabe, wahl) {
  const treffer = bekannte(aufgabe).find((b) => b.wort === wahl);
  return treffer ? { ...treffer, eingabe: wahl } : { stufe: 'unbekannt', wort: wahl, eingabe: wahl, text: '' };
}

// Ergebnis der offenen Eingabe.
// stufe: richtig | moeglich | fehler | unbekannt  → Aufgabe ist bearbeitet
//        leer | tippfehler | wortart | form        → noch einmal eingeben (keine Wertung)
// sammeln: true = Antwort steht in keiner Liste und soll anonym gemeldet werden
export function bewerteOffen(aufgabe, eingabe, { ohneTippfehler = false } = {}) {
  const w = norm(eingabe);
  if (!w) return { stufe: 'leer', text: 'Trag zuerst ein Wort ein.' };

  const liste = bekannte(aufgabe);
  const treffer = liste.find((b) => norm(b.wort) === w);
  if (treffer) return { ...treffer, eingabe };

  const istPraep = PRAEPOSITIONEN.has(w);
  const formHinweis = { stufe: 'form', eingabe, sammeln: true, text: `Achte auf die Form: ${aufgabe.form}.` };

  // Teil B: Infinitiv („treffen“) oder mehrere Wörter gleich als Formfehler melden,
  // sonst würde die Tippfehlerprüfung die Lösung verraten („führen“ → „führt“)
  if (aufgabe.teil === 'b' && aufgabe.form && (w.includes(' ') || /(en|ern|eln)$/.test(w))) return formHinweis;

  // 3. Tippfehler
  if (!ohneTippfehler && !(aufgabe.teil === 'a' && istPraep)) {
    let best = null;
    for (const b of liste) {
      const d = abstand(w, norm(b.wort));
      const grenze = Math.min(w.length, norm(b.wort).length) <= 3 ? 1 : 2;
      if (d <= grenze && (!best || d < best.d)) best = { d, wort: b.wort };
    }
    if (best) return { stufe: 'tippfehler', vorschlag: best.wort, eingabe };
  }

  // 4. Wortart in Teil A
  if (aufgabe.teil === 'a') {
    if (!istPraep) {
      return { stufe: 'wortart', eingabe, sammeln: true, text: 'Hier wird eine Präposition gesucht, also ein Wort wie „auf“, „mit“ oder „von“.' };
    }
    return { stufe: 'fehler', eingabe, sammeln: true, text: `Diese Präposition passt nicht zu „${aufgabe.bezug}“.` };
  }

  // 5. Verbform in Teil B
  if (aufgabe.teil === 'b' && aufgabe.form) {
    if (!/t$/.test(w)) return formHinweis;
  }

  // 6. unbekannt
  return { stufe: 'unbekannt', eingabe, sammeln: true, text: '' };
}

// Satz mit eingesetzter Antwort. „räumt … ein“ füllt zwei Lücken.
export function satzTeile(satz) {
  return satz.split('___');
}
export function fuellung(antwort, luecken) {
  const teile = String(antwort).split(' … ');
  return Array.from({ length: luecken }, (_, i) => teile[i] ?? '');
}
