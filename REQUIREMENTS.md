# Qualitäts- und Anforderungsregister

**Stand 09.12.2026 (DECISIONS.md D27, E-09; ergänzt um die Entscheidungen K-L bis K-P).** Dieses Register enthält die verbindlichen Akzeptanzkriterien für mathematische Aufgaben, die Qualitätsbefunde Q01–Q16 zu den vorhandenen Generatorfamilien, die dokumentarisch korrigierten Befunde zum mathematischen Styleguide und die fachlichen Anforderungen AF01–AF18, die aus den Entscheidungen E-01 bis E-10 und K-N entstehen.

**Abgrenzung:**
- Das Register ist **keine Implementierungsplanung, keine Roadmap und keine Architekturfestlegung.** Es beschreibt, *was* fachlich gelten muss, nicht *wie* und *wann* es umgesetzt wird. Umsetzungsaufträge erteilt der Game Director gesondert; die Roadmap bleibt pausiert (D25).
- Kein Befund und keine Anforderung ist im Anwendungscode umgesetzt. „Konzeptionell entschieden“ heißt: Die Zielanforderung steht fest, die technische Umsetzung fehlt.
- Herkunft der Befunde: fachlicher Analysebericht „Zahlenheim-Grundwissensanalyse“ vom 09.12.2026 (geprüfter Stand `751052c`, Stichprobe 25 Familien × 3 Niveaus × 400 Seeds); Datei- und Zeilenangaben beziehen sich auf diesen Stand.

**Warum ein eigenes Dokument:** Die Befunde und Anforderungen betreffen gleichzeitig Generatoren (`TASK_GENERATORS.md`), Notation (`MATH_STYLE_GUIDE.md`), Validierung (`MATH_VALIDATION.md`), Missionszusammenstellung und Aufgabenoverlay. Keines dieser Dokumente deckt alle Bereiche ab; `TASKS.md` ist ein Aufgabenregister der pausierten Roadmap. Ein eigenes Register hält Anforderungen und Planung sauber getrennt und gibt jedem Eintrag eine stabile Referenz.

**Stabile Referenzen:** AK1–AK8 (Akzeptanzkriterien), Q01–Q16 (Qualitätsbefunde; Q16 neu nach K-O), MSG-01 bis MSG-04 (Styleguide-Befunde), AF01–AF18 (Anforderungen; AF18 neu nach K-N). Kompetenz-IDs (GW5-nn, GW6-nn, EZ-nn) verweisen auf `CURRICULUM.md`.

## 1. Akzeptanzkriterien für mathematische Aufgaben (E-09)
Verbindlich für jede künftige Aufgabenfamilie und für die fachliche Abnahme der vorhandenen Familien. Eine Aufgabe erfüllt die Kriterien nur, wenn alle acht erfüllt sind; mathematische Fehler bleiben Releaseblocker (`AGENTS.md`).

| ID | Kriterium | Prüfbar daran, dass … |
|---|---|---|
| AK1 | Mathematische Korrektheit | erwartete Antwort, Hinweise und Musterlösung für alle Parameter exakt stimmen und unabhängig nachgerechnet sind |
| AK2 | Fachlich korrekte, schulübliche Notation | die Schreibweisen `MATH_STYLE_GUIDE.md` (Stand D27) und dem amtlichen Zeichenkatalog folgen, einschließlich der stufenabhängigen Malpunktregel (E-03d) |
| AK3 | Verständliche hochdeutsche Sprache | Texte rechtschreiblich und grammatisch korrekt sind, auch an Parametergrenzen (z. B. Anzahl 1) |
| AK4 | Eindeutige Aufgabenstellung und Operatoren | genau eine Lösung erwartet wird und der Operator (berechne, bestimme, gib an, wähle aus, ordne …) die geforderte Tätigkeit und Antwortform eindeutig nennt; bei Rundung ist die Rundungsstelle angegeben (E-05j) |
| AK5 | Realistische und plausible Sachsituationen | Größenordnungen von Personenzahlen, Geldbeträgen, Maßen und Zeiten zum Kontext passen |
| AK6 | Übereinstimmung von Aufgabenstellung, Abbildung, Hinweisen und Musterlösung | Bezeichnungen, Werte, Einheiten und Begriffe in allen Teilen identisch verwendet werden |
| AK7 | Fachlich sinnvolle Schwierigkeitszuordnung | die Aufgabe der didaktischen Schwierigkeitsstufe nach E-01 entspricht, keine Inhalte späterer Jahrgangsstufen voraussetzt (E-02, E-10) und ohne Taschenrechner sinnvoll lösbar ist, wo die Projektregel E-07 keinen erlaubt |
| AK8 | Nachvollziehbare Quellen- und Kompetenzzuordnung | jede Familie und Variante mindestens einer Referenzkompetenz in `CURRICULUM.md` (oder einer zugelassenen Ergänzung) mit amtlicher Quelle zugeordnet ist |

## 2. Qualitätsbefunde Q01–Q16
Q01–Q15 stammen aus dem Analysebericht (E-09); Q16 ist ein neuer Korrekturbedarf aus der Entscheidung K-O.

**Status aller Befunde:** offen; im Anwendungscode **nicht** behoben (D27 erlaubt nur die Dokumentation). Wo eine Notationsfrage durch D27 entschieden ist, steht dies beim Befund. Ein Befund wird erst nach technischer Korrektur, Test und fachlicher Prüfung geschlossen.

### Übersicht
| ID | Befund | Art | Betroffene Generatorfamilien | Betroffene Kompetenzen | Status |
|---|---|---|---|---|---|
| Q01 | Unnötige Doppelklammern | Notation | M05-INT-03 | GW5-06, GW5-23 | offen |
| Q02 | Rechtschreibfehler und Kleinschreibung | Sprache | M05-GRO-03 | EZ-02 | offen |
| Q03 | Fehlende Tausendergliederung | Notation | M05-GRO-04, Flächenumrechnungen in M05-GEO-02/03; querschnittlich zu prüfen | GW5-42, GW5-43 | offen; Zielnotation entschieden (E-03e) |
| Q04 | Strecke und Streckenlänge verwechselt | Notation | M05-GEO-01, M05-GEO-03, M06-GEO-04 | GW5-43, GW5-44, GW5-46, GW6-30, EZ-04, EZ-05 | offen; Zielnotation entschieden (E-03b) |
| Q05 | Rautenseite s statt a | Notation | M06-GEO-04 | GW6-30 | offen; Zielnotation entschieden (E-03c) |
| Q06 | Uneinheitliche Begriffe innerhalb einer Aufgabe | Sprache | M06-GEO-06 | GW6-31 | offen |
| Q07 | Fehlende Grundmengen bei Termen | Fachlich | M06-ALG-01 | GW6-36, GW6-37, GW6-38 | offen |
| Q08 | Malpunkt nicht nach Schwierigkeitsstufe | Notation | M06-ALG-01 (nachgewiesen); M06-ALG-02, M06-ALG-03, M06-PROP-01 zu prüfen | GW6-37, GW6-38, GW6-40 | offen; Zielnotation entschieden (E-03d) |
| Q09 | Zahlvariable mit Einheit verbunden | Fachlich | M06-ALG-01 | GW6-37, GW6-40 | offen |
| Q10 | Fehlerhafte Aufgabenformulierung | Sprache/Operator | M06-ALG-03 | GW6-44 | offen |
| Q11 | Jahrgangsfremde Antwortoption | Jahrgangsabgrenzung | M06-PROP-01 | GW6-46 | offen bis zur technischen Korrektur; Ziel entschieden (E-10) |
| Q12 | Sprachliche Fehler in Sachaufgaben | Sprache | M06-PROP-02, M06-ALG-01 | GW6-37, GW6-49, GW6-50 | offen |
| Q13 | Unrealistische Klassen- und Personenzahlen | Realitätsbezug | M06-PROP-03 | GW6-53, GW6-54, GW6-55 | offen |
| Q14 | Unrealistische Geldbeträge | Realitätsbezug | M06-PROP-03 | GW6-53, GW6-54, GW6-55 | offen |
| Q15 | Literzeichen und fehlende Einheiten | Notation/Umfang | `src/math/units.ts` (zentral); M05-GRO-01/02/03/05, M06-ALG-03, M06-PROP-01/02/03 | GW5-36, GW5-38, GW5-41, GW6-49, GW6-50, GW6-53, GW6-54, GW6-55, EZ-01, EZ-02, EZ-03 | offen; Zielnotation und Umfang entschieden (E-03f, E-04) |
| Q16 | Sichtbarer Begriff „ggT“ in Hinweisen und Musterlösungen | Sprache/Jahrgangsabgrenzung | M06-FRAC-01; M06-FRAC-02 (über die gemeinsame Musterlösung `simplifySteps`) | GW6-04, GW6-05 | offen; Ziel entschieden (K-O) |

Die Spalte „Betroffene Kompetenzen“ stimmt mit der Spalte „Q-Befunde“ in `CURRICULUM.md` überein. Bei Q03, Q08 und Q15 können weitere Familien betroffen sein; das ist bei der Korrektur zu prüfen.

### Q01 – Unnötige Doppelklammern
- **Beschreibung:** In M05-INT-03, Generatorniveau 3 (Variante `klammern-produkt`), erscheinen Doppelklammern wie „((−4))“; in der Stichprobe in 353 von 1000 Aufgaben. Mathematisch korrekt, schulisch unüblich.
- **Zielanforderung:** Negative Zahlen werden genau einmal geklammert; keine Klammer umschließt ausschließlich einen bereits geklammerten Ausdruck (GI 5 S. 3, S. 13–15).
- **Akzeptanzkriterien:** In Aufgabentext, Formel, Hinweisen und Musterlösung aller Varianten und Niveaus kommt kein redundantes Klammerpaar vor (Stichprobe über alle Seeds der Prüfmenge); Werte und erwartete Antworten bleiben unverändert.
- **Abhängigkeiten:** keine.

### Q02 – Rechtschreibfehler und Kleinschreibung
- **Beschreibung:** M05-GRO-03 erzeugt „länge je stück“ bzw. „preis je stück“, weil der Spaltentitel kleingeschrieben eingefügt wird (`gro03.ts:473`, `toLowerCase`).
- **Zielanforderung:** Korrekte Rechtschreibung einschließlich Groß- und Kleinschreibung in allen sichtbaren Texten.
- **Akzeptanzkriterien:** Keine Substantive in Kleinschreibung; sprachliche Durchsicht aller Textvorlagen der Familie.
- **Abhängigkeiten:** keine.

### Q03 – Fehlende Tausendergliederung
- **Beschreibung:** Große Zahlen erscheinen ohne Gliederung, z. B. „1 : 50000“ (M05-GRO-04) und „15000 mm²“ (Flächenumrechnung). Die gemeinsame Zahlformatierung gliedert nicht; daher sind alle Familien betroffen, die große Zahlen anzeigen.
- **Zielanforderung (E-03e):** Gliederung durch geschützte schmale Leerzeichen (25 000), keine Tausenderpunkte, Dezimalkomma. Numerische Eingaben ohne Gliederung bleiben zulässig.
- **Zielanforderung (K-P):** Gegliedert werden die ganzzahligen Stellen **ab fünf Stellen** mit dem schmalen geschützten Leerzeichen U+202F (10 000; 123 456; 1 000 000). Zahlen mit höchstens vier ganzzahligen Stellen bleiben ungegliedert (999; 1000; 2500).
- **Akzeptanzkriterien:** Jede angezeigte Zahl mit fünf oder mehr ganzzahligen Stellen ist in Text, Formel, Abbildung, Hinweis und Musterlösung in Dreiergruppen mit U+202F gegliedert, vierstellige Zahlen sind es nicht; kein Zeilenumbruch innerhalb einer Zahl; keine Tausenderpunkte; die Eingabe „25000“ wird weiterhin als richtig gewertet. *(Historisch: Bis K-P war die Schwelle offen.)*
- **Abhängigkeiten:** AF14.

### Q04 – Strecke und Streckenlänge verwechselt
- **Beschreibung:** Streckenlängen werden mit Überstrich geschrieben, z. B. `\overline{AM} = 7 cm` (M06-GEO-04; ebenso in M05-GEO-01 und M05-GEO-03). Nach Zeichenkatalog S. 4 bezeichnet der Überstrich die Strecke, die Länge steht in Betragsstrichen.
- **Zielanforderung (E-03b):** Strecke: AB mit Überstrich. Streckenlänge: AB mit Überstrich in Betragsstrichen. Ein Überstrich allein bezeichnet keine Länge.
- **Akzeptanzkriterien:** Jede Gleichung oder Angabe einer Länge verwendet Betragsstriche; der Überstrich allein steht nur für die Strecke als Objekt; Abbildung, Text, Hinweise und Musterlösung sind konsistent.
- **Abhängigkeiten:** visuelle Prüfung der gerenderten Abbildungen (O14).

### Q05 – Rautenseite s statt a
- **Beschreibung:** M06-GEO-04 bezeichnet die Seitenlänge der Raute mit „s“.
- **Zielanforderung (E-03c):** Die Seitenlänge einer Raute heißt a (GI 5 S. 10).
- **Akzeptanzkriterien:** Keine Rautenseite mit s in Text, Formel, Abbildung, Hinweis oder Musterlösung.
- **Abhängigkeiten:** O14 (visuelle Prüfung).

### Q06 – Uneinheitliche Begriffe innerhalb einer Aufgabe
- **Beschreibung:** In M06-GEO-06 wechseln „Kiste“ und „Karton“ innerhalb derselben Aufgabe (`geo09.ts:157/168`).
- **Zielanforderung:** Jeder Gegenstand trägt innerhalb einer Aufgabe genau eine Bezeichnung (AK6).
- **Akzeptanzkriterien:** Text, Abbildungsbeschreibung, Hinweise und Musterlösung verwenden denselben Begriff; Prüfung aller Sachvorlagen.
- **Abhängigkeiten:** keine.

### Q07 – Fehlende Grundmengen bei Termen
- **Beschreibung:** Termwertaufgaben in M06-ALG-01 nennen keine Grundmenge (in der Stichprobe 910 Aufgaben), obwohl GI 6 S. 17 zu jeder Variablen eine Grundmenge verlangt.
- **Zielanforderung:** Jede Aufgabe mit Variable nennt die Grundmenge; alle Einsetzungen stammen aus ihr. Notation nach Zeichenkatalog S. 1 (ℕ, ℕ₀, ℤ, ℚ; amtliches GI-Beispiel G = ℚ₀⁺).
- **Akzeptanzkriterien:** G ist in jeder Termaufgabe sichtbar angegeben; jeder Einsetzwert liegt in G; Hinweise und Musterlösung verwenden dieselbe Grundmenge.
- **Abhängigkeiten:** keine.

### Q08 – Malpunkt nicht nach Schwierigkeitsstufe
- **Beschreibung:** M06-ALG-01 schreibt Produkte aus Koeffizient und Variable ohne Malpunkt („6x“; 443 von 631 Formeln der Stichprobe), andere Formeln derselben Familie mit Malpunkt. Die Generatoren kennen die didaktische Schwierigkeitsstufe nicht.
- **Zielanforderung (E-03d):** Stufe 1: Malpunkt zwischen Koeffizient und Variable sowie vor Klammern ausdrücklich setzen. Stufen 2 und 3: Malpunkt weglassen, sofern mathematisch eindeutig und zulässig. Zwischen zwei Zahlen steht immer ein Malpunkt. Maßgeblich ist die didaktische Schwierigkeitsstufe der Mission, nicht das Generatorniveau. **Q08 wird nicht durch pauschales Setzen aller Malpunkte erledigt.**
- **Akzeptanzkriterien:** In Aufgaben der Stufe 1 hat jede Verbindung Koeffizient–Variable und jedes Produkt vor einer Klammer einen Malpunkt; in Stufe 2 und 3 entfällt er dort einheitlich, wo die Schreibweise eindeutig ist; Zahl · Zahl immer mit Malpunkt; Aufgabe, Hinweise und Musterlösung folgen innerhalb einer Aufgabe derselben Regel.
- **Abhängigkeiten:** AF01, AF04.

### Q09 – Zahlvariable mit Einheit verbunden
- **Beschreibung:** M06-ALG-01 setzt in Sachkontexten Größen in Zahlvariablen ein („x = 9 cm“), obwohl x als Zahl definiert ist.
- **Zielanforderung:** Variablen stehen für Zahlen (Maßzahlen); Einheiten stehen in der Beschreibung des Terms oder im Antwortsatz, nicht in der Einsetzung.
- **Akzeptanzkriterien:** Einsetzungen haben die Form „x = 9“, wenn x eine Maßzahl ist; Bedeutung und Einheit der Variable sind im Text angegeben.
- **Abhängigkeiten:** keine.

### Q10 – Fehlerhafte Aufgabenformulierung
- **Beschreibung:** M06-ALG-03 enthält den ungrammatischen Auftrag „Rechnerisch rückwärts und gib die Zahl an.“ (`alg03.ts:603`).
- **Zielanforderung:** Grammatisch korrekter Arbeitsauftrag mit eindeutigem Operator (AK3, AK4).
- **Akzeptanzkriterien:** Jeder Arbeitsauftrag ist ein vollständiger Satz mit eindeutigem Operator; Durchsicht aller Auftragstexte der Familie.
- **Abhängigkeiten:** keine.

### Q11 – Jahrgangsfremde Antwortoption
- **Beschreibung:** M06-PROP-01 verwendet „umgekehrt proportional“ (`prop01.ts:178`). Der Begriff gehört nicht zum Grundwissen 6.
- **Zielanforderung (E-10):** Die Antwortoption „umgekehrt proportional“ wird aus Zahlenheim entfernt; stattdessen werden fachlich geeignete Formulierungen wie „nicht direkt proportional“ verwendet. Aufgaben, Distraktoren, Begründungen und Hinweise setzen keine Kenntnisse späterer Jahrgangsstufen voraus.
- **Akzeptanzkriterien:** Der Begriff kommt in keinem sichtbaren Text von Zahlenheim vor; nicht proportionale Gegenbeispiele bleiben mathematisch korrekt begründet.
- **Abhängigkeiten:** AF17. **Bleibt offen bis zur technischen Korrektur.**

### Q12 – Sprachliche Fehler in Sachaufgaben
- **Beschreibung:** M06-PROP-02 erzeugt „Bei einer Stichprobe von … Losen waren 1 Gewinn“ (`prop02.ts:715`) und verwendet die generische Formulierung „Wert für eine einzelne Einheit“. Im Analysebericht ist bei M06-ALG-01 zusätzlich die Formulierung „… Kaution, die mitgerechnet wird“ (`alg01.ts:296`) vermerkt.
- **Zielanforderung:** Grammatisch korrekte Sachtexte für alle Parameterwerte; konkrete, kontextbezogene Bezeichnungen statt Platzhalterformulierungen (AK3, AK5).
- **Akzeptanzkriterien:** Numerus und Kasus stimmen für alle Parameterwerte, insbesondere für 1; jede Sachvorlage ist sprachlich durchgesehen.
- **Abhängigkeiten:** keine.

### Q13 – Unrealistische Klassen- und Personenzahlen
- **Beschreibung:** M06-PROP-03 erzeugt z. B. „In einer Klasse sind es 600 Kinder“ (`prop03.ts:557/667`); in der Stichprobe hatten 394 von 689 Klassenaufgaben mehr als 35 Kinder, bis zu 3000.
- **Zielanforderung:** Personenzahlen passen zum Kontext (Klasse, Jahrgangsstufe, Schule, Verein); AK5.
- **Akzeptanzkriterien:** Für jeden Personenkontext ist ein realistischer Wertebereich festgelegt und dokumentiert; eine Stichprobe über alle Seeds der Prüfmenge enthält keine Werte außerhalb. Die konkreten Grenzwerte werden bei der Korrektur dokumentiert und vom Game Director fachlich geprüft.
- **Abhängigkeiten:** keine.

### Q14 – Unrealistische Geldbeträge
- **Beschreibung:** M06-PROP-03 erzeugt z. B. Gemeindeausgaben von 30,20 € „für den Sportplatz“ (`prop03.ts:483`).
- **Zielanforderung:** Geldbeträge passen in ihrer Größenordnung zum Kontext (AK5).
- **Akzeptanzkriterien:** Jede Geldvorlage hat einen dokumentierten, kontextgerechten Wertebereich; Stichprobe ohne Ausreißer; weiterhin ohne Taschenrechner lösbar (E-07).
- **Abhängigkeiten:** keine.

### Q15 – Literzeichen und fehlende Einheiten
- **Beschreibung:** Liter erscheint als „l“ (Einheitentabelle `src/math/units.ts`, damit alle Familien mit Hohlmaßen). Deziliter, Zentiliter und das Jahr fehlen im Aufgabenbestand (T62), obwohl GI 5 S. 6–7 sie nennen.
- **Zielanforderung (E-03f, E-04):** Verbindlich ist das geschwungene Literzeichen ℓ mit hℓ, ℓ, dℓ, cℓ und mℓ. Deziliter und Zentiliter werden aufgenommen; das Jahr wird ergänzt mit 1 a = 365 d, ohne Schaltjahre. Die Umrechnung zwischen Hohlmaßen und Raummaßen gehört zum Zielumfang.
- **Akzeptanzkriterien:** Kein „l“ als Literzeichen in Text, Formel, Abbildung, Hinweis oder Musterlösung; dℓ, cℓ und a kommen in Umrechnungsaufgaben vor; jede Jahresumrechnung verwendet 365 d; Umrechnungen 1 ℓ = 1 dm³ und 1 mℓ = 1 cm³ sind exakt.
- **Abhängigkeiten:** AF12.

### Q16 – Sichtbarer Begriff „ggT“ in Hinweisen und Musterlösungen
- **Beschreibung:** Nach K-O wird der Begriff „ggT“ bzw. „größter gemeinsamer Teiler“ in sichtbaren Inhalten von Zahlenheim vermieden (GW5-13 ist nach E-05h ausgeschlossen). Im Stand `751052c` erscheint er sichtbar in M06-FRAC-01: Hinweis 2 zum Kürzen („am besten den größten gemeinsamen Teiler“, Formel `ggT(n; d) = ?`, `frac01.ts:122–123`) sowie Hinweis 1 und 2 zum Erweitern auf einen Zielnenner (`frac01.ts:242`, `frac01.ts:246`). Außerdem enthält die gemeinsame Musterlösung `simplifySteps` (`helpers.ts:200`, `helpers.ts:207`: „Größten gemeinsamen Teiler … bestimmen“, Formel `ggT(…) = …`) den Begriff; sie wird von M06-FRAC-01 und M06-FRAC-02 verwendet. Das Vorkommen in M06-FRAC-02 wurde bei der Dokumentation von K-O am Code festgestellt (Lesezugriff, keine Codeänderung). Interne Kommentare und Algorithmen (`rational.ts`, `validation.ts`, `types.ts`) sind nicht sichtbar und nicht betroffen.
- **Zielanforderung (K-O):** In Aufgabenstellungen, Hinweisen, Musterlösungen und Rückmeldungen von Zahlenheim kommen weder „ggT“ noch „größter gemeinsamer Teiler“ vor. Stattdessen verständliche Formulierungen zur gemeinsamen Teilbarkeit und zum Kürzen, z. B. „Suche eine Zahl, durch die Zähler und Nenner teilbar sind.“ oder „Du kannst Zähler und Nenner durch 6 teilen.“ Der interne ggT-Algorithmus zur Berechnung, Kürzung und Validierung bleibt unverändert zulässig.
- **Akzeptanzkriterien:** Eine Volltextprüfung aller sichtbaren Texte und Formeln der Familien M06-FRAC-01 und M06-FRAC-02 über alle Varianten, Niveaus und die Seeds der Prüfmenge findet weder „ggT“ noch „größte(r/n) gemeinsame(n) Teiler“; die Musterlösung nennt den konkreten Kürzungsfaktor und führt weiterhin zum vollständig gekürzten Bruch; erwartete Antworten und Validierung bleiben unverändert; die übrigen Familien sind auf sichtbare Vorkommen geprüft.
- **Abhängigkeiten:** K-O (entschieden); keine Änderung am internen Algorithmus.

## 3. Befunde zum mathematischen Styleguide (in diesem Stand dokumentarisch korrigiert)
| ID | Befund | Beleg | Status |
|---|---|---|---|
| MSG-01 | „∝“ als Zeichen für „direkt proportional“ angegeben | amtlich ist die Tilde „~“ (Zeichenkatalog S. 2: „direkt proportional, ähnlich zu“; GI 6 S. 21: P ~ W); im Anwendungscode kommt „∝“ nicht vor | in `MATH_STYLE_GUIDE.md` korrigiert (D27, E-09) |
| MSG-02 | Überstrich als Bezeichnung der Streckenlänge angegeben | Zeichenkatalog S. 4: AB mit Überstrich = Strecke; in Betragsstrichen = Länge der Strecke | in `MATH_STYLE_GUIDE.md` korrigiert (D27, E-03b, E-09) |
| MSG-03 | „≙“ mit der Bedeutung „ist zugeordnet, wird abgebildet auf“ und Beleg Zeichenkatalog S. 2 angegeben | bei der Sichtprüfung am 09.12.2026 festgestellt: S. 2 führt dafür „↦“; „≙“ steht auf S. 3 mit der Bedeutung „entspricht“ | in `MATH_STYLE_GUIDE.md` korrigiert (Quellenbeleg) |
| MSG-04 | „≟“ als Zeichen des Zeichenkatalogs S. 2 angegeben | bei der Sichtprüfung am 09.12.2026 nicht im Zeichenkatalog gefunden | in `MATH_STYLE_GUIDE.md` als nicht amtlich belegt gekennzeichnet |

MSG-03 und MSG-04 gehen über den Analysebericht hinaus; sie beruhen auf der erneuten Sichtprüfung des Zeichenkatalogs (`CURRICULUM_SOURCES.md`, Abschnitt „Quellenabgleich 09.12.2026“). Eine Auswirkung auf den Anwendungscode ist nicht geprüft.

## 4. Anforderungen aus E-01 bis E-10 und K-N
**Status aller Anforderungen:** konzeptionell entschieden, **nicht implementiert**, keine technische Lösung festgelegt. Die Akzeptanzkriterien beschreiben das fachlich prüfbare Ergebnis, nicht die Umsetzung. Die konkrete technische Gestaltung (Datenformat, Komponenten, Schnittstellen) bedarf einer gesonderten Freigabe.

| ID | Anforderung | Herkunft | Betroffene Kompetenzen | Fachlich prüfbare Akzeptanzkriterien | Abhängigkeiten |
|---|---|---|---|---|---|
| AF01 | **Rezeptbasierte Missionszusammenstellung:** Die didaktischen Schwierigkeitsstufen werden je Lehrkraft durch Aufgabenpools bzw. Rezeptdaten definiert, getrennt vom technischen Generatorniveau. Stufe 1 einzelne grundlegende Aufgabentypen, Stufe 2 gemischte Aufgabentypen im Spezialgebiet, Stufe 3 gezielte Vernetzung mehrerer Verfahren. Bestehende Familien werden möglichst wiederverwendet. | E-01 (K-J) | alle 108 des Zielumfangs (102 amtlich, 6 Ergänzungen) | Für jede Lehrkraft und Stufe ist nachvollziehbar dokumentiert, aus welchen Familien, Niveaus und ggf. Varianten Aufgaben stammen; jede Aufgabe einer Mission gehört zum Spezialgebiet der Lehrkraft (Ausnahme AF03); die konkreten Parameter bleiben seedbasiert zufällig. | AF02, AF03; fachliche Freigabe des Katalogs |
| AF02 | **Optionaler Variantenfilter:** Eine Mission darf Aufgaben gezielt nach Generatorfamilie, Generatorniveau und optional Variante auswählen; ohne Filter bleibt das bisherige Generatorverhalten erhalten. | E-01a | alle | Mit Filter entstehen nur Aufgaben der genannten Variante, mit weiterhin zufälligen, seedbasierten Parametern; ohne Filter sind erzeugte Aufgaben für denselben Seed unverändert. | AF01 |
| AF03 | **Mindestquote vernetzender Aufgaben auf Stufe 3:** Mindestens 50 % der Aufgaben verbinden mehrere mathematische Verfahren innerhalb einer Aufgabe sinnvoll: Kurzauftrag mindestens 2 von 3, Standardauftrag mindestens 3 von 5, Großauftrag mindestens 5 von 10. Die übrigen dürfen anspruchsvolle Einzelaufgaben sein. Mehr gleichartige Rechenschritte gelten nicht als Vernetzung. Kompetenzen anderer Lehrkräfte dürfen einbezogen werden; das Spezialgebiet der auftraggebenden Lehrkraft bleibt im Mittelpunkt. | E-01b, E-01c | alle | Jede als vernetzend gekennzeichnete Aufgabe nennt die verbundenen Verfahren und mindestens eine Kompetenz des Spezialgebiets; jede Stufe-3-Mission erfüllt die Mindestzahl für ihre Größe; die Kennzeichnung ist fachlich geprüft. | AF01; fachliche Festlegung, welche Aufgabenformen als vernetzend gelten |
| AF04 | **Schwierigkeitsabhängige mathematische Darstellung:** Die Darstellung des Malpunkts richtet sich nach der didaktischen Schwierigkeitsstufe der Mission (Stufe 1 ausdrücklich, Stufen 2/3 weglassen, sofern eindeutig; Zahl · Zahl immer). | E-03d | GW6-36 bis GW6-44; Termdarstellungen anderer Lehrkräfte | siehe Akzeptanzkriterien Q08 | AF01; Q08 |
| AF05 | **Strukturierte Lösungsmengeneingabe:** vorgegebene Mengenklammern, ein Eingabefeld für ganzzahlige oder rationale Lösungen und eine ausdrückliche Auswahlmöglichkeit für die leere Lösungsmenge; kein vollständiger Mengeneditor; schulübliche Schreibweise bleibt erhalten. | E-05k | GW6-44 (auch GW6-43) | Eine eindeutige Lösung wird innerhalb der Mengenklammern eingegeben und exakt geprüft; „L = { }“ ist ohne Texteingabe wählbar und wird richtig gewertet; die Anzeige entspricht Zeichenkatalog S. 1. | AF08 |
| AF06 | **Koordinateneingabe:** Eingabe von Koordinatenpaaren in allen vier Quadranten. | E-05b, E-05d | GW5-34, GW6-20, GW6-39 | Beide Koordinaten werden einzeln exakt geprüft, die Reihenfolge (x \| y) ist maßgeblich; negative Koordinaten sind eingebbar; Anzeige als P(x \| y) nach Zeichenkatalog S. 3. | AF08 |
| AF07 | **Wiederverwendbare interaktive Gitterkomponente:** Punkte durch Antippen im Gitternetz bestimmen; dieselbe Komponente dient Koordinatensystem, Achsenspiegelung und grafischen Wertetabellen; keine vollständigen geometrischen Zeichenwerkzeuge, kein freies Zeichnen. | E-05b, E-05d | GW5-34, GW6-20, GW6-39 | Ein angetippter Gitterpunkt wird eindeutig einem Koordinatenpaar zugeordnet und exakt geprüft; Bedienung auf dem iPad mit Finger möglich (physischer Test); Auswertung ohne Toleranz bezogen auf Gitterpunkte. | – |
| AF08 | **Aufgaben mit mehreren strukturierten Eingabefeldern** (z. B. Koordinatenpaar, Lösungsmenge, fehlende Tabellen- oder Diagrammwerte). | E-05b, d, e, f, k | GW5-34, GW5-47 bis GW5-50, GW5-15, GW6-20, GW6-39, GW6-44 | Jedes Feld wird einzeln validiert (Zustände nach `MATH_VALIDATION.md`); die Wertung der Aufgabe als Ganzes ist eindeutig festgelegt und mit B06 (Erstversuch) vereinbar. | Wertungsregel bei Teilrichtigkeit ist fachlich festzulegen |
| AF09 | **Anordnung von Konstruktionsschritten** sowie Erkennen, Beurteilen und Auswählen von Konstruktionen und Prüfen von Eigenschaften konstruierter Figuren; kein interaktiver Zirkel, kein Lineal. | E-05a | GW6-22, GW6-23, GW6-24 | Es gibt genau eine fachlich richtige Reihenfolge oder alle gleichwertigen Reihenfolgen werden akzeptiert; die Schritte sind in schulüblicher Fachsprache formuliert. | AF16 |
| AF10 | **Diagramme und Baumdiagramme:** Säulen-, Balken-, Kreis- und Liniendiagramme ablesen, auswerten, beurteilen, passenden Datensätzen zuordnen und fehlende Werte ergänzen; Baumdiagramme auswerten, beurteilen, auswählen und ergänzen; Anzahl der Möglichkeiten systematisch bestimmen. Kein Diagramm- oder Baumdiagrammeditor. | E-05e, E-05f | GW5-15, GW5-47, GW5-48, GW5-49 | Abgelesene Werte liegen exakt auf ablesbaren Skalenwerten; Diagramm, Datensatz, Hinweise und Musterlösung stimmen überein (AK6); Darstellung unterscheidet Reihen nicht nur durch Farbe. | AF08, AF16 |
| AF11 | **Rundungsaufgaben:** natürliche Zahlen und Dezimalzahlen runden; die Rundungsstelle ist eindeutig angegeben; das gerundete Ergebnis wird exakt geprüft; keine allgemeine Fehlertoleranz. | E-05j, E-06 (O13) | GW5-09, GW6-15 | Der erwartete gerundete Wert ist exakt; ein ungerundeter oder falsch gerundeter Wert gilt als falsch; Rundung negativer Dezimalzahlen nach GI 6 S. 7; Zeichen ≈ nur, wo gerundet wird. | – |
| AF12 | **Erweiterung vorhandener Einheiten:** Literzeichen ℓ; Deziliter und Zentiliter; Jahr (1 a = 365 d, ohne Schaltjahre); Raumeinheiten km³ bis mm³; Umrechnung Raummaß–Hohlmaß (1 ℓ = 1 dm³, 1 mℓ = 1 cm³). Monate bleiben ausgeschlossen (T62, durch E-04 nicht geändert). | E-03f, E-04 | GW5-38, GW5-41, GW6-32, GW6-33 | siehe Akzeptanzkriterien Q15; alle Umrechnungen exakt; amtliche Beispiele GI 5 S. 6–7 und GI 6 S. 15 sind reproduzierbar. | Q15 |
| AF13 | **Taschenrechnerkennzeichnung nach Welt und Stufe:** Zahlenheim und Termstadt in allen Stufen ohne Taschenrechner; Achsenburg und Wurzelburg in Stufe 1 ohne, in Stufe 2 und 3 aufgabenabhängig zulässig; die konkrete Aufgabe gibt an, ob ein Taschenrechner verwendet werden darf. | E-07 (Projektregel, keine amtliche Einzelvorgabe) | alle | Jede Aufgabe trägt eine sichtbare Kennzeichnung; in Zahlenheim und Termstadt ist jede Aufgabe ohne Taschenrechner sinnvoll lösbar; Schwierigkeit entsteht durch mathematisches Denken, nicht durch aufwendige Zahlenrechnung. | AF01 |
| AF14 | **Tausendergliederung in der Darstellung:** Gliederung der ganzzahligen Stellen ab fünf Stellen mit dem schmalen geschützten Leerzeichen U+202F (10 000), vierstellige Zahlen ungegliedert (2500); keine Tausenderpunkte, Dezimalkomma; Eingaben ohne Gliederung bleiben zulässig. | E-03e, K-P | alle mit Zahlen ab fünf Stellen | siehe Akzeptanzkriterien Q03 | Q03 |
| AF15 | **Periodische Dezimalzahlen:** erkennen, richtige periodische Darstellung auswählen, zugehörige Brüche bestimmen und eingeben; Anzeige mit Periodenstrich; kein Eingabefeld für den Periodenstrich; eigenständige Eingabe periodischer Dezimalzahlen nicht verpflichtend. | E-05i | GW6-09, GW6-14 | Der Periodenstrich wird in Aufgaben und Lösungen korrekt über der Periode dargestellt (GI 6 S. 5, S. 7); Bruchantworten werden exakt geprüft. | – |
| AF16 | **Auswahl mit Abbildungen:** Konstruktionen, Schrägbilder, Bildfiguren, Diagramme und Baumdiagramme als Antwortmöglichkeiten bzw. als zu beurteilende Darstellungen; richtige und fehlerhafte Darstellungen unterscheiden. | E-05a, b, c, e, f | GW5-15, GW5-35, GW5-47 bis GW5-49, GW6-20, GW6-22 bis GW6-24 | Fehlerhafte Darstellungen enthalten genau einen fachlich benennbaren Fehler; die richtige Darstellung entspricht den amtlichen Vorgaben (z. B. Schrägbild nach GI 5 S. 12); Abbildungen verraten die Lösung nicht durch Beschriftung. | – |
| AF17 | **Jahrgangsabgrenzung:** Aufgaben, Distraktoren, Hinweise und Begründungen setzen keine Kenntnisse späterer Jahrgangsstufen voraus; keine Antwortoption „umgekehrt proportional“ in Zahlenheim. | E-02, E-10 | alle; insbesondere GW6-45 bis GW6-48 | Fachliche Durchsicht aller Antwortoptionen gegen GI 5/6; siehe Q11. | Q11 |
| AF18 | **Eingabe gemischter Zahlen:** strukturierte Eingabe über drei getrennte Felder für Ganzzahlanteil, Zähler und Nenner; die visuelle Anordnung entspricht der mathematischen Schreibweise einer gemischten Zahl (Ganzzahlanteil links, Bruch mit Zähler über Nenner rechts); geeignet für die Touchbedienung auf dem iPad. Keine Festlegung der Komponentenarchitektur. | K-N | GW6-01, GW6-05 | (1) Die drei Felder sind einzeln per Finger erreichbar und mit der mathematischen Bildschirmtastatur befüllbar (physischer iPad-Test). (2) Ein mathematisch falscher Wert ergibt `incorrect`. (3) Ein gleichwertiger Wert in nicht verlangter Form ergibt `needs_form`; insbesondere wird ein gleichwertiger unechter Bruch als `needs_form` gewertet, wenn ausdrücklich eine gemischte Zahl verlangt ist. (4) Leere oder syntaktisch ungültige Eingaben ergeben `invalid_input` und zählen nicht als Lösungsversuch (B06). (5) Die Regel zur vollständigen Kürzung gilt für den Bruchanteil unverändert. (6) Anzeige in Aufgabe, Hinweisen und Musterlösung in derselben Schreibweise (AK6). | AF08; Detailfragen, die K-N nicht regelt (Vorzeichen negativer gemischter Zahlen, Bedeutung eines leeren Ganzzahlfelds, Wertung eines unechten Bruchanteils wie 2 5/3), sind vor der Umsetzung dem Game Director vorzulegen |
