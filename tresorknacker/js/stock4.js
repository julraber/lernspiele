// Stockwerk 4: Zahnradwerk. Jede Zahl vollständig in Primfaktoren zerlegen.
import { TUEREN } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { esc, icon, stockwerkSeite, funk, hilfeHtml, fortschrittAktualisieren, szeneBetreten } from './ui.js';
import { maschineHtml, maschine } from './maschine.js';

export function regelKarte() {
  return {
    titel: 'Regelkarte',
    html: `<ul class="regel-liste">
      <li><b>2</b> passt, wenn die Zahl gerade ist.</li>
      <li><b>3</b> passt, wenn die Quersumme durch 3 teilbar ist.</li>
      <li><b>5</b> passt, wenn die Zahl auf 0 oder 5 endet.</li>
      <li><b>7, 11, 13</b>: dividieren und auf den Rest schauen.</li>
      <li>4, 6 und 9 sind keine Primzahlen. Sie rasten nie ein.</li>
    </ul>`,
  };
}

export function beispielKarte(n) {
  const k = M.aehnlicheZahl(n);
  const b = M.beispielZerlegung(k);
  return { titel: `So zerlege ich ${k}`, html: `<ol class="schritte">${b.schritte.map((s) => `<li>${s}</li>`).join('')}<li>Bei 1 ist Schluss: <b>${b.ergebnis}</b></li></ol>` };
}

export function start(app, ctx) {
  const st = Sp.get();
  let uebung = null;
  let uebungsFehler = 0;
  let index = Math.min(st.zahnrad.tuer || 0, TUEREN.length - 1);
  let eingesetzt = st.zahnrad.eingesetzt || [];
  if (Sp.istGeloest(Sp.ID.tuer(TUEREN[index]))) eingesetzt = [];

  app.innerHTML = stockwerkSeite(4, {
    auftrag: 'In der Mitte steht eine Zahl. Setz Primzahl-Räder ein, die sie teilen. Jedes passende Rad rastet ein und teilt die Zahl. Bei 1 öffnet sich die Tür. Die Reihenfolge ist egal.',
    inhalt: `<div class="schloss-wahl" role="group" aria-label="Türen" data-wahl></div>
      <div class="werk-bereich">${maschineHtml()}</div>
      <div class="uebung-leiste" data-uebung hidden></div>`,
    wandOpt: { lampe: 340, seed: 19 },
  });
  const root = app.firstElementChild;
  const fr = funk(root, 'In der Kiste liegen Primzahl-Räder und drei Blender, die nur so aussehen. Zieh ein Rad an die Achse oder tipp es an.');

  const zahl = () => uebung || TUEREN[index];
  const id = () => (uebung ? null : Sp.ID.tuer(TUEREN[index]));

  function merken() {
    if (uebung) return;
    st.zahnrad = { tuer: index, eingesetzt: m.eingesetzt };
    Sp.speichern();
  }

  function wahlZeichnen() {
    root.querySelector('[data-wahl]').innerHTML = TUEREN.map((n, i) => {
      const g = Sp.istGeloest(Sp.ID.tuer(n));
      const a = i === index && !uebung;
      return `<button type="button" class="schloss-tab${a ? ' aktiv' : ''}${g ? ' geloest' : ''}" data-tuer-wahl="${i}" ${a ? 'aria-current="true"' : ''}>${icon(g ? 'offen' : 'schloss', 16)}<span>${n}</span>${g ? '<span class="nur-vorlesen">, offen</span>' : ''}</button>`;
    }).join('');
    const ue = root.querySelector('[data-uebung]');
    const alle = TUEREN.every((n) => Sp.istGeloest(Sp.ID.tuer(n)));
    ue.hidden = !(alle || uebung);
    ue.innerHTML = uebung
      ? `<p>Übungstür ${uebung}. Sie zählt nicht für den Fortschritt.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Neue Tür</button>`
      : `<p>Alle acht Türen sind offen.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Mit neuen Zahlen üben</button>`;
  }

  const m = maschine(root, {
    zahl: zahl(),
    eingesetzt,
    onRad(rad, erg, vorher) {
      const ort = uebung ? `Übungstür ${uebung}` : `Tür ${TUEREN[index]}`;
      if (!erg.richtig) {
        let stufe;
        if (id()) {
          Sp.fehler(id(), `Zahnradwerk ${TUEREN[index]}`, `Rad ${rad}`, { art: 'rad4', n: vorher, rad });
          stufe = Sp.hilfeStufe(id());
        } else stufe = Math.min(3, ++uebungsFehler);
        fr.sag(esc(erg.text), { art: 'bad', ort, haltung: erg.art === 'blender-teilt' ? 'denkt' : undefined, hilfe: hilfeHtml(stufe, { werkzeug: regelKarte(), beispiel: beispielKarte(zahl()) }) });
        return;
      }
      if (erg.neu !== 1) fr.sag(`Das Rad ${rad} rastet ein: ${vorher} : ${rad} = ${erg.neu}.`, { haltung: 'wartet', ort });
      merken();
    },
    onFertig(z) {
      const ort = uebung ? `Übungstür ${uebung}` : `Tür ${TUEREN[index]}`;
      if (id()) {
        Sp.geloest(id(), `Zahnradwerk ${TUEREN[index]}`);
        ctx.totals();
        fortschrittAktualisieren(root, 4);
      }
      uebungsFehler = 0;
      const anhieb = id() && Sp.get().aufgaben[id()]?.anhieb;
      let text = `Die Tür ist offen: ${zahl()} = ${M.mal(z)}.`;
      if (anhieb) text += ' Ohne ein falsches Rad.';
      if (!uebung && Sp.anzahlGeloest(4) === 4) text += ' Damit ist das Treppenhaus offen.';
      fr.sag(text, { art: 'ok', ort });
      wahlZeichnen();
      merken();
    },
  });

  function waehle(i) {
    uebung = null;
    index = i;
    const g = Sp.istGeloest(Sp.ID.tuer(TUEREN[i]));
    m.zuruecksetzen(TUEREN[i], g ? M.primfaktoren(TUEREN[i]) : []);
    wahlZeichnen();
    merken();
    fr.sag(g ? `Tür ${TUEREN[i]} ist schon offen.` : `Tür ${TUEREN[i]}. Welche Primzahl-Räder teilen ${TUEREN[i]}?`, { haltung: 'zeigt', ort: '' });
  }

  root.addEventListener('click', (e) => {
    const w = e.target.closest('[data-tuer-wahl]');
    if (w) { waehle(Number(w.dataset.tuerWahl)); return; }
    if (e.target.closest('[data-neu]')) {
      uebung = M.zufallsZahl4();
      uebungsFehler = 0;
      m.zuruecksetzen(uebung, []);
      wahlZeichnen();
      fr.sag(`Übungstür ${uebung}. Zerlege sie vollständig.`, { haltung: 'zeigt', ort: '' });
    }
  });

  // Gelöste Tür nach dem Neuladen offen zeigen
  if (Sp.istGeloest(Sp.ID.tuer(TUEREN[index]))) m.zuruecksetzen(TUEREN[index], M.primfaktoren(TUEREN[index]));
  wahlZeichnen();
  fortschrittAktualisieren(root, 4);
  szeneBetreten(root);
  if (eingesetzt.length && m.rest !== 1) fr.sag(`Hier warst du stehen geblieben: Tür ${TUEREN[index]}, noch ${m.rest} übrig.`, { haltung: 'zeigt' });
  return () => { m.aufraeumen(); fr.aufraeumen(); };
}
