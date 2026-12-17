# Aufgabenregister
Status: **Neuausrichtung 08.12.2026:** Bisherige zukünftige Aufgaben sind pausiert (DECISIONS.md D25; Zielkonzept in GDD.md). Historischer Status Stand 07.12.2026 – **Phase 1 vom Game Director abgenommen** (Version 0.2.5-prototype nach physischem iPad-Praxistest, Phase 2 freigegeben; Details und Reviewstatus im Abschnitt „Phase-1-Abnahme und Reviewstatus“). Laut Bestätigung des Game Directors sind P2.1 und P2.2.1 bis P2.2.6 abgeschlossen, gemergt (PR #4 bis PR #10) und deployed. P2.3 – Missionssystem (GAME-04) befindet sich in der Konzeption (Variante B bestätigt, DECISIONS.md D24); P2.5 – Spielstandssystem ist zurückgestellt, der neue Umsetzungszeitpunkt bleibt offen (D24). Die Abschnitte zu den einzelnen Teilaufgaben beschreiben den historischen Stand zum jeweiligen Zeitpunkt. Die unabhängige Nachprüfung von P1.5.1 ist seit dem Review von PR #4 erfolgreich abgeschlossen (APPROVED). Die Statusangaben in den Abschnitten Phase 1.1–1.5 sind historisch und beschreiben den Stand zum jeweiligen Zeitpunkt. IDs und Zuordnungen sind Vorschläge.

| ID | Aufgabe | Abhängigkeit | Akzeptanzkriterium |
|---|---|---|---|
| SET-01 | GitHub-Repository und Branchprozess | Freigabe | Dokumente eingecheckt, main geschützt soweit verfügbar |
| SET-02 | Stack und CI einrichten | SET-01 | Lockfile, Typprüfung, Tests und Build reproduzierbar — **bereit für Review** (lokal ausgeführt; GitHub-Actions-Lauf noch nicht beobachtet; *historischer Stand 03.12.2026 — die CI läuft inzwischen regelmäßig auf GitHub, zuletzt erfolgreich für `main` @ `47dd31d`, Lauf 48268725033*) |
| EDU-01 | Offizielle Quellen abrufen und prüfen | keine | Alle Profile und Zeichenkatalog verifiziert oder Blocker dokumentiert — **betroffen von D25:** künftig ausschließlich gemeinsame Inhalte der WPFG I und II/III (N23); Fortführung im Rahmen der fachlichen Ausarbeitung, bis dahin pausiert |
| EDU-02 | Grundwissenskatalog erstellen | EDU-01 | Vollständige Quellen-/Themenmatrix, fachlich freigegeben — **betroffen von D25:** kumulatives Grundwissen je Welt und gemeinsame Inhalte I und II/III (N08, N23); pausiert bis zur fachlichen Ausarbeitung — **Stand 09.12.2026 (D27):** Katalog und Abdeckungsmatrix für Zahlenheim (Jahrgangsstufen 5 und 6, 105 Referenzkompetenzen) in CURRICULUM.md dokumentiert; **nicht fachlich freigegeben** (Akzeptanzkriterium nicht erfüllt); Welten 2–4 nicht bearbeitet |
| EDU-03 | Generator-/Validierungsverträge präzisieren | EDU-01 | Review und Testfälle — **Vertrag für P2.2.1 umgesetzt und getestet (299 Unit-Tests, 15 000 Generatorinstanzen); unabhängiges Review und fachliche Freigabe offen (historischer Stand; P2.2.1 ist inzwischen abgeschlossen, gemergt und deployed – vom Game Director bestätigt)** |
| EDU-04 | Erste Generatoren implementieren | EDU-02/03 | Tests, unabhängiges Review und fachliche Freigabe — **P2.2.1: Basisengine und die fünf Familien M05-INT-01/02/03, M06-FRAC-01/02 implementiert und automatisch geprüft; zur unabhängigen technischen Prüfung (Codex) und fachlichen Abnahme bereit, nicht freigegeben** – **P2.2.2: fünf Familien zum Lernbereich 4 „Größen“ (M05-GRO-01 bis M05-GRO-05) ergänzt, 30 000 Generatorprüfungen; ebenfalls bereit, nicht freigegeben** – **P2.2.3: neun Familien zu Geometrie mit SVG-Abbildungen (M05-GEO-01/02/03, M06-GEO-01 bis 06), 27 000 Generatorprüfungen; bereit zur unabhängigen Prüfung, nicht freigegeben, Quellenabgleich offen** (siehe Abschnitt „Phase 2.2 – P2.2.1“)  – **P2.2.4 Teil A: zwei Familien zu Termen und Termumformungen (M06-ALG-01/02, Thema RS-M6-LB5), 6 000 neue Generatorprüfungen, 21 Familien insgesamt; bereit zur unabhängigen Prüfung, nicht freigegeben (historischer Stand; P2.2.4 ist inzwischen abgeschlossen, freigegeben, gemergt und deployed); Fachlehrplan 6 LB 5 tatsächlich abgerufen, PDFs der Grundlegenden Inhalte/des Zeichenkatalogs nicht heruntergeladen; Teil B erfüllt: M06-ALG-03 Gleichungen und Sachaufgaben ergänzt, 22 Familien, 66 000 Generatorprüfungen gesamt (0.7.0-prototype); bereit zur unabhängigen Prüfung, nicht freigegeben** (siehe TASK_GENERATORS.md). Historischer Stand je Teilaufgabe; P2.2.1 bis P2.2.5 sind inzwischen abgeschlossen, gemergt (PR #5, #6, #7, #8, #9) und deployed – vom Game Director bestätigt |
| TECH-01 | iPad-Geräteprofil erfassen | keine | Testgeräte und Browser dokumentiert — **offen**: Der Praxistest hat stattgefunden, Gerät, iPadOS- und Safari-Version sind in den Projektdokumenten aber nicht erfasst |
| GAME-01 | Testkarte und Kamera | SET-02 | Begehbar, Kollisionen funktionieren — **mit Phase 1 abgenommen (03.12.2026)** |
| GAME-02 | Touch/Tastatur und Fahrzeuge | GAME-01 | Steuerung auf realem iPad geprüft, harmlose Kollisionen — **vom Game Director am 03.12.2026 nach physischem iPad-Praxistest abgenommen (0.2.5-prototype)**; Rückwärtsfahren: siehe EXT-01 |
| GAME-03 | NPC und Terminal | GAME-01 | Interaktionen, keine ungewollte Missionsannahme — **P2.1 und Korrekturrunde P2.1.1 abgeschlossen, gemergt (PR #4) und deployed – vom Game Director bestätigt; die Angaben im Abschnitt „Phase 2 – P2.1“ sind historisch** |
| GAME-04 | Missionen und Aufgabenoverlay | GAME-03, EDU-04 | Zustände, Pause, Hilfe, Skip, Abschluss getestet — **Aktueller Stand 09.12.2026:** P2.3 gemergt, technisch freigegeben (Nachreview 6228945233, D26) und deployed; fachliche Abnahme und physischer iPad-Test ausstehend; weitere Missionsentwicklung pausiert (D25). *Historischer Verlauf:* **in Konzeption (P2.3); Variante B vom Game Director bestätigt: Lehrkraft mit fest zugeordnetem Thema, Terminal mit gemischten Mathematikaufgaben, jeweils fünf Aufgaben (DECISIONS.md D24); vorgesehenes Entwicklermodell: Claude Opus 5.5, Claude Code, Denkaufwand Hoch; unabhängiges Review: GPT-6.2 Sol / Codex** — **Stand 08.12.2026:** P2.3 einschließlich P2.3.3.1/P2.3.3.2 in `main` gemergt (PR #16, #17, `0.9.0-prototype`); fachliche Abnahme und physischer iPad-Test laut Dokumentation ausstehend. Weitere Missionsentwicklung **pausiert (D25)**; Terminal und Variante B entsprechen nicht mehr dem Zielkonzept (N11, N20) |
| GAME-05 | XP, Buch, Speicherung | GAME-04 | Schwellen freigegeben, Export/Import/Reset getestet — **offen; P2.5 (Spielstandssystem) zurückgestellt, bis das Spiel in Grundzügen funktioniert, neuer Umsetzungszeitpunkt offen (DECISIONS.md D24)** — **pausiert (D25, 08.12.2026)** |
| ART-01 | Assetstil und Platzhalter | GAME-01 | Einheitlicher Stil, Herkunft dokumentiert — Prototyp nutzt nur programmgesteuerte Platzhalter (keine Fremd-Assets) — **für Zahlenheim durch GRAFIK-01 präzisiert:** Stilkonzept freigegeben (12.12.2026, `STYLE_GUIDE_ZAHLENHEIM.md`, DECISIONS.md GR-01 bis GR-14), nicht implementiert; Styleframes GRAFIK-02 vorbereitet, nicht begonnen; Roadmap weiter pausiert (D25) |
| ART-02 | Einwilligungen, Titelbild, Logo, Rechte | Freigabe | Nur freigegebene Assets, Namensprüfung — **pausiert (D25, 08.12.2026)** |
| WORLD-01 | Diedorf vervollständigen | GAME-05, EDU-02 | Vollständige geprüfte Abdeckung 5/6 — **pausiert (D25, 08.12.2026)** |
| WORLD-02 | Friedberg | WORLD-01 | Geprüfte Abdeckung 7 I/II/III — **pausiert (D25, 08.12.2026)** |
| WORLD-03 | Gersthofen | WORLD-02 | Geprüfte Abdeckung 8 I/II/III — **pausiert (D25, 08.12.2026)** |
| WORLD-04 | Augsburg | WORLD-03 | Geprüfte Abdeckung 9 I/II/III und Wahrzeichen — **pausiert (D25, 08.12.2026)** |
| REL-01 | Gesamtprüfung und Veröffentlichung | WORLD-04, ART-02 | Alle Releasegates erfüllt — **pausiert (D25, 08.12.2026)** |
| EXT-01 | Rückwärtsfahren | GAME-02 | **Aktueller Stand 12.12.2026: mit Paket 4 (PR #36) als `c4a714c` gemergt und veröffentlicht; ZH-24.4 (Codex) APPROVED; Haltezeit 0,3 s und „P und L gleichzeitig = nur bremsen“ vom Game Director freigegeben (DECISIONS.md P4-02, P4-03); physischer iPad-Test offen.** *Historisch:* **Vom Game Director am 12.12.2026 beschlossen und auf dem Branch `feature/zahlenheim-characters` (Draft-PR #36) umgesetzt** (DECISIONS.md ZD-30): im Fahrzeug P Beschleunigen, L Bremsen und nach Stillstand weiter gehalten Rückwärtsfahren, E Aussteigen (nur bei Stillstand und freiem Ausstieg). Nicht gemergt, nicht deployed, nicht unabhängig geprüft; physischer iPad-Test ausstehend. *(Bis dahin: offener technischer Erweiterungspunkt, kein Abnahmeblocker von Phase 1, nicht Teil von P2.1, siehe DECISIONS.md O11, D25.)* |

**Neuausrichtung (08.12.2026, D25):** Die mit „pausiert“ gekennzeichneten Aufgaben beruhen auf dem früheren Konzept (reale Städte Diedorf, Friedberg, Gersthofen, Augsburg; Terminals; Profilfilter; automatische Browserspeicherung) und werden erst nach einem gesonderten Auftrag neu bewertet. Abgeschlossene Aufgaben und historische Nachweise unten bleiben unverändert. Neue Implementierungsaufgaben werden erst mit der neuen Roadmap angelegt. Unberührt bleiben SET-01, SET-02, EDU-03, EDU-04 (als historischer Stand), TECH-01 (Geräteprofil, offen) sowie GAME-01 bis GAME-03.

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
| P1-H | Echter iPad-Test (TECH-01) | **durchgeführt und abgenommen** (Game Director, 03.12.2026, Version 0.2.5-prototype); Geräteprofil nicht erfasst (TECH-01 offen) |

## Phase 1.1 – Nachbesserung nach Code-Review (Codex, geprüfter Commit 9c155dd)
Alle Befunde: **implementiert, bereit zur unabhängigen Nachprüfung – NICHT unabhängig freigegeben.** Testergebnisse: Unit 106/106, Playwright 126/126 (Chromium regulär, iPad-Emulation, Canvas-Fallback), Details und Umgebung in TESTING.md. WebKit und echtes iPad: nicht ausgeführt.

| Review-ID | Prio | Implementierte Lösung | Geänderte Dateien | Regressionstests | Ergebnis | Verbleibende Einschränkungen |
|---|---|---|---|---|---|---|
| GMA-P1-01 | P1 | `InputState.reset()` + `registerSource()` + `setLocked()`; Reset bei blur und visibilitychange (beide Richtungen); Pause sperrt Eingaben | src/input/InputState.ts, keyboard.ts, touch.ts, src/ui/hud.ts, src/scenes/GameScene.ts | tests/unit/input.test.ts (Reset-Block, 10 Tests); e2e cross/app.spec.ts „Eingabe-Reset“ (5), chromium/touch-cdp.spec.ts | bestanden; Mutation (Quellen-Reset entfernt) wird erkannt | Weiter gehaltene Taste wirkt nach Reset erst nach erneutem Drücken (gewollt); reale Systemgesten nur auf iPad prüfbar |
| GMA-P1-02 | P2 | `validateMapShape` + `vehicleOverlapsAny` (gleiche Geometrie wie Physik) | src/world/worldMap.ts, src/entities/vehicle.ts | tests/unit/map.test.ts (11 neue) | bestanden | Eigene, einfache Validierung; Rechtecküberlappungen untereinander werden nicht geprüft |
| GMA-P1-03 | P2 | Vier Zugangspunkte, `segmentClear`, Einstieg/Ausstieg mit Hindernis- und Erreichbarkeitsprüfung | src/game/core.ts, src/world/collision.ts, src/config.ts | tests/unit/core.test.ts (10 neue); e2e game.spec „Zaun“ | bestanden | Gerade-Strecken-Prüfung, keine Wegfindung; Diedorf-Karte selbst nicht geändert |
| GMA-P1-04 | P2 | Ordner cross/touch/chromium + `testMatch`; CDP-Helfer mit Chromium-Guard | playwright.config.ts, tests/e2e/** | alle E2E | Chromium bestanden; **WebKit nicht ausgeführt** (Download 403) | Safari-Kompatibilität unbestätigt; Mehrfinger/Systemgesten nur auf echtem iPad |
| GMA-P1-05 | P2 | Spielzeit-Waits (`simWait`), Fixtures `keys`/`touch`, `FixedStepLoop`, neue Unit-/E2E-Tests, Canvas-Projekt, prod.spec | src/game/loop.ts, tests/e2e/helpers.ts, tests/e2e/**, tests/unit/loop.test.ts, vehicle.test.ts | siehe Dateien | bestanden (126/126 E2E; Renderer je Projekt ausgewiesen) | Ein CDP-Test (Aktionstaste) musste wegen Capture-Timing angepasst werden (Testartefakt, kein Produktfehler) |
| GMA-P1-06 | P2 | `__GMA_E2E__`/`--mode e2e`, `dist-e2e/`, `e2eApi.ts`, `verify-prod-build.mjs` | vite.config.ts, src/main.ts, src/testing/e2eApi.ts, scripts/verify-prod-build.mjs | e2e prod.spec.ts (5), unit ci-gate.test.ts | bestanden | – |
| GMA-P1-07 | P2 | Gate-Job, `scripts/ci-gate.mjs`, minimale Rechte, nur `dist/` | .github/workflows/pages.yml, ci.yml, scripts/ci-gate.mjs | tests/unit/ci-gate.test.ts (14) | Nur statisch/mit Testdaten geprüft; **nie auf GitHub ausgeführt** | Actions nicht auf SHA gepinnt; Environment-/Branch-Regeln manuell (TESTING.md) |
| GMA-P1-08 | P2 | Fokus auf „Weiterspielen“, Fokusfalle, `inert`, Fokusrückgabe, ARIA | src/ui/hud.ts, src/ui/styles.css | e2e cross/app.spec.ts „Menü und Tastaturfokus“ (7) | bestanden (nur Chromium; WebKit nicht ausgeführt) | VoiceOver/Safari nicht geprüft |
| GMA-P1-09 | P3 | `createApp()/destroy()`, `GameScene.teardown()`, `Hud.destroy()`, Quellen-Abmeldung | src/app.ts, src/scenes/GameScene.ts, src/ui/hud.ts, src/input/*.ts | e2e cross/app.spec.ts „Lebenszyklus“ (2); unit input.test (attach/detach) | bestanden; Mutation erkannt | Phaser 3.90 entfernt eigenen document-visibilitychange-Listener nie (Upstream) |

## Phase 1.2 – Restbefunde nach zweitem Review (Codex, geprüfter Commit cdc04c3)
Alle drei: **implementiert und lokal geprüft, bereit zur gezielten Nachprüfung – NICHT unabhängig freigegeben.**

| ID | Prio | Lösung | Geänderte Dateien | Regressionstests | Ergebnis |
|---|---|---|---|---|---|
| R01 (GMA-P1-01) | P2 | Flanken je Quelle, `cancelAction`, `pointerup` vs. `pointercancel`/`lostpointercapture` getrennt (T22) | src/input/InputState.ts, touch.ts | unit input.test.ts „Abgebrochener Touch“ (6); e2e touch-cdp „R01“ (Bildanforderungen angehalten + touchCancel) | bestanden; Unit- und E2E-Test schlagen auf altem Code fehl (reproduziert) |
| R02 (GMA-P1-07) | P2 | Jüngster Lauf zuerst, Re-Run, WebKit+Audit Pflicht (T23) | scripts/ci-gate.mjs, ci.yml | unit ci-gate.test.ts (alle geforderten Fälle) | bestanden mit Testdaten; **nie auf GitHub ausgeführt** |
| R03 (GMA-P1-05) | P2 | Zustandsbasierte Waits (T25) | tests/e2e/chromium/touch-cdp.spec.ts, touch/tap.spec.ts | betroffene Tests 8× je Projekt wiederholt | bestanden |
| SHA-Pins | – | T24 | .github/workflows/*.yml | unit: alle `uses:` gepinnt | bestanden; actionlint ohne Befund |

R03-Analyse: Reproduziert wurde ein **Test-Synchronisationsfehler** (Mehrfinger-Test: `speed > 20` erreicht, Wegstrecke noch 704,3 < 705; Fahrzeug fuhr korrekt). Kein Programmfehler, kein Infrastruktur-Timeout. Die Sichtbarkeitsrennen (Aktionstaste nach Teleport) traten lokal nicht auf, wurden aber vorsorglich zustandsbasiert gemacht.

## Phase 1.3 – Letzte gezielte Korrekturen (nach Codex-Abschlussreview der Phase 1.2, Commit fca3df4)
**Implementiert und lokal geprüft – NICHT unabhängig freigegeben; Review durch Codex steht aus.**

| ID | Prio | Lösung | Geänderte Dateien | Regressionstests | Ergebnis |
|---|---|---|---|---|---|
| R01 (GMA-P1-01) | P2 | Jede Berührungssequenz einer Aktionstaste erhält einen eigenen Quellschlüssel (`touch#n`); ein Abbruch verwirft nur die Flanke dieser Sequenz (T26) | src/input/touch.ts | unit input.test.ts „R01 (Phase 1.3)“ (6 neue); e2e touch-cdp „R01 (Phase 1.3)“ (CDP, Doppeltipp) | bestanden; Gegenprobe mit altem Code: 2 Unit-Tests und der E2E-Test schlagen fehl |
| R02 (GMA-P1-07) | P2 | Versuchsspezifischer Jobs-Endpunkt, Pagination, Vollständigkeits- und Zuordnungsprüfung (T27) | scripts/ci-gate.mjs | unit ci-gate.test.ts (neue Gruppen „Vollständigkeit und Versuchszuordnung“, „fetchAttemptJobs“) | bestanden; Gegenprobe: alter Code akzeptierte die 3 Codex-Fälle, neuer blockiert |
| T-Worker | – | CI: 1 Worker je Playwright-Job (T28) | playwright.config.ts | vollständiger Lauf mit 1 Worker | 89/89 + 39/39 ohne Retry |
| T-Sync | – | Zustandsbasierte Wartebedingung im Test „Escape löst nach Beenden und Neustart …“ (T28) | tests/e2e/cross/app.spec.ts | 30× Canvas ohne Retry | vorher 4 von 15 instabil, jetzt 30/30 |
| T-Doku | – | 90-s-Budget und Stabilitätszahlen korrigiert | touch-cdp.spec.ts, TESTING.md | – | – |

Aufgabe 4: Pull Request siehe Abschlussbericht. Kein Merge, kein Deployment. Nicht freigegeben bleibt Phase 1 insgesamt.

## Phase 1.4 – Zwei gezielte Fehlerkorrekturen (nach Codex-Prüfung der Phase 1.3, Commit 5b09226)
**Implementiert und lokal geprüft – NICHT unabhängig freigegeben; Review durch Codex und GitHub-CI (inkl. WebKit) stehen aus.**

| ID | Prio | Lösung | Geänderte Dateien | Regressionstests | Ergebnis |
|---|---|---|---|---|---|
| R01 (GMA-P1-01) | P2 | Flanken nur für `EDGE_ACTIONS` (`action1`); Handbremse nur über Gehalten-Zustand (T29) | src/input/InputState.ts | unit input.test.ts „R01 (Phase 1.4)“ (6 neue) | bestanden; Gegenprobe mit altem Code: 2 Tests schlagen fehl |
| R02 (GMA-P1-07) | P2 | Pflicht-Job: `status === 'completed'` und `conclusion === 'success'` (T30) | scripts/ci-gate.mjs | unit ci-gate.test.ts „Jobstatus und -ergebnis gemeinsam“ (3 neue, inkl. Matrix 10×12) | bestanden; Gegenprobe mit altem Code: 2 Tests schlagen fehl |



## Phase 1.5 – Optimierung der Spielsteuerung (P1.5 / GAME-02)
**Implementiert und lokal geprüft – NICHT abgenommen. Offen: unabhängiges Review (Codex), GitHub-CI inkl. WebKit, erneuter physischer iPad-Test durch den Game Director.** Vorausgegangen: erfolgreicher physischer iPad-Test des bisherigen Prototyps (Rückmeldung Game Director, siehe DECISIONS.md).

| ID | Prio | Lösung | Geänderte Dateien | Regressionstests | Ergebnis |
|---|---|---|---|---|---|
| GAME-02 | P2 | Tasten L (unten) / P (oben); Lenkung nur horizontal; P Gas, L Bremse mit Vorrang; Bremsen → Aussteigen bei `speed === 0`, Ausstieg nur per neuer Betätigung; P1.5.1: Stillstand exakt, getrennte Lenkachse, ursprüngliche Fußnormalisierung, Gas nach Einsteigen gesperrt (T31–T35) | src/input/{InputState,keyboard}.ts, src/game/{core,loop}.ts, src/ui/hud.ts | unit core/input/loop (L/P, Lenkung, Bremsvorrang, Beschriftungswechsel, Autorepeat, Reset); e2e game, touch-cdp, tap, app | siehe TESTING.md |

### P1.5.1 – Korrekturen nach Codex-Review von PR #3 (Commit `889996d`, CHANGES REQUESTED: 1 × P1, 4 × P2)
**Umgesetzt und lokal geprüft – NICHT abgenommen. Offen: gezielte Nachprüfung durch Codex, GitHub-CI inkl. WebKit für den neuen Commit, erneuter physischer iPad-Test.**

| ID | Prio | Befund → Korrektur | Dateien | Tests |
|---|---|---|---|---|
| R01 | P1 | Stillstandsschwelle 60 px/s → Aussteigen/Beschriftung nur bei `speed === 0` (T32) | src/game/core.ts, src/config.ts | unit core (Restgeschwindigkeiten 59,8 / 50 / 1e-9, Stillstand, gehaltene Bremse, Beschriftung je Schritt); e2e game, touch-cdp |
| R02 | P2 | Touch-Lenkung aus radial normalisiertem x → eigener Lenkwert aus `dx` (T33) | src/input/{InputState,joystick,touch}.ts | unit input (dx = 50 px bei dy = 0/80 px, rein vertikal, Totzone, Begrenzung, Reset); e2e touch-cdp |
| R03 | P2 | Ursprüngliche Tastatur-Vornormalisierung wiederhergestellt, roher horizontaler Wert nur für die Lenkung (T33) | src/input/keyboard.ts | unit input (alle 256 Tastenmasken gegen Referenz d5e89fc; D+S mit Joystick x = −0,8) |
| R04 | P2 | Beim Einsteigen gehaltenes P sperrt das Gas bis zum vollständigen Loslassen. Eine Freigabe zwischen Simulationsschritten zählt ebenfalls (T34). | src/game/{core,loop}.ts, src/input/InputState.ts | unit core, loop (Autorepeat, mehrere Quellen, Reset, Pause, schnelle Freigabe); e2e game |
| R05 | P2 | Geschwindigkeit und Touch bei angehaltener Simulation setzen, Zustand im ersten Schritt erfassen und Pause sowie Fortsetzung bis zum Stillstand mit weiter aufliegendem Finger prüfen | src/testing/e2eApi.ts, tests/e2e/helpers.ts, tests/e2e/chromium/touch-cdp.spec.ts | Wiederholungen ohne Retry, siehe TESTING.md |
| Rand | – | Randtests prüfen wieder die tatsächliche Positionsänderung (Rand und Ecke, T35) | tests/e2e/chromium/game.spec.ts | e2e game |


## Phase-1-Abnahme und Reviewstatus (Stand 03.12.2026)
**Abnahme:** Der Game Director hat Version `0.2.5-prototype` am 03.12.2026 nach dem physischen iPad-Praxistest ausdrücklich abgenommen und Phase 2 freigegeben. Die Abnahme beruht auf dem Praxistest des Game Directors; ein schriftlicher Prüfbericht liegt dem Repository nicht bei. Rückwärtsfahren ist ein offener technischer Erweiterungspunkt (EXT-01) und kein Abnahmeblocker.

**Abgleich des dokumentierten Reviewstatus mit den tatsächlich vorliegenden Prüfergebnissen** (geprüft am 03.12.2026 über die GitHub-API des Repositories und die Projektdokumente):

| Gegenstand | Dokumentierter Stand (vor diesem Abgleich) | Tatsächlich vorliegend |
|---|---|---|
| Codex-Review PR #3, Commit `889996d` | CHANGES REQUESTED (1 × P1, 4 × P2), nur in TASKS/DECISIONS beschrieben | Befund und Ergebnis sind nur in diesen Dokumenten festgehalten; an PR #3 selbst sind über die API weder Reviews noch Kommentare abrufbar (0). Befund nicht unabhängig nachprüfbar, aber alle fünf Korrekturen (R01–R05) sind umgesetzt (`04f1890`, `9cdd066`, `7f87b22`). |
| Codex-Nachprüfung der Korrekturen P1.5.1 | „Nachprüfung durch Codex steht aus“ | **Nicht vorhanden/nicht belegt.** Es gibt keine dokumentierte Codex-Nachprüfung der Commits `04f1890`–`7f87b22`. Dieser Punkt bleibt offen und wird nicht durch die Abnahme des Game Directors ersetzt oder als „reviewt“ ausgewiesen. |
| GitHub-CI inkl. WebKit für die Korrekturen | „ausstehend“ | **Vorhanden:** CI-Läufe zu `04f1890`, `9cdd066` und `7f87b22` (Pull Request) sowie `e71e808` (Merge-Commit auf `main`): alle Jobs grün (Typprüfung/Unit/Build, Audit, Chromium, Canvas-Fallback, **WebKit**). Der erste Lauf zu `889996d` war rot (Chromium); er wurde durch die Korrekturen behoben. |
| Pages-Workflow (Gate) | „nie auf GitHub ausgeführt“ | **Gelaufen:** Workflow „GitHub Pages (manuell)“ zu `e71e808` erfolgreich, Gate-Job grün. Damit ist das Gate erstmals real beobachtet. Die Repository-Einstellungen (Environment, Branch-Schutz) bleiben unverifiziert (TESTING.md). |
| Physischer iPad-Test | offen | **Durchgeführt** (Game Director), Version 0.2.5-prototype abgenommen. Geräteprofil nicht dokumentiert (TECH-01). |
| Unabhängiges Review (AGENTS.md Nr. 4) | – | Für Phase 1 insgesamt: Codex-Befunde zu `9c155dd` (Phase 1.1–1.4) und `889996d` (1.5) sind laut Dokumentation bearbeitet; die jeweils letzte Nachprüfung (1.5.1) fehlt. **Empfehlung:** Codex-Nachprüfung zusammen mit dem Review von P2.1 nachholen. |

**Nachtrag P2.1.1 (Stand 03.12.2026) – unabhängige Nachprüfung von P1.5.1 abgeschlossen:** Der Reviewabgleich oben ist historisch und bleibt unverändert. Inzwischen liegt die Nachprüfung vor: Codex hat am Commit `b96403b10767d4d7bba96d284fcc1bdc99e00add` (PR #4, [Review 6179952333](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/pull/4#pullrequestreview-6179952333), Teil B) die Korrekturen von P1.5.1 **APPROVED**: alle vereinbarten Prüfungen R01–R05 sowie die Kartenrand-Regressionen bestanden. Der technische GitHub-Reviewstatus lautet COMMENTED, weil ein eigener PR nicht mit „Approve“ bewertet werden kann. Damit ist die zuvor offene Codex-Nachprüfung (Zeile „Codex-Nachprüfung der Korrekturen P1.5.1“) erfolgreich geschlossen; Phase 1 ist vom Game Director abgenommen und unabhängig nachgeprüft. **TECH-01 bleibt offen**, bis das tatsächliche iPad-Geräteprofil dokumentiert ist.

## Phase 2 – P2.1 / GAME-03: Erste Lehrkraft und erstes Auftragsterminal (historischer Stand)
**Implementiert und lokal geprüft – NICHT abgenommen. Codex-Review zu `b96403b` (0.3.0-prototype): CHANGES REQUESTED; Korrekturen siehe P2.1.1 unten (Version `0.3.1-prototype`). Offen: gezielte Nachprüfung durch Codex, GitHub-CI inkl. WebKit für den neuen Commit, physischer iPad-Test durch den Game Director.** (Historischer Stand zum Zeitpunkt der Umsetzung; P2.1 und P2.1.1 sind inzwischen vom Game Director als abgeschlossen bestätigt, über PR #4 gemergt und deployed.) Version `0.3.0-prototype` im geprüften Commit. Ausgangscommit: `e71e808` (`main`).

Akzeptanzkriterien (Auftrag): Lehrkraft und Terminal vorhanden und erreichbar; Interaktion nur in Reichweite und nicht durch Hindernisse; nur bewusst (untere Taste L: „Sprechen“/„Öffnen“); nicht im Fahrzeug; deterministische Auswahl bei Konkurrenz; Welt pausiert im Dialog; Schließen ohne hängende Eingaben; Touch und Tastatur; keine Missionsannahme; Regressionstests und Build unverändert grün.

| ID | Teilaufgabe | Status |
|---|---|---|
| P2.1-A | Lehrkraft `lehrkraft-01` (datengetrieben in der Kartendatei, Platzhalterfigur, Entdeckung nur in der Sitzung) | umgesetzt, Review offen |
| P2.1-B | Auftragsterminal `terminal-01` (datengetrieben, Minimap-Markierung, eigene Form und Farbe) | umgesetzt, Review offen |
| P2.1-C | Steuerung: kontextabhängige untere Taste L („Sprechen“/„Öffnen“), Reichweite, Sichtlinie, nicht im Fahrzeug, deterministische Auswahl | umgesetzt, Review offen |
| P2.1-D | Dialogfenster (HTML/CSS, gemeinsame Pause, Fokusführung, Touch/Tastatur, Schließen ohne hängende Eingaben) | umgesetzt, Review offen |
| P2.1-E | Missionsvorbereitung: Angebotsvorschau (`preview: true`) je Anbieter, keine Annahme | umgesetzt, Review offen |
| P2.1-F | Tests (Unit, Browser) und Dokumentation | umgesetzt; WebKit lokal nicht ausgeführt, iPad offen |

Entscheidungen: DECISIONS.md T36–T40. Nicht enthalten (Auftrag): Mathematikaufgaben, Annahme/Zustandsautomat, XP/Ränge, Speicherung, Buch, Sound, finale Assets.

### P2.1.1 – Korrekturen nach Codex-Review von PR #4 (Commit `b96403b`, A: CHANGES REQUESTED, B: APPROVED)
**Umgesetzt und lokal geprüft – NICHT abgenommen. Offen: gezielte Nachprüfung durch Codex, GitHub-CI inkl. WebKit für den neuen Commit, physischer iPad-Test.** Version `0.3.1-prototype`. Keine Funktionserweiterung; Entscheidungen: DECISIONS.md T41.

| ID | Prio | Befund → Korrektur | Dateien | Tests |
|---|---|---|---|---|
| R01 | P2 | Gehaltenes Enter öffnete nach dem Schließen des Anbieterdialogs über die Wiederholungsimpulse das Pausenmenü → Wiederholungsimpulse von Enter/Leertaste aktivieren keine HUD-Schaltfläche (ereignisbasiert, kein Debouncing) | src/ui/hud.ts | e2e cross/providers.spec.ts „P2.1.1 R01“ (3: Enter nach Dialog mit Tab-Fokus und Fokusrückgabe, Enter auf „Menü“, Leertaste); Gegenprobe auf `b96403b`: Enter-Tests schlagen fehl |
| R02 | P2 | Vorauswahl in `nearbyVehicle()` → eine Kandidatenliste für Beschriftung und Auslösung (Abstand, Rang, ID), unabhängig von der Kartenreihenfolge | src/game/core.ts | unit providers.test.ts „R02“ (5, inkl. Codex-Konfiguration in beiden Reihenfolgen); Gegenprobe auf `b96403b`: schlägt fehl |
| R03 | P3 | Zähler bis 6 statt 1 Schritt; Kameranachlauf → Schleife bricht nach auslösendem Schritt ab und verwirft die Restzeit; Kamera wird bei Pausenbeginn auf das Ziel gesetzt | src/game/loop.ts, src/game/core.ts, src/scenes/GameScene.ts, src/testing/e2eApi.ts | unit providers.test.ts (2); e2e „P2.1.1 R03“ (Kamera/Welt stehen); Gegenprobe: schlagen fehl |
| R04 | P3 | Dialog bei 568 × 320 abgeschnitten → Overlay scrollt (`overflow-y: auto`, `margin: auto`, Safe Areas, kompaktere Abstände bei Höhe ≤ 420 px) | src/ui/styles.css | e2e „P2.1.1 R04“ (568 × 320 und 1180 × 820); Gegenprobe: 568 × 320 schlägt fehl |
| R05 | P3 | Whitespace-Pflichttexte akzeptiert → `isStr` prüft nach `trim()` | src/world/worldMap.ts | unit providers.test.ts „R05“ (9); Gegenprobe: schlagen fehl |

Dokumentation und Phase-1-Abschluss: siehe Nachtrag im Abschnitt „Phase-1-Abnahme und Reviewstatus“ und DECISIONS.md D21. Grenzen eingehalten: kein Rückwärtsfahren (EXT-01), keine Mathematik, Missionen, XP, Speicherung, neue Anbieter oder Abhängigkeiten.


## Phase 2.2 – P2.2.1 / Mathematische Basisengine (GLM 5.3, 04.12.2026)
**Implementiert und lokal geprüft – NICHT unabhängig geprüft, NICHT fachlich abgenommen.** Offen: GitHub-CI (inkl. Chromium, Canvas-Fallback, WebKit; lokal in der Sandbox nicht ausführbar), unabhängiges Codex-Review, fachliche Prüfung durch den Game Director. Basis: main-Commit `242819e`.

| Bestandteil | Umfang | Status |
|---|---|---|
| Basisengine | `src/math/`: types, random, rational, formatting, fingerprint, validation, registry | implementiert, 59 neue Unit-Tests |
| M05-INT-01 | Addition/Subtraktion ganzer Zahlen, 3 Stufen, Sachkontexte, ohne Taschenrechner | implementiert, 1000 Instanzen je Stufe geprüft |
| M05-INT-02 | Multiplikation/Division ganzer Zahlen, 3 Stufen, Divisor ≠ 0, Divisionen rückwärts | implementiert, 1000 Instanzen je Stufe geprüft |
| M05-INT-03 | Verbundene Rechenoperationen, 3 Stufen, Punkt vor Strich, Klammern | implementiert, 1000 Instanzen je Stufe geprüft |
| M06-FRAC-01 | Kürzen und Erweitern, 3 Stufen, Zielnenner ≤ 120 | implementiert, 1000 Instanzen je Stufe geprüft |
| M06-FRAC-02 | Addition/Subtraktion von Brüchen, 3 Stufen, kleinster gemeinsamer Nenner ≤ 120 | implementiert, 1000 Instanzen je Stufe geprüft |
| Quellenprüfung | Zeichenkatalog, Grundlegende Inhalte 5/6, Fachlehrpläne 5/6 abgerufen und mit Seiten dokumentiert | durchgeführt (siehe CURRICULUM_SOURCES.md, MATH_STYLE_GUIDE.md) |
| Offen | 20 weitere Generatorfamilien; ISB-Gleichungen (P2.2.4, inzwischen abgeschlossen); vollständige Quellenextraktion (EDU-01/EDU-02); UI-Integration (P2.3) | geplant |

### P2.2.1.1 – Mathematikengine, Nachbesserung nach Codex-Review (04.12.2026, Claude Sonnet 5.5, 0.4.1-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Grundlage: Review CHANGES REQUESTED zu `80291b3` (R01–R10, siehe DECISIONS.md T49–T56).

| Befund | Status |
|---|---|
| R01 exakte Arithmetik | korrigiert, getestet (BigInt-Referenz, Grenzfälle) |
| R02 Darstellungsform | korrigiert, getestet (Formmatrix) |
| R03 Kürzungsbehauptungen | korrigiert, strukturell geprüft |
| R04 Dezimalparser | korrigiert, getestet |
| R05 Bruchteil-Variante | umgesetzt (deklarative Abbildung, kein Renderer) |
| R06 Generatorgrenzen | korrigiert, getestet |
| R07 Fingerprint | korrigiert, getestet |
| R08/R09 Hinweise, Sprache | korrigiert; natürliche Sprache nur stichprobenhaft/regelbasiert geprüft |
| R10 Tests/Gegenproben | erweitert, 10 Mutationen |
| Offen | GitHub-CI für den neuen Commit, Codex-Nachprüfung, fachliche Abnahme (Game Director), WebKit lokal nicht ausführbar; UI-Darstellung der Abbildung (P2.3) |

### P2.2.1.2 – Restkorrekturen nach Abschlussreview von PR #5 (04.12.2026, Mistral Large 4, 0.4.2-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Grundlage: Review CHANGES REQUESTED `pullrequestreview-6191331351` zu `fbcdb93` (Abschlussreview zu P2.2.1.1); die übrigen sechs Punkte sind unabhängig bestätigt. Keine Architekturänderung, keine neuen Abhängigkeiten, keine erneute Implementierung funktionierender Komponenten.

| Befund | Status |
|---|---|
| R06 INT-03 Stufe 3: Klammerwert null (`review/493`, `review/721`) | korrigiert (Ziehen des letzten Summanden stellt Klammerwert ≠ 0 sicher), Regressionstests + systematische Prüfung aller Stufe-3-Muster in den 15 000 Generatorprüfungen |
| R07 Öffentliche `taskFingerprint(task)` berücksichtigte Zusatzfelder | korrigiert (Feldauswahl der sechs Inhaltsfelder an der gemeinsamen Serialisierungsstelle), Regressionstests (Seed/Generator/Stufe/Variante/Hinweise/Lösung ohne Einfluss; Duplikate gleicher Fingerprint) |
| R08 INT-01-Hinweis bei Gegenzahlen (`review/48`, `review/131`, `review/110`) | korrigiert (Sonderfall „Gegenzahlen – Summe ist null“ vor der Betrag-Regel, alle Stufen/Teilschritte), Regressionstests |
| R10 Mutationsskript meldete Startfehler als „erkannt“ | korrigiert (nur JSON-Bericht mit ≥ 1 fehlgeschlagenem Test bei > 0 ausgeführten Tests gilt; Infrastrukturfehler → Exit 2), 10/10 Mutationen erkannt, Kontrollprobe bestanden |
| Offen | GitHub-CI für den neuen Commit (inkl. Browser-Projekte), unabhängige Nachprüfung der vier Restbefunde, fachliche Abnahme (Game Director) |

### P2.2.1.3 – Zwei Restkorrekturen nach Review `pullrequestreview-6193382988` (04.12.2026, Mistral Large 4, 0.4.3-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Acht von zehn Reviewbefunde unabhängig bestätigt, CI 5/5 grün; nur R06 und R10 nachgebessert.

| Befund | Status |
|---|---|
| R06 unbegrenzte Ziehschleife in INT-03 Stufe 3 | korrigiert (direkte Auswahl des Summanden aus den zulässigen Werten in [−10, 10] ohne Nullklammer-Wert, garantierte Terminierung); `review/493`/`review/721` erneut getestet |
| R10 falsch-positive Mutationserkennung bei Hook-Fehler | korrigiert (pro Mutation zuständige Tests zugeordnet und allein ausgeführt; Erkennung nur bei Assertionfehler/Produktcode-Fehler eines zuständigen Tests; Gegenproben 1–7 bestanden) |
| Offen | GitHub-CI für den neuen Commit, unabhängige Nachprüfung der zwei Restbefunde, fachliche Abnahme (Game Director) |

### P2.2.1.4 – Bewusste Umfangsänderung: Mutations-Hilfsskript entfernt (04.12.2026, Mistral Large 4, 0.4.4-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Nach Review `pullrequestreview-6194847897` (neun von zehn Befunde bestätigt; R10 offen und nur das Hilfsskript betreffend) entscheidet der Game Director: `scripts/mutation-checks.mjs` und `test:mutations` werden entfernt, kein Ersatzframework. R10 wird nicht als technisch repariert dargestellt – die Anforderung an ein automatisches Mutationsskript wurde aufgehoben (DECISIONS.md D23). Manuelle Gegenproben bleiben situativ möglich.

| Bestandteil | Status |
|---|---|
| `scripts/mutation-checks.mjs`, npm-Befehl `test:mutations` | entfernt |
| 344 Unit-Tests inkl. mathematischer Regressionstests, 15 000 Generatorprüfungen, BigInt-Referenz | unverändert erhalten |
| Mathematikengine, Spielcode, fünf CI-Pflichtjobs, Abhängigkeiten | unverändert |
| Offen | GitHub-CI für den neuen Commit, unabhängige Nachprüfung, fachliche Abnahme (Game Director) |

P2.1 / GAME-03 bleibt wie dokumentiert in Korrekturrunde P2.1.1 (gezielte Nachprüfung durch Codex und iPad-Test des Game Directors offen); TECH-01 bleibt offen; EXT-01 (Rückwärtsfahren) bleibt späterer Erweiterungspunkt.

### P2.2.2 – Größen, Jahrgangsstufe 5 (04.12.2026, DeepSeek V4.1 Flash, 0.5.0-prototype)
**Implementiert und lokal geprüft – NICHT unabhängig geprüft, NICHT fachlich abgenommen.** Basis: main-Commit
`5524e46` (freigegebene Basisengine 0.4.4-prototype). Keine Änderung bestehender Spielmechanik, keine UI, keine
Missionsintegration, keine neuen Abhängigkeiten, kein Mutationsskript (D23).

| Bestandteil | Umfang | Status |
|---|---|---|
| Umrechnungstabelle | `src/math/units.ts`: fünf Größenarten, 18 Einheiten, ganzzahlige Faktoren, exakte Umrechnung | implementiert, gegen amtliche Zahlen geprüft |
|M05-GRO-01|Größenvorstellungen und Einheiten (Single Choice, 2 + 5 + 2 Varianten)|implementiert, 1000 Instanzen je Stufe|
|M05-GRO-02|Einheitenumrechnungen (Geld, Masse, Länge, Zeit, Hohlmaß; 2 + 2 + 2 Varianten)|implementiert, 1000 Instanzen je Stufe|
|M05-GRO-03|Rechnen mit Größen (4 + 2 + 2 Varianten, Tabellenvariante deklarativ)|implementiert, 1000 Instanzen je Stufe|
|M05-GRO-04|Maßstab (2 + 3 + 2 Varianten, Verkleinerung und Vergrößerung)|implementiert, 1000 Instanzen je Stufe|
|M05-GRO-05|Dreisatz (2 + 5 + 2 Varianten, Dreizeilenform mit ≙)|implementiert, 1000 Instanzen je Stufe|
|Aufgabenvertrag|`single_choice`, `choices`, `expectedChoiceId`, Tabellen-Abbildung, Fingerprint mit Optionen|erweitert, bestehende Aufgaben unverändert|
|Quellenprüfung|Fachlehrplan LB4, Grundlegende Inhalte 5 (S. 6–7), Zeichenkatalog (S. 3–4) abgerufen und dokumentiert|durchgeführt (siehe CURRICULUM_SOURCES.md)|
|Tests|383 Unit-Tests, 30 000 Generatorprüfungen, unabhängige Einheitentabelle|bestanden (siehe TESTING.md)|
|Offen|GitHub-CI des PR, unabhängiges Review (Codex), fachliche Abnahme (Game Director), Renderer für Tabellen und Optionen (P2.3), maßstabsgetreue Zeichenaufgaben (UI erforderlich)|offen |

### P2.2.2.1 – Korrekturen der Größen-Generatoren (04.12.2026, Claude Sonnet 5.5, Denkaufwand mittel, 0.5.1-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Bezug: Review `pullrequestreview-6197312672` zu `3631269b`. Bestehender Branch und PR #6; keine neuen Abhängigkeiten.

| Punkt | Umfang | Status |
|---|---|---|
| R01 GRO-01 | alle Größenvorstellungen fachlich überarbeitet, Hinweise passend zur Größenart | umgesetzt, Referenztest je Vorlage |
| R02 GRO-02 | Stufe 3 `sachkontext` mit gemischten Einheiten → Kommazahl | umgesetzt |
| R03 GRO-03 | eindeutige Fragen, gegenstandsbezogene Kontexte, korrekte Größenart in Lösungen | umgesetzt |
| R04 GRO-05 | Proportionalität im Text, verschiedene Tabellenzeilen, richtige Plausibilitätsrichtung | umgesetzt |
| R05 Sprache | Dativ-Einheitennamen, Geld mit zwei Nachkommastellen im Text | umgesetzt |
| R06 `convertQuantity` | gekürzter Faktorquotient | umgesetzt, Regressionstests |
| R07 Fingerprint | einmaliger Wechsel dokumentiert (T73) | dokumentiert |
| R08 Maßstab | `? : 1` generiert und getestet, Zieleinheiten für P2.3 dokumentiert | umgesetzt |
| R09 Tests | 29 neue gezielte Tests | bestanden |
| Offen | GitHub-CI, unabhängige Nachprüfung (Codex), fachliche Abnahme (Game Director) | offen |

### P2.2.2.2 – Gezielte Restkorrekturen (04.12.2026, Mistral Large 4, Denkaufwand automatisch, 0.5.2-prototype)
**Umgesetzt und lokal geprüft – NICHT unabhängig nachgeprüft, NICHT fachlich abgenommen.** Bezug: Review `pullrequestreview-6197936882` zu `541bce5`. Nur R01, R02, R09; R03–R08 unberührt. Bestehender Branch und PR #6; keine neuen Abhängigkeiten.

| Punkt | Umfang | Status |
|---|---|---|
| R01 GRO-01 | Optionsliste aus Hinweis 2 entfernt (richtige Antwort stand stets zuerst); Vergleichsgrößen/Denkstrategien bleiben | umgesetzt, Regressionstest + Gegenprobe |
| R02 GRO-02 | Hinweis „350 m = (350 : 1000) km = 0,35 km“ statt „350 m sind 350 : 1000 = 0,35 km“; alle Umrechnungsvorlagen geprüft | umgesetzt, Regressionstest + Gegenprobe |
| R09 Tests | 5 neue Tests: GRO-01-Hinweise ohne Optionsliste, GRO-02 ohne Maßzahl-Größen-Gleichsetzung, Geldvalidierung via `validateAnswer` (22,50: „22,5“/„22,50“ correct, falsch incorrect) | bestanden (417/417 Unit-Tests) |
| Offen | GitHub-CI, unabhängige Nachprüfung, fachliche Abnahme (Game Director) | offen |

### P2.2.3 – Geometrie und SVG-Abbildungen (05.12.2026, Claude Sonnet 5.5, Denkaufwand Hoch, 0.6.0-prototype) (historischer Stand)
**Implementiert und lokal geprüft – NICHT unabhängig geprüft, NICHT fachlich abgenommen, NICHT freigegeben.** (Historischer Stand zum Zeitpunkt der Umsetzung; P2.2.3 ist inzwischen abgeschlossen, über PR #7 gemergt und deployed – vom Game Director bestätigt.) Basis: main-Commit `5bf70a4` (0.5.2-prototype). Keine Änderung an Spielwelt, Fahrphysik, Touchsteuerung, Missionssystem, HUD, XP, Rang, Spielstand; keine neue Abhängigkeit; kein Mutationsskript (D23).

| Bestandteil | Umfang | Status |
|---|---|---|
| M05-GEO-01/02/03 | Umfang, Rechteck/Quadrat, zusammengesetzte Figuren und Flächeneinheiten (RS-M5-LB5) | implementiert, je Stufe 1 000 Instanzen geprüft |
| M06-GEO-01 bis 06 | Dreieck, Parallelogramm, Trapez, Drachenviereck/Raute, zusammengesetzte Flächen, Oberfläche Würfel/Quader (RS-M6-LB3) | implementiert, je Stufe 1 000 Instanzen geprüft |
| Flächeneinheiten | mm², cm², dm², m², a, ha, km² exakt (`units.ts`) | umgesetzt, 49 Paare gegen unabhängige Tabelle |
| Datenvertrag | `TaskFigure` um `ebene-figur` und `schraegbild` erweitert; Prüfung der Figuren und Netzfaltbarkeit | umgesetzt |
| SVG-Renderer | `src/geometry/svgRenderer.ts`, rechte Winkel nur als Winkelbogen mit Punkt, nicht im Spiel/Produktionsbuild | umgesetzt, visuell in Chromium geprüft |
| Abnahmebericht | `docs/abnahme/P2.2.3-geometrie-vorschau.html` (27 Beispiele + 11 Spezialbeispiele) | erzeugt |
| Tests | 474 Unit-Tests (57 neu), 27 000 Generatorinstanzen, 12 Gegenproben | bestanden (siehe TESTING.md) |
| Quellenprüfung | Fachlehrpläne, Grundlegende Inhalte, Zeichenkatalog | **nicht durchgeführt** (Quellen nicht erreichbar, siehe CURRICULUM_SOURCES.md, O14) |
| Offen | GitHub-CI für den PR-Head, unabhängige Prüfung (GPT-6.2 Sol / Codex), fachliche Abnahme durch den Game Director anhand der Vorschau, Einbindung der Abbildungen in das Aufgabenoverlay (P2.3), Prüfung in WebKit/auf dem iPad | offen |

### P2.2.3.1 – Geometriekorrekturen nach Review (05.12.2026, Claude Sonnet 5.5, Denkaufwand Mittel, 0.6.1-prototype)
Behebt die Befunde K01–K06 des unabhängigen Reviews zu PR #7 (L-Figur-Winkelaussage, Rasterreihenfolge, Netzflächenzuordnung, orientierungsunabhängige Texte, Winkelbogen-Test, Polygonprüfung). 20 neue Regressionstests mit Gegenproben (494 Unit-Tests), Abnahmevorschau neu erzeugt. Status: lokal geprüft; unabhängige Nachprüfung, GitHub-CI und fachliche Abnahme offen; **nicht freigegeben** (historischer Stand; P2.2.3 ist inzwischen abgeschlossen, über PR #7 gemergt und deployed – vom Game Director bestätigt). Quellenstatus O14 unverändert offen.

### P2.2.5 Teil A – Direkte Proportionalität (06.12.2026, DeepSeek V4.1 Flash, Denkaufwand automatisch, 0.7.3-prototype) (historischer Stand; P2.2.5 insgesamt ist inzwischen abgeschlossen, über PR #9 gemergt und deployed – vom Game Director bestätigt. Die Statusangaben der Teilschritte unten bleiben als historischer Stand erhalten.)
**Implementiert und lokal geprüft – NICHT unabhängig geprüft, NICHT fachlich abgenommen, NICHT freigegeben.** Basis: main-Commit `fa943f8` (0.7.3-prototype), Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Keine Änderung an Spielwelt, Fahrphysik, Touchsteuerung, Missionssystem, HUD, XP, Rang oder Spielstand; keine neue Abhängigkeit; keine Versionsanhebung (Teil B hebt auf 0.8.0-prototype an).

| Bestandteil | Umfang | Status |
|---|---|---|
| M06-PROP-01 | Direkte Proportionalität erkennen und darstellen (RS-M6-LB6): 9 Varianten in drei Stufen, darunter Graphauswahl mit vier Teilgraphen | implementiert, je Stufe 1000 Instanzen geprüft |
| M06-PROP-02 | Dreisatz und Verhältnisgleichungen: 9 Varianten in drei Stufen inkl. Einheitenumrechnung und Tabelle | implementiert, je Stufe 1000 Instanzen geprüft |
| Datenvertrag | `TaskFigure` um `zuordnungsgraph` erweitert; Prüfung in `src/math/zuordnung.ts` | umgesetzt |
| SVG-Renderer | `renderZuordnungsgraph` im bestehenden Renderer; Achsen mit echten Teilstrichwerten, Ursprung O, Kennungen A–D, gesuchte Stelle als `?` | umgesetzt, Beschriftungsgeometrie rechnerisch für alle Instanzen geprüft |
| Abnahmebericht | `docs/abnahme/P2.2.5-proportionalitaet.md` (6 reguläre + 8 Spezialbeispiele mit Seed und Fingerprint), `docs/abnahme/P2.2.5-graphen-vorschau.html` | erzeugt, per Test gegen den Code geprüft |
| Tests | 575 Unit-Tests (30 neu), 6000 neue Generatorinstanzen (72 000 insgesamt), 11 Gegenproben, 15 gepinnte Alt-Fingerprints | bestanden |
| Quellenprüfung | Fachlehrplan 6 LB6, GI 6 (19.04.2024) S. 20–22 vollständig abgerufen und ausgewertet | durchgeführt, Einschränkungen dokumentiert |
| Sichtprüfung im Browser | `scripts/zuordnung-visual-check.mjs` und Vorschauseite liegen vor | ursprünglich nicht ausführbar (fehlende Systembibliothek); **O15 abgeschlossen:** im unabhängigen Review erfolgreich, in P2.2.5.1/P2.2.5.2 gezielt wiederholt |
| Offen | Teil B (M06-PROP-03 Prozentrechnung, 0.8.0-prototype), unabhängige Prüfung, fachliche Abnahme, Browser-Sichtprüfung, Einbindung der Graphen in das Aufgabenoverlay (P2.3) | offen |

### P2.2.5 Teil B – Prozentrechnung und Gesamtabschluss (06.12.2026, DeepSeek V4.1 Flash, Denkaufwand automatisch, 0.8.0-prototype) (historischer Stand; Datumbereinigung: Teil B wurde am 06.12.2026 committet (Commit a050ce0) und mit PR #9 am 06.12.2026 gemergt; die frühere Angabe 07.12.2026 war ein Datumsfehler)
**Implementiert und lokal geprüft – NICHT unabhängig geprüft, NICHT fachlich abgenommen, NICHT freigegeben.** Basis: Teil A auf Branch `vibe/p2-2-5-proportionalitaet-25f40c`. Keine Änderung an PROP-01/02, Spielwelt, Fahrphysik, Touchsteuerung, Missionssystem, HUD, XP, Rang oder Spielstand; keine neue Abhängigkeit.

| Bestandteil | Umfang | Status |
|---|---|---|
| M06-PROP-03 | Prozentrechnung (RS-M6-LB6): 13 Varianten in drei Stufen (4 + 4 + 5), alle drei Grundaufgaben (Prozentwert, Grundwert, Prozentsatz) in mehreren Stufen, Rabatte/Preissteigerungen, Sportstatistik, Personengruppen, Füllstände mit Einheitenumrechnung | implementiert, je Stufe 1000 Instanzen geprüft |
| Datenvertrag | `TaskFigure` um `prozentstreifen` erweitert; Prüfung in `src/math/prozent.ts`; Renderer `renderProzentstreifen` | umgesetzt |
| Prozentstreifen | Gesamtstreifen 100 %, proportionale Teilflächen, Beschriftung der bekannten Größen, gesuchte Größe mit „?“, bei gesuchtem Prozentsatz schematisch und sichtbar „nicht maßstäblich“ | umgesetzt, Beschriftungsgeometrie rechnerisch geprüft |
| Antwortvertrag | Prozentzahlenwert (15) mit `requiredForm = 'integer'`; kein neuer Antworttyp, kein neuer Parser | umgesetzt |
| Abnahmebericht | `docs/abnahme/P2.2.5-proportionalitaet.md` (6 + 3 reguläre und 8 + 8 Spezialbeispiele mit Seed und Fingerprint), `docs/abnahme/P2.2.5-prozentstreifen-vorschau.html` | erzeugt, per Test gegen den Code geprüft |
| Tests | 594 Unit-Tests (19 neu), 3000 neue Generatorinstanzen (**75 000 insgesamt**, 25 Familien), 12 Gegenproben | bestanden |
| Quellenprüfung | Fachlehrplan RS 6 LB6 (4. Kompetenzerwartung) und GI 6 S. 22–24 (Volltext) tatsächlich abgerufen | durchgeführt, Einschränkungen dokumentiert |
| Sichtprüfung im Browser | Vorschauseite und `scripts/prozentstreifen-visual-check.mjs` liegen vor | ursprünglich nicht ausführbar (fehlende Systembibliothek); **O16 abgeschlossen:** im unabhängigen Review erfolgreich, in P2.2.5.1 gezielt wiederholt |
| Offen | unabhängige Prüfung (GPT-6.2 Sol / Codex), fachliche Abnahme, amtliche PDF-Sichtprüfung (O15/O16 Browser-Sichtprüfungen abgeschlossen), Einbindung der Abbildungen in das Aufgabenoverlay (P2.3) | offen |

### P2.2.5.3 – Letzte Restkorrekturen nach Review 6210144087 (06.12.2026, Claude Sonnet 5.5, Denkaufwand Mittel, 0.8.3-prototype)
Behebt K05b (symmetrische Gleichungsoptionen) und K09 (ROADMAP-Status P2.2.4). **Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.**

| Bestandteil | Status |
|---|---|
| K05b vier Optionen mit je zwei Zahlen je zweimal pro Position, keine Sonderzahl (`prop02.ts`) | umgesetzt; Gegenprobe gegen 4a932e9 scheitert dort |
| K09 ROADMAP.md P2.2.4 abgeschlossen/freigegeben/gemergt/deployed | bereinigt |
| O14 (Quellenabgleich P2.2.3), amtliche PDF-Sichtprüfung | **weiterhin offen**; O15/O16 abgeschlossen |

### P2.2.5.2 – Gezielte Restkorrekturen nach Review 6209976531 (06.12.2026, Claude Sonnet 5.5, Denkaufwand Mittel, 0.8.2-prototype)
Behebt K01 (diskreter Ablesepunkt), K05b (Gleichungsoptionen), K08 (Regressionstests) und K09 (Dokumentationskonsistenz). **Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.**

| Bestandteil | Status |
|---|---|
| K01 gesuchter Stützpunkt bei diskreten Ablesegraphen gezeichnet (`svgRenderer.ts`) | umgesetzt, Chromium-Sichtprüfung ohne Auffälligkeiten |
| K05b Gleichungsoptionen mit gleichen Zahlen, Häufigkeitsmuster entfernt (`prop02.ts`) | umgesetzt; Heuristik 298/341 → 33/341 |
| K08 zwei Regressionstests mit Gegenprobe gegen 4311a34 | umgesetzt; beide scheitern am Vorgängercode |
| K09 widersprüchliche Statusangaben (P2.2.4, O15/O16) | bereinigt |
| O14 (Quellenabgleich P2.2.3), amtliche PDF-Sichtprüfung | **weiterhin offen** |

### P2.2.5.1 – Proportionalitätskorrekturen nach Review 6209480030 (06.12.2026, Claude Sonnet 5.5, Denkaufwand Mittel, 0.8.1-prototype)
Behebt K01–K09 des unabhängigen Reviews zu PR #9 (diskrete Graphen, Dreisatz-Kandidatenlisten, Hinweise, Strichmuster/SVG-Beschreibung, Antwortoptionen, KaTeX-Operator, Fingerprint-Normalisierung, Referenztests, Dokumentation). **Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.** P2.2.4 ist abgeschlossen, freigegeben, gemergt und deployed.

| Bestandteil | Status |
|---|---|
| K01–K07 Produktkorrekturen (`prop01.ts`, `prop02.ts`, `prop03.ts`, `svgRenderer.ts`, `fingerprint.ts`) | umgesetzt, gezielte Regressionstests |
| K08 Referenzprüfung (SVG-Ablesen, Sachtext gegen Rechenmodell, Mutationstests) | umgesetzt; beide Review-Mutationen erkannt |
| K09 Abnahmebericht und Vorschauen neu erzeugt | erzeugt, per Test gegen den Code geprüft |
| Sichtprüfung O15/O16 | im unabhängigen Review erfolgreich (Chromium); geänderte Graphen in dieser Sitzung erneut gezielt geprüft |
| O14 (Quellenabgleich P2.2.3), amtliche PDF-Sichtprüfung | **weiterhin offen** |

### P2.2.6 – GitHub-Actions-Wartung (06.12.2026, GLM 5.3 Flash, Mistral Hosted, Denkaufwand automatisch, 0.8.3-prototype unverändert)
Reine Infrastrukturwartung, kein Spielcode, keine npm-Abhängigkeit, keine Versionsanhebung. Beseitigt die Node-20-Deprecation-Warnungen aus CI-Lauf 47643516829 und Pages-Lauf 47645307012, indem alle Actions auf Versionen mit Node.js-24-Laufzeit angehoben werden (Details, SHAs und Quellen: TESTING.md „GitHub Actions – Versionsstand (P2.2.6)“, Entscheidungen T114–T116).

| Bestandteil | Status |
|---|---|
| `actions/checkout` v4.4.0 → v7.0.1, `actions/setup-node` v4.4.0 → v7.2.0, `actions/upload-artifact` v4.6.2 → v7.0.2 | umgesetzt, SHAs am Tag und Commit verifiziert (`node24`) |
| `actions/upload-pages-artifact` v3.0.1 → v5.0.0 (Composite-Action ohne eigene Laufzeit; transitive bewegliche Referenz `actions/upload-artifact@v4` → festgeschriebener Pin `v7.0.0`, `node24`), `actions/deploy-pages` v4.0.5 → v5.0.1 | umgesetzt; ab v5.0.0 schließt das Pages-Artefakt versteckte Dateien standardmäßig aus – für den regulären GMA-Build geprüft: `dist/` enthält keine versteckten Dateien |
| `.github/dependabot.yml` (nur `github-actions`, wöchentlich montags, Europe/Berlin, höchstens fünf offene PRs, kein Auto-Merge) | neu angelegt |
| Unverändert | fünf CI-Pflichtjobs und Namen, CI-Auslöser, manuelles Pages-Deployment, Gate für exakt `github.sha`, `permissions`, Produktions-Build/Build-Trennung, `.nvmrc`/Node-Version des Projekts, Playwright-Konfiguration, npm-Abhängigkeiten, Version 0.8.3-prototype |
| CI (fünf Pflichtjobs, PR-Head) | ausgeführt, siehe TESTING.md/PR-Beschreibung |
| Pages-Workflow | **nicht ausgeführt**; `workflow_dispatch` nur für `refs/heads/main`, daher erst nach dem Merge unter regulären Bedingungen prüfbar |

### P2.3.1-A – Missionsdaten und Zustandsmodell (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions` auf Basis von main `a8d91a1`. Nur das technische Fundament des Missionssystems (GAME-04); Schritte B–E folgen. **Unabhängiges Review und Abnahme durch den Game Director stehen aus.**

| Bestandteil | Status |
|---|---|
| Modul `src/missions/` (types, definitions, state, index), Phaser- und DOM-unabhängig | umgesetzt |
| Missionsdefinitionen Lehrkraft (M06-FRAC-01/02) und Terminal (25 Familien, fünf verschiedene), je fünf Aufgaben, Stufe 1 | umgesetzt |
| Zustandsmodell idle → active → completed → idle, Abbruch active → idle, höchstens eine aktive Mission | umgesetzt (T117–T120) |
| Tests `tests/unit/missions.test.ts` (21 Tests) | bestanden; gesamt 664 Unit-Tests, Typprüfung und Produktionsbuild bestanden |
| Nicht enthalten | Aufgabenerzeugung/Seeds/Deduplizierung (B), Antwortverarbeitung (C), Hilfe/Skip (D), Abschluss/Statistik (E), UI, Persistenz |
| Offen | O17 (lineare Bearbeitung, Ablösung der Angebotsvorschau), Review, CI auf GitHub |

### P2.3.1-B – Aufgabenauswahl und Generierung (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`, Ausgangscommit `849ce35`. Entwickler: Claude Sonnet 5.5, Claude Code (Cloud-Sitzung). **Unabhängiges Review und Abnahme durch den Game Director stehen aus.** T117–T120 vom Game Director bestätigt; O17 entschieden (feste Reihenfolge).

| Bestandteil | Status |
|---|---|
| `generateMissionTasks` (`src/missions/generation.ts`): fünf Aufgaben, Stufe 1, Familienauswahl, Seed-Ableitung, Fingerprint-Deduplizierung, begrenzte Wiederholung, `MissionGenerationError` (T121–T123) | umgesetzt |
| Tests in `tests/unit/missions.test.ts` (inkl. je 1.000 Missionsseeds je Definition) | bestanden |
| Nicht enthalten | Seed-Vergabe bei Annahme, Antwortverarbeitung (C), Hilfe/Skip (D), Abschluss (E), UI, Persistenz |

### P2.3.1-C – Antwortverarbeitung und Statistik (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`, Ausgangscommit `5744964`. Entwickler: Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. T121–T123 vom Game Director bestätigt. **Review und Abnahme stehen aus.**

| Bestandteil | Status |
|---|---|
| `submitAnswer` (number, fraction, single_choice; vier Validierungszustände), Zulässigkeitsprüfung (T124, T125) | umgesetzt |
| `missionStatistics` (abgeleitet, überschneidungsfrei; T126) | umgesetzt |
| Tests in `tests/unit/missions.test.ts` | 12 neue Testfälle (bestanden); gesamt 685 Unit-Tests (673 + 12), Typprüfung und Produktionsbuild bestanden |
| Nicht enthalten | Hilfe-/Skip-Übergänge (D), Aufgabenwechsel und Abschluss (E), UI, Persistenz |

### P2.3.1-D/E/F – Hilfen, Wechsel, Abschluss, Abbruch, Integration (06.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `c8c996e`. Entwickler: Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. T124–T126 bestätigt. **P2.3.1 (A–F) ist implementiert und bereit für das unabhängige Review (GPT-6.2 Sol / Codex); nicht unabhängig freigegeben.**

| Paket | Inhalt | Status |
|---|---|---|
| D | `requestHelp`, `skipTask`, Antwortsperre nach Musterlösung (T127, T128) | umgesetzt |
| E | `nextTask`, Abschluss, Abbruch, Sperre in `completed` (T129) | umgesetzt |
| F | Integrationstest, Dokumentation (T130) | umgesetzt |
| Offen | Review und Abnahme; P2.3.2 Aufgabenoverlay, P2.3.3 Spielintegration (Seed-Vergabe bei Annahme, Ablösung der `OfferPreview`), CI-Status des PR |

### P2.3.2 – Aufgabenoverlay (A–D) (07.12.2026, 0.8.3-prototype unverändert; Review CHANGES REQUESTED, Korrekturen siehe P2.3.2.1)
Ausgangscommit `e90fb15` (PR #12 gemergt; T117–T133 bestätigt). Entwickler: Claude Sonnet 5.5, Claude Code Cloud-Sitzung, Denkaufwand Mittel. **Implementiert, bereit für das unabhängige Review (GPT-6.2 Sol / Codex); nicht unabhängig freigegeben.**

| Paket | Inhalt | Status |
|---|---|---|
| A | Grundstruktur, Layout, KaTeX, Lebenszyklus, Testansicht | umgesetzt |
| B | Abbildungen (sechs Arten) | umgesetzt |
| C | Eingabetastatur, Antworttypen, Anzeigemetadaten | umgesetzt |
| D | Rückmeldung, Hilfekette, Wechsel, Abschluss, Abbruch, Gesamttests | umgesetzt |
| Offen | Review; echter iPad-Test durch den Game Director; WebKit-Lauf (lokal nicht verfügbar, CI); P2.3.3 Spielintegration (Pause/Eingabe-Reset beim Öffnen, Seed-Vergabe, Lehrkraft/Terminal) |

### P2.3.1.1 – Reviewkorrekturen K01–K05 (06.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `5d1d993`, Review 6211616228 auf PR #12 (CHANGES REQUESTED). Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Korrekturen umgesetzt, bereit zur unabhängigen Nachprüfung; noch nicht freigegeben.** T117–T130 bestätigt.

| Befund | Korrektur | Status |
|---|---|---|
| K01 (blockierend) | `completeMission` nicht mehr öffentlich; `nextTask` einziger Abschlussweg | umgesetzt |
| K02 | Seedlängenprüfung (≤ 199) als `MissionGenerationError` `invalid_seed` | umgesetzt |
| K03 | Kollisionstest mit festem Sollwert 20; Gegenprobe (21) schlägt fehl | umgesetzt |
| K04 | Verteilung `[2, 3]` je Seed; Gegenprobe (4:1) schlägt fehl | umgesetzt |
| K05 | Dokumentationsstand bereinigt | umgesetzt |

### P2.3.2.1 – Reviewkorrekturen K01–K08 (07.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `d9201d5`, Review 6212182450 auf PR #13 (CHANGES REQUESTED; K01–K05 blockierend, K06–K08 nicht blockierend). Claude Sonnet 5.5, Claude Code Cloud-Sitzung, Denkaufwand Hoch. T117–T140, T141(a), T141(b) bestätigt. **Implementiert, bereit für die unabhängige Nachprüfung; keine technische oder fachliche Freigabe.**

| Befund | Korrektur | Status |
|---|---|---|
| K01 Auswahlantworten | `choiceMode` nach Generator-ID/Variante (T141(b)) | umgesetzt |
| K02 Musterlösungen | ALG-03 Grundmengenprüfung, PROP-01 Vorschriften im Formelfeld (T142) | umgesetzt |
| K03 Einheit Sachgleichung | „Maßzahl in kg“, `L` und `G` getrennt (T143) | umgesetzt |
| K04 Enter-Autorepeat | zentral verworfen (T144) | umgesetzt |
| K05 Sichtbarkeit | haftender Antwortbereich (T144) | umgesetzt |
| K06 Fokus-Falle | Fokusziel Weiterspielen (T144) | umgesetzt |
| K07 Pfeiltasten | Start bei fokussierter Option (T144) | umgesetzt |
| K08 Prozentzeichen | Quelle korrigiert, Renderer unverändert (T141(a)) | umgesetzt |
| Typografie | M05-GRO-04 Maßstab, M06-ALG-02 Minus | umgesetzt |
| Offen | unabhängige Nachprüfung, fachliche Abnahme (Nachweisbilder), physischer iPad-Test, WebKit-Lauf (CI); weitere ASCII-Minuszeichen in Hinweisen und Aufgabentexten anderer Familien (z. B. M06-ALG-01 „x = -3“, M05-GRO-03 Hinweis) wurden nicht verändert (Aufgabentexte sind Fingerprint-Bestandteil) |

### P2.3.3-A – Missionsangebot, Annahme und Seed-Vergabe (07.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `2e637d3` (main), Branch `feature/p2-3-mission-integration`. Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Implementierter Zwischenstand; nicht gemergt, nicht deployed; P2.3.3 nicht freigegeben, kein Review.** T117–T145 bestätigt (T142–T145 vermerkt); T146–T150 Umsetzungsvorschläge.

| Paket | Inhalt | Status |
|---|---|---|
| A | Angebot aus Missionsdefinition, ausdrückliche Annahme, Seed-Vergabe, atomare Annahme, Fehlerbehandlung, Übergabeschnittstelle (T146–T150) | umgesetzt |
| B | Overlay öffnen, Pause/Eingabe-Reset, Rückkehr, Abschluss/Abbruch | offen |
| C, D | offen; **Vormerkung für Paket D** (nicht blockierende Hinweise aus dem Overlay-Review): Rückfallregel (Rückfall von `choiceMode` bei unbekannten Varianten) und Prozenttest (Test zu `\text{\%}`) – genaue Fassung aus dem Review [?] | vorgemerkt |

### P2.3.3-B – Overlay-Anbindung, Spielpause, Eingabe-Reset (07.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `98b6c81`. Claude Sonnet 5.5, Claude Code, Denkaufwand Hoch. **Implementierter Zwischenstand; nicht gemergt, nicht deployed, kein Review, nicht freigegeben.** T151–T155 Umsetzungsvorschläge.

| Paket | Inhalt | Status |
|---|---|---|
| B | Overlay nach Annahme öffnen, durchgehende Pause, Eingabe-Reset, Fehlerbehandlung beim Öffnen | umgesetzt |
| C | Abschluss, Abbruch, Rückkehr (Rückmeldung, Fokus, Position) vollständig | offen |

### P2.3.3-C – Missionsabschluss, Abbruch, Rückkehr (07.12.2026, 0.8.3-prototype unverändert)
Ausgangscommit `1b349b5`. Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Implementierter Zwischenstand; nicht gemergt, nicht deployed, keine unabhängige Prüfung, nicht freigegeben.** T156–T158 Umsetzungsvorschläge.

| Paket | Inhalt | Status |
|---|---|---|
| C | Abschluss, Abbruch, gemeinsame Rückkehr, Eingabe-Reset, Wiederholbarkeit, Tests | umgesetzt |
| D | offen; Hinweise: siehe Vormerkung bei P2.3.3-A; Review von P2.3.3 A–C; physischer iPad-Test; Fokusziel nach Rückkehr (aktuell zuvor fokussiertes Element bzw. kein Fokus) | offen |

### P2.3.3-D – Gesamttests, Dokumentation, Version 0.9.0-prototype (07.12.2026)
Ausgangscommit von P2.3.3: `2e637d3`. Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel.

| Status | Stand |
|---|---|
| P2.3.1 | abgeschlossen, unabhängig freigegeben |
| P2.3.2 | technisch unabhängig freigegeben, gemergt (PR #12, #13) |
| P2.3.3 | implementiert, bereit zur unabhängigen Prüfung (Draft-PR) |
| GAME-04 | implementiert; technische Gesamtfreigabe, fachliche Abnahme und physischer iPad-Test ausstehend |
| P2.4 | nicht begonnen |
| P2.5 | zurückgestellt |

Offen für spätere Phasen: P2.4 (XP/Ränge), Persistenz (P2.5), Liefer-/Code-Missionen, weitere Auftraggeber, ASCII-Minuszeichen in älteren Generatoren, O14 und amtliche PDF-Sichtprüfungen.

### P2.3.3.1 – Reviewkorrekturen K01–K09 (PR #16, 07.12.2026, 0.9.0-prototype unverändert)
Ausgangscommit `f48a207`. Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Bereit zum unabhängigen Nachreview; nicht technisch freigegeben; fachliche Abnahme und physischer iPad-Test ausstehend.** *(Historischer Stand; technisch freigegeben durch das Nachreview 6228945233 zu PR #17, DECISIONS.md D26. Fachliche Abnahme und physischer iPad-Test stehen weiterhin aus.)* T117–T160 bestätigt.

| Paket | Befunde | Status |
|---|---|---|
| A | K01 Seed-Fehlerpfad, K03 Pointer-Capture, K04 Fokusfalle, K05 Modalität nach Overlay-Fehler | umgesetzt |
| B | K06 Pausentest, K09 Doppelklick-Test, CI-Laufzeit der Missionsabläufe | umgesetzt |
| C | K02 Changelog, K07 Spieltexte, K08 Bestätigungen/Ablösungen | umgesetzt |

### P2.3.3.2 – Testlücken aus dem Nachreview zu PR #16 (Review 6227134913, 07.12.2026, 0.9.0-prototype unverändert)
Ausgangscommit `de409b9` (Merge von PR #16). Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Bereit zum unabhängigen Nachreview; nicht technisch freigegeben; fachliche Abnahme und physischer iPad-Test ausstehend.** *(Historischer Stand; technisch freigegeben durch das Nachreview 6228945233 zu PR #17, DECISIONS.md D26. Fachliche Abnahme und physischer iPad-Test stehen weiterhin aus.)* T161–T162 vom Game Director bestätigt, T163 ergänzt.

| Befund | Gegenstand | Status |
|---|---|---|
| P2 `mission-lifecycle.spec.ts:141` | Wiederholungstest wieder mit vier Annahmen (Lehrkraft → Terminal → Lehrkraft → Terminal), vier verschiedene Seeds | umgesetzt (T161) |
| P2 `mission-lifecycle.spec.ts:32` | Echte Zeigerklicks im vollständigen Ablauf je Auftraggeber, Gegenprobe mit `pointer-events: none` | umgesetzt (T162) |
| P3 `diedorf-test.json:303/317` | Begrüßungstexte im Vorschaufallback versprachen einen Auftrag ohne Annahme | umgesetzt (T163), Texte neutral für Regelspiel und Vorschaufallback |
| P3 `DECISIONS.md:484` | Querverweis T146–T150 / T155 | umgesetzt (Einzelverweise) |

**Nachreview 6228053077 (Prüfcommit `10f2af3`):** K01 (P2) Terminal-Zeigertest mit festem Seed und expliziter Typabdeckung, K02 (P3) Wirkungsprüfung des Rückwechsels zum Zähler, K03 (P3) Markdown-Tabelle T161–T163: umgesetzt. **Prüfpunkt für die physische iPad-Abnahme:** schneller Tipp auf „Hinweis 1“ direkt nach „Weiter“ wurde als `click.detail = 2` verworfen (Bestandsverhalten, keine Änderung am Doppelklickschutz); siehe TESTING.md, Checkliste Punkt 12.

## Dokumentationsbereinigung nach der Konsistenzprüfung (09.12.2026, D26)
Branch `claude/project-thread-lsu7xt`, Ausgangscommit `47dd31d`. Reine Dokumentationsänderung nach Freigabe des Game Directors; kein Anwendungscode, keine Tests, keine CI, keine Version, keine neue Roadmap.

| Umfang | Status |
|---|---|
| Entscheidungen B01, B05, B06, B11, B09 als D26 dokumentiert, betroffene N-Entscheidungen und GDD präzisiert | umgesetzt |
| Abgelöste Anforderungen in CURRICULUM.md, TASK_GENERATORS.md, TESTING.md, DESIGN_SYSTEM.md gekennzeichnet | umgesetzt |
| Ist-Stand (Commit, CI, technische Freigabe P2.3, Veröffentlichung) in AGENTS.md, README.md, ROADMAP.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md | umgesetzt |
| Offene Punkte K-A bis K-E präzisiert, K-F bis K-K neu erfasst | dokumentiert, nicht entschieden |
| Unabhängiges Review (Codex) und Freigabe durch den Game Director | ausstehend |

## Fachliche Konsolidierung Zahlenheim (09.12.2026, D27)
Branch `claude/zahlenheim-consolidation-e01-e10-4g4dmx`, Ausgangscommit `751052c`. Reine Dokumentationsänderung nach den Entscheidungen E-01 bis E-10 des Game Directors; kein Anwendungscode, keine Generatoren, keine Tests, keine CI, keine Abhängigkeiten, keine Version, keine neue Roadmap.

| Umfang | Status |
|---|---|
| E-01 bis E-10 mit allen Teilentscheidungen als D27 dokumentiert; Vorrang vor T62, T64, O13, N23, N37, N43, N75, K-J gekennzeichnet, historischer Wortlaut erhalten | umgesetzt |
| Grundwissenskatalog mit 105 Referenzkompetenzen, fünf Dimensionen und Abdeckungsmatrix (CURRICULUM.md) | dokumentiert; fachliche Einzelprüfung und Freigabe ausstehend |
| Qualitäts- und Anforderungsregister AK1–AK8, Q01–Q18, MSG-01–04, AF01–AF20 (REQUIREMENTS.md) | dokumentiert; Q01–Q18 technisch offen, AF01–AF20 nicht implementiert und nicht beauftragt |
| MATH_STYLE_GUIDE nach E-03, E-07, E-09, E-10 aktualisiert; Fehler ∝, ≙, ≟ und Überstrich korrigiert | umgesetzt (Dokument) |
| Quellenabgleich O14 (GI 5, GI 6, Zeichenkatalog S. 1–5) in CURRICULUM_SOURCES.md | dokumentiert; O14 bleibt offen (technische Korrektur, Sichtprüfung der gerenderten Abbildungen, fachliche Abnahme) |
| GDD, AGENTS, README, ROADMAP (nur Status), TASK_GENERATORS, MATH_VALIDATION, ARCHITECTURE, TESTING, CHANGELOG | aktualisiert |
| Neue offene Punkte K-L bis K-P | vom Game Director entschieden und in D27 ergänzt (Zielumfang 108, Q16, AF18); nicht implementiert |
| Unabhängiges Review (Codex) des Stands `7efb99d` | durchgeführt, Urteil CHANGES REQUESTED; Befunde A01–A08 und Nachführungen R01–R04 vom Game Director bestätigt |
| Review-Korrekturen A01–A08, R02–R04, Präzisierung EZ-01 (Abdeckung GW6-38, GW6-44, EZ-01; Status EZ-01, EZ-03; AK4; AF18; neu AF19, AF20; Q11; U+202F; K-J-Vermerk; Quellenübersicht) | dokumentarisch umgesetzt; Änderungstabelle in CURRICULUM.md Abschnitt 3a; nicht implementiert |
| Unabhängiges Nachreview (Codex) des Stands `862a31d` einschließlich unabhängiger amtlicher Quellenprüfung | durchgeführt; Restbefunde A01, A03, A05, A07 und N01–N17 vom Game Director bestätigt |
| Abschließendes Korrekturpaket: Abdeckung GW6-39, GW5-43, GW6-49, EZ-06 → TEILWEISE; GW5-46 Generatorbeleg; neu Q17 (GW6-19 → Korrekturbedarf) und Q18; AF19-Rückverweise; U+202F; Q11/E-10; Quellenprotokoll (Prüfsummen, Seitenbelege, Druckfehler GI 6 S. 19 und S. 23); waagrechter Bruchstrich; GW5-24/25, GW6-05/10/21/32/42/45; AF12 | dokumentarisch umgesetzt (D27, Abschnitt „Abschließendes Nachreview und unabhängige Quellenprüfung“; CURRICULUM.md Abschnitt 3b) |
| Fokussiertes unabhängiges Abschlussreview und Freigabe durch den Game Director | durchgeführt (Codex: APPROVED, freigegebener HEAD `10eecaf`); gemergt mit PR #23 als `8e80c92`; nicht veröffentlicht |

## Spielweltkonzeption Zahlenheim (09.12.2026, D28)
Branch `claude/zahlenheim-world-consolidation-56xdp9`, Ausgangscommit `751052c`. Reine Dokumentationsänderung nach den Entscheidungen Z01–Z67 des Game Directors; kein Anwendungscode, keine Kartendaten, keine Assets, keine Tests, keine CI, keine Abhängigkeiten, keine Version, keine neue Roadmap. Getrennt von der fachlichen Konsolidierung (D27, PR #23).

| Umfang | Status |
|---|---|
| Z01–Z67 als D28 dokumentiert (Herkunft, Kennzeichen, Bezüge), Vorrang vor N48, N43 (Aufenthaltsorte), N49 (teilweise), Zurückstellung von N17/N50/N51 für die erste Ausbaustufe; Präzisierungsvermerke an N17, N19, N33, N35, N45, N46, N48–N54, N57, N91, N93, N95, N96, N98 und K-H | umgesetzt |
| Spielweltbeschreibung `WORLD_ZAHLENHEIM.md` (Abschnitte 1–18, schematische Übersicht, Zuständigkeiten) | umgesetzt (Zielkonzept, nicht implementiert) |
| Lesende Bestandsaufnahme des Prototyps mit Zuordnung der Anforderungen (`WORLD_ZAHLENHEIM.md`, Abschnitt 17) | umgesetzt; keine Zielarchitektur, keine Aufwandsschätzung |
| GDD (Abschnitte 4, 8.5, 10, 13, 14, 15, 16), DESIGN_SYSTEM, ARCHITECTURE, README, ROADMAP (nur Status), CHANGELOG | aktualisiert |
| Neue offene Punkte K-Q bis K-S; K-H und K-K teilweise präzisiert | K-Q bis K-S am 09.12.2026 vom Game Director entschieden (siehe unten); K-H und K-K weiterhin offen |
| Entscheidungen K-Q (Entdeckungsorte, Meisterabzeichen), K-R (Persönlichkeiten, Spezialmissionen, Schauplätze), K-S (Außeninteraktionen statt Innenräumen) in D28, `WORLD_ZAHLENHEIM.md` und GDD; Vermerke an N17, N33, N45, N46, N50, N51; N41 und N44 im Vorrangabschnitt von D28 | umgesetzt (konzeptionell entschieden, nicht implementiert); K-C offen |
| Kartenentwurf, Kartendaten, Assets, Verkehr, Fußgänger, Audio | nicht beauftragt |
| Codex-Review zu `946a9b3` (CHANGES REQUESTED): Korrekturen B01 (Z14, missionsgebundene Fahrzeuge), B02 (technische Bestandsaufnahme Fahrzeuge, `WORLD_ZAHLENHEIM.md` 17), B03 (Z36, Anzahl der Entdeckungsorte), R05 (Umfang der ersten vollständigen Erprobungsversion); R06 unverändert; Verweis auf N38 | umgesetzt (Dokumentation); Nachprüfung ausstehend |
| Zusammenführungspaket C01/D01 (gemeinsame Lehrkräftetabelle GDD 14.2, Konflikte mit PR #23, Nachführungen) | umgesetzt: `main` @ `8e80c92` per Merge übernommen, Konflikte in DECISIONS, TASKS, CHANGELOG aufgelöst, Querverweise ergänzt (DECISIONS D28, „Zusammenführung mit D27“) |
| Unabhängiges Abschlussreview (Codex) und Freigabe durch den Game Director | ausstehend |

## CI/CD-Optimierung (10.12.2026, CI-01 bis CI-12, Korrekturen B01–B04)
Entscheidungen: DECISIONS.md „CI/CD-Optimierung“ und „Review-Korrekturen B01–B04“. Reine Infrastruktur, keine Roadmap, keine Versionsanhebung.

| Paket | Inhalt | Stand |
|---|---|---|
| A | `scripts/ci-classify.mjs` und Tests (Klassifizierung, Schutztest) | umgesetzt; durch B02/B03 gehärtet, lokal geprüft inkl. realer Git-Tests (SHA-1, SHA-256) |
| B | `scripts/ci-result.mjs` und Ergebnismatrix | umgesetzt, lokal geprüft |
| C | `ci.yml` (classify, Bedingungen, `CI-Ergebnis`, Concurrency), Gate mit sechs Pflicht-Jobs, statische Tests | umgesetzt; vollständiger Pfad auf GitHub nachgewiesen (Bootstrap-Lauf 48559397674 zu HEAD `657f148`) |
| D | Dokumentation | umgesetzt, nach Review aktualisiert |
| B01 Notschalter `'false'` | Schnellpfad deaktiviert (Migrationsschutz) | umgesetzt |
| B02 Metadatenprüfung / B03 strikter Parser / B04 Rollback-Doku | siehe DECISIONS.md | umgesetzt, lokal geprüft |
| Codex-Nachreview zu den Korrekturen (PR #25) | – | abgeschlossen, freigegeben (HEAD `e0356eb`) |
| Merge von PR #25, Draft-Status aufheben | Game Director | **Abgeschlossen:** PR #25 gemergt, Merge-Commit `3288e0f3dfcf14bedd9d9a3806f2d08c9806e1b2`; vollständige `main`-CI erfolgreich (Lauf 48620506795). *Historisch:* PR #27 war zu diesem Zeitpunkt Draft und ungemergt (inzwischen gemergt, siehe unten) |
| Ruleset auf `CI-Ergebnis` (Quelle GitHub Actions) umstellen und unabhängig verifizieren | Game Director; Verifikation 10.12.2026 per API (DECISIONS.md, „Aktivierung des Schnellpfads“) | umgesetzt und verifiziert |
| Aktivierungs-PR #27 (`GMA_CI_DOCS_FAST: 'true'`): Umsetzung, vollständige CI, Nachreview, Merge | Branch `ci/activate-docs-fast-path`; finaler PR-HEAD `ada4f6b08fb716a2b6095e587bd3aae45390f74a`, vollständiger erfolgreicher CI-Lauf 48640670978 | **abgeschlossen:** Codex-Review APPROVED (extern, durch den Game Director bestätigt, nicht über die GitHub-Review-Funktion abgegeben); gemergt als `ae7cfb5b0c4034b1c7087c5841e7c75188018fc1`; vollständiger erfolgreicher `main`-CI-Lauf 48643742659. *Historisch:* zwischenzeitlich CHANGES REQUESTED (HEAD `dde45b0`, nur Dokumentation P3), Korrekturen umgesetzt |
| Kontrollierte GitHub-Integrationstests (AK-CI-3) | PR #28/#29 (geschlossen), TESTING.md | **Abgeschlossen mit Einschränkung (11.12.2026):** PR #28/#29 (erste Runde) und PR #31/#32 (Abschlussrunde), alle geschlossen, nicht gemergt. IT-01 bis IT-05 bestanden und unabhängig bestätigt; IT-06, IT-07a, IT-07c und IT-08a bestanden; IT-07b: Ersetzung des wartenden Laufs belegt, Auslöser des Abbruchs von D nicht eindeutig; **IT-08b offen** (keine Jobüberlappung, keine Wiederholung; wird nicht rückwirkend als bestanden gewertet). *Historisch (10.12.2026):* IT-06 und IT-07 teilweise belegt, IT-08 offen |
| Dokumentations-PR #30: Nachreview, Merge | Game Director nach Codex-Nachreview | **abgeschlossen:** Codex APPROVED für HEAD `88d9c7f3ca11dd6317d83c61228355707bf3d7f6` (Dokumentations-CI-Lauf 48735256548, Modus `docs`); gemergt durch den Game Director als `2c7bfcece89b5926d9bcc202d779280942c965f2` am 11.12.2026 (08:07:13 UTC); `main`-CI Lauf 48742011908 (zehn von zehn Jobs erfolgreich) |
| Reguläres Deployment (AK-CI-5) | Game Director (Dispatch und Environment-Freigabe) | **abgeschlossen:** Pages-Lauf 48763464237, Deployment-ID 8468575424, veröffentlichter SHA `2c7bfce`; archivierter Live-Vergleich von `index.html`, JavaScript- und CSS-Asset; kein unabhängiger Live-Abruf durch Codex (HTTP 403); keine iPad-Abnahme |
| Technische Gesamtabnahme (AK-CI-7) | Codex | **APPROVED WITH LIMITATIONS** für `main` @ `2c7bfce`; der Game Director akzeptiert die Nachweisgrenzen (IT-08b offen, Ruleset-Historie HTTP 403, kein unabhängiger Live-Abruf, Abbruch von D nicht isoliert, Merge-Status nicht isoliert, fehlende Live-Snapshots um den Merge) und erteilt die betriebliche Freigabe |
| Dokumentation Endstand (AK-CI-8) | dieser Dokumentations-PR (Branch `docs/ci-cd-final-acceptance`, Modus `docs`) | **in Review (PR #33, Draft):** für den freigegebenen Implementierungsstand erfüllt; abschließende Fortschreibung mit diesem PR, vollständige Abschlussfreigabe erst nach erfolgreichem unabhängigen Review; Dokumentations-PRs gelten nicht als technisch geprüft |
| Manuelle Bereinigung | Game Director | Löschen der Test-Branches `ci-it/pr-a`, `ci-it/pr-b`, `ci-it-final/concurrency`, `ci-it-final/isolation` ausstehend (Agent: HTTP 403) |


## Technisches Kartenfundament Zahlenheim (11.12.2026, ZH-01 bis ZH-08, Paket 1)
Branch `feature/zahlenheim-foundation`, entwickelt auf `main` @ `2c7bfce`, mit `main` @ `660dc1f` (PR #33, CI/CD-Abschlussdokumentation) zusammengeführt; Anwendungscode-Version `0.9.0-prototype` unverändert. Freigabe F1–F6: DECISIONS.md. Paket 2 siehe unten. *Historischer Stand zum Zeitpunkt der Umsetzung:* nicht freigegeben, kein unabhängiges Review, keine fachliche Abnahme, kein physischer iPad-Test. **Aktueller Stand (12.12.2026):** Pakete 1–3 mit PR #34 als `d8f50fe` gemergt und am 11.12.2026 veröffentlicht (DECISIONS.md, „Paket 4: Freigaben, Merge und Veröffentlichung“).

| ID | Aufgabe | Status |
|---|---|---|
| ZH-01 | WorldSpec-v2-Typen, Compiler, V1-kompatible Sicht, Validierung | implementiert, getestet (`worldspec.test.ts`) |
| ZH-02 | Kartenregister und interne Kartenwahl (F1-neu: kein öffentlicher URL-Parameter; `?welt=` nur im E2E-Build; Standardwelt-Umstellung auf Zahlenheim erst mit Paket 2) | implementiert, getestet (Unit und Browser) |
| ZH-03 | Getrennte Kollisionskanäle, Regressionstests (Diedorf unverändert) | implementiert, getestet |
| ZH-04 | Spatial Index, Äquivalenztests zur linearen Auflösung | implementiert, getestet |
| ZH-05 | Chunk-Renderer-Prototyp (statisch gebackene Chunk-Texturen, Cache, Canvas-Fallback, Ressourcenfreigabe) | implementiert, getestet; Rendering-Entscheidung weiter offen |
| ZH-06 | Kartenvalidator und Analysemodule (Fußgänger-Erreichbarkeit, Replays, Wendeflächen, Zustandsgraph) | implementiert, getestet; Grenzen dokumentiert |
| ZH-07 | Integration, Browser-Tests, Messungen, Gesamttests | siehe TESTING.md |
| ZH-08 | Dokumentation, Draft-PR | Draft-PR zur unabhängigen Codex-Prüfung |

### Zahlenheim Paket 2 (Meilenstein A, 11.12.2026; Auftrag und Delegation: DECISIONS.md, ZD-01 bis ZD-09)
| ID | Aufgabe | Status |
|---|---|---|
| ZH-09 | Straßennetz, Gelände, Weltgrenzen, Sperren (`src/world/maps/zahlenheim/`) | implementiert, getestet (`zahlenheim.test.ts`) |
| ZH-10 | Marktplatz, autofreie Bereiche mit Poller-Toren, Grundstücke, Parkplätze, 14 Fahrzeuge, neun Wendeflächen | implementiert, getestet |
| ZH-11 | Darstellung (Muster, Markierungen, Gleise, provisorische Gebäude), Gesamtplan aus den Kartendaten (`planSvg`) | implementiert; Screenshots in `docs/zahlenheim/` |
| ZH-12 | Umstellung der Standardwelt auf Zahlenheim, Anpassung Register-, Produktions- und Welten-Tests | implementiert, getestet |

### Zahlenheim Paket 3 (Bebauung, Landmarken, Orte, 11.12.2026; Delegation: DECISIONS.md, ZD-10 bis ZD-12)
| ID | Aufgabe | Status |
|---|---|---|
| ZH-13 | Gebäudemodule und semantische Gebäudedaten (Dachform, Farben, Details, Beschriftung, Gebäudeteile) | implementiert, getestet |
| ZH-14 | Bebauung aller 73 Grundstücke (26 wiederverwendbare Module, 21 Beschriftungen), Grundriss = Grundstück | implementiert, getestet (`zahlenheim-bebauung.test.ts`) |
| ZH-15 | Ausstattung: 306 Objekte (171 Laternen, 76 Bäume, 21 Bänke, 6 Marktstände, Brunnen, Tore, Liegen, Container, Hecken) | implementiert, getestet |
| ZH-16 | Acht reservierte Lehrkraftstandorte (Z08), fünf besondere Orte, sieben Entdeckungsorte | implementiert, getestet |
| ZH-17 | Sportplatz-, Trainingsfeld- und Freibadmarkierungen, Gesamtplan, Screenshots | implementiert; `docs/zahlenheim/paket3-*.png` |
| ZH-18 | Validator-, Erreichbarkeits-, Physik-, Mess- und Dokumentationsnachweise | siehe TESTING.md |

Stand: Zahlenheim ist Standardwelt im Branch (nicht gemergt, nicht deployed) und vollständig bebaut. Kollisionsgeometrie, Kanäle, Spatial Index, Chunk-Renderer und Spielphysik sind gegenüber Paket 2 unverändert (weiterhin 175 Collider). Weiterhin offen: unabhängiges Review (Paket 1–3), fachliche Abnahme, physischer iPad-Test, EXT-01, K-A.

### Zahlenheim Paket 3 – Korrekturen ZH-R01 bis ZH-R11 (11.12.2026; Delegation: DECISIONS.md ZD-13 bis ZD-17)
Quelle: Korrekturliste des Game Directors; der Volltext des Reviews lag nicht vor (Annahmen siehe ZD-13). Status: umgesetzt und getestet, **kein** unabhängiges Review, **keine** fachliche Abnahme, kein physischer iPad-Test, WebKit lokal nicht ausgeführt.
| ID | Prio | Korrektur | Status |
|---|---|---|---|
| ZH-R01 | P2 | Aussagekräftige Wendeflächentests und Nachweis Brückenstraße | umgesetzt (Tabelle, Plan + Replay, Wendekorridor-Replay ohne Saum mit Negativkontrollen je Fläche (Blockade und Spur außerhalb der Fahrfläche), Nachreview-Korrektur; Brückenstraße: Lot verkleinert, Wendefläche 128 × 224, Westsperre 48 px über Wendehöhe + Nordabschluss; Sperrwirkung bei 260 px/s nachgewiesen) |
| ZH-R02 | P2 | Spielerstart freihalten, massive Ausstattung mit passenden Collidern | umgesetzt (Freihaltebereich, `collider`, 441 Collider; Abnahmetests `zahlenheim-abnahme.test.ts`) |
| ZH-R03 | P2 | Freibadbecken physisch abgrenzen | umgesetzt (Prop `water`, Kanal `beide`) |
| ZH-R04 | P2 | Fußballfeldmarkierungen sichtbar | umgesetzt (Schicht `plaza` nach Rasen; Trainingsfeld ergänzt; Mittelkreis in Spielansicht und Plan-Export als ungefüllte Kontur korrigiert) |
| ZH-R05 | P2 | Separater Laboreingang hinter der Bibliothek | umgesetzt als Ort `missionsort` (Interaktion nicht implementiert; Lage als Annahme ZD-13) |
| ZH-R06 | P2 | WorldSpec-Validator absichern | umgesetzt (`worldspec.test.ts`; fünf ursprüngliche Negativfälle in `validator-negativfaelle.test.ts`; Lücken Anbieter, Gebäudeüberlappung, Extremwerte geschlossen; Nachreview: Vorabprüfung `budget.ts` vor Ableitung und Indexaufbau, Test `ableitungsgrenzen.test.ts`) |
| ZH-R07 | P2 | Diedorf aus dem Produktionsbundle entfernen | umgesetzt (Fixture-Pfad, Marker-Prüfung) |
| ZH-R08 | P2 | WebKit-Fehlerbehandlung und Teardown-Test | umgesetzt (Phaser-Audio vorläufig `noAudio`, Fehlerfilter entfernt, 0 AudioContexts, Ressourcenfreigabe am alten Texture-Manager); WebKit lokal nicht ausgeführt (nur CI mit `GMA_WEBKIT=1`) |
| ZH-R09 | P3 | Falsche Karten-Rückfallmeldung | umgesetzt (Label je Karte) |
| ZH-R10 | P3 | Tatsächlicher Spitzenbedarf des Chunk-Caches | umgesetzt (`peakWanted`, `peakVisible`, `peakBeforeEviction`, `peakLiveTextures`; Scan-Tests und Gegenprobe voller Cache/Kamerasprung; gemessen 13 gleichzeitige Texturen bei Limit 12) |
| ZH-R11 | P3 | Spielplatz und Tankstelle grafisch vervollständigen | umgesetzt |
| ZH-R12 | P3 | Fahrtprotokoll konsistent auswerten (Nachreview) | umgesetzt (`scripts/lib/fahrt-statistik.mjs`, Test `zahlenheim-fahrt-statistik.test.ts`; Protokoll und Aufnahme neu erzeugt) |

**Abnahmekriterien Kartenzugang (angepasst nach F1-neu):** (1) Der öffentliche Build wertet keinen URL-Parameter zur Kartenauswahl aus (Produktions-Build-Tests). (2) Paket 1: Standardwelt bleibt Diedorf; es wird keine unvollständige Zahlenheim-Karte öffentlich ausgeliefert. (3) Paket 2: Der Produktions-Build lädt ohne Parameter Zahlenheim – erst nach Freigabe des Kartenprototyps (`DEFAULT_MAP_KEY` und die Standardwelt-Tests `map-registry.test.ts`, `prod.spec.ts`, `app.spec.ts` werden dann gemeinsam umgestellt). (4) Diedorf bleibt als interne Testfixture (Regressionstests, SHA-256 der Karten-JSON) erhalten, aber nicht öffentlich erreichbar.

Offen für Paket 2 (nicht Teil von Paket 1): **Umstellung der öffentlichen Standardwelt auf Zahlenheim (`DEFAULT_MAP_KEY`) nach Freigabe des Kartenprototyps, Diedorf danach nur noch als Testfixture (F1-neu)**; Übergabe der Runden A bis C; Straßen-, Gelände- und Quartierdaten; Wendeflächen und Poller-Geometrie für Zahlenheim; endgültige Entscheidung zu Poller-Spielraum und Wendeflächengröße; Weltenauswahl (K-A); Rendering-/Pixel-Art-Entscheidung; physischer iPad-Test.


## Lehrkraft-Integration Zahlenheim (11.12.2026, ZH-19 bis ZH-24)
Branch `feature/zahlenheim-characters` (aus `main` @ `d8f50fe`). Konzept und Entscheidungen G1–G11: `INTEGRATION_LEHRKRAEFTE.md`, `DECISIONS.md` „Lehrkraft-Integration Zahlenheim“. Die IDs ZH-19 bis ZH-24 vergibt dieses Konzept (vorher nicht definiert). *Historisch:* Kein Merge, kein Deployment; Zwischenstände nicht deploybar. **Aktueller Stand (12.12.2026, Paket 4):** ZH-24.4 (Codex) APPROVED für HEAD `ee9683e`; sechs Freigaben des Game Directors (DECISIONS.md P4-02 bis P4-07); PR #36 als `c4a714c` gemergt, CI-Lauf 49016250015 erfolgreich, veröffentlicht über Pages-Lauf 49023256099 (Deployment 8501710058). **Offen:** physische iPad-Abnahme (Issues #26, #35 bleiben offen).

| ID | Aufgabe | Modell (G11) | Status |
|---|---|---|---|
| ZH-19 | Technisches Integrationskonzept (Befunde, Schnittstellen, Aufgabenplan, Abnahmekriterien, Entscheidungsvorlage) | Sonnet 5.5 | abgeschlossen, vom Game Director mit G1–G11 freigegeben |
| ZH-20 | Charakterkatalog (acht Lehrkräfte), Provider-Ableitung aus `places`, Validierung; Provider ohne Angebot (G9) | Sonnet 5.5 | **gemergt und veröffentlicht** (`c4a714c`); Begrüßungstexte freigegeben (P4-06) |
| ZH-21 | Sichtbarkeit und Interaktion: `GameCore.isRevealed`, Minimap-Filter, Testschnittstelle | Sonnet 5.5 | **gemergt und veröffentlicht** (`c4a714c`); unabhängig geprüft (ZH-24.4 APPROVED) |
| ZH-22 | Darstellung: Lehrkraftfiguren (vorläufige Vektorgrafik, Idle-Animation), Entfernen der gebackenen Lehrkraftmarker | DeepSeek V4.1 Flash (G11); auf Auftrag des Game Directors in dieser Sitzung von Claude Sonnet 5.5 umgesetzt | **gemergt und veröffentlicht** (`c4a714c`); Figuren als vorläufige Platzhalter akzeptiert (P4-05), Vektorgrafik nicht Endstil (GR-14) |
| ZH-23 | H-1 (Fahrzeuge stoppen vor Lehrkräften), E2E, Dokumentation | Sonnet 5.5 | **gemergt und veröffentlicht** (`c4a714c`) einschließlich der Nachbesserungen ZH-R13 bis ZH-R27; physischer iPad-Test offen |
| ZH-24 | Unabhängiges Review (Codex) | GPT-6.2 Sol / Codex | **abgeschlossen:** ZH-24 bis ZH-24.3 CHANGES REQUESTED (ZH-R13 bis ZH-R27, nachgebessert); ZH-24.4 **APPROVED** für HEAD `ee9683e` |

### Nachbesserung nach ZH-24 (12.12.2026)
| ID | Priorität | Befund | Status |
|---|---|---|---|
| ZH-R13 | P1 | Weiche Auflösung konnte das Fahrzeug in einen harten Collider drücken (Engstelle Frau Kubik) | umgesetzt (`settleAfterSoft`, Endposenprüfung, Rückfall auf gültige Pose); Regressionstests, die am HEAD `8c902ba` fehlschlagen |
| ZH-R14 | P2 | Abnahmetests liefen ohne die acht Sperren; Korridorwände in unwirksamer Menge | umgesetzt (Registerkarte, wirksame Mengen, Wächter, neun Wendeflächen, 14 Ausfahrten, Straßenüberlappung) |
| ZH-R15 | P2 | Freifahren nach Sperrenkontakt mit realen Spielinputs | Befund am Stand `9252bb6`: 16 von 203 Sperrenkontakten blieben blockiert (13 in Engstellen, 3 bei Eckanfahrt; ZD-28). **Behoben durch den Beschluss des Game Directors (EXT-01, ZD-30):** Rückwärtsgang mit L, Aussteigen mit E; alle 16 und alle 203 Kontakte der unveränderten Messreihe mit 223 Anfahrten sind mit realen Spielinputs lösbar; Nachreview (ZH-24.1) ausstehend |
| ZH-R16 | P3 | Listenlücken im Charakterkatalog nicht gemeldet | umgesetzt (Indexvalidierung) |
| ZH-R17 | P3 | Snapshot-Schlüssel, Collider-Zahlen, Implementierungsstatus, Testaussagen | umgesetzt (aus Code und Dokumentation abgeleitet, Annahmen ZD-29) |

### Nachbesserung nach ZH-24.1 (12.12.2026, Review zu HEAD `d09c60f`: CHANGES REQUESTED)
| ID | Priorität | Befund | Status |
|---|---|---|---|
| ZH-R18 | P2 | Rückwärtstimer wurde bei Freigabe zwischen zwei Schritten nicht zurückgesetzt | umgesetzt (ZD-33); Tests scheitern am Stand `d09c60f` |
| ZH-R19 | P2 | HUD: Tipp auf „Menü“ (568 × 320) löste E (Aussteigen) aus | umgesetzt (ZD-34); E2E über neun Querformatgrößen |
| ZH-R20 | P3 | Doppeltipperkennung nicht räumlich, nicht fingerbezogen | umgesetzt (ZD-35), zusätzlich HUD-Beschriftung ohne Ersetzen der Teilelemente |
| ZH-R21 | P3 | Viewport-Rückstellung verlor Direktiven, unbegrenzt, globale Gestenunterdrückung | umgesetzt (ZD-36); Wirkung nur auf dem iPad prüfbar |
| ZH-R22 | P3 | Dokumentationsbefunde | umgesetzt (ZD-37) |
Der Status „umgesetzt“ bedeutet: im Branch implementiert und getestet, **nicht unabhängig geprüft**; ZH-24.2 (Codex) sprach CHANGES REQUESTED aus (siehe unten) und der physische iPad-Test stehen aus.

### Nachbesserung nach ZH-24.2 (12.12.2026, Review zu HEAD `7e8194f`: CHANGES REQUESTED)
| ID | Priorität | Befund | Status |
|---|---|---|---|
| ZH-R23 | P2 | Pinch in Lesekontexten durch `touch-action: none` auf `html`/`body`, Viewport-Meta und `pan-y` gesperrt | umgesetzt (ZD-38); echte Zweifingergesten mit Positiv- und Negativkontrollen; Wirkung auf iPadOS nur physisch prüfbar |
| ZH-R24 | P3 | Doppeltipp: Abstand Start→Ende ohne `touchmove` blieb unberücksichtigt; CDP-Test prüfte leere Ereignisliste als bestanden | umgesetzt (ZD-39) |
| ZH-R25 | P3 | Widerspruch zur lokalen WebKit-Ausführung; CI-Nachweis des Heads | umgesetzt (ZD-40); CI-Nachweis in der PR-Beschreibung |
Der Status „umgesetzt“ bedeutet: im Branch implementiert und getestet, **nicht unabhängig geprüft**; ZH-24.3 (Codex) sprach CHANGES REQUESTED aus (siehe unten).

### Nachbesserung nach ZH-24.3 (12.12.2026, Review zu HEAD `8220379`: CHANGES REQUESTED)
| ID | Priorität | Befund | Status |
|---|---|---|---|
| ZH-R26 | P2 | `#hud button { touch-action: none }` sperrte Pinch und Scrollen ab Schaltflächen der Lesekontexte | umgesetzt (ZD-41); echte CDP-Gesten mit Positiv- und Negativkontrollen; Wirkung auf iPadOS nur physisch prüfbar |
| ZH-R27 | P3 | iPad-Checkliste, historische WebKit-Angaben in der PR-Beschreibung, Overlay-Test nach dem Schließen | umgesetzt (ZD-42) |
Der Status „umgesetzt“ bedeutet: im Branch implementiert und getestet, **nicht unabhängig geprüft**; ZH-24.4 (gezieltes Nachreview, Codex) und der physische iPad-Test stehen aus.

### Hinweis zu den Nachbesserungstabellen
Die Statusangaben „nicht unabhängig geprüft“ und „Nachreview ausstehend“ in den Tabellen ZH-R13 bis ZH-R27 oben sind historisch; ZH-24.4 hat den Gesamtstand mit APPROVED bewertet, Paket 4 ist gemergt und veröffentlicht. Physischer iPad-Test offen.

## Grafik Zahlenheim (12.12.2026, GRAFIK-01 ff.)
Keine Roadmap (D25 bleibt pausiert); Aufgaben nur nach gesondertem Auftrag des Game Directors. Entscheidungen: DECISIONS.md GR-01 bis GR-14; Stilkonzept: `STYLE_GUIDE_ZAHLENHEIM.md`.

| ID | Aufgabe | Status |
|---|---|---|
| GRAFIK-01 | Verbindliches Stilkonzept Zahlenheim | **abgeschlossen, vom Game Director freigegeben (12.12.2026)**; nur Dokumentation, keine Grafik, keine Implementierung; Branch `claude/friendly-davinci-neimal`, nicht gemergt |
| GRAFIK-02 | Drei Styleframes desselben Kartenausschnitts (A GTA-nah, B Modernes 16-Bit, C Hybrid) | **entschieden (12.12.2026, GR-17): Variante C (Hybrid) ist visuelles Zielbild.** Styleframe C seit 13.12.2026 abgelegt; Palette v2 (45 Farben) am 13.12.2026 freigegeben (GR-27) |
| GRAFIK-03 | Asset-Produktionssystem (grafische Standards, Asset-Kategorien, technische Standards, Workflow, Vorbereitung GRAFIK-04) | **abgeschlossen mit GRAFIK-03.1** (`ASSET_PRODUCTION.md` freigegeben, AP-E01 bis AP-E10 entschieden; vorläufige Werte gekennzeichnet). **GRAFIK-03.2 (13.12.2026):** Styleframe C abgelegt (`docs/zahlenheim/grafik-02/`), Palette v2 abgeglichen und vorgelegt. **Erledigt am 13.12.2026 (GR-27 bis GR-30):** Palettenfreigabe, Belag der Altstadtgassen (Asphalt), Herkunft des Styleframes. |
| GRAFIK-04.1 | Referenzassets: Ziegeldach mit First und Schatten, Straßenbelag, Gehweg, Marktplatzpflaster, Kleinwagen (1 Richtung), Spielfigur (1 Richtung), Herr Winkel (Weltfigur), Porträt Herr Winkel, Referenzkomposition, Palette, Register, Prompt-Pakete | **umgesetzt (13.12.2026), gestalterische Freigabe ausstehend** (GR-31; `ASSET_PRODUCTION.md` Abschnitt 8): R-01 bis R-07 skriptgestützt erzeugt, R-09 Referenzkomposition und Assetbogen, R-10 Palettendateien, Assetregister, Prüfskript (12 von 12 bestanden); R-08 als Prompt geliefert, Porträt folgt nach Ausführung in ChatGPT; keine Spielintegration, Branch `claude/friendly-davinci-neimal`, nicht gemergt |
| GRAFIK-04.1.1 | Gestalterische Nachbesserung der Referenzassets, Bodenvarianten, Porträt R-08, Nutzungsrechte | **umgesetzt; R-01 bis R-07 freigegeben (13.12.2026, GR-35), Stil als Produktionsstandard (GR-36)** (GR-32 bis GR-34; `ASSET_PRODUCTION.md` Abschnitt 9): Dach, Asphalt, Kleinpflaster, Marktplatzpflaster, Kleinwagen, Spielfigur, Herr Winkel überarbeitet; Bodenvarianten v1–v4 als Kachelgruppe 2 × 2 (vorläufig); Prüfskript 21 von 21 bestanden; Vorher-nachher-Vergleich; Nutzungsrechte dokumentiert; **R-08 blockiert** (Porträtdatei nicht übermittelt); Draft-PR für vollständige CI; nicht gemergt |
| GRAFIK-04.1.2 | Abschluss der Referenzassets: Freigaben dokumentieren, R-08 fertigstellen | **umgesetzt (13.12.2026):** GR-35 bis GR-37 dokumentiert; R-08 skriptgestützt aus dem ChatGPT-Ausgangsbild erzeugt (128 × 128, Palette v2, 18 Farben), Prüfskript 22 von 22 bestanden; gestalterische Freigabe R-08 ausstehend; R-01 bis R-07 unverändert; PR #37 (Entwurf), nicht gemergt |
| GRAFIK-04.1.4 | Korrekturen GRAFIK-R01 bis R08 (Codex-Review) und Selbstreview, endgültige Freigabe R-08 | **umgesetzt (13.12.2026), Nachprüfung durch Codex ausstehend** (GR-38; `ASSET_PRODUCTION.md` Abschnitt 11, Korrekturmatrix 11.3): Regression zwei Läufe aus leeren Zielordnern bytegleich und identisch mit dem Bestand, Asset-Prüfung 22 von 22, 22 Asset-Tests bestanden; CI-Änderung zurückgenommen; PR #37 (Entwurf), nicht gemergt |
| GRAFIK-04.1.6 | Abschließende technische Nachbesserung nach Codex-Nachreview GRAFIK-04.1.5 (GRAFIK-N01 bis N05; N06 CI-Integration ausgeklammert) | **umgesetzt (13.12.2026), Nachprüfung durch Codex ausstehend** (GR-39; `ASSET_PRODUCTION.md` Abschnitt 12, Korrekturmatrix 12.5): abgeleitete Dachnachbarschaften (53 Typen) und exakter Ausnahmekatalog, sichere Zielübernahme, vollständige Schattenmasken, Randlinienregel mit Mindestlänge 8 px; 47 Asset-Tests lokal bestanden, Regression bytegleich; `.github/` unverändert; PR #37 (Entwurf), nicht gemergt |
| GRAFIK-04.1.7 | Verbindliche CI-Integration der Asset-Pipeline-Tests (GRAFIK-N06) | **umgesetzt (13.12.2026)** (GR-40; `ASSET_PRODUCTION.md` 12.6): ImageMagick 6 im Job `checks` (`ubuntu-24.04`), Versionsprüfung und Protokoll, Pflichtmodus `GMA_ASSET_TESTS_PFLICHT`; keine weiteren CI-Änderungen; PR #37 (Entwurf), nicht gemergt |
| GRAFIK-04.1.8 | Unabhängiges, fokussiertes Codex-Abschlussreview von GRAFIK-04.1.6 und 04.1.7 | **durchgeführt:** zwei P2-Restbefunde (Dachausnahmen, Zielübernahme), keine P0/P1 |
| GRAFIK-04.1.9 | Restbefunde aus 04.1.8 beheben | **umgesetzt (13.12.2026)** (GR-41; `ASSET_PRODUCTION.md` 12.7); 56 Asset-Tests |
| GRAFIK-04.1.10 | Unabhängiges Review der Restbefunde (gemeinsam mit #38/#39) | **durchgeführt:** Befunde zu N02 (Rollback und Eigentümerschaft, verschluckte Verzeichnisfehler) und zum veralteten Ist-Stand im Styleguide |
| GRAFIK-04.1.11 | Befunde aus 04.1.10 für PR #37 beheben | **umgesetzt (13.12.2026)** (GR-44; `ASSET_PRODUCTION.md` 12.8); 60 Asset-Tests |
| (Review) | Zweites unabhängiges Review der PRs #37 bis #40 (Codex) | **durchgeführt:** #37 CHANGES REQUESTED (P1 Rücksicherung überschreibt Fremdes, P2 Teilfehler nach `link`, ausgetauschter Ordner, Symlink) |
| GRAFIK-04.1.12 | Transaktionale Übernahme nach dem zweiten Review | **umgesetzt (13.12.2026)** (GR-48; `ASSET_PRODUCTION.md` 12.9); 60 Asset-Tests plus 19 Übernahmetests; unabhängige Nachprüfung ausstehend, nicht freigegeben |
| GRAFIK-04.1.13 | Fehlerbehandlung der Übernahme nach dem dritten Review (P2) | **umgesetzt (14.12.2026)** (GR-52; `ASSET_PRODUCTION.md` 12.10); 27 Übernahmetests (8 neu) plus 60 Asset-Tests; gezielte unabhängige Nachprüfung ausstehend, nicht freigegeben |
| GRAFIK-04.1.14 | Fehler- und Bereinigungsstrategie nach dem vierten Review (P1–P3) | **umgesetzt (14.12.2026)** (GR-53; `ASSET_PRODUCTION.md` 12.11); 38 Übernahmetests (11 neu) plus 65 Asset-Tests (5 neue CLI-Gegenproben); unabhängige Nachprüfung ausstehend, nicht freigegeben. Offen für später: Serienerzeugung auf dem Branch von #38 an `lib/arbeitsordner.mjs` anpassen |
| GRAFIK-04.1.15 | Grundlegende Vereinfachung der Asset-Pipeline nach dem fünften Review (GR-54, Variante B) | **umgesetzt (14.12.2026)** (`ASSET_PRODUCTION.md` 12.12): Erzeugung nur in neue Ausgabeordner, manuelle Übernahme; `lib/uebernahme.mjs`, `lib/arbeitsordner.mjs` und `tests/unit/assets-uebernahme.test.ts` entfernt; 61 Asset-Tests (17 neu für GR-54) plus CI-Pflichttest; sechstes unabhängiges Review ausstehend, nicht freigegeben |
| GRAFIK-04.1.16 | Präzisierung des Ausgabeordnerverfahrens nach dem sechsten Review (GR-55; P1 Vorher-nachher, P2 Ausgabegrenzen, P2 Sollbestand, P3 Diagnosen und Dokumentation) | **umgesetzt (14.12.2026)** (`ASSET_PRODUCTION.md` 12.13): ImageMagick nur über stdout, einheitlicher Schreibweg `neueDatei()`/`ordner()` ohne Symlink-Folge, Repositorygrenze nach Pfadbestandteilen auch für das Standardziel, Sollbestand 52 Dateien (`scripts/assets/sollbestand.mjs`) mit vollständiger Ausgabevalidierung `pruefen.mjs --ausgabe`, Werkzeugprüfung vor dem Anlegen; 81 Asset-Tests (20 neu für GR-55, davon einer nur mit vollständiger Git-Historie) plus CI-Pflichttest; unabhängiges Review ausstehend, nicht freigegeben |
| GRAFIK-04.1.17 | Struktur vor Inhalt in der Ausgabevalidierung nach dem siebten Review (GR-56; P2 Inhaltszugriffe trotz Strukturfehler, P3 Berichtspfad, P3 Regressionsmeldungen) | **umgesetzt (14.12.2026)** (`ASSET_PRODUCTION.md` 12.14): zweiphasige Ausgabevalidierung (Strukturprüfung ohne Inhaltszugriff, danach Inhaltsprüfung), Manifestprüfung liest nur reguläre Dateien ohne Symlink im Pfad, Bericht im Ausgabeordner abgelehnt, widerspruchsfreie Regressionsmeldungen; 101 Asset-Tests (20 neu für GR-56) plus CI-Pflichttest; unabhängiges Review ausstehend, nicht freigegeben |
| GRAFIK-04.1.18 | Pfadbestandteile im Bestandsabgleich und gemeinsame Pfadgrenze nach dem achten Review (GR-58; P2 Symlink an `art`, P3 Berichtspfad „..bericht.md“) | **umgesetzt (15.12.2026)** (`ASSET_PRODUCTION.md` 12.15): `zugang()` prüft vor der Bestandsbegehung jeden Pfadbestandteil, gemeinsame Hilfsfunktion `liegtIn()`; 4 Gegenproben; in #38 bis #40 nachgezogen (Referenz- und Serienmanifest); unabhängiges Review ausstehend |
| GRAFIK-04.2.3 | Serienproduktion PR #38 an GR-54 bis GR-56 anpassen, Wartungsbefehle nur mit neuen Ausgabedateien (GR-57) | **umgesetzt (14.12.2026)** auf Anweisung des Game Directors (`ASSET_PRODUCTION.md` 13.6): neuer Ausgabeordner, vollständige Ausgabevalidierung der Serie (Sollbestand 210 Dateien, Struktur vor Inhalt), Regression ohne Löschung mit getrennten Statuszeilen, Wartungsbefehle nur neue Dateien außerhalb des Repositorys, Testhaken `GMA_KARTENMODELL_SCHREIBEN` entfernt; Seriengrafiken bytegleich; unabhängiges Review ausstehend, nicht freigegeben |
| GRAFIK-04.2 | Vollständiges Asset-Grundpaket westlicher Marktplatz (übrige Assets, Varianten, Richtungen, Animationen) | **umgesetzt, nicht freigegeben (13.12.2026)** auf `claude/grafik-04-2-serienproduktion` (GR-42; `ASSET_PRODUCTION.md` 13): 182 Einzelbilder, Prüfung 182/182; offen: B-02 (KI-Quelle), gestalterische Freigabe, unabhängiges Review |
| GRAFIK-04.2.1 | Befunde aus 04.1.10 für PR #38 beheben (Zaun Kirchplatztor, Stellplatzmarkierungen, Fahrzeug-Gegentest) | **umgesetzt (13.12.2026)** (GR-45; `ASSET_PRODUCTION.md` 13.4); Prüfung 182/182, Regression bytegleich; nicht freigegeben, Nachprüfung ausstehend |
| GRAFIK-04.2.2 | P3-Hinweise des zweiten Reviews für PR #38 (Kartenmodell-Aktualität in der Erzeugung, GIF-Unterscheidung) | **umgesetzt (13.12.2026)** (GR-49; `ASSET_PRODUCTION.md` 13.5); Serienassets und Geometrie unverändert, Prüfung 182/182; nicht freigegeben, unabhängige Nachprüfung ausstehend |
| GRAFIK-05 | Technische Integration und Erprobungen (Vertikalschnitt) | **umgesetzt, nicht abgenommen (13.12.2026)** auf `claude/grafik-05-integration` (GR-43; `ASSET_PRODUCTION.md` 14, `docs/zahlenheim/grafik-05/`); offen: unabhängiges Review, physische iPad-Abnahme (Prüfliste), Entscheidung E1/E2 |
| GRAFIK-06 | Startbildschirm mit Weltenauswahl (vier Welten, Welt 1 spielbar, Rückkehr über das Pausemenü) | **umgesetzt (13.12.2026)** auf `claude/grafik-06-startbildschirm` (GR-47; `ASSET_PRODUCTION.md` 15); nicht geprüft, nicht abgenommen, nicht veröffentlicht |
| GRAFIK-05.1 | Befunde aus dem Review der gestapelten PRs für PR #39 beheben (Weltschicht-Geometrie, E2-Rasterung, OFL-Text, C1, Laufanimation, Messbericht) | **umgesetzt (13.12.2026)** (GR-46; `ASSET_PRODUCTION.md` 14.3); E2E-Rasternachweis Chromium WebGL/Canvas, DPR 1/2 exakt, WebKit mit ausgewiesener Abweichung; nicht nachgeprüft, nicht abgenommen |
| GRAFIK-05.2 | Befunde des zweiten unabhängigen Reviews zu PR #39 beheben (E2-Rasterphase ohne Toleranz und WebKit-Ursache, Laufanimation als Funktion der Schrittfolge, Poller-Konturen) | **umgesetzt (13.12.2026)** (GR-50; `ASSET_PRODUCTION.md` 14.4); E2E-Rastermatrix 32/32 (Chromium WebGL/Canvas, WebKit, DPR 1/2, vier Viewports, drei Positionen), Poller pixelgenau in allen Projekten; nicht nachgeprüft, nicht abgenommen |
| GRAFIK-06.1 | Befunde des zweiten unabhängigen Reviews zu PR #40 beheben (Abbau schlafender Instanzen, Fokusfalle und Fokus nach dem Fortsetzen, Messbefehl über den Startbildschirm) | **umgesetzt (13.12.2026)** (GR-51; `ASSET_PRODUCTION.md` 15.1); neue E2E-Tests scheitern am Ausgangsstand und bestehen nach der Korrektur; nicht unabhängig nachgeprüft, nicht abgenommen, nicht veröffentlicht |
| (später) | Technische Erprobung: ganzzahlige Skalierung (GR-03), 32 Fahrzeugrichtungen (GR-04), 4/8 Laufrichtungen (GR-11), Kollisionsneutralität (GR-12) | *in GRAFIK-05 aufgegangen* |

## Wiederholbare Mathematikmissionen Zahlenheim (15.12.2026, MA-0 bis MA-5)
Auftrag und Entscheidungen: `DECISIONS.md` (M-E1 bis M-E8); Spezifikation: `MISSIONEN_ZAHLENHEIM.md`. Gesonderter Auftrag nach D25; die Roadmap bleibt pausiert.

| ID | Aufgabe | Status |
|---|---|---|
| MA-0 | Spezifikation Vertikalschnitt Frau Bruchmann, Stufe 1; Entscheidungen dokumentieren | **erledigt**, gemergt (#42, 16.12.2026) |
| MA-1 | Q16: kein sichtbares „ggT“ in M06-FRAC-01/02 | **erledigt**, gemergt (#41, 15.12.2026); fachlich abgenommen (M-F1) |
| MA-2 | Missionskern: Rezepte, Größe 3/5/10, Stufe vom Generatorniveau entkoppelt | **erledigt**, gemergt (#43, 15.12.2026) |
| MA-3 | Auswertung XP und Stern in der Ergebnisübersicht (ohne Speicherung) | **erledigt**, gemergt (#44, 15.12.2026); XP- und Sternwerte vorläufig |
| MA-4 | Angebot mit Größenwahl im Dialog, Rezept Frau Bruchmann, E2E | **erledigt**, gemergt (#45, 15.12.2026); Rezept und Texte fachlich freigegeben (M-F1, M-F2); iPad-Test bestanden (QS-F1) |
| MA-5 | Fachliche Prüfvorlage und iPad-Prüfliste | **erledigt**, gemergt (#46, 15.12.2026); Prüfvorlage abgenommen (M-F1); iPad-Test bestanden (QS-F1) |

### Aufträge der weiteren Lehrkräfte (16.12.2026, MB-0 bis MB-5)
Auftrag: `DECISIONS.md` M-E10; Spezifikation: `MISSIONEN_ZAHLENHEIM.md` Abschnitt 5. Alle Rezepte waren `offered: false` bis zur Freigabe; seit M-F5 (16.12.2026) sind alle fünf freigeschaltet.

| ID | Aufgabe | Status |
|---|---|---|
| MB-0 | Spezifikation; Prüfvorlage für beliebige Pools mit Abbildungen | **erledigt**, gemergt (#48) |
| MB-1 | Herr Ziffer, `herr-ziffer-s1` | **erledigt**, gemergt (#49); freigeschaltet (M-F5) |
| MB-2 | Frau Maß, Q15 (Literzeichen), `frau-mass-s1` | **erledigt**, gemergt (#50); freigeschaltet (M-F5) |
| MB-3 | Frau Kubik, `frau-kubik-s1` | **erledigt**, gemergt (#51); freigeschaltet (M-F5) |
| MB-4 | Herr Komma, Q11, Q12, Q13 (Niveau 1), `herr-komma-s1` | **erledigt**, gemergt (#52); freigeschaltet (M-F5) |
| MB-5 | Herr Unbekannt, Q07 (Niveau 1), Q08 (Stufe 1), `herr-unbekannt-s1` | **erledigt**, gemergt (#53); freigeschaltet (M-F5) |

### Generatorfamilien Herr Winkel und Frau Zufall (16.12.2026, ZW-0 bis ZW-3)
Auftrag: `DECISIONS.md` ZW-A1, Z-E1; Spezifikation: `GENERATOREN_WINKEL_ZUFALL.md`.

| ID | Aufgabe | Status |
|---|---|---|
| ZW-0 | Abbildungsarten Diagramm, Kreisdiagramm, Baumdiagramm, Geometrieskizze | **erledigt** (#79) |
| ZW-1 | Frau Zufall: M05-DAT-01 bis 04, M05-KOM-01, `frau-zufall-s1` | **erledigt** (#79) |
| ZW-2 | Herr Winkel Jgst. 5: M05-FIG-01 bis 04, M05-WIN-01/02, M05-KOS-01 | **erledigt** (#79) |
| ZW-3 | Herr Winkel Jgst. 6: M06-SYM-01/02, M06-KON-01, `herr-winkel-s1` | **erledigt** (#79) |
| ZW-F | `offered: true` nach Abnahme von Prüfvorlage und Dialogtext | **erledigt** (ZW-F1, #79) |

## Lebendige Spielwelt Zahlenheim (16.12.2026, LW-0 bis LW-4)
Auftrag: `DECISIONS.md` L-E0; Spezifikation: `LEBENDIGE_WELT.md`. Gesonderter Auftrag nach D25; die Roadmap bleibt pausiert.

| ID | Aufgabe | Status |
|---|---|---|
| LW-0 | Spezifikation, offene Entscheidungen L-E1 bis L-E9 | **erledigt**, gemergt (#55); L-E1 bis L-E9 entschieden (L-E15, #68) |
| LW-1 | Automatischer Verkehr (Z15, Z17–Z20, Z21) | **erledigt**, gemergt (#55, L-E10); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1); Geschwindigkeiten vorläufig (L-E2) |
| LW-2 | Ampeln (Z16) | **erledigt**, gemergt (#56, L-E10); Ampeln bestätigt (L-E15); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |
| LW-3 | Fußgänger ohne Dialoge (Z23–Z25, Z28, Z29) | **erledigt**, gemergt (#57) ohne Codex-Review (L-E10, QS-E1); L-E4, L-E5, L-E9 entschieden (L-E15); iPad-Test bestanden (QS-F1) |
| LW-4 | Kleinanimationen (Z56) | geplant |
| LW-5 | Fußballspiel, Trainingsfeld entfernt (L-E11) | **erledigt**, gemergt (#64); abgenommen (L-E13); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |
| LW-6 | Alle NPCs ansprechbar (L-E11, L-E13) | **erledigt**, gemergt (#66); Fußgänger und Fußballer ansprechbar; iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |
| LW-7 | Wochenmarkt: Verkäufer mit Aufträgen, Marktbesucher (L-E11, L-E12, L-E14) | **erledigt**, gemergt (#67); Aufträge freigeschaltet (L-F1); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |

## Optik Zahlenheim (16.12.2026, O-1 bis O-5)
Auftrag: `DECISIONS.md` O-E0; Spezifikation: `OPTIK_ZAHLENHEIM.md`. Gesonderter Auftrag nach D25; die Roadmap bleibt pausiert.

| ID | Aufgabe | Status |
|---|---|---|
| O-1 | Laufzeit-Pixel-Art: Boden, Dächer, Wasser, Gebäudeschatten (O-E1) | **erledigt**, gemergt (#58, O-F2); gestalterisch abgenommen (O-F1); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |
| O-2 | Bäume, Sträucher, Hecken, Laternen, Bänke, Blumenkübel, Schilder | **erledigt**, gemergt (#59, O-F2); gestalterisch abgenommen (O-F1); kein Codex-Review (QS-E1) |
| O-3 | Pixel-Sprites der sechs übrigen Lehrkräfte | **erledigt**, gemergt (#60, O-F2); gestalterisch abgenommen (O-F1); kein Codex-Review (QS-E1) |
| O-4 | HUD und Dialog-UI, Titel „Zahlenheim“ (O-E3) | **erledigt**, gemergt (#61, O-F2); gestalterisch abgenommen (O-F1); kein Codex-Review (QS-E1) |
| O-5 | Porträts der sieben übrigen Lehrkräfte | **erledigt**: Prompts gemergt (#62), Porträts vom Game Director geliefert, eingebunden und abgenommen (O-F3), gemergt (#63); kein Codex-Review (QS-E1) |

## Optik glatter und moderner (16.12.2026, OV-1 bis OV-3)
Auftrag: `DECISIONS.md` OV-E0; Spezifikation: `OPTIK_ZAHLENHEIM.md` Abschnitt 7. Stilrichtung OV-E1: Vorschlag A (delegiert, 16.12.2026).

| ID | Aufgabe | Status |
|---|---|---|
| OV-1 | Straßen sauber: Mittellinien enden vor Kreuzungen, Kreuzungsflächen vollständig asphaltiert, Gehweglücken an Knicken, Einmündungen und Sackgassen geschlossen (alle Stile) | **umgesetzt**, Draft-PR |
| OV-2 | Figuren im glatten Stil: Spielfigur, Fußgänger, Fußballer, acht Lehrkräfte; Schrägansicht, vier Richtungen | **umgesetzt**, Draft-PR; gestalterische Abnahme offen |
| OV-3 | Chunk-Darstellung im glatten Stil (Böden, Dächer, weiche Schatten, Bäume, Marktstände, Poller, Schilder), doppelte Auflösung | **umgesetzt**, Draft-PR; gestalterische Abnahme und iPad-Messung offen |

## Betretbare Gebäude Zahlenheim (16.12.2026, GB-0 bis GB-4)
Auftrag: `DECISIONS.md` G-E0; Spezifikation: `GEBAEUDE_INNENRAEUME.md`. Gesonderter Auftrag nach D25; die Roadmap bleibt pausiert.

| ID | Aufgabe | Status |
|---|---|---|
| GB-0 | Spezifikation, Entscheidungen G-E0 bis G-E5 | **erledigt**, gemergt (#65, G-F2) |
| GB-1 | Türen, Betreten/Verlassen, begehbare Innenräume (17 Gebäude) | **erledigt**, gemergt (#65, G-F2); iPad-Test bestanden (QS-F1); kein Codex-Review (QS-E1) |
| GB-2 | Aufgaben-NPCs (Anbieterart `npc`) | **erledigt**, gemergt (#65); Namen und Begrüßungen abgenommen (G-F1) |
| GB-3 | Aufträge je NPC aus vorhandenen Familien, ohne Stern | **erledigt**, gemergt (#65); Texte abgenommen (G-F1, G-F2) |
| GB-4 | Freischaltung nach Abnahme | **erledigt** (G-F1, G-F2); iPad-Test bestanden (QS-F1) |
