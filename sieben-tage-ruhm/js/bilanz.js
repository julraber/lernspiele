// Bilanz nach der Woche und Zeitreise: eine Entscheidung ändern und beide Wochen vergleichen.
import { TAGE, ENTSCHEIDUNGEN, FOLGEN, FOLGEN_NAMEN, BEREICHE, GRUENDE, FAIRNESS_MAX, BILANZ, GESPRAECH, ZEITREISE, LETZTER_POST, SUCHBILD } from './inhalte.js';
import * as Sp from './speicher.js';
import { simuliere, option, optionen, t, titel, staerke, schwaeche, ohneStrafe, punkteMoeglich, zeitreise, suchbildStufe, REIHENFOLGE } from './regeln.js';
import { icon, algo } from './grafik.js';
import { verlaufHtml, verlaufBedienen } from './verlauf.js';
import { esc, zahl, vorzeichen, anzeigen, zaehlerStarten, accountName, ansage } from './ui.js';

const ohneAnfuehrung = (s) => String(s).replace(/[„“"]/g, '');

// ---------- Was hinter einem Sprung steckt

export function beschreibung(ev, ent, thema) {
  if (ev.art === 'folge') {
    const f = FOLGEN[ev.id];
    const text = typeof f.text === 'object' ? f.text[ev.variante] : f.text;
    const erkl = typeof f.erklaerung === 'object' ? f.erklaerung[ev.variante] : f.erklaerung;
    return { kurz: FOLGEN_NAMEN[ev.id], titel: `Tag ${ev.tag} · Am Morgen`, wahl: text, text: erkl };
  }
  const e = ENTSCHEIDUNGEN[ev.id];
  if (ev.art === 'verlust') {
    const o = option(ev.id, ev.wahl, ent);
    return { kurz: FOLGEN_NAMEN.verlust, titel: `Tag ${ev.tag} · Am Abend`, wahl: `${Math.round(ev.anteil * 100)} Prozent deiner Follower gehen wieder`, text: t(o.feedback, thema), betrifft: 'Du' };
  }
  if (e.suchbild) {
    const n = ev.wahl;
    const zeile = BILANZ.suchbild.find((z) => n >= z.ab);
    return { kurz: e.kurz, titel: `Tag ${ev.tag} · ${e.kurz}`, wahl: `${n} von ${SUCHBILD.funde.length} heiklen Dingen abgeklebt`, text: zeile.text, betrifft: BILANZ.suchbildBetrifft, f: ev.f, bereich: e.bereich };
  }
  const o = option(ev.id, ev.wahl, ent);
  return { kurz: e.kurz, titel: `Tag ${ev.tag} · ${e.kurz}`, wahl: t(o.text, thema), text: t(o.feedback, thema), betrifft: o.betrifft, f: o.f, bereich: e.bereich };
}

// Text der Wahl für Tabellen (Zimmertour als Stufe)
function wahlText(id, wert, ent, thema) {
  if (ENTSCHEIDUNGEN[id].suchbild) return ZEITREISE.suchbild.find((s) => s.wert === suchbildStufe(wert)).text;
  const o = option(id, wert, ent);
  return o ? t(o.text, thema) : '';
}

function bis(st) { return st.fertig ? 7 : Sp.aktuellerTag(st); }

function sprungKarte(ev, ent, thema, i, gesamt) {
  const b = beschreibung(ev, ent, thema);
  const fakten = [];
  if (b.f !== undefined) fakten.push(`<div><dt>Fairness</dt><dd>${b.f} ${b.f === 1 ? 'Punkt' : 'Punkte'} · ${esc(BEREICHE[b.bereich].name)}</dd></div>`);
  if (b.betrifft) fakten.push(`<div><dt>Betrifft</dt><dd>${esc(b.betrifft)}</dd></div>`);
  return `<div class="sprung-kopf">
      <p class="kicker">${esc(b.titel)}</p>
      <span class="delta gross${ev.delta < 0 ? ' minus' : ''}">${vorzeichen(ev.delta)}<span class="delta-einheit"> Follower</span></span>
    </div>
    <p class="sprung-wahl">${esc(b.wahl)}</p>
    <p class="sprung-text">${esc(b.text)}</p>
    ${fakten.length ? `<dl class="sprung-fakten">${fakten.join('')}</dl>` : ''}
    <div class="sprung-nav">
      <button type="button" class="knopf klein" data-sprung="-1" ${i === 0 ? 'disabled' : ''} aria-label="Vorheriger Sprung">${icon('zurueck', 16)}</button>
      <span class="sprung-zaehler">Sprung ${i + 1} von ${gesamt}</span>
      <button type="button" class="knopf klein" data-sprung="1" ${i === gesamt - 1 ? 'disabled' : ''} aria-label="Nächster Sprung">${icon('weiter', 16)}</button>
    </div>`;
}

// ---------- Bilanz

let aktiv = null;

export function bilanzSeite(app, { banner }) {
  const st = Sp.get();
  const thema = st.account.thema;
  const b = bis(st);
  const r = simuliere(st.ent, { bis: b });
  const teilweise = !st.fertig;
  const ti = titel(r.follower, r.summe, teilweise ? punkteMoeglich(r) : 20);
  const evs = r.ereignisse;
  if (aktiv === null || aktiv >= evs.length) {
    // zu Beginn: der größte Sprung der Woche
    aktiv = evs.reduce((best, e, i) => (Math.abs(e.delta) > Math.abs(evs[best]?.delta ?? -1) ? i : best), 0);
  }
  const kurz = (ev) => beschreibung(ev, st.ent, thema).kurz;
  const gespielt = REIHENFOLGE.filter((id) => st.ent[id] !== undefined && ENTSCHEIDUNGEN[id].tag <= b);

  // Stärke
  const s = staerke(r);
  let staerkeHtml;
  if (s) {
    const d = beschreibung(s.ev, st.ent, thema);
    staerkeHtml = `<p class="kicker">${esc(BEREICHE[s.bereich].name)} · ${esc(d.titel)}</p><p class="karte-zitat">${esc(d.wahl)}</p><p>${esc(d.text)}</p>`;
  } else staerkeHtml = `<p>${esc(BILANZ.staerkeLeer)}</p>`;

  // Nächster Schritt oder, bei voller Punktzahl, die Frage nach der schwersten Entscheidung
  const sw = schwaeche(r);
  let schrittHtml;
  let schrittTitel = 'Dein nächster Schritt';
  if (sw) {
    schrittHtml = `<p class="kicker">${esc(BEREICHE[sw].name)}: ${esc(BEREICHE[sw].frage)}</p><p class="karte-zitat">${esc(BEREICHE[sw].tipp)}</p>`;
  } else if (gespielt.length) {
    schrittTitel = BILANZ.schwersteFrage;
    schrittHtml = `<p class="klein">${r.summe} von ${punkteMoeglich(r)} möglichen Punkten. ${esc(BILANZ.schwersteHinweis)}</p>
      <div class="auswahl-chips" role="group" aria-label="${esc(BILANZ.schwersteFrage)}">
        ${gespielt.map((id) => `<button type="button" class="chip" data-schwerste="${id}" aria-pressed="${st.schwerste === id}">${esc(ENTSCHEIDUNGEN[id].kurz)}</button>`).join('')}
      </div>`;
  } else schrittHtml = '';

  // Gründe
  const gewaehlt = Object.entries(st.gruende).filter(([id]) => st.ent[id] !== undefined && ENTSCHEIDUNGEN[id].tag <= b);
  let gruendeHtml;
  if (gewaehlt.length) {
    const zaehler = {};
    for (const [, g] of gewaehlt) zaehler[g] = (zaehler[g] || 0) + 1;
    const max = Math.max(...Object.values(zaehler));
    const oben = GRUENDE.filter((g) => zaehler[g.id] === max);
    gruendeHtml = `<p class="kicker">${oben.length > 1 ? 'Gleich oft gewählt' : 'Am häufigsten gewählt'} · ${max} von ${gewaehlt.length}</p>
      ${oben.map((g) => `<p class="karte-zitat">„${esc(g.text.replace(/\.$/, ''))}“</p>`).join('')}
      <ul class="kleine-liste">${gewaehlt.map(([id, g]) => `<li><span>${esc(ENTSCHEIDUNGEN[id].kurz)}</span><span>${esc(GRUENDE.find((x) => x.id === g)?.text || '')}</span></li>`).join('')}</ul>`;
  } else gruendeHtml = '<p class="klein">Noch keine Grund-Karte gewählt.</p>';

  // Ohne Strafe
  const os = ohneStrafe(r);
  const osHtml = os.length
    ? `<p>${esc(BILANZ.ohneStrafe)}</p><ul class="kleine-liste">${os.map((ev) => `<li><span>${esc(`Tag ${ev.tag} · ${ENTSCHEIDUNGEN[ev.id].kurz}`)}</span><span>${esc(t(option(ev.id, ev.wahl, st.ent).text, thema))}</span><span class="delta">${vorzeichen(ev.delta)}</span></li>`).join('')}</ul>`
    : `<p>${esc(BILANZ.ohneStrafeLeer)}</p>`;

  const post = Sp.postLaden();

  app.innerHTML = `
    ${banner()}
    <section class="bilanz-kopf">
      <div class="bilanz-titelblock">
        <p class="kicker">Bilanz · ${esc(accountName(st))} · ${teilweise ? `bis Tag ${b}, ${gespielt.length} von ${REIHENFOLGE.length} Entscheidungen` : 'nach sieben Tagen'}</p>
        <h1 class="bilanz-titel" tabindex="-1">${esc(ti.name)}</h1>
        <p class="bilanz-titeltext">${esc(ti.text)}</p>
        ${teilweise ? `<div class="hinweis-zeile">${icon('info', 16)}<p>${esc(BILANZ.teilweise)}</p><a class="knopf klein" href="#/tag">Weiterspielen</a></div>` : ''}
      </div>
      ${anzeigen(r)}
    </section>

    <section class="bilanz-raster">
      <div class="karte verlauf-karte">
        <h2 class="abschnitt-titel">Dein Verlauf</h2>
        <p class="klein">${esc(BILANZ.verlauf)}</p>
        <div id="verlauf">${verlaufHtml({ laeufe: [{ r, name: 'Deine Woche', art: 'haupt', interaktiv: true, kurz }], aktiv })}</div>
        <div class="sprung" id="sprung" aria-live="polite">${evs.length ? sprungKarte(evs[aktiv], st.ent, thema, aktiv, evs.length) : ''}</div>
        <details class="als-liste">
          <summary>${icon('liste', 16)} Alle Sprünge als Liste</summary>
          <ol class="kleine-liste">${evs.map((ev) => `<li><span>${esc(beschreibung(ev, st.ent, thema).titel)}</span><span>${esc(kurz(ev))}</span><span class="delta${ev.delta < 0 ? ' minus' : ''}">${vorzeichen(ev.delta)}</span></li>`).join('')}</ol>
        </details>
      </div>
      <div class="bilanz-seite">
        <div class="karte">
          <h2 class="abschnitt-titel">Dein Fairness-Profil</h2>
          <ul class="profil-balken">
            ${Object.entries(BEREICHE).map(([k, be]) => `<li><span class="balken-name">${be.name}</span><span class="balken" aria-hidden="true"><span style="width:${(r.fairness[k] / be.max) * 100}%"></span></span><span class="balken-zahl">${r.fairness[k]} von ${be.max}</span></li>`).join('')}
          </ul>
        </div>
        <div class="karte">
          <h2 class="abschnitt-titel">Deine Stärke</h2>
          ${staerkeHtml}
        </div>
        ${schrittHtml ? `<div class="karte"><h2 class="abschnitt-titel">${esc(schrittTitel)}</h2>${schrittHtml}</div>` : ''}
      </div>
    </section>

    <section class="bilanz-raster gleich">
      <div class="karte">
        <h2 class="abschnitt-titel">Deine Gründe</h2>
        ${gruendeHtml}
      </div>
      <div class="karte">
        <h2 class="abschnitt-titel">Ohne Strafe geblieben</h2>
        ${osHtml}
      </div>
    </section>

    ${post ? `<section class="karte letzter-post-karte"><p class="kicker">Dein letzter Post</p><p class="klein">${esc(LETZTER_POST.anfang)}</p><p class="letzter-post-text">${esc(post)}</p></section>` : ''}

    <section class="weiter-karten">
      <a class="weiter-karte" href="#/zeitreise${st.zeitreise ? '/vergleich' : ''}">
        <span class="weiter-symbol">${icon('zeitreise', 20)}</span>
        <span><span class="weiter-titel">Zeitreise</span><span class="weiter-text">Spring zu einem Tag zurück, entscheide dort anders und vergleiche beide Wochen.</span></span>
        ${icon('weiter')}
      </a>
      <a class="weiter-karte" href="#/labor">
        <span class="weiter-symbol algo-mini">${algo(0.5, '')}</span>
        <span><span class="weiter-titel">Algorithmus-Labor</span><span class="weiter-text">Für Schnellere: Du bist Zapplo und baust den Feed selbst.</span></span>
        ${icon('weiter')}
      </a>
    </section>

    <section class="gespraech">
      <h2 class="abschnitt-titel">Für das Gespräch in der Klasse</h2>
      <ol>${GESPRAECH.fragen.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
      <p class="gespraech-satz">${esc(GESPRAECH.satz)}</p>
    </section>

    <div class="knopfreihe"><a class="knopf" href="#/">${icon('zurueck')} Zur Woche</a></div>`;

  zaehlerStarten(app);

  const zeigen = (i, fokus) => {
    aktiv = i;
    app.querySelectorAll('#verlauf .punkt').forEach((p, j) => p.setAttribute('aria-pressed', String(j === i)));
    app.querySelector('#sprung').innerHTML = sprungKarte(evs[i], st.ent, thema, i, evs.length);
    sprungNav();
    if (fokus) app.querySelectorAll('#verlauf .punkt')[i]?.focus();
  };
  const sprungNav = () => app.querySelectorAll('[data-sprung]').forEach((k) => k.addEventListener('click', () => {
    const j = aktiv + Number(k.dataset.sprung);
    if (j >= 0 && j < evs.length) zeigen(j, false);
  }));
  verlaufBedienen(app.querySelector('#verlauf'), zeigen);
  sprungNav();

  app.querySelectorAll('[data-schwerste]').forEach((k) => k.addEventListener('click', () => {
    st.schwerste = k.dataset.schwerste;
    Sp.speichern();
    app.querySelectorAll('[data-schwerste]').forEach((x) => x.setAttribute('aria-pressed', String(x === k)));
  }));
}

// ---------- Zeitreise

function betroffene(r, ent, thema) {
  const namen = [];
  for (const ev of r.ereignisse) {
    if (ev.art !== 'entscheidung' || ev.f !== 0) continue;
    const b = beschreibung(ev, ent, thema).betrifft;
    if (b && !namen.includes(b)) namen.push(b);
  }
  return namen;
}

function spalte(r, ent, thema, name, art, moeglich) {
  const ti = titel(r.follower, r.summe, moeglich);
  const wer = betroffene(r, ent, thema);
  return `<div class="vergleich-spalte ${art}">
    <p class="vergleich-name"><span class="linien-muster ${art}" aria-hidden="true"></span>${esc(name)}</p>
    <div class="vergleich-zahlen">
      <div><span class="klein">Follower</span><b>${zahl(r.follower)}</b></div>
      <div><span class="klein">Fairness</span><b>${r.summe}<span class="anzeige-max"> von ${FAIRNESS_MAX}</span></b></div>
    </div>
    <p class="vergleich-titel">${esc(ti.name)}</p>
    <p class="klein">Wen deine Entscheidungen mit 0 Punkten getroffen haben</p>
    ${wer.length ? `<ul class="wer-liste">${wer.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="niemand">Niemand</p>'}
  </div>`;
}

export function zeitreiseSeite(app, { banner, schritt }) {
  const st = Sp.get();
  const thema = st.account.thema;
  const b = bis(st);
  const gespielt = REIHENFOLGE.filter((id) => st.ent[id] !== undefined && ENTSCHEIDUNGEN[id].tag <= b);

  // Schritt 1: Entscheidung auswählen
  const r0 = simuliere(st.ent, { bis: b });
  if (!schritt || (!ENTSCHEIDUNGEN[schritt] && schritt !== 'vergleich') || (schritt === 'vergleich' && !st.zeitreise) || (ENTSCHEIDUNGEN[schritt] && !gespielt.includes(schritt))) {
    app.innerHTML = `
      ${banner()}
      <div class="seiten-kopf"><div><p class="kicker">${icon('zeitreise', 16)} Zeitreise</p><h1 class="titel" tabindex="-1">Welche Entscheidung änderst du?</h1><p class="unter">${esc(ZEITREISE.intro)}</p></div></div>
      <ol class="reise-liste">
        ${gespielt.map((id) => {
          const e = ENTSCHEIDUNGEN[id];
          const ev = r0.ereignisse.find((x) => x.id === id && x.art === 'entscheidung');
          return `<li><a class="reise-zeile" href="#/zeitreise/${id}">
            <span class="tag-zeile-nr">${e.tag}</span>
            <span class="tag-zeile-text"><span class="tag-zeile-titel">${esc(e.kurz)}</span><span class="tag-zeile-bereich">Deine Wahl: ${esc(wahlText(id, st.ent[id], st.ent, thema))}</span></span>
            <span class="reise-punkte">${ev ? `${ev.f} ${icon('kompass', 14)}` : ''}</span>
            ${icon('weiter', 16)}
          </a></li>`;
        }).join('')}
      </ol>
      <div class="knopfreihe abstand"><a class="knopf" href="#/bilanz">${icon('zurueck')} Zur Bilanz</a></div>`;
    return;
  }

  // Schritt 2: andere Möglichkeit wählen
  if (schritt !== 'vergleich') {
    const id = schritt;
    const e = ENTSCHEIDUNGEN[id];
    let opts;
    if (e.suchbild) {
      const jetzt = suchbildStufe(st.ent[id]);
      opts = ZEITREISE.suchbild.map((s) => ({ id: String(s.wert), text: s.text, deine: s.wert === jetzt }));
    } else {
      opts = optionen(id, st.ent).map((o) => ({ id: o.id, text: t(o.text, thema), deine: o.id === st.ent[id] }));
    }
    const frage = e.varianten ? e.varianten[Object.keys(e.varianten).find((v) => e.varianten[v].optionen.some((o) => o.id === st.ent[id]))].frage : e.frage;
    app.innerHTML = `
      ${banner()}
      <div class="seiten-kopf"><div><p class="kicker">${icon('zeitreise', 16)} Zeitreise · Tag ${e.tag}</p><h1 class="titel" tabindex="-1">${esc(e.kurz)}: ${esc(frage)}</h1><p class="unter">Wähle, was du diesmal machst. Alle anderen Entscheidungen bleiben gleich.</p></div></div>
      <div class="reise-optionen">
        ${opts.map((o) => `<button type="button" class="option" data-reise="${esc(o.id)}" ${o.deine ? 'disabled aria-describedby="deine-hinweis"' : ''}>
          <span class="option-text">${esc(o.text)}</span>${o.deine ? '<span class="option-marke" id="deine-hinweis">Deine Wahl</span>' : icon('weiter', 16)}
        </button>`).join('')}
      </div>
      <div class="knopfreihe abstand"><a class="knopf" href="#/zeitreise">${icon('zurueck')} Andere Entscheidung</a></div>`;
    app.querySelectorAll('[data-reise]').forEach((k) => k.addEventListener('click', () => {
      const wahl = e.suchbild ? Number(k.dataset.reise) : k.dataset.reise;
      st.zeitreise = { id, wahl };
      Sp.speichern();
      location.hash = '#/zeitreise/vergleich';
    }));
    return;
  }

  // Schritt 3: beide Wochen nebeneinander
  const { id, wahl } = st.zeitreise;
  const e = ENTSCHEIDUNGEN[id];
  const r1 = simuliere(st.ent, { bis: b });
  const z = zeitreise(st.ent, id, wahl);
  const r2 = simuliere(z.ent, { bis: b });
  const dF = r2.follower - r1.follower;
  const dS = r2.summe - r1.summe;
  const kurz2 = (ev) => beschreibung(ev, z.ent, thema).kurz;

  const zeilen = gespielt.map((x) => {
    const anders = z.ent[x] !== st.ent[x] && !(ENTSCHEIDUNGEN[x].suchbild && suchbildStufe(z.ent[x]) === suchbildStufe(st.ent[x]));
    const f1 = r1.ereignisse.find((ev) => ev.id === x && ev.art === 'entscheidung')?.f ?? '';
    const f2 = r2.ereignisse.find((ev) => ev.id === x && ev.art === 'entscheidung')?.f ?? '';
    return `<tr class="${anders ? 'anders' : ''}">
      <th scope="row"><span class="klein">Tag ${ENTSCHEIDUNGEN[x].tag}</span> ${esc(ENTSCHEIDUNGEN[x].kurz)}</th>
      <td>${esc(wahlText(x, st.ent[x], st.ent, thema))}<span class="tabelle-f">${f1} ${icon('kompass', 14)}</span></td>
      <td>${esc(wahlText(x, z.ent[x], z.ent, thema))}<span class="tabelle-f">${f2} ${icon('kompass', 14)}</span></td>
    </tr>`;
  }).join('');

  const vorher = wahlText(id, st.ent[id], st.ent, thema);
  const nachher = wahlText(id, wahl, z.ent, thema);

  app.innerHTML = `
    ${banner()}
    <div class="seiten-kopf"><div>
      <p class="kicker">${icon('zeitreise', 16)} Zeitreise · Tag ${e.tag}, ${esc(e.kurz)}</p>
      <h1 class="titel" tabindex="-1">Was wäre, wenn …</h1>
      <p class="unter">Statt <q>${esc(ohneAnfuehrung(vorher))}</q> diesmal <q>${esc(ohneAnfuehrung(nachher))}</q></p>
    </div></div>

    <section class="vergleich">
      ${spalte(r1, st.ent, thema, 'Deine Woche', 'haupt', st.fertig ? 20 : punkteMoeglich(r1))}
      <div class="vergleich-mitte" aria-label="Unterschied">
        <span class="${dF < 0 ? 'minus' : ''}">${vorzeichen(dF)} ${icon('follower', 16)}</span>
        <span>${vorzeichen(dS)} ${icon('kompass', 16)}</span>
      </div>
      ${spalte(r2, z.ent, thema, 'Mit Zeitreise', 'reise', st.fertig ? 20 : punkteMoeglich(r2))}
    </section>

    ${z.angepasst ? `<div class="merke reise-merke"><p>${esc(ZEITREISE.tag5)}</p><p><b>${esc(t(z.angepasst.von.text, thema))}</b> wird zu <b>${esc(t(z.angepasst.zu.text, thema))}</b></p></div>` : ''}

    <section class="karte verlauf-karte">
      <div class="verlauf-kopf">
        <h2 class="abschnitt-titel">Beide Verläufe</h2>
        <ul class="legende">
          <li><span class="linien-muster haupt" aria-hidden="true"></span>Deine Woche</li>
          <li><span class="linien-muster reise" aria-hidden="true"></span>Mit Zeitreise</li>
        </ul>
      </div>
      <div id="verlauf">${verlaufHtml({ laeufe: [
        { r: r1, name: 'Deine Woche', art: 'haupt', interaktiv: false },
        { r: r2, name: 'Mit Zeitreise', art: 'reise', interaktiv: true, kurz: kurz2 },
      ], endLabels: true, titel: 'Beide Verläufe im Vergleich' })}</div>
      <p class="klein">Die Punkte gehören zur Woche mit Zeitreise. Tippe einen an, um den Sprung zu sehen.</p>
      <div class="sprung" id="sprung" aria-live="polite"></div>
    </section>

    <section class="karte">
      <h2 class="abschnitt-titel">Alle Entscheidungen</h2>
      <div class="tabelle-rahmen">
        <table class="vergleich-tabelle">
          <thead><tr><th scope="col">Entscheidung</th><th scope="col">Deine Woche</th><th scope="col">Mit Zeitreise</th></tr></thead>
          <tbody>${zeilen}</tbody>
        </table>
      </div>
    </section>

    <div class="knopfreihe abstand">
      <a class="knopf primaer" href="#/zeitreise">${icon('zeitreise', 16)} Andere Entscheidung ändern</a>
      <a class="knopf" href="#/bilanz">${icon('zurueck')} Zur Bilanz</a>
    </div>`;

  let gewaehlt = null;
  const evs2 = r2.ereignisse;
  const zeigen = (i, fokus) => {
    gewaehlt = i;
    app.querySelectorAll('#verlauf .punkt').forEach((p, j) => p.setAttribute('aria-pressed', String(j === i)));
    app.querySelector('#sprung').innerHTML = sprungKarte(evs2[i], z.ent, thema, i, evs2.length);
    app.querySelectorAll('[data-sprung]').forEach((k) => k.addEventListener('click', () => {
      const j = gewaehlt + Number(k.dataset.sprung);
      if (j >= 0 && j < evs2.length) zeigen(j, false);
    }));
    if (fokus) app.querySelectorAll('#verlauf .punkt')[i]?.focus();
  };
  verlaufBedienen(app.querySelector('#verlauf'), zeigen);
  // zu Beginn den Sprung der geänderten Entscheidung zeigen
  const start = evs2.findIndex((ev) => ev.id === id && ev.art === 'entscheidung');
  if (start >= 0) zeigen(start, false);
  ansage(`Mit Zeitreise: ${zahl(r2.follower)} Follower und ${r2.summe} Fairness-Punkte. Vorher ${zahl(r1.follower)} und ${r1.summe}.`);
}
