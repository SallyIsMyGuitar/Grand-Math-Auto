# Grand Math Auto
Gewaltfreie, missionsbasierte Open-World-Sandbox – ein Spiel mit integrierter Mathematik für die bayerische Realschule.

Alle vier Welten sind spielbar: Zahlenheim (Welt 1), Termstadt (Welt 2), Achsenburg (Welt 3) und Wurzelburg (Welt 4). Die Aufgaben sind fachlich freigegeben, die Aufträge der Welten 2 bis 4 als Ganzes noch nicht (siehe [Prüfstand](#prüfstand)).

## Worum es geht
Spielerinnen und Spieler erkunden fiktive Retro-Städte zu Fuß oder mit frei verfügbaren Fahrzeugen, entdecken skurrile Lehrkräfte und versteckte Orte und lösen Mathematikmissionen. Fortschritt wird in einem **Abenteuerbuch** gesammelt.

**Spielkreislauf:** Erkunden → Entdecken → Mathematik lösen → Belohnung erhalten → Fortschritt im Abenteuerbuch dokumentieren → weiter erkunden.

**Zielgruppe:** Schülerinnen und Schüler der Jahrgangsstufen 7 bis 10 der bayerischen Realschule; gemeinsame Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III nach LehrplanPLUS als Mindestumfang, mit zugelassenen Ergänzungen und bewussten Ausschlüssen (D27). Primär iPad im Querformat, Desktop unterstützt.

## Was im Spiel steckt
**Zahlenheim** ist eine fiktive bayerische Kleinstadt mit fünf Vierteln (Altstadt und Marktplatz, Schul- und Wohnviertel, Gewerbegebiet, Freizeit- und Sportbereich, grüner Ortsrand), gezeichnet im glatten, modernen 2D-Stil (der Pixel-Stil ist über `?stil=pixel` erreichbar).

- **Lehrkräfte:** acht Lehrkräfte an festen Orten im Freien, mindestens eine je Viertel, jede mit eigenem Spezialgebiet, Porträt und Aufträgen in drei Stufen (Kurz-, Standard- und Großauftrag mit 3, 5 oder 10 Aufgaben). Stufe 2 und 3 werden mit Sternen freigeschaltet. Ein Pfeil über jeder Lehrkraft blinkt, bis sie gefunden ist; gefundene Lehrkräfte erscheinen auf Minimap und Entdeckerkarte.
- **Mathematik:** 73 Generatorfamilien (in allen vier Welten zusammen 137, davon acht noch nicht angeboten) zu den gemeinsamen Grundwissensinhalten der Jahrgangsstufen 5 und 6 (WPFG I und II/III), regelbasierte Validierung, zwei gestufte Hinweise und Musterlösung, mathematische Bildschirmtastatur, KaTeX- und SVG-Darstellung. Kein Zeitlimit, keine Minuspunkte.
- **Gebäude:** 17 beschriftete Gebäude sind betretbar, jeweils mit eigener Einrichtung und einem Aufgaben-NPC; dazu Alte Werkstatt, Eiskeller und Labor, sobald ihr Ort entdeckt ist. Türen öffnen sich beim Draufgehen, man läuft in Gehrichtung in den Raum hinein.
- **Lebendige Welt:** automatischer Verkehr mit Ampeln (Autos, Busse, Lieferwagen, Traktor), Fußgänger, Fußballspiel auf dem Sportplatz (das erste eigene Tor bringt 30 XP und die Auszeichnung „Volltreffer“), Wochenmarkt mit sechs Verkäuferinnen und Verkäufern, die Aufträge vergeben. Alle Personen sind ansprechbar.
- **Fahrzeuge:** frei verfügbare Autos, ein Fahrrad und ein Traktor; harmlose Kollisionen, Rückwärtsfahren.
- **Fortschritt:** XP und zehn Ränge, drei Sterne je Lehrkraft, Entdeckerkarte mit fünf besonderen und sieben freiwilligen Orten, acht Spezialmissionen als Wege durch Stadt und Gebäude mit Zwischendialogen und Zugangsrätseln, Meisterabzeichen je Welt und Gesamtauszeichnung, Abenteuerbuch.
- **Spielstand:** kopierbarer Spielstandscode ohne Konto und ohne personenbezogene Daten; innerhalb eines Tabs zusätzlich automatisch gesichert.
- **Bedienung:** iPad im Querformat (Joystick und Aktionstasten) sowie Tastatur am Desktop; Minimap mit Zielmarken.

Kein Tracking, keine Werbung, kein Backend, keine Laufzeit-KI.

### Prüfstand
Aufgaben, Kompetenzen und Aufträge werden getrennt abgenommen. Maßgeblich sind die Entscheidungen des Game Directors in [`DECISIONS.md`](DECISIONS.md) (Kürzel in Klammern).

| Ebene | Abgenommen | Noch offen |
|---|---|---|
| Aufgabenfamilien (Aufgabe, Hinweise, Lösung, Abbildung) | 129 von 137: 97 in allen vier Welten (FF-F4), 32 zum Grundwissen 5/6 (GK-F1); nach dem Codex-Review geänderte Aufgaben erneut (CR-F1) | acht neue Familien zu Begründungen und Ergänzungen (LA-2, LA-3), nicht angeboten |
| Kompetenzen der Fachkataloge | 24 von 108 der Jahrgangsstufen 5 und 6 (M-F4, GK-F1) | die übrigen 84 sowie die Kataloge der Jahrgangsstufen 7, 8 und 9 |
| Aufträge Zahlenheim | acht Lehrkräfte Stufe 1–3 und Wochenmarkt (M-F1 bis M-F6, ZW-F1, L-F1) | Aufträge in Gebäuden, Spezialmissionen (`TASKS.md`) |
| Aufträge Termstadt, Achsenburg, Wurzelburg | – | Auftragstexte, Vernetzungseinstufung, Personenaufträge, Spezialmissionen; bis dahin **vorläufig angeboten** (W2-E8, W2-E10, W34-E1) |

| Prüfung | Stand |
|---|---|
| Automatisiert | CI auf jedem Pull Request und auf `main`; Aussagegrenzen in `TESTING.md` |
| Spielbarkeit | alle vier Welten spielbar; Durchlauf bis zum Meisterabzeichen nur simuliert geprüft (MB-1) |
| Physisches iPad | iPad-Test am 16.12.2026 bestanden (QS-F1); Grafikspeicher, Spielstandscode und spätere Neuerungen noch zu prüfen |
| Veröffentlichung (GitHub Pages) | manuell nach Freigabe, siehe unten |

## Die vier Welten
Alle vier Welten sind spielbar und frei zugänglich, das Grundwissen wächst von Welt zu Welt:

| Welt | Stadt | Grundwissen | Zielgruppe |
|---|---|---|---|
| 1 | Zahlenheim | 5 + 6 | Jgst. 7 |
| 2 | Termstadt | 5 + 6 + 7 | Jgst. 8 |
| 3 | Achsenburg | 5 + 6 + 7 + 8 | Jgst. 9 |
| 4 | Wurzelburg | 5 + 6 + 7 + 8 + 9 | Jgst. 10 |

Vollständiges Spielkonzept: `GDD.md`.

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
Die CI klassifiziert Pull Requests (CI-01 bis CI-12, `DECISIONS.md`). Reine Dokumentations-PRs (nur `*.md` im Wurzelverzeichnis) überspringen die technischen Jobs; alles andere durchläuft Typprüfung, Unit-Tests, Build, `npm audit` und die Browser-Tests. Das Ruleset für `main` verlangt den Check `CI-Ergebnis`. Details: `TESTING.md`.

## Veröffentlichung (GitHub Pages)
Nur manuell (Actions → „GitHub Pages (manuell)“), nur vom Zweig `main`, nur für einen Commit mit erfolgreicher CI (inkl. E2E). Pflicht sind sechs CI-Jobs, darunter der Ergebnisjob `CI-Ergebnis`. Es wird ausschließlich der reguläre Build veröffentlicht. **Erforderliche Repository-Einstellungen** (Game Director, nicht per Code erzwingbar): siehe `TESTING.md` → „Pages und Deployment-Einstellungen“.

## Steuerung
Tastatur (TB-E1):
- Laufen: WASD oder Pfeiltasten
- `E`: zu Fuß Sprechen, Einsteigen, Öffnen oder Untersuchen (nie automatisch) · im Fahrzeug Aussteigen (nur bei Stillstand und freiem Ausstieg)
- Im Fahrzeug: `W`/Pfeil hoch Gas · `S`/Pfeil runter Bremsen und, **nach dem Stillstand weiter gehalten (0,3 s), Rückwärtsfahren** · `Leertaste` Bremsen ohne Rückwärtsgang · `A`/`D` bzw. Pfeil links/rechts lenken. Bremse hat Vorrang vor Gas.
- `B`: Abenteuerbuch · `M`: Karte im Abenteuerbuch · `Esc`: Menü bzw. Dialog schließen · im Zwischendialog einer Spezialmission geht es mit `E`, `Enter` oder `Leertaste` weiter
- In Eingabefeldern und im Aufgabenfenster lösen Tasten keine Spielaktion aus.

Touch: virtueller Joystick; untere Taste Sprechen/Einsteigen bzw. Bremsen/Rückwärts, mittlere Taste Gas, obere Taste Aussteigen (Daumenbogen, HUD-4).
- Gebäude: in die Tür hineinlaufen; zum Verlassen in die Türöffnung des Raums laufen
- URL-Parameter `?touch=1` erzwingt, `?touch=0` verbirgt den Joystick.

## Projektdokumentation
| Dokument | Inhalt |
|---|---|
| `GDD.md` | Spielkonzept (Game Design Document) |
| `WORLD_ZAHLENHEIM.md`, `STYLE_GUIDE_ZAHLENHEIM.md`, `OPTIK_ZAHLENHEIM.md` | Spielwelt und Gestaltung Zahlenheim |
| `MISSIONEN_ZAHLENHEIM.md`, `GENERATOREN_WINKEL_ZUFALL.md`, `INTEGRATION_LEHRKRAEFTE.md` | Lehrkräfte und ihre Aufträge |
| `SPIELSYSTEM.md`, `PRUEFVORLAGE_SPIELSYSTEM.md`, `PRUEFVORLAGE_SPEZIALMISSIONEN.md` | XP, Ränge, Sterne, Spielstandscode, Abenteuerbuch, Spezialmissionen |
| `BELOHNUNGSSPIELE.md` | Zeitfahren und Geschicklichkeitsparcours als XP-Belohnung |
| `LEBENDIGE_WELT.md`, `GEBAEUDE_INNENRAEUME.md` | Verkehr, Fußgänger, Markt, betretbare Gebäude |
| `DECISIONS.md` | Entscheidungsregister (vollständige Historie) |
| `TASKS.md` | Offene Punkte |
| `RELEASE_CHECKLISTE.md` | Schritte bis zur Version 1.0.0 |
| `ARCHITECTURE.md` | Aufbau des Codes |
| `TESTING.md`, `PRUEFLISTE_MISSIONEN_IPAD.md`, `PRUEFLISTE_BEDIENUNG_IPAD.md` | Teststrategie, CI, iPad-Prüflisten |
| `ASSET_PRODUCTION.md` | Grafik-Pipeline und Asset-Standards |
| `CHANGELOG.md` | Änderungsprotokoll |
| `AGENTS.md` | Arbeitsweise für Entwicklerinnen, Entwickler und KI-Agenten |
| `CURRICULUM.md`, `CURRICULUM_SOURCES.md`, `MATH_STYLE_GUIDE.md`, `MATH_VALIDATION.md`, `TASK_GENERATORS.md` | Fachliche Grundlagen und Generatorverträge; `CURRICULUM.md` enthält den Grundwissenskatalog |
| `REQUIREMENTS.md` | Qualitäts- und Anforderungsregister (AK1–AK8, Q01–Q18, AF01–AF20) |
| `DATENSCHUTZ.md` | Datenschutz und Spielstandscode |
