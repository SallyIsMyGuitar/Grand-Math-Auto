# Betretbare Gebäude mit Aufgaben-NPCs – Zahlenheim (GB-0 bis GB-4)

Teildokument zu `GDD.md` und `WORLD_ZAHLENHEIM.md`. Auftrag des Game Directors vom 16.12.2026 (DECISIONS.md G-E0): „In alle beschrifteten Gebäude soll man hineingehen können. Dort sollen NPC sein, die Aufgaben passend zum Gebäude/der Umgebung stellen.“

**Stand:** GB-1 bis GB-4 umgesetzt (Draft-PR), nicht unabhängig geprüft. Texte vom Game Director abgenommen und Aufträge freigeschaltet (G-F1, 16.12.2026).

## 1. Entscheidungen
| ID | Inhalt |
|---|---|
| G-E0 | Z34 und K-S (keine betretbaren Innenräume) sind für Zahlenheim aufgehoben; N17 und N50 gelten wieder (Betreten bewusst über die Aktionstaste, separate Innenräume). Lehrkräfte bleiben im Freien (Z09). |
| G-E1 | Die NPCs nutzen **vorhandene Generatorfamilien**, passend zum Gebäude ausgewählt; nur Titel, Beschreibung und Begrüßung beziehen sich auf das Gebäude. Keine neuen Generatoren. |
| G-E2 | Innenräume sind **begehbare Raumkarten** (nicht nur ein Dialog). |
| G-E3 | Abgelöst durch SM-E1 (17.12.2026): Alte Werkstatt, Labor und Eiskeller sind betretbare Räume ohne Aufträge, offen ab der Entdeckung ihres Orts (`SPIELSYSTEM.md` 7.7). Damit 20 Innenräume. |
| G-E4 | Aufträge der NPCs geben **vorläufige XP, aber keinen Stern**; die 24 Sterne und das Meisterabzeichen bleiben an die Lehrkräfte gebunden. |

## 2. Pakete und Akzeptanzkriterien
| Paket | Inhalt | Akzeptanzkriterien | Stand |
|---|---|---|---|
| GB-0 | Spezifikation, DECISIONS G-E0 bis G-E4, Katalog | Widerspruch zu Z34/K-S aufgelöst; Katalog vollständig | dieses Dokument |
| GB-1 | Türen, Betreten und Verlassen, Innenräume | Alle 17 Gebäude zu Fuß betretbar und verlassbar (Tastatur und Touch über dieselbe Aktionstaste); jede Außentür frei und vom Startpunkt erreichbar; Wände halten die Spielfigur im Raum; Rückkehr vor die benutzte Tür; im Fahrzeug kein Betreten | umgesetzt |
| GB-2 | Aufgaben-NPCs | Ein NPC je Innenraum, nur dort ansprechbar („Sprechen“), Charakterdialog mit Name und Begrüßung; Lehrkraft-Aufträge unverändert | umgesetzt |
| GB-3 | Aufträge je NPC | Ein Rezept je NPC aus vorhandenen Familien auf Generatorniveau 1, Größen 3/5/10, kein Stern, `offered: false` | umgesetzt |
| GB-4 | Freischaltung | Erst nach Abnahme der Texte durch den Game Director: `offered: true`, iPad-Prüfung | freigeschaltet (G-F1); iPad offen |

Modellempfehlung: GB-1 und GB-3 Claude Opus 5.5 (Claude Code, Denkaufwand hoch), GB-0, GB-2, GB-4 Claude Sonnet 5.5 (mittel). Unabhängiges Review: Codex.

## 3. Technik (Ist-Stand)
- `src/interiors/catalog.ts`: Gebäude, Türseite, Raumvorlage und NPC (fiktive Namen, N05). Rathaus: zwei Türen (West- und Ostbau) in denselben Innenraum.
- `src/interiors/layout.ts`: Innenräume liegen **außerhalb der Kartenfläche** rechts neben der Karte (352 × 224 px einschließlich Wänden, bei Türen im Osten oder Westen hochkant 224 × 352 px). Einrichtung je Raum aus `src/interiors/rooms.ts` (IR-1), Innentür auf der Seite der Außentür (IR-2). Kollision nur Wände und Einrichtung des Raums.
- `GameCore`: Interaktionsziele `door` („Betreten“) und `exit` („Verlassen“) auf der unteren Aktionstaste (L bzw. Touch), Reichweite 28 px mit freier Strecke. Gleichstand: Fahrzeug vor Lehrkraft/NPC vor Terminal vor Tür. Im Innenraum keine Fahrzeuge, keine Lehrkräfte; Verkehr und Fußgänger laufen draußen weiter, die Spielfigur ist für sie nicht vorhanden. Die Minimap zeigt im Innenraum den Türpunkt.
- Anbieterart `npc` mit `interiorId`; Missionsangebot über `providerId` wie bei den Lehrkräften.
- `MissionRecipe.awardsStar: false` → `ActiveMission.awardsStar`, `evaluateMission().starAvailable`; die Ergebnisübersicht nennt statt der Sternbedingung „Bei diesem Auftrag gibt es keinen Stern. Sterne vergeben die Lehrkräfte.“
- Darstellung: `src/scenes/interiorView.ts` (Türen im Handheld-Stil über den Chunks, TG-1, Räume in Palette v2, NPC als Passantengrafik aus LW-3). Kamera im Innenraum auf den Raum begrenzt. Chunk-Painter und Lehrkraftfiguren unverändert.
- Testschnittstelle: `__gma.gebaeude()`, `snapshot().interiorId`.

## 4. Katalog (Vorlage zur Abnahme)
Alle Aufträge Stufe 1, Generatorniveau 1, aus denselben Familien wie die Lehrkraft-Aufträge.

| Gebäude | NPC | Auftrag | Familien |
|---|---|---|---|
| Bäckerei | Bäckerin Frau Krume | Blechkuchen und Brüche | M06-FRAC-01, M06-FRAC-02 |
| Eisdiele | Eisverkäufer Herr Waffel | Kugeln, Becher und Anteile | M06-FRAC-02, M05-GRO-05 |
| Rathaus | Frau Stempel | Listen und Stadtpläne | M05-INT-03, M05-GRO-04 |
| Kirche | Mesner Herr Glock | Glocken, Kerzen und Zeiten | M05-GRO-02, M05-GRO-03 |
| Schule | Hausmeister Herr Besen | Böden und Fußleisten | M05-GEO-01, M05-GEO-02 |
| Stadtbibliothek | Bibliothekarin Frau Seite | Bücher und Regalmeter | M05-GRO-01, M05-GRO-02 |
| Supermarkt | Kassiererin Frau Bon | Preise, Mengen und Rabatte | M06-PROP-01 bis -03 |
| Baumarkt | Verkäufer Herr Dübel | Zäune, Fliesen und Bretter | M05-GEO-01 bis -03 |
| Lager | Lagerist Herr Palette | Kartons und Lieferungen | M06-GEO-06, M05-GRO-03 |
| Autowerkstatt | Mechanikerin Frau Schraube | Arbeitszeit und Ersatzteile | M05-GRO-05, M06-PROP-02 |
| Tankstelle | Tankwart Herr Zapf | Liter und Preise | M05-GRO-05, M06-PROP-01 |
| Vereinsheim | Kassier Herr Tor | Tore, Punkte und Tabellen | M05-INT-01, M05-INT-02 |
| Sporthalle | Trainerin Frau Pfiff | Spielfelder und Linien | M05-GEO-01, M06-GEO-05 |
| Freibad | Bademeister Herr Welle | Temperaturen und Becken | M05-INT-01, M05-GRO-02, M06-GEO-06 |
| Scheune | Landwirt Herr Halm | Schiefe und krumme Felder | M06-GEO-01 bis -04 |
| Bauernhof | Bäuerin Frau Acker | Beete, Weiden und Ernteanteile | M05-GEO-03, M06-FRAC-01 |
| Laden | Ladenbesitzerin Frau Groschen | Kasse und Wechselgeld | M05-INT-03, M05-GRO-03 |

Begrüßungen und Beschreibungen: `src/interiors/catalog.ts`, `src/missions/npcRecipes.ts`.

### 4a. Weitere Personen (G-E5, freigeschaltet G-F2)
Je Raum eine Kollegin oder ein Kollege mit eigenem Auftrag und ein Besuch nur mit Gespräch.

| Gebäude | Weitere Person mit Auftrag | Auftrag | Familien | Besuch (nur Gespräch) |
|---|---|---|---|---|
| Bäckerei | Geselle Herr Teig | Mehl, Zucker und Brezen | M05-GRO-03, M05-GRO-05 | Kundin |
| Eisdiele | Kollegin Frau Sahne | Eistorten in Stücken | M06-FRAC-01, M05-GRO-03 | Gast |
| Rathaus | Kämmerer Herr Akte | Einnahmen und Ausgaben | M05-INT-01, M05-INT-02 | Bürger |
| Kirche | Organistin Frau Taste | Modelle und Fenster | M05-GRO-04, M06-GEO-04 | Besucherin |
| Schule | Sekretärin Frau Liste | Listen und Stundenpläne | M05-INT-03, M05-GRO-02 | Schüler |
| Stadtbibliothek | Praktikant Herr Index | Die Rätselecke | M06-ALG-01, M06-ALG-03 | Leserin |
| Supermarkt | Filialleiter Herr Regal | Lieferscheine prüfen | M05-GRO-03, M05-GRO-05 | Kunde |
| Baumarkt | Frau Leiste vom Zuschnitt | Platten im Zuschnitt | M06-GEO-02, M06-GEO-05 | Heimwerker |
| Lager | Fahrerin Frau Stapel | Touren und Ladung | M05-GRO-02, M05-GRO-05 | Auszubildender |
| Autowerkstatt | Azubi Herr Kolben | Messwerte ablesen | M05-GRO-01, M05-GRO-02 | Kundin |
| Tankstelle | Kassiererin Frau Münz | Rabatt an der Kasse | M06-PROP-03, M05-GRO-03 | Autofahrer |
| Vereinsheim | Jugendtrainer Herr Flanke | Spielzeiten und Anteile | M05-INT-03, M06-FRAC-02 | Vereinsfan |
| Sporthalle | Hausmeisterin Frau Matte | Matten und Kästen | M05-GEO-02, M06-GEO-06 | Turnerin |
| Freibad | Kioskwirtin Frau Pommes | Pommes, Eis und Limo | M06-PROP-01, M05-GRO-05 | Schwimmer |
| Scheune | Helfer Herr Ballen | Heu und Futter | M05-GRO-03, M06-FRAC-01 | Nachbarin |
| Bauernhof | Hofsohn Herr Trecker | Zäune und Hofplan | M05-GEO-01, M05-GRO-04 | Hofladen-Kundin |
| Laden | Lieferant Herr Kiste | Nachschub für den Laden | M06-PROP-02, M05-GRO-05 | Stammkunde |

**Hinweis zur Fachlichkeit:** Die Aufgaben auf Generatorniveau 1 sind überwiegend kontextfrei (G-E1). Titel und Beschreibung stellen den Bezug zum Gebäude her; die Aufgabentexte selbst nennen das Gebäude nicht. Die Familien sind dieselben wie in den vom Game Director freigeschalteten Lehrkraft-Aufträgen (M-F1, M-F5); eine neue fachliche Freigabe einzelner Familien ist damit nicht verbunden.

## 5. Abgrenzung
Passanten ansprechbar, Markt mit Verkäufern und Fußballfeld gehören zum Thread „Zahlenheim lebendiger machen“ (`LEBENDIGE_WELT.md`). Die Marktverkäufer sollen denselben Mechanismus nutzen (Anbieterart `npc`, Rezept im Katalog `npcRecipes.ts`); Verkäufer stehen im Freien und haben daher kein `interiorId`.

## 6. Offene Punkte
- Gestalterische Abnahme der Innenräume (Bilder im Draft-PR); Porträts der NPCs sind nicht vorgesehen.
- iPad-Prüfung; Codex-Review.
- Kein Spielstand: Der Aufenthaltsort im Innenraum wird nicht gespeichert (P2.5 zurückgestellt).

## T-1 Tür beim Draufgehen (T-E1, 16.12.2026)
- Außentür: Wer zu Fuß gegen die Tür läuft (Steuerrichtung ins Gebäude, Abstand zum Berührpunkt höchstens 10 px), betritt den Innenraum sofort. Innentür: Wer im Raum nach unten in die Türöffnung läuft, steht wieder vor der benutzten Außentür.
- Keine Aktionstaste mehr an Türen; die Beschriftungen „Betreten“ und „Verlassen“ entfallen. Tastatur und Touch-Stick wirken gleich.
- Sperre nach dem Durchgang, bis die Steuerung losgelassen oder deutlich anders gelenkt wird; so führt eine gehaltene Richtung (z. B. bei Türen auf der Nordseite) nicht sofort wieder hinaus.
- Code: `GameCore.autoDoor` (`src/game/core.ts`), Konstanten `DOOR_PUSH_DOT`, `DOOR_TRIGGER`, `DOOR_OUTSIDE_GAP`. Tests: `tests/unit/interiors.test.ts`, `tests/e2e/cross/zahlenheim-gebaeude.spec.ts`.
- Die Zeile GB-1 oben und G-E0 (Betreten über die Aktionstaste) sind insoweit durch T-E1 überholt.

## IR-1 und IR-2: erkennbare Innenräume, Türrichtung (IR-E1, IR-E2, 17.12.2026)
Auftrag des Game Directors vom 17.12.2026: Man soll am Raum erkennen, wo man ist; wer in eine Tür hineingeht, soll in dieselbe Richtung den Raum betreten.

**IR-1 Eigene Einrichtung je Raum.** Statt der fünf Sammelvorlagen hat jeder der 17 Räume ein eigenes Design in `src/interiors/rooms.ts`: Bodenbelag (Dielen, Fliesen, Steinplatten, Hallenboden, Estrich, Stroh, Teppichboden, Kacheln) mit eigenen Farben, Wandfarbe, kollidierende Einrichtung und nicht kollidierende Deko (Teppiche, Spielfeldlinien, Warnlinien, Wandschmuck wie Tafel, Fenster, Buntglas, Stadtplan, Preistafeln). Über jedem Raum hängt ein Namensschild.

| Raum | Kennzeichen |
|---|---|
| Bäckerei | Backofen mit Glut, Brotregal, Kuchenvitrine, Mehlsäcke, Cafétische |
| Eisdiele | rosa Karofliesen, Eistheke mit Sorten, Eistruhe, Cafétische |
| Rathaus | Steinboden, zwei Schalter mit Nummernanzeige, Aktenschränke, Wartebänke, roter Läufer, Stadtplan |
| Kirche | Altar mit Kerzen, acht Bankreihen, Mittelgang mit Läufer, Orgel, Taufstein, Buntglasfenster |
| Schule | Tafel, Lehrerpult, acht Schulbänke, Globus, Uhr |
| Stadtbibliothek | Teppichboden, Bücherregale, Lesetische mit Lampen, Ausleihtheke |
| Supermarkt | Kühlregal, Regalgänge, Obststand, zwei Kassen, Einkaufswagen |
| Baumarkt | Schwerlastregale, Bretter, Farbeimer, Zuschnitt-Werkbank, Kasse |
| Lager | Hochregal, Paletten, Gabelstapler, Fahrspuren |
| Autowerkstatt | Hebebühne mit Auto, Werkzeugwand, Reifenstapel, Ölfässer, Ölflecken |
| Tankstelle | Kühlregal, Snackregale, Zeitungsständer, Kassentheke, Kaffeeautomat |
| Vereinsheim | dunkle Dielen, Theke mit Hockern, Pokalvitrine, Tische, Wimpel, Dartscheibe |
| Sporthalle | Hallenboden mit Spielfeldlinien, Basketballkorb, Sprossenwände, Turnkasten, Matte, Ballwagen |
| Freibad | Kacheln, Spinde, Kiosk, Drehkreuz, Getränkeautomat, Rettungsring |
| Scheune | Stroh, Heuballen, Traktor, Kuh, Futtertrog, Hühner |
| Bauernhof | Küche mit Herd, Esstisch, Hofladenregal, Kartoffelkisten |
| Laden | Regale mit Waren, Ladentheke, Fässer, Kisten |

**IR-2 Türrichtung.** Die Innentür liegt in der Wand auf derselben Seite wie die Außentür. Wer z. B. nach unten in eine Tür auf der Nordseite eines Gebäudes geht, steht im Raum an der Nordwand, blickt nach unten und läuft weiter nach unten in den Raum; hinaus geht es nach oben. Die Einrichtung wird dazu aus einem Normrahmen (320 × 192 px, Tür unten) gespiegelt (Tür im Norden) bzw. gedreht (Tür im Osten oder Westen, Raum hochkant). Die Sperre aus T-1 bleibt: Nach jedem Durchgang wirkt keine Tür, bis die Steuerung losgelassen oder deutlich anders gelenkt wird.

**Akzeptanzkriterien:** jeder Raum mit eigenem Design und unterschiedlicher Einrichtung; Gang vor der Tür frei; jede Person vom Eingang aus zu Fuß erreichbar und ansprechbar; Innentür auf der Seite jeder Außentür; gehaltene Richtung nach dem Betreten führt weiter in den Raum, nie hinaus (Tests `tests/unit/interiors.test.ts`, `tests/e2e/cross/zahlenheim-gebaeude.spec.ts`).

**Technik:** `Interior.exitSide`, `exitDir`, `decor`, `design`; `normToWorld()` bildet den Normrahmen ab; `GameCore.autoDoor` prüft die Innentür in Richtung `exitDir`. Räume ohne Design erhalten einen leeren Raum (`LEERER_RAUM`). Darstellung `src/scenes/interiorView.ts`.

## TG-1 Auffällige Türen (TG-A1, TG-E1, 19.12.2026)
- Außentür: Fassadenfeld mit rot-weißem Vordach, Rahmen, Türblatt mit Fenstern, Stufe und Fußmatte; Form in `src/scenes/tuerOptik.ts`, je Türseite gedreht.
- Fußmatte leuchtet weiß in Spielernähe (112 px), nicht bei verschlossenen besonderen Räumen.
- Innenausgang mit dunklem Türrahmen und gleicher Fußmatte.

## NS-1 Aufgaben passend zur Umgebung (NS-A1, NS-E1 bis NS-E3, 21.12.2026)
Auftrag des Game Directors: Die Mathematikaufgaben der NPCs sollen zu ihrer Umgebung und Situation passen. Bisher stellten die Aufgaben-NPCs und die Marktverkäufer die Aufgaben der Generatoren unverändert, also nackte Rechnungen oder fremde Einkleidungen (Läuferin an der Tankstelle, Hefte im Freibad).

**Technik.** Eine Szene kleidet eine fertig erzeugte Aufgabe nachträglich ein (`src/missions/szenen/`). Die Generatoren bleiben unverändert; Lehrkraft-Aufträge haben keine Szene und sind nicht betroffen.
- `RecipeEntry.szene` nennt die Szene (z. B. `tankstelle`, `markt-obst`). `generateMissionTasks` ruft `einkleiden(aufgabe, szene)` auf. Passt die gezogene Aufgabe nicht zur Szene (Ergebnis `null`), wird wie beim Variantenfilter neu gezogen (höchstens 200 Versuche).
- Eine Szene enthält je Generatorfamilie einen Einkleider. Er ersetzt Aufgabentext, bei Bedarf Hilfen und Lösungsweg, und kann Längen in Text, Abbildung, Hilfen, Lösung und Parametern von cm auf m, dm oder mm umstellen (Turnhalle in m, Stoff in dm). Zahlen, Antwortart, erwartete Antwort und Auswertung bleiben gleich; der Fingerprint wird für den neuen Text neu berechnet.
- Plausibilität: Bereiche je Szene für Größen (z. B. Mehl in der Bäckerei 1 bis 50 kg, Temperatur am Freibad ab −15 °C), Seitengrenzen für Figuren, Preis je Stück beim Dreisatz, Tordifferenzen höchstens 6. Aufgaben außerhalb werden verworfen.
- Familien ohne Einkleider in einer Szene bleiben unverändert (z. B. Rätsel-Terme in der Bibliothek werden als Rätsel gerahmt, Algebra sonst nicht).
- Szenen wirken nur auf Generatorniveau 1; alle NPC- und Marktaufträge stehen auf Niveau 1.
- Kataloge: `bausteine.ts` (Einkleider je Aufgabentyp: Dreisatz, Prozent, Brüche, ganze Zahlen, Umrechnen, Rechnen mit Größen, Einheit wählen, Maßstab, Figuren), `katalog.ts` (23 Szenen mit Texten und Bereichen), `einkleidung.ts` (Einheitentausch, Numerus „1 Flasche kostet“).

**Szenen.** Bäckerei, Eisdiele, Rathaus, Kirche, Schule, Bibliothek, Supermarkt, Baumarkt, Lager, Autowerkstatt, Tankstelle, Vereinsheim, Sporthalle, Freibad, Scheune, Bauernhof, Laden und die sechs Marktstände. Die Kollegen in den Räumen (G-E5) nutzen die Szene ihres Gebäudes; der Freibad-Kiosk nutzt `freibad`.

**Geänderte Zuordnung (NS-E2).** Wo eine Familie nicht sinnvoll in die Szene passt, wurde sie getauscht:
| Auftrag | vorher | jetzt | Grund |
|---|---|---|---|
| Supermarkt | M06-PROP-01, -02, -03 | M06-PROP-02, -03 | PROP-01 fragt abstrakt nach Proportionalität von Tabellen |
| Tankstelle (Kollege) | M05-GRO-05, M06-PROP-01 | M05-GRO-05, M06-PROP-02 | wie oben |
| Freibad | M05-INT-01, M05-GRO-02, M06-GEO-06 | M05-INT-01, M05-GRO-02, M05-GEO-02 | Becken als Rechteck statt Dreieck/Trapez |
| Freibad-Kiosk | M06-PROP-01, M05-GRO-05 | M06-PROP-02, M05-GRO-05 | wie oben |
| Markt Gewürze | M06-PROP-01, M06-PROP-03 | M06-PROP-02, M06-PROP-03 | wie oben |

**Prüfung.** Die Rezepte bleiben angeboten (NS-E3), gelten aber mit den neuen Texten erst nach Abnahme der Prüfvorlage als fachlich geprüft. Prüfvorlage aller 40 Orts-Aufträge: `ns/pruefvorlage-npc-aufgaben-gesamt.pdf` im Projektordner (einzeln unter `ns/pruefvorlage-npc/`). Tests: `tests/unit/missions-szenen.test.ts`.

**Offen.** Szenen für die neuen Gebäude-NPCs (GZ) und für die Schritte der Spezialmissionen; Befund am Generator M05-GRO-05 Niveau 1 „teilen“: kann zweimal dieselbe Menge liefern (die Szenen verwerfen solche Aufgaben, der Generator ist unverändert).
