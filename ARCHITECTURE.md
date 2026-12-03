# Technische Architektur
Status: Konzeptbaseline; Modulnamen und Schnittstellen sind Umsetzungsvorschläge.

## Stack
Phaser, TypeScript (strict), Vite, HTML/CSS, KaTeX, SVG, JSON, Vitest, Playwright, GitHub Actions/Pages. Versionen beim Setup auf Kompatibilität prüfen und per Lockfile festschreiben. Keine serverseitige Logik, Datenbank oder Laufzeit-KI. Assets lokal mit dem Build ausliefern; keine externen CDN-Abhängigkeiten zur Laufzeit.

## Module und Verantwortlichkeiten
| Modul | Aufgabe | Grenze |
|---|---|---|
| world | Karten, Kamera, Kollision, Innenräume | Keine Mathematiklogik |
| input | Touch und Tastatur auf gemeinsame Aktionen abbilden | Keine direkte XP-Änderung |
| traffic | Fahrzeuge, Fußgänger, Ampeln | Keine Missionslogik |
| missions | Zustandsautomat, Ziele, Aufgabenfolgen | Generatoren über Schnittstelle |
| math | Generierung, Validierung, Hinweise, Lösungen | Phaser-unabhängig |
| progress | XP, Ränge, Sterne, Entdeckungen | Keine UI-Abhängigkeit |
| persistence | Save-Schema, Import, Export, Migration | Keine personenbezogenen Daten |
| ui | HUD, Menüs, Aufgabenoverlay, Buch | Zustand über definierte Aktionen |
| audio | Umgebung und positive Effekte | Einstellungen beachten |
| content | Städte, Lehrkräfte, Terminals, Missionen | Daten statt Sonderlogik |

Vorgeschlagene Struktur: `src/{world,input,traffic,missions,math,progress,persistence,ui,audio,content}/`, `public/assets/`, `tests/`. Fachlogik als reine Funktionen, IDs stabil und eindeutig. JSON-Inhalte zur Buildzeit validieren. Phaser-Welt und DOM-Overlay trennen; ein zentraler Pausezustand verhindert Bewegung hinter Dialogen. Eingaben beim Fokusverlust zurücksetzen.

## Zustände und Verträge (Vorschlag)
Weltzustände: title, playing, menu, task, dialogue, map, book. Missionszustände: idle, offered, active, travelling, completed, abandoned. Höchstens eine aktive Mission global. Zustandsübergänge und Wiederaufnahme explizit testen. Stadtwechsel bei aktiver Mission noch zu entscheiden.

Karte: ID, Anzeige, Jahrgang, Kollisionslayer, Spawnpunkte, Straßen, Ampeln, NPC-/Terminal-/Zielreferenzen, Innenraumverweise. Mission: ID, Typ, Anbieter, Thema/Profil, Aufgabenanzahlbereich, optionale Zielreferenz. Generatorvertrag siehe TASK_GENERATORS.md.

## Speicherung
Vorgeschlagenes Schema: schemaVersion, cityId, cityPositions, profile, settings, xp, topicProgress, discoveredTeacherIds, discoveryIds, activeMission. Rang wird aus XP abgeleitet. Mission muss bei Wiederaufnahme konsistent sein; konkrete Speicherung der Aufgabenfolge bzw. Seed noch festlegen. Export als versionierter kompakter Textcode, ohne externe Datenreferenzen außer stabilen Inhalts-IDs; Prüfsumme optional gegen Übertragungsfehler, nicht als Manipulationsschutz. Import vollständig in temporären Zustand parsen, Schema und Werte prüfen, Migration durchführen, Überschreiben bestätigen, dann ersetzen. Ungültige Codes dürfen nichts verändern. Speichern nach wesentlichen Zustandsänderungen und bei geeigneten Lifecycle-Ereignissen. Storage-Ausnahmen sichtbar melden. Keine Garantie gegen Löschung durch Browser oder Geräteverwaltung.

## Veröffentlichung
Vite-Basispfad passend zum GitHub-Pages-Projektpfad; CI mit Installation aus Lockfile, Typprüfung, Tests und Build. Deployment nur geprüfter Versionen. Hostingbedingungen und tatsächliche Geräteleistung vor Freigabe prüfen. Keine echten Lehrkraftbilder vor Einwilligung in öffentliches Repository aufnehmen.

## Stand Phase 1 (03.12.2026)
Umgesetzte Struktur (weicht vom Vorschlag oben ab, weil nur Prototyp-Module existieren): `src/config.ts`; `src/world/` (Typen, Kollision, Kartenvalidierung, `maps/*.json`); `src/entities/` (Spielfigur, Fahrzeugphysik); `src/game/` (`GameCore` ohne Phaser, Kamerazoom); `src/input/` (`InputState`, Tastatur, Joystick, Touch); `src/ui/` (HUD, Minimap, CSS); `src/scenes/` (Phaser-Szene, Zeichnen der Testkarte). Tests unter `tests/unit` und `tests/e2e`. Module `traffic`, `missions`, `math`, `progress`, `persistence`, `audio`, `content` sind noch nicht angelegt. Entscheidungen siehe DECISIONS.md (T01–T11).
Bekannte Einschränkungen: Fahrzeuge sind für die Spielfigur und untereinander noch keine Hindernisse; Canvas rendert mit 1× CSS-Auflösung; Karte wird als eine statische Graphics-Ebene gezeichnet (für größere Karten später auf Texturen/Tilemap umstellen).
