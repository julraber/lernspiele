// Eine Schicht am Sortierband: Päckchen, Fächer, Frage-Lupe, Tempo, Rückmeldung, Schichtbericht.
import { TYPEN, REIHENFOLGE, ADVERBIAL, PROBE, ALLGEMEIN, VERWECHSLUNG, TIPP, SCHICHTEN, AUSBAU_TEXT } from './daten.js';
import { ALLE, KNIFFLIGE, GRUPPEN_PAKETE, satzHtml, klartext, frage, ziel, praedikat, esc } from './satz.js';
import * as Sp from './speicher.js';
import { icon, szenenBild, ansagen, ton, mischen, zahlwort, postamtSvg } from './ui.js';

const L = () => window.Lernspiele;

const ZEIT_MAX = 20;
// Päckchen aus Packpapier mit roter Schnur und Schleife, schräg von oben gesehen
const PAKET_SVG = `<svg class="band-paket-bild" viewBox="0 0 56 50" aria-hidden="true">
  <ellipse cx="28" cy="47" rx="25" ry="3" fill="#000000" opacity="0.28"/>
  <path d="M4 18 L30 22 L30 47 L4 42Z" fill="#c99a5e"/>
  <path d="M30 22 L52 16 L52 41 L30 47Z" fill="#a97a43"/>
  <path d="M4 18 L26 12 L52 16 L30 22Z" fill="#ddb57c"/>
  <path d="M15 15.1 L41 19 M41 19 L41 44 M15 15.1 L15 20 M17 20 L17 44.4" stroke="#b5291f" stroke-width="3.4" fill="none"/>
  <path d="M39 13.6 L17 20" stroke="#b5291f" stroke-width="3.4"/>
  <path d="M28 17 c-8 -9 -14 -4 -9 0 c3 2 6 1 9 0Z M28 17 c6 -10 14 -6 9 -1 c-3 2 -6 1.5 -9 1Z" fill="#c8372d" stroke="#8e1f17" stroke-width="0.8"/>
  <path d="M27 17.5 l-4 7 M29 17.5 l5 6" stroke="#b5291f" stroke-width="2" stroke-linecap="round"/>
  <circle cx="28" cy="17" r="2.2" fill="#a3221a"/>
  <path d="M4 18 L30 22 L52 16" stroke="#f0d3a3" stroke-width="0.8" fill="none" opacity="0.8"/>
</svg>`;
// Tempo: Wer sicher und zügig sortiert, bekommt spürbar weniger Zeit pro Päckchen.
// Drei richtige in Folge machen das Band schneller; eine Antwort im ersten Drittel der Zeit zählt doppelt.
// Im Hochbetrieb (steigend) sind die Schritte größer und das Band wird noch schneller.
const ZEIT_MIN = 8;
const ZEIT_MIN_STEIGEND = 6;
const ZEIT_SCHRITT = 2.5;
const ZEIT_SCHRITT_STEIGEND = 3;
const FOLGE_FUER_TEMPO = 3;

const EINLEITUNG = {
  0: 'Willkommen in der Aushilfe. Das unterstrichene Satzglied kommt in ein Fach. Der rote Stempel zeigt das Prädikat: Es ist kein Satzglied, sondern der Kern des Satzes.',
  1: 'Frühpost: Subjekte, Akkusativ- und Dativobjekte warten auf dich.',
  2: 'Expresspost: Heute geht es um Ort, Zeit, Art und Weise und Grund. Alle vier teilen sich ein Fach mit vier Klappen.',
  3: 'Sonderpost: Neu sind das Genitivobjekt (Wessen?) und das Prädikativ nach „ist“, „wird“ oder „bleibt“.',
  4: 'Hier kommen ähnliche Päckchen zusammen an. Das Band steht still. Sortiere sie und wähle dann die Probe, die den Unterschied beweist.',
  5: 'Hochbetrieb: Mit dem neuen Schneemobil bringt Pit jetzt doppelt so viele Päckchen. Alle Fächer sind offen, und wenn du sicher sortierst, läuft das Band schneller.',
  6: 'Nachschicht: Diese Päckchen passen zu deinen Fehlerschwerpunkten.',
};

const EINARBEITUNG_HILFE = [
  EINLEITUNG[0],
  'Ziehe das Päckchen in ein Fach, tippe ein Fach an oder drücke die Ziffer auf der Tastatur.',
  'Unsicher? Die Frage-Lupe zeigt die passende Frage. In jeder Schicht hast du sie dreimal, hier so oft du willst.',
  'Frage immer vom Prädikat mit dem roten Stempel aus, zum Beispiel: „Wen oder was bringt Pit?“',
  'In den Schichten läuft das Band. Verpasste Päckchen fallen in den Schneehaufen und kommen wieder. Das zählt nicht als Fehler.',
  'Letztes Übungspäckchen. Danach beginnt die Frühpost.',
];

const LOB = ['Gut sortiert.', 'Richtig, ab ins Fach.', 'Genau so.', 'Sauber gestempelt.', 'Das passt.'];

// ---------- Päckchen auswählen ----------

function waehle(typ, anzahl, schonDrin) {
  const st = Sp.get();
  const kandidaten = ALLE.filter((p) => p.typ === typ && !schonDrin.has(p.id));
  const neu = mischen(kandidaten.filter((p) => !st.gesehen[p.id]));
  const alt = mischen(kandidaten.filter((p) => st.gesehen[p.id]));
  const auswahl = [...neu, ...alt].slice(0, anzahl);
  auswahl.forEach((p) => schonDrin.add(p.id));
  return auswahl;
}

function verteile(typen, anzahl) {
  const je = {};
  typen.forEach((t) => { je[t] = Math.floor(anzahl / typen.length); });
  mischen(typen).slice(0, anzahl % typen.length).forEach((t) => { je[t]++; });
  return je;
}

function baueWarteschlange(cfg) {
  const drin = new Set();
  let liste = [];
  if (cfg.problem) {
    const kern = GRUPPEN_PAKETE.slice(0, 6);
    const extra = mischen(GRUPPEN_PAKETE.slice(6)).slice(0, cfg.gruppen - 6);
    return mischen([...kern, ...extra]).map((g) => ({ art: 'gruppe', gruppe: { ...g, ergebnisse: [] } }));
  }
  if (cfg.einarbeitung) {
    ['s', 'akk', 'dat', 's', 'akk', 'dat'].forEach((t) => liste.push(...waehle(t, 1, drin)));
    return liste.map((p) => ({ art: 'paket', ...p }));
  }
  if (cfg.nachschicht) {
    return nachschichtListe(cfg, drin).map((p) => ({ art: 'paket', ...p }));
  }
  if (cfg.mischung) {
    let rest = cfg.anzahl;
    for (const [t, n] of Object.entries(cfg.mischung)) { liste.push(...waehle(t, n, drin)); rest -= n; }
    const andere = REIHENFOLGE.filter((t) => !cfg.mischung[t]);
    const je = verteile(andere, rest);
    for (const t of andere) liste.push(...waehle(t, je[t], drin));
  } else {
    const je = verteile(cfg.typen, cfg.anzahl);
    for (const t of cfg.typen) liste.push(...waehle(t, je[t], drin));
  }
  return mischen(liste).map((p) => ({ art: 'paket', ...p }));
}

function gesamtQuote() {
  const st = Sp.get();
  let r = 0, n = 0;
  Object.values(st.typ).forEach((v) => { r += v.r; n += v.n; });
  return n ? r / n : 1;
}

let nachschichtKnifflig = false;

function nachschichtListe(cfg, drin) {
  const st = Sp.get();
  const verw = Object.entries(st.verw).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const liste = [];
  const knifflig = gesamtQuote() >= 0.9 || verw.length === 0;
  if (knifflig) {
    liste.push(...mischen(KNIFFLIGE).slice(0, verw.length ? 8 : cfg.anzahl));
  }
  for (const [schluessel] of verw) {
    const [richtig, gewaehlt] = schluessel.split('>');
    liste.push(...waehle(richtig, knifflig ? 1 : 3, drin), ...waehle(gewaehlt, 1, drin));
  }
  if (liste.length < cfg.anzahl) {
    const je = verteile(REIHENFOLGE, cfg.anzahl - liste.length);
    for (const t of REIHENFOLGE) liste.push(...waehle(t, je[t], drin));
  }
  nachschichtKnifflig = knifflig;
  return mischen(liste.slice(0, cfg.anzahl));
}

// ---------- Rückmeldungstexte ----------

function rueckmeldungText(paket, gewaehlt) {
  const richtig = paket.typ;
  const x = ziel(paket.roh);
  const v = praedikat(paket.roh);
  const ersetzen = (s) => s.replaceAll('{x}', x).replaceAll('{v}', v);
  const passend = VERWECHSLUNG[`${richtig}>${gewaehlt}`];
  return {
    text: ersetzen(passend ? passend.text : ALLGEMEIN[richtig]),
    probe: passend ? ersetzen(passend.probe) : PROBE[richtig],
  };
}

function tippText(verw) {
  const paare = {};
  for (const [k, n] of Object.entries(verw)) {
    const [a, b] = k.split('>');
    const schluessel = [a, b].sort().join('|');
    paare[schluessel] = (paare[schluessel] || 0) + n;
  }
  const top = Object.entries(paare).sort((a, b) => b[1] - a[1])[0];
  if (!top) return null;
  const [schluessel, n] = top;
  const [a, b] = schluessel.split('|');
  // Die Richtung, die häufiger vorkam, bestimmt den Text
  const richtig = (verw[`${a}>${b}`] || 0) >= (verw[`${b}>${a}`] || 0) ? a : b;
  const anderes = richtig === a ? b : a;
  return {
    titel: `${zahlwort(n)} hast du ${TYPEN[richtig].kurz} und ${TYPEN[anderes].kurz} vertauscht.`,
    tipp: TIPP[schluessel] || PROBE[richtig],
  };
}

// ---------- Schicht ----------

export function schicht(app, nr) {
  const cfg = SCHICHTEN[nr];
  const st = Sp.get();
  const aktiveTypen = new Set(cfg.typen);
  const warteschlange = baueWarteschlange(cfg);
  const startStufe = Sp.ausbaustufe();

  const s = {
    pos: 0,
    zeit: cfg.zeit || ZEIT_MAX,
    inFolge: 0,
    fehlerSeitWechsel: 0,
    lupen: cfg.einarbeitung ? Infinity : 3,
    schnee: 0,
    nachgelegt: 0,
    eis: 0,
    statistik: {},
    verw: {},
    zustand: 'laeuft',
    gruppeIndex: 0,
    timerStart: 0,
    timerRest: 0,
    raf: 0,
    pausiert: false,
    lupeOffen: false,
    sortiert: 0,
  };
  const ruhig = () => Sp.get().ruhig || !cfg.zeit;

  app.innerHTML = `
    <div class="schicht-kopf">
      <a class="knopf leise" href="#/" aria-label="Schicht verlassen, zurück zum Postamt">${icon('zurueck')}<span class="knopf-text">Postamt</span></a>
      <h1 class="titel">${esc(cfg.name)}</h1>
      <div class="rechts">
        <span class="zaehler" id="zaehler"></span>
        <span class="zaehler" id="schnee" title="Päckchen im Schneehaufen">${icon('schnee')}<span>0</span></span>
        <button class="knopf" id="lupe" type="button">${icon('lupe')}<span>Lupe</span><span class="taste" id="lupen-zahl"></span></button>
        <button class="knopf leise" id="pause" type="button" aria-pressed="false" aria-label="Pause">${icon('pause')}<span class="knopf-text">Pause</span></button>
      </div>
    </div>
    <div class="fortschritt" aria-hidden="true"><span id="balken" style="transform: scaleX(0)"></span></div>
    <section class="halle" aria-label="Sortierband">
      <div class="halle-bild"><img src="bilder/postamt-innen.webp" alt="" onerror="this.parentNode.classList.add('fehlt')"></div>
      <div class="halle-innen">
        <p class="halle-notiz" id="frieda" aria-live="polite"></p>
        <div class="buehne" id="buehne"></div>
        <div id="lupe-platz"></div>
        <div class="band" id="band">
          <div class="band-gurt"><div class="band-rippen"></div></div>
          <div class="band-rahmen" id="band-rahmen">${'<span class="rolle"></span>'.repeat(32)}</div>
          <div class="band-paket" id="band-paket"><span class="band-sek" id="band-sek"></span>${PAKET_SVG}</div>
        </div>
      </div>
    </section>
    <div class="faecher" id="faecher">${faecherHtml(aktiveTypen)}</div>
    <p class="tastatur-hinweis">Tastatur: Ziffern <span class="taste">1</span> bis <span class="taste">9</span> sortieren, <span class="taste">L</span> öffnet die Lupe, <span class="taste">Enter</span> geht weiter.</p>
  `;

  const $ = (sel) => app.querySelector(sel);
  const buehne = $('#buehne');
  // Friedas Hinweise stehen als kurze Notiz oben im Bild, ohne Figur
  function frieda(text) {
    $('#frieda').textContent = text;
  }

  function aktuelles() {
    const item = warteschlange[s.pos];
    if (!item) return null;
    return item.art === 'gruppe' ? item.gruppe.pakete[s.gruppeIndex] : item;
  }

  function gesamtPakete() {
    const offen = warteschlange.slice(s.pos).reduce((n, it) => n + (it.art === 'gruppe' ? it.gruppe.pakete.length : 1), 0)
      - (warteschlange[s.pos]?.art === 'gruppe' ? Math.min(s.gruppeIndex, warteschlange[s.pos].gruppe.pakete.length) : 0)
      - (s.aktuellSortiert ? 1 : 0);
    return s.sortiert + Math.max(0, offen);
  }

  function kopfAktualisieren() {
    const gesamt = gesamtPakete();
    $('#zaehler').textContent = `${s.sortiert} von ${gesamt}`;
    $('#balken').style.transform = `scaleX(${gesamt ? s.sortiert / gesamt : 0})`;
    $('#schnee span').textContent = s.schnee;
    $('#schnee').style.display = ruhig() ? 'none' : '';
    $('#lupen-zahl').textContent = s.lupen === Infinity ? '∞' : s.lupen;
    $('#lupe').disabled = s.lupen <= 0 || s.zustand !== 'laeuft';
    $('#pause').style.display = ruhig() ? 'none' : '';
    $('#band').classList.toggle('still', ruhig());
  }

  // ----- Anzeige eines Päckchens oder einer Gruppe -----

  function zeigen() {
    const item = warteschlange[s.pos];
    if (!item) return beenden();
    s.zustand = 'laeuft';
    s.lupeOffen = false;
    s.aktuellSortiert = false;
    $('#lupe-platz').innerHTML = '';
    faecherZuruecksetzen();
    if (item.art === 'gruppe') zeigeGruppe(item.gruppe);
    else zeigePaket(item);
    const p = aktuelles();
    Sp.get().gesehen[p.id] = 1;
    if (cfg.einarbeitung) frieda(EINARBEITUNG_HILFE[Math.min(s.pos, EINARBEITUNG_HILFE.length - 1)]);
    kopfAktualisieren();
    timerStarten();
  }

  function paketHtml(p, zusatz = '') {
    return `<div class="paket ${zusatz}" data-id="${p.id}" role="group" aria-label="Päckchen: ${esc(klartext(p.roh))}. Unterstrichen: ${esc(ziel(p.roh))}. Prädikat: ${esc(praedikat(p.roh))}">
      <p class="paket-satz">${satzHtml(p.roh)}</p>
    </div>`;
  }

  function zeigePaket(p) {
    buehne.innerHTML = paketHtml(p, 'neu');
    const el = buehne.querySelector('.paket');
    requestAnimationFrame(() => el.classList.remove('neu'));
    ziehenErmoeglichen(el);
    ansagen(`Neues Päckchen: ${klartext(p.roh)} Bestimme: ${ziel(p.roh)}`);
  }

  function zeigeGruppe(g) {
    buehne.innerHTML = `<div class="gruppe">${g.pakete.map((p, i) => {
      const status = i < s.gruppeIndex ? 'erledigt' : i === s.gruppeIndex ? 'aktiv' : 'wartet';
      const ergebnis = g.ergebnisse?.[i];
      const zeile = ergebnis ? `<p class="paket-ergebnis ${ergebnis.ok ? 'ok' : 'nein'}">${esc(TYPEN[p.typ].name)}</p>` : '';
      return paketHtml(p, status).replace('</div>', `${zeile}</div>`);
    }).join('')}</div>`;
    const aktiv = buehne.querySelector('.paket.aktiv');
    if (aktiv) {
      ziehenErmoeglichen(aktiv);
      ansagen(`Problempäckchen ${s.gruppeIndex + 1} von ${g.pakete.length}: ${klartext(g.pakete[s.gruppeIndex].roh)}`);
    }
    if (s.gruppeIndex === 0 && !g.ergebnisse.length) frieda(EINLEITUNG[4]);
  }

  // ----- Restzeit auf dem Band -----

  // Das kleine Päckchen fährt auf dem Band von links nach rechts; kommt es rechts an, ist die Zeit um.
  // Gurt und Rollen bewegen sich um genau dieselbe Strecke wie das Päckchen, also gleich schnell.
  const bewegungAus = matchMedia('(prefers-reduced-motion: reduce)');
  let lauf = 0, letzteX = null;
  function paketStellen(anteil, rest) {
    const band = $('#band'), paket = $('#band-paket');
    const weg = Math.max(0, band.clientWidth - paket.offsetWidth - 32);
    const px = 16 + weg * anteil;
    paket.style.transform = `translateX(${px.toFixed(1)}px)`;
    if (letzteX !== null && px > letzteX) lauf += px - letzteX;
    letzteX = px;
    if (!bewegungAus.matches) {
      $('.band-rippen').style.transform = `translateX(${(lauf % 24).toFixed(1)}px)`;
      // Rollen mit 10 px Radius: Drehwinkel = Weg / Radius
      $('#band-rahmen').style.setProperty('--dreh', `${((lauf / 10) * 180 / Math.PI % 360).toFixed(1)}deg`);
    }
    const sek = Math.max(0, Math.ceil(rest / 1000));
    const anzeige = $('#band-sek');
    if (anzeige.dataset.sek !== String(sek)) { anzeige.dataset.sek = sek; anzeige.textContent = `${sek}\u202Fs`; }
    anzeige.classList.toggle('knapp', sek <= 3);
  }

  function timerStarten() {
    cancelAnimationFrame(s.raf);
    const still = ruhig() || warteschlange[s.pos]?.art === 'gruppe';
    $('#band').classList.toggle('still', still);
    if (still) return;
    s.timerRest = s.zeit * 1000;
    s.timerStart = performance.now();
    letzteX = null;
    s.pausiert = false;
    $('#band').classList.remove('steht');
    tick();
  }

  function tick() {
    const rest = s.timerRest - (performance.now() - s.timerStart);
    paketStellen(Math.min(1, 1 - rest / (s.zeit * 1000)), rest);
    if (rest <= 0) return verpasst();
    s.raf = requestAnimationFrame(tick);
  }

  function timerAnhalten() {
    $('#band').classList.add('steht');
    if (ruhig() || s.pausiert) return;
    cancelAnimationFrame(s.raf);
    s.timerRest -= performance.now() - s.timerStart;
    s.pausiert = true;
  }

  function timerWeiter() {
    if (ruhig() || !s.pausiert || s.zustand !== 'laeuft') return;
    s.timerStart = performance.now();
    s.pausiert = false;
    $('#band').classList.remove('steht');
    tick();
  }

  function verpasst() {
    const item = warteschlange[s.pos];
    warteschlange.splice(s.pos, 1);
    warteschlange.splice(Math.min(s.pos + 3, warteschlange.length), 0, item);
    s.schnee++;
    const el = buehne.querySelector('.paket');
    if (el) el.classList.add('weg');
    frieda('Das Päckchen ist in den Schneehaufen gefallen. Es kommt gleich noch einmal. Das zählt nicht als Fehler.');
    ansagen('Zeit abgelaufen. Das Päckchen kommt später noch einmal.');
    setTimeout(zeigen, 450);
  }

  // ----- Sortieren -----

  function sortieren(gewaehlt) {
    if (s.zustand !== 'laeuft' || !aktiveTypen.has(gewaehlt)) return;
    const p = aktuelles();
    if (!p) return;
    timerAnhalten();
    const richtig = p.typ;
    const ok = gewaehlt === richtig;
    const name = `${cfg.name}: ${klartext(p.roh)}`;
    const statT = (s.statistik[richtig] ||= { r: 0, n: 0 });
    const gesamtT = (Sp.get().typ[richtig] ||= { r: 0, n: 0 });
    statT.n++; gesamtT.n++;
    s.sortiert++;
    s.aktuellSortiert = true;

    const item = warteschlange[s.pos];
    if (item.art === 'gruppe') item.gruppe.ergebnisse[s.gruppeIndex] = { ok, gewaehlt };

    if (ok) {
      statT.r++; gesamtT.r++;
      s.eis++;
      const stand = Sp.get();
      stand.eis++; stand.eisVerdient++; stand.sortiert++;
      L()?.geloest?.(p.id, name);
      ton('richtig');
      fachMarkieren(gewaehlt, 'richtig');
      tempoNachRichtig();
      Sp.speichern();
      app.dispatchEvent(new CustomEvent('eis'));
      s.zustand = 'wartet';
      const el = item.art === 'gruppe' ? null : buehne.querySelector('.paket');
      if (el) el.classList.add('weg');
      ansagen(`Richtig: ${TYPEN[richtig].name}.`);
      if (!cfg.einarbeitung && s.zustand !== 'feedback') frieda(LOB[s.sortiert % LOB.length]);
      setTimeout(weiterNachSortieren, 420);
    } else {
      const k = `${richtig}>${gewaehlt}`;
      s.verw[k] = (s.verw[k] || 0) + 1;
      Sp.get().verw[k] = (Sp.get().verw[k] || 0) + 1;
      L()?.falsch?.(p.id, name, TYPEN[gewaehlt].name);
      ton('falsch');
      tempoNachFehler();
      nachlegen(richtig);
      Sp.speichern();
      fachMarkieren(gewaehlt, 'falsch');
      fachMarkieren(richtig, 'richtig');
      zeigeRueckmeldung(p, gewaehlt);
    }
  }

  function weiterNachSortieren() {
    const item = warteschlange[s.pos];
    if (item?.art === 'gruppe') {
      s.gruppeIndex++;
      s.aktuellSortiert = false;
      if (s.gruppeIndex < item.gruppe.pakete.length) {
        s.zustand = 'laeuft';
        s.lupeOffen = false;
        faecherZuruecksetzen();
        $('#lupe-platz').innerHTML = '';
        zeigeGruppe(item.gruppe);
        kopfAktualisieren();
        return;
      }
      return zeigeProben(item.gruppe);
    }
    s.pos++;
    zeigen();
  }

  // Einige Päckchen später kommt ein neuer Satz mit derselben Schwierigkeit
  function nachlegen(typ) {
    if (cfg.problem || s.nachgelegt >= 4) return;
    const drin = new Set(warteschlange.filter((it) => it.art === 'paket').map((it) => it.id));
    const [neu] = waehle(typ, 1, drin);
    if (!neu) return;
    warteschlange.splice(Math.min(s.pos + 4, warteschlange.length), 0, { art: 'paket', ...neu });
    s.nachgelegt++;
  }

  function tempoNachRichtig() {
    if (ruhig() || cfg.einarbeitung || !cfg.zeit) { s.inFolge++; return; }
    // Wie viel der Zeit wurde gebraucht? Eine schnelle Antwort zählt doppelt.
    const rest = s.pausiert ? s.timerRest : s.timerRest - (performance.now() - s.timerStart);
    const gebraucht = 1 - rest / (s.zeit * 1000);
    s.inFolge += gebraucht < 1 / 3 ? 2 : 1;
    const min = cfg.steigend ? ZEIT_MIN_STEIGEND : ZEIT_MIN;
    if (s.inFolge >= FOLGE_FUER_TEMPO && s.zeit > min) {
      s.zeit = Math.max(min, s.zeit - (cfg.steigend ? ZEIT_SCHRITT_STEIGEND : ZEIT_SCHRITT));
      s.inFolge = 0;
      s.fehlerSeitWechsel = 0;
      const sek = String(s.zeit).replace('.', ',');
      setTimeout(() => frieda(`Gut sortiert. Das Band läuft schneller: jetzt ${sek} Sekunden pro Päckchen.`), 450);
    }
  }

  function tempoNachFehler() {
    s.inFolge = 0;
    s.fehlerSeitWechsel++;
    if (ruhig()) return;
    if (s.fehlerSeitWechsel >= 2 && s.zeit < ZEIT_MAX) {
      s.zeit = Math.min(ZEIT_MAX, s.zeit + ZEIT_SCHRITT);
      s.fehlerSeitWechsel = 0;
      s.tempoHinweis = `Ich stelle das Band wieder etwas langsamer: ${String(s.zeit).replace('.', ',')} Sekunden pro Päckchen.`;
    }
  }

  function zeigeRueckmeldung(p, gewaehlt) {
    s.zustand = 'feedback';
    const { text, probe } = rueckmeldungText(p, gewaehlt);
    const html = `
      <div class="rueckmeldung" role="alert">
        <p class="rm-kopf">${icon('info', 18)}<span><span class="falsch-text">Du hast „${esc(TYPEN[gewaehlt].name)}“ gewählt.</span> Richtig ist: ${esc(TYPEN[p.typ].name)}.</span></p>
        <p class="rm-satz">${satzHtml(p.roh)}</p>
        <p class="rm-text">${esc(text)}</p>
        <p class="rm-zeile"><b>Frage:</b> ${esc(frage(p.typ, p.roh))}</p>
        <p class="rm-zeile"><b>Probe:</b> ${esc(probe)}</p>
        <div class="rm-fuss">
          <span class="klein">${s.tempoHinweis ? esc(s.tempoHinweis) : 'Gleich kommt ein ähnliches Päckchen.'}</span>
          <button class="knopf primaer" type="button" id="weiter">Weiter ${icon('weiter')}</button>
        </div>
      </div>`;
    s.tempoHinweis = '';
    if (warteschlange[s.pos].art === 'gruppe') {
      buehne.insertAdjacentHTML('afterbegin', html);
      buehne.querySelector('.gruppe').style.display = 'none';
    } else {
      buehne.innerHTML = html;
    }
    frieda('Kein Problem. Schau dir die Probe an.');
    $('#lupe-platz').innerHTML = '';
    kopfAktualisieren();
    const knopf = $('#weiter');
    knopf.addEventListener('click', () => { s.zustand = 'wartet'; weiterNachSortieren(); });
    knopf.focus();
  }

  // ----- Proben bei Problempäckchen -----

  function zeigeProben(g) {
    s.zustand = 'proben';
    faecherZuruecksetzen();
    $('#lupe-platz').innerHTML = '';
    zeigeGruppe(g);
    const optionen = mischen(g.proben.map((text, i) => ({ text, richtig: i === 0 })));
    buehne.insertAdjacentHTML('afterbegin', `
      <div class="proben" id="proben">
        <p class="rm-kopf">Welche Probe beweist den Unterschied?</p>
        <div class="proben-liste">${optionen.map((o, i) => `
          <button class="probe-knopf" type="button" data-i="${i}"><span class="taste">${i + 1}</span><span>${esc(o.text)}</span></button>`).join('')}
        </div>
        <div id="proben-ergebnis"></div>
      </div>`);
    frieda('Alle Päckchen dieser Gruppe sind sortiert. Jetzt brauchst du den Beweis.');
    kopfAktualisieren();
    const knoepfe = [...buehne.querySelectorAll('.probe-knopf')];
    const waehlen = (i) => {
      if (s.zustand !== 'proben') return;
      s.zustand = 'probe-fertig';
      const o = optionen[i];
      knoepfe.forEach((k, j) => {
        k.disabled = true;
        if (optionen[j].richtig) k.classList.add('richtig');
        else if (j === i) k.classList.add('falsch');
      });
      const id = `probe-${g.id}`;
      const name = `Problempäckchen: Probe zu ${g.pakete.map((p) => ziel(p.roh)).join(' / ')}`;
      if (o.richtig) {
        s.eis += 2;
        Sp.get().eis += 2; Sp.get().eisVerdient += 2;
        L()?.geloest?.(id, name);
        ton('richtig');
        frieda('Bewiesen. Dafür gibt es zwei Eisblöcke extra.');
        app.dispatchEvent(new CustomEvent('eis'));
      } else {
        L()?.falsch?.(id, name, o.text);
        ton('falsch');
        frieda('Diese Probe beweist es nicht. Schau dir die grüne an.');
      }
      s.proben = s.proben || { r: 0, n: 0 };
      s.proben.n++; if (o.richtig) s.proben.r++;
      Sp.speichern();
      $('#proben-ergebnis').innerHTML = `
        <p class="rm-text" style="margin-top:12px">${esc(g.erklaerung)}</p>
        <div class="rm-fuss"><span></span><button class="knopf primaer" type="button" id="weiter">Weiter ${icon('weiter')}</button></div>`;
      const w = $('#weiter');
      w.addEventListener('click', () => { s.pos++; s.gruppeIndex = 0; zeigen(); });
      w.focus();
    };
    knoepfe.forEach((k, i) => k.addEventListener('click', () => waehlen(i)));
    s.probeWaehlen = waehlen;
    knoepfe[0].focus();
  }

  // ----- Fächer -----

  function fachMarkieren(typ, art) {
    const f = app.querySelector(`.fach[data-typ="${typ}"]`);
    if (f) f.classList.add(art);
  }
  function faecherZuruecksetzen() {
    app.querySelectorAll('.fach').forEach((f) => f.classList.remove('richtig', 'falsch', 'ueber'));
  }

  $('#faecher').addEventListener('click', (e) => {
    const f = e.target.closest('.fach');
    if (f && !f.disabled) sortieren(f.dataset.typ);
  });

  // ----- Ziehen und Ablegen (Maus und Touch) -----

  function ziehenErmoeglichen(el) {
    let start = null, geist = null, ueber = null;
    el.addEventListener('pointerdown', (e) => {
      if (s.zustand !== 'laeuft' || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!geist && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
      if (!geist) {
        geist = document.createElement('div');
        geist.className = 'zieh-bild';
        geist.textContent = klartext(aktuelles().roh);
        document.body.appendChild(geist);
        el.classList.add('zieht');
      }
      geist.style.left = `${e.clientX}px`;
      geist.style.top = `${e.clientY}px`;
      const unter = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fach:not([disabled])');
      if (unter !== ueber) { ueber?.classList.remove('ueber'); unter?.classList.add('ueber'); ueber = unter; }
    });
    const ende = () => {
      if (!start) return;
      start = null;
      el.classList.remove('zieht');
      geist?.remove(); geist = null;
      if (ueber) { ueber.classList.remove('ueber'); const t = ueber.dataset.typ; ueber = null; sortieren(t); }
    };
    el.addEventListener('pointerup', ende);
    el.addEventListener('pointercancel', ende);
  }

  // ----- Lupe und Pause -----

  function lupe() {
    if (s.zustand !== 'laeuft' || s.lupeOffen || s.lupen <= 0) return;
    const p = aktuelles();
    s.lupen--;
    s.lupeOffen = true;
    $('#lupe-platz').innerHTML = `<p class="lupe-frage">${icon('lupe', 18)}<span>${esc(frage(p.typ, p.roh))}</span></p>`;
    ansagen(frage(p.typ, p.roh));
    kopfAktualisieren();
  }
  $('#lupe').addEventListener('click', lupe);

  function pauseUmschalten() {
    if (ruhig()) return;
    const knopf = $('#pause');
    if (s.zustand === 'pause') {
      s.zustand = 'laeuft';
      knopf.setAttribute('aria-pressed', 'false');
      knopf.innerHTML = `${icon('pause')}<span class="knopf-text">Pause</span>`;
      buehne.style.visibility = '';
      frieda('Weiter geht es.');
      timerWeiter();
    } else if (s.zustand === 'laeuft') {
      timerAnhalten();
      s.zustand = 'pause';
      knopf.setAttribute('aria-pressed', 'true');
      knopf.innerHTML = `${icon('spielen')}<span class="knopf-text">Weiter</span>`;
      buehne.style.visibility = 'hidden';
      frieda('Pause. Das Band steht, bis du weitermachst.');
    }
  }
  $('#pause').addEventListener('click', pauseUmschalten);

  const sichtbarkeit = () => { if (document.hidden && s.zustand === 'laeuft') pauseUmschalten(); };
  document.addEventListener('visibilitychange', sichtbarkeit);

  const tasten = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.('input, textarea, select')) return;
    if (s.zustand === 'proben' && /^[1-3]$/.test(e.key)) { s.probeWaehlen?.(Number(e.key) - 1); e.preventDefault(); return; }
    if (s.zustand === 'laeuft') {
      const typ = REIHENFOLGE.find((t) => TYPEN[t].taste === e.key);
      if (typ) { sortieren(typ); e.preventDefault(); return; }
      if (e.key === 'l' || e.key === 'L') { lupe(); e.preventDefault(); }
    }
  };
  document.addEventListener('keydown', tasten);

  // ----- Schichtende -----

  function beenden() {
    cancelAnimationFrame(s.raf);
    s.zustand = 'fertig';
    const stand = Sp.get();
    let r = 0, n = 0;
    Object.values(s.statistik).forEach((v) => { r += v.r; n += v.n; });
    if (s.proben) { r += s.proben.r; n += s.proben.n; }
    const quote = n ? r / n : 1;
    const sterne = cfg.einarbeitung ? 0 : quote >= 0.9 ? 3 : quote >= 0.75 ? 2 : 1;
    const alt = stand.schichten[nr] || {};
    stand.schichten[nr] = { fertig: true, quote: Math.max(alt.quote || 0, quote), sterne: Math.max(alt.sterne || 0, sterne) };
    Sp.speichern();
    ton('fertig');
    app.dispatchEvent(new CustomEvent('eis'));
    bericht(app, cfg, { quote, sterne, statistik: s.statistik, verw: s.verw, eis: s.eis, schnee: s.schnee, proben: s.proben, startStufe });
  }

  frieda(cfg.nachschicht && nachschichtKnifflig
    ? 'Nachschicht: Du warst fast fehlerfrei. Darum kommen jetzt besonders knifflige Päckchen.'
    : EINLEITUNG[nr] || '');
  zeigen();

  return () => {
    cancelAnimationFrame(s.raf);
    document.removeEventListener('keydown', tasten);
    document.removeEventListener('visibilitychange', sichtbarkeit);
    document.querySelectorAll('.zieh-bild').forEach((g) => g.remove());
  };
}

function faecherHtml(aktiv) {
  const fach = (t) => {
    const offen = aktiv.has(t);
    const typ = TYPEN[t];
    const unter = ADVERBIAL.includes(t) ? typ.hinweis : `${typ.frage}?`;
    return `<button class="fach${offen ? '' : ' zu'}" type="button" data-typ="${t}" ${offen ? '' : 'disabled'} aria-keyshortcuts="${typ.taste}">
      <span class="fach-name">${typ.name}</span>
      <span class="fach-frage">${offen ? unter : 'noch zu'}</span>
      <span class="taste" aria-hidden="true">${typ.taste}</span>
    </button>`;
  };
  return `${['s', 'akk', 'dat', 'gen', 'pn'].map(fach).join('')}
    <div class="adverbial" role="group" aria-label="Adverbiale Bestimmung mit vier Klappen">
      <div class="adverbial-titel">Adverbiale Bestimmung<span class="klein">ein Fach, vier Klappen</span></div>
      ${ADVERBIAL.map(fach).join('')}
    </div>`;
}

// ---------- Schichtbericht ----------

function bericht(app, cfg, e) {
  const neueStufe = Sp.ausbaustufe();
  const gewachsen = neueStufe > e.startStufe;
  const tipp = tippText(e.verw);
  const naechste = SCHICHTEN[cfg.nr + 1];
  const typen = REIHENFOLGE.filter((t) => e.statistik[t]);

  const quotenHtml = typen.map((t) => {
    const v = e.statistik[t];
    return `<li class="quote"><span>${TYPEN[t].name}</span>
      <span class="quote-balken" aria-hidden="true"><span style="width:${Math.round((v.r / v.n) * 100)}%"></span></span>
      <span class="quote-wert">${v.r} von ${v.n}</span></li>`;
  }).join('');

  const tippHtml = tipp
    ? `<div class="tipp"><p class="tipp-titel">${esc(tipp.titel)}</p><p>${esc(tipp.tipp)}</p></div>`
    : `<div class="tipp"><p class="tipp-titel">Keine Verwechslung in dieser Schicht.</p><p>Frage weiter immer vom Prädikat aus, dann bleibt es so.</p></div>`;

  let weiterKnopf;
  if (cfg.nachschicht) weiterKnopf = `<a class="knopf primaer gross" href="#/urkunde">Zur Urkunde ${icon('weiter')}</a>`;
  else if (naechste) weiterKnopf = `<a class="knopf primaer gross" href="#/schicht/${naechste.nr}">${esc(naechste.name)} beginnen ${icon('weiter')}</a>`;

  const lob = e.quote >= 0.9 ? 'Hervorragende Schicht. Darauf bin ich stolz.' : e.quote >= 0.75 ? 'Gute Arbeit. Die meisten Päckchen sind richtig angekommen.' : 'Geschafft. Mit dem Tipp unten klappt es beim nächsten Mal besser.';

  app.innerHTML = `
    <div class="seiten-kopf">
      <div><h1 class="titel">Schichtbericht: ${esc(cfg.name)}</h1><p class="unter">${esc(lob)}</p></div>
    </div>
    <div class="bericht">
      <section>
        <div class="kennzahlen">
          <div class="kennzahl"><div class="kennzahl-wert">${Math.round(e.quote * 100)} %</div><div class="kennzahl-name">Trefferquote</div></div>
          <div class="kennzahl"><div class="kennzahl-wert">+${e.eis}</div><div class="kennzahl-name">Eisblöcke</div></div>
          <div class="kennzahl"><div class="kennzahl-wert">${cfg.einarbeitung ? '–' : `${e.sterne} von 3`}</div><div class="kennzahl-name">Stempel</div></div>
        </div>
        <h2 class="abschnitt-titel">Trefferquote je Satzglied</h2>
        <ul class="quoten">${quotenHtml}${e.proben ? `<li class="quote"><span>Proben</span><span class="quote-balken" aria-hidden="true"><span style="width:${Math.round((e.proben.r / e.proben.n) * 100)}%"></span></span><span class="quote-wert">${e.proben.r} von ${e.proben.n}</span></li>` : ''}</ul>
        ${tippHtml}
        ${e.schnee ? `<p class="klein">${e.schnee} ${e.schnee === 1 ? 'Päckchen ist' : 'Päckchen sind'} kurz im Schneehaufen gelandet. Das zählt nicht als Fehler.</p>` : ''}
      </section>
      <section>
        ${szenenBild(`postamt-${neueStufe}`, `Das Postamt in Ausbaustufe ${neueStufe}`, postamtSvg(neueStufe))}
        <p style="margin:0 0 16px">${gewachsen ? `Das Postamt wächst: ${esc(AUSBAU_TEXT[neueStufe])}` : esc(AUSBAU_TEXT[neueStufe])}</p>
        <div class="knopfreihe">${weiterKnopf || ''}<a class="knopf gross" href="#/">Zum Postamt</a></div>
      </section>
    </div>`;
  app.focus();
  ansagen(`Schicht beendet. Trefferquote ${Math.round(e.quote * 100)} Prozent.`);
}
