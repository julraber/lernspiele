export function welcome(el, start) {
  el.innerHTML = `<section class="welcome">
    <img src="mira.webp" alt="Bürgermeisterin Mira winkt dir zu">
    <div><small>Lichterstadt · Bürgermeisterin Mira</small>
    <h1>Rette das Lichterfest!</h1>
    <p>Heute Abend feiern wir unser großes Lichterfest. Die Laternen hängen schon, doch ein Sturm hat den Strom gekappt. Ohne Licht fällt das Fest aus!</p>
    <p>Hilf mir, die acht Teilgeneratoren zu starten! Löse die Sprachaufgaben, um die Kontakte wiederherzustellen. Verbinde dann die Leitungen bis zur Lampe.</p>
    <p>Sind alle acht Orte am Netz, springt der Hauptgenerator in der Stadtmitte wieder an.</p>
    <button class="go" id="begin">Los geht’s zum Stadtplan →</button></div></section>`;
  el.querySelector('#begin').onclick = start;
}

export function recordMistake(s, q) {
  s.miss++;
  const area =
    q.id === 'modus'
      ? 'Modus erkennen'
      : q.id === 'ersatz'
        ? 'Ersatzformen'
        : q.options
          ? 'Verbformen bestimmen'
          : q.id[0] === 'd' || q.id[0] === 'e'
            ? 'Konjunktiv II bilden'
            : 'Konjunktiv I bilden';
  const counts = (s.mistakes ??= {});
  counts[area] = (counts[area] || 0) + 1;
}

export function feedback(s) {
  if (!s.miss) return 'Alle Kontakte gleich beim ersten Versuch! Du hast keinen Fehler gemacht.';
  const entries = Object.entries(s.mistakes || {});
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (total !== s.miss) return 'Für diese Runde ist die Aufteilung nach Themen noch unvollständig.';
  const max = Math.max(...entries.map(([, n]) => n));
  const top = entries.filter(([, n]) => n === max).map(([name]) => name);
  return (
    (top.length === 1 ? 'Hier gab es die meisten Fehler' : 'Gleich viele Fehler in diesen Bereichen') +
    (top.length === 1 ? ' (' + max + ')' : ' (je ' + max + ')') +
    ' – ' +
    top.join(' · ') +
    '.'
  );
}

const colors = ['#ffd064', '#74ffdb', '#ff9584', '#bba8ff'];
function burst(x, y, i) {
  return `<g transform="translate(${x} ${y})" stroke="${colors[i % 4]}" stroke-linecap="round">
    <g class="spark" style="animation-delay:${i * 0.69}s">${Array.from({ length: 18 }, (_, j) => `<path transform="rotate(${j * 20})" d="M0 -19V-${j % 2 ? 40 : 54} M0 -${j % 2 ? 46 : 62}v-1" stroke-width="3"/>`).join('')}</g></g>`;
}
function guest([x, y, dx, dy], i) {
  return `<g transform="translate(${x} ${y})"><g class="guest" style="--dx:${dx}px;--dy:${dy}px;--beat:${-0.17 * i}s">
  <g class="dance" fill="none" stroke="#fff4d8" stroke-linecap="round" stroke-width="3">
   <path d="M-5 0L0 -8 5 0"/><path class="arms" d="M-8 -21L-5 -14H5L8 -21"/>
   <path stroke="${colors[i % 4]}" stroke-width="7" d="M0 -14V-8"/><circle cy="-21" r="4" fill="#ffcc99" stroke="#1b374b" stroke-width="1.5"/>
  </g></g></g>`;
}
function party(svg, mobile) {
  const [x, y] = mobile ? [250, 344] : [437, 256];
  const guests = mobile
    ? [
        [56, 363, 75, 3],
        [176, 363, -35, 1],
        [299, 343, 34, -1],
        [404, 351, 49, 6],
        [363, 343, 0, 0],
        [205, 429, 8, -40],
        [110, 541, -59, 3],
        [299, 499, 47, -5],
      ]
    : [
        [67, 223, 56, 8],
        [181, 241, -25, -7],
        [264, 266, 48, 7],
        [361, 272, 0, 0],
        [506, 230, 62, -14],
        [600, 216, 0, 0],
        [277, 369, 0, 0],
        [372, 348, 0, 0],
        [320, 351, 23, -4],
        [553, 418, 45, -15],
        [753, 243, 79, 6],
      ];
  const bursts = mobile
    ? [
        [115, 76],
        [348, 230],
        [215, 142],
        [385, 71],
        [89, 260],
      ]
    : [
        [113, 89],
        [572, 80],
        [295, 111],
        [768, 133],
        [438, 76],
      ];
  svg.insertAdjacentHTML(
    'beforeend',
    `<g class="celebration"><g transform="translate(${x} ${y})"><circle class="pulse" r="62" fill="url(#glow)"/><circle class="pulse" r="23" stroke="#ffe294" stroke-width="3" fill="none"/></g>${guests.map(guest).join('')}</g>`,
  );
  // Feuerwerk vor den Gebäuden, die Menschen bleiben auf den Straßen.
  return bursts.map(([a, b], i) => burst(a, b, i)).join('');
}

export function festival(el, s, size, bonus, restart, back) {
  const town = el.querySelector('.town');
  for (const mobile of [false, true]) {
    const cls = mobile ? 'vertical' : 'land';
    const svg = town.querySelector('.' + cls);
    const sparks = party(svg, mobile);
    town.insertAdjacentHTML(
      'beforeend',
      `<svg class="sky ${cls}" viewBox="${svg.getAttribute('viewBox')}" aria-hidden="true">${sparks}</svg>`,
    );
  }
  const footer = el.querySelector('.dispatch');
  footer.innerHTML = '<button id="results">Zur Auswertung →</button>';
  const results = () => {
    clearTimeout(timer);
    if (!town.isConnected) return;
    town.classList.add('finished');
    footer.hidden = true;
    town.insertAdjacentHTML(
      'afterend',
      `<section class="results" aria-labelledby="fest-title">
   <div><small>${back ? 'Vorschau · ' : ''}8 von 8 Orten am Netz</small><h2 id="fest-title">Lichterfest!</h2>
   <p>Alle ${size} Kontakte sind wiederhergestellt. Der Hauptgenerator versorgt wieder die ganze Stadt!</p>
   <strong>${s.miss} Fehler in der Hauptrunde</strong><p>${feedback(s)}</p>
   ${bonus ? '<p>Lust auf knifflige Zusatzaufgaben?</p><button class="go" id="extra">Zum Expertenlabor</button>' : ''}
   <button id="restart">Neu starten</button>${back ? '<button id="backPreview">Zur Vorschau</button>' : ''}</div></section>`,
    );
    if (bonus) el.querySelector('#extra').onclick = bonus;
    if (back) el.querySelector('#backPreview').onclick = back;
    el.querySelector('#restart').onclick = restart;
    el.querySelector('.results button').focus({ preventScroll: true });
  };
  const timer = setTimeout(results, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 7000);
  footer.querySelector('button').onclick = results;
  return () => clearTimeout(timer);
}
