# Grand Math Auto

[![Version](https://img.shields.io/badge/version-0.9.0--prototype-blue.svg)](#projektstand)
[![Status](https://img.shields.io/badge/status-spielbarer%20Prototyp-informational.svg)](#projektstand)
[![CI](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/workflows/ci.yml)

Gewaltfreies Open-World-Mathematikspiel zur Wiederholung des Grundwissens an bayerischen Realschulen: eine frei erkundbare 2D-Stadt, kurze Mathematikmissionen und keine Zeitnot, Strafen oder Werbung.

**Spielbarer Prototyp:** **[Grand Math Auto starten](https://sallyismyguitar.github.io/Grand-Math-Auto/)** · Version `0.9.0-prototype` · Browser, primär iPad im Querformat

## Spielidee

Statt einer Lernoberfläche gibt es eine Stadt zum Erkunden: zu Fuß oder mit dem Fahrzeug unterwegs, Aufgaben bei einer Lehrkraft oder an einem Auftragsterminal annehmen, fünf Mathematikaufgaben bearbeiten und danach einfach weiterfahren. Mathematik ist der zentrale Inhalt, nicht der Zugang zu einem fremden Spiel. Missionen sind freiwillig, jederzeit abbrechbar und beliebig oft wiederholbar. Es gibt keinen verpflichtenden Handlungsstrang, keine Konten, kein Tracking und keine Laufzeit-KI.

## Funktionsumfang (Stand `0.9.0-prototype`)

**Welt und Steuerung**
- Testkarte Diedorf mit Straßen, Gebäuden, Grünflächen und Kollisionen; feste Vogelperspektive mit folgender Kamera
- Spielfigur sowie ein Fahrzeug zum Ein- und Aussteigen; harmlose Kollisionen statt Schaden
- Touch-Bedienung (Joystick, zwei Aktionstasten) und Tastatur, Mindestgrößen für Fingerbedienung
- Welt pausiert bei Menü, Dialog und Aufgabenoverlay; Eingaben werden dabei zurückgesetzt

**Mathematik-Missionssystem (vollständig integriert)**
- Zwei Auftraggeber: Lehrkraft mit fest zugeordnetem Thema (Bruchrechnung) und Auftragsterminal mit gemischten Mathematikaufgaben; je Mission fünf Aufgaben, für jede Annahme ein neuer Seed
- Aufgabenoverlay mit eingebauter Touch-Tastatur für Zahl- und Brucheingabe, Auswahlantworten, zwei Hinweisen, Musterlösung und Rückmeldung
- Abschlussübersicht mit Statistik, Abbruch ohne Strafe, Rückkehr an die gleiche Stelle und direkte Wiederholbarkeit
- 25 Aufgabenfamilien aus den Jahrgangsstufen 5 und 6 mit rund 75 000 automatisch geprüften Generatorinstanzen; Abbildungen als SVG, Formeln mit KaTeX

**Bekannte Grenzen**
- Noch kein Fortschritts- und kein Spielstandsystem: XP, Ränge und Buch fehlen, ein Neuladen verwirft die laufende Mission
- Nur eine Testkarte; Friedberg, Gersthofen und Augsburg folgen
- Die fachliche Freigabe der Mathematik steht noch aus (siehe [Offene Prüfpunkte](#offene-prüfpunkte))

## Steuerung

- **Bewegen:** WASD oder Pfeiltasten bzw. virtueller Joystick
- **Untere Aktionstaste `L`:** Einsteigen · in Reichweite der Lehrkraft „Sprechen“, am Terminal „Öffnen“ (nur zu Fuß, nie automatisch) · im Fahrzeug Bremsen (halten) · im Stillstand Aussteigen (neu drücken) · `Esc`: Menü oder Dialog schließen
- **Obere Aktionstaste `P`** (nur im Fahrzeug): Beschleunigen (halten); im Fahrzeug lenken A/D bzw. Pfeil links/rechts, Bremse hat Vorrang vor Gas, kein Rückwärtsgang
- **Dialog:** Welt pausiert, Fokus auf „Schließen“; „Annehmen“ startet eine Mission mit fünf Aufgaben
- **Aufgabenoverlay:** Welt bleibt pausiert; Eingabe, Hinweise und Musterlösung sind erreichbar, Abschluss oder Abbruch führt zurück in die Spielwelt
- **Menü:** Fokus auf „Weiterspielen“, `Esc` schließt und gibt den Fokus zurück
- **URL-Parameter:** `?touch=1` erzwingt den Joystick, `?touch=0` verbirgt ihn

## Technologie

Phaser, TypeScript (strict), Vite, HTML/CSS, KaTeX, SVG, JSON, Vitest, Playwright, GitHub Actions und GitHub Pages. Kein Backend, keine Datenbank, keine externen CDN-Abhängigkeiten zur Laufzeit; der Build ist statisch und wird über GitHub Pages ausgeliefert.

## Lokal starten

Voraussetzung: Node.js ≥ 22.12 (`.nvmrc`) und npm.

```bash
npm ci
npm run dev
```

Der Entwicklungsserver läuft unter `http://localhost:5173`. Für das iPad im selben WLAN: `npm run dev -- --host` und die angezeigte Netzwerkadresse in Safari öffnen.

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

Playwright benötigt installierte Browser: `npx playwright install chromium` (WebKit: `npx playwright install webkit`, unter Linux zusätzlich `--with-deps`). Mit vorinstalliertem Chromium: `GMA_CHROMIUM_PATH=/Pfad/zu/chrome npm run test:e2e`. Das WebKit-Projekt läuft nur mit `GMA_WEBKIT=1`. Details und Einschränkungen: `TESTING.md`.

## Veröffentlichung (GitHub Pages)

Nur manuell (Actions → „GitHub Pages (manuell)“), nur vom Zweig `main` und nur für einen Commit mit erfolgreicher CI inklusive Browser-Tests. Veröffentlicht wird ausschließlich der reguläre Build. Erforderliche Repository-Einstellungen (Game Director, nicht per Code erzwingbar): siehe `TESTING.md` → „Pages und Deployment-Einstellungen“.

## Projektstand

| Phase | Stand |
|---|---|
| 1 – Technischer Prototyp | am 03.12.2026 nach physischem iPad-Praxistest abgenommen (`0.2.5-prototype`), Phase 2 freigegeben |
| 2 – Spielbarer Prototyp | in Arbeit; abgeschlossen sind P2.1 (NPC und Terminal), P2.2.1–P2.2.6 (25 Aufgabenfamilien) und P2.3 (Missionssystem), jeweils gemergt und deployed |
| 2.4 – Fortschrittssystem | nächste Entwicklungsphase, noch nicht begonnen |
| 2.5 – Spielstandssystem | zurückgestellt, bis das Spiel in Grundzügen funktioniert |

P2.3 ist technisch abgeschlossen und unabhängig freigegeben (Nachreview APPROVED, PR #17 gemergt); die physische Abnahme auf dem iPad hat der Game Director am 08.12.2026 durchgeführt. Fehlerfreie CI und erfolgreiches Deployment belegen den technischen Stand, nicht die fachliche Freigabe der Inhalte.

## Offene Prüfpunkte

- Fachliche Abnahme der Mathematik durch den Game Director
- Quellenabgleich O14: Geometriefamilien gegen Fachlehrplan 5/6, Grundlegende Inhalte und Zeichenkatalog
- Amtliche PDF-Sichtprüfungen der Lehrplanquellen
- Geräteprofil des iPads (TECH-01)

Bis zur fachlichen Freigabe sind die mathematischen Inhalte bewusst nicht als geprüft ausgewiesen.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| `GDD.md` | Spielkonzept, Zielgruppe, Designprinzipien |
| `ARCHITECTURE.md` | Module, Schnittstellen, technische Entscheidungen |
| `TESTING.md` | Teststrategie, Prüfumfang, Abnahmechecklisten |
| `ROADMAP.md`, `TASKS.md` | Phasenplan und Aufgabenregister |
| `DECISIONS.md`, `CHANGELOG.md` | Entscheidungen und Änderungsverlauf |
| `CURRICULUM.md`, `CURRICULUM_SOURCES.md` | Grundwissen und amtliche Quellen |
| `MATH_STYLE_GUIDE.md`, `MATH_VALIDATION.md`, `TASK_GENERATORS.md` | Darstellung, Validierung und Generatorverträge |
| `AGENTS.md` | Arbeitsanweisungen für KI-Entwickler und Reviewprozess |
