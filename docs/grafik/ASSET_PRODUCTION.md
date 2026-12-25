# Asset-Produktion Zahlenheim (GRAFIK-03, GRAFIK-03.1)

**Stand:** 13.12.2026 · **Status:** vom Game Director freigegeben (GRAFIK-03.1, Entscheidungen AP-E01 bis AP-E10, Abschnitt 7; ergänzt durch GRAFIK-03.2 und GRAFIK-04.1 vom 13.12.2026); **Palette v2 (45 Farben) endgültig freigegeben**, Reserve X2–X4 bleibt ungenutzt; befahrbare Altstadtgassen erhalten Asphalt; technisch nicht erprobte Werte bleiben vorläufig · **Umgesetzt:** Referenzassets GRAFIK-04.1; **alle Referenzassets R-01 bis R-08 gestalterisch endgültig freigegeben** (GR-35, GR-38); technischer Stand der Produktionskette: Prüfregeln Abschnitt 12.2/12.3, **Befehle und Produktionsverfahren 12.12 (GR-54: Erzeugung nur in neue Ausgabeordner, manuelle Übernahme)**; Abschnitte 8 bis 11 sowie 12.1, 12.4 und 12.7 bis 12.11 sind historische Stände · **Nicht implementiert:** keine Spielintegration, kein Merge, kein Deployment · **Grundlage:** `docs/grafik/STYLE_GUIDE_ZAHLENHEIM.md` (GR-01 bis GR-17), `DECISIONS.md` · **Game Director:** Stefan Späth

**Ziel:** hochwertige, moderne 16-Bit-Pixel-Art, visuelles Zielbild ist Styleframe-Variante C (Hybrid, GR-17). Das System soll so einfach wie möglich sein: eine Palette, ein Raster, wenige Dateiformate, ein Werkzeugweg, eine Prüfliste.

**Lesart:**
- Ohne Kennzeichen: verbindliche Produktionsregel.
- **[vorläufig]**: technisch noch nicht erprobt; gilt als Ausgangswert und wird in der Erprobung (Abschnitte 3.5–3.7, GRAFIK-05) bestätigt oder angepasst.
- **[AP-E..]**: Entscheidung des Game Directors vom 12.12.2026 (Abschnitt 7).

**Verbindliche Grenzen (unverändert):** Kartengeometrie, Kollisionsflächen und Spielmechanik bleiben unverändert (GR-12). Keine neuen Spielsysteme. Keine Änderung am Zoomverhalten der Lesekontexte (GR-13). Keine übernommenen Assets aus anderen Spielen (GR-01). Keine unnötige technische Komplexität. Die Mathematik bleibt im Vordergrund.

**Arbeitsteilung:** Der Game Director entscheidet und gibt gestalterisch frei; er übernimmt **keine manuelle Pixelarbeit**. Bildgenerierung (ChatGPT), Rasterung, Palettierung, Nachbearbeitung, Prüfung und Registerpflege leisten Agenten und Skripte (Abschnitt 4).

---

## 1. Grafische Standards

### 1.0 Visuelle Referenz: Styleframe C
- Styleframe C (Variante Hybrid, GR-17) ist die **visuelle Referenz** für Stimmung, Farbcharakter, Kontrast und Detailgrad. Er ist **keine maßstabsgetreue Produktionsvorlage**: Maße, Raster, Geometrie und Positionen kommen ausschließlich aus der Karte und aus diesem Dokument.
- Ablage: `docs/zahlenheim/grafik-02/styleframe-c.png` mit Registereintrag (Herkunft, Werkzeug, Nutzungsrechte nach 4.4).
- **Herkunft (GR-30, 13.12.2026):** ChatGPT-Bildgenerierung (OpenAI), 12.12.2026, bestehende Zahlenheim-Kartenansichten als Referenz, anschließend WebP-zu-PNG-Konvertierung. Gestalterischer Auftrag: Styleframe Variante C (Hybrid) des westlichen Marktplatzes in senkrechter Draufsicht, moderne 16-Bit-Pixel-Art mit optischer Anlehnung an GTA 1/2. Der Originalprompt ist nicht überliefert und wird nicht rekonstruiert. Nutzungsbedingungen: Assetregister (`docs/assets/asset-register.csv`, Zeile `styleframe-c`).
- *Historisch (12.12.2026):* Die Datei lag in der Arbeitssitzung von GRAFIK-03.1 nicht vor.
- **Stand 13.12.2026 (GRAFIK-03.2):** abgelegt als `docs/zahlenheim/grafik-02/styleframe-c.png` (1507 × 1044 px, SHA-256 `efb53797…7476`). Die Datei ging in der Arbeitssitzung als **WebP** ein (342 642 Byte, SHA-256 `c5a51278…3d04`), vermutlich durch die Übertragung umgewandelt, und wurde verlustfrei nach PNG überführt; sie ist daher nicht bytegleich mit dem Original-PNG des Game Directors. Für die Referenz genügt das; das Original kann bei Bedarf ersetzt werden.
- **Bildbeobachtungen** (für Abschnitt 1 und GRAFIK-04.1):
  - Licht von oben links, Schlagschatten nach rechts unten; dunkle, fast schwarze Konturen; Dachziegel als Kachelreihen mit hellen Grat- und Firstlinien – bestätigt 1.4 und 1.6.
  - Walmdächer mit Gauben und Schornsteinen; die Karte gibt für Bäckerei und Eisdiele jedoch **Satteldächer** vor – maßgeblich bleibt die Karte (GR-12), der Styleframe ist keine Produktionsvorlage.
  - Die Westgasse erscheint im Styleframe als **Asphaltstraße mit Mittellinie**. **Entschieden (13.12.2026, GR-29):** Befahrbare Altstadtgassen einschließlich der Westgasse erhalten Asphalt; Pflaster bleibt Marktplatz, Fußgängergassen und Kirchplatz vorbehalten.
  - Bäume in Pflanzkübeln und Blumenbeete am Straßenrand sind im Ausschnitt laut Karte nicht vorhanden; sie werden nicht ergänzt (keine Kartenänderung).
  - Der Styleframe ist weich skaliert (kein ganzzahliges Pixelraster) – Bestätigung, dass er nur als Stilreferenz dient.


### 1.1 Grundpalette v2 [AP-E01: endgültig freigegeben am 13.12.2026, GR-27]
**45 Farben** in neun Rampen (Ziegel jetzt fünfstufig), **drei Plätze Reserve** (X2–X4; Obergrenze 48, GR-05). Die Reserve bleibt **ungenutzt** (GR-28); eine Belegung braucht eine neue Entscheidung des Game Directors. Die Spalte „v1“ ist historisch. Rampen laufen von dunkel nach hell. Jede Grafik verwendet **ausschließlich** diese Farben; einzige Ausnahme ist die Schattenebene (1.4).

**Bildabgleich mit Styleframe C (13.12.2026):** Je Bildbereich (Dächer, Asphalt, Markierung, Gehweg, Gassen, Platz, Rasen, Bäume, Wasser, Brunnenrand, Markisen, Fahrzeuge, Blumen, Poller, Fenster) wurden die fünf häufigsten Farben per Median-Cut-Quantisierung (Pillow) ermittelt und mit der Palette v1 verglichen. Wesentliche Befunde:
- **Ziegel** (Vorgabe „kräftiger“): Der Styleframe zeigt ein kräftiges Rot-Orange mit heller Grat- und Firstlinie; die Rampe ist fünfstufig, R5 ist neu (bisher Reserve X1).
- **Asphalt** ist deutlich dunkler und leicht bläulich; N3/N4 sind abgesenkt.
- **Pflaster und Gehweg** sind rosa-graubraun statt gelblich-sandfarben; die Rampe S1–S4 ist neu gesetzt.
- **Grün** ist kräftiger und gelbgrüner; **Wasser** türkisblauer.
- **Cremeweiß** statt neutralem Weiß für Markierungen und Markisenstreifen (N7, N8).
- **Akzentblau** (Markise, Auto) ersetzt Türkis (A4); Gelb (A1) und Rot (A2) an die Markisen angepasst.
- Konturen im Styleframe nahezu schwarz → N0 dunkler.
- Nicht messbar bzw. im Styleframe nicht vorhanden: Hauttöne, Schiefer/Blech, Signalgrün, Rosa – unverändert übernommen.

Die Messwerte stammen aus einer verlustbehaftet übertragenen Fassung (siehe 1.0); die Palette ist eine **stilisierte Reduktion**, keine Farbkopie. Vorschau aller Farben: `docs/zahlenheim/grafik-02/palette-v2-vorschau.png`. Gegenprobe: `docs/zahlenheim/grafik-02/palette-v2-abgleich.png` zeigt links den Styleframe, rechts denselben Styleframe ohne Dithering auf die Palette v2 reduziert; Farbcharakter, Ziegel, Asphalt, Pflaster, Grün, Wasser und Markisen bleiben erhalten.

| ID | HEX v2 | v1 | Befund im Styleframe C | Rolle |
|---|---|---|---|---|
| N0 | `#16141B` | `#1C1A22` | Konturen im Styleframe nahezu schwarz (#100908, #070609) | Kontur Figuren, Fahrzeuge, Dächer; tiefster Schatten; Schattenfarbe (1.4) |
| N1 | `#2E2C36` | `#2E2C36` | bestätigt (Fenster, Wasserschatten #2D3F4E) | Schattenkern, dunkle Fenster, Reifen |
| N2 | `#46454C` | `#4A4852` | leicht angepasst (#454348) | dunkle Flächen, Fugen dunkel, Asphaltschatten |
| N3 | `#4E4E58` | `#6B6A70` | Asphalt im Styleframe deutlich dunkler und kühler (#494953–#575761) | Asphalt dunkel, Asphaltfugen |
| N4 | `#5E5E68` | `#85848A` | Asphalt #5E5E68–#64646E | Asphalt |
| N5 | `#A69E99` | `#A3A2A3` | Poller und Beton warmgrau (#A79E99) | Bordstein, Poller, Beton |
| N6 | `#C9C1BA` | `#C4C1BA` | Pollerlicht #C5BEB8 | Beton hell, Blechdach hell |
| N7 | `#F0E1C7` | `#E4E0D6` | Markierung und Markisenstreifen cremeweiß (#EFE0C6, #F9EBC8) | Fahrbahnmarkierung, Markisenweiß, helle Kanten |
| N8 | `#FBF3DE` | `#FBF8F0` | wärmer (#F7EAD3, #F5E3C4) | Glanzlicht, Spitzlicht |
| S1 | `#6E6461` | `#8C7A62` | Pflaster im Styleframe rosa-graubraun statt gelblich (Fugen #6D6360, #87756D) | Pflasterfuge, Stein dunkel |
| S2 | `#8F7D75` | `#B09C7E` | #8E8077, #937E73 | Pflaster Schatten, Brunnenrand dunkel |
| S3 | `#AE9888` | `#CDBB98` | #A59183, #AC998C, #A69187 | Pflaster (Gassen, Kleinpflaster) |
| S4 | `#C8AF9C` | `#E6D7B4` | #C0A796, #CAB19D, #BBA394 | Pflaster hell (Marktplatz, Gehweg), Brunnenrand |
| R1 | `#5A221B` | `#6A2418` (vorl.) | #5F231B, #51211C | Ziegel Kontur, Fugen, Firstschatten |
| R2 | `#9A3324` | `#9C3A22` (vorl.) | #A53623, #872D1F | Ziegel Schattenseite |
| R3 | `#BE4329` | `#C4522E` (vorl.) | #B7452C, #BC3F27, #C74A2E | Ziegel |
| R4 | `#EA6634` | `#E27A4E` (vorl.) | kräftiges Orange #EC6634 | Ziegel Lichtseite |
| R5 | `#EE8A55` | neu (Reserve X1) | Grat- und Firstlichter #E48354, #E77948 | Ziegel First- und Gratkante, Spitzlicht |
| B1 | `#3A4250` | `#3A4250` | im Styleframe nicht vorhanden, unverändert | Schiefer dunkel, Blech Kontur |
| B2 | `#556070` | `#556070` | unverändert | Schiefer, Blech |
| B3 | `#75828F` | `#75828F` | unverändert | Schiefer hell, Blech Licht |
| G1 | `#16301F` | `#24402E` | Laub dunkler und kräftiger (#14291D) | Laub Schatten, Wald |
| G2 | `#2A5A28` | `#3B6A3C` | #245225 | Laub, Hecke |
| G3 | `#4F8A2A` | `#5E9148` | #52852A, Markise grün #519D32 | Laub Licht, Rasen, grüne Markise |
| G4 | `#78A030` | `#8DBA5E` | Rasen gelbgrün (#65901F, #739C20, #87A53F) | Rasen hell |
| G5 | `#BCCB3A` | `#C2DC8A` | Spitzlicht #BECC1D | Laub Spitzlicht |
| W1 | `#1D4F78` | `#1F4E79` | bestätigt | Wasser tief |
| W2 | `#1F7AA8` | `#3A7FB8` | #1E76A4, #207FAA | Wasser |
| W3 | `#3BBFD6` | `#6FB3E0` | türkisblau #3AC0D6, Autoglas #78C6D3 | Wasser hell, Glas |
| W4 | `#C9EDF0` | `#BFE6F7` | Glitzern, Fensterlicht #D5E6DD | Glitzern, Glanz auf Glas |
| E1 | `#4E3524` | `#4E3524` | Holz dunkel #5A231C/#100908 (Konturen über N0) | Holz dunkel, Erde dunkel |
| E2 | `#7A5434` | `#7A5434` | bestätigt (Blumenbeet #73502A) | Holz, Erde |
| E3 | `#A87C4E` | `#A87C4E` | unverändert | Holz hell, Kies |
| E4 | `#D4AE6E` | `#D4AE6E` | unverändert | Ocker, Feld, Stroh |
| H1 | `#5C3A26` | `#5C3A26` | im Styleframe nicht eindeutig messbar (Figuren zu klein); unverändert | Hautton 1 |
| H2 | `#8D5A3B` | `#8D5A3B` | unverändert | Hautton 2 |
| H3 | `#C68B62` | `#C68B62` | unverändert | Hautton 3 |
| H4 | `#EBC09B` | `#EBC09B` | unverändert | Hautton 4 |
| A1 | `#F8B425` | `#F2C14E` | gelbe Markise kräftiger (#FAAE19) | Akzent Gold: „Interaktion möglich“, Ampel gelb, gelbe Markise |
| A2 | `#DC3132` | `#D9433B` | rote Markise #DC3132, Blumen #B1332A | Akzent Signalrot: Ampel rot, Markisen, Rückleuchten, Blumen |
| A3 | `#3FBF6F` | `#3FBF6F` | im Styleframe nicht vorhanden (grüne Markise über G3); unverändert | Akzent Signalgrün: Ampel grün, Sportlinien |
| A4 | `#3A70C2` | `#2EC4C4` | Akzentblau statt Türkis: Markise und Auto #3875C5, #3A67B1; Türkis entfällt (W3 ähnlich) | Akzent Blau: Fahrzeuge, Markisen, UI-Fokus |
| A5 | `#8E5CC4` | `#8E5CC4` | Kleidung violett im Styleframe vorhanden; bestätigt | Akzent Violett: Kleidung, Entdeckungen |
| A6 | `#F2902A` | `#F08A3C` | vom Ziegel R4 abgesetzt | Akzent Orange: Gewerbe, Warnmarkierung |
| A7 | `#E77FA6` | `#E77FA6` | im Styleframe nicht vorhanden; unverändert | Akzent Rosa: Eisdiele, Blumen |
| X2–X4 | – | – | – | Reserve |

- Palettendateien (seit GRAFIK-04.1): `art/palette/zahlenheim.gpl` (GIMP-/Aseprite-Format) und `art/palette/zahlenheim.png` (45 × 1, 1 Pixel je Farbe); einzige Quelle der Werte für Skripte ist `scripts/assets/lib/palette.mjs`.
- **Kontrast:** UI-Text auf Flächen nach WCAG AA; Akzente A1–A7 sind gegen N1 und S3 deutlich unterscheidbar; Farbe nie einziges Signal.
- **Hauttöne:** H1–H4 gleichrangig für Figuren und Porträts; Verteilung divers, ohne Stereotype.

### 1.2 Viertelspezifische Farbvarianten
Viertel unterscheiden sich durch die **Zuordnung der Rampen**, nicht durch zusätzliche Farben. Farbvarianten entstehen per Rampentausch (Skript, 4.2).

| Viertel | Boden | Dächer | Grün | Akzent (sparsam) |
|---|---|---|---|---|
| Altstadt und Marktplatz | S1–S4 (Plätze, Fußgängergassen), N2–N4 (befahrbare Gassen, Asphalt) | R1–R5 (Hauptmenge), B1–B3 (einzelne Häuser) | G2–G4 | A2, A7 (Markisen) |
| Schul- und Wohnviertel | N5–N7, Gärten G3–G5 | B1–B3 und R2–R4 gemischt | G2–G5 | A4 |
| Gewerbegebiet | N2–N6 | B1–B3, N5–N6 (Blech) | G2–G3 | A6 |
| Freizeit- und Sportbereich | G2–G5, W2–W4 | R2–R4, B2–B3 | G2–G5 | A3 |
| Grüner Ortsrand | E2–E4, G1–G4 | R1–R3, E1–E2 (Holz, Stroh) | G1–G5 | A1 (nur Entdeckungen) |

### 1.3 Pixelraster
- **1 Grafikpixel = 1 Weltpixel** (GR-02). Kein Asset wird im Spiel einzeln skaliert oder gedreht dargestellt; einzige Skalierung ist der einheitliche Kamerazoom (3.5).
- **Kachelraster 16 × 16 px** (GR-02); Gebäude, Grundstücke und Straßenbreiten der Karte liegen bereits auf Vielfachen von 16 und bleiben unverändert.
- Sprites liegen auf ganzen Pixeln; Ankerpunkte sind ganzzahlig (2.x).
- Mindeststrichstärke 1 px; kein Element kleiner als 2 × 2 px, wenn es spielrelevant ist.

### 1.4 Konturen, Licht und Schatten
- **Licht** fällt fest von **Nordwesten** (oben links). Lichtkanten oben und links, Schattenkanten unten und rechts.
- **Kontur:**
  - Figuren, Fahrzeuge, Lehrkräfte, Interaktionsobjekte: geschlossene 1-px-Außenkontur, außen N0 oder die dunkelste Stufe der eigenen Rampe (selektive Kontur); keine Innenkonturen außer zur Formtrennung.
  - Dächer und Gebäude: 1-px-Kante in der dunkelsten Stufe der Dachrampe (z. B. R1); First als helle Kante (R5, seit Palette v2).
  - Böden: keine Konturen.
- **Schlagschatten** nach **Südosten**, hart, ohne Verlauf:
  - Gebäude: Versatz 2 px je Geschoss (1 Geschoss 2 px, 2 Geschosse 4 px, 3 Geschosse 6 px) **[vorläufig]**.
  - Figuren und Fahrzeuge: Silhouette 2 px nach Südosten versetzt (seit GRAFIK-04.1 auch für Figuren statt einer Ellipse 10 × 4 px, damit alle Objekte dieselbe Lichtrichtung zeigen) **[vorläufig]**.
  - Schatten auf Dächern (z. B. Schornstein): innerhalb der Palette durch Abdunkeln der Dachpixel um zwei Rampenstufen, ohne Halbtransparenz.
  - Bäume, Ausstattung: 2–4 px Versatz.
  - **Schattenfarbe:** N0 mit 35 % Deckkraft als eigene Ebene bzw. eigenes Sprite **[AP-E10, zulässig]**; das ist die einzige Halbtransparenz. Mischfarben aus der Schattenebene gelten nicht als Palettenverstoß.
- Keine dynamischen Schatten, kein Licht-Wechsel, keine Glanz- oder Glüheffekte (Z57, Z58).

### 1.5 Materialtexturen und Detailgrad
- Je Material **höchstens drei Tonwerte** in der Fläche plus eine Fugen- oder Kantenfarbe.
- Strukturen ergeben sich aus dem Material (Pflasterfugen, Plattenfugen, Ziegelreihen), nicht aus Zufallsrauschen; Einzelpixel-Rauschen höchstens auf 10 % der Fläche.
- Dithering nur geordnet (Schachbrett 2 × 2) und nur für Übergänge (z. B. Rasenrand), nie flächig.
- Je Bodenmaterial **vier** nahtlos kachelbare Varianten gegen sichtbare Wiederholung. *[vorläufig, GRAFIK-04.1.1]* Für Asphalt, Kleinpflaster und Marktplatzpflaster sind die vier Varianten als **Kachelgruppe** 2 × 2 (32 × 32) ausgeführt: v1 oben links, v2 oben rechts, v3 unten links, v4 unten rechts; Platzierung nach Kachelindex `v = 1 + (kx mod 2) + 2 · (ky mod 2)`. Nahtlos ist nur der Verbund, nicht jede Einzelkachel; das Prüfskript prüft deshalb die zusammengesetzte Gruppe. Bestätigung durch den Game Director ausstehend (Abschnitt 9).
- **Detailgrad:**
  - Böden ruhig
  - gewöhnliche Dächer höchstens drei Details (Schornstein, Gaube, Lüfter, Solarfläche)
  - besondere Gebäude ausdrücklich detaillierter (GR-09), Silhouette bleibt eindeutig
  - Figuren und Fahrzeuge mit dem höchsten Kontrast

### 1.6 Perspektive
- **Senkrechte 90°-Draufsicht** (Z51): Gebäude erscheinen ausschließlich als Dachaufsicht; **keine sichtbaren Fassaden**, keine Wandflächen, keine perspektivische Verkürzung, keine Parallaxe.
- Höhe wird nur über Schlagschatten, First- und Kantenlicht vermittelt.
- Ausnahmen gibt es nicht. Auch Türme (Kirche, Rathaus) werden von oben gezeigt: Turmdach mit Schatten.
- **Der klassische Draufsicht-Eindruck (GR-01)** entsteht über Dachlandschaft, Straßenraster, Fahrzeuge von oben, harte Schatten und klare Konturen, nicht über übernommene Formen.

---

## 2. Asset-Kategorien
Koordinaten von Ankerpunkten: Ursprung oben links im Rahmen, x nach rechts, y nach unten, Angabe in Pixeln. „Rahmen“ = Bildgröße eines Einzelbilds einschließlich Schatten.

### 2.1 Straßen, Gehwege, Pflaster, Grünflächen (Bodenkacheln)
| Element | Maß | Varianten | Anker | Regeln |
|---|---|---|---|---|
| Flächenkachel je Material | 16 × 16 | 4 nahtlos | (0, 0) | ruhig, max. 3 Tonwerte + Fuge |
| Kantensatz je Übergang (z. B. Bordstein, Rasenkante) | 16 × 16 | 4 Kanten, 4 Außenecken, 4 Innenecken (12) | (0, 0) | nur dort, wo Materialien sichtbar abgesetzt werden |
| Markierungen (Mittellinie, Haltelinie, Zebrastreifen, Parkbucht) | 16 × 16, transparent | je 1–3 | (0, 0) | als Auflage über Asphalt, N7 |
| Pollertor-Poller | 8 × 8 | 1 | (0, 0) | Lage durch Karte vorgegeben (F2) |

**Materialien insgesamt (Zielumfang Zahlenheim, nicht für GRAFIK-04):** Asphalt, Altstadtpflaster, Marktpflaster, Kleinpflaster, Gehwegplatten, Kies, Schotter, Rasen, Park, Acker, Wald, Wasser, Hof, Sportrasen, Beckenrand, Gleise. Straßenbreiten (haupt 96, gewerbe 80, quartier/altstadt 64, fussgaenger/feldweg 48, Gehweg 16) sind Vielfache von 16 und bleiben unverändert.

### 2.2 Dächer und modulare Gebäude
Gewöhnliche Gebäude werden aus **Dachkacheln** auf dem 16-px-Raster zusammengesetzt; der Grundriss kommt unverändert aus der Karte (Gebäude = Grundstück, ZD-10).

| Element | Maß | Varianten | Anker | Regeln |
|---|---|---|---|---|
| Satteldach-Satz (Traufe, Fläche, First, Ortgang, 4 Ecken) | 16 × 16 | je Firstrichtung h/v ≈ 14 Kacheln | (0, 0) | Lichtseite N/W heller, Schattenseite S/O dunkler |
| Walm-, Pult-, Flach-, Zeltdach-Satz | 16 × 16 | je ≈ 10–14 Kacheln | (0, 0) | erst mit Bedarf produzieren |
| Brandmauer / Gebäudeteilung (`bays`) | 16 × 16 | h, v | (0, 0) | trennt Einzelhäuser ohne Geometrieänderung |
| Dachdetails: Schornstein | 8 × 8 | 2 | Mitte (4, 4) | max. 3 Details je Dach |
| Gaube | 16 × 12 | 4 (je Dachseite) | Mitte (8, 6) | |
| Lüfter, Lichtkuppel, Solarfläche | 8 × 8 / 16 × 16 | je 1–2 | Mitte | Gewerbe |
| Markise (Auflage am Dachrand) | 16 × 8, kachelbar | Farbvariante per Rampentausch | (0, 0) | Altstadt A2/A7 |
| Schild (Beschriftungsplatte) | Breite nach Text, Höhe 12 | 1 je Gebäude | Mitte | lesbare Schrift, keine Mini-Pixelschrift (GR-07); nur ausgewählte Gebäude (Z31) |
| Gebäudeschatten | aus Grundriss und Geschosszahl berechnet | – | – | Schattenebene (1.4), per Skript |

Farbvarianten von Dächern entstehen ausschließlich per Rampentausch (z. B. Ziegel R → Schiefer B).

### 2.3 Individuelle Sehenswürdigkeiten
- Individuelle Gesamtgrafik in **exakter Grundstücksgröße** (z. B. Rathaus Westflügel 144 × 240, Ostflügel 128 × 240), Anker (0, 0) = linke obere Ecke des Grundstücks, plus separate Schattenebene.
- Detailgrad höher als bei gewöhnlichen Gebäuden (GR-09), Silhouette eindeutig, auch in der Minimap.
- **Reale Vorlagen (GR-08, GR-15):** reale Gebäude, Orte und Sehenswürdigkeiten (insbesondere Augsburg) und reale Schulgebäude dürfen als **stilisierte architektonische Vorlage** dienen.
  - Verwendet werden nur öffentlich sichtbare Außenansichten.
  - **Keine** internen Raumpläne, keine sicherheitsrelevanten Details (Zugänge, Fluchtwege, Kameras, Technikräume) und keine Nachbildung im Maßstab.
  - Keine Marken, Logos oder Werbeschriften.
  - Die Vorlage wird im Assetregister genannt.
- Zahlenheim bleibt fiktiv (Z01); Grundriss und Lage kommen aus der Karte, nicht aus der Vorlage.

### 2.4 Bäume, Vegetation, Stadtmobiliar
Maße der vorhandenen Ausstattung aus der Karte (Darstellungsrechteck); die Grafik darf um den Schatten über das Rechteck hinausragen, der Collider bleibt unverändert (GR-12).

| Element | Darstellungsmaß | Rahmen inkl. Schatten | Varianten | Anker |
|---|---|---|---|---|
| Baum (Laub/Nadel) | 26 × 26 | 32 × 32 | 2 Arten × 2 | (3, 3) = linke obere Ecke des Rechtecks |
| Strauch | 18 × 18 | 22 × 22 | 2 | (2, 2) |
| Hecke | 16 × 12 kachelbar | – | 1 + Enden | (0, 0) |
| Marktstand | 44 × 30 | 48 × 34 | 2 (Markise rot/grün) | (0, 0) |
| Brunnen | 52 × 52 | 56 × 56 | 1, Animation 3 Bilder | (0, 0) |
| Laterne (Draufsicht) | 10 × 10 | 12 × 12 | 1 | (0, 0) |
| Bank | 34 × 16 bzw. 34 × 14 | 36 × 18 | h, v | (0, 0) |
| Zaun (Kirchplatz) | 8 × 16 kachelbar | – | h, v, Ecke | (0, 0) |
| Fahrradständer, Blumenkübel, Container, Palette, Spielgeräte, Zapfsäule, Tankdach | Maße laut Karte | +2–4 px | je 1–2 | (0, 0) |

### 2.5 Spielfigur, Lehrkräfte, Fußgänger
| Element | Rahmen | Bilder | Anker | Regeln |
|---|---|---|---|---|
| Spielfigur | 16 × 24 (GR-02) | 4 Richtungen × (4 Lauf + 2 Idle) = 24; Vergleich 8 Richtungen = 48 (GR-11) **[vorläufig]** | (8, 12) = Figurmitte = Weltposition | Kollisionskreis Radius 8 unverändert; eindeutige Kleidungsfarbe, die keine andere Figur trägt |
| Lehrkraft | 16 × 24 | 1 Ausrichtung (Süden), Idle 4 Bilder | (8, 12) | individuelle Silhouette und Kennzeichen (ZD-20), etwas kontrastreicher als Fußgänger |
| Fußgänger (Baukasten) | 16 × 24 | wie Spielfigur | (8, 12) | Körper × Kleidung (Rampentausch) × Frisur; geringere Sättigung. **Nicht in GRAFIK-04** (kein Fußgängersystem) |

Richtungen: `n`, `o`, `s`, `w` (bei 8: zusätzlich `no`, `so`, `sw`, `nw`). In der Draufsicht zeigt der Kopf in Bewegungsrichtung; eine eigene Zeichnung je Richtung (kein Drehen im Spiel), weil das Licht fest ist.

### 2.6 Fahrzeuge
| Element | Rahmen | Bilder | Anker | Regeln |
|---|---|---|---|---|
| Kleinwagen (Grundmaß 44 × 22) | 52 × 52 je Richtung | 32 Richtungen (11,25°) **[vorläufig, GR-04]** | (26, 26) = Fahrzeugmitte = Weltposition | Front hell, Heck dunkler, 1–2-px-Leuchten; Farbvarianten per Rampentausch |
| Weitere Typen (Sportwagen, Transporter, Traktor) | nach Parametern des jeweiligen Typs | 32 | Mitte | erst mit Beauftragung der Typen (Z12) |
| Bremslicht | Auflage je Richtung | 32 | Mitte | nicht in GRAFIK-04 |

**Richtungsindex:** Fahrtrichtung (`heading`) 0 = Osten, im Uhrzeigersinn (π/2 = Süden), wie in der Fahrzeugphysik. Bild `r00` = Osten, `r08` = Süden, `r16` = Westen, `r24` = Norden; Index = round(heading / 11,25°) mod 32. Physik und Fahrtrichtung bleiben kontinuierlich; nur die Darstellung rastet ein.

### 2.7 Lehrkraftporträts
| Element | Maß | Varianten | Regeln |
|---|---|---|---|
| Porträt | 128 × 128 (GR-02) | 1 neutraler Ausdruck je Lehrkraft; weitere später | Brustbild, 16–24 Farben aus der Grundpalette, Hintergrund in Viertelfarbe des Standorts, Silhouette, Farben und Kennzeichen der Weltfigur |
| Silhouette (Abenteuerbuch, N78) | 128 × 128 | 1 je Lehrkraft | einfarbig N2 auf N1, später |

**Vollständig fiktiv (GR-08):** keine realen Personen als Vorlage, keine Fotos als KI-Eingabe, keine Namen realer Personen in Prompts, keine Ähnlichkeitsprüfung „wie Person X“.

### 2.8 Animationen und UI-Grafiken
**Animationen** (Z56, Bildrate 6–8 Bilder/s, Simulation unverändert 60 Hz):

| Animation | Bilder | Rate |
|---|---|---|
| Laufen | 4 je Richtung | 8/s, gekoppelt an Bewegung |
| Idle Spielfigur | 2 | 2/s |
| Idle Lehrkraft | 4 | deterministisch aus Simulationsschritten (wie ZH-22) |
| Brunnen, Wasser | 3 | 4/s |
| Baumkrone | 2 | selten, zeitversetzt |
| Ampel | Zustandsbilder, kein Übergang | nach Phase (erst mit Ampelsystem) |

Pausierte Welt = alle Weltanimationen stehen (unverändert).

**UI-Grafiken** (HUD ist HTML/CSS, nicht Phaser):

| Element | Maß (Grafikpixel) | Varianten | Regeln |
|---|---|---|---|
| Panelrahmen (9-Slice) | 24 × 24, Ecken 8 px | 1 | CSS `border-image`, ganzzahlig skaliert (2× oder 3×), `image-rendering: pixelated` |
| Taste (9-Slice) | 24 × 24 | normal, gedrückt, gesperrt | Touchfläche ≥ 44 CSS-Pixel bleibt maßgeblich |
| Joystick Basis und Knopf | nach bestehendem HUD-Maß, ganzzahliges Vielfaches | 1 | Größe und Position des HUD unverändert |
| Gesprächshinweis (Sprechblase) | 16 × 16 | 1 | wie bisher, nur Stil |
| Pixelschrift | – | 1 Schrift | nur Titel und kurze Überschriften (GR-07); frei lizenziert, z. B. SIL OFL **[AP-E09]**; Auswahl und Lizenzdatei in GRAFIK-04.2 |

Fließtext, Dialoge, Bedienbeschriftungen und Mathematik bleiben in der bestehenden lesbaren Schrift und mit KaTeX; das Aufgabenoverlay bleibt ruhig und erhält höchstens den Rahmen. Zoom in Lesekontexten unverändert (GR-13).

---

## 3. Technische Standards

### 3.1 Dateiformate
- **PNG**, RGBA 8 Bit je Kanal, ohne Farbprofil-Gamma-Abweichung (sRGB), verlustfrei optimiert. Keine JPG, keine WebP, keine SVG für Spielgrafik (GR-14).
- **Tilesets:** Bodenkacheln, Dachkacheln und Markierungen in einem gemeinsamen Kachelbogen je Welt, 16 × 16 ohne Abstand im Quellbild; im Atlas mit 1 px Extrusion (gegen Kantenbluten).
- **Spritesheets:** Animationen und Richtungen als Einzelbilder gleicher Rahmengröße.
- **Texture-Atlas:** Ein Atlas `zh_world` (PNG + JSON im Format „JSON Hash“, von Phaser mit `load.atlas` lesbar), maximal **2048 × 2048** **[vorläufig]**; Porträts und UI getrennt.

### 3.2 Transparenz
- Binäre Transparenz: Alpha 0 oder 255. Keine halbtransparenten Kantenpixel, kein Anti-Aliasing.
- Einzige Ausnahme: Schattenebene (N0, 35 %, AP-E10).

### 3.3 Dateinamen und Verzeichnisse
**Dateinamen:** Kleinbuchstaben, ASCII (ä → ae, ö → oe, ü → ue, ß → ss), Bindestrich innerhalb, Unterstrich zwischen Teilen:
`<welt>_<kategorie>_<name>_<variante>.png`, z. B. `zh_tile_pflaster-altstadt_v1.png`, `zh_veh_kleinwagen_blau.png`, `shared_ui_rahmen.png`.
Welt-Kürzel: `zh` = Zahlenheim, `shared` = weltübergreifend.

**Bildnamen im Atlas:** `<kategorie>/<name>/<zustand>_<richtung>_<bild>`, z. B. `figur/spieler/lauf_n_0`, `fahrzeug/kleinwagen-blau/r08`, `lehrkraft/herr-winkel/idle_s_2`.

**Verzeichnisse** **[vorläufig, Ablage erst mit GRAFIK-04]:**
```text
art/                      Quelldateien (nicht ausgeliefert)
  palette/                zahlenheim.gpl, zahlenheim.png
  src/zahlenheim/<kategorie>/   .aseprite-Quelldateien
  src/shared/<kategorie>/
public/assets/            [nicht möglich, siehe Befund unten] ausgelieferte Dateien
docs/assets/
  asset-register.csv      Assetregister (4.4)
docs/zahlenheim/grafik-02/
  styleframe-c.png        visuelle Referenz (1.0), keine Produktionsvorlage
docs/zahlenheim/grafik-04/
  referenz/               Referenzkompositionen GRAFIK-04.1 (Abnahmebilder)
```
KI-Rohentwürfe werden **nicht** ins Repository übernommen; das Register nennt Werkzeug, Datum und Prompt.

**Stand GRAFIK-04.1 (13.12.2026):**
- Native Referenzassets liegen unter `art/src/<welt>/<kategorie>/` als PNG; ihre Quelle sind die Skripte unter `scripts/assets/` (keine `.aseprite`-Dateien). 4×-Vorschauen, Referenzkomposition und Prüfbericht liegen unter `docs/zahlenheim/grafik-04/referenz/`.
- **Befund:** Der bestehende Schutztest in `tests/unit/ci-classify.test.ts` verlangt, dass das Wurzelverzeichnis **kein Verzeichnis `public/`** enthält und kein `publicDir` verwendet wird (Schutz vor ausgelieferten Root-Markdown-Dateien). Die geplante Ablage `public/assets/` ist damit nicht ohne Änderung des Schutzkonzepts möglich. Der Auslieferungsweg (z. B. Import aus einem Verzeichnis unter `src/`, das Vite als Asset bündelt) wird in GRAFIK-05 festgelegt und dem Game Director vorgelegt; bis dahin wird nichts ausgeliefert.
- Kategoriekürzel in Dateinamen: `tile` (Bodenkachel), `tileset` (Kachelbogen), `dach` (zusammengesetztes Dach), `deko` (Dachdetail, Ausstattung), `schatten`, `veh` (Fahrzeug), `fig` (Spielfigur, Fußgänger), `lk` (Lehrkraft-Weltfigur), `por` (Porträt), `ui`.

**CI:** Dateien unter `art/`, `public/` und `docs/` lösen die vollständige CI aus (Schnellpfad nur für Root-Markdown). Keine Root-Markdown-Datei wird von Build oder Skripten gelesen.

### 3.4 Phaser-Kompatibilität (Phaser 3.90) [vorläufig]
- Spielkonfiguration für Pixel-Art: `pixelArt: true` (setzt Nearest-Neighbor-Filterung und gerundete Pixel); heute `antialias: true` (Bestand).
- Laden mit `load.atlas` (Welt), `load.image` (Porträts), Animationen über den Animationsmanager aus den Atlasbildern.
- **Bodenkacheln und Dächer** werden in die vorhandenen Chunk-Texturen eingebacken (statt der heutigen programmgesteuerten Muster, ZD-09); bewegte Objekte (Figuren, Fahrzeuge, Brunnen) bleiben eigene Sprites **[AP-E05: bestehende Chunk-Texturen beibehalten, keine neue Tilemap-Architektur]**. Das hält den Texturspeicher der Welt konstant.
- Keine Änderung an `RenderModel`-Geometrie, Collidern oder Kanälen; nur die Zeichenfunktion wechselt von Flächenfarbe zu Kachel.

### 3.5 Pixelgenaue Darstellung auf Schüler-iPads [vorläufig]
**Befund im Bestand:** Phaser rendert im Modus `RESIZE` in CSS-Pixeln. Der Zoom ist die Viewport-Höhe geteilt durch 360, gerundet auf Viertelstufen (`computeZoom`). Auf einem iPad im Querformat mit etwa 820 CSS-Pixeln Höhe ergibt das 2,25 (bei Gerätepixelverhältnis 2 also 4,5 Gerätepixel je Grafikpixel). Das ist **nicht ganzzahlig**, deshalb würden Pixel ungleich breit.

**Erprobung (GR-03):**

| Variante | Beschreibung | Sichtbare Welthöhe |
|---|---|---|
| E1 | Zoom wie heute (Viertelstufen), Nearest-Neighbor | 360 px (unverändert) |
| E2 | Canvas in Gerätepixeln, Zoom auf ganzzahlige Gerätepixel-Faktoren gerundet (z. B. 4 oder 5) | geräteabhängig etwa 328–410 px |

- Messgrößen: Pixeltreue (Sichtprüfung, Bildschirmfoto), Bildrate, Texturspeicher, Lesbarkeit der Figuren.
- Bis zur Entscheidung bleibt die sichtbare Welthöhe 360 px (GR-03).
- Die Lesekontexte (Menü, Dialog, Aufgabenoverlay) sind DOM und von der Erprobung nicht betroffen (GR-13).
- Das konkrete Schul-iPad (Modell, iPadOS, Safari) ist noch nicht erfasst (TECH-01); ohne dieses Gerät ist die Erprobung nicht abschließbar.

### 3.6 Speicherbedarf und Ladezeiten [vorläufig]
| Posten | Budget |
|---|---|
| Chunk-Texturen (Bestand, gemessen) | ≤ 48,2 MiB berechnet (12 × 1026² × 4 B) |
| Weltatlas `zh_world` | ≤ 2048² → ≤ 16 MiB GPU; GRAFIK-04 voraussichtlich ≤ 1024² (4 MiB) |
| Porträts | 128² × 4 B = 64 KiB je Porträt |
| UI | ≤ 512² (1 MiB) |
| **Summe GPU-Texturen** | **≤ 70 MiB** |
| Download Grafik gesamt (Zahlenheim) | ≤ 3 MB; GRAFIK-04 ≤ 500 KB |
| Ladezeit | Ziel unverändert < 5 s bei guter Verbindung (TESTING.md) |

Messung im Browser mit dem bestehenden Messskript (`scripts/measure-zahlenheim.mjs`); physischer iPad-Nachweis erforderlich.

### 3.7 Erprobung 32 Fahrzeugrichtungen sowie 4 bzw. 8 Laufrichtungen [vorläufig]
| Prüfung | Vergleich | Kriterium |
|---|---|---|
| T-V32 | 32 vorgerenderte Richtungen gegen freie Rotation eines Einzelbilds (Nearest-Neighbor) | Pixeltreue, sichtbare Sprünge bei Kurvenfahrt, Speicher (32 × 52² × 4 B ≈ 338 KiB je Farbvariante) |
| T-L4/8 | 4 gegen 8 Laufrichtungen bei diagonaler Joystickbewegung | Lesbarkeit, Ruhe des Bilds, Aufwand (24 gegen 48 Bilder) |

Ergebnis an den Game Director; erst danach endgültige Festlegung.

---

## 4. Produktionsworkflow

### 4.1 Werkzeuge und Rollen [AP-E02, AP-E03, AP-E04]
| Schritt | Werkzeug | Wer |
|---|---|---|
| Prompt-Paket (Stilprompt + Asset-Prompt, Zielmaß, Palette, Styleframe C als Referenz) | Textdatei im Branch | Agent |
| Entwurf | **ChatGPT-Bildgenerierung** (AP-E03) | Agent mit Zugang; sonst der Game Director durch Ausführen des fertigen Prompts und Ablegen des Ergebnisses (kein Pixelaufwand) |
| Rasterung, Palettierung, Rampentausch, Schatten, Zusammensetzen, Bögen | Node.js-Skripte ohne npm-Abhängigkeiten, die **vorhandene Grafikwerkzeuge** aufrufen (ImageMagick `convert`/`identify`; im Cloud-Container vorhanden) **[vorläufig]** | Agent |
| Pixelgenaue Nachbearbeitung | skriptgestützt (Pixelkorrekturen als nachvollziehbare Befehle, z. B. ImageMagick-Zeichenbefehle) durch Agenten; Aseprite bevorzugt, aber **nicht verpflichtend** (AP-E02) | Agent |
| Prüfung (4.5) | Prüfskript + Sichtprüfung der Agenten an vergrößerten Bildern | Agent |
| Gestalterische Freigabe | Referenzkomposition, Styleframe C | Game Director |

- **Keine eigene PNG-Bibliothek** und keine zusätzlichen npm-Pakete (AP-E04). Die Skripte liegen unter `scripts/assets/` (seit GRAFIK-04.1: `grafik-04-1.mjs` erzeugt, `pruefen.mjs` prüft, `lib/` enthält Palette und Rasterbild mit Lesen/Schreiben über ImageMagick) und gehören nicht zum Spielbundle. Ob die CI ImageMagick bereitstellt, ist offen; bis dahin laufen die Skripte nur lokal bzw. im Cloud-Container **[vorläufig]**.
- Ob die skriptgestützte Nachbearbeitung durch Agenten die geforderte Qualität erreicht, ist **unerprobt**; GRAFIK-04.1 dient genau diesem Nachweis.

| Kategorie | KI-Entwurf | Nachbearbeitung | Skript |
|---|---|---|---|
| Bodenkacheln | Materialreferenz | Agent, Hauptweg skriptgestützt | Kachelprüfung, Varianten per Rampentausch |
| Dächer, Module | Referenz | Agent | Zusammensetzen, Rampentausch, Schattenberechnung |
| Sehenswürdigkeiten | Entwurf aus Vorlage (GR-08, GR-15) | Agent, Pflicht | Rasterung, Quantisierung |
| Vegetation, Mobiliar | Entwurf | Agent | Quantisierung |
| Figuren | Entwurf als Orientierung | Agent, Pflicht (Kleinformat) | Bogen-Export |
| Fahrzeuge | Entwurf der Grundform | Master 0° durch Agent; 8 Hauptrichtungen nachgearbeitet | 32 Richtungen (Drehverfahren mit vorhandenen Werkzeugen; RotSprite in Aseprite, falls verfügbar), Bogen-Export |
| Porträts | Entwurf (fiktiv, ohne Fotoeingabe) | Agent, Pflicht | Verkleinerung 128², Quantisierung |
| UI | – | Agent | 9-Slice-Prüfung |

### 4.2 KI-gestützte Erstellung und pixelgenaue Nachbearbeitung
1. **Prompt-Paket:** fester Stilprompt (senkrechte 90°-Draufsicht, Pixel-Art im Stil von Styleframe C, Licht von Nordwesten, harte Schatten nach Südosten, keine Fassaden, kein Text, keine Marken) plus Asset-Beschreibung und Zielmaß. Keine Namen oder Fotos realer Personen, keine personenbezogenen Daten (KDG).
2. **Entwurf** mit ChatGPT-Bildgenerierung; Ergebnis, Datum und Prompt werden festgehalten.
3. **Rasterung:** Skript verkleinert auf Zielmaß (Nearest-Neighbor) und quantisiert auf die Grundpalette.
4. **Nachbearbeitung (Pflicht):** Konturen, Licht- und Schattenkanten, Raster, Detailgrad nach Abschnitt 1, Entfernen von Artefakten, Halbtransparenzen und Fehlpixeln – durch Agenten, skriptgestützt. Kein KI-Ergebnis wird ohne diese Nachbearbeitung übernommen.
5. **Prüfung:** Prüfskript und Sichtprüfung (4.5), Vergleich mit Styleframe C.
6. **Register:** Eintrag im Assetregister einschließlich Nutzungsrechten (4.4).
7. **Freigabe:** Game Director, gesammelt je Paket anhand von Referenzkompositionen.

### 4.3 Wiederverwendbarkeit für spätere Welten
- Palette, Raster, Licht, Kontur, Rahmen und Dateinamen gelten weltübergreifend.
- Weltunabhängiges liegt unter `shared/`: UI, Spielfigur, Fußgänger-Baukasten, Fahrzeuge, Stadtmobiliar.
- Weltspezifisches liegt unter `<welt>/`: Sehenswürdigkeiten, Viertel-Dachvarianten.
- Neue Welten entstehen bevorzugt über Rampentausch und neue Sehenswürdigkeiten (N09), nicht über neue Grundbausteine.

### 4.4 Assetregister und Lizenzdokumentation
`docs/assets/asset-register.csv` (eine Zeile je ausgelieferter Datei bzw. je Atlasbild-Gruppe):

| Spalte | Inhalt |
|---|---|
| `id` | Dateiname ohne Endung |
| `kategorie` | nach Abschnitt 2 |
| `erstellung` | `manuell`, `ki+manuell`, `skript`, `skript+manuell` |
| `werkzeuge` | Werkzeug und Version (Editor, Generator, Skript) |
| `ki_prompt` | Prompt bzw. Verweis; leer, wenn ohne KI |
| `ki_werkzeug_datum` | z. B. „ChatGPT-Bildgenerierung, 2026-12-13“ |
| `nutzungsrechte` | geltende Nutzungsbedingungen des Bildgenerators zum Erstellungsdatum (Fundstelle und Abrufdatum), Ergebnis der Prüfung, ob Veröffentlichung im Spiel erlaubt ist (AP-E03) |
| `vorlage` | reale Vorlage nach GR-08/GR-15 (Name, öffentliche Außenansicht) oder `keine` |
| `nachbearbeitung` | Kurzbeschreibung |
| `lizenz` | Projektlizenz bzw. Fremdlizenz (z. B. OFL für Schrift) |
| `quelle` | Pfad der Quelldatei in `art/` |
| `pruefung` | Datum, Ergebnis der Prüfliste |
| `freigabe` | Datum, Game Director |

Ohne vollständigen Registereintrag wird kein Asset ausgeliefert (Grenzen in `AGENTS.md`).

### 4.5 Einheitliche Qualitätskontrolle (Prüfliste je Asset)
**Automatisch (Skript `scripts/assets/pruefen.mjs`, Grundfassung seit GRAFIK-04.1; zusätzlich Konturrand und Ankerpunkt):**
1. Nur Palettenfarben (außer Schattenebene).
2. Maße und Rahmengröße laut Abschnitt 2; Kacheln exakt 16 × 16.
3. Alpha nur 0 oder 255 (außer Schattenebene).
4. Dateiname und Atlasbildname nach 3.3.
5. Kacheln nahtlos (Randvergleich: Jeder Farbübergang über die Naht muss auch im Inneren der Kachel vorkommen).

**Sichtprüfung:**
6. Konturen, Licht von Nordwesten, Schatten nach Südosten.
7. Keine Fassaden, keine Perspektive.
8. Detailgrad und Lesbarkeit beim festen Zoom (1× und auf dem iPad).
9. Stimmigkeit mit Styleframe C (GR-17).
10. Keine Assets aus anderen Spielen und keine erkennbare Übernahme.
11. Keine realen Personen, Marken oder sicherheitsrelevanten Details.

**Paketabnahme:**
12. Kollisionsneutralität: bestehende Abnahmetests unverändert grün, Collider-Zahlen unverändert (Fußgängerkanal 441, Fahrzeugkanal 460 + 8).
13. Registereintrag vollständig.
14. Unabhängiges Review (Codex) für den Code, Sichtabnahme durch den Game Director, physischer iPad-Test.

---

## 5. GRAFIK-04 und GRAFIK-05 – Vertikalschnitt westlicher Marktplatz
GRAFIK-04 ist zweigeteilt (Entscheidung des Game Directors, 12.12.2026): **GRAFIK-04.1** Referenzassets → gestalterische Freigabe → **GRAFIK-04.2** vollständiges Asset-Grundpaket. **GRAFIK-05** übernimmt ausschließlich die technische Integration und die Erprobungen im Spiel. Alle Teile nur nach gesondertem Auftrag; kein öffentliches Deployment (AP-E07).

**Ziel:** kleinstes vollständiges Asset-Paket, mit dem der Ausschnitt x 2280–2800, y 1720–2080 (`docs/grafik/STYLE_GUIDE_ZAHLENHEIM.md` 9.1) im Stil von Variante C spielbar dargestellt wird. Grundlage ist der Bestand der Kartendaten (`main` @ `c4a714c`): sechs Gebäude (Bäckerei, Eisdiele, Rathaus West- und Ostflügel, Bürgerhäuser Nordwest, Pfarrhaus am Rand), Westgasse (64 px, befahrbar, Asphalt nach GR-29) mit zwei Parkplätzen und zwei Kleinwagen, Bäckergasse (Fußgängergasse), Marktplatz (Pflaster) mit sechs Marktständen, Brunnen, zwei Laternen und Pollertor West, Kirchplatz-Rand mit Zaun und Bank, Frau Bruchmann, Herr Winkel, Spielerstart.

**Nicht enthalten:** Fußgänger, Ampeln, Verkehr, Entdeckungsmarker (G7), weitere Lehrkräfte, weitere Fahrzeugtypen, Bremslicht, Bäume (im Ausschnitt nicht vorhanden).

### 5.1 GRAFIK-04.1 – Referenzassets
Zweck: Stil, Palette und Werkzeugweg an wenigen, repräsentativen Assets nachweisen, bevor Varianten, Richtungen und Animationen in Menge entstehen.

| ID | Referenzasset | Maß / Rahmen | Umfang | Bezug zur Assetliste |
|---|---|---|---|---|
| R-01 | Ziegeldach mit First und Schatten: Satteldach-Kachelsatz (First v) und daraus zusammengesetztes Dach der Bäckerei mit Schornstein und Gebäudeschatten | Kacheln 16 × 16; Dach 176 × 144 + Schatten 4 px | 1 Farbvariante | D-01, D-03, D-07 |
| R-02 | Straßenbelag: Pflaster **und** Asphalt (vom Game Director bestätigt, 13.12.2026); Asphalt für die befahrbaren Gassen (GR-29), Kleinpflaster für Fußgängergassen | 16 × 16 | je 1 Kachel | K-01, K-04 |
| R-03 | Gehweg mit Bordsteinkante | 16 × 16 | 1 Fläche + 1 Kante | K-02, K-05 |
| R-04 | Marktplatzpflaster | 16 × 16 | 1 Kachel | K-03 |
| R-05 | Kleinwagen | 52 × 52 | 1 Richtung (`r00`, Osten), 1 Farbe | V-01 |
| R-06 | Spielfigur | 16 × 24 | 1 Richtung (Süden), 1 Bild | F-01 |
| R-07 | Herr Winkel (Weltfigur) | 16 × 24 | 1 Bild (Idle) | F-02 |
| R-08 | Porträt Herr Winkel | 128 × 128 | 1 | B-01 |
| R-09 | Referenzkomposition: R-01 bis R-07 auf einer Probefläche (z. B. 320 × 180 px) nach Kartenlogik, nativ und ganzzahlig vergrößert (4×), nur als Bild, nicht im Spiel | – | 1–2 Bilder | Abnahmegrundlage |
| R-10 | Palettendatei nach Abgleich mit Styleframe C, Assetregister-Einträge, Prompt-Pakete, Prüfskript-Grundfassung | – | – | P-00, R-01 (Register) |

**Abnahme GRAFIK-04.1 (gestalterische Freigabe durch den Game Director):**
1. Stimmigkeit mit Styleframe C (Farbcharakter, kräftige Ziegel, Kontrast, Detailgrad) bei eigenständiger Identität.
2. Grafische Standards eingehalten (Prüfliste 4.5 Punkte 1–11).
3. Erkennbarkeit von Figur, Lehrkraft und Fahrzeug in der Referenzkomposition bei 1× und 4×.
4. Palette dem Game Director zur endgültigen Freigabe vorgelegt (AP-E01) – erledigt, freigegeben am 13.12.2026 (GR-27).
5. Nutzungsrechte und Herkunft im Register dokumentiert.
6. Nachweis, dass der Workflow ohne manuelle Pixelarbeit des Game Directors funktioniert.

### 5.2 GRAFIK-04.2 – Assetliste des vollständigen Grundpakets
Erst nach gestalterischer Freigabe von GRAFIK-04.1. Umfasst alle übrigen Assets, Varianten, Richtungen und Animationen der folgenden Liste; Referenzassets werden übernommen bzw. auf Grundlage der Freigabe angepasst.

| ID | Asset | Maß / Rahmen | Varianten bzw. Bilder | Abhängigkeit |
|---|---|---|---|---|
| P-00 | Grundpalette als Datei | 45 Farben (Reserve X2–X4 ungenutzt) | 1 – liegt seit GRAFIK-04.1 vor | AP-E01, GR-27 |
| K-01 | Asphalt der befahrbaren Altstadtgassen (Westgasse, GR-29) | 16 × 16 | 4 | P-00 |
| K-02 | Gehwegplatten | 16 × 16 | 4 | P-00 |
| K-03 | Marktplatzpflaster | 16 × 16 | 4 | P-00 |
| K-04 | Kleinpflaster (Bäckergasse, Kirchplatz) | 16 × 16 | 4 | P-00 |
| K-05 | Bordsteinkanten | 16 × 16 | 12 (4 Kanten, 4 Außen-, 4 Innenecken) | K-01, K-02 |
| K-06 | Parkbucht-Markierung (Stellplatz) | 32 × 16 (seit GRAFIK-04.2.1; Außenbreite des Umrisses laut `RenderModel`) | 3 (Anfang, Mitte, Ende) | K-01 |
| K-07 | Poller | 8 × 8 | 1 | P-00 |
| K-08 | Weitere Bodenmaterialien, die im Ausschnitt laut `RenderModel` sichtbar sind (zu Beginn von GRAFIK-04.2 per Abgleich festzustellen) | 16 × 16 | je 4 | P-00 |
| D-01 | Satteldach-Satz Ziegel, First h und v | 16 × 16 | ≈ 28 Kacheln; 3 Farbvarianten per Rampentausch (Bürgerhäuser, Bäckerei, Eisdiele/Pfarrhaus) | P-00 |
| D-02 | Brandmauer (`bays`) | 16 × 16 | 2 (h, v) | D-01 |
| D-03 | Schornstein | 8 × 8 | 2 | D-01 |
| D-04 | Gaube | 16 × 12 | 4 | D-01 |
| D-05 | Markise Bäckerei, Eisdiele | 16 × 8 kachelbar | 2 Farben (A2/N7, A7/N7) | D-01 |
| D-06 | Schilder „Bäckerei“, „Eisdiele“, „Rathaus“ | Breite nach Text × 12 | 3 | Schrift (AP-E09) |
| D-07 | Gebäudeschatten (berechnet) | Grundriss + 2 px je Geschoss | Skript | AP-E10 |
| L-01 | Rathaus Westflügel (individuell, Walmdach, Turm, Uhr, Fahne) | 144 × 240 | 1 | P-00 |
| L-02 | Rathaus Ostflügel (individuell) | 128 × 240 | 1 | L-01 |
| A-01 | Marktstand | 48 × 34 | 2 | P-00 |
| A-02 | Brunnen | 56 × 56 | 3 Animationsbilder | P-00 |
| A-03 | Laterne | 12 × 12 | 1 | P-00 |
| A-04 | Bank | 36 × 18 | 2 (h, v) | P-00 |
| A-05 | Zaun Kirchplatz | 8 × 16 | 3 (h, v, Ecke) | P-00 |
| F-01 | Spielfigur | 16 × 24 | 24 Bilder (4 Richtungen); zusätzlich 48 Bilder (8 Richtungen) nur für T-L4/8 | P-00 |
| F-02 | Herr Winkel | 16 × 24 | 4 Bilder Idle | P-00, ZD-20 (Kennzeichen Geodreieck) |
| F-03 | Frau Bruchmann | 16 × 24 | 4 Bilder Idle | P-00, ZD-20 (Kennzeichen Pizzastück) |
| V-01 | Kleinwagen | 52 × 52 | 32 Richtungen × 2 Farbvarianten | P-00, T-V32 |
| B-01 | Porträt Herr Winkel | 128 × 128 | 1 | F-02, AP-E08 |
| B-02 | Porträt Frau Bruchmann | 128 × 128 | 1 | F-03, AP-E08 |
| U-01 | Panelrahmen (9-Slice) | 24 × 24 | 1 | P-00 |
| U-02 | Aktionstaste (9-Slice) | 24 × 24 | 3 Zustände | U-01 |
| U-03 | Joystick Basis und Knopf | ganzzahliges Vielfaches des HUD-Maßes | 2 | U-01 |
| U-04 | Gesprächshinweis | 16 × 16 | 1 | P-00 |
| U-05 | Pixelschrift für Titel (Lizenzdatei) | – | 1 | AP-E09 |
| R-01 | Assetregister mit allen Einträgen | – | 1 | alle |

**Größenordnung:** etwa 230 Einzelbilder (ohne 8-Richtungs-Vergleich), voraussichtlich ein Weltatlas ≤ 1024 × 1024, Download ≤ 500 KB.

**Reihenfolge GRAFIK-04.2:**
1. K-01 bis K-08, D-01 bis D-07 (Varianten)
2. L-01, L-02, A-01 bis A-05
3. F-01 bis F-03, V-01 (alle 32 Richtungen; 8 Laufrichtungen nur als Vergleichsbogen)
4. B-02, U-01 bis U-05
5. Register, Prüfliste, Paketfreigabe

**Abnahme GRAFIK-04.2:** Prüfliste 4.5 je Asset; Vollständigkeit laut Liste; Referenzkomposition des gesamten Ausschnitts (Bild, nicht im Spiel) stimmig mit Styleframe C; Fahrzeugrichtung in allen 32 Bildern eindeutig; Register vollständig; gestalterische Freigabe durch den Game Director.

### 5.3 GRAFIK-05 – Technische Integration und Erprobungen im Spiel
Ausschließlich Technik, keine Gestaltung: `pixelArt`-Darstellung, Einbacken der Kacheln in die bestehenden Chunk-Texturen (AP-E05), Sprites und Animationen für Figuren, Lehrkräfte, Fahrzeuge und Brunnen, Porträt im Charakterdialog (AP-E08), Pixelschrift und UI-Rahmen, Messungen. Erprobungen: T-1 (E1/E2 auf einem **physischen Schüler-iPad**, Entscheidung erst nach Messung, AP-E06), T-V32, T-L4/8, Speicher und Ladezeit (3.6). **Kein öffentliches Deployment** (AP-E07).

Festlegungen für GRAFIK-05 (Game Director, 13.12.2026):
- **Integrationsweg:** GRAFIK-05 bleibt bis zur Abnahme auf einem **separaten Feature-Branch**; kein Merge in `main` vor der Abnahme.
- **Keine interne Umschaltung** (kein Schalter zwischen alter und neuer Darstellung im Code).
- **Geräteabnahme** über einen **lokalen Vite-Server auf dem MacBook** im selben WLAN wie das iPad; kein öffentliches Deployment. Vorgesehener Weg (vorläufig, im Auftrag GRAFIK-05 zu bestätigen): Produktions-Build und Vorschau mit den vorhandenen Skripten (`npm run build`, dann `npm run preview`, das bereits mit `--host` startet); das iPad öffnet die im Terminal angezeigte Netzwerkadresse. Für Entwicklungsstände ist auch `npm run dev -- --host` möglich, misst aber nicht den Produktions-Build.
- **iPad-Modell:** wird vom Game Director nachgetragen (TECH-01); bis dahin ist die Messung T-1 nicht abschließbar.

**Abnahmekriterien GRAFIK-05:**
1. Der Ausschnitt wirkt im Spiel stimmig mit Styleframe C (GR-17); Abnahme durch den Game Director anhand von Bildschirmfotos und auf dem physischen iPad.
2. Erkennbarkeit: Spielfigur, beide Lehrkräfte, beide Fahrzeuge und der Brunnen sind beim festen Zoom sofort erkennbar; Fahrzeugrichtung ist in allen 32 Richtungen eindeutig.
3. Kollisionsneutralität: bestehende Unit- und E2E-Abnahmetests unverändert grün; Collider-Zahlen unverändert; keine Änderung an Karte, Physik oder Steuerung.
4. Leistung: Ziel 60 FPS auf dem Schul-iPad; Texturspeicher und Download im Budget (3.6); Ladezeit < 5 s.
5. Lesekontexte: Zoom in Menü, Dialog und Aufgabenoverlay funktioniert unverändert (bestehende Tests grün); Mathematik unverändert lesbar.
6. Ergebnisse T-1, T-V32 und T-L4/8 dokumentiert und dem Game Director vorgelegt; Entscheidung E1/E2 durch den Game Director.
7. Nur freigegebene Assets mit vollständigem Registereintrag; Porträt im Dialog sichtbar, ohne die Lesbarkeit des Dialogs zu verschlechtern.
8. Kein öffentliches Deployment.
9. Unabhängiges Review des Integrationscodes (Codex), CI vollständig grün.

---

## 6. Abgrenzung
- Keine Produktionsassets in GRAFIK-03 und GRAFIK-03.1; Werte zu Rahmen, Ankern, Budgets und Skalierung sind bis zur Erprobung vorläufig.
- Keine Änderungen an Kartengeometrie, Kollision, Spielmechanik, Zoom der Lesekontexte.
- Keine neuen Spielsysteme (Fußgänger, Ampeln, Verkehr bleiben Gestaltungsregel, keine Umsetzung).
- Keine neuen npm-Abhängigkeiten; Werkzeuge außerhalb des Builds.
- Keine manuelle Pixelarbeit durch den Game Director.

## 7. Entscheidungen des Game Directors (GRAFIK-03.1, 12.12.2026)
| Nr. | Entscheidung | Umsetzung in diesem Dokument |
|---|---|---|
| AP-E01 | Palette nach Abgleich mit Styleframe C zur endgültigen Freigabe vorlegen. | 1.0, 1.1: Ziegelrampe vorab kräftiger; Bildabgleich ausstehend, bis der Styleframe vorliegt; Vorlage in GRAFIK-04.1 (R-10) |
| AP-E02 | Aseprite bevorzugt, aber nicht verpflichtend; Agenten und skriptgestützte Nachbearbeitung bevorzugen. | 4.1, 4.2 |
| AP-E03 | ChatGPT-Bildgenerierung; Nutzungsrechte dokumentieren. | 4.1, 4.2, Registerspalten `ki_werkzeug_datum`, `nutzungsrechte` |
| AP-E04 | Node.js ohne zusätzliche npm-Abhängigkeiten; vorhandene Grafikwerkzeuge nutzen; keine eigene PNG-Bibliothek. | 4.1 (ImageMagick über Node.js, vorläufig) |
| AP-E05 | Bestehende Chunk-Texturen beibehalten; keine neue Tilemap-Architektur. | 3.4 |
| AP-E06 | E1 und E2 auf einem physischen Schüler-iPad vergleichen; Entscheidung erst nach Messung. | 3.5, 5.3 (GRAFIK-05) |
| AP-E07 | Vertikalschnitt nicht öffentlich deployen. | 5, 5.3 |
| AP-E08 | Lehrkraftporträts im Charakterdialog anzeigen. | 5.3 (GRAFIK-05) |
| AP-E09 | Frei lizenzierte Pixelschrift für Titel und kurze Überschriften. | 2.8, U-05 |
| AP-E10 | Halbtransparente Schatten mit 35 % Deckkraft zulässig. | 1.4 |

**Weitere Festlegungen (12.12.2026):** Styleframe C ist visuelle Referenz, keine maßstabsgetreue Produktionsvorlage; GRAFIK-04 ist in 04.1 (Referenzassets) und 04.2 (vollständiges Grundpaket, erst nach Freigabe von 04.1) geteilt; GRAFIK-05 übernimmt ausschließlich technische Integration und Erprobungen; der Game Director übernimmt keine manuelle Pixelarbeit.

**Ergänzende Entscheidungen (GRAFIK-03.2, 13.12.2026):** Styleframe C abgelegt und Palette abgeglichen (1.0, 1.1); GRAFIK-04.1 umfasst Pflaster und Asphalt; GRAFIK-05 auf separatem Feature-Branch bis zur Abnahme, keine interne Umschaltung; Geräteabnahme über lokalen Vite-Server auf dem MacBook im selben WLAN; iPad-Modell wird nachgetragen.

**Ergänzende Entscheidungen (GRAFIK-04.1, 13.12.2026):** Palette v2 mit 45 Farben endgültig freigegeben (GR-27); Reserve X2–X4 bleibt ungenutzt (GR-28); befahrbare Altstadtgassen einschließlich Westgasse erhalten Asphalt (GR-29); Herkunft des Styleframes festgelegt (GR-30); GRAFIK-04.1 freigegeben (GR-31).

**Noch offen:**
- iPad-Modell (TECH-01).
- Bestätigung der Nutzungsrechte an KI-Bildern nach den OpenAI-Nutzungsbedingungen (Wortlaut aus der Arbeitsumgebung nicht abrufbar, Abschnitt 8).
- Auslieferungsweg der Assets (Befund zu `public/`, Abschnitt 3.3), in GRAFIK-05.
- *Erledigt am 13.12.2026:* Palettenfreigabe, Belag der Altstadtgassen, Herkunftsangaben zum Styleframe (Assetregister angelegt).

---

## 8. GRAFIK-04.1 – Ergebnis der Referenzproduktion (13.12.2026)
*Historischer Stand von `202ef5d`; Nachbesserung und aktueller Stand in Abschnitt 9.*

**Status:** umgesetzt; gestalterische Freigabe durch den Game Director **ausstehend**. R-08 (Porträt) ist als Prompt vorbereitet, das Bild entsteht nach Ausführung in ChatGPT. Keine Spielintegration, keine Änderung an Karte, Physik, Steuerung oder Spielsystemen.

**Herstellung:** vollständig skriptgestützt ohne KI-Bildgenerierung (damals Direktaufruf `node scripts/assets/grafik-04-1.mjs`; seit GRAFIK-04.1.4 nur noch über `node scripts/assets/erzeugen.mjs`, Abschnitt 12.1; Node.js ohne npm-Abhängigkeiten, PNG über ImageMagick). Bodenmuster entstehen regelbasiert auf dem Torus (nahtlos), Dach aus dem Kachelsatz, Figuren und Fahrzeug aus Pixelrastern bzw. Zeichenregeln im Skript. Jeder Lauf erzeugt bytegleiche Dateien. Der Game Director hat keine Pixelarbeit geleistet.

| ID | Datei (nativ) | Maß | Inhalt |
|---|---|---|---|
| R-01 | `art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png` | 80 × 48 *(seit 04.1.1: 80 × 80, Abschnitt 9)* | Satteldach-Kachelsatz Ziegel, First Nord–Süd: Traufe W, Fläche W, First, Fläche O, Traufe O × Ortgang N, Mitte, Ortgang S (15 Kacheln) |
| R-01 | `art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png` | 176 × 144 | Dach der Bäckerei aus dem Kachelsatz mit Schornstein; Westseite im Licht (R5/R4/R3, Fuge R2), Ostseite im Schatten (R4/R3/R2, Fuge R1), First R5, Kontur R1 |
| R-01 | `art/src/zahlenheim/dach/zh_deko_schornstein_v1.png` | 8 × 8 | Schornstein, Anker Mitte; Schatten auf dem Dach in Rampenstufen |
| R-01 | `art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png` | 180 × 148 | Gebäudeschatten, 2 Geschosse = 4 px nach Südosten, N0 mit 35 % |
| R-02 | `art/src/zahlenheim/boden/zh_tile_asphalt_v1.png` | 16 × 16 | Asphalt (N4, Körnung N3, Splitt N2) |
| R-02 | `art/src/zahlenheim/boden/zh_tile_kleinpflaster_v1.png` | 16 × 16 | Kleinpflaster für Fußgängergassen und Kirchplatz |
| R-03 | `art/src/zahlenheim/boden/zh_tile_gehweg_v1.png` | 16 × 16 | Gehwegplatten 8 × 8 |
| R-03 | `art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png` | 16 × 16 | Bordsteinkante Süd (Gehweg oben, Fahrbahn unten) |
| R-04 | `art/src/zahlenheim/boden/zh_tile_marktpflaster_v1.png` | 16 × 16 | Marktplatzpflaster: unregelmäßige Natursteine |
| R-05 | `art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png` | 52 × 52 | Kleinwagen blau, Front nach Osten (r00), Anker (26, 26) |
| R-06 | `art/src/shared/figur/shared_fig_spieler_idle-s-0.png` | 16 × 24 | Spielfigur, rote Jacke, Blick Süden, Anker (8, 12) |
| R-07 | `art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png` | 16 × 24 | Herr Winkel: violettes Sakko, graues Haar mit geradem Scheitel, Brille, Geodreieck rechts |
| R-08 | `docs/zahlenheim/grafik-04/prompt-r08-portraet-herr-winkel.md` | – | Prompt für ChatGPT, abgestimmt auf R-07 |
| R-09 | `docs/zahlenheim/grafik-04/referenz/r09_referenzkomposition_1x.png` und `_4x.png` | 384 × 256 | Probefläche nach Kartenlogik: Bäckereidach mit Schatten, Kleinpflastergasse, Marktplatz, Gehweg mit Bordstein, Asphalt-Fahrbahn, Kleinwagen, Spielfigur, Herr Winkel |
| R-09 | `docs/zahlenheim/grafik-04/referenz/r09_assetbogen_1x.png` und `_4x.png` | 252 × 124 | alle Referenzassets einzeln |
| R-10 | `art/palette/`, `docs/assets/asset-register.csv`, `scripts/assets/`, `docs/zahlenheim/grafik-04/referenz/pruefbericht.md` | – | Palettendateien, Assetregister, Prüfskript und Prüfbericht |

Einzelvorschauen aller Assets (4×): `docs/zahlenheim/grafik-04/referenz/vorschau/`.

**Automatische Prüfung** (`node scripts/assets/pruefen.mjs`): 12 von 12 Assets bestanden (nur Palettenfarben, exakte Maße, Alpha nur 0/255 bzw. Schatten N0 35 %, Dateinamen, nahtlose Kacheln, Konturrand, Ankerpunkt); Palettendatei vollständig, Reserve unbelegt. Gegenprobe: absichtlich beschädigte Dateien (Fremdfarbe, Halbtransparenz, harte Naht) werden als Fehler erkannt.

**Sichtprüfung durch den Agenten** (Prüfliste 6–11, an 4×- bis 12×-Vergrößerungen und 1×): Licht von Nordwesten und Schatten nach Südosten einheitlich; keine Fassaden; Figuren als Kopf und Schultern von oben mit Gesichtsstreifen nach Süden; Fahrzeug mit Kabine, Scheiben, Leuchten, Spiegeln und Reifenflanken; keine Assets aus anderen Spielen, keine realen Personen oder Marken. Drei Überarbeitungsrunden: Asphalt ohne Wiederholungsraster, Marktpflaster als Rundsteine statt Mauerwerk, Dachziegel mit deutlicheren Fugen, Fahrzeug mit abgesetzter Kabine, Figuren als Pixelraster statt Ellipsenformen.

**Bekannte Grenzen (für die Freigabe):**
- Je Bodenmaterial liegt nur eine Kachel vor; auf großen Flächen ist besonders beim Marktpflaster die Wiederholung sichtbar. Vier Varianten folgen in GRAFIK-04.2 (1.5).
- Der Styleframe zeigt Walmdächer, die Karte gibt für die Bäckerei ein Satteldach vor; R-01 folgt der Karte.
- Fahrbahnmarkierungen (Mittellinie) sind nicht Teil von GRAFIK-04.1 (K-06 bzw. Markierungen in 04.2).
- Die Referenzkomposition enthält Mischfarben der Schattenebene; sie ist Abnahmebild, kein Asset.
- Nutzungsrechte: Die OpenAI-Nutzungsbedingungen ließen sich aus der Arbeitsumgebung nicht abrufen (Host nicht freigegeben); das Register nennt die Fundstelle, der Wortlaut ist vom Game Director zu bestätigen. Die skriptgestützten Assets enthalten keine Fremdrechte.

## 9. GRAFIK-04.1.1 – Gestalterische Nachbesserung (13.12.2026)
*Historischer Stand von `3d56385`; R-08 inzwischen fertiggestellt und endgültig freigegeben (Abschnitt 10, GR-38), aktueller technischer Stand in Abschnitt 12.*

**Status:** umgesetzt auf `claude/friendly-davinci-neimal`; R-01 bis R-07 am 13.12.2026 gestalterisch freigegeben (Abschnitt 10). R-08 (Porträt) **blockiert**: Die angekündigte, am 13.12.2026 mit ChatGPT erzeugte PNG-Datei ist nicht übermittelt worden. Keine Spielintegration, keine Serienproduktion für GRAFIK-04.2, keine Änderung an Karte, Kollision, Physik, Steuerung oder Spielsystemen.

**Bestätigungen des Game Directors (GR-32):** rote Jacke der Spielfigur; Schatten als versetzte Silhouette; Kleinpflaster für Fußgängergassen; Ablage unter `art/`; bestehender Schutztest für `public/` bleibt unverändert; Palette v2 bleibt unverändert.

**Nachbesserungen:**
| Asset | Änderung |
|---|---|
| R-01 Ziegeldach | Ziegel versetzt in Reihen (4 px breit, 3 × 3 Ziegelkörper mit Licht oben links und Schatten unten rechts), Verwitterung über einen Hash statt sichtbarer Wiederholung; First aus Firstziegeln mit Segmentfugen; Traufe mit Regenrinne, Ortgang segmentiert; vier Verwitterungsvarianten der Dachflächen (Geometrie identisch, austauschbar). Kachelsatz dadurch **80 × 80**: Zeilen 1–3 Grundkacheln, Zeilen 4–5 Varianten v2–v4 der Flächen W und O, vier Zellen bewusst leer *[vorläufig]* |
| R-02 Asphalt | ruhig: geglättetes Rauschen, nur N4 mit sparsamen N3-Flecken; kein Splitt N2 mehr |
| R-02 Kleinpflaster | unregelmäßige Steine (Voronoi auf dem Torus, leicht gestreckt), 18 % dunklere Steine, Fuge S1 |
| R-03 Gehweg | unverändert (Vorgabe) |
| R-04 Marktplatzpflaster | kontrastarm: große Natursteine, Fuge S3, Unterkante S3, Licht N6 nur an der Nordwestecke, rauere Steine ohne Licht |
| Bodenmaterialien | je vier Varianten als Kachelgruppe 2 × 2 (1.5, *vorläufig*) |
| R-05 Kleinwagen | rundere Karosserie mit Radlaufverbreiterungen und Taille, Reifenflanken mit Radhausschatten, Front- und Heckscheibe mit Spiegelungen, Dach mit Säulen und gerundeten Ecken, Motorhauben- und Kofferraumfugen, Scheinwerfer, Rückleuchten, Kühlergrill, Spiegel |
| R-06 Spielfigur | natürlichere Silhouette: gerundete Schultern, abgesetzte Arme mit Händen, Kopf mit Haarschatten, Beine angedeutet |
| R-07 Herr Winkel | gleiche Körperform; Geodreieck deutlich: hellblaues Dreieck (W4) mit Skalenlinie (W3) und Kontur unter der rechten Hand |

**Abnahmebilder** (`docs/zahlenheim/grafik-04/referenz/`):
- `r09_assetbogen_1x.png` (248 × 180) und `_4x.png`: alle Assets einschließlich der Bodenvarianten.
- `r09_referenzkomposition_1x.png` (384 × 256, bisheriger Maßstab und Aufbau) und `_4x.png`; Bodenflächen mit Variantenwahl nach Kachelindex.
- `r091_vorher-nachher_komposition_3x.png` (links `202ef5d`, rechts 04.1.1) und `r091_vorher-nachher_assetbogen_3x.png` (oben vorher, unten nachher).
- Einzelvorschauen 4×: `vorschau/`.

**Automatische Prüfung** (`node scripts/assets/pruefen.mjs`, Bericht `pruefbericht.md`): 21 von 21 Assets bestanden; drei Kachelgruppen als Verbund nahtlos; Kachelsatz mit genau den vier vorgesehenen leeren Zellen; Palettendatei vollständig, Reserve unbelegt. Zwei Läufe des Erzeugungsskripts liefern bytegleiche Dateien. Erweiterungen des Prüfskripts: Gruppennaht und Zellregel für Kachelsätze.

**Sichtprüfung durch den Agenten** (1×, 3×, 4×, 12×): Licht von Nordwesten, Schatten nach Südosten; keine Fassaden; Figuren als Kopf und Schultern von oben; Fahrzeug glaubwürdiger als in `202ef5d`; Bodenwiederholung auf der Probefläche nicht mehr auffällig. Restbeobachtungen: Im Kleinpflaster ist bei 1× eine leichte waagrechte Streifung erkennbar; das Geodreieck ist bei 1× ein kleines Merkmal (3–4 Pixel breit), deutlich erst ab der Spielvergrößerung.

**Nutzungsrechte (GR-33):** Externe Prüfung durch ChatGPT am 13.12.2026, vom Game Director übermittelt: OpenAI-Nutzungsbedingungen für Europa, Fassung 16.01.2026 (https://openai.com/policies/eu-terms-of-use/), Abschnitt „Ownership of content“: Rechte am generierten Ergebnis stehen gegenüber OpenAI dem Nutzer zu, soweit gesetzlich zulässig; Rechte Dritter bleiben unberührt. Der Agent hat die Seite nicht selbst abgerufen (Host nicht freigegeben). Im Assetregister für Styleframe C und Porträt eingetragen.

**R-08 Porträt – vorgesehener Ablauf nach Übermittlung der Datei:** auf 128 × 128 übertragen (nächster Nachbar bzw. Rasterrückführung), auf Palette v2 reduzieren (Ziel 16–24 Farben), Pixelraster und Kontur skriptgestützt bereinigen, Farben von Haar, Sakko, Brille und Geodreieck mit R-07 abgleichen; Native und 4×-Vorschau, Manifest- und Registereintrag.

**Offen für den Game Director:**
1. gestalterische Freigabe der nachgebesserten Referenzassets;
2. Bestätigung der Kachelgruppe 2 × 2 als Variantenform (statt vier einzeln nahtloser Kacheln, 1.5);
3. Kachelsatz Dach 80 × 80 mit Verwitterungsvarianten;
4. erneute Übermittlung der Porträtdatei R-08.

## 10. GRAFIK-04.1.2 – Freigabe und Produktionsstandard (13.12.2026)
*Stand von `14b0661` (freigegebener Bildbestand). Nachtrag: R-08 ist mit **GR-38** (GRAFIK-04.1.4) endgültig gestalterisch freigegeben; Aufrufe und Prüfregeln aktuell in Abschnitt 12.*

- **GR-35:** R-01 bis R-07 in der Fassung GRAFIK-04.1.1 sind gestalterisch freigegeben und werden nicht weiter verändert. Die Freigabe umfasst die Kacheldateien, den Dach-Kachelsatz, das Bäckereidach mit Schornstein und Schatten, den Kleinwagen r00, die Spielfigur und Herrn Winkel als Weltfigur.
- **GR-36:** Der überarbeitete Grafikstil ist **Produktionsstandard** für GRAFIK-04.2 und alle folgenden Assets: Ziegelbild mit versetzten Reihen und Verwitterungsvarianten, ruhiger Asphalt, unregelmäßiges Kleinpflaster, kontrastarmes Marktplatzpflaster, Fahrzeugaufbau mit Radlaufverbreiterungen, Scheiben mit Spiegelung und Leuchten, Figurenaufbau mit gerundeten Schultern und abgesetzten Armen, Silhouettenschatten N0 35 %, ausschließlich Palette v2. Die R-Assets dienen als Maßstab für die Prüfliste 4.5. Kachelgruppe 2 × 2 und Dach-Kachelsatz 80 × 80 sind die Ausführungsform der Referenz; ihre technische Eignung im Spiel prüft GRAFIK-05.
- **GR-37 (R-08):** fertiggestellt, nachdem der Game Director die Porträtdatei erneut übermittelt hatte. Gestalterische Freigabe ausstehend.
  - **Nachtrag GR-38 (GRAFIK-04.1.4):** R-08 endgültig gestalterisch freigegeben.
  - KI-Ausgangsbild: `docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png` (ChatGPT, 13.12.2026, 1254 × 1254, aus WebP konvertiert, sonst unbearbeitet). Effektives Raster der Quelle etwa 64 Zellen; Zielraster 128.
  - Verarbeitung: `scripts/assets/grafik-04-1-r08.mjs`, aufgerufen ausschließlich über `node scripts/assets/erzeugen.mjs` (Abschnitt 12.1; ein Direktaufruf wird seit GRAFIK-04.1.4 verweigert) (deterministisch, Node.js, ImageMagick). Jedes Quellpixel geht auf die nächste Farbe einer Porträt-Teilpalette aus Palette v2 (CIELAB). Haut wird nur nach Helligkeit auf H4–H1 abgebildet (die Quelle ist gesättigter als Palette v2), das Sakko auf A7/A5/B1 wie bei R-07. Danach Mehrheitsentscheid je Zielzelle (ohne Mischfarben, Zellrand ausgespart) und Bereinigung isolierter Einzelpixel (Kontur N0 bleibt). Keine Kantenglättung.
  - Ergebnis: `art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png`, 128 × 128, deckend, 18 Farben. Vorschauen in `docs/zahlenheim/grafik-04/referenz/vorschau/` (`_1x`, `_4x`), Abgleich mit der Weltfigur in `r08_abgleich-weltfigur.png`.
  - Abstimmung mit R-07: gleiche Farbträger (Sakko A7/A5/B1, graues Haar N6/N5/N4, Brille N0, Krawatte N1, Hemd N8/N7, Geodreieck W4/W3, Haut H4/H3).
  - Restbeobachtungen: Die Kontur folgt dem etwa 64er-Raster der Quelle und ist dadurch an Kanten 2 px stark. Einzelne N4-Töne im Haar wirken leicht kühl. Unter dem Geodreieck setzt sich die Krawatte nach unten fort, wie in der Quelle.
  - Prüfskript: Für Porträts kommen die Regeln „höchstens 24 Farben“ und „keine isolierten Einzelpixel“ hinzu; Ergebnis bestanden. (Seit GRAFIK-04.1.4: 16–24 Farben.)
- Keine Serienproduktion, keine Spielintegration. GRAFIK-04.2 bleibt bis zum gesonderten Auftrag nicht begonnen.

## 11. GRAFIK-04.1.4 – Technische Korrekturen nach Codex-Review GRAFIK-R01 bis R08 (13.12.2026)
*Historischer Stand von `7a735e5`. Dachnachbarschaften, Randlinienregel, Schattenprüfung und Zielübernahme wurden in GRAFIK-04.1.6 geändert; maßgeblich ist Abschnitt 12.*

**Status:** umgesetzt auf `claude/friendly-davinci-neimal`; Nachprüfung durch Codex ausstehend. **GR-37 (R-08) ist endgültig freigegeben** (GR-38). Alle 22 Produktionsassets und die Palettendateien sind bytegleich zum freigegebenen Stand (`14b0661`). Die zwischenzeitlich ergänzte CI-Änderung (Commit `64bbbdb`) ist auf Anweisung des Game Directors zurückgenommen; `.github/workflows/ci.yml` entspricht wieder `main`. Die CI-Integration der Asset-Prüfung wird gesondert entschieden.

### 11.1 Befehle (aus jedem Verzeichnis aufrufbar, Voraussetzung ImageMagick 6)
| Befehl | Zweck |
|---|---|
| `node scripts/assets/erzeugen.mjs [--ziel <ordner>]` | einziger Einstieg der Erzeugung: Vorprüfung (ImageMagick, Eingaben), Erzeugung in einem leeren temporären Arbeitsordner (`grafik-04-1.mjs`, danach `grafik-04-1-r08.mjs`), Übernahme ins Ziel nur nach vollständigem Erfolg; Standardziel ist das Repository |
| `node scripts/assets/pruefen.mjs [--ziel <ordner>] [--bericht <pfad>]` | Asset-Prüfung des Repositorys oder eines Zielordners |
| `node scripts/assets/regression.mjs [--nur-pixel]` | Produktionsregression in temporären Ordnern, ohne Veränderung eingecheckter Dateien |
| `node scripts/assets/vorher-nachher.mjs` | Abnahmebilder `r091_*` aus Commit `202ef5d` und aktuellem R-09 (braucht die Git-Historie; nicht Teil der Regression) |
| `npx vitest run tests/unit/assets-pipeline.test.ts` | Regression und alle Gegenproben als dauerhafte Tests (22 Tests); ohne ImageMagick übersprungen |

Die Erzeugungsskripte `grafik-04-1.mjs` und `grafik-04-1-r08.mjs` verweigern den direkten Aufruf (Ausgabe nur über den isolierten Arbeitsordner von `erzeugen.mjs`).

### 11.2 Prüfregeln (Stand 04.1.4, historisch – aktuell 12.2)
- **Maße, Palette, Alpha, Dateiname** wie bisher.
- **Kachelgruppen 2 × 2:** Zulässig sind nur Übergänge im Inneren der Einzelkacheln. Die inneren Grenzen (v1|v2, v3|v4, v1/v3, v2/v4) und die äußeren Grenzen (Umbruch des Verbunds) werden getrennt dagegen geprüft; innere Grenzen fließen nicht mehr in die zulässigen Werte ein.
- **Randlinien:** Eine einfarbige Strecke entlang einer Randspalte oder -zeile darf nicht länger sein als die längste Strecke derselben Farbe im Kachelinneren (höchstens 8 px, wenn die Farbe innen fehlt). Gilt für Gruppen und Einzelkacheln.
- **Grenzen der automatischen Nahtprüfung:** Die Übergangsprüfung erkennt nur neue Farbpaare an einer Grenze. Eine Randlinie aus einer Farbe, die im Inneren ohnehin an dieselben Nachbarfarben grenzt (Gegenprobe N3 im Asphalt), fällt ihr nicht auf. Das fängt erst die Randlinienprüfung ab: Ohne sie schlägt die Gegenprobe nicht an (Mutationstest). Nicht erkannt werden weiterhin Muster, die gleich lang wie innere Strecken sind, flächige Helligkeitssprünge zwischen Kacheln ohne neue Farbpaare und die optische Wiederholung über größere Flächen. Diese bleiben Gegenstand der Sichtprüfung (Prüfliste 6–11).
- **Dach-Kachelsatz:** Leere Zellen müssen vollständig Alpha 0 haben (auch keine Schattenpixel). 69 Nachbarkanten werden geprüft; die 12 gemessenen Kantenübergänge des freigegebenen R-01 sind als `kachelsatz.bekannt` eingefroren, jede Änderung ist ein Fehler.
- **Schattengeometrie je Assettyp:** Sprites mit `schattenVersatz` (2, 2): Die Schattenpixel müssen exakt der versetzten Silhouette entsprechen. Gebäudeschatten mit `schattenGebaeude` (176, 144, 4): exakt der Grundriss, um 4 px nach Südosten versetzt, ohne den Grundriss selbst. In Kacheln und deckenden Assets sind keine Schattenpixel zulässig; Schattenpixel ohne Regel sind ein Fehler.
- **Anker:** Ankerpixel deckend, exakter Soll-Begrenzungsrahmen (`rahmen`), Anker in der Rahmenmitte ±1 px (`ankerMitte`).
- **Porträts:** 16–24 Farben (`minFarben`, `maxFarben`), keine isolierten Einzelpixel außer N0.
- **Bestandsabgleich:** Jede Datei unter `art/src/` muss im Manifest stehen, jeder Manifesteintrag muss existieren.
- **Beschädigte Dateien:** werden als Fehler mit Dateipfad gemeldet („PNG nicht lesbar …“), kein Stacktrace.

### 11.3 Korrekturmatrix GRAFIK-R01 bis R08
Testnachweise in `tests/unit/assets-pipeline.test.ts` (alle bestanden, lokal am 13.12.2026).

| Befund | Korrektur | Testnachweis |
|---|---|---|
| R01 (P1) Erzeugung aus leeren Ordnern, zwei Läufe bytegleich | `erzeugen.mjs` erzeugt alles (einschließlich R-08) in einen leeren Arbeitsordner; Manifestfeld `erzeuger`; `regression.mjs` führt zwei vollständige Läufe aus leeren Zielordnern aus und vergleicht sie untereinander (bytegleich) und mit dem Bestand (byte- und pixelgleich, 52 Dateien) | „R01/R08: Produktionsregression …“, „R01: Basiserzeugung besteht die Asset-Prüfung“ |
| R02 (P2) innere und äußere Gruppengrenzen getrennt | `gruppenNaht()`: zulässige Übergänge nur aus dem Kachelinneren, Grenzen innen und außen je Achse gezählt; zusätzlich `randLinien()` | „R02: N0-Linie … x = 15, y = 1…14“ (innen x), „R02: harte Naht an der äußeren Gruppengrenze“, „R02: N3-Randlinie …“, „R02: fehlendes Gruppenteil“; Grenzen dokumentiert in 11.2 |
| R03 (P2) leere Dachzellen Alpha 0, Schattengeometrie | Leerzellenregel auf Alpha > 0; exakte Soll-Masken `schattenVersatz` und `schattenGebaeude` | „R03: Schattenpixel bei (55, 55) in leerer Dachzelle“, „R03: vollständig transparenter Gebäudeschatten“, „R03: isolierter Schattenpixel bei (0, 0)“, „R03: Schattenpixel in deckender Kachel“ |
| R04 (P2) Porträt 16–24 Farben | `minFarben: 16`, `maxFarben: 24` | „R04: vollständig mit N0 gefülltes Porträt“, „R04: isolierter Einzelpixel im Porträt“ |
| R05 (P2) Manifest und Dateibestand, Fahrzeuglage | Bestandsabgleich `art/src/` ↔ Manifest; exakter Rahmen | „R05: zusätzliche Datei art/src/FEHLER.png“, „R05: Fahrzeug um 1 px verschoben“, „… um 3 px verschoben“ |
| R06 (P3) Werkzeuge, Eingaben, beschädigte PNG, keine Teilausgaben | Vorprüfung in `erzeugen.mjs`; `Img.read` meldet beschädigte Dateien mit Pfad; Prüfung der KI-Quelle (quadratisch, ab 512 px); Übernahme erst nach vollständigem Erfolg; Direktaufruf der Erzeuger verweigert | „R06: beschädigte PNG-Datei wird mit Dateipfad gemeldet“, „R06: ohne ImageMagick … Exit-Code 2, Ziel bleibt leer“, „R06: beschädigte KI-Quelle – Abbruch vor dem Schreiben“, „R06: Fehler im zweiten Erzeugungsschritt … keine Teilausgabe“, „R06: Erzeugungsskripte schreiben nicht direkt ins Repository“ |
| R07 (P3) Dokumentation konsolidieren, GR-37 endgültig | dieser Abschnitt, `DECISIONS.md` GR-38, `TASKS.md`, `AGENTS.md`, `CHANGELOG.md`, `TESTING.md`, Prüfbericht, Assetregister (R-08 freigegeben), PR-Beschreibung #37 | Sichtprüfung der Dokumente; Prüfbericht neu erzeugt |
| R08 (P3) Regression und Gegenproben isoliert und dauerhaft | alle Läufe in temporären Verzeichnissen; Hash-Vergleich des Repositorys vor und nach dem Lauf; Gegenproben als Vitest-Tests | „R08: eingecheckte Dateien sind nach allen Läufen unverändert“ sowie alle oben genannten Tests |

Beibehalten aus dem Selbstreview: gemeinsamer `ROOT` (Aufruf aus jedem Verzeichnis), `--bericht` relativ zum Aufrufverzeichnis, Meldung bei fehlendem ImageMagick, `vorher-nachher.mjs`, Abgleichbild `r08_abgleich-weltfigur.png`, Nachbarkantenprüfung im Dach-Kachelsatz.

**Einschränkung:** Die Asset-Tests laufen nur, wenn ImageMagick vorhanden ist. Ob der GitHub-Runner es enthält, zeigt der CI-Lauf (Test ausgeführt oder übersprungen); die CI-Integration bleibt eine gesonderte Entscheidung.

## 12. GRAFIK-04.1.6 – Abschließende technische Nachbesserung (13.12.2026)
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37, Entwurf); Nachprüfung durch Codex ausstehend. Grundlage: Codex-Nachreview GRAFIK-04.1.5 (CHANGES REQUESTED, 3 × P2, 3 × P3) und Entscheidungen des Game Directors (GR-39). Alle 22 Produktionsassets, beide Palettendateien und das gesamte Verzeichnis `art/` sind bytegleich zum freigegebenen Stand `14b0661`; es wurde kein Pixel verändert. Keine Änderung unter `.github/`, am Deployment-Gate oder an Branch-Schutzregeln in diesem Schritt; die CI-Integration ist mit GRAFIK-04.1.7 umgesetzt (12.6). Alle Referenzassets R-01 bis R-08 sind gestalterisch endgültig freigegeben (GR-35, GR-38).

### 12.1 Befehle (Stand 04.1.6, historisch – aktuell 12.12)
| Befehl | Zweck |
|---|---|
| `node scripts/assets/erzeugen.mjs [--ziel <ordner>]` | **einziger Einstieg der Erzeugung** (Standardziel: Repository). Ablauf in 12.4 |
| `node scripts/assets/pruefen.mjs [--ziel <ordner>] [--bericht <pfad>]` | Asset-Prüfung des Repositorys oder eines Zielordners |
| `node scripts/assets/regression.mjs [--nur-pixel]` | Produktionsregression: zwei vollständige Läufe aus leeren Zielordnern, Vergleich untereinander (bytegleich) und mit dem eingecheckten Bestand, Asset-Prüfung, Repository vor/nach per Hash unverändert |
| `node scripts/assets/vorher-nachher.mjs` | Abnahmebilder `r091_*` (braucht die Git-Historie; nicht Teil der Regression) |
| `VITEST_MAX_WORKERS=1 npx vitest run tests/unit/assets-pipeline.test.ts` | Regression und alle Gegenproben (47 Tests); lokal ohne ImageMagick übersprungen und ausgewiesen – ein übersprungener Lauf ist kein Abnahmenachweis; in der CI Pflicht (12.6) |

`scripts/assets/grafik-04-1.mjs` und `scripts/assets/grafik-04-1-r08.mjs` sind interne Erzeugungsschritte und verweigern den Direktaufruf. Die Prüfregeln liegen als reine Funktionen in `scripts/assets/lib/regeln.mjs` (gemeinsam für `pruefen.mjs` und die Tests).

### 12.2 Prüfregeln (aktueller Stand)
- **Maße, Palette, Alpha, Dateiname, Kachelgruppen 2 × 2, Leerzellen, Anker, Bestandsabgleich, beschädigte Dateien:** wie 11.2.
- **Dachnachbarschaften (GRAFIK-N01):** Die zulässigen Nachbarschaften werden aus den freigegebenen Dachkompositionen abgeleitet (`kachelsatz.kompositionen` im Manifest; Belegung aus `dachBelegung()` in `scripts/assets/grafik-04-1/dach.mjs`, dieselbe Funktion, die das Dach erzeugt). Für das Bäckereidach 176 × 144: 99 Dachzellen, 178 gemeinsame Kanten, **53 gerichtete Nachbarschaftstypen**, alle geprüft. Eine neue Dachvariante wird als Komposition eingetragen; ihre Nachbarschaften folgen daraus. Ein Kantenübergang, dessen Farbpaar in keiner der beiden Zellen innen in derselben Achse vorkommt, ist nur zulässig, wenn er **exakt** im eingefrorenen Katalog `kachelsatz.ausnahmen` steht (Zellpaar als Lage im Kachelsatz, Achse, Pixelposition t entlang der Kante, gerichtetes Farbpaar). Zusätzlich wird jeder Katalogeintrag pixelgenau im Kachelsatz nachgemessen: Ändert sich Farbe oder Lage einer Ausnahme, ist das ein Fehler, auch bei gleichbleibender Anzahl. Der Katalog wird nie automatisch erweitert und gilt nur für die freigegebene Referenz R-01.
- **Randlinien-Heuristik (GRAFIK-N04):** Eine einfarbige Strecke entlang einer Randspalte oder -zeile einer Kachel ist unzulässig, wenn (1) sie länger ist als die längste innere Strecke derselben Farbe in derselben Achse (0, wenn die Farbe innen fehlt) **und** (2) mindestens **8 px** lang ist. Kürzere Strecken lässt nur diese Heuristik zu; Nahtprüfung, Gruppengrenzen und alle anderen Regeln bleiben wirksam (Gegenprobe: N0-Linie mit 7 px wird von der Nahtprüfung erkannt). Die Heuristik ist keine vollständige optische Qualitätsprüfung.
- **Grenzen der automatischen Nahtprüfung:** Nicht erkannt werden Randmuster unter 8 px bzw. nicht länger als innere Strecken, flächige Helligkeitssprünge zwischen Kacheln ohne neue Farbpaare und auffällige Wiederholungsmuster über größere Flächen. Sie bleiben Gegenstand der Sichtprüfung (Prüfliste 6–11).
- **Schattenprüfung (GRAFIK-N03):** Berechnet wird die vollständige mathematische Schattenmaske einschließlich der Pixel außerhalb des Bildrahmens; getrennt ausgewiesen werden vollständige Maske, sichtbare Pixel, abgeschnittene Pixel sowie fehlende und überzählige Schattenpixel im Rahmen. Bei **Figuren** (`schattenBeschnitt: true`) ist der Beschnitt des Schlagschattens am festen Rahmen 16 × 24 zulässig und wird im Prüfbericht als „regelkonformer Beschnitt am Figurenrahmen“ ausgewiesen; Rahmen, Versatz (2, 2) und Schattenfarbe N0 mit Alpha 89 bleiben unverändert. Bei **Fahrzeugen und Gebäuden** ist Beschnitt ein Fehler („Schattenbeschnitt unzulässig“).

| Asset | Vollständige Maske | Sichtbar | Abgeschnitten |
|---|---:|---:|---:|
| Kleinwagen r00 | 118 | 118 | 0 |
| Spielfigur | 38 | 28 | 10 (zulässig) |
| Herr Winkel (Weltfigur) | 38 | 24 | 14 (zulässig) |
| Gebäudeschatten Bäckerei | 1264 | 1264 | 0 |

- **Porträts:** 16–24 Farben; Grenzwerte 15/16/24/25 als Tests abgesichert.

### 12.3 Dachausnahmen (eingefroren, R-01)
| Zellpaar (Kachelsatz) | Achse | t | Farbpaar | an genutzter Nachbarschaft |
|---|---|---:|---|---|
| (4,1) → (4,1) | y | 3 | R1 > R2 | ja |
| (4,1) → (4,1) | y | 11 | R1 > R2 | ja |
| (0,3) → (1,1) | y | 14 | R3 > R4 | nein |
| (0,3) → (1,2) | y | 14 | R3 > R4 | nein |
| (0,3) → (0,3) | y | 14 | R3 > R4 | nein |
| (0,4) → (3,1) | y | 14 | R2 > R3 | nein |
| (0,4) → (3,2) | y | 14 | R2 > R3 | nein |
| (0,4) → (0,4) | y | 14 | R2 > R3 | nein |
| (1,1) → (2,3) | y | 13 | R5 > R3 | nein |
| (2,3) → (2,3) | y | 13 | R5 > R3 | nein |
| (3,1) → (2,4) | y | 13 | R4 > R2 | nein |
| (2,4) → (2,4) | y | 13 | R4 > R2 | nein |

**Befund bei der Umstellung (dokumentiert, nicht eigenmächtig aufgelöst):** Die zwölf Ausnahmen stammen aus der früheren, von Hand gelisteten Paarliste (69 Paare). Von ihnen liegen nur die beiden Übergänge (4,1) → (4,1) an Nachbarschaften, die im Bäckereidach tatsächlich vorkommen; die übrigen zehn betreffen Zellpaare, die in keiner freigegebenen Komposition aneinanderstoßen. An den 16 bisher ungeprüften, tatsächlich verwendeten Nachbarschaftstypen trat keine weitere Ausnahme auf. Alle zwölf Einträge bleiben im Katalog, werden akzeptiert und pixelgenau nachgemessen; der Katalog wurde weder erweitert noch gekürzt. Ob die zehn ungenutzten Einträge entfallen sollen, entscheidet der Game Director.

### 12.4 Sichere Zielübernahme (GRAFIK-N02)

> **Ersetzt durch GR-54 (12.12):** historischer Stand der automatischen Übernahme.
`erzeugen.mjs` arbeitet in dieser Reihenfolge: (1) Werkzeuge und Eingaben prüfen, (2) vollständigen Bestand im temporären Arbeitsordner erzeugen, (3) vollständige Asset-Prüfung im Arbeitsordner (bei Fehlern keine Übernahme, Befunde in der Meldung), (4) Zielkonflikte vor jeder Änderung prüfen (Verzeichnis an einem Dateipfad, Datei an einem Ordnerpfad), (5) Übernahme mit Rücksicherung: vorhandene Zieldateien werden gesichert, jede Datei über eine temporäre Datei und `rename` geschrieben, (6) bei einem Fehler gesicherte Dateien zurückschreiben, neu angelegte Dateien und Ordner entfernen, (7) Arbeitsordner und Sicherung in jedem Fall entfernen. Keine zusätzliche Bibliothek. *(Stand 04.1.6, historisch: Testhaken `GMA_ASSET_TEST_UEBERNAHME_FEHLER`; seit 04.1.9 entfernt, siehe 12.7.)*

### 12.5 Korrekturmatrix GRAFIK-N01 bis N05
Testnachweise in `tests/unit/assets-pipeline.test.ts` (lokal mit ImageMagick ausgeführt: 47 von 47 bestanden, 0 übersprungen).

| Befund | Korrektur | Testnachweis |
|---|---|---|
| N01 (P2) Dachnachbarschaften | Ableitung aus `dachBelegung()` (53 Typen statt 37 handgelisteter), exakter Ausnahmekatalog (12 Einträge, Position und Farbpaar), Nachmessung jedes Katalogeintrags | „N01: Abdeckung – 99 Dachzellen, 178 Kanten, 53 … Belegung entspricht dem Asset“, „N01: alle 53 Nachbarschaftstypen werden tatsächlich geprüft“, „N01: Gegenprobe 1 – Pixel (15, 49) …“, „N01: Gegenprobe 2 – Pixel (14, 63) …“, „N01: Gegenprobe 3 – die zwölf freigegebenen Ausnahmen …“ |
| N02 (P2) sichere Zielübernahme | Asset-Prüfung im Arbeitsordner vor der Übernahme, Konfliktprüfung, Übernahme mit Rücksicherung, Aufräumen | „N02: Gegenprobe 1“ bis „Gegenprobe 5“ (Bestands- und Hashvergleich einschließlich Verzeichnissen und beider Palettendateien) |
| N03 (P2) Schattenbeschnitt | vollständige Maske außerhalb des Rahmens, getrennte Werte, Beschnitt nur bei Figuren zulässig | „N03: Gegenprobe 1“ bis „Gegenprobe 5“ |
| N04 (P3) Randlinienregel | Grenze = innere Maximallänge (0 ohne inneres Vorkommen) und Mindestlänge 8 px, in Code und Dokumentation vereinheitlicht | „N04: …“ (7, 8, 14 px N3; 14 px N0; 7 px N0 durch Nahtprüfung erkannt; bestehende Gruppen bestehen) |
| N05 (P3) Dokumentation | Status, Nachtrag GR-38, Einstieg `erzeugen.mjs`, historische Kennzeichnung der Abschnitte 8–11, dieser Abschnitt; `DECISIONS.md` GR-39, `TASKS.md`, `AGENTS.md`, `TESTING.md`, `CHANGELOG.md`, Prüfbericht, PR-Beschreibung | Sichtprüfung; Prüfbericht neu erzeugt |
| Ergänzung | Porträtgrenzwerte | „Porträt mit 15/16/24/25 Farben …“ |
| N06 (CI-Integration) | in GRAFIK-04.1.6 ausgeklammert, mit GRAFIK-04.1.7 umgesetzt (12.6, GR-40) | CI-Lauf des finalen HEAD: Protokollzeile `[asset-pipeline] 47 Asset-Pipeline-Tests ausgeführt`, Pflichttest bestanden |

### 12.6 GRAFIK-04.1.7 – Verbindliche CI-Integration (GRAFIK-N06, GR-40)
- Job `checks` auf festem Runner `ubuntu-24.04`; Schritt „ImageMagick 6 bereitstellen und prüfen“ (apt-Paket `imagemagick`, Prüfung von `convert` und `identify` auf Hauptversion 6, Protokoll der Werkzeugversionen). Lokale Referenz und Runner nutzen dieselbe Paketquelle (Ubuntu 24.04, ImageMagick 6.9.12-98); Bytegleichheit bleibt Kriterium.
- **Referenzumgebung für Bytegleichheit** (CI-Lauf 51149681589 auf `d0a83bf`, 22.12.2026, alle Asset-Tests bestanden): Ubuntu 24.04.5, `imagemagick` und `imagemagick-6.q16` 8:6.9.12.98+dfsg1-5.2build2, `libpng16-16t64` 1.6.43-5ubuntu0.7, `zlib1g` 1:1.3.dfsg-3.1ubuntu2.3. Mit 6.9.11-60 (Debian Bookworm) weichen neun GIFs der Serie in den Bytes ab, nicht in Pixeln oder Bilddauern (Codex-Review T01).
- `GMA_ASSET_TESTS_PFLICHT: '1'` im Schritt `npm test`: Asset-Tests werden nicht übersprungen; fehlendes oder inkompatibles ImageMagick lässt die Vorbereitung bzw. den Pflichttest scheitern.
- Lokal ohne ImageMagick: ausgewiesener Skip (eigener übersprungener Test mit Hinweis), kein Abnahmenachweis.
- Keine zusätzliche Regression, kein neuer Job; Gate, Ergebnislogik, Schnellpfad, Pages und Browser-Matrix unverändert.

### 12.7 GRAFIK-04.1.9 – Restbefunde des Codex-Reviews GRAFIK-04.1.8 (GR-41)
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); bereit für das unabhängige Abschlussreview GRAFIK-04.1.10 (Codex), **nicht** unabhängig technisch freigegeben. Alle 22 Referenzassets, beide Palettendateien und `art/` bytegleich zu `14b0661`.
- **N01 Dachausnahmen an Kompositionen gebunden:** Jede Komposition in `kachelsatz.kompositionen` nennt in `freigabe` ausdrücklich die Kantenausnahmen, die für sie gelten (Bäckerei: die beiden Übergänge (4,1) → (4,1), t = 3 und 11). Eine gemessene Ausnahme ist nur zulässig, wenn sie in der Freigabe **dieser** Komposition und im eingefrorenen Katalog steht. Keine Vererbung, auch nicht der in der Bäckerei genutzten Ausnahmen; eine Freigabe außerhalb des Katalogs ist ein Fehler. Alle zwölf Katalogeinträge werden weiter pixelgenau nachgemessen.
- **N02 Übernahme:** neu in `scripts/assets/lib/uebernahme.mjs`. Temporäre Dateien heißen `<datei>.gma-neu-<pid>-<zufall>` und werden exklusiv angelegt (`COPYFILE_EXCL`); bereinigt werden nur eigene. Fremde Dateien und Verzeichnisse (auch `*.gma-neu`) bleiben unberührt. Bereinigung und Rücksicherung laufen unabhängig; jeder Wiederherstellungsschritt wird einzeln versucht. „wiederhergestellt“ wird nur gemeldet, wenn alles gelang; sonst lautet die Meldung „Rücksicherung UNVOLLSTÄNDIG … Sicherung erhalten: <pfad>“, und die Sicherung bleibt. Der CLI-Testhaken ist entfernt; Störungen sind nur über die Funktion `uebernehmen(…, stoerung)` in Tests erreichbar.
- **Tests:** 56 Asset-Tests (plus CI-Pflichttest). Neu: Bäckerei besteht, neue Komposition 80 × 64 ohne Freigabe abgelehnt (ungenutzte und genutzte Referenzausnahmen), keine Übertragung der Bäckereiausnahmen, Freigabe außerhalb des Katalogs abgelehnt; vorbestehendes `.gma-neu`-Verzeichnis und `.gma-neu`-Datei (bei Erfolg und Abbruch), Abbruch nach 5 Dateien, Bereinigungsfehler, Rücksicherungsfehler mit erhaltener Sicherung, alte Umgebungsvariable wirkungslos.


### 12.8 GRAFIK-04.1.11 – Befunde des Reviews GRAFIK-04.1.10 (GR-44)

> **Ersetzt durch GR-54 (12.12):** historischer Stand der automatischen Übernahme.
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); unabhängige Nachprüfung ausstehend, **nicht** technisch freigegeben. N01, alle 22 Referenzassets, beide Palettendateien und `art/` unverändert (bytegleich zu `14b0661`).
- **N02 Eigentümerschaft bei der Rücksicherung:** `uebernehmen()` hält vor dem Ersetzen den Dateizustand jeder Zieldatei fest (Gerät, Inode, ctime, Größe) und nach der Installation den Zustand der eigenen Fassung. Neue Zieldateien werden mit `link()` exklusiv angelegt (scheitert, wenn ein konkurrierender Schreiber die Datei inzwischen angelegt hat); vorhandene werden nur ersetzt, wenn sie seit der Sicherung unverändert sind. Die Rücksicherung fasst nur Dateien an, die nachweislich noch die eigene Fassung sind; Rückschreiben erfolgt über eine exklusive temporäre Datei und `rename`. Fremde oder zwischenzeitlich veränderte Dateien werden weder gelöscht noch überschrieben, sondern als unvollständige Wiederherstellung gemeldet.
- **Verzeichnisrücksicherung:** Fehler beim Entfernen selbst angelegter Verzeichnisse werden nicht mehr verschluckt („Verzeichnis …: enthält fremden Inhalt, nicht entfernt“); die Meldung lautet dann „Rücksicherung UNVOLLSTÄNDIG … Sicherung erhalten: <pfad>“, der Prozess endet mit Fehlerstatus, die Sicherung bleibt erhalten.
- **Grenze:** Zwischen Zustandsprüfung und `rename`/`unlink` bleibt ein kurzes Zeitfenster (Node.js bietet keine portablen Dateisperren). Konkurrierende Schreiber sind im Projekt nicht vorgesehen; alle prüfbaren Fälle werden erkannt.
- **Regressionstests (60 Asset-Tests plus CI-Pflichttest):** Review-Gegenprobe 1 (konkurrierender Schreiber legt eine noch nicht übernommene Zieldatei an: nicht gelöscht, angelegtes Verzeichnis mit Fremdinhalt gemeldet, Sicherung erhalten), Review-Gegenprobe 2 (bereits übernommene Datei wird fremd überschrieben: nicht zurückgesetzt, Sicherung mit Altinhalt erhalten), fremde Änderung vor dem Ersetzen, Verzeichnisfehler nicht verschluckt. Alle vier scheitern gegen den Stand von GRAFIK-04.1.9 (Mutationsnachweis).
- **Styleguide:** veralteter Ist-Stand in `docs/grafik/STYLE_GUIDE_ZAHLENHEIM.md` (keine Pixel-Art-Assets, keine Palettendatei) korrigiert.

### 12.9 GRAFIK-04.1.12 – Transaktionale Zielübernahme (GR-48)

> **Ersetzt durch GR-54 (12.12):** historischer Stand der automatischen Übernahme.
> Architektur weiterhin gültig; Bereinigung und Status (Punkt 6) sind durch 12.11 (GR-53) ersetzt.

**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); unabhängige Nachprüfung ausstehend, **nicht** technisch freigegeben. N01, alle 22 Referenzassets, beide Palettendateien und `art/` bytegleich zu `14b0661`. Ersetzt die Übernahmebeschreibung aus 12.7 und 12.8.

**Fehlerursachen (zweites Review):** Die Fassung aus 12.8 stellte Eigentümerschaft nachträglich per `lstat` fest. Was unmittelbar nach `rename` an den Pfad gesetzt wurde, galt als eigene Fassung; zwischen letzter Prüfung und Rückschreiben per `rename` konnte eine fremde Fassung überschrieben werden. Die Installation war erst nach dem Entfernen der temporären Datei erfasst, ein Fehler dazwischen ließ eine installierte Datei ohne Protokolleintrag zurück. Verzeichnisse wurden ohne Identitätsprüfung entfernt, und `stat`/`copyFile` folgten Symlinks.

**Architektur:**
1. **Vorprüfung ohne Änderung:** relative Pfade ohne `..`, Quellen reguläre Dateien; Symlinks als Ziel, Pfadbestandteil oder Zieldatei werden abgelehnt; Identität und SHA-256 jeder vorhandenen Zieldatei werden festgehalten.
2. **Exklusive Übernahme:** Sperrdatei `ziel/.gma-uebernahme.lock` (`O_EXCL`); eine vorhandene Sperre bricht ohne Änderung ab.
3. **Staging und Protokoll:** Transaktionsordner `ziel/.gma-uebernahme-XXXXXX` (gleiches Dateisystem) mit `neu/`, `alt/`, `quarantaene/` und `protokoll.jsonl` (`fsync` je Eintrag). Die Staging-Datei bleibt bis zum Ende verlinkt; ihr Inode kann von keiner anderen Datei belegt werden. Eigentumsnachweis ist (Gerät, Inode) dieser Datei **und** der SHA-256 der Quelle (erkennt auch das Überschreiben im selben Inode).
4. **Je Datei:** fehlende Ordner mit `mkdir` (sofort erfasst, dann über einen offenen Deskriptor identifiziert); vorhandene Zieldatei per `rename` nach `alt/` verschoben und dort gegen die Vorprüfung verglichen (sonst Abbruch „konkurrierender Schreiber“); Installation per `link` (exklusiv, überschreibt nie). Jeder gelungene Schritt wird sofort erfasst, bevor ein weiterer fehleranfälliger Schritt folgt.
5. **Rücksicherung:** installierte Datei per `rename` in die Quarantäne, dort Identität und Inhalt prüfen; nur die eigene Fassung bleibt dort, eine fremde wird exklusiv zurückgelegt. Originale werden exklusiv zurückverlinkt (`link`, Symlinks per `symlink`); ist der Pfad fremd belegt, bleibt die fremde Datei und das Original in der Sicherung. Eigene Ordner werden nur entfernt, wenn sie nach Identität noch die eigenen und leer sind.
6. **Ergebnis:** vollständig → Transaktionsordner und Sperre entfernt, „wiederhergestellt (n Dateien zurückgeschrieben, m neue entfernt)“. Unvollständig → „Rücksicherung UNVOLLSTÄNDIG (…). Sicherung erhalten: <Transaktionsordner>“, Fehlerstatus, Originale unter `alt/`, Protokoll erhalten.

**Grenzen (keine weitergehende Garantie):** Node.js bietet weder Dateisperren noch `renameat2`/`openat`; zwischen Prüfung und Systemaufruf bleibt ein Zeitfenster im Mikrosekundenbereich. Die Architektur legt es so, dass kein Dateiinhalt verloren geht (Dateien werden nur exklusiv angelegt oder in private Ordner verschoben, nie überschrieben oder ungeprüft gelöscht). Im Restfenster vor `rmdir` könnte allenfalls ein in genau diesem Augenblick eingesetzter, ebenfalls leerer fremder Ordner entfernt werden. Nicht erkennbar sind Schreiber mit offen gehaltenem Deskriptor und ein während der Übernahme durch einen Symlink ersetzter Pfadbestandteil. Die Sperre koordiniert nur dieses Skript; nach einem Absturz bleiben Sperre und Transaktionsordner zur Sichtung liegen. Die Zieldatei-Semantik bleibt: Eine zum Zeitpunkt der Vorprüfung vorhandene Datei wird bei Erfolg ersetzt.

**Regressionstests:** `tests/unit/assets-uebernahme.test.ts` (19, siehe `TESTING.md`) und die Übernahmetests mit echten Assets in `assets-pipeline.test.ts` (60).

### 12.10 GRAFIK-04.1.13 – Fehlerbehandlung der Zielübernahme (GR-52)

> **Ersetzt durch GR-54 (12.12):** historischer Stand der automatischen Übernahme.
> Historischer Stand; die Bereinigungsstrategie ist durch 12.11 (GR-53) ersetzt.

**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); gezielte unabhängige Nachprüfung ausstehend, **nicht** technisch freigegeben. Kein Umbau der Architektur aus 12.9; N01, alle 22 Referenzassets, beide Palettendateien und `art/` bytegleich zu `14b0661`.

**Fehlerursachen (drittes Review, P2):**
- **Sperrinitialisierung:** Die Sperrdatei wurde per `openSync('wx')` vor dem geschützten Hauptblock angelegt; ein Fehler bei `fstatSync` oder beim Schreiben der Kennung ließ eine verwaiste Sperre zurück.
- **Fehlerpfad:** Der Protokolleintrag `rueck-unvollstaendig` lag ungeschützt vor der Bereinigung und der Diagnose. Bei defektem Journal brach der Fehlerpfad mit dem rohen E/A-Fehler ab: Sperre und Transaktionsordner blieben liegen, Rücksicherungsfehler und Sicherungspfad wurden nicht gemeldet. Ein Fehler vor dem Staging (z. B. bei `mkdtemp`) wurde fälschlich als „Rücksicherung UNVOLLSTÄNDIG (0 Fehler)“ gemeldet.
- **Bereinigung:** Ein Fehler beim Schließen des Journaldeskriptors übersprang alle folgenden Schritte (Transaktionsordner, Sperre); ein Fehler beim Schließen des Sperrdeskriptors verdeckte den eigentlichen Rücksicherungsstatus.

**Lösung:**
1. Jede erfolgreich angelegte Sperre wird kontrolliert abgeschlossen (`sperreFreigeben()`), auch wenn ihre Initialisierung scheitert. Entfernt wird sie nur, wenn ihre Identität (Gerät, Inode über den offenen Deskriptor) als eigene nachgewiesen ist; eine nicht nachweisbare oder ausgetauschte Sperre bleibt liegen und wird mit Pfad gemeldet.
2. Die Rücksicherung, der Protokolleintrag `rueck-unvollstaendig` und jeder Bereinigungsschritt (Journal schließen, Transaktionsordner, Sperre entfernen, Sperrdeskriptor schließen, eigene Arbeitsordner) sind einzeln abgesichert; Fehler werden gesammelt, nachfolgende sichere Schritte laufen weiter.
3. Die Meldung nennt immer den ursprünglichen Fehler, die Rücksicherungsfehler, zusätzliche Journalfehler und Bereinigungsfehler. Bei unvollständiger Rücksicherung bleiben Sicherung und Transaktionsordner erhalten, und der tatsächliche Pfad wird ausgegeben – auch bei defektem Journal. „wiederhergestellt“ wird nur gemeldet, wenn die Rücksicherung ohne Problem abgeschlossen ist; ein Journal- oder Bereinigungsfehler erscheint dann zusätzlich als Hinweis.
4. Fehler vor dem Staging werden als „Übernahme fehlgeschlagen vor dem Staging … Ziel unverändert“ gemeldet.

**Grenzen:** Wie 12.9. Eine Sperre, deren Identität nicht festgestellt werden konnte (Fehler bei `fstat`), bleibt liegen und muss nach Sichtung von Hand entfernt werden; das ist beabsichtigt, weil eine nicht nachweisbar eigene Datei nicht gelöscht wird. Ist das Journal defekt, endet es am letzten erfolgreich geschriebenen Eintrag; maßgeblich ist dann die ausgegebene Meldung.

**Regressionstests:** `tests/unit/assets-uebernahme.test.ts` (27, davon 8 neue E/A-Fehlerproben; siehe `TESTING.md`).

### 12.11 GRAFIK-04.1.14 – Fehler- und Bereinigungsstrategie (GR-53)

> **Ersetzt durch GR-54 (12.12):** historischer Stand der automatischen Übernahme.
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); unabhängige Nachprüfung ausstehend, **nicht** technisch freigegeben. Ersetzt die Bereinigungsbeschreibung aus 12.9 (Punkt 6) und 12.10. N01, alle 22 Referenzassets, beide Palettendateien und `art/` bytegleich zu `14b0661`.

**Leitsatz des Game Directors:** Datenerhalt vor automatischer Bereinigung, Einfachheit vor Vollautomatisierung. Ein zurückgelassener temporärer Ordner ist akzeptabel, eine gelöschte fremde Datei nicht.

**Fehlerursachen (viertes Review):** Die Bereinigung entschied nach Pfaden statt nach nachgewiesener Eigentümerschaft. `rmSync(tx, { recursive: true })` löschte einen bereits vorher ausgetauschten Transaktionsordner samt fremdem Inhalt (P1); die CLI löschte ihren Arbeitsordner ebenfalls rekursiv, und ein Fehler im `finally` verdrängte Primärfehler, Rücksicherungsstatus und Sicherungspfad (P2). Zielordner und Sperre wurden außerhalb des gemeinsamen Fehlerblocks angelegt, Deskriptorfehler beim Schließen wurden verschluckt, und der Wiederherstellungsstatus stand fest, bevor die verzögerte Ordnerbereinigung lief (P2). Rückgabewerte von `writeSync` blieben ungeprüft (P3).

**Strategie (eine Regel, eine Abschlussstelle):**
1. **Eine Löschregel:** Entfernt wird nur, was die Übernahme selbst angelegt hat und was beim Entfernen über einen noch offenen Deskriptor als dieselbe Datei bzw. derselbe Ordner nachgewiesen ist (Gerät, Inode; solange der Deskriptor offen ist, kann der Inode nicht neu vergeben werden). Keine rekursive Löschung im gesamten Produktionspfad; Ordner einzeln per `rmdir` (scheitert bei fremdem Inhalt). Der Nachweis gilt für jeden Eintrag einzeln, nicht nur für den Wurzelordner.
2. **Sofortige Erfassung:** Jede angelegte Ressource (Zielordner, Sperre, Transaktionsordner, Unterordner, Protokoll, Staging-Dateien, Sicherungen, Quarantäne) steht unmittelbar nach dem Anlegen in einer zentralen Liste. Staging-Dateien werden exklusiv angelegt und selbst geschrieben (statt `copyFile`), ihr Deskriptor ist der Eigentumsnachweis. Quarantänenamen liegen in je einem neu angelegten eigenen Ordner, `rename` überschreibt dort nichts Fremdes.
3. **Ein Fehlerblock, ein Abschluss:** Zielordner, Sperre, Staging und Übernahme liegen in einem `try`; `abschliessen()` ist für Erfolg und Fehler dieselbe Stelle. Datei-, Verzeichnis- und Bereinigungsprobleme werden getrennt gesammelt, jeder Schritt einzeln abgesichert; der Status steht erst nach allen Schritten fest.
4. **Datenerhalt:** Bei unvollständiger Rücksicherung wird der Transaktionsordner gar nicht angefasst. Fremde Fassungen bleiben zusätzlich in der Quarantäne. Nicht nachweisbare, ausgetauschte oder fremd befüllte Einträge bleiben und werden mit Pfad gemeldet.
5. **Ehrlicher Status:** „wiederhergestellt“ nur, wenn Datei- und Verzeichnisbestand dem Ausgangszustand entsprechen. Erfolg (Rückgabe, Exit 0) nur bei vollständiger Bereinigung; sonst „abgeschlossen, Bereinigung unvollständig“ mit Pfad. Ausnahmen tragen `status` (`unveraendert`, `wiederhergestellt`, `unvollstaendig`, `bereinigung-unvollstaendig`) und `sicherung`.
6. **Vollständiges Schreiben:** `vollSchreiben()` wertet den Rückgabewert aus, setzt Teilwrites fort, bricht bei Nullfortschritt ab (keine Endlosschleife) und nennt nach einem Teilwrite die geschriebenen Bytes. Ein defektes Protokoll wird nie weiter beschrieben.
7. **CLI und Hilfsskripte:** `erzeugen.mjs`, `regression.mjs` und `vorher-nachher.mjs` nutzen `lib/arbeitsordner.mjs`: Deskriptor auf den Wurzelordner, Bestandsaufnahme unmittelbar nach dem erzeugenden Schritt, Entfernen nur erfasster, unveränderter Einträge (Identität, Typ, Größe). Primärfehler und Bereinigungsfehler werden getrennt ausgegeben; Exit 0 nur bei Erfolg mit vollständiger Bereinigung.

**Vereinfachungen gegenüber 12.9/12.10:** kein `rmSync`, kein `copyFile`, keine nachträgliche Inhaltsprüfung per `readdir`, keine Sonderfälle für verwaiste Sperren und den Fehler vor dem Staging; eine Löschfunktion (`entfernen`), eine Schließfunktion (`schliessen`), eine Statusbestimmung (`abschliessen`) statt verteilter Teilbereinigungen (`aufgebenOrdner`, `sperreFreigeben`, `schliessen(vollstaendig)`).

**Fehlerfallmatrix (Produktionspfad `erzeugen.mjs` → `uebernehmen`):**

| Operation (Ressource) | Fehler vor der Ausführung | Fehler eines Folgeschritts danach | Zustand, Sicherung, Eigentum | Weitere sichere Schritte | Endstatus |
|---|---|---|---|---|---|
| `lstat`, `read` (Vorprüfung) | Abbruch ohne Änderung | – | nichts angelegt | keine | `unveraendert` |
| `mkdir` (Zielordner) | `EEXIST`: fremd, nicht erfasst; sonst Abbruch | `open`/`fstat` scheitert | Ordner erfasst, ohne Deskriptor nicht nachweisbar | übrige eigene Ordner per `rmdir` | `unveraendert` bzw. `unvollstaendig` (Ordner bleibt, gemeldet) |
| `open` `wx` (Sperre) | `EEXIST`: gesperrt; sonst Abbruch | `fstat`/Schreiben scheitert | Sperre erfasst; ohne Identität bleibt sie (Handentfernung) | Zielordner entfernen | `unveraendert` (+ Hinweis) |
| `mkdtemp` (Transaktionsordner) | Abbruch vor dem Staging | `open` scheitert | Ordner ohne Nachweis | Sperre, Zielordner | `unveraendert` bzw. `wiederhergestellt` + Bereinigungsfehler, Ordner zur Sichtung |
| `open` `wx`, `write`, `fsync` (Protokoll, Staging) | Abbruch | Teilwrite, Nullfortschritt, E/A-Fehler | Datei erfasst mit Deskriptor | Rücksicherung, eintragsweise Bereinigung | `wiederhergestellt` |
| `rename` (Ziel → Sicherung) | `ENOENT`: konkurrierender Schreiber | Vergleich mit Vorprüfung scheitert | Original in `alt/`, sofort erfasst | Rücksicherung per `link`/`symlink` | `wiederhergestellt` oder `unvollstaendig` (Sicherung erhalten) |
| `link` (Installation) | `EEXIST`: fremd, nie überschrieben | Protokoll/Folgeschritt scheitert | Installation sofort erfasst | Rücknahme per `rename` in eigene Quarantäne | `wiederhergestellt` |
| `rename` (Ziel → Quarantäne) | `ENOENT`: nichts zu entfernen | Identität/Inhalt fremd | fremde Fassung exklusiv zurück, Kopie bleibt | Sicherung bleibt | `unvollstaendig` |
| `link`/`symlink` (Rücksicherung) | `EEXIST`: fremd belegt, nicht überschrieben | – | Original bleibt in `alt/` | Transaktionsordner unangetastet | `unvollstaendig` (Sicherungspfad) |
| `rmdir` (eigener Zielordner) | `ENOTEMPTY`/ausgetauscht: bleibt | – | fremder Inhalt erhalten | übergeordnete Ordner bleiben (still) | `unvollstaendig` |
| `rmdir` (verzögert: Ziel selbst) | scheitert nach entferntem Transaktionsordner | – | Dateibestand zurück, Ordner bleibt | keine | `unvollstaendig` (nicht „wiederhergestellt“) |
| `unlink`/`rmdir` (Transaktionsordner, eintragsweise) | Eintrag ausgetauscht/fremd: bleibt | – | fremde Einträge und Ordner erhalten | übrige eigene Einträge | Erfolg → `bereinigung-unvollstaendig`, Rücksicherung → `wiederhergestellt` + Bereinigungsfehler; Pfad zur Sichtung |
| `unlink` (Sperre) | ausgetauscht/Fehler: bleibt | – | fremde Sperre unangetastet | Zielordner, die sie enthalten, bleiben | wie oben, mit Hinweis |
| `close` (jeder Deskriptor) | – | Schließfehler | Entfernen ist vorher erfolgt | alle Folgeschritte laufen | nie Erfolg ohne Meldung |
| `readdir`, `lstat`, `unlink`, `rmdir` (CLI-Arbeitsordner) | Wurzel ausgetauscht: nichts angetastet | Eintrag verändert, nicht erfasst | Bestandsaufnahme nach dem erzeugenden Schritt | Primärfehler bleibt vollständig | Exit 1, Primär- und Bereinigungsmeldung getrennt |

**Grenzen:** Node.js bietet keine Deskriptor-Systemaufrufe (`unlinkat`, `renameat2`) und keine Dateisperren; zwischen Identitätsvergleich und `unlink`/`rmdir` bleibt ein Zeitfenster im Mikrosekundenbereich. Eine davor abgeschlossene Ersetzung wird immer erkannt. Symlinks in der Sicherung werden über `lstat` unmittelbar nach dem eigenen `rename` identifiziert. Die Inhalte des CLI-Arbeitsordners legen Kindprozesse an; ihr Eigentumsnachweis ist die Bestandsaufnahme unmittelbar danach (Identität, Typ, Größe). Ein Schreiber mit offenem Deskriptor bleibt unerkennbar. Die Sperre koordiniert nur dieses Skript.

**Bewusst manuelle Bereinigung:** erhaltener Transaktionsordner nach unvollständiger Rücksicherung (Originale unter `alt/`, Protokoll); Sperre ohne nachweisbare Identität; ausgetauschte oder fremd befüllte Transaktions-, Ziel- und Arbeitsordner; fremde Fassungen in der Quarantäne; nach einem Prozessabbruch (Absturz) liegengebliebene Sperre und Ordner. Die Meldung nennt jeweils den Pfad.

**Regressionstests:** `tests/unit/assets-uebernahme.test.ts` (38, davon 11 neu) und 5 neue CLI-Gegenproben in `tests/unit/assets-pipeline.test.ts` (65 Asset-Tests); siehe `TESTING.md`.

### 12.12 GRAFIK-04.1.15 – Ausgabeordnerverfahren (GR-54, Variante B) – **aktuell verbindlich**
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37); Architektur im sechsten unabhängigen Review grundsätzlich bestätigt, Umsetzung durch GR-55 präzisiert (12.13); erneutes unabhängiges Review ausstehend, **nicht** technisch freigegeben. N01, alle 22 Referenzassets, beide Palettendateien und `art/` bytegleich zu `14b0661`. **Ersetzt** die automatische Übernahme in vorhandene Zielverzeichnisse samt Sicherung, Rücksicherung, Sperre, Quarantäne, Transaktionsprotokoll und automatischer Bereinigung (12.4, 12.7 N02, 12.8, 12.9, 12.10, 12.11; GRAFIK-N02, GR-48, GR-52, GR-53). Alle übrigen Qualitätsanforderungen gelten unverändert (12.2, 12.3, 12.5 ohne N02, 12.6).

**Entscheidung des Game Directors (GR-54):** Einfachheit vor Vollautomatisierung, Datenerhalt vor automatischer Bereinigung. Grand Math Auto braucht reproduzierbare, geprüfte und versionierte Assets, keine eigene Dateisystem-Transaktionsverwaltung. Erzeugung, Validierung, Reproduzierbarkeitsprüfung, gestalterische Freigabe und Übernahme sind getrennt; die Übernahme ins Repository geschieht bewusst von Hand, die Änderungsverfolgung übernimmt Git.

**Befehle (aus jedem Verzeichnis; Voraussetzung ImageMagick 6):**
| Befehl | Wirkung |
|---|---|
| `node scripts/assets/erzeugen.mjs` | erzeugt alle Assets in einen **neuen** Ordner `<tmp>/gma-assets-XXXXXX` (Rechte 0700), validiert ihn vollständig (`pruefen.mjs --ausgabe`) und gibt den Pfad aus |
| `node scripts/assets/erzeugen.mjs --ziel ~/gma-ausgabe-2026-12-14` | wie oben, der angegebene Ordner wird neu angelegt; abgelehnt werden vorhandene Pfade (auch leere Ordner, Dateien, Symlinks), fehlende Elternordner und Pfade im Repository (GR-55: auch über `TMPDIR`, Symlinks oder Namen wie `..beweise`) |
| `node scripts/assets/pruefen.mjs [--ziel <ordner>] [--bericht <neue datei.md>]` | Manifestprüfung (22 Assets, Bestand `art/src/`, beide Palettendateien), z. B. des Repositorys; liest nur, und nur reguläre Dateien ohne Symlink im Pfad (GR-56). `--bericht` legt den Bericht nur als neue Datei an |
| `node scripts/assets/pruefen.mjs --ziel <ausgabe> --ausgabe` | vollständige Ausgabevalidierung (GR-55, zweiphasig nach GR-56): zuerst Strukturprüfung des gesamten Ordners gegen den Sollbestand von 52 Dateien (fehlend, unerwartet, Symlinks, Dateityp benannt, ohne Inhalte zu lesen), nur danach Inhaltsprüfung; `--bericht` innerhalb der Ausgabe wird abgelehnt |
| `node scripts/assets/regression.mjs [--nur-pixel]` | zwei unabhängige Erzeugungen in neue Ordner A und B unter `<tmp>/gma-regression-XXXXXX`, A = B bytegleich, A = eingecheckter Bestand, Asset-Prüfung, Repository vor/nach unverändert; Ordner bleibt erhalten. Verbindlich ist der strikte Lauf; `--nur-pixel` ist ein Diagnosemodus und meldet Byteabweichungen ausdrücklich (GR-56) |
| `node scripts/assets/vorher-nachher.mjs [--ziel <neuer ordner>]` | Abnahmebilder `r091_*` in einen neuen Ordner (nicht ins Repository) |

**Verhalten:**
- Vorprüfung (ImageMagick, KI-Quelle; bei `vorher-nachher.mjs` auch Git-Historie, bei `regression.mjs` ImageMagick) vor dem Anlegen des Ausgabeordners; ein Fehler hier legt nichts an. Fehlt ImageMagick später, nennt die Meldung einen bereits angelegten Ordner.
- Der Ausgabeordner wird atomar per `mkdir` (ohne `recursive`) bzw. `mkdtemp` angelegt. Zwei Läufe mit derselben `--ziel`-Angabe: genau einer legt den Ordner an, der andere bricht ab. Läufe ohne `--ziel` erhalten immer getrennte Ordner, auch parallel.
- Geschrieben wird ausschließlich über `neueDatei()` (Flag `wx`): Eine vorhandene Datei wird nie überschrieben, sondern führt zum Abbruch mit Pfad. Fehlende Unterordner legt `neueDatei()` einzeln an und lehnt jeden Symlink und jeden Nicht-Ordner im Pfad ab (GR-55). ImageMagick gibt nur über stdout aus und öffnet nie selbst eine Zieldatei.
- Exit 0 erst nach bestandener vollständiger Ausgabevalidierung (Sollbestand und Asset-Prüfung) („technisch geprüft, nicht gestalterisch freigegeben, nicht ins Repository übernommen“). Bei Fehlern Exit 1 mit Ursache und „Ausgabe NICHT freigegeben, zur Diagnose erhalten: <pfad>“; ohne ImageMagick Exit 2.
- Die Erzeugungsmodule `grafik-04-1.mjs` und `grafik-04-1-r08.mjs` exportieren `erzeugen(ausgabe)` und sind keine eigenständigen Skripte mehr; ein Direktaufruf endet ohne zu schreiben. Die frühere Umgebungsvariable `GMA_ASSET_ZIEL` gibt es nicht mehr. `GMA_ASSET_QUELLEN` lenkt weiterhin nur die (gelesenen) Eingaben um.
- Keine Lösch-, Umbenennungs-, Link- oder Kopieroperation im Produktionspfad (als Test abgesichert).

**Manuelle Übernahme freigegebener Assets:**
1. Erzeugen: `node scripts/assets/erzeugen.mjs` (Pfad aus der Ausgabe notieren).
2. Technisch validieren: Exit 0 und „vollständige Ausgabevalidierung und Asset-Prüfung bestanden“.
3. **Reproduzierbarkeit prüfen (verbindlich, GR-54/GR-55):** `node scripts/assets/regression.mjs` muss bestehen (zwei unabhängige Läufe bytegleich, Lauf A bytegleich zum freigegebenen Bestand). Erst danach folgt die gestalterische Prüfung.
4. Gestalterisch prüfen und vom Game Director freigeben lassen (die technische Prüfung ist keine Freigabe).
5. Vergleichen: `git status` muss sauber sein oder eigene, nicht eingecheckte Änderungen bewusst berücksichtigen; dann z. B. `diff -rq <ausgabe>/art art` und `diff -rq <ausgabe>/docs/zahlenheim/grafik-04/referenz docs/zahlenheim/grafik-04/referenz`.
6. Nur die gewünschten, freigegebenen Dateien einzeln kopieren (`cp <ausgabe>/<pfad> <pfad>`), keine Ordner pauschal.
7. `git diff --stat` und `git status` kontrollieren; `node scripts/assets/pruefen.mjs` auf dem Repository ausführen.
8. Gezielt committen (`git add <pfade>`), Assetregister und Prüfbericht nachziehen.

Git schützt nur versionierte Inhalte. Nicht eingecheckte lokale Dateien (z. B. Arbeitsstände unter `art/`) sind durch Git nicht gesichert; vor dem Kopieren prüfen.

**Bereinigung und Speicher:** Ausgaben werden nie automatisch gelöscht, auch nicht nach Fehlern. Eine Erzeugung belegt rund 0,4 MB, eine Regression rund 0,8 MB. Regelmäßig von Hand entfernbar, sobald nicht mehr benötigt: Ordner `gma-assets-*`, `gma-regression-*` und `gma-vn-*` im temporären Verzeichnis (`node -e "console.log(require('os').tmpdir())"`; unter macOS meist `/var/folders/…/T/`) sowie selbst gewählte `--ziel`-Ordner, z. B. `rm -r <pfad>` nach Sichtung. Kein automatischer Löschdienst. Die Testsuite räumt nur ihre eigenen isolierten Testordner (`gma-assettest-*`) auf; Produktions- oder Nutzerordner berührt sie nicht.

**Ersetzte Anforderungen (GR-54):** GRAFIK-N02 (sichere Zielübernahme mit Rücksicherung) entfällt; GRAFIK-R06 „keine teilweise aktualisierten Ausgaben“ wird ersetzt durch „unvollständige Ausgaben bleiben erhalten und sind ausdrücklich nicht freigegeben; das Repository wird nie geschrieben“; GR-48 (Transaktion), GR-52 (Sperr- und Journalfehler) und GR-53 (Bereinigungsstrategie) entfallen mit der Übernahmelogik; das Standardziel „Repository“ von `erzeugen.mjs` (GRAFIK-04.1.4) entfällt. Weiter gültig: R01–R05, R07, R08, N01, N03, N04, N05, N06 (CI-Pflicht mit ImageMagick 6), Bytegleichheit als Reproduktionskriterium.

**Entfernt:** `scripts/assets/lib/uebernahme.mjs` (454 Zeilen: Sperre, Staging, Sicherung, Rücksicherung, Quarantäne, Journal, `vollSchreiben`, `zielKonflikte`), `scripts/assets/lib/arbeitsordner.mjs` (89 Zeilen: Bestandsaufnahme und Löschung des CLI-Arbeitsordners), `erzeugungsZiel()`/`ziel()` und `GMA_ASSET_ZIEL` in `lib/pfade.mjs`. Neu: `scripts/assets/lib/ausgabe.mjs` (`neuerAusgabeordner`, 40 Zeilen) und `neueDatei()` in `lib/image.mjs`.

**Befunde des fünften Reviews:** Alle vier Schadensmechanismen setzen eine automatische Löschung oder Rücksicherung voraus. Beides gibt es nicht mehr: (P1) Bestandsaufnahme als Eigentumsnachweis – Modul entfernt, keine Löschung; fremde Notizen und nachträglich veränderte Dateien bleiben (Tests). (P1) veränderte Sicherungsdateien gelöscht – keine Sicherung, keine Löschung. (P2) falsche Rücksicherung und falscher Sicherungspfad – keine Rücksicherung; der einzige gemeldete Pfad ist der tatsächliche Ausgabeordner. (P2) unvollständige E/A-Diagnosen bei `fstat` – keine Deskriptor- oder Inode-Verwaltung mehr; Fehler beim Anlegen nennen Pfad und Ursache, ein angelegter Ordner ist immer gemeldet.

**Spätere Anpassung PR #38 (historisch; erledigt mit GRAFIK-04.2.3 auf Anweisung des Game Directors, GR-57, Abschnitt 13.6):** `scripts/assets/serie/erzeugen.mjs` nutzt `uebernehmen()` aus `lib/uebernahme.mjs`, `rmSync(arbeit, { recursive: true })` und das Standardziel Repository; `serie/produktion.mjs` nutzt `erzeugungsZiel()`/`GMA_ASSET_ZIEL` und löscht temporäre GIF-Einzelbilder per `rmSync`; `serie/regression.mjs` löscht seinen Ordner per `rmSync`. Umstellung: `produktion.mjs` als Modul `erzeugen(ausgabe)`, Aufruf aus `serie/erzeugen.mjs` mit `neuerAusgabeordner()`, Validierung per `pruefen.mjs --manifest serie --ziel <ausgabe>`, keine Übernahme; GIF-Einzelbilder in einen Unterordner der Ausgabe (bleiben erhalten) oder per Pipe an `convert`; `serie/regression.mjs` wie `regression.mjs`. Betroffene Tests: `tests/unit/assets-serie.test.ts` (Kartenmodell-Probe „Ziel unverändert“ → „nichts angelegt“, Erzeugungsläufe mit `--ziel`), `tests/unit/assets-uebernahme.test.ts` (auf #38 noch vorhanden, entfällt), Übernahmeproben in `assets-pipeline.test.ts` (Merge mit diesem Stand). Die Wartungsbefehle `serie/kartenmodell.mjs --schreiben` und `serie/rahmen-einfrieren.mjs` schreiben bewusst eingecheckte Quelldaten; ob sie ebenfalls nur neue Dateien schreiben sollen, entscheidet der Game Director.

**Grenzen:** Ein fremder Prozess, der während eines Laufs in den neu angelegten Ordner schreibt, kann die Ausgabe verfälschen; gelöscht oder überschrieben wird dabei nichts. Was erkannt wird, ist nach Prüfschritt getrennt (12.13): fehlende, zusätzliche, falsch typisierte Einträge und Symlinks (Bestandsprüfung), inhaltliche Fehler der 22 Manifest-Assets und beider Palettendateien (fachliche Validierung), jede Byteabweichung aller 52 Dateien gegenüber dem freigegebenen Bestand (Bytevergleich der Regression) und gestalterische Mängel (manuelle Sichtung). Eine beliebige inhaltliche Fremdänderung einer Referenzausgabe erkennt die Validierung allein nicht. Elternpfade oberhalb des Ausgabeordners dürfen Symlinks enthalten (z. B. `/var` unter macOS); geprüft wird der aufgelöste Pfad. Kein Schutz gegen ein Überschreiben durch manuelle Kopierbefehle.

### 12.13 GRAFIK-04.1.16 – Präzisierung des Ausgabeordnerverfahrens (GR-55)
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37), Ausgangsstand `a657a47`; unabhängiges Review ausstehend, **nicht** technisch freigegeben. GR-55 präzisiert die Umsetzung von GR-54 und ersetzt dessen Architekturentscheidung nicht: keine Übernahme, Rücksicherung, Löschung, Inode-, Deskriptor- oder Transaktionsverwaltung. N01 (`manifest.mjs`, `lib/regeln.mjs`, `grafik-04-1/`) unverändert gegenüber `c044ba2`, `art/` unverändert gegenüber `14b0661`.

**Befunde des sechsten unabhängigen Reviews und Korrektur:**
| Befund | Ursache | Korrektur |
|---|---|---|
| P1 `vorher-nachher.mjs` überschreibt Inhalte am Bildziel | Ziel mit `wx` leer reserviert, danach öffnete ImageMagick denselben Pfad erneut zum Schreiben; der statische Test sah den Kindprozess nicht | Alle Eingaben (ImageMagick, Git-Historie) vor dem Anlegen des Ordners; ImageMagick liest das Vorher-Bild von stdin und gibt das fertige PNG über stdout aus; dann `neueDatei()`. `im()` lehnt jedes ImageMagick-Dateiziel und `-write` zur Laufzeit ab (gilt für alle Produktionspfade) |
| P2 Repositorygrenze umgehbar | Präfixvergleich `startsWith('..')` behandelte `..beweise` als außerhalb; Standardziel (`TMPDIR`) ohne Prüfung | `neuerAusgabeordner()`: ein Weg für Standard- und explizites Ziel; übergeordneter Ordner per `realpath` aufgelöst, Vergleich nach ganzen Pfadbestandteilen; Ablehnung vor jeder Anlage. Legitime Symlinks oberhalb (macOS `/var`) bleiben zulässig, der Ausgabeordner ist kanonisch |
| P2 Symlink im Ausgabeordner (`aus/art`) | `mkdirSync(…, { recursive: true })` und `wx` folgen Symlinks in Elternbestandteilen | `neueDatei()` legt fehlende Unterordner über `ordner()` einzeln an und prüft jeden Pfadbestandteil per `lstat`: Symlink, Datei oder anderer Typ → Abbruch mit Pfad, nichts verändert. Kein rekursives `mkdir` mehr in den Erzeugungsmodulen; gilt auch für direkt importierte Funktionen |
| P2 Erfolg bei unvollständiger Ausgabe | Nur 22 Manifest-Assets und Paletten-PNG geprüft, übriger Bestand nur gezählt; GPL nicht inhaltlich geprüft | Sollbestand `scripts/assets/sollbestand.mjs` (aus dem Manifest abgeleitet, 52 Dateien; die Erzeugungsmodule schreiben genau diese Pfade); `pruefen.mjs --ausgabe` vergleicht den gesamten Ordner damit; GPL exakt gegen `PALETTE_GPL` (`lib/palette.mjs`, auch Quelle der Erzeugung); `erzeugen.mjs` und `regression.mjs` nutzen die vollständige Validierung verbindlich |
| P3 Werkzeugdiagnosen | `regression.mjs` und `vorher-nachher.mjs` legten den Ordner vor der Werkzeugprüfung an | Vorprüfung vor dem Anlegen; ein später fehlendes Werkzeug nennt bereits angelegte Ordner |
| P3 Dokumentation | 12.12 nannte die Reproduzierbarkeitsprüfung „bei Bedarf“ | 12.12, Schritt 3: verbindlich; Erkennungsaussagen nach Prüfschritt getrennt (unten) |

**Einheitlicher Schreibweg:** Jede Datei der Asset-Skripte entsteht über `neueDatei()` in `lib/image.mjs` (einziges `writeFileSync`, Flag `wx`), jeder Unterordner über `ordner()` (lstat je Bestandteil, `mkdir` ohne `recursive`), jeder Ausgabeordner über `neuerAusgabeordner()`. ImageMagick schreibt nur nach stdout. Statisch abgesichert: kein `recursive: true`, kein `mkdirSync`/`mkdtempSync` außerhalb von `lib/image.mjs` und `lib/ausgabe.mjs`, kein ImageMagick-Dateiziel; zur Laufzeit lehnt `im()` Dateiziele ab.

**Vollständige Ausgabevalidierung (`pruefen.mjs --ziel <ausgabe> --ausgabe`):** technischer Erfolg nur, wenn alle 52 erwarteten Dateien vorhanden und reguläre Dateien sind (PNG-Signatur bei `.png`), keine unerwarteten Dateien oder Ordner und keine Symlinks im gesamten Ordner liegen, beide Palettendateien inhaltlich stimmen (PNG 45 × 1 mit Palette v2; GPL exakt: Kopf, Farbwerte, Reihenfolge, Zeilenformat) und alle bisherigen fachlichen und grafischen Asset-Prüfungen bestehen. Befunde werden einzeln benannt („fehlt: …“, „unerwartete Datei: …“, „Symlink (nicht verfolgt): …“, „keine reguläre Datei: …“), der geprüfte Ordner wird ausgegeben, Exit 1, nichts wird verändert oder entfernt. Ohne `--ausgabe` bleibt die engere Manifestprüfung (auch für das Repository, das weitere Dateien wie `r091_*` und den Prüfbericht enthält) unverändert erhalten.

**Was welcher Schritt erkennt:**
| Schritt | erkennt | erkennt nicht |
|---|---|---|
| Bestandsprüfung (`--ausgabe`) | fehlende, zusätzliche, falsch typisierte Einträge, Symlinks | inhaltliche Änderung einer vorhandenen Referenzausgabe mit gültiger PNG-Signatur |
| Fachliche Validierung | Regelverstöße der 22 Manifest-Assets, Abweichungen beider Palettendateien | Änderungen der 28 Referenzausgaben (Vorschauen, R-09, R-08-Abgleich), solange sie Bestand und Signatur erfüllen |
| Bytevergleich (`regression.mjs`, verbindlich) | jede Byteabweichung aller 52 Dateien gegenüber dem freigegebenen Bestand und zwischen zwei Läufen | gestalterische Mängel eines neuen, noch nicht freigegebenen Stands |
| Manuelle Sichtung und Freigabe | gestalterische Mängel | – |

**Grenzen:** Keine atomare Absicherung gegen einen gleichzeitigen Austausch von Pfadbestandteilen zwischen Prüfung und Schreibzugriff (unter GR-54 nicht gefordert); ein vor dem Schreibzugriff vorhandener Symlink wird erkannt. Die Repositoryprüfung vergleicht kanonische Pfade (`realpath`); Bind-Mounts oder Hardlinks auf Repository-Ordner erkennt sie nicht. Die Bestandsprüfung erkennt keine beliebige inhaltliche Fremdänderung (siehe Tabelle).

**Regressionstests:** 20 neue Tests „GR-55: …“ in `tests/unit/assets-pipeline.test.ts` (81 Asset-Tests plus CI-Pflichttest; der Bytevergleich der Vorher-nachher-Bilder braucht Commit `202ef5d` und wird im flachen CI-Checkout ausgewiesen übersprungen, die übrigen Vorher-nachher-Tests laufen in einer Repositorykopie mit eigener Git-Historie); Ergebnisse gegen `a657a47` in `TESTING.md`.

### 12.14 GRAFIK-04.1.17 – Struktur vor Inhalt in der Ausgabevalidierung (GR-56)
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37), Ausgangsstand `e99402e`; unabhängiges Review ausstehend, **nicht** technisch freigegeben. GR-56 präzisiert GR-54 und GR-55; keine neue Architektur, keine Transaktions-, Inode-, Deskriptor- oder Sperrlogik. Geändert sind ausschließlich `scripts/assets/pruefen.mjs`, `scripts/assets/regression.mjs` und `tests/unit/assets-pipeline.test.ts`; Erzeugung, Schreibweg und Ausgabegrenzen unverändert. N01 unverändert gegenüber `c044ba2`, `art/` unverändert gegenüber `14b0661`.

**Befunde des siebten unabhängigen Reviews und Korrektur:**
| Befund | Ursache | Korrektur |
|---|---|---|
| P2 Inhaltszugriffe trotz fehlgeschlagener Strukturprüfung (FIFO statt GPL blockiert; Ordner statt GPL nur „EISDIR“; Lesen über einen Symlink-Ordner; verwaister Symlink „ENOENT“ aus `stat`) | Manifest- und Inhaltsprüfungen liefen vor bzw. trotz der Bestandsprüfung; `existsSync`/`statSync`/`readFileSync` folgen Symlinks und öffnen FIFOs | Zwei aufeinanderfolgende Phasen (unten); gemeinsame kleine Prüffunktionen `zugang()` und `begehe()` auch für die Manifestprüfung |
| P3 Prüfbericht verändert den validierten Bestand | `--bericht` durfte im geprüften Ausgabeordner liegen (53. Datei) | Mit `--ausgabe` wird ein Berichtspfad im Ausgabeordner vor jeder Prüfung abgelehnt (absolut, relativ, kanonisch, über Symlink-Eltern); außerhalb weiterhin nur neue Datei (`wx`) |
| P3 Widersprüchliche Regressionsmeldungen | feste Sammelzeile „byte- und pixelgleich“ bzw. „identisch“ unabhängig vom Ergebnis | Statuszeilen je Vergleich: Lauf A/B und Lauf A/Bestand mit getrennter Zählung fehlender bzw. zusätzlicher Dateien, Pixelabweichungen und Byteabweichungen bei gleichen Pixeln; Abschlusssatz je nach Ergebnis |

**Zweiphasige Ausgabevalidierung (`pruefen.mjs --ziel <ausgabe> --ausgabe`):**
1. **Strukturprüfung** ausschließlich mit `lstat` und `readdir` echter Ordner: Ausgabeordner selbst (kein Symlink, ein Ordner), vollständige Begehung gegen den Sollbestand (52 Dateien und ihre Ordner). Gemeldet werden mit Pfad und Typ: `fehlt: …`, `unerwartete Datei: …`, `unerwarteter Ordner: …`, `Symlink (nicht verfolgt): …`, `keine reguläre Datei (FIFO|Ordner|Socket|Gerätedatei): …`, `kein Ordner (Datei): …`, `unzulässiger Dateityp (…): …`. In Symlinks und unerwartete Ordner wird nicht hineingegangen; Einträge unterhalb eines bereits gemeldeten Eintrags werden nicht doppelt als fehlend gemeldet. Kein `stat`, kein `readFile`, kein `open`, kein ImageMagick. Bei mindestens einem Strukturfehler: Bericht mit „Strukturprüfung nicht bestanden – keine Inhaltsprüfung durchgeführt (GR-56)“, Exit 1, keine Erfolgsmeldung, nichts verändert.
2. **Inhaltsprüfung** nur nach bestandener Strukturprüfung: PNG-Signaturen der 51 PNG-Dateien, alle bisherigen fachlichen und grafischen Prüfungen der 22 Manifest-Assets, beide Palettendateien (PNG 45 × 1, GPL exakt). Technischer Erfolg erst danach.

**Manifestprüfung (ohne `--ausgabe`):** Prüfumfang unverändert (22 Assets, Bestand `art/src/`, beide Palettendateien; der 52-Dateien-Bestand wird nicht verlangt). Vor jedem Lesen prüft `zugang()`, dass jeder Pfadbestandteil unterhalb der Prüfwurzel ein echter Ordner und die Datei regulär ist; sonst Befund mit Pfad und Typ statt Inhaltszugriff. Der Bestandsabgleich `art/src/` folgt keinen Symlinks und meldet Symlinks und andere Typen. Folge: Ein Symlink anstelle eines Manifest-Assets, eines Asset-Ordners oder einer Palettendatei ist jetzt auch in der Manifestprüfung ein Fehler (bisher wurde ihm gefolgt). Symlinks oberhalb der Prüfwurzel (z. B. `/var` unter macOS) bleiben zulässig.

**Regressionsmeldungen (`regression.mjs`):** Zeilen „Lauf A gegenüber Lauf B: …“ und „Lauf A gegenüber dem eingecheckten Bestand: …“ mit „bytegleich (damit pixelgleich)“ oder den gezählten Abweichungsarten. Strikter Standardlauf: jede Byteabweichung Exit 1, Abschluss „Regression NICHT bestanden.“. `--nur-pixel`: gleiche Pixel bei abweichenden Bytes Exit 0 mit „Regression im Modus --nur-pixel bestanden, NICHT bytegleich … aber n Dateien mit Byteabweichung“ und dem Hinweis, dass der strikte Lauf der verbindliche Reproduzierbarkeitsnachweis bleibt. Vergleichskriterien unverändert.

**Grenzen:** Gefordert und umgesetzt ist die zuverlässige Behandlung stabiler Einträge, die vor der Validierung vorliegen. Zwischen Strukturprüfung und Inhaltsprüfung (bzw. zwischen `zugang()` und dem Lesen) ist ein gleichzeitiger Austausch eines Pfadbestandteils durch einen fremden Prozess nicht atomar abgesichert (keine Deskriptor-, Inode- oder Sperrverwaltung, GR-56). Die Strukturprüfung erkennt keine inhaltliche Änderung (siehe Tabelle in 12.13). FIFO-Proben benötigen `mkfifo` (Linux und macOS vorhanden). Die Berichtsablehnung vergleicht lexikalische und kanonische Pfade; Bind-Mounts oder Hardlinks erkennt sie nicht.

**Regressionstests:** 20 neue Tests „GR-56: …“ in `tests/unit/assets-pipeline.test.ts` (101 Asset-Tests plus CI-Pflichttest); Ergebnisse und Gegenläufe gegen `e99402e` in `TESTING.md`.

### 12.15 GRAFIK-04.1.18 – Pfadbestandteile im Bestandsabgleich und gemeinsame Pfadgrenze (GR-58)
**Status:** umgesetzt auf `claude/friendly-davinci-neimal` (PR #37), Ausgangsstand `4e3a8d9`; in #38 bis #40 nachgezogen (Referenz- und Serienmanifest); unabhängiges Review ausstehend, **nicht** technisch freigegeben. GR-58 ergänzt GR-56; keine neue Architektur. Geändert sind nur `scripts/assets/pruefen.mjs`, `scripts/assets/lib/pfade.mjs`, `scripts/assets/lib/ausgabe.mjs`, Tests und Dokumentation.

| Befund (achtes unabhängiges Review) | Ursache | Korrektur |
|---|---|---|
| P2 Manifest-Bestandsabgleich folgt einem stabilen Symlink an `art` | nur der Bestandsordner selbst (`art/src`, in #38 der konfigurierte `BESTAND`) wurde mit `lstat` geprüft; `readdir` auf `art/src` folgte dem Symlink am Elternordner | vor der Begehung prüft `zugang(BESTAND, true)` jeden Pfadbestandteil (echte Ordner bis einschließlich des Bestandsordners); Symlink oder Nicht-Ordner an irgendeinem Bestandteil → Befund „Symlink (nicht verfolgt): art“ bzw. „kein Ordner (Typ): …“, keine Begehung; ein fehlender Bestand bleibt Sache der Manifestprüfung (unverändert) |
| P3 Berichtspfad `<ausgabe>/..bericht.md` umgeht die Ausgabegrenze | Berichtsprüfung mit `startsWith('..')`: ein Name, der mit „..“ beginnt, galt als außerhalb | gemeinsame Hilfsfunktion `liegtIn(wurzel, pfad)` in `lib/pfade.mjs` (ganze Pfadbestandteile: nur „..“ und „../…“ liegen außerhalb); verwendet von der Berichtsprüfung in `pruefen.mjs` und der Repositoryprüfung in `lib/ausgabe.mjs` |

**Regressionstests:** 4 neue Tests „GR-58: …“ in `tests/unit/assets-pipeline.test.ts` (Symlink an `art`, Symlink an `art/src`, Datei an `art` mit protokollierender Fixture und Fremddatei im Linkziel; Gegenkontrolle mit regulärem Bestand; Berichtspfade `..bericht.txt`, `...txt`, `art/..x/b.txt`, relativ und über Symlink-Elternpfad; Grenzfälle von `liegtIn()`). Gegenlauf gegen `4e3a8d9`: 3 der 4 Tests scheitern (bestanden nur die Gegenkontrolle). Serienmanifest (#38): 3 Tests „GR-58: …“ in `tests/unit/assets-serie.test.ts` (Symlink an `art` bzw. `art/serie`, Datei an `art`; Gegenkontrolle; Berichtspfade bei `--manifest serie --ausgabe`), Gegenlauf gegen `d53c9de`: 2 von 3 scheitern. Ergebnisse in `TESTING.md`.

**Grenzen:** unverändert wie 12.14 (kein atomarer Schutz gegen gleichzeitigen Austausch eines Pfadbestandteils).

## 13. GRAFIK-04.2 – Serienproduktion Grundpaket westlicher Marktplatz (13.12.2026)
**Status:** implementiert und automatisch geprüft auf dem separaten Branch `claude/grafik-04-2-serienproduktion` (abgeleitet vom Korrekturstand `c044ba2`, GR-41). **Nicht gestalterisch freigegeben, nicht unabhängig technisch geprüft, nicht im Spiel integriert, nicht veröffentlicht.** Die 22 Referenzassets unter `art/src/` und die Palette bleiben bytegleich zu `14b0661`; die Serie liegt getrennt unter `art/serie/`.

### 13.1 Befehle
```bash
node scripts/assets/serie/erzeugen.mjs [--ziel <neuer ordner>]   # Kartenmodell prüfen → neuer Ausgabeordner → Ausgabevalidierung; keine Übernahme (GR-57)
node scripts/assets/serie/kartenmodell.mjs [--schreiben <neue datei>]   # Auszug prüfen bzw. als neue Datei außerhalb des Repositorys schreiben
node scripts/assets/serie/rahmen-einfrieren.mjs --ausgabe <neue datei>  # Begrenzungsrahmen als neue Datei außerhalb des Repositorys
node scripts/assets/serie/regression.mjs [--nur-pixel]   # zwei Läufe in neuen Ausgabeordnern, bytegleich mit art/serie und docs/zahlenheim/grafik-04-2
node scripts/assets/pruefen.mjs --manifest serie [--ziel <wurzel> [--ausgabe]] [--bericht <neue datei>]
```
Ohne `--manifest` prüft `pruefen.mjs` unverändert die 22 Referenzassets.

### 13.2 Umfang und Ablage
- 182 neue Einzelbilder (mit den Referenzassets 204), Übersicht und Liste in `docs/zahlenheim/grafik-04-2/README.md`; Prüfbericht `docs/zahlenheim/grafik-04-2/pruefbericht.md` (182 von 182 bestanden).
- Ablage `art/serie/{zahlenheim|shared}/<kategorie>/`, neue Kategorie `geb` (individuelle Gebäude, L-01/L-02). Schrift U-05: Press Start 2P (SIL Open Font License 1.1, Reserved Font Name, unverändert) unter `art/schrift/press-start-2p/` mit Lizenztext.
- Grundlage: Rampentausch und Ableitung aus den freigegebenen Referenzassets (Dach D-01 hell/dunkel, Bordsteine, Fahrzeugrichtungen aus R-05, Figuren aus R-06/R-07); Rathaus, Ausstattung und UI skriptgestützt neu. r00 des blauen Kleinwagens ist bytegleich mit R-05.
- Dachausnahmen: Freigabe je Komposition (`scripts/assets/serie/manifest.mjs`, `FREIGABE`), abgeleitet aus dem eingefrorenen Katalog (Transposition, Rampentausch). Die Eisdiele nutzt zwei zusätzliche Übergänge, die ausdrücklich eingetragen sind und mit der gestalterischen Freigabe bestätigt werden müssen.
- Anker der Sprites mit eingefrorenen Begrenzungsrahmen (`scripts/assets/serie/rahmen.json`, erzeugt mit `rahmen-einfrieren.mjs`); jede Verschiebung schlägt fehl.
- Referenzkomposition des Ausschnitts x 2280–2800, y 1720–2080 nach Abgleich mit dem `RenderModel` (Inventar in `scripts/assets/serie/komposition.mjs`); Kontaktbögen, Erprobungsbögen T-V32 und T-L4/8, Animationsvorschauen (GIF).

### 13.3 Offen
- **B-02 Porträt Frau Bruchmann:** KI-Quelle fehlt; Prompt in `docs/zahlenheim/grafik-04-2/prompt-b02-portraet-frau-bruchmann.md`. Nachbearbeitung danach wie R-08.
- Gestalterische Freigabe des Pakets durch den Game Director; unabhängiges technisches Review.
- Bekannte Einschränkungen (diagonale Laufrichtungen gröber, Fahrzeuglicht dreht mit, Rathausdach in Standardfarbe): README.
- Tests: `tests/unit/assets-serie.test.ts` (Regression, Prüfung, Gegenproben Bestand und Fahrzeugverschiebung, Repository unverändert).

### 13.4 GRAFIK-04.2.1 – Befunde des Reviews GRAFIK-04.1.10 zu PR #38 (GR-45)
**Status:** umgesetzt auf `claude/grafik-04-2-serienproduktion` (PR #38); Freigabestatus unverändert (**nicht freigegeben**), unabhängige Nachprüfung ausstehend.
- **Verbindliche Geometrie:** `scripts/assets/serie/kartenmodell.json` ist ein Auszug des kompilierten `RenderModel` der Karte Zahlenheim (Zäune, Stellplatzmarkierungen, Poller) für die Region x 2176–2896, y 1520–2256. `tests/unit/assets-kartenmodell.test.ts` hält ihn deckungsgleich mit der Karte (bei gewollter Kartenänderung `GMA_KARTENMODELL_SCHREIBEN=1`). Die Komposition definiert diese Geometrie nicht mehr selbst.
- **Zaun am Kirchplatztor:** Zaungrafik exakt auf die Zaunflächen beschnitten (bisher ragte der östliche Abschnitt 8 px in die Toröffnung y 1920–1968). Ecke neu aus h- und v-Teil zusammengesetzt: Anschluss nach Westen und Süden ohne Lücke, kein Überstand nach Osten.
- **Stellplatzmarkierungen:** Umriss 30 × 52 mit Strich 2 px wie im `RenderModel` (Außenmaß 32 × 54, x 2324–2355); Teile jetzt 32 × 16, lückenlos zusammengesetzt (bisher 16 px breite Teile mit 4 px Unterbrechung).
- **Fahrzeug-Gegentest:** prüft die konkrete Rahmenabweichung (1 px: `[16,4,37,47] statt [15,4,36,47]`; 3 px: zusätzlich Ankerabweichung) und dass genau dieses Asset als einziges scheitert; eine unveränderte Kopie besteht (Kontrolle gegen unabhängige Fehler).
- **Regressionstests:** `tests/unit/assets-serie-geometrie.test.ts` (Zaunpixel nur in Zaunflächen, Toröffnung frei, lückenlose Belegung, Eckanschluss; Stellplatzpixel exakt gleich dem Modellumriss; Bildbeitrag in der Referenzkomposition exakt), `tests/unit/assets-kartenmodell.test.ts`. Alle 182 Serienassets erneut geprüft (182/182), Regression bytegleich.

### 13.5 GRAFIK-04.2.2 – Hinweise des zweiten Reviews zu PR #38 (GR-49)
**Status:** umgesetzt auf `claude/grafik-04-2-serienproduktion` (PR #38); `art/serie`, Geometrie und Freigabestatus (**nicht freigegeben**) unverändert; unabhängige Nachprüfung ausstehend.
- **Kartenmodell verbindlich aktuell:** `scripts/assets/serie/kartenmodell.mjs` leitet den Auszug aus dem kompilierten `RenderModel` ab (Vites `runnerImport`, keine neue Abhängigkeit). `serie/erzeugen.mjs` prüft ihn in der Vorprüfung; bei Abweichung Abbruch „Kartenmodell veraltet: … Keine Erzeugung, Ziel … unverändert.“ vor jeder Ausgabe. `komposition.mjs` liest den Auszug unter der Eingabewurzel (`GMA_ASSET_QUELLEN`), sodass Prüfung und Erzeugung dieselbe Datei verwenden. Nach einer gewollten Kartenänderung: `node scripts/assets/serie/kartenmodell.mjs --schreiben`, dann neu erzeugen.
- **GIF-Regression:** `scripts/assets/serie/vergleich.mjs` unterscheidet „Pixel ≠“ (alle Frames nach `-coalesce`, Frame-Maße), „Frame-Verzögerung (…) ≠“ und „Bytes ≠ (Pixel und Verzögerungen gleich)“. Der Determinismusvergleich Lauf A/B verlangt weiterhin Bytegleichheit; nur der Repository-Vergleich mit `--nur-pixel` stuft reine Byteabweichungen als Hinweis ein (Verzögerungsabweichungen bleiben dort Fehler).
- **Tests:** `assets-serie.test.ts` +5 (drei GIF-Klassifikationen, Kartenmodell-Kontrolle, veralteter Auszug bricht die Erzeugung ab).

### 13.6 GRAFIK-04.2.3 – Serienproduktion nach dem Ausgabeordnerverfahren (GR-57)
**Status:** umgesetzt auf `claude/grafik-04-2-serienproduktion` (PR #38) nach dem Merge des Stands GR-56 von #37 (`4e3a8d9`); Seriengrafiken bytegleich, Freigabestatus unverändert (**nicht freigegeben**); unabhängiges Review ausstehend. GR-57 überträgt GR-54 bis GR-56 ohne neue Architektur auf die Serie und entscheidet die Wartungsbefehle.
- **Erzeugung (GR-54):** `serie/erzeugen.mjs [--ziel <neuer ordner>]` – Vorprüfung (ImageMagick, Eingaben, Schrift, Kartenmodell) vor jedem Anlegen; Ausgabe nur in einen neu angelegten Ordner (`lib/ausgabe.mjs` `neuerAusgabeordner()`: vorhandene Pfade, Repositorypfade und Symlinks abgelehnt); Schreiben nur über `neueDatei()`; Exit 0 erst nach bestandener Ausgabevalidierung („technisch geprüft“, nicht gestalterisch freigegeben), sonst Exit 1 mit „NICHT freigegeben“; Ausgabe bleibt erhalten, keine Übernahme, keine Löschung. `lib/uebernahme.mjs` wird nicht mehr verwendet (mit GR-54 entfernt).
- **Erzeugungsmodul:** `serie/produktion.mjs` exportiert `erzeugen(ausgabe)`; ein Direktaufruf endet ohne zu schreiben (`nurAlsModul()`, `GMA_ASSET_ZIEL` entfällt). Animationsvorschauen: Einzelbilder als MIFF-Strom über stdin, GIF über stdout, keine temporären Dateien (bytegleich zum bisherigen Bestand).
- **Sollbestand und Ausgabevalidierung (GR-55, GR-56):** `scripts/assets/serie/sollbestand.mjs` – 182 Serienassets und 28 Dokumentationsausgaben = 210 Dateien; Bögen, Animationen und Kompositionsmaßstäbe sind dort einzig gelistet, `produktion.mjs` bricht bei einem nicht gelisteten Namen ab. `pruefen.mjs --manifest serie --ziel <ausgabe> --ausgabe` (bisher abgelehnt) prüft zuerst die Struktur nur mit `lstat` (fehlend, unerwartet, Symlink, FIFO, Ordner statt Datei; bei Fehler Exit 1 ohne Inhaltsprüfung), danach PNG- und GIF-Signaturen und die Asset-Prüfung. Verbindlich in `serie/erzeugen.mjs` und `serie/regression.mjs`. Die Palettendateien bleiben Teil der Referenzprüfung.
- **Regression (GR-54, GR-56):** `serie/regression.mjs` löscht nichts (Regressionsordner bleibt erhalten, Pfad wird gemeldet), Vorprüfung vor dem Anlegen, getrennte Statuszeilen „Lauf A gegenüber Lauf B“ und „Lauf A gegenüber dem eingecheckten Serienbestand“; mit `--nur-pixel` nennt der Abschlusssatz Byteabweichungen ausdrücklich („NICHT bytegleich“); der strikte Lauf bleibt verbindlich.
- **Wartungsbefehle (GR-57):** `serie/kartenmodell.mjs --schreiben <neue datei>` und `serie/rahmen-einfrieren.mjs --ausgabe <neue datei>` schreiben ausschließlich eine neue Datei außerhalb des Repositorys (`neueAusgabedatei()`: Elternordner vorhanden und kanonisch aufgelöst, Repository abgelehnt; `neueDatei()` mit `wx`). Vorhandene Dateien bleiben unverändert. Übernahme von Hand (z. B. `cp <neue datei> scripts/assets/serie/kartenmodell.json` nach Sichtprüfung), danach Neuerzeugung und manuelle Übernahme der Assets. Der Testhaken `GMA_KARTENMODELL_SCHREIBEN` in `tests/unit/assets-kartenmodell.test.ts` ist entfernt; der Test liest nur. Der Prüfbericht entsteht ebenfalls nur als neue Datei (`--bericht <neue datei>`), Übernahme von Hand.
- **Manuelle Übernahme der Serie:** wie 12.12 – nach bestandener Erzeugung und strikter Regression die Dateien aus `<ausgabe>/art/serie` und `<ausgabe>/docs/zahlenheim/grafik-04-2` sichten und von Hand ins Repository kopieren; die gestalterische Freigabe bleibt beim Game Director.
- **Tests:** `tests/unit/assets-serie.test.ts` – Regression mit Statuszeilen; GR-54: vorhandener Zielordner, Repositoryziel, Direktaufruf von `produktion.mjs`, Wartungsbefehle nur neu; GR-57: Repositoryziele und fehlende Angaben der Wartungsbefehle, Ausgabevalidierung der Serie (Kontrolle mit 210 Dateien; fehlende GIF, unerwartete Datei, Symlink-Ordner, FIFO – je Exit 1 ohne Inhaltsprüfung und ohne Blockieren; GIF-Signatur), Sollbestand gleich dem eingecheckten erzeugten Bestand.
- **Historische Angaben in 13.1, 13.4 und 13.5** („transaktionale Übernahme“, „Ziel … unverändert“, `GMA_KARTENMODELL_SCHREIBEN=1`, `--schreiben` ohne Datei) sind durch diesen Abschnitt ersetzt.
- **Grenzen:** wie 12.12 bis 12.14 (kein atomarer Schutz gegen gleichzeitigen Austausch von Pfadbestandteilen; Repositoryprüfung über kanonische Pfade).
## 14. GRAFIK-05 – Technische Integration des Vertikalschnitts (13.12.2026)
**Status:** implementiert auf dem separaten Feature-Branch `claude/grafik-05-integration` (abgeleitet von `claude/grafik-04-2-serienproduktion`, GR-25, keine interne Umschaltung). **Nicht unabhängig geprüft, nicht gestalterisch freigegeben, nicht auf einem physischen Gerät abgenommen, nicht veröffentlicht** (AP-E07). Einzelheiten, Messwerte und Screenshots: `docs/zahlenheim/grafik-05/README.md`.

### 14.1 Auslieferung
- Vite-Asset-Importe ausschließlich aus `art/atlas/` (C1, seit GRAFIK-05.1; gehashte Dateien in `dist/assets`); kein öffentliches Verzeichnis, keine Vite-Konfigurationsänderung. *Historisch (GRAFIK-05): Importe direkt aus `art/src`, `art/serie` und `art/schrift`.*
- `art/atlas/zh_vertikalschnitt_sprites.png` (512 × 512) mit Phaser-JSON-Hash und `art/atlas/zh_vertikalschnitt_welt.png` (720 × 736, Region x 2176–2896, y 1520–2256) entstehen mit `node scripts/assets/serie/erzeugen.mjs` und sind Teil der Serienregression.
- Weltschicht wird in die **bestehenden Chunk-Texturen** eingebacken (AP-E05, `ChunkOverlay` in `src/scenes/chunks/chunkPainter.ts`); Ortsmarkierungen bleiben darüber. Außerhalb der Region bleibt die bisherige Darstellung (bekannter Stilbruch, kein flächiger Rollout).
- Sprites (Atlas, `NEAREST`): Spielfigur mit 4 Laufrichtungen und Ruhebildern, Herr Winkel und Frau Bruchmann, Kleinwagen mit 32 vorgerenderten Richtungen in zwei Lackfarben, animierter Brunnen. Bildwahl rein aus Simulationszustand und -schritten (`src/scenes/pixelArt/frames.ts`); Position, Kollision, Physik und Steuerung unverändert.
- Porträt Herr Winkel (R-08) im Charakterdialog (AP-E08); Pixel-UI (U-01 bis U-04) per `border-image` ohne Maß- oder Trefferflächenänderung; Pixelschrift für Titel (AP-E09) mit OFL-Hinweis im Menü.

### 14.2 Erprobungen
- T-V32, T-L4/8 und E1/E2 sind nur über die Testschnittstelle des E2E-Builds einstellbar (`setErprobung`), nicht im Spiel. Standard bleibt E1 mit 4 Laufrichtungen.
- Containermessungen: `node scripts/grafik-05/messen.mjs <url> docs/zahlenheim/grafik-05`. Containerwerte sind keine Gerätemessungen; E1/E2 wird erst nach Messung auf dem Schüler-iPad entschieden (AP-E06, `docs/zahlenheim/grafik-05/pruefliste-ipad.md`).

### 14.3 GRAFIK-05.1 – Korrekturen nach dem Review der gestapelten PRs (13.12.2026, GR-46)
Status: umgesetzt auf `claude/grafik-05-integration`; nicht unabhängig nachgeprüft, nicht abgenommen, nicht veröffentlicht.

| Befund | Umsetzung | Nachweis |
|---|---|---|
| Geometrie in der Weltschicht | Zaun am Kirchplatztor, Stellplätze und Poller der Weltschicht aus `scripts/assets/serie/kartenmodell.json` (GR-45) | Serienregression bytegleich; `tests/unit/assets-serie-geometrie.test.ts` |
| E2 Zeichenpuffer, CSS, DPR, Zoom | E2-Zoom aus der Höhe des tatsächlichen Canvas-Zeichenpuffers (`computeIntegerZoom`); `erprobungsStand` meldet Puffer, CSS-Größe, DPR und Gerätepixel je Weltpixel; im Canvas-Renderer rastet die Szene bei E2 Kamera und Matrix auf ganze Weltpixel ein, weil Phasers `roundPixels` dort jedes Bild um eine halbe Einheit vergrößert. E1 bleibt Standard und unverändert | E2E „E2: ganzzahlige Rasterung …“ (DPR 1 und DPR 2; WebGL, Canvas; WebKit mit ausgewiesener Abweichung, siehe `docs/zahlenheim/grafik-05/README.md`); Unit-Tests `tests/unit/pixel-art.test.ts` |
| OFL-Lizenztext | `art/atlas/OFL-PressStart2P.txt` (bytegleich zur Quelle) wird ausgeliefert und im Menü verlinkt; `scripts/verify-prod-build.mjs` verlangt Text, Copyright und Verweis, sobald die Schrift ausgeliefert wird | `tests/unit/auslieferung.test.ts`, `npm run build` |
| C1 Auslieferung | Laufzeitimporte nur aus `art/atlas/`; Porträt, UI-Grafiken, Schrift und Lizenz werden bytegleich nach `art/atlas/` übernommen (`AUSLIEFERUNG_UI`, `AUSLIEFERUNG_KOPIEN` in `scripts/assets/serie/produktion.mjs`) | `tests/unit/auslieferung.test.ts` |
| Laufanimation | `Laufzustand` aktualisiert nur bei neuem Simulationsschritt, nicht je Renderbild | Regressionstest 60-Hz-Simulation bei 120-Hz-Rendering (`tests/unit/pixel-art.test.ts`) |
| Messbericht | Neumessung mit `pufferRaster`; frühere E2-Angabe (Zoom 2,5, „5 Gerätepixel je Weltpixel“) als Messfehler gekennzeichnet | `docs/zahlenheim/grafik-05/README.md`, `messwerte-container.json` |

### 14.4 GRAFIK-05.2 – Befunde des zweiten unabhängigen Reviews (13.12.2026, GR-50)
Status: umgesetzt auf `claude/grafik-05-integration`; nicht unabhängig nachgeprüft, nicht abgenommen, nicht veröffentlicht. E1 bleibt Standard; die E1/E2-Entscheidung bleibt bis zur Gerätemessung offen (AP-E06).

| Befund | Ursache | Umsetzung | Nachweis |
|---|---|---|---|
| E2: 95-%-Toleranz, nur Lauflängen | Lauflängen erkennen keine gegeneinander verschobenen Bereiche | Gemeinsame Rasterphase beider Achsen im gesamten Zeichenpuffer, erwartet aus der Kameramatrix, keine Toleranz (`src/testing/raster.ts`, `pufferRaster`) | Unit-Gegenprobe (zwei um 1 px verschobene Bereiche scheitern); E2E 32/32 |
| WebKit-Verschiebung | `precision mediump float` in Phasers Vertex-Shadern; WebKit im Container rechnet `mediump` mit reduzierter Genauigkeit, Texturkoordinaten der 1024-px-Chunks und Sprite-Kanten springen über Texelgrenzen | Auf der Pixel-Art-Karte Standard-Pipeline (Multi bzw. Mobile) mit `highp`-Vertex-Shader aus Phasers eigenem Quelltext (`src/scenes/pixelArt/shaderPraezision.ts`); kein Patch, keine Abhängigkeit, übrige Karten unverändert | Gegenversuch: gleicher Build mit `highp` 0 Abweichungen, ohne bis zu 67 859; WebKit DPR 1 und 2, vier Viewports |
| Laufanimation | Positionsvergleich zwischen Renderbildern; bei mehreren Schritten je Bild vom Renderintervall abhängig | Zustand aus der Bewegungsachse der Simulationsschritte (vor der Simulation gelesen; alle Schritte eines Bilds lesen dieselbe Eingabe), Interaktionsschritt ohne Lauf, Modus nach dem Bild | Unit-Tests mit Plänen 1/2/4 Schritte je Bild, Zwischenbildern, Beginn, Stillstand, Richtungswechsel |
| Poller-Kontur | Vektorpoller (Ebene `post`, weiße Kontur) wurden unter der Weltschicht gezeichnet und schienen durch transparente Pixel | `ChunkOverlay.ersetzt`: Vektorelemente der Ebene `post` ganz im Bereich der Weltschicht werden nicht gezeichnet; die Weltschicht enthält alle sechs Poller (Abgleich mit `kartenmodell.json`) | E2E pixelgenau in allen Projekten, Gegenprobe mit der bisherigen Zeichnung |

- **Darstellungsfolge der neuen Laufregel:** Läuft die Figur gegen ein Hindernis, zeigt sie die Laufanimation auf der Stelle. Eine schrittgenaue Ableitung aus Positionen wäre nur mit einem Eingriff in Simulation oder Schleife möglich (geschützte Pfade).
- **Grenze:** Container-Nachweis (Software-WebGL). Die Wirkung von `highp` auf dem physischen iPad (Apple-GPU) ist Teil der Geräteabnahme.

### 14.5 GRAFIK-05.3 – Auslieferungsdateien nach dem Ausgabeordnerverfahren (GR-57)
Status: umgesetzt beim Nachziehen von #38 (GRAFIK-04.2.3) in `claude/grafik-05-integration`; Auslieferungsdateien bytegleich, nicht unabhängig nachgeprüft, nicht abgenommen, nicht veröffentlicht.
- Die Erzeugung von `art/atlas/` in `serie/produktion.mjs` schreibt nur noch über `neueDatei()` in den neuen Ausgabeordner (bisher `mkdirSync`, `writeFileSync`, `copyFileSync` ins Ziel); die unverändert übernommenen Dateien (Porträt, Schrift, OFL-Text) werden gelesen und als neue Dateien angelegt (bytegleich).
- Die Listen `AUSLIEFERUNG_UI` und `AUSLIEFERUNG_KOPIEN` liegen jetzt im Sollbestand `scripts/assets/serie/sollbestand.mjs` (von `produktion.mjs` weiter exportiert); der Sollbestand der Serie umfasst mit `art/atlas/` (13 Dateien) und `docs/zahlenheim/grafik-04-2/weltschicht_vertikalschnitt_2x.png` **224 Dateien** (13.6 nennt den Stand von #38 mit 210). Die Ausgabevalidierung prüft damit auch `art/atlas/` auf Vollständigkeit, unerwartete Einträge und Typ.
- Übernahme ins Repository wie 13.6 von Hand; die Serienregression vergleicht `art/serie`, `art/atlas` und `docs/zahlenheim/grafik-04-2` strikt.
## 15. GRAFIK-06 – Startbildschirm mit Weltenauswahl (13.12.2026, GR-47)
**Status:** implementiert auf dem Folgebranch `claude/grafik-06-startbildschirm` (Basis: korrigierter Stand von `claude/grafik-05-integration`). **Nicht unabhängig geprüft, nicht gestalterisch freigegeben, nicht auf einem physischen Gerät abgenommen, nicht veröffentlicht.**

| Bereich | Umsetzung |
|---|---|
| Ablauf | Beim Spielstart erscheint der Startbildschirm (`src/ui/weltenauswahl.ts`, Wurzel `#start`); die Spielinstanz entsteht erst mit der Wahl von Welt 1 und startet Karte 1 (Zahlenheim) |
| Welten | Welt 1 – Grundwissen 5/6: „Spielen“; Welten 2 bis 4 – Grundwissen 7, 8, 9: deaktivierte Platzhalter mit sichtbarem Hinweis „In Arbeit“; keine Fortschritts- oder XP-Sperre |
| Rückkehr | Pausemenü „Zur Weltenauswahl“: Pause bleibt bestehen, Eingaben gesperrt, HUD verborgen, Phaser-Bildschleife schläft (keine Simulation, kein Zeichnen); erneute Wahl von Welt 1 setzt dieselbe Instanz mit unverändertem Spielstand fort, die Schlafdauer wird nicht nachgeholt |
| Gestaltung | Titel in Press Start 2P (AP-E09) mit Stufenschatten, Hintergrund und Vorschaubilder aus der eigenen Weltschicht (`art/atlas`, C1), Rahmen U-01, ausschließlich Farben der Palette v2; Platzhalter entsättigt mit Baustellenband; keine Fremdassets |
| Bedienung | iPad-Querformat und Desktop (vier Karten nebeneinander, unter 860 px Breite 2 × 2, scrollbar), Karten mindestens 44 × 44 px, Fokus auf Welt 1, Enter/Leertaste, sichtbarer Fokusrahmen (A1) |
| Unverändert | Kollision, Simulation, Eingabe, Mathematik, Lesekontexte (`src/game/core.ts`, `src/game/loop.ts`, `src/entities`, `src/input`, `src/math`, `src/missions`, `src/world`) |

Tests: `tests/e2e/cross/weltenauswahl.spec.ts` (Startbildschirm, Weltwahl, Platzhalter, Tastatur, Rückkehr mit ruhender Simulation und erhaltenem Spielstand, mehrfacher Wechsel ohne doppelte Szenen, Canvas oder Listener); jeder übrige E2E-Test startet über den Startbildschirm (`waehleWelt1` in `tests/e2e/helpers.ts`); `tests/unit/weltenauswahl.test.ts`.

### 15.1 GRAFIK-06.1 – Befunde des zweiten unabhängigen Reviews (13.12.2026, GR-51)
Status: umgesetzt auf `claude/grafik-06-startbildschirm`; nicht unabhängig nachgeprüft, nicht abgenommen, nicht veröffentlicht. Gestaltung, vier Weltkarten, Platzhalter „In Arbeit“ und Spielstanderhalt unverändert.

| Befund | Ursache | Umsetzung | Nachweis |
|---|---|---|---|
| Alter Canvas nach dem Beenden in der Weltenauswahl, zwei Canvas nach dem Neustart | `Game.destroy` setzt nur eine Anforderung; Phaser führt sie im nächsten `Game.step` aus. Die schlafende Bildschleife liefert kein Bild | `AppInstance.destroy` weckt eine schlafende Bildschleife: `wake()` führt sofort genau ein Bild aus, `Game.step` beginnt mit der ausstehenden Zerstörung (keine Szenenaktualisierung, kein Rendern) | E2E „Beenden in der Weltenauswahl …“: im selben Aufruf 0 Canvas, 0 HUD-Elemente, keine `window`-Listener; Neustart genau 1 Canvas und 1 Szene; dreimal Beenden mit sofortigem Neustart; Escape wirkt genau einmal |
| Fokus verlässt die modale Auswahl | Nur Welt 1 ist bedienbar (Platzhalter deaktiviert); ohne Fokusfalle führt Tab aus dem Dokument | Fokusfalle in `Weltenauswahl` (Tab und Shift+Tab zyklisch über bedienbare Elemente, `focusin`-Rückführung), Spielwelt und HUD während der Auswahl `inert` | E2E „Fokusfalle beim Spielstart“ und „… bei der Rückkehr“: jedes einzelne Tab und Shift+Tab geprüft, Protokoll aller Fokuswechsel außerhalb leer, gezielter Fokusversuch auf HUD und Canvas bleibt wirkungslos |
| Fokus nach tastaturgesteuertem Fortsetzen verloren | `zurWeltenauswahl` verwarf den vor dem Pausemenü gemerkten Fokus | Gemerkter Fokus bleibt; Rückkehr stellt ihn wie „Weiterspielen“ her (z. B. „Menü“), ohne gemerkten Fokus liegt er auf dem Dokument (Tastatur steuert das Spiel) | E2E: nach Enter auf Welt 1 ist „Menü“ fokussiert; nach Escape-Pfad `document.body`, Laufen per Tastatur wirkt |
| Messbefehl endet im Timeout | Skript wartete auf `__gma`, das erst nach der Wahl von Welt 1 entsteht | `scripts/grafik-05/messen.mjs` wählt Welt 1 (Tippen bzw. Klicken) und wartet auf Spielbereitschaft (Simulation läuft, nicht pausiert, Atlas und Weltschicht geladen, Weltname im HUD); misst `startbildschirmMs` und `ladezeitMs` ab der Wahl | Vollständiger Lauf aller Profile, `docs/zahlenheim/grafik-05/README.md` |

- **Testschnittstelle:** Die Zählung der Pausenwechsel umhüllt `Hud.setPaused` nur noch einmal je Seite; zuvor zählte jede erneute Installation über die Weltenauswahl jeden Wechsel mehrfach (nur E2E-Build).
- **Grenze:** Phaser 3.90 entfernt seinen `visibilitychange`-Handler (`VisibilityHandler`) nie. Er hält nur den beim Beenden geleerten Ereignisemitter und bleibt wirkungslos; die eigenen Handler sind abgebaut (bestehender Test „Beenden entfernt alle eigenen globalen Listener …“).



### 15.2 WA-1 – Weltenauswahl im Stil des Spiels (19.12.2026, WA-1)
Hintergrund und Kartenbilder stammen nicht mehr aus der Pixel-Weltschicht, sondern aus dem Spiel im glatten Stil (OV-E1): `scripts/startbilder.mjs` nimmt mit Playwright fünf Ansichten aus dem instrumentierten Build auf (`?stil=glatt`, Spielfigur außerhalb des Ausschnitts, HUD ausgeblendet) und kodiert sie im Browser als WebP (keine neue Abhängigkeit). Quellen `art/start/zh_start_*.webp`, Auslieferung als Byte-Kopie über `AUSLIEFERUNG_KOPIEN` nach `art/atlas/` (C1, Sollbestand 420 Dateien), Assetregister ergänzt. Die Bilder folgen dem glatten Stil und damit nicht der Pixelregel der Palette v2. Porträtreihe auf Welt 1 aus den vorhandenen O-5-Porträts. Nicht gestalterisch abgenommen.

## 16. O-1 – Laufzeit-Pixel-Art der ganzen Karte (16.12.2026, O-E1)
Keine neuen Assetdateien: Bodenmuster, Uferkanten und Schatten entstehen zur Laufzeit in den Chunk-Texturen (AP-E05) im Stil der Referenzkacheln R-01 bis R-07 und ausschließlich mit Farben der Palette v2. Einzelheiten, Akzeptanzkriterien und Messwerte: `docs/grafik/OPTIK_ZAHLENHEIM.md` Abschnitt 3. Kein Eintrag im Assetregister nötig (keine Datei). Nicht gestalterisch abgenommen.

## 17. O-3 – Weltfiguren der übrigen sechs Lehrkräfte (16.12.2026)
Serienproduktion nach GR-54/GR-57 erweitert: 24 Lehrkraftbilder (`zh_lk_<id>_idle-s-0…3`), Sollbestand 248 Dateien (206 Serienassets), Atlas `zh_vertikalschnitt_sprites` am Ende ergänzt, Rahmen über `serie/rahmen-einfrieren.mjs --ausgabe` neu eingefroren und von Hand übernommen. Strikte Regression bestanden. Einzelheiten: `docs/grafik/OPTIK_ZAHLENHEIM.md` Abschnitt 5. Nicht gestalterisch freigegeben.

## 18. F-1 – Weitere Fahrzeuge (16.12.2026, F-E1, nicht freigegeben)
- Neu `scripts/assets/serie/fahrzeuge2.mjs`: Lieferwagen (48 × 22, Rahmen 56), Bus (72 × 24, Rahmen 80), Traktor (34 × 20, Rahmen 44), Fahrrad mit Figur und abgestelltes Fahrrad (22 × 12, Rahmen 28). Je 32 Richtungen nach dem Verfahren von V-01 (4 × 4 Abtastung, Mehrheitswert, Kontur neu, Schatten 2 px nach Südosten), Anker = Rahmenmitte = Fahrzeugmitte. Traktor und Fahrrad ohne Mittenregel (asymmetrische Form).
- Bestand: 160 Bilder unter `art/serie/shared/fahrzeug/`, Rahmen in `serie/rahmen.json` eingefroren, Atlas-Einträge am Ende (bestehende Lagen unverändert), Atlas 512 × 2048. Sollbestand 415 Dateien, Serienassets 366.
- Übernahme von Hand aus einem neuen Ausgabeordner (`node scripts/assets/serie/erzeugen.mjs --ziel …`, Ausgabevalidierung bestanden).
