/**
 * EW: Was die Leute in Wurzelburg erzählen. Roter Faden ist das Waldfest: Die Alte Wurzel bekommt ihren 1024. Jahresring
 * (1024 = 32²), und die ganze Stadt bereitet sich darauf vor. Dazu zwei kleine Rätsel, die sich nur im Gespräch lösen: Wo ist
 * die Kurbel der Zugbrücke, und wer hat das vierte Ruderboot? Alle Personen sind fiktiv (N05), kein Text enthält eine Aufgabe.
 *
 * `ziel` nennt Lehrkraft oder Ort, auf den ein Satz hinweist, `bei` das Gebäude oder die Himmelsrichtung vom Wurzelplatz aus.
 * Beides prüft `tests/unit/saetze-wurzelburg.test.ts` gegen die Karte, damit kein Hinweis in die Irre führt.
 */
export type Richtung = 'N' | 'NO' | 'O' | 'SO' | 'S' | 'SW' | 'W' | 'NW';

export interface Satz {
  readonly text: string;
  /** Kennung ohne Weltpräfix: Lehrkraft (`herr-ziffer`) oder Ort (`stollen`). */
  readonly ziel?: string;
  /** Kurzname des Gebäudes in höchstens 320 px Entfernung vom Ziel. */
  readonly bei?: string;
  readonly richtung?: Richtung;
}

const s = (text: string, ziel?: string, bei?: string, richtung?: Richtung): Satz => ({ text, ...(ziel && { ziel }), ...(bei && { bei }), ...(richtung && { richtung }) });

/** Fußgängerinnen und Fußgänger: Alltag und Waldfest. */
export const ALLTAG: readonly Satz[] = [
  s('Hast du schon gehört? Die Alte Wurzel bekommt ihren 1024. Jahresring. Das feiern wir mit dem Waldfest!'),
  s('Zum Waldfest gibt es einen Kuchen mit 32 Kerzen. Jede Kerze steht für 32 Jahre. Rechne ruhig nach!'),
  s('Ich übe seit Tagen das Festlied. Meine Nachbarn üben seit Tagen Weghören.'),
  s('In Wurzelburg fragt man nicht, wie alt ein Baum ist. Man fragt, wie viele Ringe er hat.'),
  s('Angeblich verlaufen unter der ganzen Stadt Wurzeln. Mein Keller kann das bestätigen.'),
  s('Ich wollte abkürzen und bin im Wurzelwald gelandet. Jetzt kenne ich drei Rehe mit Namen.'),
  s('Die Leute aus Zahlenheim fragen immer, wo hier der Marktplatz ist. Der heißt bei uns Wurzelplatz!'),
  s('Zum Fest soll die Zugbrücke hochgehen. Dafür müsste nur jemand die Kurbel finden. Seit 1583 sucht man sie.'),
  s('Früher hatte das Bootshaus vier Ruderboote. Jetzt sind es drei. Darüber redet am Hafen niemand gern.'),
  s('Heute riecht der ganze Osten der Stadt nach gebrannten Mandeln. Ich wohne im Westen. Leider.'),
  s('Ich habe dem Förster beim Zählen der Jahresringe geholfen. Bei 600 musste ich niesen. Dann ging es von vorne los.'),
  s('Pass auf, dass du im Wald nicht auf eine Wurzel trittst. Hier weiß man nie, zu wem sie gehört.'),
  s('Mein Opa sagt, beim letzten Waldfest war er noch klein. Mein Opa ist heute noch klein.'),
  s('Die Bahnhofsuhr geht zwei Minuten vor. Wer das weiß, hat zwei Minuten mehr vom Tag.'),
];

/** Spielmechanik, erzählt als guter Rat. */
export const RATSCHLAEGE: readonly Satz[] = [
  s('Wer bei einer Lehrkraft einen Stern holt, bekommt eine Spezialmission angeboten. Da wird es erst richtig spannend!'),
  s('Du suchst jemanden? Schlag dein Abenteuerbuch auf. Zu jeder Lehrkraft, die du noch nicht kennst, steht dort ein Rätselhinweis.'),
  s('Manche Türen gehen erst nach drei Aufgaben auf. Dahinter liegen die besten Orte der Stadt, versprochen.'),
  s('Zu Fuß ist Wurzelburg riesig. Stell dich neben ein geparktes Auto und steig ein, hier wird gern geteilt.'),
  s('Aussteigen geht nur, wenn der Wagen steht. Ich weiß, wovon ich rede.'),
  s('Nicht vergessen: Im Menü bekommst du einen Code für deinen Spielstand. Schreib ihn auf, sonst ist alles weg!'),
  s('Geh ruhig in die Häuser hinein! Drinnen gibt es Leute mit Aufträgen, und die bringen auch XP.'),
  s('Hat eine Lehrkraft dir ihren ersten Stern gegeben, traust du dich auch an Stufe zwei. Da gibt es mehr XP.'),
  s('Halte die Augen offen: Wer einen besonderen Ort findet, bekommt 50 XP. Ganz ohne zu rechnen!'),
  s('Du hast eine Spezialmission? Dann folge der Linie auf der Karte. Ich folge immer nur meinem Hund.'),
  s('Nach einem Fehler ist nicht Schluss. Hol dir einen Hinweis und versuch es noch einmal, das zählt trotzdem.'),
  s('Alle Sterne, alle Spezialmissionen, alle besonderen Orte: So holt man das Meisterabzeichen von Wurzelburg.'),
];

/** Wegweiser zu Orten. */
export const ORTSHINWEISE: readonly Satz[] = [
  s('Der größte Baum weit und breit steht oben im Wurzelwald. Vom Wurzelplatz immer nach Norden!', 'alte-wurzel', undefined, 'N'),
  s('Neben der Alten Wurzel ist ein Loch im Boden. Da geht es zur Wurzelkammer. Zieh den Kopf ein!', 'wurzelkammer', 'wurzelloch', 'N'),
  s('Hinter dem Rathaus ist eine schwere Klappe. Darunter gluckert es. Meine Tante sagt: ein Gang!', 'brunnengang', 'rathaus'),
  s('Die Bibliothek hat einen Keller. Die Tür ist hinten, und sie mag nur Leute, die rechnen.', 'bibliothekskeller', 'bibliothek'),
  s('Ganz im Nordosten tropft eine Höhle vor sich hin. Ein Gitter schützt sie, aber das ist zu knacken.', 'hoehle', 'hoehle', 'NO'),
  s('Hinter der Burg führt eine Tür in den Fels. Früher war da das Verlies, heute wohnen dort Wurzeln.', 'verlies', 'burg-palas', 'NW'),
  s('Beim Steinmetz im Steinbruch beginnt ein Stollen. An seinem Ende steht ein Stuhl. Frag mich nicht!', 'stollen', 'steinmetz', 'NO'),
  s('Im Vermessungsamt gibt es einen Kartenraum, der auf keiner Karte steht. Das nenne ich Humor.', 'kartenraum', 'vermessungsamt', 'O'),
  s('Unter dem Strandbad liegt ein altes Bootshaus. Die Tür klemmt, der Verstand hilft.', 'bootshaus', 'strandbad', 'S'),
  s('Weit im Südwesten steht der Leuchtturm auf der Mole. Alle zwölf Sekunden blinkt er. Ich zähle nachts mit.', 'laternenraum', 'leuchtturm', 'SW'),
  s('Am Hafen gibt es einen Anleger, an dem keiner mehr anlegt. Bei Nebel ist es dort am schönsten.', 'anleger', undefined, 'SW'),
  s('Westlich der Burg führt eine Treppe hinauf. Auf der untersten Stufe steht, wie viele noch kommen.', 'felsentreppe', undefined, 'NW'),
  s('Neben der Schluchtbrücke gibt es eine Kanzel mit Aussicht. Schwindelfrei solltest du schon sein.', 'aussichtskanzel', undefined, 'NO'),
  s('Welches Windrad das höchste ist? Das ganz im Osten vom Windpark, gleich an der Straße.', 'windrad', 'windrad-4', 'NW'),
];

/** Wegweiser zu den zwanzig Lehrkräften, eine je Person. */
export const LEHRKRAFTHINWEISE: readonly Satz[] = [
  s('Vor der Bibliothek steht Herr Ziffer und zählt Nachkommastellen. Er braucht eine Pause, erlöse ihn!', 'herr-ziffer', 'bibliothek'),
  s('Frau Bruchmann sitzt vor dem Café Wurzelwerk und bewacht ein Achtel Karottenkuchen.', 'frau-bruchmann', 'cafe'),
  s('Am Rathaus sucht Herr Unbekannt nach x und y. Ich habe schon unter der Bank nachgesehen.', 'herr-unbekannt', 'rathaus'),
  s('Herr Komma steht am Riesenrad und rechnet aus, welche Gondel als Nächstes kommt.', 'herr-komma', 'riesenrad', 'O'),
  s('Auf der Kirmes, gleich bei der Losbude, würfelt Frau Zufall. Sie gewinnt nie. Sie sagt, das sei normal.', 'frau-zufall', 'losbude'),
  s('Am Bootsverleih im Süden misst Frau Maß die Boote nach. Zweimal. Das zweite Mal zur Sicherheit.', 'frau-mass', 'bootsverleih', 'S'),
  s('Herr Winkel steht beim Leuchtturm und peilt Schiffe an. Manche winken zurück.', 'herr-winkel', 'leuchtturm', 'SW'),
  s('Frau Kubik ist im Steinbruch. Sie sucht einen Quader mit Charakter.', 'frau-kubik', 'steinbruch', 'NO'),
  s('Im Burghof zeichnet Frau Zirkel Kreise in den Kies. Die Ritter müssen jetzt außen herum gehen.', 'frau-zirkel', 'burg-palas', 'NW'),
  s('Herr Kathete steht an der Zugbrücke, mit einer Leiter. Frag ihn lieber nicht, ob sie schief steht.', 'herr-kathete', 'torwache', 'NW'),
  s('Du willst zu Herrn Pfeil? Ab zum Bahnhof! Er zeigt dort allen, wo es langgeht, auch ungefragt.', 'herr-pfeil', 'bahnhof', 'O'),
  s('Herr Zins wartet am Hafenkontor darauf, dass sein Geld wächst. Zuschauen hilft angeblich.', 'herr-zins', 'hafenkontor', 'SW'),
  s('Beim Umspannwerk im Westen passt Frau Kehrwert auf, dass alle Windräder gerecht teilen.', 'frau-kehrwert', 'umspannwerk', 'W'),
  s('Herr Gerade steht an der Schluchtbrücke. Seit er sie gesehen hat, will er nirgendwo anders mehr hin.', 'herr-gerade', undefined, 'NO'),
  s('Zwischen Försterei und Holzlager trifft man Herrn Binom. Er grüßt immer doppelt.', 'herr-binom', 'foersterei', 'N'),
  s('Frau Scheitel steht am Sprungturm und sucht den höchsten Punkt. Gesprungen ist sie noch nie.', 'frau-scheitel', 'sprungturm', 'S'),
  s('Frau Raute findest du bei der Glaserei in der Neustadt. Sie sortiert dort Scherben nach Ecken.', 'frau-raute', 'glaserei', 'O'),
  s('Frau Wurzel? Wo soll sie schon sein! Unter der Alten Wurzel natürlich, mit einem Spaten.', 'frau-wurzel', 'wurzelloch', 'N'),
  s('Im Windpark dreht sich noch jemand außer den Windrädern: Frau Kreisel. Sie denkt gerade nach.', 'frau-kreisel', 'windrad-3', 'NW'),
  s('Frau Strahl steht mit ihrer Lupe vor dem Vermessungsamt. Sie hat mich vergrößert, ich fand es nett.', 'frau-strahl', 'vermessungsamt', 'O'),
];

export interface Gruppe {
  /** Anzeigenamen, reihum vergeben. */
  readonly wer: readonly string[];
  readonly saetze: readonly Satz[];
}

/** Personengruppen der Belebung (Kennungen aus `src/leben/stimmung.ts`): Sie reden über den Ort, an dem sie stehen. */
export const GRUPPEN: Readonly<Record<string, Gruppe>> = {
  kirmes: {
    wer: ['Kirmesgast', 'Karussellfan', 'Jemand mit Zuckerwatte', 'Kirmesgast'],
    saetze: [
      s('Die Kirmes eröffnet das Waldfest. Ich eröffne die dritte Tüte Mandeln.'),
      s('Ich bin fünfmal Kettenkarussell gefahren. Die Stadt dreht sich immer noch.'),
      s('Bei der Losbude steht ehrlich dran, wie viele Gewinne im Eimer sind. So etwas gibt es nur in Wurzelburg!'),
      s('Aus der Geisterbahn kam gerade ein Schrei. Es war das Gespenst. Jemand hatte „Buh“ gesagt.'),
      s('Vom Riesenrad aus sieht man die Alte Wurzel. Sie winkt sogar. Gut, vielleicht ist es der Wind.', 'gondel', 'riesenrad'),
      s('Frau Zufall steht bei der Losbude. Sie sagt, mein Glück sei berechenbar. Das macht mir Sorgen.', 'frau-zufall', 'losbude'),
      s('Beim Hau den Lukas klingelt jeder dritte Schlag. Ich war der erste und der zweite.'),
      s('Mein Luftballon ist weggeflogen. Der Ballonmann sagt, der kommt spätestens in Achsenburg wieder herunter.'),
      s('Die Enten beim Entenangeln haben Nummern. Ich habe viermal dieselbe gefangen. Wir sind jetzt befreundet.'),
      s('Herr Komma hat am Riesenrad ein Schild korrigiert. Der Betreiber hat sich sogar bedankt!', 'herr-komma', 'riesenrad'),
      s('Ich suche den Ausgang aus dem Autoscooter. Nein, ich bin draußen. Mein Kopf fährt noch.'),
      s('Heute Abend gehen hier alle Lichter an. Den Strom dafür machen die Windräder im Westen.'),
      s('Im Festzelt probt die Kapelle. Es gibt ein Lied mit 1024 Strophen. Zum Glück singen sie nur eine.'),
      s('Hier war eben eine Katze. Sie saß vor den Mandeln und hat sehr laut nicht gebettelt.'),
      s('Hast du ein Fahrzeug? Stell es am Rand ab und lauf. Hier drin kommt nicht einmal der Bürgermeister durch.'),
      s('Ich habe zwanzig Lose gekauft und eine Trillerpfeife gewonnen. Meine Familie redet nicht mehr mit mir.'),
    ],
  },
  'kirmes-stand': {
    wer: ['Gast an der Bude'],
    saetze: [
      s('Ich stehe hier an. Wofür? Keine Ahnung, aber die Schlange sah gut aus.'),
      s('Zweimal Mandeln, einmal Lebkuchen. Oder andersherum. Drängel nicht, ich denke!'),
      s('Die Lebkuchenherzen haben dieses Jahr Jahresringe aus Zuckerguss. Für das Waldfest!'),
      s('Wenn du durch die Tür der Mandelbude gehst, hat Herr Krokant vielleicht einen Auftrag für dich.'),
      s('Ich nehme immer das, was die Person vor mir nimmt. Heute sind es Gurken am Stiel.'),
      s('Psst, geh lieber links herum. Rechts steht jemand, der seinen Urlaub erzählt.'),
    ],
  },
  'markt-nord': {
    wer: ['Marktbesuch', 'Stammkundin', 'Stammkunde'],
    saetze: [
      s('Für den Festkuchen brauche ich 32 Karotten. Ich habe 31. Das wird ein sehr stiller Skandal.'),
      s('Der Bürgermeister schreibt an seiner Festrede. Man hört ihn bis hierher seufzen.'),
      s('Dieses Pflaster hat Jahresringe wie ein Baum. In der Mitte steht der Brunnen.', 'wurzelbrunnen'),
      s('Kauf nichts, wenn du Hunger hast. Ich habe jetzt einen Kürbis namens Horst.'),
      s('Herr Ziffer hat vorhin meine Kirschen gezählt. Es waren 73. Jetzt sind es weniger.', 'herr-ziffer', 'bibliothek'),
      s('Hinter dem Rathaus gluckert es unter einer Klappe. Ich kaufe seitdem nur noch vorne ein.', 'brunnengang', 'rathaus'),
      s('Die Wirtin vom Café nimmt immer die krummen Karotten. Die schmecken nach mehr Weg.'),
      s('Morgens um sieben ist hier noch Ruhe. Um fünf nach sieben kommt Frau Möhre.'),
      s('Wer den Markt kennt, kennt die Stadt. Ich kenne vor allem den Käsestand.'),
    ],
  },
  'markt-sued': {
    wer: ['Marktbesuch', 'Jemand mit vollem Korb'],
    saetze: [
      s('Der Gitarrist dort drüben spielt seit heute früh dasselbe Lied. Es wird langsam besser.'),
      s('Mein Korb ist voll, mein Geldbeutel leer. So einfach ist indirekte Proportionalität. Sagt Frau Kehrwert.'),
      s('Setz dich mal an den Brunnen und hör zu. Hier erfährt man alles, meistens sogar Wahres.'),
      s('Heute gibt es Waldhonig vom Förster. Die Bienen wohnen direkt neben der Försterei.'),
    ],
  },
  biergarten: {
    wer: ['Gast im Biergarten'],
    saetze: [
      s('Eine Apfelschorle in der Sonne, und das Waldfest kann kommen!'),
      s('Drinnen im Gasthaus wird gekegelt. Hier draußen hört man nur das Poltern und das Jammern.'),
      s('Der Wirt hat zum Fest „Wurzelsuppe nach 1024 Jahre altem Rezept“. Ich nehme lieber etwas Frisches.'),
    ],
  },
  ritterlager: {
    wer: ['Ritterin Runhild', 'Ritter Eckbert', 'Knappin Wanda', 'Ritter Kuno', 'Burgfräulein Gisela'],
    saetze: [
      s('Seid gegrüßt! Zum Waldfest zeigen wir ein Turnier. Ganz ohne Kämpfen, wir werfen Kränze.'),
      s('Diese Rüstung wiegt zwanzig Kilo. Morgen lasse ich das Kettenhemd weg. Und den Helm. Und die Rüstung.'),
      s('Ich poliere Schilde. Alle zwölf. Der Ritter hat nur einen Arm frei, aber er kann sich nicht entscheiden.'),
      s('Die Kurbel der Zugbrücke? Der Kastellan im Rittersaal weiß, wo man weitersuchen kann. Frag ihn!'),
      s('Frau Zirkel hat gesagt, ich stehe auf einem Halbkreis. Jetzt traue ich mich nicht mehr weg.', 'frau-zirkel', 'burg-palas'),
    ],
  },
  zeltplatz: {
    wer: ['Camperin', 'Camper', 'Zeltkind'],
    saetze: [
      s('Nachts hört man hier die Kröten diskutieren. Heute ging es, glaube ich, um Fliegen.', 'waldweiher'),
      s('Wir zelten hier bis zum Waldfest. Das Zelt steht schon. Es lehnt ein bisschen.'),
      s('Folge den Laternen am Waldweg nach Westen, dann stehst du vor der Alten Wurzel.', 'alte-wurzel'),
      s('Am Ende des Waldwegs im Osten liegt die Tropfsteinhöhle. Ich war da! Also, vor dem Gitter.', 'hoehle', 'hoehle'),
    ],
  },
  steinbruch: {
    wer: ['Steinbrucharbeiter', 'Steinbrucharbeiterin', 'Baggerfan'],
    saetze: [
      s('Aus diesem Stein wird die Festbank für die Alte Wurzel. Sie soll 1024 Jahre halten. Mindestens.'),
      s('Der Stollen beim Steinmetz? Da arbeitet Herr Grubenlicht. Seine Lampe hängt an einem sehr komischen Haken.', 'stollen', 'steinmetz'),
      s('Frau Kubik klopft auf jeden Quader und horcht. Sie sagt, der Rauminhalt klingt mit.', 'frau-kubik', 'steinbruch'),
    ],
  },
  aussicht: {
    wer: ['Jemand mit Fernglas', 'Wanderin'],
    saetze: [
      s('Siehst du die Brücke? Schnurgerade! Herr Gerade steht dort und ist gerührt.', 'herr-gerade'),
      s('Bei gutem Wetter sieht man von hier bis zum See. Bei schlechtem sieht man das Wetter.'),
    ],
  },
  windpark: {
    wer: ['Spaziergängerin', 'Windradfan', 'Jemand mit Drachen'],
    saetze: [
      s('Neun Windräder! Zusammen beleuchten sie zum Waldfest die ganze Kirmes.'),
      s('Halt deine Mütze fest. Meine ist inzwischen am Hafen.'),
      s('Frau Kreisel und das Windrad drehen sich gleich schnell. Ich glaube, sie macht das mit Absicht.', 'frau-kreisel', 'windrad-3'),
    ],
  },
  fischmarkt: {
    wer: ['Kundin am Fischmarkt', 'Kunde am Fischmarkt'],
    saetze: [
      s('Die Möwe da oben beobachtet mein Brötchen. Ich beobachte die Möwe.'),
      s('Frischer Fisch riecht nach See. Nicht mehr ganz frischer riecht nach Ausrede.'),
      s('Zum Waldfest gibt es Räucherforelle für alle. Der Ofen raucht schon seit Montag.'),
      s('Frag am Leuchtturm mal den alten Seebären nach dem vierten Ruderboot. Und schau dabei auf seine Ohren!'),
      s('Der Kutter heißt „Wurzel Zwei“. Seine Fahrten hören nie auf.'),
      s('Ich kaufe hier jeden Freitag Fisch. Heute auch, aus Versehen.'),
    ],
  },
  hafenplatz: {
    wer: ['Matrose', 'Matrosin', 'Hafenbummlerin', 'Hafenbummler'],
    saetze: [
      s('Herr Zins steht drüben am Kontor. Er hat mir erklärt, warum ich reich werde. In 300 Jahren.', 'herr-zins', 'hafenkontor'),
      s('Immer nach Westen und dann die Mole hinaus, schon bist du beim Leuchtturm.', 'laternenraum', 'leuchtturm'),
      s('Der Dampfer fährt zwischen Badesteg und Ostufer hin und her. Der Kapitän sagt, er habe noch nie woanders gewendet.'),
      s('Siehst du den leeren Anleger? Dort soll nachts ein Ruderboot liegen. Morgens ist es weg.', 'anleger'),
      s('In diesem Brunnen wohnt angeblich ein Hecht. Die Möwen glauben fest daran.', 'hafenbrunnen'),
      s('Der Bootsbauer baut das Festboot für das Waldfest. Es hat 32 Laternen und noch keinen Boden.'),
    ],
  },
  strand: {
    wer: ['Badegast', 'Sonnenhut mit Mensch darunter', 'Sandburgenbauerin', 'Badegast'],
    saetze: [
      s('Neunzehn Grad! Die Bademeisterin sagt „erfrischend“. Meine Zehen sagen etwas anderes.'),
      s('Frau Scheitel steht vorne auf dem Steg am Sprungturm. Sie gibt Noten für den höchsten Punkt.', 'frau-scheitel', 'sprungturm'),
      s('Unter dem Strandbad rumpelt es manchmal. Dort ist das alte Bootshaus.', 'bootshaus', 'strandbad'),
      s('Ich baue die Alte Wurzel aus Sand nach. Bei Ring 40 kam leider eine Welle.'),
      s('Mein Handtuch liegt seit sechs Uhr hier. Ich seit elf.'),
      s('Ein Hund hat sich neben mir geschüttelt. Jetzt muss ich nicht mehr ins Wasser.'),
      s('Beim Waldfest fährt ein Boot mit Laternen über den See. Von hier sieht man es am besten!'),
      s('Pssst. Ich bin eingegraben und warte, dass es jemand bemerkt.'),
    ],
  },
  'strand-ost': {
    wer: ['Badegast', 'Tretbootkapitänin', 'Tretbootkapitän'],
    saetze: [
      s('Frau Maß steht am Bootsverleih. Mein Tretboot ist länger, als ich dachte.', 'frau-mass', 'bootsverleih'),
      s('Wir sind im Kreis gefahren. Aber in einem sehr schönen!'),
      s('Am Kiosk gibt es Pommes. Zwei Möwen wissen das auch.'),
      s('Ich wollte nur kurz die Füße hineinhalten. Das war um neun.'),
      s('Wenn die Glocke läutet, legt gleich der Dampfer an. Oder jemand hat sich an die Glocke gelehnt.'),
      s('Am schönsten ist es hier, wenn der Leuchtturm zum ersten Mal blinkt.'),
    ],
  },
  bahnhofsplatz: {
    wer: ['Reisende', 'Reisender', 'Festgast aus Achsenburg', 'Festgast aus Termstadt'],
    saetze: [
      s('Endstation! Weiter fährt kein Zug. Weiter will auch keiner, es ist ja Waldfest.', 'endstation', 'bahnhof'),
      s('Die Uhr geht vor, der Zug kommt nach. Zusammen sind sie pünktlich.', 'endstation', 'bahnhof'),
      s('Ich komme extra aus Achsenburg. Dort ist alles gerade. Hier biegt sich sogar der Fahrplan.'),
      s('Bei uns in Termstadt haben wir einen Fluss. Ihr habt einen ganzen See! Und warum riecht es nach Mandeln?'),
      s('Herr Pfeil hat mir den Weg gezeigt. Drei nach rechts, vier nach oben. Jetzt stehe ich wieder hier.', 'herr-pfeil', 'bahnhof'),
      s('Ich suche mein Hotel. Bis jetzt habe ich ein Museum, eine Post und einen Dinosaurier gefunden.'),
      s('Immer die Bahnhofstraße nach Westen, dann kommst du in die Altstadt.'),
    ],
  },
  schulhof: {
    wer: ['Schülerin der Waldschule', 'Schüler der Waldschule'],
    saetze: [
      s('Unsere Klasse singt beim Waldfest. Ich darf die Triangel spielen. Einmal!'),
      s('Beim Hüpfspiel stehen Quadratzahlen in den Kästchen. Bei 64 springt keiner mehr daneben.'),
      s('Frau Kastanie sagt, wer die Wurzel aus 1024 kennt, darf beim Fest die Kerzen anzünden.'),
      s('Wir haben die Einladung zum Waldfest bekommen. Auf dem Umschlag stand „Eilt sehr“.'),
    ],
  },
  spielplatz: {
    wer: ['Kind', 'Kind auf Entdeckungstour', 'Jemand mit Kinderwagen'],
    saetze: [
      s('Ich bin Ritterin! Meine Burg ist das Klettergerüst, und du brauchst ein Losungswort.', 'spielplatz'),
      s('Ich habe eine Schatzkarte gemalt. Der Schatz ist ein Keks. Leider hatte ich dann Hunger.'),
      s('Fünf Minuten noch, habe ich gesagt. Das war vor einer Stunde.'),
      s('Wenn man ganz hoch schaukelt, sieht man den großen Baum im Norden!', 'alte-wurzel', undefined, 'N'),
      s('Der Förster hat uns gezeigt, wie man Jahresringe zählt. Ich bin neun Ringe alt.'),
    ],
  },
};

/** Tiere der Belebung ohne eigenen Namen. */
export const TIERSAETZE: Readonly<Record<string, { readonly wer: string; readonly saetze: readonly string[] }>> = {
  hochlandkuh: { wer: 'Hochlandkuh', saetze: ['Muuuh. Irgendwo hinter dem Fell sind Augen.', 'Muh! Sie kaut, der Wind frisiert.', 'Die Kuh schaut zum Windrad. Das Windrad schaut nicht zurück. Muuuh.', 'Muuh. Sie trägt den Pony schon seit Jahren so.'] },
  windschaf: { wer: 'Schaf', saetze: ['Mäh! Bei diesem Wind braucht niemand einen Föhn.', 'Määäh. Es zählt gerade Menschen. Du bist Nummer eins.', 'Das Schaf blökt genau im Takt der Windräder.'] },
};

/** Fester Platz: Verkaufsstände, Spielende und Musik. Kennung des Motivs samt linker oberer Ecke aus `belebung.ts`. */
export interface Standperson {
  readonly id: string;
  readonly name: string;
  /** Motiv der Kulisse, vor der man steht, oder `null`, wenn (x|y) der Standpunkt der Person selbst ist. */
  readonly motiv: string | null;
  readonly x: number;
  readonly y: number;
  readonly satz: Satz;
}

const p = (id: string, name: string, motiv: string | null, x: number, y: number, satz: Satz): Standperson => ({ id, name, motiv, x, y, satz });

export const STANDPERSONEN: readonly Standperson[] = [
  // Wochenmarkt auf dem Wurzelplatz
  p('markt-1', 'Gemüsehändlerin Frau Rettich', 'warenstand', 3804, 2908, s('Karotten, Rettich, Sellerie! Alles, was unter der Erde wächst. Das Café hat für das Waldfest schon alles vorbestellt.')),
  p('markt-2', 'Händler Herr Knolle', 'warenstand', 3884, 2908, s('Meine Kürbisse kommen vom Feld am Windpark. Dort steht eine Vogelscheuche, vor der sogar ich Respekt habe.')),
  p('markt-3', 'Händlerin Frau Pilz', 'warenstand', 3964, 2908, s('Frag vor dem Pilzesammeln immer den Förster! Die leuchtenden an der Alten Wurzel bleiben bitte stehen.', 'alte-wurzel')),
  p('markt-4', 'Käsehändler Herr Molke', 'warenstand', 4156, 2908, s('Dieser Käse ist 32 Monate gereift, passend zum Fest. Riechst du ihn? Ich auch. Ständig.')),
  p('markt-5', 'Blumenhändlerin Frau Klee', 'warenstand', 4236, 2908, s('Für das Waldfest binde ich einen Kranz, der einmal um die Alte Wurzel passt. Es wird ein sehr langer Kranz.')),
  p('markt-6', 'Kerzenzieher Herr Docht', 'warenstand', 4316, 2908, s('32 Kerzen für den Festkuchen! 31 sind fertig. Bei der letzten lasse ich mir Zeit, sie soll etwas Besonderes werden.')),
  p('markt-7', 'Honigverkäuferin Frau Summ', 'warenstand', 3804, 3304, s('Der Honig kommt von den Bienen an der Försterei. Sie kennen den Wald besser als jede Karte.')),
  p('markt-8', 'Teehändler Herr Aufguss', 'warenstand', 4240, 3304, s('Wurzeltee gefällig? Er schmeckt wie ein Spaziergang nach dem Regen. Manche mögen das!')),
  p('gitarre', 'Straßenmusikerin Lia', null, 4166, 3340, s('Ich übe das Festlied. Es heißt „Tief verwurzelt“. Der Refrain sitzt, die Strophen wachsen noch.')),
  // Kirmes
  p('bude-1', 'Lebkuchenbäckerin Frau Zimt', 'bude', 5432, 2200, s('Lebkuchenherzen! Auf dem größten steht „1024 und kein bisschen morsch“. Das bekommt die Alte Wurzel.')),
  p('bude-2', 'Budenbesitzer Herr Wurf', 'bude', 5432, 2370, s('Drei Würfe, ein Versuch! Wer verliert, bekommt Trost. Wer gewinnt, bekommt einen Teddy und ein Transportproblem.')),
  p('bude-3', 'Schleckerei Frau Lolli', 'bude', 5432, 2800, s('Zuckerstangen in allen Farben! Die grünen schmecken nach Wald. Angeblich ist das Absicht.')),
  p('bude-4', 'Limonadenverkäufer Herr Sprudel', 'bude', 5432, 2920, s('Willkommen auf der Kirmes! Riesenrad in der Mitte, Losbude im Nordwesten, Mandeln im Südosten. Und Limo hier.')),
  p('bude-5', 'Verkäuferin Frau Popcorn', 'bude', 5792, 2700, s('Aus einer Handvoll Mais wird ein ganzer Eimer Popcorn. Herr Zins war begeistert von dieser Wachstumsrate.')),
  p('bude-6', 'Hutverkäufer Herr Krempe', 'bude', 6690, 2446, s('Hüte, Brillen, bunte Bänder! Wer viel erlebt, bekommt sogar neue Sachen zum Anziehen.')),
  p('bude-7', 'Verkäuferin Frau Karamell', 'bude', 6690, 2700, s('Die Geisterbahn ist gleich da oben. Vorher essen oder nachher? Ich empfehle nachher.')),
  p('bude-8', 'Losverkäufer Herr Trostpreis', 'bude', 6330, 2700, s('Herr Komma war hier und hat mein Schild verbessert. Jetzt steht da, wie oft man wirklich gewinnt. Seltener.', 'herr-komma', 'riesenrad')),
  p('ballon', 'Ballonverkäuferin Frau Helium', null, 5858, 3010, s('Vorsicht, gut festhalten! Einer reißt mir immer aus. Ich glaube, er will zur Alten Wurzel.')),
  // Burg und Steinbruch
  p('schmied', 'Schmied Herr Amboss', 'schmiede', 1600, 506, s('Ich könnte ja eine neue Kurbel für die Zugbrücke schmieden. Aber der Kastellan will unbedingt die alte von 1583.')),
  p('ritterbude', 'Händlerin Frau Schild', 'ritterbude', 1800, 640, s('Holzschwerter und Papierkronen! Zum Turnier beim Waldfest darf jeder mitmachen, der Kränze werfen kann.')),
  p('bagger', 'Baggerfahrer Herr Schaufel', 'bagger', 7086, 600, s('Ich grabe nur bis fünf. Danach übernehmen die Maulwürfe, und die haben keinen Führerschein.')),
  // Hafen und Strand
  p('fisch-1', 'Fischhändler Herr Barsch', 'fischstand', 800, 5210, s('Barsch, Hecht, Forelle! Und eine Möwe, aber die ist nicht zu verkaufen. Die arbeitet hier. Behauptet sie.')),
  p('fisch-2', 'Fischhändlerin Frau Schuppe', 'fischstand', 900, 5210, s('Mein Neffe rudert heimlich? Nein, das ist der alte Seebär vom Leuchtturm. Aber von mir hast du das nicht!')),
  p('fisch-3', 'Fischhändler Herr Gräte', 'fischstand', 1000, 5210, s('Der größte Fisch, den ich je gefangen habe, war so groß! Meine Arme sind leider zu kurz, um es zu zeigen.')),
  p('fisch-4', 'Brötchenverkäuferin Frau Remoulade', 'fischstand', 1394, 5128, s('Fischbrötchen! Zur Mole und zum Leuchtturm geht es da hinten. Mit Brötchen in der Hand bitte schnell laufen, wegen der Möwen.', 'laternenraum', 'leuchtturm')),
  p('fisch-5', 'Räuchermeister Herr Rauch', 'fischstand', 2030, 5220, s('Geräuchert wird mit Holz aus dem Wurzelwald. Nur mit abgefallenen Ästen, da versteht der Förster keinen Spaß.')),
  p('fisch-6', 'Netzflickerin Frau Masche', 'fischstand', 2130, 5220, s('Ein Netz ist ein Haufen Löcher mit Schnur drumherum. Der Anleger gleich hier wird seit Jahren nicht benutzt. Tagsüber.', 'anleger')),
  p('wachturm', 'Rettungsschwimmerin Frau Boje', 'wachturm', 3600, 5250, s('Von hier oben habe ich alle im Blick. Sechs Schwimmer, zwei Paddler und eine sehr ehrgeizige Ente.')),
  p('eiswagen', 'Eisverkäufer Herr Waffel', 'eiswagen', 4130, 5076, s('Die Sorte zum Waldfest heißt „Jahresring“: Schoko, Vanille, Schoko, Vanille. Sehr weit kommt man in einer Kugel nicht.')),
  p('volley-1', 'Volleyballerin Jule', null, 3895, 5146, s('Es steht 12 zu 12. Seit gestern!')),
  p('volley-2', 'Volleyballer Sami', null, 3925, 5196, s('Ich habe noch nie eine Angabe verschlagen. Nur Annahmen. Und Zuspiele.')),
  p('volley-3', 'Volleyballer Bruno', null, 4000, 5146, s('Frau Scheitel sagt, der Ball ist ganz oben am schönsten. Da kommt nur keiner von uns hin.', 'frau-scheitel')),
  p('volley-4', 'Volleyballerin Noa', null, 4030, 5196, s('Wir üben für das Turnier beim Waldfest. Der erste Preis ist ein Kürbis!')),
  // Neustadt und Waldschule
  p('kiosk-1', 'Kioskbesitzerin Frau Schlagzeile', 'kiosk', 6950, 3420, s('Extrablatt! „Alte Wurzel wird 1024.“ Und auf Seite zwei: „Kurbel weiterhin verschwunden“. Wie jede Woche.')),
  p('kiosk-2', 'Kioskbesitzer Herr Kaugummi', 'kiosk', 7380, 3340, s('Stadtplan? Hast du doch selbst, schau auf deine Karte! Alles, was du entdeckst, erscheint dort.')),
  p('wartehaus-1', 'Wartende', 'wartehaus', 6960, 3700, s('Der Bus kommt gleich. Das haben wir vorhin auch schon gesagt. Und davor auch.')),
  p('wartehaus-2', 'Wartender', 'wartehaus', 7440, 3706, s('Ich warte auf meine Schwester aus Zahlenheim. Sie hat gesagt, sie bringt Brezen mit. Ich warte gern.')),
  p('pingpong-1', 'Tischtennisspielerin Ida', 'tischtennis', 2980, 4180, s('Wer gewinnt, darf beim Waldfest neben der Triangel stehen.')),
  p('pingpong-2', 'Tischtennisspieler Tarek', 'tischtennis', 3070, 4180, s('Ich spiele mit rechts, mit links und manchmal mit Glück.')),
  p('huepfen', 'Hüpfkind Mina', null, 2909, 4248, s('1, 4, 9, 16, 25! Zwischen den Kästchen darf man Luft holen, in den Kästchen nicht.')),
];
/** Kinder auf den Trampolinen der Wohngärten. */
export const TRAMPOLINSAETZE: readonly Satz[] = [
  s('Ich! Kann! Nur! Reden! Wenn! Ich! Unten! Bin!'),
  s('Von oben sehe ich euren Garten und den von Frau Lot. Die misst gerade ihre Hecke.'),
  s('Heute schaffe ich 1024 Sprünge für die Alte Wurzel! Ich bin bei elf.'),
  s('Wenn du auch hüpfen willst, musst du erst die Schuhe ausziehen. Und mich fragen. Nein.'),
];
