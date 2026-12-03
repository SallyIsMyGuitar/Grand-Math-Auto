# Teststrategie und Qualitätsstandards
Status: Testplan; für den technischen Prototyp (Phase 1) sind Unit- und Chromium-Browser-Tests umgesetzt und ausgeführt (siehe unten). Mathematiktests existieren noch nicht.

## Ebenen
- Unit (Vitest): Generatoren, Antwortvalidierung, XP/Rang, Fortschritt, Missionszustände, Speicherprüfung und Migration.
- Inhaltsprüfung: gültige IDs, Verweise, Profile, Erreichbarkeit, Aufgabenanzahl, keine doppelten Aufgaben innerhalb Mission, Quellenabdeckung.
- Generatorprüfung: feste Seeds, Grenzwerte, Zufallsstichproben und unabhängige mathematische Referenzfälle; keine unzulässigen Parameter oder falschen Lösungen. Prüfanzahl pro Familie festlegen.
- Browser (Playwright): Start, Profilwechsel, Stadtwechsel, Mission, Hilfen, Skip, XP, Buch, Export/Import, Reset, Fokus/Pause, Tastatur. WebKit-Emulation ersetzt kein echtes iPad.
- Manuell: tatsächliche Schüler-iPads, Safari, Querformat, Mehrfingertouch, Bildschirmtastatur, Audiofreigabe, Speicherfehler, Leistung und Ladezeit. Desktop ergänzend.
- Fachreview: unabhängige Kontrolle je Aufgabenfamilie und finale Freigabe durch Game Director.

## Akzeptanz
Ziel möglichst konstante 60 FPS und unter 5 s Ladezeit bei guter Verbindung; Hardware, Browser, Cache, Netz und Messverfahren vor Test dokumentieren. Keine bekannten mathematischen oder kritischen Fehler bei Release. Kein Tracking, Werbung, personenbezogene Spielerdaten oder Laufzeit-KI. Sichtbare Fehlermeldung bei Speicherproblemen. Keine personenbezogenen Testdaten im Repository.

## Definition of Done
Anforderungen erfüllt; automatisierte Tests bestanden; unabhängiges Review; keine relevanten bekannten Fehler; Dokumentation aktualisiert; bei Mathematik fachliche Freigabe. Testresultate mit Version, Umgebung und Datum festhalten; nicht ausgeführte Tests ausdrücklich markieren. Release zusätzlich vollständige Quellenabdeckung und Asset-/Namensfreigaben prüfen.

## Phase 1 – Testlauf technischer Prototyp (03.12.2026)
Umgebung: Linux-Container (4 CPU), Node 22.23.5, npm 10.9.9, Chromium 1243 (vorinstalliert, headless, Software-WebGL). Version 0.2.0-prototype.

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| TypeScript strict | `npm run typecheck` | bestanden |
| Unit-Tests (6 Dateien: Kollision, Karte, Spielfigur, Fahrzeug, Eingabe/Joystick-Mathematik, Spielkern inkl. Ein-/Aussteigen, Zoom) | `npm test` | 46 von 46 bestanden |
| Produktions-Build | `npm run build` | bestanden (Bundle ca. 1,2 MB, 326 kB gzip, überwiegend Phaser) |
| Browser-Tests Chromium Desktop + Chromium „iPad-Querformat“ (Touch-Emulation 1180×820) | `GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e` | 40 bestanden, 6 absichtlich übersprungen (projektspezifisch) |
| Mutationsprobe (Spielerkollision entfernt) | manuell | Tests schlugen erwartungsgemäß fehl (3), danach zurückgesetzt |

Durch die E2E-Tests abgedeckt: Spielstart ohne Konsolenfehler, Canvas/Minimap gezeichnet, HUD, WASD/Pfeile, Diagonale, Kollision (Gebäude, Kartenrand), Fokusverlust, Einsteigen/Fahren/Lenken/Handbremse/Aussteigen, harmlose Fahrzeugkollision, Menü/Pause, echte Touch-Ereignisse (CDP) für Joystick, Aktionstasten, Mehrfingerbedienung, Mindestgrößen (≥ 44 CSS-px).

**Nicht ausgeführt / nicht geprüft:** WebKit/Safari (Download in dieser Umgebung nicht möglich; Projekt `GMA_WEBKIT=1` vorbereitet), echtes iPad, Leistung (FPS, Ladezeit) auf Zielgeräten, der GitHub-Actions-Workflow (noch nicht gelaufen), Pages-Deployment. Die Chromium-Emulation ersetzt kein echtes iPad.

## Auf einem echten iPad zu prüfen (offen, TECH-01 / P1-H)
Geräte, iPadOS- und Safari-Version sowie Bildschirmgröße vor dem Test dokumentieren.
- [ ] Laden und Start im Safari-Querformat; Bildaufbau scharf (Retina; Canvas läuft aktuell mit 1× CSS-Auflösung → Schärfe beurteilen)
- [ ] Bildrate (Ziel 60 FPS) bei Fahrt und Laufen; Ladezeit (Ziel < 5 s)
- [ ] Joystick: Größe, Totzone, Reaktion, Daumenposition; Auslenkung bis zum Rand und darüber hinaus
- [ ] Mehrfingerbedienung: Joystick und Aktionstaste gleichzeitig; Drei-/Vierfinger-Systemgesten stören nicht
- [ ] Kein ungewolltes Zoomen (Doppeltipp, Pinch), kein Scrollen/Overscroll, kein Textmarkieren/Lupe, kein Kontextmenü bei langem Drücken
- [ ] Safe Areas (Kamera-Notch/Home-Indikator, Randgesten) – HUD nicht verdeckt
- [ ] Hochkant ↔ Querformat-Wechsel, Größenänderung (Split View/Stage Manager)
- [ ] Verhalten bei App-Wechsel, Sperren, Tab-Wechsel: Eingabe wird gelöst, Menü öffnet sich
- [ ] Aktionstasten treffsicher (Einsteigen/Aussteigen/Handbremse), Zustand „deaktiviert“ erkennbar
- [ ] Kontrast und Lesbarkeit im Freien/bei geringer Helligkeit; Farbe nie einziges Signal
- [ ] Hardwaretastatur am iPad (WASD/Pfeile/E/F/Esc)
- [ ] Fahrverhalten (Tempo, Lenkung) als Spielgefühl beurteilen – Werte sind vorläufig (O06)
