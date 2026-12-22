import { LEVELS, CHAPTERS, UNLOCK_EDITOR, UNLOCK_BONUS } from './levels.js';
import { parseMap, parseProgram, programToString, simulate, shortestArrowPath, countBlocks, starsFor } from './engine.js';
import { Board, ART } from './board.js';
import { ProgramEditor } from './program.js';
import { icon, starIcon } from './icons.js';
import { state, save, isDone, isUnlocked, editorUnlocked, bonusUnlocked, totalStars, nextLevel } from './store.js';
import { decodeMap } from './share.js';
import { renderBuilder } from './builder.js';
import { renderDuel } from './duel.js';

const view = document.getElementById('view');

// In der Lernspiele-Übersicht eingebettet: deren Leiste hat schon den Weg zurück
try {
  if (window.top !== window.self) document.documentElement.classList.add('embedded');
} catch {
  document.documentElement.classList.add('embedded');
}
let cleanup = () => {};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Pars einmal ausrechnen: Musterlösung oder kürzester Pfeilweg
for (const l of LEVELS) {
  const map = parseMap(l.map);
  const arrows = shortestArrowPath(map).length;
  const ref = l.ref ? countBlocks(parseProgram(l.ref)) : Infinity;
  l.par = Math.min(ref, l.maxBlocks && arrows > l.maxBlocks ? Infinity : arrows);
}

// ---------- Kopfzeile ----------
function renderNav(route) {
  const nav = document.getElementById('nav');
  const item = (href, ic, label, active, locked, hint) =>
    locked
      ? `<span class="nav-link locked" title="${hint}">${icon('lock', 16)}<span>${label}</span></span>`
      : `<a class="nav-link ${active ? 'active' : ''}" href="${href}">${icon(ic, 16)}<span>${label}</span></a>`;
  nav.innerHTML =
    item('#/', 'grid', 'Level', route === 'home' || route === 'level', false) +
    item('#/bauen', 'pencil', 'Kartenbauer', route === 'bauen', !editorUnlocked(), `Frei nach Level ${UNLOCK_EDITOR}`) +
    item('#/duell', 'gift', 'Geschenke-Duell', route === 'duell', !bonusUnlocked(), `Frei nach Level ${UNLOCK_BONUS}`);
  document.getElementById('star-total').innerHTML = `${starIcon(true, 16)}<span><b>${totalStars()}</b> von ${LEVELS.length * 3}</span>`;
}

// ---------- Startseite ----------
function renderHome() {
  const n = nextLevel();
  const started = Object.keys(state.stars).length + Object.keys(state.skipped).length > 0;
  view.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <h1>Programmiere den Schneeroboter</h1>
        <p class="lead">Der Roboter bringt Pakete durch Schnee, Wald und Glatteis zur Winterstation. Du schreibst sein Programm aus Pfeilen und Wiederholungen. ${LEVELS.length} Level, von leicht bis knifflig.</p>
        <div class="actions">
          <a class="btn primary big" href="#/level/${n + 1}">${icon('play', 18)}<span>${started ? `Weiter mit Level ${n + 1}` : 'Mit Level 1 starten'}</span></a>
        </div>
        <p class="meta">Dein Fortschritt bleibt in diesem Browser gespeichert</p>
      </div>
      <div class="hero-board card"><div class="board-host" id="hero-board"></div></div>
    </section>
    <section class="chapters">
      ${CHAPTERS.map((c) => chapterHTML(c, n)).join('')}
    </section>
    <section class="extras">
      <h2>Für alle, die schnell sind</h2>
      <div class="extra-grid">
        ${extraCard('#/bauen', 'pencil', 'Kartenbauer', 'Bau deine eigene Strecke, löse sie selbst und gib sie per Code an andere weiter.', editorUnlocked(), UNLOCK_EDITOR)}
        ${extraCard('#/duell', 'gift', 'Geschenke-Duell', 'Zwei Roboter, ein Spielfeld. Programmiert gleichzeitig eure Züge, gegen den Computer oder zu zweit übers Internet.', bonusUnlocked(), UNLOCK_BONUS)}
      </div>
    </section>`;
  const demo = parseMap(['.....#...', '.R...#.P.', '..#......', '..#..~~~S', 'P...#....']);
  const b = new Board(document.getElementById('hero-board'), demo, { label: 'Beispielstrecke' });
  b.placeRobot('me', { x: 4, y: 2 }, 'D');
  b.addTrail('me', { x: 1, y: 1 }, [{ x: 1, y: 2 }, { x: 1, y: 3 }, { x: 1, y: 4 }, { x: 0, y: 4 }, { x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 3, y: 3 }, { x: 3, y: 2 }, { x: 4, y: 2 }]);
  b.collect(0, 4);
}

function chapterHTML(c, next) {
  const levels = LEVELS.filter((l) => l.chapter === c.id);
  return `<div class="chapter">
    <div class="chapter-head"><h2><span class="chapter-num">${c.id}</span>${c.title}</h2><p>${c.text}</p></div>
    <div class="level-grid">${levels.map((l) => tileHTML(l, next)).join('')}</div>
  </div>`;
}

function tileHTML(l, next) {
  const i = l.index;
  if (!isUnlocked(i)) return `<span class="tile locked" aria-label="Level ${l.number} noch gesperrt"><span class="tile-num">${l.number}</span>${icon('lock', 16)}</span>`;
  const s = state.stars[i] || 0;
  const stars = state.skipped[i] && !s ? '<span class="tile-skip">übersprungen</span>' : `<span class="tile-stars">${[1, 2, 3].map((k) => starIcon(k <= s, 14)).join('')}</span>`;
  return `<a class="tile ${i === next ? 'next' : ''}" href="#/level/${l.number}"><span class="tile-num">${l.number}</span><span class="tile-name">${l.title}</span>${stars}</a>`;
}

function extraCard(href, ic, title, text, open, after) {
  return open
    ? `<a class="extra card" href="${href}"><span class="extra-ic">${icon(ic, 20)}</span><span class="extra-body"><b>${title}</b><span>${text}</span></span>${icon('chevronRight', 18, 'muted')}</a>`
    : `<div class="extra card locked"><span class="extra-ic">${icon('lock', 20)}</span><span class="extra-body"><b>${title}</b><span>${text}</span><span class="extra-lock">Frei nach Level ${after}</span></span></div>`;
}

// ---------- Spielen ----------
const SPEED = { langsam: 650, normal: 380, schnell: 150 };
let speed = 'normal';
const failures = {};

function legendHTML(map) {
  const has = (t) => map.tiles.some((r) => r.includes(t));
  const sw = (art) => `<svg viewBox="0 0 64 64" width="22" height="22" aria-hidden="true">${art}</svg>`;
  const items = [];
  if (has('#')) items.push(`${sw(ART.tree)}Tanne`);
  if (has('~')) items.push(`<span class="ice-swatch"></span>Glatteis`);
  if (map.packages.length) items.push(`${sw(ART.package)}Paket`);
  items.push(`${sw(ART.station)}Winterstation`);
  return items.map((i) => `<span class="legend-item">${i}</span>`).join('');
}

function renderPlay(level) {
  const custom = !!level.custom;
  const map = parseMap(level.map);
  const chapter = CHAPTERS.find((c) => c.id === level.chapter);
  const total = map.packages.length;

  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div class="level-head">
          <a class="back" href="${custom ? '#/bauen' : '#/'}">${icon('chevronLeft', 16)}<span>${custom ? 'Zurück zum Kartenbauer' : 'Alle Level'}</span></a>
          <p class="kicker">${custom ? 'Eigene Karte' : `Level ${level.number} von ${LEVELS.length} · ${chapter.title}`}</p>
          <h1>${esc(level.title)}</h1>
          <p class="mission">${esc(level.text)}</p>
        </div>
        <div class="board-card card">
          <div class="board-host" id="board"></div>
          <div class="board-foot">
            <span class="stat">${icon('gift', 16)}Pakete <b id="pk">0 von ${total}</b></span>
            <span class="stat">Schritte <b id="steps">0</b></span>
            <span class="legend">${legendHTML(map)}</span>
          </div>
        </div>
      </div>
      <aside class="panel card" aria-label="Programm">
        <div class="panel-head">
          <h2>Dein Programm</h2>
          <span class="count" id="count"></span>
        </div>
        <div class="palette" role="toolbar" aria-label="Befehle">
          <div class="arrows">
            ${['U', 'L', 'D', 'R'].map((d) => `<button type="button" class="cmd arrow-${d}" data-cmd="${d}" aria-label="Pfeil ${({ U: 'nach oben', D: 'nach unten', L: 'nach links', R: 'nach rechts' })[d]}">${icon(d, 22)}</button>`).join('')}
          </div>
          ${level.loops ? `<button type="button" class="cmd loop-cmd" data-cmd="loop">${icon('repeat', 18)}<span>Wiederhole</span></button>` : ''}
          <div class="edit-tools">
            <button type="button" class="icon-btn" data-cmd="back" title="Block vor der Marke löschen (Rücktaste)" aria-label="Block löschen">${icon('back', 18)}</button>
            <button type="button" class="icon-btn" data-cmd="clear" title="Alles löschen" aria-label="Alles löschen">${icon('trash', 18)}</button>
          </div>
        </div>
        <div class="prog-host" id="prog"></div>
        <div class="run-row">
          <button type="button" class="btn primary" id="run">${icon('play', 18)}<span>Start</span></button>
          <button type="button" class="btn" id="step" title="Einen Befehl nach dem anderen">${icon('step', 18)}<span>Schritt</span></button>
          <button type="button" class="btn" id="reset" title="Roboter zurück an den Start">${icon('reset', 18)}<span>Zurück</span></button>
        </div>
        <div class="speed" role="radiogroup" aria-label="Tempo">
          <span>Tempo</span>
          ${Object.keys(SPEED).map((s) => `<button type="button" role="radio" aria-checked="${s === speed}" data-speed="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}
        </div>
        <div class="msg" id="msg" role="status" aria-live="polite"></div>
        <div class="panel-foot">
          ${level.hint ? `<button type="button" class="link-btn" id="hint">${icon('bulb', 16)}<span>Tipp anzeigen</span></button>` : ''}
          ${level.preset ? `<button type="button" class="link-btn" id="orig">${icon('reset', 16)}<span>Ursprüngliches Programm</span></button>` : ''}
          <button type="button" class="link-btn" id="skip" hidden>${icon('skip', 16)}<span>Level überspringen</span></button>
        </div>
      </aside>
    </div>
    <dialog class="result" id="result"></dialog>`;

  const board = new Board(document.getElementById('board'), map, { label: 'Spielfeld: ' + level.title });
  const msg = document.getElementById('msg');
  const countEl = document.getElementById('count');
  const runBtn = document.getElementById('run');
  const stepBtn = document.getElementById('step');
  const loopBtn = view.querySelector('[data-cmd="loop"]');
  const idx = level.index;

  const editor = new ProgramEditor(document.getElementById('prog'), {
    loops: !!level.loops,
    noNest: !!level.noNest,
    onChange: () => {
      stop();
      updateCount();
      if (!custom) {
        state.programs[idx] = programToString(editor.program);
        save();
      }
    },
  });
  const origEditorRender = editor.render.bind(editor);
  editor.render = () => {
    origEditorRender();
    if (loopBtn) loopBtn.disabled = !editor.canInsertLoop();
  };

  const saved = !custom && state.programs[idx];
  try {
    editor.setProgram(parseProgram(saved || level.preset || ''));
  } catch {
    editor.setProgram([]);
  }

  function updateCount() {
    const b = editor.blocks;
    const over = level.maxBlocks && b > level.maxBlocks;
    countEl.textContent = level.maxBlocks ? `${b} von höchstens ${level.maxBlocks} Blöcken` : `${b} ${b === 1 ? 'Block' : 'Blöcke'}`;
    countEl.classList.toggle('over', !!over);
  }
  updateCount();

  function say(text, kind = 'info') {
    msg.className = 'msg ' + kind;
    msg.innerHTML = text ? `${icon(kind === 'error' ? 'alert' : kind === 'ok' ? 'check' : 'info', 18)}<span>${text}</span>` : '';
  }

  // Ablauf
  let run = null; // { events, i, token }
  let token = 0;
  let collected = 0;
  let steps = 0;
  const setStats = () => {
    document.getElementById('pk').textContent = `${collected} von ${total}`;
    document.getElementById('steps').textContent = steps;
  };

  function stop() {
    token++;
    run = null;
    editor.setLocked(false);
    board.clearTrail();
    board.resetItems();
    board.placeRobot('me', map.start);
    collected = 0;
    steps = 0;
    setStats();
    runBtn.disabled = false;
    stepBtn.disabled = false;
    say('');
  }

  function prepare() {
    if (!editor.program.length) {
      say('Dein Programm ist noch leer. Klicke auf einen Pfeil.', 'error');
      return false;
    }
    if (level.maxBlocks && editor.blocks > level.maxBlocks) {
      say(`Dein Programm hat ${editor.blocks} Blöcke, erlaubt sind höchstens ${level.maxBlocks}. Fasse gleiche Befehle mit einem Wiederhole-Block zusammen.`, 'error');
      return false;
    }
    stop();
    const result = simulate(map, editor.program);
    run = { events: result.events, i: 0, token, result };
    editor.setLocked(true);
    say('Der Roboter fährt …');
    return true;
  }

  async function playEvent(ev) {
    const ms = SPEED[speed];
    if (ev.type === 'iter') editor.iter(ev.id, ev.i, ev.of);
    else if (ev.type === 'iterdone') editor.iter(ev.id, 0, 0);
    else if (ev.type === 'move') {
      editor.mark(ev.id);
      steps = ev.step;
      setStats();
      await board.move('me', ev.dir, ev.path, ms);
      for (const c of ev.collected) {
        board.collect(c.x, c.y);
        collected++;
      }
      setStats();
    } else if (ev.type === 'crash') {
      editor.mark(ev.id, 'error');
      await board.bump('me', ev.dir, ms);
      board.markCrash(ev.from, ev.dir);
      const [dx, dy] = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[ev.dir];
      const nx = ev.from.x + dx;
      const ny = ev.from.y + dy;
      const edge = nx < 0 || ny < 0 || nx >= map.w || ny >= map.h;
      art = edge ? 'Vom Spielfeld gefahren' : 'Gegen eine Tanne gefahren';
      fail(`Autsch. Bei Schritt ${ev.step} ${edge ? 'wollte der Roboter vom Spielfeld fahren' : 'ist der Roboter gegen eine Tanne gefahren'}. Der rot markierte Block ist schuld. Die Spur zeigt, wo er vorher war.`);
    } else if (ev.type === 'win') win();
    else if (ev.type === 'end') {
      art = ev.left > 0 ? 'Pakete vergessen' : 'Nicht an der Winterstation angekommen';
      if (ev.left > 0) fail(`Das Programm ist zu Ende, aber ${ev.left === 1 ? 'ein Paket fehlt' : ev.left + ' Pakete fehlen'} noch.`);
      else fail('Alle Pakete sind eingesammelt, aber der Roboter steht noch nicht an der Winterstation.');
    }
  }

  // Meldungen für die Auswertung der Lehrkräfte (nur die festen Level, keine eigenen Karten)
  const LS = window.Lernspiele;
  const aufgabe = `level-${level.number}`;
  const aufgabeTitel = `Level ${level.number}: ${level.title}`;
  let art = '';
  function fail(text) {
    if (!custom) LS?.falsch?.(aufgabe, aufgabeTitel, art);
    art = '';
    say(text, 'error');
    stepBtn.disabled = true;
    failures[idx] = (failures[idx] || 0) + 1;
    if (!custom && failures[idx] >= 4 && !isDone(idx)) document.getElementById('skip').hidden = false;
    // Nach dem Lesen kann man direkt weiter bearbeiten
    editor.locked = false;
    editor.root.classList.remove('locked');
  }

  async function startRun() {
    const midStep = run && editor.locked && run.i > 0 && run.i < run.events.length;
    if (!midStep && !prepare()) return;
    const my = token;
    stepBtn.disabled = true;
    runBtn.disabled = true;
    while (run && run.token === my && run.i < run.events.length) {
      await playEvent(run.events[run.i++]);
    }
    if (run && run.token === my) runBtn.disabled = false;
  }

  async function stepRun() {
    if (!run || run.i >= run.events.length) {
      if (!prepare()) return;
    }
    const my = token;
    stepBtn.disabled = true;
    // Ereignisse ohne Bewegung (Schleifenzähler) gleich mit abspielen
    while (run && run.token === my && run.i < run.events.length) {
      const ev = run.events[run.i++];
      await playEvent(ev);
      if (ev.type !== 'iter' && ev.type !== 'iterdone') break;
    }
    if (run && run.token === my && run.i < run.events.length) {
      stepBtn.disabled = false;
      say('Schritt für Schritt: Klicke weiter auf Schritt, oder auf Start für den Rest.');
    }
  }

  function win() {
    const blocks = editor.blocks;
    say('Angekommen. Alle Pakete sind an der Winterstation.', 'ok');
    editor.setLocked(false);
    runBtn.disabled = false;
    const dlg = document.getElementById('result');
    if (custom) {
      const best = shortestArrowPath(map);
      let extra = '';
      if (level.custom === 'draft') {
        state.draftSolved = true;
        save();
        extra = '<p>Deine Karte ist lösbar. Im Kartenbauer bekommst du jetzt einen Code, mit dem andere sie spielen können.</p>';
      }
      dlg.innerHTML = `<h2>Geschafft</h2><p>Dein Programm hat ${blocks} ${blocks === 1 ? 'Block' : 'Blöcke'}. Der kürzeste Weg nur mit Pfeilen hat ${best.length} Schritte.</p>${extra}
        <div class="dlg-actions"><a class="btn primary" href="#/bauen">Zum Kartenbauer</a><button class="btn" data-close>Weiter verbessern</button></div>`;
      dlg.showModal();
      return;
    }
    const s = starsFor(blocks, level.par);
    LS?.geloest?.(aufgabe, aufgabeTitel);
    const before = state.stars[idx] || 0;
    const wasEditor = editorUnlocked();
    const wasBonus = bonusUnlocked();
    state.stars[idx] = Math.max(before, s);
    delete state.skipped[idx];
    save();
    renderNav('level');
    const unlocked = [];
    if (!wasEditor && editorUnlocked()) unlocked.push('den Kartenbauer');
    if (!wasBonus && bonusUnlocked()) unlocked.push('das Geschenke-Duell');
    const parText = s === 3 ? 'Kürzer geht es nicht.' : `Mit ${level.par} ${level.par === 1 ? 'Block' : 'Blöcken'} gibt es drei Sterne.`;
    const last = idx === LEVELS.length - 1;
    dlg.innerHTML = `
      <div class="dlg-stars">${[1, 2, 3].map((k) => starIcon(k <= s, 36)).join('')}</div>
      <h2>${s === 3 ? 'Perfekt gelöst' : 'Geschafft'}</h2>
      <p>Dein Programm hat ${blocks} ${blocks === 1 ? 'Block' : 'Blöcke'}. ${parText}</p>
      ${unlocked.length ? `<p class="unlock">${icon('gift', 18)}<span>Neu freigeschaltet: ${unlocked.join(' und ')}</span></p>` : ''}
      ${last ? '<p>Das war das letzte Level. Probier jetzt den Kartenbauer oder das Geschenke-Duell aus.</p>' : ''}
      <div class="dlg-actions">
        ${last ? '<a class="btn primary" href="#/">Zur Übersicht</a>' : `<a class="btn primary" href="#/level/${level.number + 1}">Nächstes Level${icon('chevronRight', 18)}</a>`}
        ${s < 3 ? '<button class="btn" data-close>Noch kürzer versuchen</button>' : '<button class="btn" data-close>Schließen</button>'}
      </div>`;
    dlg.showModal();
  }

  document.getElementById('result').addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) {
      e.currentTarget.close();
    }
    if (e.target.closest('a')) e.currentTarget.close();
  });

  // Bedienung
  view.querySelector('.palette').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cmd]');
    if (!b) return;
    const c = b.dataset.cmd;
    if (run && editor.locked) stop();
    if (c === 'back') editor.backspace();
    else if (c === 'clear') editor.clear();
    else editor.insert(c);
  });
  runBtn.addEventListener('click', startRun);
  stepBtn.addEventListener('click', stepRun);
  document.getElementById('reset').addEventListener('click', () => {
    stop();
    stepBtn.disabled = false;
  });
  view.querySelector('.speed').addEventListener('click', (e) => {
    const b = e.target.closest('[data-speed]');
    if (!b) return;
    speed = b.dataset.speed;
    view.querySelectorAll('[data-speed]').forEach((x) => x.setAttribute('aria-checked', x === b));
  });
  document.getElementById('hint')?.addEventListener('click', () => say(level.hint, 'info'));
  document.getElementById('orig')?.addEventListener('click', () => {
    editor.setProgram(parseProgram(level.preset));
    editor.onChange();
  });
  document.getElementById('skip').addEventListener('click', () => {
    LS?.falsch?.(aufgabe, aufgabeTitel, 'Übersprungen');
    state.skipped[idx] = true;
    save();
    location.hash = idx < LEVELS.length - 1 ? `#/level/${level.number + 1}` : '#/';
  });

  const onKey = (e) => {
    if (e.target.closest('input, textarea, dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const keys = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
    if (keys[e.key]) {
      e.preventDefault();
      if (run && editor.locked) stop();
      editor.insert(keys[e.key]);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      if (run && editor.locked) stop();
      editor.backspace();
    } else if ((e.key === 'w' || e.key === 'W') && level.loops) {
      if (run && editor.locked) stop();
      editor.insert('loop');
    } else if (e.key === 'Escape') editor.leaveLoop();
    else if (e.key === 'Enter' && !e.target.closest('button, a')) {
      e.preventDefault();
      startRun();
    }
  };
  document.addEventListener('keydown', onKey);
  return () => {
    token++;
    document.removeEventListener('keydown', onKey);
  };
}

// ---------- Router ----------
function route() {
  cleanup();
  cleanup = () => {};
  const h = location.hash.replace(/^#\/?/, '');
  const [page, arg] = h.split('/');
  let r = 'home';
  if (page === 'level') {
    const n = Math.max(1, Math.min(LEVELS.length, Number(arg) || 1));
    if (!isUnlocked(n - 1)) {
      location.hash = '#/';
      return;
    }
    r = 'level';
    cleanup = renderPlay(LEVELS[n - 1]) || cleanup;
    document.title = `Level ${n}: ${LEVELS[n - 1].title} · Schneeroboter`;
  } else if (page === 'bauen' && editorUnlocked()) {
    r = 'bauen';
    cleanup = renderBuilder(view) || cleanup;
    document.title = 'Kartenbauer · Schneeroboter';
  } else if (page === 'testen' && state.draft) {
    r = 'bauen';
    cleanup = renderPlay({ custom: 'draft', title: 'Deine Karte', text: 'Löse deine eigene Karte. Erst dann bekommst du einen Code zum Teilen.', map: state.draft, loops: true, index: -1 }) || cleanup;
  } else if (page === 'karte' && editorUnlocked()) {
    const rows = decodeMap(decodeURIComponent(arg || ''));
    if (!rows) {
      location.hash = '#/bauen';
      return;
    }
    r = 'bauen';
    cleanup = renderPlay({ custom: 'code', title: 'Karte von jemand anderem', text: 'Jemand aus deiner Klasse hat diese Karte gebaut und selbst gelöst. Schaffst du sie auch?', map: rows, loops: true, index: -1 }) || cleanup;
  } else if (page === 'duell' && bonusUnlocked()) {
    r = 'duell';
    cleanup = renderDuel(view) || cleanup;
    document.title = 'Geschenke-Duell · Schneeroboter';
  } else {
    if (h) {
      location.hash = '#/';
      return;
    }
    renderHome();
    document.title = 'Schneeroboter · Programmiere die Route';
  }
  renderNav(r);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
