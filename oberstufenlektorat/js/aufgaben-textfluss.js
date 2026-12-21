// Abteilung „Textfluss“: wie Sätze in einem Text zusammenhängen.
// Alle Texte, Werke und Namen sind erfunden. Keine KI, das Feedback ist regelbasiert oder vorformuliert. Alle Aufgaben sind geschlossen.
//
// Teil A Bezugspfeile · B Verknüpfungen · C Satzanfänge · D Absatz ordnen
//
// Schreibweise Teil A:
//   {id|Text}   Nomen (antippbar). Gleiche id = dieselbe Person oder Sache. Merkmale in nomen: [Genus, Numerus, Name für Rückmeldungen].
//   [1|Text]    nummeriertes Pronomen. Merkmale in pronomen[1].
//   Pronomen: m = mögliche Merkmale ('m.sg', 'f.sg', 'n.sg', 'pl' oder 'alle'), verb = [Verb, 'sg'|'pl'] für BR2,
//             bezug = Nomen-id (eindeutig) oder unklar mit gemeint, kandidaten, warum und reparatur.
//             ersetzt = Textstelle, die im Nachher-Text durch die ✔-Reparatur (ein) ersetzt wird.
// Optionen: r ✔ · m ◐ · f ✘. „…“ am Anfang oder Ende einer Option fällt beim Einsetzen weg, sonst steht ein: eigens dabei.

const r = (text, erkl, mehr) => ({ s: 'r', text, erkl, ...mehr });
const m = (text, erkl, mehr) => ({ s: 'm', text, erkl, ...mehr });
const f = (text, erkl, mehr) => ({ s: 'f', text, erkl, ...mehr });

export const TEILE = [
  { id: 'a', titel: 'Bezugspfeile', text: 'Sechs Texte. Worauf bezieht sich ein Pronomen? Ist der Bezug eindeutig oder unklar? Unklare Bezüge reparierst du.' },
  { id: 'b', titel: 'Verknüpfungen', text: 'Sechs Absätze mit je drei Lücken. Wähle das Verknüpfungswort, das die Beziehung zwischen den Sätzen trifft, mit der richtigen Wortstellung.' },
  { id: 'c', titel: 'Satzanfänge', text: 'Vier Absätze, deren Sätze alle gleich beginnen. Sorge für Abwechslung und stelle Bekanntes vor Neues.' },
  { id: 'd', titel: 'Absatz ordnen', text: 'Vier Absätze aus je fünf Sätzen, gemischt. Bring sie in eine logische Reihenfolge.' },
];

// Merkkarte nach Text A1
export const MERKKARTE = {
  titel: 'So stellst du Bezüge klar',
  punkte: [
    'Nomen oder Namen wiederholen: am sichersten, wenn mehrere Personen gleichen Geschlechts vorkommen.',
    'Umschreibung (Synonym): „der Vater“ → „der Firmenchef“, „Paul“ → „der Sohn“. Das bringt Abwechslung und ist trotzdem eindeutig.',
    'Relativsatz direkt hinter das Bezugswort stellen.',
    '„dieser/diese“ zeigt auf das zuletzt genannte passende Nomen. Vorsicht: Das ist nicht immer das gemeinte.',
    '„dessen/deren“ kann sich nie auf das Subjekt des Satzes beziehen.',
  ],
};

// Verknüpfungs-Kompass (Teil B, C, D)
export const KOMPASS = [
  ['Grund', 'denn, nämlich, da, weil'],
  ['Folge', 'deshalb, daher, dadurch, folglich, infolgedessen'],
  ['Gegensatz', 'jedoch, allerdings, dagegen, hingegen, aber'],
  ['Zugeständnis', 'zwar … aber, trotzdem, dennoch'],
  ['Ergänzung', 'außerdem, zudem, darüber hinaus, ferner'],
  ['Beispiel', 'zum Beispiel, so, etwa'],
  ['Zeit', 'zunächst, anschließend, von nun an, schließlich'],
  ['Zusammenfassung', 'insgesamt, alles in allem'],
];
export const KOMPASS_WORTSTELLUNG = '„Denn“, „aber“ und „und“ stehen vor dem Vorfeld und zählen nicht mit: „Denn es kennt dort niemanden.“ Wörter wie „deshalb“, „jedoch“, „trotzdem“ besetzen dagegen das Vorfeld, danach folgt direkt das Verb (linke Satzklammer): „Deshalb sehnt es sich …“';

// ---------- Teil A: Bezugspfeile
const BEZUG = [
  {
    titel: 'Kurzgeschichte',
    text: '{lena|Lena} trifft nach {jahre|Jahren} ihre frühere {mia|Freundin Mia} wieder. [1|Sie erkennt sie] zuerst nicht. Erst als {mia|Mia} [2|ihren] alten {name|Spitznamen} ruft, dreht sich {lena|Lena} um. {beide|Die beiden} setzen sich in ein {cafe|Café}, wo [3|sie] stundenlang reden.',
    nomen: {
      lena: ['f', 'sg', 'Lena'], mia: ['f', 'sg', 'Mia'], jahre: ['n', 'pl', 'Jahren'], name: ['m', 'sg', 'Spitznamen'],
      beide: ['x', 'pl', 'die beiden'], cafe: ['n', 'sg', 'Café'],
    },
    pronomen: {
      1: {
        wort: 'sie', m: ['f.sg'], verb: ['erkennt', 'sg'], gemeint: 'lena', kandidaten: ['lena', 'mia'], warum: 'Lena oder Mia?',
        ersetzt: 'Sie erkennt sie zuerst nicht.',
        reparatur: [
          r('Lena erkennt Mia zuerst nicht.', 'Jetzt ist eindeutig, wer wen nicht erkennt. Mit zwei Pronomen gleichen Geschlechts in einem Satz hätte der Leser raten müssen.'),
          m('Lena erkennt sie zuerst nicht.', 'Schon viel klarer: Mit ‚Lena‘ als Subjekt kann ‚sie‘ nur noch Mia sein. Mit beiden Namen ist es aber sofort eindeutig. Der Leser muss dann nicht erst überlegen.'),
          f('Mia erkennt Lena zuerst nicht.', 'Eindeutig, aber falsch herum: Im nächsten Satz ruft Mia Lenas Spitznamen. Mia hat Lena also erkannt. Eine Reparatur muss nicht nur eindeutig sein, sondern auch zum Inhalt passen.'),
          f('Diese erkennt jene zuerst nicht.', '‚Diese‘ meint die zuletzt Genannte (Mia), ‚jene‘ die zuerst Genannte (Lena). Dann erkennt Mia Lena nicht. Das ist falsch herum und außerdem sehr umständlich.'),
        ],
      },
      2: {
        m: ['f.sg', 'pl'], gemeint: 'lena', kandidaten: ['lena', 'mia'], warum: 'Mias oder Lenas Spitzname?',
        ersetzt: 'Erst als Mia ihren alten Spitznamen ruft,',
        reparatur: [
          r('Erst als Mia Lenas alten Spitznamen ruft, …', 'Jetzt ist klar, wessen Spitzname gemeint ist. Mit ‚ihren‘ hätte es auch Mias eigener sein können.'),
          r('Erst als Mia Lena bei ihrem alten Spitznamen ruft, …', 'Gut: Weil Lena direkt davor steht, bezieht man ‚ihrem‘ auf sie.'),
          m('Erst als Mia deren alten Spitznamen ruft, …', 'Grammatisch eindeutig, weil sich ‚deren‘ nie auf das Subjekt (Mia) beziehen kann. Für viele Leser ist das aber umständlich. Der Name ist klarer. In einem Aufsatz ist Verständlichkeit wichtiger als eine knappe Form.'),
          f('Erst als Mia ihren eigenen alten Spitznamen ruft, …', '‚Eigenen‘ macht es eindeutig, aber falsch: Jetzt ruft Mia ihren eigenen Namen. Das widerspricht der Geschichte, denn Lena dreht sich um.'),
        ],
      },
      3: {
        m: ['f.sg', 'pl'], verb: ['reden', 'pl'], bezug: 'beide',
        richtig: 'Genau: ‚sie reden‘ steht im Plural. Das einzige Bezugswort im Plural ist ‚die beiden‘. Lena oder Mia allein kämen nur bei einem Verb im Singular infrage.',
      },
    },
    merke: 'Wenn zwei Frauen oder zwei Männer vorkommen, helfen „er“ und „sie“ nicht weiter. Nenne dann die Namen.',
  },
  {
    titel: 'Sachtextanalyse',
    text: '{autorin|Die Autorin} vergleicht {smartphone|das Smartphone} mit {fernseher|einem Fernseher}. [1|Es] sei ständig verfügbar und deshalb gefährlicher. [2|Er] dagegen werde bewusst ein- und ausgeschaltet. {eltern|Viele Eltern} unterschätzen {gefahr|diese Gefahr}, weil [3|sie] selbst ständig [4|damit] beschäftigt sind.',
    nomen: {
      autorin: ['f', 'sg', 'die Autorin'], smartphone: ['n', 'sg', 'das Smartphone'], fernseher: ['m', 'sg', 'der Fernseher'],
      eltern: ['x', 'pl', 'die Eltern'], gefahr: ['f', 'sg', 'diese Gefahr'],
    },
    pronomen: {
      1: { m: ['n.sg'], bezug: 'smartphone', richtig: 'Genau: ‚es‘ verlangt ein Neutrum. ‚Der Fernseher‘ ist maskulin, ‚die Autorin‘ feminin. Nur ‚das Smartphone‘ passt. Achte also immer zuerst auf das Genus des Pronomens.' },
      2: { m: ['m.sg'], bezug: 'fernseher', richtig: 'Genau: Das einzige maskuline Nomen ist ‚der Fernseher‘. Das ‚dagegen‘ zeigt außerdem den Vergleich mit dem Smartphone.' },
      3: {
        m: ['f.sg', 'pl'], verb: ['sind', 'pl'], bezug: 'eltern',
        richtig: 'Genau: Das Verb ‚sind‘ steht im Plural. ‚Die Autorin‘ und ‚diese Gefahr‘ stehen im Singular. Nur ‚die Eltern‘ passen. Das Verb verrät hier also, worauf sich ‚sie‘ bezieht.',
      },
      4: {
        m: ['alle'], gemeint: 'smartphone', kandidaten: ['smartphone', 'fernseher', 'gefahr'], warum: 'Mit dem Smartphone? Mit dem Fernseher? Mit der Gefahr?',
        ersetzt: 'weil sie selbst ständig damit beschäftigt sind.',
        reparatur: [
          r('… weil sie selbst ständig mit ihrem Smartphone beschäftigt sind.', 'Jetzt ist klar, womit die Eltern beschäftigt sind. ‚Damit‘ hätte sich auf jedes Nomen davor beziehen können.'),
          m('… weil sie selbst ständig mit dem Gerät beschäftigt sind.', 'Besser, aber welches Gerät? Smartphone oder Fernseher? Beide sind Geräte, also bleibt der Bezug unklar.'),
          f('… weil sie selbst ständig mit ihr beschäftigt sind.', '‚Ihr‘ könnte jetzt die Gefahr oder die Autorin meinen. Ein Pronomen ersetzt hier nur ein anderes Pronomen.'),
        ],
      },
    },
    merke: 'Grammatik hilft beim Klären. Prüfe Genus (der/die/das) und Verbform (Singular oder Plural). Passt nur ein Nomen, ist der Bezug eindeutig.',
  },
  {
    titel: 'Szenenanalyse',
    text: 'Im ersten {akt|Akt} streiten sich {vater|der Vater} und {paul|sein Sohn Paul} über [1|dessen] {zukunft|Zukunft}. [2|Er] möchte, dass {paul|Paul} {firma|die Firma} übernimmt. Doch {paul|Paul} hat {plaene|andere Pläne} und erzählt {jonas|seinem Freund Jonas} [3|davon]. [4|Er rät ihm], offen mit seinem {vater|Vater} zu reden.',
    nomen: {
      akt: ['m', 'sg', 'Akt'], vater: ['m', 'sg', 'der Vater'], paul: ['m', 'sg', 'Paul'], zukunft: ['f', 'sg', 'Zukunft'],
      firma: ['f', 'sg', 'die Firma'], plaene: ['m', 'pl', 'andere Pläne'], jonas: ['m', 'sg', 'Jonas'],
    },
    pronomen: {
      1: {
        m: ['m.sg', 'n.sg'], bezug: 'paul',
        richtig: 'Genau: ‚Dessen‘ zeigt auf den zuletzt genannten passenden Begriff, hier ‚Paul‘. Es geht um Pauls Zukunft. Für den Vater hätte man ‚seine Zukunft‘ oder den Namen gebraucht.',
        falsch: { vater: '‚Dessen‘ zeigt auf den zuletzt Genannten. Das ist Paul, nicht der Vater. ‚Dessen‘ kann sich außerdem nicht auf das Subjekt beziehen.' },
      },
      2: {
        m: ['m.sg'], gemeint: 'vater', kandidaten: ['vater', 'paul'], warum: 'Der Vater oder Paul?',
        ersetzt: 'Er möchte, dass Paul die Firma übernimmt.',
        reparatur: [
          r('Der Vater möchte, dass Paul die Firma übernimmt.', 'Jetzt ist klar, wer was möchte. Mit ‚Er‘ hätte es auch Paul sein können, der zuletzt genannt wurde.'),
          m('Jener möchte, dass Paul die Firma übernimmt.', 'Grammatisch richtig (‚jener‘ = der zuerst Genannte, also der Vater), wirkt aber altertümlich und umständlich. In modernen Texten nennt man besser das Nomen.'),
          f('Dieser möchte, dass Paul die Firma übernimmt.', '‚Dieser‘ zeigt auf den zuletzt Genannten, also Paul. Dann möchte Paul, dass Paul die Firma übernimmt. Das ergibt keinen Sinn.'),
        ],
      },
      3: {
        m: ['alle'], bezug: 'plaene', richtig: 'Genau: Paul erzählt von seinen Plänen. ‚Davon‘ greift das zuletzt Genannte auf, hier die Pläne, nicht die Firma.',
        falsch: { firma: 'Paul erzählt nicht von der Firma, sondern von seinen eigenen Plänen. ‚Davon‘ greift das zuletzt Genannte auf. Das sind die Pläne.' },
      },
      4: {
        wort: 'er', m: ['m.sg'], gemeint: 'jonas', kandidaten: ['jonas', 'paul', 'vater'], warum: 'Wer rät wem? Paul, Jonas oder der Vater?',
        ersetzt: 'Er rät ihm, offen mit seinem Vater zu reden.',
        reparatur: [
          r('Jonas rät Paul, offen mit seinem Vater zu reden.', 'Jetzt ist klar, wer rät und wer reden soll. ‚Seinem Vater‘ versteht man automatisch als Pauls Vater, weil Paul reden soll. ‚Ihm‘ hätte dagegen Paul oder den Vater meinen können.'),
          m('Jonas rät ihm, offen mit seinem Vater zu reden.', 'Wer rät, ist jetzt klar. ‚Ihm‘ könnte aber noch Paul oder den Vater meinen. Besser den Namen nennen. Bei drei männlichen Figuren hilft nur der Name.'),
          f('Er rät Jonas, offen mit seinem Vater zu reden.', 'Jetzt rät Paul seinem Freund. Das ist der umgekehrte Sinn. Jonas ist der Freund, der Paul einen Rat gibt.'),
        ],
      },
    },
    merke: 'Bei mehreren männlichen Figuren ist „er“ fast immer unklar. Nenne den Namen oder eine eindeutige Umschreibung („der Vater“, „sein Freund“).',
  },
  {
    titel: 'Gedichtanalyse',
    text: '{gedicht|Das Gedicht} beschreibt {ich|ein lyrisches Ich}, das nachts durch {stadt|eine verlassene Stadt} geht. [1|Es] verwendet viele düstere {bilder|Bilder}. Dadurch wirkt {stadt|die Stadt} bedrohlich, und {ich|das lyrische Ich} fühlt sich in [2|ihr] verloren. Am Ende sieht [3|es] {licht|ein Licht} in {fenster|einem Fenster}, [4|das] ihm {hoffnung|Hoffnung} gibt.',
    nomen: {
      gedicht: ['n', 'sg', 'das Gedicht'], ich: ['n', 'sg', 'das lyrische Ich'], stadt: ['f', 'sg', 'die Stadt'], bilder: ['n', 'pl', 'Bilder'],
      licht: ['n', 'sg', 'das Licht'], fenster: ['n', 'sg', 'das Fenster'], hoffnung: ['f', 'sg', 'Hoffnung'],
    },
    pronomen: {
      1: {
        m: ['n.sg'], gemeint: 'gedicht', kandidaten: ['gedicht', 'ich'], warum: 'Das Gedicht oder das lyrische Ich? Beide sind Neutrum.',
        ersetzt: 'Es verwendet viele düstere Bilder.',
        reparatur: [
          r('Das Gedicht verwendet viele düstere Bilder.', 'Jetzt ist klar, dass das Gedicht die Bilder verwendet. ‚Es‘ hätte auch das lyrische Ich meinen können.'),
          r('Der Dichter verwendet viele düstere Bilder.', 'Auch gut: Der Dichter gestaltet die Bilder, und der Bezug ist eindeutig.'),
          f('Dieses verwendet viele düstere Bilder.', '‚Dieses‘ zeigt auf das zuletzt genannte Neutrum. Das ist das lyrische Ich, nicht das Gedicht. Damit wird der Satz falsch.'),
        ],
      },
      2: { m: ['f.sg'], bezug: 'stadt', richtig: 'Genau: ‚in ihr‘ verlangt ein feminines Nomen im Singular. Das ist hier nur ‚die Stadt‘. Die anderen Nomen sind Neutrum oder stehen im Plural.' },
      3: {
        m: ['n.sg'], gemeint: 'ich', kandidaten: ['gedicht', 'ich'], warum: 'Das Gedicht oder das lyrische Ich?',
        ersetzt: 'sieht es',
        reparatur: [
          r('Am Ende sieht das lyrische Ich ein Licht …', 'Jetzt ist klar, wer das Licht sieht. In einer Analyse kommen ‚das Gedicht‘ und ‚das lyrische Ich‘ oft beide vor, deshalb ist ‚es‘ riskant.', { ein: 'sieht das lyrische Ich' }),
          m('unverändert lassen', 'Man versteht es, weil ein Gedicht nicht ‚sehen‘ kann. Grammatisch bleibt es aber doppeldeutig, und in einer Analyse kommen oft beide Begriffe vor. Nenne lieber das Nomen.', { ein: 'sieht es' }),
          f('Am Ende sieht das Gedicht ein Licht …', 'Ein Gedicht kann nichts sehen. Gemeint ist das lyrische Ich. Das Gedicht ist der Text, das lyrische Ich der Sprecher darin.', { ein: 'sieht das Gedicht' }),
        ],
      },
      4: {
        m: ['n.sg'], gemeint: 'licht', kandidaten: ['licht', 'fenster'], warum: 'Das Licht oder das Fenster? Beide sind Neutrum.',
        ersetzt: 'ein Licht in einem Fenster, das ihm Hoffnung gibt.',
        reparatur: [
          r('Am Ende sieht das lyrische Ich in einem Fenster ein Licht, das ihm Hoffnung gibt.', 'Jetzt steht der Relativsatz direkt hinter ‚Licht‘. Ein Relativsatz bezieht sich meist auf das Nomen direkt davor, deshalb hätte man ‚das‘ zuvor auf das Fenster bezogen.', { ein: 'in einem Fenster ein Licht, das ihm Hoffnung gibt.' }),
          f('… ein Licht in einem Fenster, welches ihm Hoffnung gibt.', '‚Welches‘ ändert nichts. Der Relativsatz steht weiterhin direkt hinter ‚Fenster‘. Entscheidend ist die Stellung, nicht das Relativpronomen.'),
          f('… ein Licht in einem Fenster. Es gibt ihm Hoffnung.', '‚Es‘ ist genauso doppeldeutig (das Licht oder das Fenster?). Du hast den Relativsatz nur durch einen neuen Satz ersetzt.'),
        ],
      },
    },
    merke: 'In Gedichtanalysen sind „das Gedicht“ und „das lyrische Ich“ beide Neutrum. „Es“ ist dann fast immer unklar.',
  },
  {
    titel: 'Erörterung',
    text: '{schueler|Viele Schüler} nutzen in den {pausen|Pausen} ihre {smartphones|Smartphones}. {lehrkraefte|Lehrkräfte} sehen das kritisch, weil [1|sie] sich danach schlechter konzentrieren könnten. [2|Sie] fordern deshalb {verbot|ein Verbot}. {schueler|Die Schüler} halten dagegen, dass [3|sie] die {geraete|Geräte} auch zum Lernen brauchen.',
    nomen: {
      schueler: ['m', 'pl', 'die Schüler'], pausen: ['f', 'pl', 'Pausen'], smartphones: ['n', 'pl', 'Smartphones'],
      lehrkraefte: ['f', 'pl', 'die Lehrkräfte'], verbot: ['n', 'sg', 'ein Verbot'], geraete: ['n', 'pl', 'Geräte'],
    },
    pronomen: {
      1: {
        m: ['f.sg', 'pl'], verb: ['könnten', 'pl'], gemeint: 'schueler', kandidaten: ['schueler', 'lehrkraefte'], warum: 'Die Schüler oder die Lehrkräfte?',
        ersetzt: 'weil sie sich danach schlechter konzentrieren könnten.',
        reparatur: [
          r('… weil sich die Schüler danach schlechter konzentrieren könnten.', 'Jetzt ist klar, wer sich schlechter konzentriert. Mit ‚sie‘ hätten es auch die Lehrkräfte sein können.'),
          r('… weil sich die Jugendlichen danach schlechter konzentrieren könnten.', 'Gut: eine Umschreibung, die eindeutig ist und Abwechslung bringt. So wiederholst du ‚die Schüler‘ nicht zu oft.'),
          f('… weil sich diese danach schlechter konzentrieren könnten.', '‚Diese‘ zeigt auf das zuletzt genannte Nomen im Plural. Das sind die Lehrkräfte. Damit hättest du den Sinn umgedreht.'),
          f('… weil man sich danach schlechter konzentrieren könnte.', '‚Man‘ ist zu allgemein. Jetzt ist offen, wer gemeint ist. Der Satz verliert damit seine Aussage.'),
        ],
      },
      2: {
        m: ['f.sg', 'pl'], verb: ['fordern', 'pl'], gemeint: 'lehrkraefte', kandidaten: ['lehrkraefte', 'schueler'], warum: 'Die Lehrkräfte oder die Schüler?',
        ersetzt: 'Sie fordern deshalb ein Verbot.',
        reparatur: [
          r('Die Lehrkräfte fordern deshalb ein Verbot.', 'Jetzt ist klar, wer das Verbot fordert. Mit ‚Sie‘ hätten es auch die Schüler sein können.'),
          f('Diese fordern deshalb ein Verbot.', '‚Diese‘ zeigt auf das zuletzt genannte Nomen im Plural. Im Satz davor sind das die Schüler. Die Schüler fordern aber kein Verbot.'),
          f('Sie fordern deshalb ein Handyverbot.', 'Das Verbot ist jetzt genauer benannt, aber ‚sie‘ bleibt unklar. Repariert wird nur, was den Bezug betrifft.'),
        ],
      },
      3: {
        m: ['f.sg', 'pl'], verb: ['brauchen', 'pl'], bezug: 'schueler',
        falsch: { lehrkraefte: 'Grammatisch möglich, aber die Schüler halten dagegen. Sie sprechen von ihrem eigenen Gebrauch der Geräte. Gemeint sind also die Schüler, das Subjekt des Hauptsatzes. Achte darauf, wer im Hauptsatz spricht.' },
        richtig: 'Genau: In einem Nebensatz bezieht sich das Pronomen meist auf das Subjekt des Hauptsatzes, hier ‚die Schüler‘. In diesem Satz kommt keine andere Gruppe vor. Die Lehrkräfte sind nicht gemeint, denn die Schüler sprechen von ihrem eigenen Gebrauch.',
      },
    },
    merke: 'Kommen zwei Gruppen im Plural vor, ist „sie“ fast immer unklar. Wechsle zwischen Nomen und eindeutigen Umschreibungen („die Jugendlichen“, „die Lehrkräfte“).',
  },
  {
    titel: 'Sachtext',
    text: '{stadt|Die Stadt} und {verein|der Sportverein} streiten über {finanzierung|die Finanzierung} des neuen {stadion|Stadions}. [1|Sie] will nur die {haelfte|Hälfte} der {kosten|Kosten} übernehmen. {verein|Der Verein} hält das für zu wenig, da [2|er] [3|seine] {ruecklagen|Rücklagen} bereits aufgebraucht hat. [4|Ihr] {vorschlag|Vorschlag} sieht außerdem vor, dass {verein|der Verein} die {rasen|Rasenpflege} selbst bezahlt.',
    nomen: {
      stadt: ['f', 'sg', 'die Stadt'], verein: ['m', 'sg', 'der Verein'], finanzierung: ['f', 'sg', 'die Finanzierung'], stadion: ['n', 'sg', 'Stadion'],
      haelfte: ['f', 'sg', 'Hälfte'], kosten: ['x', 'pl', 'Kosten'], ruecklagen: ['f', 'pl', 'die Rücklagen'], vorschlag: ['m', 'sg', 'Vorschlag'], rasen: ['f', 'sg', 'Rasenpflege'],
    },
    pronomen: {
      1: {
        m: ['f.sg', 'pl'], verb: ['will', 'sg'], bezug: 'stadt',
        richtig: 'Genau: ‚will‘ steht im Singular. ‚Der Sportverein‘ ist maskulin. Grammatisch käme noch ‚die Finanzierung‘ infrage, aber eine Finanzierung kann nichts ‚wollen‘. Die Stadt ist die einzige Partei, die Kosten übernehmen kann.',
        unklarMoeglich: 'Gut aufgepasst: Grammatisch käme auch ‚die Finanzierung‘ infrage. Inhaltlich ist der Bezug hier aber noch klar, denn eine Finanzierung kann nichts ‚wollen‘.',
        falsch: { finanzierung: 'Grammatisch passt ‚die Finanzierung‘, aber eine Finanzierung kann nichts ‚wollen‘. Gemeint ist die Stadt. Prüfe also nicht nur die Grammatik, sondern auch den Sinn.' },
      },
      2: { m: ['m.sg'], bezug: 'verein', richtig: 'Genau: Das Pronomen im Nebensatz bezieht sich auf das Subjekt des Hauptsatzes. Das ist ‚der Verein‘, und er ist das einzige maskuline Nomen in der Nähe.' },
      3: { m: ['m.sg', 'n.sg'], bezug: 'verein', richtig: 'Genau: Es sind die Rücklagen des Vereins. ‚Seine‘ passt nur zu einem maskulinen oder neutralen Nomen, hier dem Verein.' },
      4: {
        m: ['f.sg', 'pl'], gemeint: 'stadt', kandidaten: ['stadt', 'ruecklagen'],
        warum: 'Zwischen ‚die Stadt‘ und ‚Ihr‘ steht ein ganzer Satz über den Verein. ‚Ihr‘ könnte außerdem als Plural gelesen werden und sich auf ‚die Rücklagen‘ beziehen.',
        ersetzt: 'Ihr Vorschlag sieht außerdem vor,',
        reparatur: [
          r('Der Vorschlag der Stadt sieht außerdem vor, …', 'Jetzt ist klar, wessen Vorschlag gemeint ist. Mit ‚Ihr‘ hätten es auch die Rücklagen sein können.'),
          f('Deren Vorschlag sieht außerdem vor, …', '‚Deren‘ zeigt auf das zuletzt genannte Nomen im Femininum oder Plural. Das wären die Rücklagen. Rücklagen machen aber keinen Vorschlag.'),
          f('Sein Vorschlag sieht außerdem vor, …', 'Jetzt wäre es der Vorschlag des Vereins. Der Verein soll aber die Rasenpflege bezahlen, das schlägt die Stadt vor.'),
        ],
      },
    },
    merke: 'Je weiter ein Pronomen von seinem Bezugswort entfernt ist, desto eher wird es unklar. Steht dazwischen ein Satz über jemand anderen, nenne das Nomen erneut.',
  },
];

// ---------- Teil B: Verknüpfungen
// Lücken [1] [2] [3] im Text. abh: { luecke, beginnt, s, erkl } – steht in der genannten Lücke ein Satzanfang mit diesem Wort, gilt s/erkl.
// rel: logische Beziehung aus dem Kompass (sonst aus dem ersten Wort ermittelt).
const VERKNUEPFUNG = [
  {
    titel: 'Erörterung',
    text: 'Viele Städte führen autofreie Innenstädte ein. [1] dort die Luftverschmutzung deutlich. [2] über weniger Kundschaft. [3], dass Kunden lieber ins Einkaufszentrum am Stadtrand fahren.',
    luecken: {
      1: [
        r('Dadurch sinkt …', 'Genau: ‚Dadurch‘ zeigt eine Folge. Die Luft wird besser, weil keine Autos mehr fahren.'),
        r('Infolgedessen sinkt …', 'Genau: ‚Infolgedessen‘ zeigt eine Folge der autofreien Innenstadt.'),
        f('Trotzdem sinkt …', '‚Trotzdem‘ drückt einen Gegensatz aus. Die sinkende Luftverschmutzung ist aber eine Folge der autofreien Innenstadt. Ein Gegensatz würde etwas Unerwartetes ankündigen.'),
        f('Denn sinkt …', '‚Denn‘ nennt einen Grund, hier geht es aber um eine Folge. Außerdem steht ‚denn‘ vor dem Vorfeld: Es hieße ‚Denn die Luftverschmutzung sinkt …‘. Verwechsle Grund und Folge nicht.'),
      ],
      2: [
        r('Allerdings klagen manche Einzelhändler …', 'Genau: ‚Allerdings‘ leitet den Nachteil ein. Es steht im Vorfeld, danach folgt direkt das Verb.'),
        r('Jedoch klagen manche Einzelhändler …', 'Genau: ‚Jedoch‘ zeigt den Gegensatz. Anders als ‚aber‘ besetzt es das Vorfeld.'),
        f('Aber klagen manche Einzelhändler …', 'Der Gegensatz stimmt, aber die Wortstellung nicht. ‚Aber‘ steht vor dem Vorfeld und zählt nicht mit. Richtig: ‚Aber manche Einzelhändler klagen …‘. Daran scheitern viele, deshalb lohnt sich der Blick auf die Wortstellung.'),
        f('Außerdem klagen manche Einzelhändler …', '‚Außerdem‘ ergänzt etwas Gleichartiges. Hier folgt aber ein Nachteil, also ein Gegensatz. Mit ‚außerdem‘ klänge der Nachteil wie ein weiterer Vorteil.'),
      ],
      3: [
        r('Vor allem fürchten sie …', 'Genau: ‚Vor allem‘ hebt hervor, was die Klage genauer ausmacht.'),
        r('Insbesondere fürchten sie …', 'Genau: ‚Insbesondere‘ macht die Klage genauer.'),
        m('Außerdem fürchten sie …', 'Möglich, aber die Befürchtung ist keine neue Sorge. Sie erklärt die Klage genauer. Deshalb passt ein Wort wie ‚vor allem‘ besser.'),
        f('Deshalb fürchten sie …', 'Die Befürchtung ist nicht die Folge der Klage, sondern ihr Inhalt. ‚Deshalb‘ würde eine neue Folge ankündigen.'),
      ],
    },
    merke: 'Frag dich vor jedem Verknüpfungswort: Was ist die Beziehung zum Satz davor? Folge, Gegensatz, Ergänzung oder Genauerbestimmung?',
  },
  {
    titel: 'Interpretation',
    text: 'Zu Beginn der Erzählung wirkt Tom selbstbewusst und laut. [1] er sich nach dem Tod seines Großvaters stark. [2] er sich immer mehr zurück und spricht kaum noch. [3] er durch das Schreiben einen Weg, mit seiner Trauer umzugehen.',
    luecken: {
      1: [
        r('Jedoch verändert …', 'Genau: ‚Jedoch‘ zeigt den Gegensatz zum selbstbewussten Tom vom Anfang.'),
        r('Allerdings verändert …', 'Genau: ‚Allerdings‘ kündigt die Wende in Toms Verhalten an.'),
        m('Dann verändert …', 'Zeitlich korrekt, aber der Gegensatz zu ‚selbstbewusst und laut‘ geht verloren. Eine Veränderung ist hier vor allem ein Gegensatz.'),
        f('Deshalb verändert …', 'Der Grund für die Veränderung ist der Tod des Großvaters, nicht Toms Selbstbewusstsein. ‚Deshalb‘ würde den ersten Satz zum Grund machen.'),
      ],
      2: [
        r('Von nun an zieht …', 'Genau: ‚Von nun an‘ zeigt, dass sich ab diesem Zeitpunkt etwas dauerhaft ändert.'),
        r('So zieht …', 'Gut: ‚So‘ zeigt, dass jetzt beschrieben wird, wie er sich verändert. Es verbindet den Rückzug direkt mit der Veränderung.', { rel: 'Art und Weise' }),
        f('Trotzdem zieht …', 'Kein Gegensatz: Der Rückzug ist Teil der Veränderung. ‚Trotzdem‘ würde etwas Unerwartetes ankündigen.'),
        f('Denn zieht …', 'Kein Grund, und die Wortstellung stimmt nicht: Nach ‚denn‘ müsste ‚er‘ folgen (‚Denn er zieht …‘). Ein Grund wird hier aber nicht genannt.'),
      ],
      3: [
        r('Erst am Ende findet …', 'Genau: ‚Erst am Ende‘ zeigt, dass die Entwicklung lange dauert.'),
        r('Schließlich findet …', 'Genau: ‚Schließlich‘ markiert den letzten Schritt der Entwicklung.'),
        m('Dennoch findet …', 'Möglich als Gegensatz zum Rückzug, aber die zeitliche Entwicklung (‚am Ende‘) geht verloren. Hier geht es um den Abschluss einer Entwicklung.'),
        f('Zunächst findet …', '‚Zunächst‘ steht am Anfang einer Entwicklung. Hier geht es um das Ende. Die Entwicklung ist schon weit fortgeschritten.'),
      ],
    },
    merke: 'Bei der Entwicklung einer Figur helfen Zeitwörter (zunächst, von nun an, schließlich) und ein Gegensatzwort an der Stelle, an der sich etwas ändert.',
  },
  {
    titel: 'Sachtextanalyse',
    text: 'Die Autorin hält Hausaufgaben für sinnvoll. [1], dass sie für manche Schüler eine Belastung darstellen. [2] für sie der Nutzen, [3].',
    luecken: {
      1: [
        r('Zwar räumt sie ein …', 'Genau: ‚Zwar‘ kündigt ein Zugeständnis an, auf das ein ‚dennoch‘ oder ‚aber‘ folgt.'),
        r('Allerdings räumt sie ein …', 'Genau: ‚Allerdings‘ schränkt die Meinung der Autorin ein.'),
        f('Deshalb räumt sie ein …', 'Das Zugeständnis folgt nicht aus ihrer Meinung, es schränkt sie ein. ‚Deshalb‘ würde eine Folge ankündigen.'),
        f('Zum Beispiel räumt sie ein …', 'Das ist kein Beispiel dafür, dass sie Hausaufgaben für sinnvoll hält, sondern eine Einschränkung. Ein Beispiel müsste ihre Meinung stützen.'),
      ],
      2: [
        r('Dennoch überwiegt …', 'Genau: ‚Dennoch‘ kehrt nach dem Zugeständnis zur eigenen Position zurück.'),
        r('Trotzdem überwiegt …', 'Genau: ‚Trotzdem‘ zeigt, dass ihre Meinung trotz der Belastung gilt.'),
        f('Deshalb überwiegt …', 'Dass Hausaufgaben belasten, ist kein Grund dafür, dass der Nutzen überwiegt. Es ist ein Gegenargument. Deshalb braucht es hier ein Zugeständniswort.'),
        f('Außerdem überwiegt …', 'Hier folgt kein weiterer Punkt, sondern die Rückkehr zur eigenen Position nach dem Zugeständnis. Dafür passt ‚dennoch‘ oder ‚trotzdem‘.'),
      ],
      3: [
        r('denn Übung festige das Gelernte', 'Genau: Nach ‚denn‘ folgt ein Hauptsatz mit dem Verb an zweiter Stelle.'),
        r('da Übung das Gelernte festige', 'Genau: Nach ‚da‘ steht das Verb am Ende. Das verwechseln viele mit ‚denn‘.'),
        f('da Übung festige das Gelernte', 'Nach ‚da‘ steht das Verb am Ende (rechte Satzklammer): ‚da Übung das Gelernte festige‘. Mit ‚denn‘ dürfte das Verb an zweiter Stelle stehen.'),
        f('deshalb festige Übung das Gelernte', 'Hinter dem Komma steht der Grund (Übung festigt das Gelernte). ‚Deshalb‘ würde ihn zur Folge machen. Grund und Folge wären dann vertauscht.'),
      ],
    },
    merke: 'Das Zugeständnis-Muster: Zwar … (Gegenargument). Dennoch … (eigene Position), denn … (Begründung). Es ist eines der wichtigsten Muster in Analyse und Erörterung.',
  },
  {
    titel: 'Redeanalyse',
    text: 'Der Redner spricht das Publikum direkt an. [1] er zahlreiche rhetorische Fragen. [2] er seine zentrale Forderung dreimal. [3] die Rede sehr eindringlich.',
    luecken: {
      1: [
        r('Außerdem verwendet …', 'Genau: ‚Außerdem‘ fügt ein weiteres Mittel hinzu, das in dieselbe Richtung wirkt.'),
        r('Zudem verwendet …', 'Genau: ‚Zudem‘ ergänzt ein weiteres rhetorisches Mittel.'),
        m('Zum Beispiel verwendet …', 'Möglich, aber rhetorische Fragen sind kein Beispiel für die direkte Ansprache. Sie sind ein weiteres Mittel. Deshalb passt hier ein Ergänzungswort.'),
        f('Jedoch verwendet …', 'Kein Gegensatz: Beide Mittel wirken in dieselbe Richtung. Für eine Ergänzung passen ‚außerdem‘ oder ‚zudem‘.'),
      ],
      2: [
        r('Darüber hinaus wiederholt …', 'Genau: ‚Darüber hinaus‘ ergänzt das nächste Mittel und bringt Abwechslung.'),
        r('Schließlich wiederholt …', 'Gut: ‚Schließlich‘ zeigt, dass das letzte Mittel der Aufzählung folgt. So weiß der Leser, dass die Aufzählung hier endet.', { rel: 'Abschluss einer Aufzählung' }),
        r('Außerdem wiederholt …', 'Passt: ‚Außerdem‘ ergänzt das nächste Mittel. Achte aber darauf, es nicht zweimal hintereinander zu verwenden.', { abh: { luecke: 1, beginnt: 'Außerdem', s: 'm', erkl: 'Korrekt, aber ‚außerdem‘ stand gerade schon am Satzanfang (Wiederholung). Wechsle lieber zu ‚darüber hinaus‘ oder ‚schließlich‘.' } }),
        f('Deshalb wiederholt …', 'Die Wiederholung ist keine Folge der rhetorischen Fragen, sondern ein weiteres Mittel. Deshalb passt ein Ergänzungswort.'),
      ],
      3: [
        r('Insgesamt wirkt …', 'Genau: ‚Insgesamt‘ fasst die Wirkung aller Mittel zusammen.'),
        r('Dadurch wirkt …', 'Genau: ‚Dadurch‘ zeigt, dass die Mittel die Wirkung erzeugen.'),
        f('Trotzdem wirkt …', '‚Trotzdem‘ würde bedeuten, dass die Rede eindringlich wirkt, obwohl sie diese Mittel verwendet. Die Mittel sind aber der Grund für die Wirkung. Zusammenfassen kannst du mit ‚insgesamt‘ oder ‚dadurch‘.'),
        f('Zunächst wirkt …', '‚Zunächst‘ passt nicht ans Ende. Hier wird die Gesamtwirkung zusammengefasst. ‚Zunächst‘ eröffnet eine Aufzählung.'),
      ],
    },
    merke: 'Bei Aufzählungen wechseln: außerdem, zudem, darüber hinaus, schließlich. Am Ende mit insgesamt oder dadurch die Wirkung zusammenfassen.',
  },
  {
    titel: 'Gedichtanalyse',
    text: 'Das lyrische Ich fühlt sich in der Großstadt einsam. [1] [2] [3]',
    luecken: {
      1: [
        r('Es kennt dort nämlich niemanden.', 'Genau: ‚Nämlich‘ nennt den Grund und steht mitten im Satz.'),
        r('Denn es kennt dort niemanden.', 'Genau: ‚Denn‘ nennt den Grund und zählt nicht zum Vorfeld.'),
        f('Deshalb kennt es dort niemanden.', 'Ursache und Folge sind vertauscht: Es ist einsam, weil es niemanden kennt, nicht umgekehrt. Prüfe immer, in welche Richtung der Zusammenhang geht.'),
        f('Denn kennt es dort niemanden.', '‚Denn‘ steht vor dem Vorfeld und zählt nicht mit: ‚Denn es kennt dort niemanden.‘ Nach ‚denn‘ folgt erst das Subjekt, dann das Verb.'),
      ],
      2: [
        r('Deshalb sehnt es sich nach seinem Heimatdorf zurück.', 'Genau: ‚Deshalb‘ zeigt die Folge der Einsamkeit.'),
        r('Daher sehnt es sich nach seinem Heimatdorf zurück.', 'Genau: ‚Daher‘ zeigt die Folge der Einsamkeit.'),
        f('Denn es sehnt sich nach seinem Heimatdorf zurück.', 'Die Sehnsucht ist nicht der Grund für die Einsamkeit, sondern ihre Folge. Mit ‚denn‘ hättest du Ursache und Folge vertauscht.'),
        f('Trotzdem sehnt es sich nach seinem Heimatdorf zurück.', 'Kein Gegensatz: Die Sehnsucht folgt logisch aus der Einsamkeit. Gesucht ist ein Folgewort.'),
      ],
      3: [
        r('Gleichzeitig weiß es jedoch, dass es dort keine Zukunft hätte.', 'Genau: ‚Jedoch‘ zeigt den Gegensatz zwischen Sehnsucht und Wissen.', { rel: 'Gegensatz' }),
        r('Allerdings weiß es, dass es dort keine Zukunft hätte.', 'Genau: ‚Allerdings‘ zeigt, dass gegen die Rückkehr etwas spricht.'),
        m('Außerdem weiß es, dass es dort keine Zukunft hätte.', 'Möglich als Ergänzung, aber hier steht ein Gegensatz: Sehnsucht nach dem Dorf, aber keine Zukunft dort. Ein Ergänzungswort verdeckt diesen Gegensatz.'),
        f('Deshalb weiß es, dass es dort keine Zukunft hätte.', 'Das Wissen ist keine Folge der Sehnsucht. Es spricht gegen die Sehnsucht, ist also ein Gegensatz.'),
      ],
    },
    merke: '„Denn“ und „nämlich“ nennen den Grund, „deshalb“ und „daher“ die Folge. Prüfe, in welche Richtung der Zusammenhang geht.',
  },
  {
    titel: 'Erörterung',
    text: 'Für die Ganztagsschule sprechen eine bessere Förderung und mehr Betreuung für berufstätige Eltern. [1] den Schülern weniger Freizeit für Vereine und Hobbys. [2] meiner Ansicht nach die Vorteile, [3].',
    luecken: {
      1: [
        r('Andererseits bleibt …', 'Genau: ‚Andererseits‘ leitet die Gegenseite ein.'),
        r('Allerdings bleibt …', 'Genau: ‚Allerdings‘ leitet das Gegenargument ein.'),
        f('Aber bleibt …', 'Der Gegensatz stimmt, aber ‚aber‘ steht vor dem Vorfeld: ‚Aber den Schülern bleibt …‘. Wörter wie ‚allerdings‘ besetzen dagegen das Vorfeld.'),
        f('Deshalb bleibt …', 'Weniger Freizeit ist keine Folge der besseren Förderung, sondern ein Gegenargument. Ein Gegenargument braucht ein Gegensatzwort.'),
      ],
      2: [
        r('Insgesamt überwiegen …', 'Genau: ‚Insgesamt‘ leitet das Fazit ein.'),
        r('Dennoch überwiegen …', 'Genau: ‚Dennoch‘ kehrt nach dem Gegenargument zur eigenen Position zurück.'),
        f('Zum Beispiel überwiegen …', 'Hier folgt kein Beispiel, sondern das Fazit. Ein Fazit leitest du mit ‚insgesamt‘ ein.'),
        f('Denn überwiegen …', 'Kein Grund, und die Wortstellung stimmt nicht. Nach ‚denn‘ müsste das Subjekt vor dem Verb stehen.'),
      ],
      3: [
        r('da gerade Kinder aus benachteiligten Familien davon profitieren', 'Genau: Nach ‚da‘ steht das Verb am Ende. ‚Denn‘ wäre hier falsch.'),
        r('weil gerade Kinder aus benachteiligten Familien davon profitieren', 'Genau: Nach ‚weil‘ steht das Verb am Ende. ‚Denn‘ wäre hier falsch.'),
        f('denn gerade Kinder aus benachteiligten Familien davon profitieren', 'Nach ‚denn‘ folgt ein Hauptsatz, das Verb steht also an zweiter Stelle (linke Satzklammer): ‚denn gerade Kinder … profitieren davon‘. Bei ‚da‘ und ‚weil‘ steht das Verb dagegen am Ende.'),
        f('obwohl gerade Kinder aus benachteiligten Familien davon profitieren', '‚Obwohl‘ drückt einen Gegensatz aus. Hier steht aber die Begründung für das Fazit. Gesucht ist ein Grundwort wie ‚da‘ oder ‚weil‘.'),
      ],
    },
    merke: 'Im Schluss einer Erörterung: Andererseits / Allerdings (Gegenargument) → Insgesamt / Dennoch (Abwägung) → da / weil / denn (Begründung).',
  },
];

// ---------- Teil C: Satzanfänge
// „|“ trennt das Vorfeld vom Rest des Satzes. vorher = ursprünglicher Satz (fehlt, wenn es keinen gibt).
// abh: { satz, beginnt, s, erkl } – beginnt der eingesetzte Satz Nummer „satz“ mit diesem Wort, gilt s/erkl.
const MERKE_C = 'Nutze das Vorfeld, um an den vorigen Satz anzuknüpfen (Dort, Daraus, Als Beleg, Anschließend) und um die Funktion eines Satzes zu zeigen. Neues gehört nach hinten.';
const SATZANFANG = [
  {
    titel: 'Sachtextanalyse',
    start: 'Der Autor|beschreibt zunächst die Situation in den Krankenhäusern.',
    saetze: [
      {
        vorher: 'Der Autor|nennt dann Zahlen zum Personalmangel.',
        optionen: [
          r('Anschließend|nennt er Zahlen zum Personalmangel.', 'Gut: ‚Anschließend‘ zeigt den nächsten Schritt, und das Neue steht hinten.'),
          m('Er|nennt dann Zahlen zum Personalmangel.', 'Pronomen statt Wiederholung, gut. Aber alle Sätze beginnen weiterhin mit dem Subjekt. Mit einem Zeitwort im Vorfeld klingt der Text flüssiger.'),
          f('Zahlen zum Personalmangel|nennt der Autor dann.', 'Grammatisch richtig, aber das Neue steht vorn im Vorfeld und wirkt betont, als gäbe es einen Gegensatz. Bekanntes gehört nach vorn, Neues nach hinten.'),
        ],
      },
      {
        vorher: 'Der Autor|fordert am Ende höhere Löhne für Pflegekräfte.',
        optionen: [
          r('Am Ende|fordert er höhere Löhne für Pflegekräfte.', 'Gut: ‚Am Ende‘ zeigt die Stelle im Text, und die Forderung steht hinten.'),
          r('Daraus|leitet er die Forderung nach höheren Löhnen für Pflegekräfte ab.', 'Sehr gut: ‚Daraus‘ knüpft direkt an die Zahlen an. So zeigt der Satz, dass die Forderung aus den Zahlen folgt.'),
          f('Der Autor|fordert am Ende höhere Löhne für Pflegekräfte.', 'Der dritte Satz mit demselben Anfang. Das wirkt eintönig. Wechsle das Vorfeld, etwa mit ‚Am Ende‘.'),
          f('Höhere Löhne für Pflegekräfte|fordert er am Ende.', 'Das Neue steht im Vorfeld und wirkt betont. Bekanntes gehört nach vorn, Neues nach hinten.'),
        ],
      },
    ],
  },
  {
    titel: 'Inhaltsangabe',
    start: 'Die Geschichte|spielt in einem Internat in den Bergen.',
    saetze: [
      {
        optionen: [
          r('Dort|lebt die vierzehnjährige Sophie seit drei Jahren.', 'Gut: ‚Dort‘ knüpft an das Internat an, die neue Figur steht hinten. So bleibt der Text flüssig.'),
          m('Die vierzehnjährige Sophie|lebt dort seit drei Jahren.', 'Korrekt, aber die neue Figur steht im Vorfeld. Mit ‚Dort‘ am Anfang ist der Anschluss flüssiger. Bekanntes nach vorn, Neues nach hinten.'),
          f('Sophie, vierzehn Jahre alt,|lebt seit drei Jahren dort, im Internat in den Bergen.', '‚Im Internat in den Bergen‘ wiederholt den vorigen Satz und hängt hinten als Nachtrag (Nachfeld). Das wirkt umständlich.'),
        ],
      },
      {
        optionen: [
          r('Eines Tages|bekommt sie eine neue Zimmergenossin namens Clara.', 'Gut: ‚Eines Tages‘ zeigt einen neuen Zeitpunkt, und die neue Figur steht hinten.'),
          r('Sie|bekommt eines Tages eine neue Zimmergenossin namens Clara.', 'Gut: ‚Sie‘ knüpft an Sophie an, und die neue Figur steht hinten.'),
          f('Clara|heißt die neue Zimmergenossin, die sie eines Tages bekommt.', 'Die neue Figur steht vorn, und der Satz wirkt umständlich. Neues gehört nach hinten.'),
        ],
      },
      {
        optionen: [
          r('Clara|verhält sich von Anfang an geheimnisvoll.', 'Gut: Der Name macht den Bezug eindeutig. ‚Sie‘ hätte auch Sophie meinen können.'),
          r('Die neue Mitbewohnerin|verhält sich von Anfang an geheimnisvoll.', 'Gut: eine Umschreibung, die eindeutig ist und Abwechslung bringt.'),
          f('Sie|verhält sich von Anfang an geheimnisvoll.', 'Der Bezug ist unklar: Sophie oder Clara? (siehe Teil A) Mit dem Namen ist es eindeutig.'),
          f('Geheimnisvoll|verhält sich von Anfang an Clara.', 'Das Neue steht im Vorfeld und das Subjekt ganz am Ende. Das wirkt unnatürlich. So ein Satz klingt nach Gedicht, nicht nach Inhaltsangabe.'),
        ],
      },
    ],
  },
  {
    titel: 'Erörterung',
    start: 'Ein Argument für Schuluniformen|ist der Zusammenhalt.',
    saetze: [
      {
        vorher: 'Ein weiteres Argument|ist, dass morgens Zeit gespart wird.',
        optionen: [
          r('Außerdem|sparen Schüler morgens Zeit, weil die Kleiderwahl entfällt.', 'Gut: ‚Außerdem‘ ergänzt das nächste Argument, und der Satz klingt nicht wie eine Liste.'),
          r('Hinzu|kommt die Zeitersparnis am Morgen.', 'Gut: ‚Hinzu kommt‘ ergänzt ein Argument knapp und abwechslungsreich.'),
          m('Ein weiteres Argument|ist, dass morgens Zeit gespart wird.', 'Korrekt. Einmal geht das, eintönig wird es erst bei der dritten Wiederholung. Abwechslung ist aber schon jetzt besser.'),
        ],
      },
      {
        vorher: 'Ein weiteres Argument|ist, dass Mobbing wegen Kleidung abnimmt.',
        optionen: [
          r('Besonders wichtig|ist jedoch, dass Mobbing wegen Kleidung abnimmt.', 'Sehr gut: Das stärkste Argument wird als solches markiert. So sieht der Leser, welches Argument dir am wichtigsten ist.'),
          r('Schließlich|kann auch Mobbing wegen Kleidung abnehmen.', 'Gut: ‚Schließlich‘ zeigt das letzte Argument der Reihe.'),
          r('Außerdem|nimmt Mobbing wegen Kleidung ab.', 'Passt: ‚Außerdem‘ ergänzt das nächste Argument. Achte aber darauf, es nicht zweimal hintereinander zu verwenden.', { abh: { satz: 2, beginnt: 'Außerdem', s: 'm', erkl: 'Korrekt, aber ‚außerdem‘ stand gerade schon am Satzanfang (Wiederholung). Wechsle lieber zu ‚schließlich‘.' } }),
          f('Ein weiteres Argument|ist, dass Mobbing wegen Kleidung abnimmt.', 'Dreimal dieselbe Einleitung. Das wirkt wie eine Liste, nicht wie eine Argumentation. Eine Argumentation verbindet die Argumente miteinander.'),
        ],
      },
    ],
  },
  {
    titel: 'Sachtextanalyse',
    start: 'Die Autorin|kritisiert den Leistungsdruck an Schulen.',
    saetze: [
      {
        vorher: 'Die Autorin|zitiert eine Umfrage, nach der jeder zweite Schüler unter Stress leidet.',
        optionen: [
          r('Als Beleg|zitiert sie eine Umfrage, nach der jeder zweite Schüler unter Stress leidet.', 'Gut: ‚Als Beleg‘ zeigt, welche Funktion die Umfrage hat. So siehst du sofort, dass die Umfrage die Kritik stützt.'),
          r('Dazu|führt sie eine Umfrage an, nach der jeder zweite Schüler unter Stress leidet.', 'Gut: ‚Dazu‘ knüpft an die Kritik an, und die Umfrage steht hinten.'),
          m('Sie|zitiert eine Umfrage, nach der jeder zweite Schüler unter Stress leidet.', 'Pronomen statt Wiederholung, gut. Die Funktion der Umfrage (Beleg) wird aber nicht deutlich. Mit ‚Als Beleg‘ zeigst du sie.'),
          f('Eine Umfrage, nach der jeder zweite Schüler unter Stress leidet,|zitiert die Autorin.', 'Das Neue steht im Vorfeld, und das Vorfeld ist sehr lang. Das wirkt schwerfällig. Lange Vorfelder machen Sätze schwer lesbar.'),
        ],
      },
      {
        vorher: 'Die Autorin|schlägt vor, die Zahl der Klassenarbeiten zu verringern.',
        optionen: [
          r('Als Lösung|schlägt sie vor, die Zahl der Klassenarbeiten zu verringern.', 'Gut: ‚Als Lösung‘ zeigt, dass der Vorschlag auf das Problem antwortet.'),
          m('Sie|schlägt vor, die Zahl der Klassenarbeiten zu verringern.', 'Korrekt, aber der Zusammenhang (Problem → Lösung) wird nicht sichtbar. Mit ‚Als Lösung‘ wird er deutlich.'),
          f('Die Autorin|schlägt vor, die Zahl der Klassenarbeiten zu verringern.', 'Der dritte Satz mit demselben Anfang. Das wirkt eintönig, wechsle das Vorfeld.'),
        ],
      },
    ],
  },
];

// ---------- Teil D: Absatz ordnen
// karten in richtiger Reihenfolge (id a–e, die ids sieht niemand). regeln je Karte:
//   K1 Einstieg (was: 'Text und Thema' oder 'die These') · K2 Bezugswort vorher (wort → ziel in Karte ref)
//   K3 braucht direkt davor (wort, ref, was; direkt: false = irgendwo davor, ref darf eine Liste sein)
//   K4 Zeit (wort, nach: ref oder vor: ref) · K5 Zusammenfassung oder Folgerung am Ende (wort)
const ORDNEN = [
  {
    titel: 'Inhaltsangabe',
    karten: [
      { id: 'a', text: 'In der Kurzgeschichte „Neue Töne“ geht es um den sechzehnjährigen Tim.', regeln: [{ k: 'K1', was: 'Text und Thema' }] },
      { id: 'b', text: 'Nach der Trennung seiner Eltern zieht er mit seiner Mutter in eine andere Stadt.', regeln: [{ k: 'K2', wort: 'er', ref: 'a', ziel: 'Tim' }] },
      { id: 'c', text: 'Dort fühlt er sich zunächst fremd und einsam.', regeln: [{ k: 'K2', wort: 'Dort', ref: 'b', ziel: 'eine andere Stadt' }] },
      { id: 'd', text: 'Erst als er in der Schule Jonas kennenlernt, ändert sich das.', regeln: [{ k: 'K3', wort: 'das', ref: 'c', was: 'einen Zustand, der sich ändern kann: die Einsamkeit' }] },
      { id: 'e', text: 'Mit ihm gründet er schließlich eine Band.', regeln: [{ k: 'K2', wort: 'ihm', ref: 'd', ziel: 'Jonas' }, { k: 'K4', wort: 'schließlich', nach: 'd' }] },
    ],
    merke: 'Wörter wie er, dort, das, ihm verraten, welcher Satz davor stehen muss.',
  },
  {
    titel: 'Erörterung',
    karten: [
      { id: 'a', text: 'Ein wichtiges Argument für ein Pflichtpraktikum in der Oberstufe ist die bessere Berufsorientierung.', regeln: [{ k: 'K1', was: 'die These' }] },
      { id: 'b', text: 'Viele Schüler wissen am Ende ihrer Schulzeit nämlich nicht, welcher Beruf zu ihnen passt.', regeln: [{ k: 'K3', wort: 'nämlich', ref: 'a', was: 'eine Behauptung, die begründet wird' }] },
      { id: 'd', text: 'Ein Praktikum ermöglicht es ihnen, verschiedene Berufe kennenzulernen.', regeln: [{ k: 'K2', wort: 'ihnen', ref: 'b', ziel: 'Viele Schüler' }] },
      { id: 'c', text: 'So stellte zum Beispiel eine Schülerin während ihres Praktikums in einer Klinik fest, dass sie Medizin studieren möchte.', regeln: [{ k: 'K3', wort: 'zum Beispiel', ref: 'd', was: 'eine allgemeine Aussage über das Praktikum' }] },
      { id: 'e', text: 'Deshalb sollte es für alle Schüler verpflichtend sein.', regeln: [{ k: 'K5', wort: 'Deshalb' }, { k: 'K2', wort: 'es', ref: 'd', ziel: 'Ein Praktikum' }] },
    ],
    merke: 'Ein Argument baut sich so auf: These → Begründung → Erläuterung → Beispiel → Folgerung.',
  },
  {
    titel: 'Gedichtanalyse',
    karten: [
      { id: 'a', text: 'Das Gedicht „Herbstabend“ von Paul Werner handelt von einer verlorenen Liebe.', regeln: [{ k: 'K1', was: 'Text und Thema' }] },
      { id: 'b', text: 'In der ersten Strophe beschreibt das lyrische Ich einen leeren Park im Herbst.', regeln: [{ k: 'K4', wort: 'ersten Strophe', vor: 'c' }] },
      { id: 'c', text: 'Die zweite Strophe zeigt, dass es sich dort an seine frühere Geliebte erinnert.', regeln: [{ k: 'K2', wort: 'es', ref: 'b', ziel: 'das lyrische Ich' }, { k: 'K2', wort: 'dort', ref: 'b', ziel: 'einen leeren Park' }, { k: 'K4', wort: 'zweite Strophe', nach: 'b' }] },
      { id: 'd', text: 'In der letzten Strophe hat es den Verlust schließlich akzeptiert.', regeln: [{ k: 'K4', wort: 'letzten Strophe', nach: 'c' }] },
      { id: 'e', text: 'Insgesamt entwickelt sich das lyrische Ich also von der Trauer zur Akzeptanz.', regeln: [{ k: 'K5', wort: 'Insgesamt' }] },
    ],
    merke: 'In Analysen gibt die Textstruktur (erste, zweite, letzte Strophe) eine Reihenfolge vor. Die Zusammenfassung mit „insgesamt“ steht am Ende.',
  },
  {
    titel: 'Sachtextanalyse',
    karten: [
      { id: 'a', text: 'Im Kommentar „Weniger ist mehr“ setzt sich Sarah Brandt mit der Vier-Tage-Woche auseinander.', regeln: [{ k: 'K1', was: 'Text und Thema' }] },
      { id: 'b', text: 'Sie vertritt die These, dass eine kürzere Arbeitswoche die Gesundheit der Beschäftigten verbessert.', regeln: [{ k: 'K2', wort: 'Sie', ref: 'a', ziel: 'Sarah Brandt' }] },
      { id: 'c', text: 'Als Beleg führt sie mehrere Studien an, denen zufolge die Zahl der Krankheitstage gesunken ist.', regeln: [{ k: 'K3', wort: 'Als Beleg', ref: 'b', was: 'eine These' }] },
      { id: 'd', text: 'Zwar räumt sie ein, dass nicht jede Branche das Modell umsetzen könne.', regeln: [{ k: 'K3', wort: 'Zwar', ref: ['b', 'c'], direkt: false, was: 'die eigene Position mit ihrem Beleg' }] },
      { id: 'e', text: 'Dennoch hält sie die Vier-Tage-Woche insgesamt für ein Zukunftsmodell.', regeln: [{ k: 'K3', wort: 'Dennoch', ref: 'd', was: 'ein Zugeständnis' }, { k: 'K5', wort: 'Dennoch' }] },
    ],
    merke: 'Zwar und dennoch gehören zusammen und stehen direkt hintereinander. Ein Beleg folgt direkt auf die These, die er stützt.',
  },
];

// Punkte: A je Pronomen 1, bei unklarem Bezug +1 für die Reparatur · B je Lücke 1 · C je Satz 1 · D je Karte 1
const maxA = (a) => Object.values(a.pronomen).reduce((s, p) => s + (p.bezug ? 1 : 2), 0);

export const AUFGABEN = [
  ...BEZUG.map((a, i) => ({ ...a, art: 'bezug', id: `tf-a${i + 1}`, teil: 'a', max: maxA(a) })),
  ...VERKNUEPFUNG.map((a, i) => ({ ...a, art: 'verknuepfung', id: `tf-b${i + 1}`, teil: 'b', max: Object.keys(a.luecken).length })),
  ...SATZANFANG.map((a, i) => ({ ...a, art: 'satzanfang', id: `tf-c${i + 1}`, teil: 'c', merke: MERKE_C, max: a.saetze.length })),
  ...ORDNEN.map((a, i) => ({ ...a, art: 'ordnen', id: `tf-d${i + 1}`, teil: 'd', max: a.karten.length })),
];
