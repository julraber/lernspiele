// Fortschritt im Browser speichern (localStorage). Keine Daten verlassen das Gerät.
import { LEVELS, UNLOCK_EDITOR, UNLOCK_BONUS } from './levels.js';

const KEY = 'schneeroboter-v1';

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
  }
}

// ?lehrkraft schaltet alles frei, ?lehrkraft=aus wieder ab
const params = new URLSearchParams(location.search);
if (params.has('lehrkraft')) {
  state.teacher = params.get('lehrkraft') !== 'aus';
  save();
}
if (params.has('neustart')) {
  Object.assign(state, { stars: {}, skipped: {}, programs: {}, draft: null, draftSolved: false });
  save();
}

// Die Schalter aus der Adresse entfernen, damit ein Neuladen nicht erneut alles löscht
if (params.has('lehrkraft') || params.has('neustart')) {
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
