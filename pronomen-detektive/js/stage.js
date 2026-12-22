// Die Bühne zeigt ein Bild aus Hintergrund und Figuren. Ändert sich der Zustand,
// gleiten bleibende Figuren an ihren neuen Platz, neue blenden ein, wegfallende aus.
import { W, H } from './art.js';
import { BACKGROUNDS } from './world.js';

const TIME_TAGS = {
  past: 'gestern',
  perfect: 'vorhin',
  now: 'jetzt',
  future: 'morgen',
};

const tf = (a) => `translate(${a.x}px, ${a.y}px)${a.s && a.s !== 1 ? ` scale(${a.s})` : ''}`;
const tfAttr = (a) => `translate(${a.x} ${a.y})${a.s && a.s !== 1 ? ` scale(${a.s})` : ''}`;

// Ein fertiges Bild als Text, ohne Bewegung: für Vorschaubilder
export function staticScene(bg, actors, time) {
  const sorted = [...actors].sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y));
  const body = sorted.map((a) => `<g transform="${tfAttr(a)}">${a.svg}</g>`).join('');
  return `<svg class="scene-svg still t-${time || 'none'}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="world"><g class="bg">${BACKGROUNDS[bg]()}</g>${body}</g></svg>`;
}

export class Stage {
  constructor(host, { label = '' } = {}) {
    this.host = host;
    host.classList.add('stage');
    host.innerHTML = `<svg class="scene-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><g class="world"><g class="bg"></g><g class="actors"></g></g></svg><span class="time-tag" hidden></span>`;
    this.svg = host.querySelector('svg');
    this.bgEl = host.querySelector('.bg');
    this.layer = host.querySelector('.actors');
    this.tag = host.querySelector('.time-tag');
    this.bg = null;
    this.onPick = null;
    this.svg.addEventListener('click', (e) => {
      const g = e.target.closest('[data-ref]');
      if (g && this.onPick && this.host.classList.contains('picking')) this.onPick(g.dataset.ref, g);
    });
  }

  setLabel(text) {
    this.svg.setAttribute('aria-label', text);
  }

  render(bg, actors, time, { instant = false } = {}) {
    if (bg !== this.bg) {
      this.bgEl.innerHTML = BACKGROUNDS[bg]();
      this.bg = bg;
      this.layer.innerHTML = '';
      instant = true;
    }
    this.svg.classList.toggle('instant', instant);
    for (const t of ['none', ...Object.keys(TIME_TAGS)]) this.svg.classList.toggle('t-' + t, (time || 'none') === t);
    this.tag.hidden = !time;
    this.host.dataset.time = time || '';
    if (time) {
      this.tag.textContent = TIME_TAGS[time];
      this.tag.dataset.time = time;
    }

    const old = new Map([...this.layer.children].filter((c) => !c.classList.contains('leaving')).map((c) => [c.dataset.k, c]));
    const sorted = [...actors].sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y));
    const keep = new Set();
    let prev = null;
    for (const a of sorted) {
      keep.add(a.k);
      let g = old.get(a.k);
      if (!g) {
        g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.dataset.k = a.k;
        g.innerHTML = `<g class="inner">${a.svg}</g>`;
        g.dataset.sig = a.svg;
        if (!instant) g.classList.add('entering');
        g.style.transform = tf(a);
        if (!instant) requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove('entering')));
      } else if (g.dataset.sig !== a.svg) {
        g.querySelector('.inner').innerHTML = a.svg;
        g.dataset.sig = a.svg;
      }
      g.style.transform = tf(a);
      if (a.ref) g.dataset.ref = a.ref;
      else delete g.dataset.ref;
      g.classList.toggle('refable', !!a.ref);
      // Reihenfolge nur anfassen, wenn nötig: Verschieben im DOM bricht Übergänge ab
      const want = prev ? prev.nextSibling : this.layer.firstChild;
      if (want !== g) this.layer.insertBefore(g, want);
      prev = g;
    }
    for (const [k, g] of old) {
      if (keep.has(k)) continue;
      if (instant) {
        g.remove();
        continue;
      }
      g.classList.add('leaving');
      setTimeout(() => g.remove(), 450);
    }
  }

  setPicking(on) {
    this.host.classList.toggle('picking', !!on);
  }

  mark(ref, kind) {
    this.layer.querySelectorAll('.picked-ok, .picked-bad, .picked-sel').forEach((g) => g.classList.remove('picked-ok', 'picked-bad', 'picked-sel'));
    if (!ref) return;
    this.layer.querySelectorAll(`[data-ref="${ref}"]`).forEach((g) => g.classList.add('picked-' + kind));
  }
}
