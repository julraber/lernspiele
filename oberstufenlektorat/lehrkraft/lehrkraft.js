// Lehrkraft-Bereich des Oberstufenlektorats: unbekannte Antworten ansehen und einordnen.
// Anmeldung mit demselben Konto wie beim Meister des 1x1. Die Anmeldung gilt für diesen Tab.
import { AUFGABEN, TEILE } from '../js/aufgaben-was-passt.js';
import { esc, $ } from '../js/util.js';

const SPEICHER = 'einmaleins-lehrkraft'; // derselbe Schlüssel wie im 1x1-Lehrkraft-Bereich
const view = $('#view');
let token = '';
try { token = sessionStorage.getItem(SPEICHER) || ''; } catch { /* privater Modus */ }
let antworten = [];

class ApiFehler extends Error {
  constructor(status, text) { super(text); this.status = status; }
}

async function api(pfad, methode = 'GET', daten) {
  const kopf = { Accept: 'application/json' };
  if (daten !== undefined) kopf['Content-Type'] = 'application/json';
  if (token) kopf.Authorization = `Bearer ${token}`;
  let r;
  try {
    r = await fetch(`/api${pfad}`, { method: methode, headers: kopf, body: daten !== undefined ? JSON.stringify(daten) : undefined, cache: 'no-store' });
  } catch {
    throw new ApiFehler(0, 'Keine Verbindung zum Server.');
  }
  let json = null;
  try { json = await r.json(); } catch { /* keine JSON-Antwort */ }
  if (!r.ok || !json) throw new ApiFehler(r.status, json?.fehler || 'Der Server antwortet nicht. Läuft die Seite auf Cloudflare mit verbundener Datenbank?');
  return json;
}

function tokenSetzen(t) {
  token = t || '';
  try {
    if (token) sessionStorage.setItem(SPEICHER, token);
    else sessionStorage.removeItem(SPEICHER);
  } catch { /* egal */ }
}

// ---------- Anmeldung
function anmeldung(meldung = '') {
  view.innerHTML = `
  <section class="desk desk-slim"><div class="wrap"><p class="kick">Lehrkraft-Bereich</p><h1>Unbekannte Antworten</h1></div></section>
  <section class="band"><div class="wrap lk-schmal">
    <form class="sheet lk-form" id="login">
      <h2>Anmelden</h2>
      <p class="warn">Mit demselben Konto wie im Lehrkraft-Bereich des Meisters des 1x1.</p>
      <div class="feld"><label for="benutzer">Benutzername</label><input id="benutzer" autocomplete="username" required></div>
      <div class="feld"><label for="passwort">Passwort</label><input id="passwort" type="password" autocomplete="current-password" required></div>
      <p class="lk-fehler" role="alert">${esc(meldung)}</p>
      <div class="zeile"><button class="btn pri" type="submit">Anmelden</button></div>
    </form>
  </div></section>`;
  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const knopf = e.target.querySelector('button');
    knopf.disabled = true;
    try {
      const r = await api('/lehrkraft/anmelden', 'POST', { benutzername: $('#benutzer').value, passwort: $('#passwort').value });
      tokenSetzen(r.token);
      if (r.lehrkraft?.passwortNeu) return passwortNeu();
      laden();
    } catch (err) {
      knopf.disabled = false;
      $('.lk-fehler').textContent = err.message;
    }
  });
}

function passwortNeu() {
  view.innerHTML = `<section class="band"><div class="wrap lk-schmal"><div class="sheet">
    <h2>Zuerst ein eigenes Passwort wählen</h2>
    <p class="warn">Dein Konto hat noch das Startpasswort. Wähle im Lehrkraft-Bereich des Meisters des 1x1 ein eigenes Passwort und komm dann hierher zurück.</p>
    <div class="zeile"><a class="btn pri" href="../../einmaleins/lehrkraft/">Zum Lehrkraft-Bereich des 1x1</a></div>
  </div></div></section>`;
}

// ---------- Liste
async function laden() {
  view.innerHTML = '<section class="band"><div class="wrap"><p class="klein">Lade …</p></div></section>';
  try {
    const r = await api('/lektorat/antworten');
    antworten = r.antworten || [];
    liste();
  } catch (err) {
    if (err.status === 401) { tokenSetzen(''); return anmeldung(err.message); }
    if (err.status === 403) return passwortNeu();
    const tabelleFehlt = err.status === 500;
    view.innerHTML = `<section class="band"><div class="wrap lk-schmal"><div class="sheet"><h2>Die Liste lässt sich nicht laden</h2>
      <p class="warn">${esc(err.message)}</p>
      ${tabelleFehlt ? '<p class="warn">Wahrscheinlich fehlt die Tabelle. Führe <code>datenbank/erweiterung-3.sql</code> einmal in der D1-Konsole aus.</p>' : ''}
      <div class="zeile"><button class="btn sec" type="button" id="nochmal">Noch einmal</button></div></div></div></section>`;
    $('#nochmal').addEventListener('click', laden);
  }
}

const datum = (ms) => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
const bekanntText = (a) => {
  const teile = [`richtig: ${a.richtig.join(', ')}`];
  if (a.moeglich) teile.push(`möglich: ${Object.keys(a.moeglich).join(', ')}`);
  if (a.fehler) teile.push(`Fehler: ${Object.keys(a.fehler).join(', ')}`);
  return teile.join(' · ');
};

function gruppen() {
  const map = new Map();
  for (const z of antworten) {
    if (!map.has(z.aufgabe)) map.set(z.aufgabe, []);
    map.get(z.aufgabe).push(z);
  }
  // in der Reihenfolge der Aufgaben, unbekannte Kennungen ans Ende
  const reihenfolge = AUFGABEN.map((a) => a.id);
  return [...map.entries()].sort((x, y) => {
    const ix = reihenfolge.indexOf(x[0]), iy = reihenfolge.indexOf(y[0]);
    return (ix < 0 ? 999 : ix) - (iy < 0 ? 999 : iy);
  });
}

function liste() {
  const g = gruppen();
  const summe = antworten.reduce((s, z) => s + z.anzahl, 0);
  view.innerHTML = `
  <section class="desk desk-slim"><div class="wrap">
    <p class="kick">Lehrkraft-Bereich · Was passt zusammen?</p>
    <div class="play-head"><h1>Unbekannte Antworten</h1>
      <div class="zeile lk-aktionen"><button class="btn sec klein" type="button" id="kopieren"${antworten.length ? '' : ' disabled'}>Liste kopieren</button><button class="btn sec klein" type="button" id="neu">Aktualisieren</button><button class="btn sec klein" type="button" id="abmelden">Abmelden</button></div>
    </div>
  </div></section>
  <section class="band"><div class="wrap">
    <p class="lk-intro">${antworten.length
      ? `${antworten.length} verschiedene Antworten, insgesamt ${summe}-mal eingegeben. Ordne eine Antwort in <code>oberstufenlektorat/js/aufgaben-was-passt.js</code> ein und klicke danach auf „Eingeordnet“.`
      : 'Noch keine unbekannten Antworten. Sobald jemand ein Wort eingibt, das in keiner Liste steht, erscheint es hier, nur mit Aufgabe und Wort, ohne Namen.'}</p>
    <div class="lk-gruppen">${g.map(([id, zeilen]) => {
      const a = AUFGABEN.find((x) => x.id === id);
      const teil = a && TEILE.find((t) => t.id === a.teil);
      return `<article class="teil">
        <div class="teil-kopf"><h3>${esc(a ? a.satz || a.frage : id)}</h3><span class="meta">${esc(id)}${teil ? ` · ${esc(teil.titel)}` : ''}</span></div>
        ${a ? `<p class="lk-bekannt">${esc(bekanntText(a))}</p>` : ''}
        <table class="lk-tabelle"><thead><tr><th>Antwort</th><th>Anzahl</th><th>Zuletzt</th><th></th></tr></thead><tbody>
        ${zeilen.map((z) => `<tr><td class="wort">${esc(z.antwort)}</td><td class="zahl">${z.anzahl}</td><td>${datum(z.zuletzt)}</td>
          <td><button class="btn sec klein" type="button" data-weg="${esc(z.aufgabe)}" data-wort="${esc(z.antwort)}">Eingeordnet</button></td></tr>`).join('')}
        </tbody></table>
      </article>`;
    }).join('')}</div>
    <p class="klein lk-status" role="status"></p>
  </div></section>`;

  $('#neu').addEventListener('click', laden);
  $('#abmelden').addEventListener('click', async () => {
    try { await api('/lehrkraft/abmelden', 'POST', {}); } catch { /* egal */ }
    tokenSetzen('');
    anmeldung();
  });
  $('#kopieren').addEventListener('click', async () => {
    const text = g.map(([id, zeilen]) => {
      const a = AUFGABEN.find((x) => x.id === id);
      return `${id}${a ? ` (${a.satz || a.frage})` : ''}: ${zeilen.map((z) => `${z.antwort} (${z.anzahl}×)`).join(', ')}`;
    }).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      $('.lk-status').textContent = 'Liste kopiert.';
    } catch {
      $('.lk-status').textContent = 'Kopieren ging nicht. Markiere die Liste und kopiere sie von Hand.';
    }
  });
  view.querySelectorAll('[data-weg]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      await api('/lektorat/antworten/erledigt', 'POST', { aufgabe: b.dataset.weg, antwort: b.dataset.wort });
      antworten = antworten.filter((z) => !(z.aufgabe === b.dataset.weg && z.antwort === b.dataset.wort));
      liste();
    } catch (err) {
      b.disabled = false;
      $('.lk-status').textContent = err.message;
    }
  }));
}

if (token) laden();
else anmeldung();
