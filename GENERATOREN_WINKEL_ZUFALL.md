# Generatorfamilien Herr Winkel und Frau Zufall (ZW-0 bis ZW-3)

Teildokument zu `MISSIONEN_ZAHLENHEIM.md`. Stand 16.12.2026. **Status:** implementiert (PR #79). Prüfvorlagen und Dialogtexte vom Game Director abgenommen, beide Rezepte angeboten (ZW-F1, 16.12.2026). Katalogstatus in `CURRICULUM.md` unverändert (keine ausdrückliche Freigabe einzelner Katalogeinträge, wie bei M-F5).

## 1. Auftrag und Entscheidungen
- Auftrag des Game Directors vom 16.12.2026: die Generatorfamilien für Herrn Winkel und Frau Zufall umsetzen, nach dem Muster der übrigen Lehrkräfte (Generatoren, Rezept Stufe 1, Prüfvorlage, Dialogtext). `DECISIONS.md` ZW-A1.
- Z-E1 (16.12.2026, Game Director, Entscheidungskarte): **nur Zahl und Auswahl** als Eingabeformen. Keine Koordinatenpaar-Eingabe, kein Ziehen zum Ordnen, kein Antippen im Gitter. Ordnen wird als Auswahl einer Reihenfolge gestellt, Bildpunkte als Auswahl beschrifteter Kandidaten oder als einzelne Koordinate.
- Alle Familien haben die Generatorniveaus 1 bis 3; die Rezepte der Stufe 1 nutzen Niveau 1. Stufen 2 und 3 übernimmt der Thread „Stufen 2 und 3 der Lehrkraft-Aufträge“ (MS-6).

## 2. Neue Abbildungsarten (ZW-0)
Deklarativ in `src/math/types.ts`, gerendert in `src/geometry/svgZusatz.ts` (über `renderFigure`):

| Art | Inhalt |
|---|---|
| `diagramm` | Säulen-, Balken- und Liniendiagramm mit Achse (Maximum, Teilung, Beschriftung jeder bzw. jeder zweiten Gitterlinie) |
| `kreisdiagramm` | Sektoren aus Brüchen, Musterfüllungen, gestrichelte Hilfsradien; Beschriftung ohne Zahlen (Anteile werden abgelesen) |
| `baumdiagramm` | Baum von links nach rechts; Knoten „?“ gestrichelt |
| `geo-skizze` | Punkte, Strecken, Halbgeraden, Geraden, Vielecke, Kreise, Bögen (Konstruktion, Sektor), Winkel mit Bogen bzw. Punkt für rechte Winkel, Streckenbeschriftungen; Gitter oder Koordinatensystem; Beschriftungen ohne Überdeckung, Bildausschnitt wächst mit den Beschriftungen |

## 3. Familien
| Familie | Lehrkraft | Katalog | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|---|---|
| M05-DAT-01 | Frau Zufall | GW5-47 | ablesen, unterschied | summe, zusammen-vergleich (zwei Werte zusammen gegen einen dritten; AN-E5) | zwischenwert, spannweite |
| M05-DAT-02 | Frau Zufall | GW5-48 | anteil-ablesen (Bruch), anzahl | anzahl-feiner, anteil-zusammen | gesamt-aus-teil, unterschied-anzahl |
| M05-DAT-03 | Frau Zufall | GW5-49 | ablesen, hoechster-wert | zunahme, groesster-anstieg | zwischenwert, abnahme |
| M05-DAT-04 | Frau Zufall | GW5-50 | ein-feld | zwei-schritte | aus-text |
| M05-KOM-01 | Frau Zufall | GW5-15 | zaehlprinzip-zwei, baum-zaehlen | zaehlprinzip-drei, baum-ergaenzen | ziffern-zwei/-drei, plaetze, baum-ohne-wiederholung |
| M05-FIG-01 | Herr Winkel | GW5-24 | art-erkennen, zugehoerigkeit (∈, ∉) | gerade-und-strecke | anzahl-wahr |
| M05-FIG-02 | Herr Winkel | GW5-25, GW5-26 | lage-wort, abstand | schreibweise (∥, ⊥), abstand-parallelen | punkt-mit-abstand, schreibweise-verneinung |
| M05-FIG-03 | Herr Winkel | GW5-27 | durchmesser, radius | begriff, sachaufgabe | reihe, mittelpunktabstand |
| M05-FIG-04 | Herr Winkel | GW5-28, GW5-29 | dreieck-winkel, viereck-erkennen | dreieck-seiten, viereck-eigenschaft | dreieck-seiten-und-winkel |
| M05-WIN-01 | Herr Winkel | GW5-31, GW5-32 | winkelart-bild, scheitel | winkelart-groesse, bezeichnung (∢ASB) | passende-groesse, bezeichnung-ueberstumpf |
| M05-WIN-02 | Herr Winkel | GW5-33 | nebenwinkel, scheitelwinkel | drei-geraden, drei-geraden-scheitel | bedingung-vielfaches/-unterschied/-summe |
| M05-KOS-01 | Herr Winkel | GW5-34 | koordinate-ablesen, punkt-waehlen | quadrant, koordinaten-waehlen | verschieben, rechteck-ergaenzen |
| M06-SYM-01 | Herr Winkel | GW6-20, GW6-21 | bildpunkt-koordinate, eigenschaft | bildpunkt-waehlen, abstand-bildpunkt | achse-diagonal (y = x, y = −x), laengentreue, winkeltreue |
| M06-SYM-02 | Herr Winkel | GW6-25, GW6-26 | anzahl-viereck, anzahl-dreieck | basiswinkel, basiswinkel-45, spitze-halbiert, basis-halbiert, genau-k-achsen | achsen-lage, keine-achse |
| M06-KON-01 | Herr Winkel | GW6-22 bis GW6-24 | erkennen (Konstruktionsbild), eigenschaft | naechster-schritt, anwenden (Mittelsenkrechte, Winkelhalbierende, Abstand, Lot) | reihenfolge |

Fachliche Leitlinien: Koordinaten −5 … 5 bzw. −6 … 6, Schreibweise P(x | y); Strecke mit Überstrich wie im übrigen Projekt; Winkelbezeichnung gegen den Uhrzeigersinn; keine Winkelsumme im Dreieck (erst Jgst. 7), der 45°-Basiswinkel wird über die Symmetrie des Quadrats begründet; bei der Mittelsenkrechten sind die ersten beiden Schritte vertauschbar, die zweite gültige Reihenfolge steht nie als Ablenker zur Auswahl. Die Schreibweise der Halbgeraden ist im Projekt nicht festgelegt und wird nicht abgefragt.

**Katalog:** Die Generatorspalte in `CURRICULUM.md` nennt die neuen Familien mit dem Zusatz „Abnahme offen“. Abdeckungsgrad (bisher FEHLT) und Status bleiben unverändert, bis der Game Director die Prüfvorlagen abgenommen hat.

## 4. Rezepte (Stufe 1, Entwürfe)
| Rezept | Pool (Niveau 1) | Titel und Beschreibung (Entwurf) |
|---|---|---|
| `frau-zufall-s1` | M05-DAT-01 bis M05-DAT-04, M05-KOM-01 | „Daten und Möglichkeiten“ – „Frau Zufall hat gewürfelt, gezählt und notiert: Lies Diagramme ab, vervollständige Vierfeldertafeln und bestimme die Anzahl von Möglichkeiten.“ |
| `herr-winkel-s1` | M05-FIG-01 bis M05-FIG-04, M05-WIN-01, M05-WIN-02, M05-KOS-01, M06-SYM-01, M06-SYM-02, M06-KON-01 | „Figuren, Winkel und Symmetrie“ – „Herr Winkel kann nichts Schiefes ertragen: Erkenne Linien, Lagen, Figuren und Winkel, lies Koordinaten ab, spiegle Punkte und prüfe Konstruktionen.“ |

Beide waren `offered: false` bis zur Abnahme; seit ZW-F1 `offered: true`. Prüfvorlagen mit je 30 Aufgaben: `node scripts/pruefvorlage.mjs <neuer-ordner> <rezept-id> --pdf`.

## 5. Pakete
| Paket | Inhalt | Akzeptanzkriterien |
|---|---|---|
| ZW-0 | Abbildungsarten, Renderer | alle Abbildungen ohne NaN, Beschriftungen im Bild |
| ZW-1 | Frau Zufall: 5 Familien, Rezept | je Familie und Niveau 400 Seeds: Vertrag, KaTeX, Auswahl 3–4 Optionen mit genau einer richtigen, erwartete Varianten, Vielfalt |
| ZW-2 | Herr Winkel Jgst. 5: 7 Familien | wie ZW-1 |
| ZW-3 | Herr Winkel Jgst. 6: 3 Familien, Rezept | wie ZW-1; Rezepttests (Größen 3/5/10, 200 Seeds ohne Dublette, Prüfvorlage 30 Aufgaben aus allen Familien) |

Review: laut Prozess unabhängig durch Codex; mit ZW-F1 hat der Game Director den Merge ohne dieses Review freigegeben (wie L-E10, O-F2, G-F2).

## 6. Offen
- Stufen 2 und 3 (MS-6 im Thread „Stufen 2 und 3“), Spezialmissionen (Spielsystem-Thread, SP-7 B).
- Physischer iPad-Test der neuen Abbildungen.
