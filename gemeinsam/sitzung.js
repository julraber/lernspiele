// Gemeinsame Anmeldung für alle Lernspiele: Sitzung auf dem Gerät und Verbindung zum Server.
// Die Sitzung liegt im Speicher des Browsers, damit sie in allen Spielen gilt.

export const SITZUNG = 'lernspiele-sitzung';
export const ALLES_FREI = 'lernspiele-alles-frei';

export class ApiFehler extends Error {
  constructor(status, text, daten = {}) {
    super(text);
    this.status = status;
    this.daten = daten;
  }
}

export function sitzung() {
  try {
    const s = JSON.parse(localStorage.getItem(SITZUNG));
    if (s && s.token && s.konto && s.ablauf > Date.now()) return s;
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

export const konto = () => sitzung()?.konto || null;

export function kontoAktualisieren(k) {
  const s = sitzung();
  if (s) sitzungSpeichern({ ...s, konto: { ...s.konto, ...k } });
}

// Spielstände liegen pro Konto getrennt: satzbahnhof-v1@s12 (Kind 12) oder @l3 (Lehrkraft 3)
export const kontoZeichen = (k = konto()) => (k ? `${k.art === 'lehrkraft' ? 'l' : 's'}${k.id}` : 'gast');

export async function anfrage(pfad, { methode = 'GET', daten, token, keepalive = false, zusatz = {} } = {}) {
  const kopf = { Accept: 'application/json', ...zusatz };
  if (daten !== undefined) kopf['Content-Type'] = 'application/json';
  const t = token === undefined ? sitzung()?.token : token;
  if (t) kopf.Authorization = `Bearer ${t}`;
  let antwort;
  try {
    antwort = await fetch(`/api${pfad}`, { method: methode, headers: kopf, body: daten !== undefined ? JSON.stringify(daten) : undefined, cache: 'no-store', keepalive });
  } catch {
    throw new ApiFehler(0, 'Keine Verbindung zum Server. Bitte prüfe das Internet.');
  }
  let json = null;
  try {
    json = await antwort.json();
  } catch {
    /* keine JSON-Antwort, zum Beispiel ohne Server */
  }
  if (!antwort.ok || !json) {
    const text = json?.fehler || (antwort.status === 404 || antwort.status === 405 ? 'Der Server ist hier nicht erreichbar. Die Anmeldung funktioniert auf der fertigen Website bei Cloudflare.' : 'Der Server antwortet gerade nicht richtig.');
    throw new ApiFehler(antwort.status, text, json || {});
  }
  return json;
}

export function anmeldungSpeichern(r) {
  const s = { token: r.token, ablauf: r.ablauf, konto: r.konto };
  sitzungSpeichern(s);
  return s;
}

export async function abmelden() {
  const s = sitzung();
  sitzungSpeichern(null);
  if (s) await anfrage('/konto/abmelden', { methode: 'POST', daten: {}, token: s.token }).catch(() => {});
}

// Lehrkräfte können alles freischalten, um die Spiele vorab durchzusehen
export function allesFrei() {
  const k = konto();
  if (!k || k.art !== 'lehrkraft') return false;
  try {
    return localStorage.getItem(ALLES_FREI) !== '0';
  } catch {
    return true;
  }
}
export function allesFreiSetzen(an) {
  try {
    localStorage.setItem(ALLES_FREI, an ? '1' : '0');
  } catch {
    /* egal */
  }
}

// Klassencode schön anzeigen: K7B4QZ → K7B-4QZ
export const codeAnzeige = (c) => String(c || '').replace(/^(.{3})(.{3})$/, '$1-$2');
