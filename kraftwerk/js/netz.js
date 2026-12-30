// Anschlüsse im Uhrzeigersinn ab Norden. Start links oben, Ziel rechts unten.
const delta = [-3, 1, 3, -1];
const side = (a, b) => delta.indexOf(b - a);
export const turn = (m) => ((m << 1) & 15) | (m >> 3);
export function flow(tiles) {
  const lit = new Set();
  let i = 0,
    entry = 3;
  while (i >= 0 && i < 9 && !lit.has(i) && tiles[i] & (1 << entry)) {
    lit.add(i);
    const out = Math.log2(tiles[i] ^ (1 << entry));
    if (i === 8 && out === 1) return { lit, won: true };
    if ((out === 1 && i % 3 === 2) || (out === 3 && i % 3 === 0)) break;
    i += delta[out];
    entry = (out + 2) % 4;
  }
  return { lit, won: false };
}
export function board(stage) {
  const paths = [
    [0, 1, 2, 5, 8],
    [0, 3, 6, 7, 8],
    [0, 1, 4, 5, 8],
    [0, 3, 4, 7, 8],
    [0, 1, 4, 3, 6, 7, 8],
    [0, 3, 4, 1, 2, 5, 8],
    [0, 1, 2, 5, 4, 3, 6, 7, 8],
    [0, 3, 6, 7, 4, 1, 2, 5, 8],
  ];
  const path = paths[stage % paths.length];
  const tiles = Array.from({ length: 9 }, () => [3, 6, 9, 12, 5, 10][Math.floor(Math.random() * 6)]);
  const solution = {};
  path.forEach((v, j) => {
    const m = (1 << side(v, path[j - 1] ?? -1)) | (1 << side(v, path[j + 1] ?? 9));
    solution[v] = m;
    tiles[v] = m;
    if (j % (stage < 2 ? 2 : 1) === 0)
      for (let k = 1 + Math.floor(Math.random() * 3); k; k--) tiles[v] = turn(tiles[v]);
  });
  if (flow(tiles).won) tiles[0] = turn(tiles[0]);
  return { tiles, solution, path };
}
export function puzzle(el, b, name, save, finish) {
  el.innerHTML = `<h2>Verbinde den Generator mit dem Ziel „${name}“.</h2><p>Drehe die Leitungen durch Antippen. Leite den Strom vom Blitz links oben zur Lampe rechts unten. Du brauchst nicht jedes Feld.</p><div class="wires"><span>⚡</span><div class="tiles">${b.tiles.map((_, i) => '<button data-tile="' + i + '"></button>').join('')}</div><span>💡</span></div><div class="row"><button id="hint">Ein Feld ausrichten</button><strong role="status"></strong></div>`;
  const buttons = el.querySelectorAll('[data-tile]');
  function draw() {
    const { lit, won } = flow(b.tiles);
    buttons.forEach((btn, i) => {
      const dirs = ['oben', 'rechts', 'unten', 'links'].map((d, j) => (b.tiles[i] & (1 << j) ? d : ''));
      btn.setAttribute(
        'aria-label',
        'Feld ' + (i + 1) + ', ' + dirs.filter(Boolean).join(' und ') + (lit.has(i) ? ', unter Strom' : ''),
      );
      btn.classList.toggle('live', lit.has(i));
      btn.innerHTML =
        '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="' +
        dirs.map((d, j) => (d ? 'M32 32' + ['V0', 'H64', 'V64', 'H0'][j] : '')).join('') +
        '" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><circle cx="32" cy="32" r="8" fill="currentColor"/></svg>';
      btn.onclick = () => {
        b.tiles[i] = turn(b.tiles[i]);
        draw();
      };
    });
    el.querySelector('strong').textContent = won
      ? 'Verbindung steht!'
      : lit.size
        ? 'Strom bis Feld ' + [...lit].at(-1)
        : 'Beginne links oben.';
    if (won) finish();
    else save();
  }
  el.querySelector('#hint').onclick = () => {
    const i = b.path.find((i) => b.tiles[i] !== b.solution[i]);
    if (i != null) b.tiles[i] = b.solution[i];
    draw();
  };
  draw();
}
