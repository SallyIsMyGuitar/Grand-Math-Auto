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

Stand 08.12.2026: In Phase 2 sind laut Bestätigung des Game Directors P2.1 (NPC und Terminal) sowie die Generatoren P2.2.1 (Basisengine), P2.2.2 (Größen), P2.2.3 (Geometrie mit SVG-Abbildungen; nach unabhängigem Review in 0.6.1-prototype korrigiert), P2.2.4 (Terme und Gleichungen), P2.2.5 (Direkte Proportionalität mit Zuordnungsgraphen und Prozentrechnung mit Prozentstreifen) und P2.2.6 (GitHub-Actions-Wartung) abgeschlossen, gemergt (PR #4 bis PR #10) und deployed. Damit bestehen **25 Generatorfamilien** (75 000 Generatorinstanzen); sie wurden mit Version 0.8.3-prototype abgeschlossen (P2.2.5.1–P2.2.5.3: Korrekturen nach den Reviews zu PR #9), die aktuelle Version ist 0.9.0-prototype (P2.3.3-D). Der Quellenabgleich O14 aus P2.2.3 und die amtliche PDF-Sichtprüfung bleiben offen; die Browser-Sichtprüfungen O15/O16 sind abgeschlossen. Die Abbildungen sind mit dem Aufgabenoverlay über P2.3.2 und die Spielintegration P2.3.3 im Spiel eingebunden.

P2.3 – Missionssystem (GAME-04): P2.3.1 abgeschlossen und unabhängig freigegeben, P2.3.2 technisch unabhängig freigegeben und gemergt (PR #12, #13), P2.3.3 (Spielintegration) mit den Korrekturrunden P2.3.3.1/P2.3.3.2 in `0.9.0-prototype` technisch abgeschlossen: PR #17 ist gemergt (letzter geprüfter PR-Head `767e819`, Merge-Commit `f8782e8`), das abschließende unabhängige Nachreview lautet APPROVED (Review 6228945233), alle fünf CI-Pflichtjobs und das Pages-Deployment waren erfolgreich. Die physische Abnahme auf dem iPad hat der Game Director am 08.12.2026 durchgeführt; Einzelprüfungen der Abnahmecheckliste sind nicht als bestanden dokumentiert. Offen sind die fachliche Abnahme durch den Game Director sowie O14 und die amtlichen PDF-Sichtprüfungen. P2.4 ist nicht begonnen. Für die erste spielbare Missionsintegration gilt unverändert die bestätigte Variante B: Lehrkraft mit fest zugeordnetem Thema, Terminal mit gemischten Mathematikaufgaben, jeweils fünf Aufgaben (DECISIONS.md D24). Vorgesehenes Entwicklermodell: Claude Opus 5.5, Claude Code, Denkaufwand Hoch; unabhängiges Review: GPT-6.2 Sol / Codex, Denkaufwand abhängig von der Komplexität. P2.5 – Spielstandssystem wird zurückgestellt, bis das Spiel in Grundzügen funktioniert; der neue Umsetzungszeitpunkt bleibt offen (DECISIONS.md D24). Frühere Statusangaben in diesem Dokument und den anderen Projektdokumenten zum damaligen Prüf- und Abnahmestand (z. B. „Die unabhängige technische Prüfung und die fachliche Abnahme von P2.2.3 und P2.2.5 stehen aus“, „P2.3.3 bereit zur unabhängigen Prüfung“, Stand vor dieser Bereinigung) sind historisch.
