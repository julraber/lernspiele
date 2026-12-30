import { welcome, festival, recordMistake } from './fest.js';
import { say } from './funki.js';
import { city, places } from './stadt.js';
import { board, puzzle } from './netz.js';
import { standard } from './config.js';
import { daten } from './daten.js';
import { pool, choose, correct, formen, zeit } from './motor.js';
const $ = (s) => document.querySelector(s);
const L = window.Lernspiele;
const o = { ...standard, ...L.konto?.einstellungen?.kraftwerk };
const key = L.schluessel('kraftwerk-v1');
const normal = pool(o),
  extra = o.extra ? pool(o, true) : [];
const size = Math.min(32, normal.length);
const goal = Math.min(12, extra.length);
const config = JSON.stringify(o);
const fresh = { n: 0, x: 0, round: [], bonus: false, miss: 0, errors: {}, recent: [], verbs: [], config };
let s = JSON.parse(localStorage.getItem(key) || 'null') || { ...fresh };
if (s.config !== config) s = { ...fresh, errors: s.errors, recent: s.recent, verbs: s.verbs };
const stations = places.map((p) => p[0]);
// Bestehende Spielstände übernehmen, schon gelöste Abschnitte bleiben erhalten.
if (!s.lights) {
  s.lights = stations.map((_, i) => i).slice(0, Math.floor((s.n * 8) / size));
  s.q = null;
}
// Auch eine vor dem Update gespeicherte Aufgabe erhält die korrigierten Texte.
if (s.q && !s.q.options) {
  const current = (s.bonus ? extra : normal).find(
    (item) => item.key === s.q.key && item.answer === s.q.answer,
  );
  if (current) {
    s.q.tip = current.tip;
    s.q.target = current.target;
  }
}
let stopParty;
function intro() {
  stopParty?.();
  window.scrollTo(0, 0);
  $('#guide').hidden = $('.plant').hidden = $('.panel').hidden = true;
  $('#city').hidden = false;
  welcome($('#city'), () => {
    s.started = true;
    save();
    showMap();
  });
}
function celebrate() {
  stopParty?.();
  window.scrollTo(0, 0);
  $('#guide').hidden = $('#city').hidden = false;
  $('.plant').hidden = $('.panel').hidden = true;
  city({ ...s, lights: stations.map((_, i) => i) }, () => {});
  say(
    'Lichterfest',
    'Der Hauptgenerator läuft! Schau, wie die ganze Stadt feiert. Danke für deine Hilfe!',
    'happy',
  );
  stopParty = festival(
    $('#city'),
    s,
    size,
    goal ? () => startBonus() : null,
    newRound,
    L.allesFrei ? () => showMap() : null,
  );
}
function newRound() {
  for (const deck of previewDecks) deck.length = 0;
  s = {
    ...fresh,
    r: (s.r || 1) + 1,
    round: [],
    lights: [],
    errors: s.errors,
    verbs: s.verbs,
    recent: s.recent,
  };
  save();
  intro();
}
const confirmReset = $('#confirm-reset');
$('#reset').onclick = () => {
  confirmReset.returnValue = 'cancel';
  confirmReset.showModal();
};
confirmReset.onclose = () => {
  if (confirmReset.returnValue === 'reset') newRound();
};
// Vorschau: Zugang und gespeicherter Fortschritt sind unabhängig voneinander.
// Jede Position behält beim Hin- und Herspringen dieselbe Aufgabe.
const previewDecks = [[], []];
function previewQuestion() {
  const deck = previewDecks[Number(s.bonus)];
  const index = s.bonus ? s.x : s.n;
  const state = { round: deck.map((q) => q.id), recent: [...s.recent], verbs: [...s.verbs], errors: {} };
  while (deck.length <= index) {
    const q = choose(s.bonus ? extra : normal, state, false);
    deck.push(q);
    state.round.push(q.id);
    state.recent.push(q.key);
    state.verbs.push(q.v);
  }
  return { ...deck[index] };
}
function previewAt(place, offset = 0) {
  const stage = place;
  Object.assign(s, {
    place,
    stage,
    n: Math.ceil((stage * size) / 8) + offset,
    bonus: false,
    board: null,
    q: null,
    round: [],
  });
  render();
}
function previewLinks(container) {
  const links = document.createElement('div');
  links.className = 'preview-links';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Direkt zu einer Aufgabe');
  select.add(new Option('Aufgabe auswählen …', ''));
  stations.forEach((name, i) => {
    const count = Math.ceil(((i + 1) * size) / 8) - Math.ceil((i * size) / 8);
    for (let k = 0; k <= count; k++)
      select.add(new Option(name + ' · ' + (k === count ? 'Schaltplan' : 'Aufgabe ' + (k + 1)), i + '-' + k));
  });
  for (let k = 0; k < goal; k++) select.add(new Option('Expertenlabor · Aufgabe ' + (k + 1), '8-' + k));
  select.onchange = () => {
    if (!select.value) return;
    const [i, k] = select.value.split('-').map(Number);
    if (i === 8) startBonus(k);
    else previewAt(i, k);
  };
  links.append(select);
  function action(label, fn) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = fn;
    links.append(button);
  }
  if (goal) action('Expertenlabor', () => startBonus());
  action('Zum Fest', celebrate);
  container.append(links);
}
function showMap(win) {
  stopParty?.();
  if (s.lights.length === 8 && (!L.allesFrei || win != null)) return celebrate();
  $('#guide').hidden = false;
  window.scrollTo(0, 0);
  $('#city').hidden = false;
  $('.plant').hidden = $('.panel').hidden = true;
  city(
    s,
    (i) => {
      if (L.allesFrei) return previewAt(i);
      s.place = i;
      save();
      render();
    },
    win,
    L.allesFrei,
  );
  if (L.allesFrei) previewLinks($('#city .dispatch'));
}
function home() {
  if (!s.started && !s.n && !s.miss && !s.lights.length && !s.bonus && !s.board) return intro();
  if (L.allesFrei || (!s.bonus && !s.board)) showMap();
  else render();
}
$('.brand').onclick = (e) => {
  e.preventDefault();
  home();
};
function save() {
  if (L.allesFrei) return;
  localStorage.setItem(key, JSON.stringify(s));
  L.fortschritt({
    geloest: s.n,
    gesamt: size,
    stand:
      'Runde ' + (s.r || 1) + ' · ' + s.miss + ' Fehler' + (s.x ? ' · ★ ' + s.x + ' im Expertenlabor' : ''),
  });
}
function render() {
  stopParty?.();
  $('#guide').hidden = false;
  window.scrollTo(0, 0);
  const count = s.bonus ? s.x : s.n,
    total = s.bonus ? goal : size;
  const done = count >= total;
  $('#city').hidden = true;
  $('.plant').hidden = $('.panel').hidden = false;
  const el = $('#task');
  const pos = s.bonus ? Math.floor((count * 8) / total) : L.allesFrei ? s.stage : s.lights.length;
  const start = s.bonus ? 0 : Math.ceil((pos * size) / 8);
  const end = s.bonus ? total : Math.ceil(((pos + 1) * size) / 8);
  const name = s.bonus ? 'Expertenlabor' : stations[s.place];
  $('#phase').textContent = s.bonus
    ? '★ Expertenlabor'
    : L.allesFrei
      ? 'Vorschau · Alles freigeschaltet'
      : 'Lichterstadt · ' + pos + ' von 8 Orten am Netz';
  $('#station').textContent = done && (s.bonus || pos === 8) ? 'Das Fest läuft!' : name;
  $('#meter').textContent =
    done && (s.bonus || pos === 8)
      ? 'Alle Anschlüsse sind aktiv.'
      : count - start + ' von ' + (end - start) + ' Energiezellen geladen';
  $('#cells').innerHTML = done
    ? ''
    : Array.from(
        { length: end - start },
        (_, i) => '<i class="' + (i < count - start ? 'on' : '') + '"></i>',
      ).join('');
  $('#systems').textContent = done ? '' : s.bonus ? 'Lade die Reserve für die Zugabe.' : places[s.place][1];
  $('.plant').style.setProperty('--energy', count / total);
  $('#number').textContent = done
    ? 'Auftrag erfüllt'
    : 'Generator · ' + Math.min(count + 1, total) + ' / ' + total;
  $('#book').hidden = !o.hilfe;
  $('#map').hidden = s.bonus && !L.allesFrei;
  $('#map').onclick = () => showMap();
  if (!s.bonus && pos < 8 && count >= end) {
    $('#map').hidden = !L.allesFrei;
    $('#number').textContent = 'Schaltplan · ' + (pos + 1);
    s.board ??= board(pos);
    say(
      name + ' · Schaltplan',
      'Drehe die Felder vom Blitz zur Lampe. Die leuchtende Linie zeigt dir, wie weit der Strom fließt.',
    );
    puzzle(el, s.board, name, save, () => {
      const completed = s.place;
      if (!s.lights.includes(completed)) s.lights.push(completed);
      s.board = null;
      s.place = null;
      save();
      showMap(completed);
    });
    return;
  }
  if (done) {
    say(
      'Lichterfest',
      s.bonus
        ? 'Auch die Zugabe läuft! Mit „Neue Runde“ starten wir wieder von vorn.'
        : extra.length
          ? 'Alle acht Orte haben Strom! Für die Zugabe kannst du jetzt ins Expertenlabor.'
          : 'Geschafft! Starte eine neue Runde, wenn du weiterüben möchtest.',
      'happy',
    );

    el.innerHTML =
      '<h2>' +
      (s.bonus ? 'Auch die Reserve läuft.' : 'Das Kraftwerk versorgt die Stadt.') +
      '</h2><p>' +
      size +
      ' Zellen · ' +
      s.miss +
      ' Fehler in der Hauptrunde. Dein Ergebnis bleibt vom Zusatzlabor unberührt.</p>' +
      (extra.length && !s.bonus ? '<button class="go" id="extra">★ Expertenlabor starten</button> ' : '') +
      '<button id="restart">Neue Runde</button>';
    if ($('#extra')) $('#extra').onclick = () => startBonus();
    $('#restart').onclick = newRound;
    save();
    return;
  }
  const q = (s.q ??= L.allesFrei ? previewQuestion() : choose(s.bonus ? extra : normal, s, o.adapt));
  const location = name + ' · Aufgabe ' + (count - start + 1) + '/' + (end - start);
  say(
    location,
    q.options
      ? 'Lies den Satz und tippe auf die passende Antwort.'
      : q.parts
        ? 'Tippe die Verbteile in der richtigen Reihenfolge an. Prüfe dann deine Lösung.'
        : q.id === 'ersatz'
          ? 'Achte auf die Mehrzahl. Gib nur die Verbteile ein.'
          : q.target
            ? 'Schau auf die Lücken im Zielsatz. Gib nur die fehlenden Verbteile ein.'
            : 'Forme „' + q.v + '“ um. Gib nur die Verbteile in der Reihenfolge des Satzes ein.',
  );

  save();
  el.innerHTML =
    '<h2>' +
    q.prompt +
    '</h2><blockquote>' +
    q.sentence +
    '</blockquote>' +
    (q.target ? '<p>' + q.target + '</p>' : '') +
    '<form id="solve">' +
    (q.options
      ? '<div class="choices">' +
        q.options.map((a) => '<button type="button">' + a + '</button>').join('') +
        '</div>'
      : '<label for="entry"><b>' +
        q.v +
        '</b> · Gib nur die Verbteile ein. Schreibe sie in der Reihenfolge des Satzes und trenne sie durch Leerzeichen.</label><div class="entry"><input id="entry" autocomplete="off" spellcheck="false" required maxlength="90" placeholder="Verbform …"><button class="go">Prüfen</button></div>' +
        (q.parts
          ? '<div class="parts">' +
            q.parts.map((a) => '<button type="button">' + a + '</button>').join('') +
            '<button type="reset">Leeren</button></div>'
          : '')) +
    '</form><div role="status" id="note"></div>';
  if (L.allesFrei) previewLinks(el);
  for (const b of el.querySelectorAll('.parts button[type=button]'))
    b.onclick = () => {
      $('#entry').value = ($('#entry').value + ' ' + b.textContent).trim();
    };
  for (const b of el.querySelectorAll('.choices button')) b.onclick = () => check(b.textContent);
  $('#solve').onsubmit = (e) => {
    e.preventDefault();
    check($('#entry').value);
  };
  function check(value) {
    if (!value.trim()) return;
    const ok = correct(q, value);
    const note = $('#note');
    if (!ok) {
      if (!L.allesFrei) L.falsch(q.id, q.title, q.options ? value : undefined);
      if (!s.bonus) recordMistake(s, q);
      s.errors[q.id] = Math.min(5, (s.errors[q.id] || 0) + 2);
      q.attempts = (q.attempts || 0) + 1;
      say(
        location,
        q.attempts >= 2 ? 'Lies die Lösung unter der Aufgabe und probiere es noch einmal.' : q.tip,
        'hint',
      );
      note.className = 'bad';
      note.textContent =
        'Versuch es noch einmal. ' + q.tip + (q.attempts >= 2 ? ' Lösung zum Üben → ' + q.answer : '');
      save();
      return;
    }
    if (!L.allesFrei) L.geloest(q.id, q.title);
    if (!q.attempts) s.errors[q.id] = Math.max(0, (s.errors[q.id] || 0) - 1);
    s.round.push(q.id);
    s.verbs = [...s.verbs, q.v].slice(-28);
    s.recent = [...s.recent, q.key].slice(-240);
    if (s.bonus) s.x++;
    else s.n++;
    s.q = null;
    save();
    $('#solve').remove();
    const left = end - count - 1;
    say(
      name + ' · ' + (count - start + 1) + '/' + (end - start) + ' Zellen',
      left
        ? 'Das passt! ' +
            (left === 1 ? 'Noch eine Zelle fehlt.' : 'Noch ' + left + ' Zellen fehlen.') +
            ' Tippe auf „Weiter“.'
        : s.bonus
          ? 'Die Reserve ist voll. Auf zum Fest!'
          : 'Der Generator ist voll! Tippe auf „Leitungen verbinden“.',
      'happy',
    );
    note.className = 'good';
    note.textContent =
      '✓ Zelle geladen! ' +
      (q.options && q.full
        ? q.title + ' · ' + q.full
        : q.full
          ? correct({ answer: q.alt }, value)
            ? q.altFull
            : q.full
          : q.answer + ' · ' + q.tip);
    note.insertAdjacentHTML('afterend', '<button class="go" id="next">Weiter →</button>');
    if (count + 1 === end) $('#next').textContent = s.bonus ? 'Zum Fest →' : 'Leitungen verbinden →';
    $('#next').onclick = render;
    $('#next').focus();
    $('#cells i:not(.on)')?.classList.add('on');
    $('#meter').textContent = count + 1 - start + ' von ' + (end - start) + ' Energiezellen geladen';
  }
}
function startBonus(offset = 0) {
  Object.assign(s, { bonus: true, x: offset, q: null, round: [] });
  render();
}
$('#book').onclick = () => {
  if (daten.some((x) => x.v === s.q?.v)) $('#verb').value = s.q.v;
  table();
  $('dialog').showModal();
};
$('#verb').innerHTML = [...new Set(daten.map((x) => x.v))]
  .sort((a, b) => a.localeCompare(b, 'de'))
  .map((v) => '<option>' + v + '</option>')
  .join('');
function table() {
  const x = daten.find((x) => x.v === $('#verb').value);
  const cell = (a) => a.map((w) => '<b>' + w + '</b>').join(' ');
  $('#forms').innerHTML =
    '<table><tr><th>dritte Person Singular</th><th>Aktiv</th><th>Passiv</th></tr>' +
    Object.entries(zeit)
      .filter(([t]) => t !== 'f' || s.bonus)
      .map(
        ([t, label]) =>
          '<tr><td>' +
          label +
          '</td><td>' +
          cell(formen(x, false)[t]) +
          '</td><td>' +
          (x.obj ? cell(formen(x, true)[t]) : '–') +
          '</td></tr>',
      )
      .join('') +
    '</table>';
}
$('#verb').onchange = table;
if (normal.length) {
  save();
  home();
} else {
  $('#reset').hidden = true;
  say('Kraftwerk', 'Bitte die Lehrkraft, mindestens eine passende Form freizuschalten.');
}
