// Einstieg: Router, Startseite (Postamt mit Schichtplan), Urkunde, Punktestand in der Kopfleiste.
import { SCHICHTEN, TYPEN, REIHENFOLGE, AUSBAU_TEXT } from './daten.js';
import * as Sp from './speicher.js';
import { icon, figur, szenenBild, postamtSvg } from './ui.js';
import { schicht } from './schicht.js';
import { dorf } from './dorf.js';
import { esc } from './satz.js';

const app = document.getElementById('app');
let aufraeumen = null;

function totals() {
  const n = Sp.get().eis;
  document.getElementById('totals').innerHTML =
    `${icon('eis')}<span class="zahl">${n}</span><span class="totals-wort">Eisblöcke</span>`;
  document.getElementById('totals').setAttribute('aria-label', `${n} Eisblöcke`);
}
app.addEventListener('eis', totals);

function navAktiv(bereich) {
  document.querySelectorAll('.nav-link').forEach((a) => {
    const an = a.dataset.bereich === bereich;
    a.classList.toggle('aktiv', an);
    if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function stempelHtml(nr) {
  const info = Sp.get().schichten[nr];
  if (nr === 0) return `<span class="poststempel" title="Erledigt">${icon('haken', 14)}</span>`;
  const n = info?.sterne || 0;
  const sterne = [0, 1, 2].map((i) =>
    `<svg viewBox="0 0 24 24" class="${i < n ? '' : 'leer'}" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/></svg>`).join('');
  return `<span class="poststempel" title="${n} von 3 Stempeln">${sterne}<span class="nur-vorlesen">${n} von 3 Stempeln</span></span>`;
}

function naechsteSchicht() {
  return SCHICHTEN.find((s) => !Sp.schichtFertig(s.nr));
}

function startseite() {
  navAktiv('postamt');
  const st = Sp.get();
  const stufe = Sp.ausbaustufe();
  const naechste = naechsteSchicht();

  let haupt;
  if (naechste) haupt = `<a class="knopf primaer gross" href="#/schicht/${naechste.nr}">${esc(naechste.name)} beginnen ${icon('weiter')}</a>`;
  else haupt = `<a class="knopf primaer gross" href="#/urkunde">Urkunde ansehen ${icon('weiter')}</a>`;

  let spruch;
  if (!Sp.schichtFertig(0)) spruch = 'Gut, dass du da bist. Der Sturm hat alles durcheinandergebracht. Fang mit der Einarbeitung an, dann zeige ich dir das Band.';
  else if (naechste?.nr === 6) spruch = 'Alle fünf Schichten geschafft. In der Nachschicht üben wir noch einmal genau das, was dir schwerfiel.';
  else if (naechste?.nr === 5) spruch = 'Seit wir das Schneemobil haben, bringt Pit doppelt so viele Päckchen. Als Nächstes steht der Hochbetrieb an: alle Fächer, steigendes Tempo.';
  else if (naechste) spruch = `Als Nächstes steht die Schicht „${naechste.name}“ an: ${naechste.inhalt}.`;
  else spruch = 'Das Postamt läuft wieder. Danke für deine Hilfe. Im Iglu-Dorf kannst du mit deinen Eisblöcken weiterbauen.';
  const paarSpruch = naechste
    ? 'Wir sind Pit und Mo. Das Postamt ist fertig, und wir sind ganz schön stolz darauf. Frieda hat noch eine letzte Nachschicht für dich, mit den kniffligsten Päckchen.'
    : 'Wir sind Pit und Mo. Ohne dich wäre die Post immer noch im Schnee. Besuch uns im Iglu-Dorf, dort kannst du mit deinen Eisblöcken weiterbauen.';

  const zeilen = SCHICHTEN.map((s) => {
    const fertig = Sp.schichtFertig(s.nr);
    const offen = Sp.schichtOffen(s.nr);
    const istNaechste = naechste?.nr === s.nr;
    let aktion;
    if (fertig) aktion = `${stempelHtml(s.nr)}<a class="knopf leise" href="#/schicht/${s.nr}" aria-label="${esc(s.name)} wiederholen">Wiederholen</a>`;
    else if (offen) aktion = `<a class="knopf${istNaechste ? ' primaer' : ''}" href="#/schicht/${s.nr}">Beginnen</a>`;
    else aktion = `<span class="gesperrt">${icon('schloss', 14)}Noch zu</span>`;
    return `<li class="schicht-zeile${istNaechste ? ' naechste' : ''}">
      <span class="schicht-nr">${String(s.nr + 1).padStart(2, '0')}</span>
      <span><span class="schicht-name">${esc(s.name)}</span><br><span class="schicht-inhalt">${esc(s.inhalt)}</span></span>
      <span class="schicht-dauer">${esc(s.dauer)}</span>
      <span class="schicht-aktion">${aktion}</span>
    </li>`;
  }).join('');

  app.innerHTML = `
    <section class="start">
      ${szenenBild(`postamt-${stufe}`, `Das Postamt am Südpol, Ausbaustufe ${stufe} von 5`, postamtSvg(stufe))}
      <div class="start-text">
        <h1 class="titel">Das Pinguin-Postamt</h1>
        <p>Ein Schneesturm hat die Post am Südpol durcheinandergebracht. Als Aushilfe sortierst du die Päckchen nach Satzgliedern ins richtige Postfach. Für jedes richtige Päckchen gibt es einen Eisblock, und nach jeder Schicht wächst das Postamt.</p>
        <div class="knopfreihe">${haupt}<a class="knopf gross" href="#/dorf">Iglu-Dorf</a></div>
        <div class="ausbau-zeile">
          <span class="ausbau-punkte" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= stufe ? 'an' : ''}"></span>`).join('')}</span>
          <span>${esc(AUSBAU_TEXT[stufe])}</span>
        </div>
      </div>
    </section>

    ${stufe >= 5
      ? `<div class="frieda-zeile ragt paar">${figur('pit-und-mo', '')}<p class="sprechblase"><span class="nur-vorlesen">Pit und Mo sagen: </span>${esc(paarSpruch)}</p></div>`
      : `<div class="frieda-zeile ragt">${figur('frieda-freundlich', '')}<p class="sprechblase"><span class="nur-vorlesen">Frieda Flosse sagt: </span>${esc(spruch)}</p></div>`}

    <h2 class="abschnitt-titel">Schichtplan</h2>
    <ol class="schichtplan">${zeilen}</ol>

    <div class="einstellungen">
      <label class="schalter">
        <input class="schalter-feld" type="checkbox" id="ruhig" ${st.ruhig ? 'checked' : ''}>
        <span class="schalter-spur" aria-hidden="true"></span>
        <span>Ruhiger Modus: Das Band läuft ohne Zeitdruck</span>
      </label>
    </div>`;

  app.querySelector('#ruhig').addEventListener('change', (e) => {
    Sp.get().ruhig = e.target.checked;
    Sp.speichern();
  });
}

function urkunde() {
  navAktiv('postamt');
  const st = Sp.get();
  if (!Sp.schichtFertig(6) && !Sp.allesFrei()) {
    app.innerHTML = `
      <div class="seiten-kopf"><div><h1 class="titel">Urkunde</h1><p class="unter">Die Urkunde gibt es nach der Nachschicht.</p></div></div>
      <a class="knopf" href="#/">${icon('zurueck')} Zum Postamt</a>`;
    return;
  }
  let bestes = null;
  for (const t of REIHENFOLGE) {
    const v = st.typ[t];
    if (v && v.n >= 3 && (!bestes || v.r / v.n > bestes.q)) bestes = { t, q: v.r / v.n };
  }
  const datum = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  app.innerHTML = `
    <div class="seiten-kopf">
      <div><h1 class="titel">Urkunde</h1><p class="unter">Trage deinen Namen ein und drucke die Urkunde aus. Der Name wird nicht gespeichert.</p></div>
      <div class="knopfreihe"><button class="knopf" type="button" id="drucken">${icon('drucken')} Drucken</button><a class="knopf leise" href="#/">Zum Postamt</a></div>
    </div>
    <article class="urkunde">
      <div class="urkunde-team">
        ${figur('frieda-stolz', 'Frieda Flosse hält einen Eisblock hoch')}
        ${figur('pit-und-mo', 'Pit und Mo winken')}
      </div>
      <h2 class="urkunde-titel">Urkunde</h2>
      <p class="urkunde-text">Das Pinguin-Postamt am Südpol dankt seiner Aushilfe</p>
      <label class="nur-vorlesen" for="urkunde-name">Dein Name</label>
      <input class="urkunde-name" id="urkunde-name" type="text" placeholder="Dein Name" autocomplete="off" maxlength="40">
      <p class="urkunde-text">für ${st.sortiert} richtig sortierte Päckchen und ${st.eisVerdient} verdiente Eisblöcke.
      ${bestes ? `Am sichersten erkannt: ${esc(TYPEN[bestes.t].name)}.` : ''}
      Satzglieder bestimmen ist jetzt deine Spezialität.</p>
      <div class="urkunde-fuss">
        <div><div style="font-size:18px">Frieda Flosse</div><div class="klein">Postmeisterin, mit Pit und Mo, ${esc(datum)}</div></div>
        <span class="poststempel">Pinguin-<br>Postamt<br>Südpol</span>
      </div>
    </article>`;
  app.querySelector('#drucken').addEventListener('click', () => window.print());
}

function route() {
  if (aufraeumen) { aufraeumen(); aufraeumen = null; }
  const h = location.hash.replace(/^#\/?/, '');
  const teile = h.split('/');
  window.scrollTo(0, 0);
  if (teile[0] === 'schicht') {
    const nr = Number(teile[1]);
    if (SCHICHTEN[nr] && Sp.schichtOffen(nr)) {
      navAktiv('postamt');
      aufraeumen = schicht(app, nr);
    } else {
      location.hash = '#/';
      return;
    }
  } else if (teile[0] === 'dorf') {
    navAktiv('dorf');
    aufraeumen = dorf(app);
  } else if (teile[0] === 'urkunde') {
    urkunde();
  } else {
    startseite();
  }
  totals();
}

window.addEventListener('hashchange', route);
route();
Sp.melden();
