# Aufgabengeneratoren
Status: Generatorvertrag und Beschreibung der Generatorfamilien (150 in allen vier Welten). Die Aufgaben aller Familien sind fachlich freigegeben (97 mit FF-F4, 32 mit GK-F1, 8 mit LA-F1, 13 mit BU-F1; Änderungen aus QM-1 mit QM-F1); danach geänderte Aufgaben in `M05-GW-08`, `M06-GW-08` und `M06-GW-17` erneut mit CR-F1; Kompetenzen und Aufträge haben einen eigenen Stand, siehe `README.md`, „Prüfstand“. Die Statusabschnitte unten geben den Stand ihres Datums wieder.

> **Geltung:** Gültig sind der Generatorvertrag, die Vorlage je Familie, Determinismus, Fingerprint, gestufte Hinweise (zwei Hinweise, dann Musterlösung; D26) und die Familienbeschreibungen als Implementierungsstand. Stufen werden je Lehrkraft durch Sterne freigeschaltet (N12, N68); das Feld `profile` hat immer den Wert „alle“ (N23). **Begriff:** Die Stufen 1–3 einer Generatorfamilie (`level`) heißen „Generatorniveau“; sie sind nicht dasselbe wie die drei Schwierigkeitsstufen einer Lehrkraft nach N37. In den Familienbeschreibungen unten bezeichnen „Stufe“ und „Schwierigkeitsstufe“ das Generatorniveau; der Wortlaut bleibt als Implementierungsnachweis unverändert.

> **Schwierigkeitsstufen (E-01, umgesetzt über die Auftragsrezepte):** Hybridmodell: Generatorniveaus bleiben technische Eigenschaften der Familien, die didaktischen Schwierigkeitsstufen werden durch lehrkraftbezogene Aufgabenpools bzw. Rezeptdaten definiert; eine Mission filtert nach Familie, Generatorniveau und optionaler Variante filtern (E-01a), ohne Filter bleibt das bisherige Verhalten. Vorrang vor den Familienbeschreibungen unten haben außerdem: Rundungsaufgaben mit eindeutiger Rundungsstelle und exakter Prüfung (E-05j, abweichend von T64), Deziliter, Zentiliter, Jahr und das Zeichen ℓ (E-04, E-03f; der Monat bleibt ausgeschlossen), kein sichtbares „umgekehrt proportional“ in Aufgabe, Antwortoptionen, Hinweisen und Musterlösungen (E-10, Q11), Notation nach `docs/mathe/MATH_STYLE_GUIDE.md` (Abschnitt D27) und die Qualitätsbefunde Q01–Q18 mit den Akzeptanzkriterien AK1–AK8 in `docs/spiel/REQUIREMENTS.md`. Der Implementierungsstand der Familien ist unverändert.

Generatoren sind deterministisch testbare, von Phaser unabhängige Funktionen. Pro Thema Grundlagen, Anwendung, Vernetzung. Kein Laufzeit-KI-Aufruf. Aufgaben innerhalb einer Mission nicht identisch; über Missionen hinweg Wiederholung möglich.

## Vorgeschlagener Vertrag
Input: generatorId, topicId, level (1–3), profile, seed. Output: stabile Aufgaben-ID bzw. Fingerprint, Parameter, Aufgabentext, optionale KaTeX-/SVG-Darstellung, Antworttyp, erwartete Antwort und Formregeln, Taschenrechnerkennzeichnung, gestufte Hinweise, optionale Zwischenschritte, Musterlösung. Fingerprint aus kanonisierten Aufgabenparametern, nicht bloß Zufalls-ID. Bei erschöpftem Aufgabenraum kein Endlosloop; Konfigurationsfehler melden bzw. geprüfte Alternative nutzen.

Antworttypen: Single Choice, Multiple Choice, Zahl, Bruch, Wahr/Falsch, strukturierte Koordinaten und Einheiten. Keine freie komplexe Formel oder Handschrift. Generator prüft Definitionsbereich, Eindeutigkeit, plausible Distraktoren und Übereinstimmung von Frage, Antwort, Diagramm und Musterlösung.

## Vorlage je Familie
ID; Quelle/Seite; Profil; Niveau; Aufgabenmuster; Parametergrenzen; Ausschlüsse; Antwortschema; Normalisierung; Hinweise; Musterlösung; Fingerprint; Grenzfälle; Referenztests; Review; Freigabe.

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
Generator-ID; Themen-ID; Jahrgangsstufe; Profilzuordnung („alle“); Schwierigkeitsstufe 1–3; Seed; stabiler kanonischer Fingerprint (16 Hex-Zeichen) **ausschließlich aus dem präsentierten Aufgabeninhalt** – `prompt`, `promptFormula`, `figure`, `answerType`, `requiredForm`, `targetDenominator`, `choices` (Anzeigetexte der Antwortmöglichkeiten in Präsentationsreihenfolge); unabhängig von Seed, Generator-ID, Stufe, interner Variantenbezeichnung, Hinweisen, Musterlösung und von der ID der richtigen Antwort (maßgeblich ist T51, ergänzt durch T57 und T63); kanonische mathematische Parameter (`params`, JSON-kompatibel); Aufgabenvariante; Aufgabentext und optionale KaTeX-Formel getrennt; Antworttyp (`number`, `fraction`); erwarteter Wert (exakt rational, kanonisch); geforderte Darstellungsform (`integer`, `fraction_reduced`, `fraction_denominator`, `any`); Zielnenner; Taschenrechnerkennzeichnung (alle Aufgaben dieses Pakets: „Ohne Taschenrechner“); zwei gestufte Hinweise; vollständige dynamische Musterlösung (Rechenschritte mit Text und Formel getrennt, alle Gleichungsketten mathematisch geprüft).

### Parameterbereiche und Varianten je Familie
**M05-INT-01** – Stufe 1: zwei Operanden −20…20, Operation +/−, alle vier Vorzeichenkombinationen, null zugelassen; zwei natürliche Zahlen nur als Differenz mit nichtpositivem Ergebnis (AN-E2). Stufe 2: Sachkontexte Temperatur (−18…16 °C), Tauchboot (−95…−4 m), Girokonto (−90…90 €), Zahlengerade (−50…50); Änderung mindestens 3 im Betrag, Start oder Ergebnis negativ, Antwort mit Einheit und Antwortsatz. Stufe 3: 3–4 Operanden −20…20, schrittweise Lösung von links nach rechts.
**M05-INT-02** – Stufe 1: Beträge der Faktoren/Divisoren/Quotienten 2…12, mindestens eine Zahl negativ, null als Faktor oder Dividend in etwa jeder 20. Aufgabe, Division rückwärts konstruiert (AN-E2). Stufe 2: gleichmäßige Abnahme (Kühlraum, Tauchboot, Vereinskonto) über 3–9 Zeiteinheiten, Division oder Multiplikation, Ergebnis immer negativ. Stufe 3: Kette aus zwei Operationen (· und :), alle Zwischenergebnisse ganzzahlig.
**M05-INT-03** – Stufe 1: a ± b·c (b, c ≠ 0), Punkt vor Strich. Stufe 2: mehrschrittige Sachaufgabe Start + n₁ · a − n₂ · b (`sachkontext-quiz`, `sachkontext-konto`) mit negativen Start- und Ergebniswerten (AN-E2). Stufe 3: 3–4 Operationen mit Klammern und negativen Zahlen (drei Muster, u. a. Klammer mit Produkt und Division; Divisoren > 1, Divisionen ganzzahlig).
**M06-FRAC-01** – Stufe 1: vollständig kürzen (Ausgangsnenner 2–20, Kürzungsfaktor 2–5) oder erweitern mit Faktor 2–5. Stufe 2: erweitern auf Zielnenner ≤ 120 (Vielfaches des gekürzten Nenners, Erweiterungsfaktor ≤ 12, AN-E3). Stufe 3: vollständig kürzen und anschließend auf Zielnenner ≤ 120 erweitern (Faktor ≤ 12). Formregel: Kürzungsaufgaben verlangen den vollständig gekürzten Endbruch (`fraction_reduced`); Erweiterungsaufgaben verlangen ausdrücklich die ungekürzte Zielform (`fraction_denominator`).
**M06-FRAC-02** – Stufe 1: gleichnamige Brüche (Nenner 3–16). Stufe 2: ungleichnamige Brüche oder Sachkontext Wanderstrecke; kgN ≤ 60. Stufe 3: drei Brüche mit drei verschiedenen Nennern, kgN ≤ 60 (AN-E3). Konstruierte Sonderfälle: ganzzahlige Ergebnisse (etwa 10 %), Ergebnis null (etwa 5 %), negative Ergebnisse, unechte Brüche; Endbruch stets vollständig gekürzt (`fraction_reduced`); Zähler = Nenner wird ausgeschlossen.

### Mathematische Referenzfälle
Die Beispiele aus dem Entwicklungsauftrag ((−8)+13=5, 7−(−4)=11, (−9)−6=−15, (−17)−(−9)+14−8=−2, (−7)·6=−42, (−48):(−6)=8, 0:(−7)=0, (−8)·(−6):(−4)=−12, 5+3·4=17, 18−[3·(−4)+5]=25, 4·12−7=41, 12/18=2/3, 2/3→Nenner 15 = 10/15, 12/18→Nenner 30 = 20/30, 2/7+3/7=5/7, 3/4+1/6=11/12, 1/3+1/4=7/12, 5/6−1/4+1/3=11/12) sind als unabhängige Referenztests festgeschrieben (tests/unit/mathReference.ts, tests/unit/math-generators.test.ts).

### Testergebnisse
299 Unit-Tests bestanden (davon 59 neue Mathematik-Tests); 15 000 Generatorinstanzen geprüft; Details in TESTING.md. Browser-Tests in der Sandbox nicht ausführbar (fehlende Systembibliotheken), GitHub-CI ausstehend.

## Nachbesserung P2.2.1.1 (04.12.2026, 0.4.1-prototype)
**Aufgabenvertrag:** `prompt` = Anweisung bzw. Sachkontext; `promptFormula` = mathematischer Ausdruck (KaTeX mit waagrechtem Bruchstrich; Korrektur N08, D27) oder `null` (Sachaufgaben, Abbildungsaufgaben); `figure` = deklarative Abbildung oder `null`. Der Ausdruck steht nur einmal (kein Klartext-Duplikat); sichtbare Texte enthalten keine Schrägstrich-Brüche und kein ASCII-Minus vor Zahlen.

**Fingerprint:** kanonisches JSON (sortierte Schlüssel) über `prompt`, `promptFormula`, `figure`, `answerType`, `requiredForm`, `targetDenominator`; unabhängig von Seed, Generator-ID, Stufe, Variante, Parametern, Hinweisen und Lösung; keine symbolische Äquivalenz (3 + 5 ≠ 5 + 3).

**Neue Variante M06-FRAC-01 Stufe 2 „Bruchteile erkennen und kürzen“** (`bruchteil-kuerzen`, ca. 48 %): `figure = { kind: 'teilflaechen-raster', zeilen, spalten, gefaerbt }`; Teilflächen zeilenweise ab 0, `gefaerbt` = die ersten n Nummern; zeilen · spalten = Ausgangsnenner d ∈ {4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20}; 2 ≤ n < d, ggT(n; d) > 1; Antwortform `fraction_reduced`. Kein Renderer in diesem Paket (P2.3/Geometrie).

**Geltende Grenzen (Ergänzung):** FRAC-02 nie Zähler = Nenner (alle Stufen, Fallbacks); FRAC-01 Stufe 3 Ausgangsbruch ≠ Zielform (Zielnenner nie Vielfaches des Ausgangsnenners); INT-02 Stufe 3 keine Nullfaktoren, keine ±1-Divisoren, ganzzahlige Zwischenergebnisse, mindestens ein negativer Operand; INT-03 Stufe 3 Klammerwerte ≠ 0; FRAC-02 Stufe 2 Varianten liefern tatsächlich die benannten Ergebnisse (null, negativ, ganzzahlig, Standard).

**Hinweise:** Hinweis 1 nennt die Methode, Hinweis 2 wendet sie auf die Aufgabenzahlen an; INT-01 richtet sich nach der zuerst auszuführenden Rechnung; INT-02 unterscheidet Nullfälle; keine pauschale Regel „Minus und Minus ergibt Plus“ ohne Kontext.

**Musterlösungen:** `simplifySteps` (Null → „= 0“; Nenner teilt Zähler → Division; ggT > 1 → Kürzungsfaktor; ggT = 1 → „bereits vollständig gekürzt“ mit belegtem ggT).

**Tests:** 341 Unit-Tests, 15 000 Instanzen, 10 Mutationen (siehe TESTING.md). Nicht fachlich abgenommen.

## Status P2.2.2 (04.12.2026): fünf Familien zum Lernbereich 4 „Größen“ (Jahrgangsstufe 5)
Implementiert und automatisch geprüft (15 000 neue Instanzen, unabhängige Referenz mit eigener Einheitentabelle),
**zur unabhängigen technischen Prüfung (Codex) und fachlichen Abnahme (Game Director) bereit – nicht freigegeben**.
Themen-ID für alle fünf Familien: **RS-M5-LB4**, Profil „alle“, Jahrgangsstufe 5, Taschenrechner „Ohne Taschenrechner“.

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (verifiziert) | Status |
|---|---|---|---|---|---|
| M05-GRO-01 | RS-M5-LB4 | 5 | Größenvorstellungen und Einheiten (Single Choice) | LehrplanPLUS RS 5 LB4; Grundlegende Inhalte 5 (23.04.2025) S. 6 | implementiert |
| M05-GRO-02 | RS-M5-LB4 | 5 | Einheitenumrechnungen | ebenda, S. 6–7 | implementiert |
| M05-GRO-03 | RS-M5-LB4 | 5 | Rechnen mit Größen | ebenda, S. 6–7 | implementiert |
| M05-GRO-04 | RS-M5-LB4 | 5 | Maßstab | ebenda, S. 6–7 (Maßstab 1 : 25 000; 4 : 1) | implementiert |
| M05-GRO-05 | RS-M5-LB4 | 5 | Dreisatz | ebenda, S. 6–7; Zeichenkatalog S. 3 (≙ „entspricht“) | implementiert |

### Varianten und Parameterbereiche je Familie
- **M05-GRO-01** – Stufe 1: `einheit-waehlen` (passende Maßeinheit zu einer Alltagssituation; vier Einheitenzeichen,
  Ablenker zuerst aus derselben Größenart, AN-E4) und `masszahl-einheit` (dieselbe Größe in einer anderen Einheit;
  vier Maßzahlen mit der neuen Maßeinheit). Stufe 2: `plausibel-geld`, `plausibel-masse`, `plausibel-laenge`, `plausibel-zeit`,
  `plausibel-hohlmass` (je zwei Alltagsszenarien, vier Angaben derselben Einheit in unterschiedlichen
  Zehnerpotenzen). Stufe 3: `groesste` und `kleinste` (vier Angaben derselben Größenart in verschiedenen Einheiten
  mit exakt verschiedenen Werten). Immer vier Antwortmöglichkeiten, IDs A–D nach Präsentationsreihenfolge.
- **M05-GRO-02** – Stufe 1: `umrechnung-kleinere-einheit` und `umrechnung-groessere-einheit` (ganzzahlige Werte,
  ganzzahlige Ergebnisse, beide Richtungen; Faktoren 10, 24, 60, 100, 1000). Stufe 2: `kommaschreibweise` (eine Seite
  endliche Dezimalzahl, andere Seite ganzzahlig) und `alltagsbruch` (1/2, 1/4, 3/4, 1/5 … mit Nenner 2, 4 oder 5).
  Stufe 3: `gemischte-einheiten` (z. B. 2 h 35 min → min) und `sachkontext` (fünf Alltagsszenarien). Alle fünf
  Größenarten (Geld, Masse, Länge, Zeit, Hohlmaß) treten auf; die Zieleinheit ist stets vorgegeben, die Antwort ist
  eine Maßzahl.
- **M05-GRO-03** – Stufe 1: `summe`, `differenz`, `vielfaches` (Faktor 3–8), `teilung` (Divisor 3–9, Dividend
  rückwärts konstruiert) in derselben Einheit; €, t, kg, km, m, dm, cm, hℓ, ℓ in Kommaschreibweise, g, mg, mm, mℓ und
  Zeiten ganzzahlig, keine Cent-Beträge (AN-E4). Stufe 2: `verschiedene-einheiten` und `sachaufgabe`
  (Umrechnung in eine gemeinsame Einheit, Kommaschreibweise, alltagstaugliche Einheitenpaare). Stufe 3:
  `mehrschrittig` (Anzahl · Masse je Stück + Verpackung) und `tabelle` (deklarative Tabelle mit zwei bis drei
  Posten). Nur gleichartige Größen, stets positive Ergebnisse, kein Divisor null.
- **M05-GRO-04** – Stufe 1: `wirkliche-laenge` und `zeichnungslaenge` (Maßstäbe 1 : 10 bis 1 : 100, beide Längen in
  cm). Stufe 2: `massstab-bestimmen` (gesuchte Zahl der Form „1 : ?“, beide Einheiten vorher in cm), `karte`
  (cm → km) und `modell` (cm → m). Stufe 3: `karte-mehrschrittig` (zwei Teilstücke, cm → km) und `vergroesserung`
  (Maßstab 2 : 1 bis 10 : 1, Bildlänge so begrenzt, dass höchstens 3 cm Wirklichkeit entstehen, Antwort in mm).
- **M05-GRO-05** – Stufe 1: `vervielfachen` und `teilen` (Wert für eine Einheit ganzzahlig, alle Zwischenwerte
  ganzzahlig, gesuchte Anzahl ungleich der gegebenen). Stufe 2: `dreisatz-geld`, `dreisatz-masse`, `dreisatz-laenge`, `dreisatz-zeit`, `dreisatz-hohlmass`
  (Wert für eine Einheit mit einer oder zwei Nachkommastellen, beide Richtungen). Stufe 3: `dreisatz-einheiten`
  (Dreisatz plus Umrechnung g → kg) und `dreisatz-tabelle` (zwei Tabellenzeilen zur Kontrolle, Hochrechnung,
  Umrechnung, Plausibilitätskontrolle).

### Erweiterungen des Aufgabenvertrags (nur so weit erforderlich)
- **Antworttyp `single_choice`** zusätzlich zu `number` und `fraction`. Nur M05-GRO-01 nutzt ihn; die numerischen
  Antworttypen und ihre Formregeln bleiben unverändert.
- **`choices`**: Antwortmöglichkeiten in Präsentationsreihenfolge (`{ id, text }`, IDs A–D) oder `null`.
  **`expectedChoiceId`**: stabile ID der richtigen Antwortmöglichkeit oder `null`. Bei `single_choice` enthält
  `expected` den 0-basierten Index der richtigen Option (ganze Zahl); `requiredForm` ist dann `any` und
  `targetDenominator` ist `null`. Der Index ist redundant zu `expectedChoiceId` und wird in den Tests gegengeprüft.
- **`figure`** kennt zusätzlich `{ kind: 'tabelle', spalten, zeilen }` (reine Textzellen, kein Renderer).
- **`answerType`/`requiredForm`** je Aufgabe: ganzzahlige Ergebnisse der Größen-Familien fordern `integer`,
  Ergebnisse mit Nachkommastellen `any` (keine Formforderung, exakter Wertvergleich).
- **Fingerprint** enthält zusätzlich `choices` (nur die Anzeigetexte in Präsentationsreihenfolge); die ID der
  richtigen Antwort und die interne Reihenfolge der Optionen vor der Mischung gehen nicht ein (T63).

### Grenzen und ausgeschlossene Inhalte
- *Implementierungsstand; Zielkonzept seit D27: Deziliter, Zentiliter, Jahr und Rundungsaufgaben gehören zum Zielumfang (E-04, E-05j), Monat weiterhin nicht.*
- Keine Deziliter/Zentiliter (amtlich vorhanden, projektseitig ausgeschlossen, T62), keine Jahres-/Monatsrechnungen,
  keine Flächen- oder Volumenmaßstäbe, keine indirekte Proportionalität, keine Prozentrechnung, keine
  Quotientengleichung als Lösungsweg, keine maßstabsgetreuen Zeichenaufgaben (keine UI, T65).
- Keine Rundung und keine Toleranz: alle Ergebnisse sind exakt und als endliche Dezimalzahl (höchstens sechs
  Nachkommastellen) darstellbar; geprüft für alle 15 000 Instanzen (T64).
- Keine zufallsabhängigen unbegrenzten Schleifen: alle Auswahlschritte sind begrenzt (`rand.pick` auf vorbereiteten
  Listen, `shuffle` statt Ziehen ohne Zurücklegen).

### Testergebnisse
383 Unit-Tests bestanden (39 neue Größen-Tests, davon 15 Generatorprüfungen mit je 1000 Instanzen); insgesamt 30 000
Generatorinstanzen (15 000 aus P2.2.1 und 15 000 neue); Details in TESTING.md.

## Korrekturrunde P2.2.2.1 (04.12.2026, 0.5.1-prototype): Qualitätskriterien und Zugriff auf Zieleinheiten
Vier verbindliche Qualitätskriterien für alle künftigen Sachaufgabengeneratoren:
1. **Mathematische Korrektheit** (Text, Formel, Parameter und Ergebnis stimmen überein).
2. **Fachliche Eindeutigkeit** (gesuchte Größe, Proportionalität bzw. Voraussetzungen stehen im Text; genau eine richtige Antwort).
3. **Alltagsrealismus** (Gegenstand und Größe passen zusammen; Wertebereiche je Sachkontext; keine zufällige Kombination von Gegenstand und Zahl).
4. **Didaktischer Mehrwert** (höhere Stufen verlangen zusätzliche mathematische Anforderungen, nicht nur längere Texte oder größere Zahlen).

**Zieleinheit für P2.3 (Renderer):** Die Einheit der erwarteten Antwort steht strukturiert in `task.params`: zuerst `ziel`, sonst `nach`, sonst `einheit` (erster vorhandener Schlüssel). Aufgaben der Maßstabsbestimmung (`massstab-bestimmen`, `massstab-vergroesserung`) haben keine Einheit; ihre Antwortform steht in `params.antwortform` (`'1:?'` oder `'?:1'`, die erwartete Zahl steht in `task.expected`). Kein Parsen von Aufgabentexten oder KaTeX-Formeln. GRO-04 Stufe 3 enthält die neue Variante `massstab-vergroesserung` (Beispiel: 3 cm Original, 12 cm Zeichnung → Antwort 4, vollständig 4 : 1).

**Fingerprint:** Der Schlüssel `choices: null` änderte einmalig die Fingerprints aller bisherigen numerischen Aufgaben (DECISIONS.md T73); keine Migration.

## Korrekturrunde P2.2.2.2 (04.12.2026, 0.5.2-prototype): Hinweisregeln nach Review 6197936882
- **Hinweise verraten keine Antwort:** GRO-01-Hinweis 2 listet die Antwortoptionen nicht auf (die richtige Antwort stand dort stets an erster Stelle, unabhängig von der gemischten Anzeigereihenfolge). Hinweise führen nur mit Vergleichsgrößen und Denkstrategien zur Lösung.
- **Einheitenkorrekte Gleichungen auch in Hinweisen:** Umrechnungen in Hinweistexten führen die Einheit mit, z. B. `350 m = (350 : 1000) km = 0,35 km`; eine Maßzahlrechnung (`350 : 1000 = 0,35`) wird nie einer Größe gleichgesetzt. Siehe docs/mathe/MATH_STYLE_GUIDE.md.

## Status P2.2.3 (05.12.2026, 0.6.0-prototype; korrigiert in 0.6.1-prototype, P2.2.3.1): neun Familien zu Geometrie mit SVG-Abbildungen
Implementiert und automatisch geprüft (27 000 Instanzen, unabhängige Referenz aus der Abbildung), **zur unabhängigen technischen Prüfung (GPT-6.2 Sol / Codex) und fachlichen Abnahme (Game Director) bereit – nicht freigegeben.** Profil „alle“, Taschenrechner „Ohne Taschenrechner“, je drei Stufen. Beispielvorschau: `docs/abnahme/P2.2.3-geometrie-vorschau.html` (27 Beispielaufgaben mit Seed `beispiel-<ID>-L<n>` und 11 Spezialbeispiele `spezial-<name>-<i>`).

| Generator-ID | Themen-ID | Jg. | Familie | Varianten (Stufe 1 / 2 / 3) |
|---|---|---|---|---|
| M05-GEO-01 | RS-M5-LB5 | 5 | Umfang | `quadrat-umfang`, `rechteck-umfang` / `quadrat-seite-gesucht`, `rechteck-seite-gesucht`, `vieleck-umfang` / `l-form-umfang`, `l-form-zerlegt`, `zaun-einheiten` |
| M05-GEO-02 | RS-M5-LB5 | 5 | Flächeninhalt Rechteck und Quadrat | `quadrat-flaeche`, `rechteck-flaeche` / `rechteck-seite-gesucht`, `sachaufgabe-flaeche`, `seite-vervielfacht` / `einheiten-gemischt`, `sachaufgabe-fliesen`, `umrechnung-flaeche` |
| M05-GEO-03 | RS-M5-LB5 | 5 | Zusammengesetzte Figuren und Flächeneinheiten | `einheiten-einfach`, `quadrate-zaehlen` / `l-form`, `mehrstufig-einheiten` / `aussparung`, `ergaenzung`, `sachaufgabe-grundstueck` |
| M06-GEO-01 | RS-M6-LB3 | 6 | Dreieck | `flaeche-rechtwinklig`, `flaeche-spitzwinklig` / `grundseite-gesucht`, `hoehe-gesucht`, `sachaufgabe` / `angaben-auswaehlen`, `einheiten-umrechnung`, `hoehe-ausserhalb` |
| M06-GEO-02 | RS-M6-LB3 | 6 | Parallelogramm | `flaeche-a`, `flaeche-b` / `hoehe-gesucht`, `sachaufgabe`, `seite-gesucht` / `einheiten-umrechnung`, `seiten-hoehen-auswahl`, `zweites-paar` |
| M06-GEO-03 | RS-M6-LB3 | 6 | Trapez | `flaeche-rechtwinklig`, `flaeche-trapez` / `hoehe-gesucht`, `sachaufgabe`, `seite-gesucht` / `einheiten-umrechnung`, `seite-aus-beziehung`, `umkehr-mit-einheiten` |
| M06-GEO-04 | RS-M6-LB3 | 6 | Drachenviereck und Raute | `flaeche-drachenviereck`, `flaeche-raute` / `diagonale-gesucht`, `relevante-groessen`, `sachaufgabe` / `sachaufgabe-einheiten`, `teilstrecken-drachenviereck`, `teilstrecken-raute` |
| M06-GEO-05 | RS-M6-LB3 | 6 | Zusammengesetzte Flächen | `rechteck-dreieck`, `rechteck-parallelogramm` / `parallelogramm-dreieck`, `rechteck-trapez`, `teilmass-erschliessen` / `aussparung-dreieck`, `drei-teilfiguren`, `giebelwand-einheiten` |
| M06-GEO-06 | RS-M6-LB3 | 6 | Oberflächeninhalt Würfel und Quader | `quader-schraegbild`, `wuerfel-schraegbild` / `netz-quader`, `netz-wuerfel`, `quader-dezimal` / `karton-sachaufgabe`, `quader-netz-einheiten`, `wuerfel-umrechnung` |

(Die Variantennamen sind die Werte von `task.variant`; je Stufe werden die Varianten annähernd gleichverteilt gezogen.)

### Formeln
u = 2 · (a + b), u = 4 · a; A = a · b, A = a · a; A = ½ · g · h (Dreieck); A = a · h_a bzw. A = b · h_b (Parallelogramm); A = ½ · (a + c) · h (Trapez); A = ½ · e · f (Drachenviereck, Raute); Summe bzw. Differenz der Teilflächen; O = 6 · a · a (Würfel), O = 2 · (a · b + a · c + b · c) (Quader). Alle Rechenwerte sind exakt rational; Ergebnisse sind ganze Zahlen oder endliche Dezimalzahlen (`integer` bzw. `any`).

### Zieleinheit und Datenvertrag
- Die Zieleinheit der Antwort steht in `task.params.ziel` (Einheitenzeichen, z. B. `cm²`, `m²`, `a`, `cm`). Zählaufgaben ohne Einheit (Fliesen in M05-GEO-02, Stufe 3) haben `ziel: null`. Der Aufgabentext nennt die Einheit im Dativ („in Quadratzentimetern (cm²)“).
- `task.figure` ist eine JSON-kompatible, renderer-unabhängige Beschreibung: `ebene-figur` (Punkte mit Koordinaten, Flächen mit Rolle `figur`/`teil`/`aussparung`, Strecken der Art `hoehe`/`diagonale`/`hilfslinie`/`verlaengerung`, Maße, rechte Winkel, Raster, optional Netz) oder `schraegbild` (Körper, Kanten, Winkel 45°, Verkürzung ½). Koordinaten dienen nur der Darstellung (Gleitkomma auf sechs Stellen), nicht der Rechnung. Der Fingerprint enthält die Figur.
- Bestehende Aufgaben (P2.2.1/P2.2.2) und ihre Figuren (`teilflaechen-raster`, `tabelle`) bleiben unverändert.

### Renderer
`renderFigure(figur, { id })` aus `src/geometry/svgRenderer.ts` liefert `{ svg, titel, beschreibung, viewBox, beschriftungen }` oder `null` (für Figuren, die dieser Renderer nicht zeichnet). Der Renderer ist nicht Teil des Spiels und des Produktionsbuilds; das Aufgabenoverlay (P2.3) bindet ihn später ein.

### Grenzen und ausgeschlossene Inhalte
Keine Kreise, Winkelberechnung, Satz des Pythagoras, Volumen, Mantel- oder Teiloberflächen, keine Zeichen-/Konstruktionsaufgaben, keine Prozentrechnung, keine Terme mit Variablen; Netze nur der Familie „Gürtel-4“ (DECISIONS.md T82). Bei Würfel und Quader wird nie das Volumen verlangt.

### Testergebnisse
474 Unit-Tests bestanden (55 + 2 neue); 27 Kombinationen (9 Familien × 3 Stufen) × 1 000 Instanzen; Details in TESTING.md und docs/mathe/MATH_VALIDATION.md.

## Status P2.2.4 Teil A (05.12.2026): zwei Familien zu Termen und Termumformungen (Jahrgangsstufe 6)

Implementiert und automatisch geprüft (6 000 neue Instanzen, unabhängige BigInt-Referenz mit eigenem Ausdruckauswerter), **zur unabhängigen technischen Prüfung (Codex) und fachlichen Abnahme (Game Director) bereit – nicht freigegeben.** Themen-ID **RS-M6-LB5**, Profil „alle“, Jahrgangsstufe 6, Taschenrechner „Ohne Taschenrechner“. Abnahmebeispiele: `docs/abnahme/P2.2.4-terme-gleichungen.md` (6 reguläre + 7 Spezialbeispiele aus dem tatsächlichen Code). Teil B (Gleichungen, M06-ALG-03) ist auf demselben Branch in 0.7.0-prototype umgesetzt und dort dokumentiert; P2.2.4 ist damit **vollständig implementiert, aber weiterhin nicht unabhängig geprüft und nicht freigegeben** (historischer Stand; P2.2.4 ist inzwischen abgeschlossen, gemergt und deployed).

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (verifiziert) | Status |
|---|---|---|---|---|---|
| M06-ALG-01 | RS-M6-LB5 | 6 | Terme und Termwerte | Fachlehrplan RS 6 LB 5 (05.12.2026 tatsächlich abgerufen; PDFs der Grundlege­enden Inhalte/Zeichenkatalog nicht heruntergeladen) | implementiert |
| M06-ALG-02 | RS-M6-LB5 | 6 | Termumformungen und Termäquivalenz (Single Choice) | ebenda | implementiert |

### Varianten und Parameterbereiche
- **M06-ALG-01** – Stufe 1: `termwert-natuerlich` (T(x) = a·x + b, a 2…9, b 2–15, x 2–9), `termwert-ganzzahl` (x −9…−1, b ≠ 0, negative Einsetzwerte geklammert), `term-zuordnung` (sprachliche Beschreibung → vier Terme, a ≠ b). Stufe 2: `termwert-klammer` (f·(x ± c) + b, Klammer zuerst, x negativ), `termwert-dezimal` (Dezimalkoeffizient 0,5…4,5 in Halben, Ergebnis „any“), `sachkontext-kino/-schwimmbad/-fahrrad` (Grundpreis + Stückpreis · Anzahl, Stückpreis 3,50 € bis 9,50 €, Punkt vor Strich). Stufe 3: `wertetabelle` (Tabelle mit genau einer gesuchten Zelle, x 0–12 ohne Doppelungen), `darstellungswechsel` (Sachtext → Term → Tabelle), `termwert-mehrfach` (Klammer + zwei Produkte), `geometrie-zusammenhang` (Rechteckumfang u(x) = 2·(x + c) + 2·f).
- **M06-ALG-02** – ausschließlich Single Choice mit vier Optionen (Anzeigetext + KaTeX-Formel), genau einer richtigen, deterministisch gemischt. Stufe 1: `zusammenfassen`, `rechengesetze-kommutativ-addition/-multiplikation/-assoziativ-addition` (wahre Gesetzesaussage unter drei falschen), `aequivalenz-einfach`. Stufe 2: `ausmultiplizieren`, `ausklammern` (Distributivgesetz beide Richtungen), `summanden-umformen`. Stufe 3: `rechengesetze-kombinieren`, `gegenbeispiel` (zwei verschiedene lineare Terme, konstruiert mit ganzzahliger Gleichstelle; vier Aussagen zu zwei konkreten Belegungen, genau eine gültiges Gegenbeispiel mit verschiedenen Termwerten), `fehler-erkennen` (Schülerbehauptung ist nachweisbar falsch, per Test geprüft).

### Interne Termdarstellung und Datenvertrag
- **Strukturierte Linearform** (`src/math/generators/linTerm.ts`): { a, b } exakt rational; Addition, Subtraktion, Skalierung, Termwert – exakt über `rational.ts`. **Keine** allgemeine Algebraengine, kein `eval`, kein `new Function`. Termäquivalenz wird strukturell über die Normalform geprüft, nie über einzelne Termwerte; ein Gegenbeispiel (ein einziger abweichender Termwert) widerlegt eine Äquivalenzbehauptung.
- **`AnswerChoice.formula`** (optional, rückwärtskompatibel): optionale KaTeX-Formel einer Antwortmöglichkeit; bewertet wird weiterhin ausschließlich `id`. **Renderer-Vertrag für P2.3** (dokumentiert in `src/math/types.ts`): ist `formula` vorhanden, rendert das Aufgabenoverlay die KaTeX-Formel (statt/zusêtzlich zum Klartext); `text` ist dann Klartextfassung, kein HTML.
- **Fingerprint:** Die mathematische Formel einer Antwortmöglichkeit geht genau dann in den Hash ein, wenn sie vorhanden ist; es gibt kein pauschales neues Null-Feld. **Alle bisherigen Fingerprints sind unverändert** (Regressionstest mit 12 Basis-Seeds gegenüber main 337ba5d).
- **Wertetabellen** folgen dem bestehenden `tabelle`-Vertrag: genau eine gesuchte Zelle („?“), keine doppelten Einsetzwerte, alle angegebenen Zellen aus denselben Parametern rekonstruierbar (Referenzprüfung), gesuchte Zeile enthält keine verräterischen Angaben.
- **Formregeln:** ganzzahlige Termwerte verlangen `integer` (Dezimal- oder Brucheingabe gleicher Wert → `needs_form`), Dezimalwerte `any`; kein Rundung, keine Toleranz. Antworttypen `number` und `single_choice`.

### Grenzen und ausgeschlossene Inhalte
Keine Gleichungen, keine Lösungsmengen, keine Variablenisolierung (Teil B), keine Bruchterme mit Variablen, keine nichtlinearen Terme, keine freie Termeingabe, keine Inhalte späterer Jahrgangsstufen, keine negativen Ziel-Differenzen beim Gegenbeispiel. Ablenker stammen aus begrenzten Kandidatenlisten mit Normalformfilter (keine äquivalenten Doppelantworten, keine unbegrenzten Zufallsschleifen).

### Testergebnisse (Teil A)
514 Unit-Tests bestanden (20 neue in `tests/unit/math-generators-alg.test.ts`, unabhängige Referenz `tests/unit/algReference.ts` mit eigener BigInt-Arithmetik und eigenem Ausdrucksauswerter); 2 × 3 × 1 000 = 6 000 neue Generatorinstanzen (insgesamt 36 000); sieben Gegenproben (Vorzeichenfehler, falsches Ausmultiplizieren, falscher Tabellenwert, äquivalente Doppelantworten, unzulässige Äquivalenzbehauptung, falsche Antwortposition, wahre Schülerbehauptung würde erkannt). `npm ci`, `npm run check`, `git diff --check` erfolgreich. Details in TESTING.md und docs/mathe/MATH_VALIDATION.md.

## Status P2.2.4 Teil B (05.12.2026, 0.7.1-prototype nach Review 6204278006): M06-ALG-03 – Gleichungen und Sachaufgaben

Implementiert und automatisch geprüft (3 000 neue Instanzen, unabhängige BigInt-Referenz), **zur unabhängigen technischen Prüfung (Codex) und fachlichen Abnahme (Game Director) bereit – nicht freigegeben.** Damit sind **22 Generatorfamilien** registriert. Abnahmebeispiele: `docs/abnahme/P2.2.4-terme-gleichungen.md` (ergänzt um drei reguläre Gleichungsaufgaben und Spezialbeispiele).

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (verifiziert) | Status |
|---|---|---|---|---|---|
| M06-ALG-03 | RS-M6-LB5 | 6 | Gleichungen und Sachaufgaben | Fachlehrplan RS 6 LB 5 (05.12.2026 abgerufen); ISB-Übersicht „Gleichungen“ (l311733) Landingpage abgerufen, PDF nicht heruntergeladen | implementiert |

### Varianten, Parametergrenzen und Abgrenzung der Gleichungsformen
- **Stufe 1:** `loesen-addition` (x + b = c, b ≠ 0, x 2–12 bzw. −9–9, G ∈ {ℕ, ℤ, ℚ}, Lösung immer in G) und `loesen-multiplikation` (a · x = c, a 2–9 ≠ 0). Ganzzahlige Lösungen, Umformungsstrich, Probe, L = {…}; Antworttyp number mit `integer`.
- **Stufe 2:** `loesen-dezimal` (Additions- oder Multiplikationsform mit Dezimalwerten und negativen Koeffizienten/Lösungen, G = ℚ, Antwort number `any`), `loesen-bruch` (a ∈ {3, 7, 9}, c teilerfremd zu a, echte Bruchlösung wie 1/3, Antworttyp fraction mit `fraction_reduced`), `grundmengenpruefung` (rechnerische Lösung ∈ oder ∉ G: halbe Zahl über ℤ, null oder negativ über ℕ, dazu zulässige Fälle über ℕ/ℤ; **immer Single Choice** mit `L = ∅` und drei einelementigen Mengen (stets zwei Werte aus G und einer außerhalb; bei leerer Lösungsmenge ist die rechnerische Lösung der Wert außerhalb und zwei Werte aus G erfüllen die Gleichung nicht); Hinweis 2 nennt den rechnerischen Wert nicht).
- **Stufe 3:** `zahlraetsel` („Das a-fache einer Zahl, vermehrt/vermindert um b, ergibt c“; a 2–5, b 2–9, natürliche Lösung) und `sachaufgabe-ticket/-kiste/-fass` (n · x + b = c, n 3–6; Eintrittskarten mit Gesamtpreis einschließlich Gebühr, gleich schwere Teile, vollständig gefüllte gleich große Eimer). Beide ausschließlich **rückwärts** gelöst (letzte Operation zuerst umkehren, dann : n) **ohne** formale Äquivalenzumformungen; Probe, Grundmengenentscheidung, Lösungsmenge, Antwortsatz mit Bewertung im Sachzusammenhang.
- **Abgrenzung (verbindlich):** Formale Äquivalenzumformungen nur bei x + b = c und a · x = c (a ≠ 0); keine Strichumformung bei a·x + b = c, keine Variablen auf beiden Seiten, keine Bruchgleichungen mit Variablen im Nenner, keine quadratischen Gleichungen, Ungleichungen, Intervalle oder Gleichungssysteme, keine Gleichungen mit unendlich vielen Lösungen, keine Koeffizienten null.

### Grundmengen, Lösungsmengen und Antwortvertrag
- ℕ = {1, 2, 3, …} **ohne** null (ℕ₀ wird nicht verwendet); ℤ enthält die null; ℚ alle rationalen Zahlen. Mitgliedschaft exakt an der kanonischen Rational-Darstellung geprüft (Referenz BigInt). Die Familie enthält sowohl zulässige (alle `loesen-*`, numerische Eingabe) als auch unzulässige rechnerische Lösungen; die Grundmengenprüfungs-Variante `grundmengenpruefung` ist unabhängig vom Ergebnis stets Single Choice (`L = ∅` oder `L = {x}`).
- Strukturierte Metadaten: `params.grundmenge` ('N'|'Z'|'Q'), `params.loesungsmenge` ('wert': Renderer zeigt „L = { Eingabefeld }“, der Schüler gibt nur den Wert ein; 'leer': Single Choice mit „L = ∅“). Keine neuen Antworttypen, kein Mengenparser, kein Gleichungsparser.
- Bei eindeutigen Lösungen gelten die bestehenden Antworttypen number (`integer`/`any`) und fraction (`fraction_reduced`); Musterlösungen enthalten Lösungsweg, Probe an der ursprünglichen Gleichung, Grundmengenentscheidung, Lösungsmenge und (bei Sachaufgaben) Antwortsatz. Umformungsstrich und ⇔-Klartextzeichen wie im docs/mathe/MATH_STYLE_GUIDE.md beschrieben.

### Testergebnisse (Teil B)
524 Unit-Tests bestanden (10 neue in `tests/unit/math-generators-alg-b.test.ts`); 3 × 1 000 = 3 000 neue Generatorinstanzen (insgesamt 66 000); fünf Gegenproben (Division durch null, Lösung außerhalb der Grundmenge, fälschlich leere Lösungsmenge, falsche Umkehroperation, fehlerhafte Äquivalenzumformung/falsche Probe); Fingerprints von Teil A gegenüber Teil B unverändert (Regressionstest). `npm ci`, `npm run check`, `npm audit`, `git diff --check` erfolgreich. Details in TESTING.md und docs/mathe/MATH_VALIDATION.md.

## Status P2.2.5 Teil A (06.12.2026): Direkte Proportionalität, 24 Familien
Implementiert und automatisch geprüft (6000 neue Instanzen, unabhängige Referenz aus den sichtbaren Inhalten),
**zur unabhängigen technischen Prüfung und fachlichen Abnahme bereit – nicht freigegeben**. Noch ohne Versionsanhebung (0.7.3-prototype); Teil B folgt auf demselben Branch.

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (geprüft) | Status |
|---|---|---|---|---|---|
| M06-PROP-01 | RS-M6-LB6 | 6 | Direkte Proportionalität erkennen und darstellen | Fachlehrplan RS 6 LB6; GI 6 (19.04.2024) S. 20–22 | implementiert |
| M06-PROP-02 | RS-M6-LB6 | 6 | Dreisatz und Verhältnisgleichungen | ebenda, S. 22 | implementiert |
| M06-PROP-03 | RS-M6-LB6 | 6 | Prozentrechnung | ebenda, S. 22–24; Fachlehrplan LB6 (4. Kompetenzerwartung) | implementiert (Teil B) |

Gemeinsam: Profil „alle“, Jahrgangsstufe 6, „Ohne Taschenrechner“, genau eine gesuchte Größe je Aufgabe, exakte rationale Arithmetik, keine Rundung.

### Varianten und Parametergrenzen
**M06-PROP-01** (9 Varianten, je 3 Stufen)
- Stufe 1 – `regel-zuordnen` (vier Zuordnungsvorschriften, genau eine mit y = k·x, k > 0; Gegenstücke y = 2·x + 5, y = 30 : x, y = 120 − 4·x), `tabelle-pruefen`
  (drei Wertepaare, Quotienten gleich oder in der letzten Zeile abweichend; Optionen: k richtig, k falsch, „nicht proportional“, „umgekehrt proportional“),
  `gegenbeispiel` (vier Angaben mit je zwei Wertepaaren, genau eine mit ungleichen Quotienten).
- Stufe 2 – `faktor-bestimmen` (Tabelle mit drei Zeilen, k = y : x, k ∈ {1/4, 1/2, 3/4, 1, 3/2, 2, 5/2, 3}), `tabelle-ergaenzen` (dritte Zeile gesucht,
  x ∈ 5…9), `graph-ablesen` (Ursprungshalbgerade, x-Achse 0…8 oder 0…10 in Schritten von 2, k ∈ {1,5; 2; 2,5; 3; 4}; gesuchte Stelle und ihr y-Wert liegen
  genau auf Teilstrichen, damit ohne Rundung ablesbar).
- Stufe 3 – `graph-auswahl` (eine Abbildung mit vier Teilgraphen A–D: genau eine Ursprungshalbgerade, eine Gerade mit Achsenabschnitt 2, eine mit
  Achsenabschnitt 1, eine Punktfolge ohne Verbindung), `fehlerhafte-tabelle` (vier Zeilen, genau ein y-Wert falsch; Optionen „Zeile 1“ bis „Zeile 4“),
  `aussage-beurteilen` (gegebenes Wertepaar, gesuchter Wert, falscher Wert, falscher Faktor, falsche Verdopplungsaussage).

**M06-PROP-02** (9 Varianten, je 3 Stufen)
- Stufe 1 – `dreisatz-hochrechnen` (Stückpreise/Massen, 2…6 → 5…12 Einheiten), `dreisatz-einheit` (Herunterrechnen auf eine Einheit),
  `dreisatz-leistung` (gleichmäßige Leistung: Runden → Zeit, Flaschen → Inhalt). Wert je Einheit mit höchstens zwei Nachkommastellen.
- Stufe 2 – `verhaeltnisgleichung-loesen` (`a/b = c/x`, Lösung durch Kürzen und Erweitern), `verhaeltnisgleichung-kuerzen` (`a/b = x/d`),
  `verhaeltnisgleichung-auswahl` (drei vorgelegte Gleichungen, deren Lösungen für x paarweise verschieden sind – im Generator geprüft).
- Stufe 3 – `dreisatz-einheiten` (3…8 → 10…20 Personen, Mehl in g, Ergebnis in kg), `dreisatz-tabelle` (Tabelle mit zwei vollständigen Zeilen und
  gesuchter dritter Zeile, Ergebnis in kg), `verhaeltnisgleichung-sachkontext` (Stichprobe 5…9 Lose, Anteil 1…4, Gesamtmenge 15…81 Lose).

### Grenzen und ausgeschlossene Inhalte
- Keine Prozentrechnung (Teil B), keine Zinsrechnung, keine mehrstufigen prozentualen Veränderungen, keine Rückwärtsrechnung mit verändertem Grundwert.
- Indirekte Proportionalität erscheint **nur** als begründetes Gegenbeispiel (y = 30 : x) und nie als Aufgabentyp.
- Keine Division durch null: Anzahlen ≥ 2, Divisoren ≥ 2, keine Tabellenzeile mit x = 0; bei x = 0 wird kein Quotient gebildet.
- Keine Rundung und keine Toleranz; alle Ergebnisse sind exakte endliche Dezimalzahlen.
- Keine formalen Bruchgleichungsumformungen (kein Kreuzmultiplikationsformalismus als Lösungsweg), keine Gleichungssysteme, keine Algebra jenseits des Dreisatzes.
- Keine neue Grafikbibliothek, keine allgemeine Funktionsplotter-Engine, keine Änderung der Geometrieabbildungen.

### Abbildungsvertrag `zuordnungsgraph`
`{ kind: 'zuordnungsgraph', xAchse, yAchse, graphen, gitter }` mit `ZuordnungsAchse { bezeichnung, einheit|null, max, teilung }`,
`ZuordnungsGraph { kennung|null, punkte, verbindung, achsenabschnitt }` und
`ZuordnungsPunkt { x, y, kennzeichen|null, gesucht }`. Geprüft von `pruefeZuordnungsFigur` (Achsen, Teilstriche, Punktlagen, Ursprungstreue,
Quotientengleichheit einer Ursprungshalbgeraden, Achsenabschnitt ≠ 0 bei Geraden, keine doppelten x-Werte bei Punktfolgen, höchstens eine gesuchte Stelle).
Gezeichnet von `renderZuordnungsgraph` im bestehenden SVG-Renderer; die Daten gehen vollständig in den Fingerprint ein.

## Status P2.2.5 Teil B (06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype): Prozentrechnung, 25 Familien (0.8.0-prototype)
Implementiert und automatisch geprüft (3000 neue Instanzen, unabhängige Referenz aus den sichtbaren Inhalten),
**zur unabhängigen technischen Prüfung (GPT-6.2 Sol / Codex) und fachlichen Abnahme bereit – nicht freigegeben.**
Basis: Teil A auf Branch `vibe/p2-2-5-proportionalitaet-25f40c`; P2.2.5 ist damit vollständig implementiert (75 000 Generatorinstanzen).

| Generator-ID | Themen-ID | Jg. | Familie | Quelle (geprüft) | Status |
|---|---|---|---|---|---|
| M06-PROP-03 | RS-M6-LB6 | 6 | Prozentrechnung (GW, PW, p; Prozentstreifen) | Fachlehrplan RS 6 LB6, 4. Kompetenzerwartung (06.12.2026 abgerufen); GI 6 (19.04.2024) S. 22–24 (Volltext abgerufen) | implementiert |

Gemeinsam mit Teil A: Profil „alle“, Jahrgangsstufe 6, „Ohne Taschenrechner“, genau eine gesuchte Größe je Aufgabe, exakte rationale Arithmetik, keine Rundung.

### Varianten und Parametergrenzen (13 Varianten in drei Stufen: 4 + 4 + 5)
- **Stufe 1** – `prozentwert-einfach` (Prozentsatz p ∈ {10, 20, 25, 50, 75}; Grundwerte ganze Euro aus {40 … 800} bzw. Vielfache von 20 aus {20 … 600} bzw. Liter {200 … 8000}, damit der Prozentwert ganzzahlig bzw. centgenau bleibt; in der Hälfte der Fälle mit maßstäblichem Prozentstreifen),
  `grundwert-einfach` (p ∈ {20, 25, 50}, Gesamtstreifen gesucht), `prozentzahl-einfach` (einfache Prozentsätze, Antwort als Prozentzahlenwert),
  `groesse-erkennen` (Single Choice: Grundwert GW / Prozentwert PW / Prozentsatz p zu einer benannten Angabe; Grundgesamtheiten Kinder oder Euro).
- **Stufe 2** – `prozentwert-allgemein` (p ∈ {5, 12, 15, 18, 22, 24, 35, 40, 45, 55, 65, 85}; Geld-Grundwerte mit Cent, Zählwerte ganzzahlig; Prozentstreifen optional),
  `grundwert-berechnen` (alle drei Grundaufgaben rückwärts, Prozentstreifen optional), `prozentsatz-berechnen` (Antwort Prozentzahlenwert, Prozentstreifen **schematisch**),
  `prozentstreifen-ablesen` (alle Angaben stehen ausschließlich im Streifen: Gesamtbeschriftung und Abschnittsbeschriftung; Text enthält keine Zahl).
- **Stufe 3** – `rabatt` (einstufig; gesucht Nachlass in Prozent oder in Euro; Grundwert ganze Euro 200–600, p ∈ {5, 10, 15, 20, 25, 30, 40, 50}),
  `preissteigerung` (Erhöhung in Euro, Erhöhung in Prozent oder neuer Preis als zweiter Schritt), `sportstatistik` (Würfe 20–80, Treffer ganzzahlig; gesucht Quote, Treffer oder Anzahl der Würfe),
  `personengruppe` (Personen als Vielfache von 20, 40–400; gesucht Anteil, Anzahl oder Mitgliederzahl), `fuellstand` (Tank 200–1200 l in 20-l-Schritten, Anzeige in l oder hl; gesucht Füllmenge in Litern, Füllgrad in Prozent oder Tankinhalt; mit Einheitenumrechnung 1 hl = 100 l).
- **Antwortvertrag:** `number`; `requiredForm` = `integer` bei Zählwerten, Prozentzahlen und ganzzahligen Literangaben, `any` bei Geldbeträgen. Prozentzahlen sind immer ganzzahlig; bei gesuchtem Prozentsatz wird der Prozentzahlenwert erwartet (15 bei vorgegebenem Prozentzeichen). Diskriminante Anzahlen sind ganzzahlig, Geldbeträge centgenau, Grundwerte positiv, keine Division durch null.
- **Nicht enthalten:** Zinsrechnung, mehrstufige prozentuale Veränderungen, Rückwärtsrechnung mit verändertem Grundwert, Rundung, Prozentsätze außerhalb 5–85 %, Prozentstreifen mit unbekanntem Anteil in maßstäblicher Darstellung.

### Prozentstreifen (Abbildungsvertrag)
`kind: 'prozentstreifen'` mit `abschnitte` (Anteil als exakter Bruch, Beschriftung, `gesucht`), `gesamtBeschriftung` („100 % ≙ Wert“ oder „100 % ≙ ?“) und `darstellung`
(`massstaeblich` | `schematisch`). Der Gesamtstreifen entspricht 100 %, die Summe der Anteile ist exakt 1, genau eine Größe ist gesucht (Abschnitt oder Gesamtheit).
Maßstäbliche Abschnitte sind proportional gezeichnet; ein gesuchter Abschnitt trägt dort stets seine Prozentangabe, damit die Fläche nichts verrät. Ist der Prozentsatz gesucht, ist die Darstellung schematisch (gleiche Breiten) und sichtbar als „nicht maßstäblich“ gekennzeichnet.

### Testergebnisse (Teil B)
594 Unit-Tests bestanden (23 Dateien; 19 neue: 5 Generatorprüfungen, 12 Gegenproben/Regressionen zu Prozentstreifen, 2 Vorschauprüfungen – genaue Aufteilung in TESTING.md); **3000 neue Generatorinstanzen** (1 Familie × 3 Stufen × 1000 Seeds), damit **75 000** insgesamt; elf Gegenproben (vertauschter Grundwert/Prozentwert, Faktor 100, Prozentwert als Prozentzahl, falsche Bezugsgröße beim Preisnachlass, Division durch null, nicht ganzzahlige Personenzahl, widersprüchliche Streifenbeschriftung, durch die Abbildung verratene Lösung, maßstäblicher Streifen mit gesuchtem Prozentsatz, unvollständige Streifenfläche, Überlappung/Überstand der Beschriftung). Fingerprints der Teil-A-Beispiele unverändert (Abnahmebericht gegen den Code geprüft). `npm ci`, `npm run check`, `npm audit` (0 Schwachstellen), `git diff --check` erfolgreich. Browser-Sichtprüfung der Prozentstreifen **nicht ausgeführt** (Chromium startet in dieser Umgebung nicht, offener Punkt O16).

## Status ZW-0 bis ZW-3 (16.12.2026): Herr Winkel und Frau Zufall, 40 Familien
15 neue Familien (M05-DAT-01 bis 04, M05-KOM-01, M05-FIG-01 bis 04, M05-WIN-01/02, M05-KOS-01, M06-SYM-01/02, M06-KON-01) mit Generatorniveau 1 bis 3, gemeinsamer Hilfsschicht `src/math/generators/zwHelpers.ts` und Figuren `zwFiguren.ts`. Antworttypen nur Zahl, Bruch und Auswahl (Z-E1). Aufgaben und Rezepte sind fachlich abgenommen und werden angeboten (ZW-F1, FF-F4). Ordnen wird als Auswahl einer Reihenfolge gestellt, Bildpunkte als Auswahl beschrifteter Kandidaten oder als einzelne Koordinate.

### Abbildungsarten (ZW-0)
Deklarativ in `src/math/types.ts`, gerendert in `src/geometry/svgZusatz.ts` (über `renderFigure`):

| Art | Inhalt |
|---|---|
| `diagramm` | Säulen-, Balken- und Liniendiagramm mit Achse (Maximum, Teilung, Beschriftung jeder bzw. jeder zweiten Gitterlinie) |
| `kreisdiagramm` | Sektoren aus Brüchen, Musterfüllungen, gestrichelte Hilfsradien; Beschriftung ohne Zahlen (Anteile werden abgelesen) |
| `baumdiagramm` | Baum von links nach rechts; Knoten „?“ gestrichelt |
| `geo-skizze` | Punkte, Strecken, Halbgeraden, Geraden, Vielecke, Kreise, Bögen (Konstruktion, Sektor), Winkel mit Bogen bzw. Punkt für rechte Winkel, Streckenbeschriftungen; Gitter oder Koordinatensystem; Beschriftungen ohne Überdeckung, Bildausschnitt wächst mit den Beschriftungen |

### Familien und Varianten
| Familie | Lehrkraft | Katalog | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|---|
| M05-DAT-01 | Frau Zufall | GW5-47 | ablesen, unterschied | summe, zusammen-vergleich (zwei Werte zusammen gegen einen dritten; AN-E5) | zwischenwert, spannweite |
| M05-DAT-02 | Frau Zufall | GW5-48 | anteil-ablesen (Bruch), anzahl | anzahl-feiner, anteil-zusammen | gesamt-aus-teil, unterschied-anzahl |
| M05-DAT-03 | Frau Zufall | GW5-49 | ablesen, hoechster-wert | zunahme, groesster-anstieg | zwischenwert, abnahme |
| M05-DAT-04 | Frau Zufall | GW5-50 | ein-feld | zwei-schritte | aus-text |
| M05-KOM-01 | Frau Zufall | GW5-15 | zaehlprinzip-zwei, baum-zaehlen | zaehlprinzip-drei, baum-ergaenzen | ziffern-zwei/-drei, plaetze, baum-ohne-wiederholung |
| M05-FIG-01 | Herr Winkel | GW5-24 | art-erkennen, zugehoerigkeit (∈, ∉) | gerade-und-strecke | anzahl-wahr |
| M05-FIG-02 | Herr Winkel | GW5-25, GW5-26 | lage-wort, abstand | schreibweise (∥, ⊥), abstand-parallelen | punkt-mit-abstand, schreibweise-verneinung |
| M05-FIG-03 | Herr Winkel | GW5-27 | durchmesser, radius | begriff, sachaufgabe | reihe, mittelpunktabstand |
| M05-FIG-04 | Herr Winkel | GW5-28, GW5-29 | dreieck-winkel, viereck-erkennen | dreieck-seiten, viereck-eigenschaft | dreieck-seiten-und-winkel |
| M05-WIN-01 | Herr Winkel | GW5-31, GW5-32 | winkelart-bild, scheitel | winkelart-groesse, bezeichnung (∢ASB) | passende-groesse, bezeichnung-ueberstumpf |
| M05-WIN-02 | Herr Winkel | GW5-33 | nebenwinkel, scheitelwinkel | drei-geraden, drei-geraden-scheitel | bedingung-vielfaches/-unterschied/-summe |
| M05-KOS-01 | Herr Winkel | GW5-34 | koordinate-ablesen, punkt-waehlen | quadrant, koordinaten-waehlen | verschieben, rechteck-ergaenzen |
| M06-SYM-01 | Herr Winkel | GW6-20, GW6-21 | bildpunkt-koordinate, eigenschaft | bildpunkt-waehlen, abstand-bildpunkt | achse-diagonal (y = x, y = −x), laengentreue, winkeltreue |
| M06-SYM-02 | Herr Winkel | GW6-25, GW6-26 | anzahl-viereck, anzahl-dreieck | basiswinkel, basiswinkel-45, spitze-halbiert, basis-halbiert, genau-k-achsen | achsen-lage, keine-achse |
| M06-KON-01 | Herr Winkel | GW6-22 bis GW6-24 | erkennen (Konstruktionsbild), eigenschaft | naechster-schritt, anwenden (Mittelsenkrechte, Winkelhalbierende, Abstand, Lot) | reihenfolge |

Fachliche Leitlinien: Koordinaten −5 … 5 bzw. −6 … 6, Schreibweise P(x | y); Strecke mit Überstrich wie im übrigen Projekt; Winkelbezeichnung gegen den Uhrzeigersinn; keine Winkelsumme im Dreieck (erst Jgst. 7), der 45°-Basiswinkel wird über die Symmetrie des Quadrats begründet; bei der Mittelsenkrechten sind die ersten beiden Schritte vertauschbar, die zweite gültige Reihenfolge steht nie als Ablenker zur Auswahl. Die Schreibweise der Halbgeraden ist im Projekt nicht festgelegt und wird nicht abgefragt.

## Status W2-5 (21.12.2026): Jahrgangsstufe 7 für Termstadt, 63 Familien
22 neue Familien `M07-…` in `src/math/generators/termstadt/` mit Generatorniveau 1 bis 3; Übersicht in `docs/mathe/CURRICULUM_TERMSTADT.md` Abschnitt 8. Nicht fachlich freigegeben.

Erweiterungen des Aufgabenvertrags (W2-4):
- `answerType: 'pair'` mit `expectedPair` (Vektor oder Punkt, Koordinaten exakt) und `answerType: 'interval'` mit `expectedInterval` (Ränder, `null` für unendlich, Klammern). Geprüft wird mit `validateTaskAnswer`.
- `params.hochzahlBasis` (KaTeX): Die Eingabe steht als Hochzahl an dieser Basis; erwartet wird eine ganze Zahl.
- Die Schlüssel `ziel`, `nach` und `einheit` in `params` bleiben Einheiten vorbehalten; andere Angaben brauchen andere Namen (Test in `math-generators-w2.test.ts`).
- Zuordnungsgraph: Verbindung `hyperbelast`; Geometrieskizze: `SkizzenLinie.pfeil`.

## Status GK-1 bis GK-6 (22.12.2026): Grundwissenskatalog Jahrgangsstufen 5 und 6, 129 Familien
32 neue Familien `M05-GW-01` bis `-13` und `M06-GW-01` bis `-19` in `src/math/generators/grundwissen/` mit Generatorniveau 1 bis 3 und benannten Varianten (vollständige Liste in `tests/unit/math-generators-gw.test.ts`). Die Zuordnung zu den Kompetenzen steht in `docs/mathe/CURRICULUM.md` Abschnitt 4 und 8. Alle Aufgaben sind ohne Taschenrechner lösbar. Fachlich abgenommen und in den Aufträgen s1 bis s3 angeboten (GK-F1).

| Datei | Familien | Lehrkraft |
|---|---|---|
| `m05Zahlen.ts` | M05-GW-01 bis 07 | Herr Ziffer |
| `m06Brueche.ts` | M06-GW-01 bis 04 | Frau Bruchmann |
| `m06Dezimal.ts` | M06-GW-05 bis 11 | Herr Komma |
| `geometrieGroessen.ts` | M05-GW-08, 13, M06-GW-12 bis 14 / M05-GW-09, 10 | Frau Kubik / Frau Maß |
| `winkelZufall.ts` | M05-GW-11, M06-GW-15, 16 / M05-GW-12 | Herr Winkel / Frau Zufall |
| `m06Terme.ts` | M06-GW-17 bis 19 | Herr Unbekannt |

Erweiterungen des Aufgabenvertrags (GK-1): Antworttypen `mixed`, `solution_set`, `grid`, `fields`, `order`; `MathTask.eingabe` trägt die strukturierte Eingabe oder Akzeptanzregel; `AnswerChoice.figure` für Abbildungen als Antworten; Abbildungen `zahlengerade` und `koerper`. Prüfregeln: `docs/mathe/MATH_VALIDATION.md`.

## Status LA-2 und LA-3 (23.12.2026): Begründungen und Ergänzungen, 137 Familien
Acht neue Familien mit 44 Varianten, fachlich abgenommen und in den Aufträgen enthalten (LA-F1). Ab Jahrgangsstufe 7 ordnet `src/missions/zusatzAufgaben.ts` jede Variante der passenden Lehrkraft zu.

| Datei | Familien | Inhalt |
|---|---|---|
| `src/math/generators/begruenden/` | M06-BEG-01, M06-BEG-02, M07-BEG-01, M08-BEG-01, M09-BEG-01 | Begründungen strukturiert vervollständigen (AF19c); in M06-BEG-02 zusätzlich ein eigenes Gegenbeispiel |
| `src/math/generators/ergaenzungen.ts` | M07-ERG-01, M08-ERG-01, M09-ERG-01 | Teilaspekte des Grundwissens 7 bis 9, die bisher keine Aufgabe hatten |

Prüfung: `tests/unit/begruenden.test.ts`, `tests/e2e/overlay/begruenden.spec.ts`. Prüfvorlage: `node scripts/fachfreigabe.mjs <neuer-ordner> --neu`.

## Status BU-1 bis BU-5 (25.12.2026): Aufgaben aus dem Buchabgleich, 150 Familien
`src/math/generators/buchabgleich.ts` enthält `M08-SAC-01` (Gleichungen aus Texten, acht Varianten), fachlich abgenommen (BU-F1). Prüfung: `tests/unit/buchabgleich.test.ts` mit Probe jeder Lösung am Aufgabentext. Prüfvorlage: `node scripts/fachfreigabe.mjs <neuer-ordner> --buch`.

`src/math/generators/buchabgleich/muster.ts` (BU-2) enthält `M06-MUS-01` und `M07-MUS-01` (Terme aus Mustern und Texten, je sechs Varianten), fachlich abgenommen (BU-F1). Der Test zählt die gezeichneten Stäbchen und Platten nach und vergleicht sie mit jedem angebotenen Term.

`src/math/generators/buchabgleich/fehler.ts` (BU-3) enthält fünf Familien `-FEH-` (Fehler finden, 26 Varianten), fachlich abgenommen (BU-F1). `tests/unit/texWert.ts` rechnet jede angezeigte Zeile unabhängig nach: Genau die als falsch genannte Zeile darf vom Schritt davor abweichen, auch in der Einheit.

`src/math/generators/buchabgleich/anwendungen.ts` (BU-4) enthält `M09-ANW-01` (Anwendungen, neun Varianten), fachlich abgenommen (BU-F1). Die Tests zählen Drehfolgen und Trefferzahlen vollständig aus und setzen die Lösung in jedes angebotene Gleichungssystem ein.

`src/math/generators/buchabgleich/rueckwaerts.ts` (BU-5) enthält `M05-RUE-01`, `M05-ALT-01`, `M06-ALT-01` und `M07-RUE-01` (Rückwärts rechnen und Alltag, 16 Varianten), fachlich abgenommen (BU-F1). Der Test rechnet jede Situation vorwärts nach.

## Pflichten neuer Familien seit QM-1 (28.12.2026)
- **Denkanstoß:** Eintrag in `src/math/rueckmeldungTexte.ts`; `tests/unit/rueckmeldung.test.ts` verlangt ihn für jede Familie.
- **Rechenkern:** Namen, Farben und austauschbare Gegenstände dürfen den Rechenkern nicht ändern (`src/math/rechenkern.ts`); je Variante mindestens etwa zehn verschiedene Rechnungen.
- **Kontrollrechnung:** eigene Regel in `tests/unit/kontrolle-*.test.ts`, die die Antwort aus dem Aufgabentext berechnet, nicht aus dem Generator.
- **Schätzen:** Anzahl oder gemessene Größe angeben, Bereich aus den genannten Annahmen ableiten.
- Vielfalt messen: `node scripts/aufgabenvielfalt.mjs --seeds=100`.

Die in QM-1 geänderten Aufgaben sind mit QM-F1 (28.12.2026) fachlich freigegeben.
