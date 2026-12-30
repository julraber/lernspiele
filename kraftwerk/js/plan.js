// Standorte und Laternen im gemeinsamen Koordinatensystem der Stadt.
export const sites = [
  [
    116,
    144,
    [
      [43, 199],
      [174, 215],
    ],
  ],
  [
    334,
    184,
    [
      [260, 240],
      [366, 251],
    ],
  ],
  [
    548,
    131,
    [
      [504, 205],
      [605, 197],
    ],
  ],
  [
    782,
    165,
    [
      [711, 213],
      [869, 224],
    ],
  ],
  [
    784,
    433,
    [
      [703, 310],
      [820, 302],
    ],
  ],
  [
    117,
    363,
    [
      [40, 414],
      [195, 415],
    ],
  ],
  [
    565,
    348,
    [
      [493, 404],
      [620, 370],
    ],
  ],
  [
    329,
    446,
    [
      [248, 480],
      [446, 462],
    ],
  ],
];
const trees = [
  [18, 140],
  [194, 147],
  [251, 138],
  [409, 185],
  [465, 130],
  [632, 121],
  [869, 137],
  [888, 146],
  [26, 372],

  [275, 96],
  [398, 110],
  [22, 315],
  [195, 324],
  [408, 373],
  [422, 391],

  [27, 483],
  [205, 486],
  [525, 476],
  [545, 491],
  [562, 450],
];
const houses = [
  [26, 88],
  [192, 83],
  [282, 69],
  [325, 69],
  [368, 69],
  [472, 179],
  [626, 173],
  [702, 112],
  [867, 84],
  [30, 271],
  [195, 284],
  [280, 310],
  [322, 318],
  [364, 316],
  [488, 264],
  [652, 272],
  [65, 472],
  [109, 488],
  [154, 474],
  [596, 460],
];

// Beide Stege beginnen auf der gepflasterten Promenade.
function pier(x, y, count) {
  const length = count * 7;
  return `<g transform="translate(${x} ${y})">
 <path d="M-17 0V-16H17V0" fill="#b5ac94" stroke="#64757b" stroke-width="2"/>
 <path d="M-15 -11H15M-15 -6H15" stroke="#eee0bf" stroke-width="2"/>
 <rect x="-13" width="26" height="${length + 4}" rx="3" fill="#503d40"/>
 ${Array.from({ length: count }, (_, i) => `<rect x="-11" y="${7 * i}" width="22" height="6" rx="1" fill="${['#daa86e', '#bc8353', '#cc945f'][i % 3]}"/>`).join('')}
 <path d="M-9 0V${length}M9 0V${length}" stroke="#ffdc96" stroke-width="1.5"/>
 ${[2, Math.floor(count / 2) * 7, length - 3].map((d) => [-13, 13].map((a) => `<g transform="translate(${a} ${d})"><rect x="-3.5" y="-6" width="7" height="11" rx="2" fill="#513b37"/><circle cy="-6" r="3.5" fill="#ffe2a2" stroke="#895336"/></g>`).join('')).join('')}
 </g>`;
}

function harbor(mobile) {
  const edge = mobile ? 'M248 720V551Q248 519 280 519H520' : 'M691 530V342Q691 311 722 311H918';
  return `<path d="${edge}v220Z" fill="url(#water)"/>
 <path d="${edge}" fill="none" stroke="#344b57" stroke-width="26"/>
 <path d="${edge}" fill="none" stroke="#9a9e90" stroke-width="18"/>
 <path d="${edge}" fill="none" stroke="#697e80" stroke-width="18" stroke-dasharray="2 13"/>
 <path d="${edge}" fill="none" stroke="#d7ccab" stroke-width="2"/>
 ${mobile ? pier(290, 527, 9) + pier(446, 527, 7) : pier(730, 319, 10) + pier(861, 319, 7)}`;
}

// Alle Zeitangaben beziehen sich auf dieselbe 24-Sekunden-Runde im Karten-SVG.
function crossing(transform, running) {
  return ` <g transform="${transform}">
  <rect x="-18" y="-8" width="36" height="16" fill="#657584"/>
  <path d="M-21 -4H21M-21 4H21" stroke="#142739" stroke-width="4"/>
  <path d="M-21 -4H21M-21 4H21" stroke="#aabdc1" stroke-width="1.6"/>
  <path d="M-11 24H11" stroke="#e1dfc7" stroke-width="2"/>
  <g transform="rotate(79 15 17)">
  ${running ? `<animateTransform attributeName="transform" type="rotate" dur="24s" repeatCount="indefinite" values="79 15 17;79 15 17;0 15 17;0 15 17;79 15 17;79 15 17" keyTimes="0;.04;.10;.40;.46;1"/>` : ''}
  <path d="M-15 17H15" stroke="#101f31" stroke-width="8" stroke-linecap="round"/>
  <path d="M-15 17H15" stroke="#fff1d8" stroke-width="5"/>
  <path d="M-15 17H15" stroke="#e34a40" stroke-width="5" stroke-dasharray="5 5"/>
  </g>
  <rect x="11" y="11" width="8" height="14" rx="2" fill="#f3ad42" stroke="#112638" stroke-width="2"/>
  <circle cx="15" cy="14" r="3" fill="#485361" stroke="#112638" stroke-width="1.5">
  ${running ? '<animate attributeName="fill" dur="24s" repeatCount="indefinite" calcMode="discrete" values="#485361;#ff4936;#485361;#485361" keyTimes="0;.02;.46;1"/>' : ''}</circle>
 </g>
`;
}
function train(mobile) {
  const path = mobile
    ? 'M-42 14L-5 12Q125 6 230 23T510 16L548 9'
    : 'M-42 20L-10 19Q194 14 390 20T910 15L948 13';
  // Gleiche Geschwindigkeit und 57 Einheiten Abstand zwischen den Wagen.
  const journey = mobile ? 4.8 : 5.7;
  const delay = mobile ? 0.46 : 0.33;
  return [0, 1, 2]
    .map((i) => {
      const start = (2.8 + delay * i) / 24;
      return `<g stroke="#12263c" stroke-width="1.5">
 <animateMotion path="${path}" rotate="auto" dur="24s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;${start};${start + journey / 24};1"/>
 <g transform="translate(0 -5)">
 <path d="M-28 4H28" stroke-width="4"/>
 <rect x="-26" y="-10" width="52" height="17" rx="${i === 0 ? 8 : 4}" fill="${i === 0 ? '#e96145' : '#277790'}"/>
 <path d="M-23 -7H19" stroke="#ffe2b7" stroke-width="2"/>
 ${Array.from({ length: 5 }, (_, j) => `<rect x="${j * 9 - 21}" y="-4" width="7" height="7" rx="1.5" fill="#ffdd89"/>`).join('')}
 <circle cx="-16" cy="7" r="3" fill="#8ca7b1"/><circle cx="16" cy="7" r="3" fill="#8ca7b1"/>
 ${i === 0 ? '<circle cx="24" cy="1" r="2.5" fill="#fff5a2" stroke="none"/>' : ''}
 </g></g>`;
    })
    .join('');
}
export function landscape(lights) {
  const running = lights.includes(0) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roads =
    'M-20 215 Q114 207 218 244 T437 256 Q515 190 673 221 T930 231 M223 540 Q258 374 218 244 Q178 114 255 -12 M450 530 Q482 382 437 256 Q392 130 446 -12 M689 -12 Q652 132 654 221 V530 M-15 445 Q127 397 237 445 M452 421 Q560 421 654 369 M654 278 Q782 283 913 277';
  // Die Mittellinie des Seitenarms beginnt erst am Rand der durchgehenden Straße.
  const markings = roads.replace('M452 421 Q560 421', 'M480 420 Q572 414');
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <defs>
 <linearGradient id="lawn" x2="0" y2="1"><stop stop-color="#214656"/><stop offset="1" stop-color="#28605b"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#215879"/><stop offset="1" stop-color="#102f50"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffd363" stop-opacity=".55"/><stop offset="1" stop-color="#ffac46" stop-opacity="0"/></radialGradient>
 <g id="fir"><ellipse cy="2" rx="14" ry="5" fill="#122d3a"/><path stroke="#14283b" stroke-width="5" d="M0 0V-18"/><path fill="#123d43" d="M-15 -6L0 -42 15 -6Z"/><path fill="#387266" d="M-11 -18L0 -42 10 -18Z"/></g>
 <g id="house"><path fill="#14333d" d="M-21 0h43l17 6h-46Z"/><path fill="#456074" d="M-17 0V-21H17V0Z"/><path fill="#20334c" d="M-22 -19L-11 -34H11L22 -19Z"/><path stroke="#547683" stroke-width="3" d="M-11 -33H11"/><path fill="currentColor" d="M-12 -14h6v7h-6ZM6 -14h6v7H6Z"/><path fill="#192d3e" d="M-3 0V-10H3V0Z"/></g>
 <path id="streets" d="${roads}" fill="none"/>
 <path id="track" d="M-10 19Q194 14 390 20T910 15" fill="none"/>
 </defs></svg><svg class="land" viewBox="0 0 900 510" aria-hidden="true">
 <rect width="900" height="510" fill="url(#lawn)"/>
 <path fill="#102c44" d="M0 0H900V73Q794 22 665 54T366 48T0 75Z"/>
 ${Array.from({ length: 44 }, (_, j) => `<use href="#fir" transform="translate(${j * 22} ${13 + 5 * Math.sin(j / 3)}) scale(1.3)"/>`).join('')}
 <use href="#track" stroke="#142b39" stroke-width="19"/><use href="#track" stroke="#72838b" stroke-width="16" stroke-dasharray="3 7"/><use href="#track" stroke="#86999d" stroke-width="10"/><use href="#track" stroke="#283c4f" stroke-width="6"/>
 <use href="#streets" stroke="#749094" stroke-width="34"/><use href="#streets" stroke="#172c41" stroke-width="25"/><path d="${markings}" fill="none" stroke="#8a999b" stroke-width="2" stroke-dasharray="10 10"/>
 ${crossing('translate(239 17) rotate(1)', running)}
 ${crossing('translate(435 21) rotate(1)', running)}
 ${crossing('translate(681 21) rotate(-1)', running)}
 <circle cx="437" cy="256" r="44" fill="#192e42" stroke="#789298" stroke-width="4"/><circle cx="437" cy="256" r="32" fill="none" stroke="#aebabd" stroke-dasharray="8 7"/><circle cx="437" cy="256" r="21" fill="#2c7776" stroke="#7ab6ac" stroke-width="3"/>
 <path fill="#ffce72" d="M442 239L425 260H436L432 273L450 252H439Z"/>
 ${harbor(false)}
 <path stroke="#51839a" stroke-width="3" d="M710 412h32M716 425h16M853 379h43M834 454h34M855 463h25M715 479h53M748 491h28"/>
 <path fill="#c6d6d3" d="M871 390v26h-19ZM872 394V416H886Z"/><path fill="#eb9267" d="M846 419h47l-11 9H856Z"/>
 ${neighborhood(lights, sites, houses, trees)}
 ${running ? train(false) : ''}
 </svg>
 <svg class="vertical" viewBox="0 0 500 700" aria-hidden="true">
 <rect width="500" height="700" fill="url(#lawn)"/>
 <path d="M-5 12Q125 6 230 23T510 16" stroke="#132637" stroke-width="16" fill="none"/>
 <path d="M-5 12Q125 6 230 23T510 16" stroke="#799699" stroke-width="13" stroke-dasharray="3 7" fill="none"/>
 <path d="M-5 12Q125 6 230 23T510 16" stroke="#233c4e" stroke-width="6" fill="none"/>
 ${['#65878b', '#172d41', '#91a3a6'].map((stroke, i) => `<path d="M244 -10Q304 145 250 344Q211 490 211 505V730M-10 177Q120 139 270 176Q414 194 510 168M-10 344Q121 382 250 344Q396 325 510 358M-10 538Q111 533 222 505T510 480" fill="none" stroke="${stroke}" stroke-width="${[32, 24, 2][i]}" stroke-dasharray="${i === 2 ? '10 10' : 'none'}"/>`).join('')}
 ${crossing('translate(256 27) rotate(6)', running)}
 <circle cx="250" cy="344" r="31" fill="#192e42" stroke="#799799" stroke-width="4"/><circle cx="250" cy="344" r="17" fill="#347579"/>
 <path fill="#ffce72" d="M255 329L239 347H249L246 359L262 340H251Z"/>
 ${harbor(true)}
 <path stroke="#508eae" stroke-width="3" d="M269 623h32M276 633h16M436 604h39M451 617h33M277 671h35M339 686h53"/>
 <path fill="#e1e3cc" d="M452 633v28h-20ZM456 637v24h14Z"/><path fill="#eb9267" d="M428 664h47l-11 9H438Z"/>
 ${neighborhood(
   lights,
   portrait,
   [
     [25, 115],
     [209, 90],
     [301, 118],
     [468, 80],
     [37, 232],
     [217, 276],
     [461, 273],
     [34, 423],
     [279, 446],
     [472, 427],

     [34, 692],
     [182, 688],
   ],
   [
     [22, 67],
     [215, 142],
     [291, 68],

     [25, 285],
     [227, 232],
     [212, 312],
     [479, 227],
     [295, 299],

     [296, 407],

     [20, 591],
   ],
 )}
 ${running ? train(true) : ''}
 </svg>`;
}
export const portrait = [
  [
    114,
    124,
    [
      [35, 152],
      [192, 148],
    ],
  ],
  [
    391,
    141,
    [
      [316, 167],
      [480, 161],
    ],
  ],
  [
    124,
    300,
    [
      [47, 343],
      [193, 343],
    ],
  ],
  [
    388,
    449,
    [
      [285, 478],
      [475, 466],
    ],
  ],
  [
    362,
    645,
    [
      [320, 518],
      [481, 512],
    ],
  ],
  [
    120,
    473,
    [
      [27, 521],
      [195, 484],
    ],
  ],
  [
    380,
    298,
    [
      [318, 324],
      [473, 335],
    ],
  ],
  [
    106,
    649,
    [
      [197, 625],
      [197, 668],
    ],
  ],
];
function neighborhood(lights, locations, houses, trees) {
  // Gebäude samt Schatten und Namensschild freihalten.
  const clear = ([x, y], margin) =>
    locations.every(([a, b]) => Math.abs(x - a) > margin || y < b - 121 || y > b + 73);
  houses = houses.filter((point) => clear(point, 87));
  trees = trees.filter((point) => clear(point, 79));
  const active = (i) => lights.includes(i);
  return `
 ${houses
   .map(([x, y]) => {
     const nearest = locations.map(([a, b]) => Math.hypot(x - a, y - b));
     return `<use href="#house" transform="translate(${x} ${y}) scale(.72)" color="${active(nearest.indexOf(Math.min(...nearest))) ? '#ffde81' : '#182e44'}"/>`;
   })
   .join('')}
 ${trees.map(([x, y]) => `<use href="#fir" transform="translate(${x} ${y}) scale(.78)"/>`).join('')}
 ${locations
   .map(
     (
       [x, y, lamps],
       i,
     ) => `<ellipse cx="${x}" cy="${y - 34}" rx="125" ry="96" fill="${active(i) ? 'url(#glow)' : 'none'}"/>
 ${lamps.map(([a, b]) => `<g transform="translate(${a} ${b})">${active(i) ? '<circle cy="-21" r="43" fill="url(#glow)"/>' : ''}<path stroke="#102735" stroke-width="4" d="M0 0V-23M-4 0H4"/><circle cy="-23" r="5" fill="${active(i) ? '#fff3a9' : '#728794'}" stroke="#243449"/></g>`).join('')}`,
   )
   .join('')}
`;
}
