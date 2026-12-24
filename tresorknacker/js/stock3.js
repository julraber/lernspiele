// Stockwerk 3: Lasergitter. Frieda geht nur über Primzahlen von links nach rechts.
import { RAEUME } from './aufgaben.js';
import * as M from './mathe.js';
import * as Sp from './speicher.js';
import { frieda } from './grafik.js';
import { esc, icon, stockwerkSeite, funk, hilfeHtml, fortschrittAktualisieren, szeneBetreten, warte } from './ui.js';

const FRIEDA_KOPF = () => frieda('kopf').replace(/viewBox="[^"]+"/, 'viewBox="922 378 216 214"').replace('class="frieda"', 'class="frieda-kopf"');

export function start(app, ctx) {
  const st = Sp.get();
  let raumIndex = RAEUME.findIndex((r) => !st.laser[r.id]?.fertig);
  if (raumIndex < 0) raumIndex = 0;
  let uebung = null; // { gitter, pos, besucht, laser, falsch }
  let lupe = false;

  app.innerHTML = stockwerkSeite(3, {
    auftrag: 'Frieda muss von links nach rechts durch den Raum. Sicher sind nur Platten mit Primzahlen. Sie geht waagerecht oder senkrecht, nie schräg. Tipp die Platte an, auf die sie treten soll.',
    inhalt: `<div class="raum-wahl" role="group" aria-label="Räume" data-wahl></div>
      <div class="laser-raum" data-raum>
        <div class="laser-tor links" aria-hidden="true"><span class="tor-schild">Eingang</span></div>
        <div class="laser-feld">
          <div class="laser-strahlen" data-strahlen aria-hidden="true"></div>
          <div class="platten" role="grid" aria-label="Bodenplatten" data-platten></div>
        </div>
        <div class="laser-tor rechts" aria-hidden="true"><span class="tor-schild">Ausgang</span></div>
      </div>
      <div class="laser-leiste">
        <p class="laser-zaehler" data-zaehler></p>
        <button type="button" class="knopf knopf-dunkel" data-zurueck-start>${icon('zurueck', 16)} Zurück zum Eingang</button>
      </div>
      <div class="uebung-leiste" data-uebung hidden></div>`,
    wandOpt: { lampe: 380, boden: 'stein', nebel: true, seed: 5 },
  });
  const root = app.firstElementChild;
  const fr = funk(root, 'Der Boden besteht aus Zahlenplatten. Unter jeder Platte ohne Primzahl liegt ein Laser. Beginne in der linken Spalte.');

  function raum() {
    if (uebung) return uebung;
    const r = RAEUME[raumIndex];
    if (!st.laser[r.id]) st.laser[r.id] = { pos: null, besucht: [], laser: 0, falsch: [], fertig: false };
    return st.laser[r.id];
  }
  const gitter = () => (uebung ? uebung.gitter : RAEUME[raumIndex].gitter);
  const id = () => (uebung ? null : Sp.ID.raum(RAEUME[raumIndex]));
  const titel = () => `Lasergitter Raum ${RAEUME[raumIndex].id}`;
  const merken = () => { if (!uebung) Sp.speichern(); };

  function wahlZeichnen() {
    root.querySelector('[data-wahl]').innerHTML = RAEUME.map((r, i) => {
      const g = st.laser[r.id]?.fertig;
      const a = i === raumIndex && !uebung;
      return `<button type="button" class="schloss-tab${a ? ' aktiv' : ''}${g ? ' geloest' : ''}" data-raum-wahl="${i}" ${a ? 'aria-current="true"' : ''}>${icon(g ? 'offen' : 'schloss', 16)}<span>Raum ${r.id}</span>${g ? '<span class="nur-vorlesen">, durchquert</span>' : ''}</button>`;
    }).join('');
    const ue = root.querySelector('[data-uebung]');
    const alle = RAEUME.every((r) => st.laser[r.id]?.fertig);
    ue.hidden = !(alle || uebung);
    ue.innerHTML = uebung
      ? `<p>Übungsraum mit neuen Zahlen. Er zählt nicht für den Fortschritt.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Neuer Raum</button>`
      : `<p>Beide Räume sind durchquert.</p><button type="button" class="knopf knopf-dunkel" data-neu>${icon('mischen')} Einen neuen Raum üben</button>`;
  }

  function zeichnen() {
    const g = gitter();
    const r = raum();
    const besucht = new Set(r.besucht.map((p) => p.join(',')));
    const falsch = new Set(r.falsch.map((p) => p.join(',')));
    const pos = r.pos ? r.pos.join(',') : null;
    const el = root.querySelector('[data-platten]');
    el.style.setProperty('--spalten', g[0].length);
    el.innerHTML = g.map((zeile, z) => `<div role="row" class="platten-reihe">${zeile.map((n, s) => {
      const k = `${z},${s}`;
      const kl = ['platte'];
      if (besucht.has(k)) kl.push('sicher');
      if (falsch.has(k)) kl.push('laser');
      if (pos === k) kl.push('hier');
      const zusatz = pos === k ? ', hier steht Frieda' : besucht.has(k) ? ', sicher' : falsch.has(k) ? ', Laser' : '';
      return `<button type="button" role="gridcell" class="${kl.join(' ')}" data-z="${z}" data-s="${s}" aria-label="${n}${zusatz}">
        <span class="platte-zahl">${n}</span>
        ${falsch.has(k) ? `<span class="platte-sym" aria-hidden="true">${icon('kreuz', 14)}</span>` : ''}
        ${pos === k ? `<span class="spielfigur" aria-hidden="true">${FRIEDA_KOPF()}</span>` : ''}
      </button>`;
    }).join('')}</div>`).join('');
    root.querySelector('.laser-tor.links').classList.toggle('hier', !r.pos && !r.fertig);
    root.querySelector('.laser-tor.links').innerHTML = `<span class="tor-schild">Eingang</span>${!r.pos && !r.fertig ? `<span class="spielfigur" aria-hidden="true">${FRIEDA_KOPF()}</span>` : ''}`;
    root.querySelector('.laser-tor.rechts').innerHTML = `<span class="tor-schild">Ausgang</span>${r.fertig ? `<span class="spielfigur" aria-hidden="true">${FRIEDA_KOPF()}</span>` : ''}`;
    root.querySelector('[data-raum]').classList.toggle('fertig', !!r.fertig);
    root.querySelector('[data-zaehler]').innerHTML = `${icon('kreuz', 16)} Laser ausgelöst: <b>${r.laser}</b>`;
    root.querySelector('[data-zurueck-start]').hidden = !r.pos || r.fertig;
  }

  function lupeHtml(n) {
    if (n === undefined) return '<p class="leise">Prüflupe an: Tipp eine Platte an. Frieda tritt dann nicht darauf, sondern prüft die Zahl.</p>';
    const p = M.pruefLupe(n);
    if (n === 1) return `<p><b>1</b>: hat nur einen Teiler, keine Primzahl.</p>`;
    return `<p><b>${n}</b></p><ul class="lupe-tests">${p.tests.map((t) => `<li class="${t.ja ? 'ja' : 'nein'}">durch ${t.p} teilbar? ${t.ja ? `ja, ${n} = ${t.p} · ${n / t.p}` : 'nein'}</li>`).join('')}</ul>
      <p class="leise">${p.tests.some((t) => t.ja) ? 'Ein Teiler gefunden, also keine Primzahl.' : n < 121 ? 'Kein Teiler bis 7. Unter 121 heißt das: Primzahl.' : ''}</p>`;
  }

  function hilfe(stufe, n) {
    return hilfeHtml(stufe, {
      werkzeug: { titel: 'Prüflupe', html: `<button type="button" class="knopf klein${lupe ? ' an' : ''}" data-lupe aria-pressed="${lupe}">${icon('lupe', 16)} ${lupe ? 'Prüflupe aus' : 'Prüflupe an'}</button><div data-lupe-ergebnis>${lupe ? lupeHtml(n) : ''}</div>` },
      beispiel: { titel: 'So prüfe ich zwei Zahlen', html: `<ul class="schritte">${M.beispielPrim(gitter()).map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul>` },
    });
  }
  const stufe = () => (uebung ? Math.min(3, uebung.laser) : Math.min(3, raum().laser));

  function laserBlitz(z) {
    const el = root.querySelector('[data-strahlen]');
    const anzahl = gitter().length;
    el.innerHTML = `<span class="strahl" style="top:${((z + 0.5) / anzahl) * 100}%"></span>`;
    setTimeout(() => { if (el.isConnected) el.innerHTML = ''; }, 650);
  }

  async function betreten(z, s) {
    const r = raum();
    if (r.fertig) { fr.sag('Diesen Raum hat Frieda schon durchquert.', { haltung: 'wartet' }); return; }
    const g = gitter();
    const n = g[z][s];
    if (lupe) {
      const ziel = root.querySelector('[data-lupe-ergebnis]');
      if (ziel) ziel.innerHTML = lupeHtml(n);
      return;
    }
    if (!r.pos && s !== 0) { fr.sag('Frieda startet in der linken Spalte, direkt am Eingang.', { haltung: 'zeigt' }); return; }
    if (r.pos) {
      const [pz, ps] = r.pos;
      if (pz === z && ps === s) return;
      if (Math.abs(pz - z) + Math.abs(ps - s) !== 1) { fr.sag('Frieda geht nur ein Feld weit, waagerecht oder senkrecht. Tipp eine Platte direkt neben ihr an.', { haltung: 'zeigt' }); return; }
    }
    if (!M.istPrim(n)) {
      r.laser++;
      if (!r.falsch.some(([a, b]) => a === z && b === s)) r.falsch.push([z, s]);
      if (id()) Sp.fehler(id(), titel(), String(n), { art: 'laser', n, raum: RAEUME[raumIndex].id });
      laserBlitz(z);
      zeichnen();
      const platte = root.querySelector(`.platte[data-z="${z}"][data-s="${s}"]`);
      platte?.classList.add('blitz');
      fr.sag(`${esc(M.grundKeinePrimzahl(n))} ${r.pos ? 'Frieda springt zurück auf die letzte sichere Platte.' : 'Frieda bleibt am Eingang.'}`, { art: 'bad', ort: uebung ? 'Übungsraum' : `Raum ${RAEUME[raumIndex].id}`, hilfe: hilfe(stufe(), n) });
      merken();
      return;
    }
    r.pos = [z, s];
    if (!r.besucht.some(([a, b]) => a === z && b === s)) r.besucht.push([z, s]);
    zeichnen();
    root.querySelector(`.platte[data-z="${z}"][data-s="${s}"]`)?.focus({ preventScroll: true });
    if (s === g[0].length - 1) {
      r.fertig = true;
      await warte(400);
      if (!root.isConnected) return;
      if (id()) {
        Sp.geloest(id(), titel());
        ctx.totals();
        fortschrittAktualisieren(root, 3);
      } else merken();
      zeichnen();
      wahlZeichnen();
      const weg = M.sichereWege(g)[0].map(([a, b]) => g[a][b]).join(', ');
      const lob = r.laser === 0 ? 'Ohne einen einzigen Laser.' : r.laser === 1 ? 'Nur ein Laser.' : `${r.laser} Laser.`;
      fr.sag(`Geschafft, Frieda ist am Ausgang. ${lob} Der sichere Weg: ${weg}.`, { art: 'ok', ort: uebung ? 'Übungsraum' : `Raum ${RAEUME[raumIndex].id}` });
      return;
    }
    fr.sag(`${n} ist eine Primzahl. Die Platte hält.`, { haltung: 'wartet', ort: uebung ? 'Übungsraum' : `Raum ${RAEUME[raumIndex].id}`, hilfe: stufe() >= 2 ? hilfe(stufe()) : '' });
    merken();
  }

  root.addEventListener('click', (e) => {
    const p = e.target.closest('.platte');
    if (p) { betreten(Number(p.dataset.z), Number(p.dataset.s)); return; }
    if (e.target.closest('[data-lupe]')) {
      lupe = !lupe;
      const b = e.target.closest('[data-lupe]');
      b.classList.toggle('an', lupe);
      b.setAttribute('aria-pressed', String(lupe));
      b.innerHTML = `${icon('lupe', 16)} ${lupe ? 'Prüflupe aus' : 'Prüflupe an'}`;
      const ziel = root.querySelector('[data-lupe-ergebnis]');
      if (ziel) ziel.innerHTML = lupe ? lupeHtml() : '';
      root.querySelector('[data-raum]').classList.toggle('lupe-an', lupe);
      return;
    }
    if (e.target.closest('[data-zurueck-start]')) { raum().pos = null; zeichnen(); merken(); fr.sag('Frieda steht wieder am Eingang.', { haltung: 'wartet' }); return; }
    const w = e.target.closest('[data-raum-wahl]');
    if (w) {
      uebung = null;
      lupe = false;
      raumIndex = Number(w.dataset.raumWahl);
      root.querySelector('[data-raum]').classList.remove('lupe-an');
      wahlZeichnen();
      zeichnen();
      fr.sag(raum().fertig ? `Raum ${RAEUME[raumIndex].id} ist schon durchquert. Die hellen Platten zeigen den Weg.` : `Raum ${RAEUME[raumIndex].id}. Beginne in der linken Spalte.`, { haltung: 'zeigt' });
      return;
    }
    if (e.target.closest('[data-neu]')) {
      const g = M.zufallsRaum();
      if (!g) return;
      uebung = { gitter: g, pos: null, besucht: [], laser: 0, falsch: [], fertig: false };
      lupe = false;
      root.querySelector('[data-raum]').classList.remove('lupe-an');
      wahlZeichnen();
      zeichnen();
      fr.sag('Ein neuer Raum mit genau einem sicheren Weg. Beginne links.', { haltung: 'zeigt', ort: 'Übungsraum' });
    }
  });

  // Pfeiltasten bewegen Frieda
  root.querySelector('[data-platten]').addEventListener('keydown', (e) => {
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const r = raum();
    const g = gitter();
    if (!r.pos) {
      const f = e.target.closest('.platte');
      const z = f ? Number(f.dataset.z) : 0;
      if (d[1] === 1) betreten(z, 0);
      else root.querySelector(`.platte[data-z="${Math.max(0, Math.min(g.length - 1, z + d[0]))}"][data-s="0"]`)?.focus();
      return;
    }
    const z = r.pos[0] + d[0];
    const s = r.pos[1] + d[1];
    if (z >= 0 && s >= 0 && z < g.length && s < g[0].length) betreten(z, s);
  });

  wahlZeichnen();
  zeichnen();
  fortschrittAktualisieren(root, 3);
  szeneBetreten(root);
  return () => fr.aufraeumen();
}
