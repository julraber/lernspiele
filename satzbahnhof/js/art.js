// Zeichnungen: Waggons, Loks, Kupplungshaken, Kuppel und die Hintergründe.
// Alles sind reine Text-Funktionen (SVG als Zeichenkette), damit sie auch im Prüfskript laufen.
import { GLIEDER } from './saetze.js';

export const FONT = "ui-rounded, 'SF Pro Rounded', Nunito, 'Segoe UI', system-ui, sans-serif";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let ctx = null;
export function textWidth(text, size = 17, weight = 600) {
  if (typeof document !== 'undefined') {
    ctx ||= document.createElement('canvas').getContext('2d');
    ctx.font = `${weight} ${size}px ${FONT}`;
    return Math.ceil(ctx.measureText(text).width);
  }
  return Math.ceil(text.length * size * 0.56);
}

const WOOD = '#b2814c';
const IRON = '#3d3632';
const BRASS = '#c9a24a';
export const LOK_RED = '#8e2a22';

// Kleine Linien-Symbole für adverbiale Bestimmungen (lucide)
export const ADV_ICONS = {
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
};

function wheel(cx, cy, r, { rim = '#4a433d', hub = '#9a8f80', fill = '#2b2724', spokes = 6 } = {}) {
  let sp = '';
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * 2 * i) / spokes;
    sp += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * (r - 2)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r - 2)).toFixed(1)}"/>`;
  }
  return `<g class="wheel"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${rim}" stroke-width="3"/><g stroke="${rim}" stroke-width="1.6">${sp}</g><circle cx="${cx}" cy="${cy}" r="${Math.max(2.5, r / 4)}" fill="${hub}"/></g>`;
}

// ---------------------------------------------------------------- Waggon

// Höhe 100, die Räder stehen bei y = 93 auf der Schiene
export function wagon({ text = '', g = null, lamp = null, cargo = false, minW = 96 } = {}) {
  const tw = text ? textWidth(text) : 0;
  const icon = g && GLIEDER[g]?.icon;
  const plateW = text ? tw + 22 + (icon ? 22 : 0) : 0;
  const W = Math.max(minW, plateW + 40);
  const color = g ? GLIEDER[g].farbe : WOOD;
  const a = Math.max(26, Math.round(W * 0.2));
  const b = W - a;
  const line = g ? 'rgba(0,0,0,0.18)' : '#87592e';
  let grain = '';
  if (!g) {
    for (let x = 22; x < W - 22; x += 37) grain += `<path d="M${x} 21 q6 2 12 0 t12 0" stroke="#c99a62" stroke-width="1" fill="none" opacity="0.6"/><path d="M${x + 14} 47 q6 2 12 0 t12 0" stroke="#c99a62" stroke-width="1" fill="none" opacity="0.6"/>`;
  }
  const rust = g ? '' : `<ellipse cx="17" cy="62" rx="6" ry="3" fill="#8b4a25" opacity="0.45"/><ellipse cx="${W - 20}" cy="24" rx="4" ry="2.5" fill="#8b4a25" opacity="0.4"/>`;
  const rivets = [20, 32, 44, 56].map((y) => `<circle cx="11" cy="${y}" r="1.4"/><circle cx="${W - 11}" cy="${y}" r="1.4"/>`).join('');
  const cargoSvg = cargo
    ? `<rect x="${W * 0.18}" y="2" width="22" height="16" rx="1.5" fill="#c79b62" stroke="#8a6234"/><path d="M${W * 0.18} 10 h22" stroke="#8a6234"/><rect x="${W * 0.5}" y="-2" width="18" height="20" rx="6" fill="#7b5534" stroke="#553a22"/><path d="M${W * 0.5} 4 h18 M${W * 0.5} 12 h18" stroke="#553a22"/><rect x="${W * 0.72}" y="5" width="16" height="13" rx="1.5" fill="#d1a86f" stroke="#8a6234"/>`
    : '';
  const plate = text
    ? `<rect x="${(W - plateW) / 2}" y="27" width="${plateW}" height="28" rx="4" fill="#f4ecd8" stroke="rgba(0,0,0,0.22)"/>${
        icon ? `<g transform="translate(${(W - plateW) / 2 + 9} 33) scale(0.68)" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ADV_ICONS[icon]}</g>` : ''
      }<text class="wtext" x="${W / 2 + (icon ? 11 : 0)}" y="46.5" text-anchor="middle">${esc(text)}</text>`
    : '';
  const lampSvg =
    lamp === null
      ? ''
      : `<g class="lamp${lamp ? ' on' : ''}"><rect x="${W - 30}" y="3" width="2" height="10" fill="${IRON}"/><rect x="${W - 36}" y="0" width="14" height="10" rx="3" fill="${IRON}"/><circle cx="${W - 29}" cy="5" r="3.6" fill="${lamp ? '#5fd38a' : '#8a837a'}"/></g>`;
  return {
    w: W,
    h: 100,
    svg: `<svg class="car" viewBox="0 -4 ${W} 104" width="${W}" height="104" aria-hidden="true">
      <ellipse cx="${W / 2}" cy="95" rx="${W / 2 - 4}" ry="3" fill="rgba(0,0,0,0.22)"/>
      ${cargoSvg}
      <rect x="2" y="68" width="${W - 4}" height="9" rx="2" fill="${IRON}"/>
      <rect x="0" y="66" width="5" height="11" rx="1.5" fill="#5b524b"/><rect x="${W - 5}" y="66" width="5" height="11" rx="1.5" fill="#5b524b"/>
      <rect x="${a - 13}" y="74" width="26" height="6" rx="2" fill="#4b433d"/><rect x="${b - 13}" y="74" width="26" height="6" rx="2" fill="#4b433d"/>
      ${wheel(a, 82, 11)}${wheel(b, 82, 11)}
      <rect class="body" x="6" y="14" width="${W - 12}" height="56" rx="3" fill="${color}"/>
      <path d="M6 28.5 H${W - 6} M6 42.5 H${W - 6} M6 56.5 H${W - 6}" stroke="${line}" stroke-width="1.4"/>
      ${grain}${rust}
      <rect x="6" y="14" width="10" height="56" fill="${IRON}" opacity="0.92"/><rect x="${W - 16}" y="14" width="10" height="56" fill="${IRON}" opacity="0.92"/>
      <g fill="#8d8378">${rivets}</g>
      <rect x="4" y="11" width="${W - 8}" height="5" rx="2" fill="#4e4540"/>
      ${plate}${lampSvg}
    </svg>`,
  };
}

// ---------------------------------------------------------------- Lok

// Höhe 124, Räder stehen bei y = 117. Fährt nach links (Schornstein links). turned = nach rechts.
export function lok({ text = '', turned = false, small = false } = {}) {
  const tw = text ? textWidth(text, 18, 700) : 30;
  const boil = Math.max(small ? 64 : 84, tw + 32);
  const xb = 18 + boil;
  const W = xb + 58;
  const wy = 101;
  const wr = small ? 13 : 16;
  const wx = small ? [18 + boil * 0.4, xb + 22] : [18 + boil * 0.3, 18 + boil * 0.72, xb + 24];
  const bands = [0.18, 0.5, 0.82].map((f) => `<rect x="${(18 + boil * f).toFixed(1)}" y="52" width="4" height="38" fill="${BRASS}"/>`).join('');
  const shapes = `
    <ellipse cx="${W / 2}" cy="119" rx="${W / 2 - 4}" ry="3.5" fill="rgba(0,0,0,0.25)"/>
    <rect x="4" y="86" width="${W - 8}" height="11" rx="2" fill="#2c2422"/>
    <path d="M2 108 L18 88 L22 88 L22 108 Z" fill="#3a302c"/>
    <rect x="0" y="86" width="6" height="12" rx="1.5" fill="#5b524b"/><rect x="${W - 6}" y="86" width="6" height="12" rx="1.5" fill="#5b524b"/>
    <rect x="18" y="50" width="${boil}" height="40" rx="9" fill="${LOK_RED}"/>
    <rect x="18" y="50" width="${boil}" height="8" rx="4" fill="#a8392f" opacity="0.8"/>
    ${bands}
    <rect x="12" y="47" width="16" height="45" rx="5" fill="#2f2725"/>
    <circle cx="20" cy="69" r="4" fill="#5b524b"/>
    <rect x="28" y="26" width="15" height="26" fill="#2f2725"/>
    <path d="M24 18 h23 l-3 10 h-17 z" fill="#3b322f"/>
    <rect x="23" y="16" width="25" height="4" rx="2" fill="${BRASS}"/>
    <path d="M${18 + boil * 0.62 - 12} 51 a12 11 0 0 1 24 0 z" fill="${BRASS}"/>
    <rect x="${18 + boil * 0.62 - 3}" y="36" width="6" height="6" rx="2" fill="${BRASS}"/>
    <rect x="6" y="40" width="10" height="9" rx="2.5" fill="#2f2725"/><circle cx="9" cy="44.5" r="3.4" fill="#ffe7a0"/>
    <rect x="${xb}" y="28" width="54" height="62" rx="3" fill="#7a231d"/>
    <rect x="${xb - 5}" y="20" width="64" height="10" rx="3" fill="#2f2725"/>
    <rect x="${xb + 13}" y="38" width="28" height="22" rx="3" fill="#f6d79a" stroke="${BRASS}" stroke-width="2.5"/>
    <path d="M${xb + 13} 49 h28" stroke="${BRASS}" stroke-width="1.5"/>
    <g fill="${BRASS}">${[34, 66, 82].map((y) => `<circle cx="${xb + 5}" cy="${y}" r="1.5"/><circle cx="${xb + 49}" cy="${y}" r="1.5"/>`).join('')}</g>
    ${wx.map((x) => wheel(Math.round(x), wy, wr, { fill: LOK_RED, rim: BRASS, hub: '#e2c06a', spokes: 8 })).join('')}
    <rect class="rod" x="${wx[0] - 3}" y="${wy + 4}" width="${wx[wx.length - 1] - wx[0] + 6}" height="4" rx="2" fill="#b7b0a5"/>
    <g class="steam">
      <circle cx="35" cy="6" r="9" fill="#f4f1ea"/><circle cx="48" cy="-2" r="12" fill="#ece8df"/><circle cx="64" cy="-8" r="14" fill="#f4f1ea"/>
    </g>
    <g class="sparks" stroke="#ffb02e" stroke-width="2.2" stroke-linecap="round">
      ${wx.map((x) => `<path d="M${x - 8} 117 l-9 -5 M${x - 4} 118 l-6 -9 M${x + 6} 117 l10 -4"/>`).join('')}
    </g>`;
  const plateW = tw + 20;
  const px = 18 + (boil - plateW) / 2;
  const plateX = turned ? W - px - plateW : px;
  const plate = text
    ? `<rect x="${plateX}" y="57" width="${plateW}" height="26" rx="3" fill="#e5c46c" stroke="#8a6a24" stroke-width="1.5"/><text class="ltext" x="${plateX + plateW / 2}" y="76" text-anchor="middle">${esc(text)}</text>`
    : '';
  const scale = small ? 0.84 : 1;
  return {
    w: Math.round(W * scale),
    h: Math.round(124 * scale),
    svg: `<svg class="loco${turned ? ' turned' : ''}" viewBox="0 -24 ${W} 148" width="${Math.round(W * scale)}" height="${Math.round(148 * scale)}" aria-hidden="true">
      <g${turned ? ` transform="translate(${W} 0) scale(-1 1)"` : ''}>${shapes}</g>${plate}
    </svg>`,
  };
}

// ---------------------------------------------------------------- Kupplungshaken (Konjunktion)

export function konj(text) {
  const tw = textWidth(text, 17, 700);
  const W = tw + 44;
  return {
    w: W,
    svg: `<svg class="hook" viewBox="0 -4 ${W} 104" width="${W}" height="104" aria-hidden="true">
      <path d="M8 70 H${W}" stroke="#8a6a24" stroke-width="7" stroke-linecap="round"/>
      <path d="M8 70 H${W}" stroke="${BRASS}" stroke-width="4" stroke-linecap="round"/>
      <path d="M12 70 c-10 0 -10 14 0 14 c6 0 7 -5 7 -8" fill="none" stroke="#8a6a24" stroke-width="5" stroke-linecap="round"/>
      <path d="M12 70 c-10 0 -10 14 0 14 c6 0 7 -5 7 -8" fill="none" stroke="#e2c06a" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${W / 2 - 14} 66 L${W / 2 - 10} 56 M${W / 2 + 14} 66 L${W / 2 + 10} 56" stroke="#6b5a3a" stroke-width="2"/>
      <rect x="${(W - tw - 20) / 2}" y="30" width="${tw + 20}" height="27" rx="4" fill="#e5c46c" stroke="#8a6a24" stroke-width="1.5"/>
      <text class="ktext" x="${W / 2}" y="49" text-anchor="middle">${esc(text)}</text>
    </svg>`,
  };
}

// ---------------------------------------------------------------- Kuppel, der Rangier-Roboter

// Posen: winken, denken, signal, jubel, schieben
export function kuppel(pose = 'winken') {
  const body = '#7f93a6';
  const dark = '#46586a';
  const arm = (x, y, rot, hand = '') =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-4" y="0" width="8" height="26" rx="4" fill="${dark}"/><circle cx="0" cy="0" r="5" fill="${BRASS}"/><circle cx="0" cy="28" r="6" fill="${dark}"/>${hand}</g>`;
  const kelle = `<g transform="translate(0 30)"><rect x="-1.5" y="0" width="3" height="20" fill="#6b4a32"/><circle cx="0" cy="26" r="10" fill="#fff" stroke="#b8322a" stroke-width="5"/></g>`;
  const P = {
    winken: { l: arm(28, 82, 30), r: arm(92, 82, -150, kelle), tilt: 0, eyes: 'open' },
    denken: { l: arm(28, 82, 25), r: arm(90, 80, -200, kelle.replace('translate(0 30)', 'translate(0 30) rotate(30)')), tilt: -8, eyes: 'up' },
    signal: { l: arm(28, 82, 20), r: arm(92, 80, -175, kelle), tilt: 0, eyes: 'open' },
    jubel: { l: arm(28, 80, 155), r: arm(92, 80, -155, kelle), tilt: 0, eyes: 'happy' },
    schieben: { l: arm(30, 84, -80), r: arm(88, 84, -100, kelle.replace('rotate', '')), tilt: 12, eyes: 'squint' },
  }[pose] || {};
  const eye = (cx) =>
    P.eyes === 'happy'
      ? `<path d="M${cx - 8} 54 q8 -9 16 0" stroke="#2a2f36" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : P.eyes === 'squint'
        ? `<circle cx="${cx}" cy="52" r="10" fill="#fff6d0" stroke="#3e4b58" stroke-width="2.5"/><path d="M${cx - 10} 48 h20" stroke="${dark}" stroke-width="6"/><circle cx="${cx}" cy="55" r="3.6" fill="#2a2f36"/>`
        : `<circle cx="${cx}" cy="52" r="10" fill="#fff6d0" stroke="#3e4b58" stroke-width="2.5"/><circle cx="${cx + (P.eyes === 'up' ? 2 : 0)}" cy="${P.eyes === 'up' ? 48 : 53}" r="4.2" fill="#2a2f36"/><circle cx="${cx + 2}" cy="${P.eyes === 'up' ? 46 : 51}" r="1.4" fill="#fff"/>`;
  const puffs = pose === 'jubel' ? '<g fill="#f4f1ea"><circle cx="20" cy="40" r="6"/><circle cx="12" cy="32" r="4"/><circle cx="100" cy="40" r="6"/><circle cx="108" cy="32" r="4"/></g>' : '';
  const drops = pose === 'schieben' ? '<g fill="#2f2b26"><path d="M84 30 q3 5 0 7 q-3 -2 0 -7z"/><path d="M92 40 q3 5 0 7 q-3 -2 0 -7z"/></g>' : '';
  const cap = pose === 'schieben' ? 'rotate(14 60 30)' : '';
  return `<svg class="kuppel-svg pose-${pose}" viewBox="0 0 120 150" aria-hidden="true">
    <ellipse cx="60" cy="146" rx="26" ry="3.5" fill="rgba(0,0,0,0.18)"/>
    <g transform="rotate(${P.tilt} 60 120)">
      <g transform="translate(86 66) rotate(12)"><rect x="0" y="0" width="16" height="22" rx="3" fill="#4a3c2c"/><rect x="3" y="4" width="10" height="13" rx="2" fill="#ffd77a"/><path d="M2 0 q6 -8 12 0" stroke="#4a3c2c" stroke-width="2" fill="none"/></g>
      ${P.l || ''}
      <circle cx="60" cy="130" r="14" fill="#2b2724" stroke="#4a433d" stroke-width="3"/><circle cx="60" cy="130" r="4" fill="${BRASS}"/>
      <rect x="54" y="108" width="12" height="12" fill="${dark}"/>
      <ellipse cx="60" cy="90" rx="34" ry="28" fill="${body}" stroke="#3f4f5e" stroke-width="2.5"/>
      <ellipse cx="50" cy="80" rx="14" ry="7" fill="#9fb2c3" opacity="0.6"/>
      <circle cx="60" cy="94" r="10" fill="none" stroke="${BRASS}" stroke-width="3"/><circle cx="60" cy="94" r="3" fill="${BRASS}"/>
      <g fill="${BRASS}"><circle cx="32" cy="88" r="1.8"/><circle cx="88" cy="88" r="1.8"/><circle cx="40" cy="106" r="1.8"/><circle cx="80" cy="106" r="1.8"/></g>
      <path d="M78 100 l6 4" stroke="#5d4a3a" stroke-width="2" opacity="0.5"/>
      <circle cx="60" cy="52" r="27" fill="${body}" stroke="#3f4f5e" stroke-width="2.5"/>
      <circle cx="33" cy="54" r="5" fill="${BRASS}" stroke="#8a6a24"/><circle cx="87" cy="54" r="5" fill="${BRASS}" stroke="#8a6a24"/>
      ${eye(49)}${eye(71)}
      <path d="M54 68 q6 ${pose === 'denken' || pose === 'schieben' ? 0 : 4} 12 0" stroke="#2a2f36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <g transform="${cap}">
        <path d="M33 34 q27 -24 54 0 v4 h-54 z" fill="#24407a"/>
        <rect x="31" y="34" width="58" height="6" rx="2" fill="#1a2d57"/>
        <path d="M30 40 q-4 6 12 6 h20 v-6 z" fill="#14203e"/>
        <circle cx="60" cy="27" r="4" fill="${BRASS}"/>
      </g>
      ${P.r || ''}${puffs}${drops}
    </g>
  </svg>`;
}

// ---------------------------------------------------------------- Hintergründe (1600 × 520)

const trees = (list) =>
  list
    .map(([x, y, s, c]) => {
      const cols = { o: ['#d9822b', '#e9a03b'], r: ['#b8452a', '#d0603a'], y: ['#e0b23a', '#efcb5a'], g: ['#6f7d3a', '#8a9645'], b: ['#8d5a2b', '#a86d36'] }[c];
      return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-6" width="6" height="26" fill="#5a3f2c"/><circle cx="0" cy="-22" r="22" fill="${cols[0]}"/><circle cx="-14" cy="-10" r="14" fill="${cols[0]}"/><circle cx="14" cy="-12" r="15" fill="${cols[1]}"/><circle cx="4" cy="-34" r="13" fill="${cols[1]}"/></g>`;
    })
    .join('');

const SKY = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c6d6"/><stop offset="0.55" stop-color="#f1d6a4"/><stop offset="1" stop-color="#f6e3bf"/></linearGradient>
  <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff4cf"/><stop offset="0.35" stop-color="#ffe6a3" stop-opacity="0.85"/><stop offset="1" stop-color="#ffe6a3" stop-opacity="0"/></radialGradient>
  <pattern id="brick" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#a9573b"/><path d="M0 0.5 H24 M0 6.5 H24 M12 0 V6 M0 6 V12 M24 6 V12" stroke="#7d3c27" stroke-width="1"/></pattern>
</defs>`;

function hills() {
  return `
    <rect width="1600" height="520" fill="url(#sky)"/>
    <circle cx="1240" cy="150" r="170" fill="url(#sun)"/>
    <path d="M0 250 Q160 170 330 215 T700 190 T1060 210 T1400 180 T1600 205 V520 H0 Z" fill="#b9a7b3" opacity="0.75"/>
    <path d="M0 290 Q200 230 420 265 T860 250 T1250 262 T1600 240 V520 H0 Z" fill="#a8906e"/>
    ${trees([[60, 280, 1, 'o'], [120, 290, 0.8, 'r'], [300, 272, 0.9, 'y'], [520, 262, 0.85, 'o'], [580, 270, 0.7, 'g'], [760, 258, 0.9, 'r'], [980, 262, 0.8, 'y'], [1120, 266, 0.9, 'o'], [1420, 252, 0.85, 'r'], [1520, 260, 0.9, 'y']])}
    <rect y="262" width="1600" height="40" fill="#fff" opacity="0.28"/>
    <path d="M0 330 Q240 300 520 318 T1100 310 T1600 300 V520 H0 Z" fill="#8f7f4c"/>`;
}

function ground() {
  return `<rect y="420" width="1600" height="100" fill="#7d7448"/><rect y="440" width="1600" height="80" fill="#8b8176"/>
    <g fill="#d2843a">${[80, 210, 470, 690, 940, 1180, 1390].map((x, i) => `<ellipse cx="${x}" cy="${436 + (i % 3) * 4}" rx="5" ry="2.5" transform="rotate(${i * 30} ${x} ${438})"/>`).join('')}</g>`;
}

const signal = (x, y) => `<g class="signal" transform="translate(${x} ${y})">
  <rect x="-3" y="0" width="6" height="150" fill="#3a3a3a"/><rect x="-16" y="-10" width="32" height="58" rx="8" fill="#2a2a2a"/>
  <circle class="sig-red" cx="0" cy="6" r="9"/><circle class="sig-green" cx="0" cy="32" r="9"/>
  <rect x="-14" y="150" width="28" height="8" fill="#3a3a3a"/></g>`;

const crates = (x, y) => `<g transform="translate(${x} ${y})">
  <rect x="0" y="0" width="40" height="34" fill="#b98b55" stroke="#7d5a33" stroke-width="2"/><path d="M0 0 L40 34 M40 0 L0 34" stroke="#7d5a33" stroke-width="2"/>
  <rect x="44" y="6" width="30" height="28" rx="8" fill="#6f4a2c" stroke="#4a301b" stroke-width="2"/><path d="M44 14 h30 M44 26 h30" stroke="#4a301b" stroke-width="2"/>
  <rect x="10" y="-26" width="28" height="26" fill="#c9a06a" stroke="#7d5a33" stroke-width="2"/></g>`;

const lantern = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-2" y="0" width="4" height="120" fill="#33302c"/><path d="M-2 4 h22" stroke="#33302c" stroke-width="3"/><rect x="12" y="6" width="16" height="22" rx="3" fill="#33302c"/><rect x="15" y="10" width="10" height="14" rx="2" fill="#ffd77a"/></g>`;

function stellwerk(x, y) {
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="40" width="190" height="170" fill="url(#brick)"/>
    <path d="M-14 44 L95 -16 L204 44 Z" fill="#5b3a2e"/><path d="M-14 44 L95 -16 L204 44" stroke="#3f271e" stroke-width="4" fill="none"/>
    <rect x="10" y="60" width="170" height="56" fill="#f3d79a" stroke="#e8e0cf" stroke-width="6"/>
    <path d="M52 60 V116 M95 60 V116 M138 60 V116" stroke="#e8e0cf" stroke-width="5"/>
    <rect x="0" y="120" width="190" height="8" fill="#e8e0cf"/>
    <rect x="30" y="140" width="40" height="70" fill="#4b5d45"/><rect x="110" y="146" width="44" height="34" fill="#f3d79a" stroke="#e8e0cf" stroke-width="5"/>
    <rect x="80" y="18" width="30" height="16" rx="2" fill="#e8e0cf"/></g>`;
}

function wasserturm(x, y) {
  return `<g transform="translate(${x} ${y})">
    <path d="M10 70 L0 200 M70 70 L80 200 M40 70 V200 M5 140 H75" stroke="#4a3a30" stroke-width="5"/>
    <rect x="-6" y="10" width="92" height="64" rx="6" fill="#6a4a34"/><path d="M-6 26 H86 M-6 42 H86 M-6 58 H86" stroke="#4a3022" stroke-width="2"/>
    <path d="M-12 12 L40 -16 L92 12 Z" fill="#4a3a30"/></g>`;
}

function schuppen(x, y) {
  let doors = '';
  for (let i = 0; i < 4; i++) doors += `<g transform="translate(${30 + i * 120} 70)"><path d="M0 120 V30 a40 30 0 0 1 80 0 V120 Z" fill="#6d4a2e"/><path d="M40 10 V120 M0 60 H80" stroke="#4a301b" stroke-width="3"/><path d="M5 115 L35 65 M45 65 L75 115" stroke="#4a301b" stroke-width="2"/></g>`;
  return `<g transform="translate(${x} ${y})"><path d="M0 40 Q250 -40 500 40 V190 H0 Z" fill="url(#brick)"/><path d="M-10 44 Q250 -44 510 44" stroke="#4a3a30" stroke-width="12" fill="none"/>${doors}</g>`;
}

function viadukt(x, y, w) {
  let arches = '';
  for (let i = 0; i < w / 90; i++) arches += `<path d="M${x + i * 90 + 12} ${y + 200} V${y + 70} a33 33 0 0 1 66 0 V${y + 200}" fill="#c9b9a0" opacity="0.45"/>`;
  return `<g opacity="0.55"><rect x="${x}" y="${y + 20}" width="${w}" height="20" fill="#bfae95"/>${arches.replace(/fill="#c9b9a0" opacity="0.45"/g, 'fill="#a8906e"')}</g>`;
}

export const SCENES = {
  gleis: () =>
    `${SKY}${hills()}${viadukt(560, 120, 560)}${wasserturm(1260, 214)}${stellwerk(150, 222)}${trees([[420, 420, 1.3, 'o'], [1500, 420, 1.4, 'r']])}${lantern(1110, 300)}${crates(980, 386)}${signal(1440, 268)}${ground()}`,
  drehscheibe: () =>
    `${SKY}${hills()}${schuppen(820, 240)}${trees([[160, 420, 1.3, 'r'], [700, 420, 1.1, 'y']])}${lantern(300, 300)}${signal(1530, 268)}${ground()}`,
  halle: () => {
    let win = '';
    for (let i = 0; i < 6; i++) win += `<g transform="translate(${80 + i * 260} 40)"><path d="M0 200 V40 a60 40 0 0 1 120 0 V200 Z" fill="#f4dea9"/><path d="M60 0 V200 M0 90 H120 M0 145 H120" stroke="#5a4a3e" stroke-width="5"/></g>`;
    return `${SKY}<rect width="1600" height="520" fill="url(#brick)"/><rect width="1600" height="520" fill="#2b1d16" opacity="0.25"/>${win}
      <path d="M0 26 H1600" stroke="#3d3a38" stroke-width="18"/><g stroke="#3d3a38" stroke-width="6">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 100} 26 l50 40 l50 -40"/>`).join('')}</g>
      <g transform="translate(980 60)"><rect x="-200" y="0" width="420" height="16" fill="#e2b33a"/><rect x="-10" y="16" width="44" height="26" fill="#c99a2a"/><path d="M12 42 V150" stroke="#555" stroke-width="3" stroke-dasharray="6 3"/><path d="M2 150 h20 l-6 14 h-8 z" fill="#555"/></g>
      <g transform="translate(60 250)"><rect width="200" height="150" fill="#5d4636"/><g stroke="#c9c2b7" stroke-width="5" stroke-linecap="round"><path d="M30 30 v40 M60 26 v50 M100 30 l20 40 M150 30 v30"/></g></g>
      <rect y="420" width="1600" height="100" fill="#6b5a4a"/>`;
  },
  kontrolle: () =>
    `${SKY}${hills()}
      <g><rect x="160" y="70" width="1280" height="22" fill="#4a5058"/><path d="M160 92 L800 40 L1440 92" stroke="#4a5058" stroke-width="10" fill="#cfe3ea" fill-opacity="0.45"/>
      ${[200, 520, 840, 1160, 1400].map((x) => `<rect x="${x}" y="92" width="14" height="340" fill="#4a5058"/>`).join('')}</g>
      <g transform="translate(560 120)"><path d="M0 0 h220 v20 h-200 l-10 60" stroke="#59606a" stroke-width="12" fill="none" stroke-linejoin="round"/><rect x="0" y="70" width="26" height="30" rx="4" fill="#3d434b"/><path d="M6 100 l7 12 l7 -12" fill="#9aa4ad"/></g>
      ${signal(1500, 268)}${ground()}`,
  viadukt: () =>
    `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f4a7c"/><stop offset="0.45" stop-color="#c56a5a"/><stop offset="0.75" stop-color="#f1a45a"/><stop offset="1" stop-color="#f6c77d"/></linearGradient></defs>
    <rect width="1600" height="520" fill="url(#dusk)"/><circle cx="1000" cy="330" r="70" fill="#ffd27a" opacity="0.9"/>
    <path d="M0 300 Q300 240 620 280 T1300 260 T1600 270 V520 H0 Z" fill="#6b4a5e"/>
    <path d="M0 360 Q400 320 800 350 T1600 340 V520 H0 Z" fill="#4a3448"/>
    <g fill="#ffd77a">${[180, 230, 260, 1320, 1360, 1420].map((x, i) => `<rect x="${x}" y="${352 + (i % 2) * 8}" width="6" height="6"/>`).join('')}</g>
    <rect x="0" y="300" width="1600" height="26" fill="#3a2a34"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 140} 520 V360 a56 50 0 0 1 112 0 V520 Z" fill="#3a2a34"/>`).join('').replace(/fill="#3a2a34"/g, 'fill="#2e2029"')}
    <path d="M0 326 H1600" stroke="#2e2029" stroke-width="40"/>`,
};

export function sceneSvg(name) {
  return `<svg class="scene-bg" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[name]()}</svg>`;
}

// Gleis unten im Bild (Schotter, Schwellen, Schiene)
export const RAILS = `<svg class="rails-svg" width="100%" height="34" aria-hidden="true"><defs><pattern id="sleepers" width="30" height="34" patternUnits="userSpaceOnUse"><rect x="4" y="9" width="20" height="9" rx="1.5" fill="#5a3f2b"/><rect x="4" y="9" width="20" height="2" fill="#77553a"/></pattern></defs>
  <rect y="10" width="100%" height="24" fill="#7c7268"/><rect y="10" width="100%" height="24" fill="url(#sleepers)"/>
  <rect y="5" width="100%" height="6" fill="#8e9195"/><rect y="5" width="100%" height="2" fill="#cdd0d3"/></svg>`;

// Drehscheibe (von schräg oben)
export function drehscheibeSvg() {
  return `<svg class="turntable-svg" viewBox="0 0 320 120" aria-hidden="true">
    <ellipse cx="160" cy="70" rx="156" ry="48" fill="#5f574e"/>
    <ellipse cx="160" cy="66" rx="146" ry="42" fill="#3d3631"/>
    <g fill="#c9822f" opacity="0.8"><ellipse cx="80" cy="80" rx="6" ry="3"/><ellipse cx="230" cy="58" rx="5" ry="2.5"/><ellipse cx="250" cy="84" rx="6" ry="3"/></g>
    <g class="disc"><rect x="22" y="58" width="276" height="16" rx="3" fill="#6b625a"/><rect x="22" y="58" width="276" height="4" fill="#9a9087"/>
    <g fill="#4a433d">${[40, 80, 120, 160, 200, 240, 280].map((x) => `<rect x="${x - 6}" y="62" width="12" height="12"/>`).join('')}</g></g>
    <circle cx="160" cy="66" r="7" fill="#c9a24a"/></svg>`;
}

// Kleine Zugbilder für den Spickzettel: vorne, platz2, ende
export function miniTrain(kind) {
  const car = (x) => `<g transform="translate(${x} 10)"><rect width="40" height="22" rx="2" fill="${WOOD}"/><rect y="22" width="40" height="4" fill="${IRON}"/><circle cx="10" cy="30" r="4" fill="#2b2724"/><circle cx="30" cy="30" r="4" fill="#2b2724"/></g>`;
  const loco = (x, turned) =>
    `<g transform="translate(${x} 4)${turned ? ' translate(52 0) scale(-1 1)' : ''}"><rect x="6" y="2" width="8" height="12" fill="#2f2725"/><rect x="2" y="12" width="32" height="18" rx="5" fill="${LOK_RED}"/><rect x="32" y="4" width="18" height="26" rx="2" fill="#7a231d"/><rect x="0" y="30" width="52" height="4" fill="${IRON}"/><circle cx="14" cy="38" r="5" fill="${LOK_RED}" stroke="${BRASS}" stroke-width="2"/><circle cx="34" cy="38" r="5" fill="${LOK_RED}" stroke="${BRASS}" stroke-width="2"/></g>`;
  const parts = { vorne: [loco(0), car(56), car(100), car(144)], platz2: [car(0), loco(44), car(100), car(144)], ende: [car(0), car(44), car(88), loco(132, true)] }[kind];
  return `<svg class="mini-train" viewBox="0 0 190 46" width="190" height="46" aria-hidden="true">${parts.join('')}</svg>`;
}
