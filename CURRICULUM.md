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
