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

Beispiele sind technische Testentwürfe, keine freigegebenen curricularen Aufgaben. Deutsches Dezimalkomma, Vorzeichen und zulässige Leerzeichen nach abgestimmtem Parservertrag. Keine pauschale Fließkommatoleranz. Unzulässige Eingaben dürfen nicht abstürzen. Keine XP-Abzüge bei Fehler oder Hilfe. Überspringen erst nach Musterlösung; nicht als gelöst zählen. Erstversuchserfolg und eigenständiges Lösen getrennt erfassen; genaue Metrikdefinition noch offen.

## Konkrete Umsetzung P2.2.1 (04.12.2026, `src/math/validation.ts`)
Prüfreihenfolge: (1) Eingabesyntax, (2) Definitionsbereich, (3) mathematischer Wert exakt (rationale Arithmetik, keine Fließkommarentoleranz), (4) geforderte Darstellungsform. Ergebniszustände: `correct`, `needs_form`, `incorrect`, `invalid_input`. Leereingaben und Syntaxfehler sind keine mathematischen Fehler.

**Parsergrenzen (dokumentiert):** Maximale Eingabelänge 40 Zeichen; keine inneren Leerzeichen; zulässige Zeichen nur Ziffern, Tastaturminus `-`, typografisches Minus `−`, Dezimalkomma `,`, Dezimalpunkt `.`, Bruchstrich `/`; Minus nur am Anfang von Zähler bzw. Nenner; Bruch mit genau einem `/`; Zähler/Nenner ganze Zahlen mit |Wert| ≤ 1 000 000 000, Nenner ≠ 0; Dezimalzahl mit genau einem Trennzeichen und 1–6 Nachkommastellen; ein Dezimalpunkt mit genau drei Nachkommastellen wird abgelehnt (möglicherweise Tausendertrennzeichen); keine Ausdrücke, keine wissenschaftliche Schreibweise, kein NaN/Infinity.

**Formregeln:** `integer` – Eingabe als ganze Zahl (Nenner 1); wertgleiche Bruch-/Dezimalformen erhalten needs_form mit passendem Hinweis. `fraction_reduced` – vollständig gekürzter Bruch oder ganze Zahl; ungekürzte Endbrüche erhalten die Rückmeldung „Richtig gerechnet – kürze vollständig!“; Dezimaleingaben bei Bruchforderung ebenfalls needs_form. `fraction_denominator` – geforderter Zielnenner (z. B. 20/30 statt 2/3); die ungekürzte Zielform ist ausdrücklich erforderlich und korrekt. `any` – alle wertgleichen Darstellungen sind korrekt. Negative Nenner werden für den Wertvergleich kanonisch normalisiert (1/-2 = -1/2), die Ursprungseingabe bleibt für die Formprüfung erhalten. Bei ganzzahligen Ergebnissen aus Bruchrechnung ist die ganze Zahl (oder n/1) die geforderte Form; bei Ergebnis null ist 0 korrekt, 0/n erfordert Kürzung.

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
