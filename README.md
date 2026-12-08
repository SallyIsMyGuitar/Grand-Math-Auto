# Grand-Math-Auto
Gewaltfreies Open-World-Mathematikspiel zur Grundwissenswiederholung an bayerischen Realschulen.

**Stand:** Phase 1 (technischer Prototyp `0.2.5-prototype`) vom Game Director nach dem physischen iPad-Praxistest abgenommen, Phase 2 freigegeben. Aktuell (`0.9.0-prototype`): P2.1 und P2.2.1 bis P2.2.6 sind vom Game Director als abgeschlossen bestätigt, gemergt und deployed. P2.3 – Missionssystem (GAME-04) ist technisch abgeschlossen und unabhängig freigegeben (PR #17 gemergt, Nachreview 6228945233 APPROVED; Lehrkraft und Terminal, je fünf Mathematikaufgaben, Aufgabenoverlay, Abschluss/Abbruch/Rückkehr); die physische Abnahme auf dem iPad hat der Game Director am 08.12.2026 durchgeführt. Offen sind die fachliche Abnahme, der Quellenabgleich O14 und die amtlichen PDF-Sichtprüfungen. P2.4 ist nicht begonnen; P2.5 – Spielstandssystem ist zurückgestellt. Details: `TASKS.md`, `ROADMAP.md`, `CHANGELOG.md`.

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

## Veröffentlichung (GitHub Pages)
Nur manuell (Actions → „GitHub Pages (manuell)“), nur vom Zweig `main`, nur für einen Commit mit erfolgreicher CI (inkl. E2E). Es wird ausschließlich der reguläre Build veröffentlicht. **Erforderliche Repository-Einstellungen** (Game Director, nicht per Code erzwingbar): siehe `TESTING.md` → „Pages und Deployment-Einstellungen“.

## Steuerung
- Bewegen: WASD oder Pfeiltasten bzw. virtueller Joystick (Touch-Geräte)
- Untere Aktionstaste `L`: Einsteigen · in Reichweite der Lehrkraft „Sprechen“, am Terminal „Öffnen“ (nur zu Fuß, nie automatisch) · im Fahrzeug Bremsen (halten) · im Stillstand Aussteigen (neu drücken) · `Esc`: Menü bzw. Dialog schließen
- Obere Aktionstaste `P` (nur im Fahrzeug): Beschleunigen (halten)
- Im Fahrzeug: A/D bzw. Pfeil links/rechts (Touch: Joystick horizontal) lenken; W/S, Pfeil hoch/runter und vertikaler Joystick wirken nicht; Bremse hat Vorrang vor Gas; kein Rückwärtsgang
- Aussteigen erst durch erneutes, bewusstes Drücken im Stillstand – gehaltene Bremse oder Tastatur-Wiederholung steigt nie aus
- URL-Parameter `?touch=1` erzwingt, `?touch=0` verbirgt den Joystick.
- Dialog (Lehrkraft/Terminal): Welt pausiert, Fokus liegt auf „Schließen“; `Esc` oder „Schließen“ beendet ihn. „Annehmen“ startet eine Mission mit fünf Mathematikaufgaben.
- Aufgabenoverlay: Welt bleibt pausiert, Antworten über die eingebaute Touch-Tastatur oder die Auswahl, Hinweise und Musterlösung möglich; Abschluss oder Abbruch führt zurück in die Spielwelt.
- Menü: Fokus liegt auf „Weiterspielen“; Tab bleibt im Dialog; `Esc` oder „Weiterspielen“ schließt und gibt den Fokus zurück.

Dokumentation: `GDD.md`, `ARCHITECTURE.md`, `TESTING.md`, `AGENTS.md`.
