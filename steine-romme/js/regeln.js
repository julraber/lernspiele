// Regeln von SteineRommé. Reine Funktionen ohne Oberfläche.
// Dieselbe Datei läuft im Browser und auf dem Server (functions/api/steine-romme).
//
// Ein Stein ist eine Zahl: Satz * 52 + Farbe * 13 + (Ziffer - 1). Joker beginnen bei 200.

export const FARBEN = ['schwarz', 'rot', 'blau', 'gelb'];
export const JOKER_AB = 200;
export const JOKER_PUNKTE = 25;
export const ERSTE_PUNKTE = 30;
export const START_STEINE = 14;
export const STRAFSTEINE = 3;
export const ZUGZEIT_MS = 2 * 60 * 1000;
export const MAX_SPIELER = 4;

export const istJoker = (id) => id >= JOKER_AB;
export const farbe = (id) => (istJoker(id) ? -1 : Math.floor((id % 52) / 13));
export const zahl = (id) => (istJoker(id) ? 0 : (id % 13) + 1);
export const handPunkte = (hand) => hand.reduce((s, id) => s + (istJoker(id) ? JOKER_PUNKTE : zahl(id)), 0);
export const steinName = (id) => (istJoker(id) ? 'Joker' : `${FARBEN[farbe(id)]} ${zahl(id)}`);

// 106 Steine: jede Ziffer in jeder Farbe zweimal, dazu 2 Joker
export const alleSteine = () => [...Array.from({ length: 104 }, (_, i) => i), JOKER_AB, JOKER_AB + 1];

// Deutet eine Gruppe genau in der Reihenfolge, in der sie liegt
function deuteGenau(steine) {
  const n = steine.length;
  const echte = steine.filter((id) => !istJoker(id));
  let beste = null;
  const merken = (art, werte) => {
    const punkte = werte.reduce((a, b) => a + b, 0);
    if (!beste || punkte > beste.punkte) beste = { art, werte, punkte, steine: [...steine] };
  };
  // Reihe: gleiche Ziffer, lauter verschiedene Farben
  if (n <= 4) {
    const ziffern = new Set(echte.map(zahl));
    const farben = new Set(echte.map(farbe));
    if (ziffern.size <= 1 && farben.size === echte.length) {
      const z = echte.length ? zahl(echte[0]) : 13;
      merken('reihe', steine.map(() => z));
    }
  }
  // Serie: eine Farbe, aufeinanderfolgende Ziffern, nach der 13 ist Schluss
  if (echte.length && n <= 13 && new Set(echte.map(farbe)).size === 1) {
    const i = steine.findIndex((id) => !istJoker(id));
    const start = zahl(steine[i]) - i;
    if (start >= 1 && start + n - 1 <= 13 && steine.every((id, k) => istJoker(id) || zahl(id) === start + k)) {
      merken('serie', steine.map((_, k) => start + k));
    }
  }
  return beste;
}

// Sortiert Steine einer Farbe zu einer Serie: Joker füllen zuerst Lücken, dann das Ende, dann den Anfang
function ordneSerie(steine) {
  const echte = steine.filter((id) => !istJoker(id)).sort((a, b) => zahl(a) - zahl(b));
  const joker = steine.filter(istJoker);
  if (!echte.length || new Set(echte.map(farbe)).size > 1) return null;
  const folge = [echte[0]];
  for (let i = 1; i < echte.length; i++) {
    let luecke = zahl(echte[i]) - zahl(echte[i - 1]) - 1;
    if (luecke < 0) return null;
    while (luecke-- > 0) {
      if (!joker.length) return null;
      folge.push(joker.shift());
    }
    folge.push(echte[i]);
  }
  let ende = zahl(echte[echte.length - 1]);
  while (joker.length && ende < 13) {
    folge.push(joker.shift());
    ende++;
  }
  return [...joker, ...folge];
}

// Gültige Serie oder Reihe? Ergebnis: { art, werte, punkte, steine } oder null.
// „steine“ ist die richtige Reihenfolge, „werte“ sagt, wofür ein Joker gerade steht.
export function deute(steine) {
  if (steine.length < 3) return null;
  const genau = deuteGenau(steine);
  if (genau) return genau;
  const serie = ordneSerie(steine);
  return serie ? deuteGenau(serie) : null;
}

export const punkteVon = (gruppen) => gruppen.reduce((s, g) => s + (deute(g)?.punkte || 0), 0);

// Prüft einen fertigen Zug.
// alt: Tisch vor dem Zug, neu: Tisch danach, hand: Steine auf dem Brett vor dem Zug,
// offen: hat schon eine Beginnserie gelegt, beginn: die Gruppen der Beginnserie (nur beim ersten Auslegen),
// jokerBeginn: dürfen Joker in der Beginnserie mitzählen? Wird beim Start der Partie festgelegt.
// Ergebnis: { gelegt, tisch } oder { fehler }
export function pruefeZug({ alt, neu, hand, offen, beginn, jokerBeginn = true }) {
  const altSteine = alt.flat();
  const neuSteine = neu.flat();
  const menge = new Set(neuSteine);
  if (menge.size !== neuSteine.length) return { fehler: 'Ein Stein liegt doppelt auf dem Tisch.' };
  if (altSteine.some((id) => !menge.has(id))) return { fehler: 'Steine vom Tisch dürfen nicht auf das Brett.' };
  const vorher = new Set(altSteine);
  const aufBrett = new Set(hand);
  const gelegt = neuSteine.filter((id) => !vorher.has(id));
  if (gelegt.some((id) => !aufBrett.has(id))) return { fehler: 'Dieser Stein liegt nicht auf deinem Brett.' };
  if (!gelegt.length) return { fehler: 'Lege mindestens einen Stein von deinem Brett.' };
  const gedeutet = neu.map(deute);
  if (gedeutet.some((g) => !g)) return { fehler: 'Auf dem Tisch dürfen nur vollständige Serien und Reihen liegen.' };
  if (!offen) {
    const eigene = new Set(gelegt);
    const erste = beginn || [];
    const flach = erste.flat();
    if (!flach.length || new Set(flach).size !== flach.length || flach.some((id) => !eigene.has(id)) || erste.some((g) => !deute(g))) {
      return { fehler: `Die Beginnserie muss aus eigenen Steinen bestehen und mindestens ${ERSTE_PUNKTE} Punkte wert sein.` };
    }
    if (!jokerBeginn && flach.some(istJoker)) return { fehler: 'In dieser Partie zählt ein Joker beim ersten Auslegen nicht mit.' };
    if (punkteVon(erste) < ERSTE_PUNKTE) return { fehler: `Die Beginnserie braucht mindestens ${ERSTE_PUNKTE} Punkte, es sind erst ${punkteVon(erste)}.` };
  }
  return { gelegt, tisch: gedeutet.map((g) => g.steine) };
}
