// Eigene Karten (9 × 7) als kurzer Code zum Weitergeben, ohne Server.
export const EW = 9;
export const EH = 7;
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // ohne 0, 1, I, O
const CELLS = EW * EH;
const VAL = { '.': 0n, '#': 1n, '~': 2n, P: 3n };
const CH = ['.', '#', '~', 'P'];

export function encodeMap(rows) {
  const flat = rows.join('');
  const robot = flat.indexOf('R');
  const station = flat.indexOf('S');
  let v = 0n;
  let sum = 0;
  for (const c of flat) {
    const b = VAL[c] ?? 0n;
    v = v * 4n + b;
    sum += Number(b);
  }
  v = v * BigInt(CELLS) + BigInt(station);
  v = v * BigInt(CELLS) + BigInt(robot);
  let s = '';
  for (let i = 0; i < 28; i++) {
    s = ABC[Number(v % 32n)] + s;
    v /= 32n;
  }
  s += ABC[(sum + robot * 7 + station * 3) % 32];
  return s.match(/.{1,4}/g).join('-');
}

export function decodeMap(code) {
  const s = code.toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.length !== 29) return null;
  let v = 0n;
  for (const c of s.slice(0, 28)) {
    const i = ABC.indexOf(c);
    if (i < 0) return null;
    v = v * 32n + BigInt(i);
  }
  const robot = Number(v % BigInt(CELLS));
  v /= BigInt(CELLS);
  const station = Number(v % BigInt(CELLS));
  v /= BigInt(CELLS);
  const flat = new Array(CELLS);
  let sum = 0;
  for (let i = CELLS - 1; i >= 0; i--) {
    const b = Number(v % 4n);
    v /= 4n;
    flat[i] = CH[b];
    sum += b;
  }
  if (v !== 0n) return null;
  if (ABC[(sum + robot * 7 + station * 3) % 32] !== s[28]) return null;
  flat[robot] = 'R';
  flat[station] = 'S';
  const rows = [];
  for (let y = 0; y < EH; y++) rows.push(flat.slice(y * EW, y * EW + EW).join(''));
  return rows;
}
