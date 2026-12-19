// Server-Schnittstelle für „Meister des 1x1“ (Cloudflare Pages Functions)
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
const ETAGEN_KAPAZITAET = 30;                     // so viele Etagen dürfen auf einmal kommen
const MS_PRO_ETAGE = 1200;                        // danach höchstens eine Etage pro 1,2 Sekunden
const MAX_SCHUELER_PRO_KLASSE = 40;
const MAX_KLASSEN_PRO_LEHRKRAFT = 40;
const MAX_LEHRKRAEFTE = 60;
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
function namensListe(roh) {
  const liste = (Array.isArray(roh) ? roh : String(roh ?? '').split(/\r?\n|,|;/))
    .map((n) => String(n).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return liste.map((n) => name(n, 'Der Spitzname'));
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
async function aufraeumen(env) {
  const jetzt = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sitzungen WHERE laeuft_ab < ?').bind(jetzt),
    env.DB.prepare('DELETE FROM drosselung WHERE fenster_start < ?').bind(jetzt - 24 * 60 * 60 * 1000),
    env.DB.prepare('DELETE FROM tagesstatistik WHERE tag < ?').bind(new Date(jetzt - STATISTIK_TAGE * 86400000).toISOString().slice(0, 10)),
  ]);
}

// ---------- Kinder
async function schuelerAusSitzung(request, env) {
  const s = await sitzungLesen(request, env, 'schueler');
  const k = await env.DB.prepare(
    `SELECT s.*, k.name AS klasse, k.code, k.rangliste, k.modus, k.gross_mit_klein FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE s.id = ?`,
  ).bind(s.konto_id).first();
  if (!k) fehler(401, 'Dieses Konto gibt es nicht mehr. Bitte frag deine Lehrkraft.');
  return { sitzung: s, kind: k };
}
const turmVon = (k) => ({ klein: k.etagen_klein, gross: k.etagen_gross });
const MODI = ['beide', 'klein', 'gross'];
const einstellungenVon = (k) => ({ modus: MODI.includes(k.modus) ? k.modus : 'beide', grossMitKlein: !!k.gross_mit_klein });
// Kalendertag in Deutschland, z. B. 2026-12-19
const heute = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
const STATISTIK_TAGE = 400; // so lange bleibt die Tagesauswertung gespeichert

async function klasseFuerKinder(env, request, code) {
  const c = String(code || '').toUpperCase().trim();
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `code:${ip}`, 20, 10 * 60 * 1000)) fehler(429, 'Zu viele falsche Klassencodes. Bitte warte ein paar Minuten.');
  const klasse = /^TURM-[A-Z0-9]{4}$/.test(c) ? await env.DB.prepare('SELECT id, name, code FROM klassen WHERE code = ?').bind(c).first() : null;
  if (!klasse) {
    await drossel(env, `code:${ip}`, 20, 10 * 60 * 1000);
    fehler(404, 'Diesen Klassencode gibt es nicht.');
  }
  const { results } = await env.DB.prepare('SELECT id, name FROM schueler WHERE klasse_id = ? ORDER BY name COLLATE NOCASE').bind(klasse.id).all();
  return json({ klasse: klasse.name, code: klasse.code, schueler: results });
}

async function schuelerAnmelden(env, request, d) {
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `pin:${ip}`, 100, 10 * 60 * 1000)) fehler(429, 'Zu viele falsche PINs von diesem Gerät. Bitte warte ein paar Minuten.');
  const id = ganzzahl(d.schuelerId, 1, Number.MAX_SAFE_INTEGER);
  const pin = String(d.pin ?? '');
  const code = String(d.code || '').toUpperCase().trim();
  if (!id || !/^\d{4}$/.test(pin)) fehler(400, 'Die PIN hat vier Ziffern.');
  const k = await env.DB.prepare(
    'SELECT s.*, k.name AS klasse, k.code, k.rangliste, k.modus, k.gross_mit_klein FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE s.id = ? AND k.code = ?',
  ).bind(id, code).first();
  if (!k) fehler(404, 'Diesen Namen gibt es in der Klasse nicht mehr.');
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
  return json({ ...s, name: k.name, klasse: k.klasse, code: k.code, turm: turmVon(k), rangliste: !!k.rangliste, einstellungen: einstellungenVon(k) });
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
  // Tagesauswertung für die Lehrkraft: erledigte Aufgaben (richtig + falsch) und Fehler je Tag und 1x1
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
  if (!kind.rangliste) fehler(403, 'Die Rangliste ist für deine Klasse ausgeschaltet.');
  const { results } = await env.DB.prepare('SELECT id, name, etagen_klein + etagen_gross AS etagen FROM schueler WHERE klasse_id = ?').bind(kind.klasse_id).all();
  return json({ klasse: kind.klasse, schueler: results.map((s) => ({ name: s.name, etagen: s.etagen, ich: s.id === kind.id })) });
}

// ---------- Lehrkräfte
async function lehrkraftAusSitzung(request, env, { auchMitStartpasswort = false } = {}) {
  const s = await sitzungLesen(request, env, 'lehrkraft');
  const l = await env.DB.prepare('SELECT * FROM lehrkraefte WHERE id = ?').bind(s.konto_id).first();
  if (!l) fehler(401, 'Dieses Konto gibt es nicht mehr.');
  if (l.passwort_neu && !auchMitStartpasswort) fehler(403, 'Bitte wähle zuerst ein eigenes Passwort.', { passwortNeu: true });
  return { sitzung: s, ich: l };
}
const lehrkraftOeffentlich = (l) => ({ id: l.id, benutzername: l.benutzername, anzeigename: l.anzeigename, admin: !!l.ist_admin, passwortNeu: !!l.passwort_neu });

async function lehrkraftAnmelden(env, request, d) {
  const ip = await adresse(request, env);
  if (await istGedrosselt(env, `pw:${ip}`, 20, 15 * 60 * 1000)) fehler(429, 'Zu viele Fehlversuche von diesem Gerät. Bitte warte 15 Minuten.');
  const benutzer = String(d.benutzername || '').trim();
  const pw = String(d.passwort || '');
  const l = benutzer ? await env.DB.prepare('SELECT * FROM lehrkraefte WHERE benutzername = ?').bind(benutzer).first() : null;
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
    fehler(403, 'Benutzername oder Passwort stimmt nicht.');
  }
  await env.DB.prepare('UPDATE lehrkraefte SET fehlversuche = 0, gesperrt_bis = 0, letzte_anmeldung = ? WHERE id = ?').bind(jetzt, l.id).run();
  await aufraeumen(env);
  const s = await sitzungAnlegen(env, 'lehrkraft', l.id);
  return json({ ...s, lehrkraft: lehrkraftOeffentlich(l) });
}

async function eigeneKlasse(env, ich, id) {
  const k = await env.DB.prepare('SELECT * FROM klassen WHERE id = ? AND lehrkraft_id = ?').bind(id, ich.id).first();
  if (!k) fehler(404, 'Diese Klasse gibt es nicht.');
  return k;
}
async function neuerKlassencode(env) {
  for (let i = 0; i < 20; i++) {
    const code = `TURM-${zufallsText(CODE_ZEICHEN, 4)}`;
    if (!(await env.DB.prepare('SELECT 1 FROM klassen WHERE code = ?').bind(code).first())) return code;
  }
  return fehler(500, 'Kein freier Klassencode gefunden. Bitte noch einmal versuchen.');
}
const klasseOeffentlich = (k) => ({ id: k.id, name: k.name, code: k.code, rangliste: !!k.rangliste, ...einstellungenVon(k), erstelltAm: k.erstellt_am });
function modusAusEingabe(v, alt = 'beide') {
  if (v === undefined) return alt;
  if (!MODI.includes(v)) fehler(400, 'Unbekannte Auswahl für das 1x1.');
  return v;
}

// Neue Kinder in eine Klasse eintragen. Doppelte Namen bekommen eine Nummer.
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

async function klasseMitKindern(env, klasse) {
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.name, s.etagen_klein, s.etagen_gross, s.gesperrt_bis,
            COALESCE(SUM(t.aufgaben), 0) AS aufgaben, COALESCE(SUM(t.fehler), 0) AS fehler
     FROM schueler s LEFT JOIN tagesstatistik t ON t.schueler_id = s.id
     WHERE s.klasse_id = ? GROUP BY s.id ORDER BY s.name COLLATE NOCASE`,
  ).bind(klasse.id).all();
  const jetzt = Date.now();
  return {
    klasse: klasseOeffentlich(klasse),
    schueler: results.map((s) => ({ id: s.id, name: s.name, klein: s.etagen_klein, gross: s.etagen_gross, gesperrt: s.gesperrt_bis > jetzt, aufgaben: s.aufgaben, fehler: s.fehler })),
  };
}

const sitzungenDerKlasseLoeschen = (env, klasseId) => env.DB.prepare(
  "DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id IN (SELECT id FROM schueler WHERE klasse_id = ?)",
).bind(klasseId);

// ---------- Weiterleitung der Adressen
async function verteilen(request, env, teile) {
  const m = request.method;
  const d = await lesen(request);
  const [a, b, c, e] = teile;

  // Ist alles eingerichtet?
  if (a === 'status' && m === 'GET') {
    const anzahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lehrkraefte').first();
    return json({ ok: true, eingerichtet: anzahl.n > 0 });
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
    await env.DB.prepare('INSERT INTO lehrkraefte (benutzername, anzeigename, passwort_hash, ist_admin, passwort_neu, erstellt_am) VALUES (?, ?, ?, 1, 0, ?)')
      .bind(benutzer, anzeige, await passwortHash(d.passwort, env), Date.now()).run();
    return json({ ok: true });
  }

  // ----- Kinder
  if (a === 'klasse' && b && m === 'GET') return klasseFuerKinder(env, request, decodeURIComponent(b));
  if (a === 'schueler') {
    if (b === 'anmelden' && m === 'POST') return schuelerAnmelden(env, request, d);
    if (b === 'abmelden' && m === 'POST') {
      const s = await sitzungLesen(request, env, 'schueler').catch(() => null);
      if (s) await env.DB.prepare('DELETE FROM sitzungen WHERE token_hash = ?').bind(s.hash).run();
      return json({ ok: true });
    }
    const { kind } = await schuelerAusSitzung(request, env);
    if (b === 'ich' && m === 'GET') return json({ name: kind.name, klasse: kind.klasse, turm: turmVon(kind), rangliste: !!kind.rangliste, einstellungen: einstellungenVon(kind) });
    if (b === 'etagen' && m === 'POST') return etagenMelden(env, kind, d);
    if (b === 'rangliste' && m === 'GET') return ranglisteFuerKind(env, kind);
  }

  // ----- Lehrkräfte
  if (a === 'lehrkraft') {
    if (b === 'anmelden' && m === 'POST') return lehrkraftAnmelden(env, request, d);
    if (b === 'abmelden' && m === 'POST') {
      const s = await sitzungLesen(request, env, 'lehrkraft').catch(() => null);
      if (s) await env.DB.prepare('DELETE FROM sitzungen WHERE token_hash = ?').bind(s.hash).run();
      return json({ ok: true });
    }
    if (b === 'ich' && m === 'GET') {
      const { ich } = await lehrkraftAusSitzung(request, env, { auchMitStartpasswort: true });
      return json({ lehrkraft: lehrkraftOeffentlich(ich) });
    }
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
      return json({ ok: true });
    }

    const { ich } = await lehrkraftAusSitzung(request, env);

    if (b === 'klassen' && !c) {
      if (m === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT k.*, COUNT(s.id) AS anzahl, COALESCE(SUM(s.etagen_klein + s.etagen_gross), 0) AS etagen
           FROM klassen k LEFT JOIN schueler s ON s.klasse_id = k.id
           WHERE k.lehrkraft_id = ? GROUP BY k.id ORDER BY k.name COLLATE NOCASE`,
        ).bind(ich.id).all();
        return json({ klassen: results.map((k) => ({ ...klasseOeffentlich(k), anzahl: k.anzahl, etagen: k.etagen })) });
      }
      if (m === 'POST') {
        const klassenname = name(d.name, 'Der Klassenname', 30);
        const namen = namensListe(d.namen);
        if (namen.length > MAX_SCHUELER_PRO_KLASSE) fehler(400, `In eine Klasse passen höchstens ${MAX_SCHUELER_PRO_KLASSE} Kinder.`);
        const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM klassen WHERE lehrkraft_id = ?').bind(ich.id).first();
        if (zahl.n >= MAX_KLASSEN_PRO_LEHRKRAFT) fehler(400, `Du hast schon ${MAX_KLASSEN_PRO_LEHRKRAFT} Klassen. Lösche zuerst eine alte.`);
        const code = await neuerKlassencode(env);
        const klasse = await env.DB.prepare('INSERT INTO klassen (lehrkraft_id, name, code, modus, gross_mit_klein, erstellt_am) VALUES (?, ?, ?, ?, ?, ?) RETURNING *')
          .bind(ich.id, klassenname, code, modusAusEingabe(d.modus), d.grossMitKlein ? 1 : 0, Date.now()).first();
        const { neu, hinweis } = namen.length ? await kinderEintragen(env, klasse, namen) : { neu: [], hinweis: '' };
        return json({ klasse: klasseOeffentlich(klasse), karten: neu, hinweis }, 201);
      }
    }

    if (b === 'klassen' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      if (!id) fehler(404, 'Diese Klasse gibt es nicht.');
      const klasse = await eigeneKlasse(env, ich, id);
      if (!e) {
        if (m === 'GET') return json(await klasseMitKindern(env, klasse));
        if (m === 'PATCH') {
          const neuName = d.name !== undefined ? name(d.name, 'Der Klassenname', 30) : klasse.name;
          const rang = d.rangliste !== undefined ? (d.rangliste ? 1 : 0) : klasse.rangliste;
          const modus = modusAusEingabe(d.modus, klasse.modus);
          const mitKlein = d.grossMitKlein !== undefined ? (d.grossMitKlein ? 1 : 0) : klasse.gross_mit_klein;
          const k = await env.DB.prepare('UPDATE klassen SET name = ?, rangliste = ?, modus = ?, gross_mit_klein = ? WHERE id = ? RETURNING *')
            .bind(neuName, rang, modus, mitKlein, id).first();
          return json({ klasse: klasseOeffentlich(k) });
        }
        if (m === 'DELETE') {
          await env.DB.batch([sitzungenDerKlasseLoeschen(env, id), env.DB.prepare('DELETE FROM klassen WHERE id = ?').bind(id)]);
          return json({ ok: true });
        }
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
      if (e === 'auswertung' && m === 'GET') {
        // Tageswerte der letzten 90 Tage, nur für die Lehrkraft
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
        return json(await klasseMitKindern(env, klasse));
      }
    }

    if (b === 'schueler' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      const s = id ? await env.DB.prepare(
        'SELECT s.* FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE s.id = ? AND k.lehrkraft_id = ?',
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
        await env.DB.batch([
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id = ?").bind(id),
          env.DB.prepare('DELETE FROM schueler WHERE id = ?').bind(id),
        ]);
        return json({ ok: true });
      }
    }
  }

  // ----- Verwaltung der Lehrkräfte (nur mit Verwaltungsrecht)
  if (a === 'admin') {
    const { ich } = await lehrkraftAusSitzung(request, env);
    if (!ich.ist_admin) fehler(403, 'Dafür brauchst du das Verwaltungsrecht.');
    if (b === 'lehrkraefte' && !c) {
      if (m === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT l.*, (SELECT COUNT(*) FROM klassen k WHERE k.lehrkraft_id = l.id) AS klassen
           FROM lehrkraefte l ORDER BY l.anzeigename COLLATE NOCASE`,
        ).all();
        return json({ lehrkraefte: results.map((l) => ({ ...lehrkraftOeffentlich(l), klassen: l.klassen, letzteAnmeldung: l.letzte_anmeldung, ich: l.id === ich.id })) });
      }
      if (m === 'POST') {
        const benutzer = name(d.benutzername, 'Der Benutzername', 40).toLowerCase().replace(/\s+/g, '.');
        const anzeige = name(d.anzeigename || benutzer, 'Der Anzeigename', 60);
        const zahl = await env.DB.prepare('SELECT COUNT(*) AS n FROM lehrkraefte').first();
        if (zahl.n >= MAX_LEHRKRAEFTE) fehler(400, 'Es gibt schon sehr viele Konten.');
        if (await env.DB.prepare('SELECT 1 FROM lehrkraefte WHERE benutzername = ?').bind(benutzer).first()) fehler(409, `Den Benutzernamen „${benutzer}“ gibt es schon.`);
        const start = neuesStartpasswort();
        const l = await env.DB.prepare('INSERT INTO lehrkraefte (benutzername, anzeigename, passwort_hash, ist_admin, passwort_neu, erstellt_am) VALUES (?, ?, ?, ?, 1, ?) RETURNING *')
          .bind(benutzer, anzeige, await passwortHash(start, env), d.admin ? 1 : 0, Date.now()).first();
        return json({ lehrkraft: lehrkraftOeffentlich(l), startpasswort: start }, 201);
      }
    }
    if (b === 'lehrkraefte' && c) {
      const id = ganzzahl(c, 1, Number.MAX_SAFE_INTEGER);
      const l = id ? await env.DB.prepare('SELECT * FROM lehrkraefte WHERE id = ?').bind(id).first() : null;
      if (!l) fehler(404, 'Dieses Konto gibt es nicht.');
      if (e === 'passwort' && m === 'POST') {
        if (l.id === ich.id) fehler(400, 'Dein eigenes Passwort änderst du unter „Mein Konto“.');
        const start = neuesStartpasswort();
        await env.DB.batch([
          env.DB.prepare('UPDATE lehrkraefte SET passwort_hash = ?, passwort_neu = 1, fehlversuche = 0, gesperrt_bis = 0 WHERE id = ?').bind(await passwortHash(start, env), id),
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'lehrkraft' AND konto_id = ?").bind(id),
        ]);
        return json({ startpasswort: start });
      }
      if (!e && m === 'DELETE') {
        if (l.id === ich.id) fehler(400, 'Du kannst dein eigenes Konto nicht löschen.');
        await env.DB.batch([
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'schueler' AND konto_id IN (SELECT s.id FROM schueler s JOIN klassen k ON k.id = s.klasse_id WHERE k.lehrkraft_id = ?)").bind(id),
          env.DB.prepare("DELETE FROM sitzungen WHERE art = 'lehrkraft' AND konto_id = ?").bind(id),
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
    return await verteilen(request, env, teile);
  } catch (err) {
    if (err instanceof HttpFehler) return json({ fehler: err.message, ...err.extra }, err.status);
    console.error(err);
    return json({ fehler: 'Auf dem Server ist ein Fehler passiert. Bitte später noch einmal versuchen.' }, 500);
  }
}
