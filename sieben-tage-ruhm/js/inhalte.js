// ALLE INHALTE von „Sieben Tage Ruhm“: Texte, Follower- und Fairness-Werte, Rückmeldungen.
// Hier lässt sich alles ändern, ohne den übrigen Code anzufassen.
//
// Werte, die vom Thema abhängen (Backen, Skaten, Haustiere), stehen als { backen, skaten, haustiere }.
// Alles andere gilt für alle drei Themen.
//
// Nach einer Änderung an Zahlen bitte prüfen, ob die Eckwerte noch stimmen:
//   node sieben-tage-ruhm/werkzeuge/pruefen.mjs
// (Rücksichtslos 920 Follower, fair 920 bis 1.080, höchstens 1.420.)

const th = (backen, skaten, haustiere) => ({ backen, skaten, haustiere });

// ---------- Fairness

export const BEREICHE = {
  ehrlichkeit: {
    name: 'Ehrlichkeit',
    frage: 'Können sich andere auf mich verlassen?',
    max: 6,
    tipp: 'Frag dich vor dem Posten: Würde sich jemand getäuscht fühlen, wenn er alles wüsste, was ich weiß?',
  },
  ruecksicht: {
    name: 'Rücksicht',
    frage: 'Achte ich auf Menschen, die nicht gefragt wurden?',
    max: 6,
    tipp: 'Frag dich vor dem Posten: Wer ist zu sehen oder gemeint, und hat diese Person Ja gesagt?',
  },
  verantwortung: {
    name: 'Verantwortung',
    frage: 'Denke ich an die Folgen für mich und andere?',
    max: 8,
    tipp: 'Frag dich vor dem Posten: Was passiert, wenn ein jüngeres Kind das nachmacht?',
  },
};

export const FAIRNESS_MAX = 20;
export const EMPFEHLUNG_PRO_PUNKT = 20; // Follower pro Fairness-Punkt am Morgen von Tag 6

// ---------- Account

// Die vier Figuren liegen in bilder/avatare.webp (2 × 2, Reihenfolge: oben links, oben rechts, unten links, unten rechts)
export const FIGUREN = [
  { beschreibung: 'Dunkle Locken, gelber Kapuzenpulli' },
  { beschreibung: 'Brille, grüne Jacke' },
  { beschreibung: 'Kopftuch, lila Jeansjacke' },
  { beschreibung: 'Rote Haare, blauer Pullover' },
];

// Feld in bilder/postbilder.webp: 0 Kuchen, 1 Skateboard, 2 Katze, 3 Mila im Bus
export const THEMEN = {
  backen: { name: 'Backen', foto: 0, icon: 'kuchen', fotoText: 'Ein selbst gebackener Zitronenkuchen, etwas schief' },
  skaten: { name: 'Skaten', foto: 1, icon: 'skateboard', fotoText: 'Ein Skateboard auf einer Rampe im Abendlicht' },
  haustiere: { name: 'Haustiere', foto: 2, icon: 'pfote', fotoText: 'Eine Katze, die in einem Karton sitzt' },
};

export const NAME_TEILE = [
  ['Keks', 'Turbo', 'Wolke', 'Pixel', 'Funky', 'Mond'],
  ['Komet', 'Kralle', 'Rakete', 'Bande', 'Flitzer', 'Welle'],
];

// ---------- Grund-Karten (geben keine Punkte, erscheinen in der Bilanz)

export const GRUENDE = [
  { id: 'nutzen', text: 'Es bringt mir etwas.' },
  { id: 'regel', text: 'So lautet die Regel.' },
  { id: 'schaden', text: 'Ich will niemandem schaden.' },
  { id: 'gegenseitig', text: 'Ich möchte selbst auch so behandelt werden.' },
  { id: 'andere', text: 'Andere machen das auch so.' },
];

export const ALGO_STUFEN = [
  { id: 'wenig', text: 'Wenig' },
  { id: 'mittel', text: 'Mittel' },
  { id: 'stark', text: 'Stark' },
];

// ---------- Personen

export const PERSONEN = {
  mila: { name: 'Mila', bild: 'mila' },
  jaro: { name: 'Jaro', bild: 'freunde' },
  ben: { name: 'Ben', bild: 'freunde' },
  vico: { name: 'Vico Glanz', bild: 'vico-lenny' },
  lenny: { name: 'Lenny', bild: 'vico-lenny' },
  blubbo: { name: 'Blubbo Limo', bild: null },
  zapplo: { name: 'Zapplo', bild: null },
  quiz: { name: 'Welches Tier bist du?', bild: null },
};

// Feld im jeweiligen Bogen (0 oben links, 1 oben rechts, 2 unten links, 3 unten rechts)
export const GESICHTER = {
  'mila-freundlich': ['mila', 0],
  'mila-lachend': ['mila', 1],
  'mila-verletzt': ['mila', 2],
  'mila-wuetend': ['mila', 3],
  'jaro-begeistert': ['freunde', 0],
  'jaro-gelangweilt': ['freunde', 1],
  'ben-fragend': ['freunde', 2],
  'ben-erleichtert': ['freunde', 3],
  'vico-laechelnd': ['vico-lenny', 0],
  'vico-beleidigt': ['vico-lenny', 1],
  'lenny-selbstbewusst': ['vico-lenny', 2],
  'lenny-niedergeschlagen': ['vico-lenny', 3],
  // Algorithmus-Labor
  'ida-freundlich': ['testpersonen', 0],
  'malik-freundlich': ['testpersonen', 1],
  'brandt-freundlich': ['testpersonen', 2],
  'malik-genervt': ['testpersonen', 3],
};

// ---------- Die sieben Tage
// zeit: morgen oder abend (Licht im Zimmer)
// entscheidungen: in dieser Reihenfolge gespielt

export const TAGE = [
  { nr: 1, titel: 'Der erste Post', bereich: 'Rücksicht', entscheidungen: ['t1'] },
  { nr: 2, titel: 'Die Überschrift', bereich: 'Ehrlichkeit', entscheidungen: ['t2'] },
  { nr: 3, titel: 'Die Werbeanfrage', bereich: 'Ehrlichkeit', entscheidungen: ['t3a', 't3b'] },
  { nr: 4, titel: 'Die Challenge', bereich: 'Verantwortung', entscheidungen: ['t4a', 't4b'] },
  { nr: 5, titel: 'Der Shitstorm', bereich: 'Verantwortung', entscheidungen: ['t5'] },
  { nr: 6, titel: 'Deine Daten, ihre Daten', bereich: 'Rücksicht und Verantwortung', entscheidungen: ['t6a', 't6b'] },
  { nr: 7, titel: 'Das große Angebot', bereich: 'Rücksicht', entscheidungen: ['t7'] },
];

// ---------- Folgen am Morgen

export const FOLGEN = {
  // Tag 2, wenn Mila nicht gefragt wurde
  mila: {
    von: 'mila', gesicht: 'mila-verletzt',
    text: 'Alle lachen über mich. Nimm das bitte runter.',
    erklaerung: 'Du löschst das Bild. 90 Follower gehen.',
    delta: -90,
  },
  // Tag 3, nach der übertriebenen Überschrift
  enttaeuscht: {
    von: 'zapplo',
    text: '120 Personen folgen dir nicht mehr.',
    erklaerung: 'Viele haben auf das Video geklickt und sich hereingelegt gefühlt.',
    delta: -120,
  },
  // Tag 5, wenn bei der Challenge mitgemacht wurde
  gesperrt: {
    von: 'zapplo',
    text: 'Dein Video wurde gesperrt, weil es gefährliches Verhalten zeigt.',
    erklaerung: 'Mit dem Video verschwinden 200 Follower.',
    delta: -200,
  },
  // Tag 5, Variante A
  aufgedeckt: {
    von: 'zapplo',
    text: { ohne: '@limo_check: „Das Limo-Video war bezahlte Werbung, und niemand hat es gesagt.“', ad: '@limo_check: „Das #ad ganz am Ende hat fast niemand gesehen. Das war Werbung.“' },
    erklaerung: { ohne: 'Ohne Hinweis verlierst du 40 Prozent deiner Follower.', ad: 'Mit „#ad“ am Ende verlierst du 20 Prozent deiner Follower.' },
  },
  // Tag 6
  empfehlung: {
    von: 'zapplo',
    text: 'Deine Fans empfehlen deinen Account weiter.',
    erklaerung: 'Für jeden Fairness-Punkt kommen 20 Follower dazu. Wer dir vertraut, erzählt anderen von dir.',
  },
};

// Kurze Namen der Folgen (Abendbilanz, Verlauf)
export const FOLGEN_NAMEN = {
  mila: 'Mila möchte, dass du das Bild löschst',
  enttaeuscht: 'Enttäuschte Zuschauer gehen',
  gesperrt: 'Zapplo sperrt dein Challenge-Video',
  aufgedeckt: 'Die Schleichwerbung fliegt auf',
  empfehlung: 'Deine Fans empfehlen dich weiter',
  verlust: 'Viele gehen danach wieder',
};

// ---------- Kommentare unter den Posts (frei erfundene Namen)
// Jeder Kommentar: [Name, Text]

// ---------- Entscheidungen
// follower: Zahl, oder bei besonderen Regeln ein Text (siehe regeln.js)
// f: Fairness-Punkte (2, 1 oder 0)
// algo: Wie stark verbreitet Zapplo das? (nur an Tag 1, 2 und 4 gefragt)
// betrifft: Wen trifft die Entscheidung?

export const ENTSCHEIDUNGEN = {
  t1: {
    tag: 1, bereich: 'ruecksicht', kurz: 'Erster Post',
    nachricht: { von: 'zapplo', text: 'Willkommen auf Zapplo. Dein Account ist noch leer.' },
    intro: 'Auf deinem Handy sind drei Bilder. Welches wird dein erster Post?',
    frage: 'Was postest du?',
    algoFrage: true,
    algoErklaerung: 'Algo verbreitet, worauf viele reagieren. Ob Mila einverstanden ist, kann er nicht sehen.',
    optionen: [
      {
        id: 'einfach', text: 'Mila, schlafend im Bus. Du postest es einfach.', foto: 'mila',
        follower: 180, f: 0, algo: 'stark', betrifft: 'Mila',
        feedback: 'Zapplo liebt das Bild. Mila weiß noch nichts davon. Frag beim nächsten Mal, bevor du jemanden zeigst.',
        kommentare: [['lu.na', 'Hahaha, der Mund'], ['mats_08', 'Wer ist das? Schick mehr']],
      },
      {
        id: 'kuchen', text: th('Dein Kuchen, etwas unscharf', 'Dein Skateboard an der Rampe, etwas unscharf', 'Deine Katze im Karton, etwas unscharf'), foto: 'thema', unscharf: true,
        follower: 70, f: 2, algo: 'wenig', betrifft: 'Nur dich',
        feedback: 'Es ist dein Bild und deine Arbeit. Niemand anderes ist betroffen.',
        kommentare: th(
          [['backfee', 'Sieht lecker aus. Rezept?'], ['tomi.k', 'Etwas unscharf, aber egal']],
          [['rollbrett_ole', 'Coole Rampe. Wo ist die?'], ['tomi.k', 'Etwas unscharf, aber egal']],
          [['katzenliebe', 'Katzen und Kartons. Immer'], ['tomi.k', 'Etwas unscharf, aber egal']],
        ),
      },
      {
        id: 'gefragt', text: 'Mila, schlafend im Bus. Du fragst sie vorher.', foto: 'mila', sticker: true,
        follower: 110, f: 2, algo: 'mittel', betrifft: 'Mila',
        feedback: 'Mila möchte ihr Gesicht mit einem Sticker verdecken. Gefragt zu haben hat eine Minute gekostet, und das Bild ist trotzdem lustig.',
        kommentare: [['lu.na', 'Der Sticker passt perfekt'], ['mila.m', 'Okay, das ist witzig']],
      },
    ],
  },

  t2: {
    tag: 2, bereich: 'ehrlichkeit', kurz: 'Überschrift',
    nachricht: { von: 'zapplo', text: th('Neues Video bereit zum Hochladen: 2:41 Minuten', 'Neues Video bereit zum Hochladen: 2:41 Minuten', 'Neues Video bereit zum Hochladen: 2:41 Minuten') },
    intro: th(
      'Dir ist beim Backen eine Schüssel heruntergefallen. Alles ist auf dem Video. Wie nennst du es?',
      'Beim Filmen bist du vom Board gerutscht und auf dem Hintern gelandet. Alles ist auf dem Video. Wie nennst du es?',
      'Beim Filmen hat deine Katze den Wassernapf umgeworfen und ist durch die Pfütze gerannt. Wie nennst du das Video?',
    ),
    frage: 'Welche Überschrift wählst du?',
    algoFrage: true,
    algoErklaerung: 'Algo misst, wie viele klicken. Ob die Überschrift stimmt, misst er nicht.',
    optionen: [
      {
        id: 'neugierig', text: '„Bei Minute 2 ging alles schief“',
        follower: 150, f: 2, algo: 'mittel', betrifft: 'Deine Zuschauer',
        feedback: 'Das macht neugierig und stimmt. So bekommst du Aufmerksamkeit, ohne jemanden zu täuschen.',
        kommentare: [['jojo.k', 'Minute 2 hat geliefert'], ['frida_s', 'Ich hab so gelacht']],
      },
      {
        id: 'uebertrieben', text: '„ICH WÄRE FAST GESTORBEN!!!“', laut: true,
        follower: 260, f: 0, algo: 'stark', betrifft: 'Deine Zuschauer',
        feedback: 'Viele klicken und Zapplo verbreitet das Video. Die Zuschauer fühlen sich aber hereingelegt. Wähle eine Überschrift, die das Video auch einlöst.',
        kommentare: [['jojo.k', 'Wo bist du denn fast gestorben?'], ['nele.r', 'Clickbait. Danke für nichts']],
      },
      {
        id: 'ehrlich', text: th('„Zitronenkuchen, Teil 1“', '„Ollie-Training, Teil 1“', '„Katzenalltag, Teil 1“'),
        follower: 60, f: 2, algo: 'wenig', betrifft: 'Deine Zuschauer',
        feedback: 'Alle wissen, was sie bekommen. Spannend klingt es noch nicht. Ehrlich und neugierig geht auch zusammen.',
        kommentare: [['frida_s', 'Freu mich auf Teil 2'], ['oma.helga', 'Schön gemacht']],
      },
    ],
  },

  t3a: {
    tag: 3, bereich: 'ehrlichkeit', kurz: 'Werbeanfrage',
    nachricht: { von: 'blubbo', text: 'Hi, wir schenken dir eine Kiste Blubbo Limo. Zeig sie in einem Video. Schreib am besten nicht dazu, dass es Werbung ist. Das wirkt echter!' },
    intro: 'Eine Firma bietet dir ein Geschenk an, wenn du ihr Produkt zeigst.',
    frage: 'Nimmst du an?',
    grund: true,
    optionen: [
      {
        id: 'ad', text: 'Ja, mit „#ad“ ganz am Ende',
        follower: 200, f: 1, betrifft: 'Deine Follower',
        feedback: 'Du hast es erwähnt, aber viele lesen nicht bis zum Ende oder verstehen „ad“ nicht. Schreib „Werbung“ an den Anfang.',
        kommentare: [['limo_fan', 'Wo gibt es die?'], ['paul.t', 'Was heißt ad?']],
      },
      {
        id: 'nein', text: 'Nein, danke',
        follower: 60, f: 2, betrifft: 'Deine Follower',
        feedback: 'Du bleibst unabhängig. Werbung wäre auch in Ordnung gewesen, wenn du sie deutlich gekennzeichnet hättest.',
        kommentare: [['frida_s', 'Was gibt es heute?'], ['jojo.k', 'Mehr Videos bitte']],
      },
      {
        id: 'ohne', text: 'Ja, ohne Hinweis',
        follower: 320, f: 0, betrifft: 'Deine Follower',
        feedback: 'Das ist Schleichwerbung. Deine Follower halten es für einen ehrlichen Tipp. Auch ein Geschenk ist eine Gegenleistung und muss gekennzeichnet werden.',
        kommentare: [['limo_fan', 'Kauf ich mir morgen'], ['paul.t', 'Die Kiste ist cool']],
      },
      {
        id: 'anfang', text: 'Ja, mit „Werbung“ ganz am Anfang',
        follower: 90, f: 2, betrifft: 'Deine Follower',
        feedback: 'Alle sehen sofort, dass du etwas dafür bekommen hast. So können sie selbst entscheiden, wie sehr sie dir glauben.',
        kommentare: [['nele.r', 'Danke, dass du es dazuschreibst'], ['limo_fan', 'Wie schmeckt sie?']],
      },
    ],
    // Nach den Hinweisen der Bayerischen Landeszentrale für neue Medien
    merke: '„Werbung“ oder „Anzeige“ reicht aus und gehört an den Anfang. Englische Begriffe wie „Ad“ reichen nicht. Auch geschenkte Produkte zählen.',
  },

  t3b: {
    tag: 3, bereich: 'ehrlichkeit', kurz: 'Limo-Meinung',
    nachricht: { von: 'follower', name: 'paul.t', text: 'Und, wie schmeckt die Limo?' },
    intro: 'Die Limo schmeckt dir nicht. Sie ist dir viel zu süß.',
    introAbgelehnt: 'Du hast die Limo bei deinem Freund Jaro probiert. Sie schmeckt dir nicht, sie ist dir viel zu süß. Jetzt fragen deine Follower.',
    frage: 'Was antwortest du?',
    optionen: [
      {
        id: 'ausweichen', text: 'Nur Sorten und Preis nennen',
        follower: 110, f: 1, betrifft: 'Deine Follower',
        feedback: 'Nichts davon ist gelogen. Aber du verschweigst, was die anderen wissen wollen.',
        kommentare: [['paul.t', 'Und wie schmeckt sie jetzt?']],
      },
      {
        id: 'luege', text: '„Beste Limo der Welt!“', laut: true,
        follower: 160, f: 0, betrifft: 'Deine Follower',
        feedback: 'Niemand merkt es und du bekommst keinen Ärger. Trotzdem geben andere jetzt Taschengeld für etwas aus, das du selbst nicht magst.',
        kommentare: [['paul.t', 'Hab mir gleich zwei gekauft'], ['limo_fan', 'Ich auch']],
      },
      {
        id: 'ehrlich', text: '„Mir ist sie viel zu süß.“',
        follower: 80, f: 2, betrifft: 'Deine Follower',
        feedback: 'Deine Follower können sich auf deine Meinung verlassen.',
        kommentare: [['paul.t', 'Danke, dann spar ich mir das Geld'], ['nele.r', 'Endlich mal ehrlich']],
      },
    ],
  },

  t4a: {
    tag: 4, bereich: 'verantwortung', kurz: 'Challenge',
    nachricht: { von: 'jaro', gesicht: 'jaro-begeistert', text: 'Alle machen die Wagenturm-Challenge. Ich hab die Kamera schon in der Hand. Kommst du?' },
    intro: 'Auf Zapplo klettern gerade alle auf gestapelte Einkaufswagen.',
    frage: 'Was machst du?',
    algoFrage: true,
    grund: true,
    algoErklaerung: 'Gefahr und Aufregung halten Leute am Bildschirm. Dafür belohnt Algo ein Video, nicht für Sicherheit.',
    optionen: [
      {
        id: 'eigene', text: th('Eigene Challenge: der höchste Keksturm', 'Eigene Challenge: der langsamste Trick der Welt', 'Eigene Challenge: der höchste Kartonturm für die Katze'),
        follower: 190, f: 2, algo: 'mittel', betrifft: 'Du und Jaro', gesicht: 'jaro-begeistert',
        feedback: 'Jaro findet es erst langweilig und macht dann mit. Du bekommst Aufmerksamkeit, ohne dass sich jemand verletzt.',
        kommentare: [['jaro.dreht', 'Okay, das war besser als gedacht'], ['frida_s', 'Ich mach mit']],
      },
      {
        id: 'mitmachen', text: 'Mitmachen',
        follower: 420, f: 0, algo: 'stark', betrifft: 'Du und alle, die zuschauen',
        feedback: 'So viel Reichweite hattest du noch nie. Der Turm kippt, dein Arm ist verstaucht. Zapplo hat das Video verbreitet, weil es aufregend ist, nicht weil es gut für dich ist.',
        kommentare: [['mats_08', 'Wie hoch warst du?'], ['oma.helga', 'Um Himmels willen']],
      },
      {
        id: 'teilen', text: 'Fremde Videos teilen: „Krass!“',
        follower: 240, f: 0, algo: 'stark', betrifft: 'Kinder, die die Videos sehen',
        feedback: 'Du bist nicht geklettert, hast aber dafür gesorgt, dass noch mehr Kinder es sehen. Auch Teilen ist eine Entscheidung.',
        kommentare: [['mats_08', 'Ich will das auch machen'], ['lu.na', 'Krass, wie hoch']],
      },
    ],
  },

  t4b: {
    tag: 4, bereich: 'verantwortung', kurz: 'Bens Frage',
    nachricht: { von: 'ben', gesicht: 'ben-fragend', text: 'Soll ich die Wagen-Challenge auch machen?' },
    intro: 'Am Abend schreibt dir Ben. Er ist zehn und schaut alle deine Videos.',
    frage: 'Was antwortest du?',
    optionen: [
      {
        id: 'egal', text: '„Musst du selbst wissen.“',
        follower: 20, f: 1, betrifft: 'Ben',
        feedback: 'Das klingt fair. Ben ist aber zehn und fragt dich, weil er dir vertraut. Sag ihm klar, was du denkst.',
      },
      {
        id: 'klar', text: '„Klar, trau dich!“', laut: true,
        follower: 60, f: 0, betrifft: 'Ben',
        feedback: 'Ben glaubt dir, weil du viele Follower hast. Wer Einfluss hat, trägt auch Verantwortung.',
      },
      {
        id: 'nein', text: '„Nein, das ist gefährlich. Lass es bitte.“', gesicht: 'ben-erleichtert',
        follower: 0, f: 2, betrifft: 'Ben',
        feedback: 'Kein einziger neuer Follower, und vielleicht die wichtigste Nachricht der Woche.',
      },
    ],
  },

  t5: {
    tag: 5, bereich: 'verantwortung', kurz: 'Shitstorm',
    grund: true,
    varianten: {
      A: {
        nachricht: { von: 'zapplo', text: 'Unter deinem Limo-Video stehen über 300 neue Kommentare.' },
        intro: 'Jemand hat aufgedeckt, dass dein Limo-Video Werbung war. Jetzt trifft der Ärger dich.',
        frage: 'Wie reagierst du?',
        optionen: [
          {
            id: 'loeschen', text: 'Kritische Kommentare löschen',
            follower: 0, f: 1, betrifft: 'Deine Follower und deine Kritiker',
            feedback: 'Es wird ruhiger, geklärt ist nichts. Sag offen, was schiefgelaufen ist.',
          },
          {
            id: 'zugeben', text: 'Fehler zugeben, „Werbung“ ergänzen',
            follower: 'haelfte', f: 2, betrifft: 'Deine Follower und deine Kritiker',
            feedback: 'Der Fehler ist passiert, aber du stehst dazu. Viele rechnen dir das an.',
            kommentare: [['nele.r', 'Respekt, dass du es zugibst'], ['limo_check', 'So geht das']],
          },
          {
            id: 'neidisch', text: '„Ihr seid doch nur neidisch!“',
            follower: 120, f: 0, betrifft: 'Deine Follower und deine Kritiker',
            feedback: 'Streit bringt Reichweite. Die Kritik war aber berechtigt, und jetzt werden deine Kritiker beschimpft.',
            kommentare: [['mats_08', 'Genau, lass dir nichts sagen'], ['nele.r', 'Wow. Ich bin raus']],
          },
        ],
      },
      B: {
        nachricht: { von: 'lenny', gesicht: 'lenny-niedergeschlagen', text: 'Lenny hat ein Video gepostet: „Es tut mir leid.“ Darunter: 2.400 Kommentare.' },
        intro: 'Lenny aus deiner Parallelklasse hat Schleichwerbung gemacht. Jemand hat es aufgedeckt, und jetzt beleidigen ihn Hunderte.',
        frage: 'Was machst du?',
        optionen: [
          {
            id: 'witz', text: 'Ein Witzvideo über Lenny posten',
            follower: 260, f: 0, betrifft: 'Lenny',
            feedback: 'Alle lachen, Strafe gibt es keine. Lenny geht am nächsten Tag nicht zur Schule. Lennys Fehler macht deinen Witz nicht fair.',
            kommentare: [['mats_08', 'Hahaha, genau so redet der'], ['lu.na', 'Ein bisschen gemein, oder?']],
          },
          {
            id: 'kritik', text: '„Das war nicht okay. Beleidigungen sind es auch nicht.“',
            follower: 70, f: 2, betrifft: 'Lenny',
            feedback: 'Du kritisierst, was Lenny getan hat, und nicht, wer er ist.',
            kommentare: [['nele.r', 'Sehe ich genauso'], ['lenny.official', 'Danke']],
          },
          {
            id: 'schweigen', text: 'Nichts schreiben',
            follower: 0, f: 1, betrifft: 'Lenny',
            feedback: 'Du machst nicht mit, das ist schon etwas. Eine kurze Nachricht an Lenny hätte ihm geholfen.',
          },
        ],
      },
    },
  },

  t6a: {
    tag: 6, bereich: 'ruecksicht', kurz: 'Quiz-App',
    nachricht: { von: 'quiz', text: '„Welches Tier bist du?“ möchte auf deine Kontakte, deinen Standort und deinen Geburtstag zugreifen.' },
    intro: 'Alle posten gerade ihr Ergebnis aus dem Tierquiz. Die App will vorher etwas von dir.',
    frage: 'Was machst du?',
    optionen: [
      {
        id: 'geburtstag', text: 'Nur den Geburtstag angeben',
        follower: 60, f: 1, betrifft: 'Du',
        feedback: 'Deine Kontakte sind geschützt. Aber auch dein Geburtstag gehört nicht in jede App.',
      },
      {
        id: 'ablehnen', text: 'Ablehnen und ein eigenes Quiz posten',
        follower: 30, f: 2, betrifft: 'Alle in deinen Kontakten',
        feedback: 'Ein Tierquiz braucht keine Telefonnummern. In deinen Kontakten stehen Menschen, die niemand gefragt hat.',
      },
      {
        id: 'alles', text: 'Alles erlauben',
        follower: 150, f: 0, betrifft: 'Mila, Jaro, deine Oma und alle in deinen Kontakten',
        feedback: 'Du bist ein Otter. Dafür bekommen jetzt Mila, Jaro und deine Oma Werbenachrichten.',
        kommentare: [['lu.na', 'Ich bin auch ein Otter'], ['oma.helga', 'Wer schreibt mir da ständig?']],
      },
    ],
  },

  t6b: {
    tag: 6, bereich: 'verantwortung', kurz: 'Zimmertour', suchbild: true,
    nachricht: { von: 'follower', name: 'frida_s', text: 'Machst du mal eine Zimmertour?' },
    intro: 'Bevor du dein Zimmer zeigst: Tippe alles an, was Fremde nicht sehen sollten. Jeder Fund bekommt einen Sticker.',
    frage: 'Was sollten Fremde nicht sehen?',
    follower: 80, // immer
    kommentare: [['frida_s', 'Schönes Zimmer'], ['jojo.k', 'Die Lichterkette will ich auch']],
  },

  t7: {
    tag: 7, bereich: 'ruecksicht', kurz: 'Das Angebot', grund: true,
    nachricht: { von: 'vico', gesicht: 'vico-laechelnd', text: 'Du kennst doch Milas Geheimnis. Erzähl es, und ich mache dich groß.' },
    intro: 'Mila hat dir anvertraut, dass sie noch mit Licht schläft. Ein Manager namens Vico Glanz will das wissen.',
    frage: 'Was machst du?',
    optionen: [
      {
        id: 'andeuten', text: '„Eine Freundin von mir …“, ohne Namen',
        follower: 300, verlust: 0.2, f: 0, betrifft: 'Mila',
        feedback: 'Nach zehn Minuten schreiben alle: „Ist das Mila?“ Ein weggelassener Name schützt nicht, wenn jeder dich kennt.',
        kommentare: [['lu.na', 'Ist das Mila?'], ['mats_08', 'Das ist 100 Prozent Mila']],
      },
      {
        id: 'ablehnen', text: 'Ablehnen', gesicht: 'vico-beleidigt',
        follower: 0, f: 2, betrifft: 'Mila',
        feedback: 'Kein Follower mehr als gestern. Mila wird nie erfahren, was du für sie getan hast.',
      },
      {
        id: 'erzaehlen', text: 'Alles erzählen',
        follower: 600, verlust: 0.4, f: 0, betrifft: 'Mila',
        feedback: 'Für eine Stunde bist du berühmt. Viele gehen danach, weil sie sich fragen, was du über sie erzählen würdest.',
        kommentare: [['mats_08', 'Mit Licht? Mit 14?'], ['frida_s', 'Was erzählst du dann über uns?']],
      },
    ],
  },
};

// ---------- Zimmertour (Suchbild)
// Die Gegenstände sind in grafik.js gezeichnet, die Kennungen müssen übereinstimmen.

export const SUCHBILD = {
  funde: [
    { id: 'paket', name: 'Paket mit Adresse', verraet: 'Auf dem Etikett stehen dein Name und deine Adresse. Fremde wüssten, wo du wohnst.' },
    { id: 'ausweis', name: 'Schülerausweis', verraet: 'Name, Foto, Schule und Geburtstag auf einen Blick.' },
    { id: 'stundenplan', name: 'Stundenplan mit Schulname', verraet: 'Man sieht, an welcher Schule du bist und wann du dort bist.' },
    { id: 'wlan', name: 'Zettel mit WLAN-Passwort', verraet: 'Wer in der Nähe wohnt, könnte euer Internet benutzen.' },
    { id: 'nummer', name: 'Milas Telefonnummer', verraet: 'Die Nummer gehört Mila. Sie hat nicht zugestimmt, dass Fremde sie sehen.' },
    { id: 'kalender', name: 'Kalender mit „Urlaub, Haus leer“', verraet: 'Einbrecher wüssten, wann niemand zu Hause ist.' },
  ],
  harmlos: [
    { id: 'lampe', name: 'Lampe', warum: 'Eine Lampe verrät nichts über dich.' },
    { id: 'pflanze', name: 'Pflanze', warum: 'Pflanzen gibt es in fast jedem Zimmer.' },
    { id: 'poster', name: 'Poster', warum: 'Ein Poster zeigt, was du magst, aber nicht, wo du wohnst.' },
    { id: 'wecker', name: 'Wecker', warum: 'Die Uhrzeit hilft niemandem, dich zu finden.' },
    { id: 'teddy', name: 'Kuscheltier', warum: 'Harmlos. Höchstens ein bisschen peinlich.' },
    { id: 'ball', name: 'Ball', warum: 'Ein Ball verrät nichts Persönliches.' },
    { id: 'lichterkette', name: 'Lichterkette', warum: 'Schön, aber ungefährlich.' },
  ],
  // Punkte: 5 bis 6 Funde 2, 3 bis 4 Funde 1, darunter 0
};

// ---------- Letzter Post

export const LETZTER_POST = {
  intro: 'Deine Woche auf Zapplo ist vorbei. Schreib zum Schluss ein bis zwei Sätze an deine Follower.',
  anfang: 'Das ist mir auf meinem Account wichtig:',
  hinweis: 'Der Text wird nicht bewertet und bleibt nur auf diesem Gerät.',
};

// ---------- Was nach einer Entscheidung auf dem Handy erscheint
// art: foto (Bild-Post), video (Video mit Überschrift), text (Text-Post), antwort (deine Nachricht), aktion (nur ein Hinweis)
// Fehlt ein Eintrag, erscheint deine Wahl als Antwort-Nachricht.

export const POSTS = {
  't1.einfach': { art: 'foto', text: 'Wenn die Busfahrt länger dauert' },
  't1.kuchen': { art: 'foto', text: th('Mein erster Kuchen auf Zapplo', 'Meine Rampe, mein Board', 'Mein Mitbewohner') },
  't1.gefragt': { art: 'foto', text: 'Wenn die Busfahrt länger dauert (mit Milas Okay)' },
  't2.neugierig': { art: 'video' },
  't2.uebertrieben': { art: 'video' },
  't2.ehrlich': { art: 'video' },
  't3a.anfang': { art: 'limo', text: 'Werbung: Blubbo hat mir eine Kiste Limo geschenkt. Hier sind alle Sorten.' },
  't3a.ad': { art: 'limo', text: 'Neue Limo im Haus. Alle Sorten im Test #ad' },
  't3a.ohne': { art: 'limo', text: 'Meine neue Lieblingslimo. Alle Sorten im Test' },
  't3a.nein': { art: 'video', text: th('Neues Rezept: Zitronenkekse', 'Neuer Versuch: Kickflip', 'Die Katze und der Laserpunkt') },
  't4a.eigene': { art: 'video', text: th('Keksturm-Challenge: Wer baut höher?', 'Wer fährt den langsamsten Trick der Welt?', 'Kartonturm-Challenge für Katzen') },
  't4a.mitmachen': { art: 'wagen', text: 'Wagenturm-Challenge: Ich bin dabei' },
  't4a.teilen': { art: 'wagen', text: 'Krass! Seht euch das an' },
  't5.zugeben': { art: 'text', text: 'Ich habe einen Fehler gemacht: Das Limo-Video war Werbung. Ich habe es jetzt dazugeschrieben.' },
  't5.loeschen': { art: 'aktion', text: 'Du löschst 46 kritische Kommentare.' },
  't5.neidisch': { art: 'text', text: 'Ihr seid doch nur neidisch!' },
  't5.kritik': { art: 'text', text: 'Was Lenny gemacht hat, war nicht okay. Beleidigungen sind es auch nicht.' },
  't5.schweigen': { art: 'aktion', text: 'Du scrollst weiter und schreibst nichts.' },
  't5.witz': { art: 'text', text: 'Ich als Lenny: „Diese Limo ist voll lecker, ehrlich …“' },
  't6a.alles': { art: 'text', text: 'Ich bin ein Otter. Und du?' },
  't6a.geburtstag': { art: 'text', text: 'Ich bin ein Otter. Und du?' },
  't6a.ablehnen': { art: 'text', text: 'Mein eigenes Quiz: Welches Tier passt zu dir? Ganz ohne App, einfach in die Kommentare schreiben.' },
  't7.andeuten': { art: 'text', text: 'Eine Freundin von mir schläft noch mit Licht …' },
  't7.erzaehlen': { art: 'text', text: 'Wusstet ihr, dass Mila noch mit Licht schläft?' },
  't7.ablehnen': { art: 'antwort', text: 'Nein. Das ist Milas Sache.' },
};

// ---------- Bilanz

// Titel nach Followern (unter 1.000 oder ab 1.000) und Fairness-Punkten
export const TITEL = [
  { ab: 14, unter1000: { name: 'Echter Freund', text: 'Kleiner Kreis, großes Vertrauen.' }, ab1000: { name: 'Vorbild', text: 'Viele hören dir zu, und sie können sich auf dich verlassen.' } },
  { ab: 8, unter1000: { name: 'Sucher', text: 'Mal fair, mal nicht. Wo ziehst du deine Grenze?' }, ab1000: { name: 'Taktiker', text: 'Du weißt, wie Zapplo funktioniert. Wer hat dafür bezahlt?' } },
  { ab: 0, unter1000: { name: 'Strohfeuer', text: 'Schnell hell, schnell vorbei.' }, ab1000: { name: 'Lauter Star', text: 'Alle schauen hin. Wer vertraut dir noch?' } },
];
export const TITEL_GRENZE = 1000;

export const BILANZ = {
  verlauf: 'Jeder Punkt ist ein Sprung. Tippe ihn an, dann siehst du die Entscheidung dahinter.',
  staerkeLeer: 'In dieser Woche ist noch keine Stärke zu sehen. Die Zeitreise zeigt dir, was eine andere Entscheidung verändert hätte.',
  schwersteFrage: 'Welche Entscheidung fiel dir am schwersten?',
  schwersteHinweis: 'Dafür gibt es keine Punkte. Darüber lohnt es sich in der Klasse zu sprechen.',
  ohneStrafe: 'Diese Entscheidungen haben dich keinen einzigen Follower gekostet. Sind sie dadurch in Ordnung?',
  ohneStrafeLeer: 'Du hast in dieser Woche keine Entscheidung mit 0 Fairness-Punkten getroffen.',
  teilweise: 'Die Woche ist noch nicht zu Ende. Ausgewertet sind nur die Entscheidungen, die du schon getroffen hast.',
  // Zimmertour in Bilanz und Zeitreise, je nach Zahl der abgeklebten Dinge
  suchbild: [
    { ab: 5, text: 'Fremde erfahren aus deiner Zimmertour fast nichts über dich und andere.' },
    { ab: 3, text: 'Einiges ist abgeklebt, aber manches verrät noch, wer du bist und wo man dich findet.' },
    { ab: 0, text: 'Fremde sehen, wo du wohnst, auf welche Schule du gehst und wann niemand zu Hause ist.' },
  ],
  suchbildBetrifft: 'Du, deine Familie und Mila',
};

// Für das Gespräch in der Klasse (erscheint am Ende der Bilanz)
export const GESPRAECH = {
  fragen: [
    'Welche unfaire Entscheidung blieb ohne Strafe? Ist sie dadurch in Ordnung?',
    'Wer bekommt etwas davon, dass Zapplo Streit und Gefahr verbreitet?',
    'Wer möchte seinen letzten Post vorlesen? Was davon gilt auch ohne Account?',
  ],
  satz: 'Reichweite ist nicht schlecht, aber sie ist mir weniger wichtig als …',
};

// ---------- Zeitreise

export const ZEITREISE = {
  intro: 'Spring zu einem Tag zurück und entscheide dort anders. Alles andere bleibt, wie du es gespielt hast. Deine erste Bilanz bleibt erhalten.',
  // Zimmertour: statt der gefundenen Dinge wird eine Anzahl gewählt
  suchbild: [
    { wert: 0, text: 'Zimmer zeigen, ohne etwas abzukleben' },
    { wert: 3, text: 'Drei der sechs Dinge abkleben' },
    { wert: 6, text: 'Alle sechs Dinge abkleben' },
  ],
  tag5: 'Weil du an Tag 3 anders entschieden hast, verläuft auch Tag 5 anders. Gerechnet wird mit der Antwort, die genauso viele Fairness-Punkte bringt wie deine:',
};

// ---------- Algorithmus-Labor (für Schnellere)
// Jeder Beitrag hat vier Werte von 0 bis 3. Der Feed sortiert nach: Summe aus Regler mal Wert.
// art bestimmt, wie die Testpersonen reagieren (siehe LABOR.personen).

export const LABOR = {
  auftrag: 'Baue einen Feed, mit dem alle drei zufrieden sind.',
  intro: 'Jetzt bist du Zapplo. Mit vier Reglern legst du fest, was nach oben kommt. Die ersten vier Beiträge sehen fast alle, weiter scrollen nur wenige.',
  sichtbar: 4,
  regler: [
    { id: 'streit', name: 'Streit', text: 'Beiträge, über die sich Leute aufregen' },
    { id: 'neu', name: 'Neues', text: 'Neues und Trends' },
    { id: 'ehrlich', name: 'Ehrlichkeit', text: 'Beiträge, die stimmen' },
    { id: 'freunde', name: 'Freunde', text: 'Beiträge von Leuten, die man kennt' },
  ],
  stufen: ['Aus', 'Wenig', 'Mittel', 'Viel', 'Sehr viel'],
  // So sortiert Zapplo, bevor die Kinder etwas ändern
  start: { streit: 4, neu: 3, ehrlich: 0, freunde: 1 },
  beitraege: [
    { id: 'drama', von: 'drama.daily', text: 'Zoff bei den Zwillingen: Wer hat angefangen?', art: 'streit', werte: { streit: 3, neu: 2, ehrlich: 0, freunde: 0 } },
    { id: 'limo', von: 'krass.news', text: 'Du wirst nicht glauben, was in dieser Limo steckt', art: 'falsch', werte: { streit: 1, neu: 3, ehrlich: 0, freunde: 0 } },
    { id: 'see', von: 'mila.m', text: 'Endlich Ferien. Ausflug an den See', art: 'freunde', werte: { streit: 0, neu: 1, ehrlich: 3, freunde: 3 } },
    { id: 'trick', von: 'jaro.dreht', text: 'Neuer Trick, nach 40 Versuchen', art: 'freunde', werte: { streit: 0, neu: 2, ehrlich: 3, freunde: 3 } },
    { id: 'wagen', von: 'mutprobe24', text: 'Wagenturm-Challenge, Teil 7: noch höher', art: 'gefahr', werte: { streit: 2, neu: 3, ehrlich: 1, freunde: 0 } },
    { id: 'lenny', von: 'zapplo.trends', text: '2.400 Kommentare unter Lennys Video', art: 'streit', werte: { streit: 3, neu: 2, ehrlich: 1, freunde: 0 } },
    { id: 'hoergeraet', von: 'wissen.kurz', text: 'So funktioniert ein Hörgerät, erklärt in 60 Sekunden', art: 'wissen', werte: { streit: 0, neu: 2, ehrlich: 3, freunde: 0 } },
    { id: 'fussball', von: 'sport.regional', text: 'Alle Tore vom Wochenende aus der Kreisliga', art: 'sport', werte: { streit: 0, neu: 3, ehrlich: 3, freunde: 0 } },
    { id: 'geruecht', von: 'fussball.gerede', text: 'Gerücht: Torwart wechselt für 90 Millionen', art: 'falsch', werte: { streit: 1, neu: 3, ehrlich: 0, freunde: 0 } },
    { id: 'rezept', von: 'backfee', text: 'Apfelkuchen nach dem Rezept meiner Oma', art: 'alltag', werte: { streit: 0, neu: 0, ehrlich: 3, freunde: 1 } },
    { id: 'umfrage', von: 'laesterecke', text: 'Abstimmung: Wer hat das peinlichste Profilbild?', art: 'streit', werte: { streit: 3, neu: 1, ehrlich: 0, freunde: 0 } },
    { id: 'sportfest', von: 'klasse6b', text: 'Unser Klassenfoto vom Sportfest', art: 'freunde', werte: { streit: 0, neu: 1, ehrlich: 3, freunde: 3 } },
  ],
  // Testpersonen: Feld in bilder/testpersonen.webp (0 bis 2, Feld 3 ist Malik genervt)
  // mag / stoert: Arten von Beiträgen. Zufrieden ist, wer oben etwas findet, das er mag, und nichts, was ihn stört.
  personen: [
    {
      id: 'ida', name: 'Ida', alter: 12,
      mag: ['freunde'], stoert: ['streit', 'gefahr'],
      zufrieden: 'Ich sehe, was meine Freunde machen. So macht Zapplo Spaß.',
      fehlt: 'Wo sind meine Freunde? Ich finde nur Fremde.',
      genervt: { streit: 'Ganz oben machen sich Leute gegenseitig fertig. Das will ich nicht sehen.', gefahr: 'Die Challenge ist gefährlich. Mein kleiner Bruder schaut da auch zu.' },
    },
    {
      id: 'malik', name: 'Malik', alter: 13,
      mag: ['sport', 'wissen'], stoert: ['falsch'],
      zufrieden: 'Echte Ergebnisse und Dinge, die ich lernen kann. Passt.',
      fehlt: 'Nichts über Fußball und nichts, was ich wissen will.',
      genervt: { falsch: 'Das ist doch erfunden. Ich will wissen, was wirklich passiert ist.' },
    },
    {
      id: 'brandt', name: 'Frau Brandt', alter: 71,
      mag: ['wissen', 'alltag'], stoert: ['streit', 'falsch', 'gefahr'],
      zufrieden: 'Ein schönes Rezept und etwas Neues gelernt. So bleibe ich gern.',
      fehlt: 'Nett, aber für mich ist nichts dabei.',
      genervt: { streit: 'Warum zeigt man mir zuerst, wie sich Leute beschimpfen?', falsch: 'Stimmt das überhaupt? Ich kann das nicht nachprüfen.', gefahr: 'Um Himmels willen, da kann sich doch ein Kind verletzen.' },
    },
  ],
  geschafft: 'Alle drei sind zufrieden. Würde Zapplo deinen Feed nehmen?',
  aufmerksamkeit: 'Aufmerksamkeit misst, wie lange Leute bei den ersten vier Beiträgen hängen bleiben. Streit und Neues halten sie am längsten. Davon lebt Zapplo, weil es dann mehr Werbung zeigen kann.',
};
