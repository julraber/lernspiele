// Spiellogik: Karte lesen, Programme ausführen. Ohne DOM, damit sie auch in Node testbar ist.

export const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
export const DIR_NAMES = { U: 'oben', D: 'unten', L: 'links', R: 'rechts' };

const key = (x, y) => x + ',' + y;

export function parseMap(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const tiles = [];
  let start = null;
  let station = null;
  const packages = [];
  for (let y = 0; y < h; y++) {
    const row = [];
    for (let x = 0; x < w; x++) {
      const c = rows[y][x] || '.';
      row.push(c === '#' ? '#' : c === '~' ? '~' : '.');
      if (c === 'R') start = { x, y };
      if (c === 'S') station = { x, y };
      if (c === 'P') packages.push({ x, y });
    }
    tiles.push(row);
  }
  return { w, h, tiles, start, station, packages };
}

export function mapToRows(map) {
  const rows = map.tiles.map((r) => r.slice());
  for (const p of map.packages) rows[p.y][p.x] = 'P';
  if (map.start) rows[map.start.y][map.start.x] = 'R';
  if (map.station) rows[map.station.y][map.station.x] = 'S';
  return rows.map((r) => r.join(''));
}

let uid = 0;
export const newId = () => 'n' + ++uid;

export function makeNode(op, n = 3) {
  return op === 'loop' ? { id: newId(), op, n, body: [] } : { id: newId(), op };
}

// Kurzschreibweise für Programme: "R R D 3(R D)"
export function parseProgram(str) {
  let i = 0;
  const s = str.replace(/\s+/g, '');
  function list() {
    const out = [];
    while (i < s.length && s[i] !== ')') {
      const c = s[i];
      if ('UDLR'.includes(c)) {
        out.push(makeNode(c));
        i++;
      } else if (/\d/.test(c)) {
        let num = '';
        while (/\d/.test(s[i])) num += s[i++];
        if (s[i] !== '(') throw new Error('Klammer fehlt');
        i++;
        const node = makeNode('loop', Number(num));
        node.body = list();
        i++;
        out.push(node);
      } else throw new Error('Unbekannt: ' + c);
    }
    return out;
  }
  return list();
}

export function programToString(nodes) {
  return nodes.map((n) => (n.op === 'loop' ? `${n.n}(${programToString(n.body)})` : n.op)).join(' ');
}

export function countBlocks(nodes) {
  return nodes.reduce((sum, n) => sum + 1 + (n.op === 'loop' ? countBlocks(n.body) : 0), 0);
}

export function cloneProgram(nodes) {
  return nodes.map((n) => (n.op === 'loop' ? { id: newId(), op: 'loop', n: n.n, body: cloneProgram(n.body) } : { id: newId(), op: n.op }));
}

export function passable(map, x, y) {
  return x >= 0 && y >= 0 && x < map.w && y < map.h && map.tiles[y][x] !== '#';
}

// Ein Schritt. Auf Eis rutscht der Roboter weiter, bis er Schnee erreicht oder etwas im Weg ist.
// blocked(x, y) kann zusätzliche Hindernisse melden (z. B. den anderen Roboter im Duell).
export function moveFrom(map, x, y, d, blocked) {
  const [dx, dy] = DIRS[d];
  const free = (nx, ny) => passable(map, nx, ny) && !(blocked && blocked(nx, ny));
  const path = [];
  let cx = x + dx;
  let cy = y + dy;
  if (!free(cx, cy)) return { path, end: { x, y }, crash: true };
  path.push({ x: cx, y: cy });
  while (map.tiles[cy][cx] === '~' && free(cx + dx, cy + dy)) {
    cx += dx;
    cy += dy;
    path.push({ x: cx, y: cy });
  }
  return { path, end: { x: cx, y: cy }, crash: false };
}

export function simulate(map, prog, maxSteps = 500) {
  const events = [];
  let pos = { ...map.start };
  const left = new Set(map.packages.map((p) => key(p.x, p.y)));
  let won = false;
  let crashed = false;
  let steps = 0;
  const atStation = () => map.station && pos.x === map.station.x && pos.y === map.station.y;

  function exec(nodes) {
    for (const n of nodes) {
      if (won || crashed || steps >= maxSteps) return;
      if (n.op === 'loop') {
        for (let i = 0; i < n.n; i++) {
          if (won || crashed || steps >= maxSteps) return;
          events.push({ type: 'iter', id: n.id, i: i + 1, of: n.n });
          exec(n.body);
        }
        events.push({ type: 'iterdone', id: n.id });
        continue;
      }
      steps++;
      const r = moveFrom(map, pos.x, pos.y, n.op);
      if (r.crash) {
        crashed = true;
        events.push({ type: 'crash', id: n.id, dir: n.op, from: { ...pos }, step: steps });
        return;
      }
      const collected = [];
      for (const c of r.path) {
        if (left.delete(key(c.x, c.y))) collected.push(c);
      }
      events.push({ type: 'move', id: n.id, dir: n.op, from: { ...pos }, path: r.path, collected, step: steps });
      pos = r.end;
      if (left.size === 0 && atStation()) {
        won = true;
        events.push({ type: 'win' });
        return;
      }
    }
  }

  exec(prog);
  if (!won && !crashed) events.push({ type: 'end', left: left.size, atStation: atStation(), steps });
  return { events, won, crashed, pos, left: left.size, steps };
}

// Kürzester Weg nur mit Pfeilen (Breitensuche). Für Sterne und zum Prüfen der Level.
export function shortestArrowPath(map) {
  const pk = map.packages;
  const full = (1 << pk.length) - 1;
  const idx = new Map(pk.map((p, i) => [key(p.x, p.y), i]));
  const startMask = 0;
  const sKey = (x, y, m) => x + ',' + y + ',' + m;
  const prev = new Map();
  const q = [[map.start.x, map.start.y, startMask]];
  prev.set(sKey(map.start.x, map.start.y, startMask), null);
  while (q.length) {
    const [x, y, m] = q.shift();
    if (m === full && x === map.station.x && y === map.station.y) {
      const out = [];
      let k = sKey(x, y, m);
      while (prev.get(k)) {
        const [pkey, d] = prev.get(k);
        out.push(d);
        k = pkey;
      }
      return out.reverse().join('');
    }
    for (const d of 'UDLR') {
      const r = moveFrom(map, x, y, d);
      if (r.crash) continue;
      let nm = m;
      for (const c of r.path) {
        const i = idx.get(key(c.x, c.y));
        if (i !== undefined) nm |= 1 << i;
      }
      const k = sKey(r.end.x, r.end.y, nm);
      if (!prev.has(k)) {
        prev.set(k, [sKey(x, y, m), d]);
        q.push([r.end.x, r.end.y, nm]);
      }
    }
  }
  return null;
}

export function starsFor(blocks, par) {
  if (blocks <= par) return 3;
  if (blocks <= par + 2) return 2;
  return 1;
}

// Kleiner Zufallsgenerator mit Startwert, damit beide Duell-Spieler dieselbe Karte bekommen.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
