// Gemeinsame mathematische Datentypen der Aufgabengeneratoren (P2.2.1).
// Rein technischer Vertrag, unabhängig von Phaser, HUD und Spielwelt.

export type GeneratorId = string;
export type TopicId = string;

/** Jahrgangsstufe laut LehrplanPLUS (5 bis 9). */
export type Grade = 5 | 6 | 7 | 8 | 9;

/** Didaktische Schwierigkeitsstufe: 1 Grundlagen, 2 Anwendung, 3 Vernetzung. */
export type DifficultyLevel = 1 | 2 | 3;

/**
 * Profilzuordnung. Alle Generatoren dieses Pakets sind für sämtliche
 * mathematischen Profile verfügbar; eine Profiltrennung gibt es erst ab
 * Jahrgangsstufe 7 (I bzw. II/III).
 */
export type ProfileAssignment = 'alle';

/**
 * Antworttyp: Zahl, strukturierter Bruch mit Zähler und Nenner oder genau eine
 * von mehreren vorgegebenen Antwortmöglichkeiten (Single Choice, P2.2.2). Seit W2-4
 * außerdem ein Zahlenpaar (Koordinaten eines Vektors oder Punkts) und ein Intervall. Seit GK-1:
 * - 'mixed': gemischte Zahl in drei Feldern (AF18),
 * - 'solution_set': Lösungsmenge mit einem Element oder leere Menge (AF05),
 * - 'grid': Gitterpunkte im Koordinatensystem antippen (AF07),
 * - 'fields': mehrere Zahlenfelder in einer Vorlage (AF08),
 * - 'order': Schritte ordnen (AF09).
 * - 'gaps': Begründung mit Bausteinen vervollständigen (AF19c).
 */
export type AnswerType = 'number' | 'fraction' | 'single_choice' | 'pair' | 'interval' | 'mixed' | 'solution_set' | 'grid' | 'fields' | 'order' | 'gaps';

/** Baustein einer Eingabevorlage mit mehreren Feldern: KaTeX, Klartext oder Feld (Index in `werte`). */
export type FeldTeil = { readonly formel: string } | { readonly text: string } | { readonly feld: number };

/** Ein Schritt einer Reihenfolgeaufgabe; `id` nach der Präsentationsreihenfolge (A, B, C …). */
export interface ReihenfolgeSchritt {
  readonly id: string;
  readonly text: string;
  readonly formel?: string;
}

/** Baustein für die Lücken einer Begründung; `id` nach der Präsentationsreihenfolge (A, B, C …). */
export interface Baustein {
  readonly id: string;
  readonly text: string;
  readonly formel?: string;
}

/**
 * Art der geschätzten Größe (QM-E1): `diskret` ist eine Anzahl (`zaehlt`: was gezählt wird, Mehrzahl, z. B. „Autos“),
 * `kontinuierlich` eine gemessene Größe (Länge, Masse, Zeitdauer …), bei der auch Dezimalzahlen sinnvoll sind.
 */
export type Schaetzgroesse = { readonly art: 'diskret'; readonly zaehlt: string } | { readonly art: 'kontinuierlich' };

/** Strukturierte Eingabe bzw. Akzeptanzregel einer Aufgabe (GK-1). */
export type Eingabe =
  /** `solution_set`: einziges Element der Lösungsmenge oder null für die leere Menge. */
  | { readonly art: 'loesungsmenge'; readonly wert: Rational | null }
  /** `grid`: gesuchte Gitterpunkte; die Abbildung ist eine Geometrieskizze mit Koordinatensystem. Reihenfolge ohne Bedeutung. */
  | { readonly art: 'gitter'; readonly punkte: readonly { readonly x: number; readonly y: number }[] }
  /** `fields`: Zeilen der Vorlage und erwartete Werte je Feld; richtig nur, wenn alle Felder stimmen. */
  | { readonly art: 'felder'; readonly zeilen: readonly (readonly FeldTeil[])[]; readonly werte: readonly Rational[] }
  /** `order`: Schritte in Präsentationsreihenfolge und alle zulässigen Reihenfolgen als „B,A,C“. */
  | { readonly art: 'reihenfolge'; readonly schritte: readonly ReihenfolgeSchritt[]; readonly zulaessig: readonly string[] }
  /**
   * `gaps`: Begründung mit Lücken (`feld` = Nummer der Lücke), Bausteine zur Auswahl (jeder höchstens einmal) und alle
   * schlüssigen Belegungen als „B,A,D“ in Lückenreihenfolge.
   */
  | { readonly art: 'luecken'; readonly zeilen: readonly (readonly FeldTeil[])[]; readonly bausteine: readonly Baustein[]; readonly zulaessig: readonly string[] }
  /**
   * `number`: Schätzaufgabe, richtig ist jeder Wert von min bis max (EZ-01, AF20). `groesse` legt fest, ob gezählt oder
   * gemessen wird: Bei einer Anzahl sind nur ganzzahlige Werte sinnvoll (QM-E1).
   */
  | { readonly art: 'bereich'; readonly min: Rational; readonly max: Rational; readonly groesse: Schaetzgroesse }
  /**
   * `number`: Gegenbeispiel (AF19). Richtig ist jede Zahl der Grundmenge, für die beide Terme verschiedene Werte haben.
   * Terme als Koeffizienten nach aufsteigenden Potenzen von x, z. B. 3x + 2 → [2, 3]. `mehrAls`: Die Zahl muss zusätzlich
   * größer sein (Voraussetzung der widerlegten Behauptung).
   */
  | { readonly art: 'gegenbeispiel'; readonly term1: readonly number[]; readonly term2: readonly number[]; readonly grundmenge: 'N' | 'Z' | 'Q'; readonly mehrAls?: number };

/** Erwartetes Zahlenpaar (`answerType: 'pair'`, W2-4). */
export interface ExpectedPair {
  /** 'vektor': Koordinaten untereinander; 'punkt': Koordinaten nebeneinander mit senkrechtem Strich. */
  readonly form: 'vektor' | 'punkt';
  /** KaTeX-Bezeichnung vor dem Eingabefeld, z. B. `\vec{v}` oder `P'`. */
  readonly name: string;
  readonly x: Rational;
  readonly y: Rational;
}

/** Erwartetes Intervall (`answerType: 'interval'`, W2-4); `null` steht für −∞ (links) bzw. ∞ (rechts). */
export interface ExpectedInterval {
  readonly links: Rational | null;
  readonly rechts: Rational | null;
  /** true: Der Randwert gehört dazu. Bei −∞ und ∞ immer false. */
  readonly linksDabei: boolean;
  readonly rechtsDabei: boolean;
}

/**
 * Geforderte Darstellungsform der Antwort.
 * - 'integer': Ergebnis muss als ganze Zahl eingegeben werden.
 * - 'fraction_reduced': Ergebnis muss als vollständig gekürzter Bruch
 *   (oder ganze Zahl) eingegeben werden.
 * - 'fraction_denominator': Ergebnis muss als Bruch mit dem im Task
 *   angegebenen Zielnenner eingegeben werden (ungekürzt zulässig).
 * - 'any': keine Formforderung; wertgleiche Darstellungen sind korrekt.
 */
export type RequiredForm =
  | 'integer'
  | 'fraction_reduced'
  | 'fraction_denominator'
  | 'any';

/** Ergebniszustand der Antwortvalidierung. */
export type ValidationState = 'correct' | 'needs_form' | 'incorrect' | 'invalid_input';

/**
 * Exakte rationale Zahl in kanonischer Form: ggT(n, d) = 1, d > 0,
 * |n| ≤ 10^9 und d ≤ 10^9 (siehe rational.ts). JSON-kompatibel (Number-Komponenten).
 */
export interface Rational {
  readonly n: number;
  readonly d: number;
}

/**
 * Rationale Darstellung ohne Kanonisierungsgarantie (z. B. Ergebnis von
 * expandTo): Zähler und Nenner sind sichere ganze Zahlen, der Nenner ist ≠ 0,
 * die Darstellung kann ungekürzt sein.
 */
export interface Fraction {
  readonly n: number;
  readonly d: number;
}

/**
 * Deklarative Abbildung gleich großer Teilflächen (rechteckiges Raster).
 * Die Teilflächen sind zeilenweise von links nach rechts, von oben nach unten
 * ab 0 nummeriert; `gefaerbt` enthält die Nummern der eingefärbten Teilflächen
 * (aufsteigend, ohne Doppelungen). Gesamtzahl der Teilflächen: zeilen · spalten.
 * Vollständig aus den mathematischen Parametern abgeleitet, JSON-kompatibel.
 */
export interface TeilflaechenFigure {
  readonly kind: 'teilflaechen-raster';
  readonly zeilen: number;
  readonly spalten: number;
  readonly gefaerbt: readonly number[];
}

/**
 * Deklarative Tabelle ohne Renderer (P2.2.2): Spaltenüberschriften und Zeilen
 * als reine Textzellen. Alle Inhalte sind aus den mathematischen Parametern
 * abgeleitet; JSON-kompatibel.
 */
export interface TabelleFigure {
  readonly kind: 'tabelle';
  readonly spalten: readonly string[];
  readonly zeilen: readonly (readonly string[])[];
}

// ---------------------------------------------------------------------------
// Geometrische Abbildungen (P2.2.3): deklarativ, JSON-kompatibel, ohne Renderer-Logik.
// Alle Werte stammen aus denselben Parametern wie Aufgabentext und Erwartungswert.
// ---------------------------------------------------------------------------

/**
 * Punkt einer ebenen Figur in mathematischen Koordinaten (y nach oben) in der
 * Koordinateneinheit der Figur. Eckpunkte tragen Großbuchstaben; Hilfspunkte
 * (z. B. Höhenfußpunkte) sind `beschriftet: false`.
 */
export interface GeoPunkt {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly beschriftet: boolean;
}

/**
 * Geschlossenes Polygon aus Punktnamen, Eckpunkte gegen den Uhrzeigersinn.
 * - 'figur': äußere Begrenzung (durchgezogen),
 * - 'teil': Teilfläche (Zerlegung, Netzfläche), Rand als Hilfslinie bzw. Faltkante,
 * - 'aussparung': herausgeschnittene Fläche (schraffiert, Rand durchgezogen).
 * `kennzeichnung` (z. B. „A_1“) wird mittig in der Fläche gezeigt, sonst null.
 */
export interface GeoFlaeche {
  readonly punkte: readonly string[];
  readonly rolle: 'figur' | 'teil' | 'aussparung';
  readonly kennzeichnung: string | null;
}

/** Zusätzliche Strecke: Höhe, Diagonale, Hilfslinie (Zerlegung/Ergänzung) oder Verlängerung einer Grundseite. */
export interface GeoStrecke {
  readonly von: string;
  readonly bis: string;
  readonly art: 'hoehe' | 'diagonale' | 'hilfslinie' | 'verlaengerung';
}

/**
 * Maßangabe an einer Strecke zwischen zwei Punkten. `wert` ist die Länge in `einheit`
 * (kann von der Koordinateneinheit der Figur abweichen); bei `gesucht` steht kein Wert
 * in den Daten (Anzeige „bezeichner = ?“), bei `wert: null` ohne `gesucht` nur der Bezeichner.
 * `platz`: 'aussen' = auf der vom Figurenschwerpunkt abgewandten Seite, 'links'/'rechts'
 * relativ zur Richtung von → bis (links = gegen den Uhrzeigersinn).
 */
export interface GeoMass {
  readonly von: string;
  readonly bis: string;
  readonly bezeichner: string;
  readonly wert: Rational | null;
  readonly einheit: string;
  readonly gesucht: boolean;
  readonly platz: 'aussen' | 'links' | 'rechts';
}

/** Rechter Winkel am `scheitel` zwischen den Schenkeln zu `schenkel1` und `schenkel2` (Darstellung: Winkelbogen mit Punkt). */
export interface GeoRechterWinkel {
  readonly scheitel: string;
  readonly schenkel1: string;
  readonly schenkel2: string;
}

/**
 * Netz eines Würfels oder Quaders: Topologie-Kennung und Zuordnung der Netzflächen
 * (die Polygone mit Rolle 'teil' in Reihenfolge) zu den Kantenpaaren des Körpers:
 * 'ab' (Länge · Breite), 'ac' (Länge · Höhe), 'bc' (Breite · Höhe).
 */
export interface GeoNetz {
  readonly koerper: 'wuerfel' | 'quader';
  readonly topologie: string;
  readonly zuordnung: readonly ('ab' | 'ac' | 'bc')[];
}

/** Ebene Figur (Dreieck, Vierecke, zusammengesetzte Flächen, Körpernetze, Einheitsraster). */
export interface EbeneFigur {
  readonly kind: 'ebene-figur';
  /** Längeneinheit der Koordinaten (z. B. 'cm'); Flächeneinheiten sind ausgeschlossen. */
  readonly einheit: string;
  readonly punkte: readonly GeoPunkt[];
  readonly flaechen: readonly GeoFlaeche[];
  readonly strecken: readonly GeoStrecke[];
  readonly masse: readonly GeoMass[];
  readonly rechteWinkel: readonly GeoRechterWinkel[];
  /** Kantenlänge der Einheitsquadrate eines Hilfsgitters (Koordinateneinheit) oder null. */
  readonly raster: number | null;
  readonly netz: GeoNetz | null;
}

/** Kantenlänge eines Schrägbilds (Länge a, Breite b, Höhe c; beim Würfel nur a). */
export interface GeoKante {
  readonly bezeichner: 'a' | 'b' | 'c';
  readonly wert: Rational;
  readonly einheit: string;
}

/**
 * Schrägbild eines Würfels oder Quaders: unverzerrte Vorderfläche (a · c), Tiefenkante b
 * unter `winkelGrad` mit dem Verkürzungsfaktor `verkuerzung`; die Kantenlängen sind die
 * tatsächlichen Längen, nicht die Bildschirmlängen.
 */
export interface SchraegbildFigur {
  readonly kind: 'schraegbild';
  readonly koerper: 'wuerfel' | 'quader';
  readonly kanten: readonly GeoKante[];
  readonly winkelGrad: number;
  readonly verkuerzung: Rational;
}

// ---------------------------------------------------------------------------
// Zuordnungsgraphen (P2.2.5): deklarativ, JSON-kompatibel, ohne Renderer-Logik.
// Alle Zahlen sind exakte endliche Dezimalzahlen in Achseneinheiten (keine
// Gleitkommanäherungen aus dem Sachmodell).
// ---------------------------------------------------------------------------

/**
 * Achse eines Zuordnungsgraphen. `max` ist der größte beschriftete Achsenwert,
 * `teilung` die Anzahl der gleich großen Abschnitte von 0 bis `max`. Die
 * Teilstriche liegen bei k · max / teilung (k = 0 … teilung) und werden mit
 * ihrem echten Wert beschriftet; der Ursprung O trägt keine Doppelbeschriftung.
 */
export interface ZuordnungsAchse {
  readonly bezeichnung: string;
  readonly einheit: string | null;
  readonly max: number;
  readonly teilung: number;
}

/**
 * Punkt eines Graphen in Achseneinheiten. `kennzeichen` wird neben dem Punkt
 * angezeigt (z. B. „P₁“), sonst null. Ein Punkt mit `gesucht: true` wird bei
 * durchgehender Verbindung (Halbgerade, Gerade) **nicht** gesetzt: Die Darstellung
 * markiert nur seine x-Stelle mit einem Fragezeichen; der y-Wert wird an der Linie
 * abgelesen. Bei diskreten Stützpunkten (`verbindung: 'keine'`) wird der Punkt
 * gezeichnet (Ablesen der Anzahl), sein y-Wert steht nur an der Achse.
 */
export interface ZuordnungsPunkt {
  readonly x: number;
  readonly y: number;
  readonly kennzeichen: string | null;
  readonly gesucht: boolean;
}

/**
 * Ein Teilgraph einer Zuordnung.
 * - 'ursprungshalbgerade': durchgehende Halbgerade durch den Ursprung (k > 0),
 *   also die Darstellung einer direkten Proportionalität;
 * - 'gerade': durchgehende Gerade mit Achsenabschnitt ≠ 0 (nicht proportional);
 * - 'hyperbelast': durchgehender Hyperbelast (indirekte Proportionalität, W2-5) durch die eingezeichneten Punkte mit
 *   gemeinsamem Produkt x · y;
 * - 'keine': nur die eingezeichneten Punkte (diskret; keine durchgehende
 *   Verbindung – bei diskreten Anzahlen ohne fachliche Rechtfertigung Pflicht).
 * `kennung` beschriftet den Teilgraphen (Auswahlaufgaben A–D), sonst null.
 * `achsenabschnitt` ist der y-Wert bei x = 0 (bei 'ursprungshalbgerade' 0).
 */
export interface ZuordnungsGraph {
  readonly kennung: string | null;
  readonly punkte: readonly ZuordnungsPunkt[];
  readonly verbindung: 'ursprungshalbgerade' | 'gerade' | 'hyperbelast' | 'keine';
  readonly achsenabschnitt: number;
}

/**
 * Zuordnungsgraph mit x- und y-Achse. `gitter` zeichnet Hilfslinien an den
 * Teilstrichen (nur bei eindeutigem Raster sinnvoll). Mehrere Graphen in einer
 * Abbildung sind durch Strichmuster und die Kennungen A–D unterscheidbar.
 */
export interface ZuordnungsgraphFigure {
  readonly kind: 'zuordnungsgraph';
  readonly xAchse: ZuordnungsAchse;
  readonly yAchse: ZuordnungsAchse;
  readonly graphen: readonly ZuordnungsGraph[];
  readonly gitter: boolean;
}

// ---------------------------------------------------------------------------
// Prozentstreifen (P2.2.5 Teil B): deklarativ, JSON-kompatibel, ohne Renderer-Logik.
// ---------------------------------------------------------------------------

/**
 * Ein Abschnitt eines Prozentstreifens. `anteil` ist der Anteil am Ganzen als
 * exakter Bruch (0 < anteil ≤ 1); im maßstäblichen Streifen ist die Breite
 * proportional dazu. `beschriftung` ist der sichtbare Text des Abschnitts und
 * enthält bei `gesucht: true` nie den gesuchten Wert, sondern ein „?“.
 */
export interface ProzentstreifenAbschnitt {
  readonly anteil: Rational;
  readonly beschriftung: string;
  readonly gesucht: boolean;
}

/**
 * Prozentstreifen: Der Gesamtstreifen entspricht 100 %. `darstellung` ist
 * - 'massstaeblich': Breiten proportional zu den Anteilen (exakt ablesbar),
 * - 'schematisch': alle Abschnitte gleich breit und ausdrücklich als
 *   schematisch gekennzeichnet (Pflicht, wenn der Prozentsatz gesucht ist und
 *   eine maßstäbliche Fläche die Rechenaufgabe erledigen würde).
 * `gesamtBeschriftung` steht unter dem Streifen (z. B. „100 % ≙ 240 €“ oder
 * „100 % ≙ ?“) und enthält nie den gesuchten Wert.
 */
export interface ProzentstreifenFigure {
  readonly kind: 'prozentstreifen';
  readonly abschnitte: readonly ProzentstreifenAbschnitt[];
  readonly gesamtBeschriftung: string;
  readonly darstellung: 'massstaeblich' | 'schematisch';
}

// ---------------------------------------------------------------------------
// Abbildungen für Herrn Winkel und Frau Zufall (ZW-0): deklarativ, JSON-kompatibel, ohne Renderer-Logik.
// ---------------------------------------------------------------------------

/**
 * Werteachse eines Diagramms: Teilstriche und Gitterlinien bei k · max / teilung (k = 0 … teilung).
 * `beschriftungAlle` gibt an, jede wievielte Gitterlinie beschriftet ist (1 = alle; 2 = jede zweite).
 */
export interface DiagrammAchse {
  readonly bezeichnung: string;
  readonly max: number;
  readonly teilung: number;
  readonly beschriftungAlle: 1 | 2;
}

/**
 * Säulen-, Balken- oder Liniendiagramm mit einer Datenreihe. Alle Werte liegen exakt auf einer Gitterlinie
 * (AF10: „abgelesene Werte liegen exakt auf ablesbaren Skalenwerten“). Beim Liniendiagramm sind die Kategorien
 * Zeitpunkte in gleichen Abständen; die Punkte werden mit Strecken verbunden.
 */
export interface DiagrammFigure {
  readonly kind: 'diagramm';
  readonly art: 'saeulen' | 'balken' | 'linie';
  readonly titel: string;
  readonly kategorienBezeichnung: string;
  readonly kategorien: readonly string[];
  readonly werte: readonly number[];
  readonly achse: DiagrammAchse;
}

/** Sektor eines Kreisdiagramms; Anteil als exakter Bruch, Summe aller Anteile = 1. */
export interface KreisSektor {
  readonly beschriftung: string;
  readonly anteil: Rational;
}

/**
 * Kreisdiagramm. Die Sektoren beginnen oben und folgen im Uhrzeigersinn. `teilung` zeichnet gestrichelte Hilfsradien
 * in gleich großen Abständen (z. B. 8 → Achtel), damit Anteile exakt ablesbar sind; 0 = keine Hilfsradien.
 * Sektoren unterscheiden sich durch Muster und Beschriftung, nicht nur durch Farbe.
 */
export interface KreisdiagrammFigure {
  readonly kind: 'kreisdiagramm';
  readonly titel: string;
  readonly sektoren: readonly KreisSektor[];
  readonly teilung: number;
}

/** Knoten eines Baumdiagramms; `text` „?“ markiert einen fehlenden Eintrag. */
export interface BaumKnoten {
  readonly text: string;
  readonly kinder: readonly BaumKnoten[];
}

/** Baumdiagramm von links nach rechts; `stufen` sind die Spaltenüberschriften (eine je Ebene). */
export interface BaumdiagrammFigure {
  readonly kind: 'baumdiagramm';
  readonly stufen: readonly string[];
  readonly aeste: readonly BaumKnoten[];
}

/** Linie einer Geometrieskizze zwischen zwei benannten Punkten. Halbgeraden beginnen in `von` und laufen über `bis` hinaus. */
export interface SkizzenLinie {
  readonly von: string;
  readonly bis: string;
  readonly art: 'strecke' | 'halbgerade' | 'gerade';
  /** Name an der Linie (z. B. „g“), sonst null. */
  readonly name: string | null;
  /** 'normal' durchgezogen, 'achse' Strich-Punkt (Spiegel- bzw. Symmetrieachse), 'hilfslinie' gestrichelt, 'markiert' dick. */
  readonly stil: 'normal' | 'achse' | 'hilfslinie' | 'markiert';
  /** true: Pfeilspitze am Ende `bis` (Pfeil einer Parallelverschiebung, W2-5; nur bei `strecke`). */
  readonly pfeil?: boolean;
}

/** Winkel am Scheitel, gemessen gegen den Uhrzeigersinn vom Schenkel zu `schenkel1` zum Schenkel zu `schenkel2`. */
export interface SkizzenWinkel {
  readonly scheitel: string;
  readonly schenkel1: string;
  readonly schenkel2: string;
  readonly beschriftung: string | null;
  /** Rechter Winkel: Bogen mit Punkt (MATH_STYLE_GUIDE). */
  readonly recht: boolean;
  /** false: nur die Beschriftung im Winkelfeld, ohne Bogen (z. B. nicht benötigte Winkel am Geradenkreuz). */
  readonly bogen?: boolean;
}

/** Kreis um einen benannten Punkt; `flaeche` füllt die Kreisfläche. */
export interface SkizzenKreis {
  readonly mittelpunkt: string;
  readonly radius: number;
  readonly flaeche: boolean;
}

/** Kreisbogen (z. B. Konstruktionsbogen oder Kreissektor) von `vonGrad` gegen den Uhrzeigersinn bis `bisGrad`. */
export interface SkizzenBogen {
  readonly mittelpunkt: string;
  readonly radius: number;
  readonly vonGrad: number;
  readonly bisGrad: number;
  /** 'konstruktion' dünn, 'sektor' gefüllter Kreissektor. */
  readonly art: 'konstruktion' | 'sektor';
}

/** Polygon aus Punktnamen (gegen den Uhrzeigersinn); `flaeche` füllt es hell. */
export interface SkizzenPolygon {
  readonly punkte: readonly string[];
  readonly flaeche: boolean;
}

/**
 * Geometrieskizze in mathematischen Koordinaten (y nach oben): Punkte, Linien, Polygone, Kreise, Bögen und Winkel,
 * optional auf Karogitter oder in einem Koordinatensystem mit vier Quadranten (Einheit 1, Achsen x und y,
 * Ursprung O). Die Skizze ist maßstäblich; Winkel werden in ihrer tatsächlichen Größe gezeichnet.
 */
export interface GeoSkizzeFigure {
  readonly kind: 'geo-skizze';
  readonly punkte: readonly GeoPunkt[];
  readonly linien: readonly SkizzenLinie[];
  readonly polygone: readonly SkizzenPolygon[];
  readonly kreise: readonly SkizzenKreis[];
  readonly boegen: readonly SkizzenBogen[];
  readonly winkel: readonly SkizzenWinkel[];
  /** Beschriftungen an Strecken (z. B. Seitenlängen), mittig neben der Strecke. */
  readonly streckenText: readonly { readonly von: string; readonly bis: string; readonly text: string }[];
  readonly koordinaten: { readonly xMin: number; readonly xMax: number; readonly yMin: number; readonly yMax: number } | null;
  /** Karogitter ohne Achsen (Kästchenlänge 1), nur wenn `koordinaten` null ist. */
  readonly raster: boolean;
}

/**
 * Zahlengerade (GK-1): gleich lange Abschnitte zwischen den Teilstrichen 0 bis `teilstriche`. Beschriftungen und Punkte
 * liegen auf Teilstrichen; der Wert eines Punkts wird abgelesen und steht nie in den Daten.
 */
export interface ZahlengeradeFigure {
  readonly kind: 'zahlengerade';
  readonly teilstriche: number;
  readonly beschriftungen: readonly { readonly strich: number; readonly text: string }[];
  readonly punkte: readonly { readonly strich: number; readonly name: string }[];
}

export type KoerperArt = 'wuerfel' | 'quader' | 'prisma' | 'pyramide' | 'zylinder' | 'kegel' | 'kugel';

/** Schrägbild eines geometrischen Körpers ohne Maße (GK-5); verdeckte Kanten gestrichelt. */
export interface KoerperFigure {
  readonly kind: 'koerper';
  readonly koerper: KoerperArt;
}

/** Optionale Abbildung einer Aufgabe. */
export type TaskFigure =
  | TeilflaechenFigure
  | TabelleFigure
  | EbeneFigur
  | SchraegbildFigur
  | ZuordnungsgraphFigure
  | ProzentstreifenFigure
  | DiagrammFigure
  | KoerperFigure
  | KreisdiagrammFigure
  | BaumdiagrammFigure
  | GeoSkizzeFigure
  | ZahlengeradeFigure;

/**
 * Eine Antwortmöglichkeit einer Single-Choice-Aufgabe. `id` ist eine stabile,
 * von der Präsentationsreihenfolge abgeleitete Kennung (A, B, C, D); der
 * Anzeigetext steht in `text`.
 *
 * Renderer-Vertrag (P2.3): Ist `formula` vorhanden und nicht null, zeigt der
 * Renderer die KaTeX-Formel anstelle oder zusätzlich zum Anzeigetext (z. B. Terme
 * und Gleichungen in M06-ALG-02); `text` ist in diesem Fall eine Klartextfassung
 * oder Einordnung desselben Inhalts und wird nicht zusätzlich als Klartext-Formel
 * dargestellt. Bewertet wird ausschließlich `id` (validateChoiceAnswer);
 * `formula` ist reine Darstellung, geht aber in den Fingerprint ein.
 * Rückwärtskompatibel: bestehende Aufgaben haben kein `formula`.
 */
export interface AnswerChoice {
  readonly id: string;
  readonly text: string;
  /** Optionale KaTeX-Darstellung der Antwortmöglichkeit (kein HTML), sonst undefined/null. */
  readonly formula?: string | null;
  /** Abbildung als Antwortmöglichkeit (AF16); `text` ist dann neutral „Abbildung A“ usw. */
  readonly figure?: TaskFigure;
}

/** Ein Rechenschritt einer Musterlösung (Text und Formel getrennt). */
export interface SolutionStep {
  readonly text: string;
  readonly formula: string | null;
}

/** Gestufte Hilfestellung. */
export interface Hint {
  readonly text: string;
  readonly formula: string | null;
}

/** Parameterwert einer Aufgabe (Zahl, Bruch oder Text). */
export type TaskParamValue = number | Rational | string | boolean | null;

/**
 * Kanonisierte mathematische Aufgabenparameter. Basis des Fingerprints
 * und des späteren Speicherungsdatenvertrags; JSON-kompatibel.
 */
export type TaskParams = Readonly<Record<string, TaskParamValue | readonly TaskParamValue[]>>;

/** Vollständige Aufgabe gemäß Generatorvertrag. */
export interface MathTask {
  readonly generatorId: GeneratorId;
  readonly topicId: TopicId;
  readonly grade: Grade;
  readonly profile: ProfileAssignment;
  readonly difficulty: DifficultyLevel;
  readonly seed: string;
  /**
   * Stabiler Fingerprint des präsentierten Aufgabeninhalts (16 Hex-Zeichen):
   * prompt, promptFormula, figure, answerType, requiredForm, targetDenominator
   * und die Antwortmöglichkeiten (choices, nur Anzeigetexte in
   * Präsentationsreihenfolge). Unabhängig von Seed, Generator-ID, Stufe,
   * Variante und von der ID der richtigen Antwort.
   */
  readonly fingerprint: string;
  /** Mathematisch relevante, kanonisierte Parameter. */
  readonly params: TaskParams;
  /** Aufgabenvariante (stabil, z. B. 'standard', 'sachkontext-temperatur'). */
  readonly variant: string;
  /**
   * Aufgabentext (Klartext, ohne HTML, ohne Formelsyntax): Anweisung bzw.
   * Sachkontext. Der mathematische Ausdruck steht – sofern vorhanden – nur in
   * `promptFormula` und nicht zusätzlich im Klartext (keine doppelte Darstellung).
   */
  readonly prompt: string;
  /** KaTeX-Darstellung des Aufgabenausdrucks (amtliche Darstellung), sonst null. */
  readonly promptFormula: string | null;
  /** Optionale deklarative Abbildung (null, wenn die Aufgabe keine hat). */
  readonly figure: TaskFigure | null;
  readonly answerType: AnswerType;
  /**
   * Erwarteter mathematischer Wert (exakt, kanonisch) bei `number` und
   * `fraction`. Bei `single_choice` ist `expected` der 0-basierte Index der
   * richtigen Antwortmöglichkeit in `choices` (ganze Zahl); maßgeblich für die
   * Validierung ist dort `expectedChoiceId`.
   */
  readonly expected: Rational;
  readonly requiredForm: RequiredForm;
  /** Zielnenner, falls requiredForm === 'fraction_denominator'. */
  readonly targetDenominator: number | null;
  /**
   * Antwortmöglichkeiten in Präsentationsreihenfolge (nur `single_choice`),
   * sonst null. Genau eine davon ist richtig; die Reihenfolge ist deterministisch
   * aus dem Seed abgeleitet.
   */
  readonly choices: readonly AnswerChoice[] | null;
  /** Stabile ID der richtigen Antwortmöglichkeit (nur `single_choice`), sonst null. */
  readonly expectedChoiceId: string | null;
  /** Erwartete Koordinaten (nur `pair`); `expected` ist dann die x-Koordinate. */
  readonly expectedPair?: ExpectedPair;
  /** Erwartetes Intervall (nur `interval`); `expected` ist dann der erste endliche Randwert. */
  readonly expectedInterval?: ExpectedInterval;
  /** Strukturierte Eingabe oder Akzeptanzregel (GK-1). `expected` ist dann ein Beispielwert bzw. der erste Feldwert. */
  readonly eingabe?: Eingabe;
  /** Alle Aufgaben dieses Pakets: ohne Taschenrechner. */
  readonly calculatorAllowed: false;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/** Eingabe für einen Generator: deterministisch, ohne Weltbezug. */
export interface GeneratorRequest {
  readonly level: DifficultyLevel;
  readonly seed: string;
  /**
   * Didaktische Schwierigkeitsstufe der Mission (GDD 7.2, E-03d), unabhängig vom Generatorniveau. Steuert nur die
   * Darstellung (Stufe 1: Malpunkt zwischen Koeffizient und Variable sowie vor Klammern, Q08). Ohne Angabe bleibt die
   * bisherige Darstellung unverändert.
   */
  readonly stage?: 1 | 2 | 3;
}

export interface GeneratorDefinition {
  readonly generatorId: GeneratorId;
  readonly topicId: TopicId;
  readonly grade: Grade;
  readonly generate: (request: GeneratorRequest) => MathTask;
}
