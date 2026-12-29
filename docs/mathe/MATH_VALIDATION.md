# Mathematische Antwortvalidierung
Status: Regelbaseline; genaue Parsergrenzen und fachliche Spezialfälle zu spezifizieren.

Deterministische Validierung; niemals eval oder KI. Äquivalente Werte akzeptieren, außer wenn Form explizit gefordert. Endbrüche vollständig gekürzt. Vorgeschlagene Ergebniszustände: correct, needs_form, incorrect, invalid_input. Eingabefehler separat von mathematischen Fehlern behandeln; Wertgleichheit vor Formprüfung. Nenner null abweisen. Rationale Zahlen möglichst exakt als Zähler/Nenner vergleichen; Rundung/Toleranz nur aufgabenspezifisch und transparent.

| Fall | Sollverhalten |
|---|---|
| 2/4 statt 1/2 als Endbruch | needs_form; Kürzung verlangen |
| 1/2 statt 1/2 | correct |
| 1/0 | invalid_input |
| Multiple Choice | Mengenvergleich; Reihenfolge irrelevant, sofern nicht gefordert |
| Koordinaten | Komponenten und Reihenfolge prüfen |
| Einheit | Dimension und geforderte Einheit/Form prüfen |

Beispiele sind technische Testentwürfe, keine freigegebenen curricularen Aufgaben. Deutsches Dezimalkomma, Vorzeichen und zulässige Leerzeichen nach abgestimmtem Parservertrag. Keine pauschale Fließkommatoleranz. Unzulässige Eingaben dürfen nicht abstürzen. Keine XP-Abzüge bei Fehler oder Hilfe. Überspringen erst nach Musterlösung; nicht als gelöst zählen. Erstversuchserfolg und eigenständiges Lösen getrennt erfassen. *(Der frühere Vermerk „genaue Metrikdefinition noch offen“ ist seit 09.12.2026 überholt und nur noch historisch.)* **Verbindliche Wertungsregeln (DECISIONS.md D26, B05/B06; GDD.md Abschnitte 7.3 und 7.4):** `invalid_input` ist kein Lösungsversuch; `needs_form` wird getrennt erfasst und schließt den richtigen Erstversuch aus; `incorrect` ist ein Fehlversuch, auch bei Tippfehlern; schon Hinweis 1 schließt die Wertung als selbstständig richtigen Erstversuch aus. Getrennte Kennzahlen: „ohne Hinweis gelöst“ (auch nach Fehlversuch oder Formkorrektur) und als Teilmenge „richtiger Erstversuch“ (zusätzlich ohne Fehlversuch und Formkorrektur; vorherige leere oder ungültige Eingaben schließen ihn nicht aus); nur die Teilmenge zählt für Sterne. Im vorhandenen Missionskern heißen die Kennzahlen `solvedIndependently` und `solvedFirstAttempt` (DECISIONS.md D26). **Weiterhin vorläufig:** die Sternschwelle (N67, GDD.md Abschnitt 7.4) und das XP-Balancing (N-XP, GDD.md Abschnitt 8.1).

## Konkrete Umsetzung P2.2.1 (04.12.2026, `src/math/validation.ts`)
Prüfreihenfolge: (1) Eingabesyntax, (2) Definitionsbereich, (3) mathematischer Wert exakt (rationale Arithmetik, keine Fließkommarentoleranz), (4) geforderte Darstellungsform. Ergebniszustände: `correct`, `needs_form`, `incorrect`, `invalid_input`. Leereingaben und Syntaxfehler sind keine mathematischen Fehler.

**Parsergrenzen (dokumentiert):** Maximale Eingabelänge 40 Zeichen; keine inneren Leerzeichen; zulässige Zeichen nur Ziffern, Tastaturminus `-`, typografisches Minus `−`, Dezimalkomma `,`, Dezimalpunkt `.`, Bruchstrich `/`; Minus nur am Anfang von Zähler bzw. Nenner; Bruch mit genau einem `/`; Zähler/Nenner ganze Zahlen mit |Wert| ≤ 1 000 000 000, Nenner ≠ 0; Dezimalzahl mit genau einem Trennzeichen und 1–6 Nachkommastellen; ein Dezimalpunkt mit genau drei Nachkommastellen wird abgelehnt (möglicherweise Tausendertrennzeichen); keine Ausdrücke, keine wissenschaftliche Schreibweise, kein NaN/Infinity.

**Formregeln:** `integer` – Eingabe als ganze Zahl (Nenner 1); wertgleiche Bruch-/Dezimalformen erhalten needs_form mit passendem Hinweis. `fraction_reduced` – vollständig gekürzter Bruch oder ganze Zahl; ungekürzte Endbrüche erhalten die Rückmeldung „Richtig gerechnet – kürze vollständig!“; Dezimaleingaben bei Bruchforderung ebenfalls needs_form. `fraction_denominator` – geforderter Zielnenner (z. B. 20/30 statt 2/3); die ungekürzte Zielform ist ausdrücklich erforderlich und korrekt. `any` – alle wertgleichen Darstellungen sind korrekt. Negative Nenner werden für den Wertvergleich kanonisch normalisiert (1/-2 = -1/2), die Ursprungseingabe bleibt für die Formprüfung erhalten. Bei ganzzahligen Ergebnissen aus Bruchrechnung ist die ganze Zahl (oder n/1) die geforderte Form; bei Ergebnis null ist 0 korrekt, 0/n erfordert Kürzung.

**Eingabe im Aufgabenfenster (BR-E1, 19.12.2026):** Bruchaufgaben werden wie am Schultaschenrechner eingegeben. Ohne Bruchtaste übergibt das Fenster eine ganze Zahl (`0`, `1`, `-2`), mit Bruchtaste `Zähler/Nenner`; das Vorzeichen steht vor Zahl bzw. Bruch und wird als `-Zähler/Nenner` übergeben. Zähler und Nenner enthalten im Fenster nur Ziffern; der Parser nimmt ein Minus im Nenner weiterhin an (Formhinweis „positiver Nenner“). Eine unvollständige Vorlage ergibt `invalid_input` mit „Zähler fehlt.“ bzw. „Nenner fehlt.“.

**Verbindliche Referenzfälle (als Unit-Tests festgeschrieben, tests/unit/math-validation.test.ts):**
| Erwartung | Eingabe | Ergebnis |
|---|---|---|
| 1/2, Form gekürzter Bruch | 1/2 | correct |
| 1/2, Form gekürzter Bruch | 2/4 | needs_form („Richtig gerechnet – kürze vollständig!“) |
| 1/2, Form gekürzter Bruch | 1/0 | invalid_input |
| 1/2, Form gekürzter Bruch | 2/3 | incorrect |
| 1/2, Form gekürzter Bruch | 0,5 | needs_form |
| Wert 1/2 ohne Formzwang | 0,5 | correct |
| Zielnenner 30, erwartet 20/30 | 2/3 | needs_form |
| Zielnenner 30, erwartet 20/30 | 20/30 | correct |
| Zielnenner 30, erwartet 20/30 | 40/60 | needs_form |

## Nachbesserung P2.2.1.1 (04.12.2026, 0.4.1-prototype) – ersetzt die obigen Parser-/Formangaben, soweit abweichend
**Arithmetik:** intern BigInt, öffentlicher Typ `{n, d}` (JSON-Numbers). Kürzen vor Grenzprüfung; Grenzen am gekürzten Ergebnis: |n| ≤ 10^9, 1 ≤ d ≤ 10^9. Überschreitung → kontrollierter Fehler, nie ein gerundeter Wert.

**Parser:** Rohlänge ≤ 40 Zeichen (vor `trim()`); Dezimalzahl mit Komma **oder** Punkt gleichwertig, 1–6 Nachkommastellen, kein Tausenderpunkt; exakte Umwandlung per BigInt (`0,125` = 1/8), danach Kürzen und Grenzprüfung (`1000000000,0` und `1001,000000` gültig; 7 Nachkommastellen ungültig). Führende Nullen sind erlaubt (`007`, `0,50`), zählen zur Rohlänge, aber nicht zum Wert. Brüche: Zähler und Nenner |Wert| ≤ 10^9; Nenner 0 → `invalid_input`; Minus nur am Anfang von Zähler oder Nenner; Prüfreihenfolge Syntax → Definitionsbereich → Wert → Form.

**Formregeln** (Eingabeart und Nennervorzeichen bleiben erhalten):
| Form | Zulässig | `needs_form` bei wertgleicher Eingabe |
|---|---|---|
| `integer` | ganze Zahl (`5`, `-5`, `007`) | `5/1`, `10/2`, `5,0`, `5.0` |
| `fraction_reduced` | ganze Zahl oder Bruch mit positivem Nenner und ggT(|Zähler|; Nenner) = 1 (auch `5/1`, `0/1`) | `2/4`, `-2/-3`, `2/-3`, `0,5`, `0/5` |
| `fraction_denominator` (Ziel N) | Bruch mit ursprünglichem Nenner genau N | anderer Nenner, ganze Zahl, Dezimalzahl, negativer Nenner (`-20/-30`) |
| `any` | jede unterstützte wertgleiche Schreibweise | – |

**Referenzfälle (Auswahl, tests/unit/math-validation.test.ts):**
| Erwartung | Form | Eingabe | Ergebnis |
|---|---|---|---|
| 2/3 | fraction_reduced | `2/3` | correct |
| 2/3 | fraction_reduced | `-2/-3` | needs_form (positiven Nenner verwenden) |
| −2/3 | fraction_reduced | `2/-3` | needs_form |
| 2/3 | fraction_reduced | `4/6` | needs_form (kürzen) |
| 5 | integer | `10/2`, `5,0` | needs_form |
| 5 | fraction_reduced | `5`, `5/1` | correct |
| 1/2 | any | `0.500`, `0,500`, `1/2` | correct |
| 1/8 | any | `0,125`, `0.125` | correct |
| 20/30 (Ziel 30) | fraction_denominator | `20/30` | correct |
| 20/30 (Ziel 30) | fraction_denominator | `2/3`, `40/60` | needs_form |
| 1 (Ziel 1) | fraction_denominator | `1/1` | correct; `1` → needs_form |
| beliebig | – | 41 Zeichen, `1/0`, `1/2/3`, `1,5,5` | invalid_input |
Rückmeldungen bei `needs_form` beginnen mit „Richtig gerechnet“ und nennen die tatsächliche Abweichung.

## Single-Choice-Antworten (P2.2.2, `validateChoiceAnswer`)
Für Auswahlaufgaben (bisher nur M05-GRO-01) gilt ein eigener, absichtlich kleiner Validator:
`validateChoiceAnswer(answerId, choices, expectedChoiceId)`. Bewertet wird **ausschließlich die stabile
Antwort-ID**, niemals der Anzeigetext.

| Fall | Sollverhalten |
|---|---|
| ID der richtigen Antwortmöglichkeit | `correct` |
| ID einer anderen präsentierten Antwortmöglichkeit | `incorrect` |
| unbekannte ID (z. B. `E`, `a`, leer) | `invalid_input` |
| `choices` leer oder `expectedChoiceId` nicht enthalten | kontrollierter Fehler (Generator-/Datenfehler, keine Schülereingabe) |
| mehr als eine richtige Option | bereits im Generator ausgeschlossen (`choiceSet` wirft) |

`validateAnswer` gilt unverändert für `number` und `fraction`; ein Aufruf mit `single_choice` wirft einen Fehler
(Fehlbedienung, keine Schülereingabe). Es gibt keine Teiltreffer, keine Toleranzen und keine Freitextantworten.
Fingerprint und Reihenfolge: die Optionen werden deterministisch (Fisher-Yates mit dem Seed-Zufall) gemischt; die IDs
A–D entstehen **nach** der Mischung. Der Fingerprint enthält die Anzeigetexte in Präsentationsreihenfolge, nicht die
ID der richtigen Antwort.

## Exakte Antworten ohne Rundung (P2.2.2, Bezug O13)
Dieses Paket verwendet **ausschließlich exakte Antworten**:

> **Zielkonzept seit 09.12.2026 (D27/E-05j, E-06):** O13 ist konzeptionell entschieden. Rundungsaufgaben für natürliche Zahlen und Dezimalzahlen sind zulässig; die Rundungsstelle wird in der Aufgabe eindeutig angegeben, das gerundete Ergebnis wird **exakt** geprüft, eine allgemeine Fehlertoleranz gibt es nicht. Numerische Eingaben ohne Tausendergliederung bleiben zulässig (E-03e). Lösungsmengen werden künftig strukturiert eingegeben (Mengenklammern, Eingabefeld, ausdrückliche Auswahl der leeren Menge; E-05k). Technisch ist davon nichts umgesetzt (docs/spiel/REQUIREMENTS.md AF05, AF11, AF14). Der folgende Abschnitt beschreibt den Implementierungsstand.
- Alle Ergebnisse sind rationale Werte; Vergleiche laufen über die exakte rationale Arithmetik (kein Gleitkomma).
- Jedes erwartete Ergebnis ist als **endliche Dezimalzahl mit höchstens sechs Nachkommastellen** oder als ganze Zahl
  darstellbar und damit mit dem bestehenden Zahlenparser eingebbar (in allen 15 000 neuen Instanzen geprüft).
- Es gibt **keine** Antworttoleranz und **kein** Rundungssystem. Ein allgemeines Rundungs- und Toleranzsystem bleibt
  zurückgestellt (O13); Aufgaben mit erforderlicher Rundung werden in diesem Paket nicht erzeugt.
- Formforderung je Aufgabe: ganzzahlige Ergebnisse `integer` (Dezimal- oder Brucheingabe wertgleich → `needs_form`),
  Ergebnisse mit Nachkommastellen `any` (jede wertgleiche Darstellung, z. B. `0,75` oder `3/4` bei `answerType
  number` nur als Dezimalzahl, da der Parser für `number` keine Bruchstrich-Eingabe zulässt).

## Geometrie-Generatoren (P2.2.3, 05.12.2026)
Die Antworten der neun Geometrie-Familien sind exakte Zahlen (`number`, `integer` bzw. `any`, keine Rundung, kein Toleranzsystem). Neue Validierungslogik ist nicht erforderlich; die Parser- und Formregeln aus P2.2.1/P2.2.2 gelten unverändert (Dezimalkomma, `integer` bei ganzzahligen Ergebnissen).

**Prüfstrategie der Generatoren (`tests/unit/math-generators-geo.test.ts`, `geoChecks.ts`, `geoReference.ts`):** je Familie und Stufe 1 000 Instanzen (27 000 insgesamt), jeweils:
1. Referenzwert **aus der Abbildung** berechnet (Polygonfläche per Gaußscher Trapezformel, Umfang aus den Randstrecken, gesuchte Strecke, Summe der Netzflächen, Kantenmaße des Schrägbilds) und exakt mit `expected` verglichen – nicht mit der Generatorformel;
2. jede Gleichungskette der Musterlösung und der Hinweise mit einem eigenen Größenauswerter geprüft (Größenart, Hochstellung der Einheit, Wert; Formelzeichen nur am Kettenanfang);
3. Texthygiene (kein Backslash im Klartext, kein Schrägstrich-Bruch, kein ASCII-Minus, keine Indizes im Klartext, Hinweise verraten das Ergebnis nicht);
4. Figurdaten (`pruefeEbeneFigur`, `pruefeNetz`) und SVG-Struktur (`pruefeSvg`: wohlgeformt, keine Skripte/externen Ressourcen, gültige viewBox, Titel, Beschreibung und `role="img"`, rechte Winkel nur als 90°-Bogen mit Punkt auf der Winkelhalbierenden, gesuchte Größen nur als „= ?“ und nicht in der Beschreibung genannt, Beschriftungen innerhalb der viewBox und überlappungsfrei);
5. Parser über `validateAnswer`: die richtige Antwort (Maßzahl mit Dezimalkomma) wird akzeptiert; Faktor 10, Faktor 1/10 und +1 werden nicht akzeptiert;
6. Determinismus (gleicher Seed → gleiche Aufgabe), JSON-Rundlauf der Aufgabe, Fingerprint.

**Flächeneinheiten:** alle 49 Paare der sieben Einheiten gegen die unabhängige Tabelle `REF_AREA_UNITS` (mm² = 1, cm² = 100, dm² = 10 000, m² = 10^6, a = 10^8, ha = 10^10, km² = 10^12); Grenzfälle 1 000 mm² = 1/10^9 km², 1 mm² = 1/10 000 dm²; nicht darstellbare Ergebnisse (Grenze 10^9) werfen kontrolliert; Umrechnung zwischen verschiedenen Größenarten wird abgelehnt; bestehende Umrechnungen unverändert.

**Gegenproben (12):** die Prüfungen schlagen bei bewusst falschen Daten an: Flächenfaktor 10 statt 100; Umfang mit Zerlegungslinie; Dreieck ohne ½; falsche Höhenzuordnung; Trapez mit nur einer parallelen Seite; halbe statt ganzer Diagonale; Aussparung addiert statt subtrahiert; vergessene Quaderfläche; ungültiges Netz; falscher Maßwert in der Abbildung; fehlerhafte Winkelmarkierung (Punkt verschoben bzw. quadratische Markierung); gesuchte Seite mit Wert im Bild.

**Variantenhäufigkeit:** je Familie und Stufe sind die Varianten annähernd gleich verteilt (Beispiel M06-GEO-06 Stufe 2: `netz-quader` 346, `netz-wuerfel` 336, `quader-dezimal` 318 von 1 000). Verschiedene Fingerprints je Familie und Stufe: 154 bis 941 von 1 000 (Stufen mit kleinem Parameterraum wiederholen Aufgaben; das ist akzeptiert, solange kein Spielstandssystem Wiederholungen ausschließt). Ausgabe der Zahlen: `GMA_VERBOSE=1 npx vitest run tests/unit/math-generators-geo.test.ts`.

**Grenzen:** Die Prüfungen sind automatisiert und arbeiten auf Datenebene. Sie ersetzen weder die unabhängige Prüfung (GPT-6.2 Sol / Codex) noch die fachliche Abnahme (Game Director). Die sprachliche Angemessenheit der Texte und der Abgleich mit den amtlichen Quellen sind nicht automatisch prüfbar.

## Terme und Termumformungen (P2.2.4 Teil A, 05.12.2026)
- **Termwerte (M06-ALG-01):** exakt rational über `rational.ts`; negative Einsetzwerte erscheinen in Lösungsketten geklammert. Ganzzahlige Ergebnisse fordern `integer` (wertgleiche Dezimal-/Brucheingabe → `needs_form`), Dezimalergebnisse `any`. Kein Rundung, keine Toleranz.
- **Wertetabellen:** `tabelle`-Abbildung mit genau einer gesuchten Zelle; jede angegebene Zelle ist aus denselben Parametern nachrechenbar; keine doppelten Einsetzwerte; die gesuchte Zeile nennt keine verräterischen Zusatzwerte.
- **Termumformungen (M06-ALG-02):** ausschließlich Single Choice; bewertet wird die stabile Antwort-ID (`validateChoiceAnswer`), nie der Anzeigetext. Äquivalenzprüfung strukturell über die Normalform a·x + b – gleiche Einzeltermwerte begründen keine Äquivalenz (Gegenprobe festgeschrieben); ein einziges Gegenbeispiel widerlegt eine „für alle x“-Aussage. Ablenker werden vor der Mischung per Normalformfilter auf Eindeutigkeit geprüft (keine äquivalenten Doppelantworten).
- **Antwortmöglichkeiten mit Formel:** `AnswerChoice.formula` (KaTeX, optional) ist reine Darstellung und geht – anders als früher nur der Anzeigetext – in den Fingerprint ein, sobald vorhanden; ohne Formel bleibt der Hash unverändert (kein pauschales Null-Feld). Renderer-Vertrag für P2.3 in `src/math/types.ts` dokumentiert.
- **Unabhängige Referenz:** `tests/unit/algReference.ts` mit eigener BigInt-Arithmetik und eigenem Ausdruckauswerter; prüft Erwartungswerte aus den Aufgabenparametern, alle Lösungsgleichungsketten und die Wahrheit jeder Antwortbehauptung.

## Gleichungen (P2.2.4 Teil B, 05.12.2026)
- **Exakte Lösung:** (c − b) : a über BigInt-Referenz; a ≠ 0 wird erzwungen (keine Division durch null, keine Koeffizienten null, keine unendlich vielen Lösungen).
- **Grundmengenprüfung:** ℕ ohne null, ℤ, ℚ an der kanonischen Rational-Darstellung; gehört die rechnerische Lösung nicht zu G, ist L = ∅ (Single Choice mit genau einer richtigen Option). Wert-Aufgaben verlangen Mitgliedschaft; die Konsistenzprüfung meldet fälschlich leere und fälschlich nicht-leere Mengen.
- **Lösungsstrategie:** Umformungsstrich nur bei x + b = c und a · x = c, stets mit der schulüblichen Umkehroperation (| − b bzw. | + |b|, | : a), dieselbe zulässige Operation auf beiden Seiten; a·x + b = c nur rückwärts. Jede Musterlösung enthält Probe an der ursprünglichen Gleichung, Grundmengenentscheidung (∈/∉), Lösungsmenge und Antwortsatz bei Sachaufgaben.
- **Antwortvertrag:** eindeutige Lösungen als Wert über die bestehenden Typen number (`integer`, `any`) und fraction (`fraction_reduced`; ungekürzte Eingabe → `needs_form`); Renderer zeigt „L = { Eingabefeld }“ aus `params.loesungsmenge` = 'wert'. Keine neuen Antworttypen, kein Mengen- oder Gleichungsparser.

## Antwortvertrag der Proportionalitäts-Familien (P2.2.5 Teil A, 06.12.2026)
Kein neuer Antworttyp und kein neuer Parser; verwendet werden ausschließlich `number` und `single_choice`.

- **`number` mit `requiredForm: 'any'`**, wenn das Ergebnis ein Geldbetrag in € ist (dann sind `10,5` und `10,50` gleichwertig) oder wenn es nicht ganzzahlig ist.
- **`number` mit `requiredForm: 'integer'`**, wenn das Ergebnis eine ganze Zahl ohne Geldbezug ist (z. B. `x = 35`, `300 Gewinne`, `4 kg`, `k = 3`).
- **Einheit:** Die Einheit steht im Aufgabentext („Gib das Ergebnis in … an.“), nicht in der Eingabe. Der Antwortsatz der Musterlösung nennt Wert und Einheit
  („Das Ergebnis lautet 28,80 €.“); Geldbeträge erscheinen dort immer mit zwei Nachkommastellen.
- **`single_choice`:** Bewertung ausschließlich über die stabile Antwort-ID (`validateChoiceAnswer`); `expected` enthält den 0-basierten Index der richtigen
  Option, `requiredForm` ist `any`, `targetDenominator` ist `null`. Als richtig gilt genau eine Option; die übrigen sind fachlich falsch, nicht nur anders formuliert.
  Bei Verhältnisgleichungen werden die Optionen als KaTeX-Brüche gezeigt; ihre Lösungen für x sind paarweise verschieden (im Generator geprüft).
- **Keine Antwortmöglichkeit ist eine wertgleiche Umformung einer anderen:** Bei Zuordnungsvorschriften unterscheiden sich die Vorschriften strukturell,
  bei Faktorangaben unterscheiden sich die Zahlenwerte, bei Verhältnisgleichungen die Lösungen für x.
- **Keine Eingabe von Einheiten, Prozentzeichen oder Formeln**; keine Toleranzen, keine Rundung. Ergebnisse sind stets exakt rationale Werte und als endliche
  Dezimalzahl mit höchstens sechs Nachkommastellen darstellbar (für alle 6000 Instanzen geprüft).

## Antwortvertrag der Prozentrechnung (P2.2.5 Teil B, 06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype)
M06-PROP-03 nutzt ausschließlich die vorhandenen Antworttypen `number` und `single_choice`; es gibt **keinen neuen Antworttyp und keinen neuen Parser**.

| Gesuchte Größe | `answerType` | `expected` | `requiredForm` | Eingabebeispiele |
|---|---|---|---|---|
| Prozentwert PW | number | exakter Betrag (€, l, kg, Anzahl) | `any` (€) bzw. `integer` (Anzahl, Liter) | `36`, `36,00` (€); `48` (Anzahl) |
| Grundwert GW | number | exakter Betrag | `any` (€) bzw. `integer` | `320`, `320,00` (€); `60` (Personen) |
| Prozentsatz p | number | **Prozentzahlenwert** (ganze Zahl) | `integer` | `15` (nicht `0,15`, nicht `15 %`) |
| Größe benennen | single_choice | Index der richtigen Option | `any` | Auswahl `A`–`C` |

- **Prozentnotation:** Der Antwortvertrag legt den Prozentzahlenwert fest (15 bei vorgegebenem Prozentzeichen). Das Prozentzeichen steht im Aufgabentext und im Antwortsatz, nicht in der Eingabe; die Eingabe `15` wird als `correct` bewertet, `0,15` als `incorrect`.
- **Exaktheit:** Alle Werte sind exakte Brüche (`Rational`). Geldbeträge sind centgenau (`expected · 100` ganzzahlig), diskrete Anzahlen und Prozentzahlen ganzzahlig; der öffentliche Validator `validateAnswer` erhält dieselben Werte und `requiredForm` wie im Spiel.
- **Grenzen:** Grundwert immer positiv (keine Division durch null); 0 % und 100 % kommen als Ergebnis nicht vor, weil die Generatoren Prozentsätze aus 5–85 % (bzw. 10–75 % in Stufe 1) ziehen; ein Prozentsatz von 0 oder 100 wird damit nicht abgefragt. Prozentsätze mit Dezimalkomma (z. B. 22,5 % wie im amtlichen Beispiel) sind bewusst ausgeschlossen, weil sie ohne Rundung nicht exakt als ganzzahliger Prozentzahlenwert darstellbar wären.
- **Prozentstreifen:** Die Abbildung ist kein Antwortkanal. Bei gesuchtem Prozentsatz ist die Darstellung schematisch (gleiche Breiten, sichtbarer Hinweis „nicht maßstäblich“); ein maßstäblicher Streifen mit gesuchtem Abschnitt ohne Prozentangabe wird von `pruefeProzentstreifenFigur` als lösungsverratend abgelehnt.

## Strukturierte Eingaben des Grundwissenskatalogs (GK-1, 22.12.2026)
Geprüft wird mit `validateTaskAnswer`; Rohformat und Regeln:

| `answerType` | Rohformat | Regel |
|---|---|---|
| `mixed` | `[-]Ganze\|Zähler\|Nenner` oder `[-]Zähler/Nenner` | Erst der Wert, dann die Form. Das Vorzeichen gilt für die gesamte Zahl (−2 3/4 = −11/4). Wertgleich, aber unechter Bruch, Bruchanteil ≥ 1 oder nicht gekürzt → `needs_form`. |
| `solution_set` | Zahl oder `{}` | `{}` ist die leere Menge; sonst exakter Vergleich mit dem einzigen Element. |
| `grid` | `x\|y;x\|y` | Alle Punkte müssen stimmen, die Reihenfolge ist ohne Bedeutung; falsche Anzahl → `invalid_input`. |
| `number`, `pair`, `interval`, `solution_set`, `fields` | Zahlen je Feld | Nur ganze Zahlen und Dezimalzahlen; der Hinweis am Antwortfeld nennt das vorab, ein Bruch → `invalid_input` mit derselben Angabe (CR-M3). |
| `fields` | `a;b;c` | Richtig nur, wenn alle Felder stimmen; ein leeres oder unlesbares Feld → `invalid_input`. |
| `order` | `B,A,C` | Richtig ist jede in `eingabe.zulaessig` hinterlegte Reihenfolge. |
| `number` mit `eingabe.art = 'bereich'` | Zahl | Schätzen: richtig von `min` bis `max`, Grenzen eingeschlossen. |
| `number` mit `eingabe.art = 'gegenbeispiel'` | Zahl | Richtig ist jede Zahl der Grundmenge, für die beide Terme verschiedene Werte haben (exakt nachgerechnet). |

## Begründungen mit Lücken und erweitertes Gegenbeispiel (LA-2, 23.12.2026)
| `answerType` | Rohformat | Regel |
|---|---|---|
| `gaps` | `B,A,D` (Kennung des Bausteins je Lücke, in der Reihenfolge der Lücken) | Richtig ist jede in `eingabe.zulaessig` hinterlegte vollständige Belegung. Eine leere Lücke oder ein doppelt gesetzter Baustein → `invalid_input`. |
| `number` mit `eingabe.art = 'gegenbeispiel'` und `mehrAls` | Zahl | Zusätzlich muss die Zahl größer als `mehrAls` sein, damit sie die Voraussetzung der Behauptung erfüllt. |

Gibt es mehrere schlüssige Belegungen, stehen alle in `zulaessig`; der Aufgabentext weist darauf hin (AK4). Die Musterlösung zeigt die ganze Begründung.

## Anzahlen und gemessene Größen beim Schätzen (QM-E1, 28.12.2026)
Jede Schätzaufgabe gibt in ihren Daten an, ob eine **Anzahl** (Personen, Fahrzeuge, Schritte …) oder eine **gemessene Größe** (Länge, Masse, Zeitdauer …) gesucht ist. Der Aufgabentext wird dafür nie ausgewertet.

| Gesucht | Eingabe | Ergebnis |
|---|---|---|
| Anzahl, Bereich enthält 750 | 750 oder 750,0 | correct |
| Anzahl | 750,5 | needs_form mit Hinweis auf eine ganze Zahl |
| Größe | Dezimalzahl im Bereich | correct |

Eingaben werden nicht gerundet. Der Bereich folgt aus den Annahmen in Hinweis und Musterlösung (QM-E2). Tests: `tests/unit/eingabepruefung.test.ts`, `tests/unit/qualitaet-gen56.test.ts`.

**Denkanstöße (QM-E6):** `src/math/rueckmeldung.ts` ergänzt bei `incorrect` einen Text je Aufgabenfamilie und bei eindeutig erkennbaren Fehlern eine genauere Meldung. Das Prüfergebnis bleibt unverändert.
