// Modus 3: Frachtkontrolle. Jeder Waggon wird am Prüfstand bestimmt und lackiert.
import { KONTROLLE, GLIEDER, KELLEN, CASE_KELLEN, FAELLE, ARTIKEL, ADV_ARTEN, SATZARTEN, mid, frage, passendeKellen, probeSatz, erklaerung } from './saetze.js';
import { Yard } from './yard.js';
import { icon } from './icons.js';
import { finish, fehler, verwechslung, addPainted } from './store.js';
import { playShell, doneHtml, stampFx, renderNav, openSpick } from './shell.js';
import { esc, markHtml, kuppelBox, speak, wait, sfx } from './util.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const PLAKETTEN = [
  ['sub', 'Subjekt'],
  ['gen', 'Genitivobjekt'],
  ['dat', 'Dativobjekt'],
  ['akk', 'Akkusativobjekt'],
  ['adv', 'Adverbiale Bestimmung'],
  ['praed', 'Prädikativ'],
];
const KOPULA = ['sein', 'werden', 'bleiben'];
const boldArt = (t) => markHtml(t).replace(/<mark class="hl">(\S+)/, '<mark class="hl"><b>$1</b>');

export function renderKontrolle(s) {
  const idx = KONTROLLE.indexOf(s);
  const neben = s.art === 'nebensatz';
  const ui = playShell({ mode: 'm3', title: neben ? 'Nebengleis' : '', nr: idx + 1, of: KONTROLLE.length });
  const yard = new Yard(ui.yardHost, { scene: 'kontrolle' });
  const k = kuppelBox(ui.kuppelHost);
  const items = s.glieder.map((t) => ({ t, k: t.k, done: false, errs: 0, kelle: null, fall: false, shown: false }));
  let cur = null;
  let busy = false;
  let noStamp = false;

  function units() {
    const u = [];
    if (s.konj) u.push({ k: 'konj', type: 'konj', text: s.konj.text, tap: true });
    const lokU = s.schub && neben ? { k: 'lok', type: 'doppel', text: s.lok.text, mit: s.schub.text, turned: true, tag: 'Prädikat', tap: true } : { k: 'lok', type: 'lok', text: s.lok.text.toLowerCase(), turned: neben, tag: 'Prädikat', tap: true };
    s.teile.forEach((t) => {
      if (t.tag === 'K' || (t.tag === 'S' && neben)) return;
      if (t.tag === 'P') return u.push(lokU);
      if (t.tag === 'S') return u.push({ k: 'schub', type: 'schub', text: t.text, tag: 'Prädikat', tap: true });
      const it = items.find((x) => x.t === t);
      u.push({ k: t.k, type: 'wagon', text: mid(t), g: it.done ? t.tag : null, tap: true, sel: cur === it, cls: it.kelle && !it.done ? 'lit' : '', label: 'Waggon ' + mid(t) });
    });
    u.push({ k: 'zeichen', type: 'zeichen', text: s.zeichen });
    return u;
  }

  function sentenceHtml() {
    const parts = s.teile.filter((t) => t.tag !== 'K');
    const html = parts
      .map((t, n) => {
        let w = t.tag === 'P' || t.tag === 'S' ? t.text.toLowerCase() : mid(t);
        if (n === 0 && !neben) w = cap(w);
        const it = items.find((x) => x.t === t);
        const cls = it ? (it.done ? 'done' : cur === it && it.kelle ? 'answer' : cur === it ? 'cur' : '') : t.tag === 'P' || t.tag === 'S' ? 'pred' : '';
        return `<span class="w ${cls}"${it?.done ? ` style="--c:${GLIEDER[t.tag].farbe}"` : ''}>${esc(w)}</span>`;
      })
      .join(' ');
    return (neben ? `<span class="muted">${esc(s.vor ? s.vor + ',' : '…,')}</span> <b class="konj-word">${esc(s.konj.text)}</b> ` : '') + html + esc(s.zeichen);
  }

  function draw(animate = true) {
    yard.set(units(), { animate });
    ui.sentence.innerHTML = sentenceHtml();
    drawPanel();
  }

  // ------------------------------------------------ Prüfstand
  function drawPanel() {
    const head = `<div class="panel-head"><h2>Prüfstand</h2><button type="button" class="btn small-btn" data-spick="frage">${icon('book', 16)}<span>Fahrplanheft</span></button></div>`;
    const prog = `<p class="small">${items.filter((x) => x.done).length} von ${items.length} Waggons geprüft${neben ? ` · ${SATZARTEN.nebensatz.name} auf dem Nebengleis` : ` · ${SATZARTEN[s.art].name}`}</p>`;
    const profi = neben ? `<button type="button" class="link-btn" id="profi">${icon('info', 16)}<span>Profi-Hinweis</span></button>` : '';
    if (!cur) {
      ui.panel.innerHTML = `${head}${prog}<p class="task">Tippe einen Waggon an. Dann prüfst du ihn hier.</p>${profi}<div id="end"></div>`;
      ui.panel.querySelector('#profi')?.addEventListener('click', profiHint);
      return;
    }
    const it = cur;
    const t = it.t;
    const caseQ = it.kelle && CASE_KELLEN.includes(it.kelle);
    const st1 = `
      <section class="station${it.kelle ? ' finished' : ''}">
        <h3 class="station-head"><span class="num">1</span>Frageprobe</h3>
        <div class="kellen">${KELLEN.map((kl) => `<button type="button" class="kelle${it.kelle === kl.id ? ' ok' : ''}" data-kelle="${kl.id}"${it.kelle ? ' disabled' : ''}>${esc(kl.label)}</button>`).join('')}</div>
        <p class="question" id="q" hidden></p>
      </section>`;
    const st2 =
      it.kelle && caseQ
        ? `<section class="station${it.fall ? ' finished' : ''}">
        <h3 class="station-head"><span class="num">2</span>Fall: Maskulinprobe</h3>
        <p class="probe-sent" id="probe">${t.probe === '!' ? boldArt(probeSatz(s, t)) : markHtml(probeSatz(s, t, mid(t)))}</p>
        ${t.probe === '!' ? '<p class="small">Das Nomen ist schon maskulin. Du kannst den Artikel direkt ablesen.</p>' : ''}
        <div class="opts" id="faelle">${FAELLE.map((f) => `<button type="button" class="opt${it.fall === f ? ' ok' : ''}" data-fall="${f}"${it.fall ? ' disabled' : ''}>${f}</button>`).join('')}</div>
      </section>`
        : '';
    const ready3 = it.kelle && (!caseQ || it.fall);
    const st3 = ready3
      ? `<section class="station">
        <h3 class="station-head"><span class="num">${caseQ ? 3 : 2}</span>Plakette</h3>
        <div class="opts grid2" id="plak">${PLAKETTEN.map(([id, l]) => `<button type="button" class="opt" data-p="${id}">${l}</button>`).join('')}</div>
        <div id="sub3"></div>
      </section>`
      : '';
    ui.panel.innerHTML = `${head}${prog}
      <p class="wagon-name">Waggon: <b>„${esc(mid(t))}“</b></p>
      ${st1}${st2}${st3}
      <div class="msg" id="msg"></div>${profi}<div id="end"></div>`;
    ui.panel.querySelectorAll('[data-kelle]').forEach((b) => (b.onclick = () => station1(b.dataset.kelle)));
    ui.panel.querySelectorAll('[data-fall]').forEach((b) => (b.onclick = () => station2(b.dataset.fall, b)));
    ui.panel.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => station3(b.dataset.p, b)));
    ui.panel.querySelector('#profi')?.addEventListener('click', profiHint);
    if (it.kelle) {
      const q = ui.panel.querySelector('#q');
      q.hidden = false;
      q.className = 'question ok';
      q.textContent = frage(s, t, KELLEN.find((x) => x.id === it.kelle));
    }
    if (it.kelle && caseQ && !it.fall) animateProbe();
  }

  function profiHint() {
    k.say('signal', `Profi-Hinweis: Ein ${s.konj.text}-Satz hängt am Hauptsatz. ${s.konj.text === 'weil' ? 'Er beantwortet für den Hauptsatz die Frage „Warum?“. Der ganze Nebensatz ist dann so etwas wie eine kausale Bestimmung des Hauptsatzes.' : 'Der ganze Nebensatz ist dann so etwas wie ein Satzglied des Hauptsatzes.'} Das wird hier nicht abgefragt.`);
  }

  async function animateProbe() {
    const p = ui.panel.querySelector('#probe');
    if (!p || cur.t.probe === '!') return;
    await wait(900);
    if (!p.isConnected) return;
    p.classList.add('swap');
    await wait(260);
    p.innerHTML = boldArt(probeSatz(s, cur.t));
    p.classList.remove('swap');
  }

  // ------------------------------------------------ Fehler und gestufte Hilfe
  function mistake(text, tab) {
    const it = cur;
    it.errs++;
    fehler('m3', it.t.tag);
    sfx.no();
    if (it.errs === 1) return k.say('denken', text, 'bad');
    if (it.errs === 2) {
      k.say('denken', text + ' Ich schlage dir das Fahrplanheft an der passenden Stelle auf.', 'bad');
      return setTimeout(() => openSpick(tab), 500);
    }
    // dritter Fehler: Lösung zeigen
    it.shown = true;
    noStamp = true;
    k.say('signal', `Ich zeig es dir: ${esc(erklaerung(s, it.t))}`);
    complete(it);
  }

  function station1(kid) {
    if (busy || !cur || cur.kelle) return;
    const it = cur;
    const kl = KELLEN.find((x) => x.id === kid);
    const q = ui.panel.querySelector('#q');
    q.hidden = false;
    q.textContent = frage(s, it.t, kl);
    ui.panel.querySelectorAll('[data-kelle]').forEach((b) => b.classList.toggle('bad', b.dataset.kelle === kid));
    if (!passendeKellen(it.t).includes(kid)) {
      q.className = 'question bad';
      return mistake('Auf diese Frage antwortet ein anderer Waggon. Probier eine andere Kelle.', 'frage');
    }
    q.className = 'question ok';
    it.kelle = kid;
    sfx.ok();
    k.say('signal', `„${esc(q.textContent)}“ Antwort: „${esc(mid(it.t))}“. ${CASE_KELLEN.includes(kid) ? 'Jetzt der Fall: Wir tauschen das Nomen gegen „Waggon“.' : 'Jetzt die Plakette.'}`, 'ok');
    draw(false);
  }

  function station2(f, b) {
    if (busy || !cur || cur.fall) return;
    const it = cur;
    const right = it.t.tag === 'praed' ? 'Nominativ' : GLIEDER[it.t.tag].fall;
    if (f !== right) {
      b.classList.add('bad');
      return mistake('Schau genau auf den Artikel vor „Waggon“: der, des, dem oder den?', 'fall');
    }
    it.fall = f;
    sfx.ok();
    k.say('signal', `Richtig: ${f}. ${it.t.probe === '!' ? '' : 'Der Ersatzsatz klingt vielleicht komisch, aber der Artikel verrät den Fall.'}`, 'ok');
    draw(false);
  }

  function station3(p, b) {
    if (busy || !cur) return;
    const it = cur;
    const g = it.t.tag;
    const gd = GLIEDER[g];
    const right = gd.adv ? 'adv' : g;
    ui.panel.querySelectorAll('[data-p]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (p !== right) {
      b.classList.add('bad');
      verwechslung(g, p);
      let hint = 'Frage und Fall zusammen verraten dir die Plakette.';
      if (g === 'praed' && p === 'sub') hint = `Zwei Nominative? Dann ist einer davon das Prädikativ. Schau auf das Prädikat: „${s.lok.text.toLowerCase()}“.`;
      else if (g === 'praed' && p === 'adv') hint = `Schau auf das Prädikat: „${s.lok.text.toLowerCase()}“ kommt von ${s.inf}. Mit sein, werden oder bleiben ist es das Prädikativ.`;
      else if (g === 'mod' && p === 'praed') hint = `Schau auf das Prädikat: „${s.lok.text.toLowerCase()}“ ist nicht sein, werden oder bleiben. Dann ist „Wie?“ eine modale Bestimmung.`;
      else if (g === 'sub' && p === 'praed') hint = 'Das Subjekt ist der Nominativ, über den etwas gesagt wird. Wer oder was wird oder ist hier etwas?';
      else if (gd.fall && ['sub', 'gen', 'dat', 'akk'].includes(p)) hint = `Der Fall war ${gd.fall}. Welche Plakette gehört zum ${gd.fall}?`;
      else if (gd.adv) hint = 'Eine Frage wie Wann, Wo, Wie oder Warum führt zu einer adverbialen Bestimmung.';
      return mistake(hint, g === 'praed' || g === 'mod' ? 'fallen' : gd.adv ? 'adv' : 'frage');
    }
    ui.panel.querySelectorAll('[data-p]').forEach((x) => (x.disabled = true));
    b.classList.add('ok');
    const sub = ui.panel.querySelector('#sub3');
    if (gd.adv) {
      sub.innerHTML = `<div class="group"><span class="group-label">Welche Art?</span><div class="opts col" id="arten">${ADV_ARTEN.map((a) => `<button type="button" class="opt" data-a="${a}">${icon(GLIEDER[a].icon, 16)}<span>${GLIEDER[a].name.replace('Adverbiale Bestimmung ', '')} (${GLIEDER[a].kurz})</span></button>`).join('')}</div></div>`;
      sub.querySelectorAll('[data-a]').forEach((x) =>
        (x.onclick = () => {
          if (x.dataset.a !== g) {
            x.classList.add('bad');
            verwechslung(g, x.dataset.a);
            return mistake(`„${mid(it.t)}“ antwortet auf „${it.t.qw ? it.t.qw + '?' : KELLEN.find((kk) => kk.id === gd.kelle).label}“. Welche Art passt dazu?`, 'adv');
          }
          complete(it);
        }),
      );
      return;
    }
    if (g === 'praed') {
      sub.innerHTML = `<div class="group"><span class="group-label">Welche Lok zieht diesen Zug?</span><div class="opts" id="kop">${[...KOPULA, 'ein anderes Verb'].map((v) => `<button type="button" class="opt" data-v="${v}">${v}</button>`).join('')}</div></div>`;
      k.say('denken', `Welche Lok zieht diesen Zug? Das Prädikat heißt „${esc(s.lok.text.toLowerCase())}“. Von welchem Verb kommt es?`);
      sub.querySelectorAll('[data-v]').forEach((x) =>
        (x.onclick = () => {
          if (x.dataset.v !== s.inf) {
            x.classList.add('bad');
            return mistake(`„${s.lok.text.toLowerCase()}“ kommt von „${s.inf}“. Probier es noch einmal.`, 'fallen');
          }
          complete(it);
        }),
      );
      return;
    }
    complete(it);
  }

  async function complete(it) {
    busy = true;
    it.done = true;
    await yard.spray(it.k, GLIEDER[it.t.tag].farbe);
    cur = null;
    draw(false);
    busy = false;
    if (!it.shown) k.say('jubel', `Lackiert: „${esc(mid(it.t))}“ ist ${GLIEDER[it.t.tag].adv ? 'eine ' + GLIEDER[it.t.tag].name : 'das ' + GLIEDER[it.t.tag].name}.`, 'ok');
    const next = items.find((x) => !x.done);
    if (!next) return allDone();
    setTimeout(() => {
      if (!cur && !next.done) select(next);
    }, 900);
  }

  async function allDone() {
    const stamp = !noStamp;
    finish(s.id, stamp);
    addPainted(items.map((x) => ({ k: x.k, text: mid(x.t), g: x.t.tag })));
    if (stamp) stampFx();
    else renderNav();
    yard.setSignal(true);
    k.say('jubel', 'Alle Waggons sind geprüft und lackiert. Die Lok hat ihr Schild „Prädikat“ schon. Abfahrt.', 'ok');
    ui.panel.querySelector('#end').innerHTML = doneHtml({
      stamp,
      text: stamp ? 'Alle Waggons ohne Lösungshilfe bestimmt.' : 'Geschafft. Bei einem Waggon hat Kuppel die Lösung gezeigt, darum ohne Stempel.',
      next: KONTROLLE[idx + 1] ? `#/m3/${KONTROLLE[idx + 1].id}` : '#/abschluss',
      nextLabel: KONTROLLE[idx + 1] ? `Weiter mit Zug ${idx + 2}` : 'Zum Abschlusszug',
    });
    await wait(700);
    await yard.depart(neben ? 1 : -1);
  }

  function select(it) {
    if (busy) return;
    cur = it;
    draw(false);
    if (!it.done) k.say('signal', `Prüfen wir „${esc(mid(it.t))}“. Station 1: Welche Fragekelle passt?`);
  }

  yard.onTap = (key) => {
    if (busy) return;
    if (key === 'lok' || key === 'schub') {
      yard.shake(key);
      return k.say('denken', 'Das Prädikat musst du hier nicht prüfen. Es ist kein Satzglied, sondern der Kern des Satzes.');
    }
    if (key === 'konj') return k.say('denken', 'Der Kupplungshaken ist kein Waggon. Die Konjunktion hängt den Nebensatz an und wird nicht bestimmt.');
    const it = items.find((x) => x.k === key);
    if (!it) return;
    if (it.done) return k.say('signal', `„${esc(mid(it.t))}“ ist schon lackiert: ${GLIEDER[it.t.tag].name}.`);
    select(it);
  };

  ui.speakBtn?.addEventListener('click', () => speak(ui.sentence.textContent));
  yard.arrive(units()).then(() => drawPanel());
  ui.sentence.innerHTML = sentenceHtml();
  drawPanel();
  const intro = idx === 0 ? 'Willkommen in der Frachtkontrolle. Tippe einen Waggon an und prüf ihn am Prüfstand. Ist er richtig bestimmt, wird er lackiert.' : neben ? 'Dieser Zug kommt auf dem Nebengleis: ein Nebensatz. Die Lok ist gedreht, vorne hängt der Kupplungshaken.' : 'Der nächste Zug fährt ein. Tippe einen Waggon an.';
  k.say('winken', intro);
}
