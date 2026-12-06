# Mathematischer Styleguide
Status: Grundregeln bestätigt; fachspezifische Notation nach Quellenprüfung zu ergänzen.

Alle Aufgaben, Hilfen und Lösungen in korrekter hochdeutscher Fachsprache und gemäß bayerischem Realschulstandard. Keine Dialekte. KaTeX für Formeln, SVG für statische Diagramme. Aufgabenstellung eindeutig, geforderte Form und Einheit explizit angeben. Taschenrechnerstatus pro Aufgabe sichtbar. Keine irreführenden Gleichheitsketten, falschen Rundungen oder unpassenden Fachbegriffen.

Vorläufige Konventionen zur fachlichen Prüfung: deutsches Dezimalkomma, typografisches Minus, konsistente Variablen und Einheiten, exakte Werte bis zur geforderten Rundung. Geometrische Beschriftung, Mengen-/Intervallschreibweise, Gleichungsumformungen und weitere Konventionen anhand des offiziellen Zeichenkatalogs festlegen, nicht als bereits geprüft behandeln.

Endbrüche vollständig kürzen. Wertgleicher ungekürzter Bruch: „Richtig gerechnet – kürze vollständig!“; nicht als fachlich falsch bezeichnen, aber noch nicht als gelöst verbuchen. Musterlösungen aus denselben Parametern wie die Aufgabe erzeugen; Rechenweg erklären statt lediglich Ergebnis anzeigen. Hilfen schrittweise, konstruktiv und ohne negative Bewertung der Person.

## Verifizierte Notation (P2.2.1, 04.12.2026)
Geprüft an den Originalquellen: Zeichenkatalog (LehrplanPLUS, Stand 12.07.2022, RS M 5–10, 5 Seiten) und Grundlegende Inhalte Mathematik RS 5 (Stand 23.04.2025) und RS 6 (Stand 19.04.2024). Für P2.2.1 umgesetzt in `src/math/formatting.ts`; die übrigen Konventionen sind für spätere Pakete (Geometrie P2.2.3, Terme/Gleichungen P2.2.4, Proportionalität P2.2.5) dokumentiert, aber noch nicht implementiert.

| Schreibweise | Bedeutung | Beleg |
|---|---|---|
| · (Multiplikationspunkt), : (Division) | Rechenzeichen | Zeichenkatalog S. 3; GI 5 S. 2 |
| deutsches Dezimalkomma | Dezimaldarstellung | GI 6 S. 5 |
| typografisches Minus (−) | sichtbare Darstellung negativer Zahlen | GI 5 S. 13 |
| senkrechter Bruchstrich (KaTeX `	frac`) | Bruchdarstellung | Zeichenkatalog S. 3 |
| ℕ, ℕ₀, ℤ, ℚ, ℝ | Zahlenmengen | Zeichenkatalog S. 1 |
| G, L, D, W | Grund-, Lösungs-, Definitions-, Wertemenge | Zeichenkatalog S. 1 |
| { }; M1 \ M2; ∣; ∤ | Mengenschreibweise, Restmenge, Teiler | Zeichenkatalog S. 1 |
| ∣a∣ | Betrag | Zeichenkatalog S. 2 |
| ⇔, ⇒, ≟ | äquivalent, folgt | Zeichenkatalog S. 2 |
| ≙ | ist zugeordnet, wird abgebildet auf | Zeichenkatalog S. 2 |
| f(x), T₁, T₂ | Funktionsterm, Terme (Terme werden mit T bezeichnet) | Zeichenkatalog S. 2; GI 6 S. 17 (T(x) = 0,5·x + 2) |
| ∝ | direkt proportional, ähnlich zu | Zeichenkatalog S. 2; GI 6 S. 21 (P ∝ W) |
| ≙ (Dreisatz) | „entspricht“ im Dreisatzschema | GI 6 S. 21–23 |
| u, A, V | Umfang, Flächeninhalt, Volumen | Zeichenkatalog S. 4 |
| O | Oberflächeninhalt von Würfel und Quader | GI 6 S. 14 (O = 6·a·a); Hinweis: im Zeichenkatalog ist O der Koordinatenursprung – siehe Konflikthinweis |
| P(x∣y), O(0∣0) | Punkt mit Koordinaten x und y; Ursprung | Zeichenkatalog S. 3; GI 5 S. 12 |
| AB (Strecke), AB̄ (Länge) | Strecke und Streckenlänge | Zeichenkatalog S. 4 |
| ⊥, ∥ | senkrecht auf, parallel zu | Zeichenkatalog S. 4 |
| GW, PW, p | Grundwert, Prozentwert, Prozentsatz | GI 6 S. 22–23 |
| k | Proportionalitätsfaktor (k = P/W) | GI 6 S. 21 |
| ggT, kgV | größter gemeinsamer Teiler, kleinstes gemeinsames Vielfaches | GI 5 S. 5 |
| Prozent (%) | Prozentrechnung | Zeichenkatalog S. 3; GI 6 S. 22 |

**Dokumentierter Konflikt:** Die Planungsbezeichnung „O = Oberflächeninhalt“ ist im offiziellen Zeichenkatalog nicht verzeichnet (dort ist O der Koordinatenursprung); die Schreibweise O = 6·a·a ist jedoch in den Grundlegenden Inhalten 6, S. 14, amtlich belegt. Für P2.2.3 (Oberflächeninhalt) ist vor Implementierung die Verwendung von O gegen die Koordinatenursprungs-Bedeutung abzuwägen und mit dem Game Director abzustimmen. Eingabesyntax bleibt von der sichtbaren Darstellung getrennt: Schülerinnen und Schüler geben kein LaTeX und keine typografischen Sonderzeichen ein (vgl. MATH_VALIDATION.md).

## Darstellung in Aufgaben (P2.2.1.1, 04.12.2026)
- Anweisung bzw. Sachkontext im Text (`prompt`), der Rechenausdruck separat als Formel (`promptFormula`, senkrechter Bruchstrich); kein doppelter Ausdruck im Text.
- Typografisches Minus (−), Multiplikationspunkt (·), Divisionsdoppelpunkt (:); negative Zahlen in Rechnungen und Hinweisen geklammert; keine Schrägstrich-Brüche in sichtbaren Texten (Schrägstrich nur in Eingaben der Schülerinnen und Schüler).
- Fachsprache: „Zielnenner“, „Nenner“, „Zähler“, „kleinster gemeinsamer Nenner“ (ausgeschrieben, keine Abkürzung „kgN“ im sichtbaren Text), Arbeitsauftrag „Rechne schrittweise.“; Erweitern/Kürzen mit „von null verschieden“ und „die beide teilt“.
- „bereits vollständig gekürzt“ nur mit belegtem ggT = 1.
- Eine KaTeX-Oberfläche ist in diesem Paket nicht enthalten; die Strings sind für die spätere Anzeige (P2.3) vorgesehen.

## Größen und Maßstab (P2.2.2, 04.12.2026)
Belegt am Zeichenkatalog (Stand 12.07.2022, S. 3–4) und an den Grundlegenden Inhalten 5 (Stand 23.04.2025, S. 6–7).

| Schreibweise | Verwendung | Beleg |
|---|---|---|
| `25 cm`, `3,23 €`, `2 h 35 min` | Größenangabe = Maßzahl + Leerzeichen + Maßeinheit; gemischte Angabe mit einem Leerzeichen zwischen beiden Einheiten | GI 5 S. 6–7 |
| € , ct , t , kg , g , mg , km , m , dm , cm , mm , d , h , min , s , hl , l , ml | amtliche Einheitenzeichen dieses Pakets | GI 5 S. 6–7 |
| `1 : 25 000`, `4 : 1` | Maßstab als Verhältnis mit Leerzeichen um den Doppelpunkt; gesuchte Zahl in der Form „1 : ?“ bzw. „? : 1“ | GI 5 S. 6–7 (amtlich „Maßstab 1 : 25 000“, „Maßstab 4 : 1“) |
| `≙` (KaTeX `\widehat{=}`) | Dreisatzzeile „a entspricht b“ | Zeichenkatalog S. 3 „entspricht“ |
| `·` und `:` | Mal und geteilt durch, auch in Größenrechnungen | Zeichenkatalog S. 3; GI 5 S. 2 |
| `\text{kg}` in KaTeX-Formeln | Einheit innerhalb einer Formel (Einheitenzeichen stehen aufrecht, nicht kursiv) | Konvention dieses Pakets |
| `2{,}5` in KaTeX, `2,5` im Klartext | deutsches Dezimalkomma; in Formeln in geschweiften Klammern, damit KaTeX kein Spatium setzt | Konvention dieses Projekts (vgl. GI 6 S. 5) |

Weitere Festlegungen dieses Pakets:
- Aufgabe, Formel und strukturierte Darstellung bleiben getrennt: `prompt` (Anweisung/Sachkontext), `promptFormula`
  (KaTeX), `figure` (deklarative Tabelle). Tabellen werden als `{ kind: 'tabelle', spalten, zeilen }` übergeben und
  **nicht** in diesem Paket gerendert.
- Umrechnungsschritte werden als Gleichungsketten geschrieben, in denen jede Seite wertgleich ist, z. B.
  `2{,}5\ \text{kg} = 2{,}5 \cdot 1000\ \text{g} = 2500\ \text{g}` und
  `750\ \text{g} = \tfrac{750}{1000}\ \text{kg} = 0{,}75\ \text{kg}`. Die frühere, fachlich falsche Schreibweise
  „750 g : 1000 = 0,75 kg“ (Einheit nur auf der rechten Seite) wird nicht verwendet – auch nicht in Hinweistexten
  (P2.2.2.2: dort `350 m = (350 : 1000) km = 0,35 km`).
- Der Dreisatz wird in der schulüblichen Dreizeilenform dargestellt:
  `6\ \text{Dosen} \;\widehat{=}\; 18\ \text{€}`, `1\ \text{Dose} \;\widehat{=}\; 3\ \text{€}`,
  `5\ \text{Dosen} \;\widehat{=}\; 15\ \text{€}`; der Rechenbefehl steht im Text des Lösungsschritts.
- Keine Flächen- und Volumenmaßstäbe, keine Maßstabsangaben als Bruch, keine Schrägstriche in sichtbaren Texten;
  Brüche erscheinen als KaTeX-Brüche mit senkrechtem Bruchstrich.

## Sachaufgaben – Qualitätskriterien (P2.2.2.1, 04.12.2026)
Mathematische Korrektheit, fachliche Eindeutigkeit, Alltagsrealismus und didaktischer Mehrwert (Details: TASK_GENERATORS.md). Gegenstand und Größe müssen zusammenpassen; höhere Stufen brauchen zusätzliche mathematische Anforderungen. Einheitennamen stehen grammatisch passend („in Kilometern“, „in Sekunden“); Geldbeträge in Sachtexten dürfen zwei Nachkommastellen haben (2,50 €), die Eingabe bleibt wertbasiert.

## Hinweise (P2.2.2.2, 04.12.2026)
Hinweise dürfen die richtige Antwort oder ihre Position nicht verraten: keine Optionsliste im Hinweis, auch nicht mit gemischter Anzeigereihenfolge (die interne Reihenfolge beginnt stets mit der richtigen Antwort). Hinweise führen mit passenden Vergleichsgrößen und Denkstrategien zur Lösung, z. B. „Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 ml), aber deutlich weniger als eine Milchpackung (1 l).“ Gleichungen in Hinweisen sind ebenso einheitenkorrekt wie in Musterlösungen.

## Geometrie und Abbildungen (P2.2.3, 05.12.2026)
- **Rechte Winkel** werden ausschließlich als 90°-Winkelbogen mit einem Punkt auf der Winkelhalbierenden gekennzeichnet; keine Quadratmarkierung. Jeder markierte Winkel misst tatsächlich 90° (maschinell geprüft).
- **Linienstile** unterscheiden sich im Strichmuster, nicht nur in der Farbe: Begrenzung durchgezogen dick; Höhe durchgezogen dünn; Diagonale Strich-Punkt; Hilfslinie gestrichelt; Verlängerung der Grundseite gepunktet; verdeckte Kante im Schrägbild kurz gestrichelt.
- **Beschriftung:** 16 px Schrift im Bild (Figur höchstens 340 × 280 px, gleichmäßig skaliert), Eckpunkte gegen den Uhrzeigersinn, weißer Textrand, kein Text auf einer Linie; Streckennamen mit Überstreichung (`AM` als \overline{AM}); Maße mit Einheit („8 cm“). **Gesuchte Größen** stehen nur mit Bezeichnung oder „?“ in der Abbildung, nie mit Wert; Titel und Beschreibung der Abbildung nennen nie die Lösung.
- **Flächenkennzeichnung:** Teilflächen zusammengesetzter Figuren sind einheitlich getönt, Aussparungen schraffiert (ohne zusätzliche Kennzeichnung); Netze sind einheitlich gefüllt.
- **Schrägbild:** Vorderfläche unverzerrt, Tiefenkanten unter 45° mit halber Länge; die drei verdeckten Kanten gestrichelt.
- **Formelzeichen:** u (Umfang), A (Flächeninhalt), O (Oberflächeninhalt); Seiten a, b, c, parallele Seiten eines Trapezes a und c mit Höhe h, Diagonalen e und f mit Schnittpunkt M, Höhen h_a, h_b in KaTeX. Im Klartext keine Indizes (kein „A_1“, „h_a“): „erste/zweite Teilfläche“, „zugehörige Höhe“.
- **Gleichungsketten** sind einheitenkorrekt (`A = \tfrac{1}{2} \cdot 6\ \text{cm} \cdot 8\ \text{cm} = \tfrac{1}{2} \cdot 48\ \text{cm}^{2} = 24\ \text{cm}^{2}`); Summenzeilen ohne Formelzeichenpräfix. Flächeneinheiten werden schrittweise mit dem Faktor 100 umgerechnet (mm² – cm² – dm² – m² – a – ha – km²).
- **Seitenlängen schräger Seiten** werden nur angegeben oder als Ablenker verwendet, nie berechnet (kein Satz des Pythagoras).
- Die Notation (O, u, Höhenbezeichnung) folgt den Auftragsvorgaben; der Abgleich mit dem Zeichenkatalog ist offen (CURRICULUM_SOURCES.md, DECISIONS.md O14).

## Terme und Gleichungen (P2.2.4, 05.12.2026)
- **Grund- und Lösungsmengen:** G, L, ∅ und Mengenklammern im Klartext; in KaTeX `\\mathbb{N}`, `\\mathbb{Z}`, `\\mathbb{Q}`, `\\emptyset`, `\\{ \\}`. ℕ ist die Menge der natürlichen Zahlen **ohne** null (ℕ₀ würde die null enthalten und wird nicht als Grundmenge verwendet); 0 ∈ ℤ, 0 ∉ ℕ. Ein ∅ im Klartext und in KaTeX.
- **Umformungsstrich:** schulübliche Strichnotation in KaTeX-Formeln (`x + 7 = 12 \\;|\\; -7`); die Operation hinter dem Strich gilt auf beiden Seiten. Formale Äquivalenzumformungen nur bei x + b = c und a · x = c (a ≠ 0, keine Division durch null); mehrschrittige Gleichungen a·x + b = c werden rückwärts gerechnet und nie mit dem Strich umgeformt.
- **⇔ (Klartext) kennzeichnet Äquivalenzaussagen** („dieselbe zulässige Operation auf beiden Seiten“); Rechenketten in Lösungen bleiben Gleichungen mit „=“.
- **Lösungsdarstellung:** Lösungsmenge als eigene Zeile (`L = \\{5\\}`); Probe immer an der ursprünglichen Gleichung; Grundmengenentscheidung (∈/∉ G) immer vor der Lösungsmengenangabe. Bei eindeutigen Lösungen gibt der Schüler nur den Wert ein (Anzeige „L = { Eingabefeld }“, Renderer-Vertrag P2.3).
- **Terme:** T(x), T₁(x), T₂(x) (tiefgestellte Indizes in KaTeX als `T_1`); Bruchkoeffizienten und -lösungen als `\\tfrac`, Dezimalwerte mit `{,}` in KaTeX bzw. Komma im Klartext; keine Schrägstrich-Brüche im sichtbaren Klartext.

## Direkte Proportionalität und Zuordnungsgraphen (P2.2.5 Teil A, 06.12.2026)
Belegt an den Grundlegenden Inhalten 6 (Stand 19.04.2024), S. 20–22, und am Zeichenkatalog (Stand 12.07.2022, S. 3).

| Schreibweise | Verwendung | Beleg |
|---|---|---|
| `k` | Proportionalitätsfaktor als konstanter Quotient `y : x` (amtlich „der konstante Quotient P/W = k“) | GI 6 S. 21 |
| `k = 2{,}5` in KaTeX, `k = 2,5` im Klartext | Faktorangabe in Antwortmöglichkeiten und Lösungen | GI 6 S. 21; deutsches Dezimalkomma GI 6 S. 5 |
| „direkt proportional“, „verhältnis- bzw. quotientengleich“, „Ursprungshalbgerade“ | Fachbegriffe des Lernbereichs, ausgeschrieben (kein Kürzel) | Fachlehrplan 6 LB 6; GI 6 S. 21 |
| `\tfrac{a}{b} = \tfrac{c}{x}` | Verhältnisgleichung mit einer gesuchten Größe | GI 6 S. 22 |
| `a \;\widehat{=}\; b` | Dreisatzzeile „a entspricht b“ | Zeichenkatalog S. 3; GI 6 S. 22 |
| `2{,}5 \cdot x`, `2 \cdot x + 5`, `30 : x` | Zuordnungsvorschriften (nur im Rahmen der Gegenbeispiele) | eigene Konvention |
| Achsenbeschriftung „Menge in kg“, „Preis in €“ | Größe und Einheit in einer Zeile über bzw. neben der Achse | eigene Konvention (Größenangabe GI 5 S. 6) |
| Ursprungsbezeichnung `O` | Ursprung des Achsenkreuzes | Zeichenkatalog S. 3 |

Festlegungen dieses Pakets:
- **Zuordnungsgraph:** Achsen beginnen bei 0 und tragen Teilstriche mit ihren echten Werten; jeder Teilungsschritt ist eine endliche Dezimalzahl.
  Die Beschriftung „0“ entfällt am Ursprung (dort steht `O`). Teilgraphen unterscheiden sich in **Strichmuster und Kennung (A–D)**, nicht nur in der Farbe.
- **Gesuchte Stellen** werden mit `?` und einer gestrichelten senkrechten Hilfslinie markiert; der gesuchte y-Wert erscheint **nicht** im Bild und nicht in den accessible-Texten.
- **Diskret vs. kontinuierlich:** Diskrete Anzahlen (Stück, Personen, Lose) werden als einzelne Punkte ohne durchgehende Verbindung dargestellt; eine
  durchgehende Linie erscheint nur bei fachlich kontinuierlichen Größen (Menge in kg, Inhalt in l, Zeit). Eine Ursprungshalbgerade wird immer durchgezogen gezeichnet.
- **Verhältnisgleichungen** erscheinen als echte KaTeX-Brüche; in der Klartextfassung der Antwortmöglichkeiten wird die amtliche Verhältnisschreibweise mit
  Doppelpunkt verwendet (`3 : 4,50 = 7 : x`), nie ein Schrägstrichbruch.
- **Quotienten bei x = 0** werden nie gebildet: Tabellen enthalten keine Zeile mit x = 0, und in Lösungen wird der Ursprung getrennt betrachtet
  („Der Punkt (0|0) gehört zur Ursprungshalbgeraden; ein Quotient wird dort nicht gebildet“).
- **Keine falschen Gleichheitsketten:** Gleichungsketten enthalten nur wertgleiche Seiten; Dezimalzahlen stehen nie im Zähler eines KaTeX-Bruchs,
  stattdessen wird die Divisionsschreibweise mit Doppelpunkt verwendet (`1,5 : 2 = 0,75`).

## Prozentrechnung und Prozentstreifen (P2.2.5 Teil B, 06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype)
Belegt am Zeichenkatalog (Stand 12.07.2022, S. 3 „Prozent“) und an den Grundlegenden Inhalten 6 (Stand 19.04.2024), S. 22–24.

| Schreibweise | Verwendung | Beleg |
|---|---|---|
| `15 %` (Zahl, Leerzeichen, Prozentzeichen) | sichtbare Prozentangabe in Text, Beschriftung und Lösung | GI 6 S. 22 („19 %“, „3,6 %“) |
| `\text{\%}` in KaTeX | Prozentzeichen aufrecht wie eine Einheit, z. B. `15\ \text{\%}`; das Prozentzeichen ist in TeX zu maskieren (`\%`), da ein rohes `%` einen Kommentar beginnt (P2.3.2.1, K08) | Konvention dieses Pakets (analog `\text{kg}`) |
| GW, PW, p | Grundwert, Prozentwert, Prozentsatz (Prozentzahl) | GI 6 S. 22 (3.1) |
| `100\ \text{\%}\;\widehat{=}\;380` / `1\ \text{\%}\;\widehat{=}\;3{,}8` / `15\ \text{\%}\;\widehat{=}\;57` | Dreisatzschema der Prozentrechnung, Prozentwert links | GI 6 S. 23 |
| `22{,}5\ \text{\%}\;\widehat{=}\;117` … `100\ \text{\%}\;\widehat{=}\;520` | Dreisatzschema der Grundwertberechnung | GI 6 S. 24 |
| `380\ \text{Schüler}\cdot 15 : 100 = 57\ \text{Schüler}` | exakte Gleichungskette, wenn der 1-%-Schritt nicht exakt darstellbar ist | Konvention dieses Projekts |
| `p = 15` als Antwort | Antwortvertrag: Prozentzahlenwert bei vorgegebenem Prozentzeichen | Auftrag P2.2.5 Teil B; GI 6 S. 22 (p/100 = p %) |

Weitere Festlegungen:
- **Antwortvertrag:** Bei gesuchtem Prozentsatz wird der Prozentzahlenwert eingegeben (15, nicht 0,15), `requiredForm` ist `integer`. Kein neuer Antworttyp, kein neuer Parser.
- **Prozentstreifen:** Der Gesamtstreifen entspricht 100 %. Beschriftung der bekannten Größen unter dem Streifen in der Form „Prozentsatz % ≙ Wert“ (z. B. „25 % ≙ 40 Kinder“), gesuchte Größen mit „?“; die Gesamtbeschriftung lautet „100 % ≙ Wert“ bzw. „100 % ≙ ?“. Ist der Prozentsatz selbst gesucht, wird der Streifen **schematisch** (gleiche Breiten, sichtbarer Zusatz „schematisch (nicht maßstäblich)“) gezeichnet oder weggelassen – eine maßstäbliche Teilfläche wäre die Lösung.
- **Keine falschen Gleichheitsketten:** Jede Zeile ist wertgleich; Größenangaben stehen auf beiden Seiten einer Gleichungskette, Dreisatzzeilen tragen links den Prozentsatz und rechts die Größe.
- **Keine lösungsverratenden Hinweise:** Hinweise nennen Grundwert, Prozentwert oder Prozentsatz, nie das Ergebnis; der zweite Hinweis beschreibt den 1-%-Schritt bzw. die Rückrechnung.
