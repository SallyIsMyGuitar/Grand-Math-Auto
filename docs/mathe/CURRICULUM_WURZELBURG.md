# Grundwissenskatalog Wurzelburg (Welt 4, Jahrgangsstufe 9)

**Stand 21.12.2026 – Paket W4-0 (DECISIONS.md „Welten 3 und 4 Achsenburg und Wurzelburg“, WK-E1 bis WK-E3, WB-E1 bis WB-E4).** Dieses Dokument enthält den Katalog des neuen Grundwissens der Jahrgangsstufe 9 für Wurzelburg und seine Zuordnung zu den Lehrkräften. Das Grundwissen der Jahrgangsstufen 5 bis 8 steht in `docs/mathe/CURRICULUM.md`, `docs/mathe/CURRICULUM_TERMSTADT.md` und `docs/mathe/CURRICULUM_ACHSENBURG.md`; Wurzelburg wiederholt es kumulativ (N08).

**Status:** Alle Zeilen sind **fachlich freigegeben** (LA-F1, 23.12.2026). Zerlegung, Zuordnung und Aufgabenformen hat der Game Director am 21.12.2026 nach Empfehlung abgenommen (W34-F1); sie folgen den Empfehlungen WK-E1 bis WK-E3 und WB-E1 bis WB-E4. Die Aufgaben der 19 Generatorfamilien (Abschnitt 8) sind fachlich freigegeben (FF-F4). Der Abgleich mit den amtlichen Quellen einschließlich Formeln und Abbildungen ist abgeschlossen (LA-1).

## 1. Fachlicher Umfang (N23, WK-E1)
Wurzelburg nimmt nur die **gemeinsamen Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III** auf (N23), nach der **kumulativen Schnittmenge (WK-E1):** Ein Inhalt gehört in die erste Welt, deren Grundwissen ihn für beide Gruppen abdeckt. Deshalb kommt die lineare Funktion y = mx + t hinzu, die die Gruppe I in Jahrgangsstufe 8 und die Gruppe II/III in Jahrgangsstufe 9 lernt.

Inhalte, die die Gruppe II/III erst in Jahrgangsstufe 10 lernt, kommen in **keiner Welt** vor, weil Wurzelburg mit dem Grundwissen 5 bis 9 die letzte Welt ist (N08). Das betrifft vor allem die quadratischen Funktionen und Gleichungen (FLP 10 II/III LB 4) und die Raumgeometrie (FLP 10 II/III LB 2); Abschnitt 5.

| Kategorie | Umfang |
|---|---|
| Amtliches Grundwissen 9, gemeinsam I und II/III, einschließlich y = mx + t nach WK-E1 (Abschnitt 3) | 34 Referenzkompetenzen GW9-01 bis GW9-34 |
| Nur Wahlpflichtfächergruppe I (Abschnitt 5) | nicht im Zielumfang |
| Kandidaten für ergänzende Fachlehrplaninhalte (Abschnitt 6) | 4 aufgenommene Ergänzungen EZ9-01, EZ9-03 bis EZ9-05 (W34-F1); EZ9-02 nur in Gruppe I, nicht aufgenommen (LA-F1) |

Die 34 Referenzzeilen sind eine **projektinterne Gliederung** des amtlichen Grundwissens, keine amtliche Anzahl.

**Quellen** (abgerufen am 21.12.2026, Einzelheiten in `docs/mathe/CURRICULUM_SOURCES.md`):
- GI 9 II/III: Grundlegende Inhalte Mathematik, Realschule, Jahrgangsstufe 9 (II/III), Stand 28.06.2022, 20 Seiten.
- GI 9 I: Grundlegende Inhalte Mathematik, Realschule, Jahrgangsstufe 9 (I), Stand 28.06.2022, 34 Seiten.
- GI 8 I: Grundlegende Inhalte Mathematik, Realschule, Jahrgangsstufe 8 (I), Stand 08.12.2021, 22 Seiten (nur lineare Funktionen).
- FLP 9 und FLP 10, jeweils I und II/III: Fachlehrpläne Mathematik der Realschule (Schnittmenge, Kandidaten EZ9, Abgrenzung zu Jahrgangsstufe 10).

**Abgleich I und II/III:** GI 9 II/III folgt der Gliederung von GI 9 I ohne die Abschnitte Raumgeometrie und quadratische Funktionen; dafür enthält es die linearen Funktionen (II/III S. 12–13, inhaltlich wie GI 8 I S. 19–20). Ein Wortvergleich war wegen des Formelsatzes maschinell nicht belastbar; die visuelle Sichtprüfung steht aus.

## 2. Legende
- **Referenz-ID:** GW9-nn, stabile fachliche Referenz; keine technische ID.
- **Quelle:** „II S. x / I S. y“ = Seite in GI 9 II/III bzw. GI 9 I; „I8 S. z“ = Seite in GI 8 I.
- **Hauptlehrkraft:** genau eine je Kompetenz (E-08 sinngemäß, WB-E2).
- **Aufgabenformen:** Codes aus `docs/mathe/CURRICULUM.md`, `docs/mathe/CURRICULUM_TERMSTADT.md` (V Vektor) und `docs/mathe/CURRICULUM_ACHSENBURG.md` (T Term) sowie neu für Wurzelburg (Paket W4-3, alle **nicht vorhanden**):

| Code | Aufgabenform | Technischer Stand |
|---|---|---|
| W | Wurzelausdruck eingeben (Faktor · √Radikand, auch mit Variablen); verlangt ist die teilweise radizierte Form, eine gleichwertige nicht vereinfachte Eingabe ist eine Formkorrektur (`needs_form`, WB-E3) | nicht vorhanden (W4-3); Wurzeltaste in der Schulrechner-Tastatur (BR-E2) |
| P | Lösungsmenge eines Gleichungssystems als Zahlenpaar {(x \| y)}, mit Auswahl „leere Menge“ und „unendlich viele Lösungen“ | nicht vorhanden (W4-3); baut auf AF05/AF08 auf |
| Zr | Zahl mit vorgegebener Rundungsstelle; exakte Prüfung des gerundeten Werts, keine allgemeine Toleranz (E-05j, E-06) | Rundungsprüfung nicht vorhanden (AF11) |

- **Taschenrechner (E-07, WK-E3):** Stufe 1 ohne Taschenrechner; auf den Stufen 2 und 3 gibt die Aufgabe an, ob der eigene Schulrechner erlaubt ist (AF13). Inhalte, die praktisch einen Taschenrechner brauchen (Sinus, Kosinus, Tangens mit beliebigen Winkeln, π mit vielen Stellen, Wurzeln nicht quadratischer Zahlen als Dezimalzahl), kommen auf Stufe 1 nur als Auswahl, Seitenverhältnis oder mit glatten Werten vor.
- **Abdeckung:** Jede Zeile ist durch mindestens eine Familie aus Abschnitt 8 berührt; Teilaspekte, die bisher fehlten, ergänzt `M09-ERG-01` (LA-3, abgenommen LA-F1). **Fachliche Freigabe:** alle aufgenommenen Zeilen (LA-F1).

## 3. Katalog

### LB 1 – Reelle Zahlen (FLP 9 LB 1 beider Gruppen)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-01 | Zahlenmengen ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ; Zahlen (auch irrationale) der kleinsten passenden Menge zuordnen | II S. 2 / I S. 2 | Herr Ziffer | A |
| GW9-02 | Quadratwurzel als nichtnegative Lösung von x² = a verstehen; Quadratwurzeln berechnen und zwischen zwei ganzen Zahlen abschätzen | II S. 2 / I S. 2 | Frau Wurzel | Z, A |
| GW9-03 | Gleichungen der Form x² = a lösen (zwei, eine oder keine Lösung) | II S. 2 / I S. 2 | Frau Wurzel | L, W |
| GW9-04 | Rechengesetze für Quadratwurzeln anwenden (Produkt, Quotient; √(a²) = \|a\|; (√a)ⁿ = √(aⁿ)) | II S. 3 / I S. 3 | Frau Wurzel | W, Z, A |
| GW9-05 | Wurzelterme durch teilweises Radizieren vereinfachen, auch mit Variablen | II S. 3 / I S. 3 | Frau Wurzel | W, A |

### LB 2 – Zentrische Streckung (FLP 9 LB 2 beider Gruppen)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-06 | Eigenschaften der zentrischen Streckung (umkehrbar; geraden-, kreis-, winkel- und verhältnistreu; Bildstrecken parallel; Zentrum einziger Fixpunkt; Geraden durch das Zentrum sind Fixgeraden; im Allgemeinen keine Kongruenzabbildung) | II S. 4 / I S. 4 | Frau Strahl | A |
| GW9-07 | Streckenlängen der Bildfigur mit \|A'B'\| = \|k\| · \|AB\| berechnen; Streckungsfaktor aus Längen bestimmen | II S. 4 / I S. 4–5 | Frau Strahl | Z, B |
| GW9-08 | Einfluss von Vorzeichen und Betrag von k auf Lage und Größe des Bildes beschreiben | II S. 5 / I S. 5–6 | Frau Strahl | A |
| GW9-09 | Flächeninhalt einer gestreckten Figur mit A' = k² · A berechnen | II S. 5 / I S. 6 | Frau Maß | Z |
| GW9-10 | Fehlende Streckenlängen mit den Strahlensätzen berechnen (V- und X-Figur) | II S. 6 / I S. 7 | Frau Strahl | Z, B |

### LB 3 – Rechtwinklige Dreiecke (FLP 9 LB 3 beider Gruppen)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-11 | Katheten und Hypotenuse benennen; Seitenlängen mit dem Satz des Pythagoras berechnen | II S. 7–8 / I S. 10–11 | Herr Kathete | Z, W |
| GW9-12 | Rechtwinkligkeit mit der Umkehrung des Satzes des Pythagoras nachweisen | II S. 7–8 / I S. 10–11 | Herr Kathete | A |
| GW9-13 | Rechtwinklige Teildreiecke in Körpern erkennen und Streckenlängen berechnen (z. B. Raumdiagonale des Quaders) | II S. 8 / I S. 11 | Frau Kubik | Z, Zr, W |
| GW9-14 | Streckenlängen in Abhängigkeit einer Variablen mit dem Satz des Pythagoras als Term angeben und auswerten | II S. 8 / I S. 11 | Herr Kathete | T, Z, W |
| GW9-15 | Länge einer Strecke im Koordinatensystem und Betrag eines Vektors berechnen | II S. 9 / I S. 12 | Herr Pfeil | W, Zr |
| GW9-16 | Sinus, Kosinus und Tangens als Seitenverhältnisse im rechtwinkligen Dreieck; damit Seitenlängen und Winkelmaße berechnen | II S. 10 / I S. 13 | Herr Winkel | A, Zr |

### LB 4 – Kreis und Kreisteile (FLP 9 LB 4 beider Gruppen)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-17 | Kreisteile benennen (Sehne, Segment, Sektor, Bogen) | II S. 11 / I S. 14 | Frau Kreisel | A |
| GW9-18 | Umfang und Flächeninhalt eines Kreises berechnen (u = 2rπ, A = r²π; Näherungen 3,14 und 22/7; u ist direkt proportional zu d, A zu r²) | II S. 11 / I S. 14 | Frau Kreisel | Z, Zr |
| GW9-19 | Flächeninhalt eines Kreissektors und Länge eines Kreisbogens zum Mittelpunktswinkel berechnen | II S. 11 / I S. 14 | Frau Kreisel | Z, Zr |

### LB 5 – Lineare Funktionen (FLP 9 II/III LB 5; I in Jgst. 8)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-20 | Lineare Funktion y = mx + t: Bedeutung von Steigung m und y-Achsenabschnitt t; Graph zeichnen (Antippen) und Gleichung aus dem Graphen ablesen | II S. 12 / I8 S. 19 | Herr Gerade | Z, B, G, A |
| GW9-21 | Steigung aus den Koordinaten zweier Punkte berechnen | II S. 12 / I8 S. 19 | Herr Gerade | Z, B |
| GW9-22 | Steigung paralleler (m₁ = m₂) und orthogonaler Geraden (m₁ · m₂ = −1) bestimmen | II S. 12 / I8 S. 19 | Herr Gerade | Z, B |
| GW9-23 | Geradengleichung aus zwei Bestimmungsstücken aufstellen (Punkt und Steigung, zwei Punkte) | II S. 13 / I8 S. 20 | Herr Gerade | Z, B, A |
| GW9-24 | Spezielle Geraden: Ursprungsgerade, Parallele zur x-Achse (y = t), Parallele zur y-Achse (x = x₀, keine Funktion) | II S. 13 / I8 S. 20 | Herr Gerade | A |
| GW9-25 | Parallelenscharen: gleiche Steigung, verschiedene y-Achsenabschnitte | II S. 13 / I8 S. 20 | Herr Pfeil | A, Z |

### LB 6 – Systeme linearer Gleichungen (FLP 9 LB 6 beider Gruppen)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-26 | Lineares Gleichungssystem mit zwei Variablen erkennen; graphisch über den Schnittpunkt der Geraden lösen | II S. 14 / I S. 17 | Herr Unbekannt | G, P |
| GW9-27 | Gleichsetzungsverfahren | II S. 15 / I S. 18 | Herr Unbekannt | P |
| GW9-28 | Einsetzungsverfahren | II S. 15 / I S. 18 | Herr Unbekannt | P |
| GW9-29 | Additionsverfahren | II S. 16 / I S. 19 | Herr Unbekannt | P |
| GW9-30 | Mögliche Lösungsmengen (genau eine, keine, unendlich viele Lösungen) unterscheiden und graphisch deuten (schneidend, parallel, identisch) | II S. 16–17 / I S. 19–20 | Herr Unbekannt | P, A |

### LB 7 – Daten und Zufall (FLP 9 II/III LB 7, FLP 9 I LB 8)
| Referenz-ID | Grundwissenskompetenz | Quelle | Hauptlehrkraft | Aufgabenformen |
|---|---|---|---|---|
| GW9-31 | Empirisches Gesetz der großen Zahlen: relative Häufigkeit als Näherungswert für die Wahrscheinlichkeit | II S. 18 / I S. 32 | Frau Zufall | A, Z |
| GW9-32 | Ergebnisraum Ω angeben; Ereignis und Gegenereignis als Teilmengen bestimmen | II S. 18 / I S. 32 | Frau Zufall | A, L |
| GW9-33 | Laplace-Experiment erkennen; Wahrscheinlichkeit als Anzahl der günstigen durch Anzahl aller möglichen Ergebnisse berechnen | II S. 19 / I S. 33 | Frau Zufall | B, Z, A |
| GW9-34 | Wahrscheinlichkeiten bei bekannten Anteilen berechnen (z. B. Lostrommel, Glücksrad) | II S. 20 / I S. 34 | Herr Komma | B, Z |

## 4. Lehrkräfte und Zählung (WB-E2)
Wurzelburg hat 20 Lehrkräfte (N33): die 16 aus Achsenburg und vier neue (WB-E2, Namen vorläufig).

| Lehrkraft | Herkunft | Spezialgebiet in Wurzelburg | Kompetenzen (Hauptzuständigkeit) |
|---|---|---|---|
| Herr Ziffer | Zahlenheim | Zahlenmengen und Potenzen | 1 (GW9-01) |
| Frau Wurzel | neu | Quadratwurzeln | 4 (GW9-02 bis 05) |
| Frau Strahl | neu | Zentrische Streckung, Strahlensätze | 4 (GW9-06 bis 08, 10) |
| Frau Maß | Zahlenheim | Flächeninhalte und Streckungen | 1 (GW9-09) |
| Herr Kathete | neu | Satz des Pythagoras | 3 (GW9-11, 12, 14) |
| Frau Kubik | Zahlenheim | Pythagoras in Körpern | 1 (GW9-13) |
| Herr Pfeil | Termstadt | Vektoren, Strecken und Geraden | 2 (GW9-15, 25) |
| Herr Winkel | Zahlenheim | Dreiecke, Sinus, Kosinus, Tangens | 1 (GW9-16) |
| Frau Kreisel | neu | Kreis und Kreisteile | 3 (GW9-17 bis 19) |
| Herr Gerade | Achsenburg | Lineare Funktionen | 5 (GW9-20 bis 24) |
| Herr Unbekannt | Zahlenheim | Lineare Gleichungssysteme | 5 (GW9-26 bis 30) |
| Frau Zufall | Zahlenheim | Wahrscheinlichkeit | 3 (GW9-31 bis 33) |
| Herr Komma | Zahlenheim | Wahrscheinlichkeit bei Anteilen | 1 (GW9-34) |
| Frau Bruchmann | Zahlenheim | kein neues Grundwissen 9 | 0 |
| Frau Zirkel | Termstadt | kein neues Grundwissen 9 | 0 |
| Herr Zins | Termstadt | kein neues Grundwissen 9 | 0 |
| Frau Kehrwert | Termstadt | kein neues Grundwissen 9 | 0 |
| Frau Scheitel | Achsenburg | kein neues Grundwissen 9 | 0 |
| Frau Raute | Achsenburg | kein neues Grundwissen 9 | 0 |
| Herr Binom | Achsenburg | kein neues Grundwissen 9 | 0 |
| **Summe** | | | **34** |

Sieben Lehrkräfte haben in Jahrgangsstufe 9 kein eigenes neues Grundwissen. Sie vertiefen ihr Gebiet aus den Jahrgangsstufen 5 bis 8 und vernetzen es auf Stufe 3 mit dem Grundwissen 9 (E-01c). **Beispiele:** Frau Bruchmann mit Wurzeln in Bruchtermen (GW9-04), Frau Zirkel mit Thaleskreis und Pythagoras (GW7-23, GW9-11), Herr Zins mit Gleichungssystemen bei zwei Geldanlagen (GW9-27 bis 29), Frau Kehrwert mit linearen und indirekten Zuordnungen (GW9-20), Frau Scheitel mit Extremwerten bei Pythagoras-Termen (GW9-14), Frau Raute mit Diagonalen in Vierecken (GW9-11), Herr Binom mit binomischen Formeln in Wurzeltermen (GW9-04). Frau Scheitel hat ohne quadratische Funktionen kein Folgegebiet; das ist eine Folge von N23 und WK-E1, keine Lücke.

**Vernetzungsmöglichkeiten** (keine Hauptzuständigkeit, E-01c): GW9-02 bis 05 mit Herrn Kathete (Hypotenuse als Wurzel); GW9-07, GW9-10 mit Herrn Pfeil und Frau Raute; GW9-11 bis 16 zwischen Herrn Kathete, Herrn Winkel und Frau Kubik; GW9-18, 19 mit Herrn Winkel (Mittelpunktswinkel); GW9-20 bis 25 mit Herrn Unbekannt (graphische Lösung, GW9-26); GW9-31 bis 34 zwischen Frau Zufall und Herrn Komma.

## 5. Nicht im Zielumfang von Wurzelburg
| Inhalt | Quelle | Grund |
|---|---|---|
| Nenner rational machen | GI 9 I S. 3 | nur Gruppe I |
| Vektor mit einer Zahl multiplizieren; Koordinaten von Ur- und Bildpunkten bei der zentrischen Streckung über Vektoren | GI 9 I S. 6 | nur Gruppe I |
| Strecke in vorgegebenem Verhältnis teilen; Parameterverfahren; Schwerpunkt im Dreieck | GI 9 I S. 8–9 | nur Gruppe I |
| Raumgeometrie 9 der Gruppe I (Cavalieri, Oberflächen von Prismen, Pyramiden, Zylindern, Kegeln) | GI 9 I S. 15–16 | Gruppe I; Gruppe II/III erst in Jgst. 10 (FLP 10 II/III LB 2) |
| Quadratische Funktionen und quadratische Gleichungen, Systeme quadratischer Gleichungen, Tangentialprobleme, Wurzelgleichungen | GI 9 I S. 21–31 | Gruppe I; Gruppe II/III erst in Jgst. 10 (FLP 10 II/III LB 4) |
| Drehung, Rotationskörper (Jgst. 8) | GI 8 I S. 5–10 | nur Gruppe I |

Diese Inhalte erscheinen in Wurzelburg auch nicht als Distraktor oder in Hilfen (E-10 sinngemäß). Das Lösen von x² = a (GW9-03) ist gemeinsames Grundwissen und keine quadratische Gleichung im Sinne der ausgeschlossenen Zeile.

## 6. Ergänzende Fachlehrplaninhalte (E-02, W34-F1)
| Kennung | Inhalt | Quelle | Vorgesehene Lehrkraft | Empfehlung |
|---|---|---|---|---|
| EZ9-01 | Strahlensätze in Vermessungsaufgaben anwenden | FLP 9 LB 2 beider Gruppen | Frau Strahl | aufgenommen |
| EZ9-02 | Ähnlichkeit von Figuren, insbesondere Dreiecken, anschaulich erklären und prüfen | nur FLP 9 I LB 2; in FLP 9 II/III nicht enthalten (geprüft 23.12.2026, LA-1) | – | **nicht aufgenommen** (N23, LA-F1) |
| EZ9-03 | Kreissegmente und aus Kreisteilen zusammengesetzte Figuren in Anwendungsaufgaben berechnen | FLP 9 LB 4 beider Gruppen | Frau Kreisel | aufgenommen |
| EZ9-04 | Extremwertprobleme bei variablen Streckenlängen mit dem Satz des Pythagoras | FLP 9 LB 3 beider Gruppen | Herr Kathete | aufgenommen (Stufe 3) |
| EZ9-05 | Wahrscheinlichkeiten schätzen, begründen und mit der berechneten Wahrscheinlichkeit vergleichen | FLP 9 Daten und Zufall beider Gruppen | Frau Zufall | aufgenommen |

Die Kompetenzerwartungen der Fachlehrpläne 9 einschließlich der Formeln sind seit dem 23.12.2026 vollständig ausgewertet (LA-1); weitere gemeinsame Kandidaten ergaben sich nicht.

## 7. Abdeckungsregel
- Jede Kompetenz des Zielumfangs braucht mindestens eine fachlich abgenommene Generatorfamilie (Paket W4-4).
- Keine Inhalte nur der Wahlpflichtfächergruppe I und keine Inhalte, die II/III erst in Jahrgangsstufe 10 lernt, auch nicht als Distraktor.
- Stufe 1 ohne Taschenrechner; ab Stufe 2 Kennzeichnung je Aufgabe (E-07, AF13, WK-E3); gerundete Ergebnisse nur mit angegebener Rundungsstelle (E-05j).
- Notation nach `docs/mathe/MATH_STYLE_GUIDE.md` und Zeichenkatalog (Wurzelzeichen, Ω, Mengenschreibweise); Akzeptanzkriterien AK1–AK8 in `docs/spiel/REQUIREMENTS.md`.

## 8. Generatorfamilien (W34-A3)
Die Aufgaben sind fachlich freigegeben (FF-F4), Auftragstexte und Vernetzungseinstufung abgenommen (LA-F1). „Bezug“ nennt die berührten Zeilen, nicht deren vollständige Abdeckung. Abgenommen am 24.12.2026 (NG-F1) sind auch die Änderungen aus NW-1: die Varianten `hypotenuse-als-wurzel`, `raute-diagonalen`, `funktion-waehlen`, `winkel-gesucht`, `flaeche-aus-umfang` und `tarife-vergleichen`, die geänderten Varianten `leiter` und `radius-gesucht` sowie die kleineren Zahlen in `M09-PYT-01` und `M09-RAU-01`.

| Familie | Bezug | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|
| `M09-ZAH-01` | GW9-01 | kleinste-menge | irrationale-zahl | wahre-aussage |
| `M09-WUR-01` | GW9-02, GW9-03 | abschaetzen, wurzel-berechnen | quadratische-gleichung, wurzel-aus-bruch | anzahl-der-loesungen, gleichung-umstellen |
| `M09-WUR-02` | GW9-04, GW9-05 | produkt-von-wurzeln, quotient-von-wurzeln | gleiche-wurzeln, teilweise-radizieren | mit-variablen, radizieren-und-zusammenfassen |
| `M09-STR-01` | GW9-06 bis GW9-08 | bildlaenge, eigenschaft | lage-des-bildes, streckungsfaktor | abstand-urpunkt-bildpunkt, bildpunkt |
| `M09-STR-02` | GW9-10, EZ9-01 | v-figur, x-figur | abschnitt-zwischen-parallelen, kurze-parallele | flussbreite, schattenlaenge |
| `M09-FLA-01` | GW9-09 | bildflaeche | verkleinerte-flaeche | faktor-aus-flaechen, plan-und-wirklichkeit |
| `M09-PYT-01` | GW9-11, GW9-12 | hypotenuse, hypotenuse-benennen | hypotenuse-als-wurzel, kathete, rechtwinklig-pruefen | gleichschenkliges-dreieck, leiter, raute-diagonalen |
| `M09-PYT-02` | GW9-14, EZ9-04 | ansatz | diagonale-im-quadrat, term-auswerten | kathete-gesucht, kuerzeste-strecke |
| `M09-RAU-01` | GW9-13 | flaechendiagonale | raumdiagonale | kante-aus-raumdiagonale, pyramide-seitenhoehe |
| `M09-VEK-01` | GW9-15, GW9-25 | betrag-eines-vektors | parallelenschar, streckenlaenge | gerade-der-schar, umfang-im-koordinatensystem |
| `M09-TRI-01` | GW9-16 | funktion-waehlen, verhaeltnis-benennen | seite-aus-sinus, verhaeltnis-berechnen | anderes-verhaeltnis, steigungswinkel, winkel-gesucht |
| `M09-KRE-01` | GW9-17, GW9-18 | kreisteil, umfang-mit-pi | flaeche-mit-pi, naeherung-mit-22-siebteln | flaeche-aus-umfang, kreisring, radius-gesucht |
| `M09-KRE-02` | GW9-19, EZ9-03 | anteil-am-kreis, winkel-aus-teilen | bogen-mit-pi, sektorflaeche-mit-pi | segment, winkel-gesucht, zusammengesetzte-figur |
| `M09-LIN-01` | GW9-20, GW9-21 | achsenabschnitt-ablesen, steigung-und-achsenabschnitt | gleichung-zum-graphen, steigung-aus-zwei-punkten | nullstelle-berechnen, punkt-auf-gerade, tarife-vergleichen |
| `M09-LIN-02` | GW9-22 bis GW9-24 | besondere-gerade, parallele-gerade | orthogonale-steigung, punkt-und-steigung | gerade-durch-zwei-punkte, lot-durch-punkt |
| `M09-LGS-01` | GW9-26 bis GW9-28 | gleichsetzen-einfach, probe | einsetzen, schnittpunkt | einsetzen-mit-umstellen, eintrittspreise |
| `M09-LGS-02` | GW9-29, GW9-30 | addieren, was-faellt-weg | anzahl-der-loesungen, mit-faktor | parameter-gesucht, zahlenraetsel |
| `M09-WKT-01` | GW9-31 bis GW9-33, EZ9-05 | laplace, maechtigkeit-ergebnisraum | gegenereignis, laplace-experiment-erkennen | bester-schaetzwert, fehlende-kugeln, schaetzwert-nutzen |
| `M09-WKT-02` | GW9-34 | gluecksrad-anteil, lostrommel-prozent | anzahl-der-gewinne, winkel-am-gluecksrad | anteil-vom-anteil, lose-hinzufuegen |

Begründungen und Ergänzungen (LA-2, LA-3), abgenommen und je Variante der passenden Lehrkraft zugeordnet (LA-F1, `src/missions/zusatzAufgaben.ts`):

| Familie | Bezug | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|
| `M09-BEG-01` | GW9-04, GW9-12, GW9-18, GW9-20, GW9-30, GW9-33 | parallele-geraden, rechtwinklig-pruefen | nicht-fifty-fifty, wurzel-aus-quadrat | kreis-vergroessern, punkt-auf-gerade |
| `M09-ERG-01` | GW9-04, GW9-06, GW9-18, GW9-26, GW9-32 | gegenereignis-als-menge, wurzel-aus-quadrat | fixgerade, potenz-einer-wurzel | faktor-am-kreis, gleichungssystem-am-graphen |

Aufgaben aus dem Buchabgleich (BU), fachlich abgenommen (BU-F1), ebenfalls über `src/missions/zusatzAufgaben.ts` zugeordnet:

| Familie | Inhalt | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|
| `M09-ANW-01` | Anwendungen | diagonal-durch-die-oeffnung, gegenereignis-zum-text, steigung-in-prozent | chance-und-wahrscheinlichkeit, gleichungssystem-zum-text, radumdrehungen, umweg-in-prozent | gewinn-ab-wann, mindestens-einmal |
| `M09-FEH-01` | Fehler finden | kathete-berechnen | einsetzen-in-gleichung, falsche-wurzelumformung | kreisflaeche, strahlensatz |

Nicht enthalten: EZ9-02 (Ähnlichkeit, nur Gruppe I) und das freie Zeichnen von Graphen. Weitere Aufgaben der Lehrkräfte stammen aus Familien der Jahrgangsstufen 7 und 8 (`src/missions/welten34Recipes.ts`). Lehrkräfte, Personen und Rätselorte in Wurzelburg stellen keine Aufgaben aus Familien der Jahrgangsstufen 5 und 6 (NW-E1, NW-E2).
