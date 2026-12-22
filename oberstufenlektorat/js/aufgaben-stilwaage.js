// Abteilung „Stilwaage“: Register und genaue Verben.
// Alle Sätze, Personen und Zitate sind erfunden. Alles Feedback ist vorformuliert, keine KI.
//
// Teil A und C: Satz oder Absatz mit markierten Stellen [a|halt]. Für jede Stelle Optionen, je ein Versuch.
//   r(text, erkl) ✔ · m(text, erkl) ◐ · f(text, erkl) ✘
//   text '' heißt „streichen“, LASSEN heißt „so lassen“ (das Wort bleibt stehen).
//   v: 'betonen' hängt die Bedeutung des Redeeinleitungsverbs aus VERBEN vor die Erklärung.
// Teil B: Aussage einer Person (quelle), Satz mit Lücke ___, Verben zur Wahl, je ein Versuch.

const r = (text, erkl, v) => ({ s: 'r', text, erkl, v });
const m = (text, erkl, v) => ({ s: 'm', text, erkl, v });
const f = (text, erkl, v) => ({ s: 'f', text, erkl, v });
export const LASSEN = null; // Option „so lassen“

// Redeeinleitungsverben und was sie bedeuten
export const VERBEN = {
  meinen: '‚Meint‘ gibt nur wieder, dass jemand eine Ansicht hat. Es klingt mündlich und verrät nicht, was die Person mit ihrer Aussage tut.',
  sagen: '‚Sagt‘ ist neutral, aber blass. Es verrät nicht, ob jemand etwas feststellt, fordert, kritisiert oder zugibt.',
  behaupten: '‚Behauptet‘ unterstellt, dass die Aussage nicht belegt ist. Wer es verwendet, geht auf Abstand zu der Aussage.',
  kritisieren: '‚Kritisiert‘ heißt: Jemand bewertet etwas als schlecht oder falsch.',
  bemaengeln: '‚Bemängelt‘ heißt: Jemand kritisiert einen bestimmten Mangel, also etwas, das fehlt oder nicht gut genug ist.',
  beklagen: '‚Beklagt‘ heißt: Jemand bedauert eine Entwicklung und bewertet sie als schlecht.',
  einraeumen: '‚Räumt ein‘ heißt: Jemand gesteht einen Punkt zu, der eigentlich gegen die eigene Position spricht. Meist folgt danach ein „aber“.',
  zugeben: '‚Gibt zu‘ heißt: Jemand gesteht etwas ein, oft einen eigenen Fehler oder eine Schwäche.',
  einwenden: '‚Wendet ein‘ heißt: Jemand bringt einen Gegengrund gegen eine andere Position vor.',
  betonen: '‚Betont‘ heißt: Jemand hebt etwas als besonders wichtig hervor, etwa durch Wiederholung oder Nachdruck.',
  fordern: '‚Fordert‘ heißt: Jemand verlangt, dass etwas getan wird.',
  vorschlagen: '‚Schlägt vor‘ heißt: Jemand bietet eine Lösung an, ohne sie zu verlangen. Das ist schwächer als ‚fordert‘.',
  bezweifeln: '‚Bezweifelt‘ heißt: Jemand hält etwas für fraglich, ohne es sicher zu widerlegen.',
  bestreiten: '‚Bestreitet‘ heißt: Jemand erklärt eine Aussage für falsch.',
  vermuten: '‚Vermutet‘ heißt: Jemand hält etwas für möglich, ist sich aber nicht sicher.',
  warnen: '‚Warnt davor‘ heißt: Jemand weist auf eine Gefahr oder eine schlechte Folge hin.',
  feststellen: '‚Stellt fest‘ heißt: Jemand gibt eine Tatsache oder ein Ergebnis sachlich wieder, ohne zu werten.',
  belegen: '‚Belegt‘ heißt: Jemand stützt eine Aussage mit Beweisen, Zahlen oder Quellen.',
  versprechen: '‚Verspricht‘ heißt: Jemand sagt zu, dass etwas eintreten wird.',
  unterstellen: '‚Unterstellt‘ heißt: Jemand schreibt anderen eine Absicht zu, meist eine schlechte, ohne sie zu belegen.',
  vorwerfen: '‚Wirft vor‘ heißt: Jemand beschuldigt einen anderen.',
  nachweisen: '‚Weist nach‘ heißt: Jemand beweist etwas mit Belegen.',
};

export const TEILE = [
  { id: 'a', titel: 'Umgangssprache ersetzen', text: 'Acht Sätze aus Aufsätzen. Tausche die markierten Stellen gegen sachliche, genaue Ausdrücke. Nicht jede markierte Stelle muss weg.' },
  { id: 'b', titel: 'Redeeinleitungen', text: 'Zehn Aussagen von Personen. Wähle das Verb, das genau trifft, was die Person mit ihrer Aussage tut.' },
  { id: 'c', titel: 'Ganze Absätze', text: 'Drei Absätze aus Analyse und Erörterung, in denen beides zusammenkommt.' },
];

// ---------- Teil A: Umgangssprache ersetzen
const SAETZE = [
  {
    titel: 'Analyse einer Erzählung',
    text: 'Der Autor [a|zeigt] [b|halt], dass die Hauptfigur [c|total] einsam ist.',
    stellen: {
      a: [
        r('verdeutlicht', 'Genau: ‚Verdeutlicht‘ benennt, was der Autor mit seinem Text erreicht. ‚Zeigt‘ wäre nicht falsch, aber blasser.'),
        m(LASSEN, '‚Zeigt‘ ist nicht falsch, aber blass. ‚Verdeutlicht‘ sagt genauer, was der Autor mit seinem Text erreicht. In der Analyse lohnt sich das genauere Verb.'),
        f('sagt', 'Ein Autor sagt in einer Erzählung nichts direkt, er gestaltet. Für das, was der Text vermittelt, passt ‚verdeutlicht‘. ‚Sagt‘ passt eher zu wörtlicher Rede.'),
      ],
      b: [
        r('', '‚Halt‘ ist ein Füllwort aus der gesprochenen Sprache. Es trägt keine Bedeutung und kann ersatzlos weg.'),
        f('eben', 'Auch ‚eben‘ ist hier ein Füllwort der gesprochenen Sprache. Ein Füllwort gegen ein anderes zu tauschen, hilft nicht.'),
        f('folglich', '‚Folglich‘ kündigt eine Schlussfolgerung an. Hier wird aber nichts gefolgert. Ein Füllwort ersetzt man nicht, man streicht es.'),
      ],
      c: [
        r('zutiefst', 'Gut: ‚Zutiefst‘ verstärkt sachlich und sagt, wie tief die Einsamkeit reicht.'),
        m('sehr', 'Sachlich, aber ungenau. ‚Zutiefst‘ sagt, wie tief die Einsamkeit reicht. Manchmal genügt auch das Adjektiv allein.'),
        f('krass', '‚Krass‘ ist Jugendsprache und gehört nicht in einen Aufsatz. Umgangssprachliche Verstärker wie ‚krass‘, ‚total‘ oder ‚mega‘ ersetzt du durch sachliche oder streichst sie.'),
      ],
    },
    merke: 'Füllwörter wie „halt“, „eben“ und „irgendwie“ streichen. „Zeigt“ ist erlaubt, „verdeutlicht“ ist genauer.',
  },
  {
    titel: 'Inhaltsangabe',
    text: 'Die Figur [a|kriegt] [b|ziemlich viel] Ärger mit ihrem Vater, weil sie [c|keinen Bock auf die Ausbildung hat].',
    stellen: {
      a: [
        r('bekommt', 'Richtig: ‚Bekommt‘ ist die sachliche Form von ‚kriegt‘ und passt zu ‚Ärger‘.'),
        f('erhält', '‚Erhält‘ klingt gehoben, passt aber nicht zu ‚Ärger‘: Man erhält einen Brief, keinen Ärger. Ein gehobenes Wort passt nicht automatisch besser.'),
        f(LASSEN, '‚Kriegt‘ ist umgangssprachlich. Sachlich heißt es ‚bekommt‘. Im Aufsatz verwendest du die Standardsprache.'),
      ],
      b: [
        r('großen', 'Gut: ‚Großen Ärger‘ ist sachlich und kurz.'),
        m('eine Menge', 'Verständlich, aber noch umgangssprachlich. ‚Großen Ärger‘ ist kürzer und sachlich.'),
        f('mega viel', '‚Mega‘ ist Jugendsprache. Es ist noch umgangssprachlicher als ‚ziemlich viel‘.'),
      ],
      c: [
        r('die Ausbildung ablehnt', 'Gut: ‚Ablehnt‘ sagt sachlich und genau, wie die Figur zur Ausbildung steht.'),
        m('keine Lust auf die Ausbildung hat', 'Neutral, aber alltagssprachlich. ‚Ablehnt‘ sagt genauer, wie die Figur zur Ausbildung steht.'),
        f('null Bock auf die Ausbildung hat', '‚Null Bock‘ ist Jugendsprache, noch umgangssprachlicher als das Original. Ersetze die Wendung durch ein sachliches Verb wie ‚ablehnen‘.'),
      ],
    },
    merke: 'In der Inhaltsangabe gilt die sachliche Standardsprache, auch wenn die Figuren selbst umgangssprachlich reden.',
  },
  {
    titel: 'Gedichtanalyse',
    text: 'In dem Gedicht [a|geht es um] die Liebe, und der Dichter [b|benutzt] [c|so] Bilder aus der Natur.',
    stellen: {
      a: [
        r(LASSEN, '‚Es geht um‘ ist im Aufsatz üblich und sachlich genug. Nicht jedes Alltagswort muss ersetzt werden.'),
        m('dreht es sich um', 'Verständlich, aber umgangssprachlicher als ‚geht es um‘. Ersetze ein Wort nur, wenn die neue Fassung sachlicher ist.'),
        f('handelt es sich um', '‚Es handelt sich um‘ ordnet etwas ein, zum Beispiel: Bei dem Text handelt es sich um ein Sonett. Ein Thema nennt es nicht.'),
      ],
      b: [
        r('verwendet', 'Richtig: ‚Verwendet‘ ist der übliche Ausdruck für sprachliche Mittel.'),
        m('nutzt', 'Möglich, aber ‚verwendet‘ ist der übliche Ausdruck für sprachliche Mittel. ‚Nutzen‘ betont eher den Vorteil, den jemand aus etwas zieht.'),
        f('braucht', '‚Braucht‘ heißt: etwas nötig haben. Gemeint ist aber, dass er Bilder einsetzt. Im Alltag sagt man das oft, im Aufsatz ist es ungenau.'),
      ],
      c: [
        r('', '‚So‘ ist hier ein mündliches Füllwort. Ohne es ist der Satz klarer.'),
        r('zahlreiche', 'Auch gut: ‚Zahlreiche‘ ersetzt das unbestimmte ‚so‘ durch eine genaue Angabe.'),
        f('irgendwelche', '‚Irgendwelche‘ klingt abwertend und ungenau. Es wirkt, als seien die Bilder beliebig gewählt.'),
      ],
    },
    merke: 'Nicht alles, was man auch im Alltag sagt, ist umgangssprachlich. „Es geht um“ darf bleiben.',
  },
  {
    titel: 'Sachtextanalyse',
    text: 'Die Ministerin [a|sagt], dass ihr eigenes Gesetz nicht [b|so der Hit] ist, und will es [c|komplett umkrempeln].',
    stellen: {
      a: [
        r('räumt ein', 'Sie gibt eine Schwäche ihres eigenen Gesetzes zu. Genau das drückt ‚einräumen‘ aus.', 'einraeumen'),
        m(LASSEN, 'Neutral, aber blass: Dass sie hier etwas gegen sich selbst zugibt, geht verloren.', 'sagen'),
        f('behauptet', 'Warum sollte sie eine Schwäche des eigenen Gesetzes nur behaupten? ‚Behauptet‘ würde Zweifel an ihrer eigenen Aussage ausdrücken.', 'behaupten'),
      ],
      b: [
        r('gelungen', 'Gut: ‚Nicht gelungen‘ ist sachlich und bewertet das Gesetz klar.'),
        r('ausgereift', 'Gut: ‚Nicht ausgereift‘ sagt genau, dass das Gesetz noch Mängel hat.'),
        f('der Brüller', 'Umgangssprachlich. ‚Der Brüller‘ ersetzt eine Wendung aus dem Gespräch nur durch eine andere.'),
      ],
      c: [
        r('grundlegend überarbeiten', 'Gut: ‚Grundlegend überarbeiten‘ ist sachlich und trifft, was ‚komplett umkrempeln‘ meint.'),
        m('revolutionieren', 'Übertrieben: Eine Revolution ist mehr als eine Überarbeitung. Sachlich heißt auch: nicht übertreiben.'),
        f('total verändern', '‚Total‘ ist umgangssprachlich. ‚Grundlegend‘ sagt dasselbe sachlich.'),
      ],
    },
    merke: 'Ein Redeeinleitungsverb sagt, was jemand mit seiner Aussage tut. Wer eine eigene Schwäche zugibt, räumt etwas ein.',
  },
  {
    titel: 'Erörterung',
    text: 'Das Argument [a|ist echt stark], weil es [b|voll viele] Studien gibt, die das [c|beweisen].',
    stellen: {
      a: [
        r('überzeugt', 'Gut: ‚Überzeugt‘ sagt, was das Argument leistet, ohne umgangssprachlichen Verstärker.'),
        m('ist sehr gut', 'Sachlich, aber ungenau: Gut in welcher Hinsicht? ‚Überzeugt‘ sagt, was das Argument leistet.'),
        f('ist ziemlich stark', '‚Ziemlich stark‘ bleibt umgangssprachlich. Nur ‚echt‘ gegen ‚ziemlich‘ zu tauschen, reicht nicht.'),
      ],
      b: [
        r('zahlreiche', 'Gut: ‚Zahlreiche‘ ist knapp und sachlich.'),
        m('sehr viele', 'Möglich, aber ‚zahlreiche‘ ist knapper und sachlicher. Zwei Wörter lassen sich hier durch eines ersetzen.'),
        f('unendlich viele', 'Eine Übertreibung. Sachlich heißt auch: nicht übertreiben. Keine Zahl von Studien ist unendlich.'),
      ],
      c: [
        r('belegen', 'Genau: Studien belegen eine Aussage mit Daten.'),
        r('stützen', 'Genau: ‚Stützen‘ sagt, dass Studien eine Aussage glaubwürdiger machen.'),
        m(LASSEN, 'Zu stark: Studien belegen oder stützen eine Aussage. Einen Beweis im strengen Sinn gibt es in der Mathematik.'),
      ],
    },
    merke: 'Studien belegen oder stützen eine These. Sie beweisen sie selten.',
  },
  {
    titel: 'Erörterung',
    text: '[a|Ich finde], dass Schuluniformen [b|irgendwie] sinnvoll sind, weil dann niemand mehr wegen seiner Kleidung [c|blöd angemacht] wird.',
    stellen: {
      a: [
        r('Ich bin der Auffassung', 'Gut: So kennzeichnest du deine Meinung sachlich als deine eigene.'),
        r('Ich vertrete die Position', 'Gut: ‚Eine Position vertreten‘ ist die übliche Wendung in der Erörterung.'),
        f('Es ist klar', 'Damit stellst du deine Meinung als Tatsache hin. In der Erörterung kennzeichnest du deine Position als deine.'),
      ],
      b: [
        r('', '‚Irgendwie‘ macht die Aussage unklar und schwächt sie. Ohne das Wort ist der Satz sachlich.'),
        r('durchaus', 'Gut: ‚Durchaus‘ schränkt sachlich ein, ohne die Aussage unklar zu machen.'),
        f('quasi', '‚Quasi‘ heißt ‚sozusagen‘ und ist hier ein Füllwort. Füllwörter schwächen deine Aussage.'),
      ],
      c: [
        r('verspottet', 'Gut: ‚Verspottet‘ beschreibt sachlich, was mit ‚blöd angemacht‘ gemeint ist.'),
        r('ausgegrenzt', 'Gut: ‚Ausgegrenzt‘ benennt die Folge für die Betroffenen.'),
        f(LASSEN, '‚Blöd angemacht‘ ist umgangssprachlich. Es klingt nach einem Gespräch auf dem Schulhof.'),
      ],
    },
    merke: 'Die eigene Meinung darf in die Erörterung, aber in sachlicher Form: „Ich bin der Auffassung, dass …“',
  },
  {
    titel: 'Analyse einer Kurzgeschichte',
    text: 'Der Protagonist [a|perzipiert seine Umgebung] als bedrohlich und [b|realisiert] erst am Ende, dass er sich [c|geirrt hat].',
    stellen: {
      a: [
        r('empfindet seine Umgebung', 'Gut: ‚Empfindet‘ ist verständlich und sagt, dass er die Umgebung als bedrohlich erlebt.'),
        m(LASSEN, 'Fremdwort ohne Gewinn: ‚perzipieren‘ klingt wissenschaftlich, sagt aber nichts anderes als ‚wahrnehmen‘. Sachlich heißt nicht gestelzt.'),
        f('checkt seine Umgebung', '‚Checken‘ ist umgangssprachlich und heißt außerdem eher ‚verstehen‘ oder ‚prüfen‘.'),
      ],
      b: [
        r('erkennt', 'Gut: ‚Erkennt‘ ist das genaue deutsche Wort für diese Einsicht.'),
        r('begreift', 'Gut: ‚Begreift‘ betont, dass ihm etwas klar wird.'),
        m(LASSEN, '‚Realisieren‘ im Sinn von ‚erkennen‘ ist aus dem Englischen übernommen und verbreitet. ‚Erkennt‘ oder ‚begreift‘ ist genauer.'),
      ],
      c: [
        r(LASSEN, '‚Sich irren‘ ist sachlich und genau. Hier muss nichts ersetzt werden.'),
        m('einem Fehlschluss unterlegen ist', 'Korrekt, aber unnötig umständlich. Für eine einfache Sache reicht ein einfaches Wort.'),
        f('verpeilt hat', '‚Verpeilen‘ ist umgangssprachlich. Hier war die ursprüngliche Formulierung schon richtig.'),
      ],
    },
    merke: 'Sachlich ist nicht dasselbe wie kompliziert. Ein Fremdwort lohnt sich nur, wenn es genauer ist.',
  },
  {
    titel: 'Sachtextanalyse',
    text: 'Am Anfang [a|bringt] die Autorin ein Beispiel aus ihrem Alltag, um [b|die Leute] [c|abzuholen].',
    stellen: {
      a: [
        r('nennt', 'Gut: ‚Nennt‘ ist sachlich und genau.'),
        r('schildert', 'Gut: ‚Schildert‘ passt, weil sie ein Erlebnis anschaulich erzählt.'),
        m(LASSEN, 'Umgangssprachlich: Man bringt Brötchen mit. In einem Text nennt oder schildert man ein Beispiel.'),
      ],
      b: [
        r('die Leserinnen und Leser', 'Gut: So benennst du genau, wen der Text erreichen will.'),
        r('die Leserschaft', 'Gut: ‚Die Leserschaft‘ ist knapp und sachlich.'),
        m(LASSEN, 'Ungenau: Gemeint sind die Lesenden des Textes. ‚Die Leute‘ klingt außerdem mündlich.'),
      ],
      c: [
        r('für das Thema zu gewinnen', 'Gut: Das sagt genau, was die Autorin mit dem Beispiel erreichen will.'),
        m(LASSEN, '‚Abholen‘ ist ein Modewort. Wo werden die Lesenden abgeholt? Genauer: für das Thema gewinnen.'),
        f('anzufixen', '‚Anfixen‘ ist umgangssprachlich und stammt aus der Drogensprache.'),
      ],
    },
    merke: 'In der Sachtextanalyse benennst du genau, was die Autorin tut: Sie nennt, schildert, veranschaulicht.',
  },
];

// ---------- Teil B: Redeeinleitungen
const REDE = [
  {
    titel: 'Elternbrief',
    wer: 'Die Schulleiterin Petra Albers in einem Elternbrief',
    zitat: 'Ich weiß, dass das Handyverbot für viele unbequem ist. Trotzdem halten wir daran fest, weil die Pausen ruhiger geworden sind.',
    satz: 'Albers ___, dass das Handyverbot für viele unbequem ist.',
    optionen: [
      r('räumt ein', 'Sie gesteht diesen Punkt zu, obwohl er gegen ihre Entscheidung spricht. Danach kommt das „Trotzdem“.', 'einraeumen'),
      m('meint', 'Inhaltlich richtig, aber dass sie hier etwas zugesteht, geht verloren.', 'meinen'),
      f('betont', 'Sie hebt die Unbequemlichkeit nicht hervor, sie gesteht sie nur zu, bevor sie widerspricht. Achte auf das „Trotzdem“ danach.', 'betonen'),
      f('behauptet', 'Ist das hier so gemeint? Albers stellt keine fragwürdige These auf, sie gibt etwas zu.', 'behaupten'),
    ],
    merke: 'Erst etwas zugeben, dann widersprechen: Das ist ein Einräumen. Achte auf „Trotzdem“, „aber“ oder „doch“ im nächsten Satz.',
  },
  {
    titel: 'Interview',
    wer: 'Der Verkehrsforscher Tim Kessler in einem Interview',
    zitat: 'Jedes Jahr sterben Menschen, weil an Kreuzungen zu schnell gefahren wird. Tempo 30 in Innenstädten muss endlich kommen.',
    satz: 'Kessler ___, dass in Innenstädten Tempo 30 eingeführt wird.',
    optionen: [
      r('fordert', '„Muss endlich kommen“ ist eine klare Forderung. Mit „endlich“ zeigt Kessler außerdem, wie dringend sie ihm ist.', 'fordern'),
      m('schlägt vor', 'Zu schwach: „muss endlich kommen“ ist mehr als ein Vorschlag. Ein Vorschlag lässt offen, ob man ihn annimmt.', 'vorschlagen'),
      f('behauptet', 'Eine Forderung ist keine Behauptung. Kessler stellt nichts als wahr hin, er verlangt etwas.', 'behaupten'),
      f('warnt davor', 'Das kehrt den Sinn um: Kessler will Tempo 30, er warnt nicht davor.', 'warnen'),
    ],
    merke: '„Muss“, „soll endlich“, „wir brauchen“: Daran erkennst du eine Forderung.',
  },
  {
    titel: 'Stellungnahme',
    wer: 'Der Medienpädagoge Jonas Brandt in einer Stellungnahme',
    zitat: 'Ob ein Handyverbot die Noten verbessert, wage ich zu bezweifeln. Dafür gibt es bisher keine Belege.',
    satz: 'Brandt ___, dass ein Handyverbot die Noten verbessert.',
    optionen: [
      r('bezweifelt', 'Brandt hält die Wirkung für fraglich und nennt den Grund: Es fehlen Belege.', 'bezweifeln'),
      m('bestreitet', 'Zu stark: Wer bestreitet, erklärt die Aussage für falsch. Brandt zweifelt nur.', 'bestreiten'),
      f('meint', 'Das kehrt den Sinn um: „Brandt meint, dass ein Handyverbot die Noten verbessert“ hieße, er glaubt daran.', 'meinen'),
      f('kritisiert', 'Das ergibt keinen Sinn: Man kritisiert nicht, dass Noten besser werden. Brandt zweifelt an der Wirkung.', 'kritisieren'),
    ],
    merke: 'Ein falsches Redeeinleitungsverb kann die Aussage ins Gegenteil verkehren. Lies deinen Satz noch einmal mit der Quelle im Kopf.',
  },
  {
    titel: 'Werbeanzeige',
    wer: 'Eine Werbeanzeige eines Nachhilfeinstituts',
    zitat: 'Mit unserer Methode verbessert sich jedes Kind in drei Monaten um zwei Noten.',
    satz: 'Die Anzeige ___, dass sich jedes Kind in drei Monaten um zwei Noten verbessert.',
    optionen: [
      r('behauptet', 'Hier passt es genau: Die Aussage ist nicht belegt und kaum glaubhaft. ‚Behauptet‘ macht deinen Abstand sichtbar.', 'behaupten'),
      r('verspricht', 'Passt zur Werbung: Die Anzeige sagt einen Erfolg zu.', 'versprechen'),
      f('stellt fest', 'Klingt, als sei das eine geprüfte Tatsache. So übernimmst du die Werbeaussage ungeprüft.', 'feststellen'),
      f('belegt', 'Die Anzeige nennt keinen einzigen Beleg. Mit ‚belegt‘ würdest du die Werbeaussage ungeprüft bestätigen.', 'belegen'),
    ],
    merke: '„Behauptet“ ist richtig, wenn du zeigen willst, dass eine Aussage unbelegt ist. Bei belegten Aussagen wirkt es wie ein Vorwurf.',
  },
  {
    titel: 'Rede',
    wer: 'Die Klimaaktivistin Mira Seidel in einer Rede',
    zitat: 'Es geht um unsere Zukunft. Um unsere Zukunft, nicht um eure. Ich sage es noch einmal: um unsere Zukunft.',
    satz: 'Seidel ___, dass es um die Zukunft der jungen Generation geht.',
    optionen: [
      r('betont', 'Sie wiederholt die Aussage dreimal. Das ist Nachdruck: Dieser Punkt ist ihr besonders wichtig.', 'betonen'),
      m('stellt fest', 'Sachlich, aber die Wiederholung und der Nachdruck gehen verloren.', 'feststellen'),
      f('behauptet', 'Ist das hier so gemeint? Seidel hebt eine Aussage hervor, die kaum strittig ist. ‚Behauptet‘ klingt, als zweifelst du daran.', 'behaupten'),
      f('räumt ein', 'Sie gibt nichts zu, was gegen ihre Position spricht. Einräumen setzt einen Gegenpunkt voraus.', 'einraeumen'),
    ],
    merke: 'Wiederholungen, Ausrufe und „Ich sage es noch einmal“ sind Zeichen für Nachdruck. Dann passt „betont“ oder „hebt hervor“.',
  },
  {
    titel: 'Leserbrief',
    wer: 'Hans Weber in einem Leserbrief',
    zitat: 'Seit Monaten fällt der Bus um 7.10 Uhr regelmäßig aus. Die Stadtwerke reagieren auf keine einzige Beschwerde.',
    satz: 'Weber ___, dass die Stadtwerke auf Beschwerden nicht reagieren.',
    optionen: [
      r('kritisiert', 'Weber bewertet das Verhalten der Stadtwerke als schlecht.', 'kritisieren'),
      r('bemängelt', 'Genau: Er nennt einen konkreten Mangel.', 'bemaengeln'),
      m('stellt fest', 'Inhaltlich richtig, aber neutral. Webers Ärger und seine Bewertung gehen verloren.', 'feststellen'),
      f('räumt ein', 'Weber gibt nichts zu, er beschwert sich. Seine Aussage ist eine Beschwerde, kein Zugeständnis.', 'einraeumen'),
    ],
    merke: 'Wer etwas als schlecht bewertet, kritisiert oder bemängelt. „Stellt fest“ ist für wertfreie Aussagen.',
  },
  {
    titel: 'Sachbuch',
    wer: 'Die Sachbuchautorin Anna Lenz',
    zitat: 'Möglicherweise liegt die sinkende Lesefreude auch daran, dass Schulbücher immer kürzer werden. Untersucht hat das allerdings noch niemand.',
    satz: 'Lenz ___, dass die sinkende Lesefreude auch mit kürzeren Schulbüchern zusammenhängt.',
    optionen: [
      r('vermutet', '„Möglicherweise“ und „untersucht hat das noch niemand“: Sie ist sich nicht sicher.', 'vermuten'),
      m('behauptet', 'Die Aussage ist tatsächlich unbelegt. Aber Lenz sagt das selbst und formuliert vorsichtig. Mit ‚behauptet‘ klingt es, als wolltest du ihr widersprechen.', 'behaupten'),
      f('stellt fest', 'Zu sicher: Lenz sagt selbst, dass es nicht untersucht ist. ‚Stellt fest‘ passt nur für gesicherte Ergebnisse.', 'feststellen'),
      f('weist nach', 'Einen Nachweis gibt es nicht. Lenz sagt selbst, dass das noch niemand untersucht hat.', 'nachweisen'),
    ],
    merke: 'Wörter wie „möglicherweise“, „vielleicht“ oder „wahrscheinlich“ in der Quelle zeigen eine Vermutung.',
  },
  {
    titel: 'Ratgeber',
    wer: 'Der Kinderarzt Felix Hahn in einem Ratgeber',
    zitat: 'Wenn Kinder vor dem Einschlafen noch am Handy sind, schlafen sie schlechter. Auf Dauer leiden darunter Konzentration und Gesundheit.',
    satz: 'Hahn ___, dass Kinder durch das Handy vor dem Einschlafen schlechter schlafen.',
    optionen: [
      r('warnt davor', 'Er zeigt eine schlechte Folge auf, bis hin zur Gesundheit.', 'warnen'),
      m('meint', 'Inhaltlich richtig, aber blass. Dass Hahn vor einer Gefahr warnt, geht verloren.', 'meinen'),
      f('fordert', 'Das kehrt den Sinn um: Hahn verlangt nicht, dass Kinder schlechter schlafen.', 'fordern'),
      f('gibt zu', 'Hahn gesteht keinen eigenen Fehler ein. Er spricht über eine Gefahr für Kinder, nicht über sich.', 'zugeben'),
    ],
    merke: 'Achte bei „fordert“ und „warnt davor“ auf den Inhalt danach: Gefordert wird das Erwünschte, gewarnt wird vor dem Unerwünschten.',
  },
  {
    titel: 'Dramenszene',
    wer: 'Die Mutter zu ihrer Tochter in einer Dramenszene',
    zitat: 'Du hast recht, ich war oft nicht da. Aber ich habe das alles für dich getan.',
    satz: 'Die Mutter ___, dass sie oft nicht für ihre Tochter da war.',
    optionen: [
      r('gibt zu', 'Sie gesteht ein eigenes Versäumnis ein: „Du hast recht“.', 'zugeben'),
      r('räumt ein', 'Sie gesteht einen Punkt zu, der gegen sie spricht, und widerspricht danach mit „Aber“.', 'einraeumen'),
      f('betont', 'Sie hebt ihr Fehlen nicht hervor, sie gibt es zu. Das „Du hast recht“ zeigt ein Zugeständnis.', 'betonen'),
      f('unterstellt', 'Unterstellen kann man nur anderen etwas. Hier spricht die Mutter über sich selbst.', 'unterstellen'),
    ],
    merke: 'Auch in der Analyse von Figurenrede gilt: Das Verb benennt, was die Figur mit ihren Worten tut.',
  },
  {
    titel: 'Kommentar',
    wer: 'Bernd Krause in einem Zeitungskommentar',
    zitat: 'Die Befürworter des Verbots wollen doch nur die Jugendlichen kontrollieren.',
    satz: 'Krause ___, sie wollten Jugendliche nur kontrollieren.',
    optionen: [
      r('unterstellt den Befürwortern', 'Krause nennt eine Absicht, die er nicht belegt. Das „doch nur“ zeigt, dass er ihnen eine schlechte Absicht zuschreibt.', 'unterstellen'),
      m('wirft den Befürwortern vor', 'Passt, aber ‚unterstellt‘ trifft genauer, dass Krause für die Absicht keinen Beleg nennt.', 'vorwerfen'),
      f('weist den Befürwortern nach', 'Ein Nachweis bräuchte Belege. Krause nennt keine, er stellt nur eine Behauptung auf.', 'nachweisen'),
      f('räumt ein', 'Krause gibt keinen Gegenpunkt zu, er greift die Gegenseite an.', 'einraeumen'),
    ],
    merke: 'Wenn jemand der Gegenseite eine Absicht zuschreibt, ohne sie zu belegen, unterstellt er ihr etwas.',
  },
];

// ---------- Teil C: Ganze Absätze
const ABSAETZE = [
  {
    titel: 'Sachtextanalyse',
    text: 'Die Journalistin Sarah Klein [a|meint], dass Handys den Pausenhof verändert haben. Sie [b|labert zuerst über ihre eigene Schulzeit], als man in der Pause noch Fußball gespielt hat. Dann [c|sagt sie], dass es auch gute Gründe für Handys gibt, etwa die Erreichbarkeit für Eltern. Am Ende [d|sagt] sie aber, dass Schulen handyfreie Pausen einführen. Ihre Argumentation ist [e|echt nicht schlecht], weil sie auch die Gegenseite berücksichtigt.',
    stellen: {
      a: [
        r('stellt fest', 'Ihre Ausgangsbeobachtung gibt sie als Tatsache wieder.', 'feststellen'),
        r('beklagt', 'Sie bewertet die Veränderung als schlecht. Das passt zu ihrer Forderung am Ende.', 'beklagen'),
        m(LASSEN, 'Blass und mündlich.', 'meinen'),
        f('gibt zu', 'Sie gesteht nichts ein, das gegen ihre Position spricht.', 'zugeben'),
      ],
      b: [
        r('erzählt zuerst von ihrer eigenen Schulzeit', 'Gut: ‚Erzählt von‘ ist neutral und passt zu einer persönlichen Erinnerung.'),
        r('berichtet zuerst über ihre eigene Schulzeit', 'Gut: ‚Berichtet über‘ ist sachlich und passt zu einem Rückblick.'),
        m('referiert zuerst über ihre eigene Schulzeit', 'Zu hoch gegriffen: Ein Referat ist ein sachlicher Vortrag, keine Erinnerung an die eigene Schulzeit.'),
        f('quatscht zuerst über ihre eigene Schulzeit', 'Umgangssprachlich und abwertend. Wie ‚labert‘ klingt es, als sei ihr Beispiel überflüssig.'),
      ],
      c: [
        r('räumt sie ein', 'Sie gesteht Gründe zu, die gegen ihre Position sprechen.', 'einraeumen'),
        m(LASSEN, 'Neutral, aber das Einräumen geht verloren.', 'sagen'),
        f('betont sie', 'Sie hebt die Gegengründe nicht hervor, sie gesteht sie zu, bevor sie widerspricht.', 'betonen'),
        f('behauptet sie', 'Damit unterstellst du der Autorin, sie stelle die Gegengründe als unbelegt hin. Sie erkennt sie aber an.', 'behaupten'),
      ],
      d: [
        r('fordert', 'Am Ende verlangt sie eine Maßnahme.', 'fordern'),
        m(LASSEN, 'Grammatisch möglich, aber aus „sagt, dass Schulen … einführen“ wird nicht klar, dass sie das verlangt.', 'sagen'),
        f('vermutet', 'Sie vermutet nicht, dass Schulen das tun, sie verlangt es.', 'vermuten'),
      ],
      e: [
        r('überzeugend', 'Gut: ‚Überzeugend‘ ist sachlich, und der weil-Satz liefert die Begründung.'),
        r('nachvollziehbar', 'Gut: ‚Nachvollziehbar‘ bewertet sachlich, wie gut man der Argumentation folgen kann.'),
        f('voll okay', 'Umgangssprachlich. Ein Urteil im Aufsatz braucht ein sachliches Adjektiv wie ‚überzeugend‘.'),
      ],
    },
    merke: 'Ein Absatz wird lebendig und genau, wenn die Redeeinleitungen den Gang der Argumentation zeigen: feststellen, einräumen, fordern.',
  },
  {
    titel: 'Dramenanalyse',
    text: 'In der Szene [a|kriegen sich Vater und Sohn heftig in die Haare]. Der Vater [b|meint], dass der Junge sein Leben verschwendet. Der Sohn [c|gibt zu], dass er die Schule [d|geschmissen] hat, [e|sagt] aber, dass er glücklich ist. Die vielen Ausrufe [f|zeigen halt], wie aufgewühlt beide sind.',
    stellen: {
      a: [
        r('geraten Vater und Sohn in einen heftigen Streit', 'Gut: ‚In Streit geraten‘ ist eine sachliche feste Verbindung.'),
        r('streiten Vater und Sohn heftig', 'Gut: Kurz und sachlich, das Verb trägt die Aussage.'),
        f('zoffen sich Vater und Sohn heftig', '‚Sich zoffen‘ ist umgangssprachlich. Es ersetzt eine Wendung aus dem Gespräch nur durch eine andere.'),
      ],
      b: [
        r('wirft dem Sohn vor', 'Der Vater beschuldigt den Sohn.', 'vorwerfen'),
        r('kritisiert', 'Der Vater bewertet das Leben des Sohnes als verfehlt.', 'kritisieren'),
        m(LASSEN, 'Blass: Dass der Vater den Sohn angreift, geht verloren.', 'meinen'),
        f('räumt ein', 'Der Vater gibt nichts zu, er greift an.', 'einraeumen'),
      ],
      c: [
        r(LASSEN, 'Passt: Der Sohn gesteht etwas ein, das gegen ihn spricht.', 'zugeben'),
        r('räumt ein', 'Passt: Er gesteht den Abbruch zu und widerspricht danach mit „aber“.', 'einraeumen'),
        f('behauptet', 'Dass er die Schule abgebrochen hat, ist in der Szene eine Tatsache, keine unbelegte Aussage.', 'behaupten'),
      ],
      d: [
        r('abgebrochen', 'Genau: ‚Abgebrochen‘ sagt sachlich, dass er die Schule ohne Abschluss verlassen hat.'),
        m('verlassen', 'Ungenau: Verlassen hat man die Schule auch nach dem Abschluss.'),
        f(LASSEN, '‚Geschmissen‘ ist umgangssprachlich. Sachlich heißt es ‚abgebrochen‘.'),
      ],
      e: [
        r('betont', 'Er hebt hervor, was ihm wichtig ist, gegen den Vorwurf des Vaters.', 'betonen'),
        m(LASSEN, 'Neutral, aber blass.', 'sagen'),
        f('vermutet', 'Ob er glücklich ist, weiß er selbst. Er vermutet es nicht.', 'vermuten'),
      ],
      f: [
        r('verdeutlichen', 'Gut: ‚Verdeutlichen‘ benennt, was die Ausrufe leisten, und das Füllwort ist weg.'),
        r('unterstreichen', 'Gut: ‚Unterstreichen‘ zeigt, dass die Ausrufe die Aufregung verstärken.'),
        m('beweisen', 'Zu stark: Ein sprachliches Mittel beweist nichts, es verdeutlicht oder unterstreicht.'),
        f(LASSEN, '‚Halt‘ ist ein Füllwort, und ‚zeigen‘ bleibt blass.'),
      ],
    },
    merke: 'In der Dramenanalyse benennen die Verben, was die Figuren miteinander tun: vorwerfen, zugeben, betonen, widersprechen.',
  },
  {
    titel: 'Erörterung',
    text: '[a|Klar ist], dass ein Tempolimit [b|mega viel] CO₂ einsparen würde. Kritiker [c|sagen zwar], dass die Freiheit der Autofahrer eingeschränkt wird. Doch dieses Argument [d|zieht nicht], weil in fast allen Ländern Europas längst Tempolimits auf Autobahnen gelten. [e|Deswegen] sollte auch Deutschland ein Tempolimit einführen.',
    stellen: {
      a: [
        r('Studien zeigen', 'Du stützt deine Aussage auf Belege, statt sie als selbstverständlich hinzustellen.'),
        m('Unbestritten ist', 'Sachlich, aber Vorsicht: Wie viel ein Tempolimit einspart, ist umstritten. Du stellst eine strittige Aussage als sicher hin.'),
        f('Fakt ist', 'Umgangssprachlich, und es stellt eine strittige Aussage als Tatsache hin.'),
      ],
      b: [
        r('erheblich', 'Gut: ‚Erheblich‘ ist sachlich und sagt, dass die Einsparung groß wäre.'),
        m('eine Menge', 'Verständlich, aber umgangssprachlich. ‚Erheblich‘ ist sachlich und kürzer.'),
        f('unglaublich viel', 'Eine Übertreibung. In der Erörterung schwächt sie dein Argument, weil sie unglaubwürdig wirkt.'),
      ],
      c: [
        r('wenden zwar ein', 'Die Kritiker bringen einen Gegengrund vor.', 'einwenden'),
        m('behaupten zwar', 'Möglich, wenn du zeigen willst, dass du das Argument für unbelegt hältst. Neutraler ist ‚wenden ein‘.', 'behaupten'),
        f('räumen zwar ein', 'Einräumen tut man etwas, das gegen die eigene Position spricht. Die Kritiker bringen aber ihr eigenes Argument vor.', 'einraeumen'),
      ],
      d: [
        r('überzeugt nicht', 'Gut: ‚Überzeugt nicht‘ widerspricht sachlich, die Begründung folgt im weil-Satz.'),
        r('greift zu kurz', 'Gut: ‚Greift zu kurz‘ heißt, das Argument übersieht etwas Wichtiges.'),
        f('ist Quatsch', 'Umgangssprachlich und abwertend. Eine Gegenposition widerlegst du mit Gründen, nicht mit Abwertung.'),
      ],
      e: [
        r(LASSEN, '‚Deswegen‘ ist sachlich und zeigt die Folgerung. Hier muss nichts ersetzt werden.'),
        r('Aus diesen Gründen', 'Gut: ‚Aus diesen Gründen‘ fasst die Argumente davor zusammen.'),
        m('Also', '‚Also‘ am Satzanfang klingt mündlich. ‚Deswegen‘ oder ‚aus diesen Gründen‘ ist sachlicher.'),
      ],
    },
    merke: 'Einwenden und einräumen verwechseln viele: Die Gegenseite wendet etwas ein, du selbst räumst etwas ein.',
  },
];

const punkteStellen = (a) => Object.keys(a.stellen).length;

export const AUFGABEN = [
  ...SAETZE.map((a, i) => ({ ...a, art: 'stellen', id: `sw-a${i + 1}`, teil: 'a', max: punkteStellen(a) })),
  ...REDE.map((a, i) => ({ ...a, art: 'rede', id: `sw-b${i + 1}`, teil: 'b', max: 2 })),
  ...ABSAETZE.map((a, i) => ({ ...a, art: 'stellen', id: `sw-c${i + 1}`, teil: 'c', max: punkteStellen(a) })),
];
