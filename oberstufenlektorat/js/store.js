// Spielstand, nur im Browser dieses Geräts
// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
import { ABTEILUNGEN } from './abteilungen.js';

const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('oberstufenlektorat.v1') : 'oberstufenlektorat.v1';

function laden() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') return s;
  } catch {
    /* nichts gespeichert oder privater Modus */
  }
  return {};
}

export const S = Object.assign({ name: '', abteilungen: {} }, laden());

export function speichern() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* privater Modus: Spielstand bleibt bis zum Schließen */
  }  fortschrittMelden();
}

// Zusammenfassung für die Auswertung der Lehrkräfte (auch gleich beim Öffnen)
function fortschrittMelden() {
  const ab = S.abteilungen || {};
  const alle = ABTEILUNGEN.flatMap((x) => x.aufgaben.map((a) => [x.id, a.id]));
  const fertig = ABTEILUNGEN.filter((x) => ab[x.id]?.abgeschlossen).length;
  const offen = ABTEILUNGEN.find((x) => !ab[x.id]?.abgeschlossen);
  window.Lernspiele?.fortschritt?.({
    geloest: alle.filter(([x, id]) => ab[x]?.ergebnisse?.[id]).length,
    gesamt: alle.length,
    stand: `${fertig} von ${ABTEILUNGEN.length} Abteilungen abgeschlossen${offen ? `, als Nächstes ${offen.titel}` : ''}`,
  });
}

// Stand einer Abteilung: abgeschlossen und die besten Ergebnisse je Aufgabe
export function stand(id) {
  const a = (S.abteilungen[id] = S.abteilungen[id] || {});
  a.ergebnisse = a.ergebnisse || {};
  a.abgeschlossen = !!a.abgeschlossen;
  return a;
}

export function zuruecksetzen() {
  S.name = '';
  S.abteilungen = {};
  delete S.prototypFreigeschaltet;
  delete S.testprotokoll;
  speichern();
}

fortschrittMelden();
