# Grand-Math-Auto
Gewaltfreies Open-World-Mathematikspiel zur Grundwissenswiederholung an bayerischen Realschulen.

**Stand:** Phase 1 – technischer Prototyp (Testkarte „Diedorf“, Spielfigur, Fahrzeug, Touch/Tastatur). Keine Mathematikinhalte. Zur Prüfung bereit, nicht freigegeben (siehe `TASKS.md`, `CHANGELOG.md`).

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
| `npm run dev` | Entwicklungsserver |
| `npm run typecheck` | TypeScript (strict) prüfen |
| `npm test` | Unit-Tests (Vitest) |
| `npm run build` | Typprüfung + Produktions-Build nach `dist/` |
| `npm run preview` | Produktions-Build lokal ausliefern |
| `npm run test:e2e` | Browser-Tests (Playwright, baut selbst) |

Playwright benötigt installierte Browser: `npx playwright install chromium`. In Umgebungen mit vorinstalliertem Chromium: `GMA_CHROMIUM_PATH=/Pfad/zu/chromium npm run test:e2e`. WebKit-Projekt optional mit `GMA_WEBKIT=1` (WebKit muss installiert sein).

## Steuerung
- Bewegen: WASD oder Pfeiltasten bzw. virtueller Joystick (Touch-Geräte)
- `E`: Einsteigen/Aussteigen · `F`: Handbremse (im Fahrzeug) · `Esc`: Menü
- Im Fahrzeug: Hoch = Gas, Runter = Bremse/Rückwärts, Links/Rechts = Lenken
- URL-Parameter `?touch=1` erzwingt, `?touch=0` verbirgt den Joystick.

Dokumentation: `GDD.md`, `ARCHITECTURE.md`, `TESTING.md`, `AGENTS.md`.
