// Das Gleis mit dem Zug: Hintergrund, Schienen, Waggons und Loks, mit Rollen, Kraftprobe und Abfahrt.
import { wagon, lok, konj, sceneSvg, RAILS } from './art.js';
import { GLIEDER } from './saetze.js';
import { bild, wireBilder, draggable, sfx, wait, reduced, esc } from './util.js';

// Ein Teil des Zuges als HTML
export function unitHtml(u) {
  let inner = '';
  if (u.type === 'wagon' || u.type === 'blank') inner = wagon({ text: u.text || '', g: u.g, lamp: u.lamp ?? null, cargo: u.type === 'blank' }).svg;
  else if (u.type === 'lok') inner = lok({ text: u.text, turned: u.turned }).svg;
  else if (u.type === 'schub') inner = lok({ text: u.text, small: true }).svg;
  else if (u.type === 'doppel') inner = u.turned ? lok({ text: u.mit, small: true, turned: true }).svg + lok({ text: u.text, turned: true }).svg : lok({ text: u.text }).svg + lok({ text: u.mit, small: true }).svg;
  else if (u.type === 'zeichen') inner = `<svg class="sign" viewBox="0 0 34 104" width="34" height="104" aria-hidden="true"><rect x="15" y="40" width="4" height="56" fill="#3d3632"/><circle cx="17" cy="30" r="16" fill="#f4ecd8" stroke="#b8322a" stroke-width="4"/><text class="ztext" x="17" y="38" text-anchor="middle">${esc(u.text)}</text></svg>`;
  else if (u.type === 'konj') inner = konj(u.text).svg;
  else if (u.type === 'gap') inner = `<span class="gap-box"><span>Platz frei</span></span>`;
  const tag = u.g ? `<span class="tag" style="--c:${GLIEDER[u.g].farbe}">${esc(GLIEDER[u.g].adv ? GLIEDER[u.g].kurz : GLIEDER[u.g].kurz)}</span>` : u.tag ? `<span class="tag lok-tag">${esc(u.tag)}</span>` : '';
  const cls = ['unit', 'u-' + u.type, u.sel ? 'sel' : '', u.cls || ''].join(' ');
  const focus = u.tap ? ' tabindex="0" role="button"' : '';
  const label = u.label ? ` aria-label="${esc(u.label)}"` : '';
  return `<div class="${cls}" data-k="${esc(u.k)}"${u.drop ? ' data-drop="' + esc(u.k) + '"' : ''}${focus}${label}>${inner}${tag}</div>`;
}

// Wo im Foto die Schienenoberkante liegt (Anteil der Bildhöhe) und wo sie im Gleisfenster stehen soll
const PHOTO = {
  gleis: { rail: 0.771, at: 0.86 },
  drehscheibe: { rail: 0.838, at: 0.9 },
  halle: { rail: 0.844, at: 0.9 },
  kontrolle: { rail: 0.764, at: 0.86 },
  viadukt: { rail: 0.487, at: 0.6 },
};

export class Yard {
  constructor(host, { scene = 'gleis', extra = '', fixed = 0 } = {}) {
    this.scene = scene;
    this.fixed = fixed;
    this.host = host;
    host.classList.add('yard');
    host.innerHTML = `
      <div class="scene">${sceneSvg(scene)}${bild(scene)}</div>
      ${extra}
      <div class="leaves" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="rails">${RAILS}</div>
      <div class="train-wrap"><div class="train"></div></div>`;
    host.addEventListener('bild-loaded', (e) => {
      if (!e.target.closest('.scene')) return;
      host.classList.add('has-bild');
      this.fit();
    });
    wireBilder(host);
    this.wrap = host.querySelector('.train-wrap');
    this.train = host.querySelector('.train');
    this.s = 1;
    this.units = [];
    this.onTap = null;
    this.onDrop = null;
    this.canDrag = () => false;
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(host);
  }

  setSignal(go) {
    this.host.classList.toggle('sig-go', !!go);
  }

  scale() {
    return this.s;
  }

  fit() {
    const avail = this.wrap.clientWidth - 24;
    const nat = this.train.scrollWidth;
    if (!nat) return;
    let s = Math.min(1, avail / nat);
    const min = window.innerWidth < 600 ? 0.5 : 0.6;
    const scroll = !this.fixed && s < min;
    if (scroll) s = min;
    if (this.fixed) s = this.fixed;
    this.s = s;
    this.train.style.setProperty('--s', s.toFixed(3));
    if (!this.fixed) this.train.style.marginLeft = scroll ? '12px' : `${Math.max(12, (this.wrap.clientWidth - nat * s) / 2)}px`;
    this.wrap.classList.toggle('scroll', scroll);
    this.host.style.setProperty('--train-h', `${Math.ceil(this.train.offsetHeight * s)}px`);
    this.onPhoto();
  }

  // Mit Foto: Bildausschnitt so wählen, dass die Schienen im Bild unten liegen, und den Zug genau daraufstellen
  onPhoto() {
    const img = this.host.querySelector('.scene img.bild.loaded');
    const p = PHOTO[this.scene];
    if (!img || !p) {
      this.wrap.style.bottom = '';
      return;
    }
    const W = this.host.clientWidth;
    const H = this.host.clientHeight;
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const rh = img.naturalHeight * k;
    const top = Math.min(0, Math.max(H - rh, H * p.at - p.rail * rh));
    img.style.objectPosition = `50% ${top}px`;
    const railY = top + p.rail * rh;
    this.wrap.style.bottom = `${H - railY - 7 * this.s}px`;
    this.host.style.setProperty('--img-top', `${top}px`);
    this.host.style.setProperty('--img-h', `${rh}px`);
  }

  rect(k) {
    return this.train.querySelector(`[data-k="${CSS.escape(k)}"]`)?.getBoundingClientRect();
  }
  el(k) {
    return this.train.querySelector(`[data-k="${CSS.escape(k)}"]`);
  }

  // Neu zeichnen. Bleibende Teile rollen an ihren neuen Platz.
  set(units, { animate = true } = {}) {
    const before = new Map();
    if (animate) this.train.querySelectorAll('.unit').forEach((el) => before.set(el.dataset.k, el.getBoundingClientRect()));
    this.units = units;
    if (!animate) {
      this.train.style.transition = '';
      this.train.style.transform = '';
    }
    this.train.innerHTML = units.map(unitHtml).join('');
    this.fit();
    this.train.querySelectorAll('.unit').forEach((el) => {
      const u = units.find((x) => x.k === el.dataset.k);
      if (u?.drag || u?.tap)
        draggable(el, {
          scale: () => this.s,
          enabled: () => !!(u.drag || u.tap),
          onTap: () => this.onTap?.(u.k, el),
          onDrop: (under, e) => (u.drag ? this.onDrop?.(u.k, under?.closest?.('[data-drop]')?.dataset.drop || null, e) : null),
        });
    });
    if (!animate || reduced()) return;
    let moved = false;
    this.train.querySelectorAll('.unit').forEach((el) => {
      const old = before.get(el.dataset.k);
      if (!old) {
        el.classList.add('enter');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('enter')));
        return;
      }
      const now = el.getBoundingClientRect();
      const dx = (old.left - now.left) / this.s;
      const dy = (old.top - now.top) / this.s;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      moved = true;
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          el.style.transition = '';
          el.style.transform = '';
        }),
      );
    });
    if (moved) {
      sfx.clack();
      this.host.classList.add('rolling');
      clearTimeout(this.rollT);
      this.rollT = setTimeout(() => this.host.classList.remove('rolling'), 760);
    }
  }

  // Die Lok schafft es nicht: Räder drehen durch, Funken, Dampf, die Waggons ruckeln
  async strain(frontKeys = []) {
    frontKeys.forEach((k) => this.el(k)?.classList.add('jitter'));
    this.host.classList.add('strain');
    sfx.hiss();
    sfx.screech();
    await wait(1700);
    this.host.classList.remove('strain');
    frontKeys.forEach((k) => this.el(k)?.classList.remove('jitter'));
  }

  shake(k) {
    const el = this.el(k);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    sfx.no();
  }

  wobble(k, on = true) {
    this.el(k)?.classList.toggle('wobble', on);
  }

  // Pfeifen und kurz anrucken
  async toot() {
    this.host.classList.add('puff');
    sfx.whistle();
    await wait(900);
    this.host.classList.remove('puff');
  }

  // Der Zug fährt aus dem Bild. dir -1 = nach links, 1 = nach rechts
  async depart(dir = -1) {
    sfx.whistle();
    this.host.classList.add('puff', 'rolling');
    await wait(350);
    const dist = this.wrap.clientWidth + this.train.scrollWidth * this.s + 40;
    this.train.style.transition = 'transform 2200ms cubic-bezier(0.55, 0, 0.75, 0.5)';
    this.train.style.transform = `translateX(${(dir * dist) / this.s}px)`;
    await wait(2250);
    this.host.classList.remove('puff', 'rolling');
  }

  // Der Zug rollt von rechts herein
  async arrive(units) {
    this.set(units, { animate: false });
    if (reduced()) return;
    const dist = this.wrap.clientWidth;
    this.train.style.transition = 'none';
    this.train.style.transform = `translateX(${dist / this.s}px)`;
    void this.train.offsetWidth;
    this.host.classList.add('rolling');
    sfx.clack();
    this.train.style.transition = 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)';
    this.train.style.transform = '';
    await wait(1400);
    this.train.style.transition = '';
    this.host.classList.remove('rolling');
  }

  // Lackieren: Sprühnebel in der Farbe, dann neue Farbe
  async spray(k, color) {
    const el = this.el(k);
    if (!el) return;
    const cloud = document.createElement('span');
    cloud.className = 'spray';
    cloud.style.setProperty('--c', color);
    el.append(cloud);
    sfx.spray();
    await wait(800);
  }

  destroy() {
    this.ro.disconnect();
  }
}

// Lampen-Checkliste unter dem Zug
export function checklist(items) {
  return `<ul class="checklist">${items.map((it) => `<li class="${it.on ? 'on' : ''}"><span class="lamp-dot"></span><span>${esc(it.text)}</span></li>`).join('')}</ul>`;
}
