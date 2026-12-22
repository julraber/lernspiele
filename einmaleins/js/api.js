// Verbindung zum Server (Cloudflare Pages Functions unter /api/).
// Angemeldet wird man auf der Übersicht aller Lernspiele, nicht im Spiel.

const BASIS = '/api';
const SITZUNG = 'einmaleins-sitzung';

export class ApiFehler extends Error {
  constructor(status, text, daten = {}) {
    super(text);
    this.status = status;
    this.daten = daten;
  }
}

export async function anfrage(pfad, { methode = 'GET', daten, token } = {}) {
  const kopf = { Accept: 'application/json' };
  if (daten !== undefined) kopf['Content-Type'] = 'application/json';
  if (token) kopf.Authorization = `Bearer ${token}`;
  let antwort;
  try {
    antwort = await fetch(BASIS + pfad, { method: methode, headers: kopf, body: daten !== undefined ? JSON.stringify(daten) : undefined, cache: 'no-store' });
  } catch {
    throw new ApiFehler(0, 'Keine Verbindung zum Server. Bitte prüfe das Internet.');
  }
  let json = null;
  try {
    json = await antwort.json();
  } catch {
    /* keine JSON-Antwort, zum Beispiel 404 ohne Server */
  }
  if (!antwort.ok || !json) {
    throw new ApiFehler(antwort.status, json?.fehler || 'Der Server antwortet gerade nicht richtig.', json || {});
  }
  return json;
}

// Gibt es den Server? Wird einmal beim Start gefragt.
let serverDa = null;
export async function serverVerfuegbar() {
  if (serverDa !== null) return serverDa;
  try {
    const s = await anfrage('/status');
    serverDa = !!s.ok;
  } catch {
    serverDa = false;
  }
  return serverDa;
}

// ---------- Sitzung des Kindes: kommt von der gemeinsamen Anmeldung aller Lernspiele (/gemeinsam/sitzung.js).
// Hier liegen nur Turm und noch nicht gemeldete Etagen, getrennt pro Kind.
const GEMEINSAM = 'lernspiele-sitzung';
const EXTRA = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('einmaleins-konto', { sync: false }) : 'einmaleins-konto';

export function sitzung() {
  try {
    const g = JSON.parse(localStorage.getItem(GEMEINSAM));
    if (!g || !g.token || g.ablauf < Date.now() || g.konto?.art !== 'schueler') return null;
    let extra = {};
    try {
      extra = JSON.parse(localStorage.getItem(EXTRA)) || {};
    } catch {
      extra = {};
    }
    return { ...extra, token: g.token, ablauf: g.ablauf, name: g.konto.name, klasse: g.konto.klasse, code: g.konto.code };
  } catch {
    return null;
  }
}

export function sitzungSpeichern(s) {
  try {
    if (s) {
      const { token, ablauf, ...rest } = s;
      localStorage.setItem(EXTRA, JSON.stringify(rest));
    } else localStorage.removeItem(EXTRA);
  } catch {
    /* privater Modus */
  }
}

// Abgelaufen: Die Übersicht zeigt wieder die Anmeldung
export function neuAnmelden() {
  try {
    window.top.Lernspiele.abmelden();
  } catch {
    /* ohne Übersicht */
  }
}

export const ich = (token) => anfrage('/schueler/ich', { token });
export const etagenMelden = (token, daten) => anfrage('/schueler/etagen', { methode: 'POST', daten, token });
export const rangliste = (token) => anfrage('/schueler/rangliste', { token });
