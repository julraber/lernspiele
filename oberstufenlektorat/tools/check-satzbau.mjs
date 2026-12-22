// Prüft die Aufgaben der Satzbau-Werkstatt und die Regeln R0–R6: node tools/check-satzbau.mjs
import { AUFGABEN, TEILE } from '../js/aufgaben-satzbau.js';
import { ordnungAus, bewerteOrdnung, bewerteNachtrag, nachtragText, nachtragZeilen, felder, freiPruefen, pruefen } from '../js/satzbau-regeln.js';

let fehler = 0;
const fail = (m) => { fehler++; console.log('FEHLER: ' + m); };
const zeig = (ok, text) => console.log(`${ok ? 'ok ' : '!! '} ${text}`);
const ids = new Set();

for (const a of AUFGABEN) {
  if (ids.has(a.id)) fail(`${a.id}: doppelte Kennung`);
  ids.add(a.id);
  if (!TEILE.some((t) => t.id === a.teil)) fail(`${a.id}: unbekannter Teil ${a.teil}`);

  if (a.teil === 'a') {
    for (const s of a.richtig) {
      const l = ordnungAus(a.bloecke, s);
      if (!l) { fail(`${a.id}: „${s}“ passt nicht zu den Bausteinen`); continue; }
      if (pruefen(l.map((i) => a.bloecke[i]))) fail(`${a.id}: Lösung „${s}“ verletzt eine Regel`);
      if (bewerteOrdnung(a, l).stufe !== 'richtig') fail(`${a.id}: „${s}“ wird nicht als richtig erkannt`);
    }
    for (const s of Object.keys(a.moeglich || {})) {
      const l = ordnungAus(a.bloecke, s);
      if (!l) { fail(`${a.id}: „${s}“ passt nicht zu den Bausteinen`); continue; }
      if (pruefen(l.map((i) => a.bloecke[i]))) fail(`${a.id}: möglich „${s}“ verletzt eine Regel`);
      if (bewerteOrdnung(a, l).stufe !== 'moeglich') fail(`${a.id}: „${s}“ wird nicht als möglich erkannt`);
    }
    for (const [s, regel] of a.typisch || []) {
      const l = ordnungAus(a.bloecke, s);
      if (!l) { fail(`${a.id}: typischer Fehler „${s}“ passt nicht zu den Bausteinen`); continue; }
      const e = bewerteOrdnung(a, l);
      const ok = e.regel === regel;
      if (!ok) fail(`${a.id}: „${s}“ ergibt ${e.regel || e.stufe} statt ${regel}`);
      zeig(ok, `${a.id} ${regel.padEnd(3)} ${s}\n     → ${e.text}  [markiert: ${e.mark.map((i) => a.bloecke[i].t).join(', ')}]`);
    }
    const f = felder(ordnungAus(a.bloecke, a.richtig[0]).map((i) => a.bloecke[i]), { anfang: !a.vorgabe });
    console.log(`     Felder: ${JSON.stringify(f)}`);
  }

  if (a.teil === 'b') {
    const start = a.bloecke.map((_, i) => i);
    const n = a.bloecke.findIndex((b) => b.nachtrag);
    if (!a.inOrdnung && n < 0) fail(`${a.id}: kein Nachtrag markiert`);
    console.log(`    ${a.id} Ausgang: ${nachtragText(a, start)}`);
    for (const s of a.richtig) {
      const l = ordnungAus(a.bloecke, s);
      if (!l) { fail(`${a.id}: „${s}“ passt nicht zu den Bausteinen`); continue; }
      if (!a.inOrdnung && bewerteNachtrag(a, l, n).stufe !== 'richtig') fail(`${a.id}: „${s}“ wird nicht als richtig erkannt`);
    }
    if (!a.inOrdnung) {
      const e = bewerteNachtrag(a, start, n);
      const ok = e.regel === 'R5';
      if (!ok) fail(`${a.id}: unverändert ergibt ${e.regel || e.stufe} statt R5`);
      zeig(ok, `${a.id} unverändert → ${e.regel}: ${e.text}`);
      // alle Einfügestellen durchprobieren
      for (let p = 0; p < start.length; p++) {
        const l = start.filter((i) => i !== n);
        l.splice(p, 0, n);
        const r = bewerteNachtrag(a, l, n);
        console.log(`       ${r.stufe.padEnd(9)} ${(r.regel || '').padEnd(3)} ${nachtragText(a, l, n)}`);
      }
      const ln = ordnungAus(a.bloecke, a.richtig[0]);
      console.log(`     Felder: ${JSON.stringify(nachtragZeilen(a, ln, n))}`);
    } else {
      const v = a.bloecke.findIndex((b) => b.vgl);
      for (let p = 0; p < start.length; p++) {
        const l = start.filter((i) => i !== v);
        l.splice(p, 0, v);
        const r = bewerteNachtrag(a, l, v);
        console.log(`       ${r.stufe.padEnd(9)} ${(r.regel || '').padEnd(3)} ${nachtragText(a, l, v)}`);
      }
      console.log(`     Felder: ${JSON.stringify(nachtragZeilen(a, start))}`);
    }
  }

  if (a.teil === 'b' && a.id === 'sb-b2') {
    const n = 13;
    const l = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, n, 11, 12];
    const e = bewerteNachtrag(a, l, n);
    const ok = e.stufe === 'fehler' && e.text.startsWith('Jetzt gibt sie');
    if (!ok) fail('sb-b2: Einfügen in den obwohl-Satz ohne eigene Rückmeldung');
    zeig(ok, `sb-b2 in den obwohl-Satz → ${e.text}`);
  }

  if (a.teil === 'c' || a.teil === 'd') {
    const gruppen = a.teil === 'c' ? [a.optionen] : a.schritte.filter((s) => s.optionen).map((s) => s.optionen);
    for (const o of gruppen) {
      if (!o.some((x) => x.stufe === 'richtig')) fail(`${a.id}: keine richtige Option`);
      for (const x of o) if (x.stufe !== 'richtig' && !x.erkl) fail(`${a.id}: Option ohne Erklärung`);
    }
  }
}
if (AUFGABEN.length !== 20) fail(`20 Aufgaben erwartet, ${AUFGABEN.length} gefunden`);

// Teil E
const e1 = AUFGABEN.find((a) => a.id === 'sb-e1');
const proben = [
  ['', ['leer']],
  [e1.ausgang, ['laenge']],
  [e1.muster, []],
  ['Die Ich-Erzählerin zieht nach dem Umzug in die Stadt. Die sich zurückzieht, findet Halt.', ['inhalt', 'anfang']],
  ['Sie zieht in die Stadt und kennt dort niemanden. Was sie zurückzieht. Erst eine Nachbarin, die allein lebt, gibt ihr nach dem Umzug Halt.', ['anfang']],
];
for (const [text, erwartet] of proben) {
  const h = freiPruefen(e1, text).map((x) => x.art);
  const ok = JSON.stringify(h) === JSON.stringify(erwartet);
  if (!ok) fail(`sb-e1: ${JSON.stringify(h)} statt ${JSON.stringify(erwartet)} für „${text.slice(0, 40)}“`);
  zeig(ok, `sb-e1 ${JSON.stringify(h)} ${text.slice(0, 50)}`);
}

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung.');
process.exit(fehler ? 1 : 0);
