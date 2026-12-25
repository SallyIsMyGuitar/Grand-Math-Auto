# GRAFIK-05 – Spielintegration des Vertikalschnitts westlicher Marktplatz

**Status (13.12.2026, ergänzt um GRAFIK-05.1 und GRAFIK-05.2):** implementiert und automatisch getestet auf `claude/grafik-05-integration`. **Nicht unabhängig technisch geprüft, nicht gestalterisch freigegeben, nicht auf einem physischen Gerät abgenommen, nicht veröffentlicht** (AP-E07). Kein Merge.

## Was umgesetzt ist
| Bereich | Umsetzung |
|---|---|
| Auslieferung | Vite-Asset-Importe ausschließlich aus `art/atlas/` (C1; gehashte Dateien in `dist/assets`), keine Laufzeitimporte aus `art/src`, `art/serie` oder `art/schrift` (Test `tests/unit/auslieferung.test.ts`); Porträt, UI-Grafiken, Schrift und OFL-Lizenztext werden von der Serienproduktion bytegleich nach `art/atlas/` übernommen; vollständiger OFL-Text mit Copyright im Produktionsbuild, im Menü verlinkt und durch `scripts/verify-prod-build.mjs` geprüft; kein öffentliches Verzeichnis, `vite.config.ts` unverändert |
| Welt | Zaun am Kirchplatztor, Stellplätze und Poller aus dem kompilierten Kartenmodell (GR-45, GRAFIK-05.1); Weltschicht 720 × 736 (Region x 2176–2896, y 1520–2256) in die **bestehenden Chunk-Texturen** eingebacken; Ortsmarkierungen darüber; außerhalb bleibt die bisherige Darstellung. Die sechs Vektorpoller der Region (Ebene `post`) werden unter der Weltschicht nicht mehr gezeichnet (GRAFIK-05.2), ihre weiße Kontur schien zuvor durch transparente Pixel; pixelgenaue E2E-Prüfung der zusammengesetzten Chunk-Texturen. Kollision unverändert |
| Sprites | Atlas 512 × 512 (`NEAREST`): Spielfigur 4 Richtungen (Lauf 4, Ruhe 2), Herr Winkel und Frau Bruchmann (Ruhe 4), Kleinwagen 32 Richtungen blau/creme, Brunnen 3 Bilder |
| Animation | nur aus Simulationsschritten (`src/scenes/pixelArt/frames.ts`). Laufzustand (`Laufzustand`, GRAFIK-05.2) als reine Funktion der Schrittfolge: maßgeblich ist die Bewegungsachse, mit der die Schritte liefen (in einem Renderbild für alle Schritte gleich); Bilder ohne Schritt behalten den Zustand. Identische Schrittfolgen ergeben identische Zustände bei 1, 2 oder 4 Schritten je Bild und mit Zwischenbildern (Regressionstests). Läuft die Figur gegen ein Hindernis, zeigt sie die Laufanimation auf der Stelle. In Pause und Dialog steht alles still |
| Dialog | Porträt Herr Winkel (R-08, 128 × 128, `image-rendering: pixelated`); Frau Bruchmann ohne Porträt bis B-02 |
| UI | Pixel-Rahmen für Panels, Tasten (normal/gedrückt/gesperrt) und Joystick per `border-image`/Hintergrund; Maße und Trefferflächen unverändert; Titelschrift Press Start 2P nur für Dialog- und Menütitel, OFL-Hinweis im Menü |
| Shader | GRAFIK-05.2: Auf der Pixel-Art-Karte nutzt die Standard-Pipeline (Multi bzw. auf iOS/Android Mobile) einen aus Phasers eigenem Quelltext mit `highp` übersetzten Vertex-Shader (`src/scenes/pixelArt/shaderPraezision.ts`); kein Patch an Phaser, keine neue Abhängigkeit; übrige Karten unverändert |
| Unverändert | Karte, Kollision, Physik, Steuerung, Mathematik, Lesekontexte (Pinch), Missionen: `git diff` gegenüber dem Serienstand in `src/world`, `src/entities`, `src/input`, `src/missions`, `src/math`, `src/characters`, `src/game/core.ts`, `src/game/loop.ts`, `src/config.ts` ist leer |

## Erprobungen (docs/grafik/ASSET_PRODUCTION.md 5.3)
Nur im instrumentierten Testbuild über `window.__gma.setErprobung(…)`, kein Umschalter im Spiel. Standard: E1, vier Laufrichtungen.

| Erprobung | Ergebnis im Container | Offen |
|---|---|---|
| T-V32 | alle 32 Richtungen eindeutig unterscheidbar (Unit-Test der Richtungswahl; Screenshots `*_t-v32_r00/03/08/13.png`) | Eindruck auf dem Gerät |
| T-L4/8 | 4 Richtungen Standard; 8 Richtungen schaltbar, Diagonalen gröber (`*_t-l4_diagonal.png`, `*_t-l8_diagonal.png`) | Entscheidung nach Gerätetest |
| E1/E2 | Phaser läuft im Modus `RESIZE`: Der Canvas-Zeichenpuffer hat die CSS-Größe, der Browser skaliert ihn um den DPR. E2 bemisst den Zoom deshalb an der **Pufferhöhe** (ganze Pufferpixel je Weltpixel). iPad-Emulation 1180 × 820, DPR 2: E1 Zoom 2,25 (364 Weltpixel sichtbar), E2 Zoom 2 (410 Weltpixel sichtbar; 2 Pufferpixel bzw. 4 Gerätepixel je Weltpixel). Nachweis im tatsächlichen Zeichenpuffer (`pufferRaster`): siehe Tabelle unten und GRAFIK-05.1 (`*_start_e1.png`, `*_start_e2.png`) | **Entscheidung erst nach Messung auf dem Schüler-iPad** (AP-E06) |
| Canvas/WebGL | beide Renderer zeigen die Pixel-Art, keine Fehler | – |
| Chromium/WebKit | beide lokal geprüft: vollständige E2E-Suiten grün, Pixel-Art und Porträt in WebKit 27.2 (Screenshots `webkit-ipad-quer_*`) | Safari auf dem iPad |
| Touch | E2E-Touch-Suiten (iPad-Emulation) bestanden | physisch |
| Kollisionsneutralität | Kollisions- und Fahrtests der E2E-Suite unverändert bestanden; keine Änderung an Kollisionsquellen (s. o.) | physisch B5 |

## Containermessungen (`messwerte-container.json`)
**Keine Gerätemessung.** Headless-Browser mit Software-Rendering im Container, 4 Kerne. Die Ziele 60 FPS und Ladezeit unter 5 s sind damit **nicht** für das Gerät nachgewiesen; WebGL wird im Container ohne GPU emuliert.

Neumessung GRAFIK-06.1 (13.12.2026, Messbefehl über den Startbildschirm: `npm run build:e2e`, `npx vite preview --outDir dist-e2e --port 4175 --strictPort --bypass-lock &`, `node scripts/grafik-05/messen.mjs http://localhost:4175/ docs/zahlenheim/grafik-05`). Das Skript wartet auf den Startbildschirm, wählt Welt 1 (Tippen bzw. Klicken) und misst bis zur vollständigen Spielbereitschaft (Simulation läuft, nicht pausiert, Atlas und Weltschicht geladen, Weltname im HUD). Die Werte von GRAFIK-05.2 (Start ohne Startbildschirm) stehen im Bericht auf `claude/grafik-05-integration`.

| Profil | Renderer | Startbildschirm sichtbar | Wahl bis spielbereit | FPS Ruhe / Laufen | p95 Bildzeit Ruhe / Laufen | berechneter Chunk-Texturspeicher | JS-Heap |
|---|---|---:|---:|---:|---:|---:|---:|
| Chromium, iPad-Emulation 1180 × 820, DPR 2 | WebGL (Software) | 0,20 s | 0,56 s | 36,4 / 37,8 | 33,4 / 33,4 ms | 16,1 MiB (4 Chunks) | 87 MiB |
| Chromium, iPad-Emulation 1180 × 820, DPR 2 | Canvas | 0,17 s | 0,18 s | 60,1 / 60,1 | 16,7 / 16,8 ms | 16,1 MiB (4 Chunks) | 70 MiB |
| Chromium, Desktop 1280 × 720 | WebGL (Software) | 0,18 s | 0,51 s | 40,7 / 39,0 | 33,4 / 33,4 ms | 24,1 MiB (6 Chunks) | 110 MiB |
| WebKit 27.2, iPad-Emulation 1180 × 820, DPR 2 | WebGL (Software) | 0,23 s | 0,62 s | 24,1 / 24,9 | 48,0 / 46,0 ms | 16,1 MiB (4 Chunks) | nicht messbar |
| WebKit 27.2, 1080 × 810, DPR 1 | WebGL (Software) | 0,22 s | 0,54 s | 54,8 / 54,9 | 22,0 / 22,0 ms | 16,1 MiB (4 Chunks) | nicht messbar |

In allen Profilen keine Seiten- oder Konsolenfehler, Dialog mit Porträt geprüft.

Der JS-Heap schwankt zwischen Läufen stark (Speicherbereinigung im Headless-Browser) und ist kein belastbarer Vergleichswert.

**Rasterung im tatsächlichen Zeichenpuffer (GRAFIK-05.2, gemeinsame Rasterphase):** Geprüft wird im **gesamten** Zeichenpuffer jede Farbgrenze beider Achsen. Bei ganzzahligem Zoom z muss jede waagrechte Grenze bei x ≡ e und jede senkrechte bei y ≡ f (mod z) liegen; e, f ist die Verschiebung der Kameramatrix bei ganzzahligem Scroll (`src/testing/raster.ts`, `pufferRaster`). **Keine Toleranz**; die frühere Lauflängenmetrik (ggT, Anteil Vielfache, WebKit ≥ 95 %) ist ersetzt, weil zwei gegeneinander verschobene, je für sich korrekt gerasterte Bereiche sie bestehen (Unit-Gegenprobe).

| Profil | Puffer / DPR | E1 | E2: Zoom, Phase (x, y), Farbgrenzen, Abweichungen | Gerätepixel je Weltpixel (E2) |
|---|---|---|---|---:|
| Chromium WebGL, iPad-Emulation | 1180 × 820 / 2 | 2,25 (keine Phase) | 2, (0, 0), 341 320, **0** | 4 |
| Chromium Canvas, iPad-Emulation | 1180 × 820 / 2 | 2,25 (keine Phase) | 2, (0, 0), 341 236, **0** | 4 |
| Chromium WebGL, Desktop | 1280 × 720 / 1 | 2, (0, 0), 0 Abweichungen | 2, (0, 0), 330 182, **0** | 2 |
| WebKit WebGL, iPad-Emulation | 1180 × 820 / 2 | 2,25 (keine Phase) | 2, (0, 0), 341 222, **0** | 4 |
| WebKit WebGL, 1080 × 810 | 1080 × 810 / 1 | 2,25 (keine Phase) | 2, (0, 1), 305 557, **0** | 2 |

E2E-Matrix (`tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts`, „E2-Rasterphase“): DPR 1 und DPR 2 × Viewports 1180 × 820, 1181 × 821, 1080 × 810, 1023 × 767 × drei Kartenpositionen (Marktplatz, Westgasse, nördliche Poller), in Chromium WebGL, Chromium Canvas, Chromium iPad-Emulation und WebKit: 32 von 32 bestanden.

- **Ursache der WebKit-Verschiebung (GRAFIK-05.1 offen, GRAFIK-05.2 behoben):** Phasers Vertex-Shader (Multi- und Mobile-Pipeline) deklarieren `precision mediump float`. Das Container-WebKit rechnet `mediump` mit reduzierter Genauigkeit; Positionen und Texturkoordinaten großer Texturen (Chunks 1024 px) verlieren dadurch so viel, dass Abtastpunkte über Texelgrenzen springen. Folgen: ganze Bereiche einer Chunk-Textur um einen Pufferpixel versetzt (bis zu 67 859 von 341 284 Grenzen) und verschmälerte Außenspalten der Sprites. Nachweis: Gleicher Build mit `highp` → 0 Abweichungen; mit `highp` bleibt auch das Multisample-Antialiasing unschädlich (zunächst als Ursache vermutet, Gegenversuch widerlegt das). Chromium rechnet `mediump` mit voller Genauigkeit und war deshalb nie betroffen. **Bedeutung für das iPad:** Apple-GPUs führen `mediump` tatsächlich mit halber Genauigkeit aus; dieselbe Verschiebung ist dort auch bei E1 zu erwarten gewesen. Die Abnahme auf dem physischen iPad bleibt erforderlich (Prüfliste).
- **Grenze:** Geprüft ist das Zusammenspiel im Container (Software-WebGL, Chromium 1243 und WebKit 27.2). Ob ein reales iPad `highp` im Vertex-Shader exakt so ausführt, lässt sich hier nicht nachweisen; WebGL 1 schreibt `highp` für Vertex-Shader verbindlich vor.
- **Messfehler im früheren Bericht korrigiert (GRAFIK-05.1):** Die frühere Angabe „E2 Zoom 2,5 (5 Gerätepixel je Weltpixel, 328 Weltpixel sichtbar)“ war falsch. Sie rechnete den DPR in den Kamerazoom ein, obwohl der Zeichenpuffer nur CSS-Auflösung hat; tatsächlich entstanden 2,5 Pufferpixel je Weltpixel, also keine ganzzahlige Rasterung. Die früheren FPS-, Lade- und Speicherwerte sind durch die obige Neumessung ersetzt.
- **Canvas-Renderer:** Phasers `roundPixels` vergrößert dort jedes Bild um eine halbe Einheit; bei E2 rastet stattdessen die Szene Kamera und Matrix auf ganze Weltpixel ein (E1 und WebGL unverändert). Ohne diese Korrektur hatten Figuren im Canvas-Modus Läufe der Länge 1 und 3.
- **Historisch (GRAFIK-05.1):** Die damalige Annahme „Software-WebGL im Container, Klärung auf dem iPad“ mit 95-%-Schwelle ist durch die Ursachenanalyse oben ersetzt.
- Ladezeit lokal über `localhost`, ohne WLAN; das Ziel unter 5 s auf dem iPad ist damit **nicht** nachgewiesen.
- Die WebGL-Bildrate im Container ist durch Software-Rendering begrenzt; ein Vergleichswert ohne Pixel-Art wurde nicht gemessen. Aussagekräftig ist nur die Messung auf dem Gerät (Prüfliste F1–F4).
- Zusätzlicher Download: Atlas 47 KB, Weltschicht 71 KB, Schrift 118 KB, UI-Grafiken in der CSS eingebettet, Atlas-JSON im Skript (ca. 31 KB).

## Screenshots
Die Bilder liegen seit AU-1 nur noch in der Git-Historie; `scripts/grafik-05/messen.mjs` erzeugt sie neu. Je Profil (`chromium-webgl-ipad-quer`, `chromium-canvas-ipad-quer`, `chromium-webgl-desktop`, `webkit-ipad-quer`, `webkit-1080x810-dpr1`; Stand GRAFIK-05.2): `*_start_e1.png`, `*_start_e2.png`, `*_herr-winkel_welt.png`, `*_dialog_portraet.png`, `*_t-v32_r*.png`, `*_t-l4_diagonal.png`, `*_t-l8_diagonal.png`.

## Bekannte Einschränkungen
- Stilbruch am Rand der Region (z. B. Gebäude südlich des Marktplatzes in der bisherigen Darstellung); flächiger Rollout erst mit GRAFIK-06/07.
- Die Weltschicht beruht auf einer festen Inventarliste aus dem RenderModel-Abgleich (`scripts/assets/serie/komposition.mjs`); ändert sich die Karte, muss sie nachgezogen werden.
- Sechs weitere Lehrkräfte bleiben vorläufige Vektorfiguren.
- Fußgänger, Ampeln und Verkehrsmechanik sind nicht Teil des Auftrags.

## Weiter
- MacBook-Vorschau und iPad-Zugriff: `vorschau-macbook.md`
- Physische Abnahme: `pruefliste-ipad.md`
