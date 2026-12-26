// Zeichnet die sieben Hintergründe (erste, gezeichnete Fassung) nach tools/alte-hintergruende/bg-*.svg. Aufruf: node trankbrauerei/tools/hintergruende.mjs
// 1536 × 1024, hintere Kante der Standfläche bei y = 717 (70 Prozent), Licht von oben links.
import { writeFileSync } from 'node:fs';
import { VERLAEUFE, flasche } from '../js/grafik.js';

const K = '#2a1a17';
const B = 717;
let saat = 1;
const rnd = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
const zw = (a, b) => a + rnd() * (b - a);
const f = (x) => Math.round(x * 10) / 10;
const aus = (l) => l[Math.floor(rnd() * l.length)];
const weg = (d, fill, sw = 4, m = '') => `<path d="${d}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${m}/>`;
const lin = (d, c, sw, m = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
const ov = (x, y, rx, ry, fill, sw = 0, m = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}"` : ''} ${m}/>`;
const re = (x, y, w, h, r, fill, sw = 0, m = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}"` : ''} ${m}/>`;
const g = (x, y, s, i, m = '') => `<g transform="translate(${f(x)},${f(y)}) scale(${s})${m ? ' ' + m : ''}">${i}</g>`;
const spiegel = (i) => `<g transform="translate(1536,0) scale(-1,1)">${i}</g>`;
const lg = (id, w, st) => `<linearGradient id="${id}" ${w === 'v' ? 'x1="0" y1="0" x2="0" y2="1"' : w === 'h' ? 'x1="0" y1="0" x2="1" y2="0"' : 'x1="0" y1="0" x2="1" y2="1"'}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, st) => `<radialGradient id="${id}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

const GEMEINSAM = rg('dunkel', [[0, '#150a14', 0.5], [0.6, '#150a14', 0.3], [1, '#150a14', 0]]) + rg('licht', [[0, '#ffe2a0', 0.75], [0.35, '#ffc868', 0.32], [1, '#ffb04a', 0]])
  + lg('strahl', 'v', [[0, '#fff3cf', 0.42], [1, '#fff3cf', 0]]) + lg('randl', 'h', [[0, '#120810', 0.0], [1, '#120810', 0.45]]) + lg('kante', 'v', [[0, '#000', 0.42], [1, '#000', 0]])
  + lg('eisen', 'd', [[0, '#8f8a88'], [0.5, '#55504f'], [1, '#2f2a2a']]) + lg('balken', 'v', [[0, '#b57a48'], [0.5, '#875231'], [1, '#54301a']]);

// ---------- Requisiten

// Trankflaschen als wiederverwendbare Symbole
const FLASCHEN = [];
for (const [i, [farbe, form, z, n]] of [['vio', 0, 3, 4], ['blu', 1, 2, 3], ['grn', 2, 4, 5], ['org', 0, 1, 2], ['blu', 2, 3, 5], ['vio', 1, 1, 2], ['org', 1, 4, 5], ['grn', 0, 2, 3]].entries()) {
  FLASCHEN.push(`<g id="fl${i}">${flasche({ z, n, farbe, form, ohneTag: true, ohneStriche: true, ohneSchatten: true })}</g>`);
}
// Bodenmitte der Flasche bei (x, y)
const fl = (x, y, s, i) => ov(x + 4 * s, y + 2, 62 * s, 7 * s, '#150a08', 0, 'opacity=".45"') + `<use href="#fl${i % 8}" transform="translate(${f(x - 100 * s)},${f(y - 260 * s)}) scale(${s})"/>`;

const laterne = (x, y, s = 1) => ov(x, y + 62 * s, 190 * s, 190 * s, 'url(#licht)') + lin(`M${x} ${y - 400}V${y - 26 * s}`, K, 6) + lin(`M${x} ${y - 400}V${y - 26 * s}`, '#8f8a88', 2.5) + g(x, y, s,
  lin('M-14 -10A14 18 0 0 1 14 -10', K, 8) + lin('M-14 -10A14 18 0 0 1 14 -10', '#c98a2e', 3.5) + weg('M-34 18Q-28 -8 0 -12Q28 -8 34 18Z', 'url(#tb-cop)', 4) + lin('M-22 8Q-16 -2 -4 -5', '#fff2e2', 4, 'opacity=".7"')
  + weg('M-30 22H30L25 100H-25Z', '#ffdf8a', 4) + ov(0, 74, 19, 27, '#fff3b5', 0, 'opacity=".8"') + weg('M0 36C14 56 16 70 10 82Q0 92 -10 82C-16 70 -8 62 0 36Z', '#ff9b2d', 2.5) + weg('M0 58C7 68 7 76 4 82Q0 85 -4 82C-7 76 -4 68 0 58Z', '#fff3b5', 0)
  + lin('M-10 23L-8 99M12 23L10 99', K, 3.5) + lin('M-22 30L-19 86', '#fff', 4, 'opacity=".75"') + re(-37, 14, 74, 12, 4, 'url(#tb-brsH)', 3.5) + re(-33, 96, 66, 14, 5, 'url(#tb-brsH)', 3.5) + ov(0, 116, 7, 7, 'url(#tb-brs)', 3));

const kraeuter = (x, y, s = 1, farbe = 0) => { const [c1, c2, c3] = [['#7f9a4a', '#5c7436', '#b7c877'], ['#8b6fa8', '#5f7a45', '#c9aee0'], ['#a98a3f', '#7d6a2e', '#e0c878']][farbe]; let i = lin(`M0 ${f(-y / s)}V0`, K, 5) + lin(`M0 ${f(-y / s)}V0`, '#d9b378', 2.2);
  for (let k = -4; k <= 4; k++) { const e = [k * 13, 118 - Math.abs(k) * 9]; i += lin(`M0 6Q${k * 5} 50 ${e[0]} ${e[1]}`, K, 6) + lin(`M0 6Q${k * 5} 50 ${e[0]} ${e[1]}`, c2, 3);
    for (let j = 0; j < 5; j++) { const t = 0.36 + j * 0.15; const px = k * 13 * t * t * 1.05; const py = 6 + (e[1] - 6) * t; const w = (k % 2 ? 1 : -1) * (j % 2 ? 48 : -48) + k * 6; i += `<path d="M0 0C5 -5 7 -12 0 -19C-7 -12 -5 -5 0 0Z" fill="${j % 3 === 0 ? c3 : c1}" stroke="${K}" stroke-width="1.8" transform="translate(${f(px)},${f(py)}) rotate(${w + 180})"/>`; } }
  return g(x, y, s, i + weg('M-13 0Q0 8 13 0L11 24Q0 31 -11 24Z', '#c9a066', 3) + lin('M-12 8Q0 15 12 8M-11 16Q0 23 11 16', '#8a5a2c', 2)); };

const spinnweben = (x, y, s, sp = 1) => g(x, y, s, lin('M0 0L150 20M0 0L128 70M0 0L84 118M0 0L26 146M52 7Q46 22 45 25Q34 30 30 42Q18 44 9 51M98 13Q88 40 86 47Q66 60 56 79Q34 86 17 97M134 18Q122 54 114 62Q92 82 74 104Q46 118 23 130', '#f3ead8', 2, 'opacity=".5"'), sp < 0 ? 'scale(-1,1)' : '');

const fass = (x, y, s = 1, kranz = false) => { let st = ''; for (const q of [-62, -36, -10, 16, 42]) st += lin(`M${q * 0.86} -148Q${q * 1.12} -76 ${q * 0.86} -4`, '#4b2813', 2.4, 'opacity=".6"');
  const reif = (yy, w) => `<path d="M${-w} ${yy}Q0 ${yy + 13} ${w} ${yy}L${w} ${yy + 13}Q0 ${yy + 26} ${-w} ${yy + 13}Z" fill="url(#eisen)" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>` + ov(-w * 0.6, yy + 14, 2.6, 2.6, '#c9c2bd') + ov(w * 0.55, yy + 14.5, 2.6, 2.6, '#c9c2bd');
  return g(x, y, s, ov(8, 1, 88, 12, 'url(#tb-shd)') + weg('M-60 -150Q-86 -76 -60 0Q0 14 60 0Q86 -76 60 -150Z', 'url(#tb-woodH)', 4.5) + st + lin('M-58 -120Q-68 -76 -58 -34', '#f1c896', 6, 'opacity=".5"') + `<path d="M30 6Q56 4 60 0Q86 -76 60 -150L40 -146Q62 -76 30 6Z" fill="#1a0d0a" opacity=".28"/>` + reif(-126, 67) + reif(-42, 71) + ov(0, -150, 60, 14, 'url(#tb-wood)', 4.5) + ov(0, -150, 49, 9.5, 'none', 0, `stroke="#5a321a" stroke-width="2"`) + lin('M-30 -156L-24 -143M2 -160V-141M32 -156L26 -143', '#5a321a', 1.8, 'opacity=".7"')
    + (kranz ? blumenkranz(0, -92, 60) : re(-9, -84, 18, 18, 9, '#8f5730', 3) + ov(-2, -77, 3, 3, '#e6b980'))); };
const bluete = (x, y, r, c, m = '#ffe08a') => { let i = ''; for (let k = 0; k < 5; k++) { const w = (k * 72 - 90) * Math.PI / 180; i += ov(x + r * 0.72 * Math.cos(w), y + r * 0.72 * Math.sin(w), r * 0.55, r * 0.55, c, 2); } return i + ov(x, y, r * 0.38, r * 0.38, m, 1.8); };
function blumenkranz(x, y, w) { let i = lin(`M${x - w} ${y - 12}Q${x} ${y + 44} ${x + w} ${y - 12}`, K, 15) + lin(`M${x - w} ${y - 12}Q${x} ${y + 44} ${x + w} ${y - 12}`, '#5c8a3c', 9); const c = ['#ef6f8e', '#ffd15c', '#8d6fe0', '#ff9a4d', '#6fc3ef']; for (let k = 0; k < 6; k++) { const t = k / 5; i += bluete(x - w + 2 * w * t, y - 12 + 4 * 28 * t * (1 - t), 13, c[k % 5], '#fff1b8'); } return i; }

const pilz = (x, y, s, c = '#c23b32') => g(x, y, s, ov(3, 0, 26, 5, '#120810', 0, 'opacity=".4"') + weg('M-9 -34Q-7 -8 -12 0Q0 5 12 0Q7 -8 9 -34Z', '#f1e2c4', 3.5) + lin('M-5 -26Q-4 -10 -6 -3', '#fff', 3, 'opacity=".7"') + weg('M-34 -30C-34 -60 -14 -72 0 -72S34 -60 34 -30Q0 -20 -34 -30Z', c, 4) + ov(-14, -50, 6, 5, '#fff3e0') + ov(8, -58, 5, 4, '#fff3e0') + ov(18, -40, 5.5, 4, '#fff3e0') + ov(-6, -36, 4, 3, '#fff3e0') + lin('M-27 -42Q-24 -56 -13 -63', '#fff', 4, 'opacity=".45"'));

const kristall = (x, y, s, [h, m, d]) => ov(x, y - 40 * s, 90 * s, 80 * s, `${m}`, 0, 'opacity=".13"') + g(x, y, s, ov(4, 0, 52, 8, '#0a0510', 0, 'opacity=".5"') + weg('M-46 0L-52 -34L-38 -56L-22 -32L-20 0Z', m, 3.5) + weg('M-38 -56L-22 -32L-20 0L-32 0Z', d, 0) + lin('M-44 -36L-39 -46', '#fff', 3, 'opacity=".8"') + weg('M18 0L22 -44L36 -64L50 -40L46 0Z', m, 3.5) + weg('M36 -64L50 -40L46 0L34 0Z', d, 0) + weg('M-24 0L-26 -82L-4 -118L20 -80L22 0Z', m, 4) + weg('M-4 -118L20 -80L22 0L2 0Z', d, 0) + weg('M-26 -82L-4 -118L2 -76L-6 0H-24Z', h, 0, 'opacity=".55"') + lin('M-24 0L-26 -82L-4 -118L20 -80L22 0M-26 -82L2 -74L20 -80M2 -74V0', K, 2.6) + lin('M-17 -76L-7 -98', '#fff', 4, 'opacity=".9"'));

const zahnrad = (x, y, r, n = 12, c = 'tb-brs') => { let z = ''; for (let k = 0; k < n; k++) z += `<rect x="${f(-r * 0.13)}" y="${f(-r * 1.2)}" width="${f(r * 0.26)}" height="${f(r * 0.36)}" rx="2" fill="url(#${c})" stroke="${K}" stroke-width="3" transform="rotate(${f(k * 360 / n)})"/>`; let sp = ''; for (let k = 0; k < 5; k++) sp += lin(`M0 0L0 ${-r * 0.7}`, K, r * 0.24, `transform="rotate(${k * 72 + 10})"`) ; let sp2 = ''; for (let k = 0; k < 5; k++) sp2 += lin(`M0 0L0 ${-r * 0.7}`, '#c98f35', r * 0.12, `transform="rotate(${k * 72 + 10})"`);
  return `<g transform="translate(${x},${y})">${z}<circle r="${r}" fill="url(#${c})" stroke="${K}" stroke-width="4"/><circle r="${f(r * 0.68)}" fill="#3a2a22" stroke="${K}" stroke-width="3"/>${sp}${sp2}<circle r="${f(r * 0.26)}" fill="url(#${c})" stroke="${K}" stroke-width="3"/><circle r="${f(r * 0.09)}" fill="${K}"/><path d="M${f(-r * 0.82)} ${f(-r * 0.2)}A${f(r * 0.84)} ${f(r * 0.84)} 0 0 1 ${f(-r * 0.2)} ${f(-r * 0.82)}" fill="none" stroke="#fff" stroke-width="${f(r * 0.08)}" stroke-linecap="round" opacity=".7"/></g>`; };

const kolben = (x, y, s, c = null) => g(x, y, s, ov(4, 0, 40, 6, '#150a08', 0, 'opacity=".4"') + '<g transform="translate(0,-20)">' + weg('M-12 -98V-58A40 40 0 1 0 12 -58V-98Z', '#dbeef0', 4, 'fill-opacity=".85"') + (c ? weg('M-37 -24A40 40 0 0 0 37 -24Q20 -30 0 -24T-37 -24Z', c, 2) : '') + ov(0, -98, 16, 5, '#eef8f8', 3.5) + lin('M-26 -36A28 28 0 0 1 -12 -50', '#fff', 6, 'opacity=".9"') + lin('M-5 -90V-66', '#fff', 4, 'opacity=".8"') + '</g>');
const rolle = (x, y, l, w = 0) => `<g transform="translate(${x},${y}) rotate(${w})">` + re(0, -15, l, 30, 6, 'url(#tb-par)', 3.5) + lin(`M10 7H${l - 12}`, '#c7a870', 3, 'opacity=".7"') + ov(l, 0, 8, 15, '#efdcae', 3.5) + ov(l, 0, 3.5, 8, '#c7a870', 1.8) + re(l * 0.42, -16, 12, 32, 2, '#a92c25', 2.5) + lin(`M8 -8H${l * 0.38}`, '#fff', 3, 'opacity=".8"') + '</g>';

const brett = (x, y, w, t = 18) => re(x, y, w, t, 4, 'url(#balken)', 4) + lin(`M${x + 8} ${y + 4.5}H${x + w - 8}`, '#f1c896', 2.4, 'opacity=".5"') + lin(`M${x + 20} ${y + t - 6}h${f(w * 0.3)}M${x + w * 0.5} ${y + t - 7}h${f(w * 0.32)}`, '#4b2813', 1.8, 'opacity=".5"') + `<rect x="${x + 4}" y="${y + t + 2}" width="${w - 8}" height="16" fill="url(#kante)"/>`;

function mauer(x0, y0, x1, y1, bw, bh, farben, fuge) {
  let a = re(x0, y0, x1 - x0, y1 - y0, 0, fuge); let r = 0;
  for (let y = y0; y < y1; y += bh, r++) for (let x = x0 - (r % 2 ? bw / 2 : 0); x < x1; x += bw) { const j = zw(-2, 2); const c = mix(aus(farben), aus(farben), rnd()); const xa = Math.max(x0, x + 2.5); const xe = Math.min(x1, x + bw - 2.5 + j); if (xe - xa < 5) continue; const h = Math.min(bh - 5, y1 - y - 3); if (h < 4) continue;
    a += `<rect x="${f(xa)}" y="${f(y + 2.5)}" width="${f(xe - xa)}" height="${f(h)}" rx="5" fill="${c}"/>`;
    if (rnd() < 0.55) a += lin(`M${f(xa + 7)} ${f(y + 7)}H${f(xa + (xe - xa) * zw(0.4, 0.85))}`, '#fff', 2.2, 'opacity=".16"'); if (rnd() < 0.3) a += lin(`M${f(xa + zw(12, 40))} ${f(y + h - 4)}h${f(zw(8, 24))}`, '#1a0d0a', 2, 'opacity=".25"'); }
  return a;
}
const balkenWaag = (y, h) => re(-10, y, 1556, h, 0, 'url(#balken)', 5) + lin(`M0 ${y + 8}H1536`, '#f1c896', 3, 'opacity=".5"') + Array.from({ length: 12 }, () => { const x = zw(0, 1400); const yy = y + zw(16, h - 10); return lin(`M${f(x)} ${f(yy)}q${f(zw(30, 60))} ${f(zw(-5, 5))} ${f(zw(80, 190))} 0`, '#4b2813', 2.4, 'opacity=".5"'); }).join('') + `<rect x="0" y="${y + h}" width="1536" height="30" fill="url(#kante)"/>`;

function holzboden(id, hell, mittel, dunkel) {
  const def = lg(id, 'v', [[0, mittel], [0.12, hell], [0.6, mittel], [1, dunkel]]);
  let a = `<rect x="0" y="${B}" width="1536" height="307" fill="url(#${id})"/>`;
  const ys = [B, 752, 800, 862, 940, 1024];
  for (let i = 1; i < ys.length - 1; i++) a += lin(`M0 ${ys[i]}H1536`, K, 3.4, 'opacity=".75"') + lin(`M0 ${ys[i] + 4}H1536`, '#ffe3b8', 2.4, 'opacity=".3"');
  for (let i = 0; i < ys.length - 1; i++) { const h = ys[i + 1] - ys[i]; for (let k = 0; k < 3; k++) { const x = zw(60, 1480); a += lin(`M${f(x)} ${ys[i]}v${h}`, K, 3, 'opacity=".65"') + ov(x - 13, ys[i] + h * 0.3, 3.2, 2.4, '#2a1a17', 0, 'opacity=".7"') + ov(x + 13, ys[i] + h * 0.3, 3.2, 2.4, '#2a1a17', 0, 'opacity=".7"') + ov(x - 13, ys[i] + h * 0.74, 3.2, 2.4, '#2a1a17', 0, 'opacity=".7"') + ov(x + 13, ys[i] + h * 0.74, 3.2, 2.4, '#2a1a17', 0, 'opacity=".7"'); }
    for (let k = 0; k < 9; k++) { const x = zw(0, 1400); const y = ys[i] + zw(0.2, 0.85) * h; a += lin(`M${f(x)} ${f(y)}q${f(zw(30, 90))} ${f(zw(-4, 4))} ${f(zw(100, 240))} 0`, dunkel, 2, 'opacity=".45"'); }
    if (i > 1) { const x = zw(100, 1400); const y = ys[i] + h * 0.5; a += ov(x, y, 15, h * 0.13, 'none', 0, `stroke="${dunkel}" stroke-width="2" opacity=".6"`) + ov(x, y, 7, h * 0.06, dunkel, 0, 'opacity=".6"'); } }
  return [def, a + lin(`M0 ${B}H1536`, K, 5) + lin(`M0 ${B + 5}H1536`, '#ffe9c4', 3, 'opacity=".55"')];
}
function steinboden(farben, fuge, glanz = 0.14, kante = '#fff') {
  const ys = [B, 748, 796, 866, 960, 1040]; const fx = 768; const fy = 150;
  let a = `<rect x="0" y="${B}" width="1536" height="307" fill="${fuge}"/>`;
  for (let i = 0; i < ys.length - 1; i++) { const [y1, y2] = [ys[i] + 1.5, ys[i + 1] - 2.5]; const xAuf = (x, y) => fx + (x - fx) * (y - fy) / (1024 - fy); const br = 250; const off = i % 2 ? br / 2 : 0;
    for (let x = -1800 + off; x < 3400; x += br) { const [p, q] = [x + 4, x + br - 4]; const e = [xAuf(p, y1), xAuf(q, y1), xAuf(q, y2), xAuf(p, y2)]; if (e[1] < -30 && e[2] < -30) continue; if (e[0] > 1566 && e[3] > 1566) continue; const c = mix(aus(farben), aus(farben), rnd());
      a += `<path d="M${f(e[0] + 4)} ${f(y1)}H${f(e[1] - 4)}Q${f(e[1])} ${f(y1)} ${f(e[1])} ${f(y1 + 4)}L${f(e[2])} ${f(y2 - 5)}Q${f(e[2])} ${f(y2)} ${f(e[2] - 5)} ${f(y2)}H${f(e[3] + 5)}Q${f(e[3])} ${f(y2)} ${f(e[3])} ${f(y2 - 5)}L${f(e[0])} ${f(y1 + 4)}Q${f(e[0])} ${f(y1)} ${f(e[0] + 4)} ${f(y1)}Z" fill="${c}"/>` + lin(`M${f(e[0] + 12)} ${f(y1 + 4)}H${f(e[0] + (e[1] - e[0]) * zw(0.5, 0.9))}`, kante, 2.6, `opacity="${glanz}"`);
      if (rnd() < 0.35) { const xx = zw(e[3] + 20, e[2] - 40); const yy = zw(y1 + 8, y2 - 8); a += lin(`M${f(xx)} ${f(yy)}l${f(zw(10, 26))} ${f(zw(-6, 6))}l${f(zw(8, 20))} ${f(zw(-5, 5))}`, '#1a0d0a', 2, 'opacity=".22"'); } } }
  return a + lin(`M0 ${B}H1536`, K, 5);
}
const daemmung = (o = 1) => `<ellipse cx="768" cy="520" rx="560" ry="420" fill="url(#dunkel)" opacity="${o}"/><rect x="1236" y="0" width="300" height="1024" fill="url(#randl)" opacity=".7"/><rect x="0" y="${B - 40}" width="1536" height="40" fill="#120810" opacity=".12"/><rect x="0" y="${B}" width="1536" height="46" fill="url(#kante)" opacity=".8"/>`;
const strahlen = (l, o = 0.5) => `<g opacity="${o}">${l.map(([x1, x2, y, x3, x4, y2]) => `<path d="M${x1} ${y}L${x2} ${y}L${x4} ${y2}L${x3} ${y2}Z" fill="url(#strahl)"/>`).join('')}</g>`;
const wolke = (x, y, s, c = '#fff', o = 0.5) => g(x, y, s, `<g opacity="${o}" fill="${c}"><circle cx="0" cy="0" r="24"/><circle cx="28" cy="-10" r="30"/><circle cx="62" cy="-2" r="26"/><circle cx="34" cy="12" r="26"/><circle cx="84" cy="8" r="16"/></g>`);
const rohr = (d, w = 40) => lin(d, K, w + 9) + lin(d, '#7a3516', w) + lin(d, '#c8703a', w * 0.74, `transform="translate(-2,-3)"`) + lin(d, '#e8975a', w * 0.42, `transform="translate(-5,-6)"`) + lin(d, '#ffe0c0', w * 0.11, `transform="translate(-8,-10)" opacity=".9"`);
const muffe = (x, y, senk, w = 40) => (senk ? re(x - w * 0.72, y - 13, w * 1.44, 26, 6, 'url(#tb-brsH)', 4) + [-0.45, 0, 0.45].map((q) => ov(x + q * w, y, 3.6, 3.6, '#8a581c', 1.6)).join('') : re(x - 13, y - w * 0.72, 26, w * 1.44, 6, 'url(#tb-brs)', 4) + [-0.45, 0, 0.45].map((q) => ov(x, y + q * w, 3.6, 3.6, '#8a581c', 1.6)).join(''));
const handrad = (x, y, r, c = '#c23b32') => { let s = ''; for (let k = 0; k < 4; k++) s += lin(`M0 0V${-r}`, K, 12, `transform="rotate(${k * 90 + 22})"`); for (let k = 0; k < 4; k++) s += lin(`M0 0V${-r}`, c, 6, `transform="rotate(${k * 90 + 22})"`); return `<g transform="translate(${x},${y})">${ov(5, 7, r + 4, r + 4, '#120810', 0, 'opacity=".25"')}<circle r="${r}" fill="none" stroke="${K}" stroke-width="17"/>${s}<circle r="${r}" fill="none" stroke="${c}" stroke-width="10"/><path d="M${-r} -4A${r} ${r} 0 0 1 -6 ${-r}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>${ov(0, 0, 11, 11, 'url(#tb-brs)', 3.5)}</g>`; };

const datei = (name, titel, def, inhalt) => writeFileSync(new URL(`./alte-hintergruende/${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1536 1024" width="1536" height="1024"><title>${titel}</title><defs>${VERLAEUFE}${GEMEINSAM}${def}${inhalt.includes('#fl') ? FLASCHEN.join('') : ''}</defs>${inhalt}</svg>`.replace(/\n/g, '').replace(/ \/>/g, '/>'));

// ---------- 1 Start: Brauerei von außen in der Dämmerung

function start() {
  saat = 11;
  let a = '<rect width="1536" height="1024" fill="url(#himmel)"/>';
  for (let i = 0; i < 90; i++) { const y = zw(10, 380); a += ov(zw(0, 1536), y, zw(0.9, 2.4), zw(0.9, 2.4), '#fff6d8', 0, `opacity="${f(zw(0.35, 0.95) * (1 - y / 520))}"`); }
  a += ov(196, 130, 120, 120, 'url(#licht)', 0, 'opacity=".7"') + weg('M196 84A48 48 0 1 0 236 158A40 40 0 1 1 196 84Z', '#fff0c0', 0);
  a += weg('M-20 560Q120 420 300 500T620 470T930 500T1250 430T1560 540V760H-20Z', '#3c3a68', 0) + weg('M-20 620Q200 500 420 580T860 560T1240 540T1560 600V760H-20Z', '#2f3a58', 0);
  // Tannen am Horizont
  for (const [x, y, s] of [[60, 640, 1], [130, 655, 0.8], [1440, 640, 1.05], [1370, 652, 0.75], [1505, 650, 0.8]]) a += g(x, y, s, weg('M0 -170L38 -96H22L56 -44H34L66 10H-66L-34 -44H-56L-22 -96H-38Z', '#24383f', 4) + lin('M-8 -138L-24 -104M-18 -88L-38 -52M-28 -36L-46 0', '#5c7f78', 4, 'opacity=".5"'));
  // Hügel mit Moos
  a += weg('M250 730C300 560 420 410 640 352Q800 312 960 352C1180 410 1290 560 1330 730Z', 'url(#huegel)', 5);
  for (let i = 0; i < 70; i++) { const t = zw(0.03, 0.97); const x = 270 + 1040 * t; const kan = 352 + Math.pow(Math.abs(t - 0.5) * 2, 2.3) * 360; const y = zw(kan + 14, Math.min(710, kan + 90)); a += lin(`M${f(x)} ${f(y)}q-5 -9 -9 -11M${f(x)} ${f(y)}q0 -11 1 -15M${f(x)} ${f(y)}q5 -9 10 -10`, aus(['#a6c95e', '#c4dd7c', '#6f9a44']), 3, 'opacity=".75"'); }
  // Schornsteine mit Rauch
  const rauch = (x, y, c1, c2, r) => { let s = ''; const p = [[0, 0, 18], [-14, -34, 25], [10, -72, 31], [-22, -114, 38], [16, -158, 32], [-6, -204, 24]]; for (const [dx, dy, rr] of p) for (const [ax, ay, ar] of [[0, 0, 1], [0.62, 0.22, 0.62], [-0.6, 0.3, 0.6]]) s += ov(x + dx * r + ax * rr, y + dy + ay * rr, rr * ar + 4, rr * ar + 4, K); for (const [dx, dy, rr] of p) for (const [ax, ay, ar] of [[0, 0, 1], [0.62, 0.22, 0.62], [-0.6, 0.3, 0.6]]) s += ov(x + dx * r + ax * rr, y + dy + ay * rr, rr * ar, rr * ar, `url(#${c1})`); for (const [dx, dy, rr] of p) s += `<path d="M${f(x + dx * r - rr * 0.66)} ${f(y + dy + rr * 0.05)}A${f(rr * 0.68)} ${f(rr * 0.68)} 0 0 1 ${f(x + dx * r - rr * 0.1)} ${f(y + dy - rr * 0.66)}" fill="none" stroke="${c2}" stroke-width="${f(rr * 0.15)}" stroke-linecap="round" opacity=".8"/>`; return `<g opacity=".92">${s}</g>`; };
  a += rauch(498, 296, 'rv', '#f0dcff', 1) + rauch(1008, 262, 'rg', '#dcffd0', -0.8) + rauch(1126, 330, 'rb', '#d8f4ff', 1.2);
  const schornstein = (x, y, h, w) => g(x, y, 1, `<g transform="rotate(${w})">` + re(-26, -h, 52, h + 60, 6, 'url(#tb-copH)', 5) + lin(`M-14 ${-h + 24}V30`, '#fff0de', 5, 'opacity=".55"') + re(-34, -h - 12, 68, 22, 7, 'url(#tb-brsH)', 4.5) + re(-31, -h * 0.5, 62, 14, 5, 'url(#tb-brsH)', 4) + [-20, 0, 20].map((q) => ov(q, -h * 0.5 + 7, 3, 3, '#8a581c', 1.4)).join('') + '</g>');
  a += schornstein(512, 470, 150, -6) + schornstein(1010, 400, 116, 5) + schornstein(1096, 462, 110, 11);
  // Haus: verputzte Front im Hügel, schiefes Dach
  a += `<clipPath id="front"><path d="M470 726L486 520Q770 470 1064 508L1092 726Z"/></clipPath>` + weg('M470 726L486 520Q770 470 1064 508L1092 726Z', 'url(#putz)', 5) + `<g clip-path="url(#front)">` + [[500, 560, 60], [1030, 640, 70], [660, 700, 80], [930, 556, 60], [508, 680, 54]].map(([x, y, w]) => re(x - w / 2, y, w, 20, 6, '#b98a6a', 2.5, 'opacity=".8"') + re(x - w / 2 + 26, y + 22, w - 14, 18, 6, '#a87657', 2.5, 'opacity=".8"')).join('') + `<path d="M960 500L1100 500V730H1010Q1000 600 960 500Z" fill="#2a1020" opacity=".22"/><path d="M470 520H1090V560Q770 500 470 570Z" fill="#2a1020" opacity=".28"/></g>`;
  a += weg('M430 540C520 440 640 392 780 388S1040 420 1132 520Q1140 540 1118 544Q940 470 770 474T452 564Q426 562 430 540Z', 'url(#dach)', 5.5);
  a += `<clipPath id="dachc"><path d="M430 540C520 440 640 392 780 388S1040 420 1132 520Q1140 540 1118 544Q940 470 770 474T452 564Q426 562 430 540Z"/></clipPath><g clip-path="url(#dachc)">`;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 24; i++) { const x = 424 + i * 31 + (r % 2 ? 15 : 0); const t = (x - 780) / 355; const y = 394 + r * 24 + t * t * 138 + (t > 0 ? -8 * t : 10 * -t); a += `<path d="M${f(x - 16)} ${f(y)}q0 22 16 22t16 -22" fill="${mix('#7a3f5c', '#a85a6a', rnd())}" stroke="${K}" stroke-width="2.6"/>` + lin(`M${f(x - 10)} ${f(y + 5)}q1 8 5 10`, '#ffc6b8', 2.4, 'opacity=".5"'); }
  a += '</g>' + lin('M430 540C520 440 640 392 780 388S1040 420 1132 520', K, 5.5) + lin('M462 512C540 440 650 402 780 398', '#ffd2b8', 5, 'opacity=".5"');
  const moos = (x, y, w, dreh) => { let u = ''; let o = ''; const n = Math.round(w / 12); for (let k = 0; k <= n; k++) { const t = k / n; const xx = -w + 2 * w * t; const rr = 9 + 11 * Math.sin(Math.PI * t) * zw(0.7, 1.1); u += ov(xx, -rr * 0.35, rr + 4, rr + 4, K); o += ov(xx, -rr * 0.35, rr, rr, mix('#86b552', '#6a9a44', rnd())) + `<path d="M${f(xx - rr * 0.6)} ${f(-rr * 0.4)}A${f(rr * 0.65)} ${f(rr * 0.65)} 0 0 1 ${f(xx - rr * 0.05)} ${f(-rr)}" fill="none" stroke="#d2e890" stroke-width="3" stroke-linecap="round" opacity=".75"/>`; } return `<g transform="translate(${x},${y}) rotate(${dreh})">${u}${o}</g>`; };
  a += moos(576, 452, 52, -24) + moos(708, 398, 60, -8) + moos(1046, 446, 48, 24);
  // Rundes Tor
  a += ov(780, 640, 200, 160, 'url(#licht)', 0, 'opacity=".45"');
  for (let k = 0; k <= 12; k++) { const w = Math.PI + (k * Math.PI) / 12; a += `<rect x="-17" y="-15" width="34" height="30" rx="7" fill="${mix('#a89a90', '#7d7070', rnd())}" stroke="${K}" stroke-width="3.5" transform="translate(${f(780 + 108 * Math.cos(w))},${f(632 + 108 * Math.sin(w))}) rotate(${f((w * 180) / Math.PI + 90)})"/>`; }
  for (const y of [650, 682, 708]) for (const x of [672, 888]) a += re(x - 17, y - 14, 34, 28, 7, mix('#a89a90', '#7d7070', rnd()), 3.5);
  a += `<clipPath id="tor"><path d="M688 726V632A92 92 0 0 1 872 632V726Z"/></clipPath>` + weg('M688 726V632A92 92 0 0 1 872 632V726Z', 'url(#tb-woodH)', 5) + `<g clip-path="url(#tor)">` + [718, 749, 780, 811, 842].map((x) => lin(`M${x} 530V726`, '#3f2414', 3.4) + lin(`M${x + 5} 560V720`, '#e0a870', 2, 'opacity=".4"')).join('') + re(680, 630, 100, 17, 5, 'url(#eisen)', 3.5) + re(680, 684, 100, 17, 5, 'url(#eisen)', 3.5) + [700, 730, 762].map((x) => ov(x, 638, 4, 4, '#c9c2bd', 1.5) + ov(x, 692, 4, 4, '#c9c2bd', 1.5)).join('') + '</g>' + ov(842, 650, 11, 11, 'url(#tb-brs)', 3.5) + ov(839, 646, 3, 3, '#fff') + ov(780, 584, 24, 24, '#ffd77a', 4) + lin('M780 560V608M756 584H804', K, 4) + lin('M766 576Q770 568 776 566', '#fff', 4, 'opacity=".9"');
  const fenster = (x, y, r) => ov(x, y, r * 2.6, r * 2.4, 'url(#licht)') + ov(x, y, r + 9, r + 9, 'url(#tb-wood)', 4.5) + ov(x, y, r, r, 'url(#fensterlicht)', 3.5) + lin(`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}`, '#6d3f20', 7) + `<path d="M${x - r * 0.62} ${y - r * 0.2}A${r * 0.66} ${r * 0.66} 0 0 1 ${x - r * 0.16} ${y - r * 0.62}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>` + re(x - r - 12, y + r + 6, 2 * r + 24, 14, 5, 'url(#balken)', 4);
  a += fenster(572, 616, 40) + fenster(988, 606, 40);
  for (const [x, c] of [[540, '#ef6f8e'], [560, '#ffd15c'], [582, '#c89cff'], [604, '#ef6f8e'], [956, '#ffd15c'], [978, '#ef6f8e'], [1000, '#8fd0ff'], [1022, '#ffd15c']]) a += lin(`M${x} ${x < 700 ? 664 : 654}v-10`, '#5c8a3c', 5) + bluete(x, x < 700 ? 652 : 642, 10, c);
  a += laterneWand(664, 560) + laterneWand(898, 556);
  a += steinboden(['#8d7f8e', '#a2929a', '#756a80'], '#3a2c40', 0.3, '#ffe2c0');
  // Gras am Rand, Fässer links, Kräuterbeet rechts
  a += weg('M-20 717Q60 690 130 712T300 704Q360 706 380 726Q300 748 160 742T-20 752Z', '#4d7a3e', 4.5) + weg('M1130 726Q1180 700 1270 710T1430 700T1560 712V752Q1420 744 1300 750T1130 726Z', '#4d7a3e', 4.5);
  a += fass(84, 740, 1.12) + fass(236, 742, 1.05) + fass(160, 588, 1);
  a += re(1196, 688, 330, 46, 8, 'url(#tb-wood)', 4.5) + lin('M1210 700H1508M1220 718H1420', '#4b2813', 2.4, 'opacity=".5"');
  for (let i = 0; i < 9; i++) { const x = 1218 + i * 36; const h = zw(60, 128); const c = aus([['#8ef0c8', '#eafff4'], ['#ffd15c', '#fff6d0'], ['#d9a0ff', '#fbeeff'], ['#7fd4ff', '#eefaff']]); a += ov(x, 690 - h, 60, 60, 'url(#schein)') + lin(`M${f(x)} 692Q${f(x + zw(-14, 14))} ${f(690 - h / 2)} ${f(x)} ${f(690 - h)}`, K, 8) + lin(`M${f(x)} 692Q${f(x + zw(-8, 8))} ${f(690 - h / 2)} ${f(x)} ${f(690 - h)}`, '#5c8a3c', 4) + `<path d="M${f(x)} ${f(690 - h * 0.35)}q18 -4 22 -20q-20 0 -22 20ZM${f(x)} ${f(690 - h * 0.5)}q-18 -4 -22 -20q20 0 22 20Z" fill="#6f9a44" stroke="${K}" stroke-width="2.6"/>` + bluete(x, 690 - h, 19, c[0], c[1]); }
  a += pilz(392, 722, 0.9) + pilz(430, 730, 0.62, '#d9813f') + pilz(1140, 726, 0.8, '#8b4fc8') + pilz(1172, 732, 0.55) + pilz(420, 520, 0.7) + pilz(1190, 520, 0.6, '#d9813f') + pilz(356, 590, 0.6, '#8b4fc8');
  a += '<rect x="0" y="717" width="1536" height="60" fill="url(#kante)" opacity=".55"/>';
  datei('bg-1-start', 'Zaubertrank-Brauerei am Abend', lg('himmel', 'v', [[0, '#1f1c4a'], [0.34, '#4a3576'], [0.56, '#a85a80'], [0.7, '#f0a070']]) + lg('huegel', 'd', [[0, '#8fb85a'], [0.45, '#4f7f42'], [1, '#234a38']]) + lg('putz', 'd', [[0, '#fbe3b8'], [0.5, '#d9a878'], [1, '#8f5f58']]) + lg('dach', 'v', [[0, '#a85a6a'], [1, '#5a2c4c']]) + [['rv', '#d9b0ff', '#8b4fc8', '#54288e'], ['rg', '#b8efa8', '#3f9a5e', '#1c5f48'], ['rb', '#aee4ff', '#2f86bd', '#174f86']].map(([i, h, m, d]) => `<radialGradient id="${i}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${h}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></radialGradient>`).join('') + rg('schein', [[0, '#fffbe0', 0.5], [1, '#d8fff0', 0]]) + rg('fensterlicht', [[0, '#fff6c8'], [0.6, '#ffd15c'], [1, '#f09a34']]), a);
}
function laterneWand(x, y) { return ov(x, y + 34, 70, 70, 'url(#licht)', 0, 'opacity=".8"') + lin(`M${x - 24} ${y - 34}H${x}V${y - 6}M${x - 24} ${y - 14}Q${x - 8} ${y - 16} ${x - 4} ${y - 32}`, K, 7) + lin(`M${x - 24} ${y - 34}H${x}V${y - 6}M${x - 24} ${y - 14}Q${x - 8} ${y - 16} ${x - 4} ${y - 32}`, '#8f8a88', 2.6) + re(x - 31, y - 44, 9, 40, 3, 'url(#eisen)', 3) + g(x, y, 0.55, weg('M-34 18Q-28 -8 0 -12Q28 -8 34 18Z', 'url(#tb-cop)', 6) + weg('M-28 22H28L22 92H-22Z', '#ffdf8a', 6) + weg('M0 40C12 58 12 70 8 78Q0 84 -8 78C-12 70 -6 62 0 40Z', '#ff9b2d', 3) + re(-30, 88, 60, 14, 5, 'url(#tb-brsH)', 5)); }

// ---------- 2 Etikettenkeller

function regal(x, w, bretter, saatNr, s = 0.36) {
  saat = saatNr; let a = re(x, 96, w, B - 96, 6, '#2b1712', 5) + re(x + 14, 104, w - 28, B - 110, 4, '#3d2219');
  for (let i = 0; i < 4; i++) a += lin(`M${f(x + 14 + (i + 1) * (w - 28) / 5)} 106V${B - 8}`, '#24120d', 3, 'opacity=".8"');
  bretter.forEach((y) => { const n = Math.floor((w - 56) / (118 * s + 12)); const ab = (w - 40) / n; for (let i = 0; i < n; i++) if (rnd() > 0.1) a += fl(x + 20 + ab * (i + 0.5) + zw(-3, 3), y, s * zw(0.88, 1.04), Math.floor(rnd() * 8)); a += brett(x + 6, y, w - 12); });
  return a + re(x - 4, 88, 24, B - 88, 5, 'url(#tb-woodH)', 4.5) + re(x + w - 20, 88, 24, B - 88, 5, 'url(#tb-woodH)', 4.5) + lin(`M${x + 3} 110V690M${x + w - 13} 110V690`, '#f1c896', 3, 'opacity=".4"') + re(x - 14, 72, w + 28, 28, 6, 'url(#balken)', 5) + lin(`M${x - 4} 80H${x + w + 4}`, '#f1c896', 3, 'opacity=".5"');
}
function keller() {
  saat = 21;
  let a = mauer(0, 0, 1536, B, 92, 38, ['#a4604a', '#8b4a3c', '#b8745a', '#7a4036'], '#3a1f1c');
  // Gewölbebogen aus Keilsteinen
  a += '<path d="M0 0H1536V300Q1400 40 768 40T0 300Z" fill="#1c0d10" opacity=".42"/>';
  for (let k = 0; k <= 30; k++) { const w = Math.PI + (k * Math.PI) / 30; const x = 768 + 800 * Math.cos(w); const y = 372 + 330 * Math.sin(w); const wn = Math.atan2(330 * 330 * Math.cos(w), 1) ; const nx = Math.cos(w) / 800; const ny = Math.sin(w) / 330; const dr = (Math.atan2(ny, nx) * 180) / Math.PI + 90; a += `<rect x="-37" y="-27" width="74" height="54" rx="7" fill="${mix('#b98468', '#8d5a4a', rnd())}" stroke="${K}" stroke-width="4" transform="translate(${f(x)},${f(y)}) rotate(${f(dr)})"/><path d="M-26 -18H14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".22" transform="translate(${f(x)},${f(y)}) rotate(${f(dr)})"/>`; }
  a += daemmung(0.95);
  a += regal(18, 318, [232, 362, 492, 622], 5) + regal(1200, 318, [232, 362, 492, 622], 9);
  a += kraeuter(520, 74, 1.05, 0) + kraeuter(604, 60, 0.9, 1) + kraeuter(946, 60, 0.92, 2) + kraeuter(1030, 72, 1.02, 0);
  a += laterne(420, 210, 1.15) + laterne(1118, 200, 1.1);
  a += spinnweben(344, 100, 0.8) + spinnweben(1192, 100, 0.8, -1);
  const [d, b] = holzboden('tisch', '#a86f45', '#7d4c2d', '#4a2817');
  a += b + '<rect x="0" y="717" width="1536" height="52" fill="url(#kante)" opacity=".7"/>' + ov(420, 770, 260, 40, 'url(#licht)', 0, 'opacity=".5"') + ov(1118, 770, 230, 36, 'url(#licht)', 0, 'opacity=".4"');
  datei('bg-2-etikettenkeller', 'Etikettenkeller', d, a);
}

// ---------- 3 Messkammer

function messkammer() {
  saat = 33;
  let a = '<rect width="1536" height="717" fill="url(#wand)"/>';
  for (let i = 0; i < 46; i++) { const x = zw(0, 1500); const y = zw(60, 560); const w = zw(56, 96); const o = zw(0.22, 0.42); a += re(x, y, w, 28, 8, aus(['#a9c8c4', '#7aa5a4', '#c2dad2']), 0, `opacity="${o.toFixed(2)}"`) + lin(`M${f(x + 6)} ${f(y + 25)}H${f(x + w - 6)}V${f(y + 8)}`, '#3f6a6c', 2.6, `opacity="${(o * 0.8).toFixed(2)}"`); }
  a += `<path d="M250 250L372 120L900 590H480Z" fill="url(#strahl)" opacity=".8"/><path d="M390 130L420 190L1090 590H960Z" fill="url(#strahl)" opacity=".6"/>`;
  a += daemmung(0.55);
  // Holzvertäfelung unten
  a += re(-10, 604, 1556, 116, 0, '#7a9a90', 5); for (let x = 0; x < 1536; x += 128) a += re(x + 12, 626, 104, 78, 6, '#8fb0a4', 3.5) + lin(`M${x + 20} 634H${x + 106}`, '#fff', 3, 'opacity=".35"') + lin(`M${x + 22} 696H${x + 108}V634`, '#2f5550', 3, 'opacity=".35"');
  a += re(-10, 590, 1556, 22, 0, 'url(#balken)', 4.5) + lin('M0 597H1536', '#f1c896', 3, 'opacity=".5"');
  a += balkenWaag(0, 58); for (const x of [470, 1080]) a += weg(`M${x} 58L${x + 60} 58L${x + 14} 130H${x}Z`, 'url(#tb-wood)', 4.5);
  // Rundes Fenster
  a += '<g transform="translate(0,-34)">' + ov(300, 240, 260, 250, 'url(#licht)', 0, 'opacity=".55"') + ov(306, 248, 146, 146, '#1a2a2a', 0, 'opacity=".3"') + ov(300, 240, 142, 142, 'url(#tb-wood)', 5) + ov(300, 240, 118, 118, 'url(#tag)', 4.5) + `<clipPath id="fe"><circle cx="300" cy="240" r="116"/></clipPath><g clip-path="url(#fe)">${wolke(210, 220, 0.9, '#fff', 0.9)}${wolke(310, 280, 0.7, '#fff', 0.8)}<path d="M170 330Q230 290 300 316T430 300V370H170Z" fill="#7fb46a"/><path d="M170 344Q260 318 340 338T430 330V370H170Z" fill="#4f8a55"/><path d="M196 190L262 130M220 210L300 138" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".5"/></g>` + lin('M300 122V358M182 240H418', K, 17) + lin('M300 122V358M182 240H418', '#a56a3c', 9) + ov(300, 240, 17, 17, 'url(#tb-brs)', 4) + `<path d="M170 220A132 132 0 0 1 260 116" fill="none" stroke="#f1c896" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>`;
  // Messinggeräte und Glasröhren links
  a += re(20, 398, 330, 18, 6, 'url(#tb-brs)', 4) + re(20, 552, 330, 18, 6, 'url(#tb-brs)', 4);
  [['#8b3fd0', 0.6], ['#2f9fd8', 0.42], ['#4fbf5a', 0.74], ['#ff9434', 0.5], ['#2f9fd8', 0.82]].forEach(([c, q], i) => { const x = 56 + i * 62; a += re(x - 15, 366, 30, 214, 15, '#e3f2f2', 4, 'fill-opacity=".85"') + `<clipPath id="ro${i}"><rect x="${x - 12}" y="369" width="24" height="208" rx="12"/></clipPath><g clip-path="url(#ro${i})"><rect x="${x - 12}" y="${f(577 - 208 * q)}" width="24" height="${f(208 * q)}" fill="${c}"/><ellipse cx="${x}" cy="${f(577 - 208 * q)}" rx="12" ry="3.5" fill="#fff" opacity=".6"/></g>` + lin(`M${x - 6} 384V560`, '#fff', 4, 'opacity=".75"') + ov(x, 366, 18, 5, '#eef8f8', 3.5) + re(x - 20, 400, 40, 14, 4, 'url(#tb-brsH)', 3) + re(x - 20, 554, 40, 14, 4, 'url(#tb-brsH)', 3); });
  // Hängende Planeten-Waage oben
  a += lin('M700 58V108', K, 6) + ov(700, 116, 11, 11, 'url(#tb-brs)', 3.5) + lin('M620 122Q700 104 780 122', K, 11) + lin('M620 122Q700 104 780 122', '#e0ab45', 5) + lin('M620 124L598 172M620 124L642 172M780 124L758 172M780 124L802 172', K, 3.5) + weg('M590 172H650Q646 194 620 194T590 172Z', 'url(#tb-brs)', 4) + weg('M750 172H810Q806 194 780 194T750 172Z', 'url(#tb-brs)', 4);
  // Regal rechts
  const rx = 1172; a += re(rx, 110, 344, 490, 6, '#31504e', 5) + re(rx + 14, 122, 316, 470, 4, '#3f6562');
  for (const y of [250, 390, 530]) a += '';
  a += kolben(1226, 250, 0.86, '#8b3fd0') + kolben(1306, 250, 0.74, '#4fbf5a') + kolben(1384, 250, 0.92) + kolben(1458, 250, 0.68, '#ff9434') + brett(rx + 6, 250, 332);
  a += zahnrad(1250, 341, 40, 12) + zahnrad(1336, 353, 30, 10, 'tb-cop') + zahnrad(1432, 339, 42, 13) + brett(rx + 6, 392, 332);
  a += rolle(1200, 516, 104) + rolle(1206, 486, 96) + rolle(1330, 516, 100) + rolle(1262, 458, 100, 0) + rolle(1336, 487, 88) + g(1466, 532, 1, weg('M-24 0V-50H24V0Z', 'url(#tb-leath)', 4) + lin('M-16 -50V-88M0 -50V-100M14 -50V-82', K, 9) + lin('M-16 -50V-88M0 -50V-100M14 -50V-82', '#e0ab45', 4) + ov(0, -104, 8, 8, 'url(#tb-brs)', 3)) + brett(rx + 6, 532, 332);
  a += re(rx - 4, 100, 24, 494, 5, 'url(#tb-woodH)', 4.5) + re(rx + 324, 100, 24, 494, 5, 'url(#tb-woodH)', 4.5) + re(rx - 14, 88, 372, 26, 6, 'url(#balken)', 5);
  const [d, b] = holzboden('tisch', '#e6bd87', '#c4935c', '#8a5c34');
  a += b + '<path d="M500 717L720 717L900 1024H560Z" fill="#fff3cf" opacity=".2"/><path d="M780 717H960L1240 1024H1000Z" fill="#fff3cf" opacity=".15"/>';
  datei('bg-3-messkammer', 'Messkammer im Turm', d + lg('wand', 'd', [[0, '#c4dcd4'], [0.5, '#8fb8b4'], [1, '#547f82']]) + lg('tag', 'v', [[0, '#7cc4ee'], [1, '#e6f6f2']]), a);
}

// ---------- 4 Kleine Brauküche

function kueche() {
  saat = 47;
  let a = '<rect width="1536" height="717" fill="#17393f"/>'; const ka = 76;
  for (let y = 60; y < 717; y += ka) for (let x = 0; x < 1536; x += ka) { const c = mix('#3f8088', '#28606b', rnd()); a += `<rect x="${x + 2.5}" y="${y + 2.5}" width="${ka - 5}" height="${Math.min(ka - 5, 712 - y)}" rx="7" fill="${c}"/>` + lin(`M${x + 11} ${y + 28}V${y + 13}Q${x + 11} ${y + 11} ${x + 15} ${y + 11}H${x + 38}`, '#d8fbf6', 4, 'opacity=".3"');
    if ((x / ka + (y - 60) / ka) % 4 === 0) a += `<g transform="translate(${x + 38},${y + 38})" opacity=".55">${[0, 90, 180, 270].map((w) => `<path d="M0 -4C10 -12 10 -22 0 -28C-10 -22 -10 -12 0 -4Z" fill="#e8c27a" stroke="#17393f" stroke-width="2" transform="rotate(${w})"/>`).join('')}<circle r="5" fill="#fff3d0"/></g>`; }
  a += daemmung(0.9);
  // Kamin links
  saat = 5; a += ov(170, 620, 380, 300, 'url(#licht)', 0, 'opacity=".6"');
  a += `<clipPath id="kam"><path d="M-10 60H270L330 330V717H-10Z"/></clipPath><g clip-path="url(#kam)">${mauer(-10, 60, 340, B, 78, 36, ['#b8745a', '#9a5542', '#c98a68'], '#4a241d')}<path d="M250 60H340V717H280Q320 380 250 60Z" fill="#1a0d0a" opacity=".3"/></g>` + lin('M270 60L330 330V717', K, 6);
  a += re(-10, 322, 372, 34, 8, 'url(#balken)', 5) + lin('M0 331H350', '#f1c896', 3, 'opacity=".55"') + '<rect x="0" y="356" width="330" height="22" fill="url(#kante)"/>';
  a += weg('M40 717V520Q40 430 160 430T280 520V717Z', '#1c0c0a', 6); for (let k = 0; k <= 8; k++) { const w = Math.PI + (k * Math.PI) / 8; a += `<rect x="-20" y="-17" width="40" height="34" rx="6" fill="${mix('#cfa084', '#a56c54', rnd())}" stroke="${K}" stroke-width="4" transform="translate(${f(160 + 128 * Math.cos(w))},${f(528 + 106 * Math.sin(w))}) rotate(${f((w * 180) / Math.PI + 90)})"/>`; }
  a += ov(160, 676, 116, 70, 'url(#glut)') + re(78, 668, 150, 26, 13, 'url(#tb-wood)', 4, 'transform="rotate(-7 153 681)"') + re(90, 676, 150, 26, 13, 'url(#tb-wood)', 4, 'transform="rotate(6 165 689)"') + weg('M112 676C100 646 124 634 122 604C142 616 146 640 150 652C158 634 170 622 168 600C190 616 192 638 194 654C202 646 206 638 206 630C220 650 218 668 210 678Z', 'url(#tb-fire)', 0, 'stroke="#b8380f" stroke-width="3" stroke-linejoin="round"') + weg('M134 678C128 662 138 654 140 642C150 650 152 658 158 664C164 654 166 648 168 640C180 652 186 664 182 678Z', '#fff2a8', 0) + lin('M44 717V694H276V717', K, 8) + lin('M80 694V672M120 694V672M200 694V672M240 694V672', K, 7);
  a += fl(60, 322, 0.42, 2) + fl(120, 322, 0.36, 0) + kolben(196, 322, 0.62, '#8b3fd0') + g(268, 322, 0.9, ov(4, 0, 30, 6, '#150a08', 0, 'opacity=".4"') + weg('M-26 -46Q-34 -20 -24 0H24Q34 -20 26 -46Z', 'url(#tb-cop)', 4) + ov(0, -46, 27, 7, '#5b2411', 4) + lin('M-20 -34Q-24 -18 -18 -8', '#fff2e2', 5, 'opacity=".6"'));
  // Balken oben mit Kräutern, Stange rechts mit Pfannen
  a += kraeuter(420, 82, 1.02, 0) + kraeuter(500, 82, 0.9, 2) + kraeuter(576, 82, 1, 1) + kraeuter(960, 82, 0.95, 0) + kraeuter(1036, 82, 1.02, 1) + balkenWaag(0, 66);
  a += lin('M1112 176H1536', K, 16) + lin('M1112 175H1536', '#d39a38', 9) + lin('M1118 172H1530', '#fff0b8', 2.5) + ov(1112, 176, 12, 12, 'url(#tb-brs)', 4) + lin('M1180 66V176M1440 66V176', K, 9) + lin('M1180 66V176M1440 66V176', '#d39a38', 4);
  const haken = (x) => lin(`M${x} 172v22q0 12 -10 12`, K, 8) + lin(`M${x} 172v22q0 12 -10 12`, '#b9b2ae', 3.5);
  const pfanne = (x, y, r) => haken(x) + ov(x + 12, y + 122 + r + 8, r + 2, r + 2, '#0a1a1e', 0, 'opacity=".35"') + weg(`M${x - 9} ${y}H${x + 9}L${x + 7} ${y + 130}H${x - 7}Z`, 'url(#eisen)', 4) + ov(x, y + 10, 5, 7, '#17393f', 3) + ov(x, y + 122 + r, r, r, 'url(#tb-cop)', 5) + ov(x, y + 122 + r, r * 0.8, r * 0.8, '#b5602f', 3.5) + ov(x - r * 0.1, y + 118 + r, r * 0.6, r * 0.6, '#d9813f', 0, 'opacity=".7"') + `<path d="M${f(x - r * 0.62)} ${f(y + 114 + r)}A${f(r * 0.64)} ${f(r * 0.64)} 0 0 1 ${f(x - r * 0.1)} ${f(y + 122 + r * 0.38)}" fill="none" stroke="#fff2e2" stroke-width="7" stroke-linecap="round" opacity=".75"/>`;
  a += pfanne(1176, 196, 54) + pfanne(1310, 196, 66) + pfanne(1446, 196, 48);
  const schoepf = (x, l) => haken(x) + lin(`M${x} 200V${200 + l}`, K, 13) + lin(`M${x} 200V${200 + l}`, '#c98a2e', 6) + lin(`M${x - 2} 206V${190 + l}`, '#ffe9a6', 2) + weg(`M${x - 28} ${198 + l}H${x + 28}Q${x + 26} ${234 + l} ${x} ${234 + l}T${x - 28} ${198 + l}Z`, 'url(#tb-brs)', 4) + ov(x, 198 + l, 28, 7, '#7a4b16', 4);
  a += schoepf(1242, 118) + schoepf(1390, 108);
  // Zwiebelzopf und Vorratsregal
  const zopf = (x, y) => { let i = lin(`M${x} ${y - 40}V${y + 190}`, K, 9) + lin(`M${x} ${y - 40}V${y + 190}`, '#d9b378', 4); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const xx = x + s * 17; const yy = y + k * 33 + (s > 0 ? 14 : 0); i += `<path d="M${xx} ${yy - 24}C${xx + 6} ${yy - 14} ${xx + 21} ${yy - 12} ${xx + 20} ${yy + 4}Q${xx + 16} ${yy + 20} ${xx} ${yy + 21}Q${xx - 16} ${yy + 20} ${xx - 20} ${yy + 4}C${xx - 21} ${yy - 12} ${xx - 6} ${yy - 14} ${xx} ${yy - 24}Z" fill="${(k + (s > 0)) % 3 ? '#d9913f' : '#a84a6a'}" stroke="${K}" stroke-width="3.5"/>` + lin(`M${xx - 11} ${yy + 4}Q${xx - 10} ${yy - 6} ${xx - 4} ${yy - 11}`, '#fff', 3.4, 'opacity=".6"') + lin(`M${xx + 6} ${yy - 9}Q${xx + 11} ${yy + 4} ${xx + 5} ${yy + 16}`, K, 1.8, 'opacity=".45"'); } return i; };
  a += zopf(1504, 226);
  a += re(1136, 536, 400, 20, 5, 'url(#balken)', 4.5) + lin('M1146 542H1530', '#f1c896', 3, 'opacity=".5"') + weg('M1170 556H1196L1170 600Z', 'url(#tb-wood)', 4) + weg('M1430 556H1456L1430 600Z', 'url(#tb-wood)', 4) + '';
  const topf = (x, c, h = 58) => g(x, 536, 1, ov(4, 0, 32, 5, '#0a1a1e', 0, 'opacity=".5"') + weg(`M-26 ${-h}Q-34 ${-h / 2} -24 0H24Q34 ${-h / 2} 26 ${-h}Z`, c, 4) + lin(`M-19 ${-h + 12}Q-24 ${-h / 2} -18 -10`, '#fff', 5, 'opacity=".5"') + re(-30, -h - 12, 60, 14, 6, 'url(#tb-cork)', 3.5));
  a += topf(1186, '#c8b89a') + topf(1258, '#8b4f6a', 48) + topf(1330, '#4f8a7a', 62) + topf(1400, '#c8b89a', 46) + topf(1472, '#c98a3e', 56);
  a += steinplatte();
  datei('bg-4-braukueche', 'Kleine Brauküche', rg('glut', [[0, '#ffb52e', 0.95], [0.5, '#f0531f', 0.5], [1, '#f0531f', 0]]) + lg('platte', 'v', [[0, '#a8a6a4'], [0.1, '#c2bfba'], [0.6, '#8d8a89'], [1, '#5c5859']]), a);
}
function steinplatte() {
  let a = `<rect x="0" y="${B}" width="1536" height="307" fill="url(#platte)"/>`; saat = 77;
  for (let i = 0; i < 130; i++) { const y = zw(B + 10, 930); a += ov(zw(0, 1536), y, zw(2, 9), zw(1, 3.4), aus(['#e6e2da', '#6d6a6b', '#7f7b7a']), 0, `opacity="${f(zw(0.25, 0.6))}"`); }
  for (const [x, y] of [[300, 790], [900, 860], [1240, 772], [560, 900]]) a += lin(`M${x} ${y}q50 -14 90 2t96 -4q30 -10 52 4`, '#efece6', 3, 'opacity=".4"');
  a += lin('M512 717L470 940M1024 717L1066 940', K, 4, 'opacity=".55"') + lin('M517 720L475 940M1029 720L1071 940', '#fff', 2.4, 'opacity=".3"');
  a += re(-10, 936, 1556, 100, 0, '#6b6768', 5) + lin('M0 944H1536', '#e6e2da', 4, 'opacity=".5"') + lin(`M0 ${B}H1536`, K, 5) + lin(`M0 ${B + 6}H1536`, '#fff', 3, 'opacity=".45"');
  return a + `<rect x="0" y="${B}" width="1536" height="40" fill="url(#kante)" opacity=".6"/>` + ov(180, 760, 300, 40, 'url(#licht)', 0, 'opacity=".55"');
}

// ---------- 5 Große Brauhalle

function halle() {
  saat = 59;
  let a = mauer(0, 0, 1536, B, 128, 62, ['#4f7478', '#3d5f66', '#5f858a', '#36535c'], '#1b2f36');
  const bogen = (cx, r, y0, h, tief) => { let s = ''; const n = Math.round(r / 11); s += `<path d="M${cx - r} ${B}V${y0}A${r} ${h} 0 0 1 ${cx + r} ${y0}V${B}Z" fill="url(#${tief})" stroke="${K}" stroke-width="6"/>`; for (let k = 0; k <= n; k++) { const w = Math.PI + (k * Math.PI) / n; const nx = Math.cos(w) / r; const ny = Math.sin(w) / h; const c = mix('#8fa6a4', '#5d7a7c', rnd()); const t = `transform="translate(${f(cx + (r + 24) * Math.cos(w))},${f(y0 + (h + 24) * Math.sin(w))}) rotate(${f((Math.atan2(ny, nx) * 180) / Math.PI + 90)})"`; const b = (Math.PI * (r + h) * 0.52) / n; s += `<rect x="${f(-b / 2)}" y="-24" width="${f(b)}" height="48" rx="6" fill="${c}" stroke="${K}" stroke-width="4" ${t}/><path d="M${f(-b / 2 + 7)} -16h${f(b * 0.5)}" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round" ${t}/>`; }
    for (let y = y0 + 30; y < B; y += 56) for (const s2 of [-1, 1]) s += re(cx + s2 * (r + 24) - 27, y, 54, Math.min(52, B - y), 6, mix('#8fa6a4', '#5d7a7c', rnd()), 4) + lin(`M${cx + s2 * (r + 24) - 18} ${y + 8}h24`, '#fff', 3, 'opacity=".3"'); return s; };
  a += bogen(768, 300, 380, 250, 'tiefe');
  a += `<clipPath id="bo"><path d="M471 ${B}V380A297 247 0 0 1 1065 380V${B}Z"/></clipPath><g clip-path="url(#bo)">`;
  // Zweiter Bogen und Brautürme im Nebel
  for (const [x, w, h] of [[560, 90, 250], [700, 70, 190], [880, 84, 220], [992, 70, 170]]) a += `<g opacity=".34">${re(x - w / 2, 700 - h, w, h + 30, 20, '#b5784a')}${ov(x, 700 - h, w / 2, 26, '#d69a68')}${re(x - 9, 640 - h, 18, 60, 4, '#b5784a')}${re(x - w / 2 - 4, 730 - h * 0.7, w + 8, 10, 3, '#e0ab6a')}</g>`;
  for (let i = 0; i < 9; i++) a += ov(zw(440, 1100), zw(620, 720), zw(110, 200), zw(20, 44), '#d8f0ee', 0, `opacity="${f(zw(0.06, 0.13))}"`);
  a += '</g>' + daemmung(0.62);
  // Kupferrohre
  a += rohr('M130 92V420Q130 470 180 470H260Q310 470 310 520V740', 42) + rohr('M1420 92V330Q1420 390 1360 390H1300Q1244 390 1244 450V740', 42) + rohr('M44 92V740', 34) + rohr('M1498 92V740', 34) + rohr('M-20 92H1556', 50) + [44, 130, 1420, 1498].map((x) => muffe(x, 134, true, x === 130 || x === 1420 ? 42 : 34)).join('');
  for (const x of [250, 470, 768, 1066, 1290]) a += muffe(x, 92, false, 50); for (const [x, y] of [[130, 190], [130, 400], [310, 560], [1420, 200], [1244, 480], [1244, 640], [310, 690]]) a += muffe(x, y, true, 42); for (const y of [240, 470, 650]) a += muffe(44, y, true, 34) + muffe(1498, y, true, 34);
  a += handrad(130, 296, 44) + handrad(1420, 292, 42, '#d9913f') + handrad(310, 624, 34, '#3f8f9a') + handrad(1244, 562, 36);
  const uhr = (x, y, r, w) => ov(x, y, r, r, 'url(#tb-brs)', 4.5) + ov(x, y, r * 0.78, r * 0.78, 'url(#tb-par)', 3) + Array.from({ length: 7 }, (_, k) => { const q = ((150 + k * 40) * Math.PI) / 180; return lin(`M${f(x + r * 0.56 * Math.cos(q))} ${f(y + r * 0.56 * Math.sin(q))}L${f(x + r * 0.7 * Math.cos(q))} ${f(y + r * 0.7 * Math.sin(q))}`, K, 3); }).join('') + lin(`M${x} ${y}L${f(x + r * 0.5 * Math.cos(w))} ${f(y + r * 0.5 * Math.sin(w))}`, '#a92c25', 5) + ov(x, y, 5, 5, K) + `<path d="M${f(x - r * 0.7)} ${f(y - r * 0.2)}A${f(r * 0.72)} ${f(r * 0.72)} 0 0 1 ${f(x - r * 0.15)} ${f(y - r * 0.7)}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  a += re(212, 442, 18, 34, 3, 'url(#tb-copH)', 3.5) + uhr(221, 408, 42, -1) + re(1322, 356, 18, 34, 3, 'url(#tb-copH)', 3.5) + uhr(1331, 322, 42, -2.2);
  a += wolke(330, 210, 1.1, '#f2fbfa', 0.5) + wolke(1100, 190, 1.2, '#f2fbfa', 0.45) + wolke(196, 560, 0.7, '#f2fbfa', 0.4) + wolke(1330, 500, 0.85, '#f2fbfa', 0.42);
  a += laterne(396, 168, 0.85) + laterne(1142, 164, 0.85);
  a += steinboden(['#7f9290', '#6a7f80', '#93a29c'], '#22363b', 0.32, '#fff') + '<rect x="0" y="717" width="1536" height="56" fill="url(#kante)" opacity=".7"/>' + ov(396, 770, 240, 34, 'url(#licht)', 0, 'opacity=".45"') + ov(1142, 770, 240, 34, 'url(#licht)', 0, 'opacity=".35"');
  datei('bg-5-brauhalle', 'Große Brauhalle', lg('tiefe', 'v', [[0, '#0e1d24'], [0.6, '#1c3a42'], [1, '#3a5f62']]), a);
}

// ---------- 6 Saal des Meistertranks

function saal() {
  saat = 71;
  let a = '<rect width="1536" height="717" fill="url(#nacht)"/>';
  // Rundwand mit Säulen
  for (let i = 0; i < 9; i++) { const x = 170 + i * 150; a += `<path d="M${x - 58} 717V470A58 74 0 0 1 ${x + 58} 470V717Z" fill="#241a4e" stroke="${K}" stroke-width="4"/><path d="M${x - 44} 717V474A44 60 0 0 1 ${x + 44} 474V717Z" fill="#1a1340"/>` + `<path d="M${x - 50} 470A50 66 0 0 1 ${x} 404" fill="none" stroke="#8f7ae0" stroke-width="3" opacity=".6"/>`; }
  a += re(-10, 352, 1556, 26, 0, 'url(#gold)', 4.5) + lin('M0 359H1536', '#fff6cf', 3, 'opacity=".6"'); for (let x = 24; x < 1536; x += 62) a += `<path d="M${x} 390l13 13l-13 13l-13 -13Z" fill="#e0ab45" stroke="${K}" stroke-width="2.6"/>`;
  a += re(-10, 424, 1556, 9, 0, 'url(#gold)', 3);
  // Glaskuppel
  a += `<clipPath id="ku"><path d="M96 352Q150 -120 768 -120T1440 352Z"/></clipPath><path d="M96 352Q150 -120 768 -120T1440 352Z" fill="url(#sternhimmel)" stroke="${K}" stroke-width="6"/><g clip-path="url(#ku)">`;
  a += `<path d="M300 380Q620 180 960 120T1500 -40V60Q1200 120 980 190T420 400Z" fill="#8f7ae0" opacity=".16"/>`;
  for (let i = 0; i < 150; i++) a += ov(zw(110, 1430), zw(4, 344), zw(0.9, 2.6), zw(0.9, 2.6), aus(['#fff', '#ffe9b0', '#cfd8ff']), 0, `opacity="${f(zw(0.4, 1))}"`);
  for (const [x, y, r] of [[620, 90, 9], [930, 60, 11], [1120, 170, 9], [820, 210, 7], [1260, 260, 8], [540, 230, 8]]) a += `<path d="M${x} ${y - r}l${r * 0.25} ${r * 0.75}l${r * 0.75} ${r * 0.25}l${-r * 0.75} ${r * 0.25}l${-r * 0.25} ${r * 0.75}l${-r * 0.25} ${-r * 0.75}l${-r * 0.75} ${-r * 0.25}l${r * 0.75} ${-r * 0.25}Z" fill="#fff6d0"/>`;
  a += ov(368, 176, 190, 190, 'url(#mond)') + ov(368, 176, 62, 62, '#fff4cf', 4) + ov(350, 160, 13, 11, '#e6d3a0') + ov(388, 190, 17, 14, '#e6d3a0') + ov(358, 204, 8, 7, '#e6d3a0') + ov(394, 152, 7, 6, '#e6d3a0') + '</g>';
  const streb = (d, w = 9) => lin(d, K, w + 6) + lin(d, '#d39a38', w) + lin(d, '#fff0b8', 2.2, 'transform="translate(-2,-1)" opacity=".7"');
  a += streb('M432 352Q470 60 700 -40') + streb('M1104 352Q1066 60 836 -40') + streb('M768 352V-20') + streb('M196 170Q768 110 1340 170', 7) + streb('M96 352Q150 -120 768 -120T1440 352', 14);
  a += `<path d="M250 0L420 0L1130 717H470Z" fill="url(#kegel)"/>` + daemmung(0.34);
  // Regale mit Kristallen und Gefäßen
  const V = ['#e6c4ff', '#a45fe0', '#5a2a9c']; const BL = ['#c4f0ff', '#3fa8dc', '#1c5a9a']; const R = ['#ffd0e0', '#e0608e', '#8c2a5c']; const GR = ['#d6ffd0', '#4fc48a', '#1c7a5c'];
  const gefaess = (x, y, s, c) => g(x, y, s, ov(4, 0, 40, 7, '#0a0510', 0, 'opacity=".5"') + weg('M-24 -84Q-46 -60 -38 -24Q-32 0 -16 0H16Q32 0 38 -24Q46 -60 24 -84Z', c, 4) + `<path d="M14 0H16Q32 0 38 -24Q46 -60 24 -84H10Q36 -50 14 0Z" fill="#120810" opacity=".3"/>` + lin('M-26 -66Q-34 -44 -28 -24', '#fff', 6, 'opacity=".55"') + lin('M-39 -40Q0 -30 39 -40', '#e0ab45', 6) + weg('M-26 -84H26L22 -100H-22Z', 'url(#tb-brsH)', 4) + ov(0, -106, 13, 9, '#a92c25', 3.5) + lin('M14 -94Q26 -84 22 -66', '#a92c25', 5));
  const turm = (x) => { let s = re(x, 210, 236, B - 210, 8, '#1c1238', 5) + re(x + 14, 226, 208, B - 232, 4, '#2c1f58'); s += re(x - 12, 192, 260, 26, 7, 'url(#gold)', 4.5) + weg(`M${x + 20} 192Q${x + 118} 120 ${x + 216} 192Z`, '#3a2a70', 5) + `<path d="M${x + 118} 150l12 14l-12 14l-12 -14Z" fill="#e0ab45" stroke="${K}" stroke-width="3"/>`; return s; };
  const fach = (x, y) => re(x + 6, y, 224, 16, 4, '#4a3888', 4) + lin(`M${x + 14} ${y + 5}H${x + 222}`, '#e0ab45', 3) + `<rect x="${x + 12}" y="${y + 18}" width="212" height="14" fill="url(#kante)"/>`;
  a += turm(26) + kristall(96, 340, 0.82, V) + gefaess(196, 340, 0.82, '#3f6fae') + fach(26, 340) + gefaess(88, 472, 0.86, '#6d3f9a') + kristall(188, 472, 0.86, BL) + fach(26, 472) + kristall(90, 604, 0.9, GR) + gefaess(192, 604, 0.92, '#8c3a5c') + fach(26, 604) + re(20, 210, 22, 507, 5, 'url(#gold)', 4) + re(246, 210, 22, 507, 5, 'url(#gold)', 4);
  a += turm(1274) + gefaess(1342, 340, 0.82, '#8c3a5c') + kristall(1442, 340, 0.84, BL) + fach(1274, 340) + kristall(1346, 472, 0.86, R) + gefaess(1446, 472, 0.86, '#2f7a7a') + fach(1274, 472) + gefaess(1340, 604, 0.92, '#3f6fae') + kristall(1442, 604, 0.92, V) + fach(1274, 604) + re(1268, 210, 22, 507, 5, 'url(#gold)', 4) + re(1494, 210, 22, 507, 5, 'url(#gold)', 4);
  // Podest
  a += `<rect x="0" y="${B}" width="1536" height="307" fill="url(#podest)"/>`; for (const y of [772, 846]) a += lin(`M0 ${y}H1536`, '#0c0820', 3, 'opacity=".6"'); for (const [x1, x2] of [[640, 590], [896, 946], [384, 240], [1152, 1296], [128, -110], [1408, 1646]]) a += lin(`M${x1} ${B}L${x2} 932`, '#0c0820', 3, 'opacity=".6"');
  a += `<path d="M560 ${B}H1000L1130 932H470Z" fill="#cbb8ff" opacity=".17"/>` + [[150, 750, 200], [1280, 800, 240], [420, 880, 160], [1000, 750, 130]].map(([x, y, w]) => lin(`M${x} ${y}h${w}`, '#b9a4ff', 4, 'opacity=".3"')).join('');
  a += re(-10, 932, 1556, 24, 0, 'url(#gold)', 5) + lin('M0 939H1536', '#fff6cf', 3.4, 'opacity=".7"') + '<rect x="0" y="956" width="1536" height="68" fill="#150d30"/>' + lin(`M0 ${B}H1536`, K, 5) + lin(`M0 ${B + 6}H1536`, '#e0ab45', 4) + `<rect x="0" y="${B + 8}" width="1536" height="40" fill="url(#kante)" opacity=".6"/>`;
  datei('bg-6-meistertrank', 'Saal des Meistertranks', lg('nacht', 'v', [[0, '#1c1440'], [0.5, '#3a2a70'], [1, '#2a1e58']]) + lg('sternhimmel', 'v', [[0, '#0c1038'], [1, '#33307a']]) + rg('mond', [[0, '#fff0c0', 0.7], [0.4, '#c8b8ff', 0.25], [1, '#c8b8ff', 0]]) + lg('kegel', 'v', [[0, '#e8dcff', 0.28], [1, '#cbb8ff', 0.1]]) + lg('gold', 'v', [[0, '#fff0b8'], [0.4, '#e0ab45'], [1, '#7a4f16']]) + lg('podest', 'v', [[0, '#3a2f66'], [0.35, '#4a3d80'], [1, '#1f1740']]), a);
}

// ---------- 7 Brauereifest

function fest() {
  saat = 83;
  let a = '<rect width="1536" height="1024" fill="url(#abend)"/>';
  for (let i = 0; i < 80; i++) a += ov(zw(0, 1536), zw(6, 360), zw(0.9, 2.3), zw(0.9, 2.3), '#fff6d8', 0, `opacity="${f(zw(0.3, 0.9))}"`);
  const feuerwerk = (x, y, r, c) => { let s = ov(x, y, r * 1.2, r * 1.2, c, 0, 'opacity=".12"'); for (let k = 0; k < 16; k++) { const w = (k * Math.PI) / 8; const q = k % 2 ? 0.72 : 1; s += lin(`M${f(x + r * 0.3 * Math.cos(w))} ${f(y + r * 0.3 * Math.sin(w))}L${f(x + r * 0.8 * q * Math.cos(w))} ${f(y + r * 0.8 * q * Math.sin(w))}`, c, 4.5) + ov(x + r * q * Math.cos(w), y + r * q * Math.sin(w), 4.4, 4.4, '#fff6d0'); } return s; };
  a += feuerwerk(620, 128, 74, '#ffb0d0') + feuerwerk(900, 96, 58, '#a8e4ff') + feuerwerk(1040, 200, 42, '#ffe08a') + feuerwerk(480, 226, 38, '#c8ff9a');
  a += weg('M-20 500Q200 400 420 470T900 440T1300 420T1560 480V760H-20Z', '#33305c', 0);
  // Hofgebäude mit Fachwerk
  const haus = (x, w, y, dach) => { let s = re(x, y, w, B - y, 0, 'url(#hputz)', 5); for (let q = x; q <= x + w; q += w / 4) s += re(q - 8, y, 16, B - y, 0, 'url(#tb-woodH)', 3); s += re(x - 6, y + (B - y) * 0.48, w + 12, 18, 3, 'url(#balken)', 4); for (let i = 0; i < 4; i++) { const q = x + (i * w) / 4 + 8; const e = q + w / 4 - 16; s += i % 2 ? lin(`M${q + 6} ${y + (B - y) * 0.46}L${e - 6} ${y + 16}`, K, 17) + lin(`M${q + 6} ${y + (B - y) * 0.46}L${e - 6} ${y + 16}`, '#8f5730', 10) : ov((q + e) / 2, y + 74, 70, 64, 'url(#licht)') + re((q + e) / 2 - 24, y + 36, 48, 66, 24, '#ffd77a', 4.5) + lin(`M${(q + e) / 2} ${y + 36}v66M${(q + e) / 2 - 24} ${y + 72}h48`, '#6d3f20', 5); } return s + weg(`M${x - 34} ${y + 6}L${x + w * 0.2} ${y - dach}H${x + w * 0.8}L${x + w + 34} ${y + 6}Z`, 'url(#hdach)', 5.5) + Array.from({ length: 4 }, (_, r) => lin(`M${f(x - 10 + r * w * 0.05)} ${f(y - 16 - (r * dach) / 4.4)}H${f(x + w + 10 - r * w * 0.05)}`, K, 2.8, 'opacity=".5"')).join('') + lin(`M${x - 22} ${y - 2}L${x + w * 0.2 + 4} ${y - dach + 6}`, '#ffc6b8', 5, 'opacity=".5"'); };
  a += haus(-40, 380, 380, 150) + haus(1190, 400, 360, 160) + haus(430, 676, 470, 120);
  a += daemmung(0.8);
  a += `<path d="M640 717V610A128 128 0 0 1 896 610V717Z" fill="#241624" stroke="${K}" stroke-width="6"/>` + Array.from({ length: 11 }, (_, k) => { const w = Math.PI + (k * Math.PI) / 10; return `<rect x="-20" y="-16" width="40" height="32" rx="6" fill="${mix('#a89a90', '#7d7070', rnd())}" stroke="${K}" stroke-width="3.5" transform="translate(${f(768 + 140 * Math.cos(w))},${f(610 + 140 * Math.sin(w))}) rotate(${f((w * 180) / Math.PI + 90)})"/>`; }).join('');
  // Wimpel und Lampions
  const kette = (x1, y1, x2, y2, durch, n) => { const p = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + durch * 4 * t * (1 - t)]; const c = ['#ef6f5c', '#ffd15c', '#5cb8a8', '#8d6fe0', '#ff9a4d']; let s = lin(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + durch * 2} ${x2} ${y2}`, K, 4); for (let i = 0; i < n; i++) { const [px, py] = p((i + 0.5) / n); s += weg(`M${f(px - 20)} ${f(py - 2)}L${f(px + 20)} ${f(py + 2)}L${f(px)} ${f(py + 46)}Z`, c[i % 5], 3.5) + lin(`M${f(px - 12)} ${f(py + 6)}L${f(px - 3)} ${f(py + 30)}`, '#fff', 3, 'opacity=".45"'); } return s; };
  a += kette(-10, 230, 520, 250, 66, 11) + kette(1016, 250, 1546, 220, 68, 11) + kette(300, 330, 1240, 330, 60, 18);
  const lampion = (x, y, r, c, h) => ov(x, y, r * 2.7, r * 2.7, 'url(#licht)', 0, 'opacity=".8"') + lin(`M${x} ${y - r - 46}V${y - r}`, K, 3.5) + ov(x, y, r, r * 0.92, c, 4) + ov(x - r * 0.1, y, r * 0.62, r * 0.7, h, 0, 'opacity=".55"') + [0.35, 0.72].map((q) => `<ellipse cx="${x}" cy="${y}" rx="${f(r * q)}" ry="${f(r * 0.92)}" fill="none" stroke="${K}" stroke-width="2" opacity=".45"/>`).join('') + re(x - r * 0.4, y - r - 3, r * 0.8, 10, 4, 'url(#tb-brsH)', 3) + re(x - r * 0.4, y + r * 0.92 - 6, r * 0.8, 10, 4, 'url(#tb-brsH)', 3) + lin(`M${x} ${y + r}v20`, '#ffd15c', 4) + `<path d="M${f(x - r * 0.68)} ${f(y - r * 0.1)}A${f(r * 0.7)} ${f(r * 0.7)} 0 0 1 ${f(x - r * 0.3)} ${f(y - r * 0.6)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  a += lin('M-10 60Q768 210 1546 50', K, 5) + lampion(130, 156, 38, '#ef6f5c', '#ffd0a8') + lampion(300, 186, 32, '#ffd15c', '#fff6d0') + lampion(1240, 184, 34, '#5cb8a8', '#d0fff0') + lampion(1400, 150, 38, '#b07ae8', '#f0dcff');
  // Getränkestand links
  a += re(24, 452, 18, 270, 4, 'url(#tb-woodH)', 4.5) + re(318, 452, 18, 270, 4, 'url(#tb-woodH)', 4.5) + '<rect x="42" y="462" width="276" height="150" fill="#2a1420" opacity=".55"/>';
  a += weg('M6 470L34 392H326L354 470Z', '#f6ead0', 5); for (let i = 0; i < 7; i += 2) a += `<path d="M${f(34 + i * 41.7)} 392h41.7l${f((i + 1 - 3.5) * 8 - (i + 1 - 3.5) * 0)} 78h-49.7Z" fill="#c8453a" opacity=".0"/>`;
  for (let i = 0; i < 8; i++) { const o1 = 34 + i * 36.5; const u1 = 6 + i * 43.5; const c = i % 2 ? '#f6ead0' : '#c8453a'; a += weg(`M${f(o1)} 392H${f(o1 + 36.5)}L${f(u1 + 43.5)} 470H${f(u1)}Z`, c, 3) + weg(`M${f(u1)} 470H${f(u1 + 43.5)}Q${f(u1 + 43.5)} 494 ${f(u1 + 21.7)} 494T${f(u1)} 470Z`, c, 3.5); }
  a += lin('M40 398L16 462', '#fff', 5, 'opacity=".5"');
  const glas = (x, y, c, h) => ov(x + 3, y, 20, 4, '#120810', 0, 'opacity=".45"') + weg(`M${x - 17} ${y - 52}H${x + 17}L${x + 13} ${y}H${x - 13}Z`, '#e3f2f2', 3.5, 'fill-opacity=".85"') + weg(`M${x - 15.5} ${y - 38}H${x + 15.5}L${x + 12} ${y - 3}H${x - 12}Z`, c, 0) + ov(x, y - 38, 15.5, 3.6, h) + lin(`M${x - 10} ${y - 44}L${x - 8} ${y - 8}`, '#fff', 3.6, 'opacity=".75"') + lin(`M${x + 5} ${y - 42}L${x + 13} ${y - 74}`, K, 6.5) + lin(`M${x + 5} ${y - 42}L${x + 13} ${y - 74}`, '#ffd15c', 3);
  a += glas(72, 604, '#8b3fd0', '#ecd0ff') + glas(124, 604, '#2f9fd8', '#d3f5ff') + glas(176, 604, '#4fbf5a', '#dcffb8') + glas(228, 604, '#ff9434', '#fff0bf') + glas(280, 604, '#e0608e', '#ffd0e0');
  a += re(8, 604, 344, 20, 5, 'url(#balken)', 4.5) + re(22, 624, 316, 98, 4, 'url(#tb-wood)', 4.5) + [74, 128, 182, 236, 290].map((x) => lin(`M${x} 626V720`, '#4b2813', 3, 'opacity=".7"')).join('') + blumenkranz(180, 650, 130);
  // Fässer rechts
  a += fass(1228, 736, 1.02, true) + fass(1378, 740, 1.08, true) + fass(1494, 738, 0.95) + fass(1306, 582, 0.98, true) + fass(1440, 582, 0.92, true);
  for (let i = 0; i < 22; i++) { const [x, y] = [zw(360, 1180), zw(380, 700)]; a += ov(x, y, 11, 11, '#e8ff8a', 0, 'opacity=".22"') + ov(x, y, 3.2, 3.2, '#fbffd0'); }
  const [d, b] = holzboden('steg', '#b98458', '#8d5c3a', '#50301e');
  a += b + '<rect x="0" y="717" width="1536" height="52" fill="url(#kante)" opacity=".6"/>' + ov(180, 770, 260, 34, 'url(#licht)', 0, 'opacity=".5"') + ov(1340, 780, 260, 34, 'url(#licht)', 0, 'opacity=".4"');
  datei('bg-7-fest', 'Brauereifest', d + lg('abend', 'v', [[0, '#241a50'], [0.4, '#5a3678'], [0.7, '#c86a78']]) + lg('hputz', 'd', [[0, '#f0d0a0'], [0.6, '#b98a6c'], [1, '#6f4a54']]) + lg('hdach', 'v', [[0, '#a85a5a'], [1, '#5a2c48']]), a);
}

start(); keller(); messkammer(); kueche(); halle(); saal(); fest();
