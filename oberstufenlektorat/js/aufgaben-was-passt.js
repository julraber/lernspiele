// Aufgaben der Abteilung „Was passt zusammen?“
//
// Aufbau einer Aufgabe:
//   id        feste Kennung, nie ändern (daran hängen Spielstände und die Liste unbekannter Antworten)
//   teil      a, b, c oder d (siehe TEILE)
//   satz      Satz mit ___ für jede Lücke
//   frage     statt eines Lückensatzes: Arbeitsauftrag, die Antworten sind ganze Sätze
//   offen     true = Eingabe ins Feld, false = Auswahl
//   richtig   richtige Antworten. Die erste erscheint in der Auswahl, alle zählen bei der Eingabe.
//   warum     Rückmeldung bei richtiger Lösung: warum sie passt und welche Fehler hier oft passieren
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
    warum: '„Handeln“ verlangt immer „von“: Der Text handelt von etwas. Oft wird es mit „In dem Text geht es um …“ vermischt, daraus entsteht das falsche „handelt um“. Auch „handelt über“ kommt vor, weil man an „berichtet über“ denkt.',
    fehler: {
      um: '„Um“ gehört zu „Es geht um …“. Mit „handeln“ steht immer „von“. Du hast zwei Wendungen vermischt: „Die Geschichte handelt von …“ und „In der Geschichte geht es um …“.',
      über: '„Über“ passt zu „berichtet über“ oder „schreibt über“, nicht zu „handelt“. Merk dir „handeln“ fest zusammen mit „von“, so wie „erzählen von“.',
      mit: '„Mit“ passt zu „beschäftigt sich mit“. Bei „handeln“ heißt es „von“. Willst du „mit“ verwenden, schreib: „Die Kurzgeschichte beschäftigt sich mit einem Jugendlichen …“.',
    },
  },
  {
    id: 'wpz-02', teil: 'a', offen: true, bezug: 'es geht',
    satz: 'In dem Gedicht geht es ___ die Vergänglichkeit des Lebens.',
    richtig: ['um'],
    warum: '„Es geht“ verlangt „um“: In dem Gedicht geht es um etwas. Oft rutscht hier das „von“ aus „handelt von“ hinein. „Es geht über …“ und „es geht mit …“ gibt es zwar, sie bedeuten aber etwas ganz anderes.',
    fehler: {
      von: '„Von“ gehört zu „handelt von“. „Es geht“ verlangt „um“. Beide Wendungen sind richtig, nur ihre Präpositionen darf man nicht tauschen: „Das Gedicht handelt von …“ oder „In dem Gedicht geht es um …“.',
      über: '„Es geht über …“ hat einen ganz anderen Sinn („Nichts geht über Freundschaft“). Für das Thema brauchst du „um“. Das Thema eines Textes leitest du deshalb mit „es geht um“ ein.',
      mit: '„Es geht mit …“ beschreibt eine Entwicklung („Mit ihm geht es bergab“). Für das Thema brauchst du „um“. Mit dem Thema eines Gedichts hat diese Wendung nichts zu tun.',
    },
  },
  {
    id: 'wpz-03', teil: 'a', offen: true, bezug: 'sich auseinandersetzen',
    satz: 'Der Autor setzt sich kritisch ___ der Rolle der sozialen Medien auseinander.',
    richtig: ['mit'],
    warum: '„Sich auseinandersetzen“ verlangt „mit“: Man setzt sich mit einem Thema auseinander. Häufige Fehler sind „über“, weil man an „schreibt über“ denkt, und „gegen“, weil „Auseinandersetzung“ nach Streit klingt. Gemeint ist aber eine gründliche Beschäftigung mit etwas.',
    fehler: {
      über: '„Über“ passt zu „schreibt über“ oder „denkt über … nach“. „Sich auseinandersetzen“ verlangt „mit“. Wer nur über etwas schreibt, hat sich noch nicht gründlich damit beschäftigt.',
      gegen: '„Auseinandersetzen“ heißt „sich gründlich beschäftigen“, nicht „bekämpfen“. Es verlangt „mit“. Lehnt der Autor etwas ab, schreib lieber „wendet sich gegen“.',
      von: 'Wahrscheinlich hast du an „sich abgrenzen von“ gedacht. Hier heißt es „mit“. Wer sich abgrenzt, distanziert sich, und das ist hier nicht gemeint.',
    },
  },
  {
    id: 'wpz-04', teil: 'a', offen: true, bezug: 'leiden',
    satz: 'Die Protagonistin leidet ___ der Einsamkeit in der Großstadt.',
    richtig: ['unter'],
    warum: '„Leiden unter“ passt zu belastenden Umständen wie Einsamkeit, Druck oder Lärm. „Leiden an“ ist auch möglich, man benutzt es aber vor allem bei Krankheiten. „Leiden über“ gibt es nicht, es entsteht aus „klagen über“.',
    moeglich: {
      an: 'Möglich, aber „leiden an“ benutzt man vor allem bei Krankheiten („leidet an Asthma“). Für belastende Umstände wie Einsamkeit passt „unter“ besser. Merk dir: an einer Krankheit leiden, unter einer Situation leiden.',
    },
    fehler: {
      von: '„Von“ passt hier nicht. Gemeint ist etwas, das auf ihr lastet, also „unter“. „Leiden von“ gibt es im Deutschen nicht.',
      über: 'Dann würde sie sich über die Einsamkeit beschweren. Dafür bräuchtest du „klagt über“. Leiden und Klagen sind aber nicht dasselbe: Wer leidet, muss sich nicht beschweren.',
    },
  },
  {
    id: 'wpz-05', teil: 'a', offen: true, bezug: 'hinweisen',
    satz: 'Der Erzähler weist ___ die Folgen des Klimawandels hin.',
    richtig: ['auf'],
    warum: '„Hinweisen“ verlangt „auf“: Man lenkt den Blick auf etwas, das wichtig ist. Oft wird es mit „erinnern an“ oder „informieren über“ vermischt. Als Eselsbrücke hilft das Zeigen: Man zeigt auf etwas, man weist auf etwas hin.',
    fehler: {
      an: 'Verwechslung mit „erinnert an“. „Hinweisen“ braucht „auf“. Erinnern bezieht sich auf etwas Bekanntes oder Vergangenes, hinweisen lenkt den Blick auf etwas.',
      über: '„Über“ passt zu „informiert über“. Bei „hinweisen“ zeigt man auf etwas, also „auf“. Willst du „über“ verwenden, schreib: „Der Erzähler informiert über die Folgen …“.',
      zu: '„Zu“ passt nicht zu „hinweisen“. Vielleicht hast du an „hinführen zu“ gedacht. Bei „hinweisen“ zeigt man aber nicht den Weg zu etwas, sondern auf etwas.',
    },
  },
  {
    id: 'wpz-06', teil: 'a', offen: true, bezug: 'sich beziehen',
    satz: 'Der Text bezieht sich ___ eine Rede aus dem Jahr 1989.',
    richtig: ['auf'],
    warum: '„Sich beziehen“ verlangt „auf“, genauso wie „Bezug nehmen auf“. Häufig wird es mit „sich erinnern an“ oder „Stellung nehmen zu“ vermischt. Im Aufsatz brauchst du die Wendung oft, wenn ein Text einen anderen aufgreift oder zitiert.',
    fehler: {
      an: '„An“ passt zu „sich erinnern an“ oder „sich halten an“. Bei „sich beziehen“ heißt es „auf“. Ein Text erinnert sich nicht, er nimmt Bezug auf etwas.',
      zu: '„Zu“ gehört zu „Stellung nehmen zu“. Es heißt „sich beziehen auf“ oder „Bezug nehmen auf“. Wer Stellung nimmt, äußert eine Meinung, wer sich bezieht, knüpft an etwas an.',
      mit: '„Mit“ passt nicht zu „sich beziehen“. Vielleicht hast du an „sich beschäftigen mit“ gedacht. Bei „beziehen“ heißt es immer „auf“.',
    },
  },
  {
    id: 'wpz-07', teil: 'a', offen: true, bezug: 'appellieren',
    satz: 'Die Autorin appelliert ___ die Leser, ihr Konsumverhalten zu überdenken.',
    richtig: ['an'],
    warum: '„Appellieren“ verlangt „an“: Man richtet einen Appell an Menschen. Oft wird es mit „aufrufen zu“ oder „werben für“ vermischt. Dort folgt aber die Sache, hier die Person, an die sich der Appell richtet.',
    fehler: {
      zu: '„Zu“ gehört zu „ruft zu etwas auf“, und dort folgt die Sache, nicht die Person. Richtig wäre also „ruft die Leser dazu auf, …“ oder „appelliert an die Leser, …“.',
      für: '„Für“ passt zu „wirbt für“ (eine Sache). Appellieren tut man an Menschen. Nach „appellieren“ folgt deshalb immer die Person, an die sich jemand wendet.',
      bei: '„Bei“ passt nicht zu „appellieren“. Ein Appell richtet sich an jemanden, deshalb heißt es „an“. Denk an die verwandte Wendung „sich wenden an“.',
    },
  },
  {
    id: 'wpz-08', teil: 'a', offen: true, bezug: 'eingehen',
    satz: 'Im Folgenden gehe ich ___ die sprachlichen Mittel ein.',
    richtig: ['auf'],
    warum: '„Eingehen“ verlangt „auf“, wenn man sich genauer mit etwas befasst: Ich gehe auf die sprachlichen Mittel ein. Wegen der Vorsilbe „ein-“ liegt „in“ nahe, das ergibt aber einen anderen Sinn. Die Wendung ist ein typischer Überleitungssatz im Aufsatz.',
    fehler: {
      über: '„Über“ passt zu „spreche über“. „Eingehen“ verlangt „auf“. Wer auf etwas eingeht, befasst sich gezielt damit, und genau das kündigst du hier an.',
      in: 'Klingt wegen „ein-gehen“ naheliegend, aber „in etwas eingehen“ heißt „Teil davon werden“ („in die Geschichte eingehen“). Hier willst du dich mit den Mitteln befassen, also heißt es „eingehen auf“.',
      an: 'Vielleicht hast du an „herangehen an“ gedacht. Hier heißt es „auf“. „Herangehen an“ beschreibt, wie man eine Aufgabe anpackt, nicht, womit man sich befasst.',
    },
  },

  // ---------- Teil B: Feste Verbindungen und Vermischungen
  {
    id: 'wpz-09', teil: 'b', offen: false,
    frage: 'Welcher Satz ist korrekt?',
    richtig: ['Die Geschichte handelt von einer Familie, die auseinanderbricht.'],
    warum: 'Hier ist das Muster sauber: „Die Geschichte handelt von …“. In den anderen Sätzen sind „handelt von“ und „es geht um“ vermischt. Bei „geht um“ steht außerdem immer „es“ als Subjekt, nie der Text selbst.',
    fehler: {
      'Die Geschichte handelt um eine Familie, die auseinanderbricht.': 'Hier sind „handelt von“ und „es geht um“ vermischt. Mit „handeln“ steht immer „von“.',
      'In der Geschichte geht es von einer Familie, die auseinanderbricht.': 'Dieselbe Vermischung, nur andersherum: Zu „es geht“ gehört „um“. Richtig wäre „In der Geschichte geht es um eine Familie …“.',
      'Die Geschichte geht um eine Familie, die auseinanderbricht.': 'Bei „geht um“ ist das Subjekt immer „es“: „In der Geschichte geht es um …“. Willst du die Geschichte zum Subjekt machen, brauchst du „handelt von“.',
    },
    tipp: 'Merke dir die zwei Muster: Der Text handelt von … / Im Text geht es um …',
  },
  {
    id: 'wpz-10', teil: 'b', offen: true, form: 'Die Digitalisierung … (sie-Form)',
    satz: 'Die Digitalisierung ___ in dem Text eine zentrale Rolle.',
    richtig: ['spielt'],
    warum: '„Eine Rolle spielen“ ist eine feste Verbindung, das Verb lässt sich nicht austauschen. Häufig wird sie mit „eine Bedeutung haben“ vermischt. Auch „eine Rolle einnehmen“ gibt es, dann müsste aber am Satzende „ein“ stehen.',
    fehler: {
      hat: 'Vermischung mit „hat eine Bedeutung“. Eine Rolle „spielt“ man. Mit „hat“ könntest du schreiben: „Die Digitalisierung hat in dem Text eine zentrale Bedeutung.“',
      nimmt: '„Eine Rolle einnehmen“ gibt es zwar, dann fehlt aber am Satzende das „ein“. Ohne „ein“ passt nur „spielt“.',
      macht: '„Eine Rolle machen“ gibt es nicht. „Machen“ ist im Aufsatz fast immer zu unbestimmt. Bei festen Verbindungen gehört das Verb zum Nomen: eine Rolle spielen, Kritik üben, eine Entscheidung treffen.',
    },
  },
  {
    id: 'wpz-11', teil: 'b', offen: true, form: 'Das Argument … (es-Form)',
    satz: 'Das Argument ___ einen wichtigen Beitrag zur Debatte.',
    richtig: ['leistet', 'liefert'],
    warum: '„Einen Beitrag leisten“ ist die feste Verbindung, „liefern“ geht ebenfalls. Häufige Fehler sind „machen“ und „geben“, die aus der gesprochenen Sprache kommen. Im Aufsatz wirken sie unbeholfen.',
    fehler: {
      macht: '„Einen Beitrag machen“ ist umgangssprachlich. Die feste Verbindung heißt „einen Beitrag leisten“. Statt „machen“ gibt es fast immer ein genaueres Verb.',
      gibt: '„Einen Beitrag geben“ klingt unbeholfen. Üblich ist „leisten“ oder „liefern“. „Geben“ verbindet man eher mit Dingen, die man jemandem überreicht.',
      tut: '„Tun“ ist viel zu allgemein und hier nicht üblich. Es sagt nichts darüber, was das Argument für die Debatte leistet.',
    },
  },
  {
    id: 'wpz-12', teil: 'b', offen: true, form: 'Die Autorin … (sie-Form)',
    satz: 'Die Autorin ___ deutliche Kritik an der Bildungspolitik.',
    richtig: ['übt', 'äußert'],
    warum: 'Kritik „übt“ oder „äußert“ man, so heißen die festen Verbindungen. „Kritik machen“ und „Kritik geben“ hört man oft im Gespräch, in Texten wirken sie unbeholfen. Merk dir auch die Präposition: Kritik üben an etwas.',
    fehler: {
      macht: '„Kritik machen“ ist umgangssprachlich. Kritik „übt“ oder „äußert“ man. Mit „machen“ wirkt ein Aufsatz schnell unbeholfen.',
      gibt: '„Kritik geben“ klingt mündlich und ist in Texten nicht üblich. Es entsteht wohl aus „Feedback geben“, mit „Kritik“ verbindet sich aber „üben“ oder „äußern“.',
      stellt: 'Vermischung mit „stellt Forderungen“ oder „stellt infrage“. Mit „Kritik“ verbindet sich „üben“ oder „äußern“.',
    },
  },
  {
    id: 'wpz-13', teil: 'b', offen: true, form: 'der Autor … (er-Form)',
    satz: 'Gleich zu Beginn ___ der Autor die These auf, dass Bildung der Schlüssel zum Erfolg sei.',
    richtig: ['stellt'],
    warum: 'Eine These „stellt man auf“: Das „auf“ am Satzende gehört zum Verb „aufstellen“. Andere Verben mit „auf“ ergeben einen ganz anderen Sinn, etwa „aufmachen“ (öffnen) oder „auflegen“ (Telefon, Musik). Achte bei trennbaren Verben immer auf beide Teile.',
    fehler: {
      macht: '„Etwas aufmachen“ heißt „öffnen“. Eine These „stellt“ man auf. Achte bei trennbaren Verben auf beide Teile: „stellt … auf“.',
      setzt: '„Aufsetzen“ passt zu einem Hut oder einem Vertrag. Vielleicht Vermischung mit „setzt voraus“. Mit „These“ verbindet sich nur „aufstellen“.',
      legt: '„Auflegen“ passt zum Telefon oder zu Musik. Eine These „stellt“ man auf. Das „auf“ am Satzende muss zum Verb davor passen.',
    },
  },
  {
    id: 'wpz-14', teil: 'b', offen: true, form: 'die Protagonistin … (sie-Form)',
    satz: 'Am Ende ___ die Protagonistin eine folgenschwere Entscheidung.',
    richtig: ['trifft', 'fällt'],
    warum: 'Eine Entscheidung „trifft“ oder „fällt“ man, so heißen die festen Verbindungen. Häufig liest man „macht eine Entscheidung“. Das ist vom Englischen „make a decision“ beeinflusst und im Deutschen umgangssprachlich.',
    fehler: {
      macht: 'Umgangssprachlich und vom Englischen „make a decision“ beeinflusst. Im Aufsatz heißt es „trifft“ oder „fällt“.',
      tut: '„Eine Entscheidung tun“ gibt es nicht. „Tun“ ist zu allgemein, Entscheidungen „trifft“ oder „fällt“ man.',
      gibt: 'Vielleicht Vermischung mit „gibt den Ausschlag“. Entscheidungen „trifft“ man. „Den Ausschlag geben“ heißt, dass etwas entscheidend ist, nicht, dass jemand entscheidet.',
    },
  },
  {
    id: 'wpz-15', teil: 'b', offen: true, form: 'Die Maßnahme … (sie-Form)',
    satz: 'Die Maßnahme ___ zu einer deutlichen Verbesserung.',
    richtig: ['führt'],
    warum: 'Die Präposition „zu“ entscheidet hier über das Verb: „führen zu“. „Sorgt“ und „bringt“ wären mit einer anderen Präposition richtig („sorgt für“, „bringt eine Verbesserung“). Achte bei solchen Lücken immer auf das Wort direkt danach.',
    fehler: {
      sorgt: '„Sorgen“ geht mit „für“: „sorgt für eine Verbesserung“. Hier steht aber „zu“. Das Wort nach der Lücke entscheidet also über das Verb.',
      bringt: '„Bringt eine Verbesserung“ ginge ohne „zu“. Mit „zu“ passt nur „führt“. Achte bei solchen Lücken auf die Präposition dahinter.',
      macht: '„Macht zu einer Verbesserung“ ist grammatisch nicht möglich. „Machen“ braucht hier ein Objekt („macht die Lage besser“) und passt nicht zu „zu einer Verbesserung“.',
    },
    notiz: 'Gut für Gespräche im Unterricht, weil hier die Präposition das Verb bestimmt.',
  },

  // ---------- Teil C: Genaue Verben für die Analyse (nur Auswahl)
  {
    id: 'wpz-16', teil: 'c', offen: false,
    satz: 'Mit der rhetorischen Frage ___ der Autor, wie ernst die Lage ist.',
    richtig: ['verdeutlicht'],
    warum: '„Verdeutlicht“ benennt, was die rhetorische Frage leistet: Sie macht dem Leser den Ernst der Lage bewusst. „Sagt“ und „meint“ wären zu ungenau, denn eine rhetorische Frage spricht ihre Aussage gerade nicht direkt aus. Gute Alternativen sind „unterstreicht“ oder „betont“.',
    moeglich: {
      'macht klar': 'Verständlich, aber eher mündlich. Im Aufsatz wirken „verdeutlicht“ oder „unterstreicht“ besser. Sie meinen dasselbe, klingen aber sachlich.',
    },
    fehler: {
      sagt: 'Zu ungenau. Eine rhetorische Frage spricht ihre Aussage gerade nicht direkt aus. Sie lässt den Leser selbst auf die Antwort kommen, und diese Wirkung soll das Verb benennen.',
      meint: '„Meinen“ beschreibt eine Ansicht und klingt mündlich. Es sagt nichts darüber, was das Stilmittel bewirkt. In der Analyse geht es um die Wirkung des Mittels, nicht um die Meinung des Autors.',
    },
  },
  {
    id: 'wpz-17', teil: 'c', offen: false,
    satz: 'Der Politiker ___, die Steuern seien zu niedrig, legt dafür aber keine Belege vor.',
    richtig: ['behauptet'],
    warum: '„Behaupten“ heißt, etwas als wahr hinzustellen, ohne es zu belegen. Genau das sagt der zweite Teil des Satzes. „Weist nach“ und „widerlegt“ setzen dagegen Belege voraus oder kehren die Aussage um.',
    moeglich: {
      erklärt: 'Möglich, aber neutral. Der Satz betont, dass Belege fehlen, und genau das drückt „behauptet“ aus. Ein genaues Redeverb zeigt, wie du eine Aussage einschätzt.',
    },
    fehler: {
      'weist nach': 'Widerspruch. Wer etwas nachweist, legt Belege vor. Der Satz sagt aber ausdrücklich, dass er keine vorlegt.',
      widerlegt: '„Widerlegen“ heißt, eine Aussage als falsch zu beweisen. Das passt nicht zu seiner eigenen Position. Man widerlegt die Aussage eines anderen, nicht die eigene These.',
    },
  },
  {
    id: 'wpz-18', teil: 'c', offen: false,
    satz: 'Zwar ___ die Autorin ___, dass Smartphones auch Vorteile haben, sie hält aber an ihrer Kritik fest.',
    richtig: ['räumt … ein'],
    warum: '„Einräumen“ heißt, etwas sachlich zuzugestehen, obwohl man eigentlich eine andere Position vertritt. Das passt genau zu „zwar … aber“. „Zugeben“ klingt dagegen nach Schuld, „abstreiten“ ist das Gegenteil eines Zugeständnisses.',
    moeglich: {
      'gibt … zu': 'Möglich, aber „zugeben“ klingt nach einem Schuldeingeständnis. Für ein sachliches Zugeständnis passt „einräumen“ besser. Die Autorin hat ja nichts falsch gemacht.',
    },
    fehler: {
      'streitet … ab': 'Das Gegenteil eines Zugeständnisses. „Zwar … aber“ verlangt, dass sie etwas zugesteht. Wer etwas abstreitet, gesteht gerade nichts zu.',
      'weist … hin': 'Hier fehlt „darauf“ („weist darauf hin, dass …“), und es drückt kein Zugeständnis aus. Ein Hinweis kann auch die eigene Position stützen, „zwar“ verlangt aber ein Zugeständnis.',
    },
  },
  {
    id: 'wpz-19', teil: 'c', offen: false,
    satz: 'Die Metapher vom „goldenen Käfig“ ___ die Situation der Figur.',
    richtig: ['veranschaulicht'],
    warum: '„Veranschaulicht“ benennt, was eine Metapher leistet: Sie macht etwas Abstraktes vorstellbar, hier eine Lage, die bequem ist und trotzdem einengt. „Bedeutet“ und „erklärt“ passen nicht zu einem sprachlichen Bild. Ebenso gut sind „verdeutlicht“ oder „steht für“.',
    moeglich: {
      beschreibt: 'Möglich, aber blass. Es sagt nicht, was das Stilmittel leistet. „Veranschaulicht“ zeigt, dass das Bild etwas vorstellbar macht.',
      zeigt: 'Möglich, aber sehr allgemein. „Zeigt“ passt zu fast allem. Besser ist ein Verb, das die Wirkung des Bildes benennt, etwa „veranschaulicht“ oder „verdeutlicht“.',
    },
    fehler: {
      bedeutet: 'Eine Metapher „bedeutet“ nicht die Situation. Sie steht für etwas oder macht es anschaulich. Ein Wort bedeutet etwas, ein Bild veranschaulicht etwas.',
      erklärt: 'Ein sprachliches Bild erklärt nichts, es macht etwas vorstellbar. Erklären heißt, etwas begründet darzulegen, und das tut eine Metapher nicht.',
    },
  },

  // ---------- Teil D: Register
  {
    id: 'wpz-20', teil: 'd', offen: false,
    frage: 'Ersetze den umgangssprachlichen Ausdruck: „Der Autor findet soziale Medien eher schlecht.“',
    richtig: ['Der Autor steht sozialen Medien kritisch gegenüber.'],
    warum: '„Kritisch gegenüberstehen“ drückt dieselbe Haltung sachlich und genau aus. „Findet … schlecht“, „nicht so gut“ und „hat was gegen“ klingen nach gesprochener Sprache. Im Aufsatz beschreibst du Haltungen mit Wendungen wie „steht … kritisch gegenüber“, „lehnt … ab“ oder „sieht … skeptisch“.',
    moeglich: {
      'Der Autor sieht soziale Medien negativ.': 'Korrekt, aber blass. „Kritisch gegenüberstehen“ ist genauer und klingt sachlicher. „Negativ“ sagt nur, dass die Haltung ablehnend ist, „kritisch“ zeigt, dass er sie prüfend beurteilt.',
    },
    fehler: {
      'Der Autor findet soziale Medien nicht so gut.': 'Klingt immer noch nach gesprochener Sprache. „Finden“ und „nicht so gut“ sind typische Wendungen aus dem Gespräch.',
      'Der Autor hat was gegen soziale Medien.': 'Umgangssprachlich („was“ statt „etwas“) und ungenau. Außerdem bleibt offen, was genau er gegen soziale Medien einzuwenden hat.',
    },
  },
];
