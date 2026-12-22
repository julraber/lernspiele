export const $ = (s, r = document) => r.querySelector(s);

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function mischen(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Zahlen mit halben Punkten deutsch schreiben: 7,5
export const zahl = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
export const punkteText = (n) => `${zahl(n)} ${n === 1 ? 'Punkt' : 'Punkte'}`;
