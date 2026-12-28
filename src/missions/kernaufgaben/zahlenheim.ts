// Kernaufgaben der Spezialmissionen und Geschichten in Zahlenheim (QM-D1). Noch nicht fachlich freigegeben.
// Alle Zahlen gehören zur jeweiligen Geschichte (spezialKatalog.ts, geschichten.ts) und sind ohne Taschenrechner rechenbar.
import { felder, kommazahl } from '../../math/generators/grundwissen/bau';
import { bruch } from '../../math/generators/zwHelpers';
import { bruchwert, waehleText, zahl } from '../../math/generators/welten34/bau';
import type { Kernaufgaben } from './typen';

export const KERN_ZAHLENHEIM: Kernaufgaben = {
  // --- Inventurchaos ---
  'zh-inventur-regal': {
    familie: 'M05-INT-03',
    geheim: ['30 Kartons', '30', 'dreißig', 'Dreißig'],
    entwurf: {
      params: { bretter: 4, jeBrett: 7, oben: 2 },
      text: 'Im Regal stehen auf 4 Brettern je 7 Kartons Kreide. Ganz oben liegen noch 2 Kartons. Wie viele Kartons Kreide sind es insgesamt?',
      antwort: zahl(30),
      tipps: ['Schreibe zuerst einen Term auf: die Kartons auf den vier Brettern und dazu die Kartons ganz oben.', 'Beachte Punkt vor Strich: Berechne zuerst das Produkt aus 4 und 7.'],
      loesung: [['Stelle den Term auf und berechne zuerst das Produkt.', '4 \\cdot 7 + 2 = 28 + 2 = 30'], 'Im Regal stehen 30 Kartons Kreide.'],
    },
  },
  'zh-inventur-vorzeichen': {
    familie: 'M05-INT-01',
    geheim: ['24 Kartons', '24', 'vierundzwanzig', 'Vierundzwanzig'],
    entwurf: {
      params: { richtig: 12, falsch: -12 },
      text: 'Frau Matte hat 12 Kartons zurückgebracht. Auf der Inventurliste steht dafür −12, richtig ist +12. Um wie viele Kartons ist der Bestand auf der Liste dadurch zu klein?',
      antwort: zahl(24),
      tipps: ['Gesucht ist der Unterschied zwischen dem richtigen und dem falschen Eintrag. Stell dir beide Zahlen auf der Zahlengeraden vor.', ['Subtrahiere den falschen Eintrag vom richtigen. Eine negative Zahl subtrahierst du, indem du ihre Gegenzahl addierst.', '12 - (-12) = \\;?']],
      loesung: [['Subtrahiere den falschen Eintrag vom richtigen.', '12 - (-12) = 12 + 12 = 24'], 'Der Bestand auf der Liste ist um 24 Kartons zu klein.'],
    },
  },

  // --- Die perfekte Pizza ---
  'zh-pizza-vergleich': {
    familie: 'M06-FRAC-01',
    geheim: ['gleich viel', 'genau gleich viel', 'gleich große Anteile', 'gleich groß'],
    entwurf: {
      params: { zaehler1: 3, nenner1: 8, zaehler2: 6, nenner2: 16 },
      text: 'Der Sportverein bekommt den ersten Anteil der Riesenpizza, die Wasserwacht den zweiten. Vergleiche die beiden Brüche. Welche Aussage stimmt?',
      formel: '\\text{Sportverein: } \\tfrac{3}{8} \\qquad \\text{Wasserwacht: } \\tfrac{6}{16}',
      antwort: waehleText('Beide Vereine bekommen gleich viel Pizza.', [
        'Der Sportverein bekommt mehr Pizza, weil Achtel größer als Sechzehntel sind.',
        'Die Wasserwacht bekommt doppelt so viel Pizza, weil 6 das Doppelte von 3 ist.',
        'Das kann man nicht vergleichen, weil die Nenner verschieden sind.',
      ]),
      tipps: ['Vergleichen kannst du die Brüche, wenn sie denselben Nenner haben.', 'Erweitere den Anteil des Sportvereins auf den Nenner 16. Vergleiche dann die Zähler.'],
      loesung: [['Erweitere den Anteil des Sportvereins mit 2.', '\\tfrac{3}{8} = \\tfrac{3 \\cdot 2}{8 \\cdot 2} = \\tfrac{6}{16}'], 'Beide Brüche haben denselben Wert. Beide Vereine bekommen gleich viel Pizza.'],
    },
  },
  'zh-pizza-rest': {
    familie: 'M06-FRAC-02',
    geheim: ['ein Viertel', 'Ein Viertel', '1/4', 'vier Sechzehntel', 'Vier Sechzehntel', '4/16', 'drei Viertel', 'zwölf Sechzehntel'],
    entwurf: {
      params: { zaehler1: 3, nenner1: 8, zaehler2: 6, nenner2: 16 },
      text: 'Von der Riesenpizza bekommt der Sportverein drei Achtel und die Wasserwacht sechs Sechzehntel. Welcher Anteil der Pizza bleibt für alle anderen Gäste? Gib den Anteil als Bruch an.',
      formel: '1 - \\tfrac{3}{8} - \\tfrac{6}{16} = \\;?',
      antwort: bruchwert(1, 4),
      tipps: ['Die ganze Pizza ist 1. Bringe alle Anteile auf den Nenner 16.', ['Schreibe auch das Ganze und den Anteil des Sportvereins in Sechzehnteln.', '1 = \\tfrac{16}{16} \\qquad \\tfrac{3}{8} = \\tfrac{6}{16}']],
      loesung: [
        ['Addiere die Anteile der beiden Vereine.', '\\tfrac{3}{8} + \\tfrac{6}{16} = \\tfrac{6}{16} + \\tfrac{6}{16} = \\tfrac{12}{16}'],
        ['Subtrahiere vom Ganzen und kürze.', '1 - \\tfrac{12}{16} = \\tfrac{4}{16} = \\tfrac{1}{4}'],
      ],
    },
  },

  // --- Schnäppchenjagd ---
  'zh-limo-tankstelle': {
    familie: 'M06-PROP-02',
    geheim: ['7,20 €', '7,20', '7,2'],
    entwurf: {
      params: { anzahl: 6, preisCent: 120 },
      text: 'An der Tankstelle kostet eine Flasche Zitronenlimo 1,20 €. Wie viel kosten dort 6 Flaschen? Gib das Ergebnis in € an.',
      antwort: kommazahl(bruch(36, 5)),
      tipps: ['Jede Flasche kostet gleich viel. Zur 6-fachen Anzahl gehört der 6-fache Preis.', 'Rechne 6 · 1 € und 6 · 0,20 € und addiere.'],
      loesung: [['Multipliziere den Preis einer Flasche mit 6.', '6 \\cdot 1{,}20\\ \\text{€} = 7{,}20\\ \\text{€}'], 'An der Tankstelle kosten 6 Flaschen 7,20 €.'],
    },
  },
  'zh-limo-einzeln': {
    familie: 'M06-PROP-02',
    geheim: ['4,80 €', '4,80', '4,8'],
    entwurf: {
      params: { anzahl: 6, preisCent: 80 },
      text: 'Im Supermarkt kostet die Großpackung mit 6 Flaschen Zitronenlimo 5,40 €. Einzeln kostet dieselbe Flasche 0,80 €. Wie viel kosten 6 einzelne Flaschen? Gib das Ergebnis in € an.',
      antwort: kommazahl(bruch(24, 5)),
      tipps: ['Gesucht ist der Preis der einzelnen Flaschen. Den Preis der Großpackung brauchst du erst für den Vergleich.', 'Rechne in Cent: 0,80 € sind 80 ct. Multipliziere mit 6 und wandle wieder in Euro um.'],
      loesung: [['Multipliziere den Preis einer Flasche mit 6.', '6 \\cdot 0{,}80\\ \\text{€} = 4{,}80\\ \\text{€}'], 'Sechs einzelne Flaschen kosten 4,80 €. Das ist weniger als die 5,40 € für die Großpackung.'],
    },
  },
  'zh-limo-laden': {
    familie: 'M06-PROP-02',
    geheim: ['4,50 €', '4,50', '4,5'],
    entwurf: {
      params: { menge1: 4, preis1: 3, menge2: 6 },
      text: 'Bei Frau Groschen kosten 4 Flaschen Zitronenlimo 3 €. Jede Flasche kostet gleich viel. Wie viel kosten bei ihr 6 Flaschen? Gib das Ergebnis in € an.',
      antwort: kommazahl(bruch(9, 2)),
      tipps: ['Rechne mit dem Dreisatz. Suche eine Anzahl, von der du leicht auf 6 Flaschen kommst.', 'Bestimme zuerst den Preis für 2 Flaschen. 6 Flaschen sind dreimal so viele.'],
      loesung: [
        ['Schreibe auf, was gegeben ist.', '4\\ \\text{Flaschen} \\;\\widehat{=}\\; 3\\ \\text{€}'],
        ['Dividiere beide Seiten durch 2.', '2\\ \\text{Flaschen} \\;\\widehat{=}\\; 1{,}50\\ \\text{€}'],
        ['Multipliziere beide Seiten mit 3.', '6\\ \\text{Flaschen} \\;\\widehat{=}\\; 4{,}50\\ \\text{€}'],
      ],
    },
  },

  // --- Die falsche Lieferung ---
  'zh-zaun-weideseite': {
    familie: 'M05-GRO-04',
    geheim: ['80 m', '80 Meter', '80 Metern', 'achtzig', 'Achtzig', '8000 cm', '8000'],
    entwurf: {
      params: { planCm: 8, massstab: 1000 },
      text: 'Die Weideseite ist auf dem Hofplan 8 cm lang. Der Maßstab beträgt 1 : 1000. Wie viele Meter Zaun benötigt ihr für die gesamte Weideseite?',
      antwort: zahl(80),
      tipps: ['Beim Maßstab 1 : 1000 ist jede Strecke in Wirklichkeit 1000-mal so lang wie auf dem Plan.', 'Multipliziere 8 cm mit 1000. Rechne das Ergebnis dann in Meter um: 100 cm = 1 m.'],
      loesung: [
        ['Multipliziere die Länge auf dem Plan mit 1000.', '8\\ \\text{cm} \\cdot 1000 = 8000\\ \\text{cm}'],
        ['Rechne in Meter um.', '8000\\ \\text{cm} = 80\\ \\text{m}'],
        'Für die gesamte Weideseite werden 80 m Zaun benötigt.',
      ],
    },
  },
  'zh-zaun-rollen': {
    familie: 'M05-GRO-03',
    geheim: ['4 Rollen', 'vier Rollen', 'Vier Rollen', 'vier', 'Vier'],
    entwurf: {
      params: { laengeM: 80, rolleM: 20 },
      text: 'Für die Weideseite werden 80 m Zaun benötigt. Die ursprüngliche Bestellung wird vollständig ersetzt. Eine Rolle enthält 20 m Weidezaun. Wie viele Rollen werden benötigt?',
      antwort: zahl(4),
      tipps: ['Überlege, wie oft die Länge einer Rolle in die gesamte Länge passt.', ['Dividiere die gesamte Länge durch die Länge einer Rolle.', '80\\ \\text{m} : 20\\ \\text{m} = \\;?']],
      loesung: [['Dividiere die gesamte Länge durch die Länge einer Rolle.', '80\\ \\text{m} : 20\\ \\text{m} = 4'], 'Es werden 4 Rollen Weidezaun benötigt.'],
    },
  },
  'zh-zaun-probe': {
    familie: 'M05-GRO-04',
    geheim: ['2 cm', '2 Zentimeter', 'zwei Zentimeter'],
    entwurf: {
      params: { wirklichM: 20, massstab: 1000 },
      text: 'Frau Maß macht die Probe am Hofplan im Maßstab 1 : 1000. Der Zaun einer Rolle ist in Wirklichkeit 20 m lang. Wie viele Zentimeter lang ist er auf dem Hofplan?',
      antwort: zahl(2),
      tipps: ['Jetzt geht es umgekehrt: Auf dem Plan ist jede Strecke nur ein Tausendstel so lang wie in Wirklichkeit.', 'Rechne 20 m zuerst in Zentimeter um. Dividiere dann durch 1000.'],
      loesung: [
        ['Rechne in Zentimeter um.', '20\\ \\text{m} = 2000\\ \\text{cm}'],
        ['Dividiere durch 1000.', '2000\\ \\text{cm} : 1000 = 2\\ \\text{cm}'],
        ['Probe: Alle Rollen zusammen ergeben genau die Weideseite auf dem Plan.', '4 \\cdot 2\\ \\text{cm} = 8\\ \\text{cm}'],
      ],
    },
  },

  // --- Platzprobleme ---
  'zh-paletten-flaeche': {
    familie: 'M05-GEO-02',
    geheim: ['12 m²', '12 Quadratmeter', '12 Quadratmetern', 'zwölf Quadratmeter'],
    entwurf: {
      params: { a: 4, b: 3 },
      text: 'Die rechteckige Lagerfläche ist 4 m lang und 3 m breit. Berechne ihren Flächeninhalt. Gib das Ergebnis in Quadratmetern (m²) an.',
      antwort: zahl(12),
      tipps: ['Stell dir Quadrate mit der Seitenlänge 1 m vor. Wie viele davon liegen in einer Reihe, und wie viele Reihen sind es?', 'Der Flächeninhalt eines Rechtecks ist Länge mal Breite.'],
      loesung: [['Multipliziere Länge und Breite.', 'A = 4\\ \\text{m} \\cdot 3\\ \\text{m} = 12\\ \\text{m}^{2}']],
    },
  },
  'zh-paletten-blech': {
    familie: 'M06-GEO-01',
    geheim: ['56 dm²', '56', '56 Quadratdezimeter', 'sechsundfünfzig'],
    entwurf: {
      params: { g: 14, h: 8 },
      text: 'Das dreieckige Blechschild hat die Grundseite g = 14 dm und die Höhe h = 8 dm. Für den Spoiler braucht Herr Rost 50 dm² Blech. Berechne den Flächeninhalt des Schilds. Gib das Ergebnis in Quadratdezimetern (dm²) an.',
      antwort: zahl(56),
      tipps: ['Das Dreieck ist halb so groß wie ein Rechteck mit den Seitenlängen 14 dm und 8 dm.', ['Setze in die Flächenformel ein.', 'A = \\tfrac{1}{2} \\cdot g \\cdot h']],
      loesung: [['Setze g und h ein.', 'A = \\tfrac{1}{2} \\cdot 14\\ \\text{dm} \\cdot 8\\ \\text{dm} = \\tfrac{1}{2} \\cdot 112\\ \\text{dm}^{2} = 56\\ \\text{dm}^{2}'], 'Das sind mehr als 50 dm². Das Blech reicht für den Spoiler.'],
    },
  },
  'zh-paletten-plaetze': {
    familie: 'M05-GEO-02',
    geheim: ['neun', 'Neun', '9', '9 Paletten', 'neun Paletten', 'neun Plätze', '9 Plätze'],
    entwurf: {
      params: { laengeDm: 40, breiteDm: 30, paletteLaengeDm: 12, paletteBreiteDm: 8 },
      text: 'Die Lagerfläche ist 4 m lang und 3 m breit. Jede Palette ist 1,2 m lang und 0,8 m breit. Alle Paletten stehen in geraden Reihen, die lange Seite jeweils entlang der 4 m langen Seite der Fläche. Gestapelt wird nicht. Wie viele Paletten passen so auf die Fläche?',
      antwort: zahl(9),
      tipps: ['Eine Skizze hilft. Überlege zuerst, wie viele Paletten in eine Reihe passen, und danach, wie viele Reihen es gibt. Halbe Paletten zählen nicht.', 'Rechne in Dezimetern. Wie oft passen 12 dm ganz in 40 dm? Wie oft passen 8 dm ganz in 30 dm?'],
      loesung: [
        ['In eine Reihe passen 3 Paletten, für eine vierte ist zu wenig Platz.', '3 \\cdot 1{,}2\\ \\text{m} = 3{,}6\\ \\text{m} \\qquad 4 \\cdot 1{,}2\\ \\text{m} = 4{,}8\\ \\text{m}'],
        ['Hintereinander passen 3 Reihen, für eine vierte ist zu wenig Platz.', '3 \\cdot 0{,}8\\ \\text{m} = 2{,}4\\ \\text{m} \\qquad 4 \\cdot 0{,}8\\ \\text{m} = 3{,}2\\ \\text{m}'],
        ['Multipliziere.', '3 \\cdot 3 = 9'],
      ],
    },
  },

  // --- Das Geheimlabor ---
  'zh-labor-schloss': {
    familie: 'M06-ALG-01',
    geheim: ['25', 'fünfundzwanzig', 'Fünfundzwanzig'],
    entwurf: {
      params: { a: 3, b: 4, x: 7 },
      text: 'Auf dem Rätselzettel steht: „x = 7“. In das Zahlenschloss ist ein Term eingraviert. Der Termwert für x = 7 öffnet die Tür. Welche Zahl musst du einstellen? Die Grundmenge ist G = ℕ (natürliche Zahlen).',
      formel: 'T(x) = 3 \\cdot x + 4',
      antwort: zahl(25),
      tipps: ['Setze für x die Zahl vom Rätselzettel ein.', 'Beachte Punkt vor Strich: Berechne zuerst 3 · 7 und addiere dann 4.'],
      loesung: [['Setze x = 7 ein und berechne.', 'T(7) = 3 \\cdot 7 + 4 = 21 + 4 = 25'], 'Die Zahl 25 öffnet das Schloss.'],
    },
  },
  'zh-labor-passwort': {
    familie: 'M06-ALG-03',
    geheim: ['13', 'dreizehn', 'Dreizehn'],
    entwurf: {
      params: { a: 6, c: 78 },
      text: 'Die letzte Gleichung stammt von Herrn Unbekannt selbst. Ihre Lösung ist das Passwort. Löse die Gleichung über der Grundmenge G = ℕ und gib die Lösung an.',
      formel: '6 \\cdot x = 78',
      antwort: zahl(13),
      tipps: ['Gesucht ist die Zahl, deren Sechsfaches 78 ist. Welche Umkehraufgabe passt dazu?', ['Dividiere beide Seiten durch 6. Zerlege dazu 78 in 60 und 18.', '6 \\cdot x = 78 \\;|\\; :6']],
      loesung: [['Dividiere beide Seiten durch 6.', '6 \\cdot x = 78 \\;|\\; :6 \\;\\Leftrightarrow\\; x = 13'], ['Mache die Probe.', '6 \\cdot 13 = 78'], ['Gib die Lösungsmenge an.', 'L = \\{13\\}']],
    },
  },

  // --- Alles krumm! ---
  'zh-krumm-uhr': {
    familie: 'M05-WIN-01',
    geheim: ['120°', '120 Grad', '120', 'hundertzwanzig'],
    entwurf: {
      params: { stunde: 4 },
      text: 'Herr Glock stellt die Zeiger der Kirchturmuhr auf genau 4 Uhr. Die 12 Stundenstriche teilen den Vollwinkel in 12 gleich große Winkel. Wie groß ist der kleinere Winkel zwischen Stundenzeiger und Minutenzeiger? Gib das Ergebnis in Grad an.',
      antwort: zahl(120),
      tipps: ['Der Vollwinkel hat 360°. Berechne zuerst den Winkel zwischen zwei benachbarten Stundenstrichen.', 'Um 4 Uhr steht der Minutenzeiger auf der 12 und der Stundenzeiger auf der 4. Dazwischen liegen 4 der kleinen Winkel.'],
      loesung: [['Berechne den Winkel zwischen zwei benachbarten Stundenstrichen.', '360^\\circ : 12 = 30^\\circ'], ['Multipliziere mit 4.', '4 \\cdot 30^\\circ = 120^\\circ'], 'Die Zeiger schließen einen Winkel von 120° ein. Das ist ein stumpfer Winkel.'],
    },
  },
  'zh-krumm-griff': {
    familie: 'M06-SYM-01',
    geheim: ['P′(4 | 3)', '(4 | 3)', '4 Kästchen'],
    entwurf: {
      params: { x: -4, y: 3 },
      text: 'Auf dem Bauplan des Klettergerüsts ist die y-Achse die Symmetrieachse. Links sitzt ein Haltegriff im Punkt P(−4 | 3). Rechts fehlt der gespiegelte Griff. Gib die Koordinaten des Bildpunkts P′ an.',
      antwort: felder(["P'(", 4, '\\mid', 3, ')']),
      tipps: ['P und P′ liegen auf gleicher Höhe und sind gleich weit von der y-Achse entfernt.', 'Bei der Spiegelung an der y-Achse bleibt die y-Koordinate gleich. Die x-Koordinate wechselt das Vorzeichen.'],
      loesung: [['Kehre das Vorzeichen der x-Koordinate um und behalte die y-Koordinate bei.', "P(-4 \\mid 3) \\;\\mapsto\\; P'(4 \\mid 3)"], 'Der fehlende Griff gehört in den Punkt P′(4 | 3).'],
    },
  },

  // --- Der verschwundene Würfel ---
  'zh-wuerfel-dreimal': {
    familie: 'M05-KOM-01',
    geheim: ['216', '6 · 6 · 6', 'zweihundertsechzehn'],
    entwurf: {
      params: { seiten: 6, wuerfe: 3 },
      text: 'Ein Würfel wird dreimal hintereinander geworfen. Die Augenzahlen werden der Reihe nach aufgeschrieben, zum Beispiel 6 – 6 – 6 oder 2 – 5 – 1. Wie viele verschiedene Ergebnisse sind möglich?',
      antwort: zahl(216),
      tipps: ['Stell dir ein Baumdiagramm mit drei Stufen vor. Wie viele Äste gehen bei jedem Wurf von einem Punkt aus?', 'Bei jedem Wurf gibt es 6 Möglichkeiten. Nach dem Zählprinzip multiplizierst du die Anzahlen aller drei Stufen.'],
      loesung: [['Multipliziere die Möglichkeiten der drei Würfe.', '6 \\cdot 6 \\cdot 6 = 36 \\cdot 6 = 216'], 'Es gibt 216 mögliche Ergebnisse. Nur eines davon ist 6 – 6 – 6.'],
    },
  },

  // --- Der Hütchendieb ---
  'zh-huetchen-bahn': {
    familie: 'M05-INT-03',
    geheim: ['elf', 'Elf', '11', 'elf Hütchen', '11 Hütchen'],
    entwurf: {
      params: { laengeM: 100, abstandM: 10 },
      text: 'Die Laufbahn ist 100 m lang. Am Start steht ein Hütchen, danach folgt alle 10 m ein weiteres, das letzte genau am Ziel. Wie viele Hütchen braucht man insgesamt?',
      antwort: zahl(11),
      tipps: ['Zeichne eine kürzere Bahn: 30 m lang, alle 10 m ein Hütchen. Zähle die Abschnitte und die Hütchen.', 'Berechne zuerst, wie viele Abschnitte es sind. Am Ende jedes Abschnitts steht ein Hütchen. Welches Hütchen fehlt dann noch?'],
      loesung: [['Berechne die Anzahl der Abschnitte.', '100 : 10 = 10'], ['Am Ende jedes Abschnitts steht ein Hütchen. Dazu kommt das Hütchen am Start.', '10 + 1 = 11'], 'Man braucht 11 Hütchen.'],
    },
  },

  // --- Zwei Hälften und ein Rest ---
  'zh-torte-rest': {
    familie: 'M06-FRAC-02',
    geheim: ['ein Viertel', 'Ein Viertel', 'Viertel', '1/4', 'drei Viertel', 'Drei Viertel'],
    entwurf: {
      params: { zaehler1: 1, nenner1: 2 },
      text: 'Von einer ganzen Kirschtorte wurde gestern die Hälfte verkauft. Heute wurde die Hälfte von dem verkauft, was noch da war. Welcher Anteil der ganzen Torte ist jetzt noch übrig? Gib den Anteil als Bruch an.',
      antwort: bruchwert(1, 4),
      tipps: ['Zeichne die Torte als Kreis und halbiere sie. Welcher Teil war heute früh noch da?', 'Teile das übrige Stück noch einmal in zwei gleich große Teile. Wie viele solche Teile hätte die ganze Torte?'],
      loesung: [
        ['Nach dem ersten Tag ist noch die Hälfte übrig.', '1 - \\tfrac{1}{2} = \\tfrac{1}{2}'],
        ['Heute wurde die Hälfte davon verkauft.', '\\tfrac{1}{2} \\cdot \\tfrac{1}{2} = \\tfrac{1}{4}'],
        ['Subtrahiere auch diesen Anteil.', '\\tfrac{1}{2} - \\tfrac{1}{4} = \\tfrac{1}{4}'],
      ],
    },
  },
};
