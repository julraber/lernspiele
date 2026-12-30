// Gezielte Personenwechsel. Die Pronomen sind Teil des Satzrahmens.
const items = [
  [
    'a',
    'sein',
    '„Du bist heute für die Beleuchtung in der Aula zuständig.“',
    'Mia sagt, du ___ heute für die Beleuchtung in der Aula zuständig.',
    'seiest',
    'seist',
  ],
  [
    'a',
    'haben',
    '„Ihr habt für den Versuch noch zehn Minuten Zeit.“',
    'Lea sagt, ihr ___ für den Versuch noch zehn Minuten Zeit.',
    'habet',
  ],
  [
    'a',
    'können',
    '„Ich kann dem Team bei der Suche nach dem Fehler helfen.“',
    'Tom erklärt, er ___ dem Team bei der Suche nach dem Fehler helfen.',
    'könne',
  ],
  [
    'a',
    'müssen',
    '„Ich muss vor dem Start noch den Druck im Kessel prüfen.“',
    'Ali sagt, er ___ vor dem Start noch den Druck im Kessel prüfen.',
    'müsse',
  ],
  [
    'a',
    'dürfen',
    '„Du darfst mit dem Schlüssel die Seitentür öffnen.“',
    'Sie meint, du ___ mit dem Schlüssel die Seitentür öffnen.',
    'dürfest',
  ],
  [
    'b',
    'bringen',
    '„Du hast mir gestern die Pläne ins Büro gebracht.“',
    'Lea erzählt, du ___ ihr gestern die Pläne ins Büro ___.',
    'habest gebracht',
  ],
  [
    'b',
    'fahren',
    '„Ihr seid trotz des Regens zum Stausee gefahren.“',
    'Emil berichtet, ihr ___ trotz des Regens zum Stausee ___.',
    'seiet gefahren',
  ],
  [
    'c',
    'geben',
    '„Du wirst der Gruppe nach der Pause eine Führung geben.“',
    'Jana sagt, du ___ der Gruppe nach der Pause eine Führung ___.',
    'werdest geben',
  ],
  ['d', 'sein', 'Wunsch', 'Wenn wir doch schon am anderen Ufer ___!', 'wären'],
  ['d', 'können', 'Höfliche Bitte', '___ ihr uns beim Tragen der schweren Kisten helfen?', 'könntet'],
  [
    'd',
    'haben',
    'Gedachte Bedingung',
    'Mit einem größeren Akku ___ wir genug Strom für die Nacht.',
    'hätten',
  ],
  ['d', 'dürfen', 'Höfliche Bitte', '___ ich dir eine Frage zur neuen Anlage stellen?', 'dürfte'],
  ['d', 'müssen', 'Gedachte Bedingung', 'Ohne den Plan ___ du jeden Anschluss einzeln prüfen.', 'müsstest'],
  [
    'd',
    'wollen',
    'Gedachte Bedingung',
    'Wenn ihr wirklich ___, könntet ihr das Modell selbst bauen.',
    'wolltet',
  ],
  ['d', 'sollen', 'Rat', 'Du ___ dem Hausmeister den Defekt am Tor melden.', 'solltest'],
  [
    'e',
    'geben',
    'Verpasste Gelegenheit',
    'Mit mehr Zeit ___ ich dem Team eine zweite Chance ___.',
    'hätte gegeben',
  ],
  [
    'e',
    'kommen',
    'Gedachte Vergangenheit',
    'Ohne den Stau ___ ihr noch rechtzeitig zur Vorstellung ___.',
    'wärt gekommen',
    'wäret gekommen',
  ],
  [
    'e',
    'lesen',
    'Gedachte Vergangenheit',
    'Mit einer Lampe ___ du die Inschrift an der Wand ___.',
    'hättest gelesen',
  ],
  [
    'e',
    'finden',
    'Gedachte Vergangenheit',
    'Ohne den Hinweis ___ wir den Schalter hinter der Tür nie ___.',
    'hätten gefunden',
  ],
];
export function personen(o, zeit, add) {
  if (!o.aktiv) return;
  for (const [t, v, sentence, target, answer, alt] of items) {
    const one = 'abc'.includes(t);
    if (one ? !(o.eins && o.rede) : !o.zwei) continue;
    if (!o[{ a: 'jetzt', b: 'vor', c: 'nach', d: 'jetzt', e: 'vor' }[t]]) continue;
    const title = zeit[t] + ' · Aktiv';
    add(t + 'a', title, {
      v,
      sentence,
      target,
      answer,
      alt,
      personal: true,
      prompt:
        'Ergänze die fehlenden Verbteile. Verwende den ' +
        title.replace(' · ', ' (').replace(' · ', ') im ') +
        '.',
      tip: {
        a:
          v === 'sein'
            ? 'Bilde den Konjunktiv I von „sein“ für „du“. Der Stamm lautet „sei“.'
            : v === 'haben'
              ? 'Verbinde den Stamm „hab“ mit der Endung „-et“ für „ihr“.'
              : v === 'dürfen'
                ? 'Bilde den Konjunktiv I für „du“ mit der Endung „-est“.'
                : 'Bilde den Konjunktiv I für „er“ mit der Endung „-e“. Der Umlaut bleibt erhalten.',
        b:
          v === 'fahren'
            ? 'Bilde das Perfekt für „ihr“ („seiet“ + Partizip II).'
            : 'Bilde das Perfekt für „du“ („habest“ + Partizip II).',
        c: 'Bilde das Futur I für „du“ („werdest“ + Infinitiv).',
        d: 'Achte auf das Subjekt. Setze „' + v + '“ in die passende Person im Konjunktiv II der Gegenwart.',
        e: 'Bilde die Vergangenheit („' + answer.split(' ')[0] + '“ + Partizip II).',
      }[t],
    });
  }
}
