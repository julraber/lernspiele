// Vektorgrafik: Zimmer (auch als Suchbild), Algo, Figuren-Platzhalter, Postbilder-Platzhalter, Linien-Icons.
// Licht: Eine Hauptlichtquelle links (morgens das Fenster, abends die Schreibtischlampe), Schatten fallen nach rechts
// und sind bläulich-violett. Jeder größere Gegenstand hat Grundton, Schattenton, Glanzlicht und Lichtkante.

// ---------- Linien-Icons im Stil von Lucide (24er Raster, Strich 1,75)

const ICONS = {
  follower: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  kompass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
  weiter: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  neu: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  herz: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  kommentar: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  person: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  bild: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  hoch: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  runter: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  senden: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  kuchen: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
  skateboard: '<path d="M2.5 10h19a.5.5 0 0 1 .5.5 2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 10.5a.5.5 0 0 1 .5-.5Z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  pfote: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  auge: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  mond: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  glocke: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  personen: '<path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/>',
  suche: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  start: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  zeitreise: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  labor: '<path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>',
  regler: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  liste: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  stift: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
};

export function icon(name, size = 18) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// ---------- Farben der Spielwelt

const SCH = 'rgba(64, 52, 124, 0.24)';      // weicher Schatten, bläulich-violett
const SCH_KONTAKT = 'rgba(46, 36, 92, 0.5)'; // schmaler Kontaktschatten

let uid = 0;
const neueId = (p) => `${p}${++uid}`;

// ---------- Algo

/* Algo, der Algorithmus-Roboter: Kugel aus lackiertem Metall, Glasauge, Trichter für Posts.
   auge 0 bis 1: Je mehr Aufmerksamkeit ein Post verspricht, desto heller das Auge. */
export function algoInnen(auge = 0.35, id = neueId('algo')) {
  const a = Math.max(0, Math.min(1, auge));
  const iris = 9 + a * 9;
  const karten = a > 0.75 ? 3 : a > 0.45 ? 2 : a > 0.15 ? 1 : 0;
  const kartenFarben = ['#f07a5f', '#f4c04e', '#7cb8e8'];
  return `
  <defs>
    <radialGradient id="${id}k" cx="0.36" cy="0.3" r="0.78">
      <stop offset="0" stop-color="#b6e2d6"/><stop offset="0.38" stop-color="#6fb5a5"/><stop offset="0.82" stop-color="#3f8173"/><stop offset="1" stop-color="#2f6459"/>
    </radialGradient>
    <linearGradient id="${id}t" x1="0" x2="1">
      <stop offset="0" stop-color="#e7eaed"/><stop offset="0.45" stop-color="#b9c0c6"/><stop offset="1" stop-color="#7d868e"/>
    </linearGradient>
    <radialGradient id="${id}g" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd36b" stop-opacity="${(0.25 + a * 0.5).toFixed(2)}"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}i" cx="0.42" cy="0.4" r="0.6">
      <stop offset="0" stop-color="#fff4c8"/><stop offset="0.35" stop-color="${a > 0.5 ? '#ffcf4a' : '#e0a63a'}"/><stop offset="1" stop-color="${a > 0.5 ? '#d9812a' : '#8a5a22'}"/>
    </radialGradient>
  </defs>
  <ellipse cx="104" cy="208" rx="62" ry="9" fill="${SCH}"/>
  <ellipse cx="100" cy="206" rx="40" ry="4" fill="${SCH_KONTAKT}"/>
  <!-- Füße -->
  <rect x="68" y="186" width="24" height="18" rx="8" fill="#2c4f48"/><rect x="108" y="186" width="24" height="18" rx="8" fill="#24443e"/>
  <rect x="71" y="188" width="16" height="4" rx="2" fill="#4f7d73"/>
  <!-- Arme -->
  <path d="M34 128c-12 4-18 16-14 26 3 6 10 5 12-1l6-14z" fill="#3f8173"/>
  <path d="M166 128c12 4 18 16 14 26-3 6-10 5-12-1l-6-14z" fill="#2f6459"/>
  <path d="M25 140c1-5 4-8 8-10" stroke="#9fd3c6" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- Körper -->
  <circle cx="100" cy="126" r="70" fill="url(#${id}k)"/>
  <path d="M157 86a70 70 0 0 1 0 80" stroke="#b9a8ec" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
  <path d="M33 140c10 26 36 44 67 44s57-18 67-44" stroke="#2c5d53" stroke-width="2" fill="none" opacity="0.55"/>
  <path d="M33 138c10 26 36 44 67 44s57-18 67-44" stroke="#a8dccf" stroke-width="1.2" fill="none" opacity="0.5"/>
  <g fill="#2c5d53" opacity="0.6"><circle cx="86" cy="166" r="2.2"/><circle cx="94" cy="168" r="2.2"/><circle cx="102" cy="168.5" r="2.2"/><circle cx="110" cy="168" r="2.2"/><circle cx="118" cy="166" r="2.2"/></g>
  <ellipse cx="72" cy="84" rx="20" ry="11" fill="#ffffff" opacity="0.42" transform="rotate(-28 72 84)"/>
  <ellipse cx="62" cy="97" rx="5" ry="3" fill="#ffffff" opacity="0.5"/>
  <!-- Auge -->
  <circle cx="100" cy="118" r="${(34 + a * 18).toFixed(1)}" fill="url(#${id}g)"/>
  <circle cx="100" cy="118" r="31" fill="#23343a"/>
  <circle cx="100" cy="118" r="31" fill="none" stroke="#6b7b82" stroke-width="2.5"/>
  <circle cx="100" cy="118" r="25" fill="#121c22"/>
  <circle cx="100" cy="118" r="${iris.toFixed(1)}" fill="url(#${id}i)"/>
  <circle cx="100" cy="118" r="${(iris * 0.38).toFixed(1)}" fill="#3a2410" opacity="${(0.75 - a * 0.4).toFixed(2)}"/>
  <path d="M80 106a24 24 0 0 1 22-12" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.55"/>
  <circle cx="111" cy="105" r="2.5" fill="#ffffff" opacity="0.8"/>
  <!-- Hals und Trichter -->
  <rect x="91" y="50" width="18" height="12" rx="3" fill="#5d666e"/>
  <path d="M60 18h80l-24 36H84z" fill="url(#${id}t)"/>
  <ellipse cx="100" cy="18" rx="40" ry="8" fill="#5a636b"/>
  <ellipse cx="100" cy="17" rx="36" ry="6" fill="#2f363c"/>
  <path d="M62 18c6 4 20 7 38 7" stroke="#ffffff" stroke-width="1.5" fill="none" opacity="0.7"/>
  <path d="M64 21l22 31" stroke="#ffffff" stroke-width="2" opacity="0.45"/>
  ${Array.from({ length: karten }, (_, i) => `<rect x="${84 + i * 11}" y="${2 - i * 3}" width="14" height="18" rx="2" fill="${kartenFarben[i]}" transform="rotate(${-14 + i * 14} ${91 + i * 11} 11)"/><rect x="${86 + i * 11}" y="${5 - i * 3}" width="10" height="6" rx="1" fill="#ffffff" opacity="0.7" transform="rotate(${-14 + i * 14} ${91 + i * 11} 11)"/>`).join('')}`;
}

export function algo(auge = 0.35, titel = 'Algo, der Algorithmus-Roboter') {
  return `<svg class="algo" viewBox="0 0 200 220" role="img" aria-label="${titel}">${algoInnen(auge)}</svg>`;
}

// ---------- Figuren-Platzhalter (bis die Bilder aus ChatGPT da sind)

export const AUSSEHEN = {
  figur0: { haut: '#8d5a3b', haar: '#24170f', form: 'locken', oberteil: '#e7b53a', kapuze: true, grund: '#f3e6c6' },
  figur1: { haut: '#efc6a2', haar: '#4f3523', form: 'kurz', oberteil: '#4d8a5a', brille: true, grund: '#dcebdc' },
  figur2: { haut: '#d29d76', form: 'kopftuch', tuch: '#c98f5b', oberteil: '#7a68a8', grund: '#e6e0f0' },
  figur3: { haut: '#f3d3b8', haar: '#c2552c', form: 'kurz', oberteil: '#3f6db3', sommersprossen: true, grund: '#dbe5f3' },
  mila: { haut: '#f0c4a0', haar: '#6b4428', form: 'schulterlang', spange: '#ec8a2c', oberteil: '#33aa9f', grund: '#d9efec' },
  jaro: { haut: '#c4875d', haar: '#1c1917', form: 'kurz', oberteil: '#3a3f47', grund: '#e4e6ea' },
  ben: { haut: '#f6d5b8', haar: '#e1c26a', form: 'wuschel', kappe: '#cf3f34', oberteil: '#78a1d6', grund: '#e2ebf7', klein: true },
  vico: { haut: '#e8b88f', haar: '#2a221e', form: 'gegelt', oberteil: '#7b4fb0', anzug: true, grund: '#ece4f3' },
  lenny: { haut: '#efc8a6', haar: '#9b7a4c', form: 'kurz', oberteil: '#8a9097', kapuze: true, grund: '#e8e9eb' },
  // Testpersonen im Algorithmus-Labor
  ida: { haut: '#f2cfae', haar: '#a0612f', form: 'zoepfe', oberteil: '#e07a8b', grund: '#f6e2e5' },
  malik: { haut: '#9a6544', haar: '#1b1512', form: 'kurz', oberteil: '#2f6fb8', trikot: true, hoergeraet: true, grund: '#dfe8f4' },
  brandt: { haut: '#f0cdb2', haar: '#d9d6d2', form: 'kurz', oberteil: '#7a8f6a', brille: '#d2493d', grund: '#ebeee4' },
};

function augenUndMund(stimmung, haut) {
  const dunkel = '#2a1d17';
  const lid = `<path d="M38 50h8M54 50h8" stroke="${dunkel}" stroke-width="2.4" stroke-linecap="round"/>`;
  const offen = `<circle cx="42" cy="50" r="2.8" fill="${dunkel}"/><circle cx="58" cy="50" r="2.8" fill="${dunkel}"/><circle cx="43" cy="49" r="0.9" fill="#fff"/><circle cx="59" cy="49" r="0.9" fill="#fff"/>`;
  const zu = `<path d="M38 51q4 3 8 0M54 51q4 3 8 0" stroke="${dunkel}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const m = {
    freundlich: [offen, '<path d="M43 62q7 6 14 0" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    lachend: [zu, '<path d="M41 60q9 12 18 0z" fill="#7a3328"/><path d="M44 61h12" stroke="#fff" stroke-width="2"/>'],
    verletzt: [`<path d="M38 52q4-2 8 0M54 52q4-2 8 0" stroke="${dunkel}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M37 45l8 2M63 45l-8 2" stroke="${dunkel}" stroke-width="1.6" stroke-linecap="round"/>`, '<path d="M44 65q6-4 12 0" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    wuetend: [`${offen}<path d="M37 44l9 3M63 44l-9 3" stroke="${dunkel}" stroke-width="2.2" stroke-linecap="round"/>`, '<path d="M44 64h12" stroke="#7a3328" stroke-width="2.4" stroke-linecap="round"/>'],
    begeistert: [offen, '<path d="M41 59q9 11 18 0z" fill="#7a3328"/>'],
    gelangweilt: [lid, '<path d="M45 63h10" stroke="#7a3328" stroke-width="2.2" stroke-linecap="round"/>'],
    fragend: [`${offen}<path d="M54 43q4-3 8 0" stroke="${dunkel}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`, '<circle cx="50" cy="63" r="2.6" fill="#7a3328"/>'],
    erleichtert: [zu, '<path d="M43 61q7 6 14 0" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    laechelnd: [offen, '<path d="M39 59q11 10 22 0z" fill="#fff" stroke="#7a3328" stroke-width="1.6"/>'],
    beleidigt: [`${lid}<path d="M37 44l9 2M63 44l-9 2" stroke="${dunkel}" stroke-width="2" stroke-linecap="round"/>`, '<path d="M45 64q5-3 10 1" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    selbstbewusst: [offen, '<path d="M44 62q8 4 13-2" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    genervt: [`${lid}<path d="M37 45l9 2M63 45l-9 2" stroke="${dunkel}" stroke-width="2.2" stroke-linecap="round"/>`, '<path d="M44 64q3-2 6 0t6 0" stroke="#7a3328" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    niedergeschlagen: [`<path d="M38 52q4-2 8 0M54 52q4-2 8 0" stroke="${dunkel}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`, '<path d="M45 66q5-3 10 0" stroke="#7a3328" stroke-width="2" fill="none" stroke-linecap="round"/>'],
    schlafend: [zu, '<ellipse cx="50" cy="63" rx="3" ry="2.4" fill="#7a3328"/>'],
  };
  const [augen, mund] = m[stimmung] || m.freundlich;
  return `${augen}${mund}<ellipse cx="36" cy="58" rx="4" ry="2.5" fill="#e88a7a" opacity="0.35"/><ellipse cx="64" cy="58" rx="4" ry="2.5" fill="#e88a7a" opacity="0.35"/>`;
}

function haare(l) {
  const h = l.haar;
  switch (l.form) {
    case 'locken':
      return { hinten: `<path d="M22 54c-6-22 6-40 28-40s34 18 28 40c4 8 0 18-6 20l-4-26H32l-4 26c-6-2-10-12-6-20z" fill="${h}"/>`,
        vorne: `<g fill="${h}"><circle cx="34" cy="30" r="9"/><circle cx="46" cy="25" r="10"/><circle cx="58" cy="26" r="9"/><circle cx="68" cy="33" r="8"/><circle cx="29" cy="40" r="7"/><circle cx="72" cy="42" r="6"/></g><circle cx="44" cy="22" r="3" fill="#ffffff" opacity="0.12"/>` };
    case 'kurz':
      return { hinten: '', vorne: `<path d="M28 44c-2-16 8-26 22-26s25 9 22 26c-4-8-10-12-16-12-8 0-16 2-22 6-2 1-4 3-6 6z" fill="${h}"/><path d="M38 24q8-4 16-2" stroke="#ffffff" stroke-width="2" opacity="0.15" fill="none" stroke-linecap="round"/>` };
    case 'zoepfe':
      return { hinten: `<g fill="${h}"><path d="M24 50c-4 10-4 22 0 30 3 4 8 4 9-1 1-8-2-18-1-29z"/><path d="M76 50c4 10 4 22 0 30-3 4-8 4-9-1-1-8 2-18 1-29z"/></g><g fill="#5bb3a4"><circle cx="27" cy="80" r="3"/><circle cx="73" cy="80" r="3"/></g>`,
        vorne: `<path d="M27 46c1-16 10-26 23-26s22 10 23 26c-6-6-14-10-23-10s-17 4-23 10z" fill="${h}"/><path d="M50 20v14" stroke="#000" stroke-width="1.2" opacity="0.18"/><path d="M38 26q6-4 12-4" stroke="#ffffff" stroke-width="2" opacity="0.16" fill="none" stroke-linecap="round"/>` };
    case 'wuschel':
      return { hinten: '', vorne: `<g fill="${h}"><circle cx="32" cy="38" r="8"/><circle cx="40" cy="30" r="9"/><circle cx="52" cy="27" r="10"/><circle cx="63" cy="32" r="9"/><circle cx="69" cy="41" r="6"/></g>` };
    case 'schulterlang':
      return { hinten: `<path d="M24 46c0-20 11-30 26-30s26 10 26 30v28c-6 4-12 4-16 2V48H40v28c-4 2-10 2-16-2z" fill="${h}"/>`,
        vorne: `<path d="M27 46c2-15 11-24 23-24s21 9 23 24c-10-2-18-8-23-14-5 6-13 12-23 14z" fill="${h}"/><path d="M40 26q10-5 20 0" stroke="#ffffff" stroke-width="2" opacity="0.14" fill="none" stroke-linecap="round"/>${l.spange ? `<rect x="58" y="30" width="12" height="5" rx="2.5" fill="${l.spange}" transform="rotate(20 64 32)"/>` : ''}` };
    case 'gegelt':
      return { hinten: '', vorne: `<path d="M28 42c0-16 10-24 23-24 12 0 22 7 21 22-6-10-16-12-26-10-8 2-14 6-18 12z" fill="${h}"/><path d="M36 28q12-8 28-2M38 32q12-6 26-1" stroke="#ffffff" stroke-width="1.6" opacity="0.35" fill="none" stroke-linecap="round"/>` };
    default:
      return { hinten: '', vorne: '' };
  }
}

/* Brustbild als Platzhalter. stimmung siehe augenUndMund. */
export function bueste(name, stimmung = 'freundlich', titel = '') {
  const l = AUSSEHEN[name] || AUSSEHEN.figur0;
  const id = neueId('b');
  const hr = haare(l);
  const skala = l.klein ? 'translate(5 8) scale(0.9)' : '';
  const kopftuch = l.form === 'kopftuch'
    ? `<path d="M24 52c-2-24 10-38 26-38s28 14 26 38c2 14-4 26-10 32H34c-6-6-12-18-10-32z" fill="${l.tuch}"/><path d="M30 50c1-16 9-26 20-26s19 10 20 26" fill="none" stroke="#a8743f" stroke-width="2" opacity="0.5"/>`
    : '';
  const kapuze = l.kapuze ? `<path d="M26 82c0-10 10-16 24-16s24 6 24 16" fill="none" stroke="${l.oberteil}" stroke-width="10" stroke-linecap="round"/><path d="M27 80c2-8 11-12 23-12" stroke="#ffffff" stroke-width="2" opacity="0.25" fill="none"/>` : '';
  const anzug = l.anzug ? `<path d="M50 74l-8 26h16z" fill="#f4f1f7"/><path d="M46 76l4 6 4-6" fill="#c33a5a"/><path d="M30 80q10-6 18 2" stroke="#ffffff" stroke-width="2.5" opacity="0.45" fill="none"/>` : '';
  const brille = l.brille ? `<g fill="none" stroke="${typeof l.brille === 'string' ? l.brille : '#2b2b2b'}" stroke-width="2"><circle cx="42" cy="50" r="7"/><circle cx="58" cy="50" r="7"/><path d="M49 50h2"/></g><path d="M37 46l3-2" stroke="#fff" stroke-width="1.5" opacity="0.7"/>` : '';
  const sommer = l.sommersprossen ? '<g fill="#b8683f" opacity="0.6"><circle cx="38" cy="57" r="0.9"/><circle cx="41" cy="59" r="0.9"/><circle cx="36" cy="60" r="0.9"/><circle cx="62" cy="57" r="0.9"/><circle cx="59" cy="59" r="0.9"/><circle cx="64" cy="60" r="0.9"/></g>' : '';
  const trikot = l.trikot ? `<path d="M36 78l14 8 14-8" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/><path d="M22 92l6-10M78 92l-6-10" stroke="#ffffff" stroke-width="3" opacity="0.8"/>` : '';
  const hoer = l.hoergeraet ? `<path d="M72 44c5 0 7 4 6 9-1 4-3 6-6 6" fill="#e9d9c4" stroke="#b9a58c" stroke-width="1.2"/><circle cx="73" cy="52" r="1.6" fill="#5b8fd0"/>` : '';
  const kappe = l.kappe ? `<path d="M30 36c2-12 10-18 20-18s18 6 20 18z" fill="${l.kappe}"/><path d="M62 34c8 0 14 2 16 5H58z" fill="${l.kappe}"/><path d="M34 30q8-8 18-8" stroke="#fff" stroke-width="2" opacity="0.3" fill="none"/>` : '';
  return `<svg class="bueste" viewBox="0 0 100 100" role="img" aria-label="${titel}">
    <defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="${l.grund}"/>
      <g transform="${skala}">
        ${hr.hinten}${kopftuch}
        <path d="M14 104c2-20 16-30 36-30s34 10 36 30z" fill="${l.oberteil}"/>
        <path d="M70 80c8 4 14 12 16 24H76z" fill="#000" opacity="0.12"/>
        <path d="M20 96c4-10 12-16 22-19" stroke="#fff" stroke-width="2.5" opacity="0.22" fill="none" stroke-linecap="round"/>
        ${anzug}${kapuze}${trikot}
        <rect x="43" y="64" width="14" height="14" rx="5" fill="${l.haut}"/>
        <rect x="43" y="66" width="14" height="6" fill="#000" opacity="0.12"/>
        <ellipse cx="50" cy="50" rx="21" ry="23" fill="${l.haut}"/>
        <path d="M64 36a21 23 0 0 1 0 28" stroke="#000" stroke-width="5" opacity="0.07" fill="none"/>
        ${l.form === 'kopftuch' ? `<path d="M27 46c1-14 10-22 23-22s22 8 23 22c-2-4-5-7-8-8H35c-3 1-6 4-8 8z" fill="${l.tuch}"/>` : ''}
        ${augenUndMund(stimmung, l.haut)}${sommer}${brille}
        ${hr.vorne}${kappe}${hoer}
      </g>
    </g>
  </svg>`;
}

// ---------- Postbilder-Platzhalter (300 × 300)

export function postbild(art, { sticker = false } = {}) {
  const id = neueId('p');
  const rahmen = (inhalt, titel) => `<svg class="postbild-svg" viewBox="0 0 300 300" role="img" aria-label="${titel}" preserveAspectRatio="xMidYMid slice">${inhalt}</svg>`;
  if (art === 'kuchen') return rahmen(`
    <defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead6"/><stop offset="1" stop-color="#ead8bb"/></linearGradient></defs>
    <rect width="300" height="300" fill="url(#${id}w)"/>
    <rect y="196" width="300" height="104" fill="#c9a27a"/><path d="M0 214h300M0 246h300M0 280h300" stroke="#b48b62" stroke-width="2" opacity="0.6"/>
    <ellipse cx="164" cy="236" rx="110" ry="22" fill="${SCH}"/>
    <ellipse cx="150" cy="226" rx="104" ry="20" fill="#f4f2ee"/><ellipse cx="150" cy="222" rx="90" ry="15" fill="#e6e2db"/>
    <path d="M78 212c0-10 4-56 8-60h130c4 4 8 50 8 60-24 10-122 10-146 0z" fill="#e8b45c" transform="rotate(-3 150 190)"/>
    <path d="M196 152h20c4 4 8 50 8 60-6 3-16 5-28 6z" fill="#c98d3c" transform="rotate(-3 150 190)"/>
    <path d="M84 156c20-12 112-12 134 0 2 8-6 16-8 26-4-6-6-10-10-4-4 10-10 6-12 0-4 8-10 10-14 2-6 10-14 8-16 0-4 6-12 8-14 0-6 10-14 6-16-2-4 8-12 10-14 0-6 6-10 4-14-8z" fill="#fbf3dc" transform="rotate(-3 150 190)"/>
    <path d="M100 158q30-8 64-6" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8" transform="rotate(-3 150 190)"/>
    <g transform="translate(176 136) rotate(-12)"><circle r="16" fill="#f2d33c"/><circle r="12" fill="#fbe98a"/><path d="M0-12V12M-12 0H12M-8-8 8 8M8-8-8 8" stroke="#f2d33c" stroke-width="1.6"/></g>
    <path d="M30 40q30-14 60 0" stroke="#fff" stroke-width="10" opacity="0.35" fill="none" stroke-linecap="round"/>`, 'Selbst gebackener Zitronenkuchen');
  if (art === 'skateboard') return rahmen(`
    <defs><linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b98a"/><stop offset="0.6" stop-color="#f6d7b0"/><stop offset="1" stop-color="#fbe8cf"/></linearGradient></defs>
    <rect width="300" height="300" fill="url(#${id}h)"/>
    <circle cx="232" cy="96" r="30" fill="#fff1d6"/>
    <path d="M0 210c60 0 110-10 150-60h150v150H0z" fill="#9aa6b2"/><path d="M0 210c60 0 110-10 150-60" stroke="#d7dde3" stroke-width="5" fill="none"/>
    <rect y="230" width="300" height="70" fill="#7f8b97"/>
    <g transform="translate(118 178) rotate(-18)">
      <ellipse cx="6" cy="22" rx="80" ry="7" fill="${SCH}"/>
      <rect x="-72" y="-8" width="150" height="16" rx="8" fill="#2c6e8f"/><rect x="-66" y="-7" width="138" height="5" rx="2.5" fill="#5ea3c4"/>
      <rect x="-46" y="8" width="12" height="6" fill="#55606a"/><rect x="38" y="8" width="12" height="6" fill="#55606a"/>
      <circle cx="-48" cy="18" r="7" fill="#f2e6c9"/><circle cx="-32" cy="18" r="7" fill="#e0d2b0"/><circle cx="36" cy="18" r="7" fill="#f2e6c9"/><circle cx="52" cy="18" r="7" fill="#e0d2b0"/>
    </g>`, 'Skateboard auf einer Rampe im Abendlicht');
  if (art === 'katze') return rahmen(`
    <rect width="300" height="300" fill="#e9e1d6"/><rect y="220" width="300" height="80" fill="#b8a48c"/>
    <ellipse cx="166" cy="262" rx="110" ry="14" fill="${SCH}"/>
    <path d="M70 150h160v110H70z" fill="#c89a62"/><path d="M180 150h50v110h-50z" fill="#a97b45"/>
    <path d="M70 150l-26 30 30 6zM230 150l26 26-30 8z" fill="#d9ad74"/>
    <path d="M100 150c0-34 20-56 50-56s50 22 50 56z" fill="#7b7470"/>
    <path d="M104 104l8-32 22 22zM196 104l-8-32-22 22z" fill="#7b7470"/><path d="M110 96l4-16 10 10zM190 96l-4-16-10 10z" fill="#e7a8a0"/>
    <ellipse cx="130" cy="124" rx="7" ry="9" fill="#d9e36a"/><ellipse cx="170" cy="124" rx="7" ry="9" fill="#d9e36a"/>
    <ellipse cx="130" cy="125" rx="2.5" ry="7" fill="#222"/><ellipse cx="170" cy="125" rx="2.5" ry="7" fill="#222"/>
    <path d="M146 138h8l-4 5z" fill="#e7a8a0"/><path d="M150 143v5M150 148q-6 4-10 0M150 148q6 4 10 0" stroke="#3d3a38" stroke-width="1.5" fill="none"/>
    <path d="M118 140l-26-4M118 146l-26 4M182 140l26-4M182 146l26 4" stroke="#f2eee9" stroke-width="1.3"/>
    <path d="M112 112q10-14 28-14" stroke="#ffffff" stroke-width="3" opacity="0.2" fill="none"/>
    <path d="M70 150h160" stroke="#e7c38f" stroke-width="3"/>`, 'Katze, die in einem Karton sitzt');
  if (art === 'mila') return rahmen(`
    <rect width="300" height="300" fill="#56636f"/>
    <rect x="20" y="30" width="200" height="170" rx="22" fill="#a9c3d6"/><rect x="20" y="30" width="200" height="170" rx="22" fill="none" stroke="#39434c" stroke-width="10"/>
    <path d="M30 150c40-20 70-10 100-30s60-10 90-20v80H30z" fill="#7d9a8a" opacity="0.7"/>
    <path d="M40 50l60 0-80 90" fill="#fff" opacity="0.18"/>
    <rect y="210" width="300" height="90" fill="#3d4852"/>
    <rect x="150" y="150" width="150" height="150" fill="#2f7f9a"/><rect x="150" y="150" width="150" height="10" fill="#3f93ae"/>
    <g transform="translate(118 96) rotate(-14)">
      <path d="M40 92c-30 0-54 16-58 70h170c-4-54-28-70-58-70z" fill="#33aa9f"/>
      <path d="M14 46c0-26 18-40 42-40s42 14 42 40v40H14z" fill="#6b4428"/>
      <ellipse cx="56" cy="56" rx="32" ry="36" fill="#f0c4a0"/>
      <path d="M22 50c4-24 18-36 34-36s30 12 34 36c-14-2-26-12-34-22-8 10-20 20-34 22z" fill="#6b4428"/>
      <rect x="80" y="30" width="16" height="7" rx="3.5" fill="#ec8a2c" transform="rotate(20 88 33)"/>
      <path d="M38 58q6 4 12 0M62 58q6 4 12 0" stroke="#2a1d17" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="56" cy="76" rx="6" ry="5" fill="#7a3328"/>
      <ellipse cx="34" cy="68" rx="6" ry="3.5" fill="#e88a7a" opacity="0.4"/><ellipse cx="78" cy="68" rx="6" ry="3.5" fill="#e88a7a" opacity="0.4"/>
    </g>
    ${sticker ? stickerGesicht(176, 168) : ''}`, sticker ? 'Mila schläft im Bus, ihr Gesicht ist mit einem Sticker verdeckt' : 'Mila schläft im Bus, an das Fenster gelehnt');
  return rahmen('<rect width="300" height="300" fill="#ddd"/>', '');
}

// Sticker über Milas Gesicht: eine Zitrone mit Lichtkante, wie ein aufgeklebter Aufkleber
export function stickerGesicht(x, y) {
  return `<g transform="translate(${x} ${y}) rotate(-8)">
    <circle r="52" fill="#000" opacity="0.18" transform="translate(4 6)"/>
    <circle r="52" fill="#ffffff"/>
    <circle r="45" fill="#f6d43f"/>
    <circle r="38" fill="#fbe98a"/>
    <path d="M0-38V38M-38 0H38M-27-27 27 27M27-27-27 27" stroke="#f6d43f" stroke-width="3"/>
    <circle r="7" fill="#f6d43f"/>
    <path d="M-34-20a40 40 0 0 1 22-20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
  </g>`;
}

// Fund-Sticker im Suchbild
function fundSticker(x, y) {
  return `<g class="fund-sticker" transform="translate(${x} ${y}) rotate(-10)" aria-hidden="true">
    <circle r="21" fill="#000" opacity="0.2" transform="translate(2 3)"/>
    <circle r="21" fill="#ffffff"/>
    <circle r="17" fill="#d4543f"/>
    <path d="M-8 0l5 5 10-11" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-15-6a17 17 0 0 1 9-10" stroke="#ffffff" stroke-width="2.5" opacity="0.6" fill="none" stroke-linecap="round"/>
  </g>`;
}

// ---------- Das Zimmer

/* Schreibtisch und Kommode stehen im Raum, nicht an der Fußleiste: Ihre Teile werden um so viel nach unten verschoben. */
const TISCH_DY = 44;
const KOMMODE_DY = 36;

/* Gegenstände im Suchbild: Trefferfläche und Mitte für den Sticker, in Bildkoordinaten.
   dy sagt, um wie viel die Gruppe des Gegenstands verschoben ist. Die Kennungen stehen auch in inhalte.js. */
export const SUCH_FLAECHEN = {
  paket: { x: 708, y: 590, w: 156, h: 122, sx: 760, sy: 640 },
  ausweis: { x: 404, y: 420 + TISCH_DY, w: 122, h: 60, sx: 470, sy: 446 + TISCH_DY, dy: TISCH_DY },
  stundenplan: { x: 480, y: 104, w: 130, h: 136, sx: 546, sy: 170 },
  wlan: { x: 610, y: 108, w: 104, h: 74, sx: 660, sy: 144 },
  nummer: { x: 324, y: 384 + TISCH_DY, w: 84, h: 72, sx: 364, sy: 418 + TISCH_DY, dy: TISCH_DY },
  kalender: { x: 742, y: 92, w: 128, h: 216, sx: 806, sy: 196 },
  lampe: { x: 160, y: 326 + TISCH_DY, w: 124, h: 128, dy: TISCH_DY },
  pflanze: { x: 98, y: 296, w: 74, h: 92 },
  poster: { x: 894, y: 64, w: 192, h: 240 },
  wecker: { x: 580, y: 384 + TISCH_DY, w: 64, h: 66, dy: TISCH_DY },
  teddy: { x: 886, y: 370 + KOMMODE_DY, w: 76, h: 84, dy: KOMMODE_DY },
  ball: { x: 330, y: 654, w: 68, h: 68 },
};

const zahl = (n) => n.toFixed(1);
const grad = (g) => (g * Math.PI) / 180;

/* Fußball: schwarzes Fünfeck in der Mitte, fünf angeschnittene Fünfecke am Rand, dazwischen die Nähte der Sechsecke */
function fussball(cx, cy, r, id) {
  const punkt = (winkel, abstand, mx = 0, my = 0) => [mx + Math.cos(grad(winkel)) * abstand, my + Math.sin(grad(winkel)) * abstand];
  const fuenfeck = (mx, my, rr, dreh) => Array.from({ length: 5 }, (_, i) => punkt(dreh + i * 72, rr, mx, my));
  const pfad = (pts) => 'M' + pts.map(([x, y]) => `${zahl(cx + x)} ${zahl(cy + y)}`).join('L') + 'z';
  const linie = ([x1, y1], [x2, y2]) => `M${zahl(cx + x1)} ${zahl(cy + y1)}L${zahl(cx + x2)} ${zahl(cy + y2)}`;
  const dreh = 12;
  const ri = r * 0.34;
  const mitte = fuenfeck(0, 0, ri, dreh - 90);
  const rand = [];
  const naehte = [];
  for (let k = 0; k < 5; k++) {
    const w = dreh - 90 + k * 72;
    const [mx, my] = punkt(w, r * 0.98);
    rand.push(fuenfeck(mx, my, ri, w + 180)); // Ecke 0 zeigt zur Mitte
  }
  for (let k = 0; k < 5; k++) {
    naehte.push(linie(mitte[k], rand[k][0]));
    naehte.push(linie(rand[k][4], rand[(k + 1) % 5][1]));
  }
  return `<defs>
      <clipPath id="${id}bc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
      <radialGradient id="${id}bs" cx="0.38" cy="0.34" r="0.72"><stop offset="0.55" stop-color="#2e245c" stop-opacity="0"/><stop offset="1" stop-color="#2e245c" stop-opacity="0.34"/></radialGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7f5f1"/>
    <g clip-path="url(#${id}bc)">
      <path d="${naehte.join('')}" stroke="#a49d93" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="${pfad(mitte)}${rand.map(pfad).join('')}" fill="#2b2b2e" stroke="#2b2b2e" stroke-width="1.2" stroke-linejoin="round"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}bs)"/>
    <ellipse cx="${zahl(cx - r * 0.42)}" cy="${zahl(cy - r * 0.5)}" rx="${zahl(r * 0.22)}" ry="${zahl(r * 0.12)}" fill="#ffffff" opacity="0.75" transform="rotate(-35 ${zahl(cx - r * 0.42)} ${zahl(cy - r * 0.5)})"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 0.6}" fill="none" stroke="#8f887e" stroke-width="1.2" opacity="0.7"/>`;
}

/* Baum vor dem Fenster: Stamm mit Ästen und eine zusammenhängende Krone mit gelapptem Rand. Darin liegen ein Schattenbereich
   unten auf der lichtabgewandten Seite, helle Laubflecken auf der Lichtseite (morgens links oben, abends vom Mond rechts oben)
   und kleine Lücken oben, durch die der Himmel scheint. Die Zufallszahlen sind fest, damit der Baum immer gleich aussieht. */
function baum(abend, id) {
  const [dunkel, mittel, hell, hellste, stamm, luecke] = abend
    ? ['#151b2e', '#1d253d', '#28324f', '#313d5e', '#121726', '#2d3260']
    : ['#3f6139', '#557a4a', '#729b5f', '#8fb877', '#5a4636', '#c4dcec'];
  let saat = 7;
  const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
  const mx = 322;
  const my = 258;
  const lx = abend ? 1 : -1;
  const k = (x, y, r) => `<circle cx="${zahl(x)}" cy="${zahl(y)}" r="${zahl(r)}"/>`;
  // Umriss der Krone: viele Kreise am Rand einer unregelmäßigen Ellipse und ein Kern
  const umriss = [`<ellipse cx="${mx}" cy="${my + 2}" rx="40" ry="36"/>`];
  for (let i = 0; i < 30; i++) {
    const w = (i / 30) * Math.PI * 2;
    const f = 1 + 0.08 * Math.sin(3 * w) + 0.05 * Math.sin(5 * w + 1);
    umriss.push(k(mx + Math.cos(w) * 46 * f, my + Math.sin(w) * 40 * f, 8 + zufall() * 5));
  }
  const krone = umriss.join('');
  // Laubfleck: kleine Kreise um einen Punkt, ergeben einen gewellten Fleck
  const fleck = (x, y, gross, n = 7) => Array.from({ length: n }, () => {
    const w = zufall() * Math.PI * 2;
    const d = zufall() * gross;
    return k(mx + x + Math.cos(w) * d, my + y + Math.sin(w) * d * 0.8, gross * (0.45 + zufall() * 0.3));
  }).join('');
  const lichtFlecken = [[-22, -24, 12], [-2, -32, 10], [-36, -2, 10], [8, -12, 9], [-14, 2, 8]].map(([x, y, g]) => fleck(x * -lx, y, g)).join('');
  const glanz = [[-26, -28, 6], [-6, -36, 5], [-38, -6, 5]].map(([x, y, g]) => fleck(x * -lx, y, g, 5)).join('');
  const schatten = [[18, 18, 14], [-6, 26, 12], [34, 4, 10], [-28, 22, 9]].map(([x, y, g]) => fleck(x * -lx, y, g)).join('');
  return `<defs><clipPath id="${id}krone">${krone}</clipPath></defs>
  <g>
    <path d="M314 366c3-20 4-38 2-54l-4-14h14l-2 14c-1 16 2 34 8 54z" fill="${stamm}"/>
    <path d="M316 310c-8-6-16-14-20-26M324 302c6-6 14-12 22-16M320 298c0-10 2-18 6-26" stroke="${stamm}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <g fill="${dunkel}">${krone}</g>
    <g clip-path="url(#${id}krone)">
      <g fill="${mittel}" transform="translate(${-3 * -lx} -4)">${krone}</g>
      <g fill="${dunkel}" opacity="0.55">${schatten}</g>
      <g fill="${hell}">${lichtFlecken}</g>
      <g fill="${hellste}" opacity="0.8">${glanz}</g>
      <g fill="${luecke}">${k(mx + 20 * -lx, my - 24, 2.6)}${k(mx + 24 * -lx, my - 21, 1.8)}${k(mx - 10 * -lx, my - 30, 1.8)}</g>
    </g>
  </g>`;
}

/* Haufenwolke: flache Unterseite, Wölbungen oben, unten etwas dunkler. Gezeichnet ab x = 0, Breite etwa 96. */
const WOLKEN_FORMEN = [
  [[14, -2, 13], [32, -14, 18], [54, -18, 15], [70, -6, 13], [84, 0, 9], [44, -4, 16]],
  [[12, -1, 11], [28, -10, 14], [48, -20, 19], [68, -10, 14], [84, -2, 10], [40, -2, 14]],
  [[12, 0, 10], [26, -8, 13], [42, -12, 14], [60, -16, 16], [78, -4, 12], [52, -2, 14]],
];
function wolke(id, abend, form = 0) {
  const buckel = WOLKEN_FORMEN[form];
  const umriss = (dy, schrumpf) => buckel.map(([x, y, r]) => `<circle cx="${x}" cy="${y + dy}" r="${r - schrumpf}"/>`).join('') + `<rect x="2" y="${-6 + dy}" width="90" height="${14 - schrumpf}" rx="${7 - schrumpf / 2}"/>`;
  return `<g fill="${abend ? '#3a406b' : '#d3dde8'}">${umriss(0, 0)}</g>
    <g fill="url(#${id}wolke)">${umriss(-3, 2)}</g>`;
}

/* Drei Wolken ziehen langsam von links nach rechts über das Fenster (von/bis: Verschiebung, ruhe: Lage ohne Bewegung). */
const WOLKEN = [
  { y: 128, s: 1, von: 12, bis: 392, ruhe: 196, dauer: 150, start: 66 },
  { y: 176, s: 0.62, von: 48, bis: 392, ruhe: 270, dauer: 120, start: 100 },
  { y: 208, s: 0.8, von: 30, bis: 392, ruhe: 124, dauer: 190, start: 40 },
];

export function zimmer({ zeit = 'morgen', thema = 'backen', suchbild = false, gefunden = [], algoAuge = 0.3, titel = '' } = {}) {
  const id = neueId('z');
  const abend = zeit === 'abend';
  const such = (key, name, inhalt) => {
    if (!suchbild) return inhalt;
    const f = SUCH_FLAECHEN[key];
    const hit = f ? `<rect class="such-flaeche" fill="transparent" x="${f.x}" y="${f.y - (f.dy || 0)}" width="${f.w}" height="${f.h}" rx="10"/>` : '';
    return `<g class="such" data-id="${key}" role="button" tabindex="0" aria-label="${name}">${inhalt}${hit}</g>`;
  };
  const stickerFuer = (key) => {
    const f = SUCH_FLAECHEN[key];
    return f && gefunden.includes(key) ? fundSticker(f.sx, f.sy) : '';
  };

  // Lichterkette: Birnen entlang eines durchhängenden Drahts
  const birnen = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = 440 + t * 720;
    const y = 58 + Math.sin(t * Math.PI * 3) * -4 + Math.sin(t * Math.PI) * 26;
    const farbe = ['#ffd56b', '#ffb3a0', '#ffe9a8'][i % 3];
    birnen.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${abend ? `<circle r="12" fill="url(#${id}bl)"/>` : ''}<rect x="-2" y="-3" width="4" height="4" fill="#4a4f55"/><ellipse cy="6" rx="4" ry="6" fill="${farbe}" opacity="${abend ? 1 : 0.85}"/><ellipse cx="-1.4" cy="4" rx="1.2" ry="2" fill="#fff" opacity="0.8"/></g>`);
  }
  const draht = (() => {
    let d = '';
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const x = 440 + t * 720;
      const y = 58 + Math.sin(t * Math.PI * 3) * -4 + Math.sin(t * Math.PI) * 26;
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y - 3).toFixed(1)}`;
    }
    return d;
  })();

  // Gegenstand zum Thema
  const themaDing = {
    backen: `<g transform="translate(548 438)">
        <ellipse cx="10" cy="10" rx="44" ry="7" fill="${SCH}"/>
        <path d="M-30 4h60l-6 6h-48z" fill="#e9e6e1"/><ellipse cy="4" rx="32" ry="5" fill="#f7f5f1"/>
        <path d="M-24 2v-26c0-4 48-4 48 0v26c-8 4-40 4-48 0z" fill="#e8b45c"/>
        <path d="M10-26h14v28c-4 2-8 3-14 3z" fill="#c98d3c"/>
        <path d="M-24-24c8-6 40-6 48 0-1 6-4 8-6 4-3 6-6 6-8 0-3 6-7 6-9 0-3 6-6 6-9 0-2 6-6 6-8 0-3 6-6 4-8-4z" fill="#fbf3dc"/>
        <path d="M-18-26q12-3 22-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      </g>`,
    skaten: `<g transform="translate(682 520) rotate(-8)">
        <ellipse cx="22" cy="70" rx="30" ry="5" fill="${SCH}"/>
        <rect x="-10" y="-62" width="22" height="132" rx="11" fill="#2c6e8f"/>
        <rect x="-7" y="-58" width="7" height="124" rx="3.5" fill="#5ea3c4"/>
        <rect x="12" y="-40" width="6" height="12" fill="#55606a"/><rect x="12" y="34" width="6" height="12" fill="#55606a"/>
        <circle cx="22" cy="-40" r="6" fill="#f2e6c9"/><circle cx="22" cy="-26" r="6" fill="#d9caa6"/><circle cx="22" cy="34" r="6" fill="#f2e6c9"/><circle cx="22" cy="48" r="6" fill="#d9caa6"/>
      </g>`,
    haustiere: `<g transform="translate(560 434)">
        <ellipse cx="12" cy="12" rx="50" ry="8" fill="${SCH}"/>
        <path d="M-42 10c0-22 18-36 42-36s44 14 44 36z" fill="#7b7470"/>
        <path d="M30-14c10 4 14 14 12 24H26z" fill="#615a56"/>
        <circle cx="-34" cy="-6" r="16" fill="#7b7470"/>
        <path d="M-46-16l2-14 10 8zM-24-18l2-14-12 6z" fill="#7b7470"/>
        <path d="M-40-6q4 3 8 0M-30-6q4 3 8 0" stroke="#2e2a28" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M44 6c8-2 12-10 8-16" stroke="#7b7470" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M-20-22q14-8 32-6" stroke="#fff" stroke-width="2.5" opacity="0.25" fill="none" stroke-linecap="round"/>
      </g>`,
  }[thema] || '';

  return `<svg class="zimmer${abend ? ' abend' : ''}${suchbild ? ' ist-suchbild' : ''}" viewBox="0 0 1200 760" role="${suchbild ? 'group' : 'img'}" aria-label="${titel || (abend ? 'Dein Zimmer am Abend' : 'Dein Zimmer am Morgen')}">
  <defs>
    <linearGradient id="${id}wand" x1="0" x2="1"><stop offset="0" stop-color="#efe5d6"/><stop offset="1" stop-color="#ddcdb8"/></linearGradient>
    <linearGradient id="${id}himmel" x1="0" y1="0" x2="0" y2="1">
      ${abend ? '<stop offset="0" stop-color="#1d2546"/><stop offset="1" stop-color="#3d3c69"/>' : '<stop offset="0" stop-color="#a9cfe9"/><stop offset="0.7" stop-color="#dcebf3"/><stop offset="1" stop-color="#f7e5c6"/>'}
    </linearGradient>
    <linearGradient id="${id}holz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf9a68"/><stop offset="1" stop-color="#bd8654"/></linearGradient>
    <linearGradient id="${id}vorhang" x1="0" x2="1"><stop offset="0" stop-color="#c47c6b"/><stop offset="0.3" stop-color="#d9907e"/><stop offset="0.55" stop-color="#b96f5f"/><stop offset="0.8" stop-color="#d48a78"/><stop offset="1" stop-color="#a9604f"/></linearGradient>
    <linearGradient id="${id}kommode" x1="0" x2="1"><stop offset="0" stop-color="#a9bda2"/><stop offset="1" stop-color="#8ea489"/></linearGradient>
    <radialGradient id="${id}bl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}lampe" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#ffe3a6" stop-opacity="0.75"/><stop offset="0.6" stop-color="#ffd58a" stop-opacity="0.25"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffdca0" stop-opacity="0.55"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}glas"><rect x="112" y="86" width="276" height="280"/></clipPath>
    <linearGradient id="${id}wolke" gradientUnits="userSpaceOnUse" x1="0" y1="-34" x2="0" y2="8">${abend ? '<stop offset="0" stop-color="#6b6f9c"/><stop offset="1" stop-color="#474c7a"/>' : '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef2f6"/>'}</linearGradient>
    <filter id="${id}weich" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
    <pattern id="${id}kork" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#c79a66"/><circle cx="2" cy="3" r="1" fill="#a97c4c"/><circle cx="7" cy="7" r="1.2" fill="#d8ad7a"/><circle cx="8" cy="2" r="0.7" fill="#a97c4c"/></pattern>
  </defs>

  <!-- Wand und Boden -->
  <rect width="1200" height="600" fill="url(#${id}wand)"/>
  <rect y="600" width="1200" height="160" fill="#b4855a"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect y="${600 + i * 34}" width="1200" height="34" fill="${i % 2 ? '#ad7f55' : '#b88a5e'}"/>`).join('')}
  <g stroke="#8c6240" stroke-width="2" opacity="0.55">${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${600 + i * 34}h1200"/><path d="M${(i * 260 + 140) % 1200} ${600 + i * 34}v34M${(i * 260 + 620) % 1200} ${600 + i * 34}v34M${(i * 260 + 1000) % 1200} ${600 + i * 34}v34"/>`).join('')}</g>
  <g stroke="#9c6f47" stroke-width="1.2" opacity="0.4" fill="none">${[0, 1, 2, 3, 4].map((i) => `<path d="M${40 + i * 90} ${614 + i * 34}q60-6 120 0t120 0M${700 + i * 50} ${618 + i * 34}q50-5 100 0"/>`).join('')}</g>
  <rect y="584" width="1200" height="18" fill="#f3ece2"/><rect y="600" width="1200" height="3" fill="#cdbfae"/>

  <!-- Teppich -->
  <ellipse cx="560" cy="694" rx="320" ry="52" fill="${SCH}" filter="url(#${id}weich)"/>
  <ellipse cx="560" cy="690" rx="316" ry="50" fill="#7f97b2"/>
  <ellipse cx="560" cy="690" rx="280" ry="40" fill="none" stroke="#a9bbd0" stroke-width="6"/>
  <ellipse cx="560" cy="690" rx="230" ry="30" fill="none" stroke="#6a829d" stroke-width="4"/>
  <path d="M300 676q260-34 520 0" stroke="#c3d1e0" stroke-width="3" fill="none" opacity="0.6"/>

  <!-- Lichtfleck vom Fenster (nur morgens) -->
  ${abend ? '' : `<g opacity="0.5" style="mix-blend-mode:screen"><path d="M318 604l150 0 120 150-190 0z" fill="#fff4d6"/><path d="M500 604l150 0 120 150-190 0z" fill="#fff4d6"/></g>
  <path d="M404 150l200 80 0 200-200-50z" fill="#fff7e2" opacity="0.18"/>`}

  <!-- Fenster -->
  <rect x="96" y="70" width="308" height="312" rx="6" fill="#f6f1ea"/>
  <g clip-path="url(#${id}glas)">
  <rect x="112" y="86" width="276" height="280" fill="url(#${id}himmel)"/>
  ${abend
    ? `<g fill="#fff">${[[140, 110], [200, 130], [300, 104], [350, 150], [176, 170], [260, 160], [330, 210]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" opacity="0.8"/>`).join('')}</g><circle cx="320" cy="132" r="16" fill="#f4ecd2"/><circle cx="327" cy="126" r="14" fill="#2a3155"/>`
    : '<circle cx="168" cy="140" r="34" fill="#fff6dc" opacity="0.35"/><circle cx="168" cy="140" r="24" fill="#fff6dc"/>'}
  ${WOLKEN.map((w, i) => `<g class="wolke" transform="translate(${w.ruhe} 0)" style="--von:${w.von}px;--bis:${w.bis}px;--ruhe:${w.ruhe}px;--dauer:${w.dauer}s;--start:-${w.start}s"><g transform="translate(0 ${w.y}) scale(${w.s})"${abend ? ' opacity="0.7"' : ''}>${wolke(id, abend, i)}</g></g>`).join('')}
  <path d="M112 300l30-24 30 24h20v-40l24-18 24 18v40h30l26-22 26 22h22v66H112z" fill="${abend ? '#2b2f4a' : '#9fb1c2'}"/>
  <path d="M112 330h60v36h-60zM230 320h70v46h-70zM320 326h68v40h-68z" fill="${abend ? '#353a58' : '#8399ad'}"/>
  ${abend ? '<g fill="#f3c77a"><rect x="130" y="306" width="10" height="12"/><rect x="246" y="290" width="10" height="12"/><rect x="340" y="336" width="10" height="12"/><rect x="262" y="334" width="10" height="12"/></g>' : ''}
  ${baum(abend, id)}
  </g>
  <rect x="244" y="86" width="12" height="280" fill="#f6f1ea"/><rect x="112" y="220" width="276" height="12" fill="#f6f1ea"/>
  <path d="M112 86h276" stroke="#d8cfc3" stroke-width="4"/><path d="M112 86v280" stroke="#d8cfc3" stroke-width="4"/>
  <path d="M120 96l60 0-60 70z" fill="#ffffff" opacity="0.16"/><path d="M262 96l40 0-40 46z" fill="#ffffff" opacity="0.12"/>
  <rect x="96" y="70" width="308" height="312" rx="6" fill="none" stroke="#e1d8cc" stroke-width="2"/>
  <!-- Fensterbank -->
  <rect x="82" y="380" width="336" height="16" rx="3" fill="#faf6f0"/><rect x="82" y="392" width="336" height="6" fill="#d9cfc2"/>
  <rect x="86" y="398" width="328" height="8" fill="${SCH}"/>

  <!-- Pflanze auf der Fensterbank -->
  ${such('pflanze', 'Pflanze', `<g>
    <ellipse cx="140" cy="381" rx="26" ry="4" fill="${SCH_KONTAKT}"/>
    <path d="M118 340h44l-6 42h-32z" fill="#c96f4a"/><path d="M146 340h16l-6 42h-14z" fill="#a85a3a"/><rect x="114" y="334" width="52" height="10" rx="3" fill="#d98260"/>
    <path d="M140 336c-10-30-30-36-38-30 6 2 22 14 38 30z" fill="#5d9156"/><path d="M140 336c4-34 18-44 30-40-4 6-18 22-30 40z" fill="#4c7e46"/>
    <path d="M140 336c-2-24 4-40 10-46 2 10-2 30-10 46z" fill="#6ea866"/><path d="M140 336c-16-14-30-14-36-8 10 0 22 2 36 8z" fill="#4c7e46"/>
    <path d="M110 310q12 4 24 18" stroke="#9fd090" stroke-width="1.5" fill="none" opacity="0.7"/>
  </g>`)}
  <!-- Vorhänge -->
  <rect x="58" y="50" width="388" height="8" rx="4" fill="#6f5a48"/><circle cx="58" cy="54" r="7" fill="#5a4838"/><circle cx="446" cy="54" r="7" fill="#5a4838"/>
  <path d="M60 58h56c4 120 0 260-10 362H52c-2-110 4-250 8-362z" fill="url(#${id}vorhang)"/>
  <path d="M384 58h56c4 112 10 252 8 362h-54c-10-102-14-242-10-362z" fill="url(#${id}vorhang)"/>
  <path d="M70 70c2 100 0 230-6 340M100 66c2 110 0 240-4 346" stroke="#9c5747" stroke-width="2" opacity="0.4" fill="none"/>
  <path d="M396 66c0 110 4 240 8 346M426 70c2 100 6 230 10 340" stroke="#9c5747" stroke-width="2" opacity="0.4" fill="none"/>
  <path d="M86 66c2 100 0 240-4 350" stroke="#f0b4a4" stroke-width="3" opacity="0.5" fill="none"/>
  <path d="M440 70c6 120 10 250 8 350" stroke="#7d4436" stroke-width="10" opacity="0.25" fill="none"/>

  <!-- Pinnwand -->
  <rect x="478" y="104" width="250" height="204" fill="${SCH}" filter="url(#${id}weich)"/>
  <rect x="468" y="94" width="254" height="208" rx="4" fill="#9b6d43"/><rect x="478" y="104" width="234" height="188" fill="url(#${id}kork)"/>
  <path d="M470 96h250" stroke="#c89a6c" stroke-width="2"/>
  ${such('stundenplan', 'Stundenplan', `<g transform="rotate(-2 546 172)">
    <rect x="490" y="116" width="112" height="118" fill="${SCH}" transform="translate(4 4)"/>
    <rect x="488" y="112" width="112" height="118" fill="#fbfaf6"/>
    <rect x="488" y="112" width="112" height="18" fill="#3c6aa8"/>
    <text x="494" y="125" font-family="system-ui, sans-serif" font-size="9" font-weight="600" fill="#ffffff">Lindenhof-Gymnasium</text>
    ${Array.from({ length: 5 }, (_, c) => Array.from({ length: 6 }, (_, r) => { const farben = ['#f4c7b8', '#cfe3c6', '#c9daf0', '#f6e3a6', '#e2d2ef', '#f0f0ea']; return `<rect x="${492 + c * 21}" y="${136 + r * 15}" width="19" height="13" fill="${farben[(c * 3 + r * 2) % 6]}"/>`; }).join('')).join('')}
    <circle cx="544" cy="114" r="4" fill="#d24b3e"/><circle cx="543" cy="113" r="1.3" fill="#fff" opacity="0.7"/>
  </g>`)}
  ${such('wlan', 'Zettel', `<g transform="rotate(4 660 144)">
    <rect x="618" y="120" width="88" height="52" fill="${SCH}" transform="translate(3 4)"/>
    <rect x="616" y="116" width="88" height="52" fill="#fff9e8"/>
    <path d="M616 130h88M616 142h88M616 154h88" stroke="#c9d8ea" stroke-width="1"/>
    <text x="622" y="128" font-family="system-ui, sans-serif" font-size="9" font-weight="600" fill="#3a3a3a">WLAN</text>
    <text x="622" y="151" font-family="ui-monospace, monospace" font-size="9" fill="#2b4c8c">Sonne2026</text>
    <circle cx="660" cy="118" r="4" fill="#3a8a5c"/>
  </g>`)}
  <g transform="rotate(-5 660 236)">
    <rect x="626" y="196" width="72" height="84" fill="${SCH}" transform="translate(3 4)"/>
    <rect x="624" y="192" width="72" height="84" fill="#ffffff"/><rect x="630" y="198" width="60" height="58" fill="#8fb6c9"/>
    <circle cx="648" cy="224" r="9" fill="#f0c4a0"/><circle cx="672" cy="226" r="9" fill="#c4875d"/><path d="M634 256c4-16 26-16 28 0zM658 256c4-16 26-16 28 0z" fill="#e7b53a"/>
    <circle cx="660" cy="194" r="4" fill="#e7b53a"/>
  </g>
  <rect x="496" y="250" width="92" height="30" rx="2" fill="#f6d3a6" transform="rotate(3 540 264)"/><path d="M500 258h40M500 266h60" stroke="#c9863f" stroke-width="3" transform="rotate(3 540 264)"/>

  <!-- Kalender -->
  ${such('kalender', 'Kalender', `<g>
    <path d="M806 92l-30 22M806 92l30 22" stroke="#6b6b6b" stroke-width="1.5"/><circle cx="806" cy="92" r="3" fill="#7a6a5a"/>
    <rect x="754" y="114" width="112" height="190" fill="${SCH}" transform="translate(5 5)"/>
    <rect x="752" y="110" width="112" height="190" rx="2" fill="#fdfcf9"/>
    <rect x="752" y="110" width="112" height="60" fill="#7ea6c8"/><path d="M752 170l30-28 22 18 26-30 34 40z" fill="#5f8a6a"/><circle cx="836" cy="128" r="8" fill="#f6e3a6"/>
    <text x="760" y="186" font-family="system-ui, sans-serif" font-size="10" font-weight="600" fill="#2f2f2f">Juli</text>
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, c) => `<rect x="${758 + c * 14.5}" y="${194 + r * 20}" width="12" height="16" fill="${r === 2 ? '#fbe2dc' : '#f1eee8'}"/>`).join('')).join('')}
    <path d="M757 214h103" stroke="#d24b3e" stroke-width="2"/>
    <rect x="756" y="232" width="104" height="18" rx="2" fill="none" stroke="#d24b3e" stroke-width="2.5"/>
    <text x="760" y="245" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#b8352b">Urlaub, Haus leer</text>
  </g>`)}

  <!-- Poster -->
  ${such('poster', 'Poster', `<g>
    <rect x="904" y="76" width="180" height="224" fill="${SCH}" filter="url(#${id}weich)"/>
    <rect x="898" y="68" width="180" height="228" fill="#f4efe6"/>
    <rect x="908" y="78" width="160" height="208" fill="#2e3f63"/>
    <circle cx="1020" cy="130" r="22" fill="#f6c46a"/>
    <path d="M908 220l40-52 30 34 34-52 56 70v66H908z" fill="#4f6b8f"/>
    <path d="M908 240l50-36 40 26 40-30 30 22v64H908z" fill="#3a5376"/>
    <path d="M908 262h160v24H908z" fill="#6f93b6"/><path d="M920 272h40M990 276h60" stroke="#a9c6e0" stroke-width="2"/>
    <path d="M1078 68v228" stroke="#d9d0c2" stroke-width="2"/>
  </g>`)}

  <!-- Lichterkette -->
  <g class="${suchbild ? 'such' : ''}" ${suchbild ? 'data-id="lichterkette" role="button" tabindex="0" aria-label="Lichterkette"' : ''}>
    <path d="${draht}" stroke="#4a4f55" stroke-width="1.6" fill="none"/>
    ${birnen.join('')}
    ${suchbild ? `<path class="such-linie" d="${draht}" stroke="transparent" stroke-width="30" fill="none" pointer-events="stroke"/>` : ''}
  </g>

  <g transform="translate(0 ${TISCH_DY})">
  <!-- Schreibtisch -->
  <ellipse cx="400" cy="598" rx="300" ry="12" fill="${SCH}" filter="url(#${id}weich)"/>
  <rect x="116" y="488" width="186" height="98" fill="#a26f42"/><rect x="116" y="488" width="186" height="8" fill="#8c5d35"/>
  <rect x="126" y="502" width="166" height="36" rx="3" fill="#b47c4b"/><rect x="126" y="546" width="166" height="34" rx="3" fill="#b47c4b"/>
  <rect x="126" y="502" width="166" height="3" fill="#cf9a68"/><rect x="126" y="546" width="166" height="3" fill="#cf9a68"/>
  <rect x="190" y="516" width="38" height="8" rx="4" fill="#6b4a2e"/><rect x="190" y="560" width="38" height="8" rx="4" fill="#6b4a2e"/>
  <rect x="628" y="488" width="22" height="104" fill="#93613a"/><rect x="628" y="488" width="5" height="104" fill="#b07a4b"/>
  <ellipse cx="642" cy="594" rx="16" ry="3" fill="${SCH_KONTAKT}"/><ellipse cx="210" cy="588" rx="100" ry="4" fill="${SCH_KONTAKT}"/>
  <path d="M128 424h504l28 44H100z" fill="url(#${id}holz)"/>
  <path d="M150 436q120-6 240 0t240 0M130 452q160-6 320 0t200 0" stroke="#b07a4b" stroke-width="1.4" fill="none" opacity="0.6"/>
  <path d="M128 424h504" stroke="#e2b588" stroke-width="2"/>
  <rect x="100" y="468" width="560" height="20" fill="#9c6a3f"/><path d="M100 469h560" stroke="#dcae7f" stroke-width="2"/>
  <rect x="100" y="486" width="560" height="4" fill="${SCH_KONTAKT}" opacity="0.6"/>

  <!-- Auf dem Schreibtisch -->
  <g>
    <path d="M354 440l78-4 6 16-80 5z" fill="#3f6fa8"/><path d="M358 444l70-3" stroke="#6f9ad0" stroke-width="2"/><path d="M394 438l2 18" stroke="#2c5385" stroke-width="2"/>
  </g>
  ${such('ausweis', 'Ausweis', `<g transform="rotate(-6 466 448)">
    <path d="M428 456l76-2 8 8-78 3z" fill="${SCH}"/>
    <path d="M430 434l74-2 6 22-76 3z" fill="#eef3f9"/>
    <path d="M430 434l74-2 2 7-75 2z" fill="#3c6aa8"/>
    <rect x="436" y="442" width="14" height="12" fill="#c49a7a" transform="skewX(10)"/>
    <path d="M458 446h34M458 451h26" stroke="#8a97a8" stroke-width="2"/>
    <path d="M432 434l72-2" stroke="#fff" stroke-width="1" opacity="0.8"/>
  </g>`)}
  ${such('nummer', 'Klebezettel', `<g transform="rotate(5 364 418)">
    <rect x="338" y="396" width="54" height="50" fill="${SCH}" transform="translate(3 4)"/>
    <path d="M336 392h54v46c-12 2-40 4-54 2z" fill="#f7e36a"/>
    <path d="M336 392h54v6h-54z" fill="#efd650"/>
    <text x="341" y="412" font-family="system-ui, sans-serif" font-size="9" font-weight="600" fill="#5a4a10">Mila</text>
    <text x="341" y="426" font-family="ui-monospace, monospace" font-size="7.5" fill="#5a4a10">0176 4419</text>
    <text x="341" y="435" font-family="ui-monospace, monospace" font-size="7.5" fill="#5a4a10">2203</text>
  </g>`)}
  <!-- Stiftebecher -->
  <g>
    <ellipse cx="300" cy="446" rx="18" ry="4" fill="${SCH_KONTAKT}"/>
    <path d="M288 396l-6-30M298 394l2-36M306 396l8-28" stroke-width="4" stroke-linecap="round" fill="none" stroke="#d24b3e"/>
    <path d="M298 394l2-36" stroke="#3c6aa8" stroke-width="4" stroke-linecap="round"/><path d="M306 396l8-28" stroke="#e7b53a" stroke-width="4" stroke-linecap="round"/>
    <path d="M284 400h32l-3 46h-26z" fill="#5a7f9b"/><path d="M302 400h14l-3 46h-11z" fill="#456a85"/><path d="M286 404l2 38" stroke="#8fb1c9" stroke-width="2"/>
  </g>
  ${themaDing}
  ${such('wecker', 'Wecker', `<g>
    <ellipse cx="614" cy="448" rx="24" ry="4" fill="${SCH_KONTAKT}"/>
    <path d="M598 440l-6 8M630 440l6 8" stroke="#4a4f55" stroke-width="3" stroke-linecap="round"/>
    <circle cx="596" cy="398" r="9" fill="#d24b3e"/><circle cx="632" cy="398" r="9" fill="#b8352b"/>
    <circle cx="614" cy="420" r="24" fill="#d24b3e"/><path d="M630 402a24 24 0 0 1 0 36" stroke="#9c2b22" stroke-width="5" fill="none"/>
    <circle cx="614" cy="420" r="18" fill="#fbf8f2"/><path d="M614 420v-11M614 420l8 4" stroke="#2f2f2f" stroke-width="2" stroke-linecap="round"/>
    <path d="M598 408a20 20 0 0 1 10-8" stroke="#fff" stroke-width="2.5" opacity="0.7" fill="none" stroke-linecap="round"/>
  </g>`)}
  <!-- Lampe: Fuß, zwei Arme, kegelförmiger Schirm; die Öffnung sitzt am Ende des Schirms und zeigt auf den Tisch -->
  ${such('lampe', 'Lampe', `<g>
    ${abend ? `<path d="M238.7 383L273.3 363L392 448H204z" fill="url(#${id}lampe)"/><ellipse cx="300" cy="448" rx="104" ry="20" fill="url(#${id}pool)"/>` : ''}
    <ellipse cx="202" cy="448" rx="34" ry="6" fill="${SCH_KONTAKT}"/>
    <ellipse cx="200" cy="444" rx="30" ry="7" fill="#2a5f5a"/><ellipse cx="198" cy="442" rx="26" ry="5" fill="#3f7f78"/>
    <path d="M200 440L178 372L236 342" stroke="#2f6f6a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M197 436L177 376M183 368L232 343" stroke="#7fbab2" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="178" cy="372" r="7" fill="#24524e"/>
    <path d="M231.9 345.5L244.1 338.5L273.3 363L238.7 383z" fill="#2f6f6a"/>
    <path d="M244.1 338.5L273.3 363L268 366.1L240.6 340.5z" fill="#5aa29a"/>
    <path d="M231.9 345.5L238.7 383L243 380.5L236.5 343z" fill="#24524e" opacity="0.6"/>
    <ellipse cx="256" cy="373" rx="20" ry="6" transform="rotate(-30 256 373)" fill="${abend ? '#fff3c4' : '#cfe0dc'}" stroke="#24524e" stroke-width="2"/>
    <ellipse cx="257" cy="374.5" rx="9" ry="3.6" transform="rotate(-30 257 374.5)" fill="${abend ? '#fffbea' : '#f4f1ea'}"/>
    <circle cx="238" cy="342" r="5.5" fill="#24524e"/>
  </g>`)}

  </g>

  <g transform="translate(0 ${KOMMODE_DY})">
  <!-- Kommode mit Algo -->
  <ellipse cx="1018" cy="596" rx="150" ry="10" fill="${SCH}" filter="url(#${id}weich)"/>
  <rect x="886" y="470" width="264" height="118" fill="url(#${id}kommode)"/>
  <path d="M880 444h276l-6 26H886z" fill="#c0d0b9"/><path d="M880 444h276" stroke="#dfe9da" stroke-width="2"/>
  ${[0, 1, 2].map((i) => `<rect x="900" y="${480 + i * 36}" width="236" height="30" rx="3" fill="#a3b89c"/><rect x="900" y="${480 + i * 36}" width="236" height="3" fill="#c5d5bf"/><circle cx="1018" cy="${495 + i * 36}" r="5" fill="#e1c27a"/><circle cx="1016.5" cy="${493.5 + i * 36}" r="1.5" fill="#fff" opacity="0.8"/>`).join('')}
  <rect x="890" y="588" width="12" height="10" fill="#6f8a69"/><rect x="1134" y="588" width="12" height="10" fill="#6f8a69"/>

  <!-- Bücher und Becher auf der Kommode -->
  <g>
    <ellipse cx="1110" cy="452" rx="36" ry="5" fill="${SCH_KONTAKT}"/>
    <rect x="1078" y="436" width="66" height="14" rx="2" fill="#3c6aa8"/><rect x="1078" y="436" width="66" height="3" fill="#6f9ad0"/>
    <rect x="1084" y="422" width="58" height="14" rx="2" fill="#d9894f"/><rect x="1084" y="422" width="58" height="3" fill="#f0b27f"/>
    <rect x="1080" y="408" width="62" height="14" rx="2" fill="#5d9156"/><rect x="1080" y="408" width="62" height="3" fill="#8fc286"/>
    <path d="M1138 436v14M1138 422v14M1136 408v14" stroke="#f4efe6" stroke-width="3"/>
    <path d="M1100 386h26l-3 22h-20z" fill="#f4efe6"/><path d="M1126 390c8 0 8 12 0 12" stroke="#f4efe6" stroke-width="3" fill="none"/><path d="M1116 386h10l-3 22h-7z" fill="#d8d0c4"/>
  </g>
  ${such('teddy', 'Kuscheltier', `<g>
    <ellipse cx="926" cy="452" rx="30" ry="5" fill="${SCH_KONTAKT}"/>
    <ellipse cx="926" cy="428" rx="24" ry="24" fill="#b5794a"/><ellipse cx="934" cy="430" rx="12" ry="18" fill="#9c6339" opacity="0.6"/>
    <circle cx="926" cy="394" r="18" fill="#c4875a"/><circle cx="910" cy="380" r="7" fill="#c4875a"/><circle cx="942" cy="380" r="7" fill="#b5794a"/>
    <circle cx="910" cy="380" r="3.5" fill="#e3b08a"/><ellipse cx="926" cy="400" rx="8" ry="6" fill="#e3b08a"/>
    <circle cx="920" cy="391" r="2" fill="#2a1d17"/><circle cx="932" cy="391" r="2" fill="#2a1d17"/><circle cx="926" cy="398" r="2" fill="#2a1d17"/>
    <path d="M914 384q6-6 14-6" stroke="#fff" stroke-width="2" opacity="0.3" fill="none"/>
  </g>`)}
  <g transform="translate(964 300) scale(0.78)">${algoInnen(algoAuge, id + 'a')}</g>
  </g>

  <!-- Boden -->
  <g>
    <ellipse cx="352" cy="690" rx="56" ry="8" fill="${SCH}"/>
    <path d="M300 690c-4-40 6-80 36-90h36c24 10 30 50 26 90z" fill="#33496b"/>
    <path d="M372 600c24 10 30 50 26 90h-20c2-40-2-74-16-90z" fill="#26385a"/>
    <rect x="316" y="640" width="64" height="34" rx="8" fill="#3d5880"/><path d="M322 646h52" stroke="#5f7ea8" stroke-width="2"/>
    <path d="M340 603c0-15 28-15 28 0" stroke="#26385a" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>

  <!-- Schreibtischstuhl mit Kapuzenpulli -->
  <g>
    <ellipse cx="572" cy="716" rx="86" ry="10" fill="${SCH}" filter="url(#${id}weich)"/>
    <path d="M572 640v56" stroke="#3d4349" stroke-width="8"/>
    <path d="M520 706l52-10 52 10" stroke="#3d4349" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="520" cy="710" r="7" fill="#2a2e33"/><circle cx="624" cy="710" r="7" fill="#2a2e33"/><circle cx="572" cy="702" r="6" fill="#2a2e33"/>
    <rect x="516" y="618" width="112" height="26" rx="12" fill="#4b5f7a"/><rect x="520" y="618" width="104" height="6" rx="3" fill="#6f86a6"/>
    <path d="M532 618V540c0-14 10-22 40-22s40 8 40 22v78z" fill="#55698a"/>
    <path d="M592 520c14 2 20 8 20 20v78h-20z" fill="#475a78"/>
    <path d="M540 536c4-8 14-12 30-12" stroke="#8aa0c0" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M524 534c10-14 26-20 48-20s38 6 48 20l-6 40c-8 4-14-2-16-10l-4 50h-44l-4-50c-2 8-8 14-16 10z" fill="#d9894f"/>
    <path d="M596 516c12 4 20 10 24 18l-6 40c-6 3-11 0-14-6z" fill="#b96e3a"/>
    <path d="M552 516c4 10 12 14 20 14s16-4 20-14" stroke="#b96e3a" stroke-width="4" fill="none"/>
    <path d="M530 540c6-10 14-16 26-18" stroke="#f0b27f" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <!-- Turnschuhe -->
  <g>
    <ellipse cx="1000" cy="726" rx="70" ry="7" fill="${SCH}"/>
    <path d="M944 722c0-14 6-22 18-22 10 0 14 8 30 10 10 2 14 6 14 12z" fill="#f4f1ec"/><path d="M944 716h62v6h-62z" fill="#d24b3e"/>
    <path d="M990 730c0-14 6-22 18-22 10 0 14 8 30 10 10 2 14 6 14 12z" fill="#e9e5de"/><path d="M990 724h62v6h-62z" fill="#b8352b"/>
    <path d="M956 704l14 4M1002 712l14 4" stroke="#9aa3ad" stroke-width="2"/>
  </g>
  ${such('ball', 'Ball', `<g>
    <ellipse cx="370" cy="716" rx="30" ry="5" fill="${SCH_KONTAKT}"/>
    ${fussball(364, 690, 27, id)}
  </g>`)}
  ${such('paket', 'Paket', `<g>
    <path d="M864 708l60-8-40-60z" fill="${SCH}" opacity="0.8"/>
    <ellipse cx="790" cy="712" rx="84" ry="7" fill="${SCH_KONTAKT}"/>
    <path d="M712 618h124v92H712z" fill="#c89a62"/>
    <path d="M836 618l26-22v92l-26 22z" fill="#a97b45"/>
    <path d="M712 618l26-22h124l-26 22z" fill="#ddb37a"/>
    <path d="M766 596h18l-26 22h-18z" fill="#e9cfa0" opacity="0.8"/><path d="M760 618h18v92h-18z" fill="#e3c38f" opacity="0.7"/>
    <rect x="786" y="646" width="44" height="40" fill="#ffffff"/>
    <path d="M790 654h30M790 661h36M790 668h24" stroke="#555" stroke-width="2"/>
    <path d="M790 676h2M794 676h1M797 676h3M802 676h1M805 676h2M809 676h1M812 676h3" stroke="#222" stroke-width="6"/>
    <path d="M712 618h124" stroke="#efd2a0" stroke-width="2"/>
  </g>`)}

  ${abend ? `<rect width="1200" height="760" fill="#2a3470" opacity="0.42" style="mix-blend-mode:multiply" pointer-events="none"/>
  <ellipse cx="296" cy="${450 + TISCH_DY}" rx="250" ry="140" fill="url(#${id}pool)" style="mix-blend-mode:screen" pointer-events="none"/><ellipse cx="296" cy="${440 + TISCH_DY}" rx="120" ry="50" fill="url(#${id}pool)" style="mix-blend-mode:screen" pointer-events="none"/>` : ''}

  ${suchbild ? Object.keys(SUCH_FLAECHEN).map(stickerFuer).join('') : ''}
</svg>`;
}

// ---------- Kleinteile

export function limoKiste() {
  return `<svg class="ding" viewBox="0 0 160 120" role="img" aria-label="Eine Kiste Blubbo Limo">
    <ellipse cx="86" cy="108" rx="66" ry="7" fill="${SCH}"/>
    ${[0, 1, 2, 3].map((i) => `<g transform="translate(${30 + i * 28} 18)"><rect x="-8" y="0" width="18" height="44" rx="7" fill="${['#58b4d8', '#f0805f', '#58b4d8', '#f4c04e'][i]}"/><rect x="-4" y="-8" width="10" height="10" rx="2" fill="#d8dde2"/><rect x="-6" y="16" width="14" height="12" rx="2" fill="#ffffff" opacity="0.85"/><path d="M-5 4v30" stroke="#fff" stroke-width="2" opacity="0.5"/></g>`).join('')}
    <path d="M14 54h132l-8 50H22z" fill="#e0b13c"/><path d="M114 54h32l-8 50h-30z" fill="#c4962a"/>
    <path d="M14 54h132" stroke="#f6d47a" stroke-width="3"/>
    <text x="40" y="86" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#6a4a10">Blubbo</text>
  </svg>`;
}

export function wagenturm() {
  const wagen = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0h54l-6 26H6z" fill="none" stroke="#8d969e" stroke-width="3"/><path d="M6 8h44M5 16h42M14 0l-2 26M26 0v26M38 0l2 26" stroke="#b3bac0" stroke-width="1.6"/><circle cx="10" cy="32" r="4" fill="#3d4349"/><circle cx="44" cy="32" r="4" fill="#3d4349"/></g>`;
  return `<svg class="ding" viewBox="0 0 160 140" role="img" aria-label="Gestapelte Einkaufswagen">
    <ellipse cx="84" cy="132" rx="60" ry="6" fill="${SCH}"/>
    ${wagen(48, 94, 0)}${wagen(54, 56, -4)}${wagen(46, 18, 6)}
    <path d="M118 18l10-10M124 30l14-4M120 6l2-6" stroke="#d24b3e" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

// Kleine Spielfeld-Grafik je Entscheidung
export function szenenDing(id) {
  if (id === 't3a' || id === 't3b') return limoKiste();
  if (id === 't4a') return wagenturm();
  return '';
}
