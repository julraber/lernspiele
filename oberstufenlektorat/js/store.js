// Spielstand, nur im Browser dieses Geräts
// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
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
  }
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
