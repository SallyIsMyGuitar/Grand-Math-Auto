# Wiederholbare Mathematikmissionen in Zahlenheim (MA-0)

**Stand:** 16.12.2026 · **Status:** umgesetzt (MA-1 bis MA-5, PRs #41 und #43 bis #46); Rezept `frau-bruchmann-s1` und Dialogtexte vom Game Director fachlich freigegeben (M-F1, M-F2). Offen: physischer iPad-Test (M-F3). Abschnitt 1 beschreibt den Ausgangsstand vor der Umsetzung.

Dieses Teildokument beschreibt den ersten Vertikalschnitt der wiederholbaren Mathematikmissionen (GDD Abschnitt 6.4, 7.2–7.4) und die Pakete MA-1 bis MA-5. Ist-Stand, Zielkonzept und offene Punkte sind getrennt.

## 1. Ist-Stand (geprüft an `main` @ `ddf342a`)
- In Zahlenheim gibt es keine Mathematikmission; alle acht Lehrkräfte sind reine Charakterdialoge (G9).
- Das Missionssystem P2.3 (`src/missions/`, `src/ui/taskOverlay/`) ist vollständig, aber nur an die Diedorf-Anbieter `lehrkraft-01` und `terminal-01` der E2E-Testfixture gebunden: zwei feste Definitionen mit je fünf Aufgaben, ausschließlich Stufe 1.
- `generateMissionTasks` erzwingt Stufe 1, `checkTaskSequence` verlangt Generatorniveau = Missionsstufe. Beides widerspricht dem Hybridmodell E-01 und wird in MA-2 ersetzt.
- Wiederverwendbar ohne Änderung: Mathematikengine und Validierung, Missionszustand mit Hilfestufen und Versuchszählern, Aufgabenoverlay mit Bildschirmtastatur, Pause- und Fokuslogik des HUD, Anbieterdialog.
- Nicht vorhanden: Rezepte je Lehrkraft, Größenwahl, Auswertung nach XP und Stern, Fortschritt, Abenteuerbuch, Spielstandscode.
- Pixel-Art-Figuren gibt es für Herrn Winkel und Frau Bruchmann; ein Porträt nur für Herrn Winkel (B-02 offen).
- Abdeckung und Qualitätsbefunde je Lehrkraft: `docs/mathe/CURRICULUM.md` Abschnitt 3, `docs/spiel/REQUIREMENTS.md` Abschnitt 2. Herr Winkel und Frau Zufall haben keine Generatorfamilie.

## 2. Vertikalschnitt: Frau Bruchmann, Stufe 1 (Ziel)
### 2.1 Rezept statt Missionsdefinition
Ein Rezept beschreibt eine wiederholbare Mission einer Lehrkraft auf einer Stufe. Die Größe wird bei der Annahme gewählt.

```ts
type MissionStage = 1 | 2 | 3;            // didaktische Schwierigkeitsstufe (GDD 7.2)
type MissionSize = 3 | 5 | 10;            // Kurz-, Standard-, Großauftrag (GDD 6.2)

interface RecipeEntry {
  generatorId: GeneratorId;
  generatorLevel: 1 | 2 | 3;              // technisches Generatorniveau, unabhängig von der Stufe
  variants?: readonly string[];           // erst mit dem Variantenfilter (E-01a), im Vertikalschnitt nicht belegt
}

interface MissionRecipe {
  id: string;                             // z. B. 'frau-bruchmann-s1'
  teacherId: CharacterId;                 // 'frau-bruchmann'
  stage: MissionStage;
  title: string;                          // 'Bruchrechnung'
  description: string;
  pool: readonly RecipeEntry[];
}
```

- Rezept `frau-bruchmann-s1`: M06-FRAC-01 und M06-FRAC-02, jeweils Generatorniveau 1. Am Code gemessen (3000 Seeds): FRAC-01 Niveau 1 liefert 642, FRAC-02 Niveau 1 1781 verschiedene Aufgaben; ausreichend für den Großauftrag.
- Aufgabenauswahl ausgeglichen über die Aufgabentypen, bei genügend Typen auch über die Pooleinträge (AM-E1; Reihenfolge zufällig, derselbe Typ nicht direkt nacheinander), keine Dubletten über Fingerprint und Rechenkern (QM-E3), deterministisch je Missionsseed und zuletzt gestellten Aufgaben (AM-E2).
- Aufgabenseed `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`; Seedlimit aus dem kürzesten Generatorlimit neu berechnet.
- Die Folgeprüfung vergleicht mit dem Rezept (Familie und Generatorniveau), nicht mit der Missionsstufe.
- `ActiveMission` erhält `stage`; Rezept-ID steckt in `missionId`, Größe in `tasks.length`. MissionController: `getOffers(providerId)`, `accept(providerId, { recipeId?, size? })` (umgesetzt in MA-2, #43; Signatur gegenüber dem ersten Entwurf vereinfacht, damit HUD und P2.3-Tests unverändert bleiben).
- Diedorf-Missionen bleiben bis MA-4 als Testfixture lauffähig (M-E6); danach entfallen die Terminal-Mission und `distinctGenerators`.

### 2.2 Angebot im Dialog (M-E2, M-E4, M-E5)
1. Begrüßung von Frau Bruchmann wie bisher; Porträt erst mit B-02.
2. Angebotsblock „Bruchrechnung – Stufe 1“ mit einem Satz Beschreibung.
3. Größenwahl: drei Schaltflächen „Kurzauftrag · 3 Aufgaben“, „Standardauftrag · 5 Aufgaben“, „Großauftrag · 10 Aufgaben“; Vorauswahl Standard; Touchziel mindestens 44 × 44 pt; Tastatur mit Tab und Pfeiltasten; Auswahl nicht nur über Farbe erkennbar.
4. „Annehmen“ startet mit der gewählten Größe; „Schließen“ beendet ohne Mission.
5. Keine Stufenwahl im Vertikalschnitt; sie folgt mit dem Sitzungsfortschritt als Zeile über der Größenwahl.
6. Lehrkräfte ohne fachlich geprüftes Rezept zeigen weiterhin nur ihre Begrüßung. Der Menütext nennt „Mathematikaufträge bei den Lehrkräften“ statt Terminal.

**Texte zur Freigabe durch den Game Director (Entwurf):** Beschreibung „Frau Bruchmann hat frisch geschnittene Bruchaufgaben für dich: kürzen, erweitern, addieren und subtrahieren.“ und die drei Größenbezeichnungen.

### 2.3 Auswertung und Ergebnisübersicht (M-E3)
Reine Funktion `evaluateMission(mission)` aus den vorhandenen Versuchszählern; Werte zentral in `src/missions/balancing.ts`, als **vorläufig** gekennzeichnet; keine Speicherung.

| Bearbeitung einer Aufgabe | Bedingung | XP je Aufgabe (Stufe s) |
|---|---|---:|
| richtiger Erstversuch | gelöst, keine Hilfe, kein Fehl- und kein Formversuch | 10 · s |
| nach Korrektur oder Hinweis richtig | gelöst, Hilfe 1 oder 2 oder mindestens ein Fehl- oder Formversuch | 5 · s |
| mit Musterlösung | Hilfe 3 | 2 · s |

Stern (seit SR-E1, GDD 7.4) bei mindestens 2 von 3, 4 von 5 bzw. 8 von 10 geschafften Aufgaben: ohne Musterlösung und mit höchstens einem Fehlversuch gelöst, bei Auswahlaufgaben mit der ersten Antwort. Ungültige Eingaben zählen nicht; ein Abbruch erzeugt keine Auswertung. Die Ergebnisübersicht zeigt zuerst „Richtig im ersten Versuch: x von n“, „Erhaltene XP: …“ und „Stern erreicht!“ bzw. „Für den Stern zählen x von n Aufgaben, du brauchst k. …“, darunter die bisherigen Statistikzeilen.

### 2.4 Fachliche Prüfvorlage (M-E7)
Ein Skript erzeugt aus festen Seeds eine druckbare HTML-Seite mit 30 Aufgaben je Rezept (je 15 aus FRAC-01 und FRAC-02): Aufgabe, gerenderte Formel, erwartete Antwort, Hinweis 1, Hinweis 2, Musterlösung, leere Spalte „Befund“. Ausgabe in einen neu angelegten Ordner außerhalb von `src/`. Erst nach Freigabe durch den Game Director gilt das Rezept als fachlich freigegeben.

## 3. Pakete
| Paket | Inhalt | Akzeptanzkriterien | Abhängig von | Empfohlenes Modell |
|---|---|---|---|---|
| MA-0 | diese Spezifikation, Entscheidungen in `DECISIONS.md` | Entscheidungen eingetragen, Ist/Ziel getrennt, vom Game Director freigegeben | M-E1 bis M-E7 | Claude Opus 5.5, Denkaufwand Hoch |
| MA-1 | Q16: kein sichtbares „ggT“ in FRAC-01/02 | Akzeptanzkriterien Q16; Antworten und Fingerprints unverändert | – | Claude Sonnet 5.5, Mittel (umgesetzt mit Claude Opus 5.5) |
| MA-2 | Missionskern: Rezepte, Größe bei Annahme, Stufe vom Generatorniveau entkoppelt, Seedlimit | Unit-Tests für alle Größen, Determinismus, keine Dubletten, Rezeptprüfung; P2.3-Tests grün | MA-0 | Claude Opus 5.5, Hoch |
| MA-3 | Auswertung XP und Stern, Anzeige in der Ergebnisübersicht | Tests für 3/3, 4/5, 8/10, `needs_form`, Hinweis 1, Musterlösung, Abbruch ohne XP | MA-2 | Claude Sonnet 5.5, Mittel |
| MA-4 | Angebot mit Größenwahl im Dialog, Rezept Frau Bruchmann, G9 je Lehrkraft, Menütext, Entfall der Terminal-Mission | E2E Chromium und WebKit im iPad-Querformat: Annahme je Größe, Abschluss, Abbruch, Rückkehr, Fokus, Pause; übrige Lehrkräfte ohne Angebot | MA-1 bis MA-3 | Claude Sonnet 5.5, Hoch |
| MA-5 | Prüfvorlage und iPad-Prüfliste | reproduzierbar per Seed; je Aufgabe Freigabe oder Befund möglich | MA-1, MA-2 | Claude Sonnet 5.5, Mittel |

Jedes Paket: eigener Branch, Draft-PR, Review (Regel: unabhängig durch Codex, GPT-6.2 Sol, Mittel bis Hoch; für MA-0 und MA-1 auf Anweisung des Game Directors durch Claude, M-E9), Merge nur durch den Game Director. Der physische iPad-Test erfolgt nach MA-4 gemeinsam mit der offenen Grafik-Abnahme.

## 4. Offen (nicht Teil des Vertikalschnitts)
- Stufen 2 und 3 für Frau Bruchmann: Variantenfilter (E-01a), Vernetzung (E-01b), neue Familien für Multiplikation, Division und gemischte Zahlen (AF18).
- Darstellungsstufe für den Malpunkt (E-03d, Q08) als Generatorparameter, sobald Term-Familien in Rezepte kommen.
- Sitzungsfortschritt mit Freischaltung per Stern; später Spielstandscode (N21, K-E), Abenteuerbuch, XP-Konto und Ränge.
- Spezialmissionen (N38, K-C), Größen- und Stufenwahl für Spezialmissionen (zweiter Teil von K-D).
- Querschnittliche Korrekturen Q15/AF12 (dℓ, cℓ, Jahr) und Q03/AF14; Herr Winkel und Frau Zufall erst mit neuen Aufgabenformen. Die Aufträge der übrigen Lehrkräfte stehen seit 16.12.2026 in Abschnitt 5.

## 5. Aufträge der weiteren Lehrkräfte, Stufe 1 (MB, 16.12.2026)
**Auftrag:** Der Game Director hat am 16.12.2026 beauftragt, nach dem Muster von Frau Bruchmann die Aufträge für alle weiteren Lehrkräfte zu bauen (M-E10). **Status:** in Umsetzung, gestapelte Draft-PRs; kein Rezept ist angeboten oder fachlich freigegeben.

### 5.1 Muster (übernommen aus MA-1 bis MA-5)
- Je Lehrkraft genau ein Rezept `<lehrkraft>-s1`, Stufe 1, alle Familien mit Hauptbezug (`docs/mathe/CURRICULUM.md` Abschnitt 3) auf **Generatorniveau 1**, alle Varianten (kein Variantenfilter, E-01a). Größen 3/5/10 wie bei Frau Bruchmann.
- Vor dem Rezept werden die Qualitätsbefunde behoben, die im Niveau-1-Pool **tatsächlich auftreten** (gemessen an 300 Seeds je Familie, Volltext aller sichtbaren Bestandteile), so wie Q16 vor `frau-bruchmann-s1`. Befunde, die nur andere Niveaus betreffen, bleiben offen.
- Rezepte bleiben `offered: false`, bis der Game Director Prüfvorlage und Dialogtext der Lehrkraft freigibt (M-E5, M-E7). Erst danach wird `offered: true` gesetzt; das ist eine eigene, kleine Änderung je Lehrkraft. Stand 16.12.2026: alle fünf Rezepte freigeschaltet (M-F5).
- Dialogtexte (Titel, Beschreibung) sind **Entwürfe**. Die Größenbezeichnungen sind seit M-F2 freigegeben und werden übernommen.
- Fachliche Prüfvorlage je Rezept wie in 2.4, jetzt mit 30 Aufgaben je Rezept, gleichmäßig auf die Pooleinträge verteilt (Rest an die ersten Einträge, mindestens eine Aufgabe je Variante), mit Abbildungen wie im Aufgabenoverlay und dem Dialogtext im Kopf.
- Herr Winkel und Frau Zufall haben keine Generatorfamilie und bleiben ohne Angebot; ein Generatorbau ist nicht Teil dieses Auftrags. *Nachtrag 16.12.2026:* Die Familien und Rezepte beider Lehrkräfte entstehen gesondert (ZW-0 bis ZW-3, `docs/mathe/TASK_GENERATORS.md`).

### 5.2 Rezepte und Befunde je Lehrkraft
| Paket | Rezept | Pool (Generatorniveau 1) | Varianten auf Niveau 1 | Befunde im Pool, vorher zu beheben | Titel und Beschreibung (Entwurf) |
|---|---|---|---|---|---|
| MB-1 | `herr-ziffer-s1` | M05-INT-01, M05-INT-02, M05-INT-03 | standard; multiplikation, division; punkt-vor-strich | keine (Q01 betrifft nur Niveau 3) | „Ganze Zahlen“ – „Herr Ziffer hat Rechenaufgaben mit ganzen Zahlen für dich gezählt: addieren, subtrahieren, multiplizieren, dividieren und Punkt vor Strich.“ |
| MB-2 | `frau-mass-s1` | M05-GRO-01, M05-GRO-02, M05-GRO-03, M05-GRO-04 | einheit-waehlen, masszahl-einheit; umrechnung-groessere/kleinere-einheit; vielfaches, summe, differenz, teilung; wirkliche-laenge, zeichnungslaenge | Q15 (Literzeichen „l“ in GRO-01, -02, -03) | „Größen und Maßstab“ – „Frau Maß hat alles genau vermessen: Wähle passende Einheiten, rechne Größen um, rechne mit ihnen und arbeite mit dem Maßstab.“ |
| MB-3 | `frau-kubik-s1` | M05-GEO-01, M05-GEO-02, M05-GEO-03, M06-GEO-01 bis M06-GEO-06 | je zwei Grundvarianten (Umfang, Flächeninhalt, Dreieck, Parallelogramm, Trapez, Raute/Drachenviereck, zusammengesetzte Figuren, Oberfläche Würfel/Quader) | keine (Q03 bis Q06 betreffen nur Niveau 2 und 3); O14 (Sichtprüfung der gerenderten Abbildungen) erfolgt über die Prüfvorlage | „Flächen und Körper“ – „Frau Kubik will jeden Platz ausnutzen: Berechne Umfang, Flächeninhalt und Oberflächeninhalt von Figuren und Körpern.“ |
| MB-4 | `herr-komma-s1` | M06-PROP-01, M06-PROP-02, M06-PROP-03, M05-GRO-05 | tabelle-pruefen, gegenbeispiel, regel-zuordnen; dreisatz-leistung, -hochrechnen, -einheit; prozentzahl-, prozentwert-, grundwert-einfach, groesse-erkennen; teilen, vervielfachen | Q11 (regel-zuordnen, Distraktor in tabelle-pruefen), Q12 (dreisatz-einheit: „Wert für eine einzelne Einheit“), Q13 (Klassen bis 600 Kinder), Q15 (über MB-2) | „Zuordnungen, Dreisatz und Prozent“ – „Herr Komma vergleicht Preise und Mengen: Erkenne direkte Proportionalität, rechne mit dem Dreisatz und bestimme einfache Prozentangaben.“ |
| MB-5 | `herr-unbekannt-s1` | M06-ALG-01, M06-ALG-02, M06-ALG-03 | termwert-natuerlich, termwert-ganzzahl, term-zuordnung; zusammenfassen, aequivalenz-einfach, drei Rechengesetz-Varianten; loesen-addition, loesen-multiplikation | Q07 (Grundmenge bei Termwerten), Q08 (Malpunkt auf Stufe 1) | „Terme und Gleichungen“ – „Herr Unbekannt hat Rätsel mit Variablen für dich: Berechne Termwerte, finde gleichwertige Terme und löse einfache Gleichungen.“ |

**Q08 (E-03d):** Der Malpunkt hängt von der Missionsstufe ab, nicht vom Generatorniveau. Umsetzung in MB-5: `GeneratorRequest.stage` (optional), von Missionsgenerierung und Prüfvorlage aus der Rezeptstufe gesetzt; `buildTask` wendet die Regel der Stufe 1 an. Ohne Stufe bleibt das bisherige Generatorverhalten unverändert. Damit ist der Punkt „Darstellungsstufe für den Malpunkt“ aus Abschnitt 4 für Stufe 1 erledigt.

**Q15 (E-03f):** In MB-2 wird nur das Literzeichen korrigiert (ℓ, mℓ, hℓ in allen Familien). Die Ergänzung um dℓ, cℓ und das Jahr ist neuer Aufgabeninhalt und bleibt offen.

### 5.3 Pakete
| Paket | Inhalt | Akzeptanzkriterien | Abhängig von |
|---|---|---|---|
| MB-0 | diese Spezifikation; Prüfvorlage für beliebige Pools mit Abbildungen | Bruchmann-Prüfvorlage unverändert (15/15, gleiche Seeds); Verteilung 30 je Rezept; Abbildungen aller Figurarten | #47 |
| MB-1 bis MB-5 | je Lehrkraft: Befundkorrektur im Pool, Rezept `offered: false`, Tests, Prüfvorlage als Datei | Befund-Akzeptanzkriterien aus `docs/spiel/REQUIREMENTS.md`, beschränkt auf den Pool; Erzeugung aller Größen über viele Seeds ohne Fehler und ohne Dublette; Rezept nicht angeboten; übrige Tests grün | jeweils das vorige Paket (gestapelt) |
| MB-F (später) | je Lehrkraft `offered: true` nach Freigabe von Prüfvorlage und Dialogtext | E2E-Annahme im Dialog wie MA-4 | Freigabe des Game Directors |

Review: laut 3. unabhängig durch Codex (GPT-6.2 Sol, Mittel bis Hoch). Die Ausnahme M-E9 gilt nur für MA-0 und MA-1 und wird ohne Anweisung des Game Directors nicht erweitert.

## 6. Stufen 2 und 3 der Lehrkraft-Aufträge (MS, 16.12.2026)
**Auftrag:** Der Game Director hat am 16.12.2026 beauftragt, die Stufen 2 und 3 der Lehrkraft-Aufträge umzusetzen (M-E11). Die Entscheidungen M-E12 bis M-E15 hat er nach den Empfehlungen getroffen. **Status:** in Umsetzung, gestapelte Draft-PRs. Kein neues Rezept ist angeboten oder fachlich freigegeben.

### 6.1 Grundsätze
- **Hybridmodell (E-01):** Je Lehrkraft gibt es die Rezepte `<lehrkraft>-s2` und `<lehrkraft>-s3`. Der Titel bleibt wie auf Stufe 1, die Beschreibung erhält einen Zusatz je Stufe (Entwurf). Größen 3/5/10 und Auswertung wie auf Stufe 1; der XP-Faktor wächst schon heute mit der Stufe (`10 · s` usw., vorläufig).
- **Stufe 2 – gemischte Aufgabentypen im Spezialgebiet:** alle Familien mit Hauptbezug der Lehrkraft auf **Generatorniveau 2**, alle Varianten, ausgeglichen gemischt wie auf Stufe 1.
- **Stufe 3 – gezielte Vernetzung:** alle Familien mit Hauptbezug auf **Generatorniveau 3**. Mindestens die Hälfte der Aufgaben stammt aus vernetzenden Varianten (E-01b: 2 von 3, 3 von 5, 5 von 10). Die übrigen Aufgaben sind anspruchsvolle Einzelaufgaben der übrigen Niveau-3-Varianten.
- **Vernetzende Varianten (M-E15):** Vorhandene Varianten werden eingestuft (Tabelle 6.3). Eine Variante gilt als vernetzend, wenn sie innerhalb einer Aufgabe mindestens zwei verschiedene mathematische Verfahren sinnvoll verbindet. Mehr gleichartige Rechenschritte zählen nicht (z. B. Rechenketten nur mit Addition und Subtraktion). Neue vernetzende Varianten nur, wo eine Lehrkraft weniger als zwei hat. **Die Einstufung ist ein Vorschlag zur Bestätigung durch den Game Director.**
- **Über Lehrkraftgrenzen (E-01c):** In diesem Schritt nicht genutzt; jede Lehrkraft hat genug eigene vernetzende Varianten. Möglich bleibt es für spätere Rezepte.
- **Malpunkt (E-03d, Q08):** Auf den Stufen 2 und 3 entfällt der Malpunkt zwischen Koeffizient und Variable sowie vor Klammern, sofern eindeutig. Zwischen zwei Zahlen bleibt er. Gesteuert über `GeneratorRequest.stage` wie Stufe 1.
- **Freischaltung (M-E12):** Ein Stern auf Stufe n schaltet Stufe n + 1 frei, zunächst nur für die laufende Sitzung. Stufenwahl im Annahmedialog und Freischaltung baut der Thread „Spielsystem“ (Fortschrittsmodell `src/progress/`); dieser Auftrag liefert nur die Rezepte.
- **Angebot:** Alle neuen Rezepte bleiben `offered: false`, bis der Game Director Prüfvorlage und Dialogtext abgenommen hat (M-E5, M-E7).

### 6.2 Technik (MS-1, umgesetzt)
```ts
interface RecipeEntry {
  generatorId: GeneratorId;
  generatorLevel: 1 | 2 | 3;
  variants?: readonly string[];   // Variantenfilter (E-01a): nur diese Varianten; ohne Angabe alle
  vernetzend?: true;              // alle (gefilterten) Varianten des Eintrags zählen als vernetzend (E-01b)
}
```
- **Variantenfilter:** Die Aufgabe wird mit dem regulären Generator erzeugt. Liegt ihre Variante nicht im Filter, wird mit dem nächsten Versuchsseed neu erzeugt (bis zu 200 Versuche je Aufgabe). Parameter bleiben zufällig und seedbasiert; ohne Filter bleibt das bisherige Verhalten (E-01a).
- **Vernetzungsquote:** Hat ein Rezept vernetzende Einträge, bestimmt die Generierung zuerst `⌈n/2⌉` Positionen für vernetzende Aufgaben (ausgeglichen über die vernetzenden Einträge), die übrigen aus den nicht vernetzenden Einträgen (ausgeglichen; fehlen sie, aus den vernetzenden). Die Reihenfolge wird seedbasiert gemischt. Rezepte ohne vernetzende Einträge (alle Stufe-1-Rezepte) werden **seedgleich** zum bisherigen Stand erzeugt.
- **Folgeprüfung:** `checkTaskSequence` prüft zusätzlich Variante gegen Filter und die Quote auf Stufe 3.
- **Prüfvorlage:** `scripts/pruefvorlage.mjs` erzeugt Vorlagen für Rezepte jeder Stufe; Spalte „vernetzend“ je Aufgabe.

### 6.3 Pools und vernetzende Varianten (bestätigt, M-F6)
| Lehrkraft | Stufe 2 (Niveau 2) | Stufe 3 (Niveau 3) | davon vernetzend (Begründung) |
|---|---|---|---|
| Herr Ziffer | M05-INT-01, -02, -03 | M05-INT-01, -02, -03 | INT-03: `klammern-produkt`, `klammer-division`, `klammer-produkt-minus` (Klammer, Punkt vor Strich und Vorzeichenregeln für Multiplikation und Addition in einer Aufgabe). Nicht: Rechenketten INT-01/INT-02 (gleichartige Schritte). |
| Frau Bruchmann | M06-FRAC-01, -02, **-03 (neu)** | M06-FRAC-01, -02, -03 | FRAC-01: `kuerzen-und-erweitern` (Kürzen und Erweitern); FRAC-03: Verbindung von Punkt- und Strichrechnung mit Brüchen (Varianten in MS-5). Nicht: FRAC-02 drei Brüche (gleichartige Schritte). |
| Frau Maß | M05-GRO-01 bis -04 | M05-GRO-01 bis -04 | GRO-01: `groesste`, `kleinste` (Umrechnen und Ordnen); GRO-02: `sachkontext`, `gemischte-einheiten` (Umrechnen und Addieren, T70); GRO-03: `tabelle`, `mehrschrittig` (Vervielfachen, Addieren, Umrechnen); GRO-04: `karte-mehrschrittig`, `vergroesserung` (Maßstab und Umrechnen). Nicht: `massstab-vergroesserung`. |
| Frau Kubik | M05-GEO-01 bis -03, M06-GEO-01 bis -06 | wie Stufe 2 | M05-GEO-01: `zaun-einheiten`, `l-form-umfang`; M05-GEO-02: alle drei (Fläche und Flächeneinheiten bzw. Division); M05-GEO-03: alle drei (Zerlegen bzw. Ergänzen und Differenz); M06-GEO-01, -02: `einheiten-umrechnung`; M06-GEO-03: `umkehr-mit-einheiten`, `einheiten-umrechnung`; M06-GEO-04: `sachaufgabe-einheiten`; M06-GEO-05: alle drei; M06-GEO-06: `wuerfel-umrechnung`, `quader-netz-einheiten`. |
| Herr Komma | M06-PROP-01, -02, -03, M05-GRO-05 | wie Stufe 2 | PROP-02: `dreisatz-einheiten`, `verhaeltnisgleichung-sachkontext` (Dreisatz bzw. Verhältnisgleichung und Umrechnen bzw. Aufstellen); GRO-05: `dreisatz-einheiten`. Nicht: PROP-01, PROP-03 auf Niveau 3 (einschrittig). |
| Herr Unbekannt | M06-ALG-01, -02, -03 | M06-ALG-01, -02, -03 | ALG-01: `geometrie-zusammenhang` (Term und Umfang), `darstellungswechsel` (Sachsituation, Term, Tabelle); ALG-03: `zahlraetsel`, `sachaufgabe-ticket`, `-fass`, `-kiste` (Gleichung aufstellen und lösen). Nicht: ALG-02 Niveau 3. |
| Frau Zufall (MS-6) | M05-DAT-01 bis -04, M05-KOM-01 | wie Stufe 2 | DAT-01: `spannweite`; DAT-02: `gesamt-aus-teil`, `unterschied-anzahl` (Anteil ablesen und rechnen); DAT-03: `abnahme`; DAT-04: `aus-text` (Text in Vierfeldertafel, dann rechnen). Nicht: Zwischenwerte (nur Ablesen), KOM-01 (ein Zählverfahren). |
| Herr Winkel (MS-6) | M05-FIG-01 bis -04, M05-WIN-01/-02, M05-KOS-01, M06-SYM-01/-02, M06-KON-01 | wie Stufe 2 | FIG-03: `mittelpunktabstand` (Durchmesser/Radius und Addieren); FIG-04: `dreieck-seiten-und-winkel`; WIN-02: alle drei `bedingung-*` (Winkelbeziehung und Bedingung); KOS-01: `rechteck-ergaenzen`; SYM-01: `achse-diagonal`; SYM-02: `achsen-lage` (Vierecke und Symmetrie). Nicht: FIG-01, FIG-02, WIN-01, KON-01, `reihe`, `verschieben`, Längen-/Winkeltreue, `keine-achse`. |

**Grundwissensfamilien (GK-F1, 22.12.2026):** Zu den Pools aller Stufen (auch Stufe 1, Abschnitt 5) kommen hinzu: Herr Ziffer M05-GW-01 bis -07; Frau Bruchmann M06-GW-01 bis -04; Herr Komma M06-GW-05 bis -11; Frau Kubik M05-GW-08, -13, M06-GW-12 bis -14; Frau Maß M05-GW-09, -10; Herr Winkel M05-GW-11, M06-GW-15, -16; Frau Zufall M05-GW-12; Herr Unbekannt M06-GW-17 bis -19. Die vernetzenden Varianten stehen in `VERNETZUNG` (`src/missions/stufenRecipes.ts`).

### 6.4 Qualitätsbefunde in den Stufe-2/3-Pools (M-E13, technisch umgesetzt in MS-3)
Vor den Rezepten werden die Befunde behoben, die auf Niveau 2 oder 3 in den Pools auftreten, nach den Akzeptanzkriterien in `docs/spiel/REQUIREMENTS.md` (gemessen an 300 Seeds je Familie und Niveau): Q01, Q02, Q03, Q04, Q05, Q06, Q07 (Niveau 2/3), Q08 (Stufen 2/3), Q09, Q10, Q12 (übrige Fundstellen), Q13 (Niveau 2/3), Q14, Q17 und Q18, soweit im Pool. Q15 (dℓ, cℓ, Jahr) bleibt offen, weil es neuer Aufgabeninhalt ist. Werte und erwartete Antworten bleiben unverändert, wo der Befund nur die Darstellung betrifft. Q03 wird in der Anzeige umgesetzt (Aufgabenoverlay, Prüfvorlage); die Gliederung gilt damit auch für Stufe-1-Aufgaben mit Zahlen ab fünf Stellen. Q07 (Niveau 1, `termwert-dezimal`-Einsetzung) und Q01 betreffen auch Aufgaben außerhalb der Pools derselben Varianten.

### 6.5 Neue Familie M06-FRAC-03 (M-E14)
Multiplikation und Division von Brüchen (GW6, Frau Bruchmann, E-08), drei Niveaus, positive Brüche, ohne Taschenrechner lösbar (E-07), Ergebnis vollständig gekürzt. Niveau 1: Bruch mal natürliche Zahl, Bruch mal Bruch. Niveau 2: Division durch einen Bruch bzw. eine natürliche Zahl, Multiplikation mit Vorkürzen, Anteil vom Anteil im Sachkontext. Niveau 3 (vernetzend): Punkt vor Strich und Klammern mit Brüchen. Gemischte Zahlen (AF18) bleiben offen. Eigene Prüfvorlage; Abnahme wie jede neue Familie. *Umsetzung MS-5:* Varianten N1 `bruch-mal-zahl`, `bruch-mal-bruch`; N2 `division-bruch`, `division-zahl`, `vorkuerzen`, `anteil-vom-anteil`; N3 `punkt-vor-strich`, `klammer-produkt`, `klammer-quotient`. Operanden gekürzt, Nenner höchstens 12, Ergebnis höchstens 200 in Zähler und Nenner.

### 6.6 Pakete
| Paket | Inhalt | Akzeptanzkriterien | Abhängig von |
|---|---|---|---|
| MS-0 | diese Spezifikation, DECISIONS M-E11 bis M-E15 | – | main |
| MS-1 | Variantenfilter, Vernetzungsquote, Malpunkt Stufen 2/3, Prüfvorlage für alle Stufen | Stufe-1-Rezepte seedgleich (alle Rezepte, Größen 3/5/10, 200 Seeds); Quote und Filter über 1000 Seeds je Größe ohne Fehler und Dublette; Malpunkt-Kriterien Q08 | MS-0 |
| MS-3 | Befundkorrekturen 6.4 | Akzeptanzkriterien je Befund, beschränkt auf Niveau 2/3 der Pools; Niveau-1-Aufgaben unverändert | MS-1 |
| MS-4 | Rezepte s2/s3 für Ziffer, Maß, Kubik, Komma, Unbekannt (`offered: false`), Prüfvorlagen (30 Aufgaben je Rezept) | Erzeugung aller Größen über viele Seeds ohne Fehler und Dublette; Quote auf Stufe 3; Rezepte nicht angeboten | MS-3 |
| MS-5 | M06-FRAC-03, Rezepte `frau-bruchmann-s2/-s3`, Prüfvorlagen | Generatorprüfungen wie bei den übrigen Familien (Determinismus, unabhängige Referenz, Grenzen, Formregeln); wie MS-4 | MS-4 |
| MS-6 | Rezepte s2/s3 für Herrn Winkel und Frau Zufall | wie MS-4 | Generatoren auf main |
| MS-F | `offered: true` je Rezept nach Abnahme | E2E-Annahme mit Stufenwahl (Thread Spielsystem) | Abnahme des Game Directors |

Review: Codex nach Abschnitt 3, sofern der Game Director nichts anderes bestimmt (QS-E1 gilt nur für LW/O/GB).
