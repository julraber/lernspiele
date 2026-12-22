// Lehrkraft-Bereich aller Lernspiele: Klassen und Kurse, Freischaltungen, Login-Karten, Konto, Verwaltung.
// Er läuft in der Übersicht (im Rahmen). Angemeldet wird dort, hier gilt dieselbe Sitzung.
import { anfrage, konto, codeAnzeige } from '../gemeinsam/sitzung.js';
import { qrSvg } from '../gemeinsam/qr.js';
import { AUFGABEN, TEILE } from '../oberstufenlektorat/js/aufgaben-was-passt.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const zahl = (n) => Number(n || 0).toLocaleString('de-DE');
const hub = (() => {
  try {
    return window.top.Lernspiele || null;
  } catch {
    return null;
  }
})();
const SPIELE = hub?.spiele?.() || [];
const STARTSEITE = `${location.origin}/`;

const PFADE = {
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  pfeil: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  drucker: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
};
const icon = (n, g = 16) => `<svg class="ic" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[n] || ''}</svg>`;

let ich = konto();
// Zuletzt erzeugte Karten mit PINs. Sie bleiben nur, bis die Seite verlassen wird.
let karten = null;

async function api(pfad, methode = 'GET', daten) {
  try {
    return await anfrage(pfad, { methode, daten });
  } catch (err) {
    if (err.status === 401) hub?.abmelden();
    throw err;
  }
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

const hinweis = (text, art = 'info') => (text ? `<p class="note note-${art}">${text}</p>` : '');
const laedt = (text = 'Wird geladen') => (view.innerHTML = `<p class="muted center">${text}</p>`);
const fehlerSeite = (err, zurueck = true) => {
  view.innerHTML = `${zurueck ? `<a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck')}Meine Klassen</a>` : ''}${hinweis(esc(err.message), 'warn')}`;
};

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

const artText = (k) => (k.art === 'kurs' ? `Kurs, Klasse ${k.stufe > 12 ? 'Abi' : k.stufe}` : 'Klasse');
const klasseTitel = (k) => (k.art === 'kurs' ? `Kurs ${k.anzeige}` : k.archiv ? k.anzeige : `Klasse ${k.anzeige}`);
const namenLehrkraefte = (k) => k.lehrkraefte.map((l) => (l.ich ? 'du' : l.anzeigename)).join(', ') || 'noch keine Lehrkraft';

function navigation() {
  const seite = location.hash.split('/')[1] || 'klassen';
  const aktiv = (ziel) => seite === ziel || (ziel === 'klassen' && ['klasse', 'neu', 'karten'].includes(seite)) || (ziel === 'rueckmeldungen' && seite === 'lektorat');
  const link = (ziel, text) => `<a href="#/${ziel}" ${aktiv(ziel) ? 'aria-current="page"' : ''}>${text}</a>`;
  $('#nav').innerHTML = `
    ${link('klassen', 'Meine Klassen')}
    ${link('rueckmeldungen', 'Rückmeldungen')}
    ${ich?.admin ? link('lehrkraefte', 'Lehrkräfte') : ''}
    ${link('konto', 'Mein Konto')}`;
}

// ---------- Seiten
async function route() {
  ich = konto();
  if (!ich || ich.art !== 'lehrkraft') {
    view.innerHTML = hinweis('Der Lehrkraft-Bereich ist nur für angemeldete Lehrkräfte.', 'warn');
    return;
  }
  navigation();
  window.scrollTo(0, 0);
  const [seite, id, teil] = location.hash.replace(/^#\/?/, '').split('/');
  if (seite === 'neu') return neueKlasseSeite();
  if (seite === 'klasse' && id) return klassenSeite(Number(id));
  if (seite === 'karten') return kartenSeite();
  if (seite === 'konto') return kontoSeite(id);
  if (seite === 'lektorat' || (seite === 'rueckmeldungen' && id === 'lektorat')) return lektoratSeite();
  if (seite === 'rueckmeldungen') return rueckmeldungenSeite();
  if (seite === 'lehrkraefte' && ich.admin) return lehrkraefteSeite();
  if (seite === 'klassen' && id === 'alle') return klassenListe(true);
  void teil;
  return klassenListe(false);
}
window.addEventListener('hashchange', route);

// ----- Meine Klassen und alle Klassen zum Beitreten
async function klassenListe(zuAllen) {
  laedt('Klassen werden geladen');
  let d;
  try {
    d = await api('/lehrkraft/klassen');
  } catch (err) {
    return fehlerSeite(err, false);
  }
  const andere = d.alle.filter((k) => !k.ichDabei);
  const zeile = (k) => `
    <a class="class-row" href="#/klasse/${k.id}">
      <span class="class-name">${esc(k.anzeige)}${k.archiv ? ' <span class="tag">Archiv</span>' : ''}</span>
      <span class="class-meta">${artText(k)} · Abi ${k.abi}</span>
      <span class="class-meta">${k.anzahl} ${k.anzahl === 1 ? 'Kind' : 'Kinder'} · ${k.spiele} ${k.spiele === 1 ? 'Spiel' : 'Spiele'} frei</span>
      <span class="class-meta">${esc(namenLehrkraefte(k))}</span>
      ${icon('pfeil', 18)}
    </a>`;
  // Zum Beitreten nach Stufen gruppiert
  const stufen = new Map();
  for (const k of andere) {
    const g = k.art === 'kurs' ? `Kurse in Klasse ${k.stufe}` : `Klasse ${k.stufe}`;
    if (!stufen.has(g)) stufen.set(g, []);
    stufen.get(g).push(k);
  }
  view.innerHTML = `
    <section>
      <div class="page-head">
        <div>
          <h1>Meine Klassen</h1>
          <p class="lead">Schuljahr ${esc(d.schuljahr)}. Am 1. August zählen die Klassen von selbst eine Stufe weiter.</p>
        </div>
        <a class="btn btn-primary btn-lg" href="#/neu">${icon('plus', 18)}Klasse oder Kurs anlegen</a>
      </div>
      ${d.meine.length ? `<div class="class-list">${d.meine.map(zeile).join('')}</div>` : `
        <ol class="steps">
          <li><b>Klasse anlegen oder beitreten</b><span>Gibt es die Klasse schon, trittst du ihr bei. Sonst legst du sie mit den Spitznamen der Kinder an.</span></li>
          <li><b>Spiele freischalten</b><span>Die Kinder sehen nur die Spiele, die für ihre Klasse freigeschaltet sind.</span></li>
          <li><b>Karten drucken</b><span>Jedes Kind bekommt eine Karte mit QR-Code, Klassencode und PIN.</span></li>
        </ol>`}
    </section>

    <section class="section" id="beitreten">
      <div class="section-head">
        <h2>Einer Klasse beitreten</h2>
        <p class="muted">Mehrere Lehrkräfte können zu einer Klasse gehören, zum Beispiel für Deutsch und Mathe.</p>
      </div>
      ${hinweis(`${icon('info')}<span>Bitte tritt aus Datenschutzgründen nur Klassen bei, in denen du unterrichtest. Danach siehst du die Spitznamen der Kinder und ihren Fortschritt.</span>`, 'privacy')}
      ${andere.length ? [...stufen.entries()].map(([titel, liste]) => `
        <h3 class="group-title">${esc(titel)}</h3>
        <div class="class-list">
          ${liste.map((k) => `
            <div class="class-row join-row">
              <span class="class-name">${esc(k.anzeige)}</span>
              <span class="class-meta">${artText(k)} · Abi ${k.abi}</span>
              <span class="class-meta">${esc(namenLehrkraefte(k))}</span>
              <button type="button" class="btn btn-sm" data-beitreten="${k.id}" data-name="${esc(k.anzeige)}">Beitreten</button>
            </div>`).join('')}
        </div>`).join('') : '<p class="muted">Gerade gibt es keine weiteren Klassen.</p>'}
    </section>`;
  if (zuAllen) $('#beitreten').scrollIntoView({ block: 'start' });
  view.querySelectorAll('[data-beitreten]').forEach((b) => b.addEventListener('click', () => beitreten(Number(b.dataset.beitreten), b.dataset.name)));
}

async function beitreten(id, name) {
  if (!(await frage(`Der ${name} beitreten?`, 'Bitte nur, wenn du in dieser Klasse unterrichtest. Danach siehst du die Spitznamen der Kinder, kannst Spiele freischalten und Karten drucken.', 'Beitreten', false))) return;
  try {
    await api(`/lehrkraft/klassen/${id}/beitreten`, 'POST', {});
    toast(`Du gehörst jetzt zur ${name}`);
    location.hash = `#/klasse/${id}`;
  } catch (err) {
    toast(err.message);
  }
}

// ----- Neue Klasse oder neuer Kurs
function neueKlasseSeite() {
  view.innerHTML = `
    <section class="narrow wide">
      <a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck')}Meine Klassen</a>
      <h1>Klasse oder Kurs anlegen</h1>
      <form id="neu" class="form" autocomplete="off">
        <label>Name<input name="name" maxlength="30" placeholder="z. B. 6.2, 6b oder De eA 1" required>
          <small>Klassen wie 6.2 oder 6b zählen jedes Schuljahr eine Stufe weiter. Andere Namen werden als Kurs mit festem Namen angelegt, etwa in Klasse 11 und 12.</small>
        </label>
        <label class="stufe" hidden>Jahrgangsstufe des Kurses
          <select name="stufe">
            <option value="">Bitte wählen</option>
            ${[11, 12, 5, 6, 7, 8, 9, 10].map((s) => `<option value="${s}">Klasse ${s}</option>`).join('')}
          </select>
        </label>
        <div id="pruefung" aria-live="polite"></div>
        <label>Spitznamen der Kinder, einen pro Zeile
          <textarea name="namen" rows="10" placeholder="Mia&#10;Leo&#10;Ben S.&#10;Ben K." spellcheck="false"></textarea>
          <small id="zaehler">0 Namen. Du kannst Kinder auch später hinzufügen.</small>
        </label>
        <p class="note note-info">Bitte nur Vornamen oder Spitznamen eintragen, keine Nachnamen. Gibt es einen Namen doppelt, hilft ein Buchstabe dahinter, zum Beispiel „Ben S.“.</p>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-lg">Anlegen und Karten erstellen</button>
      </form>
    </section>`;
  const f = $('#neu');
  const stufeBox = $('.stufe', f);
  let deutung = null;
  let doppelt = false;
  let zeit = 0;
  let nummer = 0;
  const zaehlen = () => {
    const n = f.namen.value.split('\n').filter((z) => z.trim()).length;
    $('#zaehler').textContent = `${n} ${n === 1 ? 'Name' : 'Namen'}. Du kannst Kinder auch später hinzufügen.`;
  };
  const pruefen = async () => {
    const name = f.name.value.trim();
    const meine = ++nummer;
    if (!name) {
      $('#pruefung').innerHTML = '';
      stufeBox.hidden = true;
      return;
    }
    try {
      const r = await api('/lehrkraft/klassen/pruefen', 'POST', { name, stufe: f.stufe.value || undefined });
      if (meine !== nummer) return;
      deutung = r.deutung;
      stufeBox.hidden = deutung.art !== 'kurs';
      doppelt = r.treffer.some((t) => t.gleich);
      $('#pruefung').innerHTML = pruefText(r);
      $('#pruefung').querySelectorAll('[data-beitreten]').forEach((b) => b.addEventListener('click', () => beitreten(Number(b.dataset.beitreten), b.dataset.name)));
      f.querySelector('button[type=submit]').disabled = doppelt;
    } catch (err) {
      if (meine === nummer) $('#pruefung').innerHTML = hinweis(esc(err.message), 'warn');
    }
  };
  f.name.addEventListener('input', () => {
    clearTimeout(zeit);
    zeit = setTimeout(pruefen, 300);
  });
  f.stufe.addEventListener('change', pruefen);
  f.namen.addEventListener('input', zaehlen);
  f.name.focus();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (deutung?.art === 'kurs' && !f.stufe.value) {
      f.querySelector('.form-error').textContent = 'Bitte die Jahrgangsstufe des Kurses wählen.';
      return;
    }
    sperren(f);
    try {
      const r = await api('/lehrkraft/klassen', 'POST', { name: f.name.value, stufe: f.stufe.value || undefined, namen: f.namen.value });
      karten = { klasse: r.klasse, liste: r.karten, hinweis: r.hinweis, zurueck: `#/klasse/${r.klasse.id}` };
      toast(`${klasseTitel(r.klasse)} angelegt`);
      location.hash = r.karten.length ? '#/karten' : `#/klasse/${r.klasse.id}`;
    } catch (err) {
      formFehler(f, err);
      if (err.daten?.klasseId) pruefen();
    }
  });
}

function pruefText(r) {
  const d = r.deutung;
  let text = '';
  if (d.art === 'klasse') {
    const weiter = d.stufe >= 12 ? 'Nach dem Abitur wird sie archiviert.' : `Im nächsten Schuljahr heißt sie ${esc(d.anzeige.replace(/^\d+/, (s) => String(Number(s) + 1)))}.`;
    text = `<p class="check-line">Wird angelegt als <b>Klasse ${esc(d.anzeige)}</b>, Abiturjahrgang ${d.abi}. ${weiter}</p>`;
  }
  else if (d.brauchtStufe) text = '<p class="check-line">Kein Klassenname wie 6.2 erkannt. Der Name wird als Kurs angelegt und bleibt so. Wähle dazu die Jahrgangsstufe.</p>';
  else text = `<p class="check-line">Wird angelegt als <b>Kurs ${esc(d.anzeige)}</b> in Klasse ${d.stufe}, Abiturjahrgang ${d.abi}. Der Name bleibt in jedem Schuljahr gleich.</p>`;
  const treffer = r.treffer.map((t) => `
    <div class="match ${t.gleich ? 'match-same' : ''}">
      <div>
        <b>${t.gleich ? `Die ${esc(t.anzeige)} gibt es schon` : `Meinen Sie ${t.art === 'kurs' ? 'den Kurs' : 'die'} ${esc(t.anzeige)}?`}</b>
        <span class="muted">${t.ichDabei ? 'Du gehörst schon dazu.' : `Lehrkräfte: ${esc(namenLehrkraefte(t))}${t.gleich ? '. Tritt ihr bei, statt sie doppelt anzulegen.' : ''}`}</span>
      </div>
      ${t.ichDabei ? `<a class="btn btn-sm" href="#/klasse/${t.id}">Öffnen</a>` : `<button type="button" class="btn btn-sm ${t.gleich ? 'btn-primary' : ''}" data-beitreten="${t.id}" data-name="${esc(t.anzeige)}">Beitreten</button>`}
    </div>`).join('');
  return text + treffer;
}

// ----- Eine Klasse
async function klassenSeite(id) {
  laedt('Klasse wird geladen');
  let d;
  try {
    d = await api(`/lehrkraft/klassen/${id}`);
  } catch (err) {
    return fehlerSeite(err);
  }
  const { klasse, schueler } = d;
  const allein = klasse.lehrkraefte.length <= 1;
  const einsFrei = !!klasse.spiele.einmaleins?.frei;
  const e1 = klasse.einmaleins;
  const quote = (s) => (s.aufgaben ? (Math.round((s.fehler / s.aufgaben) * 1000) / 10).toLocaleString('de-DE') : '–');
  const datum = (ms) => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: '2-digit' });

  view.innerHTML = `
    <section>
      <a class="btn btn-quiet btn-sm back" href="#/klassen">${icon('zurueck')}Meine Klassen</a>
      <div class="page-head">
        <div>
          <h1>${esc(klasseTitel(klasse))}</h1>
          <p class="lead">${artText(klasse)} · Abiturjahrgang ${klasse.abi} · ${schueler.length} ${schueler.length === 1 ? 'Kind' : 'Kinder'}</p>
          <p class="muted teachers">Lehrkräfte: ${esc(namenLehrkraefte(klasse))}</p>
        </div>
        <div class="code-box"><span>Klassencode</span><b>${esc(codeAnzeige(klasse.code))}</b></div>
      </div>
      ${klasse.archiv ? hinweis('Diese Klasse hat ihr Abitur gemacht und ist archiviert. Die Kinder können sich nicht mehr anmelden. Ein Jahr nach dem Abitur wird sie automatisch gelöscht.', 'warn') : ''}

      <section class="card-form" id="spiele">
        <div class="section-head">
          <h2>Freigeschaltete Spiele</h2>
          <p class="muted">Die Kinder sehen nur, was hier eingeschaltet ist. Das gilt für alle Lehrkräfte der Klasse.</p>
        </div>
        <div class="game-list">
          ${SPIELE.map((s) => {
            const z = klasse.spiele[s.name];
            const frei = !!z?.frei;
            return `
              <div class="game-row" data-spiel="${esc(s.name)}">
                ${s.bild ? `<img src="/${esc(s.bild)}" alt="" width="96" height="48" loading="lazy">` : '<span class="game-thumb"></span>'}
                <div class="game-text">
                  <b>${esc(s.titel)}</b>
                  <span class="muted">${esc(s.fach)} · ${s.von === s.bis ? `Klasse ${s.von}` : `Klasse ${s.von} bis ${s.bis}`}${z?.von ? ` · ${frei ? 'freigeschaltet' : 'gesperrt'} von ${esc(z.von)} am ${datum(z.am)}` : ''}</span>
                </div>
                <label class="switch"><span class="sr">${esc(s.titel)} freischalten</span><input type="checkbox" role="switch" ${frei ? 'checked' : ''}></label>
              </div>`;
          }).join('')}
        </div>
      </section>

      ${einsFrei ? `
      <section class="card-form" id="einmaleins">
        <div class="section-head"><h2>Meister des 1x1</h2></div>
        <fieldset class="practice">
          <legend>Was die Klasse übt</legend>
          <div class="segmented" role="radiogroup">
            ${Object.entries({ beide: 'Beide', klein: 'Nur kleines 1x1', gross: 'Nur großes 1x1' }).map(([w, t]) => `
              <label><input type="radio" name="modus" value="${w}" ${e1.modus === w ? 'checked' : ''}><span>${t}</span></label>`).join('')}
          </div>
          <label class="check mix" ${e1.modus === 'klein' ? 'hidden' : ''}>
            <input type="checkbox" name="grossMitKlein" ${e1.grossMitKlein ? 'checked' : ''}>
            <span>Beim großen 1x1 auch Aufgaben aus dem kleinen 1x1 untermischen <small>etwa jede vierte Aufgabe</small></span>
          </label>
          <label class="switch"><input type="checkbox" name="rangliste" ${e1.rangliste ? 'checked' : ''}><span>Skyline der Klasse für die Kinder zeigen</span></label>
        </fieldset>
      </section>` : ''}

      <section class="section">
        <div class="section-head row">
          <h2>Kinder</h2>
          ${schueler.length ? `<button type="button" class="btn" id="alle-karten">${icon('drucker')}Alle Karten neu drucken</button>` : ''}
        </div>
        ${schueler.length ? `
        <table class="table">
          <thead><tr><th>Spitzname</th>${einsFrei ? '<th class="num">1x1-Etagen</th><th class="num" title="Fehler je 100 erledigte Aufgaben im 1x1, letzte 400 Tage. Sehen nur Lehrkräfte">Fehler je 100</th>' : ''}<th><span class="sr">Aktionen</span></th></tr></thead>
          <tbody>
            ${schueler.map((s) => `
              <tr data-id="${s.id}" data-name="${esc(s.name)}">
                <td>${esc(s.name)}${s.gesperrt ? ' <span class="tag">gesperrt</span>' : ''}</td>
                ${einsFrei ? `<td class="num">${zahl(s.klein + s.gross)}</td>
                <td class="num"><button type="button" class="link-num" data-act="verlauf" title="${zahl(s.fehler)} Fehler bei ${zahl(s.aufgaben)} Aufgaben, Verlauf zeigen" ${s.aufgaben ? '' : 'disabled'}>${quote(s)}</button></td>` : ''}
                <td class="row-actions">
                  <button type="button" class="btn btn-sm" data-act="pin">Neue PIN</button>
                  <button type="button" class="btn btn-sm btn-quiet" data-act="name">Umbenennen</button>
                  <button type="button" class="btn btn-sm btn-quiet danger" data-act="del">Löschen</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>` : '<p class="muted">Noch keine Kinder in dieser Klasse.</p>'}
        <form id="dazu" class="form card-form">
          <h3>Kinder hinzufügen</h3>
          <label>Spitznamen, einen pro Zeile<textarea name="namen" rows="4" spellcheck="false"></textarea></label>
          <p class="form-error" role="alert"></p>
          <button type="submit" class="btn btn-primary">Hinzufügen und Karten erstellen</button>
        </form>
      </section>

      ${einsFrei && schueler.length ? `
      <section class="card-form stats" id="auswertung">
        <div class="stats-head">
          <div>
            <h2>1x1: Fehler je 100 Aufgaben</h2>
            <p class="muted">Pro Tag, an dem geübt wurde. Sinkt die Linie, macht die Klasse weniger Fehler. Die Kinder sehen das nicht.</p>
          </div>
          <div class="stats-filter">
            <label><span class="sr">Wer</span><select id="st-wer"><option value="">Ganze Klasse</option>${schueler.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
            <label><span class="sr">Welches 1x1</span><select id="st-modus"><option value="">Beide 1x1</option><option value="klein">Kleines 1x1</option><option value="gross">Großes 1x1</option></select></label>
            <label><span class="sr">Zeitraum</span><select id="st-tage"><option value="30">30 Tage</option><option value="90">90 Tage</option></select></label>
          </div>
        </div>
        <div id="st-inhalt"><p class="muted">Auswertung wird geladen</p></div>
      </section>` : ''}

      <div class="card-form danger-zone">
        <h2>Klasse verlassen oder löschen</h2>
        ${einsFrei ? `
        <div class="danger-row">
          <div><b>Alle 1x1-Türme zurücksetzen</b><p class="muted">Alle Kinder starten wieder bei Etage 0. Namen, PINs und die Fehlerauswertung bleiben.</p></div>
          <button type="button" class="btn" id="reset">Türme zurücksetzen</button>
        </div>` : ''}
        <div class="danger-row">
          <div><b>Aus der Klasse austreten</b><p class="muted">${allein ? 'Geht erst, wenn noch eine andere Lehrkraft zur Klasse gehört.' : 'Die Klasse bleibt für die anderen Lehrkräfte bestehen. Du kannst später wieder beitreten.'}</p></div>
          <button type="button" class="btn" id="austreten" ${allein ? 'disabled' : ''}>Austreten</button>
        </div>
        <div class="danger-row">
          <div><b>Klasse löschen</b><p class="muted">${allein ? 'Löscht die Klasse mit allen Kindern und Spielständen endgültig.' : 'Geht nur, wenn du die einzige Lehrkraft der Klasse bist.'}</p></div>
          <button type="button" class="btn btn-danger" id="loeschen" ${allein ? '' : 'disabled'}>Klasse löschen</button>
        </div>
      </div>
    </section>`;

  // Spiele frei- oder umschalten
  $('#spiele').addEventListener('change', async (e) => {
    const inp = e.target;
    const zeile = inp.closest('[data-spiel]');
    if (!zeile) return;
    const spiel = zeile.dataset.spiel;
    const titel = SPIELE.find((s) => s.name === spiel)?.titel || spiel;
    try {
      await api(`/lehrkraft/klassen/${id}/spiele/${encodeURIComponent(spiel)}`, 'PUT', { frei: inp.checked });
      toast(inp.checked ? `${titel} ist für die ${klasse.anzeige} freigeschaltet` : `${titel} ist für die ${klasse.anzeige} gesperrt`);
      if (spiel === 'einmaleins') klassenSeite(id);
    } catch (err) {
      inp.checked = !inp.checked;
      toast(err.message);
    }
  });

  // Einstellungen des 1x1
  $('#einmaleins')?.addEventListener('change', async () => {
    const w = $('#einmaleins');
    const einst = {
      modus: w.querySelector('[name=modus]:checked')?.value || 'beide',
      grossMitKlein: w.querySelector('[name=grossMitKlein]').checked,
      rangliste: w.querySelector('[name=rangliste]').checked,
    };
    w.querySelector('.mix').hidden = einst.modus === 'klein';
    try {
      await api(`/lehrkraft/klassen/${id}/spiele/einmaleins`, 'PUT', { einstellungen: einst });
      toast('Gespeichert');
    } catch (err) {
      toast(err.message);
    }
  });
  if ($('#auswertung')) {
    auswertung(id);
    if (sessionStorage.getItem('lk-zur-auswertung')) {
      sessionStorage.removeItem('lk-zur-auswertung');
      requestAnimationFrame(() => $('#auswertung').scrollIntoView({ block: 'start' }));
    }
  }

  $('#alle-karten')?.addEventListener('click', async () => {
    if (!(await frage('Alle Karten neu drucken?', 'Dafür bekommen alle Kinder dieser Klasse eine <b>neue PIN</b>, denn PINs werden nur verschlüsselt gespeichert. Die alten Karten gelten danach nicht mehr. Spielstände bleiben erhalten.', 'Neue PINs erzeugen', false))) return;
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
    if (b.dataset.act === 'verlauf') {
      $('#st-wer').value = String(sid);
      $('#st-wer').dispatchEvent(new Event('change'));
      $('#auswertung').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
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
        if (!(await frage(`${nm} löschen?`, 'Alle Spielstände dieses Kindes gehen dabei verloren. Das lässt sich nicht rückgängig machen.', 'Löschen'))) return;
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

  $('#reset')?.addEventListener('click', async () => {
    if (!(await frage('Alle Türme zurücksetzen?', `Alle ${schueler.length} Türme der ${esc(klasse.anzeige)} gehen zurück auf Etage 0. Das lässt sich nicht rückgängig machen.`, 'Türme zurücksetzen'))) return;
    try {
      await api(`/lehrkraft/klassen/${id}/zuruecksetzen`, 'POST', {});
      toast('Alle Türme stehen wieder bei Etage 0');
      klassenSeite(id);
    } catch (err) {
      toast(err.message);
    }
  });
  $('#austreten').addEventListener('click', async () => {
    if (!(await frage(`Aus der ${klasse.anzeige} austreten?`, 'Du siehst die Klasse danach nicht mehr in deiner Liste. Die Kinder und ihre Spielstände bleiben, die anderen Lehrkräfte behalten die Klasse.', 'Austreten', false))) return;
    try {
      await api(`/lehrkraft/klassen/${id}/austreten`, 'POST', {});
      toast(`Du bist aus der ${klasse.anzeige} ausgetreten`);
      location.hash = '#/klassen';
    } catch (err) {
      toast(err.message);
    }
  });
  $('#loeschen').addEventListener('click', async () => {
    if (!(await frage(`${klasseTitel(klasse)} löschen?`, 'Die Klasse, alle Kinder und alle Spielstände werden endgültig gelöscht. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen'))) return;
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

// ----- Fehlerauswertung im 1x1: eine Linie, Fehler je 100 Aufgaben pro Übungstag
async function auswertung(id) {
  const ziel = $('#st-inhalt');
  let daten;
  try {
    daten = await api(`/lehrkraft/klassen/${id}/auswertung`);
  } catch (err) {
    ziel.innerHTML = hinweis(esc(err.message), 'warn');
    return;
  }
  const zeichnen = () => {
    const wer = $('#st-wer').value;
    const modus = $('#st-modus').value;
    const tage = Number($('#st-tage').value);
    const bis = new Date(`${daten.heute}T12:00:00Z`);
    const von = new Date(bis.getTime() - (tage - 1) * 86400000);
    const vonText = von.toISOString().slice(0, 10);
    const proTag = new Map();
    for (const t of daten.tage) {
      if (t.tag < vonText || (wer && String(t.id) !== wer) || (modus && t.modus !== modus)) continue;
      const e = proTag.get(t.tag) || { aufgaben: 0, fehler: 0 };
      e.aufgaben += t.aufgaben;
      e.fehler += t.fehler;
      proTag.set(t.tag, e);
    }
    const punkte = [...proTag.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tag, e]) => ({ tag, ...e, wert: (e.fehler / e.aufgaben) * 100 }));
    if (!punkte.length) {
      ziel.innerHTML = `<p class="stats-empty muted">${wer ? 'Dieses Kind hat' : 'Die Klasse hat'} in diesem Zeitraum noch nicht geübt.</p>`;
      return;
    }
    ziel.innerHTML = diagramm(punkte, von, tage, ziel.clientWidth) + zusammenfassung(punkte) + tabelle(punkte);
    hoverAnbinden(ziel, punkte);
  };
  for (const sel of ['#st-wer', '#st-modus', '#st-tage']) $(sel).addEventListener('change', zeichnen);
  let breiteAlt = ziel.clientWidth;
  const beobachter = new ResizeObserver(() => {
    if (!ziel.isConnected) return beobachter.disconnect();
    if (Math.abs(ziel.clientWidth - breiteAlt) > 40) {
      breiteAlt = ziel.clientWidth;
      zeichnen();
    }
  });
  beobachter.observe(ziel);
  zeichnen();
}

const datumKurz = (tag) => new Date(`${tag}T12:00:00Z`).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
const datumLang = (tag) => new Date(`${tag}T12:00:00Z`).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
const komma = (x) => (Math.round(x * 10) / 10).toLocaleString('de-DE');

function diagramm(punkte, von, tage, breite) {
  // Breite in echten Pixeln, damit die Beschriftung auch auf dem Handy lesbar bleibt
  const W = Math.round(Math.max(300, Math.min(960, breite || 760))), H = W < 520 ? 200 : 240, L = 40, R = 16, O = 12, U = 28;
  const max = Math.max(10, Math.ceil(Math.max(...punkte.map((p) => p.wert)) / 10) * 10);
  const x = (tag) => L + ((new Date(`${tag}T12:00:00Z`) - von) / 86400000 / Math.max(1, tage - 1)) * (W - L - R);
  const y = (w) => O + (1 - w / max) * (H - O - U);
  const schritte = max <= 20 ? 5 : max <= 50 ? 10 : 25;
  let gitter = '';
  for (let w = 0; w <= max; w += schritte) gitter += `<line x1="${L}" x2="${W - R}" y1="${y(w)}" y2="${y(w)}" class="${w ? 'grid' : 'base'}"/><text x="${L - 8}" y="${y(w) + 4}" text-anchor="end" class="axis">${w}</text>`;
  const marken = [];
  const abstand = (tage > 40 ? 14 : 7) * (W < 520 ? 2 : 1);
  for (let i = 0; i < tage; i += abstand) marken.push(new Date(von.getTime() + i * 86400000).toISOString().slice(0, 10));
  const xAchse = marken.map((t) => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" class="axis">${datumKurz(t)}</text>`).join('');
  const linie = punkte.map((p, i) => `${i ? 'L' : 'M'}${x(p.tag).toFixed(1)} ${y(p.wert).toFixed(1)}`).join(' ');
  // Tage mit weniger als 20 Aufgaben sind wackelig und bekommen einen hohlen Punkt
  const dots = punkte.map((p, i) => `<circle cx="${x(p.tag)}" cy="${y(p.wert)}" r="4" class="dot ${p.aufgaben < 20 ? 'thin' : ''}" data-i="${i}"/>`).join('');
  return `
    <div class="chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fehler je 100 Aufgaben pro Tag, ${punkte.length} ${punkte.length === 1 ? 'Übungstag' : 'Übungstage'}">
        ${gitter}${xAchse}
        <line class="cross" y1="${O}" y2="${H - U}" x1="0" x2="0" hidden/>
        <path d="${linie}" class="line"/>
        ${dots}
        <rect class="hit" x="${L}" y="0" width="${W - L - R}" height="${H}"/>
      </svg>
      <div class="tip" hidden></div>
    </div>`;
}

function zusammenfassung(punkte) {
  const summe = (ps) => ps.reduce((a, p) => ({ aufgaben: a.aufgaben + p.aufgaben, fehler: a.fehler + p.fehler }), { aufgaben: 0, fehler: 0 });
  const g = summe(punkte);
  let vergleich = '';
  if (punkte.length >= 4) {
    const haelfte = Math.floor(punkte.length / 2);
    const a = summe(punkte.slice(0, haelfte));
    const b = summe(punkte.slice(-haelfte));
    const qa = (a.fehler / a.aufgaben) * 100;
    const qb = (b.fehler / b.aufgaben) * 100;
    const diff = qb - qa;
    const richtung = Math.abs(diff) < 0.5 ? 'etwa gleich' : diff < 0 ? `${komma(-diff)} weniger` : `${komma(diff)} mehr`;
    vergleich = `<div><span>Letzte ${haelfte} Übungstage</span><b>${komma(qb)}</b><small>${richtung} als die ersten ${haelfte} (${komma(qa)})</small></div>`;
  }
  return `
    <div class="stats-sum">
      <div><span>Im Zeitraum</span><b>${komma((g.fehler / g.aufgaben) * 100)}</b><small>${zahl(g.fehler)} Fehler bei ${zahl(g.aufgaben)} Aufgaben</small></div>
      ${vergleich}
    </div>`;
}

function tabelle(punkte) {
  return `
    <details class="stats-table">
      <summary>Als Tabelle zeigen</summary>
      <table class="table">
        <thead><tr><th>Tag</th><th class="num">Aufgaben</th><th class="num">Fehler</th><th class="num">Fehler je 100</th></tr></thead>
        <tbody>${[...punkte].reverse().map((p) => `<tr><td>${datumLang(p.tag)}</td><td class="num">${zahl(p.aufgaben)}</td><td class="num">${zahl(p.fehler)}</td><td class="num">${komma(p.wert)}</td></tr>`).join('')}</tbody>
      </table>
    </details>`;
}

function hoverAnbinden(ziel, punkte) {
  const svg = ziel.querySelector('svg');
  const tip = ziel.querySelector('.tip');
  const kreuz = svg.querySelector('.cross');
  const dots = [...svg.querySelectorAll('.dot')];
  const zeigen = (ev) => {
    const box = svg.getBoundingClientRect();
    const mx = ((ev.clientX - box.left) / box.width) * svg.viewBox.baseVal.width;
    let best = 0;
    dots.forEach((d, i) => { if (Math.abs(d.cx.baseVal.value - mx) < Math.abs(dots[best].cx.baseVal.value - mx)) best = i; });
    const d = dots[best];
    const p = punkte[best];
    dots.forEach((e) => e.classList.toggle('on', e === d));
    kreuz.setAttribute('x1', d.cx.baseVal.value);
    kreuz.setAttribute('x2', d.cx.baseVal.value);
    kreuz.hidden = false;
    tip.innerHTML = `<b>${datumLang(p.tag)}</b><span><b>${komma(p.wert)}</b> Fehler je 100</span><span class="muted">${zahl(p.fehler)} von ${zahl(p.aufgaben)} Aufgaben falsch</span>`;
    tip.hidden = false;
    const px = (d.cx.baseVal.value / svg.viewBox.baseVal.width) * box.width;
    const py = (d.cy.baseVal.value / svg.viewBox.baseVal.height) * box.height;
    tip.style.left = `${Math.min(Math.max(px, 90), box.width - 90)}px`;
    tip.style.top = `${py}px`;
  };
  const weg = () => {
    tip.hidden = true;
    kreuz.hidden = true;
    dots.forEach((e) => e.classList.remove('on'));
  };
  const hit = svg.querySelector('.hit');
  hit.addEventListener('pointermove', zeigen);
  hit.addEventListener('pointerdown', zeigen);
  hit.addEventListener('pointerleave', weg);
}

// ----- Login-Karten mit QR-Code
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
  const adresse = `${STARTSEITE}?code=${klasse.code}`;
  const qr = qrSvg(adresse, { titel: `QR-Code für die ${klasse.anzeige}` });
  const kurz = STARTSEITE.replace(/^https?:\/\//, '').replace(/\/$/, '');
  view.innerHTML = `
    <section class="no-print">
      <a class="btn btn-quiet btn-sm back" href="${karten.zurueck}">${icon('zurueck')}Zur ${esc(klasseTitel(klasse))}</a>
      <div class="page-head">
        <div>
          <h1>${liste.length === 1 ? 'Login-Karte' : `${liste.length} Login-Karten`} für die ${esc(klasse.anzeige)}</h1>
          <p class="lead">Klassencode ${esc(codeAnzeige(klasse.code))}. Der QR-Code öffnet die Seite mit dem Klassencode, die Kinder tippen dann ihren Namen und die PIN.</p>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="drucken">${icon('drucker', 18)}Karten drucken</button>
      </div>
      ${hinweis('Die PINs siehst du nur jetzt. Druck die Karten aus, bevor du diese Seite verlässt. Später geht das nur mit neuen PINs.', 'warn')}
      ${hinweis(esc(karten.hinweis))}
    </section>
    <div class="cards">
      ${liste.map((k) => `
        <article class="login-card">
          <div class="card-main">
            <header><img src="/favicon.svg" width="20" height="20" alt=""><span>Lernspiele-Bot</span></header>
            <dl>
              <div><dt>Name</dt><dd>${esc(k.name)}</dd></div>
              <div><dt>Klasse</dt><dd>${esc(klasse.anzeige)}</dd></div>
              <div><dt>Klassencode</dt><dd class="mono">${esc(codeAnzeige(klasse.code))}</dd></div>
              <div><dt>PIN</dt><dd class="mono pin">${esc(k.pin)}</dd></div>
            </dl>
          </div>
          <div class="card-qr">${qr}</div>
          <footer>
            <span class="mono">${esc(kurz)}</span>
            <span>Scannen oder Code eingeben, Namen wählen, PIN tippen. Die PIN bleibt geheim.</span>
          </footer>
        </article>`).join('')}
    </div>`;
  $('#drucken').addEventListener('click', () => window.print());
}

// ----- Mein Konto: Anzeigename und Passwort
function kontoSeite(teil) {
  view.innerHTML = `
    <section class="narrow">
      <h1>Mein Konto</h1>
      <p class="lead">Benutzername <b>${esc(ich.benutzername)}</b>. E-Mail-Adressen werden nicht gespeichert. Bei vergessenem Passwort gibt die Person, die die Seite betreut, ein neues Startpasswort.</p>
      <form id="f-name" class="form card-form">
        <h2>Anzeigename</h2>
        <label>So sehen dich andere Lehrkräfte<input name="anzeigename" maxlength="60" value="${esc(ich.anzeigename)}" required></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary">Anzeigename speichern</button>
      </form>
      <form id="f-pw" class="form card-form">
        <h2>Passwort ändern</h2>
        <input type="text" name="benutzername" value="${esc(ich.benutzername)}" autocomplete="username" hidden>
        <label>Bisheriges Passwort<input name="alt" type="password" autocomplete="current-password" required></label>
        <label>Neues Passwort<input name="neu" type="password" minlength="8" autocomplete="new-password" required><small>Mindestens 8 Zeichen. Andere Geräte werden danach abgemeldet.</small></label>
        <label>Neues Passwort wiederholen<input name="neu2" type="password" minlength="8" autocomplete="new-password" required></label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn btn-primary">Passwort speichern</button>
      </form>
    </section>`;
  const fn = $('#f-name');
  const fp = $('#f-pw');
  if (teil === 'passwort') {
    fp.scrollIntoView({ block: 'start' });
    fp.alt.focus();
  } else if (teil === 'name') {
    fn.anzeigename.focus();
    fn.anzeigename.select();
  }
  fn.addEventListener('submit', async (e) => {
    e.preventDefault();
    sperren(fn);
    try {
      const r = await api('/lehrkraft/ich', 'PATCH', { anzeigename: fn.anzeigename.value });
      hub?.kontoGeaendert(r.konto);
      ich = konto();
      fn.querySelector('button').disabled = false;
      toast('Anzeigename gespeichert');
    } catch (err) {
      formFehler(fn, err);
    }
  });
  fp.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (fp.neu.value !== fp.neu2.value) {
      fp.querySelector('.form-error').textContent = 'Die beiden neuen Passwörter sind nicht gleich.';
      return;
    }
    sperren(fp);
    try {
      await api('/lehrkraft/passwort', 'POST', { alt: fp.alt.value, neu: fp.neu.value });
      fp.reset();
      fp.querySelector('button').disabled = false;
      toast('Passwort gespeichert');
    } catch (err) {
      formFehler(fp, err);
    }
  });
}

// ----- Lehrkräfte verwalten (nur mit Verwaltungsrecht)
async function lehrkraefteSeite() {
  laedt();
  let d;
  try {
    d = await api('/admin/lehrkraefte');
  } catch (err) {
    return fehlerSeite(err, false);
  }
  const datum = (ms) => (ms ? new Date(ms).toLocaleDateString('de-DE') : 'noch nie');
  view.innerHTML = `
    <section>
      <div class="page-head">
        <div>
          <h1>Lehrkräfte</h1>
          <p class="lead">Es gibt keine Selbstregistrierung. Hier legst du Zugänge an und vergibst neue Startpasswörter.</p>
        </div>
      </div>
      <div id="neu-zugang"></div>
      <table class="table">
        <thead><tr><th>Name</th><th>Benutzername</th><th class="num">Klassen</th><th>Zuletzt angemeldet</th><th><span class="sr">Aktionen</span></th></tr></thead>
        <tbody>
          ${d.lehrkraefte.map((l) => `
            <tr data-id="${l.id}" data-name="${esc(l.anzeigename)}" data-benutzer="${esc(l.benutzername)}">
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
          <label>Anzeigename<input name="anzeigename" placeholder="z. B. Frau Yilmaz" required></label>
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
          <div><dt>Adresse</dt><dd class="mono">${esc(STARTSEITE)}#lehrkraft</dd></div>
          <div><dt>Benutzername</dt><dd class="mono">${esc(benutzer)}</dd></div>
          <div><dt>Startpasswort</dt><dd class="mono">${esc(pw)}</dd></div>
        </dl>
        <button type="button" class="btn btn-sm" id="kopieren">Zugangsdaten kopieren</button>
      </div>`;
    $('#kopieren').addEventListener('click', async () => {
      const text = `Lernspiele-Bot, Login für Lehrkräfte\nAdresse: ${STARTSEITE}#lehrkraft\nBenutzername: ${benutzer}\nStartpasswort: ${pw}\nBeim ersten Anmelden wählst du ein eigenes Passwort.`;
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
        if (!(await frage(`Neues Startpasswort für ${nm}?`, 'Das bisherige Passwort gilt danach nicht mehr. Klassen und Einstellungen bleiben erhalten.', 'Startpasswort erzeugen', false))) return;
        const r = await api(`/admin/lehrkraefte/${id}/passwort`, 'POST', {});
        await lehrkraefteSeite();
        zugang(`Neues Startpasswort für ${nm}`, tr.dataset.benutzer, r.startpasswort);
      } else if (b.dataset.act === 'del') {
        if (!(await frage(`${nm} löschen?`, 'Das Konto wird gelöscht. Die Klassen bleiben bestehen, die Lehrkraft gehört nur nicht mehr dazu. Klassen ohne Lehrkraft kann jede Lehrkraft wieder übernehmen.', 'Konto löschen'))) return;
        await api(`/admin/lehrkraefte/${id}`, 'DELETE');
        toast(`${nm} wurde gelöscht`);
        lehrkraefteSeite();
      }
    } catch (err) {
      toast(err.message);
    }
  });
}

// ----- Rückmeldungen aus den Spielen: alles an einer Stelle, was Spiele an die Lehrkräfte melden
async function rueckmeldungenSeite() {
  laedt();
  let antworten, klassen;
  try {
    [antworten, klassen] = await Promise.all([
      api('/lektorat/antworten').then((r) => r.antworten || []),
      api('/lehrkraft/klassen').then((r) => (r.meine || []).filter((k) => !k.archiv)),
    ]);
  } catch (err) {
    return fehlerSeite(err, false);
  }
  // 1x1: Fehler der letzten 14 Tage je Klasse
  const TAGE = 14;
  const einmaleins = await Promise.all(klassen.map(async (k) => {
    try {
      const d = await api(`/lehrkraft/klassen/${k.id}/auswertung`);
      const von = new Date(new Date(`${d.heute}T12:00:00Z`).getTime() - (TAGE - 1) * 86400000).toISOString().slice(0, 10);
      let aufgaben = 0, fehler = 0;
      const kinder = new Set();
      for (const t of d.tage) if (t.tag >= von) { aufgaben += t.aufgaben; fehler += t.fehler; if (t.aufgaben) kinder.add(t.id); }
      return { k, aufgaben, fehler, kinder: kinder.size };
    } catch {
      return { k, aufgaben: 0, fehler: 0, kinder: 0 };
    }
  }));
  const mitDaten = einmaleins.filter((e) => e.aufgaben > 0);
  const zahl = (n) => n.toLocaleString('de-DE');
  const summe = antworten.reduce((s2, z) => s2 + z.anzahl, 0);
  const titel = (name) => SPIELE.find((x) => x.name === name)?.titel || name;
  const ohneMeldung = SPIELE.filter((x) => !['einmaleins', 'oberstufenlektorat'].includes(x.name)).map((x) => x.titel);

  view.innerHTML = `
    <section>
      <div class="page-head">
        <div>
          <h1>Rückmeldungen aus den Spielen</h1>
          <p class="lead">Was die Spiele über Fehler und unbekannte Antworten melden, gesammelt an einer Stelle.</p>
        </div>
      </div>

      <a class="feedback-row" href="#/rueckmeldungen/lektorat">
        <div>
          <span class="feedback-game">${esc(titel('oberstufenlektorat'))}</span>
          <b>Unbekannte Antworten</b>
          <span class="muted">Wörter aus „Was passt zusammen?“, die in keiner Liste stehen. Ohne Namen.</span>
        </div>
        <span class="feedback-zahl">${antworten.length ? `${zahl(antworten.length)} <small>${antworten.length === 1 ? 'Antwort' : 'Antworten'} · ${zahl(summe)}-mal</small>` : '<small>keine offen</small>'}</span>
        ${icon('pfeil')}
      </a>

      <section class="card-form">
        <div class="section-head">
          <h2>${esc(titel('einmaleins'))}: Fehler je Klasse</h2>
          <p class="muted">Letzte ${TAGE} Tage, nur deine Klassen. Die Auswertung je Kind steht in der Klasse.</p>
        </div>
        ${mitDaten.length ? `
          <table class="table">
            <thead><tr><th>Klasse</th><th class="num">Kinder aktiv</th><th class="num">Aufgaben</th><th class="num">Fehler je 100</th><th><span class="sr">Öffnen</span></th></tr></thead>
            <tbody>${mitDaten.map((e) => `<tr>
              <td><b>${esc(e.k.anzeige)}</b></td>
              <td class="num">${e.kinder}</td>
              <td class="num">${zahl(e.aufgaben)}</td>
              <td class="num">${(e.fehler / e.aufgaben * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })}</td>
              <td class="row-actions"><a class="btn btn-sm" href="#/klasse/${e.k.id}" data-auswertung>Auswertung</a></td>
            </tr>`).join('')}</tbody>
          </table>` : `<p class="muted">${klassen.length ? 'In deinen Klassen wurde in den letzten 14 Tagen nicht am 1x1 geübt.' : 'Du gehörst noch zu keiner Klasse.'}</p>`}
      </section>

      ${ohneMeldung.length ? `<p class="muted small">${esc(ohneMeldung.join(', '))} melden noch nichts. Fehler und Fortschritt aus diesen Spielen erscheinen hier, sobald die geplante Auswertung fertig ist.</p>` : ''}
    </section>`;
  view.querySelectorAll('[data-auswertung]').forEach((a) => a.addEventListener('click', () => sessionStorage.setItem('lk-zur-auswertung', '1')));
}

// ----- Oberstufenlektorat: unbekannte Antworten aus „Was passt zusammen?“
async function lektoratSeite() {
  laedt();
  let antworten;
  try {
    antworten = (await api('/lektorat/antworten')).antworten || [];
  } catch (err) {
    return fehlerSeite(err, false);
  }
  const datum = (ms) => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
  const bekannt = (a) => {
    const t = [`richtig: ${a.richtig.join(', ')}`];
    if (a.moeglich) t.push(`möglich: ${Object.keys(a.moeglich).join(', ')}`);
    if (a.fehler) t.push(`Fehler: ${Object.keys(a.fehler).join(', ')}`);
    return t.join(' · ');
  };
  const gruppen = () => {
    const map = new Map();
    for (const z of antworten) {
      if (!map.has(z.aufgabe)) map.set(z.aufgabe, []);
      map.get(z.aufgabe).push(z);
    }
    const reihe = AUFGABEN.map((a) => a.id);
    return [...map.entries()].sort((x, y) => {
      const ix = reihe.indexOf(x[0]);
      const iy = reihe.indexOf(y[0]);
      return (ix < 0 ? 999 : ix) - (iy < 0 ? 999 : iy);
    });
  };
  const zeichnen = () => {
    const g = gruppen();
    const summe = antworten.reduce((s, z) => s + z.anzahl, 0);
    view.innerHTML = `
      <section>
        <a class="btn btn-quiet btn-sm back" href="#/rueckmeldungen">${icon('zurueck')}Rückmeldungen</a>
        <div class="page-head">
          <div>
            <h1>Unbekannte Antworten</h1>
            <p class="lead">Oberstufenlektorat, Abteilung „Was passt zusammen?“. Gespeichert werden nur Aufgabe und Wort, ohne Namen.</p>
          </div>
          <div class="toolbar-inline">
            <button class="btn" type="button" id="kopieren" ${antworten.length ? '' : 'disabled'}>Liste kopieren</button>
            <button class="btn" type="button" id="neu">Aktualisieren</button>
          </div>
        </div>
        ${antworten.length ? `<p class="muted">${antworten.length} verschiedene Antworten, insgesamt ${summe}-mal eingegeben. Ordne eine Antwort in <code>oberstufenlektorat/js/aufgaben-was-passt.js</code> ein und klicke danach auf „Eingeordnet“.</p>` : hinweis('Noch keine unbekannten Antworten. Sobald jemand ein Wort eingibt, das in keiner Liste steht, erscheint es hier.')}
        ${g.map(([id, zeilen]) => {
          const a = AUFGABEN.find((x) => x.id === id);
          const teil = a && TEILE.find((t) => t.id === a.teil);
          return `
            <section class="card-form">
              <div class="section-head"><h2>${esc(a ? a.satz || a.frage : id)}</h2><p class="muted">${esc(id)}${teil ? ` · ${esc(teil.titel)}` : ''}</p></div>
              ${a ? `<p class="muted small">${esc(bekannt(a))}</p>` : ''}
              <table class="table">
                <thead><tr><th>Antwort</th><th class="num">Anzahl</th><th>Zuletzt</th><th><span class="sr">Aktion</span></th></tr></thead>
                <tbody>${zeilen.map((z) => `<tr><td>${esc(z.antwort)}</td><td class="num">${z.anzahl}</td><td class="muted">${datum(z.zuletzt)}</td>
                  <td class="row-actions"><button class="btn btn-sm" type="button" data-weg="${esc(z.aufgabe)}" data-wort="${esc(z.antwort)}">Eingeordnet</button></td></tr>`).join('')}</tbody>
              </table>
            </section>`;
        }).join('')}
      </section>`;
    $('#neu').addEventListener('click', lektoratSeite);
    $('#kopieren').addEventListener('click', async () => {
      const text = g.map(([id, zeilen]) => {
        const a = AUFGABEN.find((x) => x.id === id);
        return `${id}${a ? ` (${a.satz || a.frage})` : ''}: ${zeilen.map((z) => `${z.antwort} (${z.anzahl}×)`).join(', ')}`;
      }).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        toast('Liste kopiert');
      } catch {
        toast('Kopieren ging nicht, bitte von Hand markieren');
      }
    });
    view.querySelectorAll('[data-weg]').forEach((b) => b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await api('/lektorat/antworten/erledigt', 'POST', { aufgabe: b.dataset.weg, antwort: b.dataset.wort });
        antworten = antworten.filter((z) => !(z.aufgabe === b.dataset.weg && z.antwort === b.dataset.wort));
        zeichnen();
      } catch (err) {
        b.disabled = false;
        toast(err.message);
      }
    }));
  };
  zeichnen();
}

// Warnung, wenn Karten mit PINs noch nicht gedruckt sein könnten
window.addEventListener('beforeunload', (e) => {
  if (karten && location.hash.startsWith('#/karten')) e.preventDefault();
});

if (!location.hash) history.replaceState(null, '', '#/klassen');
route();
