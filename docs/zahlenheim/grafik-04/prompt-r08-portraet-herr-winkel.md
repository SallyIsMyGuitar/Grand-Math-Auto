# GRAFIK-04.1 – R-08: Bildgenerierungsprompt Porträt Herr Winkel

**Stand:** 13.12.2026 · **Werkzeug:** ChatGPT-Bildgenerierung (AP-E03) · **Zielasset:** `zh_por_herr-winkel_v1.png`, 128 × 128 px (B-01), Palette v2 · **Abgestimmt auf:** Weltfigur R-07 (`art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png`)

## Ablauf
1. Den Prompt unten unverändert in ChatGPT ausführen. Als Bildreferenzen anhängen: `docs/zahlenheim/grafik-02/styleframe-c.png` (Stil) und `docs/zahlenheim/grafik-04/referenz/vorschau/zh_lk_herr-winkel_idle-s-0_4x.png` (Farben und Kennzeichen der Weltfigur). Keine Fotos, keine weiteren Bilder.
2. Das Ergebnis unverändert (PNG, Originalgröße) in die Arbeitssitzung hochladen und Datum der Erzeugung angeben.
3. Rasterung, Verkleinerung auf 128 × 128 (Nearest-Neighbor), Quantisierung auf Palette v2, Konturen, Licht und Bereinigung übernimmt der Agent skriptgestützt; danach Prüfskript, Registereintrag und Vorlage zur Freigabe. Keine Pixelarbeit durch den Game Director.

## Prompt
```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil wie im angehängten Stilbild: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Herr Winkel, ein fiktiver Mathematiklehrer, etwa 55 Jahre alt, schlank, sehr aufrechte Haltung. Kurzes graues Haar mit exakt geradem Seitenscheitel (Scheitel auf der linken Bildseite), glatt rasiert, schmale rechteckige Brille mit dunklem Rahmen. Freundlicher, aufmerksamer Blick mit einem Hauch Pedanterie: Er kann schief stehende Gegenstände nicht ertragen. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung: violettes Sakko (#8E5CC4, Licht #E77FA6, Schatten #3A4250), weißes Hemd (#FBF3DE), schmale dunkle Krawatte (#2E2C36), alles akkurat und gerade sitzend. Er hält mit der rechten Hand ein Geodreieck vor die Brust: gleichschenklig-rechtwinkliges Dreieck aus hellblauem, durchscheinend wirkendem Kunststoff (#C9EDF0, Kanten #3BBFD6) mit angedeuteter Skala, exakt waagrecht ausgerichtet.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #46454C, #A69E99, #C9C1BA, #F0E1C7, #FBF3DE, #8D5A3B, #C68B62, #EBC09B, #8E5CC4, #E77FA6, #3A4250, #556070, #3BBFD6, #C9EDF0, #AE9888, #C8AF9C, #8F7D75, #DC3132.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Hinweise
- Der Prompt enthält keine personenbezogenen Daten und keine Namen realer Personen (KDG, GR-08). „Herr Winkel“ ist eine fiktive Spielfigur.
- Die Farbliste umfasst 20 der 45 Farben von Palette v2 (Porträtregel: 16–24 Farben, `docs/grafik/ASSET_PRODUCTION.md` 2.7). Bildgeneratoren halten Farblisten und Raster meist nur ungefähr ein; die Palettentreue stellt erst die Nachbearbeitung her.
- Abgleich mit der Weltfigur: Sakko A5 mit Licht A7 und Schatten B1, Hemdkragen N8, Krawatte N1, Haar N5/N6/N4 mit geradem Scheitel, Brille, Haut H4/H3, Geodreieck W4/W3.
- Der Originalprompt wird mit Datum im Assetregister vermerkt (Spalten `ki_prompt`, `ki_werkzeug_datum`).
