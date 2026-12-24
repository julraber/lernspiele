// Kleine Bausteine: Texte maskieren, Zahlen formatieren, die beiden gleich großen Anzeigen, Ansagen für Screenreader.
import { BEREICHE, FAIRNESS_MAX } from './inhalte.js';
import { icon } from './grafik.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const zahl = (n) => Number(n).toLocaleString('de-DE');
export const vorzeichen = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + zahl(Math.abs(n));
export const accountName = (st) => (st.account ? '@' + st.account.name.join('') : '');

// Zuletzt angezeigte Werte, damit sich die Zahlen beim nächsten Zeichnen hochzählen
let zuletzt = { follower: null, fairness: null };

/* Follower und Fairness, nebeneinander und gleich groß.
   heute: Veränderung der Follower am aktuellen Tag oder null */
export function anzeigen(r, { heute = null, fairHeute = null } = {}) {
  const vonF = zuletzt.follower ?? r.follower;
  const vonS = zuletzt.fairness ?? r.summe;
  zuletzt = { follower: r.follower, fairness: r.summe };
  const teile = Object.entries(BEREICHE).map(([k, b]) => {
    const w = r.fairness[k];
    return `<span class="teil" title="${b.name}: ${w} von ${b.max}"><span class="teil-name">${b.name}</span><span class="teil-spur" aria-hidden="true">${Array.from({ length: b.max }, (_, i) => `<span class="${i < w ? 'an' : ''}"></span>`).join('')}</span></span>`;
  }).join('');
  return `<div class="anzeigen" role="group" aria-label="Deine Zahlen">
    <div class="anzeige anzeige-follower">
      <p class="anzeige-titel">${icon('follower', 16)}Follower</p>
      <p class="anzeige-zahl"><span class="zaehler" data-von="${vonF}" data-bis="${r.follower}">${zahl(r.follower)}</span></p>
      <p class="anzeige-unter">${heute === null ? 'Was dir Reichweite bringt' : `${vorzeichen(heute)} heute`}</p>
    </div>
    <div class="anzeige anzeige-fairness">
      <p class="anzeige-titel">${icon('kompass', 16)}Fairness</p>
      <p class="anzeige-zahl"><span class="zaehler" data-von="${vonS}" data-bis="${r.summe}">${r.summe}</span><span class="anzeige-max"> von ${FAIRNESS_MAX}</span></p>
      <div class="teile">${teile}</div>
      ${fairHeute === null ? '' : `<p class="nur-vorlesen">${fairHeute} Fairness-Punkte heute</p>`}
    </div>
  </div>`;
}

// Zahlen kurz hochzählen lassen (nicht bei reduzierter Bewegung)
export function zaehlerStarten(root) {
  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('.zaehler').forEach((el) => {
    const von = Number(el.dataset.von);
    const bis = Number(el.dataset.bis);
    if (ruhig || von === bis) return;
    const start = performance.now();
    const dauer = 700;
    const schritt = (t) => {
      const p = Math.min(1, (t - start) / dauer);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = zahl(Math.round(von + (bis - von) * e));
      if (p < 1) requestAnimationFrame(schritt);
    };
    el.classList.add(bis > von ? 'steigt' : 'faellt');
    requestAnimationFrame(schritt);
    setTimeout(() => el.classList.remove('steigt', 'faellt'), 1200);
  });
}

export function ansage(text) {
  const el = document.getElementById('ansage');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = text; }, 30);
}
