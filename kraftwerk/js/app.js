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
let s = L.allesFrei ? { ...fresh } : JSON.parse(localStorage.getItem(key) || 'null') || { ...fresh };
if (s.config !== config) s = { ...fresh, errors: s.errors, recent: s.recent, verbs: s.verbs };
const stations = [
  'Ventile öffnen',
  'Pumpen starten',
  'Turbine antreiben',
  'Generator koppeln',
  'Kühlung prüfen',
  'Speicher laden',
  'Netz verbinden',
  'Reaktor zünden',
];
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
  const count = s.bonus ? s.x : s.n,
    total = s.bonus ? goal : size;
  const done = count >= total;
  const pos = Math.floor((count * 8) / total);
  $('#systems').innerHTML = stations
    .map(
      (a, i) =>
        '<span title="' +
        a +
        '" class="' +
        (pos > i ? 'lit' : pos === i ? 'current' : '') +
        '">' +
        (pos > i ? '✓' : i + 1) +
        '</span>',
    )
    .join('');
  $('#phase').textContent = s.bonus ? '★ Expertenlabor' : 'Kraftwerk  /  Runde ' + (s.r || 1);
  $('#station').textContent = done
    ? s.bonus
      ? 'Meisterleistung!'
      : 'Strom fließt!'
    : s.bonus
      ? 'Leistung steigern'
      : stations[pos];
  $('#meter').textContent = count + ' von ' + total + ' Energiezellen geladen';
  $('#cells').innerHTML = Array.from(
    { length: total },
    (_, i) => '<i class="' + (i < count ? 'on' : '') + '"></i>',
  ).join('');
  $('.plant').style.setProperty('--energy', count / total);
  $('#number').textContent = done
    ? 'Auftrag erfüllt'
    : 'Schaltpult  /  ' + String(count + 1).padStart(2, '0');
  $('#book').hidden = !o.hilfe;
  const el = $('#task');
  if (done) {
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
    if ($('#extra')) $('#extra').onclick = startBonus;
    $('#restart').onclick = () => {
      Object.assign(s, { r: (s.r || 1) + 1, n: 0, x: 0, miss: 0, bonus: false, round: [], q: null });
      render();
    };
    save();
    return;
  }
  const q = (s.q ??= choose(s.bonus ? extra : normal, s, o.adapt));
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
        '</b> · Nur die Verbteile in Satzreihenfolge, mit Leerzeichen</label><div class="entry"><input id="entry" autocomplete="off" spellcheck="false" required maxlength="90" placeholder="Verbform …"><button class="go">Prüfen</button></div>' +
        (q.parts
          ? '<div class="parts">' +
            q.parts.map((a) => '<button type="button">' + a + '</button>').join('') +
            '<button type="reset">Leeren</button></div>'
          : '')) +
    '</form><div role="status" id="note"></div>';
  if (L.allesFrei) {
    el.insertAdjacentHTML(
      'beforeend',
      '<p>Vorschau <select id="jump">' +
        stations.map((a, i) => '<option value="' + i + '">' + a + '</option>').join('') +
        (goal ? '<option value="8">Expertenlabor</option>' : '') +
        '</select></p>',
    );
    $('#jump').value = s.bonus ? 8 : pos;
    $('#jump').onchange = (e) => {
      const j = +e.target.value;
      if (j === 8) return startBonus();
      Object.assign(s, { bonus: false, n: Math.ceil((j * size) / 8), q: null });
      render();
    };
  }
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
      if (!s.bonus) s.miss++;
      s.errors[q.id] = Math.min(5, (s.errors[q.id] || 0) + 2);
      q.attempts = (q.attempts || 0) + 1;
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
    if (Math.floor(((count + 1) * 8) / total) > pos) {
      const cell = $('#systems').children[pos];
      if (cell) {
        cell.className = 'lit';
        cell.textContent = '✓';
      }
      note.insertAdjacentHTML(
        'beforeend',
        '<p>⚡ ' + (s.bonus ? 'Reserve verstärkt!' : stations[pos] + ' · geschafft!') + '</p>',
      );
    }
    $('#next').onclick = render;
    $('#next').focus();
    $('#cells i:not(.on)')?.classList.add('on');
    $('#meter').textContent = count + 1 + ' von ' + total + ' Energiezellen geladen';
  }
}
function startBonus() {
  Object.assign(s, { bonus: true, x: 0, q: null, round: [] });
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
    '<table><tr><th>3. Person Sg.</th><th>Aktiv</th><th>Passiv</th></tr>' +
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
if (normal.length) render();
else $('#task').textContent = 'Bitte die Lehrkraft, mindestens eine passende Form freizuschalten.';
