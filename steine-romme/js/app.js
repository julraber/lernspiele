// Startseite, Lobby, Fenster und Wechsel zwischen den Ansichten
import { SoloPartie, NetzPartie, eroeffnen, beitreten, gemerkteSolo, gemerkterCode, codeMerken } from './quellen.js';
import { Spielfeld, ORDNEN } from './tisch.js';
import { bildStein, buchstabenStein, rueckseite, ausText, icon, esc } from './steine.js';
import { regeln } from './anleitung.js';
import { MAX_SPIELER } from './regeln.js';

const app = document.getElementById('app');
const totals = document.getElementById('totals');
const konto = window.Lernspiele?.konto;
const meinName = konto?.name || konto?.anzeigename || 'Du';

let quelle = null;
let feld = null;
let letzterStand = null;

// ---------- Fenster
function fenster(titel, inhalt, { klasse = '', zu = true } = {}) {
  const d = document.createElement('dialog');
  d.className = `fenster app-teil ${klasse}`;
  d.setAttribute('aria-label', titel);
  d.innerHTML = `<div class="fenster-kopf"><h2>${titel}</h2>${zu ? `<button type="button" class="knopf nur-icon" data-zu aria-label="Schließen">${icon('zu')}</button>` : ''}</div><div class="fenster-inhalt">${inhalt}</div>`;
  document.body.append(d);
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-zu]')) d.close();
  });
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}
function fragen(titel, text, ja) {
  return new Promise((fertig) => {
    let antwort = false;
    const d = fenster(titel, `<p>${text}</p><div class="knopfzeile"><button type="button" class="knopf" data-zu>Weiterspielen</button><button type="button" class="knopf haupt" data-ja>${ja}</button></div>`, { klasse: 'klein' });
    d.querySelector('[data-ja]').addEventListener('click', () => { antwort = true; d.close(); });
    d.addEventListener('close', () => fertig(antwort));
  });
}
const fensterSchliessen = () => document.querySelectorAll('dialog.fenster[open]').forEach((d) => d.close());

document.getElementById('regeln-knopf').addEventListener('click', () => {
  const feldJetzt = feld;
  const quelleJetzt = quelle;
  quelle?.pause('regeln', true);
  if (letzterStand?.solo) feld?.anhalten(true);
  fenster('Regeln', regeln(letzterStand?.jokerBeginn), { klasse: 'regeln' }).addEventListener('close', () => {
    quelleJetzt?.pause('regeln', false);
    feldJetzt?.anhalten(false);
  });
});

// ---------- Obere Leiste
// Im Spiel lässt sie sich ausblenden. Am Handy ist sie von Anfang an weg, bis jemand selbst wählt.
const LEISTE = 'steine-leiste';
const handy = matchMedia('(max-width: 640px), (max-height: 480px)');
let leisteGewaehlt = null;
try { leisteGewaehlt = localStorage.getItem(LEISTE); } catch { /* ohne Speicher gilt die Wahl bis zum Schließen */ }
const leisteOffen = () => (leisteGewaehlt ? leisteGewaehlt === 'auf' : !handy.matches);
function leisteZeigen() {
  const offen = leisteOffen();
  document.body.classList.toggle('ohne-leiste', !offen);
  const knopf = app.querySelector('.leiste-knopf');
  if (!knopf) return;
  knopf.innerHTML = icon(offen ? 'leisteZu' : 'leisteAuf');
  knopf.title = offen ? 'Obere Leiste ausblenden' : 'Obere Leiste einblenden';
  knopf.setAttribute('aria-label', knopf.title);
}
app.addEventListener('click', (e) => {
  if (!e.target.closest('.leiste-knopf')) return;
  leisteGewaehlt = leisteOffen() ? 'zu' : 'auf';
  try { localStorage.setItem(LEISTE, leisteGewaehlt); } catch { /* siehe oben */ }
  leisteZeigen();
});
handy.addEventListener('change', leisteZeigen);

// ---------- Startseite
const reihe = (t) => `<span class="gruppe">${ausText(t).map((id) => bildStein(id)).join('')}</span>`;
const wahl = (name, titel, werte, aktiv) => `
  <fieldset class="auswahl"><legend>${titel}</legend><div class="segment">${werte.map(([w, t]) => `
    <label><input type="radio" class="nur-vorlesen" name="${name}" value="${w}"${w === aktiv ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;

function start(meldung = '') {
  aufraeumen();
  document.body.classList.remove('im-spiel');
  const solo = gemerkteSolo();
  const code = gemerkterCode();
  app.innerHTML = `
    <div class="start">
      <div class="szene" aria-hidden="true">
        <div class="szene-reihe">${reihe('r9 r10 r11')}${reihe('b7 g7 s7')}</div>
        <div class="szene-reihe">${reihe('s1 s2 s3 s4 J')}<span class="gruppe">${rueckseite()}${rueckseite()}</span></div>
      </div>
      <div class="start-kopf">
        <h1>Serien bauen, Reihen legen, Brett leeren</h1>
        <p>Lege deine Steine zu Gruppen, baue den Tisch um und werde vor allen anderen fertig. Für jeden Zug hast du 2 Minuten.</p>
      </div>
      ${meldung ? `<p class="meldung" role="alert">${esc(meldung)}</p>` : ''}
      <div class="wege">
        <section class="karte">
          <h2>Gegen den Computer</h2>
          <form id="solo">
            ${wahl('gegner', 'Gegner', [['1', '1'], ['2', '2'], ['3', '3']], '1')}
            ${wahl('stark', 'Spielstärke', [['0', 'Einfach'], ['1', 'Stark']], '0')}
            ${wahl('joker', 'Joker beim ersten Auslegen', [['0', 'Nicht erlaubt'], ['1', 'Erlaubt']], '0')}
            <div class="knopfzeile">
              <button type="submit" class="knopf${solo ? '' : ' haupt'}">Neue Partie</button>
              ${solo ? '<a class="knopf haupt" href="#/solo">Weiterspielen</a>' : ''}
            </div>
          </form>
        </section>
        <section class="karte">
          <h2>Mit anderen</h2>
          <p class="karte-text">Eine Person eröffnet die Partie und nennt den anderen den Code. Bis zu ${MAX_SPIELER} spielen mit.</p>
          <form id="code">
            <label class="code-zeile"><span>Code der Partie</span>
              <input class="code-feld" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7BM">
            </label>
            <button type="submit" class="knopf">Beitreten</button>
          </form>
          <div class="knopfzeile">
            <button type="button" class="knopf haupt" id="eroeffnen">Partie eröffnen</button>
            ${code ? `<a class="knopf" href="#/partie/${esc(code)}">Zurück zu ${esc(code)}</a>` : ''}
          </div>
          <p class="fehlertext" role="alert"></p>
        </section>
      </div>
    </div>`;
  app.querySelector('#solo').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    neueSolo = { gegner: Number(d.get('gegner')), stark: d.get('stark') === '1', jokerBeginn: d.get('joker') === '1', name: meinName };
    gehe('#/solo');
  });
  const fehlertext = app.querySelector('.fehlertext');
  const beschaeftigt = async (knopf, fn) => {
    fehlertext.textContent = '';
    knopf.disabled = true;
    try {
      bereit = await fn();
      gehe(`#/partie/${bereit.code}`);
    } catch (err) {
      fehlertext.textContent = err.message;
      knopf.disabled = false;
    }
  };
  app.querySelector('#eroeffnen').addEventListener('click', (e) => beschaeftigt(e.currentTarget, eroeffnen));
  app.querySelector('#code').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = e.target.code.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 4) {
      fehlertext.textContent = 'Der Code hat vier Zeichen.';
      e.target.code.focus();
      return;
    }
    beschaeftigt(e.submitter || e.target.querySelector('button'), () => beitreten(code));
  });
}
let neueSolo = null;
let bereit = null; // Antwort vom Eröffnen oder Beitreten, spart die erste Nachfrage

// ---------- Partie
function aufraeumen() {
  feld?.weg();
  quelle?.stopp();
  feld = quelle = letzterStand = null;
  document.body.classList.remove('spielt');
  totals.textContent = '';
  fensterSchliessen();
}
function punkteZeigen(s) {
  const summe = s.wertung?.reduce((a, r) => a + r[s.ich], 0);
  totals.innerHTML = s.wertung?.length ? `<b>${vorzeichen(summe)}</b><span> Punkte</span>` : '';
}
const vorzeichen = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

function zeigen(s) {
  letzterStand = s;
  if (s.phase === 'lobby') {
    feld?.weg();
    feld = null;
    lobby(s);
    return;
  }
  if (!feld) {
    fensterSchliessen();
    app.innerHTML = '';
    document.body.classList.add('im-spiel', 'spielt');
    feld = new Spielfeld(app, quelle, { beiWertung: wertung, beiVerlassen: verlassen });
    leisteZeigen();
  }
  // Die Tabelle schließt sich, sobald die nächste Runde läuft
  const tabelle = document.querySelector('dialog.wertung[open]');
  if (tabelle && s.phase === 'laeuft') tabelle.close();
  else if (tabelle) wertungKnoepfe(tabelle, s);
  feld.stoerungZeigen('');
  feld.setze(s);
  punkteZeigen(s);
}

function solo() {
  aufraeumen();
  if (!neueSolo && !gemerkteSolo()) return gehe('#/', true);
  try {
    quelle = new SoloPartie(neueSolo || {});
    neueSolo = null;
    quelle.start(zeigen);
  } catch (err) {
    console.error(err);
    quelle?.aufgeben();
    quelle = null;
    start('Die gespeicherte Partie ließ sich nicht öffnen. Bitte starte eine neue.');
  }
}

async function online(code) {
  aufraeumen();
  app.innerHTML = '<p class="laden">Partie wird geöffnet</p>';
  try {
    const erster = bereit?.code === code ? bereit : await beitreten(code);
    bereit = null;
    if (location.hash !== `#/partie/${code}`) return;
    const partie = new NetzPartie(erster);
    quelle = partie;
    quelle.start(zeigen, (err, vorbei) => {
      if (quelle !== partie) return;
      if (vorbei) {
        codeMerken(null);
        abschied = err.status === 403 ? 'Du bist nicht mehr in dieser Partie.' : err.message;
        gehe('#/', true);
      } else if (feld) feld.stoerungZeigen('Keine Verbindung, neuer Versuch läuft');
      else {
        const p = app.querySelector('.fehlertext');
        if (p) p.textContent = 'Keine Verbindung, neuer Versuch läuft';
      }
    });
  } catch (err) {
    bereit = null;
    if (err.status) codeMerken(null);
    abschied = err.message;
    gehe('#/', true);
  }
}
let abschied = '';

async function verlassen() {
  const s = letzterStand;
  if (!s) return;
  if (s.phase === 'laeuft') {
    const ja = s.solo
      ? await fragen('Partie beenden?', 'Diese Partie wird gelöscht. Zum Unterbrechen reicht es, das Spiel zu schließen.', 'Beenden')
      : await fragen('Partie verlassen?', 'Der Computer spielt für dich weiter. Mit dem Code kannst du zurückkommen.', 'Verlassen');
    if (!ja) return;
  }
  const q = quelle;
  quelle = null;
  await q?.aufgeben();
  gehe('#/', true);
}

// ---------- Lobby
let lobbyBild = '';
function lobby(s) {
  document.body.classList.add('im-spiel');
  const neu = !app.querySelector('.lobby');
  const bild = JSON.stringify([s.spieler, s.leiter, s.stark, s.jokerBeginn]);
  if (!neu && bild === lobbyBild) {
    app.querySelector('.fehlertext').textContent = '';
    return;
  }
  lobbyBild = bild;
  const fokus = !neu && document.activeElement?.dataset?.tun;
  const computer = s.spieler.some((p) => p.computer);
  const frei = s.plaetze - s.spieler.length;
  app.innerHTML = `
    <div class="lobby">
      <section class="einladung">
        <h1>Code der Partie</h1>
        <p class="code-steine" role="img" aria-label="${[...s.code].join(' ')}">${[...s.code].map(buchstabenStein).join('')}</p>
        <ol class="weg">
          <li>In der Spielesuche das Codewort für die Fun Games eingeben und SteineRommé öffnen</li>
          <li>Den Code eintippen und beitreten</li>
        </ol>
      </section>
      <section class="karte plaetze">
        <h2>${s.spieler.length} von ${s.plaetze} Plätzen besetzt</h2>
        <ul>
          ${s.spieler.map((p, i) => `
          <li class="sitz${p.da ? '' : ' fort'}">
            <span class="sitz-bild">${icon(p.computer ? 'computer' : 'person')}</span>
            <span class="sitz-name">${esc(p.name)}<small>${[p.ich && 'Du', p.leiter && 'Spielleitung', p.computer && 'Computer', !p.da && 'nicht verbunden'].filter(Boolean).join(', ')}</small></span>
            ${s.leiter && !p.ich ? `<button type="button" class="knopf nur-icon" data-tun="entfernen" data-platz="${i}" aria-label="${esc(p.name)} entfernen">${icon('zu')}</button>` : ''}
          </li>`).join('')}
          ${Array.from({ length: frei }, (_, k) => `
          <li class="sitz leer-platz"><span class="sitz-bild">${rueckseite('klein')}</span><span class="sitz-name">Freier Platz</span>
            ${s.leiter && !k ? `<button type="button" class="knopf" data-tun="computer">${icon('plus', 16)}Computer</button>` : ''}</li>`).join('')}
        </ul>
        ${s.leiter && computer ? `<div class="auswahl"><span class="auswahl-titel">Spielstärke der Computer</span><div class="segment" role="group" aria-label="Spielstärke der Computer">
          <button type="button" data-tun="einfach" aria-pressed="${!s.stark}">Einfach</button><button type="button" data-tun="stark" aria-pressed="${s.stark}">Stark</button></div></div>` : ''}
        ${s.leiter ? `<div class="auswahl"><span class="auswahl-titel">Joker beim ersten Auslegen</span><div class="segment" role="group" aria-label="Joker beim ersten Auslegen">
          <button type="button" data-tun="joker-nein" aria-pressed="${!s.jokerBeginn}">Nicht erlaubt</button><button type="button" data-tun="joker-ja" aria-pressed="${s.jokerBeginn}">Erlaubt</button></div></div>`
    : `<p class="karte-text">Joker beim ersten Auslegen: ${s.jokerBeginn ? 'erlaubt' : 'nicht erlaubt'}</p>`}
        <div class="knopfzeile">
          <button type="button" class="knopf" data-tun="verlassen">Verlassen</button>
          ${s.leiter ? `<button type="button" class="knopf haupt" data-tun="start"${s.spieler.length < 2 ? ' disabled' : ''}>Partie starten</button>` : ''}
        </div>
        <p class="lobby-info" role="status">${s.leiter
    ? (s.spieler.length < 2 ? 'Es fehlt noch mindestens eine Person oder ein Computer' : 'Alle da? Dann kann es losgehen')
    : `${esc(s.leiterName)} startet die Partie, sobald alle da sind`}</p>
        <p class="fehlertext" role="alert"></p>
      </section>
    </div>`;
  if (fokus) app.querySelector(`[data-tun="${fokus}"]`)?.focus();
}
app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-tun]');
  if (!b || !(quelle instanceof NetzPartie)) return;
  const was = b.dataset.tun;
  if (was === 'verlassen') return verlassen();
  const platz = Number(b.dataset.platz);
  b.disabled = true;
  try {
    if (was === 'einfach' || was === 'stark') await quelle.tun('staerke', { stark: was === 'stark' });
    else if (was === 'joker-ja' || was === 'joker-nein') await quelle.tun('joker', { erlaubt: was === 'joker-ja' });
    else if (was === 'entfernen') await quelle.tun('entfernen', { platz, name: letzterStand.spieler[platz].name });
    else await quelle.tun(was);
  } catch (err) {
    const p = app.querySelector('.fehlertext');
    if (p) p.textContent = err.message;
  }
  b.disabled = false;
});

// ---------- Wertung nach der Runde
function wertung(s) {
  if (document.querySelector('dialog.wertung[open]') || !feld) return;
  const summen = s.spieler.map((_, i) => s.wertung.reduce((a, r) => a + r[i], 0));
  const runde = s.wertung.at(-1);
  const folge = s.spieler.map((_, i) => i).sort((a, b) => runde[b] - runde[a]);
  const leer = !s.spieler[s.sieger].hand.length;
  const wer = s.sieger === s.ich ? 'Du hast' : `${esc(s.spieler[s.sieger].name)} hat`;
  const d = fenster(s.sieger === s.ich ? 'Gewonnen' : `Runde ${s.runde}`, `
    <p class="gross">${leer ? `${wer} alle Steine gelegt` : `Der Pot ist leer. ${wer} am wenigsten auf dem Brett`}</p>
    <table>
      <thead><tr><th scope="col">Name</th><th scope="col">Runde ${s.runde}</th><th scope="col">Gesamt</th></tr></thead>
      <tbody>${folge.map((i) => `
        <tr class="${i === s.sieger ? 'sieg' : ''}">
          <th scope="row">${i === s.ich ? 'Du' : esc(s.spieler[i].name)}</th><td>${vorzeichen(runde[i])}</td><td>${vorzeichen(summen[i])}</td>
        </tr>
        ${s.spieler[i].hand.length ? `<tr class="rest"><td colspan="3"><span class="nur-vorlesen">Übrig: </span>${[...s.spieler[i].hand].sort(ORDNEN.zahl).map((id) => bildStein(id)).join('')}</td></tr>` : ''}`).join('')}
      </tbody>
    </table>
    <div class="knopfzeile"></div>
    <p class="lobby-info"></p>
    <p class="fehlertext" role="alert"></p>`, { klasse: 'wertung' });
  wertungKnoepfe(d, s);
}
function wertungKnoepfe(d, s) {
  const zeile = d.querySelector('.knopfzeile');
  if (zeile.dataset.leiter === String(s.leiter)) return;
  zeile.dataset.leiter = s.leiter;
  zeile.innerHTML = `<button type="button" class="knopf" data-ende>${s.solo ? 'Beenden' : 'Verlassen'}</button>${s.leiter ? '<button type="button" class="knopf haupt" data-runde>Nächste Runde</button>' : ''}`;
  d.querySelector('.lobby-info').textContent = s.leiter ? '' : `${s.leiterName} startet die nächste Runde`;
  zeile.querySelector('[data-ende]').addEventListener('click', () => { d.close(); verlassen(); });
  zeile.querySelector('[data-runde]')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try {
      await quelle.runde();
      d.close();
    } catch (err) {
      d.querySelector('.fehlertext').textContent = err.message;
      e.target.disabled = false;
    }
  });
}

// ---------- Adressen: #/ Startseite, #/solo, #/partie/CODE
function gehe(hash, ersetzen = false) {
  if (location.hash === hash) return zeigeOrt();
  if (ersetzen) {
    history.replaceState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else location.hash = hash;
}
function zeigeOrt() {
  window.scrollTo(0, 0);
  const [ort, code] = location.hash.replace(/^#\/?/, '').split('/');
  if (ort === 'solo') return solo();
  if (ort === 'partie' && /^[A-Za-z0-9]{4}$/.test(code || '')) return online(code.toUpperCase());
  const text = abschied;
  abschied = '';
  start(text);
}
window.addEventListener('hashchange', zeigeOrt);
if (!window.Lernspiele?.gestoppt) zeigeOrt();
