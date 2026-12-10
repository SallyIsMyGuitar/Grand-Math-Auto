# Entwicklungsroadmap

> **Status 08.12.2026: pausiert und durch die konzeptionelle Neuausrichtung überholt** (DECISIONS.md D25, N01–N100; Zielkonzept in `GDD.md`). Die Phasen und Gates unten beschreiben die **historische** Roadmap auf Basis des früheren Konzepts (reale Städte, Terminals, Profilfilter). Sie bleiben als Nachweis erhalten, werden aber nicht weiterverfolgt.
>
> - **Ist-Stand:** Phase 1 vom Game Director abgenommen (D19, D21); aus Phase 2 sind P2.1, P2.2.1–P2.2.6 und P2.3 (einschließlich P2.3.3.1/P2.3.3.2) in `main` gemergt (zuletzt PR #16 und #17, `0.9.0-prototype`, Anwendungscode-Stand `f8782e8`). P2.3 ist technisch freigegeben (Nachreview 6228945233, D26). Danach folgten nur PR #21 (CI) sowie PR #20, PR #22 und PR #23 (Dokumentation); `main` steht auf `8e80c92`. Veröffentlicht ist `751052c` (Pages-Lauf 48339398961 am 09.12.2026; zuvor `458c347` und `f8782e8`). Fachliche Abnahme und physischer iPad-Test von P2.3 stehen aus.
> - **Präzisierung (D26, 09.12.2026):** Die Präzisierungen des Zielkonzepts nach der Konsistenzprüfung ändern nichts an der Pause; eine neue Roadmap entsteht weiterhin nur nach gesondertem Auftrag.
> - **Fachliche Konsolidierung Zahlenheim (D27, 09.12.2026):** E-01 bis E-10 sind dokumentiert; K-J und O13 sind konzeptionell entschieden, aber nicht implementiert. Das Anforderungsregister `REQUIREMENTS.md` ist **keine** Roadmap und legt keine Reihenfolge fest. Die Pause gilt unverändert.
> - **Pausiert:** P2.4 (Fortschrittssystem), P2.5 (Spielstandssystem) und die Phasen 3–7. Sie werden erst nach einem gesonderten Auftrag neu bewertet.
> - **Keine neue Roadmap:** Eine neue Entwicklungsreihenfolge wird erst nach fachlicher Ausarbeitung und technischer Bestandsaufnahme beauftragt. Festgelegt ist lediglich, dass zunächst nur Zahlenheim (Welt 1) entwickelt und praktisch erprobt wird (N33).
> - **Spielwelt Zahlenheim (D28, 09.12.2026):** Die Spielweltkonzeption Z01–Z67 ist dokumentiert (`WORLD_ZAHLENHEIM.md`), aber nicht implementiert. Sie ist **keine** Roadmap und legt keine Entwicklungsreihenfolge fest; die Roadmap bleibt pausiert.

## Historische Roadmap (Stand bis 07.12.2026)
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

Stand 07.12.2026: In Phase 2 sind laut Bestätigung des Game Directors P2.1 (NPC und Terminal) sowie die Generatoren P2.2.1 (Basisengine), P2.2.2 (Größen), P2.2.3 (Geometrie mit SVG-Abbildungen; nach unabhängigem Review in 0.6.1-prototype korrigiert), P2.2.4 (Terme und Gleichungen), P2.2.5 (Direkte Proportionalität mit Zuordnungsgraphen und Prozentrechnung mit Prozentstreifen) und P2.2.6 (GitHub-Actions-Wartung) abgeschlossen, gemergt (PR #4 bis PR #10) und deployed. Damit bestehen **25 Generatorfamilien** (75 000 Generatorinstanzen) in Version 0.8.3-prototype (P2.2.5.1–P2.2.5.3: Korrekturen nach den Reviews zu PR #9). Der Quellenabgleich O14 aus P2.2.3 und die amtliche PDF-Sichtprüfung bleiben offen; die Browser-Sichtprüfungen O15/O16 sind abgeschlossen. Die Abbildungen sind noch nicht in das Spiel eingebunden (Aufgabenoverlay: P2.3).

*(Historischer Stand 07.12.2026; P2.3 ist inzwischen gemergt und technisch freigegeben, siehe Ist-Stand oben und DECISIONS.md D26.)* P2.3 – Missionssystem (GAME-04): P2.3.1 abgeschlossen und unabhängig freigegeben, P2.3.2 technisch unabhängig freigegeben und gemergt (PR #12, #13), P2.3.3 (Spielintegration) implementiert in `0.9.0-prototype`, bereit zur unabhängigen Prüfung; technische Gesamtfreigabe, fachliche Abnahme und physischer iPad-Test stehen aus. P2.4 nicht begonnen. Ursprünglicher Konzeptstand: Für die erste spielbare Missionsintegration ist Variante B vom Game Director bestätigt: Lehrkraft mit fest zugeordnetem Thema, Terminal mit gemischten Mathematikaufgaben, jeweils fünf Aufgaben (DECISIONS.md D24). Vorgesehenes Entwicklermodell: Claude Opus 5.5, Claude Code, Denkaufwand Hoch; unabhängiges Review: GPT-6.2 Sol / Codex, Denkaufwand abhängig von der Komplexität. P2.5 – Spielstandssystem wird zurückgestellt, bis das Spiel in Grundzügen funktioniert; der neue Umsetzungszeitpunkt bleibt offen (DECISIONS.md D24). Frühere Statusangaben in diesem Dokument und den anderen Projektdokumenten zum damaligen Prüf- und Abnahmestand (z. B. „Die unabhängige technische Prüfung und die fachliche Abnahme von P2.2.3 und P2.2.5 stehen aus“, Stand 07.12.2026 vor dieser Bereinigung) sind historisch.
