# Arbeitsanweisungen für KI-Entwickler
Verbindliche Prozessbaseline für Grand Math Auto.

1. Vor Arbeitsbeginn GDD.md, ARCHITECTURE.md, TASKS.md und die fachlich relevanten Dokumente lesen.
2. Aufgaben-ID, Umfang und Akzeptanzkriterien festhalten. Widersprüche oder offene Entscheidungen kennzeichnen; keine eigenmächtigen Konzeptänderungen.
3. Kleine, nachvollziehbare Änderungen in einem separaten Branch; keine ungeprüften Änderungen an main.
4. Tests schreiben/ausführen, Ergebnisse und nicht ausgeführte Prüfungen wahrheitsgemäß berichten. Unabhängiges Review durch einen anderen Entwickler einholen.
5. Mathematik erst nach Freigabe durch den Game Director als fachlich freigegeben kennzeichnen.
6. Dokumentation, Aufgabenstatus, Entscheidungen und Changelog passend aktualisieren. Erst nach Definition of Done integrieren.

## Rollen
Game Director: Stefan Späth (Entscheidungen, fachliche Freigabe). ChatGPT: Projektkoordination, Konzeption und Spezifikationen. Codex: unabhängige technische Code-Reviews. Rollen sind keine automatisch laufenden Agenten.

Bestätigte Modellzuordnung Phase 2 (vom Game Director bestätigt, dokumentiert in DECISIONS.md D22): P2.2.1 Mathematische Basisengine – GLM 5.3; P2.2.2 Größen – DeepSeek V4.1 Flash; P2.2.3 Geometrie und SVG – Claude Sonnet 5.5; P2.2.4 Terme und Gleichungen – GLM 5.3 (abgeschlossen, freigegeben, gemergt und deployed); P2.2.5 Direkte Proportionalität – DeepSeek V4.1 Flash; P2.3 Missionssystem – Claude Sonnet 5.5; P2.4 Fortschrittssystem und P2.5 Spielstandssystem – noch festzulegen.

## Modellauswahl (zukünftige Regel)
Jeder Entwicklungs- und Reviewauftrag enthält eine Empfehlung für Modell, Umgebung und Denkaufwand; der Game Director entscheidet über die tatsächliche Modellauswahl. Bei Mistral-gehosteten Modellen in Mistral Vibe Cloud ist der Denkaufwand automatisch und nicht manuell einstellbar. Reguläre Reviews sollen bevorzugt mit GPT-6.2 Sol und mittlerem oder hohem Denkaufwand erfolgen; GPT-6.2 Astra ist komplexen Eskalationen vorbehalten. Nachprüfungen konzentrieren sich auf offene Reviewbefunde und tatsächlich geänderte Komponenten; bereits erfolgreich durchgeführte Prüfungen werden nicht ohne konkreten Anlass wiederholt. Die vollständigen automatisierten Qualitätsanforderungen und CI-Pflichtjobs bleiben unverändert.

## Tatsächlich eingesetzte Entwicklermodelle für P2.2.1 und P2.2.2
- Erstimplementierung (P2.2.1, 0.4.0-prototype): GLM 5.3.
- P2.2.1.1 (0.4.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel.
- P2.2.1.2 (0.4.2-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.1.3 (0.4.3-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.1.4 (0.4.4-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.2 (0.5.0-prototype): DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).
- P2.2.2.1 (0.5.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel.
- P2.2.2.2 (0.5.2-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch).

## Tatsächlich eingesetztes Entwicklermodell für P2.2.3
- P2.2.3 (0.6.0-prototype): Claude Sonnet 5.5, Denkaufwand Hoch (Claude Code, Cloud-Sitzung). Unabhängige Prüfung (GPT-6.2 Sol / Codex) und fachliche Abnahme durch den Game Director stehen aus; P2.2.3 ist nicht freigegeben.
- P2.2.3.1 (0.6.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Korrekturen K01–K06 nach Review. Nachprüfung und fachliche Abnahme stehen aus.
- P2.2.4 (0.7.0-prototype): GLM 5.3 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): Terme und Gleichungen (M06-ALG-01 bis 03) in den Teilen A und B auf dem Branch vibe/p2-2-4-terme-gleichungen-fc3636. Unabhängige Prüfung und fachliche Abnahme standen damals aus (P2.2.4 ist inzwischen abgeschlossen, freigegeben, gemergt und deployed).
- P2.2.4.1 (0.7.1-prototype): Mistral Large 4 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): Korrekturen K01–K07.
- P2.2.4.2 (0.7.2-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Restkorrekturen K01, K02, K04, K05, K06 nach Review 6205397146 auf PR #8. Nachprüfung und fachliche Abnahme standen damals aus (inzwischen abgeschlossen).
- P2.2.4.3 (0.7.3-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): Restkorrekturen K04–K06 nach Review 6206657030 auf PR #8.

## Tatsächlich eingesetztes Entwicklermodell für P2.2.5
- P2.2.5 Teil A (Direkte Proportionalität, M06-PROP-01/02) und Teil B (Prozentrechnung, M06-PROP-03): DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch), Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Teil A ohne Versionsanhebung (0.7.3-prototype), Teil B hebt auf 0.8.0-prototype an. Unabhängige Prüfung (GPT-6.2 Sol / Codex, Denkaufwand Mittel) und fachliche Abnahme stehen aus; P2.2.5 ist **nicht freigegeben**.
- P2.2.5.2 (0.8.2-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): gezielte Restkorrekturen K01 (diskreter Ablesepunkt), K05b (Gleichungsoptionen), K08 (Regressionstests), K09 (Dokumentationskonsistenz) nach Review 6209976531 auf PR #9. Unabhängige Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist **nicht freigegeben**.
- P2.2.5.3 (0.8.3-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung): letzte Restkorrekturen K05b (symmetrische Gleichungsoptionen) und K09 (ROADMAP-Status) nach Review 6210144087 auf PR #9. Unabhängige Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist **nicht freigegeben**.
- P2.2.5.1 (0.8.1-prototype): Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung): Korrekturen K01–K09 nach Review 6209480030 auf PR #9, Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Unabhängige Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist **nicht freigegeben**.

## Tatsächlich eingesetztes Entwicklermodell für P2.2.6
- P2.2.6 (0.8.3-prototype unverändert): GLM 5.3 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch): reine Infrastrukturwartung der GitHub Actions (Node.js 24 statt 20), Dependabot für `github-actions`, Dokumentation. Kein Spielcode, keine npm-Abhängigkeit, keine Versionsanhebung. Der Pages-Workflow ist erst nach dem Merge unter regulären Bedingungen prüfbar; P2.2.1–P2.2.5 bleiben abgeschlossen, O14 bleibt offen.

## Grenzen
Keine zusätzlichen Features, Laufzeit-KI, Accounts, Tracking, Werbung, Backend, Gewalt oder neue Abhängigkeiten ohne begründete Freigabe. Keine echten personenbezogenen Spielerdaten. Keine ungeklärten Assets oder Lehrkraftporträts veröffentlichen. Keine Quellenprüfung, Tests oder Freigaben behaupten, die nicht stattgefunden haben. Mathematische Fehler sind Releaseblocker.

## Übergabeformat (Vorschlag)
Aufgaben-ID; geänderte Dateien; Entscheidungen; Testbefehle und tatsächliche Ergebnisse; bekannte Risiken; offene Fragen; Reviewstatus; nächste Schritte.
