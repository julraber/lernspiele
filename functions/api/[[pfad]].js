// Server-Schnittstelle der Lernspiele (Cloudflare Pages Functions)
// Gemeinsame Anmeldung für alle Spiele: Kinder mit Klassencode und PIN, Lehrkräfte mit Passwort.
// Alle Adressen unter /api/ landen in dieser Datei.
//
// Nötige Einstellungen in Cloudflare (Pages-Projekt → Einstellungen):
//   DB                D1-Datenbank (Bindung), Tabellen aus datenbank/schema.sql
//   GEHEIMNIS         langer Zufallstext (Secret), wird beim Hashen von PINs und Passwörtern beigemischt
//   EINRICHTUNGSCODE  Code (Secret), mit dem die allererste Lehrkraft angelegt wird

// ---------- Einstellungen
const SITZUNG_LEHRKRAFT_MS = 12 * 60 * 60 * 1000; // 12 Stunden
const SITZUNG_SCHUELER_MS = 12 * 60 * 60 * 1000;  // 12 Stunden, danach PIN neu eingeben
const PW_RUNDEN = 40000;                          // PBKDF2-Runden für Passwörter
const PIN_SPERRE_NACH = 5;                        // falsche PINs bis zur Sperre
const PIN_SPERRE_MS = 5 * 60 * 1000;
const PW_SPERRE_NACH = 5;
const PW_SPERRE_MS = 15 * 60 * 1000;
const ETAGEN_KAPAZITAET = 30;                     // Meister des 1x1: so viele Etagen dürfen auf einmal kommen
const MS_PRO_ETAGE = 1200;                        // danach höchstens eine Etage pro 1,2 Sekunden
const MAX_SCHUELER_PRO_KLASSE = 40;
const MAX_KLASSEN = 600;                          // Klassen und Kurse pro Schule
const MAX_LEHRKRAEFTE = 120;                      // Lehrkräfte pro Schule
const MAX_SCHULEN = 200;
// Zu dieser Schule gehört alles, was es vor der Umstellung auf mehrere Schulen schon gab
const ERSTE_SCHULE = { id: 1, name: 'Staatliches Gymnasium „Wilhelm von Humboldt“ Nordhausen' };
const SPIELSTAND_MAX = 200 * 1024;                // Zeichen pro Spiel und Kind
const LETZTE_STUFE = 12;                          // Thüringen: Abitur nach Klasse 12
const ERSTE_STUFE = 5;
const CODE_ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I/L
const PW_ZEICHEN = 'abcdefghjkmnpqrstuvwxyz23456789';

// ---------- Antworten
class HttpFehler extends Error {
  constructor(status, text, extra = {}) {
    super(text);
    this.status = status;
    this.extra = extra;
  }
}
const json = (daten, status = 200) => new Response(JSON.stringify(daten), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
const fehler = (status, text, extra) => { throw new HttpFehler(status, text, extra); };

// ---------- Krypto
const enc = new TextEncoder();
function b64u(buf) {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const zufallsBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
function zufallsText(zeichen, laenge) {
  // ohne Verzerrung: Bytes über dem letzten vollen Vielfachen werden verworfen
  const grenze = 256 - (256 % zeichen.length);
  let s = '';
  while (s.length < laenge) {
    for (const b of zufallsBytes(laenge * 2)) {
      if (b < grenze && s.length < laenge) s += zeichen[b % zeichen.length];
    }
  }
  return s;
}
async function sha256(text) {
  return b64u(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}
async function hmac(schluessel, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode(schluessel), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
}
async function pbkdf2(passwort, salz, runden) {
  const k = await crypto.subtle.importKey('raw', enc.encode(passwort), 'PBKDF2', false, ['deriveBits']);
  return b64u(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salz), iterations: runden }, k, 256));
}
function gleich(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function passwortHash(pw, env) {
  const salz = b64u(zufallsBytes(16));
  return `pbkdf2$${PW_RUNDEN}$${salz}$${await pbkdf2(pw, salz + env.GEHEIMNIS, PW_RUNDEN)}`;
}
async function passwortPruefen(pw, gespeichert, env) {
  const [art, runden, salz, hash] = String(gespeichert).split('$');
  if (art !== 'pbkdf2') return false;
  return gleich(await pbkdf2(pw, salz + env.GEHEIMNIS, Number(runden)), hash);
}
// Eine PIN hat nur 10 000 Möglichkeiten. Viele Hash-Runden helfen dagegen nicht,
// der Schutz kommt vom geheimen Schlüssel (GEHEIMNIS) und von der Sperre nach Fehlversuchen.
async function pinHash(pin, env) {
  const salz = b64u(zufallsBytes(12));
  return `hmac$${salz}$${await hmac(env.GEHEIMNIS, `${salz}:${pin}`)}`;
}
async function pinPruefen(pin, gespeichert, env) {
  const [art, salz, hash] = String(gespeichert).split('$');
  if (art !== 'hmac') return false;
  return gleich(await hmac(env.GEHEIMNIS, `${salz}:${pin}`), hash);
}
function neuePin() {
  // vierstellig, ohne führende Null, ohne 1111, 1234, 4321 und Ähnliches
  for (;;) {
    const pin = String(1000 + (new Uint32Array(zufallsBytes(4).buffer)[0] % 9000));
    const z = [...pin].map(Number);
    const gleicheZiffern = new Set(z).size === 1;
    const auf = z.every((d, i) => i === 0 || d === z[i - 1] + 1);
    const ab = z.every((d, i) => i === 0 || d === z[i - 1] - 1);
    const doppel = pin.slice(0, 2) === pin.slice(2);
    if (!gleicheZiffern && !auf && !ab && !doppel) return pin;
  }
}
const neuesStartpasswort = () => `${zufallsText(PW_ZEICHEN, 4)}-${zufallsText(PW_ZEICHEN, 4)}-${zufallsText(PW_ZEICHEN, 4)}`;

// ---------- Eingaben prüfen
async function lesen(request) {
  if (request.method === 'GET' || request.method === 'DELETE') return {};
  const text = await request.text();
  if (text.length > 20000) fehler(413, 'Die Anfrage ist zu groß.');
  if (!text) return {};
  try {
    const d = JSON.parse(text);
    return d && typeof d === 'object' ? d : {};
  } catch {
    return fehler(400, 'Die Anfrage ist ungültig.');
  }
}
function name(roh, feld = 'Name', max = 24) {
  const n = String(roh ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim();
  if (!n) fehler(400, `${feld} fehlt.`);
  if (n.length > max) fehler(400, `${feld} „${n.slice(0, 30)}…“ ist zu lang (höchstens ${max} Zeichen).`);
  return n;
}
const ganzzahl = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};
function passwortRegel(pw) {
  if (typeof pw !== 'string' || pw.length < 8) fehler(400, 'Das Passwort braucht mindestens 8 Zeichen.');
  if (pw.length > 200) fehler(400, 'Das Passwort ist zu lang.');
}

// ---------- Bremse gegen viele Versuche
async function drossel(env, schluessel, max, fensterMs) {
  const jetzt = Date.now();
  const r = await env.DB.prepare(
    `INSERT INTO drosselung (schluessel, fenster_start, anzahl) VALUES (?1, ?2, 1)
     ON CONFLICT(schluessel) DO UPDATE SET
       anzahl = CASE WHEN fenster_start < ?3 THEN 1 ELSE anzahl + 1 END,
       fenster_start = CASE WHEN fenster_start < ?3 THEN ?2 ELSE fenster_start END
     RETURNING anzahl`,
  ).bind(schluessel, jetzt, jetzt - fensterMs).first();
  return r.anzahl <= max;
}
async function istGedrosselt(env, schluessel, max, fensterMs) {
  const r = await env.DB.prepare('SELECT anzahl, fenster_start FROM drosselung WHERE schluessel = ?').bind(schluessel).first();
  return !!r && r.fenster_start >= Date.now() - fensterMs && r.anzahl >= max;
}
const adresse = async (request, env) => sha256(`${request.headers.get('CF-Connecting-IP') || 'lokal'}|${env.GEHEIMNIS}`);

// ---------- Schulen
// Rollen: Superadmin (ist_superadmin) verwaltet alle Schulen und ernennt Schuladmins.
// Schuladmin (ist_admin) verwaltet die Lehrkräfte der eigenen Schule, aber keine anderen Admins.

// Baut eine Datenbank aus der Zeit mit nur einer Schule beim ersten Aufruf um. Es kommen nur Spalten und
// eine Tabelle dazu, gelöscht wird nichts. Jeder Schritt darf mehrfach laufen: Bricht einer ab, macht der
// nächste Aufruf weiter. Die Zeile in „schulen“ entsteht zuletzt und zeigt, dass alles fertig ist.
let schulenBereit = false;
async function schulenEinrichten(env) {
  if (schulenBereit) return;
  try {
    if (await env.DB.prepare('SELECT 1 AS da FROM schulen LIMIT 1').first()) {
      schulenBereit = true;
      return;
    }
  } catch (err) {
    if (!fehltTabelle(err)) throw err;
  }
  for (const [tabelle, spalte] of [
    ['lehrkraefte', 'schule_id INTEGER NOT NULL DEFAULT 1'],
    ['lehrkraefte', 'ist_superadmin INTEGER NOT NULL DEFAULT 0'],
    ['klassen', 'schule_id INTEGER NOT NULL DEFAULT 1'],
  ]) {
    try {
      await env.DB.prepare(`ALTER TABLE ${tabelle} ADD COLUMN ${spalte}`).run();
    } catch (err) {
      if (!/duplicate column/i.test(String(err?.message || err))) throw err;
    }
  }
  // Das älteste Konto mit Verwaltungsrecht ist das aus der Einrichtung: Es wird Superadmin
  await env.DB.prepare(
    `UPDATE lehrkraefte SET ist_superadmin = 1 WHERE id = (SELECT MIN(id) FROM lehrkraefte WHERE ist_admin = 1)
     AND NOT EXISTS (SELECT 1 FROM lehrkraefte WHERE ist_superadmin = 1)`,
  ).run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS lehrkraefte_schule ON lehrkraefte(schule_id)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS klassen_schule ON klassen(schule_id)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS schulen (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, erstellt_am INTEGER NOT NULL)').run();
  await env.DB.prepare('INSERT OR IGNORE INTO schulen (id, name, erstellt_am) VALUES (?, ?, ?)').bind(ERSTE_SCHULE.id, ERSTE_SCHULE.name, Date.now()).run();
  schulenBereit = true;
}

const schuleLaden = (env, id) => (id ? env.DB.prepare('SELECT id, name FROM schulen WHERE id = ?').bind(id).first() : null);
const darfSchule = (ich, schuleId) => !!ich.ist_superadmin || (!!ich.ist_admin && ich.schule_id === schuleId);
// Konten von Admins ändert nur der Superadmin. Sonst könnte ein Schuladmin sich mit einem
// neuen Startpasswort in ein fremdes Admin-Konto setzen.
const darfLehrkraft = (ich, l) => l.id !== ich.id && !l.ist_superadmin
  && (!!ich.ist_superadmin || (!!ich.ist_admin && l.schule_id === ich.schule_id && !l.ist_admin));
// Klassenschlüssel und Benutzernamen sind in der ganzen Datenbank eindeutig, die 6.2 und „mueller“ darf es aber
// an jeder Schule geben. Deshalb steht in der Datenbank die Nummer der Schule davor, zum Beispiel „2:mueller“.
// Bei der ersten Schule bleibt der Vorsatz weg, damit vorhandene Klassen und Konten gültig bleiben.
const vorsatz = (schuleId) => (schuleId === ERSTE_SCHULE.id ? '' : `${schuleId}:`);
const schluesselFuer = (schuleId, schluessel) => vorsatz(schuleId) + schluessel;
const ohneVorsatz = (schuleId, schluessel) => (schluessel.startsWith(vorsatz(schuleId)) ? schluessel.slice(vorsatz(schuleId).length) : schluessel);

// ---------- Sitzungen
async function sitzungAnlegen(env, art, kontoId) {
  const token = b64u(zufallsBytes(32));
  const ablauf = Date.now() + (art === 'lehrkraft' ? SITZUNG_LEHRKRAFT_MS : SITZUNG_SCHUELER_MS);
  await env.DB.prepare('INSERT INTO sitzungen (token_hash, art, konto_id, laeuft_ab) VALUES (?, ?, ?, ?)')
    .bind(await sha256(token), art, kontoId, ablauf).run();
  return { token, ablauf };
}
async function sitzungLesen(request, env, art) {
  const kopf = request.headers.get('Authorization') || '';
  const token = kopf.startsWith('Bearer ') ? kopf.slice(7).trim() : '';
  if (!token || token.length > 100) fehler(401, 'Bitte melde dich an.');
  const hash = await sha256(token);
  const s = await env.DB.prepare('SELECT * FROM sitzungen WHERE token_hash = ?').bind(hash).first();
  if (!s || s.art !== art || s.laeuft_ab < Date.now()) fehler(401, 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
  return { ...s, hash };
}
// Gültige Anmeldung, egal ob Kind oder Lehrkraft
async function sitzungLesenBeliebig(request, env) {
  const kopf = request.headers.get('Authorization') || '';
  const token = kopf.startsWith('Bearer ') ? kopf.slice(7).trim() : '';
  if (!token || token.length > 100) fehler(401, 'Bitte melde dich an.');
  const hash = await sha256(token);
  const s = await env.DB.prepare('SELECT * FROM sitzungen WHERE token_hash = ?').bind(hash).first();
  if (!s || s.laeuft_ab < Date.now()) fehler(401, 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
  return { ...s, hash };
}

// ---------- Schuljahr, Jahrgang und Klassennamen
// Das Schuljahr wechselt am 1. August. Ergebnis: das Jahr, in dem das laufende Schuljahr endet.
function schuljahrEnde(ms = Date.now()) {
  const [j, m] = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit' }).format(new Date(ms)).split('-').map(Number);
  return m >= 8 ? j + 1 : j;
}
const abiAusStufe = (stufe) => schuljahrEnde() + (LETZTE_STUFE - stufe);
const stufeVon = (k) => LETZTE_STUFE - (k.abi_jahr - schuljahrEnde());
const istArchiv = (k) => stufeVon(k) > LETZTE_STUFE;

function anzeigeVon(k) {
  if (k.art === 'kurs') return k.kursname;
  const s = stufeVon(k);
  if (s > LETZTE_STUFE) return `Abi ${k.abi_jahr} (${/^\d/.test(k.zug) ? '.' : ''}${k.zug})`;
  return /^\d/.test(k.zug) ? `${s}.${k.zug}` : `${s}${k.zug}`;
}

const vereinfachen = (t) => String(t ?? '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const kursKern = (t) => vereinfachen(t).replace(/[^a-z0-9]/g, '');
const ROEMISCH = { i: '1', ii: '2', iii: '3', iv: '4', v: '5', vi: '6' };

// „6/2“, „6-2“, „6.2“, „6 2“, „Klasse 6-2“, „6-II“, „6b“, „6 B“ → Stufe und Zug
function klassennameDeuten(roh) {
  const t = vereinfachen(roh).trim().replace(/^(klasse|kl\.?)\s*/, '').trim();
  const m = t.match(/^(\d{1,2})\s*[./\-_ ]?\s*(\d{1,2}|iii|ii|iv|vi|i|v|[a-z])$/);
  if (!m) return null;
  const stufe = Number(m[1]);
  if (stufe < ERSTE_STUFE || stufe > LETZTE_STUFE) return null;
  let zug = ROEMISCH[m[2]] || m[2];
  if (/^\d+$/.test(zug)) zug = String(Number(zug));
  if (zug === '0') return null;
  return { stufe, zug };
}

function abstand(a, b) {
  if (a === b) return 0;
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let vor = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const alt = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, vor + (a[i - 1] === b[j - 1] ? 0 : 1));
      vor = alt;
    }
  }
  return d[b.length];
}

// Eingabe einer Lehrkraft deuten: Klasse (6.2) oder Kurs (De eA 1, dann mit Jahrgangsstufe)
function eingabeDeuten(d) {
  const roh = name(d.name, 'Der Name der Klasse', 30);
  const k = klassennameDeuten(roh);
  if (k) {
    const abi = abiAusStufe(k.stufe);
    const zeile = { art: 'klasse', abi_jahr: abi, zug: k.zug };
    return { art: 'klasse', stufe: k.stufe, zug: k.zug, abi, schluessel: `${abi}-${k.zug}`, anzeige: anzeigeVon(zeile) };
  }
  if (!/[\p{L}\d]/u.test(roh)) fehler(400, 'Bitte einen Namen für die Klasse oder den Kurs eintragen.');
  const stufe = ganzzahl(d.stufe, ERSTE_STUFE, LETZTE_STUFE);
  if (!stufe) return { art: 'kurs', kursname: roh, brauchtStufe: true };
  const abi = abiAusStufe(stufe);
  return { art: 'kurs', stufe, kursname: roh, abi, schluessel: `${abi}-k-${kursKern(roh)}`, anzeige: roh };
}

async function lehrkraefteDerKlassen(env, ids) {
  const m = new Map();
  // D1 erlaubt höchstens 100 Werte pro Abfrage
  for (let i = 0; i < ids.length; i += 90) {
    const teil = ids.slice(i, i + 90);
    const { results } = await env.DB.prepare(
      `SELECT kl.klasse_id, l.id, l.anzeigename FROM klasse_lehrkraefte kl JOIN lehrkraefte l ON l.id = kl.lehrkraft_id
       WHERE kl.klasse_id IN (${teil.map(() => '?').join(',')}) ORDER BY kl.seit`,
    ).bind(...teil).all();
    for (const r of results) {
      if (!m.has(r.klasse_id)) m.set(r.klasse_id, []);
      m.get(r.klasse_id).push({ id: r.id, anzeigename: r.anzeigename });
    }
  }
  return m;
}

function klasseKurz(k, lehrkraefte = [], ichId = 0) {
  return {
    id: k.id,
    art: k.art,
    anzeige: anzeigeVon(k),
    stufe: stufeVon(k),
    abi: k.abi_jahr,
    zug: k.zug,
    kursname: k.kursname,
    code: k.code,
    archiv: istArchiv(k),
    anzahl: k.anzahl ?? undefined,
    spiele: k.spiele ?? undefined,
    lehrkraefte: lehrkraefte.map((l) => ({ ...l, ich: l.id === ichId })),
    ichDabei: lehrkraefte.some((l) => l.id === ichId),
  };
}

// Ähnliche oder gleiche Klassen finden, damit niemand eine Klasse doppelt anlegt
async function aehnlicheKlassen(env, deutung, ich) {
  const { results } = await env.DB.prepare('SELECT * FROM klassen WHERE schule_id = ? AND abi_jahr = ?').bind(ich.schule_id, deutung.abi).all();
  const treffer = [];
  for (const k of results) {
    let gleich = k.schluessel === schluesselFuer(ich.schule_id, deutung.schluessel);
    let aehnlich = false;
    if (!gleich && deutung.art === 'kurs' && k.art === 'kurs') {
      const a = kursKern(deutung.kursname);
      const b = kursKern(k.kursname);
      const grenze = Math.min(a.length, b.length) >= 6 ? 2 : 1;
      aehnlich = abstand(a, b) <= grenze || (a.length >= 3 && (a.includes(b) || b.includes(a)));
    }
    if (gleich || aehnlich) treffer.push({ k, gleich });
  }
  const lk = await lehrkraefteDerKlassen(env, treffer.map((t) => t.k.id));
  return treffer
    .sort((a, b) => Number(b.gleich) - Number(a.gleich))
    .map((t) => ({ ...klasseKurz(t.k, lk.get(t.k.id) || [], ich.id), gleich: t.gleich }));
}

async function neuerKlassencode(env) {
  for (let i = 0; i < 20; i++) {
    const code = zufallsText(CODE_ZEICHEN, 6);
    if (!(await env.DB.prepare('SELECT 1 FROM klassen WHERE code = ?').bind(code).first())) return code;
  }
  return fehler(500, 'Kein freier Klassencode gefunden. Bitte noch einmal versuchen.');
}
const codeAusEingabe = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// ---------- Aufräumen: alte Anmeldungen, Bremsen, Statistik und Klassen ein Jahr nach dem Abitur
async function aufraeumen(env) {
  const jetzt = Date.now();
  const loeschenVor = schuljahrEnde() - 1; // Abi 2033 ist ab 1.8.2033 im Archiv und wird am 1.8.2034 gelöscht
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sitzungen WHERE laeuft_ab < ?').bind(jetzt),
    env.DB.prepare('DELETE FROM drosselung WHERE fenster_start < ?').bind(jetzt - 24 * 60 * 60 * 1000),
    env.DB.prepare('DELETE FROM tagesstatistik WHERE tag < ?').bind(new Date(jetzt - STATISTIK_TAGE * 86400000).toISOString().slice(0, 10)),
    env.DB.prepare("DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id IN (SELECT s.id FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE k.abi_jahr < ?)").bind(loeschenVor),
    env.DB.prepare('DELETE FROM tagesstatistik WHERE schueler_id IN (SELECT s.id FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE k.abi_jahr < ?)').bind(loeschenVor),
    env.DB.prepare('DELETE FROM spielstaende WHERE schueler_id IN (SELECT s.id FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE k.abi_jahr < ?)').bind(loeschenVor),
    env.DB.prepare('DELETE FROM schueler WHERE klasse_id IN (SELECT id FROM klassen WHERE abi_jahr < ?)').bind(loeschenVor),
    env.DB.prepare('DELETE FROM klasse_spiele WHERE klasse_id IN (SELECT id FROM klassen WHERE abi_jahr < ?)').bind(loeschenVor),
    env.DB.prepare('DELETE FROM klasse_lehrkraefte WHERE klasse_id IN (SELECT id FROM klassen WHERE abi_jahr < ?)').bind(loeschenVor),
    env.DB.prepare('DELETE FROM klassen WHERE abi_jahr < ?').bind(loeschenVor),
  ]);
  // Fehlerdaten aus dem letzten Schuljahr und Daten gelöschter Kinder
  const beginn = schuljahrBeginnMs();
  for (const t of ['aufgaben_statistik', 'antwort_statistik']) {
    try {
      await env.DB.prepare(`DELETE FROM ${t} WHERE zuletzt < ?`).bind(beginn).run();
    } catch (err) {
      if (!fehltTabelle(err)) throw err;
    }
  }
  await meldungenLoeschen(env, 'schueler_id NOT IN (SELECT id FROM schueler)');
}

// ---------- Spiele und ihre Einstellungen
const spielName = (s) => (/^[a-z0-9-]{2,40}$/.test(String(s)) ? String(s) : fehler(400, 'Unbekanntes Spiel.'));
function einstellungenLesen(text) {
  try {
    const o = JSON.parse(text || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}
// Fun Games: eine Abteilung für zwischendurch. Lehrkräfte schalten sie je Klasse an und vergeben ein Codewort.
// Gespeichert wie ein Spiel in klasse_spiele, aber immer getrennt behandelt: Geräte der Kinder erfahren weder,
// ob die Fun Games an sind, noch das Codewort. Nach dem richtigen Wort bekommen sie einen Schein. Er verfällt,
// sobald eine Lehrkraft ausschaltet, neu einschaltet oder das Codewort ändert.
const FUN = 'fun-games';
const funWort = (w) => (typeof w === 'string' ? w.normalize('NFC').replace(/\s+/g, ' ').trim() : '');
const funGleich = (a, b) => funWort(a).toLowerCase() === funWort(b).toLowerCase();
async function funDerKlasse(env, klasseId) {
  const r = await env.DB.prepare(
    'SELECT ks.*, l.anzeigename AS von_name FROM klasse_spiele ks LEFT JOIN lehrkraefte l ON l.id = ks.von WHERE ks.klasse_id = ? AND ks.spiel = ?',
  ).bind(klasseId, FUN).first();
  return { an: !!r?.freigeschaltet, codewort: funWort(einstellungenLesen(r?.einstellungen).codewort), von: r?.von_name || '', am: r?.am || 0 };
}
const funSchein = (env, klasseId, f) => hmac(env.GEHEIMNIS, `fun|${klasseId}|${f.am}|${f.codewort}`);
async function funFuerKind(env, kind, d) {
  const f = await funDerKlasse(env, kind.klasse_id);
  const offen = f.an && !!f.codewort;
  if (typeof d.schein === 'string') return json({ ok: offen && d.schein === await funSchein(env, kind.klasse_id, f) });
  // Die Bremse zählt pro Kind, damit eine Klasse hinter einer gemeinsamen Adresse sich nicht gegenseitig aussperrt
  const bremse = [env, `fun:${kind.id}`, 40, 10 * 60 * 1000];
  if (await istGedrosselt(...bremse)) fehler(429, 'Zu viele Versuche. Bitte warte ein paar Minuten.');
  if (offen && funGleich(d.wort, f.codewort)) return json({ ok: true, schein: await funSchein(env, kind.klasse_id, f) });
  await drossel(...bremse);
  return json({ ok: false });
}
async function funSchalten(env, klasseId, ich, d) {
  const alt = await funDerKlasse(env, klasseId);
  const an = d.an !== undefined ? !!d.an : alt.an;
  const codewort = d.codewort !== undefined ? funWort(d.codewort) : alt.codewort;
  if (an || d.codewort !== undefined) {
    if (!codewort) fehler(400, 'Bitte ein Codewort eingeben.');
    if (codewort.length < 3 || codewort.length > 24) fehler(400, 'Das Codewort braucht 3 bis 24 Zeichen.');
    if (!/^[\p{L}\p{N} -]+$/u.test(codewort)) fehler(400, 'Im Codewort gehen nur Buchstaben, Ziffern, Leerzeichen und Bindestriche.');
    if (funGleich(codewort, 'schabernack')) fehler(400, '„Schabernack“ ist das Wort für Lehrkräfte. Bitte nimm ein anderes.');
  }
  await env.DB.prepare(
    `INSERT INTO klasse_spiele (klasse_id, spiel, freigeschaltet, von, am, einstellungen) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(klasse_id, spiel) DO UPDATE SET freigeschaltet = excluded.freigeschaltet, von = excluded.von, am = excluded.am, einstellungen = excluded.einstellungen`,
  ).bind(klasseId, FUN, an ? 1 : 0, ich.id, Math.max(Date.now(), alt.am + 1), JSON.stringify({ codewort })).run();
  return json({ fun: await funDerKlasse(env, klasseId) });
}

async function spieleDerKlasse(env, klasseId) {
  const { results } = await env.DB.prepare(
    `SELECT ks.*, l.anzeigename AS von_name FROM klasse_spiele ks LEFT JOIN lehrkraefte l ON l.id = ks.von WHERE ks.klasse_id = ? AND ks.spiel <> ?`,
  ).bind(klasseId, FUN).all();
  const spiele = {};
  for (const r of results) spiele[r.spiel] = { frei: !!r.freigeschaltet, von: r.von_name || '', am: r.am, einstellungen: einstellungenLesen(r.einstellungen) };
  return spiele;
}

// Meister des 1x1: Einstellungen der Klasse (aus klasse_spiele, Spiel 'einmaleins')
const MODI = ['beide', 'klein', 'gross'];
function einmaleinsEinstellungen(spiele) {
  const e = spiele.einmaleins?.einstellungen || {};
  return { modus: MODI.includes(e.modus) ? e.modus : 'beide', grossMitKlein: !!e.grossMitKlein, rangliste: e.rangliste !== false };
}
const turmVon = (k) => ({ klein: k.etagen_klein, gross: k.etagen_gross });
// Kalendertag in Deutschland, z. B. 2026-12-19
const heute = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
const STATISTIK_TAGE = 400; // so lange bleibt die Tagesauswertung gespeichert

// ---------- Fortschritt und Fehler aus den Spielen (Tabellen fortschritt, aufgaben_statistik, antwort_statistik)
const MELDUNGEN_MAX = 60; // Ereignisse pro Anfrage
const fehltTabelle = (err) => /no such table/i.test(String(err?.message || err));
// Fehlerdaten gelten bis zum Ende des Schuljahres: Beginn ist der 1. August (deutsche Zeit, grob 0 Uhr)
const schuljahrBeginnMs = () => Date.UTC(schuljahrEnde() - 1, 7, 1) - 2 * 3600 * 1000;
// Löschen in den neuen Tabellen, ohne dass es scheitert, solange sie in der Datenbank noch fehlen
async function meldungenLoeschen(env, wo, ...werte) {
  for (const t of ['fortschritt', 'aufgaben_statistik', 'antwort_statistik']) {
    try {
      await env.DB.prepare(`DELETE FROM ${t} WHERE ${wo}`).bind(...werte).run();
    } catch (err) {
      if (!fehltTabelle(err)) throw err;
    }
  }
}
const kurztext = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

// ---------- Kinder
async function kindLaden(env, id) {
  return env.DB.prepare(
    `SELECT s.*, k.art, k.abi_jahr, k.zug, k.kursname, k.code, sch.name AS schule_name
     FROM schueler s JOIN klassen k ON k.id = s.klasse_id LEFT JOIN schulen sch ON sch.id = k.schule_id WHERE s.id = ?`,
  ).bind(id).first();
}
async function kindAusSitzung(request, env) {
  const s = await sitzungLesen(request, env, 'schueler');
  const k = await kindLaden(env, s.konto_id);
  if (!k) fehler(401, 'Dieses Konto gibt es nicht mehr. Bitte frag deine Lehrkraft.');
  if (istArchiv(k)) fehler(401, 'Deine Klasse ist archiviert. Bitte frag deine Lehrkraft.');
  return { sitzung: s, kind: k };
}
async function kontoKind(env, k) {
  const spiele = await spieleDerKlasse(env, k.klasse_id);
  const einstellungen = {};
  for (const [s, v] of Object.entries(spiele)) if (v.frei) einstellungen[s] = v.einstellungen;
  return {
    art: 'schueler',
    id: k.id,
    name: k.name,
    klasse: anzeigeVon(k),
    schule: k.schule_name || '',
    code: k.code,
    spiele: Object.keys(spiele).filter((s) => spiele[s].frei),
    einstellungen,
    einmaleins: { turm: turmVon(k), ...einmaleinsEinstellungen(spiele) },
  };
}

async function klasseFuerKinder(env, request, roh) {
  // Mit gewählter Schule gilt nur ein Code dieser Schule. Der QR-Code der Login-Karte kommt ohne Schule, der Code reicht.
  const gewaehlt = ganzzahl(new URL(request.url).searchParams.get('schule') || 0, 1, Number.MAX_SAFE_INTEGER);
  const c = codeAusEingabe(roh);
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `code:${ip}`, 20, 10 * 60 * 1000)) fehler(429, 'Zu viele falsche Klassencodes. Bitte warte ein paar Minuten.');
  const klasse = /^[A-Z0-9]{6}$/.test(c) ? await env.DB.prepare('SELECT * FROM klassen WHERE code = ?').bind(c).first() : null;
  if (!klasse || (gewaehlt && klasse.schule_id !== gewaehlt)) {
    await drossel(env, `code:${ip}`, 20, 10 * 60 * 1000);
    fehler(404, gewaehlt ? 'Diesen Klassencode gibt es an deiner Schule nicht.' : 'Diesen Klassencode gibt es nicht.');
  }
  if (istArchiv(klasse)) fehler(410, 'Diese Klasse ist archiviert.');
  const { results } = await env.DB.prepare('SELECT id, name FROM schueler WHERE klasse_id = ? ORDER BY name COLLATE NOCASE').bind(klasse.id).all();
  return json({ klasse: anzeigeVon(klasse), code: klasse.code, schule: await schuleLaden(env, klasse.schule_id), schueler: results });
}

async function kindAnmelden(env, request, d) {
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `pin:${ip}`, 100, 10 * 60 * 1000)) fehler(429, 'Zu viele falsche PINs von diesem Gerät. Bitte warte ein paar Minuten.');
  const id = ganzzahl(d.schuelerId, 1, Number.MAX_SAFE_INTEGER);
  const pin = String(d.pin ?? '');
  const code = codeAusEingabe(d.code);
  if (!id || !/^\d{4}$/.test(pin)) fehler(400, 'Die PIN hat vier Ziffern.');
  const k = await kindLaden(env, id);
  if (!k || k.code !== code) fehler(404, 'Diesen Namen gibt es in der Klasse nicht mehr.');
  if (istArchiv(k)) fehler(410, 'Diese Klasse ist archiviert.');
  const jetzt = Date.now();
  if (k.gesperrt_bis > jetzt) {
    const min = Math.ceil((k.gesperrt_bis - jetzt) / 60000);
    fehler(423, `Zu viele falsche Versuche. Warte ${min} ${min === 1 ? 'Minute' : 'Minuten'} oder frag deine Lehrkraft.`);
  }
  if (!(await pinPruefen(pin, k.pin_hash, env))) {
    await drossel(env, `pin:${ip}`, 100, 10 * 60 * 1000);
    const fehl = k.fehlversuche + 1;
    const sperre = fehl >= PIN_SPERRE_NACH ? jetzt + PIN_SPERRE_MS * Math.min(4, fehl - PIN_SPERRE_NACH + 1) : 0;
    await env.DB.prepare('UPDATE schueler SET fehlversuche = ?, gesperrt_bis = ? WHERE id = ?').bind(fehl, sperre, k.id).run();
    if (sperre) fehler(423, `Zu viele falsche Versuche. Warte ${Math.round((sperre - jetzt) / 60000)} Minuten oder frag deine Lehrkraft.`);
    const rest = PIN_SPERRE_NACH - fehl;
    fehler(403, `Die PIN stimmt nicht. Noch ${rest} ${rest === 1 ? 'Versuch' : 'Versuche'}.`);
  }
  await env.DB.prepare('UPDATE schueler SET fehlversuche = 0, gesperrt_bis = 0 WHERE id = ?').bind(k.id).run();
  const s = await sitzungAnlegen(env, 'schueler', k.id);
  return json({ ...s, konto: await kontoKind(env, k) });
}

async function etagenMelden(env, kind, d) {
  const klein = ganzzahl(d.klein ?? 0, 0, 500);
  const gross = ganzzahl(d.gross ?? 0, 0, 500);
  const fehlerKlein = ganzzahl(d.fehlerKlein ?? 0, 0, 500);
  const fehlerGross = ganzzahl(d.fehlerGross ?? 0, 0, 500);
  if (klein === null || gross === null || fehlerKlein === null || fehlerGross === null) fehler(400, 'Ungültige Etagenzahl.');
  const jetzt = Date.now();
  // Guthaben füllt sich mit der Zeit auf, höchstens bis zur Kapazität
  let guthaben = kind.guthaben_zeit ? Math.min(ETAGEN_KAPAZITAET, kind.guthaben + (jetzt - kind.guthaben_zeit) / MS_PRO_ETAGE) : ETAGEN_KAPAZITAET;
  const erlaubt = Math.max(0, Math.floor(guthaben));
  const ak = Math.min(klein, erlaubt);
  const ag = Math.min(gross, erlaubt - ak);
  guthaben -= ak + ag;
  const befehle = [env.DB.prepare(
    `UPDATE schueler SET etagen_klein = etagen_klein + ?, etagen_gross = etagen_gross + ?, guthaben = ?, guthaben_zeit = ?
     WHERE id = ? RETURNING etagen_klein, etagen_gross`,
  ).bind(ak, ag, guthaben, jetzt, kind.id)];
  const tag = heute();
  for (const [modus, richtig, falsch] of [['klein', ak, fehlerKlein], ['gross', ag, fehlerGross]]) {
    if (!richtig && !falsch) continue;
    befehle.push(env.DB.prepare(
      `INSERT INTO tagesstatistik (schueler_id, tag, modus, aufgaben, fehler) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(schueler_id, tag, modus) DO UPDATE SET aufgaben = aufgaben + excluded.aufgaben, fehler = fehler + excluded.fehler`,
    ).bind(kind.id, tag, modus, richtig + falsch, falsch));
  }
  const [r] = await env.DB.batch(befehle);
  return json({ angenommen: { klein: ak, gross: ag }, turm: turmVon(r.results[0]) });
}

async function ranglisteFuerKind(env, kind) {
  const e = einmaleinsEinstellungen(await spieleDerKlasse(env, kind.klasse_id));
  if (!e.rangliste) fehler(403, 'Die Skyline ist für deine Klasse ausgeschaltet.');
  const { results } = await env.DB.prepare('SELECT id, name, etagen_klein + etagen_gross AS etagen FROM schueler WHERE klasse_id = ?').bind(kind.klasse_id).all();
  return json({ klasse: anzeigeVon(kind), schueler: results.map((s) => ({ name: s.name, etagen: s.etagen, ich: s.id === kind.id })) });
}

// ---------- Lehrkräfte
const LEHRKRAFT_MIT_SCHULE = 'SELECT l.*, sch.name AS schule_name FROM lehrkraefte l LEFT JOIN schulen sch ON sch.id = l.schule_id';
async function lehrkraftAusSitzung(request, env, { auchMitStartpasswort = false } = {}) {
  const s = await sitzungLesen(request, env, 'lehrkraft');
  const l = await env.DB.prepare(`${LEHRKRAFT_MIT_SCHULE} WHERE l.id = ?`).bind(s.konto_id).first();
  if (!l) fehler(401, 'Dieses Konto gibt es nicht mehr.');
  if (l.passwort_neu && !auchMitStartpasswort) fehler(403, 'Bitte wähle zuerst ein eigenes Passwort.', { passwortNeu: true });
  return { sitzung: s, ich: l };
}
const kontoLehrkraft = (l) => ({
  art: 'lehrkraft',
  id: l.id,
  benutzername: ohneVorsatz(l.schule_id, l.benutzername),
  anzeigename: l.anzeigename,
  schule: { id: l.schule_id, name: l.schule_name || '' },
  admin: !!(l.ist_admin || l.ist_superadmin),
  superadmin: !!l.ist_superadmin,
  passwortNeu: !!l.passwort_neu,
});

async function lehrkraftAnmelden(env, request, d) {
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `pw:${ip}`, 20, 15 * 60 * 1000)) fehler(429, 'Zu viele Fehlversuche von diesem Gerät. Bitte warte 15 Minuten.');
  const benutzer = String(d.benutzername || '').trim();
  const pw = String(d.passwort || '');
  // Ein Konto gilt nur an seiner Schule. Ohne Angabe ist die erste Schule gemeint (Einrichtung, ältere Seiten im Browser).
  const schule = ganzzahl(d.schule, 1, Number.MAX_SAFE_INTEGER) || ERSTE_SCHULE.id;
  const l = benutzer ? await env.DB.prepare(`${LEHRKRAFT_MIT_SCHULE} WHERE l.benutzername = ? AND l.schule_id = ?`).bind(schluesselFuer(schule, benutzer), schule).first() : null;
  const jetzt = Date.now();
  if (l && l.gesperrt_bis > jetzt) fehler(423, 'Zu viele Fehlversuche. Das Konto ist für ein paar Minuten gesperrt.');
  // auch ohne Konto rechnen, damit die Antwortzeit nichts verrät
  const ok = l ? await passwortPruefen(pw, l.passwort_hash, env) : (await pbkdf2(pw, 'x', PW_RUNDEN), false);
  if (!ok) {
    await drossel(env, `pw:${ip}`, 20, 15 * 60 * 1000);
    if (l) {
      const fehl = l.fehlversuche + 1;
      await env.DB.prepare('UPDATE lehrkraefte SET fehlversuche = ?, gesperrt_bis = ? WHERE id = ?')
        .bind(fehl >= PW_SPERRE_NACH ? 0 : fehl, fehl >= PW_SPERRE_NACH ? jetzt + PW_SPERRE_MS : 0, l.id).run();
    }
    fehler(403, 'Benutzername oder Passwort stimmt nicht. Prüfe auch, ob oben deine Schule steht.');
  }
  await env.DB.prepare('UPDATE lehrkraefte SET fehlversuche = 0, gesperrt_bis = 0, letzte_anmeldung = ? WHERE id = ?').bind(jetzt, l.id).run();
  await aufraeumen(env);
  const s = await sitzungAnlegen(env, 'lehrkraft', l.id);
  return json({ ...s, konto: kontoLehrkraft(l) });
}

// Klasse, zu der die Lehrkraft gehört
// Im Admin-Modus (Kopfzeile X-Admin-Modus) dürfen Schuladmins jede Klasse ihrer Schule öffnen, ohne ihr
// beizutreten, der Superadmin jede Klasse aller Schulen
async function meineKlasse(env, ich, id, adminModus = false) {
  if (adminModus && id) {
    const k = await env.DB.prepare('SELECT * FROM klassen WHERE id = ?').bind(id).first();
    if (!k || !darfSchule(ich, k.schule_id)) fehler(404, 'Diese Klasse gibt es nicht.');
    return k;
  }
  const k = id ? await env.DB.prepare(
    'SELECT k.* FROM klassen k JOIN klasse_lehrkraefte kl ON kl.klasse_id = k.id WHERE k.id = ? AND kl.lehrkraft_id = ?',
  ).bind(id, ich.id).first() : null;
  if (!k) {
    const gibts = id && (await env.DB.prepare('SELECT 1 FROM klassen WHERE id = ? AND schule_id = ?').bind(id, ich.schule_id).first());
    fehler(gibts ? 403 : 404, gibts ? 'Du gehörst nicht zu dieser Klasse. Tritt ihr zuerst bei.' : 'Diese Klasse gibt es nicht.');
  }
  return k;
}

// Neue Kinder in eine Klasse eintragen. Doppelte Namen bekommen eine Nummer.
function namensListe(roh) {
  const liste = (Array.isArray(roh) ? roh : String(roh ?? '').split(/\r?\n|,|;/))
    .map((n) => String(n).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return liste.map((n) => name(n, 'Der Spitzname'));
}
async function kinderEintragen(env, klasse, namen) {
  if (!namen.length) fehler(400, 'Bitte mindestens einen Spitznamen eintragen, einen pro Zeile.');
  const { results: vorhanden } = await env.DB.prepare('SELECT name FROM schueler WHERE klasse_id = ?').bind(klasse.id).all();
  if (vorhanden.length + namen.length > MAX_SCHUELER_PRO_KLASSE) fehler(400, `In eine Klasse passen höchstens ${MAX_SCHUELER_PRO_KLASSE} Kinder.`);
  const belegt = new Set(vorhanden.map((s) => s.name.toLowerCase()));
  const umbenannt = [];
  const neu = [];
  for (const n of namen) {
    let kandidat = n;
    for (let i = 2; belegt.has(kandidat.toLowerCase()); i++) kandidat = `${n} ${i}`;
    if (kandidat !== n) umbenannt.push([n, kandidat]);
    belegt.add(kandidat.toLowerCase());
    neu.push({ name: kandidat, pin: neuePin() });
  }
  const jetzt = Date.now();
  const befehle = [];
  for (const k of neu) {
    befehle.push(env.DB.prepare('INSERT INTO schueler (klasse_id, name, pin_hash, erstellt_am) VALUES (?, ?, ?, ?) RETURNING id')
      .bind(klasse.id, k.name, await pinHash(k.pin, env), jetzt));
  }
  const ergebnisse = await env.DB.batch(befehle);
  neu.forEach((k, i) => (k.id = ergebnisse[i].results[0].id));
  const hinweis = umbenannt.length ? `Doppelte Namen haben eine Nummer bekommen: ${umbenannt.map(([a, b]) => `${a} → ${b}`).join(', ')}` : '';
  return { neu, hinweis };
}

async function klasseGanz(env, klasse, ich) {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.name, s.etagen_klein, s.etagen_gross, s.gesperrt_bis,
            COALESCE(SUM(t.aufgaben), 0) AS aufgaben, COALESCE(SUM(t.fehler), 0) AS fehler
     FROM schueler s LEFT JOIN tagesstatistik t ON t.schueler_id = s.id
     WHERE s.klasse_id = ? GROUP BY s.id ORDER BY s.name COLLATE NOCASE`,
  ).bind(klasse.id).all();
  const lk = await lehrkraefteDerKlassen(env, [klasse.id]);
  const spiele = await spieleDerKlasse(env, klasse.id);
  const schule = await schuleLaden(env, klasse.schule_id);
  const jetzt = Date.now();
  return {
    klasse: { ...klasseKurz(klasse, lk.get(klasse.id) || [], ich.id), schule, spiele, fun: await funDerKlasse(env, klasse.id), einmaleins: einmaleinsEinstellungen(spiele) },
    schueler: results.map((s) => ({ id: s.id, name: s.name, klein: s.etagen_klein, gross: s.etagen_gross, gesperrt: s.gesperrt_bis > jetzt, aufgaben: s.aufgaben, fehler: s.fehler })),
  };
}

const sitzungenDerKlasseLoeschen = (env, klasseId) => env.DB.prepare(
  "DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id IN (SELECT id FROM schueler WHERE klasse_id = ?)",
).bind(klasseId);

// Alle Klassen einer Schule
async function klassenDerSchule(env, ich, schuleId) {
  const { results } = await env.DB.prepare(
    `SELECT k.*, (SELECT COUNT(*) FROM schueler s WHERE s.klasse_id = k.id) AS anzahl,
            (SELECT COUNT(*) FROM klasse_spiele ks WHERE ks.klasse_id = k.id AND ks.freigeschaltet = 1 AND ks.spiel <> '${FUN}') AS spiele
     FROM klassen k WHERE k.schule_id = ? ORDER BY k.abi_jahr DESC, k.art, k.zug, k.kursname`,
  ).bind(schuleId).all();
  const lk = await lehrkraefteDerKlassen(env, results.map((k) => k.id));
  return results.map((k) => klasseKurz(k, lk.get(k.id) || [], ich.id));
}

async function klassenUebersicht(env, ich, wunschSchule) {
  const alle = await klassenDerSchule(env, ich, ich.schule_id);
  // Der Superadmin kann im Admin-Modus eine andere Schule ansehen
  const andere = ich.ist_superadmin && wunschSchule && wunschSchule !== ich.schule_id ? await klassenDerSchule(env, ich, wunschSchule) : null;
  return {
    schuljahr: `${schuljahrEnde() - 1}/${String(schuljahrEnde()).slice(2)}`,
    meine: alle.filter((k) => k.ichDabei),
    // für den Admin-Modus: wirklich alle Klassen der Schule, auch archivierte
    ...(ich.ist_admin || ich.ist_superadmin ? { verwaltung: andere || alle } : {}),
    // zum Beitreten: alle laufenden Klassen der eigenen Schule, auch ohne Lehrkraft
    alle: alle.filter((k) => !k.archiv),
  };
}

// ---------- Oberstufenlektorat: unbekannte Antworten anonym sammeln
// Gespeichert werden nur Aufgabennummer, eingegebenes Wort, Anzahl und Zeitpunkte. Kein Name, kein Konto.
const LEKTORAT_MAX_EINTRAEGE = 5000;

async function lektoratAntwort(env, request, d) {
  const aufgabe = String(d.aufgabe || '');
  const antwort = String(d.antwort ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!/^[a-z]{2,8}-\d{2,3}$/.test(aufgabe) || !antwort || antwort.length > 60 || !/\p{L}/u.test(antwort)) fehler(400, 'Ungültige Meldung.');
  const ip = await adresse(request, env);
  if (!(await drossel(env, `lek:${ip}`, 60, 10 * 60 * 1000))) return json({ ok: true });
  const jetzt = Date.now();
  const vorhanden = await env.DB.prepare('SELECT 1 FROM lektorat_antworten WHERE aufgabe = ? AND antwort = ?').bind(aufgabe, antwort).first();
  if (!vorhanden) {
    const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lektorat_antworten').first();
    if (zahl.n >= LEKTORAT_MAX_EINTRAEGE) return json({ ok: true });
  }
  await env.DB.prepare(
    `INSERT INTO lektorat_antworten (aufgabe, antwort, anzahl, zuerst, zuletzt) VALUES (?1, ?2, 1, ?3, ?3)
     ON CONFLICT(aufgabe, antwort) DO UPDATE SET anzahl = anzahl + 1, zuletzt = ?3`,
  ).bind(aufgabe, antwort, jetzt).run();
  return json({ ok: true });
}

// ---------- Weiterleitung der Adressen
async function verteilen(request, env, teile) {
  const m = request.method;
  const d = await lesen(request);
  const [a, b, c, e, f] = teile;
  const suche = new URL(request.url).searchParams;

  // Ist alles eingerichtet?
  if (a === 'status' && m === 'GET') {
    const anzahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lehrkraefte').first();
    return json({ ok: true, eingerichtet: anzahl.n > 0 });
  }

  // Schulen zur Auswahl bei der Anmeldung, nur die Namen
  if (a === 'schulen' && !b && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, name FROM schulen ORDER BY name COLLATE NOCASE').all();
    return json({ schulen: results });
  }

  // Erste Lehrkraft anlegen (nur solange es noch keine gibt)
  if (a === 'einrichtung' && m === 'POST') {
    if (!env.EINRICHTUNGSCODE) fehler(503, 'In Cloudflare fehlt die Einstellung EINRICHTUNGSCODE.');
    const ip = await adresse(request, env);
    if (!(await drossel(env, `setup:${ip}`, 10, 60 * 60 * 1000))) fehler(429, 'Zu viele Versuche. Bitte warte eine Stunde.');
    const anzahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lehrkraefte').first();
    if (anzahl.n > 0) fehler(409, 'Die Einrichtung ist schon erledigt. Bitte melde dich an.');
    if (!gleich(String(d.code || ''), env.EINRICHTUNGSCODE)) fehler(403, 'Der Einrichtungscode stimmt nicht.');
    passwortRegel(d.passwort);
    const benutzer = name(d.benutzername, 'Benutzername', 40);
    const anzeige = name(d.anzeigename || benutzer, 'Anzeigename', 60);
    await env.DB.prepare('INSERT INTO lehrkraefte (benutzername, anzeigename, passwort_hash, ist_admin, ist_superadmin, passwort_neu, erstellt_am) VALUES (?, ?, ?, 1, 1, 0, ?)')
      .bind(benutzer, anzeige, await passwortHash(d.passwort, env), Date.now()).run();
    return json({ ok: true });
  }

  // Wer ist angemeldet? Für die Startseite, egal ob Kind oder Lehrkraft
  if (a === 'konto' && b === 'ich' && m === 'GET') {
    const s = await sitzungLesenBeliebig(request, env);
    if (s.art === 'schueler') {
      const { kind } = await kindAusSitzung(request, env);
      return json({ konto: await kontoKind(env, kind), ablauf: s.laeuft_ab });
    }
    const { ich } = await lehrkraftAusSitzung(request, env, { auchMitStartpasswort: true });
    return json({ konto: kontoLehrkraft(ich), ablauf: s.laeuft_ab });
  }
  if (a === 'konto' && b === 'fun' && m === 'POST') {
    const { kind } = await kindAusSitzung(request, env);
    return funFuerKind(env, kind, d);
  }
  if (a === 'konto' && b === 'abmelden' && m === 'POST') {
    const s = await sitzungLesenBeliebig(request, env).catch(() => null);
    if (s) await env.DB.prepare('DELETE FROM sitzungen WHERE token_hash = ?').bind(s.hash).run();
    return json({ ok: true });
  }

  // ----- Kinder
  if (a === 'klasse' && b && m === 'GET') return klasseFuerKinder(env, request, decodeURIComponent(b));
  if (a === 'schueler') {
    if (b === 'anmelden' && m === 'POST') return kindAnmelden(env, request, d);
    const { kind } = await kindAusSitzung(request, env);
    if (b === 'ich' && m === 'GET') {
      const konto = await kontoKind(env, kind);
      // Felder für den Meister des 1x1
      return json({ ...konto, turm: konto.einmaleins.turm, rangliste: konto.einmaleins.rangliste, einstellungen: { modus: konto.einmaleins.modus, grossMitKlein: konto.einmaleins.grossMitKlein } });
    }
    if (b === 'etagen' && m === 'POST') return etagenMelden(env, kind, d);
    if (b === 'rangliste' && m === 'GET') return ranglisteFuerKind(env, kind);
  }

  // ----- Spielstände der Kinder, damit es auf jedem Gerät weitergeht. Lehrkräfte speichern nur auf dem Gerät.
  if (a === 'spielstand' && b) {
    const spiel = spielName(b);
    const s = await sitzungLesenBeliebig(request, env);
    if (s.art !== 'schueler') return json({ daten: null, geaendert: 0 });
    const { kind } = await kindAusSitzung(request, env);
    if (m === 'GET') {
      const r = await env.DB.prepare('SELECT daten, geaendert FROM spielstaende WHERE schueler_id = ? AND spiel = ?').bind(kind.id, spiel).first();
      return json({ daten: r ? einstellungenLesen(r.daten) : null, geaendert: r?.geaendert || 0 });
    }
    if (m === 'PUT') {
      const daten = d.daten && typeof d.daten === 'object' && !Array.isArray(d.daten) ? d.daten : null;
      if (!daten) {
        await env.DB.prepare('DELETE FROM spielstaende WHERE schueler_id = ? AND spiel = ?').bind(kind.id, spiel).run();
        return json({ ok: true });
      }
      const text = JSON.stringify(daten);
      if (text.length > SPIELSTAND_MAX) fehler(413, 'Der Spielstand ist zu groß zum Speichern.');
      const ip = await adresse(request, env);
      if (!(await drossel(env, `stand:${ip}:${kind.id}`, 120, 10 * 60 * 1000))) fehler(429, 'Zu viele Speicherungen. Gleich geht es weiter.');
      const zeit = Math.min(Date.now(), ganzzahl(d.geaendert, 0, Number.MAX_SAFE_INTEGER) || Date.now());
      await env.DB.prepare(
        `INSERT INTO spielstaende (schueler_id, spiel, daten, geaendert) VALUES (?, ?, ?, ?)
         ON CONFLICT(schueler_id, spiel) DO UPDATE SET daten = excluded.daten, geaendert = excluded.geaendert`,
      ).bind(kind.id, spiel, text, zeit).run();
      return json({ ok: true, geaendert: zeit });
    }
  }

  // ----- Fortschritt und Fehler aus einem Spiel (nur Kinder, Lehrkräfte spielen zur Probe)
  if (a === 'meldungen' && b && m === 'POST') {
    const spiel = spielName(b);
    const s = await sitzungLesenBeliebig(request, env);
    if (s.art !== 'schueler') return json({ ok: true });
    const { kind } = await kindAusSitzung(request, env);
    const ip = await adresse(request, env);
    if (!(await drossel(env, `meld:${ip}:${kind.id}`, 120, 10 * 60 * 1000))) fehler(429, 'Zu viele Meldungen. Gleich geht es weiter.');
    const jetzt = Date.now();
    const befehle = [];
    const f = d.fortschritt;
    if (f && typeof f === 'object') {
      const zahl = (v, max) => ganzzahl(v, 0, max) ?? 0;
      befehle.push(env.DB.prepare(
        `INSERT INTO fortschritt (schueler_id, spiel, geloest, gesamt, sterne, sterne_max, stand, geaendert) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(schueler_id, spiel) DO UPDATE SET geloest = excluded.geloest, gesamt = excluded.gesamt, sterne = excluded.sterne,
           sterne_max = excluded.sterne_max, stand = excluded.stand, geaendert = excluded.geaendert`,
      ).bind(kind.id, spiel, zahl(f.geloest, 10000), zahl(f.gesamt, 10000), zahl(f.sterne, 100000), zahl(f.sterneMax, 100000), kurztext(f.stand, 80), jetzt));
    }
    const liste = Array.isArray(d.ereignisse) ? d.ereignisse.slice(0, MELDUNGEN_MAX) : [];
    for (const e of liste) {
      const aufgabe = typeof e?.a === 'string' && /^[\w.:-]{1,60}$/.test(e.a) ? e.a : null;
      if (!aufgabe || (e.art !== 'falsch' && e.art !== 'geloest')) continue;
      const falsch = e.art === 'falsch' ? 1 : 0;
      befehle.push(env.DB.prepare(
        `INSERT INTO aufgaben_statistik (schueler_id, spiel, aufgabe, titel, versuche, fehler, geloest, zuletzt) VALUES (?, ?, ?, ?, 1, ?, ?, ?)
         ON CONFLICT(schueler_id, spiel, aufgabe) DO UPDATE SET titel = CASE WHEN excluded.titel != '' THEN excluded.titel ELSE titel END,
           versuche = versuche + 1, fehler = fehler + excluded.fehler, geloest = MAX(geloest, excluded.geloest), zuletzt = excluded.zuletzt`,
      ).bind(kind.id, spiel, aufgabe, kurztext(e.t, 120), falsch, 1 - falsch, jetzt));
      // Nur Antworten aus festen Auswahllisten; Freitext wird nur gezählt (die Spiele schicken dann kein w)
      const antwort = falsch ? kurztext(e.w, 80) : '';
      if (antwort) {
        befehle.push(env.DB.prepare(
          `INSERT INTO antwort_statistik (schueler_id, spiel, aufgabe, antwort, anzahl, zuletzt) VALUES (?, ?, ?, ?, 1, ?)
           ON CONFLICT(schueler_id, spiel, aufgabe, antwort) DO UPDATE SET anzahl = anzahl + 1, zuletzt = excluded.zuletzt`,
        ).bind(kind.id, spiel, aufgabe, antwort, jetzt));
      }
    }
    if (!befehle.length) return json({ ok: true });
    try {
      await env.DB.batch(befehle);
    } catch (err) {
      if (fehltTabelle(err)) return json({ ok: false, eingerichtet: false });
      throw err;
    }
    return json({ ok: true });
  }

  // ----- Lehrkräfte
  if (a === 'lehrkraft') {
    if (b === 'anmelden' && m === 'POST') return lehrkraftAnmelden(env, request, d);
    if (b === 'passwort' && m === 'POST') {
      const { ich, sitzung } = await lehrkraftAusSitzung(request, env, { auchMitStartpasswort: true });
      if (!(await passwortPruefen(String(d.alt || ''), ich.passwort_hash, env))) fehler(403, 'Das bisherige Passwort stimmt nicht.');
      passwortRegel(d.neu);
      if (d.neu === d.alt) fehler(400, 'Das neue Passwort muss sich vom bisherigen unterscheiden.');
      await env.DB.batch([
        env.DB.prepare('UPDATE lehrkraefte SET passwort_hash = ?, passwort_neu = 0 WHERE id = ?').bind(await passwortHash(d.neu, env), ich.id),
        // andere Geräte abmelden
        env.DB.prepare("DELETE FROM sitzungen WHERE art = 'lehrkraft' AND konto_id = ? AND token_hash != ?").bind(ich.id, sitzung.hash),
      ]);
      return json({ ok: true, konto: { ...kontoLehrkraft(ich), passwortNeu: false } });
    }

    const { ich } = await lehrkraftAusSitzung(request, env);

    if (b === 'ich' && m === 'PATCH') {
      const anzeige = name(d.anzeigename, 'Der Anzeigename', 60);
      await env.DB.prepare('UPDATE lehrkraefte SET anzeigename = ? WHERE id = ?').bind(anzeige, ich.id).run();
      return json({ konto: kontoLehrkraft({ ...ich, anzeigename: anzeige }) });
    }

    if (b === 'klassen' && !c && m === 'GET') return json(await klassenUebersicht(env, ich, ganzzahl(suche.get('schule') || 0, 1, Number.MAX_SAFE_INTEGER)));

    // Name prüfen, bevor eine Klasse angelegt wird: Gibt es sie schon?
    if (b === 'klassen' && c === 'pruefen' && m === 'POST') {
      const deutung = eingabeDeuten(d);
      if (deutung.brauchtStufe) return json({ deutung, treffer: [] });
      return json({ deutung, treffer: await aehnlicheKlassen(env, deutung, ich), schuljahr: `${schuljahrEnde() - 1}/${String(schuljahrEnde()).slice(2)}` });
    }

    if (b === 'klassen' && !c && m === 'POST') {
      const deutung = eingabeDeuten(d);
      if (deutung.brauchtStufe) fehler(400, 'Bitte die Jahrgangsstufe des Kurses wählen.');
      const schluessel = schluesselFuer(ich.schule_id, deutung.schluessel);
      const doppelt = await env.DB.prepare('SELECT * FROM klassen WHERE schluessel = ?').bind(schluessel).first();
      if (doppelt) fehler(409, `Die ${anzeigeVon(doppelt)} gibt es schon. Tritt ihr bei, statt sie neu anzulegen.`, { klasseId: doppelt.id });
      const namen = namensListe(d.namen);
      if (namen.length > MAX_SCHUELER_PRO_KLASSE) fehler(400, `In eine Klasse passen höchstens ${MAX_SCHUELER_PRO_KLASSE} Kinder.`);
      const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM klassen WHERE schule_id = ?').bind(ich.schule_id).first();
      if (zahl.n >= MAX_KLASSEN) fehler(400, 'Es gibt schon sehr viele Klassen.');
      const jetzt = Date.now();
      const klasse = await env.DB.prepare(
        'INSERT INTO klassen (schule_id, art, abi_jahr, zug, kursname, schluessel, code, erstellt_von, erstellt_am) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *',
      ).bind(ich.schule_id, deutung.art, deutung.abi, deutung.zug || null, deutung.kursname || null, schluessel, await neuerKlassencode(env), ich.id, jetzt).first();
      await env.DB.prepare('INSERT INTO klasse_lehrkraefte (klasse_id, lehrkraft_id, seit) VALUES (?, ?, ?)').bind(klasse.id, ich.id, jetzt).run();
      const { neu, hinweis } = namen.length ? await kinderEintragen(env, klasse, namen) : { neu: [], hinweis: '' };
      return json({ klasse: klasseKurz(klasse, [{ id: ich.id, anzeigename: ich.anzeigename }], ich.id), karten: neu, hinweis }, 201);
    }

    if (b === 'klassen' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      if (!id) fehler(404, 'Diese Klasse gibt es nicht.');

      if (e === 'beitreten' && m === 'POST') {
        const k = await env.DB.prepare('SELECT * FROM klassen WHERE id = ?').bind(id).first();
        if (!k || k.schule_id !== ich.schule_id) fehler(404, 'Diese Klasse gibt es nicht.');
        if (istArchiv(k)) fehler(400, 'Diese Klasse ist archiviert.');
        await env.DB.prepare('INSERT OR IGNORE INTO klasse_lehrkraefte (klasse_id, lehrkraft_id, seit) VALUES (?, ?, ?)').bind(id, ich.id, Date.now()).run();
        return json(await klasseGanz(env, k, ich));
      }

      const adminModus = !!(ich.ist_admin || ich.ist_superadmin) && request.headers.get('X-Admin-Modus') === '1';
      const klasse = await meineKlasse(env, ich, id, adminModus);
      const dabei = !!(await env.DB.prepare('SELECT 1 FROM klasse_lehrkraefte WHERE klasse_id = ? AND lehrkraft_id = ?').bind(id, ich.id).first());
      const anzahlLk = async () => (await env.DB.prepare('SELECT COUNT(*) AS n FROM klasse_lehrkraefte WHERE klasse_id = ?').bind(id).first()).n;

      if (e === 'austreten' && m === 'POST') {
        if ((await anzahlLk()) <= 1) fehler(400, 'Du bist die einzige Lehrkraft dieser Klasse. Du kannst sie löschen oder eingetragen bleiben.');
        await env.DB.prepare('DELETE FROM klasse_lehrkraefte WHERE klasse_id = ? AND lehrkraft_id = ?').bind(id, ich.id).run();
        return json({ ok: true });
      }
      if (!e) {
        if (m === 'GET') return json(await klasseGanz(env, klasse, ich));
        if (m === 'DELETE') {
          if (!dabei) fehler(403, 'Löschen kann nur eine Lehrkraft, die zur Klasse gehört. Tritt ihr dafür zuerst bei.');
          if ((await anzahlLk()) > 1) fehler(400, 'Zu dieser Klasse gehören noch andere Lehrkräfte. Löschen geht erst, wenn du die letzte bist. Du kannst stattdessen austreten.');
          await meldungenLoeschen(env, 'schueler_id IN (SELECT id FROM schueler WHERE klasse_id = ?)', id);
          await env.DB.batch([
            sitzungenDerKlasseLoeschen(env, id),
            env.DB.prepare('DELETE FROM tagesstatistik WHERE schueler_id IN (SELECT id FROM schueler WHERE klasse_id = ?)').bind(id),
            env.DB.prepare('DELETE FROM spielstaende WHERE schueler_id IN (SELECT id FROM schueler WHERE klasse_id = ?)').bind(id),
            env.DB.prepare('DELETE FROM schueler WHERE klasse_id = ?').bind(id),
            env.DB.prepare('DELETE FROM klasse_spiele WHERE klasse_id = ?').bind(id),
            env.DB.prepare('DELETE FROM klasse_lehrkraefte WHERE klasse_id = ?').bind(id),
            env.DB.prepare('DELETE FROM klassen WHERE id = ?').bind(id),
          ]);
          return json({ ok: true });
        }
      }
      if (e === FUN && m === 'PUT') return funSchalten(env, id, ich, d);
      // Spiel freischalten, sperren oder einstellen
      if (e === 'spiele' && f && m === 'PUT') {
        const spiel = spielName(f);
        if (spiel === FUN) fehler(400, 'Unbekanntes Spiel.');
        const alt = await env.DB.prepare('SELECT * FROM klasse_spiele WHERE klasse_id = ? AND spiel = ?').bind(id, spiel).first();
        const frei = d.frei !== undefined ? (d.frei ? 1 : 0) : (alt ? alt.freigeschaltet : 0);
        let einst = einstellungenLesen(alt?.einstellungen);
        if (d.einstellungen && typeof d.einstellungen === 'object' && !Array.isArray(d.einstellungen)) einst = { ...einst, ...d.einstellungen };
        const text = JSON.stringify(einst);
        if (text.length > 2000) fehler(400, 'Zu viele Einstellungen.');
        // Wer zuletzt frei- oder umgeschaltet hat, steht dabei
        const von = d.frei !== undefined || !alt ? ich.id : alt.von;
        await env.DB.prepare(
          `INSERT INTO klasse_spiele (klasse_id, spiel, freigeschaltet, von, am, einstellungen) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(klasse_id, spiel) DO UPDATE SET freigeschaltet = excluded.freigeschaltet, von = excluded.von, am = excluded.am, einstellungen = excluded.einstellungen`,
        ).bind(id, spiel, frei, von, d.frei !== undefined || !alt ? Date.now() : alt.am, text).run();
        return json({ spiele: await spieleDerKlasse(env, id) });
      }
      if (e === 'schueler' && m === 'POST') {
        const { neu, hinweis } = await kinderEintragen(env, klasse, namensListe(d.namen));
        return json({ karten: neu, hinweis }, 201);
      }
      if (e === 'neue-pins' && m === 'POST') {
        const { results } = await env.DB.prepare('SELECT id, name FROM schueler WHERE klasse_id = ? ORDER BY name COLLATE NOCASE').bind(id).all();
        const karten = [];
        const befehle = [sitzungenDerKlasseLoeschen(env, id)];
        for (const s of results) {
          const pin = neuePin();
          karten.push({ id: s.id, name: s.name, pin });
          befehle.push(env.DB.prepare('UPDATE schueler SET pin_hash = ?, fehlversuche = 0, gesperrt_bis = 0 WHERE id = ?').bind(await pinHash(pin, env), s.id));
        }
        await env.DB.batch(befehle);
        return json({ karten });
      }
      // Fortschritt und Fehler aller Spiele für die Auswertung
      if (e === 'fortschritt' && m === 'GET') {
        const kinder = (await env.DB.prepare('SELECT id, name FROM schueler WHERE klasse_id = ? ORDER BY name COLLATE NOCASE').bind(id).all()).results;
        const aus = async (sql) => (await env.DB.prepare(sql).bind(id).all()).results;
        try {
          const [fortschritt, aufgaben, antworten] = await Promise.all([
            aus(`SELECT f.schueler_id AS id, f.spiel, f.geloest, f.gesamt, f.sterne, f.sterne_max AS sterneMax, f.stand, f.geaendert
                 FROM fortschritt f JOIN schueler s ON s.id = f.schueler_id WHERE s.klasse_id = ?`),
            aus(`SELECT a.schueler_id AS id, a.spiel, a.aufgabe, a.titel, a.versuche, a.fehler, a.geloest, a.zuletzt
                 FROM aufgaben_statistik a JOIN schueler s ON s.id = a.schueler_id WHERE s.klasse_id = ?`),
            aus(`SELECT w.schueler_id AS id, w.spiel, w.aufgabe, w.antwort, w.anzahl
                 FROM antwort_statistik w JOIN schueler s ON s.id = w.schueler_id WHERE s.klasse_id = ?`),
          ]);
          return json({ eingerichtet: true, kinder, fortschritt, aufgaben, antworten, schuljahrBeginn: schuljahrBeginnMs() });
        } catch (err) {
          if (fehltTabelle(err)) return json({ eingerichtet: false, kinder, fortschritt: [], aufgaben: [], antworten: [] });
          throw err;
        }
      }
      // Meister des 1x1: Tageswerte der letzten 90 Tage
      if (e === 'auswertung' && m === 'GET') {
        const seit = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
        const { results } = await env.DB.prepare(
          `SELECT t.schueler_id AS id, t.tag, t.modus, t.aufgaben, t.fehler
           FROM tagesstatistik t JOIN schueler s ON s.id = t.schueler_id
           WHERE s.klasse_id = ? AND t.tag >= ? ORDER BY t.tag`,
        ).bind(id, seit).all();
        return json({ heute: heute(), tage: results });
      }
      if (e === 'zuruecksetzen' && m === 'POST') {
        await env.DB.prepare('UPDATE schueler SET etagen_klein = 0, etagen_gross = 0 WHERE klasse_id = ?').bind(id).run();
        return json(await klasseGanz(env, klasse, ich));
      }
    }

    if (b === 'schueler' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      const s = id ? await env.DB.prepare(
        'SELECT s.* FROM schueler s JOIN klasse_lehrkraefte kl ON kl.klasse_id = s.klasse_id WHERE s.id = ? AND kl.lehrkraft_id = ?',
      ).bind(id, ich.id).first() : null;
      if (!s) fehler(404, 'Dieses Kind gibt es nicht.');
      if (e === 'pin' && m === 'POST') {
        const pin = neuePin();
        await env.DB.batch([
          env.DB.prepare('UPDATE schueler SET pin_hash = ?, fehlversuche = 0, gesperrt_bis = 0 WHERE id = ?').bind(await pinHash(pin, env), id),
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id = ?").bind(id),
        ]);
        return json({ karte: { id, name: s.name, pin } });
      }
      if (!e && m === 'PATCH') {
        const neu = name(d.name, 'Der Spitzname');
        const doppelt = await env.DB.prepare('SELECT 1 FROM schueler WHERE klasse_id = ? AND name = ? COLLATE NOCASE AND id != ?').bind(s.klasse_id, neu, id).first();
        if (doppelt) fehler(409, `„${neu}“ gibt es in dieser Klasse schon.`);
        await env.DB.prepare('UPDATE schueler SET name = ? WHERE id = ?').bind(neu, id).run();
        return json({ ok: true, name: neu });
      }
      if (!e && m === 'DELETE') {
        await meldungenLoeschen(env, 'schueler_id = ?', id);
        await env.DB.batch([
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id = ?").bind(id),
          env.DB.prepare('DELETE FROM tagesstatistik WHERE schueler_id = ?').bind(id),
          env.DB.prepare('DELETE FROM spielstaende WHERE schueler_id = ?').bind(id),
          env.DB.prepare('DELETE FROM schueler WHERE id = ?').bind(id),
        ]);
        return json({ ok: true });
      }
    }
  }

  // ----- Oberstufenlektorat
  if (a === 'lektorat') {
    if (b === 'antwort' && m === 'POST') return lektoratAntwort(env, request, d);
    if (b === 'antworten') {
      const { ich } = await lehrkraftAusSitzung(request, env);
      if (!c && m === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT aufgabe, antwort, anzahl, zuerst, zuletzt FROM lektorat_antworten ORDER BY aufgabe, anzahl DESC, antwort',
        ).all();
        return json({ antworten: results });
      }
      if (c === 'erledigt' && m === 'POST') {
        // Die Liste gilt für alle Schulen, und einordnen kann nur, wer die Spieldateien bearbeitet
        if (!ich.ist_superadmin) fehler(403, 'Antworten einordnen kann nur der Superadmin.');
        const aufgabe = String(d.aufgabe || '');
        const antwort = String(d.antwort ?? '');
        if (!aufgabe || !antwort) fehler(400, 'Aufgabe oder Antwort fehlt.');
        await env.DB.prepare('DELETE FROM lektorat_antworten WHERE aufgabe = ? AND antwort = ?').bind(aufgabe, antwort).run();
        return json({ ok: true });
      }
    }
  }

  // ----- Verwaltung: Schulen (nur Superadmin) und Lehrkräfte (Superadmin und Schuladmins)
  if (a === 'admin') {
    const { ich } = await lehrkraftAusSitzung(request, env);
    if (!ich.ist_admin && !ich.ist_superadmin) fehler(403, 'Dafür brauchst du das Verwaltungsrecht.');
    const nurSuperadmin = (text) => ich.ist_superadmin || fehler(403, text);

    if (b === 'schulen') {
      nurSuperadmin('Schulen kann nur der Superadmin verwalten.');
      const schulname = async (ausser = 0) => {
        const neu = name(d.name, 'Der Name der Schule', 120);
        if (await env.DB.prepare('SELECT 1 FROM schulen WHERE name = ? AND id != ?').bind(neu, ausser).first()) fehler(409, `Die Schule „${neu}“ gibt es schon.`);
        return neu;
      };
      if (!c && m === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT s.id, s.name,
                  (SELECT COUNT(*) FROM lehrkraefte l WHERE l.schule_id = s.id) AS lehrkraefte,
                  (SELECT COUNT(*) FROM lehrkraefte l WHERE l.schule_id = s.id AND l.ist_admin = 1 AND l.ist_superadmin = 0) AS admins,
                  (SELECT COUNT(*) FROM klassen k WHERE k.schule_id = s.id) AS klassen,
                  (SELECT COUNT(*) FROM schueler x JOIN klassen k ON k.id = x.klasse_id WHERE k.schule_id = s.id) AS kinder
           FROM schulen s ORDER BY s.name COLLATE NOCASE`,
        ).all();
        return json({ schulen: results.map((s) => ({ ...s, eigene: s.id === ich.schule_id })) });
      }
      if (!c && m === 'POST') {
        const neu = await schulname();
        const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM schulen').first();
        if (zahl.n >= MAX_SCHULEN) fehler(400, 'Es gibt schon sehr viele Schulen.');
        const s = await env.DB.prepare('INSERT INTO schulen (name, erstellt_am) VALUES (?, ?) RETURNING id, name').bind(neu, Date.now()).first();
        return json({ schule: s }, 201);
      }
      const schule = c ? await schuleLaden(env, ganzzahl(c, 1, Number.MAX_SAFE_INTEGER)) : null;
      if (!schule) fehler(404, 'Diese Schule gibt es nicht.');
      if (m === 'PATCH') {
        const neu = await schulname(schule.id);
        await env.DB.prepare('UPDATE schulen SET name = ? WHERE id = ?').bind(neu, schule.id).run();
        return json({ schule: { id: schule.id, name: neu } });
      }
      if (m === 'DELETE') {
        // Nur leere Schulen, damit nie versehentlich Klassen und Spielstände verschwinden
        const weg = await env.DB.prepare(
          `DELETE FROM schulen WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM lehrkraefte WHERE schule_id = ?1)
           AND NOT EXISTS (SELECT 1 FROM klassen WHERE schule_id = ?1) RETURNING id`,
        ).bind(schule.id).first();
        if (!weg) fehler(400, 'Löschen geht nur, wenn die Schule keine Lehrkräfte und keine Klassen mehr hat.');
        return json({ ok: true });
      }
    }

    if (b === 'lehrkraefte' && !c) {
      // Schuladmins arbeiten immer in der eigenen Schule, egal was die Anfrage sagt
      const wunsch = ganzzahl((m === 'GET' ? suche.get('schule') : d.schule) || 0, 1, Number.MAX_SAFE_INTEGER);
      const schule = await schuleLaden(env, ich.ist_superadmin && wunsch ? wunsch : ich.schule_id);
      if (!schule) fehler(404, 'Diese Schule gibt es nicht.');
      if (m === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT l.*, (SELECT COUNT(*) FROM klasse_lehrkraefte kl WHERE kl.lehrkraft_id = l.id) AS klassen
           FROM lehrkraefte l WHERE l.schule_id = ? ORDER BY l.anzeigename COLLATE NOCASE`,
        ).bind(schule.id).all();
        return json({
          schule,
          lehrkraefte: results.map((l) => ({
            ...kontoLehrkraft({ ...l, schule_name: schule.name }),
            klassen: l.klassen,
            letzteAnmeldung: l.letzte_anmeldung,
            ich: l.id === ich.id,
            verwaltbar: darfLehrkraft(ich, l),
          })),
        });
      }
      if (m === 'POST') {
        if (d.admin) nurSuperadmin('Schuladmins ernennt nur der Superadmin.');
        const benutzer = name(d.benutzername, 'Der Benutzername', 40).toLowerCase().replace(/\s+/g, '.');
        const anzeige = name(d.anzeigename || benutzer, 'Der Anzeigename', 60);
        const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lehrkraefte WHERE schule_id = ?').bind(schule.id).first();
        if (zahl.n >= MAX_LEHRKRAEFTE) fehler(400, 'Es gibt schon sehr viele Konten an dieser Schule.');
        if (benutzer.includes(':')) fehler(400, 'Der Benutzername darf keinen Doppelpunkt enthalten.');
        // Benutzernamen gelten pro Schule: „mueller“ darf es an jeder Schule einmal geben
        const gespeichert = schluesselFuer(schule.id, benutzer);
        if (await env.DB.prepare('SELECT 1 FROM lehrkraefte WHERE benutzername = ?').bind(gespeichert).first()) fehler(409, `Den Benutzernamen „${benutzer}“ gibt es an dieser Schule schon.`);
        const start = neuesStartpasswort();
        const l = await env.DB.prepare('INSERT INTO lehrkraefte (schule_id, benutzername, anzeigename, passwort_hash, ist_admin, passwort_neu, erstellt_am) VALUES (?, ?, ?, ?, ?, 1, ?) RETURNING *')
          .bind(schule.id, gespeichert, anzeige, await passwortHash(start, env), d.admin ? 1 : 0, Date.now()).first();
        return json({ lehrkraft: kontoLehrkraft({ ...l, schule_name: schule.name }), startpasswort: start }, 201);
      }
    }
    if (b === 'lehrkraefte' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      const l = id ? await env.DB.prepare('SELECT * FROM lehrkraefte WHERE id = ?').bind(id).first() : null;
      if (!l || !darfSchule(ich, l.schule_id)) fehler(404, 'Dieses Konto gibt es nicht.');
      if (l.id === ich.id) fehler(400, e === 'passwort' ? 'Dein eigenes Passwort änderst du im Menü unter „Mein Konto“.' : 'Dein eigenes Konto kannst du hier nicht ändern oder löschen.');
      if (!darfLehrkraft(ich, l)) fehler(403, 'Konten von Admins kann nur der Superadmin ändern.');
      // Zum Schuladmin machen oder das Recht wieder nehmen
      if (!e && m === 'PATCH') {
        nurSuperadmin('Schuladmins ernennt nur der Superadmin.');
        if (typeof d.admin !== 'boolean') fehler(400, 'Die Anfrage ist ungültig.');
        await env.DB.prepare('UPDATE lehrkraefte SET ist_admin = ? WHERE id = ?').bind(d.admin ? 1 : 0, id).run();
        return json({ ok: true, admin: d.admin });
      }
      if (e === 'passwort' && m === 'POST') {
        const start = neuesStartpasswort();
        await env.DB.batch([
          env.DB.prepare('UPDATE lehrkraefte SET passwort_hash = ?, passwort_neu = 1, fehlversuche = 0, gesperrt_bis = 0 WHERE id = ?').bind(await passwortHash(start, env), id),
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'lehrkraft' AND konto_id = ?").bind(id),
        ]);
        return json({ startpasswort: start });
      }
      if (!e && m === 'DELETE') {
        // Die Klassen bleiben bestehen, nur die Zuordnung zu dieser Lehrkraft fällt weg
        await env.DB.batch([
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'lehrkraft' AND konto_id = ?").bind(id),
          env.DB.prepare('DELETE FROM klasse_lehrkraefte WHERE lehrkraft_id = ?').bind(id),
          env.DB.prepare('UPDATE klassen SET erstellt_von = NULL WHERE erstellt_von = ?').bind(id),
          env.DB.prepare('UPDATE klasse_spiele SET von = NULL WHERE von = ?').bind(id),
          env.DB.prepare('DELETE FROM lehrkraefte WHERE id = ?').bind(id),
        ]);
        return json({ ok: true });
      }
    }
  }

  return fehler(404, 'Diese Adresse gibt es nicht.');
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const teile = [].concat(params.pfad || []).filter(Boolean);
  try {
    if (!env.DB) return json({ ok: false, fehler: 'Die Datenbank ist noch nicht verbunden (Bindung „DB“ fehlt).' }, 503);
    if (!env.GEHEIMNIS || String(env.GEHEIMNIS).length < 16) return json({ ok: false, fehler: 'In Cloudflare fehlt die Einstellung GEHEIMNIS (mindestens 16 Zeichen).' }, 503);
    // Nur Anfragen von der eigenen Seite (Schutz, falls jemand die Schnittstelle von fremden Seiten aus anspricht)
    const herkunft = request.headers.get('Origin');
    if (herkunft && herkunft !== new URL(request.url).origin) return json({ fehler: 'Nicht erlaubt.' }, 403);
    await schulenEinrichten(env);
    return await verteilen(request, env, teile);
  } catch (err) {
    if (err instanceof HttpFehler) return json({ fehler: err.message, ...err.extra }, err.status);
    console.error(err);
    return json({ fehler: 'Auf dem Server ist ein Fehler passiert. Bitte später noch einmal versuchen.' }, 500);
  }
}
