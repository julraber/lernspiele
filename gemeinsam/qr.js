// QR-Code-Erzeuger für die Login-Karten (Byte-Modus, Fehlerkorrektur M, Version 1 bis 10).
// Nach dem Verfahren der Norm ISO/IEC 18004, ohne fremde Bibliothek.

// Fehlerkorrektur M: [Korrektur-Bytes je Block, Blöcke Gruppe 1, Daten-Bytes je Block, Blöcke Gruppe 2, Daten-Bytes je Block]
const BLOECKE = {
  1: [10, 1, 16, 0, 0], 2: [16, 1, 28, 0, 0], 3: [26, 1, 44, 0, 0], 4: [18, 2, 32, 0, 0], 5: [24, 2, 43, 0, 0],
  6: [16, 4, 27, 0, 0], 7: [18, 4, 31, 0, 0], 8: [22, 2, 38, 2, 39], 9: [22, 3, 36, 2, 37], 10: [26, 4, 43, 1, 44],
};
const AUSRICHTUNG = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
const REST_BITS = { 1: 0, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7, 7: 0, 8: 0, 9: 0, 10: 0 };

// Rechnen im Galois-Feld GF(256)
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const mal = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function generator(n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const neu = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      neu[j] ^= g[j];
      neu[j + 1] ^= mal(g[j], EXP[i]);
    }
    g = neu;
  }
  return g;
}
function korrektur(daten, n) {
  const g = generator(n);
  const r = new Array(n).fill(0);
  for (const d of daten) {
    const f = d ^ r.shift();
    r.push(0);
    for (let j = 0; j < n; j++) r[j] ^= mal(g[j + 1], f);
  }
  return r;
}

function bytesFuer(text) {
  return [...new TextEncoder().encode(text)];
}

export function qrMatrix(text) {
  const bytes = bytesFuer(text);
  let version = 0;
  for (let v = 1; v <= 10; v++) {
    const [, b1, d1, b2, d2] = BLOECKE[v];
    const kapazitaet = (b1 * d1 + b2 * d2) * 8;
    if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= kapazitaet) {
      version = v;
      break;
    }
  }
  if (!version) throw new Error('Der Text ist zu lang für den QR-Code.');
  const [ecn, b1, d1, b2, d2] = BLOECKE[version];
  const datenBytes = b1 * d1 + b2 * d2;

  // Bitfolge: Modus, Länge, Inhalt, Abschluss, Füllbytes
  const bits = [];
  const schreib = (wert, laenge) => {
    for (let i = laenge - 1; i >= 0; i--) bits.push((wert >>> i) & 1);
  };
  schreib(0b0100, 4);
  schreib(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => schreib(b, 8));
  schreib(0, Math.min(4, datenBytes * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let f = 0; bits.length < datenBytes * 8; f++) schreib(f % 2 ? 0x11 : 0xec, 8);
  const codewoerter = [];
  for (let i = 0; i < bits.length; i += 8) codewoerter.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // In Blöcke teilen, Korrektur anhängen, verschränken
  const bloecke = [];
  let pos = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const n = i < b1 ? d1 : d2;
    const d = codewoerter.slice(pos, pos + n);
    pos += n;
    bloecke.push({ d, e: korrektur(d, ecn) });
  }
  const folge = [];
  for (let i = 0; i < Math.max(d1, d2); i++) for (const b of bloecke) if (i < b.d.length) folge.push(b.d[i]);
  for (let i = 0; i < ecn; i++) for (const b of bloecke) folge.push(b.e[i]);
  const alleBits = [];
  folge.forEach((b) => {
    for (let i = 7; i >= 0; i--) alleBits.push((b >>> i) & 1);
  });
  for (let i = 0; i < REST_BITS[version]; i++) alleBits.push(0);

  const groesse = 17 + 4 * version;
  const feld = Array.from({ length: groesse }, () => new Array(groesse).fill(false));
  const fest = Array.from({ length: groesse }, () => new Array(groesse).fill(false));
  const setze = (x, y, dunkel) => {
    feld[y][x] = dunkel;
    fest[y][x] = true;
  };

  // Taktlinien, Suchmuster, Ausrichtungsmuster
  for (let i = 0; i < groesse; i++) {
    setze(6, i, i % 2 === 0);
    setze(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [groesse - 4, 3], [3, groesse - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= groesse || y >= groesse) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        setze(x, y, d !== 2 && d !== 4);
      }
    }
  }
  const al = AUSRICHTUNG[version];
  for (let i = 0; i < al.length; i++) {
    for (let j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setze(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }

  const formatZeichnen = (maske) => {
    const daten = (0 << 3) | maske; // 0 = Fehlerkorrektur M
    let r = daten;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((daten << 10) | r) ^ 0x5412;
    const bit = (i) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) setze(8, i, bit(i));
    setze(8, 7, bit(6));
    setze(8, 8, bit(7));
    setze(7, 8, bit(8));
    for (let i = 9; i < 15; i++) setze(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) setze(groesse - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) setze(8, groesse - 15 + i, bit(i));
    setze(8, groesse - 8, true);
  };
  formatZeichnen(0);
  if (version >= 7) {
    let r = version;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (version << 12) | r;
    for (let i = 0; i < 18; i++) {
      const dunkel = ((b >>> i) & 1) === 1;
      const a = groesse - 11 + (i % 3);
      const c = Math.floor(i / 3);
      setze(a, c, dunkel);
      setze(c, a, dunkel);
    }
  }

  // Daten im Zickzack von unten rechts
  let k = 0;
  for (let rechts = groesse - 1; rechts >= 1; rechts -= 2) {
    if (rechts === 6) rechts = 5;
    for (let v = 0; v < groesse; v++) {
      for (let j = 0; j < 2; j++) {
        const x = rechts - j;
        const hoch = ((rechts + 1) & 2) === 0;
        const y = hoch ? groesse - 1 - v : v;
        if (!fest[y][x]) {
          feld[y][x] = k < alleBits.length ? alleBits[k] === 1 : false;
          k++;
        }
      }
    }
  }

  // Beste Maske wählen
  const MASKEN = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];
  const maskieren = (m) => {
    for (let y = 0; y < groesse; y++) for (let x = 0; x < groesse; x++) if (!fest[y][x] && MASKEN[m](x, y)) feld[y][x] = !feld[y][x];
  };
  let beste = 0;
  let besteWertung = Infinity;
  for (let m = 0; m < 8; m++) {
    maskieren(m);
    formatZeichnen(m);
    const w = wertung(feld);
    if (w < besteWertung) {
      besteWertung = w;
      beste = m;
    }
    maskieren(m);
  }
  maskieren(beste);
  formatZeichnen(beste);
  return feld;
}

function wertung(f) {
  const n = f.length;
  let p = 0;
  const zeile = (lese) => {
    let lauf = 1;
    let text = '';
    for (let i = 0; i < n; i++) {
      text += lese(i) ? '1' : '0';
      if (i && lese(i) === lese(i - 1)) {
        lauf++;
        if (lauf === 5) p += 3;
        else if (lauf > 5) p++;
      } else lauf = 1;
    }
    for (const muster of ['10111010000', '00001011101']) {
      for (let i = text.indexOf(muster); i >= 0; i = text.indexOf(muster, i + 1)) p += 40;
    }
  };
  for (let y = 0; y < n; y++) zeile((x) => f[y][x]);
  for (let x = 0; x < n; x++) zeile((y) => f[y][x]);
  let dunkel = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (f[y][x]) dunkel++;
      if (x < n - 1 && y < n - 1 && f[y][x] === f[y][x + 1] && f[y][x] === f[y + 1][x] && f[y][x] === f[y + 1][x + 1]) p += 3;
    }
  }
  p += (Math.ceil(Math.abs(dunkel * 20 - n * n * 10) / (n * n)) - 1) * 10;
  return p;
}

// QR-Code als SVG mit Ruhezone
export function qrSvg(text, { rand = 4, titel = '' } = {}) {
  const f = qrMatrix(text);
  const n = f.length + rand * 2;
  let d = '';
  f.forEach((reihe, y) => reihe.forEach((dunkel, x) => {
    if (dunkel) d += `M${x + rand} ${y + rand}h1v1h-1z`;
  }));
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${titel || 'QR-Code'}"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
