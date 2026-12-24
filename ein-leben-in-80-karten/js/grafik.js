// Symbole (Linien im Stil von Lucide), Karten und das Titelbild

const PFADE = {
  // Lebensbereiche: Werkzeug, Haus, zwei Tassen, Laufschuh, Stern, offene Hand, Hängematte
  arbeit: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  familie: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  freunde: '<path d="M2 10h7v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z"/><path d="M9 12h.5a1.5 1.5 0 0 1 0 3H9"/><path d="M13 10h7v5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3z"/><path d="M20 12h.5a1.5 1.5 0 0 1 0 3H20"/><path d="M5.5 4.5v3"/><path d="M16.5 4.5v3"/>',
  gesundheit: '<path d="M2 7.5V18h19a1 1 0 0 0 1-1v-.6a2.5 2.5 0 0 0-1.9-2.43L14.5 12.5 11 7H8.8l-.6 2H4.5L3 7z"/><path d="M2 15.5h20"/><path d="m10 10.5 1.6-.9"/><path d="m11.6 12.7 1.6-.9"/>',
  traeume: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  engagement: '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/><path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"/>',
  musse: '<path d="M3 4v16"/><path d="M21 4v16"/><path d="M3 8c4 7.5 14 7.5 18 0"/><path d="M6 11.2c3.6 2.6 8.4 2.6 12 0"/><path d="M1.5 20h3"/><path d="M19.5 20h3"/>',

  // Bedienung
  pfeil: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  zurueck: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  anker: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
  karten: '<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',
  person: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  figur: '<path d="M16 2v2"/><path d="M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/><path d="M8 2v2"/><circle cx="12" cy="11" r="3"/><rect x="3" y="4" width="18" height="18" rx="2"/>',
  kuchen: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
  heft: '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
  wind: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
  uhr: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  tausch: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  auge: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  zufall: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  muell: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
};

export const icon = (name, g = 16, extra = '') =>
  `<svg class="ic${extra ? ' ' + extra : ''}" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name] || ''}</svg>`;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Die Vorderseite einer Karte. Leere Karten (noch in der Hand) zeigen eine Eins wie ein Spielkartenindex:
// ein Jahr. Gelegte Karten tragen das Zeichen ihres Bereichs in den Ecken und in der Mitte.
export function karteInnen(bereich, art = 'frei') {
  if (!bereich) {
    return `<span class="k-ecke k-oben">1</span><span class="k-mitte k-jahr" aria-hidden="true"></span><span class="k-ecke k-unten">1</span>`;
  }
  return `<span class="k-ecke k-oben">${icon(bereich, 10)}</span><span class="k-mitte">${icon(bereich, art === 'mini' ? 12 : 20)}</span><span class="k-ecke k-unten">${icon(bereich, 10)}</span>`;
}

// Kleine Drehung je Karte, immer gleich für dieselbe Karte
export function drehung(id) {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ((h % 7) - 3) * 0.6; // −1,8° bis 1,8°
}

// ---------- Titelbild: Holztisch von oben, ein Stapel Karten, eine Taschenuhr ohne Ziffern, eine Tasse Tee

const FARBEN = {
  arbeit: '#3f5f7f', familie: '#a4492f', freunde: '#8a6514', gesundheit: '#3f7a4a',
  traeume: '#6b4f8a', engagement: '#22706b', musse: '#9a4a6a',
};

function maserung(w, h, seed) {
  // Ruhige Holzmaserung aus leicht gewellten Linien in Tönen des Holzes
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let out = '';
  for (let y = 8; y < h; y += 10 + rnd() * 14) {
    const a = 2 + rnd() * 5;
    const f = 140 + rnd() * 220;
    let d = `M0 ${y.toFixed(1)}`;
    for (let x = 0; x <= w; x += 40) d += ` L${x} ${(y + Math.sin(x / f + y) * a).toFixed(1)}`;
    const hell = rnd() > 0.55;
    out += `<path d="${d}" stroke="${hell ? '#9a7352' : '#5a3a22'}" stroke-opacity="${(0.18 + rnd() * 0.22).toFixed(2)}" stroke-width="${(1 + rnd() * 2.2).toFixed(1)}" fill="none"/>`;
  }
  return out;
}

function karteSvg(x, y, w, h, rot, bereich) {
  const f = bereich ? FARBEN[bereich] : null;
  const pf = bereich ? PFADE[bereich] : '';
  const inhalt = f
    ? `<rect x="${w * 0.08}" y="${w * 0.08}" width="${w * 0.84}" height="${h - w * 0.16}" rx="${w * 0.05}" fill="none" stroke="${f}" stroke-width="2"/>
       <g transform="translate(${w / 2 - 18} ${h / 2 - 18}) scale(1.5)" stroke="${f}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${pf}</g>`
    : `<circle cx="${w / 2}" cy="${h / 2}" r="${w * 0.16}" fill="none" stroke="#b9a68a" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})">
    <rect x="3" y="7" width="${w}" height="${h}" rx="10" fill="#1d1209" opacity=".28" filter="url(#weich)"/>
    <rect width="${w}" height="${h}" rx="10" fill="#f6eedf" stroke="#d9c9ae" stroke-width="1.5"/>
    ${inhalt}
  </g>`;
}

export function titelbild({ titel = 'Ein Holztisch mit einem hohen Stapel Spielkarten, einer Taschenuhr und einer Tasse Tee', klasse = 'titelbild' } = {}) {
  const W = 1200, H = 600;
  // Stapel: viele Kanten übereinander, oben eine leere Karte
  let stapel = '';
  for (let i = 0; i < 14; i++) {
    stapel += `<rect x="${430 + i * 0.5}" y="${178 - i * 3}" width="190" height="266" rx="10" fill="${i % 2 ? '#efe4cf' : '#e6d8bd'}" stroke="#cdb894" stroke-width="1"/>`;
  }
  const ziffernlos = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r1 = 58, r2 = i % 3 ? 52 : 46;
    return `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}" stroke="#6b5636" stroke-width="${i % 3 ? 2 : 3.5}" stroke-linecap="round"/>`;
  }).join('');

  return `<svg class="${klasse}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titel)}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <filter id="weich" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
    <radialGradient id="lampe" cx="0.18" cy="0.1" r="0.9">
      <stop offset="0" stop-color="#a27a55"/><stop offset="0.55" stop-color="#7a5638"/><stop offset="1" stop-color="#4e3320"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#lampe)"/>
  ${maserung(W, H, 7)}
  <path d="M0 404 H${W}" stroke="#3e2816" stroke-opacity=".35" stroke-width="2"/>

  <!-- Taschenuhr mit Kette -->
  <path d="M300 372 C 340 330, 360 300, 428 312" stroke="#b08a4a" stroke-width="5" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>
  <g transform="translate(262 440)">
    <circle cx="6" cy="12" r="86" fill="#1d1209" opacity=".3" filter="url(#weich)"/>
    <rect x="-12" y="-104" width="24" height="22" rx="6" fill="#a9844a"/>
    <circle r="82" fill="#b8924f"/><circle r="72" fill="#f4ecdb"/><circle r="72" fill="none" stroke="#8d6d38" stroke-width="3"/>
    ${ziffernlos}
    <line x1="0" y1="0" x2="0" y2="-40" stroke="#3b2c18" stroke-width="4" stroke-linecap="round"/>
    <line x1="0" y1="0" x2="30" y2="14" stroke="#3b2c18" stroke-width="3" stroke-linecap="round"/>
    <circle r="5" fill="#3b2c18"/>
  </g>

  <!-- Kartenstapel -->
  <rect x="436" y="150" width="200" height="300" rx="12" fill="#1d1209" opacity=".32" filter="url(#weich)"/>
  ${stapel}
  ${karteSvg(437, 136, 190, 266, 0, null)}

  <!-- Einige gelegte Karten -->
  ${karteSvg(680, 250, 132, 186, -8, 'freunde')}
  ${karteSvg(770, 272, 132, 186, 4, 'traeume')}
  ${karteSvg(858, 300, 132, 186, 11, 'familie')}

  <!-- Tasse Tee von oben -->
  <g transform="translate(930 150)">
    <circle cx="8" cy="14" r="96" fill="#1d1209" opacity=".28" filter="url(#weich)"/>
    <circle r="92" fill="#efe6d6"/><circle r="92" fill="none" stroke="#d3c3a6" stroke-width="2"/>
    <circle r="56" fill="#f8f2e6" stroke="#d3c3a6" stroke-width="2"/>
    <circle r="46" fill="#a8672e"/><circle r="46" fill="none" stroke="#8a5222" stroke-width="2"/>
    <ellipse cx="-14" cy="-14" rx="16" ry="9" fill="#c4874a" opacity=".55"/>
    <path d="M52 -10 C 84 -12, 84 22, 52 18" stroke="#efe6d6" stroke-width="12" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;
}
