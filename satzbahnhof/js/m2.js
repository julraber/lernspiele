// Modus 2: Kuppelhalle. Prädikat finden, Waggons selbst beladen, rangieren, abfertigen.
import { HALLE, GLIEDER, mid } from './saetze.js';
import { Yard, checklist } from './yard.js';
import { icon } from './icons.js';
import { state, save, finish, fehler } from './store.js';
import { playShell, doneHtml, stampFx, renderNav } from './shell.js';
import { esc, kuppelBox, speak, wait, sfx } from './util.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function renderHalle(s) {
  const idx = HALLE.indexOf(s);
  const ui = playShell({ mode: 'm2', title: '', nr: idx + 1, of: HALLE.length });
  const yard = new Yard(ui.yardHost, { scene: 'halle', extra: '<div class="ramp" id="ramp"></div><div class="yard-pop" id="ypop" hidden></div>' });
  ui.yardHost.classList.add('with-ramp');
  const k = kuppelBox(ui.kuppelHost);
  const rampEl = yard.host.querySelector('#ramp');
  const popEl = yard.host.querySelector('#ypop');

  // Wörter mit ihrem Satzglied
  const words = [];
  s.teile.forEach((t) => mid(t).split(' ').forEach((w) => words.push({ i: words.length, w, t, pred: t.tag === 'P' || t.tag === 'S' })));
  const shown = (wd) => (wd.i === 0 ? cap(wd.w) : wd.w) + (wd.i === words.length - 1 ? '.' : '');
  const lokWord = words.find((wd) => wd.t.tag === 'P');
  const schubWord = words.find((wd) => wd.t.tag === 'S');
  const correct = s.glieder.map((t) => words.filter((wd) => wd.t === t).map((wd) => wd.i).join(','));

  let phase = 'A';
  let foundLok = false;
  let foundSchub = !schubWord;
  let groups = []; // Arrays von Wortnummern
  let sel = [];
  let fails = 0;
  let resolved = false;
  let front = null;
  let seen = new Set();
  let rated = false;
  const gk = (g) => 'g' + g.join('-');
  const gText = (g) => g.map((i) => words[i].w).join(' ');
  const loaded = (i) => groups.some((g) => g.includes(i));
  const isWrong = (g) => !correct.includes(g.join(','));
  const gliederIn = (g) => new Set(g.map((i) => words[i].t)).size;

  // ------------------------------------------------ Zeichnen
  function lokUnits() {
    return {
      L: { k: 'lok', type: 'lok', text: foundLok ? lokWord.w : '', tap: phase === 'C', drag: phase === 'C' },
      SB: schubWord ? { k: 'schub', type: 'schub', text: foundSchub ? schubWord.w : '', tap: phase === 'C', drag: phase === 'C' } : null,
    };
  }

  // Zug in der Reihenfolge des Satzes (Phase A und B)
  function trainOriginal() {
    const { L, SB } = lokUnits();
    const items = groups.map((g) => ({ at: g[0], u: { k: gk(g), type: 'wagon', text: gText(g), tap: phase === 'B', label: 'Waggon ' + gText(g) + ', zum Ausladen antippen' } }));
    items.push({ at: lokWord.i, u: L });
    items.sort((a, b) => a.at - b.at);
    const u = items.map((x) => x.u);
    if (SB) u.push(SB);
    return u;
  }

  function order() {
    const rest = groups.filter((g) => g !== front).sort((a, b) => a[0] - b[0]);
    return [front, ...rest];
  }

  function textOf(seq) {
    const parts = [gText(seq[0]), lokWord.w, ...seq.slice(1).map(gText), ...(schubWord ? [schubWord.w] : [])];
    return cap(parts.join(' ')) + '.';
  }

  function trainShunt() {
    const { L, SB } = lokUnits();
    const u = [];
    order().forEach((g, n) => {
      u.push({ k: gk(g), type: 'wagon', text: gText(g), lamp: seen.has(gk(g)), tap: true, drag: true, label: 'Waggon ' + gText(g) });
      if (n === 0) u.push(L);
    });
    if (SB) u.push(SB);
    return u;
  }

  function drawRamp() {
    rampEl.hidden = phase === 'C';
    rampEl.innerHTML = words
      .map((wd) => {
        if (wd.pred && (phase !== 'A' || (wd === lokWord ? foundLok : foundSchub))) return `<span class="crate gone" aria-hidden="true">${esc(shown(wd))}</span>`;
        if (phase === 'B' && loaded(wd.i)) return `<span class="crate gone" aria-hidden="true">${esc(shown(wd))}</span>`;
        return `<button type="button" class="crate${sel.includes(wd.i) ? ' sel' : ''}" data-i="${wd.i}">${esc(shown(wd))}</button>`;
      })
      .join('');
    // Sobald mindestens eine Kiste markiert ist, erscheint der Knopf direkt unter der Rampe
    if (phase === 'B' && sel.length)
      rampEl.insertAdjacentHTML('beforeend', `<div class="ramp-pop"><button type="button" class="btn primary big" id="loadPop">${icon('package', 18)}In Waggon laden: ${esc(gText(sel))}</button></div>`);
  }

  // Im Rangiergleis: Zurück-Knopf oben im Bild
  function drawPop() {
    const show = phase === 'C' && !resolved;
    popEl.hidden = !show;
    popEl.innerHTML = show ? `<button type="button" class="btn" id="back">${icon('undo', 18)}Zurück in die Halle, umpacken</button>` : '';
  }

  function draw(animate = true) {
    drawRamp();
    drawPop();
    yard.set(phase === 'C' ? trainShunt() : trainOriginal(), { animate });
    if (phase === 'C') ui.sentence.innerHTML = esc(textOf(order()));
    else ui.sentence.innerHTML = words.map((wd) => `<span class="w${wd.pred && (wd === lokWord ? foundLok : foundSchub) ? ' pred' : ''}">${esc(shown(wd))}</span>`).join(' ');
    drawPanel();
  }

  function drawPanel() {
    let body = '';
    if (phase === 'A')
      body = `<p class="task">${schubWord ? 'Welche Wörter sind das Prädikat? Hier hat es zwei Teile: Zuglok und Schublok. Tippe beide Kisten an.' : 'Welches Wort ist das Prädikat? Es kommt in die Lok. Tippe die Kiste an.'}</p>`;
    else if (phase === 'B') {
      const all = words.every((wd) => wd.pred || loaded(wd.i));
      body = `
        <p class="task">Tippe Wortkisten an, die zusammen in einen Waggon gehören. Dann tippe oben auf „In Waggon laden“. Nur Nachbarn lassen sich zusammen laden. Einen Waggon lädst du aus, indem du ihn antippst.</p>
        ${all ? `<button type="button" class="btn primary big wide" id="toShunt">Zum Rangiergleis${icon('right', 18)}</button>` : ''}`;
    } else if (phase === 'C') {
      const all = groups.every((g) => seen.has(gk(g)));
      body = `
        <p class="task">Zieh jeden Waggon einmal an die Spitze und hör genau hin.</p>
        <p class="group-label">Rangier-Checkliste</p>
        ${checklist(order().slice().sort((a, b) => a[0] - b[0]).map((g) => ({ text: gText(g), on: seen.has(gk(g)) })))}
        ${all ? `<button type="button" class="btn primary big wide" id="dispatch">${icon('flag', 18)}Zug abfertigen</button>` : ''}
`;
    }
    ui.panel.innerHTML = `
      <div class="panel-head"><h2>Satz ${idx + 1}</h2><button type="button" class="btn small-btn" data-spick="lok">${icon('book', 16)}<span>Fahrplanheft</span></button></div>
      <div class="phases">${['Prädikat finden', 'Waggons beladen', 'Rangieren'].map((p, n) => `<span class="${'ABC'[n] === phase ? 'now' : 'ABC'.indexOf(phase) > n ? 'past' : ''}">${n + 1} ${p}</span>`).join('')}</div>
      ${body}
      <div id="end"></div>`;
    ui.panel.querySelector('#toShunt')?.addEventListener('click', toShunt);
    ui.panel.querySelector('#dispatch')?.addEventListener('click', dispatch);
  }

  popEl.addEventListener('click', (e) => {
    if (!e.target.closest('#back')) return;
    phase = 'B';
    ui.under.innerHTML = '';
    draw();
    k.say('denken', 'Zurück in der Halle. Tippe einen Waggon im Zug an, um ihn auszuladen.');
  });

  // ------------------------------------------------ Phase A und B: Kisten antippen
  rampEl.addEventListener('click', (e) => {
    if (e.target.closest('#loadPop')) return load();
    const b = e.target.closest('.crate[data-i]');
    if (!b) return;
    const wd = words[+b.dataset.i];
    if (phase === 'A') {
      if (wd.pred) {
        if (wd === lokWord) foundLok = true;
        else foundSchub = true;
        sfx.clack();
        k.say('signal', `Richtig: „${esc(wd.w)}“ ist ${wd === lokWord ? 'das gebeugte Verb. Es kommt in die Lok.' : 'der zweite Teil des Prädikats. Er kommt in die Schublok.'}`, 'ok');
        if (foundLok && foundSchub) {
          phase = 'B';
          setTimeout(() => {
            draw();
            k.say('winken', 'Jetzt belädst du die Waggons. Ich sage dir dabei nicht, ob es stimmt. Das findest du gleich beim Rangieren selbst heraus.');
          }, 700);
        }
        draw();
      } else {
        fehler('m2', 'praedikat');
        b.classList.remove('shake');
        void b.offsetWidth;
        b.classList.add('shake');
        sfx.no();
        k.say('denken', `„${esc(wd.w)}“ ist nicht das Prädikat. Das Prädikat ist das gebeugte Verb: Was tut jemand, was geschieht?`, 'bad');
      }
      return;
    }
    if (phase !== 'B') return;
    toggle(wd.i);
  });

  // Gleiches Teilstück: nicht über die Lok hinweg
  const segment = (i) => words.slice(0, i).filter((wd) => wd.pred).length;
  function toggle(i) {
    if (sel.includes(i)) {
      if (i === sel[0]) sel = sel.slice(1);
      else if (i === sel[sel.length - 1]) sel = sel.slice(0, -1);
      else sel = [i];
    } else if (sel.length && (i === sel[0] - 1 || i === sel[sel.length - 1] + 1) && segment(i) === segment(sel[0])) {
      sel = [...sel, i].sort((a, b) => a - b);
    } else sel = [i];
    drawRamp();
    drawPanel();
  }

  async function load() {
    if (!sel.length) return;
    const g = sel;
    sel = [];
    rampEl.querySelectorAll('.crate.sel').forEach((c) => c.classList.add('lift'));
    sfx.clack();
    await wait(380);
    groups.push(g);
    draw();
  }

  function unload(key) {
    const g = groups.find((x) => gk(x) === key);
    if (!g) return;
    groups = groups.filter((x) => x !== g);
    yard.wobble(key, false);
    draw();
    k.say('signal', `Ausgeladen: „${esc(gText(g))}“ liegt wieder auf der Rampe.`);
  }

  function toShunt() {
    phase = 'C';
    const before = groups.filter((g) => g[0] < lokWord.i);
    front = before[0] || groups[0];
    seen = new Set(before.length === 1 ? [gk(front)] : []);
    rated = false;
    draw();
    ui.under.innerHTML = '';
    k.say('winken', before.length > 1 ? 'Hoppla, vor der Lok stehen mehrere Waggons. Rangier mal und hör genau hin.' : 'Jetzt wird rangiert. Jeder Waggon muss einmal vorne stehen. Hör dir jeden Satz an.');
  }

  // ------------------------------------------------ Phase C: rangieren
  async function moveFront(key) {
    const g = groups.find((x) => gk(x) === key);
    if (!g) return;
    if (g === front) return k.say('denken', 'Der steht schon vorne. Nimm einen anderen Waggon.');
    front = g;
    seen.add(key);
    rated = false;
    draw();
    const t = textOf(order());
    ui.under.innerHTML = `<div class="rate"><span>Klingt der Satz gut?</span><button type="button" class="icon-btn" data-r="gut" aria-label="Klingt gut">${icon('thumbsUp', 18)}</button><button type="button" class="icon-btn" data-r="schief" aria-label="Klingt schief">${icon('thumbsDown', 18)}</button></div>`;
    if (gliederIn(g) > 1) {
      k.say('schieben', 'Puh, ist der schwer …');
      await yard.strain([key]);
      k.say('denken', `„${esc(t)}“ Die Lok hat ganz schön geschnauft. Hör genau hin.`);
    } else k.say('signal', `„${esc(t)}“ Hör genau hin. Klingt das nach Deutsch?`);
  }

  ui.under.addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]');
    if (!b || rated) return;
    rated = true;
    state.ohr[b.dataset.r]++;
    save();
    ui.under.querySelectorAll('[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });

  yard.onTap = (key) => {
    if (phase === 'B' && key.startsWith('g')) return unload(key);
    if (phase !== 'C') return;
    if (key === 'lok' || key === 'schub') {
      yard.shake(key);
      return k.say('denken', key === 'lok' ? 'Die Lok bleibt an Platz 2. Zieh lieber einen Waggon nach vorne.' : 'Die Schublok bleibt am Ende.');
    }
    moveFront(key);
  };
  yard.onDrop = (key, _d, e) => {
    if (phase !== 'C') return yard.onTap(key);
    if (key === 'lok' || key === 'schub') return yard.onTap(key);
    const lr = yard.rect('lok');
    if (lr && e.clientX < lr.left + lr.width / 2) moveFront(key);
    else k.say('denken', 'Zieh den Waggon ganz nach vorne, vor die Lok.');
  };

  // ------------------------------------------------ Phase D: abfertigen
  async function dispatch() {
    const wrongG = groups.find(isWrong);
    if (!wrongG) {
      phase = 'fertig';
      yard.setSignal(true);
      const stamp = !resolved;
      finish(s.id, stamp);
      if (stamp) stampFx();
      else renderNav();
      ui.panel.querySelectorAll('button').forEach((b) => (b.disabled = true));
      k.say('jubel', resolved ? 'Jetzt stimmen alle Sätze. Das Signal ist grün.' : 'Alles richtig beladen. Das Signal springt auf Grün.', 'ok');
      ui.panel.querySelector('#end').innerHTML = doneHtml({
        stamp,
        text: stamp ? 'Du hast die Satzglieder selbst gefunden.' : 'Geschafft. Diesmal hat Kuppel geholfen, darum ohne Stempel.',
        next: HALLE[idx + 1] ? `#/m2/${HALLE[idx + 1].id}` : '#/m3/k1',
        nextLabel: HALLE[idx + 1] ? `Weiter mit Satz ${idx + 2}` : 'Zur Frachtkontrolle',
      });
      await wait(600);
      await yard.depart(-1);
      return;
    }
    fails++;
    const glied = words[wrongG[0]].t;
    fehler('m2', GLIEDER[glied.tag] ? glied.tag : 'sonst');
    sfx.no();
    if (fails === 1) {
      const t = textOf([wrongG, ...groups.filter((g) => g !== wrongG).sort((a, b) => a[0] - b[0])]);
      speak(t);
      phase = 'B';
      ui.under.innerHTML = '';
      draw();
      k.say('denken', `Das Signal bleibt rot. Hör mal: „${esc(t)}“ Klingt das nach Deutsch? Ein Waggon ist falsch beladen. Pack in der Halle um.`, 'bad');
    } else if (fails === 2) {
      phase = 'B';
      ui.under.innerHTML = '';
      draw();
      yard.wobble(gk(wrongG), true);
      k.say('denken', 'Das Signal bleibt rot. Schau dir den Waggon an, der wackelt. Fehlt etwas, oder ist etwas zu viel drin?', 'bad');
    } else {
      // Auflösung
      resolved = true;
      groups = s.glieder.map((t) => words.filter((wd) => wd.t === t).map((wd) => wd.i));
      phase = 'C';
      front = groups[0];
      seen = new Set([gk(front)]);
      ui.under.innerHTML = '';
      draw();
      k.say('signal', `Ich lade um, so gehört es: ${s.glieder.map((t) => '„' + esc(mid(t)) + '“').join(', ')}. ${esc(s.aufloesung)} Rangier den richtigen Zug einmal und hör, dass jetzt alle Sätze stimmen.`);
    }
  }

  ui.speakBtn?.addEventListener('click', () => speak(phase === 'C' ? textOf(order()) : words.map(shown).join(' ')));
  draw(false);
  k.say('winken', idx === 0 ? 'Willkommen in der Kuppelhalle. Hier packst du selbst. Zuerst: Welches Wort ist das Prädikat? Es kommt in die Lok.' : 'Neuer Satz auf der Rampe. Zuerst das Prädikat.');
}
