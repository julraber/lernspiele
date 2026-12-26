// Gemeinsame Bausteine der Oberfläche: Symbole, Brüche in HTML, Zahlenfelder, Kunigundes Sprechblase.
import { kunigunde, svg } from './grafik.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Linien-Symbole im Stil von Lucide
const PFADE = {
  haken: '<path d="M20 6 9 17l-5-5"/>',
  kreuz: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  weiter: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  lampe: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  bericht: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4"/><path d="M10 17h4"/>',
  labor: '<path d="M10 2v7.5a2 2 0 0 1-.2.9L4.7 20.6A1 1 0 0 0 5.6 22h12.8a1 1 0 0 0 .9-1.4L14.2 10.4a2 2 0 0 1-.2-.9V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  stift: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6 3 20l1.4-4.4Z"/>',
  loeschen: '<path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6"/><path d="m12 9 6 6"/>',
  stempel: '<path d="M5 22h14"/><path d="M19.3 13.7A2.5 2.5 0 0 0 17.5 13H15c-.6 0-1-.4-1-1V9.5c0-1 .5-1.7 1-2.5a4 4 0 0 0 .5-2 3.5 3.5 0 0 0-7 0c0 .9.2 1.4.5 2 .5.8 1 1.5 1 2.5V12c0 .6-.4 1-1 1H6.5A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.7-.3-1.3-.7-1.8Z"/>',
};
export const icon = (name, g = 18) => `<svg class="ic" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name] || ''}</svg>`;

export const RUHIG = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Brüche in Texten

export const bruch = (z, n, kl = '') => `<span class="bruch ${kl}"><span class="nur-vorlesen">${z}/${n}</span><span class="bruch-bild" aria-hidden="true"><span>${z}</span><span>${n}</span></span></span>`;
export const mitBruch = (text) => esc(text).replace(/(\d+)\/(\d+)/g, (_, z, n) => bruch(z, n));

// ---------- Zahlenfelder. Auf Touchgeräten ersetzt der eigene Ziffernblock die Bildschirmtastatur.

const TOUCH = () => window.matchMedia?.('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0;
export const feld = (name, label, max = 3) => `<input class="feld" type="text" name="${name}" aria-label="${esc(label)}" inputmode="${TOUCH() ? 'none' : 'numeric'}" autocomplete="off" maxlength="${max}">`;
export const bruchFeld = (a, b, was, nenner = null) => `<span class="bruch-feld" role="group" aria-label="${esc(was)}">${feld(a, `${was}, Zähler`)}<span class="strich"></span>${nenner === null ? feld(b, `${was}, Nenner`) : `<span class="fest">${nenner}</span>`}</span>`;
export const ziffern = () => (TOUCH() ? `<div class="ziffern" role="group" aria-label="Ziffernblock">${[1, 2, 3, 4, 5, 'x', 6, 7, 8, 9, 0, 'w'].map((z) => `<button type="button" class="ziffer" data-z="${z}"${z === 'x' ? ' aria-label="Löschen"' : z === 'w' ? ' aria-label="Nächstes Feld"' : ''}>${z === 'x' ? icon('loeschen') : z === 'w' ? icon('weiter') : z}</button>`).join('')}</div>` : '');
export function lies(form, name) {
  const w = form.querySelector(`[name="${name}"]`)?.value ?? '';
  return /^\d+$/.test(w) ? Number(w) : null;
}
// Einmal je Formular-Behälter aufrufen
export function felderBinden(el) {
  let letztes = null;
  const alle = () => [...el.querySelectorAll('.feld:not(:disabled)')];
  el.addEventListener('focusin', (e) => { if (e.target.classList.contains('feld')) letztes = e.target; });
  el.addEventListener('input', (e) => { if (e.target.classList.contains('feld')) { e.target.value = e.target.value.replace(/\D/g, ''); e.target.classList.remove('falsch'); } });
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.ziffer')) e.preventDefault(); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.ziffer');
    if (!b) return;
    const l = alle();
    const f = letztes?.isConnected && !letztes.disabled ? letztes : l.find((x) => !x.value) || l[0];
    if (!f) return;
    if (b.dataset.z === 'w') { l[(l.indexOf(f) + 1) % l.length].focus({ preventScroll: true }); return; }
    f.value = b.dataset.z === 'x' ? f.value.slice(0, -1) : (f.value + b.dataset.z).slice(0, f.maxLength);
    f.focus({ preventScroll: true });
    f.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

// ---------- Kunigunde mit Sprechblase

export function sprecherin(el) {
  el.innerHTML = '<div class="ku-bild" aria-hidden="true"></div><div class="blase" aria-live="polite"><p class="blase-name">Kunigunde</p><p class="blase-text"></p></div>';
  const [bild, blase] = el.children;
  let jetzt = '';
  // art: info, ok, bad
  return (text, art = 'info', haltung = { info: 'erklaert', ok: 'freut', bad: 'warnt' }[art]) => {
    if (haltung !== jetzt) { jetzt = haltung; bild.innerHTML = svg(haltung === 'duckt' ? '-10 78 490 334' : '-10 0 490 334', kunigunde(haltung)); }
    blase.className = `blase blase-${art}`;
    blase.lastElementChild.innerHTML = (art === 'ok' ? `${icon('haken')}<span class="nur-vorlesen">Richtig. </span>` : art === 'bad' ? `${icon('kreuz')}<span class="nur-vorlesen">Noch nicht. </span>` : '') + `<span>${mitBruch(text)}</span>`;
  };
}

// ---------- Anschauung

const FUELL = ['#9a4fdc', '#3aa6dc', '#ff9838'];
// Ein Liter als Streifen aus N Teilen, die Zutaten nebeneinander
export function literStreifen(teile, N) {
  const sm = teile.reduce((a, b) => a + b, 0);
  const lang = Math.max(N, sm);
  const w = 312 / lang;
  let x = 4; let a = '';
  teile.forEach((t, i) => { a += `<rect x="${x}" y="6" width="${t * w}" height="28" fill="${FUELL[i % 3]}"/>`; x += t * w; });
  if (lang <= 80) for (let i = 1; i < lang; i++) a += `<path d="M${4 + i * w} 6V34" stroke="#2a1a17" stroke-opacity=".55" stroke-width="1"/>`;
  const e = 4 + N * w;
  return `<svg class="streifen" viewBox="0 0 320 56" role="img" aria-label="${teile.join(' plus ')} von ${N} Teilen eines Liters"><rect x="4" y="6" width="${N * w}" height="28" fill="#fffaf0"/>${a}<rect x="4" y="6" width="${N * w}" height="28" fill="none" stroke="#2a1a17" stroke-width="2"/><path d="M${e} 2V40" stroke="#7d1f12" stroke-width="3"/><text x="4" y="52" font-size="13">0</text><text x="${Math.min(e, 316)}" y="52" font-size="13" text-anchor="end">1 Liter</text></svg>`;
}
export const reihe = (n, bis) => Array.from({ length: Math.max(3, Math.ceil(bis / n)) }, (_, i) => n * (i + 1));
