// Die Bühne: Hintergrundbild und SVG-Gegenstände in einem gemeinsamen Koordinatensystem (1240 × 827).
// Hintere Kante der Standfläche y = 579, alle Gegenstände stehen auf y = 678.
import { kessel, kesselStand, flasche, messglas, presse, kunigunde, schaumKrone, flaschenInnen, FARBEN, FL, ZEIGER } from './grafik.js';
import { RUHIG, warte } from './ui.js';

// Hintergründe tauschen: Dateien gleichen Namens nach bilder/ legen, bei anderem Dateityp hier die Endung ändern
export const bildDatei = (name) => `bilder/${name}.webp`;

export const BODEN = 678;
const MASS = { kessel: [300, 606], flasche: [100, 260], messglas: [150, 432], presse: [114, 300], kunigunde: [230, 528] };
const BAU = { kessel, flasche, messglas, presse, kunigunde };
export const objekt = ({ art, key = art, x, y = BODEN, s = 1, opt }) => `<g data-key="${key}" transform="translate(${x - MASS[art][0] * s},${y - MASS[art][1] * s}) scale(${s})">${BAU[art](opt)}</g>`;

const klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const weich = (t) => t * t * (3 - 2 * t);

export function buehne(el, { bild, titel, beiWechsel }) {
  el.classList.add('buehne');
  el.innerHTML = `<img class="bu-bild" src="${bildDatei(bild)}" alt=""><svg class="bu-svg" role="img" aria-label="${titel}"><g class="bu-welt"><g class="bu-objekte"></g><g class="bu-oben"></g></g></svg>`;
  const img = el.firstElementChild;
  const svg = el.lastElementChild;
  const [welt] = svg.children;
  const [objekte, oben] = welt.children;
  let sz = { vw: 920, vh: 600, mitte: 620, objekte: [] };
  let stufe = 0;
  const schmal = () => el.clientWidth < 560;
  let warSchmal = schmal();
  let lebt = true;

  function passen() {
    const W = el.clientWidth; const H = el.clientHeight;
    if (!W || !H) return;
    let vw = sz.vw; let vh = (vw * H) / W;
    if (vh < sz.vh) { vh = sz.vh; vw = (vh * W) / H; }
    if (vw > 1240) { vw = 1240; vh = (vw * H) / W; }
    if (vh > 827) { vh = 827; vw = (vh * W) / H; }
    const unten = klemm(Math.max(sz.unten || 740, vh), vh, 827);
    const x0 = klemm(sz.mitte - vw / 2, 0, 1240 - vw);
    const y0 = unten - vh;
    svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    welt.setAttribute('transform', `translate(${-x0},${-y0})`);
    Object.assign(img.style, { width: `${(124000 / vw)}%`, height: `${(82700 / vh)}%`, left: `${(-100 * x0) / vw}%`, top: `${(-100 * y0) / vh}%` });
  }
  const ro = new ResizeObserver(() => { if (schmal() !== warSchmal) { warSchmal = schmal(); beiWechsel?.(); } passen(); });
  ro.observe(el);

  const hol = (key) => svg.querySelector(`[data-key="${key}"]`);
  const topf = () => svg.querySelector('[data-kessel]');

  // ruhig: Kessel steht still, nur der Zeiger zeigt den Druck (beim Aufräumen)
  function druck(n, ruhig = false) {
    stufe = n;
    const k = topf();
    if (!k) return;
    k.setAttribute('class', `kessel druck-${ruhig ? 3 : n}`);
    k.querySelector('.k-deckel').style.display = n === 2 && !ruhig ? '' : 'none';
    k.querySelectorAll('.zeiger').forEach((z) => { z.style.transform = `rotate(${ZEIGER[n]}deg)`; });
  }

  const api = {
    schmal, druck,
    setze(neu) { sz = neu; oben.innerHTML = ''; objekte.innerHTML = neu.objekte.map(objekt).join(''); passen(); druck(stufe); },
    schaum(anteil) { const s = topf()?.querySelector('.k-schaum'); if (s) s.innerHTML = anteil > 0 ? schaumKrone(anteil) : ''; const t = topf()?.querySelector('.k-tropfen'); if (t) t.setAttribute('opacity', anteil > 0.3 ? 1 : 0); },
    async knall() {
      druck(3); api.schaum(1);
      topf()?.querySelector('.k-schaum').classList.add('steigt');
      el.classList.add('knall');
      await warte(1500);
      el.classList.remove('knall');
    },
    async presseDruecken() { const p = svg.querySelector('.presse'); if (!p || RUHIG()) return; p.classList.add('drueckt'); await warte(520); p.classList.remove('drueckt'); },
    // Flasche in den Kessel gießen. von, bis: Füllanteil des Kessels
    async giessen(key, von, bis) {
      const f = hol(key); const k = topf(); const o = sz.objekte.find((x) => (x.key || x.art) === key); const ko = sz.objekte.find((x) => x.art === 'kessel');
      if (!f || !k || !o || !ko) return;
      const saft = f.querySelector('.fl-fluessig'); const guss = f.querySelector('.fl-guss');
      f.querySelector('.fl-kork').style.display = 'none';
      if (RUHIG()) { saft.style.display = 'none'; kesselStand(k, bis); return; }
      const alt = f.getAttribute('transform');
      oben.innerHTML = '<path class="strahl" fill="none" stroke-linecap="round"/><ellipse class="platsch" fill="#f3dcff" opacity="0"/>';
      const [strahl, platsch] = oben.children;
      oben.append(f);
      saft.style.display = 'none';
      const farbe = FARBEN[f.querySelector('.flasche').dataset.farbe].mitte;
      strahl.setAttribute('stroke', farbe);
      const P = [100, 50];
      const start = [o.x, BODEN - (260 - P[1]) * o.s];
      const ziel = [ko.x - 24 * ko.s, BODEN - (606 - 215) * ko.s - 70];
      const innen = flaschenInnen(Number(f.querySelector('.flasche').dataset.form)).map(([x, y]) => [x - P[0], y - P[1]]);
      const [mz, mn] = o.opt.menge || [o.opt.z, o.opt.n];
      const spiegel0 = FL.unten - ((FL.unten - FL.oben) * mz) / mn - P[1];
      const flaeche = (p) => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
      const unter = (p, y0) => { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] >= y0) r.push(a); if ((a[1] >= y0) !== (b[1] >= y0)) { const t = (y0 - a[1]) / (b[1] - a[1]); r.push([a[0] + t * (b[0] - a[0]), y0]); } }); return r; };
      const A0 = flaeche(unter(innen, spiegel0));
      let A = A0;
      const tag = f.querySelector('.fl-tag');
      const T = [420, 1350, 380];
      const t0 = performance.now();
      await new Promise((fertig) => {
        const schritt = (jetzt) => {
          if (!lebt || !f.isConnected) { fertig(); return; }
          const t = jetzt - t0;
          const a = klemm(t / T[0], 0, 1); const b = klemm((t - T[0]) / T[1], 0, 1); const c = klemm((t - T[0] - T[1]) / T[2], 0, 1);
          const w = 40 * weich(a) + 112 * b * (1 - weich(c)) - 40 * weich(c);
          const m = weich(a) * (1 - weich(c));
          const pos = [start[0] + (ziel[0] - start[0]) * m, start[1] + (ziel[1] - start[1]) * m - 40 * Math.sin(Math.PI * m) * (1 - m)];
          const [co, si] = [Math.cos((w * Math.PI) / 180), Math.sin((w * Math.PI) / 180)];
          const dreh = ([x, y]) => [x * co - y * si, x * si + y * co];
          const zurueck = ([x, y]) => [x * co + y * si + P[0], -x * si + y * co + P[1]];
          f.setAttribute('transform', `translate(${pos[0]},${pos[1]}) rotate(${w}) scale(${o.s}) translate(${-P[0]},${-P[1]})`);
          tag?.setAttribute('transform', `rotate(${-w} 118 54)`);
          // Flüssigkeit bleibt waagerecht, ihre Menge bleibt gleich, bis der Spiegel über die Lippe steigt
          const g = innen.map(dreh); const lippe = dreh([15, -16]);
          const platz = flaeche(unter(g, lippe[1]));
          const vorher = A;
          A = Math.min(A, platz, A0 * (1 - weich(klemm((b - 0.15) / 0.75, 0, 1))));
          if (A > 1) {
            let [lo, hi] = [Math.min(...g.map((p) => p[1])), Math.max(...g.map((p) => p[1]))];
            for (let i = 0; i < 18; i++) { const mi = (lo + hi) / 2; if (flaeche(unter(g, mi)) > A) lo = mi; else hi = mi; }
            guss.setAttribute('d', `M${unter(g, hi).map(zurueck).map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')}Z`);
          } else guss.setAttribute('d', '');
          const anteil = von + (bis - von) * (1 - A / A0);
          kesselStand(k, anteil);
          const fluss = vorher - A;
          if (fluss > 1 && b > 0 && c === 0) {
            const lx = pos[0] + lippe[0] * o.s; const ly = pos[1] + lippe[1] * o.s;
            const ey = BODEN - (606 - Math.min(243, 232 + (1 - anteil) * 34)) * ko.s;
            strahl.setAttribute('d', `M${lx} ${ly}Q${lx + 10} ${ly + 8} ${lx + 12} ${ey}`);
            strahl.setAttribute('stroke-width', klemm(3 + fluss / 14, 5, 13));
            platsch.setAttribute('cx', lx + 12); platsch.setAttribute('cy', ey); platsch.setAttribute('rx', 20); platsch.setAttribute('ry', 5); platsch.setAttribute('opacity', 0.75);
          } else { strahl.setAttribute('d', ''); platsch.setAttribute('opacity', 0); }
          if (c < 1) requestAnimationFrame(schritt); else fertig();
        };
        requestAnimationFrame(schritt);
      });
      if (!f.isConnected) return;
      f.setAttribute('transform', alt); tag?.removeAttribute('transform');
      objekte.append(f); oben.innerHTML = '';
    },
    ende() { lebt = false; ro.disconnect(); },
  };
  return api;
}

// Kleines stehendes Bild derselben Welt, für Karten und Kopfbilder
export const standbild = (bild, vb, objekte, kl = '') => { const [x, y, w, h] = vb; return `<span class="standbild ${kl}" style="aspect-ratio:${w}/${h}"><img src="${bildDatei(bild)}" alt="" style="width:${124000 / w}%;height:${82700 / h}%;left:${(-100 * x) / w}%;top:${(-100 * y) / h}%"><svg viewBox="${vb.join(' ')}" aria-hidden="true">${objekte.map(objekt).join('')}</svg></span>`; };
