# Grand Math Auto
Gewaltfreie, missionsbasierte Open-World-Sandbox nach dem Vorbild von GTA 2 – ein Spiel mit integrierter Mathematik für die bayerische Realschule.

> **Projektstand 09.12.2026:** Das Spielkonzept wurde neu ausgerichtet (`DECISIONS.md` D25, N01–N100) und nach einer Konsistenzprüfung präzisiert (D26). Die fachliche Konsolidierung von Zahlenheim (D27, Entscheidungen E-01 bis E-10) legt Umfang, Schwierigkeitsstufen, Notation und Lehrkräftezuordnung fest; sie ist **nicht implementiert** (Katalog in `CURRICULUM.md`, Anforderungen in `REQUIREMENTS.md`). Die bisherige Roadmap ist **pausiert**; eine neue Roadmap wird erst nach einem gesonderten Auftrag erstellt. Das vorhandene Spiel ist ein technischer Prototyp (`0.9.0-prototype`) auf Basis des früheren Konzepts. Funktionen des neuen Zielkonzepts sind **noch nicht implementiert**, sofern unten nicht ausdrücklich anders angegeben.

## Worum es geht
Spielerinnen und Spieler erkunden fiktive Retro-Städte zu Fuß oder mit frei verfügbaren Fahrzeugen, entdecken skurrile Lehrkräfte und versteckte Orte und lösen Mathematikmissionen. Fortschritt wird in einem **Abenteuerbuch** gesammelt.

**Spielkreislauf:** Erkunden → Entdecken → Mathematik lösen → Belohnung erhalten → Fortschritt im Abenteuerbuch dokumentieren → weiter erkunden.

**Zielgruppe:** Schülerinnen und Schüler der Jahrgangsstufen 7 bis 10 der bayerischen Realschule; gemeinsame Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III nach LehrplanPLUS als Mindestumfang, mit zugelassenen Ergänzungen und bewussten Ausschlüssen (D27). Primär iPad im Querformat, Desktop unterstützt.

## Zielkonzept (geplant, nicht implementiert)
**Vier fiktive Spielwelten** mit kumulativem Grundwissen, alle frei zugänglich:

| Welt | Stadt | Grundwissen | Zielgruppe |
|---|---|---|---|
| 1 | Zahlenheim | 5 + 6 | Jgst. 7 |
| 2 | Termstadt | 5 + 6 + 7 | Jgst. 8 |
| 3 | Achsenburg | 5 + 6 + 7 + 8 | Jgst. 9 |
| 4 | Wurzelburg | 5 + 6 + 7 + 8 + 9 | Jgst. 10 |

**Mathematik, Missionen und Abenteuerbuch:** Lehrkräfte sind die einzigen Auftraggeber. Jede Lehrkraft hat ein mathematisches Spezialgebiet, drei Schwierigkeitsstufen und wiederholbare Mathematikmissionen als Aufgabenserien (Kurz-, Standard-, Großauftrag mit 3, 5 oder 10 Aufgaben) sowie eine einmalige Spezialmission nach dem ersten Stern. Liefer-, Such-, Erkundungs- und Rätselaufträge kommen nur in Spezialmissionen vor. Aufgaben werden dynamisch generiert; Korrekturen, zwei gestufte Hinweise und eine Musterlösung sind möglich, ohne Zeitlimit und ohne Minuspunkte.

**Fortschrittssysteme:** globale XP und zehn Ränge, drei Sterne je Lehrkraft und Welt, Entdeckerkarte, vier Meisterabzeichen und eine Gesamtauszeichnung. Kein Wirtschaftssystem. Spielstand ausschließlich über einen kopierbaren Spielstandscode, ohne Konten und ohne personenbezogene Daten.

Zunächst wird nur **Zahlenheim** konzipiert, entwickelt und praktisch erprobt. Vollständiges Zielkonzept: `GDD.md`.

**Spielwelt Zahlenheim (D28, Z01–Z67):** fiktive bayerische Kleinstadt mit fünf Stadtbereichen (Altstadt und Marktplatz im Zentrum, Schul- und Wohnviertel, Gewerbegebiet, Freizeit- und Sportbereich, grüner Ortsrand), acht Lehrkräften an festen Standorten im Freien, Start auf dem Marktplatz, vier Fahrzeugtypen, automatischem Verkehr, Fußgängern, fünf besonderen Orten und etwa sieben zusätzlichen freiwilligen Entdeckungsorten (Richtwert), Außeninteraktionen statt betretbarer Innenräume in der ersten Erprobungsversion, 2D-Retro-Pixel-Art und dezentem Audio. Beschreibung: `WORLD_ZAHLENHEIM.md`. Nichts davon ist implementiert; Kartenentwurf und Kartendaten fehlen.

## Tatsächlich implementiert (`main`, `0.9.0-prototype`)
Technisches Fundament aus Phase 1 und Phase 2 (P2.1–P2.3) auf Basis des **früheren** Konzepts:
- Testkarte (`diedorf-test`, Name aus dem früheren Konzept; liegt unter `src/testing/fixtures/` und ist nur im E2E-Build enthalten), Spielfigur, Top-down-Kamera, Touch- und Tastatursteuerung, ein Testfahrzeug mit harmlosen Kollisionen, HUD mit Minimap und Menü.
- Mathematische Engine mit 25 Generatorfamilien zu Inhalten der Jahrgangsstufen 5 und 6, regelbasierte Validierung, KaTeX- und SVG-Darstellung.
- Missionssystem P2.3 (GAME-04): eine Lehrkraft und ein Auftragsterminal mit je fünf Aufgaben, Aufgabenoverlay mit mathematischer Bildschirmtastatur, Hinweisen und Musterlösung, Abschluss, Abbruch und Wiederholung. Gemergt mit PR #16 und #17 und technisch freigegeben (Nachreview 6228945233, `DECISIONS.md` D26); fachliche Abnahme und physischer iPad-Test stehen aus.
- **Entwicklungsstand Zahlenheim-Lehrkräfte (Branch `feature/zahlenheim-characters`, Draft-PR, nicht in `main`):** acht Lehrkräfte als Charaktere mit vorläufigen Vektorfiguren, Minimap-Sichtbarkeit nach der ersten Begegnung und Fahrzeugstopp vor Lehrkräften (ZH-20 bis ZH-23, `INTEGRATION_LEHRKRAEFTE.md`); reine Charakterdialoge ohne Missionen, Texte und Figuren sind nicht freigegebene Entwürfe; unabhängiges Review (ZH-24): CHANGES REQUESTED, Nachbesserung ZH-R13 bis ZH-R17 umgesetzt, Nachreview steht aus; Befund ZH-R15 (16 von 203 Kontakten ohne Rückwärtsgang nicht lösbar) durch den beschlossenen Rückwärtsgang behoben (EXT-01, ZD-30); zusätzlich Korrekturen zu den Issues #26 (Stapelreihenfolge des Abbruchdialogs) und #35 (iPad-Zoom, Wirkung nur per physischem iPad-Test belegbar); Review ZH-24.1 (CHANGES REQUESTED zu `d09c60f`): Nachbesserung ZH-R18 bis ZH-R22 umgesetzt (Rückwärtstimer, HUD-Layout bei geringer Höhe, räumliche Doppeltipperkennung, Viewport-Direktiven, Dokumentation); Review ZH-24.2 (CHANGES REQUESTED zu `7e8194f`): Nachbesserung ZH-R23 bis ZH-R25 umgesetzt (Pinch-Zoom nur noch auf Spielwelt und Spielsteuerung gesperrt, in Menü, Dialogen und Aufgabenoverlay möglich; Abstand Start→Ende der Doppeltipperkennung; Dokumentation), Review ZH-24.3 (CHANGES REQUESTED zu `8220379`): Nachbesserung ZH-R26 und ZH-R27 umgesetzt (Gestensperre nur noch auf Menüknopf, Fahrzeugtasten und Joystick, Schaltflächen der Lesekontexte erlauben Pinch und Scrollen; Dokumentation), gezieltes Nachreview (ZH-24.4) und physischer iPad-Test stehen aus.
- **Nicht vorhanden:** XP, Ränge, Sterne, Abenteuerbuch, Entdeckerkarte, Spielstand, Innenräume, Verkehr, Audio, weitere Lehrkräfte, Welten und Missionstypen.

Das Auftragsterminal ist im Code vorhanden, im Zielkonzept aber nicht mehr vorgesehen. Welche Module weiterverwendet werden, wird in einer gesonderten technischen Bestandsaufnahme geklärt. Details: `ARCHITECTURE.md`, `TASKS.md`, `CHANGELOG.md`.

### Prüf- und Veröffentlichungsstand (09.12.2026)
| Kategorie | Stand |
|---|---|
| Automatisiert geprüft | CI für `main` @ `8e80c92` (Merge PR #23, D27) erfolgreich ([Lauf 48419505680](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48419505680)) |
| Unabhängig technisch freigegeben | Phase 1 (D21), P2.3 (D26); P2.1–P2.2.6 als abgeschlossen bestätigt (D24) |
| Fachlich abgenommen | Phase 1 (D19); P2.3 offen; im Grundwissenskatalog GW6-04 und GW6-05 fachlich freigegeben (M-F4, 16.12.2026), Rezept `frau-bruchmann-s1` abgenommen (M-F1); keine Generatorfamilie insgesamt freigegeben |
| Praktisch erprobt (physisches iPad) | Phase 1 (`0.2.5-prototype`); P2.3 offen |
| Veröffentlicht (GitHub Pages) | `751052c` am 09.12.2026 ([Lauf 48339398961](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48339398961)), `0.9.0-prototype`; `main` weicht nur in der Dokumentation (D27) ab |

## Lokal starten
Voraussetzung: Node.js ≥ 22.12 (`.nvmrc`), npm.

```bash
npm ci
npm run dev
```

Der Dev-Server läuft unter `http://localhost:5173`. Für das iPad im selben WLAN: `npm run dev -- --host` und die angezeigte Netzwerkadresse in Safari öffnen.

## Befehle
| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver (reguläre Spielvariante, ohne Testschnittstelle) |
| `npm run typecheck` | TypeScript (strict) prüfen |
| `npm test` | Unit-Tests (Vitest) |
| `npm run build` | **Regulärer Produktions-Build** nach `dist/` (Typprüfung, Build, Prüfung auf Testschnittstelle). Nur dieser wird veröffentlicht. |
| `npm run build:e2e` | **Instrumentierter E2E-Build** nach `dist-e2e/` (mit `window.__gma`). Nie veröffentlichen. |
| `npm run check` | Typprüfung + Unit-Tests + regulärer Build |
| `npm run preview` | Regulären Build lokal ausliefern |
| `npm run test:e2e` | Alle Browser-Tests (Playwright; baut beide Builds selbst) |
| `npm run test:e2e:chromium` / `test:e2e:canvas` / `test:e2e:webkit` | Einzelne Projekte (Chromium regulär + iPad-Emulation / Canvas-Fallback / WebKit) |

Playwright benötigt installierte Browser: `npx playwright install chromium` (WebKit: `npx playwright install webkit`, Linux zusätzlich `--with-deps`). In Umgebungen mit vorinstalliertem Chromium: `GMA_CHROMIUM_PATH=/Pfad/zu/chrome npm run test:e2e`. Das WebKit-Projekt läuft nur mit `GMA_WEBKIT=1`. Details und Einschränkungen: `TESTING.md`.

## Continuous Integration
Die CI klassifiziert Pull-Requests (CI-01 bis CI-12, `DECISIONS.md`). **Der Dokumentations-Schnellpfad ist aktiv** (`GMA_CI_DOCS_FAST: 'true'`; Aktivierungs-PR #27 nach unabhängiger Prüfung gemergt, Stand 10.12.2026). Das Ruleset verlangt ausschließlich den Check `CI-Ergebnis` (verifiziert am 10.12.2026); jeder Push auf `main` läuft ohnehin immer vollständig. Es entfallen die technischen Prüfungen nur für PRs, die ausschließlich Markdown-Dateien im Wurzelverzeichnis ändern (Anzeige „technische Prüfungen nicht ausgeführt“); alles Unklare läuft vollständig. Überholte PR-Läufe werden abgebrochen. Die CI/CD-Optimierung ist seit 11.12.2026 betrieblich freigegeben (technische Gesamtabnahme: APPROVED WITH LIMITATIONS; `main` @ `2c7bfce` vollständig geprüft und veröffentlicht). Das bedeutet nicht, dass alle Integrationstests bestanden wurden: IT-01 bis IT-06, IT-07a, IT-07c und IT-08a bestanden, IT-07b mit Einschränkung (Auslöser des Abbruchs von D nicht eindeutig); **IT-08b offen** – der praktische Isolationsnachweis PR-CI gegenüber Pages fehlt, da keine tatsächliche Jobüberlappung erreicht wurde; keine Wiederholung auf ausdrückliche Entscheidung des Game Directors; AK-CI-3 bleibt teilweise erfüllt. Betrieb: nur den aktuellen PR-Head erneut prüfen lassen; ein altes grünes Ergebnis nie für einen anderen SHA verwenden. Migration, Rückfall und GitHub-Einstellungen (nur Game Director): `TESTING.md` („CI/CD-Optimierung“).

## Veröffentlichung (GitHub Pages)
Nur manuell (Actions → „GitHub Pages (manuell)“), nur vom Zweig `main`, nur für einen Commit mit erfolgreicher CI (inkl. E2E). Pflicht sind sechs CI-Jobs, darunter der Ergebnisjob `CI-Ergebnis`. Es wird ausschließlich der reguläre Build veröffentlicht. **Erforderliche Repository-Einstellungen** (Game Director, nicht per Code erzwingbar): siehe `TESTING.md` → „Pages und Deployment-Einstellungen“.

## Steuerung des vorhandenen Prototyps
- Bewegen: WASD oder Pfeiltasten bzw. virtueller Joystick (Touch-Geräte)
- Untere Aktionstaste `L`: zu Fuß Einsteigen · in Reichweite der Lehrkraft „Sprechen“, am Terminal „Öffnen“ (nur zu Fuß, nie automatisch) · im Fahrzeug Bremsen (halten) und, **nach dem Stillstand weiter gehalten (0,3 s), Rückwärtsfahren** (begrenzt auf 90 px/s) · `Esc`: Menü bzw. Dialog schließen
- Obere Aktionstaste `P` (nur im Fahrzeug): Beschleunigen (halten); Bremse (`L`) hat Vorrang
- Aktionstaste `E` (nur im Fahrzeug): Aussteigen, nur bei Stillstand und freiem Ausstieg (neu drücken); zu Fuß ohne Wirkung. Im HUD von oben nach unten `E`, `P`, `L`
- Im Fahrzeug: A/D bzw. Pfeil links/rechts (Touch: Joystick horizontal) lenken; W/S, Pfeil hoch/runter und vertikaler Joystick wirken nicht
- Ein beim Einsteigen gehaltenes `L` fährt nicht rückwärts, bis es einmal losgelassen wurde; gehaltene Tasten, Tastatur-Wiederholung und eine `E`-Betätigung in Fahrt steigen nie aus (Entscheidung ZD-30; Stand: Branch `feature/zahlenheim-characters`, nicht in `main`)
- URL-Parameter `?touch=1` erzwingt, `?touch=0` verbirgt den Joystick.
- Lehrkraft und Terminal: Der Dialog zeigt das Missionsangebot mit „Annehmen“ und „Schließen“; die Welt pausiert. Nach der Annahme öffnet sich das Aufgabenoverlay mit fünf Aufgaben; Abbruch ist jederzeit möglich.
- Menü: Fokus liegt auf „Weiterspielen“; Tab bleibt im Dialog; `Esc` oder „Weiterspielen“ schließt und gibt den Fokus zurück.

## Projektdokumentation
| Dokument | Inhalt |
|---|---|
| `GDD.md` | **Verbindliches Zielkonzept** |
| `WORLD_ZAHLENHEIM.md` | Spielweltbeschreibung Zahlenheim (Teildokument des GDD, D28) mit Abgleich zum Prototyp |
| `DECISIONS.md` | Entscheidungsregister, einschließlich Neuausrichtung N01–N100 und historischer Entscheidungen |
| `ARCHITECTURE.md` | Tatsächlich vorhandene Architektur |
| `ROADMAP.md`, `TASKS.md` | Historische Roadmap und Aufgaben (pausiert) |
| `TESTING.md` | Teststrategie, Qualitätsstandards, Prüfprotokolle |
| `CHANGELOG.md` | Änderungsprotokoll |
| `AGENTS.md` | Arbeitsanweisungen für Entwicklerinnen, Entwickler und KI-Agenten |
| `CURRICULUM.md`, `CURRICULUM_SOURCES.md`, `MATH_STYLE_GUIDE.md`, `MATH_VALIDATION.md`, `TASK_GENERATORS.md` | Fachliche Grundlagen und Generatorverträge; `CURRICULUM.md` enthält den Grundwissenskatalog mit Abdeckungsmatrix (D27) |
| `REQUIREMENTS.md` | Qualitäts- und Anforderungsregister: Akzeptanzkriterien AK1–AK8, Qualitätsbefunde Q01–Q18, Anforderungen AF01–AF20 (D27; keine Implementierungsplanung) |
