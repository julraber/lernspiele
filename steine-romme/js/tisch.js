// Das Spielfeld: Tisch, Brett, Uhr und Bedienung mit Maus, Finger und Tastatur
import { deute, pruefeZug, zahl, farbe, istJoker, ERSTE_PUNKTE, ZUGZEIT_MS } from './regeln.js';
import { einfuegen, passt, herausnehmen, beginnSuchen, brettMass, aufstellen, verteilen } from './legehilfe.js';
import { stein, rueckseite, icon, esc } from './steine.js';
import { lesen, merken, ORDNUNG } from './quellen.js';

const KURVE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)');
const steineText = (n) => (n === 1 ? '1 Stein' : `${n} Steine`);

export const ORDNEN = {
  farbe: (a, b) => istJoker(a) - istJoker(b) || farbe(a) - farbe(b) || zahl(a) - zahl(b),
  zahl: (a, b) => istJoker(a) - istJoker(b) || zahl(a) - zahl(b) || farbe(a) - farbe(b),
};

export class Spielfeld {
  // quelle: SoloPartie oder NetzPartie. beiWertung() zeigt die Tabelle, beiVerlassen() fragt nach.
  constructor(ort, quelle, { beiWertung, beiVerlassen }) {
    this.quelle = quelle;
    this.beiWertung = beiWertung;
    this.s = null;
    this.tisch = [];
    this.hand = [];     // erst die obere, dann die untere Reihe
    this.unten = null;  // Steine der unteren Reihe. null: neu aufstellen, oben zuerst
    this.platz = 14;    // so viele Steine passen in eine Reihe
    this.wahl = new Set();
    this.verlauf = [];
    this.beginn = null;
    this.gezogen = new Set();
    this.ordnung = lesen(ORDNUNG) || 'farbe';
    this.warten = false;
    this.hinweisBis = 0;
    this.zug = null;
    ort.innerHTML = `
      <div class="spiel">
        <aside class="rand" aria-label="Partie">
          <div class="zeitpot">
            <div class="uhr" role="timer">${icon('uhr')}<span class="uhr-zeit"></span></div>
            <div class="pot" title="Verdeckte Steine im Pot">${rueckseite()}<span class="pot-zahl"></span></div>
          </div>
          <ol class="leute"></ol>
          <div class="rand-knoepfe">
            <button type="button" class="knopf nur-icon leiste-knopf"></button>
            <button type="button" class="knopf nur-icon raus" aria-label="Partie verlassen" title="Partie verlassen">${icon('raus')}</button>
          </div>
        </aside>
        <section class="tisch" aria-label="Tisch">
          <div class="frist" aria-hidden="true"><i></i></div>
          <p class="ansage" role="status"></p>
          <div class="flaeche"></div>
        </section>
        <section class="brett" aria-label="Dein Brett"><div class="steine"><div class="reihe"></div><div class="reihe"></div></div></section>
        <div class="aktionen">
          <button type="button" class="knopf haupt fertig"></button>
          <div class="werkzeug">
            <div class="segment ordnen" role="group" aria-label="Brett ordnen">
              <button type="button" data-ordnung="farbe">Farbe</button>
              <button type="button" data-ordnung="zahl">Zahl</button>
            </div>
            <button type="button" class="knopf nur-icon schritt" aria-label="Letzten Schritt zurücknehmen" title="Schritt zurück">${icon('zurueck')}</button>
            <button type="button" class="knopf nur-icon alles" aria-label="Zug von vorn beginnen" title="Zug von vorn beginnen">${icon('neu')}</button>
          </div>
        </div>
      </div>`;
    const q = (s) => ort.querySelector(s);
    this.el = {
      spiel: q('.spiel'), uhr: q('.uhr'), zeit: q('.uhr-zeit'), pot: q('.pot'), potZahl: q('.pot-zahl'), leute: q('.leute'), frist: q('.frist i'),
      ansage: q('.ansage'), tisch: q('.tisch'), flaeche: q('.flaeche'), brett: q('.brett'), steine: q('.steine'),
      fertig: q('.fertig'), schritt: q('.schritt'), alles: q('.alles'), ordnen: q('.ordnen'),
    };
    this.ab = new AbortController();
    const an = (ziel, art, fn, mehr = {}) => ziel.addEventListener(art, fn, { signal: this.ab.signal, ...mehr });
    an(this.el.fertig, 'click', () => this.hauptknopf());
    an(this.el.schritt, 'click', () => this.zurueck());
    an(this.el.alles, 'click', () => this.vonVorn());
    an(q('.raus'), 'click', beiVerlassen);
    an(this.el.ordnen, 'click', (e) => {
      const b = e.target.closest('[data-ordnung]');
      if (b) this.ordnen(b.dataset.ordnung);
    });
    an(this.el.spiel, 'click', (e) => this.klick(e));
    an(this.el.spiel, 'pointerdown', (e) => this.greifen(e));
    an(window, 'pointermove', (e) => this.bewegen(e), { passive: false });
    an(window, 'pointerup', (e) => this.loslassen(e));
    an(window, 'pointercancel', () => this.abbrechen());
    an(this.el.spiel, 'contextmenu', (e) => e.target.closest('.stein') && e.preventDefault());
    an(document, 'keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      this.abbrechen();
      if (this.wahl.size) { this.wahl.clear(); this.zeichnen(); }
    });
    this.beobachter = new ResizeObserver(() => this.neuVermessen());
    this.beobachter.observe(this.el.flaeche);
    this.beobachter.observe(this.el.brett);
    this.takt = setInterval(() => this.ticken(), 250);
  }

  weg() {
    this.ab.abort();
    this.beobachter.disconnect();
    clearInterval(this.takt);
    this.zug?.geist?.remove();
  }

  // ---------- Neuer Stand
  setze(s) {
    this.endeUm = s.rest == null ? 0 : performance.now() + s.rest;
    const kern = JSON.stringify({ ...s, rest: 0 });
    if (kern === this.kern) return;
    this.kern = kern;
    const alt = this.s;
    this.s = s;
    const neuerZug = !alt || alt.zugNr !== s.zugNr;
    const neueRunde = !alt || alt.runde !== s.runde;
    if (!neuerZug) {
      this.randZeichnen();
      return;
    }
    this.abbrechen();
    this.tisch = s.tisch.map((g) => [...g]);
    this.verlauf = [];
    this.beginn = null;
    this.beginnPunkte = 0;
    this.enge = null;
    this.gemeldet = false;
    // Eigene Reihenfolge auf dem Brett behalten, neue Steine kommen dazu
    const da = new Set(s.hand);
    const kannte = new Set(neueRunde ? [] : this.hand);
    const dazu = s.hand.filter((id) => !kannte.has(id));
    this.hand = neueRunde ? [...s.hand] : [...this.hand.filter((id) => da.has(id)), ...dazu];
    if (dazu.length) this.gezogen = new Set(neueRunde ? [] : dazu);
    if (neueRunde || ORDNEN[this.ordnung]) this.unten = null;
    if (ORDNEN[this.ordnung]) this.hand.sort(ORDNEN[this.ordnung]);
    this.wahl = new Set([...this.wahl].filter((id) => da.has(id)));
    this.handGross = this.hand.length;
    this.hinweisBis = 0;
    const meineStrafe = !neueRunde && alt.dran === s.ich && s.spieler[s.ich].letzte;
    if (meineStrafe?.art === 'strafe') {
      this.hinweis(`Die Zeit ist um. ${meineStrafe.vomTisch ? 'Alle losen Steine liegen jetzt auf deinem Brett. ' : ''}${meineStrafe.n ? `Du bekommst ${steineText(meineStrafe.n)} aus dem Pot.` : ''}`.trim(), 7000);
    }
    // Woher neue Steine angeflogen kommen: vom Platz der Person oder aus dem Pot
    const vorher = alt && !neueRunde ? alt.dran : -1;
    this.zeichnen({
      tischVon: vorher >= 0 && vorher !== s.ich ? this.el.leute.querySelector(`[data-platz="${vorher}"]`) : null,
      handVon: this.el.pot,
    });
    if (s.phase === 'ende' && (!alt || alt.phase !== 'ende')) setTimeout(() => this.s === s && this.beiWertung(s), alt ? 900 : 0);
  }

  get dran() { return this.s?.phase === 'laeuft' && this.s.dran === this.s.ich && !this.warten; }
  get offen() { return this.s.spieler[this.s.ich].offen; }
  get eigene() { return new Set(this.s.hand); }
  get gelegt() { return this.s.hand.length - this.hand.length; }
  // Vor der Beginnserie bleibt der gemeinsame Tisch gesperrt
  get frei() { return this.offen || !!this.beginn; }
  get ohneJoker() { return this.s.jokerBeginn ? '' : ' ohne Joker'; }

  hinweis(text, ms = 4000) {
    this.hinweisText = text;
    this.hinweisBis = performance.now() + ms;
    this.ansagen();
  }

  // ---------- Züge auf dem Tisch
  sichern() {
    this.verlauf.push({ tisch: this.tisch.map((g) => [...g]), hand: [...this.hand], unten: this.unten, beginn: this.beginn, punkte: this.beginnPunkte });
  }
  // ziel: { art: 'gruppe', gruppe, stelle } | { art: 'neu' } | { art: 'hand', reihe, stelle }
  verschieben(ids, ziel) {
    const eigene = this.eigene;
    const aufTisch = ids.filter((id) => !this.hand.includes(id));
    this.hinweisBis = 0;
    if (ziel.art === 'hand') {
      if (!aufTisch.length) return this.umstecken(ids, ziel);
      if (aufTisch.some((id) => !eigene.has(id))) return this.hinweis('Steine vom Tisch bleiben auf dem Tisch.');
    }
    if (!this.dran) return this.zeichnen();
    if (!this.frei && (aufTisch.some((id) => !eigene.has(id)) || (ziel.gruppe && ziel.gruppe.some((id) => !eigene.has(id))))) {
      this.zeichnen();
      return this.hinweis(`Lege zuerst eigene Gruppen mit zusammen ${ERSTE_PUNKTE} Punkten.`);
    }
    if (ziel.gruppe && ids.every((id) => ziel.gruppe.includes(id))) {
      if (ziel.gruppe.length === ids.length) return this.zeichnen();
    }
    this.sichern();
    const weg = new Set(ids);
    const neu = [];
    let gelandet = false;
    for (const g of this.tisch) {
      if (g === ziel.gruppe) {
        const stelle = ziel.stelle == null ? undefined : g.slice(0, ziel.stelle).filter((id) => !weg.has(id)).length;
        neu.push(...einfuegen(g.filter((id) => !weg.has(id)), ids, stelle));
        gelandet = true;
      } else if (g.some((id) => weg.has(id))) neu.push(...herausnehmen(g, ids));
      else neu.push(g);
    }
    let hand = this.hand.filter((id) => !weg.has(id));
    if (ziel.art === 'hand') {
      this.hand = hand;
      hand = this.einreihen(ids, ziel);
    } else if (!gelandet) neu.push(...einfuegen([], ids));
    this.tisch = neu;
    this.hand = hand;
    this.beginnPruefen();
    if (!this.frei && this.ohneJoker && ziel.art !== 'hand' && ids.some(istJoker)) this.hinweis('Joker zählen beim ersten Auslegen nicht mit.');
    this.wahl.clear();
    this.zeichnen();
  }
  beginnPruefen() {
    if (this.offen) return;
    const war = !!this.beginn;
    const r = beginnSuchen(this.tisch, this.eigene, this.beginn, this.s.jokerBeginn);
    this.beginn = r.beginn;
    this.beginnPunkte = r.punkte;
    if (!war && r.beginn) this.hinweis(`${r.punkte} Punkte, geschafft. Du darfst jetzt überall anlegen.`);
  }
  // Stellt Steine in eine Reihe des Bretts und liefert die neue Reihenfolge. Beim Ordnen nach Farbe oder Zahl
  // bestimmt die Ordnung den Platz, sonst die Stelle, an der man loslässt.
  einreihen(ids, { reihe, stelle }, ordnung = ORDNEN[this.ordnung]) {
    const weg = new Set(ids);
    const unten = new Set([...(this.unten || [])].filter((id) => !weg.has(id)));
    if (ordnung) {
      const hand = [...this.hand.filter((id) => !weg.has(id)), ...ids].sort(ordnung);
      ids.forEach((id) => hand.slice(0, hand.indexOf(id)).some((x) => unten.has(x)) && unten.add(id));
      this.unten = unten;
      return hand;
    }
    const reihen = [this.hand.filter((id) => !this.unten?.has(id)), this.hand.filter((id) => this.unten?.has(id))];
    const r = reihe ?? (reihen[0].length + ids.length > this.platz ? 1 : 0);
    const vor = reihen[r].slice(0, stelle ?? reihen[r].length).filter((id) => !weg.has(id)).length;
    const neu = reihen.map((x) => x.filter((id) => !weg.has(id)));
    neu[r].splice(vor, 0, ...ids);
    if (r) ids.forEach((id) => unten.add(id));
    this.unten = unten;
    return neu.flat();
  }
  // Steine auf dem Brett anders anordnen, geht jederzeit
  umstecken(ids, ziel) {
    if (ziel.reihe != null) {
      const bild = () => this.hand.map((id) => (this.unten?.has(id) ? -1 - id : id)).join();
      const vorher = bild();
      this.hand = this.einreihen(ids, ziel, null);
      if (bild() !== vorher) {
        this.ordnung = 'eigen';
        merken(ORDNUNG, 'eigen');
      }
    }
    this.wahl.clear();
    this.zeichnen();
  }
  ordnen(art) {
    this.ordnung = art;
    this.unten = null;
    merken(ORDNUNG, art);
    this.hand.sort(ORDNEN[art]);
    this.zeichnen();
  }
  zurueck() {
    const v = this.verlauf.pop();
    if (!v || !this.dran) return;
    this.tisch = v.tisch;
    this.beginn = v.beginn;
    this.beginnPunkte = v.punkte;
    // Umgesteckte Reihenfolge auf dem Brett behalten
    const kommt = v.hand.filter((id) => !this.hand.includes(id));
    const bleibt = this.hand.filter((id) => v.hand.includes(id));
    const warDa = new Set(bleibt);
    const unberuehrt = v.hand.filter((id) => warDa.has(id)).join() === bleibt.join() && bleibt.every((id) => !!v.unten?.has(id) === !!this.unten?.has(id));
    // Zurückgenommene Steine kommen an ihre alte Stelle. Wurde inzwischen umgesteckt, ans Ende ihrer alten Reihe
    this.hand = unberuehrt ? [...v.hand] : [...bleibt, ...kommt];
    this.unten = new Set([...bleibt.filter((id) => this.unten?.has(id)), ...kommt.filter((id) => v.unten?.has(id))]);
    if (ORDNEN[this.ordnung]) this.hand.sort(ORDNEN[this.ordnung]);
    this.wahl.clear();
    this.hinweisBis = 0;
    this.zeichnen();
  }
  vonVorn() {
    if (!this.dran || !this.verlauf.length) return;
    this.verlauf = this.verlauf.slice(0, 1);
    this.zurueck();
  }

  async senden(fn) {
    if (this.warten) return;
    this.warten = true;
    this.knoepfe();
    try {
      await fn();
    } catch (err) {
      this.hinweis(err.message, 6000);
    } finally {
      this.warten = false;
      if (this.dran) this.zeichnen();
      else if (this.s) this.randZeichnen();
    }
  }
  hauptknopf() {
    if (this.s.phase === 'ende') return this.beiWertung(this.s);
    if (!this.dran) return;
    if (!this.gelegt) return this.senden(() => this.quelle.ziehen());
    const r = pruefeZug({ alt: this.s.tisch, neu: this.tisch, hand: this.s.hand, offen: this.offen, beginn: this.beginn, jokerBeginn: this.s.jokerBeginn });
    if (r.fehler) {
      this.el.flaeche.classList.add('zeig-fehler');
      return this.hinweis(!this.offen && !this.beginn && this.tisch.every(deute) ? `Zum Einstieg brauchst du ${ERSTE_PUNKTE} Punkte${this.ohneJoker}, es sind erst ${this.beginnPunkte}.` : r.fehler);
    }
    return this.senden(() => this.quelle.legen(this.tisch, this.beginn));
  }

  // ---------- Antippen und Tastatur
  klick(e) {
    if (performance.now() - (this.gezogenUm || -1e9) < 80) return; // gehörte noch zum Ziehen
    const st = e.target.closest('.stein[data-id]');
    if (st) return this.tippen(Number(st.dataset.id));
    if (!e.target.closest('.flaeche, .brett')) return;
    if (!this.wahl.size) {
      if (e.target.closest('.neu-gruppe')) this.hinweis('Tippe zuerst die Steine an, die du legen möchtest.');
      return;
    }
    const ids = [...this.wahl];
    const g = e.target.closest('.gruppe[data-g]');
    if (g) return this.verschieben(ids, { art: 'gruppe', gruppe: this.tisch[g.dataset.g] });
    if (e.target.closest('.flaeche')) return this.verschieben(ids, { art: 'neu' });
    if (e.target.closest('.brett') && ids.some((id) => !this.hand.includes(id))) return this.verschieben(ids, { art: 'hand' });
    this.wahl.clear();
    this.zeichnen();
  }
  tippen(id) {
    if (!this.dran) return;
    const g = this.tisch.find((x) => x.includes(id));
    if (g && !this.wahl.has(id)) {
      const ids = [...this.wahl];
      if (ids.length && !ids.some((x) => g.includes(x)) && passt(g, ids)) return this.verschieben(ids, { art: 'gruppe', gruppe: g });
      if (!this.frei && !this.eigene.has(id)) return this.hinweis(`Lege zuerst eigene Gruppen mit zusammen ${ERSTE_PUNKTE} Punkten.`);
    }
    if (!this.wahl.delete(id)) this.wahl.add(id);
    this.el.spiel.querySelectorAll('.stein[data-id]').forEach((b) => b.setAttribute('aria-pressed', this.wahl.has(Number(b.dataset.id))));
    this.el.spiel.classList.toggle('hat-wahl', this.wahl.size > 0);
  }

  // ---------- Ziehen
  greifen(e) {
    this.gezogenUm = 0; // ein neues Antippen zählt immer
    if (e.button || this.zug || !e.isPrimary) return;
    const el = e.target.closest('.stein[data-id]');
    if (!el || el.classList.contains('fest')) return;
    const id = Number(el.dataset.id);
    // Am vollen Tisch gehört das Wischen dem Scrollen, dort zieht man nur ausgewählte Steine
    if (e.pointerType !== 'mouse' && this.rollt && !this.hand.includes(id) && !this.wahl.has(id)) return;
    this.zug = { id, el, zeiger: e.pointerId, x: e.clientX, y: e.clientY, finger: e.pointerType !== 'mouse', geist: null };
  }
  bewegen(e) {
    const z = this.zug;
    if (!z || e.pointerId !== z.zeiger) return;
    if (!z.geist) {
      if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < (z.finger ? 8 : 5)) return;
      z.ids = this.wahl.has(z.id) ? [...this.wahl] : [z.id];
      z.geist = document.createElement('div');
      z.geist.className = 'geist app-teil';
      z.geist.style.setProperty('--b', `${z.el.offsetWidth}px`);
      for (const id of z.ids) {
        const q = this.el.spiel.querySelector(`.stein[data-id="${id}"]`);
        const kopie = q.cloneNode(true);
        kopie.removeAttribute('data-id');
        kopie.setAttribute('aria-pressed', 'false');
        kopie.tabIndex = -1;
        z.geist.append(kopie);
        q.classList.add('unterwegs');
      }
      document.body.append(z.geist);
      this.el.spiel.classList.add('zieht');
    }
    e.preventDefault();
    // Am Finger hängen die Steine etwas höher, damit man sie sieht
    const y = e.clientY - (z.finger ? z.geist.offsetHeight * 0.75 : z.geist.offsetHeight / 2);
    z.geist.style.transform = `translate(${e.clientX - z.geist.offsetWidth / 2}px, ${y}px)`;
    this.zielZeigen(this.zielBei(e.clientX, z.finger ? y + z.geist.offsetHeight * 0.6 : e.clientY));
    const f = this.el.flaeche.getBoundingClientRect();
    if (e.clientX > f.left && e.clientX < f.right) {
      if (e.clientY < f.top + 28 && e.clientY > f.top - 28) this.el.flaeche.scrollTop -= 8;
      else if (e.clientY > f.bottom - 28 && e.clientY < f.bottom + 12) this.el.flaeche.scrollTop += 8;
    }
  }
  // Was liegt unter dem Stein, den man gerade zieht?
  zielBei(x, y) {
    const im = (r, mehr = 0) => x >= r.left - mehr && x <= r.right + mehr && y >= r.top - mehr && y <= r.bottom + mehr;
    const vor = (el, liste) => {
      const teile = [...el.querySelectorAll('.stein[data-id]')];
      const k = teile.findIndex((t) => {
        const r = t.getBoundingClientRect();
        return y < r.top - 4 || (y <= r.bottom + 4 && x < (r.left + r.right) / 2);
      });
      return k < 0 ? liste.length : k;
    };
    if (im(this.el.brett.getBoundingClientRect())) {
      const [oben, unten] = this.el.steine.children;
      const reihe = y > unten.getBoundingClientRect().top ? 1 : 0;
      const el = reihe ? unten : oben;
      const teile = [...el.children];
      const k = teile.findIndex((t) => {
        const r = t.getBoundingClientRect();
        return x < (r.left + r.right) / 2;
      });
      return { art: 'hand', el, reihe, stelle: k < 0 ? teile.length : k };
    }
    if (!im(this.el.tisch.getBoundingClientRect())) return null;
    if (!this.dran) return null;
    let naechste = null;
    this.el.flaeche.querySelectorAll('.gruppe[data-g]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const g = this.tisch[el.dataset.g];
      // Knapp daneben zählt auch, wenn der Stein dort passt
      if (im(r) || (!naechste && im(r, 10) && passt(g.filter((id) => !this.zug.ids.includes(id)), this.zug.ids))) {
        const treffer = { art: 'gruppe', el, gruppe: g, stelle: vor(el, g) };
        if (im(r) || !naechste) naechste = treffer;
      }
    });
    return naechste || { art: 'neu', el: this.el.flaeche };
  }
  zielZeigen(ziel) {
    const el = ziel?.el || null;
    if (el === this.zug.zielEl) return;
    this.zug.zielEl?.classList.remove('ziel');
    el?.classList.add('ziel');
    this.zug.zielEl = el;
  }
  loslassen(e) {
    const z = this.zug;
    if (!z || e.pointerId !== z.zeiger) return;
    if (!z.geist) {
      this.zug = null;
      return;
    }
    const h = z.geist.offsetHeight;
    const ziel = this.zielBei(e.clientX, z.finger ? e.clientY - h * 0.15 : e.clientY);
    // Von dort, wo man loslässt, rutschen die Steine an ihren Platz
    const von = new Map(z.ids.map((id, i) => [id, z.geist.children[i].getBoundingClientRect()]));
    this.aufraeumen();
    this.gezogenUm = performance.now();
    this.vonOrt = von;
    if (ziel) this.verschieben(z.ids, ziel);
    else this.zeichnen();
    this.vonOrt = null;
  }
  aufraeumen() {
    const z = this.zug;
    if (!z) return;
    z.zielEl?.classList.remove('ziel');
    z.geist?.remove();
    this.el.spiel.classList.remove('zieht');
    this.el.spiel.querySelectorAll('.unterwegs').forEach((x) => x.classList.remove('unterwegs'));
    this.zug = null;
  }
  abbrechen() {
    this.aufraeumen();
  }

  // ---------- Zeichnen
  get breit() { return innerWidth >= 1000 && innerHeight >= 640; }
  neuVermessen() {
    if (!this.s || !this.el.flaeche.clientWidth) return;
    this.enge = null;
    const vorher = this.platz;
    this.brettMasse();
    if (this.platz !== vorher) {
      if (ORDNEN[this.ordnung]) this.unten = null;
      this.brettZeichnen();
    }
    this.masse();
  }
  brettMasse() {
    const [reihe, unten] = this.el.steine.children;
    if (!reihe.clientWidth) return;
    const stil = getComputedStyle(reihe);
    const hoehe = (el, st) => el.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
    const w = reihe.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight);
    const h = Math.min(hoehe(reihe, stil), hoehe(unten, getComputedStyle(unten)));
    const { b, platz } = brettMass(Math.max(this.handGross || 0, this.hand.length, 1), w, h, this.breit ? 60 : 48, parseFloat(stil.columnGap));
    this.platz = platz;
    this.el.steine.style.setProperty('--b', `${b}px`);
  }
  brettZeichnen() {
    const reihen = aufstellen(this.hand, this.platz, this.unten);
    this.hand = reihen.flat();
    this.unten = new Set(reihen[1]);
    reihen.forEach((r, k) => {
      this.el.steine.children[k].innerHTML = r.map((id) => stein(id, { klassen: this.gezogen.has(id) ? 'gezogen' : '', zusatz: this.gezogen.has(id) ? ', neu' : '', gewaehlt: this.wahl.has(id) })).join('');
    });
  }
  masse() {
    const { flaeche } = this.el;
    if (!this.s || !flaeche.clientWidth) return;
    const fs = getComputedStyle(flaeche);
    const w = flaeche.clientWidth - parseFloat(fs.paddingLeft) - parseFloat(fs.paddingRight);
    const h = flaeche.clientHeight - parseFloat(fs.paddingTop) - parseFloat(fs.paddingBottom);
    const laengen = this.tisch.map((g) => g.length);
    if (this.s.phase === 'laeuft') laengen.push(3);
    // Innerhalb eines Zuges rücken die Gruppen nur zusammen, nie auseinander, sonst springt der Tisch
    const plan = verteilen(laengen, w, h, this.breit ? 56 : 42, w < 520 ? 26 : 28, this.enge);
    this.enge = { stufe: plan.stufe, b: plan.b };
    flaeche.style.setProperty('--b', `${plan.b}px`);
    const matte = flaeche.firstElementChild;
    matte.style.height = `${plan.hoehe}px`;
    matte.querySelectorAll('.gruppe, .neu-gruppe').forEach((el, k) => {
      el.style.left = `${plan.orte[k].x}px`;
      el.style.top = `${plan.orte[k].y}px`;
    });
    this.rollt = flaeche.scrollHeight > flaeche.clientHeight + 2;
    flaeche.classList.toggle('rollt', this.rollt);
  }
  orte() {
    const m = new Map();
    this.el.spiel.querySelectorAll('.stein[data-id]').forEach((el) => m.set(Number(el.dataset.id), el.getBoundingClientRect()));
    return m;
  }
  zeichnen({ tischVon = null, handVon = null } = {}) {
    const { s, el } = this;
    if (!s) return;
    const alt = this.orte();
    this.vonOrt?.forEach((r, id) => alt.set(id, r));
    const fokus = document.activeElement?.closest?.('.spiel') && document.activeElement.dataset.id;
    const frisch = new Set(s.neu);
    const umgelegt = new Set(s.umgelegt);
    const eigene = this.eigene;
    const laeuft = s.phase === 'laeuft';
    el.flaeche.classList.remove('zeig-fehler');
    el.flaeche.innerHTML = `<div class="matte">${this.tisch.map((g, k) => {
      const d = deute(g);
      const fest = laeuft && !this.frei && g.some((id) => !eigene.has(id));
      return `<div class="gruppe${d ? '' : ' unfertig'}${fest && this.dran ? ' gesperrt' : ''}" data-g="${k}">${g.map((id, i) => stein(id, {
        wert: d?.werte[i],
        klassen: `${frisch.has(id) ? 'frisch' : umgelegt.has(id) ? 'umgelegt' : ''}${this.dran && !fest ? '' : ' fest'}${eigene.has(id) && laeuft ? ' meiner' : ''}`,
        zusatz: `, Gruppe ${k + 1}${frisch.has(id) ? ', neu gelegt' : umgelegt.has(id) ? ', umgelegt' : ''}`,
        gewaehlt: this.wahl.has(id),
      })).join('')}</div>`;
    }).join('')}${this.dran ? '<button type="button" class="neu-gruppe">Neue Gruppe</button>' : ''}</div>`
      + (!laeuft || this.tisch.length || this.dran ? '' : '<p class="leer">Noch liegt nichts auf dem Tisch</p>');
    this.brettMasse();
    this.brettZeichnen();
    el.spiel.classList.toggle('hat-wahl', this.wahl.size > 0);
    this.masse();
    this.randZeichnen();
    if (fokus) el.spiel.querySelector(`.stein[data-id="${fokus}"]`)?.focus({ preventScroll: true });
    this.gleiten(alt, tischVon?.isConnected ? tischVon.getBoundingClientRect() : null, handVon?.getBoundingClientRect());
  }
  // Jeder Stein rutscht von seinem alten an seinen neuen Platz
  gleiten(alt, tischVon, handVon) {
    if (wenigBewegung.matches || !this.schonGezeichnet) {
      this.schonGezeichnet = true;
      return;
    }
    const neu = [...this.el.spiel.querySelectorAll('.stein[data-id]')].map((el) => [el, el.getBoundingClientRect()]);
    for (const [el, r] of neu) {
      const id = Number(el.dataset.id);
      const vom = alt.get(id) || (el.closest('.brett') ? handVon : tischVon);
      if (!vom || !r.width) continue;
      const dx = vom.left + vom.width / 2 - r.left - r.width / 2;
      const dy = vom.top + vom.height / 2 - r.top - r.height / 2;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      const m = alt.has(id) ? vom.width / r.width : 0.6;
      // Wer nur in seiner Reihe rutscht, bleibt dabei hinter der Leiste
      const zIndex = el.closest('.reihe') && Math.abs(dy) < r.height / 3 ? 1 : 3;
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${m})`, zIndex }, { transform: 'none', zIndex }], { duration: alt.has(id) ? 200 : 380, easing: KURVE });
    }
  }
  randZeichnen() {
    const { s, el } = this;
    const laeuft = s.phase === 'laeuft';
    el.potZahl.innerHTML = `${s.pot}<span class="nur-vorlesen"> Steine im Pot</span>`;
    el.pot.classList.toggle('ist-leer', !s.pot);
    // Reihenfolge am Tisch: nach mir kommt der nächste Platz
    const n = s.spieler.length;
    el.leute.style.setProperty('--n', n - 1);
    el.leute.innerHTML = Array.from({ length: n - 1 }, (_, k) => (s.ich + 1 + k) % n).map((i) => {
      const p = s.spieler[i];
      const ersatz = !p.computer && p.da === false;
      return `<li class="platz${laeuft && s.dran === i ? ' dran' : ''}" data-platz="${i}"${laeuft && s.dran === i ? ' aria-current="true"' : ''}>
        <span class="platz-name">${esc(p.name)}</span>
        <span class="platz-info">${rueckseite('klein')}<b>${p.anzahl}</b><span class="nur-vorlesen">Steine</span>${p.computer || ersatz ? `<span class="platz-art" title="${ersatz ? 'Gerade nicht da, der Computer spielt weiter' : 'Computer'}">${icon('computer', 14)}</span>` : ''}</span>
      </li>`;
    }).join('');
    el.spiel.classList.toggle('dran', this.dran);
    this.knoepfe();
    this.ansagen();
    this.ticken();
  }
  knoepfe() {
    const { s, el, dran } = this;
    const n = this.gelegt;
    const ende = s.phase === 'ende';
    el.fertig.textContent = ende ? 'Wertung' : n ? 'Fertig' : s.pot ? 'Stein ziehen' : 'Passen';
    el.fertig.disabled = !ende && !dran;
    el.fertig.classList.toggle('bereit', dran && n > 0 && this.tisch.every(deute) && this.frei);
    el.schritt.disabled = el.alles.disabled = !dran || !this.verlauf.length;
    el.ordnen.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ordnung === this.ordnung));
  }
  // Der Satz über dem Tisch
  ansagen() {
    const { s } = this;
    if (!s) return;
    let text;
    if (this.stoerung) text = this.stoerung;
    else if (performance.now() < this.hinweisBis) text = this.hinweisText;
    else if (s.phase === 'ende') text = 'Die Runde ist zu Ende';
    else if (this.dran) {
      if (this.frei) text = this.gelegt ? 'Weiterbauen oder mit „Fertig“ abschließen' : `${this.letztes()}Du bist dran`;
      else if (this.beginnPunkte || this.gelegt) text = `Beginnserie: ${this.beginnPunkte} von ${ERSTE_PUNKTE} Punkten${this.ohneJoker}`;
      else text = `${this.letztes()}Du bist dran. Zum Einstieg brauchst du ${ERSTE_PUNKTE} Punkte${this.ohneJoker}`;
    } else if (s.dran === s.ich) text = 'Einen Moment';
    else text = `${this.letztes()}${s.spieler[s.dran].name} ist dran`;
    if (this.el.ansage.textContent !== text) this.el.ansage.textContent = text;
  }
  // Was im Zug davor passiert ist
  letztes() {
    const { s } = this;
    const n = s.spieler.length;
    const i = (s.dran + n - 1) % n;
    const p = s.spieler[i];
    const l = p.letzte;
    if (!l) return '';
    if (l.art === 'los') {
      const erste = s.spieler[s.dran];
      return s.dran === s.ich ? `Du hast die ${erste.letzte.n} gezogen und beginnst. ` : `${erste.name} hat die ${erste.letzte.n} gezogen und beginnt. `;
    }
    if (i === s.ich) return '';
    const was = {
      gelegt: `hat ${steineText(l.n)} gelegt`,
      gezogen: 'hat einen Stein gezogen',
      gepasst: 'hat gepasst',
      strafe: l.n ? `bekommt ${steineText(l.n)}, die Zeit war um` : 'hat die Zeit überschritten',
    }[l.art];
    return `${p.name} ${was}. `;
  }
  ticken() {
    const { s, el } = this;
    if (!s) return;
    if (this.hinweisBis && performance.now() > this.hinweisBis) {
      this.hinweisBis = 0;
      this.ansagen();
    }
    const laeuft = s.phase === 'laeuft';
    el.uhr.classList.toggle('steht', !laeuft);
    if (!laeuft) {
      el.frist.style.transform = 'scaleX(0)';
      el.uhr.classList.remove('knapp');
      return;
    }
    const rest = this.angehalten ? this.angehalten.rest : Math.max(0, this.endeUm - performance.now());
    const sek = Math.ceil(rest / 1000);
    const text = `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`;
    if (el.zeit.textContent !== text) el.zeit.textContent = text;
    el.frist.style.transform = `scaleX(${rest / ZUGZEIT_MS})`;
    const knapp = sek <= 20 && s.dran === s.ich;
    if (knapp && !el.uhr.classList.contains('knapp')) this.hinweis('Noch 20 Sekunden', 2500);
    el.uhr.classList.toggle('knapp', knapp);
    // Zeit um: Es zählt, was gerade auf dem Tisch liegt
    if (rest <= 0 && this.dran && performance.now() > (this.wiederAb || 0)) {
      this.wiederAb = performance.now() + 1500;
      this.abbrechen();
      this.senden(() => this.quelle.zeit(this.tisch, this.beginn));
    }
  }
  // Nur allein gegen den Computer: Uhr anhalten, solange die Regeln offen sind
  anhalten(an) {
    if (an && !this.angehalten) this.angehalten = { rest: Math.max(0, this.endeUm - performance.now()) };
    else if (!an) this.angehalten = null;
  }
  stoerungZeigen(text) {
    this.stoerung = text;
    this.ansagen();
  }
}
