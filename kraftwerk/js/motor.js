import { personen } from './personen.js';
import { daten } from './daten.js';
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (a) => {
  const b = [...a];
  for (let j = b.length - 1; j > 0; j--) {
    const i = Math.floor(Math.random() * (j + 1));
    [b[j], b[i]] = [b[i], b[j]];
  }
  return b;
};
export const zeit = {
  a: 'Konjunktiv I · Präsens',
  b: 'Konjunktiv I · Perfekt',
  c: 'Konjunktiv I · Futur I',
  d: 'Konjunktiv II · Gegenwart',
  e: 'Konjunktiv II · Vergangenheit',
  f: 'Konjunktiv I · Futur II',
};
export function formen(x, pass) {
  const { v, p, k, ki, prefix, sein } = x;
  const past = sein ? 'sei' : 'habe';
  return pass
    ? {
        a: ['werde', p],
        b: ['sei', p, 'worden'],
        c: ['werde', p, 'werden'],
        d: ['würde', p],
        e: ['wäre', p, 'worden'],
        f: ['werde', p, 'worden', 'sein'],
      }
    : {
        a: [ki, prefix].filter(Boolean),
        b: [past, p],
        c: ['werde', v],
        d: [k, prefix].filter(Boolean),
        e: [sein ? 'wäre' : 'hätte', p],
        f: ['werde', p, sein ? 'sein' : 'haben'],
      };
}
// Die Hilfsverben stammen aus derselben Form wie die Musterlösung.
function formationTip(x, pass, t, parts) {
  const voice = pass ? 'Passiv' : 'Aktiv';
  if (!pass && (t === 'a' || t === 'd')) {
    const stem =
      t === 'a'
        ? 'Bilde den Konjunktiv I aus dem Präsensstamm mit der Endung „-e“.'
        : 'Nutze den Präteritumstamm oder die Ersatzform („würde“ + Infinitiv).';
    return stem + (x.prefix ? ' Bei der einfachen Form steht „' + x.prefix + '“ am Satzende.' : '');
  }
  const pattern = parts.map((part, i) => {
    if (i === 1) return !pass && t === 'c' ? 'Infinitiv' : 'Partizip II';
    return '„' + part + '“';
  });
  return 'Bilde das ' + voice + ' in der dritten Person Singular (' + pattern.join(' + ') + ').';
}

const join = (...a) => a.flat().filter(Boolean).join(' ');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const modes = ['Indikativ', 'Konjunktiv I', 'Konjunktiv II'];
const examples = [
  [
    'Im Protokoll steht eine Beobachtung. „Am Ufer liegt ein rotes Boot.“',
    'Eine Feststellung wird als Tatsache dargestellt.',
  ],
  ['Die Lotsin berichtet, am Ufer liege ein rotes Boot.', 'Du gibst die Aussage der Lotsin wieder.'],
  ['Wenn das Boot größer wäre, könnten alle mitfahren.', 'Die Bedingung ist nur vorgestellt.'],
  ['„Auf dem Dach landet gerade ein Storch.“', 'Die Sprecherin beschreibt, was sie beobachtet.'],
  [
    'Der Hausmeister sagt, der Storch habe dort ein Nest gebaut.',
    'Der Bericht gibt die Worte einer anderen Person wieder.',
  ],
  ['Hätte ich doch mein Fernglas dabei!', 'Hier wird ein unerfüllter Wunsch ausgedrückt.'],
  [
    '„Gestern fiel im ganzen Viertel der Strom aus.“',
    'Auch über Vergangenes kann man eine Feststellung machen.',
  ],
  ['Laut Mia werde die Werkstatt bald wieder öffnen.', 'Die Aussage wird Mia zugeschrieben.'],
  ['Könntest du mir beim Starten des Generators helfen?', 'Die Bitte ist besonders höflich formuliert.'],
  ['„Das Wasser fließt durch die Turbine.“', 'Hier wird ein Vorgang beschrieben.'],
  [
    'Die Technikerin erklärt, das Ventil sei bereits geschlossen.',
    'Die Erklärung wird indirekt wiedergegeben.',
  ],
  ['Ohne den Akku wäre die Lampe längst erloschen.', 'Eine Alternative zur Vergangenheit wird vorgestellt.'],
];
export function pool(o, bonus = false) {
  const list = [];
  const add = (id, title, q) =>
    list.push({
      ...q,
      id: (bonus ? 'x-' : '') + id,
      title: (bonus ? '★ ' : '') + title,
      key: id + '-' + list.length,
    });
  if (!bonus && o.funktion)
    examples.forEach(([sentence, tip], j) =>
      add('modus', 'Funktionen erkennen', {
        prompt:
          'Lies den Satz und wähle den Modus der Aussage. Achte bei einem Bericht auf den Teil nach dem Komma.',
        sentence,
        tip,
        options: modes,
        answer: modes[j % 3],
      }),
    );
  if (!bonus) personen(o, zeit, add);
  for (const [index, x] of daten.entries()) {
    const { v, obj, rest, i, prefix } = x;
    const name = ['Mira', 'Jonas', 'Samira', 'Luis', 'Nora', 'Anton'][index % 6];
    const nominative = obj.replace(/^den /, 'der ');
    const subject = cap(nominative || name);
    const first = rest.match(
      /^(dem neuen Kapitän|der Wandergruppe|der Klasse|dem jüngsten Mitglied der Expedition|der Forscherin|den Gästen aus Wien|dem Finder der alten Münze|den Kindern)\b/,
    );
    const middle = first ? join(first[0], obj, rest.slice(first[0].length).trim()) : join(obj, rest);
    const original = join(name, i, middle, prefix);
    if (!bonus && o.ersatz && o.zwei && o.jetzt && o.aktiv) {
      const strong =
        (/[äöü]/.test(x.k) && !x.k.endsWith('te')) || ['bitten', 'bringen', 'denken'].includes(v);
      const answer = strong ? x.k + 'n' : 'würden ' + v;
      add('ersatz', 'Ersatzformen', {
        prompt:
          'Ergänze die indirekte Rede für „sie“ in der Mehrzahl. Verwende ' +
          (strong ? 'den einfachen Konjunktiv II.' : 'die würde-Form.'),
        sentence: 'Mira und Luis sagen, sie ___ ' + middle + (strong && prefix ? ' ' + prefix : '') + '.',
        v,
        answer,
        tip:
          '„Sie ' +
          v +
          '“ ist auch Indikativ. ' +
          (strong
            ? 'Setze die Pluralendung -n an ' + x.k + '.'
            : 'Auch der einfache Konjunktiv II gleicht dem Präteritum. Nutze würden + Infinitiv.'),
      });
    }
    for (const pass of [false, true]) {
      if (pass ? !obj || !o.passiv || (bonus && !o.komplex) : !o.aktiv) continue;
      const voice = pass ? 'Passiv' : 'Aktiv';
      const forms = formen(x, pass);
      const dativ = first;
      const mid = pass
        ? dativ
          ? join(dativ[0], 'von', name, rest.slice(dativ[0].length).trim())
          : join('von', name, rest)
        : middle;
      const start = pass ? subject : name;
      const render = ([first, ...last]) => join(start, first, mid, last);
      const source = pass ? join(subject, 'wird', mid, x.p) : original;
      for (const t of Object.keys(zeit)) {
        const one = 'abcf'.includes(t);
        if (one ? !o.eins : !o.zwei) continue;
        if (
          t === 'f' ? !(bonus && o.futur) : !o[{ a: 'jetzt', b: 'vor', c: 'nach', d: 'jetzt', e: 'vor' }[t]]
        )
          continue;
        if (bonus && t !== 'f' && !pass && !(o.transfer && obj && o.passiv && o.aktiv)) continue;
        const title = zeit[t] + ' · ' + voice;
        const answer = forms[t].join(' ');
        const alt = t === 'd' && !pass ? 'würde ' + v : null;
        const tip = formationTip(x, pass, t, forms[t]);
        const variants = {
          empfehlen: 'empfähle',
          helfen: 'hälfe',
          gewinnen: 'gewönne',
          verstehen: 'verstände',
          backen: 'backte',
          entwickeln: 'entwickle',
          verriegeln: 'verriegle',
          entschlüsseln: 'entschlüssle',
        };
        const variant =
          !pass && ((t === 'd' && !v.endsWith('eln')) || (t === 'a' && v.endsWith('eln')))
            ? variants[v]
            : null;
        const base = {
          v,
          answer,
          alt,
          variant,
          tip,
          full: render(forms[t]) + '.',
          altFull: alt && render(['würde', v]) + '.',
        };
        const id = t + (pass ? 'p' : 'a');
        const prompt =
          'Setze das Verb in den ' +
          zeit[t].replace(' · ', ' (') +
          '). Der Satz soll im ' +
          voice +
          ' stehen.' +
          (t === 'd' && !pass ? ' Du kannst auch die Form mit „würde“ verwenden.' : '');
        const sentence = source + '.';
        if (!bonus || t === 'f' || pass) add(id, title, { ...base, prompt, sentence });
        if (obj && o.aktiv && o.passiv && (bonus ? o.transfer : o.wechsel)) {
          const from = pass ? original : join(subject, 'wird', mid, x.p);
          add(id, title, {
            ...base,
            prompt:
              'Forme den Satz ins ' + voice + ' um. Verwende den ' + zeit[t].replace(' · ', ' (') + ').',
            sentence: from + '.',
            target: start + ' … ' + mid + ' …',
          });
        }
        if (one && o.rede && (!bonus || pass || t === 'f')) {
          const direct = {
            a: source,
            b: render([pass || x.sein ? 'ist' : 'hat', ...forms.b.slice(1)]),
            c: render(['wird', ...forms.c.slice(1)]),
            f: render(['wird', ...forms.f.slice(1)]),
          }[t];
          add(id, title, {
            ...base,
            prompt:
              'Gib die Aussage in indirekter Rede wieder. Verwende den ' +
              zeit[t].replace(' · ', ' (') +
              ') im ' +
              voice +
              '.',
            sentence: '„' + direct + '.“',
            target: 'Lea berichtet, ' + (pass ? nominative : name) + ' … ' + mid + ' …',
          });
        }
      }
    }
  }
  return list;
}

// Erst alle freigegebenen Formen berücksichtigen, danach Schwächen gewichten.
export function choose(list, s, adapt) {
  const ids = [...new Set(list.map((q) => q.id))];
  const unseen = ids.filter((id) => !s.round.includes(id));
  const weak = ids.filter((id) => s.errors[id] > 0 && !s.round.slice(-2).includes(id));
  const roll = Math.random();
  const next =
    !s.round.length && ids.includes('modus')
      ? 'modus'
      : unseen.length && s.round.length % 2 === 0
        ? pick(unseen)
        : adapt && weak.length && roll < 0.5
          ? pick(weak.flatMap((id) => Array(s.errors[id]).fill(id)))
          : pick(unseen.length ? unseen : ids.filter((id) => id !== s.round.at(-1))) || ids[0];
  const all = list.filter((q) => q.id === next);
  const fresh = all.filter((q) => !s.recent.includes(q.key) && !s.verbs.includes(q.v));
  const unused = all.filter((q) => !s.recent.includes(q.key));
  const candidates = fresh.length ? fresh : unused.length ? unused : all;
  const personal = candidates.filter((q) => q.personal);
  const q = { ...pick(personal.length && Math.random() < 0.28 ? personal : candidates) };
  if (q.id === 'ersatz') {
    const words = q.answer.split(' ');
    if (words.length > 1) q.sentence = q.sentence.slice(0, -1) + ' ___.';
  }
  if (!q.options && !q.target && q.full) {
    const type = s.round.length % 6;
    if ((type === 1 || type === 5) && q.answer.includes(' ')) {
      q.prompt =
        'Wähle die passenden Verbteile in der richtigen Reihenfolge aus. Bilde den ' +
        q.title.replace('★ ', '').replace(' · ', ' (').replace(' · ', ') im ') +
        '.';
      q.parts = shuffle(
        [...q.answer.split(' '), q.answer.includes('worden') ? 'geworden' : 'worden', 'habe', 'wäre'].filter(
          (w, j, a) => a.indexOf(w) === j,
        ),
      );
    } else if (type === 2 && !(q.id.endsWith('da') && q.answer.endsWith('te'))) {
      const other = shuffle([
        ...new Set(list.filter((a) => a.full && a.id !== q.id && a.answer !== q.answer).map((a) => a.title)),
      ]).slice(0, 3);
      if (other.length) {
        q.prompt = 'Bestimme die Verbform in Klammern.';
        q.sentence = q.full + '  (' + q.answer + ')';
        q.options = shuffle([q.title, ...other]);
        const verbForm = q.answer;
        q.answer = q.title;
        q.alt = null;
        q.variant = null;
        q.tip = 'Achte auf die Form „' + verbForm + '“. Welche Zeitform und welchen Modus erkennst du?';
      }
    } else if (type === 4 && q.answer.includes('worden')) {
      q.prompt =
        'Im Satz ist ein Verbteil falsch. Gib die vollständige, korrigierte Verbform ein. Gesucht ist der ' +
        q.title.replace('★ ', '').replace(' · ', ' (').replace(' · ', ') im ') +
        '.';
      q.sentence = q.full.replace(/\bworden\b/, 'geworden');
    }
  }
  return q;
}
export function correct(q, value) {
  const norm = (s) =>
    s
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[.!?]$/, '')
      .toLowerCase();
  return [q.answer, q.alt, q.variant].filter(Boolean).some((a) => norm(a) === norm(value));
}
