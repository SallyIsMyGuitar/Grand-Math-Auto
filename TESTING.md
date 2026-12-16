# Teststrategie und Qualitätsstandards
Status: Testplan. Die Abschnitte zu den Phasen und Teilaufgaben beschreiben den historischen Prüfstand zum jeweiligen Zeitpunkt; dementsprechend sind auch einige Zeitaussagen (z. B. „steht aus“) historisch zu lesen. Früherer Stand (07.12.2026, vom Game Director bestätigt; historisch): P2.1 und P2.2.1 bis P2.2.6 sind abgeschlossen, gemergt (PR #4 bis PR #10) und deployed (DECISIONS.md D24); O14 und die amtlichen PDF-Sichtprüfungen bleiben offen.

> **Stand 09.12.2026 (D25, D26, D27):** Verbindliches Zielkonzept ist `GDD.md`; die Roadmap ist pausiert. `main` @ `8e80c92` (CI erfolgreich, [Lauf 48419505680](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48419505680)). Die künftigen fachlichen Akzeptanzkriterien für mathematische Aufgaben (AK1–AK8) stehen in `REQUIREMENTS.md`; sie ergänzen das Fachreview, ändern aber keine bestehenden Tests und keine CI-Pflichtjobs. P2.3 ist technisch freigegeben (Nachreview 6228945233 zu PR #17, DECISIONS.md D26), gemergt und deployed; fachliche Abnahme und physischer iPad-Test von P2.3 stehen aus. Zuletzt veröffentlicht ist `751052c` ([Pages-Lauf 48339398961](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48339398961), 09.12.2026, `0.9.0-prototype`); `main` weicht davon nur in der Dokumentation (D27) ab.
>
> **Geltung dieses Dokuments:** Die Abschnitte „Akzeptanz“ und „Definition of Done“, das Fachreview und die CI-Pflichtjobs gelten unverändert weiter (AGENTS.md, Abschnitt „Modellauswahl“), mit Ausnahme der unten genannten Speicherfehlermeldung. Die Liste „Ebenen“ stammt aus der Konzeptbaseline vom 02.12.2026: **Historisch** sind dort „Profilwechsel“ (N23), die Speicherprüfung im Browser und die „Sichtbare Fehlermeldung bei Speicherproblemen“ (automatische Browserspeicherung, abgelöst durch N21). „Stadtwechsel“ entspricht im Zielkonzept dem Weltenwechsel (N22), „Export/Import“ dem Spielstandscode (N86); Umgang mit ungesichertem Fortschritt ist offen (K-E). Konkrete Testfälle für das Zielkonzept werden erst mit der neuen Roadmap festgelegt. Die Abschnitte zu Phasen und Teilaufgaben sind historische Prüfnachweise und bleiben unverändert.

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

## Phase 1 – Testlauf technischer Prototyp (03.12.2026, Stand vor dem Review; historisch)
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

## Phase 1.1 – Teststrategie nach dem Review

### Builds und Browser-Projekte (bitte nicht vermischen)
| Variante | Befehl / Projekt | Inhalt | Wofür |
|---|---|---|---|
| **Regulärer Produktions-Build** | `npm run build` → `dist/` | keine Testschnittstelle (`window.__gma` fehlt, auch mit `?e2e`) | wird veröffentlicht; `tests/e2e/prod.spec.ts`, `scripts/verify-prod-build.mjs` |
| **Instrumentierter E2E-Build** | `npm run build:e2e` → `dist-e2e/` | `window.__gma` (Snapshot, Teleport, Neustart) | alle Spiel-Tests; **nie veröffentlichen** |
| Chromium, reguläres Rendering | Projekte `chromium-desktop`, `chromium-ipad-landscape` | WebGL, soweit die Umgebung es bereitstellt (Renderer wird im Test ausgewiesen) | Spiel-Tests |
| Chromium, **Canvas-Fallback** | Projekt `chromium-canvas-fallback` | WebGL per Startparameter abgeschaltet; Phaser rendert auf Canvas | **kein WebGL-Test**; zeigt, dass der Fallback funktioniert |
| WebKit (Safari-Engine) | Projekt `webkit-ipad-landscape` (`GMA_WEBKIT=1`) | nur `cross/`, `touch/`, `prod.spec.ts` | Engine-Kompatibilität; **kein** echtes Safari/iPad |
| Touch-Emulation | `chromium-ipad-landscape` (+ WebKit) | `hasTouch`, 1180×820; CDP-Touch nur Chromium | Layout, Tippen, Mehrfinger-Logik |
| Physisches iPad | – | – | **manuell**, siehe Checkliste; durch nichts oben ersetzbar |

Testordner: `tests/e2e/cross/` (browserübergreifend: Start, Layout, Menü, Fokus, Tastatur, Reset, Lebenszyklus), `tests/e2e/touch/` (Tippen/Layout auf Touchprojekten, browserübergreifend), `tests/e2e/chromium/` (Fahrphysik, **CDP**-Mehrfingertouch – nur Chromium), `tests/e2e/prod.spec.ts` (regulärer Build). Die Zuordnung erfolgt in `playwright.config.ts` per `testMatch`; es werden keine Tests übersprungen, um Läufe „grün“ zu machen.

### Zeitbasis der E2E-Tests
Die Simulation holt bei langen Frames bewusst höchstens 0,1 s nach. Tests warten deshalb auf **Spielzeit** (`simWait`: ausgeführte 1/60-s-Schritte aus `snapshot().simSteps`), nicht auf Echtzeit; Timeouts (Echtzeit) sind großzügig. Gehaltene Tasten/Finger werden von den Fixtures `keys`/`touch` auch nach Fehlern losgelassen. Der Fixed-Step-/Kappungs-/Flankenkonsum-Nachweis ist deterministisch als Unit-Test (`tests/unit/loop.test.ts`) umgesetzt.

### Was nur auf einem echten iPad prüfbar ist (Mehrfinger/Systemebene)
Die CDP-Touch-Tests erzeugen echte Pointer-Events in Chromium, aber **keine** iPadOS-Systemgesten. Nicht emulierbar: Vier-/Fünf-Finger-Gesten, Kanten-Wischen, Stage Manager/Split View, Palm Rejection/Pencil, Bildschirmtastatur, Safari-Overlays und Safe Areas, App-Wechsel/Sperren (tatsächliches `pointercancel`/`blur`/`visibilitychange` durch das System), Leistung/Bildrate/Thermik. Siehe iPad-Checkliste unten.

### Pages und Deployment-Einstellungen (manuell durch den Game Director)
Der Workflow `pages.yml` erzwingt per Code: manuell ausgelöst, Ref = `refs/heads/main`, CI-Push-Lauf mit allen Pflicht-Jobs für **exakt denselben Commit** (`scripts/ci-gate.mjs`), Build nur regulär, Upload nur `dist/`. Das Repository selbst konnte von dieser Umgebung weder geändert noch geprüft werden. Folgende Einstellungen sind **manuell vorzunehmen und nicht verifiziert**:
1. **Settings → Pages → Build and deployment → Source: „GitHub Actions“.**
2. **Settings → Environments → `github-pages`:** *Deployment branches and tags* = „Selected branches and tags“ → nur `main` (verhindert Deployments ungeprüfter Entwicklungsbranches zusätzlich auf Plattformebene); *Required reviewers* = Game Director (Freigabeklick vor jedem Deployment); „Allow administrators to bypass“ nach Bedarf ausschalten.
3. **Settings → Branches → Branch protection / Ruleset für `main`:** Pull-Request erforderlich; erforderliche Statusprüfungen (Stand vor der CI/CD-Optimierung; seit CI-03 nur noch `CI-Ergebnis`, siehe Abschnitt „CI/CD-Optimierung“ unten; ursprünglich exakt die Job-Namen aus `ci.yml`, identisch zu `REQUIRED_JOBS`): `Typprüfung, Unit-Tests, Build`, `Abhängigkeiten (npm audit)`, `Browser-Tests (Playwright, Chromium)`, `Browser-Tests (Playwright, Chromium Canvas-Fallback)`, `Browser-Tests (Playwright, WebKit)`; Force-Push und Löschen verbieten. (Die Namen müssen den `name:`-Werten in `ci.yml` und `REQUIRED_JOBS` in `scripts/ci-gate.mjs` entsprechen.)
4. **Settings → Actions → General → Workflow permissions:** „Read repository contents“ als Standard (die Workflows fordern Zusatzrechte jobweise an).
5. **Actions auf Commit-SHA gepinnt (DECISIONS.md T114).** Dependabot für `github-actions` ist in `.github/dependabot.yml` eingerichtet (wöchentlich montags, Zeitzone Europe/Berlin, höchstens fünf offene Update-PRs). **Kein Auto-Merge und keine automatische Freigabe** – weder in der Konfiguration noch als Repository-Einstellung aktivieren. Versionsstand und Quellen: Abschnitt „GitHub Actions – Versionsstand (P2.2.6)“.
6. Nach der ersten Ausführung auf GitHub: Gate-Job und die neuen Jobs `e2e-canvas`, `e2e-webkit`, `audit` einmal grün beobachten. **Bis dahin gilt der Workflow als nur statisch geprüft** (YAML-Syntax, Struktur-Tests in `tests/unit/ci-gate.test.ts`, Gate-Logik mit Testdaten); er wurde nicht auf GitHub ausgeführt.

### CI/CD-Optimierung: Änderungsklassifizierung, CI-Ergebnis, Concurrency (10.12.2026, CI-01 bis CI-12, Korrekturen B01–B04)
Entscheidungen: DECISIONS.md, Abschnitte „CI/CD-Optimierung“ und „Review-Korrekturen B01–B04“. **Zustand des Notschalters:** Im Bootstrap (PR #25, `main` @ `3288e0f`) stand er auf `'false'`. **Aktueller Stand:** Der Aktivierungs-PR #27 (Branch `ci/activate-docs-fast-path`, finaler HEAD `ada4f6b`, Lauf 48640670978) ist gemergt (Merge-Commit `ae7cfb5`, vollständiger `main`-Lauf 48643742659); auf `main` steht `GMA_CI_DOCS_FAST: 'true'`, der Schnellpfad ist aktiv. Die CI/CD-Optimierung ist am 11.12.2026 betrieblich freigegeben (Codex: APPROVED WITH LIMITATIONS; veröffentlichter Stand `main` @ `2c7bfce`). *Historisch:* Bis zum Merge galt für PR #27 selbst die vollständige technische Prüfung (der Klassifikator wird aus der Basisrevision geladen, der PR änderte `.github/**` und war daher ohnehin Kategorie B). Ablauf von `ci.yml`:

1. `classify` („Änderungsklassifizierung“) läuft immer. Bei `pull_request` wird der Merge-Commit mit `fetch-depth: 2` ausgecheckt und `scripts/ci-classify.mjs` aus **`HEAD^1`** (Basisrevision) gelesen und ausgeführt (PR-Nummer und PR-Head-SHA nur über `env`). `mode=docs` ist nur zulässig, wenn alle Metadaten vollständig, gültig und widerspruchsfrei sind (Ereignis, Notschalter exakt `'true'`, PR-Nummer, `GITHUB_REF == refs/pull/<Nummer>/merge`, `GITHUB_SHA`, PR-Head-SHA, `HEAD == GITHUB_SHA`, genau zwei Eltern, zweiter Elternteil = PR-Head, Basisrevision vorhanden) **und** `git diff --raw -z --no-abbrev --no-renames <Basis> HEAD` ausschließlich Kategorie A enthält (Wurzelverzeichnis, `*.md`, nur A/M/D in den drei zulässigen Modus-/Objekt-ID-Kombinationen, vollständige IDs nach Git-Objektformat). Bei Push auf `main` wird unmittelbar `mode=full` gesetzt (genehmigte Abweichung vom Konzept: keine informative Klassifizierung auf `main`); bei jeder Unsicherheit ebenfalls `full`.
2. Die fünf technischen Jobs (`checks`, `audit`, `e2e-shard`/`e2e`, `e2e-canvas`, `e2e-webkit`) laufen nur bei `mode != 'docs'`; die Browser-Jobs zusätzlich nur nach erfolgreichem `checks`.
3. `result` („CI-Ergebnis“, `scripts/ci-result.mjs`) läuft immer und ist nur grün bei `docs` + alle technischen Jobs `skipped` (nur `pull_request`, Klassifizierung `success`) oder sonst alle technischen Jobs `success`. Die Job-Zusammenfassung weist Dokumentations-PRs ausdrücklich als „technische Prüfungen nicht ausgeführt“ aus.
4. Concurrency: `ci-pr-<Nummer>` (mit Abbruch) für PRs, `ci-push-<SHA>` (ohne Abbruch) für `main`; `pages` unverändert.
5. Deployment-Gate: `REQUIRED_JOBS` enthält zusätzlich `CI-Ergebnis` (sechs Pflicht-Jobs); Logik unverändert.

**Automatisierte Nachweise:**
- `tests/unit/ci-classify.test.ts`: Klassifizierung (Doku, mehrere Dateien, technisch, gemischt, CI/CD und Klassifizierung selbst, unbekannte Pfade, Löschen/Umbenennen, Dateimodi), B02-Metadatenmatrix (jede Metadatengröße fehlt/leer/ungültig/widersprüchlich → `full`), B03-Parser (nur vollständige IDs exakter Länge; abgekürzte, zu lange, gemischte, ungültige IDs, fehlende Felder, Abschneidungen, NUL-Fehler, unbekannte Status, Null-ID-Regeln je A/M/D), Ergebnisjob (Matrix je Job und Modus), Schutztest gegen technische Nutzung von Root-Markdown.
- `tests/unit/ci-classify-git.test.ts`: **reale Git-Tests** mit temporären Repositories, echten `--no-ff`-Merge-Commits und echten Raw-Diffs, je SHA-1 und SHA-256 (sofern das installierte Git beides unterstützt; sonst werden die Fälle übersprungen und das ist im Testbericht sichtbar). Der Schnellpfad ist dort nur im Testprozess aktiviert, nie im Workflow.
- `tests/unit/ci-gate.test.ts`: alle bisherigen Gate-Regressionstests (jetzt sechs Pflicht-Jobs) und statische Strukturtests von `ci.yml` (kein Path-Filter, Concurrency, `if`-Bedingungen, Ergebnisjob, Rechte, **Notschalter `'true'` genau einmal** (seit dem Aktivierungs-PR), abweichende Schalterwerte erzwingen mit dem echten Klassifikator `full`, Push-Lauf setzt `full`, Metadaten nur über `env`, `pages.yml` ohne `CI-Ergebnis`).

**Plattformannahmen V1–V7** (DECISIONS.md): vom Codex-Review gegen die offizielle GitHub-Dokumentation verifiziert und übernommen (Einzelnachweise im Review; hier nicht einsehbar). *Historischer Stand vor den Integrationsläufen:* Nachgewiesen war nur der vollständige Pfad bei deaktiviertem Schnellpfad bzw. fehlendem Klassifikator in der Basisrevision (Bootstrap-Lauf 48559397674 zu HEAD `657f148`, `main`-Lauf 48620506795 zu `3288e0f`). **Endstand der Integrationsprüfung (10./11.12.2026, Details im Abschnitt „Ergebnisse der kontrollierten GitHub-Integrationstests“):** IT-01 bis IT-05 bestanden und unabhängig bestätigt; IT-06, IT-07a, IT-07c und IT-08a bestanden; IT-07b: Ersetzung des wartenden Laufs belegt, Auslöser des Abbruchs von D nicht eindeutig; **IT-08b (Isolation PR-CI gegenüber Pages) offen**.

**Kontrollierte GitHub-Integrationstests nach Aktivierung** (Planungstabelle mit den ursprünglichen Erwartungen; die tatsächlichen Ergebnisse stehen im folgenden Abschnitt „Ergebnisse der kontrollierten GitHub-Integrationstests“, in dieser Tabelle als „Ausstehend“ bezeichnete Punkte sind dort fortgeschrieben; nur teilweise automatisierbar):

| Szenario | Erwartetes Verhalten | Nachweisart | Einschränkung |
|---|---|---|---|
| Reiner Dokumentations-PR | `mode=docs`, technische Jobs `skipped`, `CI-Ergebnis` grün mit Hinweis „nicht technisch geprüft“ | Lauf und Job-Zusammenfassung | nur Wurzel-`*.md` |
| Gemischter PR | `mode=full`, alle technischen Jobs laufen | Lauf | – |
| Technischer PR **bei aktiviertem Schnellpfad** | `mode=full`, alle technischen Jobs laufen. **Ausstehend:** Der Bootstrap belegt nur die vollständige Ausführung bei deaktiviertem Schnellpfad bzw. fehlendem Klassifikator in der Basisrevision (Lauf 48559397674 zu HEAD `657f148`), nicht die Klassifizierungsentscheidungen bei aktiviertem Schnellpfad | Lauf und Job-Zusammenfassung (nach Merge und Freigabe) | muss separat nachgewiesen werden |
| Schnelle Pushes auf denselben PR | älterer Lauf `cancelled` bzw. verdrängt; der **neueste** Lauf wird nach seinem tatsächlichen Modus bewertet: reine Dokumentation → `docs`, technisch relevante oder gemischte Änderung → `full`. Ein neuerer Lauf muss nicht zwingend vollständig sein, wenn er tatsächlich nur Dokumentationsänderungen enthält. Required Check bezieht sich auf den neuesten Head | Lauf-Liste | Zeitverhalten nicht deterministisch |
| Zeitgleicher unabhängiger PR | kein gegenseitiger Abbruch (Gruppe je PR-Nummer) | zwei Läufe | benötigt zweiten Test-PR |
| Ersetzung eines wartenden Laufs | Gruppe hält höchstens einen wartenden Lauf; bei PRs ersetzt der neuere den wartenden | Lauf-Liste | abhängig von Runner-Auslastung |
| Spät gestarteter Re-Run eines älteren PR-Commits | **Ausstehend, getrennt zu prüfen:** (a) verdrängt der Re-Run einen **laufenden** neueren Lauf derselben PR-Gruppe `ci-pr-<Nummer>`? (b) verdrängt er einen **wartenden** neueren Lauf? (c) welche tatsächlichen Abschlusszustände (`success`, `failure`, `cancelled`, `skipped`) entstehen? (d) bleibt der erforderliche Statuscheck `CI-Ergebnis` eindeutig dem jeweils relevanten SHA zugeordnet? Concurrency-Verhalten (a–c) und SHA-Zuordnung des Required Checks (d) sind getrennte Prüfaspekte; eine chronologische Ausführungsreihenfolge wird von GitHub **nicht** grundsätzlich garantiert und nicht vorausgesetzt. Der Re-Run darf zudem nicht als Prüfnachweis für `main` dienen | Lauf und Check-Liste | Plattformsemantik vor dem Test mit Codex abstimmen |
| Isolation gegenüber `main`-CI und Pages | PR-Läufe brechen weder `ci-push-<SHA>` noch `pages` ab | gleichzeitige Läufe | benötigt Test-Zeitfenster |

**Reviewstand PR #27 (historischer Stand zu HEAD `dde45b0`; später APPROVED für den finalen HEAD `ada4f6b`, siehe AK-CI-7):** Das unabhängige Codex-Review (HEAD `dde45b0`) bestätigte Implementierung, Sicherheitsinvarianten und Tests; offen waren ausschließlich Dokumentationsbefunde (P3), die in diesem Korrekturcommit behoben sind. Das fokussierte Nachreview steht aus. Eine technische Gesamtabnahme wird nicht behauptet.

**Verifikation des Rulesets vor der Aktivierung (10.12.2026, per GitHub-API, lesend):** `GET repos/SallyIsMyGuitar/Grand-Math-Auto/rulesets/28647805` ergab: Name „Protect main“, `enforcement: active`, Ziel `branch`, `conditions.ref_name.include: ["~DEFAULT_BRANCH"]` (kein Ausschluss), `bypass_actors: []`, `current_user_can_bypass: never`, zuletzt geändert 2026-12-10T19:27:39Z. Regeln genau vier: `deletion`, `non_fast_forward`, `pull_request` (0 Pflichtreviews, Merge-Methoden merge/squash/rebase; übrige Parameter `false`/leer; ein Vorher-Nachher-Vergleich ist mit den vorhandenen Rechten nicht möglich), `required_status_checks` mit `strict_required_status_checks_policy: true` und **genau einem** Check `{"context":"CI-Ergebnis","integration_id":15368}`. `GET repos/.../rulesets` listet nur dieses eine Ruleset; klassischer Branchschutz für `main` existiert nicht (404). **App-ID 15368:** `GET apps/github-actions` ist in dieser Sitzung gesperrt (HTTP 403); belastbar belegt ist die ID durch die Check-Run-Metadaten des Checks `CI-Ergebnis` am `main`-Commit `3288e0f3dfcf14bedd9d9a3806f2d08c9806e1b2` (`app.id` 15368, `app.slug` `github-actions`). `main`-CI-Lauf [48620506795](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48620506795): `push`, `main`, exakt `3288e0f`, `completed`/`success`, alle zehn Jobs `success` (einschließlich „Änderungsklassifizierung“ und „CI-Ergebnis“). Notschalter in `main` vor der Aktivierung: `GMA_CI_DOCS_FAST: 'false'`. Nicht prüfbar mit den vorhandenen Rechten und nicht behauptet: Ruleset-Änderungshistorie.

### Ergebnisse der kontrollierten GitHub-Integrationstests (AK-CI-3, 10./11.12.2026; abgeschlossen mit Codex-Urteil APPROVED WITH LIMITATIONS)
**Verbindlicher Endstand (11.12.2026):** Unabhängige technische Gesamtabnahme durch Codex: **APPROVED WITH LIMITATIONS**. Der Game Director hat die verbleibenden Nachweisgrenzen ausdrücklich akzeptiert und die **betriebliche Freigabe** der CI/CD-Optimierung erteilt. Das bedeutet **nicht**, dass alle ursprünglichen Abnahmekriterien vollständig erfüllt sind (AK-CI-3 und AK-CI-4 nur teilweise; IT-08b offen). Weitere Integrationstestversuche und weitere CI/CD-Optimierungen sind in diesem Arbeitsstrang nicht vorgesehen. Alle Zeiten UTC.

| Test | Endstand |
|---|---|
| IT-01 bis IT-05 | bestanden, unabhängig bestätigt |
| IT-06 | bestanden (pending-Zustand und nachfolgende Ersetzung von B belastbar belegt) |
| IT-07a | bestanden (die globale Beweissicherung kompensiert den Argumentfehler des Probe-Skripts) |
| IT-07b | Ersetzung des wartenden Laufs E belastbar belegt; der unmittelbare Auslöser des Abbruchs von D ist nicht eindeutig zwischen E-Push und älterem Rerun unterscheidbar |
| IT-07c | bestanden für die Wiederherstellung des Pflichtchecks; der Wechsel `blocked` → `clean` wurde bei konstantem HEAD, konstanter Basis und konstantem Draft-Status beobachtet (Snapshot `blocked` 07:58:53.268, Check-Abschluss 07:58:55, Snapshot `clean` 07:58:56.763); der Pflichtcheck ist nicht als alleinige Ursache des allgemeinen Merge-Status isoliert |
| IT-08a | bestanden (beide vollständigen Workflows erfolgreich; 22 Jobpaare mit positiver Überlappungsdauer, davon 14 tatsächlich prüfende Jobpaare ohne Klassifizierung, Sammeljob und Ergebnisjob) |
| IT-08b | **offen** (keine Jobüberlappung erreicht; keine Wiederholung; wird nicht rückwirkend als bestanden gewertet) |

**Nachweisarten:** (a) *statisch geprüft* (Workflow- und Skripttests); (b) *dokumentierte Plattformsemantik* (GitHub-Dokumentation, V1–V7); (c) *tatsächlich beobachtet und aus archivierten API-Daten (Läufe, Versuche, Jobs, Check-Runs mit Systemzeitstempeln) belegt*; (d) *Schlussfolgerung aus der verifizierten Ruleset-Konfiguration*; (e) *Probe-Protokolle mit eigenem Zeitstempel (zeitgestempelte Beweissicherung der Abschlussrunde)*. Die Rohdaten der Abschlussrunde liegen in einem Nachweisarchiv außerhalb des Repositorys (ZIP mit Übersicht Szenario → Datei, ohne Zugangstokens); sie sind nicht ins Repository committet.

#### Erste Integrationsrunde (10.12.2026, PR #28 und #29; Stand nach dem Review von PR #30)
Durchgeführt auf `main` @ `ae7cfb5b0c4034b1c7087c5841e7c75188018fc1` (Schnellpfad aktiv; main-Lauf [48643742659](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48643742659), zehn von zehn Jobs erfolgreich, `CI-Ergebnis` von GitHub Actions, App-ID 15368). Temporäre Draft-PRs **#28 (Branch `ci-it/pr-a`) und #29 (Branch `ci-it/pr-b`)** mit ausschließlich `CI-INTEGRATIONSTEST-TEMP.md` (Wurzel-Markdown) und `docs/ci-it/*.txt` (technisch relevant); beide PRs geschlossen, nicht gemergt. Für IT-06 und IT-07 war in dieser Runde nur ein Teil belegt (*historischer Stand*, durch die Abschlussrunde überholt; die Einzelaussagen unten bleiben als Beobachtung gültig).

| ID | Nachweis (SHAs, Läufe, Zeiten) | Ergebnis (erste Runde) |
|---|---|---|
| IT-01 | PR #28, A1 `0428ae8ed154229b182b76e6b6f47b04e89eaa64` (nur Wurzel-`*.md`); Lauf [48650236221](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650236221) Versuch 1: Modus `docs`, Klassifizierung success, fünf technische Jobs `skipped`, `CI-Ergebnis` success mit Hinweis „Nur Dokumentation – technische Prüfungen wurden nicht ausgeführt. Dieser PR gilt nicht als technisch geprüft.“ | **bestanden, unabhängig bestätigt** |
| IT-02 | PR #28, A7 `324ce89319000f28133bb517b1748786b0cc4362` (Wurzel-`*.md` + `docs/ci-it/pr-a.txt`); Lauf [48650700638](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650700638): Modus `full`; Versuch 1 `failure` (apt-Fehler im WebKit-Setup, F1), Versuch 2 (nur fehlgeschlagene Jobs) `success` | **bestanden, unabhängig bestätigt** (mit Wiederholung) |
| IT-03 | PR #29, B1 `169b289c8ff7ab2113a9a11eda92a3113032a2c6` (nur `docs/ci-it/pr-b.txt`); Lauf [48650503585](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650503585): Modus `full`; Versuch 1 `failure` (apt-Fehler Chromium Teil 1/3, F1), Versuch 2 `success` | **bestanden, unabhängig bestätigt** (mit Wiederholung) |
| IT-04 | PR #28: A2 `90ff309…`, A3 `3caa20d…` und A4 `e8556fa4f34dbb9dae614ff80f4678bb176c98be` im Abstand von etwa 2 s (versehentlich nur Markdown): nur für A4 existiert ein Lauf ([48650483540](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650483540), `docs`, success); für A2/A3 keine Läufe (F2). Danach gemischte Pushes A5 `46e9c6d…`, A6 `73b79f6…`, A7: A5 [48650607612](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650607612) und A6 [48650657853](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650657853) `cancelled`, A7 nach tatsächlichem Modus `full` ausgeführt; auf den abgebrochenen SHAs steht `CI-Ergebnis` `failure` | **bestanden, unabhängig bestätigt** |
| IT-05 | PR #28 und PR #29 liefen zeitgleich; Lauf [48650503585](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650503585) (PR #29) wurde durch Pushes, Abbrüche und Reruns in PR #28 nicht abgebrochen und umgekehrt | **bestanden, unabhängig bestätigt** |
| IT-06 | A6-Lauf [48650657853](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650657853): Klassifizierungsjob ab 21:23:00, `cancelled` um 21:23:12. A7-Lauf 48650700638: Klassifizierungsjob ab 21:23:15, vollständige Ausführung im Modus `full`; **A7 wurde nicht durch A6 ersetzt**. A9 `6ba72548e5d26973f455f0b2b7fa5f3e17d39f3c`, [48657271959/1](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48657271959/attempts/1): angelegt 21:58:23, `cancelled` 21:58:30 ohne Jobs und ohne Check-Run; ein konkreter `pending`-Zustand und die auslösende Anforderung waren nicht archiviert | damals teilweise belegt; **durch die Abschlussrunde ergänzt** |
| IT-07 | Reruns des älteren A1-Laufs [48650236221](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48650236221) (A1 `0428ae8`): **A8** `9fb71dc830517ed5d9c9733a63f5cbddd39544f0`, [48656876606/1](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48656876606/attempts/1): technische Jobs ab 21:56:20; A1-Versuch 2 angefordert 21:56:22; A8 `cancelled` 21:56:37; Klassifizierungsjob des A1-Reruns ab 21:56:40; `CI-Ergebnis` auf A8 `failure`. **A9/A8-Versuch 2:** A8-Versuch 2 ab 21:57:51; A9-Versuch 1 angelegt 21:58:23; A1-Versuch 3 angefordert 21:58:27; A9-Versuch 1 `cancelled` 21:58:30 ohne Jobs; A8-Versuch 2 `cancelled` 21:58:51 mit `CI-Ergebnis` `failure`. Die grünen A1-Ergebnisse (Versuche 2 und 3, Modus `docs`) blieben an `0428ae8` gebunden; A9: aus Versuch 1 kein Check, Versuch 2 (apt-Fehler, F1) roter Check, Versuch 3 grüner Check auf `6ba7254` (22:26:50) | damals teilweise belegt; **durch die Abschlussrunde ergänzt** |

*Evidenzgrenze der ersten Runde:* Der konkrete `pending`-Zustand und die jeweils unmittelbar auslösende Anforderung sind aus den archivierten Daten dieser Runde nicht direkt ablesbar; ein historischer PR-Status `blocked` und ein Wechsel `blocked` → `clean` sind für diese Runde nicht belegt.

#### Abschlussrunde (11.12.2026, PR #31 und #32; zeitgestempelte Beweissicherung)
Vorprüfung vor Beginn: `main` @ `ae7cfb5`, PR #30 auf dem von Codex freigegebenen HEAD `88d9c7f3ca11dd6317d83c61228355707bf3d7f6` (Draft, Dokumentations-CI-Lauf [48735256548](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48735256548) success), Ruleset „Protect main“ (28647805) unverändert verifiziert (ausschließlich `CI-Ergebnis`, Integration 15368, Strict-Modus, keine Bypass-Akteure). Temporäre Draft-PRs (laut GitHub-Diff verifiziert): **#31** (Branch `ci-it-final/concurrency`, Basis `ae7cfb5`): Der Ausgangs-HEAD C0 `03da6c1f9b97e592fec002819f9acb2f1b4f7973` ändert ausschließlich die Wurzel-Markdown-Datei `CI-INTEGRATIONSTEST-FINAL-TEMP.md`; der zugehörige Lauf 48737770969 (Attempt 1) bestimmte daher den Modus `docs` (Klassifizierung und `CI-Ergebnis` success; fünf technische Pflichtjobs sowie ein zusätzlicher Chromium-Matrix-Job-Eintrag `skipped`, insgesamt sechs übersprungene Job-Einträge). Jeder der folgenden Commits A bis E ändert ausschließlich `docs/ci-it/final-concurrency.txt`; der **Gesamtdiff des PRs gegenüber der Basis** umfasst beide Dateien und ist damit technisch relevant (Modus `full` für die Läufe zu A bis E, soweit Jobs ausgeführt wurden). **#32** (Branch `ci-it-final/isolation`, Basis `ae7cfb5`): ausschließlich `docs/ci-it/final-isolation.txt` (I1 und I2 je einzeln und im Gesamtdiff; Modus `full`). Beide PRs geschlossen, **nicht gemergt**. Die Beweissicherung lief als Hintergrund-Logger (Läufe, Jobs, PRs, Check-Runs, `main`-Referenz im Abstand von etwa 2 bis 6 s) plus Probe-Protokolle mit UTC-Zeitstempeln; Lücken entstanden, wenn der Container ruhte.

| ID | Nachweis (Run-IDs, Versuche, SHAs, UTC-Zeiten) | Ergebnis |
|---|---|---|
| IT-06 | PR #31, Pushes A `64f2a18e4b2c54a6f439ffafde0519f9a59340a2` (Lauf 48737913157, Attempt 1), B `97d3b7bfad96edd69ab1fce6eb41f04595b5dde7` (Lauf 48737957511, **Attempt 1**, angelegt 07:38:14), C `44c49ee2df507727ec118175e04f1c1c1408c332` (Lauf 48737977070, **Attempt 1**, angelegt **07:38:23**). Probe (direkt beobachtet, archiviert in `probe_it06.log`): **B um 07:38:17.432 im Zustand `pending`** erfasst; unmittelbar danach C-Push (Push-Aufruf 07:38:17.4–07:38:18.9); B danach **`cancelled` um 07:38:24 ohne Jobs und ohne Check-Run**; C führte anschließend Jobs aus (später durch den Rerun aus IT-07a abgebrochen). A wurde ebenfalls `cancelled` (07:38:38). *Zuordnung:* Die kontrollierte Abfolge (B nachweislich `pending`, danach genau ein weiterer Push C in derselben PR-Gruppe) trägt die Zuordnung der Ersetzung von B zum Push von C; ein serverseitiger Verweis auf die konkrete verdrängende Run-ID liegt nicht vor. Dies ist der bestätigte Nachweis; die unvollständigen Beobachtungen der ersten Runde (A9) bleiben davon getrennt. | **bestanden** (archivierte Systemdaten + Probe; von Codex unabhängig bestätigt)
| IT-07a | Alter Referenzlauf 48737770969 (C0 `03da6c1…`, Modus `docs`). C (Lauf 48737977070, **Attempt 1**, `44c49ee`) lief; **Rerun angefordert 07:40:00.456–07:40:00.822** (erzeugt **Attempt 2** des Laufs 48737770969, `run_started_at` 07:40:00). C endete um **07:40:26** als `cancelled`. **Rotes `CI-Ergebnis`** am C-SHA `44c49ee` (Check-Run 149823803140, `failure`, abgeschlossen 07:40:25). **Grünes `CI-Ergebnis` des alten Reruns** (Job 149823957644 im Attempt 2, `success` 07:40:44) **gebunden an den alten SHA `03da6c1`**, nicht an den aktuellen PR-Head. PR #31 `blocked`. Das Probe-Skript hatte einen Argumentfehler (leere Run-/SHA-Felder in `probe_it07a.log`); der **globale Mitschnitt** (`snap.jsonl`) und die archivierten Läufe kompensieren diesen Fehler | **bestanden** (mit dokumentierter Lücke des Probe-Skripts)
| IT-07b | D `e88b0750e620be563a96ada5f3c7df52b041d241` (Lauf 48738558528, Attempt 1, angelegt 07:42:36), E `d97a3f67d4101c5fd32f482dc0332b5bd3fe6027` (Lauf 48738606932, **Attempt 1**, angelegt 07:42:58). **E um 07:43:00.816 im Zustand `pending`** erfasst; anschließend **Attempt 3** des alten Laufs 48737770969 angefordert (07:43:00.816–07:43:01.187; läuft als `docs` erfolgreich zu Ende, 07:43:42, `CI-Ergebnis`-Job 149825302039, gebunden an `03da6c1`). E (Attempt 1) endete **`cancelled`** (letzte Aktualisierung 07:43:03), **ohne Jobs und ohne Check-Run**. D endete ebenfalls `cancelled` (07:43:25) und erhielt ein **rotes `CI-Ergebnis` auf seinem eigenen SHA `e88b075`** (Check-Run 149825146007, `failure`, 07:43:24). | Ersetzung des wartenden Laufs E **belastbar belegt**. **Einschränkung:** Der unmittelbare Auslöser des Abbruchs von D ist nicht eindeutig zwischen dem vorangegangenen Push von E und dem alten Rerun unterscheidbar
| IT-07c | Wiederherstellung durch Rerun von E (Lauf 48738606932, **Attempt 2**, gestartet 07:45:28). Zeitlinie (UTC), **Check-Abschluss und PR-Snapshots getrennt:** 07:58:53.268 PR-Snapshot `mergeable_state` **`blocked`** (Check-Run 149832163263 am HEAD `d97a3f6` noch `in_progress`); **07:58:55 Abschluss des `CI-Ergebnis`** auf `d97a3f6` (Check-Run 149832163263, `success`, `completed_at` 07:58:55); 07:58:56.763 PR-Snapshot **`clean`**. HEAD `d97a3f6`, Basis `ae7cfb5` und Draft-Status von PR #31 blieben konstant; die alten grünen Checks blieben an `03da6c1`. Quelle: `probe_it07c.log` | **bestanden für die Wiederherstellung des Pflichtchecks**. **Grenze:** Der beobachtete allgemeine Merge-Status darf nicht ausschließlich auf den Pflichtcheck zurückgeführt werden (Draft-Status, Strict-Modus und andere Faktoren sind nicht einzeln variiert)
| IT-08a | PR #32, HEAD I1 `c6f4d8938c1625b86e2200080806d011c93a5bfd`, Testmerge `9990b717090adafcd32eb810112aadeacea34684`, Lauf [48740874511](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48740874511) (`pull_request`, Versuch 1, Modus `full`, 07:59:36–08:15:00, success). Der Game Director mergte PR #30 um **08:07:13** (neuer `main`-SHA `2c7bfcece89b5926d9bcc202d779280942c965f2`). `main`-Lauf [48742011908](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48742011908) (`push`, Branch `main`, Versuch 1, Modus `full`, 08:07:16–08:18:38, success). Archivierte Jobintervalle: 22 Jobpaare mit positiver Überlappungsdauer, davon 14 tatsächlich prüfende Paare (ohne Klassifizierung, Sammeljob, Ergebnisjob). Beide Workflows `success`, keine Abbruchannotation, **kein neuer PR-Lauf nach dem Merge**; PR #32 wurde `behind` (Strict-Modus) | **bestanden**. **Grenze:** Live-Snapshots um den Merge-Moment fehlen (Logger unterbrochen, letzter Snapshot 08:05:28); die archivierten GitHub-Jobintervalle genügen für den Überlappungsnachweis |
| IT-08b | Regulärer Pages-Lauf [48763464237](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48763464237) (`workflow_dispatch`, `main`, Versuch 1, 10:25:19–10:27:31, success; Gate 10:25:25–10:25:42, Produktionsbuild 10:25:45–10:26:59, Veröffentlichung 10:27:13–10:27:30; Dispatch- und Deployment-SHA `2c7bfce`; Deployment-ID 8468575424; Environment-Freigabe durch den Game Director). Der vorbereitete technische Push `a1802b062f5c8b0b4860d6cf56b54b151bb88a74` auf PR #32 erfolgte erst um **10:29:15.4–10:29:17.0** (Auftrag nach dem Pages-Ende); PR-Lauf [48764095139](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48764095139) (10:29:22–10:51:24, alle zehn Jobs success). | **offen**: **keine Jobüberlappung** beider Gruppen (`pages`, `ci-pr-32`), daher kein praktischer Nachweis der Richtung „PR-CI bricht Pages nicht ab“. Keine Wiederholung (Entscheidung des Game Directors). Gruppen statisch geprüft; praktische Isolation PR-CI gegenüber `main`-CI durch IT-08a belegt |

**Merge-Schutz (Trennung der Aussagen):**
- *Schlussfolgerung aus dem verifizierten Ruleset (nicht beobachtet):* Das Ruleset verlangt `CI-Ergebnis` (Integration 15368) im Strict-Modus für den aktuellen Head. Bei einem roten oder fehlenden `CI-Ergebnis` am aktuellen Head fehlt die erforderliche Merge-Bedingung; ein altes grünes Ergebnis eines anderen SHA kann sie nicht erfüllen. Die Auswertung verhält sich fail-closed.
- *Beobachtet (IT-07a bis IT-07c, archiviert):* Das alte grüne Ergebnis blieb am alten SHA; am aktuellen HEAD stand ein rotes oder kein `CI-Ergebnis`; nach erfolgreicher Prüfung des aktuellen HEADs wechselte `mergeable_state` `blocked` → `clean`.
- *Nicht belegt:* Die Wirkung des Pflichtchecks wurde nicht isoliert vom allgemeinen Merge-Status gemessen. Der Wechsel ist als Beobachtung dokumentiert, nicht als alleinige Ursache. Es wurde kein Testmerge zur Überprüfung des Schutzes durchgeführt.

**Deployment und Live-Nachweis (AK-CI-5):**
- *main-CI (Gate-Voraussetzung):* `main` @ `2c7bfce` (Merge von PR #30): Lauf 48742011908, Event `push`, Branch `main`, Versuch 1, `completed`/`success`, **zehn von zehn Jobs erfolgreich**, alle sechs Gate-Pflichtjobs (Typprüfung/Unit-Tests/Build, Abhängigkeiten, Chromium, Chromium Canvas-Fallback, WebKit, CI-Ergebnis) erfolgreich; kein neuerer Lauf für diesen SHA. Gate-Trockenlauf (lesend) zweimal bestanden (`gate_dryrun_*.txt`).
- *Reguläres Deployment:* Pages-Lauf 48763464237 (Gate, Produktionsbuild, Veröffentlichung erfolgreich), Deployment-ID 8468575424, veröffentlichter SHA `2c7bfcece89b5926d9bcc202d779280942c965f2`; ein einziger Versuch, durch den Game Director ausgelöst und freigegeben.
- *Live-Vergleich (eigene Beobachtung, archiviert):* Die öffentliche Seite https://sallyismyguitar.github.io/Grand-Math-Auto/ antwortete mit HTTP 200 (`last-modified` 10:27:17 GMT). `index.html`, das JavaScript-Asset `index-Dre9QPcA.js` und das CSS-Asset `index-BcoqBZJ6.css` stimmten per SHA-256 mit einem lokal aus `2c7bfce` gebauten Produktionsbuild überein; `verify-prod-build` ohne Befund (keine Testschnittstelle).
- *Unabhängige Grenzen:* Codex hat die archivierte `index.html` unabhängig gehasht. Für JavaScript und CSS liegen übereinstimmende archivierte Prüfsummen, aber keine Dateikopien im Archiv vor. Der direkte Live-Abruf durch Codex lieferte HTTP 403; ein unabhängig reproduzierter Build durch Codex liegt nicht vor. Eine physische iPad-Abnahme wird **nicht** behauptet.

**Befunde:**
- **F1 (Playwright-Setup):** In drei Ausführungsversuchen (A7 Versuch 1: WebKit; PR #29 Versuch 1 und A9 Versuch 2: Chromium Teil 1/3) schlug `npx playwright install --with-deps …` mit apt-Fehlern und Installationscode 100 vor den Browsertests fehl; die Wiederholungen waren erfolgreich. Eine gemeinsame technische Ursache ist nicht belegt. Keine Workflow-Änderung und keine Retry-Logik; weiter beobachten.
- **F2 (fehlende Läufe):** Für A2 und A3 wurden weder Workflow-Läufe noch Check-Runs gefunden. Eine Ursache ist nicht belegt. Keine Architekturänderung.
- **F3 (alter Rerun verdrängt aktuelle Prüfung):** Bestätigtes Verfügbarkeits- und Betriebsrisiko: Ein Rerun eines älteren PR-Commits liegt in derselben Gruppe `ci-pr-<Nummer>` und verdrängt laufende und wartende neuere Läufe (IT-07a, IT-07b). *Betriebsempfehlung (regulärer Betrieb):* nur den **aktuellen PR-Head** erneut prüfen lassen; nach einer Verdrängung den aktuellen Head erneut erfolgreich prüfen; ein altes grünes Ergebnis nie als Nachweis für einen anderen SHA verwenden. Keine Änderung der Concurrency-Architektur.
- **F4 (Ruleset-Historie):** Aktuelle Konfiguration unabhängig verifiziert; der historische vollständige Parametervergleich bleibt wegen HTTP 403 offen. Keine Umgehung; keine Behauptung vollständiger historischer Gleichheit.

**Akzeptierte Nachweisgrenzen (Game Director, 11.12.2026):** (1) IT-08b bleibt ohne praktischen Isolationsnachweis. (2) Historischer Ruleset-Parametervergleich weiterhin HTTP 403. (3) Kein frischer unabhängiger Live-Abruf durch Codex. (4) Keine eindeutige isolierte Zuordnung des Abbruchs von D (IT-07b). (5) Der allgemeine Merge-Status ist nicht ausschließlich auf den Pflichtcheck zurückführbar (IT-07c). (6) Fehlende Live-Snapshots um den Merge-Moment bei IT-08a; archivierte GitHub-Jobintervalle genügen für den Überlappungsnachweis. F1 bis F4 bleiben dokumentiert; es wurden keine technischen Gegenmaßnahmen beschlossen.

**Bereinigung:** Test-PRs #28, #29, #31 und #32 geschlossen, nicht gemergt. Die Branches `ci-it/pr-a`, `ci-it/pr-b`, `ci-it-final/concurrency` und `ci-it-final/isolation` konnten mangels Schreibrecht (HTTP 403) nicht gelöscht werden und sind durch den Game Director zu löschen. Keine Workflow-Läufe gelöscht, keine fremden Läufe abgebrochen.

**Abnahmekriterien AK-CI-1 bis AK-CI-8 (verbindliche ursprüngliche Definition; Endstand 11.12.2026 nach dem Codex-Urteil APPROVED WITH LIMITATIONS)** – Statuswerte: erfüllt / teilweise erfüllt / offen / nicht anwendbar. Die betriebliche Freigabe durch den Game Director unter den akzeptierten Nachweisgrenzen bedeutet nicht, dass alle ursprünglichen Kriterien vollständig erfüllt sind (AK-CI-3 und AK-CI-4 nur teilweise; IT-08b offen; AK-CI-8: abschließende Dokumentationsfreigabe ausstehend); die ursprünglichen Kriterien wurden nicht abgeschwächt.

| ID | Kriterium | Status | Nachweis / Rest |
|---|---|---|---|
| AK-CI-1 | Alle Unit- und statischen Workflow-Tests sowie der vollständige Bestand `npm run check` erfolgreich | **erfüllt** | lokal `VITEST_MAX_WORKERS=1 npm run check` (33 Dateien, 885 Tests, Typprüfung, Build) und unabhängig durch Codex bestätigt; GitHub-CI Lauf 48629978470 |
| AK-CI-2 | Vollständige CI des Implementierungs-PRs erfolgreich; separater Aktivierungs-PR ebenfalls | **erfüllt** | Historische Nachweise mit SHA-Zuordnung (jeweils zehn von zehn Jobs erfolgreich): PR #25, freigegebener finaler HEAD `e0356eb0ddd79efdbc843bec82ccb8dab5a54fbe`: Lauf [48614932307](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48614932307). `main` nach Merge von PR #25, Commit `3288e0f3dfcf14bedd9d9a3806f2d08c9806e1b2`: Lauf [48620506795](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48620506795). PR #27, technisch geprüfter HEAD `dde45b00626faedfffc3c8aaeec1b1827f5df4f1`: Lauf [48629978470](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48629978470). PR #27, zuletzt nachgeprüfter HEAD `77caf738cdad3356fed860f561e5f7ce1e6c0708`: Lauf [48635004063](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48635004063). PR #27, **finaler HEAD `ada4f6b08fb716a2b6095e587bd3aae45390f74a`**: Lauf [48640670978](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48640670978), vollständig erfolgreich. Der Lauf 48559397674 gehört zum früheren Bootstrap-HEAD `657f148`, nicht zum finalen HEAD. Der CI-Nachweis des jeweils aktuellen PR-Heads steht in der PR-Beschreibung (kein Nachweis eines erst entstehenden HEADs in der Repository-Dokumentation). Der Merge von PR #27 ist keine Voraussetzung dieses Kriteriums |
| AK-CI-3 | Kontrollierte reale GitHub-Läufe nach dem Merge; die Lauf-IDs werden dokumentiert. **Alle acht Szenarien sind verbindlich, nicht optional:** (1) reiner Dokumentations-PR, (2) gemischter PR, (3) technisch relevanter PR bei aktiviertem Schnellpfad, (4) schnelle Pushes auf denselben PR, (5) zeitgleich laufende unabhängige PRs, (6) Ersetzung eines wartenden Laufs, (7) später Rerun eines älteren PR-Commits, (8) Isolation gegenüber `main`-CI und Pages | **teilweise erfüllt** | IT-01 bis IT-05 bestanden und unabhängig bestätigt; IT-06, IT-07a, IT-07c und IT-08a bestanden; IT-07b mit der Einschränkung zum Abbruch von D; **IT-08b offen** (keine Jobüberlappung von PR-CI und Pages; keine Wiederholung). Der offene Nachweis wird nicht rückwirkend als bestanden gewertet. Einzelheiten: Abschnitt „Ergebnisse der kontrollierten GitHub-Integrationstests“ |
| AK-CI-4 | Ruleset verlangt ausschließlich `CI-Ergebnis`; Strict-Modus und übrige Schutzregeln erhalten; Konfiguration per API oder gleichwertigem Nachweis dokumentiert; Herkunft GitHub Actions (CI-10) | **teilweise erfüllt / teilweise nachgewiesen** | Aktuelle Konfiguration nachgewiesen und durch Codex unabhängig bestätigt (10.12.2026): „Protect main“ (28647805) aktiv, Standardbranch, ausschließlich `CI-Ergebnis`, `integration_id` 15368, Herkunft GitHub Actions anhand der Check-Run-Metadaten, Strict-Modus, PR erforderlich, Force-Push und Löschen gesperrt, keine Bypass-Akteure. **Offen:** der vollständige historische Vorher-Nachher-Vergleich aller Ruleset-Parameter (Änderungshistorie auch am 10.12.2026 weiterhin nicht lesbar, HTTP 403; Konfiguration erneut unverändert verifiziert); eine vollständige historische Verifikation wird nicht behauptet |
| AK-CI-5 | Erstes reguläres Gate und Deployment nach der Umstellung erfolgreich, sechs nachgewiesene Pflichtjobs für den exakten `main`-SHA | **erfüllt** | `main` @ `2c7bfce`: vollständige `main`-CI Lauf 48742011908 (zehn von zehn Jobs, alle sechs Gate-Pflichtjobs erfolgreich); reguläres Pages-Deployment Lauf 48763464237 (Gate, Produktionsbuild, Veröffentlichung erfolgreich), Deployment-ID 8468575424, veröffentlicht `2c7bfce`; archivierter Live-Vergleich von `index.html`, JavaScript- und CSS-Asset mit lokalem Build. Grenzen: kein unabhängiger Live-Abruf und kein unabhängiger Build durch Codex (Abruf HTTP 403; für JavaScript und CSS nur archivierte Prüfsummen); keine physische iPad-Abnahme |
| AK-CI-6 | Plattformannahmen V1–V7 anhand offizieller Dokumentation oder realer Läufe belegt bzw. ausdrücklich offen; Plattformsemantik und Integrationsnachweise getrennt | **erfüllt** (gemäß verbindlicher Definition) | V1–V7 sind gegen die offizielle Dokumentation bzw. reale Läufe bewertet (Einzelnachweise im Codex-Review). *Beobachtet (archiviert):* übersprungene Jobs bei `docs` mit grünem `CI-Ergebnis` (V1/V5, IT-01); Merge-Ref-Metadaten und Modusbestimmung (V6, IT-01 bis IT-03); Verdrängung laufender Läufe in der PR-Gruppe (V4, IT-04, IT-07a); Ersetzen wartender Läufe (V4, IT-06, IT-07b); Unabhängigkeit der PR-Gruppe von der `main`-CI (IT-08a). *Offen:* die Richtung „PR-CI bricht Pages nicht ab“ (IT-08b); sie ist Bestandteil von AK-CI-3 und verhindert die Erfüllung von AK-CI-6 gemäß Definition nicht. Plattformsemantik und Beobachtung sind getrennt geführt |
| AK-CI-7 | Unabhängiges Codex-Review ohne offene Review-Befunde | **erfüllt für den geprüften Stand** (PR #25: HEAD `e0356eb`; PR #27: finaler HEAD `ada4f6b`; PR #30: APPROVED für HEAD `88d9c7f`; technische Gesamtabnahme: APPROVED WITH LIMITATIONS für `main` @ `2c7bfce`) | Die Reviews wurden **außerhalb der GitHub-Review-Funktion** durchgeführt (auf GitHub existieren dazu keine abgegebenen Reviews; Nachweise: für PR #25 die Review-Dokumentation in DECISIONS.md, „Review-Korrekturen B01–B04“; die APPROVED-Freigaben zu PR #27, PR #30 und der Gesamtabnahme wurden vom Game Director mitgeteilt und hier dokumentiert, eigene Reviewtexte liegen im Repository nicht vor). Frühere Zwischenstände (PR #27, HEAD `dde45b0`: CHANGES REQUESTED, nur Dokumentation P3; PR #30, HEADs `931fde8` und `516e486`: CHANGES REQUESTED) sind historisch überholt. Die akzeptierten Nachweisgrenzen stehen oben |
| AK-CI-8 | Technische Dokumentation vollständig aktualisiert (TESTING, DECISIONS, TASKS, CHANGELOG, README, AGENTS); keine Versionsanhebung | **für den freigegebenen Implementierungsstand erfüllt; abschließende Fortschreibung mit dem Dokumentations-PR „CI/CD-Endstand“ (PR #33), vollständige Abschlussfreigabe nach erfolgreichem unabhängigen Review (ausstehend)** | Version `0.9.0-prototype` unverändert. Die Ergebnisse der Abschlussrunde, die akzeptierten Nachweisgrenzen und das Gesamtabnahmeurteil werden in den Root-Dokumenten fortgeschrieben; bis zum abschließenden APPROVED ist diese Fortschreibung nicht abschließend freigegeben. Dokumentations-PRs laufen im Modus `docs` und gelten nicht als technisch geprüft |

**Erforderliche GitHub-Einstellungen (nur Game Director; vom Agenten nicht geändert):**

| Einstellung | Bisher (verifiziert per API, 10.12.2026) | Neu | Grund |
|---|---|---|---|
| Ruleset „Protect main“ (ID 28647805) → Required status checks | fünf Checks: `Typprüfung, Unit-Tests, Build`, `Abhängigkeiten (npm audit)`, `Browser-Tests (Playwright, Chromium)`, `Browser-Tests (Playwright, Chromium Canvas-Fallback)`, `Browser-Tests (Playwright, WebKit)`; `strict_required_status_checks_policy: true`; PR erforderlich, Force-Push und Löschen gesperrt | genau ein Check: **`CI-Ergebnis`**; Strict-Modus und alle übrigen Regeln unverändert | Übersprungene Jobs zählen als bestanden; erst mit diesem Check ist der Schnellpfad ohne Prüflücke aktivierbar |
| Herkunft des Checks (verbindlich, CI-10) | **umgestellt und verifiziert am 10.12.2026:** `integration_id` 15368, laut Check-Run-Metadaten `app.slug` = `github-actions` | unverändert | Authentifiziert nur die meldende App, **nicht** den Workflow oder seine Auswertung; kein Schutz gegen manipulierte Workflows |
| Environment `github-pages`, Pages-Quelle | durch Codex verifiziert: Quelle GitHub Actions, `main` als einzige Branchregel, Reviewer vorhanden | keine Änderung | – |
| Workflow-Standardrechte | nicht verifizierbar (HTTP 403); explizite Workflow-Berechtigungen geprüft | keine Änderung | – |

*Sichere Reihenfolge (10 Schritte, verbindlich; Endstand 11.12.2026: alle Schritte durchgeführt; Integrationstests IT-01 bis IT-08a bestanden, jedoch IT-07b mit Einschränkung (Ersetzung des wartenden Laufs E bestätigt, unmittelbarer Auslöser des Abbruchs von D nicht eindeutig isoliert) und IT-08b offen; reguläres Deployment erfolgt, technische Gesamtabnahme APPROVED WITH LIMITATIONS):* siehe DECISIONS.md, „Verbindliche Migrationsreihenfolge“. Kurzfassung: PR #25 vollständig prüfen und reviewen → Game Director mergt → vollständigen CI-Push-Lauf des neuen `main`-Commits nachweisen → **Ruleset umstellen und unabhängig verifizieren** → Aktivierungs-PR (`'true'`), vollständig geprüft und reviewt → kontrollierte Integrationstests → reguläres Deployment und Gesamtabnahme. Bis zur bestätigten Ruleset-Umstellung darf der Schnellpfad nicht aktiviert werden; andere Merges währenddessen aussetzen.

*Rückfall (neun Schritte, verbindlich):* (1) Andere Merges während des Rückfalls aussetzen. (2) Den Schnellpfad über einen vollständig geprüften PR deaktivieren (`GMA_CI_DOCS_FAST: 'false'`). (3) `CI-Ergebnis` bleibt währenddessen verpflichtend. (4) Nach dem Merge den exakten `main`-Commit, den deaktivierten Schnellpfad und den vollständigen erfolgreichen `main`-CI-Lauf verifizieren. (5) Soll lediglich der Schnellpfad deaktiviert werden, endet der Rückfall hier; das Ruleset bleibt unverändert. (6) Ausschließlich bei vollständigem Rückbau der CI/CD-Optimierung werden nach erfolgreichem Abschluss der Schritte 1–4 die fünf früheren Pflichtchecks im Ruleset wiederhergestellt. (7) Das wiederhergestellte Ruleset einschließlich Strict-Modus und übriger Schutzregeln verifizieren. (8) Den vollständig geprüften und unabhängig reviewten Revert-PR nach Freigabe des Game Directors mergen. (9) Erneut einen vollständigen erfolgreichen `main`-CI-Lauf nachweisen. Eine bloße Wiederherstellung der fünf alten Checks deaktiviert den Schnellpfad **nicht**; der Ergebnisjob darf nicht entfernt werden, solange er der einzige erforderliche Statuscheck ist.

*Gate und ältere Revisionen:* Das Gate verlangt sechs erfolgreiche Pflicht-Jobs je Commit; Nachweise mit fünf Pflicht-Jobs erfüllen es nicht. Ein auf einer historischen Revision ausgeführter Pages-Workflow nutzt den damaligen Workflow- und Gate-Code, ein regulärer Dispatch auf `main` den Stand des Zweigs beim Auslösen. Regulärer Rollback: neuer, vollständig geprüfter `main`-Commit mit dem gewünschten Anwendungsstand.

### GitHub Actions – Versionsstand (P2.2.6, Infrastrukturwartung 06.12.2026)
Anlass: Node-20-Deprecation-Warnungen in allen fünf CI-Jobs und allen drei Pages-Jobs (CI-Lauf 47643516829, Pages-Lauf 47645307012; Ankündigung https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/). Alle **direkten** Action-Referenzen sind mit vollständigem Commit-SHA und Versionskommentar gepinnt; die SHAs wurden am Tag-Objekt der offiziellen Repositories (GitHub-API, `refs/tags/<tag>`) ermittelt und am Commit selbst gegengeprüft (`action.yml` an genau diesem SHA). Tag-SHA = Commit-SHA (leichtgewichtige Tags). Keine Alpha-, Beta- oder Preview-Versionen. Für die gepinnten SHAs bestätigt `action.yml`: die vier JavaScript-Actions setzen `runs.using: node24`; `actions/upload-pages-artifact` ist eine **Composite-Action** (`runs.using: composite`) und führt über den von ihr festgeschriebenen `actions/upload-artifact`-Pin ebenfalls eine Node-24-Action aus (siehe unten).

| Action | vorher | neu | vollständiger SHA (neu) | interne Laufzeit | transitive Abhängigkeiten | Offizielle Quelle |
|---|---|---|---|---|---|---|
| `actions/checkout` | v4.4.0 `11d5960a…` | **v7.0.1** | `3d3c42e5aac5ba805825da76410c181273ba90b1` | `node24` (vorher `node20`) | keine Actions; JavaScript-Abhängigkeiten im Action-Bundle | https://github.com/actions/checkout/releases/tag/v7.0.1 (v7.0.0: https://github.com/actions/checkout/releases/tag/v7.0.0) |
| `actions/setup-node` | v4.4.0 `49933ea5…` | **v7.2.0** | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` | `node24` (vorher `node20`) | keine Actions | https://github.com/actions/setup-node/releases/tag/v7.2.0 (v7.0.0: https://github.com/actions/setup-node/releases/tag/v7.0.0) |
| `actions/upload-artifact` | v4.6.2 `ea165f8d…` | **v7.0.2** | `cf430e030ddbb5b0abf93d22962f4752f3646cd9` | `node24` (vorher `node20`) | keine Actions | https://github.com/actions/upload-artifact/releases/tag/v7.0.2 (v7.0.0: https://github.com/actions/upload-artifact/releases/tag/v7.0.0) |
| `actions/upload-pages-artifact` | v3.0.1 `56afc609…` | **v5.0.0** | `fc324d3547104276b827a68afc52ff2a11cc49c9` | **Composite-Action** (`runs.using: composite`), **keine eigene Laufzeit**; die Node.js-Laufzeit stammt aus der darin gepinnten Action | **`actions/upload-artifact@bbbca2ddaa5d8feaa63e36b76fdaad77386f024f # v7.0.0`** (`node24`, festgeschrieben); **vorher bewegliche Referenz `actions/upload-artifact@v4`** (Hauptversions-Tag, kein SHA) | https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0 |
| `actions/deploy-pages` | v4.0.5 `d6db9016…` | **v5.0.1** | `368f82528645a54fb793d4d04e342629a3f51346` | `node24` (vorher `node20`) | keine Actions | https://github.com/actions/deploy-pages/releases/tag/v5.0.1 (v5.0.0: https://github.com/actions/deploy-pages/releases/tag/v5.0.0) |

Geprüfte Laufzeit- und Kompatibilitätsanforderungen (aus den Release Notes):
- checkout ab v5 `node24`, Mindest-Runner 2.327.1 (nur für selbst gehostete Runner relevant; hier `ubuntu-latest`). v7.0.0 blockiert das Auschecken von Fork-PRs bei `pull_request_target`/`workflow_run`; `ci.yml` nutzt `pull_request`, `pages.yml` nur `workflow_dispatch` – nicht betroffen. Persistente Anmeldedaten liegen ab v6 in einer separaten Datei; unverändert `persist-credentials: false`.
- setup-node ab v7 ESM und ohne Dummy-`NODE_AUTH_TOKEN`; betrifft nur Registry-Authentifizierung beim Publizieren, die hier nicht genutzt wird. `node-version-file: .nvmrc` (Node 22 des Projekts) bleibt unverändert.
- upload-artifact ab v6 `node24` (Mindest-Runner 2.327.1); v7 ändert nur optionales Direkt-Hochladen (`archive: false`) und ESM. `name`/`path`/`retention-days` unverändert.
- upload-pages-artifact ist eine **Composite-Action** ohne eigene Node.js-Laufzeit (`runs.using: composite`); Node.js kommt ausschließlich über die darin referenzierte Action. v3.0.1 verwies **beweglich** auf `actions/upload-artifact@v4` (Hauptversions-Tag, kein SHA; zur Laufzeit die jeweils neueste v4, zuletzt v4.6.2 mit `node20`), v5.0.0 schreibt `actions/upload-artifact@bbbca2ddaa5d8feaa63e36b76fdaad77386f024f # v7.0.0` fest (`node24`) und ergänzt den Eingang `include-hidden-files`.
- **Versteckte Dateien:** ab upload-pages-artifact v4.0.0/v5.0.0 werden Dateien und Ordner mit Punkt am Segmentanfang (z. B. `.nojekyll`) standardmäßig aus dem Artefakt ausgeschlossen (`tar --exclude=.[^/]*`, Ausnahme nur `.git`/`.github` wie bisher); v3.0.1 schloss ausschließlich `.git` und `.github` aus und nahm sonstige Punktdateien mit. Mitzunehmen sind sie nur über `include-hidden-files: true`. **Geprüft für den regulären GMA-Produktionsbuild:** `npm run build` erzeugt `dist/` mit genau `index.html`, `assets/index-*.js` und `assets/index-*.css` (3 Dateien); `find dist -name '.*'` findet keine versteckten Dateien. Der Ausschluss betrifft den GMA-Produktionsbuild daher nicht, und `include-hidden-files` bleibt bewusst nicht gesetzt. (Für die CI-Artefakte ändert sich nichts: `actions/upload-artifact` schließt versteckte Dateien sowohl in v4.6.2 als auch in v7.0.2 standardmäßig aus, `include-hidden-files` hat in beiden Versionen den Standard `false`.)
- deploy-pages ab v5 `node24`; v5.0.1 ergänzt Backoff/Jitter beim Abfragen des Deployments. Kompatibilität mit dem Pages-Artefakt unverändert.

Unverändert: fünf CI-Pflichtjobs samt Namen (`Typprüfung, Unit-Tests, Build`, `Abhängigkeiten (npm audit)`, `Browser-Tests (Playwright, Chromium)`, `Browser-Tests (Playwright, Chromium Canvas-Fallback)`, `Browser-Tests (Playwright, WebKit)`), CI-Auslöser, manuelles Pages-Deployment, Gate für exakt `github.sha`, `permissions`, Produktions-Build/Build-Trennung, Node-Version des Projekts (`.nvmrc` = 22, `engines: >=22.12.0`), Playwright-Konfiguration, npm-Abhängigkeiten, Version `0.8.3-prototype`. Keine Unterdrückung der Warnungen per Umgebungsvariable.

**Prüfstatus:** CI ist mit dem PR-Head belegbar. Der Pages-Workflow ist `workflow_dispatch` und nur für `refs/heads/main` zugelassen; er kann erst nach dem Merge unter regulären Bedingungen laufen und ist bis dahin **nicht geprüft** – es wird kein erfolgreiches Deployment behauptet.

### Tatsächlich ausgeführte Prüfungen Phase 1.1 (03.12.2026)
Umgebung: Linux-Container, Node v22.23.5, npm 10.9.9, Chromium 1243 (vorinstalliert, Pfad per `GMA_CHROMIUM_PATH`, headless), Playwright 1.65.2. Version 0.2.1-prototype.

| Befehl | Exit | Ergebnis |
|---|---|---|
| `npm ci` | 0 | Installation aus Lockfile |
| `npm run typecheck` | 0 | bestanden |
| `npm test` | 0 | 8 Dateien, 106 bestanden, 0 fehlgeschlagen, 0 übersprungen |
| `npm run build` | 0 | regulärer Build, „keine Testschnittstelle“-Prüfung bestanden |
| `npm run check` | 0 | typecheck + 106 Unit-Tests + Build |
| `npm run test:e2e` (mit `GMA_CHROMIUM_PATH`) | 0 | 126 bestanden, 0 fehlgeschlagen, 0 übersprungen |
| `npm audit` | 0 | 0 Schwachstellen |

E2E-Aufteilung: `chromium-desktop` 39 (regulär, WebGL), `chromium-ipad-landscape` 48 (Touch-Emulation inkl. CDP), `chromium-canvas-fallback` 39 (erzwungener Canvas; der Renderer-Test weist je Projekt den tatsächlichen Renderer aus). Alle Spieltests liefen gegen den instrumentierten E2E-Build, `prod.spec.ts` gegen den regulären Build. Skips: keine. Ein früherer Lauf dieser Session hatte Fehlschläge (lostpointercapture-Timing, Listener-Test im Canvas-Fallback); sie wurden als Testartefakte bzw. Phaser-Upstream-Verhalten analysiert und korrigiert, nicht durch Lockern von Assertions.

**Nicht ausgeführt / nicht prüfbar:**
- **WebKit:** `npx playwright install webkit` scheiterte (Download-Host `playwright.download.prss.microsoft.com` vom Netzwerk-Proxy mit 403 blockiert; nach Freigabe des Hosts wurde der Wiederholungsversuch von der Berechtigungsprüfung der Umgebung abgelehnt). Das WebKit-Projekt ist konfiguriert, aber **ungetestet**; Safari-Kompatibilität ist **nicht bestätigt**.
- Echtes iPad, Leistung/FPS, Ladezeit.
- GitHub-Actions-Läufe (CI und Pages) und die Repository-/Environment-Einstellungen.
- `npm run test:e2e` ohne `GMA_CHROMIUM_PATH` scheitert in dieser Umgebung (Playwright erwartet Chromium-Revision 1255, installiert ist 1243).

### Tatsächlich ausgeführte Prüfungen Phase 1.2 (03.12.2026, Restbefunde R01–R03)
Umgebung wie oben (Chromium 1243 per `GMA_CHROMIUM_PATH`). Version 0.2.2-prototype.

| Befehl | Exit | Ergebnis |
|---|---|---|
| `npm ci` | 0 | Installation aus Lockfile |
| `npm run typecheck` | 0 | bestanden |
| `npm test` | 0 | 8 Dateien, 122 bestanden |
| `npm run build` / `npm run check` | 0 | bestanden (inkl. Prüfung „keine Testschnittstelle“) |
| `npm audit` | 0 | 0 Schwachstellen |
| `playwright test --project=chromium-desktop` | 0 | 39 bestanden |
| `playwright test --project=chromium-ipad-landscape` | 0 | 49 bestanden (inkl. neuer R01-Test) |
| `playwright test --project=chromium-canvas-fallback` | 0 | 39 bestanden |
| Stabilität: `chromium/` + `touch/` in allen drei Projekten, `--repeat-each=3` | 0 | 105/105 bestanden (35 Testfälle × 3) |
| Stabilität: `chromium/touch-cdp` + `touch/` im iPad-Projekt, `--repeat-each=8` | 0 | 88/88 bestanden (11 Testfälle × 8; die ursprüngliche Angabe „80/80“ war falsch und wird hiermit berichtigt) |
| R01-E2E 5× mit Fix / 1× mit altem Code (`src/input` zurückgestellt) | 0 / 1 | bestanden / **schlägt fehl** (Fahrzeugwechsel nach touchCancel – Fehler reproduziert) |
| `actionlint` (go install, v. aktuell) | 0 | keine Befunde |

Reproduktion R01: Unit-Tests (`Regression: pointerdown, dann pointercancel…`, `unerwarteter Verlust von Pointer Capture…`) und der E2E-Test halten Bildanforderungen an (verzögerter Simulationsschritt), senden `touchStart` + CDP-`touchCancel` und geben die Bilder erst danach frei. Mit altem Code wechselt die Spielfigur ins Fahrzeug, mit Fix nicht.
R03: Der Mehrfinger-Test scheiterte reproduzierbar mit `x = 704,33 > 705` (Test-Synchronisation; Geschwindigkeit war schon > 20). Ein Sichtbarkeitsproblem der Aktionstaste trat lokal nicht auf. Der CI-Retry (`retries: 1` unter `CI`) ist unverändert bestehend und wurde nicht erweitert.

**Nicht ausgeführt:** WebKit (`npx playwright install webkit` bricht in der Host-Validierung ab: Systemabhängigkeiten fehlen, `playwright install-deps` würde Systempakete installieren und wurde nicht ausgeführt); echtes iPad; GitHub-Actions-Läufe (Gate, WebKit-Job, Pages); Repository-Einstellungen. WebKit-/Safari-Kompatibilität bleibt **unbestätigt**.

### P1.5.1 – Nachbesserung auf PR #3

R01 bis R03 sowie die Prüfungen der tatsächlichen Positionsänderung an Kartenrand und Nordostecke sind in `04f1890` implementiert. Die Nachbesserung auf diesem Commit schließt zwei Lücken:

- **R04:** `tests/unit/loop.test.ts` prüft, dass P erst nach Freigabe der letzten Quelle wieder wirkt. Vollständiges Loslassen und bewusstes erneutes Drücken finden direkt nacheinander zwischen zwei Simulationsschritten statt. Pause, Fokusreset und Tastatur-Autorepeat bleiben abgedeckt.
- **R05:** Der CDP-Pausentest prüft die gesetzte Fahrgeschwindigkeit vor dem Touch bei angehaltener Bildschleife. Die E2E-Instrumentierung erfasst den ersten Physikschritt, auch wenn ein Bild mehrere Schritte ausführt. Der Test prüft darin Bremswirkung und Fahrzeugmodus, danach Pause mit Eingabereset und die Wiederaufnahme bis zum Stillstand mit weiter aufliegendem Finger.
- **Kartenrand und Kartenecke:** Beide Tests haben ein Gesamtbudget von 90 s für Software-WebGL. Im lokalen Desktop-Lauf mit dem vorherigen 30-s-Gesamtbudget hatte das Fahrzeug den Rand bereits verlassen, als der Test beim anschließenden Ausrollen abbrach. Die Assertions und die zustandsbasierten Wartebedingungen bleiben erhalten.

`npm run check` bestand mit 196 Unit-Tests und Produktions-Build-Prüfung. `npm audit` meldete 0 Schwachstellen. Der Touch-Pausentest bestand unter Chromium 156 in der iPad-Emulation mit `--repeat-each=20 --retries=0` 20 von 20 Läufen. Die Gegenprobe für R04 mit dem Quellcode aus `04f1890` reproduzierte den Fehler: Trotz vollständiger Freigabe und neuem P-Druck blieb die Geschwindigkeit bei 0.

### Tatsächlich ausgeführte Prüfungen Phase 1.5.1 (Korrekturen nach Codex-Review, 03.12.2026) – Commit `04f1890`
Umgebung: Linux-Container, Node 22.x, Chromium (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`), Playwright 1.65.2. Version 0.2.5-prototype. Geprüfter Ausgangscommit des Reviews: `889996d`.

| Befehl | Ergebnis |
|---|---|
| `npm run check` (typecheck, test, build inkl. „keine Testschnittstelle“) | bestanden; 196 Unit-Tests |
| `npm audit` | 0 Schwachstellen |
| `npx playwright test --project=chromium-desktop --project=chromium-ipad-landscape --project=chromium-canvas-fallback --retries=0 --workers=3` | 142/142 bestanden, 0 Wiederholungen, 2,4 min |
| `npx playwright test --project=chromium-ipad-landscape -g "gehaltene untere Taste" --repeat-each=20 --retries=0 --workers=4` (R05) | 20/20 bestanden |

Abdeckung: R01 (Restgeschwindigkeit 59,8 / 50 / 1e-9 px/s: „Bremsen“ und kein Ausstieg; exakter Stillstand: „Aussteigen“; Beschriftung in jedem Schritt identisch zur Berechtigung; gehaltene Bremse); R02 (dx = 50 px bei dy = 0/80 px gleicher Lenkwert, rein vertikal 0, Totzone, Begrenzung, Reset; Unit und E2E); R03 (alle 256 Tastenmasken gegen die Referenz von `d5e89fc`, D+S mit Joystick x = −0,8, Lenkung unabhängig von W/S); R04 (P gehalten + Einsteigen, Autorepeat, gemischte Quellen, Reset, Pause, reguläres Einsteigen); R05 (Simulation per `freezeFrames` angehalten, Geschwindigkeit und Touch ohne dazwischenliegende Simulationszeit, Abfrage nach Wiederaufnahme der Simulation); Kartenrand und Nordostecke mit tatsächlicher Positionsänderung.
**Nicht ausgeführt:** WebKit (lokal nicht installierbar, läuft in der GitHub-CI), echtes iPad, GitHub-CI war bei Erstellung dieses ursprünglichen Berichts noch nicht geprüft. Gegenprobe der neuen Tests gegen den alten Code wurde nicht systematisch durchgeführt.
**Bekannte Einschränkung (historischer Stand P1.5.1; seit EXT-01 auf dem Branch `feature/zahlenheim-characters` gibt es einen Rückwärtsgang, ZD-30):** Ohne Rückwärtsgang löste sich das Fahrzeug von Rand und Ecke nur mit gehaltenem Gas und Lenkung (kein Drehen im Stand); `speed === 0` setzt voraus, dass die Fahrphysik exakt 0 erreicht (per Test belegt).

### Tatsächlich ausgeführte Prüfungen Phase 1.5 / GAME-02 (03.12.2026)
Umgebung: Linux-Container, Node 22.x, Chromium (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`), Playwright 1.65.2. Version 0.2.5-prototype. Ausgangscommit `d5e89fc` (main).

| Befehl | Ergebnis |
|---|---|
| `npm ci`, `npm run check` (typecheck, test, build inkl. „keine Testschnittstelle“) | bestanden |
| `npm test` | 8 Dateien, 168 bestanden (vorher 151; +17 neue, mehrere angepasst) |
| `npm audit` | 0 Schwachstellen |
| Chromium Desktop + iPad + Canvas-Fallback, **1 Worker**, `CI=true`, `--trace off`, `--retries=0` | 135/135 bestanden, 0 Wiederholungen, 5,8 min |

Neue/angepasste Abdeckung: L/P-Belegung, E/F nicht mehr belegt, zu Fuß unverändert, proportionale horizontale Lenkung, vertikale Eingaben ohne Wirkung, Gas (P), Bremse (L), Lenken+Gas, Lenken+Bremse, Bremsvorrang, Beschriftungswechsel Bremsen→Aussteigen (genau einmal, kein Flackern), kein Ausstieg bei gehaltener Bremse oder Autorepeat, Ausstieg nur nach neuer Betätigung, Reset (Blur, Pause, Pointercancel, lostpointercapture), Tastenpositionen (P über L) und Beschriftungen, Mehrfinger (Joystick + P + L gleichzeitig).
**Testhilfen:** `Touch.end(ids)` hat in Chromium (CDP `touchEnd`) die übergebenen Punkte als *beendet* zu behandeln; die bisherige Umsetzung sendete die verbleibenden Finger und beendete damit die falschen. Korrigiert (nur Testhilfe; kein Produktfehler). Beim Test des Handbremsen-Bremswegs wird L jetzt synchron im selben Browseraufruf wie Teleport/Start-Snapshot gedrückt (L im Stillstand würde aussteigen).
**Nicht ausgeführt:** WebKit (lokal nicht installierbar), echtes iPad (Abnahme der neuen Steuerung offen bis zum erneuten iPad-Test), GitHub-CI (erfolgt über den PR). Gegenprobe mit altem Code wurde für GAME-02 nicht durchgeführt (Verhaltensänderung, keine Fehlerbehebung).
**iPad-Checkliste ergänzen:** untere/obere Taste treffsicher mit zwei Fingern (Joystick + P/L), Beschriftungswechsel Bremsen→Aussteigen sichtbar und nicht flackernd, Stillstandsschwelle (60 px/s) angemessen, kein versehentliches Aussteigen, Hardwaretastatur L/P/A/D.

### Tatsächlich ausgeführte Prüfungen Phase 1.4 (03.12.2026)
Umgebung: Linux-Container, Node 22.x, Chromium (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`), Playwright 1.65.2. Version 0.2.4-prototype.

| Befehl | Ergebnis |
|---|---|
| `npm ci` | Exit 0 |
| `npm run check` (typecheck, test, build inkl. „keine Testschnittstelle“) | bestanden |
| `npm test` | 8 Dateien, 151 bestanden (vorher 142; +9: 6 R01, 3 R02) |
| `npm audit` | 0 Schwachstellen |
| Chromium Desktop + iPad + Canvas-Fallback, **1 Worker**, `CI=true`, `--trace off` (enthält die R01-/Touch-E2E-Tests) | 128/128 bestanden (89 + 39), 0 Wiederholungen, 5,5 min |

**Gegenproben:** Mit altem `InputState.ts` schlagen „1000 Handbremsentipps …“ und „Tastatur und Touch gleichzeitig …“ fehl; mit altem `ci-gate.mjs` schlagen „blockiert bei jedem der fünf Pflichtjobs einzeln“ und die Status-/Ergebnis-Matrix fehl (alter Code akzeptierte z. B. `in_progress` + `success`).
**Matrix R02:** 10 Statuswerte × 12 Ergebniswerte (inkl. `null`, fehlend, leer, falsche Groß-/Kleinschreibung); nur `completed` + `success` wird akzeptiert.
**Nicht ausgeführt:** WebKit (lokal nicht installierbar, siehe oben), echtes iPad, Gate gegen die echte GitHub-API. Browserübergreifende Prüfung inkl. WebKit erfolgt über die GitHub-CI.

### Tatsächlich ausgeführte Prüfungen Phase 1.3 (03.12.2026)
Umgebung: Linux-Container, Node 22.x, Chromium 1243 (Pfad per `GMA_CHROMIUM_PATH`), Playwright 1.65.2. Version 0.2.3-prototype.

| Befehl | Ergebnis |
|---|---|
| `npm ci` | Exit 0 |
| `npm run typecheck` | bestanden |
| `npm test` | 8 Dateien, 142 bestanden (vorher 122; +20: 6 R01, 14 R02) |
| `npm run build` / `npm run check` | bestanden (inkl. „keine Testschnittstelle“) |
| `npm audit` | 0 Schwachstellen |
| Chromium Desktop + iPad, **1 Worker**, `CI=true` (Retries aktiv) | 89/89 bestanden, 0 Wiederholungen, 3,9 min |
| Chromium Canvas-Fallback, 1 Worker, `CI=true` | 39/39 bestanden, 0 Wiederholungen |
| R01-E2E (2 Tests) iPad-Projekt, `--repeat-each=10`, ohne Retry | 20/20 bestanden |
| Stabilität `chromium/` + `touch/`, drei Projekte, `--repeat-each=3`, ohne Retry | 108/108 bestanden (36 Testfälle × 3) |
| `actionlint` | keine Befunde |

**Gegenproben:** Mit altem `touch.ts` schlagen die beiden Unit-Kernfälle (Tipp + abgebrochener Tipp, je pointercancel und lostpointercapture) und der neue CDP-Test fehl. Das alte `ci-gate.mjs` akzeptierte Lauf ohne `run_attempt`, Job ohne `run_attempt` und `total_count: 6` mit fünf Jobs (Skript mit denselben Daten); das neue blockiert alle drei.

**Zur Instabilität (Aufgabe 3):** Der erste vollständige Lauf mit 1 Worker bestand 89/89 (Chromium). Im anschließenden Canvas-Lauf bestand `cross/app.spec.ts` „Escape löst nach Beenden und Neustart genau einen Pausewechsel aus“ **erst im Retry** (**instabil**). Ohne Retry trat der Fehler bei ca. 4 von 15 Wiederholungen auf (erhielt 2 bzw. 0 statt 1 Pausewechsel; WebGL-Desktop 15/15). Ursache: Der Test wartete nach den letzten beiden Neustarts nicht, bis das neue Spiel läuft. Korrektur: zustandsbasierte Wartebedingung (`simSteps > 0`), Assertions unverändert; danach 30/30 ohne Retry. Eine Race im Neustartpfad des Spiels selbst wurde nicht beobachtet, kann aber nicht ausgeschlossen werden (nur über die Testschnittstelle auslösbar). Die sieben Fehlschläge aus Codex' gemeinsamem Lauf mit mehreren Workern wurden hier nicht erneut reproduziert; die Worker-Reduktion ist daher eine vorsorgliche Maßnahme, kein bewiesener Fix.

**Zeitbudget:** Das 90-s-Budget der CDP-Touch-Tests ist eine Obergrenze je Test, nicht die Summe garantierter Wartezeiten; die theoretisch längste Wartekette des Mehrfingertests beträgt rund 100 s. Budget unverändert.

**GitHub-API-Semantik:** Gegen die offizielle OpenAPI-Beschreibung (github/rest-api-description) geprüft: `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/jobs`, `per_page`/`page`, Antwort `total_count` + `jobs`; `run_attempt` ist dort kein Pflichtfeld des Job-Objekts, wird vom Gate daher ausdrücklich verlangt. Nicht gegen eine echte GitHub-Antwort ausgeführt.

**Nicht ausgeführt:** WebKit (`npx playwright install webkit` scheitert an fehlenden Systemabhängigkeiten; `install-deps` würde Systempakete installieren und wurde nicht ausgeführt); echtes iPad; GitHub-Actions-Läufe (CI, Gate, Pages); Repository-/Environment-Einstellungen. WebKit-/Safari-Kompatibilität bleibt unbestätigt.

## Phase 2 – P2.1 / GAME-03 (03.12.2026)

### Tatsächlich ausgeführte Prüfungen (Version 0.3.0-prototype, Ausgangscommit `e71e808`)
Umgebung: Linux-Container, Node 22.x, Chromium (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`), Playwright 1.65.2.

| Befehl | Ergebnis |
|---|---|
| `npm run check` (Typprüfung, Unit-Tests, regulärer Build inkl. „keine Testschnittstelle“) | bestanden; 9 Dateien, **225 Unit-Tests** (vorher 196; +29 in `tests/unit/providers.test.ts`) |
| `npm audit` | 0 Schwachstellen |
| `CI=true npx playwright test --project=chromium-desktop --project=chromium-ipad-landscape --project=chromium-canvas-fallback --retries=0 --workers=3 --trace off` | **203/203 bestanden**, 0 Wiederholungen, 2,9 min |

**Erster Gesamtlauf: 6 Fehlschläge, behoben.** (1) Ein Selektorfehler im HUD (`.menu-resume` traf die Schließen-Schaltfläche des neuen Dialogs; Menü-Tests rot) war ein Produktfehler und ist korrigiert (Selektoren über `data-testid`). (2) Zwei bestehende Tests (`Menü ist als modaler Dialog ausgezeichnet`, `Beenden entfernt alle eigenen globalen Listener …`) nahmen genau ein `.menu-panel` bzw. `.menu-overlay` an; sie wurden an die neue Struktur angepasst (Menü gezielt über `data-testid`; zwei Overlays: Menü und Dialog). Inhaltlich unverändert, keine Assertion gelockert.

Abdeckung der Abnahmekriterien (Auftrag Abschnitt 5):
1. Vorhanden/erreichbar: Unit (IDs, Position, Hindernisfreiheit, Flächensuche vom Spawn aus), E2E (zu Fuß vom Start zu Lehrkraft und Terminal, Minimap-Markierung per Pixelprobe).
2. Reichweite: Unit (48 px, Grenzfälle ±0,5 px), E2E (außerhalb keine Taste, L öffnet nichts).
3. Hindernisse: Unit (Zaun, synthetische Karte; Baum der Testkarte), E2E (Baum vor Terminal blockiert trotz Abstand < Reichweite, freie Seite funktioniert).
4. Genau ein Dialog: Unit (eine Anfrage, zweiter Druck erzeugt keine), E2E (`[role=dialog]:visible` = 1, auch Touch).
5. Annäherung allein: Unit (120 Schritte), E2E (1 s Spielzeit neben der Lehrkraft).
6. Fahrzeug: Unit und E2E (im Fahrzeug nur „Aussteigen“/„Bremsen“, kein Dialog).
7. Konkurrenz: Unit (näher gewinnt, unabhängig von Datenreihenfolge, Gleichstand Fahrzeug > Lehrkraft > Terminal > ID, blockierter Anbieter), E2E (Lehrkraft vs. Auto).
8. Pause: Unit (Welt steht bis `takeInteraction`, auch mehrere Schritte je Bild über `FixedStepLoop`), E2E (`simSteps`, Position, Fahrzeuge unverändert, gedrückte Tasten ohne Wirkung).
9. Nach dem Schließen: Unit (Sperre/Entsperren löscht Halte-Zustände, Autorepeat nach dem Schließen), E2E (Eingabe neutral, Steuerung funktioniert, gehaltenes L/D öffnet bzw. bewegt nichts).
10. Touch und Tastatur: E2E `touch/providers-touch.spec.ts` (Tippen öffnet/schließt, Schaltfläche ≥ 44 × 44 CSS-px, Dialog im Viewport, Tippen hinter dem Dialog wirkungslos) und Tastatur (Fokus auf „Schließen“, Tab bleibt im Dialog, sichtbarer Fokusrahmen, `inert`, Enter/Esc).
11. Keine Annahme: E2E (nur eine Schaltfläche „Schließen“, keine „annehmen“-Schaltfläche, Kennzeichnung „Vorschau“); Unit (Angebote nur `preview: true`, Validierung lehnt sonst ab; Kern hält keinen Missions-/XP-/Speicherzustand).
12. Regression: alle bisherigen Tests (Chromium Desktop, iPad-Emulation, Canvas-Fallback) bestanden (siehe oben, 203/203).
13. Build/CI: regulärer Build bestanden; CI-Workflows unverändert (neue Testdateien werden über `playwright.config.ts` den bestehenden Projekten zugeordnet, auch WebKit: `cross/providers` und `touch/*`).

**Nicht ausgeführt:**
- **WebKit-Projekt** lokal nicht ausgeführt (Browser hier nicht installiert); läuft in der GitHub-CI (noch nicht beobachtet).
- **Physischer iPad-Test** (siehe Checkliste). WebKit-/Chromium-Emulation ist kein Ersatz.
- **GitHub-CI** für diesen Stand: noch nicht beobachtet.
- Gegenprobe (Mutation) der neuen Tests gegen fehlerhaften Code: nicht systematisch durchgeführt; ein Selektorfehler im HUD wurde allerdings von den bestehenden Menü-Tests aufgedeckt.
- Unabhängiges Review (Codex): steht aus.

**Bekannte Einschränkungen:** Anbieter sind nicht körperlich (die Spielfigur kann über sie laufen); Interaktion hängt am Mittelpunktabstand ≤ 48 px mit freier Strecke; im Gleichstand zählt ein fester Rang. Der Test „zu Fuß erreichbar“ nutzt Tastaturbewegung mit Zustandsabfragen; Fenster der Reichweite (ca. 0,4–0,7 s Spielzeit) sind in langsamen Läufen knapp, daher wird die Taste erst nach Sichtbarkeit der Aktion losgelassen.

### Zusätzlich auf dem physischen iPad zu prüfen (P2.1)
- [ ] Lehrkraft und Terminal sind gut auffindbar und im Spielbild unterscheidbar (Form und Farbe); Minimap-Markierungen (Raute/Dreieck) erkennbar.
- [ ] Untere Aktionstaste erscheint mit „Sprechen“ bzw. „Öffnen“ in angemessener Reichweite; kein Öffnen durch bloße Annäherung; Reichweite (48 px) und Treffsicherheit beurteilen.
- [ ] Dialog per Tippen öffnen und schließen: „Schließen“ gut treffbar (Daumen), Dialog nicht von Safe Areas verdeckt, Text lesbar; kein versehentliches Doppelöffnen/-schließen durch den Tipp, der den Dialog öffnet.
- [ ] Während des Dialogs bewegt sich nichts; nach dem Schließen läuft die Steuerung ohne hängenden Joystick oder hängende Taste weiter (auch, wenn der Joystick beim Öffnen gehalten wurde).
- [ ] Hardwaretastatur: L öffnet, Fokus liegt auf „Schließen“, Tab bleibt im Dialog, Enter/Esc schließen, gehaltenes L öffnet nicht erneut.
- [ ] Neben einem geparkten Auto neben Lehrkraft/Terminal: Auswahl „nächstes Ziel“ ist nachvollziehbar.
- [ ] Dialogtext als Vorschau verständlich; es wird keine Mission vorgetäuscht.

## Auf einem echten iPad zu prüfen (offen, TECH-01 / P1-H)
Geräte, iPadOS- und Safari-Version sowie Bildschirmgröße vor dem Test dokumentieren.
- [ ] Laden und Start im Safari-Querformat; Bildaufbau scharf (Retina; Canvas läuft aktuell mit 1× CSS-Auflösung → Schärfe beurteilen)
- [ ] Bildrate (Ziel 60 FPS) bei Fahrt und Laufen; Ladezeit (Ziel < 5 s)
- [ ] Joystick: Größe, Totzone, Reaktion, Daumenposition; Auslenkung bis zum Rand und darüber hinaus
- [ ] Mehrfingerbedienung: Joystick und Aktionstaste gleichzeitig; Drei-/Vierfinger-Systemgesten stören nicht
- [ ] Kein ungewolltes Zoomen (Doppeltipp, Pinch) in der Spielwelt und auf der Spielsteuerung, kein Scrollen/Overscroll der Spielfläche, kein Textmarkieren/Lupe, kein Kontextmenü bei langem Drücken. *Berichtigt (ZH-R23/ZH-R26, ZH-R27):* In Menü, Charakterdialog und Aufgabenoverlay ist Pinch-Zoom ausdrücklich erwünscht, auch mit Gestenstart auf Schaltflächen und Tasten; dort bleibt vertikales Scrollen möglich.
- [ ] Safe Areas (Kamera-Notch/Home-Indikator, Randgesten) – HUD nicht verdeckt
- [ ] Hochkant ↔ Querformat-Wechsel, Größenänderung (Split View/Stage Manager)
- [ ] Verhalten bei App-Wechsel, Sperren, Tab-Wechsel: Eingabe wird gelöst, Menü öffnet sich
- [ ] Aktionstasten treffsicher (Einsteigen/Beschleunigen/Bremsen/Aussteigen), Zustand „deaktiviert“ erkennbar
- [ ] Kontrast und Lesbarkeit im Freien/bei geringer Helligkeit; Farbe nie einziges Signal
- [ ] Hardwaretastatur am iPad (WASD/Pfeile/L/P/Esc)
- [ ] Fahrverhalten (Tempo, Lenkung) als Spielgefühl beurteilen – Werte sind vorläufig (O06)

Ergänzt in Phase 1.1 (nur auf echtem Gerät prüfbar, nicht durch Emulation ersetzbar):
- [ ] **Eingabe-Reset (GMA-P1-01):** Finger/Taste halten, dann App-Wechsel, Home-Geste, Kontrollzentrum, Benachrichtigung, Sperren, Hardwaretastatur trennen: Nach Rückkehr bewegt sich nichts von allein; Menü ist offen.
- [ ] **Systemgesten und Mehrfinger (nativ):** Vier-/Fünf-Finger-Gesten, Kanten-Wischen (Dock, App-Wechsler), Stage Manager, Split View, Pencil-Eingaben, Palm Rejection: Joystick/Aktionstasten bleiben konsistent, kein hängender Finger (pointercancel/lostpointercapture treten real auf).
- [ ] **Menüfokus (GMA-P1-08) mit Hardwaretastatur:** Enter öffnet das Menü, Fokus liegt auf „Weiterspielen“, Tab/Shift+Tab verlassen den Dialog nicht, Esc schließt, Fokus kehrt zurück; mit VoiceOver wird der Dialog als Dialog angesagt und der Hintergrund nicht erreicht.
- [ ] **Einsteigen/Aussteigen (GMA-P1-03):** Einsteigen funktioniert nicht durch Zäune/Wände (Zaun der Testkarte bei x 1000–1120, y 860–868); Aussteigen wählt sinnvolle Seite, auch dicht an Wänden und am Kartenrand.
- [ ] **Renderer:** Safari nutzt WebGL (kein Canvas-Fallback) – Anzeige im Safari-Web-Inspector prüfen; Bildrate WebGL vs. Canvas notieren.
- [ ] **Canvas-Auflösung (V10):** Schärfe auf Retina beurteilen; erst danach über Änderung entscheiden.
- [ ] **Zurück-/Vorwärts-Cache und Neuladen:** Seite verlassen und per Zurück öffnen: Spiel startet sauber, keine doppelte Steuerung.

## P2.1.1 – Korrekturrunde nach Codex-Review (03.12.2026, Version 0.3.1-prototype)
Umgebung: Linux-Container, Chromium (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`), Playwright 1.65.2. Die Ergebnisse zu 0.3.0 oben bleiben unverändert (historisch).

| Befehl | Ergebnis |
|---|---|
| `npm run check` (Typprüfung, Unit-Tests, Produktions-Build inkl. „keine Testschnittstelle“) | bestanden; 9 Dateien, **240 Unit-Tests** (vorher 225; +15 in `tests/unit/providers.test.ts`) |
| `npm audit` | 0 Schwachstellen |
| `CI=true npx playwright test --project=chromium-desktop --project=chromium-ipad-landscape --project=chromium-canvas-fallback --retries=0 --workers=3 --trace off` | **221/221 bestanden**, 0 Wiederholungen, 3,1 min (Produktions-Build über `prod.spec.ts` enthalten) |

**Neue Tests:** Unit R02 (5: Codex-Konfiguration in beiden Reihenfolgen, Abstand, nicht erreichbares näheres Fahrzeug, Fahrzeug vs. Anbieter, Gleitkomma-Rauschen), R03 (2), R05 (9). Browser (`tests/e2e/cross/providers.spec.ts`): R01 (Enter nach Dialog mit Tab-Fokus, Escape, Fokusrückgabe und mehreren Wiederholungsimpulsen; Enter auf „Menü“; Leertaste), R03 (Kamera/Welt stehen), R04 (568 × 320 und 1180 × 820).

**Gegenproben auf dem fehlerhaften Stand `b96403b`** (Quellcode von HUD, Kern, Schleife, Szene, CSS und Kartenvalidierung zurückgesetzt, neue Tests unverändert; nur das Feld `camera` der Testschnittstelle blieb): Unit: 12 neue Tests schlagen fehl (R05 ×8, R03 ×2, R02 ×2). Browser (`chromium-desktop`, 6 neue Tests): 4 schlagen fehl (R01 Enter nach Dialog, R01 Enter auf „Menü“, R03 Kamera, R04 568 × 320), 2 bestehen (R01 Leertaste: war nie fehlerhaft, dient als Regressionsschutz; R04 1180 × 820). Nach Wiederherstellung der Korrektur bestehen alle.

**Nicht ausgeführt:**
- **WebKit-Projekt** lokal (Download blockiert/Browser nicht installiert); muss in der GitHub-CI für den neuen Commit grün sein.
- **Physisches iPad** (Hardwaretastatur, Safe Areas, Touch-Bedienung des Dialogs bei kleiner Höhe).
- Gegenprobe zu R02 im Browser: R02 ist nur per Unit-Test abgesichert (Kartenreihenfolge ist im Browser nicht veränderbar).
- Automatisierte Prüfung der Kamera erfasst Position der Kamera, nicht Pixel.

## P2.2.1 – Mathematische Basisengine (04.12.2026, Version 0.4.0-prototype)
**Lokal ausgeführt:** `npm ci` (0 Sicherheitslücken), `npm run typecheck` (strict, ohne Befund), `npm test` (299 Unit-Tests bestanden, davon 59 neue Mathematik-Tests in `math-engine.test.ts`, `math-validation.test.ts`, `math-generators.test.ts`), `npm run build` (Produktionsbuild inkl. `verify-prod-build.mjs`: „dist enthält keine Testschnittstelle“), `npm audit` (0 vulnerabilities).

**Generatorprüfungen:** 5 Familien × 3 Stufen × 1000 = 15 000 deterministische Instanzen; je Instanz geprüft: Reproduzierbarkeit (erneute Erzeugung byteweise identisch), unabhängige Referenzberechnung aus den Aufgabenparametern (separate BigInt-Implementierung mit eigenem Ausdrucksparser, `tests/unit/mathReference.ts`), Parameter- und Definitionsbereichsgrenzen, Varianten- und Vorzeichenabdeckung (positiv/negativ/null), Formregeln, Fingerprints (Inhaltsduplikate erhalten denselben Fingerprint) und mathematische Korrektheit sämtlicher Gleichungsketten der Musterlösungsschritte. Zusätzlich Coverage-Prüfungen (null als Faktor/Dividend/Ergebnis, unechte Brüche, ganzzahlige und negative Ergebnisse, kgN ≤ 120, Zielnenner ≤ 120) und Gegenproben, die absichtlich fehlerhafte Vorzeichenlogik, entfernte Kürzungsprüfung, ignorierte Punkt-vor-Strich-Regel, falsche Zielnenner und falsche Gleichungsketten erkennen müssen (alle erkannt).

**Nicht ausgeführt (Sandbox-Einschränkung, wahrheitsgemäß):** Die Playwright-Browser-Tests (Chromium, Canvas-Fallback, WebKit) konnten lokal nicht gestartet werden – der Sandbox fehlen Systembibliotheken für die Browser (`libglib-2.0.so.0` u. a.), Root-Rechte zur Installation sind nicht vorhanden. Da kein Spielcode `src/math` importiert und sich Spielverhalten und E2E-Tests nicht ändern, ist das Risiko gering; die GitHub-CI des Pull Requests muss die Browser-Projekte bestätigen. Physischer iPad-Test: nicht Teil dieses Pakets.

**Reviewstatus:** unabhängiges Codex-Review und fachliche Abnahme durch den Game Director offen; keine Freigabe.

## P2.2.1.1 – Nachbesserung Mathematikengine (04.12.2026, Version 0.4.1-prototype)
Lokal ausgeführt (Node ≥ 22, Sandbox); tatsächliche Ergebnisse:
- `npm ci`, `npm run check` (Typprüfung, Unit-Tests, Produktionsbuild, Build-Trennung): erfolgreich; **341 Unit-Tests bestanden**.
- **15 000 Generatorinstanzen** (5 Familien × 3 Stufen × 1000 Seeds) mit unabhängiger BigInt-Referenz geprüft: Referenzwert, präsentierter Ausdruck gegen Parameter, jedes Formelsegment der Musterlösung, Behauptungsprüfung (Kürzen/Teilbarkeit/Null/Erweitern), Texte, Hinweise, Familiengrenzen, Abbildung, Validator inkl. Falschform-Eingaben, JSON-Rundlauf, Determinismus.
- **Variantenabdeckung** (je 1000 Seeds, exakte Variantenmenge verlangt): INT-01 St. 2 Höhe 252 / Temperatur 223 / Zahlengerade 263 / Kontostand 262; INT-02 St. 1 Mul 503 / Div 497, St. 2 gesamt 503 / gleichmäßig 497; INT-03 St. 3 Klammer-Produkt 353 / Klammer-Division 333 / Klammer-Produkt-Minus 314; FRAC-01 St. 1 Kürzen 493 / Erweitern 507, St. 2 Zielnenner 518 / Bruchteil 482; FRAC-02 St. 1 negativ 250 / null 246 / ganzzahlig 258 / Standard 246, St. 2 Wanderung 474 / negativ 103 / null 208 / Standard 205 / ganzzahlig 10, St. 3 ganzzahlig 68 / Standard 891 / null 41.
- **Gegenproben:** `npm run test:mutations` – 10 von 10 Mutationen am Produktcode (G1 Number-Kreuzprodukt in `valueEq`; G2 Math.abs am Originalnenner; G3 `integer` akzeptiert wertgleiche Formen; G4 falsche „vollständig gekürzt“-Behauptung; G5 Dezimal-Grenzprüfung vor dem Kürzen; G6 Sonderregel Punkt mit drei Nachkommastellen; G7 Variante im Fingerprint; G8 FRAC-02 Zähler = Nenner; G9 FRAC-01 Stufe 3 ohne Kürzungsfilter; G10 pauschaler INT-01-Hinweis) werden von mindestens einem Test erkannt; die Mutationen laufen in einer temporären Kopie, das Arbeitsverzeichnis bleibt unverändert.
- `npm audit`: 0 Schwachstellen. `git diff --check`: sauber.
- Playwright lokal: 221 Tests bestanden (chromium-desktop, ipad, canvas). **WebKit lokal nicht ausgeführt** (Systembibliotheken fehlen); GitHub-CI für den neuen Commit siehe PR.
- **Grenzen der Prüfung:** Natürliche Sprache der Texte und Hinweise wird nur regelbasiert geprüft (verbotene Muster, Pflichtbestandteile), nicht inhaltlich vollständig; die Mathematik ist nicht fachlich freigegeben.

## P2.2.1.2 – Restkorrekturen nach Abschlussreview von PR #5 (04.12.2026, Version 0.4.2-prototype)
Lokal ausgeführt (Node ≥ 22, Sandbox); tatsächliche Ergebnisse:
- `npm ci`, `npm run check` (Typprüfung strict, Unit-Tests, Produktionsbuild inkl. Build-Trennung): erfolgreich; **344 Unit-Tests bestanden** (davon 104 Mathematik-Tests in `math-engine.test.ts`, `math-validation.test.ts`, `math-generators.test.ts`).
- **15 000 Generatorinstanzen** (5 Familien × 3 Stufen × 1000 Seeds) bestanden alle bestehenden Prüfungen; zusätzlich prüfen die Generatorprüfungen jetzt systematisch die Klammerwertgrenze aller drei INT-03-Stufe-3-Muster (T53) und den Gegenzahlen-Hinweis (T52).
- **Neue Regressionstests:** R06 – `review/493` und `review/721` (Klammerwert ≠ 0) plus 1000 Seeds über alle Stufe-3-Varianten; R07 – `taskFingerprint(task)` = gespeicherter Fingerprint, Änderung allein von Seed/Generator-ID/Stufe/Variante/Hinweisen/Musterlösung ändert den öffentlichen Fingerprint nicht, identische Präsentation (`review/41`/`review/54`) gleicher Fingerprint, verschiedene Aufgaben bleiben unterscheidbar; R08 – `review/48` (St. 1), `review/131` (St. 2), `review/110` (St. 3) mit Gegenzahlen-Hinweis plus systematische Stichprobe über alle Stufen.
- **Gegenproben:** `npm run test:mutations` – 10 von 10 Mutationen erkannt, jeweils mit tatsächlich fehlgeschlagenen Tests aus dem JSON-Bericht (G1: 2, G2: 14, G3: 15, G4: 4, G5: 1, G6: 2, G7: 1, G8: 4, G9: 2, G10: 5 von 104 Tests); Exit-Code 0. **Kontrollprobe:** defekte Vitest-Konfiguration nach bestandener Baseline wird als Infrastrukturfehler klassifiziert (kein „ERKANNT“); zusätzlich extern verifiziert: defekte Konfiguration am Ausgangsstand → Fehlermeldung und Exit-Code 2.
- `npm audit`: 0 Schwachstellen. `git diff --check`: sauber.
- **Nicht ausgeführt (Sandbox-Einschränkung):** Playwright-Browser-Tests lokal nicht startbar (fehlende Systembibliotheken); die GitHub-CI von PR #5 muss die Browser-Projekte bestätigen. Keine erneute unabhängige 15 000er-Stichprobe und keine erneute vollständige KaTeX-Prüfung entwickelt.
- **Grenzen der Prüfung:** unverändert – natürliche Sprache nur regelbasiert geprüft; Mathematik nicht fachlich freigegeben; Nachprüfung konzentriert sich auf R06/R07/R08/R10.

## P2.2.1.3 – Zwei Restkorrekturen nach Review `pullrequestreview-6193382988` (04.12.2026, Version 0.4.3-prototype)
Lokal ausgeführt (Node ≥ 22, Sandbox); tatsächliche Ergebnisse:
- `npm run check`: Typprüfung strict, **344/344 Unit-Tests**, 15 000 Generatorinstanzen bestanden, Produktionsbuild ok.
- **R06:** `review/493` und `review/721` erneut geprüft – Klammerwerte −1 bzw. 1 (nie null), deterministisch regenerierbar; alle Stufe-3-Varianten systematisch in den Generatorprüfungen abgedeckt.
- **R10:** `npm run test:mutations` – 10/10 Mutationen erkannt, jeweils mit namentlich nachgewiesenem zuständigen Test und Assertionfehler/Produktcode-Fehler; Gegenprobe 1 (unveränderter Code: zuständige Tests grün, pro Mutation einzeln verifiziert), Gegenprobe 2 (Produktcodefehler → Erkennung, siehe G1–G10), Gegenprobe 3 (sachfremder Fehlschlag → keine Erkennung), Gegenprobe 4 (werfender beforeEach-Hook → keine Erkennung, Infrastrukturfehler), Gegenprobe 5 (defekte Konfiguration → Exit 2), Gegenprobe 6 (fehlender Bericht → Infrastrukturfehler), Gegenprobe 7 (null zuständige Tests → Infrastrukturfehler). Gesamtexit 0.
- `npm audit`: 0 Schwachstellen. `git diff --check`: sauber. Browser-Tests nicht lokal wiederholt – GitHub-CI von PR #5.

## P2.2.1.4 – Bewusste Umfangsänderung (04.12.2026, Version 0.4.4-prototype)
Nach Review `pullrequestreview-6194847897` (R10 offen, nur Hilfsskript betroffen) entfernt der Game Director das automatische Mutationsskript bewusst aus dem Projektumfang: `scripts/mutation-checks.mjs` und `test:mutations` entfallen, R10 wird **nicht** als technisch repariert dargestellt, sondern die Anforderung wurde aufgehoben (DECISIONS.md D23). Manuelle Gegenproben bleiben situativ möglich, sind aber kein Pflichtbestandteil.
Lokal ausgeführt: `npm run check` – Typprüfung strict, **344/344 Unit-Tests** (alle bestehenden mathematischen Regressionstests erhalten), **15 000 Generatorinstanzen** bestanden, Produktionsbuild ok; `npm audit` 0 Schwachstellen; `git diff --check` sauber. Die früheren Abschnitte mit `test:mutations`-Ergebnissen bleiben als historischer Stand erhalten. Browser-Tests nicht lokal wiederholt – GitHub-CI von PR #5.

## P2.2.2 – Größen, Jahrgangsstufe 5 (04.12.2026, Version 0.5.0-prototype)
Ausgangspunkt: main-Commit `5524e46` (Basisengine 0.4.4-prototype). **Lokal ausgeführt – nicht unabhängig
nachgeprüft, nicht fachlich abgenommen.** Keine neuen Abhängigkeiten, kein Mutationsskript (D23).

### Tatsächlich ausgeführte Befehle und Ergebnisse
| Befehl | Ergebnis |
|---|---|
| `npm ci` | erfolgreich (Lockfile unverändert, keine neuen Pakete) |
| `npm run typecheck` (`tsc --noEmit`, strict) | ohne Fehler |
| `npm test` (`vitest run`) | **383/383 Unit-Tests bestanden** (13 Dateien); davon **39 neue Größen-Tests** in `tests/unit/math-generators-gro.test.ts`, die übrigen 344 unverändert |
| `npm run build` (tsc, vite build, `verify-prod-build`) | erfolgreich; Produktionsbundle ohne Testschnittstelle |
| `npm run check` | erfolgreich (Typprüfung, Tests, Build) |
| `npm audit` | **0 Schwachstellen** |
| `git diff --check` | keine Whitespace-Fehler |

### Umfang der Generatorprüfungen
- **15 000 neue Instanzen**: 5 Familien × 3 Stufen × 1000 Seeds (`canonicalSeed`), je Instanz:
  Determinismus (zweiter Aufruf byteweise gleich), verlustfreier JSON-Rundlauf, Fingerprint-Format,
  unabhängiger Erwartungswert, alle Gleichungsketten der Musterlösung, Dreisatzverhältnis, Varianten- und
  Familiengrenzen, Textregeln, Darstellbarkeit und Validierung der richtigen Antwort.
- **Zusammen mit P2.2.1: 30 000 reguläre Generatorprüfungen.**
- Variantenabdeckung: alle 32 vorgesehenen Varianten treten je Familie und Stufe auf; jede mindestens 20-mal
  (geprüft über 1000 Seeds), alle fünf Größenarten in M05-GRO-02 Stufe 1 und M05-GRO-01 Stufe 2.
- Fingerprint-Vielfalt: mehr als 200 verschiedene Aufgaben je Familie und Stufe, ausgenommen M05-GRO-04
  (bewusst kleiner Aufgabenraum: mehr als 60).

### Unabhängige Referenzprüfung
`tests/unit/mathReference.ts` wurde um eine zweite, vom Produktcode unabhängige Grundlage erweitert:
- eigene Einheitentabelle mit BigInt-Faktoren (nicht `src/math/units.ts`),
- eigener Tokenizer und Auswerter für Größenformeln (Punkt vor Strich, `\text{…}`-Einheiten, `\tfrac`, ≙),
- eigene Erwartungswertberechnung je Familie aus den Aufgabenparametern,
- eigener Dezimalformatierer (`formatRatGerman`) zum Vergleich der angezeigten Werte.

Geprüft wird unter anderem:
- **Gleichungsketten der Musterlösung**: jedes „=“-Segment muss dieselbe Größenart und denselben exakten Wert in der
  Basiseinheit haben; Endwert und Größenart müssen zum erwarteten Ergebnis passen.
- **Dreisatzzeilen**: alle „a ≙ b“-Zeilen müssen dasselbe exakte Verhältnis haben; die letzte Zeile muss das Ergebnis
  nennen; die ersten beiden Mengen müssen der gegebenen Anzahl bzw. 1 entsprechen (Stufen 1 und 2).
- **Amtliche Umrechnungszahlen**: die Produkttabelle und die Referenz werden gegen die Zahlen aus GI 5 S. 6–7
  geprüft (100, 10, 1000, 24, 60) und gegen die amtlichen Beispiele (3,23 € = 323 ct; 6721 ct = 67,21 €;
  3/4 h = 45 min; 0,5 min = 30 s; 72 h = 3 d; 1/4 t = 250 kg; 1,5 kg = 1500 g; 450 cm = 45 dm; 3 km = 300 000 cm;
  1,35 m = 135 cm; 50 cm = 0,5 m; 0,5 l = 500 ml; 25 hl = 2500 l; 3/4 l = 750 ml).
- **Verwechslungsschutz**: 1,5 h = 90 min (nicht 150 min); 2,30 € = 230 ct (nicht 203 ct); 100 min = 5/3 h.
- **Sensitivitätsproben des Prüfers**: falsche Ketten (2 kg = 2500 g), Größenartwechsel (1 kg = 100 cm),
  falsche Faktoren (1 h = 100 min), falsche Maßstabsrechnung (100000 cm : 4 cm = 24000) und falsche
  Dreisatzschreibweise (`=` statt ≙) werden erkannt.
- **Single-Choice**: genau eine richtige Option je Aufgabe (über die unabhängig bestimmte richtige Antwort), vier
  eindeutige Texte, IDs A–D, `expected` = Index der richtigen Option, `expectedChoiceId` = deren ID, unbekannte IDs
  → `invalid_input`, falsche ID → `incorrect`, Fingerprint unabhängig von der Position der richtigen Antwort.

### Nicht ausgeführt
- **Playwright-Browser-Tests** wurden nicht lokal wiederholt: Der Spielcode ist unverändert, die Änderungen betreffen
  ausschließlich `src/math/` und Tests. Der Status der fünf CI-Pflichtjobs wird über GitHub Actions geprüft.
- Kein unabhängiges Review (Codex) und keine fachliche Abnahme (Game Director) – der Bericht behauptet beides nicht.
- Keine visuelle Prüfung der amtlichen PDFs (nur Volltextextraktion, siehe CURRICULUM_SOURCES.md).

## P2.2.2.1 – Korrekturen der Größen-Generatoren (04.12.2026, Version 0.5.1-prototype)
Ausgangspunkt `3631269b`. **Lokal ausgeführt – nicht unabhängig nachgeprüft, nicht fachlich abgenommen.**

| Befehl | Ergebnis |
|---|---|
| `npm ci` | erfolgreich |
| `npm run check` (Typprüfung, Tests, Build) | erfolgreich: **412/412 Unit-Tests** (14 Dateien), davon **29 neue gezielte Tests** in `tests/unit/math-generators-gro-review.test.ts`; bestehende 30 000 Generatorprüfungen unverändert bestanden |
| `npm audit` | 0 Schwachstellen |
| `git diff --check` | sauber |

Gezielte Regressionen: `convertQuantity` (t ↔ kg, rationale Werte, gleiche Einheit, Größenartfremdes, kontrollierte Ablehnung), fachliche Referenz je GRO-01-Vorlage, Größenordnungsabstand der Optionen, Zeitfaktoren, GRO-02-Sachkontext (2 km 350 m = 2,35 km), Film- und Kabelaufgaben, Tabellenzellen gegen Parameter, verschiedene Dreisatz-Tabellenzeilen, Plausibilitätsrichtung (mehr/weniger), beide Maßstabsrichtungen (`1 : ?`, `? : 1`), Zieleinheitszugriff, Dativformen, `choices: null` im Fingerprint, die im Review genannten Seeds. Keine KaTeX-Massenprüfung, keine zusätzlichen 30 000 Stichproben, Browser-Tests nicht lokal wiederholt (Spielcode unverändert); GitHub-CI siehe PR #6.

## P2.2.2.2 – Gezielte Restkorrekturen (04.12.2026, Version 0.5.2-prototype)
Ausgangspunkt `541bce5`. Review `pullrequestreview-6197936882`: nur R01, R02, R09; R03–R08 unberührt. **Lokal ausgeführt – nicht unabhängig nachgeprüft, nicht fachlich abgenommen.**

| Befehl | Ergebnis |
|---|---|
| `npm run check` (Typprüfung, Tests, Build) | erfolgreich: **417/417 Unit-Tests**, davon **5 neue gezielte Tests** in `tests/unit/math-generators-gro-review.test.ts`; bestehende 30 000 Generatorprüfungen unverändert bestanden |
| `npm audit` | 0 Schwachstellen |
| `git diff --check` | sauber |

Gezielte Regressionen (Review 6197936882): GRO-01-Hinweise enthalten keine Optionsliste (insbesondere nicht die richtige Antwort an erster Stelle; Gegenprobe mit dem alten Hinweis von `M05-GRO-01#2#0` schlägt fehl), GRO-02-Sachkontext-Hinweis lautet „350 m = (350 : 1000) km = 0,35 km“ und keine Vorlage setzt eine Maßzahlrechnung einer Größe gleich (Gegenprobe mit „350 m sind 350 : 1000 = 0,35 km“ aus `M05-GRO-02#3#15` wird erkannt), Geldvalidierung über den öffentlichen Validator `validateAnswer` (erwartet 22,50: „22,5“, „22,50“ und „22.5“ correct; „22,51“ und „22,49“ incorrect). Keine neuen Generatorstichproben, Browser-Tests nicht lokal wiederholt; GitHub-CI siehe PR #6.

## P2.2.3 – Geometrie und SVG-Abbildungen (05.12.2026, Version 0.6.0-prototype)
Ausgangspunkt `5bf70a4`. **Lokal ausgeführt – nicht unabhängig geprüft, nicht fachlich abgenommen.**

| Befehl | Ergebnis |
|---|---|
| `npm ci` | erfolgreich |
| `npm run check` (Typprüfung, Tests, Build, `verify-prod-build`) | erfolgreich: **474/474 Unit-Tests** (16 Dateien), davon **57 neue** (`math-generators-geo.test.ts` 55, `geometry-report.test.ts` 2); Build ohne Testschnittstelle |
| `npm audit` | 0 Schwachstellen |
| `git diff --check` | sauber |
| Build-Trennung | im `dist`-Ordner kommen weder Renderer, Abnahmebericht, Netz-/Schrägbildcode noch Geometrie-Generatoren vor (Suche nach `renderFigure`, `svgRenderer`, `data-art`, `pruefeNetz`, `GEO-01`: je 0 Treffer); kein Modul außerhalb von `src/math` und `src/geometry` importiert diese |
| `GMA_CHROMIUM=/opt/pw-browsers/chromium node scripts/geometry-visual-check.mjs <Ordner>` | 38 Abbildungen × 3 Fensterbreiten (iPad quer 1180, iPad hoch 820, schmal 390): Text innerhalb des Bildes, keine Überlappung, Schrift ≥ 11 px, keine Skripte – „Keine Auffälligkeiten.“; Screenshots stichprobenartig angesehen |

Inhalt der neuen Tests: Registry (9 Familien, Themen, Profil), 27 Kombinationen × 1 000 Instanzen (Referenz aus der Abbildung, Gleichungsketten, Texthygiene, Figurdaten, SVG, Parser, Determinismus, JSON-Rundlauf, Fingerprint, erwartete Variantenmenge), Formen der Abbildungen (Parallelogramm, Trapez, Drachenviereck, Raute, außen liegende Höhe, Netze und alle 64 Gürtel-Netze je Körper, Schrägbilder), Flächeneinheiten (49 Paare, Grenzfälle, Größenartfehler, bestehende Umrechnungen), strukturierte Zieleinheit, 12 Gegenproben, Aktualität des Abnahmeberichts. Die bestehenden Tests wurden nur für die Registrierung angepasst (`math-generators.test.ts`, `math-generators-gro.test.ts`: Prüfung der ersten zehn Familien statt aller).

**Nicht ausgeführt bzw. nicht möglich:** Playwright-E2E (Chromium, Canvas-Fallback, WebKit) lokal nicht wiederholt (Spielcode unverändert; GitHub-CI siehe PR); visuelle Prüfung nur in Chromium, nicht in WebKit/auf dem iPad; keine Quellenprüfung (CURRICULUM_SOURCES.md); keine unabhängige Prüfung und keine fachliche Abnahme. Neuerzeugung des Abnahmeberichts nach jeder Code- oder Versionsänderung: `GMA_WRITE_REPORT=1 npx vitest run tests/unit/geometry-report.test.ts`.

## P2.2.3.1 – Geometriekorrekturen (05.12.2026, Version 0.6.1-prototype)
Neue Datei `tests/unit/geo-review-regression.test.ts` (20 Tests) mit den Review-Seeds (`review-0`, `review-2`, `review-3`). Gegenproben: alter Wortlaut (K01/K04), Raster unter der Füllung (K02), Tausch `bc`/`ac` der ersten beiden Netzflächen sowie jede Einzelvertauschung in allen 128 Gürtel-Netzen – Produktionsprüfung **und** unabhängige Referenz (`referenzZuordnung`, ohne `pruefeNetz`) erkennen sie (K03), umgekehrtes Sweep-Flag erzeugter Winkelbögen (K05), berührende bzw. aus der konkaven Figur ragende Aussparungen (K06). Gegen den Code von 0.6.0 laufen 15 der 20 Tests rot; K05 gegen die alte `geoChecks.ts` ebenfalls. Visuelle Prüfung nur der betroffenen Abbildungen (Chromium, 820 px): L-Figur, Raster, gedrehte Figur A₁–A₃ mit rechten Winkeln, Quadernetz. Der Raster-Test sichert die wirksame Zeichenreihenfolge; die Sichtbarkeit wurde zusätzlich im Browser geprüft.

## P2.2.4 Teil A – Terme und Termumformungen (05.12.2026, Branch vibe/p2-2-4-terme-gleichungen-fc3636)
Neu: `tests/unit/math-generators-alg.test.ts` (20 Tests) und `tests/unit/algReference.ts` (unabhängige Referenz: eigene BigInt-Brucharithmetik, eigener rekursiver Ausdruckauswerter für lineare Terme in der Schulgrammatik inkl. deutschem Dezimalkomma, Multiplikationspunkt, typografischem Minus, Klammern, impliziter Multiplikation wie „5x“; Normalisierung auf a·x + b; Gleichungskettenprüfung; T₁/T₂-Einsetzung). Angepasst: `tests/unit/math-generators-geo.test.ts` (Registry-Slice 10–19 statt 10–Ende).

| Prüfung | Ergebnis |
|---|---|
| `npm ci` | erfolgreich, 0 Schwachstellen |
| `npm run check` (Typprüfung, Tests, Build, `verify-prod-build`) | erfolgreich: **514/514 Unit-Tests** (18 Dateien), davon 20 neue; Build ohne Testschnittstelle |
| `git diff --check` | sauber |
| Generatorprüfungen | 2 Familien × 3 Stufen × 1 000 = **6 000 neue Instanzen** (insgesamt 36 000): Termwerte und Vorzeichen (unabhängig nachgerechnet aus `params`), Rechenreihenfolge/Klammern, Wertetabellen (Zellen aus Parametern rekonstruiert, genau eine gesuchte Zelle, keine doppelten Einsetzwerte), Termnormalisierung/Äquivalenz strukturell (nie Einzelwerte), Eindeutigkeit aller Antwortoptionen (keine äquivalenten Doppelantworten), Gegenbeispiel-Differenzen, Lösungsketten (inkl. T₁/T₂), öffentlicher Validator (`validateAnswer`, `validateChoiceAnswer`; Ganzzahlform erzwingt `needs_form`), Determinismus, JSON-Rundlauf, Fingerprint-Rekursion |
| Fingerprints | 12 Basis-Seeds vor P2.2.4 unverändert (Regressionstest); `AnswerChoice.formula` geht nur bei Vorhandensein in den Hash ein |
| Gegenproben | 7: Vorzeichenfehler in der Klammer, falsches Ausmultiplizieren (4(x+3)=4x+3), mutierter Tabellenwert, äquivalente Doppelantworten, Einzelwert-Gleichheit begründet keine Äquivalenz, falsche Antwortposition, wahre und falsche Schülerbehauptung in `fehler-erkennen` |
| Abnahmebeispiele | `docs/abnahme/P2.2.4-terme-gleichungen.md` aus dem tatsächlichen Code erzeugt (6 reguläre, 7 Spezialbeispiele) |

**Nicht ausgeführt bzw. offen:** Playwright-E2E lokal nicht wiederholt (Spielcode unverändert); keine unabhängige Prüfung (Codex) und keine fachliche Abnahme; PDFs der Grundlegenden Inhalte 6 und des Zeichenkatalogs nicht heruntergeladen. Teil B (M06-ALG-03, Gleichungen) folgt auf demselben Branch.

## P2.2.4 Teil B – Gleichungen und Gesamtabschluss (05.12.2026, 0.7.0-prototype)
Neu: `tests/unit/math-generators-alg-b.test.ts` (10 Tests); `tests/unit/algReference.ts` um \tfrac-Tokenisierung erweitert. Angepasst: `tests/unit/math-generators-alg.test.ts` (Registry-Slice 19–21 für Teil A, da M06-ALG-03 folgt).

| Prüfung | Ergebnis |
|---|---|
| `npm ci` | erfolgreich |
| `npm run check` (Typprüfung, Tests, Build, `verify-prod-build`) | erfolgreich: **524/524 Unit-Tests** (18 Dateien), davon 30 neue für P2.2.4 (20 Teil A, 10 Teil B); Build ohne Testschnittstelle, keine Spielintegration, keine neuen Abhängigkeiten |
| `npm audit` | 0 Schwachstellen |
| `git diff --check` | sauber |
| Generatorprüfungen gesamt | **66 000**: bestehende 57 000 (P2.2.1 15 000, P2.2.2 15 000, P2.2.3 27 000) + 9 000 neu aus P2.2.4 (Teil A 6 000, Teil B 3 000). Teil B: exakte Lösung aus den Parametern nachgerechnet, Probe, Grundmengenmitgliedschaft (ℕ ohne null, ℤ, ℚ), zulässige Lösungsstrategie, korrekte Umkehroperationen, gültige Äquivalenzumformungen (keine Division durch null), eindeutige Antwortoptionen, öffentlicher Validator (number/fraction/single_choice, `needs_form` bei ungekürzten Brüchen), Determinismus, JSON-Rundlauf, Fingerprints |
| Fingerprints | 12 Basis-Seeds vor P2.2.4 unverändert (Teil-A-Test); 6 Teil-A-Seeds und 3 Teil-B-Seeds gegenüber dem Teil-A-Stand unverändert (Teil-B-Regressionstest) |
| Gegenproben Teil B | 5: Division durch null (Referenz wirft; a = 0 ausgeschlossen), Lösung außerhalb der Grundmenge (2x = 5 über ℤ/ℚ/ℕ-Mitgliedschaft), fälschlich leere Lösungsmenge (mutierte Grundmenge/loesungsmenge wird gemeldet), falsche Umkehroperation (| − 5, | + 7, | : 4 statt | : 2), fehlerhafte Äquivalenzumformung/falsche Probe (Kettenprüung) |
| Abnahmebeispiele | `docs/abnahme/P2.2.4-terme-gleichungen.md` um drei reguläre Gleichungsaufgaben (Stufen 1–3) und Spezialbeispiele (Grundmengenprüfung, leere Lösungsmenge inkl. null über ℕ, Bruchlösung, Dezimallösung mit negativem Koeffizienten, Zahlrätsel rückwärts, Sachaufgabe) ergänzt |

**Nicht ausgeführt bzw. offen:** keine zusätzliche flächendeckende Stichprobe und keine lokale vollständige Wiederholung der Spiel-Browser-Tests (Spielcode unverändert); keine unabhängige Prüfung (Codex) und keine fachliche Abnahme; PDFs der Grundlegenden Inhalte 6, des Zeichenkatalogs und der ISB-Übersicht Gleichungen nicht heruntergeladen. P2.2.4 war bis dahin nicht freigegeben (historischer Stand; inzwischen abgeschlossen, freigegeben, gemergt und deployed).

## P2.2.4.2 – Algebra-Restkorrekturen (05.12.2026, 0.7.2-prototype)
| Prüfung | Ergebnis |
|---|---|
| `npm run check` | erfolgreich: **541/541 Unit-Tests** (19 Dateien), Build und `verify-prod-build` |
| Generatorprüfungen | bestehende 66 000 unverändert bestanden; keine zusätzliche Stichprobe |
| Neue Gegenproben | K01: `T(9) = 5x + 3`, `T(9) = 47`, `T(8) = 5 · 9 + 3`, `T(9) = 5 · 8 + 3 = 43` (T(x) = 5x + 3); K02: vertauschte Formeln, veränderter Zahlenwert und geänderte Behauptung; K04: fehlende Gebührenangabe, „verschieden schwer“, fehlendes „vollständig“, „unterschiedlich groß“, vertauschte Zahlen, alter Fass-Text; K05: altes Format (alle Werte außerhalb von ℤ), Beispiel `{2}, {2,5}, ∅, {3}` zulässig, doppelte Option, fehlende rechnerische Lösung, widersprüchliche Formel |
| Wirksamkeit | gegen den Produktionsstand 0.7.1 schlagen die neuen K02-, K04- und K05-Tests fehl |
| Fingerprints | nur M06-ALG-03/L3/Seed `c` bewusst geändert (neuer Sachtext) |
| Nicht ausgeführt | vollständige Spiel-E2E-Tests, erneute Geometrie- und Lehrplanprüfung (nicht im Auftrag) |

## P2.2.4.3 – Letzte Restkorrekturen (0.7.3-prototype)
`npm run check`: 545/545 Unit-Tests; bestehende 66 000 Generatorprüfungen bestanden; `npm audit` 0, `git diff --check` sauber. Rangverteilung nicht leerer Grundmengenaufgaben (4 000 Seeds, Ablenker aus G kleiner / größer / Randfall nur oberhalb): ℕ 65 / 77 / 16, ℤ 82 / 85 / 0. Gegenproben: alter Fass-Lösungsweg und ausschließliche Auswahl x + 1 werden abgelehnt. Nicht ausgeführt: Spiel-E2E lokal, Geometrie-/Lehrplanprüfung.

## Phase 2 – P2.2.5 Teil A: Direkte Proportionalität (06.12.2026)
Umgebung: Linux-Container, Node 22.23.5, npm 10.9.9, TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2. Branch `vibe/p2-2-5-proportionalitaet-25f40c`, Version 0.7.3-prototype (keine Versionsanhebung in Teil A).

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Installation aus Lockfile | `npm ci` | 46 Pakete, 0 Schwachstellen |
| Typprüfung | `npm run typecheck` | bestanden |
| Unit-Tests | `npm test` | 575 Tests in 22 Dateien bestanden (545 vorher + 30 neue) |
| Produktions-Build inkl. Build-Trennung | `npm run build` | bestanden; `dist` enthält keine Testschnittstelle |
| Gesamtprüfung | `npm run check` | bestanden |
| Abhängigkeiten | `npm audit` | 0 Schwachstellen |
| Whitespace-/Konfliktprüfung | `git diff --check` | keine Befunde |

**Neue Generatorprüfungen (6000 Instanzen):** `tests/unit/math-generators-prop.test.ts` prüft 2 Familien × 3 Stufen × 1000 Seeds. Je Instanz: Determinismus (Fingerprint, Text, Parameter, Erwartungswert), verlustfreier JSON-Rundlauf, Unabhängigkeit des Fingerprints vom Seed, tatsächliches Auftreten aller vorgesehenen Varianten, Mindestvielfalt (≥ 300 verschiedene Fingerprints je Familie und Stufe, ≥ 40 je Variante) und die vollständige Prüfung aus `tests/unit/propChecks.ts`. Zusammen mit den früheren Paketen sind es **72 000 Generatorinstanzen**; Teil B ergänzt auf 75 000.

**Unabhängige Referenz (`tests/unit/propReference.ts`, `tests/unit/propChecks.ts`):** eigene BigInt-Arithmetik und eigene Auswertung der sichtbaren Inhalte – Quotienten aus den Tabellenzellen der Abbildung, Proportionalitätsfaktor aus den Graphpunkten, Auflösen der angezeigten Verhältnisgleichung nach x, Klassifikation jeder Antwortmöglichkeit (Zuordnungsvorschrift über f(0)/f(1)/f(2), Tabellenprüfung über die Quotienten, Gegenbeispiel über die beiden Wertepaare, Graphauswahl über die Ursprungshalbgerade der Abbildung, fehlerhafte Zeile über die Mehrheit der Quotienten). Zusätzlich: alle Lösungsformeln als Gleichheits- bzw. Entspricht-Ketten, Antwortsatz mit Wert und Einheit, Centgenauigkeit der Geldbeträge, Eingeb- und Bewertbarkeit über den öffentlichen Validator, Abbildungsvertrag und – für jede Graphaufgabe – die Beschriftungsgeometrie (alle Labels im viewBox, keine Überlappung).

**Gezielte Gegenproben (`tests/unit/prop-review-regression.test.ts`, 20 Tests, davon 11 Gegenproben):** falscher Quotient in der Tabelle, Division durch null (x = 0), Gerade mit falschem Ursprung, fehlerhafte Graphkoordinaten, vertauschte Verhältnisse in der Antwortauswahl, doppelt richtige Antwortmöglichkeit, falsche Einheitenumrechnung (g statt kg), um Faktor 100 verfälschter Antwortwert, im Aufgabentext verratene Lösung, verfälschte Tabelle, verfälschte Zuordnungsvorschrift. Jede Gegenprobe verändert sichtbaren Aufgabeninhalt bzw. den Antwortvertrag und weist nach, dass die Prüfung den Fehler meldet. Zusätzlich: Teilstriche tragen echte Werte, Ursprungshalbgerade wird nur bei k > 0 durch den Ursprung erkannt, der Abbildungsvertrag lehnt falsche Achsen/Geraden/Punkte/doppelte Kennungen ab, der Renderer zeichnet alle Kennungen und den Ursprung ohne Überlappung, und 15 Fingerprints aus P2.2.1–P2.2.4 sind unverändert (zusätzlich 330 Stichproben gegen den Stand von `main` verglichen).

**Nicht ausgeführt (historischer Stand; O15 inzwischen abgeschlossen, siehe DECISIONS.md):** Browser-Sichtprüfung der Graphen (Chromium startet in dieser Umgebung nicht: `libglib-2.0.so.0` fehlt, `playwright install-deps` benötigt Root-Rechte). Die Vorschauseite und das Prüfskript liegen bereit; die geometrische Beschriftungsprüfung erfolgt ersatzweise rechnerisch für alle Instanzen. Keine Spiel-E2E-Tests (unverändert nicht betroffen), keine erneute Prüfung der Geometrie und Algebra.

## Phase 2 – P2.2.5 Teil B: Prozentrechnung (06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype)
Umgebung: Linux-Container, Node 22.23.5, npm 10.9.9, TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2. Branch `vibe/p2-2-5-proportionalitaet-25f40c`, Version **0.8.0-prototype**. Chromium nicht lauffähig (siehe unten, O16).

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Typprüfung | `npm run typecheck` | ohne Befund |
| Unit-Tests | `npm test` | **594 Tests in 23 Dateien bestanden** (Teil A: 575; +19: 5 `math-generators-prop03.test.ts`, 12 `prop-review-regression.test.ts`, 2 `prop-report.test.ts`) |
| Build | `npm run build` | erfolgreich; `verify-prod-build` bestätigt, dass `dist` keine Testschnittstelle enthält (Build-Trennung unverändert) |
| Sicherheitsprüfung | `npm audit` | 0 Schwachstellen |
| Whitespace/Patches | `git diff --check` | ohne Befund |
| Gesamtprüfung | `npm run check` | Typprüfung, Tests und Build erfolgreich |

**Neue Generatorprüfungen (3000 Instanzen):** `tests/unit/math-generators-prop03.test.ts` prüft M06-PROP-03 × 3 Stufen × 1000 Seeds; zusammen mit den früheren Paketen **75 000 Generatorinstanzen**. Je Instanz: Determinismus (Fingerprint, Text, Parameter, Erwartungswert), verlustfreier JSON-Rundlauf, Unabhängigkeit des Fingerprints vom Seed, tatsächliches Auftreten aller zwölf Varianten, Mindestvielfalt (≥ 300 verschiedene Fingerprints je Stufe, ≥ 40 je Variante) und die vollständige Prüfung aus `tests/unit/propChecks.ts`:
- Nachrechnung **aus dem Aufgabentext** (bzw. bei `prozentstreifen-ablesen` ausschließlich aus dem Streifen): Grundwert, Prozentwert und Prozentsatz werden aus den sichtbaren Angaben gelesen und exakt (BigInt-Brüche) nachgerechnet;
- Antwortvertrag: Prozentzahlenwert ganzzahlig mit `requiredForm = 'integer'`, diskrete Anzahlen ganzzahlig, Geldbeträge centgenau, Antwortsatz enthält den formatierten Wert, öffentlicher Validator akzeptiert die exakte Eingabe;
- Prozentnotation: kein Prozentzeichen ohne Leerzeichen in Text, Hinweisen und Lösungen;
- Prozentstreifen: Datenvertrag (`pruefeProzentstreifenFigur`), gezeichnete Abschnittsbreiten proportional zu den sichtbaren Prozentangaben, alle Beschriftungen im viewBox, keine Überlappung, kein Skript im SVG, Lösung nicht in Abbildung oder Aufgabentext;
- Lösungsformeln als Entspricht- bzw. Gleichheitsketten (`dreisatzPair`, `checkQuantityChain`, `checkSolutionFormula`), Antwortoptionen in ihrer mathematischen Bedeutung.

**Gezielte Gegenproben und Regressionen (12, `prop-review-regression.test.ts`):** vertauschter Grundwert/Prozentwert im Text, Faktor 100 vergessen, Prozentwert als Prozentzahl ausgegeben (`expected = p/100`), falsche Bezugsgröße beim Preisnachlass (neuer statt alter Preis), Division durch null (Grundwert 0), nicht ganzzahlige Personenzahl, widersprüchliche Prozentstreifenbeschriftung (99 % bei Anteil 20 %), durch die Abbildung verratene Lösung, maßstäblicher Streifen mit gesuchtem Prozentsatz, unvollständige Streifenfläche und maßstäbliche Fläche ohne Prozentangabe (Datenvertrag), Überlappung/Überstand der Beschriftung sowie Kennzeichnung der schematischen Darstellung mit gleich breiten Abschnitten. Jede Gegenprobe verändert genau einen sichtbaren Inhalt und weist nach, dass die unabhängige Prüfung den Fehler erkennt.

**Unveränderte bisherige Fingerprints:** Der Abnahmebericht `docs/abnahme/P2.2.5-proportionalitaet.md` wird bei jedem Testlauf aus dem Code neu erzeugt und byteweise mit der eingecheckten Fassung verglichen; die Teil-A-Abschnitte (sechs reguläre und acht Spezialbeispiele mit Seed und Fingerprint) sind unverändert. Die Graphvorschau ändert sich nur in der Versionsangabe.

**Abnahmebeispiele Teil B:** `docs/abnahme/P2.2.5-proportionalitaet.md` enthält jetzt zusätzlich drei reguläre Beispielaufgaben (Stufen 1–3) und acht Spezialbeispiele (schematischer Streifen, Ablesen am Streifen, gesuchter Gesamtstreifen als Grundwert, Größen benennen, Preisnachlass als Prozentsatz, Preissteigerung mit zweitem Schritt, Füllstand mit Hektoliter-Umrechnung, Sportstatistik mit gesuchter Anzahl der Würfe), alle mit Seed und Fingerprint.

**Sichtprüfung im Browser:** `docs/abnahme/P2.2.5-prozentstreifen-vorschau.html` (fünf Fälle, aus dem Code erzeugt) und `scripts/prozentstreifen-visual-check.mjs` liegen bereit. Der Lauf in Chromium war in dieser Umgebung **nicht möglich**: `chromium` und `chrome-headless-shell` brechen mit `error while loading shared libraries: libglib-2.0.so.0: cannot open shared object file` ab (Exit 127), `playwright install-deps` benötigt Root-Rechte. Ersatzweise prüft die Testsuite die Beschriftungsgeometrie rechnerisch für jede der Streifeninstanzen (Lage im viewBox, Überlappung, Schriftgröße 13 px, Proportionstreue der Breiten). Offener Punkt **O16** in DECISIONS.md (historischer Stand; die Sichtprüfung wurde inzwischen durchgeführt, O16 ist abgeschlossen).

## Phase 2 – P2.2.5.1: Proportionalitätskorrekturen (06.12.2026, 0.8.1-prototype)
Umgebung: Linux-Container, Node 22.23.5, Vitest 5.1.2, Chromium (vorinstalliert). Ausgeführt: `npm run check` (632 Unit-Tests in 25 Dateien, darunter die bestehenden 75 000 Generatorprüfungen; Build ok), `npm audit` (0 Schwachstellen), `git diff --check`, gezielte Chromium-Sichtprüfung (`scripts/zuordnung-visual-check.mjs`, `scripts/prozentstreifen-visual-check.mjs`: keine Auffälligkeiten). **Nicht ausgeführt:** vollständige lokale Spiel-E2E-Tests (nur CI), erneute Geometrie-/Algebra-/Lehrplanprüfung.
- Neue Tests: `tests/unit/prop-korrekturen.test.ts` (Regressionen K01–K07 mit Verteilungen über je 1000 Seeds: Rang der Mengenoption, Strichmuster richtig/falsch, Position von x; Fingerprint-Gegenproben; Prüfsumme der 22 früheren Familien) und `tests/unit/prop-mutation.test.ts` (beide Review-Mutationen als Renderer- bzw. Textmutation). Gegen den Vorgängercode `a050ce0` ausgeführt: die K01–K07-Regressionstests schlagen dort fehl, die Mutationsproben (verdoppelte y-Teilstriche; 1500 statt 750 g) werden dort bereits erkannt.
- Tatsächliche Verteilungen (Stichprobe 1000 Seeds/Stufe): Graphauswahl (309 Aufgaben) richtiger Graph je Strichmuster: durchgezogen 77, gestrichelt „8 4“ 74, gepunktet „2 3“ 88, Strich-Punkt 70 (vorher: 309 × durchgezogen); Mengenoption (344 Aufgaben): richtiger Wert kleiner 174, größer 170 (vorher 344 : 0); Gleichungsauswahl (341 Aufgaben): x in allen 1364 Optionen im Nenner (vorher nur bei der richtigen).

## Phase 2 – P2.2.5.3: Letzte Restkorrekturen (06.12.2026, 0.8.3-prototype)
Umgebung wie P2.2.5.2. `npm run check`: **643** Unit-Tests in 25 Dateien (639 + 4 neue) bestanden, Generatorprüfungen unverändert 75 000 Instanzen. Neue Tests: Symmetrie (je Position zwei Zahlen je zweimal, keine Sonderzahl, vier verschiedene Lösungswerte, 341 Aufgaben), Rang-/Positionsverteilung, zwei Gegenproben (altes Muster, Beispiel 2/3, 2/5, 4/3, 4/5 mit Lösungen 12, 15, 4,5, 10). Gegenprobe gegen den Produktionscode von 4a932e9: Symmetrie- und Rangtest scheitern (u. a. „Zahl 4/1 kommt nur in einer Option vor“). Die Symmetrieprüfung ist zusätzlich Teil von `pruefePropTask` und läuft damit in allen 75 000 Generatorprüfungen. Ergebnisse: siehe Abschlussbericht/PR #9. Nicht ausgeführt: neue Browser-Sichtprüfung (Abbildungen unverändert), lokale E2E-Tests.

## Phase 2 – P2.2.5.2: Gezielte Restkorrekturen (06.12.2026, 0.8.2-prototype)
Umgebung wie P2.2.5.1 (Linux-Container, Node 22.23.5, Chromium 1243). Branch `vibe/p2-2-5-proportionalitaet-25f40c`.

| Prüfung | Ergebnis |
|---|---|
| `npm run check` (tsc, Vite-Build, Produktionsprüfung, 639 Unit-Tests) | bestanden |
| Unit-Tests | **639** bestanden (632 + 7 neue K08-Tests in `prop-korrekturen.test.ts`), 25 Dateien |
| Generatorprüfungen | unverändert **75 000** Instanzen |
| `npm audit` | 0 Schwachstellen |
| `git diff --check` | ohne Befund |
| Gegenprobe gegen Vorgängercode 4311a34 | Ablesepunkt-Test scheitert (3 statt 4 gezeichnete Punkte); Häufigkeitstest scheitert (87,4 % statt < 30 %) |
| Häufigkeitsheuristik (häufigste Zahl je Position) | neuer Code: 33 von 341 richtig erraten (eindeutiger Tipp in 149 Fällen); Vorgängercode: 298 von 341 |
| Chromium-Sichtprüfung `scripts/zuordnung-visual-check.mjs` (1180, 820, 390 px) | keine Auffälligkeiten; Seed abnahme-M06-PROP-01-L2-0 zusätzlich einzeln gerendert: Punkt (2|2) gezeichnet, unverbunden |
| GitHub-CI | siehe PR #9 |

Nicht ausgeführt: keine erneute Geometrie-, Algebra-, Architektur- oder Lehrplanprüfung (nicht Gegenstand des Auftrags); unabhängige Nachprüfung und fachliche Abnahme stehen aus.

## Missionskern (P2.3.1)
`tests/unit/missions.test.ts` (Definitionen, Zustand, Generierung inkl. 1.000 Missionsseeds je Definition, Antworten, Hilfen, Wechsel, Abschluss, Abbruch) und `tests/unit/missions-integration.test.ts` (vollständige Abläufe beider Auftraggeber mit echten Generatoren und Validierung, Serialisierbarkeit, Nicht-Mutation, fehlerhafte Generierung). Keine E2E-Tests, da noch keine Spielintegration besteht.

Reviewkorrekturen P2.3.1.1: Regressionstests für K01 (Schnittstelle ohne `completeMission`, Abschluss nur über `nextTask`), K02 (Seedlängen 199/200/218/220/300 je Definition; Generatorlimit 233 aller Familien), K03 (exakt 20 Versuche für Position 1) und K04 (Verteilung `[2, 3]`). Gegenproben (Grenze 21; erzwungene 4:1-Verteilung) wurden einmalig manuell durchgeführt und zurückgenommen.

## P2.3.2 Aufgabenoverlay (07.12.2026)
- Unit (`npm test`): `overlay-math.test.ts`, `overlay-answer.test.ts` – 771 Tests gesamt, bestanden.
- Browser (`tests/e2e/overlay/*.spec.ts`, `tests/e2e/prod.spec.ts`; Build `--mode e2e`): shell, figures, input, flow – alle 25 Familien × 3 Stufen (Rendering, Eingabe, Hilfekette, Abschluss), beide Missionsdefinitionen als vollständiger Lauf, gezielte Fälle (Fehlversuche, ungültige Eingaben, Sperren, Abbruch mit Bestätigung, Fokus-Falle, Tastaturisolation). Lokal bestanden auf `chromium-desktop` und `chromium-ipad-landscape`: 262 Tests (letzter Gesamtlauf).
- **Nicht lokal ausgeführt:** WebKit (nicht verfügbar; CI-Job `webkit-ipad-landscape`), Canvas-Fallback-Projekt (unverändert, nicht neu bewertet), echter iPad-Test (Game Director).
- Während der Umsetzung korrigierte Testannahmen: Statistikerwartung der Lehrkraft-Mission (zwei Aufgaben mit Musterlösung) und Enter nach Lösung (löst „Weiter“ aus).

## P2.3.2.1 Reviewkorrekturen K01–K08 (07.12.2026)
- Neue Tests: `tests/unit/overlay-contract.test.ts` (alle Familien/Stufen: Formeln sind gültiges TeX, kein TeX-Rohtext oder Schrägstrichbruch im Klartext), Erweiterungen in `overlay-answer.test.ts` (`choiceMode`/`choiceParts` für jede vorhandene Single-Choice-Variante) und `overlay-math.test.ts` (maskiertes `\%`, rohes `%` schlägt fehl, Literal-Fall `\verb|\text{%}|` unverändert); Browser: `tests/e2e/overlay/review-a.spec.ts` (K01–K03, K08, Typografie, sichtbarer gesetzter Text der KaTeX-Ausgabe statt reiner Elementprüfung) und `review-b.spec.ts` (K04 mit echten Tastaturereignissen und Autorepeat, K05 mit Geometrie von Viewport und Scrollcontainer bei 1024×690, 1024×768 und 1366×1024, K06, K07).
- Gegenproben: Die neuen Browsertests aus `review-b.spec.ts` schlugen gegen den Quellstand von Paket A fehl (12 von 18 auf `chromium-ipad-landscape`) und bestehen mit den Korrekturen; die Unit-Tests belegen K08 (`\text{%}` wirft).
- Unveränderte Mathematik: Vergleich der Aufgabenerzeugung mit `d9201d5` über 11.250 Aufgaben (25 Familien × 3 Stufen × 150 Seeds): Parameter, Fingerprint, Aufgabentext, Formeln, Abbildung, erwarteter Wert, Antwortoptionen, Antwort-ID und Hinweise identisch (nur Musterlösungsschritte der Familien M06-ALG-02/03, M06-PROP-01/03 unterscheiden sich in der Darstellung). Der Referenztest `math-generators-alg-b.test.ts` erwartet zusätzlich die Grundmengenformel; `docs/abnahme/P2.2.5-proportionalitaet.md` wurde neu erzeugt.
- Ergebnisse (lokal): `npm run check` (Typprüfung, 798 Unit-Tests, Produktionsbuild mit Markerprüfung) bestanden; `npm audit`: 0 Schwachstellen; `git diff --check` ohne Befund; Playwright Overlay und Produktion auf `chromium-desktop`, `chromium-ipad-landscape` und `chromium-canvas-fallback` (letzteres nur `prod.spec.ts`): 338 Tests bestanden, keine Wiederholungen, keine erhöhten Zeitlimits. Die Worker-Anzahl wurde lokal auf 3 begrenzt (`--workers=3`).
- **Nicht ausgeführt:** WebKit (nicht installiert; CI-Pflichtjob unverändert), physischer iPad-Test (Game Director), vollständige 4.500-Aufgaben-Stichprobe des Reviews (nicht wiederholt; alle betroffenen Darstellungsvarianten sind geprüft).
- Nachweisbilder: `scripts/overlay-review-screenshots.mjs` erzeugt die Bilder zu K01, K02, K03 und K05 aus dem E2E-Build (nicht eingecheckt, nicht im Produktionsbuild).

## CI-Hotfix Vitest-Worker (07.12.2026, 0.8.3-prototype unverändert)
In der GitHub-CI traten ressourcenabhängig Vitest-Zeitüberschreitungen auf, ohne dass ein Testfehler vorlag: `tests/unit/prop-korrekturen.test.ts` (K03, Zeile 136) und `tests/unit/math-generators-prop.test.ts` (M06-PROP-02, Stufe 2, Zeile 31). Beide Stellen prüfen rechenintensive Generator- und Hinweisschleifen; die unabhängigen Reviews führten die vollständige Suite mit `VITEST_MAX_WORKERS=1` und unveränderten Zeitlimits erfolgreich durch.

Korrektur: ausschließlich der CI-Schritt `npm test` im Job `checks` erhält `env: VITEST_MAX_WORKERS: '1'` (`.github/workflows/ci.yml`). Vitest 5.1.2 wertet die Variable nativ aus (`maxWorkers`). Unverändert bleiben: Testcode, Testzeitlimits, Retry-Konfiguration, die fünf CI-Pflichtjobs samt Namen, das Deployment-Gate, Abhängigkeiten und Version.

- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` – Typprüfung strict bestanden, **798 Unit-Tests in 30 Dateien bestanden** (49,94 s Testlauf), Produktionsbuild mit Markerprüfung ok; `git diff --check` ohne Befund; YAML-Syntax von `ci.yml` geprüft.
- **Nicht ausgeführt:** Browser-Tests (Spielcode unverändert), GitHub-CI des PR (einmalige Statusabfrage).

## CI-Hotfix Pages-Deployment Vitest-Worker (07.12.2026, 0.8.3-prototype unverändert)
Der vorherige Hotfix (`.github/workflows/ci.yml`, Job `checks`) wirkte nur auf die CI; das manuelle Pages-Deployment führt im Job `build` weiterhin `npm test` aus. Der Deployment-Lauf 47696243140 für Commit `a09fe33` scheiterte genau dort: `tests/unit/math-generators-prop.test.ts`, **M06-PROP-02 Stufe 2** mit 1000 Instanzen benötigte **5086 ms** bei einem Zeitlimit von 5000 ms (kein Testfehler, reine Ressourcenabhängigkeit).

Korrektur: Der Schritt `npm test` im Job `build` von `.github/workflows/pages.yml` erhält dieselbe Begrenzung `env: VITEST_MAX_WORKERS: '1'` wie `ci.yml`; die Begründung steht als YAML-Kommentar am Schritt. Unverändert bleiben Testcode, Testzeitlimits, Retry-Konfiguration, die erneute Unit-Test-Ausführung im Pages-Deployment, Deployment-Gate (`scripts/ci-gate.mjs`, `REQUIRED_JOBS`), die fünf CI-Pflichtjobs, Abhängigkeiten und Version.

- Prüfung aller Workflows (`.github/workflows/`): nur `ci.yml` und `pages.yml` vorhanden; direkte oder indirekte Vitest-Aufrufe ausschließlich in den beiden Schritten `npm test` (`npm run check` wird in keinem Workflow verwendet, E2E-Schritte nutzen Playwright). Beide sind nun identisch auf einen Worker begrenzt.
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` – Typprüfung strict, **798 Unit-Tests in 30 Dateien** und Produktionsbuild mit Markerprüfung bestanden; `git diff --check` ohne Befund; YAML-Syntax beider Workflows geprüft.
- **Nicht ausgeführt:** Browser-Tests (kein Spielcode geändert), neuer Pages-Deployment-Lauf (nur durch den Game Director, kein Deployment aus diesem Auftrag), GitHub-CI des PR (einmalige Statusabfrage).

## P2.3.3-A Missionsangebot und Annahme (07.12.2026)
- Neu: `tests/unit/mission-offer.test.ts` (15 Tests, reale Definitionen und Generatoren; Test-Doubles nur für Generierungsfehler): Zuordnung beider Auftraggeber, Definitionsdaten, Angebot ohne Annahme, Annahme beider Missionen (fünf Aufgaben, Stufe 1, genau ein Ereignis), Reproduzierbarkeit, 20 verschiedene Seeds, Seedformat, höchstens eine Mission, wiederholte Annahme, abgeschlossene Mission, Fehler ohne Teilmission, erneute Annahme.
- Browser (`tests/e2e/cross/providers.spec.ts`, `tests/e2e/touch/providers-touch.spec.ts`; angepasst und ergänzt): Angebot mit Definition und Aufgabenzahl, Öffnen/Schließen ohne Annahme, Doppelbetätigung von „Annehmen“, gesperrte zweite Annahme, Fokus/Tab mit zwei Schaltflächen. Bestehende Interaktionsregeln (Reichweite, Sichtlinie, Pause, Autorepeat) unverändert und bestanden.
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` bestanden (Typprüfung, 813 Unit-Tests, Produktionsbuild mit Markerprüfung); Playwright `chromium-desktop` und `chromium-ipad-landscape` für beide Anbieter-Specs: 56 bestanden (Browser über `GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`).
- **Nicht ausgeführt:** WebKit, Canvas-Fallback-Projekt, übrige E2E-Dateien (nicht betroffen), physischer iPad-Test. Der Generierungsfehler im Dialog ist nur auf Controller-Ebene (Unit), nicht im Browser getestet (kein Fehler erzwingbar ohne Testschnittstelle).

## P2.3.3-B Overlay-Anbindung, Pause, Eingabe-Reset (07.12.2026)
- Neu: `tests/e2e/cross/mission-overlay.spec.ts` (Tastatur: Lehrkraft/Terminal öffnen Overlay mit Definition und fünf Aufgaben; Ablehnung und Generierungsfehler ohne Overlay; durchgehende Pause ohne Pausenwechsel, unveränderte Position/Fahrzeuge; gehaltene Bewegungs-, L- und P-Taste, Autorepeat, Enter/Leertaste ohne Spielwirkung; HUD inert, Escape/Menü wirkungslos; Hintergrundwechsel ohne Missionsverlust; höchstens ein Overlay bei Doppelklick) und `tests/e2e/chromium/mission-touch.spec.ts` (Joystick-Finger bleibt aktiv, Eingabe neutral). `providers.spec.ts`: A-Test auf Overlay-Verhalten umgestellt (kein Abschwächen: Dialog-Tests unverändert). `playwright.config.ts`: nur `testMatch` um die neue Datei erweitert. `failGeneration` nur im E2E-Build.
- `prod.spec.ts`: Marker `gma-ov-` entfernt, da das Overlay nun regulär im Produktionsbuild liegt; ersetzt durch die testansichtsspezifischen Marker `ov-generator`, `ov-seed`, `ov-status` (`__gmaOverlay`, `overlay-test`, `overlayTest` bleiben).
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` bestanden (813 Unit-Tests, Produktionsbuild); `git diff --check` sauber; E2E-Build; vollständige Playwright-Suite `chromium-desktop` + `chromium-ipad-landscape` (`GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`): 488 bestanden, die 2 Fehlschläge (prod.spec, Marker `gma-ov-`) nach Anpassung behoben und erneut bestanden.
- **Nicht ausgeführt:** WebKit, Canvas-Fallback-Projekt, physischer iPad-Test (Touch/Pointer-Capture real), Fehler beim Öffnen des Overlays (nur per Code-Pfad, nicht im Browser erzwingbar), Missionsabschluss/Rückkehr (Paket C).

## P2.3.3-C Missionslebenszyklus (07.12.2026)
- Neu: `tests/e2e/cross/mission-lifecycle.spec.ts` (reale Generatoren und Missionskern; Aufgaben über den Seed reproduziert und tatsächlich gelöst): Lehrkraft und Terminal vollständig gelöst (Statistik 5/5/0/0/5, Welt pausiert in der Übersicht, keine Auto-Rückkehr, Position unverändert); gemischter Ablauf (3/3/1/1/5); fünfmal Musterlösung (0/0/5/5) mit doppeltem „Weiterspielen“; Abbruch (Ablehnen erhält Hilfestufe/Eingabe, Bestätigen doppelt → einmal, neuer Seed, frischer Zustand); Wiederholung beider Auftraggeber mit vier verschiedenen Seeds; gehaltene Tasten (Bewegung, L, P, Enter, Autorepeat) lösen nach der Rückkehr nichts aus, neue Eingaben funktionieren. `mission-touch.spec.ts`: Joystick und Aktionstaste nach Abbruch wieder bedienbar. `playwright.config.ts`: nur `testMatch`.
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` bestanden (813 Unit-Tests, Build); `git diff --check` sauber; E2E-Build; Playwright `chromium-desktop` + `chromium-ipad-landscape` vollständig: 505 bestanden, 0 Wiederholungen (Chromium-Projekte, `GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium`).
- **Nicht ausgeführt:** WebKit, Canvas-Fallback, physischer iPad-Test; Hintergrundwechsel nach der Rückkehr und „fremde“ Pausegründe (außer dem HUD-Pausemechanismus existiert keiner, Menü und Overlay schließen sich aus).

## P2.3.3-D Gesamtprüfung (07.12.2026)
- Szenarien 1–17 sind abgedeckt durch `providers.spec.ts` (Ablehnung, Dialog), `mission-overlay.spec.ts`, `mission-lifecycle.spec.ts` (volle Missionen mit realen Generatoren/Validatoren, gemischt, 5× Musterlösung, Abbruch/Ablehnung, Wiederholung, Wechsel der Auftraggeber, Mehrfachbetätigung, gehaltene Tasten, Pause bei Hinweisen/Sicherheitsabfrage/Übersicht, Hintergrundwechsel, Generierungsfehler), `mission-touch.spec.ts` (Joystick, Touch-Tastatur) und `prod.spec.ts` (keine Testansicht im Produktionsbuild). Ergänzt in D: Pause bei Hinweisen, doppeltes „Weiter“, Touch-Tastatur im Spiel.
- Projektzuordnung (`playwright.config.ts`): `cross/mission-*` in chromium-desktop, chromium-canvas-fallback (nur `desktopTests`: `mission-overlay`, `mission-lifecycle`), chromium-ipad-landscape und WebKit (cross-Dateien); `chromium/mission-touch` nur Chromium-iPad. CI-Workflows unverändert (`VITEST_MAX_WORKERS: '1'` in ci.yml und pages.yml).
- K10: Prozenttest in `review-a.spec.ts` verschärft.
- Ergebnisse siehe Abschlussbericht und PR; **nicht lokal ausführbar:** WebKit (kein WebKit-Binary), Canvas-Fallback nur soweit lokal gelaufen (siehe PR).

### Abnahmecheckliste physisches iPad (Game Director; **nicht durchgeführt**)
1. Bei der Lehrkraft „Sprechen“, Mission annehmen; Welt steht, Joystick/Tasten reagieren nicht.
2. Brüche mit der Touch-Tastatur eingeben (Zähler, ⇅ Nenner, Löschen); schnelle wiederholte Zifferneingaben (keine verschluckten/doppelten Ziffern, keine native Bildschirmtastatur).
3. Hinweis 1, Hinweis 2, Musterlösung; danach Antwortsperre und „Weiter“.
4. Lange Aufgaben (Geometrie mit Abbildung): Scrollverhalten, Eingabe und Rückmeldung bleiben erreichbar.
5. Fünf Aufgaben beenden: Abschlussübersicht, Welt bleibt pausiert; „Weiterspielen“.
6. Rückkehr: Figur an gleicher Stelle, erneute Bewegung per Joystick, Aktionstasten L/P.
7. Terminal: Mission annehmen und bearbeiten (gemischte Aufgaben).
8. Abbruch: „Mission abbrechen“ → „Weiter bearbeiten“ (Stand erhalten); erneut → bestätigen.
9. Mission erneut annehmen (neue Aufgaben, keine alten Eingaben); Wechsel Lehrkraft ↔ Terminal.
10. Browser-/App-Hintergrundwechsel mitten in einer Aufgabe: Mission und Eingaben bleiben erhalten, Welt steht.
11. Physische Tastatur (falls vorhanden): Ziffern, Enter, Escape/Tab im Overlay; Spieltasten wirken dort nicht.
12. Schnelles Tippen auf „Weiter“ und unmittelbar danach auf „Hinweis 1“ an derselben Stelle: In der Chromium-Emulation wurde der zweite Tipp als `click.detail = 2` zugestellt und vom Doppelklickschutz verworfen (Bestandsverhalten, Nachreview 6228053077). Am Gerät prüfen, ob sich das bemerkbar stört; keine Änderung am Doppelklickschutz ohne Entscheidung des Game Directors.
- **Ergebnisse P2.3.3-D (lokal, Chromium aus `/opt/pw-browsers/chromium`, 2 Worker, keine Retries):** `VITEST_MAX_WORKERS=1 npm run check` bestanden (813 Unit-Tests; die vier Abnahmebericht-Vergleiche wurden nach der Versionsanhebung durch Aktualisierung der Versionsangabe in `docs/abnahme/*` wieder grün); `git diff --check` sauber; `npm audit`: 0 Schwachstellen; `npm run build:e2e` bestanden; Playwright `chromium-desktop` + `chromium-ipad-landscape` + `chromium-canvas-fallback`: 592 bestanden. **Nicht lokal ausgeführt:** WebKit (kein WebKit-Browser installiert; CI-Job bleibt verbindlich), physischer iPad-Test.

## P2.3.3.1 Reviewkorrekturen (07.12.2026)
- **Hinweis zu P2.3.3-D:** Die dort gemeldeten 592 Browser-Tests liefen vor der finalen Versionsanhebung (Stand vor `f48a207`); nach der Anhebung wurde lokal nur `npm run check` wiederholt.
- **Ursache des fehlgeschlagenen Chromium-CI-Jobs (Lauf 47709869187):** Nicht K09. In `chromium-desktop` und `chromium-ipad-landscape` überschritten 14 Tests aus `mission-lifecycle.spec.ts` (je 7 pro Projekt, auch im Wiederholungslauf) das Testlimit von 30 s (Playwright-Aktionsprüfungen auf dem Software-Renderer, rund 1 s je Klick). Korrektur: Eingaben per physischer Tastatur, direkte Aktivierung der Schaltflächen, Wiederholungstest mit drei statt vier Missionen (in P2.3.3.2 wieder auf vier erweitert); Limits, Retries und Workerzahl unverändert.
- Neue Tests: Unit `mission-offer.test.ts` (Seedquellenfehler, K01); Browser `mission-overlay.spec.ts` (K01 mit einmalig fehlschlagendem `crypto.getRandomValues`, K04, K05 mit einmalig fehlschlagendem Overlay-Aufbau, K06 verschärft), `mission-touch.spec.ts` (K03, echte CDP-Touch-Ereignisse), `providers.spec.ts` (K09). Gegenprobe: K01, K03, K04, K05 schlagen ohne die Korrektur fehl.
- Fehlerinjektion ausschließlich im Test (überschriebene Browser-Funktionen), keine Produktionsschnittstelle.
- **Ergebnisse P2.3.3.1 (lokal, Stand `6dc6aae`, Chromium aus `/opt/pw-browsers/chromium`, 2 Worker, keine Retries):** `VITEST_MAX_WORKERS=1 npm run check` bestanden (815 Unit-Tests, Build, Markerprüfung); `git diff --check` sauber; `npm audit` 0 Schwachstellen; `npm run build:e2e` bestanden; Playwright `chromium-desktop` + `chromium-ipad-landscape` + `chromium-canvas-fallback`: 602 bestanden. Die vollständige Browserprüfung lief auf dem Code-Stand, der sich danach nur noch in dieser Datei ändert. **Nicht ausgeführt:** WebKit (lokal nicht installierbar, Browser-Download vom Proxy blockiert; CI-Job verbindlich), physischer iPad-Test.

## P2.3.3.2 Testlücken aus dem Nachreview zu PR #16 (07.12.2026)
- **Wiederholungstest:** wieder vier Annahmen im selben Spiel (Lehrkraft → Terminal → Lehrkraft → Terminal), je Annahme `missionId`, fünf reproduzierte Aufgaben und Rückkehr in die Welt; die vier Seeds sind paarweise verschieden. Testlimit dieses Tests 150 s (`POINTER_TIMEOUT`), globales Limit, Retries und Workerzahl unverändert.
- **Zeigerpfad:** je Auftraggeber ein vollständiger Ablauf mit echten Koordinatenklicks (Bildschirmtasten, Feldwechsel Zähler/Nenner mit Rückwechsel, Auswahl, Hinweis, „Prüfen“, „Weiter“, „Weiterspielen“), anschließend Statistik (4 selbstständig, 1 mit Hinweis, 5 gesamt) und Rückkehr. `HTMLElement.click()` in den übrigen Lebenszyklustests prüft nur die Handler, nicht Trefferfläche, Überdeckung oder `pointer-events`; diese Tests bleiben der schnelle Zustandspfad.
- **Gegenprobe (einmalig lokal, nicht im Repository):** Mit `pointer-events: none !important` auf `[data-ov="next"]` scheiterte der Zeigertest (`.gma-ov-actions` fängt den Klick ab, Timeout), der DOM-Aktivierungstest „alle fünf Aufgaben lösen“ bestand unverändert. Ohne `!important` überstimmt die Klassenregel des Overlays die Sperre; dieser erste Versuch war wirkungslos und zählt nicht.
- **Ergebnisse (lokal, Chromium aus `/opt/pw-browsers/chromium`, keine Retries):** Vollständige Browsersuite `chromium-desktop` + `chromium-ipad-landscape` + `chromium-canvas-fallback` (2 Worker, nach der Textanpassung T163): **608 bestanden, 0 fehlgeschlagen** (zuvor 602; +6 durch die neuen Lebenszyklustests). `VITEST_MAX_WORKERS=1 npm run check` bestanden (815 Unit-Tests, Typprüfung, Build); `npm audit` 0 Schwachstellen; `git diff --check` sauber; `npm run build:e2e` bestanden. **Nicht ausgeführt:** WebKit (lokal nicht installierbar, CI-Job verbindlich), physischer iPad-Test, fachliche Abnahme.
- **Nachreview 6228053077 (K01–K03):** Der Terminal-Zeigertest verwendet den festen Testseed `00000000000000000000000000000003` (nur im Test über `crypto.getRandomValues` für 16-Byte-Arrays gesetzt; produktive Seed-Erzeugung unverändert) und weist Zahlen-, Bruch- und Auswahlaufgaben explizit nach (101 von 256 Zufallsseeds enthielten laut Review keine Auswahlaufgabe). Der Bruch-Rückwechsel prüft das aktive Zählerfeld (`aria-label` „aktiv“), die Wirkung von ⌫ und erneuter Eingabe auf den Zähler und den unveränderten Nenner.
- **Gegenproben (lokal, vollständig zurückgenommen):** (1) `pointer-events: none !important` auf `[data-choice-id]`: Terminal-Zeigertest scheitert (Auswahlklick wird nicht zugestellt, Timeout). (2) Unterdrückte `click`-/`focus`-/Zeiger-Handler von `field-num` (Capture-Listener mit `stopImmediatePropagation`): Lehrkraft-Zeigertest scheitert mit „Zähler: 1“ statt „aktiv“.
- **Ergebnisse (lokal, Chromium, 1 Worker, keine Retries):** `VITEST_MAX_WORKERS=1 npm run check` bestanden (815 Unit-Tests, Typprüfung, Build); `git diff --check` sauber; `npm run build:e2e` bestanden; alle 30 Missionslebenszyklustests (10 je Projekt: Desktop, iPad-Emulation, Canvas-Fallback) bestanden. Die vollständige Suite wurde nach K01–K03 nicht erneut ausgeführt (zuvor 608 bestanden; geändert sind nur Zeigertests und Doku). Nicht ausgeführt: WebKit, physischer iPad-Test.

## CI-Korrektur Chromium-Browsertests: Zeitlimit Missionsabläufe und Sharding (09.12.2026)
Claude Opus 5.5, Claude Code. Ausgangscommit `f8782e8`. Auftrag des Game Directors: roten Chromium-Job (CI-Lauf 48172952520 zu PR #20) reparieren. Kein Spielcode, keine Abhängigkeit, keine Version geändert.
- **Befund:** Im Lauf 48172952520 scheiterten 9 Tests aus `tests/e2e/cross/mission-lifecycle.spec.ts` (Zeilen 76, 98, 111, 168; Desktop und iPad-Emulation) samt Retry am Testlimit von 30 s, jeweils kurz vor Ablaufende (Fehlerstellen: letzte Schritte wie „Weiterspielen“, Rückkehrprüfung). Dieselben Tests brauchten auf main 18–27 s; die Laufzeit schwankt mit der Runner-Last (Software-WebGL). Lokal (Chromium, 1 Worker) 10–16 s; ein einzelner `page.evaluate` kostet dort rund 60 ms, eine direkte Aktivierung 400 ms.
- **Zeitlimit:** Für `mission-lifecycle.spec.ts` gilt per `test.describe.configure` ein Dateilimit von 90 s (`FLOW_TIMEOUT`); die Zeigertests behalten 150 s (`POINTER_TIMEOUT`). Testinhalt, Retries und alle anderen Dateien bleiben unverändert.
- **Sharding:** Der Pflicht-Job „Browser-Tests (Playwright, Chromium)“ ist jetzt ein Sammeljob. Die Tests laufen in drei parallelen Jobs „Browser-Tests (Playwright, Chromium, Teil n/3)“ (`--shard=n/3`, je 1 Worker, `fail-fast: false`; je 173 der 519 Tests, lokal per `--list` geprüft). Der Sammeljob ist nur grün, wenn alle drei Teile grün sind (auch bei übersprungenen oder abgebrochenen Teilen rot). Job-Name, `REQUIRED_JOBS` und erforderliche Statusprüfungen bleiben unverändert; ein statischer Test in `tests/unit/ci-gate.test.ts` sichert Matrix und Sammeljob ab. Vorher dauerte der Job 19–25 min (grün) bzw. 31–43 min (rot).
- **Ergebnisse (lokal, Chromium, 1 Worker, `CI=true`, Retry 1):** alle 20 Missionslebenszyklustests (Desktop + iPad-Emulation) bestanden; `tests/unit/ci-gate.test.ts` 42 bestanden; `npm run typecheck` bestanden. Vollständige Suite lokal nicht erneut ausgeführt; maßgeblich ist der CI-Lauf des PR. Nicht ausgeführt: WebKit lokal, physischer iPad-Test.
- **Nicht umgesetzt (Vorschlag):** doppelte Läufe in Desktop und iPad-Emulation reduzieren; Ursache der hohen Kosten je Aktion im Software-Renderer (Phaser rendert auch bei pausierter Welt) prüfen.


## Technisches Kartenfundament Zahlenheim (ZH-01 bis ZH-08, 11.12.2026)
**Stand:** lokal ausgeführt auf Branch `feature/zahlenheim-foundation` (Stand siehe Draft-PR); maßgeblich ist der CI-Lauf des Draft-PR. Nicht ausgeführt bzw. nicht ersetzt: physischer iPad-Test, unabhängiges Codex-Review, fachliche Abnahme.

**Unit-Tests (`tests/unit/world/`):** `spatial-index` (Abfragevertrag, Äquivalenz von `resolveCircle`, `circleOverlapsAny`, `segmentClear`, Fahrzeugüberlappung, Engstellen, Bewegungsspuren; Mutationsproben belegt), `collision-channels` (Kanalsemantik, Poller, Sperrlinie, Einsteigen/Aussteigen, Spawns), `worldspec` (Schema, Semantik, Raster-/Breitenausnahmen), `map-registry`, `diedorf-regression` (Karten-JSON per SHA-256 identisch zu `origin/main`; Spielverläufe indexiert gegen linear bitgleich), `chunks` (Mathematik, Cache/Verdrängung, Painter), `analysis` (Fußgänger-Erreichbarkeit, Rammtest mit Negativkontrolle, Weltgrenzen, Wendeflächen per Planung und Replay, Zustandsgraph, Isolation vom Spielbundle). Gesamte Suite lokal: 40 Dateien, 970 Tests bestanden, 1 übersprungen (Messlauf).

**Browser-Tests:** `tests/e2e/cross/worlds.spec.ts` (interne Kartenwahl im E2E-Build inkl. ungültiger Werte und Einschleusungsversuch, Zahlenheim mit Chunk-Renderer, Cache-Begrenzung und Verdrängung durch Teleport über die Karte, Neustart/Zerstören ohne Textur-Leck, Kanäle im Browser: Spielfigur durch Pollerlücke, Fahrzeug an der Sperrlinie, Fußgänger-/Fahrzeugsperre) in Chromium, iPad-Emulation, Canvas-Fallback und – sofern installiert – WebKit-Emulation; `prod.spec.ts` zusätzlich: Im Produktions-Build lädt jede URL (auch `?welt=zahlenheim`, `?welt=fixture-kanaele`, ungültige Werte) unverändert die Standardwelt ohne Hinweis (kein URL-Parameter zur Kartenauswahl, F1-neu). **Keine neue produktive Testschnittstelle:** `window.__gma` bleibt auf den E2E-Build beschränkt; neue Felder (`map.id`, `chunks`, `textureKeys`) existieren nur dort (`verify-prod-build.mjs` prüft zusätzlich die Marker `fixtureMapEntries`, `fixture-kanaele`).

**Grenzen der Analysen (wichtig):**
- Fußgängerraster (8 px): konservativ gegenüber der Rasterauflösung; Engstellen unter einer Zellbreite werden übersehen (zu pessimistisch), nie werden Wege durch Wände erzeugt.
- Replays sind deterministisch, belegen aber nur: „es gibt eine Fahrweise, die gelingt“. Ein Misserfolg ist **kein Beweis der Unmöglichkeit**.
- Zustandsgraph: Zustand = (16-px-Zelle, 1/16-Richtung), Primitive gerade/links/rechts mit festem Radius und 18 px Bogenlänge; Knoten wird durch die zuerst erreichte Pose vertreten (Hybrid-A*-Prinzip); Kollisionen nur an Abtastpunkten; keine Tempo- oder Lenkdynamik; Knotenlimit (`truncated`). **Kein vollständiger physikalischer Beweis.** Die flächendeckende Falle-Zählung erzeugt in offenem Gelände viele Fehlalarme (Zustände direkt vor Wänden); aussagekräftig ist nur das start- bzw. ankerbezogene Kriterium `trappedStarts`. Der Zustandsgraph ist daher **kein** verpflichtender Standardtest, sondern ein optionales Werkzeug.

**Messungen (Container, Software-Rendering, lastabhängig; keine iPad-Werte):**
- Synthetische Welt 5120 × 3840 (`fixture-kanaele`, 42 Collider): Fußgängerraster 16 px: 76 800 Zellen, ≈ 20 ms; 8 px: 307 200 Zellen, ≈ 23 ms; 4 px: 1 228 800 Zellen, ≈ 85 ms. Fußgänger-Erreichbarkeit komplett (8 px): ≈ 47 ms. Rammtest autofreie Zone (10 Anläufe): ≈ 23 ms, 0 Eindringungen, alle 10 erreichten die Sperrlinie. Weltgrenzen (12 Fahrzeug-/12 Fußgängerläufe): ≈ 20 ms, 0 Ausbrüche.
- Zustandsgraph (R = 48 px, 18 px Bogenlänge): 100 000 Knoten ≈ 0,6 s; 400 000 ≈ 2,6 s (abgeschnitten); vollständig 1 151 147 Knoten, 3 420 579 Kanten ≈ 7,6 s. Nutzen/Kosten: für Kleinfixtures (Sackgassen) wenige ms und aussagekräftig; für die volle Weltgröße mehrere Sekunden und mit Fehlalarmen (≈ 10 600 „Fallenzustände“, überwiegend wandnah) – nicht als Standardtest geeignet.
- Kollisionsabfragen (20 000 `resolveCircle`, 42 Collider): linear ≈ 12 ms, indexiert ≈ 9 ms. Bei so wenigen Colliderflächen ist der Vorteil gering; er wächst mit der Colliderzahl künftiger Karten. **Das ist keine Belastungsmessung einer vollen Zahlenheim-Bebauung.**
- Chunk-Renderer (`scripts/measure-zahlenheim.mjs`, Chromium im Container):
- Testparameter 1024 px Chunkkante, 1 px Überlappung, höchstens 12 Chunks, Testwelt `fixture-kanaele` (5120 × 3840 px), Teleport über neun Kartenpunkte, je 0,6 s Wartezeit. Berechneter Texturspeicher je Chunk: (1024 + 2)² × 4 Byte ≈ 4,0 MiB; bei 12 Chunks ≈ **48,2 MiB** (am Start mit 4 Chunks ≈ 16,1 MiB).
  - **Gebackene Chunks/Verdrängung:** WebGL-Lauf 33 Bakes, 21 Verdrängungen; Canvas-Lauf 38 Bakes, 26 Verdrängungen (Zahl abhängig von Frame-Zeitpunkten); resident nie über 12; Texturen im Texture-Manager = resident (kein Leck).
  - **Bake-Zeit je Chunk (Software-Rendering im Container, Fixture-Inhalt):** WebGL-Lauf 6–11 ms (Maximum 10,6 ms, Summe 275 ms für 33 Bakes ≈ 8,3 ms/Chunk); Canvas-Lauf 4–9 ms (Maximum 8,6 ms, Summe 229 ms für 38 Bakes ≈ 6,0 ms/Chunk). Es wird höchstens ein Chunk pro Bild gebacken (Standard). Auf dem iPad nicht gemessen.
  - **Beobachteter Speicher (Summe der RSS aller Chromium-Prozesse laut /proc, Container):** Basisniveau mit 4 Chunks 1242 MiB (WebGL, Software-GL) bzw. 956 MiB (Canvas-Renderer); Plateau mit 12 Chunks nach dem Durchqueren 1341–1361 MiB bzw. 1023–1066 MiB, d. h. **Zuwachs ≈ 100–120 MiB (WebGL) bzw. ≈ 70–110 MiB (Canvas)** gegenüber berechneten +32 MiB für die acht zusätzlichen Chunks (Backen-Canvas, GPU-/Software-Kopie, JS-Heap, Phaser-Texturobjekte; zusätzliche Kopien sind plausibel, aber nicht einzeln aufgeschlüsselt). Nach dem Plateau **kein weiteres Wachstum** trotz 21 bzw. 26 Verdrängungen (Schwankung ≈ ±15 MiB, Heap-Rauschen). JS-Heap 25–113 MiB schwankend (Garbage-Collection). Das hohe Basisniveau stammt von Chromium selbst und sagt nichts über iPad-Safari; **berechneter Texturspeicher und beobachteter Speicher sind verschiedene Größen, der beobachtete liegt hier ≈ 2–3 × über dem berechneten Zuwachs.**

**Lokal ausgeführte Browserläufe (Chromium aus `/opt/pw-browsers`, Container, Software-Rendering):** `worlds.spec.ts` in Chromium-Desktop, iPad-Emulation und Canvas-Fallback: 45 von 45 bestanden; `app`, `desktop`, `providers` und `chromium/game.spec.ts` (Regression Diedorf, alle drei Projekte): 191 von 191 bestanden; `worlds` + `prod` in den drei Chromium-Projekten: 73 bestanden, 2 Fehlschläge im Canvas-Fallback (Timing im Test: Einsteigen wurde vor dem nächsten Simulationsschritt ausgewertet) → Test auf zustandsbasiertes Warten korrigiert, danach 45 von 45. **WebKit-Emulation (iPad gen 7 quer, `GMA_WEBKIT=1`, nach `playwright install-deps webkit`):** `worlds`, `app`, `prod`, `providers`: 76 von 76 bestanden. Ein erster Lauf `worlds.spec.ts` meldete einmalig einen Fehlschlag in „Neustart und Zerstören“ (Vergleich der Texturzahl enthielt vom Vorab-Backen abhängige Chunk-Texturen); Test korrigiert (Vergleich der Nicht-Chunk-Texturen). **Nicht lokal ausgeführt:** die vollständige Playwright-Suite (rund 660 Tests über alle Projekte; Laufzeit im Container > 25 min bei einem Worker, nach 25 Minuten abgebrochen) – maßgeblich ist der CI-Lauf des Draft-PR mit Sharding; `mission-lifecycle`, `mission-overlay`, `touch/*`, `overlay/*` also nur dort.

**Nach der Integration von `main` @ `660dc1f` (PR #33, Merge ohne Änderung an Anwendungscode, Tests, Skripten, Workflows und Abhängigkeiten):** `npm run typecheck` bestanden; `npm test` 40 Dateien, 970 Tests bestanden, 1 übersprungen; `npm run build` und `verify-prod-build` bestanden. Die lokale Playwright-Suite wurde nicht wiederholt; maßgeblich ist die vollständige GitHub-CI des PR.

**Nicht ausgeführt / offen:** physischer iPad-Test (Frame-Rate, Texturspeicher, Pollerlücken, Kontextverlust, Ladezeit); Messungen und WebKit-Emulation ersetzen ihn nicht.

## Zahlenheim Paket 2 (11.12.2026, Meilenstein A)
**Unit (`tests/unit/world/zahlenheim.test.ts`, 47 Tests; lokal bestanden):** Eckdaten, zusammenhängendes Straßennetz, Sackgassen ↔ Wendeflächen, Fußgänger-Erreichbarkeit (Start, Herr Winkel (2720, 1872), Parkplätze, Plätze, jede Poller-Lücke), Rammtests aller autofreien Plätze aus allen Anläufen mit Negativkontrolle, Weltgrenzen dicht, kollisionsfreie Fahrzeugspawns, drei durchgehende Altstadtrouten per Physik-Replay ohne Marktplatz, neun Wendeflächen als saubere Wende, Durchquerungszeiten. `zahlenheim-plan.test.ts` erzeugt den Gesamtplan (bei gesetztem `GMA_PLAN_DIR` als Datei). Angepasst: `map-registry`, `worldspec`, `worlds.spec.ts`, `prod.spec.ts`, `helpers.ts` (`openGame` lädt standardmäßig Diedorf). Gesamtstand lokal: 1017 Unit-Tests bestanden; Typecheck, Build und `verify-prod-build` bestanden; `worlds.spec.ts` und `prod.spec.ts` in Chromium (iPad-Emulation) 25/25 bestanden. Vollständige Playwright-Suite: nur in der CI.

**Messwerte (Container, Software-Rendering; keine iPad-Werte):**
- Durchquerung West–Ost (Brückenstraße → Bahnübergang): **zu Fuß** über die Nordgasse 5196 px ≈ **43,3 s** bei 120 px/s (Ziel 30–50 s); **mit dem Auto** um die Altstadt über Süd- und Ostring 5388 px, Physik-Replay ≈ **25,7 s** (Ziel 15–30 s), Höchsttempo auf Geraden, 120 px/s in den Kurven. Die Routen sind Beispiele, keine Bestzeiten.
- Karte: 175 Collider, 36 Straßen, 73 Gebäudegrundrisse, 14 Fahrzeuge; Laden/Kompilieren ≈ 13 ms. 20 000 `resolveCircle`: indexiert ≈ 25 ms, linear ≈ 44 ms (Einzelmessung, lastabhängig).
- Chunk-Renderer auf Zahlenheim (1024 px, höchstens 12 Chunks, WebGL): berechneter Texturspeicher 16 MB bei vier Chunks und höchstens 48 MB bei zwölf; Bake-Zeit 6,6–13,8 ms je Chunk (Summe 259 ms für 30 Bakes), 18 Verdrängungen ohne Wachstum der Texturzahl (12). JS-Heap 32–95 MB. Der Prozessspeicher (Summe der Chromium-Prozesse, ≈ 1,2–1,4 GB) ist im Container nicht auf das iPad übertragbar. **Keine Aussage zur iPad-Tauglichkeit.**

## Zahlenheim Paket 3 (Bebauung, Landmarken, Orte, 11.12.2026)
**Stand:** lokal ausgeführt auf `feature/zahlenheim-foundation` (Commits „Zwischenstand 1/2/3“); maßgeblich ist der CI-Lauf des PR #34. Nicht ausgeführt bzw. nicht ersetzt: physischer iPad-Test, unabhängiges Review, fachliche Abnahme.

**Unit-Tests:** neue Suite `tests/unit/world/zahlenheim-bebauung.test.ts` (15 Tests) – vollständige Bebauung aller Grundstücke (kein provisorischer Grundriss), Gebäudemodule (26 Module, davon mehrere wiederverwendet), Landmarken (21 Beschriftungen, Rathaus/Kirche mit eigener Dachform und Details), Dachformen- und Farbvielfalt, Verteilung der acht Lehrkräfte nach Z08, fünf besondere Orte, sieben Entdeckungsorte über alle fünf Stadtbereiche, **Erreichbarkeit aller 20 Orte** zu Fuß vom Marktplatz, Ausstattung (Kanal `keiner`, Arten vollständig), Markierungen und Beschriftungen im Darstellungsmodell. Die bestehenden Suiten (Rammtests, Altstadtrouten, Wendeflächen, Durchquerungszeiten, Erreichbarkeit, Diedorf-Regression) laufen unverändert grün. Gesamtstand lokal: **1033 Tests bestanden, 2 übersprungen** (43 Testdateien bestanden, 1 übersprungen); `npm run typecheck`, `npm run build` und `verify-prod-build` bestanden.

**Kartendaten (kompiliert, 5120 × 3840 px):** 73 Grundstücke mit 73 Gebäuden aus 26 Modulen, 21 Beschriftungen, 306 Ausstattungsobjekte (171 Laternen, 76 Bäume, 21 Bänke, 6 Marktstände, 1 Brunnen, 4 Tore, 6 Liegen, 4 Fahrradständer, 3 Hecken, 2 Blumenkübel, 4 Sträucher, 5 Container, 3 Paletten), 20 Orte. **175 Collider – unverändert gegenüber Paket 2**, weil jeder Gebäudegrundriss seinem Grundstück entspricht; Analyse und Kompilieren ≈ 16 ms, keine Fehler und keine Hinweise des Validators. Darstellungsmodell: 2809 Elemente (building 1225, prop 1123, detail 152, marking 73, marker 60, post 38, sidewalk 44, road 41, terrain 33, ground 10, plaza 10).

**Browser-Tests (Chromium im Container):** `cross/worlds.spec.ts` und `prod.spec.ts` in `chromium-desktop` und `chromium-canvas-fallback`: **50 von 50 bestanden** (Kartenwahl, Chunk-Cache/Verdrängung ohne Texturleck, Kollisionskanäle, Produktions-Build ohne URL-Parameter und ohne Testschnittstelle). Die neue Bebauung ändert keine dieser Zusicherungen. Die vollständige Playwright-Suite läuft in der CI.

**Messwerte Chunk-Renderer auf der bebauten Welt** (`scripts/measure-zahlenheim.mjs`, Software-Rendering im Container, 1024 px Chunkkante, höchstens 12 Chunks, Teleport über zehn Kartenpunkte; WebGL-Lauf / Canvas-Lauf):
- Berechneter Texturspeicher: Start 4 Chunks ≈ 16,1 MiB, Plateau 12 Chunks ≈ **48,2 MiB** (in beiden Läufen identisch, da von der Chunkkante abhängig).
- Bake-Zeit je Chunk: WebGL 6,3–10,4 ms (Maximum 20 ms, Summe 241 ms für 30 Bakes); Canvas 4,0–4,9 ms (Maximum 16,7 ms, Summe 195 ms für 34 Bakes). Jeweils höchstens ein Chunk pro Bild.
- Verdrängung: 30 Bakes / 18 Verdrängungen (WebGL) bzw. 34 / 22 (Canvas), resident nie über 12, Texturen im Texture-Manager = resident (**kein Leck**); JS-Heap 32–114 MiB bzw. 40–85 MiB. Die Werte liegen in derselben Größenordnung wie vor Paket 3 (Paket 2: 259 ms Summe, 18 Verdrängungen) – die zusätzlichen Zeichenelemente verändern die Bake-Zeit nicht messbar, weil die Chunkgrenze (1024 px) und die Elementzahl je Chunk klein bleiben. **Keine Aussage zur iPad-Tauglichkeit.**

**Screenshots (aus dem laufenden Spiel, E2E-Build, iPad-Querformat 1180 × 820):** `node scripts/zahlenheim-screenshots.mjs docs/zahlenheim` erzeugt (Stand Paket 3 vor den Korrekturen) 18 Aufnahmen `paket3-01-markt-start.png` bis `paket3-18-ortsrand-weiher.png` ohne Seitenfehler; `scripts/plan-png.mjs` rastert den Gesamtplan aus `planSvg` zu `paket3-gesamtplan.png` (1690 × 1267). Die Paket-2-Aufnahmen bleiben unverändert erhalten.

**Korrekturen ZH-R01 bis ZH-R11 und Ergänzungsauftrag (11.12.2026, lokal ausgeführt):**
- `npx vitest run` (`VITEST_MAX_WORKERS=1`): **1111 bestanden, 2 übersprungen** (46 Dateien); `npx tsc --noEmit`, `npm run build` (inkl. `verify-prod-build`, Produktions-Bundle ohne „diedorf“ und ohne Testschnittstelle) und `npm run build:e2e` bestanden.
- Playwright (Chromium im Container, `GMA_CHROMIUM_PATH`, `--trace off`): `cross/worlds.spec.ts` und `prod.spec.ts` in `chromium-desktop` und `chromium-ipad-landscape`: **52 von 52 bestanden**; `worlds.spec.ts` in `chromium-canvas-fallback`: **16 von 16**. **WebKit wurde nicht ausgeführt** (Binärdatei im Container nicht vorhanden); der Teardown-Test ist dort nur in der CI mit `GMA_WEBKIT=1` prüfbar. Von der vollständigen `chromium-desktop`-Suite (268 Tests) lief lokal nur ein Teil; die vollständige Suite läuft in der CI.
- Neue/geänderte Tests: `zahlenheim.test.ts` (Wendeflächen: Tabelle, Plan + Replay, **Wendekorridor-Replays mit Negativkontrolle je Fläche**, Brückenstraße-Stabilität und Negativkontrolle der früheren Geometrie, **Westsperre bei Höchsttempo**, Gehzeit in der Spielerphysik), `zahlenheim-abnahme.test.ts` (R02/R03/R04: Spielerstart, Brunnen/Container, Freibadbecken, 21 Orte, 14 Fahrzeugspawns, 19 Tore, Mittelkreis in Modell/Painter/SVG), `validator-negativfaelle.test.ts` (R06, fünf Negativfälle), `zahlenheim-messung.test.ts`, `chunks.test.ts` (Spitzenbelegung, Gegenprobe voller Cache/Kamerasprung/Vorladebereich über Limit), `worlds.spec.ts` (Audio-Sonde, Ressourcenfreigabe, Spitzentexturen), dazu `worldspec.test.ts`, `analysis.test.ts`, `zahlenheim-bebauung.test.ts`, `map-registry.test.ts` aus dem ersten Auftrag.
- **Negativkontrollen** (Tests scheitern ohne die Korrektur): Wende mit blockierter Fläche (neun Flächen), frühere Brückenstraße-Geometrie, `noAudio: false` (AudioContext = 1), gefüllter Mittelkreis in Painter und Plan, Validator-Fälle (vor der Korrektur: Absturz in der Ableitung, kein Fehler, 12 s Laufzeit).
- **Audio (R08):** `audio.noAudio` deaktiviert die Phaser-Audioinitialisierung vollständig; im Browser 0 erzeugte AudioContexts (Proxy-Sonde auf `AudioContext`, `webkitAudioContext`, `OfflineAudioContext`), Fehlerliste nach Laden, Neustart und Zerstören in allen Läufen leer, keine Fehlerausnahme mehr. Die ursprüngliche Herkunft des WebKit-Fehlers ist nicht nachgewiesen.
- **Ressourcenfreigabe (R08):** Nach 5 Teleports über die Karte (12 Chunks resident) und `restart` bzw. `destroy`: am alten Texture-Manager 12 → **0** Chunk-Texturen, an den alten Canvas-Rückseiten 12 → **0** belegt (Breite/Höhe 0).
- Kartendaten jetzt: 279 Ausstattungsobjekte (156 Laternen, 66 Bäume, 12 Bänke, 6 Marktstände, 4 Hecken, 4 Sträucher, 4 Tore, 6 Liegen, 4 Container, 3 Paletten, 3 Fahrradständer, 2 Blumenkübel, 2 Zapfsäulen, je 1 Brunnen, Schaukel, Rutsche, Wippe, Klettergerüst, Sandkasten, Tankdach), 21 Orte, 53 Props.
- Screenshots (`node scripts/zahlenheim-screenshots.mjs docs/zahlenheim`, 23 Aufnahmen ohne Seitenfehler, Gesamtplan neu gerastert) und `paket3-24-fahrt.png` vom finalen Kartenstand neu erzeugt (Sichtprüfung durch den Entwickler: Mittelkreis des Fußballplatzes als ungefüllte Kontur; keine Sichtprüfung durch den Game Director).

**Messwerte Ergänzungsauftrag (Container, Software-Rendering, lastabhängig; keine iPad-Werte, keine Aussage zur iPad-Tauglichkeit):**
- Kompilierung (`compileWorldSpec(buildZahlenheimSpec())`, Median aus 15 Läufen): **9,6 ms** (6,5–27,8 ms).
- Collider je Kanal: beide 441, nur Fußgänger 0, nur Fahrzeug 19 (Poller-Sperrlinien) → Fußgängerkanal **441**, Fahrzeugkanal **460**.
- Kollisionsabfrage (200 000 Zufallspunkte): Spielfigur-Kreis **0,26 µs**, Fahrzeug (Mehrkreis) **0,50 µs** je Abfrage.
- Chunk-Renderer im Browser (`scripts/measure-zahlenheim.mjs`, zehn Teleports): Bake-Zeit je Chunk 9–11 ms (WebGL, Maximum 19,5–20,2 ms), 4–6 ms (Canvas, Maximum 11 ms); **maximale Belegung 12 Chunks** (Limit), Spitzenbedarf 6, sichtbar 4, vor Verdrängung **13**, gleichzeitig lebende Texturen **13** → berechneter Texturspeicher 48,2 MiB (12) bzw. **52,2 MiB** (Spitze 13); Verdrängungen 17–22 je Lauf.
- Durchquerung West–Ost (Brückenstraße bis Bahnübergang): zu Fuß **43,1 s** (5196 px bei 120 px/s, Spielerphysik), Auto **25,7 s** (5388 px, Fahrphysik, Höchsttempo 260 px/s auf Geraden, 120 px/s in Kurven).
- Fahrtaufnahme (`scripts/zahlenheim-fahrt.mjs`, `docs/zahlenheim/paket3-24-fahrt.png`, Protokoll `paket3-24-fahrt.json`): Fahrzeug `auto-markt-1` wurde im Stand auf der Bahnhofstraße (Mittellinie y = 2064) aufgestellt (nur diese Aufstellung ist ein Teleport), die Spielfigur stieg per Taste L ein, das Fahrzeug beschleunigte bei gehaltener Taste P über die reguläre Fahrphysik; Modus `driving`, Geschwindigkeit in der Vorprobe 157 px/s, in der Nachprobe 220 px/s, Höchstwert 260 px/s, 1133 px zurückgelegt (Statistik seit ZH-R12 aus allen Proben, `scripts/lib/fahrt-statistik.mjs`, Test `tests/unit/zahlenheim-fahrt-statistik.test.ts`), keine Seitenfehler.
- **Validator-Grenzfälle ZH-R06 (Poller-Grundrisse, `tests/unit/world/ableitungsgrenzen.test.ts`, 16 Tests):** ursprüngliche Reproduktion (Linie (100, 0)–(260, 0)), umgekehrte Endpunkte, alle vier Weltgrenzen horizontal und vertikal, überstehende Sperrlinie bei innenliegenden Pollern, rechnerischer Fall mit 19 992 überstehenden Pollern (42 Linien, nicht angelegt), gültige angrenzende Grundrisse. Für alle ungültigen Fälle weisen Mocks 0 Aufrufe von `deriveGeometry`, `createColliderSet` und `deriveRenderModel` nach; die sechs neuen Tests schlagen gegen den Stand `1323376` fehl.

**Grenzen:** (Stand vor den Korrekturen ZH-R: Objekte der Ausstattung waren reine Darstellung und nicht kollidierend; gilt nur noch für Tore, Liegen, Fahrradständer, Sandkasten und Tankdach;) die Ortsmarkierungen sind keine Interaktionspunkte (kein Missionsangebot, kein Abenteuerbuch, keine Zugangsrätsel – K-C/K-S bleiben offen). Die Bebauung ist ein Prototyp ohne externe Assets; Pixel-Art-, Paletten- und Renderingentscheidung (K-K, F3) bleiben offen. Der physische iPad-Test steht weiterhin aus. **Nachweisgrenzen der Korrekturen:** Der Wendenachweis gilt für die geprüften Fahrweisen (Planung bei R = 28/32 px, Verfolgungsregler im Wendekorridor), nicht für jede Spielweise; Bahndammweg und Waldweg wenden nur bis R ≤ 28 bzw. 32. Die Westsperre ist mit 21 Anfahrten bei Höchsttempo geprüft, nicht gegen jede denkbare Fahrt. WebKit lokal nicht ausgeführt; die Messwerte stammen aus Software-Rendering im Container und sind keine iPad-Werte; Fahrtaufnahme und Screenshots sind Sichtprüfungen des Entwicklers ohne Abnahme durch den Game Director; unabhängiges Review und fachliche Abnahme stehen aus.

## Lehrkraft-Integration Zahlenheim: ZH-20 (11.12.2026, Branch `feature/zahlenheim-characters`)
Umfang: Charakterkatalog, Provider-Ableitung, Validierung (`INTEGRATION_LEHRKRAEFTE.md`). Ausgeführt in einer Arbeitskopie des Branch-Stands (Linux, Node 22.23.5); **nicht ausgeführt:** WebKit (nur CI mit `GMA_WEBKIT=1`), physischer iPad-Test, unabhängiges Review (ZH-24), CI-Lauf auf GitHub (zum Zeitpunkt des Eintrags noch nicht beobachtet).

**Unit-Tests:** `npm run typecheck` fehlerfrei; `VITEST_MAX_WORKERS=1 npx vitest run`: **1167 bestanden, 2 übersprungen** (50 Testdateien bestanden, 1 übersprungen), davon 27 neu:
- `tests/unit/characters.test.ts` (10): acht Lehrkräfte in der Reihenfolge von GDD 14.2, Katalog gültig, Schlüsseltest (**keine Koordinaten, keine Spezialgebiete**), Begrüßungen ohne Auftrags- oder Angebotsvokabular (G9), eigenes Kennzeichen und eigene Farbe je Lehrkraft, kein Hinweistext; Negativfälle der Katalogprüfung (doppelte oder ungültige ID, leere oder überlange Texte, ungültiges Aussehen, kaputte Eingaben ohne Ausnahme).
- `tests/unit/world/zahlenheim-lehrkraefte.test.ts` (17): acht Anbieter über das Kartenregister, Position exakt gleich der des Ortes, `spec.providers` leer, Name und Begrüßung aus dem Katalog, kein Angebot, `concealed`, abgeleitete Daten gültig und deterministisch ohne geteilte Objekte, ohne Katalog keine Anbieter, Fußgängererreichbarkeit aller acht (`analyzePedestrianReach`), Gespräch über `GameCore` mit allen acht (erste Begegnung entdeckt, zweite nicht), Negativfälle der Zuordnung (fehlender, unbekannter, doppelter `ref`; ID-Kollision mit manuellem Anbieter; Standort in Kollisionsobjekt für den abgeleiteten Anbieter; ungültiger Katalog ohne Ausnahme), optionales Angebot und `concealed` in der Strukturprüfung.
- Angepasst: `providers.test.ts` (nicht-null-Zugriff auf das jetzt optionale Angebot, Prüfinhalt unverändert), `worldspec.test.ts` (nur Testname: ohne Katalog keine Anbieter). Unverändert grün: Diedorf-SHA-256-Regression, Rammtests, Wendeflächen, Erreichbarkeit, Schutztest „keine Wurzel-Markdown-Datei im Code“ (zunächst durch Kommentare in `src/characters/` ausgelöst und behoben).

**Build:** `npm run build` (Typprüfung, Vite-Build, `verify-prod-build`): erfolgreich („dist enthält keine Testschnittstelle“).

**Browser (Chromium; Playwright 1.65.2 mit vorinstalliertem Chromium über `GMA_CHROMIUM_PATH`):** vollständige Suite der Projekte `chromium-desktop`, `chromium-ipad-landscape` (Emulation, kein echtes iPad) und `chromium-canvas-fallback`: **677 bestanden, 0 fehlgeschlagen** (10,7 min), darin die neue Datei `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts` (3 Tests je Projekt): acht Anbieter mit stabilen IDs und keine Entdeckung beim Start; Gespräch mit jeder Lehrkraft (Aktion „Sprechen“, Dialog mit Name und Begrüßung, „Neu entdeckt!“, **kein Angebotsblock, kein „Annehmen“, kein Wort „Vorschau“, „Auftrag“, „Mission“ oder „Aufgaben“**, keine Konsolenfehler); zweites Gespräch ohne „Neu entdeckt!“. Alle bisherigen E2E-Tests (Diedorf-Anbieter, Missionsabläufe, Welten, Produktions-Build) unverändert grün.

**Grenzen:** Die Begrüßungstexte und Kennzeichen sind nicht freigegebene Entwürfe (G2); die Prüfungen belegen Struktur, Konsistenz und Verhalten, keine fachliche oder inhaltliche Abnahme. Minimap, Sichtbarkeit, Figuren und Fahrzeugverhalten sind nicht Gegenstand von ZH-20 (ZH-21 bis ZH-23). Die Erreichbarkeits- und Fahrzeugmessungen aus dem Konzept (`INTEGRATION_LEHRKRAEFTE.md`, B7) sind diskrete Näherungen aus einer Wegwerf-Analyse und kein dauerhafter Test.

## Lehrkraft-Integration Zahlenheim: ZH-21 (12.12.2026, Branch `feature/zahlenheim-characters`)
Prüfung der entdeckungsabhängigen Minimap-Sichtbarkeit (`GameCore.isRevealed`, Minimap-Filter, Snapshot-Feld `revealedProviderIds`). Nicht gemergt, nicht deployed, nicht unabhängig geprüft. Ausführung in einer Kopie im Scratchpad (Node 22, ohne WebKit).

**Abnahmekriterien:**
- AK-21-1 (Interaktion unabhängig von Sichtbarkeit): Unit-Tests `tests/unit/lehrkraft-sichtbarkeit.test.ts`: für alle acht unaufgedeckten Lehrkräfte `canInteractWith`, Interaktionsziel und Aktion „Sprechen“; Ziel vor und nach der Entdeckung identisch; außerhalb der Reichweite kein Ziel und keine Entdeckung. E2E: verborgene Lehrkraft zeigt „Sprechen“, `revealedProviderIds` leer.
- AK-21-2 (Minimap): E2E-Pixelprüfung am Standort von Herr Winkel: vor dem Gespräch nicht die Rautenfarbe, nach dem Gespräch `0xddbb65`; Negativkontrolle: Standort von Frau Bruchmann bleibt leer. Diedorf: `providers.spec.ts` (Raute und Dreieck von Beginn an) und Unit-Test der Fixture (alle aufgedeckt, ohne Entdeckung) unverändert grün.
- AK-21-3 (Unit): 11 Tests (`isRevealed` vor, nach erstem und zweitem Gespräch, Nähe ohne Gespräch, neue Sitzung, Fixture, `concealed: false`, Terminal mit `concealed`).

**Negativkontrollen (Mutationen, anschließend zurückgenommen):** `isRevealed` fest auf `true` → 8 von 11 Unit-Tests schlagen fehl; Minimap-Filter entfernt → der E2E-Test der Minimap schlägt an der Pixelprüfung vor dem Gespräch fehl.

**Ergebnisse:**
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1178 bestanden, 2 übersprungen** (51 Dateien bestanden, 1 übersprungen), davon 11 neu.
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Browser, Chromium (`chromium-desktop`, `chromium-ipad-landscape`, `chromium-canvas-fallback`), Teilmenge `zahlenheim-lehrkraefte`, `providers`, `minimap`: 97 bestanden, 0 fehlgeschlagen (darunter 2 neue Tests je Projekt).
- Browser, Chromium, **vollständige Suite** der drei Projekte: **683 bestanden, 0 fehlgeschlagen** (10,2 min; 677 vor ZH-21 plus 6 neue).

**Grenzen:** WebKit nur in der CI, kein physischer iPad-Test, kein unabhängiges Review. Der Zwischenstand ist weiterhin nicht deploybar (gebackene Marker und Figuren: ZH-22; H-1: ZH-23).

## Lehrkraft-Integration Zahlenheim: ZH-22 (12.12.2026, Branch `feature/zahlenheim-characters`)
Prüfung der Lehrkraftfiguren und ihrer Idle-Animation, des Entfernens der gebackenen Lehrkraftmarker und des Entwickler-Planexports. Nicht gemergt, nicht deployed, nicht unabhängig geprüft. Ausführung in einer Kopie im Scratchpad (Node 22, ohne WebKit).

**Abnahmekriterien:**
- AK-22-1 (Figuren): `tests/unit/characters-figure.test.ts`: acht Figuren aus dem Katalog, nur Formen (keine Assets); acht verschiedene Kennzeichen; bei gleicher Farbe sind alle Figurenpaare formverschieden (Farbe nie das einzige Merkmal); alle Formen liegen in jeder Pose in den Figurgrenzen; keine nicht endlichen Werte.
- AK-22-2 (Marker): `zahlenheim-lehrkraefte.test.ts`: kein Markerelement an einem Lehrkraftstandort; übrige Orte behalten drei Elemente je Ort; `zahlenheim-bebauung.test.ts`: Markerelemente 63 → 39; `planSvg` zeigt die acht Lehrkraftorte weiter (Differenz 24 Kreise mit und ohne `teacherPlaces`). Cache- und Chunk-Tests unverändert.
- AK-22-3 (Idle): reine Funktion von Kennung und Schrittzahl, Wechsel alle 4 Schritte, periodisch, jede Pose genau einmal je Zyklus, Bewegung ≤ 1,2 px bzw. 1,6 px, Lidschlag; Quelltextprüfung ohne Wanduhr, Zufall und Tweens. E2E: Posen laufen mit den Schritten und stimmen im Stillstand exakt mit `idlePose(id, simSteps)` überein; bei Pause und offenem Dialog bleiben Schritte und Posen gleich, danach läuft die Animation weiter.
- AK-22-4 (Tiefe): E2E: acht Figuren an den Anbieterpositionen, Tiefe 4 (unter Fahrzeug 5 und Spielfigur 10, über der Chunk-Ebene 0); Diedorf: keine Katalogfiguren.

**Negativkontrollen (Mutationen, anschließend zurückgenommen):** Posen aus der Wanduhr statt aus den Simulationsschritten → die drei E2E-Tests zu Pose, Pause und Dialog schlagen fehl; Lehrkraftmarker wieder gebacken → vier Unit-Tests schlagen fehl.

**Ergebnisse:**
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1196 bestanden, 3 übersprungen** (52 Dateien bestanden, 1 übersprungen); davon 18 neu (14 in `characters-figure.test.ts`, 4 in `zahlenheim-lehrkraefte.test.ts`; `zahlenheim-bebauung.test.ts` nur angepasst); übersprungen: zwei bisherige und die optionale Übersichtsausgabe (`GMA_FIGURE_DIR`).
- Browser: Teilmenge `zahlenheim-lehrkraefte` (Chromium Desktop): 10 von 10 bestanden. vollständige Suite (Chromium Desktop, iPad-Emulation, Canvas-Fallback): **698 bestanden, 0 fehlgeschlagen** (10,6 min; 683 vor ZH-22 plus 15 neue: 5 je Projekt). `npm run build` mit `verify-prod-build`: erfolgreich.

**Visuelle Übersicht:** `docs/zahlenheim/zh22-lehrkraefte-uebersicht.png` und `.svg` (aus denselben Formen wie die Szene erzeugt: `GMA_FIGURE_DIR=… npx vitest run tests/unit/characters-figure.test.ts`), Spielausschnitt `docs/zahlenheim/zh22-ingame-marktplatz.png` (Chromium, 2-fach).

**Grenzen:** Die Figuren sind eine Platzhalterlösung (G8); gestalterische Abnahme durch den Game Director steht aus. Nicht ausgeführt: WebKit lokal, physischer iPad-Test (Figurgröße auf dem Gerät), unabhängiges Review. Der Zwischenstand ist weiterhin nicht deploybar (H-1: ZH-23).

## Lehrkraft-Integration Zahlenheim: ZH-23 (12.12.2026, Branch `feature/zahlenheim-characters`)
Prüfung von H-1 (G6): gesteuerte Fahrzeuge stoppen vor Lehrkräften. Ausführung in einer Kopie im Scratchpad (Node 22, ohne WebKit); die CI des Pull-Request-Heads ist gesondert zu prüfen.

**Abnahmekriterien:**
- AK-23-1 (Stopp): `tests/unit/world/zahlenheim-h1.test.ts`: für jede der acht Lehrkräfte (darunter die vier fahrzeugerreichbaren Komma, Maß, Kubik, Zufall) Fahrt mit Volllast über `GameCore` (Einsteigen, Gas halten) aus bis zu 16 Anfahrtsrichtungen mit freiem Korridor (freie Richtungen je Lehrkraft von 16: Ziffer 9, Bruchmann 4, Komma 13, Maß 14, Winkel 6, Kubik 2, Unbekannt 3, Zufall 6): Abstand der Kollisionskreise zur Sperre in jedem Schritt ≥ 0 (keine Durchdringung), Geschwindigkeit nie negativ (**dokumentierter Grenzwert des Rückpralls: 0 px/s**), Endgeschwindigkeit 0, Kurs unverändert. Synthetisch: frontal, in 16 Winkeln und drei Schrittweiten (Tunnelschutz), Rückwärtsfahrt weg von der Sperre über die Physik-API (`throttle < 0`; `GameCore` bietet sie nicht an, ZH-R15), erneuter Anlauf, streifende Vorbeifahrt (kein Stopp, keine Drehung). E2E (Chromium): an den vier fahrzeugerreichbaren Standorten echte Eingabe (Einsteigen, `P` halten): Fahrzeug steht 30 px vor der Lehrkraftmitte, Geschwindigkeit nie negativ, Kurs unverändert, Aussteigen ohne Dialog und ohne Fehler.
- AK-23-2 (unverändert grün): Fahrzeugkanal 460 harte + 8 weiche Collider (Gesamtsatz 468 für Analysen), Fußgängerkanal 441; harte Collider und Fußgängerkanal sind bitgleich zur Karte ohne Katalog; die bestehenden Prüfungen zu Straßenerreichbarkeit, 14 Fahrzeug-Ausfahrten (Plan und Replay), neun Wendeflächen (Replay mit Kollisionsfreiheit), Rammtests, Fußgängererreichbarkeit der acht Lehrkräfte und die Diedorf-Regressionen (SHA-256, Fixture) liefen unverändert und bestanden – **Einschränkung (ZH-R14, behoben in der Nachbesserung unten):** die Prüfungen zu Ausfahrten, Wendeflächen und Rammtests liefen damals auf der Karte ohne Charakterkatalog, also ohne die acht Sperren; ihre Aussage „unverändert grün“ galt erst nach der Nachbesserung für die ausgelieferte Karte; der Compiler weist Sperren in Wendeflächen und auf Spawns als Fehler aus (Gesamtsatz).
- AK-23-3 (E2E): vollständige Suite in Chromium Desktop, iPad-Emulation und Canvas-Fallback bestanden, darunter alle Lehrkrafttests (Dialoge, Minimap vor und nach der Entdeckung, Figuren, Pause) und `prod.spec.ts`; `npm run build` mit `verify-prod-build` erfolgreich. WebKit nur in der CI.
- AK-23-4 (Dokumentation): `README.md`, `TASKS.md`, `DECISIONS.md` (ZD-22 bis ZD-25), `ARCHITECTURE.md`, `TESTING.md`, `CHANGELOG.md`, `AGENTS.md`, `INTEGRATION_LEHRKRAEFTE.md` (Abschnitt 12), Ist-Stand und Zielkonzept getrennt.

**Negativkontrollen:**
- Harter Collider statt weicher Sperre an derselben Stelle: Rückprall deutlich negativ (−25 % ab 20 px/s) – belegt, dass der Test den Unterschied erkennt und die harte Antwort unverändert ist.
- Leere weiche Menge und fehlender Parameter liefern eine bitgleiche Fahrspur an harten Wänden.
- `stepVehicle` ohne `soft` (Altverhalten H-0): das Fahrzeug erreicht den Lehrkraftmittelpunkt (< 3 px).
- Mutation: `GameCore` übergibt die Sperren nicht → alle acht Unit-Tests „Stopp vor jeder Lehrkraft“ und alle vier E2E-Tests schlagen fehl; anschließend zurückgenommen.
- Ohne Katalog (Karte ohne Lehrkräfte): 460 Fahrzeug-Collider, keine Sperren, 441 Fußgänger-Collider.

**Ergebnisse:**
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1216 bestanden, 3 übersprungen** (53 Dateien bestanden, 1 übersprungen); 20 neu.
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Browser, Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite: **710 bestanden, 0 fehlgeschlagen** (11,0 min; 698 vor ZH-23 plus 12 neue: 4 je Projekt).

**Grenzen:** Nicht ausgeführt: WebKit lokal, physischer iPad-Test, unabhängiges Review (ZH-24). Die Sperre schützt vor dem gesteuerten Fahrzeug; automatischer Verkehr existiert nicht. Der Stopp ist abrupt (Geschwindigkeit 0 bei Kontakt, ohne Ausrollen); eine sanftere Gestaltung ist nicht entschieden (ZD-25). Die Wiederverwendung für Fußgänger ist nur vorbereitet.

## Lehrkraft-Integration Zahlenheim: ZH-24-Nachbesserung ZH-R13 bis ZH-R17 (12.12.2026, Branch `feature/zahlenheim-characters`, PR #36)
Anlass: unabhängiges Review ZH-24 (Codex), CHANGES REQUESTED zu HEAD `8c902ba`. Ausführung in einer Kopie im Scratchpad (Node 22, ohne WebKit); die CI des neuen Heads ist gesondert zu prüfen. Der Reviewtext lag nicht im Wortlaut vor (ZH-R17: Annahmen in `DECISIONS.md` ZD-29).

**Korrekturmatrix und Nachweise** (Fehlernachweis: die neuen Tests laufen gegen `8c902ba` bzw. gegen eine Mutation, die den Fix entfernt; Datei `tests/unit/world/zahlenheim-h1-review.test.ts`, soweit nicht anders genannt):
| Befund | Korrektur | Nachweis am bisherigen HEAD / Negativkontrolle |
|---|---|---|
| ZH-R13 (P1) | `settleAfterSoft`: Endpose gegen harte Collider und Sperren prüfen, bis zu vier Runden hart/weich herausschieben, sonst Rückfall auf die gültige Pose vor dem Schritt (Geschwindigkeit 0); Toleranz `POSE_EPSILON` | Ohne die Endposenprüfung schlagen sechs Tests fehl: Kubik-Fall (3822,5 \| 1483,5; 55°; 260 px/s; dt 1/60; Vollgas; steer −1: Endpose (3824,457 \| 1485,974) steckt in einem harten Collider), Folgeschritte, feines Raster, Gegenprobe des Prüfers, Engstelle Frau Kubik mit realen Inputs, schrittweise Freifahrprüfung; das feine Raster (279 735 Schritte um alle acht Sperren): am alten Stand 153 ungültige Endposen (Ziffer 16, Bruchmann 43, Komma 12, Maß 12, Winkel 24, Kubik 22, Unbekannt 8, Zufall 16), jetzt 0. Hartkontakt bitgleich: Zustände mit `soft` fehlend, leer, fern und mit den echten Sperren (fern der Sperren) identisch zur harten Physik (14 Spawns × 8 Kurse × 3 Lenkungen × 120 Schritte). |
| ZH-R14 (P2) | `zahlenheim.test.ts` und `zahlenheim-abnahme.test.ts` laufen auf `MAP_REGISTRY['zahlenheim']` mit Wächter (8 Sperren, 460 harte, 8 weiche); Wände und Negativkontrollen über `withHardWalls`/`withHardSet` in die wirksamen Mengen (`tests/unit/world/zahlenheimKarten.ts`); neue Tests: Sperren überlappen keine Straße, Wendefläche, keinen Spawn; genau 9 Wendeflächen, genau 14 Spawns/Ausfahrten | Mutation (`withHardWalls` ignoriert die Wände): 19 Tests schlagen fehl (je Wendefläche Korridor- und Blockadetest, neun Flächen, dazu der Wirksamkeitstest). Alter Test auf der Registerkarte: die Negativkontrolle „ohne Sperrlinien“ schlägt fehl, weil nur `vehicleColliders` ersetzt wurde und die Physik `vehicleHard` nutzt. Negativkontrolle Straßenüberlappung: eine auf die Fahrbahn gesetzte Sperre wird erkannt und blockiert die Fahrbahn tatsächlich. Wächter schlägt ohne Sperren an. |
| ZH-R15 (P2, Stand `9252bb6`; **inzwischen durch EXT-01 behoben, siehe den folgenden Abschnitt**) | Keine neue Mechanik. Charakterisierung mit realen `GameCore`-Inputs, schrittweise (Kontakt, Abstand, Geschwindigkeit, harte Überlappung je Schritt): 223 Anfahrten, 203 Sperrenkontakte, 187 kommen mit Lenken frei, **16 bleiben blockiert** (13 in Engstellen, 3 bei Anfahrt auf eine Sperrenecke); Aussteigen gelingt in allen 16. Harter Vergleichscollider: alle Kontakte kommen frei. Rückwärtsfahrt nur als Eigenschaft der Physik-API (`throttle < 0`) dokumentiert und getestet; `GameCore` übergibt nie negatives Gas | Negativkontrolle der Messung: frühes Ausweichen bleibt frei, Frontalkontakt bleibt gestoppt (frei = kein Kontakt und > 60 px). Der Befund lag beim Game Director (`DECISIONS.md` ZD-28) und wurde mit EXT-01 (ZD-30) entschieden. |
| ZH-R16 (P3) | Indexschleife statt `forEach`; Meldung „Charakter[i]: Lücke in der Liste (fehlender Eintrag)“ (`src/characters/validate.ts`) | Mit dem alten `validate.ts` schlagen beide neuen Tests in `characters.test.ts` fehl (Lücke wird nicht gemeldet; die Ableitung lehnt den Katalog nicht ab); Negativkontrolle: `forEach` besucht bei einer Lücke nur 7 von 8 Einträgen. |
| ZH-R17 (P3) | Berichtigt: Rückwärtsfahrt („bleibt immer möglich“) in ZD-23, Codekommentar und Testname; „AK-23-2 unverändert grün“ (nur Karte ohne Sperren); Implementierungsstatus in README, AGENTS.md, TASKS.md, CHANGELOG.md (ältere „Bekannt, nicht umgesetzt“ als historisch gekennzeichnet); Testzahl `characters-figure` (15 Tests, 1 übersprungen). Snapshot-Felder (`discoveredTeacherIds`, `revealedProviderIds`, `figures`) und Collider-Zahlen (460 + 8 = 468, 441) gegen den Code geprüft: stimmen | Dokumentationskorrektur; Schutztest „keine Root-Markdown-Datei im Code“ weiter grün. |

**Ergebnisse:**
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1234 bestanden, 3 übersprungen** (54 Dateien bestanden, 1 übersprungen); 18 neu (16 in `zahlenheim-h1-review.test.ts`, 2 in `characters.test.ts`); bestehende Tests in `zahlenheim.test.ts`, `zahlenheim-abnahme.test.ts` und `zahlenheim-h1.test.ts` angepasst (Registerkarte, Namen).
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Browser, Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite: **710 bestanden, 0 fehlgeschlagen** (11,2 min; unverändert gegenüber ZH-23, keine E2E-Änderung).

**Grenzen:** Nicht ausgeführt: WebKit lokal, physischer iPad-Test, gezieltes Nachreview (Codex). Das Raster zu ZH-R13 lässt Fälle aus, in denen bereits die unveränderte harte Auflösung eine Restüberlappung hinterlässt (vorbestehend, nicht Gegenstand des Befunds). ZH-R15 ist ein offener Befund, kein behobener. Die vorläufigen Figuren und die Entwurfstexte bleiben nicht freigegeben.

## EXT-01 und Issues #26/#35 (12.12.2026, PR #36, Basis HEAD `9252bb6`)
Commits: `27d976b` (EXT-01 / ZH-R15), `a3dfb1a` (Issue #26), `9ddcbc9` (Issue #35); Dokumentation: `DECISIONS.md` ZD-30 bis ZD-32.

### Korrekturmatrix
| Punkt | Umsetzung | Nachweis (Tests, Negativkontrollen) |
|---|---|---|
| EXT-01 / ZH-R15 | Drei Aktionstasten im Fahrzeug: P beschleunigt, L bremst und fährt nach dem Stillstand bei weiterem Halten (0,3 s) rückwärts (`maxReverse` 90 px/s, vorhandene Physik), E steigt aus (Stillstand und freier Ausstieg); Bremse vor Gas; Touch (HUD E/P/L) und Tastatur (`KeyE`); Schutz vor alten Eingabezuständen (`brakeReleaseCount`, E nur als Flanke bei bereits gefahrenem Fahrzeug) | `tests/unit/core.test.ts` (neuer Block „EXT-01“, angepasste R01/R04/GAME-02-Tests), `tests/unit/input.test.ts` (E, `brakeReleaseCount`, Reset/Sperre), `tests/unit/world/zahlenheim-h1-review.test.ts`: **Messreihe mit 223 Anfahrten wiederholt (exakt 223 Anfahrten, 203 Sperrenkontakte wie zuvor), alle 203 lösbar, keine Durchdringung von Sperre oder hartem Collider, kein Rückprall (Zwilling ohne Sperren ordnet vorbestehende harte Effekte zu)**; die 16 bisher blockierten Szenarien (am Test selbst als `blockedBefore === 16` nachgewiesen, ohne Rückwärtsgang nicht lösbar) sind mit dem Rückwärtsgang alle lösbar; E2E: `game.spec.ts` (Rückwärtsgang, Altzustände, Pause/Reset), `touch-cdp.spec.ts` (Mehrfinger L + Joystick + E, Pause), `tap.spec.ts`, `providers.spec.ts`, `zahlenheim-lehrkraefte.spec.ts`. Mutationen (je in der Arbeitskopie, danach zurückgenommen): Sperre `brakeLockedAt` entfernt → Test „Altzustand“ schlägt fehl; `wasDriving` entfernt → „E im Einsteigeschritt“ schlägt fehl; Haltezeit 0 → fünf Tests schlagen fehl; Rückwärtsfahrt mit gehaltenem P zugelassen → drei Tests schlagen fehl |
| Issue #26 | Ursache: haftender Antwortbereich (`position: sticky; z-index: 1`) malt über den Dialog ohne `z-index`; Behebung: `isolation: isolate` am Panel, `z-index: 2` am Dialog | `tests/e2e/overlay/stacking.spec.ts`: Stapelreihenfolge per `elementFromPoint` (Panel kurz nicht `inert`), vier Zustände × drei Fenstergrößen, beide Schaltflächen an Mitte und vier Ecken oben, Hintergrund gesperrt, Fokus bleibt im Dialog, Negativkontrolle mit früherem CSS; **mit dem früheren CSS schlagen die Zustandstests fehl** (Mutation: „dock liegt über dem Dialog“); läuft in Chromium (Desktop, iPad) und WebKit (CI) |
| Issue #35 | `src/ui/zoomGuard.ts`: Gestenereignisse abbrechen, Doppeltipp auf der Spielsteuerung abbrechen, Viewport bei bleibender Vergrößerung zurücksetzen; `touch-action: manipulation` im Overlay; keine nativen Eingabefelder | `tests/unit/zoomGuard.test.ts` (9 Tests inkl. Negativkontrolle), `tests/e2e/touch/zoom.spec.ts` (5 Tests; Chromium-iPad-Emulation, WebKit in der CI); Mutation ohne `installZoomGuard()`: zwei Tests schlagen fehl. **Wirkung auf einem echten iPad nicht nachgewiesen.** |

### Ergebnisse
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1262 bestanden, 3 übersprungen** (55 Dateien bestanden, 1 übersprungen); neu bzw. erweitert: `core.test.ts` (Block „EXT-01“), `input.test.ts`, `zahlenheim-h1-review.test.ts` (Messreihe, Zwilling ohne Sperren), `zoomGuard.test.ts` (9).
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Browser, Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite am Stand `9ddcbc9` (Testcode unverändert in `a5e9672`): **755 bestanden, 0 fehlgeschlagen** (12,0 min).
- Vorab gezielte Läufe: 125 Tests (Fahrzeug, Touch, Anbieter, Zahlenheim) und 35 Tests (Stapelreihenfolge, Zoom) in Desktop und iPad-Emulation bestanden; ein Fehlgriff im Zoomtest (Auswahlfelder der Testansicht) vor dem Commit behoben.
- **CI (GitHub Actions, Workflow „CI“, jeweils `pull_request`, Versuch 1, alle Jobs einschließlich WebKit und `CI-Ergebnis`):** HEAD `8c902ba`: [Lauf 48951820912](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48951820912) `success`; HEAD `9252bb6`: [Lauf 48966343228](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48966343228) `success`; HEAD `a5e9672`: [Lauf 48973689731](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48973689731) `cancelled` (durch den nachfolgenden Push verdrängt, **kein** Nachweis für diesen HEAD); HEAD `d09c60f` (EXT-01, Issues #26/#35): [Lauf 48974720028](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48974720028) `success`, zehn von zehn Jobs. Die Läufe gelten jeweils nur für den genannten SHA.

### Nicht ausgeführt, offen
- **Physischer iPad-Test (zwingend):** Emulation und WebKit-CI sind kein endgültiger Nachweis für Issue #35 (Doppeltipp-Zoom, Pinch, bleibende Vergrößerung, Fokus) und für die neue Fahrzeugsteuerung (drei Tasten mit mehreren Fingern, Rückwärtsgang, Aussteigen). Checkliste: (1) Doppeltippen und schnelles Tippen auf L, P, E und auf die Spielfläche ohne Zoom; (2) Zweifinger-Pinch auf Spielwelt und Spielsteuerung ohne Zoom *(berichtigt durch ZH-R23/ZH-R26, ZH-R27: der ursprüngliche Punkt „Pinch auf … Aufgabenoverlay ohne Zoom“ ist überholt; in Aufgabenoverlay, Menü und Charakterdialog ist Pinch ausdrücklich erwünscht)*; (3) Joystick + P + L gleichzeitig, E nur im Stillstand; (4) Rückwärtsfahren mit L, Lenken im Rückwärtsgang, Loslassen; (5) Abbruchdialog in den drei Zuständen (Eingabefeld, Rückmeldung, Hinweis) vollständig sichtbar, beide Schaltflächen bedienbar; (6) nach dem Wechsel Hoch-/Querformat kein dauerhaft vergrößerter Zustand.
- WebKit lokal damals nicht ausgeführt (Stand `d09c60f`; seit ZH-24.1 lokal ausgeführt, siehe unten); unabhängiges Nachreview (ZH-24.1, Codex); gestalterische Abnahme der Figuren und fachliche Freigabe stehen weiter aus.
- Annahmen zu EXT-01 (0,3 s Haltezeit, P blockiert Rückwärtsgang, Tastenreihenfolge E/P/L) sind Umsetzungsdetails und bedürfen der Bestätigung (ZD-30).

## ZH-24.1 Nachbesserung ZH-R18 bis ZH-R22 (12.12.2026, PR #36, Basis HEAD `d09c60f`)
Anlass: unabhängiges Nachreview ZH-24.1 (Codex), CHANGES REQUESTED zu HEAD `d09c60f`. Ausführung in einer Kopie im Scratchpad (Node 22); Chromium vollständig, WebKit lokal erst nach der Nachinstallation von Browser und Systemabhängigkeiten (Ergebnis unter „Ergebnisse“); Festlegungen: `DECISIONS.md` ZD-33 bis ZD-37. Commits: ZH-R18, ZH-R19, ZH-R20/ZH-R21 (inkl. HUD-Beschriftung), Dokumentation ZH-R22.

### Korrekturmatrix
| Befund | Umsetzung | Nachweis und Negativkontrolle |
|---|---|---|
| ZH-R18 (P2) | `GameCore.lastBrakeReleaseCount`: Zählerwechsel von L setzt `reverseHold` zurück | `core.test.ts`: 17 Halteschritte, Freigabe/Neudrücken zwischen zwei Schritten, wiederholte Freigaben, Pause/Reset/Neudrücken über `InputState` und `readInputFrame`, keine Überkorrektur bei durchgehend gehaltenem L. **Negativkontrolle:** am Stand `d09c60f` scheitern 3 der 4 neuen Tests (der vierte prüft die Nicht-Überkorrektur) |
| ZH-R19 (P2) | CSS unter 520 px Höhe: Menü links neben der Minimap, Tasten 44 px, 6 px Abstand | `tests/e2e/touch/hud-layout.spec.ts`: 9 Größen × (Stillstand, Fahrt), Abstand ≥ 4 px zwischen allen Elementen, `elementFromPoint` an 5 Punkten, Tippen auf Menü/E. **Negativkontrolle:** mit dem alten CSS scheitern 568 × 320 und 640 × 360 (Überlappung) sowie der Tipptest bei 568 × 320 (Menü blieb zu) |
| ZH-R20 (P3) | `zoomGuard`: Einfingertipps je Bedienelement mit Position, Bewegung, Dauer, weiteren Fingern; HUD ersetzt die Teilelemente der Tasten nicht mehr | 14 Unit-Tests; E2E: schneller Doppeltipp auf L, Joystick/Taste/Menü unabhängig, räumlich getrennte Tipps, schnelles P bei gehaltenem Joystick (CDP), Zweifingergeste, stabile Teilelemente. **Negativkontrolle:** mit dem Stand `d09c60f` scheitern 13 Unit-Tests; mit dem alten HUD scheitern 2 E2E-Tests (P-Tipp bei gehaltenem Joystick, Teilelemente) |
| ZH-R21 (P3) | `fixedScaleViewport`, Prüfung der Anfangsskalierung, höchstens 3 erfolglose Rückstellungen, Ruhen in Lesekontexten, Pinch nur außerhalb der Lesekontexte | Unit: Direktiven in jedem Zwischenzustand, Anfangsskala, Begrenzung und Wiederaufnahme, Lesekontext; E2E (Chromium, CDP-Seitenzoom): Meta-Schreibvorgänge enthalten `viewport-fit=cover`, Ursprungswert wiederhergestellt, ≤ 6 Schreibvorgänge bei acht Zoomstufen, Menü offen: keine Rückstellung, danach Rückstellung beim nächsten Tippen |
| ZH-R22 (P3) | Dokumentation berichtigt (ZD-37) | Textprüfung gegen den Code; Diedorf-Collider (33) durch `collision-channels.test.ts` festgeschrieben |

**Grenzen der automatisierten Nachweise (ZH-R21):** Chromium ignoriert die Viewport-Rückstellung für den Seitenzoom; die E2E-Tests belegen die Abläufe, nicht dass Safari die Skalierung zurücknimmt. Gestenereignisse (`gesturestart` usw.) gibt es nur in WebKit; sie sind im Unit-Test mit Attrappen und im E2E-Test mit synthetischen Ereignissen geprüft, nicht mit einem echten Zweifinger-Pinch. Die Latenz der Testwerkzeuge überschreitet in langsamen Umgebungen das Zeitfenster von 350 ms; die E2E-Tests halten dafür `performance.now()` der Seite während der beiden Tipps an (`withFrozenClock`, die Spielsimulation nutzt es nicht), das exakte Zeitfenster prüfen die Unit-Tests. WebKit-Läufe finden nur in der CI statt. **Der physische iPad-Test bleibt zwingend erforderlich** (Checkliste im Abschnitt „EXT-01 und Issues #26/#35“, ergänzt um: Menü und Aktionstasten bei Handy- und Tablet-Querformat ohne Fehltreffer; schnelles Tippen auf P bei gehaltenem Joystick ohne Zoom; Pinch in Menü und Aufgabenoverlay; nach dem Schließen eines vergrößerten Menüs springt die Ansicht beim nächsten Tippen zurück).

### Ergebnisse
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1282 bestanden, 3 übersprungen** (55 Dateien bestanden, 1 übersprungen), darunter die Messreihe mit 223 Anfahrten und alle bisherigen Abnahmetests (AK-23, Rammtests, 14 Ausfahrten, neun Wendeflächen, Fußgängererreichbarkeit, Diedorf-Regressionen).
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Browser, Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite am Stand `aa3dbd1` plus Dokumentation (Testcode unverändert bis auf einen Zusatz in `collision-channels.test.ts`, der in der Unit-Suite läuft): **775 bestanden, 0 fehlgeschlagen** (12,6 min). Vorab gezielte Läufe: `hud-layout`, `zoom`, `zoom-cdp` je mehrfach grün (zuletzt 13 von 13 für Zoom).
- **Lokaler WebKit-Lauf** (Playwright-WebKit, iPad-Querformat-Emulation, in der Scratchpad-Kopie; Systemabhängigkeiten im Container nachinstalliert): **312 von 312 bestanden** am Stand `6038c1d`.
- **CI (Workflow „CI“, `pull_request`, Versuch 1):**
  - HEAD `113ef86`: [Lauf 48986810647](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48986810647) **`failure`**. Nur der WebKit-Job scheiterte (`zoom.spec.ts`, schneller Doppeltipp auf L: der Einsteige-Tipp lag in WebKit weniger als 350 ms vor dem Paar, der Schutz brach daher auch den ersten Tipp des Paars ab – korrektes Verhalten, falsche Testannahme). Alle übrigen Jobs `success`.
  - HEAD `6038c1d` (Testkorrektur: 500 ms Wartezeit vor dem Paar): [Lauf 48989324321](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48989324321) **`success`**, zehn von zehn Jobs (Klassifizierung, Abhängigkeiten, Typprüfung/Unit/Build, Chromium Teil 1 bis 3, Chromium, Canvas-Fallback, WebKit, `CI-Ergebnis`). Dies ist der CI-Nachweis für den Code-Stand der Nachbesserung.
  - HEAD `6583d72` (nur Dokumentation nach `6038c1d`): [Lauf 48990977387](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48990977387) `success`. Der Lauf war ein **vollständiger** Lauf (Modus `full`, da der PR-Gesamtdiff technische Dateien enthält), kein Dokumentationsschnellpfad. Spätere Dokumentationscommits ändern den Nachweis nicht; den CI-Link des jeweils aktuellen Heads nennt der Abschlussbericht bzw. die PR-Beschreibung.

## ZH-24.2 Nachbesserung ZH-R23 bis ZH-R25 (12.12.2026, PR #36, Basis HEAD `7e8194f`)
Anlass: unabhängiges Nachreview ZH-24.2 (Codex), CHANGES REQUESTED zu HEAD `7e8194f`. Ausführung in einer Kopie im Scratchpad (Node 22) mit Chromium (`GMA_CHROMIUM_PATH`) und lokal installiertem Playwright-WebKit (Browser und Systemabhängigkeiten im Container nachinstalliert). Festlegungen: `DECISIONS.md` ZD-38 bis ZD-40. Commit `fc310ef` (Code und Tests), danach ein Dokumentationscommit; ein gemeinsamer Push.

**Hinweis zur Lesart älterer Abschnitte (ZH-R25):** Aussagen wie „WebKit lokal nicht ausgeführt“ oder „nur CI“ in früheren Abschnitten beschreiben den jeweils damaligen Stand. Seit ZH-24.1 läuft WebKit auch lokal (Projekt `webkit-ipad-landscape`, `PLAYWRIGHT_BROWSERS_PATH=<Ablage> GMA_WEBKIT=1 npx playwright test --project=webkit-ipad-landscape --trace off`); die CI führt WebKit weiterhin als Pflichtjob aus.

### Korrekturmatrix
| Befund | Umsetzung | Nachweis und Negativkontrolle |
|---|---|---|
| ZH-R23 (P2) | Viewport-Meta ohne `maximum-scale`/`user-scalable=no` (`viewport-fit=cover` bleibt); `touch-action: none` nur auf `#game`, `#game canvas`, HUD-Schaltflächen und Joystick, nicht auf `html`/`body` *(berichtigt durch ZH-R26: „HUD-Schaltflächen“ umfasste über `#hud button` auch die Schaltflächen der Lesekontexte)*; `.menu-overlay` `manipulation`, `.gma-ov-left`/`.gma-ov-right` `pan-y pinch-zoom` (ZD-38) | `tests/e2e/chromium/pinch-cdp.spec.ts` (6 Tests): **echte Zweifingergesten** (zwei Berührungspunkte über CDP `Input.dispatchTouchEvent`, vom Browser als Pinch erkannt), gemessen wird `visualViewport.scale`. Positivkontrolle der Harness (neutrale Seite zoomt auf 5, Seite mit `maximum-scale` bleibt 1); Menü, Charakterdialog und Aufgabenoverlay zoomen (> 1,3); Spielwelt und Joystick bleiben ≤ 1,01; Welt nach dem Menü weiter gesperrt. Ergänzend (CSS-Abfrage, kein Nachweis): berechnete `touch-action`-Schnittmenge der Vorfahren, `zoom.spec.ts`. **Negativkontrollen (Mutation in der Kopie):** altes Meta → Menü, Dialog und Overlay scheitern (3 Tests); `touch-action: none` auf `body` → dieselben 3 scheitern; `touch-action: auto` auf Spielwelt → Welttest scheitert (2 Tests). Mutationen zurückgenommen |
| ZH-R24 (P3) | `zoomGuard.ts`: Abstand Start→Ende (`TAP_SLOP_PX`) beim `touchend` auch ohne `touchmove` (ZD-39); CDP-Zweifingertest zählt die beendeten Berührungen | 2 neue Unit-Tests (Reviewfall 150 px Abstand ohne `touchmove`; Grenze 12 px = Tipp, 13 px nicht). **Negativkontrolle:** ohne die Abstandsprüfung scheitern beide. CDP-Test: erwartet 3 beendete Berührungen und mindestens 2 `touchend`-Ereignisse, bevor `prevented` geprüft wird; eine leere Liste besteht nicht mehr |
| ZH-R25 (P3) | Widerspruch zur lokalen WebKit-Ausführung berichtigt (Hinweis oben, Berichtigung im Abschnitt ZH-24.1); CI-Nachweis in der PR-Beschreibung (ZD-40) | Textprüfung |

**Grenzen der automatisierten Nachweise (ZH-R23):** Der Chromium-Nachweis belegt die Auswertung von `touch-action` und Viewport-Meta im Chromium-Mobilkontext, **nicht** das Verhalten von Safari/iPadOS (Safari ignoriert `maximum-scale` und `user-scalable`; ob dort Pinch in Menü, Dialog und Overlay möglich und in der Spielwelt gesperrt ist, ist nur physisch prüfbar). `Input.synthesizePinchGesture` zoomte in dieser Umgebung nicht (auch nicht auf einer neutralen Seite) und wurde deshalb nicht verwendet. Chromium nimmt die Viewport-Rückstellung des Guards nicht an; der Test setzt die Skalierung per CDP zurück. In WebKit gibt es keine CDP-Gesten; dort sichern die Tests nur die Schutzlogik (Gestenereignisse, Doppeltipp). Scrollen im Aufgabenoverlay bleibt durch `pan-y` erhalten (berechnete Werte geprüft, keine Scrollgeste im Test).

### Ergebnisse
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1284 bestanden, 3 übersprungen** (55 Dateien bestanden, 1 übersprungen), darunter die Messreihe mit 223 Anfahrten und alle bisherigen Abnahmetests; Fahrzeugphysik, Steuerung, Kartengeometrie und Charaktergrafiken sind unverändert (Diff nur in `index.html`, `styles.css`, `overlay.css`, `zoomGuard.ts`, Tests und Dokumentation).
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite: **781 bestanden, 0 fehlgeschlagen** (13,4 min).
- **Lokaler WebKit-Lauf** (`webkit-ipad-landscape`): **312 von 312 bestanden** (4,6 min).
- **CI des aktuellen Heads:** Der Nachweis (HEAD-SHA, Lauf-Link, Job-Ergebnisse) steht in der Beschreibung des PR #36. Er wird bewusst nicht in einem weiteren Dokumentationscommit nachgetragen, weil jeder Commit den Head ändert (ZD-40). Zuletzt bereits belegt: HEAD `7e8194f`, [Lauf 48993690947](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48993690947) `success`, zehn von zehn Jobs.

**Nicht ausgeführt / offen:** physischer iPad-Test (zwingend: Pinch in Menü, Charakterdialog und Aufgabenoverlay, Sperre in der Spielwelt und auf der Steuerung, Doppeltipp, bleibende Vergrößerung, Mehrfingersteuerung); gezieltes Nachreview ZH-24.3 (Codex); Bestätigung der Annahmen zu ZD-30.

## ZH-24.3 Nachbesserung ZH-R26 und ZH-R27 (12.12.2026, PR #36, Basis HEAD `8220379`)
Anlass: unabhängiges Nachreview ZH-24.3 (Codex), CHANGES REQUESTED zu HEAD `8220379`. Ausführung in einer Kopie im Scratchpad (Node 22) mit Chromium (`GMA_CHROMIUM_PATH`) und lokal installiertem Playwright-WebKit. Festlegungen: `DECISIONS.md` ZD-41, ZD-42. Commit `e57302e` (CSS und Tests), danach ein Dokumentationscommit; ein gemeinsamer Push.

### Korrekturmatrix
| Befund | Umsetzung | Nachweis und Negativkontrolle |
|---|---|---|
| ZH-R26 (P2) | `src/ui/styles.css`: `#hud button, .joystick-base` behält nur `pointer-events: auto`; `touch-action: none` steht nur noch auf `.menu-button`, `.action-button`, `.joystick-base`. Systematisch geprüft: alle `touch-action`-Regeln (`styles.css`, `overlay.css`), keine Zuweisung im Code, Vorfahren und alle interaktiven Elemente der drei Lesekontexte (ZD-41) | `tests/e2e/chromium/pinch-cdp.spec.ts`, Block ZH-R26 (6 Tests, echte CDP-Gesten über `Input.dispatchTouchEvent`): Pinch mit Gestenstart auf „Weiterspielen“, „Schließen“ (Charakterdialog) und Tastaturtaste „1“ vergrößert (> 1,3); `simSteps` unverändert, `paused` wahr; danach bedient ein Tippen die Schaltfläche bzw. Taste (Menü und Dialog schließen, Ziffer erscheint im Antwortfeld, vorher nicht durch die Geste ausgelöst); vertikales Touch-Scrollen ab Taste „5“ bei 850 × 375 px (Spalte scrollt > 20 px); Pinch auf Menüknopf, Fahrzeugtaste und Joystick bleibt ≤ 1,01. Ergänzend (CSS-Abfrage, kein Nachweis): kein interaktives Element der Lesekontexte sperrt Pinch oder `pan-y`. **Negativkontrollen:** (1) Mutation mit dem CSS des HEAD `8220379`: die vier Positivtests scheitern an der echten Geste (Skalierung 1, Scrollweg 0); (2) im Test zur Laufzeit eingefügte alte Regel: Pinch ab Taste bleibt 1, Scrollweg ≤ 2 px |
| ZH-R27 (P3) | iPad-Checklisten (TECH-01, EXT-01) berichtigt; ältere WebKit-Angaben der PR-Beschreibung als historisch gekennzeichnet; Overlay-Test um die Prüfung nach dem Schließen ergänzt (ZD-42) | Overlay-Test: Overlay per Abbruch mit Bestätigung geschlossen, Skalierung **nur im Test** per CDP auf 1 gesetzt (keine Entzoomung durch die App, keine Aussage über Safari), danach Pinch auf der Spielwelt ≤ 1,01 |

**Bestehende Tests:** Die Gestensperre für Spielwelt, Joystick und Fahrzeugtasten (`zoom.spec.ts`, `zoom-cdp.spec.ts`, Block ZH-R23) und die Mehrfinger- und Touch-Tests sind unverändert grün; `pinch-cdp.spec.ts`, `zoom-cdp.spec.ts` und `zoom.spec.ts` liefen vorab zweimal hintereinander mit je 25 von 25.

### Ergebnisse
- `tsc --noEmit`: fehlerfrei.
- Unit-Tests gesamt (`VITEST_MAX_WORKERS=1`): **1284 bestanden, 3 übersprungen** (unverändert; die Änderung betrifft nur CSS und E2E-Tests).
- `npm run build` mit `verify-prod-build`: erfolgreich.
- Chromium (Desktop, iPad-Emulation, Canvas-Fallback), vollständige Suite: **787 bestanden, 0 fehlgeschlagen** (13,2 min).
- **Lokaler WebKit-Lauf** (`webkit-ipad-landscape`): **312 von 312 bestanden** (4,3 min).
- **CI des aktuellen Heads:** steht in der Beschreibung des PR #36, nicht in einem weiteren Commit (ZD-40). Zuletzt bereits belegt: HEAD `8220379`, [Lauf 49000562257](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/49000562257) `success`, zehn von zehn Jobs.

**Grenzen:** Nachweise nur im Chromium-Mobilkontext. In WebKit gibt es keine CDP-Gesten. Ob Safari/iPadOS Pinch und Scrollen ab Schaltflächen der Lesekontexte zulässt und auf der Spielsteuerung sperrt, ist nur physisch prüfbar.

### Physischer iPad-Test (aktuelle Checkliste, ersetzt die Pinch-Punkte älterer Abschnitte)
1. Pinch auf Spielwelt, Joystick, Fahrzeugtasten und Menüknopf: kein Zoom; Doppeltipp und schnelles Tippen auf L, P, E und auf die Spielfläche: kein Zoom.
2. Pinch in Menü, Charakterdialog und Aufgabenoverlay **möglich**, auch mit Gestenstart auf „Weiterspielen“, „Schließen“, „Annehmen“ und auf Tastaturtasten; Spiel bleibt dabei pausiert.
3. Vertikales Scrollen im Aufgabenoverlay auch mit Start auf einer Taste (kleines Querformat bzw. Split View).
4. Nach einem Pinch im Lesekontext und dem Schließen: Kehrt die Ansicht beim ersten Tippen auf die Spielfläche zurück? Kein dauerhaft vergrößerter Zustand, auch nach Wechsel Hoch-/Querformat.
5. Normale Bedienung der Schaltflächen, Aufgabenbearbeitung und Mehrfingersteuerung (Joystick + P + L) unverändert.

**Nicht ausgeführt / offen:** physischer iPad-Test (zwingend, siehe Checkliste); gezieltes Nachreview ZH-24.4 (Codex); Bestätigung der Annahmen zu ZD-30.

## GRAFIK-04.1.4 – Produktionsregression der Grafikassets (13.12.2026)
- `node scripts/assets/regression.mjs`: zwei vollständige Erzeugungen aus leeren temporären Zielordnern, untereinander bytegleich, mit dem eingecheckten Bestand byte- und pixelgleich verglichen (52 Dateien), Asset-Prüfung auf dem Ergebnis, eingecheckte Dateien unverändert. Voraussetzung: ImageMagick 6.
- `tests/unit/assets-pipeline.test.ts` (Teil von `npm test`): Regression und alle Gegenproben GRAFIK-R01 bis R08 als 22 Tests in temporären Verzeichnissen; ohne ImageMagick übersprungen.
- Keine CI-Änderung (CI-Integration gesondert zu entscheiden). Einzelheiten: `ASSET_PRODUCTION.md` Abschnitt 11.

## GRAFIK-04.1.6 – Erweiterte Asset-Gegenproben (13.12.2026)
- `tests/unit/assets-pipeline.test.ts` umfasst 47 Tests: zusätzlich Dachnachbarschaften (Abdeckung 53 Typen, Fremdübergang je Typ erkannt, Gegenproben (15, 49) und (14, 63), zwölf Ausnahmen exakt), sichere Zielübernahme (Verzeichniskonflikt, einfarbige KI-Quelle 512 × 512, beschädigte Quelle, Fehler im zweiten Schritt, Abbruch während der Übernahme mit Bestands- und Hashvergleich), Schattenmasken (Referenzwerte, fehlender und überzähliger Pixel, abgeschnittener Fahrzeugschatten, verschobener Gebäudeschatten), Randlinienregel (7/8/14 px) und Porträtgrenzen 15/16/24/25.
- Lokale Abnahme nur mit ImageMagick gültig: übersprungene Asset-Tests sind kein Abnahmenachweis. Volle Suite weiterhin mit `VITEST_MAX_WORKERS=1`.
- Keine Änderung unter `.github/`; im GitHub-Runner ohne ImageMagick bleiben die Asset-Tests übersprungen, bis GRAFIK-04.1.7 die CI-Integration umsetzt. Einzelheiten: `ASSET_PRODUCTION.md` Abschnitt 12.

## GRAFIK-04.1.7 – Asset-Pipeline-Tests verbindlich in der CI (13.12.2026)
- Job `checks` („Typprüfung, Unit-Tests, Build“) läuft auf `ubuntu-24.04`. Der Schritt „ImageMagick 6 bereitstellen und prüfen“ installiert das apt-Paket `imagemagick`, prüft `convert` und `identify` auf Hauptversion 6 (sonst Abbruch mit `::error::`) und protokolliert Runner, Node.js sowie die Paketversionen von ImageMagick, libpng und zlib.
- Der Schritt `npm test` setzt zusätzlich `GMA_ASSET_TESTS_PFLICHT: '1'` (weiterhin `VITEST_MAX_WORKERS: '1'`). Im Pflichtmodus werden die Asset-Tests nie übersprungen; ein zusätzlicher Test „ImageMagick 6 (convert und identify) ist vorhanden“ schlägt bei fehlendem oder inkompatiblem ImageMagick fehl. Nachweiszeile im Protokoll: `[asset-pipeline] 47 Asset-Pipeline-Tests ausgeführt; convert: …; identify: …`.
- Lokal: mit ImageMagick 6 laufen 47 Asset-Tests; ohne ImageMagick erscheint ein übersprungener Test mit dem Namen „… Asset-Pipeline-Tests werden ÜBERSPRUNGEN (kein Abnahmenachweis)“. Lokal geprüft: ohne ImageMagick und mit `GMA_ASSET_TESTS_PFLICHT=1` schlägt der Lauf fehl.
- Die Produktionsregression ist Teil der Asset-Tests (keine zweite Ausführung). Bytegleichheit bleibt Kriterium; `--nur-pixel` wird in der CI nicht verwendet.
- Unverändert: Jobnamen, `needs`, Deployment-Gate, `CI-Ergebnis`, Dokumentations-Schnellpfad, Pages-Workflow, Browser-Matrix, Zeitlimits, Retries.

## GRAFIK-04.1.9 – Restbefunde Asset-Pipeline (13.12.2026)
- `tests/unit/assets-pipeline.test.ts`: 56 Asset-Tests (in der CI zusätzlich der Pflichttest). Neu: Kompositionsbindung der Dachausnahmen (Bäckerei besteht, 80 × 64 ohne Freigabe abgelehnt, keine Vererbung, Freigabe außerhalb des Katalogs abgelehnt) und Zielübernahme (fremde `.gma-neu`-Datei und -Verzeichnis, Abbruch nach 5 Dateien, Bereinigungsfehler, Rücksicherungsfehler mit erhaltener Sicherung, alte Umgebungsvariable wirkungslos). Störungen nur über `uebernehmen()` in `scripts/assets/lib/uebernahme.mjs`.

## GRAFIK-04.2 – Serienproduktion (13.12.2026, Branch claude/grafik-04-2-serienproduktion)
- `tests/unit/assets-serie.test.ts` (6 Tests, gleiche ImageMagick- und Pflichtregel wie die Asset-Pipeline): Serienregression (zwei Läufe bytegleich), `pruefen.mjs --manifest serie` 182/182, Gegenproben zusätzliche Datei im Bestand und um 1 px verschobenes Fahrzeug, Repository unverändert.

## GRAFIK-04.2.2 – Kartenmodell-Aktualität und GIF-Regression (13.12.2026)
- `tests/unit/assets-serie.test.ts` (13 Tests): neu drei GIF-Klassifikationen (reine Byteabweichung als solche erkannt und im Determinismusvergleich ein Fehler; abweichende Frame-Verzögerung auch mit `--nur-pixel` ein Fehler; Pixelabweichung) sowie Kartenmodell-Kontrolle und Gegenprobe (Zaun um 8 px verschoben → `serie/erzeugen.mjs` bricht vor jeder Ausgabe ab, Ziel nicht angelegt).
- Wirksamkeit gegen `c42786d`: Dort meldete die Regression jede GIF-Byteabweichung als „Pixel ≠“ (Pixelmerkmal = Bytehash für Nicht-PNG), und die Serienerzeugung las `kartenmodell.json` ohne Prüfung (die Gegenprobe liefe dort ohne Abbruch durch).

## GRAFIK-05 – Spielintegration Vertikalschnitt (13.12.2026, Branch claude/grafik-05-integration)
- Unit: `tests/unit/pixel-art.test.ts` (12 Tests: Richtungswahl 4/8/32, Atlasvollständigkeit aller auswählbaren Bilder, schrittbasierte Animation, Zoom E1 unverändert und E2 ganzzahlig, Weltschicht im Chunk mit Ortsmarkierungen darüber, Regionabdeckung). Serienregression schließt `art/atlas` ein.
- E2E: `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts` um „Pixel-Art-Vertikalschnitt (GRAFIK-05)“ ergänzt (Atlas und Weltschicht geladen, E1/4 Richtungen; Porträt Herr Winkel 128 × 128, Frau Bruchmann ohne Porträt). Das Porträtbild entsteht erst beim Öffnen des Dialogs, damit der Schutztest „kein `img` im HUD“ (`worlds.spec.ts`) unverändert gilt.
- Lokal (Container) am Stand `97307ba`: chromium-desktop, chromium-ipad-landscape und chromium-canvas-fallback vollständig **793 von 793** bestanden (`GMA_CHROMIUM_PATH` auf das vorinstallierte Chromium); webkit-ipad-landscape (`GMA_WEBKIT=1`, WebKit 27.2 lokal nachinstalliert) vollständig **314 von 314** bestanden. Ein erster Lauf hatte 16 Fehlschläge (Porträtelement dauerhaft im HUD, Weltname in Pixelschrift bei 568 × 320); beide Ursachen sind behoben, die Tests unverändert.
- Containermessungen und Screenshots: `node scripts/grafik-05/messen.mjs` (`docs/zahlenheim/grafik-05/`); keine Gerätemessung.

## GRAFIK-05.2 – Rasterphase, Laufanimation, Poller (13.12.2026, Branch claude/grafik-05-integration)
- Unit: `tests/unit/raster-phase.test.ts` (4 Tests: einheitliche Rasterung mit gerader und ungerader Phase; Gegenprobe zweier um 1 px verschobener Bereiche – besteht die alte Lauflängenmetrik, scheitert an der Phase; senkrechte Verschiebung und gegenüber der Kamera verschobener Puffer; Einzelpixel, Alpha, nicht ganzzahliger Zoom). `tests/unit/pixel-art.test.ts`: Laufanimation mit echtem `FixedStepLoop` und Plänen 1, 2, 4 Schritte je Bild, Zwischenbilder ohne Schritt und gemischt (identische Zustände je Schritt), Bewegungsbeginn, Stillstand, Richtungswechsel, Review-Gegenprobe am Hindernis (alte Ableitung weicht ab); `ChunkOverlay.ersetzt` und Abgleich der sechs Vektorpoller mit dem Kartenmodell der Serie.
- E2E (`tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts`): „E2-Rasterphase DPR 1/2, Viewport …“ (8 Konfigurationen je Projekt; Renderer und `highp`-Pipeline werden mitgeprüft) und „Poller: zusammengesetzte Chunk-Texturen pixelgenau …“ (Erwartung aus dem Kartenmodell ohne Vektorpoller plus Weltschicht; Gegenprobe mit der bisherigen Zeichnung). Die 95-%-Schwelle für WebKit ist entfallen.
- Wirksamkeit gegen den Ausgangsstand `5990a8a`: Die neue Phasenprüfung scheiterte dort in WebKit in 4 von 8 Konfigurationen (bis zu 67 859 Grenzen außerhalb der Phase); Chromium bestand bereits.
- Lokal mit `GMA_WEBKIT=1`: WebKit 27.2 aus dem Playwright-Paket.

## GRAFIK-06 – Startbildschirm (13.12.2026, Branch claude/grafik-06-startbildschirm)
- E2E `tests/e2e/cross/weltenauswahl.spec.ts` in allen Desktop-, iPad- und WebKit-Projekten (in `playwright.config.ts` aufgenommen): Startbildschirm vor jeder Spielinstanz, vier Karten, Platzhalter deaktiviert, Tastatur und Fokus, Rückkehr über das Pausemenü (keine Simulationsschritte während der Auswahl, Bildschleife schläft, Spielstand erhalten), mehrfacher Wechsel ohne doppelte Szenen, Canvas oder Listener.
- `openGame` (`tests/e2e/helpers.ts`) wählt Welt 1 auf dem Startbildschirm; `prod.spec.ts` startet ebenfalls über den Startbildschirm. Unit `tests/unit/weltenauswahl.test.ts`.

## GRAFIK-06.1 – Lebenszyklus, Fokus, Messbefehl (13.12.2026, Branch claude/grafik-06-startbildschirm)
- E2E (`tests/e2e/cross/weltenauswahl.spec.ts`): „Fokusfalle beim Spielstart …“, „Fokusfalle bei der Rückkehr; tastaturgesteuertes Fortsetzen …“, „Beenden in der Weltenauswahl: Canvas sofort entfernt …“ (in allen Desktop-, iPad- und WebKit-Projekten).
- Wirksamkeit gegen den Ausgangsstand (Quellcode von `4f2936f`, neue Tests): alle drei Tests scheitern (Fokus nach einem Tab nicht mehr in der Auswahl; Canvas und Listener nach dem Beenden vorhanden). Mit korrigierter Fokusfalle, aber altem HUD scheitert die Fokuswiederherstellung nach dem Fortsetzen.
- Messbefehl: `npm run build:e2e`, `npx vite preview --outDir dist-e2e --port 4175 --strictPort --bypass-lock &`, `node scripts/grafik-05/messen.mjs http://localhost:4175/ docs/zahlenheim/grafik-05` (wählt Welt 1 selbst).

## GRAFIK-05.1 – Korrekturen Spielintegration (13.12.2026, Branch claude/grafik-05-integration)
- Unit: `tests/unit/auslieferung.test.ts` (C1: keine Laufzeitimporte aus `art/src`, `art/serie`, `art/schrift`; bytegleiche Kopien in `art/atlas`; Lizenzprüfung positiv und negativ), `tests/unit/pixel-art.test.ts` (Laufzustand mit echter `FixedStepLoop` bei 60 und 120 Hz; Gegenprobe, dass der frühere Ansatz flackert; ganzzahliger E2-Zoom aus der Pufferhöhe).
- E2E: „E2: ganzzahlige Rasterung im tatsächlichen Zeichenpuffer; E1 bleibt Standard“ und „… auch bei Gerätepixelverhältnis 2“ (`tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts`) in `chromium-desktop`, `chromium-ipad-landscape`, `chromium-canvas-fallback` (ggT der Läufe = Zoom, 100 % Vielfache) und `webkit-ipad-landscape` (mindestens 95 % Vielfache, Abweichung als Annotation ausgewiesen; Ursache ungeklärt, Prüfung auf dem Gerät).
- Build: `scripts/verify-prod-build.mjs` verlangt den vollständigen OFL-Text mit Copyright und einen Verweis im Skript, sobald Press Start 2P ausgeliefert wird.

## GRAFIK-04.2.1 – Geometrie Zaun und Stellplätze (13.12.2026)
- `tests/unit/assets-kartenmodell.test.ts` (2 Tests, ohne ImageMagick): Auszug `kartenmodell.json` deckungsgleich mit dem kompilierten RenderModel; Zäune am Kirchplatztor und beide Stellplätze enthalten.
- `tests/unit/assets-serie-geometrie.test.ts` (5 Tests, ImageMagick-Regel wie die Asset-Pipeline): Zaunpixel ausschließlich in Zaunflächen, Toröffnung frei, lückenlose Belegung und Eckanschluss; Stellplatzpixel exakt gleich dem Modellumriss; Bildbeitrag in der Referenzkomposition exakt.
- `tests/unit/assets-serie.test.ts` (8 Tests): Fahrzeug-Gegentest um 1 und 3 px mit exakter Fehlerliste, Kontrolllauf der unveränderten Kopie.

## GRAFIK-04.1.11 – Rücksicherung mit Eigentümerschaft (13.12.2026)
- `tests/unit/assets-pipeline.test.ts`: 60 Asset-Tests (in der CI zusätzlich der Pflichttest). Neu: Review-Gegenprobe 1 (konkurrierender Schreiber legt Zieldatei an), Review-Gegenprobe 2 (übernommene Datei fremd überschrieben), fremde Änderung vor dem Ersetzen, Verzeichnisfehler nicht verschluckt. Mutationsnachweis: alle vier scheitern gegen `uebernahme.mjs` aus GRAFIK-04.1.9.

## GRAFIK-04.1.12 – Transaktionale Zielübernahme (13.12.2026)
- `tests/unit/assets-uebernahme.test.ts` (19 Tests, synthetische Daten, läuft auch ohne ImageMagick): Grundablauf (Erfolg ohne Rückstände, Abbruch nach 5 Dateien, fremde Einträge, Sperre, Transaktionsprotokoll), Review-Gegenproben des zweiten Reviews (fremde Datei unmittelbar nach der Installation – ersetzt und in-place; fremde Fassung zwischen Prüfung und Rückschreiben; Folgefehler nach `link` für neue und vorhandene Dateien; ausgetauschter leerer Ordner; Symlink an Zieldatei, als Pfadbestandteil, als Ziel selbst; während der Übernahme eingesetzter Symlink), die übertragenen Gegenproben aus 04.1.9/04.1.11 sowie eine systematische Simulation an zwölf benannten Punkten (je 1. und 2. Auftreten) mit Fehlerwurf und mit konkurrierendem Schreiber.
- Invarianten der Simulation: fremde Markierungen bleiben an ihrem Pfad; jede abweichende Datei hat ihr Original in der gemeldeten Sicherung; „wiederhergestellt“ bedeutet exakt den Ausgangsbestand ohne Rückstände.
- `tests/unit/assets-pipeline.test.ts`: weiterhin 60 Asset-Tests; die Übernahmetests mit echten Assets nutzen die neuen Testhaken (`punkt`).
- Wirksamkeit gegen `028dd6d`: Mit den Testhaken des alten Stands nachgebildet scheitern die Proben „vorhandener Symlink“ (als reguläre Datei wiederhergestellt) und „ausgetauschter leerer Ordner“ (entfernt). Die übrigen Zeitfenster sind mit den alten Haken nicht erreichbar; sie sind durch die Architektur geschlossen (siehe `ASSET_PRODUCTION.md` 12.9).

## GRAFIK-04.1.13 – Fehlerbehandlung der Zielübernahme (14.12.2026)
- `tests/unit/assets-uebernahme.test.ts` (jetzt 27 Tests), neuer Block „E/A-Fehler bei Sperre, Journal und Bereinigung“ (8 Tests). E/A-Fehler werden ohne Testhaken im Produktionscode injiziert: Der Test ersetzt einzelne Funktionen des eingebauten `fs`-Moduls und gleicht die ESM-Bindungen mit `syncBuiltinESMExports()` ab; jede Störung trifft nur den benannten Deskriptor (Sperre oder Journal).
- Proben: Schreibfehler in der angelegten Sperrdatei; `fstat`-Fehler der Sperre; Fehler bei der Sperrinitialisierung vor dem Staging (`mkdtemp`); Journal-Schreibfehler nach erfolgreicher Installation mit zusätzlichem Rücksicherungsfehler; derselbe Journalfehler mit erfolgreicher Rücksicherung; `fsync`-Fehler des Journals; Schließfehler des Journals bei Erfolg und bei Rücksicherung; Fehler beim Entfernen der Sperre und beim Schließen des Sperrdeskriptors.
- Je Probe geprüft: Zielbestand, Erhalt der Sicherung, Sperrzustand, Fehlerstatus und Diagnosetext.
- Wirksamkeit gegen `72f6631`: Mit der alten `uebernahme.mjs` scheitern 6 der 8 Proben (verwaiste Sperre, liegengebliebener Transaktionsordner, roher E/A-Fehler ohne Sicherungspfad, falsche Meldung „UNVOLLSTÄNDIG (0 Fehler)“, verlorener Rücksicherungsstatus). Die zwei übrigen (Journalfehler bei erfolgreicher Rücksicherung, `fsync`-Fehler) bestanden schon dort.

## GRAFIK-04.1.14 – Fehler- und Bereinigungsstrategie (14.12.2026)
- `tests/unit/assets-uebernahme.test.ts` (jetzt 38 Tests), neuer Block „Fehler- und Bereinigungsstrategie GR-53“ (11 Tests); die Ausgabe des Testprozesses enthält zusätzlich `STATUS <status> <sicherung>`.
  - P1: vor der Bereinigung ausgetauschter Transaktionsordner mit `fremd.txt` (Erfolg und Rücksicherung); Austausch beim Schließen des Journals (Reviewfall); fremde neue Datei und ersetzte Staging-Datei im Transaktionsordner.
  - P2: Fehler bei `mkdir` des Zielordners und bei `open` der Sperre (selbst angelegte Ordner werden einzeln entfernt); scheiterndes Öffnen eines angelegten Zielordners (bleibt, gemeldet); Schließfehler für sieben Deskriptortypen (Zielordner, Transaktionsordner, Unterordner, Staging, Sicherung, Protokoll, Sperre) und die Quarantäne; fehlgeschlagene verzögerte und nicht verzögerte Ordnerbereinigung; unvollständige Rücksicherung mit zusätzlichen Sperr- und Journalfehlern; regulärer Erfolg ohne Rückstände.
  - P3: Teilwrites (je 1 Byte) für Sperre und Protokoll mit Prüfung von Sperrkennung und JSONL; Nullfortschritt für Sperre und Protokoll; Fehler nach Teilwrite.
- `tests/unit/assets-pipeline.test.ts` (jetzt 65 Asset-Tests): 5 CLI-Gegenproben über den tatsächlichen Einstieg `erzeugen.mjs`. Die Fehlerinjektion wird per `node --import` nur in den CLI-Prozess geladen (Kindprozesse erben sie nicht), `TMPDIR` ist ein eigener Ordner: regulärer Erfolg ohne Rückstand; Austausch des Transaktionsordners beim Schließen des Journals (Reviewfall P1); Journalfehler, gescheiterte Rücksicherung und Bereinigungsfehler des Arbeitsordners gleichzeitig (Reviewfall P2); ausgetauschter Arbeitsordner; fremde Dateien im Arbeitsordner.
- Wirksamkeit gegen `7a65c33`: Mit `uebernahme.mjs` und `erzeugen.mjs` des Ausgangsstands scheitern 14 der 16 neuen Tests. 13 zeigen den jeweiligen Fehler unmittelbar (gelöschter Ersatz bzw. fremde Datei, Exit 0, verdrängter Sicherungspfad, roher Fehler ohne Bereinigung, verbliebene Ordner, „wiederhergestellt“ trotz verbliebenem Ordner, verschluckter Schließfehler, einstellige Sperrkennung). Einer scheitert am Ausgangsstand nur am fehlenden Statusfeld (Diagnose war dort bereits vollständig). Die zwei regulären Erfolgsfälle bestehen auf beiden Ständen.
- Alle 27 bisherigen Übernahmetests und alle 60 bisherigen Asset-Tests bestehen unverändert.

## GRAFIK-04.1.15 – Ausgabeordnerverfahren (GR-54, 14.12.2026)
- Mit der transaktionalen Übernahme entfallen `tests/unit/assets-uebernahme.test.ts` (38 Tests zu Sperre, Staging, Journal, Sicherung, Rücksicherung, Quarantäne, Teilwrites und Bereinigung) sowie in `assets-pipeline.test.ts` die Übernahmeproben N02 (Gegenproben 1–5 sowie 04.1.9/04.1.11: 14 Tests) und die CLI-Proben GR-53 (5 Tests). Die getestete Anforderung (automatische Übernahme mit Rücksicherung und Bereinigung) gibt es nicht mehr. Ihre weiterhin relevante Schutzwirkung – vorhandene Daten werden weder überschrieben noch gelöscht, Fehler nennen Pfad und Ursache, Prüfung vor jeder Freigabe – übernehmen die neuen GR-54-Tests.
- `R06: Fehler im zweiten Erzeugungsschritt … keine Teilausgabe` und `R06: Erzeugungsskripte schreiben nicht direkt ins Repository` sind durch die GR-54-Tests „Fehler während der Erzeugung“ (Teilausgabe bleibt, NICHT freigegeben) und „direkte Aufrufe der Erzeugungsmodule“ ersetzt; `R06: beschädigte KI-Quelle` prüft jetzt, dass kein Ausgabeordner angelegt wird. Die Regression läuft mit eigenem `TMPDIR` und prüft, dass ihr Ordner erhalten und gemeldet wird.
- 17 neue Tests „GR-54: …“ über den tatsächlichen CLI-Einstieg (Fehlerinjektion nur per `node --import`): reguläre Erzeugung in neuen expliziten Ordner (Rechte 0700, 52 Dateien bytegleich zum Repository); Standardaufruf zweimal nacheinander und zweimal parallel (getrennte Ordner, bytegleich); Wettlauf um denselben expliziten Ordner (genau ein Erfolg); vorhandener Ordner mit Nutzerdaten, leerer Ordner, Datei, Symlink und verwaister Symlink abgelehnt, Bestand unverändert; Ziele im Repository (absolut, relativ, über Symlink) abgelehnt; Fehler beim Anlegen (fehlender bzw. ungeeigneter Elternpfad, `EIO` bei `mkdir`, fehlendes `TMPDIR`); Fehler während der Erzeugung und der Validierung (Ausgabe erhalten, NICHT freigegeben); fremde Datei im Ausgabeordner wird nicht überschrieben; fremde Notiz während des Laufs bleibt; nachträglich veränderte Dateien bleiben bei weiteren Läufen und der Regression unberührt; statischer Nachweis ohne Lösch-, Umbenennungs-, Link- und Kopieroperationen; direkte Modulaufrufe schreiben nichts (auch mit `GMA_ASSET_ZIEL` auf das Repository); Prüfbericht nur als neue Datei.
- Wirksamkeit gegen `1cca836`: Mit den Skripten des Ausgangsstands scheitern 16 der 17 GR-54-Tests (u. a. Ausgabe in vorhandene Ordner übernommen, Teilausgabe gelöscht, Standardziel Repository, Löschoperationen im Produktionspfad, keine Pfadmeldung). Der Test „fremde Notiz während des Laufs“ bestand dort ebenfalls, weil die Notiz im Zielordner und nicht im gelöschten Arbeitsordner lag.
- Stand: 61 Asset-Tests plus CI-Pflichttest, alle ausgeführt und bestanden; Referenzregression 52 Dateien bytegleich.

## GRAFIK-04.1.16 – Präzisierung des Ausgabeordnerverfahrens (GR-55, 14.12.2026)
- Ausgangsstand `a657a47`. Reproduktion der Reviewbefunde in isolierten Kopien (`git clone` des Ausgangsstands, eigene temporäre Ordner, keine echten Projektdateien verändert):
  - **Datenverlust (P1):** fremder Text, unmittelbar nach der leeren `wx`-Reservierung in das erste Vorher-nachher-Ziel geschrieben, wurde vom unveränderten CLI-Aufruf durch das PNG ersetzt; Exit 0.
  - **Unerlaubter Schreibzugriff (P2):** `--ziel <Repositorykopie>/..beweise`, `TMPDIR` in der Repositorykopie und `TMPDIR` als Symlink dorthin erzeugten je 52 Dateien in der Kopie, Exit 0. Ein Symlink `aus/art` auf einen Nachbarordner führte zu 24 Dateien außerhalb und 28 innerhalb des Ausgabeordners, Meldung „52 Dateien, Asset-Prüfung bestanden“, Exit 0. Eine direkt importierte `erzeugen()`-Funktion schrieb 23 Dateien über einen Symlink `art` in den Nachbarordner.
  - **Falscher Erfolgsstatus (P2):** `r08_abgleich-weltfigur.png` unmittelbar vor der Validierung entfernt → „51 Dateien, Asset-Prüfung bestanden“, Exit 0; gleich große, im selben Inode veränderte GPL-Palette → Exit 0.
  - **Diagnose (P3):** `regression.mjs` ohne ImageMagick legte `gma-regression-*` an und endete mit Exit 2 ohne Pfadangabe.
- 20 neue Tests „GR-55: …“ in `tests/unit/assets-pipeline.test.ts` (über den tatsächlichen CLI-Einstieg, Fehlerinjektion nur per `node --import`; Repositorygrenzen in einer temporären Repositorykopie mit `scripts/assets`):
  - P1 (4): in einer Repositorykopie mit eigener Git-Historie (Tag `202ef5d` mit den Vorher-Bildern; unabhängig vom flachen CI-Checkout): regulärer Lauf mit vier Dateien, jedes ImageMagick-Ziel ist stdout, genau ein nicht leerer Schreibvorgang je Bild; fremde Datei am Bildziel bleibt bytegleich (Exit 1, Pfad, Ausgabeordner genannt); vorhandener Symlink am Bildziel bleibt samt Linkziel unverändert. Mit der echten Historie: beide Vergleichsbilder bytegleich zu den eingecheckten Fassungen (nur wenn Commit `202ef5d` vorhanden ist; im flachen CI-Checkout ausdrücklich als übersprungen ausgewiesen, lokal ausgeführt). Der erste CI-Lauf 49362331032 für `a829bb4` scheiterte an genau diesem Punkt: die Tests nutzten noch die echte Historie, die der CI-Checkout nicht enthält.
  - P2 Grenzen (6): `..beweise`, `...`, `..x.y`, `scripts/..beweise` absolut und relativ in der Repositorykopie abgelehnt, Kopie unverändert; `TMPDIR` im Repository und als Symlink dorthin für `erzeugen.mjs` und `regression.mjs` abgelehnt, nichts angelegt; legitimer Symlink-Elternpfad außerhalb (explizit mit Namen `..ausgabe` und als `TMPDIR`) zulässig, Ausgabe kanonisch und bytegleich; Symlink `aus/art` auf Nachbarordner; Symlink `referenz/vorschau` tief verschachtelt und Datei `docs` als Elternbestandteil (Abbruch mit Pfad, außerhalb keine Dateien, Fremddaten und Symlinks unverändert); direkt importierte `erzeugen()` und `neueDatei()` folgen keinem Symlink.
  - P2 Sollbestand (9): fehlende Referenzausgabe `r08_abgleich-weltfigur.png` und GPL gleicher Größe im selben Inode über `erzeugen.mjs` (Exit 1, Diagnose, Ordner genannt, Ausgabe erhalten); über `pruefen.mjs --ausgabe`: fehlendes Quellasset, fehlende Palettendatei, fehlende Datei mit Ersatzdatei (weiterhin 52 Dateien), unerwartete Datei im Wurzelverzeichnis, unerwartete Datei und unerwarteter Ordner in Unterverzeichnissen, Symlink anstelle einer erwarteten Datei, beschädigtes Manifest-PNG – jeweils Exit 1, keine Erfolgsmeldung, konkrete Befunde, Ordner genannt, Bestand unverändert; die engere Manifestprüfung ohne `--ausgabe` behält ihr bisheriges Ergebnis.
  - P3 (1): `regression.mjs` und `vorher-nachher.mjs` ohne ImageMagick enden mit Exit 2, ohne einen Ordner anzulegen.
- Erweitert: R01 prüft zusätzlich die vollständige Ausgabevalidierung (52 Dateien); der statische GR-54-Test zusätzlich: kein `recursive: true`, `mkdirSync`/`mkdtempSync` nur in `lib/image.mjs` und `lib/ausgabe.mjs`, kein ImageMagick-Dateiziel, Laufzeitsperre von `im()` gegen Dateiziel und `-write`. Testordner kanonisch (`realpath`, macOS-tauglich).
- Geänderte Erwartung (GR-55): „GR-54: fremde Notiz im Ausgabeordner während des Laufs“ verlangt jetzt Exit 1 („unerwartete Datei: notiz.txt“, NICHT freigegeben); die Notiz bleibt wie bisher erhalten. Erfolgsmeldung und Validierungsfehlermeldung von `erzeugen.mjs` im Wortlaut angepasst. Alle 17 GR-54-Tests bleiben erhalten.
- Wirksamkeit gegen `a657a47` (neue Testdatei mit den Skripten des Ausgangsstands): 23 von 82 Tests scheitern, darunter 18 der 20 neuen. Einordnung:
  - unerlaubter Schreibzugriff: Repositorygrenze (`..beweise` u. a.), Standardziel im Repository, Symlink `aus/art`, direkt importierte Erzeugung (Exit 0 bzw. Dateien außerhalb);
  - falscher Erfolgsstatus: fehlende Referenzausgabe, GPL-Änderung, fehlende Palettendatei, Ersatzdatei, unerwartete Dateien (Wurzel, Unterordner), Symlink statt Datei, fremde Notiz (Exit 0);
  - Ursache des Datenverlusts (P1): ImageMagick öffnete das Bildziel als Datei, leere Reservierung (der Datenverlust selbst ist oben manuell reproduziert);
  - Diagnose: `vorher-nachher.mjs` legte ohne Werkzeuge einen Ordner an;
  - statischer GR-54-Test: rekursives `mkdirSync` in den Erzeugungsmodulen des Ausgangsstands;
  - bloße Unterschiede in Meldungen: R01 (Validierungszeile), zwei GR-54-Tests (Erfolgs- bzw. Fehlerwortlaut), fremde Datei am Bildziel (Datei blieb auch am Ausgangsstand erhalten, nur „Ausgabe erhalten“ fehlte), legitimer Symlink-Elternpfad (Ausgabe dort ebenfalls zulässig), fehlendes Quellasset und beschädigtes PNG (dort ebenfalls Exit 1); der tief verschachtelte Symlinkfall ist am Ausgangsstand nicht aussagekräftig (der eingeschleuste Symlink kollidierte mit dem dort bereits rekursiv angelegten Ordner);
  - bestanden auch am Ausgangsstand: vorhandener Symlink am Bildziel; Bytevergleich der Vorher-nachher-Bilder mit der echten Historie.
- Stand: 81 Asset-Tests plus CI-Pflichttest lokal ausgeführt und bestanden (im flachen Checkout 80 ausgeführt, 1 ausgewiesen übersprungen, ebenfalls lokal nachgestellt); vollständige Unit-Suite 1366 bestanden, 3 übersprungen (Ausgangswert 1346/3, plus 20 neue); Referenzproduktion zweimal unabhängig, untereinander und zu allen 52 eingecheckten Dateien bytegleich; `regression.mjs` bestanden; beide Vorher-nachher-Bilder bytegleich; Produktionsbuild 62 Dateien bytegleich zu `c4a714c`; `npm audit` 0 Schwachstellen; Typecheck fehlerfrei; E2E lokal 787/787 in den drei Chromium-Projekten (WebKit lokal nicht installiert; vollständige E2E-Suite einschließlich WebKit über die GitHub-CI des endgültigen HEAD, Nachweis in PR #37).

## GRAFIK-04.1.17 – Struktur vor Inhalt in der Ausgabevalidierung (GR-56, 14.12.2026)
- Ausgangsstand `e99402e`. Reproduktion und Gegenläufe nur in isolierten temporären Ordnern und einem Git-Worktree des Ausgangsstands; keine echten Projektdateien verändert. Protokollierende Fixture (`node --import`, nur im Validatorprozess): `readFileSync`, `openSync`, `statSync`, `existsSync`, `readdirSync` und ImageMagick-Aufrufe (`convert`, `identify`) werden mit Pfad erfasst.
- Klassifikation des Ausgangsstands (direkter Validatoraufruf mit `--ausgabe`, Zeitwächter 10 s; Zugriffe auf den ungültigen Eintrag bzw. das Symlinkziel):
  - **Blockieren:** FIFO statt GPL-Palette – Zeitwächter ausgelöst (`existsSync`, `readFileSync` auf die FIFO), ebenso in der Manifestprüfung.
  - **Verlorene Strukturdiagnose:** Ordner statt GPL – „EISDIR“; verwaister Symlink statt Gehweg-PNG – „ENOENT … stat“.
  - **Unerlaubter Inhaltszugriff:** Symlink statt `art/src/zahlenheim/boden` – 109 Zugriffe über den Link (u. a. `identify`, `convert`, `readdirSync`, `openSync`); Symlink statt Paletten-PNG – 3 Zugriffe (`identify`, `convert`). In der Manifestprüfung bestanden beide Symlinkfälle mit Exit 0.
  - **Inhaltsprüfung trotz Strukturfehler:** fehlender bzw. unerwarteter Eintrag – Diagnose vorhanden, aber 70 ImageMagick-Aufrufe der Inhaltsprüfung.
  - Neuer Stand in allen Fällen: Exit 1, konkrete Pfad- und Typdiagnose, 0 Zugriffe auf den ungültigen Eintrag, 0 ImageMagick-Aufrufe in der Ausgabevalidierung; Manifestprüfung ohne Zugriff auf den ungültigen Eintrag. Keine Restprozesse.
- **Bericht (Ausgangsstand):** `--ausgabe --bericht <ausgabe>/bericht.txt` meldete Erfolg und legte die 53. Datei an. **Regression (Ausgangsstand, Repositorykopie mit neu kodiertem Gehweg-PNG):** strikt „(byte- und pixelgleich; Lauf A/B bytegleich)“ bei Exit 1; `--nur-pixel` „Regression bestanden: … bytegleich, identisch mit dem freigegebenen Bestand“ trotz gemeldeter Byteabweichung.
- 20 neue Tests „GR-56: …“ in `tests/unit/assets-pipeline.test.ts` (Zeitwächter mit eigener Prozessgruppe: nach Ablauf SIGKILL an die Gruppe, danach Prüfung per `ps`, dass kein Prozess der Gruppe weiterläuft; FIFO über `mkfifo`, Linux und macOS):
  - P2 direkter Validatoraufruf (7): FIFO statt GPL, Verzeichnis statt GPL, stabiler Symlink statt Asset-Unterverzeichnis `boden`, verwaister Symlink statt Gehweg-PNG, Symlink statt Paletten-PNG, fehlender Eintrag, unerwarteter Eintrag – je Exit 1, Diagnose mit Pfad und Typ, „Strukturprüfung nicht bestanden – keine Inhaltsprüfung“, keine Erfolgsmeldung, kein Inhaltszugriff unter der Ausgabe und auf Symlinkziele, kein ImageMagick-Aufruf, kein Betreten des ungültigen Eintrags, Ausgabe und Fremddaten unverändert.
  - P2 Produktionseinstieg `erzeugen.mjs` (7): dieselben Eingriffe unmittelbar vor der Validierung (Protokoll über `NODE_OPTIONS` im Validatorkindprozess) – zusätzlich „Ausgabe NICHT freigegeben, zur Diagnose erhalten“, übrige Dateien bytegleich zum freigegebenen Bestand, ungültiger Eintrag erhalten.
  - P2 regulärer Bestand (1): Exit 0; Gegenkontrolle der Fixture (ImageMagick-Aufrufe, Lesen der GPL, 51 PNG-Signaturen), kein `statSync`.
  - P2 Manifestprüfung (1): FIFO, Ordner, Symlink-Ordner, verwaister Symlink, Symlink-Palette ohne Blockieren, Exit 1, Diagnose, kein Zugriff auf den ungültigen Eintrag.
  - P3 Bericht (2): im Ausgabeordner, in einem Unterordner, relativ (zwei Arbeitsverzeichnisse), über Symlink-Elternpfad und der Ausgabeordner selbst abgelehnt, Bestand bleibt 52; außerhalb neu angelegt, vorhandener Bericht außerhalb unverändert.
  - P3 Regression (2, Repositorykopie mit `art/` und Referenzordner): Byteabweichung bei gleichen Pixeln strikt (Exit 1, „1 Datei mit Byteabweichung bei gleichen Pixeln“, keine Erfolgsmeldung) und `--nur-pixel` (Exit 0, „NICHT bytegleich … 1 Datei mit Byteabweichung“); Pixelabweichung, fehlende und zusätzliche Datei strikt und `--nur-pixel` (Exit 1, Arten getrennt gezählt). Der vollständig bytegleiche Lauf ist im erweiterten Test R01/R08 abgedeckt (beide Statuszeilen „bytegleich“, kein Hinweis).
- Geänderte Erwartung: GR-55-Fall „fehlende Palettendatei“ (`--ausgabe`) erwartet „fehlt: art/palette/zahlenheim.gpl“ und „keine Inhaltsprüfung durchgeführt“ statt der Inhaltsmeldung „GPL-Palettendatei fehlt“ (diese bleibt in der Manifestprüfung). Alle 17 GR-54- und 20 GR-55-Tests bleiben erhalten.
- Wirksamkeit gegen `e99402e` (neue Testdatei mit den Skripten des Ausgangsstands): 19 der 20 neuen Tests scheitern; bestanden nur „Bericht außerhalb der Ausgabe“ (Verhalten unverändert). Erster Abbruchgrund: Zeitwächter (FIFO direkt, Produktion, Manifest), EISDIR/ENOENT statt Diagnose (Ordner, verwaister Symlink direkt; in der Produktion fehlende Typdiagnose), `statSync`-Zugriffe (regulärer Bestand), 53. Datei (Bericht), fehlende Statuszeilen (Regression); bei Symlink-Ordner, Symlink-Palette, fehlendem und unerwartetem Eintrag bricht der Test zuerst an der neuen Meldung „Strukturprüfung nicht bestanden“ ab – der eigentliche Defekt dieser Fälle ist durch die Klassifikation oben unabhängig vom Wortlaut belegt.
- Stand: 101 Asset-Tests plus CI-Pflichttest lokal ausgeführt und bestanden (einschließlich aller 17 GR-54- und 20 GR-55-Tests mit vollständiger Historie); vollständige Unit-Suite 1386 bestanden, 3 übersprungen (Ausgangswert 1366/3, plus 20 neue); Asset-Prüfung 22/22, vollständige Ausgabevalidierung 52/52; Referenzproduktion zweimal unabhängig, untereinander und zu allen 52 eingecheckten Dateien bytegleich; `regression.mjs` (strikt) bestanden; beide Vorher-nachher-Bilder bytegleich; `art/` unverändert gegenüber `14b0661`, N01 unverändert gegenüber `c044ba2`; Produktionsbuild 62 Dateien bytegleich zu `c4a714c`; `npm audit` 0 Schwachstellen; Typecheck fehlerfrei. E2E lokal nicht ausgeführt (Anwendungscode unverändert, Build bytegleich); vollständige E2E-Suite einschließlich WebKit über die GitHub-CI des endgültigen HEAD, Nachweis in PR #37.

## GRAFIK-04.2.3 – Serienproduktion nach dem Ausgabeordnerverfahren (GR-57, 14.12.2026)
- Ausgangsstand PR #38 `d0839aa`, Basis per Merge auf #37 `4e3a8d9` (GR-56) nachgezogen. Läufe nur in temporären Ordnern; eingecheckte Dateien unverändert (Hashvergleich im Test).
- Neue bzw. angepasste Tests in `tests/unit/assets-serie.test.ts`: Regression prüft die getrennten Statuszeilen und „Ausgabevalidierung bestanden“; GR-54 (4): vorhandener Zielordner abgelehnt, Repositoryziel abgelehnt, Direktaufruf von `produktion.mjs` schreibt nichts, Wartungsbefehle schreiben nur neu und lassen vorhandene Dateien unverändert; GR-57 (9): Repositoryziele und fehlende Angaben der Wartungsbefehle, Ausgabevalidierung der Serie (Kontrolle 210 Dateien; fehlende Animationsvorschau, unerwartete Datei, Symlink statt Assetordner, FIFO statt GIF – je Exit 1, Diagnose mit Pfad und Typ, keine Inhaltsprüfung, kein Blockieren bei 60-s-Zeitwächter; GIF ohne GIF-Signatur), Sollbestand gleich den 210 eingecheckten erzeugten Dateien. `tests/unit/assets-kartenmodell.test.ts`: Schreibhaken `GMA_KARTENMODELL_SCHREIBEN` entfernt, Prüfung unverändert. Hilfsfunktion der GIF-Klassifikation gibt weiterhin nur `fehler` und `hinweise` aus (Erwartungen unverändert).
- Gegenprobe am Ausgangsstand `d0839aa`: Ausgabe ohne `brunnen.gif` und mit zusätzlicher `notiz.txt` – `pruefen.mjs --manifest serie --ziel … --ausgabe` Exit 0 (Option unbekannt, GIF-Ausgaben ungeprüft); neuer Stand Exit 1 „Strukturprüfung nicht bestanden … keine Inhaltsprüfung durchgeführt“ mit beiden Befunden.
- Schutztests unverändert und bestanden: kein Lösch-, Umbenennungs-, Link- oder Kopierbefehl und kein Schreiben außer über `neueDatei()` in allen Skripten unter `scripts/assets/` einschließlich `serie/` (GR-54/GR-55); kein Stringliteral nennt eine Wurzel-Markdown-Datei (CI-02).
- Lokal: Serienregression strikt bestanden (210 Dateien je Lauf, Lauf A/B und Lauf A/Bestand bytegleich), Prüfung 182/182, Ausgabevalidierung 210/210; `tsc` fehlerfrei; Unit-Suite im ImageMagick-Pflichtmodus siehe PR-Beschreibung.

## GRAFIK-05.3 – Auslieferungsdateien nach dem Ausgabeordnerverfahren (GR-57, 14.12.2026)
- Merge von #38 (`d53c9de`) in `claude/grafik-05-integration`. `tests/unit/assets-serie.test.ts`: Ausgabekopie und Sollbestandsvergleich umfassen `art/atlas/`; Sollbestand 224 Dateien. Die übrigen GR-54/GR-57-Proben gelten unverändert; der Schutztest „nur `neueDatei()`, kein Kopieren“ erfasst `serie/produktion.mjs` mit der Atlaserzeugung (am Stand vor dem Merge hätte `copyFileSync` ihn verletzt).
- Lokal: Serienregression strikt bestanden (224 Dateien je Lauf bytegleich zum eingecheckten Bestand); Ergebnisse der Unit-, Build- und E2E-Prüfungen in der PR-Beschreibung.

## GRAFIK-04.1.18 – Pfadbestandteile im Bestandsabgleich und gemeinsame Pfadgrenze (GR-58, 15.12.2026)
- Ausgangsstand `4e3a8d9`. Reproduktion in isolierten temporären Ordnern: Manifestprüfung einer Kopie mit `art` als Symlink auf einen Ordner mit Fremddatei `src/fremd.png` meldete „nicht im Manifest: art/src/fremd.png“ (Begehung über den Symlink); `--ausgabe --bericht <ausgabe>/..bericht.md` legte `..bericht.md` im geprüften Ausgabeordner an.
- 4 neue Tests „GR-58: …“ in `tests/unit/assets-pipeline.test.ts`:
  - P2 (1): Symlink an `art`, Symlink an `art/src`, reguläre Datei an `art` – je Exit 1, Befund „Bestand art/src/ **Fehler:** …“ mit Pfad und Typ, keine Meldung der Fremddatei im Linkziel, kein `readdirSync` auf den ungültigen Eintrag oder das Linkziel, kein Inhaltszugriff, Ordner unverändert; Gegenkontrolle der Fixture an einem regulären Bestand (Begehung von `art/src` erfasst).
  - P2 Gegenkontrolle (1): regulärer Bestand „deckungsgleich“, Fremddatei in echtem `art/src` weiter gemeldet.
  - P3 (2): Berichtspfade `<ausgabe>/..bericht.txt`, `<ausgabe>/...txt`, `<ausgabe>/art/..x/b.txt`, relativ (`..bericht.txt` im Ausgabeordner, `aus/..bericht.txt`) und über Symlink-Elternpfad abgelehnt, Bestand bleibt unverändert; `../..bericht.txt` (außerhalb) wird neu angelegt. Grenzfälle von `liegtIn()`; `pruefen.mjs` und `lib/ausgabe.mjs` verwenden sie, kein Präfixvergleich mit „..“.
- Wirksamkeit gegen `4e3a8d9` (neue Tests mit den Skripten des Ausgangsstands): 3 der 4 Tests scheitern (Symlink an `art` verfolgt; `..bericht.txt` angelegt, Exit 0; `liegtIn` fehlt); bestanden nur die Gegenkontrolle.
- Dateinamen der Berichtstests mit `.txt`, damit der Schutztest CI-02 (keine Wurzel-Markdown-Datei als Stringliteral) unverändert gilt.
- **Serienmanifest (PR #38, ab #38 in #39 und #40 enthalten):** 3 Tests „GR-58: …“ in `tests/unit/assets-serie.test.ts` – Manifestprüfung `--manifest serie` mit Symlink an `art`, Symlink an `art/serie` und Datei an `art` (Befund „Bestand art/serie/ **Fehler:** …“, Fremddatei im Linkziel nicht gemeldet); Gegenkontrolle mit Fremddatei in echtem `art/serie`; Berichtspfade `..bericht.txt`, `art/..x/b.txt`, relativ und `<DOK>/...txt` bei `--manifest serie --ausgabe` abgelehnt, Bestand danach unverändert gültig, Bericht außerhalb neu angelegt. Gegenlauf mit den Skripten von `d53c9de`: 2 der 3 Tests scheitern (bestanden nur die Gegenkontrolle). Die 4 Tests des Referenzmanifests aus #37 laufen in #38 unverändert mit. In #39 und #40 erwarten die Serientests den Sollbestand von 224 Dateien (einschließlich `art/atlas/`, GRAFIK-05.3).

## LW-1 Automatischer Verkehr (16.12.2026)
- Unit: `tests/unit/traffic.test.ts` (Fahrspurgraph frei von festen Hindernissen und stark zusammenhängend, Rechtsverkehr, Kreuzungsgruppen; zehn Minuten Simulation ohne Überlappung und ohne Stillstand, deterministisch; 40 Fahrzeuge; Dichte je Straßenklasse; Halten vor der Spielfigur und Wenden; Lehrkräfte und Spielfigur unberührt; gesteuertes Fahrzeug durchdringt kein Verkehrsfahrzeug; Rechenzeit).
- E2E: `tests/e2e/cross/zahlenheim-verkehr.spec.ts` (ohne `?verkehr=an` kein Verkehr, mit Parameter 20 fahrende Fahrzeuge, Stillstand im Menü, Diedorf ohne Verkehr).
- Ergebnisse 16.12.2026 (Container): Typprüfung grün; Unit 1560 bestanden, 3 übersprungen (ImageMagick-Skip lokal); E2E `zahlenheim-verkehr` 6/6 (Chromium Desktop und iPad-Emulation). Vollständige E2E-Suite läuft in der CI. Nicht geprüft: WebKit, physisches iPad.
- LW-5 (16.12.2026): `tests/unit/football.test.ts` (Aufstellung, zehn Minuten in vier Seeds ohne Stillstand, Überlappung und Verlassen des Felds, Tore nur zwischen den Pfosten, Spielfigur und Ball, keine Fußgänger auf dem Platz, Herausschieben, Trikotfarben) und ein E2E-Test (zehn Fußballer, Ball rollt). Kartenmesswerte nach Entfernen des Trainingsfelds angepasst (Collider 452/434, 18 Tore, ZH-R15-Messreihe 230/210/15).
- LW-6 (16.12.2026): `tests/unit/passanten-ansprechen.test.ts` (genau 40 Sätze ohne Dubletten, feste Satzwahl je Person und Gruppenanteile, Fußgänger und Fußballer ansprechbar mit Stehenbleiben und Blick zur Spielfigur, im Fahrzeug niemand ansprechbar) und ein E2E-Test (Torwart ansprechen, Dialog mit Mannschaft, ohne Angebot).
- LW-3 (16.12.2026): `tests/unit/pedestrians.test.ts` (Gehwegnetz, Anzahl und Determinismus, zehn Minuten mit 20 Autos ohne Fußgänger in Autos oder Hindernissen und ohne Sicherheitsventil, Dichte je Viertel, Halten vor der Spielfigur, weiche Sperre des gesteuerten Fahrzeugs, Erscheinungsbilder nur aus Palette v2) und ein E2E-Test (34 Fußgänger gehen). Der 40-Fahrzeug-Test in `traffic.test.ts` lässt Überlappung nur noch im Sicherheitsventil zu (höchstens 10 Einsätze in 5 min).
- LW-2 (16.12.2026): vier Unit-Tests (Ampelkreuzungen, Phasenfolge ohne gleichzeitiges Grün, keine Einfahrt bei Rot in zehn Minuten, Lage der Signalgeber) und ein E2E-Test (zwölf Signalgeber, Farbwechsel). Unit `traffic.test.ts` 17/17, E2E `zahlenheim-verkehr` 8/8 (Chromium Desktop, iPad-Emulation).
