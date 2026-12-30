# Teststrategie und Qualitätsstandards

Dieses Dokument beschreibt, wie Grand Math Auto geprüft wird: Testebenen, Builds und Browser-Projekte, CI und die Prüfliste für das physische iPad. Was ein einzelnes Paket getestet hat, steht im zugehörigen Pull Request und in `CHANGELOG.md`.

## Ebenen
- Unit (Vitest): Generatoren, Antwortvalidierung, Missionszustände, XP/Ränge/Sterne, Spielstandscode, Verkehr, Fußgänger, Innenräume, Kartendaten und Asset-Pipeline.
- Generatorprüfung: feste Seeds, Grenzwerte, Zufallsstichproben und unabhängige mathematische Referenzfälle; keine unzulässigen Parameter oder falschen Lösungen. Prüfanzahl je Familie im Test festgelegt.
- Unabhängige Kontrollrechnung (QM-1): `tests/unit/kontrolle-*.test.ts` berechnet Antworten aus Aufgabentext und Abbildung mit eigenen Formeln, prüft Auswahlmöglichkeiten auf Eindeutigkeit und rechnet alle Kernaufgaben nach. Diese Dateien nutzen keine Rechenfunktionen der Generatoren.
- Browser (Playwright): Start und Weltenauswahl, HUD, Steuerung, Dialoge, Aufträge mit Hinweisen und Musterlösung, Abenteuerbuch, Spielstandscode, Gebäude, Fokus/Pause, Tastatur und Touch. WebKit-Emulation ersetzt kein echtes iPad.
- Manuell: echte Schüler-iPads, Safari, Querformat, Mehrfingertouch, Bildschirmtastatur, Leistung und Ladezeit. Desktop ergänzend.
- Fachreview: Prüfvorlagen je Auftrag (`scripts/pruefvorlage.mjs`), Gesamtbestand je Welt und Q01–Q18 (`scripts/fachfreigabe.mjs`) und fachliche Freigabe durch den Game Director.

## Akzeptanz
Ziel möglichst konstante 60 FPS und unter 5 s Ladezeit bei guter Verbindung; Hardware, Browser, Cache, Netz und Messverfahren vor Test dokumentieren. Keine bekannten mathematischen oder kritischen Fehler bei Release. Kein Tracking, Werbung, personenbezogene Spielerdaten oder Laufzeit-KI. Sichtbare Fehlermeldung bei Speicherproblemen. Keine personenbezogenen Testdaten im Repository.

## Definition of Done
Anforderungen erfüllt; automatisierte Tests bestanden; unabhängiges Review; keine relevanten bekannten Fehler; Dokumentation aktualisiert; bei Mathematik fachliche Freigabe. Testresultate mit Version, Umgebung und Datum festhalten; nicht ausgeführte Tests ausdrücklich markieren. Release zusätzlich vollständige Quellenabdeckung und Asset-/Namensfreigaben prüfen.

## Lokale Ausführung
- `npm run check`: Typprüfung, Unit-Tests, Build.
- `GMA_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e:chromium` (bzw. `:canvas`, `:webkit`) nach `npm run build:e2e`.
- `GMA_DAUER_MIN=30 npm run test:dauer`: Dauertest in einem Tab über alle vier Welten (Orte abfahren, Aufträge lösen, Code kopieren), am Ende Neuladen und Laden in einem neuen Tab. Läuft im glatten Stil wie die ausgelieferte Fassung und vergleicht JS-Speicher, DOM-Knoten, Listener, Texturen und berechneten Texturspeicher mit Runde 2. Nicht in der CI; `GMA_DAUER_BERICHT=<Datei>` schreibt die Messwerte. Aussagekräftig für Lecks und Spielstandsverlust, nicht für Grafikspeicher oder Bildrate eines iPads.

- `GMA_SPIELTEST_MIN=31 npm run test:spieltest`: automatisierter Spieltest über alle vier Welten mit den regulären Missionsinhalten (Lehrkräfte ansprechen, Aufträge, falsche Antworten, Hinweise, Musterlösung, Spezialmissionen, Abenteuerbuch, Spielstandscode, Weltenwechsel). Ergebnis mit Bildern und Protokoll in `GMA_SPIELTEST_AUSGABE`. Läuft nicht in der CI.
- `node scripts/aufgabenvielfalt.mjs --seeds=100 [--rezept=<id>] [--teil=1/4] [--bericht=<datei>]`: misst Wiederholungen, Varianten und doppelte Aufgabentypen je Auftrag. Mit `--sitzungen=500` stattdessen gleiche Rechnungen über Aufträge hinweg (AM-1).

## Builds und Browser-Projekte (bitte nicht vermischen)
| Variante | Befehl / Projekt | Inhalt | Wofür |
|---|---|---|---|
| **Regulärer Produktions-Build** | `npm run build` → `dist/` | keine Testschnittstelle (`window.__gma` fehlt, auch mit `?e2e`) | wird veröffentlicht; `tests/e2e/prod.spec.ts`, `scripts/verify-prod-build.mjs` |
| **Instrumentierter E2E-Build** | `npm run build:e2e` → `dist-e2e/` | `window.__gma` (Snapshot, Teleport, Neustart) | alle Spiel-Tests; **nie veröffentlichen** |
| Chromium, reguläres Rendering | Projekte `chromium-desktop`, `chromium-ipad-landscape` | WebGL, soweit die Umgebung es bereitstellt (Renderer wird im Test ausgewiesen) | Spiel-Tests |
| Chromium, **Canvas-Fallback** | Projekt `chromium-canvas-fallback` | WebGL per Startparameter abgeschaltet; Phaser rendert auf Canvas | **kein WebGL-Test**; zeigt, dass der Fallback funktioniert |
| WebKit (Safari-Engine) | Projekt `webkit-ipad-landscape` (`GMA_WEBKIT=1`) | nur `cross/`, `touch/`, `overlay/`, `prod.spec.ts` | Engine-Kompatibilität; **kein** echtes Safari/iPad |
| Touch-Emulation | `chromium-ipad-landscape` (+ WebKit) | `hasTouch`, 1180×820; CDP-Touch nur Chromium | Layout, Tippen, Mehrfinger-Logik |
| Physisches iPad | – | – | **manuell**, siehe Checkliste; durch nichts oben ersetzbar |

Testordner: `tests/e2e/cross/` (browserübergreifend: Start, Layout, Menü, Fokus, Tastatur, Reset, Lebenszyklus), `tests/e2e/touch/` (Tippen/Layout auf Touchprojekten, browserübergreifend), `tests/e2e/chromium/` (Fahrphysik, **CDP**-Mehrfingertouch – nur Chromium), `tests/e2e/prod.spec.ts` (regulärer Build). Die Zuordnung erfolgt in `playwright.config.ts` per `testMatch`; es werden keine Tests übersprungen, um Läufe „grün“ zu machen.

## Durchspielbarkeit: was die Tests belegen
| Test | Belegt | Belegt nicht |
|---|---|---|
| `tests/unit/durchspielbar.test.ts` | Je Welt sind alle Lehrkräfte, Stufen, Spezialmissionen und besonderen Orte zu Fuß erreichbar und bis zum Meisterabzeichen abschließbar; Code-Rundreise | Oberfläche, Verkehr, Tutorial. Antworten sind die Sollwerte der Generatoren (falsche Musterlösungen bleiben unbemerkt), Aufträge werden direkt im Controller angenommen, gesuchte Gegenstände über ihre genauen Koordinaten gefunden, Entdeckungen vom Test gebucht. Die Gesamtauszeichnung beruht auf direkt gebuchten Erfolgen |
| `tests/e2e/cross/spielsystem-durchlauf.spec.ts` | Gehen, Ansprechen, Kurzauftrag mit Fehlversuch und Hinweis, Weltenwechsel, Code in einem neuen Tab laden – nur über die Oberfläche | übrige Lehrkräfte, Stufen 2 und 3, Spezialmissionen, Verkehr; Richtigkeit der Sollwerte |
| Overlay: `shell`, `flow`, `input` in `tests/e2e/overlay/` | Alle Generatorfamilien der Registry auf allen drei Niveaus: Darstellung, Hilfekette, Eingabe der richtigen Antwort mit sichtbaren Bedienelementen | je Niveau nur ein Seed, nicht jede Variante |

## Asset-Regression
`assets-serie.test.ts` prüft getrennt: (1) zwei Läufe untereinander bytegleich sowie Pixel und Bilddauern wie im Bestand, mit jeder ImageMagick-6-Version; (2) Bytegleichheit mit dem Bestand, nur mit der Referenzversion 6.9.12-98 (Ubuntu 24.04, Paketstand in `docs/grafik/ASSET_PRODUCTION.md` 12.6). In der CI (`GMA_ASSET_TESTS_PFLICHT=1`) ist (2) immer Pflicht, lokal wird (2) mit einer anderen Version als übersprungen ausgewiesen.

## Zeitbasis der E2E-Tests
Die Simulation holt bei langen Frames bewusst höchstens 0,1 s nach. Tests warten deshalb auf **Spielzeit** (`simWait`: ausgeführte 1/60-s-Schritte aus `snapshot().simSteps`), nicht auf Echtzeit; Timeouts (Echtzeit) sind großzügig. Gehaltene Tasten/Finger werden von den Fixtures `keys`/`touch` auch nach Fehlern losgelassen. Der Fixed-Step-/Kappungs-/Flankenkonsum-Nachweis ist deterministisch als Unit-Test (`tests/unit/loop.test.ts`) umgesetzt.

## Was nur auf einem echten iPad prüfbar ist (Mehrfinger/Systemebene)
Die CDP-Touch-Tests erzeugen echte Pointer-Events in Chromium, aber **keine** iPadOS-Systemgesten. Nicht emulierbar: Vier-/Fünf-Finger-Gesten, Kanten-Wischen, Stage Manager/Split View, Palm Rejection/Pencil, Bildschirmtastatur, Safari-Overlays und Safe Areas, App-Wechsel/Sperren (tatsächliches `pointercancel`/`blur`/`visibilitychange` durch das System), Leistung/Bildrate/Thermik. Siehe iPad-Checkliste unten.


## Pages und Deployment-Einstellungen (manuell durch den Game Director)
Der Workflow `pages.yml` erzwingt per Code: manuell ausgelöst, Ref = `refs/heads/main`, CI-Push-Lauf mit allen Pflicht-Jobs für **exakt denselben Commit** (`scripts/ci-gate.mjs`), Build nur regulär, Upload nur `dist/`. Repository-Einstellungen:
1. **Settings → Pages → Build and deployment → Source: „GitHub Actions“.**
2. **Settings → Environments → `github-pages`:** *Deployment branches and tags* = „Selected branches and tags“ → nur `main` (verhindert Deployments ungeprüfter Entwicklungsbranches zusätzlich auf Plattformebene); *Required reviewers* = Game Director (Freigabeklick vor jedem Deployment); „Allow administrators to bypass“ nach Bedarf ausschalten.
3. **Ruleset „Protect main“:** Pull Request erforderlich; erforderliche Statusprüfung `CI-Ergebnis`.
4. **Settings → Actions → General → Workflow permissions:** „Read repository contents“ als Standard (die Workflows fordern Zusatzrechte jobweise an).
5. **Actions auf Commit-SHA gepinnt (DECISIONS.md T114).** Dependabot ist in `.github/dependabot.yml` für `github-actions` und `npm` eingerichtet (RS-A1; jeweils wöchentlich montags, höchstens fünf offene Update-PRs). Die npm-Pakete bleiben exakt gepinnt. Kein Auto-Merge und keine automatische Freigabe.

## CI: Änderungsklassifizierung, CI-Ergebnis, Concurrency
Entscheidungen: DECISIONS.md, Abschnitte „CI/CD-Optimierung“ und „Review-Korrekturen B01–B04“. Der Dokumentations-Schnellpfad ist aktiv (`GMA_CI_DOCS_FAST: 'true'`). Ablauf von `ci.yml`:

1. `classify` („Änderungsklassifizierung“) läuft immer. Bei `pull_request` wird der Merge-Commit mit `fetch-depth: 2` ausgecheckt und `scripts/ci-classify.mjs` aus **`HEAD^1`** (Basisrevision) gelesen und ausgeführt (PR-Nummer und PR-Head-SHA nur über `env`). `mode=docs` ist nur zulässig, wenn alle Metadaten vollständig, gültig und widerspruchsfrei sind (Ereignis, Notschalter exakt `'true'`, PR-Nummer, `GITHUB_REF == refs/pull/<Nummer>/merge`, `GITHUB_SHA`, PR-Head-SHA, `HEAD == GITHUB_SHA`, genau zwei Eltern, zweiter Elternteil = PR-Head, Basisrevision vorhanden) **und** `git diff --raw -z --no-abbrev --no-renames <Basis> HEAD` ausschließlich Kategorie A enthält (`*.md` im Wurzelverzeichnis oder direkt in `docs/{archiv,betrieb,grafik,mathe,pruefung,spiel,welten}/`, nur A/M/D in den drei zulässigen Modus-/Objekt-ID-Kombinationen, vollständige IDs nach Git-Objektformat). Bei Push auf `main` wird unmittelbar `mode=full` gesetzt (genehmigte Abweichung vom Konzept: keine informative Klassifizierung auf `main`); bei jeder Unsicherheit ebenfalls `full`.
2. Die technischen Jobs laufen nur bei `mode != 'docs'`; die Browser-Jobs zusätzlich nur nach erfolgreichem `checks`. Lange Prüfungen laufen in parallelen Teilen, ein Sammeljob mit dem Namen des Pflicht-Jobs fasst sie zusammen und ist nur grün, wenn alle Teile grün sind (EF-1): `bau` und `unit` (Assets, Spiel und Mathematik 1/2 und 2/2) → `checks`; `e2e-shard` (Spiel 1/3 bis 3/3, Overlay und Touch 1/2 und 2/2) → `e2e`; `e2e-webkit-shard` (je 1/2 und 2/2) → `e2e-webkit`. `audit` und `e2e-canvas` sind ungeteilt. Neue Testordner unter `tests/e2e/` müssen in `ci.yml` einer Gruppe zugeordnet werden; `ci-gate.test.ts` schlägt sonst fehl.
3. `result` („CI-Ergebnis“, `scripts/ci-result.mjs`) läuft immer und ist nur grün bei `docs` + alle technischen Jobs `skipped` (nur `pull_request`, Klassifizierung `success`) oder sonst alle technischen Jobs `success`. Die Job-Zusammenfassung weist Dokumentations-PRs ausdrücklich als „technische Prüfungen nicht ausgeführt“ aus.
4. Concurrency: `ci-pr-<Nummer>` (mit Abbruch) für PRs, `ci-push-<SHA>` (ohne Abbruch) für `main`; `pages` unverändert.
5. Deployment-Gate: `REQUIRED_JOBS` enthält zusätzlich `CI-Ergebnis` (sechs Pflicht-Jobs); Logik unverändert.

**Automatisierte Nachweise:**
- `tests/unit/ci-classify.test.ts`: Klassifizierung (Doku, mehrere Dateien, technisch, gemischt, CI/CD und Klassifizierung selbst, unbekannte Pfade, Löschen/Umbenennen, Dateimodi), B02-Metadatenmatrix (jede Metadatengröße fehlt/leer/ungültig/widersprüchlich → `full`), B03-Parser (nur vollständige IDs exakter Länge; abgekürzte, zu lange, gemischte, ungültige IDs, fehlende Felder, Abschneidungen, NUL-Fehler, unbekannte Status, Null-ID-Regeln je A/M/D), Ergebnisjob (Matrix je Job und Modus), Schutztest gegen technische Nutzung von Root-Markdown.
- `tests/unit/ci-classify-git.test.ts`: **reale Git-Tests** mit temporären Repositories, echten `--no-ff`-Merge-Commits und echten Raw-Diffs, je SHA-1 und SHA-256 (sofern das installierte Git beides unterstützt; sonst werden die Fälle übersprungen und das ist im Testbericht sichtbar). Der Schnellpfad ist dort nur im Testprozess aktiviert, nie im Workflow.
- `tests/unit/ci-gate.test.ts`: Gate-Regressionstests (sechs Pflicht-Jobs) und statische Strukturtests von `ci.yml`.

## Bildkosten auf dem CI-Runner
Die GitHub-Runner haben keine GPU. Chromium rendert WebGL dort mit SwiftShader (Software) und setzt das Bild in einen Software-Compositor: Jedes Bild wird per `ReadPixels` synchron zurückgelesen, der Hauptthread der Seite wartet dabei, bis das ganze Bild gezeichnet ist. Jede Playwright-Aktion (`boundingBox`, `tap`, Stabilitätsprüfung über zwei Bilder) wartet ihrerseits auf den Hauptthread. Die Bildkosten bestimmen deshalb direkt die Dauer jedes Tipps.

Die Kosten wachsen mit der gezeichneten Fläche: rund 17 ms je voller Bildfläche bei 1366 × 1024. Bis 20.12.2026 kostete ein Bild in Zahlenheim rund 36 ms und auf der Diedorf-Testkarte rund 84 ms, weil die Kamera zusätzlich zur Löschfarbe eine eigene Hintergrundfläche in derselben Farbe zeichnete und die Diedorf-Karte Rand und Rasenstreifen übereinander statt nebeneinander malte. Ein Tipp dauerte so 0,5 bis 0,9 s; Tests mit vielen Tipps im größten iPad-Querformat (`hud-layout` 1366 × 1024, `zoom.spec.ts`) rissen das 30-s-Limit und liefen nur mit `test.slow()`. Ohne die überflüssigen Flächen (Darstellung pixelgleich) kostet ein Bild rund 17 ms (Zahlenheim) bzw. 40 ms (Diedorf); `test.slow()` ist entfernt.

Regel für neue Darstellung: keine bildschirmfüllenden Flächen übereinander, die sich vollständig verdecken (zum Beispiel Hintergrund unter einer deckenden Karte). Messung: Chrome-Tracing mit den Kategorien `gpu,cc,toplevel`, Summe der `WebGL`-Ereignisse im GPU-Prozess geteilt durch die Zahl der `ProxyMain::BeginMainFrame`.

## Prüfliste physisches iPad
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
- [ ] Hardwaretastatur am iPad (WASD/Pfeile, W/S im Fahrzeug, K, L, O, P, I, Esc; Zweittasten E, Leertaste, M, B)
- [ ] Fahrverhalten (Tempo, Lenkung) als Spielgefühl beurteilen – Werte sind vorläufig (O06)
- [ ] **Eingabe-Reset (GMA-P1-01):** Finger/Taste halten, dann App-Wechsel, Home-Geste, Kontrollzentrum, Benachrichtigung, Sperren, Hardwaretastatur trennen: Nach Rückkehr bewegt sich nichts von allein; Menü ist offen.
- [ ] **Systemgesten und Mehrfinger (nativ):** Vier-/Fünf-Finger-Gesten, Kanten-Wischen (Dock, App-Wechsler), Stage Manager, Split View, Pencil-Eingaben, Palm Rejection: Joystick/Aktionstasten bleiben konsistent, kein hängender Finger (pointercancel/lostpointercapture treten real auf).
- [ ] **Menüfokus (GMA-P1-08) mit Hardwaretastatur:** Enter öffnet das Menü, Fokus liegt auf „Weiterspielen“, Tab/Shift+Tab verlassen den Dialog nicht, Esc schließt, Fokus kehrt zurück; mit VoiceOver wird der Dialog als Dialog angesagt und der Hintergrund nicht erreicht.
- [ ] **Einsteigen/Aussteigen (GMA-P1-03):** Einsteigen funktioniert nicht durch Zäune/Wände (Zaun der Testkarte bei x 1000–1120, y 860–868); Aussteigen wählt sinnvolle Seite, auch dicht an Wänden und am Kartenrand.
- [ ] **Renderer:** Safari nutzt WebGL (kein Canvas-Fallback) – Anzeige im Safari-Web-Inspector prüfen; Bildrate WebGL vs. Canvas notieren.
- [ ] **Canvas-Auflösung (V10):** Schärfe auf Retina beurteilen; erst danach über Änderung entscheiden.
- [ ] **Zurück-/Vorwärts-Cache und Neuladen:** Seite verlassen und per Zurück öffnen: Spiel startet sauber, keine doppelte Steuerung.

### Zoom und Pinch
1. Pinch auf Spielwelt, Joystick, Fahrzeugtasten und Menüknopf: kein Zoom; Doppeltipp und schnelles Tippen auf L, P, E und auf die Spielfläche: kein Zoom.
2. Pinch in Menü, Charakterdialog und Aufgabenoverlay **möglich**, auch mit Gestenstart auf „Weiterspielen“, „Schließen“, „Annehmen“ und auf Tastaturtasten; Spiel bleibt dabei pausiert.
3. Vertikales Scrollen im Aufgabenoverlay auch mit Start auf einer Taste (kleines Querformat bzw. Split View).
4. Nach einem Pinch im Lesekontext und dem Schließen: Kehrt die Ansicht beim ersten Tippen auf die Spielfläche zurück? Kein dauerhaft vergrößerter Zustand, auch nach Wechsel Hoch-/Querformat.
5. Normale Bedienung der Schaltflächen, Aufgabenbearbeitung und Mehrfingersteuerung (Joystick + P + L) unverändert.

### Neuere Funktionen
- [ ] Grafikspeicher: Spiel läuft auch nach längerem Fahren durch alle Viertel ohne Abbruch oder Neuladen der Seite.
- [ ] Speichern/Wiederherstellen und Belastungstest nach `docs/pruefung/PRUEFLISTE_IPAD.md`, Teile A und B.
- [ ] Spielstandscode: kopieren, Seite neu laden, über die Weltenauswahl laden; Fortschritt (XP, Sterne, Entdeckungen) ist wieder da.
- [ ] Gebäude: Hineinlaufen in Außentür und Türöffnung des Raums funktioniert in alle Laufrichtungen.
