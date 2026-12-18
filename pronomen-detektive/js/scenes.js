// Der Fall: 24 Hinweise in 5 Kapiteln. Hier lassen sich alle Texte ändern.
// text: Satz mit dem markierten Pronomen in [eckigen Klammern]
// art: richtige Pronomenart   ref: was man im Bild antippen muss (oder null)
// fall: Fall des Pronomens    probe: Maskulinprobe, ersetzte Wortgruppe in [ ] (erstes Wort = Artikel)
// gap / options / answer: Schritt 2, Lücke mit {}   card: Eintrag in der Fallakte   feature: Täter-Merkmal
import { person, dog, bubble } from './art.js';
import { adult, magpie, vitrine, footprints, easel, stall, feather, flowerbed, thread, shrub, tree, nest, kammer, box, glassesCase, hookKey, exitDoor, lupeMark, SUSPECTS, paintedMan } from './world.js';

export const ARTEN = ['Personalpronomen', 'Possessivpronomen', 'Reflexivpronomen', 'Relativpronomen', 'Interrogativpronomen', 'Indefinitpronomen', 'Demonstrativpronomen'];
export const FAELLE = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'];
export const ARTIKEL = { der: 'Nominativ', des: 'Genitiv', dem: 'Dativ', den: 'Akkusativ' };

// Tipp, wenn eine falsche Art gewählt wurde: erklärt die gewählte Art, verrät die richtige nicht
export const HINT_ART = {
  Personalpronomen: 'Ein Personalpronomen steht für eine Person oder Sache (ich, du, er, sie, es, ihm, ihn …). Steht das Wort hier für jemanden?',
  Possessivpronomen: 'Ein Possessivpronomen zeigt, wem etwas gehört (mein, sein, ihr, unser …). Gehört hier jemandem etwas?',
  Reflexivpronomen: 'Ein Reflexivpronomen zeigt auf das Subjekt zurück (mich, dich, sich …). Ist hier dieselbe Person gemeint wie das Subjekt?',
  Relativpronomen: 'Ein Relativpronomen leitet einen Nebensatz ein, meist direkt nach einem Komma, und bezieht sich auf ein Nomen davor. Ist das hier so?',
  Interrogativpronomen: 'Mit einem Interrogativpronomen fragt man (wer, was, wem, wen, wessen). Wird hier gefragt?',
  Indefinitpronomen: 'Ein Indefinitpronomen bleibt unbestimmt (jemand, niemand, etwas, alle). Bleibt hier offen, wer gemeint ist?',
  Demonstrativpronomen: 'Ein Demonstrativpronomen zeigt auf etwas Bestimmtes, fast wie mit dem Finger (dieser, diese, dieses). Wird hier auf etwas gezeigt?',
};

export const HINT_REF = {
  Personalpronomen: 'Für wen oder was steht das Pronomen? Lies den Satz davor noch einmal.',
  Possessivpronomen: 'Wem gehört das? Diese Person tippst du an.',
  Reflexivpronomen: 'Das Reflexivpronomen zeigt auf das Subjekt zurück: Wer tut hier etwas?',
  Relativpronomen: 'Das Relativpronomen bezieht sich auf das Nomen direkt vor dem Komma.',
  Demonstrativpronomen: 'Worauf wird gezeigt? Tippe genau das an.',
};

export const REF_NAMES = {
  vitrine: 'die Vitrine', berg: 'Frau Berg', falk: 'Herrn Falk', lind: 'Frau Lind', kaya: 'Herrn Kaya', brandt: 'Frau Brandt', okafor: 'Frau Okafor', voss: 'Herrn Voss',
  mia: 'Mia', ben: 'Ben', lea: 'Lea', bruno: 'Bruno', elster: 'die Elster', bild: 'das Bild', mann: 'den Mann auf dem Bild', stand: 'den Stand', kiosk: 'den Zeitungsstand', baum: 'den Baum', beet: 'das Beet',
  busch: 'den Busch', schluessel: 'den Schlüssel', kammer: 'die Kammer', schachtel: 'die Schachtel', tuer: 'die Tür', spur: 'die Spur',
};

// ---------------------------------------------------------------- Bausteine fürs Bild

const K = 1.45;
const A = 1.4;
const kid = (id, x, y = 322, o = {}) => ({ k: id, x, y: Math.min(y, 322), s: K, ref: id, svg: person(id, o) });
const grown = (id, x, y = 318, o = {}) => ({ k: id, x, y, s: o.s || A, ref: o.noref ? null : id, svg: adult(id, o) });
const thing = (k, svg, x, y, s = 1, extra = {}) => ({ k, x, y, s, svg, ...extra });
const bruno = (x, y = 334, o = {}) => thing('bruno', dog('bruno', o), x, y, 1.3, { ref: 'bruno' });
const say = (x, y, text, k = 'say') => ({ k, x: x + 34, y, s: 1.08, z: 990, svg: bubble(text, { left: true }) });
const mark = (x, y, r = 26, k = 'mark') => ({ k, x, y, s: 1, z: 1000, svg: lupeMark(r) });
const trio = (xs, o = {}) => ['mia', 'ben', 'lea'].map((id, i) => kid(id, xs[i], 322, o[id] || {}));
// Verdächtige im Hintergrund, klein und ohne Antippen
const crowd = (xs, y = 238, s = 0.95) => SUSPECTS.map((id, i) => grown(id, xs[i], y, { s, noref: true, tag: false }));

// ---------------------------------------------------------------- Kapitel

export const CHAPTERS = [
  { id: 'tatort', title: 'Der Tatort', place: 'Im Museum', arten: 'Personal- und Possessivpronomen', text: 'Der goldene Kompass ist weg. Sieh dir den Tatort genau an.' },
  { id: 'zeugen', title: 'Die Zeugen', place: 'Auf dem Marktplatz', arten: 'Interrogativ- und Demonstrativpronomen', text: 'Wer hat heute früh etwas gesehen? Frag die Leute auf dem Markt.' },
  { id: 'spur', title: 'Die Spur', place: 'Im Park', arten: 'Reflexiv- und Indefinitpronomen', text: 'Die Spur führt in den Park. Was hat die Elster damit zu tun?' },
  { id: 'turm', title: 'Die Verdächtigen', place: 'Im Uhrturm', arten: 'Relativpronomen', text: 'Im Uhrturm gibt es eine verschlossene Kammer.' },
  { id: 'aufloesung', title: 'Die Auflösung', place: 'Abends im Museum', arten: 'alle Pronomenarten', text: 'Alle Verdächtigen kommen ins Museum. Jetzt wird der Fall gelöst.' },
];

const C = [
  // ---------------- Kapitel 1: Tatort
  [
    {
      id: 'h1', bg: 'museum',
      text: 'Frau Berg zeigt auf die Vitrine. [Sie] ist seit heute Morgen leer.',
      art: 'Personalpronomen', ref: 'vitrine', fall: 'Nominativ',
      probe: '[Der Schrank] ist seit heute Morgen leer.',
      gap: 'Gestern lag der goldene Kompass noch darin. Heute ist {} verschwunden.', options: ['er', 'sie', 'es', 'ihn'], answer: 'er',
      why: 'Gemeint ist „der Kompass“. Maskulinprobe: Der Kompass ist verschwunden. Also Nominativ maskulin: er.',
      card: 'Der goldene Kompass ist aus der Vitrine verschwunden.',
      draw: (after) => [...trio([60, 108, 156]), grown('berg', 238, 318, { arm: 'point' }), thing('vitrine', vitrine(), 335, 300, 1.35, { ref: 'vitrine' }), grown('falk', 462), bruno(548), after && mark(335, 175, 34)],
    },
    {
      id: 'h2', bg: 'museum',
      text: 'Herr Falk hat in der Nacht [seinen] Rundgang gemacht.',
      art: 'Possessivpronomen', ref: 'falk', fall: 'Akkusativ',
      probe: 'Herr Falk hat in der Nacht [den Rundgang] gemacht.',
      gap: 'Dabei hatte er {} Taschenlampe in der Hand.', options: ['seine', 'ihre', 'sich', 'ihn'], answer: 'seine',
      why: 'Die Taschenlampe gehört Herrn Falk, also einem Mann: seine Taschenlampe.',
      card: 'Um zehn Uhr abends lag der Kompass noch in der Vitrine.',
      draw: (after) => [...trio([60, 108, 156]), grown('berg', 238), thing('vitrine', vitrine(), 335, 300, 1.35, { ref: 'vitrine' }), grown('falk', 452, 318, { hold: 'flashlight' }), bruno(548), after && say(452, 116, 'Um zehn war er noch da.')],
    },
    {
      id: 'h3', bg: 'museum',
      text: 'Mia ruft Ben. Sie zeigt [ihm] die Spur auf dem Boden.',
      art: 'Personalpronomen', ref: 'ben', fall: 'Dativ',
      probe: 'Sie zeigt [dem Jungen] die Spur auf dem Boden.',
      gap: 'Ben kniet sich hin und betrachtet {} genau.', options: ['sie', 'ihr', 'ihn', 'es'], answer: 'sie',
      why: '„Die Spur“ ist feminin. Maskulinprobe: Ben betrachtet den Abdruck. Akkusativ, bei „die Spur“ heißt das: sie.',
      card: 'Auf dem Boden ist eine nasse Fußspur von großen Stiefeln.',
      draw: (after) => [kid('lea', 70), kid('ben', after ? 418 : 150), kid('mia', 300, 322, { arm: 'point' }), thing('vitrine', vitrine(), 220, 300, 1.35, { ref: 'vitrine' }), thing('spur', footprints(6), 600, 346, 1.1, { ref: 'spur' }), thing('tuer', exitDoor(true), 600, 252, 1.1), after && mark(480, 346, 36)],
    },
    {
      id: 'h4', bg: 'museum',
      text: 'Bruno schnuppert an der Vitrine. Lea streichelt [ihn].',
      art: 'Personalpronomen', ref: 'bruno', fall: 'Akkusativ',
      probe: 'Lea streichelt [den Hund].',
      gap: 'Bruno bellt laut. {} hat eine Spur gerochen.', options: ['Er', 'Sie', 'Es', 'Ihn'], answer: 'Er',
      why: 'Gemeint ist Bruno. Maskulinprobe: Der Hund hat eine Spur gerochen. Nominativ: Er.',
      card: 'Bruno folgt der Spur durch den Hinterausgang hinaus zum Marktplatz.',
      draw: (after) => [kid('mia', 70), kid('ben', 122), kid('lea', 208, 322, { arm: 'hold' }), after ? bruno(548, 334, { run: true, bark: 2 }) : bruno(262), thing('vitrine', vitrine(), 340, 300, 1.35, { ref: 'vitrine' }), thing('tuer', exitDoor(true), 600, 252, 1.1, { ref: 'tuer' })],
    },
    {
      id: 'h5', bg: 'museum',
      text: 'Lea untersucht die Vitrine mit [ihrer] Lupe.',
      art: 'Possessivpronomen', ref: 'lea', fall: 'Dativ',
      probe: 'Lea untersucht die Vitrine mit [dem Finger].',
      gap: 'Ben möchte auch durch {} Lupe schauen.', options: ['ihre', 'seine', 'sich', 'sie'], answer: 'ihre',
      why: 'Die Lupe gehört Lea, nicht Ben: ihre Lupe.',
      card: 'Auf dem Glas sind keine Fingerabdrücke.', feature: 'handschuhe', featureText: 'Auf dem Glas sind keine Fingerabdrücke. Der Täter trug Handschuhe.',
      draw: (after) => [kid('mia', 96), kid('ben', 168), kid('lea', 252, 322, { arm: 'up', hold: 'lupe' }), thing('vitrine', vitrine(), 338, 300, 1.35, { ref: 'vitrine' }), grown('berg', 462), bruno(556), after && say(252, 120, 'Keine Fingerabdrücke.'), after && mark(338, 175, 34)],
    },
  ],
  // ---------------- Kapitel 2: Zeugen
  [
    {
      id: 'h6', bg: 'markt',
      text: 'Mia fragt Herrn Kaya: „[Wer] war heute früh schon auf dem Markt?“',
      art: 'Interrogativpronomen', ref: null, fall: 'Nominativ',
      probe: '[Der Mann] war heute früh schon auf dem Markt.',
      gap: '„Und {} haben Sie gesehen?“', options: ['wen', 'wem', 'wer', 'wessen'], answer: 'wen',
      why: 'Maskulinprobe: Sie haben den Mann gesehen. „den“ zeigt den Akkusativ, also fragt man mit „wen“.',
      card: 'Herr Kaya backt seit fünf Uhr. Ein Mann ist früh an seinem Stand vorbeigelaufen.',
      draw: (after) => [grown('kaya', 150, 296), thing('stand', stall('brot'), 150, 304, 1.3, { ref: 'stand' }), ...trio([300, 360, 412]), bruno(500), after && say(150, 40, 'Ein Mann lief vorbei.')],
    },
    {
      id: 'h7', bg: 'markt',
      text: 'Ben hebt eine Feder auf: „[Wem] gehört diese Feder?“',
      art: 'Interrogativpronomen', ref: null, fall: 'Dativ',
      probe: 'Diese Feder gehört [dem Vogel].',
      gap: '„{} Feder ist das?“, fragt Lea.', options: ['Wessen', 'Wem', 'Wer', 'Wen'], answer: 'Wessen',
      why: 'Gefragt wird, wem die Feder gehört. Maskulinprobe: die Feder des Vogels. Genitiv, also „wessen“.',
      card: 'Die Feder ist von einer Elster. Elstern mögen alles, was glänzt.',
      draw: (after) => [grown('kaya', 150, 296), thing('stand', stall('brot'), 150, 304, 1.3, { ref: 'stand' }), kid('mia', 290), kid('ben', 350, 322, { hold: 'feather' }), kid('lea', 410), bruno(500, 334, after ? { bark: 2 } : {}), after && thing('elster', magpie({ perch: true, shiny: true, flip: true }), 180, 52, 1.4, { ref: 'elster' }), after && mark(172, 30, 26)],
    },
    {
      id: 'h8', bg: 'markt',
      text: 'Frau Lind zeigt auf ihr Bild: „[Diesen] Mann habe ich heute früh gemalt.“',
      art: 'Demonstrativpronomen', ref: 'mann', fall: 'Akkusativ',
      refHint: 'Lies, welches Nomen direkt nach dem Pronomen steht. Genau darauf wird gezeigt.',
      probeIntro: 'Ersetze „diesen“ durch den Artikel. („Mann“ ist bereits ein maskulines Nomen.)',
      probe: '[Den] Mann habe ich heute früh gemalt.',
      gap: 'Ben fragt: „Wohin ist {} Mann gegangen?“', options: ['dieser', 'diesen', 'diesem', 'dieses'], answer: 'dieser',
      why: 'Maskulinprobe: Wohin ist der Mann gegangen? „der“ zeigt den Nominativ, also „dieser“.',
      card: 'Frau Lind hat einen Mann im braunen Mantel gemalt, der früh über den Markt ging.',
      draw: (after) => [...trio([110, 168, 226]), grown('lind', 388, 318, { arm: 'point' }), thing('bild', easel({ man: false }), 476, 318, 1.4, { ref: 'bild' }), thing('mann', paintedMan(), 476, 318, 1.4, { ref: 'mann', z: 319 }), after && mark(479, 194, 30)],
    },
    {
      id: 'h9', bg: 'markt',
      text: 'Lea fragt Frau Okafor: „[Was] haben Sie heute Morgen gesehen?“',
      art: 'Interrogativpronomen', ref: null, fall: 'Akkusativ',
      probe: 'Sie haben heute Morgen [den Mann] gesehen.',
      gap: '„{} von Ihnen war sonst noch hier?“', options: ['Wer', 'Wen', 'Wem', 'Wessen'], answer: 'Wer',
      why: 'Maskulinprobe: Der Mann war noch hier. „der“ zeigt den Nominativ, also „wer“.',
      card: 'Frau Okafor hat den Mann vom Bild gesehen. Er ging in Richtung Park.',
      draw: (after) => [kid('ben', 250), kid('mia', 310), kid('lea', 380), grown('okafor', 524, 296, after ? { flip: true, arm: 'point' } : {}), thing('kiosk', stall('zeitung'), 524, 304, 1.3, { ref: 'kiosk' }), after && say(450, 40, 'Er ging zum Park.')],
    },
    {
      id: 'h10', bg: 'markt',
      text: 'Frau Okafor tippt auf das Bild: „Genau [dieser] Mann ist zum Park gegangen.“',
      art: 'Demonstrativpronomen', ref: 'mann', fall: 'Nominativ',
      refHint: 'Lies, welches Nomen direkt nach dem Pronomen steht. Genau darauf wird gezeigt.',
      probeIntro: 'Ersetze „dieser“ durch den Artikel. („Mann“ ist bereits ein maskulines Nomen.)',
      probe: 'Genau [der] Mann ist zum Park gegangen.',
      gap: 'Mia notiert: „{} Hinweis ist wichtig.“', options: ['Dieser', 'Diesen', 'Diesem', 'Dieses'], answer: 'Dieser',
      why: 'Maskulinprobe: Der Hinweis ist wichtig. „der“ zeigt den Nominativ, also „Dieser“.',
      card: 'Der Mann auf dem Bild hat etwas auf dem Kopf.', feature: 'hut', featureText: 'Auf dem Bild trägt der Mann einen Hut. Der Täter hatte etwas auf dem Kopf.',
      draw: (after) => [kid('mia', 96, 322, { hold: 'notebook' }), kid('ben', 150), kid('lea', 204), thing('bild', easel({ man: false }), 400, 318, 1.4, { ref: 'bild' }), thing('mann', paintedMan(), 400, 318, 1.4, { ref: 'mann', z: 319 }), grown('okafor', 520, 318, { flip: true, arm: 'point' }), after && mark(401, 184, 24)],
    },
  ],
  // ---------------- Kapitel 3: Spur
  [
    {
      id: 'h11', bg: 'park',
      text: 'Die Elster versteckt [sich] im Baum.',
      art: 'Reflexivpronomen', ref: 'elster', fall: 'Akkusativ',
      probe: 'Die Elster versteckt [den Löffel] im Baum.',
      gap: 'Ben und Mia schleichen {} leise an.', options: ['sich', 'ihn', 'uns', 'euch'], answer: 'sich',
      why: 'Ben und Mia schleichen selbst: Das Reflexivpronomen zeigt auf sie zurück, also „sich“.',
      card: 'Die Elster hat etwas Glänzendes im Schnabel. Ist es der Kompass?',
      draw: (after) => [...trio([110, 168, 226]), bruno(300), thing('baum', tree(2.7), 470, 312, 1, { ref: 'baum' }), thing('elster', magpie({ perch: true, shiny: true }), 486, 176, 1.3, { ref: 'elster', z: 313 }), after && mark(516, 146, 22)],
    },
    {
      id: 'h12', bg: 'park',
      text: 'Frau Brandt seufzt: „[Jemand] ist heute Nacht durch mein Beet gelaufen.“',
      art: 'Indefinitpronomen', ref: null, fall: 'Nominativ',
      probe: '[Der Mann] ist heute Nacht durch mein Beet gelaufen.',
      gap: '„Ich habe nur {} Lautes gehört.“', options: ['etwas', 'jemand', 'alle', 'man'], answer: 'etwas',
      why: '„Etwas“ steht für eine Sache, die man nicht genau kennt. Hier war es ein Geräusch.',
      card: 'Durch das Blumenbeet führen große Fußspuren in Richtung Uhrturm.',
      draw: (after) => [kid('mia', 80), kid('ben', 128), kid('lea', 176), grown('brandt', 262, 318, { arm: 'point' }), thing('beet', flowerbed({ steps: after }), 420, 330, 1.2, { ref: 'beet' }), after && mark(428, 316, 44)],
    },
    {
      id: 'h13', bg: 'park',
      text: 'Ben putzt [sich] die Schuhe ab.',
      art: 'Reflexivpronomen', ref: 'ben', fall: 'Dativ',
      probe: 'Ben putzt [dem Mann] die Schuhe ab.',
      gap: 'Danach wäscht Lea {} am Teich die Hände.', options: ['sich', 'ihr', 'sie', 'uns'], answer: 'sich',
      why: 'Lea wäscht ihre eigenen Hände: Das Reflexivpronomen „sich“ zeigt auf Lea zurück.',
      card: 'Die Erde im Beet ist rot. Wer hindurchgelaufen ist, hat sie an den Schuhen.',
      draw: (after) => [kid('mia', 120), kid('ben', 200, 322, after ? { pose: 'cheer' } : { shoe: '#b5523a' }), kid('lea', 280), thing('beet', flowerbed({ steps: true }), 500, 342, 1, { ref: 'beet' }), bruno(370)],
    },
    {
      id: 'h14', bg: 'park',
      text: 'Bruno hat [etwas] im Gebüsch gefunden.',
      art: 'Indefinitpronomen', ref: null, fall: 'Akkusativ',
      probe: 'Bruno hat [den Faden] im Gebüsch gefunden.',
      gap: 'Der Faden ist so bunt, das sieht {} sofort.', options: ['jeder', 'jedem', 'jeden', 'jedes'], answer: 'jeder',
      why: 'Maskulinprobe: Das sieht der Mann sofort. „der“ zeigt den Nominativ, also „jeder“.',
      card: 'Am Busch hängt ein Faden, lila und gelb gestreift.',
      draw: (after) => [...trio([110, 168, 226]), bruno(336, 334, after ? { bark: 2 } : {}), thing('busch', shrub(1.7), 450, 324, 1, { ref: 'busch' }), after && thing('faden', thread(), 446, 296, 1.4, { z: 325 }), after && mark(446, 294, 24)],
    },
    {
      id: 'h15', bg: 'park',
      text: 'Lea hält den Faden hoch. [Alle] schauen ihn genau an.',
      art: 'Indefinitpronomen', ref: null, fall: 'Nominativ',
      probe: '[Der Kommissar] schaut ihn genau an.',
      gap: '„Hat hier {} einen gestreiften Schal?“', options: ['jemand', 'jemandem', 'jemanden', 'etwas'], answer: 'jemand',
      why: 'Maskulinprobe: Hat hier der Mann einen Schal? „der“ zeigt den Nominativ, also „jemand“.',
      card: 'Der Faden stammt von einem gestreiften Schal.', feature: 'schal', featureText: 'Der Faden stammt von einem gestreiften Schal. Der Täter trägt so einen Schal.',
      draw: (after) => [kid('mia', 222), kid('lea', 300, 322, { arm: 'up', hold: 'thread' }), kid('ben', 378), bruno(460), grown('brandt', 130), after && mark(334, 226, 30)],
    },
  ],
  // ---------------- Kapitel 4: Uhrturm
  [
    {
      id: 'h16', bg: 'turm',
      text: 'Herr Voss ist der Uhrmacher, [der] die Turmuhr repariert.',
      art: 'Relativpronomen', ref: 'voss', fall: 'Nominativ',
      probe: '[Der Mann] repariert die Turmuhr.',
      gap: 'Die Uhr, {} er repariert, ist sehr alt.', options: ['die', 'der', 'den', 'dem'], answer: 'die',
      why: 'Das Relativpronomen richtet sich nach „die Uhr“. Sie ist feminin, also „die“.',
      card: 'Der Turmuhr fehlt seit Wochen ein Zeiger.',
      draw: (after) => [...trio([110, 160, 210]), grown('voss', 420, 318, { hold: 'wrench' }), thing('kammer', kammer(false), 566, 262, 1.1, { ref: 'kammer' }), after && mark(320, 132, 48)],
    },
    {
      id: 'h17', bg: 'turm',
      text: 'Der Schlüssel, [den] Lea entdeckt, passt zu einer Kammer.',
      art: 'Relativpronomen', ref: 'schluessel', fall: 'Akkusativ',
      probe: 'Lea entdeckt [den Schlüssel].',
      gap: 'Die Kammer, zu {} er passt, ist verschlossen.', options: ['der', 'die', 'dem', 'den'], answer: 'der',
      why: '„Die Kammer“ ist feminin, nach „zu“ steht der Dativ. Maskulinprobe: zu dem Raum. Bei „die Kammer“ heißt das: zu der.',
      card: 'In der Kammer steht eine leere Schachtel.',
      draw: (after) => [kid('mia', 96), kid('ben', 148), kid('lea', 204, 322, { arm: 'up' }), thing('schluessel', hookKey(), 238, 180, 1.6, { ref: 'schluessel' }), grown('voss', 400), thing('kammer', kammer(after), 566, 262, 1.1, { ref: 'kammer' }), after && thing('schachtel', box(), 566, 254, 1.2, { z: 263 }), after && mark(566, 236, 28)],
    },
    {
      id: 'h18', bg: 'turm',
      text: 'Mia spricht mit Herrn Voss, [dem] die Werkstatt gehört.',
      art: 'Relativpronomen', ref: 'voss', fall: 'Dativ',
      probe: 'Die Werkstatt gehört [dem Mann].',
      gap: 'Er trägt eine Brille, {} ihm bei der Arbeit hilft.', options: ['die', 'der', 'den', 'dem'], answer: 'die',
      why: '„Die Brille“ ist feminin und im Nebensatz das Subjekt, also „die“.',
      card: 'Herr Voss sagt, er habe die Kammer seit Tagen nicht geöffnet.',
      draw: (after) => [kid('ben', 150), kid('lea', 202), kid('mia', 300), grown('voss', 400), thing('kammer', kammer(true), 566, 262, 1.1, { ref: 'kammer' }), thing('schachtel', box(), 566, 254, 1.2, { z: 263 }), after && say(400, 108, 'Die Kammer war immer zu.')],
    },
    {
      id: 'h19', bg: 'turm',
      text: 'Die Elster, [deren] Nest im Turm ist, krächzt laut.',
      art: 'Relativpronomen', ref: 'elster', fall: 'Genitiv',
      probe: 'Das Nest [des Vogels] ist im Turm.',
      gap: 'Herr Falk, {} Taschenlampe hell leuchtet, kommt die Treppe herauf.', options: ['dessen', 'deren', 'der', 'den'], answer: 'dessen',
      why: 'Die Taschenlampe gehört Herrn Falk, einem Mann: dessen.',
      card: 'Im Nest der Elster liegt nur ein Löffel. Sie hat den Kompass nicht.', feature: 'brille', featureText: 'Auf der Treppe liegt ein Brillenetui. Der Täter trägt eine Brille.',
      draw: (after) => [thing('nest', nest({ spoon: true }), 196, 38, 1.4), thing('elster', magpie({ perch: true }), 140, 38, 1.4, { ref: 'elster' }), ...trio([150, 202, 254]), grown('voss', 380), after && grown('falk', 600, 166, { s: 1.15, hold: 'flashlight', flip: true }), after && thing('etui', glassesCase(), 548, 198, 1.3), after && mark(548, 190, 24)],
    },
  ],
  // ---------------- Kapitel 5: Auflösung
  [
    {
      id: 'h20', bg: 'nacht',
      text: 'Ben fragt: „[Wessen] Tasche ist groß genug für den Kompass?“',
      art: 'Interrogativpronomen', ref: null, fall: 'Genitiv',
      probe: 'Die Tasche [des Mannes] ist groß genug für den Kompass.',
      gap: '„Und {} hat so eine Tasche dabei?“', options: ['wer', 'wen', 'wem', 'wessen'], answer: 'wer',
      why: 'Maskulinprobe: Der Mann hat so eine Tasche dabei. „der“ zeigt den Nominativ, also „wer“.',
      card: 'Am Abend kommen alle Verdächtigen ins Museum.',
      draw: (after) => [...(after ? crowd([60, 162, 286, 390, 488, 590]) : []), ...trio([200, 300, 400]), grown('berg', 540), bruno(100)],
    },
    {
      id: 'h21', bg: 'nacht',
      text: 'Die Verdächtigen stellen [sich] in einer Reihe auf.',
      art: 'Reflexivpronomen', ref: SUSPECTS, fall: 'Akkusativ',
      probe: 'Die Verdächtigen stellen [den Stuhl] in einer Reihe auf.',
      gap: 'Mia, Ben und Lea stellen {} gegenüber auf.', options: ['sich', 'uns', 'euch', 'ihnen'], answer: 'sich',
      why: 'Die Kinder stellen sich selbst auf. Das Reflexivpronomen zeigt auf sie zurück: sich.',
      card: 'Sechs Verdächtige stehen in einer Reihe.',
      draw: (after) => {
        const pos = after
          ? [[70, 300], [170, 300], [270, 300], [370, 300], [470, 300], [570, 300]]
          : [[80, 276], [200, 314], [282, 262], [402, 300], [488, 270], [584, 318]];
        return SUSPECTS.map((id, i) => grown(id, pos[i][0], pos[i][1], { s: 1.25, short: true }));
      },
    },
    {
      id: 'h22', bg: 'nacht',
      text: 'Frau Berg ist stolz auf die Arbeit [ihrer] Detektive.',
      art: 'Possessivpronomen', ref: 'berg', fall: 'Genitiv',
      probeIntro: 'Ersetze „ihrer Detektive“ durch ein maskulines Nomen im Singular:',
      probe: 'Frau Berg ist stolz auf die Arbeit [des Detektivs].',
      gap: 'Die Kinder holen {} Fallakte hervor.', options: ['ihre', 'seine', 'sich', 'sie'], answer: 'ihre',
      why: 'Die Fallakte gehört den Kindern, also mehreren Personen: ihre.',
      card: 'Frau Berg verlässt sich ganz auf die Kinder.',
      draw: (after) => [...crowd([60, 150, 240, 330, 420, 510]), kid('mia', 150, 322, after ? { pose: 'cheer' } : {}), kid('ben', 204, 322, { hold: 'notebook' }), kid('lea', 258, 322, after ? { pose: 'cheer' } : {}), bruno(340), grown('berg', 470)],
    },
    {
      id: 'h23', bg: 'nacht',
      text: '[Niemand] verlässt den Saal.',
      art: 'Indefinitpronomen', ref: null, fall: 'Nominativ',
      probe: '[Der Mann] verlässt den Saal.',
      gap: 'Herr Falk sagt: „Hier geht {} hinaus, bevor der Fall gelöst ist.“', options: ['keiner', 'keinem', 'keinen', 'keines'], answer: 'keiner',
      why: 'Maskulinprobe: Hier geht der Mann hinaus. „der“ zeigt den Nominativ, also „keiner“.',
      card: 'Herr Falk schließt die Tür. Jetzt kann keiner verschwinden.',
      draw: (after) => [...crowd([50, 130, 210, 290, 370, 450]).filter((a) => a.k !== 'falk'), ...trio([120, 180, 240]), thing('tuer', exitDoor(!after), 600, 252, 1.1, { ref: 'tuer' }), grown('falk', after ? 580 : 500, 318)],
    },
    {
      id: 'h24', bg: 'nacht',
      text: 'Mia hält die Schachtel hoch: „In [dieser] Schachtel lag der Kompass.“',
      art: 'Demonstrativpronomen', ref: 'schachtel', fall: 'Dativ',
      probeIntro: 'Ersetze „dieser Schachtel“ durch ein maskulines Nomen mit Artikel:',
      probe: 'In [dem Kasten] lag der Kompass.',
      gap: 'Sie stellt {} Schachtel auf den Tisch.', options: ['diese', 'dieser', 'diesen', 'dieses'], answer: 'diese',
      why: 'Maskulinprobe: Sie stellt den Kasten auf den Tisch. Akkusativ, bei „die Schachtel“ heißt das: diese.',
      card: 'Die Schachtel ist zu groß für eine Jackentasche.', feature: 'tasche', featureText: 'Die Schachtel passt in keine Jackentasche. Der Täter trug eine Umhängetasche.',
      draw: (after) => [...crowd([50, 140, 230, 400, 490, 580]), kid('ben', 230), kid('mia', 300, 322, { arm: 'up' }), thing('schachtel', box(), 334, 222, 1.3, { ref: 'schachtel', z: 400 }), kid('lea', 380), bruno(460, 334, after ? { bark: 2 } : {}), after && mark(334, 208, 28)],
    },
  ],
];

CHAPTERS.forEach((c, ci) => {
  c.clues = C[ci];
  c.clues.forEach((h, si) => Object.assign(h, { chapter: c, ci, si }));
});

export const CLUES = C.flat();
export const clueById = (id) => CLUES.find((h) => h.id === id);
export const markedWord = (t) => (t.match(/\[(.+?)\]/) || [])[1] || '';
export const filled = (h) => h.gap.replace('{}', `[${h.answer}]`);
export const drawClue = (h, after) => h.draw(after).filter(Boolean);

// Startbild
export const HERO = {
  bg: 'markt',
  actors: [
    thing('stand', stall('zeitung'), 548, 304, 1.3),
    thing('elster', magpie({ perch: true, shiny: true, flip: true }), 574, 52, 1.4),
    kid('ben', 170, 322, { hold: 'notebook' }),
    kid('lea', 250, 322, { arm: 'up', hold: 'lupe' }),
    kid('mia', 330, 322, { arm: 'point' }),
    thing('bruno', dog('bruno', { run: true }), 430, 334, 1.3),
  ],
};

// Schluss nach der Gegenüberstellung
export const ENDING = {
  bg: 'museum',
  actors: [
    thing('vitrine', vitrine({ compass: true }), 345, 300, 1.35),
    grown('berg', 250, 318, { pose: 'cheer' }),
    grown('voss', 450, 318),
    kid('mia', 56, 322, { pose: 'cheer' }),
    kid('ben', 106, 322, { pose: 'cheer' }),
    kid('lea', 156, 322, { pose: 'cheer' }),
    thing('bruno', dog('bruno', { bark: 2 }), 540, 334, 1.3),
    { k: 'mark', x: 345, y: 181, s: 1, z: 1000, svg: lupeMark(30) },
  ],
};

// ---------------------------------------------------------------- Spickzettel

export const SPICKZETTEL = [
  ['Personalpronomen', 'Steht für eine Person oder Sache: ich, du, er, sie, es, wir, ihr, sie und ihre Formen wie mir, dich, ihm, ihn, uns, ihnen.', 'Mia ruft Ben und zeigt [ihm] die Spur.'],
  ['Possessivpronomen', 'Zeigt, wem etwas gehört: mein, dein, sein, ihr, unser, euer.', 'Lea schaut durch [ihre] Lupe.'],
  ['Reflexivpronomen', 'Zeigt auf das Subjekt zurück, also auf dieselbe Person: mich, dich, sich, uns, euch.', 'Die Elster versteckt [sich].'],
  ['Relativpronomen', 'Leitet einen Nebensatz ein, meist direkt nach einem Komma, und bezieht sich auf das Nomen davor: der, die, das, dessen, deren, dem, den.', 'Das ist der Mann, [der] die Uhr repariert.'],
  ['Interrogativpronomen', 'Damit fragt man: wer, was, wessen, wem, wen.', '[Wem] gehört die Feder?'],
  ['Indefinitpronomen', 'Bleibt unbestimmt: Man weiß nicht genau, wer oder wie viele. jemand, niemand, etwas, nichts, alle, jeder, keiner, man.', '[Jemand] ist durch das Beet gelaufen.'],
  ['Demonstrativpronomen', 'Zeigt auf etwas Bestimmtes, fast wie mit dem Finger: dieser, diese, dieses, jener.', 'Genau [dieser] Mann war es.'],
];
