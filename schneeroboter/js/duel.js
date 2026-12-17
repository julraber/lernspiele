// Geschenke-Duell: zwei Roboter, beide planen gleichzeitig 4 Züge, dann fahren beide los.
// Online-Verbindung direkt zwischen zwei Browsern (WebRTC über PeerJS), ohne eigenen Server.
import { moveFrom, rng, DIR_NAMES } from './engine.js';
import { Board } from './board.js';
import { icon } from './icons.js';

const W = 9;
const H = 7;
const ROUNDS = 8;
const MOVES = 4;
const PEER_PREFIX = 'schneeroboter-mbi-duell-';
// Auf false setzen, um das Spiel zu zweit übers Internet auszublenden. Gegen den Computer geht immer.
const ONLINE_DUELL = true;
// PeerJS 1.5.4 liegt im eigenen Ordner, es wird nichts von fremden Servern nachgeladen
const PEERJS_URL = new URL('./vendor/peerjs.min.js', import.meta.url).href;
// Hilfsserver, über die zwei Geräte ihren Weg zueinander finden: Anbieter aus Deutschland statt Google
const PEER_OPTIONS = {
  config: {
    iceServers: [{ urls: ['stun:stun.nextcloud.com:443', 'stun:stun.sipgate.net:3478'] }],
  },
};
const PLAYERS = [
  { name: 'Rot', scarf: '#d8433b', tail: '#b5332c', trail: '#d8433b' },
  { name: 'Blau', scarf: '#2a5bd7', tail: '#1f47ad', trail: '#2a5bd7' },
];
const STARTS = [
  { x: 0, y: 0 },
  { x: W - 1, y: H - 1 },
];
const WORDS = ['TANNE', 'SCHNEE', 'ELCH', 'KEKS', 'STERN', 'SCHAL', 'RODEL', 'PAKET', 'KERZE', 'ZIMT', 'IGLU', 'FROST'];
const same = (a, b) => a.x === b.x && a.y === b.y;
const key = (x, y) => x + ',' + y;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Spielfeld, punktsymmetrisch und damit für beide gleich fair
export function makeDuelMap(seed) {
  const rand = rng(seed);
  const ri = (n) => Math.floor(rand() * n);
  for (let attempt = 0; attempt < 200; attempt++) {
    const t = Array.from({ length: H }, () => Array(W).fill('.'));
    const mirror = (x, y) => [W - 1 - x, H - 1 - y];
    const nearStart = (x, y) => STARTS.some((s) => Math.abs(s.x - x) + Math.abs(s.y - y) <= 1);
    const center = (x, y) => x === 4 && y === 3;
    const set = (x, y, c) => {
      t[y][x] = c;
      const [mx, my] = mirror(x, y);
      t[my][mx] = c;
    };
    for (let i = 0; i < 6; i++) {
      const x = ri(W);
      const y = ri(H);
      if (!nearStart(x, y) && !center(x, y)) set(x, y, '#');
    }
    for (let i = 0; i < 3; i++) {
      const horiz = rand() < 0.5;
      const len = 2 + ri(2);
      const x0 = ri(W - (horiz ? len : 0));
      const y0 = ri(H - (horiz ? 0 : len));
      for (let j = 0; j < len; j++) {
        const x = x0 + (horiz ? j : 0);
        const y = y0 + (horiz ? 0 : j);
        if (t[y][x] === '.' && !nearStart(x, y) && !center(x, y)) set(x, y, '~');
      }
    }
    const gifts = [{ x: 4, y: 3 }];
    let guard = 0;
    while (gifts.length < 9 && guard++ < 200) {
      const x = ri(W);
      const y = ri(H);
      const [mx, my] = mirror(x, y);
      if (t[y][x] !== '.' || nearStart(x, y) || gifts.some((g) => (g.x === x && g.y === y) || (g.x === mx && g.y === my))) continue;
      gifts.push({ x, y }, { x: mx, y: my });
    }
    const map = { w: W, h: H, tiles: t, start: null, station: null, packages: gifts };
    // Alle Geschenke müssen erreichbar sein
    const seen = new Set([key(0, 0)]);
    const q = [{ x: 0, y: 0 }];
    while (q.length) {
      const p = q.shift();
      for (const d of 'UDLR') {
        const r = moveFrom(map, p.x, p.y, d);
        for (const c of r.path) seen.add(key(c.x, c.y));
        if (!r.crash && !seen.has('e' + key(r.end.x, r.end.y))) {
          seen.add('e' + key(r.end.x, r.end.y));
          q.push(r.end);
        }
      }
    }
    if (gifts.length === 9 && gifts.every((g) => seen.has('e' + key(g.x, g.y)))) return map;
  }
  throw new Error('Keine Karte gefunden');
}

// Ein gemeinsamer Schritt für beide Roboter
export function stepBoth(map, pos, dirs) {
  const res = [0, 1].map((i) => {
    if (!dirs[i]) return { path: [], end: pos[i], idle: true };
    const o = pos[1 - i];
    const r = moveFrom(map, pos[i].x, pos[i].y, dirs[i], (x, y) => x === o.x && y === o.y);
    return r;
  });
  if (same(res[0].end, res[1].end) && !(res[0].idle && res[1].idle)) {
    return [0, 1].map((i) => ({ path: [], end: pos[i], crash: true, clash: true }));
  }
  return res;
}

// Computer-Gegner: fährt zum nächsten Geschenk
function botPlan(map, me, other, gifts) {
  const plan = [];
  let pos = me;
  const left = new Set(gifts);
  while (plan.length < MOVES) {
    const prev = new Map([[key(pos.x, pos.y), null]]);
    const q = [pos];
    let found = null;
    while (q.length && !found) {
      const p = q.shift();
      const dirs = 'UDLR'.split('').sort(() => Math.random() - 0.5);
      for (const d of dirs) {
        const r = moveFrom(map, p.x, p.y, d, (x, y) => x === other.x && y === other.y);
        if (r.crash) continue;
        const k = key(r.end.x, r.end.y);
        if (prev.has(k)) continue;
        prev.set(k, [key(p.x, p.y), d]);
        if (left.has(k)) {
          found = k;
          break;
        }
        q.push(r.end);
      }
    }
    if (!found) break;
    const path = [];
    let k = found;
    while (prev.get(k)) {
      const [pk, d] = prev.get(k);
      path.unshift(d);
      k = pk;
    }
    plan.push(...path.slice(0, MOVES - plan.length));
    const [fx, fy] = found.split(',').map(Number);
    pos = { x: fx, y: fy };
    left.delete(found);
  }
  while (plan.length < MOVES) plan.push('UDLR'[Math.floor(Math.random() * 4)]);
  return plan.join('');
}

function loadPeerJS() {
  if (window.Peer) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = PEERJS_URL;
    s.onload = resolve;
    s.onerror = reject;
    document.head.append(s);
  });
}

const cleanCode = (s) =>
  s
    .toUpperCase()
    .replace(/Ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .replace(/ß/g, 'SS')
    .replace(/[^A-Z0-9]/g, '');

export function renderDuel(view) {
  let alive = true;
  let peer = null;
  let conn = null;
  let mode = null; // 'bot' | 'online'
  let me = 0;
  let g = null; // Spielstand
  let phase = 'lobby';
  let plan = '';

  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div class="level-head">
          <a class="back" href="#/">${icon('chevronLeft', 16)}<span>Alle Level</span></a>
          <p class="kicker">Bonusspiel</p>
          <h1>Geschenke-Duell</h1>
          <p class="mission">Zwei Roboter, neun Geschenke. In jeder Runde plant ihr beide gleichzeitig ${MOVES} Züge, ohne die Züge des anderen zu sehen. Dann fahren beide Roboter los. Nach ${ROUNDS} Runden gewinnt, wer mehr Geschenke hat.</p>
        </div>
        <div class="board-card card">
          <div class="board-host" id="board"></div>
          <div class="board-foot">
            <span class="score" id="score"></span>
            <span class="stat" id="round"></span>
          </div>
        </div>
        <ul class="rules">
          <li>Auf ein Feld passt nur ein Roboter. Wollen beide auf dasselbe Feld, bleiben beide stehen.</li>
          <li>Tannen und der Rand halten dich auf. Auf Glatteis rutschst du wie in den Leveln.</li>
        </ul>
      </div>
      <aside class="panel card" id="side"></aside>
    </div>
    <dialog class="result" id="result"></dialog>`;

  const side = document.getElementById('side');
  let board = null;

  function showMap(map, pos) {
    board = new Board(document.getElementById('board'), map, {
      robots: PLAYERS.map((p, i) => ({ id: i, ...p })),
      label: 'Spielfeld Geschenke-Duell',
    });
    board.placeRobot(0, pos[0], 'R');
    board.placeRobot(1, pos[1], 'L');
  }

  function scoreBar() {
    const el = document.getElementById('score');
    const r = document.getElementById('round');
    if (!g) {
      el.innerHTML = '';
      r.textContent = '';
      return;
    }
    el.innerHTML = PLAYERS.map((p, i) => `<span class="score-item"><span class="dot" style="background:${p.scarf}"></span>${p.name}${mode === 'bot' ? (i === me ? ' (du)' : ' (Computer)') : i === me ? ' (du)' : ''} <b>${g.score[i]}</b></span>`).join('');
    r.textContent = g.over ? 'Spiel vorbei' : `Runde ${g.round} von ${ROUNDS} · ${g.gifts.size} Geschenke übrig`;
  }

  // ----- Lobby -----
  function lobby(note = '') {
    phase = 'lobby';
    g = null;
    showMap(makeDuelMap((Math.random() * 1e9) | 0), STARTS);
    scoreBar();
    side.innerHTML = `
      <div class="panel-head"><h2>Mitspielen</h2></div>
      <button type="button" class="btn big wide" id="vsbot">${icon('bot', 18)}<span>Gegen den Computer</span></button>
      ${ONLINE_DUELL ? `<div class="divider"><span>oder</span></div>
      <h3>Zu zweit übers Internet</h3>
      <p class="small">Ihr gebt beide denselben Code ein, zum Beispiel ${WORDS[0]}-42. Wer zuerst da ist, wartet auf den anderen. Nehmt keinen Namen als Code.</p>
      <form id="join" class="inline-form">
        <input id="code" type="text" autocomplete="off" spellcheck="false" maxlength="16" placeholder="Code" aria-label="Spiel-Code">
        <button class="btn primary" type="submit">${icon('users', 18)}<span>Verbinden</span></button>
      </form>
      <button type="button" class="link-btn" id="dice">${icon('dice', 16)}<span>Code würfeln</span></button>
      <p class="small net-note">Die Verbindung läuft über einen fremden Vermittlungsserver. Er und das Gerät des Mitspielers sehen dabei eure IP-Adresse. <a href="../rechtliches.html#datenschutz" target="_blank" rel="noopener">Mehr zum Datenschutz</a></p>` : ''}
      <div class="msg ${note ? 'error' : ''}" id="lobby-msg" role="status">${note ? icon('alert', 18) + '<span>' + note + '</span>' : ''}</div>`;
    document.getElementById('vsbot').onclick = () => {
      mode = 'bot';
      me = 0;
      startGame((Math.random() * 1e9) | 0);
    };
    if (!ONLINE_DUELL) return;
    document.getElementById('dice').onclick = () => {
      document.getElementById('code').value = WORDS[Math.floor(Math.random() * WORDS.length)] + '-' + (10 + Math.floor(Math.random() * 90));
    };
    document.getElementById('join').onsubmit = (e) => {
      e.preventDefault();
      const code = cleanCode(document.getElementById('code').value);
      if (code.length < 3) {
        lobbyMsg('Der Code braucht mindestens 3 Zeichen.', true);
        return;
      }
      connect(code, code);
    };
  }

  function lobbyMsg(text, bad) {
    const m = document.getElementById('lobby-msg');
    if (!m) return;
    m.className = 'msg ' + (bad ? 'error' : 'info');
    m.innerHTML = `${icon(bad ? 'alert' : 'wifi', 18)}<span>${text}</span>`;
  }

  // ----- Verbindung -----
  async function connect(code, shown) {
    lobbyMsg('Verbinde …');
    try {
      await loadPeerJS();
    } catch {
      lobbyMsg('Die Verbindung konnte nicht geladen werden. Vielleicht blockiert das Schulnetz sie. Spielt dann gegen den Computer.', true);
      return;
    }
    if (!alive) return;
    const id = PEER_PREFIX + code;
    closePeer();
    peer = new window.Peer(id, PEER_OPTIONS);
    peer.on('open', () => {
      me = 0;
      mode = 'online';
      side.innerHTML = `<div class="panel-head"><h2>Warte auf Mitspieler</h2></div>
        <p>Dein Code: <b class="code-inline">${shown}</b></p>
        <p class="small">Sobald jemand denselben Code eingibt, geht es los. Du spielst Rot.</p>
        <button type="button" class="btn" id="cancel">Abbrechen</button>`;
      document.getElementById('cancel').onclick = () => {
        closePeer();
        lobby();
      };
      peer.on('connection', (c) => {
        if (conn) {
          c.on('open', () => {
            c.send({ t: 'full' });
            setTimeout(() => c.close(), 500);
          });
          return;
        }
        setup(c, true);
      });
    });
    peer.on('error', (err) => {
      if (!alive) return;
      if (err.type === 'unavailable-id') {
        // Code ist schon vergeben: also ist jemand anderes Gastgeber, wir verbinden uns
        peer.destroy();
        peer = new window.Peer(PEER_OPTIONS);
        peer.on('open', () => {
          me = 1;
          mode = 'online';
          setup(peer.connect(id, { reliable: true }), false);
        });
        peer.on('error', (e2) => netError(e2));
        return;
      }
      netError(err);
    });
  }

  function netError(err) {
    if (!alive) return;
    const t = err && err.type;
    const text =
      t === 'peer-unavailable'
        ? 'Unter diesem Code wartet gerade niemand. Probiert es noch einmal.'
        : t === 'network' || t === 'server-error' || t === 'socket-error'
          ? 'Keine Verbindung zum Vermittlungsserver. Vielleicht blockiert das Schulnetz ihn. Spielt dann gegen den Computer.'
          : 'Die Verbindung hat nicht geklappt. Probiert es noch einmal oder spielt gegen den Computer.';
    closePeer();
    lobby(text);
  }

  function setup(c, host) {
    conn = c;
    const timer = setTimeout(() => {
      if (phase === 'lobby') netError({ type: 'peer-unavailable' });
    }, 12000);
    c.on('open', () => {
      clearTimeout(timer);
      if (host) {
        const seed = (Math.random() * 1e9) | 0;
        c.send({ t: 'start', seed });
        startGame(seed);
      }
    });
    c.on('data', (m) => {
      // Nur Nachrichten annehmen, die genau so aussehen, wie dieses Spiel sie schickt
      if (!alive || !m || typeof m !== 'object') return;
      if (m.t === 'start' && !Number.isInteger(m.seed)) return;
      if (m.t === 'plan' && !(Number.isInteger(m.round) && m.round >= 0 && m.round < 100 && typeof m.prog === 'string' && /^[UDLR]{0,4}$/.test(m.prog))) return;
      if (m.t === 'full') {
        closePeer();
        lobby('Unter diesem Code spielen schon zwei. Nehmt einen anderen Code.');
      } else if (m.t === 'start') {
        clearTimeout(timer);
        startGame(m.seed);
      } else if (m.t === 'plan' && g) {
        // Züge können schon ankommen, während hier die letzte Runde noch läuft
        g.inbox[m.round] = m.prog;
        if (m.round === g.round && (phase === 'plan' || phase === 'wait')) {
          g.plans[1 - me] = m.prog;
          if (phase === 'wait') tryRun();
          else planStatus();
        }
      } else if (m.t === 'again' && host) {
        const seed = (Math.random() * 1e9) | 0;
        c.send({ t: 'start', seed });
        startGame(seed);
      }
    });
    c.on('close', () => {
      if (!alive || conn !== c) return;
      conn = null;
      if (g && !g.over) {
        closePeer();
        lobby('Die Verbindung zu deinem Mitspieler ist abgebrochen.');
      }
    });
  }

  function closePeer() {
    try {
      conn?.close();
    } catch {}
    try {
      peer?.destroy();
    } catch {}
    conn = null;
    peer = null;
  }

  // ----- Spiel -----
  function startGame(seed) {
    document.getElementById('result').close?.();
    const map = makeDuelMap(seed);
    g = {
      map,
      pos: STARTS.map((s) => ({ ...s })),
      gifts: new Set(map.packages.map((p) => key(p.x, p.y))),
      score: [0, 0],
      round: 1,
      plans: [null, null],
      inbox: {},
      over: false,
    };
    showMap(map, g.pos);
    newRound();
  }

  function newRound() {
    phase = 'plan';
    plan = '';
    g.plans = [null, null];
    if (mode === 'bot') g.plans[1 - me] = botPlan(g.map, g.pos[1 - me], g.pos[me], g.gifts);
    else if (g.inbox[g.round] != null) g.plans[1 - me] = g.inbox[g.round];
    scoreBar();
    const p = PLAYERS[me];
    side.innerHTML = `
      <div class="panel-head"><h2>Deine Züge</h2><span class="count"><span class="dot" style="background:${p.scarf}"></span>Du bist ${p.name}</span></div>
      <div class="slots" id="slots"></div>
      <div class="palette">
        <div class="arrows">${['U', 'L', 'D', 'R'].map((d) => `<button type="button" class="cmd" data-cmd="${d}" aria-label="nach ${DIR_NAMES[d]}">${icon(d, 22)}</button>`).join('')}</div>
        <div class="edit-tools"><button type="button" class="icon-btn" data-cmd="back" aria-label="Letzten Zug löschen" title="Letzten Zug löschen">${icon('back', 18)}</button></div>
      </div>
      <div class="run-row"><button type="button" class="btn primary" id="ready">${icon('check', 18)}<span>Fertig</span></button></div>
      <div class="msg info" id="duel-msg" role="status"></div>
      ${mode === 'online' ? '' : '<button type="button" class="link-btn" id="quit">Spiel beenden</button>'}`;
    side.querySelector('.palette').onclick = (e) => {
      const b = e.target.closest('[data-cmd]');
      if (!b || phase !== 'plan') return;
      if (b.dataset.cmd === 'back') plan = plan.slice(0, -1);
      else if (plan.length < MOVES) plan += b.dataset.cmd;
      drawSlots();
    };
    document.getElementById('ready').onclick = ready;
    const quit = document.getElementById('quit');
    if (quit) quit.onclick = () => lobby();
    drawSlots();
    planStatus();
  }

  function drawSlots() {
    const s = document.getElementById('slots');
    if (!s) return;
    s.innerHTML = Array.from({ length: MOVES }, (_, i) => (plan[i] ? `<span class="slot filled">${icon(plan[i], 20)}</span>` : `<span class="slot">${i + 1}</span>`)).join('');
  }

  function planStatus(text) {
    const m = document.getElementById('duel-msg');
    if (!m) return;
    const other = PLAYERS[1 - me].name;
    const t =
      text ||
      (phase === 'wait'
        ? `Warte auf ${other} …`
        : mode === 'online' && g.plans[1 - me]
          ? `${other} ist schon fertig. Plane bis zu ${MOVES} Züge.`
          : `Plane bis zu ${MOVES} Züge mit den Pfeilen oder Pfeiltasten, dann auf Fertig.`);
    m.innerHTML = `${icon('info', 18)}<span>${t}</span>`;
  }

  function ready() {
    if (phase !== 'plan') return;
    phase = 'wait';
    g.plans[me] = plan;
    side.querySelectorAll('.palette button, #ready').forEach((b) => (b.disabled = true));
    if (mode === 'online' && conn) conn.send({ t: 'plan', round: g.round, prog: plan });
    planStatus();
    tryRun();
  }

  async function tryRun() {
    if (phase !== 'wait' || g.plans[0] == null || g.plans[1] == null) return;
    phase = 'anim';
    planStatus('Die Roboter fahren …');
    board.clearTrail();
    const myRound = g.round;
    for (let k = 0; k < MOVES; k++) {
      if (!alive || !g || g.round !== myRound) return;
      const dirs = [g.plans[0][k], g.plans[1][k]];
      const res = stepBoth(g.map, g.pos, dirs);
      await Promise.all(
        res.map((r, i) => {
          if (!dirs[i]) return null;
          if (r.crash) return board.bump(i, dirs[i], 380);
          return board.move(i, dirs[i], r.path, 380);
        }),
      );
      res.forEach((r, i) => {
        g.pos[i] = { ...r.end };
        const kk = key(r.end.x, r.end.y);
        if (g.gifts.delete(kk)) {
          g.score[i]++;
          board.collect(r.end.x, r.end.y);
        }
      });
      scoreBar();
      await wait(140);
    }
    if (!g.gifts.size || g.round >= ROUNDS) return finish();
    g.round++;
    newRound();
  }

  function finish() {
    g.over = true;
    phase = 'over';
    scoreBar();
    const [a, b] = g.score;
    const mine = g.score[me];
    const theirs = g.score[1 - me];
    const title = mine > theirs ? 'Du hast gewonnen' : mine < theirs ? `${PLAYERS[1 - me].name} hat gewonnen` : 'Unentschieden';
    const dlg = document.getElementById('result');
    dlg.innerHTML = `<h2>${title}</h2><p>Rot ${a} : ${b} Blau</p>
      <div class="dlg-actions"><button class="btn primary" id="again">Nochmal</button><button class="btn" id="leave">Zurück</button></div>`;
    dlg.showModal();
    document.getElementById('again').onclick = () => {
      dlg.close();
      if (mode === 'bot') startGame((Math.random() * 1e9) | 0);
      else if (conn) {
        if (me === 0) {
          const seed = (Math.random() * 1e9) | 0;
          conn.send({ t: 'start', seed });
          startGame(seed);
        } else {
          conn.send({ t: 'again' });
          side.innerHTML = '<div class="panel-head"><h2>Neue Runde</h2></div><p class="small">Warte auf Rot …</p>';
        }
      } else lobby('Die Verbindung ist schon beendet.');
    };
    document.getElementById('leave').onclick = () => {
      dlg.close();
      closePeer();
      lobby();
    };
    side.innerHTML = `<div class="panel-head"><h2>Spiel vorbei</h2></div><p>Rot ${a} : ${b} Blau</p>`;
  }

  const onKey = (e) => {
    if (phase !== 'plan' || e.target.closest('input')) return;
    const keys = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
    if (keys[e.key]) {
      e.preventDefault();
      if (plan.length < MOVES) plan += keys[e.key];
      drawSlots();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      plan = plan.slice(0, -1);
      drawSlots();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      ready();
    }
  };
  document.addEventListener('keydown', onKey);

  lobby();
  return () => {
    alive = false;
    document.removeEventListener('keydown', onKey);
    closePeer();
  };
}
