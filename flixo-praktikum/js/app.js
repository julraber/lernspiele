// Dein Praktikum bei Flixo: Startseite, Abteilungen, Zeugnis
import { HERO, DEPTS, deptById, FEATURES, TOPICS, FEED_TITLES, FEED_INFO, FEED_DAYS, MIA_START, MOMENTS, COMMENTS_NICE, COMMENTS_REAL, TAGS, FAIR, FAIR_PICK, ALL_TERMS, starsFor } from './content.js';
import { state, save, reset, starsOf, isDone, totalStars, doneCount, allDone, nextDept, isUnlocked, finaleOpen, finish, MAX_STARS } from './store.js';
import { icon, stars, mark } from './icons.js';
import { esc, shuffle, pic, wirePics, person, ada, topicThumb, post, reduced } from './ui.js';
import { phone, phoneWith, appBar } from './phone.js';
import { avatarSvg } from './avatar.js';
import { openAvatarEditor } from './editor.js';

const view = document.getElementById('view');

try {
  if (window.top !== window.self) document.documentElement.classList.add('embedded');
} catch {
  document.documentElement.classList.add('embedded');
}
document.documentElement.classList.toggle('teacher', !!state.teacher);

const toTop = () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
const paint = (el, html) => {
  el.innerHTML = html;
  wirePics(el);
  el.querySelectorAll('[data-avatar]').forEach((b) => b.addEventListener('click', () => openAvatarEditor(route)));
};

// ---------------------------------------------------------------- Kopfleiste

function renderNav(route) {
  const items = [
    ['#/', 'Abteilungen', 'layers', route !== 'zeugnis'],
    ['#/zeugnis', 'Zeugnis', 'idcard', route === 'zeugnis'],
  ];
  document.getElementById('nav').innerHTML = items
    .map(([href, label, ic, active]) => `<a class="nav-link${active ? ' active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}>${icon(ic, 18)}<span>${label}</span></a>`)
    .join('');
  document.getElementById('totals').innerHTML = `<span class="total" title="Gesammelte Sterne">${icon('star', 16)}<b>${totalStars()}</b><span class="of"> von ${MAX_STARS}</span></span>`;
}

// ---------------------------------------------------------------- Praktikumsausweis (das Erkennungszeichen des Spiels)

function badge({ editable = false, fresh = 0 } = {}) {
  const name = state.name.trim();
  return `<div class="badge-card">
    <span class="badge-slot" aria-hidden="true"></span>
    <div class="badge-top">${mark(20)}<span>Flixo · Praktikumsausweis</span></div>
    <div class="badge-body">
      <button type="button" class="badge-photo${state.avatar ? ' has' : ''}" data-avatar aria-label="${state.avatar ? 'Avatar ändern' : 'Avatar gestalten'}" title="${state.avatar ? 'Avatar ändern' : 'Avatar gestalten'}">${state.avatar ? avatarSvg(state.avatar, { crop: '34 26 132 156', label: 'Dein Avatar' }) : icon('user', 32)}<span class="badge-edit">${icon('pencil', 12)}</span></button>
      <div class="badge-id">
        ${
          editable
            ? `<label class="sr" for="badge-name">Dein Name</label><input id="badge-name" class="badge-name" maxlength="28" autocomplete="off" placeholder="Dein Name" value="${esc(state.name)}">`
            : `<b class="badge-name-text">${name ? esc(name) : 'Praktikant oder Praktikantin'}</b>`
        }
        ${
          editable
            ? `<span class="meta badge-class"><label for="badge-class">Praktikum · Klasse</label><input id="badge-class" class="badge-num" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="?" value="${esc(state.klasse)}"></span>`
            : `<span class="meta">Praktikum${state.klasse ? ` · Klasse ${esc(state.klasse)}` : ''}</span>`
        }
      </div>
    </div>
    <div class="badge-stamps" aria-label="${doneCount()} von ${DEPTS.length} Abteilungen geschafft">
      ${DEPTS.map((d) => `<span class="stamp${isDone(d.id) ? ' on' : ''}${fresh === d.id ? ' fresh' : ''}" title="${esc(d.title)}">${icon(isDone(d.id) ? d.icon : 'lock', 16)}<span>${d.id}</span></span>`).join('')}
    </div>
  </div>`;
}

function wireBadgeName(root) {
  const inp = root.querySelector('#badge-name');
  if (inp)
    inp.addEventListener('input', () => {
      state.name = inp.value;
      save();
    });
  const num = root.querySelector('#badge-class');
  if (num)
    num.addEventListener('input', () => {
      // nur Ziffern, höchstens zwei
      const v = num.value.replace(/\D/g, '').slice(0, 2);
      if (v !== num.value) num.value = v;
      state.klasse = v;
      save();
    });
}

// ---------------------------------------------------------------- Startseite

function renderHome() {
  renderNav('home');
  const next = nextDept();
  const started = doneCount() > 0;
  const cta = next
    ? `<a class="btn primary big" href="#/abteilung/${next.id}">${started ? `Weiter mit Abteilung ${next.id}` : 'Praktikum beginnen'}${icon('right', 18)}</a>`
    : `<a class="btn primary big" href="#/zeugnis">${icon('idcard', 18)}Zum Zeugnis</a>`;
  paint(
    view,
    `
    <section class="hero">
      <div class="hero-text">
        <p class="kicker">${HERO.kicker}</p>
        <h1>${HERO.title}</h1>
        <p class="lead">${HERO.lead}</p>
        <div class="hero-actions">${cta}</div>
        <p class="meta">Etwa 45 Minuten. Dein Fortschritt bleibt nur in diesem Browser.</p>
        ${state.avatar ? '' : `<p class="hint">${icon('pencil', 16)}<span>Tipp: Klick im Ausweis auf das Bild und gestalte deinen eigenen Avatar.</span></p>`}
      </div>
      <div class="hero-art">
        ${pic('start-buero.png', 'Das helle Großraumbüro von Flixo mit Whiteboards und Laptops', 'scene', 'image')}
        ${badge({ editable: true })}
      </div>
    </section>

    <section class="depts" aria-label="Abteilungen">
      <h2 class="section-title">Fünf Abteilungen, ein Zeugnis</h2>
      <ol class="dept-list">
        ${DEPTS.map((d) => deptRow(d)).join('')}
        <li>
          <a class="dept-row finale${finaleOpen() ? '' : ' locked'}" href="#/zeugnis">
            <span class="finale-pic">
              ${pic('start-buero.png', '', 'dept-pic', 'idcard')}
              ${state.avatar ? `<span class="finale-av">${avatarSvg(state.avatar, { background: false, crop: '18 34 164 166', label: 'Dein Avatar' })}</span>` : ''}
            </span>
            <span class="dept-text"><b>Abschluss: Flixo fairer machen</b><span class="meta">Drei Vorschläge für die Chefetage, dann gibt es dein Praktikumszeugnis</span></span>
            <span class="dept-state">${finaleOpen() ? icon('right', 18) : icon('lock', 18)}</span>
          </a>
        </li>
      </ol>
    </section>

    <div class="home-foot" id="home-foot">${resetIdle()}</div>`,
  );
  wireBadgeName(view);
  wireReset(view.querySelector('#home-foot'));
}

// Zurücksetzen mit Rückfrage, damit niemand aus Versehen alles löscht
const resetIdle = () => `<button type="button" class="link-btn" data-reset>${icon('rotate', 16)}Fortschritt zurücksetzen</button>`;
function wireReset(foot) {
  foot.querySelector('[data-reset]').addEventListener('click', () => {
    foot.innerHTML = `<span class="meta">Alle Sterne und Stempel löschen?</span><button type="button" class="link-btn" data-no>Abbrechen</button><button type="button" class="link-btn danger" data-yes>${icon('rotate', 16)}Ja, zurücksetzen</button>`;
    foot.querySelector('[data-no]').addEventListener('click', () => {
      foot.innerHTML = resetIdle();
      wireReset(foot);
    });
    foot.querySelector('[data-yes]').addEventListener('click', () => {
      reset();
      renderHome();
    });
    foot.querySelector('[data-no]').focus();
  });
}

function deptRow(d) {
  const open = isUnlocked(d);
  const done = isDone(d.id);
  const inner = `
    ${pic(d.bild, '', 'dept-pic', d.icon)}
    <span class="dept-text">
      <span class="meta">Abteilung ${d.id} · ${d.stunde}</span>
      <b>${esc(d.title)}</b>
      <span class="dept-short">${esc(d.short)}</span>
    </span>
    <span class="dept-state">${done ? stars(starsOf(d.id)) : open ? `<span class="btn small">${icon('right', 16)}</span>` : icon('lock', 18)}</span>`;
  return `<li>${open ? `<a class="dept-row${done ? ' done' : ''}" href="#/abteilung/${d.id}">${inner}</a>` : `<div class="dept-row locked" aria-disabled="true">${inner}</div>`}</li>`;
}

// ---------------------------------------------------------------- Abteilung

function renderDept(d) {
  renderNav('dept');
  if (!isUnlocked(d)) {
    paint(view, `<div class="card stage center"><p>${icon('lock', 24)}</p><h2>Abteilung ${d.id} ist noch zu</h2><p class="meta">Schließ zuerst Abteilung ${d.id - 1} ab.</p><a class="btn" href="#/">${icon('left', 18)}Zur Übersicht</a></div>`);
    return;
  }
  paint(
    view,
    `
    <div class="stage-head">
      <a class="back" href="#/">${icon('left', 18)}Übersicht</a>
      <span class="stage-title">Abteilung ${d.id}: ${esc(d.title)}</span>
      <span class="dots" id="dots" aria-hidden="true"></span>
    </div>
    <div class="card stage" id="stage"></div>`,
  );
  const stage = document.getElementById('stage');
  const dots = document.getElementById('dots');
  let i = -1;
  let errors = 0;
  // Meldungen für die Auswertung der Lehrkräfte: jede Station ist eine Aufgabe
  const stationTitel = (s, k) => `Abteilung ${d.id} ${d.title}: ${s.prompt || s.q || s.title || `Station ${k + 1}`}`;
  const drawDots = () => {
    dots.innerHTML = d.steps.map((_, k) => `<span class="dot${k < i ? ' done' : k === i ? ' on' : ''}"></span>`).join('');
  };
  const next = (err = 0) => {
    errors += err;
    if (i >= 0 && i < d.steps.length) {
      const id = `d${d.id}-s${i + 1}`;
      const t = stationTitel(d.steps[i], i);
      // Was die Station schon mit gewählter Antwort gemeldet hat, nicht doppelt zählen
      for (let n = Math.min(err, 8) - meldung.gemeldet; n > 0; n--) LS?.falsch?.(id, t);
      LS?.geloest?.(id, t);
    }
    meldung.gemeldet = 0;
    i++;
    if (i < d.steps.length) {
      meldung.id = `d${d.id}-s${i + 1}`;
      meldung.titel = stationTitel(d.steps[i], i);
    }
    drawDots();
    toTop();
    if (i >= d.steps.length) return result(d, stage, errors);
    const s = d.steps[i];
    STEPS[s.type](stage, s, next);
  };
  // Eingangsbild der Abteilung
  paint(
    stage,
    `
    <div class="dept-intro">
      ${pic(d.bild, `Illustration der Abteilung ${d.title}`, 'scene wide', d.icon)}
      <div class="dept-intro-text">
        ${ada(esc(d.intro))}
        <h3 class="sub">Was dich hier erwartet</h3>
        <ol class="plan">${d.plan.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
        <div class="row"><button type="button" class="btn primary big" id="go">Abteilung betreten${icon('right', 18)}</button></div>
      </div>
    </div>`,
  );
  drawDots();
  stage.querySelector('#go').addEventListener('click', () => next(0));
}

function result(d, stage, errors) {
  const st = starsFor(errors);
  const before = starsOf(d.id);
  finish(d.id, st);
  renderNav('dept');
  const nd = DEPTS.find((x) => x.id === d.id + 1);
  const line = errors === 0 ? 'Fehlerfrei. Stark.' : errors <= 3 ? 'Nur wenige Fehler, gut gemacht.' : 'Du hast hier viel dazugelernt.';
  paint(
    stage,
    `
    <div class="result">
      <div class="result-text">
        ${ada(`Abteilung ${esc(d.title)} geschafft. ${line} Dein Ausweis bekommt einen Stempel.`)}
        <div class="result-stars">${stars(st, 3, 32)}<span class="meta">${before > st ? `Dein bestes Ergebnis bleibt: ${before} Sterne` : `${st} von 3 Sternen`}</span></div>
        <h3 class="sub">Neue Fachbegriffe</h3>
        <div class="terms">${d.terms.map((t) => `<span class="term">${esc(t)}</span>`).join('')}</div>
        <div class="row">
          ${nd ? `<a class="btn primary big" href="#/abteilung/${nd.id}">Weiter zu Abteilung ${nd.id}${icon('right', 18)}</a>` : `<a class="btn primary big" href="#/zeugnis">${icon('idcard', 18)}Zum Abschluss</a>`}
          <a class="btn big" href="#/">Übersicht</a>
        </div>
      </div>
      <div class="result-badge">${badge({ fresh: d.id })}</div>
    </div>`,
  );
}

// ---------------------------------------------------------------- Schritt-Arten

// Falsch gewählte Antwort der laufenden Station melden (nur feste Auswahl)
const LS = window.Lernspiele;
const meldung = { id: '', titel: '', gemeldet: 0 };
function falschGewaehlt(antwort) {
  if (!meldung.id || meldung.gemeldet >= 8) return;
  meldung.gemeldet++;
  LS?.falsch?.(meldung.id, meldung.titel, antwort);
}

// Eine Karte nach der anderen einer Kategorie zuordnen
function stepSort(el, s, done) {
  const items = shuffle(s.items);
  let k = 0;
  let err = 0;
  const draw = () => {
    const it = items[k];
    const choices = `<div class="choices" role="group" aria-label="Antworten">${s.cats.map((c) => `<button type="button" class="choice" data-c="${c.id}">${icon(c.icon, 18)}<span>${esc(c.label)}</span></button>`).join('')}</div>`;
    paint(
      el,
      `
      ${k === 0 && s.ada ? ada(esc(s.ada)) : ''}
      <div class="ask">
        <h2 class="prompt">${esc(s.prompt)}</h2>
        <span class="meta">Karte ${k + 1} von ${items.length}</span>
      </div>
      ${it.post ? `<div class="with-post"><div class="sort-card is-post">${post(it.post)}</div><div>${choices}<div id="fb" aria-live="polite"></div></div></div>` : `<div class="sort-card"><p>${esc(it.text)}</p></div>${choices}<div id="fb" aria-live="polite"></div>`}`,
    );
    el.querySelectorAll('.choice').forEach((b) =>
      b.addEventListener('click', () => {
        const ok = b.dataset.c === it.a;
        if (!ok) {
          err++;
          falschGewaehlt(`${it.text || 'Karte'}: ${s.cats.find((c) => c.id === b.dataset.c)?.label || b.dataset.c}`);
        }
        el.querySelectorAll('.choice').forEach((x) => {
          x.disabled = true;
          if (x.dataset.c === it.a) x.classList.add('right');
        });
        if (!ok) b.classList.add('wrong');
        feedback(el, ok, it.why, k < items.length - 1 ? 'Nächste Karte' : 'Weiter', () => {
          k++;
          if (k < items.length) draw();
          else done(err);
        });
      }),
    );
  };
  draw();
}

// Eine Frage, mehrere Antworten, so lange probieren, bis es stimmt
function stepQuiz(el, s, done) {
  const opts = shuffle(s.opts);
  let err = 0;
  const body = `
    <h2 class="prompt">${esc(s.q)}</h2>
    <div class="mc">${opts.map((o, k) => `<button type="button" class="choice wide" data-k="${k}">${esc(o.t)}</button>`).join('')}</div>
    <div id="fb" aria-live="polite"></div>`;
  paint(el, s.phone ? `<div class="with-phone">${phone(s.phone)}<div>${body}</div></div>` : body);
  el.querySelectorAll('.choice').forEach((b) =>
    b.addEventListener('click', () => {
      const o = opts[Number(b.dataset.k)];
      if (!o.ok) {
        err++;
        falschGewaehlt(o.t);
        b.classList.add('wrong');
        b.disabled = true;
        el.querySelector('#fb').innerHTML = `<div class="fb bad"><b>Noch nicht.</b> ${esc(o.why || 'Versuch es noch einmal.')}</div>`;
        return;
      }
      el.querySelectorAll('.choice').forEach((x) => (x.disabled = true));
      b.classList.add('right');
      feedback(el, true, s.why, 'Weiter', () => done(err));
    }),
  );
}

function feedback(el, ok, why, label, onNext) {
  const fb = el.querySelector('#fb');
  fb.innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? 'Richtig.' : 'Nicht ganz.'}</b> ${esc(why)}</div><div class="row"><button type="button" class="btn primary" id="nx">${label}${icon('right', 18)}</button></div>`;
  const nx = fb.querySelector('#nx');
  nx.focus({ preventScroll: true });
  nx.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  nx.addEventListener('click', onNext);
}

// Abteilung 1: Funktionen auswählen und testen
function stepBuilder(el, s, done) {
  const on = new Set();
  let err = 0;
  const preview = () =>
    phoneWith(
      `${appBar('Flixo')}<div class="build-list">${
        on.size
          ? FEATURES.filter((f) => on.has(f.id))
              .map((f) => `<div class="build-item">${icon(f.icon, 16)}<span>${esc(f.title)}</span></div>`)
              .join('')
          : '<p class="meta empty">Noch leer</p>'
      }</div>`,
      { time: '9:41' },
    );
  paint(
    el,
    `
    ${ada('Flixo braucht Funktionen. Wähl aus, was in die App kommt. Die Vorschau rechts wächst mit.')}
    <div class="build">
      <div>
        <h2 class="prompt">Welche Funktionen braucht Flixo?</h2>
        <div class="feat-grid">${FEATURES.map((f) => `<button type="button" class="feat" aria-pressed="false" data-id="${f.id}">${icon(f.icon, 20)}<span><b>${esc(f.title)}</b><span class="meta">${esc(f.text)}</span></span></button>`).join('')}</div>
        <div class="row"><button type="button" class="btn primary big" id="test" disabled>${icon('play', 18)}Testlauf starten</button><span class="meta" id="count">0 Funktionen gewählt</span></div>
        <div id="fb" aria-live="polite"></div>
      </div>
      <div class="build-phone" id="preview">${preview()}</div>
    </div>`,
  );
  const test = el.querySelector('#test');
  el.querySelectorAll('.feat').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (on.has(id)) on.delete(id);
      else on.add(id);
      b.setAttribute('aria-pressed', on.has(id));
      test.disabled = on.size === 0;
      el.querySelector('#count').textContent = `${on.size} ${on.size === 1 ? 'Funktion' : 'Funktionen'} gewählt`;
      paint(el.querySelector('#preview'), preview());
      el.querySelector('#fb').innerHTML = '';
    }),
  );
  test.addEventListener('click', () => {
    const probs = FEATURES.filter((f) => (f.need ? !on.has(f.id) : on.has(f.id)));
    const fb = el.querySelector('#fb');
    if (probs.length) {
      err++;
      fb.innerHTML = `<div class="fb bad"><b>Testlauf: Die Testnutzer langweilen sich und löschen die App.</b><ul>${probs.map((p) => `<li>${esc(p.why)}</li>`).join('')}</ul></div>`;
      return;
    }
    el.querySelectorAll('.feat').forEach((b) => (b.disabled = true));
    test.disabled = true;
    fb.innerHTML = `
      <div class="fb good"><b>Testlauf geglückt.</b> Genau diese vier Dinge machen Social Media aus: Profile, Inhalte von Nutzern (User Generated Content), Vernetzung und Interaktion.</div>
      <div class="test-stats">
        <div><span class="meta">Testnutzer</span><b>1.000</b></div>
        <div><span class="meta">Posts am ersten Tag</span><b>4.312</b></div>
        <div><span class="meta">Likes am ersten Tag</span><b>18.940</b></div>
      </div>
      <div class="row"><button type="button" class="btn primary" id="nx">Weiter${icon('right', 18)}</button></div>`;
    fb.querySelector('#nx').addEventListener('click', () => done(err));
    fb.querySelector('#nx').focus({ preventScroll: true });
  });
}

// Abteilung 2: Feed für Mia zusammenstellen
function stepFeed(el, s, done) {
  const w = { ...MIA_START };
  const shown = [];
  let day = 1;
  let total = 0;
  let infoShown = false;
  let log = [
    { t: 'tiere', sec: 52 },
    { t: 'musik', sec: 41 },
    { t: 'wissen', sec: 31 },
    { t: 'gaming', sec: 30 },
    { t: 'kochen', sec: 4, skip: true },
    { t: 'fussball', sec: 3, skip: true },
  ];
  const watch = (t) => Math.round(8 + w[t] * 82);
  const money = (sec) => (sec * 0.004).toFixed(2).replace('.', ',') + ' €';
  const logLine = (l) => {
    if (l.none) return `<li class="none">${icon('eyeOff', 16)}<span>Alle anderen Themen: nicht gezeigt, also keine neuen Daten</span></li>`;
    const tp = TOPICS[l.t];
    const what = l.skip || l.sec < 30 ? `nach ${Math.max(2, Math.round(l.sec / 6))} s weitergewischt` : `${l.sec} s angeschaut${l.sec >= 30 ? ', geliked' : ''}${l.sec >= 50 ? ', geteilt' : ''}`;
    return `<li>${icon(tp.icon, 16)}<span><b>${tp.name}</b> ${what}</span></li>`;
  };

  const draw = () => {
    let pool = Object.keys(FEED_TITLES).map((t) => ({ t, title: FEED_TITLES[t][day - 1] }));
    if (day === FEED_DAYS) pool[5] = { t: 'info', title: FEED_INFO };
    pool = shuffle(pool);
    const pick = new Set();
    paint(
      el,
      `
      ${day === 1 ? ada('Du bist jetzt der Algorithmus. Lies in der Seitenleiste, welche Signale Mia gestern hinterlassen hat. Dann wähl 3 Videos, bei denen sie möglichst lange dranbleibt.') : ''}
      <div class="feed-grid">
        <div>
          <div class="ask"><h2 class="prompt">Tag ${day} von ${FEED_DAYS}: Wähl 3 Videos für Mias Feed</h2></div>
          <div class="posts">${pool
            .map(
              (p, k) => `<button type="button" class="fpost" aria-pressed="false" data-k="${k}">
                ${topicThumb(p.t)}
                <span class="fpost-text"><span class="meta">${TOPICS[p.t].name}</span><b>${esc(p.title)}</b></span>
                <span class="fpost-res" aria-live="polite"></span>
                <span class="fpost-check">${icon('check', 16)}</span>
              </button>`,
            )
            .join('')}</div>
          <div class="row"><button type="button" class="btn primary big" id="send" disabled>${icon('share', 18)}In Mias Feed schicken (0 von 3)</button></div>
          <div id="fb" aria-live="polite"></div>
        </div>
        <aside class="side">
          <div class="side-person">${person('mia', 'sm')}<span><b>Mia</b><span class="meta">13 Jahre</span></span></div>
          <h3 class="sub">Signale ${day === 1 ? 'von gestern' : `von Tag ${day - 1}`}</h3>
          <ul class="signals">${log.map(logLine).join('')}</ul>
          <div class="side-sum">
            <div><span class="meta">Verweildauer gesamt</span><b class="num">${total} s</b></div>
            <div><span class="meta">Werbeeinnahmen</span><b class="num">${money(total)}</b></div>
          </div>
        </aside>
      </div>`,
    );
    const btns = [...el.querySelectorAll('.fpost')];
    const send = el.querySelector('#send');
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        const k = Number(b.dataset.k);
        if (pick.has(k)) pick.delete(k);
        else if (pick.size < 3) pick.add(k);
        btns.forEach((x) => x.setAttribute('aria-pressed', pick.has(Number(x.dataset.k))));
        send.disabled = pick.size !== 3;
        send.lastChild.textContent = `In Mias Feed schicken (${pick.size} von 3)`;
      }),
    );
    send.addEventListener('click', () => {
      const chosen = [...pick].map((k) => pool[k]);
      let today = 0;
      const lines = [];
      btns.forEach((b) => {
        b.disabled = true;
        const k = Number(b.dataset.k);
        if (!pick.has(k)) return;
        const sec = watch(pool[k].t);
        today += sec;
        lines.push({ t: pool[k].t, sec });
        b.querySelector('.fpost-res').innerHTML = `${icon('eye', 14)}${sec} s${sec >= 30 ? ` ${icon('heart', 14)}` : ''}`;
      });
      chosen.forEach((p) => {
        shown.push(p.t);
        if (p.t === 'info') infoShown = true;
      });
      const ct = new Set(chosen.map((p) => p.t));
      Object.keys(w).forEach((t) => {
        if (ct.has(t)) w[t] = Math.min(0.95, w[t] + 0.13);
        else if (t !== 'info') w[t] = Math.max(0.05, w[t] * 0.75);
      });
      lines.push({ none: true });
      log = lines;
      total += today;
      send.disabled = true;
      const fb = el.querySelector('#fb');
      fb.innerHTML = `<div class="fb info">Mia hat heute <b>${today} Sekunden</b> geschaut.${day === 1 ? ' Flixo merkt sich das: Was gut läuft, bekommt Mia öfter. Über Themen, die du nicht zeigst, lernt Flixo nichts Neues.' : ''}</div><div class="row"><button type="button" class="btn primary" id="nx">${day < FEED_DAYS ? 'Nächster Tag' : 'Auswertung ansehen'}${icon('right', 18)}</button></div>`;
      fb.querySelector('#nx').focus({ preventScroll: true });
      fb.querySelector('#nx').addEventListener('click', () => {
        day++;
        toTop();
        if (day <= FEED_DAYS) draw();
        else evaluate();
      });
    });
  };

  const bars = (src) =>
    `<ul class="bars">${Object.keys(FEED_TITLES)
      .map((t) => `<li><span>${TOPICS[t].name}</span><span class="bar"><i style="width:${Math.round(src[t] * 100)}%"></i></span><span class="num">${Math.round(src[t] * 100)} %</span></li>`)
      .join('')}</ul>`;

  const evaluate = () => {
    const cnt = {};
    shown.forEach((t) => (cnt[t] = (cnt[t] || 0) + 1));
    const [topT, topN] = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    paint(
      el,
      `
      ${ada(`Verweildauer insgesamt: ${total} Sekunden. Flixo ist zufrieden. Aber schau dir an, was mit Mias Feed passiert ist.`)}
      <div class="compare">
        <div class="panel"><h3 class="sub">Was Flixo am Anfang über Mia dachte</h3>${bars(MIA_START)}</div>
        <div class="panel"><h3 class="sub">Was Flixo jetzt über Mia denkt</h3>${bars(w)}</div>
      </div>
      <div class="fb info"><b>Das ist passiert:</b> Von ${shown.length} Videos waren ${topN} aus „${TOPICS[topT].name}“. Je öfter Mia etwas sieht und anschaut, desto sicherer ist der Algorithmus und zeigt noch mehr davon. Andere Themen verschwinden aus ihrem Feed. So entsteht eine <b>Filterblase</b>.</div>
      <div class="fb ${infoShown ? 'good' : 'bad'}"><b>Und die Nachricht „Schulfest fällt aus“?</b> ${
        infoShown
          ? 'Die hast du Mia gezeigt, obwohl sie wenig Verweildauer versprach. Ein Algorithmus, der nur auf Klicks schaut, hätte das wohl nicht getan.'
          : 'Die hat Mia nie gesehen, weil sie wenig Verweildauer versprach. Ein Algorithmus, der nur auf Klicks schaut, entscheidet genauso.'
      }</div>
      <div class="row"><button type="button" class="btn primary" id="nx">Weiter${icon('right', 18)}</button></div>`,
    );
    el.querySelector('#nx').addEventListener('click', () => done(0));
  };
  draw();
}

// Abteilung 4: Noahs Profil
function stepProfile(el, s, done) {
  const pick = new Set();
  paint(
    el,
    `
    <div class="ada-row">${ada('Hier ist Noahs ganzer Tag. Wähl genau 3 Momente, die er heute auf sein Profil stellt.')}${person('noah', 'lg')}</div>
    <h2 class="prompt">Noahs Tag: Wähl 3 Momente zum Posten</h2>
    <div class="moments">${MOMENTS.map(
      (m) => `<button type="button" class="mom" aria-pressed="false" data-id="${m.id}">
        ${pic(m.bild, m.text, 'mom-pic', 'camera')}
        <span class="mom-text"><span class="meta num">${m.time} Uhr</span><span>${esc(m.text)}</span></span>
        <span class="fpost-check">${icon('check', 16)}</span>
      </button>`,
    ).join('')}</div>
    <div class="row"><button type="button" class="btn primary big" id="post" disabled>${icon('upload', 18)}Posten (0 von 3)</button></div>`,
  );
  const btns = [...el.querySelectorAll('.mom')];
  const postBtn = el.querySelector('#post');
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (pick.has(id)) pick.delete(id);
      else if (pick.size < 3) pick.add(id);
      btns.forEach((x) => x.setAttribute('aria-pressed', pick.has(x.dataset.id)));
      postBtn.disabled = pick.size !== 3;
      postBtn.lastChild.textContent = `Posten (${pick.size} von 3)`;
    }),
  );
  postBtn.addEventListener('click', () => {
    toTop();
    const ch = MOMENTS.filter((m) => pick.has(m.id));
    const allNice = ch.every((m) => m.nice);
    const comments = allNice ? COMMENTS_NICE : COMMENTS_REAL;
    paint(
      el,
      `
      ${ada(allNice ? 'Du hast nur die schönen Momente gewählt. Das machen fast alle so. Aber was denken jetzt die Follower?' : 'Du hast auch nicht so schöne Momente gepostet. Das trauen sich nur wenige. Schau, wie die Follower reagieren.')}
      <div class="compare">
        <div class="panel">
          <h3 class="sub">Was die Follower sehen</h3>
          <div class="profile-grid">${ch.map((m) => pic(m.bild, m.text, 'mom-pic', 'camera')).join('')}</div>
          <ul class="comments">${comments.map((c) => `<li>${icon('message', 16)}<span>„${esc(c)}“</span></li>`).join('')}</ul>
        </div>
        <div class="panel">
          <h3 class="sub">Noahs ganzer Tag</h3>
          <ol class="timeline">${MOMENTS.map((m) => `<li class="${pick.has(m.id) ? 'posted' : ''}"><span class="num">${m.time}</span><span>${esc(m.text)}</span>${pick.has(m.id) ? `<span class="tag">gepostet</span>` : ''}</li>`).join('')}</ol>
        </div>
      </div>
      <div class="fb info">Ein Profil ist immer eine Auswahl. Das nennt man <b>Selbstdarstellung</b>. Was andere daraus über Noah denken, ist die <b>Fremdwahrnehmung</b>. Wer nur die schönsten Momente der anderen sieht, vergleicht sich leicht mit einem Leben, das es so gar nicht gibt.</div>
      <div class="row"><button type="button" class="btn primary" id="nx">Weiter${icon('right', 18)}</button></div>`,
    );
    el.querySelector('#nx').addEventListener('click', () => done(0));
  });
}

// Abteilung 5: Nutzerprofil aus Daten
function stepTrack(el, s, done) {
  const tags = shuffle(TAGS);
  const on = new Set();
  paint(
    el,
    `
    ${ada('Jetzt das Daten-Team. Flixo ist kostenlos und verdient trotzdem Millionen. Hier siehst du, was Jonas diese Woche in der App gemacht hat. Flixo hat alles mitgeschrieben.')}
    <div class="with-phone">
      <div class="phone-col">${phone('protocol')}<div class="side-person">${person('jonas', 'sm')}<span><b>Jonas</b><span class="meta">13 Jahre</span></span></div></div>
      <div>
        <h2 class="prompt">Was kann Flixo in Jonas’ Nutzerprofil schreiben?</h2>
        <p class="meta">Wähl alle Merkmale, die sich aus dem Protokoll ablesen lassen.</p>
        <div class="tags">${tags.map((t, k) => `<button type="button" class="tagbtn" aria-pressed="false" data-k="${k}">${esc(t.text)}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn primary big" id="chk">${icon('check', 18)}Prüfen</button></div>
        <div id="fb" aria-live="polite"></div>
      </div>
    </div>`,
  );
  const btns = [...el.querySelectorAll('.tagbtn')];
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      if (on.has(k)) on.delete(k);
      else on.add(k);
      b.setAttribute('aria-pressed', on.has(k));
    }),
  );
  el.querySelector('#chk').addEventListener('click', (e) => {
    let err = 0;
    btns.forEach((b) => {
      const k = Number(b.dataset.k);
      const t = tags[k];
      b.disabled = true;
      if (on.has(k) && t.ok) b.classList.add('right');
      else if (on.has(k)) {
        b.classList.add('wrong');
        err++;
      } else if (t.ok) {
        b.classList.add('miss');
        err++;
      }
    });
    e.currentTarget.disabled = true;
    const fb = el.querySelector('#fb');
    fb.innerHTML = `<div class="fb ${err ? 'bad' : 'good'}"><b>${err ? 'Fast.' : 'Genau.'}</b> Flixo weiß jetzt: Jonas mag Sneaker und Basketball, trägt Größe 41, wohnt in Erfurt und ist abends lange online. ${err ? 'Gestrichelt umrandet sind Merkmale, die du übersehen hast. ' : ''}Hund, Lieblingsfarbe und Klavier stehen nicht in den Daten. Aus vielen kleinen Spuren entsteht ein genaues <b>Nutzerprofil</b>. Das Sammeln dieser Spuren heißt <b>Tracking</b>.</div><div class="row"><button type="button" class="btn primary" id="nx">Weiter${icon('right', 18)}</button></div>`;
    fb.querySelector('#nx').focus({ preventScroll: true });
    fb.querySelector('#nx').addEventListener('click', () => done(err));
  });
}

const STEPS = { sort: stepSort, quiz: stepQuiz, builder: stepBuilder, feed: stepFeed, profile: stepProfile, track: stepTrack };
export const STEP_TYPES = Object.keys(STEPS);

// ---------------------------------------------------------------- Abschluss und Zeugnis

function renderFinale() {
  renderNav('zeugnis');
  if (!finaleOpen()) {
    const nd = nextDept();
    paint(
      view,
      `<div class="card stage center">${pic('start-buero.png', '', 'scene small', 'image')}<h2>Das Zeugnis gibt es am Ende</h2><p class="meta">Noch ${DEPTS.length - doneCount()} ${DEPTS.length - doneCount() === 1 ? 'Abteilung' : 'Abteilungen'} bis zum Abschluss.</p><a class="btn primary" href="#/abteilung/${nd.id}">Weiter mit Abteilung ${nd.id}${icon('right', 18)}</a></div>`,
    );
    return;
  }
  const chosen = new Set(state.fair);
  paint(
    view,
    `
    <div class="stage-head"><a class="back" href="#/">${icon('left', 18)}Übersicht</a><span class="stage-title">Abschluss: Flixo fairer machen</span></div>
    <div class="card stage">
      ${ada('Dein Praktikum ist fast vorbei. Die Chefetage will Flixo fairer machen, und du kennst jetzt alle Tricks. Welche 3 Änderungen schlägst du vor?')}
      <fieldset class="checks" id="checks"><legend class="sr">Vorschläge</legend>
        ${FAIR.map((f, k) => `<label class="check"><input type="checkbox" value="${k}"${chosen.has(k) ? ' checked' : ''}><span>${esc(f)}</span></label>`).join('')}
      </fieldset>
      <div class="name-row"><label for="cert-name">Dein Name für das Zeugnis</label><input id="cert-name" maxlength="28" autocomplete="off" placeholder="Vorname" value="${esc(state.name)}"></div>
      <div class="row"><button type="button" class="btn primary big" id="cert">${icon('idcard', 18)}Zeugnis ausstellen</button><span class="meta" id="cnt"></span></div>
    </div>
    <div id="certbox"></div>`,
  );
  const boxes = [...view.querySelectorAll('#checks input')];
  const nameInp = view.querySelector('#cert-name');
  const upd = () => {
    const n = boxes.filter((b) => b.checked).length;
    view.querySelector('#cnt').textContent = `${n} von ${FAIR_PICK} gewählt`;
    view.querySelector('#cert').disabled = n !== FAIR_PICK;
    boxes.forEach((b) => (b.disabled = !b.checked && n >= FAIR_PICK));
  };
  boxes.forEach((b) => b.addEventListener('change', upd));
  nameInp.addEventListener('input', () => {
    state.name = nameInp.value;
    save();
  });
  upd();
  const showCert = () => {
    const box = view.querySelector('#certbox');
    paint(box, certificate());
    box.querySelector('[data-print]').addEventListener('click', () => window.print());
  };
  view.querySelector('#cert').addEventListener('click', () => {
    state.fair = boxes.filter((b) => b.checked).map((b) => Number(b.value));
    save();
    showCert();
    view.querySelector('#certbox').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  });
  if (state.fair.length === FAIR_PICK) showCert();
}

function certificate() {
  const name = state.name.trim();
  const d = new Date();
  const date = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  return `<article class="cert card">
    <div class="cert-head">
      <div><span class="kicker">Flixo · Praktikumszeugnis</span><h2>${name ? esc(name) + ' hat' : 'Du hast'} das Praktikum abgeschlossen</h2><span class="meta">${date} · ${totalStars()} von ${MAX_STARS} Sternen</span></div>
      ${badge()}
    </div>
    <div class="cert-cols">
      <div>
        <h3 class="sub">Abteilungen</h3>
        <ul class="cert-list">${DEPTS.map((dp) => `<li><span>${dp.id} · ${esc(dp.title)}</span>${stars(starsOf(dp.id))}</li>`).join('')}</ul>
      </div>
      <div>
        <h3 class="sub">Meine Vorschläge für ein faireres Flixo</h3>
        <ol class="cert-fair">${state.fair.map((k) => `<li>${esc(FAIR[k])}</li>`).join('')}</ol>
      </div>
    </div>
    <h3 class="sub">Diese Fachbegriffe kenne ich jetzt</h3>
    <div class="terms">${ALL_TERMS.map((t) => `<span class="term">${esc(t)}</span>`).join('')}</div>
    <p class="meta">Alle Begriffe begegnen dir in den nächsten Stunden wieder.</p>
    <div class="row no-print"><button type="button" class="btn" data-print>${icon('printer', 18)}Drucken</button></div>
  </article>`;
}

// ---------------------------------------------------------------- Routing

function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const m = h.match(/^abteilung\/(\d+)$/);
  if (m && deptById(m[1])) return renderDept(deptById(m[1]));
  if (h === 'zeugnis') return renderFinale();
  renderHome();
}

window.addEventListener('hashchange', () => {
  route();
  window.scrollTo(0, 0);
});
route();
