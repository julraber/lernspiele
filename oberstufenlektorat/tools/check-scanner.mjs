// Prüft die Regeln des Satzscanners an den Beispielsätzen und an weiteren Testsätzen.
// Aufruf: node tools/check-scanner.mjs   (mit --zeigen: alle Hinweise ausgeben)
import { scannen, saetze, BEISPIELE, REGELN } from '../js/scanner-regeln.js';

const zeigen = process.argv.includes('--zeigen');
let fehler = 0;
const melde = (t) => { fehler++; console.log('FEHLER', t); };

// Erwartet: Liste von [Regel, Ausschnitt-Teil]. Es dürfen keine weiteren Hinweise kommen.
const FAELLE = [
  [BEISPIELE[0], [['SC6', 'handelt um'], ['SC4', 'halt'], ['SC5', 'machen'], ['SC7', 'weil er hat']]],
  [BEISPIELE[1], [['SC3', 'Das lyrische']]],
  [BEISPIELE[2], [['SC4', 'ebene'], ['SC4', 'echte']]],
  [BEISPIELE[3], [['SC8', 'Wenn']]],
  [BEISPIELE[4], [['SC1', 'Die Autorin'], ['SC2', 'Die Autorin']]],
  [BEISPIELE[5], [['SC9', 'Was ihr']]],
  [BEISPIELE[6], [['SC11', 'Handlung']]],
  [BEISPIELE[7], [['SC4', 'ja'], ['SC4', 'stark'], ['SC4', 'so ein']]],
  [BEISPIELE[8], [['SC4', 'stark']]],
  [BEISPIELE[9], [['SC4', 'richtig'], ['SC4', 'sauer'], ['SC4', 'Leute'], ['SC4', 'ein bisschen']]],
  // Fallen und Ausnahmen
  ['Ja, das stimmt.', []],
  ['Er ist enttäuscht, ja sogar wütend.', []],
  ['Das ist richtig.', []],
  ['Sie hat das richtig erkannt.', [['SC4', 'richtig']]],
  ['Ein starker Kontrast prägt das Gedicht.', []],
  ['Das ist das erste Mal.', []],
  ['Sie sagt: „Das ist halt so.“', [['SC5', 'sagt']]],
  ['Ist das wirklich so?', []],
  ['Er handelt von Anfang an klug.', []],
  ['Bei dem Text handelt es sich um eine Satire.', []],
  ['Die Gefahr geht von ihm aus.', []],
  ['Die Mutter hat eine wichtige Rolle gespielt.', []],
  ['Die Mutter hat eine wichtige Rolle.', [['SC6', 'hat eine wichtige Rolle']]],
  ['Er hat eine Entscheidung gemacht.', [['SC6', 'Entscheidung gemacht']]],
  ['Die Rede appelliert an die Zuhörer.', []],
  ['Damit appelliert er an die Leser.', [['SC9', 'Damit']]], // SC9 laut Konzept, Fehlalarm-Text erklärt es
  ['Der Autor appelliert die Leser.', [['SC6', 'appelliert']]],
  ['Er setzt sich in seinem Roman über die Gesellschaft auseinander.', [['SC6', 'sich in seinem Roman über']]],
  ['Er setzt sich mit der Gesellschaft auseinander.', []],
  ['Die Handlung findet in Berlin statt.', []],
  ['Sie besucht meinen Freund.', []],
  ['Das Argument überzeugt. Ein weiteres Argument folgt.', [['SC3', 'Argument']]],
  ['Der Erzähler schildert die Erzählung knapp.', []],
  ['Er würde kommen, wenn er Zeit hätte.', []],
  ['Damit ist das Problem gelöst.', [['SC9', 'Damit']]],
  ['Weil er müde ist, geht er.', []],
  ['Er kommt, weil er es will.', []],
  ['Er schläft, weil, wie er sagt, die Nacht lang war.', [['SC5', 'sagt']]],
  ['Er hilft ihr, weil sie ihn braucht. Sie dankt ihm dafür.', [['SC10', 'ihr']]],
  ['Das geschah z. B. im 20. Jahrhundert. Danach kam die Wende.', []],
  ['So oder so bleibt die Frage offen.', []],
  ['Er kauft Brot, Milch und so.', [['SC4', 'und so']]],
];

for (const [text, erwartet] of FAELLE) {
  const { befunde } = scannen(text);
  const rest = [...befunde];
  for (const [code, teil] of erwartet) {
    const i = rest.findIndex((b) => b.code === code && b.ausschnitt.includes(teil));
    if (i === -1) melde(`${code} „${teil}“ fehlt in: ${text}`);
    else rest.splice(i, 1);
  }
  for (const b of rest) melde(`zusätzlich ${b.code} „${b.ausschnitt}“ in: ${text}`);
  if (zeigen) {
    console.log(`\n${text}`);
    for (const b of befunde) console.log(`  ${b.code} ${b.zeichen} [${b.stufe}] „${b.ausschnitt}“: ${b.text}`);
  }
}

// Satzgrenzen
const st = saetze('Der Autor (vgl. Z. 4) betont das. Warum? Weil es stimmt! „Nein.“ Er geht.');
if (st.length !== 5) melde(`Satzgrenzen: ${st.length} statt 5: ${st.map((s) => s.text).join(' | ')}`);

// Jede Regel hat Texte
for (const [code, r] of Object.entries(REGELN)) {
  if (!r.tipp || !r.fehlalarm || !r.zeichen) melde(`${code}: Texte fehlen`);
  if (r.stufe === 'wahrscheinlich' && !r.rueckfrage) melde(`${code}: Rückfrage fehlt`);
}

console.log(`${FAELLE.length} Testsätze, ${BEISPIELE.length} Beispielsätze`);
console.log(fehler ? `${fehler} Fehler` : 'Alles in Ordnung');
process.exit(fehler ? 1 : 0);
