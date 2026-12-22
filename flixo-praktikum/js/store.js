// Fortschritt im Browser speichern (localStorage). Bei Kindern sichert /gemeinsam/spiel.js ihn zusätzlich auf dem Server.
import { DEPTS, MAX_STARS } from './content.js';

// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('flixo-praktikum-v1') : 'flixo-praktikum-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export const state = Object.assign({ stars: {}, name: '', fair: [], teacher: false, avatar: null, klasse: '' }, load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privater Modus: dann eben ohne Speichern */
  }  fortschrittMelden();
}

// Zusammenfassung für die Auswertung der Lehrkräfte (auch gleich beim Öffnen)
function fortschrittMelden() {
  const offen = DEPTS.find((d) => !(state.stars[d.id] > 0));
  window.Lernspiele?.fortschritt?.({
    geloest: DEPTS.filter((d) => state.stars[d.id] > 0).length,
    gesamt: DEPTS.length,
    sterne: Object.values(state.stars).reduce((a, b) => a + b, 0),
    sterneMax: DEPTS.length * 3,
    stand: offen ? `Abteilung ${offen.id}: ${offen.title}` : 'Alle Abteilungen geschafft',
  });
}

// Lehrkräfte schalten im Konto-Menü alles frei. ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
state.teacher = !!window.Lernspiele?.allesFrei;
if (params.has('neustart')) reset();
if (params.has('neustart')) history.replaceState(null, '', location.pathname + location.hash);

export function reset() {
  Object.assign(state, { stars: {}, fair: [] });
  save();
}

export const starsOf = (id) => state.stars[id] || 0;
export const isDone = (id) => starsOf(id) > 0;
export const totalStars = () => Object.values(state.stars).reduce((a, b) => a + b, 0);
export const doneCount = () => DEPTS.filter((d) => isDone(d.id)).length;
export const allDone = () => doneCount() === DEPTS.length;
export const nextDept = () => DEPTS.find((d) => !isDone(d.id)) || null;
export const isUnlocked = (d) => state.teacher || d.id === 1 || isDone(d.id - 1);
export const finaleOpen = () => state.teacher || allDone();
export { MAX_STARS };

export function finish(id, stars) {
  state.stars[id] = Math.max(starsOf(id), stars);
  save();
}

fortschrittMelden();
