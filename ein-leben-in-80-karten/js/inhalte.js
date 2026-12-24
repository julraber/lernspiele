// Alle Texte und Zahlen des Spiels. Hier lassen sich Ereignisse, Leitsätze und Rückmeldungen ändern.
// Die Zahlen der Phasen hängen zusammen (siehe README): Karten = Arbeit + Haushalt + frei.

// Die sieben Lebensbereiche, in der Reihenfolge der Tabelle im Konzept (gilt auch bei Gleichstand)
export const BEREICHE = [
  { id: 'arbeit', name: 'Arbeit & Lernen', kurz: 'Arbeit', leitsatz: 'Ich will etwas können und etwas erreichen.' },
  { id: 'familie', name: 'Familie & Zuhause', kurz: 'Familie', leitsatz: 'Ich will für meine Familie da sein.' },
  { id: 'freunde', name: 'Freunde', kurz: 'Freunde', leitsatz: 'Ich will Menschen haben, die mich wirklich kennen.' },
  { id: 'gesundheit', name: 'Gesundheit & Bewegung', kurz: 'Gesundheit', leitsatz: 'Ich will gut mit meinem Körper umgehen.' },
  { id: 'traeume', name: 'Träume & Leidenschaften', kurz: 'Träume', leitsatz: 'Ich will das tun, wofür ich brenne.' },
  { id: 'engagement', name: 'Engagement & Hilfe', kurz: 'Engagement', leitsatz: 'Ich will, dass es anderen durch mich besser geht.' },
  { id: 'musse', name: 'Muße & Medien', kurz: 'Muße', leitsatz: 'Ich will Zeit haben, in der ich nichts muss.' },
];
export const BEREICH = Object.fromEntries(BEREICHE.map((b) => [b.id, b]));
export const BEREICH_IDS = BEREICHE.map((b) => b.id);

// Pflichtkarten liegen fest: Arbeit bei „Arbeit & Lernen“, Haushalt bei „Familie & Zuhause“
export const PHASEN = [
  {
    nr: 1, name: 'Aufbruch ins Leben', von: 15, bis: 24, jahre: 10, karten: 6, arbeit: 2, haushalt: 1, frei: 3, ereignisse: 1,
    licht: 'morgen',
    text: 'Du bist 15. Schule, ein erster Abschluss, vielleicht eine Ausbildung oder ein Studium. Vieles machst du zum ersten Mal.',
  },
  {
    nr: 2, name: 'Aufbau des Lebens', von: 25, bis: 39, jahre: 15, karten: 8, arbeit: 2, haushalt: 1, frei: 5, ereignisse: 2,
    licht: 'vormittag',
    text: 'Du stehst auf eigenen Füßen. Eine Arbeit, eine eigene Wohnung, Menschen, die bleiben. Die Tage füllen sich schneller als früher.',
  },
  {
    nr: 3, name: 'Lebensmitte', von: 40, bis: 59, jahre: 20, karten: 11, arbeit: 3, haushalt: 1, frei: 7, ereignisse: 2,
    licht: 'nachmittag',
    text: 'Du weißt, was du kannst. Andere verlassen sich auf dich, bei der Arbeit und zu Hause. Die Jahre vergehen gleichmäßig.',
  },
  {
    nr: 4, name: 'Freiraum des Lebens', von: 60, bis: 79, jahre: 20, karten: 11, arbeit: 1, haushalt: 1, frei: 9, ereignisse: 2,
    licht: 'spaet',
    text: 'Das Arbeitsleben geht zu Ende. Zum ersten Mal seit langer Zeit gehört dir ein großer Teil des Tages.',
  },
];

// Ist Phase 4 später als 16 Minuten nach dem Start von Phase 1 erreicht, kommt dort nur ein Ereignis
export const LANGSAM_MINUTEN = 16;

// Der schrumpfende Stapel am Anfang
export const STAPEL = [
  { art: 'voll', titel: 'Der volle Stapel', minus: 0, rest: 80, rechnung: 'Modellannahme: 80 Jahre', text: 'Eine Karte steht für ein ganzes Lebensjahr, mit allen 24 Stunden jedes Tages.' },
  { art: 'gelebt', titel: 'Schon gelebt', minus: 15, rest: 65, rechnung: 'Alter 0 bis 14', text: 'Diese Jahre liegen hinter dir.' },
  { art: 'schlaf', titel: 'Schlaf', minus: 22, rest: 43, rechnung: '65 Jahre × 8 von 24 Stunden = 21,7', text: 'Ein Drittel jedes Tages verschläfst du, und das ist gut so.' },
  { art: 'essen', titel: 'Essen und Körperpflege', minus: 7, rest: 36, rechnung: '65 Jahre × 2,5 von 24 Stunden = 6,8', text: 'Frühstück, Mittag, Abendbrot, Duschen, Zähneputzen.' },
  { art: 'arbeit', titel: 'Pflichtkarten: Arbeit und Lernen', minus: 8, rest: 28, rechnung: 'in den vier Phasen 2 + 2 + 3 + 1', text: 'Schule, Ausbildung, Beruf. Diese Karten liegen später schon fest.' },
  { art: 'haushalt', titel: 'Pflichtkarten: Haushalt', minus: 4, rest: 24, rechnung: '1 je Phase, rund 1,5 Stunden am Tag', text: 'Einkaufen, Kochen, Waschen, Aufräumen.' },
];
export const STAPEL_HINWEIS = '80 ist eine runde Zahl für dieses Spiel. Echte Leben sind kürzer oder länger.';
export const STAPEL_MODELL = 'Das Modell rechnet eher großzügig. Im Durchschnitt gehen in Deutschland mehr als 11 Stunden am Tag für Schlafen, Essen und Körperpflege weg. Das Spiel nimmt 10,5 Stunden an.';
export const GEWOHNHEIT_HINWEIS = 'Drei Stunden sind ungefähr die durchschnittliche tägliche Mediennutzung, Lesen und Fernsehen eingeschlossen.';

export const NOA = 'Noa ist 15 und wohnt in einer kleinen Stadt. Was Noa im Leben wichtig ist, entscheidest du.';

// Die 16 Ereignisse. ziel: Bereich, für den das Ereignis wirbt. rw: Rückenwind (Bereich aus früheren Phasen und Text)
export const EREIGNISSE = {
  // Phase 1: Aufbruch ins Leben (noch kein Rückenwind)
  'p1-umzug': {
    phase: 1, titel: 'Der Umzug', text: 'Deine beste Freundin zieht 300 Kilometer weg.', ziel: 'freunde',
    umlegen: 'Ihr telefoniert jeden Sonntag. Aus dem Ritual wird eine Freundschaft fürs Leben.',
    bleiben: 'Die Nachrichten werden seltener. Dafür lernst du vor Ort neue Leute kennen.',
  },
  'p1-band': {
    phase: 1, titel: 'Die Band', text: 'Eine Band sucht jemanden, und du hast heimlich geübt.', ziel: 'traeume',
    umlegen: 'Der erste Auftritt geht schief. Der zweite nicht.',
    bleiben: 'Du sagst ab. Manchmal hörst du ihre Songs und fragst dich, wie es gewesen wäre.',
  },
  'p1-pruefung': {
    phase: 1, titel: 'Das Prüfungsjahr', text: 'In wenigen Monaten steht deine Abschlussprüfung an.', ziel: 'arbeit',
    umlegen: 'Der Abschluss wird besser als gedacht. Ein Sommer ist dafür weg.',
    bleiben: 'Du bestehst, wenn auch knapp. Den Sommer wirst du nie vergessen.',
  },
  'p1-autoplay': {
    phase: 1, titel: 'Autoplay', text: 'Eine neue App zeigt dir genau das, was du magst. Endlos.', ziel: 'musse',
    umlegen: 'Du lachst viel und kannst abschalten. Wo die Abende geblieben sind, weißt du nicht genau.',
    bleiben: 'Du löschst sie nach einer Woche. Bei manchen Witzen kannst du nicht mitreden.',
  },

  // Phase 2: Aufbau des Lebens
  'p2-angebot': {
    phase: 2, titel: 'Das Angebot', text: 'Du sollst ein Team leiten. Mehr Geld, mehr Verantwortung.', ziel: 'arbeit',
    umlegen: 'Du wächst an der Aufgabe. Zu Hause steht oft kaltes Essen für dich bereit.',
    bleiben: 'Jemand anderes bekommt die Stelle. Du hast um fünf Feierabend.',
    rw: { bereich: 'familie', text: 'Ihr teilt den Alltag neu auf. Du sagst zu, ohne dass etwas wegfällt.' },
  },
  'p2-kind': {
    phase: 2, titel: 'Ein Kind kommt', text: 'Jemand, der für dich Familie ist, bekommt ein Kind und bittet dich um Unterstützung.', ziel: 'familie',
    umlegen: 'Du bist bei den ersten Schritten dabei.',
    bleiben: 'Du siehst es an Feiertagen. Jedes Mal ist es ein Stück größer.',
    rw: { bereich: 'freunde', text: 'Eure Freunde springen reihum ein. Das Kind bekommt viele Bezugspersonen.' },
  },
  'p2-ruecken': {
    phase: 2, titel: 'Der Rücken', text: 'Langes Sitzen rächt sich. Du brauchst regelmäßig Bewegung.', ziel: 'gesundheit',
    umlegen: 'Nach drei Monaten ist Treppensteigen wieder selbstverständlich.',
    bleiben: 'Du gewöhnst dich an das Ziehen. Es bleibt.',
    rw: { bereich: 'musse', text: 'Du kannst längst Pausen machen. Daraus werden kurze Spaziergänge.' },
  },
  'p2-reise': {
    phase: 2, titel: 'Drei Monate weg', text: 'Du könntest eine Reise machen, von der du immer geredet hast.', ziel: 'traeume',
    umlegen: 'Du kommst mit leerem Konto und vollem Kopf zurück.',
    bleiben: 'Die Karte bleibt an der Wand. Vielleicht später.',
    rw: { bereich: 'arbeit', text: 'Du bist geschätzt. Dein Betrieb hält dir die Stelle frei.' },
  },

  // Phase 3: Lebensmitte
  'p3-anruf': {
    phase: 3, titel: 'Der Anruf', text: 'Ein älterer Mensch aus deiner Familie kommt allein nicht mehr zurecht.', ziel: 'familie',
    umlegen: 'Ihr redet mehr als in den zwanzig Jahren davor.',
    bleiben: 'Ein Pflegedienst übernimmt das meiste. Du rufst oft an.',
    rw: { bereich: 'engagement', text: 'Du kennst Leute aus dem Hilfsverein. Gemeinsam findet ihr eine gute Lösung.' },
  },
  'p3-betrieb': {
    phase: 3, titel: 'Der Betrieb schließt', text: 'Dein Beruf wird kaum noch gebraucht.', ziel: 'arbeit',
    umlegen: 'Du lernst noch einmal neu, neben Leuten, die halb so alt sind.',
    bleiben: 'Du nimmst eine einfachere Stelle an. Weniger Geld, weniger Druck.',
    rw: { bereich: 'freunde', text: 'Eine Freundin hört von einer passenden Stelle.' },
  },
  'p3-hochwasser': {
    phase: 3, titel: 'Das Hochwasser', text: 'Im Nachbarort stehen Keller und Schule unter Wasser.', ziel: 'engagement',
    umlegen: 'Du schaufelst Schlamm mit Fremden. Einige grüßen dich noch Jahre später.',
    bleiben: 'Du spendest Geld. Auch das wird gebraucht.',
    rw: { bereich: 'familie', text: 'Deine Leute halten dir den Rücken frei. Ihr helft abwechselnd.' },
  },
  'p3-nummer': {
    phase: 3, titel: 'Eine alte Nummer', text: 'Jemand aus deiner Schulzeit schreibt: „Hast du mal Zeit?“', ziel: 'freunde',
    umlegen: 'Aus einem Kaffee wird ein fester Termin im Monat.',
    bleiben: 'Du antwortest: „Gerade ist viel los.“ Es kommt noch ein Daumen hoch.',
    rw: { bereich: 'musse', text: 'Dein Donnerstagabend ist ohnehin frei.' },
  },

  // Phase 4: Freiraum des Lebens
  'p4-arbeitstag': {
    phase: 4, titel: 'Der letzte Arbeitstag', text: 'Blumen, eine Rede, dann ist es still.', ziel: 'traeume',
    umlegen: 'Du fängst etwas an, das du immer verschoben hast.',
    bleiben: 'Du lässt die Tage erst einmal kommen.',
    rw: { bereich: 'freunde', text: 'Am Montag steht jemand vor der Tür: „Los, wir haben etwas vor.“' },
  },
  'p4-aerztin': {
    phase: 4, titel: 'Der Rat der Ärztin', text: 'Du sollst dich jeden Tag bewegen.', ziel: 'gesundheit',
    umlegen: 'Der Weg um den See wird dein liebster Teil des Tages.',
    bleiben: 'Du nimmst es dir vor. Der Sessel ist sehr bequem.',
    rw: { bereich: 'freunde', text: 'Ihr geht zusammen. Reden könnt ihr auch im Gehen.' },
  },
  'p4-buecherei': {
    phase: 4, titel: 'Die Bücherei', text: 'Die Stadt will sie schließen, wenn sich niemand kümmert.', ziel: 'engagement',
    umlegen: 'Zweimal in der Woche schließt du auf. Die Kinder kennen deinen Namen.',
    bleiben: 'Sie schließt im Herbst. Du denkst daran, wenn du vorbeigehst.',
    rw: { bereich: 'arbeit', text: 'Mit deiner Erfahrung organisierst du in Kürze ein Team, das es übernimmt.' },
  },
  'p4-dienstag': {
    phase: 4, titel: 'Der leere Dienstag', text: 'Es steht nichts im Kalender.', ziel: 'musse',
    umlegen: 'Du lässt ihn leer. Am Abend fehlt dir nichts.',
    bleiben: 'Du suchst dir schnell eine Aufgabe. Leere Tage sind nichts für dich.',
    rw: { bereich: 'traeume', text: 'Du hast etwas, das du liebst. Der Tag füllt sich von allein.' },
  },
};

// Rückmeldung zu den Leitsätzen
export const URTEIL = {
  getragen: 'Hat dein Leben getragen',
  luecken: 'War da, aber mit Lücken',
  kaum: 'Kam kaum vor',
};

// Zwei Gäste am 80. Geburtstag
export const GAESTE = {
  arbeit: { meiste: 'Von dir habe ich gelernt, wie man eine Sache richtig macht.', wenigste: 'Dein Beruf war nie dein Thema. Du hast ihn gemacht und bist gegangen.' },
  familie: { meiste: 'Du warst da. Nicht nur an den großen Tagen.', wenigste: 'Wir haben uns selten gesehen. Ich hätte dich gern besser gekannt.' },
  freunde: { meiste: 'Bei dir konnte ich nachts um drei anrufen.', wenigste: 'Du kanntest viele Leute. Wen hast du eigentlich angerufen, wenn es dir schlecht ging?' },
  gesundheit: { meiste: 'Mit dir musste man immer die Treppe nehmen.', wenigste: 'Auf dich selbst hast du selten aufgepasst.' },
  traeume: { meiste: 'Wenn du davon erzählt hast, haben deine Augen geleuchtet.', wenigste: 'Du wolltest doch immer noch etwas anfangen. Was war das gleich?' },
  engagement: { meiste: 'Es gibt Leute hier im Ort, denen es deinetwegen besser geht.', wenigste: 'Um andere haben sich meistens andere gekümmert.' },
  musse: { meiste: 'Neben dir auf der Bank zu sitzen und nichts zu sagen, war schön.', wenigste: 'Einfach mal nichts tun, das habe ich bei dir nie gesehen.' },
};

export const TAUSCH_MAX = 3;
export const SCHLUSS = 'Im echten Leben gibt es diese Runde nicht. Aber du bist nicht 80. Welche der getauschten Karten kannst du noch legen?';
export const SENECA = 'Unser Leben ist nicht zu kurz, wir vergeuden nur viel davon.';
export const HEFT = ['Ich habe gemerkt, dass …, weil …', 'Diese Woche nehme ich mir Zeit für …'];

// Zusatzaufgabe „Zweites Leben“
export const AUFTRAEGE = [
  { id: 'fremde', titel: 'Fremde Leitsätze', text: 'Das Spiel lost drei andere Leitsätze aus. Lass mindestens zwei davon dein Leben tragen.' },
  { id: 'alles', titel: 'Alles auf einmal', text: 'Lass alle drei eigenen Leitsätze dein Leben tragen. Welche Bereiche gehen dabei leer aus?' },
  { id: 'rueckenwind', titel: 'Rückenwind', text: 'Nutze mindestens einmal Rückenwind. Lege dafür in Phase 1 und 2 zusammen je zwei freie Karten in alle Bereiche, die in Phase 3 Rückenwind geben: Engagement, Freunde, Familie und Muße.' },
];
export const LEITFRAGE = 'Welches der beiden Leben würdest du lieber führen, und warum?';
