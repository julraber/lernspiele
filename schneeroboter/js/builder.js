// Kartenbauer: eigene Strecke malen, selbst lösen, als Code teilen.
import { parseMap, shortestArrowPath } from './engine.js';
import { Board, ART, robotArt } from './board.js';
import { icon } from './icons.js';
import { state, save } from './store.js';
import { encodeMap, decodeMap, EW, EH } from './share.js';

const MAX_PACKAGES = 8;
const sw = (art) => `<svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">${art}</svg>`;
const TOOLS = [
  { id: '.', label: 'Schnee', swatch: '<span class="swatch snow"></span>' },
  { id: '#', label: 'Tanne', swatch: sw(ART.tree) },
  { id: '~', label: 'Glatteis', swatch: '<span class="swatch ice"></span>' },
  { id: 'P', label: 'Paket', swatch: sw(ART.package) },
  { id: 'R', label: 'Roboter', swatch: sw(robotArt()) },
  { id: 'S', label: 'Station', swatch: sw(ART.station) },
];

function emptyDraft() {
  const rows = Array.from({ length: EH }, () => '.'.repeat(EW).split(''));
  rows[3][0] = 'R';
  rows[3][EW - 1] = 'S';
  return rows.map((r) => r.join(''));
}

export function renderBuilder(view) {
  if (!state.draft) {
    state.draft = emptyDraft();
    save();
  }
  let grid = state.draft.map((r) => r.split(''));
  let tool = '#';

  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div class="level-head">
          <a class="back" href="#/">${icon('chevronLeft', 16)}<span>Alle Level</span></a>
          <p class="kicker">Für alle, die schnell sind</p>
          <h1>Kartenbauer</h1>
          <p class="mission">Wähle rechts ein Werkzeug und male auf das Feld. Dann löst du deine Karte selbst. Erst danach bekommst du einen Code, mit dem andere sie spielen können.</p>
        </div>
        <div class="board-card card">
          <div class="board-host paintable" id="board"></div>
          <div class="board-foot"><span class="stat" id="check"></span></div>
        </div>
      </div>
      <aside class="panel card" aria-label="Werkzeuge">
        <div class="panel-head"><h2>Werkzeug</h2><span class="count" id="pkcount"></span></div>
        <div class="tools" role="radiogroup" aria-label="Werkzeug">
          ${TOOLS.map((t) => `<button type="button" class="tool" role="radio" data-tool="${t.id}" aria-checked="${t.id === tool}">${t.swatch}<span>${t.label}</span></button>`).join('')}
        </div>
        <div class="run-row">
          <a class="btn primary" id="try" href="#/testen">${icon('play', 18)}<span>Selbst lösen</span></a>
          <button type="button" class="btn" id="wipe">${icon('eraser', 18)}<span>Leeren</span></button>
        </div>
        <div class="share" id="share"></div>
        <div class="load">
          <h3>Karte von jemand anderem spielen</h3>
          <form id="load-form" class="inline-form">
            <input id="code-in" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="Code eingeben" aria-label="Karten-Code">
            <button type="submit" class="btn">Spielen</button>
          </form>
          <p class="field-msg" id="load-msg"></p>
        </div>
      </aside>
    </div>`;

  const board = new Board(document.getElementById('board'), parseMap(state.draft), { label: 'Deine Karte' });

  function rows() {
    return grid.map((r) => r.join(''));
  }

  function refresh(changed) {
    const r = rows();
    if (changed) {
      state.draft = r;
      state.draftSolved = false;
      save();
    }
    const map = parseMap(r);
    board.setMap(map);
    const pk = map.packages.length;
    document.getElementById('pkcount').textContent = `${pk} von höchstens ${MAX_PACKAGES} Paketen`;
    const check = document.getElementById('check');
    const tryBtn = document.getElementById('try');
    let problem = '';
    if (!map.start) problem = 'Es fehlt noch der Roboter.';
    else if (!map.station) problem = 'Es fehlt noch die Winterstation.';
    else if (pk > MAX_PACKAGES) problem = `Höchstens ${MAX_PACKAGES} Pakete, bitte.`;
    let best = null;
    if (!problem) {
      best = shortestArrowPath(map);
      if (!best) problem = 'So ist die Karte nicht lösbar. Der Roboter kommt nicht überall hin.';
    }
    check.className = 'stat ' + (problem ? 'bad' : 'good');
    check.innerHTML = problem ? `${icon('alert', 16)}${problem}` : `${icon('check', 16)}Lösbar. Kürzester Weg nur mit Pfeilen: ${best.length} Schritte`;
    tryBtn.classList.toggle('disabled', !!problem);
    tryBtn.setAttribute('aria-disabled', !!problem);

    const share = document.getElementById('share');
    if (state.draftSolved && !problem) {
      const code = encodeMap(r);
      share.innerHTML = `<h3>Code für deine Karte</h3>
        <div class="code-box"><code>${code}</code><button type="button" class="icon-btn" id="copy" aria-label="Code kopieren" title="Kopieren">${icon('copy', 18)}</button></div>
        <p class="field-msg">Schreib ihn an die Tafel oder sag ihn leise weiter.</p>`;
      document.getElementById('copy').onclick = async () => {
        try {
          await navigator.clipboard.writeText(code);
          document.getElementById('copy').innerHTML = icon('check', 18);
        } catch {
          /* Kopieren nicht erlaubt: Code steht ja da */
        }
      };
    } else {
      share.innerHTML = `<h3>Code für deine Karte</h3><p class="field-msg">Löse deine Karte zuerst selbst. Dann erscheint hier ihr Code.</p>`;
    }
  }

  function paint(cell) {
    if (!cell) return;
    const cur = grid[cell.y][cell.x];
    if (cur === tool) return;
    if (tool === 'R' || tool === 'S') {
      for (const row of grid) for (let x = 0; x < EW; x++) if (row[x] === tool) row[x] = '.';
    }
    if (tool === 'P' && cur !== 'P' && grid.flat().filter((c) => c === 'P').length >= MAX_PACKAGES) return;
    grid[cell.y][cell.x] = tool;
    refresh(true);
  }

  const svgHost = document.getElementById('board');
  let painting = false;
  let last = null;
  svgHost.addEventListener('pointerdown', (e) => {
    painting = true;
    svgHost.setPointerCapture(e.pointerId);
    last = board.cellFromEvent(e);
    paint(last);
  });
  svgHost.addEventListener('pointermove', (e) => {
    if (!painting || tool === 'R' || tool === 'S') return;
    const c = board.cellFromEvent(e);
    if (!c || !last) return (last = c);
    // auch bei schnellen Bewegungen keine Felder auslassen
    const n = Math.max(Math.abs(c.x - last.x), Math.abs(c.y - last.y));
    for (let i = 1; i <= n; i++) paint({ x: Math.round(last.x + ((c.x - last.x) * i) / n), y: Math.round(last.y + ((c.y - last.y) * i) / n) });
    last = c;
  });
  const end = () => (painting = false);
  svgHost.addEventListener('pointerup', end);
  svgHost.addEventListener('pointercancel', end);

  view.querySelector('.tools').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tool]');
    if (!b) return;
    tool = b.dataset.tool;
    view.querySelectorAll('[data-tool]').forEach((x) => x.setAttribute('aria-checked', x === b));
  });
  document.getElementById('wipe').onclick = () => {
    grid = emptyDraft().map((r) => r.split(''));
    refresh(true);
  };
  document.getElementById('try').addEventListener('click', (e) => {
    if (e.currentTarget.classList.contains('disabled')) e.preventDefault();
  });
  document.getElementById('load-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = document.getElementById('code-in').value;
    if (!decodeMap(raw)) {
      document.getElementById('load-msg').textContent = 'Dieser Code passt nicht. Prüfe jedes Zeichen, die Bindestriche sind egal.';
      document.getElementById('load-msg').className = 'field-msg bad';
      return;
    }
    location.hash = '#/karte/' + encodeURIComponent(raw.toUpperCase().replace(/[^0-9A-Z]/g, ''));
  });

  refresh(false);
}
