// Satzbau-Werkstatt: Aufgaben
//
// Bausteine: { t: Text, r: Rolle } – die Rollen und Zusätze stehen in satzbau-regeln.js.
// Bausteintexte stehen so, wie sie mitten im Satz stehen („der Autor“). Am Satzanfang
// schreibt das Spiel den ersten Buchstaben selbst groß.
//
// Teil A  richtig: Lösungen (✔), moeglich: { Satz: Hinweis } (◐), typisch: [Satz, erwartete Regel] für die Tests.
//         vorgabe: fester Hauptsatz vor dem Nebensatz, mit seinen Feldern für die Satzklammer-Ansicht.
// Teil B  Bausteine mit s (Teilsatz) und nachtrag; richtig/moeglich als ganze Sätze;
//         inSatz: { Teilsatz: Rückmeldung }, wenn der Nachtrag mitten in diesen Teilsatz gesetzt wird.
// Teil C  optionen: [{ text, stufe, erkl }]
// Teil D  schritte: je Satz entweder vorgegeben oder optionen
// Teil E  automatische Hinweise, Musterlösung mit Feldern, Checkliste

const SG = (t, z = {}) => ({ t, r: 'SG', ...z });
const VF = (t, z = {}) => ({ t, r: 'VF', ...z });
const VI = (t, z = {}) => ({ t, r: 'VI', ...z });
const VP = (t, z = {}) => ({ t, r: 'VP', ...z });
const EIN = (t, z = {}) => ({ t, r: 'EIN', ...z });
const PRON = (t, z = {}) => ({ t, r: 'PRON', ...z });
const SUBJ = { subjekt: true };

export const TEILE = [
  { id: 'a', titel: 'Satzglieder ordnen', text: 'Bausteine zu einem Satz zusammensetzen. Das konjugierte Verb und die Satzklammer bestimmen, wo alles steht.' },
  { id: 'b', titel: 'Nachtrag reparieren', text: 'Den Baustein finden, der hinter dem Verb nachgeschoben wirkt, und ihn an die richtige Stelle setzen.' },
  { id: 'c', titel: 'Beste Fassung wählen', text: 'Vier Überarbeitungen eines Schachtelsatzes. Nur eine ist klar, vollständig und sinngleich.' },
  { id: 'd', titel: 'Selbst aufteilen', text: 'Einen Schachtelsatz Satz für Satz neu aufbauen und dabei die Anschlüsse wählen.' },
  { id: 'e', titel: 'Frei überarbeiten', text: 'Einen Schachtelsatz selbst neu schreiben. Danach gibt es Hinweise, eine Musterlösung und eine Checkliste.' },
];

export const AUFGABEN = [
  // ---------- Teil A: Satzglieder ordnen
  {
    id: 'sb-a1', teil: 'a', titel: 'Satzklammer im Hauptsatz',
    bloecke: [VF('hat'), SG('der Autor', SUBJ), SG('in seinem Essay'), SG('die Folgen der Digitalisierung'), VI('untersucht')],
    richtig: ['Der Autor hat in seinem Essay die Folgen der Digitalisierung untersucht.', 'In seinem Essay hat der Autor die Folgen der Digitalisierung untersucht.'],
    moeglich: { 'Die Folgen der Digitalisierung hat der Autor in seinem Essay untersucht.': 'Richtig, aber so betonst du ‚die Folgen‘ im Vorfeld besonders, als ob es einen Gegensatz gäbe. Ohne diesen Grund wirkt der Satz ungewohnt. Für einen neutralen Satz beginnst du mit dem Subjekt oder einer Angabe wie ‚In seinem Essay‘.' },
    typisch: [['Der Autor hat untersucht in seinem Essay die Folgen der Digitalisierung', 'R3'], ['Der Autor in seinem Essay hat die Folgen der Digitalisierung untersucht', 'R1']],
    warum: 'Das konjugierte Verb „hat“ steht an zweiter Stelle, das Partizip „untersucht“ schließt den Satz ab. Dazwischen steht alles andere. Der häufigste Fehler ist, das Partizip direkt hinter „hat“ zu ziehen („hat untersucht in seinem Essay …“), so wie im Englischen.',
    merke: 'Hilfsverb an Stelle 2 (linke Satzklammer), Partizip ans Ende (rechte Satzklammer), alles andere dazwischen (Mittelfeld).',
  },
  {
    id: 'sb-a2', teil: 'a', titel: 'Nebensatz, Bedeutung durch Stellung',
    vorgabe: { text: 'Die Autorin kritisiert,', felder: { vf: 'Die Autorin', lk: 'kritisiert', nf: 'dass …' } },
    bloecke: [EIN('dass'), SG('viele Jugendliche', SUBJ), SG('ihre Freizeit'), SG('fast ausschließlich'), SG('am Smartphone'), VF('verbringen')],
    richtig: ['dass viele Jugendliche ihre Freizeit fast ausschließlich am Smartphone verbringen.'],
    moeglich: { 'dass viele Jugendliche fast ausschließlich ihre Freizeit am Smartphone verbringen.': 'Grammatisch richtig, aber die Bedeutung ändert sich: Jetzt klingt es, als verbrächten sie nur ihre Freizeit am Smartphone und sonst nichts. Gemeint ist: Ihre Freizeit verbringen sie fast nur am Smartphone. Wörter wie ‚fast ausschließlich‘, ‚nur‘ oder ‚auch‘ gehören direkt vor das, worauf sie sich beziehen.' },
    typisch: [['dass viele Jugendliche ihre Freizeit verbringen fast ausschließlich am Smartphone', 'R5'], ['dass viele Jugendliche verbringen ihre Freizeit fast ausschließlich am Smartphone', 'R2']],
    warum: 'Im Nebensatz mit „dass“ steht das Verb „verbringen“ ganz am Ende. „Fast ausschließlich“ steht direkt vor „am Smartphone“, denn darauf bezieht es sich. Typische Fehler sind ein Verb an zweiter Stelle wie im Hauptsatz oder ein Nachtrag hinter dem Verb.',
    merke: 'Im Nebensatz steht das Verb am Ende (rechte Satzklammer). Schreib nichts mehr dahinter (das Nachfeld bleibt leer).',
  },
  {
    id: 'sb-a3', teil: 'a', titel: 'Nebensatz mit zwei Verbteilen',
    vorgabe: { text: 'Die Figur bleibt optimistisch,', felder: { vf: 'Die Figur', lk: 'bleibt', mf: 'optimistisch', nf: 'obwohl …' } },
    bloecke: [EIN('obwohl'), PRON('sie', SUBJ), SG('ihren Arbeitsplatz'), SG('nach zwanzig Jahren'), VI('verloren'), VF('hat')],
    richtig: ['obwohl sie nach zwanzig Jahren ihren Arbeitsplatz verloren hat.', 'obwohl sie ihren Arbeitsplatz nach zwanzig Jahren verloren hat.'],
    typisch: [['obwohl sie ihren Arbeitsplatz verloren hat nach zwanzig Jahren', 'R5'], ['obwohl sie nach zwanzig Jahren ihren Arbeitsplatz hat verloren', 'R4'], ['obwohl sie hat nach zwanzig Jahren ihren Arbeitsplatz verloren', 'R2']],
    warum: 'Am Ende des Nebensatzes stehen beide Verbteile, zuerst das Partizip „verloren“, dann das konjugierte „hat“. Die beiden Angaben davor kannst du in beiden Reihenfolgen stellen. Oft rutscht „hat“ vor das Partizip („hat verloren“), so wie im Hauptsatz.',
    merke: 'Am Ende des Nebensatzes (rechte Satzklammer) steht zuerst das Partizip, dann das konjugierte Verb: „verloren hat“.',
  },
  {
    id: 'sb-a4', teil: 'a', titel: 'Pronomen im Mittelfeld',
    bloecke: [SG('am Ende'), VF('gibt'), PRON('ihr'), SG('der Vater', SUBJ), SG('doch noch'), SG('die Erlaubnis')],
    richtig: ['Am Ende gibt ihr der Vater doch noch die Erlaubnis.', 'Am Ende gibt der Vater ihr doch noch die Erlaubnis.', 'Der Vater gibt ihr am Ende doch noch die Erlaubnis.'],
    moeglich: { 'Am Ende gibt ihr der Vater die Erlaubnis doch noch.': 'Verständlich, aber ‚doch noch‘ wirkt am Ende des Mittelfelds angehängt. Es gehört vor das, was überraschend ist: ‚doch noch die Erlaubnis‘.' },
    typisch: [['Am Ende gibt der Vater die Erlaubnis ihr doch noch', 'R6']],
    warum: 'Das kurze Pronomen „ihr“ steht weit vorn im Mittelfeld, gleich nach dem Verb oder dem Subjekt. „Doch noch“ steht direkt vor „die Erlaubnis“, also vor dem Überraschenden. Rutscht das Pronomen nach hinten („die Erlaubnis ihr“), klingt der Satz holprig.',
    merke: 'Kurze Pronomen nach vorn ins Mittelfeld, wichtige neue Information nach hinten.',
  },
  {
    id: 'sb-a5', teil: 'a', titel: 'Bekanntes vor Neuem',
    vorsatz: 'Der Roman spielt in einer kleinen Stadt an der Ostsee.',
    bloecke: [VF('verliert'), SG('seit Jahren'), SG('die Stadt', SUBJ), SG('immer mehr junge Menschen'), SG('an die Großstädte')],
    richtig: ['Die Stadt verliert seit Jahren immer mehr junge Menschen an die Großstädte.', 'Seit Jahren verliert die Stadt immer mehr junge Menschen an die Großstädte.'],
    moeglich: { 'Immer mehr junge Menschen verliert die Stadt seit Jahren an die Großstädte.': 'Grammatisch richtig, aber hier steht die neue Information im Vorfeld. Der Leser kennt ‚die Stadt‘ schon aus dem Satz davor, deshalb passt sie besser nach vorn. So werden Texte flüssig.' },
    typisch: [['Die Stadt seit Jahren verliert immer mehr junge Menschen an die Großstädte', 'R1']],
    warum: '„Die Stadt“ kennt der Leser schon aus dem Satz davor, deshalb steht sie vorn. Das Neue, „immer mehr junge Menschen“, rückt nach hinten. So knüpft jeder Satz an den vorigen an, und der Text liest sich flüssig.',
    merke: 'Beginne mit dem, was der Leser schon kennt (Vorfeld), und ende mit dem Neuen.',
  },
  {
    id: 'sb-a6', teil: 'a', titel: 'Trennbares Verb und Verneinung',
    bloecke: [SG('die Autorin', SUBJ), VF('lehnt'), SG('soziale Medien'), SG('nicht grundsätzlich'), VP('ab')],
    richtig: ['Die Autorin lehnt soziale Medien nicht grundsätzlich ab.'],
    moeglich: { 'Die Autorin lehnt nicht grundsätzlich soziale Medien ab.': 'Möglich, aber so klingt es, als würde sie nicht soziale Medien ablehnen, sondern etwas anderes. ‚Nicht‘ steht vor dem Teil, der verneint wird. Hier ist das ‚grundsätzlich‘.' },
    typisch: [['Die Autorin lehnt ab soziale Medien nicht grundsätzlich', 'R3']],
    warum: 'Der abgetrennte Teil „ab“ steht am Satzende und schließt die Klammer mit „lehnt“. „Nicht“ steht direkt vor „grundsätzlich“, denn genau das wird verneint: Sie lehnt soziale Medien ab, nur nicht grundsätzlich. Ein häufiger Fehler ist, „ab“ direkt hinter „lehnt“ zu ziehen.',
    merke: 'Bei trennbaren Verben (ablehnen, aufzeigen, darstellen) gehört der abgetrennte Teil ans Satzende (rechte Satzklammer).',
  },
  {
    id: 'sb-a7', teil: 'a', titel: '„weil“ mit Modalverb',
    vorgabe: { text: 'Die Autorin fordert eine Beteiligung der Unternehmen,', felder: { vf: 'Die Autorin', lk: 'fordert', mf: 'eine Beteiligung der Unternehmen', nf: 'weil …' } },
    bloecke: [EIN('weil'), SG('der Staat', SUBJ), SG('die Kosten'), SG('nicht allein'), VI('tragen'), VF('kann')],
    richtig: ['weil der Staat die Kosten nicht allein tragen kann.'],
    typisch: [['weil der Staat kann die Kosten nicht allein tragen', 'R2w'], ['weil der Staat die Kosten nicht allein kann tragen', 'R4'], ['weil der Staat die Kosten tragen kann nicht allein', 'R5']],
    warum: 'Nach „weil“ steht das konjugierte Verb „kann“ am Ende, davor der Infinitiv „tragen“. Die Stellung „weil der Staat kann …“ hört man oft im Gespräch, im Aufsatz gilt sie als Fehler. Auch „kann tragen“ ist im Nebensatz falsch herum.',
    merke: 'Auch nach „weil“ steht im Aufsatz das Verb am Ende (rechte Satzklammer). Lies deinen Text darauf hin durch, denn das ist einer der häufigsten Fehler aus der gesprochenen Sprache.',
  },
  {
    id: 'sb-a8', teil: 'a', titel: 'Relativsatz',
    vorgabe: { text: 'Besonders betroffen sind Familien mit geringem Einkommen,', felder: { vf: 'Besonders betroffen', lk: 'sind', mf: 'Familien mit geringem Einkommen, deren Mieten …' } },
    bloecke: [EIN('deren Mieten'), SG('in den letzten Jahren'), SG('stark'), VI('gestiegen'), VF('sind')],
    richtig: ['deren Mieten in den letzten Jahren stark gestiegen sind.'],
    typisch: [['deren Mieten stark gestiegen sind in den letzten Jahren', 'R5'], ['deren Mieten in den letzten Jahren stark sind gestiegen', 'R4']],
    warum: 'Auch der Relativsatz mit „deren“ ist ein Nebensatz, deshalb steht „gestiegen sind“ ganz am Ende. Zuerst kommt das Partizip, dann das konjugierte Verb. Angaben wie „in den letzten Jahren“ gehören davor ins Mittelfeld, nicht dahinter.',
    merke: 'Auch Relativsätze sind Nebensätze. Das Verb kommt ans Ende (rechte Satzklammer).',
  },

  // ---------- Teil B: Nachtrag reparieren
  {
    id: 'sb-b1', teil: 'b',
    bloecke: [SG('der Autor', { s: 1, ...SUBJ }), VF('zeigt', { s: 1 }), EIN('dass', { s: 2 }), SG('die Figur', { s: 2, ...SUBJ }), PRON('sich', { s: 2 }), VI('verändert', { s: 2 }), VF('hat', { s: 2 }), SG('im Laufe der Handlung', { s: 2, nachtrag: true })],
    richtig: ['Der Autor zeigt, dass die Figur sich im Laufe der Handlung verändert hat.'],
    warum: '„Im Laufe der Handlung“ stand hinter „hat“ und wirkte nachgeschoben. Im Mittelfeld, vor „verändert hat“, gehört es eindeutig zum Nebensatz. Solche Nachträge entstehen, wenn einem beim Schreiben noch etwas einfällt.',
    merke: 'Prüfe in deinen Nebensätzen: Steht hinter dem letzten Verb noch etwas (Nachfeld)? Dann gehört es meist davor (Mittelfeld).',
  },
  {
    id: 'sb-b2', teil: 'b',
    bloecke: [PRON('es', { s: 1, ...SUBJ }), VF('wird', { s: 1 }), VP('deutlich', { s: 1 }), EIN('dass', { s: 2 }), SG('die Mutter', { s: 2, ...SUBJ }), SG('ihrer Tochter', { s: 2 }), SG('nicht', { s: 2 }), VF('vertraut', { s: 2 }), EIN('obwohl', { s: 3 }), PRON('sie', { s: 3, ...SUBJ }), PRON('sich', { s: 3 }), SG('Mühe', { s: 3 }), VF('gibt', { s: 3 }), SG('wegen früherer Erfahrungen', { s: 4, nachtrag: true })],
    // Die zweite Lösung ist ergänzt: Sie ist ebenso klar und hat denselben Sinn.
    richtig: ['Es wird deutlich, dass die Mutter ihrer Tochter wegen früherer Erfahrungen nicht vertraut, obwohl sie sich Mühe gibt.', 'Es wird deutlich, dass die Mutter wegen früherer Erfahrungen ihrer Tochter nicht vertraut, obwohl sie sich Mühe gibt.'],
    inSatz: { 3: 'Jetzt gibt sie sich wegen der Erfahrungen Mühe. Gemeint ist aber: Wegen der Erfahrungen vertraut sie nicht. Prüfe deshalb, zu welchem Teilsatz eine Angabe gehört.' },
    nachher: 'Am Satzende war unklar, worauf sich ‚wegen früherer Erfahrungen‘ bezieht. Ein Nachtrag klingt nicht nur holprig, er kann auch den Sinn verändern.',
    warum: '„Wegen früherer Erfahrungen“ gehört zu „vertraut nicht“, deshalb steht es im Mittelfeld des dass-Satzes. Am Satzende war unklar, worauf es sich bezieht. Im obwohl-Satz würde es den Sinn verdrehen: Dann gäbe sie sich wegen der Erfahrungen Mühe.',
    merke: 'Stell eine Angabe ins Mittelfeld des Satzes, zu dem sie gehört.',
  },
  {
    id: 'sb-b3', teil: 'b',
    bloecke: [SG('die Autorin', { s: 1, ...SUBJ }), VF('fordert', { s: 1 }), EIN('dass', { s: 2 }), SG('Schulen', { s: 2, ...SUBJ }), SG('mehr Zeit', { s: 2 }), VI('einplanen', { s: 2 }), VF('sollen', { s: 2 }), SG('für politische Bildung', { s: 2, nachtrag: true })],
    // Die zweite Lösung ist ergänzt: Sie ist ebenso klar und hat denselben Sinn.
    richtig: ['Die Autorin fordert, dass Schulen mehr Zeit für politische Bildung einplanen sollen.', 'Die Autorin fordert, dass Schulen für politische Bildung mehr Zeit einplanen sollen.'],
    nachher: 'Noch besser: ‚fordert‘ enthält das ‚sollen‘ schon. → … dass Schulen mehr Zeit für politische Bildung einplanen.',
    warum: '„Für politische Bildung“ gehört zu „Zeit“ und steht deshalb im Mittelfeld, vor „einplanen sollen“. Hinter dem letzten Verb wirkte es nachgeschoben. Ob es vor oder nach „mehr Zeit“ steht, ändert den Sinn nicht.',
    merke: 'Nach „fordert, dass …“ oder „verlangt, dass …“ brauchst du kein „sollen“.',
  },
  {
    id: 'sb-b4', teil: 'b',
    bloecke: [SG('der Erzähler', { s: 1, ...SUBJ }), VF('hat', { s: 1 }), SG('die Ereignisse', { s: 1 }), VI('geschildert', { s: 1 }), SG('aus der Sicht eines Kindes', { s: 1, nachtrag: true })],
    richtig: ['Der Erzähler hat die Ereignisse aus der Sicht eines Kindes geschildert.'],
    warum: '„Aus der Sicht eines Kindes“ steht jetzt vor dem Partizip „geschildert“, das die Klammer schließt. Auch im Hauptsatz gehört hinter das letzte Verb normalerweise nichts mehr. Nachgeschoben klingt die Angabe wie ein Nachgedanke.',
    merke: 'Auch im Hauptsatz schließt das Partizip die Klammer (rechte Satzklammer). Danach kommt im Normalfall nichts mehr.',
  },
  {
    id: 'sb-b5', teil: 'b', titel: 'Gegenbeispiel',
    inOrdnung: true,
    bloecke: [SG('die Autorin', { s: 1, ...SUBJ }), VF('betont', { s: 1 }), EIN('dass', { s: 2 }), SG('die Lage', { s: 2, ...SUBJ }), SG('heute', { s: 2 }), SG('schwieriger', { s: 2 }), VI('geworden', { s: 2 }), VF('ist', { s: 2 }), SG('als vor zehn Jahren', { s: 2, vgl: 'schwieriger' })],
    richtig: ['Die Autorin betont, dass die Lage heute schwieriger geworden ist als vor zehn Jahren.'],
    moeglich: { 'Die Autorin betont, dass die Lage heute schwieriger als vor zehn Jahren geworden ist.': 'Auch richtig, aber schwerfälliger. Vergleiche mit ‚als‘ oder ‚wie‘ dürfen hinter dem Verb stehen und halten das Mittelfeld kurz.' },
    vergleichHinweis: 'Gut aufgepasst, aber hier ist es kein Fehler. Vergleiche mit ‚als‘ oder ‚wie‘ dürfen im Nachfeld stehen und klingen dort oft sogar natürlicher.',
    warum: 'Hier war nichts nachgeschoben: Ein Vergleich mit „als“ darf hinter dem letzten Verb stehen. Dort klingt er oft sogar natürlicher als im Mittelfeld. Wer jeden Baustein hinter dem Verb verschiebt, macht einen Satz manchmal schwerfälliger.',
    merke: 'Ins Nachfeld dürfen Vergleiche (als/wie) und Nebensätze, aber keine normalen Satzglieder.',
  },

  // ---------- Teil C: Schachtelsätze, die beste Fassung wählen
  {
    id: 'sb-c1', teil: 'c',
    ausgang: 'Der Autor, der selbst als Lehrer, der viele Jahre an einer Brennpunktschule gearbeitet hat, tätig war, kritisiert, dass die Politik, die seit Jahren Reformen verspricht, kaum etwas verändert hat.',
    optionen: [
      { stufe: 'richtig', text: 'Der Autor hat selbst viele Jahre als Lehrer an einer Brennpunktschule gearbeitet. Er kritisiert, dass die Politik seit Jahren Reformen verspricht, aber kaum etwas verändert hat.', erkl: 'Zwei Sätze, keine Einschübe, und der Sinn bleibt gleich. ‚Aber‘ verbindet die beiden Aussagen über die Politik. Die anderen Fassungen behalten Einschübe, zerhacken den Text in Einzelsätze oder verdrehen mit ‚weil‘ den Zusammenhang.' },
      { stufe: 'moeglich', text: 'Der Autor, der viele Jahre als Lehrer an einer Brennpunktschule gearbeitet hat, kritisiert, dass die Politik, die seit Jahren Reformen verspricht, kaum etwas verändert hat.', erkl: 'Besser, aber es gibt noch zwei Einschübe. Der Leser muss sich ‚der Autor‘ und ‚die Politik‘ merken, bis das Verb kommt. Mach aus einem Einschub einen eigenen Satz.' },
      { stufe: 'fehler', text: 'Der Autor war Lehrer. Er arbeitete an einer Brennpunktschule. Das war viele Jahre. Er kritisiert die Politik. Sie verspricht Reformen. Sie verändert kaum etwas.', erkl: 'Alles ist jetzt kurz, aber die Zusammenhänge fehlen. Verbinde, was zusammengehört, z. B. mit ‚aber‘. Sechs Hauptsätze ohne Verknüpfung lesen sich wie eine Liste.' },
      { stufe: 'fehler', text: 'Der Autor arbeitet viele Jahre als Lehrer an einer Brennpunktschule, weil die Politik seit Jahren Reformen verspricht und kaum etwas verändert hat.', erkl: 'Gut lesbar, aber der Sinn stimmt nicht mehr: Mit ‚weil‘ wird die Politik zum Grund für seine Arbeit als Lehrer. Prüfe nach dem Umbauen immer, ob die Verknüpfung noch denselben Zusammenhang ausdrückt.' },
    ],
  },
  {
    id: 'sb-c2', teil: 'c',
    ausgang: 'In der Szene, in der die Mutter, nachdem sie den Brief, den ihr Sohn geschrieben hat, gelesen hat, weint, wird deutlich, wie sehr sie ihn vermisst.',
    optionen: [
      { stufe: 'richtig', text: 'Nachdem die Mutter den Brief ihres Sohnes gelesen hat, weint sie. In dieser Szene wird deutlich, wie sehr sie ihn vermisst.', erkl: 'Der Nebensatz mit ‚nachdem‘ ordnet die Ereignisse zeitlich, der zweite Satz liefert die Deutung. Aus ‚den Brief, den ihr Sohn geschrieben hat‘ wird kurz ‚den Brief ihres Sohnes‘. Wer wen vermisst, bleibt dabei unverändert.' },
      { stufe: 'moeglich', text: 'In der Szene, in der die Mutter nach dem Lesen des Briefes ihres Sohnes weint, wird deutlich, wie sehr sie ihn vermisst.', erkl: 'Kürzer, aber jetzt steht eine Kette von Nomen da: ‚nach dem Lesen des Briefes ihres Sohnes‘. Das nennt man Nominalstil, und er ist schwer zu lesen. Verben machen Sätze klarer.' },
      { stufe: 'fehler', text: 'Die Mutter weint, weil ihr Sohn ihr einen Brief geschrieben hat, in dem er schreibt, dass er sie vermisst.', erkl: 'Hier vermisst plötzlich der Sohn die Mutter. Im Ausgangssatz ist es umgekehrt. Prüfe beim Umbauen immer: Wer tut was?' },
      { stufe: 'fehler', text: 'Die Mutter liest einen Brief. Er ist von ihrem Sohn. Sie weint. Das zeigt etwas. Sie vermisst ihn.', erkl: 'Die Sätze stehen unverbunden nebeneinander, und ‚Das zeigt etwas‘ sagt nichts aus. Gerade die Deutung, wie sehr sie ihn vermisst, geht so verloren.' },
    ],
  },
  {
    id: 'sb-c3', teil: 'c',
    ausgang: 'Ein Argument für ein Handyverbot an Schulen ist, dass die Schüler, wenn sie in den Pausen, in denen sie sich eigentlich erholen sollten, ständig auf ihr Handy schauen, sich im Unterricht schlechter konzentrieren können.',
    optionen: [
      { stufe: 'richtig', text: 'Für ein Handyverbot an Schulen spricht, dass sich Schüler in den Pausen eigentlich erholen sollten. Wer stattdessen ständig auf das Handy schaut, kann sich im Unterricht schlechter konzentrieren.', erkl: 'Zwei Sätze, und der Zusammenhang bleibt erhalten: Die Pausen sollten der Erholung dienen, das Handy verhindert das. ‚Wer stattdessen …‘ knüpft an den ersten Satz an. Die Ursache steht vor der Folge, so wie im Ausgangssatz.' },
      { stufe: 'moeglich', text: 'Ein Argument für ein Handyverbot an Schulen ist, dass Schüler, die in den Pausen ständig auf ihr Handy schauen, statt sich zu erholen, sich im Unterricht schlechter konzentrieren können.', erkl: 'Korrekt und schon klarer. Zwischen ‚Schüler‘ und dem Verb steht aber noch ein langer Einschub. Mit zwei Sätzen wird es leichter.' },
      { stufe: 'fehler', text: 'Ein Argument für ein Handyverbot ist, dass Schüler sich in den Pausen erholen sollten, sie schauen aber ständig auf ihr Handy, und sie können sich deshalb schlechter konzentrieren, im Unterricht.', erkl: 'Eine lange Kette aus Kommas und ‚und‘, und am Ende hängt ‚im Unterricht‘ als Nachtrag (Nachfeld). Durch viele Kommas wird ein Satz nicht klarer, sondern nur länger.' },
      { stufe: 'fehler', text: 'Ein Argument für ein Handyverbot ist, dass Schüler in den Pausen ständig auf ihr Handy schauen, weil sie sich im Unterricht schlechter konzentrieren können.', erkl: 'Ursache und Folge sind vertauscht: Das Handy führt zur schlechten Konzentration, nicht umgekehrt. ‚Weil‘ leitet immer den Grund ein, hier steht dahinter aber die Folge.' },
    ],
  },
  {
    id: 'sb-c4', teil: 'c', titel: 'Einleitungssatz einer Sachtextanalyse',
    ausgang: 'Die Autorin, die in ihrem Artikel, der 2023 in der Wochenzeitung „Der Kompass“ erschien, über die Folgen von Homeoffice schreibt, kommt zu dem Ergebnis, dass Homeoffice die Produktivität zwar steigert, aber gleichzeitig zu einer stärkeren Vereinsamung führt.',
    anmerkung: '„Der Kompass“ ist eine erfundene Zeitung.',
    optionen: [
      { stufe: 'richtig', text: 'In ihrem Artikel, der 2023 in der Wochenzeitung „Der Kompass“ erschien, untersucht die Autorin die Folgen von Homeoffice. Sie kommt zu dem Ergebnis, dass Homeoffice zwar die Produktivität steigert, aber auch zu stärkerer Vereinsamung führt.', erkl: 'Der erste Satz nennt Textsorte, Erscheinungsort und Thema, der zweite das Ergebnis. Nur ein kurzer Relativsatz bleibt, direkt hinter ‚Artikel‘. ‚Zwar … aber‘ bewahrt den Gegensatz zwischen den beiden Folgen.' },
      { stufe: 'moeglich', text: 'Die Autorin kommt in ihrem 2023 im „Kompass“ erschienenen Artikel über die Folgen von Homeoffice zu dem Ergebnis einer Steigerung der Produktivität bei gleichzeitiger Zunahme der Vereinsamung.', erkl: 'Ohne Einschübe, aber dafür mit einer langen vorangestellten Beschreibung (‚in ihrem 2023 im „Kompass“ erschienenen Artikel‘) und Nominalstil am Ende. Kompakt, aber schwer zu lesen.' },
      { stufe: 'fehler', text: 'Die Autorin schreibt 2023 im „Kompass“, dass Homeoffice die Produktivität steigert, weil die Menschen dort einsamer sind.', erkl: 'Der Zusammenhang ist erfunden. Im Original stehen beide Folgen nebeneinander (‚zwar … aber‘), die Einsamkeit ist nicht der Grund. Beim Umformulieren darfst du keine neuen Zusammenhänge erfinden.' },
      { stufe: 'fehler', text: 'Die Autorin schreibt einen Artikel. Der Artikel erschien 2023. Der Artikel ist über Homeoffice. Homeoffice steigert die Produktivität. Homeoffice macht einsam.', erkl: 'Ständige Wiederholungen, und der wichtige Gegensatz ‚zwar … aber‘ fehlt. Fünfmal fast derselbe Satzanfang wirkt wie eine Aufzählung.' },
    ],
  },

  // ---------- Teil D: Schachtelsätze selbst aufteilen
  {
    id: 'sb-d1', teil: 'd',
    ausgang: 'Der Protagonist, der seit seiner Kindheit unter dem strengen Vater leidet, beschließt am Ende, das Elternhaus zu verlassen, was ihm jedoch schwerfällt, weil er seine jüngere Schwester nicht allein lassen will.',
    schritte: [
      { vorgegeben: 'Der Protagonist leidet seit seiner Kindheit unter dem strengen Vater.' },
      {
        frage: 'Wie geht es mit Satz 2 weiter?',
        optionen: [
          { stufe: 'richtig', text: 'Am Ende beschließt er, das Elternhaus zu verlassen.', erkl: 'Gut: ‚Er‘ knüpft an den ersten Satz an, und der Zusammenhang ergibt sich von selbst. Ein Wort wie ‚trotzdem‘ würde ihn verdrehen.' },
          { stufe: 'richtig', text: 'Deshalb beschließt er am Ende, das Elternhaus zu verlassen.', erkl: 'Gut: ‚Deshalb‘ macht den Zusammenhang ausdrücklich. Das Leiden unter dem Vater ist der Grund für seinen Entschluss.' },
          { stufe: 'fehler', text: 'Trotzdem beschließt er am Ende, das Elternhaus zu verlassen.', erkl: '‚Trotzdem‘ zeigt einen Gegensatz. Das Leiden ist aber ein Grund zu gehen, kein Hindernis. Prüfe Verknüpfungswörter immer daran, welche Beziehung sie ausdrücken.' },
          { stufe: 'moeglich', text: 'Der Protagonist beschließt am Ende, das Elternhaus zu verlassen.', erkl: 'Richtig, aber du wiederholst ‚der Protagonist‘. ‚Er‘ genügt hier. Ein Pronomen reicht, solange klar ist, wer gemeint ist.' },
        ],
      },
      {
        frage: 'Wie geht es mit Satz 3 weiter?',
        optionen: [
          { stufe: 'richtig', text: 'Das fällt ihm jedoch schwer, weil er seine jüngere Schwester nicht allein lassen will.', erkl: 'Gut: ‚Das‘ greift den Entschluss auf, und ‚jedoch‘ zeigt den Gegensatz. Aus dem Anschluss mit ‚was‘ ist ein vollständiger Hauptsatz geworden.' },
          { stufe: 'richtig', text: 'Dies fällt ihm jedoch schwer, weil er seine jüngere Schwester nicht allein lassen will.', erkl: 'Gut: ‚Dies‘ greift den Entschluss auf und macht den Satz selbstständig. ‚Jedoch‘ zeigt, dass ihm der Entschluss nicht leichtfällt.' },
          { stufe: 'fehler', text: 'Was ihm jedoch schwerfällt, weil er seine jüngere Schwester nicht allein lassen will.', erkl: 'Ein Satz mit ‚was‘ ist ein Nebensatz und kann nicht allein stehen. Mach aus ‚was‘ ein ‚das‘, dann wird daraus ein vollständiger Hauptsatz.' },
          { stufe: 'fehler', text: 'Deshalb fällt es ihm schwer, weil er seine jüngere Schwester nicht allein lassen will.', erkl: '‚Deshalb‘ passt nicht: Er tut sich nicht schwer, weil er gehen will, sondern wegen der Schwester. ‚Deshalb‘ und ‚weil‘ nennen hier zwei verschiedene Gründe, das verwirrt.' },
        ],
      },
    ],
    merke: 'Beim Aufteilen brauchen die neuen Sätze Verbindungen (deshalb, jedoch, dabei). Ein Satz, der mit „was“ oder einem Relativpronomen (der/die/das) beginnt, kann nicht allein stehen.',
  },
  {
    id: 'sb-d2', teil: 'd',
    ausgang: 'Die Rede, die der Bürgermeister anlässlich der Eröffnung des neuen Jugendzentrums, für das die Stadt lange gekämpft hatte, hielt, enthält zahlreiche rhetorische Mittel, mit denen er die Zuhörer, die überwiegend Jugendliche waren, direkt ansprechen will.',
    schritte: [
      {
        frage: 'Wähle Satz 1.',
        optionen: [
          { stufe: 'richtig', text: 'Der Bürgermeister hielt die Rede zur Eröffnung des neuen Jugendzentrums, für das die Stadt lange gekämpft hatte.', erkl: 'Ein Relativsatz ist völlig in Ordnung, wenn er kurz ist und direkt hinter seinem Bezugswort steht. Problematisch war im Ausgangssatz nur, dass mehrere Einschübe ineinandersteckten.' },
          { stufe: 'richtig', text: 'Der Bürgermeister hielt die Rede zur Eröffnung des neuen Jugendzentrums. Die Stadt hatte lange dafür gekämpft.', erkl: 'Gut: Aus dem Relativsatz ist ein eigener Satz geworden, ‚dafür‘ verbindet ihn mit dem Jugendzentrum. So steckt kein Einschub mehr im Satz.' },
          { stufe: 'fehler', text: 'Die Rede, die der Bürgermeister zur Eröffnung des Jugendzentrums hielt, für das die Stadt lange gekämpft hatte.', erkl: 'Hier fehlt das Hauptverb, die linke Satzklammer bleibt leer. Es ist kein vollständiger Satz, nur ein Satzanfang mit Einschüben. Prüfe nach dem Aufteilen, ob jeder Satz ein konjugiertes Hauptverb hat.' },
        ],
      },
      {
        frage: 'Wie geht es weiter?',
        optionen: [
          { stufe: 'richtig', text: 'Darin setzt er zahlreiche rhetorische Mittel ein, um die überwiegend jugendlichen Zuhörer direkt anzusprechen.', erkl: 'Gut: ‚Darin‘ knüpft an die Rede an, und ‚um … zu‘ nennt das Ziel. Aus dem Relativsatz ‚die überwiegend Jugendliche waren‘ wird das kurze ‚die überwiegend jugendlichen Zuhörer‘.' },
          { stufe: 'moeglich', text: 'Die Rede enthält zahlreiche rhetorische Mittel. Mit ihnen will er die Zuhörer, die überwiegend Jugendliche waren, direkt ansprechen.', erkl: 'Korrekt, aber der Einschub im Mittelfeld des zweiten Satzes ist unnötig. ‚Die überwiegend jugendlichen Zuhörer‘ ist kürzer und sagt dasselbe.' },
          { stufe: 'fehler', text: 'Mit denen er die Zuhörer direkt ansprechen will.', erkl: 'Ein Satz mit ‚denen‘ ist ein Relativsatz und kann nicht allein stehen. Als Hauptsatz ginge es so: ‚Mit ihnen will er die Zuhörer direkt ansprechen.‘' },
        ],
      },
    ],
    merke: 'Kurze Relativsätze direkt hinter dem Bezugswort sind gut. Problematisch wird es erst, wenn Einschübe ineinander stecken.',
  },

  // ---------- Teil E: Freie Überarbeitung
  {
    id: 'sb-e1', teil: 'e', max: 0,
    ausgang: 'Die Ich-Erzählerin, die nach dem Umzug in die Stadt, wo sie niemanden kennt, sich zunehmend zurückzieht, findet erst durch die Begegnung mit einer Nachbarin, die ebenfalls allein lebt, wieder Halt.',
    maxWoerter: 20,
    // Je Information die Wortanfänge, die zählen. Der erste Eintrag wird im Hinweis genannt.
    schluessel: [['Ich-Erzählerin', 'ich-erzählerin', 'erzählerin', 'sie'], ['Umzug'], ['Stadt'], ['niemand'], ['zurück'], ['Nachbarin'], ['allein'], ['Halt']],
    muster: 'Nach dem Umzug in die Stadt kennt die Ich-Erzählerin niemanden und zieht sich zunehmend zurück. Erst durch die Begegnung mit einer Nachbarin, die ebenfalls allein lebt, findet sie wieder Halt.',
    musterFelder: [
      { vf: 'Nach dem Umzug in die Stadt', lk: 'kennt', mf: 'die Ich-Erzählerin niemanden' },
      { kon: 'und', lk: 'zieht', mf: 'sich zunehmend', rk: 'zurück' },
      { vf: 'Erst durch die Begegnung mit einer Nachbarin, die ebenfalls allein lebt,', lk: 'findet', mf: 'sie wieder Halt' },
    ],
    checkliste: [
      'Steht in jedem Nebensatz das Verb am Ende (rechte Satzklammer)?',
      'Steht hinter dem letzten Verb (Nachfeld) nur ein Vergleich oder ein Nebensatz?',
      'Steckt kein Einschub in einem anderen Einschub?',
      'Ist der Sinn derselbe geblieben (wer tut was)?',
    ],
  },
];
