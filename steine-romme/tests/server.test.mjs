// Prüft Lobby, Züge, Zeit und Rechte im Mehrspieler. Die Datenbank liegt nur im Arbeitsspeicher, die Uhr läuft nach Bedarf vor.
// Aufruf (ab Node 24): node steine-romme/tests/server.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../../functions/api/steine-romme/[[pfad]].js';
import { computerPlan } from '../js/computer.js';

const db = new DatabaseSync(':memory:');
const stmt = (sql, werte = []) => ({
  bind: (...w) => stmt(sql, w),
  first: async () => db.prepare(sql).get(...werte) ?? null,
  run: async () => db.prepare(sql).run(...werte),
  all: async () => ({ results: db.prepare(sql).all(...werte) }),
});
const env = { DB: { prepare: (sql) => stmt(sql) } };
db.exec(`CREATE TABLE sitzungen (token_hash TEXT, art TEXT, konto_id INTEGER, laeuft_ab INTEGER);
  CREATE TABLE schueler (id INTEGER, klasse_id INTEGER, name TEXT);
  CREATE TABLE klassen (id INTEGER, schule_id INTEGER);
  CREATE TABLE lehrkraefte (id INTEGER, schule_id INTEGER, anzeigename TEXT, passwort_neu INTEGER);
  CREATE TABLE klasse_spiele (klasse_id INTEGER, spiel TEXT, freigeschaltet INTEGER);
  INSERT INTO klassen VALUES (1, 1), (2, 2);
  INSERT INTO klasse_spiele VALUES (1, 'fun-games', 1), (2, 'fun-games', 1), (1, 'satzbahnhof', 0);
  INSERT INTO lehrkraefte VALUES (1, 1, 'Frau Test', 0);`);
const token = (t, art, id) => db.prepare('INSERT INTO sitzungen VALUES (?, ?, ?, ?)').run(createHash('sha256').update(t).digest('base64url'), art, id, 9e15);
['Lena', 'Tom', 'Mila', 'Emre', 'Zoe', 'Fremd'].forEach((name, i) => {
  db.prepare('INSERT INTO schueler VALUES (?, ?, ?)').run(i + 1, name === 'Fremd' ? 2 : 1, name);
  token(name, 'schueler', i + 1);
});
token('Lehrkraft', 'lehrkraft', 1);

let uhr = 1_800_000_000_000;
Date.now = () => uhr;
const vor = (s) => (uhr += s * 1000);
async function frage(wer, pfad = '', daten) {
  const r = await onRequest({
    request: new Request(`http://test/api/steine-romme/partien${pfad}`, { method: daten ? 'POST' : 'GET', headers: { Authorization: `Bearer ${wer}` }, body: daten ? JSON.stringify(daten) : undefined }),
    env, params: { pfad: ['partien', ...pfad.split('/').filter(Boolean)] },
  });
  return { status: r.status, ...(await r.json()) };
}
const gut = async (...a) => { const r = await frage(...a); assert.equal(r.status < 300, true, JSON.stringify(r)); return r; };
const nein = async (status, ...a) => { const r = await frage(...a); assert.equal(r.status, status, JSON.stringify(r)); return r; };
const test = async (name, fn) => { await fn(); console.log('ok  ' + name); };
const planen = (s) => computerPlan({ tisch: s.tisch, stark: true, jokerBeginn: s.jokerBeginn, spieler: s.spieler.map((x, i) => ({ offen: x.offen, hand: i === s.ich ? s.hand : [] })) }, s.ich, true);
const LEUTE = ['Lena', 'Tom', 'Mila', 'Emre'];

let code;
await test('Lobby: eröffnen, beitreten, höchstens vier, nur dieselbe Schule', async () => {
  await nein(401, 'Niemand', '', {});
  const l = await gut('Lena', '', {});
  code = l.code;
  assert.match(code, /^[A-HJKMNP-Z2-9]{4}$/);
  assert.equal(l.leiter, true);
  await nein(404, 'Fremd', `/${code}/beitreten`, {});
  await nein(403, 'Tom', `/${code}`);
  await nein(409, 'Lena', `/${code}/start`, {});
  await gut('Tom', `/${code.toLowerCase()}/beitreten`, {});
  await gut('Tom', `/${code}/beitreten`, {});
  await nein(403, 'Tom', `/${code}/start`, {});
  await nein(403, 'Tom', `/${code}/computer`, {});
  await gut('Mila', `/${code}/beitreten`, {});
  await gut('Emre', `/${code}/beitreten`, {});
  await nein(409, 'Zoe', `/${code}/beitreten`, {});
  await nein(409, 'Lena', `/${code}/computer`, {});
  const s = await gut('Mila', `/${code}`);
  assert.deepEqual(s.spieler.map((x) => x.name), LEUTE);
  assert.equal(s.leiter, false);
});
await test('Lobby: Platz räumen, Computer dazu, Leitung geht weiter', async () => {
  await gut('Emre', `/${code}/verlassen`, {});
  await gut('Lena', `/${code}/computer`, {});
  let s = await gut('Lena', `/${code}/staerke`, { stark: true });
  assert.equal(s.stark, true);
  assert.equal(s.spieler[3].computer, true);
  await nein(409, 'Lena', `/${code}/entfernen`, { platz: 3, name: 'Falsch' });
  s = await gut('Lena', `/${code}/entfernen`, { platz: 3, name: s.spieler[3].name });
  assert.equal(s.spieler.length, 3);
  await gut('Emre', `/${code}/beitreten`, {});
  const zwei = await gut('Zoe', '', {});
  await gut('Lehrkraft', `/${zwei.code}/beitreten`, {});
  await gut('Zoe', `/${zwei.code}/verlassen`, {});
  assert.equal((await gut('Lehrkraft', `/${zwei.code}`)).leiter, true);
  await gut('Lehrkraft', `/${zwei.code}/verlassen`, {});
  await nein(404, 'Lehrkraft', `/${zwei.code}`);
});
await test('Lobby: Nur die Spielleitung legt fest, ob Joker beim ersten Auslegen zählen', async () => {
  assert.equal((await gut('Tom', `/${code}`)).jokerBeginn, false);
  await nein(403, 'Tom', `/${code}/joker`, { erlaubt: true });
  await gut('Lena', `/${code}/joker`, { erlaubt: true });
  assert.equal((await gut('Tom', `/${code}`)).jokerBeginn, true);
  await gut('Lena', `/${code}/joker`, { erlaubt: false });
});
await test('Ganze Runde zu viert, fremde Steine bleiben geheim', async () => {
  assert.equal((await gut('Lena', `/${code}/start`, {})).jokerBeginn, false);
  await nein(409, 'Lena', `/${code}/joker`, { erlaubt: true });
  await nein(409, 'Zoe', `/${code}/beitreten`, {});
  let zuege = 0;
  for (;;) {
    let s;
    for (const [i, wer] of LEUTE.entries()) {
      const r = await gut(wer, `/${code}`);
      assert.equal(r.ich, i);
      if (r.phase === 'laeuft') {
        assert.ok(r.spieler.every((x) => x.hand === undefined));
        assert.equal(typeof r.pot, 'number');
      }
      if (r.phase === 'ende' || r.dran === i) s = r;
    }
    if (s.phase === 'ende') break;
    const wer = LEUTE[s.ich];
    if (zuege === 0) {
      await nein(409, LEUTE[(s.ich + 1) % 4], `/${code}/ziehen`, { zugNr: s.zugNr });
      await nein(400, wer, `/${code}/legen`, { zugNr: s.zugNr, tisch: [['x']] });
      const fremd = [0, 1, 2, 3].map((k) => k * 13 + 12).filter((id) => !s.hand.includes(id));
      if (fremd.length >= 3) await nein(409, wer, `/${code}/legen`, { zugNr: s.zugNr, tisch: [fremd], beginn: [fremd] });
    }
    vor(5);
    const plan = planen(s);
    const r = plan ? await gut(wer, `/${code}/legen`, { zugNr: s.zugNr, ...plan }) : await gut(wer, `/${code}/ziehen`, { zugNr: s.zugNr });
    if (r.phase === 'laeuft') assert.notEqual(r.dran, s.ich);
    // doppelt geschickt: zählt nur einmal
    const nochmal = await gut(wer, `/${code}/ziehen`, { zugNr: s.zugNr });
    assert.equal(nochmal.hand.length, r.hand.length);
    assert.ok(++zuege < 1000);
  }
  const s = await gut('Tom', `/${code}`);
  assert.ok(s.spieler.every((x) => Array.isArray(x.hand)));
  await nein(403, 'Tom', `/${code}/runde`, {});
  assert.equal((await gut('Lena', `/${code}/runde`, {})).runde, 2);
  console.log(`    ${zuege} Züge`);
});
await test('Zeit um: 3 Strafsteine, zu frühes Melden zählt nicht', async () => {
  let s = await gut('Lena', `/${code}`);
  const wer = LEUTE[s.dran];
  s = await gut(wer, `/${code}`);
  const vorher = s.hand.length;
  s = await gut(wer, `/${code}/zeit`, { zugNr: s.zugNr, tisch: [[s.hand[0]]] });
  assert.equal(s.dran, s.ich);
  for (let k = 0; k < 6; k++) { vor(20); for (const x of LEUTE) await gut(x, `/${code}`); }
  s = await gut(wer, `/${code}/zeit`, { zugNr: s.zugNr, tisch: [[s.hand[0]]] });
  assert.equal(s.hand.length, vorher + 3);
  assert.notEqual(s.dran, s.ich);
  // Das Gerät meldet sich gar nicht: Der Server beendet den Zug nach kurzer Nachfrist
  const zweite = LEUTE[s.dran];
  const n = s.zugNr;
  for (let k = 0; k < 6; k++) { vor(21); for (const x of LEUTE) await gut(x, `/${code}`); }
  s = await gut(zweite, `/${code}`);
  assert.equal(s.zugNr, n + 1);
  assert.equal(s.spieler[s.ich].letzte.art, 'strafe');
});
await test('Wer weg ist, für den spielt der Computer, bis die Person zurückkommt', async () => {
  let s = await gut('Lena', `/${code}`);
  const wer = LEUTE[s.dran];
  const platz = s.dran;
  const andere = LEUTE.find((x) => x !== wer);
  await gut(wer, `/${code}/verlassen`, {});
  vor(3);
  s = await gut(andere, `/${code}`);
  assert.notEqual(s.dran, platz);
  assert.equal(s.spieler[platz].da, false);
  s = await gut(wer, `/${code}/beitreten`, {});
  assert.equal(s.spieler[platz].da, true);
  // Alle außer einer Person schließen das Fenster
  for (let k = 0; k < 40; k++) { vor(10); s = await gut(andere, `/${code}`); if (k > 8 && s.dran === s.ich) break; }
  assert.equal(s.dran, s.ich);
  assert.equal(s.leiter, true, 'Leitung übernommen');
});
await test('Gleichzeitige Nachfragen führen einen Computerzug nur einmal aus', async () => {
  const l = await gut('Zoe', '', {});
  await gut('Zoe', `/${l.code}/computer`, {});
  await gut('Lehrkraft', `/${l.code}/beitreten`, {});
  let s = await gut('Zoe', `/${l.code}/start`, {});
  for (let k = 0; k < 6 && s.dran !== 1; k++) {
    s = await gut(s.dran === 0 ? 'Zoe' : 'Lehrkraft', `/${l.code}/ziehen`, { zugNr: s.zugNr });
  }
  assert.equal(s.dran, 1);
  vor(3);
  const r = await Promise.all(['Zoe', 'Lehrkraft', 'Zoe', 'Lehrkraft'].map((x) => frage(x, `/${l.code}`)));
  assert.ok(r.every((x) => x.status === 200));
  assert.equal((await gut('Zoe', `/${l.code}`)).zugNr, s.zugNr + 1);
});
await test('Alte Partien verschwinden', async () => {
  vor(4 * 3600);
  await nein(404, 'Lena', `/${code}`);
  await gut('Lena', '', {});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM steine_partien').get().n, 1);
});
await test('Fun Games ausgeschaltet: Kinder kommen nicht mehr heran, Lehrkräfte schon', async () => {
  const l = await gut('Lehrkraft', '', {});
  await gut('Lena', `/${l.code}/beitreten`, {});
  db.exec("UPDATE klasse_spiele SET freigeschaltet = 0 WHERE klasse_id = 1 AND spiel = 'fun-games'");
  assert.equal((await nein(403, 'Lena', `/${l.code}`)).gesperrt, true);
  await nein(403, 'Tom', '', {});
  await gut('Lehrkraft', `/${l.code}`);
  await gut('Fremd', '', {});
  db.exec("DELETE FROM klasse_spiele WHERE klasse_id = 1 AND spiel = 'fun-games'");
  assert.equal((await nein(403, 'Tom', '', {})).gesperrt, true);
  db.exec("INSERT INTO klasse_spiele VALUES (1, 'fun-games', 1)");
  await gut('Lena', `/${l.code}`);
});
console.log('Alles in Ordnung');
