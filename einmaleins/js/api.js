// Verbindung zum Server (Cloudflare Pages Functions unter /api/).
// Ist kein Server da, zum Beispiel beim lokalen Testen, läuft das Spiel ohne Anmeldung weiter.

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

// ---------- Sitzung des Kindes (bleibt auf dem Gerät, bis zum Abmelden oder Ablauf)
export function sitzung() {
  try {
    const s = JSON.parse(localStorage.getItem(SITZUNG));
    if (s && s.token && s.ablauf > Date.now()) return s;
  } catch {
    /* nichts gespeichert */
  }
  return null;
}

export function sitzungSpeichern(s) {
  try {
    if (s) localStorage.setItem(SITZUNG, JSON.stringify(s));
    else localStorage.removeItem(SITZUNG);
  } catch {
    /* privater Modus */
  }
}

// ---------- Schüler
export const klasseLaden = (code) => anfrage(`/klasse/${encodeURIComponent(code)}`);

export async function anmelden(code, schuelerId, pin) {
  const r = await anfrage('/schueler/anmelden', { methode: 'POST', daten: { code, schuelerId, pin } });
  const s = { token: r.token, ablauf: r.ablauf, name: r.name, klasse: r.klasse, code: r.code };
  sitzungSpeichern(s);
  return { sitzung: s, turm: r.turm, rangliste: r.rangliste, einstellungen: r.einstellungen };
}

export async function abmelden() {
  const s = sitzung();
  sitzungSpeichern(null);
  if (s) {
    try {
      await anfrage('/schueler/abmelden', { methode: 'POST', daten: {}, token: s.token });
    } catch {
      /* egal, lokal ist abgemeldet */
    }
  }
}

export const ich = (token) => anfrage('/schueler/ich', { token });
export const etagenMelden = (token, daten) => anfrage('/schueler/etagen', { methode: 'POST', daten, token });
export const rangliste = (token) => anfrage('/schueler/rangliste', { token });
