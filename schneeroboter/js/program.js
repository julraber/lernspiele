// Programm-Editor: Befehle als Blöcke, mit Einfügemarke wie in einem Textfeld.
import { makeNode, countBlocks, DIR_NAMES } from './engine.js';
import { icon } from './icons.js';

export class ProgramEditor {
  constructor(host, { onChange = () => {}, noNest = false, loops = false } = {}) {
    this.host = host;
    this.onChange = onChange;
    this.noNest = noNest;
    this.loops = loops;
    this.locked = false;
    this.root = document.createElement('div');
    this.root.className = 'prog';
    host.append(this.root);
    this.setProgram([]);
    this.root.addEventListener('click', (e) => this.click(e));
  }

  setProgram(nodes) {
    this.main = nodes;
    this.caret = { list: nodes, i: nodes.length };
    this.render();
  }

  get program() {
    return this.main;
  }

  get blocks() {
    return countBlocks(this.main);
  }

  // Liste finden, in der ein Wiederhole-Block mit dieser Liste als Inhalt steht
  parentOf(list, nodes = this.main) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.op !== 'loop') continue;
      if (n.body === list) return { list: nodes, i };
      const p = this.parentOf(list, n.body);
      if (p) return p;
    }
    return null;
  }

  caretInLoop() {
    return this.caret.list !== this.main;
  }

  canInsertLoop() {
    return this.loops && !(this.noNest && this.caretInLoop());
  }

  insert(op) {
    if (this.locked) return false;
    if (op === 'loop' && !this.canInsertLoop()) return false;
    const node = makeNode(op, 3);
    this.caret.list.splice(this.caret.i, 0, node);
    if (op === 'loop') this.caret = { list: node.body, i: 0 };
    else this.caret.i++;
    this.changed();
    return true;
  }

  backspace() {
    if (this.locked) return;
    const { list, i } = this.caret;
    if (i > 0) {
      list.splice(i - 1, 1);
      this.caret.i--;
    } else if (list !== this.main) {
      const p = this.parentOf(list);
      if (!list.length) {
        p.list.splice(p.i, 1);
        this.caret = { list: p.list, i: p.i };
      } else {
        this.caret = { list: p.list, i: p.i };
      }
    }
    this.changed();
  }

  clear() {
    if (this.locked) return;
    this.main.length = 0;
    this.caret = { list: this.main, i: 0 };
    this.changed();
  }

  leaveLoop() {
    if (!this.caretInLoop()) return;
    const p = this.parentOf(this.caret.list);
    this.caret = { list: p.list, i: p.i + 1 };
    this.render();
  }

  changed() {
    this.render();
    this.onChange();
  }

  click(e) {
    if (this.locked) return;
    const t = e.target;
    const step = t.closest('[data-step]');
    if (step) {
      const node = this.index.get(step.closest('.loop').dataset.id).node;
      node.n = Math.min(20, Math.max(2, node.n + Number(step.dataset.step)));
      this.changed();
      return;
    }
    const chip = t.closest('.chip');
    if (chip) {
      const { list, i } = this.index.get(chip.dataset.id);
      this.caret = { list, i: i + 1 };
      return this.render();
    }
    const head = t.closest('.loop-head');
    if (head) {
      const { list, i } = this.index.get(head.parentElement.dataset.id);
      this.caret = { list, i: i + 1 };
      return this.render();
    }
    const body = t.closest('.loop-body');
    if (body) {
      const { node } = this.index.get(body.parentElement.dataset.id);
      this.caret = { list: node.body, i: node.body.length };
      return this.render();
    }
    this.caret = { list: this.main, i: this.main.length };
    this.render();
  }

  render() {
    this.index = new Map();
    this.root.innerHTML = '';
    this.root.classList.toggle('empty', this.main.length === 0);
    this.renderList(this.main, this.root);
    if (!this.main.length) {
      const p = document.createElement('p');
      p.className = 'prog-empty';
      p.textContent = 'Noch leer. Klicke auf einen Pfeil oder nutze die Pfeiltasten.';
      this.root.append(p);
    }
  }

  renderList(list, host) {
    const caretHere = (i) => {
      if (this.caret.list === list && this.caret.i === i) {
        const c = document.createElement('span');
        c.className = 'caret';
        host.append(c);
      }
    };
    list.forEach((n, i) => {
      caretHere(i);
      this.index.set(n.id, { node: n, list, i });
      if (n.op === 'loop') {
        const box = document.createElement('div');
        box.className = 'loop';
        box.dataset.id = n.id;
        box.innerHTML = `<div class="loop-head">${icon('repeat', 16)}<span>Wiederhole</span>
          <span class="stepper"><button type="button" data-step="-1" aria-label="weniger">−</button><span class="num">${n.n}×</span><button type="button" data-step="1" aria-label="mehr">+</button></span>
          <span class="iter"></span></div><div class="loop-body"></div>`;
        host.append(box);
        const body = box.querySelector('.loop-body');
        this.renderList(n.body, body);
        if (!n.body.length && !(this.caret.list === n.body)) body.innerHTML = '<span class="loop-hint">leer</span>';
      } else {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.dataset.id = n.id;
        b.setAttribute('aria-label', 'nach ' + DIR_NAMES[n.op]);
        b.innerHTML = icon(n.op, 20);
        host.append(b);
      }
    });
    caretHere(list.length);
  }

  setLocked(on) {
    this.locked = on;
    this.root.classList.toggle('locked', on);
    if (!on) this.clearMarks();
  }

  clearMarks() {
    this.root.querySelectorAll('.run, .error').forEach((e) => e.classList.remove('run', 'error'));
    this.root.querySelectorAll('.iter').forEach((e) => (e.textContent = ''));
  }

  mark(id, cls = 'run') {
    this.root.querySelectorAll('.chip.run').forEach((e) => e.classList.remove('run'));
    const e = this.root.querySelector(`[data-id="${id}"]`);
    if (e) {
      e.classList.add(cls);
      e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  iter(id, i, of) {
    const e = this.root.querySelector(`[data-id="${id}"] > .loop-head .iter`);
    if (e) e.textContent = of ? `${i} von ${of}` : '';
  }
}
