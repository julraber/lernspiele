// Abteilung „Rotstift“: Fehler im Text finden, benennen und verbessern
// Ablauf je Text: Wort antippen → Fehlertyp wählen → Verbesserung wählen, bis alles gefunden ist oder der Text abgegeben wird.
// Danach die Auswertung mit korrigiertem Text, Vorher/Nachher und den Fehlertypen über alle Texte.
import { esc, mischen, zahl } from './util.js';
import { S } from './store.js';
import { LOB, KOPF, STIMMUNG, geruest, sichern, rueckmeldung, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';
import { TYPEN, AUFGABEN } from './aufgaben-rotstift.js';
import { stuecke, zitat, typStufe, punkteStelle, textErgebnis, statistik, schwaechster } from './rotstift-regeln.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

const TYP = Object.fromEntries(TYPEN.map((t) => [t.id, t]));
// Kürzel am Rand: aus den Einstellungen, sonst die Vorgabe
export const kuerzel = (id) => (S.kuerzel && S.kuerzel[id]) || TYP[id].kuerzel;
const STUFE = { r: 'richtig', m: 'moeglich', f: 'fehler' };
const SYMBOL = { r: '✔', m: '◐', f: '✘' };
const nochFehler = (n) => (n === 1 ? 'noch ein Fehler' : `noch ${n} Fehler`);

export function spielen(view, abt, st, teil, idx, ctx) {
  const g = geruest(view, abt, st, teil, idx);
  g.blatt.closest('.play')?.classList.add('play-rs');
  lektorat({ ...g, abt, st, teil, idx, ctx, a: g.liste[idx] });
}

function lektorat(k) {
  const { a, blatt, rueck } = k;
  const ids = Object.keys(a.fehler);
  const teile = stuecke(a.text);
  const woerter = teile.filter((s) => s.art === 'w');
  const det = Object.fromEntries(ids.map((id) => [id, { g: false, h: false, t: null, v: null }]));
  let offen = null; // Fehler, der gerade bearbeitet wird
  let schritt = null; // 'typ' · 'verb' · 'fertig'
  let typWahl = null;
  let opts = [];
  let verbWahl = null;
  let fehlklicks = 0;
  let hinweisSatz = null;
  let fokus = 0;
  let abgebenSicher = false;
  let stimmung = 'neutral';

  const gefunden = () => ids.filter((id) => det[id].g).length;
  const offeneFehler = () => ids.filter((id) => !det[id].g);
  const gesperrt = () => offen !== null && schritt !== 'fertig';

  // ---------- Zettel der Chefin
  function sagen(opt) {
    const neu = opt.stimmung || 'neutral';
    rueck.innerHTML = rueckmeldung({ ...opt, stimmung: neu, auftritt: neu !== stimmung });
    stimmung = neu;
    rueck.querySelector('#weiter')?.addEventListener('click', opt.beiWeiter);
  }
  function anfangsZettel() {
    sagen({
      kopf: 'Lies den Text mit dem Rotstift.',
      inhalt: `<p>In diesem Text stecken ${ids.length} Ausdrucksfehler. Tipp auf ein Wort, an dem du beim Lesen hängen bleibst.</p>
        <p class="klein">Der Hinweis markiert einen Satz, in dem noch ein Fehler steckt. Für diesen Fehler entfällt dann der Punkt fürs Finden.</p>`,
    });
  }

  // ---------- Text mit anklickbaren Wörtern
  function textHTML() {
    return teile.map((s) => {
      const cls = [];
      if (s.id && det[s.id].g && !s.extra) cls.push('gefunden');
      if (s.id && s.id === offen && !s.extra) cls.push('aktiv');
      if (s.satz === hinweisSatz) cls.push('im-hinweis');
      if (s.art === 't') return cls.length ? `<span class="${cls.join(' ')}">${esc(s.text)}</span>` : esc(s.text);
      // Nur gefundene Stellen tragen ihren Fehler im HTML, damit niemand die Lösung im Quelltext abliest
      const fid = s.id && det[s.id].g && !s.extra ? ` data-id="${s.id}"` : '';
      // span statt button: Knöpfe bilden eigene Kästchen, dann rutscht ein Satzzeichen an den Zeilenanfang
      return `<span role="button" class="w ${cls.join(' ')}" data-w="${s.w}"${fid} tabindex="${s.w === fokus ? 0 : -1}"${gesperrt() ? ' aria-disabled="true"' : ''}>${esc(s.text)}</span>`;
    }).join('');
  }

  // ---------- Feld für die gerade gefundene Stelle
  function korrekturHTML() {
    if (!offen) return '';
    const f = a.fehler[offen];
    const d = det[offen];
    const typKnoepfe = TYPEN.map((t) => {
      let cls = '';
      if (d.t) {
        if (t.id === typWahl) cls = ` gewaehlt s-${STUFE[d.t]}`;
        else if (t.id === f.typ) cls = ' loesung';
      } else if (t.id === typWahl) cls = ' gewaehlt';
      return `<button type="button" class="typ${cls}" data-typ="${t.id}" aria-pressed="${t.id === typWahl}"${d.t ? ' disabled' : ''}><span class="kz">${esc(kuerzel(t.id))}</span>${t.name}</button>`;
    }).join('');
    const auswahl = !d.t && typWahl
      ? `<p class="typ-erkl">${esc(TYP[typWahl].erkl)}</p><button type="button" class="btn pri" id="typok">${TYP[typWahl].name} festlegen</button>`
      : !d.t ? '<p class="typ-erkl leise">Tipp einen Typ an, dann steht hier, was er bedeutet.</p>' : '';
    const verbesserung = d.t
      ? `<p class="blatt-label abstand">Verbesserung</p>
        <div class="optionen lang" role="group" aria-label="Verbesserungen">${opts.map((o, i) => {
          let cls = '';
          if (verbWahl !== null) cls = i === verbWahl ? ` gewaehlt s-${STUFE[o.s]}` : o.s === 'r' ? ' loesung' : '';
          return `<button type="button" class="opt opt-text${cls}" data-opt="${i}"${verbWahl !== null ? ' disabled' : ''}>${esc(o.text)}</button>`;
        }).join('')}</div>`
      : '';
    return `<section class="korrektur" aria-label="Fehlerstelle bearbeiten">
      <p class="blatt-label">Fehlerstelle</p>
      <p class="rs-zitat">„${esc(zitat(a.text, offen))}“</p>
      <p class="blatt-label abstand">Fehlertyp</p>
      <div class="typen" role="group" aria-label="Fehlertyp">${typKnoepfe}</div>
      ${auswahl}
      ${verbesserung}
    </section>`;
  }

  function zeichnen({ fokusZiel = null } = {}) {
    const rest = offeneFehler().length;
    const alleHinweise = offeneFehler().every((id) => det[id].h);
    blatt.innerHTML = `<div class="rand rand-rs" aria-hidden="true"></div>
    <div class="blatt-inhalt">
      <p class="blatt-kopf">Text ${a.nr} von ${AUFGABEN.length} · ${esc(a.titel)}</p>
      <div class="rs-leiste">
        <p class="rs-zaehler" aria-live="polite">Gefunden: <b>${gefunden()}</b> von ${ids.length}</p>
        <div class="rs-aktionen">
          ${rest ? `<button type="button" class="link" id="hinweis"${gesperrt() || alleHinweise ? ' disabled' : ''}>Hinweis</button>` : ''}
          <button type="button" class="btn ${rest ? 'sec' : 'pri'}" id="abgeben"${gesperrt() ? ' disabled' : ''}>${abgebenSicher ? `Trotzdem abgeben, ${nochFehler(rest)} offen` : rest ? 'Text abgeben' : 'Zur Auswertung'}</button>
        </div>
      </div>
      <p class="rs-text${gesperrt() ? ' gesperrt' : ''}" id="rstext">${textHTML()}</p>
      ${korrekturHTML()}
    </div>`;
    randNeu();
    if (fokusZiel === 'text') blatt.querySelector(`[data-w="${fokus}"]`)?.focus({ preventScroll: true });
    else if (fokusZiel) blatt.querySelector(fokusZiel)?.focus({ preventScroll: true });
  }

  // ---------- Treffer, Fehlklick, Hinweis
  function wortGetippt(w) {
    if (gesperrt()) return;
    fokus = w;
    abgebenSicher = false;
    const s = woerter[w];
    if (offen) offen = null;
    if (!s.id) {
      fehlklicks++;
      const rest = offeneFehler().length;
      zeichnen();
      sagen({
        kopf: 'An dieser Stelle ist kein Fehler eingeplant.',
        inhalt: `<p>Findest du sie trotzdem holprig? Dann notiere sie dir für die Besprechung im Unterricht.</p>${fehlklicks >= 3 && rest ? `<p>Lies Satz für Satz. In diesem Text stecken ${nochFehler(rest)}.</p>` : ''}`,
        stimmung: 'nachdenklich',
      });
      return;
    }
    if (det[s.id].g) {
      zeichnen();
      stelleZeigen(s.id);
      return;
    }
    det[s.id].g = true;
    offen = s.id;
    schritt = 'typ';
    typWahl = null;
    verbWahl = null;
    opts = mischen(a.fehler[s.id].optionen);
    if (hinweisSatz === s.satz) hinweisSatz = null;
    zeichnen({ fokusZiel: '.typ' });
    sagen({
      stufe: 'richtig',
      kopf: det[s.id].h ? 'Gefunden, mit Hinweis.' : 'Gefunden.',
      inhalt: '<p>Welcher Fehler steckt hier? Bestimme zuerst den Fehlertyp.</p>',
      stimmung: 'zufrieden',
    });
    blatt.querySelector('.korrektur')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function hinweis() {
    const rest = offeneFehler();
    const id = rest.find((x) => !det[x].h);
    if (!id) return;
    det[id].h = true;
    const erstes = teile.find((s) => s.art === 'w' && s.id === id && !s.extra);
    hinweisSatz = erstes.satz;
    fokus = teile.find((s) => s.art === 'w' && s.satz === hinweisSatz).w;
    zeichnen({ fokusZiel: 'text' });
    sagen({
      kopf: 'In diesem Satz steckt ein Fehler.',
      inhalt: '<p>Lies ihn Wort für Wort und tipp auf die Stelle. Für diesen Fehler gibt es keinen Punkt fürs Finden mehr.</p>',
      stimmung: 'nachdenklich',
    });
  }

  // ---------- Fehlertyp
  function typFestlegen() {
    const f = a.fehler[offen];
    const d = det[offen];
    d.t = typStufe(f, typWahl);
    schritt = 'verb';
    zeichnen({ fokusZiel: '.opt' });
    const richtig = `<p>Der Fehlertyp ist <b>${esc(TYP[f.typ].name)}</b> (${esc(kuerzel(f.typ))}).</p>`;
    const weiter = '<p class="klein">Wähl jetzt die beste Verbesserung.</p>';
    if (d.t === 'r') sagen({ stufe: 'richtig', kopf: `Richtig: ${TYP[f.typ].name}.`, inhalt: weiter, stimmung: 'zufrieden' });
    else if (d.t === 'm') sagen({ stufe: 'moeglich', kopf: KOPF.moeglich, inhalt: `<p>${esc(f.zweit.text)}</p>${richtig}${weiter}`, stimmung: 'nachdenklich' });
    else sagen({ stufe: 'fehler', kopf: KOPF.fehler, inhalt: `<p>${esc(TYP[f.typ].falsch)}</p>${richtig}${weiter}`, stimmung: 'skeptisch' });
  }

  // ---------- Verbesserung
  function verbessern(i) {
    const id = offen;
    const f = a.fehler[id];
    const o = opts[i];
    verbWahl = i;
    det[id].v = o.s;
    schritt = 'fertig';
    zeichnen();
    const gut = f.optionen.find((x) => x.s === 'r');
    const alleGefunden = offeneFehler().length === 0;
    const kopf = o.s === 'r' ? LOB[ids.indexOf(id) % LOB.length] : o.s === 'm' ? KOPF.moeglich : KOPF.fehler;
    sagen({
      stufe: STUFE[o.s],
      kopf,
      inhalt: `${o.erkl ? `<p>${esc(o.erkl)}</p>` : ''}
        ${o.s !== 'r' ? `<p>Besser: „${esc(gut.text)}“</p>` : ''}
        ${f.erkl ? `<p>${esc(f.erkl)}</p>` : ''}
        ${f.bonus ? `<p class="nachher">${esc(f.bonus)}</p>` : ''}`,
      merke: f.merke,
      punkte: `Diese Stelle: ${zahl(punkteStelle(det[id]))} von 3 Punkten`,
      stimmung: STIMMUNG[STUFE[o.s]],
      weiter: alleGefunden ? 'Zur Auswertung' : 'Weiterlesen',
      beiWeiter: () => {
        if (alleGefunden) return auswerten();
        offen = null;
        zeichnen({ fokusZiel: 'text' });
        anfangsZettel();
        if (window.matchMedia('(max-width: 900px)').matches) blatt.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    });
    rueckZeigen(rueck);
  }

  // Eine schon bearbeitete Stelle noch einmal ansehen
  function stelleZeigen(id) {
    const f = a.fehler[id];
    sagen({
      kopf: `${esc(kuerzel(f.typ))} · ${TYP[f.typ].name}`,
      inhalt: `<p>„${esc(zitat(a.text, id))}“</p>${f.erkl ? `<p>${esc(f.erkl)}</p>` : ''}`,
      merke: f.merke,
      punkte: `Diese Stelle: ${zahl(punkteStelle(det[id]))} von 3 Punkten`,
    });
  }

  // ---------- Auswertung: korrigierter Text, Vorher/Nachher, Fehlertypen über alle Texte
  let modus = 'spiel';
  let ansicht = 'nachher';
  let gewaehlt = null;

  function auswerten() {
    const erg = textErgebnis(a, det);
    sichern(k.st, a, erg);
    k.st.rotstift = k.st.rotstift || {};
    k.st.rotstift[a.id] = det;
    k.ctx.gespeichert();
    k.markenNeu();
    modus = 'auswertung';
    offen = null;
    hinweisSatz = null;
    auswertungZeichnen();
    const mitHinweis = ids.filter((id) => det[id].g && det[id].h).length;
    const typR = ids.filter((id) => det[id].t === 'r').length;
    const verbR = ids.filter((id) => det[id].v === 'r').length;
    sagen({
      stufe: erg.stufe,
      kopf: erg.stufe === 'richtig' ? 'Fehlerfrei gelesen. So möchte ich das in jedem Aufsatz.' : KOPF[erg.stufe],
      inhalt: `<p>Gefunden: ${gefunden()} von ${ids.length}${mitHinweis ? `, davon ${mitHinweis} mit Hinweis` : ''}. Typ richtig: ${typR}. Verbesserung richtig: ${verbR}.</p>
        ${fehlklicks ? `<p class="klein">Stellen ohne eingeplanten Fehler angetippt: ${fehlklicks}</p>` : ''}
        <p class="klein">Tipp im Text auf eine Markierung, dann siehst du Erklärung und „So geht’s“.</p>`,
      punkte: `${zahl(erg.punkte)} von ${a.max} Punkten`,
      stimmung: STIMMUNG[erg.stufe],
      weiter: weiterText(k.idx, k.liste),
      beiWeiter: () => k.ctx.weiter(weiterZiel(k.abt, k.teil, k.idx, k.liste)),
    });
    rueckZeigen(rueck);
  }

  // Text mit Markierungen: zusammenhängende Stücke eines Fehlers werden eine Markierung
  function markiert(quelle) {
    const gruppen = [];
    for (const s of stuecke(quelle)) {
      const id = s.id && !s.extra ? s.id : null;
      const letzte = gruppen[gruppen.length - 1];
      if (letzte && letzte.id === id) letzte.text += s.text;
      else gruppen.push({ id, text: s.text });
    }
    return gruppen.map((g) => {
      if (!g.id) return esc(g.text);
      // span statt button, damit lange Markierungen wie Text umbrechen
      return `<span role="button" tabindex="0" class="mk ${det[g.id].g ? 'mk-ok' : 'mk-offen'}${g.id === gewaehlt ? ' gewaehlt' : ''}" data-id="${g.id}" aria-pressed="${g.id === gewaehlt}">${esc(g.text)}</span>`;
    }).join('');
  }

  function detailHTML(id) {
    const f = a.fehler[id];
    const d = det[id];
    const wahl = d.g
      ? `Typ ${SYMBOL[d.t] || '–'} · Verbesserung ${SYMBOL[d.v] || '–'}${d.h ? ' · mit Hinweis gefunden' : ''} · ${zahl(punkteStelle(d))} von 3 Punkten`
      : 'Nicht gefunden · 0 von 3 Punkten';
    return `<div class="rs-detail ${d.g ? 'ok' : 'offen'}">
      <p class="rs-detail-kopf"><span class="kz">${esc(kuerzel(f.typ))}</span>${TYP[f.typ].name}<span class="leise">${wahl}</span></p>
      <p>Vorher: „${esc(zitat(a.text, id))}“<br>Nachher: „${esc(zitat(a.nachher, id))}“</p>
      ${f.erkl ? `<p>${esc(f.erkl)}</p>` : ''}
      ${f.bonus ? `<p class="klein">${esc(f.bonus)}</p>` : ''}
      <div class="tipp"><span class="tipp-kopf">So geht’s</span>${esc(f.merke)}</div>
    </div>`;
  }

  function statistikHTML() {
    const stat = statistik(k.abt.aufgaben, k.st.rotstift);
    const schwach = schwaechster(stat, TYPEN.map((t) => t.id));
    const texte = k.abt.aufgaben.filter((x) => k.st.rotstift?.[x.id]).length;
    return `<p class="blatt-label abstand">Deine Fehlertypen ${texte === 1 ? 'in diesem Text' : `in ${texte} bearbeiteten Texten`}</p>
    <ul class="typ-stat">${TYPEN.filter((t) => stat[t.id]).map((t) => {
      const s = stat[t.id];
      return `<li${t.id === schwach ? ' class="schwach"' : ''}><span class="kz">${esc(kuerzel(t.id))}</span><span class="name">${t.name}</span><span class="bar" aria-hidden="true"><i style="width:${Math.round((s.punkte / s.max) * 100)}%"></i></span><span class="wert">${zahl(s.punkte)} von ${s.max}</span></li>`;
    }).join('')}</ul>
    ${schwach ? `<div class="tipp"><span class="tipp-kopf">Darauf achtest du als Nächstes: ${TYP[schwach].name}</span>${esc(TYP[schwach].tipp)}</div>` : '<p class="klein">Bei allen Fehlertypen volle Punkte.</p>'}`;
  }

  function auswertungZeichnen(fokusZiel = null) {
    const quelle = ansicht === 'nachher' ? a.nachher : a.text;
    blatt.innerHTML = `<div class="rand rand-rs" aria-hidden="true"></div>
    <div class="blatt-inhalt">
      <p class="blatt-kopf">Text ${a.nr} von ${AUFGABEN.length} · ${esc(a.titel)} · Auswertung</p>
      <div class="rs-leiste">
        <div class="umschalter" role="group" aria-label="Fassung">
          <button type="button" data-ansicht="nachher" aria-pressed="${ansicht === 'nachher'}">Nachher</button>
          <button type="button" data-ansicht="vorher" aria-pressed="${ansicht === 'vorher'}">Vorher</button>
        </div>
        <p class="legende"><span class="punkt ok"></span>gefunden <span class="punkt offen"></span>nicht gefunden</p>
      </div>
      <p class="rs-text auswertung">${markiert(quelle)}</p>
      <div class="rs-detail-platz">${gewaehlt ? detailHTML(gewaehlt) : '<p class="klein leise">Tipp auf eine Markierung, dann steht hier die Erklärung.</p>'}</div>
      ${statistikHTML()}
    </div>`;
    randNeu();
    if (fokusZiel) blatt.querySelector(fokusZiel)?.focus({ preventScroll: true });
  }

  // Korrekturzeichen am Rand
  function randNeu() {
    if (modus === 'spiel') randSetzen(blatt, ids.filter((id) => det[id].t).map((id) => ({ id, text: kuerzel(a.fehler[id].typ), klasse: 'ok' })));
    else randSetzen(blatt, ids.map((id) => ({ id, text: kuerzel(a.fehler[id].typ), klasse: det[id].g ? 'ok' : 'offen' })));
  }

  // ---------- Bedienung
  blatt.addEventListener('click', (ev) => {
    if (modus === 'auswertung') {
      const m = ev.target.closest('[data-id]');
      if (m) {
        gewaehlt = m.dataset.id;
        return auswertungZeichnen(`[data-id="${gewaehlt}"]`);
      }
      const v = ev.target.closest('[data-ansicht]');
      if (v) {
        ansicht = v.dataset.ansicht;
        auswertungZeichnen(`[data-ansicht="${ansicht}"]`);
      }
      return;
    }
    const w = ev.target.closest('[data-w]');
    if (w) return wortGetippt(Number(w.dataset.w));
    const t = ev.target.closest('[data-typ]');
    if (t && offen && !det[offen].t) {
      typWahl = t.dataset.typ;
      return zeichnen({ fokusZiel: `[data-typ="${typWahl}"]` });
    }
    if (ev.target.closest('#typok')) return typFestlegen();
    const o = ev.target.closest('[data-opt]');
    if (o && verbWahl === null) return verbessern(Number(o.dataset.opt));
    if (ev.target.closest('#hinweis')) return hinweis();
    if (ev.target.closest('#abgeben')) {
      if (!offeneFehler().length || abgebenSicher) return auswerten();
      abgebenSicher = true;
      zeichnen({ fokusZiel: '#abgeben' });
    }
  });
  // Pfeiltasten wandern von Wort zu Wort, Tab springt aus dem Text heraus
  blatt.addEventListener('keydown', (ev) => {
    if (ev.target.matches('.mk, .w') && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      ev.target.click();
      return;
    }
    const w = ev.target.closest('[data-w]');
    if (!w) return;
    const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    let ziel = null;
    if (n) ziel = Math.min(Math.max(0, Number(w.dataset.w) + n), woerter.length - 1);
    if (ev.key === 'Home') ziel = 0;
    if (ev.key === 'End') ziel = woerter.length - 1;
    if (ziel === null) return;
    ev.preventDefault();
    w.tabIndex = -1;
    fokus = ziel;
    const neu = blatt.querySelector(`[data-w="${ziel}"]`);
    neu.tabIndex = 0;
    neu.focus();
  });
  // Ändert sich die Breite, verschieben sich die Zeilen: Randzeichen neu setzen
  if ('ResizeObserver' in window) {
    let breite = 0;
    new ResizeObserver(([e]) => {
      const b = Math.round(e.contentRect.width);
      if (b !== breite && blatt.isConnected) { breite = b; randNeu(); }
    }).observe(blatt);
  }

  zeichnen();
  anfangsZettel();
}

// ---------- Korrekturzeichen am Rand, auf Höhe der Zeile, in der die Stelle beginnt
function randSetzen(blatt, eintraege) {
  const rand = blatt.querySelector('.rand-rs');
  if (!rand) return;
  const oben = rand.getBoundingClientRect().top;
  const zeilen = [];
  for (const e of eintraege) {
    const el = blatt.querySelector(`.rs-text [data-id="${e.id}"]`);
    if (!el) continue;
    const y = Math.round(el.getBoundingClientRect().top - oben);
    let z = zeilen.find((x) => Math.abs(x.y - y) < 8);
    if (!z) zeilen.push((z = { y, l: [] }));
    z.l.push(e);
  }
  rand.innerHTML = zeilen.map((z) => `<span class="rk" style="top:${z.y}px">${z.l.map((e) => `<b class="${e.klasse}">${esc(e.text)}</b>`).join(' ')}</span>`).join('');
}
