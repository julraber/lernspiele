// Zeichnet den Turm, den Himmel und alles, was mit der Höhe dazukommt, auf ein <canvas>.
// Jede Etage sieht immer gleich aus, weil Fenster und Verzierungen aus der Etagennummer berechnet werden.

export const FH = 26; // Höhe einer Etage in Bildpunkten

// Ereignisse alle 100 Etagen, sie wiederholen sich danach
const EREIGNISSE = ['Dachgarten', 'Flagge', 'Turmuhr', 'Antenne', 'Sternwarte'];
// Was am Himmel dazukommt
const HIMMELSZIELE = [
  [200, 'Wolken'],
  [500, 'Flugzeuge und Vögel'],
  [1000, 'Weltraum'],
];

export function ereignisName(etage) {
  if (etage % 1000 === 0) return 'Raketenrampe';
  return EREIGNISSE[(etage / 100 - 1) % EREIGNISSE.length];
}

// Das nächste Ziel über der aktuellen Höhe: der nächste Hunderter oder ein neuer Himmel
export function naechstesZiel(h) {
  const hundert = Math.floor(h / 100) * 100 + 100;
  let ziel = { etage: hundert, name: ereignisName(hundert) };
  for (const [e, name] of HIMMELSZIELE) {
    if (e > h && e <= ziel.etage) {
      ziel = { etage: e, name: e % 100 === 0 ? `${name} und ${ereignisName(e)}` : name };
      break;
    }
  }
  return { ...ziel, start: Math.floor(h / 100) * 100 };
}

// Etagen, an denen etwas Besonderes passiert
export function meilenstein(etage) {
  if (etage > 0 && etage % 100 === 0) {
    const himmel = HIMMELSZIELE.find(([e]) => e === etage);
    return { gross: true, text: `Etage ${etage.toLocaleString('de-DE')}`, sub: himmel ? `${ereignisName(etage)} · ab jetzt ${himmel[1]}` : ereignisName(etage) };
  }
  if (etage > 0 && etage % 10 === 0) {
    return { gross: false, text: (etage / 10) % 2 === 1 ? 'Neue Fenster' : 'Neuer Balkon' };
  }
  return null;
}

// ---------- Hilfen
function rnd(i, salt = 0) {
  let x = Math.imul((i | 0) ^ Math.imul(salt + 1, 0x9e3779b1), 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (p) => 1 - Math.pow(1 - p, 3);

function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
}

// Himmelsfarben nach Höhe: [Etage, oben, unten]
const HIMMEL = [
  [0, '#93c8ec', '#e2f1fa'],
  [200, '#7fb9e5', '#d3e9f6'],
  [500, '#5b9bd6', '#b4d6f0'],
  [800, '#3767ad', '#7aa9dc'],
  [1000, '#14234a', '#2c4a84'],
  [1300, '#070b1b', '#131b38'],
];
function himmel(alt) {
  for (let i = 1; i < HIMMEL.length; i++) {
    if (alt < HIMMEL[i][0]) {
      const [e0, o0, u0] = HIMMEL[i - 1];
      const [e1, o1, u1] = HIMMEL[i];
      const t = (alt - e0) / (e1 - e0);
      return [mix(o0, o1, t), mix(u0, u1, t)];
    }
  }
  const l = HIMMEL[HIMMEL.length - 1];
  return [l[1], l[2]];
}

// Fassadenfarbe wechselt alle 100 Etagen
const FASSADEN = ['#e9d6bd', '#dca58c', '#cdd6dc', '#e5cd86', '#bccfb3', '#dcbcc6', '#c9c1e0', '#e8c2a0'];
const fassade = (etage) => FASSADEN[Math.floor((etage - 1) / 100) % FASSADEN.length];

const STERNE = Array.from({ length: 180 }, (_, i) => ({ x: rnd(i, 31), y: rnd(i, 32), r: 0.5 + rnd(i, 33) * 1.3, p: rnd(i, 34) * 6.28 }));

export class Turm {
  constructor(canvas, { interaktiv = true, onScroll = null } = {}) {
    this.cv = canvas;
    this.cx = canvas.getContext('2d');
    this.hoehe = 0;
    this.cam = null;
    this.scrollOff = 0;
    this.onScroll = onScroll;
    this.anim = null; // { start } neue Etage hängt am Kran
    this.teilchen = [];
    this.flieger = [];
    this.naechsterFlieger = 3;
    this.t = 0;
    this.letzte = 0;
    this.laeuft = false;
    this.groesse();
    this.ro = new ResizeObserver(() => this.groesse());
    this.ro.observe(canvas);
    if (interaktiv) this.bedienung();
    this.schleife = this.schleife.bind(this);
  }

  groesse() {
    const r = this.cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = Math.max(1, r.width);
    this.H = Math.max(1, r.height);
    this.cv.width = Math.round(this.W * dpr);
    this.cv.height = Math.round(this.H * dpr);
    this.cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.laeuft) this.zeichnen();
  }

  bedienung() {
    let start = null;
    this.cv.addEventListener('pointerdown', (e) => {
      start = { y: e.clientY, off: this.scrollOff };
      this.cv.setPointerCapture(e.pointerId);
    });
    this.cv.addEventListener('pointermove', (e) => {
      if (!start) return;
      this.setScroll(start.off - (start.y - e.clientY));
    });
    const ende = () => (start = null);
    this.cv.addEventListener('pointerup', ende);
    this.cv.addEventListener('pointercancel', ende);
    this.cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.setScroll(this.scrollOff + e.deltaY);
    }, { passive: false });
  }

  setScroll(v) {
    const max = Math.max(0, this.zielCam(0) + 80);
    this.scrollOff = clamp(v, 0, max);
    if (this.onScroll) this.onScroll(this.scrollOff > 40);
  }

  zurSpitze() {
    this.scrollOff = 0;
    if (this.onScroll) this.onScroll(false);
  }

  // Unterkante der Ansicht in Weltkoordinaten (0 = Boden)
  zielCam(off = this.scrollOff) {
    const spitze = this.hoehe * FH;
    // Das Dach steht etwa bei 40 % von oben, in kleinen Ansichten tiefer, damit der Kran unter die Etagenanzeige passt
    const dachVonOben = Math.min(this.H - 30, Math.max(this.H * 0.4, 190));
    return Math.max(-Math.min(84, this.H * 0.2), spitze - (this.H - dachVonOben)) - off;
  }

  setHoehe(h, animiert = false) {
    const vorher = this.hoehe;
    this.hoehe = Math.max(0, h | 0);
    if (animiert && this.hoehe === vorher + 1) {
      this.anim = { start: this.t };
      if (this.scrollOff) this.zurSpitze();
    }
    if (this.cam === null || Math.abs(this.hoehe - vorher) > 3) this.cam = this.zielCam();
    if (!this.laeuft) this.zeichnen();
  }

  start() {
    if (this.laeuft) return;
    this.laeuft = true;
    this.letzte = performance.now();
    requestAnimationFrame(this.schleife);
  }

  stop() {
    this.laeuft = false;
  }

  schleife(now) {
    if (!this.laeuft) return;
    const dt = Math.min(0.05, (now - this.letzte) / 1000);
    this.letzte = now;
    if (!document.hidden) {
      this.t += dt;
      this.schritt(dt);
      this.zeichnen();
    }
    requestAnimationFrame(this.schleife);
  }

  schritt(dt) {
    const ziel = this.zielCam();
    if (this.cam === null) this.cam = ziel;
    this.cam += (ziel - this.cam) * Math.min(1, dt * 7);
    if (Math.abs(ziel - this.cam) < 0.3) this.cam = ziel;
    if (this.anim && this.t - this.anim.start > 0.45) this.anim = null;

    for (const p of this.teilchen) {
      p.vy += (p.konfetti ? 60 : 140) * dt;
      if (p.konfetti) p.vx *= 0.98;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.leben -= dt;
    }
    this.teilchen = this.teilchen.filter((p) => p.leben > 0);
    // Raketen des Feuerwerks zerplatzen zeitversetzt
    for (const p of this.teilchen) {
      if (p.rakete && p.leben < p.platzt) {
        p.leben = 0;
        this.knall(p.x, p.y);
      }
    }

    // Flugzeuge und Vögel zwischen Etage 500 und 1000
    const alt = this.hoehenlage();
    if (alt > 470 && alt < 1080) {
      this.naechsterFlieger -= dt;
      if (this.naechsterFlieger <= 0) {
        const links = Math.random() < 0.5;
        const vogel = Math.random() < 0.55;
        this.flieger.push({
          vogel,
          x: links ? -80 : this.W + 80,
          y: this.H * (0.12 + Math.random() * 0.4),
          v: (links ? 1 : -1) * (vogel ? 28 + Math.random() * 14 : 46 + Math.random() * 20),
          n: vogel ? 3 + Math.floor(Math.random() * 4) : 1,
          p: Math.random() * 6,
        });
        this.naechsterFlieger = 5 + Math.random() * 7;
      }
    }
    for (const f of this.flieger) f.x += f.v * dt;
    this.flieger = this.flieger.filter((f) => f.x > -200 && f.x < this.W + 200);
  }

  hoehenlage() {
    return ((this.cam ?? this.zielCam()) + this.H * 0.5) / FH;
  }

  // Weltkoordinate (Bildpunkte über dem Boden) in Bildschirm-y
  sy(wy) {
    return this.H - (wy - this.cam);
  }

  // ---------- Effekte
  feuerwerk() {
    const x0 = this.W / 2;
    for (let k = 0; k < 6; k++) {
      this.teilchen.push({ rakete: true, x: x0 + (Math.random() - 0.5) * this.W * 0.6, y: this.H + 10, vx: (Math.random() - 0.5) * 30, vy: -(this.H * 0.9 + Math.random() * 120), rot: 0, vr: 0, leben: 2.4 + k * 0.12, platzt: 1.7 - k * 0.05, farbe: '#fff' });
    }
  }

  knall(x, y) {
    const farben = ['#ffd166', '#ef476f', '#06d6a0', '#6ec1ff', '#ffffff', '#f78c40'];
    const farbe = farben[Math.floor(Math.random() * farben.length)];
    for (let i = 0; i < 46; i++) {
      const w = (i / 46) * Math.PI * 2;
      const v = 70 + Math.random() * 90;
      this.teilchen.push({ funke: true, x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, rot: 0, vr: 0, leben: 1.1 + Math.random() * 0.5, farbe });
    }
  }

  konfetti(menge = 70) {
    const farben = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f78c40', '#ffffff'];
    for (let i = 0; i < menge; i++) {
      this.teilchen.push({ konfetti: true, x: Math.random() * this.W, y: -10 - Math.random() * this.H * 0.3, vx: (Math.random() - 0.5) * 80, vy: 30 + Math.random() * 60, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, leben: 3 + Math.random(), farbe: farben[i % farben.length] });
    }
  }

  // ---------- Zeichnen
  zeichnen() {
    const { cx, W, H } = this;
    if (this.cam === null) this.cam = this.zielCam();
    const alt = this.hoehenlage();

    const [oben, unten] = himmel(alt);
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, oben);
    g.addColorStop(1, unten);
    cx.fillStyle = g;
    cx.fillRect(0, 0, W, H);

    this.sterne(alt);
    this.mond(alt);
    this.wolken(alt);
    this.fliegerZeichnen(alt);
    this.boden();
    this.turm();
    this.teilchenZeichnen();
  }

  sterne(alt) {
    const a = clamp((alt - 850) / 250);
    if (a <= 0) return;
    const { cx, W, H } = this;
    const verschiebung = (this.cam * 0.04) % H;
    for (const s of STERNE) {
      const y = (s.y * H + verschiebung) % H;
      cx.globalAlpha = a * (0.65 + 0.35 * Math.sin(this.t * 1.5 + s.p));
      cx.fillStyle = '#fff';
      cx.beginPath();
      cx.arc(s.x * W, y, s.r, 0, 6.283);
      cx.fill();
    }
    cx.globalAlpha = 1;
  }

  mond(alt) {
    const a = clamp((alt - 1050) / 150);
    if (a <= 0) return;
    const { cx, W, H } = this;
    const x = W * 0.8;
    const y = H * 0.2 + ((this.cam * 0.02) % 40);
    cx.globalAlpha = a;
    cx.fillStyle = '#e9e6dc';
    cx.beginPath();
    cx.arc(x, y, 30, 0, 6.283);
    cx.fill();
    cx.fillStyle = 'rgba(120,115,105,0.25)';
    for (const [dx, dy, r] of [[-9, -6, 6], [8, 5, 8], [-4, 12, 4], [12, -10, 3]]) {
      cx.beginPath();
      cx.arc(x + dx, y + dy, r, 0, 6.283);
      cx.fill();
    }
    cx.globalAlpha = 1;
  }

  wolken(alt) {
    const sicht = clamp((alt - 170) / 60) * (1 - clamp((alt - 950) / 150));
    if (sicht <= 0) return;
    const { cx, W, H } = this;
    const abstand = 92;
    const von = Math.floor(this.cam / abstand) - 1;
    const bis = Math.ceil((this.cam + H) / abstand) + 1;
    const spanne = W + 360;
    for (let k = von; k <= bis; k++) {
      const etage = (k * abstand) / FH;
      if (etage < 175 || etage > 1100) continue;
      if (rnd(k, 7) > 0.5) continue;
      const gr = 0.7 + rnd(k, 9) * 0.8;
      const tempo = 5 + rnd(k, 10) * 10;
      const x = ((rnd(k, 8) * spanne + this.t * tempo) % spanne) - 180;
      const y = this.sy(k * abstand + rnd(k, 11) * 40);
      cx.globalAlpha = sicht * 0.92;
      cx.fillStyle = '#ffffff';
      cx.beginPath();
      for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 0, 20], [22, 6, 22], [-20, 4, 15], [70, 6, 13]]) {
        cx.moveTo(x + dx * gr + r * gr, y + dy * gr);
        cx.arc(x + dx * gr, y + dy * gr, r * gr, 0, 6.283);
      }
      cx.fill();
      cx.globalAlpha = 1;
    }
  }

  fliegerZeichnen(alt) {
    const sicht = clamp((alt - 470) / 40) * (1 - clamp((alt - 1020) / 60));
    if (sicht <= 0 || !this.flieger.length) return;
    const { cx } = this;
    cx.globalAlpha = sicht;
    for (const f of this.flieger) {
      const r = f.v > 0 ? 1 : -1;
      if (f.vogel) {
        cx.strokeStyle = '#2f3a48';
        cx.lineWidth = 1.6;
        cx.lineCap = 'round';
        for (let i = 0; i < f.n; i++) {
          const bx = f.x - r * i * 16 - r * (i % 2) * 4;
          const by = f.y + (i % 2 ? 10 : 0) + i * 2;
          const flap = Math.sin(this.t * 9 + f.p + i) * 4;
          cx.beginPath();
          cx.moveTo(bx - 7, by - flap);
          cx.quadraticCurveTo(bx - 3, by - 2, bx, by);
          cx.quadraticCurveTo(bx + 3, by - 2, bx + 7, by - flap);
          cx.stroke();
        }
      } else {
        // Kondensstreifen
        const lg = cx.createLinearGradient(f.x, 0, f.x - r * 220, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0.75)');
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        cx.fillStyle = lg;
        cx.fillRect(Math.min(f.x, f.x - r * 220), f.y - 1, 220, 3);
        cx.save();
        cx.translate(f.x, f.y);
        cx.scale(r, 1);
        cx.fillStyle = '#f4f6f9';
        cx.strokeStyle = '#8a96a6';
        cx.lineWidth = 1;
        cx.beginPath();
        cx.ellipse(0, 0, 26, 5, 0, 0, 6.283);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.moveTo(-4, 0); cx.lineTo(-14, 14); cx.lineTo(-8, 14); cx.lineTo(8, 0);
        cx.moveTo(-18, -2); cx.lineTo(-26, -13); cx.lineTo(-21, -13); cx.lineTo(-12, -2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = '#5b7ea8';
        for (let i = 0; i < 5; i++) cx.fillRect(4 + i * 3.5 - 10, -2, 2, 2);
        cx.restore();
      }
    }
    cx.globalAlpha = 1;
  }

  boden() {
    const { cx, W } = this;
    const yb = this.sy(0);
    if (yb < -60 || yb > this.H + 140) return;
    // Hügel hinten
    cx.fillStyle = '#b5d59c';
    cx.beginPath();
    cx.moveTo(0, yb);
    for (let x = 0; x <= W; x += 12) cx.lineTo(x, yb - 26 - Math.sin(x / 90) * 14 - Math.sin(x / 37 + 1) * 5);
    cx.lineTo(W, yb);
    cx.fill();
    // Bäume
    for (let i = 0; i < 9; i++) {
      const x = rnd(i, 51) * W;
      if (Math.abs(x - W / 2) < this.breite() / 2 + 40) continue;
      const s = 0.7 + rnd(i, 52) * 0.6;
      cx.fillStyle = '#7a5b3e';
      cx.fillRect(x - 2 * s, yb - 14 * s, 4 * s, 14 * s);
      cx.fillStyle = rnd(i, 53) > 0.5 ? '#5f9a4f' : '#4f8a45';
      cx.beginPath();
      cx.arc(x, yb - 20 * s, 11 * s, 0, 6.283);
      cx.fill();
    }
    // Wiese
    cx.fillStyle = '#86b86c';
    cx.fillRect(0, yb, W, 140);
    cx.fillStyle = '#76a85d';
    cx.fillRect(0, yb, W, 4);
    // Fundament
    const bw = this.breite() + 24;
    cx.fillStyle = '#8f8a80';
    cx.fillRect(W / 2 - bw / 2, yb - 2, bw, 10);
  }

  breite() {
    return clamp(this.W * 0.34, 132, 220);
  }

  turm() {
    const { cx, W, H } = this;
    const tw = this.breite();
    const x0 = W / 2 - tw / 2;
    const h = this.hoehe;
    const von = Math.max(1, Math.floor(this.cam / FH) - 2);
    const bis = Math.min(h, Math.ceil((this.cam + H) / FH) + 2);
    const anim = this.anim ? easeOut(clamp((this.t - this.anim.start) / 0.42)) : 1;
    const hebung = (1 - anim) * 90;

    const haengt = this.anim && h > 0;
    const fertig = haengt ? h - 1 : h;
    for (let i = von; i <= Math.min(bis, fertig); i++) this.etage(i, x0, this.sy(i * FH), tw);
    // Verzierungen der Hunderter ragen seitlich heraus und werden danach gezeichnet
    const erster = Math.max(100, Math.floor(von / 100) * 100);
    for (let i = erster; i <= Math.min(bis, fertig); i += 100) {
      if (i >= von) this.verzierung(i, x0, this.sy(i * FH), tw);
    }

    // Dach und Kran stehen auf der letzten fertigen Etage, die neue hängt am Haken
    const dach = this.sy(fertig * FH);
    const yNeu = haengt ? this.sy(h * FH + hebung) : null;
    if (dach > -200 && dach < H + 20) this.kran(x0, dach, tw, yNeu);
    if (haengt) {
      this.etage(h, x0, yNeu, tw);
      if (h % 100 === 0) this.verzierung(h, x0, yNeu, tw);
    }
  }

  etage(i, x0, y, tw) {
    const { cx } = this;
    const farbe = fassade(i);
    cx.fillStyle = farbe;
    cx.fillRect(x0, y, tw, FH);
    // Licht von links, Schatten rechts
    cx.fillStyle = 'rgba(255,255,255,0.16)';
    cx.fillRect(x0, y, 10, FH);
    cx.fillStyle = 'rgba(0,0,0,0.09)';
    cx.fillRect(x0 + tw - 14, y, 14, FH);
    cx.fillStyle = 'rgba(60,40,30,0.18)';
    cx.fillRect(x0, y + FH - 1, tw, 1);

    if (i % 100 === 0) {
      // Gesims
      cx.fillStyle = 'rgba(60,45,35,0.45)';
      cx.fillRect(x0 - 8, y + FH - 6, tw + 16, 6);
      cx.fillStyle = 'rgba(255,255,255,0.25)';
      cx.fillRect(x0 - 8, y + FH - 6, tw + 16, 1);
      this.fenster(x0, y, tw, 5, 'hell');
    } else if (i % 10 === 0) {
      if ((i / 10) % 2 === 1) this.fenster(x0, y, tw, 3, 'gross');
      else this.balkon(x0, y, tw, i);
    } else {
      this.fenster(x0, y, tw, 4, 'klein', i);
    }
  }

  fenster(x0, y, tw, n, art, etage = 0) {
    const { cx } = this;
    const gross = art === 'gross';
    const fw = gross ? 26 : art === 'hell' ? 14 : 12;
    const fh = gross ? 18 : 13;
    const rand = 22;
    const schritt = (tw - rand * 2 - fw) / (n - 1);
    for (let k = 0; k < n; k++) {
      const fx = Math.round(x0 + rand + k * schritt);
      const fy = Math.round(y + (FH - fh) / 2 - 1);
      if (gross) {
        cx.fillStyle = '#ffffff';
        cx.fillRect(fx - 2, fy - 2, fw + 4, fh + 4);
        cx.fillStyle = '#ffd98a';
        cx.fillRect(fx, fy, fw, fh);
        cx.fillStyle = 'rgba(255,255,255,0.9)';
        cx.fillRect(fx + fw / 2 - 1, fy, 2, fh);
        cx.fillStyle = 'rgba(60,45,35,0.35)';
        cx.fillRect(fx - 3, fy + fh + 2, fw + 6, 2);
      } else {
        // Jedes kleine Fenster entscheidet einzeln, ob Licht brennt. Manche Etagen sind heller, manche dunkler.
        const anteil = 0.06 + rnd(etage, 3) * 0.42;
        const licht = art === 'hell' || (art === 'klein' && rnd(etage * 8 + k, 4) < anteil);
        cx.fillStyle = licht ? '#ffe3a3' : '#4f6274';
        cx.fillRect(fx, fy, fw, fh);
        cx.fillStyle = licht ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.18)';
        cx.fillRect(fx, fy, fw, 2);
      }
    }
  }

  balkon(x0, y, tw, i) {
    const { cx } = this;
    const mitte = x0 + tw / 2;
    // Tür und zwei Fenster
    cx.fillStyle = '#4f6274';
    cx.fillRect(mitte - 9, y + 3, 18, FH - 4);
    cx.fillStyle = '#ffe3a3';
    cx.fillRect(x0 + 22, y + 6, 14, 12);
    cx.fillRect(x0 + tw - 36, y + 6, 14, 12);
    // Platte und Geländer
    const bw = tw * 0.62;
    const bx = mitte - bw / 2;
    cx.fillStyle = '#efece6';
    cx.fillRect(bx, y + FH - 4, bw, 4);
    cx.fillStyle = 'rgba(0,0,0,0.15)';
    cx.fillRect(bx, y + FH, bw, 2);
    cx.strokeStyle = '#3d4a57';
    cx.lineWidth = 1.2;
    cx.beginPath();
    cx.moveTo(bx, y + FH - 13);
    cx.lineTo(bx + bw, y + FH - 13);
    for (let x = bx; x <= bx + bw + 0.5; x += bw / 12) {
      cx.moveTo(x, y + FH - 13);
      cx.lineTo(x, y + FH - 4);
    }
    cx.stroke();
    // Blumenkasten
    cx.fillStyle = '#8b5a3c';
    cx.fillRect(bx + 4, y + FH - 18, 22, 5);
    const bluete = ['#e4572e', '#f3c623', '#e84a8a'][Math.floor(rnd(i, 5) * 3)];
    cx.fillStyle = bluete;
    for (let k = 0; k < 4; k++) {
      cx.beginPath();
      cx.arc(bx + 7 + k * 5.5, y + FH - 20, 2.4, 0, 6.283);
      cx.fill();
    }
  }

  verzierung(i, x0, y, tw) {
    const { cx } = this;
    const art = ereignisName(i);
    const unten = y + FH - 6; // Oberkante des Gesimses
    if (art === 'Dachgarten' || art === 'Sternwarte' || art === 'Raketenrampe') {
      // Terrasse links
      const tx = x0 - 58;
      cx.fillStyle = '#7e7468';
      cx.fillRect(tx, unten, 58, 6);
      cx.strokeStyle = '#3d4a57';
      cx.lineWidth = 1.2;
      cx.beginPath();
      cx.moveTo(tx, unten - 10);
      cx.lineTo(tx, unten);
      cx.moveTo(tx, unten - 10);
      cx.lineTo(tx + 12, unten - 10);
      cx.stroke();
      if (art === 'Dachgarten') {
        cx.fillStyle = '#7a5b3e';
        cx.fillRect(tx + 18, unten - 14, 3, 14);
        cx.fillRect(tx + 40, unten - 18, 3, 18);
        cx.fillStyle = '#5f9a4f';
        cx.beginPath();
        cx.arc(tx + 19.5, unten - 20, 9, 0, 6.283);
        cx.arc(tx + 41.5, unten - 26, 11, 0, 6.283);
        cx.fill();
        cx.fillStyle = '#76ad5f';
        cx.beginPath();
        cx.arc(tx + 30, unten - 5, 6, 0, 6.283);
        cx.arc(tx + 8, unten - 4, 4, 0, 6.283);
        cx.fill();
        cx.fillStyle = '#e4572e';
        cx.beginPath();
        cx.arc(tx + 29, unten - 8, 1.8, 0, 6.283);
        cx.arc(tx + 33, unten - 6, 1.8, 0, 6.283);
        cx.fill();
      } else if (art === 'Sternwarte') {
        cx.fillStyle = '#d9dde2';
        cx.fillRect(tx + 14, unten - 12, 34, 12);
        cx.beginPath();
        cx.arc(tx + 31, unten - 12, 17, Math.PI, 0);
        cx.fill();
        cx.strokeStyle = '#8a96a6';
        cx.stroke();
        cx.fillStyle = '#3d4a57';
        cx.save();
        cx.translate(tx + 31, unten - 18);
        cx.rotate(-0.7);
        cx.fillRect(-3, -16, 6, 16);
        cx.restore();
      } else {
        // Rakete
        cx.fillStyle = '#f1f1f1';
        cx.fillRect(tx + 24, unten - 34, 12, 30);
        cx.beginPath();
        cx.moveTo(tx + 24, unten - 34);
        cx.lineTo(tx + 30, unten - 46);
        cx.lineTo(tx + 36, unten - 34);
        cx.fill();
        cx.fillStyle = '#c2410c';
        cx.beginPath();
        cx.moveTo(tx + 24, unten - 4); cx.lineTo(tx + 18, unten); cx.lineTo(tx + 24, unten - 12);
        cx.moveTo(tx + 36, unten - 4); cx.lineTo(tx + 42, unten); cx.lineTo(tx + 36, unten - 12);
        cx.fill();
        cx.fillStyle = '#5b7ea8';
        cx.beginPath();
        cx.arc(tx + 30, unten - 24, 3, 0, 6.283);
        cx.fill();
      }
    } else if (art === 'Flagge') {
      const fx = x0 + tw + 4;
      cx.strokeStyle = '#3d4a57';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(fx - 4, unten);
      cx.lineTo(fx + 30, unten - 46);
      cx.stroke();
      const w = Math.sin(this.t * 3) * 2;
      cx.fillStyle = '#c2410c';
      cx.beginPath();
      cx.moveTo(fx + 30, unten - 46);
      cx.quadraticCurveTo(fx + 44, unten - 50 + w, fx + 58, unten - 44);
      cx.lineTo(fx + 52, unten - 30 + w);
      cx.quadraticCurveTo(fx + 38, unten - 34 - w, fx + 24, unten - 37);
      cx.closePath();
      cx.fill();
    } else if (art === 'Turmuhr') {
      const mx = x0 + tw / 2;
      const my = y + FH / 2 - 14;
      cx.fillStyle = '#fbfaf6';
      cx.strokeStyle = '#3d4a57';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(mx, my, 17, 0, 6.283);
      cx.fill();
      cx.stroke();
      const d = new Date();
      const std = ((d.getHours() % 12) + d.getMinutes() / 60) / 12;
      const min = d.getMinutes() / 60;
      cx.lineCap = 'round';
      for (const [anteil, laenge, breite] of [[std, 9, 2.4], [min, 13, 1.6]]) {
        const w = anteil * 6.283 - Math.PI / 2;
        cx.lineWidth = breite;
        cx.beginPath();
        cx.moveTo(mx, my);
        cx.lineTo(mx + Math.cos(w) * laenge, my + Math.sin(w) * laenge);
        cx.stroke();
      }
    } else if (art === 'Antenne') {
      const ax = x0 + tw + 2;
      cx.fillStyle = '#7e7468';
      cx.fillRect(ax - 2, unten, 26, 5);
      cx.strokeStyle = '#3d4a57';
      cx.lineWidth = 1.4;
      cx.beginPath();
      cx.moveTo(ax + 6, unten);
      cx.lineTo(ax + 12, unten - 52);
      cx.lineTo(ax + 18, unten);
      for (let k = 1; k < 6; k++) {
        const yy = unten - k * 9;
        const b = 6 - k;
        cx.moveTo(ax + 12 - b, yy);
        cx.lineTo(ax + 12 + b, yy);
      }
      cx.stroke();
      cx.fillStyle = Math.sin(this.t * 3) > 0 ? '#ff4d3d' : '#7a2a24';
      cx.beginPath();
      cx.arc(ax + 12, unten - 54, 2.6, 0, 6.283);
      cx.fill();
    }
  }

  kran(x0, spitze, tw, yNeu) {
    const { cx } = this;
    // Dachplatte
    cx.fillStyle = '#6f675d';
    cx.fillRect(x0 - 4, spitze - 4, tw + 8, 5);

    const gelb = '#e9a823';
    const dunkel = '#7a5410';
    const mastX = x0 + 18;
    const mastH = 108;
    const top = spitze - 4 - mastH;
    // Mast als Gitter
    cx.strokeStyle = gelb;
    cx.lineWidth = 2;
    cx.strokeRect(mastX, top, 12, mastH);
    cx.lineWidth = 1;
    cx.beginPath();
    for (let yy = top; yy < top + mastH - 1; yy += 12) {
      cx.moveTo(mastX, yy);
      cx.lineTo(mastX + 12, yy + 12);
      cx.moveTo(mastX + 12, yy);
      cx.lineTo(mastX, yy + 12);
    }
    cx.stroke();
    // Ausleger
    const auslegerL = tw * 0.78;
    cx.fillStyle = gelb;
    cx.fillRect(mastX - 34, top - 6, auslegerL + 34, 6);
    cx.strokeStyle = dunkel;
    cx.lineWidth = 1;
    cx.beginPath();
    for (let x = mastX - 34; x < mastX + auslegerL; x += 10) {
      cx.moveTo(x, top - 6);
      cx.lineTo(x + 5, top);
    }
    cx.stroke();
    // Gegengewicht und Kabine
    cx.fillStyle = '#5e646b';
    cx.fillRect(mastX - 32, top, 16, 12);
    cx.fillStyle = gelb;
    cx.fillRect(mastX + 12, top, 12, 10);
    cx.fillStyle = '#bfe0f2';
    cx.fillRect(mastX + 15, top + 2, 6, 5);
    // Spitze mit Abspannung
    cx.strokeStyle = dunkel;
    cx.beginPath();
    cx.moveTo(mastX + 6, top - 22);
    cx.lineTo(mastX - 32, top - 6);
    cx.moveTo(mastX + 6, top - 22);
    cx.lineTo(mastX + auslegerL, top - 6);
    cx.stroke();
    cx.fillStyle = gelb;
    cx.fillRect(mastX + 3, top - 22, 6, 16);

    // Laufkatze über der Turmmitte, Seil zum Haken oder zur neuen Etage
    const katzeX = x0 + tw / 2;
    cx.fillStyle = '#3d4a57';
    cx.fillRect(katzeX - 6, top, 12, 5);
    const hakenY = yNeu !== null ? yNeu - 16 : spitze - 34;
    cx.strokeStyle = '#3d4a57';
    cx.lineWidth = 1;
    cx.beginPath();
    cx.moveTo(katzeX, top + 5);
    cx.lineTo(katzeX, hakenY);
    if (yNeu !== null) {
      // zwei Seile zu den Ecken der neuen Etage
      cx.moveTo(katzeX, hakenY);
      cx.lineTo(x0 + 20, yNeu);
      cx.moveTo(katzeX, hakenY);
      cx.lineTo(x0 + tw - 20, yNeu);
    }
    cx.stroke();
    if (yNeu === null) {
      cx.lineWidth = 2;
      cx.beginPath();
      cx.arc(katzeX, hakenY + 4, 4, -Math.PI / 2, Math.PI * 0.9);
      cx.stroke();
    }
  }

  teilchenZeichnen() {
    const { cx } = this;
    for (const p of this.teilchen) {
      cx.globalAlpha = clamp(p.leben / (p.konfetti ? 1 : 0.6));
      cx.fillStyle = p.farbe;
      if (p.konfetti) {
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.rot);
        cx.fillRect(-4, -2.5, 8, 5);
        cx.restore();
      } else {
        cx.beginPath();
        cx.arc(p.x, p.y, p.rakete ? 2.5 : 2, 0, 6.283);
        cx.fill();
      }
    }
    cx.globalAlpha = 1;
  }
}
