# Aufgabenregister
Status: Stand 03.12.2026 – Phase 1 (technischer Prototyp) implementiert und zur Prüfung bereit; keine Aufgabe ist „fertig“, solange unabhängiges Review und echter iPad-Test fehlen. IDs und Zuordnungen sind Vorschläge.

| ID | Aufgabe | Abhängigkeit | Akzeptanzkriterium |
|---|---|---|---|
| SET-01 | GitHub-Repository und Branchprozess | Freigabe | Dokumente eingecheckt, main geschützt soweit verfügbar |
| SET-02 | Stack und CI einrichten | SET-01 | Lockfile, Typprüfung, Tests und Build reproduzierbar — **bereit für Review** (lokal ausgeführt; GitHub-Actions-Lauf noch nicht beobachtet) |
| EDU-01 | Offizielle Quellen abrufen und prüfen | keine | Alle Profile und Zeichenkatalog verifiziert oder Blocker dokumentiert |
| EDU-02 | Grundwissenskatalog erstellen | EDU-01 | Vollständige Quellen-/Themenmatrix, fachlich freigegeben |
| EDU-03 | Generator-/Validierungsverträge präzisieren | EDU-01 | Review und Testfälle |
| EDU-04 | Erste Generatoren implementieren | EDU-02/03 | Tests, unabhängiges Review und fachliche Freigabe |
| TECH-01 | iPad-Geräteprofil erfassen | keine | Testgeräte und Browser dokumentiert |
| GAME-01 | Testkarte und Kamera | SET-02 | Begehbar, Kollisionen funktionieren — **bereit für Review** (Unit- und Chromium-E2E-Tests bestanden) |
| GAME-02 | Touch/Tastatur und Fahrzeuge | GAME-01 | Steuerung auf realem iPad geprüft, harmlose Kollisionen — **bereit für Review; echter iPad-Test offen** (Checkliste in TESTING.md) |
| GAME-03 | NPC und Terminal | GAME-01 | Interaktionen, keine ungewollte Missionsannahme |
| GAME-04 | Missionen und Aufgabenoverlay | GAME-03, EDU-04 | Zustände, Pause, Hilfe, Skip, Abschluss getestet |
| GAME-05 | XP, Buch, Speicherung | GAME-04 | Schwellen freigegeben, Export/Import/Reset getestet |
| ART-01 | Assetstil und Platzhalter | GAME-01 | Einheitlicher Stil, Herkunft dokumentiert — Prototyp nutzt nur programmgesteuerte Platzhalter (keine Fremd-Assets); Stilabnahme offen |
| ART-02 | Einwilligungen, Titelbild, Logo, Rechte | Freigabe | Nur freigegebene Assets, Namensprüfung |
| WORLD-01 | Diedorf vervollständigen | GAME-05, EDU-02 | Vollständige geprüfte Abdeckung 5/6 |
| WORLD-02 | Friedberg | WORLD-01 | Geprüfte Abdeckung 7 I/II/III |
| WORLD-03 | Gersthofen | WORLD-02 | Geprüfte Abdeckung 8 I/II/III |
| WORLD-04 | Augsburg | WORLD-03 | Geprüfte Abdeckung 9 I/II/III und Wahrzeichen |
| REL-01 | Gesamtprüfung und Veröffentlichung | WORLD-04, ART-02 | Alle Releasegates erfüllt |

Vor Implementierung jeder Aufgabe konkrete Akzeptanzkriterien und Verantwortliche ergänzen. Offene Designentscheidungen siehe DECISIONS.md. Kein Status „fertig“ ohne Definition of Done.

## Phase 1 – Arbeitsumfang (Auftrag vom 03.12.2026)
Umfang: A Projektgrundlage, B Testwelt, C Spielfigur, D Steuerung, E Fahrzeug, F minimale UI, G Tests. Nicht enthalten: siehe Auftrag Abschnitt 7 (keine Mathematik, Missionen, XP, Speicherstand, Sound, finale Assets).

| ID | Teilaufgabe | Status |
|---|---|---|
| P1-A | Vite/TypeScript-strict/Phaser, Ordnerstruktur, Builds, Vitest, Playwright, CI, Pages-Workflow (manuell) | umgesetzt, Review offen |
| P1-B | Testkarte (Straßen, Gehwege, Grün, Gebäude, Begrenzung, Kollision) | umgesetzt, Review offen |
| P1-C | Spielfigur, Kollision, senkrechte Vogelperspektive, Folgekamera, fester Zoom | umgesetzt, Review offen |
| P1-D | Eingabeabstraktion, Joystick, zwei Aktionstasten, WASD/Pfeile, E/F | umgesetzt, Review offen; echtes iPad ungetestet |
| P1-E | Testfahrzeug (Ein-/Aussteigen, Gas, Bremse, Lenken, harmlose Kollisionen) | umgesetzt, Review offen |
| P1-F | HUD: Weltname, Minimap, Menü, Joystick, Aktionstasten | umgesetzt, Review offen |
| P1-G | Automatisierte Tests | umgesetzt (Chromium); WebKit/echtes iPad nicht ausgeführt |
| P1-H | Echter iPad-Test (TECH-01) | **offen** |
