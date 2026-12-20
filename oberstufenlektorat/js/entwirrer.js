// Abteilung „Satz-Entwirrer“
// Teil A Kurze Wiederholung: beste Fassung und Anschlüsse wählen, je ein Versuch.
// Teil B Schnippeln: an Kommas schneiden → Schnitte prüfen → jeden neuen Satz umbauen → Ergebnis neben der Musterlösung.
import { esc, mischen, zahl } from './util.js';
import { S } from './store.js';
import { ABTEILUNGEN } from './abteilungen.js';
import { ZEICHEN, IC } from './grafik.js';
import { LOB, KOPF, STIMMUNG, geruest, sichern, rueckmeldung, punkteZeile, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';
import { HINWEIS } from './aufgaben-entwirrer.js';
import {
  WERT, halb, bewerteSchnitte, umbauSchritte, optionenFuer, eingesetzt, saetze, satzText, text,
  vergleich, punkteSchnippeln, optionText,
} from './entwirrer-regeln.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

const STUFE = { r: 'richtig', m: 'moeglich', f: 'fehler' };
const stufeAus = (p, max) => (p === max ? 'richtig' : p >= max / 2 ? 'moeglich' : 'fehler');
const anfang = (t, n = 4) => {
  const w = t.split(/\s+/);
  return w.length > n ? `${w.slice(0, n).join(' ')} …` : t;
};

export function spielen(view, abt, st, teil, idx, ctx) {
  const g = geruest(view, abt, st, teil, idx);
  g.blatt.closest('.play')?.classList.add('play-ew');
  const k = { ...g, abt, st, teil, idx, ctx, a: g.liste[idx] };
  let stimmung = 'neutral';
  // Zettel der Chefin; sie bewegt sich nur, wenn sich ihre Haltung ändert
  k.sagen = (opt) => {
    const neu = opt.stimmung || 'neutral';
    k.rueck.innerHTML = rueckmeldung({ ...opt, stimmung: neu, auftritt: neu !== stimmung });
    stimmung = neu;
    k.rueck.querySelector('#weiter')?.addEventListener('click', opt.beiWeiter || (() => ctx.weiter(weiterZiel(abt, teil, idx, g.liste))));
  };
  k.speichern = (stufe, punkte) => {
    sichern(st, k.a, { stufe, punkte });
    ctx.gespeichert();
    g.markenNeu();
  };
  if (teil === 'a') {
    if (idx === 0 && !st.ergebnisse[k.a.id]) hinweis(k);
    else wiederholung(k);
  } else {
    schnippeln(k);
  }
}

const rand = (stufe) => `<div class="rand${stufe ? ` s-${stufe}` : ''}" aria-hidden="true">${stufe ? ZEICHEN[stufe] : ''}</div>`;
const blattHTML = (k, stufe, inhalt) => `${rand(stufe)}
  <div class="blatt-inhalt">
    <p class="blatt-kopf">Satz-Entwirrer · ${esc(k.a.titel)}${k.a.stufe ? ` · ${esc(k.a.stufe)}` : ''}</p>
    ${inhalt}
  </div>`;

// ---------- Hinweis vor der Wiederholung
function hinweis(k) {
  const sb = ABTEILUNGEN.find((x) => x.id === 'satzbau');
  const erg = S.abteilungen.satzbau?.ergebnisse || {};
  const teilStand = (t) => {
    const l = sb.aufgaben.filter((a) => a.teil === t);
    return { erl: l.filter((a) => erg[a.id]).length, n: l.length };
  };
  const c = teilStand('c');
  const d = teilStand('d');
  const fertig = c.erl === c.n && d.erl === d.n;
  k.blatt.innerHTML = blattHTML(k, '', `
    <div class="ew-hinweis">
      <p class="ew-hinweis-text">${esc(HINWEIS)}</p>
      <p class="klein">Dein Stand in der Satzbau-Werkstatt: Teil C ${c.erl} von ${c.n}, Teil D ${d.erl} von ${d.n} bearbeitet.</p>
      <div class="zeile">
        <a class="btn ${fertig ? 'sec' : 'pri'}" href="#/satzbau">Zur Satzbau-Werkstatt</a>
        <button type="button" class="btn ${fertig ? 'pri' : 'sec'}" id="los">Weiter</button>
      </div>
    </div>`);
  k.blatt.querySelector('#los').addEventListener('click', () => wiederholung(k));
  k.sagen({
    kopf: 'Erst die Grundlagen, dann die Schere.',
    inhalt: '<p class="klein">Vier kurze Aufgaben, je ein Versuch. Danach kommt das Schnippeln.</p>',
  });
}

// ---------- Teil A: beste Fassung und Anschlüsse wählen
function wiederholung(k) {
  const { a, blatt } = k;
  const n = a.schritte.length;
  const fassung = a.vorgabe ? [{ text: a.vorgabe, vorgegeben: true }] : [];
  let s = 0;
  let opts = mischen(a.schritte[0].optionen);
  let wahl = null;
  let punkte = 0;
  const fertig = () => s === n - 1 && wahl;

  function zeichnen() {
    const schritt = a.schritte[s];
    const stufe = fertig() ? stufeAus(punkte, 2) : '';
    const fassungHTML = n > 1 ? `
      <p class="blatt-label abstand">${fertig() ? 'Dein fertiger Text' : 'Deine Fassung'}</p>
      <p class="fassung${fertig() ? ' fertig' : ''}">${fassung.map((f) => `<span class="${f.vorgegeben ? 'vorgegeben' : ''}">${esc(f.text)}</span>`).join(' ')}</p>` : '';
    blatt.innerHTML = blattHTML(k, stufe, `
      <p class="blatt-label">Ausgangssatz</p><p class="ausgang">${esc(a.ausgang)}</p>
      ${fassungHTML}
      <p class="blatt-label abstand">${esc(schritt.frage)}</p>
      <div class="optionen lang" role="group" aria-label="Fassungen">${opts.map((o, i) => {
        let cls = '';
        if (wahl) cls = o === wahl ? ` gewaehlt s-${STUFE[o.s]}` : o.s === 'r' ? ' loesung' : '';
        return `<button type="button" class="opt opt-text${cls}" data-opt="${i}"${wahl ? ' disabled' : ''}>${esc(o.text)}</button>`;
      }).join('')}</div>`);
  }

  function rueck() {
    if (!wahl) {
      k.sagen({
        kopf: n > 1 ? 'Wie geht es weiter?' : 'Welche Fassung ist am besten?',
        inhalt: n > 1
          ? '<p class="klein">Der erste Satz steht schon. Wähle für die nächsten Sätze je eine Fortsetzung. Du hast einen Versuch, mehrere Fassungen können richtig sein.</p>'
          : '<p class="klein">Prüf jede Fassung: Ist jeder Satz vollständig? Ist der Sinn derselbe geblieben? Liest sie sich ohne Anstrengung? Du hast einen Versuch.</p>',
      });
      return;
    }
    const st = STUFE[wahl.s];
    const erkl = wahl.erkl ? `<p>${esc(wahl.erkl)}</p>` : '';
    if (!fertig()) {
      const kopf = { richtig: 'Passt.', moeglich: KOPF.moeglich, fehler: 'So nicht.' }[st];
      const zusatz = wahl.s === 'r' ? '' : '<p class="klein">Weiter geht es mit der richtigen Fassung.</p>';
      k.sagen({
        stufe: st, kopf, inhalt: erkl + zusatz, stimmung: STIMMUNG[st], weiter: 'Nächster Satz',
        beiWeiter: () => {
          fassung.push({ text: wahl.s === 'r' ? wahl.text : a.schritte[s].optionen.find((o) => o.s === 'r').text });
          s++;
          wahl = null;
          opts = mischen(a.schritte[s].optionen);
          zeichnen();
          rueck();
          blatt.querySelector('.opt')?.focus({ preventScroll: true });
        },
      });
      return;
    }
    const stufe = stufeAus(punkte, 2);
    const kopf = stufe === 'richtig' ? LOB[k.idx % LOB.length] : KOPF[stufe];
    const nachschlagen = stufe === 'richtig' ? '' : '<p class="klein">Die Grundlagen dazu stehen in der Satzbau-Werkstatt, Teil C und D.</p>';
    k.sagen({ stufe, kopf, inhalt: erkl + nachschlagen, punkte: punkteZeile(stufe, punkte), weiter: weiterText(k.idx, k.liste), stimmung: STIMMUNG[stufe] });
    rueckZeigen(k.rueck);
  }

  blatt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-opt]');
    if (!b || wahl) return;
    wahl = opts[Number(b.dataset.opt)];
    punkte = halb(punkte + WERT[wahl.s] * (2 / n));
    if (fertig()) {
      if (n > 1) fassung.push({ text: wahl.s === 'r' ? wahl.text : a.schritte[s].optionen.find((o) => o.s === 'r').text });
      k.speichern(stufeAus(punkte, 2), punkte);
    }
    zeichnen();
    rueck();
    if (!fertig()) k.rueck.querySelector('#weiter')?.focus({ preventScroll: true });
  });
  zeichnen();
  rueck();
}

// ---------- Teil B: Schnippeln
const PHASEN = [['schneiden', 'Schneiden'], ['pruefen', 'Prüfen'], ['umbauen', 'Umbauen'], ['ergebnis', 'Ergebnis']];

function schnippeln(k) {
  const { a, blatt } = k;
  const einschub = a.teile.find((t) => t.einschub);
  // Zu welcher Schnittstelle gehört das Komma vor Teil i? Das zweite Komma eines Einschubs gehört zum Einschub.
  const stelleVor = (i) => (a.teile[i].nachEinschub ? a.teile[i - 1].id : a.teile[i].id);
  const nummer = {};
  a.teile.forEach((t) => { if (t.einschub || t.schnitt) nummer[t.id] = Object.keys(nummer).length + 1; });

  let phase = 'schneiden';
  const roh = new Set();
  let bew = null;
  let schritte = [];
  let si = 0;
  let opts = [];
  let wahl = null;
  const ersatz = {};
  const werte = [];
  let fokusId = null;

  // ---------- Satz mit Kommas als Schnittstellen
  function satzHTML() {
    const interaktiv = phase === 'schneiden';
    return a.teile.map((t, i) => {
      const teilCls = t.einschub ? `ew-teil ew-einschub${(interaktiv ? roh : bew.final).has(t.id) ? ' an' : ''}` : 'ew-teil';
      const teilHTML = `<span class="${teilCls}"${t.einschub ? ` data-einschub="${t.id}"` : ''}>${esc(t.text)}</span>`;
      if (i === 0) return teilHTML;
      const id = stelleVor(i);
      const zweites = !!a.teile[i].nachEinschub;
      if (interaktiv) {
        const an = roh.has(id);
        const art = t.einschub || zweites ? (zweites ? ', zweites Komma des Einschubs' : ', erstes Komma des Einschubs') : '';
        return `<span role="button" tabindex="0" class="ew-komma${an ? ' an' : ''}" data-schnitt="${id}" aria-pressed="${an}" aria-label="Komma vor „${esc(anfang(t.text))}“${art}">,<span class="ew-schere">${IC.schere}</span></span> ${teilHTML}`;
      }
      // Nach dem Prüfen: endgültige Schnitte, Korrekturen farbig, Nummer zur Liste darunter
      const z = bew.zeilen.find((x) => x.id === id);
      const cls = z.ergebnis === 'ergaenzt' ? ' an ergaenzt' : z.ergebnis === 'zurueck' ? ' zurueck' : bew.final.has(id) ? ' an' : '';
      const nr = zweites ? '' : `<sup class="ew-nr">${nummer[id]}</sup>`;
      return `<span class="ew-komma fest${cls}">,${nr}</span> ${teilHTML}`;
    }).join('') + '.';
  }

  // Die Stücke, die durch die Schnitte entstehen (noch nicht umgebaut)
  function stueckeHTML(liste, { aktiv = null, fertig = false } = {}) {
    return `<ol class="ew-stuecke${fertig ? ' fertig' : ''}">${liste.map((s) => {
      const id = s[0].id;
      const offen = s[0].offen;
      const cls = id && id === aktiv ? ' aktiv' : offen ? ' offen' : '';
      return `<li class="ew-stueck${cls}">${esc(satzText(s))}</li>`;
    }).join('')}</ol>`;
  }

  function phasenHTML() {
    const i = PHASEN.findIndex(([p]) => p === phase);
    return `<ol class="ew-phasen" aria-label="Schritte">${PHASEN.map(([p, n], j) => `<li class="${j < i ? 'erledigt' : j === i ? 'jetzt' : ''}"${j === i ? ' aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
  }

  // ---------- Zeichnen je Schritt
  function zeichnen() {
    let inhalt = '';
    let stufe = '';
    if (phase === 'schneiden') {
      const vorschau = saetze(a, roh);
      inhalt = `
        <p class="ew-satz" id="ew-satz">${satzHTML()}</p>
        <div class="rs-leiste">
          <span class="rs-zaehler"><b>${roh.size}</b> ${roh.size === 1 ? 'Schnitt' : 'Schnitte'} · ${vorschau.length} ${vorschau.length === 1 ? 'Stück' : 'Stücke'}</span>
          <button type="button" class="btn pri" id="pruefen">Prüfen</button>
        </div>
        ${roh.size ? `<p class="blatt-label abstand">So liegen die Stücke nach deinen Schnitten</p>${stueckeHTML(vorschau)}` : ''}`;
    } else if (phase === 'pruefen') {
      inhalt = `
        <p class="ew-satz">${satzHTML()}</p>
        <p class="blatt-label abstand">Deine Schnitte <span class="leise">· ${zahl(bew.punkte)} von ${bew.max} Punkten</span></p>
        <ol class="ew-bewertung">${bew.zeilen.map((z) => {
          const [st, label] = ZEILE[z.s][z.ergebnis];
          return `<li class="s-${st}">
            <span class="ew-nr">${nummer[z.id]}</span>
            <div><p class="ew-zeile-kopf"><span class="ew-zeichen">${ZEICHEN[st]}</span>${z.einschub ? 'Einschub' : 'Vor'} „${esc(anfang(z.teil.text))}“ · ${label}</p><p class="ew-zeile-text">${esc(z.text)}</p></div>
          </li>`;
        }).join('')}</ol>
        ${bew.hinweise.map((h) => `<p class="hinweis">${esc(h)}</p>`).join('')}
        <div class="zeile"><button type="button" class="btn pri" id="umbauen">Weiter zum Umbauen ${IC.pfeil}</button></div>`;
    } else if (phase === 'umbauen') {
      const id = schritte[si];
      const liste = saetze(a, bew.final, ersatz);
      const stueck = liste.find((s) => s[0].id === id);
      inhalt = `
        <p class="blatt-label">Dein Text</p>
        ${stueckeHTML(liste, { aktiv: wahl ? null : id })}
        <p class="blatt-label abstand">Satz ${liste.indexOf(stueck) + 1} umbauen <span class="leise">· ${si + 1} von ${schritte.length}</span></p>
        <p class="ew-vorher">${esc(wahl ? alt[id] : satzText(stueck))}</p>
        <div class="optionen lang" role="group" aria-label="Fassungen">${opts.map((o, i) => {
          let cls = '';
          if (wahl) cls = o === wahl ? ` gewaehlt s-${STUFE[o.s]}` : o.s === 'r' ? ' loesung' : '';
          return `<button type="button" class="opt opt-text${cls}" data-opt="${i}"${wahl ? ' disabled' : ''}>${esc(o.text)}</button>`;
        }).join('')}</div>`;
    } else {
      const erg = ergebnis();
      stufe = erg.stufe;
      const liste = saetze(a, bew.final, ersatz);
      const dein = text(liste);
      const v = vergleich(a, liste);
      const gleich = dein === a.musterText;
      inhalt = `
        <p class="blatt-label">Ausgangssatz</p>
        <p class="ew-vorher">${esc(a.satz)}</p>
        <div class="ew-vergleich${gleich ? ' gleich' : ''}">
          <div><p class="blatt-label">Dein Text</p>${stueckeHTML(liste, { fertig: true })}</div>
          ${gleich ? '' : `<div><p class="blatt-label">Musterlösung</p><p class="fassung ew-muster">${esc(a.musterText)}</p></div>`}
        </div>
        ${gleich ? '<p class="klein">Dein Text stimmt genau mit der Musterlösung überein.</p>' : ''}
        <p class="ew-zahlen">Vorher: 1 Satz mit ${v.vorher} Wörtern. Nachher: ${v.anzahl} Sätze, längster Satz ${v.laengster} Wörter.</p>`;
    }
    blatt.innerHTML = blattHTML(k, stufe, `${phasenHTML()}${inhalt}`);
    if (fokusId) blatt.querySelector(`[data-schnitt="${fokusId}"]`)?.focus({ preventScroll: true });
    fokusId = null;
  }

  const alt = {}; // Stück vor dem Umbau, damit es nach der Wahl noch dasteht

  function ergebnis() {
    return punkteSchnippeln(a, bew.punkte, werte);
  }

  // ---------- Zettel je Schritt
  function rueck() {
    if (phase === 'schneiden') {
      k.sagen({
        kopf: k.idx === 0 ? 'Wo würdest du schneiden?' : 'Wo schneidest du?',
        inhalt: `<p>Tipp auf ein Komma, um dort zu schneiden. Noch einmal tippen nimmt den Schnitt zurück.</p>
          ${einschub ? '<p class="klein">In diesem Satz steckt ein Einschub zwischen zwei Kommas. Tippst du eines davon an, wird er herausgelöst und als eigener Satz vorangestellt.</p>' : ''}
          <p class="klein">Nicht jedes Komma ist eine gute Stelle. Wenn du fertig bist, tipp auf Prüfen.</p>`,
      });
    } else if (phase === 'pruefen') {
      const korr = bew.zeilen.filter((z) => z.punkt === 0).length;
      const st = korr ? (bew.punkte >= bew.max / 2 ? 'moeglich' : 'fehler') : 'richtig';
      k.sagen({
        stufe: st,
        kopf: korr ? 'Ich habe nachgeschnitten.' : 'Saubere Schnitte.',
        inhalt: `${korr ? `<p>${korr === 1 ? 'Eine Stelle habe ich' : `${korr} Stellen habe ich`} korrigiert. Die Begründung steht jeweils auf dem Blatt.</p>` : ''}
          <p class="klein">Jetzt baust du jedes neue Stück zu einem vollständigen Satz um.</p>`,
        stimmung: STIMMUNG[st],
      });
    } else if (phase === 'umbauen') {
      if (!wahl) {
        k.sagen({
          kopf: 'Mach einen eigenen Satz daraus.',
          inhalt: `<p>Welche Fassung kann allein stehen und sagt dasselbe?</p>
            <p class="klein">Ein Versuch je Satz. Danach setze ich die richtige Fassung ein.</p>`,
        });
        return;
      }
      const st = STUFE[wahl.s];
      const kopf = { richtig: 'Passt.', moeglich: KOPF.moeglich, fehler: 'So nicht.' }[st];
      const erkl = optionText(wahl);
      const letzter = si === schritte.length - 1;
      k.sagen({
        stufe: st,
        kopf,
        inhalt: `${erkl ? `<p>${esc(erkl)}</p>` : ''}${wahl.s === 'r' ? '' : '<p class="klein">Die richtige Fassung steht jetzt in deinem Text.</p>'}`,
        stimmung: STIMMUNG[st],
        weiter: letzter ? 'Zum Ergebnis' : 'Nächster Satz',
        beiWeiter: () => {
          wahl = null;
          if (letzter) {
            phase = 'ergebnis';
            const { stufe, punkte } = ergebnis();
            k.speichern(stufe, punkte);
          } else {
            si++;
            opts = mischen(optionenFuer(a, schritte[si], bew.final));
          }
          zeichnen();
          rueck();
          if (phase === 'ergebnis') rueckZeigen(k.rueck);
          else blatt.querySelector('.opt')?.focus({ preventScroll: true });
        },
      });
    } else {
      const { stufe, punkte, max } = ergebnis();
      const umbauP = punkte - bew.punkte;
      const kopf = stufe === 'richtig' ? LOB[k.idx % LOB.length] : KOPF[stufe];
      k.sagen({
        stufe,
        kopf,
        inhalt: `<p class="klein">Schnitte ${zahl(bew.punkte)} von ${bew.max} · Umbau ${zahl(umbauP)} von ${max - bew.max}</p>`,
        merke: a.merke,
        punkte: punkteZeile(stufe, punkte),
        weiter: weiterText(k.idx, k.liste),
        stimmung: STIMMUNG[stufe],
      });
    }
  }

  // ---------- Eingaben
  function umschalten(id) {
    if (phase !== 'schneiden') return;
    if (roh.has(id)) roh.delete(id);
    else roh.add(id);
    fokusId = id;
    zeichnen();
  }

  blatt.addEventListener('click', (ev) => {
    const komma = ev.target.closest('[data-schnitt]');
    if (komma) { umschalten(komma.dataset.schnitt); return; }
    if (ev.target.closest('#pruefen')) {
      bew = bewerteSchnitte(a, roh);
      schritte = umbauSchritte(a, bew.final);
      phase = 'pruefen';
      zeichnen();
      rueck();
      blatt.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (ev.target.closest('#umbauen')) {
      phase = 'umbauen';
      si = 0;
      opts = mischen(optionenFuer(a, schritte[0], bew.final));
      zeichnen();
      rueck();
      blatt.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const b = ev.target.closest('[data-opt]');
    if (b && phase === 'umbauen' && !wahl) {
      const id = schritte[si];
      const stueck = saetze(a, bew.final, ersatz).find((s) => s[0].id === id);
      alt[id] = satzText(stueck);
      wahl = opts[Number(b.dataset.opt)];
      werte.push(wahl.s);
      ersatz[id] = eingesetzt(a, id, bew.final, wahl);
      zeichnen();
      rueck();
      k.rueck.querySelector('#weiter')?.focus({ preventScroll: true });
      rueckZeigen(k.rueck);
    }
  });

  blatt.addEventListener('keydown', (ev) => {
    const komma = ev.target.closest('[data-schnitt]');
    if (!komma || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    ev.preventDefault();
    umschalten(komma.dataset.schnitt);
  });

  // Beide Kommas eines Einschubs und der Einschub selbst leuchten gemeinsam auf
  const paar = (ev, an) => {
    const komma = ev.target.closest('[data-schnitt]');
    if (!komma || !einschub || komma.dataset.schnitt !== einschub.id) return;
    blatt.querySelectorAll(`[data-schnitt="${einschub.id}"], [data-einschub="${einschub.id}"]`).forEach((el) => el.classList.toggle('paar', an));
  };
  blatt.addEventListener('mouseover', (ev) => paar(ev, true));
  blatt.addEventListener('mouseout', (ev) => paar(ev, false));
  blatt.addEventListener('focusin', (ev) => paar(ev, true));
  blatt.addEventListener('focusout', (ev) => paar(ev, false));

  zeichnen();
  rueck();
}

// Beschriftung je Schnittstelle nach dem Prüfen: [Farbe, Text]
const ZEILE = {
  r: { geschnitten: ['richtig', 'geschnitten, gut'], ergaenzt: ['fehler', 'nicht geschnitten, Schnitt ergänzt'] },
  m: { geschnitten: ['richtig', 'geschnitten, beides möglich'], nicht: ['richtig', 'nicht geschnitten, beides möglich'] },
  f: { nicht: ['richtig', 'nicht geschnitten, richtig'], zurueck: ['fehler', 'geschnitten, Schnitt zurückgenommen'] },
};
