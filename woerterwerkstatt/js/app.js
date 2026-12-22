// Wörterwerkstatt: Startseite, Szenen, Geschichtenbuch und Satzbaukasten
import { CHAPTERS, SCENES, sceneById, resultSentence, HINTS, MERKZETTEL, TOWER_FORMS, HERO } from './scenes.js';
import { Stage, staticScene } from './stage.js';
import { icon, stars } from './icons.js';
import { state, isDone, starsOf, totalStars, maxStars, finish, isUnlocked, nextScene, baukastenOpen } from './store.js';
import { renderBaukasten } from './baukasten.js';

const view = document.getElementById('view');

// In der Lernspiele-Übersicht eingebettet: deren Leiste hat schon den Weg zurück
try {
  if (window.top !== window.self) document.documentElement.classList.add('embedded');
} catch {
  document.documentElement.classList.add('embedded');
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const markHtml = (t) => esc(t).replace(/\[(.+?)\]/g, '<mark class="hl">$1</mark>');
const plain = (t) => t.replace(/[[\]]/g, '');
const markedWords = (t) => [...t.matchAll(/\[(.+?)\]/g)].map((m) => m[1]).join(' … ');
const thumb = (s, after) => staticScene(s.bg, s.draw(after), s.time[after ? 1 : 0]);

const REF_NAMES = { karte: 'die Karte', brief: 'den Brief', mia: 'Mia', ben: 'Ben', lea: 'Lea', oma: 'die Oma', schluessel: 'den Schlüssel', truhe: 'die große Truhe', bruno: 'Bruno', flocke: 'Flocke', pepper: 'Pepper' };

function renderNav(route) {
  const items = [
    ['#/', 'Geschichte', 'book', route === 'home' || route === 'scene'],
    ['#/buch', 'Buch', 'note', route === 'buch'],
    ['#/baukasten', 'Satzbaukasten', baukastenOpen() ? 'blocks' : 'lock', route === 'baukasten'],
  ];
  document.getElementById('nav').innerHTML = items
    .map(([href, label, ic, active]) => `<a class="nav-link${active ? ' active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}>${icon(ic, 18)}<span>${label}</span></a>`)
    .join('');
  document.getElementById('star-total').innerHTML = `${icon('star', 16)}<span><b>${totalStars()}</b><span class="of"> von ${maxStars()}</span></span>`;
}

// ---------------------------------------------------------------- Startseite

function renderHome() {
  const next = nextScene();
  const startScene = next || SCENES[0];
  const anyDone = Object.keys(state.done).length > 0;
  view.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <p class="kicker">Deutsch · Klasse 5</p>
        <h1>Die Wörterwerkstatt</h1>
        <p class="lead">Mia, Ben und Lea machen einen Ausflug zur Burg. Du erzählst ihre Geschichte Szene für Szene: Du bestimmst ein Wort und veränderst es nach einem Auftrag. Das Bild zeigt dir sofort, was deine Änderung bewirkt.</p>
        <div class="hero-actions">
          ${next ? `<a class="btn primary big" href="#/szene/${next.id}">${anyDone ? 'Weiter mit Szene ' + (SCENES.indexOf(next) + 1) : 'Loslegen'}${icon('right', 18)}</a>` : `<a class="btn primary big" href="#/buch">${icon('book', 18)}Deine Geschichte lesen</a>`}
          <button type="button" class="btn big" data-merk="verben">${icon('note', 18)}Merkzettel</button>
        </div>
      </div>
      <a class="hero-art" href="#/szene/${startScene.id}" aria-label="Zur nächsten Szene">${staticScene(HERO.bg, HERO.actors, HERO.time).replace(' still', '')}</a>
    </section>
    ${CHAPTERS.map(
      (c, ci) => `
      <section class="chapter">
        <div class="chapter-head">
          <span class="chapter-no">${ci + 1}</span>
          <div><h2>${c.title} <span class="place">${c.place}</span></h2><p class="small">${c.text}</p></div>
          <span class="chapter-count">${c.scenes.filter((s) => isDone(s.id)).length} von ${c.scenes.length}</span>
        </div>
        <div class="scene-row">
          ${c.scenes
            .map((s) => {
              const open = isUnlocked(s);
              const done = isDone(s.id);
              const n = SCENES.indexOf(s) + 1;
              if (!open) return `<div class="scene-card locked" aria-label="Szene ${n}, noch gesperrt"><div class="thumb">${icon('lock', 20)}</div><div class="scene-meta"><span>Szene ${n}</span></div></div>`;
              return `<a class="scene-card${done ? ' done' : ''}${next === s ? ' current' : ''}" href="#/szene/${s.id}"><div class="thumb">${thumb(s, done)}</div><div class="scene-meta"><span>Szene ${n}</span>${done ? stars(starsOf(s.id), 3, 12) : next === s ? '<span class="now">als Nächstes</span>' : ''}</div></a>`;
            })
            .join('')}
        </div>
      </section>`,
    ).join('')}
    <section class="extras">
      <a class="extra-card" href="#/buch">${icon('book', 20)}<div><h3>Dein Geschichtenbuch</h3><p class="small">Alle Szenen, die du geschafft hast, als zusammenhängende Geschichte. Du kannst sie auch ausdrucken.</p></div></a>
      ${
        baukastenOpen()
          ? `<a class="extra-card" href="#/baukasten">${icon('blocks', 20)}<div><h3>Satzbaukasten</h3><p class="small">Für alle, die schon fertig sind: Bau eigene Sätze und schau, wie sich das Bild verändert.</p></div></a>`
          : `<div class="extra-card locked">${icon('lock', 20)}<div><h3>Satzbaukasten</h3><p class="small">Wird frei, wenn du Kapitel 2 geschafft hast.</p></div></div>`
      }
    </section>`;
}

// ---------------------------------------------------------------- Merkzettel

function openMerkzettel(chapterId) {
  const dlg = document.getElementById('dialog');
  const tabs = CHAPTERS.filter((c) => c.id !== 'fest');
  const show = (id) => {
    dlg.innerHTML = `
      <div class="dlg-head"><h2>Merkzettel</h2><button type="button" class="icon-btn" data-close aria-label="Schließen">${icon('x', 20)}</button></div>
      <div class="tabs" role="tablist">${tabs.map((c) => `<button type="button" role="tab" class="tab" data-tab="${c.id}" aria-selected="${c.id === id}">${c.title}</button>`).join('')}</div>
      <dl class="merk">${MERKZETTEL[id].map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
  };
  show(chapterId === 'fest' ? 'verben' : chapterId);
  dlg.onclick = (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) show(t.dataset.tab);
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  };
  dlg.showModal();
}

document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-merk]');
  if (m) openMerkzettel(m.dataset.merk);
});

// ---------------------------------------------------------------- Szene

function renderScene(s) {
  if (!isUnlocked(s)) {
    location.hash = '#/';
    return;
  }
  const n = SCENES.indexOf(s);
  const words = markedWords(s.sentence);
  const kind = s.kind || 'gap';
  let mistakes1 = 0;
  let mistakes2 = 0;
  let shown = false;
  let picked = null;
  // Meldungen für die Auswertung der Lehrkräfte
  const LS = window.Lernspiele;
  const titel = `${s.chapter.title} ${s.si + 1}: ${s.sentence.replace(/[[\]]/g, '')}`;
  const falsch = (antwort) => LS?.falsch?.(s.id, titel, antwort);
  let floors = s.build ? s.build.min : 0;
  let phase = 1;

  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div id="stage"></div>
        <div class="sentence-card">
          <p class="meta">Kapitel ${s.ci + 1} · ${s.chapter.title} · Szene ${s.si + 1} von ${s.chapter.scenes.length}</p>
          <p class="sentence" id="sentence">${markHtml(s.sentence)}</p>
        </div>
      </div>
      <aside class="panel" aria-live="polite">
        <div class="panel-head">
          <h2>Szene ${n + 1}</h2>
          <button type="button" class="btn small-btn" data-merk="${s.chapter.id}">${icon('note', 16)}<span>Merkzettel</span></button>
        </div>
        <section class="step" id="step1">
          <h3 class="step-head"><span class="num">1</span>Bestimmen</h3>
          <p class="step-text">Bestimme das markierte Wort <b>„${esc(words)}“</b>.</p>
          ${s.ask
            .map((a, i) =>
              a.type === 'ref'
                ? `<div class="group ref-group" data-i="${i}"><span class="group-label">${a.label}</span><p class="ref-prompt">${icon('pointer', 16)}<span>${a.prompt}</span></p><p class="ref-picked" id="ref-picked">Noch nichts angetippt</p><p class="group-hint" hidden></p></div>`
                : `<div class="group" data-i="${i}" role="group" aria-label="${a.label}"><span class="group-label">${a.label}</span><div class="opts">${a.options.map((o) => `<button type="button" class="opt" data-v="${o}">${o}</button>`).join('')}</div><p class="group-hint" hidden></p></div>`,
            )
            .join('')}
          <div class="msg" id="msg1" role="status"></div>
          <button type="button" class="btn primary" id="check1">${icon('check', 18)}Prüfen</button>
        </section>
        <section class="step" id="step2" hidden>
          <h3 class="step-head"><span class="num">2</span>Verändern</h3>
          <p class="task">${s.task}</p>
          <div id="work"></div>
          <div class="msg" id="msg2" role="status"></div>
          <div class="row">
            <button type="button" class="btn primary" id="check2">${icon('check', 18)}Prüfen</button>
            <button type="button" class="link-btn" id="reveal" hidden>${icon('eye', 16)}<span>Lösung zeigen</span></button>
          </div>
        </section>
        <section class="step done-step" id="step3" hidden></section>
      </aside>
    </div>`;

  const stage = new Stage(view.querySelector('#stage'), { label: plain(s.sentence) });
  const draw = (after) => stage.render(s.bg, s.draw(after, s.build ? { floors } : undefined), s.time[after ? 1 : 0]);
  stage.render(s.bg, s.draw(false, s.build ? { floors } : undefined), s.time[0], { instant: true });

  // ----- Schritt 1
  const step1 = view.querySelector('#step1');
  const refAsk = s.ask.find((a) => a.type === 'ref');
  if (refAsk) {
    stage.setPicking(true);
    stage.onPick = (ref) => {
      if (phase !== 1) return;
      picked = ref;
      stage.mark(ref, 'sel');
      view.querySelector('#ref-picked').textContent = 'Angetippt: ' + (REF_NAMES[ref] || ref);
      view.querySelector('.ref-group').classList.remove('bad');
    };
  }
  step1.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || phase !== 1) return;
    const g = b.closest('.group');
    if (g.classList.contains('ok')) return;
    g.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    g.classList.remove('bad');
    g.querySelector('.group-hint').hidden = true;
  });

  function msg(id, kind, text) {
    const m = view.querySelector(id);
    m.className = 'msg ' + kind;
    m.innerHTML = text ? `${icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info', 18)}<span>${text}</span>` : '';
  }

  view.querySelector('#check1').onclick = () => {
    let missing = false;
    let wrong = 0;
    s.ask.forEach((a, i) => {
      const g = step1.querySelector(`.group[data-i="${i}"]`);
      if (g.classList.contains('ok')) return;
      const chosen = a.type === 'ref' ? picked : g.querySelector('.opt[aria-pressed="true"]')?.dataset.v;
      if (!chosen) {
        missing = true;
        return;
      }
      const right = Array.isArray(a.answer) ? a.answer.includes(chosen) : chosen === a.answer;
      g.classList.toggle('ok', right);
      g.classList.toggle('bad', !right);
      const h = g.querySelector('.group-hint');
      h.hidden = right;
      if (!right) {
        wrong++;
        falsch(`${a.label}: ${chosen}`);
        h.textContent = HINTS[a.label] || '';
        if (a.type === 'ref') stage.mark(picked, 'bad');
      } else if (a.type === 'ref') stage.mark(picked, 'ok');
    });
    if (wrong) mistakes1++;
    if (missing && !wrong) return msg('#msg1', 'info', 'Wähle in jeder Zeile eine Antwort.');
    if (wrong) return msg('#msg1', 'bad', wrong === 1 ? 'Eine Angabe stimmt noch nicht. Lies den Tipp darunter.' : 'Ein paar Angaben stimmen noch nicht. Lies die Tipps darunter.');
    if (missing) return msg('#msg1', 'info', 'Das Richtige ist grün. Wähle jetzt noch in den übrigen Zeilen.');
    // geschafft
    phase = 2;
    stage.setPicking(false);
    setTimeout(() => stage.mark(null), 900);
    msg('#msg1', 'ok', mistakes1 ? 'Richtig bestimmt.' : 'Richtig bestimmt, gleich beim ersten Versuch.');
    view.querySelector('#check1').hidden = true;
    step1.classList.add('finished');
    const step2 = view.querySelector('#step2');
    step2.hidden = false;
    setupWork();
    step2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    step2.querySelector('input, .opt, .counter button')?.focus({ preventScroll: true });
  };

  // ----- Schritt 2
  const work = () => view.querySelector('#work');
  let lastInput = null;

  function gapHtml(gap, answers) {
    let i = 0;
    const parts = esc(gap).split('{}');
    return parts
      .map((p, j) => {
        if (j === parts.length - 1) return p;
        const len = Math.max(...answers[i].map((a) => a.length));
        const html = `${p}<input class="gap" data-i="${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${Math.max(4, len + 1.5)}ch" aria-label="Lücke ${i + 1}">`;
        i++;
        return html;
      })
      .join('');
  }

  function setupWork() {
    const w = work();
    if (kind === 'gap' || kind === 'build') {
      w.innerHTML = `${
        kind === 'build'
          ? `<div class="counter"><span class="small">Roter Turm</span><button type="button" class="icon-btn" data-d="-1" aria-label="Stockwerk weg">${icon('minus', 18)}</button><b id="floors">${floors}</b><button type="button" class="icon-btn" data-d="1" aria-label="Stockwerk dazu">${icon('plus', 18)}</button><span class="small">Stockwerke</span></div>`
          : ''
      }<p class="gap-line">${gapHtml(s.gap, s.answers)}</p>
      <div class="keys" aria-label="Sonderzeichen">${['ä', 'ö', 'ü', 'ß'].map((k) => `<button type="button" class="key" data-k="${k}">${k}</button>`).join('')}</div>`;
      w.querySelectorAll('.gap').forEach((inp) => {
        inp.addEventListener('focus', () => (lastInput = inp));
        inp.addEventListener('input', () => inp.classList.remove('bad'));
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') check2();
        });
      });
      lastInput = w.querySelector('.gap');
      w.querySelectorAll('.key').forEach((k) =>
        k.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const inp = lastInput;
          if (!inp) return;
          const a = inp.selectionStart ?? inp.value.length;
          const b = inp.selectionEnd ?? inp.value.length;
          inp.value = inp.value.slice(0, a) + k.dataset.k + inp.value.slice(b);
          inp.focus();
          inp.setSelectionRange(a + 1, a + 1);
          inp.classList.remove('bad');
        }),
      );
      w.querySelectorAll('.counter button').forEach((b) =>
        b.addEventListener('click', () => {
          floors = Math.max(s.build.min, Math.min(s.build.max, floors + Number(b.dataset.d)));
          w.querySelector('#floors').textContent = floors;
          draw(false);
        }),
      );
    } else if (kind === 'towers') {
      const names = { rot: 'Roter Turm', blau: 'Blauer Turm', gruen: 'Grüner Turm' };
      w.innerHTML = Object.keys(s.towers)
        .map((t) => `<div class="group" data-t="${t}"><span class="group-label">${names[t]}</span><div class="opts">${TOWER_FORMS.map((f) => `<button type="button" class="opt" data-v="${f}">${f}</button>`).join('')}</div></div>`)
        .join('');
    } else if (kind === 'sort') {
      const words = [...s.sort.steigerbar, ...s.sort['nicht steigerbar']].sort((a, b) => a.localeCompare(b, 'de'));
      w.innerHTML = `<div class="sort">${words
        .map((word) => `<div class="group sort-row" data-w="${word}"><span class="word">${word}</span><div class="opts">${['steigerbar', 'nicht steigerbar'].map((f) => `<button type="button" class="opt" data-v="${f}">${f}</button>`).join('')}</div></div>`)
        .join('')}</div>`;
    }
    w.addEventListener('click', (e) => {
      const b = e.target.closest('.opt');
      if (!b || phase !== 2) return;
      const g = b.closest('.group');
      g.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      g.classList.remove('bad');
    });
  }

  const norm = (v) => v.replace(/\s+/g, ' ').trim();

  function check2() {
    if (phase !== 2) return;
    const w = work();
    if (kind === 'gap' || kind === 'build') {
      if (kind === 'build' && floors < s.build.need) {
        mistakes2++;
        falsch();
        return msg('#msg2', 'bad', 'Der rote Turm ist noch nicht höher als der grüne. Bau weiter.');
      }
      const inputs = [...w.querySelectorAll('.gap')];
      if (inputs.some((i) => !norm(i.value))) return msg('#msg2', 'info', 'Füll alle Lücken aus.');
      let wrong = 0;
      let caseOnly = true;
      inputs.forEach((inp, i) => {
        const v = norm(inp.value);
        const ok = s.answers[i].includes(v);
        if (!ok) {
          wrong++;
          if (!s.answers[i].some((a) => a.toLowerCase() === v.toLowerCase())) caseOnly = false;
        }
        inp.classList.toggle('bad', !ok);
        inp.classList.toggle('ok', ok);
      });
      // Freitext in den Lücken: nur zählen, nicht den Text melden
      if (wrong) {
        mistakes2++;
        falsch();
        if (mistakes2 >= 2) view.querySelector('#reveal').hidden = false;
        return msg('#msg2', 'bad', caseOnly ? 'Fast. Achte auf die Groß- und Kleinschreibung.' : `Noch nicht ganz. ${s.hint}`);
      }
    } else if (kind === 'towers' || kind === 'sort') {
      const groups = [...w.querySelectorAll('.group')];
      const want = (g) => (kind === 'towers' ? s.towers[g.dataset.t] : s.sort.steigerbar.includes(g.dataset.w) ? 'steigerbar' : 'nicht steigerbar');
      if (groups.some((g) => !g.querySelector('[aria-pressed="true"]'))) return msg('#msg2', 'info', kind === 'towers' ? 'Wähle für jeden Turm eine Form.' : 'Sortiere jedes Wort ein.');
      let wrong = 0;
      groups.forEach((g) => {
        const gewaehlt = g.querySelector('[aria-pressed="true"]').dataset.v;
        const ok = gewaehlt === want(g);
        g.classList.toggle('bad', !ok);
        g.classList.toggle('ok', ok);
        if (!ok) {
          wrong++;
          falsch(`${kind === 'towers' ? g.dataset.t : g.dataset.w}: ${gewaehlt}`);
        }
      });
      if (wrong) {
        mistakes2++;
        if (mistakes2 >= 2) view.querySelector('#reveal').hidden = false;
        return msg('#msg2', 'bad', `${wrong === 1 ? 'Eine Antwort stimmt' : wrong + ' Antworten stimmen'} noch nicht. ${s.hint}`);
      }
    }
    success();
  }

  function reveal() {
    shown = true;
    const w = work();
    if (kind === 'gap' || kind === 'build') {
      if (kind === 'build') {
        floors = s.build.need;
        w.querySelector('#floors').textContent = floors;
        draw(false);
      }
      w.querySelectorAll('.gap').forEach((inp, i) => {
        inp.value = s.answers[i][0];
        inp.classList.remove('bad');
      });
    } else {
      w.querySelectorAll('.group').forEach((g) => {
        const want = kind === 'towers' ? s.towers[g.dataset.t] : s.sort.steigerbar.includes(g.dataset.w) ? 'steigerbar' : 'nicht steigerbar';
        g.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.v === want)));
        g.classList.remove('bad');
      });
    }
    msg('#msg2', 'info', 'So ist es richtig. Schau es dir genau an und klick dann auf Prüfen.');
    view.querySelector('#reveal').hidden = true;
  }

  function success() {
    phase = 3;
    const earned = 1 + (mistakes1 ? 0 : 1) + (mistakes2 || shown ? 0 : 1);
    LS?.geloest?.(s.id, titel);
    finish(s.id, earned);
    renderNav('scene');
    view.querySelector('#check2').hidden = true;
    view.querySelector('#reveal').hidden = true;
    work().querySelectorAll('input, button').forEach((el) => (el.disabled = true));
    msg('#msg2', 'ok', 'Richtig verändert. Schau dir das Bild an.');
    draw(true);
    // neuen Satz einblenden, geänderte Wörter markiert
    let i = 0;
    const res = s.result || s.gap.replace(/\{\}/g, () => `[${s.answers[i++][0]}]`);
    const sent = view.querySelector('#sentence');
    sent.classList.add('swap');
    setTimeout(() => {
      sent.innerHTML = markHtml(res);
      sent.classList.remove('swap');
    }, 250);
    stage.setLabel(plain(res));
    const next = SCENES[n + 1];
    const lastOfChapter = s.si === s.chapter.scenes.length - 1;
    const step3 = view.querySelector('#step3');
    step3.hidden = false;
    step3.innerHTML = `
      <div class="done-row">${stars(earned, 3, 20)}<p>${earned === 3 ? 'Alles beim ersten Versuch.' : earned === 2 ? 'Gut gemacht.' : 'Geschafft.'}</p></div>
      ${lastOfChapter ? `<p class="small">Kapitel ${s.ci + 1} ist fertig.${s.ci === 1 && !state.teacher ? ' Der Satzbaukasten ist jetzt frei.' : ''}</p>` : ''}
      ${next ? `<a class="btn primary big wide" href="#/szene/${next.id}" id="next">Weiter zu Szene ${n + 2}${icon('right', 18)}</a>` : `<a class="btn primary big wide" href="#/buch" id="next">${icon('book', 18)}Deine Geschichte lesen</a>`}
      <a class="link-btn" href="#/">${icon('chevronLeft', 16)}<span>Zur Übersicht</span></a>`;
    setTimeout(() => step3.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
    view.querySelector('#next').focus({ preventScroll: true });
  }

  view.querySelector('#check2').onclick = check2;
  view.querySelector('#reveal').onclick = reveal;
}

// ---------------------------------------------------------------- Geschichtenbuch

function renderBuch() {
  const pages = CHAPTERS.map(
    (c, ci) => `
    <section class="book-chapter">
      <h2><span class="chapter-no">${ci + 1}</span>${c.place}</h2>
      <div class="book-pages">${c.scenes
        .map((s) =>
          isDone(s.id)
            ? `<figure class="page">${thumb(s, true)}<figcaption>${esc(plain(resultSentence(s)))}</figcaption></figure>`
            : `<figure class="page empty"><div class="thumb">${icon('lock', 18)}</div><figcaption>Diese Seite fehlt noch.</figcaption></figure>`,
        )
        .join('')}</div>
    </section>`,
  ).join('');
  const count = SCENES.filter((s) => isDone(s.id)).length;
  view.innerHTML = `
    <div class="book-head">
      <div><p class="kicker">Dein Geschichtenbuch</p><h1>Der Ausflug zur Burg</h1><p class="small">${count} von ${SCENES.length} Seiten fertig. Jede Seite zeigt den Satz, den du in der Szene verändert hast.</p></div>
      <button type="button" class="btn" id="print">${icon('printer', 18)}<span>Drucken</span></button>
    </div>
    ${pages}`;
  view.querySelector('#print').onclick = () => window.print();
}

// ---------------------------------------------------------------- Router

function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b] = h.split('/');
  window.scrollTo(0, 0);
  if (a === 'szene' && sceneById(b)) {
    renderNav('scene');
    renderScene(sceneById(b));
    document.title = `Szene ${SCENES.indexOf(sceneById(b)) + 1} · Wörterwerkstatt`;
  } else if (a === 'buch') {
    renderNav('buch');
    renderBuch();
    document.title = 'Geschichtenbuch · Wörterwerkstatt';
  } else if (a === 'baukasten' && baukastenOpen()) {
    renderNav('baukasten');
    renderBaukasten(view);
    document.title = 'Satzbaukasten · Wörterwerkstatt';
  } else {
    renderNav('home');
    renderHome();
    document.title = 'Die Wörterwerkstatt · Wortarten bestimmen und verändern';
  }
}

window.addEventListener('hashchange', route);
route();
