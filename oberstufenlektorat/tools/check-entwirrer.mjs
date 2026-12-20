// Prüft die Aufgaben des Satz-Entwirrers: node tools/check-entwirrer.mjs [--zeigen]
// --zeigen gibt für jede Schnippel-Aufgabe alle Fassungen aus, die durch erlaubte Schnitte entstehen können.
import { AUFGABEN, TEILE } from '../js/aufgaben-entwirrer.js';
import {
  REGELN, schnittstellen, bewerteSchnitte, umbauSchritte, optionenFuer, eingesetzt, saetze, text,
  vergleich, punkteSchnippeln, maxSchnippeln, schnittText, optionText,
} from '../js/entwirrer-regeln.js';

const zeigen = process.argv.includes('--zeigen');
const fehler = [];
const pruefe = (ok, msg) => { if (!ok) fehler.push(msg); };

const ids = new Set();
for (const a of AUFGABEN) {
  pruefe(!ids.has(a.id), `${a.id}: doppelte id`);
  ids.add(a.id);
  pruefe(TEILE.some((t) => t.id === a.teil), `${a.id}: unbekannter Teil`);
}

// ---------- Teil A
for (const a of AUFGABEN.filter((x) => x.teil === 'a')) {
  pruefe(a.ausgang && a.schritte?.length, `${a.nr}: Ausgangssatz oder Schritte fehlen`);
  for (const [i, s] of a.schritte.entries()) {
    pruefe(s.optionen.some((o) => o.s === 'r'), `${a.nr} Schritt ${i + 1}: keine richtige Option`);
    pruefe(s.optionen.length >= 3 && s.optionen.length <= 4, `${a.nr} Schritt ${i + 1}: ${s.optionen.length} Optionen`);
    for (const o of s.optionen) {
      pruefe(['r', 'm', 'f'].includes(o.s), `${a.nr}: unbekannte Stufe ${o.s}`);
      pruefe(o.s === 'r' || o.erkl, `${a.nr}: ${o.text.slice(0, 30)}… ohne Erklärung`);
      pruefe(/[.…]$/.test(o.text), `${a.nr}: Option endet nicht mit Punkt: ${o.text}`);
    }
  }
}

// ---------- Teil B
const zeilen = [];
for (const a of AUFGABEN.filter((x) => x.teil === 'b')) {
  const n = a.nr;
  // Teile ergeben den Satz
  const zusammen = `${a.teile.map((t) => t.text).join(', ')}.`;
  pruefe(zusammen === a.satz, `${n}: Teile ergeben nicht den Satz\n  ${zusammen}\n  ${a.satz}`);
  const tid = new Set(a.teile.map((t) => t.id));
  for (const [i, t] of a.teile.entries()) {
    const sch = t.einschub || t.schnitt;
    if (i === 0) { pruefe(!sch, `${n}: erster Teil darf keine Schnittstelle sein`); continue; }
    pruefe(sch || t.nachEinschub, `${n} ${t.id}: weder Schnittstelle noch nach Einschub`);
    if (!sch) continue;
    pruefe(['r', 'm', 'f'].includes(sch.s), `${n} ${t.id}: unbekannte Stufe`);
    pruefe(!sch.n || REGELN[sch.n], `${n} ${t.id}: unbekannte Regel ${sch.n}`);
    pruefe(sch.n !== 'N1' || sch.verb, `${n} ${t.id}: N1 ohne Verb`);
    pruefe(sch.n !== 'N2' || sch.paar, `${n} ${t.id}: N2 ohne Paar`);
    pruefe(schnittText(t).length > 20, `${n} ${t.id}: Rückmeldung fehlt`);
    pruefe(!schnittText(t).includes('undefined'), `${n} ${t.id}: undefined in Rückmeldung`);
    if (t.einschub) {
      pruefe(t.einschub.ersatz, `${n}: Einschub ohne Ersatz-Hauptsatz`);
      pruefe(a.teile[i + 1]?.nachEinschub, `${n}: nach dem Einschub fehlt der Teil mit nachEinschub`);
    }
    // ✔ und ◐ brauchen einen Umbau, ✘ keinen
    if (sch.s !== 'f') pruefe(a.umbau[t.id], `${n} ${t.id}: Umbau fehlt`);
    else pruefe(!a.umbau[t.id], `${n} ${t.id}: Umbau bei ✘ überflüssig`);
  }
  for (const [id, liste] of Object.entries(a.umfasst || {})) {
    pruefe(tid.has(id), `${n}: umfasst ${id} unbekannt`);
    for (const x of liste) pruefe(a.teile.find((t) => t.id === x)?.schnitt?.s === 'f', `${n}: umfasst ${x} ist keine ✘-Stelle`);
  }
  for (const b of a.bedingungen || []) pruefe(tid.has(b.wenn) && tid.has(b.dann) && b.erkl, `${n}: Bedingung unvollständig`);
  for (const [id, u] of Object.entries(a.umbau)) {
    pruefe(tid.has(id), `${n}: Umbau für unbekannten Teil ${id}`);
    const listen = Array.isArray(u) ? [u] : [u.ja, u.nein];
    if (!Array.isArray(u)) pruefe(tid.has(u.wenn), `${n} ${id}: Abhängigkeit ${u.wenn} unbekannt`);
    for (const l of listen) {
      pruefe(l.some((o) => o.s === 'r'), `${n} ${id}: keine richtige Fassung`);
      pruefe(l.length >= 2 && l.length <= 5, `${n} ${id}: ${l.length} Optionen`);
      for (const o of l) {
        pruefe(o.s === 'r' || optionText(o).length > 20, `${n} ${id}: Fassung ohne Erklärung: ${o.text}`);
        pruefe(!optionText(o).includes('undefined'), `${n} ${id}: undefined in Erklärung`);
        pruefe(/[.…]$/.test(o.text), `${n} ${id}: Fassung endet nicht mit Punkt: ${o.text}`);
      }
    }
  }
  pruefe(a.muster.every((id) => tid.has(id)), `${n}: Musterlösung nennt unbekannte Stelle`);
  pruefe(a.merke && a.musterText, `${n}: So geht’s oder Musterlösung fehlt`);

  // Musterlösung aus den Daten nachbauen
  const final = new Set(a.muster);
  const ersatz = Object.fromEntries(umbauSchritte(a, final).map((id) => [id, eingesetzt(a, id, final)]));
  const gebaut = text(saetze(a, final, ersatz));
  pruefe(gebaut === a.musterText, `${n}: Musterlösung weicht ab\n  gebaut: ${gebaut}\n  Daten:  ${a.musterText}`);
  // Wer genau die Musterschnitte setzt, bekommt alle Schnittpunkte
  const bw = bewerteSchnitte(a, final);
  pruefe(bw.punkte === bw.max && bw.hinweise.length === 0, `${n}: Musterschnitte geben nicht volle Punkte`);
  pruefe([...bw.final].sort().join() === [...final].sort().join(), `${n}: Musterschnitte werden verändert`);
  // Ohne Schnitte: alle ✔ werden ergänzt
  const leer = bewerteSchnitte(a, new Set());
  const rs = schnittstellen(a).filter((p) => p.s === 'r').map((p) => p.id);
  pruefe(rs.every((id) => leer.final.has(id)), `${n}: ✔ wird nicht ergänzt`);
  // Alles schneiden: ✘ wird zurückgenommen
  const alles = bewerteSchnitte(a, new Set(schnittstellen(a).map((p) => p.id)));
  pruefe(schnittstellen(a).filter((p) => p.s === 'f').every((p) => !alles.final.has(p.id)), `${n}: ✘ wird nicht zurückgenommen`);

  // Alle Fassungen, die durch ◐-Schnitte entstehen können
  const moeglich = schnittstellen(a).filter((p) => p.s === 'm').map((p) => p.id);
  const fassungen = [];
  for (let maske = 0; maske < 1 << moeglich.length; maske++) {
    const roh = new Set([...rs, ...moeglich.filter((_, i) => maske & (1 << i))]);
    const { final: fin } = bewerteSchnitte(a, roh);
    const e = Object.fromEntries(umbauSchritte(a, fin).map((id) => [id, eingesetzt(a, id, fin)]));
    const liste = saetze(a, fin, e);
    const t = text(liste);
    for (const s of liste) pruefe(/^[A-ZÄÖÜ]/.test(s[0].text), `${n}: Satz beginnt klein: ${s[0].text}`);
    pruefe(!/undefined|…|,,|\s,/.test(t), `${n}: fehlerhafte Fassung: ${t}`);
    for (const id of umbauSchritte(a, fin)) pruefe(optionenFuer(a, id, fin).length, `${n} ${id}: keine Optionen`);
    const v = vergleich(a, liste);
    fassungen.push(`  [${[...fin].join(' ')}] ${v.anzahl} Sätze, längster ${v.laengster}\n    ${t}`);
  }
  const vm = vergleich(a, saetze(a, final, ersatz));
  zeilen.push(`${n} ${a.titel}: ${schnittstellen(a).length} Stellen, ${maxSchnippeln(a)} Punkte, vorher ${vm.vorher} Wörter, Muster ${vm.anzahl} Sätze (längster ${vm.laengster})`);
  if (zeigen) zeilen.push(...fassungen);
}

// Punkteberechnung
const s1 = AUFGABEN.find((a) => a.nr === 'S1');
const p = (sp, w) => punkteSchnippeln(s1, sp, w);
pruefe(p(4, ['r', 'r']).punkte === 6 && p(4, ['r', 'r']).stufe === 'richtig', 'Punkte: voll');
pruefe(p(4, ['r', 'm']).punkte === 5.5, 'Punkte: ein ◐');
pruefe(p(4, ['r', 'r', 'f']).punkte === 5.5, 'Punkte: drei Umbauten, einer falsch');
pruefe(p(2, ['f', 'f']).stufe === 'fehler', 'Punkte: Stufe fehler');

const summe = AUFGABEN.reduce((s, a) => s + a.max, 0);
console.log(zeilen.join('\n'));
if (fehler.length) {
  console.log(`\n${fehler.length} Fehler:\n- ${fehler.join('\n- ')}`);
  process.exit(1);
}
console.log(`\n${AUFGABEN.length} Aufgaben, ${summe} Punkte. Alles in Ordnung.`);
