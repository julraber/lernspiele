// Lehrkraft-Bereich: anmelden, Klassen und Kinder anlegen, Login-Karten drucken
import { anfrage } from '../js/api.js';
import { icon } from '../js/icons.js';

const SPEICHER = 'einmaleins-lehrkraft';
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = (n) => Number(n || 0).toLocaleString('de-DE');
const SPIEL_URL = new URL('../', location.href).href;

let token = sessionStorage.getItem(SPEICHER) || '';
let ich = null;
// Zuletzt erzeugte Karten mit PINs. Sie bleiben nur bis zum Neuladen der Seite.
let karten = null;

async function api(pfad, methode = 'GET', daten) {
  try {
    return await anfrage(pfad, { methode, daten, token });
  } catch (err) {
    if (err.status === 401) {
      abmeldenLokal();
      toast('Die Anmeldung ist abgelaufen. Bitte melde dich neu an.');
      route();
    } else if (err.daten?.passwortNeu) {
      ich = { ...(ich || {}), passwortNeu: true };
      route();
    }
    throw err;
  }
}

function abmeldenLokal() {
  token = '';
  ich = null;
  sessionStorage.removeItem(SPEICHER);
}

// ---------- kleine Helfer
let toastZeit = 0;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastZeit);
  toastZeit = setTimeout(() => (t.hidden = true), 3200);
}

// Sicherheitsfrage als Dialog. Gibt true zurück, wenn bestätigt.
function frage(titel, text, knopf = 'Ja', gefaehrlich = true) {
  const d = $('#dialog');
  d.innerHTML = `
    <form method="dialog" class="dialog-inner">
      <h2>${esc(titel)}</h2>
      <p class="dialog-text">${text}</p>
      <div class="dialog-actions">
        <button class="btn" value="nein">Abbrechen</button>
        <button class="btn ${gefaehrlich ? 'btn-danger' : 'btn-primary'}" value="ja">${esc(knopf)}</button>
      </div>
    </form>`;
  d.showModal();
  return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'ja'), { once: true }));
}

function hinweis(text, art = 'info') {
  return text ? `<p class="note note-${art}">${esc(text)}</p>` : '';
}

function formFehler(form, err) {
  const f = form.querySelector('.form-error');
  if (f) f.textContent = err.message;
  else toast(err.message);
  form.querySelectorAll('button[type=submit]').forEach((b) => (b.disabled = false));
}

function sperren(form) {
  form.querySelectorAll('button[type=submit]').forEach((b) => (b.disabled = true));
  const f = form.querySelector('.form-error');
  if (f) f.textContent = '';
}

function navigation() {
  const nav = $('#nav');
  if (!ich || ich.passwortNeu) {
    nav.hidden = true;
    return;
  }
  nav.hidden = false;
  const seite = location.hash.split('/')[1] || 'klassen';
  const link = (ziel, text) => `<a href="#/${ziel}" ${seite === ziel ? 'aria-current="page"' : ''}>${text}</a>`;
  nav.innerHTML = `
    ${link('klassen', 'Meine Klassen')}
    ${ich.admin ? link('lehrkraefte', 'Lehrkräfte') : ''}
    ${link('konto', 'Mein Konto')}
    <button type="button" class="nav-out" id="abmelden">${icon('abmelden', 16)}Abmelden</button>`;
  $('#abmelden').addEventListener('click', async () => {
    await anfrage('/lehrkraft/abmelden', { methode: 'POST', daten: {}, token }).catch(() => {});
    abmeldenLokal();
    karten = null;
    location.hash = '#/';
    route();
  });
}

// ---------- Seiten
async function route() {
  const teile = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);

  if (!token) {
    navigation();
    return anmeldeSeite();
  }
  if (!ich) {
    try {
      ich = (await anfrage('/lehrkraft/ich', { token })).lehrkraft;
    } catch {
      abmeldenLokal();
      return route();
    }
  }
  navigation();
  if (ich.passwortNeu) return passwortSeite(true);

  const [seite, id] = teile;
  if (seite === 'neu') return neueKlasseSeite();
  if (seite === 'klasse' && id) return klassenSeite(Number(id));
  if (seite === 'karten') return kartenSeite();
  if (seite === 'konto') return passwortSeite(false);
  if (seite === 'lehrkraefte' && ich.admin) return lehrkraefteSeite();
  return klassenListe();
}
window.addEventListener('hashchange', route);

// ----- Anmelden oder erste Einrichtung
async function anmeldeSeite() {
  view.innerHTML = '<p class="muted center">Verbindung wird geprüft</p>';
  let status;
  try {
    status = await anfrage('/status');
  } catch (err) {
    view.innerHTML = `
      <section class="narrow">
        <h1>Lehrkraft-Bereich</h1>
        ${hinweis(err.status === 404 || err.status === 0 ? 'Der Server ist hier nicht erreichbar. Der Lehrkraft-Bereich funktioniert erst auf der fertigen Website bei Cloudflare, wenn die Datenbank eingerichtet ist.' : err.message, 'warn')}
      </section>`;
    return;
  }
  if (!status.eingerichtet) return einrichtungSeite();
  view.innerHTML = `
    <section class="narrow">
      <h1>Anmelden</h1>
      <p class="lead">Für Lehrkräfte. Die Zugangsdaten bekommst du von der Person, die die Seite betreut.</p>
      <form id="login" class="form" autocomplete="on">
        <label>Benutzername<input name="benutzername" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label>Passwort<input name="passwort" type="password" autocomplete="current-password" required></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-lg">Anmelden</button>
      </form>
    </section>`;
  const f = $('#login');
  f.benutzername.focus();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(f);
    try {
      const r = await anfrage('/lehrkraft/anmelden', { methode: 'POST', daten: { benutzername: f.benutzername.value, passwort: f.passwort.value } });
      token = r.token;
      ich = r.lehrkraft;
      sessionStorage.setItem(SPEICHER, token);
      if (!location.hash || location.hash === '#/') location.hash = '#/klassen';
      route();
    } catch (err) {
      formFehler(f, err);
    }
  });
}

function einrichtungSeite() {
  view.innerHTML = `
    <section class="narrow">
      <h1>Erste Einrichtung</h1>
      <p class="lead">Hier legst du das erste Konto an. Es bekommt das Recht, weitere Lehrkräfte einzutragen. Danach ist diese Seite gesperrt.</p>
      <form id="setup" class="form" autocomplete="off">
        <label>Einrichtungscode<input name="code" type="password" required><small>So, wie du ihn in Cloudflare unter EINRICHTUNGSCODE eingetragen hast</small></label>
        <label>Benutzername<input name="benutzername" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label>Anzeigename<input name="anzeigename" placeholder="z. B. Herr Raber"><small>Sehen nur andere Lehrkräfte in der Verwaltung</small></label>
        <label>Passwort<input name="passwort" type="password" minlength="8" autocomplete="new-password" required><small>Mindestens 8 Zeichen</small></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-lg">Konto anlegen</button>
      </form>
    </section>`;
  const f = $('#setup');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(f);
    try {
      await anfrage('/einrichtung', { methode: 'POST', daten: { code: f.code.value, benutzername: f.benutzername.value, anzeigename: f.anzeigename.value, passwort: f.passwort.value } });
      const r = await anfrage('/lehrkraft/anmelden', { methode: 'POST', daten: { benutzername: f.benutzername.value, passwort: f.passwort.value } });
      token = r.token;
      ich = r.lehrkraft;
      sessionStorage.setItem(SPEICHER, token);
      toast('Konto angelegt');
      location.hash = '#/klassen';
      route();
    } catch (err) {
      formFehler(f, err);
    }
  });
}

// ----- Passwort ändern (auch das erzwungene beim ersten Anmelden)
function passwortSeite(erzwungen) {
  view.innerHTML = `
    <section class="narrow">
      <h1>${erzwungen ? 'Eigenes Passwort wählen' : 'Mein Konto'}</h1>
      <p class="lead">${erzwungen ? 'Du hast dich mit einem Startpasswort angemeldet. Wähle jetzt ein eigenes Passwort, das nur du kennst.' : `Angemeldet als <b>${esc(ich.anzeigename)}</b> (${esc(ich.benutzername)}).`}</p>
      <form id="pw" class="form">
        <input type="text" name="benutzername" value="${esc(ich.benutzername)}" autocomplete="username" hidden>
        <label>${erzwungen ? 'Startpasswort' : 'Bisheriges Passwort'}<input name="alt" type="password" autocomplete="current-password" required></label>
        <label>Neues Passwort<input name="neu" type="password" minlength="8" autocomplete="new-password" required><small>Mindestens 8 Zeichen</small></label>
        <label>Neues Passwort wiederholen<input name="neu2" type="password" minlength="8" autocomplete="new-password" required></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-lg">Passwort speichern</button>
      </form>
    </section>`;
  const f = $('#pw');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (f.neu.value !== f.neu2.value) {
      f.querySelector('.form-error').textContent = 'Die beiden neuen Passwörter sind nicht gleich.';
      return;
    }
    sperren(f);
    try {
      await api('/lehrkraft/passwort', 'POST', { alt: f.alt.value, neu: f.neu.value });
      ich.passwortNeu = false;
      toast('Passwort gespeichert');
      if (erzwungen) location.hash = '#/klassen';
      route();
    } catch (err) {
      formFehler(f, err);
    }
  });
}

// ----- Klassenliste
async function klassenListe() {
  view.innerHTML = '<p class="muted center">Klassen werden geladen</p>';
  let daten;
  try {
    daten = await api('/lehrkraft/klassen');
  } catch (err) {
    view.innerHTML = hinweis(err.message, 'warn');
    return;
  }
  const liste = daten.klassen;
  view.innerHTML = `
    <section>
      <div class="page-head">
        <div>
          <h1>Meine Klassen</h1>
          <p class="lead">Hallo ${esc(ich.anzeigename)}</p>
        </div>
        <a class="btn btn-primary btn-lg" href="#/neu">Neue Klasse anlegen</a>
      </div>
      ${liste.length ? `
        <div class="class-list">
          ${liste.map((k) => `
            <a class="class-row" href="#/klasse/${k.id}">
              <span class="class-name">${esc(k.name)}</span>
              <span class="class-code">${esc(k.code)}</span>
              <span class="class-meta">${k.anzahl} ${k.anzahl === 1 ? 'Kind' : 'Kinder'} · ${zahl(k.etagen)} Etagen zusammen</span>
              <span class="class-meta">${k.rangliste ? 'Skyline an' : 'Skyline aus'}</span>
              ${icon('pfeil')}
            </a>`).join('')}
        </div>` : `
        <ol class="steps">
          <li><b>Klasse anlegen</b><span>Klassenname und die Spitznamen der Kinder eintragen, einen pro Zeile.</span></li>
          <li><b>Karten drucken</b><span>Jedes Kind bekommt eine Karte mit Klassencode, Spitzname und PIN.</span></li>
          <li><b>Losspielen</b><span>Die Kinder öffnen das Spiel, tippen den Klassencode und ihre PIN.</span></li>
        </ol>`}
    </section>`;
}

// ----- Neue Klasse
function neueKlasseSeite() {
  view.innerHTML = `
    <section class="narrow wide">
      <a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck', 16)}Meine Klassen</a>
      <h1>Neue Klasse anlegen</h1>
      <form id="neu" class="form">
        <label>Klassenname<input name="name" maxlength="30" placeholder="z. B. 7b" required></label>
        <label>Spitznamen der Kinder, einen pro Zeile
          <textarea name="namen" rows="12" placeholder="Mia&#10;Leo&#10;Ben S.&#10;Ben K." spellcheck="false"></textarea>
          <small id="zaehler">0 Namen</small>
        </label>
        <p class="note note-info">Bitte nur Vornamen oder Spitznamen eintragen, keine Nachnamen. Gibt es einen Namen doppelt, hilft ein Buchstabe dahinter, zum Beispiel „Ben S.“.</p>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-lg">Klasse anlegen und Karten erstellen</button>
      </form>
    </section>`;
  const f = $('#neu');
  const zaehlen = () => {
    const n = f.namen.value.split('\n').filter((z) => z.trim()).length;
    $('#zaehler').textContent = `${n} ${n === 1 ? 'Name' : 'Namen'}`;
  };
  f.namen.addEventListener('input', zaehlen);
  f.name.focus();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(f);
    try {
      const r = await api('/lehrkraft/klassen', 'POST', { name: f.name.value, namen: f.namen.value });
      karten = { klasse: r.klasse, liste: r.karten, hinweis: r.hinweis, zurueck: `#/klasse/${r.klasse.id}` };
      location.hash = '#/karten';
    } catch (err) {
      formFehler(f, err);
    }
  });
}

// ----- Eine Klasse
async function klassenSeite(id) {
  view.innerHTML = '<p class="muted center">Klasse wird geladen</p>';
  let d;
  try {
    d = await api(`/lehrkraft/klassen/${id}`);
  } catch (err) {
    view.innerHTML = `<a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck', 16)}Meine Klassen</a>${hinweis(err.message, 'warn')}`;
    return;
  }
  const { klasse, schueler } = d;
  const summe = schueler.reduce((a, s) => a + s.klein + s.gross, 0);
  view.innerHTML = `
    <section>
      <a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck', 16)}Meine Klassen</a>
      <div class="page-head">
        <div>
          <h1>Klasse ${esc(klasse.name)}</h1>
          <p class="lead">${schueler.length} ${schueler.length === 1 ? 'Kind' : 'Kinder'} · ${zahl(summe)} Etagen zusammen</p>
        </div>
        <div class="code-box"><span>Klassencode</span><b>${esc(klasse.code)}</b></div>
      </div>

      <div class="toolbar">
        <button type="button" class="btn" id="alle-karten">Alle Karten neu drucken</button>
        <label class="switch"><input type="checkbox" id="rang" ${klasse.rangliste ? 'checked' : ''}><span>Skyline für die Kinder zeigen</span></label>
      </div>

      ${schueler.length ? `
      <table class="table">
        <thead><tr><th>Spitzname</th><th class="num">Etagen</th><th class="num">davon großes 1x1</th><th><span class="sr">Aktionen</span></th></tr></thead>
        <tbody>
          ${schueler.map((s) => `
            <tr data-id="${s.id}" data-name="${esc(s.name)}">
              <td>${esc(s.name)}${s.gesperrt ? ' <span class="tag">gesperrt</span>' : ''}</td>
              <td class="num">${zahl(s.klein + s.gross)}</td>
              <td class="num muted">${zahl(s.gross)}</td>
              <td class="row-actions">
                <button type="button" class="btn btn-sm" data-act="pin">Neue PIN</button>
                <button type="button" class="btn btn-sm btn-quiet" data-act="name">Umbenennen</button>
                <button type="button" class="btn btn-sm btn-quiet danger" data-act="del">Löschen</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>` : '<p class="muted">Noch keine Kinder in dieser Klasse.</p>'}

      <form id="dazu" class="form card-form">
        <h2>Kinder hinzufügen</h2>
        <label>Spitznamen, einen pro Zeile<textarea name="namen" rows="4" spellcheck="false"></textarea></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary">Hinzufügen und Karten erstellen</button>
      </form>

      <div class="card-form danger-zone">
        <h2>Zum Halbjahr oder Schuljahresende</h2>
        <div class="danger-row">
          <div><b>Alle Türme zurücksetzen</b><p class="muted">Alle Kinder starten wieder bei Etage 0. Namen und PINs bleiben.</p></div>
          <button type="button" class="btn" id="reset">Türme zurücksetzen</button>
        </div>
        <div class="danger-row">
          <div><b>Klasse löschen</b><p class="muted">Löscht die Klasse mit allen Kindern und Türmen endgültig.</p></div>
          <button type="button" class="btn btn-danger" id="loeschen">Klasse löschen</button>
        </div>
      </div>
    </section>`;

  $('#rang').addEventListener('change', async (e) => {
    try {
      await api(`/lehrkraft/klassen/${id}`, 'PATCH', { rangliste: e.target.checked });
      toast(e.target.checked ? 'Die Kinder sehen jetzt die Skyline' : 'Die Skyline ist ausgeschaltet');
    } catch (err) {
      e.target.checked = !e.target.checked;
      toast(err.message);
    }
  });

  $('#alle-karten').addEventListener('click', async () => {
    if (!(await frage('Alle Karten neu drucken?', 'Dafür bekommen alle Kinder dieser Klasse eine <b>neue PIN</b>, denn PINs werden nur verschlüsselt gespeichert. Die alten Karten gelten danach nicht mehr. Die Türme bleiben erhalten.', 'Neue PINs erzeugen', false))) return;
    try {
      const r = await api(`/lehrkraft/klassen/${id}/neue-pins`, 'POST', {});
      karten = { klasse, liste: r.karten, zurueck: `#/klasse/${id}` };
      location.hash = '#/karten';
    } catch (err) {
      toast(err.message);
    }
  });

  view.querySelector('.table')?.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const tr = b.closest('tr');
    const sid = Number(tr.dataset.id);
    const nm = tr.dataset.name;
    try {
      if (b.dataset.act === 'pin') {
        if (!(await frage(`Neue PIN für ${nm}?`, 'Die alte PIN gilt danach nicht mehr. Eine Sperre nach zu vielen Fehlversuchen wird damit auch aufgehoben.', 'Neue PIN', false))) return;
        const r = await api(`/lehrkraft/schueler/${sid}/pin`, 'POST', {});
        karten = { klasse, liste: [r.karte], zurueck: `#/klasse/${id}` };
        location.hash = '#/karten';
      } else if (b.dataset.act === 'name') {
        const neu = await namensDialog(nm);
        if (!neu || neu === nm) return;
        await api(`/lehrkraft/schueler/${sid}`, 'PATCH', { name: neu });
        toast('Name geändert');
        klassenSeite(id);
      } else if (b.dataset.act === 'del') {
        if (!(await frage(`${nm} löschen?`, 'Der Turm geht dabei verloren. Das lässt sich nicht rückgängig machen.', 'Löschen'))) return;
        await api(`/lehrkraft/schueler/${sid}`, 'DELETE');
        toast(`${nm} wurde gelöscht`);
        klassenSeite(id);
      }
    } catch (err) {
      toast(err.message);
    }
  });

  const f = $('#dazu');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(f);
    try {
      const r = await api(`/lehrkraft/klassen/${id}/schueler`, 'POST', { namen: f.namen.value });
      karten = { klasse, liste: r.karten, hinweis: r.hinweis, zurueck: `#/klasse/${id}` };
      location.hash = '#/karten';
    } catch (err) {
      formFehler(f, err);
    }
  });

  $('#reset').addEventListener('click', async () => {
    if (!(await frage('Alle Türme zurücksetzen?', `Alle ${schueler.length} Türme der Klasse ${esc(klasse.name)} gehen zurück auf Etage 0. Das lässt sich nicht rückgängig machen.`, 'Türme zurücksetzen'))) return;
    try {
      await api(`/lehrkraft/klassen/${id}/zuruecksetzen`, 'POST', {});
      toast('Alle Türme stehen wieder bei Etage 0');
      klassenSeite(id);
    } catch (err) {
      toast(err.message);
    }
  });

  $('#loeschen').addEventListener('click', async () => {
    if (!(await frage(`Klasse ${klasse.name} löschen?`, 'Die Klasse, alle Kinder und alle Türme werden endgültig gelöscht.', 'Endgültig löschen'))) return;
    try {
      await api(`/lehrkraft/klassen/${id}`, 'DELETE');
      toast('Klasse gelöscht');
      location.hash = '#/klassen';
    } catch (err) {
      toast(err.message);
    }
  });
}

function namensDialog(alt) {
  const d = $('#dialog');
  d.innerHTML = `
    <form method="dialog" class="dialog-inner form">
      <h2>Umbenennen</h2>
      <label>Neuer Spitzname<input name="name" maxlength="24" value="${esc(alt)}" required></label>
      <div class="dialog-actions">
        <button class="btn" value="nein" formnovalidate>Abbrechen</button>
        <button class="btn btn-primary" value="ja">Speichern</button>
      </div>
    </form>`;
  d.showModal();
  const inp = d.querySelector('input');
  inp.select();
  return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'ja' ? inp.value.trim() : null), { once: true }));
}

// ----- Login-Karten
function kartenSeite() {
  if (!karten || !karten.liste.length) {
    view.innerHTML = `
      <section class="narrow">
        <h1>Login-Karten</h1>
        ${hinweis('Die Karten mit den PINs werden nur direkt nach dem Erstellen angezeigt. Öffne die Klasse und wähle „Alle Karten neu drucken“ oder „Neue PIN“ bei einem Kind.', 'warn')}
        <a class="btn" href="#/klassen">Zu meinen Klassen</a>
      </section>`;
    return;
  }
  const { klasse, liste } = karten;
  view.innerHTML = `
    <section class="no-print">
      <a class="btn btn-quiet btn-sm back" href="${karten.zurueck}">${icon('zurueck', 16)}Zur Klasse ${esc(klasse.name)}</a>
      <div class="page-head">
        <div>
          <h1>${liste.length === 1 ? 'Login-Karte' : `${liste.length} Login-Karten`} für die ${esc(klasse.name)}</h1>
          <p class="lead">Klassencode ${esc(klasse.code)}</p>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="drucken">Karten drucken</button>
      </div>
      ${hinweis('Die PINs siehst du nur jetzt. Druck die Karten aus, bevor du diese Seite verlässt. Später geht das nur mit neuen PINs.', 'warn')}
      ${hinweis(karten.hinweis)}
    </section>
    <div class="cards">
      ${liste.map((k) => `
        <article class="login-card">
          <header><img src="../favicon.svg" width="22" height="22" alt=""><span>Meister des 1x1</span></header>
          <dl>
            <div><dt>Klassencode</dt><dd class="mono">${esc(klasse.code)}</dd></div>
            <div><dt>Name</dt><dd>${esc(k.name)}</dd></div>
            <div><dt>PIN</dt><dd class="mono pin">${esc(k.pin)}</dd></div>
          </dl>
          <footer>
            <span>${esc(SPIEL_URL.replace(/^https?:\/\//, ''))}</span>
            <span>Code eingeben, Namen wählen, PIN tippen. Die PIN bleibt geheim.</span>
          </footer>
        </article>`).join('')}
    </div>`;
  $('#drucken').addEventListener('click', () => window.print());
}

// ----- Lehrkräfte verwalten
async function lehrkraefteSeite() {
  view.innerHTML = '<p class="muted center">Wird geladen</p>';
  let d;
  try {
    d = await api('/admin/lehrkraefte');
  } catch (err) {
    view.innerHTML = hinweis(err.message, 'warn');
    return;
  }
  const datum = (ms) => (ms ? new Date(ms).toLocaleDateString('de-DE') : 'noch nie');
  view.innerHTML = `
    <section>
      <div class="page-head">
        <div>
          <h1>Lehrkräfte</h1>
          <p class="lead">Jede Lehrkraft sieht nur ihre eigenen Klassen.</p>
        </div>
      </div>
      <div id="neu-zugang"></div>
      <table class="table">
        <thead><tr><th>Name</th><th>Benutzername</th><th class="num">Klassen</th><th>Zuletzt angemeldet</th><th><span class="sr">Aktionen</span></th></tr></thead>
        <tbody>
          ${d.lehrkraefte.map((l) => `
            <tr data-id="${l.id}" data-name="${esc(l.anzeigename)}">
              <td>${esc(l.anzeigename)}${l.admin ? ' <span class="tag">Verwaltung</span>' : ''}${l.passwortNeu ? ' <span class="tag">Startpasswort</span>' : ''}</td>
              <td class="mono-cell">${esc(l.benutzername)}</td>
              <td class="num">${l.klassen}</td>
              <td class="muted">${datum(l.letzteAnmeldung)}</td>
              <td class="row-actions">${l.ich ? '<span class="muted">Das bist du</span>' : `
                <button type="button" class="btn btn-sm" data-act="pw">Neues Startpasswort</button>
                <button type="button" class="btn btn-sm btn-quiet danger" data-act="del">Löschen</button>`}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
      <form id="lk" class="form card-form">
        <h2>Lehrkraft hinzufügen</h2>
        <div class="form-row">
          <label>Name<input name="anzeigename" placeholder="z. B. Frau Yilmaz" required></label>
          <label>Benutzername<input name="benutzername" placeholder="z. B. yilmaz" autocapitalize="none" spellcheck="false" required></label>
        </div>
        <label class="check"><input type="checkbox" name="admin"><span>Darf selbst Lehrkräfte verwalten</span></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary">Zugang anlegen</button>
      </form>
    </section>`;

  const zugang = (titel, benutzer, pw) => {
    $('#neu-zugang').innerHTML = `
      <div class="access-card">
        <h2>${esc(titel)}</h2>
        <p>Gib diese Daten weiter. Beim ersten Anmelden wird ein eigenes Passwort gewählt. Das Startpasswort wird nur jetzt angezeigt.</p>
        <dl>
          <div><dt>Adresse</dt><dd class="mono">${esc(location.href.split('#')[0])}</dd></div>
          <div><dt>Benutzername</dt><dd class="mono">${esc(benutzer)}</dd></div>
          <div><dt>Startpasswort</dt><dd class="mono">${esc(pw)}</dd></div>
        </dl>
        <button type="button" class="btn btn-sm" id="kopieren">Zugangsdaten kopieren</button>
      </div>`;
    $('#kopieren').addEventListener('click', async () => {
      const text = `Meister des 1x1, Lehrkraft-Bereich\nAdresse: ${location.href.split('#')[0]}\nBenutzername: ${benutzer}\nStartpasswort: ${pw}\nBeim ersten Anmelden wählst du ein eigenes Passwort.`;
      try {
        await navigator.clipboard.writeText(text);
        toast('Zugangsdaten kopiert');
      } catch {
        toast('Kopieren ging nicht, bitte von Hand abschreiben');
      }
    });
    window.scrollTo(0, 0);
  };

  const f = $('#lk');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(f);
    try {
      const r = await api('/admin/lehrkraefte', 'POST', { anzeigename: f.anzeigename.value, benutzername: f.benutzername.value, admin: f.admin.checked });
      await lehrkraefteSeite();
      zugang(`Zugang für ${r.lehrkraft.anzeigename}`, r.lehrkraft.benutzername, r.startpasswort);
    } catch (err) {
      formFehler(f, err);
    }
  });

  view.querySelector('tbody').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const tr = b.closest('tr');
    const id = Number(tr.dataset.id);
    const nm = tr.dataset.name;
    try {
      if (b.dataset.act === 'pw') {
        if (!(await frage(`Neues Startpasswort für ${nm}?`, 'Das bisherige Passwort gilt danach nicht mehr. Klassen und Türme bleiben erhalten.', 'Startpasswort erzeugen', false))) return;
        const r = await api(`/admin/lehrkraefte/${id}/passwort`, 'POST', {});
        const benutzer = tr.querySelector('.mono-cell').textContent;
        await lehrkraefteSeite();
        zugang(`Neues Startpasswort für ${nm}`, benutzer, r.startpasswort);
      } else if (b.dataset.act === 'del') {
        if (!(await frage(`${nm} löschen?`, 'Das Konto wird mit <b>allen Klassen, Kindern und Türmen</b> dieser Lehrkraft endgültig gelöscht.', 'Endgültig löschen'))) return;
        await api(`/admin/lehrkraefte/${id}`, 'DELETE');
        toast(`${nm} wurde gelöscht`);
        lehrkraefteSeite();
      }
    } catch (err) {
      toast(err.message);
    }
  });
}

// Warnung, wenn Karten mit PINs noch nicht gedruckt sein könnten
window.addEventListener('beforeunload', (e) => {
  if (karten && location.hash.startsWith('#/karten')) e.preventDefault();
});

route();
