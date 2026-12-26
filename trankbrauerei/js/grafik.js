// Gegenstände der Spielwelt als SVG, nach den freigegebenen Vektorgrafiken.
// Regeln: Licht von oben links, ein weicher Schatten unter der Standfläche, alles auf seine Form begrenzt (clipPath),
// Striche und Füllstände werden aus dem Bruch berechnet.
export { DEFS, VERLAEUFE } from './farben.js';

const K = '#2a1a17';
const T = '#2b1a0e';
let zaehler = 0;
export const uid = () => `tb${++zaehler}`;
const r1 = (x) => Math.round(x * 10) / 10;

const weg = (d, fill, sw = 4, mehr = '') => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${mehr}/>`;
const linie = (d, farbe, sw, mehr = '') => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${mehr}/>`;
const oval = (cx, cy, rx, ry, fill, sw = 0, farbe = K, mehr = '') => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${rx}" ry="${ry}" fill="${fill}"${sw ? ` stroke="${farbe}" stroke-width="${sw}"` : ''} ${mehr}/>`;
const eck = (x, y, w, h, rx, fill, sw = 0, farbe = K, mehr = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${farbe}" stroke-width="${sw}"` : ''} ${mehr}/>`;
const schatten = (cx, cy, rx, ry) => oval(cx, cy, rx, ry, 'url(#tb-shd)');
const blase = (x, y, r) => `<g class="blase">${oval(x, y, r, r, '#fff', 1.5, '#fff', 'fill-opacity=".22" stroke-opacity=".9"')}${oval(x - r * 0.32, y - r * 0.36, r1(r * 0.24), r1(r * 0.24), '#fff')}</g>`;

const SCHRIFT = 'font-family="Verdana, Arial, sans-serif" font-weight="700" text-anchor="middle"';
const zahl = (x, y, t, g, fill = T) => `<text x="${x}" y="${r1(y + g * 0.36)}" font-size="${g}" ${SCHRIFT} fill="${fill}">${t}</text>`;
// Bruch mit waagerechtem Strich, Mitte des Strichs bei (x, y)
export function bruchSvg(x, y, z, n, g, fill = T) {
  const breit = Math.max(String(z).length, String(n).length) * g * 0.36 + g * 0.16;
  return zahl(x, y - g * 0.62, z, g, fill) + `<path d="M${r1(x - breit)} ${r1(y)}H${r1(x + breit)}" stroke="${fill}" stroke-width="${r1(g * 0.12)}" stroke-linecap="round"/>` + zahl(x, y + g * 0.68, n, g, fill);
}

export const svg = (vb, inhalt, mehr = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${mehr}>${inhalt}</svg>`;

export const FARBEN = {
  vio: { oben: '#ecd0ff', mitte: '#9a4fdc' },
  blu: { oben: '#d3f5ff', mitte: '#3aa6dc' },
  org: { oben: '#fff0bf', mitte: '#ff9838' },
  grn: { oben: '#dcffb8', mitte: '#55c25f' },
};

// ---------- Kessel mit Schauglas (600 × 630, steht bei y = 606)

const BAUCH = 'M112 215C78 330 112 462 212 500Q300 526 388 500C488 462 522 330 488 215Z';
export const GLAS = { oben: 312, unten: 460 }; // 1 Liter und 0 Liter

function schauglasSkala({ fuell = [0, 1], nenner = 0, max = 1, gross = 21, marke = null }) {
  const H = GLAS.unten - GLAS.oben;
  const y = ([z, n]) => GLAS.unten - (H * z) / (n * max);
  let a = '';
  const teile = nenner * max;
  if (nenner > 1 && teile <= 60) for (let i = 1; i < teile; i++) if (i % nenner) a += `<path d="M304 ${r1(y([i, nenner]))}h${teile > 24 ? 7 : 10}" stroke="${K}" stroke-width="${teile > 24 ? 1.5 : 2.4}" stroke-linecap="round"/>`;
  const zeig = marke || (fuell[0] && !(fuell[0] % fuell[1] === 0) ? fuell : null);
  const my = zeig ? y([Math.min(zeig[0], zeig[1] * max), zeig[1]]) : null;
  const fahne = gross > 28; // schmale Bühne: Bruch steht groß auf einem Fähnchen neben dem Schauglas
  const platz = fahne ? 0 : gross * 1.75;
  for (let i = 0; i <= max; i++) {
    const yi = y([i, 1]);
    a += `<path d="M304 ${r1(yi)}h14" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>`;
    if (my === null || Math.abs(my - yi) >= platz) a += zahl(341, yi, i, Math.min(46, gross * 1.15));
  }
  if (zeig) {
    if (fahne) {
      const fy = Math.min(GLAS.unten - 40, Math.max(GLAS.oben + 30, my));
      return a + linie(`M304 ${r1(my)}H330L384 ${r1(fy)}`, '#7d1f12', 4) + eck(382, r1(fy - 48), 90, 96, 9, 'url(#tb-par)', 3.5) + bruchSvg(427, fy, zeig[0], zeig[1], 38);
    }
    const ty = Math.min(GLAS.unten - gross * 0.85, Math.max(GLAS.oben + gross * 0.75, my));
    a += `<path d="M304 ${r1(my)}h14" stroke="#7d1f12" stroke-width="4" stroke-linecap="round"/>` + bruchSvg(341, ty, zeig[0], zeig[1], gross);
  }
  return a;
}

export function kessel({ fuell = [0, 1], nenner = 0, max = 1, gross = 21, druck = 0, anzeige = true, feuer = true, schaum = 0, dampf = true, marke = null } = {}) {
  const a = uid();
  const bein = weg('M158 452L176 600Q189 609 202 600L228 490Z', 'url(#tb-copH)', 3.5) + linie('M187 588L180 522', '#ffe0c0', 4, 'opacity=".6"');
  const scheit = (x, y) => eck(x, y, 124, 22, 11, 'url(#tb-wood)', 3) + oval(x + 113, y + 11, 9, 9, '#e6b980', 2.5) + oval(x + 113, y + 11, 4.5, 4.5, 'none', 1.5, '#8f5730') + linie(`M${x + 18} ${y + 8}h62M${x + 30} ${y + 15}h50`, '#4b2813', 1.8, 'opacity=".6"');
  const griff = oval(84, 308, 21, 33, 'none', 15) + oval(84, 308, 21, 33, 'none', 9, 'url(#tb-brs)') + linie('M70 288Q63 300 64 312', '#fff8d8', 2.5) + eck(68, 258, 40, 28, 9, 'url(#tb-brs)', 3) + oval(88, 272, 5.5, 5.5, '#7a4b16', 2);
  const nieten = [[495.5, 293.7], [472.4, 303.7], [439.2, 312.2], [401, 318.2], [199, 318.2], [160.8, 312.2], [127.6, 303.7], [104.5, 293.7]].map(([x, y]) => oval(x, y, 6.5, 6.5, 'url(#tb-brs)', 2) + oval(x - 2, y - 2, 1.8, 1.8, '#fff')).join('');
  const schraube = (x, y) => oval(x, y, 4.5, 4.5, '#8a581c', 1.6) + linie(`M${x - 2.4} ${y + 2.4}l4.8 -4.8`, K, 1.5);
  const anteil = Math.min(1, fuell[0] / (fuell[1] * max));
  const spiegel = [[222, 228, 11], [262, 238, 8], [318, 232, 14], [362, 226, 9], [392, 232, 6], [292, 222, 6]].map(([x, y, r]) => `<g class="kochblase">${oval(x, y, r, r, '#b56bee', 2, '#5a2499')}${oval(x - r * 0.3, y - r * 0.35, r1(r * 0.28), r1(r * 0.28), '#fff')}</g>`).join('');
  const damp = (d, w) => linie(d, '#ead7ff', w, 'opacity=".32"') + linie(d, '#fff', r1(w * 0.35), 'opacity=".4"');
  return `<g class="kessel druck-${druck}" data-kessel="">
    ${schatten(304, 606, 190, 15)}
    ${anzeige ? rohr() : ''}
    <g class="k-wackel">
    ${feuer ? oval(300, 590, 120, 20, 'url(#tb-glo)') : ''}
    <g>${bein}</g><g transform="translate(600,0) scale(-1,1)">${bein}</g>
    ${feuer ? `<g class="k-feuer"><path d="M232 586C214 566 226 550 224 530C240 538 246 550 250 558C256 542 266 534 264 516C284 526 290 544 294 552C300 540 310 532 310 514C328 526 332 544 336 554C342 546 352 540 354 526C368 544 378 566 360 586Z" fill="url(#tb-fire)" stroke="#b8380f" stroke-width="3" stroke-linejoin="round"/><path d="M254 586C246 574 254 566 256 556C266 562 270 568 274 574C282 566 286 556 288 546C302 556 304 566 310 574C316 568 322 562 324 554C336 566 342 576 334 586Z" fill="#fff2a8"/></g>` : ''}
    ${scheit(222, 572)}${scheit(254, 583)}
    <clipPath id="${a}b"><path d="${BAUCH}"/></clipPath>
    <path d="${BAUCH}" fill="url(#tb-cop)"/>
    <g clip-path="url(#${a}b)">
      <rect x="80" y="210" width="440" height="320" fill="url(#tb-dellen)"/>
      <path d="M430 232C470 330 450 430 352 506L520 520V215Z" fill="#2a0f08" opacity=".25"/>
      ${linie('M144 292C132 360 150 420 190 456', '#fff2e2', 13, 'opacity=".5"')}${linie('M200 466Q212 474 224 478', '#fff2e2', 9, 'opacity=".4"')}
      ${feuer ? oval(300, 522, 120, 34, 'url(#tb-glo)') : ''}
      <path d="M92 278A208 46 0 0 0 508 278" fill="none" stroke="url(#tb-brsH)" stroke-width="30"/>
      <path d="M92 263A208 46 0 0 0 508 263M92 293A208 46 0 0 0 508 293" fill="none" stroke="${K}" stroke-width="3"/>
      <path d="M92 268A208 46 0 0 0 508 268" fill="none" stroke="#fff6cf" stroke-width="2" opacity=".7"/>
      ${nieten}
    </g>
    <path d="${BAUCH}" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <g>${griff}</g><g transform="translate(600,0) scale(-1,1)">${griff}</g>
    ${oval(300, 215, 200, 46, 'url(#tb-copH)', 5)}
    <path d="M108 213A192 40 0 0 1 300 173.5" fill="none" stroke="#fff3e4" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/>
    ${oval(300, 217, 172, 34, '#2a0f0a', 4)}
    <clipPath id="${a}r"><ellipse cx="300" cy="217" rx="170" ry="32"/></clipPath>
    <g clip-path="url(#${a}r)">
      <path d="M130 217A170 32 0 0 1 470 217L470 226A170 32 0 0 0 130 226Z" fill="#a14d22" opacity=".55"/>
      <g class="k-spiegel" style="transform:translateY(${r1((1 - anteil) * 34 + (anteil ? 0 : 34))}px)">
        ${oval(300, 232, 172, 32, 'url(#tb-vio)')}${oval(300, 236, 146, 24, '#c98bf5', 0, K, 'opacity=".55"')}${oval(258, 234, 52, 8, '#f3dcff', 0, K, 'opacity=".5"')}
        ${spiegel}
      </g>
    </g>
    <g class="k-tropfen" opacity="0">${ueberlauf()}</g>
    ${dampf ? `<g class="k-dampf">${damp('M230 176C206 146 250 124 230 92C220 74 232 58 240 48', 13)}${damp('M302 170C330 138 282 112 306 78C318 58 304 42 298 30', 16)}${damp('M368 178C390 150 352 130 370 100C378 86 372 74 366 66', 11)}</g>` : ''}
    ${eck(234, 282, 136, 206, 16, 'url(#tb-brs)', 4)}${eck(241, 289, 122, 192, 11, 'none', 1.8, '#fff6cf', 'stroke-opacity=".7"')}
    ${schraube(248, 296)}${schraube(248, 474)}${schraube(356, 296)}${schraube(356, 474)}
    <clipPath id="${a}t"><rect x="260" y="299" width="36" height="170" rx="14"/></clipPath>
    ${eck(257, 296, 42, 176, 17, '#17262b', 3)}
    <g clip-path="url(#${a}t)">
      <g class="k-saeule" style="transform:translateY(${r1((1 - anteil) * (GLAS.unten - GLAS.oben) + (anteil ? 0 : 14))}px)">
        <rect x="260" y="${GLAS.oben}" width="36" height="180" fill="url(#tb-vio)"/>${oval(278, GLAS.oben, 18, 4, '#eccbff')}
        ${blase(271, 436, 4)}${blase(285, 404, 3)}${blase(275, 376, 2.6)}${blase(284, 344, 3)}
      </g>
      <path d="M267 306V456" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g class="k-skala">${schauglasSkala({ fuell, nenner, max, gross, marke })}</g>
    <g class="k-deckel"${druck === 2 ? '' : ' style="display:none"'}>${deckel()}</g>
    </g>
    ${anzeige ? `<g transform="translate(470,-109) scale(.74)">${druckanzeige(druck, { stand: false })}</g>` : ''}
    <g class="k-schaum">${schaum ? schaumKrone(schaum) : ''}</g>
  </g>`;
}
// anteil 0 bis 1, auch Zwischenwerte beim Eingießen
export function kesselStand(el, anteil) {
  el.querySelector('.k-spiegel').style.transform = `translateY(${r1((1 - anteil) * 34 + (anteil ? 0 : 34))}px)`;
  el.querySelector('.k-saeule').style.transform = `translateY(${r1((1 - anteil) * (GLAS.unten - GLAS.oben) + (anteil ? 0 : 14))}px)`;
}
const ueberlauf = () => [[150, 232, 86, 26], [196, 244, 52, 20], [418, 240, 74, 26], [456, 228, 44, 18]].map(([x, y, l, w]) => linie(`M${x} ${y}v${l}`, K, w + 8) + linie(`M${x} ${y}v${l}`, '#a861e6', w) + linie(`M${x - w * 0.22} ${y + 12}v${l - 18}`, '#fff', 4, 'opacity=".6"')).join('');
// Kupferrohr vom Kessel zur Druckanzeige
const rohr = () => linie('M452 246C476 214 581 236 581 86', K, 27) + linie('M452 246C476 214 581 236 581 86', 'url(#tb-copH)', 19) + linie('M478 224C520 208 572 216 574 98', '#ffe0c0', 4, 'opacity=".6"') + eck(562, 74, 38, 17, 5, 'url(#tb-brsH)', 3);
function deckel() {
  return `<g transform="rotate(-7 300 190)">${weg('M112 196C130 128 214 98 300 98S470 128 488 196A188 38 0 0 1 112 196Z', 'url(#tb-cop)', 5)}
    ${linie('M146 184C170 142 222 122 272 116', '#fff2e2', 9, 'opacity=".55"')}<path d="M430 128C464 152 480 176 484 200Q450 226 398 230C440 200 446 160 430 128Z" fill="#2a0f08" opacity=".25"/>
    <path d="M114 190A187 38 0 0 0 486 190" fill="none" stroke="url(#tb-brsH)" stroke-width="13"/><path d="M118 182A184 36 0 0 0 482 182" fill="none" stroke="${K}" stroke-width="2.5"/>
    ${eck(284, 80, 32, 22, 6, 'url(#tb-brsH)', 3.5)}${oval(300, 68, 21, 18, 'url(#tb-brs)', 4)}${oval(293, 62, 6, 4, '#fff', 0, K, 'opacity=".8"')}</g>`;
}

// ---------- Schaum. anteil 1 = voller Berg, wird beim Aufräumen von oben weggewischt

const BALLEN = [[350, 98, 44], [402, 140, 58], [300, 150, 54], [350, 196, 80], [262, 232, 66], [436, 236, 66], [190, 268, 50], [502, 272, 48], [300, 300, 58], [375, 302, 60], [230, 318, 46], [480, 306, 42], [445, 314, 48], [160, 322, 30], [530, 322, 30]];
export function schaumKrone(anteil = 1) {
  const n = Math.round(BALLEN.length * anteil);
  const b = BALLEN.slice(BALLEN.length - n);
  const zapfen = anteil > 0.3 ? [[188, 330, 392, 34], [246, 340, 372, 26], [452, 335, 404, 36], [520, 325, 376, 26]] : [];
  const glanz = b.filter((x) => x[2] >= 44).map(([x, y, r]) => { const g = r * 0.72; return `<path d="M${r1(x - g)} ${y}A${r1(g)} ${r1(g)} 0 0 1 ${r1(x - g * 0.35)} ${r1(y - g * 0.94)}" fill="none" stroke="#fff" stroke-width="${r1(3 + r / 22)}" stroke-linecap="round" opacity=".55"/>`; }).join('');
  const bl = [[312, 250, 8], [368, 262, 10], [280, 204, 7], [452, 268, 8], [240, 286, 8], [338, 140, 7]].filter(([, y]) => anteil > 0.95 || y > 340 - 260 * anteil).map(([x, y, r]) => oval(x, y, r, r, '#e9c4ff', 2, '#6d2bb0') + oval(x - r * 0.3, y - r * 0.3, r1(r * 0.28), r1(r * 0.28), '#fff')).join('');
  const tropf = (x, y, w, r) => `<g transform="translate(${x},${y}) rotate(${w})"><path d="M0 ${r1(-1.9 * r)}C${r1(r / 2)} ${-r} ${r} ${r1(-0.4 * r)} ${r} ${r1(r / 10)}A${r} ${r} 0 0 1 ${-r} ${r1(r / 10)}C${-r} ${r1(-0.4 * r)} ${r1(-r / 2)} ${-r} 0 ${r1(-1.9 * r)}Z" fill="#c47cf2" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>${oval(-r * 0.35, 0, r1(r * 0.22), r1(r * 0.4), '#fff')}</g>`;
  const stern = (x, y, r) => `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7}l${r * 0.7} ${r * 0.3}l${-r * 0.7} ${r * 0.3}l${-r * 0.3} ${r * 0.7}l${-r * 0.3} ${-r * 0.7}l${-r * 0.7} ${-r * 0.3}l${r * 0.7} ${-r * 0.3}Z" fill="#ffd955" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const flug = anteil === 1 ? `<g class="spritzer">${tropf(96, 220, -60, 13)}${tropf(130, 130, -40, 10)}${tropf(214, 66, -20, 9)}${tropf(500, 86, 25, 10)}${tropf(76, 300, -80, 8)}${stern(150, 60, 15)}${stern(560, 40, 17)}${stern(52, 392, 12)}</g>` : '';
  return `<g transform="translate(-50,-130)"><g class="schaum-berg">
    ${zapfen.map(([x, y1, y2, w]) => linie(`M${x} ${y1}V${y2}`, K, w + 9)).join('')}${b.map(([x, y, r]) => oval(x, y, r + 4.5, r + 4.5, K)).join('')}
    ${zapfen.map(([x, y1, y2, w]) => `<path d="M${x} ${y1}V${y2 + 0.01}" fill="none" stroke="#a45fe0" stroke-width="${w}" stroke-linecap="round"/>`).join('')}${b.map(([x, y, r]) => oval(x, y, r, r, 'url(#tb-foam)')).join('')}
    ${glanz}${zapfen.map(([x, , y2, w]) => linie(`M${r1(x - w * 0.2)} ${y2 - 16}V${y2}`, '#fff', 4, 'opacity=".6"')).join('')}${bl}</g>${flug}</g>`;
}

// ---------- Trankflasche (Körper 42–158, Boden y = 260). Bis zum Strich 1 gerade Wände.

export const FL = { oben: 100, unten: 252, links: 50, rechts: 150 };
const FORM = [
  { aussen: 'M80 40V60Q42 66 42 92V246Q42 260 56 260H144Q158 260 158 246V92Q158 66 120 60V40Z', innen: [[85, 34], [85, 64], [62, 71], [51, 84], [50, 96], [50, 248], [54, 252], [146, 252], [150, 248], [150, 96], [149, 84], [138, 71], [115, 64], [115, 34]] },
  { aussen: 'M80 40V62L42 88V246Q42 260 56 260H144Q158 260 158 246V88L120 62V40Z', innen: [[85, 34], [85, 66], [50, 92], [50, 248], [54, 252], [146, 252], [150, 248], [150, 92], [115, 66], [115, 34]] },
  { aussen: 'M80 40V70H56Q42 70 42 84V246Q42 260 56 260H144Q158 260 158 246V84Q158 70 144 70H120V40Z', innen: [[85, 34], [85, 77], [58, 77], [50, 85], [50, 248], [54, 252], [146, 252], [150, 248], [150, 85], [142, 77], [115, 77], [115, 34]] },
];
export const flaschenInnen = (form) => FORM[form % 3].innen;

export function anhaenger(z, n, { r = 31, x = 163, y = 64, g = 0, klasse = '' } = {}) {
  const gr = g || r * (Math.max(z, n) > 9 ? 0.6 : 0.66);
  return `<g class="fl-tag ${klasse}">${linie(`M118 54Q136 44 ${x - 2} ${y - r + 6}`, K, 4.5)}${linie(`M118 54Q136 44 ${x - 2} ${y - r + 6}`, '#d9b378', 2)}
    <g class="tag-scheibe">${oval(x, y, r, r, 'url(#tb-par)', 3, '#7a4b16')}${oval(x, y, r - 4.5, r - 4.5, 'none', 1.3, '#b98a4a', 'stroke-dasharray="3 3"')}${oval(x, y - r + 4.6, 2.3, 2.3, '#7a4b16')}
    <g class="tag-bruch">${bruchSvg(x, y + 2.5, z, n, gr)}</g></g></g>`;
}

export function flasche({ z = 1, n = 2, menge = null, farbe = 'vio', form = 0, tag = 31, ohneTag = false, ohneStriche = false, ohneZahl = false, ohneSchatten = false, leer = false } = {}) {
  const a = uid();
  const f = FORM[form % 3];
  const [mz, mn] = menge || [z, n];
  const H = FL.unten - FL.oben;
  const y = leer ? 270 : FL.unten - (H * mz) / mn;
  let striche = '';
  if (!ohneStriche) {
    if (n <= 40) for (let i = 1; i < n; i++) striche += `<path d="M150 ${r1(FL.unten - (H * i) / n)}h${n > 14 ? -9 : -14}" stroke="${K}" stroke-width="${n > 14 ? 1.7 : 2.4}" stroke-linecap="round"/>`;
    striche += `<path d="M150 ${FL.oben}h-20" stroke="${K}" stroke-width="3" stroke-linecap="round"/>${ohneZahl ? '' : zahl(118, FL.oben, 1, 17)}`;
  }
  const kork = [
    weg('M85 34L81 11Q100 4 119 11L115 34Z', 'url(#tb-cork)', 3.5) + linie('M91 17v6M104 14v5M99 25v4M110 21v5', '#7a4d26', 2.2),
    oval(100, 19, 15, 15, `url(#tb-${farbe})`, 3.5) + oval(95, 13, 4, 4, '#fff'),
    weg('M85 34L81 11Q100 4 119 11L115 34Z', 'url(#tb-cork)', 3.5) + weg('M81.5 14L81 11Q100 4 119 11L118 18Q112 26 107 18Q101 28 95 18Q88 24 81.5 14Z', '#c23b32', 3),
  ][form % 3];
  const blasen = [[76, 0.25, 4.5], [118, 0.42, 3.5], [94, 0.62, 3], [80, 0.74, 2.8], [112, 0.16, 3]].map(([x, t, r]) => { const by = FL.unten - (FL.unten - y) * t; return FL.unten - y > 22 ? blase(x, by, r) : ''; }).join('');
  return `<g class="flasche" data-form="${form % 3}" data-farbe="${farbe}">
    ${ohneSchatten ? '' : schatten(103, 263, 78, 6.5)}
    <g class="fl-koerper">
      <clipPath id="${a}i"><path d="M${f.innen.map((p) => p.join(' ')).join('L')}Z"/></clipPath><clipPath id="${a}o"><path d="${f.aussen}"/></clipPath>
      <path d="${f.aussen}" fill="#d3e6ea" fill-opacity=".94"/>
      <g clip-path="url(#${a}o)"><path d="M136 60V262H170V60Z" fill="#7fa3ad" opacity=".28"/></g>
      <g clip-path="url(#${a}i)" class="fl-fluessig"><rect x="50" y="${r1(y)}" width="100" height="${r1(Math.max(0, FL.unten - y))}" fill="url(#tb-${farbe})"/>${leer ? '' : oval(100, y, 50, 5, FARBEN[farbe].oben)}${blasen}</g>
      <path class="fl-guss" d="" fill="${FARBEN[farbe].mitte}"/>
      <g clip-path="url(#${a}o)"><rect x="70" y="49" width="60" height="9" fill="#c9a066" stroke="${K}" stroke-width="2"/></g>
      <path d="${f.aussen}" fill="none" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      ${striche}
      <g class="fl-kork">${kork}</g>
      ${eck(73, 31, 54, 15, 7, 'url(#tb-glass)', 3.5)}
      ${linie('M62 104V236', '#fff', 6, 'opacity=".7"')}
      ${ohneTag ? '' : anhaenger(z, n, { r: tag, y: 33 + tag, x: 132 + tag })}
    </g></g>`;
}

// ---------- Messglas mit zwei Skalen (300 × 440, steht bei y = 432)

export const MG = { oben: 84, unten: 372 };
const mgY = (z, n) => MG.unten - ((MG.unten - MG.oben) * z) / n;

// sichtbar: alle Striche; marke: beschrifteter Bruch; passende: Nenner der anderen Skala, deren Striche mitbeschriftet werden
export function skala(seite, { n = 0, marke = null, passende = 0, gross = 21, falsch = null, frage = null } = {}) {
  const x0 = seite === 'l' ? 27 : 212;
  const kante = seite === 'l' ? 83 : 217;
  const r = seite === 'l' ? -1 : 1;
  const tx = seite === 'l' ? 49 : 251;
  let a = eck(x0, 66, 61, 324, 9, 'url(#tb-brsH)', 3.5) + eck(x0 + 4, 70, 53, 316, 6, 'url(#tb-par)', 1.5, '#9a6420');
  const frei = [];
  const passt = (y, h) => frei.every(([b, g]) => Math.abs(b - y) > (g + h) / 2 + 2);
  const schreib = (z, stark) => {
    const y = mgY(z, n);
    const ganz = z === 0 || z === n;
    const g = !ganz && n > 9 ? gross * 0.92 : gross;
    const h = ganz ? gross : g * 2.4;
    if (!passt(y, h) || (!ganz && (y - h / 2 < 70 || y + h / 2 > 386))) return '';
    frei.push([y, h]);
    return ganz ? zahl(tx, y, z ? 1 : 0, gross * 1.05) : bruchSvg(tx, y, z, n, g, stark ? '#7d1f12' : T);
  };
  if (n) {
    for (let i = 0; i <= n; i++) {
      const haupt = i === 0 || i === n || (marke && i === marke) || (passende && (i * passende) % n === 0);
      a += `<path d="M${kante} ${r1(mgY(i, n))}h${r * (haupt ? 11 : 7)}" stroke="${K}" stroke-width="${haupt ? 3.5 : n > 20 ? 1.6 : 2}" stroke-linecap="round"/>`;
    }
    let t = '';
    if (marke) t += schreib(marke, true);
    t += schreib(0) + schreib(n);
    for (let i = 1; i < n; i++) if (i !== marke && (passende ? (i * passende) % n === 0 : n <= 8)) t += schreib(i);
    a += t;
  } else {
    a += `<path d="M${kante} ${MG.unten}h${r * 11}M${kante} ${MG.oben}h${r * 11}" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>${zahl(tx, MG.unten, 0, gross * 1.05)}${zahl(tx, MG.oben, 1, gross * 1.05)}`;
    if (frage) a += bruchSvg(tx, 228, '?', frage, gross * 1.15);
  }
  if (falsch) {
    const y = mgY(Math.min(falsch[0], falsch[1]), falsch[1]);
    a += `<path d="M${kante - r * 4} ${r1(y)}l${r * 15} -9v18Z" fill="#d8432f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  return `<g class="mg-skala mg-${seite}">${a}</g>`;
}

export function messglas({ menge = [1, 2], farbe = 'grn', links = {}, rechts = {} } = {}) {
  const a = uid();
  const y = mgY(menge[0], menge[1]);
  const klemme = (yy) => eck(82, yy, 13, 13, 3, 'url(#tb-brs)', 2.2) + eck(205, yy, 13, 13, 3, 'url(#tb-brs)', 2.2);
  return `<g class="messglas">
    ${schatten(156, 420, 140, 24)}
    ${weg('M28 398V414A122 20 0 0 0 272 414V398Z', 'url(#tb-woodH)', 4)}${oval(150, 398, 122, 20, 'url(#tb-wood)', 4)}${oval(150, 397, 104, 14, 'none', 2, '#e3b07a', 'stroke-opacity=".6"')}
    ${oval(152, 381, 60, 13, '#1a0d0a', 0, K, 'opacity=".32"')}
    <clipPath id="${a}"><path d="M95 62V378A55 11 0 0 0 205 378V62Z"/></clipPath>
    <path d="M95 62V378A55 11 0 0 0 205 378V62Z" fill="#e6f7f8" fill-opacity=".6"/>
    ${oval(150, 62, 55, 11, '#bcd3d8', 3.5)}${oval(150, 65, 48, 7, '#dcecef')}
    <g clip-path="url(#${a})"><g class="mg-saft" style="transform:translateY(${r1(y - MG.oben)}px)">
      <path d="M95 ${MG.oben}V392H205V${MG.oben}A55 9 0 0 1 95 ${MG.oben}Z" fill="url(#tb-${farbe})"/>${oval(150, MG.oben, 55, 9, FARBEN[farbe].oben, 2, FARBEN[farbe].mitte)}</g>
      ${[[126, 352, 6], [172, 330, 4.5], [140, 300, 4], [178, 268, 5.5]].filter(([, by]) => by > y + 16).map(([x, by, r]) => blase(x, by, r)).join('')}
      ${linie('M108 84V360', '#fff', 9, 'opacity=".6"')}${linie('M194 100V350', '#fff', 3, 'opacity=".5"')}
    </g>
    ${linie('M95 62V378A55 11 0 0 0 205 378V62', K, 4)}${linie('M95 62A55 11 0 0 0 205 62', K, 3.5)}
    <g data-links="">${skala('l', links)}</g><g data-rechts>${skala('r', rechts)}</g>
    ${klemme(113)}${klemme(330)}</g>`;
}

// ---------- Druckanzeige (300 × 300)

export const ZEIGER = [-90, -30, 30, 90];
export function druckanzeige(stufe = 0, { stand = true, zahlen = true } = {}) {
  const [cx, cy, ra, ri] = [150, 136, 90, 50];
  const pkt = (r, w) => { const b = (w * Math.PI) / 180; return `${r1(cx + r * Math.cos(b))} ${r1(cy + r * Math.sin(b))}`; };
  const farben = ['#3f9a5b', '#f2c53d', '#ef8632', '#cf3c29'];
  const felder = farben.map((f, i) => { const w = 150 + i * 60; const m = ((w + 30) * Math.PI) / 180;
    return weg(`M${pkt(ra, w)}A${ra} ${ra} 0 0 1 ${pkt(ra, w + 60)}L${pkt(ri, w + 60)}A${ri} ${ri} 0 0 0 ${pkt(ri, w)}Z`, f, 2.5) + (zahlen ? zahl(r1(cx + 70 * Math.cos(m)), r1(cy + 70 * Math.sin(m)), i, 29, i === 0 || i === 3 ? '#fff' : T) : ''); }).join('');
  const nieten = [337.5, 292.5, 247.5, 202.5, 157.5, 112.5, 67.5, 22.5].map((w) => { const [x, y] = [cx + 108.5 * Math.cos((w * Math.PI) / 180), cy + 108.5 * Math.sin((w * Math.PI) / 180)]; return oval(x, y, 4.5, 4.5, '#8a581c', 1.6) + oval(x - 1.4, y - 1.4, 1.2, 1.2, '#fff', 0, K, 'opacity=".7"'); }).join('');
  return `<g class="anzeige" data-anzeige="">
    ${stand ? schatten(156, 285, 72, 9) + eck(98, 266, 104, 20, 7, 'url(#tb-wood)', 4) + eck(134, 238, 32, 32, 3, 'url(#tb-copH)', 4) + eck(126, 246, 48, 13, 5, 'url(#tb-brsH)', 3) : ''}
    ${oval(cx, cy, 118, 118, 'url(#tb-brs)', 5)}${oval(cx, cy, 109, 109, 'none', 2, '#fff6cf', 'stroke-opacity=".6"')}${oval(cx, cy, 99, 99, 'url(#tb-par)', 4)}
    ${felder}${linie('M126 196q12 -12 24 0t24 0M134 208q8 -8 16 0t16 0', '#7d36c0', 4)}
    <g transform="translate(${cx},${cy})"><g class="zeiger" style="transform:rotate(${ZEIGER[stufe]}deg)">${weg('M-7 4L0 -56L7 4Z', '#8e2417', 2.5)}</g></g>
    ${oval(cx, cy, 13, 13, 'url(#tb-brs)', 3)}${oval(146, 132, 3, 3, '#fff')}${nieten}
    <path d="M72 84A94 94 0 0 1 118 48" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".75"/></g>`;
}

// ---------- Etikettenpresse mit eingespannter Flasche (232 breit, steht bei y = 300)

export function presse(opt) {
  const saeule = (x) => eck(x, -20, 15, 290, 4, 'url(#tb-brsH)', 3.5) + [30, 128, 226].map((y) => eck(x - 3, y, 21, 9, 3, 'url(#tb-brs)', 2.5)).join('');
  const zaehne = Array.from({ length: 10 }, (_, i) => `<rect x="-4" y="-25" width="8" height="10" rx="1.5" fill="url(#tb-brs)" stroke="${K}" stroke-width="2.4" transform="rotate(${i * 36})"/>`).join('');
  return `<g class="presse">
    ${schatten(120, 301, 122, 11)}
    ${eck(8, 268, 212, 32, 8, 'url(#tb-wood)', 4)}${linie('M22 279h70M40 289h96M128 280h70', '#4b2813', 2, 'opacity=".55"')}${linie('M16 273H208', '#f1c896', 2.5, 'opacity=".55"')}
    ${eck(8, 268, 20, 32, 6, 'url(#tb-brs)', 3)}${eck(200, 268, 20, 32, 6, 'url(#tb-brs)', 3)}${oval(18, 284, 3.5, 3.5, '#8a581c', 1.5)}${oval(210, 284, 3.5, 3.5, '#8a581c', 1.5)}
    ${saeule(20)}${saeule(192)}
    <g class="pr-stempel">${eck(107, -78, 15, 74, 3, 'url(#tb-brsH)', 3)}${linie('M108 -66l13 5M108 -56l13 5M108 -46l13 5', '#6a3f12', 2)}
      ${eck(62, -90, 105, 13, 6.5, 'url(#tb-copH)', 3.5)}${oval(60, -83.5, 9, 9, 'url(#tb-brs)', 3)}${oval(169, -83.5, 9, 9, 'url(#tb-brs)', 3)}${oval(57, -87, 2.5, 2.5, '#fff')}${oval(166, -87, 2.5, 2.5, '#fff')}
      ${eck(82, -12, 65, 13, 4, 'url(#tb-brs)', 3.5)}</g>
    ${eck(6, -42, 217, 29, 9, 'url(#tb-copH)', 4)}${linie('M18 -34H196', '#fff0de', 4, 'opacity=".6"')}${[22, 58, 172, 208].map((x) => oval(x, -26, 5, 5, 'url(#tb-brs)', 2) + oval(x - 1.5, -28, 1.5, 1.5, '#fff')).join('')}
    <g transform="translate(27,46)">${zaehne}${oval(0, 0, 18, 18, 'url(#tb-brs)', 3)}${oval(0, 0, 6, 6, '#6a3f12', 2.5)}<path d="M-12 -6A13 13 0 0 1 -3 -13" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>
    <g transform="translate(14,8)">${flasche({ ...opt, ohneSchatten: true })}</g>
    ${opt.siegel ? `<g class="pr-siegel">${siegel(114, 214, 30)}</g>` : ''}</g>`;
}

// Wachssiegel „Vollständig gekürzt“
export const siegel = (x, y, r = 24) => `<g transform="translate(${x},${y})">${weg(`M${Array.from({ length: 14 }, (_, i) => { const w = (i * Math.PI) / 7; const q = r * (i % 2 ? 0.92 : 1.08); return `${r1(q * Math.cos(w))} ${r1(q * Math.sin(w))}`; }).join('L')}Z`, '#c23b32', 3.5)}${oval(0, 0, r1(r * 0.7), r1(r * 0.7), '#a92c25', 2, '#7d1f12')}${linie(`M${-r * 0.34} 0l${r * 0.24} ${r * 0.26}l${r * 0.46} ${-r * 0.5}`, '#ffe3d6', r1(r * 0.17))}<path d="M${-r * 0.78} ${-r * 0.3}A${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.2} ${-r * 0.8}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`;

// ---------- Braumeisterin Kunigunde (480 × 560, steht bei y = 528)
// Haltungen: wartet, erklaert, freut, warnt, duckt

export function kunigunde(haltung = 'wartet') {
  const a = uid();
  const h = haltung;
  const arm = (schulter, d, finger) => {
    const f = finger.map(([p, w = 23]) => linie(p, K, w)).join('');
    const f2 = finger.map(([p, w = 23]) => `<path d="${p}" fill="none" stroke="url(#tb-skin)" stroke-width="${w - 8}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return linie(d, K, 45) + f + `<path d="${d}" fill="none" stroke="url(#tb-skin)" stroke-width="37" stroke-linecap="round"/>` + f2 + oval(schulter[0], schulter[1], 20, 20, 'url(#tb-skin)');
  };
  const kelle = (tx = 0, ty = 0) => `<g transform="translate(${tx},${ty})">${linie('M405 352L419 120', K, 15)}${linie('M405 352L419 120', '#8f5730', 9)}${linie('M403.5 340L416 134', '#f1c896', 2.5, 'opacity=".7"')}
    ${weg('M383 86H455Q453 126 419 126Q385 126 383 86Z', 'url(#tb-cop)', 4)}${linie('M392 98Q396 114 408 119', '#fff2e2', 4, 'opacity=".6"')}${oval(419, 86, 36, 9, '#5b2411', 3.5)}${oval(419, 88, 27, 5.5, '#b56bee')}</g>`;
  const fuss = weg('M150 470C110 474 84 500 64 512Q52 524 68 528Q84 530 94 524Q92 534 108 534Q124 534 130 526Q134 536 150 534Q178 530 190 500Z', '#5c9345', 4) + linie('M98 520L122 502M132 522L148 504', '#2c5a33', 2.5);
  const RUMPF = 'M230 220C140 220 96 330 100 420C104 492 160 518 230 518S356 492 360 420C364 330 320 220 230 220Z';
  const KOPF = 'M230 104C120 104 62 156 66 208C70 262 140 288 230 288S390 262 394 208C398 156 340 104 230 104Z';

  const linksRuhig = arm([134, 306], 'M128 308C88 336 76 372 104 408', [['M106 410L124 420'], ['M106 410L116 432'], ['M106 410L98 430']]);
  const rechtsKelle = (dy = 0) => arm([326, 306 + dy], `M332 ${308}C362 326 386 ${322 + dy} 402 ${288 + dy}`, [[`M398 ${290 + dy}L420 ${276 + dy}`], [`M398 ${290 + dy}L422 ${292 + dy}`], [`M398 ${290 + dy}L416 ${306 + dy}`]]);
  let hinten = ''; let vorne = '';
  if (h === 'erklaert') { hinten = arm([134, 306], 'M128 308C74 322 44 300 44 254', [['M44 254L40 196', 21], ['M46 252L64 238'], ['M46 256L66 256']]) + kelle() + rechtsKelle(); }
  else if (h === 'freut') { hinten = arm([134, 306], 'M128 308C70 306 40 268 38 214', [['M38 214L18 186'], ['M38 214L40 176'], ['M38 214L60 190']]) + kelle(2, -46) + rechtsKelle(-46); }
  else if (h === 'warnt') { hinten = kelle(0, 30) + rechtsKelle(30); vorne = arm([134, 306], 'M128 308C78 340 62 350 74 318', [['M74 318L50 292'], ['M74 316L70 278'], ['M76 316L94 284'], ['M78 322L104 308']]); }
  else if (h === 'duckt') { hinten = ''; }
  else { hinten = linksRuhig + kelle() + rechtsKelle(); }

  const auge = (cx) => {
    const rand = `<circle cx="${cx}" cy="110" r="37" fill="none" stroke="${K}" stroke-width="4"/>`;
    if (h === 'freut') return `<g>${linie(`M${cx - 26} 118Q${cx} 78 ${cx + 26} 118`, K, 7)}</g>`;
    if (h === 'duckt') return `<g>${linie(cx < 230 ? `M${cx - 20} 96L${cx + 14} 112L${cx - 20} 128` : `M${cx + 20} 96L${cx - 14} 112L${cx + 20} 128`, K, 7)}</g>`;
    const weit = h === 'warnt';
    const c = uid();
    const lid = weit ? '' : `<clipPath id="${c}"><circle cx="${cx}" cy="110" r="37"/></clipPath><rect x="${cx - 40}" y="68" width="80" height="20" fill="#6fa148" clip-path="url(#${c})"/><path d="M${cx - 29.7} 88H${cx + 29.7}" stroke="${K}" stroke-width="3.5"/>`;
    return oval(cx, 110, 37, 37, '#fffdf2', 4) + oval(cx + 3, 113, weit ? 19 : 24, weit ? 19 : 24, 'url(#tb-eye)', 2.5, '#8a4f10') + oval(cx + 4, 114, weit ? 10 : 16, weit ? 7 : 9.5, '#1b1210') + oval(cx - 6, 103, weit ? 5.5 : 7.5, weit ? 5.5 : 7.5, '#fff') + oval(cx + 13, 122, 3.5, 3.5, '#fff', 0, K, 'opacity=".8"') + lid + rand;
  };
  const brauen = h === 'warnt' ? linie('M100 62Q128 40 166 58', '#2c5a33', 8) + linie('M360 62Q332 40 294 58', '#2c5a33', 8) : '';
  const m = uid();
  const offen = (d, zunge) => `<clipPath id="${m}"><path d="${d}"/></clipPath><path d="${d}" fill="#5b1a1c"/><g clip-path="url(#${m})">${zunge}</g><path d="${d}" fill="none" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/>`;
  const mund = h === 'freut' ? offen('M112 208Q230 240 348 208Q326 274 230 276Q134 274 112 208Z', oval(230, 276, 70, 26, '#e0705f') + oval(214, 268, 24, 6, '#f59a88', 0, K, 'opacity=".7"'))
    : h === 'erklaert' ? offen('M128 214Q230 246 332 214Q306 260 230 262Q154 260 128 214Z', oval(230, 264, 54, 17, '#e0705f'))
      : h === 'warnt' ? linie('M128 240Q154 218 180 236T230 236T282 236T332 238', K, 5.5)
        : h === 'duckt' ? linie('M150 244Q166 226 186 240T226 240T266 240T308 240', K, 5.5)
          : linie('M102 216Q230 286 358 216', K, 5.5) + linie('M96 208q4 8 12 11M364 208q-4 8 -12 11', K, 4.5);
  const warzen = [[176, 178, 6], [284, 180, 5], [196, 202, 4], [268, 204, 5], [96, 170, 5], [366, 168, 6]].map(([x, y, r]) => oval(x, y, r, r1(r * 0.85), '#5f9443', 1.6, '#3c6d34') + oval(x - r * 0.3, y - r * 0.3, r1(r * 0.3), r1(r * 0.25), '#dff3a6')).join('');
  const trichter = `<g${h === 'duckt' ? ' transform="rotate(16 230 108) translate(6 2)"' : h === 'warnt' ? ' transform="translate(0 -10)"' : ''}>${weg('M182 110L218 58V24H242V58L278 110A48 9 0 0 1 182 110Z', 'url(#tb-copH)', 4)}${oval(230, 24, 12, 3.5, '#5b2411', 3)}${linie('M216.5 60Q230 66 243.5 60', K, 3)}${linie('M206 100L224 66V34', '#fff0de', 4, 'opacity=".6"')}</g>`;

  const kopf = `<g class="ku-kopf"${h === 'duckt' ? ' transform="translate(0 96)"' : h === 'freut' ? ' transform="translate(0 -8)"' : ''}>
    <path d="${KOPF}" fill="url(#tb-skin)" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>${oval(140, 112, 50, 50, 'url(#tb-skin)', 9)}${oval(320, 112, 50, 50, 'url(#tb-skin)', 9)}
    <path d="${KOPF}" fill="url(#tb-skin)"/>${oval(140, 112, 50, 50, 'url(#tb-skin)')}${oval(320, 112, 50, 50, 'url(#tb-skin)')}
    <clipPath id="${a}h"><path d="${KOPF}"/></clipPath><g clip-path="url(#${a}h)"><path d="M66 222Q230 296 394 222L390 300H70Z" fill="#dfe9a6" opacity=".85"/><path d="M352 90C404 200 340 262 240 292H410V90Z" fill="#16381f" opacity=".16"/></g>
    ${linie('M104 100Q112 78 132 70', '#eaffc0', 5, 'opacity=".55"')}${linie('M88 176Q94 158 112 146', '#eaffc0', 6, 'opacity=".45"')}
    ${mund}${oval(112, 196, 17, 10, '#ef8f7a', 0, K, `opacity="${h === 'freut' ? '.75' : '.5'}"`)}${oval(348, 196, 17, 10, '#ef8f7a', 0, K, `opacity="${h === 'freut' ? '.75' : '.5'}"`)}
    ${oval(214, 188, 4.5, 3.2, K)}${oval(246, 188, 4.5, 3.2, K)}${warzen}${oval(233, 117, 46, 8, '#16381f', 0, K, 'opacity=".32"')}
    ${auge(140)}${auge(320)}${brauen}${trichter}</g>`;
  if (h === 'duckt') vorne = arm([140, 330], 'M134 336C54 330 34 262 84 196', [['M84 196L98 170'], ['M86 196L118 184'], ['M88 200L116 206']]) + `<g transform="translate(460,0) scale(-1,1)">${arm([140, 330], 'M134 336C54 330 34 262 84 196', [['M84 196L98 170'], ['M86 196L118 184'], ['M88 200L116 206']])}</g>`;

  return `<g class="kunigunde ku-${h}">
    ${schatten(236, 528, 170, 17)}<g>${fuss}</g><g transform="translate(460,0) scale(-1,1)">${fuss}</g>
    <clipPath id="${a}b"><path d="${RUMPF}"/></clipPath><path d="${RUMPF}" fill="url(#tb-skin)"/>
    <g clip-path="url(#${a}b)">${oval(230, 420, 102, 150, '#e9efb4', 0, K, 'opacity=".9"')}<path d="M336 250C360 330 350 440 280 520H370V250Z" fill="#16381f" opacity=".22"/>
      ${linie('M166 342C158 306 164 280 182 256M294 342C302 306 296 280 278 256', K, 17)}${linie('M166 342C158 306 164 280 182 256M294 342C302 306 296 280 278 256', '#9a5a30', 11)}
      ${oval(230, h === 'duckt' ? 380 : 288, 110, 13, '#16381f', 0, K, 'opacity=".35"')}
      ${weg('M160 338H300L340 540H120Z', 'url(#tb-leath)', 4)}${linie('M167 347H293L319 484Q230 518 141 484Z', '#f0c48c', 2.2, 'stroke-dasharray="7 6"')}${linie('M172 356L152 470', '#e6a86c', 5, 'opacity=".35"')}</g>
    <path d="${RUMPF}" fill="none" stroke="${K}" stroke-width="4.5"/>
    ${oval(166, 346, 7, 7, 'url(#tb-brs)', 2)}${oval(294, 346, 7, 7, 'url(#tb-brs)', 2)}
    ${linie('M212 410V376', K, 11)}${linie('M212 410V376', '#c98d55', 6)}${oval(212, 368, 10, 13, '#c98d55', 3)}${eck(238, 372, 22, 40, 5, 'url(#tb-blu)', 3)}${eck(242, 363, 14, 11, 3, 'url(#tb-cork)', 2.5)}${linie('M244 382v18', '#fff', 3, 'opacity=".7"')}
    ${weg('M180 404H280L276 456Q230 472 184 456Z', 'url(#tb-leath)', 3.5)}${linie('M187 411H273L270 451Q230 464 190 451Z', '#f0c48c', 2, 'stroke-dasharray="6 5"')}${bruchSvg(230, 434, 1, 2, 17, '#ffe0b0')}
    ${hinten}${kopf}${vorne}</g>`;
}
