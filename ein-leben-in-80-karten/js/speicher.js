// Spielstand. Leitsätze und Verteilung sind persönlich und bleiben nur auf diesem Gerät:
// Beide Schlüssel sind mit { sync: false } gebildet, die Plattform lädt sie nicht auf den Server.
// Die Lehrkraft erfährt nur „begonnen“ oder „abgeschlossen“.
import { neuesLeben } from './regeln.js';

const L = () => window.Lernspiele;
const schluessel = (name) => (L()?.schluessel ? L().schluessel(name, { sync: false }) : name);

const KEY = schluessel('leben80-v1');
// Merkt sich nur, dass das Spiel einmal durchgespielt wurde (ohne Inhalte). Bleibt nach „Spiel beenden“ stehen,
// damit die Rückmeldung an die Lehrkraft nicht auf „begonnen“ zurückfällt.
const KEY_ERLEDIGT = schluessel('leben80-erledigt');

function leer() {
  return {
    v: 1,
    modus: null,          // 'selbst' | 'noa'
    schritt: 'start',     // 'start' | 'stapel' | 'leitsaetze' | 'leben' | 'auftrag'
    stapel: 0,            // Schritt im schrumpfenden Stapel (0 … 6, 7 = Gewohnheits-Regler)
    gewohnheit: 3,        // Stunden am Tag im Regler
    leben: [],            // erstes und zweites Leben
    aktiv: 0,
  };
}

let stand = laden();
let vorschau = null; // Lehrkraft-Vorschau: wird nie gespeichert

function laden() {
  try {
    const roh = localStorage.getItem(KEY);
    if (roh) {
      const s = { ...leer(), ...JSON.parse(roh) };
      if (s.v === 1) return s;
    }
  } catch (e) { /* beschädigter Stand: neu beginnen */ }
  return leer();
}

export const get = () => vorschau || stand;
export const leben = () => get().leben[get().aktiv] || null;
export const istVorschau = () => !!vorschau;
export const allesFrei = () => !!L()?.allesFrei;

function erledigt() {
  try { return localStorage.getItem(KEY_ERLEDIGT) === '1'; } catch (e) { return false; }
}

export function speichern() {
  if (vorschau) return;
  try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  melden();
}

// „Spiel beenden“ und „Neu beginnen“: alles Persönliche löschen
export function loeschen() {
  vorschau = null;
  stand = leer();
  try { localStorage.removeItem(KEY); } catch (e) { /* egal */ }
}

export function lebenBeginnen(leitsaetze, auftrag = null) {
  const s = get();
  s.leben.push(neuesLeben(leitsaetze, auftrag));
  s.aktiv = s.leben.length - 1;
  s.schritt = 'leben';
}

// Erstes Leben vollständig gespielt: einmal melden
export function erstesLebenFertig() {
  if (vorschau) return;
  if (!erledigt()) {
    try { localStorage.setItem(KEY_ERLEDIGT, '1'); } catch (e) { /* egal */ }
    L()?.geloest?.('leben', 'Ein Leben in 80 Karten gespielt');
  }
  melden();
}

// Nur „begonnen“ oder „abgeschlossen“, keine Leitsätze und keine Verteilung
export function melden() {
  if (vorschau) return;
  const fertig = erledigt();
  if (!fertig && !stand.modus) return;
  L()?.fortschritt?.({ geloest: fertig ? 1 : 0, gesamt: 1, stand: fertig ? 'abgeschlossen' : 'begonnen' });
}

// Lehrkraft: ein Beispielleben ansehen, ohne den eigenen Stand zu verändern
export function vorschauSetzen(s) { vorschau = s; }
export function vorschauBeenden() { vorschau = null; }
