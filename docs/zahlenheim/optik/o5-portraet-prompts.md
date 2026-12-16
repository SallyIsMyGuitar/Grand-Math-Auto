# O-5 – Bildgenerierungsprompts Porträts der übrigen Lehrkräfte

**Stand:** 16.12.2026 · **Werkzeug:** ChatGPT-Bildgenerierung (AP-E03), Ablauf wie R-08 und B-02 · **Zielassets:** `zh_por_<id>_v1.png`, 128 × 128 px, Palette v2 · **Status:** Prompts vorbereitet; Weg entschieden (**O-E2**, 16.12.2026); Ausführung in ChatGPT durch den Game Director. Kein Porträt erzeugt, nichts freigegeben.

Frau Bruchmann hat bereits einen Prompt: `docs/zahlenheim/grafik-04-2/prompt-b02-portraet-frau-bruchmann.md`. Herr Winkel hat das freigegebene Porträt R-08. Hier folgen die sechs übrigen Lehrkräfte; zusammen sind es sieben ausstehende Porträts.

## Ablauf (für jede Figur einzeln, wie R-08)
1. Neuen ChatGPT-Chat öffnen, den Prompt der Figur unverändert einfügen. Als Bildreferenzen anhängen: `docs/zahlenheim/grafik-02/styleframe-c.png` (Stil), `art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png` (freigegebenes Porträt als Stilreferenz) und `docs/zahlenheim/grafik-04-2/kontaktbogen_figuren_4richtungen_4x.png` (Farben und Kennzeichen der Weltfiguren). Keine Fotos, keine weiteren Bilder.
2. Das Ergebnis unverändert (PNG oder WebP, Originalgröße) hochladen und das Datum der Erzeugung angeben.
3. Nachbearbeitung skriptgestützt wie R-08 (`scripts/assets/grafik-04-1-r08.mjs` als Vorlage): Verkleinerung auf 128 × 128, Abbildung auf die angegebene Teilpalette (16–24 Farben), Bereinigung isolierter Einzelpixel, Prüfskript, Registereintrag. Keine Pixelarbeit durch den Game Director.
4. Gestalterische Abnahme je Porträt durch den Game Director; erst danach Einbindung in den Dialog.

## Gemeinsame Regeln
- Alle Figuren fiktiv (GR-08, KDG): keine realen Personen, keine Fotos, keine Namen realer Personen in Prompts.
- Hintergrund einheitlich Sandstein (S4/S3) wie B-02, damit die Porträts im Dialog als Serie wirken.
- Kennzeichen identisch mit der Weltfigur aus O-3 (`scripts/assets/serie/figuren.mjs`, `WEITERE_LEHRKRAEFTE`).

## Herr Ziffer (`zh_por_herr-ziffer_v1.png`)

Abgleich mit der Weltfigur (O-3): Jacke A4 mit Licht B3 und Schatten W1, Haar N1/N2, Haut H4/H3, Tafel G2 mit Kreide N8. Teilpalette: 18 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Herr Ziffer, eine fiktive Lehrkraft, etwa 40 Jahre alt, aufmerksam und ein wenig zerstreut, weil er ständig alles zählt, was ihm begegnet. Kurzes, schwarzes Haar (#2E2C36, Licht #46454C), ordentlich gescheitelt. Freundlicher, konzentrierter Blick, als würde er gerade im Kopf mitzählen. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung und Gegenstand: Blaue Jacke (#3A70C2, Licht #75828F, Schatten #1D4F78) über einem weißen Hemd (#FBF3DE). Er hält mit der rechten Hand eine kleine dunkelgrüne Schiefertafel (#2A5A28, Rahmen #7A5434) vor die Brust, darauf mehrere Bündel weißer Zählstriche (#FBF3DE), je vier senkrechte Striche mit einem Querstrich.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #46454C, #3A70C2, #75828F, #1D4F78, #2A5A28, #7A5434.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Herr Komma (`zh_por_herr-komma_v1.png`)

Abgleich mit der Weltfigur (O-3): Jacke G3 mit Licht G4 und Schatten G2, Haar N6/N5/N4, Haut H4/H3, Preisschild N8 mit A2. Teilpalette: 19 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Herr Komma, eine fiktive Lehrkraft, etwa 60 Jahre alt, gemütlich und sparsam, er vergleicht ständig Preise und Sonderangebote. Graues, kurzes Haar (#C9C1BA, Schatten #A69E99, dunkle Strähnen #5E5E68), leicht zurückgekämmt. Verschmitztes Lächeln. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung und Gegenstand: Grüne Weste oder Jacke (#4F8A2A, Licht #78A030, Schatten #2A5A28) über einem weißen Hemd (#FBF3DE). Er hält mit der rechten Hand ein rechteckiges weißes Preisschild (#FBF3DE, Rand #3A4250) mit einem roten Punkt (#DC3132) und einer Schnur hoch; auf dem Schild steht keine Schrift und keine Zahl.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #A69E99, #5E5E68, #4F8A2A, #78A030, #2A5A28, #3A4250, #DC3132.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Frau Maß (`zh_por_frau-mass_v1.png`)

Abgleich mit der Weltfigur (O-3): Jacke E3 mit Licht E4 und Schatten E2, Haar H2/H1/R1 mit Zopf, Haut H4/H3, Maßband A1 mit N1. Teilpalette: 17 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Frau Maß, eine fiktive Lehrkraft, etwa 35 Jahre alt, genau und energisch, sie vermisst jeden Gegenstand, bevor sie ihn benutzt. Rotbraunes Haar (#8D5A3B, Schatten #5C3A26, dunkelste Stellen #5A221B), zu einem seitlichen Zopf geflochten, der über die Schulter fällt. Wacher, prüfender Blick mit leichtem Lächeln. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung und Gegenstand: Ockerfarbene Jacke (#A87C4E, Licht #D4AE6E, Schatten #7A5434) über einem hellen Oberteil (#F0E1C7). Ein gelbes Maßband (#F8B425) mit dunklen Strichmarken (#2E2C36) hängt ihr locker um den Nacken; mit der rechten Hand zieht sie ein Stück davon gerade. Keine Ziffern auf dem Maßband, nur Striche.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #5A221B, #A87C4E, #D4AE6E, #7A5434, #F8B425.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Frau Kubik (`zh_por_frau-kubik_v1.png`)

Abgleich mit der Weltfigur (O-3): Jacke B2 mit Licht B3 und Schatten B1, Haar E4/E3/E2 mit Dutt, Haut H4/H3, Kiste E4/E3/E2. Teilpalette: 18 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Frau Kubik, eine fiktive Lehrkraft, etwa 50 Jahre alt, praktisch und ordnungsliebend, sie möchte jeden verfügbaren Raum optimal ausnutzen. Blondes Haar (#D4AE6E, Schatten #A87C4E, dunkle Strähnen #7A5434), zu einem festen Dutt gebunden. Zufriedenes, tatkräftiges Lächeln. Hautton hell (#EBC09B, Schatten #C68B62).

Kleidung und Gegenstand: Blaugraue Arbeitsjacke (#556070, Licht #75828F, Schatten #3A4250) über einem hellen Oberteil (#FBF3DE). Sie hält mit beiden Händen eine würfelförmige Pappkiste (#D4AE6E, Seitenfläche #A87C4E, Kanten #7A5434) vor dem Bauch, sichtbar mit drei Flächen, sauber gefaltet, mit einem Klebestreifen (#C9C1BA).

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #D4AE6E, #A87C4E, #7A5434, #556070, #75828F, #3A4250.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Herr Unbekannt (`zh_por_herr-unbekannt_v1.png`)

Abgleich mit der Weltfigur (O-3): Kittel B1 mit Licht B2 und Schatten N1, Haar N3/N2, Haut H3/H2, Karte N8 mit Fragezeichen A4. Teilpalette: 16 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Herr Unbekannt, eine fiktive Lehrkraft, Alter schwer zu schätzen, etwa 45 Jahre, geheimnisvoll und verschmitzt, er spricht gerne in Rätseln und besitzt ein geheimnisvolles Labor. Dunkles, leicht zerzaustes Haar (#2E2C36, Licht #4E4E58). Ein Auge leicht zusammengekniffen, ein angedeutetes, rätselhaftes Lächeln. Freundlich, nicht unheimlich. Hautton mittel (#C68B62, Schatten #8D5A3B).

Kleidung und Gegenstand: Dunkelblauer, langer Laborkittel oder Mantel (#3A4250, Licht #556070, Schatten #2E2C36) mit hochgestelltem Kragen über einem hellen Hemd (#FBF3DE). Er hält mit der rechten Hand eine weiße Karte (#FBF3DE) neben das Gesicht, darauf ein einzelnes großes blaues Fragezeichen-Symbol (#3A70C2).

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #4E4E58, #3A4250, #556070, #3A70C2.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen (das Fragezeichen-Symbol auf der Karte ist erlaubt), keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```

## Frau Zufall (`zh_por_frau-zufall_v1.png`)

Abgleich mit der Weltfigur (O-3): Jacke A7 mit Schatten R2, Haar E4/E3/E2 mit Locken, Haut H3/H2, Würfel N8 mit N0. Teilpalette: 17 Farben.

```text
Erstelle ein quadratisches Pixel-Art-Porträt (Brustbild) einer fiktiven Figur für ein freundliches Lernspiel, im selben Stil wie das angehängte Porträt des Mathematiklehrers.

Technik: echte Pixel-Art auf einem Raster von 128 × 128 Pixeln, auf 1024 × 1024 hochskaliert (jedes Pixel genau 8 × 8, scharfe Kanten). Keine Kantenglättung, keine Weichzeichnung, keine Farbverläufe, kein Rauschen, kein 3D, kein Fotorealismus. Moderner, klarer 16-Bit-Stil: warme, kräftige Farben, geschlossene dunkle 1-Pixel-Kontur, Licht von oben links, harte Schattenflächen nach unten rechts.

Figur: Frau Zufall, eine fiktive Lehrkraft, etwa 30 Jahre alt, fröhlich und spontan, bei ihr entscheidet oft der Würfel. Lockiges, schulterlanges blondes Haar (#D4AE6E, Schatten #A87C4E, dunkle Locken #7A5434), etwas wild. Breites, ansteckendes Lachen. Hautton mittel (#C68B62, Schatten #8D5A3B).

Kleidung und Gegenstand: Rosa Jacke (#E77FA6, Schatten #9A3324) über einem hellen Oberteil (#FBF3DE). Sie hält mit der rechten Hand einen großen weißen Spielwürfel (#FBF3DE, Schattenseite #C9C1BA) mit schwarzen Augen (#16141B) hoch, als wollte sie ihn gleich werfen; sichtbar sind drei Flächen mit 1, 2 und 3 Augen.

Hintergrund: ruhige, flache Fläche in warmem Sandsteinton (#C8AF9C) mit einer einzigen etwas dunkleren, geraden Fläche (#AE9888) hinter der Schulter. Keine Gegenstände im Hintergrund.

Farben: verwende ausschließlich diese Farben: #16141B, #2E2C36, #5C3A26, #8D5A3B, #C68B62, #EBC09B, #FBF3DE, #F0E1C7, #AE9888, #C8AF9C, #8F7D75, #C9C1BA, #D4AE6E, #A87C4E, #7A5434, #E77FA6, #9A3324.

Ausschlüsse: kein Text, keine Buchstaben oder Zahlen, keine Logos, keine Marken, kein Wasserzeichen, kein Rahmen. Keine reale Person und keine Ähnlichkeit mit bekannten Personen. Keine Elemente aus bestehenden Spielen. Gewaltfrei, freundlich, für Kinder von 10 bis 12 Jahren geeignet.
```
