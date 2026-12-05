# Entwicklungsroadmap
Keine Zeitplanung; Reihenfolge bestätigt, konkrete Gates vorgeschlagen.

| Phase | Ergebnis / Gate |
|---|---|
| 0 – Setup | Repository, Stackversionen, CI, Dokumente, Quellenzugang und Geräteprofil |
| 1 – Technischer Prototyp | Kleine Diedorf-Testkarte, Kamera, Touch/Tastatur, Fahrzeug, harmlose Kollisionen, echtes iPad getestet |
| 2 – Spielbarer Prototyp | Lehrkraft (Platzhalter oder freigegeben), Terminal, erste freigegebene Generatoren, Mission, XP, Speicher, Buch-Grundfunktion |
| 3 – Diedorf | Vollständiger geprüfter Grundwissensumfang 5/6, Karte, alle drei Missionstypen, UI |
| 4 – Friedberg | Grundwissen 7, beide Profile, Karte und geprüfte Inhalte |
| 5 – Gersthofen | Grundwissen 8, beide Profile, Karte und geprüfte Inhalte |
| 6 – Augsburg | Grundwissen 9, beide Profile, Wahrzeichen und Schule |
| 7 – Release | Gesamtprüfung, Geräteperformance, Datenschutz, Rechte, Freigabe, GitHub Pages |

Quellenextraktion, Generatorentwicklung und Assetproduktion können parallel erfolgen, soweit Abhängigkeiten erfüllt sind. Jede Stufe mit Tests und Review. Prototyp ist nicht gleich vollständige Version. Keine Veröffentlichung ungeprüfter mathematischer Inhalte.

Stand 06.12.2026 (P2.2.5 Teil A): In Phase 2 sind die Generatoren P2.2.1 (Basisengine), P2.2.2 (Größen), P2.2.3 (Geometrie mit SVG-Abbildungen; nach unabhängigem Review in 0.6.1-prototype korrigiert), P2.2.4 (Terme und Gleichungen) und – als Teil A von P2.2.5 – M06-PROP-01/02 zur direkten Proportionalität mit Zuordnungsgraphen implementiert und lokal geprüft. Damit bestehen **24 Generatorfamilien** (72 000 Generatorinstanzen). Teil B (M06-PROP-03 Prozentrechnung) folgt auf demselben Branch und hebt die Version auf 0.8.0-prototype an (25 Familien, 75 000 Instanzen). Die unabhängige technische Prüfung und die fachliche Abnahme von P2.2.3, P2.2.4 und P2.2.5 stehen aus; der Quellenabgleich O14 aus P2.2.3 bleibt offen. Die Abbildungen sind noch nicht in das Spiel eingebunden (Aufgabenoverlay: P2.3).
