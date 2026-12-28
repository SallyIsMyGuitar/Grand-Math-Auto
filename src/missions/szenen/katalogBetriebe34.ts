// Szenen der weiteren Betriebe in Achsenburg und Wurzelburg (GO-1). Regeln wie in `katalogAchsenburg.ts` (NA-E6: eine Familie
// der Jahrgangsstufen 5/6 und eine der Jahrgangsstufen 7/8) und `katalogWurzelburg.ts` (NW-E1: nur Jahrgangsstufen 7 bis 9).
// Zahlen, Antwortform und Rechenweg kommen unverändert aus den Generatorfamilien; nur der Sachtext gehört zum Ort.
// Texte und Zusammenstellung abgenommen (AW-F1).
// Die Einheiten der Durchsicht M07 bis M09 (ab-schneiderei) sind noch nicht fachlich freigegeben.
import { dreisatz, ganzzahl, kombinieren, massstab, rechnen, vz } from './bausteine';
import type { Szene } from './einkleidung';
import { arbeitszeit, gewicht, inhalt, preis, satz } from './katalog';
import { mit, ware, zuordnungen } from './katalogAchsenburg';
import { dreieck, inEinheit, rund, sektoren } from './katalogWurzelburg';

const szene = (name: string, einkleider: Szene['einkleider']): Szene => ({ name, einkleider });

/** Temperaturen an Reisezielen in °C; alle Werte bleiben glaubhaft. */
const REISEWETTER = { min: -30, max: 40 } as const;
const wetter = (x: number): boolean => x >= REISEWETTER.min && x <= REISEWETTER.max;

const ACHSENBURG: Readonly<Record<string, Szene>> = {
  'ab-zirkelschmiede': szene('Zirkelschmiede', {
    'M05-FIG-03': satz('Frau Schenkel probiert einen neuen Zirkel aus.', 'Auf der Werkbank liegt ein Blatt mit einem Probekreis.'),
    'M07-WIN-01': satz('Auf einem Blech sind zwei Linien g und h angerissen, eine dritte kreuzt sie.', 'Frau Schenkel reißt auf Messing zwei Linien g und h und eine Querlinie an.'),
  }),
  'ab-schreibwaren': szene('Schreibwaren', {
    'M06-PROP-02': dreisatz([
      preis('Notizblock', 'Notizblöcke', 'ein Notizblock', 'einen Notizblock', [0.5, 3]),
      preis('Bleistift', 'Bleistifte', 'ein Bleistift', 'einen Bleistift', [0.5, 3]),
      preis('Zeichenblock', 'Zeichenblöcke', 'ein Zeichenblock', 'einen Zeichenblock', [2, 9]),
      gewicht('Packung Papier', 'Packungen Papier', 'eine Packung Papier', 'eine Packung Papier', [1, 3]),
    ]),
    'M07-PRO-01': ware(['Ein Füller mit Goldfeder', 40, 200], ['Eine Schultasche', 60, 240], ['Ein Schreibtisch', 200, 800]),
  }),
  'ab-kino': szene('Kino', {
    'M05-KOM-01': kombinieren({
      person: 'Eine Besucherin',
      tun: 'einen Snack und ein Getränk aussuchen',
      stufen: [
        { name: 'Snack', plural: 'Snacks', dinge: ['Popcorn', 'Nachos', 'Eis', 'Nüsse'] },
        { name: 'Getränk', plural: 'Getränke', dinge: ['Wasser', 'Limo', 'Saft', 'Tee', 'Kakao'] },
      ],
    }),
    'M08-FKT-01': satz('Zu jeder Kinokarte gehört genau ein Platz. So erklärt Frau Spule, was eine Funktion ist.', 'In der Vorschau läuft ein Rätsel zu Funktionen.'),
  }),
  'ab-schneiderei': mit('markt-stoffe', 'Schneiderei', 'M05-GEO-02', { 'M08-DRE-01': inEinheit('dm', 'Herr Saum schneidet dreieckige Halstücher zu.', 'Auf einem Schnittmuster ist ein Dreieck eingezeichnet.') }),
  'ab-toepferei': szene('Töpferei', {
    'M05-GRO-05': dreisatz([
      gewicht('Klumpen Ton', 'Klumpen Ton', 'ein Klumpen Ton', 'einen Klumpen Ton', [1, 12]),
      preis('Tasse', 'Tassen', 'eine Tasse', 'eine Tasse', [4, 15]),
      arbeitszeit('Schale', 'Schalen', 'eine Schale', [3, 25], 'Frau Tonscherbe braucht für jede Schale gleich lange.'),
      inhalt('Kanne', 'Kannen', 'eine Kanne', 'eine Kanne', 'Tee', [1, 3], 'Alle Kannen sind gleich voll.'),
    ]),
    'M08-HFK-01': satz('In der Töpferei wird jede Beobachtung in eine Strichliste eingetragen.', 'Während der Brennofen läuft, wertet der Lehrling einen Zufallsversuch aus.'),
  }),
  'ab-reisebuero': szene('Reisebüro', {
    'M05-INT-01': ganzzahl({
      plus: (a, b) =>
        b !== 0 && wetter(a) && wetter(a + b)
          ? `Am Reiseziel hat es heute ${vz(a)} °C. Bis morgen wird es um ${Math.abs(b)} °C ${b > 0 ? 'wärmer' : 'kälter'}. Welche Temperatur hat es morgen? Gib sie in °C mit Vorzeichen an.`
          : null,
      minus: (a, b) => (a > b && wetter(a) && wetter(b) ? `Im Tal hat es ${vz(a)} °C, oben im Skigebiet ${vz(b)} °C. Um wie viel °C ist es im Tal wärmer?` : null),
    }),
    'M07-PRO-01': ware(['Eine Bahnreise', 60, 300], ['Eine Woche auf dem Campingplatz', 150, 500], ['Eine Rundreise', 400, 800], ['Ein Reisekoffer', 40, 140]),
  }),
  'ab-modellbahn': szene('Modellbahnclub', {
    'M05-GRO-04': massstab({
      aufPlan: 'Auf dem Bauplan der Modellbahn',
      imPlan: 'auf dem Bauplan',
      objekte: [
        { ein: 'ein Bahnsteig', der: 'der Bahnsteig', pronomen: 'Er', min: 3000, max: 40000 },
        { ein: 'eine Lok', der: 'die Lok', pronomen: 'Sie', min: 800, max: 2500 },
        { ein: 'ein Tunnel', der: 'der Tunnel', pronomen: 'Er', min: 5000, max: 500000 },
        { ein: 'ein Signalmast', der: 'der Signalmast', pronomen: 'Er', min: 200, max: 1200 },
        { ein: 'eine Schranke', der: 'die Schranke', pronomen: 'Sie', min: 300, max: 900 },
      ],
    }),
    'M08-GER-01': satz('Die Modellbahn fährt einen Berg hinauf. Auf dem Plan ist die Strecke eine Gerade.', 'Herr Spurweite zeichnet eine Rampe als Gerade.'),
  }),
  'ab-stellwerk': szene('Stellwerk', {
    'M05-FIG-02': satz('Auf dem Gleisplan von Frau Signal sind die Gleise als Geraden eingezeichnet.', 'Über dem Hebelwerk hängt ein Plan mit geraden Linien.'),
    'M07-WIN-01': satz('Zwei Gleise g und h werden von einem dritten gekreuzt.', 'Der Gleisplan zeigt zwei Gleise g und h und eine Querverbindung.'),
  }),
  'ab-imkerei': mit('markt-honig', 'Imkerei', 'M05-GRO-02', { 'M07-IND-01': zuordnungen('Größere Gläser, weniger Gläser: Frau Wabe kennt solche Zusammenhänge.', 'Neben der Honigschleuder hängt eine Tafel mit Zuordnungen.') }),
  'ab-limonade': mit('getraenkemarkt', 'Limonadenfabrik', 'M06-PROP-02', { 'M08-GLE-01': satz('Im Rezept von Herrn Blubber fehlt eine Zahl. Eine Gleichung hilft weiter.', 'Auf einem Etikett steht statt der Füllmenge eine Gleichung.') }),
  'ab-feuerwehr': mit('feuerwehr', 'Feuerwehr', 'M05-GRO-05', { 'M08-EXT-01': satz('Der Wasserstrahl hat einen höchsten Punkt. Solche Punkte sucht Frau Löschzug auch bei Termen.', 'An der Tafel im Gerätehaus steht ein quadratischer Term.') }),
  'ab-tierarzt': szene('Tierarztpraxis', {
    'M05-GRO-03': rechnen([
      {
        einheiten: ['g', 'kg'],
        bereich: [50, 60000, 'g'],
        summe: (a, b) => `Zwei Hunde wiegen ${a} und ${b}. Wie viel wiegen sie zusammen?`,
        differenz: (a, b) => `In der Futterkiste sind ${a} Futter. ${b} werden verfüttert. Wie viel ist noch übrig?`,
        vielfaches: (a, f) => `Ein Sack Futter wiegt ${a}. Wie viel wiegen ${f} Säcke?`,
        teilung: (a, d) => `${a} Futter werden gleichmäßig auf ${d} Näpfe verteilt. Wie viel Futter ist in einem Napf?`,
      },
      {
        einheiten: ['€'],
        bereich: [1, 5000, '€'],
        summe: (a, b) => `Eine Impfung kostet ${a}, die Untersuchung ${b}. Wie viel kostet beides zusammen?`,
        differenz: (a, b) => `Die Rechnung beträgt ${a}. ${b} sind schon bezahlt. Wie viel ist noch offen?`,
        vielfaches: (a, f) => `Eine Behandlung kostet ${a}. Wie viel kosten ${f} Behandlungen?`,
        teilung: (a, d) => `${d} gleiche Behandlungen kosten zusammen ${a}. Wie viel kostet eine Behandlung?`,
      },
      {
        einheiten: ['min', 'h', 's'],
        bereich: [1, 900, 'min'],
        summe: (a, b) => `Die Untersuchung dauert ${a}, das Verbinden ${b}. Wie lange dauert beides zusammen?`,
        differenz: (a, b) => `Die Sprechstunde dauert ${a}. ${b} sind schon vorbei. Wie lange dauert sie noch?`,
        vielfaches: (a, f) => `Eine Untersuchung dauert ${a}. Wie lange dauern ${f} Untersuchungen nacheinander?`,
        teilung: (a, d) => `${d} gleich lange Untersuchungen dauern zusammen ${a}. Wie lange dauert eine Untersuchung?`,
      },
    ]),
    'M08-DAT-01': satz('Im Wartezimmer liegt eine Rätselzeitschrift. Heute geht es um Zufall und Statistik.', 'Damit das Warten nicht langweilig wird, stellt Frau Pfote Rätsel zu Zufall und Statistik.'),
  }),
  'ab-spielecafe': szene('Spielecafé', {
    'M05-KOS-01': satz('Auf dem Spielbrett liegt ein Koordinatensystem. Jede Figur steht auf einem Gitterpunkt.', 'Herr Rösselsprung hat die Stellung seiner Figuren aufgezeichnet.'),
    'M07-VEK-01': satz('Jeder Zug auf dem Spielbrett ist ein Pfeil.', 'Herr Rösselsprung schreibt seine Züge als Vektoren auf.'),
  }),
};

const WURZELBURG: Readonly<Record<string, Szene>> = {
  'wb-geigenbau': szene('Geigenbau', {
    'M07-IND-01': zuordnungen('Halbe Saite, doppelt so hoher Ton: Frau Saite kennt solche Zusammenhänge.', 'In der Werkstatt hängt eine Tabelle neben den Geigen.'),
    'M09-STR-01': satz('Eine Kindergeige ist eine verkleinerte Geige. Frau Saite streckt dafür den Bauplan.', 'Frau Saite überträgt eine Form vom Bauplan in anderer Größe auf das Holz.'),
  }),
  'wb-holzspielzeug': szene('Holzspielzeug', {
    'M09-KRE-01': rund('Ein Holzrad', 'cm', 'Herr Kugelrund zeichnet ein Rad auf das Holz.'),
    'M09-KRE-02': sektoren('Die runde Scheibe eines Kreisels', 'Herr Kugelrund malt einen Teil der Kreiselscheibe rot an.'),
  }),
  'wb-mineralien': szene('Steine und Kristalle', {
    'M08-VIE-01': satz('Eine Kristallfläche hat vier Ecken. Frau Quarz beschreibt ihre Form.', 'Frau Quarz sortiert geschliffene Steine nach ihrer Form.'),
    'M09-PYT-01': dreieck('cm', 'Die Schnittfläche eines Kristalls ist ein Dreieck.', 'Frau Quarz schleift einen dreieckigen Stein.'),
  }),
  'wb-pilzzucht': szene('Pilzzucht', {
    'M07-ZEH-02': satz('Pilzsporen sind winzig, und es gibt unglaublich viele davon. Herr Hut schreibt solche Zahlen kurz.', 'Im Zuchtbuch von Herrn Hut stehen sehr große und sehr kleine Zahlen.'),
    'M08-POT-01': satz('Die Pilze verdoppeln sich immer wieder, deshalb rechnet Herr Hut mit Potenzen.', 'Am Regal mit den Pilzkisten klebt ein Term.'),
  }),
  'wb-kletterhalle': szene('Kletterhalle', {
    'M08-GER-01': satz('Herr Karabiner zeichnet eine schräge Kletterroute als Gerade.', 'Auf dem Plan der Kletterwand ist eine Gerade eingezeichnet.'),
    'M09-PYT-01': dreieck('m', 'Wand, Boden und gespanntes Seil bilden ein Dreieck.'),
  }),
  'wb-kraeuter': szene('Kräuterladen', {
    'M08-BRG-01': satz('Auf dem Rezept von Frau Salbei steht eine Variable im Nenner.', 'Frau Salbei mischt Tee nach einem Rezept mit einer Bruchgleichung.'),
    'M07-PRO-01': ware(['Ein Kräuterschrank mit vielen Schubladen', 200, 800], ['Eine Teekanne aus Kupfer', 40, 160], ['Eine Apothekerwaage', 80, 400]),
  }),
  'wb-buchbinderei': szene('Buchbinderei', {
    'M08-BIN-01': satz('Herr Falz beschreibt die Fläche eines Papierbogens mit einem Term.', 'Auf einem alten Einband steht ein Term.'),
    'M09-FLA-01': satz('Herr Falz überträgt ein Muster in anderer Größe auf einen Einband.', 'Das Muster für ein Miniaturbuch wird in der Größe verändert.'),
  }),
  'wb-weberei': szene('Weberei', {
    'M09-LIN-02': satz('Auf dem Webplan ist jeder Faden eine Gerade.', 'Frau Schussfaden beschreibt die Lage ihrer Fäden mit Geraden.'),
    'M07-VEK-02': satz('Das Webmuster liegt auf einem Gitternetz.', 'Frau Schussfaden verschiebt ein Motiv auf dem Webplan.'),
  }),
  'wb-schuhmacher': szene('Schuhmacher', {
    'M07-DAT-01': satz('Herr Sohle wickelt Schuhe in alte Zeitungen. In einer steht eine Umfrage.', 'Auf einem alten Schuhkarton klebt eine Liste.'),
    'M08-HFK-01': satz('Während der Leim trocknet, wertet Herr Sohle einen Zufallsversuch aus.', 'Auf der Werkbank liegt eine Zählliste.'),
  }),
  'wb-segel': szene('Segelmacherei', {
    'M07-DET-01': satz('Ein dreieckiges Segel ist auf dem Schnittplan durch Vektoren festgelegt. Dafür braucht Frau Böe Determinanten.'),
    'M09-PYT-01': dreieck('m', 'Mast, Baum und Segelkante bilden ein Dreieck.', 'Frau Böe schneidet ein dreieckiges Segel zu.'),
  }),
  'wb-malschule': szene('Malschule am See', {
    'M09-STR-01': satz('Herr Klecks überträgt eine Skizze in anderer Größe auf die Leinwand.', 'Eine Vorlage wird für ein neues Bild in der Größe verändert.'),
    'M09-STR-02': inEinheit('m', 'Herr Klecks peilt mit dem Pinsel über den See und zeichnet eine Skizze.', 'Zwei Sehstrahlen treffen den Steg und das andere Ufer.'),
  }),
  'wb-fahrradladen': szene('Fahrradladen', {
    'M09-KRE-01': rund('Ein Zahnrad', 'cm', 'Frau Ritzel zeichnet ein Zahnrad als Kreis auf.'),
    'M07-PRO-01': ware(['Ein Kinderfahrrad', 150, 400], ['Ein Tourenrad', 400, 800], ['Ein stabiles Fahrradschloss', 40, 140], ['Ein Kindersitz', 80, 200]),
  }),
  'wb-radio': szene('Radio Wurzelfunk', {
    'M08-FKT-01': satz('Zu jeder Uhrzeit läuft genau eine Sendung. Frau Durchsage nennt ihren Sendeplan deshalb eine Funktion.', 'Im Hörerrätsel geht es heute um Funktionen.'),
    'M09-WKT-01': satz('Im Studio wird das nächste Gewinnspiel vorbereitet.', 'Eine Hörerin fragt nach einer Wahrscheinlichkeit.'),
  }),
};

export const SZENEN_BETRIEBE34: Readonly<Record<string, Szene>> = { ...ACHSENBURG, ...WURZELBURG };
