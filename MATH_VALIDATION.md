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
