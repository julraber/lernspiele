// Follower-Kurve über sieben Tage: eine Stufe pro Sprung, jeder Sprung ist ein Knopf.
// Linien und Raster zeichnet ein SVG, Beschriftungen und Punkte sind HTML,
// damit Text und Tippflächen auf jedem Bildschirm gleich groß bleiben.
import { zahl, vorzeichen, esc } from './ui.js';

const TAGE = 7;

// Punkte eines Verlaufs: x in Tagen (0 bis 7), y in Followern
export function punkte(r) {
  const liste = [];
  for (let n = 1; n <= TAGE; n++) {
    const evs = r.ereignisse.filter((e) => e.tag === n);
    evs.forEach((ev, i) => liste.push({ x: n - 1 + (i + 1) / (evs.length + 1), y: ev.stand, ev }));
  }
  return liste;
}

// Wo die Linie endet: am Ende des letzten Tages, an dem etwas passiert ist
function endeX(r) {
  const tage = r.ereignisse.map((e) => e.tag);
  if (r.tage.length) tage.push(r.tage[r.tage.length - 1].tag);
  return tage.length ? Math.max(...tage) : 0;
}

function skala(max) {
  const schritt = [100, 200, 250, 500, 1000].find((s) => Math.ceil(max / s) <= 4) || 1000;
  const oben = Math.max(schritt, Math.ceil(max / schritt) * schritt);
  return { oben, schritt };
}

const px = (x) => (x / TAGE) * 700;
const prozentX = (x) => (x / TAGE) * 100;

/*
  laeufe: [{ r, name, art: 'haupt' | 'vergleich', interaktiv, kurz(ev) }]
  aktiv: Index des gewählten Punkts im interaktiven Verlauf
*/
export function verlaufHtml({ laeufe, aktiv = null, endLabels = false, titel = 'Follower-Verlauf' }) {
  const alle = laeufe.flatMap((l) => l.r.ereignisse.map((e) => e.stand));
  const { oben, schritt } = skala(Math.max(100, ...alle));
  const py = (y) => 100 - (y / oben) * 100;

  let raster = '';
  let yLabels = '';
  for (let w = 0; w <= oben; w += schritt) {
    raster += `<line x1="0" x2="700" y1="${py(w)}" y2="${py(w)}" class="${w === 0 ? 'grundlinie' : ''}"/>`;
    yLabels += `<span class="verlauf-y" style="top:${py(w)}%">${zahl(w)}</span>`;
  }
  let xLabels = '';
  for (let n = 1; n <= TAGE; n++) xLabels += `<span class="verlauf-x" style="left:${prozentX(n - 0.5)}%">Tag ${n}</span>`;
  // feine Trennlinien zwischen den Tagen
  let trenner = '';
  for (let n = 1; n < TAGE; n++) trenner += `<line x1="${px(n)}" x2="${px(n)}" y1="0" y2="100"/>`;

  let linien = '';
  let knoepfe = '';
  let enden = [];
  laeufe.forEach((l) => {
    const pk = punkte(l.r);
    let d = `M0 ${py(0)}`;
    pk.forEach((p) => { d += ` H${px(p.x).toFixed(1)} V${py(p.y).toFixed(2)}`; });
    const ex = endeX(l.r);
    d += ` H${px(ex).toFixed(1)}`;
    linien += `<path d="${d}" class="linie ${l.art}" vector-effect="non-scaling-stroke"/>`;
    enden.push({ y: l.r.follower, top: py(l.r.follower), left: prozentX(ex), name: l.name, art: l.art });
    if (l.interaktiv) {
      knoepfe += pk.map((p, i) => {
        const art = p.ev.delta > 0 ? 'plus' : p.ev.delta < 0 ? 'minus' : 'null';
        const tip = `${l.kurz(p.ev)}: ${vorzeichen(p.ev.delta)}`;
        return `<button type="button" class="punkt ${art} ${l.art}" data-punkt="${i}" aria-pressed="${i === aktiv}" style="left:${prozentX(p.x)}%;top:${py(p.y)}%" aria-label="Tag ${p.ev.tag}, ${esc(tip)} Follower" data-tip="${esc(tip)}"><span></span></button>`;
      }).join('');
    }
  });

  let endHtml = '';
  if (endLabels) {
    // Beschriftungen am Linienende, die sich nicht überdecken
    enden.sort((a, b) => a.top - b.top);
    for (let i = 1; i < enden.length; i++) if (enden[i].top - enden[i - 1].top < 12) enden[i].top = enden[i - 1].top + 12;
    endHtml = enden.map((e) => `<span class="verlauf-ende ${e.art}" style="top:${e.top}%">${zahl(e.y)}</span>`).join('');
  }

  return `<div class="verlauf${endLabels ? ' mit-enden' : ''}" role="group" aria-label="${esc(titel)}">
    <div class="verlauf-plot">
      <svg class="verlauf-svg" viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g class="trenner">${trenner}</g>
        <g class="raster">${raster}</g>
        ${linien}
      </svg>
      ${yLabels}${xLabels}${endHtml}${knoepfe}
    </div>
  </div>`;
}

// Pfeiltasten zwischen den Punkten, Klick wählt einen Punkt
export function verlaufBedienen(root, waehlen) {
  const knoepfe = [...root.querySelectorAll('.punkt')];
  knoepfe.forEach((b, i) => {
    b.addEventListener('click', () => waehlen(i, false));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const j = Math.max(0, Math.min(knoepfe.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
        waehlen(j, true);
      }
    });
  });
}
