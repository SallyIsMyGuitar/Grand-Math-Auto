// Szenen der kleinen Betriebe in Zahlenheim und Termstadt (HB-1, `src/interiors/haeuser*.ts`). Regeln wie in `katalog.ts`: Zahlen,
// Antwortform und Rechenweg kommen unverändert aus den Generatorfamilien. In Termstadt je Person eine Familie der
// Jahrgangsstufe 5/6 und eine der Jahrgangsstufe 7 (AT-E5). Texte sind vorläufig bis zur Abnahme durch den Game Director.

import { bruch, dreisatz, einheitWaehlen, figur, ganzzahl, kombinieren, kontextwahl, massstab, prozent, rechnen, stk, umrechnen, vz } from './bausteine';
import type { BruchKontext } from './bausteine';
import type { Einkleider, Szene } from './einkleidung';
import { arbeitszeit, dauer, fuer, gewicht, inhalt, laenge, preis, satz, SZENEN as BASIS } from './katalog';
import { ware, zuordnungen } from './katalogTermstadt';

const grad = (n: number): string => `${vz(n)} °C`;

const apothekeEinheiten: Einkleider = einheitWaehlen({
  dinge: {
    mg: ['Der Wirkstoff in einer Tablette wiegt etwa 400 …'],
    g: ['Eine Tube Salbe wiegt etwa 50 …'],
    kg: ['Ein Karton mit Verbandskästen wiegt etwa 6 …'],
    mm: ['Eine Tablette ist etwa 4 … dick.'],
    cm: ['Ein Pflaster ist etwa 7 … lang.'],
    m: ['Eine Mullbinde ist etwa 4 … lang.'],
    km: ['Der Botendienst fährt am Tag etwa 30 …'],
    s: ['Das Pflasterkleben dauert etwa 20 …'],
    min: ['Ein Kräutertee zieht etwa 8 …'],
    h: ['Die Apotheke hat am Samstag etwa 4 … geöffnet.'],
    d: ['Ein Hustensaft reicht etwa 10 …'],
    ct: ['Ein Traubenzucker kostet etwa 20 …'],
    '€': ['Eine Packung Pflaster kostet etwa 4 …'],
    'mℓ': ['Eine Flasche Hustensaft enthält etwa 100 …'],
    'ℓ': ['Ein Kanister mit destilliertem Wasser fasst etwa 5 …'],
  },
  angabe: (a) => `Auf einem Etikett in der Apotheke steht die Angabe ${a}.`,
});

/** Musikstunde als Ganzes; die Teile sind gleich lange Abschnitte. */
const musikstunde: BruchKontext = {
  einGanzes: 'Eine Musikstunde',
  jedesGanze: 'Jede Musikstunde',
  desGanzen: 'der Musikstunde',
  ganzePl: 'Musikstunden',
  teilePl: 'Abschnitte',
  teileDatPl: 'Abschnitten',
  jedesTeil: 'Jeder Abschnitt',
  geteilt: 'eingeteilt',
  weg: 'mit Üben gefüllt',
  plus: (a, b) => `${stk(a, 'Abschnitt ist', 'Abschnitte sind')} für Lieder geplant, ${stk(b, 'Abschnitt ist', 'Abschnitte sind')} für Tonleitern.`,
  minus: (a, b) => `${stk(a, 'Abschnitt ist', 'Abschnitte sind')} noch frei. ${stk(b, 'Abschnitt wird', 'Abschnitte werden')} davon für Lieder verplant.`,
  nennerMax: 12,
};

const friseurRabatt: Einkleider = prozent({
  '€': {
    prozentwert: (gw, p) => `Ein Pflegeset beim Friseur kostet ${gw}. Heute gibt es ${p} % Rabatt. Wie viel Euro spart man?`,
    grundwert: (pw, p) => `Bei einem Haartrockner spart man ${pw}; das sind ${p} % des Preises. Wie viel Euro kostet der Haartrockner ohne Rabatt?`,
    prozentzahl: (gw, pw) => `Ein Gutscheinheft beim Friseur kostet ${gw}. Mit der Stammkundenkarte ist es ${pw} günstiger. Wie viel Prozent des Preises spart man?`,
    aussage: (gw, pw, p) => `Eine Hochzeitsfrisur mit Zubehör kostet ${gw}. Davon werden ${pw} angezahlt; das sind ${p} % des Preises.`,
  },
});

/** Einkleider einer Familie aus einer vorhandenen Szene. */
function aus(quelle: string, familie: string): Record<string, Einkleider> {
  const e = BASIS[quelle]?.einkleider[familie as keyof Szene['einkleider']];
  if (e === undefined) throw new Error(`Szene ${quelle} kleidet ${familie} nicht ein`);
  return { [familie]: e };
}

export const SZENEN_HAEUSER: Readonly<Record<string, Szene>> = {
  // --- Zahlenheim ---
  'zh-apotheke': {
    name: 'Apotheke',
    einkleider: {
      'M05-GRO-01': apothekeEinheiten,
      'M05-GRO-03': rechnen([
        {
          einheiten: ['g', 'kg', 'mg'],
          bereich: [0.001, 20000, 'g'],
          summe: (a, b) => `Für eine Kräutermischung werden ${a} Kamille und ${b} Minze abgewogen. Wie viel wiegt die Mischung?`,
          differenz: (a, b) => `In einem Vorratsglas sind ${a} Teekräuter. ${b} werden abgefüllt. Wie viel bleibt im Glas?`,
          vielfaches: (a, f) => `Ein Beutel Kräutertee wiegt ${a}. Wie viel wiegen ${f} gleiche Beutel?`,
          teilung: (a, d) => `${a} Teekräuter werden gleichmäßig auf ${d} Tüten verteilt. Wie viel kommt in jede Tüte?`,
        },
        {
          einheiten: ['ℓ', 'mℓ'],
          bereich: [5, 20000, 'mℓ'],
          summe: (a, b) => `Für einen Hustensaft werden ${a} Kräuterauszug und ${b} Sirup gemischt. Wie viel Saft ergibt das?`,
          differenz: (a, b) => `In einer Vorratsflasche sind ${a} Hustensaft. ${b} werden abgefüllt. Wie viel bleibt in der Vorratsflasche?`,
          vielfaches: (a, f) => `Ein Fläschchen enthält ${a} Saft. Wie viel Saft enthalten ${f} gleiche Fläschchen?`,
          teilung: (a, d) => `${a} Saft werden gleichmäßig auf ${d} Fläschchen verteilt. Wie viel Saft kommt in jedes Fläschchen?`,
        },
      ]),
    },
  },
  'zh-gasthof': {
    name: 'Gasthof Goldene Null',
    einkleider: {
      'M05-GRO-05': dreisatz([
        preis('Teller Suppe', 'Teller Suppe', 'ein Teller Suppe', 'einen Teller Suppe', [4, 7], 'Jeder Teller Suppe kostet gleich viel.'),
        preis('Limo', 'Limos', 'eine Limo', 'eine Limo', [2, 4]),
        gewicht('Sack Kartoffeln', 'Säcke Kartoffeln', 'ein Sack Kartoffeln', 'einen Sack Kartoffeln', [5, 25]),
        inhalt('Krug', 'Krüge', 'ein Krug', 'einen Krug', 'Apfelschorle', [1, 3], 'Alle Krüge sind gleich voll.'),
      ]),
      'M06-FRAC-02': bruch({
        einGanzes: 'Eine Pizza',
        jedesGanze: 'Jede Pizza',
        desGanzen: 'der Pizza',
        ganzePl: 'Pizzen',
        teilePl: 'Stücke',
        teileDatPl: 'Stücken',
        jedesTeil: 'Jedes Stück',
        geteilt: 'geschnitten',
        weg: 'gegessen',
        plus: (a, b) => `Auf dem Tisch stehen ${a} Stück Käsepizza und ${b} Stück Gemüsepizza.`,
        minus: (a, b) => `Auf dem Tisch stehen noch ${a} Stück Pizza. ${b} Stück werden gegessen.`,
        nennerMax: 16,
      }),
    },
  },
  'zh-anzeiger': {
    name: 'Redaktion Zahlenheimer Anzeiger',
    einkleider: {
      'M05-DAT-01': kontextwahl({
        freibad: 'Der Zahlenheimer Anzeiger berichtet über das Freibad.',
        tore: 'Für die Sportseite hat Herr Notiz ein Diagramm gezeichnet.',
      }),
      'M05-DAT-02': kontextwahl({
        verein: 'Für die Sportseite braucht Frau Zeile Angaben über den Verein.',
        obst: 'Der Zahlenheimer Anzeiger hat eine Umfrage gemacht.',
        schulweg: 'Der Zahlenheimer Anzeiger schreibt über den Weg zur Schule.',
      }),
    },
  },
  'zh-friseur': {
    name: 'Friseur',
    einkleider: {
      'M05-GRO-02': umrechnen([
        { einheiten: ['m', 'dm', 'cm', 'mm'], bereich: [5, 900, 'mm'], satz: (a) => `Eine Haarsträhne ist ${a} lang.` },
        { einheiten: ['ℓ', 'mℓ'], bereich: [50, 10000, 'mℓ'], satz: (a) => `In einer Vorratsflasche sind ${a} Shampoo.` },
        { einheiten: ['s', 'min', 'h'], bereich: [60, 10800, 's'], satz: (a) => `Eine Frisur dauert ${a}.` },
        { einheiten: ['ct', '€'], bereich: [50, 10000, 'ct'], satz: (a) => `Im Trinkgeldglas sind ${a}.` },
      ]),
      'M06-PROP-03': friseurRabatt,
    },
  },
  'zh-museum': {
    name: 'Heimatmuseum',
    einkleider: {
      'M05-GRO-04': massstab({
        aufPlan: 'Im Stadtmodell des Heimatmuseums',
        imPlan: 'im Modell',
        objekte: [
          { ein: 'ein Marktstand', der: 'der Marktstand', pronomen: 'Er', min: 150, max: 600 },
          { ein: 'ein Brunnen', der: 'der Brunnen', pronomen: 'Er', min: 200, max: 800 },
          { ein: 'ein Bürgerhaus', der: 'das Bürgerhaus', pronomen: 'Es', min: 600, max: 3000 },
          { ein: 'das alte Torhaus', der: 'das alte Torhaus', pronomen: 'Es', min: 500, max: 2500 },
          { ein: 'der Marktplatz', der: 'der Marktplatz', pronomen: 'Er', min: 2000, max: 10000 },
          { ein: 'eine Gasse', der: 'die Gasse', pronomen: 'Sie', min: 3000, max: 50000 },
        ],
      }),
      'M06-ALG-01': satz('In einer Vitrine liegt ein altes Rechenbuch. Aufgeschlagen ist ein Term.', 'Auf einer alten Schiefertafel im Museum steht ein Term.'),
    },
  },
  'zh-tierarzt': {
    name: 'Tierarztpraxis',
    einkleider: {
      'M05-GRO-03': rechnen([
        {
          einheiten: ['g', 'kg'],
          bereich: [20, 60000, 'g'],
          summe: (a, b) => `Zwei Kaninchenkörbe stehen auf der Waage der Tierarztpraxis: Einer wiegt ${a}, der andere ${b}. Wie viel wiegen beide zusammen?`,
          differenz: (a, b) => `Ein Hund wiegt mit seiner Transportbox ${a}. Die Box allein wiegt ${b}. Wie viel wiegt der Hund?`,
          vielfaches: (a, f) => `Ein Tier bekommt jeden Tag ${a} Futter. Wie viel Futter braucht es in ${f} Tagen?`,
          teilung: (a, d) => `${a} Futter reichen genau ${d} Tage. Jeden Tag gibt es gleich viel. Wie viel Futter gibt es an einem Tag?`,
        },
        {
          einheiten: ['min', 'h'],
          bereich: [2, 600, 'min'],
          summe: (a, b) => `Die Untersuchung einer Katze dauert ${a}, das Verbinden der Pfote ${b}. Wie lange dauert beides zusammen?`,
          differenz: (a, b) => `Die Sprechstunde dauert ${a}. ${b} sind schon vorbei. Wie lange dauert sie noch?`,
          vielfaches: (a, f) => `Eine Impfung mit Untersuchung dauert ${a}. Wie lange dauert das bei ${f} Tieren nacheinander?`,
          teilung: (a, d) => `In ${a} untersucht Frau Pfote ${d} Tiere, jedes gleich lang. Wie lange dauert eine Untersuchung?`,
        },
      ]),
      'M05-GRO-05': dreisatz([
        preis('Packung Katzenfutter', 'Packungen Katzenfutter', 'eine Packung Katzenfutter', 'eine Packung Katzenfutter', [1, 5]),
        gewicht('Sack Hundefutter', 'Säcke Hundefutter', 'ein Sack Hundefutter', 'einen Sack Hundefutter', [3, 20]),
        dauer('Untersuchung', 'Untersuchungen', 'eine Untersuchung', 'eine Untersuchung', [5, 20], 'Alle Untersuchungen dauern gleich lange.'),
      ]),
    },
  },
  'zh-kindergarten': {
    name: 'Kindergarten',
    einkleider: {
      'M05-KOM-01': kombinieren({
        person: 'Ayla',
        tun: 'sich mit einem Hut und einem Umhang verkleiden',
        stufen: [
          { name: 'Hut', plural: 'Hüte', dinge: ['Krone', 'Zauberhut', 'Helm', 'Kapitänsmütze'] },
          { name: 'Umhang', plural: 'Umhänge', dinge: ['rot', 'blau', 'grün', 'gelb', 'lila'] },
        ],
      }),
      'M05-FIG-04': satz('Die Kinder legen Figuren aus Holzplättchen.', 'Emil hat eine Form auf den Boden gelegt.'),
    },
  },
  'zh-musikschule': { name: 'Musikschule', einkleider: fuer(['M06-FRAC-01', 'M06-FRAC-02'], bruch(musikstunde)) },

  // --- Termstadt ---
  'ts-fahrradfabrik': {
    name: 'Fahrradfabrik',
    einkleider: {
      'M05-GRO-05': dreisatz([
        gewicht('Fahrradrahmen', 'Fahrradrahmen', 'ein Fahrradrahmen', 'einen Fahrradrahmen', [2, 5]),
        preis('Klingel', 'Klingeln', 'eine Klingel', 'eine Klingel', [3, 12]),
        arbeitszeit('Laufrad', 'Laufräder', 'ein Laufrad', [4, 20], 'Für jedes Laufrad braucht Frau Felge gleich lange.'),
      ]),
      'M07-IND-01': zuordnungen('Mehr Leute am Band, weniger Zeit pro Fahrrad: Frau Felge untersucht Zuordnungen.', 'Am Fließband hängt eine Übersicht mit Zuordnungen.'),
    },
  },
  'ts-nudelfabrik': {
    name: 'Nudelfabrik',
    einkleider: {
      'M05-GRO-03': rechnen([
        {
          einheiten: ['g', 'kg'],
          bereich: [50, 100000, 'g'],
          summe: (a, b) => `Für einen Nudelteig werden ${a} Hartweizengrieß und ${b} Mehl abgewogen. Wie viel wiegt das zusammen?`,
          differenz: (a, b) => `In einem Vorratsbehälter sind ${a} Nudeln. ${b} werden abgefüllt. Wie viel bleibt im Behälter?`,
          vielfaches: (a, f) => `In eine Packung kommen ${a} Nudeln. Wie viel Nudeln braucht man für ${f} Packungen?`,
          teilung: (a, d) => `${a} Nudeln werden gleichmäßig auf ${d} Packungen verteilt. Wie viel Nudeln kommen in jede Packung?`,
        },
        {
          einheiten: ['min', 'h'],
          bereich: [5, 900, 'min'],
          summe: (a, b) => `Bandnudeln trocknen zuerst ${a} warm und danach ${b} kühl. Wie lange trocknen sie insgesamt?`,
          differenz: (a, b) => `Nudeln müssen ${a} trocknen. ${b} sind schon vorbei. Wie lange müssen sie noch trocknen?`,
          vielfaches: (a, f) => `Die Nudelmaschine braucht für eine Ladung ${a}. Wie lange braucht sie für ${f} Ladungen nacheinander?`,
          teilung: (a, d) => `In ${a} schafft die Nudelmaschine ${d} Ladungen, jede dauert gleich lang. Wie lange dauert eine Ladung?`,
        },
      ]),
      'M07-ALG-04': satz('Auf einem Mehlsack hat Herr Spirelli eine Gleichung notiert.', 'Herr Spirelli passt ein Rezept an und stößt auf eine Gleichung.'),
    },
  },
  'ts-recyclinghof': {
    name: 'Recyclinghof',
    einkleider: {
      'M05-GRO-02': umrechnen([
        { einheiten: ['t', 'kg'], bereich: [100, 20000, 'kg'], satz: (a) => `Ein Container mit Altpapier wiegt ${a}.` },
        { einheiten: ['kg', 'g'], bereich: [100, 20000, 'g'], satz: (a) => `Ein Sack mit alten Kabeln wiegt ${a}.` },
        { einheiten: ['m', 'dm', 'cm'], bereich: [50, 1200, 'cm'], satz: (a) => `Ein altes Rohr ist ${a} lang.` },
        { einheiten: ['km', 'm'], bereich: [500, 80000, 'm'], satz: (a) => `Die Sammeltour ist ${a} lang.` },
        { einheiten: ['s', 'min', 'h'], bereich: [30, 28800, 's'], satz: (a) => `Das Sortieren dauert ${a}.` },
      ]),
      'M07-ALG-01': satz('Sortieren wie auf dem Recyclinghof: Gleichartiges kommt zusammen.', 'Auf einem Container steht mit Kreide ein Term.'),
    },
  },
  'ts-moebelwerk': {
    name: 'Möbelwerk',
    einkleider: {
      'M05-GEO-02': figur('dm', {
        'rechteck-flaeche': (p, l) => `Eine rechteckige Tischplatte ist ${l(p.a)} lang und ${l(p.b)} breit. Sie wird lackiert. Berechne den Flächeninhalt der Tischplatte.`,
        'quadrat-flaeche': (p, l) => `Eine quadratische Schranktür hat die Seitenlänge ${l(p.a)}. Sie wird mit Furnier beklebt. Berechne den Flächeninhalt der Schranktür.`,
      }, [2, 25]),
      'M07-WIN-02': satz('Frau Furnier zeichnet eine Platte mit schrägen Kanten. Ein Winkel fehlt auf der Skizze.', 'Für ein Eckregal braucht Frau Furnier den fehlenden Winkel.'),
    },
  },
  'ts-eisfabrik': {
    name: 'Eisfabrik',
    einkleider: {
      'M05-INT-01': ganzzahl({
        plus: (a, b) =>
          b === 0 || a > 20 || a + b > 20
            ? null
            : `Das Thermometer in der Eisfabrik zeigt ${grad(a)}. Danach ${b > 0 ? `steigt die Temperatur um ${b} °C` : `sinkt die Temperatur um ${-b} °C`}. Welche Temperatur zeigt das Thermometer dann?`,
        minus: (a, b) =>
          a < b || a > 25 ? null : `Im Vorraum der Eisfabrik sind es ${grad(a)}, im Kühlraum ${grad(b)}. Um wie viel Grad ist es im Vorraum wärmer als im Kühlraum?`,
      }),
      'M07-PRO-01': ware(['Eine Eistorte für ein Fest', 40, 120], ['Eine Eismaschine', 60, 400], ['Eine Kühltruhe', 200, 900]),
    },
  },
  'ts-filmstudio': {
    name: 'Filmstudio',
    einkleider: {
      'M05-GRO-02': umrechnen([
        { einheiten: ['s', 'min', 'h'], bereich: [10, 14400, 's'], satz: (a) => `Eine Filmszene dauert ${a}.` },
        { einheiten: ['d', 'h'], bereich: [1, 60, 'd'], satz: (a) => `Die Dreharbeiten dauern ${a}.` },
        { einheiten: ['m', 'dm', 'cm'], bereich: [50, 2000, 'cm'], satz: (a) => `Eine Kulissenwand ist ${a} breit.` },
        { einheiten: ['kg', 'g'], bereich: [500, 40000, 'g'], satz: (a) => `Eine Filmkamera wiegt ${a}.` },
      ]),
      'M07-ALG-02': satz('Im Drehbuch steht eine Gleichung. Der Held muss sie lösen, um den Tresor zu öffnen.', 'Auf der Filmklappe steht statt der Szenennummer eine Gleichung.'),
    },
  },
  'ts-seilerei': {
    name: 'Seilerei',
    einkleider: {
      'M05-GRO-03': rechnen([
        {
          einheiten: ['m', 'dm', 'cm', 'km'],
          bereich: [0.05, 5000, 'm'],
          summe: (a, b) => `Frau Tau knüpft zwei Seile aneinander: Eines ist ${a} lang, das andere ${b}. Wie viel Seil hat sie dafür verwendet?`,
          differenz: (a, b) => `Auf einer Rolle sind ${a} Seil. Davon werden ${b} abgeschnitten. Wie viel Seil bleibt auf der Rolle?`,
          vielfaches: (a, f) => `Ein Tau ist ${a} lang. Wie lang sind ${f} gleiche Taue zusammen?`,
          teilung: (a, d) => `Ein Seil ist ${a} lang. Es wird in ${d} gleich lange Stücke geschnitten. Wie lang ist jedes Stück?`,
        },
        {
          einheiten: ['kg', 'g', 't'],
          bereich: [0.05, 5000, 'kg'],
          summe: (a, b) => `Eine Rolle Hanfseil wiegt ${a}, eine zweite ${b}. Wie viel wiegen beide zusammen?`,
          differenz: (a, b) => `Eine Rolle mit Seil wiegt ${a}. Die leere Rolle wiegt ${b}. Wie viel wiegt das Seil?`,
          vielfaches: (a, f) => `Ein Bündel Hanf wiegt ${a}. Wie viel wiegen ${f} gleiche Bündel?`,
          teilung: (a, d) => `${d} gleiche Seile wiegen zusammen ${a}. Wie viel wiegt ein Seil?`,
        },
      ]),
      'M07-WIN-01': satz('Zwei gespannte Seile verlaufen parallel, ein drittes kreuzt sie.', 'Frau Tau zeichnet zwei parallele Seile und ein schräges.'),
    },
  },
  'ts-schiffsladen': {
    name: 'Schiffsausrüster',
    einkleider: {
      'M05-GRO-05': dreisatz([
        preis('Schwimmweste', 'Schwimmwesten', 'eine Schwimmweste', 'eine Schwimmweste', [8, 40]),
        gewicht('Anker', 'Anker', 'ein Anker', 'einen Anker', [3, 30]),
        laenge('Tau', 'Taue', 'ein Tau', 'ein Tau', [2, 30], 'Alle Taue sind gleich lang.'),
        inhalt('Kanister', 'Kanister', 'ein Kanister', 'einen Kanister', 'Trinkwasser', [3, 20], 'Alle Kanister mit Trinkwasser sind gleich voll.'),
      ]),
      'M07-VEK-01': satz('Auf einer Seekarte zeigt ein Pfeil den Kurs eines Schiffs.', 'Herr Kompass beschreibt den Weg eines Schiffs mit einem Vektor.'),
    },
  },
  'ts-grossbaeckerei': {
    name: 'Großbäckerei',
    einkleider: {
      ...aus('baeckerei', 'M06-FRAC-02'),
      'M07-IND-01': zuordnungen('Mehr Leute in der Nachtschicht, früher Feierabend: Herr Knusper untersucht Zuordnungen.', 'Neben dem Schichtplan der Großbäckerei hängt eine Übersicht mit Zuordnungen.'),
    },
  },
  'ts-uhrmacher': {
    name: 'Uhrmacher',
    einkleider: {
      'M05-WIN-01': satz('Herr Unruh betrachtet den Winkel zwischen zwei Uhrzeigern.', 'Auf der Werkbank liegen zwei Uhrzeiger. Sie bilden einen Winkel.'),
      'M07-ZEH-02': satz('In einem Uhrwerk gibt es winzige Teile und in vielen Jahren riesig viele Sekunden.', 'Herr Unruh schreibt seine Messwerte mit Zehnerpotenzen auf.'),
    },
  },
  'ts-blumenladen': {
    name: 'Blumenladen',
    einkleider: {
      'M05-KOM-01': kombinieren({
        person: 'Frau Blatt',
        tun: 'eine Blumensorte in eine Vase in einer Farbe stellen',
        stufen: [
          { name: 'Blumensorte', plural: 'Blumensorten', dinge: ['Rosen', 'Lilien', 'Nelken', 'Astern'] },
          { name: 'Vasenfarbe', plural: 'Vasenfarben', dinge: ['weiß', 'blau', 'grün', 'gelb', 'grau'] },
        ],
      }),
      'M07-PRO-01': ware(['Ein Olivenbaum im Topf', 40, 240], ['Der Blumenschmuck für ein Fest', 80, 500], ['Eine große Palme', 100, 900]),
    },
  },
  'ts-apotheke': {
    name: 'Apotheke',
    einkleider: {
      'M05-GRO-01': apothekeEinheiten,
      'M07-ZEH-02': satz('In der Apotheke geht es um winzige Mengen und große Vorräte.', 'Herr Pille schreibt seine Messwerte mit Zehnerpotenzen auf.'),
    },
  },
  'ts-theater': {
    name: 'Theater',
    einkleider: {
      'M05-KOM-01': kombinieren({
        person: 'Frau Vorhang',
        tun: 'für eine Rolle einen Hut und einen Mantel aussuchen',
        stufen: [
          { name: 'Hut', plural: 'Hüte', dinge: ['Zylinder', 'Strohhut', 'Krone', 'Kappe'] },
          { name: 'Mantel', plural: 'Mäntel', dinge: ['schwarz', 'rot', 'blau', 'grün', 'weiß'] },
        ],
      }),
      'M07-PAR-01': satz('Auf dem Bühnenplan wird eine Kulisse verschoben.', 'Frau Vorhang trägt in den Bühnenplan ein, wohin die Kulissen geschoben werden.'),
    },
  },
  'ts-friseur': {
    name: 'Friseur',
    einkleider: {
      'M06-PROP-03': friseurRabatt,
      'M07-IND-01': zuordnungen('Zu zweit ist man schneller fertig als allein: Frau Scheitel denkt über Zuordnungen nach.', 'Neben dem Spiegel hängt eine Übersicht mit Zuordnungen.'),
    },
  },
  'ts-musikschule': {
    name: 'Musikschule',
    einkleider: {
      'M06-FRAC-01': bruch(musikstunde),
      'M07-ALG-04': satz('Auf einem Notenblatt steht statt der Noten eine Gleichung.', 'Herr Moll hat neben die Tonleiter eine Gleichung geschrieben.'),
    },
  },
  'ts-reisebuero': {
    name: 'Reisebüro',
    einkleider: {
      'M05-GRO-04': massstab({
        aufPlan: 'Auf der Wanderkarte im Reisebüro',
        imPlan: 'auf der Wanderkarte',
        objekte: [
          { ein: 'ein Hafenbecken', der: 'das Hafenbecken', pronomen: 'Es', min: 3000, max: 50000 },
          { ein: 'eine Strandpromenade', der: 'die Strandpromenade', pronomen: 'Sie', min: 10000, max: 300000 },
          { ein: 'ein Campingplatz', der: 'der Campingplatz', pronomen: 'Er', min: 5000, max: 50000 },
          { ein: 'eine Hängebrücke', der: 'die Hängebrücke', pronomen: 'Sie', min: 1000, max: 20000 },
          { ein: 'ein Aussichtsturm', der: 'der Aussichtsturm', pronomen: 'Er', min: 200, max: 1500 },
        ],
      }),
      'M07-PRO-01': ware(['Eine Zugreise ans Meer', 40, 240], ['Ein Wochenende in den Bergen', 120, 500], ['Eine Woche am See', 300, 900]),
    },
  },
  'ts-fahrschule': {
    name: 'Fahrschule',
    einkleider: {
      'M05-GRO-05': dreisatz([
        preis('Fahrstunde', 'Fahrstunden', 'eine Fahrstunde', 'eine Fahrstunde', [30, 70]),
        preis('Übungsbogen', 'Übungsbögen', 'ein Übungsbogen', 'einen Übungsbogen', [1, 6]),
        dauer('Fahrstunde', 'Fahrstunden', 'eine Fahrstunde', 'eine Fahrstunde', [30, 60], 'Alle Fahrstunden dauern gleich lange.'),
        dauer('Übungsrunde', 'Übungsrunden', 'eine Übungsrunde', 'eine Übungsrunde', [3, 15], 'Alle Übungsrunden dauern gleich lange.'),
      ]),
      'M07-WIN-01': satz('Zwei parallele Straßen werden von einer dritten gekreuzt. Herr Kupplung zeichnet das an die Tafel.', 'Auf der Kreuzungsskizze der Fahrschule sind zwei Straßen parallel.'),
    },
  },
};
