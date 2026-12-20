// Aufgaben der Abteilung „Was passt zusammen?“
//
// Aufbau einer Aufgabe:
//   id        feste Kennung, nie ändern (daran hängen Spielstände und die Liste unbekannter Antworten)
//   teil      a, b, c oder d (siehe TEILE)
//   satz      Satz mit ___ für jede Lücke
//   frage     statt eines Lückensatzes: Arbeitsauftrag, die Antworten sind ganze Sätze
//   offen     true = Eingabe ins Feld, false = Auswahl
//   richtig   richtige Antworten. Die erste erscheint in der Auswahl, alle zählen bei der Eingabe.
//   moeglich  möglich, aber weniger passend: Antwort → Hinweis (weniger Punkte, kein Fehler)
//   fehler    bekannte Fehler: Antwort → Erklärung
//   bezug     Teil A: Verb, zu dem die Präposition gehört (für „Diese Präposition passt nicht zu …“)
//   form      Teil B: Hinweis auf die Verbform
//   tipp      erscheint nach dem Lösen
//   notiz     nur für Lehrkräfte, erscheint nicht im Spiel
//
// Neue Antworten aus der Liste im Lehrkraft-Bereich einfach bei richtig, moeglich oder fehler ergänzen.

export const TEILE = [
  { id: 'a', titel: 'Verb und Präposition', text: 'Welche Präposition verlangt das Verb? Das fehlende Wort tippst du selbst ein.' },
  { id: 'b', titel: 'Feste Verbindungen', text: 'Kritik übt man, eine Rolle spielt man. Du ergänzt das passende Verb in der richtigen Form.' },
  { id: 'c', titel: 'Genaue Verben für die Analyse', text: 'Was leistet ein Stilmittel, was tut ein Autor? Du wählst das Verb, das es genau benennt.' },
  { id: 'd', titel: 'Register', text: 'Vom Gesprochenen ins Geschriebene: Du wählst die sachliche Formulierung.' },
];

export const AUFGABEN = [
  // ---------- Teil A: Verb + Präposition
  {
    id: 'wpz-01', teil: 'a', offen: true, bezug: 'handeln',
    satz: 'Die Kurzgeschichte handelt ___ einem Jugendlichen, der seinen Vater verliert.',
    richtig: ['von'],
    fehler: {
      um: '„Um“ gehört zu „Es geht um …“. Mit „handeln“ steht immer „von“. Du hast zwei Wendungen vermischt.',
      über: '„Über“ passt zu „berichtet über“ oder „schreibt über“, nicht zu „handelt“.',
      mit: '„Mit“ passt zu „beschäftigt sich mit“. Bei „handeln“ heißt es „von“.',
    },
  },
  {
    id: 'wpz-02', teil: 'a', offen: true, bezug: 'es geht',
    satz: 'In dem Gedicht geht es ___ die Vergänglichkeit des Lebens.',
    richtig: ['um'],
    fehler: {
      von: '„Von“ gehört zu „handelt von“. „Es geht“ verlangt „um“.',
      über: '„Es geht über …“ hat einen ganz anderen Sinn („Nichts geht über Freundschaft“). Für das Thema brauchst du „um“.',
      mit: '„Es geht mit …“ beschreibt eine Entwicklung („Mit ihm geht es bergab“). Für das Thema brauchst du „um“.',
    },
  },
  {
    id: 'wpz-03', teil: 'a', offen: true, bezug: 'sich auseinandersetzen',
    satz: 'Der Autor setzt sich kritisch ___ der Rolle der sozialen Medien auseinander.',
    richtig: ['mit'],
    fehler: {
      über: '„Über“ passt zu „schreibt über“ oder „denkt über … nach“. „Sich auseinandersetzen“ verlangt „mit“.',
      gegen: '„Auseinandersetzen“ heißt „sich gründlich beschäftigen“, nicht „bekämpfen“. Es verlangt „mit“.',
      von: 'Wahrscheinlich hast du an „sich abgrenzen von“ gedacht. Hier heißt es „mit“.',
    },
  },
  {
    id: 'wpz-04', teil: 'a', offen: true, bezug: 'leiden',
    satz: 'Die Protagonistin leidet ___ der Einsamkeit in der Großstadt.',
    richtig: ['unter'],
    moeglich: {
      an: 'Möglich, aber „leiden an“ benutzt man vor allem bei Krankheiten („leidet an Asthma“). Für belastende Umstände wie Einsamkeit passt „unter“ besser.',
    },
    fehler: {
      von: '„Von“ passt hier nicht. Gemeint ist etwas, das auf ihr lastet, also „unter“.',
      über: 'Dann würde sie sich über die Einsamkeit beschweren. Dafür bräuchtest du „klagt über“.',
    },
  },
  {
    id: 'wpz-05', teil: 'a', offen: true, bezug: 'hinweisen',
    satz: 'Der Erzähler weist ___ die Folgen des Klimawandels hin.',
    richtig: ['auf'],
    fehler: {
      an: 'Verwechslung mit „erinnert an“. „Hinweisen“ braucht „auf“.',
      über: '„Über“ passt zu „informiert über“. Bei „hinweisen“ zeigt man auf etwas, also „auf“.',
      zu: '„Zu“ passt nicht zu „hinweisen“. Vielleicht hast du an „hinführen zu“ gedacht.',
    },
  },
  {
    id: 'wpz-06', teil: 'a', offen: true, bezug: 'sich beziehen',
    satz: 'Der Text bezieht sich ___ eine Rede aus dem Jahr 1989.',
    richtig: ['auf'],
    fehler: {
      an: '„An“ passt zu „sich erinnern an“ oder „sich halten an“. Bei „sich beziehen“ heißt es „auf“.',
      zu: '„Zu“ gehört zu „Stellung nehmen zu“. Es heißt „sich beziehen auf“ oder „Bezug nehmen auf“.',
      mit: '„Mit“ passt nicht zu „sich beziehen“.',
    },
  },
  {
    id: 'wpz-07', teil: 'a', offen: true, bezug: 'appellieren',
    satz: 'Die Autorin appelliert ___ die Leser, ihr Konsumverhalten zu überdenken.',
    richtig: ['an'],
    fehler: {
      zu: '„Zu“ gehört zu „ruft zu etwas auf“, und dort folgt die Sache, nicht die Person.',
      für: '„Für“ passt zu „wirbt für“ (eine Sache). Appellieren tut man an Menschen.',
      bei: '„Bei“ passt nicht zu „appellieren“.',
    },
  },
  {
    id: 'wpz-08', teil: 'a', offen: true, bezug: 'eingehen',
    satz: 'Im Folgenden gehe ich ___ die sprachlichen Mittel ein.',
    richtig: ['auf'],
    fehler: {
      über: '„Über“ passt zu „spreche über“. „Eingehen“ verlangt „auf“.',
      in: 'Klingt wegen „ein-gehen“ naheliegend, aber „in etwas eingehen“ heißt „Teil davon werden“ („in die Geschichte eingehen“).',
      an: 'Vielleicht hast du an „herangehen an“ gedacht. Hier heißt es „auf“.',
    },
  },

  // ---------- Teil B: Feste Verbindungen und Vermischungen
  {
    id: 'wpz-09', teil: 'b', offen: false,
    frage: 'Welcher Satz ist korrekt?',
    richtig: ['Die Geschichte handelt von einer Familie, die auseinanderbricht.'],
    fehler: {
      'Die Geschichte handelt um eine Familie, die auseinanderbricht.': 'Hier sind „handelt von“ und „es geht um“ vermischt.',
      'In der Geschichte geht es von einer Familie, die auseinanderbricht.': 'Dieselbe Vermischung, nur andersherum.',
      'Die Geschichte geht um eine Familie, die auseinanderbricht.': 'Bei „geht um“ ist das Subjekt immer „es“: „In der Geschichte geht es um …“',
    },
    tipp: 'Merke dir die zwei Muster: Der Text handelt von … / Im Text geht es um …',
  },
  {
    id: 'wpz-10', teil: 'b', offen: true, form: 'Die Digitalisierung … (sie-Form)',
    satz: 'Die Digitalisierung ___ in dem Text eine zentrale Rolle.',
    richtig: ['spielt'],
    fehler: {
      hat: 'Vermischung mit „hat eine Bedeutung“. Eine Rolle „spielt“ man.',
      nimmt: 'Vermischung mit „nimmt einen Platz ein“.',
      macht: '„Eine Rolle machen“ gibt es nicht. „Machen“ ist im Aufsatz fast immer zu unbestimmt.',
    },
  },
  {
    id: 'wpz-11', teil: 'b', offen: true, form: 'Das Argument … (es-Form)',
    satz: 'Das Argument ___ einen wichtigen Beitrag zur Debatte.',
    richtig: ['leistet', 'liefert'],
    fehler: {
      macht: '„Einen Beitrag machen“ ist umgangssprachlich. Die feste Verbindung heißt „einen Beitrag leisten“.',
      gibt: '„Einen Beitrag geben“ klingt unbeholfen. Üblich ist „leisten“ oder „liefern“.',
      tut: '„Tun“ ist viel zu allgemein und hier nicht üblich.',
    },
  },
  {
    id: 'wpz-12', teil: 'b', offen: true, form: 'Die Autorin … (sie-Form)',
    satz: 'Die Autorin ___ deutliche Kritik an der Bildungspolitik.',
    richtig: ['übt', 'äußert'],
    fehler: {
      macht: '„Kritik machen“ ist umgangssprachlich. Kritik „übt“ oder „äußert“ man.',
      gibt: '„Kritik geben“ klingt mündlich und ist in Texten nicht üblich.',
      stellt: 'Vermischung mit „stellt Forderungen“ oder „stellt infrage“.',
    },
  },
  {
    id: 'wpz-13', teil: 'b', offen: true, form: 'der Autor … (er-Form)',
    satz: 'Gleich zu Beginn ___ der Autor die These auf, dass Bildung der Schlüssel zum Erfolg sei.',
    richtig: ['stellt'],
    fehler: {
      macht: '„Etwas aufmachen“ heißt „öffnen“. Eine These „stellt“ man auf.',
      setzt: '„Aufsetzen“ passt zu einem Hut oder einem Vertrag. Vielleicht Vermischung mit „setzt voraus“.',
      legt: '„Auflegen“ passt zum Telefon oder zu Musik. Eine These „stellt“ man auf.',
    },
  },
  {
    id: 'wpz-14', teil: 'b', offen: true, form: 'die Protagonistin … (sie-Form)',
    satz: 'Am Ende ___ die Protagonistin eine folgenschwere Entscheidung.',
    richtig: ['trifft', 'fällt'],
    fehler: {
      macht: 'Umgangssprachlich und vom Englischen „make a decision“ beeinflusst. Im Aufsatz heißt es „trifft“.',
      tut: '„Eine Entscheidung tun“ gibt es nicht.',
      gibt: 'Vielleicht Vermischung mit „gibt den Ausschlag“. Entscheidungen „trifft“ man.',
    },
  },
  {
    id: 'wpz-15', teil: 'b', offen: true, form: 'Die Maßnahme … (sie-Form)',
    satz: 'Die Maßnahme ___ zu einer deutlichen Verbesserung.',
    richtig: ['führt'],
    fehler: {
      sorgt: '„Sorgen“ geht mit „für“: „sorgt für eine Verbesserung“. Hier steht aber „zu“.',
      bringt: '„Bringt eine Verbesserung“ ginge ohne „zu“. Mit „zu“ passt nur „führt“.',
      macht: '„Macht zu einer Verbesserung“ ist grammatisch nicht möglich.',
    },
    notiz: 'Gut für Gespräche im Unterricht, weil hier die Präposition das Verb bestimmt.',
  },

  // ---------- Teil C: Genaue Verben für die Analyse (nur Auswahl)
  {
    id: 'wpz-16', teil: 'c', offen: false,
    satz: 'Mit der rhetorischen Frage ___ der Autor, wie ernst die Lage ist.',
    richtig: ['verdeutlicht'],
    moeglich: {
      'macht klar': 'Verständlich, aber eher mündlich. Im Aufsatz wirken „verdeutlicht“ oder „unterstreicht“ besser.',
    },
    fehler: {
      sagt: 'Zu ungenau. Eine rhetorische Frage spricht ihre Aussage gerade nicht direkt aus.',
      meint: '„Meinen“ beschreibt eine Ansicht und klingt mündlich. Es sagt nichts darüber, was das Stilmittel bewirkt.',
    },
  },
  {
    id: 'wpz-17', teil: 'c', offen: false,
    satz: 'Der Politiker ___, die Steuern seien zu niedrig, legt dafür aber keine Belege vor.',
    richtig: ['behauptet'],
    moeglich: {
      erklärt: 'Möglich, aber neutral. Der Satz betont, dass Belege fehlen, und genau das drückt „behauptet“ aus.',
    },
    fehler: {
      'weist nach': 'Widerspruch. Wer etwas nachweist, legt Belege vor.',
      widerlegt: '„Widerlegen“ heißt, eine Aussage als falsch zu beweisen. Das passt nicht zu seiner eigenen Position.',
    },
  },
  {
    id: 'wpz-18', teil: 'c', offen: false,
    satz: 'Zwar ___ die Autorin ___, dass Smartphones auch Vorteile haben, sie hält aber an ihrer Kritik fest.',
    richtig: ['räumt … ein'],
    moeglich: {
      'gibt … zu': 'Möglich, aber „zugeben“ klingt nach einem Schuldeingeständnis. Für ein sachliches Zugeständnis passt „einräumen“ besser.',
    },
    fehler: {
      'streitet … ab': 'Das Gegenteil eines Zugeständnisses. „Zwar … aber“ verlangt, dass sie etwas zugesteht.',
      'weist … hin': 'Hier fehlt „darauf“ („weist darauf hin, dass …“), und es drückt kein Zugeständnis aus.',
    },
  },
  {
    id: 'wpz-19', teil: 'c', offen: false,
    satz: 'Die Metapher vom „goldenen Käfig“ ___ die Situation der Figur.',
    richtig: ['veranschaulicht'],
    moeglich: {
      beschreibt: 'Möglich, aber blass. Es sagt nicht, was das Stilmittel leistet.',
      zeigt: 'Möglich, aber sehr allgemein. „Zeigt“ passt zu fast allem. Besser ist ein Verb, das die Wirkung des Bildes benennt, etwa „veranschaulicht“ oder „verdeutlicht“.',
    },
    fehler: {
      bedeutet: 'Eine Metapher „bedeutet“ nicht die Situation. Sie steht für etwas oder macht es anschaulich.',
      erklärt: 'Ein sprachliches Bild erklärt nichts, es macht etwas vorstellbar.',
    },
  },

  // ---------- Teil D: Register
  {
    id: 'wpz-20', teil: 'd', offen: false,
    frage: 'Ersetze den umgangssprachlichen Ausdruck: „Der Autor findet soziale Medien eher schlecht.“',
    richtig: ['Der Autor steht sozialen Medien kritisch gegenüber.'],
    moeglich: {
      'Der Autor sieht soziale Medien negativ.': 'Korrekt, aber blass. „Kritisch gegenüberstehen“ ist genauer und klingt sachlicher.',
    },
    fehler: {
      'Der Autor findet soziale Medien nicht so gut.': 'Klingt immer noch nach gesprochener Sprache.',
      'Der Autor hat was gegen soziale Medien.': 'Umgangssprachlich („was“ statt „etwas“) und ungenau.',
    },
  },
];
