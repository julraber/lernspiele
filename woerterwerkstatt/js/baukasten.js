// Satzbaukasten: Wer, wann, welches Verb, wie viele Hunde. Satz und Bild entstehen sofort.
import * as A from './art.js';
import { Stage } from './stage.js';
import { icon } from './icons.js';

export const WER = [
  { id: 'ich', label: 'ich', subj: 'Ich', p: 0, walk: ['mia'], speaker: 'mia' },
  { id: 'du', label: 'du', subj: 'Du', p: 1, walk: ['ben'], speaker: 'lea', standing: 'lea' },
  { id: 'mia', label: 'Mia', subj: 'Mia', p: 2, walk: ['mia'] },
  { id: 'wir', label: 'wir', subj: 'Wir', p: 3, walk: ['mia', 'ben', 'lea'], speaker: 'mia' },
  { id: 'ihr', label: 'ihr', subj: 'Ihr', p: 4, walk: ['ben', 'lea'], speaker: 'mia', standing: 'mia' },
  { id: 'benlea', label: 'Ben und Lea', subj: 'Ben und Lea', p: 5, walk: ['ben', 'lea'] },
];

export const WANN = [
  { id: 'praeteritum', label: 'gestern', tempus: 'Präteritum', time: 'past' },
  { id: 'perfekt', label: 'vorhin', tempus: 'Perfekt', time: 'perfect' },
  { id: 'praesens', label: 'jetzt', tempus: 'Präsens', time: 'now' },
  { id: 'futur', label: 'morgen', tempus: 'Futur I', time: 'future' },
];

export const VERBEN = {
  laufen: { praes: ['laufe', 'läufst', 'läuft', 'laufen', 'lauft', 'laufen'], praet: ['lief', 'liefst', 'lief', 'liefen', 'lieft', 'liefen'], part: 'gelaufen', pose: 'walk' },
  rennen: { praes: ['renne', 'rennst', 'rennt', 'rennen', 'rennt', 'rennen'], praet: ['rannte', 'ranntest', 'rannte', 'rannten', 'ranntet', 'rannten'], part: 'gerannt', pose: 'run' },
  wandern: { praes: ['wandere', 'wanderst', 'wandert', 'wandern', 'wandert', 'wandern'], praet: ['wanderte', 'wandertest', 'wanderte', 'wanderten', 'wandertet', 'wanderten'], part: 'gewandert', pose: 'walk', pack: true },
};
const SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'];
const WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'];
const PERSON_TEXT = ['1. Person Singular', '2. Person Singular', '3. Person Singular', '1. Person Plural', '2. Person Plural', '3. Person Plural'];

// Satz bauen. Gibt Teile zurück, damit das Verb markiert werden kann.
export function buildSentence(werId, wannId, verbId, hunde) {
  const w = WER.find((x) => x.id === werId);
  const t = WANN.find((x) => x.id === wannId);
  const v = VERBEN[verbId];
  const mit = hunde === 0 ? '' : hunde === 1 ? ' mit dem Hund' : ` mit ${['', '', 'zwei', 'drei'][hunde]} Hunden`;
  let finite;
  let tail = '';
  if (t.id === 'praesens') finite = v.praes[w.p];
  else if (t.id === 'praeteritum') finite = v.praet[w.p];
  else if (t.id === 'perfekt') {
    finite = SEIN[w.p];
    tail = v.part;
  } else {
    finite = WERDEN[w.p];
    tail = verbId;
  }
  const text = `${w.subj} [${finite}]${mit} durch den Wald${tail ? ` [${tail}]` : ''}.`;
  const info = [`Verb: ${t.tempus}, ${PERSON_TEXT[w.p]}`];
  if (hunde === 1) info.push('Hund: Dativ Singular, maskulin');
  if (hunde > 1) info.push('Hunden: Dativ Plural, maskulin');
  return { text, info, time: t.time };
}

export function drawBaukasten(werId, verbId, hunde) {
  const w = WER.find((x) => x.id === werId);
  const v = VERBEN[verbId];
  const S = 1.5;
  const list = [];
  const n = w.walk.length;
  const total = n * 80 + hunde * 88;
  const start = 330 - total / 2 + 40;
  w.walk.forEach((id, i) => {
    list.push({ k: id, x: start + i * 80, y: 320 + (i % 2) * 2, s: S, svg: A.person(id, { pose: v.pose, pack: v.pack ? 1 : 0 }) });
  });
  if (w.standing) list.push({ k: w.standing, x: 90, y: 320, s: S, svg: A.person(w.standing) });
  if (w.speaker) {
    const sp = list.find((a) => a.k === w.speaker);
    list.push({ k: 'bubble', x: sp.x + 20, y: sp.y - 160, z: 999, s: 1.15, svg: A.bubble() });
  }
  const dogs = ['bruno', 'flocke', 'pepper'];
  for (let i = 0; i < hunde; i++) {
    list.push({ k: dogs[i], x: start + n * 80 + 10 + i * 88, y: 324 + (i % 2) * 4, s: 1.35, svg: A.dog(dogs[i], { run: true }) });
  }
  return list;
}

const markHtml = (t) => t.replace(/\[(.+?)\]/g, '<mark class="hl">$1</mark>');

export function renderBaukasten(view) {
  const st = { wer: 'wir', wann: 'praeteritum', verb: 'laufen', hunde: 2 };
  const groups = [
    ['wer', 'Wer?', WER.map((w) => [w.id, w.label])],
    ['wann', 'Wann?', WANN.map((w) => [w.id, w.label])],
    ['verb', 'Was?', Object.keys(VERBEN).map((v) => [v, v])],
    ['hunde', 'Wie viele Hunde?', [0, 1, 2, 3].map((n) => [n, n === 0 ? 'keiner' : String(n)])],
  ];
  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div id="stage"></div>
        <div class="sentence-card">
          <p class="meta">Satzbaukasten</p>
          <p class="sentence" id="bk-sentence"></p>
          <ul class="bk-info" id="bk-info"></ul>
        </div>
      </div>
      <aside class="panel">
        <div class="panel-head"><h2>Satzbaukasten</h2></div>
        <p class="small">Bau dir selbst einen Satz. Das Bild zeigt sofort, was dein Satz sagt. Achte darauf, wie sich das Verb verändert.</p>
        ${groups
          .map(
            ([key, label, opts]) => `<div class="group" role="group" aria-label="${label}"><span class="group-label">${label}</span><div class="opts">${opts
              .map(([v, l]) => `<button type="button" class="opt" data-g="${key}" data-v="${v}">${l}</button>`)
              .join('')}</div></div>`,
          )
          .join('')}
        <button type="button" class="btn" id="bk-dice">${icon('dice', 18)}<span>Zufallssatz</span></button>
      </aside>
    </div>`;
  const stage = new Stage(view.querySelector('#stage'), { label: 'Bild zum Satz' });
  function update(instant) {
    for (const b of view.querySelectorAll('.opt')) b.setAttribute('aria-pressed', String(String(st[b.dataset.g]) === b.dataset.v));
    const s = buildSentence(st.wer, st.wann, st.verb, st.hunde);
    view.querySelector('#bk-sentence').innerHTML = markHtml(s.text);
    view.querySelector('#bk-info').innerHTML = s.info.map((i) => `<li>${i}</li>`).join('');
    stage.render('wald', drawBaukasten(st.wer, st.verb, st.hunde), s.time, { instant });
    stage.setLabel(s.text.replace(/[[\]]/g, ''));
  }
  view.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (b) {
      st[b.dataset.g] = b.dataset.g === 'hunde' ? Number(b.dataset.v) : b.dataset.v;
      update();
    }
    if (e.target.closest('#bk-dice')) {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      st.wer = pick(WER).id;
      st.wann = pick(WANN).id;
      st.verb = pick(Object.keys(VERBEN));
      st.hunde = pick([0, 1, 2, 3]);
      update();
    }
  });
  update(true);
}
