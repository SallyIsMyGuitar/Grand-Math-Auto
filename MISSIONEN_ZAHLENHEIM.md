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
- Abdeckung und Qualitätsbefunde je Lehrkraft: `CURRICULUM.md` Abschnitt 3, `REQUIREMENTS.md` Abschnitt 2. Herr Winkel und Frau Zufall haben keine Generatorfamilie.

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
- Aufgabenauswahl wie bisher ausgeglichen über die Pooleinträge (3 → 2:1, 5 → 3:2, 10 → 5:5, Reihenfolge zufällig), keine Dubletten über den Fingerprint, höchstens 20 Versuche je Aufgabe, deterministisch je Missionsseed.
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

Stern bei mindestens 3 von 3, 4 von 5 bzw. 8 von 10 richtigen Erstversuchen. Ungültige Eingaben zählen nicht; ein Abbruch erzeugt keine Auswertung. Die Ergebnisübersicht zeigt zuerst „Richtig im ersten Versuch: x von n“, „Erhaltene XP: …“ und „Stern erreicht!“ bzw. „Für einen Stern brauchst du k von n richtige Erstversuche ohne Hilfe.“, darunter die bisherigen Statistikzeilen.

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
- Je Lehrkraft genau ein Rezept `<lehrkraft>-s1`, Stufe 1, alle Familien mit Hauptbezug (`CURRICULUM.md` Abschnitt 3) auf **Generatorniveau 1**, alle Varianten (kein Variantenfilter, E-01a). Größen 3/5/10 wie bei Frau Bruchmann.
- Vor dem Rezept werden die Qualitätsbefunde behoben, die im Niveau-1-Pool **tatsächlich auftreten** (gemessen an 300 Seeds je Familie, Volltext aller sichtbaren Bestandteile), so wie Q16 vor `frau-bruchmann-s1`. Befunde, die nur andere Niveaus betreffen, bleiben offen.
- Rezepte bleiben `offered: false`, bis der Game Director Prüfvorlage und Dialogtext der Lehrkraft freigibt (M-E5, M-E7). Erst danach wird `offered: true` gesetzt; das ist eine eigene, kleine Änderung je Lehrkraft. Stand 16.12.2026: alle fünf Rezepte freigeschaltet (M-F5).
- Dialogtexte (Titel, Beschreibung) sind **Entwürfe**. Die Größenbezeichnungen sind seit M-F2 freigegeben und werden übernommen.
- Fachliche Prüfvorlage je Rezept wie in 2.4, jetzt mit 30 Aufgaben je Rezept, gleichmäßig auf die Pooleinträge verteilt (Rest an die ersten Einträge, mindestens eine Aufgabe je Variante), mit Abbildungen wie im Aufgabenoverlay und dem Dialogtext im Kopf.
- Herr Winkel und Frau Zufall haben keine Generatorfamilie und bleiben ohne Angebot; ein Generatorbau ist nicht Teil dieses Auftrags. *Nachtrag 16.12.2026:* Die Familien und Rezepte beider Lehrkräfte entstehen gesondert (ZW-0 bis ZW-3, `GENERATOREN_WINKEL_ZUFALL.md`).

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
| MB-1 bis MB-5 | je Lehrkraft: Befundkorrektur im Pool, Rezept `offered: false`, Tests, Prüfvorlage als Datei | Befund-Akzeptanzkriterien aus `REQUIREMENTS.md`, beschränkt auf den Pool; Erzeugung aller Größen über viele Seeds ohne Fehler und ohne Dublette; Rezept nicht angeboten; übrige Tests grün | jeweils das vorige Paket (gestapelt) |
| MB-F (später) | je Lehrkraft `offered: true` nach Freigabe von Prüfvorlage und Dialogtext | E2E-Annahme im Dialog wie MA-4 | Freigabe des Game Directors |

Review: laut 3. unabhängig durch Codex (GPT-6.2 Sol, Mittel bis Hoch). Die Ausnahme M-E9 gilt nur für MA-0 und MA-1 und wird ohne Anweisung des Game Directors nicht erweitert.
