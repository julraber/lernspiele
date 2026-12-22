// Fortschritt im Browser speichern (localStorage). Bei Kindern sichert /gemeinsam/spiel.js ihn zusätzlich auf dem Server.
import { LEVELS, UNLOCK_EDITOR, UNLOCK_BONUS } from './levels.js';

// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('schneeroboter-v1') : 'schneeroboter-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export const state = Object.assign({ stars: {}, skipped: {}, programs: {}, draft: null, draftSolved: false, teacher: false }, load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privater Modus: dann eben ohne Speichern */
  }  fortschrittMelden();
}

// Zusammenfassung für die Auswertung der Lehrkräfte (auch gleich beim Öffnen)
function fortschrittMelden() {
  const fertig = (i) => (state.stars[i] || 0) > 0 || !!state.skipped[i];
  const offen = LEVELS.findIndex((_, i) => !fertig(i));
  const ueber = LEVELS.filter((_, i) => state.skipped[i] && !state.stars[i]).length;
  window.Lernspiele?.fortschritt?.({
    geloest: LEVELS.filter((_, i) => (state.stars[i] || 0) > 0).length,
    gesamt: LEVELS.length,
    sterne: Object.values(state.stars).reduce((a, b) => a + b, 0),
    sterneMax: LEVELS.length * 3,
    stand: (offen < 0 ? 'Alle Level geschafft' : `Level ${LEVELS[offen].number}: ${LEVELS[offen].title}`) + (ueber ? `, ${ueber} übersprungen` : ''),
  });
}

// Lehrkräfte schalten im Konto-Menü alles frei. ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
state.teacher = !!window.Lernspiele?.allesFrei;
if (params.has('neustart')) {
  Object.assign(state, { stars: {}, skipped: {}, programs: {}, draft: null, draftSolved: false });
  save();
}

// Den Schalter aus der Adresse entfernen, damit ein Neuladen nicht erneut alles löscht
if (params.has('neustart')) {
  history.replaceState(null, '', location.pathname + location.hash);
}

export const isDone = (i) => (state.stars[i] || 0) > 0 || !!state.skipped[i];
export const isUnlocked = (i) => state.teacher || i === 0 || isDone(i - 1);
export const editorUnlocked = () => state.teacher || isDone(UNLOCK_EDITOR - 1);
export const bonusUnlocked = () => state.teacher || isDone(UNLOCK_BONUS - 1);
export const totalStars = () => Object.values(state.stars).reduce((a, b) => a + b, 0);
export const nextLevel = () => {
  const i = LEVELS.findIndex((_, i) => !isDone(i));
  return i < 0 ? LEVELS.length - 1 : i;
};

fortschrittMelden();
