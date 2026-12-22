// Neue Zeichnungen für die Pronomen-Detektive: Erwachsene, Elster, Spuren und vier Orte.
// Wie in art.js: keine ids, keine Verläufe, Ursprung jeder Figur unten in der Mitte.
import { broadTree, pine, cloud, bush, tuft, flowers, nameTag, handItem, boxSvg } from './art.js';

const INK = '#2b2420';
const r1 = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- Erwachsene

// Merkmale der Verdächtigen: Jede Person ohne Schuld fehlt genau ein Merkmal des Täters.
export const ADULTS = {
  berg: { name: 'Frau Berg', skin: '#f0c9a6', shade: '#d9ad88', coat: '#5b6478', coat2: '#495166', pants: '#3a3f4d', shoe: '#2a2a30', hair: '#6b4a33', style: 'bun', glasses: true },
  falk: { name: 'Herr Falk', skin: '#f1c7a3', shade: '#d8aa84', coat: '#34466f', coat2: '#28385e', pants: '#2b344d', shoe: '#1f2128', hair: '#a3a3a3', style: 'short', moustache: '#8f8f8f', hat: 'cap', hatColor: '#2a3a5e', scarf: 'striped', scarfColors: ['#c8423a', '#f3ede3'], bag: true, gloves: '#2b2b2b' },
  lind: { name: 'Frau Lind', skin: '#f6d6bb', shade: '#e2b999', coat: '#3f8f8a', coat2: '#317571', pants: '#4a4f63', shoe: '#5a3a2a', hair: '#b4532a', style: 'long', hat: 'beret', hatColor: '#c0392b', scarf: 'striped', scarfColors: ['#f2b53c', '#3d5d89'], glasses: true },
  kaya: { name: 'Herr Kaya', skin: '#b97c55', shade: '#9c6542', coat: '#d08a4a', coat2: '#b57336', pants: '#4b4038', shoe: '#2a211c', hair: '#2a211c', style: 'curly', beard: '#2a211c', scarf: 'striped', scarfColors: ['#3f78c9', '#f3ede3'], bag: true, gloves: '#6b4a2e' },
  brandt: { name: 'Frau Brandt', skin: '#f3cfb0', shade: '#dfb393', coat: '#5f8f4e', coat2: '#4d773e', pants: '#5a4a3a', shoe: '#3a2e22', hair: '#d9b25a', style: 'bun', hat: 'straw', scarf: 'plain', scarfColors: ['#e7c04a'], glasses: true, bag: true, gloves: '#c9cf6a' },
  okafor: { name: 'Frau Okafor', skin: '#7a4a32', shade: '#643a26', coat: '#7c4f9e', coat2: '#674085', pants: '#33364a', shoe: '#1f1a18', hair: '#1e1915', style: 'curly', hat: 'cloche', hatColor: '#e1604f', scarf: 'striped', scarfColors: ['#2e8c80', '#f3ede3'], glasses: true, gloves: '#3a2e2a' },
  voss: { name: 'Herr Voss', skin: '#efc6a2', shade: '#d6a983', coat: '#7a5a3c', coat2: '#654930', pants: '#3e3a36', shoe: '#231f1c', hair: '#b8b2a8', style: 'bald', hat: 'bowler', hatColor: '#2a2624', scarf: 'striped', scarfColors: ['#7c4f9e', '#f2c14e'], glasses: true, bag: true, gloves: '#4a4a52' },
};

export const SUSPECTS = ['falk', 'lind', 'kaya', 'brandt', 'okafor', 'voss'];
export const CULPRIT = 'voss';

export const FEATURES = {
  handschuhe: { label: 'trägt Handschuhe', missing: 'keine Handschuhe', has: (a) => !!a.gloves },
  hut: { label: 'hat etwas auf dem Kopf', missing: 'nichts auf dem Kopf', has: (a) => !!a.hat },
  schal: { label: 'trägt einen gestreiften Schal', missing: 'kein gestreifter Schal', has: (a) => a.scarf === 'striped' },
  brille: { label: 'trägt eine Brille', missing: 'keine Brille', has: (a) => !!a.glasses },
  tasche: { label: 'hat eine Umhängetasche', missing: 'keine Umhängetasche', has: (a) => !!a.bag },
};

function adultHair(a) {
  const c = a.hair;
  switch (a.style) {
    case 'short':
      return ['', `<path d="M-14.6 -106 C-15.5 -128 15.5 -128 14.6 -106 C12 -114 6 -117 0 -117 C-6 -117 -12 -114 -14.4 -106 Z" fill="${c}"/>`];
    case 'long':
      return [
        `<path d="M-15.5 -108 C-17 -128 17 -128 15.5 -108 L17.5 -80 C11 -77 -11 -77 -17.5 -80 Z" fill="${c}"/>`,
        `<path d="M-14.8 -104 C-16 -128 16 -128 14.8 -104 C12 -113 5 -116 -2 -115 C-8 -114 -12 -110 -14.6 -104 Z" fill="${c}"/>`,
      ];
    case 'bun':
      return [`<circle cx="0" cy="-124" r="7.5" fill="${c}"/>`, `<path d="M-14.6 -105 C-15.5 -128 15.5 -128 14.6 -105 C11 -113 5 -116 0 -116 C-5 -116 -11 -113 -14.4 -105 Z" fill="${c}"/>`];
    case 'curly':
      return [
        `<circle cx="-14" cy="-99" r="5.5" fill="${c}"/><circle cx="14" cy="-99" r="5.5" fill="${c}"/>`,
        `<circle cx="-12" cy="-112" r="6.5" fill="${c}"/><circle cx="-5.5" cy="-118.5" r="7.5" fill="${c}"/><circle cx="3.5" cy="-120" r="7.5" fill="${c}"/><circle cx="11" cy="-114.5" r="7" fill="${c}"/><circle cx="14.6" cy="-107" r="4.8" fill="${c}"/><circle cx="-14.6" cy="-106" r="4.8" fill="${c}"/>`,
      ];
    case 'bald':
      return ['', `<ellipse cx="-13.6" cy="-103" rx="3.6" ry="6.5" fill="${c}"/><ellipse cx="13.6" cy="-103" rx="3.6" ry="6.5" fill="${c}"/>`];
    default:
      return ['', ''];
  }
}

function adultHat(a) {
  const c = a.hatColor;
  switch (a.hat) {
    case 'cap':
      return `<path d="M-14.8 -112 C-15.5 -130 15.5 -130 14.8 -112 Z" fill="${c}"/><rect x="-15.5" y="-114.5" width="31" height="5" rx="1.5" fill="#1d2944"/><path d="M3 -110.5 L23 -109 C22 -105.5 9 -106 3 -107.5 Z" fill="#1d2944"/><circle cx="0" cy="-120.5" r="2.4" fill="#f2c14e"/>`;
    case 'beret':
      return `<ellipse cx="-2" cy="-118" rx="17.5" ry="7.5" fill="${c}" transform="rotate(-10 -2 -118)"/><circle cx="1" cy="-126" r="2.2" fill="${c}"/>`;
    case 'straw':
      return `<ellipse cx="0" cy="-114" rx="26" ry="5.5" fill="#e3c272"/><path d="M-12.5 -114 C-12.5 -133 12.5 -133 12.5 -114 Z" fill="#ecd08a"/><rect x="-12.5" y="-119.5" width="25" height="4.5" fill="#c8574a"/>`;
    case 'cloche':
      return `<path d="M-17 -106 C-18.5 -132 18.5 -132 17 -106 C10 -110.5 -10 -110.5 -17 -106 Z" fill="${c}"/><path d="M-16 -112 C-8 -116 8 -116 16 -112" stroke="#b94a3c" stroke-width="2.4" fill="none"/><circle cx="10" cy="-117" r="3.2" fill="#f3ede3"/>`;
    case 'bowler':
      return `<ellipse cx="0" cy="-114" rx="20" ry="4.2" fill="${c}"/><path d="M-13 -114 C-13.5 -135 13.5 -135 13 -114 Z" fill="${c}"/><rect x="-13" y="-118.5" width="26" height="3.6" fill="#4a4440"/>`;
    default:
      return '';
  }
}

function adultScarf(a) {
  if (!a.scarf) return '';
  const [c0, c1] = a.scarfColors;
  let s = `<rect x="-11.5" y="-96" width="23" height="8" rx="4" fill="${c0}"/><rect x="3" y="-91" width="7.5" height="25" rx="2.5" fill="${c0}"/>`;
  if (a.scarf === 'striped') {
    for (const x of [-6.5, -1, 4.5]) s += `<rect x="${x}" y="-96" width="3" height="8" fill="${c1}"/>`;
    for (const y of [-86, -80, -74]) s += `<rect x="3" y="${y}" width="7.5" height="3" fill="${c1}"/>`;
  }
  return s;
}

// o.arm: point | hold | up   o.hold: Gegenstand   o.flip: schaut nach links   o.pose: walk
export function adult(id, o = {}) {
  const a = ADULTS[id];
  const pose = o.pose || 'stand';
  const hand = a.gloves || a.skin;
  const arm = o.arm || (o.hold ? 'hold' : null);
  let armR = 'M14 -86 C21 -74 22 -62 21 -50';
  let hR = [21, -49];
  if (arm === 'point') {
    armR = 'M14 -86 C24 -88 31 -92 38 -96';
    hR = [39, -96];
  } else if (arm === 'hold') {
    armR = 'M14 -86 C20 -78 25 -72 29 -68';
    hR = [30, -67];
  } else if (arm === 'up') {
    armR = 'M14 -86 C19 -96 22 -104 23 -112';
    hR = [23, -113];
  }
  const cheer = pose === 'cheer';
  const [hb, hf] = adultHair(a);
  const legs = `<g class="leg leg-l"><rect x="-9" y="-44" width="7.5" height="41" rx="3.7" fill="${a.pants}"/><ellipse cx="-5.5" cy="-3.4" rx="7" ry="3.6" fill="${a.shoe}"/></g><g class="leg leg-r"><rect x="1.5" y="-44" width="7.5" height="41" rx="3.7" fill="${a.pants}"/><ellipse cx="5.5" cy="-3.4" rx="7" ry="3.6" fill="${a.shoe}"/></g>`;
  const bag = a.bag
    ? `<path d="M-11 -88 L14 -54" stroke="#5a3a22" stroke-width="2.6" stroke-linecap="round"/><rect x="8" y="-58" width="18" height="15" rx="3" fill="#8a5a34"/><rect x="8" y="-58" width="18" height="6" rx="2" fill="#734726"/><rect x="15.5" y="-54" width="3" height="4" rx="1" fill="#d1a63c"/>`
    : '';
  const beard = a.beard ? `<path d="M-13.5 -105 C-14 -86 14 -86 13.5 -105 C9 -97 -9 -97 -13.5 -105 Z" fill="${a.beard}"/>` : '';
  const moustache = a.moustache ? `<path d="M-6.5 -100.2 C-3 -103.4 3 -103.4 6.5 -100.2 C3 -99.2 -3 -99.2 -6.5 -100.2 Z" fill="${a.moustache}"/>` : '';
  const glasses = a.glasses ? `<g stroke="#3b3330" stroke-width="1.4" fill="none"><circle cx="-5.2" cy="-106" r="4.3"/><circle cx="5.2" cy="-106" r="4.3"/><path d="M-0.9 -106.4 L0.9 -106.4"/></g>` : '';
  const item = o.hold ? `<g transform="translate(${hR[0]} ${hR[1]})">${handItem(o.hold)}</g>` : '';
  const mouth = a.beard ? '#f3ede3' : '#7a3b2e';
  const body = `
    ${hb}
    <path class="arm arm-l" d="M-14 -86 C-21 -74 -22 -62 -21 -50" stroke="${a.coat2}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
    <circle cx="-21" cy="-49" r="3.9" fill="${hand}"/>
    ${legs}
    <path d="M-15 -90 C-19 -72 -20 -50 -19 -30 C-7 -27 7 -27 19 -30 C20 -50 19 -72 15 -90 C6 -94 -6 -94 -15 -90 Z" fill="${a.coat}"/>
    <path d="M3 -93 C10 -92.5 15 -90 15 -90 C19 -72 20 -50 19 -30 C14 -28.6 9 -28 5 -27.6 C8 -50 7 -75 3 -93 Z" fill="${a.coat2}" fill-opacity="0.5"/>
    <path d="M0 -89 L0 -28" stroke="${a.coat2}" stroke-width="1.4"/>
    <circle cx="-3.2" cy="-78" r="1.5" fill="${a.coat2}"/><circle cx="-3.2" cy="-64" r="1.5" fill="${a.coat2}"/><circle cx="-3.2" cy="-50" r="1.5" fill="${a.coat2}"/>
    <rect x="-3.5" y="-97" width="7" height="8" fill="${a.shade}"/>
    <circle cx="-14" cy="-105" r="3.2" fill="${a.shade}"/><circle cx="14" cy="-105" r="3.2" fill="${a.shade}"/>
    <circle cx="0" cy="-106" r="14" fill="${a.skin}"/>
    ${beard}
    ${hf}
    <ellipse cx="-4.8" cy="-106" rx="1.6" ry="2" fill="${INK}"/><ellipse cx="4.8" cy="-106" rx="1.6" ry="2" fill="${INK}"/>
    <circle cx="-8.4" cy="-101" r="2.4" fill="#ef8a78" fill-opacity="${a.skin === '#7a4a32' ? 0.25 : 0.4}"/><circle cx="8.4" cy="-101" r="2.4" fill="#ef8a78" fill-opacity="${a.skin === '#7a4a32' ? 0.25 : 0.4}"/>
    ${moustache}
    <path d="M-3.4 -99.6 Q0 ${cheer ? -95 : -97.4} 3.4 -99.6" stroke="${mouth}" stroke-width="1.5" stroke-linecap="round" fill="${cheer ? mouth : 'none'}"/>
    ${glasses}
    ${adultHat(a)}
    ${adultScarf(a)}
    ${bag}
    <path class="arm arm-r" d="${armR}" stroke="${a.coat2}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
    <circle cx="${hR[0]}" cy="${hR[1]}" r="3.9" fill="${hand}"/>
    ${item}`;
  const flip = o.flip ? ' transform="scale(-1 1)"' : '';
  const fade = o.fade ? ' opacity="0.32"' : '';
  return `<g class="person adult pose-${pose}"${fade}><ellipse class="shadow" cx="0" cy="0" rx="19" ry="3.8" fill="#1d2a1d" fill-opacity="0.13"/><g${flip}><g class="body">${body}</g></g>${o.tag === false ? '' : nameTag(o.short ? a.name.split(' ')[1] : a.name, 16)}</g>`;
}

// ---------------------------------------------------------------- Tiere und Dinge

export function magpie(o = {}) {
  const shiny = o.shiny ? `<ellipse cx="24" cy="-22.5" rx="4" ry="2.2" fill="#d9dde3"/><path d="M20 -22.5 L16 -22.5" stroke="#b9bec6" stroke-width="1.6"/><circle cx="25" cy="-23.4" r="0.9" fill="#ffffff"/>` : '';
  const flip = o.flip ? ' transform="scale(-1 1)"' : '';
  return `<g class="magpie"><ellipse class="shadow" cx="0" cy="0" rx="11" ry="2.4" fill="#1d2a1d" fill-opacity="${o.perch ? 0 : 0.12}"/><g${flip}>
    <path d="M-1 -6 L-2 0 M3 -6 L4 0" stroke="#3a3a3a" stroke-width="1.6" stroke-linecap="round"/>
    <path class="mtail" d="M-6 -12 L-31 -5 L-30 -11 L-6 -17 Z" fill="#1f2430"/><path d="M-10 -14 L-29 -8.5" stroke="#2e6f8e" stroke-width="1.3"/>
    <ellipse cx="0" cy="-14" rx="12.5" ry="8.2" fill="#1f2430"/>
    <path d="M-4 -10 C0 -5.5 9 -6.5 11.5 -12 C8 -16 0 -16 -4 -10 Z" fill="#f5f3ee"/>
    <ellipse cx="-2" cy="-16.5" rx="6.5" ry="3" fill="#f5f3ee"/><path d="M-8 -18.5 C-4 -20.5 2 -20.5 5 -18" stroke="#2e6f8e" stroke-width="1.4" fill="none"/>
    <circle cx="10" cy="-24" r="6.6" fill="#1f2430"/>
    <path d="M15.5 -25.5 L22.5 -23.6 L15.5 -21.8 Z" fill="#3a3a3a"/>
    <circle cx="12" cy="-25.6" r="1.5" fill="#ffffff"/><circle cx="12.4" cy="-25.6" r="0.7" fill="#1f2430"/>
    ${shiny}
  </g></g>`;
}

export function compassBig(s = 1) {
  return `<g transform="scale(${s})"><rect x="-2.5" y="-16" width="5" height="4.5" rx="1.5" fill="#c99d3c"/><circle r="12" fill="#d8b04a"/><circle r="9" fill="#fdf7e6"/><path d="M0 -7.5 L2.2 0 L-2.2 0 Z" fill="#d6483d"/><path d="M0 7.5 L2.2 0 L-2.2 0 Z" fill="#3b3a44"/><circle r="1.5" fill="#d8b04a"/></g>`;
}

export function vitrine(o = {}) {
  const inside = o.compass
    ? `<g transform="translate(0 -88)">${compassBig(0.95)}</g>`
    : `<circle cx="0" cy="-88" r="10" fill="none" stroke="#a7484a" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  return `<g class="vitrine"><ellipse cx="0" cy="0" rx="34" ry="4" fill="#1d1a14" fill-opacity="0.13"/>
    <rect x="-28" y="-70" width="56" height="70" fill="#d9cfbf"/><rect x="6" y="-70" width="22" height="70" fill="#cbbfac"/><rect x="-32" y="-75" width="64" height="8" rx="2" fill="#bfb29c"/>
    <rect x="-18" y="-81" width="36" height="6" rx="2" fill="#a7484a"/>${inside}
    <rect x="-30" y="-125" width="60" height="50" rx="2" fill="#dff1f8" fill-opacity="0.42" stroke="#a9c3cc" stroke-width="2"/>
    <path d="M-21 -117 L-9 -117 M-23 -111 L-17 -111" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-opacity="0.85"/></g>`;
}

// Fußspuren von großen Stiefeln, von rechts nach links
export function footprints(n = 6, c = '#5a4632', op = 0.62) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = -i * 28;
    const y = i % 2 ? 7 : -1;
    s += `<g transform="translate(${x} ${y})" fill="${c}" fill-opacity="${op}"><ellipse cx="-3" cy="0" rx="7.5" ry="3.8"/><ellipse cx="8" cy="0" rx="3.4" ry="3.2"/></g>`;
  }
  return `<g class="prints">${s}</g>`;
}

// Staffelei mit Bild: ein Mann im braunen Mantel mit Hut, von hinten gemalt
export function easel({ man = true } = {}) {
  return `<g class="easel"><ellipse cx="0" cy="0" rx="26" ry="3" fill="#1d2a1d" fill-opacity="0.12"/>
    <path d="M-20 0 L-6 -96 M20 0 L6 -96 M0 -60 L0 -4" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>
    <rect x="-24" y="-54" width="48" height="5" rx="2" fill="#7a4f30"/>
    <rect x="-31" y="-100" width="62" height="48" rx="2" fill="#fbf6ea" stroke="#c9a46b" stroke-width="2.5"/>
    <rect x="-28" y="-97" width="56" height="26" fill="#dfeef2"/><rect x="-28" y="-71" width="56" height="16" fill="#e3d6bd"/>
    <path d="M-28 -80 L-16 -86 L-16 -71 L-28 -71 Z M18 -88 L28 -84 L28 -71 L18 -71 Z" fill="#e7b48f"/>
    ${man ? paintedMan(false) : ''}</g>`;
}

// Der gemalte Mann allein, damit man ihn im Bild antippen kann
export function paintedMan(hit = true) {
  return `<g class="painted-man">${hit ? '<rect x="-12" y="-116" width="28" height="58" fill="transparent"/>' : ''}<g transform="translate(2 -58) scale(0.42)"><path d="M-15 -90 C-19 -72 -20 -50 -19 -30 C-7 -27 7 -27 19 -30 C20 -50 19 -72 15 -90 C6 -94 -6 -94 -15 -90 Z" fill="#7a5a3c"/><rect x="-9" y="-30" width="7" height="26" fill="#3e3a36"/><rect x="2" y="-30" width="7" height="26" fill="#3e3a36"/><circle cx="0" cy="-104" r="14" fill="#b8b2a8"/><ellipse cx="0" cy="-114" rx="20" ry="4.2" fill="#2a2624"/><path d="M-13 -114 C-13.5 -135 13.5 -135 13 -114 Z" fill="#2a2624"/></g></g>`;
}

export function stall(kind = 'brot') {
  const [c0, c1] = kind === 'brot' ? ['#e1604f', '#fbf6ea'] : ['#3f78c9', '#fbf6ea'];
  let awn = '';
  for (let i = 0; i < 8; i++) awn += `<rect x="${-66 + i * 16.5}" y="-190" width="16.5" height="18" fill="${i % 2 ? c1 : c0}"/><circle cx="${-57.75 + i * 16.5}" cy="-172" r="8.25" fill="${i % 2 ? c1 : c0}"/>`;
  const goods =
    kind === 'brot'
      ? `<ellipse cx="-38" cy="-54" rx="15" ry="7" fill="#c98b4a"/><path d="M-46 -56 L-42 -51 M-38 -57 L-34 -52 M-30 -56 L-26 -52" stroke="#a46a33" stroke-width="1.6"/><circle cx="-6" cy="-55" r="8.5" fill="#d9a05a"/><circle cx="12" cy="-55" r="8.5" fill="#c98b4a"/><ellipse cx="40" cy="-54" rx="15" ry="7" fill="#d9a05a"/><path d="M33 -56 L37 -51 M41 -57 L45 -52" stroke="#a46a33" stroke-width="1.6"/>`
      : `<rect x="-52" y="-62" width="30" height="14" fill="#f4f1ea"/><rect x="-48" y="-59" width="18" height="2.5" fill="#2d3440"/><rect x="-48" y="-55" width="22" height="1.6" fill="#b9b3a6"/><rect x="-14" y="-62" width="30" height="14" fill="#f4f1ea"/><rect x="-10" y="-59" width="18" height="2.5" fill="#2d3440"/><rect x="-10" y="-55" width="22" height="1.6" fill="#b9b3a6"/><rect x="24" y="-62" width="30" height="14" fill="#f4f1ea"/><rect x="28" y="-59" width="18" height="2.5" fill="#c0392b"/><rect x="28" y="-55" width="22" height="1.6" fill="#b9b3a6"/>`;
  return `<g class="stall"><ellipse cx="0" cy="0" rx="70" ry="4" fill="#1d1a14" fill-opacity="0.12"/>
    <rect x="-63" y="-190" width="5" height="190" fill="#8a5a34"/><rect x="58" y="-190" width="5" height="190" fill="#8a5a34"/>
    ${awn}<rect x="-68" y="-194" width="136" height="6" rx="2" fill="#7a4f30"/>
    ${goods}
    <rect x="-68" y="-49" width="136" height="6" rx="2" fill="#a27650"/><rect x="-64" y="-44" width="128" height="44" fill="#b98a5c"/><path d="M-64 -22 L64 -22" stroke="#a27650" stroke-width="2"/></g>`;
}

export function feather() {
  return `<g transform="rotate(70)">${handItem('feather')}</g>`;
}

export function flowerbed(o = {}) {
  let s = `<ellipse cx="0" cy="-6" rx="74" ry="17" fill="#a8583a"/><ellipse cx="0" cy="-8" rx="66" ry="12" fill="#b9643f"/>`;
  s += flowers(-52, -20, ['#f4d35e', '#ffffff', '#ee8b8b']) + flowers(20, -22, ['#b7a3e3', '#f4d35e', '#ffffff']);
  s += tuft(-60, -4, '#6aa95f') + tuft(58, -4, '#6aa95f');
  if (o.steps) s += `<g transform="translate(40 -6)">${footprints(4, '#5a2c1a', 0.6)}</g>`;
  return `<g class="bed">${s}</g>`;
}

export function thread() {
  return `<g transform="rotate(-70)">${handItem('thread')}</g>`;
}

export function shrub(s = 1.6) {
  return `<g class="shrub">${bush(s, '#4e9a5c', '#6db368')}</g>`;
}

export function tree(s = 1.6) {
  return `<g class="tree">${broadTree(s)}</g>`;
}

export function nest(o = {}) {
  const spoon = o.spoon ? `<ellipse cx="8" cy="-12" rx="4.5" ry="2.6" fill="#d9dde3"/><path d="M4 -12 L-6 -15" stroke="#b9bec6" stroke-width="2" stroke-linecap="round"/>` : '';
  return `<g class="nest">${spoon}<ellipse cx="0" cy="-6" rx="20" ry="8" fill="#8a5a34"/><path d="M-18 -8 C-8 -12 8 -12 18 -8 M-16 -4 C-6 -7 6 -7 16 -4 M-12 -10 L10 -2 M12 -11 L-8 -2" stroke="#6b4426" stroke-width="1.6" fill="none"/></g>`;
}

export function kammer(open) {
  const door = open
    ? `<rect x="-26" y="-106" width="52" height="106" fill="#3a2a1e"/><path d="M-26 -106 L-44 -112 L-44 6 L-26 0 Z" fill="#9b6c43"/><circle cx="-40" cy="-50" r="2.4" fill="#d1a63c"/>`
    : `<rect x="-26" y="-106" width="52" height="106" fill="#9b6c43"/><path d="M-9 -106 L-9 0 M8 -106 L8 0" stroke="#86593a" stroke-width="2"/><rect x="12" y="-58" width="8" height="12" rx="2" fill="#d1a63c"/><circle cx="16" cy="-54" r="1.6" fill="#3b2a1a"/>`;
  return `<g class="kammer"><rect x="-32" y="-112" width="64" height="112" fill="#6b4a2e"/>${door}</g>`;
}

export function box() {
  return `<g class="box"><ellipse cx="0" cy="0" rx="17" ry="2.6" fill="#1d1a14" fill-opacity="0.15"/>${boxSvg()}</g>`;
}

export function glassesCase() {
  return `<g class="case"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#1d1a14" fill-opacity="0.15"/><rect x="-12" y="-9" width="24" height="9" rx="4.5" fill="#2f4f7a"/><path d="M-10 -4.5 L10 -4.5" stroke="#223c60" stroke-width="1.2"/></g>`;
}

export function hookKey() {
  return `<g class="hookkey"><rect x="-6" y="-4" width="12" height="4" rx="1.5" fill="#6b4a2e"/><path d="M0 0 L0 6" stroke="#5a5a60" stroke-width="2"/><g transform="translate(0 16) rotate(90)"><circle cx="-8" cy="0" r="5.5" fill="none" stroke="#d1a63c" stroke-width="3"/><path d="M-2.5 0 L14 0 M9 0 L9 4.5 M13 0 L13 4" stroke="#d1a63c" stroke-width="3" stroke-linecap="round"/></g></g>`;
}

export function exitDoor(open) {
  const leaf = open
    ? `<rect x="-24" y="-96" width="48" height="96" fill="#2a2430"/><path d="M-24 -96 L-38 -100 L-38 4 L-24 0 Z" fill="#8a6a4a"/>`
    : `<rect x="-24" y="-96" width="48" height="96" fill="#8a6a4a"/><path d="M-24 -48 L24 -48" stroke="#76583b" stroke-width="2"/><rect x="12" y="-50" width="7" height="3" rx="1.5" fill="#d1a63c"/>`;
  return `<g class="exit"><rect x="-29" y="-101" width="58" height="101" fill="#6b5240"/>${leaf}<rect x="-20" y="-118" width="40" height="12" rx="2" fill="#2f7d4f"/><path d="M-12 -112 L-4 -112 M-7 -115 L-4 -112 L-7 -109" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="0" y="-115" width="10" height="6" rx="1" fill="none" stroke="#ffffff" stroke-width="1.3"/></g>`;
}

// Die goldene Lupe zeigt auf eine gefundene Spur. Ursprung = Mitte des Glases.
export function lupeMark(r = 26) {
  const k = r1(r * 0.72);
  const e = r1(r * 1.35);
  return `<g class="lupe-mark"><path d="M${k} ${k} L${e} ${e}" stroke="#7a5233" stroke-width="8" stroke-linecap="round"/><circle r="${r}" fill="#fff6d6" fill-opacity="0.22" stroke="#d99a16" stroke-width="5"/><circle r="${r + 3.5}" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.8"/></g>`;
}

// Der Pokal: goldene Lupe mit Diamanten
export function trophySvg() {
  const R = 54;
  let ring = '';
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + Math.PI / 14;
    const x = r1(100 + Math.cos(ang) * R);
    const y = r1(92 + Math.sin(ang) * R);
    if (y < 52 && Math.abs(x - 100) < 18) continue;
    ring += `<g transform="translate(${x} ${y}) rotate(${r1((ang * 180) / Math.PI + 45)})"><rect x="-4.5" y="-4.5" width="9" height="9" fill="#bfe6f6"/><path d="M-4.5 -4.5 L4.5 -4.5 L0 0 Z" fill="#ffffff"/><path d="M4.5 4.5 L-4.5 4.5 L0 0 Z" fill="#8fcbe6"/><rect x="-4.5" y="-4.5" width="9" height="9" fill="none" stroke="#6fb3d4" stroke-width="0.8"/></g>`;
  }
  return `<svg class="trophy-svg" viewBox="0 0 200 244" role="img" aria-label="Pokal: goldene Lupe mit Diamanten">
    <rect x="46" y="212" width="108" height="26" rx="5" fill="#5a3a22"/><rect x="58" y="200" width="84" height="14" rx="3" fill="#6b4a2e"/>
    <rect x="70" y="218" width="60" height="13" rx="2" fill="#e0b34a"/><path d="M78 224.5 L122 224.5" stroke="#b8862a" stroke-width="1.6"/>
    <rect x="91" y="142" width="18" height="60" rx="5" fill="#d4961f"/><rect x="100" y="142" width="9" height="60" rx="4" fill="#c0841a"/>
    <path d="M91 160 L109 160 M91 172 L109 172 M91 184 L109 184" stroke="#a8711a" stroke-width="2.5"/>
    <circle cx="100" cy="92" r="${R}" fill="none" stroke="#d4961f" stroke-width="15"/>
    <circle cx="100" cy="92" r="${R - 5}" fill="none" stroke="#f3cf6a" stroke-width="3"/>
    <circle cx="100" cy="92" r="${R - 8}" fill="#e6f5fb"/>
    <path d="M70 76 C76 62 88 54 102 52" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" stroke-opacity="0.9"/>
    <text x="100" y="112" text-anchor="middle" font-family="Iowan Old Style, Palatino, Georgia, serif" font-size="54" font-weight="600" fill="#c98a0c">1</text>
    ${ring}
    <g transform="translate(100 30)">
      <path d="M-20 -6 L-11 -17 L11 -17 L20 -6 Z" fill="#cdeefb"/><path d="M-20 -6 L20 -6 L0 22 Z" fill="#8fd0ee"/>
      <path d="M-11 -17 L-6 -6 L0 -17 L6 -6 L11 -17" stroke="#ffffff" stroke-width="1.3" fill="none"/>
      <path d="M-20 -6 L-6 -6 L0 22 Z" fill="#b5e2f5"/><path d="M6 -6 L20 -6 L0 22 Z" fill="#6fbde3"/>
      <path d="M-20 -6 L-11 -17 L11 -17 L20 -6 L0 22 Z" fill="none" stroke="#5aa9d0" stroke-width="1.2" stroke-linejoin="round"/>
    </g>
    <path d="M150 34 L153 42 L161 45 L153 48 L150 56 L147 48 L139 45 L147 42 Z" fill="#ffffff" stroke="#bfe6f6" stroke-width="1"/>
    <path d="M44 58 L46 63 L51 65 L46 67 L44 72 L42 67 L37 65 L42 63 Z" fill="#ffffff" stroke="#bfe6f6" stroke-width="1"/>
  </svg>`;
}

// ---------------------------------------------------------------- Orte (640 × 360)

function museum(night) {
  const c = night
    ? { wall: '#3d4768', wall2: '#353e5e', trim: '#2f3754', floor: '#2c3452', line: '#38416a', frame: '#9a8450', op: 0.55 }
    : { wall: '#ece5d8', wall2: '#e1d8c8', trim: '#d4c8b2', floor: '#d6c8ae', line: '#c4b496', frame: '#c9a24a', op: 1 };
  let s = `<rect width="640" height="360" fill="${c.wall}"/><rect width="640" height="16" fill="${c.trim}"/><rect y="212" width="640" height="38" fill="${c.wall2}"/><path d="M0 212 L640 212" stroke="${c.trim}" stroke-width="3"/>`;
  for (const x of [196, 444]) s += `<rect x="${x}" y="16" width="26" height="234" fill="${c.wall2}"/><rect x="${x - 4}" y="16" width="34" height="10" fill="${c.trim}"/><rect x="${x - 4}" y="238" width="34" height="12" fill="${c.trim}"/>`;
  const frame = (x, y, w, h, inner) => `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="2" fill="${c.frame}"/><g opacity="${c.op}"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 100 70" preserveAspectRatio="none">${inner}</svg></g>`;
  s += frame(52, 66, 112, 74, `<rect width="100" height="70" fill="#bfe0e8"/><circle cx="78" cy="18" r="8" fill="#fbe7a1"/><path d="M0 48 C20 34 40 38 60 44 C75 48 88 40 100 42 L100 70 L0 70 Z" fill="#8fc27b"/><path d="M0 58 C30 50 60 54 100 56 L100 70 L0 70 Z" fill="#6fae63"/>`);
  s += frame(296, 50, 60, 84, `<rect width="100" height="70" fill="#3f5f4a"/><path d="M22 70 C24 52 36 46 50 46 C64 46 76 52 78 70 Z" fill="#8a3b2e"/><ellipse cx="50" cy="32" rx="13" ry="15" fill="#e8c4a2"/><path d="M36 30 C36 14 64 14 64 30 C58 24 42 24 36 30 Z" fill="#4a3226"/>`);
  s += frame(486, 76, 82, 58, `<rect width="100" height="70" fill="#6b4a3a"/><path d="M40 62 L44 30 L56 30 L60 62 Z" fill="#3f78c9"/><circle cx="28" cy="56" r="8" fill="#d9483b"/><circle cx="74" cy="56" r="7" fill="#efb23b"/><circle cx="64" cy="60" r="6" fill="#7cb86d"/><rect y="62" width="100" height="8" fill="#4a3226"/>`);
  s += `<rect y="250" width="640" height="110" fill="${c.floor}"/>`;
  for (const y of [268, 292, 322, 356]) s += `<path d="M0 ${y} L640 ${y}" stroke="${c.line}" stroke-width="1.4"/>`;
  for (let x0 = -560; x0 <= 1200; x0 += 96) s += `<path d="M${r1(320 + (x0 - 320) * 0.18)} 250 L${x0} 360" stroke="${c.line}" stroke-width="1.4"/>`;
  if (night) s += `<path d="M120 250 L230 250 L330 360 L60 360 Z" fill="#ffffff" fill-opacity="0.06"/>`;
  return s;
}

function markt() {
  let s = `<rect width="640" height="360" fill="#dcecf3"/>${cloud(110, 50, 0.8)}${cloud(520, 36, 0.7)}`;
  const houses = [
    [-6, 104, 138, '#e8c39e', '#b8553d'],
    [98, 96, 158, '#d98c6c', '#8a3b2e'],
    [194, 108, 128, '#f1dca7', '#b8553d'],
    [302, 100, 150, '#b9cfc0', '#6b4a3a'],
    [402, 112, 134, '#e3a87f', '#8a3b2e'],
    [514, 132, 148, '#cbb7d6', '#6b4a3a'],
  ];
  for (const [x, w, h, wall, roof] of houses) {
    const top = 232 - h;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}"/><path d="M${x - 4} ${top} L${x + w / 2} ${top - 34} L${x + w + 4} ${top} Z" fill="${roof}"/>`;
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < 2; col++) {
        const wx = x + w * (col ? 0.62 : 0.2);
        const wy = top + 22 + row * 44;
        s += `<rect x="${r1(wx)}" y="${wy}" width="${r1(w * 0.18)}" height="26" rx="2" fill="#fdf8ee"/><rect x="${r1(wx + 3)}" y="${wy + 3}" width="${r1(w * 0.18 - 6)}" height="20" fill="#7f9db3"/>`;
      }
  }
  s += `<rect y="228" width="640" height="132" fill="#dccfb6"/><path d="M0 228 L640 228" stroke="#c5b698" stroke-width="3"/>`;
  for (let y = 244, row = 0; y < 360; y += 18, row++)
    for (let x = row % 2 ? -10 : 8; x < 640; x += 36) s += `<rect x="${x}" y="${y}" width="30" height="12" rx="5" fill="none" stroke="#cbbc9f" stroke-width="1.3"/>`;
  s += `<rect x="262" y="214" width="116" height="26" rx="4" fill="#c9c0b0"/><ellipse cx="320" cy="214" rx="60" ry="8" fill="#d8d0c2"/><ellipse cx="320" cy="214" rx="52" ry="5" fill="#8cc4d6"/>
    <rect x="314" y="172" width="12" height="42" fill="#c9c0b0"/><ellipse cx="320" cy="173" rx="22" ry="5" fill="#d8d0c2"/>
    <path d="M305 172 Q295 186 290 210 M335 172 Q345 186 350 210" stroke="#8cc4d6" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return s;
}

function park() {
  let s = `<rect width="640" height="360" fill="#dfeff2"/>${cloud(140, 56, 0.9)}${cloud(470, 40, 0.7)}
    <path d="M0 210 C100 186 220 192 320 202 C430 212 540 188 640 196 L640 360 L0 360 Z" fill="#bcdbad"/>`;
  for (let x = 20; x < 640; x += 44) s += `<g transform="translate(${x} ${214 + ((x * 5) % 10)})">${pine(0.45, '#9ccaa0', '#8dbf93')}</g>`;
  s += `<path d="M0 236 C160 222 420 226 640 232 L640 360 L0 360 Z" fill="#a9d18f"/>`;
  s += `<g transform="translate(40 250)">${broadTree(1.05)}</g><g transform="translate(606 248)">${pine(1)}</g>`;
  s += `<path d="M250 360 C280 320 300 280 340 250 C360 238 390 236 420 236 L440 240 C400 242 380 252 366 268 C340 300 330 330 330 360 Z" fill="#e8d8b0"/>`;
  s += `<ellipse cx="560" cy="300" rx="84" ry="20" fill="#8cc4d6"/><path d="M510 296 C530 292 550 292 570 296 M560 306 C580 303 596 303 612 306" stroke="#e9f6fa" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  s += tuft(120, 300) + tuft(220, 336, '#7cb86d') + tuft(470, 340, '#7cb86d') + flowers(150, 316) + flowers(420, 324, ['#ffffff', '#b7a3e3']);
  s += `<g transform="translate(-8 364)">${bush(1.3)}</g>`;
  return s;
}

function gearPath(cx, cy, r, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const step = Math.PI / n;
    for (const [a, rr] of [
      [a0 - step * 0.5, r],
      [a0 - step * 0.3, r + 7],
      [a0 + step * 0.3, r + 7],
      [a0 + step * 0.5, r],
    ])
      pts.push(`${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`);
  }
  return `M${pts.join(' L')} Z`;
}

function turm() {
  let s = `<rect width="640" height="262" fill="#c49a6c"/>`;
  for (let x = 40; x < 640; x += 40) s += `<path d="M${x} 0 L${x} 262" stroke="#b08658" stroke-width="1.5"/>`;
  s += `<path d="M-10 214 L150 56 M650 214 L490 56" stroke="#9b6c43" stroke-width="16"/>`;
  s += `<rect y="36" width="640" height="20" fill="#8a5f3a"/><path d="M0 56 L640 56" stroke="#6f4a2c" stroke-width="2"/>`;
  s += `<circle cx="320" cy="132" r="78" fill="#7a5233"/><circle cx="320" cy="132" r="68" fill="#f3e9d2"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    s += `<path d="M${r1(320 + Math.cos(a) * 56)} ${r1(132 + Math.sin(a) * 56)} L${r1(320 + Math.cos(a) * 64)} ${r1(132 + Math.sin(a) * 64)}" stroke="#7a5233" stroke-width="${i % 3 ? 2 : 4}" stroke-linecap="round"/>`;
  }
  s += `<path d="M320 132 L346 112" stroke="#3b2a1a" stroke-width="6" stroke-linecap="round"/><circle cx="320" cy="132" r="5" fill="#3b2a1a"/>`;
  s += `<path d="${gearPath(92, 140, 30, 12)}" fill="#a67c3e"/><circle cx="92" cy="140" r="10" fill="#8a6430"/>`;
  s += `<path d="${gearPath(140, 188, 18, 9)}" fill="#8c6532"/><circle cx="140" cy="188" r="6" fill="#6f4f26"/>`;
  s += `<rect y="262" width="640" height="98" fill="#8f6643"/><path d="M0 262 L640 262" stroke="#6f4a2c" stroke-width="3"/>`;
  for (let x = 0; x < 640; x += 64) s += `<path d="M${x} 262 L${x - 26} 360" stroke="#7d5638" stroke-width="1.5"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${504 + i * 20}" y="${246 - i * 16}" width="${140 - i * 20}" height="16" fill="${i % 2 ? '#7a5233' : '#86593a'}"/><path d="M${504 + i * 20} ${246 - i * 16} L640 ${246 - i * 16}" stroke="#5e3d24" stroke-width="2"/>`;
  return s;
}

export const BACKGROUNDS = {
  museum: () => museum(false),
  nacht: () => museum(true),
  markt,
  park,
  turm,
};
