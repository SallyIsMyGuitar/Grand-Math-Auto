# Grundwissenskatalog
**Status: offen; Strukturvorlage, kein vollständiger fachlich geprüfter Katalog.**

Verbindlicher Umfang: offizielles Grundwissen 5–9 der bayerischen Realschule. 5/6 gemeinsam; 7–9 gemeinsame und profilspezifische Inhalte I sowie II/III. Alle Inhalte sollen in der ersten vollständigen Version abgedeckt sein. Quellen siehe CURRICULUM_SOURCES.md.

| Stadt | Jahrgang | Profil | Quellenextraktion | Freigabe |
|---|---|---|---|---|
| Diedorf | 5 | gemeinsam | offen | offen |
| Diedorf | 6 | gemeinsam | offen | offen |
| Friedberg | 7 | I / II/III | offen | offen |
| Gersthofen | 8 | I / II/III | offen | offen |
| Augsburg | 9 | I / II/III | offen | offen |

## Katalogschema je Eintrag (Vorschlag)
Stabile Themen-ID, Jahrgang, Profilzugehörigkeit, Originalbezeichnung, Quelle und Seite, konkret geforderte Inhalte, Voraussetzungen, zulässige Aufgabenformen, Taschenrechnerregel, Generator-IDs für Grundlagen/Anwendung/Vernetzung, Tests, Reviewstatus, fachliche Freigabe. Gemeinsame Inhalte nur einmal definieren, Profilfilter aus Metadaten ableiten. Keine Zuordnung ohne Quellenbeleg.

## Abdeckungsregel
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
