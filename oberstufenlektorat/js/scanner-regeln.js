// Satzscanner: Prüfregeln SC1 bis SC11 (ohne KI, nur Wortlisten und Muster)
//
// scannen(text) liefert die Sätze und eine Liste von Befunden. Ein Befund hat
//   code, zeichen (Korrekturzeichen wie im Rotstift), stufe ('wahrscheinlich' | 'pruef'),
//   stellen [[von, bis], ...] im Text, flaeche (true: einzelne Wörter, false: ganzer Satz),
//   ausschnitt, text (Hinweis), schluessel (bleibt beim erneuten Scannen gleich).
// Die Texte für „Berechtigt“ und „Fehlalarm“ stehen in REGELN.

export const MAX_ZEICHEN = 1000;
export const MAX_SAETZE = 5;

// ---------- Die Regeln mit ihren Texten
export const REGELN = {
  SC1: {
    zeichen: 'S', name: 'Lange Sätze', stufe: 'pruef',
    tipp: 'Suche nach Stellen, an denen eine neue Aussage beginnt (was, weshalb, wodurch, und …). Dort kannst du schneiden.',
    link: ['#/entwirrer', 'Satz-Entwirrer'],
    fehlalarm: 'Lange Sätze sind nicht automatisch schlecht. Wenn der Satz klar gegliedert ist und keine Einschübe ineinander stecken, darf er bleiben.',
  },
  SC2: {
    zeichen: 'S', name: 'Verschachtelte Sätze', stufe: 'pruef',
    tipp: 'Löse Einschübe heraus und mach eigene Sätze daraus.',
    link: ['#/entwirrer', 'Satz-Entwirrer'],
    fehlalarm: 'Kommas stehen auch bei Aufzählungen (‚Wut, Trauer, Angst und Hoffnung‘). Dann ist der Satz nicht verschachtelt.',
  },
  SC3: {
    zeichen: 'W', name: 'Wiederholungen', stufe: 'pruef',
    tipp: 'Ersetze eines der beiden Wörter durch ein Synonym oder ein Pronomen, oder stelle den Satz um.',
    link: ['#/textfluss/c', 'Textfluss, Teil C'],
    fehlalarm: 'Fachbegriffe wie ‚das lyrische Ich‘, ‚Metapher‘ oder ‚Erzähler‘ darfst du wiederholen. Ein Synonym würde hier ungenau. Auch wenn sonst ein Bezug unklar würde, ist die Wiederholung richtig.',
  },
  SC4: {
    zeichen: 'A', name: 'Füllwörter und Umgangssprache', stufe: 'pruef',
    tipp: 'Im Aufsatz wirken genaue Wörter sachlicher. Füllwörter kannst du meist einfach streichen.',
    link: ['#/stilwaage/a', 'Stilwaage, Teil A'],
    fehlalarm: 'In wörtlicher Rede oder in einem Zitat darf Umgangssprache stehen.',
  },
  SC5: {
    zeichen: 'WW', name: 'Ungenaue Verben', stufe: 'pruef',
    tipp: 'Frag dich: Was genau passiert hier? Ein genaues Verb macht deine Analyse präziser.',
    link: ['#/stilwaage/c', 'Stilwaage, Teil C'],
    fehlalarm: 'In festen Wendungen ist ‚machen‘ richtig (‚deutlich machen‘, ‚Mut machen‘, ‚sich Sorgen machen‘). Und manchmal ist ‚sagen‘ das neutralste und damit richtige Wort, z. B. vor einem wörtlichen Zitat.',
  },
  SC6: {
    zeichen: 'WW', name: 'Vermischte Wendungen', stufe: 'wahrscheinlich',
    tipp: 'Feste Verbindungen muss man kennen.',
    link: ['#/wortwahl', 'Was passt zusammen?'],
    rueckfrage: 'Bist du sicher? Diese Verbindung ist fast immer fehlerhaft. Lies die Erklärung noch einmal.',
    fehlalarm: 'Ein Fehlalarm ist hier selten, z. B. wenn die Wörter zufällig in einem ganz anderen Zusammenhang nebeneinanderstehen.',
  },
  SC7: {
    zeichen: 'S', name: '„weil“ mit Verb an zweiter Stelle', stufe: 'wahrscheinlich',
    tipp: 'Lies deinen Text auf alle ‚weil‘-Sätze hin durch. Das ist einer der häufigsten Fehler aus der gesprochenen Sprache.',
    link: ['#/satzbau', 'Satzbau-Werkstatt'],
    rueckfrage: 'Bist du sicher? Diese Wortstellung ist fast immer fehlerhaft. Lies die Erklärung noch einmal.',
    fehlalarm: 'Ein Fehlalarm ist es nur in wörtlicher Rede, wenn jemand so spricht.',
  },
  SC8: {
    zeichen: 'S', name: '„wenn … würde“', stufe: 'pruef',
    tipp: 'Ersetze ‚würde + Infinitiv‘ im wenn-Satz durch den Konjunktiv II (hätte, wäre, käme, könnte …).',
    link: null,
    fehlalarm: '‚Würde‘ im wenn-Satz ist nicht falsch, nur stilistisch schwächer. Bei Verben, deren Konjunktiv II altmodisch klingt (‚hülfe‘, ‚stürbe‘), ist ‚würde‘ sogar besser.',
  },
  SC9: {
    zeichen: 'S', name: 'Sätze, die wie Nebensätze beginnen', stufe: 'pruef',
    tipp: 'Häng ihn an den Satz davor an oder bau ihn zum Hauptsatz um (‚Was ihm schwerfällt.‘ → ‚Das fällt ihm schwer.‘).',
    link: ['#/entwirrer', 'Satz-Entwirrer'],
    fehlalarm: 'Ein Fehlalarm ist es, wenn ‚Damit‘ hier ‚dadurch‘ bedeutet (‚Damit ist das Problem gelöst.‘) oder wenn es eine Überschrift ist.',
  },
  SC10: {
    zeichen: 'B', name: 'Viele Pronomen', stufe: 'pruef',
    tipp: 'Nenne an unklaren Stellen das Nomen oder eine eindeutige Umschreibung.',
    link: ['#/textfluss/a', 'Textfluss, Teil A'],
    fehlalarm: 'Wenn nur eine Person oder Sache vorkommt, sind viele Pronomen kein Problem. Der Bezug ist dann eindeutig.',
  },
  SC11: {
    zeichen: 'WW', name: 'Nominalstil', stufe: 'pruef',
    tipp: 'Ersetze einige Nomen durch Verben: ‚nach dem Lesen des Briefes‘ → ‚nachdem sie den Brief gelesen hat‘.',
    link: null,
    fehlalarm: 'Fachbegriffe wie ‚Handlung‘, ‚Erzählperspektive‘ oder ‚Wirkung‘ gehören zur Analyse. Sie sind kein Nominalstil.',
  },
};

// ---------- Beispielsätze (einige mit Fehlalarm-Fallen)
export const BEISPIELE = [
  'Die Kurzgeschichte handelt um einen Jungen, der halt nicht weiß, was er machen soll, weil er hat keine Ziele.',
  'Das lyrische Ich wandert durch die Nacht. Das lyrische Ich fühlt sich allein.',
  'Der Weg führt über eine ebene Fläche, auf der echte Ruinen stehen.',
  'Wenn der Staat mehr Geld investieren würde, könnten die Schulen besser ausgestattet werden.',
  'Die Autorin, die selbst als Lehrerin, die viele Jahre lang an einer Schule, an der es viele Probleme gab, unterrichtet hat, tätig war, kritisiert die Bildungspolitik.',
  'Was ihr jedoch sehr schwerfällt.',
  'Der Erzähler beschreibt die Handlung aus der Perspektive des Kindes, wodurch die Wirkung der Erzählung und die Identifikation mit der Figur verstärkt werden.',
  'Die Metapher ist ja stark wichtig, weil sie so ein Gefühl von Einsamkeit erzeugt.',
  'Die Arbeitslosigkeit ist stark gestiegen, ja sogar auf den höchsten Stand seit zehn Jahren.',
  'Am Ende ist die Mutter richtig sauer, weil die Leute im Dorf ein bisschen über ihre Familie reden.',
];

// ---------- Text zerlegen
const WORT = /[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*/gu;
const ABK = new Set(['z', 'b', 'd', 'h', 'u', 'a', 'v', 'bzw', 'usw', 'vgl', 'ca', 'dr', 'nr', 's', 'jh', 'evtl', 'ggf', 'etc', 'bspw', 'sog', 'zit', 'hrsg', 'prof', 'str', 'abs', 'kap', 'ff', 'f']);

export function woerter(text, von = 0, bis = text.length) {
  const liste = [];
  WORT.lastIndex = 0;
  const teil = text.slice(von, bis);
  let m;
  while ((m = WORT.exec(teil))) liste.push({ w: m[0], k: m[0].toLowerCase(), s: von + m.index, e: von + m.index + m[0].length });
  return liste;
}

// Sätze an . ! ? (nicht nach Abkürzungen und Ordnungszahlen wie „20.“)
export function saetze(text) {
  const liste = [];
  let start = 0;
  const re = /[.!?]+["“”»«’‘)]*/g;
  let m;
  while ((m = re.exec(text))) {
    const ende = m.index + m[0].length;
    const danach = text.slice(ende);
    if (danach && !/^\s/.test(danach)) continue;
    if (m[0][0] === '.') {
      const vor = text.slice(start, m.index).match(/([\p{L}\p{N}]+)$/u);
      if (vor && (ABK.has(vor[1].toLowerCase()) || /^\d+$/.test(vor[1]))) {
        // Abkürzung oder Zahl: nur Satzende, wenn kein weiterer Text folgt
        if (danach.trim() && !/^\s*$/.test(danach)) continue;
      }
    }
    satzDazu(liste, text, start, ende);
    start = ende;
  }
  satzDazu(liste, text, start, text.length);
  return liste;
}

function satzDazu(liste, text, von, bis) {
  while (von < bis && /\s/.test(text[von])) von++;
  while (bis > von && /\s/.test(text[bis - 1])) bis--;
  if (bis <= von || !/[\p{L}\p{N}]/u.test(text.slice(von, bis))) return;
  const t = text.slice(von, bis);
  liste.push({ s: von, e: bis, text: t, frage: /\?["“”»«’‘)]*$/.test(t), w: woerter(text, von, bis) });
}

// Bereiche in Anführungszeichen (wörtliche Rede, Zitate)
export function zitate(text) {
  const bereiche = [];
  const paare = [['„', '“'], ['»', '«'], ['«', '»'], ['‚', '‘'], ['"', '"'], ['“', '”']];
  for (const [auf, zu] of paare) {
    let i = 0;
    while ((i = text.indexOf(auf, i)) !== -1) {
      const j = text.indexOf(zu, i + 1);
      if (j === -1) break;
      bereiche.push([i, j + 1]);
      i = j + 1;
    }
  }
  return bereiche;
}
const imZitat = (bereiche, pos) => bereiche.some(([a, b]) => pos >= a && pos < b);

// Wortgrenze, die auch Umlaute und ß kennt (\b in JavaScript kennt nur a bis z)
const BW = String.raw`(?:(?<![\p{L}\p{N}])(?=[\p{L}\p{N}])|(?<=[\p{L}\p{N}])(?![\p{L}\p{N}]))`;
const R = (src, fl = 'giu') => new RegExp(src.replace(/\\b/g, BW).replace(/\\w/g, String.raw`[\p{L}\p{N}]`), fl);

// ---------- Wortlisten
const STOPP = new Set(`der die das des dem den ein eine einer eines einem einen kein keine keiner keines keinem keinen
ich du er sie es wir ihr mich dich sich uns euch mir dir ihm ihn ihnen man jemand niemand etwas nichts
mein meine meiner meines meinem meinen dein deine sein seine seiner seines seinem seinen ihre ihrer ihres ihrem ihren unser unsere euer eure
dieser diese dieses diesem diesen jener jene jenes welcher welche welches welchem welchen dessen deren derer
alle aller alles allem allen viele vieler vielen viel wenige wenig einige einiger einigen manche mancher manchen jede jeder jedes jedem jeden mehr meisten selbst selber andere anderen anderer anderes
sein bin bist ist sind seid war waren warst gewesen wäre wären haben habe hast hat habt hatte hatten gehabt hätte hätten
werden werde wirst wird werdet wurde wurden geworden würde würden würdest
können kann kannst könnt konnte konnten könnte könnten müssen muss musst müsst musste mussten müsste müssten
sollen soll sollst sollt sollte sollten wollen will willst wollt wollte wollten dürfen darf darfst durfte durften dürfte dürften mögen mag möchte möchten
an auf aus bei bis durch für gegen hinter in mit nach neben ohne seit über um unter von vor während wegen zu zwischen zum zur beim vom im ins am ans aufs außer gegenüber trotz innerhalb außerhalb statt anstatt laut
und oder aber denn sondern doch sowie dass weil wenn als ob obwohl damit sodass falls nachdem bevor während indem wie wo was wer wann warum
auch noch schon immer nicht sehr nur dann daher dort hier heute also jetzt sogar zudem bereits nämlich jedoch dabei darauf darin davon dazu dadurch deshalb deswegen trotzdem außerdem
ebenfalls einmal wieder ganz gar mehr weniger oft sehr eher etwa`.split(/\s+/));

// Füllwörter und Umgangssprache: Einzelwörter
const ADJ = ['', 'e', 'en', 'er', 'es', 'em'];
const formen = (basis, endungen = ['']) => endungen.map((e) => basis + e);
const SC4_WOERTER = [
  { formen: ['ja'], ersatz: 'streichen', fehl: '„Ja sogar“ ist als Steigerung richtig („Er ist enttäuscht, ja sogar wütend.“). Auch „Ja“ als Antwort in wörtlicher Rede darf stehen.', ja: true },
  { formen: ['halt'], ersatz: 'streichen' },
  { formen: formen('eben', ADJ), ersatz: 'streichen', fehl: 'Ein Fehlalarm ist es, wenn „eben“ flach bedeutet („eine ebene Fläche“) oder gerade eben („Er ist eben angekommen.“).' },
  { formen: ['irgendwie'], ersatz: 'streichen oder genauer benennen' },
  { formen: ['irgendwas'], ersatz: 'etwas' },
  { formen: ['irgendwer'], ersatz: 'jemand' },
  { formen: ['eigentlich'], ersatz: 'streichen', fehl: 'Ein Fehlalarm ist es, wenn „eigentlich“ ursprünglich oder im Grunde bedeutet („Eigentlich wollte sie bleiben, doch dann …“).' },
  { formen: ['wirklich'], ersatz: 'streichen oder „tatsächlich“', fehl: 'Ein Fehlalarm ist es, wenn betont werden soll, dass etwas zutrifft („Ob das wirklich so ist, bleibt offen.“).' },
  { formen: ['mal'], ersatz: 'streichen', klein: true, fehl: 'Ein Fehlalarm ist es in Rechnungen („drei mal vier“).' },
  { formen: ['stark'], ersatz: 'sehr, besonders, deutlich', fehl: 'Bei Verben ist „stark“ richtig: „stark gestiegen“, „stark verändert“, „stark betont“.' },
  { formen: ['richtig'], ersatz: 'sehr, besonders', vorWort: true, fehl: 'Ein Fehlalarm ist es, wenn „richtig“ korrekt bedeutet („richtig erkannt“, „richtig verstanden“).' },
  { formen: ['extrem'], ersatz: 'besonders, sehr', fehl: 'In sachlichen Zusammenhängen ist „extrem“ in Ordnung („extrem niedrige Temperaturen“ in einem Sachtext).' },
  { formen: formen('total', ADJ), ersatz: 'völlig, vollständig', fehl: 'Als Fachbegriff ist „total“ richtig („totale Sonnenfinsternis“).' },
  { formen: formen('voll', ADJ), ersatz: 'sehr, völlig', fehl: 'Ein Fehlalarm ist es, wenn „voll“ gefüllt bedeutet („ein volles Glas“, „der Saal war voll“).' },
  { formen: formen('echt', ADJ), ersatz: 'sehr, tatsächlich', fehl: 'Ein Fehlalarm ist es, wenn „echt“ nicht gefälscht bedeutet („ein echtes Gemälde“).' },
  { formen: ['mega', 'super', ...formen('krass', ADJ), ...formen('cool', ADJ)], ersatz: 'genauere Beschreibung' },
  { formen: ['ziemlich'], ersatz: 'streichen oder genauer benennen' },
  { formen: ['quasi', 'sozusagen'], ersatz: 'streichen' },
  { formen: ['sowieso'], ersatz: 'ohnehin' },
  { formen: ['sachen', 'ding', 'dinge', 'dingen', 'zeug'], ersatz: 'genaues Nomen', fehl: 'Als philosophischer Begriff ist „Ding“ richtig („das Ding an sich“).' },
  { formen: ['leute', 'leuten'], ersatz: 'Menschen, Personen, die Figuren' },
  { formen: ['typ', 'typen'], ersatz: 'Mann, Figur', fehl: 'Ein Fehlalarm ist es, wenn „Typ“ Art bedeutet („ein neuer Typ von Roman“, „Charaktertyp“).' },
  { formen: ['sauer'], ersatz: 'verärgert, wütend', fehl: 'Als Geschmack ist „sauer“ richtig („Die Milch ist sauer.“).' },
  { formen: formen('mies', ADJ), ersatz: 'schlecht' },
  { formen: ['nix'], ersatz: 'nichts' },
  { formen: ['kriegen', 'kriege', 'kriegst', 'kriegt', 'kriegte', 'kriegten', 'gekriegt'], ersatz: 'bekommen, erhalten' },
  { formen: ['checken', 'checke', 'checkst', 'checkt', 'checkte', 'checkten', 'gecheckt'], ersatz: 'verstehen, nachvollziehen', fehl: 'In Technik-Zusammenhängen ist „checken“ im Sinne von überprüfen üblich.' },
  { formen: ['rüber', 'rüberkommen', 'rüberkommt', 'rüberkam', 'rübergekommen'], ersatz: 'wirken' },
  { formen: ['labern', 'laber', 'laberst', 'labert', 'laberte', 'laberten', 'gelabert'], ersatz: 'reden, sprechen' },
  { formen: ['okay', 'ok'], ersatz: 'in Ordnung, angemessen' },
];
const SC4_INDEX = new Map();
for (const e of SC4_WOERTER) for (const f of e.formen) SC4_INDEX.set(f, e);

// Wendungen aus mehreren Wörtern
const SC4_WENDUNGEN = [
  { re: R(String.raw`\bein\s+bisschen\b`, 'giu'), ersatz: 'etwas' },
  { re: R(String.raw`\bso\s+ein(?:e|en|em|er)?\b`, 'giu'), ersatz: 'ein solcher, eine solche, ein solches', fehl: 'In wörtlicher Rede darf es stehen („So ein Unglück!“).' },
  { re: R(String.raw`\bso\s+richtig\b`, 'giu'), ersatz: 'streichen oder „wirklich“' },
  { re: R(String.raw`\b(?:und|oder)\s+so(?=\s*(?:[.,;:!?)]|$))`, 'giu'), ersatz: 'streichen oder genauer benennen', fehl: '„Oder so“ ist Teil von „so oder so“ (= in jedem Fall).', soOderSo: true },
  { re: R(String.raw`\bganz\s+schön\b`, 'giu'), ersatz: 'ziemlich, recht, deutlich' },
  { re: R(String.raw`\bganz\s+viele?\b`, 'giu'), ersatz: 'zahlreiche, viel' },
  { re: R(String.raw`\beinfach\s+(?:nur|so)\b`, 'giu'), ersatz: 'streichen' },
  { re: R(String.raw`\bnun\s+mal\b`, 'giu'), ersatz: 'streichen' },
  { re: R(String.raw`\bschon\s+(?:ziemlich|sehr|recht)\b`, 'giu'), ersatz: 'streichen oder „durchaus“' },
  { re: R(String.raw`\bkeinen\s+Bock\b`, 'giu'), ersatz: 'keine Lust' },
  { re: R(String.raw`\bBock\s+(?:haben|habe|hast|hat|hatte|hatten|hätte)\b`, 'giu'), ersatz: 'Lust haben' },
];

// Ungenaue Verben
const SC5_VERBEN = [
  { formen: ['macht', 'machen', 'machte', 'machten', 'gemacht', 'mache', 'machst', 'tut', 'tun', 'tat', 'taten', 'getan'], vorschlag: 'erzeugen, bewirken, durchführen, treffen (eine Entscheidung), üben (Kritik)' },
  { formen: ['sagt', 'sagen', 'sagte', 'sagten', 'gesagt'], vorschlag: 'erklären, betonen, behaupten, entgegnen, fordern' },
  { formen: ['meint', 'meinen', 'meinte', 'meinten'], vorschlag: 'vertritt die Ansicht, ist der Auffassung', meinen: true },
  { formen: ['findet', 'finde', 'finden', 'fand', 'fanden'], vorschlag: 'halten für, beurteilen als', finden: true },
];
const SC5_INDEX = new Map();
for (const v of SC5_VERBEN) for (const f of v.formen) SC5_INDEX.set(f, v);

// Bekannte Vermischungen
const MACHEN = '(?:macht|machen|machte|machten|gemacht)';
const HABEN = '(?:hat|haben|hatte|hatten|hätte)';
const SC6_MUSTER = [
  { re: R(String.raw`\bhandel(?:t|n|te|ten)\s+(?:es\s+)?um\b`, 'giu'), text: 'Vermischung: Es heißt ‚Der Text handelt von …‘ oder ‚Im Text geht es um …‘.' },
  { re: R(String.raw`\bhandel(?:t|n|te|ten)\s+über\b`, 'giu'), text: 'Es heißt ‚handelt von‘. ‚Über‘ passt zu ‚berichtet über‘.' },
  { re: R(String.raw`\b(?:geht|ging)\s+(?:es\s+)?von\b`, 'giu'), text: 'Vermischung: ‚Es geht um …‘ oder ‚Der Text handelt von …‘.', nichtMit: R(String.raw`\baus\b`, 'iu') },
  { nomen: 'Rolle', verben: `(?:${HABEN}|${MACHEN})`, text: 'Eine Rolle ‚spielt‘ man.', nichtMit: R(String.raw`\b(?:spiel\w*|gespielt|übernomm\w*|übernehm\w*|übernimmt|inne)\b`, 'iu') },
  { nomen: 'Entscheidung', verben: MACHEN, text: 'Eine Entscheidung ‚trifft‘ man.' },
  { nomen: 'Kritik', verben: MACHEN, text: 'Kritik ‚übt‘ oder ‚äußert‘ man.' },
  { nomen: 'Beitrag', verben: MACHEN, text: 'Einen Beitrag ‚leistet‘ man.' },
  { re: R(String.raw`\bsorg(?:t|en|te|ten)\s+zu\b(?!\s+Hause)`, 'giu'), text: 'Vermischung: ‚sorgt für‘ oder ‚führt zu‘.' },
  { re: R(String.raw`\bappellier(?:t|en|te|ten)\b`, 'giu'), text: 'Man appelliert ‚an‘ jemanden.', ohneAn: true },
  { re: R(String.raw`\b(?:bezieh(?:t|en)|bezog(?:en)?)\s+sich\s+(?:an|zu)\b`, 'giu'), text: 'Es heißt ‚bezieht sich auf‘.' },
  { re: R(String.raw`\b(?:leide(?:t|n|te|ten)?|litt|litten)\s+von\b`, 'giu'), text: 'Es heißt ‚leidet unter‘ (bei Umständen) oder ‚leidet an‘ (bei Krankheiten).' },
  { re: R(String.raw`\bsich\s+(?:[\p{L}\p{N}-]+[,]?\s+){0,6}?über\b[^.;:!?]*?\bauseinander\w*`, 'giu'), text: '‚Sich auseinandersetzen‘ verlangt ‚mit‘.', ohneMit: true },
];

const WEIL_SUBJEKT = 'ich|du|er|sie|es|wir|ihr|man|das|der|die|dies|dieser|diese|dieses|jemand|niemand';
const WEIL_VERB = 'bin|bist|ist|sind|seid|war|waren|warst|habe|hast|hat|haben|habt|hatte|hatten|werde|wirst|wird|werden|wurde|wurden|kann|kannst|können|konnte|konnten|muss|musst|müssen|musste|mussten|soll|sollst|sollen|sollte|sollten|will|willst|wollen|wollte|wollten|darf|darfst|dürfen|durfte|durften|mag|möchte|möchten';
const SC7_RE = R(`\\bweil,?\\s+(?:${WEIL_SUBJEKT})\\s+(?:${WEIL_VERB})\\b`);

const SC9_OHNE_KOMMA = new Set(['was', 'wobei', 'weshalb', 'weswegen', 'wodurch', 'womit', 'weil', 'obwohl', 'dass', 'damit', 'sodass']);

const PRONOMEN = new Set(['er', 'sie', 'es', 'ihm', 'ihr', 'ihn', 'ihnen', 'sein', 'seine', 'seiner', 'seines', 'seinem', 'seinen', 'ihre', 'ihrer', 'ihres', 'ihrem', 'ihren', 'dessen', 'deren']);
const VOR_INFINITIV = new Set(['kann', 'könnte', 'können', 'muss', 'müssen', 'soll', 'sollte', 'sollen', 'wird', 'werden', 'würde', 'würden', 'mag', 'dürfte', 'zu', 'will', 'wollen', 'scheint', 'scheinen']);

const NOMINAL = /(?:ung|ungen|heit|heiten|keit|keiten|ion|ionen|tät|täten)$/u;

// ---------- Hilfen
const quote = (s) => `‚${s}‘`;
const plural = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;

// Wortstamm für Wiederholungen: gängige Endungen ab, dann vergleichen
const ENDUNGEN = ['test', 'ten', 'en', 'em', 'es', 'et', 'st', 'te', 'e', 'n', 's', 't'];
function stamm(k) {
  for (const e of ENDUNGEN) if (k.endsWith(e) && k.length - e.length >= 4) return k.slice(0, -e.length);
  return k;
}
function gleichesWort(a, b) {
  if (a.slice(0, 5) !== b.slice(0, 5)) return false;
  const x = stamm(a);
  const y = stamm(b);
  if (x === y) return true;
  const [kurz, lang] = x.length <= y.length ? [x, y] : [y, x];
  return lang.startsWith(kurz) && lang.length - kurz.length <= 2;
}
const inhaltswort = (w) => w.k.length >= 4 && !STOPP.has(w.k) && !/^\d+$/.test(w.k);

// Teilsatz um eine Position: bis zum nächsten Komma oder Satzzeichen
function teilsatz(text, s, e) {
  let a = s;
  while (a > 0 && !/[,.;:!?]/.test(text[a - 1])) a--;
  let b = e;
  while (b < text.length && !/[,.;:!?]/.test(text[b])) b++;
  return [a, b];
}

// ---------- Scannen
export function scannen(text) {
  const liste = saetze(text);
  const zit = zitate(text);
  const befunde = [];
  const dazu = (code, stellen, hinweis, extra = {}) => {
    const r = REGELN[code];
    const [s, e] = [stellen[0][0], stellen[stellen.length - 1][1]];
    befunde.push({ code, zeichen: r.zeichen, stufe: r.stufe, stellen, flaeche: true, ausschnitt: text.slice(s, e), text: hinweis, fehlalarm: r.fehlalarm, ...extra });
  };
  const ausgenommen = (satz, pos) => satz.frage || imZitat(zit, pos);
  const belegt = []; // Stellen, die schon eine genauere Regel meldet
  const frei = (s, e) => !belegt.some(([a, b]) => s < b && e > a);

  liste.forEach((satz) => {
    const n = satz.w.length;
    const kommas = (satz.text.match(/,/g) || []).length;

    // SC1, SC2: ganzer Satz
    if (n > 25) dazu('SC1', [[satz.s, satz.e]], `Dieser Satz hat ${n} Wörter. Lange Sätze sind schwer zu lesen. Prüfe, ob du ihn teilen kannst.`, { flaeche: false, ausschnitt: satz.text });
    if (kommas >= 4) dazu('SC2', [[satz.s, satz.e]], `Dieser Satz enthält ${kommas} Kommas. Das kann auf Einschübe oder Verschachtelungen hindeuten.`, { flaeche: false, ausschnitt: satz.text });

    // SC6: bekannte Vermischungen (vor SC5, damit „Entscheidung macht“ nur einmal gemeldet wird)
    for (const m of SC6_MUSTER) {
      const treffer = [];
      if (m.re) {
        m.re.lastIndex = 0;
        let t;
        while ((t = m.re.exec(satz.text))) treffer.push([satz.s + t.index, satz.s + t.index + t[0].length]);
      } else {
        const nach = R(`\\b${m.nomen}\\s+${m.verben}\\b`);
        const vor = R(`\\b${m.verben}\\s+(?:[\\p{L}\\p{N}-]+\\s+){0,3}?${m.nomen}\\b`);
        for (const re of [nach, vor]) {
          let t;
          while ((t = re.exec(satz.text))) treffer.push([satz.s + t.index, satz.s + t.index + t[0].length]);
        }
      }
      for (const [s, e] of treffer) {
        const [a, b] = teilsatz(text, s, e);
        if (m.nichtMit && m.nichtMit.test(text.slice(e, b))) continue;
        if (m.nomen && m.nichtMit && m.nichtMit.test(text.slice(a, b))) continue;
        if (m.ohneMit && R(String.raw`\bmit\b`, 'iu').test(text.slice(s, e))) continue;
        if (m.ohneAn && R(String.raw`\ban\b`, 'iu').test(text.slice(e, b))) continue;
        if (!frei(s, e)) continue;
        belegt.push([s, e]);
        dazu('SC6', [[s, e]], m.text);
      }
    }

    // SC7: „weil“ mit Verb an zweiter Stelle
    SC7_RE.lastIndex = 0;
    let t;
    while ((t = SC7_RE.exec(satz.text))) {
      const s = satz.s + t.index;
      if (ausgenommen(satz, s)) continue;
      belegt.push([s, s + t[0].length]);
      dazu('SC7', [[s, s + t[0].length]], 'Nach ‚weil‘ steht das konjugierte Verb am Ende (rechte Satzklammer). Also ‚weil sie … will‘ statt ‚weil sie will …‘.');
    }

    // SC8: „wenn … würde“ im selben Teilsatz
    satz.w.forEach((w, i) => {
      if (w.k !== 'wenn') return;
      for (let j = i + 1; j < n; j++) {
        if (/[,;:]/.test(text.slice(satz.w[j - 1].e, satz.w[j].s))) break;
        if (/^würde(?:n|st|t)?$/.test(satz.w[j].k)) {
          dazu('SC8', [[w.s, satz.w[j].e]], 'In wenn-Sätzen steht in Texten meist kein ‚würde‘. Besser: ‚Wenn er Zeit hätte, …‘ statt ‚Wenn er Zeit haben würde, …‘.');
          break;
        }
      }
    });

    // SC4: Wendungen, dann Einzelwörter
    for (const m of SC4_WENDUNGEN) {
      m.re.lastIndex = 0;
      let x;
      while ((x = m.re.exec(satz.text))) {
        const s = satz.s + x.index;
        const e = s + x[0].length;
        if (ausgenommen(satz, s) || !frei(s, e)) continue;
        if (m.soOderSo && R(String.raw`\bso\s+$`, 'iu').test(text.slice(Math.max(0, s - 4), s))) continue;
        belegt.push([s, e]);
        dazu('SC4', [[s, e]], `${quote(x[0])} klingt umgangssprachlich oder ist ein Füllwort. Vorschlag: ${m.ersatz}.`, m.fehl ? { fehlalarm: m.fehl } : {});
      }
    }
    satz.w.forEach((w, i) => {
      const eintrag = SC4_INDEX.get(w.k);
      if (!eintrag || ausgenommen(satz, w.s) || !frei(w.s, w.e)) return;
      const naechstes = satz.w[i + 1];
      const zwischen = naechstes ? text.slice(w.e, naechstes.s) : '';
      if (eintrag.klein && w.w !== w.k) return;
      if (eintrag.vorWort && (!naechstes || /\S/.test(zwischen))) return;
      if (eintrag.ja) {
        if (i === 0 && /^\s*,/.test(text.slice(w.e))) return;
        if (naechstes && naechstes.k === 'sogar') return;
      }
      belegt.push([w.s, w.e]);
      dazu('SC4', [[w.s, w.e]], `${quote(w.w)} klingt umgangssprachlich oder ist ein Füllwort. Vorschlag: ${eintrag.ersatz}.`, eintrag.fehl ? { fehlalarm: eintrag.fehl } : {});
    });

    // SC5: ungenaue Verben
    satz.w.forEach((w, i) => {
      const v = SC5_INDEX.get(w.k);
      if (!v || ausgenommen(satz, w.s) || !frei(w.s, w.e)) return;
      const naechstes = satz.w[i + 1];
      // „meinen Freund“: Possessivpronomen, kein Verb
      if (v.meinen && naechstes && /^\p{Lu}/u.test(naechstes.w) && !/[,;:]/.test(text.slice(w.e, naechstes.s))) return;
      // „findet … statt“
      if (v.finden && R(String.raw`\bstatt\b`, 'iu').test(text.slice(w.e, teilsatz(text, w.s, w.e)[1]))) return;
      dazu('SC5', [[w.s, w.e]], `${quote(w.w)} ist oft zu ungenau. Gibt es ein treffenderes Verb? Vorschläge: ${v.vorschlag}.`);
    });

    // SC9: Satz beginnt wie ein Nebensatz
    const erstes = satz.w[0];
    if (erstes && !satz.frage && !imZitat(zit, satz.s) && kommas === 0 && SC9_OHNE_KOMMA.has(erstes.k)) {
      dazu('SC9', [[satz.s, satz.e]], 'Dieser Satz beginnt wie ein Nebensatz. Kann er allein stehen?', { flaeche: false, ausschnitt: satz.text });
    }

    // SC11: Nominalstil
    const nomen = satz.w.filter((w) => /^\p{Lu}/u.test(w.w) && w.k.length >= 6 && NOMINAL.test(w.k));
    if (nomen.length >= 4) {
      dazu('SC11', nomen.map((w) => [w.s, w.e]), `Viele Nomen auf -ung, -heit, -keit in einem Satz (${nomen.map((w) => w.w).join(', ')}). Das kann schwerfällig wirken (Nominalstil).`, { ausschnitt: nomen.map((w) => w.w).join(' · ') });
    }
  });

  // SC3: gleicher Satzanfang in zwei aufeinanderfolgenden Sätzen
  const anfangBelegt = new Set();
  for (let i = 1; i < liste.length; i++) {
    const a = liste[i - 1].w;
    const b = liste[i].w;
    if (!a.length || !b.length) continue;
    let laenge = 0;
    if (a[0].k === b[0].k) laenge = inhaltswort(a[0]) ? 1 : (a[1] && b[1] && a[1].k === b[1].k ? 2 : 0);
    if (!laenge) continue;
    const anfang = b.slice(0, laenge);
    for (const w of [...a.slice(0, laenge), ...anfang]) anfangBelegt.add(w.s);
    dazu('SC3', [[a[0].s, a[laenge - 1].e], [b[0].s, b[laenge - 1].e]], `Zwei Sätze hintereinander beginnen mit ${quote(text.slice(b[0].s, b[laenge - 1].e))}.`, { ausschnitt: text.slice(b[0].s, b[laenge - 1].e) });
  }

  // SC3: gleiches Inhaltswort im selben oder im nächsten Satz (eine Meldung je Wortgruppe)
  const gemeldet = new Set();
  liste.forEach((satz, i) => {
    const kandidaten = [...satz.w, ...(liste[i + 1] ? liste[i + 1].w : [])].filter((w) => inhaltswort(w) && !anfangBelegt.has(w.s));
    satz.w.forEach((w) => {
      if (!inhaltswort(w) || anfangBelegt.has(w.s) || gemeldet.has(w.s)) return;
      const gruppe = kandidaten.filter((x) => x.s !== w.s && !gemeldet.has(x.s) && gleichesWort(w.k, x.k));
      if (!gruppe.length) return;
      // Kette weiterführen: weitere Vorkommen im jeweils nächsten Satz
      const alle = [w, ...gruppe];
      for (const x of alle) gemeldet.add(x.s);
      alle.sort((p, q) => p.s - q.s);
      dazu('SC3', alle.map((x) => [x.s, x.e]), `${quote(w.w)} steht ${alle.length === 2 ? 'zweimal' : `${alle.length}-mal`} kurz hintereinander.`, { ausschnitt: alle.map((x) => x.w).join(' … ') });
    });
  });

  // SC10: viele Pronomen in zwei aufeinanderfolgenden Sätzen
  const pron = liste.map((satz) => satz.w.filter((w, j) => PRONOMEN.has(w.k) && !(w.k === 'sein' && j > 0 && VOR_INFINITIV.has(satz.w[j - 1].k))));
  const fenster = liste.length === 1 ? [[0]] : liste.slice(1).map((_, i) => [i, i + 1]);
  let offen = null;
  const abschliessen = () => {
    if (!offen) return;
    const stellen = [...offen.values()].sort((p, q) => p.s - q.s);
    dazu('SC10', stellen.map((w) => [w.s, w.e]), `Hier stehen ${stellen.length} Pronomen dicht beieinander. Ist überall klar, worauf sie sich beziehen?`, { ausschnitt: stellen.map((w) => w.w).join(' · ') });
    offen = null;
  };
  for (const f of fenster) {
    const w = f.flatMap((i) => pron[i]);
    if (w.length >= 4) {
      offen = offen || new Map();
      for (const x of w) offen.set(x.s, x);
    } else abschliessen();
  }
  abschliessen();

  befunde.sort((p, q) => p.stellen[0][0] - q.stellen[0][0] || p.stellen[0][1] - q.stellen[0][1]);
  // Schlüssel: Regel und Ausschnitt, gleiche Ausschnitte durchgezählt
  const zaehler = {};
  for (const b of befunde) {
    const basis = `${b.code}|${b.ausschnitt.toLowerCase().replace(/\s+/g, ' ')}`;
    zaehler[basis] = (zaehler[basis] || 0) + 1;
    b.schluessel = `${basis}|${zaehler[basis]}`;
  }
  return { saetze: liste, befunde };
}

// Lampe: grün ohne Hinweise, gelb bei 1 bis 2, rot ab 3
export const lampe = (n) => (n === 0 ? 'gruen' : n <= 2 ? 'gelb' : 'rot');
export { plural };
