# Teststrategie und Qualitätsstandards
Status: Testplan, keine Tests ausgeführt; noch kein Spielcode.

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
