# GRAFIK-05 – Spielintegration des Vertikalschnitts westlicher Marktplatz

**Status (13.12.2026):** implementiert und automatisch getestet auf `claude/grafik-05-integration`. **Nicht unabhängig technisch geprüft, nicht gestalterisch freigegeben, nicht auf einem physischen Gerät abgenommen, nicht veröffentlicht** (AP-E07). Kein Merge.

## Was umgesetzt ist
| Bereich | Umsetzung |
|---|---|
| Auslieferung | Vite-Asset-Importe aus `art/` (gehashte Dateien in `dist/assets`), kein öffentliches Verzeichnis, `vite.config.ts` unverändert |
| Welt | Weltschicht 720 × 736 (Region x 2176–2896, y 1520–2256) in die **bestehenden Chunk-Texturen** eingebacken; Ortsmarkierungen darüber; außerhalb bleibt die bisherige Darstellung |
| Sprites | Atlas 512 × 512 (`NEAREST`): Spielfigur 4 Richtungen (Lauf 4, Ruhe 2), Herr Winkel und Frau Bruchmann (Ruhe 4), Kleinwagen 32 Richtungen blau/creme, Brunnen 3 Bilder |
| Animation | nur aus Simulationsschritten (`src/scenes/pixelArt/frames.ts`); in Pause und Dialog steht alles still |
| Dialog | Porträt Herr Winkel (R-08, 128 × 128, `image-rendering: pixelated`); Frau Bruchmann ohne Porträt bis B-02 |
| UI | Pixel-Rahmen für Panels, Tasten (normal/gedrückt/gesperrt) und Joystick per `border-image`/Hintergrund; Maße und Trefferflächen unverändert; Titelschrift Press Start 2P nur für Dialog- und Menütitel, OFL-Hinweis im Menü |
| Unverändert | Karte, Kollision, Physik, Steuerung, Mathematik, Lesekontexte (Pinch), Missionen: `git diff` gegenüber dem Serienstand in `src/world`, `src/entities`, `src/input`, `src/missions`, `src/math`, `src/characters`, `src/game/core.ts`, `src/game/loop.ts`, `src/config.ts` ist leer |

## Erprobungen (ASSET_PRODUCTION.md 5.3)
Nur im instrumentierten Testbuild über `window.__gma.setErprobung(…)`, kein Umschalter im Spiel. Standard: E1, vier Laufrichtungen.

| Erprobung | Ergebnis im Container | Offen |
|---|---|---|
| T-V32 | alle 32 Richtungen eindeutig unterscheidbar (Unit-Test der Richtungswahl; Screenshots `*_t-v32_r00/03/08/13.png`) | Eindruck auf dem Gerät |
| T-L4/8 | 4 Richtungen Standard; 8 Richtungen schaltbar, Diagonalen gröber (`*_t-l4_diagonal.png`, `*_t-l8_diagonal.png`) | Entscheidung nach Gerätetest |
| E1/E2 | iPad-Emulation 1180 × 820, DPR 2: E1 Zoom 2,25 (360 Weltpixel sichtbar), E2 Zoom 2,5 (5 Gerätepixel je Weltpixel, 328 Weltpixel sichtbar) (`*_start_e1.png`, `*_start_e2.png`) | **Entscheidung erst nach Messung auf dem Schüler-iPad** (AP-E06) |
| Canvas/WebGL | beide Renderer zeigen die Pixel-Art, keine Fehler | – |
| Chromium/WebKit | beide lokal geprüft: vollständige E2E-Suiten grün, Pixel-Art und Porträt in WebKit 27.2 (Screenshots `webkit-ipad-quer_*`) | Safari auf dem iPad |
| Touch | E2E-Touch-Suiten (iPad-Emulation) bestanden | physisch |
| Kollisionsneutralität | Kollisions- und Fahrtests der E2E-Suite unverändert bestanden; keine Änderung an Kollisionsquellen (s. o.) | physisch B5 |

## Containermessungen (`messwerte-container.json`)
**Keine Gerätemessung.** Headless-Browser mit Software-Rendering im Container, 4 Kerne. Die Ziele 60 FPS und Ladezeit unter 5 s sind damit **nicht** für das Gerät nachgewiesen; WebGL wird im Container ohne GPU emuliert.

| Profil | Renderer | Laden bis spielbar | FPS Ruhe / Laufen | p95 Bildzeit | berechneter Chunk-Texturspeicher | JS-Heap |
|---|---|---:|---:|---:|---:|---:|
| Chromium, iPad-Emulation 1180 × 820, DPR 2 | WebGL (Software) | 0,64 s | 36,9 / 36,7 | 33,4 ms | 16,1 MiB (4 Chunks) | 38 MiB |
| Chromium, iPad-Emulation 1180 × 820, DPR 2 | Canvas | 0,28 s | 60,2 / 60,1 | 16,7 ms | 16,1 MiB (4 Chunks) | 29 MiB |
| Chromium, Desktop 1280 × 720 | WebGL (Software) | 0,66 s | 37,7 / 36,2 | 33,4 ms | 24,1 MiB (6 Chunks) | 45 MiB |
| WebKit 27.2, iPad-Emulation 1180 × 820, DPR 2 | WebGL (Software) | 0,89 s | 24,3 / 24,2 | 48,0 ms | 16,1 MiB (4 Chunks) | nicht messbar |

- Ladezeit lokal über `localhost`, ohne WLAN; das Ziel unter 5 s auf dem iPad ist damit **nicht** nachgewiesen.
- Die WebGL-Bildrate im Container ist durch Software-Rendering begrenzt; ein Vergleichswert ohne Pixel-Art wurde nicht gemessen. Aussagekräftig ist nur die Messung auf dem Gerät (Prüfliste F1–F4).
- Zusätzlicher Download: Atlas 47 KB, Weltschicht 71 KB, Schrift 118 KB, UI-Grafiken in der CSS eingebettet, Atlas-JSON im Skript (ca. 31 KB).

## Screenshots
Je Profil (`chromium-webgl-ipad-quer`, `chromium-canvas-ipad-quer`, `chromium-webgl-desktop`, `webkit-ipad-quer`): `*_start_e1.png`, `*_start_e2.png`, `*_herr-winkel_welt.png`, `*_dialog_portraet.png`, `*_t-v32_r*.png`, `*_t-l4_diagonal.png`, `*_t-l8_diagonal.png`.

## Bekannte Einschränkungen
- Stilbruch am Rand der Region (z. B. Gebäude südlich des Marktplatzes in der bisherigen Darstellung); flächiger Rollout erst mit GRAFIK-06/07.
- Die Weltschicht beruht auf einer festen Inventarliste aus dem RenderModel-Abgleich (`scripts/assets/serie/komposition.mjs`); ändert sich die Karte, muss sie nachgezogen werden.
- Sechs weitere Lehrkräfte bleiben vorläufige Vektorfiguren.
- Fußgänger, Ampeln und Verkehrsmechanik sind nicht Teil des Auftrags.

## Weiter
- MacBook-Vorschau und iPad-Zugriff: `vorschau-macbook.md`
- Physische Abnahme: `pruefliste-ipad.md`
- GRAFIK-06/07: `vorbereitung-grafik-06-07.md`
