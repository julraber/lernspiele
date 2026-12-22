// Fortschritt im Browser speichern (localStorage). Bei Kindern sichert /gemeinsam/spiel.js ihn zusätzlich auf dem Server.
import { SCENES, CHAPTERS } from './scenes.js';

// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('woerterwerkstatt-v1') : 'woerterwerkstatt-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export const state = Object.assign({ done: {}, teacher: false }, load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privater Modus: dann eben ohne Speichern */
  }
  fortschrittMelden();
}

// Zusammenfassung für die Auswertung der Lehrkräfte (auch gleich beim Öffnen)
function fortschrittMelden() {
  const offen = SCENES.find((x) => !state.done[x.id]);
  window.Lernspiele?.fortschritt?.({
    geloest: SCENES.filter((x) => state.done[x.id]).length,
    gesamt: SCENES.length,
    sterne: Object.values(state.done).reduce((a, b) => a + b, 0),
    sterneMax: SCENES.length * 3,
    stand: offen ? `${offen.chapter.title}, Szene ${offen.si + 1}` : 'Alle Szenen gelöst',
  });
}

// Lehrkräfte schalten im Konto-Menü alles frei. ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
state.teacher = !!window.Lernspiele?.allesFrei;
if (params.has('neustart')) {
  state.done = {};
  save();
}
if (params.has('neustart')) {
  history.replaceState(null, '', location.pathname + location.hash);
}

export const isDone = (id) => !!state.done[id];
export const starsOf = (id) => state.done[id] || 0;
export const totalStars = () => Object.values(state.done).reduce((a, b) => a + b, 0);
export const maxStars = () => SCENES.length * 3;

export function finish(id, stars) {
  state.done[id] = Math.max(state.done[id] || 0, stars);
  save();
}

export function isUnlocked(scene) {
  if (state.teacher) return true;
  const i = SCENES.indexOf(scene);
  return i === 0 || isDone(SCENES[i - 1].id);
}

export const nextScene = () => SCENES.find((s) => !isDone(s.id)) || null;
export const chapterDone = (ci) => CHAPTERS[ci].scenes.every((s) => isDone(s.id));
export const baukastenOpen = () => state.teacher || chapterDone(1);

fortschrittMelden();
