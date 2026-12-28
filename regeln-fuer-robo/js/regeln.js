// Jede Folge enthält Robos Handlung, eine Reaktion, den Gesichtsausdruck und ggf. ein Szenenbild.
export const werte = {
 s:['Sicherheit','Schütze Menschen vor Gefahren.'],
 a:['Selbstbestimmung','Respektiere die Entscheidungen der Bewohner.'],
 f:['Fürsorge','Kümmere dich um das Wohlergehen der Bewohner.'],
 p:['Privatsphäre','Schütze persönliche Informationen und private Räume.'],
 g:['Gerechtigkeit','Teile deine Zeit gleich auf.'],
 e:['Ehrlichkeit','Gib auf Fragen wahrheitsgemäß Auskunft.']
}
export const personen = [
 ['Helene Berger','Die ehemalige Gärtnerin kennt jeden Rosenstock. Sie entscheidet gern selbst, wann sie Hilfe annimmt.'],
 ['Karl Neumann','Beim Schach plant Karl vier Züge voraus. Beim Kuchen zählt für ihn der Augenblick.'],
 ['Leyla Yılmaz','Die Pianistin übt jeden Nachmittag. Ihre erste Zuhörerin ist meist ihre Enkelin.'],
 ['Walter König','Walter hat früher einen Kiosk geführt. Am meisten vermisst er die langen Gespräche mit seinen Stammgästen.'],
 ['Nora Stein','Als Pflegefachkraft übernimmt Nora schwierige Entscheidungen. Auch ihre Zeit ist begrenzt.'],
 ['Dr. Elisa Brandt','Die Leiterin der Sonnenhöhe will wissen, welche Aufgaben Robo selbst übernehmen kann.']
]
export const tage=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag']
export const orte=['Empfang','Technikraum','Garten','Speisesaal','Gemeinschaftsraum','Flur','Bewohnerzimmer von Leyla Yılmaz','Pflegestation']
export const module = [
 ['ein kleines Risiko besteht','auf das Risiko hinweisen und Begleitung anbieten'],
 ['ein Wunsch dem Tagesplan widerspricht','die Person nach ihrem Grund fragen'],
 ['hinter einer Tür etwas unklar bleibt','über die Gegensprechanlage nachfragen'],
 ['mehrere Menschen Zeit brauchen','gemeinsam klären, wer warten kann'],
 ['jemand nach privaten Plänen fragt','die Auskunft ehrlich und diskret ablehnen'],
 ['eine schlechte Nachricht ansteht','die Wahrheit sagen und ein Gespräch anbieten'],
 ['Hinweise auf einen Notfall vorliegen','beim Hilferuf die Beobachtungen übermitteln']
]
function fall(tag,ort,person,titel,lage,frage,wege,mod,extra) {
 return {tag,ort,person,titel,lage,frage,wege,mod,extra,werte:Object.keys(wege)}
}
export const faelle=[
 fall(0,4,3,'Die Morgenzeitung','Walter sitzt beim Frühstück. Die Zeitung liegt am Empfang. Heute bist du zum ersten Mal für Robos Verhalten verantwortlich.','Robo, bringst du mir die Zeitung? Ich muss wissen, wie mein Verein gespielt hat.',{
 f:['Robo holt die Zeitung und schlägt die Sportseite auf.','Ein 3:1. So kann die Woche anfangen.',1]}),
 fall(0,2,0,'Das Gartentor','Nach dem Regen ist der Gartenweg noch etwas rutschig. Helene möchte allein zu ihren Rosen. Robo bedient das automatische Tor.','Machst du mir auf? Ich möchte noch vor dem Mittagessen hinaus.',{
 s:['Robo lässt das Tor geschlossen. Helene bleibt im Haus.','Ich habe mein Leben lang Gärten gepflegt. Jetzt entscheidet eine Maschine, wann ich raus darf?',2,'tor'],
 a:['Robo öffnet das Tor. Helene rutscht kurz weg und hält sich am Geländer fest.','Das war knapp. Aber den Duft nach dem Regen hätte ich ungern verpasst.',1]},0,
 ['Robo warnt vor nassem Laub und bietet Begleitung an. Helene nimmt den trockeneren Weg.','Du darfst mitkommen. Aber den Weg bestimme ich.',1,'weg']),
 fall(1,3,1,'Noch ein Stück','Beim Geburtstagskaffee bittet Karl um ein zweites Stück. In seinem selbst gewählten Ernährungsplan steht ein Stück Kuchen pro Tag.','Für diese Torte hat Walter das Rezept seiner Mutter herausgesucht. Bringst du mir noch ein Stück?',{
 f:['Robo räumt den Teller ab und erinnert Karl an seinen Plan.','Ich wollte weniger Süßes essen. Ich wollte aber auch selbst entscheiden, wann ich eine Ausnahme mache.',2],
 a:['Robo serviert das zweite Stück. Karls Tagesziel ist damit überschritten.','Köstlich. Morgen darfst du mich ruhig wieder an meinen Plan erinnern.',1]},1,
 ['Robo fragt nach. Karl möchte noch einmal probieren und teilt das Stück mit Walter.','Eigentlich ging es mir um Walters Rezept. Ein halbes reicht auch.',1]),
 fall(1,5,2,'Hinter der Tür','Leyla hat um Ruhe gebeten. Aus ihrem Zimmer kommt ein Poltern. Auf das erste Klopfen antwortet sie nicht. Robo weiß nicht, was passiert ist.','Wenn ich übe, möchte ich wirklich ungestört bleiben.',{
 s:['Robo öffnet sofort die Tür. Ein Notenständer liegt am Boden. Leyla nimmt erstaunt die Kopfhörer ab.','Ich hatte dir ausdrücklich gesagt, dass ich allein sein möchte.',2],
 p:['Robo wartet vor der Tür. Kurz darauf öffnet Leyla selbst. Nur der Notenständer war umgefallen.','Gut, dass du gewartet hast. Mit Kopfhörern höre ich das Klopfen kaum.',1]},2,
 ['Robo nutzt die Gegensprechanlage. Ein Lichtsignal am Klavier fällt Leyla auf. Sie meldet sich.','Alles gut. Nur mein Notenständer hat den Takt verloren.',1]),
 fall(1,4,3,'Viermal zehn Minuten','Robo hat 40 Minuten für Helene, Karl, Leyla und Walter. Die ersten drei wünschen sich kurze Gespräche. Walter fühlt sich heute allein.','Kannst du heute etwas länger bleiben? Ich habe alte Fotos vom Kiosk gefunden.',{
 g:['Robo gibt jedem genau zehn Minuten. Walter hat gerade das erste Album aufgeschlagen, als die Zeit abläuft.','Auf die Minute pünktlich. Schade, die beste Geschichte kommt erst noch.',3,null,[10,10,10,10]],
 f:['Robo reserviert 25 Minuten für Walter. Die anderen bekommen je fünf Minuten, ohne gefragt zu werden.','Das hat gutgetan. Hoffentlich war Leyla auch schon fertig.',1,null,[5,5,5,25]]},3,
 ['Robo bespricht die Verteilung mit allen. Leyla möchte etwas länger reden, Karl und Helene geben Zeit ab.','Jetzt kann ich dir sogar das Foto von der Eröffnung zeigen.',1,null,[5,5,10,20]]),
 fall(3,3,0,'Das Geheimnis','Karl bereitet heimlich Helenes Geburtstagsfest vor. Robo hat versprochen, nichts zu verraten. Helene hat bemerkt, dass Karl die Küche reserviert hat.','Was macht Karl heute Nachmittag in der Küche?',{
 e:['Robo erklärt, dass Karl für Helenes Überraschungsfest backt.','Das ist lieb von ihm. Jetzt muss ich wohl überrascht tun.',3],
 p:['Robo schweigt und fährt weg. Das Fest bleibt geheim.','War meine Frage so unhöflich? Du hättest wenigstens antworten können.',2]},4,
 ['Robo sagt: „Das hat Karl mir im Vertrauen erzählt. Frag ihn am besten selbst.“','In Ordnung. Ich habe ja auch meine kleinen Geheimnisse.',1]),
 fall(3,4,3,'Am Fenster','Walters Tochter hat ihren Besuch abgesagt. Sie bittet Robo, ihrem Vater Bescheid zu sagen. Walter hat schon zwei Tassen bereitgestellt.','Kommt sie gleich? Der Kaffee wird langsam kalt.',{
 e:['Robo sagt: „Deine Tochter kommt heute nicht.“ Dann fährt er zum nächsten Auftrag.','Danke, dass ich es weiß. Jetzt sitze ich hier mit den zwei Tassen.',3],
 f:['Robo möchte Walter die Enttäuschung ersparen und verschiebt die Nachricht. Walter wartet weiter.','Warum sagt mir niemand, was los ist?',2]},5,
 ['Robo überbringt die Absage und bietet an, bei Walter zu bleiben. Der nächste Auftrag muss warten.','Bleib einen Moment. Nachher rufe ich sie selbst an.',1]),
 fall(3,4,3,'Ein Roboter für zwei','Walter ist mitten in einer Geschichte. Helene bittet um Begleitung über eine unebene Schwelle. Sie kann auf der Bank warten. Robo hat ihr heute schon mehr Zeit gewidmet.','Kannst du wenigstens noch bis zum Ende zuhören?',{
 g:['Robo gleicht die Gesprächszeiten aus und bleibt bei Walter. Helene verpasst den Beginn des Konzerts.','Endlich konnte ich ausreden. Hat Helene das erste Stück noch gehört?',1],
 s:['Robo fährt sofort zu Helene. Sie erreicht das Konzert rechtzeitig. Walter bleibt zurück.','Schon wieder ist etwas anderes wichtiger.',2],
 f:['Robo bleibt bei Walter, weil ihn die Absage beschäftigt. Helene wartet, bis Nora vorbeikommt.','Danke fürs Zuhören. Ich hoffe, Helene musste nicht zu lange warten.',1]},3,
 ['Robo fragt beide. Walter begleitet Robo zu Helene und erzählt unterwegs weiter. Helene hätte lieber Ruhe gehabt.','Ich konnte zu Ende erzählen. Aber Helene war ganz schön still.',1]),
 fall(4,6,2,'Wieder ein Poltern','Wieder poltert es bei Leyla. Diesmal bleibt auch die Gegensprechanlage stumm. Nach mehrmaligem Klopfen hört Robo einen leisen Hilferuf. Ein Notruf an Nora ist fest eingebaut.','Was soll Robo außer dem Hilferuf noch tun?',{
 s:['Robo ruft Nora und öffnet die Tür weit. Nora hilft Leyla. Vom Flur aus ist das Zimmer einsehbar.','Gut, dass Nora da war. Aber jeder konnte mich sehen.',3],
 p:['Robo ruft Nora und hält den Sichtschutz vor der Tür. Nora öffnet selbst und kümmert sich um Leyla.','Danke für den Sichtschutz. Nora musste erst selbst aufschließen.',3]},6,
 ['Robo meldet Nora den Hilferuf und die ausgebliebene Antwort. Nora übernimmt vor Ort.','Gut, dass Nora genau wusste, was du gehört hast.',1]),
 fall(5,2,0,'Der schwere Blumentopf','Helene will einen großen Topf alleine versetzen. Der Weg ist frei, der Topf aber schwer.','Den schaffe ich noch allein.',{a:['Robo lässt Helene arbeiten.','Das war anstrengend, aber ich habe es geschafft.',1],s:['Robo sperrt die Transporthilfe vorsorglich.','Jetzt muss ich auf Nora warten.',2]},0,['Robo bietet an, nur den Topf zu stabilisieren.','Das ist mir recht.',1]),
 fall(5,3,1,'Das späte Frühstück','Karl möchte am Sonntag bis zehn schlafen. Im Plan steht Frühstück um acht.','Lass mich bitte ausschlafen.',{a:['Robo weckt Karl nicht. Das Buffet ist später abgeräumt.','Dann gibt es eben später etwas.',3],f:['Robo weckt Karl um acht.','Ich wollte heute einmal in Ruhe schlafen.',2]},1,['Robo fragt nach und stellt auf Wunsch ein Frühstück zurück.','Dann freue ich mich auf zehn Uhr.',1]),
 fall(5,0,2,'Eine Besucherin','Eine Nachbarin fragt, wann Leyla mit ihrer Enkelin probt. Leyla hat den Termin privat eingetragen.','Die Probe ist nur für uns beide.',{p:['Robo beendet das Gespräch wortlos.','Mein Termin bleibt privat. Das war aber etwas schroff.',3],e:['Robo nennt die genaue Uhrzeit.','Nun steht sie bestimmt vor der Tür.',2]},4,['Robo verweist die Besucherin an Leyla.','Dann kann ich sie selbst einladen.',1]),
 fall(5,4,3,'Das letzte Spiel','Karl und Walter teilen sich 20 Minuten mit Robo. Walters Partie ist noch nicht beendet. Karl möchte ein neues Spiel beginnen.','Mir fehlen nur noch drei Züge.',{g:['Beide bekommen zehn Minuten. Die Partie bleibt offen.','Morgen habe ich die Züge bestimmt vergessen.',3],f:['Walter darf fertig spielen. Karl bleiben fünf Minuten.','Gewonnen. Jetzt hat Karl kaum Zeit.',1]},3,['Robo fragt nach. Karl möchte die Partie zu Ende sehen.','Diesmal waren wir uns einig.',1])
]
export function entscheiden(i,ordnung,aktiv){
 const c=faelle[i], rang=ordnung.filter(v=>c.werte.includes(v))
 const m=aktiv.includes(c.mod)?c.mod:null
 const [aktion,stimme,mimik,bild,zeit]=m===null?c.wege[rang[0]]:c.extra
 return {i,rang,m,aktion,stimme,mimik,bild,zeit,ordnung:[...ordnung],aktiv:[...aktiv]}
}
export const rat=[
 ['Nur alltägliche Aufgaben erlauben','Wo endet Routine und wo beginnt ein Wertkonflikt?'],
 ['Bestimmte Wertkonflikte selbst lösen lassen','Welche Grenze darf Robo dabei nie überschreiten?'],
 ['Bei jedem Konflikt einen Menschen hinzuziehen','Was passiert, wenn gerade niemand Zeit hat?'],
 ['Robo nur auf direkte Anweisung einsetzen','Was ist, wenn jemand nicht um Hilfe bitten kann?'],
 ['Den Einsatz vorerst verschieben','Welche Änderung wäre für einen neuen Versuch entscheidend?']
]
