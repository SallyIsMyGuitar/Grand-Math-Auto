# Grundwissenskatalog

> **Hinweis 08.12.2026 (D25):** Nach der konzeptionellen Neuausrichtung umfasst das Spiel ausschließlich die **gemeinsamen** Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III, kumulativ je fiktiver Spielwelt: Zahlenheim 5 + 6, Termstadt 5–7, Achsenburg 5–8, Wurzelburg 5–9 (N08, N23, N47). Die Zuordnung zu realen Städten und die profilspezifischen Inhalte in der Tabelle unten sind historisch. Die vollständige fachliche Zuordnung anhand des LehrplanPLUS ist offen.
>
> **Ergänzung 09.12.2026 (D26):** Ebenfalls historisch und durch N23 abgelöst sind der Absatz „Verbindlicher Umfang“ (profilspezifische Inhalte, Abdeckung aller Inhalte 5–9 I und II/III) und im Katalogschema die Profilzugehörigkeit als Filterkriterium („Profilfilter aus Metadaten ableiten“). Die Profilangabe „alle“ in den Umsetzungsabschnitten beschreibt den implementierten Stand. Ob die Abdeckungsregel unverändert für die gemeinsamen Inhalte gilt, wird mit der offenen Grundwissenszuordnung geklärt (GDD Abschnitt 16, Punkt 1). „Grundwissen“ bezeichnet die gemeinsamen Inhalte der amtlichen „Grundlegenden Inhalte“ (DECISIONS.md D26).
**Status: offen; Strukturvorlage, kein vollständiger fachlich geprüfter Katalog.** Die Spaltenangaben je Zeile beschreiben den historischen Stand zum Zeitpunkt der jeweiligen Umsetzung; P2.2.1 bis P2.2.5 sind inzwischen abgeschlossen, gemergt und deployed – vom Game Director bestätigt (DECISIONS.md D24). Der Quellenabgleich O14 (Geometrie) bleibt offen.

*Historisch (Konzeptbaseline 02.12.2026, abgelöst durch N23, D25):* Verbindlicher Umfang: offizielles Grundwissen 5–9 der bayerischen Realschule. 5/6 gemeinsam; 7–9 gemeinsame und profilspezifische Inhalte I sowie II/III. Alle Inhalte sollen in der ersten vollständigen Version abgedeckt sein. Quellen siehe CURRICULUM_SOURCES.md.

| Stadt | Jahrgang | Profil | Quellenextraktion | Freigabe |
|---|---|---|---|---|
| Diedorf | 5 | gemeinsam | offen | offen |
| Diedorf | 6 | gemeinsam | offen | offen |
| Friedberg | 7 | I / II/III | offen | offen |
| Gersthofen | 8 | I / II/III | offen | offen |
| Augsburg | 9 | I / II/III | offen | offen |

## Katalogschema je Eintrag (Vorschlag)
Stabile Themen-ID, Jahrgang, Profilzugehörigkeit, Originalbezeichnung, Quelle und Seite, konkret geforderte Inhalte, Voraussetzungen, zulässige Aufgabenformen, Taschenrechnerregel, Generator-IDs für Grundlagen/Anwendung/Vernetzung, Tests, Reviewstatus, fachliche Freigabe. Gemeinsame Inhalte nur einmal definieren, Profilfilter aus Metadaten ableiten *(Profilfilter historisch, abgelöst durch N23)*. Keine Zuordnung ohne Quellenbeleg.

## Abdeckungsregel
*(Geltung für das Zielkonzept im Rahmen der offenen Grundwissenszuordnung zu bestätigen; bezogen auf die gemeinsamen Inhalte nach N23.)*
Jedes offizielle Grundwissenselement muss mindestens einer geprüften Aufgabenfamilie zugeordnet sein. Jede Familie muss zur Quelle zurückverfolgbar sein. Nicht sinnvoll automatisierbare Elemente ausdrücklich markieren und mit Game Director eine fachlich geeignete Aufgabenform entscheiden. Keine Inhalte aus späteren Jahrgängen zur künstlichen Steigerung der Schwierigkeit. Abdeckungsmatrix erst nach Quellenprüfung erstellen.

## Umsetzung P2.2.1 (04.12.2026)
Für die mathematische Basisengine implementierte Themen-IDs (stabil, JSON-kompatibel):

| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M5-LB2 | 5 | LB 2 Ganze Zahlen | S. 13–15 | alle | implementiert (M05-INT-01/02/03); zur fachlichen Abnahme bereit, nicht freigegeben |
| RS-M6-LB1 | 6 | LB 1 Rationale Zahlen | S. 3–4 | alle | implementiert (M06-FRAC-01/02); zur fachlichen Abnahme bereit, nicht freigegeben |
| RS-M5-LB4 | 5 | LB 4 Größen | S. 6–7 | alle | implementiert (M05-GRO-01/02/03/04/05); zur fachlichen Abnahme bereit, nicht freigegeben |

15 der 25 Generatorfamilien des P2.2-Katalogs sind implementiert (M05-INT-01/02/03, M06-FRAC-01/02, M05-GRO-01 bis M05-GRO-05); die übrigen 15 Familien sind geplant und nicht implementiert. Die vollständige Quellen-/Themenmatrix der Jahrgangsstufen 5–9 (EDU-02) bleibt offen; die Profiltrennung (I / II/III) greift erst ab Jahrgangsstufe 7.

## Umsetzung P2.2.3 (05.12.2026)
| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M5-LB5 | 5 | LB 5 Umfang und Flächeninhalt ebener Figuren | S. 16 (laut P2.2.1-Nachweis; nicht erneut geprüft) | alle | implementiert (M05-GEO-01/02/03); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben; Quellenabgleich offen |
| RS-M6-LB3 | 6 | LB 3 Flächeninhalt ebener Figuren | S. 14 (O = 6·a·a, laut P2.2.1-Nachweis; nicht erneut geprüft) | alle | implementiert (M06-GEO-01 bis 06); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben; Quellenabgleich offen |

## Umsetzung P2.2.4 Teil A (05.12.2026)
| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M6-LB5 | 6 | LB 5 Terme und Gleichungen | PDF nicht heruntergeladen; Fachlehrplan online abgerufen (LB 5, ca. 15 Std.); ISB-Übersicht Gleichungen (l311733) abgerufen (PDF nicht heruntergeladen) | alle | implementiert (M06-ALG-01/02/03); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben |

Mit P2.2.4 (Teile A und B) sind 22 Generatorfamilien implementiert (5 aus P2.2.1, 5 aus P2.2.2, 9 aus P2.2.3, 3 aus P2.2.4: M06-ALG-01 Terme und Termwerte, M06-ALG-02 Termumformungen und Termäquivalenz, M06-ALG-03 Gleichungen und Sachaufgaben). Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.

Mit P2.2.3 waren 19 Generatorfamilien implementiert (5 aus P2.2.1, 5 aus P2.2.2, 9 aus P2.2.3). Der Satz „15 der 25 Generatorfamilien …“ oben war schon vor P2.2.3 nicht mit den fünf aufgezählten plus fünf Größenfamilien (zusammen 10) vereinbar; die Gesamtzahl des geplanten P2.2-Katalogs ist hier nicht neu festgestellt. Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.

## Umsetzung P2.2.5 Teil A (06.12.2026)
Thema **RS-M6-LB6 „Direkte Proportionalität“**, Jahrgangsstufe 6, Profil „alle“, ohne Taschenrechner. Grundlage: Fachlehrplan Mathematik 6 (Realschule), Lernbereich 6 (abgerufen 06.12.2026) und Grundlegende Inhalte Mathematik 6 (Stand 19.04.2024), S. 20–22 (siehe CURRICULUM_SOURCES.md).

| Familie | Kompetenzerwartung (LehrplanPLUS LB6) | Grundlegende Inhalte 6 |
|---|---|---|
| M06-PROP-01 | „erkennen direkt proportionale Zuordnungen aus grafischen und tabellarischen Darstellungen sowie in mathematischen Aussagen und Sachsituationen, begründen die direkte Proportionalität und verwenden dabei die Begriffe verhältnis- bzw. quotientengleich, direkt proportional, Proportionalitätsfaktor und Ursprungshalbgerade“; „beschreiben Zuordnungen … auch mithilfe verschiedener Darstellungsformen (grafisch und tabellarisch)“ | S. 20–21: Zuordnungen als Füllgraphen, Preisstaffel, mitgelieferte Getränke; Definition der direkten Proportionalität, Quotientengleichheit, k = P : W, Ursprungshalbgerade |
| M06-PROP-02 | „stellen die direkte Proportionalität grafisch, tabellarisch und sprachlich dar und nutzen den Dreisatz und Verhältnisgleichungen zur Berechnung fehlender Größen auch in Sachverhalten“ | S. 22: Berechnung fehlender Werte mit Verhältnisgleichung und mit Dreisatz |
| M06-PROP-03 (Teil B) | „identifizieren den Prozentsatz, Grundwert und Prozentwert in Sachverhalten und nutzen den Dreisatz und Verhältnisgleichungen bei der rechnerischen Ermittlung von Prozentwert, Grundwert und Prozentsatz“ | S. 22–23: Prozentbegriff, GW/PW/p, Prozentwert, Prozentsatz, Grundwert |

Abgrenzung (Teil A): keine Prozentrechnung (Teil B), keine indirekte Proportionalität als Aufgabentyp (nur als begründetes Gegenbeispiel), keine Zinsrechnung, keine mehrstufigen prozentualen Veränderungen, keine Rundung, keine formalen Bruchgleichungsumformungen.

## Umsetzung P2.2.5 Teil B – Prozentrechnung (06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype)
M06-PROP-03 setzt die vierte Kompetenzerwartung des Lernbereichs 6 um (GI 6, S. 22–24: Prozentbegriff, GW/PW/p, Prozentwert-, Prozentsatz- und Grundwertberechnung mit Verhältnisgleichung und Dreisatz). Alle drei Grundaufgaben kommen in mehreren Stufen vor: Stufe 1 einfache Prozentsätze (10 %, 20 %, 25 %, 50 %, 75 %), Erkennen der drei Grundgrößen, einfache Berechnungen; Stufe 2 allgemeinere Prozentsätze, alle drei Grundaufgaben mit Dezimalkomma, Ablesen am Prozentstreifen; Stufe 3 einstufige Rabatte und Preissteigerungen, Sportstatistik, Anteile von Personengruppen, Füllstände mit Einheitenumrechnung.

Mit P2.2.5 Teil B sind **25 Generatorfamilien** implementiert (5 P2.2.1, 5 P2.2.2, 9 P2.2.3, 3 P2.2.4, 3 P2.2.5) und **75 000 Generatorinstanzen** geprüft. Abgrenzung: keine Zinsrechnung, keine mehrstufigen prozentualen Veränderungen (Rabatt auf Rabatt), keine Rückwärtsrechnung mit verändertem Grundwert, keine Rundung, keine Inhalte späterer Jahrgangsstufen. Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.
