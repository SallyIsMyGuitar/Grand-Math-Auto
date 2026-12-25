// Betretbare Gebäude der Welten 2 bis 4 (W2-7, W3-6, W4-6; Termstadt in `orteTermstadt.ts`) in einer Quelle: Raum, Personen und Auftrag je Gebäude.
// Alle Personen und Betriebe sind fiktiv (N05). Aufgaben stammen aus vorhandenen Generatorfamilien auf Niveau 1: in Termstadt
// siehe dort, in Achsenburg je Person eine Familie der Jahrgangsstufen 5/6 und eine der Jahrgangsstufen 7/8 (NA-E6), in Wurzelburg
// nur Jahrgangsstufen 7 bis 9 (NW-E1, `koennenWelten.ts`); Namen, Texte und Zusammenstellung sind vorläufig bis zur Abnahme (wie GZ-E4).
//
// Zeile: Gebäude-Kurzname | Beschriftung | Raum | Türseite | Person: Begrüßung | Gast: Gesprächstext | Auftragstitel | Szene oder „-“ | Familien

import type { GeneratorId } from '../math/types';
import type { DoorSide } from './catalog';
import { KOENNEN_7_BIS_9 } from './koennenWelten';
import { KOENNEN_TERMSTADT } from './koennenTermstadt';
import { BETRIEBE_ACHSENBURG, BETRIEBE_WURZELBURG } from './orteBetriebe34';
import { TERMSTADT } from './orteTermstadt';
import type { BlockWelt } from '../progress/welten';

const ACHSENBURG = `
rathaus|Rathaus|innen-rathaus|S|Bürgermeisterin Frau Null: Im Ursprung beginnt alles! So eröffne ich auch heute die Rede zum Achsentag. Danach kommen leider die Listen.|Stadtrat: Mein Büro liegt zwei Schritte links und fünf Schritte über dem Ursprung. Treppe inklusive.|Haushalt im Plus und Minus|ab-rathaus|M05-INT-01 M08-DAT-01
kaufhaus|Kaufhaus|innen-supermarkt|S|Verkäuferin Frau Etikett: Alles muss raus! Aber bitte mit dem richtigen Preis.|Kunde: Zum Achsentag gibt es Socken im Koordinatengitter. Mein linker Fuß ist jetzt negativ.|Rabatt im Kaufhaus|ab-kaufhaus|M06-PROP-03 M07-PRO-01
cafe|Zum Steigungsdreieck|innen-eisdiele|S|Wirt Herr Hang: Unsere Tortenstücke haben Steigung eins. Zumindest schneide ich sie so.|Gast: Ein Stück nach rechts, eins nach oben, und schon bin ich an der Kuchentheke.|Torten und Steigungen|ab-cafe|M06-FRAC-02 M08-GER-01
baeckerei|Bäckerei|innen-baeckerei|S|Bäcker Herr Laib: Zwölf Bleche, jedes geteilt. Weißt du, wie viel das ist?|Kundin: Die Brezen hier sind achsensymmetrisch. Fast.|Teig nach Rezept|ab-baeckerei|M06-FRAC-02 M07-IND-01
kirche|Kirche|innen-kirche|S|Mesnerin Frau Kerz: Der Turm wirft um zwölf Uhr den kürzesten Schatten. Ich messe das jeden Tag nach.|Besucher: Im alten Kirchenbuch steht: „Achsenstein ausgebessert, etwas eingemauert.“ Was denn bloß?|Maße im Kirchenschiff|ab-kirche|M05-GRO-04 M08-RAU-01
bibliothek|Bibliothek|innen-bibliothek|S|Bibliothekar Herr Band: Bei mir steht jedes Buch an seiner Koordinate. Regal, Fach, fertig.|Leserin: Pst! Ich lese das Tagebuch der alten Burgvögtin. „Heute Schloss ausgebaut. Endlich Ruhe“, schreibt sie.|Regal und Rätselbuch|ab-bibliothek|M06-ALG-01 M07-VEK-02
apotheke|Apotheke|innen-laden|S|Apothekerin Frau Milli: Ein Gramm zu viel ist ein Gramm zu viel. Hier wird genau umgerechnet.|Kunde: Ich brauche etwas gegen Rechenfehler.|Milli, Mikro und Co.|ab-apotheke|M05-GRO-02 M07-ZEH-01
buchladen|Buchladen|innen-bibliothek|S|Buchhändler Herr Lesezeichen: Druckfrisch! Nur die Preisschilder muss ich noch ausrechnen.|Kundin: Ich lese immer die letzte Seite zuerst.|Bücher zum Paketpreis|ab-buchladen|M05-GRO-05 M07-PRO-01
bahnhof|Bahnhof|raum-bahnhof|S|Zugchefin Frau Gleis: Der Zug kommt alle neunzig Sekunden. Wir sind sehr stolz auf unseren Takt.|Reisender: Ich warte auf den Zug nach Unendlich. Er hat Verspätung.|Fahrplan und Funktionen|ab-bahnhof|M05-DAT-03 M08-FKT-01
gueterbahnhof|Güterbahnhof|innen-lager|S|Lademeister Herr Waggon: Kisten rauf, Kisten runter. Aber passt alles in den Waggon?|Lokführerin: Meine Lok zieht fünfzig Kisten. Oder fünf sehr schwere.|Kisten für den Güterzug|ab-gueterbahnhof|M06-GEO-06 M08-RAU-01
sparkasse|Bank|innen-rathaus|S|Beraterin Frau Konto: Guthaben oder Schulden, das Vorzeichen macht den Unterschied.|Kunde: Ich spare auf ein Fahrrad. Noch vierzehn Wochen.|Kontostände und Zinsen|ab-bank|M05-INT-01 M07-ZIN-01
hotel|Hotel Nullstelle|raum-hotel|S|Portier Herr Schlüssel: Willkommen! Zimmer null ist leider belegt. Wie immer.|Hotelgast: In Zimmer null brennt Licht, aber niemand macht auf. Ich habe leise Trompete gehört.|Zu jedem Gast ein Zimmer|ab-hotel|M05-KOM-01 M08-FKT-01
burg-palas|Burg Achsenburg|raum-burgsaal|S|Burgführerin Frau Zinne: Dieser Saal ist sechshundert Jahre alt. Der Grundriss ist trotzdem rechtwinklig!|Besucherin: Auf dem Bild da hängt der alte Torschlüssel noch am Gürtel der Burgvögtin. Ein Jahr später war er weg.|Der Plan des Rittersaals|ab-rittersaal|M05-GEO-03 M08-DRE-01
burg-palas|Burgverlies|raum-verlies|N|Restaurator Herr Meißel: Vorsicht, Stufe! In diesen Stein haben Gefangene Strichlisten geritzt.|Archäologin: Die Burgvögtin hat sechs Türen mit Aufgaben statt Schlüsseln gesichert. Diese hier war die erste.|Zeichen an der Wand|ab-verlies|M06-ALG-01 M08-POT-01
talstation|Standseilbahn|raum-seilbahn|S|Bahnwart Herr Seil: Ein Wagen fährt hoch, der andere hält das Gleichgewicht. Vor der Station kannst du einsteigen!|Fahrgast: Oben gleich links in den Burghof! Dort erzählt die Führung, was mit dem Burgtorschlüssel passiert ist.|Die Bahn am Hang|ab-seilbahn|M05-DAT-03 M08-GER-01
fernrohr|Fernrohr|raum-sternwarte|S|Astronomin Frau Linse: Von hier oben sehe ich die ganze Stadt als Gitter.|Junge: Ich habe unser Haus gefunden! Es steht links unten, also im dritten Quadranten.|Die Stadt von oben|ab-fernrohr|M05-GRO-04 M08-EXT-01
winzerhof|Winzerhof|innen-bauernhof|S|Winzerin Frau Rebe: Meine Reben stehen in Reihen. Abschreiten, messen, rechnen!|Erntehelfer: Zweihundert Reihen. Meine Füße wissen das genau.|Reihen im Weinberg|ab-winzerhof|M05-GEO-01 M08-ALG-01
weinkeller|Weinkeller|raum-weinkeller|S|Kellermeister Herr Fass: Traubensaft, nichts als Traubensaft! Und jedes Fass hat seinen Füllstand.|Kellerkatze: Miau. (Die Katze sitzt auf Fass Nummer sieben.)|Volle und leere Fässer|ab-weinkeller|M06-PROP-02 M07-ALG-04
kelter|Alte Weinpresse|raum-kelter|S|Museumswart Herr Balken: Diese Presse hat 1720 schon gequietscht. Pro Korb gibt sie gleich viel Saft.|Besucherin: Mein Uropa hat hier noch selbst gekurbelt. Danach ist er über die Burgmauer geklettert, weil das Tor zu war.|Körbe, Kurbel und Saft|ab-kelter|M05-GRO-05 M07-IND-01
losbude|Losbude|raum-bude|S|Losverkäuferin Frau Niete: Jedes Los eine Überraschung! Ich sage ehrlich, wie viele Nieten drin sind.|Mädchen: Ich habe einen Radiergummi gewonnen. Einen Radiergummi!|Lose und Häufigkeiten|ab-losbude|M05-KOM-01 M08-HFK-01
spiegelkabinett|Spiegelkabinett|raum-spiegel|S|Schausteller Herr Reflex: Welcher von uns bin ich? Ein Spiegelbild hat gleich lange Seiten, aber es steht verkehrt herum.|Verirrter Gast: Ich bin seit zehn Minuten hier drin. Oder seit zwanzig?|Bild und Spiegelbild|ab-spiegel|M06-SYM-01 M08-VIE-01
schiessbude|Dosenwerfen|raum-bude|S|Budenbesitzer Herr Scheppert: Zehn Dosen, drei Würfe. Punkte zählen musst du selbst!|Werferin: Neun Dosen! Die zehnte steht noch. Frechheit.|Punkte beim Dosenwerfen|ab-dosenwerfen|M05-INT-03 M08-HFK-01
zuckerwatte|Zuckerwatte|raum-bude|S|Verkäuferin Frau Fluff: Aus einem Löffel Zucker wird eine Wolke. Das Rezept ist reine Verhältnissache.|Kind: Meine Nase klebt!|Zucker im Verhältnis|ab-zuckerwatte|M06-FRAC-01 M07-PRO-01
messe-1|Messehalle I|raum-messe|S|Hallenchefin Frau Stand: Jeder Messestand bekommt seine Fläche. Quadratmeter für Quadratmeter.|Aussteller: Ich stelle Zirkel aus. Runde Sache.|Stände in Halle I|ab-messe-staende|M05-GEO-02 M08-BIN-01
messe-2|Messehalle II|raum-messe|S|Technikerin Frau Traverse: Oben hängen Lampen, unten liegen Kabel. Beides kostet Länge.|Besucher: Dieses Gerät findet Metall in dicken Mauern. Am Achsenstein hat es vorhin laut gepiept.|Kabel und Gleichungen|ab-messe-kabel|M05-GEO-01 M08-GLE-01
messe-3|Messehalle III|raum-messe|S|Statistiker Herr Balkendia: Wie viele Leute waren heute da? Meine Diagramme wissen es.|Besucherin: Ich zähle bestimmt doppelt. Ich war schon zweimal draußen.|Besucher im Diagramm|ab-messe-zahlen|M05-DAT-02 M08-DAT-01
schulzentrum|Schulzentrum|innen-schule|S|Hausmeister Herr Kreide: Neues Parkett für alle Klassenzimmer. Hilfst du mir beim Messen?|Schülerin: In der Pause spielen wir Schiffe versenken. Wer die Koordinaten vertauscht, trifft das eigene Boot.|Parkett verlegen|ab-schule|M05-GEO-02 M08-BIN-02
druckerei|Druckerei|innen-druckerei|S|Druckerin Frau Raster: Vergrößern, verkleinern, spiegeln. Und keine Tinte verschwenden!|Lehrling: Ich habe die Plakate zum Achsentag spiegelverkehrt gedruckt. Jetzt steht links rechts und rechts links.|Plakate im Maßstab|ab-druckerei|M05-GRO-04 M07-VEK-02
wasserturm|Wasserturm|raum-turm|S|Wasserwart Herr Pegel: Achtzig Stufen bis nach oben. Und jeden Morgen lese ich den Pegel ab.|Besucherin: Erst drei Aufgaben, dann achtzig Stufen. Diese Aussicht habe ich mir wirklich verdient.|Der Pegel im Turm|ab-wasserturm|M05-DAT-03 M08-GLE-01
kieswerk|Kieswerk|innen-autowerkstatt|S|Maschinistin Frau Schotter: Eine Ladung, zwei Ladungen. Der Lkw darf nicht zu schwer werden.|Fahrer: Mein Laster braucht dringend eine Dusche.|Kies und Fahrten|ab-kieswerk|M05-GRO-03 M07-IND-01
foerderturm|Förderturm|raum-turm|S|Steigerin Frau Winde: Das Förderband läuft immer gleich schnell. Damit kann man rechnen!|Praktikant: Ich darf den großen Hebel ziehen. Aber erst am Freitag.|Das Förderband|ab-foerderband|M05-GRO-05 M08-GER-01
gaertnerei|Gärtnerei|innen-gaertnerei|S|Gärtner Herr Setzling: Ein Drittel Tomaten, ein Viertel Gurken. Und der Rest?|Kundin: Haben Sie auch Quadratwurzeln? Ach so, die wachsen erst in Wurzelburg.|Beete aufteilen und berechnen|ab-gaertnerei|M06-FRAC-02 M07-DET-01
buehne|Bühne|raum-buehne|S|Regisseurin Frau Vorhang: Wer sitzt wo? Und in welcher Reihenfolge treten alle auf?|Schauspieler: Unser Stück heißt „Der unbekannte Dritte“. Darin suchen alle einen Schlüssel. Ich darf nicht verraten, wer ihn hat.|Wege auf der Bühne|ab-buehne|M05-KOM-01 M07-VEK-01
parkcafe|Parkcafé|innen-eisdiele|S|Kellner Herr Tablett: Drei Kakao, zwei Schorlen. Moment, ich rechne im Kopf.|Spaziergängerin: Der Teich ist rechteckig. Die Enten stört das nicht.|Bestellung zusammenfassen|ab-parkcafe|M05-GRO-05 M08-ALG-01
sportheim|Sportheim|innen-vereinsheim|S|Platzwartin Frau Eckfahne: Tore, Gegentore, Punkte. Unsere Tabelle braucht Hilfe.|Torwart: Heute spielt Links gegen Rechts. Ich wohne genau auf der y-Achse und stehe deshalb im Tor.|Tabelle der Liga|ab-sportheim|M05-INT-01 M08-EXT-01
fliesenhandel|Fliesenhandel|raum-fliesen|S|Händler Herr Fuge: Raute, Drache, Trapez: Bei uns gibt es Fliesen in jeder Form!|Bauherrin: Ich will ein Bad ohne einen einzigen rechten Winkel.|Fliesen in jeder Form|ab-fliesen|M06-GEO-04 M08-VIE-01
baumarkt|Baumarkt|innen-baumarkt|S|Beraterin Frau Schraubzwinge: Zweimal messen, einmal sägen. Das ist das ganze Geheimnis.|Heimwerker: Ich habe einmal gemessen und zweimal gesägt.|Platten und Dreiecke|ab-baumarkt|M06-GEO-05 M08-DRE-02
rathaus|Uhrwerk im Rathausturm|raum-turm|N|Uhrmacherin Frau Unruh: Pst, ich zähle die Schläge! Zwölf große Zahnräder drehen sich hier, und keines darf stehen bleiben.|Turmfalke: Kiek! (Er sitzt auf einem Balken. Darin ist eingeritzt: „Drei Aufgaben, kein Schlüssel“.)|Zahnräder und Zeit|ab-uhrwerk|M05-WIN-01 M07-IND-01
fliesenhandel|Fliesenmosaik-Hof|raum-fliesen|N|Mosaiklegerin Frau Splitt: Jede Fliese hat ihren Platz. Und ihr Spiegelbild liegt genau gegenüber.|Lehrling: Das Mosaik zeigt einen Schlüssel, wenn man weit genug weg steht. Mir fehlt leider noch eine Raute.|Das große Mosaik|ab-mosaik|M06-SYM-01 M07-WIN-02
buehne|Requisitenkeller|raum-buehne|N|Requisiteurin Frau Fundus: Drei Hüte, vier Mäntel, zwei Bärte. Wie viele Verkleidungen ergibt das?|Pappdrache: (Er schaut grimmig. Er ist aus Karton.)|Kostüme und Preise|ab-requisiten|M05-KOM-01 M07-PRO-01
`;

const WURZELBURG = `
burg-palas|Wurzelburg|raum-burgsaal|S|Kastellan Herr Zugbrücke: Willkommen auf der Wurzelburg! Die Dielen sind aus dem Holz der Alten Wurzel.|Hofnärrin: Warum ist der Ritter eckig? Weil er im Quadrat springt!|Holz für den Rittersaal|wb-rittersaal|M09-PYT-01 M09-RAU-01
burg-palas|Burgverlies|raum-verlies|N|Kerkermeisterin Frau Riegel: Keine Sorge, hier sitzt nur noch der Staub. Und ein paar Wurzeln.|Fledermaus: Fiep. (Sie hängt achsensymmetrisch an der Decke.)|Das Zahlenschloss im Verlies|wb-verlies|M09-LGS-01 M08-GLE-01
torwache|Torwache|raum-turm|S|Torwächter Herr Hellebarde: Halt, wer da? Ach, du bist es. Zähl bitte die Besucher mit.|Botin: Ich habe eine Nachricht für die Burg. Leider regnete es auf die Tinte.|Besucher am Tor|wb-torwache|M08-DAT-01 M09-WKT-01
foersterei|Försterei|innen-foersterhuette|S|Förster Herr Farn: Ich grüße jeden Baum nach seinem Umfang. Die dicken zuerst.|Waldläuferin: Der Weg zur Alten Wurzel? Immer den Laternen nach.|Karte des Wurzelwalds|wb-foersterei|M09-KRE-01 M09-VEK-01
hoehle|Tropfsteinhöhle|raum-hoehle|S|Höhlenforscherin Frau Sinter: Ein Tropfstein wächst einen Millimeter in zehn Jahren. Geduld lohnt sich.|Kind: Hallo! Hallo! Hallo! Das Echo antwortet!|Wie Tropfsteine wachsen|wb-hoehle|M07-ZEH-02 M09-WUR-01
holzlager|Holzlager|innen-schreinerei|S|Sägemeister Herr Span: Bretter, Balken, Latten. Aber im richtigen Winkel, bitte!|Tischlerin: Ich rieche nur noch Harz. Herrlich.|Winkel an der Säge|wb-saegewerk|M09-PYT-01 M07-WIN-02
wurzelloch|Wurzelkammer|raum-wurzel-1|S|Gräber Herr Maulwurf: Du bist unter der Alten Wurzel! Jeder Strang teilt sich in zwei, und die teilen sich wieder.|Glühwurm: Blink. Blink-blink. Blink.|Verzweigte Wurzeln|wb-wurzelkammer|M09-WUR-02 M08-POT-01
steinbruch|Steinbruch|innen-autowerkstatt|S|Sprengmeisterin Frau Granit: Heute wird nicht gesprengt, heute wird vermessen.|Geologe: Dieser Stein ist älter als alle Schulbücher zusammen.|Blöcke aus dem Bruch|wb-steinbruch|M09-RAU-01 M09-STR-02
kran|Kran|raum-turm|S|Kranführer Herr Haken: Jede Last braucht ihr Gegengewicht. Doppelter Abstand, halbes Gewicht!|Lehrling: Ich darf hier nur gucken. Und Kaffee holen.|Last und Gegengewicht|wb-kran|M07-IND-01 M09-PYT-01
steinmetz|Steinmetz|raum-steinmetz|S|Steinmetzin Frau Kante: Aus dem Block wird ein Quader, aus dem Quader eine Bank. Und wie lang ist die Diagonale?|Kunde: Ich möchte eine Statue von meinem Dackel.|Quader schleifen|wb-steinmetz|M09-RAU-01 M09-FLA-01
umspannwerk|Umspannwerk|raum-umspannwerk|S|Technikerin Frau Volt: Neun Windräder, ein Netz. Ich passe auf, dass alles im Verhältnis bleibt.|Elektriker: Bitte nichts anfassen. Auch nicht das. Und das erst recht nicht!|Strom aus Wind|wb-umspannwerk|M07-ZEH-01 M09-KRE-01
rathaus|Rathaus|innen-rathaus|S|Bürgermeister Herr Moos: Die Stadt wächst wie ein Baum: außen jung, innen alt. Meine Akten auch.|Bürgerin: Ich beantrage eine Hausnummer mit Nachkommastelle.|Akten der Waldstadt|wb-rathaus|M08-DAT-01 M09-LIN-01
rathaus|Brunnengang|raum-wurzel-2|N|Brunnenmeisterin Frau Tiefe: Über uns liegt der Wurzelplatz. Hörst du das Wasser?|Steinmännchen: (Es sagt nichts. Es lächelt nur.)|Wasser unter dem Platz|wb-brunnengang|M09-KRE-01 M09-KRE-02
bibliothek|Bibliothek|innen-bibliothek|S|Bibliothekarin Frau Rinde: Papier war einmal Holz. Deshalb flüstern die Bücher hier wie Blätter.|Leser: Ich suche den zweiten Band. Der erste endet mit einem Gleichheitszeichen.|Bücher aus dem Wald|wb-bibliothek|M09-ZAH-01 M08-ALG-01
bibliothek|Bibliothekskeller|raum-wurzel-3|N|Archivar Herr Staub: Die ältesten Bücher haben Wurzeln geschlagen. Wirklich!|Nachteule: Schuhu. Der Schlüssel liegt immer unter dem dritten Buch.|Die geheime Formel|wb-geheime-formel|M08-BIN-02 M09-WUR-02
cafe|Café Wurzelwerk|innen-eisdiele|S|Wirtin Frau Möhre: Karottenkuchen, was sonst? Ein Achtel für dich, drei Achtel für mich.|Stammgast: Der Kakao kommt hier in Halblitertassen.|Karottenkuchen teilen|wb-cafe|M09-KRE-02 M08-BRG-01
baeckerei|Bäckerei|innen-baeckerei|S|Bäckerin Frau Kruste: Wurzelbrot ist verdreht, aber die Mengen sind gerade.|Kunde: Noch warm! Das schafft es nie bis nach Hause.|Wurzelbrot backen|wb-baeckerei|M07-IND-01 M09-KRE-01
kirche|Kirche|innen-kirche|S|Organist Herr Pfeife: Halbe Länge, doppelte Tonhöhe. So einfach ist eine Orgel.|Besucherin: Das Holzdach sieht aus wie ein umgedrehtes Schiff.|Pfeifen und Längen|wb-kirche|M07-IND-01 M09-STR-02
gasthaus|Zur Alten Wurzel|innen-vereinsheim|S|Wirt Herr Zapfen: Kegelbahn hinten, Kasse vorne. Wer führt die Punkteliste?|Kegler: Alle neune! Na gut, sieben.|Punkte auf der Kegelbahn|wb-gasthaus|M08-HFK-01 M09-WKT-01
eisdiele|Eisdiele|innen-eisdiele|S|Eismacherin Frau Schmelz: Waldmeister, Himbeere, Fichtennadel. Und wie viele Kugeln?|Junge: Fichtennadel war ein Fehler.|Eis in Bechern|wb-eisdiele|M09-KRE-01 M08-HFK-01
riesenrad|Riesenrad|raum-gondel|S|Betreiber Herr Nabe: Vierundzwanzig Gondeln im Kreis. Zwischen zweien liegt immer derselbe Winkel.|Mitfahrerin: Von oben sieht der See aus wie eine Pfütze.|Winkel im Riesenrad|wb-riesenrad|M09-KRE-02 M09-KRE-01
losbude|Losbude|raum-bude|S|Losverkäufer Herr Glückspilz: Hier hängt aus, wie viele Gewinne im Eimer sind. Ehrlich währt am längsten!|Frau mit Teddy: Mein siebter Teddy. Ich brauche eine größere Wohnung.|Lose und Anteile|wb-losbude|M09-WKT-02 M08-HFK-01
geisterbahn|Geisterbahn|raum-geisterbahn|S|Gespenst Frau Schauder: Buuuh! Entschuldigung, Berufskrankheit. Hilfst du mir mit den Schienen?|Skelett: Klapper, klapper. Ich bin nur Deko.|Schienen im Dunkeln|wb-geisterbahn|M09-LIN-02 M07-WIN-01
mandeln|Gebrannte Mandeln|raum-bude|S|Verkäufer Herr Krokant: Heute zehn Prozent weniger, morgen zehn Prozent mehr. Nur der Kessel dreht sich immer gleich.|Kundin: Ich rieche das seit dem Bahnhof.|Mandeln im Angebot|wb-mandeln|M07-PRO-01 M09-KRE-02
bauernhof|Hof Knollinger|innen-bauernhof|S|Bäuerin Frau Knollinger: Kartoffeln, Rüben, Sellerie. Alles, was Wurzeln hat, wächst bei mir.|Hofhund: Wuff! (Er bewacht die Rüben.)|Felder am Waldrand|wb-hof|M09-FLA-01 M07-DET-01
hofscheune|Scheune|innen-scheune|S|Knecht Herr Garbe: Der Giebel ist ein Dreieck, das Dach hängt schief. Wer hat das so gebaut?|Schwalbe: Zwitscher! Das Nest hängt im Giebel.|Das schiefe Scheunendach|wb-scheune|M09-PYT-01 M07-WIN-02
leuchtturm|Leuchtturm|raum-turm|S|Leuchtturmwärterin Frau Blink: Alle zwölf Sekunden ein Licht. Dazwischen peile ich Boote und Stege an.|Seebär: Ahoi! Früher war der See noch größer. Oder ich kleiner.|Peilung vom Turm|wb-leuchtturm|M09-STR-02 M07-WIN-01
hafenkontor|Hafenkontor|innen-post|S|Kontorist Herr Frachtbrief: Jede Kiste hat ein Gewicht, jedes Gewicht einen Preis.|Matrosin: Wir legen erst ab, wenn die Rechnung stimmt.|Fracht und Porto|wb-hafenkontor|M09-LGS-01 M07-PRO-01
fischhalle|Fischhalle|innen-lager|S|Händlerin Frau Forelle: Frisch aus dem See! Kiste auf, Eis rein, Kiste zu.|Möwe: Kreisch! (Sie hat einen Plan.)|Kisten voller Fisch|wb-fischhalle|M07-IND-01 M09-RAU-01
bootsbau|Bootsbau|raum-boot|S|Bootsbauer Herr Kiel: Erst baue ich ein Modell, dann das Boot. Dabei wächst jede Länge mit demselben Faktor.|Ruderin: Meins fährt im Kreis.|Vom Modell zum Boot|wb-bootsbau|M09-STR-01 M09-PYT-01
strandbad|Strandbad|innen-freibad|S|Bademeisterin Frau Bahn: Wassertemperatur neunzehn Grad. Gestern waren es noch siebzehn.|Schwimmer: Brrr. Erfrischend nennt man das.|Temperaturen am See|wb-strandbad|M07-DAT-01 M09-KRE-01
bootsverleih|Bootsverleih|raum-boot|S|Verleiherin Frau Paddel: Eine Stunde, zwei Stunden. Die Preise sind direkt proportional zur Freude.|Urlauber: Ich wollte nur ein Tretboot. Jetzt bin ich Kapitän.|Boote zum Stundenpreis|wb-bootsverleih|M08-FKT-01 M09-LIN-01
sprungturm|Sprungturm|raum-turm|N|Trainer Herr Köpper: Drei Meter, fünf Meter, zehn Meter. Und wo ist der höchste Punkt im Sprung?|Springerin: Ich zähle bis drei. Dann noch einmal. Dann springe ich.|Der höchste Punkt im Sprung|wb-sprungturm|M08-EXT-01 M09-PYT-02
strandkiosk|Strandkiosk|innen-laden|S|Kioskbesitzer Herr Pommes: Rot-weiß macht zwei Euro neunzig. Hast du es passend?|Kind: Ich habe nur Muscheln dabei.|Preise am Strand|wb-strandkiosk|M09-LGS-02 M07-PRO-01
schule|Waldschule|innen-schule|S|Lehrerin Frau Kastanie: Heute stehen Wurzeln auf dem Stundenplan. Erst im Heft, danach draußen im Wald.|Schüler: Unsere Klassenpflanze ist jetzt höher als die Tafel.|Mathestunde im Wald|wb-waldschule|M09-WUR-01 M08-BIN-01
bahnhof|Bahnhof|raum-bahnhof|S|Bahnhofsvorsteherin Frau Weiche: Willkommen in Wurzelburg, Endstation! Danach kommt nur noch Wald.|Reisende: Ich habe drei Koffer. In einem ist mein Mathebuch.|Züge nach Plan|wb-bahnhof|M09-LIN-01 M07-IND-01
vermessungsamt|Vermessungsamt|raum-vermessung|S|Vermesserin Frau Lot: Wir messen alles: Straßen, Grundstücke und einmal sogar eine Katze.|Praktikantin: Die Katze war 46 cm lang. Ohne Schwanz.|Die neue Stadtkarte|wb-vermessungsamt|M09-VEK-01 M09-STR-02
glaserei|Glaserei|raum-glaserei|S|Glaser Herr Splitter: Rauten, Dreiecke, Drachen: Aus Resten mache ich Kirchenfenster.|Kundin: Mein Fenster ist leider ein Fußballfan.|Bunte Scheiben|wb-glaserei|M08-VIE-01 M09-PYT-01
supermarkt|Supermarkt|innen-supermarkt|S|Filialleiterin Frau Regal: Zwanzig Prozent auf alles, was grün ist!|Kunde: Gilt das auch für die Wände?|Prozente im Angebot|wb-supermarkt|M07-PRO-01 M09-WKT-02
postamt|Post|innen-post|S|Postbote Herr Marke: Großbrief oder Päckchen? Das Maßband entscheidet.|Kundin: Ich schicke eine Eichel an meine Schwester. Sie wohnt in Achsenburg.|Pakete und Wege|wb-postamt|M09-VEK-01 M09-RAU-01
museum|Museum|raum-museum|S|Kuratorin Frau Vitrine: Unser ältestes Stück ist ein Rechenbrett. Es funktioniert noch!|Besucher: Der Dinosaurier fehlt mir ein bisschen.|Schätze der Rechenkunst|wb-museum|M09-ZAH-01 M09-WUR-01
vermessungsamt|Kartenraum|raum-vermessung|N|Kartografin Frau Legende: Eine Karte im Maßstab eins zu eins wäre genau. Leider passt sie in keine Schublade.|Praktikant: Ich habe mich im Kartenraum verlaufen. Peinlich.|Alte Karten|wb-kartenraum|M09-FLA-01 M09-STR-01
steinmetz|Stollen im Steinbruch|raum-hoehle|N|Bergmann Herr Grubenlicht: Glück auf! Jeder Meter Stollen ergibt eine Lore voll Steine.|Steinkauz: Kuwitt! (Er wohnt auf der Lampe.)|Loren im Stollen|wb-stollen|M07-IND-01 M09-PYT-01
strandbad|Bootshaus|raum-boot|N|Bootswartin Frau Dolle: Links ein Ruder, rechts ein Ruder. Liegen sie parallel, ist die Welt in Ordnung.|Wasserratte: Plitsch. (Weg ist sie.)|Ruder und Riemen|wb-bootshaus|M09-LIN-02 M08-GER-01
`;

/** Lesbare Beschreibung der Generatorfamilien auf Niveau 1 für den Auftragstext. */
const KOENNEN: Partial<Record<GeneratorId, string>> = {
  'M05-INT-01': 'Addiere und subtrahiere ganze Zahlen',
  'M05-INT-02': 'Multipliziere und dividiere ganze Zahlen',
  'M05-INT-03': 'Rechne mit ganzen Zahlen nach „Punkt vor Strich“',
  'M05-GRO-01': 'Wähle passende Einheiten',
  'M05-GRO-02': 'Rechne Größen in andere Einheiten um',
  'M05-GRO-03': 'Rechne mit Größen',
  'M05-GRO-04': 'Arbeite mit dem Maßstab',
  'M05-GRO-05': 'Rechne mit dem Dreisatz',
  'M05-GEO-01': 'Berechne den Umfang von Rechtecken und Quadraten',
  'M05-GEO-02': 'Berechne den Flächeninhalt von Rechtecken und Quadraten',
  'M05-GEO-03': 'Berechne den Flächeninhalt zusammengesetzter Figuren',
  'M05-FIG-02': 'Erkenne parallele und senkrechte Geraden',
  'M05-FIG-03': 'Bestimme Radius und Durchmesser',
  'M05-FIG-04': 'Erkenne ebene Figuren an ihrer Form',
  'M05-WIN-01': 'Benenne Winkelarten',
  'M05-WIN-02': 'Berechne Neben- und Scheitelwinkel',
  'M05-KOS-01': 'Lies Koordinaten ab',
  'M05-KOM-01': 'Bestimme die Anzahl der Möglichkeiten',
  'M05-DAT-01': 'Lies Säulendiagramme ab',
  'M05-DAT-02': 'Lies Kreisdiagramme ab',
  'M05-DAT-03': 'Lies Liniendiagramme ab',
  'M06-FRAC-01': 'Kürze und erweitere Brüche',
  'M06-FRAC-02': 'Addiere und subtrahiere Brüche',
  'M06-PROP-01': 'Untersuche Zuordnungen',
  'M06-PROP-02': 'Rechne mit direkt proportionalen Zuordnungen',
  'M06-PROP-03': 'Rechne mit Prozenten',
  'M06-GEO-01': 'Berechne den Flächeninhalt von Dreiecken',
  'M06-GEO-02': 'Berechne den Flächeninhalt von Parallelogrammen',
  'M06-GEO-03': 'Berechne den Flächeninhalt von Trapezen',
  'M06-GEO-04': 'Berechne den Flächeninhalt von Drachenvierecken und Rauten',
  'M06-GEO-05': 'Berechne zusammengesetzte Flächen',
  'M06-GEO-06': 'Berechne den Oberflächeninhalt von Würfeln und Quadern',
  'M06-ALG-01': 'Berechne Termwerte',
  'M06-ALG-02': 'Forme Terme um',
  'M06-ALG-03': 'Löse Gleichungen',
  'M06-SYM-01': 'Spiegle Punkte an einer Achse',
  'M06-SYM-02': 'Finde Symmetrieachsen',
  ...KOENNEN_7_BIS_9,
  ...KOENNEN_TERMSTADT,
};

/** Auftragstext aus den Generatorfamilien („Rechne mit Größen. Löse Gleichungen.“). */
export const koennenText = (generators: readonly GeneratorId[]): string => `${generators.map((g) => KOENNEN[g] ?? KOENNEN_7_BIS_9[g] ?? g).join('. ')}.`;

export interface OrtWelt {
  readonly welt: BlockWelt;
  readonly id: string;
  readonly buildingId: string;
  readonly side: DoorSide;
  readonly label: string;
  readonly raum: string;
  readonly person: { readonly id: string; readonly name: string; readonly text: string };
  readonly gast: { readonly id: string; readonly name: string; readonly text: string };
  readonly auftrag: { readonly title: string; readonly description: string; readonly szene?: string; readonly generators: readonly GeneratorId[] };
}

const teile = (s: string): { name: string; text: string } => {
  const i = s.indexOf(': ');
  return { name: s.slice(0, i), text: s.slice(i + 2) };
};

function lies(welt: OrtWelt['welt'], text: string): OrtWelt[] {
  const kurz = { termstadt: 'ts', achsenburg: 'ab', wurzelburg: 'wb' }[welt];
  return text.trim().split('\n').map((zeile) => {
    const [bau, label, raum, side, person, gast, title, szene, familien] = zeile.split('|') as [string, string, string, DoorSide, string, string, string, string, string];
    // Termstadt und die Häuserblöcke (GO-1) tragen laufende Nummern in den Gebäudekennungen und deshalb einen eigenen Kurznamen.
    const [name, gebaeude] = bau.split('=') as [string, string?];
    const slug = gebaeude ? `${kurz}-${name}` : `${kurz}-${bau}${side === 'S' || bau === 'sprungturm' ? '' : '-unten'}`;
    const generators = familien.split(' ') as GeneratorId[];
    return {
      welt,
      id: `innen-${slug}`,
      buildingId: gebaeude ? `bau-${welt === 'termstadt' ? 'termstadt-' : ''}${gebaeude}` : `bau-${bau}`,
      side,
      label,
      raum,
      person: { id: `npc-${slug}`, ...teile(person) },
      gast: { id: `npc-${slug}-gast`, ...teile(gast) },
      auftrag: { title, description: koennenText(generators), ...(szene === '-' ? {} : { szene }), generators },
    };
  });
}

export const ORTE_WELTEN: readonly OrtWelt[] = [...lies('achsenburg', ACHSENBURG), ...lies('wurzelburg', WURZELBURG), ...lies('termstadt', TERMSTADT), ...lies('achsenburg', BETRIEBE_ACHSENBURG), ...lies('wurzelburg', BETRIEBE_WURZELBURG)];
