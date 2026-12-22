// Avatar-Editor für den Praktikumsausweis
import { avatarSvg, CATEGORIES, DEFAULT, GENDERS, allowed, normalize, randomAvatar } from './avatar.js';
import { state, save } from './store.js';
import { icon } from './icons.js';

let dlg = null;
let draft = null;
let cat = 'bg';
let done = () => {};

function dialog() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'avatar-dialog';
  dlg.setAttribute('aria-label', 'Avatar gestalten');
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) close();
  });
  return dlg;
}

function close() {
  dlg.close();
  document.documentElement.classList.remove('modal-open');
}

export function openAvatarEditor(onSave) {
  done = onSave || (() => {});
  draft = state.avatar ? normalize(state.avatar) : null;
  cat = 'bg';
  dialog();
  if (draft) drawEditor();
  else drawChoose();
  if (!dlg.open) dlg.showModal();
  document.documentElement.classList.add('modal-open');
}

const cats = () => CATEGORIES.filter((c) => allowed(c, draft.g));

// Schritt 1: zuerst fragen
function drawChoose() {
  dlg.innerHTML = `
    <div class="ed-head"><h2>Wie soll dein Avatar aussehen?</h2><button type="button" class="icon-btn" data-close aria-label="Schließen">${icon('x', 18)}</button></div>
    <p class="meta ed-sub">Wähl zuerst aus. Danach kannst du alles anpassen und jederzeit wechseln.</p>
    <div class="ed-choose">
      ${GENDERS.map(
        ({ g, name }) => `<button type="button" class="ed-gender" data-g="${g}">
            ${avatarSvg(DEFAULT[g], { label: `Avatar: ${name}` })}
            <b>${name}</b>
          </button>`,
      ).join('')}
    </div>`;
  dlg.querySelector('[data-close]').addEventListener('click', close);
  dlg.querySelectorAll('[data-g]').forEach((b) =>
    b.addEventListener('click', () => {
      draft = { ...DEFAULT[b.dataset.g] };
      drawEditor();
    }),
  );
}

// Schritt 2: der Editor
function drawEditor() {
  const list = cats();
  if (!list.some((c) => c.key === cat)) cat = list[0].key;
  const c = list.find((x) => x.key === cat);
  const opts = c.options(draft.g);
  const scrollTop = dlg.querySelector('.ed-options')?.scrollTop || 0;
  dlg.innerHTML = `
    <div class="ed-head">
      <h2>Avatar gestalten</h2>
      <div class="seg" role="group" aria-label="Geschlecht">
        ${GENDERS.map(({ g, name }) => `<button type="button" data-g="${g}" aria-pressed="${draft.g === g}">${name}</button>`).join('')}
      </div>
      <button type="button" class="icon-btn" data-close aria-label="Schließen">${icon('x', 18)}</button>
    </div>
    <div class="ed-body">
      <div class="ed-preview">
        ${avatarSvg(draft, { label: 'Vorschau deines Avatars' })}
        <button type="button" class="btn" data-random>${icon('dice', 18)}Zufällig</button>
      </div>
      <div class="ed-panel">
        <div class="ed-cats" role="tablist" aria-label="Bereiche">
          ${list.map((x) => `<button type="button" role="tab" class="ed-cat" data-cat="${x.key}" aria-selected="${x.key === cat}">${x.name}</button>`).join('')}
        </div>
        <div class="ed-options" role="tabpanel" aria-label="${c.name}">
          ${opts
            .map(
              (name, i) => `<button type="button" class="ed-opt" data-i="${i}" aria-pressed="${draft[cat] === i}">
                ${avatarSvg({ ...draft, [cat]: i }, { crop: c.crop, label: name })}
                <span>${name}</span>
              </button>`,
            )
            .join('')}
        </div>
      </div>
    </div>
    <div class="ed-foot">
      <button type="button" class="btn" data-close>Abbrechen</button>
      <button type="button" class="btn primary" data-save>${icon('check', 18)}Übernehmen</button>
    </div>`;
  dlg.querySelector('.ed-options').scrollTop = scrollTop;
  dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  dlg.querySelectorAll('.seg [data-g]').forEach((b) =>
    b.addEventListener('click', () => {
      if (draft.g === b.dataset.g) return;
      draft = normalize({ ...draft, g: b.dataset.g, hair: 0 });
      drawEditor();
    }),
  );
  dlg.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => {
      cat = b.dataset.cat;
      drawEditor();
      dlg.querySelector('.ed-options').scrollTop = 0;
      dlg.querySelector(`[data-cat="${cat}"]`).focus();
    }),
  );
  dlg.querySelectorAll('.ed-opt').forEach((b) =>
    b.addEventListener('click', () => {
      draft[cat] = Number(b.dataset.i);
      drawEditor();
      dlg.querySelector(`.ed-opt[data-i="${b.dataset.i}"]`).focus();
    }),
  );
  dlg.querySelector('[data-random]').addEventListener('click', () => {
    draft = randomAvatar(draft.g);
    drawEditor();
  });
  dlg.querySelector('[data-save]').addEventListener('click', () => {
    state.avatar = { ...draft };
    save();
    close();
    done();
  });
}
