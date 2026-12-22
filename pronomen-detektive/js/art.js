// Zeichnungen (gemeinsamer Grundstock mit der Wörterwerkstatt) als kleine SVG-Bausteine.
// Keine ids und keine Verläufe, damit jeder Baustein beliebig oft auf einer Seite stehen kann.
// Figuren haben ihren Ursprung unten in der Mitte (zwischen den Füßen).

export const W = 640;
export const H = 360;

export const PEOPLE = {
  mia: { name: 'Mia', skin: '#f1c4a0', shade: '#dca784', shirt: '#e1604f', shirt2: '#c44d3e', pants: '#33456a', shoe: '#272b36', hair: '#7b3f22' },
  ben: { name: 'Ben', skin: '#c68a5e', shade: '#a8714a', shirt: '#2e8c80', shirt2: '#24726a', pants: '#56657e', shoe: '#4a3427', hair: '#26201d' },
  lea: { name: 'Lea', skin: '#f6d6bb', shade: '#e2b999', shirt: '#efb23b', shirt2: '#d29627', pants: '#3d5d89', shoe: '#8b3a3a', hair: '#d9a94f' },
  oma: { name: 'Oma', skin: '#efcaa9', shade: '#d8ad8a', shirt: '#7f63a8', shirt2: '#6a5190', pants: '#5b4c78', shoe: '#3a2e2a', hair: '#d9d5ce' },
};

export const DOGS = {
  bruno: { name: 'Bruno', body: '#a8693f', shade: '#8a5331', ear: '#6f3f24', muzzle: '#d9a679' },
  flocke: { name: 'Flocke', body: '#f3ede3', shade: '#ddd3c4', ear: '#c9a27a', muzzle: '#ffffff', spot: '#c9a27a' },
  pepper: { name: 'Pepper', body: '#3b3836', shade: '#2a2826', ear: '#1f1d1c', muzzle: '#8d7d70' },
};

const INK = '#2b2420';
const FONT = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"';
const r1 = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- kleine Teile

export function nameTag(text, y = 16) {
  const w = text.length * 6.6 + 14;
  return `<g class="tag"><rect x="${r1(-w / 2)}" y="${y - 9}" width="${r1(w)}" height="17" rx="8.5" fill="#ffffff" fill-opacity="0.92"/><text x="0" y="${y + 3.5}" text-anchor="middle" ${FONT} font-size="11" font-weight="600" fill="#2d3440">${text}</text></g>`;
}

function hair(id, c) {
  switch (id) {
    case 'mia':
      return [
        `<path d="M-16.5 -71 C-18 -90 18 -90 16.5 -71 L18.5 -49 C12 -46 -12 -46 -18.5 -49 Z" fill="${c}"/>`,
        `<path d="M-15.8 -71 C-16 -96 16 -96 15.8 -70 C11 -78 4 -80.5 -3 -78.5 C-8 -77 -12 -75 -15.6 -71 Z" fill="${c}"/><circle cx="12" cy="-81" r="3.2" fill="#f2b53c"/>`,
      ];
    case 'ben':
      return [
        '',
        `<path d="M-15.8 -69 C-17 -97 17 -97 15.8 -69 C13 -77 8 -80.5 1 -80.5 C-6 -80.5 -12 -77 -15.6 -69 Z" fill="${c}"/><path d="M-7 -87 L-4 -93.5 L-1 -88.5 L3 -95 L5.5 -88 L9 -91.5 L8 -85 Z" fill="${c}"/>`,
      ];
    case 'lea':
      return [
        `<path d="M-17.5 -72 C-19 -91 19 -91 17.5 -72 L18 -58 C14 -55.5 -14 -55.5 -18 -58 Z" fill="${c}"/>`,
        `<path d="M-15.8 -71 C-16 -96 16 -96 15.8 -71 L15.2 -75 C6 -77.5 -6 -77.5 -15.2 -75 Z" fill="${c}"/><path d="M-15 -80 C-8 -87 8 -87 15 -80" stroke="#d94f5c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      ];
    case 'oma':
      return [
        `<circle cx="0" cy="-92" r="7.5" fill="${c}"/>`,
        `<path d="M-15.8 -69 C-17 -96 17 -96 15.8 -69 C12 -79 6 -81 0 -81 C-6 -81 -12 -79 -15.6 -69 Z" fill="${c}"/>`,
      ];
    default:
      return ['', ''];
  }
}

// Dinge, die eine Figur in der Hand halten kann (Mitte = Hand)
export function handItem(type, n = 0) {
  switch (type) {
    case 'basket': {
      let cones = '';
      for (let i = 0; i < Math.min(n, 4); i++) cones += pineconeSvg(-7 + i * 4.6, -7 - (i % 2) * 2.5, 0.6);
      return `<g><path d="M-9 -9 C-9 -20 9 -20 9 -9" stroke="#8a5a34" stroke-width="2" fill="none"/>${cones}<path d="M-11 -9 L11 -9 L8 3 L-8 3 Z" fill="#c48a4f"/><path d="M-10 -5 L10 -5 M-9 -1 L9 -1" stroke="#a46f3c" stroke-width="1.2"/></g>`;
    }
    case 'lantern':
      return `<g><path d="M0 -2 L0 -22" stroke="#6b4a2e" stroke-width="2"/><path d="M-1 -22 C-12 -22 -14 -14 -12 -12" stroke="#6b4a2e" stroke-width="1.6" fill="none"/><circle cx="-12" cy="-2" r="9" fill="#ffd27a" fill-opacity="0.45"/><rect x="-18" y="-10" width="12" height="15" rx="5" fill="#ffc94d"/><path d="M-18 -4 L-6 -4" stroke="#f0a92c" stroke-width="1.2"/></g>`;
    case 'compass':
      return `<g><circle cx="0" cy="-2" r="7" fill="#d8b04a"/><circle cx="0" cy="-2" r="5" fill="#fdf7e6"/><path d="M0 -6 L1.6 -2 L0 2 L-1.6 -2 Z" fill="#d6483d"/></g>`;
    case 'map':
      return mapSvg(0, -4, 0.55);
    case 'photo':
      return `<g transform="rotate(-8)"><rect x="-9" y="-14" width="18" height="16" rx="1.5" fill="#ffffff"/><rect x="-7" y="-12" width="14" height="10" fill="#8cc4d6"/><path d="M-7 -2 L-2 -7 L2 -4 L4 -6 L7 -2 Z" fill="#6aa968"/></g>`;
    case 'mushroom':
      return `<g><rect x="-2.5" y="-8" width="5" height="9" rx="2" fill="#f4ead8"/><path d="M-9 -7 C-9 -17 9 -17 9 -7 Z" fill="#d6463b"/><circle cx="-3.5" cy="-11" r="1.6" fill="#fff"/><circle cx="3" cy="-13" r="1.3" fill="#fff"/><circle cx="4.5" cy="-9" r="1.1" fill="#fff"/></g>`;
    case 'apple':
      return `<g><circle cx="0" cy="-3" r="5.5" fill="#d9483b"/><path d="M0 -8 L1 -11" stroke="#6b4a2e" stroke-width="1.4"/><path d="M1 -10 C4 -12 6 -10 5 -9 C3 -9 2 -9 1 -10 Z" fill="#5aa362"/></g>`;
    case 'lupe':
      return `<g><path d="M0 -2 L0 9" stroke="#6b4a2e" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-11" r="8" fill="#e4f4fa" fill-opacity="0.8" stroke="#d99a16" stroke-width="2.8"/><path d="M-4 -14 C-2.5 -16 0 -16.5 1.5 -16" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>`;
    case 'flashlight':
      return `<g transform="rotate(-20)"><rect x="-3.5" y="-4" width="7" height="14" rx="2" fill="#3b3f4a"/><rect x="-5" y="-9" width="10" height="6" rx="1.5" fill="#596070"/><ellipse cx="0" cy="-9" rx="4" ry="1.6" fill="#fff2b8"/></g>`;
    case 'feather':
      return `<g transform="rotate(-35)"><path d="M0 4 C-5 -4 -4 -16 0 -24 C4 -16 5 -4 0 4 Z" fill="#1f2430"/><path d="M0 6 L0 -22" stroke="#2e6f8e" stroke-width="1.2"/><path d="M0 -10 C2 -12 3 -14 3.5 -17" stroke="#f5f3ee" stroke-width="1.2" fill="none"/></g>`;
    case 'notebook':
      return `<g transform="rotate(-6)"><rect x="-9" y="-16" width="18" height="22" rx="2" fill="#a1401b"/><rect x="-7" y="-14" width="14" height="18" rx="1" fill="#fbf6ea"/><path d="M-4.5 -9 L4.5 -9 M-4.5 -5 L4.5 -5 M-4.5 -1 L2 -1" stroke="#b9ad98" stroke-width="1.2"/></g>`;
    case 'box':
      return `<g transform="translate(0 4)">${boxSvg()}</g>`;
    case 'thread':
      return `<g><path d="M0 -4 Q5 4 0 12 T0 28" stroke="#7c4f9e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 -4 Q5 4 0 12 T0 28" stroke="#f2c14e" stroke-width="3" fill="none" stroke-dasharray="3 3"/></g>`;
    case 'wrench':
      return `<g transform="rotate(30)"><rect x="-2" y="-4" width="4" height="20" rx="2" fill="#8a8f99"/><path d="M-6 -8 C-6 -14 6 -14 6 -8 L3 -8 L3 -11 L-3 -11 L-3 -8 Z" fill="#8a8f99"/></g>`;
    case 'stick':
      return `<path d="M0 -14 L-3 34" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

// ---------------------------------------------------------------- Figuren

// o.pose: stand | walk | run | jump | cheer | throw | hug
// o.arm: point | hold | up   o.hold: Gegenstand in der rechten Hand   o.pack: Rucksackgröße
export function boxSvg() {
  return `<g><rect x="-14" y="-18" width="28" height="18" rx="2" fill="#5b3f8a"/><rect x="-15.5" y="-22" width="31" height="7" rx="2" fill="#6d4f9e"/><rect x="-3" y="-22" width="6" height="22" fill="#d8b04a"/></g>`;
}

export function person(id, o = {}) {
  const p = { ...PEOPLE[id], ...(o.shoe ? { shoe: o.shoe } : {}) };
  const pose = o.pose || 'stand';
  const [hb, hf] = hair(id, p.hair);
  const up = pose === 'cheer';
  let armL = up ? 'M-11 -50 C-17 -58 -20 -66 -21 -74' : 'M-11 -50 C-18 -44 -19 -38 -18 -31';
  let handL = up ? [-21, -75] : [-18, -30];
  let armR = 'M11 -50 C18 -44 19 -38 18 -31';
  let handR = [18, -30];
  const arm = up ? 'up' : o.arm || (o.hold ? 'hold' : pose === 'throw' ? 'up' : pose === 'hug' ? 'hug' : null);
  if (arm === 'up') {
    armR = 'M11 -50 C17 -58 20 -66 21 -74';
    handR = [21, -75];
  } else if (arm === 'point') {
    armR = 'M11 -50 C20 -52 27 -55 33 -58';
    handR = [34, -58];
  } else if (arm === 'hold') {
    armR = 'M11 -50 C17 -46 21 -43 25 -41';
    handR = [26, -40];
  } else if (arm === 'hug') {
    armR = 'M11 -50 C20 -50 27 -48 32 -44';
    handR = [33, -44];
    armL = 'M-11 -50 C-20 -50 -27 -48 -32 -44';
    handL = [-33, -44];
  }
  const jump = pose === 'jump';
  const legs = jump
    ? `<path d="M-6 -30 L-11 -17 L-5 -9" stroke="${p.pants}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6 -30 L11 -17 L5 -9" stroke="${p.pants}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><ellipse cx="-4" cy="-6.5" rx="6" ry="3.4" fill="${p.shoe}"/><ellipse cx="4" cy="-6.5" rx="6" ry="3.4" fill="${p.shoe}"/>`
    : `<g class="leg leg-l"><rect x="-10" y="-31" width="8" height="28" rx="4" fill="${p.pants}"/><ellipse cx="-6.5" cy="-3.4" rx="6.4" ry="3.5" fill="${p.shoe}"/></g><g class="leg leg-r"><rect x="2" y="-31" width="8" height="28" rx="4" fill="${p.pants}"/><ellipse cx="6.5" cy="-3.4" rx="6.4" ry="3.5" fill="${p.shoe}"/></g>`;
  const isOma = id === 'oma';
  const skirt = isOma ? `<path d="M-15 -34 L15 -34 L19 -8 C10 -5 -10 -5 -19 -8 Z" fill="${p.pants}"/>` : '';
  const pack = o.pack
    ? (() => {
        const s = o.pack;
        const w = 30 * s;
        const h = 30 * s;
        return `<rect x="${r1(-w / 2)}" y="${r1(-56 - (s - 1) * 14)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(7 * s)}" fill="#6d7f3e"/><rect x="${r1(-w / 2)}" y="${r1(-56 - (s - 1) * 14)}" width="${r1(w)}" height="${r1(7 * s)}" rx="${r1(3.5 * s)}" fill="#5b6b33"/>`;
      })()
    : '';
  const straps = o.pack ? `<path d="M-7 -54 L-8 -34 M7 -54 L8 -34" stroke="#55652f" stroke-width="2.6" stroke-linecap="round"/>` : '';
  const glasses = isOma ? `<g stroke="#6b5a4a" stroke-width="1.3" fill="none"><circle cx="-5.5" cy="-71" r="4.2"/><circle cx="5.5" cy="-71" r="4.2"/><path d="M-1.3 -71 L1.3 -71"/></g>` : '';
  const item = o.hold ? `<g transform="translate(${handR[0]} ${handR[1]})">${handItem(o.hold, o.n)}</g>` : '';
  const body = `
    ${pack}
    ${hb}
    <path class="arm arm-l" d="${armL}" stroke="${p.shirt2}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="${handL[0]}" cy="${handL[1]}" r="3.6" fill="${p.skin}"/>
    ${legs}
    ${skirt}
    <path d="M-14 -29 C-15.5 -41 -14 -50 -9 -54.5 L9 -54.5 C14 -50 15.5 -41 14 -29 C5 -26.5 -5 -26.5 -14 -29 Z" fill="${p.shirt}"/>
    <path d="M3 -54.5 L9 -54.5 C14 -50 15.5 -41 14 -29 C11 -28.2 8 -27.7 5 -27.4 C8 -36 7 -47 3 -54.5 Z" fill="${p.shirt2}" fill-opacity="0.55"/>
    ${straps}
    <path class="arm arm-r" d="${armR}" stroke="${p.shirt2}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="${handR[0]}" cy="${handR[1]}" r="3.6" fill="${p.skin}"/>
    ${item}
    <rect x="-3.2" y="-59" width="6.4" height="6" fill="${p.shade}"/>
    <circle cx="-15" cy="-70" r="3.4" fill="${p.shade}"/><circle cx="15" cy="-70" r="3.4" fill="${p.shade}"/>
    <circle cx="0" cy="-71" r="15" fill="${p.skin}"/>
    ${hf}
    <ellipse cx="-5.2" cy="-70.5" rx="1.7" ry="2.1" fill="${INK}"/><ellipse cx="5.2" cy="-70.5" rx="1.7" ry="2.1" fill="${INK}"/>
    <circle cx="-8.8" cy="-65.5" r="2.6" fill="#ef8a78" fill-opacity="0.45"/><circle cx="8.8" cy="-65.5" r="2.6" fill="#ef8a78" fill-opacity="0.45"/>
    ${glasses}
    <path d="M-3.6 -64.2 Q0 ${up || pose === 'cheer' ? -59.5 : -61.6} 3.6 -64.2" stroke="#7a3b2e" stroke-width="1.6" stroke-linecap="round" fill="${up ? '#7a3b2e' : 'none'}"/>`;
  const lift = jump ? -22 : 0;
  return `<g class="person pose-${pose}"><ellipse class="shadow" cx="0" cy="0" rx="17" ry="3.6" fill="#1d2a1d" fill-opacity="0.13"/><g class="body" transform="translate(0 ${lift})">${body}</g>${o.tag === false ? '' : nameTag(p.name)}</g>`;
}

export function dog(kind = 'bruno', o = {}) {
  const c = DOGS[kind];
  const collar = o.collar ? `<path d="M10.5 -27.5 C12 -21.5 16 -20 19 -21.5" stroke="${o.collar}" stroke-width="3.2" stroke-linecap="round" fill="none"/>` : '';
  const spot = c.spot ? `<ellipse cx="-8" cy="-22" rx="6" ry="4.5" fill="${c.spot}"/>` : '';
  let bark = '';
  for (let i = 0; i < (o.bark || 0); i++) {
    const d = 40 + i * 6;
    bark += `<path d="M${d} ${-38 - i * 3} Q${d + 5 + i * 2} -30 ${d} ${-22 + i * 3}" stroke="#2d3440" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  }
  const flip = o.flip ? ' transform="scale(-1 1)"' : '';
  return `<g class="dog${o.run ? ' run' : ''}"><ellipse class="shadow" cx="0" cy="0" rx="25" ry="3.4" fill="#1d2a1d" fill-opacity="0.13"/><g${flip}><g class="bob">
    <rect class="dleg dleg-a" x="-16" y="-15" width="5" height="15" rx="2.5" fill="${c.shade}"/><rect class="dleg dleg-b" x="12" y="-15" width="5" height="15" rx="2.5" fill="${c.shade}"/>
    <path class="tail" d="M-20 -22 C-30 -26 -31 -36 -26 -40" stroke="${c.body}" stroke-width="4.6" stroke-linecap="round" fill="none"/>
    <ellipse cx="-2" cy="-19" rx="21.5" ry="10.5" fill="${c.body}"/>
    ${spot}
    <rect class="dleg dleg-b" x="-21" y="-15" width="5.6" height="15" rx="2.8" fill="${c.body}"/><rect class="dleg dleg-a" x="7" y="-15" width="5.6" height="15" rx="2.8" fill="${c.body}"/>
    <circle cx="19" cy="-30" r="9.6" fill="${c.body}"/>
    <ellipse cx="27" cy="-26.8" rx="6.8" ry="5" fill="${c.muzzle}"/>
    <ellipse cx="32.6" cy="-28.6" rx="2.3" ry="1.9" fill="${INK}"/>
    <circle cx="21.6" cy="-32.6" r="1.6" fill="${INK}"/>
    <path d="M13.5 -37.5 C8.5 -36 7.5 -28 10.5 -23.5 C14 -23.5 16 -30 16.2 -35.5 Z" fill="${c.ear}"/>
    ${collar}${bark}
  </g></g>${o.tag === false ? '' : nameTag(c.name, 14)}</g>`;
}

export function cat(color = '#e39a4a', o = {}) {
  const dark = o.dark || '#c47d34';
  return `<g class="cat"><path class="ctail" d="M8 -2 C22 -2 24 -15 17 -21" stroke="${color}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
    <path d="M-10.5 0 C-13.5 -14 -9.5 -26 0 -28 C9.5 -26 13.5 -14 10.5 0 Z" fill="${color}"/>
    <path d="M-5 -2 C-6 -10 -4 -16 0 -18 C4 -16 6 -10 5 -2 Z" fill="#fbe9d2"/>
    <path d="M-8.5 -37 L-7.5 -47 L-1.5 -41.5 Z M8.5 -37 L7.5 -47 L1.5 -41.5 Z" fill="${color}"/>
    <circle cx="0" cy="-34" r="9.2" fill="${color}"/>
    <path d="M-4 -42.5 L-2.5 -38 M0 -43 L0 -38.5 M4 -42.5 L2.5 -38" stroke="${dark}" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="-3.4" cy="-34.5" rx="1.3" ry="1.9" fill="${INK}"/><ellipse cx="3.4" cy="-34.5" rx="1.3" ry="1.9" fill="${INK}"/>
    <path d="M-1.2 -31 L1.2 -31 L0 -29.6 Z" fill="#e0868a"/>
    <path d="M-3 -30 L-11 -31.5 M-3 -29 L-11 -27.5 M3 -30 L11 -31.5 M3 -29 L11 -27.5" stroke="#ffffff" stroke-width="0.8" stroke-opacity="0.8"/></g>`;
}

export function horse(color = '#9c6a45', o = {}) {
  const mane = o.mane || '#4a3226';
  const shade = o.shade || '#80553a';
  return `<g class="horse"><ellipse class="shadow" cx="0" cy="0" rx="36" ry="4" fill="#1d2a1d" fill-opacity="0.13"/>
    <rect x="-21" y="-32" width="6.5" height="32" rx="3" fill="${shade}"/><rect x="17" y="-32" width="6.5" height="32" rx="3" fill="${shade}"/>
    <path d="M-28 -46 C-40 -42 -42 -28 -38 -16" stroke="${mane}" stroke-width="6.5" stroke-linecap="round" fill="none"/>
    <path d="M-30 -45 C-30 -57 -16 -59 0 -58 C16 -59 29 -57 30 -47 C31 -37 22 -31 0 -31 C-20 -31 -30 -35 -30 -45 Z" fill="${color}"/>
    <rect x="-27" y="-36" width="7.5" height="36" rx="3.5" fill="${color}"/><rect x="11" y="-36" width="7.5" height="36" rx="3.5" fill="${color}"/>
    <rect x="-27" y="-5" width="7.5" height="5" rx="1.5" fill="#3a2e2a"/><rect x="11" y="-5" width="7.5" height="5" rx="1.5" fill="#3a2e2a"/>
    <rect x="-21" y="-5" width="6.5" height="5" rx="1.5" fill="#2f2523"/><rect x="17" y="-5" width="6.5" height="5" rx="1.5" fill="#2f2523"/>
    <path d="M16 -54 C21 -64 25 -72 31 -79 L43 -71 C37 -64 33 -54 31 -44 Z" fill="${color}"/>
    <path d="M30 -81 C35 -87 45 -85 51 -76 C55 -70 55 -63 50 -61 C45 -59 39 -63 33 -68 Z" fill="${color}"/>
    <ellipse cx="50" cy="-64.5" rx="5.5" ry="4.5" fill="${shade}"/>
    <path d="M33 -83 L35.5 -92 L39 -83 Z" fill="${color}"/>
    <path d="M30 -82 C23 -73 19 -62 16 -52 L21 -51 C24 -61 28 -71 35 -79 Z" fill="${mane}"/>
    <circle cx="41" cy="-76" r="1.7" fill="${INK}"/></g>`;
}

export function ball(color = '#e2574c') {
  return `<g class="ball"><ellipse cx="0" cy="0" rx="7" ry="1.8" fill="#1d2a1d" fill-opacity="0.15"/><circle cx="0" cy="-7" r="7" fill="${color}"/><path d="M-6.5 -9 C-2 -6 2 -6 6.5 -9" stroke="#ffffff" stroke-width="1.6" fill="none"/><circle cx="-2.5" cy="-10" r="1.6" fill="#ffffff" fill-opacity="0.5"/></g>`;
}

export function bubble(text = '', o = {}) {
  const t = text || '';
  const w = t ? Math.max(40, t.length * 7.6 + 20) : 40;
  const dots = t
    ? `<text x="0" y="-5" text-anchor="middle" ${FONT} font-size="13" font-weight="600" fill="#2d3440">${t}</text>`
    : `<circle cx="-8" cy="-9.5" r="2.4" fill="#2d3440"/><circle cx="0" cy="-9.5" r="2.4" fill="#2d3440"/><circle cx="8" cy="-9.5" r="2.4" fill="#2d3440"/>`;
  const tail = o.left ? 'M-2 6 L-10 16 L6 6 Z' : 'M-6 6 L10 16 L2 6 Z';
  return `<g class="bubble"><rect x="${r1(-w / 2)}" y="-24" width="${r1(w)}" height="30" rx="12" fill="#ffffff"/><path d="${tail}" fill="#ffffff"/>${dots}</g>`;
}

// ---------------------------------------------------------------- Natur

export function broadTree(s = 1) {
  return `<g transform="scale(${s})"><path d="M-5.5 0 L-3.5 -36 L3.5 -36 L5.5 0 Z" fill="#8a5a3b"/><path d="M0 0 L0 -36 L3.5 -36 L5.5 0 Z" fill="#714729"/>
    <circle cx="-13" cy="-42" r="15" fill="#3f8450"/><circle cx="13" cy="-44" r="16" fill="#3f8450"/><circle cx="0" cy="-60" r="19" fill="#3f8450"/>
    <circle cx="-15" cy="-46" r="12.5" fill="#56a062"/><circle cx="9" cy="-49" r="12.5" fill="#56a062"/><circle cx="-3" cy="-64" r="15.5" fill="#56a062"/>
    <circle cx="-9" cy="-66" r="8" fill="#78bb6c"/><circle cx="-18" cy="-50" r="5.5" fill="#78bb6c"/><circle cx="4" cy="-55" r="4.5" fill="#78bb6c"/></g>`;
}

export function pine(s = 1, light = '#4f9b6b', dark = '#3a7e56') {
  const tiers = [
    [-74, -46, 15],
    [-58, -29, 19.5],
    [-43, -11, 24],
  ];
  let t = '';
  for (const [top, bot, w] of tiers) {
    t += `<path d="M0 ${top} L${-w} ${bot} Q${-w / 2} ${bot + 3.5} 0 ${bot + 3.5} Z" fill="${light}"/><path d="M0 ${top} L${w} ${bot} Q${w / 2} ${bot + 3.5} 0 ${bot + 3.5} Z" fill="${dark}"/>`;
  }
  return `<g transform="scale(${s})"><rect x="-3.5" y="-13" width="7" height="13" rx="1.5" fill="#7a4f33"/>${t}</g>`;
}

export function bush(s = 1, c1 = '#4e9a5c', c2 = '#6db368') {
  return `<g transform="scale(${s})"><circle cx="-12" cy="-8" r="10" fill="${c1}"/><circle cx="10" cy="-8" r="11" fill="${c1}"/><circle cx="0" cy="-14" r="13" fill="${c1}"/><circle cx="-4" cy="-17" r="7" fill="${c2}"/><circle cx="-14" cy="-10" r="4.5" fill="${c2}"/><rect x="-22" y="-8" width="44" height="8" fill="${c1}"/></g>`;
}

export function flowers(x, y, colors = ['#f4d35e', '#ffffff', '#ee8b8b']) {
  let s = '';
  colors.forEach((c, i) => {
    const fx = x + i * 9;
    const fy = y + (i % 2) * 4;
    s += `<path d="M${fx} ${fy} L${fx} ${fy + 7}" stroke="#4e8f55" stroke-width="1.4"/><circle cx="${fx}" cy="${fy}" r="3" fill="${c}"/><circle cx="${fx}" cy="${fy}" r="1.1" fill="#e8a33d"/>`;
  });
  return s;
}

export function tuft(x, y, c = '#6aa95f') {
  return `<path d="M${x - 6} ${y} Q${x - 5} ${y - 8} ${x - 2} ${y - 10} Q${x - 2} ${y - 4} ${x} ${y} Q${x + 1} ${y - 9} ${x + 4} ${y - 12} Q${x + 3} ${y - 5} ${x + 6} ${y} Z" fill="${c}"/>`;
}

export function cloud(x, y, s = 1) {
  return `<g class="cloud" transform="translate(${x} ${y}) scale(${s})"><circle cx="-16" cy="0" r="12" fill="#ffffff"/><circle cx="2" cy="-8" r="16" fill="#ffffff"/><circle cx="20" cy="0" r="11" fill="#ffffff"/><rect x="-16" y="0" width="36" height="12" fill="#ffffff"/></g>`;
}

export function pineconeSvg(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="4.5" ry="6.5" fill="#9a6338"/><path d="M-4 -2 L4 -2 M-4.3 2 L4.3 2 M-2.5 -5 L2.5 -5" stroke="#7a4b29" stroke-width="1.2"/></g>`;
}

export function pinecone() {
  return pineconeSvg(0, -6, 1);
}

export function brook() {
  return `<g><path d="M-50 -6 C-30 -14 30 -14 50 -6 L56 14 C30 22 -30 22 -56 14 Z" fill="#7cc0d8"/><path d="M-34 0 C-24 -3 -14 -3 -6 0 M10 6 C20 3 30 3 38 6 M-20 10 C-12 8 -4 8 4 10" stroke="#e9f6fa" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="-58" cy="6" rx="9" ry="5" fill="#9aa3a8"/><ellipse cx="60" cy="8" rx="10" ry="5.5" fill="#9aa3a8"/></g>`;
}

export function log() {
  return `<g><rect x="-70" y="-16" width="140" height="16" rx="8" fill="#8f5f3c"/><rect x="-70" y="-16" width="140" height="6" rx="3" fill="#a87249"/><ellipse cx="70" cy="-8" rx="6" ry="8" fill="#d9b48a"/><ellipse cx="70" cy="-8" rx="3" ry="4.5" fill="none" stroke="#b58a5e" stroke-width="1.2"/><path d="M-40 -16 L-44 -24 M10 -16 L14 -23" stroke="#6f8f3f" stroke-width="2.5" stroke-linecap="round"/></g>`;
}

export function mushroomBig() {
  return `<g><rect x="-4" y="-14" width="8" height="14" rx="3" fill="#f4ead8"/><path d="M-14 -12 C-14 -28 14 -28 14 -12 Z" fill="#d6463b"/><circle cx="-6" cy="-19" r="2.2" fill="#fff"/><circle cx="4" cy="-22" r="1.8" fill="#fff"/><circle cx="7" cy="-16" r="1.6" fill="#fff"/></g>`;
}

// ---------------------------------------------------------------- Burg

function stoneWall(x, y, w, h, base = '#d3cabb', joint = '#bfb4a2') {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${base}"/>`;
  let row = 0;
  for (let yy = y + 16; yy < y + h; yy += 16, row++) {
    s += `<path d="M${x} ${yy} L${x + w} ${yy}" stroke="${joint}" stroke-width="1.2"/>`;
    for (let xx = x + (row % 2 ? 14 : 30); xx < x + w; xx += 44) s += `<path d="M${xx} ${yy - 16} L${xx} ${yy}" stroke="${joint}" stroke-width="1.2"/>`;
  }
  return s;
}

function battlements(x, y, w, color) {
  let s = '';
  for (let xx = x; xx < x + w - 4; xx += 32) s += `<rect x="${xx}" y="${y - 14}" width="18" height="15" fill="${color}"/>`;
  return s;
}

const TOWER_COLORS = {
  rot: ['#d9534a', '#b8423a'],
  blau: ['#3f78c9', '#2f60a8'],
  gruen: ['#3f9a62', '#2f7f4f'],
};

export const FLOOR_H = 22;

export function towerFloor(i) {
  const win = i % 2 === 1 ? `<path d="M-5 -4 L-5 -12 C-5 -17 5 -17 5 -12 L5 -4 Z" fill="#3b3a44"/>` : '';
  return `<g><rect x="-32" y="-${FLOOR_H}" width="64" height="${FLOOR_H + 0.6}" fill="#d6cdbd"/><rect x="12" y="-${FLOOR_H}" width="20" height="${FLOOR_H + 0.6}" fill="#c2b7a4"/><path d="M-32 -0.2 L32 -0.2" stroke="#b5a993" stroke-width="1.2"/><path d="M${i % 2 ? -10 : 6} -${FLOOR_H} L${i % 2 ? -10 : 6} 0" stroke="#b5a993" stroke-width="1.2"/>${win}</g>`;
}

export function towerTop(color) {
  const [a, b] = TOWER_COLORS[color];
  return `<g><rect x="-36" y="-10" width="72" height="10" fill="#cbc1af"/><rect x="-36" y="-20" width="14" height="11" fill="#cbc1af"/><rect x="-7" y="-20" width="14" height="11" fill="#cbc1af"/><rect x="22" y="-20" width="14" height="11" fill="#cbc1af"/>
    <path d="M-30 -20 L0 -62 L0 -20 Z" fill="${a}"/><path d="M30 -20 L0 -62 L0 -20 Z" fill="${b}"/>
    <path d="M0 -62 L0 -80" stroke="#5b4a3a" stroke-width="2"/><path class="flag" d="M0 -80 L18 -75 L0 -70 Z" fill="${a}"/></g>`;
}

export function sign(text) {
  const w = Math.max(56, text.length * 8 + 20);
  return `<g class="sign"><rect x="-2" y="-30" width="4" height="30" fill="#7a5233"/><rect x="${r1(-w / 2)}" y="-46" width="${r1(w)}" height="22" rx="5" fill="#f3e2bf"/><rect x="${r1(-w / 2)}" y="-46" width="${r1(w)}" height="22" rx="5" fill="none" stroke="#c9a46b" stroke-width="1.5"/><text x="0" y="-31" text-anchor="middle" ${FONT} font-size="13" font-weight="600" fill="#3a2d22">${text}</text></g>`;
}

export function gate(open) {
  const doors = open
    ? `<path d="M-46 0 L-46 -78 L-62 -86 L-62 -6 Z" fill="#8c5d39"/><path d="M46 0 L46 -78 L62 -86 L62 -6 Z" fill="#7a4f30"/>`
    : `<path d="M-46 0 L-46 -70 C-46 -96 46 -96 46 -70 L46 0 Z" fill="#8c5d39"/><path d="M0 0 L0 -94 C26 -92 46 -86 46 -70 L46 0 Z" fill="#7a4f30"/><path d="M-46 -24 L46 -24 M-46 -56 L46 -56" stroke="#5e3d24" stroke-width="3"/><circle cx="-8" cy="-40" r="3" fill="#3b3a44"/><circle cx="8" cy="-40" r="3" fill="#3b3a44"/>`;
  const inside = open ? `<path d="M-46 0 L-46 -70 C-46 -96 46 -96 46 -70 L46 0 Z" fill="#f3d58a"/><path d="M-46 0 L-46 -20 L46 -20 L46 0 Z" fill="#d8b56a"/><circle cx="10" cy="-50" r="10" fill="#ffe9a8"/>` : '';
  return `<g class="gate"><path d="M-58 0 L-58 -72 C-58 -108 58 -108 58 -72 L58 0 Z" fill="#a9a08f"/>${inside}${doors}</g>`;
}

export function target() {
  return `<g><path d="M-14 0 L-4 -40 M14 0 L4 -40" stroke="#7a5233" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-62" r="30" fill="#ffffff"/><circle cx="0" cy="-62" r="30" fill="none" stroke="#c9c2b6" stroke-width="1.5"/><circle cx="0" cy="-62" r="22" fill="#e2574c"/><circle cx="0" cy="-62" r="14" fill="#ffffff"/><circle cx="0" cy="-62" r="7" fill="#e2574c"/></g>`;
}

export function dot(color) {
  return `<g><circle cx="0" cy="0" r="5.5" fill="${color}"/><circle cx="0" cy="0" r="5.5" fill="none" stroke="#ffffff" stroke-width="1.6"/></g>`;
}

// ---------------------------------------------------------------- Zimmer

export function table() {
  return `<g><rect x="-60" y="-46" width="120" height="10" rx="3" fill="#9b6b43"/><rect x="-60" y="-38" width="120" height="4" fill="#80552f"/><rect x="-52" y="-36" width="8" height="36" fill="#80552f"/><rect x="44" y="-36" width="8" height="36" fill="#80552f"/></g>`;
}

export function mapSvg(x = 0, y = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -14 L-8 -18 L8 -14 L22 -18 L22 14 L8 18 L-8 14 L-22 18 Z" fill="#f1dfb4"/><path d="M-8 -18 L-8 14 M8 -14 L8 18" stroke="#d6bf8c" stroke-width="1.2"/><path d="M-16 8 C-10 0 -2 6 4 -2 C8 -7 12 -6 14 -10" stroke="#b5533c" stroke-width="1.6" stroke-dasharray="3 2.5" fill="none"/><path d="M12 -12 L16 -8 M16 -12 L12 -8" stroke="#b5533c" stroke-width="1.8" stroke-linecap="round"/></g>`;
}

export function letter() {
  return `<g><rect x="-20" y="-14" width="40" height="28" rx="2" fill="#fbf6ea"/><path d="M-20 -14 L0 2 L20 -14" stroke="#d8ccb2" stroke-width="1.6" fill="none"/><circle cx="0" cy="2" r="4.5" fill="#c0392b"/></g>`;
}

export function chest(open, o = {}) {
  const lid = open
    ? `<path d="M-30 -36 L30 -36 L26 -58 L-26 -58 Z" fill="#9b6236"/><path d="M-30 -36 L30 -36 L28 -42 L-28 -42 Z" fill="#7e4c28"/>`
    : `<path d="M-30 -30 C-30 -48 30 -48 30 -30 Z" fill="#9b6236"/><path d="M-30 -30 L30 -30" stroke="#6b4022" stroke-width="2"/>`;
  const gold = open
    ? `<circle cx="-14" cy="-38" r="6" fill="#f2c14e"/><circle cx="-2" cy="-41" r="7" fill="#f7d36a"/><circle cx="11" cy="-38" r="6" fill="#f2c14e"/><circle cx="4" cy="-34" r="5" fill="#e8b23a"/><path d="M-5 -46 L-1 -52 L3 -46 Z" fill="#7ec3e6"/>`
    : '';
  const lock = o.lock ? `<rect x="-5" y="-24" width="10" height="11" rx="2" fill="#c9a24a"/><circle cx="0" cy="-19.5" r="1.8" fill="#3b2a1a"/>` : '';
  return `<g class="chest"><ellipse cx="0" cy="0" rx="34" ry="3.5" fill="#1d1a14" fill-opacity="0.15"/>${gold}<rect x="-30" y="-32" width="60" height="32" rx="3" fill="#a96c3c"/><rect x="-30" y="-32" width="60" height="6" fill="#8a552e"/><path d="M-30 -10 L30 -10" stroke="#8a552e" stroke-width="2"/><rect x="-22" y="-32" width="5" height="32" fill="#c9a24a"/><rect x="17" y="-32" width="5" height="32" fill="#c9a24a"/>${lock}${lid}</g>`;
}

export function key() {
  return `<g class="key" transform="rotate(-20)"><circle cx="-10" cy="0" r="6" fill="none" stroke="#d1a63c" stroke-width="3.2"/><path d="M-4 0 L14 0 M9 0 L9 5 M13 0 L13 4" stroke="#d1a63c" stroke-width="3.2" stroke-linecap="round"/></g>`;
}

export function arrow() {
  return `<g class="arrow"><path d="M0 -26 L0 -6" stroke="#2d3440" stroke-width="3" stroke-linecap="round"/><path d="M-7 -12 L0 -4 L7 -12" stroke="#2d3440" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
}

// ---------------------------------------------------------------- Hintergründe (640 × 360)

export const BACKGROUNDS = {
  wald() {
    let s = `<rect width="640" height="360" fill="#dcefee"/><circle cx="560" cy="62" r="24" fill="#fbe7a1"/>${cloud(120, 66)}${cloud(390, 46, 0.8)}
      <path d="M0 206 C80 168 160 174 240 192 C320 212 400 168 480 178 C560 188 600 198 640 188 L640 360 L0 360 Z" fill="#b9d8b3"/>`;
    for (let x = 14; x < 640; x += 38) s += `<g transform="translate(${x} ${214 + ((x * 7) % 12)})">${pine(0.5, '#9ccaa0', '#8dbf93')}</g>`;
    s += `<path d="M0 244 C120 220 240 230 360 240 C480 250 560 224 640 232 L640 360 L0 360 Z" fill="#a2cc8f"/>`;
    s += `<g transform="translate(70 252)">${broadTree(0.95)}</g><g transform="translate(130 250)">${pine(0.85)}</g><g transform="translate(520 252)">${pine(0.9)}</g><g transform="translate(588 254)">${broadTree(1)}</g>`;
    s += `<path d="M0 268 C160 256 480 260 640 266 L640 360 L0 360 Z" fill="#8fc27b"/>
      <path d="M0 322 C120 304 260 300 360 306 C470 312 560 304 640 300 L640 338 C560 340 470 346 360 340 C250 334 120 342 0 354 Z" fill="#ead9b0"/>
      <path d="M0 340 C120 330 250 328 360 334 C470 340 560 334 640 330 L640 338 C560 340 470 346 360 340 C250 334 120 342 0 354 Z" fill="#dcc795"/>`;
    s += `<g transform="translate(-6 362)">${pine(1.7)}</g><g transform="translate(650 364)">${broadTree(1.55)}</g>`;
    s += tuft(160, 290) + tuft(480, 286) + tuft(250, 356, '#7cb86d') + tuft(420, 358, '#7cb86d') + flowers(196, 282) + flowers(450, 280, ['#ffffff', '#b7a3e3']);
    return s;
  },
  wiese() {
    let s = `<rect width="640" height="360" fill="#e1f0f4"/>${cloud(500, 60)}${cloud(150, 48, 0.7)}
      <path d="M0 196 C100 170 220 176 320 188 C430 200 540 172 640 182 L640 360 L0 360 Z" fill="#c4dfb2"/>`;
    const houses = [
      [60, 196, '#e07a5f'],
      [96, 192, '#c8553d'],
      [470, 186, '#d9694c'],
      [506, 190, '#b84a3a'],
      [540, 186, '#e07a5f'],
    ];
    for (const [x, y, roof] of houses) s += `<g transform="translate(${x} ${y})"><rect x="-12" y="-16" width="24" height="16" fill="#f6efe2"/><path d="M-15 -16 L0 -30 L15 -16 Z" fill="${roof}"/><rect x="-3" y="-8" width="6" height="8" fill="#8b5e3c"/></g>`;
    s += `<path d="M0 226 C140 206 300 212 420 222 C520 230 590 214 640 218 L640 360 L0 360 Z" fill="#a6d08f"/>`;
    s += `<g transform="translate(300 214)">${broadTree(0.8)}</g><g transform="translate(610 226)">${broadTree(0.9)}</g>`;
    // Zaun
    s += `<path d="M0 236 L640 236 M0 252 L640 252" stroke="#b98a5c" stroke-width="5"/>`;
    for (let x = 16; x < 640; x += 52) s += `<rect x="${x - 4}" y="222" width="8" height="42" rx="2" fill="#c99a6a"/><path d="M${x - 4} 224 L${x} 218 L${x + 4} 224 Z" fill="#c99a6a"/>`;
    s += `<path d="M0 262 C180 252 460 256 640 260 L640 360 L0 360 Z" fill="#94c57d"/>`;
    s += tuft(90, 300) + tuft(540, 296) + tuft(330, 350, '#7cb86d') + flowers(120, 316) + flowers(500, 330, ['#ffffff', '#f4d35e', '#ffffff']) + flowers(260, 340, ['#ee8b8b', '#ffffff']);
    s += `<g transform="translate(-10 362)">${bush(1.4)}</g><g transform="translate(652 362)">${bush(1.3)}</g>`;
    return s;
  },
  burg() {
    let s = `<rect width="640" height="360" fill="#dfeef6"/>${cloud(100, 54, 0.8)}${cloud(540, 40, 0.7)}`;
    s += stoneWall(0, 150, 640, 130, '#d6cdbd', '#c2b6a2') + battlements(0, 150, 640, '#d6cdbd');
    s += `<path d="M0 150 L640 150" stroke="#c2b6a2" stroke-width="2"/>`;
    s += `<rect x="40" y="118" width="6" height="40" fill="#7a5a3a"/><path d="M46 120 L80 128 L46 138 Z" fill="#c9574d"/><rect x="594" y="118" width="6" height="40" fill="#7a5a3a"/><path d="M600 120 L634 128 L600 138 Z" fill="#3f78c9"/>`;
    s += `<path d="M0 276 L640 276 L640 360 L0 360 Z" fill="#cfbf9c"/>`;
    for (let y = 290, row = 0; y < 360; y += 18, row++) {
      s += `<path d="M0 ${y} L640 ${y}" stroke="#bba985" stroke-width="1.2"/>`;
      for (let x = row % 2 ? 0 : 20; x < 640; x += 40) s += `<path d="M${x} ${y - 14} L${x} ${y}" stroke="#bba985" stroke-width="1.2"/>`;
    }
    s += `<g transform="translate(-4 362)">${bush(1.2, '#5a9a5e', '#78b46c')}</g><g transform="translate(646 362)">${bush(1.2, '#5a9a5e', '#78b46c')}</g>`;
    return s;
  },
  zimmer() {
    let s = stoneWall(0, 0, 640, 262, '#e2d8c7', '#d0c3ad');
    s += `<path d="M470 190 L470 92 C470 58 548 58 548 92 L548 190 Z" fill="#c9bba3"/><path d="M478 186 L478 94 C478 68 540 68 540 94 L540 186 Z" fill="#a9d6ea"/><circle cx="522" cy="104" r="9" fill="#fff4c4"/><path d="M509 70 L509 186 M478 128 L540 128" stroke="#c9bba3" stroke-width="5"/>`;
    s += `<g transform="translate(110 124)"><rect x="-5" y="0" width="10" height="34" rx="2" fill="#6b4a2e"/><path d="M-9 0 L9 0 L6 -8 L-6 -8 Z" fill="#5a3e26"/><g class="flame"><path d="M0 -36 C10 -24 9 -12 0 -8 C-9 -12 -10 -24 0 -36 Z" fill="#f59f3a"/><path d="M0 -26 C5 -19 5 -13 0 -10 C-5 -13 -5 -19 0 -26 Z" fill="#ffd56b"/></g></g>`;
    s += `<g transform="translate(300 40)"><path d="M-26 0 L26 0 L26 56 L0 70 L-26 56 Z" fill="#3f78c9"/><path d="M0 0 L26 0 L26 56 L0 70 Z" fill="#2f60a8"/><path d="M-14 34 L0 20 L14 34" stroke="#f2c14e" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="0" cy="12" r="5" fill="#f2c14e"/></g>`;
    s += `<rect x="0" y="262" width="640" height="98" fill="#b78a5d"/>`;
    for (let x = 0; x < 640; x += 64) s += `<path d="M${x} 262 L${x - 30} 360" stroke="#a27650" stroke-width="1.5"/>`;
    s += `<path d="M0 262 L640 262" stroke="#8f6643" stroke-width="3"/><path d="M110 300 C200 290 440 290 530 300 L560 340 C440 352 200 352 80 340 Z" fill="#b5413b" fill-opacity="0.85"/><path d="M130 306 C210 298 430 298 512 306" stroke="#e5b45a" stroke-width="2" fill="none"/>`;
    return s;
  },
  fest() {
    let s = `<rect width="640" height="360" fill="#2e3a63"/>`;
    const stars = [
      [60, 40], [140, 70], [220, 30], [330, 56], [410, 26], [470, 76], [590, 48], [30, 110], [610, 110], [260, 92],
    ];
    for (const [x, y] of stars) s += `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff3cf"/>`;
    s += `<circle cx="540" cy="70" r="20" fill="#fbefc9"/><circle cx="550" cy="64" r="18" fill="#2e3a63"/>`;
    s += `<path d="M0 200 L0 150 L30 150 L30 136 L44 136 L44 150 L80 150 L80 96 L96 80 L112 96 L112 150 L220 150 L220 120 L236 120 L236 150 L400 150 L400 110 L420 90 L440 110 L440 150 L560 150 L560 128 L578 128 L578 150 L640 150 L640 200 Z" fill="#243055"/>`;
    s += `<rect x="92" y="110" width="8" height="12" rx="4" fill="#ffd36b"/><rect x="416" y="120" width="8" height="12" rx="4" fill="#ffd36b"/>`;
    s += `<path d="M0 200 L640 200 L640 360 L0 360 Z" fill="#46507a"/><path d="M0 200 L640 200" stroke="#3a4470" stroke-width="3"/>`;
    for (let y = 222, row = 0; y < 360; y += 20, row++) {
      s += `<path d="M0 ${y} L640 ${y}" stroke="#3e4870" stroke-width="1.2"/>`;
    }
    s += `<path d="M0 64 Q160 120 320 64 Q480 120 640 64" stroke="#1d2440" stroke-width="1.5" fill="none"/>`;
    const bulbs = [];
    for (let i = 1; i < 16; i++) {
      const t = (i / 16) * 2;
      const seg = t < 1 ? t : t - 1;
      const x0 = t < 1 ? 0 : 320;
      const x = x0 + seg * 320;
      const y = 64 + 4 * 28 * seg * (1 - seg);
      bulbs.push(`<circle class="bulb" cx="${r1(x)}" cy="${r1(y + 5)}" r="4.5" fill="${i % 3 === 0 ? '#ff9a5c' : i % 3 === 1 ? '#ffd36b' : '#9be0c4'}"/>`);
    }
    s += bulbs.join('');
    return s;
  },
};
