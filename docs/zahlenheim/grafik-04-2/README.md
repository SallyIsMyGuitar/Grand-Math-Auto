# GRAFIK-04.2 – Serienproduktion Grundpaket westlicher Marktplatz

**Status:** implementiert und automatisch geprüft. **Nicht gestalterisch freigegeben, nicht unabhängig geprüft, nicht im Spiel integriert, nicht veröffentlicht.** Branch `claude/grafik-04-2-serienproduktion` (abgeleitet vom Korrekturstand GRAFIK-04.1.9, `c044ba2`). Die 22 freigegebenen Referenzassets unter `art/src/` und die Palette v2 bleiben bytegleich zu `14b0661`.

## Erzeugung und Prüfung
```bash
node scripts/assets/serie/erzeugen.mjs [--ziel <neuer ordner>]   # neuer Ausgabeordner → Ausgabevalidierung; keine Übernahme
node scripts/assets/serie/regression.mjs   # zwei Läufe in neuen Ausgabeordnern, bytegleich mit dem Bestand
node scripts/assets/pruefen.mjs --manifest serie --bericht <neue datei>   # Bericht nur als neue Datei, Übernahme von Hand
```
Die Serie nutzt dieselbe Prüfung wie GRAFIK-04.1 (Palette, Maße, Alpha, Nähte, Kachelgruppen, Randlinien, Dachnachbarschaften mit je Komposition freigegebenen Ausnahmen, Schattengeometrie, Kontur, Anker mit eingefrorenem Begrenzungsrahmen, Bestandsabgleich). Ergebnis: [pruefbericht.md](pruefbericht.md) – 182 von 182 bestanden.

## Bestand (182 neue Einzelbilder unter `art/serie/`, zusammen mit den 22 Referenzassets 204)
| Liste | Inhalt | neu | mit Referenz |
|---|---|---:|---:|
| K-01, K-03, K-04 | Asphalt, Marktpflaster, Kleinpflaster | 0 | 12 (R-02 bis R-04, je Gruppe 2 × 2) |
| K-02 | Gehweg v2–v4 | 3 | 4 |
| K-05 | Bordsteine (4 Kanten, 4 Außen-, 4 Innenecken; Südkante = R-07) | 11 | 12 |
| K-06, K-07 | Parkbucht (3), Poller (1) | 4 | 4 |
| K-08 | Rasen (Kirchplatz/Grünstreifen laut RenderModel), Gruppe 2 × 2 | 4 | 4 |
| D-01 | Dachkachelsätze: First h/v × Standard/hell/dunkel (Rampentausch) | 6 | 7 |
| D-02 bis D-06 | Brandmauer (2), Schornstein v2, Gauben (4), Markisen (2), Schilder (3) | 12 | 13 |
| D-07 | Gebäudeschatten Bürgerhäuser, Eisdiele, Pfarrhaus | 3 | 4 |
| L-01, L-02 | Rathaus West- und Ostflügel mit Schatten | 4 | 4 |
| A-01 bis A-05 | Marktstände (2), Brunnen (3 Bilder), Laterne, Bänke (2), Zaun (3) | 11 | 11 |
| F-01 | Spielfigur 4 Richtungen × (Lauf 4 + Idle 2) | 23 | 24 |
| T-L4/8 | Vergleich: vier Diagonalrichtungen × 6 Bilder (nur Erprobung) | 24 | 24 |
| F-02, F-03 | Herr Winkel Idle (4), Frau Bruchmann Idle (4) | 7 | 8 |
| V-01 | Kleinwagen 32 Richtungen × blau/creme | 63 | 64 |
| U-01 bis U-04 | Panel, Taste (3 Zustände), Joystick Basis/Knopf, Gesprächshinweis | 7 | 7 |
| U-05 | Press Start 2P (SIL OFL 1.1), unverändert unter `art/schrift/press-start-2p/` | Schrift | – |
| B-02 | Porträt Frau Bruchmann | **fehlt** | KI-Quelle ausstehend, [Prompt](prompt-b02-portraet-frau-bruchmann.md) |

## Übersichten
- Kontaktbögen (1× und 4×): [Boden](kontaktbogen_boden_4x.png), [Dach](kontaktbogen_dach_4x.png), [Gebäude](kontaktbogen_gebaeude_4x.png), [Ausstattung](kontaktbogen_ausstattung_4x.png), [Figuren 4 Richtungen](kontaktbogen_figuren_4richtungen_4x.png), [UI](kontaktbogen_ui_4x.png)
- Erprobungsbögen: [T-V32 Kleinwagen 32 Richtungen](richtungen_t-v32_kleinwagen_4x.png), [T-L4/8 acht Laufrichtungen](vergleich_t-l48_8richtungen_4x.png)
- Animationen: `animation/` (Laufzyklen n/o/s/w, Idle, Lehrkräfte, Brunnen, Fahrzeugdrehung)
- Referenzkomposition des Ausschnitts x 2280–2800, y 1720–2080: [1×](referenzkomposition_ausschnitt_1x.png), [2×](referenzkomposition_ausschnitt_2x.png), [4×](referenzkomposition_ausschnitt_4x.png). Inventar aus dem Abgleich mit dem `RenderModel` (`scripts/assets/serie/komposition.mjs`); Zäune, Stellplatzmarkierungen und Poller seit GRAFIK-04.2.1 direkt aus dem Auszug des kompilierten Modells (`scripts/assets/serie/kartenmodell.json`, deckungsgleich geprüft); reines Bild, nicht im Spiel.

## Bekannte Einschränkungen
- Diagonale Laufrichtungen (T-L4/8) sind durch 45°-Drehung mit Mehrheitsabtastung entstanden und wirken gröber als die vier Hauptrichtungen; sie dienen nur dem Vergleich.
- Fahrzeugrichtungen: Licht und Glanz drehen mit der Karosserie (keine Neubeleuchtung je Richtung). r00 ist bytegleich mit R-05.
- Rathausdach in der Standard-Ziegelfarbe; der Turm nutzt Schiefer (B-Rampe).
- Die Referenzkomposition übernimmt die Koordinaten aus einem einmaligen RenderModel-Abgleich; ändert sich die Karte, muss `komposition.mjs` nachgezogen werden.
- Für die Serie gilt die Dachausnahmen-Freigabe je Komposition (`scripts/assets/serie/manifest.mjs`, `FREIGABE`); die zusätzlichen Ausnahmen der Eisdiele sind ausdrücklich eingetragen und müssen gestalterisch mit freigegeben werden.
- B-02 fehlt bis zur KI-Quelle; im Spiel bleibt Frau Bruchmanns Dialog bis dahin ohne Porträt.
