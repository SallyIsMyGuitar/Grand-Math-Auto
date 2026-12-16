# Optik Zahlenheim – Aufwertung der Darstellung (O-0 bis O-5)

Teildokument zu `STYLE_GUIDE_ZAHLENHEIM.md` und `ASSET_PRODUCTION.md`. Auftrag des Game Directors vom 16.12.2026: „Überarbeite die Optik. Das soll hochwertiger ausschauen.“ (`DECISIONS.md` O-E0). Das ist ein gesonderter Auftrag nach D25; die Roadmap bleibt pausiert. Mathematikinhalte, Kollision, Spielmechanik und Kartendaten werden nicht geändert. **Gestalterische Abnahme durch den Game Director steht aus; nichts hier gilt als abgenommen.**

## 1. Befund (Ist-Stand `main` @ `08be8fe`, iPad-Querformat 1180 × 820)
- **Stilbruch der Welt:** Pixel-Art (GRAFIK-05) nur in der Region des Vertikalschnitts am Marktplatz (x 2176–2896, y 1520–2256). Außerhalb: programmgesteuerte Muster (ZD-09) mit freien Farben, Wasser als Streifen, Bäume als Vektorkreise, Laternen mit Leuchthof.
- **Lehrkräfte:** sechs von acht als vorläufige Vektorfiguren (G8), deutlich größer als die Spielfigur; nur Herr Winkel und Frau Bruchmann als Pixel-Sprites.
- **Dialoge:** nur Herr Winkel mit Porträt (R-08).
- **Schilder:** am Markt Pixelplaketten, sonst Systemschrift auf weißer Platte.
- **HUD:** Titelplakette „Technischer Prototyp – provisorische Karte“; uneinheitliche Bedienelemente.
- **Tiefe:** außerhalb des Markts kaum Schatten.

Abgrenzung: Verkehr, Ampeln, Fußgänger und Bewegungsanimationen liegen im Auftrag „Lebendige Spielwelt“ (`LEBENDIGE_WELT.md`).

## 2. Pakete
| ID | Inhalt | Akzeptanzkriterien | Status |
|---|---|---|---|
| O-1 | Boden, Dächer, Wasser, Gebäudeschatten der ganzen Karte als Laufzeit-Pixel-Art (O-E1) | AK-O1-1 nur Farben der Palette v2 (Ausnahmen: Schattenebene 35 %, vorhandene Viertel-Tönung 10 %); AK-O1-2 keine Kantenglättung bei Kreisen und Vielecken; AK-O1-3 Schlagschatten nach Südosten (4 px, N0, 35 %); AK-O1-4 Uferkante W4 mit Uferschatten W1; AK-O1-5 Kartendaten, Kollision und Vertikalschnitt unverändert, Testfixtures weiter im klassischen Stil; AK-O1-6 gesamte Bake-Zeit höchstens etwa 15 % über dem bisherigen Stand (Containermessung) | umgesetzt, Draft-PR |
| O-2 | Bäume, Sträucher, Hecken, Laternen, Bänke, Blumenkübel und Gebäudeschilder als Pixel-Art | AK-O2-1 nur Palette v2 und Schattenebene; AK-O2-2 Bäume mit Kontur, Lichtkante oben links, Schlagschatten nach Südosten, zwei Arten (Laub, Nadel); AK-O2-3 Laternen ohne Leuchthof (Z58); AK-O2-4 Schilder als Pixelplakette in der Pixelschrift; AK-O2-5 Lage und Größe aus der Objektbox, Kollision und Kartendaten unverändert; AK-O2-6 klassischer Stil unverändert | umgesetzt, Draft-PR |
| O-3 | Pixel-Sprites der sechs übrigen Lehrkräfte im Maßstab der Spielfigur | AK-O3-1 Körperraster und Idle-Regeln wie F-02/F-03 (16 × 24, Anker (8, 12), 4 Idle-Bilder); AK-O3-2 Jackenfarbe nach Katalogfarbe, nie die rote Jacke der Spielfigur; AK-O3-3 Kennzeichen nach Katalog (`accessory`); AK-O3-4 Erzeugung nach dem Ausgabeordnerverfahren (GR-54/GR-57), bestehende Serienassets bytegleich; AK-O3-5 alle acht Lehrkräfte als Pixel-Sprites im Spiel | umgesetzt, Draft-PR |
| O-4 | HUD und Dialog-UI einheitlich; Titel nur „Zahlenheim“ (O-E3) | AK-O4-1 HUD-Titel nur „Zahlenheim“ in der Pixelschrift, kein Prototyp-Hinweis im HUD; AK-O4-2 Entwicklungsstand und Kartenname weiter im Menü; AK-O4-3 Diedorf-Testkarte unverändert (Name und Hinweis); AK-O4-4 Dialog: Angebotsblock und Größenwahl mit eckigen Pixelkanten, je Panel nur die Hauptaktion gelb; AK-O4-5 Maße und Trefferflächen unverändert (HUD-Layout- und Touch-Tests grün) | umgesetzt, Draft-PR |
| O-5 | Porträts der sieben übrigen Lehrkräfte (O-E2) | AK-O5-1 je Lehrkraft ein Prompt nach dem Muster R-08/B-02; AK-O5-2 Teilpalette 16–24 Farben aus Palette v2; AK-O5-3 Kennzeichen und Farben wie die Weltfigur aus O-3; AK-O5-4 nur fiktive Figuren, keine Schrift oder Zahlen | **umgesetzt**: Prompts (Draft-PR #62) und Einbindung der sieben Porträts im Dialog; gestalterisch abgenommen (O-F3) |
| später | Wahrzeichen (Kirche, Schule, Rathaus) über die Asset-Pipeline (O-E1, zweite Stufe) | – | nicht begonnen |

## 3. O-1 – Laufzeit-Pixel-Art der Chunk-Texturen
- **Stil `pixel`** in `paintChunk` (`src/scenes/chunks/chunkPainter.ts`, Typ `ChunkStil`); `GameScene` setzt ihn für die Karte `zahlenheim`. Alle anderen Karten und die Testfixtures bleiben im Stil `klassisch` (unverändert).
- **Palette** `src/scenes/chunks/palette.ts`: Palette v2 (45 Farben, GR-27) mit Rampen; `naechste()` ordnet freie Farben der Kartendaten der nächstgelegenen Palettenfarbe zu, `stufe()` liefert Licht- und Schattenstufen innerhalb der Rampe.
- **Bodenmuster** `src/scenes/chunks/pixelTiles.ts`: Materialien aus Musterart und Grundfarbe (Asphalt, Gehweg, Kleinpflaster, Marktpflaster, Fliesen, Rasen, Wiese, Sportrasen, Wald, Wasser, Acker, Kies, Schotter, Gleisschwellen, Ziegel, Blech) im Stil der freigegebenen Referenzkacheln R-01 bis R-07; deterministisch, nahtlos, 32–128 px, gecacht.
- **Formen:** Kreise und Vielecke zeilenweise mit ganzzahligen Spannen (keine Kantenglättung); Rechteckkonturen als Pixelrahmen. Beschriftungen bleiben bis O-2 unverändert.
- **Schatten:** je Gebäude der äußere Grundriss, deckend in eine Maske in der Größe der Schatten, einmal mit 35 % unter die Gebäudeschicht gelegt (keine doppelte Abdunklung). Gebäude knapp außerhalb eines Chunks werfen ihren Schatten hinein.
- **Speicher:** keine neuen Texturen außer gecachten Musterkacheln (wenige KB) und einer wiederverwendeten Schattenmaske; Chunkanzahl und -größe unverändert.
- **Messung (Container, Software-WebGL, keine Gerätemessung):** sechs Teleports über die Karte, `maxBakeMs`/`totalBakeMs` des Chunk-Renderers: bisher 30 ms / 300 ms, O-1 33–41 ms / 318–332 ms (gesamt +6 bis +11 %, einzelner Chunk bis +37 %). Die Messung auf dem Schüler-iPad steht aus.
- **Bekannte Grenzen:** Viertel-Tönungen (Z55, 10 % Deckkraft) und der Schatten erzeugen Mischfarben außerhalb der Palette; Beschriftungen, Bäume und Laternen folgen in O-2.

Vorher-nachher: `docs/zahlenheim/optik/` (Screenshots iPad-Querformat, Container).

## 4. O-2 – Ausstattung und Schilder
- **Darstellungshinweis** `RenderItem.deko` (`src/world/renderModel.ts`): Alle Elemente eines Ausstattungsobjekts (`decorationItems`) und der Kartenbäume (`render.ts`) tragen Art, Variante, Objektbox und Teilnummer. Additiv, ohne Wirkung auf Kollision, Spiel oder den Kartenmodell-Auszug der Asset-Pipeline.
- **Pixel-Art** `src/scenes/chunks/pixelDeko.ts`: Bäume (Laub in zwei Tönungen, Nadelbaum bei jeder sechsten Variante), Sträucher, Laternen (Leuchtenkopf ohne Leuchthof), Bänke (Latten, Gestell), Blumenkübel, Hecken. Der Painter zeichnet sie beim Teil 0 und überspringt die übrigen Teile; Arten ohne eigene Grafik (z. B. Marktstand, Spielgeräte, Container) bleiben die bisherigen Formen in Palettenfarben.
- **Schilder:** Pixelplakette (N7, Rahmen N1, Schatten) mit Text in „Press Start 2P“ (8 px, ganzzahlige Oberkante); ist die Schrift beim Backen noch nicht geladen, bleibt die bisherige Schrift auf derselben Plakette.
- **Grenze:** Schatten benachbarter Bäume können sich überlagern (doppelte Abdunklung); Chunk-Grenzen schneiden einen Baum nur, wenn sein erster Teil den Chunk nicht berührt (Kronenschatten bis 4 px).

## 5. O-3 – Lehrkraftfiguren
- `scripts/assets/serie/figuren.mjs` `WEITERE_LEHRKRAEFTE`: Herr Ziffer (blaue Jacke, Tafel mit Zählstrichen), Herr Komma (grün, graues Haar, Preisschild), Frau Maß (ocker, Zopf, Maßband), Frau Kubik (blaugrau, Dutt, Kiste), Herr Unbekannt (dunkelblau, Karte mit Fragezeichen), Frau Zufall (rosa, Locken, Würfel); Farben aus Palette v2.
- 24 neue Serienassets (`art/serie/zahlenheim/lehrkraft/`), Atlas am Ende ergänzt (bestehende Lagen unverändert), Kontaktbogen Figuren erweitert, Begrenzungsrahmen eingefroren (`rahmen.json`), Assetregister ergänzt; Sollbestand 248 Dateien.
- Ablauf: `serie/erzeugen.mjs --ziel <neu>` (Ausgabevalidierung bestanden), manuelle Übernahme, `serie/regression.mjs` strikt bestanden (bytegleich); alle übrigen Serienassets bytegleich.
- Spiel: `PIXEL_LEHRKRAEFTE` (`src/scenes/pixelArt/assets.ts`) mit allen acht Lehrkräften; die Vektorfiguren (G8) bleiben nur noch für Karten ohne Pixel-Art.

## 5a. O-4 – HUD und Dialog
- Neues optionales Kartenfeld `hudTitle` (WorldSpec v2 und `MapData`, geprüft auf nicht leeren Text). Zahlenheim setzt `hudTitle: 'Zahlenheim'`; `displayName` bleibt „Zahlenheim (Kartenprototyp)“ (Weltenauswahl, Register, Tests).
- HUD (`src/ui/hud.ts`): Mit `hudTitle` zeigt die Titelplakette nur diesen Namen in „Press Start 2P“ (12 px) und keinen Hinweis; ohne `hudTitle` (Diedorf) bleibt Name plus „Technischer Prototyp – provisorische Karte“.
- Menü: Bei Karten mit `hudTitle` und `placeholder` steht zusätzlich „Karte: Zahlenheim (Kartenprototyp) – provisorische Karte“ (`data-testid="menu-world"`).
- Dialog und Menü (`src/ui/styles.css`, nur Darstellung): Angebotsblock als eingelassene Fläche mit Pixelrahmen statt gestrichelter Karte, Größenwahl mit eckigen Kanten, „Schließen“ und „Zur Weltenauswahl“ im dunklen Panelrahmen, damit je Panel nur die Hauptaktion gelb ist.
- Bilder: `docs/zahlenheim/optik/o4-hud.png`, `o4-dialog.png`, `o4-menu.png`.

## 5b. O-5 – Porträts
- Sieben Porträts (Herr Ziffer, Frau Bruchmann, Herr Komma, Frau Maß, Frau Kubik, Herr Unbekannt, Frau Zufall), vom Game Director nach O-E2 in ChatGPT erzeugt und auf 128 × 128 mit Palette v2 nachbearbeitet (16.12.2026). Agentenprüfung: deckend, 16–19 Farben, keine Farbe außerhalb der Palette v2.
- Quellen `art/portraet/` (zugeliefert wie `art/schrift/`, nicht von der Pipeline erzeugt; `art/src` bleibt vollständig erzeugt), Auslieferung als Byte-Kopie über die Serienpipeline (`AUSLIEFERUNG_KOPIEN`, Sollbestand 255 Dateien), Assetregister ergänzt. Die KI-Ausgangsbilder liegen beim Game Director und sind nicht im Repository.
- `src/ui/portraits.ts`: alle acht Lehrkräfte mit Porträt im Dialog.
- Bilder: `docs/zahlenheim/optik/o5-portraets-uebersicht.png`, `o5-dialog-herr-ziffer.png`, `o5-dialog-frau-zufall.png`.

## 6. Tests
- O-5: `tests/unit/auslieferung.test.ts` (Byte-Kopien, jede Lehrkraft mit 128 × 128-Porträt und Eintrag), `assets-serie.test.ts` (255 Dateien), E2E `zahlenheim-lehrkraefte` (Porträt Winkel und Bruchmann).
- O-4: `tests/unit/world/worldspec.test.ts` (hudTitle bei Zahlenheim, nicht bei Diedorf; Validierung). E2E iPad-Querformat: app, worlds, weltenauswahl, hud-layout, providers(-touch), zahlenheim-lehrkraefte, zahlenheim-mission, prod – 131 bestanden.
- O-3: `tests/unit/pixel-art.test.ts` (Atlasrahmen aller acht Lehrkräfte), `tests/unit/assets-serie.test.ts` (Sollbestand 248, 206 Assets).
- `tests/unit/pixel-stil.test.ts`: O-2 Darstellungshinweise je Objekt, Baum einmal und nur in Palettenfarben, klassischer Stil unverändert; O-1 Palette (45 Farben, Zuordnung, Rampen), Materialzuordnung der Kartenmuster, Pixel-Stil nur mit Palettenfarben und ohne `arc`, Uferkante, klassischer Stil unverändert, Schattenparameter.
- `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts` (Poller-Prüfung GRAFIK-05.2): Referenzzeichnung im Pixel-Stil; die Gegenprobe zählt die Vektorkontur auch in ihrer Palettenfarbe N8.
