// Modus 1: Rangierschule. Teil A Kraftprobe, Teil B Umstellprobe, Teil C Drehscheibe, Sortieraufgabe.
import { UMSTELL, DREH, SORT, GLEISE, SATZARTEN, satzText, mid } from './saetze.js';
import { Yard, unitHtml, checklist } from './yard.js';
import { drehscheibeSvg, miniTrain } from './art.js';
import { icon } from './icons.js';
import { state, save, finish, fehler, isDone } from './store.js';
import { playShell, doneHtml, msg, stampFx, renderNav } from './shell.js';
import { esc, kuppelBox, speak, wait, draggable, sfx, shuffle } from './util.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const LEIT = '„Die Lok ist das Prädikat, der Kern des Satzes. Die Waggons sind die Satzglieder.“';

// Satz aus Waggon-Objekten (jedes hat parts) mit Lok
function buildText(s, seq) {
  const parts = seq.flatMap((x) => (x.parts ? x.parts : [x]));
  return satzText(s, parts);
}

// ---------------------------------------------------------------- Teil A: Kraftprobe

export function renderIntro() {
  const ui = playShell({ mode: 'm1', title: 'Die Kraftprobe' });
  const yard = new Yard(ui.yardHost, { scene: 'gleis' });
  const k = kuppelBox(ui.kuppelHost);
  const blanks = [1, 2, 3, 4, 5].map((i) => ({ k: 'w' + i, type: 'blank' }));
  const L = { k: 'lok', type: 'lok', text: 'Prädikat' };
  yard.set([L, ...blanks], { animate: false });
  ui.sentence.textContent = 'Die Lok ist das Prädikat. Die Waggons sind die Satzglieder.';
  ui.speakBtn?.addEventListener('click', () => speak(ui.sentence.textContent));
  let step = 0;
  const steps = [
    { pose: 'winken', say: 'Willkommen in Satzweiler. Ich bin Kuppel, der Rangier-Roboter. Das ist unsere Lok. Hinten hängen fünf Waggons. Ob sie die schafft?', btn: 'Lok anfahren lassen' },
    { pose: 'jubel', say: 'Ziehen ist leicht: fünf Waggons, kein Problem. Jetzt stelle ich einen Waggon vor die Lok. Den muss sie schieben.', btn: 'Einen Waggon vor die Lok' },
    { pose: 'signal', say: 'Einen Waggon kann sie schieben, das klappt. Und wenn ich zwei Waggons vor die Lok stelle?', btn: 'Zwei Waggons vor die Lok' },
    { pose: 'denken', say: 'Die Räder drehen durch, und die Waggons bewegen sich keinen Zentimeter.', btn: 'Was heißt das für Sätze?' },
    {
      pose: 'signal',
      say: `Ziehen kann unsere Lok viele Waggons. Schieben schafft sie höchstens einen. <b>Darum steht vor dem Prädikat höchstens ein Satzglied.</b>`,
      btn: 'Zur Umstellprobe',
    },
  ];
  const panel = () => {
    const st = steps[step];
    ui.panel.innerHTML = `
      <div class="panel-head"><h2>Die Kraftprobe</h2><button type="button" class="btn small-btn" data-spick="lok">${icon('book', 16)}<span>Fahrplanheft</span></button></div>
      <p class="step-text">${step < 4 ? 'Schau zu, was die Lok schafft.' : `Merke dir den Leitsatz: ${LEIT}`}</p>
      <button type="button" class="btn primary big wide" id="go">${esc(st.btn)}${icon('right', 18)}</button>`;
    k.say(st.pose, st.say);
    ui.panel.querySelector('#go').onclick = act;
  };
  let busy = false;
  async function roll(dist) {
    yard.host.classList.add('rolling', 'puff');
    sfx.whistle();
    yard.train.style.transition = 'transform 1100ms cubic-bezier(0.45, 0, 0.55, 1)';
    yard.train.style.transform = `translateX(${dist / yard.scale()}px)`;
    await wait(1200);
    yard.train.style.transform = '';
    await wait(1100);
    yard.train.style.transition = '';
    yard.host.classList.remove('rolling', 'puff');
  }
  async function act() {
    if (busy) return;
    busy = true;
    ui.panel.querySelector('#go').disabled = true;
    if (step === 0) await roll(-90);
    else if (step === 1) {
      yard.set([blanks[0], L, ...blanks.slice(1)]);
      await wait(900);
      await roll(-70);
    } else if (step === 2) {
      yard.set([blanks[0], blanks[1], L, ...blanks.slice(2)]);
      await wait(900);
      k.say('schieben', 'Hau ruck …');
      await yard.strain(['w1', 'w2']);
    } else if (step === 4) {
      state.intro = true;
      save();
      location.hash = '#/m1/b1';
      return;
    }
    step++;
    busy = false;
    panel();
  }
  panel();
}

// ---------------------------------------------------------------- Teil B: Umstellprobe

export function renderUmstell(s) {
  const idx = UMSTELL.indexOf(s);
  const ui = playShell({ mode: 'm1', title: 'Umstellprobe', nr: idx + 1, of: UMSTELL.length });
  const yard = new Yard(ui.yardHost, { scene: 'gleis' });
  const k = kuppelBox(ui.kuppelHost);

  // Waggons in der Reihenfolge des Originalsatzes
  let wagons = s.teile.filter((t) => t.tag !== 'P' && t.tag !== 'S').map((t) => ({ k: t.k, parts: [t], glied: t }));
  let broken = false;
  if (s.kaputt) {
    const gi = wagons.findIndex((w) => mid(w.glied).startsWith(s.kaputt.teile[0]));
    const g = wagons[gi].glied;
    const halves = s.kaputt.teile.map((text, n) => ({ k: `${g.k}-${n}`, parts: [{ text, keep: false }], glied: g, half: true }));
    wagons.splice(gi, 1, ...halves);
    broken = true;
  }
  let front = wagons[0];
  const seen = new Set([front.k]);
  let phase = 'umstellen';
  let countWrong = 0;
  let heardWrong = false;
  let lokTried = false;
  const L = { k: 'lok', type: 'lok', text: s.lok.text, tap: true, drag: true, label: 'Lok: ' + s.lok.text };
  const SB = s.schub ? { k: 'schub', type: 'schub', text: s.schub.text, tap: true, drag: true, label: 'Schublok: ' + s.schub.text } : null;

  const seq = () => [front, ...wagons.filter((w) => w !== front)];
  const textNow = () => buildText(s, [front, s.lok, ...wagons.filter((w) => w !== front), ...(s.schub ? [s.schub] : [])]);
  const label = (w) => w.parts.map((p) => mid(p)).join(' ');

  function draw(animate = true) {
    const units = [];
    seq().forEach((w, i) => {
      units.push({ k: w.k, type: 'wagon', text: label(w), lamp: seen.has(w.k), tap: phase === 'umstellen', drag: phase === 'umstellen', label: 'Waggon: ' + label(w) });
      if (i === 0) units.push(L);
    });
    if (SB) units.push(SB);
    yard.set(units, { animate });
    ui.sentence.innerHTML = esc(textNow());
    drawPanel();
  }

  function drawPanel() {
    const allSeen = wagons.every((w) => seen.has(w.k));
    let body = '';
    if (phase === 'umstellen') {
      body = `
        <p class="task">Ziehe einen anderen Waggon an die Spitze. Oder tippe ihn an.</p>
        <p class="group-label">Rangier-Checkliste: Jeder Waggon einmal vorne</p>
        ${checklist(wagons.map((w) => ({ text: label(w), on: seen.has(w.k) })))}
        ${
          broken && (heardWrong || allSeen)
            ? `<div class="group"><span class="group-label">Kaputte Kupplung: Welche zwei Waggons gehören zusammen?</span><div class="opts col">${wagons
                .slice(0, -1)
                .map((w, i) => `<button type="button" class="opt couple" data-i="${i}">${icon('link', 16)}<span>${esc(label(w))} + ${esc(label(wagons[i + 1]))}</span></button>`)
                .join('')}</div></div>`
            : ''
        }`;
    } else if (phase === 'lok') {
      body = `<p class="task">Versuch mal, die Lok nach vorne zu ziehen.</p>`;
    } else if (phase === 'zaehlen') {
      body = `
        <div class="group" id="count"><span class="group-label">Wie viele Satzglieder hat dieser Satz?</span>
        <div class="opts">${[2, 3, 4, 5, 6].map((n) => `<button type="button" class="opt num-opt" data-n="${n}">${n}</button>`).join('')}</div></div>`;
    }
    ui.panel.innerHTML = `
      <div class="panel-head"><h2>Zug ${idx + 1}</h2><button type="button" class="btn small-btn" data-spick="lok">${icon('book', 16)}<span>Fahrplanheft</span></button></div>
      ${body}
      <div class="msg" id="msg"></div>
      <div id="end"></div>`;
    ui.panel.querySelectorAll('.couple').forEach((b) => (b.onclick = () => couple(+b.dataset.i)));
    ui.panel.querySelectorAll('.num-opt').forEach((b) => (b.onclick = () => count(+b.dataset.n, b)));
  }

  function moveFront(key) {
    const w = wagons.find((x) => x.k === key);
    if (!w) return;
    if (w === front) return k.say('denken', 'Der steht schon vorne. Nimm einen anderen Waggon.');
    front = w;
    seen.add(w.k);
    draw();
    const t = textNow();
    if (w.half) {
      heardWrong = true;
      fehler('m1', 'umstellprobe');
      k.say('denken', `Hör mal: „${esc(t)}“ Klingt das nach Deutsch? Da ist wohl eine Kupplung kaputt. Zwei Waggons gehören zusammen.`, 'bad');
      drawPanel();
    } else k.say('signal', `Der Satz heißt jetzt: „${esc(t)}“ Die Lok bleibt an Platz 2.`);
    checkAll();
  }

  function couple(i) {
    const a = wagons[i];
    const b = wagons[i + 1];
    if (a.half && b.half) {
      const merged = { k: a.glied.k, parts: [a.glied], glied: a.glied };
      wagons.splice(i, 2, merged);
      if (front === a || front === b) front = merged;
      seen.delete(a.k);
      seen.delete(b.k);
      if (front === merged) seen.add(merged.k);
      broken = false;
      sfx.clack();
      k.say('jubel', `Gekuppelt. „${esc(label(merged))}“ bleibt jetzt zusammen: Das ist ein Satzglied. Stell noch einmal um.`, 'ok');
      draw();
      checkAll();
    } else {
      fehler('m1', 'umstellprobe');
      k.say('denken', `„${esc(label(a))}“ und „${esc(label(b))}“ können jeder allein vorne stehen. Die gehören nicht zusammen. Welcher Satz klang schief?`, 'bad');
    }
  }

  function checkAll() {
    if (phase !== 'umstellen') return;
    if (!wagons.every((w) => seen.has(w.k))) return;
    if (broken) {
      k.say('denken', 'Alle waren vorne. Aber zwei Sätze klangen schief. Welche Kupplung ist kaputt?');
      drawPanel();
      return;
    }
    phase = s.id === 'b1' && !lokTried ? 'lok' : 'zaehlen';
    setTimeout(() => {
      draw(false);
      if (phase === 'lok') k.say('signal', 'Alle Lampen sind grün. Und jetzt eine Entdeckung: Versuch mal, die Lok nach vorne zu ziehen.');
      else k.say('signal', 'Alle Lampen sind grün. Was beim Umstellen zusammenbleibt, ist ein Satzglied. Jetzt zählen wir.');
    }, 900);
  }

  function count(n, btn) {
    const right = s.glieder.length;
    const g = ui.panel.querySelector('#count');
    g.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === btn)));
    if (n !== right) {
      countWrong++;
      fehler('m1', 'zaehlen');
      g.classList.add('bad');
      sfx.no();
      return k.say('denken', n === right + 1 + (s.schub ? 1 : 0) || n === right + 1 ? 'Hast du die Lok mitgezählt? Die Lok ist das Prädikat. Sie ist kein Satzglied, sondern der Kern des Satzes. Zähl nur die Waggons.' : 'Zähl noch einmal nur die Waggons. Lok und Schublok zählen nicht mit.', 'bad');
    }
    g.classList.remove('bad');
    g.classList.add('ok');
    done();
  }

  async function done() {
    phase = 'fertig';
    const stamp = countWrong === 0;
    finish(s.id, stamp);
    if (stamp) stampFx();
    else renderNav();
    k.say('jubel', `Richtig: ${s.glieder.length} Satzglieder. ${s.id === 'b6' ? 'Und die kaputte Kupplung hast du auch repariert.' : 'Die Lok zählt nicht mit.'}`, 'ok');
    const next = UMSTELL[idx + 1];
    ui.panel.querySelector('#end').innerHTML = doneHtml({
      stamp,
      text: stamp ? 'Gleich beim ersten Versuch richtig gezählt.' : 'Geschafft. Den Stempel gibt es, wenn das Zählen gleich beim ersten Versuch klappt.',
      next: next ? `#/m1/${next.id}` : '#/m1/c1',
      nextLabel: next ? `Weiter mit Zug ${idx + 2}` : 'Weiter zur Drehscheibe',
    });
    await yard.depart(-1);
  }

  yard.onTap = (key) => {
    if (key === 'lok') return lokTry();
    if (key === 'schub') {
      yard.shake('schub');
      return k.say('denken', 'Die Schublok bleibt immer ganz am Ende. Sie gehört zum Prädikat und schiebt von hinten.');
    }
    if (phase === 'umstellen') moveFront(key);
  };
  yard.onDrop = (key, _drop, e) => {
    if (key === 'lok' || key === 'schub') return yard.onTap(key);
    if (phase !== 'umstellen') return;
    const lr = yard.rect('lok');
    if (lr && e.clientX < lr.left + lr.width / 2) moveFront(key);
    else k.say('denken', 'Zieh den Waggon ganz nach vorne, vor die Lok.');
  };
  function lokTry() {
    yard.shake('lok');
    if (phase === 'lok') {
      lokTried = true;
      k.say('signal', 'Die Lok bewegt sich nicht, sie rüttelt nur. Im Aussagesatz bleibt das Prädikat immer an Platz 2. Es ist kein Satzglied, sondern der Kern des Satzes.', 'ok');
      phase = 'zaehlen';
      setTimeout(() => draw(false), 300);
      return;
    }
    k.say('denken', 'Die Lok bleibt an Platz 2. Im Aussagesatz steht das Prädikat immer dort. Zieh lieber einen Waggon nach vorne.');
  }

  ui.speakBtn?.addEventListener('click', () => speak(textNow()));
  draw(false);
  const intro = {
    b1: `Hier steht ein fertiger Zug. Der Satz steht auf den Waggons. Zieh einen anderen Waggon an die Spitze: Die Lok koppelt sich automatisch dahinter an.`,
    b3: 'Jetzt werden die Waggons länger. Egal wie lang: Was in einem Waggon steckt, bleibt zusammen.',
    b5: 'Neu: eine Schublok. „hat … gebracht“ ist zusammen das Prädikat. Die Zuglok bleibt an Platz 2, die Schublok immer ganz am Ende.',
    b6: 'Achtung, bei diesem Zug ist eine Kupplung kaputt. Ein Satzglied wurde auf zwei Waggons verteilt. Stell um und hör genau hin.',
  }[s.id];
  k.say(s.id === 'b6' ? 'denken' : 'winken', intro || 'Stell um, bis jeder Waggon einmal vorne war. Hör dir die Sätze an.');
}

// ---------------------------------------------------------------- Teil C: Drehscheibe

const WRONG = {
  aussageVorne: 'Hör mal, das klingt wie eine Frage. Steht da ein Fragezeichen?',
  aussageEnde: 'Hör mal, so klingt ein Nebensatz. Hängt vorne ein Kupplungshaken? Nein. Im Aussagesatz schiebt die Lok genau einen Waggon.',
  janeinPlatz2: 'Hör mal, das klingt wie eine Aussage. Bei einer Ja-/Nein-Frage fährt die Lok ganz vorne.',
  wfrageVorne: 'Das Fragewort ist selbst ein Waggon. Die Lok schiebt es und steht an Platz 2.',
  ausrufPlatz2: 'Steht da ein Ausrufezeichen? Bei Aufforderungen und Ausrufen fährt die Lok ganz vorne.',
  nebenVorne: 'Vorne hängt ein Kupplungshaken. Im Nebensatz fährt die Lok ganz am Ende, umgedreht.',
  frageEnde: 'Am Ende fährt die Lok nur im Nebensatz. Hängt vorne ein Kupplungshaken?',
};

const RIGHT = {
  aussage: 'Aussagesatz: Die Lok schiebt genau einen Waggon und zieht den Rest. Das Prädikat steht an Platz 2.',
  'ja-nein': 'Ja-/Nein-Frage: Die Lok fährt ganz vorne und zieht alle Waggons. Das Prädikat steht an Platz 1.',
  nebensatz: 'Nebensatz: Die Lok ist umgedreht und zieht alle Waggons hinter sich her. Das Prädikat steht am Ende.',
  'w-frage': 'W-Frage: Das Fragewort ist ein Waggon. Die Lok schiebt ihn und steht an Platz 2.',
  ausruf: 'Ausrufesatz: Die Lok fährt vorne. Das Prädikat steht an Platz 1.',
  aufforderung: 'Aufforderungssatz: Die Lok fährt vorne. Hier fehlt der Subjekt-Waggon. Bei Aufforderungen ist das normal, gemeint ist „du“.',
};

export function renderDreh(s) {
  const idx = DREH.indexOf(s);
  const ui = playShell({ mode: 'm1', title: 'Drehscheibe', nr: idx + 1, of: DREH.length + 1 });
  const yard = new Yard(ui.yardHost, {
    scene: 'drehscheibe',
    extra: `<div class="tt"><div class="tt-disc">${drehscheibeSvg()}</div><div class="tt-lok" id="tt-lok"></div></div>`,
  });
  const k = kuppelBox(ui.kuppelHost);
  const wagons = s.teile.filter((t) => GLIEDER_TAG(t)).map((t) => ({ k: t.k, t }));
  const n = wagons.length;
  const isDouble = s.art === 'nebensatz' && !!s.schub;
  let turned = false;
  let selected = false;
  let placed = null;
  let wrong = 0;
  let busy = false;
  let solved = false;
  const ttLok = yard.host.querySelector('#tt-lok');
  const tt = yard.host.querySelector('.tt');

  const lokUnit = (extra = {}) =>
    isDouble ? { k: 'lok', type: 'doppel', text: s.lok.text, mit: s.schub.text, turned, ...extra } : { k: 'lok', type: 'lok', text: s.lok.text.toLowerCase(), turned, ...extra };

  function units() {
    const u = [];
    if (s.konj) u.push({ k: 'konj', type: 'konj', text: s.konj.text });
    for (let i = 0; i <= n; i++) {
      if (placed === i) u.push(lokUnit());
      else if (placed === null) u.push({ k: 'gap' + i, type: 'gap', drop: true, tap: true, cls: selected ? 'ready' : '', label: `Platz ${i + 1} für die Lok` });
      if (i < n) u.push({ k: wagons[i].k, type: 'wagon', text: mid(wagons[i].t) });
    }
    u.push({ k: 'zeichen', type: 'zeichen', text: s.zeichen });
    return u;
  }

  function drawLok() {
    ttLok.innerHTML = placed === null ? unitHtml(lokUnit({ sel: selected, tap: true, label: 'Lok auf der Drehscheibe' })) : '';
    const el = ttLok.querySelector('.unit');
    if (el)
      draggable(el, {
        scale: () => parseFloat(getComputedStyle(ttLok).zoom) || 1,
        enabled: () => !busy && !solved,
        onTap: () => {
          selected = !selected;
          draw();
        },
        onDrop: (under) => {
          const gap = under?.closest?.('[data-drop]');
          if (gap) place(+gap.dataset.drop.slice(3));
        },
      });
  }

  function draw(animate = true) {
    yard.set(units(), { animate });
    drawLok();
    const words = wagons.map((w) => mid(w.t));
    ui.sentence.innerHTML = solved
        ? esc(satzText(s, orderSolved()))
        : `${s.konj ? `<span class="muted">${esc(s.vor ? s.vor + ',' : '…,')}</span> <b class="konj-word">${esc(s.konj.text)}</b> ` : ''}${words.map((w) => `<span class="w">${esc(w)}</span>`).join('<span class="slot-dot" aria-hidden="true"></span>')}<span class="zeichen">${esc(s.zeichen)}</span>`;
  }

  function orderSolved() {
    const t = s.teile.filter((x) => x.tag !== 'K');
    return s.konj ? [s.konj, ...t] : t;
  }

  yard.onTap = (key) => {
    if (busy || solved) return;
    if (key.startsWith('gap')) {
      if (!selected) return k.say('denken', 'Tippe zuerst die Lok auf der Drehscheibe an. Oder zieh sie direkt in eine Lücke.');
      place(+key.slice(3));
    }
  };

  async function place(i) {
    if (busy || solved) return;
    busy = true;
    selected = false;
    placed = i;
    sfx.clack();
    draw();
    const before = i;
    const atEnd = i === n;
    let text = '';
    let pose = 'denken';
    let strain = false;
    if (turned && !atEnd) text = 'Die Lok schaut nach hinten. So kann sie nur ganz am Ende ziehen. Dreh sie zurück oder stell sie ans Ende.';
    else if (atEnd && !turned && n >= 2) {
      strain = true;
      text = 'So muss sie alle Waggons schieben. Dreh sie um, dann kann sie ziehen.';
    } else if (before >= 2 && !atEnd) {
      strain = true;
      text = 'Zu schwer. Mehr als einen Waggon kann die Lok nicht schieben.';
    }
    const want = SATZARTEN[s.art].platz;
    const ok = !text && ((want === 1 && i === 0) || (want === 2 && i === 1) || (want === 'ende' && atEnd && turned));
    if (!ok && !text) {
      const a = s.art;
      if (a === 'aussage') text = i === 0 ? WRONG.aussageVorne : WRONG.aussageEnde;
      else if (a === 'ja-nein') text = i === 1 ? WRONG.janeinPlatz2 : WRONG.frageEnde;
      else if (a === 'w-frage') text = i === 0 ? WRONG.wfrageVorne : WRONG.frageEnde;
      else if (a === 'ausruf' || a === 'aufforderung') text = i === 1 ? WRONG.ausrufPlatz2 : WRONG.frageEnde;
      else text = WRONG.nebenVorne;
      // vorlesen, damit man hört, wie es klingt
      const seq = [...wagons.slice(0, i).map((w) => w.t), s.lok, ...(isDouble ? [s.schub] : []), ...wagons.slice(i).map((w) => w.t)];
      const spoken = satzText(s, [...(s.konj ? [s.konj] : []), ...seq]);
      speak(spoken);
      text = `„${esc(spoken)}“ ${text}`;
    }
    if (ok) return success();
    wrong++;
    fehler('m1', s.art);
    if (strain) {
      k.say('schieben', 'Hau ruck …');
      await yard.strain(wagons.slice(0, atEnd ? n : i).map((w) => w.k));
    } else {
      yard.shake('lok');
    }
    k.say(pose, text, 'bad');
    await wait(900);
    placed = null;
    busy = false;
    draw();
  }

  async function success() {
    solved = true;
    const stamp = wrong === 0;
    finish(s.id, stamp);
    if (stamp) stampFx();
    else renderNav();
    draw();
    await yard.toot();
    k.say('jubel', RIGHT[s.art], 'ok');
    ui.panel.querySelector('#end').innerHTML = doneHtml({
      stamp,
      text: stamp ? 'Gleich beim ersten Versuch richtig.' : 'Geschafft. Den Stempel gibt es, wenn die Lok gleich beim ersten Versuch richtig steht.',
      next: DREH[idx + 1] ? `#/m1/${DREH[idx + 1].id}` : '#/m1/sort',
      nextLabel: DREH[idx + 1] ? `Weiter mit Zug ${idx + 2}` : 'Weiter zur Sortieraufgabe',
    });
    ui.panel.querySelector('#turn').disabled = true;
    busy = false;
    await yard.depart(turned ? 1 : -1);
  }

  async function turn() {
    if (busy || solved || placed !== null) return;
    busy = true;
    tt.classList.add('spin');
    sfx.grind();
    await wait(600);
    turned = !turned;
    drawLok();
    await wait(600);
    tt.classList.remove('spin');
    busy = false;
    k.say('signal', turned ? 'Die Lok schaut jetzt vom Satz weg, nach hinten. So kann sie am Ende alle Waggons hinter sich herziehen.' : 'Die Lok schaut wieder nach vorne.');
  }

  ui.panel.innerHTML = `
    <div class="panel-head"><h2>Zug ${idx + 1}</h2><button type="button" class="btn small-btn" data-spick="lok">${icon('book', 16)}<span>Fahrplanheft</span></button></div>
    <p class="task">Welche Satzart ist das? Zieh die Lok an die richtige Stelle. Achte auf das Satzzeichen, ein Fragewort und den Kupplungshaken.</p>
    <button type="button" class="btn wide" id="turn">${icon('rotate', 18)}Lok drehen</button>
    <div id="end"></div>`;
  ui.panel.querySelector('#turn').onclick = turn;
  ui.speakBtn?.addEventListener('click', () => speak(ui.sentence.textContent));
  draw(false);
  const intro = {
    c1: 'Das ist die Drehscheibe. Auf ihr wartet die Lok. Die Waggons stehen schon auf dem Gleis, mit Lücken. Wohin gehört die Lok?',
    c2: 'Dieselben Waggons, aber ein anderes Satzzeichen. Wohin gehört die Lok jetzt?',
    c3: 'Wieder dieselben Waggons. Aber vorne hängt ein Kupplungshaken. Wenn die Lok ans Ende muss: erst drehen.',
    c4: 'Vorsicht, eine Falle. Schau dir das erste Wort genau an.',
    c7: 'Hier wartet eine Doppellok: „gebracht hat“. Beide Teile fahren zusammen.',
  }[s.id];
  k.say('winken', intro || 'Welche Satzart ist das? Bring die Lok an ihren Platz.');
}

function GLIEDER_TAG(t) {
  return t.tag !== 'P' && t.tag !== 'S' && t.tag !== 'K';
}

// ---------------------------------------------------------------- Sortieraufgabe

export function renderSort() {
  const ui = playShell({ mode: 'm1', title: 'Abstellgleise', nr: DREH.length + 1, of: DREH.length + 1 });
  ui.yardHost.classList.add('sorter');
  const k = kuppelBox(ui.kuppelHost);
  const order = shuffle(SORT);
  let i = 0;
  let wrong = 0;
  const placed = { 1: [], 2: [], ende: [] };
  const platz = (s) => SATZARTEN[s.art].platz;

  function drawYard() {
    ui.yardHost.innerHTML = `<div class="abstell-wrap">${GLEISE.map(
      (g) => `
      <div class="abstell" data-g="${g.id}">
        <div class="abstell-sign">${miniTrain(g.id === 1 ? 'vorne' : g.id === 2 ? 'platz2' : 'ende')}<span>${g.label}</span></div>
        <div class="abstell-track">${placed[g.id].map((s) => `<span class="mini-car">${esc(satzText(s, s.teile, { vor: false }))}</span>`).join('')}</div>
      </div>`,
    ).join('')}</div>`;
  }

  function drawPanel() {
    const s = order[i];
    ui.panel.innerHTML = `
      <div class="panel-head"><h2>Sortieraufgabe</h2><button type="button" class="btn small-btn" data-spick="lok">${icon('book', 16)}<span>Fahrplanheft</span></button></div>
      ${
        s
          ? `<p class="task">Zug ${i + 1} von ${order.length}: Auf welches Abstellgleis gehört er?</p>
             <div class="opts col">${GLEISE.map((g) => `<button type="button" class="opt" data-g="${g.id}">${miniTrain(g.id === 1 ? 'vorne' : g.id === 2 ? 'platz2' : 'ende')}<span>${g.label}</span></button>`).join('')}</div>`
          : ''
      }
      <div id="end"></div>`;
    ui.panel.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => choose(b.dataset.g === 'ende' ? 'ende' : +b.dataset.g)));
    ui.sentence.innerHTML = s ? esc(satzText(s, s.teile)) : 'Alle Züge stehen auf ihren Gleisen.';
  }

  function choose(g) {
    const s = order[i];
    if (platz(s) !== g) {
      wrong++;
      fehler('m1', s.art);
      sfx.no();
      const why = {
        aussage: 'Das ist ein Aussagesatz. Wo steht da das Prädikat?',
        'w-frage': 'Eine W-Frage. Das Fragewort ist selbst ein Waggon.',
        'ja-nein': 'Eine Ja-/Nein-Frage. Mit welchem Wort fängt sie an?',
        aufforderung: 'Eine Aufforderung. Mit welchem Wort fängt sie an?',
        nebensatz: 'Vorne hängt ein Kupplungshaken. Das ist ein Nebensatz.',
      }[s.art];
      return k.say('denken', why, 'bad');
    }
    sfx.clack();
    placed[g].push(s);
    i++;
    drawYard();
    k.say('signal', `Richtig: ${SATZARTEN[s.art].name}.`, 'ok');
    if (i < order.length) return drawPanel();
    drawPanel();
    const stamp = wrong === 0;
    finish('sort', stamp);
    if (stamp) stampFx();
    else renderNav();
    k.say('jubel', 'Alle Züge stehen richtig. Vor dem Prädikat steht höchstens ein Satzglied: Im Aussagesatz schiebt die Lok einen Waggon, bei Ja-/Nein-Fragen und Ausrufen fährt sie vorne, im Nebensatz dreht sie sich um und fährt am Ende.', 'ok');
    ui.panel.querySelector('#end').innerHTML = doneHtml({
      stamp,
      text: 'Die Rangierschule ist geschafft. Weiter geht es in der Kuppelhalle.',
      next: '#/m2/h1',
      nextLabel: 'Zur Kuppelhalle',
    });
  }

  ui.speakBtn?.addEventListener('click', () => speak(ui.sentence.textContent));
  drawYard();
  drawPanel();
  k.say('winken', 'Sechs kurze Züge fahren ein. Verteil sie auf die drei Abstellgleise: Lok vorne, Lok an Platz 2 oder Lok am Ende.');
}
