// Der Satzbahnhof: Stellwerk (Start), Abschlusszug, Urkunde, Router
import { MODES, TASKS, UMSTELL, DREH, HALLE, KONTROLLE, GLIEDER, SATZARTEN, mid } from './saetze.js';
import { state, save, isDone, hasStamp, isOpen, stampCount, MAX_STAMPS, modeDone, modeComplete, allComplete, nextTask } from './store.js';
import { icon, stempel } from './icons.js';
import { kuppel, sceneSvg, RAILS } from './art.js';
import { unitHtml, Yard } from './yard.js';
import { view, renderNav, openSpick } from './shell.js';
import { esc, bild, wireBilder, wait, reduced, sfx } from './util.js';
import { renderIntro, renderUmstell, renderDreh, renderSort } from './m1.js';
import { renderHalle } from './m2.js';
import { renderKontrolle } from './m3.js';

try {
  if (window.top !== window.self) document.documentElement.classList.add('embedded');
} catch {
  document.documentElement.classList.add('embedded');
}

const T = 'Der Satzbahnhof';
const href = (m, id) => `#/${m}/${id}`;

// Beschriftung der Fahrkarten pro Aufgabe
function taskLabel(id) {
  if (id === 'sort') return 'S';
  return id.replace(/^[a-z]/, '');
}

// ---------------------------------------------------------------- Stellwerk

function nextAny() {
  if (!state.intro) return '#/m1/a';
  for (const m of ['m1', 'm2', 'm3']) {
    const n = nextTask(m);
    if (n) return href(m, n);
  }
  return '#/abschluss';
}

function modeLink(m) {
  if (m === 'm1' && !state.intro) return '#/m1/a';
  return href(m, nextTask(m) || TASKS[m][0]);
}

function heroArt() {
  const train = [
    { k: 'a', type: 'wagon', text: 'der Güterzug' },
    { k: 'l', type: 'lok', text: 'bringt' },
    { k: 'b', type: 'wagon', text: 'morgen' },
    { k: 'c', type: 'wagon', text: 'frische Äpfel' },
  ];
  return `<div class="hero-yard">
    <div class="scene">${sceneSvg('gleis')}${bild('start')}</div>
    <div class="rails">${RAILS}</div>
    <div class="hero-train">${train.map(unitHtml).join('')}</div>
    <div class="hero-kuppel"><span class="kuppel-fallback">${kuppel('winken')}</span>${bild('kuppel-winken')}</div>
  </div>`;
}

// Kontrollraum: die Tafel mit den drei Linien zeigt den Fortschritt je Gleis
const LINIEN = { m1: { y: 29.6, c: '#5b95ff' }, m2: { y: 40, c: '#4fd37f' }, m3: { y: 49.8, c: '#f39a45' } };

function kontrollraum() {
  return `<figure class="gp-room">
    ${bild('kontrollraum')}
    ${MODES.map((m) => {
      const ids = TASKS[m.id];
      const l = LINIEN[m.id];
      const now = nextTask(m.id);
      const dots = ids
        .map((id, i) => `<i class="gp-dot${isDone(id) ? ' done' : ''}${id === now ? ' now' : ''}" style="left:${((i + 0.5) / ids.length) * 100}%"></i>`)
        .join('');
      return `<a class="gp-linie" href="${modeLink(m.id)}" style="top:${l.y}%;--c:${l.c}" aria-label="Gleis ${m.gleis}, ${m.name}: ${modeDone(m.id)} von ${ids.length} geschafft">
        <span class="gp-linie-name">Gleis ${m.gleis} · ${m.name}</span>${dots}</a>`;
    }).join('')}
  </figure>`;
}

function trackLamps(m) {
  const n = modeDone(m);
  const all = TASKS[m].length;
  return n === all ? 'go' : n > 0 || (m === 'm1' && state.intro) ? 'busy' : 'off';
}

function ticketRow(m, ids, title) {
  return `<div class="ticket-row"><span class="ticket-row-label">${title}</span><div class="tickets">${ids
    .map((id) => {
      const open = isOpen(m, id);
      const done = isDone(id);
      const cls = `tk${done ? ' done' : ''}${hasStamp(id) ? ' stamped' : ''}${!open ? ' locked' : ''}${nextTask(m) === id ? ' now' : ''}`;
      return open ? `<a class="${cls}" href="${href(m, id)}" aria-label="${title} ${taskLabel(id)}${done ? ', geschafft' : ''}">${taskLabel(id)}</a>` : `<span class="${cls}" aria-label="${title} ${taskLabel(id)}, noch gesperrt">${icon('lock', 12)}</span>`;
    })
    .join('')}</div></div>`;
}

function renderHome() {
  const next = nextAny();
  const started = Object.keys(state.done).length > 0 || state.intro;
  const rows = {
    m1: `${`<div class="ticket-row"><span class="ticket-row-label">Kraftprobe</span><div class="tickets"><a class="tk${state.intro ? ' done' : ''}${!state.intro ? ' now' : ''}" href="#/m1/a">A</a></div></div>`}${ticketRow('m1', UMSTELL.map((s) => s.id), 'Umstellprobe')}${ticketRow('m1', [...DREH.map((s) => s.id), 'sort'], 'Drehscheibe')}`,
    m2: ticketRow('m2', HALLE.map((s) => s.id), 'Sätze'),
    m3: ticketRow('m3', KONTROLLE.map((s) => s.id), 'Züge'),
  };
  view.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <p class="kicker">Deutsch · Klasse 6 · Satzglieder</p>
        <h1>Der Satzbahnhof</h1>
        <p class="lead">Im Güterbahnhof Satzweiler ist jeder Satz ein Güterzug. Die Lok ist das Prädikat, der Kern des Satzes. Die Waggons sind die Satzglieder. Mit Kuppel, dem Rangier-Roboter, stellst du Züge um, packst Waggons und bestimmst die Fracht.</p>
        <div class="hero-actions">
          <a class="btn primary big" href="${next}">${started ? 'Weiter rangieren' : 'Dienst antreten'}${icon('right', 18)}</a>
          <button type="button" class="btn big" data-spick="lok">${icon('book', 18)}Fahrplanheft</button>
        </div>
        <p class="stamp-line">${stempel(true, 16)}<span><b>${stampCount()}</b> von ${MAX_STAMPS} Fahrkarten gestempelt</span></p>
      </div>
      ${heroArt()}
    </section>
    <section class="gleisplan" aria-label="Gleisplan">
      <div class="gp-head"><h2>Gleisplan</h2><p class="small">Kuppel empfiehlt: erst Gleis 1, dann 2, dann 3. Du darfst aber frei wählen.</p></div>
      ${kontrollraum()}
      <div class="gp-board">
        <svg class="gp-lines" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 150 H40 C80 150 90 50 140 50 H200" class="gp-track ${trackLamps('m1')}"/>
          <path d="M0 150 H200" class="gp-track ${trackLamps('m2')}"/>
          <path d="M0 150 H40 C80 150 90 250 140 250 H200" class="gp-track ${trackLamps('m3')}"/>
        </svg>
        <div class="gp-modes">${MODES.map(
          (m) => `
          <article class="gp-mode lamp-${trackLamps(m.id)}">
            <div class="gp-mode-head">
              <span class="gp-lamp"></span>
              <div><p class="gp-no"><span class="gp-swatch" style="--c:${LINIEN[m.id].c}"></span>Gleis ${m.gleis} · ca. ${m.minuten} Min</p><h3>${m.name}</h3><p class="small">${m.text}</p></div>
              <span class="gp-count">${modeDone(m.id)} von ${TASKS[m.id].length}</span>
            </div>
            ${rows[m.id]}
          </article>`,
        ).join('')}</div>
      </div>
    </section>
    <section class="extras">
      ${
        allComplete() || state.teacher
          ? `<a class="extra-card" href="#/abschluss">${icon('train', 20)}<div><h3>Abschlusszug</h3><p class="small">Alle lackierten Waggons fahren bei Sonnenuntergang über das Viadukt.</p></div></a>`
          : `<div class="extra-card locked">${icon('lock', 20)}<div><h3>Abschlusszug</h3><p class="small">Fährt, wenn alle drei Gleise geschafft sind.</p></div></div>`
      }
      <a class="extra-card" href="#/urkunde">${icon('award', 20)}<div><h3>Urkunde</h3><p class="small">Rangiermeisterin oder Rangiermeister von Satzweiler. Mit deinen Stempeln, zum Ausdrucken.</p></div></a>
    </section>`;
  wireBilder(view);
}

// ---------------------------------------------------------------- Abschlusszug

async function renderFinale() {
  if (!allComplete() && !state.teacher) {
    location.hash = '#/';
    return;
  }
  const painted = state.painted.length ? state.painted : KONTROLLE.slice(0, 2).flatMap((s) => s.glieder.map((t) => ({ k: t.k, text: mid(t), g: t.tag })));
  view.innerHTML = `
    <div class="book-head"><div><p class="kicker">Sonnenuntergang über Satzweiler</p><h1>Der Abschlusszug</h1><p class="small">${painted.length} lackierte Waggons aus der Frachtkontrolle fahren über das Viadukt.</p></div>
    <a class="btn primary" href="#/urkunde">${icon('award', 18)}Zur Urkunde</a></div>
    <div id="finale" class="finale"></div>`;
  const yard = new Yard(view.querySelector('#finale'), { scene: 'viadukt', fixed: 0.62 });
  yard.host.classList.add('finale-yard');
  yard.set([{ k: 'lok', type: 'lok', text: 'Prädikat' }, ...painted.map((p, i) => ({ k: 'p' + i, type: 'wagon', text: p.text, g: p.g }))], { animate: false });
  state.finale = true;
  save();
  if (reduced()) return;
  // langsam von rechts nach links über das Viadukt
  const tr = yard.train;
  yard.wrap.classList.remove('scroll');
  tr.style.setProperty('--s', '0.62');
  tr.style.marginLeft = '0';
  const w = tr.getBoundingClientRect().width;
  const W = yard.wrap.clientWidth;
  const dur = Math.max(10, (w + W) / 140);
  tr.style.transition = 'none';
  tr.style.transform = `translateX(${W / 0.62}px)`;
  void tr.offsetWidth;
  yard.host.classList.add('rolling', 'puff');
  sfx.whistle();
  tr.style.transition = `transform ${dur}s linear`;
  tr.style.transform = `translateX(${(-w - 40) / 0.62}px)`;
  await wait(dur * 1000);
  if (!yard.host.isConnected) return;
  // zweite Runde: einfahren und auf dem Viadukt halten
  tr.style.transition = 'none';
  tr.style.transform = `translateX(${W / 0.62}px)`;
  void tr.offsetWidth;
  const stop = Math.max(0, (W - w) / 2);
  const dur2 = Math.max(4, (W - stop) / 140);
  tr.style.transition = `transform ${dur2}s cubic-bezier(0.22, 1, 0.36, 1)`;
  tr.style.transform = `translateX(${stop / 0.62}px)`;
  await wait(dur2 * 1000);
  yard.host.classList.remove('rolling', 'puff');
  sfx.hiss?.();
}

// ---------------------------------------------------------------- Urkunde und Übersicht für die Lehrkraft

function teacherTable() {
  const e = state.err;
  const row = (label, n) => `<tr><td>${label}</td><td class="num">${n || 0}</td></tr>`;
  const m1 = [...Object.keys(SATZARTEN).map((a) => [SATZARTEN[a].name, e.m1[a]]), ['Umstellprobe (Kupplung)', e.m1.umstellprobe], ['Satzglieder zählen', e.m1.zaehlen]];
  const m2 = [['Prädikat finden', e.m2.praedikat], ...Object.keys(GLIEDER).map((g) => [GLIEDER[g].name, e.m2[g]])];
  const m3 = Object.keys(GLIEDER).map((g) => [GLIEDER[g].name, e.m3[g]]);
  const names = { ...Object.fromEntries(Object.entries(GLIEDER).map(([k, v]) => [k, v.kurz])), adv: 'Adverbiale Bestimmung' };
  const mix = Object.entries(e.mix)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, n]) => {
      const [r, w] = key.split('>');
      return row(`${names[r]} als ${names[w] || w} bestimmt`, n);
    })
    .join('');
  const table = (title, rows) => `<div><h3>${title}</h3><table class="t-table"><tbody>${rows.filter(([, n]) => n).map(([l, n]) => row(l, n)).join('') || '<tr><td colspan="2" class="muted">Keine Fehler</td></tr>'}</tbody></table></div>`;
  return `
    <details class="teacher">
      <summary>${icon('chart', 18)}Übersicht für die Lehrkraft</summary>
      <p class="small">Fehler auf diesem Gerät, nach Modus aufgeschlüsselt. Hörprobe in der Kuppelhalle: ${state.ohr.gut} Sätze als gut, ${state.ohr.schief} als schief eingeschätzt.</p>
      <div class="t-grid">
        ${table('Gleis 1: Rangierschule', m1)}
        ${table('Gleis 2: Kuppelhalle', m2)}
        ${table('Gleis 3: Frachtkontrolle', m3)}
        <div><h3>Häufige Verwechslungen</h3><table class="t-table"><tbody>${mix || '<tr><td colspan="2" class="muted">Keine</td></tr>'}</tbody></table></div>
      </div>
    </details>`;
}

function renderUrkunde() {
  const titel = state.form === 'm' ? 'Rangiermeister' : 'Rangiermeisterin';
  const d = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  view.innerHTML = `
    <div class="book-head"><div><p class="kicker">Güterbahnhof Satzweiler</p><h1>Urkunde</h1><p class="small">Der Name bleibt nur auf diesem Gerät gespeichert.</p></div>
    <button type="button" class="btn" id="print">${icon('printer', 18)}<span>Drucken</span></button></div>
    <div class="urkunde-wrap">
      <article class="urkunde">
        <div class="urkunde-bg">${bild('urkunde')}</div>
        <div class="urkunde-in">
          <div class="urkunde-kuppel"><span class="kuppel-fallback">${kuppel('signal')}</span>${bild('kuppel-jubel')}</div>
          <p class="u-small">Der Güterbahnhof Satzweiler ernennt</p>
          <p class="u-name">${esc(state.name) || 'Dein Name'}</p>
          <p class="u-small">zur Ehre als</p>
          <p class="u-title">${titel} von Satzweiler</p>
          <p class="u-stamps">${stempel(true, 20)}<span>${stampCount()} von ${MAX_STAMPS} Fahrkarten gestempelt</span></p>
          <div class="u-modes">${MODES.map((m) => `<span class="${modeComplete(m.id) ? 'ok' : ''}">${modeComplete(m.id) ? icon('check', 14) : ''}Gleis ${m.gleis}: ${m.name}</span>`).join('')}</div>
          <p class="u-date">Satzweiler, ${d} · gezeichnet: Kuppel, Rangier-Roboter</p>
        </div>
        <div class="u-seal" aria-hidden="true">${stempel(true, 20)}<b>${stampCount()}</b><span>von ${MAX_STAMPS}</span></div>
      </article>
      <form class="id-form" onsubmit="return false">
        <label class="group"><span class="group-label">Name auf der Urkunde</span><input type="text" id="name" maxlength="28" autocomplete="off" value="${esc(state.name)}" placeholder="Vorname"></label>
        <div class="group"><span class="group-label">Titel</span><div class="opts" id="form">${[['w', 'Rangiermeisterin'], ['m', 'Rangiermeister']].map(([v, l]) => `<button type="button" class="opt" data-v="${v}" aria-pressed="${state.form === v}">${l}</button>`).join('')}</div></div>
        ${allComplete() ? '' : `<p class="small">Noch nicht alle Gleise geschafft. Die Urkunde zeigt, wie weit du bist.</p>`}
      </form>
    </div>
    ${teacherTable()}`;
  wireBilder(view);
  view.querySelector('#print').onclick = () => window.print();
  view.querySelector('#name').addEventListener('input', (e) => {
    state.name = e.target.value.slice(0, 28);
    save();
    view.querySelector('.u-name').textContent = state.name || 'Dein Name';
  });
  view.querySelector('#form').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b) return;
    state.form = b.dataset.v;
    save();
    renderUrkunde();
  });
}

// ---------------------------------------------------------------- Router

let lastYardCleanup = null;
function route() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  const dlg = document.getElementById('dialog');
  if (dlg.open) dlg.close();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  renderNav();
  const find = (list, id) => list.find((s) => s.id === id);
  let title = T;
  if (a === 'm1' && b === 'a') {
    renderIntro();
    title = `Kraftprobe · ${T}`;
  } else if (a === 'm1' && find(UMSTELL, b) && isOpen('m1', b)) {
    renderUmstell(find(UMSTELL, b));
    title = `Umstellprobe ${b.slice(1)} · ${T}`;
  } else if (a === 'm1' && find(DREH, b) && isOpen('m1', b)) {
    renderDreh(find(DREH, b));
    title = `Drehscheibe ${b.slice(1)} · ${T}`;
  } else if (a === 'm1' && b === 'sort' && isOpen('m1', 'sort')) {
    renderSort();
    title = `Abstellgleise · ${T}`;
  } else if (a === 'm2' && find(HALLE, b) && isOpen('m2', b)) {
    renderHalle(find(HALLE, b));
    title = `Kuppelhalle ${b.slice(1)} · ${T}`;
  } else if (a === 'm3' && find(KONTROLLE, b) && isOpen('m3', b)) {
    renderKontrolle(find(KONTROLLE, b));
    title = `Frachtkontrolle ${b.slice(1)} · ${T}`;
  } else if (a === 'abschluss') {
    renderFinale();
    title = `Abschlusszug · ${T}`;
  } else if (a === 'urkunde') {
    renderUrkunde();
    title = `Urkunde · ${T}`;
  } else {
    if (a) history.replaceState(null, '', location.pathname + location.search);
    renderHome();
    title = `${T} · Satzglieder bestimmen`;
  }
  document.title = title;
  void lastYardCleanup;
}

window.addEventListener('hashchange', route);
route();
void openSpick;
void Yard;
