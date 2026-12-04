# Aufgabengeneratoren
Status: Schnittstellenentwurf; fachliche Familien und Parameterbereiche noch nicht freigegeben.

Generatoren sind deterministisch testbare, von Phaser unabhängige Funktionen. Pro Thema Grundlagen, Anwendung, Vernetzung. Kein Laufzeit-KI-Aufruf. Aufgaben innerhalb einer Mission nicht identisch; über Missionen hinweg Wiederholung möglich.

## Vorgeschlagener Vertrag
Input: generatorId, topicId, level (1–3), profile, seed. Output: stabile Aufgaben-ID bzw. Fingerprint, Parameter, Aufgabentext, optionale KaTeX-/SVG-Darstellung, Antworttyp, erwartete Antwort und Formregeln, Taschenrechnerkennzeichnung, gestufte Hinweise, optionale Zwischenschritte, Musterlösung. Fingerprint aus kanonisierten Aufgabenparametern, nicht bloß Zufalls-ID. Bei erschöpftem Aufgabenraum kein Endlosloop; Konfigurationsfehler melden bzw. geprüfte Alternative nutzen.

Antworttypen: Single Choice, Multiple Choice, Zahl, Bruch, Wahr/Falsch, strukturierte Koordinaten und Einheiten. Keine freie komplexe Formel oder Handschrift. Generator prüft Definitionsbereich, Eindeutigkeit, plausible Distraktoren und Übereinstimmung von Frage, Antwort, Diagramm und Musterlösung.

## Vorlage je Familie
ID; Quelle/Seite; Profil; Niveau; Aufgabenmuster; Parametergrenzen; Ausschlüsse; Antwortschema; Normalisierung; Hinweise; Musterlösung; Fingerprint; Grenzfälle; Referenztests; Review; Freigabe.

## Adaptivität
Neue Themen starten auf Grundlagen. Globale XP und Themenleistung berücksichtigen, bei Fehlern vorübergehend absenken. Genaue Schwellen, Beobachtungsfenster und Aufstiegskriterien offen. Schwierigkeit während Mission verborgen; Sterne im Buch. Keine detaillierte Schwächengewichtung oder Wiederholungsplanung.

## Status P2.2.1 (04.12.2026): Basisengine und erste fünf Familien implementiert
Implementiert und automatisch geprüft (15 000 Instanzen, unabhängige BigInt-Referenz), **zur unabhängigen technischen Prüfung (Codex) und fachlichen Abnahme (Game Director) bereit – nicht freigegeben**:

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (verifiziert) | Status |
|---|---|---|---|---|---|
| M05-INT-01 | RS-M5-LB2 | 5 | Addition und Subtraktion ganzer Zahlen | LehrplanPLUS RS 5 LB2; Grundlegende Inhalte 5 (23.04.2025) S. 13–14 | implementiert |
| M05-INT-02 | RS-M5-LB2 | 5 | Multiplikation und Division ganzer Zahlen | ebenda, S. 15 | implementiert |
| M05-INT-03 | RS-M5-LB2 | 5 | Verbundene Rechenoperationen | ebenda, S. 3 und 13–15 | implementiert |
| M06-FRAC-01 | RS-M6-LB1 | 6 | Kürzen und Erweitern von Brüchen | LehrplanPLUS RS 6 LB1; Grundlegende Inhalte 6 (19.04.2024) S. 3 | implementiert |
| M06-FRAC-02 | RS-M6-LB1 | 6 | Addition und Subtraktion von Brüchen | ebenda, S. 3–4 | implementiert |

Geplant (noch nicht implementiert): M05-GRO-01 bis M05-GRO-05, M05-GEO-01 bis M05-GEO-03, M06-GEO-01 bis M06-GEO-06, M06-ALG-01 bis M06-ALG-03, M06-PROP-01 bis M06-PROP-03 (insgesamt 20 weitere Familien; siehe Entwicklungsauftrag P2.2, Abschnitt 6).

### Umgesetzter Vertrag (src/math/types.ts, `MathTask`)
Generator-ID; Themen-ID; Jahrgangsstufe; Profilzuordnung („alle“); Schwierigkeitsstufe 1–3; Seed; stabiler kanonischer Fingerprint (16 Hex, aus Generator/Variante/Stufe/Parametern/Antwortform, seedunabhängig); kanonische mathematische Parameter (`params`, JSON-kompatibel); Aufgabenvariante; Aufgabentext und optionale KaTeX-Formel getrennt; Antworttyp (`number`, `fraction`); erwarteter Wert (exakt rational, kanonisch); geforderte Darstellungsform (`integer`, `fraction_reduced`, `fraction_denominator`, `any`); Zielnenner; Taschenrechnerkennzeichnung (alle Aufgaben dieses Pakets: „Ohne Taschenrechner“); zwei gestufte Hinweise; vollständige dynamische Musterlösung (Rechenschritte mit Text und Formel getrennt, alle Gleichungsketten mathematisch geprüft).

### Parameterbereiche und Varianten je Familie
**M05-INT-01** – Stufe 1: zwei Operanden −20…20, Operation +/−, alle vier Vorzeichenkombinationen, null zugelassen. Stufe 2: Sachkontexte (Temperatur, Höhe, Kontostand als Punktekonto ohne Geldmechanik, Zahlengerade), Startwert −40…40, Änderung ±1…55 (Beträge ≤ 100), Antwort mit Einheit und Antwortsatz. Stufe 3: 3–4 Operanden −20…20, schrittweise Lösung von links nach rechts.
**M05-INT-02** – Stufe 1: Faktoren/Divisoren/Quotienten −12…12, Divisor ≠ 0, null als Faktor und Dividend, Division rückwärts konstruiert. Stufe 2: Sachkontexte gleichmäßige Temperaturänderung (Division, Stunden 2–8; Multiplikation, Stunden 2–6; |Gesamt| ≤ 100). Stufe 3: Kette aus zwei Operationen (· und :), alle Zwischenergebnisse ganzzahlig.
**M05-INT-03** – Stufe 1: a ± b·c (b, c ≠ 0), Punkt vor Strich. Stufe 2: mehrschrittige Sachaufgabe (Kisten/Flaschen). Stufe 3: 3–4 Operationen mit Klammern und negativen Zahlen (drei Muster, u. a. Klammer mit Produkt und Division; Divisoren > 1, Divisionen ganzzahlig).
**M06-FRAC-01** – Stufe 1: vollständig kürzen (Ausgangsnenner 2–20, Kürzungsfaktor 2–5) oder erweitern mit Faktor 2–5. Stufe 2: erweitern auf Zielnenner ≤ 120 (Vielfaches des gekürzten Nenners). Stufe 3: vollständig kürzen und anschließend auf Zielnenner ≤ 120 erweitern. Formregel: Kürzungsaufgaben verlangen den vollständig gekürzten Endbruch (`fraction_reduced`); Erweiterungsaufgaben verlangen ausdrücklich die ungekürzte Zielform (`fraction_denominator`).
**M06-FRAC-02** – Stufe 1: gleichnamige Brüche (Nenner 2–20). Stufe 2: ungleichnamige Brüche oder Sachkontext Wanderstrecke; kgN ≤ 120. Stufe 3: drei Brüche mit drei verschiedenen Nennern, kgN ≤ 120. Konstruierte Sonderfälle: ganzzahlige Ergebnisse, Ergebnis null, negative Ergebnisse, unechte Brüche; Endbruch stets vollständig gekürzt (`fraction_reduced`); Zähler = Nenner wird ausgeschlossen.

### Mathematische Referenzfälle
Die Beispiele aus dem Entwicklungsauftrag ((−8)+13=5, 7−(−4)=11, (−9)−6=−15, (−17)−(−9)+14−8=−2, (−7)·6=−42, (−48):(−6)=8, 0:(−7)=0, (−8)·(−6):(−4)=−12, 5+3·4=17, 18−[3·(−4)+5]=25, 4·12−7=41, 12/18=2/3, 2/3→Nenner 15 = 10/15, 12/18→Nenner 30 = 20/30, 2/7+3/7=5/7, 3/4+1/6=11/12, 1/3+1/4=7/12, 5/6−1/4+1/3=11/12) sind als unabhängige Referenztests festgeschrieben (tests/unit/mathReference.ts, tests/unit/math-generators.test.ts).

### Testergebnisse
299 Unit-Tests bestanden (davon 59 neue Mathematik-Tests); 15 000 Generatorinstanzen geprüft; Details in TESTING.md. Browser-Tests in der Sandbox nicht ausführbar (fehlende Systembibliotheken), GitHub-CI ausstehend.

## Nachbesserung P2.2.1.1 (04.12.2026, 0.4.1-prototype)
**Aufgabenvertrag:** `prompt` = Anweisung bzw. Sachkontext; `promptFormula` = mathematischer Ausdruck (KaTeX mit senkrechtem Bruchstrich) oder `null` (Sachaufgaben, Abbildungsaufgaben); `figure` = deklarative Abbildung oder `null`. Der Ausdruck steht nur einmal (kein Klartext-Duplikat); sichtbare Texte enthalten keine Schrägstrich-Brüche und kein ASCII-Minus vor Zahlen.

**Fingerprint:** kanonisches JSON (sortierte Schlüssel) über `prompt`, `promptFormula`, `figure`, `answerType`, `requiredForm`, `targetDenominator`; unabhängig von Seed, Generator-ID, Stufe, Variante, Parametern, Hinweisen und Lösung; keine symbolische Äquivalenz (3 + 5 ≠ 5 + 3).

**Neue Variante M06-FRAC-01 Stufe 2 „Bruchteile erkennen und kürzen“** (`bruchteil-kuerzen`, ca. 48 %): `figure = { kind: 'teilflaechen-raster', zeilen, spalten, gefaerbt }`; Teilflächen zeilenweise ab 0, `gefaerbt` = die ersten n Nummern; zeilen · spalten = Ausgangsnenner d ∈ {4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20}; 2 ≤ n < d, ggT(n; d) > 1; Antwortform `fraction_reduced`. Kein Renderer in diesem Paket (P2.3/Geometrie).

**Geltende Grenzen (Ergänzung):** FRAC-02 nie Zähler = Nenner (alle Stufen, Fallbacks); FRAC-01 Stufe 3 Ausgangsbruch ≠ Zielform (Zielnenner nie Vielfaches des Ausgangsnenners); INT-02 Stufe 3 keine Nullfaktoren, keine ±1-Divisoren, ganzzahlige Zwischenergebnisse, mindestens ein negativer Operand; INT-03 Stufe 3 Klammerwerte ≠ 0; FRAC-02 Stufe 2 Varianten liefern tatsächlich die benannten Ergebnisse (null, negativ, ganzzahlig, Standard).

**Hinweise:** Hinweis 1 nennt die Methode, Hinweis 2 wendet sie auf die Aufgabenzahlen an; INT-01 richtet sich nach der zuerst auszuführenden Rechnung; INT-02 unterscheidet Nullfälle; keine pauschale Regel „Minus und Minus ergibt Plus“ ohne Kontext.

**Musterlösungen:** `simplifySteps` (Null → „= 0“; Nenner teilt Zähler → Division; ggT > 1 → Kürzungsfaktor; ggT = 1 → „bereits vollständig gekürzt“ mit belegtem ggT).

**Tests:** 341 Unit-Tests, 15 000 Instanzen, 10 Mutationen (siehe TESTING.md). Nicht fachlich abgenommen.
