// Die fünf Stationen. Jede hat: name(t), szene(t, z, schmal), start(c), hilfe(c), loesung(t).
// c ist der Ablauf aus station.js: c.t Aufgabe, c.z Zwischenstand, c.blatt Arbeitsblatt, c.pruefe, c.fertig, c.zeichne.
import * as M from './mathe.js';
import { flasche, svg } from './grafik.js';
import { bruch, bruchFeld, feld, icon, lies, literStreifen, reihe, warte } from './ui.js';

const FARBE = ['org', 'vio', 'blu', 'grn'];
const teiler = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
const chips = (legende) => `<fieldset class="chips"><legend>${legende}</legend><div class="chip-reihe">${[2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button type="button" class="chip" data-chip="${k}" aria-pressed="false">${k}</button>`).join('')}</div></fieldset>`;
function chipWahl(c, beiWahl) {
  c.auf('click', '.chip', (b) => {
    c.z.k = Number(b.dataset.chip);
    c.blatt.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b));
    beiWahl();
  });
}
const zahlenreihe = (n, bis, marke) => `<p class="reihe"><span>${n}er-Reihe</span>${reihe(n, bis).map((x) => `<span class="reihe-zahl${x === marke ? ' treffer' : ''}">${x}</span>`).join('')}</p>`;

// ---------- 1 Etikettenkeller

const kuerzen = {
  name: (t) => `Etikett ${M.s(t.b)}`,
  szene(t, z, schmal) {
    const cur = z.cur || t.b;
    const neu = !M.gleich(cur, [0, 1]) && cur[1] !== t.b[1];
    const glas = { menge: t.b, farbe: FARBE[t.farbe || 0], links: { n: t.b[1], marke: t.b[0], passende: neu ? cur[1] : 0, gross: schmal ? 23 : 21 },
      rechts: neu ? { n: cur[1], marke: cur[0], passende: t.b[1], gross: schmal ? 23 : 21, falsch: z.falsch } : { falsch: z.falsch, gross: schmal ? 23 : 21 } };
    const pr = { z: cur[0], n: cur[1], farbe: FARBE[t.farbe || 0], form: t.farbe || 0, siegel: z.siegel, tag: schmal ? 38 : 33, ohneZahl: schmal };
    return schmal
      ? { vw: 540, vh: 450, mitte: 620, objekte: [{ art: 'presse', x: 476, s: 0.98, opt: pr }, { art: 'messglas', x: 742, s: 0.94, opt: glas }] }
      : { vw: 920, vh: 590, mitte: 620, objekte: [{ art: 'presse', x: 300, s: 1.05, opt: pr }, { art: 'messglas', x: 566, s: 0.98, opt: glas }, { art: 'kessel', x: 856, s: 0.6, opt: { gross: 26 } }] };
  },
  start(c) {
    const { t, z } = c;
    z.cur ||= t.b; z.weg ||= [t.b];
    const malen = () => {
      const [a, b] = z.cur; const k = z.k;
      c.blatt.innerHTML = `<h2>Etikett kürzen</h2>
        ${z.weg.length > 1 ? `<p class="verlauf">${z.weg.map((x) => bruch(...x)).join('<span class="op">=</span>')}</p>` : ''}
        ${chips('Oben und unten teilen durch')}
        <div class="rechnung">${k ? bruch(`${a} : ${k}`, `${b} : ${k}`, 'gross') : bruch(a, b, 'gross')}<span class="op">=</span>${bruchFeld('a', 'b', 'Neues Etikett')}</div>
        ${c.ziffern()}
        <div class="knoepfe"><button class="knopf primaer">Etikett drucken</button><button type="button" class="knopf" data-stempel>${icon('stempel')} Vollständig gekürzt</button></div>`;
      if (k) c.blatt.querySelector(`[data-chip="${k}"]`).setAttribute('aria-pressed', 'true');
    };
    malen();
    chipWahl(c, () => { const alt = ['a', 'b'].map((n) => c.blatt.querySelector(`[name=${n}]`).value); malen(); ['a', 'b'].forEach((n, i) => { c.blatt.querySelector(`[name=${n}]`).value = alt[i]; }); c.hilfeZeigen(); c.fokus('[name=a]'); });
    c.absenden(async () => {
      const ein = [lies(c.blatt, 'a'), lies(c.blatt, 'b')];
      const r = M.pruefeKuerzen(z.cur, z.k, ein);
      z.falsch = !r.ok && r.art && ein[0] && ein[1] && !M.gleich(ein, t.b) ? ein : null;
      if (!c.pruefe(r)) return;
      c.sperren(true);
      await c.buehne.presseDruecken();
      if (!c.lebt()) return;
      z.cur = r.neu; z.weg.push(r.neu); z.k = 0;
      c.zeichne(); malen(); c.hilfeZeigen(); c.sperren(false);
      c.sag(`${M.s(t.b)} und ${M.s(r.neu)} stehen im Messglas auf derselben Höhe. Geht es noch kleiner, oder stempelst du?`, 'info');
      c.fokus('.chip');
    });
    c.auf('click', '[data-stempel]', async () => {
      if (!c.pruefe(M.pruefeStempel(z.cur, z.weg.length - 1))) return;
      c.sperren(true);
      await c.buehne.presseDruecken();
      if (!c.lebt()) return;
      z.siegel = true; z.falsch = null; c.zeichne();
      c.fertig(z.weg.length > 1 ? `Vollständig gekürzt. In der Flasche ist noch genauso viel wie vorher.` : `${z.cur[0]} und ${z.cur[1]} haben keinen gemeinsamen Teiler. Dieses Etikett war schon fertig.`);
    });
  },
  hilfe: ({ z, t }) => { const [a, b] = z.cur || t.b; return `<p>Zahlen, die in beiden Reihen stehen, sind gemeinsame Teiler.</p><p class="reihe"><span>Teiler von ${a}</span>${teiler(a).map((x) => `<span class="reihe-zahl">${x}</span>`).join('')}</p><p class="reihe"><span>Teiler von ${b}</span>${teiler(b).map((x) => `<span class="reihe-zahl">${x}</span>`).join('')}</p>`; },
  loesung: (t) => (M.gekuerzt(t.b) ? `${bruch(...t.b, 'gross')}<span class="wort">ist vollständig gekürzt</span>` : `${bruch(...t.b, 'gross')}<span class="op">=</span>${bruch(...M.kuerzen(t.b), 'gross')}`),
  endstand: (t) => ({ cur: M.kuerzen(t.b), siegel: true }),
};

// ---------- 2 Messkammer

const erweitern = {
  name: (t) => `${M.s(t.b)} auf Nenner ${t.m}`,
  szene(t, z, schmal) {
    const [a, n] = t.b; const gross = schmal ? 23 : 21; const passt = t.m % n === 0;
    const rechts = z.fertig ? (passt ? { n: t.m, marke: (a * t.m) / n, passende: n, gross } : { n: t.m, gross }) : z.druck >= 2 ? { n: t.m, passende: passt ? 0 : 1, gross } : { frage: t.m, gross };
    const glas = { menge: t.b, farbe: 'grn', links: { n, marke: a, passende: z.fertig && passt ? t.m : 0, gross }, rechts };
    return schmal ? { vw: 420, vh: 460, mitte: 620, objekte: [{ art: 'messglas', x: 620, s: 1, opt: glas }] }
      : { vw: 920, vh: 590, mitte: 620, objekte: [{ art: 'messglas', x: 400, s: 1.16, opt: glas }, { art: 'kessel', x: 810, s: 0.72, opt: { gross: 24 } }] };
  },
  start(c) {
    const { t, z } = c; const [a, n] = t.b;
    const malen = () => {
      c.blatt.innerHTML = `<h2>Skala mit ${t.m} Teilen</h2>${chips('Oben und unten multiplizieren mit')}
        <div class="rechnung">${z.k ? bruch(`${a} · ${z.k}`, `${n} · ${z.k}`, 'gross') : bruch(a, n, 'gross')}<span class="op">=</span>${bruchFeld('a', '', 'Rechte Skala', t.m)}</div>
        ${c.ziffern()}
        <div class="knoepfe"><button class="knopf primaer">Skala gravieren</button><button type="button" class="knopf" data-nicht>Skala passt nicht</button></div>`;
      if (z.k) c.blatt.querySelector(`[data-chip="${z.k}"]`).setAttribute('aria-pressed', 'true');
    };
    malen();
    chipWahl(c, () => { const alt = c.blatt.querySelector('[name=a]').value; malen(); c.blatt.querySelector('[name=a]').value = alt; c.hilfeZeigen(); c.fokus('[name=a]'); });
    c.absenden(() => {
      const r = M.pruefeErweitern(t.b, t.m, z.k, lies(c.blatt, 'a'));
      if (!c.pruefe(r)) return;
      z.fertig = true; c.zeichne();
      c.fertig(`Beide Skalen zeigen dieselbe Höhe: ${M.s(t.b)} und ${M.s([a * z.k, t.m])}. Rechts sind nur die Striche feiner.`);
    });
    c.auf('click', '[data-nicht]', () => {
      if (!c.pruefe(M.pruefePasstNicht(t.b, t.m))) return;
      z.fertig = true; c.zeichne();
      c.fertig(`${t.m} steht nicht in der ${n}er-Reihe. Zwischen den Strichen der rechten Skala gibt es für ${M.s(t.b)} keinen passenden.`);
    });
  },
  hilfe: ({ t }) => `<p>Steht ${t.m} in der ${t.b[1]}er-Reihe? An welcher Stelle?</p>${zahlenreihe(t.b[1], t.m + 1)}`,
  loesung: (t) => (t.m % t.b[1] ? `${bruch(...t.b, 'gross')}<span class="wort">passt nicht auf eine Skala mit ${t.m} Teilen</span>` : `${bruch(...t.b, 'gross')}<span class="op">=</span>${bruch((t.b[0] * t.m) / t.b[1], t.m, 'gross')}`),
  endstand: () => ({ fertig: true }),
};

// ---------- 3 und 4: Addieren

function kesselSzene(t, z, schmal) {
  const tags = z.auf || t.z;
  const sm = z.summe || M.plus(...t.z);
  const n = z.N || (t.st === 3 ? t.z[0][1] : 0);
  const topf = { fuell: z.gegossen ? sm : [0, 1], nenner: z.gegossen ? sm[1] : n, gross: schmal ? 34 : 22, anzeige: !schmal };
  const fl = (i) => ({ z: tags[i][0], n: tags[i][1], menge: t.z[i], farbe: i ? 'blu' : 'org', form: i + (t.st === 4 ? 1 : 0), leer: z.gegossen, tag: schmal ? 40 : 34, ohneZahl: schmal });
  return schmal
    ? { vw: 560, vh: 420, mitte: 620, objekte: [{ art: 'flasche', key: 'f0', x: 392, s: 0.84, opt: fl(0) }, { art: 'flasche', key: 'f1', x: 530, s: 0.84, opt: fl(1) }, { art: 'kessel', x: 766, s: 0.55, opt: topf }] }
    : { vw: 920, vh: 600, mitte: 620, objekte: [{ art: 'flasche', key: 'f0', x: 262, s: 1.2, opt: fl(0) }, { art: 'flasche', key: 'f1', x: 456, s: 1.2, opt: fl(1) }, { art: 'kessel', x: 780, s: 0.78, opt: topf }] };
}
async function eingiessen(c, n) {
  const [x, y] = c.t.z; const eins = x[0] / x[1]; const zwei = eins + y[0] / y[1];
  c.sperren(true);
  await c.buehne.giessen('f0', 0, eins);
  if (c.lebt()) await c.buehne.giessen('f1', eins, zwei);
  if (!c.lebt()) return false;
  c.z.summe = n; c.z.gegossen = true; c.zeichne(); c.sperren(false);
  return true;
}
const kuerzFrage = (c, sm) => `<div class="rechnung">${bruch(...sm, 'gross')}<span class="op">=</span>${bruchFeld('a', 'b', 'Gekürzte Summe')}</div>${c.ziffern()}<div class="knoepfe"><button class="knopf primaer">Kürzen</button><button type="button" class="knopf" data-schon>Ist schon gekürzt</button></div>`;
function kuerzBinden(c, sm, fertig) {
  c.absenden(() => { if (c.pruefe(M.pruefeGekuerzt(sm, [lies(c.blatt, 'a'), lies(c.blatt, 'b')]))) fertig(M.kuerzen(sm)); });
  c.auf('click', '[data-schon]', () => { if (c.pruefe(M.pruefeUnkuerzbar(sm))) fertig(sm); });
}
const summenText = (t) => { const e = M.kuerzen(M.plus(...t.z)); const rest = M.kuerzen(M.minus([1, 1], e)); return `Im Kessel sind jetzt ${M.s(e)} Liter. Bis zum Rand fehlen noch ${M.s(rest)}.`; };

const gleiche = {
  name: (t) => `Rezept ${M.s(t.z[0])} + ${M.s(t.z[1])}`,
  szene: kesselSzene,
  start(c) {
    const { t, z } = c; const [x, y] = t.z; const n = x[1];
    if (!z.summe) {
      c.blatt.innerHTML = `<h2>Wie viel kommt in den Kessel?</h2><div class="rechnung">${bruch(...x, 'gross')}<span class="op">+</span>${bruch(...y, 'gross')}<span class="op">=</span>${bruchFeld('p', 'q', 'Summe')}</div>${c.ziffern()}<div class="knoepfe"><button class="knopf primaer">In den Kessel gießen</button></div>`;
      c.absenden(async () => {
        const ein = [lies(c.blatt, 'p'), lies(c.blatt, 'q')];
        const r = M.pruefeSumme(x[0], y[0], n, ein);
        if (!c.pruefe(r)) return;
        c.sag('Stimmt. Ich gieße beide Zutaten ein.', 'ok');
        if (!(await eingiessen(c, ein))) return;
        if (M.gekuerzt(ein) && ein[1] !== n) { c.fertig(`Gleich gekürzt. ${summenText(t)}`); return; }
        c.neuStart();
        c.sag(`Der Kessel zeigt ${M.s(ein)}. Lässt sich der Bruch noch kürzen?`);
      });
      return;
    }
    c.blatt.innerHTML = `<h2>Lässt sich die Summe kürzen?</h2><p class="verlauf">${bruch(...x)}<span class="op">+</span>${bruch(...y)}<span class="op">=</span>${bruch(...z.summe)}</p>${kuerzFrage(c, z.summe)}`;
    kuerzBinden(c, z.summe, (e) => { z.summe = e; c.zeichne(); c.fertig(summenText(t)); });
  },
  hilfe: ({ t, z }) => (z.summe ? `<p>Suche eine Zahl, die in beiden steckt.</p><p class="reihe"><span>Teiler von ${z.summe[0]}</span>${teiler(z.summe[0]).map((x) => `<span class="reihe-zahl">${x}</span>`).join('')}</p><p class="reihe"><span>Teiler von ${z.summe[1]}</span>${teiler(z.summe[1]).map((x) => `<span class="reihe-zahl">${x}</span>`).join('')}</p>`
    : `<p>1 Liter in ${t.z[0][1]} gleichen Teilen. Zähle die gefüllten.</p>${literStreifen([t.z[0][0], t.z[1][0]], t.z[0][1])}`),
  loesung(t) { const sm = [t.z[0][0] + t.z[1][0], t.z[0][1]]; return `${bruch(...t.z[0], 'gross')}<span class="op">+</span>${bruch(...t.z[1], 'gross')}<span class="op">=</span>${bruch(...sm, 'gross')}${M.gekuerzt(sm) ? '' : `<span class="op">=</span>${bruch(...M.kuerzen(sm), 'gross')}`}`; },
  endstand: (t) => ({ gegossen: true, summe: M.kuerzen(M.plus(...t.z)) }),
};

const SCHRITTE = ['Gemeinsamer Nenner', 'Beide Brüche erweitern', 'Zähler addieren', 'Summe kürzen'];
const ungleiche = {
  name: gleiche.name,
  szene: kesselSzene,
  start(c) {
    const { t, z } = c; const [x, y] = t.z;
    z.schritt ||= 0; const N = z.N; const auf = z.auf;
    const erledigt = [N, auf && `${bruch(...auf[0])}<span class="op">+</span>${bruch(...auf[1])}`, z.summe && bruch(...z.summe)];
    const innen = [
      () => `<p class="klein">Eine Zahl aus der ${x[1]}er-Reihe und der ${y[1]}er-Reihe.</p><div class="rechnung"><label class="wort" for="tb-n">Nenner</label>${feld('n', 'Gemeinsamer Nenner').replace('<input', '<input id="tb-n"')}</div>`,
      () => `<div class="rechnung">${bruch(...x, 'gross')}<span class="op">=</span>${bruchFeld('a', '', `${M.s(x)} erweitert`, N)}<span class="abstand"></span>${bruch(...y, 'gross')}<span class="op">=</span>${bruchFeld('b', '', `${M.s(y)} erweitert`, N)}</div>`,
      () => `<div class="rechnung">${bruch(...auf[0], 'gross')}<span class="op">+</span>${bruch(...auf[1], 'gross')}<span class="op">=</span>${bruchFeld('p', 'q', 'Summe')}</div>`,
      () => kuerzFrage(c, z.summe),
    ][z.schritt]();
    const knopf = ['Nenner prüfen', 'Etiketten drucken', 'In den Kessel gießen'][z.schritt];
    c.blatt.innerHTML = `<h2>${bruch(...x)}<span class="op">+</span>${bruch(...y)}</h2><ol class="schritte">${SCHRITTE.map((s, i) => `<li class="${i < z.schritt ? 'erledigt' : i === z.schritt ? 'jetzt' : ''}"${i === z.schritt ? ' aria-current="step"' : ''}><p class="schritt-titel"><span class="schritt-nr">${i < z.schritt ? icon('haken', 14) : i + 1}</span>${s}${i < z.schritt ? `<span class="schritt-wert">${erledigt[i]}</span>` : ''}</p>${i === z.schritt ? `<div class="schritt-innen">${innen}${knopf ? `${c.ziffern()}<div class="knoepfe"><button class="knopf primaer">${knopf}</button></div>` : ''}</div>` : ''}</li>`).join('')}</ol>`;
    const weiter = (text) => { z.schritt++; c.zeichne(); c.neuStart(); c.sag(text, 'ok'); };
    if (z.schritt === 0) c.absenden(() => {
      const n = lies(c.blatt, 'n'); const r = M.pruefeNenner(x, y, n);
      if (!c.pruefe(r)) return;
      z.N = n; weiter(r.kleinster ? `${n} steht in beiden Reihen, und zwar als kleinste Zahl. Damit rechnet es sich am leichtesten.` : `${n} steht in beiden Reihen und funktioniert. Es gibt noch eine kleinere, aber du darfst damit weiterrechnen.`);
    });
    if (z.schritt === 1) c.absenden(() => {
      const ein = [lies(c.blatt, 'a'), lies(c.blatt, 'b')]; const r = M.pruefeAufNenner(x, y, N, ein);
      if (!c.pruefe(r)) { if (r.stelle != null) c.blatt.querySelector(`[name=${'ab'[r.stelle]}]`)?.classList.add('falsch'); return; }
      z.auf = [[ein[0], N], [ein[1], N]]; weiter('Jetzt haben beide Etiketten denselben Nenner. In den Flaschen ist gleich viel wie vorher.');
    });
    if (z.schritt === 2) c.absenden(async () => {
      const ein = [lies(c.blatt, 'p'), lies(c.blatt, 'q')];
      if (!c.pruefe(M.pruefeSumme(auf[0][0], auf[1][0], N, ein))) return;
      c.sag('Stimmt. Ich gieße beide Zutaten ein.', 'ok');
      if (!(await eingiessen(c, ein))) return;
      if (M.gekuerzt(ein) && ein[1] !== N) { c.fertig(`Gleich gekürzt. ${summenText(t)}`); return; }
      z.schritt = 3; c.neuStart(); c.sag(`Der Kessel zeigt ${M.s(ein)}. Lässt sich der Bruch noch kürzen?`);
    });
    if (z.schritt === 3) kuerzBinden(c, z.summe, (e) => { z.summe = e; c.zeichne(); c.fertig(summenText(t)); });
  },
  hilfe(c) {
    const { t, z } = c; const [x, y] = t.z;
    if (!z.schritt) { const k = M.kgV(x[1], y[1]); return `<p>Welche Zahl steht in beiden Reihen?</p>${zahlenreihe(x[1], k + x[1])}${zahlenreihe(y[1], k + y[1])}`; }
    if (z.schritt === 1) return `<p>${x[1]} mal ${z.N / x[1]} ist ${z.N}. ${y[1]} mal ${z.N / y[1]} ist ${z.N}. Rechne die Zähler genauso.</p>`;
    if (z.schritt === 2) return `<p>1 Liter in ${z.N} gleichen Teilen.</p>${literStreifen([z.auf[0][0], z.auf[1][0]], z.N)}`;
    return gleiche.hilfe(c);
  },
  loesung(t) { const N = M.kgV(t.z[0][1], t.z[1][1]); const a = t.z.map(([p, q]) => [p * (N / q), N]); const sm = [a[0][0] + a[1][0], N]; return `${bruch(...t.z[0], 'gross')}<span class="op">+</span>${bruch(...t.z[1], 'gross')}<span class="op">=</span>${bruch(...a[0], 'gross')}<span class="op">+</span>${bruch(...a[1], 'gross')}<span class="op">=</span>${bruch(...sm, 'gross')}${M.gekuerzt(sm) ? '' : `<span class="op">=</span>${bruch(...M.kuerzen(sm), 'gross')}`}`; },
  endstand: gleiche.endstand,
};

// ---------- 5 Meistertrank

const REGAL_FARBE = ['vio', 'blu', 'org', 'grn', 'blu', 'vio'];
export const regalHtml = (regal, wahl) => `<div class="regal" role="group" aria-label="Zutatenregal, wähle drei">${regal.map((b, i) => { const an = wahl.includes(i); return `<button type="button" class="regal-platz" data-i="${i}" aria-pressed="${an}" aria-label="Zutat ${M.s(b)} Liter">${svg('30 0 142 270', flasche({ z: b[0], n: b[1], farbe: REGAL_FARBE[i], form: i, ohneTag: true, ohneSchatten: true, ohneZahl: true }), 'aria-hidden="true"')}<span class="regal-tag">${bruch(...b)}</span></button>`; }).join('')}</div>`;
// Umschalten einer Zutat, höchstens drei
export const umschalten = (wahl, i) => (wahl.includes(i) ? wahl.filter((x) => x !== i) : wahl.length < 3 ? [...wahl, i] : wahl);
export function trankSzene(regal, wahl, { gegossen, schmal, anzeige = !schmal }) {
  const X = schmal ? [380, 486, 592] : [234, 372, 510];
  const N = wahl.length ? wahl.reduce((n, i) => M.kgV(n, regal[i][1]), 1) : 0;
  const fl = wahl.map((r, i) => ({ art: 'flasche', key: `f${i}`, x: X[i], s: schmal ? 0.62 : 0.88, opt: { z: regal[r][0], n: regal[r][1], farbe: REGAL_FARBE[r], form: r, leer: gegossen, tag: schmal ? 48 : 38, ohneZahl: schmal } }));
  const topf = { fuell: gegossen ? M.summe(wahl.map((i) => regal[i])) : [0, 1], nenner: gegossen ? N : 0, gross: schmal ? 40 : 22, anzeige };
  return { vw: schmal ? 560 : 920, vh: schmal ? 420 : 600, mitte: 620, objekte: [...fl, { art: 'kessel', x: schmal ? 787 : 800, s: schmal ? 0.45 : 0.75, opt: topf }] };
}
const notiz = (z, regal) => { const w = z.wahl; return `<div class="notiz"><p class="notiz-titel">${icon('stift', 16)} Notizzettel</p><p class="klein">Zum Vorrechnen. Hier wird nichts geprüft.</p><div class="notiz-zeile"><label for="tb-hn">Gemeinsamer Nenner</label>${feld('hn', 'Gemeinsamer Nenner').replace('<input', '<input id="tb-hn"')}</div>${w.length ? `<div class="notiz-brueche">${w.map((i, j) => `<span>${bruch(...regal[i])}<span class="op">=</span><span class="bruch-feld">${feld(`z${j}`, `Zähler für ${M.s(regal[i])}`)}<span class="strich"></span><span class="fest" data-hn>?</span></span></span>`).join('')}</div>` : ''}</div>`; };

const meister = {
  name: (t) => `Regal ${t.nr || ''}`.trim(),
  szene: (t, z, schmal) => trankSzene(t.regal, z.wahl || [], { gegossen: z.gegossen, schmal }),
  start(c) {
    const { t, z } = c; z.wahl ||= []; z.notiz ||= {};
    const malen = () => {
      c.blatt.innerHTML = `<h2>Drei Zutaten für genau 1 Liter</h2>${regalHtml(t.regal, z.wahl)}${notiz(z, t.regal)}${c.ziffern()}<div class="knoepfe"><button class="knopf primaer">Brauen</button><span class="klein" aria-live="polite">${z.wahl.length} von 3 gewählt</span></div>`;
      c.blatt.querySelectorAll('.notiz .feld').forEach((f) => { f.value = z.notiz[f.name] || ''; });
      const hn = () => c.blatt.querySelectorAll('[data-hn]').forEach((x) => { x.textContent = z.notiz.hn || '?'; });
      hn();
    };
    malen();
    c.auf('input', '.notiz .feld', (f) => { z.notiz[f.name] = f.value; if (f.name === 'hn') c.blatt.querySelectorAll('[data-hn]').forEach((x) => { x.textContent = f.value || '?'; }); });
    c.auf('click', '.regal-platz', (b) => {
      const i = Number(b.dataset.i); const neu = umschalten(z.wahl, i);
      if (neu === z.wahl) { c.sag('Es passen genau drei Zutaten. Stelle zuerst eine zurück.'); return; }
      z.wahl = neu; z.notiz = { hn: z.notiz.hn }; malen(); c.zeichne(); c.hilfeZeigen(); c.fokus(`[data-i="${i}"]`);
    });
    c.absenden(async () => {
      const l = z.wahl.map((i) => t.regal[i]);
      if (!c.pruefe(M.pruefeTrank(l))) return;
      c.sag('Das könnte es sein. Ich gieße ein.', 'ok');
      c.sperren(true);
      let stand = 0;
      for (let i = 0; i < 3; i++) { const neu = stand + l[i][0] / l[i][1]; await c.buehne.giessen(`f${i}`, stand, neu); if (!c.lebt()) return; stand = neu; }
      z.gegossen = true; c.zeichne(); await warte(150);
      if (c.lebt()) c.fertig('Genau 1 Liter, bis an den Rand und keinen Tropfen darüber. Das ist der Meistertrank.');
    });
  },
  hilfe: ({ t, z }) => { const l = z.wahl.map((i) => t.regal[i]); if (l.length < 2) return '<p>Beginne mit einem großen Bruch und überlege, wie viel bis 1 Liter noch fehlt.</p>'; const N = l.reduce((n, b) => M.kgV(n, b[1]), 1); return `<p>Deine Auswahl in ${N} gleichen Teilen: ${l.map((b) => `${bruch(...b)} = ${bruch((b[0] * N) / b[1], N)}`).join(', ')}</p>${literStreifen(l.map((b) => (b[0] * N) / b[1]), N)}`; },
  loesung(t) { const l = M.tripel(t.regal)[0].map((i) => t.regal[i]); return `${l.map((b) => bruch(...b, 'gross')).join('<span class="op">+</span>')}<span class="op">=</span><span class="wort gross">1 Liter</span>`; },
  endstand: (t) => ({ wahl: M.tripel(t.regal)[0], gegossen: true }),
};

export const MODULE = { 1: kuerzen, 2: erweitern, 3: gleiche, 4: ungleiche, 5: meister };
export const nurKessel = (schmal) => ({ vw: schmal ? 560 : 920, vh: schmal ? 480 : 600, mitte: 620, objekte: [{ art: 'kessel', x: 620, s: schmal ? 0.62 : 0.78, opt: { anzeige: !schmal, gross: schmal ? 34 : 22 } }] });
export const EINLEITUNG = {
  1: 'Teile Zähler und Nenner durch dieselbe Zahl. Du darfst in mehreren Schritten kürzen.',
  2: 'Links steht die alte Skala. Rechts soll eine mit anderem Nenner hin. Aber Vorsicht, nicht jede Skala passt.',
  3: 'Beide Etiketten haben denselben Nenner. Wie viel ist es zusammen?',
  4: 'Vier Schritte, einer nach dem anderen. Zuerst brauchst du einen Nenner, der zu beiden passt.',
  5: 'Sechs Zutaten stehen im Regal. Rechne erst auf dem Notizzettel, dann brauen wir.',
};
