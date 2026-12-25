# GRAFIK-04.2 – B-02: Bildgenerierungsprompt Porträt Frau Bruchmann

**Stand:** 13.12.2026 · **Werkzeug:** ChatGPT-Bildgenerierung (AP-E03) · **Zielasset:** `zh_por_frau-bruchmann_v1.png`, 128 × 128 px (B-02), Palette v2 · **Abgestimmt auf:** Weltfigur F-03 (`art/serie/zahlenheim/lehrkraft/zh_lk_frau-bruchmann_idle-s-0.png`) · **Status:** KI-Quelle fehlt, Porträt nicht erstellt.

## Ablauf (wie R-08)
1. Den Prompt unten unverändert in ChatGPT ausführen. Als Bildreferenzen anhängen: `docs/zahlenheim/grafik-02/styleframe-c.png` (Stil), `art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png` (freigegebenes Porträt als Stilreferenz) und `docs/zahlenheim/grafik-04-2/kontaktbogen_figuren_4richtungen_4x.png` (Farben und Kennzeichen der Weltfigur, unterste Reihe). Keine Fotos, keine weiteren Bilder.
2. Das Ergebnis unverändert (PNG oder WebP, Originalgröße) hochladen und das Datum der Erzeugung angeben.
3. Die Nachbearbeitung erfolgt skriptgestützt wie bei R-08 (`scripts/assets/grafik-04-1-r08.mjs` als Vorlage): Verkleinerung auf 128 × 128, Abbildung auf eine Porträt-Teilpalette v2 (16–24 Farben), Bereinigung isolierter Einzelpixel, Prüfskript, Registereintrag. Keine Pixelarbeit durch den Game Director.

## Prompt
```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Frau Bruchmann, eine fiktive Mathematiklehrerin, etwa 45 Jahre alt, herzlich und tatkräftig, mit einem Hauch Strenge: Bei ihr muss jedes Pizzastück exakt gleich groß sein. Dunkelbraunes Haar, hochgesteckt zu einem Dutt, einzelne Strähnen ordentlich zurückgesteckt. Freundliches, entschlossenes Lächeln. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung: terrakottafarbene Strickjacke (#F2902A, Licht #EE8A55, Schatten #7A5434) über einer weißen Schürze (#FBF3DE, Falten #F0E1C7). Sie hält mit der rechten Hand ein einzelnes Pizzastück vor die Brust: gleichschenkliges Dreieck mit der Spitze nach unten, goldbrauner Rand (#A87C4E), Käse (#F8B425), drei runde Salamischeiben (#DC3132), sauber und exakt geschnitten.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #4E3524, #7A5434, #A87C4E, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #F2902A, #EE8A55, #FBF3DE, #F0E1C7, #F8B425, #DC3132, #9A3324, #AE9888, #C8AF9C, #8F7D75, #C9C1BA.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Hinweise
- Keine personenbezogenen Daten, keine Namen realer Personen (KDG, GR-08); „Frau Bruchmann“ ist eine fiktive Spielfigur.
- Farbliste: 20 Farben aus Palette v2 (Porträtregel 16–24 Farben, `docs/grafik/ASSET_PRODUCTION.md` 2.7).
- Abgleich mit der Weltfigur F-03: Jacke A6 mit Licht R5 und Schatten E2, Schürze N8, Haar E2/E1/H1 mit Dutt, Haut H4/H3, Pizzastück A1/A2/E3.
- Nach der Erzeugung: Originalprompt und Datum im Assetregister (`ki_prompt`, `ki_werkzeug_datum`), Nutzungsrechte wie bei R-08.
