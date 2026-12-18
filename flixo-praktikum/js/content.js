// Alle Texte des Spiels. Wer etwas ändern will, ändert es hier.
// Danach prüft `node tools/check.mjs`, ob alles noch zusammenpasst.

export const HERO = {
  kicker: 'MBI · Klasse 7 und 8 · Social Media',
  title: 'Dein Praktikum bei Flixo',
  lead: 'Flixo ist eine neue Social-Media-App, und du fängst heute dort an. In fünf Abteilungen baust du die App, steuerst den Feed, prüfst Werbung und findest heraus, wie Flixo Geld verdient.',
};

// Die Personen im Spiel. Bilder liegen in bilder/, siehe BILDER.md
export const PEOPLE = {
  ada: { name: 'Ada', role: 'Teamleitung', bild: 'ada.png' },
  mia: { name: 'Mia', role: '13 Jahre', bild: 'mia.png' },
  noah: { name: 'Noah', role: '13 Jahre', bild: 'noah.png' },
  jonas: { name: 'Jonas', role: '13 Jahre', bild: 'jonas.png' },
};

// ---------------------------------------------------------------- Abteilung 1

export const FEATURES = [
  { id: 'profil', icon: 'user', title: 'Eigene Profile', text: 'Jede Person hat eine Seite mit Name und Bild', need: true, why: 'Ohne Profile weiß niemand, wer etwas gepostet hat.' },
  { id: 'upload', icon: 'upload', title: 'Alle dürfen hochladen', text: 'Fotos, Videos und Texte von allen', need: true, why: 'Ohne Hochladen gibt es keine Inhalte. Bei Social Media machen die Nutzer die Inhalte selbst.' },
  { id: 'folgen', icon: 'users', title: 'Folgen und Freunde', text: 'Accounts miteinander verbinden', need: true, why: 'Ohne Folgen bleibt jede Person allein. Es fehlt die Vernetzung.' },
  { id: 'like', icon: 'heart', title: 'Liken und kommentieren', text: 'Auf Beiträge reagieren', need: true, why: 'Ohne Likes und Kommentare kann niemand reagieren. Es fehlt die Interaktion.' },
  { id: 'redaktion', icon: 'newspaper', title: 'Nur die Redaktion postet', text: 'Profis machen alle Inhalte', need: false, why: '„Nur die Redaktion postet“ passt nicht. Dann wäre Flixo eine Zeitung, kein soziales Netzwerk.' },
  { id: 'sendezeit', icon: 'tv', title: 'Feste Sendezeiten', text: 'Neue Inhalte nur um 18 Uhr', need: false, why: '„Feste Sendezeiten“ gibt es beim Fernsehen. Bei Social Media postet und schaut man, wann man will.' },
  { id: 'allein', icon: 'eyeOff', title: 'Kein Kontakt untereinander', text: 'Nutzer sehen sich gegenseitig nicht', need: false, why: '„Kein Kontakt untereinander“ widerspricht dem Grundgedanken von Social Media.' },
];

// ---------------------------------------------------------------- Abteilung 2

export const TOPICS = {
  tiere: { name: 'Tiere', icon: 'paw', bild: 'feed-tiere.png' },
  musik: { name: 'Musik', icon: 'music', bild: 'feed-musik.png' },
  gaming: { name: 'Gaming', icon: 'gamepad', bild: 'feed-gaming.png' },
  fussball: { name: 'Fußball', icon: 'ball', bild: 'feed-fussball.png' },
  kochen: { name: 'Kochen', icon: 'utensils', bild: 'feed-kochen.png' },
  wissen: { name: 'Wissen', icon: 'bulb', bild: 'feed-wissen.png' },
  info: { name: 'Schul-Info', icon: 'megaphone', bild: 'feed-schulinfo.png' },
};

// Je Thema ein Video pro Tag
export const FEED_TITLES = {
  tiere: ['Katze fällt vom Sofa', 'Hund lernt Skateboard', 'Baby-Ziegen auf dem Trampolin', 'Papagei singt mit'],
  musik: ['Neuer Song, live im Proberaum', 'Gitarren-Cover in 60 Sekunden', 'Beat aus Küchengeräuschen', 'Chor im Treppenhaus'],
  gaming: ['Speedrun-Rekord geknackt', 'Die besten Fails der Woche', 'Geheimer Level gefunden', 'Das neue Update erklärt'],
  fussball: ['Traumtor aus 40 Metern', 'Trick zum Nachmachen', 'Torwart hält drei Elfer', 'Jubel in der Kabine'],
  kochen: ['Pizza in zehn Minuten', 'Pfannkuchen-Turm', 'Was passiert bei 300 Grad?', 'Snack für die Schule'],
  wissen: ['Warum ist der Himmel blau?', 'So entsteht ein Blitz', 'Wie tief ist das Meer?', 'Was Ameisen tragen können'],
};
export const FEED_INFO = 'Schulfest am Freitag fällt aus, bitte weitersagen';
export const FEED_DAYS = 4;
// Was Flixo am Anfang über Mia denkt (0 bis 1)
export const MIA_START = { tiere: 0.55, musik: 0.4, gaming: 0.3, fussball: 0.2, kochen: 0.25, wissen: 0.3, info: 0.15 };

// ---------------------------------------------------------------- Abteilung 4

export const MOMENTS = [
  { id: 'm1', time: '7:02', text: 'Verschlafen, die Haare stehen ab', bild: 'noah-1.png', nice: false },
  { id: 'm2', time: '9:30', text: 'Mathe-Test zurück, eine 4', bild: 'noah-2.png', nice: false },
  { id: 'm3', time: '13:15', text: 'Korb von der Mittellinie, beim 23. Versuch', bild: 'noah-3.png', nice: true },
  { id: 'm4', time: '17:00', text: 'Pizza mit Freunden', bild: 'noah-4.png', nice: true },
  { id: 'm5', time: '18:40', text: 'Streit mit der Schwester', bild: 'noah-5.png', nice: false },
  { id: 'm6', time: '20:10', text: 'Sonnenuntergang, Foto mit Filter', bild: 'noah-6.png', nice: true },
  { id: 'm7', time: '21:00', text: 'Zwei Stunden Serie auf dem Sofa', bild: 'noah-7.png', nice: false },
];
export const COMMENTS_NICE = ['Dein Leben ist so perfekt', 'Wieso hab ich nie so einen Tag', 'Krass, du kannst echt alles'];
export const COMMENTS_REAL = ['Haha, kenn ich', 'Endlich mal ehrlich', 'Viel Glück beim nächsten Mathe-Test'];

// ---------------------------------------------------------------- Abteilung 5

export const INFLUENCER = {
  kim: { handle: '@kimkocht', follower: '82.000 Follower', initial: 'K' },
  max: { handle: '@maxmoves', follower: '310.000 Follower', initial: 'M' },
  lia: { handle: '@lia.malt', follower: '45.000 Follower', initial: 'L' },
  ben: { handle: '@benplays', follower: '1,2 Mio. Follower', initial: 'B' },
  ela: { handle: '@ela.draussen', follower: '67.000 Follower', initial: 'E' },
  tom: { handle: '@tomdunkt', follower: '150.000 Follower', initial: 'T' },
};

export const PROTOCOL = [
  { icon: 'play', text: '3 Sneaker-Videos bis zum Ende angeschaut' },
  { icon: 'search', text: 'Gesucht: „Sneaker Größe 41“' },
  { icon: 'pin', text: 'Standort eingeschaltet: Erfurt' },
  { icon: 'heart', text: 'Basketball-Clip geliked' },
  { icon: 'moon', text: 'Jeden Tag bis nach 23 Uhr online' },
];

export const TAGS = [
  { text: 'Mag Sneaker', ok: true },
  { text: 'Schuhgröße 41', ok: true },
  { text: 'Wohnt in Erfurt', ok: true },
  { text: 'Ist abends lange wach', ok: true },
  { text: 'Interessiert sich für Basketball', ok: true },
  { text: 'Hat einen Hund', ok: false },
  { text: 'Lieblingsfarbe Blau', ok: false },
  { text: 'Spielt Klavier', ok: false },
];

// ---------------------------------------------------------------- Abschluss

export const FAIR = [
  'Feed auch nach Zeit sortiert anzeigen, neueste zuerst',
  'Am Ende des Feeds: „Du bist auf dem neuesten Stand“',
  'Keine Push-Nachrichten nach 21 Uhr',
  'Streaks abschaffen',
  'Werbung immer groß und ganz oben kennzeichnen',
  'Anzeigen, warum ich ein Video sehe',
  'Weniger Daten sammeln, Standort ist normalerweise aus',
  'Ab und zu Themen außerhalb meiner Blase zeigen',
  'Like-Zahlen ausblenden können',
];
export const FAIR_PICK = 3;

// ---------------------------------------------------------------- Abteilungen

export const DEPTS = [
  {
    id: 1,
    title: 'Entwicklung',
    short: 'Was macht eine App zu Social Media',
    stunde: 'Stunde 16',
    icon: 'wrench',
    bild: 'abteilung-1.png',
    intro: 'Willkommen in der Entwicklung. Flixo soll ein neues soziales Netzwerk werden, aber noch fehlen die Funktionen. Du entscheidest, was in die App kommt. Danach testen 1.000 Testnutzer deine Version.',
    plan: ['Funktionen für die App auswählen', 'Testlauf mit 1.000 Testnutzern', 'Inhalte sortieren: Wer hat sie gemacht?'],
    terms: ['User Generated Content', 'Profil', 'Vernetzung', 'Interaktion'],
    steps: [
      { type: 'builder' },
      {
        type: 'sort',
        ada: 'Gut gemacht. Inhalte, die Nutzer selbst erstellen, heißen User Generated Content. Sortier die Karten.',
        prompt: 'Wer hat diesen Inhalt gemacht?',
        cats: [
          { id: 'u', label: 'Nutzer selbst', icon: 'users' },
          { id: 'p', label: 'Profis oder Redaktion', icon: 'newspaper' },
        ],
        items: [
          { text: 'Ein Video, in dem Lea ihren neuen Tanz zeigt', a: 'u', why: 'Lea hat das Video selbst gedreht und hochgeladen.' },
          { text: 'Ein Artikel in der Tageszeitung', a: 'p', why: 'Den schreiben Journalistinnen und Journalisten einer Redaktion.' },
          { text: 'Ein Kommentar unter einem Video: „Wie hast du das geschafft?“', a: 'u', why: 'Auch Kommentare sind Inhalte von Nutzern.' },
          { text: 'Die Abendnachrichten im Fernsehen', a: 'p', why: 'Die Nachrichten macht ein Sender mit einer Redaktion.' },
          { text: 'Ein Urlaubsfoto mit 34 Likes', a: 'u', why: 'Das Foto hat eine Nutzerin selbst gepostet.' },
          { text: 'Eine Bewertung für ein Handy: „Akku hält ewig“', a: 'u', why: 'Bewertungen schreiben Nutzer selbst. Auch das ist User Generated Content.' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Feed-Team',
    short: 'Du bist der Algorithmus',
    stunde: 'Stunde 17',
    icon: 'layers',
    bild: 'abteilung-2.png',
    intro: 'Im Feed-Team bist du der Algorithmus. Vier Tage lang suchst du für Mia jeden Tag 3 von 6 neuen Videos aus. Flixo will, dass sie möglichst lange schaut, denn längere Zeit bedeutet mehr Werbung und mehr Geld.',
    plan: ['Mias Signale lesen', 'Vier Tage lang ihren Feed zusammenstellen', 'Auswertung: Was ist mit ihrem Feed passiert?'],
    terms: ['Algorithmus', 'Signale', 'Personalisierung', 'Verweildauer', 'Filterblase'],
    steps: [
      { type: 'feed' },
      {
        type: 'quiz',
        q: 'Woher „weiß“ Flixo, was Mia gefällt?',
        opts: [
          { t: 'Aus Signalen wie Verweildauer, Likes und Teilen', ok: true },
          { t: 'Mia hat einen Fragebogen ausgefüllt', why: 'Hat sie nicht. Flixo beobachtet einfach, was sie tut.' },
          { t: 'Das entscheidet der Zufall', why: 'Der Feed ist kein Zufall. Er wird für Mia berechnet.' },
          { t: 'Mias Freunde haben es Flixo verraten', why: 'Das kann eine Rolle spielen. Hier ging es aber um Mias eigenes Verhalten.' },
        ],
        why: 'Jede Sekunde Zuschauen, jedes Like und jedes Weiterwischen ist ein Signal. Daraus berechnet der Algorithmus einen personalisierten Feed.',
      },
      {
        type: 'quiz',
        q: 'Warum will Flixo, dass Mia möglichst lange schaut?',
        opts: [
          { t: 'Mehr Zeit in der App bedeutet mehr Werbung und mehr Geld', ok: true },
          { t: 'Damit Mia mehr lernt', why: 'Darum geht es dem Algorithmus nicht. Er zählt nur die Zeit.' },
          { t: 'Weil Mias Account sonst gelöscht wird', why: 'Nein. Schau noch einmal auf die Werbeeinnahmen in der Seitenleiste.' },
        ],
        why: 'Die Verweildauer ist für Plattformen bares Geld. Darüber sprecht ihr im Unterricht noch genauer.',
      },
    ],
  },
  {
    id: 3,
    title: 'Klebe-Labor',
    short: 'Tricks, die uns am Handy halten',
    stunde: 'Stunde 18',
    icon: 'flask',
    bild: 'abteilung-3.png',
    intro: 'Im Klebe-Labor erfindet Flixo Tricks, damit niemand die App weglegt. Klingt fies, und ein bisschen ist es das auch. Erkennst du jeden Trick? Danach schauen wir, was an Social Media gut ist.',
    plan: ['Vier Tricks auf dem Handy erkennen', 'Chancen und Risiken sortieren'],
    terms: ['Suchtmechanismen', 'Streak', 'Endlos-Scrollen', 'Autoplay', 'Push-Nachricht', 'Chancen und Risiken'],
    steps: [
      {
        type: 'quiz',
        phone: 'streak',
        q: 'Welcher Trick ist das?',
        opts: [
          { t: 'Streak: eine Serie, die man nicht verlieren will', ok: true },
          { t: 'Autoplay', why: 'Hier startet kein Video. Es geht um eine Serie von Tagen.' },
          { t: 'Endlos-Scrollen', why: 'Hier wird nichts gescrollt. Schau auf die Zahl.' },
        ],
        why: 'Eine Streak zählt, wie viele Tage am Stück man etwas getan hat. Niemand will die Serie verlieren, also öffnet man die App jeden Tag, auch ohne Lust.',
      },
      {
        type: 'quiz',
        phone: 'scroll',
        q: 'Welcher Trick ist das?',
        opts: [
          { t: 'Endlos-Scrollen: Der Feed hört nie auf', ok: true },
          { t: 'Push-Nachricht', why: 'Hier kommt keine Nachricht. Schau auf das Ende des Feeds.' },
          { t: 'Streak', why: 'Hier wird keine Serie gezählt.' },
        ],
        why: 'Beim Endlos-Scrollen gibt es kein Ende. Damit fehlt der Moment, an dem man das Handy weglegt.',
      },
      {
        type: 'quiz',
        phone: 'autoplay',
        q: 'Welcher Trick ist das?',
        opts: [
          { t: 'Autoplay: Das nächste Video startet von selbst', ok: true },
          { t: 'Streak', why: 'Hier wird keine Serie gezählt.' },
          { t: 'Like-Zähler', why: 'Es geht nicht um Likes, sondern um den Countdown.' },
        ],
        why: 'Bei Autoplay muss man nichts tun, damit es weitergeht. Man muss sich aktiv fürs Aufhören entscheiden, und das ist viel schwerer.',
      },
      {
        type: 'quiz',
        phone: 'push',
        q: 'Welcher Trick ist das?',
        opts: [
          { t: 'Push-Nachrichten: Die App ruft dich zurück', ok: true },
          { t: 'Autoplay', why: 'Hier startet kein Video von selbst.' },
          { t: 'Endlos-Scrollen', why: 'Das ist der Sperrbildschirm, die App ist gar nicht offen.' },
        ],
        why: 'Push-Nachrichten holen dich zurück in die App, sogar um 22:47 Uhr. „Verpass nichts“ spielt mit der Angst, etwas zu verpassen.',
      },
      {
        type: 'sort',
        ada: 'Social Media ist aber nicht nur schlecht. Sortier: Ist das eine Chance oder ein Risiko?',
        prompt: 'Chance oder Risiko?',
        cats: [
          { id: 'c', label: 'Chance', icon: 'check' },
          { id: 'r', label: 'Risiko', icon: 'info' },
        ],
        items: [
          { text: 'Mit der Brieffreundin in Spanien in Kontakt bleiben', a: 'c', why: 'Beziehungen pflegen, auch über große Entfernung, ist eine echte Chance.' },
          { text: 'Eine Mutprobe-Challenge: Wer hält am längsten Eis in der Hand?', a: 'r', why: 'Gefährliche Challenges verbreiten sich schnell und können verletzen.' },
          { text: 'Eigene Zeichnungen zeigen und Tipps von anderen bekommen', a: 'c', why: 'Kreativität teilen und voneinander lernen ist eine Chance.' },
          { text: '„Nur noch ein Video“, und plötzlich ist es 1 Uhr nachts', a: 'r', why: 'Genau dafür sind die Tricks aus dem Labor gemacht.' },
          { text: 'Ein Erklärvideo hilft bei den Mathe-Hausaufgaben', a: 'c', why: 'Informationen finden und lernen ist eine große Chance.' },
          { text: 'Ein Quiz „Welches Tier bist du?“ will Zugriff auf alle deine Kontakte', a: 'r', why: 'Das ist ein Risiko für Datenmissbrauch. Ein Quiz braucht keine Kontakte.' },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Profil-Studio',
    short: 'Wie zeige ich mich online',
    stunde: 'Stunde 19',
    icon: 'camera',
    bild: 'abteilung-4.png',
    intro: 'Im Profil-Studio beraten wir Nutzer. Heute hilft dir Noah. Er will genau 3 Momente seines Tages auf sein Profil stellen. Welche würdest du an seiner Stelle posten? Hier gibt es kein Richtig oder Falsch.',
    plan: ['3 von 7 Momenten für Noahs Profil auswählen', 'Vergleichen: Profil und ganzer Tag', 'Aussagen prüfen'],
    terms: ['Selbstdarstellung', 'Fremdwahrnehmung', 'Vergleichsdruck', 'Filter'],
    steps: [
      { type: 'profile' },
      {
        type: 'sort',
        prompt: 'Stimmt das?',
        cats: [
          { id: 'j', label: 'Stimmt', icon: 'check' },
          { id: 'n', label: 'Stimmt nicht', icon: 'x' },
        ],
        items: [
          { text: 'Auf Profilen sieht man meistens das echte, ganze Leben.', a: 'n', why: 'Profile zeigen eine Auswahl, meist die schönsten Momente.' },
          { text: 'Viele Fotos sind mit Filtern bearbeitet oder oft neu aufgenommen.', a: 'j', why: 'Wie Noahs Korb: 23 Versuche, gepostet wird nur der Treffer.' },
          { text: 'Wer mehr Likes hat, ist ein besserer Mensch.', a: 'n', why: 'Likes zeigen nur, wie gut ein Post ankam. Über einen Menschen sagen sie nichts.' },
          { text: 'Wer sich ständig mit Profilen vergleicht, wird schnell unzufrieden.', a: 'j', why: 'Das nennt man Vergleichsdruck. Darüber sprecht ihr im Unterricht noch genauer.' },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Werbeabteilung',
    short: 'Influencer, Daten und Geld',
    stunde: 'Stunde 20 und 21',
    icon: 'megaphone',
    bild: 'abteilung-5.png',
    intro: 'Letzte Station: die Werbeabteilung. Firmen bezahlen Influencer, damit sie Produkte zeigen. Das ist erlaubt, muss aber deutlich als Werbung gekennzeichnet sein, am besten gleich am Anfang mit „Werbung“ oder „Anzeige“. Danach schauen wir, womit du für eine kostenlose App bezahlst.',
    plan: ['Sechs Influencer-Posts prüfen', 'Ein Nutzerprofil aus Daten bauen', 'Wie verdient Flixo Geld?'],
    terms: ['Influencer', 'Kennzeichnung', 'Schleichwerbung', 'Tracking', 'Nutzerprofil', 'zielgerichtete Werbung', 'Geschäftsmodell'],
    steps: [
      {
        type: 'sort',
        prompt: 'Ist dieser Post Werbung?',
        cats: [
          { id: 'k', label: 'Klar als Werbung gekennzeichnet', icon: 'check' },
          { id: 's', label: 'Versteckte Werbung', icon: 'eyeOff' },
          { id: 'n', label: 'Keine Werbung', icon: 'x' },
        ],
        items: [
          { post: { who: 'kim', bild: 'post-kim.png', text: 'Diese neue Limo von Sprudelwerk schmeckt mega! Mit dem Code KIM20 bekommt ihr 20 % Rabatt.' }, a: 's', why: 'Der Rabattcode zeigt, dass Kim mit der Firma zusammenarbeitet. Ohne Kennzeichnung ist das Schleichwerbung.' },
          { post: { who: 'max', bild: 'post-max.png', label: 'Werbung', text: 'Meine neuen Laufschuhe von Federschritt für das Training. Link in der Bio.' }, a: 'k', why: '„Werbung“ steht gut sichtbar ganz oben. So soll es sein.' },
          { post: { who: 'lia', bild: 'post-lia.png', text: 'Heute hab ich zum ersten Mal mit Aquarell gemalt. Noch nicht perfekt, aber macht Spaß.' }, a: 'n', why: 'Hier wird kein Produkt beworben. Lia zeigt einfach ihr Hobby.' },
          { post: { who: 'ben', bild: 'post-ben.png', text: 'Hab das neue Headset ausprobiert, der Sound ist krass. Danke für die Zusammenarbeit! #gaming #setup #sound #headset #ad' }, a: 's', why: '„#ad“ ganz am Ende zwischen vielen Hashtags übersieht man leicht. Die Kennzeichnung muss deutlich sein und am Anfang stehen.' },
          { post: { who: 'ela', bild: 'post-ela.png', label: 'Anzeige', text: 'Mein Lieblingszelt von Wanderzeit, perfekt fürs Wochenende im Wald. Alle Infos im Link.' }, a: 'k', why: '„Anzeige“ steht gleich am Anfang. Alles richtig gemacht.' },
          { post: { who: 'tom', bild: 'post-tom.png', text: 'Training bei Regen. Egal, Hauptsache spielen.' }, a: 'n', why: 'Kein Produkt, kein Link, kein Code. Einfach ein Post.' },
        ],
      },
      { type: 'track' },
      {
        type: 'quiz',
        q: 'Die Firma Federschritt will Werbung für Basketballschuhe machen. Wem zeigt Flixo die Anzeige?',
        opts: [
          { t: 'Jugendlichen wie Jonas, die sich für Sneaker und Basketball interessieren', ok: true },
          { t: 'Allen Nutzern gleich', why: 'Das wäre teure Verschwendung. Flixo kennt ja die Interessen.' },
          { t: 'Nur Leuten, die Kochvideos schauen', why: 'Die interessieren sich vermutlich kaum für Basketballschuhe.' },
        ],
        why: 'Das ist zielgerichtete Werbung. Die Anzeige geht genau an die Menschen, bei denen sie am besten wirkt. Dafür zahlen Firmen viel Geld.',
      },
      {
        type: 'quiz',
        q: 'Flixo kostet nichts. Womit „bezahlen“ die Nutzer eigentlich?',
        opts: [
          { t: 'Mit ihren Daten und ihrer Aufmerksamkeit', ok: true },
          { t: 'Gar nicht, Flixo ist ein Geschenk', why: 'Flixo verdient Millionen. Irgendwoher muss das Geld kommen.' },
          { t: 'Mit Geld von den Eltern', why: 'Die App ist kostenlos, ein Abo gibt es nicht.' },
        ],
        why: 'Das ist ein datenbasiertes Geschäftsmodell. Die Nutzer sind nicht die Kunden von Flixo. Die Kunden sind die Firmen, die Werbung schalten.',
      },
    ],
  },
];

export const deptById = (id) => DEPTS.find((d) => d.id === Number(id)) || null;
export const MAX_STARS = DEPTS.length * 3;
export const ALL_TERMS = DEPTS.flatMap((d) => d.terms);

// Sterne aus der Zahl der Fehler in einer Abteilung
export const starsFor = (errors) => (errors <= 1 ? 3 : errors <= 3 ? 2 : 1);
