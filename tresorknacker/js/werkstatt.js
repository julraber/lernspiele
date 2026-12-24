// Werkstatt: Zusatzaufgabe nach dem Haupttresor. Eigene Tresore aus Primzahl-Rädern bauen,
// drei Aufträge aus dem Codebuch lösen und den Tresor am selben Gerät knacken lassen.
import { AUFTRAEGE, BEGRUENDUNGEN } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { wand, zahnradSvg, tresorTuer } from './grafik.js';
import { esc, icon, funk, szeneBetreten, warte } from './ui.js';
import { maschineHtml, maschine } from './maschine.js';
import { regelKarte, beispielKarte } from './stock4.js';
import { hilfeHtml } from './ui.js';

const MAX_RAEDER = 12;

export function start(app, ctx) {
  const st = Sp.get();
  let auftrag = AUFTRAEGE.find((x) => !st.werkstatt[x.id])?.id || 'vier';
  let raeder = [];
  let ersterSatz = null;
  let modus = 'bauen'; // bauen, verschlossen, knacken
  let geheim = null;
  let mas = null;
  let knackFehler = 0;

  app.innerHTML = `<div class="seite seite-werkstatt">
    <header class="kopf">
      <a class="zurueck-link" href="#/">${icon('zurueck', 16)}<span>Bankhaus</span></a>
      <div class="kopf-zeile"><div class="kopf-text">
        <p class="ueber">Zusatzaufgabe · Codebuch des Direktors</p>
        <h1>Die Tresorwerkstatt</h1>
        <p class="auftrag">Wähle mindestens drei Zahnräder. Räder dürfen mehrfach vorkommen, das Produkt muss unter 1000 bleiben. Dann löse die Aufträge oder verschließ deinen Tresor, damit jemand anderes ihn knackt.</p>
      </div></div>
    </header>
    <section class="gewoelbe werkstatt" aria-label="Werkstatt">
      <div class="ebene ebene-wand">${wand({ lampe: 280, seed: 31 })}</div>
      <div class="ebene ebene-tresor" data-buehne></div>
      <div class="ebene ebene-frieda funk" data-funk></div>
    </section>
  </div>`;
  const root = app.firstElementChild;
  const buehne = root.querySelector('[data-buehne]');
  const fr = funk(root, 'Willkommen in der Werkstatt. Hier baust du Tresore wie der Direktor: Die Zahl auf der Tür ist das Produkt der Räder.', 'freut');

  function auftraegeHtml() {
    return AUFTRAEGE.map((x) => {
      const g = st.werkstatt[x.id];
      const a = x.id === auftrag;
      return `<button type="button" class="bauplan${a ? ' aktiv' : ''}${g ? ' geloest' : ''}" data-auftrag="${x.id}" aria-pressed="${a}">
        <span class="bauplan-kopf">${g ? icon('haken', 16) : icon('bericht', 16)}<span>${esc(x.titel)}</span></span>
        <span class="bauplan-text">${esc(x.text)}</span>
      </button>`;
    }).join('');
  }

  function bauenHtml() {
    const p = M.produkt(raeder);
    const zuGross = raeder.length && p >= 1000;
    const zwei = auftrag === 'zwei';
    return `<div class="werkbank">
      <div class="bauplaene" role="group" aria-label="Aufträge">${auftraegeHtml()}</div>
      <div class="baustelle">
        <div class="tuer-vorschau">
          <div class="anzeige gross"><span class="anzeige-zahl">${raeder.length ? p : '–'}</span></div>
          <p class="produkt-zeile${zuGross ? ' zu-gross' : ''}">${raeder.length ? `${M.mal(raeder)} = ${p}` : 'Noch keine Räder'}${zuGross ? ` <span class="sym sym-bad">${icon('kreuz', 14)}</span> über 1000` : ''}</p>
          <div class="gewaehlt" aria-label="Gewählte Räder, antippen zum Abnehmen">${raeder.map((r, i) => `<button type="button" class="gewaehlt-rad" data-weg="${i}" aria-label="Rad ${r} abnehmen">${zahnradSvg(r)}</button>`).join('')}</div>
        </div>
        <div class="rad-regal" role="group" aria-label="Räder">${M.RAEDER.map((r) => `<button type="button" class="kisten-rad" data-dazu="${r}" aria-label="Rad ${r} dazunehmen">${zahnradSvg(r)}</button>`).join('')}</div>
        <div class="knopf-reihe">
          <button type="button" class="knopf knopf-dunkel" data-leeren ${raeder.length ? '' : 'disabled'}>${icon('radiergummi', 16)} Alles abnehmen</button>
          ${zwei
            ? `<button type="button" class="knopf knopf-dunkel" data-satz>${ersterSatz ? 'Mit Radsatz 1 vergleichen' : 'Als Radsatz 1 merken'}</button>
               <button type="button" class="knopf knopf-hell" data-geht-nicht>Ich glaube, das geht nicht</button>`
            : `<button type="button" class="knopf knopf-hell" data-pruefen>Auftrag prüfen</button>`}
          <button type="button" class="knopf knopf-dunkel" data-verschliessen>${icon('schloss', 16)} Tresor verschließen</button>
        </div>
        ${zwei && ersterSatz ? `<p class="satz-hinweis">Radsatz 1: ${M.mal(ersterSatz)} = ${M.produkt(ersterSatz)}</p>` : ''}
        <div class="begruendung" data-begruendung hidden></div>
      </div>
    </div>`;
  }

  function zeichnen() {
    if (modus === 'bauen') buehne.innerHTML = bauenHtml();
    else if (modus === 'verschlossen') {
      buehne.innerHTML = `<div class="eigener-tresor">
        <div class="eigene-tuer" aria-hidden="true">${tresorTuer()}<span class="eigene-zahl">${M.produkt(geheim)}</span></div>
        <div class="eigener-text">
          <p class="gross-text">Dein Tresor ist verschlossen.</p>
          <p>Auf der Tür steht nur die Zahl ${M.produkt(geheim)}. Gib das Gerät deiner Nachbarin oder deinem Nachbarn. Wer findet deine Räder?</p>
          <div class="knopf-reihe"><button type="button" class="knopf knopf-hell" data-knacken>${icon('schluessel', 16)} Tresor knacken</button><button type="button" class="knopf knopf-dunkel" data-zurueck-bauen>Weiter bauen</button></div>
        </div>
      </div>`;
    } else {
      buehne.innerHTML = `<div class="werk-bereich">${maschineHtml()}</div><div class="knopf-reihe mitte"><button type="button" class="knopf knopf-dunkel" data-zurueck-bauen>${icon('zurueck', 16)} Zurück zur Werkbank</button></div>`;
      mas?.aufraeumen();
      mas = maschine(buehne, {
        zahl: M.produkt(geheim),
        onRad(rad, erg) {
          if (erg.richtig) return;
          knackFehler++;
          fr.sag(esc(erg.text), { art: 'bad', ort: 'Fremder Tresor', hilfe: hilfeHtml(Math.min(3, knackFehler), { werkzeug: regelKarte(), beispiel: beispielKarte(M.produkt(geheim)) }) });
        },
        onFertig(z) {
          fr.sag(`Geknackt: ${M.produkt(geheim)} = ${M.mal(z)}. Genau diese Räder stecken im Tresor, nur vielleicht in anderer Reihenfolge.`, { art: 'ok', ort: 'Fremder Tresor' });
        },
      });
    }
  }

  function pruefen() {
    const p = M.produkt(raeder);
    const n = raeder.length;
    if (!n) { fr.sag('Nimm zuerst ein paar Räder aus dem Regal.', { haltung: 'zeigt' }); return; }
    if (auftrag === 'vier') {
      const verschieden = new Set(raeder).size;
      if (n !== 4) return fr.sag(`Du hast ${n} ${n === 1 ? 'Rad' : 'Räder'}. Gesucht sind genau vier.`, { art: 'bad', ort: 'Vier verschiedene Räder' });
      if (verschieden < 4) return fr.sag('Zwei Räder sind gleich. Alle vier sollen verschieden sein.', { art: 'bad', ort: 'Vier verschiedene Räder' });
      if (p <= 900 || p >= 1000) return fr.sag(`${M.mal(raeder)} = ${p}. Das liegt nicht zwischen 900 und 1000. ${p <= 900 ? 'Tausche ein kleines Rad gegen ein größeres.' : 'Tausche ein großes Rad gegen ein kleineres.'}`, { art: 'bad', ort: 'Vier verschiedene Räder' });
      st.werkstatt.vier = true;
      Sp.speichern();
      fr.sag(`${M.mal(raeder.slice().sort((x, y) => x - y))} = ${p}. Das ist die einzige Lösung mit vier verschiedenen Rädern.`, { art: 'ok', ort: 'Vier verschiedene Räder' });
    } else if (auftrag === 'viele') {
      if (p >= 1000) return fr.sag(`Das Produkt ${p} ist zu groß. Es muss unter 1000 bleiben.`, { art: 'bad', ort: 'Möglichst viele Räder' });
      st.werkstatt.besterViele = Math.max(st.werkstatt.besterViele, n);
      if (n < 9) { Sp.speichern(); return fr.sag(`${n} Räder, Produkt ${p}. Es geht mit noch mehr. Welches Rad ist das kleinste?`, { art: 'bad', haltung: 'denkt', ort: 'Möglichst viele Räder' }); }
      st.werkstatt.viele = true;
      Sp.speichern();
      fr.sag(`Neun Räder, Produkt ${p}. Mehr geht nicht: Zehnmal die 2 wäre schon 1024.`, { art: 'ok', ort: 'Möglichst viele Räder' });
    }
    zeichnen();
  }

  function satz() {
    if (raeder.length < 2) { fr.sag('Ein Radsatz braucht mindestens zwei Räder.', { haltung: 'zeigt' }); return; }
    if (!ersterSatz) {
      ersterSatz = raeder.slice();
      raeder = [];
      fr.sag(`Radsatz 1 gemerkt: ${M.mal(ersterSatz)} = ${M.produkt(ersterSatz)}. Bau jetzt einen anderen Radsatz für dieselbe Zahl.`, { haltung: 'zeigt', ort: 'Zwei Radsätze' });
    } else {
      const a = M.produkt(ersterSatz);
      const b = M.produkt(raeder);
      const gleich = M.mal(ersterSatz.slice().sort((x, y) => x - y)) === M.mal(raeder.slice().sort((x, y) => x - y));
      if (gleich) fr.sag('Das sind dieselben Räder, nur in anderer Reihenfolge. Das zählt nicht als anderer Radsatz.', { art: 'bad', haltung: 'denkt', ort: 'Zwei Radsätze' });
      else fr.sag(`Verschiedene Zahlen: ${a} und ${b}. Andere Räder, andere Zahl. Klappt das überhaupt?`, { art: 'bad', haltung: 'denkt', ort: 'Zwei Radsätze' });
    }
    zeichnen();
  }

  function begruendungZeigen() {
    const el = buehne.querySelector('[data-begruendung]');
    el.hidden = false;
    el.innerHTML = `<fieldset><legend>Warum geht das nicht?</legend>${BEGRUENDUNGEN.map((x) => `<button type="button" class="antwort" data-grund="${x.id}">${esc(x.text)}</button>`).join('')}</fieldset>`;
    el.querySelector('.antwort')?.focus();
  }

  root.addEventListener('click', async (e) => {
    const t = e.target;
    const dazu = t.closest('[data-dazu]');
    if (dazu) {
      if (raeder.length >= MAX_RAEDER) { fr.sag(`Mehr als ${MAX_RAEDER} Räder passen nicht auf die Achse.`, { haltung: 'zeigt' }); return; }
      raeder.push(Number(dazu.dataset.dazu));
      zeichnen();
      buehne.querySelector(`[data-dazu="${dazu.dataset.dazu}"]`)?.focus();
      return;
    }
    const weg = t.closest('[data-weg]');
    if (weg) { raeder.splice(Number(weg.dataset.weg), 1); zeichnen(); return; }
    if (t.closest('[data-leeren]')) { raeder = []; zeichnen(); return; }
    const au = t.closest('[data-auftrag]');
    if (au) {
      auftrag = au.dataset.auftrag;
      ersterSatz = null;
      zeichnen();
      const x = AUFTRAEGE.find((y) => y.id === auftrag);
      fr.sag(esc(x.text), { haltung: 'zeigt', ort: x.titel });
      return;
    }
    if (t.closest('[data-pruefen]')) { pruefen(); return; }
    if (t.closest('[data-satz]')) { satz(); return; }
    if (t.closest('[data-geht-nicht]')) { begruendungZeigen(); return; }
    const gr = t.closest('[data-grund]');
    if (gr) {
      const g = BEGRUENDUNGEN.find((x) => x.id === gr.dataset.grund);
      if (g.richtig) {
        st.werkstatt.zwei = true;
        Sp.speichern();
        zeichnen();
        fr.sag('Genau. Jede Zahl hat nur eine Primfaktorzerlegung. Deshalb kann man aus der Zahl auf der Tür immer die Räder bestimmen.', { art: 'ok', ort: 'Zwei Radsätze' });
      } else {
        gr.classList.add('falsch');
        gr.disabled = true;
        fr.sag(g.id === 'gross' ? 'Auch mit kleinen Rädern klappt es nicht. Probier es mit 2, 3 und 5 aus.' : 'Probier es mit kleinen Zahlen wie 12 oder 30. Auch dort gibt es nur einen Radsatz.', { art: 'bad', ort: 'Zwei Radsätze' });
      }
      return;
    }
    if (t.closest('[data-verschliessen]')) {
      if (raeder.length < 3) { fr.sag('Ein Tresor braucht mindestens drei Räder.', { haltung: 'zeigt' }); return; }
      if (M.produkt(raeder) >= 1000) { fr.sag(`Das Produkt ${M.produkt(raeder)} ist zu groß. Es muss unter 1000 bleiben.`, { art: 'bad' }); return; }
      geheim = raeder.slice();
      modus = 'verschlossen';
      zeichnen();
      fr.sag('Die Tür setzt sich zusammen. Jetzt sieht man nur noch die Zahl.', { haltung: 'freut', ort: 'Eigener Tresor' });
      await warte(10);
      buehne.querySelector('.eigene-tuer')?.classList.add('fertig');
      return;
    }
    if (t.closest('[data-knacken]')) {
      modus = 'knacken';
      knackFehler = 0;
      zeichnen();
      fr.sag(`Ein fremder Tresor mit der Zahl ${M.produkt(geheim)}. Welche Primzahl-Räder stecken darin?`, { haltung: 'zeigt', ort: 'Fremder Tresor' });
      return;
    }
    if (t.closest('[data-zurueck-bauen]')) {
      modus = 'bauen';
      mas?.aufraeumen();
      mas = null;
      zeichnen();
      fr.sag('Zurück an der Werkbank.', { haltung: 'wartet' });
    }
  });

  zeichnen();
  szeneBetreten(root);
  return () => { mas?.aufraeumen(); fr.aufraeumen(); };
}
