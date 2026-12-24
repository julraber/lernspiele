// Stockwerk 5: Haupttresor. Zwei Rätsel ergeben einen vierstelligen Code.
import { RAETSEL_A, RAETSEL_B } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { tresorRahmen, tresorTuer } from './grafik.js';
import { esc, icon, stockwerkSeite, funk, hilfeHtml, fortschrittAktualisieren, szeneBetreten, warte } from './ui.js';

export function start(app, ctx) {
  const st = Sp.get();
  const { a, b } = Sp.tresorRaetsel();
  Sp.speichern();
  const rA = RAETSEL_A[a];
  const rB = RAETSEL_B[b];
  let code = '';
  let notizTab = 'A';
  let pruefung = null; // letzte Prüfung je Rätsel

  const zellen = [];
  for (let n = 10; n <= 99; n++) zellen.push(n);

  app.innerHTML = stockwerkSeite(5, {
    auftrag: 'Der Code hat vier Ziffern: Die Lösung von Rätsel A sind die ersten zwei, die Lösung von Rätsel B die letzten zwei. Auf dem Notizzettel streichst du Zahlen, die nicht infrage kommen.',
    inhalt: `<div class="tresor-bereich">
        <div class="raetsel-spalte">
          <div class="zettel raetsel" data-raetsel="A"></div>
          <div class="zettel raetsel" data-raetsel="B"></div>
        </div>
        <div class="tresor-spalte">
          <div class="tresor" data-tresor>
            <div class="tresor-rahmen-platz">${tresorRahmen()}</div>
            <div class="tresor-tuer-platz" data-tuer>${tresorTuer()}</div>
          </div>
          <div class="code-pult">
            <div class="code-anzeige" aria-live="polite" data-code></div>
            <div class="tastatur" role="group" aria-label="Zifferntasten">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" class="taste" data-taste="${d}">${d}</button>`).join('')}
              <button type="button" class="taste taste-klein" data-loeschen aria-label="Letzte Ziffer löschen">${icon('zurueck', 18)}</button>
              <button type="button" class="taste" data-taste="0">0</button>
              <button type="button" class="taste taste-oeffnen" data-oeffnen aria-label="Tresor öffnen">${icon('schluessel', 18)}</button>
            </div>
          </div>
        </div>
        <div class="zettel notiz">
          <div class="notiz-kopf">
            <p class="zettel-titel">Notizzettel</p>
            <div class="notiz-tabs" role="group" aria-label="Notizen für">
              <button type="button" class="notiz-tab" data-notiz-tab="A">Rätsel A</button>
              <button type="button" class="notiz-tab" data-notiz-tab="B">Rätsel B</button>
            </div>
            <button type="button" class="knopf klein" data-notiz-leer>${icon('radiergummi', 16)} Leeren</button>
          </div>
          <div class="notiz-filter" data-filter hidden></div>
          <div class="notiz-raster" role="group" aria-label="Zahlen von 10 bis 99, antippen zum Durchstreichen" data-raster></div>
        </div>
      </div>`,
    wandOpt: { lampe: 420, seed: 23 },
  });
  const root = app.firstElementChild;
  const geoeffnet = () => Sp.istGeloest(Sp.ID.tresor);
  const fr = funk(root, geoeffnet()
    ? 'Der Haupttresor ist offen. Im Codebuch stehen alle Codes des Direktors. In der Werkstatt kannst du jetzt eigene Tresore bauen.'
    : 'Das ist er, der Haupttresor. Löse beide Rätsel, tipp den Code ein und drück den Schlüssel.', geoeffnet() ? 'freut' : 'zeigt');

  function raetselZeichnen() {
    for (const [k, r] of [['A', rA], ['B', rB]]) {
      const p = pruefung?.[k];
      const el = root.querySelector(`[data-raetsel="${k}"]`);
      el.innerHTML = `<p class="zettel-titel">Rätsel ${k} <span class="leise">· ${k === 'A' ? 'erste' : 'letzte'} zwei Ziffern</span></p>
        <p class="raetsel-text">${esc(M.raetselText(r))}</p>
        ${p ? `<ul class="check-liste" aria-label="Prüfung von ${p.n}">${p.zweistellig ? '' : `<li class="nein">${icon('kreuz', 14)} zweistellig</li>`}${p.zeilen.map((z) => `<li class="${z.ok ? 'ja' : 'nein'}">${icon(z.ok ? 'haken' : 'kreuz', 14)} ${esc(z.text)}</li>`).join('')}</ul><p class="check-zahl">geprüft: ${p.n}</p>` : ''}`;
      el.classList.toggle('stimmt', !!p?.richtig);
    }
  }

  function codeZeichnen() {
    const el = root.querySelector('[data-code]');
    const z = (geoeffnet() ? `${M.loesungenRaetsel(rA)[0]}${M.loesungenRaetsel(rB)[0]}` : code).padEnd(4, ' ').split('');
    el.innerHTML = z.map((c, i) => `<span class="code-stelle${i === 2 ? ' trenner' : ''}${c.trim() ? ' voll' : ''}">${c.trim() || ''}</span>`).join('') + `<span class="nur-vorlesen">Eingegeben: ${code || 'nichts'}</span>`;
  }

  function notizZeichnen() {
    const liste = new Set(notizTab === 'A' ? st.tresor.notizA : st.tresor.notizB);
    root.querySelector('[data-raster]').innerHTML = zellen.map((n) => `<button type="button" class="notiz-zahl${liste.has(n) ? ' weg' : ''}" data-n="${n}" aria-pressed="${liste.has(n)}">${n}</button>`).join('');
    root.querySelectorAll('[data-notiz-tab]').forEach((t) => {
      const an = t.dataset.notizTab === notizTab;
      t.classList.toggle('aktiv', an);
      t.setAttribute('aria-pressed', String(an));
    });
    filterZeichnen();
  }

  // Werkzeug ab dem zweiten Fehler: Bedingungen auf dem Notizzettel anwenden
  function filterZeichnen() {
    const el = root.querySelector('[data-filter]');
    const stufe = Math.min(3, st.tresor.fehler);
    el.hidden = stufe < 2 || geoeffnet();
    if (el.hidden) return;
    const r = notizTab === 'A' ? rA : rB;
    el.innerHTML = `<p class="leise">${icon('werkzeug', 16)} Streichen, was nicht passt:</p>${r.map((bd, i) => `<button type="button" class="knopf klein" data-filter-bed="${i}">nicht „${esc(M.bedingungWort(bd))}“</button>`).join('')}`;
  }

  function beispiel() {
    // Ein Rätsel, das nicht ausgelost wurde, mit derselben Art
    const andere = notizTab === 'A' ? RAETSEL_A.filter((_, i) => i !== a) : RAETSEL_B.filter((_, i) => i !== b);
    const r = andere[st.tresor.fehler % andere.length];
    const ab = M.beispielRaetsel(r);
    const zeige = (m) => (m.length <= 12 ? m.join(', ') : `${m.length} Zahlen, zum Beispiel ${m.slice(0, 6).join(', ')} …`);
    return {
      titel: `So löse ich: ${M.raetselText(r)}`,
      html: `<ol class="schritte">${ab.schritte.map((s) => `<li>${esc(s.text)}: ${zeige(s.menge)}</li>`).join('')}</ol><p>Übrig bleibt nur <b>${ab.loesung.join(', ')}</b>.</p>`,
    };
  }

  async function oeffnen() {
    if (geoeffnet()) return;
    if (code.length < 4) { fr.sag(`Der Code hat vier Ziffern. Bisher sind es ${code.length}.`, { haltung: 'zeigt' }); return; }
    const nA = Number(code.slice(0, 2));
    const nB = Number(code.slice(2));
    const pA = M.pruefeRaetsel(rA, nA, code[0] !== '0');
    const pB = M.pruefeRaetsel(rB, nB, code[2] !== '0');
    pruefung = { A: { ...pA, n: code.slice(0, 2), zweistellig: code[0] !== '0' }, B: { ...pB, n: code.slice(2), zweistellig: code[2] !== '0' } };
    raetselZeichnen();
    if (!(pA.richtig && pB.richtig)) {
      st.tresor.fehler++;
      if (!pA.richtig) Sp.fehler(Sp.ID.tresor, `Haupttresor, Rätsel A: ${M.raetselText(rA)}`, null, { art: 'tresor', teil: 'A', n: nA });
      if (!pB.richtig) Sp.fehler(Sp.ID.tresor, `Haupttresor, Rätsel B: ${M.raetselText(rB)}`, null, { art: 'tresor', teil: 'B', n: nB });
      const t = root.querySelector('[data-tresor]');
      t.classList.remove('wackeln');
      void t.offsetWidth;
      t.classList.add('wackeln');
      let text;
      if (pA.richtig) text = `Die ersten zwei Ziffern stimmen. Bei ${code.slice(2)} passt etwas nicht. Schau auf die Zeichen neben Rätsel B.`;
      else if (pB.richtig) text = `Die letzten zwei Ziffern stimmen. Bei ${code.slice(0, 2)} passt etwas nicht. Schau auf die Zeichen neben Rätsel A.`;
      else text = 'Beide Hälften passen noch nicht. Neben jedem Rätsel siehst du, welche Hinweise erfüllt sind.';
      const stufe = Math.min(3, st.tresor.fehler);
      if (!pA.richtig !== !pB.richtig) notizTab = pA.richtig ? 'B' : 'A';
      notizZeichnen();
      fr.sag(esc(text), { art: 'bad', ort: 'Haupttresor', hilfe: hilfeHtml(stufe, { werkzeug: stufe >= 2 ? { titel: 'Notizzettel mit Filter', html: '<p>Unter dem Notizzettel kannst du jetzt einzelne Hinweise anwenden. Dann streicht der Zettel alle Zahlen, die nicht passen.</p>' } : null, beispiel: beispiel() }) });
      Sp.speichern();
      return;
    }
    Sp.geloest(Sp.ID.tresor, 'Haupttresor');
    ctx.totals();
    root.querySelector('.tastatur').setAttribute('inert', '');
    fr.sag(`${code}. Die Riegel fahren zurück.`, { art: 'ok', ort: 'Haupttresor' });
    const t = root.querySelector('[data-tresor]');
    t.classList.add('entriegelt');
    await warte(700);
    t.classList.add('drehen');
    await warte(600);
    t.classList.add('offen');
    await warte(1300);
    if (!root.isConnected) return;
    codeZeichnen();
    notizZeichnen();
    fortschrittAktualisieren(root, 5);
    const anhieb = Sp.get().aufgaben[Sp.ID.tresor]?.anhieb;
    fr.sag(`Der Haupttresor ist offen. Kein Gold, aber das Codebuch des Direktors.${anhieb ? ' Gleich beim ersten Versuch.' : ''} Mit ihm baust du in der Werkstatt eigene Tresore.`, { art: 'ok', ort: 'Haupttresor', haltung: 'freut' });
  }

  root.addEventListener('click', (e) => {
    const taste = e.target.closest('[data-taste]');
    if (taste) { if (code.length < 4 && !geoeffnet()) { code += taste.dataset.taste; codeZeichnen(); } return; }
    if (e.target.closest('[data-loeschen]')) { code = code.slice(0, -1); codeZeichnen(); return; }
    if (e.target.closest('[data-oeffnen]')) { oeffnen(); return; }
    const nz = e.target.closest('.notiz-zahl');
    if (nz) {
      const key = notizTab === 'A' ? 'notizA' : 'notizB';
      const n = Number(nz.dataset.n);
      const s = new Set(st.tresor[key]);
      if (s.has(n)) s.delete(n); else s.add(n);
      st.tresor[key] = [...s];
      nz.classList.toggle('weg', s.has(n));
      nz.setAttribute('aria-pressed', String(s.has(n)));
      Sp.speichern();
      return;
    }
    const tab = e.target.closest('[data-notiz-tab]');
    if (tab) { notizTab = tab.dataset.notizTab; notizZeichnen(); return; }
    if (e.target.closest('[data-notiz-leer]')) { st.tresor[notizTab === 'A' ? 'notizA' : 'notizB'] = []; Sp.speichern(); notizZeichnen(); return; }
    const fb = e.target.closest('[data-filter-bed]');
    if (fb) {
      const r = notizTab === 'A' ? rA : rB;
      const bd = r[Number(fb.dataset.filterBed)];
      const key = notizTab === 'A' ? 'notizA' : 'notizB';
      const s = new Set(st.tresor[key]);
      zellen.forEach((n) => { if (!M.bedingungPasst(n, bd)) s.add(n); });
      st.tresor[key] = [...s];
      Sp.speichern();
      notizZeichnen();
    }
  });

  function taste(e) {
    if (e.target.closest('input, textarea, .ls-leiste') || geoeffnet()) return;
    if (/^[0-9]$/.test(e.key) && code.length < 4) { code += e.key; codeZeichnen(); }
    else if (e.key === 'Backspace') { code = code.slice(0, -1); codeZeichnen(); }
    else if (e.key === 'Enter' && code.length === 4 && !e.target.closest('button')) oeffnen();
  }
  document.addEventListener('keydown', taste);

  if (geoeffnet()) {
    root.querySelector('[data-tresor]').classList.add('entriegelt', 'drehen', 'offen', 'ohne-bewegung');
    root.querySelector('.tastatur').setAttribute('inert', '');
    // Nach dem Neuladen zeigen die Zettel wieder die geprüfte Lösung
    const lA = M.loesungenRaetsel(rA)[0];
    const lB = M.loesungenRaetsel(rB)[0];
    pruefung = {
      A: { ...M.pruefeRaetsel(rA, lA, true), n: String(lA), zweistellig: true },
      B: { ...M.pruefeRaetsel(rB, lB, true), n: String(lB), zweistellig: true },
    };
  }
  raetselZeichnen();
  codeZeichnen();
  notizZeichnen();
  fortschrittAktualisieren(root, 5);
  szeneBetreten(root);
  return () => { document.removeEventListener('keydown', taste); fr.aufraeumen(); };
}
