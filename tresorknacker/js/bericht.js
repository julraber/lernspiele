// Werkstattbericht: Wie sicher ist jede Fähigkeit? Dazu ein eigener Fehler mit passender Übung.
// Eine Rangliste gibt es nicht.
import { FAECHER, SCHLOESSER, RAEUME, TUEREN } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { esc, icon } from './ui.js';

function anhiebQuote(ids) {
  const geloest = ids.filter(Sp.istGeloest);
  const anhieb = geloest.filter((id) => Sp.get().aufgaben[id]?.anhieb);
  return { geloest: geloest.length, anhieb: anhieb.length, quote: geloest.length ? anhieb.length / geloest.length : null };
}

function stufeQuote(q) {
  if (q === null) return null;
  if (q >= 0.8) return 'sicher';
  if (q >= 0.5) return 'fast';
  return 'ueben';
}

const STUFE_TEXT = { sicher: 'Sicher', fast: 'Fast sicher', ueben: 'Noch üben' };

// Knifflige Übungszahlen zuerst, nach kleinstem Teiler
const PRUEF = [51, 57, 87, 69, 93, 39, 81, 91, 77, 49, 85, 95, 65, 92, 74, 58, 63, 27, 33, 21, 35, 25, 55, 45, 75, 99, 15, 9];

function uebungLaser(n) {
  const p = M.kleinsterTeiler(n);
  let grund;
  if (n === 1) grund = '1 hat nur einen Teiler.';
  else if (p === 3) grund = `${M.summeText(n)} = ${M.quersumme(n)}, also ist ${n} durch 3 teilbar.`;
  else if (p === 5) grund = `${n} endet auf 5, also ist ${n} durch 5 teilbar.`;
  else if (p === 2) grund = `${n} ist gerade.`;
  else grund = `${n} = ${p} · ${n / p}.`;
  const andere = PRUEF.filter((x) => x !== n && x !== 1 && M.kleinsterTeiler(x) === (n === 1 ? 3 : p)).slice(0, 2);
  return `Du hast ${n} für eine Primzahl gehalten. ${grund} Prüfe genauso ${andere.join(' und ')}.`;
}

function eigenerFehler() {
  const log = Sp.get().fehlerLog;
  if (!log.length) return null;
  // Lehrreiche Fehler zuerst: Primzahlen, Blender, Quersummen
  const rang = { laser: 0, rad4: 1, rad: 2, fach: 3, tresor: 4 };
  const f = log.slice().reverse().sort((a, b) => (rang[a.art] ?? 9) - (rang[b.art] ?? 9))[0];
  if (f.art === 'laser') return uebungLaser(f.n);
  if (f.art === 'rad4') {
    const x = M.aehnlicheZahl(f.n);
    if (M.istPrim(f.rad)) return `Bei ${f.n} hat das Rad ${f.rad} nicht gegriffen: ${f.n} : ${f.rad} = ${Math.floor(f.n / f.rad)} Rest ${f.n % f.rad}. Übe: Welche Primzahlen teilen ${x}?`;
    return `Bei ${f.n} hast du das Rad ${f.rad} genommen. ${f.rad} ist keine Primzahl, denn ${f.rad} = ${M.kleinsterTeiler(f.rad)} · ${f.rad / M.kleinsterTeiler(f.rad)}. Übe: Zerlege ${x} nur mit Primzahlen.`;
  }
  if (f.art === 'rad' && f.d !== undefined && f.d !== null) {
    const s = { muster: f.muster, bed: f.bed };
    const b = M.aehnlichesSchloss(s);
    return `Bei ${f.muster.replace('_', '▢')} hast du die ${f.d} markiert. ${M.grundRad(s, f.d)} Übe: Welche Ziffern passen bei ${b.muster.replace('_', '▢')}, ${M.bedingungText(b.bed)}?`;
  }
  if (f.art === 'rad') return `Beim Zahlenrad ${f.muster.replace('_', '▢')} hast du nicht alle Ziffern gefunden. Übe: Prüfe jede Ziffer von 0 bis 9 mit der Quersumme.`;
  if (f.art === 'fach') {
    const a = M.aehnlichesFach(f.n);
    const b = M.aehnlichesFach(a);
    return `Bei Fach ${f.n} hat die letzte Ziffer ${M.endziffer(f.n)} nicht zu deinen Lampen gepasst. Übe: Welche Lampen leuchten bei ${a} und bei ${b}?`;
  }
  return `Beim Haupttresor hat ${f.n} nicht gepasst. Übe: Prüfe jeden Hinweis einzeln und streiche auf dem Notizzettel, was nicht passt.`;
}

export function start(app) {
  const zeilen = [
    { name: 'Endziffern', sub: 'Teilbar durch 2, 5 und 10', ...anhiebQuote(FAECHER.map(Sp.ID.fach)) },
    { name: 'Quersummen', sub: 'Teilbar durch 3 und 9', ...anhiebQuote(SCHLOESSER.map(Sp.ID.schloss)) },
    { name: 'Zerlegen', sub: 'Primfaktorzerlegung', ...anhiebQuote(TUEREN.map(Sp.ID.tuer)) },
  ].map((z) => ({ ...z, stufe: stufeQuote(z.quote), wert: z.geloest ? `${z.anhieb} von ${z.geloest} auf Anhieb (${Math.round(z.quote * 100)} %)` : 'Noch nicht bearbeitet' }));

  const raeume = RAEUME.map((r) => Sp.get().laser[r.id]).filter((r) => r?.fertig);
  const laserSchnitt = raeume.length ? raeume.reduce((s, r) => s + r.laser, 0) / raeume.length : null;
  const laserStufe = laserSchnitt === null ? null : laserSchnitt <= 1 ? 'sicher' : laserSchnitt <= 4 ? 'fast' : 'ueben';
  zeilen.push({
    name: 'Primzahlen erkennen', sub: 'Lasergitter', stufe: laserStufe,
    wert: raeume.length ? raeume.map((r, i) => `Raum ${RAEUME.filter((x) => Sp.get().laser[x.id]?.fertig)[i].id}: ${r.laser} Laser`).join(', ') : 'Noch nicht bearbeitet',
  });

  const fehler = eigenerFehler();
  const fertig = Sp.stockwerkFertig(5);

  app.innerHTML = `<div class="seite seite-bericht">
    <header class="kopf">
      <a class="zurueck-link" href="#/">${icon('zurueck', 16)}<span>Bankhaus</span></a>
      <div class="kopf-zeile"><div class="kopf-text">
        <p class="ueber">Für dich und deine Lehrkraft</p>
        <h1>Werkstattbericht</h1>
        <p class="auftrag">Als „auf Anhieb“ zählt nur der erste Versuch ohne Hilfe. Der Bericht wächst mit jedem Stockwerk.</p>
      </div></div>
    </header>
    <article class="dokument">
      <div class="dokument-kopf">
        <div><p class="dokument-titel">Bankhaus Primus · Werkstattbericht</p><p class="dokument-unter">Team Frieda Falz · Stand: ${Sp.geloestGesamt()} von ${Sp.alleAufgaben()} Schlössern offen</p></div>
        ${fertig ? `<div class="stempel" aria-label="Stempel: Haupttresor geöffnet"><span>Haupttresor</span><b>geöffnet</b></div>` : ''}
      </div>
      <table class="bericht-tabelle">
        <thead><tr><th scope="col">Fähigkeit</th><th scope="col">Ergebnis</th><th scope="col">Einschätzung</th></tr></thead>
        <tbody>${zeilen.map((z) => `<tr>
          <th scope="row"><span class="faehigkeit">${esc(z.name)}</span><span class="faehigkeit-sub">${esc(z.sub)}</span></th>
          <td class="zahl">${esc(z.wert)}</td>
          <td>${z.stufe ? `<span class="stufe stufe-${z.stufe}">${icon(z.stufe === 'sicher' ? 'haken' : z.stufe === 'fast' ? 'weiter' : 'werkzeug', 14)} ${STUFE_TEXT[z.stufe]}</span>` : '<span class="leise">–</span>'}</td>
        </tr>`).join('')}</tbody>
      </table>
      <p class="dokument-legende">Sicher: mindestens 80 % auf Anhieb oder höchstens 1 Laser je Raum. Fast sicher: 50 bis unter 80 % oder 2 bis 4 Laser. Noch üben: darunter oder 5 Laser und mehr.</p>
      <div class="dokument-fehler">
        <p class="dokument-abschnitt">${icon('lampe', 16)} Eine Zahl, bei der du dich getäuscht hast</p>
        <p>${fehler ? esc(fehler) : 'Bisher hast du dich nirgends getäuscht. Zur Übung: Ist 91 eine Primzahl? Prüfe auch die 7.'}</p>
      </div>
      <div class="dokument-heft">
        <p class="dokument-abschnitt">${icon('bericht', 16)} Für dein Heft</p>
        <p>Eine Zahl, bei der ich mich getäuscht habe, war … Daran erkenne ich es beim nächsten Mal: …</p>
      </div>
    </article>
  </div>`;
}
