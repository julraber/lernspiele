// Abteilung „Satzbau-Werkstatt“
// Teil A Satzglieder ordnen · B Nachtrag reparieren · C beste Fassung · D selbst aufteilen · E frei überarbeiten
import { esc, mischen } from './util.js';
import { ZEICHEN } from './grafik.js';
import { STIMMUNG, LOB, KOPF, geruest, sichern, punkteZeile, rueckmeldung, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';
import { FELDER, felder, ordnungAus, ordnenText, bewerteOrdnung, bewerteNachtrag, nachtragStuecke, nachtragZeilen, norm, freiPruefen, gross } from './satzbau-regeln.js';
import { ziehbar } from './ziehen.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

const PUNKTE = { richtig: 2, moeglich: 1, fehler: 0, unbekannt: 0 };
// Im zweiten Versuch gibt es einen Punkt weniger
const ABZUG_ZWEITER_VERSUCH = 1;
const ALLGEMEIN_B = 'Schau, was nach dem letzten Verb (rechte Satzklammer) noch kommt.';

export function spielen(view, abt, st, teil, idx, ctx) {
  const g = geruest(view, abt, st, teil, idx);
  const k = { ...g, abt, st, teil, idx, ctx, a: g.liste[idx] };
  ({ a: ordnen, b: nachtrag, c: auswahl, d: aufteilen, e: frei })[teil](k);
}

// ---------- Gemeinsame Bausteine der Oberfläche
const rand = (stufe) => `<div class="rand${stufe ? ` s-${stufe}` : ''}" aria-hidden="true">${stufe ? ZEICHEN[stufe] : ''}</div>`;
const blattHTML = (k, stufe, inhalt) => `${rand(stufe)}
  <div class="blatt-inhalt">
    <p class="blatt-kopf">Werkstatt${k.a.titel ? ` · ${esc(k.a.titel)}` : ''}</p>
    ${inhalt}
  </div>`;
const ausgangHTML = (a) => `<p class="blatt-label">Ausgangssatz</p><p class="ausgang">${esc(a.ausgang)}</p>${a.anmerkung ? `<p class="klein">${esc(a.anmerkung)}</p>` : ''}`;

function satzklammer(zeilen) {
  const zelle = (z, f, name) => {
    // „und“ vor einem leeren Vorfeld gehört zu keinem Feld
    if (f === 'vf' && z.kon && !z.vf) return `<span class="sk-c sk-vf sk-nurkon" role="cell" data-name="Bindewort, Vorfeld leer"><span class="sk-kon">${esc(z.kon)}</span></span>`;
    const kon = f === 'vf' && z.kon ? `<span class="sk-kon">${esc(z.kon)}</span> ` : '';
    const text = z[f] ? esc(z[f]) : '';
    const leer = !kon && !text;
    return `<span class="sk-c sk-${f}${leer ? ' leer' : ''}" role="cell" data-name="${name}">${leer ? '<span class="sk-strich" aria-label="leer">–</span>' : kon + text}</span>`;
  };
  return `<figure class="sk-box">
    <figcaption class="blatt-label">In der Satzklammer</figcaption>
    <div class="sk" role="table" aria-label="Felder des Satzes">
      <div class="sk-zeile sk-kopf" role="row">${FELDER.map(([, n]) => `<span class="sk-h" role="columnheader">${n.replace(' Satzklammer', '<br>Klammer')}</span>`).join('')}</div>
      ${zeilen.map((z) => `<div class="sk-zeile" role="row">${FELDER.map(([f, n]) => zelle(z, f, n)).join('')}</div>`).join('')}
    </div>
  </figure>`;
}

// Ergebnis speichern und Kästchen oben auffrischen
function speichern(k, stufe, punkte) {
  sichern(k.st, k.a, { stufe, punkte });
  k.ctx.gespeichert();
  k.markenNeu();
}

// Zettel rechts setzen; der Weiter-Knopf führt zur nächsten Aufgabe
function zettel(k, opt) {
  k.rueck.innerHTML = rueckmeldung(opt);
  k.rueck.querySelector('#weiter')?.addEventListener('click', () => (opt.vorWeiter ? opt.vorWeiter() : null, k.ctx.weiter(weiterZiel(k.abt, k.teil, k.idx, k.liste))));
}

function abschlussZettel(k, { stufe, punkte, inhalt, versuch = 1 }) {
  let kopf = stufe === 'richtig' ? LOB[k.idx % LOB.length] : KOPF[stufe];
  if (stufe === 'richtig' && versuch === 2) kopf = 'Im zweiten Anlauf sitzt es.';
  zettel(k, { stufe, kopf, inhalt, merke: k.a.merke, punkte: punkteZeile(stufe, punkte), weiter: weiterText(k.idx, k.liste), stimmung: STIMMUNG[stufe] });
  rueckZeigen(k.rueck);
}

const punkteFuer = (stufe, versuch) => Math.max(0, PUNKTE[stufe] - (versuch === 2 ? ABZUG_ZWEITER_VERSUCH : 0));

// Linie mit Bausteinen. Ist ein Baustein gewählt, erscheinen Lücken zum Antippen.
function linieHTML({ a, linie, text, gewaehlt = null, beweglich = () => false, knoepfe = false, klasse = () => '', komma = () => false }) {
  const p = gewaehlt === null ? -1 : linie.indexOf(gewaehlt);
  const rest = linie.length - (p >= 0 ? 1 : 0);
  const spalt = (pos) => `<button type="button" class="spalt" data-pos="${pos}" aria-label="${esc(a.bloecke[gewaehlt].t)} hier einsetzen"></button>`;
  let h = '';
  let n = 0;
  linie.forEach((id, pos) => {
    if (id !== gewaehlt) {
      if (p >= 0 && n !== p) h += spalt(n);
      n++;
    }
    const t = esc(text(id, pos));
    const cls = `bs${id === gewaehlt ? ' gewaehlt' : ''}${klasse(id)}`;
    h += knoepfe || beweglich(id)
      ? `<button type="button" class="${cls}" data-b="${id}"${beweglich(id) ? ' data-zieh' : ''}${id === gewaehlt ? ' aria-pressed="true"' : ''}>${t}</button>`
      : `<span class="${cls}" data-b="${id}">${t}</span>`;
    if (komma(id, pos)) h += '<span class="komma" aria-hidden="true">,</span>';
  });
  if (p >= 0 && rest !== p) h += spalt(rest);
  return h;
}

// Nach dem Neuzeichnen den Fokus auf einen Baustein zurücksetzen (Tastaturbedienung)
const fokussieren = (blatt, id) => { if (id !== null) blatt.querySelector(`[data-b="${id}"]`)?.focus({ preventScroll: true }); };

// ---------- Teil A: Satzglieder ordnen
function ordnen(k) {
  const { a, blatt, rueck } = k;
  const alle = a.bloecke.map((_, i) => i);
  let ablage = mischen(alle);
  for (let n = 0; n < 20 && a.richtig.some((r) => norm(r) === norm(ordnenText(a, ablage))); n++) ablage = mischen(alle);
  let linie = [];
  let gewaehlt = null;
  let versuch = 1;
  let erg = null;
  let fertig = false;
  let fokus = null;
  let rueckStand = '';

  function setzen(id, art, pos) {
    linie = linie.filter((i) => i !== id);
    ablage = ablage.filter((i) => i !== id);
    if (art === 'linie') linie.splice(Math.min(pos, linie.length), 0, id);
    else ablage.push(id);
    gewaehlt = null;
    fokus = id;
    zeichnen();
  }

  function zeichnen() {
    const stufe = fertig ? erg.stufe : '';
    const mark = erg && (!fertig || erg.stufe === 'fehler') ? erg.mark : [];
    const muster = fertig && erg.stufe !== 'richtig';
    const ordnung = fertig ? (erg.stufe === 'richtig' ? linie : ordnungAus(a.bloecke, a.richtig[0])) : null;
    const zeilen = ordnung ? [...(a.vorgabe ? [a.vorgabe.felder] : []), felder(ordnung.map((i) => a.bloecke[i]), { anfang: !a.vorgabe })] : null;
    const klasse = (id) => (mark.includes(id) ? ' markiert' : fertig && erg.stufe === 'richtig' ? ' ok' : fertig && erg.stufe === 'moeglich' ? ' wellig' : '');
    blatt.innerHTML = blattHTML(k, stufe, `
      ${a.vorsatz ? `<p class="vorsatz"><span class="blatt-label">Davor steht</span> ${esc(a.vorsatz)}</p>` : ''}
      <div class="linie" data-ziel="linie" aria-label="Dein Satz">
        ${a.vorgabe ? `<span class="fest">${esc(a.vorgabe.text)}</span>` : ''}
        ${linie.length ? '' : '<span class="linie-leer">Tipp die Bausteine unten an oder zieh sie hierher</span>'}
        ${linieHTML({ a, linie, gewaehlt, text: (id, pos) => (pos === 0 && !a.vorgabe ? gross(a.bloecke[id].t) : a.bloecke[id].t), beweglich: () => !fertig, klasse })}
        <span class="ende" aria-hidden="true"></span><span class="fest">.</span>
      </div>
      ${fertig ? '' : `
      <div class="ablage" data-ziel="ablage" aria-label="Bausteine, die noch nicht im Satz stehen">
        ${ablage.map((id) => `<button type="button" class="bs" data-b="${id}" data-zieh>${esc(a.bloecke[id].t)}</button>`).join('')}
        ${!ablage.length ? `<span class="ablage-leer">${gewaehlt !== null ? 'Hier ablegen, um ihn aus dem Satz zu nehmen' : 'Alle Bausteine stehen im Satz'}</span>` : ''}
        ${gewaehlt !== null ? `<button type="button" class="link" id="zurueck">„${esc(a.bloecke[gewaehlt].t)}“ zurücklegen</button>` : ''}
      </div>
      <p class="bedienung">Antippen setzt einen Baustein ans Satzende. Zum Umstellen einen Baustein im Satz antippen und dann eine Lücke wählen, oder ziehen. Tastatur: Pfeiltasten verschieben, Entfernen legt zurück.</p>
      <div class="zeile">
        <button type="button" class="btn pri" id="pruefen"${ablage.length ? ' disabled' : ''}>Prüfen</button>
        ${linie.length ? '<button type="button" class="link" id="leeren">Alle zurücklegen</button>' : ''}
      </div>`}
      ${muster ? `<div class="muster"><p class="blatt-label">Musterlösung</p><p class="muster-satz">${a.vorgabe ? `${esc(a.vorgabe.text)} ` : ''}${esc(a.richtig[0])}</p></div>` : ''}
      ${zeilen ? satzklammer(zeilen) : ''}`);
    zeichneRueck();
    fokussieren(blatt, fokus);
    fokus = null;
  }

  function zeichneRueck() {
    const stand = `${fertig}|${versuch}|${erg?.stufe}|${erg?.regel}`;
    if (stand === rueckStand) return;
    rueckStand = stand;
    if (fertig) {
      const p = punkteFuer(erg.stufe, versuch);
      const inhalt = erg.stufe === 'richtig' ? (a.warum ? `<p>${esc(a.warum)}</p>` : '') : `<p>${esc(erg.text)}</p>${erg.stufe === 'fehler' ? '<p class="klein">Die Musterlösung steht jetzt auf dem Blatt.</p>' : ''}`;
      abschlussZettel(k, { stufe: erg.stufe, punkte: p, inhalt, versuch });
    } else if (erg) {
      zettel(k, { stufe: 'fehler', kopf: 'Noch nicht.', inhalt: `<p>${esc(erg.text)}</p><p class="klein">Du hast noch einen Versuch. Die markierten Bausteine zeigen, wo es hakt.</p>`, stimmung: 'skeptisch' });
    } else {
      zettel(k, {
        kopf: 'Bau aus den Bausteinen einen Satz.',
        inhalt: `<p class="klein">Richtig gibt 2 Punkte, möglich, aber weniger passend 1 Punkt. Du hast zwei Versuche, im zweiten gibt es einen Punkt weniger.</p>`,
        auftritt: false,
      });
    }
  }

  function pruefen() {
    const e = bewerteOrdnung(a, linie);
    gewaehlt = null;
    erg = e;
    if (e.stufe === 'fehler' && versuch === 1) {
      versuch = 2;
      zeichnen();
      rueckZeigen(rueck);
      return;
    }
    fertig = true;
    speichern(k, e.stufe, punkteFuer(e.stufe, versuch));
    rueckStand = '';
    zeichnen();
  }

  blatt.addEventListener('click', (ev) => {
    if (fertig) return;
    const sp = ev.target.closest('.spalt');
    if (sp) return setzen(gewaehlt, 'linie', Number(sp.dataset.pos));
    if (ev.target.closest('#pruefen')) return pruefen();
    if (ev.target.closest('#zurueck')) return setzen(gewaehlt, 'ablage');
    if (ev.target.closest('#leeren')) { ablage = [...ablage, ...linie]; linie = []; gewaehlt = null; return zeichnen(); }
    const c = ev.target.closest('button[data-b]');
    if (c) {
      const id = Number(c.dataset.b);
      if (ablage.includes(id)) return setzen(id, 'linie', linie.length);
      gewaehlt = gewaehlt === id ? null : id;
      fokus = id;
      return zeichnen();
    }
    if (gewaehlt !== null && ev.target.closest('.ablage')) setzen(gewaehlt, 'ablage');
  });
  blatt.addEventListener('keydown', (ev) => {
    if (fertig) return;
    const c = ev.target.closest('.linie button[data-b]');
    if (!c) return;
    const id = Number(c.dataset.b);
    const p = linie.indexOf(id);
    if (ev.key === 'ArrowLeft' && p > 0) setzen(id, 'linie', p - 1);
    else if (ev.key === 'ArrowRight' && p < linie.length - 1) setzen(id, 'linie', p + 1);
    else if (ev.key === 'Delete' || ev.key === 'Backspace') setzen(id, 'ablage');
    else if (ev.key === 'Escape' && gewaehlt !== null) { gewaehlt = null; fokus = id; zeichnen(); } else return;
    ev.preventDefault();
  });
  ziehbar(blatt, (id, art, pos) => { if (!fertig) setzen(id, art, pos); });
  zeichnen();
}

// ---------- Teil B: Nachtrag reparieren
function nachtrag(k) {
  const { a, blatt, rueck } = k;
  const start = a.bloecke.map((_, i) => i);
  const nId = a.bloecke.findIndex((b) => b.nachtrag);
  let linie = [...start];
  let schritt = 1;
  let bewegt = null;
  let versuch = 1;
  let erg = null; // { stufe, text, mark }
  let fertig = false;
  let vergleich = false; // B5: Vergleich angetippt, darf trotzdem verschoben werden
  let fokus = null;
  let rueckStand = '';

  function zeichnen() {
    const stufe = fertig ? erg.stufe : '';
    const mark = erg && (!fertig || erg.stufe === 'fehler') ? erg.mark || [] : [];
    const stuecke = nachtragStuecke(a, linie, bewegt);
    const klasse = (id) => (mark.includes(id) ? ' markiert' : fertig && id === bewegt && erg.stufe === 'richtig' ? ' ok' : fertig && id === bewegt && erg.stufe === 'moeglich' ? ' wellig' : '');
    const zeigeMuster = fertig && erg.stufe !== 'richtig';
    let zeilen = null;
    if (fertig) {
      zeilen = erg.stufe === 'richtig' ? nachtragZeilen(a, linie, bewegt) : nachtragZeilen(a, ordnungAus(a.bloecke, a.richtig[0]), nId);
    }
    const okKnopf = !fertig && (schritt === 1 || vergleich);
    blatt.innerHTML = blattHTML(k, stufe, `
      <p class="blatt-label">${schritt === 1 && !fertig ? 'Welcher Baustein ist nachgeschoben?' : fertig ? 'Dein Satz' : `Wohin gehört „${esc(a.bloecke[bewegt].t)}“?`}</p>
      <div class="linie linie-satz" data-ziel="linie" aria-label="Der Satz">
        ${linieHTML({
          a, linie, gewaehlt: !fertig && schritt === 2 ? bewegt : null,
          text: (id, pos) => stuecke[pos].t,
          knoepfe: !fertig && schritt === 1,
          beweglich: (id) => !fertig && schritt === 2 && id === bewegt,
          klasse,
          komma: (id, pos) => stuecke[pos].komma,
        })}
        <span class="ende" aria-hidden="true"></span><span class="fest">.</span>
      </div>
      ${!fertig && schritt === 2 ? '<p class="bedienung">Zieh den Baustein an seine Stelle oder tipp auf eine Lücke. Tastatur: Pfeiltasten verschieben.</p>' : ''}
      ${fertig ? '' : `<div class="zeile">
        ${schritt === 2 ? '<button type="button" class="btn pri" id="pruefen">Prüfen</button>' : ''}
        ${okKnopf ? '<button type="button" class="btn sec" id="inOrdnung">Der Satz ist in Ordnung</button>' : ''}
      </div>`}
      ${zeigeMuster ? `<div class="muster"><p class="blatt-label">Musterlösung</p><p class="muster-satz">${esc(a.richtig[0])}</p></div>` : ''}
      ${zeilen ? satzklammer(zeilen) : ''}`);
    zeichneRueck();
    fokussieren(blatt, fokus);
    fokus = null;
  }

  function zeichneRueck() {
    const stand = `${fertig}|${versuch}|${schritt}|${erg?.stufe}|${erg?.text}|${vergleich}`;
    if (stand === rueckStand) return;
    rueckStand = stand;
    if (fertig) {
      const p = punkteFuer(erg.stufe, versuch);
      let inhalt = erg.stufe === 'richtig' ? (a.warum ? `<p>${esc(a.warum)}</p>` : '') : `<p>${esc(erg.text)}</p>`;
      if (erg.stufe === 'fehler') inhalt += '<p class="klein">Die Musterlösung steht jetzt auf dem Blatt.</p>';
      if (a.nachher) inhalt += `<p class="nachher">${esc(a.nachher)}</p>`;
      abschlussZettel(k, { stufe: erg.stufe, punkte: p, inhalt, versuch });
    } else if (erg) {
      zettel(k, { stufe: 'fehler', kopf: 'Noch nicht.', inhalt: `<p>${esc(erg.text)}</p><p class="klein">Du hast noch einen Versuch.</p>`, stimmung: 'skeptisch' });
    } else if (vergleich) {
      zettel(k, { kopf: 'Gut aufgepasst.', inhalt: `<p>${esc(a.vergleichHinweis)}</p><p class="klein">Du kannst den Satz so lassen oder den Vergleich trotzdem verschieben.</p>`, stimmung: 'nachdenklich' });
    } else if (schritt === 2) {
      zettel(k, { kopf: 'Richtig erkannt.', inhalt: `<p>„${esc(a.bloecke[bewegt].t)}“ ist nachgeschoben. Setz es jetzt an die Stelle, an die es gehört.</p>`, stimmung: 'zufrieden' });
    } else {
      zettel(k, {
        kopf: 'Welcher Baustein wirkt nachgeschoben?',
        inhalt: '<p class="klein">Tipp ihn an. Ist nichts nachgeschoben, wähle „Der Satz ist in Ordnung“. Du hast zwei Versuche, im zweiten gibt es einen Punkt weniger.</p>',
        auftritt: false,
      });
    }
  }

  function abschliessen(e) {
    erg = e;
    fertig = true;
    speichern(k, e.stufe, punkteFuer(e.stufe, versuch));
    zeichnen();
  }

  function fehler(text, mark) {
    if (versuch === 1) {
      versuch = 2;
      erg = { stufe: 'fehler', text, mark };
      zeichnen();
      rueckZeigen(rueck);
    } else {
      abschliessen({ stufe: 'fehler', text, mark });
    }
  }

  function antippen(id) {
    if (!a.inOrdnung && id === nId) {
      schritt = 2;
      bewegt = id;
      erg = null;
      fokus = id;
      zeichnen();
    } else if (a.inOrdnung && a.bloecke[id].vgl) {
      schritt = 2;
      bewegt = id;
      vergleich = true;
      erg = null;
      fokus = id;
      zeichnen();
    } else {
      fehler(ALLGEMEIN_B, [id]);
    }
  }

  function verschieben(pos) {
    linie = linie.filter((i) => i !== bewegt);
    linie.splice(Math.min(pos, linie.length), 0, bewegt);
    if (erg && !fertig) erg = { ...erg, mark: [] };
    fokus = bewegt;
    zeichnen();
  }

  blatt.addEventListener('click', (ev) => {
    if (fertig) return;
    if (ev.target.closest('#inOrdnung')) {
      if (a.inOrdnung) {
        linie = [...start];
        bewegt = null;
        return abschliessen({ stufe: 'richtig', mark: [] });
      }
      return fehler(ALLGEMEIN_B, []);
    }
    if (ev.target.closest('#pruefen')) {
      const e = bewerteNachtrag(a, linie, bewegt);
      if (e.stufe === 'fehler') return fehler(e.text, e.mark);
      return abschliessen(e);
    }
    const sp = ev.target.closest('.spalt');
    if (sp) return verschieben(Number(sp.dataset.pos));
    const c = ev.target.closest('button[data-b]');
    if (c && schritt === 1) antippen(Number(c.dataset.b));
  });
  blatt.addEventListener('keydown', (ev) => {
    if (fertig || schritt !== 2 || !ev.target.closest('[data-zieh]')) return;
    const p = linie.indexOf(bewegt);
    if (ev.key === 'ArrowLeft' && p > 0) verschieben(p - 1);
    else if (ev.key === 'ArrowRight' && p < linie.length - 1) verschieben(p + 1);
    else return;
    ev.preventDefault();
  });
  ziehbar(blatt, (id, art, pos) => { if (!fertig && art === 'linie') verschieben(pos); });
  zeichnen();
}

// ---------- Teil C: beste Fassung wählen
function auswahl(k) {
  const { a, blatt } = k;
  const opts = mischen(a.optionen);
  let wahl = null;

  function zeichnen() {
    blatt.innerHTML = blattHTML(k, wahl?.stufe, `
      ${ausgangHTML(a)}
      <p class="blatt-label abstand">Welche Überarbeitung ist am besten?</p>
      <div class="optionen lang" role="group" aria-label="Fassungen">${opts.map((o, i) => {
        let cls = '';
        if (wahl) cls = o === wahl ? ` gewaehlt s-${o.stufe}` : o.stufe === 'richtig' ? ' loesung' : '';
        return `<button type="button" class="opt opt-text${cls}" data-opt="${i}"${wahl ? ' disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>`);
  }

  blatt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-opt]');
    if (!b || wahl) return;
    wahl = opts[Number(b.dataset.opt)];
    const p = PUNKTE[wahl.stufe];
    speichern(k, wahl.stufe, p);
    zeichnen();
    abschlussZettel(k, { stufe: wahl.stufe, punkte: p, inhalt: wahl.erkl ? `<p>${esc(wahl.erkl)}</p>` : '' });
  });
  zeichnen();
  zettel(k, {
    kopf: 'Welche Fassung ist am besten?',
    inhalt: '<p class="klein">Prüf jede Fassung: Ist jeder Satz vollständig? Ist der Sinn derselbe geblieben? Liest sie sich ohne Anstrengung?</p>',
    auftritt: false,
  });
}

// ---------- Teil D: selbst aufteilen
function aufteilen(k) {
  const { a, blatt } = k;
  const fassung = [];
  const umwege = new Set(); // Schritte, die nicht beim ersten Mal saßen
  let s = 0;
  let gesperrt = new Set();
  let opts = [];
  let letzte = null;
  let fertig = false;

  function vor() {
    while (s < a.schritte.length && a.schritte[s].vorgegeben) fassung.push({ text: a.schritte[s++].vorgegeben, vorgegeben: true });
    if (s < a.schritte.length) opts = mischen(a.schritte[s].optionen);
  }

  function zeichnen() {
    const stufe = fertig ? ergebnis().stufe : '';
    const nr = fassung.length + 1;
    blatt.innerHTML = blattHTML(k, stufe, `
      ${ausgangHTML(a)}
      <p class="blatt-label abstand">${fertig ? 'Dein fertiger Text' : 'Deine Fassung'}</p>
      <p class="fassung${fertig ? ' fertig' : ''}">${fassung.map((f) => `<span class="${f.vorgegeben ? 'vorgegeben' : ''}">${esc(f.text)}</span>`).join(' ') || '<span class="leise">Noch kein Satz</span>'}</p>
      ${fertig ? '' : `
      <p class="blatt-label abstand">${esc(a.schritte[s].frage)} <span class="leise">· Satz ${nr}</span></p>
      <div class="optionen lang" role="group" aria-label="Fortsetzungen">${opts.map((o, i) => {
        const weg = gesperrt.has(o);
        return `<button type="button" class="opt opt-text${weg ? ' gewaehlt s-fehler' : ''}" data-opt="${i}"${weg ? ' disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>`}`);
  }

  function ergebnis() {
    const p = Math.max(0, 2 - umwege.size);
    return { punkte: p, stufe: p === 2 ? 'richtig' : p === 1 ? 'moeglich' : 'fehler' };
  }

  function zeichneRueck() {
    if (fertig) {
      const { stufe, punkte } = ergebnis();
      const inhalt = `${letzte?.erkl ? `<p>${esc(letzte.erkl)}</p>` : ''}<p class="klein">${umwege.size ? `${umwege.size === 1 ? 'Ein Schritt saß' : 'Zwei Schritte saßen'} nicht beim ersten Mal. ` : ''}Dein fertiger Text steht jetzt auf dem Blatt.</p>`;
      abschlussZettel(k, { stufe, punkte, inhalt });
      return;
    }
    if (!letzte) {
      zettel(k, {
        kopf: 'Teil den Satz Schritt für Schritt auf.',
        inhalt: '<p class="klein">Wähle für jeden neuen Satz die beste Fortsetzung. Jeder Schritt, der nicht beim ersten Mal sitzt, kostet einen Punkt.</p>',
        auftritt: false,
      });
      return;
    }
    const kopf = { richtig: 'Passt.', moeglich: KOPF.moeglich, fehler: 'So nicht.' }[letzte.stufe];
    const weiter = letzte.stufe === 'fehler' ? 'Wähle eine andere Fortsetzung.' : 'Weiter mit dem nächsten Satz.';
    zettel(k, { stufe: letzte.stufe, kopf, inhalt: `${letzte.erkl ? `<p>${esc(letzte.erkl)}</p>` : ''}<p class="klein">${weiter}</p>`, stimmung: STIMMUNG[letzte.stufe] });
  }

  blatt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-opt]');
    if (!b || fertig) return;
    const o = opts[Number(b.dataset.opt)];
    letzte = o;
    if (o.stufe !== 'richtig') umwege.add(s);
    if (o.stufe === 'fehler') {
      gesperrt.add(o);
    } else {
      fassung.push({ text: o.text });
      s++;
      gesperrt = new Set();
      vor();
      if (s >= a.schritte.length) {
        fertig = true;
        const { stufe, punkte } = ergebnis();
        speichern(k, stufe, punkte);
      }
    }
    zeichnen();
    zeichneRueck();
    if (fertig) rueckZeigen(k.rueck);
  });
  vor();
  zeichnen();
  zeichneRueck();
}

// ---------- Teil E: frei überarbeiten
function frei(k) {
  const { a, blatt, st } = k;
  st.entwuerfe = st.entwuerfe || {};
  let text = st.entwuerfe[a.id] || '';
  let hinweise = null;
  let muster = false;

  function zeichnen() {
    blatt.innerHTML = blattHTML(k, muster ? 'bearbeitet' : '', `
      ${ausgangHTML(a)}
      <label class="blatt-label abstand" for="fassung">Deine Fassung</label>
      <textarea id="fassung" class="fassung-feld" rows="6" spellcheck="true">${esc(text)}</textarea>
      ${muster ? '' : `<div class="zeile">
        <button type="button" class="btn pri" id="pruefen">Prüfen</button>
        ${hinweise ? '<button type="button" class="btn sec" id="muster">Musterlösung zeigen</button>' : ''}
      </div>`}
      ${muster ? `
      <div class="muster"><p class="blatt-label">Musterlösung</p><p class="muster-satz">${esc(a.muster)}</p></div>
      ${satzklammer(a.musterFelder)}
      <fieldset class="checkliste">
        <legend class="blatt-label">Checkliste zur Selbstkontrolle</legend>
        ${a.checkliste.map((c, i) => `<label><input type="checkbox" id="ck${i}"> <span>${esc(c)}</span></label>`).join('')}
      </fieldset>` : ''}`);
    blatt.querySelector('#fassung').addEventListener('input', (ev) => { text = ev.target.value; });
  }

  function zeichneRueck() {
    if (muster) {
      zettel(k, {
        stufe: 'bearbeitet',
        kopf: 'Vergleiche mit der Musterlösung.',
        inhalt: '<p>Geh die Checkliste auf dem Blatt durch und hake ab, was bei dir stimmt. Sie passt auch für jeden eigenen Aufsatz.</p>',
        punkte: 'Für diese Aufgabe gibt es keine Punkte, nur die Markierung „bearbeitet“.',
        weiter: weiterText(k.idx, k.liste),
        stimmung: 'zufrieden',
        vorWeiter: () => speichern(k, 'bearbeitet', 0),
      });
      return;
    }
    if (!hinweise) {
      zettel(k, {
        kopf: 'Schreib den Satz neu.',
        inhalt: '<p class="klein">Teile ihn in kürzere Sätze, ohne Inhalt zu verlieren. Danach prüft das Programm drei Dinge: Satzlänge, Inhalt und Satzanfänge. Es bewertet nicht, es gibt Hinweise.</p>',
        auftritt: false,
      });
      return;
    }
    if (hinweise[0]?.art === 'leer') {
      zettel(k, { kopf: 'Noch leer.', inhalt: `<p>${esc(hinweise[0].text)}</p>`, stimmung: 'nachdenklich' });
      return;
    }
    zettel(k, hinweise.length
      ? { kopf: 'Mir ist etwas aufgefallen.', inhalt: `<ul class="hinweise">${hinweise.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul><p class="klein">Überarbeite deine Fassung und prüfe noch einmal, oder vergleiche mit der Musterlösung.</p>`, stimmung: 'nachdenklich' }
      : { kopf: 'Mir ist nichts aufgefallen.', inhalt: '<p>Satzlänge, Inhalt und Satzanfänge sehen gut aus. Vergleiche jetzt mit der Musterlösung.</p>', stimmung: 'zufrieden' });
  }

  blatt.addEventListener('click', (ev) => {
    if (ev.target.closest('#pruefen')) {
      hinweise = freiPruefen(a, text);
      st.entwuerfe[a.id] = text;
      k.ctx.gespeichert();
      zeichnen();
      zeichneRueck();
      rueckZeigen(k.rueck);
    } else if (ev.target.closest('#muster')) {
      muster = true;
      st.entwuerfe[a.id] = text;
      zeichnen();
      zeichneRueck();
    }
  });
  zeichnen();
  zeichneRueck();
}
