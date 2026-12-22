// Hilfen: Text, Vorlesen, Geräusche, Bilder, Ziehen und Antippen, Kuppels Sprechblase
import { kuppel } from './art.js';
import { icon } from './icons.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const markHtml = (t) => esc(t).replace(/\[(.+?)\]/g, '<mark class="hl">$1</mark>');
export const plain = (t) => t.replace(/[[\]]/g, '');
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
export const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// ---------------------------------------------------------------- Vorlesen

let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === 'de-DE' && /Anna|Helena|Petra|Google/.test(v.name)) || vs.find((v) => v.lang?.startsWith('de')) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
export const canSpeak = () => 'speechSynthesis' in window;
export function speak(text) {
  if (!canSpeak()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(plain(text).replace(/…,?\s*/, ''));
    u.lang = 'de-DE';
    if (voice) u.voice = voice;
    u.rate = 0.92;
    speechSynthesis.speak(u);
  } catch {
    /* keine Stimme: der Text bleibt sichtbar */
  }
}

// ---------------------------------------------------------------- Geräusche (selbst erzeugt, keine Dateien)

let ac = null;
let soundOn = true;
export const setSound = (on) => (soundOn = on);
function audio() {
  if (!soundOn) return null;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch {
    return null;
  }
}
function noise(a, dur) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  return src;
}
function env(a, node, t0, peak, att, dur) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  node.connect(g);
  g.connect(a.destination);
  return g;
}
export const sfx = {
  whistle() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    for (const f of [740, 932, 1108]) {
      const o = a.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.08);
      env(a, o, t, 0.05, 0.05, 0.75);
      o.start(t);
      o.stop(t + 0.8);
    }
  },
  clack() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    for (const dt of [0, 0.11]) {
      const n = noise(a, 0.06);
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1800;
      n.connect(f);
      env(a, f, t + dt, 0.35, 0.004, 0.06);
      n.start(t + dt);
    }
  },
  hiss() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const n = noise(a, 1.2);
    const f = a.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2500;
    n.connect(f);
    env(a, f, t, 0.16, 0.05, 1.1);
    n.start(t);
  },
  screech() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(2300, t);
    o.frequency.linearRampToValueAtTime(2600, t + 1.2);
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2500;
    f.Q.value = 8;
    o.connect(f);
    env(a, f, t, 0.03, 0.08, 1.3);
    o.start(t);
    o.stop(t + 1.4);
  },
  grind() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(55, t);
    o.frequency.linearRampToValueAtTime(70, t + 1.1);
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 400;
    o.connect(f);
    env(a, f, t, 0.12, 0.1, 1.2);
    o.start(t);
    o.stop(t + 1.3);
  },
  spray() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const n = noise(a, 0.8);
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 5000;
    n.connect(f);
    env(a, f, t, 0.12, 0.08, 0.75);
    n.start(t);
  },
  stamp() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(60, t + 0.15);
    env(a, o, t, 0.3, 0.005, 0.2);
    o.start(t);
    o.stop(t + 0.25);
  },
  ok() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    [523, 784].forEach((f, i) => {
      const o = a.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      env(a, o, t + i * 0.09, 0.08, 0.01, 0.3);
      o.start(t + i * 0.09);
      o.stop(t + i * 0.09 + 0.35);
    });
  },
  no() {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    o.frequency.linearRampToValueAtTime(170, t + 0.25);
    env(a, o, t, 0.08, 0.01, 0.3);
    o.start(t);
    o.stop(t + 0.32);
  },
};

// ---------------------------------------------------------------- Bilder aus dem Ordner bilder/ (wenn vorhanden)

export const bild = (name, alt = '') => `<img class="bild" src="bilder/${name}.webp" data-png="bilder/${name}.png" alt="${esc(alt)}" decoding="async">`;
export function wireBilder(root) {
  root.querySelectorAll('img.bild:not([data-wired])').forEach((img) => {
    img.dataset.wired = '1';
    const ok = () => {
      img.classList.add('loaded');
      img.dispatchEvent(new Event('bild-loaded', { bubbles: true }));
    };
    const fail = () => {
      if (img.dataset.png && !img.dataset.tried) {
        img.dataset.tried = '1';
        img.src = img.dataset.png;
      } else img.remove();
    };
    if (img.complete && img.naturalWidth) ok();
    else {
      img.addEventListener('load', ok);
      img.addEventListener('error', fail);
    }
  });
}

// ---------------------------------------------------------------- Ziehen und Antippen

// Macht ein Element zieh- und antippbar. onDrop bekommt das Element unter dem Finger.
export function draggable(el, { onTap, onDrop, scale = () => 1, enabled = () => true }) {
  let start = null;
  let dragging = false;
  el.addEventListener('pointerdown', (e) => {
    if (!enabled() || e.button > 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragging = false;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragging && Math.hypot(dx, dy) > 7) {
      dragging = true;
      el.classList.add('dragging');
    }
    if (dragging) {
      const s = scale();
      el.style.transform = `translate(${dx / s}px, ${dy / s}px)`;
    }
  });
  const end = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const was = dragging;
    start = null;
    dragging = false;
    if (!was) {
      onTap?.(e);
      return;
    }
    el.style.pointerEvents = 'none';
    const under = document.elementFromPoint(e.clientX, e.clientY);
    el.style.pointerEvents = '';
    el.classList.remove('dragging');
    el.classList.add('snap');
    el.style.transform = '';
    setTimeout(() => el.classList.remove('snap'), 320);
    onDrop?.(under, e);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', (e) => {
    if (!start) return;
    start = null;
    dragging = false;
    el.classList.remove('dragging');
    el.style.transform = '';
  });
  el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && enabled()) {
      e.preventDefault();
      onTap?.(e);
    }
  });
}

// ---------------------------------------------------------------- Kuppels Sprechblase

export function kuppelBox(host) {
  host.classList.add('kuppel');
  host.innerHTML = `<div class="kuppel-pic"><span class="kuppel-fallback"></span></div><div class="bubble" aria-live="polite"><p class="bubble-text"></p></div>`;
  const pic = host.querySelector('.kuppel-pic');
  const fallback = host.querySelector('.kuppel-fallback');
  const text = host.querySelector('.bubble-text');
  let pose = null;
  // Sobald ein Bild von Kuppel geladen ist, bleibt die Zeichnung verborgen (kein Flackern beim Posenwechsel)
  pic.addEventListener('bild-loaded', () => pic.classList.add('photo'));
  return {
    say(p, html, kind = '') {
      if (p !== pose) {
        pose = p;
        fallback.innerHTML = kuppel(p);
        pic.querySelector('img')?.remove();
        pic.insertAdjacentHTML('beforeend', bild('kuppel-' + p));
        wireBilder(pic);
        pic.classList.remove('pop');
        void pic.offsetWidth;
        pic.classList.add('pop');
      }
      host.dataset.kind = kind;
      host.dataset.pose = p;
      text.innerHTML = html;
      host.classList.remove('fresh');
      void host.offsetWidth;
      host.classList.add('fresh');
    },
  };
}

export const speakerBtn = (id = '') => (canSpeak() ? `<button type="button" class="icon-btn speak" ${id ? `id="${id}"` : 'data-speak'} aria-label="Satz vorlesen" title="Vorlesen">${icon('volume', 18)}</button>` : '');
