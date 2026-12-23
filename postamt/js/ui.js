// Kleine Bausteine für die Oberfläche: Linien-Icons, Bilder mit Ersatz, Töne, Ansagen.

const PFADE = {
  eis: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  lupe: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  kreuz: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  weiter: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  schnee: '<line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
  drucken: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  stern: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  umstellen: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  muell: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  mond: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  hoch: '<path d="m18 15-6-6-6 6"/>',
  runter: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  spielen: '<polygon points="6 3 20 12 6 21 6 3"/>',
};

export function icon(name, groesse = 16) {
  return `<svg class="ic" width="${groesse}" height="${groesse}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name]}</svg>`;
}

// Bild aus dem Ordner bilder/. Fehlt die Datei, blendet onerror es aus (Ersatz per CSS).
export function figur(name, alt = '', klasse = 'figur') {
  return `<img class="${klasse}" src="bilder/${name}.webp" alt="${alt}" loading="lazy" onerror="this.classList.add('fehlt')">`;
}

export function szenenBild(name, alt, ersatz = '') {
  return `<div class="bild"><img src="bilder/${name}.webp" alt="${alt}" onerror="this.parentNode.classList.add('fehlt')"><div class="bild-ersatz">${ersatz}</div></div>`;
}

export function ansagen(text) {
  const el = document.getElementById('ansage');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = text; }, 30);
}

// Kurze, leise Töne ohne eigenen Schalter
let ctx = null;
export function ton(art) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const noten = art === 'richtig' ? [660, 880] : art === 'fertig' ? [523, 659, 784] : [220];
    noten.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.09);
      g.gain.linearRampToValueAtTime(art === 'falsch' ? 0.025 : 0.04, t + i * 0.09 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(t + i * 0.09);
      o.stop(t + i * 0.09 + 0.25);
    });
  } catch (e) { /* ohne Ton weiter */ }
}

export function mischen(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const ZAHLWORT = ['Keinmal', 'Einmal', 'Zweimal', 'Dreimal', 'Viermal', 'Fünfmal', 'Sechsmal', 'Siebenmal', 'Achtmal', 'Neunmal', 'Zehnmal'];
export const zahlwort = (n) => ZAHLWORT[n] || `${n}-mal`;

// Gezeichnetes Postamt als Ersatz, solange die Bilder fehlen. Jede Stufe fügt ein Teil hinzu.
export function postamtSvg(stufe) {
  const eis = '#f4f8fb', fuge = '#b9cad8', rot = '#b3261e', dunkel = '#2b3a4a';
  const teile = [];
  teile.push(`<rect width="600" height="400" fill="#27405c"/>`);
  teile.push(`<path d="M0 150 C120 120 200 170 300 140 S480 110 600 150 V0 H0Z" fill="#1f3550"/>`);
  if (stufe >= 5) teile.push(`<path d="M40 90 C160 40 260 120 380 60 S540 50 590 80" stroke="#5fc7b4" stroke-width="18" fill="none" opacity="0.5" stroke-linecap="round"/>`);
  else teile.push(`<path d="M80 80 C180 50 280 100 380 70" stroke="#5fc7b4" stroke-width="10" fill="none" opacity="0.3" stroke-linecap="round"/>`);
  teile.push(`<rect y="290" width="600" height="110" fill="#dfe9f1"/>`);
  teile.push(`<path d="M0 292 C150 280 450 300 600 288" stroke="#c9d8e4" stroke-width="4" fill="none"/>`);
  if (stufe >= 2) {
    teile.push(`<rect x="118" y="120" width="56" height="172" fill="${eis}" stroke="${fuge}" stroke-width="2"/>`);
    for (let y = 140; y < 290; y += 22) teile.push(`<path d="M118 ${y}h56" stroke="${fuge}" stroke-width="2"/>`);
    teile.push(`<path d="M110 122 L146 82 L182 122Z" fill="${rot}"/><circle cx="146" cy="108" r="7" fill="#e9b949"/>`);
  }
  if (stufe >= 3) teile.push(`<path d="M170 150 C260 170 230 250 330 286" stroke="#a9c6dc" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="338" cy="292" rx="34" ry="10" fill="#f4f8fb"/>`);
  teile.push(`<path d="M190 292 A130 130 0 0 1 450 292Z" fill="${eis}" stroke="${fuge}" stroke-width="2"/>`);
  for (const r of [40, 80, 112]) teile.push(`<path d="M${320 - Math.sqrt(130 * 130 - r * r)} ${292 - r} H${320 + Math.sqrt(130 * 130 - r * r)}" stroke="${fuge}" stroke-width="2"/>`);
  teile.push(`<path d="M300 292 v-34 a20 20 0 0 1 40 0 v34Z" fill="#f3c46b"/>`);
  if (stufe >= 1) {
    teile.push(`<path d="M380 292 A70 56 0 0 1 520 292Z" fill="${eis}" stroke="${fuge}" stroke-width="2"/>`);
    teile.push(`<path d="M420 250 h80 l-10 -14 h-60Z" fill="${rot}"/><circle cx="432" cy="272" r="9" fill="#f3c46b"/><circle cx="488" cy="272" r="9" fill="#f3c46b"/>`);
  } else {
    teile.push(`<rect x="470" y="248" width="26" height="20" rx="4" fill="${rot}"/><rect x="481" y="268" width="4" height="24" fill="${dunkel}"/>`);
    teile.push(`<rect x="230" y="300" width="22" height="16" fill="#c9a877" transform="rotate(-12 241 308)"/><rect x="400" y="310" width="18" height="12" fill="#c9a877" transform="rotate(8 409 316)"/>`);
  }
  if (stufe >= 4) {
    teile.push(`<path d="M146 120 C240 150 300 150 320 162 C380 180 430 200 450 240" stroke="${dunkel}" stroke-width="1.5" fill="none"/>`);
    [[180, 132, '#e9b949'], [220, 142, '#d9534a'], [260, 148, '#fff3c4'], [300, 156, '#e9b949'], [340, 168, '#d9534a'], [380, 182, '#fff3c4'], [420, 204, '#e9b949']]
      .forEach(([x, y, c]) => teile.push(`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`));
  }
  if (stufe >= 4) {
    // Holzunterstand mit Schneemobil rechts neben der Schalterhalle
    const holz = '#8a5a34', holzDunkel = '#6b4426';
    teile.push(`<rect x="532" y="246" width="5" height="46" fill="${holzDunkel}"/><rect x="590" y="246" width="5" height="46" fill="${holzDunkel}"/>`);
    teile.push(`<path d="M524 250 L563 228 L602 250Z" fill="${holz}"/><path d="M524 250 h78" stroke="#f4f8fb" stroke-width="4" stroke-linecap="round"/>`);
    teile.push(`<path d="M542 286 h40 q6 0 8 -5" stroke="${dunkel}" stroke-width="2.5" fill="none"/>`);
    teile.push(`<path d="M546 281 l6 -14 h18 l10 8 h6 l2 6Z" fill="${rot}"/><rect x="556" y="262" width="12" height="5" rx="2" fill="${dunkel}"/>`);
  }
  if (stufe >= 5) {
    [[214, 'rot'], [366, 'blau']].forEach(([x]) => teile.push(`<rect x="${x}" y="230" width="3" height="62" fill="${dunkel}"/>`));
    teile.push(`<path d="M217 232 h26 l-6 8 l6 8 h-26Z" fill="${rot}"/><path d="M369 232 h26 l-6 8 l6 8 h-26Z" fill="#5d93bf"/>`);
  }
  return `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">${teile.join('')}</svg>`;
}
