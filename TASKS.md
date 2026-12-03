# Aufgabenregister
Status: Konzeptbaseline erstellt; Implementierung nicht begonnen. IDs und Zuordnungen sind Vorschläge. Alle folgenden Aufgaben offen.

| ID | Aufgabe | Abhängigkeit | Akzeptanzkriterium |
|---|---|---|---|
| SET-01 | GitHub-Repository und Branchprozess | Freigabe | Dokumente eingecheckt, main geschützt soweit verfügbar |
| SET-02 | Stack und CI einrichten | SET-01 | Lockfile, Typprüfung, Tests und Build reproduzierbar |
| EDU-01 | Offizielle Quellen abrufen und prüfen | keine | Alle Profile und Zeichenkatalog verifiziert oder Blocker dokumentiert |
| EDU-02 | Grundwissenskatalog erstellen | EDU-01 | Vollständige Quellen-/Themenmatrix, fachlich freigegeben |
| EDU-03 | Generator-/Validierungsverträge präzisieren | EDU-01 | Review und Testfälle |
| EDU-04 | Erste Generatoren implementieren | EDU-02/03 | Tests, unabhängiges Review und fachliche Freigabe |
| TECH-01 | iPad-Geräteprofil erfassen | keine | Testgeräte und Browser dokumentiert |
| GAME-01 | Testkarte und Kamera | SET-02 | Begehbar, Kollisionen funktionieren |
| GAME-02 | Touch/Tastatur und Fahrzeuge | GAME-01 | Steuerung auf realem iPad geprüft, harmlose Kollisionen |
| GAME-03 | NPC und Terminal | GAME-01 | Interaktionen, keine ungewollte Missionsannahme |
| GAME-04 | Missionen und Aufgabenoverlay | GAME-03, EDU-04 | Zustände, Pause, Hilfe, Skip, Abschluss getestet |
| GAME-05 | XP, Buch, Speicherung | GAME-04 | Schwellen freigegeben, Export/Import/Reset getestet |
| ART-01 | Assetstil und Platzhalter | GAME-01 | Einheitlicher Stil, Herkunft dokumentiert |
| ART-02 | Einwilligungen, Titelbild, Logo, Rechte | Freigabe | Nur freigegebene Assets, Namensprüfung |
| WORLD-01 | Diedorf vervollständigen | GAME-05, EDU-02 | Vollständige geprüfte Abdeckung 5/6 |
| WORLD-02 | Friedberg | WORLD-01 | Geprüfte Abdeckung 7 I/II/III |
| WORLD-03 | Gersthofen | WORLD-02 | Geprüfte Abdeckung 8 I/II/III |
| WORLD-04 | Augsburg | WORLD-03 | Geprüfte Abdeckung 9 I/II/III und Wahrzeichen |
| REL-01 | Gesamtprüfung und Veröffentlichung | WORLD-04, ART-02 | Alle Releasegates erfüllt |

Vor Implementierung jeder Aufgabe konkrete Akzeptanzkriterien und Verantwortliche ergänzen. Offene Designentscheidungen siehe DECISIONS.md. Kein Status „fertig“ ohne Definition of Done.
