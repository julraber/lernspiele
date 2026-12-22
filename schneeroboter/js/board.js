// Das Spielfeld als SVG: Kacheln, Tannen, Pakete, Station, Roboter und Spur im Schnee.
import { DIRS } from './engine.js';

export const C = 64;
const NS = 'http://www.w3.org/2000/svg';
const k = (x, y) => x + ',' + y;

export const ART = {
  tree: `
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(19,32,51,.14)"/>
    <rect x="29" y="47" width="6" height="9" rx="1.5" fill="#7a5134"/>
    <polygon points="32,27 55,50 9,50" fill="#2b6449"/>
    <polygon points="32,17 50,39 14,39" fill="#337555"/>
    <polygon points="32,7 45,27 19,27" fill="#3d8762"/>
    <polygon points="32,7 37.5,15.5 26.5,15.5" fill="#fff"/>
    <path d="M17 38.5 l5 -2.5 l4 2.5 M38 38.5 l4 -2.5 l5 2.5 M13 49.5 l5 -2.5 l4 2.5 M42 49.5 l5 -2.5 l4 2.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  package: `
    <ellipse cx="32" cy="52" rx="15" ry="4" fill="rgba(19,32,51,.16)"/>
    <rect x="18" y="26" width="28" height="24" rx="3" fill="#cf3d36"/>
    <rect x="16" y="20" width="32" height="9" rx="3" fill="#e2514a"/>
    <rect x="29" y="20" width="6" height="30" fill="#f3c34d"/>
    <ellipse cx="26.5" cy="16.5" rx="6" ry="3.6" transform="rotate(-20 26.5 16.5)" fill="none" stroke="#f3c34d" stroke-width="3"/>
    <ellipse cx="37.5" cy="16.5" rx="6" ry="3.6" transform="rotate(20 37.5 16.5)" fill="none" stroke="#f3c34d" stroke-width="3"/>
    <circle cx="32" cy="19.5" r="3" fill="#e9b23a"/>`,
  station: `
    <ellipse cx="32" cy="55" rx="23" ry="4" fill="rgba(19,32,51,.14)"/>
    <rect x="13" y="28" width="38" height="26" rx="1.5" fill="#b8794b"/>
    <path d="M13 35h38M13 42h38M13 49h38" stroke="#a0643b" stroke-width="1.4"/>
    <rect x="28" y="39" width="10" height="15" rx="1.5" fill="#5b3a24"/>
    <rect x="17" y="34" width="8" height="7" rx="1" fill="#ffd66b" stroke="#5b3a24" stroke-width="1.5"/>
    <polygon points="8,31 32,11 56,31" fill="#8f2f2f"/>
    <path d="M8 31 L32 11 L56 31 L51 31 L32 16 L13 31 Z" fill="#fff"/>
    <line x1="48" y1="3" x2="48" y2="20" stroke="#6b4a33" stroke-width="2" stroke-linecap="round"/>
    <polygon points="48,3.5 58,7 48,10.5" fill="#2a5bd7"/>`,
};

export function robotArt(scarf = '#f08a24', tail = '#d9731a') {
  return `
    <ellipse cx="32" cy="55" rx="17" ry="4" fill="rgba(19,32,51,.18)"/>
    <rect x="14" y="44" width="36" height="11" rx="5.5" fill="#2c3645"/>
    <circle cx="21" cy="49.5" r="2.6" fill="#556275"/><circle cx="32" cy="49.5" r="2.6" fill="#556275"/><circle cx="43" cy="49.5" r="2.6" fill="#556275"/>
    <rect x="16" y="27" width="32" height="20" rx="7" fill="#f4f7fb" stroke="#b9c4d2" stroke-width="1.5"/>
    <rect x="26" y="35" width="12" height="6" rx="2" fill="#dfe6ef"/>
    <line x1="32" y1="10" x2="32" y2="4.5" stroke="#8b97a7" stroke-width="2" stroke-linecap="round"/>
    <circle cx="32" cy="4.5" r="2.8" fill="#e0453a"/>
    <rect x="17" y="9" width="30" height="19" rx="7" fill="#f4f7fb" stroke="#b9c4d2" stroke-width="1.5"/>
    <rect x="20.5" y="12.5" width="23" height="11.5" rx="5" fill="#1d2b3d"/>
    <g class="eyes"><rect x="25" y="15.5" width="4" height="5.5" rx="2" fill="#7fe7ff"/><rect x="35" y="15.5" width="4" height="5.5" rx="2" fill="#7fe7ff"/></g>
    <rect x="16.5" y="26" width="31" height="5.5" rx="2.75" fill="${scarf}"/>
    <path d="M38 29 L44 29 L46.5 40 L41 41 Z" fill="${tail}"/>`;
}

function el(name, attrs = {}, html) {
  const e = document.createElementNS(NS, name);
  for (const a in attrs) e.setAttribute(a, attrs[a]);
  if (html != null) e.innerHTML = html;
  return e;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class Board {
  constructor(host, map, { robots = [{ id: 'me' }], label = 'Spielfeld' } = {}) {
    this.host = host;
    this.robotDefs = robots;
    this.svg = el('svg', { class: 'board-svg', role: 'img', 'aria-label': label });
    host.innerHTML = '';
    host.append(this.svg);
    this.setMap(map);
  }

  setMap(map) {
    this.map = map;
    const { w, h } = map;
    this.svg.setAttribute('viewBox', `0 0 ${w * C} ${h * C}`);
    this.svg.style.aspectRatio = `${w} / ${h}`;
    this.svg.innerHTML = '';
    this.lTiles = el('g');
    this.lTrail = el('g', { class: 'trails' });
    this.lItems = el('g');
    this.lRobots = el('g');
    this.lFx = el('g');
    this.svg.append(this.lTiles, this.lTrail, this.lItems, this.lRobots, this.lFx);
    this.drawTiles();
    this.drawItems();
    this.robots = {};
    for (const r of this.robotDefs) {
      const g = el('g', { class: 'robot' }, robotArt(r.scarf, r.tail));
      g.style.visibility = 'hidden';
      this.lRobots.append(g);
      this.robots[r.id] = { g, trail: null, points: [], color: r.trail || '#6f87a3' };
    }
    if (map.start) this.placeRobot(this.robotDefs[0].id, map.start);
  }

  drawTiles() {
    const { w, h, tiles } = this.map;
    let html = '';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = tiles[y][x];
        const X = x * C;
        const Y = y * C;
        if (t === '~') {
          html += `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="#cfe8f6"/>
            <path d="M${X + 12} ${Y + 44} l14 -14 M${X + 32} ${Y + 54} l18 -18 M${X + 38} ${Y + 18} l8 -8" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/>`;
        } else {
          html += `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${(x + y) % 2 ? '#f6f9fc' : '#ffffff'}"/>`;
        }
      }
    }
    let grid = '';
    for (let x = 1; x < w; x++) grid += `M${x * C} 0V${h * C}`;
    for (let y = 1; y < h; y++) grid += `M0 ${y * C}H${w * C}`;
    html += `<path d="${grid}" stroke="rgba(19,32,51,.07)" stroke-width="1"/>`;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (tiles[y][x] === '#') html += `<g transform="translate(${x * C} ${y * C})">${ART.tree}</g>`;
      }
    }
    this.lTiles.innerHTML = html;
  }

  drawItems() {
    this.lItems.innerHTML = '';
    this.pk = new Map();
    const s = this.map.station;
    if (s) this.lItems.append(el('g', { transform: `translate(${s.x * C} ${s.y * C})` }, ART.station));
    for (const p of this.map.packages) this.addPackage(p.x, p.y);
  }

  addPackage(x, y) {
    const g = el('g', { transform: `translate(${x * C} ${y * C})` });
    const inner = el('g', { class: 'pkg' }, ART.package);
    g.append(inner);
    this.lItems.append(g);
    this.pk.set(k(x, y), inner);
  }

  resetItems() {
    for (const g of this.pk.values()) g.classList.remove('gone');
  }

  collect(x, y) {
    const g = this.pk.get(k(x, y));
    if (g) g.classList.add('gone');
  }

  placeRobot(id, pos, dir) {
    const r = this.robots[id];
    if (!r) return;
    r.pos = { ...pos };
    r.g.style.visibility = '';
    r.g.style.transition = 'none';
    r.g.style.transform = `translate(${pos.x * C}px, ${pos.y * C}px)`;
    r.g.getBoundingClientRect();
    r.g.style.transition = '';
    this.look(id, dir);
  }

  look(id, dir) {
    const eyes = this.robots[id].g.querySelector('.eyes');
    const [dx, dy] = dir ? DIRS[dir] : [0, 0];
    eyes.setAttribute('transform', `translate(${dx * 2.5} ${dy * 1.5})`);
  }

  async move(id, dir, path, ms) {
    const r = this.robots[id];
    if (!path.length) return;
    this.look(id, dir);
    const end = path[path.length - 1];
    const slide = path.length > 1;
    const dur = slide ? ms * (0.8 + 0.45 * path.length) : ms;
    r.g.style.transition = `transform ${dur}ms ${slide ? 'cubic-bezier(0.3, 0.7, 0.4, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)'}`;
    r.g.style.transform = `translate(${end.x * C}px, ${end.y * C}px)`;
    const from = r.pos;
    r.pos = { ...end };
    await wait(dur);
    this.addTrail(id, from, path);
  }

  async bump(id, dir, ms) {
    const r = this.robots[id];
    const [dx, dy] = DIRS[dir];
    this.look(id, dir);
    const t = Math.max(90, ms * 0.35);
    r.g.style.transition = `transform ${t}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    r.g.style.transform = `translate(${r.pos.x * C + dx * 14}px, ${r.pos.y * C + dy * 14}px)`;
    await wait(t);
    r.g.style.transform = `translate(${r.pos.x * C}px, ${r.pos.y * C}px)`;
    await wait(t);
  }

  markCrash(pos, dir) {
    const [dx, dy] = DIRS[dir];
    const cx = pos.x * C + C / 2 + dx * (C / 2);
    const cy = pos.y * C + C / 2 + dy * (C / 2);
    this.lFx.innerHTML = `<g transform="translate(${cx} ${cy})"><circle r="13" fill="#dc2626"/><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  }

  addTrail(id, from, path) {
    const r = this.robots[id];
    if (!r.points.length) r.points.push(from);
    r.points.push(...path);
    if (!r.trail) {
      r.trail = el('path', { class: 'trail', stroke: r.color });
      this.lTrail.append(r.trail);
    }
    r.trail.setAttribute('d', r.points.map((p, i) => `${i ? 'L' : 'M'}${p.x * C + C / 2} ${p.y * C + C / 2}`).join(''));
  }

  clearTrail() {
    for (const r of Object.values(this.robots)) {
      r.points = [];
      r.trail?.remove();
      r.trail = null;
    }
    this.lFx.innerHTML = '';
  }

  cellFromEvent(e) {
    const pt = this.svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(this.svg.getScreenCTM().inverse());
    const x = Math.floor(p.x / C);
    const y = Math.floor(p.y / C);
    if (x < 0 || y < 0 || x >= this.map.w || y >= this.map.h) return null;
    return { x, y };
  }
}
