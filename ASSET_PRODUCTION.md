# Asset-Produktion Zahlenheim (GRAFIK-03, GRAFIK-03.1)

**Stand:** 12.12.2026 · **Status:** vom Game Director freigegeben (GRAFIK-03.1, Entscheidungen AP-E01 bis AP-E10, Abschnitt 7); **offen:** endgültige Palettenfreigabe nach Abgleich mit Styleframe C (AP-E01), Ablage des Styleframes (Abschnitt 1.0); technisch nicht erprobte Werte bleiben vorläufig · **Nicht implementiert:** keine Produktionsassets, kein Code, kein Merge, kein Deployment · **Grundlage:** `STYLE_GUIDE_ZAHLENHEIM.md` (GR-01 bis GR-17), `DECISIONS.md` · **Game Director:** Stefan Späth

**Ziel:** hochwertige, moderne 16-Bit-Pixel-Art mit deutlicher optischer Anlehnung an GTA 1 und GTA 2, visuelles Zielbild ist Styleframe-Variante C (Hybrid, GR-17). Das System soll so einfach wie möglich sein: eine Palette, ein Raster, wenige Dateiformate, ein Werkzeugweg, eine Prüfliste.

**Lesart:**
- Ohne Kennzeichen: verbindliche Produktionsregel.
- **[vorläufig]**: technisch noch nicht erprobt; gilt als Ausgangswert und wird in der Erprobung (Abschnitte 3.5–3.7, GRAFIK-05) bestätigt oder angepasst.
- **[AP-E..]**: Entscheidung des Game Directors vom 12.12.2026 (Abschnitt 7).

**Verbindliche Grenzen (unverändert):** Kartengeometrie, Kollisionsflächen und Spielmechanik bleiben unverändert (GR-12). Keine neuen Spielsysteme. Keine Änderung am Zoomverhalten der Lesekontexte (GR-13). Keine übernommenen GTA-Assets (GR-01). Keine unnötige technische Komplexität. Die Mathematik bleibt im Vordergrund.

**Arbeitsteilung:** Der Game Director entscheidet und gibt gestalterisch frei; er übernimmt **keine manuelle Pixelarbeit**. Bildgenerierung (ChatGPT), Rasterung, Palettierung, Nachbearbeitung, Prüfung und Registerpflege leisten Agenten und Skripte (Abschnitt 4).

---

## 1. Grafische Standards

### 1.0 Visuelle Referenz: Styleframe C
- Styleframe C (Variante Hybrid, GR-17) ist die **visuelle Referenz** für Stimmung, Farbcharakter, Kontrast und Detailgrad. Er ist **keine maßstabsgetreue Produktionsvorlage**: Maße, Raster, Geometrie und Positionen kommen ausschließlich aus der Karte und aus diesem Dokument.
- Ablage: `docs/zahlenheim/grafik-02/styleframe-c.png` mit Registereintrag (Herkunft, Werkzeug, Nutzungsrechte nach 4.4).
- **Stand 12.12.2026:** Die angekündigte Datei lag in der Arbeitssitzung von GRAFIK-03.1 nicht vor (keine Anlage, kein Upload, nicht im Repository). Ablage und Bildabgleich der Palette stehen deshalb **aus** und werden nachgeholt, sobald die Datei bereitgestellt ist.


### 1.1 Grundpalette [AP-E01, vorläufig bis zur endgültigen Freigabe]
44 Farben in neun Rampen, vier Plätze Reserve (Obergrenze 48, GR-05). Rampen laufen von dunkel nach hell.

**Abgleich mit Styleframe C:** Vorgabe des Game Directors sind **kräftigere Ziegelfarben**. Die Ziegelrampe R1–R4 ist deshalb vorab gesättigter und wärmer gesetzt (frühere Werte: `#5E2A22`, `#8A3E2E`, `#B4573C`, `#D4785A`). Der Bildabgleich aller Rampen mit Styleframe C steht aus (1.0). Danach wird die Palette dem Game Director zur endgültigen Freigabe vorgelegt; die Reserve X1–X4 nimmt Farben auf, die der Styleframe zusätzlich verlangt (z. B. eine fünfte Ziegelstufe). Jede Grafik verwendet **ausschließlich** diese Farben; einzige Ausnahme ist die Schattenebene (1.4).

| ID | HEX | Rolle |
|---|---|---|
| N0 | `#1C1A22` | Kontur Figuren und Fahrzeuge, tiefster Schatten, Schattenfarbe (1.4) |
| N1 | `#2E2C36` | Schattenkern, dunkle Fenster, Reifen |
| N2 | `#4A4852` | dunkle Flächen, Fugen dunkel |
| N3 | `#6B6A70` | Asphalt dunkel, Pflasterfugen |
| N4 | `#85848A` | Asphalt |
| N5 | `#A3A2A3` | Bordstein, Beton dunkel |
| N6 | `#C4C1BA` | Gehwegplatten, Blechdach hell |
| N7 | `#E4E0D6` | Fahrbahnmarkierung, helle Kanten |
| N8 | `#FBF8F0` | Glanzlicht, Spitzlicht |
| S1 | `#8C7A62` | Sandstein dunkel, Pflasterfuge Altstadt |
| S2 | `#B09C7E` | Sandstein, Pflaster Schatten |
| S3 | `#CDBB98` | Pflaster Altstadt |
| S4 | `#E6D7B4` | Pflaster hell, Plätze |
| R1 | `#6A2418` | Ziegel Kontur, Firstschatten (kräftiger, vorläufig) |
| R2 | `#9C3A22` | Ziegel Schattenseite (kräftiger, vorläufig) |
| R3 | `#C4522E` | Ziegel (kräftiger, vorläufig) |
| R4 | `#E27A4E` | Ziegel Lichtseite, Firstkante (kräftiger, vorläufig) |
| B1 | `#3A4250` | Schiefer dunkel, Blech Kontur |
| B2 | `#556070` | Schiefer, Blech |
| B3 | `#75828F` | Schiefer hell, Blech Licht |
| G1 | `#24402E` | Laub Schatten, Wald |
| G2 | `#3B6A3C` | Laub, Hecke |
| G3 | `#5E9148` | Rasen, Laub Licht |
| G4 | `#8DBA5E` | Rasen hell |
| G5 | `#C2DC8A` | Laub Spitzlicht, Wiese hell |
| W1 | `#1F4E79` | Wasser tief |
| W2 | `#3A7FB8` | Wasser |
| W3 | `#6FB3E0` | Wasser hell, Becken |
| W4 | `#BFE6F7` | Glitzern, Glas |
| E1 | `#4E3524` | Holz dunkel, Erde dunkel |
| E2 | `#7A5434` | Holz, Erde |
| E3 | `#A87C4E` | Holz hell, Kies |
| E4 | `#D4AE6E` | Ocker, Feld, Stroh |
| H1 | `#5C3A26` | Hautton 1 |
| H2 | `#8D5A3B` | Hautton 2 |
| H3 | `#C68B62` | Hautton 3 |
| H4 | `#EBC09B` | Hautton 4 |
| A1 | `#F2C14E` | Akzent Gold: „Interaktion möglich“, Ampel gelb |
| A2 | `#D9433B` | Akzent Signalrot: Ampel rot, Markisen, Rückleuchten |
| A3 | `#3FBF6F` | Akzent Signalgrün: Ampel grün, Sportlinien |
| A4 | `#2EC4C4` | Akzent Türkis: UI-Fokus, Hinweis |
| A5 | `#8E5CC4` | Akzent Violett: Kleidung, Entdeckungen |
| A6 | `#F08A3C` | Akzent Orange: Gewerbe, Warnmarkierung |
| A7 | `#E77FA6` | Akzent Rosa: Eisdiele, Blumen |
| X1–X4 | – | Reserve für den Abgleich mit Styleframe C (AP-E01) |

- Die Palette liegt bei Freigabe als Datei vor: `art/palette/zahlenheim.gpl` (GIMP-/Aseprite-Format) und `art/palette/zahlenheim.png` (1 Pixel je Farbe).
- **Kontrast:** UI-Text auf Flächen nach WCAG AA; Akzente A1–A7 sind gegen N1 und S3 deutlich unterscheidbar; Farbe nie einziges Signal.
- **Hauttöne:** H1–H4 gleichrangig für Figuren und Porträts; Verteilung divers, ohne Stereotype.

### 1.2 Viertelspezifische Farbvarianten
Viertel unterscheiden sich durch die **Zuordnung der Rampen**, nicht durch zusätzliche Farben. Farbvarianten entstehen per Rampentausch (Skript, 4.2).

| Viertel | Boden | Dächer | Grün | Akzent (sparsam) |
|---|---|---|---|---|
| Altstadt und Marktplatz | S1–S4 | R1–R4 (Hauptmenge), B1–B3 (einzelne Häuser) | G2–G4 | A2, A7 (Markisen) |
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
  - Dächer und Gebäude: 1-px-Kante in der dunkelsten Stufe der Dachrampe (z. B. R1); First als 1-px-Lichtkante (R4).
  - Böden: keine Konturen.
- **Schlagschatten** nach **Südosten**, hart, ohne Verlauf:
  - Gebäude: Versatz 2 px je Geschoss (1 Geschoss 2 px, 2 Geschosse 4 px, 3 Geschosse 6 px) **[vorläufig]**.
  - Figuren und Fahrzeuge: kleiner Bodenschatten (Figur 10 × 4 px Ellipse, Fahrzeug Umriss 2 px versetzt).
  - Bäume, Ausstattung: 2–4 px Versatz.
  - **Schattenfarbe:** N0 mit 35 % Deckkraft als eigene Ebene bzw. eigenes Sprite **[AP-E10, zulässig]**; das ist die einzige Halbtransparenz. Mischfarben aus der Schattenebene gelten nicht als Palettenverstoß.
- Keine dynamischen Schatten, kein Licht-Wechsel, keine Glanz- oder Glüheffekte (Z57, Z58).

### 1.5 Materialtexturen und Detailgrad
- Je Material **höchstens drei Tonwerte** in der Fläche plus eine Fugen- oder Kantenfarbe.
- Strukturen ergeben sich aus dem Material (Pflasterfugen, Plattenfugen, Ziegelreihen), nicht aus Zufallsrauschen; Einzelpixel-Rauschen höchstens auf 10 % der Fläche.
- Dithering nur geordnet (Schachbrett 2 × 2) und nur für Übergänge (z. B. Rasenrand), nie flächig.
- Je Bodenmaterial **vier** nahtlos kachelbare Varianten gegen sichtbare Wiederholung.
- **Detailgrad:**
  - Böden ruhig
  - gewöhnliche Dächer höchstens drei Details (Schornstein, Gaube, Lüfter, Solarfläche)
  - besondere Gebäude ausdrücklich detaillierter (GR-09), Silhouette bleibt eindeutig
  - Figuren und Fahrzeuge mit dem höchsten Kontrast

### 1.6 Perspektive
- **Senkrechte 90°-Draufsicht** (Z51): Gebäude erscheinen ausschließlich als Dachaufsicht; **keine sichtbaren Fassaden**, keine Wandflächen, keine perspektivische Verkürzung, keine Parallaxe.
- Höhe wird nur über Schlagschatten, First- und Kantenlicht vermittelt.
- Ausnahmen gibt es nicht. Auch Türme (Kirche, Rathaus) werden von oben gezeigt: Turmdach mit Schatten.
- **GTA-Anlehnung (GR-01)** entsteht über Dachlandschaft, Straßenraster, Fahrzeuge von oben, harte Schatten und klare Konturen, nicht über übernommene Formen.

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
public/assets/            ausgelieferte Dateien (Vite kopiert unverändert, base './')
  zahlenheim/             zh_world.png/.json, Porträts
  shared/                 UI, Schrift, weltübergreifende Figuren
docs/assets/
  asset-register.csv      Assetregister (4.4)
docs/zahlenheim/grafik-02/
  styleframe-c.png        visuelle Referenz (1.0), keine Produktionsvorlage
docs/zahlenheim/grafik-04/
  referenz/               Referenzkompositionen GRAFIK-04.1 (Abnahmebilder)
```
KI-Rohentwürfe werden **nicht** ins Repository übernommen; das Register nennt Werkzeug, Datum und Prompt.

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

- **Keine eigene PNG-Bibliothek** und keine zusätzlichen npm-Pakete (AP-E04). Die Skripte liegen unter `scripts/assets/`, gehören nicht zum Spielbundle und werden erst mit GRAFIK-04.1 geschrieben. Ob die CI ImageMagick bereitstellt, ist offen; bis dahin laufen die Skripte nur lokal bzw. im Cloud-Container **[vorläufig]**.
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
**Automatisch (Skript, vorgesehen für GRAFIK-04):**
1. Nur Palettenfarben (außer Schattenebene).
2. Maße und Rahmengröße laut Abschnitt 2; Kacheln exakt 16 × 16.
3. Alpha nur 0 oder 255 (außer Schattenebene).
4. Dateiname und Atlasbildname nach 3.3.
5. Kacheln nahtlos (Randvergleich).

**Sichtprüfung:**
6. Konturen, Licht von Nordwesten, Schatten nach Südosten.
7. Keine Fassaden, keine Perspektive.
8. Detailgrad und Lesbarkeit beim festen Zoom (1× und auf dem iPad).
9. Stimmigkeit mit Styleframe C (GR-17).
10. Keine GTA-Assets und keine erkennbare Übernahme.
11. Keine realen Personen, Marken oder sicherheitsrelevanten Details.

**Paketabnahme:**
12. Kollisionsneutralität: bestehende Abnahmetests unverändert grün, Collider-Zahlen unverändert (Fußgängerkanal 441, Fahrzeugkanal 460 + 8).
13. Registereintrag vollständig.
14. Unabhängiges Review (Codex) für den Code, Sichtabnahme durch den Game Director, physischer iPad-Test.

---

## 5. GRAFIK-04 und GRAFIK-05 – Vertikalschnitt westlicher Marktplatz
GRAFIK-04 ist zweigeteilt (Entscheidung des Game Directors, 12.12.2026): **GRAFIK-04.1** Referenzassets → gestalterische Freigabe → **GRAFIK-04.2** vollständiges Asset-Grundpaket. **GRAFIK-05** übernimmt ausschließlich die technische Integration und die Erprobungen im Spiel. Alle Teile nur nach gesondertem Auftrag; kein öffentliches Deployment (AP-E07).

**Ziel:** kleinstes vollständiges Asset-Paket, mit dem der Ausschnitt x 2280–2800, y 1720–2080 (`STYLE_GUIDE_ZAHLENHEIM.md` 9.1) im Stil von Variante C spielbar dargestellt wird. Grundlage ist der Bestand der Kartendaten (`main` @ `c4a714c`): sechs Gebäude (Bäckerei, Eisdiele, Rathaus West- und Ostflügel, Bürgerhäuser Nordwest, Pfarrhaus am Rand), Westgasse (64 px, befahrbar) mit zwei Parkplätzen und zwei Kleinwagen, Bäckergasse (Fußgängergasse), Marktplatz (Pflaster) mit sechs Marktständen, Brunnen, zwei Laternen und Pollertor West, Kirchplatz-Rand mit Zaun und Bank, Frau Bruchmann, Herr Winkel, Spielerstart.

**Nicht enthalten:** Fußgänger, Ampeln, Verkehr, Entdeckungsmarker (G7), weitere Lehrkräfte, weitere Fahrzeugtypen, Bremslicht, Bäume (im Ausschnitt nicht vorhanden).

### 5.1 GRAFIK-04.1 – Referenzassets
Zweck: Stil, Palette und Werkzeugweg an wenigen, repräsentativen Assets nachweisen, bevor Varianten, Richtungen und Animationen in Menge entstehen.

| ID | Referenzasset | Maß / Rahmen | Umfang | Bezug zur Assetliste |
|---|---|---|---|---|
| R-01 | Ziegeldach mit First und Schatten: Satteldach-Kachelsatz (First v) und daraus zusammengesetztes Dach der Bäckerei mit Schornstein und Gebäudeschatten | Kacheln 16 × 16; Dach 176 × 144 + Schatten 4 px | 1 Farbvariante | D-01, D-03, D-07 |
| R-02 | Straßenbelag: Altstadt-Fahrbahnpflaster (Westgasse) **und** Asphalt (Annahme: „Straßenbelag“ umfasst beide; bitte bestätigen) | 16 × 16 | je 1 Kachel | K-01, Asphalt für 04.2 |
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
4. Palette dem Game Director zur endgültigen Freigabe vorgelegt (AP-E01).
5. Nutzungsrechte und Herkunft im Register dokumentiert.
6. Nachweis, dass der Workflow ohne manuelle Pixelarbeit des Game Directors funktioniert.

### 5.2 GRAFIK-04.2 – Assetliste des vollständigen Grundpakets
Erst nach gestalterischer Freigabe von GRAFIK-04.1. Umfasst alle übrigen Assets, Varianten, Richtungen und Animationen der folgenden Liste; Referenzassets werden übernommen bzw. auf Grundlage der Freigabe angepasst.

| ID | Asset | Maß / Rahmen | Varianten bzw. Bilder | Abhängigkeit |
|---|---|---|---|---|
| P-00 | Grundpalette als Datei | 44 (+4) Farben | 1 | AP-E01 |
| K-01 | Altstadt-Fahrbahnpflaster (Westgasse) | 16 × 16 | 4 | P-00 |
| K-02 | Gehwegplatten | 16 × 16 | 4 | P-00 |
| K-03 | Marktplatzpflaster | 16 × 16 | 4 | P-00 |
| K-04 | Kleinpflaster (Bäckergasse, Kirchplatz) | 16 × 16 | 4 | P-00 |
| K-05 | Bordsteinkanten | 16 × 16 | 12 (4 Kanten, 4 Außen-, 4 Innenecken) | K-01, K-02 |
| K-06 | Parkbucht-Markierung | 16 × 16 | 3 (Anfang, Mitte, Ende) | K-01 |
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

Offene Punkte für den Auftrag GRAFIK-05 (nicht entschieden):
- **Testzugang ohne öffentliches Deployment:** Der iPad-Test braucht eine erreichbare Testfassung. Empfehlung: lokaler Vite-Server auf dem MacBook im selben WLAN; Alternative: ausschließlich im E2E-Build wählbare Darstellung.
- **Integrationsweg:** Branch ohne Merge bis zur Gesamtfreigabe oder Merge mit interner Umschaltung; da der Pages-Workflow manuell ausgelöst wird, würde ein Merge nicht sofort veröffentlichen, aber jede spätere Veröffentlichung einschließen.
- Bezeichnung des Test-iPads (TECH-01).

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
- Roadmap bleibt pausiert (D25); GRAFIK-04.1, GRAFIK-04.2 und GRAFIK-05 nur nach gesondertem Auftrag.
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

**Noch offen:**
- Bereitstellung von Styleframe C (Datei lag nicht vor) und darauf folgende endgültige Palettenfreigabe
- Bestätigung der Annahme zu R-02 (Straßenbelag = Altstadtpflaster und Asphalt)
- Testzugang und Integrationsweg für GRAFIK-05
- Test-iPad (TECH-01)
