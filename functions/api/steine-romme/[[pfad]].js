// Mehrspieler für SteineRommé: Lobby, Züge und Wertung (Cloudflare Pages Functions).
// Alle Adressen unter /api/steine-romme/ landen in dieser Datei. Sie nutzt die Anmeldung und die Datenbank der
// Plattform mit und legt ihre eine Tabelle beim ersten Aufruf selbst an. Alte Partien löscht sie von allein.
//
// Der Server kennt alle Steine und prüft jeden Zug. An die Geräte geht nur, was die Person sehen darf.
// Die Geräte fragen regelmäßig nach. Dabei laufen auch die Zeit und die Züge der Computergegner weiter.
import { MAX_SPIELER, ZUGZEIT_MS } from '../../../steine-romme/js/regeln.js';
import { neuePartie, neueRunde, legen, ziehen, zeitUm, sicht, zufall, RegelFehler } from '../../../steine-romme/js/partie.js';
import { computerZug } from '../../../steine-romme/js/computer.js';

const CODE_ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I/L
const CODE_LAENGE = 4;
const ALT_NACH_MS = 3 * 60 * 60 * 1000;  // unbenutzte Partien verschwinden nach 3 Stunden
const NACHLAUF_MS = 5000;                // so lange darf der letzte Zug nach Ablauf der Zeit noch ankommen
const COMPUTER_DENKT_MS = 2500;
const WEG_NACH_MS = 75 * 1000;           // wer sich so lange nicht meldet, für den spielt der Computer
const GESEHEN_ALLE_MS = 15 * 1000;       // so oft wird höchstens notiert, dass jemand da ist
const COMPUTER_GRENZE = 100000;          // Rechenaufwand pro Zug, der Server hat wenig Zeit
const COMPUTER_NAMEN = ['Basalt', 'Quarz', 'Marmor', 'Granit'];

class HttpFehler extends Error {
  constructor(status, text, extra = {}) {
    super(text);
    this.status = status;
    this.extra = extra;
  }
}
const fehler = (status, text, extra) => { throw new HttpFehler(status, text, extra); };
const json = (daten, status = 200) => new Response(JSON.stringify(daten), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

// ---------- Wer fragt? (gleiche Sitzungen wie in functions/api/[[pfad]].js)
async function kontoLesen(request, env) {
  const kopf = request.headers.get('Authorization') || '';
  const token = kopf.startsWith('Bearer ') ? kopf.slice(7).trim() : '';
  if (!token || token.length > 100) fehler(401, 'Bitte melde dich an.');
  const roh = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
  const hash = btoa(String.fromCharCode(...roh)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const s = await env.DB.prepare(
    `SELECT si.art, si.konto_id, si.laeuft_ab, COALESCE(s.name, l.anzeigename) AS name, COALESCE(k.schule_id, l.schule_id) AS schule, l.passwort_neu, f.freigeschaltet AS fun
     FROM sitzungen si
     LEFT JOIN schueler s ON si.art = 'schueler' AND s.id = si.konto_id
     LEFT JOIN klassen k ON k.id = s.klasse_id
     LEFT JOIN klasse_spiele f ON f.klasse_id = s.klasse_id AND f.spiel = 'fun-games'
     LEFT JOIN lehrkraefte l ON si.art = 'lehrkraft' AND l.id = si.konto_id
     WHERE si.token_hash = ?`,
  ).bind(hash).first();
  if (!s || s.laeuft_ab < Date.now() || !s.name || s.passwort_neu) fehler(401, 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
  // Kinder dürfen nur, solange eine Lehrkraft die Fun Games für die Klasse eingeschaltet hat
  if (s.art === 'schueler' && !s.fun) fehler(403, 'Die Fun Games sind gerade ausgeschaltet.', { gesperrt: true });
  return { zeichen: (s.art === 'lehrkraft' ? 'l' : 's') + s.konto_id, name: s.name, schule: s.schule };
}

// ---------- Partien in der Datenbank
let tabelleBereit = false;
async function tabelleEinrichten(env) {
  if (tabelleBereit) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS steine_partien (
      code TEXT PRIMARY KEY, schule_id INTEGER NOT NULL, stand TEXT NOT NULL,
      version INTEGER NOT NULL, gesehen TEXT NOT NULL DEFAULT '{}', geaendert INTEGER NOT NULL
    )`,
  ).run();
  tabelleBereit = true;
}

async function laden(env, ich, code) {
  const z = /^[A-Z0-9]{4}$/.test(code) ? await env.DB.prepare('SELECT * FROM steine_partien WHERE code = ? AND schule_id = ?').bind(code, ich.schule).first() : null;
  if (!z || z.geaendert < Date.now() - ALT_NACH_MS) fehler(404, 'Diese Partie gibt es nicht. Prüfe den Code.');
  return { code: z.code, version: z.version, stand: JSON.parse(z.stand), gesehen: JSON.parse(z.gesehen) };
}

// Speichert nur, wenn niemand schneller war. Sonst lädt der Aufrufer neu und versucht es noch einmal.
async function speichern(env, p) {
  const r = await env.DB.prepare('UPDATE steine_partien SET stand = ?, version = version + 1, geaendert = ? WHERE code = ? AND version = ? RETURNING version')
    .bind(JSON.stringify(p.stand), Date.now(), p.code, p.version).first();
  if (!r) return false;
  p.version = r.version;
  return true;
}
async function aendern(env, ich, code, tun) {
  for (let i = 0; i < 6; i++) {
    const p = await laden(env, ich, code);
    // false: Es gibt nichts zu ändern
    if (tun(p) === false || await speichern(env, p)) return p;
  }
  return fehler(409, 'Gerade ist viel los. Bitte versuch es noch einmal.');
}
async function daSein(env, p, ich) {
  const jetzt = Date.now();
  if (jetzt - (p.gesehen[ich.zeichen] || 0) < GESEHEN_ALLE_MS) return;
  p.gesehen[ich.zeichen] = jetzt;
  await env.DB.prepare('UPDATE steine_partien SET gesehen = json_set(gesehen, ?, ?) WHERE code = ?').bind(`$.${ich.zeichen}`, jetzt, p.code).run();
}

// ---------- Plätze. stand: { leiter, stark, jokerBeginn, sitze: [{ konto, name, computer, weg }], partie }
const platzVon = (stand, ich) => stand.sitze.findIndex((s) => s.konto === ich.zeichen);
const istDa = (p, sitz, jetzt) => !sitz.weg && jetzt - (p.gesehen[sitz.konto] || 0) < WEG_NACH_MS;
function nurLeiter(stand, ich) {
  if (stand.leiter !== ich.zeichen) fehler(403, 'Das darf nur, wer die Partie eröffnet hat.');
}

// Was in der Zwischenzeit passiert ist: Computerzüge und abgelaufene Zeit. true, wenn sich etwas geändert hat.
function vorantreiben(p, jetzt = Date.now()) {
  // Ist die Spielleitung nicht mehr da, übernimmt die nächste Person, damit niemand feststeckt
  const { stand } = p;
  const leiter = stand.sitze.find((s) => s.konto === stand.leiter);
  const naechste = !leiter || !istDa(p, leiter, jetzt) ? stand.sitze.find((s) => s.konto && istDa(p, s, jetzt)) : null;
  if (naechste) stand.leiter = naechste.konto;
  return zugWeiter(p, jetzt) || !!naechste;
}
function zugWeiter(p, jetzt) {
  const spiel = p.stand.partie;
  if (!spiel || spiel.phase !== 'laeuft') return false;
  const sitz = p.stand.sitze[spiel.dran];
  const vergangen = jetzt - spiel.seit;
  if (sitz.computer || !istDa(p, sitz, jetzt)) {
    if (vergangen < COMPUTER_DENKT_MS) return false;
    computerZug(spiel, jetzt, spiel.stark, COMPUTER_GRENZE);
    return true;
  }
  if (vergangen < ZUGZEIT_MS + NACHLAUF_MS) return false;
  zeitUm(spiel, spiel.dran, null, jetzt);
  return true;
}

function antwort(p, ich, extra = {}) {
  const jetzt = Date.now();
  const { stand } = p;
  const i = platzVon(stand, ich);
  if (i < 0) fehler(403, 'Du spielst in dieser Partie nicht mit.');
  const kopf = { code: p.code, version: p.version, leiter: stand.leiter === ich.zeichen, leiterName: stand.sitze.find((s) => s.konto === stand.leiter)?.name || '', stark: stand.stark, jokerBeginn: !!stand.jokerBeginn, ...extra };
  const da = stand.sitze.map((s) => !!s.computer || istDa(p, s, jetzt));
  if (!stand.partie) {
    return { ...kopf, phase: 'lobby', plaetze: MAX_SPIELER, spieler: stand.sitze.map((s, k) => ({ name: s.name, computer: !!s.computer, leiter: s.konto === stand.leiter, ich: k === i, da: da[k] })) };
  }
  const blick = sicht(stand.partie, i, jetzt);
  blick.spieler.forEach((s, k) => (s.da = da[k]));
  return { ...kopf, ...blick };
}

// ---------- Eingaben
function gruppenLesen(roh, leerErlaubt) {
  if (roh == null && leerErlaubt) return null;
  const gut = Array.isArray(roh) && roh.length <= 106
    && roh.every((g) => Array.isArray(g) && g.length && g.length <= 106 && g.every((id) => Number.isInteger(id) && id >= 0 && id < 300))
    && roh.reduce((n, g) => n + g.length, 0) <= 106;
  return gut ? roh : fehler(400, 'Der Zug ist ungültig.');
}
async function lesen(request) {
  if (request.method === 'GET') return {};
  const text = await request.text();
  if (text.length > 8000) fehler(413, 'Die Anfrage ist zu groß.');
  try {
    const d = JSON.parse(text || '{}');
    if (d && typeof d === 'object') return d;
  } catch { /* unten */ }
  return fehler(400, 'Die Anfrage ist ungültig.');
}

// Platz räumen. In der Lobby ist er wieder frei, im Spiel übernimmt der Computer.
function gehen(stand, i) {
  const sitz = stand.sitze[i];
  if (stand.partie) sitz.weg = true;
  else stand.sitze.splice(i, 1);
  if (stand.leiter === sitz.konto) {
    const naechste = stand.sitze.find((s) => s.konto && !s.weg);
    if (naechste) stand.leiter = naechste.konto;
  }
}

async function eroeffnen(env, ich) {
  const jetzt = Date.now();
  // Alte Partien löschen, dazu eigene Lobbys, in denen sonst niemand sitzt
  await env.DB.prepare(
    `DELETE FROM steine_partien WHERE geaendert < ?
     OR (json_extract(stand, '$.leiter') = ? AND json_extract(stand, '$.partie') IS NULL AND json_array_length(stand, '$.sitze') = 1)`,
  ).bind(jetzt - ALT_NACH_MS, ich.zeichen).run();
  const stand = { leiter: ich.zeichen, stark: false, jokerBeginn: false, sitze: [{ konto: ich.zeichen, name: ich.name }], partie: null };
  for (let i = 0; i < 20; i++) {
    const code = Array.from({ length: CODE_LAENGE }, () => CODE_ZEICHEN[zufall(CODE_ZEICHEN.length)]).join('');
    const gesehen = { [ich.zeichen]: jetzt };
    const r = await env.DB.prepare('INSERT OR IGNORE INTO steine_partien (code, schule_id, stand, version, gesehen, geaendert) VALUES (?, ?, ?, 1, ?, ?) RETURNING code')
      .bind(code, ich.schule, JSON.stringify(stand), JSON.stringify(gesehen), jetzt).first();
    if (r) return { code, version: 1, stand, gesehen };
  }
  return fehler(500, 'Gerade ist kein Code frei. Bitte versuch es noch einmal.');
}

async function verteilen(request, env, [a, roh, was]) {
  if (a !== 'partien') fehler(404, 'Diese Adresse gibt es nicht.');
  const ich = await kontoLesen(request, env);
  await tabelleEinrichten(env);
  const post = request.method === 'POST';
  if (!roh) return post ? json(antwort(await eroeffnen(env, ich), ich), 201) : fehler(404, 'Diese Adresse gibt es nicht.');
  const code = String(roh).toUpperCase();

  // Regelmäßige Nachfrage
  if (!was && request.method === 'GET') {
    const p = await laden(env, ich, code);
    if (platzVon(p.stand, ich) < 0) fehler(403, 'Du spielst in dieser Partie nicht mit.');
    await daSein(env, p, ich);
    // War jemand schneller, kommt der neue Stand mit der nächsten Nachfrage
    if (vorantreiben(p) && !(await speichern(env, p))) return json(antwort(await laden(env, ich, code), ich));
    return json(antwort(p, ich));
  }
  if (!post) fehler(404, 'Diese Adresse gibt es nicht.');
  const d = await lesen(request);

  if (was === 'beitreten') {
    const p = await aendern(env, ich, code, ({ stand }) => {
      const i = platzVon(stand, ich);
      if (i >= 0) {
        if (!stand.sitze[i].weg) return false;
        stand.sitze[i].weg = false;
        return true;
      }
      if (stand.partie) fehler(409, 'Diese Partie läuft schon.');
      if (stand.sitze.length >= MAX_SPIELER) fehler(409, 'In dieser Partie sind schon alle Plätze besetzt.');
      stand.sitze.push({ konto: ich.zeichen, name: ich.name });
      return true;
    });
    await daSein(env, p, ich);
    return json(antwort(p, ich));
  }

  if (was === 'verlassen') {
    await aendern(env, ich, code, ({ stand }) => {
      const i = platzVon(stand, ich);
      if (i < 0 || stand.sitze[i].weg) return false;
      gehen(stand, i);
      return true;
    });
    // Ist kein Mensch mehr da, braucht es die Partie nicht mehr
    await env.DB.prepare(
      `DELETE FROM steine_partien WHERE code = ? AND NOT EXISTS (
         SELECT 1 FROM json_each(stand, '$.sitze') WHERE json_extract(value, '$.konto') IS NOT NULL AND COALESCE(json_extract(value, '$.weg'), 0) = 0)`,
    ).bind(code).run();
    return json({ ok: true });
  }

  const p = await aendern(env, ich, code, (p) => {
    const { stand } = p;
    const i = platzVon(stand, ich);
    if (i < 0 || stand.sitze[i].weg) fehler(403, 'Du spielst in dieser Partie nicht mit.');
    p.gesehen[ich.zeichen] = Date.now();
    const lobby = () => { if (stand.partie) fehler(409, 'Die Partie läuft schon.'); };
    const spiel = () => stand.partie || fehler(409, 'Die Partie hat noch nicht begonnen.');
    switch (was) {
      case 'computer': {
        nurLeiter(stand, ich);
        lobby();
        if (stand.sitze.length >= MAX_SPIELER) fehler(409, 'Es sind schon alle Plätze besetzt.');
        stand.sitze.push({ konto: null, computer: true, name: COMPUTER_NAMEN.find((n) => !stand.sitze.some((s) => s.name === n)) });
        return true;
      }
      case 'staerke':
        nurLeiter(stand, ich);
        lobby();
        stand.stark = d.stark === true;
        return true;
      case 'joker': // dürfen Joker beim ersten Auslegen mitzählen?
        nurLeiter(stand, ich);
        lobby();
        stand.jokerBeginn = d.erlaubt === true;
        return true;
      case 'entfernen': {
        nurLeiter(stand, ich);
        lobby();
        const k = Number(d.platz);
        // Der Name sichert ab, dass inzwischen niemand anders auf diesem Platz sitzt
        if (!Number.isInteger(k) || !stand.sitze[k] || k === i || stand.sitze[k].name !== d.name) fehler(409, 'Dieser Platz ist schon frei.');
        gehen(stand, k);
        return true;
      }
      case 'start':
        nurLeiter(stand, ich);
        lobby();
        if (stand.sitze.length < 2) fehler(409, 'Zum Spielen braucht es mindestens zwei Personen. Du kannst auch einen Computer dazuholen.');
        stand.partie = neuePartie(stand.sitze, { stark: stand.stark, jokerBeginn: !!stand.jokerBeginn });
        return true;
      case 'runde':
        nurLeiter(stand, ich);
        neueRunde(spiel());
        return true;
      case 'legen':
      case 'ziehen':
      case 'zeit': {
        const s = spiel();
        // Der Zug wurde schon gewertet (zum Beispiel nach einer schlechten Verbindung doppelt geschickt)
        if (d.zugNr !== s.zugNr) return false;
        if (was === 'legen') legen(s, i, gruppenLesen(d.tisch), gruppenLesen(d.beginn, true));
        else if (was === 'ziehen') ziehen(s, i);
        else {
          if (Date.now() < s.seit + ZUGZEIT_MS - 1500) return false; // die Uhr des Geräts geht vor
          zeitUm(s, i, { tisch: gruppenLesen(d.tisch), beginn: gruppenLesen(d.beginn, true) });
        }
        return true;
      }
      default:
        return fehler(404, 'Diese Adresse gibt es nicht.');
    }
  });
  await daSein(env, p, ich);
  return json(antwort(p, ich));
}

export async function onRequest({ request, env, params }) {
  try {
    if (!env.DB) return json({ fehler: 'Die Datenbank ist noch nicht verbunden (Bindung „DB“ fehlt).' }, 503);
    const herkunft = request.headers.get('Origin');
    if (herkunft && herkunft !== new URL(request.url).origin) return json({ fehler: 'Nicht erlaubt.' }, 403);
    return await verteilen(request, env, [].concat(params.pfad || []).filter(Boolean));
  } catch (err) {
    if (err instanceof HttpFehler) return json({ fehler: err.message, ...err.extra }, err.status);
    if (err instanceof RegelFehler) return json({ fehler: err.message }, 409);
    console.error(err);
    return json({ fehler: 'Auf dem Server ist ein Fehler passiert. Bitte versuch es gleich noch einmal.' }, 500);
  }
}
