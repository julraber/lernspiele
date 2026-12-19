// Aufgaben für das kleine und das große 1x1.
// Falsch gelöste Aufgaben kommen nach ein paar anderen Aufgaben noch einmal dran.

export const MODI = {
  klein: { name: 'Kleines 1x1', kurz: 'bis 10 mal 10', max: 10 },
  gross: { name: 'Großes 1x1', kurz: 'bis 20 mal 20', max: 20 },
};

// Wie oft eine Aufgabe im Vergleich vorkommt. Mal 1 und mal 10 sind leicht und kommen seltener.
function grundgewicht(a, b, modus) {
  let g = 1;
  for (const x of [a, b]) {
    if (x === 1) g *= modus === 'klein' ? 0.25 : 0.15;
    else if (x === 10) g *= modus === 'klein' ? 0.5 : 0.35;
    else if (x === 20 || x === 11) g *= 0.6;
  }
  return g;
}

// mitKlein: Beim großen 1x1 kommen auch Aufgaben aus dem kleinen 1x1 vor (etwa jede vierte bis fünfte Aufgabe)
export function alleAufgaben(modus, { mitKlein = false } = {}) {
  const max = MODI[modus].max;
  const liste = [];
  for (let a = 1; a <= max; a++) {
    for (let b = 1; b <= max; b++) {
      // Das große 1x1 enthält sonst nur Aufgaben mit mindestens einer Zahl über 10
      if (modus === 'gross' && !mitKlein && a <= 10 && b <= 10) continue;
      const ausKlein = modus === 'gross' && a <= 10 && b <= 10;
      liste.push({ a, b, g: ausKlein ? grundgewicht(a, b, 'klein') : grundgewicht(a, b, modus) });
    }
  }
  return liste;
}

const schluessel = (a, b) => `${a}x${b}`;

export class Trainer {
  // gewichte: gespeicherte Zusatzgewichte für schwierige Aufgaben, wird verändert und gespeichert
  constructor(modus, gewichte = {}, optionen = {}) {
    this.modus = modus;
    this.aufgaben = alleAufgaben(modus, optionen);
    this.gewichte = gewichte;
    this.zuletzt = [];
    this.wiederholen = []; // { a, b, nach } nach = so viele Aufgaben noch warten
  }

  naechste() {
    for (const w of this.wiederholen) w.nach--;
    const faellig = this.wiederholen.findIndex((w) => w.nach <= 0);
    let auf;
    if (faellig >= 0) {
      auf = this.wiederholen.splice(faellig, 1)[0];
    } else {
      auf = this.zufall();
    }
    this.zuletzt.push(schluessel(auf.a, auf.b));
    if (this.zuletzt.length > 12) this.zuletzt.shift();
    return { a: auf.a, b: auf.b, ergebnis: auf.a * auf.b, wiederholung: faellig >= 0 };
  }

  zufall() {
    const letzte = this.zuletzt[this.zuletzt.length - 1];
    const kandidaten = this.aufgaben.filter((t) => {
      const k = schluessel(t.a, t.b);
      if (this.zuletzt.includes(k)) return false;
      // nicht direkt die Tauschaufgabe der letzten Aufgabe
      if (letzte === schluessel(t.b, t.a)) return false;
      return !this.wiederholen.some((w) => w.a === t.a && w.b === t.b);
    });
    const summe = kandidaten.reduce((s, t) => s + t.g * (this.gewichte[schluessel(t.a, t.b)] || 1), 0);
    let r = Math.random() * summe;
    for (const t of kandidaten) {
      r -= t.g * (this.gewichte[schluessel(t.a, t.b)] || 1);
      if (r <= 0) return t;
    }
    return kandidaten[kandidaten.length - 1] || this.aufgaben[0];
  }

  richtig(auf) {
    const k = schluessel(auf.a, auf.b);
    if (this.gewichte[k]) {
      this.gewichte[k] = Math.max(1, this.gewichte[k] * 0.8);
      if (this.gewichte[k] < 1.05) delete this.gewichte[k];
    }
  }

  falsch(auf) {
    const k = schluessel(auf.a, auf.b);
    this.gewichte[k] = Math.min(4, (this.gewichte[k] || 1) * 1.6);
    // nach 3 bis 5 anderen Aufgaben noch einmal
    if (!this.wiederholen.some((w) => w.a === auf.a && w.b === auf.b)) {
      this.wiederholen.push({ a: auf.a, b: auf.b, nach: 3 + Math.floor(Math.random() * 3) });
    }
  }
}
