// Ein Spieltag: Morgen (Folgen und Nachricht), Entscheidung, Algorithmus-Tipp, Grund, Ergebnis, Abend.
// Die Entscheidung wird erst beim Ergebnis gespeichert, damit die Zahlen vorher nichts verraten.
import { TAGE, ENTSCHEIDUNGEN, FOLGEN, FOLGEN_NAMEN, GRUENDE, ALGO_STUFEN, BEREICHE, PERSONEN, POSTS, SUCHBILD, THEMEN, LETZTER_POST } from './inhalte.js';
import * as Sp from './speicher.js';
import { simuliere, optionen, option, variante5, tagesDelta, t } from './regeln.js';
import { icon, zimmer, algo, szenenDing, limoKiste, wagenturm } from './grafik.js';
import { gesicht, figur, foto } from './bilder.js';
import { esc, zahl, vorzeichen, anzeigen, zaehlerStarten, ansage, accountName } from './ui.js';

const L = () => window.Lernspiele;
const AUGE = { wenig: 0.2, mittel: 0.55, stark: 1 };
const STUFE_TEXT = { wenig: 'wenig', mittel: 'mittel', stark: 'stark' };

function augeFuer(o, delta) {
  if (o?.algo) return AUGE[o.algo];
  if (delta >= 250) return 1;
  if (delta >= 120) return 0.6;
  return 0.25;
}

// Daten einer Entscheidung, an Tag 5 mit der passenden Variante
function daten(id, ent) {
  const e = ENTSCHEIDUNGEN[id];
  if (!e.varianten) return e;
  const v = e.varianten[variante5(ent).v];
  return { ...e, ...v };
}

function naechsteId(id) {
  const tag = TAGE[ENTSCHEIDUNGEN[id].tag - 1];
  const i = tag.entscheidungen.indexOf(id);
  return tag.entscheidungen[i + 1] || null;
}

const reinerText = (s) => String(s).replace(/[„“"]/g, '');

export function spieltag(app, { banner, fertig }) {
  const st = Sp.get();
  const thema = st.account.thema;
  const schmal = window.matchMedia('(max-width: 900px)');
  let hinweis = '';

  // Position prüfen und notfalls an die erste offene Stelle setzen
  const r0 = simuliere(st.ent);
  if (!st.pos || !ENTSCHEIDUNGEN[st.pos.id] && st.pos.phase !== 'post') st.pos = { id: r0.offen || 't7', phase: r0.offen ? 'wahl' : 'abend' };
  if (st.pos.phase !== 'ergebnis' && st.pos.phase !== 'abend' && st.pos.phase !== 'post' && st.ent[st.pos.id] !== undefined) {
    st.pos = { id: r0.offen || 't7', phase: r0.offen ? 'wahl' : 'abend' };
  }

  function weiterZu(pos) {
    st.pos = pos;
    hinweis = '';
    Sp.speichern();
    zeichnen(true);
  }

  // ---------- Bausteine auf dem Handy

  function absender(n) {
    const p = PERSONEN[n.von];
    if (n.von === 'follower') return { name: '@' + n.name, bild: `<span class="mini-avatar" aria-hidden="true">${esc(n.name[0].toUpperCase())}</span>` };
    if (n.von === 'zapplo') return { name: 'Zapplo', bild: '<span class="app-symbol" aria-hidden="true">z</span>' };
    if (n.von === 'blubbo') return { name: 'Blubbo Limo', bild: `<span class="app-symbol blubbo" aria-hidden="true">B</span>` };
    if (n.von === 'quiz') return { name: 'Quiz-App', bild: `<span class="app-symbol quiz" aria-hidden="true">${icon('pfote', 16)}</span>` };
    return { name: p.name, bild: `<span class="nachricht-gesicht">${gesicht(n.gesicht || `${n.von}-freundlich`, '')}</span>` };
  }

  function nachricht(n) {
    const a = absender(n);
    return `<div class="nachricht">${a.bild}<div class="nachricht-blase"><p class="nachricht-von">${esc(a.name)}</p><p>${esc(t(n.text, thema))}</p></div></div>`;
  }

  function folgeKarte(ev) {
    const f = FOLGEN[ev.id];
    const text = typeof f.text === 'object' ? f.text[ev.variante] : f.text;
    const erkl = typeof f.erklaerung === 'object' ? f.erklaerung[ev.variante] : f.erklaerung;
    const a = absender(f);
    return `<div class="mitteilung${ev.delta < 0 ? ' minus' : ''}">
      ${f.gesicht ? `<span class="nachricht-gesicht">${gesicht(f.gesicht, '')}</span>` : a.bild}
      <div class="mitteilung-text"><p class="nachricht-von">${esc(a.name)}</p><p>${esc(text)}</p><p class="klein">${esc(erkl)}</p></div>
      <span class="delta${ev.delta < 0 ? ' minus' : ''}">${vorzeichen(ev.delta)}</span>
    </div>`;
  }

  function meinKopf() {
    return `<div class="post-kopf"><span class="post-avatar">${figur(st.account.figur, '')}</span><span><span class="post-name">${esc(accountName(st))}</span><span class="post-zeit">gerade eben</span></span></div>`;
  }

  function kommentare(liste) {
    if (!liste || !liste.length) return '';
    return `<ul class="kommentare">${liste.map(([n, txt]) => `<li><span class="mini-avatar" aria-hidden="true">${esc(n[0].toUpperCase())}</span><p><span class="kommentar-name">${esc(n)}</span> ${esc(txt)}</p></li>`).join('')}</ul>`;
  }

  function postKarte(id, o, delta) {
    const post = POSTS[`${id}.${o.id}`];
    const text = t(post?.text ?? o.text, thema);
    const likes = Math.max(4, Math.round(Math.abs(delta) * 1.7 + 9));
    const komm = t(o.kommentare, thema);
    const leiste = `<div class="post-leiste"><span>${icon('herz', 16)} ${zahl(likes)}</span><span>${icon('kommentar', 16)} ${komm ? komm.length : 0}</span></div>`;
    if (!post || post.art === 'antwort') {
      const n = daten(id, st.ent).nachricht;
      const a = absender(n);
      return `<div class="chat">
        ${nachricht(n)}
        <div class="nachricht eigene"><div class="nachricht-blase"><p>${esc(reinerText(post?.text ?? t(o.text, thema)))}</p></div></div>
        ${o.gesicht ? `<div class="reaktion"><span class="nachricht-gesicht gross">${gesicht(o.gesicht, `${a.name} reagiert`)}</span></div>` : ''}
      </div>`;
    }
    if (post.art === 'aktion') return `<p class="aktion">${esc(text)}</p>`;
    let medien = '';
    if (post.art === 'foto') medien = foto(o.foto === 'mila' ? 'mila' : 'thema', thema, { sticker: o.sticker, unscharf: o.unscharf });
    if (post.art === 'video') medien = `<span class="video">${foto('thema', thema)}<span class="video-play" aria-hidden="true"></span><span class="video-zeit">2:41</span></span>`;
    if (post.art === 'limo') medien = `<span class="post-ding">${limoKiste()}</span>`;
    if (post.art === 'wagen') medien = `<span class="post-ding">${wagenturm()}</span>`;
    const textPost = post.art === 'text';
    return `<article class="post">
      ${meinKopf()}
      ${medien}
      <p class="${textPost ? 'post-text gross' : 'post-text'}${o.laut || id === 't2' && o.id === 'uebertrieben' ? ' laut' : ''}">${esc(post.art === 'video' && !post.text ? reinerText(t(o.text, thema)) : text)}</p>
      ${leiste}
      ${kommentare(komm)}
    </article>`;
  }

  // ---------- Inhalte je Phase

  function wahlInhalt(id, tagNr, r) {
    const e = daten(id, st.ent);
    const ersteDesTages = TAGE[tagNr - 1].entscheidungen[0] === id;
    const folgen = ersteDesTages ? r.ereignisse.filter((x) => x.tag === tagNr && x.art === 'folge') : [];
    const intro = id === 't3b' && st.ent.t3a === 'nein' ? e.introAbgelehnt : t(e.intro, thema);
    const ding = szenenDing(id);

    if (e.suchbild) {
      const gef = st.pos.gefunden || [];
      return `
        ${folgen.map(folgeKarte).join('')}
        ${nachricht(e.nachricht)}
        <h2 class="frage" tabindex="-1">${esc(e.frage)}</h2>
        <p>${esc(intro)}</p>
        <p class="such-stand">${icon('suche', 16)} <span><b>${gef.length}</b> von ${SUCHBILD.funde.length} gefunden</span></p>
        <p class="such-hinweis" aria-live="polite">${hinweis ? esc(hinweis) : `<span class="nur-breit">Tippe im Zimmer links auf die Dinge.</span><span class="nur-schmal">Tippe im Zimmer oben auf die Dinge. Du kannst das Bild zur Seite schieben.</span>`}</p>
        <button type="button" class="knopf primaer breit" data-suche-fertig>Zimmertour posten ${icon('senden', 16)}</button>`;
    }

    return `
      ${folgen.map(folgeKarte).join('')}
      ${nachricht(e.nachricht)}
      ${ding ? `<div class="szene-ding">${ding}</div>` : ''}
      <p class="intro">${esc(intro)}</p>
      <h2 class="frage" tabindex="-1">${esc(e.frage)}</h2>
      <div class="optionen${id === 't1' ? ' mit-bild' : ''}">
        ${optionen(id, st.ent).map((o) => `<button type="button" class="option" data-wahl="${o.id}">
          ${id === 't1' ? `<span class="option-bild">${foto(o.foto === 'mila' ? 'mila' : 'thema', thema, { unscharf: o.unscharf })}</span>` : ''}
          <span class="option-text">${esc(t(o.text, thema))}</span>
        </button>`).join('')}
      </div>`;
  }

  function algoInhalt(id) {
    const o = option(id, st.pos.wahl, st.ent);
    return `
      <div class="algo-karte">
        <span class="algo-bild">${algo(0.35)}</span>
        <div>
          <p class="nachricht-von">Algo, der Algorithmus von Zapplo</p>
          <p>Ich entscheide, wie viele Leute deinen Post sehen.</p>
        </div>
      </div>
      <p class="deine-wahl">Deine Wahl: ${esc(t(o.text, thema))}</p>
      <h2 class="frage" tabindex="-1">Wie stark wird Zapplo das verbreiten?</h2>
      <div class="stufen">
        ${ALGO_STUFEN.map((s, i) => `<button type="button" class="stufe" data-algo="${s.id}"><span class="stufe-balken" aria-hidden="true">${[0, 1, 2].map((j) => `<span class="${j <= i ? 'an' : ''}"></span>`).join('')}</span>${s.text}</button>`).join('')}
      </div>`;
  }

  function grundInhalt(id) {
    const o = option(id, st.pos.wahl, st.ent);
    return `
      <p class="deine-wahl">Deine Wahl: ${esc(t(o.text, thema))}</p>
      <h2 class="frage" tabindex="-1">Was war dir dabei am wichtigsten?</h2>
      <p class="klein">Dafür gibt es keine Punkte. Deine Gründe tauchen am Ende der Woche wieder auf.</p>
      <div class="optionen">
        ${GRUENDE.map((g) => `<button type="button" class="option grund" data-grund="${g.id}"><span class="option-text">${esc(g.text)}</span></button>`).join('')}
      </div>`;
  }

  function ergebnisInhalt(id, r) {
    const e = daten(id, st.ent);
    const bereich = BEREICHE[e.bereich];
    const evs = r.ereignisse.filter((x) => x.id === id && x.art !== 'folge');
    const haupt = evs.find((x) => x.art === 'entscheidung');
    const verlust = evs.find((x) => x.art === 'verlust');
    const f = haupt?.f ?? 0;

    if (e.suchbild) {
      const gef = st.ent.t6b || [];
      const fehlt = SUCHBILD.funde.filter((x) => !gef.includes(x.id));
      return `
        <article class="post">
          ${meinKopf()}
          <span class="post-zimmer">${zimmer({ zeit: 'morgen', thema, suchbild: false, titel: 'Deine Zimmertour' })}</span>
          <p class="post-text">Meine Zimmertour</p>
          <div class="post-leiste"><span>${icon('herz', 16)} 142</span><span>${icon('kommentar', 16)} 2</span></div>
          ${kommentare(e.kommentare)}
        </article>
        <div class="ergebnis-zahlen">
          <span class="delta gross">${vorzeichen(haupt.delta)} Follower</span>
        </div>
        <div class="rueckmeldung">
          <p class="rueck-kopf"><span class="fair-punkte p${f}">+${f}</span><span>Fairness · ${bereich.name}</span></p>
          <p>Du hast ${gef.length} von ${SUCHBILD.funde.length} Dingen gefunden, die Fremde nicht sehen sollten. ${gef.length >= 5 ? 'Sehr aufmerksam.' : gef.length >= 3 ? 'Ein paar Dinge sind dir entgangen.' : 'Vieles war noch zu sehen.'}</p>
          ${fehlt.length ? `<p class="klein abstand-klein">Übersehen:</p><ul class="uebersehen">${fehlt.map((x) => `<li><b>${esc(x.name)}.</b> ${esc(x.verraet)}</li>`).join('')}</ul>` : '<p>Du hast alles gefunden. So zeigst du dein Zimmer, ohne etwas zu verraten.</p>'}
        </div>
        ${weiterKnopf(id)}`;
    }

    const o = option(id, st.ent[id], st.ent);
    const tipp = st.algo[id];
    let algoTeil = '';
    if (e.algoFrage && tipp) {
      const richtig = tipp === o.algo;
      algoTeil = `<div class="algo-aufloesung">
        <span class="algo-bild klein">${algo(AUGE[o.algo])}</span>
        <div><p><b>${richtig ? 'Richtig getippt.' : 'Daneben getippt.'}</b> Dein Tipp: ${STUFE_TEXT[tipp]}. Zapplo hat es ${STUFE_TEXT[o.algo]} verbreitet.</p>
        <p class="klein">${esc(e.algoErklaerung)}</p></div>
      </div>`;
    }
    let zahlenText = `<span class="delta gross${haupt.delta < 0 ? ' minus' : ''}">${vorzeichen(haupt.delta)} Follower</span>`;
    if (verlust) zahlenText += `<span class="delta gross minus">${vorzeichen(verlust.delta)} Follower</span><span class="klein">Danach gehen ${Math.round(verlust.anteil * 100)} Prozent deiner Follower wieder.</span>`;
    if (o.follower === 'haelfte') zahlenText += '<span class="klein">Die Hälfte des Verlusts kommt zurück.</span>';

    return `
      ${postKarte(id, o, haupt.delta)}
      <div class="ergebnis-zahlen">${zahlenText}</div>
      <div class="rueckmeldung">
        <p class="rueck-kopf"><span class="fair-punkte p${f}">+${f}</span><span>Fairness · ${bereich.name}</span></p>
        <p>${esc(o.feedback)}</p>
        <p class="betrifft">${icon('personen', 16)}<span>Betrifft: ${esc(o.betrifft)}</span></p>
      </div>
      ${e.merke ? `<div class="merke"><p class="merke-titel">${icon('info', 16)} So kennzeichnest du Werbung</p><p>${esc(e.merke)}</p></div>` : ''}
      ${algoTeil}
      ${weiterKnopf(id)}`;
  }

  function weiterKnopf(id) {
    const n = naechsteId(id);
    return `<button type="button" class="knopf primaer breit" data-weiter>${n ? 'Weiter' : 'Zum Abend'} ${icon('weiter', 16)}</button>`;
  }

  const EREIGNIS_NAME = FOLGEN_NAMEN;

  function abendInhalt(tagNr, r) {
    const evs = r.ereignisse.filter((x) => x.tag === tagNr);
    const fair = evs.reduce((s, x) => s + (x.f || 0), 0);
    const zeile = (x) => {
      let name;
      if (x.art === 'folge') name = EREIGNIS_NAME[x.id];
      else if (x.art === 'verlust') name = FOLGEN_NAMEN.verlust;
      else name = ENTSCHEIDUNGEN[x.id].kurz;
      return `<li><span>${esc(name)}</span><span class="delta${x.delta < 0 ? ' minus' : ''}">${vorzeichen(x.delta)}</span></li>`;
    };
    const letzter = tagNr === 7;
    return `
      <div class="abend">
        <p class="kicker">${icon('mond', 16)} Abend</p>
        <h2 class="frage" tabindex="-1">Tag ${tagNr} ist vorbei</h2>
        <ul class="tagesbilanz">${evs.map(zeile).join('')}</ul>
        <div class="tagessumme">
          <span><span class="klein">Follower heute</span><b class="${tagesDelta(r, tagNr) < 0 ? 'minus' : ''}">${vorzeichen(tagesDelta(r, tagNr))}</b></span>
          <span><span class="klein">Fairness heute</span><b>+${fair}</b></span>
        </div>
        <button type="button" class="knopf primaer breit" data-naechster-tag>${letzter ? 'Letzten Post schreiben' : `Tag ${tagNr + 1} beginnen`} ${icon('weiter', 16)}</button>
        <a class="knopf leise breit" href="#/">Zur Wochenübersicht</a>
      </div>`;
  }

  function postInhalt() {
    const text = Sp.postLaden();
    return `
      <p class="intro">${esc(LETZTER_POST.intro)}</p>
      <h2 class="frage" tabindex="-1">Dein letzter Post</h2>
      <div class="post">
        ${meinKopf()}
        <label class="post-label" for="letzter-post">${esc(LETZTER_POST.anfang)}</label>
        <textarea class="post-feld" id="letzter-post" rows="4" maxlength="280" placeholder="Zum Beispiel: Ich zeige niemanden, der nicht Ja gesagt hat.">${esc(text)}</textarea>
      </div>
      <p class="klein">${esc(LETZTER_POST.hinweis)}</p>
      <button type="button" class="knopf primaer breit" data-woche-fertig>Woche abschließen ${icon('haken', 16)}</button>`;
  }

  // ---------- Zeichnen

  function zeichnen(fokus = false) {
    const pos = st.pos;
    const id = pos.phase === 'post' ? 't7' : pos.id;
    const e = ENTSCHEIDUNGEN[id];
    const tagNr = e.tag;
    const tag = TAGE[tagNr - 1];
    const r = simuliere(st.ent, { bis: tagNr });
    const ersteDesTages = tag.entscheidungen[0] === id;

    const vorEntscheidung = ['wahl', 'algo', 'grund'].includes(pos.phase);
    let zeit = vorEntscheidung && ersteDesTages ? 'morgen' : 'abend';
    if (id === 't6b' && pos.phase === 'wahl') zeit = 'morgen';
    let auge = 0.3;
    if (pos.phase === 'ergebnis' && !e.suchbild) {
      const o = option(id, st.ent[id], st.ent);
      const ev = r.ereignisse.find((x) => x.id === id && x.art === 'entscheidung');
      auge = augeFuer(o, ev?.delta || 0);
    }
    const suchbild = id === 't6b' && pos.phase === 'wahl';

    let inhalt;
    if (pos.phase === 'wahl') inhalt = wahlInhalt(id, tagNr, r);
    else if (pos.phase === 'algo') inhalt = algoInhalt(id);
    else if (pos.phase === 'grund') inhalt = grundInhalt(id);
    else if (pos.phase === 'ergebnis') inhalt = ergebnisInhalt(id, r);
    else if (pos.phase === 'abend') inhalt = abendInhalt(tagNr, r);
    else inhalt = postInhalt();

    const reached = st.fertig ? 8 : r.tag;
    const punkte = TAGE.map((x) => `<li class="${x.nr < tagNr || (x.nr === tagNr && pos.phase === 'abend') ? 'fertig' : x.nr === tagNr ? 'jetzt' : ''}"><span class="nur-vorlesen">Tag ${x.nr}${x.nr < reached ? ', geschafft' : x.nr === tagNr ? ', heute' : ''}</span></li>`).join('');

    app.innerHTML = `
      ${banner()}
      <div class="spiel${suchbild ? ' sucht' : ''}">
        <div class="buehne-spalte">
          <div class="tag-kopf">
            <div>
              <p class="kicker">Tag ${tagNr} von 7 · ${esc(tag.bereich)}</p>
              <h1 class="titel">${esc(tag.titel)}</h1>
            </div>
            <ol class="tag-punkte" aria-label="Woche">${punkte}</ol>
          </div>
          ${anzeigen(r, { heute: tagesDelta(r, tagNr) })}
          <figure class="buehne${suchbild ? ' such-buehne' : ''}" ${suchbild ? 'aria-label="Zimmertour: Tippe an, was Fremde nicht sehen sollten"' : ''}>
            <div class="buehne-innen">${zimmer({ zeit, thema, suchbild, gefunden: st.pos.gefunden || [], algoAuge: auge })}</div>
          </figure>
        </div>
        <div class="handy-spalte">
          <div class="handy"><div class="handy-bildschirm">
            <div class="statusleiste"><span>${zeit === 'morgen' ? '7:30' : '19:30'}</span><span class="status-icons"><span></span><span></span><span></span></span></div>
            <div class="app-kopf">
              <span class="zapplo-marke">zapplo</span>
              <span class="app-profil"><span class="post-avatar klein">${figur(st.account.figur, '')}</span><span>${esc(accountName(st))}</span></span>
            </div>
            <div class="app-inhalt phase-${pos.phase}">${inhalt}</div>
          </div></div>
        </div>
      </div>`;

    zaehlerStarten(app);
    verdrahten();
    if (fokus) {
      const h = app.querySelector('.app-inhalt .frage');
      if (h) h.focus({ preventScroll: true });
      if (schmal.matches && !suchbild) app.querySelector('.handy-spalte').scrollIntoView({ block: 'start' });
      else if (schmal.matches && suchbild) app.querySelector('.buehne').scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }
    document.dispatchEvent(new CustomEvent('stand'));
  }

  // ---------- Bedienung

  function waehlen(wahl) {
    const id = st.pos.id;
    const e = ENTSCHEIDUNGEN[id];
    st.pos.wahl = wahl;
    if (e.algoFrage) weiterZu({ id, phase: 'algo', wahl });
    else if (e.grund) weiterZu({ id, phase: 'grund', wahl });
    else festlegen(id, wahl);
  }

  function festlegen(id, wahl) {
    st.ent[id] = wahl;
    const e = ENTSCHEIDUNGEN[id];
    const tagNr = e.tag;
    const name = `Tag ${tagNr}: ${e.kurz}`;
    if (!Sp.istVorschau()) {
      if (!e.suchbild) {
        const o = option(id, wahl, st.ent);
        if (o && o.f === 0) L()?.falsch?.(`entscheidung-${id}`, name, reinerText(t(o.text, thema)));
      }
      L()?.geloest?.(`entscheidung-${id}`, name);
    }
    weiterZu({ id, phase: 'ergebnis' });
    const r = simuliere(st.ent, { bis: tagNr });
    const ev = r.ereignisse.find((x) => x.id === id && x.art === 'entscheidung');
    if (ev) ansage(`${vorzeichen(ev.delta)} Follower, ${ev.f} Fairness-Punkte`);
  }

  function suchTippen(key, perTaste = false) {
    const fund = SUCHBILD.funde.find((x) => x.id === key);
    if (fund) {
      const gef = st.pos.gefunden || (st.pos.gefunden = []);
      if (!gef.includes(key)) {
        gef.push(key);
        hinweis = `Gefunden: ${fund.name}.`;
        Sp.speichern();
        zeichnen();
        if (perTaste) app.querySelector(`.such[data-id="${key}"]`)?.focus({ preventScroll: true });
        ansage(`Gefunden: ${fund.name}. ${gef.length} von ${SUCHBILD.funde.length}.`);
      }
      return;
    }
    const harmlos = SUCHBILD.harmlos.find((x) => x.id === key);
    if (harmlos) {
      if (!st.falschGetippt.includes(key)) st.falschGetippt.push(key);
      hinweis = `${harmlos.name}: ${harmlos.warum}`;
      const el = app.querySelector('.such-hinweis');
      if (el) el.textContent = hinweis;
      Sp.speichern();
    }
  }

  function verdrahten() {
    app.querySelectorAll('[data-wahl]').forEach((b) => b.addEventListener('click', () => waehlen(b.dataset.wahl)));
    app.querySelectorAll('[data-algo]').forEach((b) => b.addEventListener('click', () => {
      const id = st.pos.id;
      st.algo[id] = b.dataset.algo;
      if (ENTSCHEIDUNGEN[id].grund) weiterZu({ id, phase: 'grund', wahl: st.pos.wahl });
      else festlegen(id, st.pos.wahl);
    }));
    app.querySelectorAll('[data-grund]').forEach((b) => b.addEventListener('click', () => {
      st.gruende[st.pos.id] = b.dataset.grund;
      festlegen(st.pos.id, st.pos.wahl);
    }));
    app.querySelector('[data-weiter]')?.addEventListener('click', () => {
      const n = naechsteId(st.pos.id);
      if (n) weiterZu({ id: n, phase: 'wahl' });
      else weiterZu({ id: st.pos.id, phase: 'abend' });
    });
    app.querySelector('[data-naechster-tag]')?.addEventListener('click', () => {
      const tagNr = ENTSCHEIDUNGEN[st.pos.id].tag;
      if (!st.gemeldet[tagNr] && !Sp.istVorschau()) {
        st.gemeldet[tagNr] = true;
        L()?.geloest?.(`tag-${tagNr}`, `Tag ${tagNr}: ${TAGE[tagNr - 1].titel}`);
      }
      if (tagNr === 7) weiterZu({ id: 't7', phase: 'post' });
      else weiterZu({ id: TAGE[tagNr].entscheidungen[0], phase: 'wahl' });
    });
    app.querySelector('[data-suche-fertig]')?.addEventListener('click', () => festlegen('t6b', [...(st.pos.gefunden || [])]));
    const feld = app.querySelector('#letzter-post');
    if (feld) feld.addEventListener('input', () => { if (!Sp.istVorschau()) Sp.postSpeichern(feld.value); });
    app.querySelector('[data-woche-fertig]')?.addEventListener('click', () => {
      if (feld && !Sp.istVorschau()) Sp.postSpeichern(feld.value.trim());
      if (Sp.istVorschau()) { Sp.vorschauBeenden(); location.hash = '#/'; return; }
      st.fertig = true;
      Sp.speichern();
      fertig();
    });
    app.querySelectorAll('.such').forEach((g) => {
      g.addEventListener('click', () => suchTippen(g.dataset.id));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); suchTippen(g.dataset.id, true); }
      });
    });
  }

  zeichnen();
  return () => {};
}
