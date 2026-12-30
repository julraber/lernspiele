export const groups = [
  [
    'Inhalte',
    {
      funktion: 'Funktionen der drei Modi',
      eins: 'Konjunktiv I',
      zwei: 'Konjunktiv II',
      rede: 'Indirekte Rede',
      ersatz: 'Ersatzformen',
    },
  ],
  ['Zeiten', { jetzt: 'Gegenwart', vor: 'Vergangenheit', nach: 'Futur I (Konjunktiv I)' }],
  ['Formen', { aktiv: 'Aktiv', passiv: 'Vorgangspassiv', wechsel: 'Umformungen zwischen Aktiv und Passiv' }],
  [
    'Zusatzrunde nach 100 %',
    {
      extra: 'Expertenlabor',
      futur: 'Futur II (Konjunktiv I)',
      komplex: 'Passiv im Expertenlabor',
      transfer: 'Umformungen im Expertenlabor',
    },
  ],
  ['Lernhilfen', { adapt: 'Fehlerschwerpunkte häufiger üben', hilfe: 'Handbuch erlauben' }],
];
export const keys = groups.flatMap(([, g]) => Object.keys(g));
export const standard = Object.fromEntries(keys.map((k) => [k, k !== 'wechsel']));
export const profiles = {
  Grundlagen: { ...standard, vor: false, nach: false, passiv: false, ersatz: false },
  Standard: standard,
  Fortgeschritten: { ...standard, wechsel: true },
};
