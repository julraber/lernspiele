// Spielstand im localStorage, je Konto ein eigener Schlüssel (bei Kindern sichert die Plattform ihn auf dem Server).
// Der letzte Post ist Freitext und bleibt nur auf diesem Gerät (sync: false).
import { simuliere, REIHENFOLGE } from './regeln.js';
import { TAGE, ENTSCHEIDUNGEN, FAIRNESS_MAX } from './inhalte.js';

const L = () => window.Lernspiele;
const schluessel = (name, opt) => (L()?.schluessel ? L().schluessel(name, opt) : name);

const KEY = schluessel('sieben-tage-ruhm-v1');
const KEY_POST = schluessel('sieben-tage-ruhm-post', { sync: false });

function leer() {
  return {
    account: null,      // { figur: 0..3, thema: 'backen' | 'skaten' | 'haustiere', name: [teil1, teil2] }
    ent: {},            // Entscheidungen: t1 … t7 (t6b: Liste der gefundenen Gegenstände)
    algo: {},           // Algorithmus-Tipps: t1, t2, t4a → 'wenig' | 'mittel' | 'stark'
    gruende: {},        // Grund-Karten: t3a, t4a, t5, t7 → Kennung aus GRUENDE
    falschGetippt: [],  // harmlose Dinge im Suchbild, die angetippt wurden
    pos: null,          // { id, phase: 'wahl' | 'algo' | 'grund' | 'ergebnis' | 'abend' | 'post', wahl }
    gemeldet: {},       // schon an die Lehrkraft gemeldete Tage
    fertig: false,
    zeitreise: null,    // letzte Zeitreise: { id, wahl }
    schwerste: null,    // bei 20 von 20: welche Entscheidung am schwersten fiel (Kennung)
    labor: null,        // Reglerstellung im Algorithmus-Labor: { streit, neu, ehrlich, freunde }
    laborGeschafft: false,
  };
}

let stand = laden();
let vorschau = null; // Lehrkraft-Vorschau: wird nie gespeichert

function laden() {
  try {
    const roh = localStorage.getItem(KEY);
    if (roh) return { ...leer(), ...JSON.parse(roh) };
  } catch (e) { /* beschädigter Stand: neu beginnen */ }
  return leer();
}

export function get() { return vorschau || stand; }
export const istVorschau = () => !!vorschau;
export const allesFrei = () => !!L()?.allesFrei;

export function speichern() {
  if (vorschau) return;
  try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  melden();
}

export function neuStarten() {
  vorschau = null;
  stand = leer();
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_POST); } catch (e) { /* egal */ }
  speichern();
}

// Lehrkraft springt zu einem Tag, der noch nicht erreicht ist: fehlende Entscheidungen werden fair ergänzt.
export function vorschauStarten(tagNr) {
  const basis = JSON.parse(JSON.stringify(stand));
  if (!basis.account) basis.account = { figur: 0, thema: 'backen', name: ['Keks', 'Komet'] };
  const ent = {};
  for (const tag of TAGE) {
    if (tag.nr >= tagNr) break;
    for (const id of tag.entscheidungen) {
      if (basis.ent[id] !== undefined) { ent[id] = basis.ent[id]; continue; }
      const e = ENTSCHEIDUNGEN[id];
      if (e.suchbild) { ent[id] = ['paket', 'ausweis', 'stundenplan', 'wlan', 'nummer', 'kalender']; continue; }
      const opts = e.varianten ? null : e.optionen;
      if (opts) ent[id] = opts.find((o) => o.f === 2).id;
      else {
        // Tag 5: Variante hängt von Tag 3 ab
        const v = (ent.t3a === 'ohne' || ent.t3a === 'ad') ? 'A' : 'B';
        ent[id] = e.varianten[v].optionen.find((o) => o.f === 2).id;
      }
    }
  }
  basis.ent = ent;
  basis.pos = { id: TAGE[tagNr - 1].entscheidungen[0], phase: 'wahl' };
  basis.fertig = false;
  vorschau = basis;
}

export function vorschauBeenden() { vorschau = null; }

// Tag, an dem das Spiel gerade steht (danach werden keine Folgen verrechnet)
export function aktuellerTag(st = get()) {
  if (st.fertig || st.pos?.phase === 'post') return 7;
  return st.pos ? ENTSCHEIDUNGEN[st.pos.id].tag : 1;
}

export function ergebnis() { return simuliere(get().ent, { bis: aktuellerTag() }); }

// Ab Tag 5 lässt sich die Woche beenden und die Bilanz öffnen
export const BILANZ_AB_TAG = 5;
export function bilanzOffen(st = get()) {
  return !!st.account && (st.fertig || aktuellerTag(st) >= BILANZ_AB_TAG);
}

export function entscheidungenGetroffen() {
  return REIHENFOLGE.filter((id) => get().ent[id] !== undefined).length;
}

export function melden() {
  if (vorschau) return;
  const r = simuliere(stand.ent, { bis: aktuellerTag(stand) });
  const tag = TAGE[aktuellerTag(stand) - 1];
  L()?.fortschritt?.({
    geloest: REIHENFOLGE.filter((id) => stand.ent[id] !== undefined).length,
    gesamt: REIHENFOLGE.length,
    sterne: r.summe,
    sterneMax: FAIRNESS_MAX,
    stand: stand.fertig ? 'Woche abgeschlossen' : (stand.account ? `Tag ${tag.nr}: ${tag.titel}` : 'Account noch nicht angelegt'),
  });
}

export function postLaden() {
  try { return localStorage.getItem(KEY_POST) || ''; } catch (e) { return ''; }
}
export function postSpeichern(text) {
  try { localStorage.setItem(KEY_POST, text); } catch (e) { /* egal */ }
}
