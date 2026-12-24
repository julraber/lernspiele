// Das Zahnradwerk als Baustein: Stockwerk 4 und die Werkstatt benutzen es.
// Räder lassen sich ziehen oder antippen, die Reihenfolge ist frei.
import * as M from './mathe.js';
import { zahnradSvg, RADGROESSE } from './grafik.js';
import { icon, warte } from './ui.js';

const f1 = (x) => Math.round(x * 10) / 10;
const G = 1.45; // Räder an der Achse größer als in der Kiste

export function maschineHtml() {
  return `<div class="maschine" data-maschine>
    <div class="maschine-tuer" data-tuer>
      <div class="maschine-platte">
        <span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span>
        <div class="anzeige gross" aria-live="polite"><span class="anzeige-zahl" data-zahl></span></div>
        <div class="achsen" data-achsen aria-label="Eingesetzte Räder"></div>
        <p class="ablage-hinweis" data-hinweis>${icon('hand', 16)} Rad hierher ziehen oder in der Kiste antippen</p>
      </div>
    </div>
    <div class="maschine-ergebnis" data-ergebnis aria-live="polite"></div>
  </div>
  <div class="radkiste" role="group" aria-label="Radkiste">
    <p class="radkiste-titel">Radkiste</p>
    <div class="radkiste-raeder" data-kiste>
      ${[...M.RAEDER, ...M.BLENDER].map((w) => `<button type="button" class="kisten-rad" data-rad="${w}" aria-label="Zahnrad ${w}">${zahnradSvg(w)}</button>`).join('')}
    </div>
  </div>`;
}

// opt: { zahl, eingesetzt, onRad(rad, ergebnis), onFertig(zerlegung), raeder }
export function maschine(root, opt) {
  const el = root.querySelector('[data-maschine]');
  const zahlEl = el.querySelector('[data-zahl]');
  const achsen = el.querySelector('[data-achsen]');
  const hinweis = el.querySelector('[data-hinweis]');
  const ergebnis = el.querySelector('[data-ergebnis]');
  let zahl = opt.zahl;
  let eingesetzt = (opt.eingesetzt || []).slice();
  let rest = eingesetzt.reduce((r, p) => r / p, zahl);
  let drehung = 0;
  let gesperrt = false;
  let tween = 0;

  function zahlZeigen(von, bis) {
    cancelAnimationFrame(tween);
    if (von === bis || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { zahlEl.textContent = bis; return; }
    const t0 = performance.now();
    const schritt = (t) => {
      const k = Math.min(1, (t - t0) / 500);
      const e = 1 - (1 - k) ** 3;
      zahlEl.textContent = Math.round(von + (bis - von) * e);
      if (k < 1) tween = requestAnimationFrame(schritt);
    };
    tween = requestAnimationFrame(schritt);
  }

  function achsenZeichnen(neu) {
    // Mittelpunkte so, dass die Zähne ineinandergreifen
    const xs = [];
    let x = 0;
    eingesetzt.forEach((p, i) => {
      if (i > 0) x += (RADGROESSE[eingesetzt[i - 1]] + RADGROESSE[p]) * 0.92 * G;
      xs.push(x);
    });
    const spanne = x;
    const teile = eingesetzt.map((p, i) => {
      const r = RADGROESSE[p];
      const y = i % 2 ? 14 : -8;
      const richtung = i % 2 ? -1 : 1;
      const grad = f1((drehung * richtung * 30) / (8 + p));
      return `<span class="achse-rad${neu && i === eingesetzt.length - 1 ? ' neu' : ''}" style="--x:${f1(xs[i] - spanne / 2)}px;--y:${y}px;--d:${grad}deg;width:${f1(r * 2.76 * G)}px;height:${f1(r * 2.76 * G)}px">${zahnradSvg(p)}</span>`;
    });
    const gesamt = spanne + 2 * 44 * 1.38 * G;
    const platz = Math.max(200, achsen.clientWidth - 16);
    achsen.style.setProperty('--skala', String(Math.min(1, f1((platz / gesamt) * 100) / 100)));
    achsen.innerHTML = `<div class="achsen-innen">${teile.join('')}</div>`;
    achsen.setAttribute('aria-label', eingesetzt.length ? `Eingesetzte Räder: ${eingesetzt.join(', ')}` : 'Noch keine Räder eingesetzt');
    hinweis.hidden = eingesetzt.length > 0;
  }

  function fertigZeigen(sofort) {
    const z = M.primfaktoren(zahl);
    el.classList.add('offen');
    ergebnis.innerHTML = `<p class="ergebnis-zeile"><span class="sym sym-ok">${icon('haken', 16)}</span><span>${zahl} = ${M.mal(z)}</span></p>`;
    if (sofort) el.classList.add('ohne-bewegung');
  }

  function zuruecksetzen(neueZahl, neuEingesetzt = []) {
    zahl = neueZahl;
    eingesetzt = neuEingesetzt.slice();
    rest = eingesetzt.reduce((r, p) => r / p, zahl);
    gesperrt = false;
    el.classList.remove('offen', 'ohne-bewegung', 'wackeln');
    ergebnis.innerHTML = '';
    zahlEl.textContent = rest;
    achsenZeichnen(false);
    if (rest === 1) fertigZeigen(true);
  }

  async function einsetzen(rad) {
    if (gesperrt || rest === 1) return;
    const erg = M.pruefeRad4(rest, rad);
    if (!erg.richtig) {
      el.classList.remove('wackeln');
      void el.offsetWidth;
      el.classList.add('wackeln');
      opt.onRad?.(rad, erg, rest);
      return;
    }
    const vorher = rest;
    rest = erg.neu;
    eingesetzt.push(rad);
    drehung++;
    achsenZeichnen(true);
    zahlZeigen(vorher, rest);
    opt.onRad?.(rad, erg, vorher);
    if (rest === 1) {
      gesperrt = true;
      await warte(650);
      if (!el.isConnected) return;
      fertigZeigen(false);
      opt.onFertig?.(M.primfaktoren(zahl));
    }
  }

  // Ziehen mit Maus, Stift oder Finger. Ohne Bewegung zählt es als Antippen.
  let zug = null;
  function runter(e) {
    const b = e.target.closest('.kisten-rad');
    if (!b || e.button > 0) return;
    zug = { b, x: e.clientX, y: e.clientY, geist: null, id: e.pointerId };
  }
  function bewegen(e) {
    if (!zug || e.pointerId !== zug.id) return;
    const dx = e.clientX - zug.x;
    const dy = e.clientY - zug.y;
    if (!zug.geist && Math.hypot(dx, dy) > 8) {
      zug.geist = zug.b.cloneNode(true);
      zug.geist.className = 'kisten-rad geist';
      zug.geist.removeAttribute('data-rad');
      document.body.appendChild(zug.geist);
      zug.b.classList.add('gezogen');
      try { zug.b.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    }
    if (zug.geist) {
      e.preventDefault();
      const r = zug.b.getBoundingClientRect();
      zug.geist.style.left = `${e.clientX - r.width / 2}px`;
      zug.geist.style.top = `${e.clientY - r.height / 2}px`;
      const ziel = el.getBoundingClientRect();
      const drueber = e.clientX > ziel.left && e.clientX < ziel.right && e.clientY > ziel.top && e.clientY < ziel.bottom;
      el.classList.toggle('ziel', drueber);
    }
  }
  function hoch(e) {
    if (!zug || e.pointerId !== zug.id) return;
    const z = zug;
    zug = null;
    if (z.geist) {
      z.geist.remove();
      z.b.classList.remove('gezogen');
      const drin = el.classList.contains('ziel');
      el.classList.remove('ziel');
      z.b.dataset.gezogen = '1';
      if (drin) einsetzen(Number(z.b.dataset.rad));
    }
  }
  const kiste = root.querySelector('[data-kiste]');
  kiste.addEventListener('pointerdown', runter);
  window.addEventListener('pointermove', bewegen, { passive: false });
  window.addEventListener('pointerup', hoch);
  window.addEventListener('pointercancel', hoch);
  kiste.addEventListener('click', (e) => {
    const b = e.target.closest('.kisten-rad');
    if (!b) return;
    if (b.dataset.gezogen) { delete b.dataset.gezogen; return; }
    einsetzen(Number(b.dataset.rad));
  });

  zuruecksetzen(zahl, eingesetzt);

  return {
    zuruecksetzen,
    get eingesetzt() { return eingesetzt.slice(); },
    get rest() { return rest; },
    aufraeumen() {
      window.removeEventListener('pointermove', bewegen);
      window.removeEventListener('pointerup', hoch);
      window.removeEventListener('pointercancel', hoch);
      cancelAnimationFrame(tween);
    },
  };
}
