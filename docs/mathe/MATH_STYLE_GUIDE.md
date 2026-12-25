# Mathematischer Styleguide
Status: Grundregeln bestätigt. **Stand 09.12.2026: verbindliche Notation nach den Entscheidungen des Game Directors E-03 bis E-10 sowie K-N bis K-P (DECISIONS.md D27)** im Abschnitt „Verbindliche Notation und Fachsprache (D27)“; dieser Abschnitt hat Vorrang vor abweichenden Angaben in den späteren, paketbezogenen Abschnitten. Die Regeln sind **Zielvorgaben**: Den Umsetzungsstand je Regel führt `docs/spiel/REQUIREMENTS.md` Abschnitt 2 (Q01–Q18; offen sind die übrigen Einheiten aus Q15); die Befunde sind fachlich abgenommen (FF-F3).

## Verbindliche Notation und Fachsprache (D27, 09.12.2026)
Statuskategorien: **Quelle geprüft** (amtliche Quelle visuell geprüft, siehe docs/mathe/CURRICULUM_SOURCES.md, Abschnitt „Quellenabgleich 09.12.2026“) · **entschieden** (Notation durch den Game Director konzeptionell entschieden) · **Korrektur ausstehend** (technische Korrektur im Anwendungscode steht aus) · **visuelle Abnahme ausstehend** (Sichtprüfung der tatsächlich gerenderten Abbildungen fehlt) · **fachliche Abnahme ausstehend** (Abnahme durch den Game Director fehlt; gilt für alle Zeilen).

| Thema | Verbindliche Regel | Amtlicher Beleg | Status |
|---|---|---|---|
| Grundseite und Höhe (E-03a) | Beide Schreibweisen kontextabhängig zulässig: allgemeine Flächenformeln und einfache Grundlagenaufgaben mit g und h (A = ½ · g · h, A = g · h); beschriftete Figuren und seitenspezifische Aufgaben mit a und h_a, b und h_b usw. Aufgabenstellung, Abbildung, Hinweise und Musterlösung verwenden innerhalb einer Aufgabe dieselbe Schreibweise. | GI 6 S. 13 (g, h); seitenspezifische Höhen wie h_a sind eine kontextabhängige Projektregel (E-03a); der Zeichenkatalog legt keine Höhennotation fest | Quelle geprüft; entschieden; Konsistenzprüfung der Generatoren und visuelle Abnahme ausstehend (O14) |
| Strecke und Streckenlänge (E-03b) | Strecke: AB mit Überstrich (KaTeX `\overline{AB}`). Streckenlänge: AB mit Überstrich in Betragsstrichen (`\lvert\overline{AB}\rvert`). Ein Überstrich allein bezeichnet keine Länge. Gerade AB ohne Überstrich, Halbgerade [AB. | GI 5 S. 8; GI 6 S. 11; Zeichenkatalog S. 3–4 | Quelle geprüft; entschieden; technisch korrigiert (Q04), fachlich abgenommen (FF-F3); visuelle Abnahme ausstehend (O14) |
| Raute (E-03c) | Seitenlänge der Raute a, nicht s; Diagonalen e und f. | GI 5 S. 10 bezeichnet die Seiten der Raute mit a, b, c, d und zeigt a = b = c = d; GI 6 S. 13 beschriftet die Raute mit den Diagonalen e und f. Die einheitliche Seitenbezeichnung a ist Projektentscheidung E-03c, keine unmittelbar amtlich vorgegebene Notation | Quelle geprüft; entschieden; technisch korrigiert (Q05), fachlich abgenommen (FF-F3) |
| Malpunkt (E-03d) | **Stufe 1:** Malpunkt zwischen Koeffizient und Variable sowie vor Klammern ausdrücklich setzen (3 · x, 2 · (x + 1)). **Stufen 2 und 3:** Malpunkt weglassen, sofern mathematisch eindeutig und zulässig (3x, 2(x + 1)). Zwischen zwei Zahlen steht immer ein Malpunkt (3 · 4). Maßgeblich ist die **didaktische Schwierigkeitsstufe** der Mission, nicht das Generatorniveau. Innerhalb einer Aufgabe gilt die Regel einheitlich für Aufgabe, Hinweise und Musterlösung. | GI 6 S. 17 (0,5 · x); Zeichenkatalog S. 2–3 (Malpunkt, Divisionsdoppelpunkt); die stufenabhängige Regel ist Projektentscheidung | entschieden; technisch korrigiert (Q08, AF04), fachlich abgenommen (FF-F3) |
| Tausendergliederung (E-03e) | Große Zahlen mit geschütztem schmalem Leerzeichen gliedern (25 000; Unicode U+202F in Klartext; in KaTeX-Formeln ist die technische Methode nicht festgelegt, abgenommen wird das sichtbare schmale Gliederungsintervall ohne Zeilenumbruch innerhalb der Zahl); keine Tausenderpunkte; Dezimaltrennzeichen bleibt das Komma. Numerische Eingaben ohne Gliederung bleiben zulässig. **Schwelle (K-P):** Gegliedert werden die ganzzahligen Stellen ab fünf Stellen (10 000; 123 456; 1 000 000); Zahlen mit höchstens vier ganzzahligen Stellen bleiben ungegliedert (999; 1000; 2500). Das entspricht den amtlichen Beispielen (25 000; 34 000 000 mg gegliedert, 1500 g; 6721 ct ungegliedert). | GI 5 S. 6–7 (gegliederte große, ungegliederte vierstellige Zahlen); GI 6 S. 5 enthält auch ungegliedertes 10000 in Stufenzahl-Nennern. Fünfstellenschwelle und U+202F sind verbindliche Projektregeln; das PDF-Satzbild belegt keinen bestimmten Codepoint | Quelle geprüft; entschieden (E-03e, K-P); technisch korrigiert (Q03, AF14), fachlich abgenommen (FF-F3) |
| Literzeichen (E-03f, E-04) | Geschwungenes Literzeichen ℓ (U+2113): hℓ, ℓ, dℓ, cℓ, mℓ. Deziliter und Zentiliter gehören zum Aufgabenbestand. Umrechnung Hohlmaß–Raummaß: 1 ℓ = 1 dm³, 1 mℓ = 1 cm³. | GI 5 S. 7; GI 6 S. 15 (geschwungenes ℓ) | Quelle geprüft; entschieden; Literzeichen fachlich abgenommen (FF-F3), übrige Einheiten offen (Q15, AF12) |
| Zeit (E-04) | Einheiten a, d, h, min, s; für Grundwissensaufgaben gilt 1 a = 365 d, Schaltjahre werden nicht berücksichtigt. Monate bleiben nach T62 ausgeschlossen; E-04 ändert das nicht. | GI 5 S. 6 | Quelle geprüft; entschieden; Literzeichen fachlich abgenommen (FF-F3), übrige Einheiten offen (Q15, AF12) |
| Direkte Proportionalität (E-09) | Zeichen „~“ (Tilde), z. B. P ~ W; **nicht** „∝“. Proportionalitätsfaktor k als konstanter Quotient. | Zeichenkatalog S. 2–3; GI 6 S. 21 (Proportionalitätszeichen); GI 6 S. 22 (≙ beim Dreisatz) | Quelle geprüft; Dokument korrigiert (MSG-01); im Code kommt „∝“ nicht vor |
| Jahrgangsabgrenzung (E-10) | „Umgekehrt proportional“ erscheint in Zahlenheim weder als Antwortoption oder Distraktor noch in Aufgabentext, Hinweis oder Musterlösung; stattdessen z. B. „nicht direkt proportional“. Nachgewiesene Fundstelle ist eine Musterlösungsbegründung in M06-PROP-01 (Q11). Auch Distraktoren, Hinweise und Begründungen setzen keine Kenntnisse späterer Jahrgangsstufen voraus. | GI 6 S. 20–21 (nur direkte Proportionalität) | entschieden; technisch korrigiert (Q11), fachlich abgenommen (FF-F3) |
| Grundmengen und Lösungsmengen (E-05k) | Zu jeder Variablen gehört eine Grundmenge; sie wird in jeder Termaufgabe angegeben. Zahlenmengen ℕ, ℕ₀, ℤ, ℚ; amtliches GI-Beispiel G = ℚ₀⁺. Lösungsmenge mit Mengenklammern L = {5}; leere Menge ∅ bzw. { }. Eingabe: vorgegebene Mengenklammern, Eingabefeld, ausdrückliche Auswahl der leeren Menge; schulübliche Schreibweise bleibt erhalten. | Zeichenkatalog S. 1; GI 5 S. 2 (G, L, leere Menge); GI 6 S. 17 (endliche Grundmenge), S. 19 (rationale bzw. ganze Grundmengen) | Quelle geprüft; entschieden; technisch korrigiert (Q07, AF05), fachlich abgenommen (FF-F3) |
| Gemischte Zahlen (K-N) | Schreibweise als Ganzzahlanteil mit nachgestelltem Bruch mit waagrechtem Bruchstrich (zwei drei Viertel, KaTeX `2\tfrac{3}{4}`); Bruchanteil vollständig gekürzt. Eingabe über drei getrennte Felder (Ganzzahlanteil, Zähler, Nenner) in derselben Anordnung. Wird eine gemischte Zahl verlangt, ist ein gleichwertiger unechter Bruch `needs_form`. **Negative gemischte Zahlen (R02):** Das Vorzeichen gilt für die gesamte gemischte Zahl: −2 3/4 = −(2 + 3/4) = −11/4 (KaTeX `-2\tfrac{3}{4}`); die Deutung als −2 + 3/4 ist unzulässig, auch in Hinweisen und Musterlösungen. **Unechter Bruchanteil (R04):** Eine Schreibweise wie 2 5/3 ist keine zulässige Endform einer gemischten Zahl; als Eingabe wird sie zuerst auf ihren Wert geprüft (`needs_form` bei gleichem Wert, sonst `incorrect`). **Leeres Ganzzahlfeld (R03):** `invalid_input`, keine Deutung als 0 oder als reiner Bruch. Einzelheiten AF18. | GI 6 S. 2–4 und Zeichenkatalog S. 3 (waagrechter Bruchstrich); negative gemischte Schreibweisen GI 6 S. 4 und S. 17. R02–R04 sind projektinterne Eingabe- und Wertungsregeln | entschieden; nicht implementiert (AF18) |
| Begriff „ggT“ (K-O) | In sichtbaren Inhalten von Zahlenheim (Aufgabenstellungen, Hinweise, Musterlösungen, Rückmeldungen) weder „ggT“ noch „größter gemeinsamer Teiler“; stattdessen z. B. „Suche eine Zahl, durch die Zähler und Nenner teilbar sind.“ oder „Du kannst Zähler und Nenner durch 6 teilen.“ Der interne ggT-Algorithmus bleibt zulässig. | Ausschluss GW5-13 (E-05h) | entschieden; technisch korrigiert (Q16), fachlich abgenommen (FF-F3) |
| Rundung (E-05j) | Rundungsstelle eindeutig angeben (z. B. „auf Hundertstel“); das gerundete Ergebnis wird exakt geprüft, keine allgemeine Toleranz; „≈“ nur dort, wo tatsächlich gerundet wird. | GI 5 S. 4; GI 6 S. 7; Zeichenkatalog S. 2 (≈) | entschieden; nicht implementiert (AF11) |
| Periodische Dezimalzahlen (E-05i) | Periodenstrich über der Periode in Aufgaben und Lösungen; kein Eingabefeld für den Periodenstrich; Bruchantworten exakt. | GI 6 S. 5, S. 7 (Dezimalkomma, Periodenstrich) | entschieden; nicht implementiert (AF15) |
| Formelzeichen O | O ist amtlich **zweifach** belegt: Oberflächeninhalt von Würfel und Quader (GI 6 S. 14) und Koordinatenursprung (GI 5 S. 12; Zeichenkatalog S. 3). Beide Verwendungen sind zulässig; die Bedeutung ergibt sich aus dem Kontext. Innerhalb einer Aufgabe darf O nicht in beiden Bedeutungen vorkommen. | GI 6 S. 14; GI 5 S. 12; Zeichenkatalog S. 3 | Quelle geprüft; der frühere „Dokumentierte Konflikt“ ist geklärt |
| Taschenrechner (E-07) | Zahlenheim und Termstadt: in allen Stufen ohne Taschenrechner; alle Aufgaben müssen ohne Taschenrechner sinnvoll lösbar sein, Schwierigkeit entsteht durch mathematisches Denken, nicht durch aufwendige Zahlenrechnungen. Achsenburg und Wurzelburg: Stufe 1 ohne, Stufen 2 und 3 aufgabenabhängig zulässig. Die Aufgabe gibt an, ob ein Taschenrechner erlaubt ist. **Verbindliche Projektentscheidung, keine amtliche Einzelvorgabe des LehrplanPLUS.** | amtlich für Jgst. 5/6 nicht geregelt; Fachprofil: Kopfrechnen fördern, „an gegebenen Stellen bewusst auf Hilfsmittel wie den Taschenrechner verzichten“ | entschieden; Kennzeichnung je Aufgabe nach Welt und Stufe nicht implementiert (AF13) |
| Schulübliche Fachsprache | Fachbegriffe wie in den GI und an bayerischen Realschulen üblich (z. B. Summand, Minuend, Grundwert, Prozentwert, Prozentsatz, Ursprungshalbgerade, quotientengleich); Arbeitsaufträge mit eindeutigen Operatoren; korrekte Groß- und Kleinschreibung; innerhalb einer Aufgabe einheitliche Begriffe; Variablen stehen für Zahlen, Einheiten werden nicht in Zahlvariablen eingesetzt. | GI 5, GI 6 | entschieden (E-09, AK2–AK4, AK6); technisch korrigiert (Q02, Q06, Q09, Q10, Q12), fachlich abgenommen (FF-F3) |
| Realistische Sachsituationen | Personenzahlen, Geldbeträge, Maße und Zeiten passen zum Kontext (z. B. realistische Klassengrößen, kontextgerechte Beträge) und bleiben ohne Taschenrechner rechenbar. | – | entschieden (E-09, AK5); technisch korrigiert (Q13, Q14), fachlich abgenommen (FF-F3) |

### Schreibregeln in Aufgaben, Hinweisen und Lösungen (FA-1, 22.12.2026; abgenommen, FF-F4)
Für alle Generatoren aller Welten. `buildTask` setzt den mechanischen Teil zentral um (`src/math/generators/schreibweise.ts`), `tests/unit/schreibweisen.test.ts` prüft jede registrierte Familie.

- Der Koeffizient 1 wird nicht geschrieben: x statt 1x, −x statt −1x, x² statt 1x². Ebenso kein Exponent 1 im Ergebnis.
- Das Minuszeichen ist immer „−“ (U+2212), nie der Bindestrich.
- Negative Zahlen stehen in der Rechnung in genau einer Klammer; ein Ergebnis hinter „=“ steht ohne Klammer (2 · (−5) = −10). Positive Zahlen und Brüche werden beim Einsetzen nicht geklammert.
- Ganze Geldbeträge stehen ohne Nachkommastellen (8 €, nicht 8,00 €), alle anderen mit genau zwei (0,50 €, nicht 0,5 €); entschieden in FF-F1.
- Nach 1 steht die Einzahl, auch beim Zeitwort: „1 Kind besucht“, „1 Person nimmt teil“.
- „in … umrechnen“ steht mit der Mehrzahl der Einheit: in Sekunden (s), in Tonnen (t), in Kilometer (km).
- Lösungsschritte ohne Rechenfortschritt (x = 22 ⇒ x = 22) entfallen.

**Quellenhinweis GI 6 S. 23 (Druckfehler, unabhängig bestätigt):** Im amtlichen Dreisatzschema zur Prozentwertberechnung (15 % von 380) steht an beiden Pfeilen von 1 % ≙ 3,8 zu 15 % ≙ 57 der Faktor „· 275“, richtig ist „· 15“, denn 3,8 · 15 = 57; Ausgangswerte und Ergebnis des Beispiels sind richtig. Der früher vermutete Druckfehler ist durch die unabhängige Sichtprüfung von Codex bestätigt (D27, docs/mathe/CURRICULUM_SOURCES.md). Er wird in Aufgaben, Hinweisen und Musterlösungen **nicht** übernommen.

**Quellenhinweis GI 6 S. 19 (Druckfehler, unabhängig visuell bestätigt):** Zur Gleichung x + 8 = 5 mit L = {−3} steht im Original als Einsetzprobe „−3 + 8 = −5 (wahre Aussage)“; mathematisch richtig ist −3 + 8 = 5. Das Verfahren der Einsetzprobe bleibt gültig; die fehlerhafte Beispielrechnung wird in Spielinhalte **nicht** übernommen (GW6-44, docs/mathe/CURRICULUM_SOURCES.md).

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
| waagrechter Bruchstrich bei übereinanderstehendem Zähler und Nenner (KaTeX `\frac{a}{b}` bzw. `\tfrac{a}{b}`) | Bruchdarstellung | Zeichenkatalog S. 3; GI 6 S. 2–4 |
| ℕ, ℕ₀, ℤ, ℚ, ℝ | Zahlenmengen | Zeichenkatalog S. 1 |
| G, L, D, W | Grund-, Lösungs-, Definitions-, Wertemenge | Zeichenkatalog S. 1 |
| { }; M1 \ M2; ∣; ∤ | Mengenschreibweise, Restmenge, Teiler | Zeichenkatalog S. 1 |
| ∣a∣ | Betrag | Zeichenkatalog S. 2 |
| ⇔, ⇒ | äquivalent, daraus folgt | Zeichenkatalog S. 2 · *Korrektur 09.12.2026: Das früher hier mitgenannte „≟“ steht nicht im Zeichenkatalog (MSG-04).* |
| ↦ | ist zugeordnet, wird abgebildet auf | Zeichenkatalog S. 2 · *Korrektur 09.12.2026: früher fälschlich „≙“; „≙“ steht auf S. 3 mit der Bedeutung „entspricht“ (MSG-03).* |
| f(x), T₁, T₂ | Funktionsterm, Terme (Terme werden mit T bezeichnet) | Zeichenkatalog S. 2; GI 6 S. 17 (T(x) = 0,5·x + 2) |
| ~ (Tilde) | direkt proportional, ähnlich zu | Zeichenkatalog S. 2; GI 6 S. 21 (P ~ W) · *Korrektur 09.12.2026 (D27, MSG-01): früher fälschlich „∝“.* |
| ≙ (Dreisatz) | „entspricht“ im Dreisatzschema | GI 6 S. 21–23 |
| u, A, V | Umfang, Flächeninhalt, Volumen | Zeichenkatalog S. 4 |
| O | Oberflächeninhalt von Würfel und Quader | GI 6 S. 14 (O = 6·a·a); zugleich Koordinatenursprung (Zeichenkatalog S. 3, GI 5 S. 12) – beide Bedeutungen amtlich, siehe Abschnitt D27 |
| P(x∣y), O(0∣0) | Punkt mit Koordinaten x und y; Ursprung | Zeichenkatalog S. 3; GI 5 S. 12 |
| AB mit Überstrich (Strecke), AB mit Überstrich in Betragsstrichen (Länge) | Strecke und Streckenlänge | Zeichenkatalog S. 4 · *Korrektur 09.12.2026 (D27, MSG-02): Früher stand hier, der Überstrich bezeichne die Länge. AB ohne Überstrich ist die Gerade durch A und B (S. 3).* |
| ⊥, ∥ | senkrecht auf, parallel zu | Zeichenkatalog S. 4 |
| GW, PW, p | Grundwert, Prozentwert, Prozentsatz | GI 6 S. 22–23 |
| k | Proportionalitätsfaktor (k = P/W) | GI 6 S. 21 |
| ggT, kgV | größter gemeinsamer Teiler, kleinstes gemeinsames Vielfaches | GI 5 S. 5 · *Seit D27 (E-05h, K-O): GW5-13/14 ausgeschlossen; „ggT“ wird in sichtbaren Inhalten von Zahlenheim nicht verwendet (Q16).* |
| Prozent (%) | Prozentrechnung | Zeichenkatalog S. 3; GI 6 S. 22 |

**Dokumentierter Konflikt (historisch; geklärt am 09.12.2026 durch Sichtprüfung der amtlichen Quellen, D27 – O ist für Oberfläche und Koordinatenursprung amtlich belegt):** Die Planungsbezeichnung „O = Oberflächeninhalt“ ist im offiziellen Zeichenkatalog nicht verzeichnet (dort ist O der Koordinatenursprung); die Schreibweise O = 6·a·a ist jedoch in den Grundlegenden Inhalten 6, S. 14, amtlich belegt. Für P2.2.3 (Oberflächeninhalt) ist vor Implementierung die Verwendung von O gegen die Koordinatenursprungs-Bedeutung abzuwägen und mit dem Game Director abzustimmen. Eingabesyntax bleibt von der sichtbaren Darstellung getrennt: Schülerinnen und Schüler geben kein LaTeX und keine typografischen Sonderzeichen ein (vgl. docs/mathe/MATH_VALIDATION.md).

## Darstellung in Aufgaben (P2.2.1.1, 04.12.2026)
- Anweisung bzw. Sachkontext im Text (`prompt`), der Rechenausdruck separat als Formel (`promptFormula`, waagrechter Bruchstrich); kein doppelter Ausdruck im Text.
- Typografisches Minus (−), Multiplikationspunkt (·), Divisionsdoppelpunkt (:); negative Zahlen in Rechnungen und Hinweisen geklammert; keine Schrägstrich-Brüche in sichtbaren Texten (Schrägstrich nur in Eingaben der Schülerinnen und Schüler).
- Fachsprache: „Zielnenner“, „Nenner“, „Zähler“, „kleinster gemeinsamer Nenner“ (ausgeschrieben, keine Abkürzung „kgN“ im sichtbaren Text), Arbeitsauftrag „Rechne schrittweise.“; Erweitern/Kürzen mit „von null verschieden“ und „die beide teilt“.
- „bereits vollständig gekürzt“ nur mit belegtem ggT = 1. *(Seit K-O, D27: Der Beleg erfolgt intern; sichtbar wird er ohne den Begriff „ggT“ formuliert, z. B. „Zähler und Nenner haben keinen gemeinsamen Teiler außer 1“. Technisch umgesetzt mit MA-1 (15.12.2026, Q16): „Zähler 5 und Nenner 6 haben keinen gemeinsamen Teiler außer 1“; der Kürzungsfaktor wird als „Zähler 12 und Nenner 18 sind beide durch 6 teilbar“ begründet. Fachliche Abnahme ausstehend.)*
- Eine KaTeX-Oberfläche ist in diesem Paket nicht enthalten; die Strings sind für die spätere Anzeige (P2.3) vorgesehen.

## Größen und Maßstab (P2.2.2, 04.12.2026)
Belegt am Zeichenkatalog (Stand 12.07.2022, S. 3–4) und an den Grundlegenden Inhalten 5 (Stand 23.04.2025, S. 6–7).

| Schreibweise | Verwendung | Beleg |
|---|---|---|
| `25 cm`, `3,23 €`, `2 h 35 min` | Größenangabe = Maßzahl + Leerzeichen + Maßeinheit; gemischte Angabe mit einem Leerzeichen zwischen beiden Einheiten | GI 5 S. 6–7 |
| € , ct , t , kg , g , mg , km , m , dm , cm , mm , d , h , min , s , hl , l , ml | Einheitenzeichen dieses Pakets (Implementierungsstand) · *Ab D27 verbindlich: ℓ statt l (hℓ, ℓ, mℓ), zusätzlich dℓ, cℓ und a (E-03f, E-04); technische Korrektur ausstehend (Q15)* | GI 5 S. 6–7 (amtlich mit ℓ) |
| `1 : 25 000`, `4 : 1` | Maßstab als Verhältnis mit Leerzeichen um den Doppelpunkt; gesuchte Zahl in der Form „1 : ?“ bzw. „? : 1“ | GI 5 S. 6–7 (amtlich „Maßstab 1 : 25 000“, „Maßstab 4 : 1“) |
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
  Brüche erscheinen als KaTeX-Brüche mit waagrechtem Bruchstrich.

## Sachaufgaben – Qualitätskriterien (P2.2.2.1, 04.12.2026)
Mathematische Korrektheit, fachliche Eindeutigkeit, Alltagsrealismus und didaktischer Mehrwert (Details: docs/mathe/TASK_GENERATORS.md). Gegenstand und Größe müssen zusammenpassen; höhere Stufen brauchen zusätzliche mathematische Anforderungen. Einheitennamen stehen grammatisch passend („in Kilometern“, „in Sekunden“); Geldbeträge in Sachtexten dürfen zwei Nachkommastellen haben (2,50 €), die Eingabe bleibt wertbasiert.

## Hinweise (P2.2.2.2, 04.12.2026)
Hinweise dürfen die richtige Antwort oder ihre Position nicht verraten: keine Optionsliste im Hinweis, auch nicht mit gemischter Anzeigereihenfolge (die interne Reihenfolge beginnt stets mit der richtigen Antwort). Hinweise führen mit passenden Vergleichsgrößen und Denkstrategien zur Lösung, z. B. „Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 ml), aber deutlich weniger als eine Milchpackung (1 l).“ Gleichungen in Hinweisen sind ebenso einheitenkorrekt wie in Musterlösungen.

## Geometrie und Abbildungen (P2.2.3, 05.12.2026)
- **Rechte Winkel** werden ausschließlich als 90°-Winkelbogen mit einem Punkt auf der Winkelhalbierenden gekennzeichnet; keine Quadratmarkierung (amtlicher Beleg: GI 5 S. 11; dort auch die positive Winkelorientierung gegen den Uhrzeigersinn). Jeder markierte Winkel misst tatsächlich 90° (maschinell geprüft).
- **Linienstile** unterscheiden sich im Strichmuster, nicht nur in der Farbe: Begrenzung durchgezogen dick; Höhe durchgezogen dünn; Diagonale Strich-Punkt; Hilfslinie gestrichelt; Verlängerung der Grundseite gepunktet; verdeckte Kante im Schrägbild kurz gestrichelt.
- **Beschriftung:** 16 px Schrift im Bild (Figur höchstens 340 × 280 px, gleichmäßig skaliert), Eckpunkte gegen den Uhrzeigersinn, weißer Textrand, kein Text auf einer Linie; Streckennamen mit Überstreichung (`AM` als \overline{AM}); Maße mit Einheit („8 cm“). **Gesuchte Größen** stehen nur mit Bezeichnung oder „?“ in der Abbildung, nie mit Wert; Titel und Beschreibung der Abbildung nennen nie die Lösung.
- **Flächenkennzeichnung:** Teilflächen zusammengesetzter Figuren sind einheitlich getönt, Aussparungen schraffiert (ohne zusätzliche Kennzeichnung); Netze sind einheitlich gefüllt.
- **Schrägbild:** Vorderfläche unverzerrt, Tiefenkanten unter 45° mit halber Länge; die drei verdeckten Kanten gestrichelt.
- **Formelzeichen:** u (Umfang), A (Flächeninhalt), O (Oberflächeninhalt); Seiten a, b, c, parallele Seiten eines Trapezes a und c mit Höhe h, Diagonalen e und f mit Schnittpunkt M, Höhen h_a, h_b in KaTeX. Im Klartext keine Indizes (kein „A_1“, „h_a“): „erste/zweite Teilfläche“, „zugehörige Höhe“.
- **Gleichungsketten** sind einheitenkorrekt (`A = \tfrac{1}{2} \cdot 6\ \text{cm} \cdot 8\ \text{cm} = \tfrac{1}{2} \cdot 48\ \text{cm}^{2} = 24\ \text{cm}^{2}`); Summenzeilen ohne Formelzeichenpräfix. Flächeneinheiten werden schrittweise mit dem Faktor 100 umgerechnet (mm² – cm² – dm² – m² – a – ha – km²).
- **Seitenlängen schräger Seiten** werden nur angegeben oder als Ablenker verwendet, nie berechnet (kein Satz des Pythagoras).
- Die Notation (O, u, Höhenbezeichnung) folgt den Auftragsvorgaben; der Abgleich mit dem Zeichenkatalog ist offen (docs/mathe/CURRICULUM_SOURCES.md, DECISIONS.md O14). *Stand 09.12.2026 (D27):* u, A und O sind amtlich bestätigt; Höhen nach E-03a kontextabhängig (g/h oder a/h_a); Streckenlängen nach E-03b mit Betragsstrichen (die Beschriftung einer Strecke in der Abbildung mit Überstrich bleibt zulässig); Rautenseite a (E-03c). Offen bleiben die technische Korrektur (Q04, Q05), die Sichtprüfung der gerenderten Abbildungen und die fachliche Abnahme (O14).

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

## Jahrgangsstufe 7 (W2-4, W2-5, 21.12.2026; Aufgaben fachlich freigegeben, FF-F4)
- **Potenzen:** negative Basis in Klammern, (−3)⁴, ohne Klammer gehört das Minus nicht zur Basis, −3⁴. Hochzahl und Exponent werden gleichbedeutend verwendet.
- **Vektoren:** Spaltenschreibweise mit Pfeil über den Punkten, Regel „Spitze minus Fuß“, Gegenvektor mit Stern. Punkte als P(3 | −2), Bildpunkte mit Strich.
- **Ungleichungen:** Zeichen <, >, ≤, ≥. Lösungsmenge als Intervall mit eckigen Klammern: ]−∞; 3], [−2; ∞[. Eine nach außen zeigende Klammer schließt den Rand aus.
- **Entspricht-Zeichen** ≙ beim Dreisatz mit Prozentangaben.
- **Geldbeträge:** ganze Euro ohne Nachkommastellen, sonst zwei Nachkommastellen.
