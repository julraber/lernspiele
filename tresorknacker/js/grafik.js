// Alle Bilder des Spiels als Vektorgrafik. Licht kommt immer von oben links:
// Metall hat einen Verlauf von hell (oben links) nach dunkel, eine Glanzkante und einen weichen Schatten.
// Die Verläufe liegen einmal im Dokument (defs) und werden von allen Grafiken benutzt.

// Umrisse von Friedas Kopf, Schwanz und Overall: einmal als Pfad, einmal als Beschneidung
const KOPF = 'M930 488C930 425 975 402 1030 402S1130 425 1130 488C1130 545 1080 582 1030 582S930 545 930 488z';
const SCHWANZ = 'M1092 704C1150 718 1194 690 1196 628C1198 580 1176 542 1150 530C1132 524 1116 538 1124 554C1142 588 1150 624 1126 646C1114 656 1102 660 1094 658z';
const ANZUG = 'M964 598Q1030 568 1096 598L1108 698L1104 732L1054 732L1048 710Q1030 716 1012 710L1006 732L956 732L952 698z';
const FRIEDA_CLIPS = `<clipPath id="tk-kopf" clipPathUnits="userSpaceOnUse"><path d="${KOPF}"/></clipPath>
<clipPath id="tk-schwanz" clipPathUnits="userSpaceOnUse"><path d="${SCHWANZ}"/></clipPath>
<clipPath id="tk-anzug" clipPathUnits="userSpaceOnUse"><path d="${ANZUG}"/></clipPath>`;


export const DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="tk-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4550"/><stop offset=".6" stop-color="#123139"/><stop offset="1" stop-color="#0a1d24"/></linearGradient>
<linearGradient id="tk-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4527"/><stop offset="1" stop-color="#26160d"/></linearGradient>
<linearGradient id="tk-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4446"/><stop offset="1" stop-color="#1a2022"/></linearGradient>
<linearGradient id="tk-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e1eaea"/><stop offset=".45" stop-color="#7d9599"/><stop offset="1" stop-color="#34494f"/></linearGradient>
<linearGradient id="tk-steel2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b4c5c7"/><stop offset=".5" stop-color="#6a8287"/><stop offset="1" stop-color="#30444a"/></linearGradient>
<linearGradient id="tk-steel-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d757b"/><stop offset="1" stop-color="#1c2d33"/></linearGradient>
<linearGradient id="tk-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".45" stop-color="#d79b3a"/><stop offset="1" stop-color="#7b4a17"/></linearGradient>
<linearGradient id="tk-brass-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".5" stop-color="#c98a2e"/><stop offset="1" stop-color="#6f4214"/></linearGradient>
<linearGradient id="tk-copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc7a0"/><stop offset=".5" stop-color="#c8693a"/><stop offset="1" stop-color="#6d2d17"/></linearGradient>
<linearGradient id="tk-mint" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c6f3df"/><stop offset=".5" stop-color="#4fa88c"/><stop offset="1" stop-color="#1d5548"/></linearGradient>
<linearGradient id="tk-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0683a"/><stop offset="1" stop-color="#4f2e17"/></linearGradient>
<linearGradient id="tk-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#e4d2a8"/></linearGradient>
<linearGradient id="tk-fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2b8b0"/><stop offset=".55" stop-color="#8a807b"/><stop offset="1" stop-color="#57504e"/></linearGradient>
<linearGradient id="tk-fur-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3f40"/><stop offset="1" stop-color="#231c1d"/></linearGradient>
<linearGradient id="tk-suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ad4a"/><stop offset=".55" stop-color="#d9772b"/><stop offset="1" stop-color="#9c4418"/></linearGradient>
<linearGradient id="tk-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".30"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></linearGradient>
<linearGradient id="tk-laser" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a73" stop-opacity="0"/><stop offset=".08" stop-color="#ff8a73"/><stop offset=".92" stop-color="#ff8a73"/><stop offset="1" stop-color="#ff8a73" stop-opacity="0"/></linearGradient>
<radialGradient id="tk-face" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff8e2"/><stop offset="1" stop-color="#e2c78f"/></radialGradient>
<radialGradient id="tk-door" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#b4c8ca"/><stop offset=".55" stop-color="#58727a"/><stop offset="1" stop-color="#1e3239"/></radialGradient>
<radialGradient id="tk-glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
<radialGradient id="tk-warm" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#e6a650"/><stop offset="1" stop-color="#6e3f16"/></radialGradient>
<radialGradient id="tk-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<radialGradient id="tk-glas" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#4b6970"/><stop offset="1" stop-color="#0d2126"/></radialGradient>
<radialGradient id="tk-lampe-an" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff7de"/><stop offset=".45" stop-color="#ffcf6a"/><stop offset="1" stop-color="#b06d1b"/></radialGradient>
<radialGradient id="tk-lampe-ok" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#effff6"/><stop offset=".45" stop-color="#7dffb8"/><stop offset="1" stop-color="#1f8a5c"/></radialGradient>
${FRIEDA_CLIPS}
<filter id="tk-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="5" dy="8" stdDeviation="6" flood-color="#000" flood-opacity=".5"/></filter>
<filter id="tk-sh-k" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity=".45"/></filter>
<filter id="tk-nebel" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="tk-weich" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
</svg>`;

const f1 = (x) => Math.round(x * 10) / 10;

// Kleiner fester Zufall, damit die Wand bei jedem Laden gleich aussieht
function zufallsFolge(start) {
  let s = start;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

// ---------------------------------------------------------------------------
// Gewölbewand mit Lampe, Lichtkegel, Boden und Vignette

export function wand({ lampe = 320, boden = 'holz', nebel = false, staub = true, seed = 7 } = {}) {
  const r = zufallsFolge(seed);
  let steine = '';
  for (let y = 0, reihe = 0; y < 600; y += 64, reihe++) {
    for (let x = reihe % 2 ? -64 : -128; x < 1260; x += 128) {
      const o = [0.018, 0.03, 0.042, 0.054][Math.floor(r() * 4)];
      steine += `<rect x="${x + 3}" y="${y + 3}" width="122" height="58" rx="5" fill="#fff" fill-opacity="${o}"/><path d="M${x + 6} ${y + 5}h116" stroke="#fff" stroke-opacity=".06" stroke-width="2"/><path d="M${x + 6} ${y + 60}h116" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
    }
  }
  let bodenSvg;
  if (boden === 'stein') {
    bodenSvg = `<rect y="600" width="1200" height="100" fill="url(#tk-stone)"/><path d="M0 602h1200" stroke="#ffd08a" stroke-opacity=".22" stroke-width="3"/>`;
    for (let i = -8; i <= 8; i++) bodenSvg += `<path d="M${600 + i * 90} 602L${600 + i * 190} 700" stroke="#0b0f10" stroke-opacity=".5" stroke-width="2"/>`;
    bodenSvg += '<path d="M0 640h1200M0 676h1200" stroke="#0b0f10" stroke-opacity=".4" stroke-width="2"/>';
  } else {
    bodenSvg = `<rect y="600" width="1200" height="100" fill="url(#tk-floor)"/><path d="M0 602h1200" stroke="#ffd08a" stroke-opacity=".35" stroke-width="4"/>`;
    for (let i = -9; i <= 9; i++) bodenSvg += `<path d="M${600 + i * 85} 602L${600 + i * 170} 700" stroke="#1a0e07" stroke-opacity=".55" stroke-width="3"/>`;
  }
  let staubSvg = '';
  if (staub) {
    for (let i = 0; i < 14; i++) {
      const sx = lampe - 120 + r() * 320;
      const sy = 120 + r() * 420;
      staubSvg += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(1.5 + r() * 2)}" fill="#ffe9b5" fill-opacity="${f1(0.25 + r() * 0.45)}"/>`;
    }
  }
  const nebelSvg = nebel
    ? `<g filter="url(#tk-nebel)" opacity=".55"><ellipse cx="300" cy="560" rx="380" ry="60" fill="#9fc3c6" fill-opacity=".22"/><ellipse cx="900" cy="590" rx="420" ry="70" fill="#9fc3c6" fill-opacity=".18"/><ellipse cx="620" cy="470" rx="300" ry="40" fill="#9fc3c6" fill-opacity=".12"/></g>`
    : '';
  return `<svg class="wand-svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<rect width="1200" height="700" fill="url(#tk-wall)"/>${steine}
<ellipse cx="${lampe + 40}" cy="300" rx="420" ry="300" fill="#ffd98a" fill-opacity=".07"/>
${bodenSvg}
<path d="M${lampe} 0v34" stroke="#071216" stroke-width="6"/>
<path d="M${lampe - 70} 78q70-90 140 0z" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="3"/>
<path d="M${lampe - 52} 62q30-34 58-40" stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="${lampe}" cy="80" rx="62" ry="10" fill="#fff3c9"/>
<path d="M${lampe - 65} 84L${lampe - 300} 700H${lampe + 420}L${lampe + 65} 84z" fill="url(#tk-beam)"/>
<circle cx="${lampe}" cy="92" r="190" fill="url(#tk-glow)"/>
${nebelSvg}${staubSvg}
<rect width="1200" height="700" fill="url(#tk-vig)"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// Zahnräder

function zahnPunkte(cx, cy, R, z) {
  const ri = R * 0.84;
  const step = (Math.PI * 2) / z;
  const pts = [];
  for (let i = 0; i < z; i++) {
    const a = i * step - Math.PI / 2;
    for (const [rad, d] of [[ri, -0.3], [R, -0.17], [R, 0.17], [ri, 0.3]]) {
      pts.push(`${f1(cx + Math.cos(a + d * step) * rad)},${f1(cy + Math.sin(a + d * step) * rad)}`);
    }
  }
  return pts.join(' ');
}

const MATERIAL = { messing: 'tk-brass', kupfer: 'tk-copper', stahl: 'tk-steel', mint: 'tk-mint' };

// Ein Zahnrad als <g> um (cx, cy)
export function zahnradG({ cx = 0, cy = 0, r = 50, zaehne, wert = '', material = 'messing', schrift } = {}) {
  const z = zaehne || Math.max(9, Math.round(r / 4.4));
  const mat = MATERIAL[material] || material;
  const fs = schrift || r * 0.62;
  const ring = r * 0.7;
  const flaeche = r * 0.52;
  const glanzR = r * 0.78;
  return `<g class="rad-g">
<g filter="url(#tk-sh)"><polygon points="${zahnPunkte(cx, cy, r, z)}" fill="url(#${mat})" stroke="#3a2412" stroke-width="${f1(Math.max(1.5, r / 22))}" stroke-linejoin="round"/></g>
<circle cx="${cx}" cy="${cy}" r="${f1(ring)}" fill="none" stroke="#3a2412" stroke-opacity=".35" stroke-width="${f1(r * 0.09)}"/>
<path d="M${f1(cx - glanzR * 0.98)} ${f1(cy - glanzR * 0.15)}A${f1(glanzR)} ${f1(glanzR)} 0 0 1 ${f1(cx + glanzR * 0.22)} ${f1(cy - glanzR * 0.97)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${f1(r * 0.075)}" stroke-linecap="round"/>
${wert !== '' ? `<circle cx="${cx}" cy="${cy}" r="${f1(flaeche)}" fill="url(#tk-face)" stroke="#3a2412" stroke-width="${f1(Math.max(1.5, r / 22))}"/>
<text x="${cx}" y="${f1(cy + fs * 0.35)}" font-size="${f1(fs)}" class="rad-zahl" text-anchor="middle" fill="#2b1a0e">${wert}</text>`
    : `<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.2)}" fill="#14262c" stroke="#3a2412" stroke-width="2"/><circle cx="${f1(cx - r * 0.06)}" cy="${f1(cy - r * 0.06)}" r="${f1(r * 0.06)}" fill="#fff" fill-opacity=".35"/>`}
</g>`;
}

export const RADGROESSE = { 2: 30, 3: 33, 4: 34, 5: 36, 6: 37, 7: 39, 9: 40, 11: 42, 13: 44 };
export const RADMATERIAL = { 2: 'messing', 3: 'kupfer', 5: 'messing', 7: 'mint', 11: 'kupfer', 13: 'messing', 4: 'stahl', 6: 'stahl', 9: 'stahl' };

export function zahnradSvg(wert, { groesse, material } = {}) {
  const r = groesse || RADGROESSE[wert] || 36;
  const pad = r * 0.38;
  const s = r * 2 + pad * 2;
  return `<svg class="rad-svg" viewBox="${f1(-r - pad)} ${f1(-r - pad)} ${f1(s)} ${f1(s)}" aria-hidden="true" focusable="false">${zahnradG({ r, wert, material: material || RADMATERIAL[wert] || 'messing', zaehne: 8 + Math.min(wert, 13) })}</svg>`;
}

// ---------------------------------------------------------------------------
// Frieda Falz, Waschbärin und Tresortechnikerin. Fünf Haltungen aus denselben Bauteilen:
// wartet, denkt, zeigt, freut, erschrickt

// Bauplan: Schwanz hinter dem Körper, Overall mit Ärmeln, Kopf darüber.
// Jeder Arm hat Schulter (s), Ellbogen (e) und Pfote (h). Der Unterarm kommt aus dem Ärmel,
// die Pfote liegt immer obenauf. Streifen, Stirnband und Schattierungen sind auf ihre Form beschnitten.

const UMRISS = '#2a2020';
const SL = [972, 616];
const SR = [1088, 616];
const HAENGT_L = { s: SL, e: [948, 662], h: [958, 702] };
const HAENGT_R = { s: SR, e: [1112, 662], h: [1102, 702] };

const HALTUNG = {
  wartet: { hinten: [{ s: SL, e: [930, 642], h: [906, 604], rad: true }, HAENGT_R], augen: 'offen', mund: 'laecheln' },
  denkt: { hinten: [HAENGT_R], vorne: [{ s: SL, e: [956, 670], h: [1002, 594] }], augen: 'oben', mund: 'flach' },
  zeigt: { hinten: [{ s: SL, e: [928, 614], h: [886, 600], finger: true }, HAENGT_R], augen: 'links', mund: 'laecheln' },
  freut: { hinten: [{ s: SL, e: [926, 592], h: [904, 542] }, { s: SR, e: [1134, 592], h: [1156, 542] }], augen: 'froh', mund: 'offen' },
  erschrickt: { vorne: [{ s: SL, e: [928, 604], h: [950, 548] }, { s: SR, e: [1132, 604], h: [1110, 548] }], augen: 'gross', mund: 'o', ohren: 'flach' },
  kopf: { hinten: [HAENGT_L, HAENGT_R], augen: 'offen', mund: 'laecheln' },
};

const p = (a, b, t) => [f1(a[0] + (b[0] - a[0]) * t), f1(a[1] + (b[1] - a[1]) * t)];
const linie = (a, b, farbe, breite, extra = '') => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" fill="none"${extra}/>`;

function armSvg({ s, e, h, finger, rad }, links) {
  const dx = e[0] - s[0];
  const dy = e[1] - s[1];
  const len = Math.hypot(dx, dy) || 1;
  // Normale zur Seite oben links (Licht), für Glanz und Schatten auf dem Ärmel
  let nx = -dy / len;
  let ny = dx / len;
  if (nx + ny > 0) { nx = -nx; ny = -ny; }
  const off = (pt, k) => [f1(pt[0] + nx * k), f1(pt[1] + ny * k)];
  const aermel = links ? '#e8913a' : '#cf6f2a';
  let o = '';
  // Unterarm (Fell)
  o += linie(e, h, UMRISS, 27) + linie(e, h, '#8d837e', 20);
  const ex = h[0] - e[0];
  const ey = h[1] - e[1];
  const ul = Math.hypot(ex, ey) || 1;
  let ux = -ey / ul;
  let uy = ex / ul;
  if (ux + uy > 0) { ux = -ux; uy = -uy; }
  o += linie([f1(e[0] + ux * 5), f1(e[1] + uy * 5)], [f1(h[0] + ux * 5 - ex * 0.25), f1(h[1] + uy * 5 - ey * 0.25)], '#c2b8b0', 4, ' stroke-opacity=".7"');
  if (rad) o += zahnradG({ cx: h[0] - 4, cy: h[1] - 30, r: 24, wert: 5, zaehne: 11, material: 'messing' });
  // Ärmel bis zum Ellbogen, mit dunklerem Aufschlag
  o += linie(s, e, UMRISS, 37) + linie(s, e, aermel, 30);
  o += linie(off(s, -7), off(e, -7), '#8a3a12', 7, ' stroke-opacity=".35"');
  o += linie(off(p(s, e, 0.12), 8), off(p(s, e, 0.62), 8), '#ffd8a0', 4, ' stroke-opacity=".6"');
  o += linie(p(s, e, 0.86), e, '#a9501b', 30);
  o += linie(off(p(s, e, 0.86), 15), off(p(s, e, 0.86), -15), UMRISS, 2.5, ' stroke-opacity=".55"');
  // Zeigefinger
  if (finger) {
    const w = Math.atan2(ey, ex) * 180 / Math.PI;
    const fx = f1(h[0] + (ex / ul) * 17);
    const fy = f1(h[1] + (ey / ul) * 17);
    o += `<ellipse cx="${fx}" cy="${fy}" rx="12" ry="6.5" transform="rotate(${f1(w)} ${fx} ${fy})" fill="#3b3031" stroke="${UMRISS}" stroke-width="3"/>`;
  }
  // Pfote
  o += `<circle cx="${h[0]}" cy="${h[1]}" r="14" fill="#3b3031" stroke="${UMRISS}" stroke-width="3.5"/><path d="M${h[0] - 8} ${h[1] - 5}q4-5 10-5" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return o;
}

function arme(liste = []) {
  return liste.map((a) => armSvg(a, a.s === SL)).join('');
}

function augenSvg(art) {
  if (art === 'froh') {
    return '<path d="M968 510q17-18 34 0M1058 510q17-18 34 0" stroke="#f4ebe0" stroke-width="6" fill="none" stroke-linecap="round"/>';
  }
  const off = { offen: [-5, -1], oben: [-4, -7], links: [-8, 0], gross: [0, 0] }[art] || [-5, -1];
  const rw = art === 'gross' ? 21 : 19;
  const rp = art === 'gross' ? 6.5 : 11;
  let s = '';
  for (const x of [985, 1075]) {
    s += `<circle cx="${x}" cy="506" r="${rw}" fill="#fff"/><circle cx="${x + off[0]}" cy="${506 + off[1]}" r="${rp}" fill="#1a3a40"/><circle cx="${x + off[0] - 4}" cy="${506 + off[1] - 5}" r="${art === 'gross' ? 2.5 : 4.5}" fill="#fff"/>`;
  }
  if (art === 'oben') s += '<path d="M964 478q20-10 40-2M1056 476q20-8 40 2" stroke="#2a2020" stroke-width="5" fill="none" stroke-linecap="round"/>';
  return s;
}

function mundSvg(art) {
  switch (art) {
    case 'offen': return '<path d="M1010 556q20 28 40 0z" fill="#5a2320" stroke="#33292b" stroke-width="3" stroke-linejoin="round"/><path d="M1018 566q12 8 24 0" fill="#d9706a"/>';
    case 'o': return '<ellipse cx="1030" cy="564" rx="8" ry="10" fill="#3b1d1c" stroke="#33292b" stroke-width="2"/>';
    case 'flach': return '<path d="M1018 560q12 3 24-2" stroke="#33292b" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    default: return '<path d="M1030 548v7q-10 13-23 4M1030 555q10 13 23 4" stroke="#33292b" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  }
}

export function frieda(haltung = 'wartet', { titel } = {}) {
  const h = HALTUNG[haltung] || HALTUNG.wartet;
  const ohren = h.ohren === 'flach'
    ? '<path d="M948 452l-34-46 52 14zM1112 452l34-46-52 14z" fill="url(#tk-fur)"/><path d="M944 436l-14-20 22 7zM1116 436l14-20-22 7z" fill="#f0c9b4" stroke="none"/>'
    : '<path d="M955 446l-14-60 50 28zM1105 446l14-60-50 28z" fill="url(#tk-fur)"/><path d="M956 424l-5-24 22 13zM1104 424l5-24-22 13z" fill="#f0c9b4" stroke="none"/>';
  return `<svg class="frieda" viewBox="846 364 360 396" role="img" aria-label="${titel || 'Frieda Falz'}" focusable="false">
<ellipse cx="1030" cy="746" rx="128" ry="14" fill="#000" fill-opacity=".45"/>
<g stroke-linejoin="round" stroke-linecap="round">
<g filter="url(#tk-sh)"><path d="${SCHWANZ}" fill="url(#tk-fur)"/></g>
<g clip-path="url(#tk-schwanz)" fill="#352c2d">
<path d="M1100 500H1210V552L1100 570z"/>
<path d="M1100 592L1210 574V594L1100 612z"/>
<path d="M1100 634L1210 628V648L1100 654z"/>
<path d="M1100 676L1210 688V708L1100 698z"/>
<path d="M1140 560C1154 590 1156 620 1140 644" stroke="#fff" stroke-opacity=".1" stroke-width="5" fill="none"/>
<path d="M1196 560V720H1150C1178 690 1186 640 1176 590z" fill="#000" fill-opacity=".14"/>
</g>
<path d="${SCHWANZ}" fill="none" stroke="${UMRISS}" stroke-width="3.5"/>
<g filter="url(#tk-sh-k)"><path d="${ANZUG}" fill="url(#tk-suit)"/></g>
<g clip-path="url(#tk-anzug)">
<path d="M1066 560H1130V760H1050Q1072 660 1066 560z" fill="#6d2a0c" fill-opacity=".28"/>
<path d="M966 606Q996 590 1026 586" stroke="#ffe0b0" stroke-opacity=".55" stroke-width="5" fill="none"/>
<path d="M1030 596V664" stroke="#9c4418" stroke-width="2.5" stroke-dasharray="3 4"/>
<rect x="940" y="664" width="180" height="13" fill="#8a3d14"/>
<path d="M940 666H1120" stroke="#e0965a" stroke-opacity=".5" stroke-width="2"/>
<path d="M956 720H1008M1052 720H1106" stroke="#9c4418" stroke-width="3"/>
<path d="M1030 712V732" stroke="#7a3410" stroke-width="3"/>
</g>
<rect x="1018" y="661" width="24" height="19" rx="3" fill="url(#tk-brass)" stroke="${UMRISS}" stroke-width="2.5"/><rect x="1025" y="667" width="10" height="7" rx="1.5" fill="#8a3d14"/>
<g transform="rotate(-9 1014 600)"><rect x="1006" y="584" width="15" height="40" rx="5" fill="#e25b45" stroke="${UMRISS}" stroke-width="3"/><path d="M1010 590v26" stroke="#ffb3a5" stroke-opacity=".7" stroke-width="2.5"/></g>
<g transform="rotate(10 1046 600)"><path d="M1040 590l6-14 6 14z" fill="#f2d7a4" stroke="${UMRISS}" stroke-width="2.5"/><path d="M1044.5 580l1.5-4 1.5 4z" fill="#33292b"/><rect x="1040" y="590" width="12" height="36" fill="#f2c14e" stroke="${UMRISS}" stroke-width="2.5"/><path d="M1046 592v30" stroke="#c9952b" stroke-width="2"/></g>
<g filter="url(#tk-sh-k)"><rect x="994" y="610" width="72" height="46" rx="8" fill="#d77a2c" stroke="${UMRISS}" stroke-width="3"/></g>
<path d="M997 622H1063" stroke="#9c4418" stroke-width="3"/>
<path d="M998 613H1062" stroke="#ffd29a" stroke-opacity=".6" stroke-width="2"/>
<rect x="1001" y="627" width="58" height="23" rx="5" fill="none" stroke="#ffd08a" stroke-width="2" stroke-dasharray="5 4"/>
<path d="M${ANZUG.slice(1)}" fill="none" stroke="${UMRISS}" stroke-width="3.5"/>
<path d="M950 742C950 728 1006 728 1008 742C1006 750 952 750 950 742zM1052 742C1054 728 1110 728 1110 742C1108 750 1054 750 1052 742z" fill="#3b3031" stroke="${UMRISS}" stroke-width="3.5"/>
<path d="M968 735v8M984 733v10M1076 733v10M1092 735v8" stroke="#5a4b4c" stroke-width="2.5"/>
${arme(h.hinten)}
<g stroke="${UMRISS}" stroke-width="3.5">${ohren}</g>
<path d="${KOPF}" fill="url(#tk-fur)"/>
<g clip-path="url(#tk-kopf)">
<path d="M948 452q30-44 82-46" stroke="#fff" stroke-opacity=".3" stroke-width="6" fill="none"/>
<path d="M1030 412C1018 445 1006 470 948 470c-10 0-14 14-10 26 20-6 50-8 76 4l16 10 16-10c26-12 56-10 76-4 4-12 0-26-10-26-58 0-70-25-82-58z" fill="#f4ebe0"/>
<path d="M940 500c14-28 62-30 82-6 2 26-20 44-48 42-20-2-34-16-34-36zM1120 500c-14-28-62-30-82-6-2 26 20 44 48 42 20-2 34-16 34-36z" fill="#33292b"/>
<path d="M985 545q45-34 90 0-8 34-45 36-37-2-45-36z" fill="#f4ebe0"/>
<path d="M900 380H1160V600H900ZM922 478C922 415 967 392 1022 392S1122 415 1122 478C1122 535 1072 572 1022 572S922 535 922 478z" fill="#000" fill-opacity=".13" fill-rule="evenodd"/>
<path d="M900 450Q1030 384 1160 450L1160 476Q1030 410 900 476z" fill="#1c5a5f"/>
<path d="M900 450Q1030 384 1160 450" stroke="#7fc2c4" stroke-opacity=".5" stroke-width="3" fill="none"/>
<path d="M900 476Q1030 410 1160 476" stroke="#0e2d31" stroke-width="3" fill="none"/>
<path d="M1096 430Q1122 440 1140 458L1140 470Q1120 452 1096 446z" fill="#000" fill-opacity=".18"/>
</g>
<path d="${KOPF}" fill="none" stroke="${UMRISS}" stroke-width="3.5"/>
</g>
${augenSvg(h.augen)}
<path d="M1016 532q14-9 28 0-3 15-14 16-11-1-14-16z" fill="#1d1517"/><path d="M1022 534q6-3 10-1" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>
${mundSvg(h.mund)}
<g stroke="#e9e0d4" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"><path d="M990 552l-30 4M990 558l-28 10M1070 552l30 4M1070 558l28 10"/></g>
<circle cx="1030" cy="430" r="42" fill="url(#tk-glow)"/>
<rect x="1012" y="416" width="36" height="24" rx="6" fill="url(#tk-steel-d)" stroke="${UMRISS}" stroke-width="2.5"/>
<circle cx="1030" cy="428" r="19" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="3"/><circle cx="1030" cy="428" r="12" fill="#fffbe6"/><circle cx="1026" cy="424" r="4" fill="#fff"/>
<g stroke-linejoin="round">${arme(h.vorne)}</g>
</svg>`;
}

// ---------------------------------------------------------------------------
// Funde hinter den Schließfächern

const FUND_SVG = {
  uhr: `<path d="M32 6a6 6 0 0 1 6 6" stroke="url(#tk-brass)" stroke-width="3" fill="none"/><circle cx="32" cy="9" r="5" fill="none" stroke="url(#tk-brass)" stroke-width="3"/>
<g filter="url(#tk-sh-k)"><circle cx="32" cy="36" r="21" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2"/></g>
<circle cx="32" cy="36" r="16" fill="url(#tk-face)" stroke="#7b4a17" stroke-width="1.5"/>
<g stroke="#2b1a0e" stroke-width="1.5" stroke-linecap="round"><path d="M32 22v3M32 47v3M18 36h3M43 36h3"/><path d="M32 36V27M32 36l6 4" stroke-width="2.2"/></g>
<path d="M16 28a18 18 0 0 1 10-9" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  marke: `<g filter="url(#tk-sh-k)"><path d="M12 12h40v40H12z" fill="#f3e6c6" stroke="#b79a64" stroke-width="1.5" stroke-dasharray="3 2"/></g>
<rect x="17" y="17" width="30" height="24" fill="url(#tk-copper)"/><path d="M20 38l8-10 6 6 4-4 7 8z" fill="#5b2412" fill-opacity=".6"/><circle cx="40" cy="23" r="3" fill="#ffe7c8"/>
<path d="M18 46h28" stroke="#6d4c2a" stroke-width="2"/><circle cx="46" cy="16" r="9" fill="none" stroke="#3b3031" stroke-opacity=".5" stroke-width="1.5"/>`,
  schluessel: `<g filter="url(#tk-sh-k)"><circle cx="20" cy="32" r="12" fill="none" stroke="url(#tk-brass)" stroke-width="6"/><path d="M31 32h26M48 32v9M55 32v7" stroke="url(#tk-brass)" stroke-width="6" stroke-linecap="square"/></g>
<path d="M11 27a10 10 0 0 1 7-6" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  muenze: `<g filter="url(#tk-sh-k)"><circle cx="32" cy="32" r="22" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2"/></g>
<circle cx="32" cy="32" r="17" fill="none" stroke="#7b4a17" stroke-width="1.5" stroke-dasharray="2 2.5"/>
<text x="32" y="40" text-anchor="middle" font-size="22" class="rad-zahl" fill="#7b4a17">P</text>
<path d="M15 26a18 18 0 0 1 11-10" stroke="#fff" stroke-opacity=".65" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  orden: `<path d="M22 4h20l-4 22h-12z" fill="#1c5a5f"/><path d="M30 4h4l-1 22h-2z" fill="url(#tk-copper)"/>
<g filter="url(#tk-sh-k)"><path d="M32 24l6 6 8-1-2 8 5 6-8 2-2 8-7-4-7 4-2-8-8-2 5-6-2-8 8 1z" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="1.5" stroke-linejoin="round"/></g>
<circle cx="32" cy="40" r="7" fill="url(#tk-face)" stroke="#7b4a17" stroke-width="1.2"/>`,
  brief: `<g filter="url(#tk-sh-k)"><rect x="8" y="16" width="48" height="32" rx="2" fill="url(#tk-paper)" stroke="#a88c58" stroke-width="1.5"/></g>
<path d="M8 17l24 18 24-18" fill="none" stroke="#a88c58" stroke-width="1.5"/>
<circle cx="32" cy="35" r="7" fill="url(#tk-copper)" stroke="#5b2412" stroke-width="1.2"/><path d="M29 35h6M32 32v6" stroke="#5b2412" stroke-width="1.5"/>`,
  brille: `<g filter="url(#tk-sh-k)" fill="none" stroke="url(#tk-brass)" stroke-width="3"><circle cx="20" cy="34" r="10"/><circle cx="44" cy="34" r="10"/><path d="M30 33q2-3 4 0M10 32L4 26M54 32l6-6"/></g>
<circle cx="20" cy="34" r="8.5" fill="#cfe6e6" fill-opacity=".22"/><circle cx="44" cy="34" r="8.5" fill="#cfe6e6" fill-opacity=".22"/>
<path d="M15 30l4-3M39 30l4-3" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
  fueller: `<g filter="url(#tk-sh-k)" transform="rotate(-35 32 32)"><rect x="8" y="27" width="34" height="10" rx="4" fill="#1c5a5f" stroke="#0e2d31" stroke-width="1.5"/><rect x="26" y="27" width="4" height="10" fill="url(#tk-brass)"/><path d="M42 28l12 4-12 4z" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="1.2"/><path d="M12 29h22" stroke="#7fc2c4" stroke-opacity=".6" stroke-width="1.5"/></g>`,
};

export function fund(name) {
  return `<svg class="fund-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${FUND_SVG[name] || ''}</svg>`;
}

// ---------------------------------------------------------------------------
// Runde Tresortür für den Haupttresor. Rahmen und Tür getrennt, damit die Tür aufschwingen kann.

export function tresorRahmen() {
  let riegelLoecher = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    riegelLoecher += `<circle cx="${f1(300 + Math.cos(a) * 262)}" cy="${f1(300 + Math.sin(a) * 262)}" r="7" fill="#0a161a"/>`;
  }
  return `<svg class="tresor-rahmen" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
<ellipse cx="300" cy="590" rx="250" ry="14" fill="#000" fill-opacity=".45"/>
<g filter="url(#tk-sh)"><circle cx="300" cy="300" r="290" fill="url(#tk-steel2)" stroke="#0d1b20" stroke-width="6"/></g>
<path d="M60 190A260 260 0 0 1 220 32" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="300" cy="300" r="256" fill="#0a161a"/>
<circle cx="300" cy="300" r="250" fill="url(#tk-warm)"/>
<g class="codebuch">
<ellipse cx="300" cy="420" rx="120" ry="18" fill="#3a1d08" fill-opacity=".5"/>
<g filter="url(#tk-sh)"><path d="M196 330l104-26 104 26v86l-104 18-104-18z" fill="#5b2412"/><path d="M204 332l96-22v118l-96-16z" fill="url(#tk-paper)"/><path d="M396 332l-96-22v118l96-16z" fill="#efe2c2"/></g>
<path d="M216 350l70-14M216 366l70-14M216 382l52-10M314 336l70 14M314 352l70 14M314 368l52 10" stroke="#8a6a3c" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="342" cy="398" r="16" fill="none" stroke="#7b4a17" stroke-width="2.5"/><text x="342" y="404" font-size="16" text-anchor="middle" class="rad-zahl" fill="#7b4a17">7</text>
</g>
${riegelLoecher}
</svg>`;
}

export function tresorTuer() {
  let riegel = '';
  let nieten = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    riegel += `<line x1="${f1(300 + c * 236)}" y1="${f1(300 + s * 236)}" x2="${f1(300 + c * 264)}" y2="${f1(300 + s * 264)}" stroke="url(#tk-steel)" stroke-width="12" stroke-linecap="round"/>`;
    nieten += `<circle cx="${f1(300 + c * 218)}" cy="${f1(300 + s * 218)}" r="8" fill="url(#tk-brass)" stroke="#2b1a0e" stroke-width="2"/><circle cx="${f1(297 + c * 218)}" cy="${f1(297 + s * 218)}" r="2.4" fill="#fff" fill-opacity=".8"/>`;
  }
  let speichen = '';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = 300 + Math.cos(a) * 92;
    const y = 300 + Math.sin(a) * 92;
    speichen += `<line x1="300" y1="300" x2="${f1(x)}" y2="${f1(y)}" stroke="url(#tk-brass)" stroke-width="13" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2.5"/><circle cx="${f1(x - 4)}" cy="${f1(y - 4)}" r="3.5" fill="#fff" fill-opacity=".7"/>`;
  }
  return `<svg class="tresor-tuer" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
<g class="riegel">${riegel}</g>
<g filter="url(#tk-sh)"><circle cx="300" cy="300" r="246" fill="url(#tk-door)" stroke="#dfeaea" stroke-opacity=".5" stroke-width="3"/></g>
${nieten}
<circle cx="300" cy="300" r="196" fill="none" stroke="#0f1f25" stroke-opacity=".55" stroke-width="10"/>
<circle cx="300" cy="300" r="189" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>
<path d="M112 178A226 226 0 0 1 260 79" stroke="#fff" stroke-opacity=".5" stroke-width="9" fill="none" stroke-linecap="round"/>
<g class="rad-griff" filter="url(#tk-sh)">${speichen}<circle cx="300" cy="300" r="34" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="3"/><circle cx="300" cy="300" r="18" fill="url(#tk-steel-d)"/><circle cx="292" cy="292" r="6" fill="#fff" fill-opacity=".55"/></g>
<rect x="476" y="250" width="50" height="100" rx="10" fill="url(#tk-steel)" stroke="#14252b" stroke-width="4" filter="url(#tk-sh-k)"/>
<rect x="470" y="268" width="26" height="22" rx="5" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2.5"/><rect x="470" y="310" width="26" height="22" rx="5" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2.5"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// Kleine Bilder für das Bankhaus im Querschnitt (je Stockwerk)

export function etagenBild(nr) {
  const w = 'viewBox="0 0 200 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"';
  const boden = '<rect y="96" width="200" height="14" fill="url(#tk-floor)"/><path d="M0 97h200" stroke="#ffd08a" stroke-opacity=".3" stroke-width="2"/>';
  if (nr === 1) {
    let f = '';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 30 + c * 36;
      const y = 22 + r * 36;
      f += `<rect x="${x}" y="${y}" width="32" height="32" rx="3" fill="url(#tk-steel)" stroke="#1b2e34" stroke-width="1.5"/><rect x="${x + 7}" y="${y + 5}" width="18" height="8" rx="1.5" fill="#f7e8c0"/><circle cx="${x + 9}" cy="${y + 23}" r="2.6" fill="#21363d"/><circle cx="${x + 16}" cy="${y + 23}" r="2.6" fill="#21363d"/><circle cx="${x + 23}" cy="${y + 23}" r="2.6" fill="#21363d"/>`;
    }
    return `<svg ${w}>${boden}<g filter="url(#tk-sh-k)"><rect x="24" y="16" width="152" height="80" rx="5" fill="url(#tk-steel2)"/></g>${f}</svg>`;
  }
  if (nr === 2) {
    let ziff = '';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ziff += `<circle cx="${f1(100 + Math.cos(a) * 32)}" cy="${f1(56 + Math.sin(a) * 32)}" r="3" fill="#f7e8c0"/>`;
    }
    return `<svg ${w}>${boden}<g filter="url(#tk-sh-k)"><rect x="52" y="10" width="96" height="88" rx="8" fill="url(#tk-steel2)"/><circle cx="100" cy="56" r="40" fill="url(#tk-door)" stroke="#14252b" stroke-width="2"/></g>${ziff}${zahnradG({ cx: 100, cy: 56, r: 20, zaehne: 18, material: 'messing' })}<path d="M100 22v12" stroke="url(#tk-brass)" stroke-width="5" stroke-linecap="round"/></svg>`;
  }
  if (nr === 3) {
    let p = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) p += `<rect x="${22 + c * 27}" y="${42 + r * 18}" width="24" height="15" rx="2" fill="url(#tk-stone)" stroke="#0b0f10" stroke-width="1"/>`;
    return `<svg ${w}><rect y="40" width="200" height="70" fill="#151b1d"/>${p}<rect x="6" y="46" width="12" height="40" rx="2" fill="url(#tk-brass)"/><rect x="182" y="46" width="12" height="40" rx="2" fill="url(#tk-brass)"/><path d="M18 60H182M18 78H182" stroke="#ff8a73" stroke-opacity=".55" stroke-width="1.5"/><g filter="url(#tk-nebel)" opacity=".5"><ellipse cx="100" cy="92" rx="90" ry="10" fill="#9fc3c6" fill-opacity=".35"/></g></svg>`;
  }
  if (nr === 4) {
    return `<svg ${w}>${boden}<g filter="url(#tk-sh-k)"><rect x="40" y="12" width="120" height="86" rx="6" fill="url(#tk-steel-d)"/></g>
${zahnradG({ cx: 78, cy: 50, r: 22, zaehne: 14, material: 'messing' })}${zahnradG({ cx: 116, cy: 42, r: 17, zaehne: 11, material: 'kupfer' })}${zahnradG({ cx: 122, cy: 76, r: 14, zaehne: 10, material: 'mint' })}</svg>`;
  }
  // 5: runde Tür
  let n = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    n += `<circle cx="${f1(100 + Math.cos(a) * 36)}" cy="${f1(54 + Math.sin(a) * 36)}" r="2.6" fill="url(#tk-brass)"/>`;
  }
  return `<svg ${w}>${boden}<g filter="url(#tk-sh-k)"><circle cx="100" cy="54" r="46" fill="url(#tk-steel2)" stroke="#0d1b20" stroke-width="2"/></g><circle cx="100" cy="54" r="40" fill="url(#tk-door)"/>${n}<g stroke="url(#tk-brass)" stroke-width="4" stroke-linecap="round"><path d="M100 54l0-18M100 54l15 9M100 54l-15 9"/></g><circle cx="100" cy="54" r="6" fill="url(#tk-brass)"/></svg>`;
}

// Dach des Bankhauses mit Messingschild
export function dach() {
  let saeulen = '';
  return `<svg class="dach-svg" viewBox="0 0 480 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
<path d="M20 110L240 18L460 110z" fill="url(#tk-steel-d)" stroke="#0d1b20" stroke-width="3"/>
<path d="M44 104L240 28L436 104" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>
<path d="M30 106L240 20" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
<rect x="8" y="106" width="464" height="14" rx="2" fill="url(#tk-steel2)" stroke="#0d1b20" stroke-width="2"/>
<g filter="url(#tk-sh-k)"><rect x="160" y="64" width="160" height="34" rx="5" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2"/></g>
<text x="240" y="87" text-anchor="middle" font-size="17" class="schild-text" fill="#2b1a0e">Bankhaus Primus</text>
<circle cx="240" cy="44" r="10" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2"/>${saeulen}
</svg>`;
}
