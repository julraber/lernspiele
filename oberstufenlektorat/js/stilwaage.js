// Abteilung „Stilwaage“
// Teil A und C: markierte Stellen gegen sachliche Ausdrücke tauschen; die Waage kippt von „umgangssprachlich“ zu „sachlich“.
// Teil B: das passende Redeeinleitungsverb wählen; vor dem Einsetzen zeigt jedes Verb seine Bedeutung.
import { esc, mischen } from './util.js';
import { ZEICHEN } from './grafik.js';
import { LOB, KOPF, STIMMUNG, geruest, sichern, rueckmeldung, punkteZeile, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';
import { VERBEN } from './aufgaben-stilwaage.js';
import { zerlegen, zusammensetzen, ersatzVon, optionLabel, eingesetzt, erklaerung, WERT, stufeAus, neigung } from './stilwaage-regeln.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

const STUFE = { r: 'richtig', m: 'moeglich', f: 'fehler' };
const KURZ = { richtig: 'Passt.', moeglich: KOPF.moeglich, fehler: 'So nicht.' };

export function spielen(view, abt, st, teil, idx, ctx) {
  const g = geruest(view, abt, st, teil, idx);
  g.blatt.closest('.play')?.classList.add('play-sw');
  const k = { ...g, abt, st, teil, idx, ctx, a: g.liste[idx] };
  let stimmung = 'neutral';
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
  k.abschluss = (stufe, punkte, inhalt = '') => {
    k.speichern(stufe, punkte);
    k.sagen({
      stufe, kopf: stufe === 'richtig' ? LOB[idx % LOB.length] : KOPF[stufe], inhalt, merke: k.a.merke,
      punkte: punkteZeile(stufe, punkte), weiter: weiterText(idx, g.liste), stimmung: STIMMUNG[stufe],
    });
    rueckZeigen(k.rueck);
  };
  (k.a.art === 'rede' ? rede : stellen)(k);
}

const rand = (stufe) => `<div class="rand${stufe ? ` s-${stufe}` : ''}" aria-hidden="true">${stufe ? ZEICHEN[stufe] : ''}</div>`;
const kopfHTML = (a) => `<p class="blatt-kopf">Stilwaage · ${esc(a.titel)}</p>`;

// ---------- Die Waage: links umgangssprachlich, rechts sachlich. Jede Stelle ist ein Gewicht.
const L = 96; // halbe Balkenlänge
const MX = 150;
const MY = 34;
function waageHTML() {
  return `<figure class="waage" aria-hidden="true">
    <svg viewBox="0 0 300 150" width="300" height="150">
      <path class="w-staender" d="M${MX} ${MY} V128 M${MX - 30} 131 H${MX + 30}"/>
      <g class="w-balken"><rect x="${MX - L - 4}" y="${MY - 2}" width="${2 * L + 8}" height="4" rx="2"/></g>
      <circle class="w-achse" cx="${MX}" cy="${MY}" r="5"/>
      ${['links', 'rechts'].map((s) => `<g class="w-schale w-${s}">
        <path class="w-faden" d="M0 0 L-26 44 M0 0 L26 44"/>
        <path class="w-teller" d="M-34 44 Q0 60 34 44 Z"/>
        <g class="w-gewichte"></g>
      </g>`).join('')}
      <text class="w-text" x="${MX - L}" y="146" text-anchor="middle">umgangssprachlich</text>
      <text class="w-text" x="${MX + L}" y="146" text-anchor="middle">sachlich</text>
    </svg>
  </figure>`;
}

// Balken neigen, Schalen hängen senkrecht an den Enden, Gewichte liegen auf der passenden Schale
function waageSetzen(fig, werte, n) {
  const grad = neigung(werte, n);
  const rad = (grad * Math.PI) / 180;
  const dx = L * Math.cos(rad);
  const dy = L * Math.sin(rad);
  fig.querySelector('.w-balken').style.transform = `rotate(${grad}deg)`;
  fig.querySelector('.w-links').style.transform = `translate(${MX - dx}px, ${MY - dy}px)`;
  fig.querySelector('.w-rechts').style.transform = `translate(${MX + dx}px, ${MY + dy}px)`;
  const links = n - werte.filter((w) => w !== 'f').length;
  const rechts = werte.filter((w) => w !== 'f');
  const stapel = (liste, klasse) => liste.map((c, i) => {
    const x = -23 + (i % 3) * 16;
    const y = 29 - Math.floor(i / 3) * 13;
    return `<rect class="w-gewicht ${klasse(c)}" x="${x}" y="${y}" width="14" height="12" rx="2"/>`;
  }).join('');
  fig.querySelector('.w-links .w-gewichte').innerHTML = stapel(Array.from({ length: links }), () => 'umg');
  fig.querySelector('.w-rechts .w-gewichte').innerHTML = stapel(rechts, (w) => (w === 'm' ? 'halb' : 'sach'));
}

// ---------- Teil A und C: markierte Stellen tauschen
function stellen(k) {
  const { a, blatt } = k;
  const stuecke = zerlegen(a.text);
  const marken = stuecke.filter((s) => s.art === 'm');
  const n = marken.length;
  const opts = Object.fromEntries(marken.map((s) => [s.id, mischen(a.stellen[s.id])]));
  const wahl = {};
  const ersatz = {};
  let offen = null;
  let fertig = false;

  const werte = () => marken.filter((s) => wahl[s.id]).map((s) => wahl[s.id].s);
  const punkte = () => werte().reduce((x, w) => x + WERT[w], 0);
  const naechste = () => marken.find((s) => !wahl[s.id])?.id || null;

  blatt.innerHTML = `${rand('')}<div class="blatt-inhalt">${kopfHTML(a)}${waageHTML()}<div id="sw-inhalt"></div></div>`;
  const fig = blatt.querySelector('.waage');
  fig.classList.add('ohne-bewegung');
  waageSetzen(fig, [], n);
  requestAnimationFrame(() => fig.classList.remove('ohne-bewegung'));

  function textHTML() {
    return stuecke.map((s) => {
      if (s.art === 't') return esc(s.text);
      const w = wahl[s.id];
      const cls = ['sw-mk'];
      if (w) cls.push(`s-${STUFE[w.s]}`);
      if (s.id === offen) cls.push('aktiv');
      const neu = w ? ersatz[s.id] : s.wort;
      const inhalt = w && neu === '' ? `<del>${esc(s.wort)}</del>` : esc(neu);
      const label = w ? `Stelle „${s.wort}“, ersetzt durch „${neu || 'nichts'}“` : `Stelle „${s.wort}“ ersetzen`;
      return `<span role="button" tabindex="0" class="${cls.join(' ')}" data-id="${s.id}" aria-label="${esc(label)}"${s.id === offen ? ' aria-pressed="true"' : ''}>${inhalt}</span>`;
    }).join('');
  }

  function panelHTML() {
    if (!offen) return '';
    const s = marken.find((x) => x.id === offen);
    const w = wahl[offen];
    return `<div class="korrektur">
      <p class="blatt-label">Ersetzen</p>
      <p class="rs-zitat">${esc(s.wort)}</p>
      <div class="optionen lang" role="group" aria-label="Ersatz für ${esc(s.wort)}">${opts[offen].map((o, i) => {
        let cls = o.text === null || o.text === '' ? ' opt-still' : '';
        if (w) cls += o === w ? ` gewaehlt s-${STUFE[o.s]}` : o.s === 'r' ? ' loesung' : '';
        return `<button type="button" class="opt opt-text${cls}" data-opt="${i}"${w ? ' disabled' : ''}>${esc(optionLabel(o))}</button>`;
      }).join('')}</div>
    </div>`;
  }

  function zeichnen() {
    blatt.querySelector('.rand').outerHTML = rand(fertig ? stufeAus(punkte(), n) : '');
    blatt.querySelector('#sw-inhalt').innerHTML = `
      <p class="sw-text${a.teil === 'c' ? ' lang' : ''}">${textHTML()}</p>
      <p class="sw-stand">${Object.keys(wahl).length} von ${n} Stellen bearbeitet</p>
      ${fertig ? `<p class="blatt-label abstand">Dein überarbeiteter Text</p><p class="fassung fertig">${esc(zusammensetzen(stuecke, ersatz))}</p>` : ''}
      ${panelHTML()}`;
    waageSetzen(fig, werte(), n);
  }

  function anfang() {
    k.sagen({
      kopf: 'Bring den Text auf die sachliche Seite.',
      inhalt: `<p>Tipp auf eine markierte Stelle und wähle einen Ersatz. Ein Versuch je Stelle.</p>
        <p class="klein">Manchmal ist „streichen“ oder „so lassen“ die beste Wahl. Sachlich heißt genau, nicht gestelzt.</p>`,
    });
  }

  function waehlen(o) {
    const s = marken.find((x) => x.id === offen);
    wahl[offen] = o;
    ersatz[offen] = eingesetzt(a.stellen[offen], s.wort, o);
    fertig = Object.keys(wahl).length === n;
    zeichnen();
    const st = STUFE[o.s];
    const erkl = erklaerung(o, VERBEN);
    const richtig = ersatz[offen];
    const inhalt = `${erkl ? `<p>${esc(erkl)}</p>` : ''}${o.s === 'r' ? '' : `<p class="loesung-zeile">Eingesetzt: ${richtig === '' ? '„' + esc(s.wort) + '“ gestrichen' : '„' + esc(richtig) + '“'}</p>`}`;
    if (fertig) {
      const p = punkte();
      k.abschluss(stufeAus(p, n), p, inhalt);
      return;
    }
    const rest = n - Object.keys(wahl).length;
    k.sagen({
      stufe: st, kopf: KURZ[st], stimmung: STIMMUNG[st],
      inhalt: `${inhalt}<p class="klein">${rest === 1 ? 'Noch eine Stelle.' : `Noch ${rest} Stellen.`}</p>`,
      weiter: 'Nächste Stelle',
      beiWeiter: () => {
        offen = naechste();
        zeichnen();
        anfang();
        blatt.querySelector('.korrektur .opt')?.focus({ preventScroll: true });
      },
    });
    k.rueck.querySelector('#weiter')?.focus({ preventScroll: true });
    rueckZeigen(k.rueck);
  }

  function antippen(id) {
    offen = offen === id && !wahl[id] ? null : id;
    zeichnen();
    if (!wahl[id] && !fertig) anfang();
    blatt.querySelector(`.sw-mk[data-id="${id}"]`)?.focus({ preventScroll: true });
  }

  blatt.addEventListener('click', (ev) => {
    const mk = ev.target.closest('.sw-mk');
    if (mk) { antippen(mk.dataset.id); return; }
    const b = ev.target.closest('[data-opt]');
    if (b && offen && !wahl[offen]) waehlen(opts[offen][Number(b.dataset.opt)]);
  });
  blatt.addEventListener('keydown', (ev) => {
    const mk = ev.target.closest('.sw-mk');
    if (!mk || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    ev.preventDefault();
    antippen(mk.dataset.id);
  });

  offen = marken[0].id;
  zeichnen();
  anfang();
}

// ---------- Teil B: Redeeinleitungen
function rede(k) {
  const { a, blatt } = k;
  const opts = mischen(a.optionen);
  let markiert = null;
  let wahl = null;

  function satzHTML() {
    const [vor, nach] = a.satz.split('___');
    const mitte = wahl
      ? `<span class="sw-einsatz s-${STUFE[wahl.s]}">${esc(wahl.s === 'r' ? wahl.text : a.optionen.find((o) => o.s === 'r').text)}</span>`
      : markiert ? `<span class="sw-einsatz vorschau">${esc(markiert.text)}</span>` : '<span class="luecke" aria-label="Lücke"></span>';
    return `${esc(vor)}${mitte}${esc(nach)}`;
  }

  function zeichnen() {
    const stufe = wahl ? stufeAus(WERT[wahl.s] * 2, 2) : '';
    blatt.innerHTML = `${rand(stufe)}<div class="blatt-inhalt">
      ${kopfHTML(a)}
      <figure class="sw-quelle">
        <figcaption>${esc(a.wer)}</figcaption>
        <blockquote>„${esc(a.zitat)}“</blockquote>
      </figure>
      <p class="blatt-label abstand">Deine Analyse</p>
      <p class="sw-satz">${satzHTML()}</p>
      <p class="blatt-label abstand">${wahl ? 'Die Verben im Vergleich' : 'Welches Verb trifft, was die Person tut?'}</p>
      <div class="typen" role="group" aria-label="Verben">${opts.map((o, i) => {
        let cls = '';
        if (wahl) cls = (o === wahl ? ` s-${STUFE[o.s]}` : o.s === 'r' ? ' loesung' : '') + (o === markiert && o !== wahl ? ' im-vergleich' : '');
        else if (o === markiert) cls = ' gewaehlt';
        return `<button type="button" class="typ sw-verb${cls}" data-opt="${i}"${wahl ? '' : ` aria-pressed="${o === markiert}"`}>${esc(o.text)}</button>`;
      }).join('')}</div>
      ${markiert && !wahl ? `<p class="typ-erkl">${esc(VERBEN[markiert.v])}</p><button type="button" class="btn pri" id="einsetzen">„${esc(markiert.text)}“ einsetzen</button>` : ''}
      ${wahl && markiert && markiert !== wahl ? `<p class="typ-erkl">${esc(erklaerung(markiert, VERBEN))}</p>` : ''}
    </div>`;
  }

  blatt.addEventListener('click', (ev) => {
    if (ev.target.closest('#einsetzen') && markiert && !wahl) {
      wahl = markiert;
      const p = WERT[wahl.s] * 2;
      zeichnen();
      const richtig = a.optionen.find((o) => o.s === 'r');
      const inhalt = `<p>${esc(erklaerung(wahl, VERBEN))}</p>${wahl.s === 'r' ? '' : `<p class="loesung-zeile">Eingesetzt: „${esc(richtig.text)}“</p>`}
        <p class="klein">Tipp auf die anderen Verben, um ihre Bedeutung zu vergleichen.</p>`;
      k.abschluss(stufeAus(p, 2), p, inhalt);
      return;
    }
    const b = ev.target.closest('[data-opt]');
    if (!b) return;
    markiert = opts[Number(b.dataset.opt)];
    zeichnen();
    blatt.querySelector(wahl ? `[data-opt="${b.dataset.opt}"]` : '#einsetzen')?.focus({ preventScroll: true });
  });

  zeichnen();
  k.sagen({
    kopf: 'Was tut die Person mit ihrer Aussage?',
    inhalt: `<p>Lies die Aussage und wähle das Verb, das genau passt.</p>
      <p class="klein">Tipp auf ein Verb, dann siehst du, was es bedeutet. Erst mit „einsetzen“ legst du dich fest. Ein Versuch.</p>`,
  });
}
