# Prüfbericht GRAFIK-04.1 bis 04.1.9 (automatisch erzeugt)

Erzeugt mit `node scripts/assets/pruefen.mjs --bericht …`. Prüfliste Punkte 1–5 (Palette, Maße, Alpha, Dateiname, nahtlose Kacheln und Kachelgruppen 2 × 2, Randlinien-Heuristik ab 8 px) sowie aus den Kompositionen abgeleitete Dachnachbarschaften mit exakt eingefrorenen, je Komposition freigegebenen Ausnahmen, Schattenmasken (vollständig, sichtbar, abgeschnitten; Beschnitt nur bei Figuren zulässig), Konturrand, Ankerpunkt mit Begrenzungsrahmen, Bestandsabgleich und – bei Porträts – Farbgrenzen 16–24 und isolierte Einzelpixel. Die Sichtprüfung (Punkte 6–11) ist nicht Teil dieses Berichts.

**Ergebnis:** bestanden · 22 Assets · Palettendatei in Ordnung (45 Farben, Reserve unbelegt) · Bestand art/src/ deckungsgleich mit dem Manifest

| ID | Bezug | Datei | Maß | Farben | Schattenpixel | Ergebnis | Hinweise |
|---|---|---|---|---|---|---|---|
| zh_tile_asphalt_v1 | R-02 | `art/src/zahlenheim/boden/zh_tile_asphalt_v1.png` | 16 × 16 | 2 | 0 | bestanden | Gruppe innen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe innen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos |
| zh_tile_asphalt_v2 | R-02 | `art/src/zahlenheim/boden/zh_tile_asphalt_v2.png` | 16 × 16 | 2 | 0 | bestanden | – |
| zh_tile_asphalt_v3 | R-02 | `art/src/zahlenheim/boden/zh_tile_asphalt_v3.png` | 16 × 16 | 2 | 0 | bestanden | – |
| zh_tile_asphalt_v4 | R-02 | `art/src/zahlenheim/boden/zh_tile_asphalt_v4.png` | 16 × 16 | 2 | 0 | bestanden | – |
| zh_tile_kleinpflaster_v1 | R-02 | `art/src/zahlenheim/boden/zh_tile_kleinpflaster_v1.png` | 16 × 16 | 4 | 0 | bestanden | Gruppe innen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe innen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos |
| zh_tile_kleinpflaster_v2 | R-02 | `art/src/zahlenheim/boden/zh_tile_kleinpflaster_v2.png` | 16 × 16 | 4 | 0 | bestanden | – |
| zh_tile_kleinpflaster_v3 | R-02 | `art/src/zahlenheim/boden/zh_tile_kleinpflaster_v3.png` | 16 × 16 | 4 | 0 | bestanden | – |
| zh_tile_kleinpflaster_v4 | R-02 | `art/src/zahlenheim/boden/zh_tile_kleinpflaster_v4.png` | 16 × 16 | 4 | 0 | bestanden | – |
| zh_tile_gehweg_v1 | R-03 | `art/src/zahlenheim/boden/zh_tile_gehweg_v1.png` | 16 × 16 | 3 | 0 | bestanden | Naht x: 0 von 16 Übergängen nur an der Naht – nahtlos; Naht y: 0 von 16 Übergängen nur an der Naht – nahtlos |
| zh_tile_bordstein-s_v1 | R-03 | `art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png` | 16 × 16 | 6 | 0 | bestanden | Naht x: 0 von 16 Übergängen nur an der Naht – nahtlos |
| zh_tile_marktpflaster_v1 | R-04 | `art/src/zahlenheim/boden/zh_tile_marktpflaster_v1.png` | 16 × 16 | 3 | 0 | bestanden | Gruppe innen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze x: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe innen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos; Gruppe außen Grenze y: 0 von 32 Übergängen nicht im Kachelinneren – nahtlos |
| zh_tile_marktpflaster_v2 | R-04 | `art/src/zahlenheim/boden/zh_tile_marktpflaster_v2.png` | 16 × 16 | 3 | 0 | bestanden | – |
| zh_tile_marktpflaster_v3 | R-04 | `art/src/zahlenheim/boden/zh_tile_marktpflaster_v3.png` | 16 × 16 | 3 | 0 | bestanden | – |
| zh_tile_marktpflaster_v4 | R-04 | `art/src/zahlenheim/boden/zh_tile_marktpflaster_v4.png` | 16 × 16 | 3 | 0 | bestanden | – |
| zh_tileset_dach-ziegel-first-v_v1 | R-01 | `art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png` | 80 × 80 | 7 | 0 | bestanden | zh_dach_baeckerei_v1: 99 Dachzellen, 178 gemeinsame Kanten, 53 gerichtete Nachbarschaftstypen, 2 Kantenausnahmen (alle für diese Komposition freigegeben: ja); 12 Kantenausnahmen exakt eingefroren und nachgemessen (2 davon an genutzten Nachbarschaften freigegeben) |
| zh_deko_schornstein_v1 | R-01 | `art/src/zahlenheim/dach/zh_deko_schornstein_v1.png` | 8 × 8 | 4 | 0 | bestanden | – |
| zh_dach_baeckerei_v1 | R-01 | `art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png` | 176 × 144 | 9 | 0 | bestanden | – |
| zh_schatten_baeckerei_v1 | R-01 | `art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png` | 180 × 148 | 0 | 1264 | bestanden | Schattengeometrie exakt: Maske 1264, sichtbar 1264, abgeschnitten 0 |
| shared_veh_kleinwagen-blau_r00 | R-05 | `art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png` | 52 × 52 | 12 | 118 | bestanden | Schattengeometrie exakt: Maske 118, sichtbar 118, abgeschnitten 0; Anker (26, 26), Rahmen [4,15,47,36] |
| shared_fig_spieler_idle-s-0 | R-06 | `art/src/shared/figur/shared_fig_spieler_idle-s-0.png` | 16 × 24 | 11 | 28 | bestanden | Schattengeometrie exakt: Maske 38, sichtbar 28, abgeschnitten 10 (regelkonformer Beschnitt am Figurenrahmen); Anker (8, 12), Rahmen [0,7,15,19] |
| zh_por_herr-winkel_v1 | R-08 | `art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png` | 128 × 128 | 18 | 0 | bestanden | 0 isolierte Einzelpixel – sauberes Pixelraster; 18 Farben |
| zh_lk_herr-winkel_idle-s-0 | R-07 | `art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png` | 16 × 24 | 13 | 24 | bestanden | Schattengeometrie exakt: Maske 38, sichtbar 24, abgeschnitten 14 (regelkonformer Beschnitt am Figurenrahmen); Anker (8, 12), Rahmen [0,7,15,21] |
