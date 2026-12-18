// Gemeinsame Bausteine: Kopfleiste, Spielfläche, Spickzettel (Fahrplanheft), Stempel
import { icon, stempel } from './icons.js';
import { GLIEDER, KELLEN, MODES, TASKS } from './saetze.js';
import { miniTrain, wagon, ADV_ICONS } from './art.js';
import { state, save, stampCount, MAX_STAMPS, isDone, hasStamp } from './store.js';
import { esc, sfx, setSound, speakerBtn } from './util.js';

export const view = document.getElementById('view');

export function renderNav() {
  document.getElementById('totals').innerHTML = `
    <button type="button" class="icon-btn sound-btn" id="sound" aria-label="${state.sound ? 'Geräusche ausschalten' : 'Geräusche einschalten'}" title="Geräusche">${icon(state.sound ? 'volume' : 'volumeOff', 18)}</button>
    <span class="total" title="Fahrkarten-Stempel">${stempel(true, 18)}<b>${stampCount()}</b><span class="of"> von ${MAX_STAMPS}</span></span>`;
  document.getElementById('sound').onclick = () => {
    state.sound = !state.sound;
    setSound(state.sound);
    save();
    renderNav();
  };
}
setSound(state.sound);

// Spielfläche: Gleis oben, darunter Satz und Kuppel links, Aufgaben rechts
export function playShell({ mode, title, nr, of, back = '#/' }) {
  const m = MODES.find((x) => x.id === mode);
  view.innerHTML = `
    <div class="play">
      <div class="play-head">
        <a class="link-btn" href="${back}">${icon('chevronLeft', 16)}<span>Stellwerk</span></a>
        <p class="meta"><span class="gleis-no">Gleis ${m.gleis}</span>${esc(m.name)}${title ? ' · ' + esc(title) : ''}${nr ? ` · Zug ${nr} von ${of}` : ''}</p>
        <span class="mode-stamps">${TASKS[mode].map((id) => stempel(hasStamp(id), 14)).join('')}</span>
      </div>
      <div id="yard"></div>
      <div class="play-grid">
        <div class="play-left">
          <div class="sentence-card" id="sentence-card"><div class="sentence-row"><p class="sentence" id="sentence"></p>${speakerBtn('speak')}</div><div id="under-sentence"></div></div>
          <div id="kuppel"></div>
        </div>
        <aside class="panel" id="panel" aria-live="polite"></aside>
      </div>
    </div>`;
  return {
    yardHost: view.querySelector('#yard'),
    sentence: view.querySelector('#sentence'),
    under: view.querySelector('#under-sentence'),
    kuppelHost: view.querySelector('#kuppel'),
    panel: view.querySelector('#panel'),
    speakBtn: view.querySelector('#speak'),
  };
}

// Abschluss einer Aufgabe: Stempel und weiter
export function doneHtml({ stamp, next, nextLabel, text }) {
  return `
    <div class="done-box">
      <div class="ticket${stamp ? ' stamped' : ''}">
        <span class="ticket-label">Fahrkarte</span>
        <span class="ticket-stamp">${stamp ? icon('check', 22) : ''}</span>
        <span class="ticket-text">${stamp ? 'Gestempelt' : 'Ohne Stempel'}</span>
      </div>
      <p class="small">${text}</p>
    </div>
    <a class="btn primary big wide" href="${next}" id="next">${esc(nextLabel)}${icon('right', 18)}</a>
    <a class="link-btn center" href="#/">${icon('chevronLeft', 16)}<span>Zum Stellwerk</span></a>`;
}

// ---------------------------------------------------------------- Spickzettel als Fahrplanheft

const TABS = [
  ['lok', 'Lok-Regel'],
  ['frage', 'Frageprobe'],
  ['fall', 'Maskulinprobe'],
  ['adv', 'Adverbiale'],
  ['fallen', 'Stolperfallen'],
];

function tabBody(t) {
  if (t === 'lok')
    return `
      <p><b>Die Lok ist das Prädikat.</b> Das Prädikat ist kein Satzglied, sondern der Kern des Satzes.</p>
      <p><b>Die Waggons sind die Satzglieder.</b> Was beim Umstellen zusammenbleibt, gehört zusammen.</p>
      <p class="rule"><b>Lok-Regel:</b> Ziehen kann die Lok viele Waggons, schieben höchstens einen. Vor dem Prädikat steht also höchstens ein Satzglied.</p>
      <dl class="lok-list">
        <dt>${miniTrain('platz2')}</dt><dd><b>Lok an Platz 2</b>Aussagesatz, W-Frage</dd>
        <dt>${miniTrain('vorne')}</dt><dd><b>Lok vorne</b>Ja-/Nein-Frage, Aufforderung, Ausruf</dd>
        <dt>${miniTrain('ende')}</dt><dd><b>Lok gedreht am Ende</b>Nebensatz. Vorne hängt der Kupplungshaken: weil, dass, wenn, als, ob</dd>
      </dl>
      <p class="small">Zweiteiliges Prädikat: Im Hauptsatz schiebt eine Schublok ganz am Ende (hat … gebracht). Im Nebensatz fahren beide Teile als Doppellok am Ende (gebracht hat).</p>`;
  if (t === 'frage')
    return `<table class="spick-table"><thead><tr><th>Frage</th><th>Satzglied</th></tr></thead><tbody>
      ${[
        ['Wer oder was?', 'sub', 'Nominativ'],
        ['Wessen?', 'gen', 'Genitiv'],
        ['Wem?', 'dat', 'Dativ'],
        ['Wen oder was?', 'akk', 'Akkusativ'],
        ['Wann? Wie lange? Seit wann?', 'temp'],
        ['Wo? Wohin? Woher?', 'lok'],
        ['Wie? Auf welche Weise?', 'mod'],
        ['Warum? Weshalb?', 'kaus'],
        ['Wer/was/wie ist (wird, bleibt) jemand oder etwas?', 'praed'],
      ]
        .map(([q, g, f]) => `<tr><td>${q}</td><td><span class="chip-g" style="--c:${GLIEDER[g].farbe}"></span>${GLIEDER[g].name}${f ? ` <span class="muted">(${f})</span>` : ''}</td></tr>`)
        .join('')}</tbody></table>`;
  if (t === 'fall')
    return `
      <p>Hat die Frageprobe ein Subjekt oder Objekt ergeben? Dann ersetze das Nomen mit Artikel durch „Waggon“ und lies den Artikel ab:</p>
      <table class="spick-table"><tbody>
        <tr><td><b>der</b> Waggon</td><td>Nominativ</td><td>Subjekt</td></tr>
        <tr><td><b>des</b> Waggons</td><td>Genitiv</td><td>Genitivobjekt</td></tr>
        <tr><td><b>dem</b> Waggon</td><td>Dativ</td><td>Dativobjekt</td></tr>
        <tr><td><b>den</b> Waggon</td><td>Akkusativ</td><td>Akkusativobjekt</td></tr>
      </tbody></table>
      <p class="small">Beispiel: Die Lokführerin zeigt <mark class="hl">der Praktikantin</mark> den Weg. Wird zu: Die Lokführerin zeigt <mark class="hl"><b>dem</b> Waggon</mark> den Weg. Also Dativ.</p>
      <p class="small">Warum „Waggon“? Das Wort ist maskulin. Nur bei maskulinen Nomen sehen alle vier Artikel verschieden aus.</p>`;
  if (t === 'adv')
    return `<dl class="adv-list">${[
      ['temp', 'am Abend, morgen, seit Montag'],
      ['lok', 'im Tunnel, auf Gleis 3, nach Erfurt'],
      ['mod', 'langsam, mit großer Vorsicht'],
      ['kaus', 'wegen des Sturms, aus Neugier'],
    ]
      .map(([g, ex]) => `<dt><span class="adv-ic">${icon(GLIEDER[g].icon, 18)}</span>${GLIEDER[g].kurz}<span class="muted"> · ${KELLEN.find((k) => k.id === GLIEDER[g].kelle).label}</span></dt><dd>${ex}</dd>`)
      .join('')}</dl>
      <p class="small">Wortgruppen mit Präposition wie „im Tunnel“ oder „wegen des Sturms“: Hier entscheidet die Frageprobe. Die Maskulinprobe brauchst du dafür nicht.</p>`;
  return `
    <dl class="merk">
      <dt>Zwei Nominative?</dt><dd>Dann ist einer davon das Prädikativ. Schau auf das Prädikat: Ist es sein, werden oder bleiben? <span class="ex">Das alte Stellwerk wird bald <mark class="hl">ein Museum</mark>.</span></dd>
      <dt>„Wie?“ mit sein, werden, bleiben</dt><dd>Dann ist es das Prädikativ. <span class="ex">Der Tee ist <mark class="hl">heiß</mark>.</span></dd>
      <dt>„Wie?“ mit einem anderen Verb</dt><dd>Dann ist es eine modale Bestimmung. <span class="ex">Die Lok fährt <mark class="hl">schnell</mark>.</span></dd>
      <dt>Kupplungshaken</dt><dd>Die Konjunktion (weil, dass, wenn, als, ob) ist kein Waggon und kein Satzglied. Sie hängt den Nebensatz an den Hauptsatz.</dd>
    </dl>`;
}

export function openSpick(tab = 'lok') {
  const dlg = document.getElementById('dialog');
  dlg.className = 'dialog heft';
  const show = (t) => {
    dlg.innerHTML = `
      <div class="dlg-head"><h2>${icon('book', 20)}Fahrplanheft</h2><button type="button" class="icon-btn" data-close aria-label="Schließen">${icon('x', 20)}</button></div>
      <div class="reiter" role="tablist">${TABS.map(([id, l]) => `<button type="button" role="tab" class="reiter-tab" data-tab="${id}" aria-selected="${t === id}">${l}</button>`).join('')}</div>
      <div class="heft-body">${tabBody(t)}</div>`;
  };
  show(tab);
  dlg.onclick = (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) {
      show(b.dataset.tab);
      dlg.querySelector(`[data-tab="${b.dataset.tab}"]`)?.focus();
    }
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  };
  if (!dlg.open) dlg.showModal();
}

document.addEventListener('click', (e) => {
  const s = e.target.closest('[data-spick]');
  if (s) openSpick(s.dataset.spick || 'lok');
});

// Kleine Hilfen für die Panels
export function msg(el, kind, text) {
  el.className = 'msg ' + kind;
  el.innerHTML = text ? `${icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info', 18)}<span>${text}</span>` : '';
}

export function stampFx() {
  sfx.stamp();
  renderNav();
}

export { wagon, ADV_ICONS, isDone };
