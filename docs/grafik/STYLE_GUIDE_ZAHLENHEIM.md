# Stilkonzept Zahlenheim (GRAFIK-01)

**Stand:** 13.12.2026 · **Status:** vom Game Director freigegeben (GRAFIK-01, Entscheidungen GR-01 bis GR-14 in `DECISIONS.md`; ergänzt am 12.12.2026 durch GR-15 bis GR-17: reale Schulgebäude als stilisierte Vorlage, hybride Asset-Erstellung, **Variante C (Hybrid) als visuelles Zielbild**). Produktionsregeln: `docs/grafik/ASSET_PRODUCTION.md` (GRAFIK-03); ergänzt am 13.12.2026 durch GR-27 bis GR-31 (Palette v2 mit 45 Farben freigegeben, befahrbare Altstadtgassen in Asphalt) sowie GR-35 bis GR-38 (Referenzassets R-01 bis R-08 gestalterisch endgültig freigegeben, überarbeiteter Stil ist Produktionsstandard) · **Im Spiel umgesetzt (O-1); seit OV-E1 ist der Standardstil „glatt/modern“, der Pixel-Stil bleibt über `?stil=pixel` erreichbar (`docs/grafik/OPTIK_ZAHLENHEIM.md` Abschnitt 7)** · **Game Director:** Stefan Späth

Dieses Dokument ist die verbindliche gestalterische Leitlinie für die Spielwelt Zahlenheim. Es präzisiert Z50–Z59 (`DECISIONS.md` D28, `docs/welten/WORLD_ZAHLENHEIM.md` Abschnitt 14), N93–N98 und G8. Es beschreibt das **Ziel**. **Ist-Stand (13.12.2026):** Palette v2 liegt als Datei vor (`art/palette/`), die Referenzassets R-01 bis R-08 sind erzeugt und gestalterisch endgültig freigegeben (`art/src/`, GR-35, GR-38; Asset-Pipeline-Tests verbindlich in der CI, GR-40). Das veröffentlichte Spiel (`main`) zeichnet Zahlenheim weiterhin mit programmgesteuerten Mustern (ZD-09) und vorläufigen Vektorfiguren (G8, ZH-22); auf diesem Stand gibt es keine Umstellung des Renderings. Serienproduktion (GRAFIK-04.2) und Spielintegration des Vertikalschnitts (GRAFIK-05) liegen nur auf separaten Branches mit eigenen Draft-PRs vor, sind nicht freigegeben und nicht veröffentlicht.

**Nachtrag 16.12.2026 (O-1, `docs/grafik/OPTIK_ZAHLENHEIM.md`):** Die ganze Karte wird zur Laufzeit im Pixel-Art-Stil mit Palette v2 gezeichnet (Bodenmuster, Wasser, Dächer, Schlagschatten); nicht gestalterisch abgenommen. Der Ist-Stand oben ist insoweit überholt.

**Lesart:** Ohne Kennzeichen = verbindlich. **Ausgangswert** = vorläufiger Wert, der in GRAFIK-02 erprobt und danach bestätigt oder angepasst wird. **Erprobung** = technisch zu prüfen, keine Zusage. **Offen** = nicht entschieden.

**Abgrenzung:** Keine Konzeptänderung an Spielmechanik, Missionen oder Mathematik. Grafik führt keine Mechaniken ein (Ampeln, Fußgänger, Verkehr werden gestaltet, nicht nebenbei implementiert). Die Roadmap bleibt pausiert (D25); jede Umsetzung braucht einen gesonderten Auftrag.

## 1. Visuelle Leitidee
**„Die Kleinstadt von oben – wie ein liebevoll gepixelter Stadtplan.“**
Zahlenheim wirkt wie eine bayerische Kleinstadt an einem sonnigen Vormittag, von oben gesehen. Die senkrechte Draufsicht, das Straßenraster, die von oben gesehenen Fahrzeuge und die Dachlandschaft prägen das Bild (GR-01); moderne, minimalistische 16-Bit-Pixel-Art sorgt für Ruhe, freundliche Farben und klare Lesbarkeit. Die Welt lädt zum Erkunden ein und tritt vollständig zurück, sobald Mathematik im Mittelpunkt steht.

## 2. Verbindliche Gestaltungsprinzipien
1. **Lesbarkeit vor Detail:** Jedes spielrelevante Objekt ist beim festen Zoom auf dem iPad in unter einer Sekunde erkennbar (Z54).
2. **Ein Raster, ein Maßstab (GR-02, Ausgangswerte):** 1 Grafikpixel = 1 Weltpixel; Kacheln 16 × 16 px. Keine Mischauflösungen, keine Subpixel, keine weichgezeichneten Kanten, keine skalierten Einzelassets.
3. **Hierarchie über Kontrast:** Boden ruhig und kontrastarm → Gebäude mittlere Kontraststufe → Figuren, Fahrzeuge und Interaktionsobjekte höchster Kontrast mit Kontur.
4. **Begrenzte Palette (GR-05):** gemeinsame Grundpalette mit 32–48 Farben, je Stadtviertel eine Leitfarbfamilie (Z55). Akzentfarben sind gezielt eingesetzt, auch in der Spielwelt zulässig (GR-10), aber sparsam: Sie markieren Wichtiges und verlieren sonst ihre Wirkung.
5. **Farbe nie einziges Signal:** zusätzlich Form, Symbol oder Beschriftung.
6. **Feste Lichtrichtung:** konstante Tagesbeleuchtung (Z58); einheitlicher, fest gezeichneter Schlagschatten nach Südosten; keine dynamischen Schatten.
7. **Bausteinprinzip:** Gewöhnliches aus wiederverwendbaren Modulen, Besonderes individuell und detaillierter (Z32, Z33, N94, GR-09).
8. **Eigenständige Identität (GR-01):** Keine aus anderen Spielen übernommenen Grafiken, Karten, Fahrzeugdesigns, Logos, Schriften oder Audioinhalte (Z53).
9. **Nachvollziehbare Herkunft (GR-06):** Jedes Asset steht mit Herkunft, Werkzeug, Bearbeitung, Lizenz und Freigabe im Assetregister.
10. **Grafik ändert keine Mechanik (GR-12):** Keine unbeabsichtigten Änderungen an Kollisionsgeometrie, Collidern, Kanälen, Bewegungs- oder Fahrzeugparametern. Grafiken passen sich der Geometrie an, nicht umgekehrt.

## 3. Weltgrafik, Straßen, Gebäude, Grünflächen, Sehenswürdigkeiten

### 3.1 Weltgrafik allgemein
- Senkrechte Draufsicht, keine Drehung (Z51, Z52); **fester Zoom der Spielwelt** mit mitlaufender Kamera (GR-13). Sichtbare Welthöhe vorerst **360 Weltpixel** (GR-03).
- Böden aus kachelbaren 16-px-Texturen mit höchstens zwei bis drei Tonwerten je Material; drei bis vier Kachelvarianten gegen sichtbare Wiederholung.
- Kartengrenzen als natürliche Grenzen und sichtbare Sperren (Wald, Fluss, Bahndamm, Baustellenzäune; ZD-05), keine unsichtbaren Wände ohne grafische Begründung.

### 3.2 Straßen
- Asphalt mittleres, leicht warmes Grau; Markierungen gebrochen weiß, Mittellinien gestrichelt; Zebrastreifen und Haltelinien auf dem 16-px-Raster.
- Straßenklassen unterscheiden sich durch Breite **und** Belag: Hauptring 96 px Asphalt, Gewerbe 80 px, Quartier und Altstadtgassen 64 px (auch befahrbare Altstadtgassen einschließlich Westgasse: Asphalt, GR-29 vom 13.12.2026; *historisch: Pflaster*), Fußgängergassen und Feldwege 48 px (Kleinpflaster bzw. Kies) – Breiten wie im Kartenvalidator, unverändert.
- Gehwege heller als die Fahrbahn, Bordstein als 1-px-Kante.
- Ampeln in Draufsicht: Mast mit drei Lichtpunkten, Richtung ablesbar. Poller 8 × 8 px, kontrastreich (F2).

### 3.3 Gebäude
- Gebäude in Schrägansicht wie bei Handheld-Rollenspielen (TG-E2, ersetzt die reine Dachaufsicht): Dach oben, vorn (Süden) eine sichtbare Fassade innerhalb des Grundrisses (16–30 px), gestaltet nach Gebäudeart einer bayerischen Kleinstadt (Putz mit Fensterläden und Geranien, Schaufenster, Rundbogenfenster, Hallenblech mit Rolltoren, Holzschalung, Bauernhaus mit Holzbalkon). Kamera bleibt senkrecht (Z51), keine Parallaxe (Z57); Tiefe zusätzlich über Schlagschatten und helle Firstkante.
- Dachformen Sattel, Walm, Pult, Flach, Zelt (vorhandene Module, ZD-10); gewöhnliche Gebäude mit höchstens drei Dachdetails (Schornstein, Dachfenster, Solarfläche, Lüfter).
- **Besondere Gebäude** (Rathaus, Kirche, Schule, Bibliothek, Bäckerei, Eisdiele, Supermarkt, Baumarkt, Autowerkstatt, Vereinsheim, Freibad, Sporthalle, Bauernhof u. a.) dürfen deutlich detaillierter gestaltet werden (GR-09), solange Silhouette und Lesbarkeit beim festen Zoom erhalten bleiben.
- **Reale Vorlagen (GR-08, GR-15):** Reale Gebäude, Orte und Sehenswürdigkeiten, insbesondere aus Augsburg, dürfen als gestalterische Vorlage dienen; reale Schulgebäude als stilisierte architektonische Vorlage, ohne interne Raumpläne und ohne sicherheitsrelevante Details. Zahlenheim bleibt als Stadt fiktiv (Z01 unverändert); Vorlagen werden in den Zahlenheim-Stil übertragen und vereinfacht. Keine Marken, Logos, Werbeschriften oder Firmennamen realer Betriebe.
- Visuelle Identität der Viertel (Z30, Z55):

| Stadtviertel | Leitfarbfamilie | Typische Merkmale |
|---|---|---|
| Altstadt und Marktplatz | Ziegelrot, Sandstein | kleinteilige Dächer, Kopfsteinpflaster auf Plätzen und Fußgängergassen, Asphalt in befahrbaren Gassen, Markisen |
| Schul- und Wohnviertel | helle Putztöne, Schiefergrau | Gärten, Hecken, Einfahrten |
| Gewerbegebiet | kühles Blechgrau, Graublau | große Flachdächer, Parkplätze, Container |
| Freizeit- und Sportbereich | sattes Rasengrün, Beckenblau | Spielfeldlinien, Tribünenkanten |
| Grüner Ortsrand | Ocker, Feldgelb, Waldgrün | Feldstreifen, Feldwege, Weiher |

- Beschriftungen nur an ausgewählten Gebäuden (Z31) auf Schildflächen in lesbarer Schrift.

### 3.4 Grünflächen und Wasser
- Rasen mit ruhiger Grundtextur; Bäume als runde Krone mit Lichtkante und Schatten, zwei bis drei Größen, zwei Arten (Laub, Nadel); Hecken als Kachelband.
- Wasser flächig blau mit hellem Uferrand; Wald als dichte, dunklere Kronenfläche mit aufgelockerter Kante.

### 3.5 Sehenswürdigkeiten und besondere Orte
- Individuelle Grafik mit eigener Silhouette, die auch in der Minimap wiedererkennbar ist.
- Besondere Orte und Entdeckungsorte heben sich durch Form und gezielte Akzentfarbe ab (GR-10), nicht durch Dauerleuchten oder Pulsieren. Marker sind eigener Auftrag (G7).

## 4. Figuren, Fahrzeuge, Lehrkraftporträts

### 4.1 Figuren in der Welt
- Größe **16 × 24 px** (Ausgangswert, GR-02); in Draufsicht Kopf, Schultern, Arme. Die Kollisionsgröße der Spielfigur (Kreis, Radius 8) bleibt unverändert (GR-12).
- 1-px-Kontur in abgedunkeltem Eigenton (kein reines Schwarz), kleiner Bodenschatten.
- Spielfigur mit fester, kräftiger Kleidungsfarbe, die keine andere Figur trägt.
- Lehrkräfte: individuelle Silhouette und Kennzeichen (vgl. ZD-20), bei Weltgröße erkennbar; etwas kontrastreicher als Fußgänger.
- Fußgänger (Zielkonzept Z24): Baukasten aus Körper, Kleidungsfarbe und Frisur, geringere Sättigung.
- **Laufrichtungen (GR-11):** vier Richtungen als Ausgangspunkt; acht Richtungen in GRAFIK-02 als Vergleich erproben.

### 4.2 Fahrzeuge
- Draufsicht mit klarer Front-Heck-Lesbarkeit (helle Frontscheibe, dunklere Heckscheibe, 1–2-px-Scheinwerfer und Rückleuchten).
- Die vier Typen (Z12) unterscheiden sich über den Umriss: Kleinwagen kurz und rund, Sportwagen flach und lang, Transporter kastenförmig, Traktor mit großen Hinterrädern und offener Kabine.
- Grundmaß ist das vorhandene Fahrzeug **44 × 22 px**; die Grafik folgt den Fahrzeugparametern, nicht umgekehrt (GR-12). Abweichende Maße weiterer Typen erst mit deren Beauftragung.
- **Drehung (GR-04, Erprobung):** 32 vorgerenderte Richtungen (11,25°-Schritte) statt freier Rotation des Sprites; Physik und Fahrtrichtung bleiben kontinuierlich.
- Verkehrsfahrzeuge (Zielkonzept) in gedämpften Farben; nutzbare abgestellte Fahrzeuge werden über die Aktionstaste erkennbar, nicht über Dauerleuchten.

### 4.3 Lehrkraftporträts
- **128 × 128 px** (Ausgangswert, GR-02); Brustbild frontal oder leicht gedreht; 16–24 Farben aus der Grundpalette; ruhiger Hintergrund in der Leitfarbe des Standortviertels.
- Detaillierter als die Weltfigur, aber mit deren Silhouette, Farben und Kennzeichen.
- Skurril-freundlicher Ausdruck (N97); ein neutraler Grundausdruck, weitere Ausdrücke optional und später.
- **Lehrkräfte bleiben vollständig fiktiv (GR-08, N05):** keine realen Personen als Vorlage, keine Fotos zum Nachzeichnen, keine Ähnlichkeit mit realen Lehrkräften; das gilt ausdrücklich auch für KI-gestützte Erstellung (keine Fotos realer Personen als Eingabe).
- Unentdeckte Lehrkräfte im Abenteuerbuch als neutrale Silhouette (N78).

## 5. Animationen und UI

### 5.1 Animationen (funktional; Z56, N98)
| Objekt | Umfang |
|---|---|
| Spielfigur, Fußgänger | Laufzyklus 4 Bilder je Richtung, Idle 2 Bilder |
| Lehrkräfte | Idle 2–4 Bilder, deterministisch (wie ZH-22) |
| Fahrzeuge | keine Bildanimation, Drehung über 32 Richtungen; Bremslicht als Zustand |
| Ampeln | harter Phasenwechsel ohne Überblendung |
| Wasser, Brunnen | Glitzern mit 2–3 Bildern, langsam |
| Vegetation | einzelne Baumkronen mit 2 Bildern, selten und zeitversetzt |

- Sprite-Animationen mit 6–8 Bildern pro Sekunde; Bewegung unverändert im festen Simulationsschritt.
- Rückmeldungseffekte kurz und ruhig (z. B. einmaliges Aufblinken beim Entdecken).
- Bei pausierter Welt (Aufgabe, Dialog, Menü) stehen alle Weltanimationen still.

### 5.2 UI (iPad, Querformat)
- HUD-Anordnung (HUD-1 bis HUD-5): Joystick unten links (Touch: schwebend), Aktionstasten rechts unten (Touch: Daumenbogen mit Symbolen, am Rechner Spalte E, P, L), Minimap mit Symbolknöpfen Menü und Buch oben rechts, Statusblock mit Ortsteil, Rang und XP sowie Auftragsleiste oben links, Tacho unten mittig während der Fahrt; Touchflächen mindestens 44 CSS-Pixel; Safe Areas.
- Pixel-Rahmen (einheitliche Rahmengrafik, 2-px-Kontur) auf halbtransparentem dunklem Grund.
- **Schrift (GR-07):** Pixelschrift nur für Titel und kurze Überschriften. Fließtext, Dialoge, Bedienbeschriftungen und Mathematik in klar lesbarer Schrift; Formeln mit KaTeX, nie in Pixelschrift.
- Aufgabenoverlay bewusst ruhig: neutrale Fläche, keine Weltfarben, keine Animation außer Rückmeldung; Pixeloptik höchstens am Rahmen.
- Akzentfarben: Gold für „Interaktion möglich“ (wie bisher), je eine reservierte Farbe für Fokus und Hinweis; Kontrast nach WCAG AA.
- **Zoom (GR-13):** Die Spielwelt hat einen festen Zoom; die Zoomfunktion in Lesekontexten (Menü, Charakterdialog, Aufgabenoverlay; ZD-38, ZD-41) bleibt erhalten.

## 6. Technische Leitplanken für die Erprobung
Keine Umsetzung in GRAFIK-01; Grundlage für einen späteren Auftrag.
- **Ganzzahlige Skalierung (GR-03, Erprobung):** pixelgenaue Darstellung (kein Antialiasing, Nearest-Neighbor, ganzzahlige Gerätepixel-Faktoren) auf Schüler-iPads erproben; die sichtbare Welthöhe von 360 Weltpixeln bleibt dabei vorerst bestehen. Zu messen: Pixeltreue, Randbalken oder Beschnitt, Bildrate, Speicher.
- **Fahrzeugrichtungen (GR-04):** 32 vorgerenderte Richtungen; Speicher- und Ladeaufwand messen.
- **Laufrichtungen (GR-11):** 4 gegen 8 Richtungen vergleichen (Lesbarkeit, Aufwand).
- **Kollisionsneutralität (GR-12):** Jede Grafikumstellung wird mit den bestehenden Abnahmetests (Collider-Zahlen, Ausfahrten, Wendeflächen, Erreichbarkeit, Rammtests) als unverändert nachgewiesen.
- **Vektorgrafik (GR-14):** Die vorläufigen Vektorfiguren (G8) und programmgesteuerten Muster (ZD-09) sind Platzhalter, nicht der angestrebte Endstil.

## 7. Asset-Erstellung und Herkunft (GR-06)
- Hybride Erstellung erlaubt: KI-gestützt, manuell, prozedural. Maßgeblich ist das Ergebnis: einheitlicher Stil nach diesem Dokument, Raster und Palette eingehalten, manuell nachbearbeitet.
- Assetregister (neu anzulegen mit dem ersten Asset) je Asset: Datei, Erstellungsart, Werkzeug und Version, Nutzungsbedingungen des Werkzeugs, Vorlagen (z. B. reales Gebäude nach GR-08), Bearbeitung, Lizenz, Freigabe durch den Game Director.
- Keine Assets unbekannter Herkunft, keine Fremd-Assets ohne Lizenz, keine Assets aus anderen Spielen (Z53).

## 8. Was bewusst nicht gemacht wird
- Keine aus anderen Spielen übernommenen Grafiken, Karten, Fahrzeugdesigns, Logos, Schriften oder Audioinhalte.
- Keine Isometrie, keine Kameradrehung, keine perspektivischen Gebäudewände, keine Parallaxe.
- Kein Zoom der Spielwelt, keine dynamische Kamera, kein Kamerawackeln (Lesekontexte ausgenommen, GR-13).
- Kein Tag-Nacht-Wechsel, kein Wetter, keine dynamischen Lichter oder Schatten (Z58, Z59).
- Keine Partikel, kein Bloom, keine Unschärfe, keine Bildschirmblitze, keine Dauerleucht- oder Pulsiereffekte.
- Keine Gewalt- oder Unfalldarstellung: keine Schäden, kein Rauch, keine Polizei (N18, Z20, Z21).
- Kein Antialiasing auf Pixelgrafik, keine gemischten Pixelgrößen.
- Keine kindliche Comic-Optik (N97), kein Hochglanz-Retro.
- Keine Werbung, keine realen Marken; keine realen Personen als Vorlage für Figuren oder Porträts.
- Keine Mechanik durch die Hintertür und keine unbeabsichtigte Änderung an Kollision oder Spielmechanik (GR-12).
- Vektorgrafik nicht als Endstil (GR-14).

## 9. GRAFIK-02 – Styleframes
> **Stand 12.12.2026 (GR-17):** Der Game Director hat **Variante C (Hybrid)** als visuelles Zielbild freigegeben. Styleframe C ist die visuelle Referenz, keine maßstabsgetreue Produktionsvorlage (GR-18); Ablage unter `docs/zahlenheim/grafik-02/` – seit 13.12.2026 abgelegt (`styleframe-c.png`), Palette abgeglichen (`docs/grafik/ASSET_PRODUCTION.md` 1.0, 1.1). Der zunächst offene Punkt zum Belag ist entschieden: Befahrbare Altstadtgassen erhalten Asphalt wie im Styleframe (GR-29, 13.12.2026). Der folgende Text beschreibt die Vorbereitung (historisch).
**Ziel:** Drei Styleframes **desselben** Kartenausschnitts als Entscheidungsgrundlage für den endgültigen Stil und die Palette (GR-05). Keine Implementierung, keine Änderung am Code. Beginn nur nach gesondertem Auftrag des Game Directors.

### 9.1 Gemeinsamer Kartenausschnitt
- **Ausschnitt:** Altstadt, westlicher Marktplatz mit Bäckerei, Eisdiele, Westgasse und Rathaus-Südkante.
- **Weltkoordinaten (aus `src/world/maps/zahlenheim/`, Stand `main` @ `c4a714c`):** x 2280–2800, y 1720–2080 (520 × 360 Weltpixel = sichtbare Welthöhe 360 px im iPad-Querformat).
- **Inhalt laut Kartendaten:** Bäckerei (Grundstück 2384/1760, 176 × 144) und Eisdiele (2384/1952, 176 × 160), Bäckergasse (Fußgängergasse, y 1928), Westgasse (64 px, befahrbar, mit Versatz bei y 1792) mit zwei abgestellten Fahrzeugen (Parkplätze 2340/1860 und 2340/1930), Rathaus-Westflügel (Südkante), Marktplatz (ab x 2560) mit Marktständen und Brunnen, Frau Bruchmann (2590/1832), Herr Winkel (2720/1872), Spielerstart (2720/2040).
- **Bezugsbild Ist-Stand:** `docs/zahlenheim/zh22-ingame-marktplatz.png`, `paket3-01-markt-start.png`, `paket3-03-baeckerei-eisdiele.png`.
- Geometrie, Gebäudegrundrisse, Positionen und Fahrzeugmaße sind **fest** und für alle drei Varianten identisch (GR-12).

### 9.2 Varianten
| Variante | Charakter | Merkmale |
|---|---|---|
| **A – Klassisch** | klassische Draufsicht mit kräftigen Kontrasten (GR-01) | dichtere, etwas dunklere und gesättigtere Texturen, kräftige Schlagschatten, stärker strukturierter Asphalt, kompaktere Figuren, deutliche Konturen |
| **B – Modernes 16-Bit** | ruhig, hell, minimalistisch | flächigere Texturen, helle freundliche Palette, weiche Farbabstufungen innerhalb des Pixelrasters, reduzierte Details, viel Weißraum auf Plätzen |
| **C – Hybrid** | Mittelweg | Dachlandschaft und Straßenwirkung mit der Palette und Klarheit von B; besondere Gebäude detailliert (GR-09), gewöhnliche reduziert |

Alle drei Varianten halten die verbindlichen Prinzipien (Abschnitte 2 und 8) ein; sie unterscheiden sich nur in Textur, Tonwert, Sättigung, Schatten und Detailgrad.

### 9.3 Lieferumfang je Variante
1. Styleframe des Ausschnitts in iPad-Querformat (Spielwelt plus HUD: Joystick, Aktionstasten, Minimap, Menü, Statuszeile).
2. Beistellblatt: Spielfigur (4 Richtungen, eine Variante zusätzlich 8 Richtungen zum Vergleich, GR-11), Kleinwagen in 4 der 32 Richtungen (0°, 11,25°, 45°, 90°), Ampel, zwei Fußgänger, Baum, Marktstand.
3. Porträt von Herrn Winkel (128 × 128 px) und Ausschnitt eines Dialogfensters mit Pixelschrift-Titel und lesbarem Fließtext (GR-07).
4. Ausschnitt des Aufgabenoverlays mit einer KaTeX-Formel im neuen Rahmen (Lesbarkeitsnachweis).
5. Palette der Variante (32–48 Farben, GR-05) mit Rollen.
6. Assetregister-Einträge (Herkunft je Element, GR-06).

Ausgabe in nativer Auflösung (1 Grafikpixel = 1 Weltpixel) und ganzzahlig vergrößert für die Betrachtung; Ablage unter `docs/zahlenheim/grafik-02/` (bei Beauftragung anzulegen).

### 9.4 Bewertungskriterien (Entscheidung durch den Game Director)
- Erkennbarkeit von Spielfigur, Lehrkräften, Fahrzeugen und Interaktionsobjekten beim festen Zoom
- Viertelidentität der Altstadt und Wirkung der besonderen Gebäude
- Retro-Flair bei eigenständiger Identität
- Ruhe: lenkt die Welt von der Mathematik ab?
- Lesbarkeit von UI, Dialog und Formel; Kontrast
- voraussichtlicher Erstellungsaufwand und Wiederverwendbarkeit der Bausteine
- Sichtprüfung auf einem physischen iPad (Bilddateien in Originalgröße)

### 9.5 Offene Punkte für GRAFIK-02
- *Entschieden (GR-16):* hybride Erstellung mit Bildgenerierung und manueller sowie skriptgestützter Nachbearbeitung; konkrete Werkzeuge: AP-E02, AP-E03.
- Ob reale Augsburger Vorlagen bereits in den Styleframes verwendet werden sollen (GR-08 erlaubt es; Ausschnitt ist die fiktive Altstadt).
- Ergebnis: Auswahl einer Variante oder Mischung, endgültige Palette, Bestätigung oder Anpassung der Ausgangswerte (GR-02).
