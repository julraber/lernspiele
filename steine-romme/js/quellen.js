// Woher der Spielstand kommt: allein vom eigenen Gerät (SoloPartie) oder vom Server (NetzPartie).
// Beide melden denselben Aufbau (siehe sicht() in partie.js), die Oberfläche merkt keinen Unterschied.
import { neuePartie, neueRunde, legen, ziehen, zeitUm, sicht } from './partie.js';
import { computerZug } from './computer.js';
import { ZUGZEIT_MS } from './regeln.js';

const L = window.Lernspiele;
// Beide Schlüssel bleiben auf dem Gerät: Das Spiel ist versteckt und soll auch in den Spielständen nicht auftauchen
const schluessel = (name) => (L?.schluessel ? L.schluessel(name, { sync: false }) : name);
const SOLO = schluessel('steine-solo-v1');
const CODE = schluessel('steine-code-v1');
export function lesen(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
export function merken(k, wert) {
  try {
    if (wert == null) localStorage.removeItem(k);
    else localStorage.setItem(k, JSON.stringify(wert));
  } catch { /* privater Modus: ohne Merken weiterspielen */ }
}
export const ORDNUNG = schluessel('steine-ordnung-v1');
export const gemerkterCode = () => lesen(CODE);
export const codeMerken = (code) => merken(CODE, code);

const COMPUTER_NAMEN = ['Basalt', 'Quarz', 'Marmor'];

// ---------- Allein gegen den Computer
export const gemerkteSolo = () => {
  const p = lesen(SOLO);
  return p?.partie?.spieler?.length > 1 && Array.isArray(p.partie.pot) ? p : null;
};
export class SoloPartie {
  constructor({ gegner = 0, stark = false, jokerBeginn = false, name = 'Du' } = {}) {
    const alt = gegner ? null : gemerkteSolo();
    this.p = alt ? alt.partie : neuePartie([{ name }, ...COMPUTER_NAMEN.slice(0, gegner).map((n) => ({ name: n, computer: true }))], { stark, jokerBeginn });
    // Die Uhr läuft dort weiter, wo sie beim Schließen stand
    if (alt) this.p.seit = Date.now() - Math.min(Math.max(0, alt.vergangen || 0), ZUGZEIT_MS - 5000);
    this.pausen = new Set();
    this.pauseSeit = 0;
    this.verlassen = () => this.speichern();
    this.sichtbar = () => this.pause('versteckt', document.hidden);
  }
  start(melden) {
    this.melden = melden;
    window.addEventListener('pagehide', this.verlassen);
    document.addEventListener('visibilitychange', this.sichtbar);
    this.weiter();
  }
  stopp() {
    clearTimeout(this.takt);
    window.removeEventListener('pagehide', this.verlassen);
    document.removeEventListener('visibilitychange', this.sichtbar);
    this.speichern();
    this.melden = () => {};
  }
  // Allein darf die Uhr stehen bleiben, solange jemand die Regeln liest oder das Fenster weg ist
  pause(grund, an) {
    const vorher = this.pausen.size;
    if (an) this.pausen.add(grund);
    else this.pausen.delete(grund);
    if (!vorher && this.pausen.size) {
      clearTimeout(this.takt);
      this.pauseSeit = Date.now();
      this.speichern();
    } else if (vorher && !this.pausen.size) {
      this.p.seit += Date.now() - this.pauseSeit;
      this.weiter();
    }
  }
  speichern() {
    const jetzt = this.pausen.size ? this.pauseSeit : Date.now();
    merken(SOLO, { partie: this.p, vergangen: jetzt - this.p.seit });
  }
  weiter() {
    clearTimeout(this.takt);
    this.speichern();
    this.melden({ ...sicht(this.p, 0), leiter: true, solo: true });
    if (this.p.phase === 'laeuft' && this.p.spieler[this.p.dran].computer) {
      this.takt = setTimeout(() => {
        computerZug(this.p);
        this.weiter();
      }, 1100 + Math.random() * 900);
    }
  }
  async tun(fn) {
    fn();
    this.weiter();
  }
  legen(tisch, beginn) { return this.tun(() => legen(this.p, 0, tisch, beginn)); }
  ziehen() { return this.tun(() => ziehen(this.p, 0)); }
  zeit(tisch, beginn) { return this.tun(() => zeitUm(this.p, 0, { tisch, beginn })); }
  runde() { return this.tun(() => neueRunde(this.p)); }
  async aufgeben() {
    this.stopp();
    merken(SOLO, null);
  }
}

// ---------- Mit anderen über den Server
export class NetzFehler extends Error {
  constructor(status, text) {
    super(text);
    this.status = status;
  }
}
async function anfrage(pfad, daten) {
  let r;
  try {
    r = await fetch(`/api/steine-romme/partien${pfad}`, {
      method: daten ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${L?.token || ''}`, ...(daten ? { 'Content-Type': 'application/json' } : {}) },
      body: daten ? JSON.stringify(daten) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
    });
  } catch {
    throw new NetzFehler(0, 'Keine Verbindung zum Server.');
  }
  const d = await r.json().catch(() => null);
  // Fun Games ausgeschaltet: Die Übersicht schließt das Spiel
  if (d?.gesperrt) {
    try { window.top.Lernspiele.funPruefen(); } catch { /* ohne Übersicht */ }
  }
  if (!r.ok || !d) throw new NetzFehler(r.status, d?.fehler || 'Der Server antwortet gerade nicht.');
  return d;
}
export const eroeffnen = () => anfrage('', {});
export const beitreten = (code) => anfrage(`/${encodeURIComponent(code)}/beitreten`, {});

export class NetzPartie {
  constructor(erster) {
    this.code = erster.code;
    this.stand = erster;
    this.empfangen = performance.now();
    this.fehlschlaege = 0;
    this.sichtbar = () => { if (!document.hidden) this.fragen(); };
  }
  start(melden, beiFehler) {
    this.melden = melden;
    this.beiFehler = beiFehler;
    document.addEventListener('visibilitychange', this.sichtbar);
    codeMerken(this.code);
    this.melden(this.stand);
    this.planen();
  }
  stopp() {
    this.aus = true;
    clearTimeout(this.takt);
    document.removeEventListener('visibilitychange', this.sichtbar);
  }
  pause() { /* Mit anderen läuft die Uhr immer weiter */ }
  planen() {
    clearTimeout(this.takt);
    if (this.aus) return;
    const s = this.stand;
    const dran = s.phase === 'laeuft' && s.dran === s.ich;
    let ms = document.hidden ? 15000 : dran ? 10000 : 2500;
    if (this.fehlschlaege) ms = Math.min(8000, 1500 * this.fehlschlaege);
    this.takt = setTimeout(() => this.fragen(), ms);
  }
  annehmen(d) {
    this.fehlschlaege = 0;
    // Eine ältere Antwort kann eine neuere überholen, dann zählt sie nicht
    if (this.aus || d.version < this.stand.version) return;
    this.stand = d;
    this.melden(d);
  }
  async fragen() {
    clearTimeout(this.takt);
    if (this.aus) return;
    try {
      this.annehmen(await anfrage(`/${this.code}`));
    } catch (err) {
      if (this.aus) return;
      this.fehlschlaege++;
      const vorbei = err.status === 404 || err.status === 403 || err.status === 401;
      if (vorbei) this.stopp();
      if (vorbei || this.fehlschlaege > 1) this.beiFehler(err, vorbei);
    }
    this.planen();
  }
  async tun(was, daten = {}) {
    clearTimeout(this.takt);
    try {
      this.annehmen(await anfrage(`/${this.code}/${was}`, daten));
    } finally {
      this.planen();
    }
  }
  legen(tisch, beginn) { return this.tun('legen', { zugNr: this.stand.zugNr, tisch, beginn }); }
  ziehen() { return this.tun('ziehen', { zugNr: this.stand.zugNr }); }
  zeit(tisch, beginn) { return this.tun('zeit', { zugNr: this.stand.zugNr, tisch, beginn }); }
  runde() { return this.tun('runde'); }
  async aufgeben() {
    this.stopp();
    codeMerken(null);
    await anfrage(`/${this.code}/verlassen`, {}).catch(() => {});
  }
}
