// Der Satzpool. Neue Sätze lassen sich hier einfach ergänzen.
//
// Schreibweise eines Satzes: Teile mit „ | “ getrennt, jeder Teil als „Text/Kürzel“.
//   P  = Prädikat (Zuglok, das gebeugte Verb)
//   S  = zweiter Teil des Prädikats (Schublok im Hauptsatz, im Nebensatz Teil der Doppellok)
//   K  = Konjunktion (Kupplungshaken), nur bei Nebensätzen ganz vorne
//   sub, gen, dat, akk, temp, lok, mod, kaus, praed = Satzglieder (siehe GLIEDER)
// Zusätze an einem Satzglied:
//   =dem Waggon  Ersatz für die Maskulinprobe (Station 2 in der Frachtkontrolle)
//   =!           Das Nomen ist schon maskulin, der Artikel lässt sich direkt ablesen
//   ?Wohin       eigenes Fragewort für die Frageprobe (statt des Standards der Kelle)
// Großschreibung am Satzanfang passt das Spiel selbst an. Steht am Anfang ein Nomen
// oder Name, der großgeschrieben bleiben muss, ein ^ davorsetzen.

export const GLIEDER = {
  sub: { name: 'Subjekt', kurz: 'Subjekt', farbe: '#2f55b8', fall: 'Nominativ', kelle: 'wer' },
  gen: { name: 'Genitivobjekt', kurz: 'Genitivobjekt', farbe: '#74469a', fall: 'Genitiv', kelle: 'wessen' },
  dat: { name: 'Dativobjekt', kurz: 'Dativobjekt', farbe: '#d9a21b', fall: 'Dativ', kelle: 'wem' },
  akk: { name: 'Akkusativobjekt', kurz: 'Akkusativobjekt', farbe: '#2e6b47', fall: 'Akkusativ', kelle: 'wen' },
  temp: { name: 'Adverbiale Bestimmung der Zeit', kurz: 'temporal', farbe: '#d8731d', icon: 'clock', kelle: 'wann', adv: true },
  lok: { name: 'Adverbiale Bestimmung des Ortes', kurz: 'lokal', farbe: '#d8731d', icon: 'pin', kelle: 'wo', adv: true },
  mod: { name: 'Adverbiale Bestimmung der Art und Weise', kurz: 'modal', farbe: '#d8731d', icon: 'waves', kelle: 'wie', adv: true },
  kaus: { name: 'Adverbiale Bestimmung des Grundes', kurz: 'kausal', farbe: '#d8731d', icon: 'help', kelle: 'warum', adv: true },
  praed: { name: 'Prädikativ', kurz: 'Prädikativ', farbe: '#1d8f8b', kelle: 'praed' },
};

export const LOK_FARBE = '#8e2a22';

// Die Fragekellen der Frageprobe
export const KELLEN = [
  { id: 'wer', label: 'Wer oder was?', wort: 'Wer oder was' },
  { id: 'wessen', label: 'Wessen?', wort: 'Wessen' },
  { id: 'wem', label: 'Wem?', wort: 'Wem' },
  { id: 'wen', label: 'Wen oder was?', wort: 'Wen oder was' },
  { id: 'wann', label: 'Wann?', wort: 'Wann' },
  { id: 'wo', label: 'Wo? Wohin?', wort: 'Wo' },
  { id: 'wie', label: 'Wie?', wort: 'Wie' },
  { id: 'warum', label: 'Warum?', wort: 'Warum' },
  { id: 'praed', label: 'Wer/was/wie ist …?', wort: 'Was' },
];
export const CASE_KELLEN = ['wer', 'wessen', 'wem', 'wen'];
export const FAELLE = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'];
export const ARTIKEL = { der: 'Nominativ', des: 'Genitiv', dem: 'Dativ', den: 'Akkusativ' };
export const ADV_ARTEN = ['temp', 'lok', 'mod', 'kaus'];

export const SATZARTEN = {
  aussage: { name: 'Aussagesatz', platz: 2 },
  'w-frage': { name: 'W-Frage', platz: 2 },
  'ja-nein': { name: 'Ja-/Nein-Frage', platz: 1 },
  aufforderung: { name: 'Aufforderungssatz', platz: 1 },
  ausruf: { name: 'Ausrufesatz', platz: 1 },
  nebensatz: { name: 'Nebensatz', platz: 'ende' },
};

// ---------------------------------------------------------------- Einlesen

function parse(id, art, src, extra = {}) {
  const teile = src.split(' | ').map((raw, i) => {
    let [text, tag] = raw.split('/');
    let probe = null;
    let qw = null;
    const keep = text.startsWith('^');
    if (keep) text = text.slice(1);
    if (tag.includes('?')) [tag, qw] = tag.split('?');
    if (tag.includes('=')) [tag, probe] = tag.split('=');
    const t = { i, text, tag, keep };
    if (probe) t.probe = probe;
    if (qw) t.qw = qw;
    return t;
  });
  const glieder = teile.filter((t) => GLIEDER[t.tag]);
  glieder.forEach((t, n) => (t.k = `${id}-${n}`));
  return {
    id,
    art,
    teile,
    glieder,
    lok: teile.find((t) => t.tag === 'P'),
    schub: teile.find((t) => t.tag === 'S') || null,
    konj: teile.find((t) => t.tag === 'K') || null,
    zeichen: extra.zeichen || { aussage: '.', nebensatz: '.', 'w-frage': '?', 'ja-nein': '?', aufforderung: '!', ausruf: '!' }[art],
    ...extra,
  };
}

// ---------------------------------------------------------------- Satzbau

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Form mitten im Satz: erstes Wort klein, außer es ist ein Nomen oder Name
export const mid = (t) => (t.keep ? t.text : t.text.charAt(0).toLowerCase() + t.text.slice(1));

// Satz aus einer Folge von Teilen. Bei Nebensätzen steht „…, “ davor, wenn kein Hauptsatz angegeben ist.
export function satzText(s, order, { zeichen = s.zeichen, vor = true } = {}) {
  const words = order.map(mid);
  if (s.art === 'nebensatz') {
    const pre = vor ? (s.vor ? s.vor + ', ' : '…, ') : '';
    return pre + words.join(' ') + zeichen;
  }
  return cap(words.join(' ')) + zeichen;
}

// Teile in der Reihenfolge des Originalsatzes
export const original = (s) => s.teile;

// Umstellprobe im Aussagesatz: gewählter Teil an Platz 1, Lok an Platz 2, Rest in alter Reihenfolge, Schublok am Ende
export function umgestellt(s, front, wagons) {
  const rest = wagons.filter((w) => w !== front);
  return [front, s.lok, ...rest, ...(s.schub ? [s.schub] : [])];
}

// Frageprobe: Fragewort ersetzt den Teil, Lok an Platz 2, der Rest folgt. Im Nebensatz wie im Aussagesatz.
export function frage(s, teil, kelle) {
  let wort = kelle.wort;
  if (kelle.id === GLIEDER[teil.tag]?.kelle && teil.qw) wort = teil.qw;
  if (kelle.id === 'praed' && teil.tag === 'praed') wort = teil.qw || 'Was';
  // Das Subjekt steht in der Frage direkt hinter dem Verb, das klingt am natürlichsten
  const rest = s.teile.filter((t) => t !== teil && t.tag !== 'P' && t.tag !== 'S' && t.tag !== 'K').sort((a, b) => (b.tag === 'sub') - (a.tag === 'sub'));
  const words = [wort, s.lok.text.toLowerCase(), ...rest.map(mid), ...(s.schub ? [s.schub.text] : [])];
  return words.join(' ') + '?';
}

// Welche Kellen passen zu einem Satzglied
export function passendeKellen(teil) {
  const g = GLIEDER[teil.tag];
  if (teil.tag !== 'praed') return [g.kelle];
  // Prädikativ: Adjektiv antwortet auch auf „Wie?“, ein Nomen auch auf „Wer oder was?“
  return teil.qw === 'Wie' ? ['praed', 'wie'] : ['praed', 'wer'];
}

// Maskulinprobe: der Teil wird durch den Ersatz ersetzt, der Rest bleibt
export function probeSatz(s, teil, override = null) {
  const ersatz = override ?? (teil.probe === '!' ? null : teil.probe);
  const order = s.teile.filter((t) => t.tag !== 'K');
  const neben = s.art === 'nebensatz';
  const words = order.map((t, n) => {
    if (t === teil) {
      const w = ersatz || mid(t);
      return `[${n === 0 && !neben ? cap(w) : w}]`;
    }
    const w = t.tag === 'P' || t.tag === 'S' ? t.text.toLowerCase() : mid(t);
    return n === 0 && !neben ? cap(w) : w;
  });
  const pre = s.art === 'nebensatz' ? '…, ' + s.konj.text + ' ' : '';
  return pre + words.join(' ') + s.zeichen;
}

// Erklärung, wenn die Lösung gezeigt wird
export function erklaerung(s, teil) {
  const g = GLIEDER[teil.tag];
  const k = KELLEN.find((x) => x.id === g.kelle);
  if (teil.tag === 'praed') return `„${mid(teil)}“ gehört zum Prädikat „${s.lok.text.toLowerCase()}“ (${s.inf}). Mit sein, werden oder bleiben ist es das Prädikativ.`;
  if (g.adv) return `„${mid(teil)}“ antwortet auf „${teil.qw ? teil.qw + '?' : k.label}“. Also ist es eine ${g.name} (${g.kurz}).`;
  return `„${mid(teil)}“ antwortet auf „${k.label}“ und steht im ${g.fall}. Also ist es das ${g.name}.`;
}

// ---------------------------------------------------------------- Modus 1, Teil B: Umstellprobe (6 Züge)

export const UMSTELL = [
  parse('b1', 'aussage', 'Der Güterzug/sub | bringt/P | morgen/temp | frische Äpfel/akk'),
  parse('b2', 'aussage', 'Die Katze/sub | schläft/P | heute/temp | auf dem Postwagen/lok'),
  parse('b3', 'aussage', 'Am Morgen/temp | hebt/P | der gelbe Kran/sub | den alten, rostigen Kohlewagen/akk | auf Gleis 3/lok'),
  parse('b4', 'aussage', 'Die Lokführerin/sub | zeigt/P | dem neuen Lehrling/dat | im Stellwerk/lok | die großen Hebel/akk'),
  parse('b5', 'aussage', 'Der Zug/sub | hat/P | dem Dorf/dat | neue Schienen/akk | gebracht/S', { schubIntro: true }),
  // Kaputte Kupplung: „der Hund“ und „des Bahnhofswärters“ stehen erst auf zwei Waggons
  parse('b6', 'aussage', 'Am Abend/temp | bellt/P | der Hund des Bahnhofswärters/sub | laut/mod', { kaputt: { glied: 2, teile: ['der Hund', 'des Bahnhofswärters'] } }),
];

// ---------------------------------------------------------------- Modus 1, Teil C: Drehscheibe (7 Züge und eine Sortieraufgabe)

export const DREH = [
  parse('c1', 'aussage', 'Der Güterzug/sub | bringt/P | morgen/temp | frische Äpfel/akk'),
  parse('c2', 'ja-nein', 'Bringt/P | der Güterzug/sub | morgen/temp | frische Äpfel/akk'),
  parse('c3', 'nebensatz', 'weil/K | der Güterzug/sub | morgen/temp | frische Äpfel/akk | bringt/P', { vor: 'Im Dorf freuen sich alle' }),
  parse('c4', 'w-frage', 'Wann/temp | bringt/P | der Güterzug/sub | die Äpfel/akk'),
  parse('c5', 'ausruf', 'Ist/P | das/sub | ein langer Zug/praed'),
  parse('c6', 'aufforderung', 'Bring/P | dem Dorf/dat | die Äpfel/akk', { ohneSubjekt: true }),
  parse('c7', 'nebensatz', 'weil/K | der Zug/sub | dem Dorf/dat | neue Schienen/akk | gebracht/S | hat/P', { vor: 'Das Dorf feiert' }),
];

// Sortieraufgabe: sechs kurze Züge auf drei Abstellgleise
export const SORT = [
  parse('s1', 'aussage', 'Die Lok/sub | pfeift/P | laut/mod'),
  parse('s2', 'ja-nein', 'Pfeift/P | die Lok/sub | laut/mod'),
  parse('s3', 'nebensatz', 'weil/K | die Lok/sub | laut/mod | pfeift/P', { vor: 'Die Katze erschrickt' }),
  parse('s4', 'w-frage', 'Wo/lok | steht/P | der Kohlewagen/sub'),
  parse('s5', 'aufforderung', 'Öffne/P | das Tor/akk', { ohneSubjekt: true }),
  parse('s6', 'nebensatz', 'dass/K | der Zug/sub | heute/temp | pünktlich/praed | ist/P', { vor: 'Kuppel hofft' }),
];
export const GLEISE = [
  { id: 1, label: 'Lok vorne' },
  { id: 2, label: 'Lok an Platz 2' },
  { id: 'ende', label: 'Lok am Ende' },
];

// ---------------------------------------------------------------- Modus 2: Kuppelhalle (8 Aussagesätze)

export const HALLE = [
  parse('h1', 'aussage', 'Der Güterzug/sub | bringt/P | morgen/temp | frische Äpfel/akk', {
    aufloesung: '„frische“ gehört zu „Äpfel“: Es sagt, was für Äpfel das sind. Darum fahren die beiden immer zusammen.',
  }),
  parse('h2', 'aussage', 'Die Lokführerin/sub | zeigt/P | dem Lehrling/dat | das Stellwerk/akk', {
    aufloesung: 'Ein Artikel fährt immer mit seinem Nomen: „dem Lehrling“ und „das Stellwerk“ sind zwei Satzglieder.',
  }),
  parse('h3', 'aussage', 'Der kleine rote Postwagen/sub | steht/P | seit Montag/temp | auf Gleis 3/lok', {
    aufloesung: '„der kleine rote Postwagen“ ist eine lange Wortgruppe, aber nur ein Satzglied: „kleine“ und „rote“ beschreiben den Postwagen.',
  }),
  parse('h4', 'aussage', 'Der Hund des Bahnhofswärters/sub | bellt/P | laut/mod', {
    aufloesung: '„des Bahnhofswärters“ gehört zu „der Hund“: Es sagt, wessen Hund das ist. Darum fahren die beiden immer zusammen.',
  }),
  parse('h5', 'aussage', 'Der Zug/sub | hat/P | dem Dorf/dat | neue Schienen/akk | gebracht/S', {
    aufloesung: '„hat“ und „gebracht“ sind zusammen das Prädikat. „dem Dorf“ und „neue Schienen“ sind zwei verschiedene Satzglieder: Wem? und Wen oder was?',
  }),
  parse('h6', 'aussage', 'Der Nachtzug/sub | fährt/P | am Abend/temp | langsam/mod | durch das Tal/lok', {
    aufloesung: '„am Abend“ und „langsam“ stehen nebeneinander, sind aber zwei Satzglieder: Wann? und Wie? Jedes kann allein an die Spitze.',
  }),
  parse('h7', 'aussage', 'Wegen des Sturms/kaus | wartet/P | der lange Güterzug/sub | im alten Tunnel/lok', {
    aufloesung: '„wegen des Sturms“ bleibt zusammen: Es antwortet auf Warum? „im alten Tunnel“ antwortet auf Wo?',
  }),
  parse('h8', 'aussage', 'Die Weichenwärterin/sub | hat/P | der Katze/dat | heute/temp | eine warme Decke/akk | gegeben/S', {
    aufloesung: '„der Katze“ (Wem?), „heute“ (Wann?) und „eine warme Decke“ (Wen oder was?) sind drei Satzglieder. „hat … gegeben“ ist das Prädikat.',
  }),
];

// ---------------------------------------------------------------- Modus 3: Frachtkontrolle (10 Züge)

export const KONTROLLE = [
  parse('k1', 'aussage', 'Der Güterzug/sub=! | bringt/P | morgen/temp | frische Äpfel/akk=den Waggon', { inf: 'bringen' }),
  parse('k2', 'aussage', 'Die Lokführerin/sub=der Waggon | zeigt/P | der Praktikantin/dat=dem Waggon | das Stellwerk/akk=den Waggon', { inf: 'zeigen' }),
  parse('k3', 'aussage', 'Am Abend/temp | fährt/P | der Nachtzug/sub=! | langsam/mod | durch das Tal/lok?Wo', { inf: 'fahren' }),
  parse('k4', 'aussage', 'Wegen des Sturms/kaus | wartet/P | der Zug/sub=! | im Tunnel/lok', { inf: 'warten' }),
  parse('k5', 'aussage', 'Das alte Stellwerk/sub=der Waggon | wird/P | bald/temp | ein Museum/praed=der Waggon?Was', { inf: 'werden', zweiNom: true }),
  parse('k6', 'w-frage', 'Wann/temp | bringt/P | der Güterzug/sub=! | die Äpfel/akk=den Waggon', { inf: 'bringen' }),
  parse('k7', 'ja-nein', 'Gibt/P | die Weichenwärterin/sub=der Waggon | dem Hund/dat=! | einen Knochen/akk=!', { inf: 'geben' }),
  parse('k8', 'ausruf', 'Ist/P | das/sub=der Waggon | heute/temp | ein langer Zug/praed=der Waggon?Was', { inf: 'sein', zweiNom: true }),
  parse('k9', 'nebensatz', 'weil/K | die alte Brücke/sub=der Waggon | dringend/mod | einer Reparatur/gen=eines Waggons | bedarf/P', { inf: 'bedürfen', vor: 'Der Zug fährt heute langsam' }),
  parse('k10', 'nebensatz', 'dass/K | der Tee/sub=! | im Stellwerk/lok | heiß/praed?Wie | bleibt/P', { inf: 'bleiben', vor: 'Kuppel achtet darauf' }),
];

export const MODES = [
  { id: 'm1', gleis: 1, name: 'Rangierschule', text: 'Lok-Regel, Umstellprobe und Satzarten', minuten: 15 },
  { id: 'm2', gleis: 2, name: 'Kuppelhalle', text: 'Satzglieder selbst zusammenpacken und testen', minuten: 13 },
  { id: 'm3', gleis: 3, name: 'Frachtkontrolle', text: 'Satzglieder bestimmen', minuten: 17 },
];

// Alle Aufgaben, die einen Stempel bringen können
export const TASKS = {
  m1: [...UMSTELL.map((s) => 'b' + s.id.slice(1)), ...DREH.map((s) => s.id), 'sort'],
  m2: HALLE.map((s) => s.id),
  m3: KONTROLLE.map((s) => s.id),
};
export const ALL_TASKS = [...TASKS.m1, ...TASKS.m2, ...TASKS.m3];
