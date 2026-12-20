# Offene Punkte

Schlanke Liste dessen, was am tatsächlichen Stand von Zahlenheim noch fehlt oder geprüft werden muss. Neue Arbeit entsteht aus Aufträgen des Game Directors; erledigte Punkte werden gestrichen, die Herleitung steht in `DECISIONS.md` und `CHANGELOG.md`.

Stand: 19.12.2026

## Prüfen und abnehmen
| Punkt | Worum es geht | Verweis |
|---|---|---|
| iPad-Test Grafikspeicher | Längere Fahrt durch alle Viertel ohne Abbruch oder Neuladen auf einem echten iPad | `TESTING.md`, Prüfliste |
| iPad-Test Spielstandscode | Code kopieren, neu laden, über die Weltenauswahl laden | `TESTING.md`, `PRUEFVORLAGE_SPIELSYSTEM.md` |
| Geräteprofil erfassen | Gerät, iPadOS- und Safari-Version der iPad-Tests dokumentieren | `TESTING.md` |
| Fachliche Abnahme Q01–Q18 | Technisch korrigierte Qualitätsbefunde fachlich bestätigen | `REQUIREMENTS.md` |
| Grundwissenskatalog | Fachliche Einzelprüfung; bisher nur GW6-04 und GW6-05 freigegeben | `CURRICULUM.md` |
| Quellenabgleich O14 | Amtliche PDF-Sichtprüfung der Grundlegenden Inhalte 5 und 6 | `CURRICULUM_SOURCES.md` |
| Spezialmissionen | Texte und Abläufe abnehmen | `PRUEFVORLAGE_SPEZIALMISSIONEN.md` |
| Sternschwelle und XP | Praktische Erprobung mit Schülerinnen und Schülern | `GDD.md` 16, `SPIELSYSTEM.md` |
| Tutorial | Texte abnehmen (`PRUEFVORLAGE_TUTORIAL.md`); auf einem echten iPad durchspielen (Lage der Sprechblase, Hervorhebungen, Lesbarkeit) | `SPIELSYSTEM.md` 9a |
| Navi auf dem iPad | Auftragsleiste, Pfeil und Route einer Spezialmission auf einem echten iPad ansehen (Lesbarkeit, Überdeckung durch Joystick und Daumen) | `SPIELSYSTEM.md` 7.8 |
| HUD auf dem iPad | Statusblock, Minimap-Ausschnitt, schwebender Joystick, Daumentasten, Pedale und Tacho auf einem echten iPad prüfen (Lesbarkeit, Daumenreichweite, Überdeckung) | `DECISIONS.md` HUD-1 bis HUD-5 |

## Technik
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Touch-Timeouts in der CI | `hud-layout` (1366×1024) und `zoom.spec.ts` scheitern unter Parallel-Last sporadisch | `TESTING.md` |
| „1x“ in M06-ALG-02 | Variante `summanden-umformen` zeigt „1x“ statt „x“ | `TASK_GENERATORS.md` |
| Aufgabenformen AF05–AF20 | Schwer automatisierbare Kompetenzen, gemischte Zahlen (AF18) | `REQUIREMENTS.md` |

## Welt und Gestaltung
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Abnahme BE-1 bis BE-4 | Traktor, Tiere, Tiersätze, Zug, Vögel, Kleinanimationen ansehen; Texte und Namen der Begebenheiten abnehmen | `LEBENDIGE_WELT.md` 12, `PRUEFVORLAGE_BEGEBENHEITEN.md` |
| Geräusche | Audio zurückgestellt (L-E7) | `LEBENDIGE_WELT.md` |
| Kollision gesteuertes Fahrzeug | Verhalten gegenüber Fußgängern und Lehrkräften (K-H) | `GDD.md` 16 |
| Welten 2–4 | Termstadt, Achsenburg, Wurzelburg: Inhalte, Lehrkräfte, Karten | `GDD.md` 4 |

## Organisation und Datenschutz
| Punkt | Worum es geht | Verweis |
|---|---|---|
| KDG-Bewertung | Hosting und Schuleinsatz mit dem Datenschutzbeauftragten abstimmen (K-G) | `DATENSCHUTZ.md` |
| Rechte und Einwilligungen | Titelbild, Logo, Namensprüfung vor einer Veröffentlichung für Schulen | `ASSET_PRODUCTION.md` |
