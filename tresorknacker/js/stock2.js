// Stockwerk 2: Zahlenrad. Quersummen für 3 und 9. Alle passenden Ziffern markieren.
import { SCHLOESSER } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { esc, icon, stockwerkSeite, funk, hilfeHtml, fortschrittAktualisieren, szeneBetreten, warte } from './ui.js';

const f1 = (x) => Math.round(x * 10) / 10;

function radRingSvg() {
  let rillen = '';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    rillen += `<line x1="${f1(200 + Math.cos(a) * 183)}" y1="${f1(200 + Math.sin(a) * 183)}" x2="${f1(200 + Math.cos(a) * 195)}" y2="${f1(200 + Math.sin(a) * 195)}" stroke="#0d1b20" stroke-opacity=".55" stroke-width="2.4"/>`;
  }
  let marken = '';
  for (let i = 0; i < 50; i++) {
    const a = (i / 50) * Math.PI * 2;
    const lang = i % 5 === 0;
    marken += `<line x1="${f1(200 + Math.cos(a) * (lang ? 112 : 118))}" y1="${f1(200 + Math.sin(a) * (lang ? 112 : 118))}" x2="${f1(200 + Math.cos(a) * 124)}" y2="${f1(200 + Math.sin(a) * 124)}" stroke="#e8efef" stroke-opacity="${lang ? 0.7 : 0.35}" stroke-width="${lang ? 2.4 : 1.4}"/>`;
  }
  return `<svg class="rad-ring" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<g filter="url(#tk-sh)"><circle cx="200" cy="200" r="197" fill="url(#tk-steel2)" stroke="#0d1b20" stroke-width="4"/></g>
${rillen}
<circle cx="200" cy="200" r="181" fill="url(#tk-door)" stroke="#0d1b20" stroke-width="3"/>
<path d="M44 128A170 170 0 0 1 150 26" stroke="#fff" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="200" r="127" fill="#13262c" stroke="#0a161a" stroke-width="3"/>
<circle cx="200" cy="200" r="124" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
${marken}
</svg>`;
}

function knaufSvg() {
  const pts = [];
  const z = 40;
  for (let i = 0; i < z; i++) {
    const a = (i / z) * Math.PI * 2;
    for (const [r, d] of [[92, -0.3], [98, -0.15], [98, 0.15], [92, 0.3]]) {
      const w = a + (d * Math.PI * 2) / z;
      pts.push(`${f1(200 + Math.cos(w) * r)},${f1(200 + Math.sin(w) * r)}`);
    }
  }
  return `<svg class="rad-knauf" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<path d="M200 70l13 30h-26z" fill="url(#tk-brass-v)" stroke="#3a2412" stroke-width="2.5" stroke-linejoin="round" filter="url(#tk-sh-k)"/>
<g filter="url(#tk-sh)"><polygon points="${pts.join(' ')}" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2.5" stroke-linejoin="round"/></g>
<circle cx="200" cy="200" r="74" fill="none" stroke="#3a2412" stroke-opacity=".35" stroke-width="6"/>
<circle cx="200" cy="200" r="56" fill="url(#tk-brass)" stroke="#3a2412" stroke-width="2.5"/>
<rect x="196" y="112" width="8" height="40" rx="4" fill="#3a2412" fill-opacity=".55"/>
</svg>`;
}

// Glanz bleibt oben links stehen, auch wenn der Knauf sich dreht
const KNAUF_GLANZ = `<svg class="rad-glanz" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
<path d="M120 178A82 82 0 0 1 196 118" stroke="#fff" stroke-opacity=".55" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="182" cy="182" r="18" fill="#fff" fill-opacity=".18"/></svg>`;

export function start(app, ctx) {
  const st = Sp.get();
  let uebung = null;
  let index = Math.min(st.rad.schloss || 0, SCHLOESSER.length - 1);
  // Erstes ungelöstes Schloss, wenn das gemerkte schon offen ist
  if (Sp.istGeloest(Sp.ID.schloss(SCHLOESSER[index]))) {
    const n = SCHLOESSER.findIndex((s) => !Sp.istGeloest(Sp.ID.schloss(s)));
    if (n >= 0) index = n;
  }
  let markiert = new Set(index === st.rad.schloss ? st.rad.markiert : []);
  let aktuell = 0;
  let winkel = 0;
  let uebungsFehler = 0;

  const ziffernKnoepfe = Array.from({ length: 10 }, (_, d) => {
    const a = (d / 10) * Math.PI * 2;
    return `<button type="button" class="rad-ziffer" data-d="${d}" style="left:${f1(50 + Math.sin(a) * 37.5)}%;top:${f1(50 - Math.cos(a) * 37.5)}%" aria-pressed="false" aria-label="Ziffer ${d}">${d}</button>`;
  }).join('');

  app.innerHTML = stockwerkSeite(2, {
    auftrag: 'In der Zahl fehlt eine Ziffer. Dreh das Rad und markiere alle Ziffern, die das Schloss öffnen. Wie viele es sind, verrät das Schloss nicht.',
    inhalt: `<div class="schloss-wahl" role="group" aria-label="Schlösser" data-wahl></div>
      <div class="rad-bereich">
        <div class="rad-gehaeuse">
          <div class="anzeige" aria-live="polite"><span class="anzeige-zahl" data-anzeige></span></div>
          <div class="messingschild" data-bedingung></div>
          <div class="rad-steuer">
            <button type="button" class="knopf knopf-dunkel quadrat" data-dreh="-1" aria-label="Rad nach links drehen">${icon('links')}</button>
            <button type="button" class="knopf knopf-dunkel" data-markieren>Ziffer markieren</button>
            <button type="button" class="knopf knopf-dunkel quadrat" data-dreh="1" aria-label="Rad nach rechts drehen">${icon('rechts')}</button>
          </div>
          <button type="button" class="hebel" data-pruefen><span class="hebel-griff" aria-hidden="true"></span><span>Hebel ziehen</span></button>
        </div>
        <div class="rad" data-rad>
          ${radRingSvg()}
          <div class="rad-knauf-dreh" data-knauf>${knaufSvg()}</div>
          ${KNAUF_GLANZ}
          ${ziffernKnoepfe}
        </div>
      </div>
      <div class="uebung-leiste" data-uebung hidden></div>`,
    wandOpt: { lampe: 260, seed: 11 },
  });
  const root = app.firstElementChild;
  const fr = funk(root, 'Tipp eine Ziffer am Rad an, um sie zu markieren. Ein zweites Antippen nimmt die Markierung wieder weg. Mit dem Hebel prüfst du.');
  const knauf = root.querySelector('[data-knauf]');

  const schloss = () => uebung || SCHLOESSER[index];
  const idVon = () => (uebung ? null : Sp.ID.schloss(SCHLOESSER[index]));

  function merken() {
    if (uebung) return;
    st.rad = { schloss: index, markiert: [...markiert] };
    Sp.speichern();
  }

  function wahlZeichnen() {
    const el = root.querySelector('[data-wahl]');
    el.innerHTML = SCHLOESSER.map((s, i) => {
      const g = Sp.istGeloest(Sp.ID.schloss(s));
      return `<button type="button" class="schloss-tab${i === index && !uebung ? ' aktiv' : ''}${g ? ' geloest' : ''}" data-schloss="${i}" ${i === index && !uebung ? 'aria-current="true"' : ''}>
        ${icon(g ? 'offen' : 'schloss', 16)}<span>${s.muster.replace('_', '▢')}</span>${g ? '<span class="nur-vorlesen">, offen</span>' : ''}</button>`;
    }).join('');
    const ue = root.querySelector('[data-uebung]');
    const alle = SCHLOESSER.every((s) => Sp.istGeloest(Sp.ID.schloss(s)));
    ue.hidden = !(alle || uebung);
    ue.innerHTML = uebung
      ? `<p>Übungsschloss ${uebung.muster.replace('_', '▢')}. Es zählt nicht für den Fortschritt.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Neues Schloss</button>`
      : `<p>Alle sieben Schlösser sind offen.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Mit neuen Schlössern üben</button>`;
  }

  function anzeigen() {
    const s = schloss();
    const teile = s.muster.split('').map((c) => (c === '_' ? `<span class="luecke">${aktuell}</span>` : c)).join('');
    root.querySelector('[data-anzeige]').innerHTML = `${teile}<span class="nur-vorlesen"> mit Ziffer ${aktuell}</span>`;
    root.querySelector('[data-bedingung]').textContent = M.bedingungText(s.bed);
    root.querySelectorAll('.rad-ziffer').forEach((b) => {
      const d = Number(b.dataset.d);
      const m = markiert.has(d);
      b.classList.toggle('markiert', m);
      b.classList.toggle('zeiger', d === aktuell);
      b.setAttribute('aria-pressed', String(m));
    });
    const geoeffnet = idVon() && Sp.istGeloest(idVon());
    root.querySelector('.rad-bereich').classList.toggle('geoeffnet', !!geoeffnet);
    if (geoeffnet) {
      const l = M.loesungRad(s);
      root.querySelectorAll('.rad-ziffer').forEach((b) => b.classList.toggle('richtig', l.includes(Number(b.dataset.d))));
    } else root.querySelectorAll('.rad-ziffer').forEach((b) => b.classList.remove('richtig'));
    werkzeugAktualisieren();
  }

  function drehenZu(d) {
    let diff = d - aktuell;
    if (diff > 5) diff -= 10;
    if (diff < -5) diff += 10;
    winkel += diff * 36;
    aktuell = d;
    knauf.style.transform = `rotate(${winkel}deg)`;
    anzeigen();
  }

  function waage() {
    const s = schloss();
    const z = M.ziffernAus(s.muster, aktuell);
    const q = z.reduce((a, b) => a + b, 0);
    const teiler = s.bed.filter((b) => b.t === 3 || b.t === 9).map((b) => b.t);
    const reihe = teiler.length ? [...new Set(teiler)].map((t) => {
      const v = [];
      for (let k = t; k <= 27; k += t) v.push(k);
      return `<p class="vielfache"><span>Vielfache von ${t}:</span> ${v.map((x) => `<span class="${x === q ? 'treffer' : ''}">${x}</span>`).join(' ')}</p>`;
    }).join('') : '';
    const end = s.bed.some((b) => b.t === 2 || b.t === 5) ? `<p class="vielfache"><span>Endziffer:</span> ${z[z.length - 1]}</p>` : '';
    return {
      titel: 'Quersummen-Waage',
      html: `<div class="waage" data-waage><p class="waage-rechnung">${z.map((x, i) => (s.muster[i] === '_' ? `<b>${x}</b>` : x)).join(' + ')} = <b>${q}</b></p>${reihe}${end}<p class="leise">Dreh das Rad, die Waage rechnet mit.</p></div>`,
    };
  }

  function werkzeugAktualisieren() {
    const w = root.querySelector('[data-waage]');
    if (w) w.outerHTML = waage().html;
  }

  function beispiel() {
    const b = M.aehnlichesSchloss(schloss());
    const zeilen = M.beispielRad(b);
    const ok = zeilen.filter((z) => z.ok).map((z) => z.d);
    const nurQs = b.bed.every((x) => x.t === 3 || x.t === 9);
    return {
      titel: `So prüfe ich: ${b.muster.replace('_', '▢')}, ${M.bedingungText(b.bed)}`,
      html: `<div class="beispiel-raster">${zeilen.map((z) => `<span class="${z.ok ? 'ja' : 'nein'}">${z.erlaubt ? `${z.n}${nurQs ? ` <small>QS ${z.q}</small>` : ''}` : `${z.n} <small>0 vorne</small>`} ${icon(z.ok ? 'haken' : 'kreuz', 14)}</span>`).join('')}</div>
        <p>Also passen ${ok.length === 1 ? 'nur die' : 'die Ziffern'} ${ok.join(', ')}. Jetzt probierst du dein Schloss.</p>`,
    };
  }

  async function pruefen() {
    const id = idVon();
    if (id && Sp.istGeloest(id)) { fr.sag('Dieses Schloss ist schon offen. Wähle oben ein anderes.', { haltung: 'zeigt' }); return; }
    const s = schloss();
    const erg = M.pruefeRad(s, markiert);
    const ort = `Schloss ${s.muster.replace('_', '▢')}`;
    if (erg.leer) { fr.sag(erg.text, { ort, haltung: 'zeigt' }); return; }
    const hebel = root.querySelector('[data-pruefen]');
    hebel.classList.remove('gezogen');
    void hebel.offsetWidth;
    hebel.classList.add('gezogen');
    if (!erg.richtig) {
      let stufe;
      if (id) {
        Sp.fehler(id, `Zahlenrad ${s.muster.replace('_', '▢')}`, erg.falscheZiffer !== undefined ? `Ziffer ${erg.falscheZiffer} markiert` : 'Ziffern fehlen', { art: 'rad', muster: s.muster, d: erg.falscheZiffer, bed: s.bed });
        stufe = Sp.hilfeStufe(id);
      } else stufe = Math.min(3, ++uebungsFehler);
      const rad = root.querySelector('[data-rad]');
      rad.classList.remove('wackeln');
      void rad.offsetWidth;
      rad.classList.add('wackeln');
      if (erg.falscheZiffer !== undefined) root.querySelector(`.rad-ziffer[data-d="${erg.falscheZiffer}"]`)?.classList.add('falsch');
      fr.sag(esc(erg.text), { art: 'bad', ort, haltung: erg.fehltNoch ? 'denkt' : undefined, hilfe: hilfeHtml(stufe, { werkzeug: waage(), beispiel: beispiel() }) });
      return;
    }
    if (id) {
      Sp.geloest(id, `Zahlenrad ${s.muster.replace('_', '▢')}`);
      ctx.totals();
      fortschrittAktualisieren(root, 2);
    }
    uebungsFehler = 0;
    const l = M.loesungRad(s);
    const anhieb = id && Sp.get().aufgaben[id]?.anhieb;
    const rest = SCHLOESSER.filter((x) => !Sp.istGeloest(Sp.ID.schloss(x))).length;
    let text = `Klack. ${l.length === 1 ? `Nur die ${l[0]} passt` : `${l.join(', ')} passen`}, das Schloss ist offen.`;
    if (anhieb) text += ' Auf Anhieb richtig.';
    if (!uebung && Sp.anzahlGeloest(2) === 4) text += ' Damit ist das Treppenhaus offen.';
    fr.sag(esc(text), { art: 'ok', ort });
    root.querySelector('[data-rad]').classList.add('einrasten');
    anzeigen();
    wahlZeichnen();
    merken();
    if (!uebung && rest) {
      await warte(1400);
      if (!root.isConnected) return;
      root.querySelector('[data-rad]').classList.remove('einrasten');
      const n = SCHLOESSER.findIndex((x) => !Sp.istGeloest(Sp.ID.schloss(x)));
      if (n >= 0 && n !== index && idVon() === id) waehle(n);
    }
  }

  function waehle(i) {
    uebung = null;
    index = i;
    markiert = new Set();
    root.querySelectorAll('.rad-ziffer.falsch').forEach((b) => b.classList.remove('falsch'));
    root.querySelector('[data-rad]').classList.remove('einrasten');
    wahlZeichnen();
    anzeigen();
    merken();
    const s = schloss();
    if (Sp.istGeloest(Sp.ID.schloss(s))) fr.sag(`Schloss ${s.muster.replace('_', '▢')} ist schon offen. Die grünen Ziffern haben es geöffnet.`, { haltung: 'wartet', ort: '' });
    else fr.sag(`Schloss ${s.muster.replace('_', '▢')}: ${M.bedingungText(s.bed)}. Markiere alle Ziffern, die passen.`, { haltung: 'zeigt', ort: '' });
  }

  function markieren(d) {
    if (idVon() && Sp.istGeloest(idVon())) return;
    root.querySelectorAll('.rad-ziffer.falsch').forEach((b) => b.classList.remove('falsch'));
    if (markiert.has(d)) markiert.delete(d); else markiert.add(d);
    anzeigen();
    merken();
  }

  root.addEventListener('click', (e) => {
    const z = e.target.closest('.rad-ziffer');
    if (z) { const d = Number(z.dataset.d); drehenZu(d); markieren(d); return; }
    const dreh = e.target.closest('[data-dreh]');
    if (dreh) { drehenZu((aktuell + Number(dreh.dataset.dreh) + 10) % 10); return; }
    if (e.target.closest('[data-markieren]')) { markieren(aktuell); return; }
    if (e.target.closest('[data-pruefen]')) { pruefen(); return; }
    const tab = e.target.closest('[data-schloss]');
    if (tab) { waehle(Number(tab.dataset.schloss)); return; }
    if (e.target.closest('[data-neu]')) {
      uebung = M.zufallsSchloss();
      markiert = new Set();
      uebungsFehler = 0;
      wahlZeichnen();
      anzeigen();
      fr.sag(`Übungsschloss ${uebung.muster.replace('_', '▢')}: ${M.bedingungText(uebung.bed)}.`, { haltung: 'zeigt', ort: '' });
    }
  });

  // Tastatur: Ziffern 0 bis 9 markieren, Pfeiltasten drehen
  function taste(e) {
    if (e.target.closest('input, textarea, .ls-leiste')) return;
    if (/^[0-9]$/.test(e.key)) { drehenZu(Number(e.key)); markieren(Number(e.key)); }
    else if (e.key === 'ArrowLeft' && e.target.closest('.rad')) { e.preventDefault(); drehenZu((aktuell + 9) % 10); root.querySelector(`.rad-ziffer[data-d="${aktuell}"]`).focus(); }
    else if (e.key === 'ArrowRight' && e.target.closest('.rad')) { e.preventDefault(); drehenZu((aktuell + 1) % 10); root.querySelector(`.rad-ziffer[data-d="${aktuell}"]`).focus(); }
  }
  document.addEventListener('keydown', taste);

  wahlZeichnen();
  anzeigen();
  fortschrittAktualisieren(root, 2);
  szeneBetreten(root);
  return () => { document.removeEventListener('keydown', taste); fr.aufraeumen(); };
}
