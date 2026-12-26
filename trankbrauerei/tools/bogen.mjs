// Kontrollbogen: alle Gegenstände in allen Zuständen auf hellem und dunklem Grund. node trankbrauerei/tools/bogen.mjs > bogen.html
import * as G from '../js/grafik.js';
const k = (vb, w, i) => `<svg viewBox="${vb}" width="${w}">${i}</svg>`;
const reihe = (i) => `<div class="r">${i}</div><div class="r d">${i}</div>`;
const ku = ['wartet', 'erklaert', 'freut', 'warnt', 'duckt'].map((h) => k('0 0 480 560', 230, G.kunigunde(h))).join('');
const ke = [{}, { fuell: [3, 8], nenner: 8 }, { fuell: [11, 12], nenner: 12, druck: 1 }, { fuell: [1, 4], nenner: 4, druck: 2 }, { fuell: [1, 1], druck: 3, schaum: 1, feuer: false, dampf: false }].map((o) => k('20 -170 680 800', 250, G.kessel(o))).join('');
const fl = [k('-10 -110 250 420', 200, G.presse({ z: 12, n: 18, farbe: 'org', form: 0, tag: 36 })), ...[[1, 2, 'vio', 0], [1, 3, 'blu', 1], [1, 6, 'org', 2], [5, 12, 'grn', 0]].map(([z, n, farbe, form]) => k('30 0 190 280', 130, G.flasche({ z, n, farbe, form }))),
  k('10 40 290 410', 250, G.messglas({ menge: [2, 3], links: { n: 3, marke: 2 }, rechts: { n: 12, marke: 8, passende: 3 } })), k('10 40 290 410', 250, G.messglas({ menge: [12, 18], links: { n: 18, marke: 12 }, rechts: { frage: 9, falsch: [2, 9] } })), k('0 0 300 300', 170, G.druckanzeige(2))].join('');
process.stdout.write(`<!doctype html><meta charset=utf-8><style>body{margin:0}.r{display:flex;gap:16px;align-items:end;padding:12px;background:#e9e2d6}.d{background:#1d1b19}</style>${G.DEFS}<div class=r>${ku}</div><div class="r d">${ke}</div><div class=r>${fl}</div>`);
