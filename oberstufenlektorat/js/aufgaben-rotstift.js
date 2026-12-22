// Abteilung „Rotstift“: sechs Absätze, die wie Schülertexte klingen, mit 24 eingebauten Ausdrucksfehlern.
// Alle Texte, Autoren, Werke und Zeitungen sind erfunden. Alle Rückmeldungen sind vorformuliert, keine KI.
//
// So ist ein Text aufgeschrieben:
//   text     der Absatz, wie die Schüler ihn lesen. [a|handelt es um] ist der Trefferbereich von Fehler a:
//            Ein Klick auf irgendein Wort darin zählt als Treffer. Ein Fehler darf mehrere Bereiche haben
//            ([a|machen] … [a|Streit]). [c~|sagt] zählt als Treffer, wird in der Auswertung aber nicht markiert.
//   nachher  der korrigierte Absatz für die Auswertung, die geänderte Stelle wieder als [a|…] markiert
//   fehler   je Fehler: typ (WW, S, B, A, W), zweit (zweiter Typ, gilt als ◐) mit eigenem Text,
//            optionen (s: r ✔ · m ◐ · f ✘, erkl = Rückmeldung zu dieser Wahl), erkl, merke („So geht’s“), bonus
//   kurz     Fehler, die im späteren Profi-Modus eingetippt werden sollen (noch nicht umgesetzt)

// Die fünf Fehlertypen. Die Kürzel am Rand lassen sich in den Einstellungen ändern, hier stehen die Vorgaben.
export const TYPEN = [
  {
    id: 'WW', name: 'Wortwahl', kuerzel: 'WW',
    erkl: 'Ein Wort passt nicht: falsche Präposition, Wörter, die nicht zusammenpassen, oder ein zu ungenaues Wort.',
    falsch: 'Die Wortstellung stimmt hier. Schau dir das Wort selbst an: Passt es zu den Wörtern daneben? Oft steckt der Fehler in einer Präposition oder einem Verb, das nicht zum Nomen passt.',
    tipp: 'Achte auf feste Verbindungen: Welche Präposition gehört zum Verb? (handeln von, sorgen für, appellieren an)',
  },
  {
    id: 'S', name: 'Satzbau', kuerzel: 'S',
    erkl: 'Satzglieder stehen an der falschen Stelle, z. B. hinter dem Verb (Nachfeld), oder das Verb steht nicht in der Satzklammer.',
    falsch: 'Die Wörter selbst sind in Ordnung. Schau dir an, wo sie im Satz stehen (Vorfeld, Satzklammern, Mittelfeld, Nachfeld). Ein Satzbaufehler verschwindet, wenn du dieselben Wörter umstellst.',
    tipp: 'Prüfe jeden Nebensatz: Steht das Verb am Ende (rechte Satzklammer)? Steht dahinter noch etwas (Nachfeld)?',
  },
  {
    id: 'B', name: 'Bezug', kuerzel: 'B',
    erkl: 'Es ist unklar, worauf sich ein Pronomen (er, sie, es, diese) oder ein Relativsatz bezieht.',
    falsch: 'Wörter und Stellung sind in Ordnung. Frag dich: Worauf bezieht sich dieses Wort? Ist das eindeutig? Kommen zwei oder mehr Bezugswörter infrage, ist es ein Bezugsfehler.',
    tipp: 'Lies jedes Pronomen gezielt nach: Worauf bezieht es sich? Gibt es mehrere Möglichkeiten?',
  },
  {
    id: 'A', name: 'Ausdruck', kuerzel: 'A',
    erkl: 'Der Ausdruck ist umgangssprachlich oder zu mündlich für einen Aufsatz.',
    falsch: 'Grammatisch ist das korrekt. Frag dich: Würdest du das so in einer Klausur schreiben oder eher so sagen? Klingt es nach Gespräch, ist es ein Ausdrucksfehler.',
    tipp: 'Streiche Verstärker wie echt, total, voll, mega und ersetze saloppe Verben (rüberkommen, ausrasten) durch sachliche.',
  },
  {
    id: 'W', name: 'Wiederholung', kuerzel: 'W',
    erkl: 'Dasselbe Wort steht kurz hintereinander mehrfach im Text.',
    falsch: 'Das Wort selbst passt. Schau, ob es kurz davor schon einmal vorkommt. Eine Wiederholung erkennst du am besten, wenn du die Sätze davor noch einmal liest.',
    tipp: 'Lies deinen Text auf Wörter durch, die kurz hintereinander mehrfach vorkommen, vor allem Verben wie ‚sagt‘, ‚zeigt‘, ‚macht‘. Ersetze sie durch genauere.',
  },
];

// Ergänzt: Für ◐ Wortwahl bei einem Ausdrucksfehler steht im Konzept nicht überall ein eigener Text
const ZWEIT_AUSDRUCK = 'Auch die Wortwahl, ja. Das Hauptproblem ist aber, dass der Ausdruck umgangssprachlich ist.';

export const TEILE = [
  { id: 'a', titel: 'Einstieg', text: 'Einleitung einer Inhaltsangabe und Gedichtanalyse, je drei Fehler.' },
  { id: 'b', titel: 'Analyse und Erörterung', text: 'Sachtextanalyse und Erörterung, je vier Fehler.' },
  { id: 'c', titel: 'Drama und Rede', text: 'Szenenanalyse und Redeanalyse, je fünf Fehler.' },
];

const TEXTE = [
  // ---------- Text 1
  {
    teil: 'a',
    titel: 'Einleitung einer Inhaltsangabe',
    text: 'In der Kurzgeschichte „Der Riss“ von Lena Hartwig, erschienen 2019, [a|handelt es um] einen Jungen namens Tim, der nach der Trennung seiner Eltern den Kontakt zu seinem Vater verliert. Tim zieht sich immer mehr zurück und spricht kaum noch mit seiner Mutter. Erst als er beim Aufräumen einen alten Brief seines Vaters findet, beginnt er sich zu öffnen, [b|der ihm zeigt], dass dieser ihn nie vergessen hat. Die Geschichte ist [c|echt traurig], macht aber auch Hoffnung.',
    nachher: 'In der Kurzgeschichte „Der Riss“ von Lena Hartwig, erschienen 2019, [a|geht es um] einen Jungen namens Tim, der nach der Trennung seiner Eltern den Kontakt zu seinem Vater verliert. Tim zieht sich immer mehr zurück und spricht kaum noch mit seiner Mutter. [b|Erst als er beim Aufräumen einen alten Brief seines Vaters findet, der ihm zeigt, dass dieser ihn nie vergessen hat, beginnt er sich zu öffnen.] Die Geschichte [c|wirkt bedrückend], macht aber auch Hoffnung.',
    fehler: {
      a: {
        typ: 'WW', kurz: true,
        optionen: [
          { s: 'r', text: 'geht es um', erkl: 'Genau: Nach ‚In der Kurzgeschichte …‘ steht ‚es geht um‘. ‚Handeln‘ bräuchte die Geschichte selbst als Subjekt, mit ‚es‘ geht das nicht.' },
          { s: 'f', text: 'handelt es von', erkl: '‚Handeln von‘ braucht den Text als Subjekt: ‚Die Kurzgeschichte handelt von …‘. Nach ‚In der Kurzgeschichte …‘ passt nur ‚geht es um‘. Mit ‚es‘ als Subjekt ergibt ‚handeln‘ keinen Sinn.' },
          { s: 'f', text: 'handelt es über', erkl: '‚Über‘ passt zu ‚berichtet über‘, nicht zu ‚handeln‘. Außerdem bleibt das Problem mit ‚es‘ als Subjekt bestehen.' },
        ],
        erkl: '‚Handelt … um‘ vermischt zwei Wendungen: ‚Der Text handelt von …‘ und ‚Im Text geht es um …‘.',
        merke: 'Zwei Muster merken: Der Text handelt von … / Im Text geht es um …',
      },
      b: {
        typ: 'B',
        zweit: { typ: 'S', text: 'Die Stellung ist die Ursache, aber die Folge ist: Man weiß nicht, worauf sich ‚der‘ bezieht. Das ist ein Bezugsfehler.' },
        optionen: [
          { s: 'r', text: 'Erst als er beim Aufräumen einen alten Brief seines Vaters findet, der ihm zeigt, dass dieser ihn nie vergessen hat, beginnt er sich zu öffnen.', erkl: 'Jetzt steht der Relativsatz direkt hinter ‚Brief‘.' },
          { s: 'r', text: 'Erst als er beim Aufräumen einen alten Brief seines Vaters findet, beginnt er sich zu öffnen. Der Brief zeigt ihm, dass sein Vater ihn nie vergessen hat.', erkl: 'Zwei Sätze, und das Bezugswort ist ausdrücklich genannt. Sehr klar.' },
          { s: 'f', text: '… beginnt er sich zu öffnen. Der ihm zeigt, dass dieser ihn nie vergessen hat.', erkl: 'Ein Satz, der mit ‚der‘ als Relativpronomen beginnt, kann nicht allein stehen. Außerdem ist der Bezug jetzt noch unklarer, weil ‚Brief‘ im Satz davor steht.' },
        ],
        erkl: '‚Der‘ steht direkt hinter ‚öffnen‘ und weit weg von ‚Brief‘. Grammatisch könnte es sich auch auf Tim oder den Vater beziehen.',
        merke: 'Ein Relativsatz gehört direkt hinter sein Bezugswort.',
      },
      c: {
        typ: 'A',
        zweit: { typ: 'WW', text: 'Auch die Wortwahl, ja. Das Hauptproblem ist aber, dass ‚echt‘ gesprochene Sprache ist.' },
        optionen: [
          { s: 'r', text: 'Die Geschichte wirkt bedrückend, macht aber auch Hoffnung.', erkl: 'Gut: ‚Wirkt bedrückend‘ benennt die Wirkung sachlich und genauer als ‚traurig‘. Der Gegensatz zu ‚macht Hoffnung‘ bleibt erhalten.' },
          { s: 'm', text: 'Die Geschichte ist ziemlich traurig, …', erkl: 'Weniger umgangssprachlich, aber ‚ziemlich traurig‘ bleibt unbestimmt. ‚Bedrückend‘ beschreibt die Wirkung genauer. Im Aufsatz benennst du lieber, wie ein Text wirkt, als ein allgemeines Gefühlswort zu verwenden.' },
          { s: 'f', text: 'Die Geschichte ist voll traurig, …', erkl: '‚Voll‘ ist genauso umgangssprachlich wie ‚echt‘. Einen Verstärker gegen einen anderen zu tauschen, löst das Problem nicht.' },
        ],
        merke: 'Verstärker wie echt, voll, total, mega gehören nicht in den Aufsatz. Beschreibe die Wirkung genauer.',
      },
    },
  },
  // ---------- Text 2
  {
    teil: 'a',
    titel: 'Gedichtanalyse',
    text: 'Das Gedicht „Herbstabend“ von Paul Werner besteht aus drei Strophen mit jeweils vier Versen. Das lyrische Ich beschreibt einen Spaziergang durch einen leeren Park, bei dem es sich an eine vergangene Liebe erinnert. Die Metapher vom „Laub der Jahre“ [a|bedeutet] die Erinnerungen, die mit der Zeit verblassen. Der Dichter verwendet viele dunkle Farbadjektive, damit [b|das Ganze schön düster rüberkommt]. Am Ende wird deutlich, dass das lyrische Ich sich abgefunden hat [c|mit dem Verlust].',
    nachher: 'Das Gedicht „Herbstabend“ von Paul Werner besteht aus drei Strophen mit jeweils vier Versen. Das lyrische Ich beschreibt einen Spaziergang durch einen leeren Park, bei dem es sich an eine vergangene Liebe erinnert. Die Metapher vom „Laub der Jahre“ [a|veranschaulicht] die Erinnerungen, die mit der Zeit verblassen. Der Dichter verwendet viele dunkle Farbadjektive, [b|um eine düstere Stimmung zu erzeugen]. Am Ende wird deutlich, dass [c|sich das lyrische Ich mit dem Verlust abgefunden hat].',
    fehler: {
      a: {
        typ: 'WW', kurz: true,
        optionen: [
          { s: 'r', text: 'veranschaulicht', erkl: 'Treffend: Eine Metapher macht etwas Abstraktes vorstellbar, hier das Verblassen der Erinnerungen.' },
          { s: 'r', text: 'steht für', erkl: 'Auch treffend: ‚Steht für‘ zeigt, dass das Bild etwas anderes bezeichnet.' },
          { s: 'm', text: 'zeigt', erkl: 'Möglich, aber sehr allgemein. Besser ist ein Verb, das die Wirkung des Bildes benennt. ‚Zeigt‘ passt zu fast jedem Satz und sagt deshalb wenig.' },
          { s: 'f', text: 'erklärt', erkl: 'Ein sprachliches Bild erklärt nichts, es macht etwas vorstellbar. Erklären heißt, etwas begründet darzulegen.' },
        ],
        erkl: 'Eine Metapher ‚bedeutet‘ nicht etwas. Sie steht für etwas oder macht es anschaulich.',
        merke: 'Für Stilmittel passen Verben wie veranschaulicht, verdeutlicht, unterstreicht, steht für.',
      },
      b: {
        typ: 'A',
        zweit: { typ: 'WW', text: ZWEIT_AUSDRUCK },
        optionen: [
          { s: 'r', text: '… um eine düstere Stimmung zu erzeugen.', erkl: 'Gut: ‚Um … zu‘ nennt die Absicht, und ‚eine düstere Stimmung erzeugen‘ benennt die Wirkung sachlich.' },
          { s: 'm', text: '… damit das Ganze düster wirkt.', erkl: '‚Rüberkommt‘ ist ersetzt, aber ‚das Ganze‘ bleibt unbestimmt. Benenne, was düster wirkt: die Stimmung. Wörter wie ‚das Ganze‘ oder ‚alles‘ sind im Aufsatz meist zu unbestimmt.' },
          { s: 'f', text: '… damit das Ganze richtig düster rüberkommt.', erkl: '‚Rüberkommen‘ und ‚richtig‘ sind weiterhin umgangssprachlich. Ersetze das saloppe Verb, statt nur einen Verstärker hinzuzufügen.' },
        ],
        merke: 'Wirkung sachlich benennen: erzeugt eine … Stimmung, wirkt …, unterstreicht …',
      },
      c: {
        typ: 'S',
        optionen: [
          { s: 'r', text: '… dass sich das lyrische Ich mit dem Verlust abgefunden hat.', erkl: 'Richtig: ‚Mit dem Verlust‘ steht jetzt im Mittelfeld, vor ‚abgefunden hat‘. Das kurze ‚sich‘ rückt nach vorn.' },
          { s: 'r', text: '… dass das lyrische Ich sich mit dem Verlust abgefunden hat.', erkl: 'Richtig: ‚Mit dem Verlust‘ steht jetzt im Mittelfeld, vor ‚abgefunden hat‘. Ob ‚sich‘ vor oder nach dem Subjekt steht, ist hier beides möglich.' },
          { s: 'f', text: '… dass das lyrische Ich hat sich mit dem Verlust abgefunden.', erkl: 'Nach ‚dass‘ steht das konjugierte Verb am Ende des Satzes (rechte Satzklammer).' },
        ],
        erkl: '‚Mit dem Verlust‘ steht hinter dem Verb (Nachfeld) und wirkt nachgeschoben. Es gehört ins Mittelfeld, vor ‚abgefunden hat‘ (rechte Satzklammer).',
        merke: 'Steht im Nebensatz hinter dem letzten Verb noch ein Satzglied? Dann gehört es davor.',
      },
    },
  },
  // ---------- Text 3
  {
    teil: 'b',
    titel: 'Sachtextanalyse',
    text: 'In dem Kommentar „Weniger ist mehr“, der am 12. März 2024 in der Wochenzeitung „Der Kompass“ erschien, setzt sich die Journalistin Sarah Brandt [a|über] die Vier-Tage-Woche auseinander. Sie vertritt die These, dass eine kürzere Arbeitswoche die Gesundheit der Beschäftigten verbessert. Um ihre Position zu stützen, führt sie mehrere Studien an, denen zufolge die Zahl der Krankheitstage deutlich gesunken ist. Außerdem verwendet sie rhetorische Fragen, [b|weil sie will] die Leser zum Nachdenken anregen. Kritiker befürchten Verluste für die Unternehmen. [c|Diese] hält die Autorin jedoch für übertrieben, da viele Betriebe, die das Modell getestet haben, sogar mehr Gewinn erzielt haben. Insgesamt ist der Text [d|gut gemacht].',
    nachher: 'In dem Kommentar „Weniger ist mehr“, der am 12. März 2024 in der Wochenzeitung „Der Kompass“ erschien, setzt sich die Journalistin Sarah Brandt [a|mit der] Vier-Tage-Woche auseinander. Sie vertritt die These, dass eine kürzere Arbeitswoche die Gesundheit der Beschäftigten verbessert. Um ihre Position zu stützen, führt sie mehrere Studien an, denen zufolge die Zahl der Krankheitstage deutlich gesunken ist. Außerdem verwendet sie rhetorische Fragen, [b|weil sie die Leser zum Nachdenken anregen will]. Kritiker befürchten Verluste für die Unternehmen. [c|Diese Befürchtung] hält die Autorin jedoch für übertrieben, da viele Betriebe, die das Modell getestet haben, sogar mehr Gewinn erzielt haben. [d|Insgesamt überzeugt der Kommentar durch seine klare Argumentation.]',
    fehler: {
      a: {
        typ: 'WW', kurz: true,
        optionen: [
          { s: 'r', text: 'setzt sich … mit der Vier-Tage-Woche auseinander', erkl: 'Richtig: ‚Sich auseinandersetzen‘ verlangt immer ‚mit‘.' },
          { s: 'f', text: 'setzt sich … von der Vier-Tage-Woche auseinander', erkl: '‚Von‘ passt zu ‚sich abgrenzen von‘. Abgrenzen heißt aber, sich zu distanzieren, und das ist hier nicht gemeint.' },
          { s: 'f', text: 'setzt sich … um die Vier-Tage-Woche auseinander', erkl: '‚Um‘ gehört zu ‚es geht um‘. Mit ‚auseinandersetzen‘ steht immer ‚mit‘.' },
        ],
        erkl: '‚Sich auseinandersetzen‘ verlangt ‚mit‘. ‚Über‘ passt zu ‚schreibt über‘.',
        merke: 'sich auseinandersetzen mit, sich beschäftigen mit, schreiben über',
      },
      b: {
        typ: 'S',
        zweit: { typ: 'A', text: 'Richtig erkannt, dass das aus der gesprochenen Sprache kommt. Der Fehler selbst liegt aber in der Wortstellung.' },
        optionen: [
          { s: 'r', text: '… weil sie die Leser zum Nachdenken anregen will.', erkl: 'Richtig: Nach ‚weil‘ steht das konjugierte Verb ‚will‘ am Ende.' },
          { s: 'r', text: '… um die Leser zum Nachdenken anzuregen.', erkl: 'Auch sehr gut. Die Form mit ‚um … zu‘ ist hier sogar kürzer. Sie bietet sich an, wenn es um eine Absicht geht.' },
          { s: 'f', text: '… weil, sie will die Leser zum Nachdenken anregen.', erkl: 'Ein Komma nach ‚weil‘ ändert nichts. Das ist weiterhin gesprochene Sprache. Im Aufsatz steht nach ‚weil‘ immer ein Nebensatz mit dem Verb am Ende.' },
        ],
        erkl: 'Im Gespräch sagt man oft ‚weil sie will …‘. Im geschriebenen Text steht das Verb nach ‚weil‘ am Ende (rechte Satzklammer).',
        merke: 'Nach weil, obwohl, dass steht das konjugierte Verb am Ende.',
      },
      c: {
        typ: 'B',
        optionen: [
          { s: 'r', text: 'Diese Befürchtung hält die Autorin jedoch für übertrieben, …', erkl: 'Genau: Das Nomen ‚Befürchtung‘ macht klar, worauf sich ‚diese‘ bezieht. Es fasst den ganzen Satz davor zusammen.' },
          { s: 'm', text: 'Das hält die Autorin jedoch für übertrieben, …', erkl: 'Verständlich, weil sich ‚das‘ auf die ganze Aussage davor bezieht. Genauer ist es, das Bezugswort zu nennen. Mit ‚diese Befürchtung‘ muss der Leser nicht überlegen.' },
          { s: 'f', text: 'Sie hält die Autorin jedoch für übertrieben, …', erkl: '‚Sie‘ könnte sich auf die Kritiker beziehen. Dann hielte die Autorin die Kritiker für übertrieben. Das verfälscht den Sinn.' },
        ],
        erkl: '‚Diese‘ kann sich auf ‚Kritiker‘, ‚Verluste‘ oder ‚Unternehmen‘ beziehen. Der Leser muss raten.',
        merke: 'Wenn ein Pronomen mehrere Bezugswörter haben kann, nenne das Nomen ausdrücklich („diese Befürchtung“).',
      },
      d: {
        typ: 'A',
        zweit: { typ: 'WW', text: ZWEIT_AUSDRUCK },
        optionen: [
          { s: 'r', text: 'Insgesamt überzeugt der Kommentar durch seine klare Argumentation.', erkl: 'Gut: Das Urteil ist sachlich, nennt die Textsorte und begründet, wodurch der Text überzeugt.' },
          { s: 'm', text: 'Insgesamt ist der Text gelungen.', erkl: 'Sachlicher, aber du sagst nicht, was gelungen ist. Ein Urteil braucht eine Begründung. Nenne, wodurch der Text gelungen ist, etwa durch seine Argumentation.' },
          { s: 'f', text: 'Insgesamt ist der Text echt gut geschrieben.', erkl: '‚Echt‘ ist umgangssprachlich, und ‚gut geschrieben‘ bleibt unbestimmt. Ein Urteil im Schluss braucht sachliche Worte und eine Begründung.' },
        ],
        merke: 'Ein Urteil im Schluss nennt, wodurch der Text überzeugt, und benutzt die Textsorte (Kommentar, Rede, Essay).',
      },
    },
  },
  // ---------- Text 4
  {
    teil: 'b',
    titel: 'Erörterung',
    text: 'Ein wichtiges Argument gegen ein generelles Handyverbot an Schulen ist, dass Smartphones im Unterricht sinnvoll eingesetzt werden können. So können Schüler zum Beispiel Begriffe nachschlagen oder an digitalen Umfragen teilnehmen. Kritiker [a|bringen zwar das Argument], dass Handys vom Lernen ablenken. Ein Verbot würde [b|es] jedoch nicht lösen, sondern nur in die Freizeit verschieben. Außerdem müssen Jugendliche lernen, verantwortungsvoll umzugehen [c|mit digitalen Medien]. Das gelingt nur, wenn sie diese auch nutzen dürfen. Deshalb finde ich ein Handyverbot [d|total übertrieben].',
    nachher: 'Ein wichtiges Argument gegen ein generelles Handyverbot an Schulen ist, dass Smartphones im Unterricht sinnvoll eingesetzt werden können. So können Schüler zum Beispiel Begriffe nachschlagen oder an digitalen Umfragen teilnehmen. Kritiker [a|wenden zwar ein], dass Handys vom Lernen ablenken. Ein Verbot würde [b|das Problem der Ablenkung] jedoch nicht lösen, sondern nur in die Freizeit verschieben. Außerdem müssen Jugendliche lernen, [c|verantwortungsvoll mit digitalen Medien umzugehen]. Das gelingt nur, wenn sie diese auch nutzen dürfen. [d|Deshalb halte ich ein generelles Handyverbot für unverhältnismäßig.]',
    fehler: {
      a: {
        typ: 'WW',
        zweit: { typ: 'W', text: 'Stimmt, ‚Argument‘ steht auch schon im ersten Satz. Das Hauptproblem ist aber ‚ein Argument bringen‘.' },
        optionen: [
          { s: 'r', text: 'Kritiker wenden zwar ein, dass Handys vom Lernen ablenken.', erkl: 'Treffend, und die Wiederholung von ‚Argument‘ fällt auch weg. ‚Einwenden‘ zeigt außerdem, dass die Kritiker widersprechen.' },
          { s: 'm', text: 'Kritiker nennen zwar das Argument, dass …', erkl: 'Korrekt, aber blass, und ‚Argument‘ wiederholt sich. ‚Einwenden‘ sagt dasselbe in einem Wort.' },
          { s: 'f', text: 'Kritiker machen zwar das Argument, dass …', erkl: '‚Ein Argument machen‘ gibt es nicht. Argumente führt man an, bringt sie vor oder wendet etwas ein.' },
        ],
        erkl: '‚Ein Argument bringen‘ ist mündlich. Schriftlich heißt es ‚ein Argument anführen‘ oder ‚vorbringen‘, oder kürzer ‚einwenden‘.',
        merke: 'ein Argument anführen / vorbringen, einwenden, entgegenhalten',
      },
      b: {
        typ: 'B',
        optionen: [
          { s: 'r', text: 'Ein Verbot würde das Problem der Ablenkung jedoch nicht lösen, …', erkl: 'Genau: ‚Das Problem der Ablenkung‘ macht aus dem Verb ‚ablenken‘ ein Nomen, auf das sich der Satz klar bezieht.' },
          { s: 'm', text: 'Ein Verbot würde das Problem jedoch nicht lösen, …', erkl: 'Besser, aber welches Problem? Im Satz davor steht kein Nomen ‚Problem‘. Nenn es genau: das Problem der Ablenkung.' },
          { s: 'f', text: 'Ein Verbot würde sie jedoch nicht lösen, …', erkl: '‚Sie‘ könnte sich auf die Kritiker oder die Handys beziehen. Beides ergibt keinen Sinn. Ein Pronomen braucht ein passendes Nomen im Satz davor.' },
        ],
        erkl: '‚Es‘ hat kein klares Bezugswort. Gemeint ist die Ablenkung, die steht aber nur als Verb (‚ablenken‘) im Satz davor.',
        merke: 'Ein Pronomen braucht ein Nomen, auf das es sich bezieht. Steht der Gedanke nur als Verb da, nenne ihn als Nomen.',
      },
      c: {
        typ: 'S',
        optionen: [
          { s: 'r', text: '… lernen, verantwortungsvoll mit digitalen Medien umzugehen.', erkl: 'Richtig: ‚Mit digitalen Medien‘ steht jetzt vor ‚umzugehen‘, das Verb steht am Ende der Infinitivgruppe.' },
          { s: 'r', text: '… lernen, mit digitalen Medien verantwortungsvoll umzugehen.', erkl: 'Auch richtig: Beide Angaben stehen vor ‚umzugehen‘. Ihre Reihenfolge ist hier frei.' },
          { s: 'f', text: '… lernen, verantwortungsvoll umzugehen, mit digitalen Medien.', erkl: 'Ein Komma macht aus einem Nachtrag keinen besseren Satz. ‚Mit digitalen Medien‘ steht weiterhin hinter dem Verb.' },
        ],
        erkl: 'Auch in einer Infinitivgruppe steht das Verb (‚umzugehen‘) am Ende. ‚Mit digitalen Medien‘ steht dahinter (Nachfeld) und gehört davor (Mittelfeld).',
        merke: 'Auch bei „zu“ + Infinitiv steht das Verb am Schluss.',
      },
      d: {
        typ: 'A',
        zweit: { typ: 'WW', text: ZWEIT_AUSDRUCK },
        optionen: [
          { s: 'r', text: 'Deshalb halte ich ein generelles Handyverbot für unverhältnismäßig.', erkl: 'Gut: ‚Halte … für‘ formuliert die eigene Meinung sachlich, und ‚unverhältnismäßig‘ benennt genau, was am Verbot zu weit geht.' },
          { s: 'm', text: 'Deshalb finde ich ein Handyverbot übertrieben.', erkl: '‚Total‘ ist weg, aber ‚finde … übertrieben‘ klingt noch mündlich. ‚Halte für …‘ ist sachlicher. Im Schluss einer Erörterung zeigt die Wortwahl, dass du abgewogen hast.' },
          { s: 'f', text: 'Deshalb ist ein Handyverbot voll übertrieben.', erkl: '‚Voll‘ ist ebenso umgangssprachlich. Einen Verstärker gegen einen anderen zu tauschen, löst das Problem nicht.' },
        ],
        merke: 'Im Schluss einer Erörterung: Ich halte … für …, Meiner Ansicht nach …, Insgesamt überwiegen …',
      },
    },
  },
  // ---------- Text 5
  {
    teil: 'c',
    titel: 'Szenenanalyse Drama',
    text: 'In der vorliegenden Szene aus dem Drama „Die Erbschaft“ von Clara Feld [a|machen] die Geschwister Anna und Markus [a|Streit] über ihr geerbtes Elternhaus. Anna wirft ihrem Bruder vor, dass er sich jahrelang nicht gekümmert habe [b|um den kranken Vater]. Markus [c~|sagt], sie sei selbst kaum zu Besuch gekommen. Außerdem [c|sagt] er, dass ihm das Haus zustehe, weil er der Ältere sei. Als Anna ihm daraufhin mit einem Anwalt droht, [d|rastet er völlig aus]. Schließlich hält er ihr vor, dass sie ihn nie verstanden habe und ihn nur ausnutzen wolle, [e|wie ihre Mutter].',
    nachher: 'In der vorliegenden Szene aus dem Drama „Die Erbschaft“ von Clara Feld [a|geraten die Geschwister Anna und Markus über ihr geerbtes Elternhaus in Streit]. Anna wirft ihrem Bruder vor, dass er sich jahrelang nicht [b|um den kranken Vater] gekümmert habe. Markus sagt, sie sei selbst kaum zu Besuch gekommen. Außerdem [c|besteht er darauf], dass ihm das Haus zustehe, weil er der Ältere sei. Als Anna ihm daraufhin mit einem Anwalt droht, [d|verliert er die Beherrschung]. Schließlich hält er ihr vor, dass sie ihn nie verstanden habe und ihn nur ausnutzen wolle, [e|wie es schon ihre Mutter getan habe].',
    fehler: {
      a: {
        typ: 'WW',
        optionen: [
          { s: 'r', text: '… geraten die Geschwister Anna und Markus über ihr geerbtes Elternhaus in Streit.', erkl: 'Gut: ‚In Streit geraten‘ ist eine feste Verbindung und beschreibt, wie der Streit entsteht.' },
          { s: 'r', text: '… streiten sich die Geschwister Anna und Markus um ihr geerbtes Elternhaus.', erkl: 'Auch gut: ‚Sich streiten um‘ ist kurz und genau. Das Verb ersetzt die Verbindung mit ‚machen‘.' },
          { s: 'm', text: '… haben die Geschwister Anna und Markus einen Streit über ihr geerbtes Elternhaus.', erkl: 'Möglich, aber blass. ‚In Streit geraten‘ oder ‚sich streiten‘ beschreibt den Vorgang genauer. Verben machen eine Handlung lebendiger als ‚haben‘ mit einem Nomen.' },
        ],
        erkl: '‚Streit machen‘ ist umgangssprachlich. Feste Verbindungen sind ‚in Streit geraten‘, ‚sich streiten um/über‘ und ‚einen Streit austragen‘.',
        merke: 'Statt „machen“ das passende Verb suchen. „Machen“ ist im Aufsatz fast immer zu unbestimmt.',
      },
      b: {
        typ: 'S',
        optionen: [
          { s: 'r', text: '… dass er sich jahrelang nicht um den kranken Vater gekümmert habe.', erkl: 'Richtig: ‚Um den kranken Vater‘ steht jetzt im Mittelfeld, vor ‚gekümmert habe‘.' },
          { s: 'r', text: '… sich jahrelang nicht um den kranken Vater gekümmert zu haben.', erkl: 'Auch richtig: Die Infinitivgruppe ist kürzer, und auch hier steht das Verb am Ende.' },
          { s: 'f', text: '… dass er habe sich jahrelang nicht um den kranken Vater gekümmert.', erkl: 'Nach ‚dass‘ steht das konjugierte Verb am Ende des Satzes (rechte Satzklammer). Hier ist der Nachtrag weg, dafür steht ‚habe‘ an der falschen Stelle.' },
        ],
        erkl: '‚Um den kranken Vater‘ steht hinter dem Verb (Nachfeld) und wirkt nachgeschoben. Es gehört ins Mittelfeld, vor ‚gekümmert habe‘ (rechte Satzklammer).',
        merke: 'Steht im Nebensatz hinter dem letzten Verb noch ein Satzglied? Dann gehört es davor.',
      },
      c: {
        typ: 'W',
        zweit: { typ: 'WW', text: '‚Sagt‘ ist tatsächlich blass. Das Hauptproblem ist aber, dass es zweimal direkt hintereinander steht.' },
        optionen: [
          { s: 'r', text: 'Außerdem besteht er darauf, dass ihm das Haus zustehe, weil er der Ältere sei.', erkl: 'Die Wiederholung ist weg, und ‚besteht darauf‘ zeigt, wie hartnäckig Markus ist.' },
          { s: 'r', text: 'Außerdem beansprucht er das Haus für sich, weil er der Ältere sei.', erkl: 'Kurz und treffend. ‚Beansprucht‘ zeigt, dass Markus das Haus für sich fordert.' },
          { s: 'm', text: 'Außerdem meint er, dass ihm das Haus zustehe, weil er der Ältere sei.', erkl: 'Die Wiederholung ist weg, aber ‚meint‘ ist mündlich und blass. Es zeigt nicht, wie entschieden Markus seinen Anspruch vertritt.' },
          { s: 'f', text: 'Außerdem sagt er noch, dass ihm das Haus zustehe, weil er der Ältere sei.', erkl: '‚Sagt‘ steht immer noch zweimal hintereinander. ‚Noch‘ ändert daran nichts.' },
        ],
        erkl: '‚Sagt‘ steht in zwei Sätzen direkt hintereinander. Das wirkt eintönig, und es verschenkt die Gelegenheit zu zeigen, wie Markus spricht.',
        bonus: 'Noch besser: Ersetze auch das erste ‚sagt‘, z. B. ‚Markus weist den Vorwurf zurück: Sie sei selbst kaum zu Besuch gekommen.‘',
        merke: 'Gerade in der Szenenanalyse genaue Redeverben verwenden und abwechseln: wirft vor, hält entgegen, weist zurück, besteht darauf, räumt ein, gibt zu bedenken.',
      },
      d: {
        typ: 'A',
        optionen: [
          { s: 'r', text: '… verliert er die Beherrschung.', erkl: 'Gut: ‚Die Beherrschung verlieren‘ beschreibt den Ausbruch sachlich und zeigt, wie sehr der Streit eskaliert.' },
          { s: 'm', text: '… wird er sehr wütend.', erkl: 'Sachlich, aber schlichter. ‚Verliert die Beherrschung‘ trifft die Steigerung genauer. ‚Ausrasten‘ meint mehr als nur Wut.' },
          { s: 'f', text: '… flippt er völlig aus.', erkl: '‚Ausflippen‘ ist genauso umgangssprachlich wie ‚ausrasten‘. Gefühle beschreibst du im Aufsatz mit sachlichen Wendungen.' },
        ],
        merke: 'Gefühlsausbrüche sachlich beschreiben: verliert die Beherrschung, reagiert aufgebracht, gerät außer sich.',
      },
      e: {
        typ: 'B',
        optionen: [
          { s: 'r', text: '…, wie es schon ihre Mutter getan habe.', erkl: 'Genau: Jetzt ist klar, dass auch die Mutter ihn ausgenutzt hat. ‚Es … getan habe‘ vermeidet, ‚ausnutzen‘ zu wiederholen.' },
          { s: 'm', text: '…, wie ihre Mutter ihn ausgenutzt habe.', erkl: 'Jetzt eindeutig, aber ‚ausnutzen‘ steht zweimal. ‚Wie es schon ihre Mutter getan habe‘ ist eleganter. Es vermeidet die Wiederholung und bleibt eindeutig.' },
          { s: 'f', text: '…, genau wie ihre Mutter.', erkl: 'Immer noch unklar: Ist Anna wie die Mutter, oder nutzt Anna auch die Mutter aus? ‚Genau‘ verstärkt nur, es klärt den Bezug nicht.' },
        ],
        erkl: '‚Wie ihre Mutter‘ ist mehrdeutig. Will Anna ihn ausnutzen, so wie es die Mutter tat? Oder ist Anna einfach wie ihre Mutter?',
        merke: 'Verkürzte Vergleiche („wie ihre Mutter“) auf Mehrdeutigkeit prüfen und im Zweifel ausformulieren.',
      },
    },
  },
  // ---------- Text 6
  {
    teil: 'c',
    titel: 'Redeanalyse',
    text: 'Die Rede, die Bürgermeister Henrik Asmus zur Eröffnung des neuen Jugendzentrums hielt, richtet sich vor allem an ein junges Publikum. Gleich zu Beginn lobt Asmus die Stadträte und die Jugendlichen, weil [a|sie] lange für das Projekt gekämpft haben. Er betont, dass das Zentrum ein Ort sein soll [b|für alle jungen Menschen der Stadt]. Die Anapher „Wir wollen …, wir wollen …, wir wollen …“ [c|sorgt zu] einer eindringlichen Wirkung. Anschließend [d|appelliert er die] Jugendlichen, das Zentrum aktiv mitzugestalten. Am Ende [e|haut] er noch [e|einen Witz raus], um die Stimmung aufzulockern.',
    nachher: 'Die Rede, die Bürgermeister Henrik Asmus zur Eröffnung des neuen Jugendzentrums hielt, richtet sich vor allem an ein junges Publikum. Gleich zu Beginn lobt Asmus [a|die Stadträte und vor allem die Jugendlichen, die lange für das Projekt gekämpft haben]. Er betont, dass das Zentrum [b|ein Ort für alle jungen Menschen der Stadt sein soll]. Die Anapher „Wir wollen …, wir wollen …, wir wollen …“ [c|sorgt für eine eindringliche Wirkung]. Anschließend [d|appelliert er an die] Jugendlichen, das Zentrum aktiv mitzugestalten. Am Ende [e|erzählt er einen Witz], um die Stimmung aufzulockern.',
    fehler: {
      a: {
        typ: 'B',
        optionen: [
          { s: 'r', text: '… lobt Asmus die Stadträte und vor allem die Jugendlichen, die lange für das Projekt gekämpft haben.', erkl: 'Genau: Der Relativsatz steht direkt hinter ‚Jugendlichen‘, damit ist klar, wer gekämpft hat.' },
          { s: 'm', text: '…, weil diese lange für das Projekt gekämpft haben.', erkl: 'Möglich, weil sich ‚diese‘ auf das zuletzt Genannte bezieht, also die Jugendlichen. Noch klarer ist ein Relativsatz direkt hinter ‚Jugendlichen‘. Dann muss der Leser nicht überlegen, was zuletzt genannt wurde.' },
          { s: 'f', text: '…, weil die lange für das Projekt gekämpft haben.', erkl: '‚Die‘ statt ‚sie‘ klingt mündlich, und der Bezug bleibt genauso unklar. Ein anderes Pronomen löst kein Bezugsproblem.' },
        ],
        erkl: '‚Sie‘ kann sich auf die Stadträte, die Jugendlichen oder beide beziehen. Wer hat gekämpft?',
        merke: 'Bei zwei möglichen Bezugswörtern einen Relativsatz direkt hinter das gemeinte Wort stellen oder das Nomen wiederholen.',
      },
      b: {
        typ: 'S',
        optionen: [
          { s: 'r', text: '… dass das Zentrum ein Ort für alle jungen Menschen der Stadt sein soll.', erkl: 'Richtig: ‚Für alle jungen Menschen der Stadt‘ steht direkt hinter ‚Ort‘, und ‚sein soll‘ schließt den Nebensatz ab.' },
          { s: 'f', text: '… dass das Zentrum soll ein Ort für alle jungen Menschen der Stadt sein.', erkl: 'Nach ‚dass‘ steht das konjugierte Verb am Ende des Satzes (rechte Satzklammer). Hier steht ‚soll‘ wie im Hauptsatz an zweiter Stelle.' },
          { s: 'f', text: '… dass das Zentrum ein Ort sein soll, für alle jungen Menschen der Stadt.', erkl: 'Ein Komma macht aus einem Nachtrag keinen besseren Satz. Die Angabe gehört zu ‚Ort‘ und muss direkt dahinter stehen.' },
        ],
        erkl: '‚Für alle jungen Menschen der Stadt‘ gehört zu ‚Ort‘ und steht hinter dem Verb (Nachfeld). Es gehört direkt hinter ‚Ort‘, ins Mittelfeld.',
        merke: 'Was zu einem Nomen gehört, steht direkt bei diesem Nomen.',
      },
      c: {
        typ: 'WW', kurz: true,
        optionen: [
          { s: 'r', text: 'sorgt für eine eindringliche Wirkung', erkl: 'Richtig: ‚Sorgen‘ verlangt ‚für‘.' },
          { s: 'r', text: 'führt zu einer eindringlichen Wirkung', erkl: 'Auch richtig: ‚Führen‘ verlangt ‚zu‘.' },
          { s: 'f', text: 'bringt zu einer eindringlichen Wirkung', erkl: '‚Bringen zu‘ ergibt hier keine feste Verbindung. Mit ‚zu‘ passt ‚führen‘.' },
          { s: 'f', text: 'macht eine eindringliche Wirkung', erkl: '‚Eine Wirkung machen‘ gibt es nicht. Eine Wirkung erzeugt man. ‚Machen‘ ist im Aufsatz fast immer zu unbestimmt.' },
        ],
        erkl: '‚Sorgen‘ geht mit ‚für‘, ‚führen‘ mit ‚zu‘. Hier sind beide vermischt.',
        merke: 'sorgt für, führt zu, erzeugt, bewirkt plus Wirkung.',
      },
      d: {
        typ: 'WW', kurz: true,
        optionen: [
          { s: 'r', text: 'appelliert er an die Jugendlichen, …', erkl: 'Richtig: Appellieren tut man ‚an‘ jemanden.' },
          { s: 'r', text: 'fordert er die Jugendlichen auf, …', erkl: 'Auch richtig: ‚Auffordern‘ braucht keine Präposition vor der Person.' },
          { s: 'f', text: 'appelliert er zu den Jugendlichen, …', erkl: 'Appellieren tut man ‚an‘ jemanden. ‚Zu‘ gehört zu ‚aufrufen zu‘, dort folgt aber die Sache.' },
        ],
        erkl: 'Bei ‚appellieren‘ fehlt die Präposition ‚an‘.',
        merke: 'appellieren an jemanden, jemanden auffordern zu etwas',
      },
      e: {
        typ: 'A',
        optionen: [
          { s: 'r', text: 'Am Ende erzählt er einen Witz, um die Stimmung aufzulockern.', erkl: 'Gut: ‚Erzählt einen Witz‘ ist neutral und passt in eine sachliche Analyse.' },
          { s: 'm', text: 'Am Ende bringt er noch einen Witz, …', erkl: 'Weniger salopp, aber ‚einen Witz bringen‘ ist noch mündlich. Das neutrale Verb ist ‚erzählen‘.' },
          { s: 'f', text: 'Am Ende reißt er noch einen Witz, …', erkl: '‚Einen Witz reißen‘ ist ebenfalls umgangssprachlich. Das neutrale Verb ist ‚erzählen‘.' },
        ],
        merke: 'Saloppe Verben (raushauen, rüberbringen, abziehen) durch neutrale ersetzen (erzählen, vermitteln, darstellen).',
      },
    },
  },
];

// Jede Fehlerstelle bringt bis zu 3 Punkte: gefunden 1, Typ 1 (◐ 0,5), Verbesserung 1 (◐ 0,5)
export const AUFGABEN = TEXTE.map((t, i) => ({ ...t, id: `rs-${i + 1}`, nr: i + 1, max: 3 * Object.keys(t.fehler).length }));
