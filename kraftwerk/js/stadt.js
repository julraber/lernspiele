import { landscape, sites, portrait } from './plan.js';
export const places = [
  [
    'Bahnhof',
    'Der letzte Zug steht vor dem roten Signal. Im Gepäckwagen liegen die Laternen für den Hafen.',
    'Der Zug rollt ein! Die Laternen sind am Hafen angekommen.',
  ],
  [
    'Werkstatt',
    'Die Mechanikerin muss ein Zahnrad für das Riesenrad fräsen. Ihre Maschine steht still.',
    'Das neue Zahnrad passt. Jetzt fehlt dem Riesenrad nur noch Strom.',
  ],
  [
    'Bäckerei',
    'Im Ofen warten acht Bleche voller Sterne aus Hefeteig.',
    'Die ersten Zimtsterne duften. Das Café kann seine Türen öffnen.',
  ],
  [
    'Funkhaus',
    'Die Band braucht ein Funksignal, damit alle gleichzeitig mit dem ersten Lied beginnen.',
    'Der Soundcheck ist zu hören. Die Band wartet auf das Bühnenlicht.',
  ],
  [
    'Hafen',
    'Die Laternen sind da. Schalte das Leuchtfeuer ein, damit die Festboote den Weg finden.',
    'Die Boote ziehen goldene Spuren durch das Wasser.',
  ],
  [
    'Riesenrad',
    'Das Zahnrad sitzt. Jetzt muss der Motor die Gondeln über die Dächer heben.',
    'Von ganz oben sieht man schon das nächste Licht angehen.',
  ],
  [
    'Café',
    'Die Sterne sind fertig. Doch wie sollen die Gäste im Dunkeln die Speisekarte lesen?',
    'Die Lichterketten gehen an und die Gäste rücken zusammen.',
  ],
  [
    'Bühne',
    'Die Band ist bereit. Alle warten auf den ersten Lichtkegel.',
    'Der Vorhang hebt sich und das Publikum klatscht im Takt.',
  ],
];
import { art } from './bauten.js';
export function city(s, go, win) {
  const el = document.querySelector('#city');
  const n = s.lights.length;
  el.innerHTML = `<div class="night"><small>Konjunktiv-Kraftwerk · ${n} von 8 Orten</small><h1>${n === 8 ? 'Das Lichterfest beginnt!' : n ? 'Wo fehlt noch Strom?' : 'Stromausfall in Lichterstadt!'}</h1>
 <p>${n === 8 ? 'Das Riesenrad dreht sich, die Band spielt und die Boote leuchten. Du hast das Fest gerettet!' : n ? 'Wähle einen Ort mit Blitz. Jeder Anschluss bringt mehr Licht in die Stadt.' : 'Gleich beginnt das Lichterfest. Ein Sturm hat alle Leitungen verdreht. Du übernimmst das Kraftwerk. Wo schaltest du zuerst den Strom ein?'}</p>
 <div class="atlas"><div class="town">${landscape(s.lights)}${places
   .map(([name], i) => {
     const on = s.lights.includes(i),
       locked = i >= 4 && !s.lights.includes(i - 4);
     const [x, y] = sites[i];
     const [px, py] = portrait[i];
     const state = on
       ? 'versorgt'
       : locked
         ? 'Zuerst ' + places[i - 4][0] + ' anschließen'
         : 'Auftrag auswählen';
     return `<button style="--x:${x / 9}%;--y:${y / 5.1}%;--px:${px / 5}%;--py:${py / 7}%" data-place="${i}" title="${state}" aria-label="${name}, ${state}" class="${on ? 'power' : ''}" ${locked || on ? 'disabled' : ''}><svg viewBox="0 0 120 108" aria-hidden="true">${i === 4 ? '' : '<ellipse cx="60" cy="97" rx="57" ry="9" stroke="none" fill="#122e3c88"/>'}${art[i]}</svg><b>${on ? '✓ ' : locked ? '🔒 ' : '⚡ '}${name}</b></button>`;
   })
   .join(
     '',
   )}</div></div></div><div class="dispatch">${win != null ? '<strong>⚡ ' + places[win][0] + ' am Netz!</strong> ' + places[win][2] : ''}
 ${n === 8 ? '<button class="go" id="finale">Zum Fest →</button>' : '<div id="mission" aria-live="polite"><p>Tippe auf ein Gebäude mit Blitz. Lade den Generator mit Sprachaufgaben zum Indikativ und zu beiden Konjunktiven. Drehe dann die Leitungen, bis der Strom fließt.</p></div>'}</div>`;
  for (const btn of el.querySelectorAll('.town button:disabled:not(.power)')) {
    btn.disabled = false;
    btn.classList.add('locked');
    btn.onclick = () => {
      el.querySelector('#mission').textContent = btn.title + '. Dann kannst du diesen Ort versorgen.';
    };
  }
  if (n === 8) {
    el.querySelector('#finale').onclick = () => go(null);
    return;
  }
  for (const btn of el.querySelectorAll('[data-place]:enabled:not(.locked)')) {
    btn.onclick = () => {
      const i = +btn.dataset.place;
      el.querySelectorAll('[data-place]').forEach((x) => x.classList.toggle('selected', x === btn));
      const box = el.querySelector('#mission');
      box.innerHTML =
        '<p><b>' +
        places[i][0] +
        '</b> · ' +
        places[i][1] +
        '</p><button class="go">Generator starten →</button>';
      box.querySelector('button').onclick = () => go(i);
      box.querySelector('button').focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest' });
    };
  }
}
