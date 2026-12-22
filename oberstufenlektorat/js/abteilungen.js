// Abteilungen und Ränge des Oberstufenlektorats
//
// Jede Abteilung ist ein Unterspiel. Alle Abteilungen sind von Anfang an offen.
// Eine Abteilung ohne „spiel“ erscheint als Mappe mit dem Hinweis „Aufträge in Vorbereitung“.
// Mit jeder abgeschlossenen Abteilung steigt man einen Rang auf.

import { AUFGABEN as WAS_PASST, TEILE as WAS_PASST_TEILE } from './aufgaben-was-passt.js';
import { AUFGABEN as SATZBAU, TEILE as SATZBAU_TEILE } from './aufgaben-satzbau.js';
import { AUFGABEN as ROTSTIFT, TEILE as ROTSTIFT_TEILE } from './aufgaben-rotstift.js';
import { AUFGABEN as ENTWIRRER, TEILE as ENTWIRRER_TEILE } from './aufgaben-entwirrer.js';
import { AUFGABEN as STILWAAGE, TEILE as STILWAAGE_TEILE } from './aufgaben-stilwaage.js';
import { AUFGABEN as TEXTFLUSS, TEILE as TEXTFLUSS_TEILE } from './aufgaben-textfluss.js';

export const CHEFIN = { name: 'Dr. Charlotte Wendt', rolle: 'Leitung des Lektorats', kurz: 'C. Wendt' };

export const ABTEILUNGEN = [
  {
    id: 'wortwahl',
    reiter: 'Wortwahl',
    titel: 'Was passt zusammen?',
    farbe: '#ecd9a4',
    drehung: '-1.2deg',
    text: 'Verben mit der richtigen Präposition, feste Verbindungen und genaue Verben für die Analyse',
    brief: 'Auf meinem Tisch landen jede Woche Aufsätze, in denen eine Geschichte „um eine Familie handelt“ oder eine Autorin „Kritik macht“. Im ersten Fall sind zwei richtige Wendungen vermischt („handelt von“ und „es geht um“), im zweiten fehlt das passende Verb („Kritik üben“). Beides fällt beim Lesen sofort auf. In dieser Abteilung lernst du, welche Wörter fest zusammengehören.',
    lernen: ['Verben mit ihrer festen Präposition', 'Feste Verbindungen statt „machen“ und „tun“', 'Verben, die genau benennen, was ein Stilmittel leistet', 'Sachliches Register im Aufsatz'],
    spiel: 'was-passt',
    aufgaben: WAS_PASST,
    teile: WAS_PASST_TEILE,
    ziel: 0.75, // Anteil der Punkte, der zum Abschluss nötig ist (alle Aufgaben müssen bearbeitet sein)
  },
  {
    id: 'satzbau',
    reiter: 'Satzbau',
    titel: 'Satzbau-Werkstatt',
    farbe: '#bcd3de',
    drehung: '1deg',
    text: 'Satzglieder sinnvoll stellen, Nachträge hinter dem Verb vermeiden, Schachtelsätze entwirren',
    brief: 'Ein Satz kann alle richtigen Wörter enthalten und trotzdem holpern. In der Werkstatt liegen die Satzglieder als Bausteine auf dem Tisch. Du stellst sie um, holst Nachträge hinter dem Verb zurück und entwirrst Schachtelsätze, bis jeder Satz das Wichtige dort zeigt, wo die Leserin es erwartet.',
    lernen: ['Vorfeld, Satzklammer und Mittelfeld sicher besetzen', 'Im Nebensatz steht das konjugierte Verb am Ende', 'Nachträge hinter dem Verb erkennen und reparieren', 'Schachtelsätze in klare, verbundene Sätze aufteilen'],
    spiel: 'satzbau',
    aufgaben: SATZBAU,
    teile: SATZBAU_TEILE,
    ziel: 0.75,
  },
  {
    id: 'rotstift',
    reiter: 'Überarbeitung',
    titel: 'Rotstift',
    farbe: '#ecbfae',
    drehung: '0.8deg',
    text: 'Fehler in Aufsatzabsätzen finden, benennen und verbessern',
    brief: 'Bevor ein Text in den Druck geht, liest ihn jemand mit dem Rotstift. In dieser Abteilung bist du das. Auf deinem Tisch liegen sechs Absätze aus Aufsätzen, in jedem stecken drei bis fünf Ausdrucksfehler. Finde sie, benenne sie und entscheide dich für die beste Verbesserung.',
    lernen: ['Beim Lesen bemerken, wo ein Satz holpert', 'Fehler benennen: Wortwahl, Satzbau, Bezug, Ausdruck, Wiederholung', 'Die treffende Verbesserung auswählen', 'Den eigenen Aufsatz genauso überarbeiten'],
    spiel: 'rotstift',
    aufgaben: ROTSTIFT,
    teile: ROTSTIFT_TEILE,
    ziel: 0.75,
  },
  {
    id: 'entwirrer',
    reiter: 'Schachtelsätze',
    titel: 'Satz-Entwirrer',
    farbe: '#d6d3ac',
    drehung: '-0.8deg',
    text: 'Lange, verschachtelte Sätze zerschneiden und in klare Sätze umbauen',
    brief: 'Manche Sätze in Aufsätzen sind so lang, dass man beim Lesen den Anfang vergisst. Hier nimmst du die Schere: Du entscheidest selbst, an welchem Komma ein Satz geteilt wird, und baust jedes Stück zu einem vollständigen Satz um. Die Grundlagen dazu kennst du aus der Satzbau-Werkstatt, Teil C und D.',
    lernen: ['Erkennen, an welchem Komma man schneiden kann und wo nicht', 'Einschübe herauslösen und voranstellen', 'Nebensätze zu Hauptsätzen umbauen: Das Verb rückt nach vorn', 'Nach dem Schneiden Verknüpfungen und Pronomen prüfen'],
    spiel: 'entwirrer',
    aufgaben: ENTWIRRER,
    teile: ENTWIRRER_TEILE,
    ziel: 0.75,
  },
  {
    id: 'stilwaage',
    reiter: 'Register',
    titel: 'Stilwaage',
    farbe: '#d3c9e2',
    drehung: '1deg',
    text: 'Umgangssprache gegen sachliche Wörter tauschen und Redeeinleitungen genau wählen',
    brief: 'Ein Aufsatz kann inhaltlich stimmen und trotzdem klingen wie eine Sprachnachricht. Auf meiner Waage liegt jeder Satz zwischen umgangssprachlich und sachlich. Du tauschst einzelne Wörter, bis er auf der richtigen Seite liegt. Und du lernst, was jemand eigentlich tut, wenn er etwas behauptet, einräumt oder betont.',
    lernen: ['Umgangssprache und Füllwörter erkennen und ersetzen', 'Sachlich schreiben, ohne gestelzt zu klingen', 'Redeeinleitungsverben nach ihrer Bedeutung wählen', 'Erkennen, wann ein Verb die Aussage verfälscht'],
    spiel: 'stilwaage',
    aufgaben: STILWAAGE,
    teile: STILWAAGE_TEILE,
    ziel: 0.75,
  },
  {
    id: 'textfluss',
    reiter: 'Zusammenhang',
    titel: 'Textfluss',
    farbe: '#e0c5d3',
    drehung: '-1deg',
    text: 'Eindeutige Bezüge, passende Verknüpfungen, abwechslungsreiche Satzanfänge und eine logische Reihenfolge',
    brief: 'Ein Absatz kann aus lauter guten Sätzen bestehen und trotzdem nicht fließen: Ein „er“ zeigt ins Leere, ein „deshalb“ verdreht die Logik, jeder Satz beginnt gleich. In dieser Abteilung prüfst du, wie die Sätze zusammenhängen. Du ziehst Bezugspfeile, wählst Verknüpfungen und bringst ganze Absätze in Ordnung.',
    lernen: ['Erkennen, worauf sich ein Pronomen bezieht, und unklare Bezüge reparieren', 'Verknüpfungswörter nach ihrer Beziehung wählen: Grund, Folge, Gegensatz, Zugeständnis', 'Satzanfänge abwechseln und Bekanntes vor Neues stellen', 'Sätze an Signalwörtern in eine logische Reihenfolge bringen'],
    spiel: 'textfluss',
    aufgaben: TEXTFLUSS,
    teile: TEXTFLUSS_TEILE,
    ziel: 0.75,
  },
];

// Ränge: Start plus einer pro Abteilung. Der oberste Rang ist immer „Stellvertretende Leitung“.
// Kommen Abteilungen dazu, werden Zwischenränge aus dieser Liste eingefügt.
const ZWISCHENRAENGE = ['Praktikum', 'Volontariat', 'Junior-Lektorat', 'Lektorat', 'Senior-Lektorat', 'Cheflektorat', 'Programmleitung'];
export const RAENGE = [...ZWISCHENRAENGE.slice(0, ABTEILUNGEN.length), 'Stellvertretende Leitung'];
