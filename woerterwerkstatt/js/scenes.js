// Inhalt der Wörterwerkstatt: Kapitel, Szenen, Merkzettel.
// Jede Szene hat ein Bild vorher und nachher (draw(false) / draw(true)).
// Im Satz steht das markierte Wort in [eckigen Klammern], Lücken im Auftrag als {}.
import * as A from './art.js';

const S = 1.5; // Größe der Figuren
const DS = 1.35; // Größe der Hunde
// Füße nie tiefer als 322, sonst wird das Namensschild unten abgeschnitten
const kid = (id, x, y, o = {}) => ({ k: id, x, y: Math.min(y, 322), s: S, svg: A.person(id, o), ref: id });
const dog = (kind, x, y, o = {}) => ({ k: kind, x, y, s: DS, svg: A.dog(kind, o), ref: kind });
const thing = (k, x, y, svg, o = {}) => ({ k, x, y, svg, ...o });
const say = (who, x, y, text = '', k = 'bubble') => ({ k, x: x + 24, y: y - 160, z: 999, svg: A.bubble(text), s: 1.15 });

// Antwortlisten
export const TEMPUS = ['Präsens', 'Präteritum', 'Perfekt', 'Futur I'];
export const PERSON = ['1. Person', '2. Person', '3. Person'];
export const NUMERUS = ['Singular', 'Plural'];
export const KASUS = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'];
export const GENUS = ['maskulin', 'feminin', 'neutrum'];
export const STEIG = ['steigerbar', 'nicht steigerbar'];
export const STUFE = ['Positiv', 'Komparativ', 'Superlativ'];
export const PRONART = ['Personalpronomen', 'Possessivpronomen', 'Demonstrativpronomen'];

export const HINTS = {
  Tempus: 'Präsens passiert jetzt (läuft). Präteritum ist ein Wort für Vergangenes (lief). Perfekt hat zwei Teile: haben oder sein und ein Partizip (ist gelaufen). Futur I: werden und die Grundform (wird laufen).',
  Person: '1. Person: ich, wir. 2. Person: du, ihr. 3. Person: er, sie, es, Namen und alles andere.',
  Numerus: 'Singular heißt eins, Plural heißt mehrere.',
  Kasus: 'Frag nach dem Wort: Wer oder was? Nominativ. Wessen? Genitiv. Wem? Dativ. Wen oder was? Akkusativ.',
  Genus: 'Stell das Wort mit Artikel in die Grundform: der Hund ist maskulin, die Katze feminin, das Pferd neutrum.',
  Steigerung: 'Probier „…er als“ aus. Klingt es sinnvoll, ist das Adjektiv steigerbar.',
  Stufe: 'Positiv: groß. Komparativ: größer als. Superlativ: am größten.',
  Pronomenart: 'Personalpronomen stehen für jemanden oder etwas (ich, sie, uns). Possessivpronomen sagen, wem etwas gehört (mein, sein, unser). Demonstrativpronomen zeigen auf etwas (dieser, diese, dieses).',
  Bezug: 'Lies noch einmal genau: Für wen oder was steht das Pronomen?',
};

const ask = {
  verb: (t, p, n) => [
    { label: 'Tempus', options: TEMPUS, answer: t },
    { label: 'Person', options: PERSON, answer: p },
    { label: 'Numerus', options: NUMERUS, answer: n },
  ],
  noun: (k, n, g) => [
    { label: 'Kasus', options: KASUS, answer: k },
    { label: 'Numerus', options: NUMERUS, answer: n },
    { label: 'Genus', options: GENUS, answer: g },
  ],
  adj: (steig, stufe) => [{ label: 'Steigerung', options: STEIG, answer: steig }, ...(stufe ? [{ label: 'Stufe', options: STUFE, answer: stufe }] : [])],
  pron: (art, ref, prompt) => [
    { label: 'Pronomenart', options: PRONART, answer: art },
    { label: 'Bezug', type: 'ref', prompt, answer: ref },
  ],
};

// Wald: Weg verläuft unten quer durchs Bild
const PATH_Y = 326;

// ---------------------------------------------------------------- Kapitel 1: Verben

const verben = [
  {
    id: 'v1',
    bg: 'wald',
    time: ['past', 'now'],
    sentence: 'Wir [liefen] durch den Wald.',
    ask: ask.verb('Präteritum', '1. Person', 'Plural'),
    task: 'Jetzt läuft nur Mia, und es passiert gerade.',
    gap: 'Mia {} durch den Wald.',
    answers: [['läuft']],
    hint: 'Präsens, 3. Person Singular: er läuft, sie läuft, Mia …',
    draw: (after) =>
      after
        ? [kid('mia', 320, PATH_Y, { pose: 'walk' })]
        : [kid('mia', 250, PATH_Y, { pose: 'walk' }), kid('ben', 330, PATH_Y + 2, { pose: 'walk' }), kid('lea', 410, PATH_Y, { pose: 'walk' }), say('mia', 250, PATH_Y)],
  },
  {
    id: 'v2',
    bg: 'wald',
    time: ['now', 'past'],
    sentence: 'Ben [springt] über den Bach.',
    ask: ask.verb('Präsens', '3. Person', 'Singular'),
    task: 'Jetzt springen Ben und Lea beide, und es ist gestern passiert.',
    gap: 'Ben und Lea {} über den Bach.',
    answers: [['sprangen']],
    hint: 'Präteritum von springen: ich sprang, wir …',
    draw: (after) => [
      thing('bach', 340, 334, A.brook(), { z: 0, s: 1.5 }),
      after ? kid('ben', 300, 316, { pose: 'jump' }) : kid('ben', 340, 316, { pose: 'jump' }),
      after ? kid('lea', 384, 318, { pose: 'jump' }) : kid('lea', 190, PATH_Y),
    ],
  },
  {
    id: 'v3',
    bg: 'wald',
    time: ['now', 'future'],
    sentence: 'Ich [sammle] Tannenzapfen.',
    ask: ask.verb('Präsens', '1. Person', 'Singular'),
    task: 'Morgen sammeln alle drei zusammen. Mia erzählt das schon heute.',
    gap: 'Wir {} Tannenzapfen {}.',
    answers: [['werden'], ['sammeln']],
    hint: 'Futur I hat zwei Teile: eine Form von werden und am Ende die Grundform des Verbs.',
    draw: (after) => [
      kid('mia', after ? 250 : 320, PATH_Y, { hold: 'basket', n: 2 }),
      say('mia', after ? 250 : 320, PATH_Y),
      ...(after ? [kid('ben', 330, PATH_Y + 2, { hold: 'basket', n: 3 }), kid('lea', 410, PATH_Y, { hold: 'basket', n: 4 })] : []),
      thing('z1', 470, 300, A.pinecone()),
      thing('z2', 186, 306, A.pinecone()),
    ],
  },
  {
    id: 'v4',
    bg: 'wald',
    time: ['perfect', 'now'],
    sentence: 'Lea [hat] einen Pilz [gefunden].',
    ask: ask.verb('Perfekt', '3. Person', 'Singular'),
    task: 'Jetzt erzählt Lea selbst, und es passiert gerade.',
    gap: 'Ich {} einen Pilz.',
    answers: [['finde']],
    hint: 'Präsens, 1. Person Singular: ich laufe, ich springe, ich …',
    draw: (after) => [kid('lea', 330, PATH_Y, { hold: 'mushroom' }), ...(after ? [say('lea', 330, PATH_Y)] : []), thing('pilz', 440, 306, A.mushroomBig())],
  },
  {
    id: 'v5',
    bg: 'wald',
    time: ['now', 'past'],
    sentence: 'Du [kletterst] auf den Baumstamm.',
    ask: ask.verb('Präsens', '2. Person', 'Singular'),
    task: 'Gestern kletterten Ben und Mia hinauf. Lea erzählt es den beiden und spricht sie direkt an.',
    gap: 'Ihr {} auf den Baumstamm.',
    answers: [['klettertet']],
    hint: 'Präteritum, 2. Person Plural: ihr spieltet, ihr wandertet … Bei klettern: ihr …',
    draw: (after) => [
      thing('stamm', 390, 340, A.log(), { z: 0, s: 1.3 }),
      ...(after
        ? [kid('lea', 170, PATH_Y), say('lea', 170, PATH_Y), kid('ben', 355, 320), kid('mia', 430, 320)]
        : [kid('mia', 170, PATH_Y), say('mia', 170, PATH_Y), kid('lea', 395, 320)]),
    ],
  },
];

// ---------------------------------------------------------------- Kapitel 2: Substantive

const DOG_Y = 318;
const substantive = [
  {
    id: 's1',
    bg: 'wiese',
    time: ['past', 'past'],
    sentence: 'Wir gingen mit den [Hunden] spazieren.',
    ask: ask.noun('Dativ', 'Plural', 'maskulin'),
    task: 'Jetzt ist nur noch ein Hund dabei.',
    gap: 'Wir gingen mit {} {} spazieren.',
    answers: [['dem'], ['Hund']],
    hint: 'Der Kasus bleibt Dativ (mit wem?), nur der Numerus wird Singular: der Hund, dem …',
    draw: (after) => [
      kid('mia', 180, 320, { pose: 'walk' }),
      kid('ben', 250, 322, { pose: 'walk' }),
      say('mia', 180, 320),
      dog('bruno', 350, DOG_Y, { run: true }),
      ...(after ? [] : [dog('flocke', 440, DOG_Y + 4, { run: true }), dog('pepper', 530, DOG_Y, { run: true })]),
    ],
  },
  {
    id: 's2',
    bg: 'wiese',
    time: ['now', 'now'],
    sentence: 'Der Hund jagt den [Ball].',
    ask: ask.noun('Akkusativ', 'Singular', 'maskulin'),
    task: 'Jetzt liegen drei Bälle auf der Wiese, und der Hund jagt sie alle.',
    gap: 'Der Hund jagt {} {}.',
    answers: [['die'], ['Bälle']],
    hint: 'Wen oder was jagt der Hund? Das bleibt Akkusativ. Im Plural heißt es die … und der Ball bekommt Umlaut.',
    draw: (after) => [
      dog('bruno', 220, DOG_Y, { run: true }),
      thing('ball1', 360, 322, A.ball('#e2574c'), { s: 1.9 }),
      ...(after ? [thing('ball2', 440, 312, A.ball('#3f78c9'), { s: 1.9 }), thing('ball3', 520, 326, A.ball('#efb23b'), { s: 1.9 })] : []),
    ],
  },
  {
    id: 's3',
    bg: 'wiese',
    time: ['now', 'now'],
    sentence: 'Die [Katze] sitzt auf dem Zaun.',
    ask: ask.noun('Nominativ', 'Singular', 'feminin'),
    task: 'Jetzt sitzen zwei Katzen auf dem Zaun.',
    gap: '{} {} sitzen auf dem Zaun.',
    answers: [['Die'], ['Katzen']],
    hint: 'Wer oder was sitzt? Nominativ. Im Plural: die Katzen. Am Satzanfang großschreiben.',
    draw: (after) => [
      thing('katze1', after ? 380 : 420, 238, A.cat('#e39a4a'), { s: 1.6 }),
      ...(after ? [thing('katze2', 480, 238, A.cat('#8d8a86', { dark: '#6c6965' }), { s: 1.6 })] : []),
      kid('lea', 200, 326, { arm: 'point' }),
    ],
  },
  {
    id: 's4',
    bg: 'wiese',
    time: ['now', 'now'],
    sentence: 'Ben gibt dem [Pferd] einen Apfel.',
    ask: ask.noun('Dativ', 'Singular', 'neutrum'),
    task: 'Jetzt stehen zwei Pferde da, und beide bekommen einen Apfel.',
    gap: 'Ben gibt {} {} einen Apfel.',
    answers: [['den'], ['Pferden']],
    hint: 'Wem gibt Ben einen Apfel? Dativ Plural: den … Im Dativ Plural hängt fast immer ein -n am Wort.',
    draw: (after) => [
      kid('ben', 200, 324, { hold: 'apple' }),
      thing('pferd1', 350, 322, A.horse('#9c6a45'), { s: 1.4 }),
      ...(after ? [thing('pferd2', 500, 318, A.horse('#d8c3a5', { mane: '#8a6a4a', shade: '#bfa784' }), { s: 1.4 })] : []),
    ],
  },
  {
    id: 's5',
    bg: 'wiese',
    time: ['now', 'now'],
    sentence: 'Das Halsband des [Hundes] ist rot.',
    ask: ask.noun('Genitiv', 'Singular', 'maskulin'),
    task: 'Jetzt tragen alle drei Hunde rote Halsbänder.',
    gap: 'Die Halsbänder {} {} sind rot.',
    answers: [['der'], ['Hunde']],
    hint: 'Wessen Halsbänder? Das bleibt Genitiv. Im Plural heißt es der …',
    draw: (after) => [
      dog('bruno', 230, DOG_Y, { collar: '#d6483d' }),
      ...(after ? [dog('flocke', 350, DOG_Y + 4, { collar: '#d6483d' }), dog('pepper', 470, DOG_Y, { collar: '#d6483d' })] : []),
      kid('mia', 560, 324),
    ],
  },
];

// ---------------------------------------------------------------- Kapitel 3: Adjektive

const TOWER_BASE = 300;
const TOWERS = { rot: 190, blau: 320, gruen: 450 };
function tower(color, floors, label) {
  const x = TOWERS[color];
  const list = [];
  for (let i = 0; i < floors; i++) list.push(thing(`${color}-f${i}`, x, TOWER_BASE - i * A.FLOOR_H, A.towerFloor(i), { z: 200 + i }));
  list.push(thing(`${color}-top`, x, TOWER_BASE - floors * A.FLOOR_H, A.towerTop(color), { z: 260 }));
  if (label) list.push(thing(`${color}-sign`, x, 340, A.sign(label), { z: 400 }));
  return list;
}

export const TOWER_FORMS = ['hoch', 'höher', 'am höchsten'];

const adjektive = [
  {
    id: 'a1',
    bg: 'burg',
    time: [null, null],
    sentence: 'Der blaue Turm ist [höher] als der rote.',
    ask: ask.adj('steigerbar', 'Komparativ'),
    kind: 'towers',
    task: 'Lea hat drei Türme gebaut. Ordne jedem Turm eine passende Form von „hoch“ zu.',
    towers: { rot: 'hoch', blau: 'höher', gruen: 'am höchsten' },
    result: 'Der rote Turm ist hoch, der blaue ist höher, der grüne ist am höchsten.',
    hint: 'Der kleinste Turm ist hoch, der mittlere höher, der größte am höchsten.',
    draw: (after) => [
      ...tower('rot', 3, after && 'hoch'),
      ...tower('blau', 5, after && 'höher'),
      ...tower('gruen', 7, after && 'am höchsten'),
      kid('lea', 560, 330, { arm: 'point' }),
    ],
  },
  {
    id: 'a2',
    bg: 'burg',
    time: [null, null],
    sentence: 'Der grüne Turm ist [am höchsten].',
    ask: ask.adj('steigerbar', 'Superlativ'),
    kind: 'build',
    task: 'Bau den roten Turm weiter, bis er höher ist als der grüne. Schreib dann den Vergleich.',
    gap: 'Der rote Turm ist {} als der grüne.',
    answers: [['höher']],
    build: { min: 3, max: 10, need: 8 },
    hint: 'Für einen Vergleich mit „als“ brauchst du den Komparativ.',
    draw: (after, extra) => [...tower('rot', extra?.floors ?? (after ? 8 : 3)), ...tower('blau', 5), ...tower('gruen', 7), kid('ben', 560, 330, { arm: 'up' })],
  },
  {
    id: 'a3',
    bg: 'burg',
    time: [null, null],
    sentence: 'Vor den Kindern steht ein [hölzernes] Burgtor.',
    ask: ask.adj('nicht steigerbar'),
    kind: 'sort',
    task: 'Das Tor öffnet sich, wenn ihr richtig sortiert. Welche Adjektive kann man steigern?',
    sort: { steigerbar: ['alt', 'schwer', 'schön', 'groß'], 'nicht steigerbar': ['golden', 'quadratisch', 'dreieckig', 'eisern'] },
    result: 'Das Tor ist offen.',
    hint: 'Probier es aus: älter als, schwerer als … Klingt „goldener als“ sinnvoll?',
    draw: (after) => [thing('tor', 320, 276, A.gate(after), { s: 1.25, z: 100 }), kid('mia', 160, 330), kid('ben', 230, 332), kid('lea', 480, 330, { arm: after ? 'up' : null })],
  },
  {
    id: 'a4',
    bg: 'burg',
    time: [null, null],
    sentence: 'Mia wirft [gut].',
    ask: ask.adj('steigerbar', 'Positiv'),
    task: 'Ben trifft näher an die Mitte als Mia. Lea trifft genau in die Mitte.',
    gap: 'Ben wirft {} als Mia. Lea wirft am {}.',
    answers: [['besser'], ['besten']],
    hint: 'Gut ist unregelmäßig: gut, besser, am besten.',
    draw: (after) => [
      thing('scheibe', 520, 318, A.target(), { s: 1.3, z: 100 }),
      thing('wurf-mia', 545, 218, A.dot('#e1604f'), { z: 500 }),
      ...(after ? [thing('wurf-ben', 508, 226, A.dot('#2e8c80'), { z: 500 }), thing('wurf-lea', 520, 237, A.dot('#efb23b'), { z: 500 })] : []),
      kid('mia', 150, 330, { pose: after ? 'stand' : 'throw' }),
      kid('ben', 230, 332, { pose: after ? 'throw' : 'stand' }),
      kid('lea', 310, 330, { pose: after ? 'cheer' : 'stand' }),
    ],
  },
  {
    id: 'a5',
    bg: 'burg',
    time: [null, null],
    sentence: 'Ben hat einen [großen] Rucksack.',
    ask: ask.adj('steigerbar', 'Positiv'),
    task: 'Leas Rucksack ist noch größer als der von Ben.',
    gap: 'Lea hat einen noch {} Rucksack.',
    answers: [['größeren']],
    hint: 'Komparativ von groß ist größer. Vor einem Substantiv bekommt er eine Endung: einen größer… Rucksack.',
    draw: (after) => [kid('ben', after ? 260 : 320, 330, { pack: 1.15 }), ...(after ? [kid('lea', 380, 330, { pack: 1.6 })] : [])],
  },
];

// ---------------------------------------------------------------- Kapitel 4: Pronomen

const pronomen = [
  {
    id: 'p1',
    bg: 'zimmer',
    time: [null, null],
    sentence: 'Mia findet eine Karte. [Sie] ist sehr alt.',
    ask: ask.pron('Personalpronomen', 'karte', 'Tippe im Bild an, wofür „Sie“ steht.'),
    task: 'Statt der Karte findet Mia jetzt einen alten Brief.',
    gap: 'Mia findet einen Brief. {} ist sehr alt.',
    answers: [['Er']],
    hint: 'der Brief → er. Am Satzanfang großschreiben.',
    draw: (after) => [
      thing('tisch', 360, 300, A.table(), { z: 100 }),
      after ? thing('brief', 370, 248, A.letter(), { s: 1.3, z: 120, ref: 'brief' }) : thing('karte', 370, 248, A.mapSvg(), { s: 1.4, z: 120, ref: 'karte' }),
      kid('mia', 230, 330, { arm: 'point' }),
      kid('ben', 520, 332),
    ],
  },
  {
    id: 'p2',
    bg: 'zimmer',
    time: [null, null],
    sentence: 'Ben zeigt Lea [seinen] Kompass.',
    ask: ask.pron('Possessivpronomen', 'ben', 'Tippe im Bild an, wem der Kompass gehört.'),
    task: 'Jetzt hat Lea einen eigenen Kompass und zeigt ihn Ben.',
    gap: 'Lea zeigt Ben {} Kompass.',
    answers: [['ihren']],
    hint: 'Er gehört Lea: ihr… Kompass. Wen oder was zeigt sie? Akkusativ, also mit -en.',
    draw: (after) => [kid('ben', 250, 330, after ? {} : { hold: 'compass' }), kid('lea', 400, 330, after ? { hold: 'compass' } : {}), kid('mia', 540, 332)],
  },
  {
    id: 'p3',
    bg: 'zimmer',
    time: [null, null],
    sentence: '[Dieser] Schlüssel passt nicht.',
    ask: ask.pron('Demonstrativpronomen', 'schluessel', 'Tippe im Bild an, auf was „Dieser“ zeigt.'),
    task: 'Jetzt zeigt Lea auf die große Truhe daneben.',
    gap: '{} Truhe ist zu schwer.',
    answers: [['Diese']],
    hint: 'die Truhe → diese Truhe. Am Satzanfang großschreiben.',
    draw: (after) => [
      thing('truhe1', 330, 318, A.chest(false, { lock: true }), { s: 1.2, z: 100 }),
      thing('schluessel', 360, 290, A.key(), { s: 1.4, z: 140, ref: 'schluessel' }),
      thing('truhe2', 480, 322, A.chest(false), { s: 1.6, z: 110, ref: 'truhe' }),
      ...(after ? [thing('pfeil', 480, 238, A.arrow(), { z: 600 })] : [thing('pfeil', 360, 262, A.arrow(), { z: 600 })]),
      kid('lea', 190, 330, { arm: 'point' }),
    ],
  },
  {
    id: 'p4',
    bg: 'zimmer',
    time: [null, null],
    sentence: 'Lea ruft: „Wartet auf [mich]!“',
    ask: ask.pron('Personalpronomen', 'lea', 'Tippe im Bild an, wer mit „mich“ gemeint ist.'),
    task: 'Jetzt sind Lea und Mia zurückgeblieben und rufen zusammen.',
    gap: 'Wartet auf {}!',
    answers: [['uns']],
    hint: 'Lea und Mia sprechen von sich selbst: wir. Auf wen? Auf …',
    draw: (after) => [
      kid('lea', 170, 330, { arm: 'up' }),
      say('lea', 170, 330, 'Wartet!'),
      ...(after ? [kid('mia', 250, 332, { arm: 'up' }), kid('ben', 500, 330, { pose: 'walk' })] : [kid('mia', 440, 332, { pose: 'walk' }), kid('ben', 510, 330, { pose: 'walk' })]),
    ],
  },
  {
    id: 'p5',
    bg: 'zimmer',
    time: [null, null],
    sentence: '„Das ist [unser] Schatz!“, rufen die Kinder.',
    ask: ask.pron('Possessivpronomen', ['mia', 'ben', 'lea'], 'Tippe im Bild an, wem der Schatz gehört.'),
    task: 'Jetzt sagt Mia es ganz allein.',
    gap: '„Das ist {} Schatz!“',
    answers: [['mein']],
    hint: 'Mia spricht nur von sich: ich. Mir gehört … Schatz.',
    draw: (after) => [
      thing('schatz', 470, 322, A.chest(true), { s: 1.6, z: 100 }),
      kid('mia', after ? 300 : 180, 330, { pose: 'cheer' }),
      say('mia', after ? 300 : 180, 330),
      ...(after ? [] : [kid('ben', 260, 332, { pose: 'cheer' }), kid('lea', 340, 330, { pose: 'cheer' })]),
    ],
  },
];

// ---------------------------------------------------------------- Kapitel 5: Burgfest

const fest = [
  {
    id: 'f1',
    bg: 'fest',
    time: ['past', 'now'],
    sentence: 'Gestern [trugen] die Kinder Laternen.',
    ask: ask.verb('Präteritum', '3. Person', 'Plural'),
    task: 'Heute trägt nur Ben eine Laterne.',
    gap: 'Heute {} Ben eine {}.',
    answers: [['trägt'], ['Laterne']],
    hint: 'Präsens, 3. Person Singular von tragen: er trägt. Und nur eine Laterne: Singular.',
    draw: (after) => (after ? [kid('ben', 320, 330, { hold: 'lantern' })] : [kid('mia', 230, 330, { hold: 'lantern' }), kid('ben', 320, 332, { hold: 'lantern' }), kid('lea', 410, 330, { hold: 'lantern' })]),
  },
  {
    id: 'f2',
    bg: 'fest',
    time: ['now', 'now'],
    sentence: 'Bruno bellt [lauter] als Flocke.',
    ask: ask.adj('steigerbar', 'Komparativ'),
    task: 'Pepper kommt dazu. Bruno bellt von allen drei Hunden am lautesten.',
    gap: 'Bruno bellt am {}.',
    answers: [['lautesten']],
    hint: 'Superlativ: am …sten. laut, lauter, am …',
    draw: (after) => [
      dog('bruno', 230, 320, { bark: after ? 3 : 2 }),
      dog('flocke', 360, 324, { bark: 1 }),
      ...(after ? [dog('pepper', 480, 320)] : []),
    ],
  },
  {
    id: 'f3',
    bg: 'fest',
    time: ['now', 'now'],
    sentence: 'Mia schenkt [ihrer] Oma ein Foto.',
    ask: ask.pron('Possessivpronomen', 'mia', 'Tippe im Bild an, wessen Oma gemeint ist.'),
    task: 'Ben und Mia sind Geschwister. Jetzt schenkt Ben der Oma auch ein Foto.',
    gap: 'Ben schenkt {} Oma ein Foto.',
    answers: [['seiner']],
    hint: 'Die Oma gehört zu Ben: sein… Oma. Wem? Dativ, also mit -er.',
    draw: (after) => [
      kid('oma', 460, 330),
      kid('mia', after ? 190 : 370, 330, after ? {} : { hold: 'photo' }),
      kid('ben', after ? 370 : 230, 332, after ? { hold: 'photo' } : {}),
    ],
  },
  {
    id: 'f4',
    bg: 'fest',
    time: ['now', 'now'],
    sentence: 'Die Oma umarmt das [Kind].',
    ask: ask.noun('Akkusativ', 'Singular', 'neutrum'),
    task: 'Jetzt umarmt die Oma alle drei Kinder.',
    gap: 'Die Oma umarmt {} {}.',
    answers: [['die'], ['Kinder']],
    hint: 'Wen umarmt die Oma? Akkusativ Plural: die … Kind wird im Plural zu Kinder.',
    draw: (after) => [
      kid('oma', 320, 330, { pose: 'hug' }),
      kid('mia', 260, 336),
      ...(after ? [kid('ben', 380, 336), kid('lea', 440, 334)] : []),
    ],
  },
];

export const CHAPTERS = [
  { id: 'verben', title: 'Verben', place: 'Im Wald', text: 'Tempus, Person und Numerus bestimmen und Verben passend verändern.', scenes: verben },
  { id: 'substantive', title: 'Substantive', place: 'Auf der Wiese', text: 'Kasus, Numerus und Genus bestimmen und Substantive umformen.', scenes: substantive },
  { id: 'adjektive', title: 'Adjektive', place: 'Im Burghof', text: 'Herausfinden, ob sich ein Adjektiv steigern lässt, und vergleichen.', scenes: adjektive },
  { id: 'pronomen', title: 'Pronomen', place: 'Im Burgzimmer', text: 'Pronomenarten erkennen und herausfinden, wofür ein Pronomen steht.', scenes: pronomen },
  { id: 'fest', title: 'Das Burgfest', place: 'Am Abend', text: 'Alles gemischt: Zum Schluss feiern alle zusammen.', scenes: fest },
];

export const SCENES = CHAPTERS.flatMap((c, ci) => c.scenes.map((s, si) => Object.assign(s, { chapter: c, ci, si })));
export const sceneById = (id) => SCENES.find((s) => s.id === id);

// Satz nach der Veränderung
export function resultSentence(s) {
  if (s.result) return s.result;
  let i = 0;
  return s.gap.replace(/\{\}/g, () => s.answers[i++][0]);
}

export const MERKZETTEL = {
  verben: [
    ['Tempus (Zeitform)', 'Präsens: Mia läuft. Präteritum: Mia lief. Perfekt: Mia ist gelaufen. Futur I: Mia wird laufen.'],
    ['Person', '1. Person: ich, wir. 2. Person: du, ihr. 3. Person: er, sie, es, sie (Plural) und Namen.'],
    ['Numerus (Anzahl)', 'Singular: eine Person oder Sache. Plural: mehrere.'],
    ['Tipp', 'Das Verb richtet sich nach dem Subjekt: ich laufe, du läufst, Mia läuft, wir laufen, ihr lauft, sie laufen.'],
  ],
  substantive: [
    ['Kasus (Fall)', 'Nominativ: Wer oder was? Genitiv: Wessen? Dativ: Wem? Akkusativ: Wen oder was?'],
    ['Numerus (Anzahl)', 'Singular: der Hund. Plural: die Hunde.'],
    ['Genus (Geschlecht)', 'Am Artikel im Nominativ Singular: der Hund (maskulin), die Katze (feminin), das Pferd (neutrum).'],
    ['Der Hund in allen Fällen', 'der Hund, des Hundes, dem Hund, den Hund. Plural: die Hunde, der Hunde, den Hunden, die Hunde.'],
  ],
  adjektive: [
    ['Steigerung', 'Positiv: hoch. Komparativ: höher als. Superlativ: am höchsten.'],
    ['Unregelmäßig', 'gut, besser, am besten. viel, mehr, am meisten. gern, lieber, am liebsten.'],
    ['Nicht steigerbar', 'Manche Adjektive kann man nicht steigern, zum Beispiel golden, hölzern, quadratisch, dreieckig. Etwas ist nicht „goldener“ als golden.'],
    ['Vor einem Substantiv', 'Auch gesteigerte Adjektive bekommen eine Endung: ein größerer Turm, einen größeren Turm.'],
  ],
  pronomen: [
    ['Personalpronomen', 'Stehen für jemanden oder etwas: ich, du, er, sie, es, wir, ihr, sie. Auch mich, mir, uns, ihn.'],
    ['Possessivpronomen', 'Zeigen, wem etwas gehört: mein, dein, sein, ihr, unser, euer. Mit Endung: meinen, ihrer, seiner.'],
    ['Demonstrativpronomen', 'Zeigen auf etwas Bestimmtes: dieser, diese, dieses, jener.'],
    ['Bezug', 'Ein Pronomen steht für ein Wort, das meist schon vorher genannt wurde. Prüfe: Passt das Genus? die Karte → sie, der Brief → er.'],
  ],
};
MERKZETTEL.fest = [...MERKZETTEL.verben.slice(0, 1), ...MERKZETTEL.substantive.slice(0, 1), ...MERKZETTEL.adjektive.slice(0, 1), ...MERKZETTEL.pronomen.slice(0, 2)];

// Titelbild der Startseite
export const HERO = {
  bg: 'wald',
  time: null,
  actors: [
    kid('mia', 220, PATH_Y, { pose: 'walk' }),
    kid('ben', 300, PATH_Y + 2, { pose: 'walk', pack: 1 }),
    kid('lea', 380, PATH_Y, { pose: 'walk', hold: 'basket', n: 3 }),
    dog('bruno', 480, PATH_Y + 2, { run: true }),
  ],
};
