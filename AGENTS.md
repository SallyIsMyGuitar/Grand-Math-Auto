# Arbeitsanweisungen für KI-Entwickler
Verbindliche Prozessbaseline für Grand Math Auto.

1. Vor Arbeitsbeginn GDD.md, ARCHITECTURE.md, TASKS.md und die fachlich relevanten Dokumente lesen.
2. Aufgaben-ID, Umfang und Akzeptanzkriterien festhalten. Widersprüche oder offene Entscheidungen kennzeichnen; keine eigenmächtigen Konzeptänderungen.
3. Kleine, nachvollziehbare Änderungen in einem separaten Branch; keine ungeprüften Änderungen an main.
4. Tests schreiben/ausführen, Ergebnisse und nicht ausgeführte Prüfungen wahrheitsgemäß berichten. Unabhängiges Review durch einen anderen Entwickler einholen.
5. Mathematik erst nach Freigabe durch den Game Director als fachlich freigegeben kennzeichnen.
6. Dokumentation, Aufgabenstatus, Entscheidungen und Changelog passend aktualisieren. Erst nach Definition of Done integrieren.

## Rollen
Game Director: Stefan Späth (Entscheidungen, fachliche Freigabe). ChatGPT: Projektkoordination, Konzeption und Spezifikationen. Codex: unabhängige technische Code-Reviews. Rollen sind keine automatisch laufenden Agenten. Die in D25 genannte Rolle „konzeptioneller Berater“ bezeichnet ein vom Game Director je Auftrag beauftragtes KI-Modell, das Konzeptvorschläge ausarbeitet und delegierte Entscheidungen ergänzt (N50–N100); verbindlich werden sie erst durch den Game Director (D26). Die Rollen- und Modellzuordnung für neue Entwicklungsphasen wird mit der neuen Roadmap festgelegt.

Bestätigte Modellzuordnung Phase 2 (ursprünglich vom Game Director bestätigt, dokumentiert in DECISIONS.md D22; P2.3 und P2.5 durch D24 aktualisiert): P2.2.1 Mathematische Basisengine – GLM 5.3; P2.2.2 Größen – DeepSeek V4.1 Flash; P2.2.3 Geometrie und SVG – Claude Sonnet 5.5; P2.2.4 Terme und Gleichungen – GLM 5.3; P2.2.5 Direkte Proportionalität – DeepSeek V4.1 Flash; P2.2.6 GitHub-Actions-Wartung – GLM 5.3 Flash (P2.2.1 bis P2.2.6 sind abgeschlossen, gemergt und deployed); P2.3 Missionssystem (GAME-04) – Claude Opus 5.5, Claude Code, Denkaufwand Hoch (unabhängiges Review: GPT-6.2 Sol / Codex, Denkaufwand abhängig von der Komplexität); P2.4 Fortschrittssystem – noch festzulegen; P2.5 Spielstandssystem – zurückgestellt, bis das Spiel in Grundzügen funktioniert, neuer Umsetzungszeitpunkt offen. Seit 08.12.2026 sind P2.4 und P2.5 mit der Roadmap pausiert (D25).

## Konzeptionelle Neuausrichtung (08.12.2026, Game Director)
- `GDD.md` ist die zentrale, verbindliche Quelle für das **Zielkonzept** (DECISIONS.md D25, N01–N100). Frühere Konzeptvorgaben (reale Städte, Auftragsterminals, Profilfilter, automatische Browserspeicherung, sechs Ränge, keine Musik) sind überholt, bleiben aber als historischer Stand dokumentiert.
- Die bisherige Roadmap ist **pausiert**, einschließlich P2.4 und P2.5. Neue Entwicklungsphasen, Implementierungstickets oder Mechaniken des Zielkonzepts nur nach gesondertem Auftrag des Game Directors.
- Ist-Stand und Zielkonzept in jeder Dokumentation klar trennen; geplante Funktionen nie als implementiert darstellen.
- Offene Punkte und Klärungsbedarf (DECISIONS.md, Abschnitt „Konzeptionelle Neuausrichtung“) nicht eigenmächtig entscheiden.
- Lehrkräfte, Städte und Schauplätze sind ausschließlich fiktiv (N05); keine realen Orte, Schulgebäude oder Personen nachbilden.
- **Präzisierung 09.12.2026 (D26):** Der Game Director hat N50–N100 gesammelt bestätigt und B01 (wiederholbare Missionen nur als Aufgabenserien bei der Lehrkraft), B05 (zwei gestufte Hinweise, dann Musterlösung), B06 (Wertung des Erstversuchs) und B09 (technische Freigabe P2.3) entschieden. Neue offene Punkte K-F bis K-K stehen in DECISIONS.md und sind nicht eigenmächtig zu entscheiden.
- **Fachliche Konsolidierung Zahlenheim 09.12.2026 (D27):** Der Game Director hat E-01 bis E-10 entschieden (Hybridmodell für Schwierigkeitsstufen, fachlicher Umfang, Notation, Hohlmaße und Zeit, Aufgabenformen, Ausschluss von GW5-11/13/14, Taschenrechnerregel, Spezialgebiete der acht Lehrkräfte, Qualitätsbefunde Q01–Q15, Jahrgangsabgrenzung). K-J und O13 sind damit **konzeptionell entschieden, nicht implementiert**. Grundwissenskatalog: CURRICULUM.md; Qualitäts- und Anforderungsregister: REQUIREMENTS.md; verbindliche Notation: MATH_STYLE_GUIDE.md. Die dabei erkannten Punkte K-L bis K-P hat der Game Director ebenfalls entschieden (Zuordnungen bestätigt, Ergänzungen EZ-01 bis EZ-06 aufgenommen – Zielumfang 108, Eingabe gemischter Zahlen in drei Feldern, kein sichtbares „ggT“, Tausendergliederung ab fünf Stellen); konzeptionell entschieden, nicht implementiert. Keine Kompetenz und keine Generatorfamilie ist fachlich freigegeben; Q01–Q18 bleiben bis zur technischen Korrektur offen. Die vom Game Director bestätigten Befunde des unabhängigen Reviews (A01–A08, R01–R04) sind dokumentarisch eingearbeitet (D27, Abschnitt „Review-Korrekturen zu PR #23“). Das unabhängige Codex-Nachreview des Stands `862a31d` einschließlich einer unabhängigen amtlichen Quellenprüfung durch Codex ist abgeschlossen; die bestätigten Befunde (Restbefunde A01, A03, A05, A07 sowie N01–N17, darunter Q17 und Q18) sind dokumentarisch eingearbeitet (D27, Abschnitt „Abschließendes Nachreview und unabhängige Quellenprüfung“). Ein fokussiertes unabhängiges Abschlussreview und die Freigabe durch den Game Director stehen aus; O14 bleibt offen.

**Ist-Stand (09.12.2026, auf GitHub geprüft):**
- `main` @ `751052c` (Merge von PR #22, Dokumentation D26); CI erfolgreich ([Lauf 48335213521](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48335213521)). Anwendungscode-Stand `0.9.0-prototype`, unverändert seit `f8782e8` (Merge PR #17); PR #21 änderte nur CI und Tests der Browserprüfung, PR #20 und PR #22 nur Dokumentation. *(Vorher: `47dd31d`, CI-Lauf 48268725033.)*
- **Implementiert:** technisches Fundament P1, P2.1–P2.3 (frühere Konzeptbasis); Funktionen des Zielkonzepts sind nicht implementiert.
- **Automatisiert geprüft:** alle CI-Pflichtjobs für `main` erfolgreich (siehe oben); Testumfang in TESTING.md.
- **Unabhängig technisch freigegeben:** Phase 1 (D21) und P2.3 (Nachreview 6228945233 zu PR #17, D26). P2.1–P2.2.6 sind vom Game Director als abgeschlossen, gemergt und deployed bestätigt (D24); die Reviewnachweise stehen je Paket in TASKS.md.
- **Fachlich abgenommen bzw. praktisch erprobt:** Phase 1 nach physischem iPad-Test (D19). Für P2.3 stehen fachliche Abnahme und physischer iPad-Test aus. Für P2.2 bleibt O14 teilweise offen: Die amtlichen PDF-Sichtprüfungen (Grundlegende Inhalte 5 und 6, Zeichenkatalog) sind seit 09.12.2026 durchgeführt (CURRICULUM_SOURCES.md); technische Korrektur, Sichtprüfung der gerenderten Geometrieabbildungen und fachliche Abnahme stehen aus (D27).
- **Veröffentlicht:** `751052c` (Merge PR #22) über den manuellen Pages-Workflow am 09.12.2026 ([Lauf 48339398961](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48339398961)); zuvor `458c347` (Lauf 48264989452) und `f8782e8` am 07.12.2026. Der veröffentlichte Stand entspricht `main`.

Früherer Ist-Stand (historisch): Ist-Stand `main` (08.12.2026): P2.3 einschließlich P2.3.3.1 und P2.3.3.2 ist gemergt (PR #16, #17; `0.9.0-prototype`, Commit `f8782e8`); fachliche Abnahme und physischer iPad-Test laut Dokumentation ausstehend.

## Früherer Projektstand (07.12.2026, vom Game Director bestätigt; historisch)
P2.1 und P2.2.1 bis P2.2.6 sind abgeschlossen, gemergt und deployed. P2.3 – Missionssystem (GAME-04) befindet sich in der Konzeption; für die erste spielbare Missionsintegration ist Variante B bestätigt: Lehrkraft mit fest zugeordnetem Thema, Terminal mit gemischten Mathematikaufgaben, jeweils fünf Aufgaben (DECISIONS.md D24). P2.5 – Spielstandssystem ist zurückgestellt (D24). Offen bleiben insbesondere O14 (Quellenabgleich P2.2.3) und die ausstehenden amtlichen PDF-Sichtprüfungen; die Browser-Sichtprüfungen O15/O16 sind abgeschlossen. Historische Reviewbefunde und Entwicklungsstände in den Abschnitten unten und in TASKS.md, DECISIONS.md, CHANGELOG.md sind als historischer Stand gekennzeichnet und bleiben unverändert erhalten.

## Modellauswahl (zukünftige Regel)
Jeder Entwicklungs- und Reviewauftrag enthält eine Empfehlung für Modell, Umgebung und Denkaufwand; der Game Director entscheidet über die tatsächliche Modellauswahl. Bei Mistral-gehosteten Modellen in Mistral Vibe Cloud ist der Denkaufwand automatisch und nicht manuell einstellbar. Reguläre Reviews sollen bevorzugt mit GPT-6.2 Sol und mittlerem oder hohem Denkaufwand erfolgen; GPT-6.2 Astra ist komplexen Eskalationen vorbehalten. Nachprüfungen konzentrieren sich auf offene Reviewbefunde und tatsächlich geänderte Komponenten; bereits erfolgreich durchgeführte Prüfungen werden nicht ohne konkreten Anlass wiederholt. Die vollständigen automatisierten Qualitätsanforderungen und CI-Pflichtjobs bleiben unverändert.

## Tatsächlich eingesetzte Entwicklermodelle (historischer Stand je Umsetzung)
Die folgenden Abschnitte beschreiben den historischen Stand zum Zeitpunkt der jeweiligen Umsetzung, einschließlich der damals offenen Prüfungen und Abnahmen. P2.1 und P2.2.1 bis P2.2.6 sind inzwischen vom Game Director als abgeschlossen bestätigt und gemergt (P2.1: PR #4; P2.2.1: PR #5; P2.2.2: PR #6; P2.2.3: PR #7; P2.2.4: PR #8; P2.2.5: PR #9; P2.2.6: PR #10) und deployed.

### P2.2.1 und P2.2.2
- Erstimplementierung (P2.2.1, 0.4.0-prototype): GLM 5.3.
- P2.2.1.1 (0.4.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel.
- P2.2.1.2 (0.4.2-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.1.3 (0.4.3-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.1.4 (0.4.4-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.2 (0.5.0-prototype): DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.2.1 (0.5.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel.
- P2.2.2.2 (0.5.2-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).

## Tatsächlich eingesetztes Entwicklermodell für P2.2.3
- P2.2.3 (0.6.0-prototype): Claude Sonnet 5.5, Denkaufwand Hoch (Claude Code, Cloud-Sitzung). Unabhängige Prüfung (GPT-6.2 Sol / Codex) und fachliche Abnahme durch den Game Director standen damals aus; P2.2.3 galt seinerzeit als nicht freigegeben (historisch; P2.2.3 ist inzwischen abgeschlossen, gemergt und deployed).
- P2.2.3.1 (0.6.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Korrekturen K01–K06 nach Review. Nachprüfung und fachliche Abnahme standen damals aus (historisch; inzwischen abgeschlossen).
- P2.2.4 (0.7.0-prototype): GLM 5.3 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): Terme und Gleichungen (M06-ALG-01 bis 03) in den Teilen A und B auf dem Branch vibe/p2-2-4-terme-gleichungen-fc3636. Unabhängige Prüfung und fachliche Abnahme standen damals aus (P2.2.4 ist inzwischen abgeschlossen, freigegeben, gemergt und deployed).
- P2.2.4.1 (0.7.1-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): Korrekturen K01–K07.
- P2.2.4.2 (0.7.2-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Restkorrekturen K01, K02, K04, K05, K06 nach Review 6205397146 auf PR #8. Nachprüfung und fachliche Abnahme standen damals aus (inzwischen abgeschlossen).
- P2.2.4.3 (0.7.3-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): Restkorrekturen K04–K06 nach Review 6206657030 auf PR #8.

## Tatsächlich eingesetztes Entwicklermodell für P2.2.5
- P2.2.5 Teil A (Direkte Proportionalität, M06-PROP-01/02) und Teil B (Prozentrechnung, M06-PROP-03): DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch), Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Teil A ohne Versionsanhebung (0.7.3-prototype), Teil B hebt auf 0.8.0-prototype an. Unabhängige Prüfung (GPT-6.2 Sol / Codex, Denkaufwand Mittel) und fachliche Abnahme standen damals aus; P2.2.5 galt seinerzeit als **nicht freigegeben** (historisch; P2.2.5 ist inzwischen abgeschlossen, gemergt und deployed).
- P2.2.5.2 (0.8.2-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): gezielte Restkorrekturen K01 (diskreter Ablesepunkt), K05b (Gleichungsoptionen), K08 (Regressionstests), K09 (Dokumentationskonsistenz) nach Review 6209976531 auf PR #9. Unabhängige Nachprüfung und fachliche Abnahme standen damals aus; P2.2.5 galt seinerzeit als **nicht freigegeben** (historisch; inzwischen abgeschlossen).
- P2.2.5.3 (0.8.3-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): letzte Restkorrekturen K05b (symmetrische Gleichungsoptionen) und K09 (ROADMAP-Status) nach Review 6210144087 auf PR #9. Unabhängige Nachprüfung und fachliche Abnahme standen damals aus; P2.2.5 galt seinerzeit als **nicht freigegeben** (historisch; inzwischen abgeschlossen).
- P2.2.5.1 (0.8.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Korrekturen K01–K09 nach Review 6209480030 auf PR #9, Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Unabhängige Nachprüfung und fachliche Abnahme standen damals aus; P2.2.5 galt seinerzeit als **nicht freigegeben** (historisch; inzwischen abgeschlossen).

### P2.2.6
- P2.2.6 (0.8.3-prototype unverändert): GLM 5.3 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): reine Infrastrukturwartung der GitHub Actions (Node.js 24 statt 20), Dependabot für `github-actions`, Dokumentation. Kein Spielcode, keine npm-Abhängigkeit, keine Versionsanhebung. Der Pages-Workflow war erst nach dem Merge unter regulären Bedingungen prüfbar; P2.2.1–P2.2.6 sind inzwischen abgeschlossen, gemergt und deployed, O14 bleibt offen.

## Tatsächlich eingesetzte Entwicklermodelle für P2.3
- P2.3.1-A (Missionsdaten und Zustandsmodell): Claude Opus 5.5, Claude Code, Denkaufwand Hoch.
- P2.3.1-B (Aufgabenauswahl und Generierung): Claude Sonnet 5.5, Claude Code (Cloud-Sitzung), Denkaufwand Mittel. Review und Abnahme stehen aus.
- P2.3.1-C (Antwortverarbeitung und Statistik): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Review und Abnahme stehen aus.
- P2.3.1.1 (Reviewkorrekturen K01–K05 nach Review 6211616228): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Korrekturen umgesetzt, bereit zur unabhängigen Nachprüfung, noch nicht freigegeben.
- P2.3.1-D/E/F (Hilfen, Wechsel/Abschluss/Abbruch, Integration): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. P2.3.1 ist implementiert und bereit für das unabhängige Review (GPT-6.2 Sol / Codex), nicht unabhängig freigegeben.

- P2.3.2-A bis D (Aufgabenoverlay, Branch `feature/p2-3-task-overlay`): Claude Sonnet 5.5, Claude Code (Cloud-Sitzung), Denkaufwand Mittel. P2.3.1 ist abgeschlossen und gemergt (PR #12). P2.3.2 ist implementiert und bereit für das unabhängige Review (GPT-6.2 Sol / Codex); nicht unabhängig freigegeben, nicht in das Spiel integriert.
- P2.3.2.1 (Reviewkorrekturen K01–K08 nach Review 6212182450 auf PR #13): Claude Sonnet 5.5, Claude Code (Cloud-Sitzung), Denkaufwand Hoch. Implementiert, bereit für die unabhängige Nachprüfung; keine technische oder fachliche Freigabe; physischer iPad-Test steht aus.

- P2.3.3-A (Missionsangebot, Annahme, Seed-Vergabe; Branch `feature/p2-3-mission-integration`): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Implementierter Zwischenstand (T146–T150), nicht gemergt, nicht deployed, kein Review; Overlay-Integration folgt in Paket B. T142–T145 bestätigt.
- P2.3.3-B (Overlay-Anbindung, Spielpause, Eingabe-Reset; Branch `feature/p2-3-mission-integration`): Claude Sonnet 5.5, Claude Code, Denkaufwand Hoch. Implementierter Zwischenstand (T151–T155), nicht gemergt, nicht deployed, kein Review; Abschluss-/Abbruch-/Rückkehrintegration folgt in Paket C.
- P2.3.3-C (Missionsabschluss, Abbruch, Rückkehr, Wiederholbarkeit; Branch `feature/p2-3-mission-integration`): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Implementierter Zwischenstand (T156–T158), nicht gemergt, nicht deployed, keine unabhängige Prüfung, nicht freigegeben; Paket D offen.
- P2.3.3-D (Gesamttests, Dokumentation, Version 0.9.0-prototype, Draft-PR): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. P2.3.3 implementiert, bereit zur unabhängigen Prüfung (GPT-6.2 Sol / Codex); GAME-04: technische Gesamtfreigabe, fachliche Abnahme und physischer iPad-Test ausstehend. P2.4 nicht begonnen, P2.5 zurückgestellt. *(Historischer Stand; P2.3 ist seit dem Nachreview 6228945233 technisch freigegeben, DECISIONS.md D26.)*
- P2.3.3.1 (Reviewkorrekturen K01–K09 zu PR #16, Review 6213658481): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Korrekturen umgesetzt, bereit zum unabhängigen Nachreview, nicht technisch freigegeben. T117–T160 vom Game Director bestätigt. *(Historischer Stand; P2.3 ist seit dem Nachreview 6228945233 technisch freigegeben, DECISIONS.md D26.)*

- P2.3.3.2 (Testlücken aus dem Nachreview 6227134913 zu PR #16): Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Testergänzung (vierstufiger Wiederholungstest, Zeigerklick-Abläufe) und neutrale Begrüßungstexte; T161–T162 bestätigt; implementiert, bereit zum unabhängigen Nachreview, nicht technisch freigegeben; fachliche Abnahme und physischer iPad-Test ausstehend. *(Historischer Stand; P2.3 ist seit dem Nachreview 6228945233 technisch freigegeben, DECISIONS.md D26.)*

### CI-Hotfix Vitest-Worker (07.12.2026)
- Branch `fix/ci-vitest-workers`: DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch). Reine CI-Korrektur nach dem Merge von PR #13: ausschließlich der Schritt `npm test` im Job `checks` bekommt `env: VITEST_MAX_WORKERS: '1'`, weil die unabhängigen Reviews die vollständige Suite nur mit einem Worker und unveränderten Zeitlimits stabil durchliefen. Keine Änderung an Tests, Zeitlimits, Retries, Generatoren, Spielmechanik, Abhängigkeiten, Version, den fünf CI-Pflichtjobs oder dem Deployment-Gate; Auslöser des Gate-Jobs bleibt unverändert. Unabhängige Prüfung und Freigabe stehen aus.

### CI-Hotfix Pages-Deployment Vitest-Worker (07.12.2026)
- Branch `fix/pages-vitest-workers`: DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch), Ausgangsstand `a09fe33`. Der Hotfix aus PR #14 begrenzte Vitest nur im Job `checks` der CI; das manuelle Pages-Deployment führte `npm test` weiterhin unbegrenzt aus und scheiterte im Lauf 47696243140 an M06-PROP-02 Stufe 2 (1000 Instanzen, 5086 ms bei 5000 ms).
- Änderung: ausschließlich der Schritt `npm test` im Job `build` von `.github/workflows/pages.yml` erhält `env: VITEST_MAX_WORKERS: '1'` (Begründung als YAML-Kommentar), identisch zu `ci.yml`. Alle Workflows geprüft; weitere direkte oder indirekte Vitest-Aufrufe existieren nicht.
- Unverändert: Tests, Zeitlimits, Retries, Generatoren, Mathematik-Engine, Spielmechanik, Abhängigkeiten, Version, die erneute Unit-Test-Ausführung im Pages-Deployment, das Deployment-Gate und die fünf CI-Pflichtjobs. P2.3.3 ist nicht begonnen. Unabhängige Prüfung und Freigabe stehen aus.

## Grenzen
Keine zusätzlichen Features, Laufzeit-KI, Accounts, Tracking, Werbung, Backend, Gewalt oder neue Abhängigkeiten ohne begründete Freigabe. Keine echten personenbezogenen Spielerdaten. Keine ungeklärten Assets oder Lehrkraftporträts veröffentlichen. Keine Quellenprüfung, Tests oder Freigaben behaupten, die nicht stattgefunden haben. Mathematische Fehler sind Releaseblocker.

## Übergabeformat (Vorschlag)
Aufgaben-ID; geänderte Dateien; Entscheidungen; Testbefehle und tatsächliche Ergebnisse; bekannte Risiken; offene Fragen; Reviewstatus; nächste Schritte.
