# Betretbare Gebäude mit Aufgaben-NPCs – Zahlenheim (GB-0 bis GB-4)

Teildokument zu `GDD.md` und `docs/welten/WORLD_ZAHLENHEIM.md`. Auftrag des Game Directors vom 16.12.2026 (DECISIONS.md G-E0): „In alle beschrifteten Gebäude soll man hineingehen können. Dort sollen NPC sein, die Aufgaben passend zum Gebäude/der Umgebung stellen.“

**Stand:** GB-1 bis GB-4 umgesetzt (Draft-PR), nicht unabhängig geprüft. Texte vom Game Director abgenommen und Aufträge freigeschaltet (G-F1, 16.12.2026).

## 1. Entscheidungen
| ID | Inhalt |
|---|---|
| G-E0 | Z34 und K-S (keine betretbaren Innenräume) sind für Zahlenheim aufgehoben; N17 und N50 gelten wieder (Betreten bewusst über die Aktionstaste, separate Innenräume). Lehrkräfte bleiben im Freien (Z09). |
| G-E1 | Die NPCs nutzen **vorhandene Generatorfamilien**, passend zum Gebäude ausgewählt; nur Titel, Beschreibung und Begrüßung beziehen sich auf das Gebäude. Keine neuen Generatoren. |
| G-E2 | Innenräume sind **begehbare Raumkarten** (nicht nur ein Dialog). |
| G-E3 | Abgelöst durch SM-E1 (17.12.2026): Alte Werkstatt, Labor und Eiskeller sind betretbare Räume, offen ab der Entdeckung ihres Orts (`docs/spiel/SPIELSYSTEM.md` 7.7); seit GZ-E3 mit je einer zusätzlichen Person mit Auftrag. Seit GZ-E1 36 Innenräume. |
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
Passanten ansprechbar, Markt mit Verkäufern und Fußballfeld gehören zum Thread „Zahlenheim lebendiger machen“ (`docs/welten/LEBENDIGE_WELT.md`). Die Marktverkäufer sollen denselben Mechanismus nutzen (Anbieterart `npc`, Rezept im Katalog `npcRecipes.ts`); Verkäufer stehen im Freien und haben daher kein `interiorId`.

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

## GZ: Gebäude mit Zweck (GZ-A1, GZ-E1 bis GZ-E4, 20.12.2026)
Auftrag des Game Directors vom 20.12.2026: „Es gibt immer noch Gebäude, die keinen Zweck erfüllen. Baue das alles aus.“ Rückfragen hat der Game Director ausdrücklich an Claude abgegeben („du entscheidest über Rückfragen selbst“); entschieden wurde jeweils nach der Empfehlung (DECISIONS GZ-A1).

**Bestand vorher:** 16 Gebäude ohne Beschriftung, Tür und Nutzung (Pfarrhaus, Geschäftszeile Nordost, zehn Gewerbehallen, Stall, zwei Hütten am Ortsrand) sowie die drei Spezialräume, in denen man nach der Entdeckung nur reden konnte.

**Jetzt:** 36 betretbare Gebäude mit 37 Türen. Die 16 Gebäude tragen ihre Nutzung als Beschriftung (`ZWECK_LABELS` in `bebauung.ts`), haben einen eigenen Raum in `rooms.ts` und je drei Personen wie G-E5: Haupt-NPC mit Auftrag, Kollegin oder Kollege mit Auftrag, Besuch nur mit Gespräch. Alte Werkstatt, Labor und Eiskeller bekommen nach der Entdeckung je eine zusätzliche Person mit Auftrag; Haupt-NPC, Sperre und Spezialmissionen bleiben unverändert. Wohn- und Bürgerhäuser bleiben Wohnhäuser ohne Innenraum (GZ-E1).

Neue Einrichtung in `interiorView.ts`: Feuerwehrauto, Bus, Fahrrad, Pflanzentisch, Mischpult, Druckmaschine, Solarmodul, Getränkekisten, Postfächer, Angelständer, Förderband; Wandbilder Kletterwand und „On Air“-Leuchte.

Aufträge: 35 neue Rezepte in `npcRecipes.ts` mit `vorlaeufig: true` (GZ-E4): angeboten, aber **nicht** vom Game Director abgenommen. Sie nutzen nur Generatorfamilien, die auch ein Lehrkraft-Auftrag der Stufe 1 nutzt, darunter erstmals in Gebäuden Diagramme, Vierfeldertafel, Zählprinzip, Winkel, Figuren, Kreis, Koordinaten, Symmetrie und Grundkonstruktionen. Kein Stern (G-E4). Die Einkleidung der Aufgaben in die Szene des Gebäudes übernimmt der Thread „NPC-Aufgaben an Umgebung anpassen“ (Szenen-Mechanismus).

### Vorlage zur Abnahme: neue Gebäude
| Gebäude (Tür) | Person | Begrüßung | Auftrag (Generatoren, Niveau 1) |
|---|---|---|---|
| Pfarrhaus (N) | Pfarrsekretärin Frau Kalender | Grüß Gott! Bald ist Pfarrfest. Ich habe lange Listen über Kuchen, Mithelfende und Gäste, aber noch keinen Überblick. | **Das Pfarrfest**: Frau Kalender plant das Pfarrfest: Lies Säulendiagramme ab und rechne mit Geld und Zeit. (M05-DAT-01, M05-GRO-03; NS-E4) |
| Pfarrhaus (N) | Pfarrer Herr Segen | Der Gemeindesaal bekommt einen neuen Boden, und der Pfarrbrief muss in den Druck. Packen wir es an? | **Gemeindesaal und Pfarrbrief**: Herr Segen plant den neuen Boden und die Termine: Berechne Flächeninhalte von Rechtecken und rechne Größen um. (M05-GEO-02, M05-GRO-02) |
| Pfarrhaus (N) | Ministrantin | Ich darf beim Pfarrfest die Tombola machen. Hoffentlich gewinnt jemand den Hauptpreis! | nur Gespräch |
| Post (N) | Postbeamtin Frau Marke | Hallo! Jedes Paket kommt auf die Waage. Gramm, Kilogramm, Porto: Da muss alles stimmen. | **Pakete und Porto**: Frau Marke wiegt Pakete: Wähle passende Einheiten und rechne mit Größen. (M05-GRO-01, M05-GRO-03) |
| Post (N) | Briefträger Herr Bote | Meine Tour führt durch ganz Zahlenheim. Wie lange brauche ich wohl heute? | **Die Zustelltour**: Herr Bote plant seine Tour: Rechne Zeiten und Längen um und rechne mit dem Dreisatz. (M05-GRO-02, M05-GRO-05) |
| Post (N) | Kunde | Dieses Paket geht zu meiner Oma. Hoffentlich ist es nicht zu schwer. | nur Gespräch |
| Druckerei (S) | Drucker Herr Letter | Hier rattern die Maschinen! Ich drucke Plakate für das Stadtfest, groß, größer, am größten. | **Plakate im Großformat**: Herr Letter vergrößert Entwürfe: Arbeite mit dem Maßstab und bestimme die Symmetrieachsen von Figuren. (M05-GRO-04, M06-SYM-02) |
| Druckerei (S) | Grafikerin Frau Raster | Ich entwerfe Logos und Muster. Spiegelbilder sehen besonders schön aus. | **Logos und Spiegelbilder**: Frau Raster entwirft Muster: Spiegle Punkte an einer Achse und rechne mit direkt proportionalen Zuordnungen. (M06-SYM-01, M06-PROP-02) |
| Druckerei (S) | Kundin | Ich hole die Einladungen für unsere Hochzeit ab. Zweihundert Stück! | nur Gespräch |
| Getränkemarkt (S) | Marktleiterin Frau Sprudel | Kisten, Flaschen, Liter: Ich muss genau wissen, wie viel noch im Lager steht. | **Kisten und Liter**: Frau Sprudel zählt das Lager: Rechne Größen um und rechne mit direkt proportionalen Zuordnungen. (M05-GRO-02, M06-PROP-02) |
| Getränkemarkt (S) | Herr Pfand am Leergut | Am Pfandautomaten kommt jede Flasche zurück. Da rechne ich den ganzen Tag. | **Am Pfandautomaten**: Herr Pfand rechnet das Leergut ab: Rechne nach „Punkt vor Strich“ und mit dem Dreisatz. (M05-INT-03, M06-PROP-02; NS-E4) |
| Getränkemarkt (S) | Kunde | Drei Kisten Apfelschorle für das Fußballturnier. Passt das ins Auto? | nur Gespräch |
| Schreinerei (S) | Schreinermeister Herr Hobel | Servus! Ein schiefer Winkel, und der Schrank wackelt. Bei mir wird jeder Winkel genau bestimmt. | **Winkel am Werkstück**: Herr Hobel prüft jede Ecke: Bestimme Winkelarten und berechne Nebenwinkel und Scheitelwinkel. (M05-WIN-01, M05-WIN-02) |
| Schreinerei (S) | Gesellin Frau Säge | Ich schneide Bretter und Platten zu. Wie viel Holz brauche ich für dieses Regal? | **Bretter und Platten**: Frau Säge schneidet Holz zu: Berechne Flächeninhalte zusammengesetzter Figuren und von Parallelogrammen. (M05-GEO-03, M06-GEO-02) |
| Schreinerei (S) | Kunde | Ich warte auf mein neues Bücherregal. Es riecht hier so gut nach Holz! | nur Gespräch |
| Fahrradladen (S) | Mechanikerin Frau Speiche | Hallo! Räder, Felgen, Speichen: Ohne Radius und Durchmesser passt hier gar nichts. | **Räder und Speichen**: Frau Speiche misst Räder: Bestimme Radius und Durchmesser und rechne Längen um. (M05-FIG-03, M05-GRO-02) |
| Fahrradladen (S) | Verkäufer Herr Kette | Ich plane Radtouren für unsere Kundschaft. Wie weit ist es bis zum Weiher? | **Radtouren planen**: Herr Kette plant Touren: Arbeite mit dem Maßstab der Karte und rechne mit dem Dreisatz. (M05-GRO-04, M05-GRO-05) |
| Fahrradladen (S) | Kundin | Mein Fahrrad hat einen Platten. Zum Glück ist der Laden so nah. | nur Gespräch |
| Gärtnerei (S) | Gärtnerin Frau Blüte | Willkommen im Gewächshaus! Ich teile die Beete auf: ein Teil Tomaten, ein Teil Kräuter, ein Teil Blumen. | **Beete und Anteile**: Frau Blüte teilt ihre Beete auf: Addiere und subtrahiere Brüche und berechne Flächeninhalte von Rechtecken. (M06-FRAC-02, M05-GEO-02) |
| Gärtnerei (S) | Gärtner Herr Samen | Rote, gelbe oder blaue Blumen, groß oder klein: Wie viele verschiedene Sträuße kann ich binden? | **Blumensträuße**: Herr Samen kombiniert Blumen: Bestimme die Anzahl der Möglichkeiten und kürze oder erweitere Brüche. (M05-KOM-01, M06-FRAC-01) |
| Gärtnerei (S) | Kundin | Ich suche Kräuter für meinen Balkon. Basilikum duftet einfach herrlich. | nur Gespräch |
| Feuerwehr (S) | Kommandant Herr Schlauch | Achtung, Feuerwehr! Auf dem Einsatzplan hat jeder Hydrant seine Koordinaten. Hilfst du uns beim Planen? | **Der Einsatzplan**: Herr Schlauch plant Einsätze: Lies Koordinaten im Einsatzplan ab und rechne Wassermengen mit dem Dreisatz. (M05-KOS-01, M05-GRO-05) |
| Feuerwehr (S) | Feuerwehrfrau Frau Leiter | Schläuche, Leitern, Einsatzzeiten: Bei einer Übung muss jede Minute stimmen. | **Schläuche und Leitern**: Frau Leiter bereitet die Übung vor: Rechne Größen um und erkenne parallele und senkrechte Linien. (M05-GRO-02, M05-FIG-02) |
| Feuerwehr (S) | Jugendfeuerwehr | Ich bin bei der Jugendfeuerwehr! Nächste Woche dürfen wir den Schlauch ausrollen. | nur Gespräch |
| Kletterhalle (N) | Trainerin Frau Griff | Hoch hinaus! Die neue Kletterwand besteht aus vielen Flächen. Wie groß ist sie insgesamt? | **Die neue Kletterwand**: Frau Griff plant die Wand: Berechne Flächeninhalte zusammengesetzter Flächen und von Trapezen. (M06-GEO-05, M06-GEO-03) |
| Kletterhalle (N) | Routenbauer Herr Seil | Ich sortiere die Klettergriffe nach ihrer Form. Dreiecke, Rauten, Trapeze: alles dabei. | **Griffe sortieren**: Herr Seil sortiert Klettergriffe: Ordne Dreiecke und Vierecke ihren Arten zu und rechne mit Größen. (M05-FIG-04, M05-GRO-03) |
| Kletterhalle (N) | Kletterin | Die gelbe Route habe ich geschafft. Morgen versuche ich die rote! | nur Gespräch |
| Spielzeugfabrik (N) | Fabrikant Herr Klotz | Bauklötze, Spielwürfel, Schachteln: Für jedes Spielzeug brauchen wir die passende Menge Pappe und Farbe. | **Bauklötze und Schachteln**: Herr Klotz plant Pappe und Farbe: Berechne Oberflächeninhalte von Würfeln und Quadern und rechne mit direkt proportionalen Zuordnungen. (M06-GEO-06, M06-PROP-02) |
| Spielzeugfabrik (N) | Spieleerfinderin Frau Würfel | Ich erfinde neue Brettspiele. Wie viele Möglichkeiten gibt es wohl, die Figuren aufzustellen? | **Neue Spiele erfinden**: Frau Würfel tüftelt an Spielregeln: Bestimme die Anzahl der Möglichkeiten und die Symmetrieachsen von Spielfeldern. (M05-KOM-01, M06-SYM-02) |
| Spielzeugfabrik (N) | Besucher | Hier werden die Kreisel gemacht, die ich zu Hause habe. Wie cool ist das denn? | nur Gespräch |
| Busdepot (S) | Busfahrerin Frau Linie | Hier parken die Stadtbusse über Nacht. Ich plane die Fahrzeiten, damit niemand an der Haltestelle friert. | **Fahrpläne und Fahrgäste**: Frau Linie plant die Linien: Rechne Zeiten um und lies Entwicklungen im Liniendiagramm ab. (M05-GRO-02, M05-DAT-03) |
| Busdepot (S) | Disponent Herr Takt | Wie viele Fahrgäste steigen ein, wie viele aus? Meine Zählungen zeigen es. | **Fahrgäste zählen**: Herr Takt wertet Zählungen aus: Lies Säulendiagramme ab und rechne nach „Punkt vor Strich“. (M05-DAT-01, M05-INT-03) |
| Busdepot (S) | Fahrgast | Ich habe meinen Schal im Bus vergessen. Ob ihn jemand gefunden hat? | nur Gespräch |
| Solarfirma (W) | Ingenieurin Frau Sonne | Auf das Dach der Schule kommen Solarmodule. Wie viel Fläche passt drauf, und wie viel Strom spart das? | **Solarmodule auf dem Dach**: Frau Sonne plant eine Solaranlage: Berechne Flächeninhalte von Rechtecken und bestimme Prozentangaben. (M05-GEO-02, M06-PROP-03) |
| Solarfirma (W) | Elektriker Herr Watt | Mein Stromtagebuch zeigt, wann die Sonne am meisten liefert. Liest du mit? | **Module und Messwerte**: Herr Watt plant Module und rechnet Messwerte aus: Rechne mit dem Dreisatz und berechne Termwerte. (M06-PROP-02, M06-ALG-01; NS-E4) |
| Solarfirma (W) | Hausbesitzer | Ich möchte auch Solarmodule auf mein Dach. Lohnt sich das wohl? | nur Gespräch |
| Radiosender (W) | Moderatorin Frau Funk | Psst, gleich sind wir auf Sendung! Unsere große Umfrage ist fertig, aber wer liest mir die Ergebnisse vor? | **Die große Umfrage**: Frau Funk stellt die Umfrage vor: Lies Anteile im Kreisdiagramm ab und kürze oder erweitere Brüche. (M05-DAT-02, M06-FRAC-01) |
| Radiosender (W) | Techniker Herr Regler | Musik, Nachrichten, Wetter: Ich plane jede Sendeminute. | **Der Sendeplan**: Herr Regler plant jede Sendeminute: Rechne Zeiten um und berechne Termwerte. (M05-GRO-02, M06-ALG-01) |
| Radiosender (W) | Studiogast | Ich darf gleich im Radio von unserem Schulkonzert erzählen. Ich bin so aufgeregt! | nur Gespräch |
| Stall (W) | Stallmeisterin Frau Hafer | Muuuh! Die Kühe haben Hunger. Jede bekommt ihren Anteil am Futter, keine Kuh soll zu kurz kommen. | **Futter für alle**: Frau Hafer teilt das Futter auf: Addiere und subtrahiere Brüche und rechne mit Gewichten. (M06-FRAC-02, M05-GRO-03) |
| Stall (W) | Melker Herr Eimer | Jeden Morgen schreibe ich auf, wie viel Milch die Kühe geben. Mal mehr, mal weniger. | **Milch und Liter**: Herr Eimer schreibt die Milchmengen auf: Rechne Größen um und rechne mit dem Dreisatz. (M05-GRO-02, M05-GRO-05; NS-E4) |
| Stall (W) | Hofbesuch | Das kleine Kälbchen heißt Luna. Ich durfte es streicheln! | nur Gespräch |
| Anglerhütte (O) | Angler Herr Köder | Petri Heil! In meinem Fangbuch stehen alle Fische vom Weiher. Hilfst du mir beim Auswerten? | **Das Fangbuch**: Herr Köder wertet sein Fangbuch aus: Rechne mit Gewichten und Längen und wähle passende Einheiten. (M05-GRO-03, M05-GRO-01; NS-E4) |
| Anglerhütte (O) | Anglerin Frau Rute | Der Weiher ist an manchen Stellen ganz schön tief. Ich messe die Tiefen mit dem Lot. | **Tiefen im Weiher**: Frau Rute misst Wassertiefen: Addiere, subtrahiere, multipliziere und dividiere ganze Zahlen. (M05-INT-01, M05-INT-02) |
| Anglerhütte (O) | Spaziergänger | Hier ist es so ruhig. Nur die Enten schnattern ab und zu. | nur Gespräch |
| Försterhütte (N) | Försterin Frau Fichte | Grüß dich im Wald! Ich zeichne eine neue Wanderkarte. Dafür brauche ich Maßstab und gerade Wege. | **Die Wanderkarte**: Frau Fichte zeichnet eine Wanderkarte: Arbeite mit dem Maßstab und erkenne parallele und senkrechte Wege. (M05-GRO-04, M05-FIG-02) |
| Försterhütte (N) | Vogelkundler Herr Specht | Ich zähle die Vögel am Aussichtspunkt und trage ihre Nester in meine Karte ein. | **Vögel zählen**: Herr Specht kartiert Nester: Lies Säulendiagramme ab und lies Koordinaten ab. (M05-DAT-01, M05-KOS-01) |
| Försterhütte (N) | Wanderin | Von hier oben sieht man bis zur Kirche. Die Pause habe ich mir verdient! | nur Gespräch |

### Vorlage zur Abnahme: zusätzliche Personen in den Spezialräumen
| Raum | Person | Begrüßung | Auftrag (Generatoren, Niveau 1) |
|---|---|---|---|
| Alte Werkstatt | Lehrling Frau Zahnrad | In der Schublade lagen alte Baupläne mit Zirkelbögen und Spiegelachsen. Hilfst du mir, sie zu entschlüsseln? | **Alte Baupläne**: Frau Zahnrad entschlüsselt alte Baupläne: Erkenne Grundkonstruktionen und spiegle Punkte an einer Achse. (M06-KON-01, M06-SYM-01) |
| Labor | Assistent Herr Formel | Auf der Tafel stehen lauter Terme. Vereinfachen, einsetzen, Gleichungen lösen: Das ist meine Aufgabe. | **Formeln an der Tafel**: Herr Formel vereinfacht die Terme an der Labortafel: Fasse Terme zusammen und löse einfache Gleichungen. (M06-ALG-02, M06-ALG-03) |
| Eiskeller | Helferin Frau Firn | Ich messe jeden Tag die Temperatur hier unten. Draußen plus, drinnen minus: Rechnest du mit? | **Kälte messen**: Frau Firn vergleicht Temperaturen drinnen und draußen: Addiere, subtrahiere, multipliziere und dividiere ganze Zahlen. (M05-INT-01, M05-INT-02) |

### Offen
- Texte abnehmen (Namen, Begrüßungen, Auftragstitel und -beschreibungen); danach `vorlaeufig` durch `freigegeben` ersetzen.
- Gestalterische Abnahme der 16 Räume; iPad-Blick.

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

Der Befund am Generator M05-GRO-05 Niveau 1 (zweimal dieselbe Menge) ist mit AN-1 behoben.

## NS-2 Szenen für die neuen Gebäude und die Spezialmissionen (NS-A2, NS-E4, NS-E5, 21.12.2026)
Folge zu NS-1: Auch die 35 Aufträge der neuen Gebäude (GZ) und die Aufgabenschritte der Spezialmissionen bekommen eine Szene. Technik wie NS-1 (nur Niveau 1, Zahlen und Antworten unverändert, unpassende Ziehungen werden neu gezogen).

**Neue Bausteine** (`bausteine.ts`): `rahmen` (ein Satz vor Aufgaben ohne Sachkontext, z. B. Labortafel, Zahlenschloss, Bauplan), `kontextwahl` (nur Diagramm-Kontexte, die zum Ort passen), `umbenennen` (Wortersatz in Text, Abbildung, Hilfen und Lösung, z. B. Freibad-Besucher → Fahrgäste der Linie 2), `kombinieren` (Anzahl der Möglichkeiten mit eigenem Baumdiagramm, z. B. Blumenstrauß, Spielbrett, Trikot und Hose). Eine Einkleidung kann jetzt auch die Abbildung ersetzen. In `katalog.ts` neu `arbeitszeit` (Dreisatz mit Arbeitszeiten).

**Szenen für die Gebäude.** Alte Werkstatt, Eiskeller, Labor, Pfarrhaus, Post, Druckerei, Getränkemarkt, Schreinerei, Fahrradladen, Gärtnerei, Feuerwehr, Kletterhalle, Spielzeugfabrik, Busdepot, Solarfirma, Radiosender, Stall, Anglerhütte, Försterhütte. Beispiele: Wassertiefen im Weiher in dm, Pfandkasse im Getränkemarkt, Beetreihen in der Gärtnerei, Fahrgäste im Bus, Vögel am Futterhaus statt verkaufter Brezen.

**Geänderte Zuordnung (NS-E4).**
| Auftrag | vorher | jetzt | Grund |
|---|---|---|---|
| Pfarrhaus (Frau Kalender) | M05-DAT-01, M05-DAT-04 | M05-DAT-01, M05-GRO-03 | Vierfeldertafel ohne Bezug zum Pfarrfest |
| Getränkemarkt (Herr Pfand) | M05-INT-03, M06-PROP-01 | M05-INT-03, M06-PROP-02 | PROP-01 abstrakt (wie NS-E2) |
| Solarfirma (Herr Watt) | M05-DAT-03, M06-ALG-01 | M06-PROP-02, M06-ALG-01 | Liniendiagramme haben feste fremde Kontexte |
| Stall (Herr Eimer) | M05-DAT-03, M05-GRO-05 | M05-GRO-02, M05-GRO-05 | wie oben |
| Anglerhütte (Herr Köder) | M05-DAT-04, M05-GRO-01 | M05-GRO-03, M05-GRO-01 | Vierfeldertafel ohne Bezug zum Fangbuch |

**Spezialmissionen (NS-E5).** 18 Aufgabenschritte in `spezialKatalog.ts` tragen eine Szene passend zum Dialog (Materialraum, Stadtfest, Tankstelle, Supermarkt, Hofplan, Weidezaun, Lagerfläche, Alte Werkstatt, Zahlenschloss und Passwort im Labor, Stadtplan im Rathaus, Kirchturmuhr, Klettergerüst am Spielplatz, Vereinstraining, Freibad-Besucher). Die Dialoge sind unverändert. Ohne Einkleidung bleiben Herr Kommas Schritt „vergleich“ (M06-PROP-01, abstrakte Tabellen) und Frau Zufalls Schritt „prüfen“ (M05-DAT-02, ihre eigenen Diagramme).

**Prüfung.** Nicht fachlich freigegeben; Prüfvorlage im Projektordner `ns2/`.

## OA-1 Szenen für die Welten 2 bis 4 (OA-E1, OA-E2, 23.12.2026)
62 Personen in Termstadt, Achsenburg und Wurzelburg stellten neutrale Aufgaben, weil ihr Gebäude keine Szene aus Zahlenheim teilt. Sie haben jetzt eigene Szenen in `src/missions/szenen/katalogWelten.ts`, zugeordnet in der Spalte „Szene“ von `orteTermstadt.ts` und `orteWelten.ts`. Technik und Regeln wie NS-1 und NS-2 (nur Niveau 1, Zahlen und Antworten unverändert). Gleiche Orte teilen sich eine Szene (Bank, Hotel, Losbude, Wasserturm, Bootsbau, Burgverlies, Rittersaal, Sternwarte und Fernrohr). `missions-szenen.test.ts` verlangt für jede Person der Welten 2 bis 4 eine Szene.

Abgenommen am 23.12.2026 (OA-F1); Prüfvorlage: `docs/pruefung/PRUEFVORLAGE_ORTSAUFGABEN.md`.

## HB-1 Weitere Häuser in Zahlenheim und Termstadt (HB-A1, HB-E1 bis HB-E5, 25.12.2026)
**Stand:** umgesetzt; Texte und Aufgabenrahmen vorläufig, Abnahme durch den Game Director offen. Zahlenheim hat damit 55 Innenräume mit 56 Türen.

- **Daten:** je Welt eine Datei (`src/interiors/haeuserZahlenheim.ts`, `haeuserTermstadt.ts`) mit Gebäude, Türseite, Beschriftung, Raum, zwei oder drei Personen und optionalem Auftrag. `haeuser.ts` bildet daraus Kennungen (`innen-zh-haus-…`, `npc-zh-haus-…`) und die Beschriftung der Karte. Ein neues Haus braucht nur eine weitere Zeile.
- **Räume:** `roomsHaeuser.ts` (Einrichtung), `src/scenes/moebelHaeuser.ts` (Zeichnung). Mit `ton` bekommt derselbe Raum andere Farben.
- **Aufträge:** Szenen in `src/missions/szenen/katalogHaeuser.ts`.
- **Prüfung:** `tests/unit/haeuser.test.ts` (Türen frei und erreichbar, Abstand zu Lehrkräften, Personen ansprechbar, Aufträge lösbar), `missions-szenen.test.ts`.
- **Geschichten:** In Zahlenheim fehlt die goldene Null des Gasthofs (Gasthof, Redaktion, Detektei, Friseur, Kindergarten). In Termstadt wurde das große hölzerne x des Theaters falsch geliefert (Theater, Möbelwerk, Filmstudio).

### Zahlenheim
| Haus | Personen | Auftrag |
|---|---|---|
| Apotheke | Apothekerin Frau Tropfen, Kunde, Kundin | Salben und Säfte (`M05-GRO-01`, `M05-GRO-03`) |
| Goldene Null | Wirtin Frau Schöpf, Stammgast Herr Prost, Gast | Mittagstisch für alle (`M05-GRO-05`, `M06-FRAC-02`) |
| Zahlenheimer Anzeiger | Redakteurin Frau Zeile, Reporter Herr Notiz, Praktikantin | Zahlen für die Titelseite (`M05-DAT-01`, `M05-DAT-02`) |
| Friseur | Friseurmeister Herr Locke, Kundin | Schnittlängen und Rabatte (`M05-GRO-02`, `M06-PROP-03`) |
| Heimatmuseum | Museumsleiterin Frau Vitrine, Aufseher Herr Leise, Besucherin | Das Stadtmodell (`M05-GRO-04`, `M06-ALG-01`) |
| Tierarztpraxis | Tierärztin Frau Pfote, Katzenhalter, Mädchen mit Hamster | Sprechstunde für Tiere (`M05-GRO-03`, `M05-GRO-05`) |
| Kindergarten | Erzieherin Frau Purzel, Emil, Ayla | Formen und Verkleidungen (`M05-KOM-01`, `M05-FIG-04`) |
| Musikschule | Musiklehrerin Frau Dur, Trommler, Geigenschülerin | Brüche im Takt (`M06-FRAC-01`, `M06-FRAC-02`) |
| Detektei Spur | Detektivin Frau Spur, Assistent Herr Lupe | nur Gespräche |
| Torwächterhaus | Nachtwächter Herr Laterne, Eule Huberta | nur Gespräche |
| Schneiderei | Schneiderin Frau Saum, Schneider Herr Zwirn | nur Gespräche |
| Zwillingshaus | Pia, Paul, Mutter Frau Doppel | nur Gespräche |
| Haus Knopf | Sammler Herr Knopf, Frau Knopf | nur Gespräche |
| Atelier | Malerin Frau Fluchtpunkt, Modell Herr Starr | nur Gespräche |
| Haus Linde | Oma Rosa, Opa Hans, Enkel Leo | nur Gespräche |
| Tüftlerhaus | Erfinderin Frau Geistesblitz, Roboter Rechni | nur Gespräche |
| Fußball-WG | Stürmerin Kim, Torwart Deniz, Mitbewohnerin Jo | nur Gespräche |
| Haus am Park | Entenfreundin Frau Schnatter, Herr Schilf | nur Gespräche |
| Haus Vollgas | Rennfahrerin Frau Vollgas, Mechaniker Herr Boxenstopp | nur Gespräche |

### Termstadt
| Haus | Personen | Auftrag |
|---|---|---|
| Fahrradfabrik | Werkmeisterin Frau Felge, Testfahrer | Räder vom Band (`M05-GRO-05`, `M07-IND-01`) |
| Nudelfabrik | Nudelmeister Herr Spirelli, Verkosterin | Teig für lange Nudeln (`M05-GRO-03`, `M07-ALG-04`) |
| Recyclinghof | Hofleiterin Frau Tonne, Anlieferer | Alles schön sortiert (`M05-GRO-02`, `M07-ALG-01`) |
| Möbelwerk | Tischlerin Frau Furnier, Lehrling | Platten und schräge Ecken (`M05-GEO-02`, `M07-WIN-02`) |
| Eisfabrik | Eismeister Herr Zapfen, Arbeiterin | Kühl gerechnet (`M05-INT-01`, `M07-PRO-01`) |
| Filmstudio | Regisseurin Frau Klappe, Schauspieler | Szene eins, Aufgabe eins (`M05-GRO-02`, `M07-ALG-02`) |
| Seilerei | Seilerin Frau Tau, Seemann | Seile auf Länge (`M05-GRO-03`, `M07-WIN-01`) |
| Schiffsausrüster | Händler Herr Kompass, Matrosin | Alles für große Fahrt (`M05-GRO-05`, `M07-VEK-01`) |
| Großbäckerei | Backmeister Herr Knusper, Nachtschicht | Bleche in der Nachtschicht (`M06-FRAC-02`, `M07-IND-01`) |
| Uhrmacher | Uhrmacher Herr Unruh, Kundin | Zeiger und winzige Räder (`M05-WIN-01`, `M07-ZEH-02`) |
| Blumenladen | Floristin Frau Blatt, Kunde | Sträuße nach Wunsch (`M05-KOM-01`, `M07-PRO-01`) |
| Apotheke | Apotheker Herr Pille, Kundin | Winzige Mengen (`M05-GRO-01`, `M07-ZEH-02`) |
| Theater am Kirchhof | Theaterdirektorin Frau Vorhang, Schauspieler, Souffleuse | Kostüme und Kulissen (`M05-KOM-01`, `M07-PAR-01`) |
| Friseur | Friseurin Frau Scheitel, Kunde | Viele Köpfe, wenig Zeit (`M06-PROP-03`, `M07-IND-01`) |
| Musikschule | Klavierlehrer Herr Moll, Flötistin | Halbe, Viertel, Achtel (`M06-FRAC-01`, `M07-ALG-04`) |
| Reisebüro | Reiseberaterin Frau Fernweh, Urlauber | Mit dem Finger auf der Karte (`M05-GRO-04`, `M07-PRO-01`) |
| Fahrschule | Fahrlehrer Herr Kupplung, Fahrschülerin | Theoriestunde (`M05-GRO-05`, `M07-WIN-01`) |
| Haus am Nordtor | Frau Rübe, Herr Rübe | nur Gespräche |
| Haus Kompassrose | Kartografin Frau Legende, Neffe Milo | nur Gespräche |
| Haus Burgblick | Maler Herr Pinsel, Schülerin Edda | nur Gespräche |
| Haus Gleisblick | Modellbauer Herr Spur, Tochter Nele | nur Gespräche |
| Haus Sonnenschein | Frau Sonnenschein, Sohn Jaron, Oma Sonnenschein | nur Gespräche |
| Wohnblock Mitte | Student Ole, Studentin Rieke, Studentin Mai | nur Gespräche |
| Fanwohnung | Superfan Herr Schal, Tochter Svea | nur Gespräche |
| Haus Seerose | Frau Seerose, Taucher Herr Blubb | nur Gespräche |
| Haus Sandburg | Schriftstellerin Frau Kapitel, Kater Komma | nur Gespräche |

## GO: weitere Betriebe und Wohnhäuser in Achsenburg und Wurzelburg (GO-1, GO-2, 25.12.2026)
Auftrag des Game Directors vom 25.12.2026: „noch sind viele Gebäude nicht begehbar, baue dass sinnvoll aus“ (DECISIONS GO-A1). In beiden Städten waren die Häuser der Häuserblöcke nur Kulisse. 45 davon sind jetzt begehbar: Achsenburg hat 62 Innenräume (bisher 40), Wurzelburg 67 (bisher 44). Alle sind von Anfang an offen und stehen nicht im Spielstand.

**GO-1 Betriebe.** Je Betrieb eine Hauptperson mit Auftrag (Niveau 1, XP, kein Stern) und ein Gast mit Gespräch. Der Gast gibt einen Hinweis auf eine Lehrkraft oder einen Ort oder erklärt eine Spielregel. Verwendet werden nur vorhandene Generatorfamilien, eingekleidet passend zum Ort; Zahlen und Antworten bleiben unverändert. Die Familien folgen NA-E6 (Achsenburg: eine aus Jgst. 5/6, eine aus 7/8) und NW-E1 (Wurzelburg: nur 7 bis 9).

| Achsenburg | Hauptperson | Auftrag | Familien |
|---|---|---|---|
| Zirkelschmiede | Zirkelmacherin Frau Schenkel | Kreise und Winkel anreißen | M05-FIG-03, M07-WIN-01 |
| Schreibwaren | Verkäufer Herr Radierer | Blöcke, Stifte und Preise | M06-PROP-02, M07-PRO-01 |
| Kino | Filmvorführerin Frau Spule | Popcorn und Plätze | M05-KOM-01, M08-FKT-01 |
| Schneiderei | Schneidermeister Herr Saum | Stoffe zuschneiden | M05-GEO-02, M08-DRE-01 |
| Töpferei | Töpferin Frau Tonscherbe | Ton und Tassen | M05-GRO-05, M08-HFK-01 |
| Reisebüro | Reiseberaterin Frau Fernweh | Wohin soll es gehen? | M05-INT-01, M07-PRO-01 |
| Modellbahnclub | Vereinsvorstand Herr Spurweite | Die Stadt im Kleinen | M05-GRO-04, M08-GER-01 |
| Stellwerk | Fahrdienstleiterin Frau Signal | Gleise auf dem Plan | M05-FIG-02, M07-WIN-01 |
| Imkerei | Imkerin Frau Wabe | Honig in Gläsern | M05-GRO-02, M07-IND-01 |
| Limonadenfabrik | Limonadenmacher Herr Blubber | Flaschen und Gleichungen | M06-PROP-02, M08-GLE-01 |
| Feuerwehr | Kommandantin Frau Löschzug | Wasser marsch! | M05-GRO-05, M08-EXT-01 |
| Tierarztpraxis | Tierärztin Frau Pfote | Gewichte und Patientenkartei | M05-GRO-03, M08-DAT-01 |
| Spielecafé | Wirt Herr Rösselsprung | Zug um Zug | M05-KOS-01, M07-VEK-01 |

| Wurzelburg | Hauptperson | Auftrag | Familien |
|---|---|---|---|
| Geigenbau | Geigenbauerin Frau Saite | Saiten und Baupläne | M07-IND-01, M09-STR-01 |
| Holzspielzeug | Drechsler Herr Kugelrund | Räder und Kreisel | M09-KRE-01, M09-KRE-02 |
| Steine und Kristalle | Sammlerin Frau Quarz | Kristalle bestimmen | M08-VIE-01, M09-PYT-01 |
| Pilzzucht | Pilzzüchter Herr Hut | Pilze verdoppeln sich | M07-ZEH-02, M08-POT-01 |
| Kletterhalle | Klettertrainer Herr Karabiner | Routen und Steigungen | M08-GER-01, M09-PYT-01 |
| Kräuterladen | Kräuterfrau Frau Salbei | Mischungen und Preise | M08-BRG-01, M07-PRO-01 |
| Buchbinderei | Buchbinder Herr Falz | Seiten und Formate | M08-BIN-01, M09-FLA-01 |
| Weberei | Weberin Frau Schussfaden | Fäden wie Geraden | M09-LIN-02, M07-VEK-02 |
| Schuhmacher | Schuhmacher Herr Sohle | Welche Größe passt? | M07-DAT-01, M08-HFK-01 |
| Segelmacherei | Segelmacherin Frau Böe | Dreiecke für den Wind | M07-DET-01, M09-PYT-01 |
| Malschule am See | Maler Herr Klecks | Nah und fern | M09-STR-01, M09-STR-02 |
| Fahrradladen | Zweiradmechanikerin Frau Ritzel | Rund ums Rad | M09-KRE-01, M07-PRO-01 |
| Radio Wurzelfunk | Moderatorin Frau Durchsage | Zahlen auf Sendung | M08-FKT-01, M09-WKT-01 |

**GO-2 Wohnhäuser.** Nur Gespräche, zwei oder drei Personen je Haus. Die Texte greifen den roten Faden der Welt auf: in Achsenburg den Achsentag und den verschwundenen Burgtorschlüssel, in Wurzelburg das Waldfest zum 1024. Jahresring.

- Achsenburg: Haus Ursprung (`alt-s-12`), Atelier am Achsenstein (`alt-n-32`), Detektei Lupenrein (`alt-o1-11`), Tüftlerwerkstatt (`bhf-so-22`), Sternguckerhaus (`rand-w1-11`), Familie Karo (`gitter-33-11`), WG Quadratwurzel (`gitter-21-12`), Künstlerwohnung (`park-w-21`), Haus am Weinberg (`rand-o1-11`).
- Wurzelburg: Haus Jahresring (`alt-no2-12`), Kostümkammer (`alt-so1-12`), Erfinderhaus (`nord-5-12`), Haus der Baumforscherin (`nord-1-12`), Kapitänshaus (`hafen-1-21`), Familie Welle (`hafen-4-12`), Strand-WG (`see-4-23`), Detektei Spürnase (`neu-2-12`), Haus Gleisbett (`neu-6-22`), Schaustellerhaus (`kirmes-ost-11`).

**Technik.** Daten der Betriebe in `src/interiors/orteBetriebe34.ts`, Räume in `roomsBetriebe34.ts`, Möbel in `src/scenes/moebelBetriebe34.ts`, Szenen in `src/missions/szenen/katalogBetriebe34.ts`; Wohnhäuser in `haeuserAchsenburg.ts` und `haeuserWurzelburg.ts` (Format HB-1, `haeuser.ts`). Die Karten geben den Häusern mit `StadtBau.widme` Schild und Fassade und mit `beschrifteWohnhaeuser` das Schild. Grundrisse, Wege und Kollision bleiben gleich. Achsenburger Häuser mit Namen zeigen den Namen statt der Koordinate.

**Prüfung.** `tests/unit/betriebe34.test.ts`, `haeuser.test.ts`, `world/welten34.test.ts` und `missions-szenen.test.ts`. Texte und Zusammenstellung der Aufträge sind vorläufig, Abnahme offen.
