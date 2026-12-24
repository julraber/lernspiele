// Stockwerk 1: Schließfächer. Endziffern für 2, 5 und 10.
import { FAECHER, FUNDE, FUND_NAME } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { fund } from './grafik.js';
import { esc, icon, stockwerkSeite, funk, hilfeHtml, fortschrittAktualisieren, szeneBetreten, warte } from './ui.js';

export function start(app, ctx) {
  let uebung = null; // Zahlen der freiwilligen Übungsrunde

  app.innerHTML = stockwerkSeite(1, {
    auftrag: 'Auf jedem Fach steht eine Zahl. Schalte alle Lampen ein, durch deren Zahl sie sich teilen lässt. Passt keine, drücke „Keine passt“. Dann zieh den Griff.',
    inhalt: '<div class="faecher-schrank"><div class="faecher" data-faecher></div></div><div class="uebung-leiste" data-uebung hidden></div>',
    wandOpt: { lampe: 300, seed: 3 },
  });
  const root = app.firstElementChild;
  const wandEl = root.querySelector('[data-faecher]');
  const fr = funk(root, Sp.anzahlGeloest(1) ? 'Weiter geht es. Die Lampen leuchten, wenn du sie antippst. Achte nur auf die letzte Ziffer.' : 'Willkommen im Bankhaus. Hier unten sind acht Schließfächer. Für 2, 5 und 10 reicht ein Blick auf die letzte Ziffer.');

  const zustand = {}; // Index -> { gewaehlt: Set, keine }

  function zahlen() { return uebung || FAECHER; }
  const idVon = (n) => (uebung ? null : Sp.ID.fach(n));

  function fachHtml(n, i) {
    const id = idVon(n);
    const offen = id ? Sp.istGeloest(id) : false;
    const fundName = FUNDE[i % FUNDE.length];
    const lampen = M.LAMPEN.map((t) => `<button type="button" class="lampe" data-t="${t}" aria-pressed="false" aria-label="Lampe ${t}"><span class="lampe-glas"><span class="lampe-zahl">${t}</span></span></button>`).join('');
    const richtige = M.lampenFuer(n);
    return `<div class="fach${offen ? ' offen' : ''}" data-i="${i}" data-n="${n}">
      <div class="fach-innen" aria-hidden="${offen ? 'false' : 'true'}">
        ${fund(fundName)}
        <p class="fach-innen-zahl">${n}</p>
        <p class="fach-innen-lampen">${icon('haken', 14)} ${richtige.length ? richtige.join(' · ') : 'keine'}</p>
      </div>
      <div class="fach-tuer" ${offen ? 'inert' : ''}>
        <span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span><span class="niete" aria-hidden="true"></span>
        <div class="schild"><span class="schild-zahl">${n}</span><span class="schild-status" aria-hidden="true"></span></div>
        <div class="lampen" role="group" aria-label="Lampen für ${n}">${lampen}</div>
        <button type="button" class="keine" aria-pressed="false">Keine passt</button>
        <button type="button" class="griff"><span class="griff-stange" aria-hidden="true"></span><span>Griff ziehen</span></button>
      </div>
    </div>`;
  }

  function zeichnen() {
    wandEl.innerHTML = zahlen().map(fachHtml).join('');
    zahlen().forEach((n, i) => { zustand[i] = { gewaehlt: new Set(), keine: false }; });
    uebungsLeiste();
  }

  function uebungsLeiste() {
    const el = root.querySelector('[data-uebung]');
    const alle = FAECHER.every((n) => Sp.istGeloest(Sp.ID.fach(n)));
    el.hidden = !(alle || uebung);
    el.innerHTML = uebung
      ? `<p>Übungsrunde mit neuen Zahlen. Sie zählt nicht für den Fortschritt.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Neue Fächer</button>`
      : `<p>Alle acht Fächer sind offen.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Mit neuen Zahlen üben</button>`;
  }

  function lampenAnzeigen(fachEl, z) {
    fachEl.querySelectorAll('.lampe').forEach((b) => {
      const an = z.gewaehlt.has(Number(b.dataset.t));
      b.classList.toggle('an', an);
      b.setAttribute('aria-pressed', String(an));
    });
    const k = fachEl.querySelector('.keine');
    k.classList.toggle('an', z.keine);
    k.setAttribute('aria-pressed', String(z.keine));
    fachEl.classList.remove('falsch');
  }

  function werkzeug(n) {
    const e = M.endziffer(n);
    const zeilen = M.LAMPEN.map((t) => `<tr><th scope="row">${t}</th><td>${M.ENDZIFFERN[t].join(', ')}</td></tr>`).join('');
    return {
      titel: 'Endziffern-Lupe',
      html: `<div class="lupe-zeile"><span class="lupe-zahl">${String(n).slice(0, -1)}<span class="lupe-end">${e}</span></span><span>Letzte Ziffer: ${e}</span></div>
        <table class="regel-tabelle"><thead><tr><th scope="col">Lampe</th><th scope="col">passende Endziffern</th></tr></thead><tbody>${zeilen}</tbody></table>`,
    };
  }

  function beispiel(n) {
    const k = M.aehnlichesFach(n);
    return { titel: `So prüfe ich: Fach ${k}`, html: `<ol class="schritte">${M.beispielFach(k).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` };
  }

  async function pruefen(fachEl) {
    const i = Number(fachEl.dataset.i);
    const n = Number(fachEl.dataset.n);
    const z = zustand[i];
    const erg = M.pruefeFach(n, [...z.gewaehlt], z.keine);
    const id = idVon(n);
    const ort = `Fach ${n}`;
    if (erg.leer) { fr.sag(erg.text, { ort, haltung: 'zeigt' }); return; }
    if (!erg.richtig) {
      if (id) Sp.fehler(id, `Schließfach ${n}`, erg.falscheLampe === 'keine' ? 'Keine passt' : erg.falscheLampe?.startsWith('fehlt') ? `Lampe ${erg.falscheLampe.slice(6)} fehlt` : `Lampe ${erg.falscheLampe}`, { art: 'fach', n, lampe: erg.falscheLampe });
      const stufe = id ? Sp.hilfeStufe(id) : Math.min(3, (z.fehler = (z.fehler || 0) + 1));
      fachEl.classList.remove('falsch');
      void fachEl.offsetWidth;
      fachEl.classList.add('falsch');
      fr.sag(esc(erg.text), { art: 'bad', ort, hilfe: hilfeHtml(stufe, { werkzeug: werkzeug(n), beispiel: beispiel(n) }) });
      return;
    }
    // Richtig: Lampen werden grün, das Fach klappt auf
    fachEl.classList.add('richtig');
    fachEl.querySelector('.fach-tuer').setAttribute('inert', '');
    const fundName = FUNDE[i % FUNDE.length];
    if (id) {
      Sp.geloest(id, `Schließfach ${n}`);
      ctx.totals();
      fortschrittAktualisieren(root, 1);
    }
    const anhieb = id && Sp.get().aufgaben[id]?.anhieb;
    const rest = FAECHER.filter((x) => !Sp.istGeloest(Sp.ID.fach(x))).length;
    let text = `Fach ${n} ist offen. Darin liegt ${FUND_NAME[fundName]}.`;
    if (anhieb) text += ' Auf Anhieb richtig.';
    if (!uebung && Sp.stockwerkFertig(1) && Sp.anzahlGeloest(1) === 5) text += ' Damit ist das Treppenhaus offen.';
    else if (!uebung && rest) text += ` Noch ${rest} ${rest === 1 ? 'Fach' : 'Fächer'} zu.`;
    fr.sag(esc(text), { art: 'ok', ort });
    await warte(380);
    fachEl.classList.add('offen');
    fachEl.querySelector('.fach-innen').setAttribute('aria-hidden', 'false');
    if (!uebung) uebungsLeiste();
  }

  root.addEventListener('click', (e) => {
    const neu = e.target.closest('[data-neu]');
    if (neu) { uebung = M.zufallsFaecher(8); zeichnen(); fr.sag('Acht neue Fächer. Gleiche Regeln, neue Zahlen.', { haltung: 'zeigt' }); return; }
    const fachEl = e.target.closest('.fach');
    if (!fachEl || fachEl.classList.contains('offen')) return;
    const z = zustand[Number(fachEl.dataset.i)];
    const lampe = e.target.closest('.lampe');
    if (lampe) {
      const t = Number(lampe.dataset.t);
      if (z.gewaehlt.has(t)) z.gewaehlt.delete(t); else z.gewaehlt.add(t);
      z.keine = false;
      lampenAnzeigen(fachEl, z);
      return;
    }
    if (e.target.closest('.keine')) {
      z.keine = !z.keine;
      if (z.keine) z.gewaehlt.clear();
      lampenAnzeigen(fachEl, z);
      return;
    }
    if (e.target.closest('.griff')) pruefen(fachEl);
  });

  zeichnen();
  fortschrittAktualisieren(root, 1);
  szeneBetreten(root);
  return () => fr.aufraeumen();
}
