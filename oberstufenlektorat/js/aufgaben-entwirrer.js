// Abteilung „Satz-Entwirrer“: zu lange, verschachtelte Sätze in gut lesbare Sätze zerlegen.
// Alle Texte und Namen sind erfunden. Alles Feedback ist regelbasiert oder vorformuliert, keine KI.
//
// Teil A „Kurze Wiederholung“ (W1–W4): Formate wie Teil C und D der Satzbau-Werkstatt, je ein Versuch.
// Teil B „Schnippeln“ (S1–S8): selbst schneiden, dann jeden neuen Satz umbauen.
//
// Schreibweise der Schnippel-Aufgaben: siehe js/entwirrer-regeln.js. Kurzformen:
//   r(text, erkl) ✔ · m(text, erkl) ◐ · f(text, 'U1') ✘ mit Standardtext · f(text, 'eigener Text') ✘ mit eigenem Text
//   f(text, 'U3', 'In denen') setzt das Wort in den Standardtext ein.

const r = (text, erkl) => ({ s: 'r', text, erkl });
const m = (text, erkl) => ({ s: 'm', text, erkl });
const f = (text, x, fuell) => (/^U\d$/.test(x) ? { s: 'f', text, u: x, fuell } : { s: 'f', text, erkl: x });

export const TEILE = [
  { id: 'a', titel: 'Kurze Wiederholung', text: 'Vier Aufgaben wie in Teil C und D der Satzbau-Werkstatt: die beste Fassung wählen und Anschlüsse wählen.' },
  { id: 'b', titel: 'Schnippeln', text: 'Acht lange Sätze von leicht bis schwer. Du entscheidest selbst, wo du schneidest, und baust jeden neuen Satz um.' },
];

// Hinweis am Anfang von Teil A
export const HINWEIS = 'Kurze Wiederholung: Diese Aufgaben kennst du in ähnlicher Form aus der Satzbau-Werkstatt (Teil C und D). Falls du die noch nicht bearbeitet hast, mach das am besten zuerst. Dort werden die Grundlagen erklärt.';

// ---------- Teil A: Kurze Wiederholung
const WIEDERHOLUNG = [
  {
    titel: 'Beste Fassung wählen',
    ausgang: 'Der Erzähler, der die Ereignisse, die sich in einem kleinen Dorf, in dem jeder jeden kennt, abspielen, aus der Rückschau schildert, kommentiert das Verhalten der Dorfbewohner immer wieder ironisch.',
    schritte: [{
      frage: 'Welche Überarbeitung ist am besten?',
      optionen: [
        r('Die Handlung spielt in einem kleinen Dorf, in dem jeder jeden kennt. Der Erzähler schildert die Ereignisse aus der Rückschau und kommentiert das Verhalten der Dorfbewohner immer wieder ironisch.'),
        m('Der Erzähler, der die Ereignisse in einem kleinen Dorf, in dem jeder jeden kennt, aus der Rückschau schildert, kommentiert das Verhalten der Dorfbewohner immer wieder ironisch.', 'Ein Einschub weniger, aber es stecken immer noch zwei Einschübe ineinander, bevor das Verb ‚kommentiert‘ kommt.'),
        f('Es gibt ein Dorf. Dort kennt jeder jeden. Ein Erzähler erzählt. Er erzählt im Rückblick. Er kommentiert ironisch.', 'Zu viele kurze Sätze, ‚erzählt‘ wiederholt sich, und wessen Verhalten kommentiert wird, fehlt.'),
        f('Weil im Dorf jeder jeden kennt, kommentiert der Erzähler das Verhalten der Dorfbewohner ironisch.', 'Hier wurde ein ‚weil‘-Zusammenhang erfunden, und die Rückschau fehlt.'),
      ],
    }],
  },
  {
    titel: 'Beste Fassung wählen',
    ausgang: 'Viele Experten, die sich mit den Folgen von sozialen Netzwerken, die besonders bei Jugendlichen, die oft mehrere Stunden täglich online sind, beliebt sind, beschäftigen, warnen vor einer Abhängigkeit.',
    schritte: [{
      frage: 'Welche Überarbeitung ist am besten?',
      optionen: [
        r('Soziale Netzwerke sind besonders bei Jugendlichen beliebt, die oft mehrere Stunden täglich online sind. Viele Experten, die sich mit den Folgen beschäftigen, warnen vor einer Abhängigkeit.'),
        m('Viele Experten warnen angesichts der hohen täglichen Nutzungsdauer sozialer Netzwerke durch Jugendliche vor einer Abhängigkeit.', 'Kurz, aber Nominalstil: ‚der hohen täglichen Nutzungsdauer sozialer Netzwerke durch Jugendliche‘ ist eine schwer lesbare Kette von Nomen.'),
        f('Viele Jugendliche sind mehrere Stunden online, weil Experten vor einer Abhängigkeit warnen.', 'Der Zusammenhang ist auf den Kopf gestellt.'),
        f('Viele Experten beschäftigen sich mit sozialen Netzwerken, und die sind bei Jugendlichen beliebt, und die sind oft mehrere Stunden online, und die Experten warnen vor Abhängigkeit.', 'Eine Kette aus ‚und‘, dazu mündliches ‚die sind‘. Außerdem sind jetzt die Netzwerke online statt der Jugendlichen.'),
      ],
    }],
  },
  {
    titel: 'Anschlüsse wählen',
    ausgang: 'Die Ministerin kündigte an, die Schulen besser auszustatten, was Lehrerverbände zwar begrüßten, aber für unzureichend hielten, weil die Mittel nur für zwei Jahre reichen.',
    vorgabe: 'Die Ministerin kündigte an, die Schulen besser auszustatten.',
    schritte: [
      {
        frage: 'Satz 2 wählen',
        optionen: [
          r('Lehrerverbände begrüßten das zwar, hielten es aber für unzureichend.'),
          m('Lehrerverbände begrüßten die Ankündigung zwar, hielten die Ankündigung aber für unzureichend.', 'Korrekt, aber ‚die Ankündigung‘ steht zweimal (Wiederholung). Beim zweiten Mal genügt ‚sie‘.'),
          f('Was Lehrerverbände zwar begrüßten, aber für unzureichend hielten.', 'Ein Satz mit ‚was‘ ist ein Nebensatz und kann nicht allein stehen.'),
        ],
      },
      {
        frage: 'Satz 3 wählen',
        optionen: [
          r('Die Mittel reichen nämlich nur für zwei Jahre.'),
          r('Denn die Mittel reichen nur für zwei Jahre.'),
          f('Deshalb reichen die Mittel nur für zwei Jahre.', '‚Deshalb‘ macht die Kritik zur Ursache. Es ist aber umgekehrt: Die kurze Laufzeit ist der Grund für die Kritik.'),
          f('Weil die Mittel nur für zwei Jahre reichen.', 'Ein Satz mit ‚weil‘ ist ein Nebensatz und kann nicht allein stehen.'),
        ],
      },
    ],
  },
  {
    titel: 'Anschlüsse wählen',
    ausgang: 'Die Autorin beschreibt die Großstadt als laut und hektisch, wodurch beim Leser ein Gefühl der Überforderung entsteht, das durch die vielen kurzen Sätze, die das Tempo erhöhen, noch verstärkt wird.',
    vorgabe: 'Die Autorin beschreibt die Großstadt als laut und hektisch.',
    schritte: [
      {
        frage: 'Satz 2 wählen',
        optionen: [
          r('Dadurch entsteht beim Leser ein Gefühl der Überforderung.'),
          f('Wodurch beim Leser ein Gefühl der Überforderung entsteht.', 'Ein Satz mit ‚wodurch‘ ist ein Nebensatz und kann nicht allein stehen.'),
          f('Dadurch beim Leser ein Gefühl der Überforderung entsteht.', 'Beim Umbau zum Hauptsatz muss das Verb von hinten (rechte Satzklammer) an die zweite Stelle (linke Satzklammer): ‚Dadurch entsteht …‘.'),
        ],
      },
      {
        frage: 'Satz 3 wählen',
        optionen: [
          r('Die vielen kurzen Sätze verstärken diesen Eindruck noch, weil sie das Tempo erhöhen.'),
          r('Verstärkt wird dieser Eindruck durch die vielen kurzen Sätze, die das Tempo erhöhen.'),
          m('Die vielen kurzen Sätze verstärken das noch.', 'Korrekt, aber ‚das‘ ist unklar (die Großstadt? das Gefühl?), und die Information zum Tempo fehlt.'),
          f('Das durch die vielen kurzen Sätze noch verstärkt wird.', 'Das ist ein Relativsatz. Er kann nicht allein stehen.'),
        ],
      },
    ],
  },
];

// ---------- Teil B: Schnippeln
const SCHNIPPELN = [
  // S1
  {
    titel: 'Anhänge abschneiden', stufe: 'leicht',
    satz: 'Die Autorin kritisiert die hohen Mieten in Großstädten, die sich viele Familien kaum noch leisten können, weshalb immer mehr Menschen ins Umland ziehen, wo der Wohnraum zwar günstiger ist, die Wege zur Arbeit aber deutlich länger sind.',
    teile: [
      { id: 'K', text: 'Die Autorin kritisiert die hohen Mieten in Großstädten' },
      { id: 'A1', text: 'die sich viele Familien kaum noch leisten können', schnitt: { s: 'm', n: 'N3' } },
      { id: 'A2', text: 'weshalb immer mehr Menschen ins Umland ziehen', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A3', text: 'wo der Wohnraum zwar günstiger ist', schnitt: { s: 'r', erkl: 'Hier beginnt eine neue Beschreibung: wie es im Umland ist. Ein eigener Satz macht das klarer.' } },
      { id: 'A3b', text: 'die Wege zur Arbeit aber deutlich länger sind', schnitt: { s: 'f', n: 'N2', paar: 'zwar … aber' } },
    ],
    umfasst: { A3: ['A3b'] },
    umbau: {
      A1: [
        r('Viele Familien können sie sich kaum noch leisten.'),
        f('Die sich viele Familien kaum noch leisten können.', 'U1'),
        f('Viele Familien sie sich kaum noch leisten können.', 'U2'),
      ],
      A2: [
        r('Deshalb ziehen immer mehr Menschen ins Umland.'),
        f('Weshalb immer mehr Menschen ins Umland ziehen.', 'U1'),
        f('Deshalb immer mehr Menschen ins Umland ziehen.', 'U2'),
        f('Trotzdem ziehen immer mehr Menschen ins Umland.', '‚Trotzdem‘ drückt einen Gegensatz aus. Der Umzug ist aber die Folge der hohen Mieten, also ‚deshalb‘.'),
      ],
      A3: [
        r('Dort ist der Wohnraum zwar günstiger, die Wege zur Arbeit sind aber deutlich länger.'),
        r('Der Wohnraum ist dort zwar günstiger, aber die Wege zur Arbeit sind deutlich länger.'),
        f('Wo der Wohnraum zwar günstiger ist, die Wege zur Arbeit aber deutlich länger sind.', 'U1'),
        f('Dort der Wohnraum zwar günstiger ist, die Wege zur Arbeit aber deutlich länger sind.', 'U2'),
      ],
    },
    muster: ['A2', 'A3'],
    musterText: 'Die Autorin kritisiert die hohen Mieten in Großstädten, die sich viele Familien kaum noch leisten können. Deshalb ziehen immer mehr Menschen ins Umland. Dort ist der Wohnraum zwar günstiger, die Wege zur Arbeit sind aber deutlich länger.',
    merke: 'Weiterführende Nebensätze mit weshalb, wodurch, wo sind gute Schnittstellen. Beim Umbau wird aus „weshalb“ ein „deshalb“, aus „wo“ ein „dort“, und das Verb wandert nach vorn.',
  },
  // S2
  {
    titel: 'Was muss bleiben?', stufe: 'leicht bis mittel',
    satz: 'Der Erzähler macht deutlich, dass der Junge sich von seinen Eltern unverstanden fühlt, die ihm ständig Vorschriften machen, obwohl er bereits sechzehn ist, weshalb er sich immer mehr in seine eigene Welt zurückzieht.',
    teile: [
      { id: 'K', text: 'Der Erzähler macht deutlich' },
      { id: 'A1', text: 'dass der Junge sich von seinen Eltern unverstanden fühlt', schnitt: { s: 'f', n: 'N1', verb: 'macht deutlich', erkl: '‚Der Erzähler macht deutlich.‘ allein wäre unvollständig. Der dass-Satz sagt, was deutlich wird.' } },
      { id: 'A2', text: 'die ihm ständig Vorschriften machen', schnitt: { s: 'r', erkl: 'Hier beginnt eine neue Information über die Eltern. Ein eigener Satz entlastet den ersten.' } },
      { id: 'A3', text: 'obwohl er bereits sechzehn ist', schnitt: { s: 'm', erkl: 'Der obwohl-Satz darf bei den Vorschriften bleiben. Ein eigener Satz mit ‚dabei‘ ist aber auch möglich.' } },
      { id: 'A4', text: 'weshalb er sich immer mehr in seine eigene Welt zurückzieht', schnitt: { s: 'r', n: 'N4' } },
    ],
    umbau: {
      A2: [
        r('Diese machen ihm ständig Vorschriften, …'),
        m('Sie machen ihm ständig Vorschriften, …', 'Möglich. ‚Diese‘ zeigt aber noch deutlicher, dass die zuletzt genannten Eltern gemeint sind.'),
        f('Die machen ihm ständig Vorschriften, …', 'U3'),
        f('Diese ihm ständig Vorschriften machen, …', 'U2'),
      ],
      A3: [
        r('Dabei ist er bereits sechzehn.'),
        f('Obwohl er bereits sechzehn ist.', 'U1'),
        f('Trotzdem ist er bereits sechzehn.', '‚Trotzdem‘ dreht den Gegensatz um. Er ist nicht ‚trotz der Vorschriften‘ sechzehn. Der Gegensatz liegt darin, dass man einem Sechzehnjährigen eigentlich weniger vorschreibt. Das drückt ‚dabei‘ aus.'),
      ],
      A4: [
        r('Deshalb zieht er sich immer mehr in seine eigene Welt zurück.'),
        r('Er zieht sich deshalb immer mehr in seine eigene Welt zurück.'),
        f('Weshalb er sich immer mehr in seine eigene Welt zurückzieht.', 'U1'),
        f('Deshalb er sich immer mehr in seine eigene Welt zurückzieht.', 'U2'),
      ],
    },
    muster: ['A2', 'A4'],
    musterText: 'Der Erzähler macht deutlich, dass der Junge sich von seinen Eltern unverstanden fühlt. Diese machen ihm ständig Vorschriften, obwohl er bereits sechzehn ist. Deshalb zieht er sich immer mehr in seine eigene Welt zurück.',
    merke: 'Nicht jedes Komma ist eine Schnittstelle. Ein dass-Satz, der sagt, was jemand denkt, zeigt oder behauptet, gehört zu seinem Verb.',
  },
  // S3
  {
    titel: 'Einschub herauslösen', stufe: 'mittel',
    satz: 'Die Ministerin, die selbst zwei schulpflichtige Kinder hat, kündigte an, die Schulen digital besser auszustatten, was von Elternverbänden begrüßt wurde.',
    teile: [
      { id: 'K', text: 'Die Ministerin' },
      { id: 'E', text: 'die selbst zwei schulpflichtige Kinder hat', einschub: { s: 'm', erkl: 'Der Einschub ist kurz und darf bleiben. Herauslösen macht den Satz aber noch übersichtlicher.', ersatz: 'Sie kündigte an' } },
      { id: 'K2', text: 'kündigte an', nachEinschub: true },
      { id: 'A1', text: 'die Schulen digital besser auszustatten', schnitt: { s: 'f', n: 'N1', verb: 'kündigte an', erkl: 'Die Infinitivgruppe sagt, was sie ankündigte.' } },
      { id: 'A2', text: 'was von Elternverbänden begrüßt wurde', schnitt: { s: 'r', n: 'N4' } },
    ],
    umbau: {
      E: [
        r('Die Ministerin hat selbst zwei schulpflichtige Kinder.'),
        f('Die hat selbst zwei schulpflichtige Kinder.', 'U3'),
        f('Die Ministerin selbst zwei schulpflichtige Kinder hat.', 'U2'),
      ],
      A2: [
        r('Elternverbände begrüßten das.'),
        r('Dieser Plan wurde von Elternverbänden begrüßt.'),
        f('Was von Elternverbänden begrüßt wurde.', 'U1'),
        f('Das von Elternverbänden begrüßt wurde.', 'Das ist kein Hauptsatz, denn das Verb steht noch hinten (rechte Satzklammer). Richtig wäre ‚Das wurde von Elternverbänden begrüßt.‘ oder kürzer ‚Elternverbände begrüßten das.‘'),
      ],
    },
    muster: ['E', 'A2'],
    musterText: 'Die Ministerin hat selbst zwei schulpflichtige Kinder. Sie kündigte an, die Schulen digital besser auszustatten. Elternverbände begrüßten das.',
    merke: 'Einen Einschub löst man heraus, indem man ihn als eigenen Satz davorstellt. Im Hauptsatz genügt dann ein Pronomen („sie“).',
  },
  // S4
  {
    titel: 'Einschub und Anhänge', stufe: 'mittel',
    satz: 'Schuluniformen, die in Großbritannien seit Langem üblich sind, könnten auch an deutschen Schulen den sozialen Druck verringern, weil teure Markenkleidung dann keine Rolle mehr spielen würde, was gerade Kindern aus ärmeren Familien zugutekäme, die oft wegen ihrer Kleidung ausgegrenzt werden.',
    teile: [
      { id: 'K', text: 'Schuluniformen' },
      { id: 'E', text: 'die in Großbritannien seit Langem üblich sind', einschub: { s: 'r', erkl: 'Der Einschub trennt Subjekt und Verb weit voneinander. Herauslösen macht den Hauptsatz sofort lesbarer.', ersatz: 'Sie könnten auch an deutschen Schulen den sozialen Druck verringern' } },
      { id: 'K2', text: 'könnten auch an deutschen Schulen den sozialen Druck verringern', nachEinschub: true },
      { id: 'A1', text: 'weil teure Markenkleidung dann keine Rolle mehr spielen würde', schnitt: { s: 'm', erkl: 'Der weil-Satz darf bleiben, denn er begründet direkt die Aussage davor. Ein eigener Satz mit ‚denn‘ oder ‚nämlich‘ geht aber auch.' } },
      { id: 'A2', text: 'was gerade Kindern aus ärmeren Familien zugutekäme', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A3', text: 'die oft wegen ihrer Kleidung ausgegrenzt werden', schnitt: { s: 'm', n: 'N3' } },
    ],
    umbau: {
      E: [
        r('In Großbritannien sind Schuluniformen seit Langem üblich.'),
        f('Die in Großbritannien seit Langem üblich sind.', 'U1'),
        f('In Großbritannien Schuluniformen seit Langem üblich sind.', 'U2'),
      ],
      A1: [
        r('Teure Markenkleidung würde dann nämlich keine Rolle mehr spielen.'),
        r('Denn teure Markenkleidung würde dann keine Rolle mehr spielen.'),
        f('Deshalb würde teure Markenkleidung keine Rolle mehr spielen.', '‚Deshalb‘ macht die Markenkleidung zur Folge. Sie ist aber der Grund, also ‚denn‘ oder ‚nämlich‘.'),
      ],
      A2: [
        r('Davon würden gerade Kinder aus ärmeren Familien profitieren, …'),
        r('Das käme gerade Kindern aus ärmeren Familien zugute, …'),
        f('Was gerade Kindern aus ärmeren Familien zugutekäme, …', 'U1'),
        f('Das gerade Kindern aus ärmeren Familien zugutekäme, …', 'U2'),
      ],
      A3: [
        r('Diese Kinder werden oft wegen ihrer Kleidung ausgegrenzt.'),
        f('Sie werden oft wegen ihrer Kleidung ausgegrenzt.', '‚Sie‘ könnte sich auf die Kinder, die Familien oder sogar die Schuluniformen beziehen.'),
        f('Die oft wegen ihrer Kleidung ausgegrenzt werden.', 'U1'),
      ],
    },
    muster: ['E', 'A2'],
    musterText: 'In Großbritannien sind Schuluniformen seit Langem üblich. Sie könnten auch an deutschen Schulen den sozialen Druck verringern, weil teure Markenkleidung dann keine Rolle mehr spielen würde. Davon würden gerade Kinder aus ärmeren Familien profitieren, die oft wegen ihrer Kleidung ausgegrenzt werden.',
    merke: 'Erst den Einschub herauslösen, dann die weiterführenden Nebensätze abtrennen. Kurze Relativsätze und weil-Sätze dürfen bleiben.',
  },
  // S5
  {
    titel: 'Abhängige Schnitte', stufe: 'mittel bis schwer',
    satz: 'Der Redner wendet sich an die Abgeordneten, denen er vorwirft, die Probleme der ländlichen Regionen zu ignorieren, in denen viele Schulen und Arztpraxen schließen mussten, und fordert ein Förderprogramm, das vor allem jungen Familien zugutekommen soll.',
    teile: [
      { id: 'K', text: 'Der Redner wendet sich an die Abgeordneten' },
      { id: 'A1', text: 'denen er vorwirft', schnitt: { s: 'r', erkl: 'Hier beginnt der eigentliche Vorwurf. Er verdient einen eigenen Satz.' } },
      { id: 'A1b', text: 'die Probleme der ländlichen Regionen zu ignorieren', schnitt: { s: 'f', n: 'N1', verb: 'vorwirft', erkl: 'Die Infinitivgruppe sagt, was er ihnen vorwirft.' } },
      { id: 'A2', text: 'in denen viele Schulen und Arztpraxen schließen mussten', schnitt: { s: 'm', n: 'N3' } },
      { id: 'K2', text: 'und fordert ein Förderprogramm', schnitt: { s: 'r', n: 'N5' } },
      { id: 'A3', text: 'das vor allem jungen Familien zugutekommen soll', schnitt: { s: 'm', n: 'N3' } },
    ],
    bedingungen: [
      { wenn: 'A2', dann: 'K2', erkl: 'Wenn du vor ‚in denen‘ schneidest, musst du auch vor ‚und fordert‘ schneiden. Sonst hängt ‚und fordert‘ am falschen Satz, und es klingt, als würden die Schulen etwas fordern.' },
    ],
    umfasst: { A1: ['A1b'] },
    umbau: {
      A1: [
        r('Er wirft ihnen vor, die Probleme der ländlichen Regionen zu ignorieren, …'),
        f('Denen wirft er vor, die Probleme der ländlichen Regionen zu ignorieren, …', 'U3'),
        f('Er ihnen vorwirft, die Probleme der ländlichen Regionen zu ignorieren, …', 'U2'),
      ],
      A2: [
        r('Dort mussten viele Schulen und Arztpraxen schließen.'),
        f('In denen mussten viele Schulen und Arztpraxen schließen.', 'U3', 'In denen'),
        f('Dort viele Schulen und Arztpraxen schließen mussten.', 'U2'),
      ],
      K2: [
        r('Außerdem fordert er ein Förderprogramm, …'),
        r('Er fordert ein Förderprogramm, …'),
        m('Deshalb fordert er ein Förderprogramm, …', 'Möglich, denn die Forderung kann als Folge der Probleme verstanden werden. ‚Außerdem‘ ist aber neutraler.'),
        f('Und fordert ein Förderprogramm, …', 'U4'),
      ],
      A3: [
        r('Das Programm soll vor allem jungen Familien zugutekommen.'),
        r('Dieses soll vor allem jungen Familien zugutekommen.'),
        f('Das vor allem jungen Familien zugutekommen soll.', 'U1'),
      ],
    },
    muster: ['A1', 'K2'],
    musterText: 'Der Redner wendet sich an die Abgeordneten. Er wirft ihnen vor, die Probleme der ländlichen Regionen zu ignorieren, in denen viele Schulen und Arztpraxen schließen mussten. Außerdem fordert er ein Förderprogramm, das vor allem jungen Familien zugutekommen soll.',
    merke: 'Beim Schneiden prüfen, ob die übrig gebliebenen Teile noch zum richtigen Satz gehören. Ein „und“ mit Verb braucht sein Subjekt in der Nähe.',
  },
  // S6
  {
    titel: 'Schneiden und Bezüge klären', stufe: 'schwer',
    satz: 'Die Großmutter, die nach dem Krieg allein drei Kinder großziehen musste, erzählt ihrer Enkelin von dieser Zeit, die sie bis heute nicht loslässt, wobei sie immer wieder in Tränen ausbricht, weshalb die Enkelin beschließt, ihre Erinnerungen aufzuschreiben, damit sie nicht verloren gehen.',
    teile: [
      { id: 'K', text: 'Die Großmutter' },
      { id: 'E', text: 'die nach dem Krieg allein drei Kinder großziehen musste', einschub: { s: 'r', erkl: 'Der Einschub enthält eine eigene Vorgeschichte. Als eigener Satz davor steht sie in der richtigen zeitlichen Reihenfolge.', ersatz: 'Sie erzählt ihrer Enkelin von dieser Zeit' } },
      { id: 'K2', text: 'erzählt ihrer Enkelin von dieser Zeit', nachEinschub: true },
      { id: 'A1', text: 'die sie bis heute nicht loslässt', schnitt: { s: 'm', n: 'N3' } },
      { id: 'A2', text: 'wobei sie immer wieder in Tränen ausbricht', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A3', text: 'weshalb die Enkelin beschließt', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A3b', text: 'ihre Erinnerungen aufzuschreiben', schnitt: { s: 'f', n: 'N1', verb: 'beschließt', erkl: 'Die Infinitivgruppe sagt, was die Enkelin beschließt.' } },
      { id: 'A4', text: 'damit sie nicht verloren gehen', schnitt: { s: 'm', erkl: 'Nicht nötig: Der kurze damit-Satz nennt den Zweck des Aufschreibens und gehört eng dazu. Ein eigener Satz ist möglich, wirkt aber abgehackt.' } },
    ],
    umfasst: { A3: ['A3b'] },
    umbau: {
      E: [
        r('Nach dem Krieg musste die Großmutter allein drei Kinder großziehen.'),
        f('Die musste nach dem Krieg allein drei Kinder großziehen.', 'U3'),
        f('Nach dem Krieg die Großmutter allein drei Kinder großziehen musste.', 'U2'),
      ],
      A1: [
        r('Diese Zeit lässt sie bis heute nicht los.'),
        f('Sie lässt sie bis heute nicht los.', 'Zweimal ‚sie‘: Wer lässt wen nicht los? Nenne das Nomen: ‚Diese Zeit lässt sie …‘'),
        f('Die sie bis heute nicht loslässt.', 'U1'),
      ],
      // hängt davon ab, ob vor A1 geschnitten wurde: Dann ist „diese Zeit“ Subjekt des Satzes davor
      A2: {
        wenn: 'A1',
        nein: [
          r('Dabei bricht sie immer wieder in Tränen aus.'),
          f('Wobei sie immer wieder in Tränen ausbricht.', 'U1'),
          f('Dabei sie immer wieder in Tränen ausbricht.', 'U2'),
        ],
        ja: [
          r('Dabei bricht die Großmutter immer wieder in Tränen aus.'),
          m('Dabei bricht sie immer wieder in Tränen aus.', 'Möglich, aber im Satz davor ist ‚diese Zeit‘ das Subjekt. ‚Sie‘ könnte sich jetzt auf die Zeit beziehen. Klarer ist ‚die Großmutter‘.'),
          f('Wobei sie immer wieder in Tränen ausbricht.', 'U1'),
        ],
      },
      A3: [
        r('Deshalb beschließt die Enkelin, die Erinnerungen ihrer Großmutter aufzuschreiben, …'),
        m('Deshalb beschließt die Enkelin, ihre Erinnerungen aufzuschreiben, …', 'Der Satzbau stimmt, aber ‚ihre‘ könnte die Erinnerungen der Enkelin meinen. Gemeint sind die der Großmutter. Diese Unklarheit steckte schon im Ausgangssatz.'),
        f('Weshalb die Enkelin beschließt, ihre Erinnerungen aufzuschreiben, …', 'U1'),
        f('Deshalb die Enkelin beschließt, ihre Erinnerungen aufzuschreiben, …', 'U2'),
      ],
      A4: [
        r('So gehen sie nicht verloren.'),
        f('Damit sie nicht verloren gehen.', 'U1'),
      ],
    },
    muster: ['E', 'A2', 'A3'],
    musterText: 'Nach dem Krieg musste die Großmutter allein drei Kinder großziehen. Sie erzählt ihrer Enkelin von dieser Zeit, die sie bis heute nicht loslässt. Dabei bricht sie immer wieder in Tränen aus. Deshalb beschließt die Enkelin, die Erinnerungen ihrer Großmutter aufzuschreiben, damit sie nicht verloren gehen.',
    merke: 'Nach dem Schneiden jedes Pronomen prüfen. Durch neue Satzgrenzen kann sich ändern, worauf „sie“ oder „ihre“ sich bezieht.',
  },
  // S7
  {
    titel: 'Die richtige Verknüpfung finden', stufe: 'mittel bis schwer',
    satz: 'Das lyrische Ich beschreibt die belebten Straßen der Großstadt, während es sich selbst fremd und einsam fühlt, wodurch ein starker Kontrast entsteht, der durch die vielen Bilder von Licht und Lärm noch verstärkt wird, sodass der Leser die Isolation des lyrischen Ichs besonders deutlich spürt.',
    teile: [
      { id: 'K', text: 'Das lyrische Ich beschreibt die belebten Straßen der Großstadt' },
      { id: 'A1', text: 'während es sich selbst fremd und einsam fühlt', schnitt: { s: 'm', erkl: 'Der während-Satz zeigt den Gegensatz direkt und darf bleiben. Ein eigener Satz mit ‚dabei‘ oder ‚gleichzeitig‘ ist aber auch möglich.' } },
      { id: 'A2', text: 'wodurch ein starker Kontrast entsteht', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A3', text: 'der durch die vielen Bilder von Licht und Lärm noch verstärkt wird', schnitt: { s: 'm', n: 'N3' } },
      { id: 'A4', text: 'sodass der Leser die Isolation des lyrischen Ichs besonders deutlich spürt', schnitt: { s: 'r', erkl: 'Hier beginnt die Wirkung auf den Leser, also eine neue Aussage.' } },
    ],
    umbau: {
      A1: [
        r('Dabei fühlt es sich selbst fremd und einsam.'),
        r('Gleichzeitig fühlt es sich selbst fremd und einsam.'),
        f('Deshalb fühlt es sich selbst fremd und einsam.', '‚Deshalb‘ macht die belebten Straßen zum Grund für die Einsamkeit. Im Ausgangssatz steht aber nur ein Gegensatz (‚während‘). Das drücken ‚dabei‘ oder ‚gleichzeitig‘ aus.'),
        f('Während es sich selbst fremd und einsam fühlt.', 'U1'),
      ],
      A2: [
        r('Dadurch entsteht ein starker Kontrast, …'),
        f('Wodurch ein starker Kontrast entsteht, …', 'U1'),
        f('Dadurch ein starker Kontrast entsteht, …', 'U2'),
        f('Trotzdem entsteht ein starker Kontrast, …', '‚Trotzdem‘ drückt einen Gegensatz aus. Der Kontrast ist aber die Folge der Beschreibung, also ‚dadurch‘.'),
      ],
      A3: [
        r('Dieser wird durch die vielen Bilder von Licht und Lärm noch verstärkt.'),
        r('Die vielen Bilder von Licht und Lärm verstärken ihn noch.'),
        f('Der wird durch die vielen Bilder von Licht und Lärm noch verstärkt.', 'U3'),
      ],
      // hängt davon ab, ob vor A2 geschnitten wurde: Dann stand „dadurch“ schon am Anfang des Satzes davor
      A4: {
        wenn: 'A2',
        ja: [
          r('So spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.'),
          r('Auf diese Weise spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.'),
          m('Dadurch spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.', 'Korrekt, aber ‚dadurch‘ stand schon am Anfang des vorigen Satzes (Wiederholung). ‚So‘ oder ‚auf diese Weise‘ wirkt abwechslungsreicher.'),
          f('Sodass der Leser die Isolation des lyrischen Ichs besonders deutlich spürt.', 'U1'),
          f('Sodass spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.', '‚Sodass‘ leitet nur Nebensätze ein und kann keinen Hauptsatz beginnen. Nimm ‚so‘ oder ‚auf diese Weise‘.'),
        ],
        nein: [
          r('So spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.'),
          r('Auf diese Weise spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.'),
          r('Dadurch spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.'),
          f('Sodass der Leser die Isolation des lyrischen Ichs besonders deutlich spürt.', 'U1'),
          f('Sodass spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.', '‚Sodass‘ leitet nur Nebensätze ein und kann keinen Hauptsatz beginnen. Nimm ‚so‘ oder ‚auf diese Weise‘.'),
        ],
      },
    },
    muster: ['A2', 'A4'],
    musterText: 'Das lyrische Ich beschreibt die belebten Straßen der Großstadt, während es sich selbst fremd und einsam fühlt. Dadurch entsteht ein starker Kontrast, der durch die vielen Bilder von Licht und Lärm noch verstärkt wird. So spürt der Leser die Isolation des lyrischen Ichs besonders deutlich.',
    merke: 'Das neue Verknüpfungswort muss dieselbe Beziehung ausdrücken wie das alte: während → dabei / gleichzeitig (Gegensatz), wodurch → dadurch (Folge), sodass → so / auf diese Weise (Wirkung). Achte darauf, dass du dasselbe Wort nicht zweimal hintereinander verwendest.',
  },
  // S8
  {
    titel: 'Alles zusammen', stufe: 'schwer',
    satz: 'Die Einführung eines Tempolimits auf Autobahnen, die von Umweltverbänden seit Jahren gefordert wird, würde nicht nur den CO₂-Ausstoß senken, sondern auch die Zahl schwerer Unfälle verringern, was Kritiker jedoch bezweifeln, die darauf verweisen, dass die meisten Unfälle auf Landstraßen passieren, und die Freiheit der Autofahrer nicht unnötig einschränken wollen.',
    teile: [
      { id: 'K', text: 'Die Einführung eines Tempolimits auf Autobahnen' },
      { id: 'E', text: 'die von Umweltverbänden seit Jahren gefordert wird', einschub: { s: 'r', erkl: 'Der Einschub trennt Subjekt und Verb weit voneinander. Als eigener Satz davor liefert er den Hintergrund: Wer fordert das?', ersatz: 'Es würde nicht nur den CO₂-Ausstoß senken' } },
      { id: 'K2', text: 'würde nicht nur den CO₂-Ausstoß senken', nachEinschub: true },
      { id: 'K3', text: 'sondern auch die Zahl schwerer Unfälle verringern', schnitt: { s: 'f', n: 'N2', paar: 'nicht nur … sondern auch' } },
      { id: 'A1', text: 'was Kritiker jedoch bezweifeln', schnitt: { s: 'r', n: 'N4' } },
      { id: 'A2', text: 'die darauf verweisen', schnitt: { s: 'r', erkl: 'Hier beginnt die Begründung der Kritiker. Sie verdient einen eigenen Satz.' } },
      { id: 'A3', text: 'dass die meisten Unfälle auf Landstraßen passieren', schnitt: { s: 'f', n: 'N1', verb: 'verweisen', erkl: 'Der dass-Satz sagt, worauf die Kritiker verweisen. Das Wort ‚darauf‘ kündigt ihn sogar an.' } },
      { id: 'A4', text: 'und die Freiheit der Autofahrer nicht unnötig einschränken wollen', schnitt: { s: 'r', erkl: 'Mit ‚und‘ beginnt ein zweites Argument der Kritiker. Ein eigener Satz macht das übersichtlicher.' } },
    ],
    bedingungen: [
      { wenn: 'A2', dann: 'A4', erkl: 'Wenn du vor ‚die darauf‘ schneidest, musst du auch vor ‚und die Freiheit‘ schneiden. Der ‚und‘-Teil gehörte zum Relativsatz und hat sein Verb noch am Ende (rechte Satzklammer: ‚einschränken wollen‘). An einen Hauptsatz kann er so nicht angehängt werden.' },
    ],
    umbau: {
      E: [
        r('Umweltverbände fordern seit Jahren ein Tempolimit auf Autobahnen.'),
        f('Die von Umweltverbänden seit Jahren gefordert wird.', 'U1'),
        f('Umweltverbände seit Jahren ein Tempolimit auf Autobahnen fordern.', 'U2'),
      ],
      A1: [
        r('Kritiker bezweifeln das jedoch, …'),
        r('Das bezweifeln Kritiker jedoch, …'),
        f('Was Kritiker jedoch bezweifeln, …', 'U1'),
        f('Kritiker das jedoch bezweifeln, …', 'U2'),
      ],
      // hängt davon ab, ob vor A1 geschnitten wurde: Sonst endet der Satz davor mit „Unfälle … Kritiker“
      A2: {
        wenn: 'A1',
        ja: [
          r('Sie verweisen darauf, …'),
          r('Diese verweisen darauf, …'),
          f('Die verweisen darauf, …', 'U3'),
          f('Sie darauf verweisen, …', 'U2'),
        ],
        nein: [
          r('Diese Kritiker verweisen darauf, …'),
          m('Sie verweisen darauf, …', 'Möglich, aber im Satz davor stehen ‚schwere Unfälle‘ und ‚Kritiker‘. ‚Sie‘ könnte sich grammatisch auf beide beziehen. Nenne die Kritiker ausdrücklich.'),
          f('Die verweisen darauf, …', 'U3'),
        ],
      },
      A4: [
        r('Außerdem wollen die Kritiker die Freiheit der Autofahrer nicht unnötig einschränken.'),
        m('Außerdem wollen sie die Freiheit der Autofahrer nicht unnötig einschränken.', 'Verständlich, weil Unfälle nichts ‚wollen‘ können. Grammatisch könnte sich ‚sie‘ aber auf ‚die meisten Unfälle‘ im Satz davor beziehen. ‚Die Kritiker‘ ist eindeutig.'),
        // Im Konzept „U4 (und U1)“. U1 hieße hier „Ein Satz, der mit ‚und‘ beginnt, ist ein Nebensatz“, das stimmt nicht: ‚und‘ verbindet Gleichrangiges.
        // Deshalb U4 und ein Satz dazu, warum das Verb am Ende steht (zweiter Relativsatz)
        { s: 'f', text: 'Und die Freiheit der Autofahrer nicht unnötig einschränken wollen.', u: 'U4', erkl: 'Außerdem verbindet ‚und‘ hier zwei Relativsätze (‚die darauf verweisen …‘ und ‚[die] … einschränken wollen‘). Deshalb steht das Verb auch im zweiten Teil am Ende. So kann der Satz nicht allein stehen.' },
        f('Außerdem sie die Freiheit der Autofahrer nicht unnötig einschränken wollen.', 'U2'),
      ],
    },
    muster: ['E', 'A1', 'A2', 'A4'],
    musterText: 'Umweltverbände fordern seit Jahren ein Tempolimit auf Autobahnen. Es würde nicht nur den CO₂-Ausstoß senken, sondern auch die Zahl schwerer Unfälle verringern. Kritiker bezweifeln das jedoch. Sie verweisen darauf, dass die meisten Unfälle auf Landstraßen passieren. Außerdem wollen die Kritiker die Freiheit der Autofahrer nicht unnötig einschränken.',
    merke: 'Beim Entwirren eines langen Satzes in dieser Reihenfolge vorgehen: (1) Einschübe herauslösen, (2) feste Paare und notwendige Ergänzungen zusammenlassen, (3) an neuen Aussagen schneiden, (4) jeden neuen Satz umbauen (Verb in die linke Satzklammer), (5) alle Pronomen prüfen.',
  },
];

// Punkte: Wiederholung 2 je Aufgabe (bei zwei Schritten 1 je Schritt). Schnippeln: 1 je Schnittstelle plus 1 je neuem Satz der Musterlösung.
import { maxSchnippeln } from './entwirrer-regeln.js';

export const AUFGABEN = [
  ...WIEDERHOLUNG.map((a, i) => ({ ...a, id: `ew-w${i + 1}`, nr: `W${i + 1}`, teil: 'a', max: 2 })),
  ...SCHNIPPELN.map((a, i) => ({ ...a, id: `ew-s${i + 1}`, nr: `S${i + 1}`, teil: 'b', max: maxSchnippeln(a) })),
];
