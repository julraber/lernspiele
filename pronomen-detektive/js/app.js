// Die Pronomen-Detektive: Startseite, Hinweise, Fallakte, Gegenüberstellung, Ausweis
import { CHAPTERS, CLUES, clueById, markedWord, filled, drawClue, ARTEN, FAELLE, ARTIKEL, HINT_ART, HINT_REF, REF_NAMES, HERO, ENDING, SPICKZETTEL } from './scenes.js';
import { Stage, staticScene } from './stage.js';
import { icon, stars, lupe } from './icons.js';
import { person } from './art.js';
import { ADULTS, SUSPECTS, CULPRIT, FEATURES, adult, trophySvg } from './world.js';
import { state, save, isDone, starsOf, hasLupe, totalStars, totalLupen, doneCount, finish, giveLupe, isUnlocked, nextClue, lineupOpen, features, rank, worldBest, MAX_STARS, STARS_NEEDED, LUPEN_NEEDED, WORLD_TITLE } from './store.js';

const view = document.getElementById('view');

try {
  if (window.top !== window.self) document.documentElement.classList.add('embedded');
} catch {
  document.documentElement.classList.add('embedded');
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const markHtml = (t) => esc(t).replace(/\[(.+?)\]/g, '<mark class="hl">$1</mark>');
const plain = (t) => t.replace(/[[\]]/g, '');
const thumb = (h, after) => staticScene(h.bg, drawClue(h, after), null);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderNav(route) {
  const items = [
    ['#/', 'Fall', 'search', route === 'home' || route === 'clue'],
    ['#/akte', 'Fallakte', 'folder', route === 'akte' || route === 'lineup'],
    ['#/ausweis', 'Ausweis', 'idcard', route === 'ausweis'],
  ];
  document.getElementById('nav').innerHTML = items
    .map(([href, label, ic, active]) => `<a class="nav-link${active ? ' active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}>${icon(ic, 18)}<span>${label}</span></a>`)
    .join('');
  document.getElementById('totals').innerHTML = `<span class="total" title="Sterne">${icon('star', 16)}<b>${totalStars()}</b><span class="of"> von ${MAX_STARS}</span></span><span class="total lupen-total" title="Goldene Lupen">${lupe(true, 16)}<b>${totalLupen()}</b><span class="of"> von ${CLUES.length}</span></span>`;
}

function rankLine() {
  const r = rank();
  if (r.world) return `<p class="rank-line">${icon('trophy', 16)}<span>Dein Titel: <b>${r.title}</b></span></p>`;
  const nx = r.next;
  const rest = nx.missing > 0 ? `Noch ${nx.missing} ${nx.missing === 1 ? 'Stern' : 'Sterne'} bis ${nx.title}.` : `Für den Titel ${nx.title} fehlen noch ${nx.lupen} goldene ${nx.lupen === 1 ? 'Lupe' : 'Lupen'}.`;
  return `<p class="rank-line">${icon('idcard', 16)}<span>Dein Rang: <b>${r.title}</b>. ${rest}</span></p>`;
}

// ---------------------------------------------------------------- Startseite

function renderHome() {
  const next = nextClue();
  const any = doneCount() > 0;
  const f = state.form === 'w' ? 1 : 0;
  view.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <p class="kicker">Deutsch · Klasse 5 und 6</p>
        <h1>Die Pronomen-Detektive</h1>
        <p class="lead">Im Stadtmuseum ist über Nacht der goldene Kompass verschwunden. Mit Mia, Ben und Lea folgst du der Spur. Jeder Hinweis steckt in einem Pronomen: Bestimme es, dann kommst du dem Täter näher.</p>
        <div class="hero-actions">
          ${
            next
              ? `<a class="btn primary big" href="#/hinweis/${next.id}">${any ? 'Weiter mit Hinweis ' + (CLUES.indexOf(next) + 1) : 'Fall übernehmen'}${icon('right', 18)}</a>`
              : `<a class="btn primary big" href="#/gegenueber">${icon('users', 18)}${state.solved ? 'Zur Gegenüberstellung' : 'Täter überführen'}</a>`
          }
          <button type="button" class="btn big" data-spick>${icon('note', 18)}Spickzettel</button>
        </div>
        ${rankLine()}
      </div>
      <a class="hero-art" href="${next ? '#/hinweis/' + next.id : '#/gegenueber'}" aria-label="Zum nächsten Hinweis">${staticScene(HERO.bg, HERO.actors, null).replace(' still', '')}</a>
    </section>
    <section class="rules">
      <div><h3>${icon('star', 18)}Sterne</h3><p class="small">Bis zu drei pro Hinweis: einen fürs Lösen und je einen, wenn ein Schritt beim ersten Versuch stimmt.</p></div>
      <div><h3>${lupe(true, 18)}Goldene Lupe</h3><p class="small">Die Bonusfrage: In welchem Fall steht das Pronomen? Wer sie beim ersten Versuch löst, bekommt eine goldene Lupe.</p></div>
      <div><h3>${icon('trophy', 18)}${WORLD_TITLE[f]}</h3><p class="small">Diesen Titel gibt es nur mit mindestens ${STARS_NEEDED} von ${MAX_STARS} Sternen und ${LUPEN_NEEDED} von ${CLUES.length} goldenen Lupen. Dazu einen besonderen Pokal.</p></div>
    </section>
    ${CHAPTERS.map(
      (c, ci) => `
      <section class="chapter">
        <div class="chapter-head">
          <span class="chapter-no">${ci + 1}</span>
          <div><h2>${c.title} <span class="place">${c.place}</span></h2><p class="small">${c.text} <span class="arten">${c.arten}</span></p></div>
          <span class="chapter-count">${c.clues.filter((h) => isDone(h.id)).length} von ${c.clues.length}</span>
        </div>
        <div class="scene-row">
          ${c.clues
            .map((h) => {
              const n = CLUES.indexOf(h) + 1;
              if (!isUnlocked(h)) return `<div class="scene-card locked" aria-label="Hinweis ${n}, noch gesperrt"><div class="thumb">${icon('lock', 20)}</div><div class="scene-meta"><span>Hinweis ${n}</span></div></div>`;
              const done = isDone(h.id);
              return `<a class="scene-card${next === h ? ' current' : ''}" href="#/hinweis/${h.id}"><div class="thumb">${thumb(h, done)}</div><div class="scene-meta"><span>Hinweis ${n}</span>${done ? `<span class="meta-r">${stars(starsOf(h.id), 3, 12)}${hasLupe(h.id) ? lupe(true, 13) : ''}</span>` : next === h ? '<span class="now">als Nächstes</span>' : ''}</div></a>`;
            })
            .join('')}
        </div>
      </section>`,
    ).join('')}
    <section class="extras">
      <a class="extra-card" href="#/akte">${icon('folder', 20)}<div><h3>Fallakte</h3><p class="small">Alle Hinweise, die du gefunden hast, und was du über den Täter weißt.</p></div></a>
      ${
        lineupOpen()
          ? `<a class="extra-card" href="#/gegenueber">${icon('users', 20)}<div><h3>Gegenüberstellung</h3><p class="small">Sechs Verdächtige. Schließe mit deinen Hinweisen alle aus, bis nur der Täter übrig ist.</p></div></a>`
          : `<div class="extra-card locked">${icon('lock', 20)}<div><h3>Gegenüberstellung</h3><p class="small">Wird frei, wenn du alle 24 Hinweise gelöst hast.</p></div></div>`
      }
      <a class="extra-card" href="#/ausweis">${icon('idcard', 20)}<div><h3>Dienstausweis</h3><p class="small">Dein Rang, deine Sterne und Lupen. Zum Ausdrucken.</p></div></a>
    </section>`;
}

// ---------------------------------------------------------------- Spickzettel

function openSpick(tab = 'arten') {
  const dlg = document.getElementById('dialog');
  dlg.className = 'dialog';
  const show = (t) => {
    const body =
      t === 'arten'
        ? `<dl class="merk">${SPICKZETTEL.map(([a, d, ex]) => `<dt>${a}</dt><dd>${d}<span class="ex">${markHtml(ex)}</span></dd>`).join('')}</dl>`
        : `<div class="merk">
            <p>Mit der Maskulinprobe findest du den Fall, ohne zu fragen. So geht es:</p>
            <ol class="steps">
              <li>Ersetze das Pronomen durch ein maskulines Nomen im Singular mit Artikel, zum Beispiel „der Mann“ oder „der Hund“. Gehört das Pronomen zu einem Nomen (wie bei „ihre Lupe“), ersetzt du beide zusammen. Ist das Nomen schon maskulin und im Singular (wie bei „diesen Mann“), ersetzt du nur das Pronomen durch den Artikel.</li>
              <li>Steht das Pronomen oder das Nomen im Plural, passt du auch das Verb an: Aus „sie suchen“ wird „der Mann sucht“.</li>
              <li>Sprich den Satz neu. Der Artikel passt sich von selbst an.</li>
              <li>Lies den Artikel ab.</li>
            </ol>
            ${probeTable()}
            <p class="small">Warum maskulin? Nur bei maskulinen Nomen sehen alle vier Artikel verschieden aus.</p>
            <dl class="examples">
              <dt>Ich helfe <mark class="hl">ihr</mark>.</dt><dd>Ich helfe <b>dem</b> Mann. Also Dativ.</dd>
              <dt>Wir sehen <mark class="hl">sie</mark>.</dt><dd>Wir sehen <b>den</b> Mann. Also Akkusativ.</dd>
              <dt><mark class="hl">Jemand</mark> klopft.</dt><dd><b>Der</b> Mann klopft. Also Nominativ.</dd>
              <dt><mark class="hl">Diese</mark> Detektive suchen die Spur.</dt><dd><b>Der</b> Detektiv sucht die Spur. Also Nominativ. (Das Verb ändert sich mit: suchen wird zu sucht.)</dd>
            </dl>
          </div>`;
    dlg.innerHTML = `
      <div class="dlg-head"><h2>Spickzettel</h2><button type="button" class="icon-btn" data-close aria-label="Schließen">${icon('x', 20)}</button></div>
      <div class="tabs" role="tablist"><button type="button" role="tab" class="tab" data-tab="arten" aria-selected="${t === 'arten'}">Pronomenarten</button><button type="button" role="tab" class="tab" data-tab="fall" aria-selected="${t === 'fall'}">Fall: Maskulinprobe</button></div>
      ${body}`;
  };
  show(tab);
  dlg.onclick = (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) show(t.dataset.tab);
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  };
  dlg.showModal();
}

function probeTable() {
  return `<table class="probe-table"><tbody>${Object.entries(ARTIKEL)
    .map(([a, f]) => `<tr><td><b>${a}</b> Mann</td><td>${f}</td></tr>`)
    .join('')}</tbody></table>`;
}

document.addEventListener('click', (e) => {
  const s = e.target.closest('[data-spick]');
  if (s) openSpick(s.dataset.spick || 'arten');
});

// ---------------------------------------------------------------- Konfetti und Pokal

function confetti() {
  if (reduced()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  const colors = ['#e0a82e', '#8fd0ee', '#e1604f', '#2e8c80', '#7c4f9e', '#f3ede3', '#f2c14e'];
  let html = '';
  for (let i = 0; i < 150; i++) {
    const w = 6 + Math.random() * 6;
    html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;width:${w.toFixed(1)}px;height:${(w * (0.4 + Math.random() * 0.6)).toFixed(1)}px;background:${colors[i % colors.length]};animation-delay:${(Math.random() * 0.7).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.4).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 120 - 60)}px"></i>`;
  }
  box.innerHTML = html;
  document.body.append(box);
  setTimeout(() => box.remove(), 4400);
}

function checkTrophy() {
  if (!worldBest() || state.trophy) return;
  state.trophy = true;
  save();
  const dlg = document.getElementById('dialog');
  dlg.className = 'dialog trophy-dlg';
  const t = WORLD_TITLE[state.form === 'w' ? 1 : 0];
  dlg.innerHTML = `
    <div class="trophy-wrap">${trophySvg()}</div>
    <p class="kicker">Neuer Titel freigeschaltet</p>
    <h2>${t}</h2>
    <p class="small">${totalStars()} Sterne und ${totalLupen()} goldene Lupen. Besser geht Detektivarbeit nicht.</p>
    <div class="row center"><a class="btn primary" href="#/ausweis" data-close>${icon('idcard', 18)}Zum Ausweis</a><button type="button" class="btn" data-close>Schließen</button></div>`;
  dlg.onclick = (e) => {
    if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
  };
  dlg.showModal();
  confetti();
}

// ---------------------------------------------------------------- Hinweis

function renderClue(h) {
  if (!isUnlocked(h)) {
    location.hash = '#/';
    return;
  }
  const n = CLUES.indexOf(h);
  const word = markedWord(h.text);
  let m1 = 0;
  let m2 = 0;
  // Meldungen für die Auswertung der Lehrkräfte; die Bonusfrage (Fall) ist eine eigene Aufgabe
  const LS = window.Lernspiele;
  const titel = `Hinweis ${n + 1}: ${h.text.replace(/[[\]]/g, '')}`;
  const falsch = (antwort) => LS?.falsch?.(h.id, titel, antwort);
  let shown = false;
  let picked = null;
  let phase = 1;
  let bonusWrong = false;
  let chosen2 = null;
  let earned = 0;

  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div id="stage"></div>
        <div class="sentence-card">
          <p class="meta">Kapitel ${h.ci + 1} · ${h.chapter.title} · Hinweis ${h.si + 1} von ${h.chapter.clues.length}</p>
          <p class="sentence">${markHtml(h.text)}</p>
          <p class="sentence follow" id="follow" hidden></p>
        </div>
      </div>
      <aside class="panel" aria-live="polite">
        <div class="panel-head">
          <h2>Hinweis ${n + 1}</h2>
          <button type="button" class="btn small-btn" data-spick>${icon('note', 16)}<span>Spickzettel</span></button>
        </div>
        <section class="step" id="step1">
          <h3 class="step-head"><span class="num">1</span>Bestimmen</h3>
          <div class="group" data-g="art" role="group" aria-label="Pronomenart">
            <span class="group-label">Welche Pronomenart ist „${esc(word)}“?</span>
            <div class="opts grid2">${ARTEN.map((a) => `<button type="button" class="opt" data-v="${a}">${a}</button>`).join('')}</div>
            <p class="group-hint" hidden></p>
          </div>
          ${
            h.ref
              ? `<div class="group ref-group" data-g="ref"><span class="group-label">Bezug</span><p class="ref-prompt">${icon('pointer', 16)}<span>Tippe im Bild an, worauf sich „${esc(word)}“ bezieht.</span></p><p class="ref-picked" id="ref-picked">Noch nichts angetippt</p><p class="group-hint" hidden></p></div>`
              : ''
          }
          <div class="msg" id="msg1" role="status"></div>
          <button type="button" class="btn primary" id="check1">${icon('check', 18)}Prüfen</button>
        </section>
        <section class="step" id="step2" hidden>
          <h3 class="step-head"><span class="num">2</span>Einsetzen</h3>
          <p class="step-text">Welches Wort passt in die Lücke?</p>
          <p class="gap-line">${esc(h.gap).replace('{}', '<span class="slot" id="slot">&nbsp;</span>')}</p>
          <div class="opts" id="choices">${h.options.map((o) => `<button type="button" class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>
          <div class="msg" id="msg2" role="status"></div>
          <div class="row">
            <button type="button" class="btn primary" id="check2">${icon('check', 18)}Prüfen</button>
            <button type="button" class="link-btn" id="reveal" hidden>${icon('eye', 16)}<span>Lösung zeigen</span></button>
          </div>
        </section>
        <section class="step bonus" id="step3" hidden>
          <h3 class="step-head">${lupe(hasLupe(h.id), 20)}Bonus: goldene Lupe</h3>
          <div class="group" data-g="fall" role="group" aria-label="Fall">
            <span class="group-label">In welchem Fall steht „${esc(word)}“?</span>
            <div class="opts">${FAELLE.map((f) => `<button type="button" class="opt" data-v="${f}">${f}</button>`).join('')}</div>
          </div>
          <button type="button" class="link-btn" id="probe-btn" aria-expanded="false">${icon('bulb', 16)}<span>Tipp: Maskulinprobe</span></button>
          <div class="probe" id="probe" hidden>
            <p>${esc(h.probeIntro || `Ersetze „${word}“ durch ein maskulines Nomen mit Artikel:`)}</p>
            <p class="probe-sent">${markHtml(h.probe).replace(/<mark class="hl">([^\s<]+)/, '<mark class="hl"><b>$1</b>')}</p>
            <p>Der Artikel zeigt dir den Fall:</p>
            ${probeTable()}
          </div>
          <div class="msg" id="msg3" role="status"></div>
          <div class="row">
            <button type="button" class="btn primary gold" id="check3">${icon('check', 18)}Prüfen</button>
            <button type="button" class="link-btn" id="skip">Überspringen${icon('chevronRight', 16)}</button>
          </div>
        </section>
        <section class="step done-step" id="step4" hidden></section>
      </aside>
    </div>`;

  const stage = new Stage(view.querySelector('#stage'), { label: plain(h.text) });
  stage.render(h.bg, drawClue(h, false), null, { instant: true });
  const $ = (q) => view.querySelector(q);

  function msg(id, kind, text) {
    const m = $(id);
    m.className = 'msg ' + kind;
    m.innerHTML = text ? `${icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info', 18)}<span>${text}</span>` : '';
  }

  function pick(groupEl, b) {
    groupEl.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    groupEl.classList.remove('bad');
    const hint = groupEl.querySelector('.group-hint');
    if (hint) hint.hidden = true;
  }

  // ----- Schritt 1: Art und Bezug
  const step1 = $('#step1');
  const refs = h.ref ? [].concat(h.ref) : [];
  if (h.ref) {
    stage.setPicking(true);
    stage.onPick = (ref) => {
      if (phase !== 1 || step1.querySelector('.ref-group').classList.contains('ok')) return;
      picked = ref;
      stage.mark(ref, 'sel');
      $('#ref-picked').textContent = 'Angetippt: ' + (REF_NAMES[ref] || ref);
      step1.querySelector('.ref-group').classList.remove('bad');
      step1.querySelector('.ref-group .group-hint').hidden = true;
    };
  }
  step1.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || phase !== 1) return;
    const g = b.closest('.group');
    if (!g.classList.contains('ok')) pick(g, b);
  });

  $('#check1').onclick = () => {
    const gArt = step1.querySelector('[data-g="art"]');
    const gRef = step1.querySelector('[data-g="ref"]');
    const art = gArt.querySelector('[aria-pressed="true"]')?.dataset.v;
    let wrong = 0;
    let missing = false;
    if (!gArt.classList.contains('ok')) {
      if (!art) missing = true;
      else {
        const ok = art === h.art;
        gArt.classList.toggle('ok', ok);
        gArt.classList.toggle('bad', !ok);
        const hint = gArt.querySelector('.group-hint');
        hint.hidden = ok;
        if (!ok) {
          wrong++;
          falsch(`Pronomenart: ${art}`);
          hint.textContent = HINT_ART[art];
        }
      }
    }
    if (gRef && !gRef.classList.contains('ok')) {
      if (!picked) missing = true;
      else {
        const ok = refs.includes(picked);
        gRef.classList.toggle('ok', ok);
        gRef.classList.toggle('bad', !ok);
        const hint = gRef.querySelector('.group-hint');
        hint.hidden = ok;
        stage.mark(picked, ok ? 'ok' : 'bad');
        if (!ok) {
          wrong++;
          falsch(`Bezug: ${REF_NAMES[picked] || picked}`);
          hint.textContent = h.refHint || HINT_REF[h.art];
        }
      }
    }
    if (wrong) m1++;
    if (missing && !wrong) return msg('#msg1', 'info', h.ref ? 'Wähle eine Pronomenart und tippe im Bild an, worauf sich das Pronomen bezieht.' : 'Wähle eine Pronomenart.');
    if (wrong) return msg('#msg1', 'bad', wrong === 1 ? 'Das stimmt noch nicht. Lies den Tipp.' : 'Beides stimmt noch nicht. Lies die Tipps.');
    if (missing) return msg('#msg1', 'info', 'Das Richtige ist grün. Jetzt fehlt noch der Rest.');
    phase = 2;
    stage.setPicking(false);
    setTimeout(() => stage.mark(null), 1000);
    msg('#msg1', 'ok', m1 ? 'Richtig bestimmt.' : 'Richtig bestimmt, gleich beim ersten Versuch.');
    $('#check1').hidden = true;
    step1.classList.add('finished');
    const step2 = $('#step2');
    step2.hidden = false;
    step2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    step2.querySelector('.opt').focus({ preventScroll: true });
  };

  // ----- Schritt 2: Einsetzen
  $('#choices').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || phase !== 2) return;
    pick($('#choices'), b);
    chosen2 = b.dataset.v;
    const slot = $('#slot');
    slot.textContent = chosen2;
    slot.className = 'slot filled';
  });

  $('#check2').onclick = () => {
    if (phase !== 2) return;
    if (!chosen2) return msg('#msg2', 'info', 'Wähle ein Wort für die Lücke.');
    if (chosen2 !== h.answer) {
      m2++;
      falsch(`Lücke: ${chosen2}`);
      $('#slot').className = 'slot filled bad';
      $('#choices').classList.add('bad');
      if (m2 >= 2) $('#reveal').hidden = false;
      const tip = /Maskulinprobe/.test(h.why) ? 'Mach die Maskulinprobe: Setz „der Mann“ ein und schau, welcher Artikel passt.' : 'Überleg genau, wer oder was gemeint ist.';
      return msg('#msg2', 'bad', 'Noch nicht. ' + tip);
    }
    solved2();
  };

  $('#reveal').onclick = () => {
    shown = true;
    const b = [...$('#choices').querySelectorAll('.opt')].find((o) => o.dataset.v === h.answer);
    pick($('#choices'), b);
    chosen2 = h.answer;
    $('#slot').textContent = h.answer;
    $('#slot').className = 'slot filled';
    $('#reveal').hidden = true;
    msg('#msg2', 'info', h.why + ' Klick jetzt auf Prüfen.');
  };

  function solved2() {
    phase = 3;
    earned = 1 + (m1 ? 0 : 1) + (m2 || shown ? 0 : 1);
    LS?.geloest?.(h.id, titel);
    finish(h.id, earned);
    renderNav('clue');
    $('#check2').hidden = true;
    $('#reveal').hidden = true;
    $('#slot').className = 'slot filled ok';
    $('#choices').classList.remove('bad');
    $('#choices').classList.add('ok');
    $('#step2').classList.add('finished');
    msg('#msg2', 'ok', m2 || shown ? h.why : 'Richtig eingesetzt.');
    stage.render(h.bg, drawClue(h, true), null);
    const f = $('#follow');
    f.innerHTML = markHtml(filled(h));
    f.hidden = false;
    const step3 = $('#step3');
    step3.hidden = false;
    setTimeout(() => step3.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 200);
    step3.querySelector('.opt').focus({ preventScroll: true });
  }

  // ----- Bonus: Fall
  const gFall = $('#step3 [data-g="fall"]');
  gFall.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (b && phase === 3) pick(gFall, b);
  });
  const toggleProbe = (open) => {
    $('#probe').hidden = !open;
    $('#probe-btn').setAttribute('aria-expanded', String(open));
  };
  $('#probe-btn').onclick = () => toggleProbe($('#probe').hidden);

  $('#check3').onclick = () => {
    if (phase !== 3) return;
    const v = gFall.querySelector('[aria-pressed="true"]')?.dataset.v;
    if (!v) return msg('#msg3', 'info', 'Wähle einen Fall.');
    if (v !== h.fall) {
      bonusWrong = true;
      LS?.falsch?.(`${h.id}-fall`, `${titel} (Fall)`, `Fall: ${v}`);
      gFall.classList.add('bad');
      toggleProbe(true);
      return msg('#msg3', 'bad', 'Noch nicht. Mach die Maskulinprobe: Welcher Artikel steht dort?');
    }
    gFall.classList.remove('bad');
    gFall.classList.add('ok');
    LS?.geloest?.(`${h.id}-fall`, `${titel} (Fall)`);
    let text;
    if (!bonusWrong) {
      const had = hasLupe(h.id);
      giveLupe(h.id);
      renderNav('clue');
      $('#step3 .lp').classList.add('on', 'pop');
      text = had ? `Richtig: ${h.fall}. Die goldene Lupe hast du hier schon.` : `Richtig: ${h.fall}. Du bekommst eine goldene Lupe.`;
    } else text = `Richtig: ${h.fall}. Die goldene Lupe gibt es nur beim ersten Versuch. Spiel den Hinweis später noch einmal.`;
    msg('#msg3', 'ok', text);
    done(true);
  };
  $('#skip').onclick = () => done(false);

  function done(answered) {
    phase = 4;
    $('#check3').hidden = true;
    $('#skip').hidden = true;
    $('#step3').classList.add('finished');
    if (!answered) {
      $('#step3').hidden = true;
    }
    const next = CLUES[n + 1];
    const last = h.si === h.chapter.clues.length - 1;
    const step4 = $('#step4');
    step4.hidden = false;
    step4.innerHTML = `
      <div class="done-row">${stars(earned, 3, 20)}${hasLupe(h.id) ? lupe(true, 20) : ''}<p>${earned === 3 ? 'Alles beim ersten Versuch.' : earned === 2 ? 'Gut gemacht.' : 'Geschafft.'}</p></div>
      <div class="file-card${h.feature ? ' feature' : ''}">
        <p class="file-label">${icon('folder', 14)}<span>${h.feature ? 'Neues Täter-Merkmal' : 'Neu in der Fallakte'}</span></p>
        <p>${esc(h.feature ? h.featureText : h.card)}</p>
      </div>
      ${last && h.ci < CHAPTERS.length - 1 ? `<p class="small">Kapitel ${h.ci + 1} ist gelöst. Weiter geht es: ${CHAPTERS[h.ci + 1].place}.</p>` : ''}
      ${
        next
          ? `<a class="btn primary big wide" href="#/hinweis/${next.id}" id="next">Weiter zu Hinweis ${n + 2}${icon('right', 18)}</a>`
          : `<a class="btn primary big wide" href="#/gegenueber" id="next">${icon('users', 18)}Zur Gegenüberstellung</a>`
      }
      <a class="link-btn" href="#/">${icon('chevronLeft', 16)}<span>Zur Übersicht</span></a>`;
    setTimeout(() => step4.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
    $('#next').focus({ preventScroll: true });
    checkTrophy();
  }
}

// ---------------------------------------------------------------- Fallakte

function renderAkte() {
  const feats = features();
  view.innerHTML = `
    <div class="book-head">
      <div><p class="kicker">Fall Nr. 24: Der goldene Kompass</p><h1>Fallakte</h1><p class="small">${doneCount()} von ${CLUES.length} Hinweisen gefunden. Merkmale des Täters: ${feats.length} von 5.</p></div>
      <div class="row">
        ${lineupOpen() ? `<a class="btn primary" href="#/gegenueber">${icon('users', 18)}<span>Gegenüberstellung</span></a>` : ''}
        <button type="button" class="btn" id="print">${icon('printer', 18)}<span>Drucken</span></button>
      </div>
    </div>
    <section class="profile">
      <h2>Was wir über den Täter wissen</h2>
      <ul class="feature-list">${Object.entries(FEATURES)
        .map(([k, f]) => {
          const h = CLUES.find((c) => c.feature === k);
          const known = feats.includes(h);
          return `<li class="${known ? 'known' : ''}">${known ? icon('check', 16) : icon('lock', 16)}<span>${known ? 'Der Täter ' + f.label : `Wird mit Hinweis ${CLUES.indexOf(h) + 1} klar`}</span></li>`;
        })
        .join('')}</ul>
    </section>
    ${CHAPTERS.map(
      (c, ci) => `
      <section class="book-chapter">
        <h2><span class="chapter-no">${ci + 1}</span>${c.title} <span class="place">${c.place}</span></h2>
        <div class="book-pages">${c.clues
          .map((h) =>
            isDone(h.id)
              ? `<figure class="page${h.feature ? ' feature' : ''}">${thumb(h, true)}<figcaption><span class="page-no">Hinweis ${CLUES.indexOf(h) + 1}</span>${esc(h.feature ? h.featureText : h.card)}</figcaption></figure>`
              : `<figure class="page empty"><div class="thumb">${icon('lock', 18)}</div><figcaption>Hinweis ${CLUES.indexOf(h) + 1} fehlt noch.</figcaption></figure>`,
          )
          .join('')}</div>
      </section>`,
    ).join('')}`;
  view.querySelector('#print').onclick = () => window.print();
}

// ---------------------------------------------------------------- Gegenüberstellung

function renderLineup() {
  if (!lineupOpen()) {
    location.hash = '#/';
    return;
  }
  const feats = features();
  const crossed = new Set();
  const xs = [70, 170, 270, 370, 470, 570];
  view.innerHTML = `
    <div class="play">
      <div class="play-main">
        <div id="stage"></div>
        <div class="sentence-card">
          <p class="meta">Gegenüberstellung</p>
          <p class="sentence" id="lineup-text">Wer hat den goldenen Kompass genommen?</p>
        </div>
      </div>
      <aside class="panel" aria-live="polite">
        <div class="panel-head"><h2>Wer war es?</h2></div>
        <p class="step-text">Tippe im Bild alle an, die nicht zu den Merkmalen passen. Wer übrig bleibt, ist der Täter.</p>
        <ul class="feature-list">${feats.map((h) => `<li class="known">${icon('check', 16)}<span>Der Täter ${FEATURES[h.feature].label}</span></li>`).join('')}</ul>
        <div class="msg" id="msg" role="status"></div>
        <div id="end"></div>
      </aside>
    </div>`;
  const stage = new Stage(view.querySelector('#stage'), { label: 'Sechs Verdächtige in einer Reihe' });
  const draw = (instant) =>
    stage.render(
      'nacht',
      SUSPECTS.flatMap((id, i) => {
        const out = crossed.has(id);
        const actors = [{ k: id, x: xs[i], y: 318, s: 1.35, ref: out ? null : id, svg: adult(id, { fade: out, short: true }) }];
        if (out) actors.push({ k: 'x-' + id, x: xs[i], y: 200, s: 1, z: 900, svg: `<path d="M-16 -16 L16 16 M16 -16 L-16 16" stroke="#b8322a" stroke-width="6" stroke-linecap="round"/>` });
        return actors;
      }),
      null,
      { instant },
    );
  draw(true);
  stage.setPicking(true);
  const m = view.querySelector('#msg');
  const say = (kind, t) => {
    m.className = 'msg ' + kind;
    m.innerHTML = `${icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info', 18)}<span>${t}</span>`;
  };
  if (state.solved) finishCase(true);
  stage.onPick = (id) => {
    if (crossed.has(id) || crossed.size === 5) return;
    const a = ADULTS[id];
    const miss = feats.find((h) => !FEATURES[h.feature].has(a));
    if (!miss) return say('bad', `${a.name} passt zu allen Merkmalen. Schau dir die anderen an.`);
    crossed.add(id);
    draw(false);
    say('info', `${a.name} scheidet aus: ${FEATURES[miss.feature].missing}.`);
    if (crossed.size === 5) finishCase(false);
  };
  function finishCase(again) {
    SUSPECTS.filter((id) => id !== CULPRIT).forEach((id) => crossed.add(id));
    stage.setPicking(false);
    const wasSolved = state.solved;
    state.solved = true;
    save();
    renderNav('lineup');
    setTimeout(() => stage.render(ENDING.bg, ENDING.actors, null), again ? 0 : 1300);
    view.querySelector('#lineup-text').textContent = 'Herr Voss bringt den goldenen Kompass zurück. Er wollte die goldene Nadel für die alte Turmuhr nehmen.';
    if (!again) say('ok', 'Nur Herr Voss passt zu allen Merkmalen.');
    view.querySelector('#end').innerHTML = `
      <div class="file-card feature"><p class="file-label">${icon('check', 14)}<span>Fall gelöst</span></p><p>Herr Voss hat den Kompass in seiner Umhängetasche in den Uhrturm gebracht. Jetzt liegt er wieder in der Vitrine, und die Turmuhr bekommt einen neuen Zeiger.</p></div>
      <a class="btn primary big wide" href="#/ausweis">${icon('idcard', 18)}Zum Dienstausweis</a>
      <a class="link-btn" href="#/">${icon('chevronLeft', 16)}<span>Zur Übersicht</span></a>`;
    if (!wasSolved && !again) view.querySelector('#end').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

// ---------------------------------------------------------------- Ausweis

function renderAusweis() {
  const r = rank();
  const f = state.form === 'w' ? 1 : 0;
  const lines = [
    ['Rang', r.title],
    ['Sterne', `${totalStars()} von ${MAX_STARS}`],
    ['Goldene Lupen', `${totalLupen()} von ${CLUES.length}`],
    ['Hinweise', `${doneCount()} von ${CLUES.length}`],
    ['Fall Kompass', state.solved ? 'gelöst' : 'offen'],
  ];
  const avatar = `<svg viewBox="-40 -112 80 112" aria-hidden="true">${person(state.avatar, { tag: false })}</svg>`;
  view.innerHTML = `
    <div class="book-head">
      <div><p class="kicker">Dein Dienstausweis</p><h1>Ausweis</h1><p class="small">Der Name bleibt nur auf diesem Gerät gespeichert.</p></div>
      <button type="button" class="btn" id="print">${icon('printer', 18)}<span>Drucken</span></button>
    </div>
    <div class="ausweis-wrap">
      <article class="idcard${r.world ? ' world' : ''}">
        <header><span>Detektivbüro Stadtmuseum</span><span>Nr. ${String(totalStars() * 7 + 1000).padStart(4, '0')}</span></header>
        <div class="id-body">
          <div class="id-photo">${avatar}</div>
          <div class="id-data">
            <p class="id-name">${esc(state.name) || 'Dein Name'}</p>
            <p class="id-title">${r.title}</p>
            <dl>${lines.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
          </div>
          ${r.world ? `<div class="id-trophy">${trophySvg()}</div>` : ''}
        </div>
      </article>
      <form class="id-form" onsubmit="return false">
        <label class="group"><span class="group-label">Name auf dem Ausweis</span><input type="text" id="name" maxlength="28" autocomplete="off" value="${esc(state.name)}" placeholder="Vorname"></label>
        <div class="group"><span class="group-label">Titel</span><div class="opts" id="form">${[['m', 'Detektiv'], ['w', 'Detektivin']].map(([v, l]) => `<button type="button" class="opt" data-v="${v}" aria-pressed="${state.form === v}">${l}</button>`).join('')}</div></div>
        <div class="group"><span class="group-label">Bild</span><div class="opts" id="avatar">${['mia', 'ben', 'lea'].map((v) => `<button type="button" class="opt" data-v="${v}" aria-pressed="${state.avatar === v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>
      </form>
    </div>
    <section class="trophy-section${r.world ? ' won' : ''}">
      <div class="trophy-wrap${r.world ? '' : ' locked'}">${trophySvg()}</div>
      <div>
        <p class="kicker">${r.world ? 'Freigeschaltet' : 'Noch gesperrt'}</p>
        <h2>${WORLD_TITLE[f]}</h2>
        <p class="small">${r.world ? 'Du hast genug Sterne und goldene Lupen gesammelt. Diesen Pokal haben nur die besten.' : `Diesen Titel und den Pokal gibt es nur mit mindestens ${STARS_NEEDED} von ${MAX_STARS} Sternen und ${LUPEN_NEEDED} von ${CLUES.length} goldenen Lupen. Du hast ${totalStars()} Sterne und ${totalLupen()} Lupen.`}</p>
        ${r.world ? `<button type="button" class="btn" id="again">${icon('trophy', 18)}Noch einmal feiern</button>` : ''}
      </div>
    </section>`;
  view.querySelector('#print').onclick = () => window.print();
  view.querySelector('#name').addEventListener('input', (e) => {
    state.name = e.target.value.slice(0, 28);
    save();
    view.querySelector('.id-name').textContent = state.name || 'Dein Name';
  });
  for (const [id, key] of [
    ['#form', 'form'],
    ['#avatar', 'avatar'],
  ])
    view.querySelector(id).addEventListener('click', (e) => {
      const b = e.target.closest('.opt');
      if (!b) return;
      state[key] = b.dataset.v;
      save();
      renderAusweis();
    });
  view.querySelector('#again')?.addEventListener('click', confetti);
}

// ---------------------------------------------------------------- Router

const T = 'Die Pronomen-Detektive';
function route() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  const dlg = document.getElementById('dialog');
  if (dlg.open) dlg.close();
  if (a === 'hinweis' && clueById(b)) {
    renderNav('clue');
    renderClue(clueById(b));
    document.title = `Hinweis ${CLUES.indexOf(clueById(b)) + 1} · ${T}`;
  } else if (a === 'akte') {
    renderNav('akte');
    renderAkte();
    document.title = `Fallakte · ${T}`;
  } else if (a === 'gegenueber' && lineupOpen()) {
    renderNav('lineup');
    renderLineup();
    document.title = `Gegenüberstellung · ${T}`;
  } else if (a === 'ausweis') {
    renderNav('ausweis');
    renderAusweis();
    document.title = `Ausweis · ${T}`;
  } else {
    renderNav('home');
    renderHome();
    document.title = `${T} · Pronomen bestimmen`;
  }
}

window.addEventListener('hashchange', route);
route();
