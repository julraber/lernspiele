// Rechnen mit Brüchen. Nur ganze Zahlen für Zähler und Nenner, nie Kommazahlen.
// Hier stehen auch die Fehlererkennung, die ähnlichen Aufgaben und die Lückenbeispiele.

export const ggT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const kgV = (a, b) => (a / ggT(a, b)) * b;
export const kuerzen = ([z, n]) => { const g = ggT(z, n) || 1; return [z / g, n / g]; };
export const gleich = (a, b) => a[0] * b[1] === b[0] * a[1];
export const vergleiche = (a, b) => Math.sign(a[0] * b[1] - b[0] * a[1]);
export const plus = (a, b) => { const n = kgV(a[1], b[1]); return [a[0] * (n / a[1]) + b[0] * (n / b[1]), n]; };
export const summe = (l) => l.reduce(plus, [0, 1]);
export const minus = (a, b) => plus(a, [-b[0], b[1]]);
export const gekuerzt = ([z, n]) => ggT(z, n) === 1;
export const s = ([z, n]) => `${z}/${n}`;

const WORT = { 2: 'Halbe', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 11: 'Elftel', 12: 'Zwölftel' };
export const nennerWort = (n) => WORT[n] || `${n}${n < 20 ? 'tel' : 'stel'}`;
const MAL = { 2: 'zweimal', 3: 'dreimal', 4: 'viermal', 5: 'fünfmal', 6: 'sechsmal', 7: 'siebenmal', 8: 'achtmal', 9: 'neunmal', 10: 'zehnmal' };
const malWort = (k) => MAL[k] || `${k}-mal`;

export function tripel(regal, ziel = [1, 1]) {
  const r = [];
  for (let i = 0; i < regal.length; i++) for (let j = i + 1; j < regal.length; j++) for (let k = j + 1; k < regal.length; k++) {
    if (gleich(summe([regal[i], regal[j], regal[k]]), ziel)) r.push([i, j, k]);
  }
  return r;
}

// ---------- Fehlerarten. label: für Braubericht und Lehrkraft

export const ARTEN = {
  'teiler-passt-nicht': 'Teiler passt nicht zu beiden Zahlen',
  'nur-zaehler': 'Nur den Zähler geteilt',
  'nur-nenner': 'Nur den Nenner geteilt',
  abgezogen: 'Abgezogen statt geteilt',
  'nicht-fertig': 'Noch nicht vollständig gekürzt',
  'doch-kuerzbar': 'Kürzbaren Bruch nicht erkannt',
  geteilt: 'Beim Teilen verrechnet',
  'falscher-faktor': 'Falsche Erweiterungszahl',
  'zaehler-vergessen': 'Zähler nicht mit erweitert',
  addiert: 'Addiert statt multipliziert',
  mal: 'Beim Malnehmen verrechnet',
  'skala-passt-nicht': 'Skala passt nicht, trotzdem erweitert',
  'skala-verkannt': 'Passende Skala abgelehnt',
  'nenner-addiert': 'Nenner addiert',
  'nenner-geaendert': 'Nenner beim Addieren verändert',
  'zaehler-summe': 'Zähler falsch zusammengezählt',
  'kein-gemeinsamer': 'Kein gemeinsamer Nenner',
  'zu-viel': 'Mehr als 1 Liter',
  'zu-wenig': 'Weniger als 1 Liter',
};
const ok = (mehr = {}) => ({ ok: true, ...mehr });
const nein = (art, text) => ({ ok: false, art, text });
const frage = (text) => ({ ok: false, art: null, text }); // Eingabe fehlt noch, zählt nicht als Fehler

// ---------- Station 1: Kürzen

export function pruefeKuerzen([z, n], t, [a, b]) {
  if (!t) return frage('Wähle zuerst einen Teiler. Er muss in beiden Zahlen stecken.');
  if (z % t || n % t) {
    if (z % t && n % t) return nein('teiler-passt-nicht', `Weder ${z} noch ${n} lässt sich ohne Rest durch ${t} teilen. Suche eine Zahl, die in beiden steckt.`);
    return nein('teiler-passt-nicht', `${z % t ? z : n} lässt sich nicht ohne Rest durch ${t} teilen. Suche eine Zahl, die in ${z} und in ${n} steckt.`);
  }
  if (a == null || b == null) return frage(`Teile beide Zahlen durch ${t} und trage das Ergebnis auf dem neuen Etikett ein.`);
  if (a === z && b === n) return frage('Das steht schon auf dem alten Etikett. Teile oben und unten.');
  if (a > 0 && b > 0 && a < z && gleich([a, b], [z, n])) return ok({ neu: [a, b] });
  if (a === z / t && b === n) return nein('nur-zaehler', `Du hast nur den Zähler geteilt. Dann schrumpft die Menge. Teile auch den Nenner durch ${t}.`);
  if (a === z && b === n / t) return nein('nur-nenner', `Du hast nur den Nenner geteilt. Dann wächst die Menge. Teile auch den Zähler durch ${t}.`);
  if (a === z - t && b === n - t) return nein('abgezogen', `Du hast oben und unten ${t} abgezogen. Beim Kürzen wird geteilt.`);
  const falsch = a !== z / t ? z : n;
  return nein('geteilt', `Rechne noch einmal: Wie oft passt ${t} in ${falsch}?`);
}

export function pruefeStempel(b, schritte = 0) {
  if (gekuerzt(b)) return ok();
  const rest = `${b[0]} und ${b[1]} haben noch einen gemeinsamen Teiler.`;
  return nein('nicht-fertig', schritte ? `Richtig gekürzt, aber noch nicht fertig. ${rest}` : `Hier geht noch etwas. ${rest}`);
}

// ---------- Station 2: Erweitern

export function pruefeErweitern([z, n], m, k, a) {
  if (m % n) {
    const u = Math.floor(m / n);
    return nein('skala-passt-nicht', `${n} mal ${u} ist ${n * u}, ${n} mal ${u + 1} ist ${n * (u + 1)}. Eine ${m} kommt nicht vor. Passt diese Skala überhaupt?`);
  }
  if (!k) return frage(`Wähle zuerst die Erweiterungszahl. Wie oft passt ${n} in ${m}?`);
  if (n * k !== m) return nein('falscher-faktor', `${n} mal ${k} ist ${n * k}, nicht ${m}. Wie oft passt ${n} in ${m}?`);
  if (a == null) return frage('Trage noch den neuen Zähler ein.');
  if (a === z * k) return ok();
  if (a === z) return nein('zaehler-vergessen', `Der Nenner ist ${malWort(k)} so groß. Was muss dann mit dem Zähler passieren?`);
  if (a === z + (m - n)) return nein('addiert', `Du hast oben und unten ${m - n} addiert. Beim Erweitern wird multipliziert.`);
  if (a === z + k) return nein('addiert', `Du hast oben ${k} addiert. Beim Erweitern wird multipliziert.`);
  return nein('mal', `Der Faktor ${k} stimmt. Rechne noch einmal ${z} mal ${k}.`);
}

export function pruefePasstNicht([, n], m) {
  return m % n ? ok() : nein('skala-verkannt', `${m} steht in der ${n}er-Reihe, die Skala passt also. Wie oft passt ${n} in ${m}?`);
}

// ---------- Stationen 3 und 4: Addieren

export function pruefeSumme(z1, z2, n, [p, q]) {
  if (p == null || q == null) return frage('Trage Zähler und Nenner der Summe ein.');
  const soll = [z1 + z2, n];
  if (p > 0 && q > 0 && gleich([p, q], soll)) return ok({ summe: [p, q] });
  if (q === 2 * n) return nein('nenner-addiert', `${nennerWort(n)} bleiben ${nennerWort(n)}. Nur die Anzahl ändert sich.`);
  if (q !== n) return nein('nenner-geaendert', `Beide Zutaten sind in ${nennerWort(n)}${/[tl]el$/.test(nennerWort(n)) ? 'n' : ''} gemessen. Dann ist es auch die Summe.`);
  return nein('zaehler-summe', `Der Nenner stimmt. Zähle noch einmal die Teile zusammen: ${z1} plus ${z2}.`);
}

export function pruefeGekuerzt(alt, [a, b]) {
  if (a == null || b == null) return frage('Trage den gekürzten Bruch ein.');
  if (a > 0 && b > 0 && gleich([a, b], alt)) {
    if (gekuerzt([a, b])) return ok();
    if (a === alt[0]) return nein('doch-kuerzbar', `${a} und ${b} haben einen gemeinsamen Teiler. Teile beide Zahlen dadurch.`);
    return nein('nicht-fertig', `Richtig gekürzt, aber noch nicht fertig. ${a} und ${b} haben noch einen gemeinsamen Teiler.`);
  }
  if (b === alt[1] && a && alt[0] % a === 0) return nein('nur-zaehler', `Du hast nur den Zähler geteilt. Dann schrumpft die Menge. Teile auch den Nenner durch ${alt[0] / a}.`);
  if (a === alt[0] && b && alt[1] % b === 0) return nein('nur-nenner', `Du hast nur den Nenner geteilt. Dann wächst die Menge. Teile auch den Zähler durch ${alt[1] / b}.`);
  return nein('geteilt', `${s([a, b])} ist nicht dieselbe Menge wie ${s(alt)}. Teile Zähler und Nenner durch dieselbe Zahl.`);
}

export function pruefeUnkuerzbar(b) {
  return gekuerzt(b) ? ok() : nein('doch-kuerzbar', `${b[0]} und ${b[1]} haben einen gemeinsamen Teiler. Der Bruch lässt sich noch kürzen.`);
}

export const MAX_NENNER = 240;
export function pruefeNenner(x, y, N) {
  const [b, d] = [x[1], y[1]];
  if (!N) return frage('Trage einen gemeinsamen Nenner ein.');
  if (N % b === 0 && N % d === 0) return N > MAX_NENNER ? frage(`Das stimmt, aber so feine Striche hat der Kessel nicht. Nimm höchstens ${MAX_NENNER}.`) : ok({ kleinster: N === kgV(b, d) });
  if (N === b + d) {
    const groesser = vergleiche(x, y) >= 0 ? x : y;
    return nein('nenner-addiert', `${b} plus ${d} hilft nicht. ${s([x[0] + y[0], N])} ist kleiner als ${s(groesser)}, du hast aber etwas dazugegossen. Suche eine Zahl, die in der ${b}er-Reihe und in der ${d}er-Reihe steht.`);
  }
  if (N % b && N % d) return nein('kein-gemeinsamer', `${N} steht weder in der ${b}er-Reihe noch in der ${d}er-Reihe.`);
  const [passt, nicht] = N % b ? [d, b] : [b, d];
  return nein('kein-gemeinsamer', `${N} steht in der ${passt}er-Reihe, aber nicht in der ${nicht}er-Reihe. Du brauchst eine Zahl aus beiden.`);
}

export function pruefeAufNenner(x, y, N, ein) {
  if (ein[0] == null || ein[1] == null) return frage(`Trage beide neuen Zähler ein. Der Nenner ist jetzt überall ${N}.`);
  for (let i = 0; i < 2; i++) {
    const [z, n] = i ? y : x;
    const k = N / n;
    const a = ein[i];
    if (a === z * k) continue;
    if (a === z) return { ...nein('zaehler-vergessen', `Der Nenner ${N} passt. Aber ${s([z, n])} sind ${s([z * k, N])}, nicht ${s([z, N])}.`), stelle: i };
    if (a === z + (N - n) || a === z + k) return { ...nein('addiert', `Bei ${s([z, n])} hast du addiert. Beim Erweitern wird multipliziert.`), stelle: i };
    return { ...nein('mal', `Sieh dir ${s([z, n])} noch einmal an. ${n} mal ${k} ist ${N}, also rechnest du auch oben mal ${k}.`), stelle: i };
  }
  return ok();
}

// ---------- Station 5: Genau 1 Liter

export function pruefeTrank(liste) {
  if (liste.length !== 3) return frage(liste.length ? `Du hast ${liste.length} von 3 Zutaten. Wähle genau drei.` : 'Wähle drei Zutaten aus dem Regal.');
  const sm = kuerzen(summe(liste));
  const v = vergleiche(sm, [1, 1]);
  if (v === 0) return ok({ summe: sm });
  const diff = kuerzen(v > 0 ? minus(sm, [1, 1]) : minus([1, 1], sm));
  return v > 0
    ? { ...nein('zu-viel', `Zusammen ${s(sm)}. Das ist ${s(diff)} zu viel, der Kessel läuft über.`), summe: sm }
    : { ...nein('zu-wenig', `Zusammen ${s(sm)}. Bis zu 1 Liter fehlt noch ${s(diff)}.`), summe: sm };
}

// ---------- Beispiel zum häufigsten Fehler im Braubericht. Berechnet aus Fehlerart und Aufgabe, nichts Getipptes wird gespeichert.

export function fehlerBeispiel(art, t) {
  if (!t) return '';
  if (t.st === 1) {
    const [z, n] = t.b; const g = ggT(z, n); const k = kuerzen(t.b);
    if (art === 'nur-zaehler') return `${s(t.b)} ist nicht ${s([z / g, n])}. Teile oben und unten durch ${g}: ${s(k)}.`;
    if (art === 'nur-nenner') return `${s(t.b)} ist nicht ${s([z, n / g])}. Teile oben und unten durch ${g}: ${s(k)}.`;
    return g > 1 ? `${z} und ${n} sind beide durch ${g} teilbar, also ist ${s(t.b)} gleich ${s(k)}.` : `${z} und ${n} haben keinen gemeinsamen Teiler, also bleibt ${s(t.b)}.`;
  }
  if (t.st === 2) {
    const [z, n] = t.b;
    if (t.m % n) return `${t.m} steht nicht in der ${n}er-Reihe. ${s(t.b)} passt nicht auf eine Skala mit ${t.m} Teilen.`;
    const k = t.m / n;
    if (art === 'addiert') return `${s(t.b)} ist nicht ${s([z + t.m - n, t.m])}. Rechne oben und unten mal ${k}: ${s([z * k, t.m])}.`;
    if (art === 'zaehler-vergessen') return `${s(t.b)} ist nicht ${s([z, t.m])}. Rechne oben und unten mal ${k}: ${s([z * k, t.m])}.`;
    return `${n} mal ${k} ist ${t.m} und ${z} mal ${k} ist ${z * k}, also ist ${s(t.b)} gleich ${s([z * k, t.m])}.`;
  }
  if (t.st === 3 || t.st === 4) {
    const [x, y] = t.z; const N = kgV(x[1], y[1]);
    const auf = [x, y].map(([z, n]) => [z * (N / n), N]);
    const sm = [auf[0][0] + auf[1][0], N];
    const weg = t.st === 4 ? `${s(auf[0])} + ${s(auf[1])} = ${s(sm)}` : `${s(x)} + ${s(y)} = ${s(sm)}`;
    const ende = gekuerzt(sm) ? '' : ` = ${s(kuerzen(sm))}`;
    if (art === 'nenner-addiert') return `${s(x)} + ${s(y)} ist nicht ${s([x[0] + y[0], x[1] + y[1]])}. Richtig ist ${weg}${ende}.`;
    return `Richtig ist ${weg}${ende}.`;
  }
  const l = tripel(t.regal)[0].map((i) => t.regal[i]);
  return `Genau 1 Liter ergeben ${l.map(s).join(' + ')}.`;
}

// ---------- Ähnliche Aufgaben (nach dem Aufräumen und zum Üben)

const zufall = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const aus = (l) => l[zufall(0, l.length - 1)];
const mischen = (l) => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = zufall(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const grund = (nMin, nMax) => { for (;;) { const n = zufall(nMin, nMax); const z = zufall(1, n - 1); if (ggT(z, n) === 1) return [z, n]; } };

const PAARE_LEICHT = [[2, 4], [3, 6], [4, 8], [5, 10], [2, 6], [2, 8], [3, 9]];
const PAARE_SCHWER = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 5]];
const VORRAT = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [1, 10], [2, 5], [3, 8], [3, 10], [5, 12], [1, 12], [2, 3], [3, 5], [5, 8]];

function einmal(t) {
  if (t.st === 1) { const [p, q] = grund(3, 9); const k = zufall(2, 6); return { st: 1, b: [p * k, q * k] }; }
  if (t.st === 2) { const b = grund(2, 8); return { st: 2, b, m: b[1] * zufall(2, 6) }; }
  if (t.st === 3) { const n = aus([5, 6, 7, 8, 9, 10, 12]); const a = zufall(1, n - 2); return { st: 3, z: [[a, n], [zufall(1, n - 1 - a), n]] }; }
  if (t.st === 4) {
    const leicht = t.z ? kgV(t.z[0][1], t.z[1][1]) === Math.max(t.z[0][1], t.z[1][1]) : Math.random() < 0.5;
    const [b, d] = mischen(aus(leicht ? PAARE_LEICHT : PAARE_SCHWER));
    return { st: 4, z: [[zufall(1, b - 1), b], [zufall(1, d - 1), d]] };
  }
  return { st: 5, regal: mischen(VORRAT).slice(0, 6) };
}
function taugt(n, meiden) {
  if (meiden.some((m) => m && schluessel(m) === schluessel(n))) return false;
  if (n.st === 1) return n.b[1] <= 40;
  if (n.st === 2) return n.m <= 30;
  if (n.st === 3) return true;
  if (n.st === 4) return n.z.every(gekuerzt) && vergleiche(summe(n.z), [1, 1]) < 0;
  return tripel(n.regal).length === 1;
}
export const schluessel = (t) => JSON.stringify([t.st, t.b, t.m, t.z, t.regal]);
export function aehnlich(t, meiden = []) {
  for (;;) { const n = einmal(t); if (taugt(n, [t, ...meiden])) return n; }
}

// ---------- Lückenbeispiel zum Aufräumen. Jede Zeile: { vor, loesung, nach, hilfe }

export function lueckenBeispiel(t) {
  if (t.st === 1) {
    const [z, n] = t.b; const g = ggT(z, n);
    return { titel: `So wird ${s(t.b)} gekürzt`, zeilen: [
      { vor: `Größte Zahl, die in ${z} und in ${n} steckt:`, loesung: g, hilfe: `${z} ist ${g} mal ${z / g}, ${n} ist ${g} mal ${n / g}. Gesucht ist ${g}.` },
      { vor: `Zähler: ${z} geteilt durch ${g} =`, loesung: z / g, hilfe: `${g} passt ${z / g}-mal in ${z}.` },
      { vor: `Nenner: ${n} geteilt durch ${g} =`, loesung: n / g, hilfe: `${g} passt ${n / g}-mal in ${n}.` },
    ], ende: `Also ist ${s(t.b)} = ${s(kuerzen(t.b))}. Oben und unten durch dieselbe Zahl.` };
  }
  if (t.st === 2) {
    const [z, n] = t.b; const k = t.m / n;
    return { titel: `So wird ${s(t.b)} auf Nenner ${t.m} erweitert`, zeilen: [
      { vor: `${n} mal`, loesung: k, nach: `= ${t.m}`, hilfe: `In der ${n}er-Reihe kommt ${t.m} an ${k}. Stelle.` },
      { vor: `Zähler: ${z} mal ${k} =`, loesung: z * k, hilfe: `${z} mal ${k} ist ${z * k}.` },
    ], ende: `Also ist ${s(t.b)} = ${s([z * k, t.m])}. Oben und unten mal dieselbe Zahl.` };
  }
  if (t.st === 3) {
    const [[a, n], [b]] = t.z; const sm = [a + b, n]; const g = ggT(a + b, n);
    const zeilen = [
      { vor: `${nennerWort(n)} bleiben ${nennerWort(n)}. Der Nenner der Summe ist`, loesung: n, hilfe: `Beide Zutaten haben den Nenner ${n}, die Summe auch.` },
      { vor: `Zähler: ${a} plus ${b} =`, loesung: a + b, hilfe: `${a} plus ${b} ist ${a + b}.` },
    ];
    if (g > 1) zeilen.push({ vor: `${s(sm)} kürzen: ${a + b} und ${n} teilen durch`, loesung: g, hilfe: `Die größte Zahl, die in beiden steckt, ist ${g}.` });
    return { titel: `So entsteht ${s(t.z[0])} + ${s(t.z[1])}`, zeilen, ende: `Also ist ${s(t.z[0])} + ${s(t.z[1])} = ${s(sm)}${g > 1 ? ` = ${s(kuerzen(sm))}` : ''}.` };
  }
  if (t.st === 4) {
    const [x, y] = t.z; const N = kgV(x[1], y[1]); const a = x[0] * (N / x[1]); const b = y[0] * (N / y[1]); const sm = [a + b, N];
    return { titel: `So entsteht ${s(x)} + ${s(y)}`, zeilen: [
      { vor: `Kleinste Zahl in der ${x[1]}er-Reihe und in der ${y[1]}er-Reihe:`, loesung: N, hilfe: `${N} ist ${x[1]} mal ${N / x[1]} und ${y[1]} mal ${N / y[1]}.` },
      { vor: `${s(x)} =`, loesung: a, nenner: N, hilfe: `Oben und unten mal ${N / x[1]}, also ${s([a, N])}.` },
      { vor: `${s(y)} =`, loesung: b, nenner: N, hilfe: `Oben und unten mal ${N / y[1]}, also ${s([b, N])}.` },
      { vor: `${s([a, N])} + ${s([b, N])} =`, loesung: a + b, nenner: N, hilfe: `${a} plus ${b} ist ${a + b}, der Nenner bleibt ${N}.` },
    ], ende: `Also ist ${s(x)} + ${s(y)} = ${s(sm)}${gekuerzt(sm) ? '' : ` = ${s(kuerzen(sm))}`}.` };
  }
  const l = t.beispiel; const N = l.reduce((n, b) => kgV(n, b[1]), 1); const z = l.map(([a, n]) => a * (N / n));
  return { titel: `Prüfen, ob ${l.map(s).join(' + ')} genau 1 Liter ist`, zeilen: [
    { vor: `Kleinster gemeinsamer Nenner von ${l[0][1]}, ${l[1][1]} und ${l[2][1]}:`, loesung: N, hilfe: `${N} steht in allen drei Reihen.` },
    ...l.filter((b) => b[1] !== N).map((b) => ({ vor: `${s(b)} =`, loesung: b[0] * (N / b[1]), nenner: N, hilfe: `Oben und unten mal ${N / b[1]}.` })),
    { vor: `${z.join(' + ')} =`, loesung: N, hilfe: `Das sind ${N} von ${N} Teilen.` },
  ], ende: `${s([N, N])} ist genau 1 Liter.` };
}
const MEISTER_BEISPIELE = [[[1, 2], [1, 4], [1, 4]], [[1, 2], [3, 10], [1, 5]], [[1, 3], [1, 2], [1, 6]], [[1, 4], [5, 12], [1, 3]], [[3, 8], [1, 2], [1, 8]]];
// meiden: Aufgaben derselben Station, deren Lösung das Beispiel sonst verraten würde
export function putzAufgabe(t, meiden = []) {
  if (t.st !== 5) return aehnlich(t, meiden);
  // Kein Beispiel verraten, das im aktuellen Regal selbst die Lösung ist
  const im = (b) => t.regal.some((r) => gleich(r, b));
  const l = MEISTER_BEISPIELE.filter((m) => !m.every(im) || new Set(m.map(s)).size < 3);
  return { st: 5, beispiel: aus(l) };
}

// ---------- Geheimes Labor

export function pruefeStammbrueche(nenner, anzahl) {
  if (nenner.length !== anzahl || nenner.some((n) => !n)) return frage(`Trage ${anzahl === 3 ? 'drei' : 'vier'} Nenner ein.`);
  if (nenner.some((n) => n < 2)) return frage('1/1 ist schon ein ganzer Liter. Nimm Nenner ab 2.');
  if (nenner.some((n) => n > 999)) return frage('Nimm Nenner bis 999.');
  if (new Set(nenner).size < anzahl) return nein('gleich', 'Alle Brüche müssen verschieden sein.');
  const sm = kuerzen(summe(nenner.map((n) => [1, n])));
  const v = vergleiche(sm, [1, 1]);
  if (v === 0) return ok({ loesung: nenner.slice().sort((a, b) => a - b) });
  return nein(v > 0 ? 'zu-viel' : 'zu-wenig', v > 0 ? `Zusammen ${s(sm)}. Das ist mehr als 1 Liter. Nimm irgendwo einen größeren Nenner.` : `Zusammen ${s(sm)}. Das ist weniger als 1 Liter. Nimm irgendwo einen kleineren Nenner.`);
}
export function alleStammbrueche(anzahl) {
  const r = [];
  (function geh(liste, rest, ab) {
    const offen = anzahl - liste.length;
    if (offen === 1) { if (rest[0] === 1 && rest[1] >= ab) r.push([...liste, rest[1]]); return; }
    for (let n = Math.max(ab, Math.floor(rest[1] / rest[0]) + (rest[0] === 1 ? 1 : 0)); n * rest[0] <= offen * rest[1]; n++) {
      const neu = kuerzen(minus(rest, [1, n]));
      if (neu[0] > 0) geh([...liste, n], neu, n + 1);
    }
  })([], [1, 1], 2);
  return r;
}
export function pruefeRiesen(liste, [g, z, n]) {
  if (z == null || n == null || !n) return frage('Trage Ganze, Zähler und Nenner ein.');
  const sm = kuerzen(summe(liste));
  const ein = [(g || 0) * n + z, n];
  if (!gleich(ein, sm)) return nein('summe', vergleiche(ein, sm) > 0 ? 'Das ist zu viel. Bringe zuerst alle Zutaten auf einen gemeinsamen Nenner.' : 'Das ist zu wenig. Bringe zuerst alle Zutaten auf einen gemeinsamen Nenner.');
  if (z >= n) return frage(`Die Menge stimmt. Schreibe sie noch als gemischte Zahl: Wie viele ganze Liter stecken in ${s(ein)}?`);
  if (!gekuerzt([z, n])) return frage(`Die Menge stimmt. ${s([z, n])} lässt sich noch kürzen.`);
  return ok();
}
