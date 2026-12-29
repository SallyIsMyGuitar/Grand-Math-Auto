# Qualitätsbericht: Mathematik und Missionen (QM-1)

Stand: 28.12.2026. Auftrag des Game Directors vom 28.12.2026 (Arbeitspakete A bis I).

**Drei Prüfstände, die dieser Bericht trennt:**

| Prüfstand | Bedeutung | Stand für die Änderungen aus QM-1 |
|---|---|---|
| Technisch geprüft | automatische Tests, Build und Spieltest | ja, Ergebnisse in Abschnitt 7 und 8 |
| Mathematisch überprüft | Kontrollrechnung durch einen KI-Agenten, der die Änderung nicht umgesetzt hat | ja, Umfang und Grenzen in Abschnitt 6 |
| Fachlich freigegeben | Abnahme durch den Game Director | **ja, seit 28.12.2026** (QM-F1); Umfang in Abschnitt 9 |

Alle Reviews stammen von getrennt beauftragten KI-Agenten (Claude). Eine Prüfung durch Codex oder eine Fachperson hat nicht stattgefunden.

## 1. Ausgangssituation
Grundlage war ein 30-minütiger Spieltest des Game Directors auf dem Stand `f858b45`. Alle genannten Befunde ließen sich im Code nachvollziehen:

- Eine Schätzaufgabe zu Autos im Stau akzeptierte 750,5 Autos, und der Bereich ab 480 passte nicht zum Hinweis (600 bis 1200).
- Bei Herrn Zins in Termstadt kam dieselbe Rechnung mit anderem Vornamen doppelt vor.
- „Ursprungsgeraden“ bei Herrn Gerade in Achsenburg enthielt auch Parabeln und Hyperbeln.
- Mehrere Spezialmissionen verrieten das Ergebnis im Dialog und stellten nur thematisch verwandte Übungsaufgaben.
- Herr Unbekannt in Wurzelburg ließ sich von Süden nicht ansprechen.

## 2. Gefundene mathematische Fehler
| Nr. | Ort | Fehler | Art |
|---|---|---|---|
| 1 | `M05-GW-10` | Anzahl ganzer Gegenstände mit Nachkommastelle angenommen; Bereich passte nicht zu den Annahmen | falsche Antwort akzeptiert |
| 2 | `M06-KON-01`, nächster Schritt | zweite richtige Möglichkeit bei der Winkelhalbierenden, etwa 180 von 1788 geprüften Aufgaben | richtige Antwort abgelehnt |
| 3 | `M07-DET-01`, Ansatz wählen | falsch gemeinter Ansatz mit demselben Wert, 90 von 2523 geprüften Aufgaben | richtige Antwort abgelehnt |
| 4 | `M08-VIE-01` | Name des Vierecks nicht eindeutig | Aufgabenstellung |
| 5 | `M09-PYT-01`, `M09-WKT-01`, `M07-MUS-01` | Aufgabe ohne die nötige Festlegung (rechtwinklig prüfen, bester Schätzwert, Ungleichung) | Aufgabenstellung |
| 6 | `M07-ALG-02`, `M07-ALG-04`, `M08-BRG-01`, `M08-BIN-01`, `M08-POT-01`, `M08-FKT-01`, `M09-PYT-02` | fehlende Einschränkung oder Grundmenge | Aufgabenstellung |
| 7 | `M07-PAR-01` | Fixpunktfreiheit ohne Ausschluss des Nullvektors | Modellannahme |
| 8 | `M06-PROP-01` | Hinweis führte bei x = 0 zu einer Division durch 0 | Hinweis |
| 9 | `M09-ANW-01`, `M08-EXT-01` | überzähliger Malpunkt vor x | Darstellung |
| 10 | `M09-PYT-02` | Einheit im Lösungsweg fehlte | Lösungsweg |
| 11 | `M06-GW-17` | „−0“ im Lösungsweg | Darstellung |
| 12 | `M07-BEG-01` | Screenreader-Text las eine Strecke als Periode | Barrierefreiheit |
| 13 | Spezialmissionen | 7 Schritte statt 7 m, fehlende Fliesengröße, widersprüchliche Maßstäbe, vorweggenommene Ergebnisse | Sachkontext |

In der allgemeinen Eingabeprüfung (Brüche, Dezimalzahlen, Mengen, Intervalle, Koordinaten, Einheiten, mehrteilige Antworten) fand sich kein weiterer Fehler. Die geprüften Fälle stehen jetzt als Tests in `tests/unit/eingabepruefung.test.ts`.

## 3. Durchgeführte Korrekturen
- **Schätzen:** Aufgabendaten unterscheiden Anzahl und gemessene Größe. 750,0 gilt, 750,5 ergibt eine Rückmeldung zur Form, es wird nie gerundet. Bereich, Hinweis und Lösung nennen dieselben Annahmen (QM-E1, QM-E2).
- **Wiederholungen:** Rechenkern zusätzlich zum Fingerprint, Bevorzugung unbenutzter Varianten, mehr Zahlen in den Jahrgangsstufen 7 bis 9 (QM-E3, QM-E4).
- **Passung:** Titel und Beschreibungen aller 168 Aufträge der Lehrkräfte geprüft, 102 Beschreibungen angepasst. Übersicht: [`UEBERSICHT_LEHRKRAEFTE.md`](UEBERSICHT_LEHRKRAEFTE.md) (QM-E5).
- **Rückmeldungen:** Denkanstoß je Aufgabenfamilie; Diagnose nur, wenn sie aus der Eingabe folgt (QM-E6).
- **Fehlersuche:** neutrale Aufgabenstellung, wenn „Alle Zeilen sind richtig“ wählbar ist.
- **Sachkontexte:** Annahmen ergänzt (gleich viel Futter je Tier, gleiches Arbeitstempo, positive Seitenlängen), Größenordnungen berichtigt.
- **Spezialmissionen:** 96 Kernaufgaben, siehe Abschnitt 5 (QM-D1).
- **Spielwelt:** Poller sperren kein Gespräch mehr. Ein Test prüft alle 56 Lehrkräfte von vier Seiten (QM-W1).

Fortschritt, Freischaltung, XP, Sterne und Spielstandscode sind unverändert.

## 4. Prüfung der Aufgabenvielfalt
Gemessen mit `node scripts/aufgabenvielfalt.mjs`. Eine Mission zählt, wenn mindestens zwei ihrer Aufgaben denselben Rechenkern haben. Vorher und nachher gilt dasselbe Maß.

**Zinsrezept `termstadt-herr-zins-s1`, 1000 Seeds je Missionsgröße** (vorher und nachher, Missionen mit Wiederholung):

| Aufgaben | vorher | nachher |
|---:|---:|---:|
| 3 | 13 | 0 |
| 5 | 34 | 0 |
| 10 | 128 | 0 |

Die Stufen 2 und 3 hatten mit diesem Maß schon vorher keine Wiederholungen. Die Zahlen vorher weichen leicht vom Auftrag ab (4, 28 und 127), weil andere Seeds und ein anderes Maß verwendet wurden.

**Alle 405 angebotenen Aufträge, 100 Seeds, je Größe 40 500 Missionen:**

| Aufgaben | Missionen mit Wiederholung vorher | nachher | verschiedene Varianten je Mission vorher | nachher | häufigste Variante vorher | nachher |
|---:|---:|---:|---:|---:|---:|---:|
| 3 | 258 | 0 | 2,59 | 2,88 | 1,41-mal | 1,12-mal |
| 5 | 1103 | 0 | 3,44 | 4,00 | 2,14-mal | 1,87-mal |
| 10 | 4797 | 0 | 4,41 | 4,74 | 3,71-mal | 3,21-mal |

Am stärksten betroffen waren mit zehn Aufgaben Aufträge aus Wurzelburg und Achsenburg, zum Beispiel Strandbad (98 % der Missionen), Umspannwerk (97 %) und Frau Zirkel in Achsenburg (82 %). In keiner der Missionen brach die Erzeugung ab, die Zahl der Versuche ist begrenzt. Eine gemessene Null ist kein Beweis für alle denkbaren Seeds.

Bei Herrn Zins stehen je Stufe nur zwei Varianten bereit; zehn Aufgaben wechseln daher fünf zu fünf ab, mit jeweils anderen Zahlen.

## 5. Prüfung sämtlicher Spezialmissionen
Alle 56 Spezialmissionen und 14 Geschichten haben mindestens eine Kernaufgabe mit den Zahlen der Handlung. Für jede gilt derselbe Status: **technisch geprüft: ja; mathematisch überprüft: ja (KI); fachlich freigegeben: nein.** Geprüft wurden Ausgangsproblem, Angaben, Einheiten, Logik, vorzeitiges Verraten, Hinweise, Lösung, Passung zur Lehrkraft, Auflösung und Abenteuerbuch. Vollständige Texte: [`PRUEFVORLAGE_KERNAUFGABEN.md`](PRUEFVORLAGE_KERNAUFGABEN.md).

Neue Titel: „Die Lücke im Hof“ (vorher „Zwölf Fliesen fehlen“), „Zu viel Geld auf dem Sparbuch“ („Zehn Euro zu viel“), „Viel zu viel Segel“ („Doppelt so viel Segel“), „Die Schatzkarte ohne Kreuz“ („Zwei Kreuze auf der Karte“), „Die Schnitzeljagd ohne Schatz“ („Die Schnitzeljagd im Kreis“), „Die tausendste Stelle“ („Die Zahl ohne Ende“).

| Welt | Lehrkraft | Titel | Art | Kernaufgaben (Ergebnis, Brüche exakt) |
|---|---|---|---|---|
| Zahlenheim | Herr Ziffer | Inventurchaos | Spezialmission | `zh-inventur-regal` (30)<br>`zh-inventur-vorzeichen` (24) |
| Zahlenheim | Frau Bruchmann | Die perfekte Pizza | Spezialmission | `zh-pizza-vergleich` (Auswahl: Beide Vereine bekommen gleich viel Pizza.)<br>`zh-pizza-rest` (1/4) |
| Zahlenheim | Herr Komma | Schnäppchenjagd | Spezialmission | `zh-limo-tankstelle` (36/5)<br>`zh-limo-einzeln` (24/5)<br>`zh-limo-laden` (9/2) |
| Zahlenheim | Frau Maß | Die falsche Lieferung | Spezialmission | `zh-zaun-weideseite` (80)<br>`zh-zaun-rollen` (4)<br>`zh-zaun-probe` (2) |
| Zahlenheim | Frau Kubik | Platzprobleme | Spezialmission | `zh-paletten-flaeche` (12)<br>`zh-paletten-blech` (56)<br>`zh-paletten-plaetze` (9) |
| Zahlenheim | Herr Unbekannt | Das Geheimlabor | Spezialmission | `zh-labor-schloss` (25)<br>`zh-labor-passwort` (13) |
| Zahlenheim | Herr Winkel | Alles krumm! | Spezialmission | `zh-krumm-uhr` (120)<br>`zh-krumm-griff` (4; 3) |
| Zahlenheim | Frau Zufall | Der verschwundene Würfel | Spezialmission | `zh-wuerfel-dreimal` (216) |
| Termstadt | Herr Ziffer | Das schnellste Gerücht der Stadt | Spezialmission | `ts-geruecht` (243) |
| Termstadt | Frau Maß | Der Fleck auf dem Mond | Spezialmission | `ts-fleck` (50) |
| Termstadt | Herr Pfeil | Das verirrte Klavier | Spezialmission | `ts-klavier-ziel` ((5 \| 3))<br>`ts-klavier-rueck` ((3 \| −3)) |
| Termstadt | Frau Kubik | Viel zu viel Segel | Spezialmission | `ts-segel-stoff` (28)<br>`ts-segel-dreieck` (14) |
| Termstadt | Herr Winkel | Zwei Gleise, zwei Winkel | Spezialmission | `ts-gleis-winkel` (72)<br>`ts-gleis-urteil` (Auswahl: Ja, denn die Stufenwinkel an beiden Gleisen sind gleich groß.) |
| Termstadt | Frau Zirkel | Die Schatzkarte ohne Kreuz | Spezialmission | `ts-schatz` (2) |
| Termstadt | Herr Unbekannt | Fach Nummer x | Spezialmission | `ts-fach` (14) |
| Termstadt | Frau Bruchmann | Ein Viertel aller Tassen | Spezialmission | `ts-tassen-alle` (36)<br>`ts-tassen-fehlen` (3) |
| Termstadt | Herr Komma | Zwanzig rauf, zwanzig runter | Spezialmission | `ts-rucksack-teurer` (60)<br>`ts-rucksack-ende` (48) |
| Termstadt | Herr Zins | Zu viel Geld auf dem Sparbuch | Spezialmission | `ts-sparbuch` (510) |
| Termstadt | Frau Kehrwert | Ein Lastwagen fehlt | Spezialmission | `ts-lastwagen` (8) |
| Termstadt | Frau Zufall | Hundert im Schnitt | Spezialmission | `ts-stadion-spannweite` (280)<br>`ts-stadion-schnitt` (45) |
| Achsenburg | Herr Ziffer | Die geschrumpfte Hochzahl | Spezialmission | `ab-hefte` (9960) |
| Achsenburg | Frau Bruchmann | Ein Tisch für Null | Spezialmission | `ab-torte` (8) |
| Achsenburg | Herr Komma | Neun von zehn | Spezialmission | `ab-messe` (80)<br>`ab-umfrage` (10) |
| Achsenburg | Frau Maß | Das schiefe Grundstück | Spezialmission | `ab-grundstueck` (2400) |
| Achsenburg | Herr Winkel | Der Giebel, der nicht passt | Spezialmission | `ab-giebel` (Auswahl: c = 6 m, α = 40° und β = 40°) |
| Achsenburg | Frau Kubik | Die zu kurze Kiste | Spezialmission | `ab-kiste` (80) |
| Achsenburg | Herr Unbekannt | Der Sack ohne Etikett | Spezialmission | `ab-sack` (4) |
| Achsenburg | Frau Zufall | Das Rad ist dran | Spezialmission | `ab-rad` (48) |
| Achsenburg | Frau Zirkel | Zwei Latten sind zu wenig | Spezialmission | `ab-rahmen` (5) |
| Achsenburg | Herr Pfeil | Der verirrte Waggon | Spezialmission | `ab-waggon` ((−2 \| 2)) |
| Achsenburg | Herr Zins | Die geschenkte Kiste | Spezialmission | `ab-saft` (20) |
| Achsenburg | Frau Kehrwert | Ein Gast, zwei Zimmer | Spezialmission | `ab-koffer` (9) |
| Achsenburg | Herr Gerade | Die krumme Rebenreihe | Spezialmission | `ab-pfosten` (3) |
| Achsenburg | Herr Binom | Die Lücke im Hof | Spezialmission | `ab-hof-flaeche` (12)<br>`ab-hof-fliesen` (48) |
| Achsenburg | Frau Scheitel | Zwanzig Meter Absperrband | Spezialmission | `ab-spielfeld` (25) |
| Achsenburg | Frau Raute | Vier gleiche Seiten | Spezialmission | `ab-bestellung` (Auswahl: vier gleich lange Seiten und ein rechter Winkel) |
| Wurzelburg | Herr Ziffer | Die tausendste Stelle | Spezialmission | `wb-ziffer-wurzel2` (Auswahl: Sie hören nie auf und wiederholen sich nie periodisch.) |
| Wurzelburg | Frau Bruchmann | Der verbotene Gast | Spezialmission | `wb-bruchmann-verboten` (4)<br>`wb-bruchmann-gaeste` (10) |
| Wurzelburg | Herr Komma | Die goldene Gondel | Spezialmission | `wb-komma-gondel` (25) |
| Wurzelburg | Frau Maß | Das doppelte Sonnensegel | Spezialmission | `wb-mass-segel` (24) |
| Wurzelburg | Herr Winkel | Das Boot im Lichtkegel | Spezialmission | `wb-winkel-boot` (30) |
| Wurzelburg | Frau Kubik | Die Stange in der Kiste | Spezialmission | `wb-kubik-stirnseite` (5)<br>`wb-kubik-stange` (13) |
| Wurzelburg | Herr Unbekannt | Die leere Preistafel | Spezialmission | `wb-unbekannt-preise` (3; 2) |
| Wurzelburg | Frau Zufall | Der verdächtige Würfel | Spezialmission | `wb-zufall-sechsen` (100) |
| Wurzelburg | Frau Zirkel | Der gerechte Brunnen | Spezialmission | `wb-zirkel-ortslinie` (Auswahl: auf der Mittelsenkrechten der Strecke TF)<br>`wb-zirkel-brunnen` (5; 4) |
| Wurzelburg | Herr Pfeil | Die sparsame Drohne | Spezialmission | `wb-pfeil-drohne` (5) |
| Wurzelburg | Herr Zins | Zwei Sparbücher | Spezialmission | `wb-zins-sparbuecher` (20; 15) |
| Wurzelburg | Frau Kehrwert | Viele Hände | Spezialmission | `wb-kehrwert-windraeder` (3) |
| Wurzelburg | Herr Gerade | Zwei Tarife für eine Brücke | Spezialmission | `wb-gerade-klasse` (60; 100)<br>`wb-gerade-schnittpunkt` (5) |
| Wurzelburg | Herr Binom | Der geschrumpfte Wald | Spezialmission | `wb-binom-wald` (60; 49) |
| Wurzelburg | Frau Scheitel | Der tiefste Punkt | Spezialmission | `wb-scheitel-tauchbahn` (2; 3) |
| Wurzelburg | Frau Raute | Das zerbrochene Fenster | Spezialmission | `wb-raute-eigenschaft` (Auswahl: Sie halbieren sich gegenseitig und stehen senkrecht aufeinander.)<br>`wb-raute-ecken` (3; 4) |
| Wurzelburg | Herr Kathete | Die Katze auf der Mauer | Spezialmission | `wb-kathete-leiter` (3) |
| Wurzelburg | Frau Wurzel | Der quadratische Schatz | Spezialmission | `wb-wurzel-truhe` (7) |
| Wurzelburg | Frau Kreisel | Der zu kurze Riemen | Spezialmission | `wb-kreisel-riemen` (157/25) |
| Wurzelburg | Frau Strahl | Der Schatten der Alten Wurzel | Spezialmission | `wb-strahl-baum` (30) |
| Zahlenheim | Herr Ziffer | Der Hütchendieb | Geschichte | `zh-huetchen-bahn` (11) |
| Zahlenheim | Frau Bruchmann | Zwei Hälften und ein Rest | Geschichte | `zh-torte-rest` (1/4) |
| Termstadt | Frau Kehrwert | Der doppelte Chor | Geschichte | `ts-chor-auftritt` (10) |
| Termstadt | Frau Zirkel | Der braune Fleck im Stadion | Geschichte | `ts-rasen-luecke` (2) |
| Termstadt | Herr Pfeil | Die Schnitzeljagd ohne Schatz | Geschichte | `ts-schatz-pfeile` ((1 \| 2)) |
| Termstadt | Herr Unbekannt | Der Papagei, der Gedanken liest | Geschichte | `ts-papagei-trick` (5) |
| Achsenburg | Herr Komma | Wer bekommt den Teddy? | Geschichte | `ab-teddy` (60; 75) |
| Achsenburg | Frau Zufall | Sechs Gäste zu viel | Geschichte | `ab-gaeste` (4) |
| Achsenburg | Herr Binom | Schneller als die Kasse | Geschichte | `ab-brezen` (399) |
| Achsenburg | Herr Unbekannt | Kerzen für den Kellermeister | Geschichte | `ab-kerzen` (48) |
| Wurzelburg | Herr Kathete | Spuk in der Geisterbahn | Geschichte | `wb-spuk-waende` (10) |
| Wurzelburg | Frau Kreisel | Zwei kleine für eine große | Geschichte | `wb-pizza-flaechen` (400; 100)<br>`wb-pizza-anzahl` (4) |
| Wurzelburg | Frau Zufall | Das Orakel vom Jahrmarkt | Geschichte | `wb-orakel-ergebnisse` (32)<br>`wb-orakel-chance` (1/32)<br>`wb-orakel-erwartung` (2) |
| Wurzelburg | Herr Unbekannt | Zehn Köpfe, 28 Beine | Geschichte | `wb-nebel-tiere` (6; 4) |

## 6. Unabhängige mathematische Kontrollrechnungen
- `tests/unit/kontrolle-*.test.ts` berechnet die Antworten aus Aufgabentext und Abbildung mit eigenen Formeln: Einsetzen von Lösungen, Rückwärtsrechnung bei Prozenten, Definitionsmengen, zweite Flächenformel, Zählen in Diagrammen, Eindeutigkeit der Auswahl, Rundung und Einheiten.
- Abgedeckt sind alle 150 Aufgabenfamilien und 987 von 993 Varianten. Bei sechs Varianten zu Alltagsgrößen (`M05-GRO-01`) prüft der Test nur Regeln wie Eindeutigkeit, weil sich die Größe nicht errechnen lässt.
- Alle 96 Kernaufgaben wurden zusätzlich von einem weiteren Agenten nachgerechnet, ohne Rechenfehler.
- Die Kontrollrechnung ist stichprobenartig über feste Seeds und beweist nicht jede mögliche Zahlenkombination.

Reviews nach der Umsetzung, jeweils durch einen nicht beteiligten Agenten:

| Review | Ergebnis |
|---|---|
| Mathematik | Kernaufgaben und Kontrollregeln ohne Rechenfehler |
| Didaktik und Geschichten | kein schwerer Befund, 8 mittlere (alle behoben), 20 kleine (fast alle behoben, wenige bewusst belassen) |
| Technik | 14 580 Missionen und 270 000 Aufgaben erzeugt, ohne Fehler und ohne Wiederholung; Spielstände kompatibel; vier Befunde behoben, einer theoretisch offen (Abschnitt 9) |

## 7. Testergebnisse
| Prüfung | Ergebnis |
|---|---|
| `npm run typecheck`, `npm run build` (mit Prüfung des Produktionsbuilds) | bestanden |
| `npm test` | 4966 bestanden, 0 fehlgeschlagen (168 Dateien) |
| `npm run check` | nicht als eigener Befehl gestartet; seine drei Teile sind oben einzeln bestanden |
| `npm run test:e2e:chromium` | in der CI auf dem Draft-PR, in fünf Teilen |
| `npm run test:e2e:canvas` | in der CI auf dem Draft-PR |
| `npm run test:e2e:webkit` | in der CI auf dem Draft-PR (Emulation, kein echtes iPad) |
| `npm run test:dauer` | bestanden, 10 Minuten in einem Tab; JS-Speicher von 34 auf 40 MB, Texturen gleichbleibend |

Der erste CI-Lauf hatte bei allen Browser-Tests einen einzigen Fehler: Der Test sucht nach der Anzeige „Stufe 5“ und fand das Wort „Jahrgangsstufe 5“ in der geänderten Haustier-Aufgabe `M05-GW-12`. Der Test nimmt dieses Wort jetzt aus. Das Ergebnis des abschließenden Laufs steht im Pull Request.

**Fehler, die schon vor diesem Auftrag bestanden:** die in Abschnitt 2 genannten. Vorher fehlgeschlagene Tests gab es nicht.

## 8. Ergebnisse des erneuten Spieltests
`GMA_SPIELTEST_MIN=31 npm run test:spieltest` mit Playwright (Chromium), ein Testspieler je Welt, vier nebeneinander, reguläre Missionsinhalte. Laufzeit 31,0 Minuten (Wanduhr), 28.12.2026 ab 22:18 UTC.

| | Zahlenheim | Termstadt | Achsenburg | Wurzelburg | Gesamt |
|---|---:|---:|---:|---:|---:|
| Missionen geschafft | 99 | 110 | 119 | 121 | 449 |
| absichtlich abgebrochen | 12 | 13 | 11 | 12 | 48 |
| Aufträge Stufe 1 / 2 / 3 | 25 / 21 / 20 | 26 / 23 / 20 | 27 / 25 / 22 | 27 / 25 / 23 | 105 / 94 / 85 |
| Lehrkräfte angesprochen | 8 von 8 | 12 von 12 | 16 von 16 | 20 von 20 | 56 von 56 |
| Spezialmissionen abgeschlossen | 8 von 8 | 12 von 12 | 16 von 16 | 20 von 20 | 56 von 56 |
| Geschichten abgeschlossen | 2 von 2 | 4 von 4 | 4 von 4 | 4 von 4 | 14 von 14 |
| Zugangsrätsel | 2 | 4 | 6 | 8 | 20 |
| Aufgaben bearbeitet | 393 | 442 | 465 | 450 | 1750 |
| falsche Antworten | 79 | 90 | 96 | 93 | 358 |
| Hinweise / Musterlösungen | 261 / 52 | 280 / 56 | 306 / 61 | 306 / 59 | 1153 / 228 |
| Spielstand gesichert und geladen, Weltwechsel, Abenteuerbuch | je 6 | je 7 | je 7 | je 7 | je 27 |

- **Im Spiel festgestellte Fehler:** keine, auch keine Fehler in der Browserkonsole. XP und Sterne stimmten nach jedem Auftrag mit einer eigenen Berechnung überein.
- **37 Meldungen des Testspielers:** Der Lauf endete deshalb formal mit „fehlgeschlagen“. In der zweiten Runde nahm er Aufträge mit fünf Aufgaben an und nutzte nach festem Muster zu viele Hilfen. Ohne Stern blieben die nächste Stufe und die Spezialmission zu Recht gesperrt, er versuchte sie trotzdem. Alle 37 Meldungen gehören zu solchen Lehrkräften. Der Testspieler ist korrigiert; ein Kontrolllauf über 5 Minuten in Zahlenheim und Termstadt mit fünf Aufgaben je Auftrag endete ohne Meldung (32 Missionen, 140 Aufgaben).
- **Herr Unbekannt in Wurzelburg:** Der Befund war ein Spielfehler. Ein Poller auf der Verbindungslinie sperrte das Gespräch, auch bei Herrn Ziffer. Behoben und durch einen Test für alle Lehrkräfte von vier Seiten abgesichert.
- **Laufwege:** Der Testspieler läuft Strecken per Tastatur (zusammen rund 94 000 px) und springt für weite Wege (980-mal). Das reine Laufen durch die ganze Stadt ist damit nur in Ausschnitten geprüft.
- **Kleine Beobachtung:** In 19 Fällen sprach die Taste eine näher stehende Person statt der Lehrkraft an. Das entspricht der Regel „die nächste Person“.

**Verbleibende Risiken:** kein Test auf einem echten iPad nach den Änderungen, keine Erprobung mit Schülerinnen und Schülern, Verständlichkeit der neuen Texte nur durch KI geprüft.

## 9. Offene fachliche Entscheidungen
**Nachtrag 28.12.2026:** Der Game Director hat mit „freigegeben merge und deploye“ geantwortet (`DECISIONS.md` QM-F1). Punkt 1 ist damit erledigt; die Auftragstexte hat er am 29.12.2026 mit „passt“ abgenommen (QM-F2). Zu den Punkten 2 und 3 gab es keine Änderungswünsche. Die Punkte 4 bis 8 bleiben offen. Die Liste zeigt den Stand vor der Freigabe.

1. Fachliche Freigabe aller Kernaufgaben, Dialoge, Rückmeldungen, Auftragstexte und geänderten Aufgaben, dazu 35 neue Vorlagen zu Alltagsgrößen in `M05-GRO-01`.
2. Die sechs neuen Missionstitel, die geänderte Handlung bei Chor und Schnitzeljagd sowie neue Zahlen in einzelnen Geschichten (Stadion, Lampe, Stange, Orakel, Brunnenplan).
3. Fachliche Abgrenzung: „Prozentpunkte“ in Jahrgangsstufe 8, Dreiecksungleichung bei Frau Zirkel, Kernaufgaben, die über die Varianten der Stufe 1 hinausgehen.
4. Einseitige Stufe 3, in der eine Variante die Hälfte der Aufgaben stellt: Achsenburg Bruchmann, Komma, Zins, Pfeil, Zufall; Wurzelburg Maß, Kubik; Termstadt Kehrwert, Zufall.
5. Wenige Varianten je Stufe: Termstadt Kubik, Bruchmann, Komma, Zins; Wurzelburg Ziffer, Maß, Kubik, Pfeil. Mehr Abwechslung braucht neue Aufgabenfamilien.
6. Stufe 2 mit fast nur Rechenfertigkeit: Termstadt Bruchmann und Ziffer, Achsenburg Ziffer, Wurzelburg Binom.
7. Wurzelburg: Bruchmann, Zins und Zirkel üben auf Stufe 1 und 2 nur Stoff aus den Jahrgangsstufen 7 und 8. Bei Herrn Kathete kommt eine Fehlersuche schon auf Stufe 1.
8. Theoretischer Restfall: Eine zufällige Übungsaufgabe könnte dieselben Zahlen wie die spätere Kernaufgabe haben. In den Stichproben trat das nicht auf.

## 10. Empfohlene nächste Schritte
1. Prüfvorlage der Kernaufgaben durchsehen und freigeben oder Änderungen nennen.
2. Danach den Draft-PR mergen; veröffentlicht wird erst auf gesondertes Go.
3. Kurzer Test auf dem iPad: Kernaufgaben mit Abbildungen, Gespräch mit Herrn Unbekannt in Wurzelburg.
4. Über neue Aufgabenfamilien für die einseitigen Stufen entscheiden.
