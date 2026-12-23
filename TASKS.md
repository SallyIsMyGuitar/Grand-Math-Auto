# Offene Punkte

Schlanke Liste dessen, was am tatsächlichen Stand von Zahlenheim noch fehlt oder geprüft werden muss. Neue Arbeit entsteht aus Aufträgen des Game Directors; erledigte Punkte werden gestrichen, die Herleitung steht in `DECISIONS.md` und `CHANGELOG.md`.

Stand: 23.12.2026

## Prüfen und abnehmen
| Punkt | Worum es geht | Verweis |
|---|---|---|
| iPad-Belastungstest | 45 Minuten durch alle vier Welten ohne Abbruch oder Neuladen auf einem schulüblichen iPad (Grafikspeicher, Bildrate, Akku) | `PRUEFLISTE_SPIELSTAND_IPAD.md` Teil B |
| iPad-Test Spielstandscode | Speichern und Wiederherstellen nach Protokoll (`PRUEFLISTE_SPIELSTAND_IPAD.md` Teil A); „Neu beginnen“ im Menü (Abfrage, Löschen, Tutorial startet neu, keine Rückfrage beim Neuladen in Safari) | `TESTING.md`, `PRUEFVORLAGE_SPIELSYSTEM.md` |
| Geräteprofil erfassen | Gerät, iPadOS- und Safari-Version der iPad-Tests dokumentieren | `TESTING.md` |
| Grundwissenskatalog | Fachliche Einzelprüfung der Kompetenzen; bisher 24 von 108 freigegeben (M-F4, GK-F1). Die Aufgaben selbst sind freigegeben (FF-F4, GK-F1, CR-F1) | `CURRICULUM.md` |
| Neue Eingaben auf dem iPad (GK-1) | Gemischte Zahl, Felder, Antippgitter, Reihenfolge und Bildantworten mit dem Finger prüfen | `MATH_VALIDATION.md` |
| Quellenabgleich O14 | Amtliche PDF-Sichtprüfung der Grundlegenden Inhalte 5 und 6 | `CURRICULUM_SOURCES.md` |
| Sternregel, XP und Freischaltgrenzen (SR-E1, SR-E2) | Praktische Erprobung mit Schülerinnen und Schülern; Beobachtungsbogen liegt vor (Kürzel statt Namen) | `GDD.md` 16, `SPIELSYSTEM.md` |
| Sternschwelle und XP | Praktische Erprobung mit Schülerinnen und Schülern | `GDD.md` 16, `SPIELSYSTEM.md` |
| Bedienung und Lesbarkeit auf dem iPad | Prüfliste durchgehen; danach BA-1 bis BA-8 und Mias geänderte Sätze abnehmen | `PRUEFLISTE_BEDIENUNG_IPAD.md`, `PRUEFVORLAGE_TUTORIAL.md` |
| Einführung mit Mia | Auf einem echten iPad durchspielen (Mias Tempo, Sprechblase, Hervorhebungen, Lesbarkeit) | `SPIELSYSTEM.md` 9a |
| Navi auf dem iPad | Auftragsleiste, Pfeil und Route einer Spezialmission auf einem echten iPad ansehen (Lesbarkeit, Überdeckung durch Joystick und Daumen) | `SPIELSYSTEM.md` 7.8 |
| Spezialmissionen als Geschichten | Abläufe, Dialoge, Finale und Rückblicke der acht Geschichten abnehmen (SG-E1 bis SG-E5); danach Generatorszenen an den Aufgabenschritten setzen (SG-E6) | `PRUEFVORLAGE_SPEZIALMISSIONEN.md` |
| iPad-Blick seit dem 17.12.2026 | Auf einem echten iPad ansehen, was nach dem iPad-Test vom 16.12.2026 (QS-F1) dazukam: Weltdichte und neue Fahrzeuge, Belebung BE-1 bis BE-4, Weltenauswahl, Bruch-Tastatur, Fassaden und Türen, Rückwärtseinparken im Zeitfahren, Gehtempo der Spielfigur (LG-E1) | `LEBENDIGE_WELT.md`, `BELOHNUNGSSPIELE.md`, `MATH_VALIDATION.md` |
| Figurenauswahl | Auswahl „Wer bist du?“ und „Figur ändern“ auf einem echten iPad prüfen (Größe der Vorschau, Farbtasten, Lesbarkeit im Querformat); Farbpalette und neue Frisur „Stacheln“ abnehmen | `SPIELSYSTEM.md` 9b, `PRUEFVORLAGE_SPIELSYSTEM.md` |
| Belohnungsspiele | Zeitmarken und Texte abnehmen (BS-E1) | `BELOHNUNGSSPIELE.md` |
| Fahrzeuge auf dem iPad | Neue Fahrzeuge im glatten Stil (FZ-1) auf einem echten iPad ansehen: Wirkung neben Gebäuden und Figuren, stufenlose Drehung beim Fahren | `OPTIK_ZAHLENHEIM.md` 8 |
| Erfolgsanimation | Lesbarkeit und flüssiger Ablauf auf einem echten iPad prüfen | `DECISIONS.md` EA-1 |
| HUD auf dem iPad | Statusblock, Minimap-Ausschnitt, schwebender Joystick, Daumentasten, Pedale und Tacho auf einem echten iPad prüfen (Lesbarkeit, Daumenreichweite, Überdeckung) | `DECISIONS.md` HUD-1 bis HUD-5 |
| NPC-Aufgaben nach Ort (NS-1) | Prüfvorlage der 40 Orts-Aufträge abnehmen (Texte, Größen, Einheiten, getauschte Familien NS-E2) | Projektordner `ns/`, `GEBAEUDE_INNENRAEUME.md` NS-1 |
| Szenen neue Gebäude und Spezialmissionen (NS-2) | Prüfvorlage abnehmen: 35 Aufträge der neuen Gebäude (getauschte Familien NS-E4) und Beispielaufgaben der 18 eingekleideten Spezialschritte | Projektordner `ns2/`, `GEBAEUDE_INNENRAEUME.md` NS-2 |
| Ortsaufgaben der Welten 2 bis 4 (OA-1) | Prüfvorlage der 62 Aufträge abnehmen (Sachtexte, Größen, Einheiten, vier getauschte Familien OA-E2) | `PRUEFVORLAGE_ORTSAUFGABEN.md` |
| Doppelte Pointe in zwei Spezialmissionen | „Rauf und runter“ (Herr Zins, Achsenburg) erzählt dieselbe Geschichte wie „Zwanzig rauf, zwanzig runter“ (Herr Komma, Termstadt): behalten oder eine neu schreiben | `spezialWelten.ts`, `spezialTermstadt.ts` |
| Gebäude mit Zweck | Namen, Begrüßungen und Aufträge der 16 neuen Gebäude und der drei zusätzlichen Personen in den Spezialräumen abnehmen (`vorlaeufig` → `freigegeben`); Räume ansehen | `GEBAEUDE_INNENRAEUME.md` Abschnitt GZ |

## Release 1.0
Alle offenen Schritte bis zur Veröffentlichung stehen geordnet in `RELEASE_CHECKLISTE.md`.

## Technik
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Befunde des Codex-Reviews | Unabhängiger Abschlussreview vom 22.12.2026 (Stand `d0a83bf`) liegt vor: für den regulären Schuleinsatz noch nicht geeignet. Alle Befunde sind bearbeitet (T01, D01 bis D03: CR-1 bis CR-4; M01 bis M05: CR-M1 bis CR-M3, fachlich abgenommen mit CR-F1; S01, S02, B01, B02: `CHANGELOG.md`). Nachgeprüft durch eine zweite Claude-Sitzung (ST-6); eine Nachprüfung durch Codex oder eine andere unabhängige Stelle steht aus | `DECISIONS.md`, MB-A1 |
| Aufgabenform AF19 (c) | Begründungen strukturiert vervollständigen; bisher nur Rechenschritte ergänzen | `REQUIREMENTS.md` 4 |
| Befunde des Codex-Reviews | Unabhängiger Abschlussreview vom 22.12.2026 (Stand `d0a83bf`) liegt vor: für den regulären Schuleinsatz noch nicht geeignet. Alle Befunde sind bearbeitet (T01, D01 bis D03: CR-1 bis CR-4; M01 bis M05: CR-M1 bis CR-M3, fachlich abgenommen mit CR-F1; S01, S02, B01, B02: `CHANGELOG.md`). Offen ist eine unabhängige Nachprüfung | `DECISIONS.md`, MB-A1 |
| Neue Aufgaben abnehmen (LA-2 bis LA-4) | 44 Varianten in acht Familien (Begründungen, Ergänzungen 7 bis 9) und eine Textänderung; danach in die Aufträge aufnehmen | `DECISIONS.md` LA |
| Abgleich mit den Schulbüchern 5 und 6 | Jahrgangsstufen 7 bis 9 sind verglichen (LA-6); offen sind die Bände 5 und 6 (C.C.Buchner). Keine Aufgaben oder Abbildungen übernehmen | `CURRICULUM_SOURCES.md` |

## Welt und Gestaltung
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Abnahme BE-1 bis BE-3 | Traktor, Tiere, Tiersätze, Zug, Vögel, Kleinanimationen ansehen (Texte der Begebenheiten BE-4 abgenommen, BE-F1) | `LEBENDIGE_WELT.md` 12 |
| Abnahme IM-1 | Bewegte Wahrzeichen der Welten 2 bis 4 ansehen, auch auf dem iPad (Bildrate am Riesenrad und im Windpark) | `LEBENDIGE_WELT.md` 13 |
| Abnahme IM-2 | Fähre, Hafen und Badesee in Termstadt ansehen; Einstieg in die Fähre per Joystick auf dem iPad | `LEBENDIGE_WELT.md` 13.2 |
| Abnahme IM-3 | Festplätze, Weinberge, Wurzelwald, See und Gärten ansehen; Bildrate auf dem iPad an Kirmes und Wurzelwald | `LEBENDIGE_WELT.md` 13.3 |
| Abnahme IM-4 | Texte und fiktive Namen der 18 Begebenheiten in den Welten 2 bis 4 | `PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md` |
| Geräusche | Audio zurückgestellt (L-E7) | `LEBENDIGE_WELT.md` |

## Welt 2 Termstadt
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Fachkatalog fachlich prüfen (W2-0) | Einzelprüfung der 46 Kompetenzen (GW7-01 bis GW7-40, EZ7-01 bis EZ7-06); Planung abgenommen (W2-F1), nichts fachlich freigegeben | `CURRICULUM_TERMSTADT.md` |
| Texte und Porträts Termstadt | Begrüßungen, Buchhinweise und Namen der vier neuen Lehrkräfte abnehmen; Platzhalter-Porträts für Zirkel, Pfeil, Zins, Kehrwert durch endgültige ersetzen oder abnehmen (PP-1) | `src/characters/termstadt.ts`, `src/progress/texte.ts` |
| Termstadt auf dem iPad prüfen | Grafikspeicher und Bildrate der größeren Karte | `WORLD_TERMSTADT.md` 3 |
| Aufträge Jahrgangsstufe 7 abnehmen (W2-5, W2-6) | Aufgaben sind fachlich freigegeben (FF-F4); offen sind Auftragstexte und Vernetzungseinstufung W2-E7, bis dahin nur vorläufig angeboten (W2-E8) | `CURRICULUM_TERMSTADT.md` 8 |
| Gebäude, Orte, Spezialmissionen abnehmen (W2-7, W2-8) | Texte, Personenaufträge und zwölf Geschichten prüfen; bis dahin nur vorläufig angeboten (W2-E10) | `PRUEFVORLAGE_TERMSTADT.md` |
| Offen aus W2-7 und W2-9 | eigene Belohnungsspiele | `WORLD_TERMSTADT.md` 11 |

## Welten 3 und 4 Achsenburg und Wurzelburg
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Fachliche Prüfung GW8 und GW9 | 28 bzw. 34 Kompetenzen und die aufgenommenen Ergänzungen sind „fachlich zu prüfen“ (Einzelprüfung über die Prüfvorlagen der Generatoren W3-4, W4-4); EZ9-02 nach Empfehlung LA-1 streichen; Hinweis zu y = mx + t in GW8-22 | `CURRICULUM_ACHSENBURG.md`, `CURRICULUM_WURZELBURG.md`, DECISIONS W34-F1 |
| Abnahme Achsenburg und Wurzelburg | Rundgang des Game Directors (Karten, Räume, Orte, Texte, Spezialmissionen), iPad-Test zum Grafikspeicher bei 7296 × 5504 und 8192 × 6144 | `DECISIONS.md` W34-A3, W34-S2, `PRUEFVORLAGE_WELTEN34.md` |
| Abnahme der 108 Aufträge | Aufgaben der 34 Familien sind fachlich freigegeben (FF-F4); offen sind Auftragstexte und die Einstufung vernetzend, bis dahin vorläufig angeboten | W34-E1, W34-E2 |
| Porträts der acht neuen Lehrkräfte | Platzhalter eingebunden; endgültige Porträts erstellen oder Platzhalter abnehmen | PP-1 |

## Organisation und Datenschutz
| Punkt | Worum es geht | Verweis |
|---|---|---|
| KDG-Bewertung | Hosting und Schuleinsatz mit dem Datenschutzbeauftragten abstimmen (K-G) | `DATENSCHUTZ.md` |
| Impressum und Datenschutzhinweise | Klären, ob das Angebot ohne Impressum und ohne Nennung des Verantwortlichen betrieben werden darf oder ein anderer Träger es übernimmt (RT-E4); Texte rechtlich prüfen lassen | `DATENSCHUTZ.md` |
| Rechte und Einwilligungen | Titelbild, Logo, Namensprüfung vor einer Veröffentlichung für Schulen | `ASSET_PRODUCTION.md` |
