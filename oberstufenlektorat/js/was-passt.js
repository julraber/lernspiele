// Abteilung „Was passt zusammen?“: Lückensätze mit Auswahl oder offener Eingabe
import { esc, mischen, punkteText } from './util.js';
import { PUNKTE, bewerteAuswahl, bewerteOffen, optionen, satzTeile, fuellung } from './pruefen.js';
import { ZEICHEN } from './grafik.js';
import { STIMMUNG, LOB, KOPF, geruest, sichern, punkteZeile, rueckmeldung, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

// ---------- Anonyme Meldung unbekannter Antworten (nur Aufgabe und Wort)
function melden(aufgabe, eingabe) {
  const wort = String(eingabe).trim().slice(0, 60);
  if (!wort) return;
  const schluessel = `lektorat-gemeldet:${aufgabe}:${wort.toLowerCase()}`;
  try {
    if (sessionStorage.getItem(schluessel)) return;
    sessionStorage.setItem(schluessel, '1');
  } catch {
    /* egal */
  }
  fetch('/api/lektorat/antwort', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ aufgabe, antwort: wort }),
    keepalive: true,
  }).catch(() => { /* ohne Server einfach nicht melden */ });
}

// ---------- Eine Aufgabe bearbeiten
export function spielen(view, abt, st, teil, idx, ctx) {
  const { liste, blatt, rueck, markenNeu } = geruest(view, abt, st, teil, idx);
  const a = liste[idx];
  const opts = a.offen ? [] : mischen(optionen(a));
  const anweisung = a.frage
    ? 'Wähle die passende Lösung.'
    : a.offen
      ? (teil === 'a' ? 'Trag die fehlende Präposition ein.' : 'Trag das passende Verb in der richtigen Form ein.')
      : 'Wähle das Wort, das am genauesten passt.';

  let erg = null;      // Ergebnis, sobald die Aufgabe bewertet ist
  let hinweis = null;  // Zwischenschritt: Tippfehler, Wortart, Form
  let wert = '';

  function satzHTML() {
    if (!a.satz) return '';
    const teile = satzTeile(a.satz);
    const luecken = teile.length - 1;
    const meins = erg ? fuellung(erg.eingabe, luecken) : [];
    const richtig = fuellung(a.richtig[0], luecken);
    return `<p class="satz">${teile.map((stueck, i) => {
      if (i === luecken) return esc(stueck);
      let l;
      if (!erg && a.offen && i === 0) {
        l = `<input id="eingabe" class="luecke-feld" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="Lücke" value="${esc(wert)}">`;
      } else if (!erg) {
        l = '<span class="luecke" aria-label="Lücke"></span>';
      } else if (erg.stufe === 'richtig') {
        l = `<span class="fill ok">${esc(meins[i])}</span>`;
      } else if (erg.stufe === 'moeglich') {
        l = `<span class="fill wellig">${esc(meins[i])}</span>`;
      } else if (erg.stufe === 'unbekannt') {
        l = `<span class="fill frag">${esc(meins[i])}</span>`;
      } else {
        l = `<span class="korr">${meins[i] ? `<del>${esc(meins[i])}</del>` : '<span class="luecke"></span>'}<ins>${esc(richtig[i])}</ins></span>`;
      }
      return esc(stueck) + l;
    }).join('')}</p>`;
  }

  function optionenHTML() {
    if (a.offen) return '';
    return `<div class="optionen${a.frage ? ' lang' : ''}" role="group" aria-label="Antworten">${opts.map((o, i) => {
      let cls = '';
      if (erg) {
        if (o === erg.eingabe) cls = ` gewaehlt s-${erg.stufe}`;
        else if (o === a.richtig[0]) cls = ' loesung';
      }
      return `<button type="button" class="opt${cls}" data-opt="${i}"${erg ? ' disabled' : ''}>${esc(o)}</button>`;
    }).join('')}</div>`;
  }

  function eingabeHTML() {
    if (!a.offen || erg) return '';
    let h = '';
    if (hinweis?.stufe === 'tippfehler') {
      h = `<div class="hinweis frage-tipp"><span>Meintest du „${esc(hinweis.vorschlag)}“?</span>
        <span class="knoepfe"><button type="button" class="btn sec klein" id="ja">Ja, „${esc(hinweis.vorschlag)}“</button><button type="button" class="btn sec klein" id="nein">Nein, so prüfen</button></span></div>`;
    } else if (hinweis) {
      h = `<p class="hinweis">${esc(hinweis.text)}</p>`;
    }
    return `${h}<div class="zeile"><button type="button" class="btn pri" id="pruefen">Prüfen</button><button type="button" class="link" id="aufgeben">Lösung zeigen</button></div>`;
  }

  function zeichnen() {
    blatt.innerHTML = `
      <div class="rand${erg ? ` s-${erg.stufe}` : ''}" aria-hidden="true">${erg ? ZEICHEN[erg.stufe] : ''}</div>
      <div class="blatt-inhalt">
        <p class="blatt-kopf">Manuskript · ${esc(abt.titel)}</p>
        ${a.frage ? `<p class="satz frage">${esc(a.frage)}</p>` : ''}
        ${satzHTML()}
        ${optionenHTML()}
        ${eingabeHTML()}
      </div>`;
    rueck.innerHTML = rueckHTML();
    binden();
  }

  function rueckHTML() {
    if (!erg) {
      return rueckmeldung({
        kopf: anweisung,
        inhalt: `<p class="klein">Richtig gibt ${punkteText(PUNKTE.richtig)}, möglich, aber weniger passend ${punkteText(PUNKTE.moeglich)}.</p>`,
        stimmung: hinweis ? 'nachdenklich' : 'neutral',
        auftritt: !!hinweis,
      });
    }
    const s = erg.stufe;
    const weitere = a.richtig.filter((r) => r !== erg.wort);
    let kopf, text = '', loesung = '';
    // warum: erklärt die richtige Lösung und die typischen Fehler. Bei richtiger Antwort ist es die
    // eigentliche Rückmeldung, ohne eigene Erklärung (unbekannt, Lösung gezeigt) steht es unter der Lösung.
    let warum = '';
    if (s === 'richtig') {
      kopf = LOB[idx % LOB.length];
      text = a.warum ? esc(a.warum) : '';
      if (a.offen && weitere.length) warum = `Ebenfalls richtig: ${weitere.map((w) => `„${esc(w)}“`).join(', ')}.`;
    } else {
      kopf = KOPF[s];
      text = s === 'unbekannt' ? 'Vergleiche: Ist deine Lösung gleichwertig?' : esc(erg.text);
      loesung = `<p class="loesung-zeile">Richtig ist: „${esc(a.richtig[0])}“${a.offen && a.richtig.length > 1 ? `, ebenso ${a.richtig.slice(1).map((w) => `„${esc(w)}“`).join(', ')}` : ''}</p>`;
      if (a.warum && (s === 'unbekannt' || erg.gezeigt)) warum = esc(a.warum);
    }
    return rueckmeldung({
      stufe: s,
      kopf,
      inhalt: `${text ? `<p>${text}</p>` : ''}${loesung}${warum ? `<p>${warum}</p>` : ''}${a.tipp ? `<p class="tipp">${esc(a.tipp)}</p>` : ''}`,
      punkte: punkteZeile(s, erg.punkte),
      weiter: weiterText(idx, liste),
      stimmung: STIMMUNG[s],
    });
  }

  function werten(e) {
    if (e.sammeln) melden(a.id, e.eingabe);
    if (['leer', 'tippfehler', 'wortart', 'form'].includes(e.stufe)) {
      hinweis = e;
      zeichnen();
      const f = blatt.querySelector('#eingabe');
      if (f && e.stufe !== 'tippfehler') { f.focus(); f.select(); }
      else blatt.querySelector('#ja')?.focus();
      return;
    }
    hinweis = null;
    erg = { ...e, punkte: PUNKTE[e.stufe] ?? 0 };
    sichern(st, a, erg);
    ctx.gespeichert();
    zeichnen();
    markenNeu();
    rueckZeigen(rueck);
  }

  function binden() {
    blatt.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => werten(bewerteAuswahl(a, opts[Number(b.dataset.opt)]))));
    const f = blatt.querySelector('#eingabe');
    if (f) {
      f.addEventListener('input', () => { wert = f.value; });
      f.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); werten(bewerteOffen(a, f.value)); } });
    }
    blatt.querySelector('#pruefen')?.addEventListener('click', () => werten(bewerteOffen(a, wert)));
    blatt.querySelector('#ja')?.addEventListener('click', () => { wert = hinweis.vorschlag; werten(bewerteOffen(a, wert, { ohneTippfehler: true })); });
    blatt.querySelector('#nein')?.addEventListener('click', () => werten(bewerteOffen(a, wert, { ohneTippfehler: true })));
    blatt.querySelector('#aufgeben')?.addEventListener('click', () => werten({ stufe: 'fehler', eingabe: '', gezeigt: true, text: 'Kein Problem. Merk dir die Verbindung, beim Wiederholen klappt es.' }));
    rueck.querySelector('#weiter')?.addEventListener('click', () => ctx.weiter(weiterZiel(abt, teil, idx, liste)));
  }

  zeichnen();
  const f = blatt.querySelector('#eingabe');
  if (f && window.matchMedia('(min-width: 901px)').matches) f.focus({ preventScroll: true });
}
