// Meister des 1x1: Startseite, Spiel, Anmeldung und Skyline
import { MODI, Trainer } from './aufgaben.js';
import { Turm, naechstesZiel, meilenstein } from './turm.js';
import * as api from './api.js';
import { icon } from './icons.js';

// In der Übersicht aller Lernspiele läuft das Spiel in einem Rahmen
if (window.top !== window.self) document.documentElement.classList.add('embedded');

// ---------- Speicher auf dem Gerät
const KEY = 'einmaleins-v1';
const leer = () => ({ lokal: { klein: 0, gross: 0 }, gewichte: { klein: {}, gross: {} }, ton: true, code: '' });
const st = (() => {
  try {
    return Object.assign(leer(), JSON.parse(localStorage.getItem(KEY)) || {});
  } catch {
    return leer();
  }
})();
function speichern() {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* privater Modus: dann ohne Speichern */
  }
}

// ---------- Zustand
let serverDa = false;
let konto = api.sitzung(); // { token, name, klasse, code, turm: {klein, gross}, offen: {klein, gross}, rangliste }
if (konto) {
  konto.turm ||= { klein: 0, gross: 0 };
  konto.offen = { klein: 0, gross: 0, fehlerKlein: 0, fehlerGross: 0, ...(konto.offen || {}) };
  konto.einstellungen ||= { modus: 'beide', grossMitKlein: false };
}
let modus = null;
let trainer = null;
let aufgabe = null;
let eingabe = '';
let serie = 0;
let sperre = false;
let syncLaeuft = false;
let letzteEtage = 0;

const $ = (s, r = document) => r.querySelector(s);
// Flamme für die Serie, wie man sie aus Apps kennt: grau ohne Serie, orange ab 3 richtigen in Folge
const FLAMME = (groesse = 18) => `<svg class="flame" width="${groesse}" height="${groesse}" viewBox="0 0 24 24" aria-hidden="true"><path class="fl-out" d="M12 1.5c.7 3.3 2.5 5.2 4.3 7 1.9 1.9 3.2 3.9 3.2 6.8a7.5 7.5 0 0 1-15 0c0-2.4 1-4.2 2.4-5.6.2 1.7 1.1 2.9 2.4 3.4-.5-4.2.6-8.1 2.7-11.6z"/><path class="fl-in" d="M12 11c.4 1.8 1.5 2.8 2.4 3.7.8.9 1.4 1.8 1.4 3.1a3.8 3.8 0 0 1-7.6 0c0-1.4.6-2.5 1.6-3.3.1.9.6 1.5 1.2 1.8-.2-2 .2-3.8 1-5.3z"/></svg>`;
const side = $('#side');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = (n) => n.toLocaleString('de-DE');

function hoehe() {
  if (konto) return konto.turm.klein + konto.turm.gross + konto.offen.klein + konto.offen.gross;
  return st.lokal.klein + st.lokal.gross;
}

// ---------- Turm und Anzeige
const turm = new Turm($('#turm'), { onScroll: (unten) => ($('#spitze').hidden = !unten) });
$('#spitze').addEventListener('click', () => turm.zurSpitze());

function anzeige(animiert = false) {
  const h = hoehe();
  turm.setHoehe(h, animiert);
  $('#etage').textContent = zahl(h);
  const z = naechstesZiel(h);
  $('#ziel-text').textContent = `Etage ${zahl(z.etage)} · ${z.name}`;
  $('#ziel-rest').textContent = `noch ${zahl(z.etage - h)}`;
  $('#ziel-bar').style.transform = `scaleX(${(h - z.start) / (z.etage - z.start)})`;
}

// ---------- Ton
let audio = null;
function ton(frequenzen, dauer = 0.09, art = 'sine') {
  if (!st.ton) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    let t = audio.currentTime;
    for (const f of frequenzen) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = art;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + dauer + 0.02);
      t += dauer * 0.8;
    }
  } catch {
    /* ohne Ton */
  }
}
function tonKnopf() {
  const b = $('#ton');
  b.innerHTML = icon(st.ton ? 'ton' : 'stumm');
  b.setAttribute('aria-pressed', String(st.ton));
  b.setAttribute('aria-label', st.ton ? 'Ton ausschalten' : 'Ton einschalten');
}
$('#ton').addEventListener('click', () => {
  st.ton = !st.ton;
  speichern();
  tonKnopf();
});

// ---------- Meldungen
let toastZeit = 0;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastZeit);
  toastZeit = setTimeout(() => (t.hidden = true), 2600);
}
let bannerZeit = 0;
function banner(titel, sub, flamme = false) {
  $('#banner-flamme').innerHTML = flamme ? FLAMME(40) : '';
  $('#banner-flamme').hidden = !flamme;
  $('#banner-titel').textContent = titel;
  $('#banner-sub').textContent = sub || '';
  const b = $('#banner');
  b.hidden = false;
  clearTimeout(bannerZeit);
  bannerZeit = setTimeout(() => (b.hidden = true), 3600);
}

function wer() {
  const w = $('#who');
  if (!konto) {
    w.hidden = true;
    return;
  }
  w.hidden = false;
  w.innerHTML = `${icon('benutzer', 16)}<span><b>${esc(konto.name)}</b> · ${esc(konto.klasse)}</span>`;
}

// ---------- Startseite
// Die Lehrkraft legt fest, welches 1x1 die Klasse übt. Ohne Anmeldung sind beide frei.
function erlaubteModi() {
  const m = konto?.einstellungen?.modus || 'beide';
  return Object.entries(MODI).filter(([k]) => m === 'beide' || m === k);
}
const mitKlein = () => !!konto?.einstellungen?.grossMitKlein;

function start() {
  modus = null;
  tastatur = null;
  syncJetzt();
  const konten = konto
    ? `<div class="account">
        <p class="account-line">${icon('benutzer', 18)}<span>Angemeldet als <b>${esc(konto.name)}</b>, Klasse ${esc(konto.klasse)}. Dein Turm wird gespeichert und wächst jeden Tag weiter.</span></p>
        <div class="account-actions">
          ${konto.rangliste ? `<button type="button" class="btn" data-act="rangliste">${icon('skyline')}Skyline der Klasse</button>` : ''}
          <button type="button" class="btn btn-quiet" data-act="abmelden">${icon('abmelden')}Abmelden</button>
        </div>
      </div>`
    : `<div class="account">
        <p class="account-line">${icon('geraet', 18)}<span>Ohne Anmeldung bleibt dein Turm nur auf diesem Gerät.</span></p>
        ${serverDa ? `<div class="account-actions"><button type="button" class="btn" data-act="anmelden">${icon('schloss')}Mit Klassencode anmelden</button></div>` : ''}
      </div>`;
  side.innerHTML = `
    <div class="side-inner start">
      <h1>Wie hoch wird dein Turm?</h1>
      <p class="lead">Jede richtige Aufgabe baut eine Etage. Ein Fehler kostet nichts, die Aufgabe kommt nur später noch einmal.</p>
      <div class="modes">
        ${erlaubteModi().map(([k, m]) => `
          <button type="button" class="mode" data-modus="${k}">
            <span class="mode-eq" aria-hidden="true">${k === 'klein' ? '7 · 8' : '14 · 17'}</span>
            <span class="mode-text"><b>${m.name}</b><small>${k === 'gross' && mitKlein() ? `${m.kurz}, auch mit Aufgaben aus dem kleinen 1x1` : m.kurz}</small></span>
            ${icon('pfeil')}
          </button>`).join('')}
      </div>
      ${konten}
    </div>`;
  wer();
  anzeige();
}

side.addEventListener('click', async (e) => {
  const m = e.target.closest('[data-modus]');
  if (m) return spielen(m.dataset.modus);
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act;
  if (act === 'start') start();
  else if (act === 'anmelden') loginCode();
  else if (act === 'abmelden') {
    await syncJetzt();
    await api.abmelden();
    konto = null;
    toast('Du bist abgemeldet');
    start();
  } else if (act === 'rangliste') zeigeRangliste();
});

// ---------- Ziffernfeld
function ziffernfeld(el, { onZiffer, onLoeschen, onOk, okText = 'OK' }) {
  el.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="key" data-z="${n}">${n}</button>`).join('')
    + `<button type="button" class="key key-del" data-del aria-label="Löschen">${icon('loeschen', 26)}</button>`
    + '<button type="button" class="key" data-z="0">0</button>'
    + `<button type="button" class="key key-ok" data-ok>${okText}</button>`;
  el.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.key');
    if (!k) return;
    e.preventDefault();
    k.classList.add('down');
    setTimeout(() => k.classList.remove('down'), 120);
    if (k.dataset.z !== undefined) onZiffer(k.dataset.z);
    else if (k.hasAttribute('data-del')) onLoeschen();
    else if (onOk) onOk();
  });
  // Tastatur: Enter und Leertaste auf einem fokussierten Knopf
  el.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    const k = e.target.closest('.key');
    if (!k) return;
    if (k.dataset.z !== undefined) onZiffer(k.dataset.z);
    else if (k.hasAttribute('data-del')) onLoeschen();
    else if (onOk) onOk();
  });
}

let tastatur = null;
document.addEventListener('keydown', (e) => {
  if (!tastatur || e.metaKey || e.ctrlKey || e.altKey) return;
  if ($('#dialog').open || !$('#rangliste').hidden) return;
  if (e.target.matches?.('input, textarea')) return;
  if (/^[0-9]$/.test(e.key)) {
    tastatur.onZiffer(e.key);
    e.preventDefault();
  } else if (e.key === 'Backspace') {
    tastatur.onLoeschen();
    e.preventDefault();
  } else if (e.key === 'Enter' && tastatur.onOk && !e.target.matches?.('button')) {
    tastatur.onOk();
    e.preventDefault();
  }
});

// ---------- Spiel
function spielen(m) {
  modus = m;
  trainer = new Trainer(m, st.gewichte[m], { mitKlein: m === 'gross' && mitKlein() });
  serie = 0;
  side.innerHTML = `
    <div class="side-inner play">
      <div class="play-head">
        <button type="button" class="btn btn-quiet btn-sm" data-act="start">${icon('zurueck', 16)}Start</button>
        <span class="mode-tag">${MODI[m].name}</span>
        <span class="streak" id="serie" title="Richtige Antworten in Folge" aria-label="Serie: 0 richtig in Folge">${FLAMME()}<span>Serie</span><b>0</b></span>
      </div>
      <div class="task" id="aufgabe">
        <span class="eq" id="term"></span>
        <span class="answer" id="eingabe" aria-live="off"></span>
      </div>
      <p class="feedback" id="rueck" aria-live="polite"></p>
      <div class="pad" id="pad"></div>
    </div>`;
  const pad = $('#pad');
  tastatur = {
    onZiffer: (z) => {
      if (sperre || eingabe.length >= 3) return;
      eingabe = eingabe === '0' ? z : eingabe + z;
      zeigeEingabe();
    },
    onLoeschen: () => {
      if (sperre) return;
      eingabe = eingabe.slice(0, -1);
      zeigeEingabe();
    },
    onOk: pruefen,
  };
  ziffernfeld(pad, tastatur);
  naechsteAufgabe();
}

function naechsteAufgabe() {
  aufgabe = trainer.naechste();
  eingabe = '';
  sperre = false;
  $('#term').textContent = `${aufgabe.a} · ${aufgabe.b} =`;
  $('#aufgabe').className = 'task';
  $('#rueck').textContent = aufgabe.wiederholung ? 'Die kennst du schon von vorhin' : '';
  zeigeEingabe();
}

function zeigeEingabe() {
  const el = $('#eingabe');
  if (!el) return;
  el.textContent = eingabe || '?';
  el.classList.toggle('empty', !eingabe);
}

function pruefen() {
  if (sperre || !eingabe) return;
  sperre = true;
  const ok = Number(eingabe) === aufgabe.ergebnis;
  const box = $('#aufgabe');
  if (ok) {
    trainer.richtig(aufgabe);
    serie++;
    box.className = 'task ok';
    $('#rueck').textContent = '';
    etageBauen();
    ton([660, 990], 0.08);
    setTimeout(naechsteAufgabe, 420);
  } else {
    trainer.falsch(aufgabe);
    serie = 0;
    if (konto) {
      konto.offen[modus === 'klein' ? 'fehlerKlein' : 'fehlerGross']++;
      api.sitzungSpeichern(konto);
    }
    box.className = 'task bad';
    $('#eingabe').textContent = String(aufgabe.ergebnis);
    $('#eingabe').classList.remove('empty');
    $('#rueck').innerHTML = `Du hattest ${esc(eingabe)}. Richtig ist <b>${aufgabe.ergebnis}</b>, die Aufgabe kommt später noch einmal.`;
    ton([220, 180], 0.12, 'triangle');
    setTimeout(naechsteAufgabe, 2200);
  }
  speichern();
  const s = $('#serie');
  s.querySelector('b').textContent = serie;
  s.setAttribute('aria-label', `Serie: ${serie} richtig in Folge`);
  s.classList.toggle('an', serie >= 3);
  s.classList.toggle('hot', serie >= 10);
  if (ok && serie >= 3) {
    s.classList.remove('pop');
    void s.offsetWidth;
    s.classList.add('pop');
  }
}

function etageBauen() {
  if (konto) konto.offen[modus]++;
  else st.lokal[modus]++;
  letzteEtage = Date.now();
  if (konto) api.sitzungSpeichern(konto);
  speichern();
  anzeige(true);
  const h = hoehe();
  const m = meilenstein(h);
  if (m?.gross) {
    turm.feuerwerk();
    banner(m.text, m.sub);
    ton([523, 659, 784, 1047], 0.14);
  } else if (m) {
    toast(`Etage ${zahl(h)} · ${m.text}`);
  }
  if (serie > 0 && serie % 10 === 0) {
    turm.konfetti();
    if (!m?.gross) banner(`${serie} richtig in Folge`, serie === 10 ? 'Ohne einen Fehler. Bleib dran' : 'Deine Serie brennt weiter', true);
  }
  if (konto && konto.offen.klein + konto.offen.gross + konto.offen.fehlerKlein + konto.offen.fehlerGross >= 5) syncJetzt();
}

// ---------- Speichern auf dem Server
async function syncJetzt() {
  if (!konto || !serverDa || syncLaeuft) return;
  const { klein, gross, fehlerKlein, fehlerGross } = konto.offen;
  if (!klein && !gross && !fehlerKlein && !fehlerGross) return;
  syncLaeuft = true;
  try {
    const r = await api.etagenMelden(konto.token, { klein, gross, fehlerKlein, fehlerGross });
    konto.offen.klein -= klein;
    konto.offen.gross -= gross;
    konto.offen.fehlerKlein -= fehlerKlein;
    konto.offen.fehlerGross -= fehlerGross;
    konto.turm = r.turm;
    api.sitzungSpeichern(konto);
    if (r.angenommen.klein + r.angenommen.gross < klein + gross) anzeige();
  } catch (err) {
    if (err.status === 401) abgelaufen();
  } finally {
    syncLaeuft = false;
  }
}
setInterval(() => {
  if (konto && Date.now() - letzteEtage > 6000) syncJetzt();
}, 8000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) syncJetzt();
});

function abgelaufen() {
  api.sitzungSpeichern(null);
  konto = null;
  toast('Deine Anmeldung ist abgelaufen. Bitte melde dich neu an.');
  start();
}

// ---------- Anmeldung: Klassencode, Name, PIN
function loginCode(fehler = '') {
  tastatur = null;
  side.innerHTML = `
    <div class="side-inner login">
      <button type="button" class="btn btn-quiet btn-sm back" data-act="start">${icon('zurueck', 16)}Zurück</button>
      <h2>Anmelden</h2>
      <p class="lead">Den Klassencode findest du auf deiner Login-Karte.</p>
      <form id="code-form" class="code-form" autocomplete="off">
        <label for="code">Klassencode</label>
        <input id="code" name="code" class="code-input" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="TURM-…" value="${esc(st.code || '')}" required>
        <p class="form-error" id="code-fehler" role="alert">${esc(fehler)}</p>
        <button type="submit" class="btn btn-primary btn-lg">Weiter${icon('pfeil')}</button>
      </form>
    </div>`;
  const inp = $('#code');
  inp.addEventListener('input', () => {
    const pos = inp.value.length;
    inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    inp.setSelectionRange(pos, pos);
  });
  inp.focus();
  $('#code-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    let code = inp.value.trim().toUpperCase();
    if (/^TURM[A-Z0-9]{4}$/.test(code)) code = `TURM-${code.slice(4)}`;
    if (/^[A-Z0-9]{4}$/.test(code)) code = `TURM-${code}`;
    const knopf = e.submitter || $('#code-form button');
    knopf.disabled = true;
    try {
      const k = await api.klasseLaden(code);
      st.code = code;
      speichern();
      loginName(code, k);
    } catch (err) {
      knopf.disabled = false;
      $('#code-fehler').textContent = err.status === 404 ? 'Diesen Klassencode gibt es nicht. Prüfe ihn auf deiner Karte.' : err.message;
    }
  });
}

function loginName(code, k) {
  side.innerHTML = `
    <div class="side-inner login">
      <button type="button" class="btn btn-quiet btn-sm back" id="zurueck">${icon('zurueck', 16)}Anderer Code</button>
      <h2>Wer bist du?</h2>
      <p class="lead">Klasse ${esc(k.klasse)}</p>
      <div class="names">
        ${k.schueler.length ? k.schueler.map((s) => `<button type="button" class="name-btn" data-id="${s.id}">${esc(s.name)}</button>`).join('') : '<p class="muted">In dieser Klasse ist noch niemand eingetragen.</p>'}
      </div>
    </div>`;
  $('#zurueck').addEventListener('click', () => loginCode());
  side.querySelector('.names').addEventListener('click', (e) => {
    const b = e.target.closest('.name-btn');
    if (b) loginPin(code, k, { id: Number(b.dataset.id), name: b.textContent });
  });
}

function loginPin(code, k, schueler) {
  let pin = '';
  let warte = false;
  side.innerHTML = `
    <div class="side-inner login">
      <button type="button" class="btn btn-quiet btn-sm back" id="zurueck">${icon('zurueck', 16)}Anderer Name</button>
      <h2>Hallo ${esc(schueler.name)}</h2>
      <p class="lead">Tippe deine PIN mit vier Ziffern.</p>
      <div class="pin-dots" id="dots" aria-label="PIN, 0 von 4 Ziffern">${'<span></span>'.repeat(4)}</div>
      <p class="form-error" id="pin-fehler" role="alert"></p>
      <div class="pad pad-pin" id="pad"></div>
    </div>`;
  $('#zurueck').addEventListener('click', () => loginName(code, k));
  const punkte = () => {
    [...$('#dots').children].forEach((d, i) => d.classList.toggle('on', i < pin.length));
    $('#dots').setAttribute('aria-label', `PIN, ${pin.length} von 4 Ziffern`);
  };
  const senden = async () => {
    warte = true;
    try {
      const r = await api.anmelden(code, schueler.id, pin);
      konto = { ...r.sitzung, turm: r.turm, offen: { klein: 0, gross: 0, fehlerKlein: 0, fehlerGross: 0 }, rangliste: r.rangliste, einstellungen: r.einstellungen };
      api.sitzungSpeichern(konto);
      ton([523, 784], 0.1);
      toast(`Willkommen zurück, ${schueler.name}`);
      start();
    } catch (err) {
      warte = false;
      pin = '';
      punkte();
      $('#dots').classList.remove('shake');
      void $('#dots').offsetWidth;
      $('#dots').classList.add('shake');
      $('#pin-fehler').textContent = err.message;
    }
  };
  tastatur = {
    onZiffer: (z) => {
      if (warte || pin.length >= 4) return;
      pin += z;
      punkte();
      if (pin.length === 4) senden();
    },
    onLoeschen: () => {
      if (warte) return;
      pin = pin.slice(0, -1);
      punkte();
    },
    onOk: null,
  };
  ziffernfeld($('#pad'), { ...tastatur, onOk: () => pin.length === 4 && !warte && senden(), okText: 'OK' });
}

// ---------- Skyline der Klasse
const FASSADEN = ['#e9d6bd', '#dca58c', '#cdd6dc', '#e5cd86', '#bccfb3', '#dcbcc6', '#c9c1e0', '#e8c2a0'];

async function zeigeRangliste() {
  const v = $('#rangliste');
  tastatur = null;
  v.hidden = false;
  v.innerHTML = '<div class="sky-head"><p class="muted">Skyline wird geladen</p></div>';
  await syncJetzt();
  let daten;
  try {
    daten = await api.rangliste(konto.token);
  } catch (err) {
    if (err.status === 401) {
      v.hidden = true;
      return abgelaufen();
    }
    v.innerHTML = `<div class="sky-head"><button type="button" class="btn btn-quiet btn-sm" id="sky-zu">${icon('zurueck', 16)}Zurück zum Turm</button></div><p class="sky-empty">${esc(err.message)}</p>`;
    $('#sky-zu').addEventListener('click', () => (v.hidden = true));
    return;
  }
  const liste = [...daten.schueler].sort((a, b) => b.etagen - a.etagen || a.name.localeCompare(b.name, 'de'));
  const max = Math.max(10, ...liste.map((s) => s.etagen));
  const spalte = 68;
  const tw = 42;
  const hoeheSvg = 380;
  const boden = hoeheSvg - 44;
  const raum = boden - 44;
  const breite = Math.max(liste.length * spalte + 32, 320);
  const tuerme = liste.map((s, i) => {
    const x = 16 + i * spalte + (spalte - tw) / 2;
    const h = s.etagen ? Math.max(6, Math.round((s.etagen / max) * raum)) : 2;
    const ich = s.ich;
    const farbe = FASSADEN[[...s.name].reduce((a, c) => a + c.charCodeAt(0), 0) % FASSADEN.length];
    const kurz = s.name.length > 9 ? `${s.name.slice(0, 8)}…` : s.name;
    return `
      <g class="sky-tower${ich ? ' me' : ''}">
        <rect x="${x}" y="${boden - h}" width="${tw}" height="${h}" fill="${farbe}" rx="1"/>
        ${h > 12 ? `<rect x="${x}" y="${boden - h}" width="${tw}" height="${h}" fill="url(#fenster)"/>` : ''}
        <rect x="${x - 2}" y="${boden - h - 3}" width="${tw + 4}" height="3" fill="#6f675d"/>
        <text class="sky-num" x="${x + tw / 2}" y="${boden - h - 10}" text-anchor="middle">${zahl(s.etagen)}</text>
        <text class="sky-name" x="${x + tw / 2}" y="${boden + 22}" text-anchor="middle">${esc(kurz)}</text>
      </g>`;
  }).join('');
  v.innerHTML = `
    <div class="sky-head">
      <button type="button" class="btn btn-quiet btn-sm" id="sky-zu">${icon('zurueck', 16)}Zurück zum Turm</button>
      <h2 id="rangliste-titel">Skyline der Klasse ${esc(daten.klasse)}</h2>
      <p class="muted">${liste.length} Türme · zusammen ${zahl(liste.reduce((a, s) => a + s.etagen, 0))} Etagen</p>
    </div>
    <div class="sky-scroll">
      <svg class="sky-svg" width="${breite}" height="${hoeheSvg}" viewBox="0 0 ${breite} ${hoeheSvg}" role="img" aria-label="Türme der Klasse nebeneinander, der höchste links">
        <defs>
          <linearGradient id="sky-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c8ec"/><stop offset="1" stop-color="#e2f1fa"/></linearGradient>
          <pattern id="fenster" width="${tw}" height="10" patternUnits="userSpaceOnUse" x="0" y="${boden}">
            <rect x="8" y="3" width="6" height="5" fill="#4f6274" opacity=".55"/><rect x="18" y="3" width="6" height="5" fill="#4f6274" opacity=".55"/><rect x="28" y="3" width="6" height="5" fill="#4f6274" opacity=".55"/>
          </pattern>
        </defs>
        <rect width="${breite}" height="${boden}" fill="url(#sky-bg)"/>
        <rect y="${boden}" width="${breite}" height="${hoeheSvg - boden}" fill="#86b86c"/>
        ${tuerme}
      </svg>
    </div>
    <ol class="sky-list">
      ${liste.map((s, i) => `<li class="${s.ich ? 'me' : ''}"><span class="rank">${i + 1}</span><span class="nm">${esc(s.name)}</span><span class="fl">${zahl(s.etagen)} Etagen</span></li>`).join('')}
    </ol>`;
  $('#sky-zu').addEventListener('click', () => (v.hidden = true));
  $('#sky-zu').focus();
  // den eigenen Turm in die Mitte holen, falls die Skyline breiter als der Bildschirm ist
  const meinPlatz = liste.findIndex((s) => s.ich);
  const leiste = v.querySelector('.sky-scroll');
  if (meinPlatz >= 0) leiste.scrollLeft = Math.max(0, 16 + meinPlatz * spalte + spalte / 2 - leiste.clientWidth / 2);
}

// ---------- Hilfe und Lehrkraft-Bereich
$('#hilfe').addEventListener('click', () => {
  const d = $('#dialog');
  d.innerHTML = `
    <form method="dialog" class="dialog-inner">
      <div class="dialog-head">
        <h2>So funktioniert es</h2>
        <button class="icon-btn" value="zu" aria-label="Schließen">${icon('x')}</button>
      </div>
      <ul class="help-list">
        <li>Jede richtige Antwort baut eine Etage. Bei einem Fehler geht keine Etage verloren, die Aufgabe kommt später noch einmal.</li>
        <li>Alle 10 Etagen gibt es Fenster oder einen Balkon, alle 100 Etagen ein großes Ereignis.</li>
        <li>Ab Etage 200 ziehen Wolken vorbei, ab 500 Flugzeuge und Vögel, ab 1000 bist du im Weltraum.</li>
        <li>10 richtige Antworten in Folge geben eine kleine Belohnung.</li>
        <li>Tippen geht mit dem Ziffernfeld oder mit der Tastatur, Enter prüft die Antwort.</li>
      </ul>
      <div class="teacher-box">
        <h3>Für Lehrkräfte</h3>
        <p>Klassen anlegen, Login-Karten drucken und die Rangliste einstellen.</p>
        ${serverDa ? '<a class="btn" href="lehrkraft/" target="_top">Zum Lehrkraft-Bereich</a>' : '<p class="muted">Der Lehrkraft-Bereich ist erst online verfügbar, wenn die Datenbank eingerichtet ist.</p>'}
      </div>
    </form>`;
  d.showModal();
});
$('#dialog').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) e.currentTarget.close();
});

// ---------- Los
async function los() {
  tonKnopf();
  anzeige();
  turm.start();
  start();
  serverDa = await api.serverVerfuegbar();
  if (konto && serverDa) {
    try {
      const r = await api.ich(konto.token);
      konto.turm = r.turm;
      konto.rangliste = r.rangliste;
      konto.einstellungen = r.einstellungen;
      konto.name = r.name;
      konto.klasse = r.klasse;
      api.sitzungSpeichern(konto);
    } catch (err) {
      if (err.status === 401) {
        api.sitzungSpeichern(null);
        konto = null;
        toast('Deine Anmeldung ist abgelaufen. Bitte melde dich neu an.');
      }
    }
  }
  if (!modus) start();
  else anzeige();
}
los();
