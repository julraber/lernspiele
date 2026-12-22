// Kleine Bausteine, die überall gebraucht werden
import { icon } from './icons.js';
import { PEOPLE, TOPICS, INFLUENCER } from './content.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// Ein Bild aus dem Ordner bilder/. Zuerst wird die kleine WebP-Datei geladen, sonst das PNG.
// Fehlen beide, bleibt eine ruhige Fläche stehen (im Lehrkraft-Modus mit dem Dateinamen, siehe BILDER.md).
export function pic(file, alt = '', cls = '', fallbackIcon = 'image') {
  const base = 'bilder/' + esc(file).replace(/\.png$/, '');
  return `<figure class="pic ${cls}" data-file="${esc(file)}"><span class="pic-empty">${icon(fallbackIcon, 24)}</span><img src="${base}.webp" data-png="${base}.png" alt="${esc(alt)}" decoding="async"></figure>`;
}

// Nach jedem Neuzeichnen aufrufen: blendet fehlende Bilder aus
export function wirePics(root) {
  root.querySelectorAll('.pic img').forEach((img) => {
    const ok = () => img.closest('.pic').classList.add('loaded');
    const fail = () => {
      // keine WebP-Datei: einmal das PNG versuchen
      if (img.dataset.png) {
        const png = img.dataset.png;
        delete img.dataset.png;
        img.addEventListener('error', fail, { once: true });
        img.addEventListener('load', ok, { once: true });
        img.src = png;
        return;
      }
      img.closest('.pic').classList.add('missing');
    };
    if (img.complete) (img.naturalWidth ? ok : fail)();
    else {
      img.addEventListener('error', fail, { once: true });
      img.addEventListener('load', ok, { once: true });
    }
  });
}

export function person(key, size = 'md') {
  const p = PEOPLE[key];
  return pic(p.bild, `${p.name}, ${p.role}`, `avatar ${size}`, 'user');
}

// Ada spricht
export function ada(html) {
  return `<div class="ada">${person('ada')}<div class="bubble"><span class="who">Ada · Teamleitung</span><p>${html}</p></div></div>`;
}

export function topicThumb(t, cls = '') {
  const tp = TOPICS[t];
  return pic(tp.bild, tp.name, `thumb ${cls}`, tp.icon);
}

// Ein Influencer-Post, wie er in Flixo aussieht
export function post(p) {
  const who = INFLUENCER[p.who];
  return `<article class="post">
    <header class="post-head"><span class="post-av">${who.initial}</span><span><b>${who.handle}</b><span class="meta">${who.follower}</span></span></header>
    ${p.label ? `<p class="post-label">${esc(p.label)}</p>` : ''}
    ${pic(p.bild, 'Foto im Post', 'post-img', 'camera')}
    <p class="post-text">${esc(p.text)}</p>
    <footer class="post-foot">${icon('heart', 18)}${icon('message', 18)}${icon('share', 18)}</footer>
  </article>`;
}

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
