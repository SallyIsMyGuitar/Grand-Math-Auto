# Offene Punkte

Schlanke Liste dessen, was am tatsächlichen Stand von Zahlenheim noch fehlt oder geprüft werden muss. Neue Arbeit entsteht aus Aufträgen des Game Directors; erledigte Punkte werden gestrichen, die Herleitung steht in `DECISIONS.md` und `CHANGELOG.md`.

Stand: 22.12.2026

## Prüfen und abnehmen
| Punkt | Worum es geht | Verweis |
|---|---|---|
| iPad-Test Grafikspeicher | Längere Fahrt durch alle Viertel ohne Abbruch oder Neuladen auf einem echten iPad | `TESTING.md`, Prüfliste |
| iPad-Test Spielstandscode | Code kopieren, neu laden, über die Weltenauswahl laden; „Neu beginnen“ im Menü (Abfrage, Löschen, Tutorial startet neu, keine Rückfrage beim Neuladen in Safari) | `TESTING.md`, `PRUEFVORLAGE_SPIELSYSTEM.md` |
| Geräteprofil erfassen | Gerät, iPadOS- und Safari-Version der iPad-Tests dokumentieren | `TESTING.md` |
| Fachliche Abnahme Q01–Q18 | Vorlage `abnahme-q01-q18.pdf` prüfen; bei Q15 vorerst nur das Literzeichen. Nach der Abnahme den Status je Befund eintragen | `REQUIREMENTS.md` 2, `DECISIONS.md` FF-F1 |
| Fachliche Freigabe des Aufgabenbestands | Je Welt eine Vorlage mit jeder Aufgabenvariante (646) samt Hinweisen, Lösung und Abbildung prüfen; Schreibregeln und geänderte Varianten bestätigen (FF-E1, FF-E2) | `scripts/fachfreigabe.mjs` |
| Grundwissenskatalog | Fachliche Einzelprüfung; bisher nur GW6-04 und GW6-05 freigegeben | `CURRICULUM.md` |
| Grundwissensaufträge (GK) | 24 Prüfvorlagen der Rezepte `<lehrkraft>-gw-s1` bis `-s3` abnehmen, Regeln GK-E1 und Vernetzungseinstufung bestätigen; danach Familien in die Aufträge s1 bis s3 aufnehmen (bis dahin gesperrt) | `DECISIONS.md` GK, `src/missions/grundwissenRecipes.ts` |
| Neue Eingaben auf dem iPad (GK-1) | Gemischte Zahl, Felder, Antippgitter, Reihenfolge und Bildantworten mit dem Finger prüfen | `MATH_VALIDATION.md` |
| Quellenabgleich O14 | Amtliche PDF-Sichtprüfung der Grundlegenden Inhalte 5 und 6 | `CURRICULUM_SOURCES.md` |
| Sternschwelle und XP | Praktische Erprobung mit Schülerinnen und Schülern | `GDD.md` 16, `SPIELSYSTEM.md` |
| Einführung mit Mia | Auf einem echten iPad durchspielen (Mias Tempo, Sprechblase, Hervorhebungen, Lesbarkeit) | `SPIELSYSTEM.md` 9a |
| Navi auf dem iPad | Auftragsleiste, Pfeil und Route einer Spezialmission auf einem echten iPad ansehen (Lesbarkeit, Überdeckung durch Joystick und Daumen) | `SPIELSYSTEM.md` 7.8 |
| Spezialmissionen als Geschichten | Abläufe, Dialoge, Finale und Rückblicke der acht Geschichten abnehmen (SG-E1 bis SG-E5); danach Generatorszenen an den Aufgabenschritten setzen (SG-E6) | `PRUEFVORLAGE_SPEZIALMISSIONEN.md` |
| iPad-Blick seit dem 17.12.2026 | Auf einem echten iPad ansehen, was nach dem iPad-Test vom 16.12.2026 (QS-F1) dazukam: Weltdichte und neue Fahrzeuge, Belebung BE-1 bis BE-4, Weltenauswahl, Bruch-Tastatur, Fassaden und Türen, Rückwärtseinparken im Zeitfahren, Gehtempo der Spielfigur (LG-E1) | `LEBENDIGE_WELT.md`, `BELOHNUNGSSPIELE.md`, `MATH_VALIDATION.md` |
| Figurenauswahl | Auswahl „Wer bist du?“ und „Figur ändern“ auf einem echten iPad prüfen (Größe der Vorschau, Farbtasten, Lesbarkeit im Querformat); Farbpalette und neue Frisur „Stacheln“ abnehmen | `SPIELSYSTEM.md` 9b, `PRUEFVORLAGE_SPIELSYSTEM.md` |
| Belohnungsspiele | Freischaltgrenzen, Zeitmarken und Texte abnehmen (BS-E1) | `BELOHNUNGSSPIELE.md` |
| Fahrzeuge auf dem iPad | Neue Fahrzeuge im glatten Stil (FZ-1) auf einem echten iPad ansehen: Wirkung neben Gebäuden und Figuren, stufenlose Drehung beim Fahren | `OPTIK_ZAHLENHEIM.md` 8 |
| Erfolgsanimation | Lesbarkeit und flüssiger Ablauf auf einem echten iPad prüfen | `DECISIONS.md` EA-1 |
| HUD auf dem iPad | Statusblock, Minimap-Ausschnitt, schwebender Joystick, Daumentasten, Pedale und Tacho auf einem echten iPad prüfen (Lesbarkeit, Daumenreichweite, Überdeckung) | `DECISIONS.md` HUD-1 bis HUD-5 |
| NPC-Aufgaben nach Ort (NS-1) | Prüfvorlage der 40 Orts-Aufträge abnehmen (Texte, Größen, Einheiten, getauschte Familien NS-E2) | Projektordner `ns/`, `GEBAEUDE_INNENRAEUME.md` NS-1 |
| Szenen neue Gebäude und Spezialmissionen (NS-2) | Prüfvorlage abnehmen: 35 Aufträge der neuen Gebäude (getauschte Familien NS-E4) und Beispielaufgaben der 18 eingekleideten Spezialschritte | Projektordner `ns2/`, `GEBAEUDE_INNENRAEUME.md` NS-2 |
| Gebäude mit Zweck | Namen, Begrüßungen und Aufträge der 16 neuen Gebäude und der drei zusätzlichen Personen in den Spezialräumen abnehmen (`vorlaeufig` → `freigegeben`); Räume ansehen | `GEBAEUDE_INNENRAEUME.md` Abschnitt GZ |

## Technik
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Unabhängiger Abschlussreview | Review durch Codex über den gesamten Stand; ein Review durch Claude gilt als nicht unabhängig (M-E9) | `AGENTS.md`, MB-A1 |
| Aufgabenform AF19 (c) | Begründungen strukturiert vervollständigen; bisher nur Rechenschritte ergänzen | `REQUIREMENTS.md` 4 |

## Welt und Gestaltung
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Abnahme BE-1 bis BE-3 | Traktor, Tiere, Tiersätze, Zug, Vögel, Kleinanimationen ansehen (Texte der Begebenheiten BE-4 abgenommen, BE-F1) | `LEBENDIGE_WELT.md` 12 |
| Geräusche | Audio zurückgestellt (L-E7) | `LEBENDIGE_WELT.md` |

## Welt 2 Termstadt
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Fachkatalog fachlich prüfen (W2-0) | Einzelprüfung der 46 Kompetenzen (GW7-01 bis GW7-40, EZ7-01 bis EZ7-06); Planung abgenommen (W2-F1), nichts fachlich freigegeben | `CURRICULUM_TERMSTADT.md` |
| Quellen visuell prüfen | Grundlegende Inhalte 7 I und II/III am PDF (Formeln, Abbildungen) sichten | `CURRICULUM_SOURCES.md` W2-0 |
| Texte und Porträts Termstadt | Begrüßungen, Buchhinweise und Namen der vier neuen Lehrkräfte abnehmen; Platzhalter-Porträts für Zirkel, Pfeil, Zins, Kehrwert durch endgültige ersetzen oder abnehmen (PP-1) | `src/characters/termstadt.ts`, `src/progress/texte.ts` |
| Termstadt auf dem iPad prüfen | Grafikspeicher und Bildrate der größeren Karte | `WORLD_TERMSTADT.md` 3 |
| Prüfvorlagen Jahrgangsstufe 7 abnehmen (W2-5, W2-6) | 36 Prüfvorlagen (`scripts/pruefvorlage.mjs`), Auftragstexte, Vernetzungseinstufung W2-E7; Aufträge bis dahin nur vorläufig angeboten (W2-E8) | `CURRICULUM_TERMSTADT.md` 8 |
| Gebäude, Orte, Spezialmissionen abnehmen (W2-7, W2-8) | Texte, Personenaufträge und zwölf Geschichten prüfen; bis dahin nur vorläufig angeboten (W2-E10) | `PRUEFVORLAGE_TERMSTADT.md` |
| Offen aus W2-7 und W2-9 | eigene Begebenheiten und Belohnungsspiele, Fähre | `WORLD_TERMSTADT.md` 11 |

## Welten 3 und 4 Achsenburg und Wurzelburg
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Fachliche Prüfung GW8 und GW9 | 28 bzw. 34 Kompetenzen und die aufgenommenen Ergänzungen sind „fachlich zu prüfen“ (Einzelprüfung über die Prüfvorlagen der Generatoren W3-4, W4-4); EZ9-02 nach Prüfung des Fachlehrplans 9 II/III entscheiden; Hinweis zu y = mx + t in GW8-22 | `CURRICULUM_ACHSENBURG.md`, `CURRICULUM_WURZELBURG.md`, DECISIONS W34-F1 |
| Quellen visuell prüfen | Grundlegende Inhalte 8 und 9 (I und II/III) am PDF sichten; nicht lesbare Kompetenzerwartungen der Fachlehrpläne 8 und 9 (Formeln) nachtragen | `CURRICULUM_SOURCES.md` W3-0/W4-0 |
| Abnahme Achsenburg und Wurzelburg | Rundgang des Game Directors (Karten, Räume, Orte, Texte, Spezialmissionen), iPad-Test zum Grafikspeicher bei 7296 × 5504 und 8192 × 6144 | `DECISIONS.md` W34-A3, W34-S2, `PRUEFVORLAGE_WELTEN34.md` |
| Fachliche Prüfung der 34 Familien und 108 Aufträge | vorläufig angeboten, nicht freigegeben; Einstufung vernetzend bestätigen | W34-E1, W34-E2 |
| Porträts der acht neuen Lehrkräfte | Platzhalter eingebunden; endgültige Porträts erstellen oder Platzhalter abnehmen | PP-1 |

## Organisation und Datenschutz
| Punkt | Worum es geht | Verweis |
|---|---|---|
| KDG-Bewertung | Hosting und Schuleinsatz mit dem Datenschutzbeauftragten abstimmen (K-G) | `DATENSCHUTZ.md` |
| Impressum und Datenschutzhinweise | Klären, ob das Angebot ohne Impressum und ohne Nennung des Verantwortlichen betrieben werden darf oder ein anderer Träger es übernimmt (RT-E4); Texte rechtlich prüfen lassen | `DATENSCHUTZ.md` |
| Rechte und Einwilligungen | Titelbild, Logo, Namensprüfung vor einer Veröffentlichung für Schulen | `ASSET_PRODUCTION.md` |
