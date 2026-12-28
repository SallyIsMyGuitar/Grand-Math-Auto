// Themenbezogene Denkanstöße nach einer falschen Antwort (E1). Texte dieses Pakets sind noch nicht fachlich freigegeben.
//
// Regeln: höchstens 100 Zeichen, Du-Form, Frage oder Tipp OHNE Behauptung über den Fehler, nie das Ergebnis.
// Je Familie gilt `alle` für jede Variante ohne eigenen Eintrag; `alle: null` = jede Variante braucht einen eigenen Eintrag.
// Varianteneinträge haben Vorrang; `null` heißt bewusst: Die allgemeine Meldung der Antwortprüfung ist hier besser.
// Kernaufgaben (Variante `geschichte:…`) haben freie Zahlen und Fragestellungen: Sie erhalten `alle` nur bei den Familien in
// GESCHICHTE_SICHER, sonst bleibt die allgemeine Meldung.
import type { GeneratorId } from './types';

export interface Denkanstoesse {
  readonly alle: string | null;
  readonly varianten?: Readonly<Record<string, string | null>>;
}

// Vorgegebene Texte
export const ZAHLENSTRAHL_0_1 = 'Zähle die gleich langen Abschnitte zwischen 0 und 1.';
export const ZAHLENSTRAHL = 'Überlege, wie viel ein Abschnitt zwischen zwei Teilstrichen wert ist.';
export const WURZEL_NEGATIV = 'Kann der Wert einer Quadratwurzel negativ sein?';
const PROZENT = 'Überlege, welcher Wert hier 100 % entspricht.';
const MASSSTAB = 'Achte darauf, ob du vom Plan zur Wirklichkeit oder von der Wirklichkeit zum Plan rechnest.';
const NENNER = 'Prüfe, ob die Brüche bereits denselben Nenner haben.';
const KOORDINATEN = 'Prüfe zuerst die waagerechte und dann die senkrechte Richtung.';

// Mehrfach verwendete Texte
const ZEILEN = 'Rechne jede Zeile selbst nach und vergleiche sie mit der Zeile davor.';
const UMFORMUNGEN = 'Prüfe jede Umformung einzeln, zum Beispiel mit einer Zahl für die Variable.';
const PUNKT_STRICH = 'Welche Rechnung kommt zuerst dran? Denk an Klammern und Punkt vor Strich.';
const EINHEITEN = 'Bringe zuerst alle Angaben in dieselbe Einheit.';
const FLAECHENEINHEIT = 'Überlege an einem Quadrat: Wie viele cm² passen in 1 dm²?';
const RAUMEINHEIT = 'Überlege an einem Würfel: Wie viele cm³ passen in 1 dm³?';
const TEILFLAECHEN = 'Kannst du die Figur in einfache Teilfiguren zerlegen oder zu einem Rechteck ergänzen?';
const UMSTELLEN = 'Schreibe die Formel auf und setze ein, was du kennst. Was ist dann gesucht?';
const PROBE = 'Mache die Probe: Setze deine Zahl in die Gleichung ein.';
const BRUCHPROBE = 'Mache die Probe: Setze deine Zahl in die ursprüngliche Gleichung ein.';
const EINSETZEN = 'Setze die Zahl für die Variable ein und achte auf die Reihenfolge der Rechenschritte.';
const DISTRIBUTIV = 'Wird jeder Summand in der Klammer mit dem Faktor multipliziert?';
const GLEICHARTIG = 'Welche Glieder sind gleichartig? Nur sie darfst du zusammenfassen.';
const DREISATZ = 'Überlege zuerst, welcher Wert zu einem Stück oder einer Einheit gehört.';
const VERHAELTNIS = 'Mit welchem Faktor kommst du von einem Verhältnis zum anderen?';
const DIAGRAMM = 'Lies zuerst an der Achse ab, wie viel ein Schritt wert ist.';
const TAFEL = 'In jeder Zeile und jeder Spalte der Tafel ergeben die Teile zusammen die Summe.';
const RUNDEN = 'Schau auf die Ziffer rechts neben der Rundungsstelle.';
const GEGENPROBE = 'Rechne rückwärts und mache danach die Probe.';
const SPIEGELN = 'Punkt und Bildpunkt haben denselben Abstand von der Spiegelachse.';
const WINKELSUMME = 'Überlege, wie groß alle Innenwinkel zusammen sind.';
const PYTHAGORAS = 'Welche Seite liegt dem rechten Winkel gegenüber? Das ist die Hypotenuse.';
const LAPLACE = 'Zähle zuerst alle möglichen Ergebnisse und dann die günstigen.';
const HAEUFIGKEIT = 'Überlege, welche Anzahl zum Ganzen gehört und welche nur zu einem Teil.';
const SEITENPAARE = 'Welche Strecken gehören zusammen? Beide Strecken ab Z oder beide auf den Parallelen.';
const GERADE = 'Setze die Koordinaten eines Punktes ein und prüfe, ob die Gleichung stimmt.';
const STEIGUNG = 'Wie weit gehst du nach rechts und wie weit dabei nach oben oder unten?';
const SKIZZE = 'Zeichne eine Skizze und trage alles ein, was du kennst.';
const KONSTRUKTION = 'Welche Eigenschaft hat diese besondere Linie?';
const ZAEHLEN = 'Überlege, wie viele Möglichkeiten es bei jedem Schritt gibt.';
const AUSSAGE_PRUEFEN = 'Prüfe jede Aussage einzeln: Findest du ein Gegenbeispiel?';
const VEKTOR = 'Wie weit geht der Pfeil waagrecht, wie weit senkrecht? Achte auf die Vorzeichen.';
const LGS = 'Setze deine Lösung in beide Gleichungen ein: Stimmen beide?';
const BINOM = 'Denk an die binomischen Formeln: Welche drei Glieder entstehen beim Quadrieren?';
const TRIG = 'Welche Seite liegt dem Winkel gegenüber, welche liegt an, welche ist die Hypotenuse?';
const KREISTEIL = 'Überlege, welcher Teil des ganzen Kreises es ist.';

export const DENKANSTOESSE: Readonly<Record<GeneratorId, Denkanstoesse>> = {
  // ----- Jgst. 5 und 6: ganze Zahlen, Brüche -----
  'M05-INT-01': { alle: 'Stell dir die Rechnung auf der Zahlengeraden vor: In welche Richtung geht es?', varianten: { kette: 'Rechne schrittweise von links nach rechts und achte auf jedes Vorzeichen.' } },
  'M05-INT-02': {
    alle: 'Achte auf die Vorzeichen: Wann wird ein Produkt oder ein Quotient negativ?',
    varianten: { 'sachkontext-gleichmaessige-aenderung': 'Die Änderung ist jede Minute oder Stunde gleich groß. Wie verteilst du sie?', 'sachkontext-gesamt-aenderung': 'Die gleiche Änderung wiederholt sich. Wie oft?' },
  },
  'M05-INT-03': { alle: PUNKT_STRICH, varianten: { 'sachkontext-quiz': 'Berechne zuerst getrennt, was dazukommt und was abgezogen wird.', 'sachkontext-konto': 'Berechne zuerst getrennt, was dazukommt und was abgezogen wird.' } },
  'M06-FRAC-01': {
    alle: 'Zähler und Nenner musst du immer mit derselben Zahl multiplizieren oder dividieren.',
    varianten: {
      kuerzen: 'Suche eine Zahl, durch die du Zähler und Nenner teilen kannst.',
      'bruchteil-kuerzen': 'Zähle zuerst alle Teile der Fläche und dann die gefärbten Teile.',
      'erweitern-zielnenner': 'Mit welcher Zahl wird der alte Nenner zum neuen Nenner?',
    },
  },
  'M06-FRAC-02': {
    alle: NENNER,
    varianten: Object.fromEntries(['standard', 'negative', 'integer', 'zero'].map((v) => [`gleichnamig-${v}`, 'Die Nenner sind schon gleich. Was machst du dann mit den Zählern?'])),
  },
  'M06-FRAC-03': {
    alle: 'Überlege zuerst, welche Rechenart hier vorkommt und welche Regel dazu gehört.',
    varianten: {
      'bruch-mal-bruch': 'Wie multiplizierst du zwei Brüche? Denk an Zähler und Nenner.',
      vorkuerzen: 'Schreibe alles auf einen Bruchstrich. Was kannst du dann kürzen?',
      'bruch-mal-zahl': 'Überlege, ob die ganze Zahl in den Zähler oder in den Nenner kommt.',
      'anteil-vom-anteil': 'Welche Rechenart steckt hinter „ein Anteil von einem Anteil“?',
      'division-zahl': 'Überlege, was beim Dividieren durch eine ganze Zahl mit dem Nenner passiert.',
      'division-bruch': 'Von welchem der beiden Brüche brauchst du den Kehrbruch?',
      'klammer-quotient': PUNKT_STRICH,
      'klammer-produkt': PUNKT_STRICH,
      'punkt-vor-strich': PUNKT_STRICH,
    },
  },
  // ----- Größen und Maßstab -----
  'M05-GRO-01': {
    alle: null,
    varianten: {
      'masszahl-einheit': 'Wird die Maßzahl größer oder kleiner, wenn die Einheit kleiner wird?',
      'einheit-waehlen': 'Vergleiche mit etwas, dessen Größe du kennst.',
      ...Object.fromEntries(['hohlmass', 'zeit', 'geld', 'laenge', 'masse'].map((g) => [`plausibel-${g}`, 'Vergleiche mit etwas, dessen Größe du kennst.'])),
      groesste: EINHEITEN,
      kleinste: EINHEITEN,
    },
  },
  'M05-GRO-02': { alle: 'Wird die Maßzahl größer oder kleiner, wenn du in die andere Einheit umrechnest?' },
  'M05-GRO-03': {
    alle: 'Achte auf die Einheiten: Rechnen kannst du erst, wenn sie zusammenpassen.',
    varianten: { vielfaches: 'Rechne schrittweise und mache zum Schluss einen Überschlag.', teilung: 'Mache die Probe mit der Umkehraufgabe.', summe: 'Schreibe die Zahlen stellengerecht untereinander.', differenz: 'Schreibe die Zahlen stellengerecht untereinander.' },
  },
  'M05-GRO-04': {
    alle: MASSSTAB,
    varianten: { 'massstab-bestimmen': 'Gib zuerst beide Längen in derselben Einheit an.', 'massstab-vergroesserung': 'Vergleiche beide Längen: Wie oft passt die kleinere in die größere?', vergroesserung: 'Bei einer Vergrößerung ist das Bild größer als das Original.' },
  },
  'M05-GRO-05': { alle: DREISATZ },
  // ----- Figuren, Umfang, Fläche, Oberfläche -----
  'M05-GEO-01': {
    alle: 'Zum Umfang gehören nur die Strecken am Rand der Figur.',
    varianten: { 'quadrat-seite-gesucht': 'Wie viele gleich lange Seiten hat ein Quadrat?', 'rechteck-seite-gesucht': 'Welche Seiten des Rechtecks sind gleich lang? Zieh ab, was du schon kennst.', 'zaun-einheiten': EINHEITEN },
  },
  'M05-GEO-02': {
    alle: 'Stell dir vor, du legst die Fläche mit gleich großen Quadraten aus.',
    varianten: {
      'rechteck-seite-gesucht': 'Wie erhältst du die Fläche aus den Seiten? Rechne jetzt rückwärts.',
      'seite-vervielfacht': 'Berechne zuerst die neue Seitenlänge.',
      'sachaufgabe-fliesen': 'Wie viele Fliesen passen in eine Reihe? Achte auf die Einheiten.',
      'umrechnung-flaeche': EINHEITEN,
      'einheiten-gemischt': EINHEITEN,
    },
  },
  'M05-GEO-03': {
    alle: TEILFLAECHEN,
    varianten: { 'einheiten-einfach': FLAECHENEINHEIT, 'mehrstufig-einheiten': FLAECHENEINHEIT, 'quadrate-zaehlen': 'Wie groß ist die Fläche eines einzigen Kästchens?', aussparung: 'Die Aussparung gehört nicht zur Figur. Was machst du mit ihrer Fläche?', 'sachaufgabe-grundstueck': 'Zerlege oder ergänze die Figur und achte zum Schluss auf die Einheit.' },
  },
  'M06-GEO-01': {
    alle: 'Welche Höhe gehört zu welcher Grundseite? Sie stehen senkrecht aufeinander.',
    varianten: { 'hoehe-gesucht': UMSTELLEN, 'grundseite-gesucht': UMSTELLEN, 'einheiten-umrechnung': EINHEITEN },
  },
  'M06-GEO-02': {
    alle: 'Welche Höhe gehört zu welcher Seite? Sie stehen senkrecht aufeinander.',
    varianten: { 'seite-gesucht': UMSTELLEN, 'hoehe-gesucht': UMSTELLEN, 'einheiten-umrechnung': EINHEITEN, 'zweites-paar': 'Der Flächeninhalt bleibt gleich, egal welche Seite du als Grundseite nimmst.' },
  },
  'M06-GEO-03': {
    alle: 'Welche beiden Seiten des Trapezes sind parallel? Ihre Summe brauchst du.',
    varianten: { 'hoehe-gesucht': UMSTELLEN, 'seite-gesucht': UMSTELLEN, 'umkehr-mit-einheiten': EINHEITEN, 'einheiten-umrechnung': EINHEITEN, 'seite-aus-beziehung': 'Bestimme zuerst die Länge der zweiten parallelen Seite.' },
  },
  'M06-GEO-04': {
    alle: 'Welche Strecken sind die Diagonalen? Vergleiche die Figur mit dem Rechteck außen herum.',
    varianten: { 'diagonale-gesucht': UMSTELLEN, 'teilstrecken-raute': 'Wie lang sind die ganzen Diagonalen? M teilt sie in Teilstrecken.', 'teilstrecken-drachenviereck': 'Wie lang sind die ganzen Diagonalen? M teilt sie in Teilstrecken.', 'sachaufgabe-einheiten': EINHEITEN },
  },
  'M06-GEO-05': { alle: 'Zerlege die Figur: Welche Teilflächen kommen dazu, welche fallen weg?', varianten: { 'giebelwand-einheiten': EINHEITEN } },
  'M06-GEO-06': { alle: 'Stell dir das Netz vor: Wie viele Flächen gibt es und welche sind gleich groß?', varianten: { 'wuerfel-umrechnung': 'Berechne eine Fläche, zähle alle Flächen und achte auf die Einheit.', 'quader-netz-einheiten': EINHEITEN } },
  // ----- Terme, Gleichungen -----
  'M06-ALG-01': {
    alle: 'Überlege, wofür die Variable steht und was mit ihr gerechnet wird.',
    varianten: {
      'term-zuordnung': 'Übersetze den Text Schritt für Schritt: Was geschieht zuerst mit x?',
      ...Object.fromEntries(['termwert-ganzzahl', 'termwert-natuerlich', 'termwert-dezimal', 'termwert-klammer', 'termwert-mehrfach', 'wertetabelle', 'geometrie-zusammenhang'].map((v) => [v, EINSETZEN])),
      ...Object.fromEntries(['sachkontext-schwimmbad', 'sachkontext-kino', 'sachkontext-fahrrad', 'darstellungswechsel'].map((v) => [v, 'Welcher Betrag fällt nur einmal an, welcher für jedes Stück?'])),
    },
  },
  'M06-ALG-02': {
    alle: 'Setze eine Zahl für x ein und vergleiche die Werte der Terme.',
    varianten: {
      zusammenfassen: GLEICHARTIG,
      'summanden-umformen': GLEICHARTIG,
      ausmultiplizieren: DISTRIBUTIV,
      'rechengesetze-kombinieren': DISTRIBUTIV,
      ausklammern: 'Mache die Probe: Multipliziere deinen Term wieder aus.',
      gegenbeispiel: 'Setze die Zahl in beide Terme ein. Welche Werte erhältst du?',
      'fehler-erkennen': 'Multipliziere die Klammer selbst aus und vergleiche.',
    },
  },
  'M06-ALG-03': {
    alle: PROBE,
    varianten: {
      grundmengenpruefung: 'Löse zuerst die Gleichung. Gehört die Zahl dann zur Grundmenge?',
      zahlraetsel: GEGENPROBE,
      'sachaufgabe-ticket': 'Was wird nur einmal bezahlt? Rechne vom Gesamtpreis aus rückwärts.',
      'sachaufgabe-fass': 'Rechne rückwärts: Wie viel wurde insgesamt aus dem Fass entnommen?',
      'sachaufgabe-kiste': 'Rechne rückwärts: Was wiegen alle Teile ohne die Kiste?',
    },
  },
  // ----- Proportionalität, Prozent -----
  'M06-PROP-01': {
    alle: 'Was geschieht mit der zweiten Größe, wenn sich die erste verdoppelt?',
    varianten: {
      'graph-ablesen': 'Geh von der markierten Stelle senkrecht zum Graphen und dann waagrecht zur Achse.',
      'faktor-bestimmen': 'Bilde den Quotienten y : x für ein Wertepaar.',
      'tabelle-ergaenzen': 'Welcher y-Wert gehört zu x = 1? Damit kannst du weiterrechnen.',
      'tabelle-pruefen': 'Bilde für jedes Wertepaar den Quotienten und vergleiche.',
      'fehlerhafte-tabelle': 'Bilde für jedes Wertepaar den Quotienten und vergleiche.',
      'graph-auswahl': 'Welcher Punkt gehört zu jeder direkt proportionalen Zuordnung?',
      gegenbeispiel: 'Bilde bei jeder Angabe den Quotienten der beiden Größen und vergleiche.',
    },
  },
  'M06-PROP-02': {
    alle: DREISATZ,
    varianten: { 'verhaeltnisgleichung-auswahl': 'Welche Größen stehen jeweils im Zähler, welche im Nenner?', 'verhaeltnisgleichung-loesen': VERHAELTNIS, 'verhaeltnisgleichung-kuerzen': VERHAELTNIS, 'verhaeltnisgleichung-sachkontext': VERHAELTNIS },
  },
  'M06-PROP-03': { alle: PROZENT, varianten: { 'prozentstreifen-ablesen': 'Der ganze Streifen entspricht 100 %. Welcher Teil ist gesucht?' } },
  // ----- Daten und Zählen -----
  'M05-DAT-01': {
    alle: DIAGRAMM,
    varianten: { unterschied: 'Lies beide Werte genau ab und vergleiche sie dann.', summe: 'Lies jeden Wert einzeln ab. Hast du alle addiert?', 'zusammen-vergleich': 'Lies jeden Wert einzeln ab und lies dann die Frage noch einmal.', spannweite: 'Suche den größten und den kleinsten Wert im Diagramm.' },
  },
  'M05-DAT-02': {
    alle: 'In wie viele gleich große Teile ist der Kreis geteilt?',
    varianten: { 'gesamt-aus-teil': 'Welche Anzahl gehört zu einem einzigen Teil des Kreises?', 'unterschied-anzahl': 'Welche Anzahl gehört zu einem einzigen Teil des Kreises?' },
  },
  'M05-DAT-03': {
    alle: 'Geh vom Zeitpunkt senkrecht zum Punkt und dann waagrecht zur Achse.',
    varianten: { 'hoechster-wert': 'Suche den Punkt, der am weitesten oben liegt.', 'groesster-anstieg': 'Wo steigt die Linie am steilsten?', zunahme: 'Lies beide Werte genau ab und vergleiche sie dann.', abnahme: 'Lies beide Werte genau ab und vergleiche sie dann.' },
  },
  'M05-DAT-04': { alle: TAFEL },
  'M05-KOM-01': {
    alle: ZAEHLEN,
    varianten: {
      'baum-zaehlen': 'Zähle die Enden der Äste am Baumdiagramm.',
      'baum-ergaenzen': 'Geh jeden Ast entlang: Welche Möglichkeit kommt dort noch nicht vor?',
      'baum-ohne-wiederholung': 'Eine Person kann nicht beide Ämter haben. Wie viele bleiben für das zweite?',
      plaetze: 'Wer schon einen Platz hat, scheidet aus. Wie viele bleiben für den nächsten?',
      'ziffern-drei': 'Wie viele Ziffern stehen für die nächste Stelle noch zur Wahl?',
      'ziffern-zwei': 'Wie viele Ziffern stehen für die nächste Stelle noch zur Wahl?',
    },
  },
  // ----- Winkel, Kreis, Koordinaten, Symmetrie, Konstruktion -----
  'M05-FIG-01': {
    alle: 'Verlängere die Linie in Gedanken: Hat sie einen Anfang und ein Ende?',
    varianten: { zugehoerigkeit: 'Verlängere die Gerade in Gedanken: Welche Punkte liegen genau darauf?', 'anzahl-wahr': 'Prüfe jede Aussage einzeln: Liegt der Punkt auf der Geraden?', 'gerade-und-strecke': 'Eine Strecke endet an ihren Endpunkten, eine Gerade nicht.' },
  },
  'M05-FIG-02': {
    alle: 'Vergleiche, wie viele Kästchen die Geraden nach rechts und nach oben gehen.',
    varianten: { abstand: 'Der Abstand wird immer senkrecht zur Geraden gemessen.', 'abstand-parallelen': 'Der Abstand wird immer senkrecht zu den Geraden gemessen.', 'punkt-mit-abstand': 'Der Abstand wird immer senkrecht zur Geraden gemessen.', schreibweise: 'Was bedeuten die Zeichen ∥ und ⊥? Vergleiche mit dem Bild.', 'schreibweise-verneinung': 'Was bedeuten die Zeichen ∥ und ⊥? Vergleiche mit dem Bild.' },
  },
  'M05-FIG-03': {
    alle: 'Überlege, wie Radius und Durchmesser zusammenhängen.',
    varianten: { begriff: 'Geht das farbige Element durch M? Wo beginnt es und wo endet es?', mittelpunktabstand: 'Wie weit ist es von jedem Mittelpunkt bis zum Berührpunkt?', reihe: 'Wie breit ist eine einzige Scheibe an ihrer dicksten Stelle?' },
  },
  'M05-FIG-04': {
    alle: 'Vergleiche die Seiten und die Winkel der Figur.',
    varianten: { 'dreieck-winkel': 'Schau auf den größten Winkel des Dreiecks.', 'dreieck-seiten': 'Vergleiche die Längen der drei Seiten.', 'viereck-eigenschaft': 'Zeichne ein Beispiel. Gilt die Aussage auch noch, wenn du es veränderst?' },
  },
  'M05-WIN-01': {
    alle: 'Vergleiche den Winkel mit einem rechten und mit einem gestreckten Winkel.',
    varianten: { scheitel: 'Wo treffen sich die beiden Schenkel?', bezeichnung: 'Lauf gegen den Uhrzeigersinn. Der Scheitel steht in der Mitte.', 'bezeichnung-ueberstumpf': 'Lauf gegen den Uhrzeigersinn. Der Scheitel steht in der Mitte.' },
  },
  'M05-WIN-02': { alle: 'Welche Winkel sind gleich groß, welche bilden zusammen einen gestreckten Winkel?' },
  'M05-KOS-01': { alle: KOORDINATEN, varianten: { quadrant: 'Achte auf die Vorzeichen beider Koordinaten.', verschieben: 'Welche Koordinate ändert sich bei dieser Verschiebung?', 'rechteck-ergaenzen': 'Gegenüberliegende Seiten sind parallel. Welche Koordinaten stimmen dann überein?' } },
  'M06-SYM-01': {
    alle: SPIEGELN,
    varianten: { eigenschaft: 'Was bleibt beim Spiegeln gleich, was ändert sich?', winkeltreue: 'Winkel bleiben beim Spiegeln gleich groß. Welche Teilwinkel kennst du?', laengentreue: 'Strecken bleiben beim Spiegeln gleich lang. Welche Seiten kennst du?', 'achse-diagonal': 'Zähle, wie weit P in jeder Richtung von der Achse entfernt ist.' },
  },
  'M06-SYM-02': {
    alle: 'Stell dir vor, du faltest die Figur: Liegen beide Hälften genau aufeinander?',
    varianten: { 'spitze-halbiert': 'Was macht die Symmetrieachse mit dem Winkel an der Spitze?', 'basis-halbiert': 'Was macht die Symmetrieachse mit der Basis?', basiswinkel: 'Welche Winkel liegen beim Falten genau aufeinander?', 'basiswinkel-45': 'Was macht die Diagonale mit den Winkeln des Quadrats?', 'achsen-lage': 'Skizziere die Vierecke und zeichne alle Symmetrieachsen ein.' },
  },
  'M06-KON-01': {
    alle: KONSTRUKTION,
    varianten: { eigenschaft: AUSSAGE_PRUEFEN, 'naechster-schritt': 'Welche Punkte brauchst du noch, um die gesuchte Linie zu zeichnen?', reihenfolge: 'Welcher Schritt braucht Punkte, die ein anderer Schritt erst liefert?', erkennen: 'Wo wurde der Zirkel eingestochen? Welche Abstände sind dadurch gleich?', 'anwenden-lot': 'In welchem Winkel trifft ein Lot auf die Gerade?' },
  },
  // ----- Jgst. 7 -----
  'M07-POT-01': {
    alle: 'Schreibe die Potenz als Produkt: Was ist die Basis, was der Exponent?',
    varianten: {
      vorzeichen: 'Zähle bei jeder Potenz, wie viele negative Faktoren sie hat.',
      'negative-basis': 'Schreibe die Potenz als Produkt und zähle die negativen Faktoren.',
      'minus-ohne-klammer': 'Gehört das Minuszeichen hier zur Basis? Achte auf die Klammer.',
      'exponent-null': 'Teile eine Potenz durch sich selbst: Welcher Exponent entsteht, welcher Wert?',
      'nicht-definiert': 'Bei welchem Term müsste man durch null dividieren?',
      'negativer-exponent': 'Was bedeutet das Minuszeichen im Exponenten?',
      'negative-basis-negativer-exponent': 'Kläre zuerst den negativen Exponenten und dann das Vorzeichen.',
      'bruch-negativer-exponent': 'Was bedeutet das Minuszeichen im Exponenten für den Bruch?',
      'summe-potenzen': 'Berechne zuerst jede Potenz einzeln.',
    },
  },
  'M07-POT-02': {
    alle: 'Welches Potenzgesetz passt? Vergleiche Basen und Exponenten.',
    varianten: {
      'gleiche-basis-produkt': 'Schreibe beide Potenzen als Produkt. Wie viele Faktoren sind es zusammen?',
      'gleiche-basis-quotient': 'Schreibe die Potenzen als Bruch. Welche Faktoren kannst du kürzen?',
      'potenz-potenzieren': 'Wie oft kommt die innere Potenz als Faktor vor?',
      'gleiche-basis-negativ-produkt': 'Die Basen sind gleich. Achte auf die Vorzeichen der Exponenten.',
      'gleiche-basis-negativ-quotient': 'Die Basen sind gleich. Achte auf die Vorzeichen der Exponenten.',
      'gleicher-exponent': 'Die Exponenten sind gleich. Was geschieht dann mit den Basen?',
      'geschickt-rechnen': 'Die Exponenten sind gleich. Was geschieht dann mit den Basen?',
      'produkt-potenzieren': 'Wird jeder Faktor in der Klammer potenziert?',
    },
  },
  'M07-ZEH-01': {
    alle: 'Welche Zehnerpotenz gehört zu der Vorsilbe?',
    varianten: { 'groesste-groesse': 'Gib zuerst alle Größen in der Grundeinheit an.', 'zwischen-vorsilben': 'Schreibe beide Vorsilben als Zehnerpotenz und vergleiche die Exponenten.' },
  },
  'M07-ZEH-02': { alle: 'Um wie viele Stellen verschiebt sich das Komma?', varianten: { 'zahl-als-zehnerpotenz': 'Zähle die Nullen genau.', 'zahlwort-zehnerpotenz': 'Schreibe das Zahlwort als Zahl. Wie viele Nullen hat es?', 'groesse-grundeinheit': 'Welche Zehnerpotenz gehört zu der Vorsilbe?', stapel: 'Rechne zuerst in der kleinen Einheit und wandle dann um.', 'umrechnen-vorsilben': 'Schreibe beide Vorsilben als Zehnerpotenz und vergleiche.' } },
  'M07-PAR-01': {
    alle: 'Was bleibt bei einer Parallelverschiebung gleich, was ändert sich?',
    varianten: { 'punkt-schieben': KOORDINATEN, 'aussage-pfeile': 'Alle Punkte werden gleich verschoben. Was heißt das für die Pfeile?', 'parallelogramm-umfang': 'Welche Figur bilden die Strecke, ihr Bild und die Pfeile?' },
  },
  'M07-VEK-01': {
    alle: VEKTOR,
    varianten: { 'spitze-minus-fuss': 'Denk an „Spitze minus Fuß“: Welcher Punkt ist die Spitze?', 'spitze-minus-fuss-negativ': 'Denk an „Spitze minus Fuß“: Welcher Punkt ist die Spitze?', gegenvektor: 'Der Gegenvektor ist gleich lang, zeigt aber in die Gegenrichtung.', 'verschiebung-umkehren': 'Von welchem Punkt zu welchem Punkt führt der Rückweg?', 'parallelogramm-ergaenzen': 'Welche Seiten des Parallelogramms gehören zum selben Vektor?' },
  },
  'M07-VEK-02': {
    alle: 'Rechne getrennt mit den x-Koordinaten und mit den y-Koordinaten.',
    varianten: { urpunkt: 'Hier geht es rückwärts: vom Bildpunkt zurück zum Urpunkt.', 'endpunkt-aus-mittelpunkt': 'Wie kommst du von A nach M? Geh denselben Weg noch einmal.' },
  },
  'M07-DET-01': {
    alle: 'Beginnen beide Vektoren im selben Punkt? Achte auf Reihenfolge und Vorzeichen.',
    varianten: { determinante: 'Welche Zahlen multiplizierst du und welches Produkt ziehst du ab?', 'viereck-zerlegen': 'Zerlege das Viereck in zwei Dreiecke.', grundstueck: 'Wie viele Quadratmeter gehören zu einer Flächeneinheit im Plan?' },
  },
  'M07-WIN-01': { alle: 'Welche Winkel an den Parallelen sind gleich groß, welche ergänzen sich?', varianten: { 'parallelitaet-pruefen': 'Was gilt für Stufenwinkel, wenn die Geraden parallel sind?', 'dreieck-und-parallele': 'Übertrage die Winkel an der Parallelen ins Dreieck.' } },
  'M07-WIN-02': {
    alle: WINKELSUMME,
    varianten: { 'aussenwinkel-nebenwinkel': 'Innenwinkel und Außenwinkel an einer Ecke sind Nebenwinkel.', aussenwinkelsatz: 'Welche beiden Innenwinkel liegen dem Außenwinkel nicht an?', 'aussenwinkel-umkehr': 'Welche beiden Innenwinkel liegen dem Außenwinkel nicht an?', 'gleichschenkliges-dreieck': 'Welche beiden Winkel sind im gleichschenkligen Dreieck gleich groß?' },
  },
  'M07-ORT-01': {
    alle: 'Welche Abstände müssen für alle gesuchten Punkte gelten?',
    varianten: { 'punkt-mittelsenkrechte': 'Vergleiche den Abstand des Punktes zu A mit dem Abstand zu B.', winkelhalbierendenpaar: 'Welchen Winkel schließen die beiden Winkelhalbierenden miteinander ein?' },
  },
  'M07-ORT-02': {
    alle: 'Welche Strecken sind Radien? Welche besonderen Winkel entstehen dadurch?',
    varianten: { 'umkreis-inkreis': 'Muss der Punkt von den Ecken oder von den Seiten gleich weit entfernt sein?', 'gerade-und-kreis': 'Vergleiche den Abstand der Geraden mit dem Radius.', 'thaleskreis-winkel': 'Welchen Winkel hat das Dreieck bei C? Denk an den Thaleskreis.', 'tangente-winkel': 'In welchem Winkel trifft die Tangente auf den Berührradius?' },
  },
  'M07-ALG-01': {
    alle: GLEICHARTIG,
    varianten: { 'gleichartig-erkennen': 'Vergleiche die Variablen und ihre Exponenten.', koeffizient: 'Welche Zahl steht als Faktor vor der Variablen? Achte auf das Vorzeichen.', 'multiplizieren-exponent': 'Wie oft kommt die Variable insgesamt als Faktor vor?', 'klammer-potenzieren': 'Wird jeder Faktor in der Klammer potenziert?', 'terme-multiplizieren': 'Multipliziere zuerst die Zahlen und dann die Potenzen.', 'zusammenfassen-termwert': 'Fasse zuerst zusammen. Setze beim Einsetzen negative Zahlen in Klammern.' },
  },
  'M07-ALG-02': { alle: PROBE, varianten: { 'sachaufgabe-gleichung': 'Setze deine Zahl in beide Angebote ein: Kosten sie dann gleich viel?' } },
  'M07-ALG-03': {
    alle: 'Setze eine Zahl aus deiner Lösungsmenge ein: Ist die Ungleichung erfüllt?',
    varianten: {
      'intervall-lesen': 'Gehört der Rand dazu? Achte auf die Richtung der Klammer.',
      inversionsgesetz: 'Was geschieht mit dem Zeichen, wenn du durch eine negative Zahl dividierst?',
      'inversionsgesetz-zwei-schritte': 'Was geschieht mit dem Zeichen, wenn du durch eine negative Zahl dividierst?',
      'sachaufgabe-ungleichung': 'Prüfe deine Zahl und auch die Zahl davor: Reicht es schon?',
    },
  },
  'M07-ALG-04': { alle: PROBE, varianten: { 'sachaufgabe-anteil': 'Prüfe mit deiner Zahl den ganzen Ablauf der Aufgabe noch einmal.' } },
  'M07-PRO-01': { alle: PROZENT },
  'M07-ZIN-01': { alle: 'Welcher Betrag ist das Kapital? Er entspricht 100 %.', varianten: { begriffe: 'Was wird angelegt, was kommt am Jahresende dazu und was steht in Prozent?' } },
  'M07-IND-01': { alle: 'Bilde für jedes Wertepaar das Produkt x · y. Was fällt dir auf?', varianten: { 'indirekt-erkennen': 'Was geschieht mit der zweiten Größe, wenn sich die erste verdoppelt?', zuordnungsart: 'Was geschieht mit der zweiten Größe, wenn sich die erste verdoppelt?', 'hyperbel-ablesen': 'Geh von der x-Achse senkrecht zum Graphen und dann waagrecht zur y-Achse.' } },
  'M07-IND-02': { alle: 'Muss das Ergebnis größer oder kleiner werden? Welches Produkt bleibt gleich?' },
  'M07-DAT-01': {
    alle: 'Welche Kenngröße ist gesucht und wie ist sie festgelegt?',
    varianten: { modalwert: 'Welcher Wert kommt am häufigsten vor?', spannweite: 'Suche den größten und den kleinsten Wert.', zentralwert: 'Ordne die Werte zuerst der Größe nach.', 'zentralwert-gerade-anzahl': 'Ordne die Werte. Bei einer geraden Anzahl gibt es zwei mittlere Werte.', 'arithmetisches-mittel': 'Wie groß ist die Summe aller Werte und wie viele Werte sind es?', 'mittel-haeufigkeitstabelle': 'Beachte, wie oft jeder Wert vorkommt.', 'fehlender-wert': 'Wie groß muss die Summe aller Werte sein?' },
  },
  'M07-DAT-02': {
    alle: 'Überlege, ob die Darstellung oder die Auswahl einen falschen Eindruck machen kann.',
    varianten: { 'stichprobe-waehlen': 'Hat jede Person aus der ganzen Gruppe die gleiche Chance, dabei zu sein?', 'stichprobe-aussage': 'Wann passt eine Stichprobe gut zur ganzen Gruppe?', ausreisser: 'Welche Kenngröße ändert sich stark, wenn ein Wert sehr groß ist?', 'mittel-mit-neuem-wert': 'Berechne zuerst die Summe der alten Werte.', 'gekuerzte-achse': 'Wie hoch sind die gezeichneten Säulen ab dem Beginn der Achse?' },
  },
  // ----- Jgst. 8 -----
  'M08-DRE-01': {
    alle: SKIZZE,
    varianten: { 'groesster-winkel': 'Der größere Winkel liegt immer der längeren Seite gegenüber.', 'laengste-seite-aus-winkeln': 'Berechne zuerst den dritten Winkel. Welche Seite liegt ihm gegenüber?', existenz: 'Vergleiche die Summe der beiden kürzeren Seiten mit der längsten Seite.', 'grenze-dritte-seite': 'Zwei Seiten sind zusammen immer länger als die dritte.', kongruenzsatz: 'Welche Stücke sind Seiten, welche Winkel? Wo liegen die Winkel?', 'kongruenz-pruefen': 'Passen die Angaben zu einem der Kongruenzsätze?' },
  },
  'M08-DRE-02': {
    alle: SKIZZE,
    varianten: { 'naechster-schritt': 'Welche Angabe wurde bei der Konstruktion noch nicht verwendet?', 'stueck-fuer-sws': 'Wo liegt der Winkel bei SWS: zwischen den beiden Seiten oder einer Seite gegenüber?', 'dritter-winkel-zuerst': WINKELSUMME, reihenfolge: 'Welcher Schritt braucht Punkte, die ein anderer Schritt erst liefert?', 'satz-zur-konstruktion': 'Welche Stücke sind Seiten, welche Winkel? Wo liegen die Winkel?', 'nicht-eindeutig': 'Passen die Angaben jeweils zu einem Kongruenzsatz?' },
  },
  'M08-VIE-01': {
    alle: SKIZZE,
    varianten: { 'viereck-erkennen': 'Prüfe jede Angabe: Seiten, Winkel und parallele Seiten.', 'winkel-parallelogramm': 'Liegen die beiden Winkel gegenüber oder nebeneinander?', 'winkel-trapez': 'Was gilt für zwei Winkel am selben Schenkel eines Trapezes?', 'winkel-drachen': 'Welche Winkel sind wegen der Symmetrie gleich groß?', 'seite-aus-umfang': 'Welche Seiten sind gleich lang? Stelle damit einen Term für den Umfang auf.', teildreiecke: 'Von welchem Teildreieck kennst du genug Stücke?', 'wahre-aussage': AUSSAGE_PRUEFEN },
  },
  'M08-RAU-01': {
    alle: 'Welche Kanten verlaufen nach hinten? Nur sie werden verkürzt gezeichnet.',
    varianten: { 'wahre-laenge': 'Ist die Kante in Wirklichkeit länger oder kürzer als im Schrägbild?', verzerrungsmassstab: 'Bestimme zuerst, mit welchem Faktor die Kante verkürzt wurde.' },
  },
  'M08-POT-01': { alle: 'Ordne: zuerst die Zahlen, dann jede Variable für sich.', varianten: { 'potenz-einer-klammer': 'Wird jeder Faktor in der Klammer potenziert?', 'fehlender-faktor': 'Mache die Probe: Multipliziere und vergleiche mit der rechten Seite.' } },
  'M08-ALG-01': {
    alle: GLEICHARTIG,
    varianten: { minusklammer: 'Was geschieht mit den Vorzeichen, wenn ein Minus vor der Klammer steht?', 'klammer-in-klammer': 'Beginne innen. Was bewirkt ein Minus vor einer Klammer?', 'vereinfachen-und-einsetzen': 'Achte auf das Minus vor der Klammer. Setze die Zahl erst zum Schluss ein.' },
  },
  'M08-GLE-01': { alle: PROBE, varianten: { grundmenge: 'Löse zuerst die Gleichung. Gehört die Zahl dann zur Grundmenge?', sonderfall: 'Was bleibt übrig, wenn x auf beiden Seiten wegfällt?' } },
  'M08-BIN-01': {
    alle: DISTRIBUTIV,
    varianten: { ausklammern: 'Mache die Probe: Multipliziere deinen Term wieder aus.', 'variable-ausklammern': 'Mache die Probe: Multipliziere deinen Term wieder aus.', 'summen-multiplizieren': 'Wird jeder Summand der ersten Klammer mit jedem der zweiten multipliziert?', 'koeffizient-gesucht': 'Achte auf das Minus vor dem zweiten Produkt.', 'flaeche-als-term': 'Wie lang sind die beiden neuen Seiten? Multipliziere sie.' },
  },
  'M08-BIN-02': {
    alle: 'Welche binomische Formel passt? Bestimme zuerst a und b.',
    varianten: { 'quadrat-einer-summe': BINOM, 'mit-koeffizient': BINOM, 'glied-ergaenzen': 'Bestimme a und b. Wie heißt das mittlere Glied der binomischen Formel?', 'geschickt-rechnen': 'Welche Zahl liegt genau in der Mitte zwischen den beiden Faktoren?', faktorisieren: 'Mache die Probe: Multipliziere dein Produkt wieder aus.', 'hohe-potenzen': 'Mache die Probe: Multipliziere dein Produkt wieder aus.' },
  },
  'M08-EXT-01': {
    alle: 'Wann ist ein Quadrat am kleinsten? Überlege, was dann vom Term übrig bleibt.',
    varianten: { 'quadratisch-ergaenzen': 'Mache die Probe: Löse die Klammer wieder auf.', 'groesste-flaeche': 'Probiere zwei Seitenlängen aus: Bei welcher wird die Fläche größer?', 'ergaenzung-mit-faktor': 'Klammere zuerst den Faktor vor x² aus.' },
  },
  'M08-BRG-01': { alle: BRUCHPROBE, varianten: { definitionsmenge: 'Für welche Zahl wird der Nenner null?', 'definitionsmenge-zwei-nenner': 'Prüfe jeden Nenner einzeln: Wann wird er null?', 'loesung-ausgeschlossen': 'Gehört die berechnete Zahl zur Definitionsmenge?' } },
  'M08-FKT-01': {
    alle: 'Setze ein: Welcher y-Wert gehört zu welchem x-Wert?',
    varianten: { 'funktion-erkennen': 'Gehört zu jedem x-Wert genau ein y-Wert?', 'x-gesucht': 'Setze deine Zahl für x ein: Erhältst du den Funktionswert?', wertemenge: 'Setze jede Zahl der Definitionsmenge ein.', 'vorschrift-zur-tabelle': 'Prüfe die Gleichung mit mindestens zwei Wertepaaren.', 'indirekte-zuordnung': 'Bestimme zuerst k mit den Koordinaten des bekannten Punktes.' },
  },
  'M08-GER-01': {
    alle: STEIGUNG,
    varianten: { nullstelle: 'Welchen Wert hat y bei einer Nullstelle?', 'gleichung-zur-tabelle': 'Prüfe die Gleichung mit mindestens zwei Wertepaaren.', 'steigung-aus-punkt': 'Setze die Koordinaten des Punktes in y = m · x ein.', 'fehlende-koordinate': 'Bestimme zuerst die Steigung mit dem bekannten Punkt.', orthogonal: 'Was gilt für die Steigungen von zwei zueinander senkrechten Geraden?' },
  },
  'M08-DAT-01': {
    alle: HAEUFIGKEIT,
    varianten: { 'tafel-ergaenzen': TAFEL, 'tafel-aus-text': TAFEL, 'ergebnis-oder-ereignis': 'Ein Ereignis kann mehrere Ergebnisse enthalten. Welche Ergebnisse passen hier?', gewinnchance: 'Vergleiche nicht die Anzahlen, sondern die Anteile.', 'baum-mit-haeufigkeiten': 'Von welchem Knoten geht der Ast aus? Diese Anzahl ist das Ganze.' },
  },
  'M08-HFK-01': { alle: HAEUFIGKEIT, varianten: { 'zwei-serien': 'Rechne mit den Anzahlen der Treffer, nicht mit den Prozentsätzen.', 'gesamtzahl-gesucht': PROZENT, 'absolut-aus-prozent': 'Lies genau nach, welches Ergebnis gezählt werden soll.', gegenanteil: 'Lies genau nach, welche Ergebnisse gezählt werden sollen.' } },
  // ----- Jgst. 9 -----
  'M09-ZAH-01': { alle: 'Vereinfache die Zahlen zuerst. Lassen sie sich als Bruch schreiben?', varianten: { 'wahre-aussage': AUSSAGE_PRUEFEN } },
  'M09-WUR-01': {
    alle: 'Mache die Probe: Quadriere deine Zahl.',
    varianten: { abschaetzen: 'Zwischen welchen Quadratzahlen liegt der Radikand?', 'quadratische-gleichung': 'Welche Zahlen ergeben quadriert die rechte Seite? Achte auf das Vorzeichen.', 'gleichung-umstellen': 'Bringe die Gleichung zuerst auf die Form x² = …', 'anzahl-der-loesungen': 'Bringe die Gleichung zuerst auf die Form x² = …' },
  },
  'M09-WUR-02': {
    alle: 'Zerlege den Radikanden: Steckt eine Quadratzahl als Faktor darin?',
    varianten: { 'quotient-von-wurzeln': 'Schreibe beide Wurzeln unter ein gemeinsames Wurzelzeichen.', 'produkt-von-wurzeln': 'Schreibe beide Wurzeln unter ein gemeinsames Wurzelzeichen.', 'gleiche-wurzeln': 'Rechne mit gleichen Wurzeln wie mit gleichartigen Termen.' },
  },
  'M09-STR-01': {
    alle: 'Der Streckungsfaktor k vergleicht die Bildstrecke mit der Urstrecke.',
    varianten: { 'abstand-urpunkt-bildpunkt': 'Skizziere Z, P und P′. Welche Strecke ist gesucht?', 'lage-des-bildes': 'Achte auf das Vorzeichen von k und vergleiche seinen Betrag mit 1.', bildpunkt: 'Was geschieht bei der Streckung vom Ursprung aus mit jeder Koordinate?', eigenschaft: 'Was bleibt bei einer zentrischen Streckung gleich, was ändert sich?' },
  },
  'M09-STR-02': {
    alle: SEITENPAARE,
    varianten: { 'abschnitt-zwischen-parallelen': 'Welche Strecke beginnt in Z und welche liegt zwischen den Parallelen?', flussbreite: 'Welche Strecke beginnt in Z und welche liegt zwischen den Parallelen?', schattenlaenge: 'Das Verhältnis von Höhe und Schatten ist bei beiden gleich.' },
  },
  'M09-FLA-01': { alle: 'Die Fläche ändert sich nicht mit demselben Faktor wie die Längen.' },
  'M09-PYT-01': { alle: PYTHAGORAS, varianten: { 'rechtwinklig-pruefen': 'Vergleiche das Quadrat der längsten Seite mit der Summe der beiden anderen Quadrate.', 'raute-diagonalen': 'Die Diagonalen teilen die Raute in vier gleiche rechtwinklige Dreiecke.', 'gleichschenkliges-dreieck': 'Die Höhe halbiert die Basis. Welches rechtwinklige Dreieck entsteht?' } },
  'M09-PYT-02': { alle: PYTHAGORAS, varianten: { 'term-auswerten': 'Setze ein, rechne unter der Wurzel zuerst alles aus und ziehe dann die Wurzel.', 'kuerzeste-strecke': 'Für welches x ist der Term unter der Wurzel am kleinsten?' } },
  'M09-RAU-01': { alle: 'Suche im Körper ein rechtwinkliges Dreieck, in dem die gesuchte Strecke liegt.' },
  'M09-VEK-01': {
    alle: SKIZZE,
    varianten: { 'betrag-eines-vektors': 'Der Vektor ist die Hypotenuse eines rechtwinkligen Dreiecks.', streckenlaenge: 'Wie weit liegen A und B waagrecht und senkrecht auseinander?', 'umfang-im-koordinatensystem': 'Berechne jede Seite einzeln. Hast du alle drei addiert?', parallelenschar: 'Was haben alle Geraden der Schar gemeinsam?', 'gerade-der-schar': 'Setze die Koordinaten von P in die Gleichung ein.' },
  },
  'M09-TRI-01': { alle: TRIG, varianten: { 'anderes-verhaeltnis': 'Bestimme zuerst die dritte Seite des passenden rechtwinkligen Dreiecks.' } },
  'M09-KRE-01': {
    alle: 'Brauchst du den Umfang oder den Flächeninhalt? Achte auf Radius und Durchmesser.',
    varianten: { kreisteil: 'Welche Linien begrenzen das Flächenstück?', 'flaeche-aus-umfang': 'Bestimme zuerst den Radius aus dem Umfang.', kreisring: 'Der Ring ist der große Kreis ohne den kleinen Kreis.' },
  },
  'M09-KRE-02': { alle: KREISTEIL, varianten: { segment: 'Welches Dreieck musst du vom Kreissektor wegnehmen?', 'zusammengesetzte-figur': 'Welche Figur bilden die beiden Halbkreise zusammen?' } },
  'M09-LIN-01': {
    alle: GERADE,
    varianten: { 'achsenabschnitt-ablesen': 'Wo schneidet die Gerade die y-Achse?', 'steigung-und-achsenabschnitt': 'Welche Zahl steht vor x? Achte auf die Reihenfolge der Glieder.', 'steigung-aus-zwei-punkten': STEIGUNG, 'gleichung-zum-graphen': 'Lies zuerst den Schnittpunkt mit der y-Achse und dann die Steigung ab.', 'tarife-vergleichen': 'Berechne für deine Zahl beide Tarife und vergleiche.', 'nullstelle-berechnen': 'Welchen Wert hat y bei einer Nullstelle?' },
  },
  'M09-LIN-02': {
    alle: GERADE,
    varianten: { 'parallele-gerade': 'Was haben parallele Geraden gemeinsam?', 'besondere-gerade': 'Setze zwei Zahlen für x ein und zeichne die Punkte in Gedanken.', 'orthogonale-steigung': 'Was gilt für die Steigungen von zwei zueinander senkrechten Geraden?', 'lot-durch-punkt': 'Bestimme zuerst die Steigung der senkrechten Geraden.' },
  },
  'M09-LGS-01': { alle: LGS, varianten: { eintrittspreise: 'Prüfe deinen Preis mit beiden Angaben aus dem Text.' } },
  'M09-LGS-02': { alle: LGS, varianten: { 'was-faellt-weg': 'Addiere die Glieder mit x und die Glieder mit y getrennt.', 'anzahl-der-loesungen': 'Vergleiche Steigungen und y-Achsenabschnitte der beiden Geraden.', 'parameter-gesucht': 'Wann verlaufen zwei Geraden parallel, ohne gleich zu sein?', zahlenraetsel: 'Prüfe deine Zahl mit beiden Angaben aus dem Text.' } },
  'M09-WKT-01': {
    alle: null,
    varianten: { laplace: LAPLACE, 'maechtigkeit-ergebnisraum': ZAEHLEN, gegenereignis: 'Ereignis und Gegenereignis ergeben zusammen das sichere Ereignis.', 'laplace-experiment-erkennen': 'Sind bei dem Versuch alle Ergebnisse gleich wahrscheinlich?', 'bester-schaetzwert': 'Welcher Schätzwert beruht auf besonders vielen Versuchen?', 'fehlende-kugeln': 'Wie viele Kugeln gehören zu einem einzigen Teil des Bruchs?', 'schaetzwert-nutzen': 'Berechne zuerst die relative Häufigkeit.' },
  },
  'M09-WKT-02': {
    alle: HAEUFIGKEIT,
    varianten: { 'gluecksrad-anteil': KREISTEIL, 'winkel-am-gluecksrad': 'Wie groß ist der Winkel des ganzen Kreises?', 'anteil-vom-anteil': 'Berechne für jede Farbe zuerst die Anzahl der Lose.', 'lose-hinzufuegen': 'Wie viele Lose müssen es am Ende insgesamt sein?' },
  },
  // ----- Grundwissenskatalog Jgst. 5 -----
  'M05-GW-01': {
    alle: null,
    varianten: { fachbegriff: 'Welches Rechenzeichen verbindet die beiden Zahlen?', zugehoerigkeit: 'Was bedeuten die Zeichen ∈ und ∉? Prüfe jede Aussage einzeln.', vergleichszeichen: 'Berechne zuerst die linke Seite und stell dir dann die Zahlengerade vor.', 'term-aus-worten': 'Schreibe zuerst den Term auf. Was wird zuerst berechnet?', 'worte-verschachtelt': 'Schreibe zuerst den Term auf. Wo brauchst du Klammern?', 'fehlender-teil': 'Schreibe die Rechnung mit einem Platzhalter auf. Rechne dann rückwärts.', 'menge-zaehlen': 'Zählen die beiden Grenzen mit? Achte auf die Zeichen.' },
  },
  'M05-GW-02': {
    alle: 'Eine Potenz ist ein Produkt aus lauter gleichen Faktoren.',
    varianten: { 'quadratzahl-umkehr': 'Mache die Probe: Multipliziere deine Zahl mit sich selbst.', 'klammer-quadrat': 'Beginne mit der innersten Klammer. Potenzen kommen vor Punkt und Strich.', 'eckige-klammer': 'Beginne mit der innersten Klammer. Potenzen kommen vor Punkt und Strich.', 'potenz-vor-punkt': 'Was kommt zuerst: Potenz, Punkt- oder Strichrechnung?' },
  },
  'M05-GW-03': { alle: RUNDEN, varianten: { 'kleinste-groesste-zahl': 'Prüfe mit deiner Zahl und ihren Nachbarzahlen: Wie werden sie gerundet?', ueberschlag: 'Runde zuerst jede Zahl einzeln und rechne erst dann.' } },
  'M05-GW-04': {
    alle: 'Welche Teilbarkeitsregel hilft dir hier?',
    varianten: { 'primzahl-waehlen': 'Suche bei jeder Zahl nach weiteren Teilern.', 'naechste-primzahl': 'Prüfe die Zahlen der Reihe nach: Hat eine Zahl noch weitere Teiler?', 'primzahlen-zaehlen': 'Prüfe die Zahlen der Reihe nach: Hat eine Zahl noch weitere Teiler?', 'ziffer-ergaenzen': 'Bilde die Quersumme und denk an die Teilbarkeitsregel.', 'zwei-bedingungen': 'Prüfe zuerst eine Bedingung und dann die andere.' },
  },
  'M05-GW-05': {
    alle: 'Welche Zahlen passen gut zusammen? Suche eine geschickte Reihenfolge.',
    varianten: { 'rechnen-mit-null': 'Überlege bei jeder Division die Umkehraufgabe.', 'faktor-ausklammern': 'Welche Zahl kommt in beiden Produkten vor?', 'gemeinsamer-divisor': 'Durch welche Zahl wird beide Male dividiert?', 'produkt-zerlegen': 'Welche runde Zahl liegt ganz nah? Multipliziere beide Teile.', 'dividend-zerlegen': 'Zerlege so, dass du beide Teile leicht dividieren kannst.', 'drei-produkte': 'Welche Zahl kommt in allen Produkten vor?' },
  },
  'M05-GW-06': {
    alle: 'Stell dir die Zahlen auf der Zahlengeraden vor.',
    varianten: { betrag: 'Der Betrag ist der Abstand einer Zahl von der Null.', gegenzahl: 'Zahl und Gegenzahl liegen gleich weit von der Null entfernt.', 'zahlen-mit-betrag': 'Der Betrag ist der Abstand von der Null. Auf welchen Seiten liegen die Zahlen?', ordnen: 'Stell dir die Zahlengerade vor: Je weiter links, desto kleiner ist die Zahl.', 'punkt-ablesen': ZAHLENSTRAHL, 'zwei-punkte-ablesen': ZAHLENSTRAHL, 'mit-betraegen-rechnen': 'Bestimme zuerst die Beträge. Dann gilt Punkt vor Strich.', 'betrag-einer-summe': 'Rechne zuerst zwischen den Betragsstrichen.', mitte: 'Wie weit liegen die Zahlen auseinander? Geh von einer Zahl die Hälfte.' },
  },
  'M05-GW-07': {
    alle: 'Welche Minuszeichen sind Vorzeichen, welche sind Rechenzeichen?',
    varianten: { 'klammer-aufloesen': 'Treffen gleiche oder verschiedene Zeichen aufeinander?', 'summe-vereinfachen': 'Treffen gleiche oder verschiedene Zeichen aufeinander?', 'vereinfachen-und-rechnen': 'Löse zuerst die Klammern auf: Gleiche oder verschiedene Zeichen?', 'vier-glieder': 'Löse zuerst die Klammern auf: Gleiche oder verschiedene Zeichen?', 'eckige-klammer': 'Beginne mit der innersten Klammer und achte auf das Minus davor.' },
  },
  'M05-GW-08': {
    alle: 'Schau dir Ecken, Kanten und Flächen des Körpers genau an.',
    varianten: { 'gegenstand-zuordnen': 'Hat der Gegenstand Ecken, Kanten oder runde Flächen?', 'ecken-kanten-flaechen': 'Zähle geordnet: zuerst vorne oder unten, dann den Rest. Denk an Verdecktes.', 'tiefe-im-schraegbild': 'Wie werden Kanten gezeichnet, die nach hinten verlaufen?', 'schraegbild-auswaehlen': 'Wie werden Kanten gezeichnet, die nach hinten verlaufen?', 'fehler-im-schraegbild': 'Vergleiche jede Kante der Zeichnung mit den Angaben.' },
  },
  'M05-GW-09': {
    alle: 'Wird die Maßzahl größer oder kleiner, wenn du in die andere Einheit umrechnest?',
    varianten: { 'jahre-und-tage': 'Wie viele Tage hat ein Jahr?', 'jahre-tage-gemischt': 'Wie viele Tage hat ein Jahr?', 'tage-in-jahre-und-tage': 'Wie viele volle Jahre passen hinein? Was bleibt übrig?', 'becher-fuellen': EINHEITEN, 'hohlmasse-ordnen': EINHEITEN },
  },
  // Schätzaufgaben: Die Antwortprüfung meldet schon, dass der Wert zu weit weg liegt.
  'M05-GW-10': { alle: null, varianten: { 'groesse-schaetzen': null, 'mit-vergleichsgroesse': null, 'anzahl-schaetzen': null } },
  'M05-GW-11': { alle: KOORDINATEN, varianten: { 'lage-erkennen': 'Vergleiche, wie viele Kästchen die Geraden nach rechts und nach oben gehen.', 'schnittpunkt-notieren': 'Welche Koordinate steht zuerst? Wie wird ein Punkt geschrieben?', 'rechteck-ergaenzen': 'Gegenüberliegende Seiten sind parallel und gleich lang.', 'parallelogramm-ergaenzen': 'Gegenüberliegende Seiten sind parallel und gleich lang.' } },
  'M05-GW-12': {
    alle: DIAGRAMM,
    varianten: { 'diagramm-zur-tabelle': 'Vergleiche jeden Wert der Tabelle mit den Diagrammen.', 'fehlenden-wert-ergaenzen': 'Lies die anderen Werte ab. Wie viel fehlt noch bis zur Gesamtzahl?', 'diagramm-zum-text': 'Prüfe jede Angabe aus dem Text einzeln am Diagramm.', 'fehler-im-diagramm': 'Vergleiche jeden Wert einzeln mit dem Diagramm.', 'fehlenden-wert-aus-vergleich': 'Lies zuerst die Werte ab, die im Text verglichen werden.' },
  },
  'M05-GW-13': { alle: FLAECHENEINHEIT },
  // ----- Grundwissenskatalog Jgst. 6 -----
  'M06-GW-01': {
    alle: 'Wie viele Ganze stecken in dem Bruch?',
    varianten: { 'in-unechten-bruch': 'Schreibe zuerst die Ganzen als Bruch mit demselben Nenner.', 'in-unechten-bruch-negativ': 'Wandle zuerst ohne Vorzeichen um. Das Minus gilt für die ganze Zahl.', 'in-gemischte-zahl-negativ': 'Wandle zuerst ohne Vorzeichen um. Das Minus gilt für die ganze Zahl.', 'echt-unecht': 'Vergleiche bei jedem Bruch Zähler und Nenner.', 'kuerzen-und-umwandeln': 'Kürze zuerst. Wie viele Ganze stecken dann in dem Bruch?' },
  },
  'M06-GW-02': {
    alle: null,
    varianten: {
      ablesen: ZAHLENSTRAHL,
      'ablesen-negativ': ZAHLENSTRAHL,
      'gleicher-nenner-oder-zaehler': 'Sind die Nenner gleich oder die Zähler? Denk an gleich große Stücke.',
      'verschiedene-nenner': NENNER,
      'bruch-dazwischen': NENNER,
      'negative-vergleichen': 'Welcher Bruch liegt auf der Zahlengeraden weiter links?',
      ordnen: 'Beginne mit den negativen Brüchen. Haben die Brüche schon denselben Nenner?',
    },
  },
  'M06-GW-03': {
    alle: 'Wandle gemischte Zahlen zuerst in unechte Brüche um.',
    varianten: { 'gemischt-und-bruch': NENNER, 'gleicher-nenner': NENNER, 'verschiedene-nenner': NENNER, 'negative-brueche-mal': 'Bestimme zuerst das Vorzeichen und rechne dann mit Zähler und Nenner.', 'negative-brueche-durch': 'Bestimme zuerst das Vorzeichen. Von welchem Bruch brauchst du den Kehrbruch?' },
  },
  'M06-GW-04': {
    alle: 'Überlege, was hier das Ganze ist.',
    varianten: { 'das-ganze-bestimmen': 'Wie groß ist ein einziger Teil? Wie viele Teile hat das Ganze?', 'bruchteil-einer-groesse': 'Wie groß ist ein einziger Teil? Wie viele Teile brauchst du?', 'ganzes-aus-dem-rest': 'Welcher Bruchteil gehört zum Rest?', operatorkette: 'Schreibe jeden Rechenschritt als Bruch. Kannst du kürzen?', 'mehrere-ganze-verteilen': 'Welchen Teil bekommt jede Person von einer einzigen Tafel oder einem Stück?' },
  },
  'M06-GW-05': {
    alle: 'Trage die Zahl in eine Stellenwerttafel ein.',
    varianten: { 'zahlengerade-ablesen': ZAHLENSTRAHL, 'dezimalzahlen-ordnen': 'Vergleiche Stelle für Stelle von links nach rechts.' },
  },
  'M06-GW-06': {
    alle: 'Überlege, was Zehntel, Hundertstel und Prozent miteinander zu tun haben.',
    varianten: { 'gefaerbter-anteil': 'Zähle zuerst alle Teile der Figur und dann die gefärbten Teile.', 'bruch-erweitern-in-dezimalzahl': 'Auf welchen Nenner mit Einsen und Nullen kannst du erweitern oder kürzen?', 'nicht-gleichwertig': 'Schreibe alle Angaben in derselben Form.' },
  },
  'M06-GW-07': {
    alle: 'Welche Ziffern wiederholen sich? Schreibe ein paar Stellen aus.',
    varianten: { 'endlich-oder-periodisch': 'Kürze und zerlege den Nenner: Kommen nur die Primfaktoren 2 und 5 vor?', 'periodisch-in-bruch': 'Wie lang ist die Periode? Das bestimmt den Nenner.', 'gemischt-periodisch-in-bruch': 'Wandle zuerst nur den Teil hinter dem Komma in einen Bruch um.', 'durch-division': 'Dividiere schriftlich weiter, bis sich ein Rest wiederholt.' },
  },
  'M06-GW-08': { alle: RUNDEN, varianten: { 'kleinste-zahl': 'Prüfe mit deiner Zahl und ihren Nachbarzahlen: Wie werden sie gerundet?' } },
  'M06-GW-09': {
    alle: 'Mache einen Überschlag: Passt die Größenordnung deines Ergebnisses?',
    varianten: { 'mal-durch-stufenzahl': 'In welche Richtung verschiebt sich das Komma und um wie viele Stellen?', 'komma-unter-komma': 'Steht beim Untereinanderschreiben Komma unter Komma?', 'verschiedene-stellenzahl': 'Steht beim Untereinanderschreiben Komma unter Komma?', multiplizieren: 'Zähle die Stellen hinter dem Komma bei beiden Faktoren.', 'komma-setzen': 'Zähle die Stellen hinter dem Komma bei beiden Faktoren.', 'durch-dezimalzahl': 'Verschiebe das Komma bei beiden Zahlen, bis der Divisor ganz ist.', 'quotient-mit-komma': 'Verschiebe das Komma bei beiden Zahlen, bis der Divisor ganz ist.', 'negative-dezimalzahlen': 'Bestimme zuerst das Vorzeichen und rechne dann ohne Vorzeichen.' },
  },
  'M06-GW-10': { alle: PROZENT, varianten: { 'dezimalprozent-in-dezimalzahl': 'Prozent heißt Hundertstel. Wohin rückt dann das Komma?', 'dezimalzahl-in-prozent': 'Prozent heißt Hundertstel. Wohin rückt dann das Komma?' } },
  'M06-GW-11': {
    alle: null,
    varianten: {
      'fuellgraph-einfach': 'Wird es mit der Zeit mehr oder weniger? Wie sieht das im Graphen aus?',
      'fuellgraph-gefaess': 'Wo steigt das Wasser schneller: im schmalen oder im breiten Teil?',
      preisstaffel: 'In welcher Zeile der Tabelle steht deine Anzahl?',
      'preisstaffel-vergleich': 'Welcher Stückpreis gilt für jede der beiden Anzahlen?',
      'tabelle-deuten': 'Lies beide Werte in der Tabelle genau ab.',
      'mischung-gesamtmenge': 'Aus wie vielen Teilen besteht die ganze Mischung?',
      'verhaeltnisgleichung-aufstellen': 'Achte darauf, welche Zahl zu welchem Stoff gehört.',
      'verhaeltnisgleichung-dezimal': VERHAELTNIS,
    },
  },
  'M06-GW-12': { alle: RAUMEINHEIT, varianten: { 'liter-und-raummass': 'Welches Raummaß ist genauso groß wie 1 ℓ?', 'hohlmass-mit-umrechnung': 'Welches Raummaß ist genauso groß wie 1 ℓ oder 1 mℓ?', 'gefaess-fuellen': EINHEITEN } },
  'M06-GW-13': {
    alle: 'Stell dir vor, du füllst den Körper Schicht für Schicht mit Einheitswürfeln.',
    varianten: { 'kante-aus-volumen': UMSTELLEN, 'verschiedene-einheiten': EINHEITEN, 'aquarium-in-liter': 'Welches Raummaß ist genauso groß wie 1 ℓ?', wasserstand: 'Wandle die Liter zuerst in ein Raummaß um. Was ist dann gesucht?', 'oberflaeche-zusammengesetzt': 'Welche Flächen sind von außen gar nicht zu sehen?', 'volumen-zusammengesetzt': 'Berechne beide Quader einzeln.' },
  },
  'M06-GW-14': {
    alle: TEILFLAECHEN,
    varianten: { 'mittellinie-berechnen': 'Die Mittellinie ist der Mittelwert der beiden parallelen Seiten.', 'seite-aus-mittellinie': 'Die Mittellinie ist der Mittelwert der beiden parallelen Seiten.', 'flaeche-mit-mittellinie': 'Verwandle das Trapez in ein Rechteck. Wie lang und wie hoch ist es?' },
  },
  'M06-GW-15': { alle: SPIEGELN },
  // Schritte ordnen: Die allgemeine Meldung („Überlege, was jeder Schritt voraussetzt.“) ist genau der passende Denkanstoß.
  'M06-GW-16': { alle: KONSTRUKTION, varianten: { 'schritte-ordnen': null, 'schritte-ordnen-lot': null, 'konstruktion-anwenden': 'Wovon soll der gesuchte Ort gleich weit entfernt sein? Oder geht es um einen Winkel?' } },
  'M06-GW-17': {
    alle: EINSETZEN,
    varianten: { 'zahl-aus-der-grundmenge': 'Welche Zahlen gehören zur Grundmenge?', 'grundmenge-waehlen': 'Können auch null, negative Zahlen oder Kommazahlen vorkommen?', 'wertepaare-eintragen': 'Geh um x nach rechts oder links und um den Termwert nach oben oder unten.', 'wertepaare-ablesen': 'Geh von der x-Achse zum Punkt und dann waagrecht zur y-Achse.', 'term-zur-grafik': 'Setze zwei Werte für x ein und vergleiche mit den Punkten.' },
  },
  'M06-GW-18': {
    alle: null,
    varianten: { 'gleichartige-zusammenfassen': GLEICHARTIG, 'mit-zahlen-zusammenfassen': GLEICHARTIG, 'term-aus-text': 'Übersetze den Text Schritt für Schritt. Welche Zahl gehört zu x?', wertevergleich: EINSETZEN, 'term-zur-skizze': 'Zähle alle Seiten am Rand mit und fasse dann zusammen.', 'faktor-ausklammern': 'Mache die Probe: Multipliziere deinen Term wieder aus.', 'klammer-ausmultiplizieren': DISTRIBUTIV, 'gegenbeispiel-angeben': null },
  },
  'M06-GW-19': {
    alle: PROBE,
    varianten: { 'aequivalente-gleichung': 'Welche Gleichungen haben dieselbe Lösung?', 'probe-beurteilen': 'Setze die Zahl ein und vergleiche beide Seiten.', 'probe-durchfuehren': 'Setze die Zahl für x ein und rechne Punkt vor Strich.', aequivalenzumformung: 'Was wurde auf beiden Seiten gemacht, damit x allein steht?', 'loesungsmenge-addition': 'Löse die Gleichung. Prüfe dann, ob die Zahl zur Grundmenge gehört.', 'loesungsmenge-multiplikation': 'Löse die Gleichung. Prüfe dann, ob die Zahl zur Grundmenge gehört.', 'gleichung-ergaenzen': 'Was wurde links verändert? Mach rechts genau dasselbe.' },
  },
  // ----- Begründungen mit Lücken: Die allgemeine Meldung nennt schon den nächsten Schritt (im Zusammenhang lesen). Ein Tipp
  // zum Inhalt würde hier häufig einen Baustein nennen. Gegenbeispiele meldet die Antwortprüfung selbst genau. -----
  'M06-BEG-01': { alle: null, varianten: { 'aequivalenz-widerlegen': null, 'aequivalenz-umformen': null, 'ein-wert-genuegt-nicht': null, 'faktor-ausklammern': null, 'gegenbeispiel-und-werte': null } },
  'M06-BEG-02': { alle: null, varianten: { 'nicht-quotientengleich': null, quotientengleich: null, grundgebuehr: null, 'gegenbeispiel-angeben': null, 'fehler-in-der-tabelle': null } },
  'M07-BEG-01': { alle: null, varianten: { 'vorzeichen-einer-potenz': null, 'stufen-und-nebenwinkel': null, produktgleich: null, 'ungleichung-umkehren': null, umkreismittelpunkt: null, aussenwinkel: null } },
  'M08-BEG-01': { alle: null, varianten: { 'funktion-oder-nicht': null, 'dreieck-existenz': null, 'besondere-loesungsmenge': null, 'kongruenz-begruenden': null, 'kleinster-wert': null, 'geraden-senkrecht': null } },
  'M09-BEG-01': { alle: null, varianten: { 'rechtwinklig-pruefen': null, 'parallele-geraden': null, 'nicht-fifty-fifty': null, 'wurzel-aus-quadrat': null, 'punkt-auf-gerade': null, 'kreis-vergroessern': null } },
  // ----- Ergänzungen, Sachaufgaben, Muster (gemischte Familien: kein Text, der zu jeder Aufgabe sicher passt) -----
  'M07-ERG-01': { alle: null, varianten: { 'hyperbelast-erkennen': 'Bilde für zwei Punkte des Graphen das Produkt x · y.', 'ortsbereich-zum-bild': 'Welche Abstände haben alle gefärbten Punkte gemeinsam?', 'umkreis-inkreis-abstand': 'Ist M von den Ecken oder von den Seiten gleich weit entfernt?', 'punkt-im-ortsbereich': 'Berechne für jeden Punkt den Abstand und vergleiche.' } },
  'M08-ERG-01': {
    alle: null,
    varianten: { 'nullstellen-am-graphen': 'Wo schneidet der Graph die x-Achse?', 'gleichung-zur-beschreibung': 'Übersetze den Text Schritt für Schritt: Was geschieht mit x?', 'beschreibung-zur-tabelle': 'Prüfe die Beschreibung mit mindestens zwei Wertepaaren.', 'nullstellen-pruefen': 'Setze beide Zahlen ein und achte beim Quadrieren auf das Vorzeichen.', 'fehlender-anteil-am-baum': 'Wie groß ist die Summe aller Anteile an einem Knoten?', 'anzahl-am-baum': 'Geh den Pfad entlang. Was machst du mit den Anteilen?' },
  },
  'M09-ERG-01': {
    alle: null,
    varianten: { 'gegenereignis-als-menge': 'Welche Ergebnisse gehören nicht zu E?', 'wurzel-aus-quadrat': 'Rechne zuerst unter der Wurzel.', 'potenz-einer-wurzel': 'Fasse immer zwei gleiche Wurzeln zu einem Produkt zusammen.', fixgerade: 'Wohin wandern die Punkte bei einer Streckung von Z aus?', 'faktor-am-kreis': 'Kommt der Radius in der Formel einfach oder als Quadrat vor?', 'gleichungssystem-am-graphen': 'Welcher Punkt liegt auf beiden Geraden?' },
  },
  'M08-SAC-01': {
    alle: 'Lege fest, wofür x steht, und prüfe deine Lösung am Text der Aufgabe.',
    varianten: { 'gleichung-zum-zahlenraetsel': 'Übersetze den Text Schritt für Schritt. Welcher Ausdruck ist größer?', 'laenge-im-plan': 'Im selben Plan ist der Maßstab überall gleich.', einholen: 'Wie weit ist jede Person bis zum Treffpunkt gekommen?', begegnen: 'Wie weit sind beide zusammen gekommen, wenn sie sich treffen?' },
  },
  'M06-MUS-01': { alle: null, varianten: { 'term-zum-tarif': 'Welcher Betrag fällt nur einmal an, welcher für jedes Teil?', 'figur-fortsetzen': 'Wie viele kommen von einer Figur zur nächsten dazu?', 'nummer-der-figur': 'Wie viele kommen von einer Figur zur nächsten dazu?', 'term-zur-figurenfolge': 'Prüfe den Term mit den Figuren 1, 2 und 3.', 'platten-mit-rand': 'Wie viele helle Platten kommen je gefärbter Platte dazu, wie viele bleiben gleich?', 'tarif-ab-wann': 'Berechne für deine Zahl beide Angebote. Prüfe auch die Zahl davor.' } },
  'M07-MUS-01': { alle: null, varianten: { 'ungleichung-zum-text': 'Bedeutet der Text „höchstens“ oder „mindestens“? Was fällt nur einmal an?', umfangsterm: 'Schreibe beide Seiten als Term. Wie oft kommt jede Seite vor?', 'term-zum-plattenmuster': 'Prüfe den Term mit den Figuren 1, 2 und 3.', zahlentrick: 'Rechne den Trick mit x oder mit einer eigenen Zahl durch.', 'zahlentrick-umkehren': 'Prüfe deine Zahl: Rechne den Trick damit noch einmal durch.', 'groesste-figur': 'Prüfe deine Figur und auch die nächste: Reichen die Platten noch?' } },
  // ----- Fehlersuche -----
  'M06-FEH-01': { alle: ZEILEN },
  'M06-FEH-02': { alle: ZEILEN, varianten: { 'falsche-umrechnung': 'Prüfe jede Umrechnung einzeln: Längen, Flächen und Rauminhalte rechnet man anders um.' } },
  'M07-FEH-01': { alle: ZEILEN, varianten: { 'falsche-potenzregel': UMFORMUNGEN, 'falsche-termumformung': UMFORMUNGEN } },
  'M08-FEH-01': { alle: ZEILEN },
  'M09-FEH-01': { alle: ZEILEN, varianten: { 'falsche-wurzelumformung': 'Prüfe jede Umformung einzeln: Gilt die Regel auch für Summen?' } },
  // ----- Anwendungen und Umkehraufgaben -----
  'M09-ANW-01': {
    alle: null,
    varianten: {
      'diagonal-durch-die-oeffnung': PYTHAGORAS,
      'gegenereignis-zum-text': 'Zähle auf, welche Anzahlen zu E gehören. Welche bleiben übrig?',
      'steigung-in-prozent': 'Vergleiche den Höhenunterschied mit der waagrechten Entfernung.',
      'chance-und-wahrscheinlichkeit': 'Wie viele Fälle sind es insgesamt?',
      'gleichungssystem-zum-text': 'Welche Gleichung zählt die Karten, welche das Geld?',
      radumdrehungen: 'Wie weit rollt das Rad bei einer Umdrehung? Achte auf die Einheiten.',
      'umweg-in-prozent': 'Vergleiche beide Wege. Welcher Weg entspricht 100 %?',
      'gewinn-ab-wann': 'Prüfe deine Zahl und auch die Zahl davor: Gibt es schon Gewinn?',
      'mindestens-einmal': 'Was ist das Gegenteil von „mindestens einmal“?',
    },
  },
  'M05-RUE-01': {
    alle: GEGENPROBE,
    varianten: { 'aenderung-gesucht': 'Wie weit liegen beide Temperaturen auf der Zahlengeraden auseinander?', ausgangszahl: 'Setze deine Zahl in das Kästchen ein und rechne nach.', 'faktor-oder-dividend': 'Setze deine Zahl in das Kästchen ein und achte auf die Vorzeichen.' },
  },
  'M05-ALT-01': { alle: 'Rechne schrittweise über die nächste volle Stunde.' },
  'M06-ALT-01': { alle: null, varianten: { 'guenstigere-packung': 'Vergleiche die Preise für dieselbe Menge.', 'ersparnis-in-prozent': PROZENT, 'rabatt-auf-rabatt': 'Von welchem Preis wird der zweite Rabatt berechnet?' } },
  'M07-RUE-01': { alle: null, varianten: { 'exponent-gesucht': 'Multipliziere die Basis immer wieder mit sich selbst und zähle mit.', 'exponent-im-potenzgesetz': 'Was geschieht bei gleicher Basis mit den Exponenten? Rechne rückwärts.', 'verwischte-zahl': 'Setze die Lösung für x ein. Welche Zahl fehlt dann?', 'erst-rauf-dann-runter': 'Von welchem Preis wird die zweite Änderung berechnet?' } },
};

/** Familien, deren Text `alle` auch zu jeder Kernaufgabe der Familie passt (kein Bezug auf Abbildung, Gleichung oder Einheit). */
export const GESCHICHTE_SICHER: ReadonlySet<GeneratorId> = new Set([
  'M06-PROP-03', 'M07-PRO-01', // Prozent
  'M05-GRO-04', // Maßstab
  'M06-FRAC-02', // Addition und Subtraktion von Brüchen
  'M05-GRO-05', 'M06-PROP-02', 'M07-IND-02', // Dreisatz
  'M05-KOM-01', // Zählprinzip
  'M05-RUE-01', 'M08-SAC-01', // Rückwärtsrechnen, Sachaufgaben mit x
  'M08-HFK-01', // Häufigkeiten
  'M09-PYT-01', 'M09-TRI-01', // rechtwinkliges Dreieck
]);

/** Kernaufgaben, bei denen der Familientext in die falsche Richtung lenken würde. */
export const GESCHICHTE_EIGEN: Readonly<Record<string, string>> = {
  'ts-chor-auftritt': 'Prüfe Aufbau und Lied einzeln: Was hängt von der Anzahl der Leute ab?',
  'zh-torte-rest': 'Die Hälfte wovon? Überlege bei jedem Verkauf, was das Ganze ist.',
};
