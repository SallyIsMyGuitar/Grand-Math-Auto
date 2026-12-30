# Entscheidungsregister
Vollständige Historie aller Entscheidungen seit der Konzeptphase (02.12.2026). Frühere Einträge verweisen auf Phasen, Roadmap und Pakete, die nicht mehr gelten; maßgeblich ist der jeweils spätere Eintrag, insbesondere DOK-E1.

**Hinweis (08.12.2026):** Die konzeptionelle Neuausrichtung (D25, N01–N100, Abschnitt „Konzeptionelle Neuausrichtung“ im Archiv) löst mehrere der folgenden Konzeptentscheidungen ganz oder teilweise ab. Sie bleiben als historischer Stand erhalten und sind im Statusfeld gekennzeichnet.

| ID | Entscheidung | Status |
|---|---|---|
| D01 | Gewaltfreie GTA-inspirierte Sandbox, Mathematik zentral, keine Storypflicht | bestätigt · historisch; teilweise abgelöst durch N01, N07 (D25) |
| D02 | Vier frei zugängliche Städte, komprimierte Realität, 5–9 | bestätigt · historisch; abgelöst durch N05, N08, N47 (D25) |
| D03 | Fester Avatar, stationäre Lehrer, bewegte NPCs, Terminals | bestätigt · historisch; teilweise abgelöst durch N10, N19, N20, N39 (D25) |
| D04 | Fahrzeuge frei, harmlose Kollisionen, keine Besitz-/Geldmechanik | bestätigt |
| D05 | Drei Missionstypen, wiederholbar, höchstens eine aktiv, kein Zeitdruck | bestätigt · historisch; teilweise abgelöst durch N02, N11, N32 (D25) |
| D06 | Drei Schwierigkeitsstufen, einfache adaptive Anpassung | bestätigt · historisch; teilweise abgelöst durch N12, N68 (D25) |
| D07 | Vollständiges offizielles Grundwissen I und II/III, Profilfilter | bestätigt · historisch; abgelöst durch N23 (D25) |
| D08 | Regelbasierte Validierung, gestufte Hilfen, Skip nach Lösung, gekürzte Endbrüche | bestätigt · durch D26 (B05, B06) bekräftigt und präzisiert |
| D09 | XP, sechs Ränge, Buch, keine Ranglisten/Überwachung | bestätigt · historisch; teilweise abgelöst durch N03, N25, N-RANG (D25) |
| D10 | Lokale Speicherung und portabler Code, keine Konten | bestätigt · historisch; abgelöst durch N21 (D25) |
| D11 | Tablet-first, Tastatur, minimalistische UI, nur Hochdeutsch | bestätigt · historisch; teilweise abgelöst durch N27 (D25) |
| D12 | Hybridgrafik, natürliche Farben, statisches Panorama, funktionale Animationen | bestätigt · historisch; teilweise abgelöst durch N93 (D25) |
| D13 | Keine Musik, Umgebung und positive Effekte separat schaltbar | bestätigt · historisch; teilweise abgelöst durch N91, N95 (D25) |
| D14 | Grand Math Auto als Arbeitstitel, Rechteprüfung vor Veröffentlichung | bestätigt / Prüfung offen |
| D15 | Phaser/TS/Vite und ergänzender Stack, modular, statisch | bestätigt |
| D16 | Schrittweise Roadmap, KI-Rollen, Reviews und Fachfreigabe | bestätigt · historisch; teilweise abgelöst durch D25, N33 |
| D17 | 14 Markdown-Dokumente, GitHub als Projektgedächtnis | bestätigt |
| D18 | Eigenverantwortliche Wiederholung, keine Lernplanung | bestätigt |

**Archiv:** Die Abschnitte vom 03.12. bis 14.12.2026 (T-, O-, N-, E-, K-, Z-, CI-, ZH-/ZD-, G1 bis G11 und GR-Nummern) stehen unverändert in `docs/archiv/DECISIONS_BIS_2026-12-14.md` und gelten weiter. Einträge nennen Dateien mit dem Namen ihrer Zeit; der heutige Ort steht in `README.md`.

## Wiederholbare Mathematikmissionen Zahlenheim (15.12.2026, Game Director)
Auftrag des Game Directors vom 15.12.2026: wiederholbare Mathematikmissionen bei den Lehrkräften in Zahlenheim nach dem aktuellen Zielkonzept entwickeln (gesonderter Auftrag im Sinne von D25; die ursprüngliche Roadmap bleibt pausiert). Grundlage: Bestandsaufnahme vom 15.12.2026; Spezifikation `MISSIONEN_ZAHLENHEIM.md`. Der Game Director hat alle Punkte nach der vorgelegten Empfehlung entschieden. **Konzeptionell entschieden, nicht implementiert.**

| Nr. | Entscheidung | Folge |
|---|---|---|
| M-E1 | Der erste Missions-Vertikalschnitt beginnt mit **Frau Bruchmann** (Bruchrechnung, Stufe 1, M06-FRAC-01/02 auf Generatorniveau 1). Vorher wird Q16 behoben. | MA-1, MA-4 |
| M-E2 | Größe und Stufe werden im **Annahmedialog** der Lehrkraft gewählt: Stufe (nur freigeschaltete), Größe 3/5/10 mit Vorauswahl 5, dann „Annehmen“. Entscheidet K-D für die wiederholbaren Missionen; die Frage nach einer eigenen Wahl für Spezialmissionen bleibt offen. | MA-4 |
| M-E3 | Die Ergebnisübersicht zeigt bereits Leistung (richtige Erstversuche), XP nach der vorläufigen Tabelle (GDD 8.1) und „Stern erreicht“ ja/nein; **nichts wird gespeichert**. | MA-3 |
| M-E4 | Der Vertikalschnitt bietet **nur Stufe 1** an; eine Freischaltung per Stern zunächst nur für die laufende Sitzung folgt in einem späteren Paket. Kein Vorgriff auf den Spielstandscode. | MA-2, später |
| M-E5 | G9 wird **je Lehrkraft** aufgehoben: Ein Angebot erscheint nur bei Lehrkräften mit fachlich geprüftem Rezept, alle übrigen bleiben reine Charakterdialoge. | MA-4 |
| M-E6 | Die Diedorf-Missionen bleiben als Testfixture, bis das Rezeptmodell sie ersetzt; danach entfällt die Terminal-Mission (N20). | MA-2, MA-4 |
| M-E7 | Die fachliche Prüfung erfolgt über eine **generierte Prüfvorlage** (z. B. 30 Beispielaufgaben je Rezept mit Hinweisen und Musterlösungen) zur Freigabe durch den Game Director. | MA-5 |
| M-E8 | Freigabe für **MA-0** (diese Spezifikation) und **MA-1** (Q16) im Repository, je eigener Branch und Draft-PR. | PR MA-1 #41 |
| M-E9 | Das technische Review von **MA-0** (#42) und **MA-1** (#41) übernimmt auf Anweisung des Game Directors Claude selbst statt Codex. Hinweis: Das ist kein unabhängiges Review im Sinne von AGENTS.md, weil Umsetzung und Prüfung vom selben Modell stammen. | Review-Ergebnis in den PRs |

## Fachliche Abnahme Vertikalschnitt Frau Bruchmann (16.12.2026, Game Director)
| ID | Entscheidung | Umfang |
|---|---|---|
| M-F1 | Der Game Director hat die fachliche Prüfvorlage des Rezepts `frau-bruchmann-s1` abgenommen („Passt alles abgenommen“, 16.12.2026): 30 Aufgaben (je 15 aus M06-FRAC-01 und M06-FRAC-02, Generatorniveau 1, alle Varianten; Seeds `pruefvorlage#frau-bruchmann-s1#…`, erzeugt mit `scripts/pruefvorlage.mjs`) mit erwarteter Antwort, Hinweis 1, Hinweis 2 und Musterlösung, ohne Befund. Damit gilt das Rezept `frau-bruchmann-s1` als **fachlich freigegeben** (M-E5, M-E7), einschließlich der Kürzungshinweise ohne „ggT“ (Q16). | nur dieses Rezept; keine Aussage über andere Niveaus oder Varianten der Familien ; Katalogstatus siehe M-F4 |
| M-F2 | Freigegeben sind außerdem die Dialogtexte des Auftrags: Beschreibung „Frau Bruchmann hat frisch geschnittene Bruchaufgaben für dich: kürzen, erweitern, addieren und subtrahieren.“ und die Größenbezeichnungen „Kurzauftrag · 3 Aufgaben“, „Standardauftrag · 5 Aufgaben“, „Großauftrag · 10 Aufgaben“. | Dialog Frau Bruchmann |
| M-F4 | Auf Rückfrage zum Katalogstatus hat der Game Director GW6-04 und GW6-05 in `CURRICULUM.md` als **fachlich freigegeben** bestätigt (16.12.2026). | Katalog Dimension 4; Abdeckung (Dimension 3) und AF18 unverändert |
| M-F3 | Weiterhin offen: physischer iPad-Test nach `PRUEFLISTE_MISSIONEN_IPAD.md` (gemeinsam mit der Grafik-Abnahme); die XP- und Sternwerte in `src/missions/balancing.ts` bleiben vorläufig. | – |

## Aufträge der weiteren Lehrkräfte Zahlenheim (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| M-E10 | Auftrag des Game Directors vom 16.12.2026: „Baue die Aufträge für alle weiteren Lehrer“ nach dem Muster von Frau Bruchmann (Rezept je Lehrkraft, Stufe 1, Größen 3/5/10, XP und Stern vorläufig). Herr Winkel und Frau Zufall bleiben ohne Angebot, weil sie keine Generatorfamilie haben; kein Generatorbau. | MB-0 bis MB-5 (`MISSIONEN_ZAHLENHEIM.md` Abschnitt 5) |

| M-F5 | Der Game Director hat alle fünf Aufträge freigeschaltet („alle freischalten“, 16.12.2026, nach Merge von MB-0 bis MB-5): `herr-ziffer-s1`, `frau-mass-s1`, `frau-kubik-s1`, `herr-komma-s1`, `herr-unbekannt-s1` stehen auf `offered: true`. Damit sind die Vorschläge unten (Rezepte, Titel, Beschreibungen, Befundkorrekturen) angenommen. | Herr Ziffer, Frau Maß, Frau Kubik, Herr Komma und Herr Unbekannt bieten ihren Auftrag an; Herr Winkel und Frau Zufall weiterhin ohne Angebot. Katalogstatus in `CURRICULUM.md` unverändert (keine ausdrückliche fachliche Freigabe einzelner Katalogeinträge wie bei M-F4); physischer iPad-Test und vorläufige XP-/Sternwerte offen wie M-F3 |

**Vorschläge zur Freigabe durch den Game Director (mit M-F5 angenommen):** Zusammensetzung der fünf Rezepte (alle Familien mit Hauptbezug auf Generatorniveau 1), Titel und Beschreibungen der Aufträge, die Befundkorrekturen Q07, Q08 (Stufe 1), Q11, Q12 (dreisatz-einheit), Q13 (Wertebereiche auf Niveau 1) und Q15 (nur Literzeichen) sowie die jeweiligen Prüfvorlagen. Bis zur Freigabe blieben alle fünf Rezepte `offered: false`; seit M-F5 werden sie angeboten.

## Stufen 2 und 3 der Lehrkraft-Aufträge (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| M-E11 | Auftrag des Game Directors vom 16.12.2026: Stufen 2 und 3 der Lehrkraft-Aufträge nach dem Hybridmodell E-01 umsetzen; Go auf die Skizze MS-0 bis MS-6 („Go“). | `MISSIONEN_ZAHLENHEIM.md` Abschnitt 6 |
| M-E12 | Freischaltung, solange es keinen Spielstand gibt: Ein Stern auf Stufe n schaltet Stufe n + 1 frei, nur für die laufende Sitzung (Empfehlung angenommen). | Stufenwahl und Freischaltung im Thread „Spielsystem“ (`src/progress/`); hier nur Rezepte |
| M-E13 | Offene Qualitätsbefunde der Niveaus 2 und 3 werden in den Stufe-2/3-Pools mit behoben (Empfehlung angenommen). | Paket MS-3 |
| M-E14 | Neue Generatorfamilie M06-FRAC-03 (Multiplikation und Division von Brüchen) für Frau Bruchmann (Empfehlung angenommen); gemischte Zahlen (AF18) bleiben offen. | Paket MS-5 |
| M-E15 | Vernetzende Aufgaben der Stufe 3 durch Einstufung vorhandener Varianten; neue nur, wo eine Lehrkraft weniger als zwei hat. Die Einstufungsliste bestätigt der Game Director (Empfehlung angenommen). | Tabelle 6.3, `VERNETZUNG` in `src/missions/stufenRecipes.ts` |
| M-F6 | Der Game Director hat die Prüfvorlagen der Stufen 2 und 3 fachlich abgenommen und die Einstufung der vernetzenden Aufgaben (Tabelle 6.3) bestätigt („alles abgenommen“, 17.12.2026). Umfasst die Rezepte `<lehrkraft>-s2/-s3` aller acht Lehrkräfte, die neue Familie M06-FRAC-03 (Prüfvorlage alle Niveaus) und die Befundkorrekturen aus MS-3. | alle 16 Rezepte `offered: true` (sichtbar, sobald die Stufenwahl des Spielsystems Stufe 2/3 anbietet); Katalogstatus in `CURRICULUM.md` unverändert wie M-F5; Merge erst auf ausdrückliches Go |

## Lebendige Spielwelt Zahlenheim (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| L-E1 | „mach 20 Autos und Fußgänger“ (16.12.2026): nach dem Verkehr folgen die Fußgänger. | LW-3 nach LW-1/LW-2 |
| L-E2 | 20 Verkehrsfahrzeuge statt der vorgeschlagenen 14 (16.12.2026). Geschwindigkeiten bleiben vorläufig. | `TRAFFIC_CAR_COUNT = 20` |
| L-E11 | Auftrag des Game Directors vom 16.12.2026, 18:00: „in alle Beschrifteten Gebäude soll man hineingehen können … Außerdem will ich, dass alle NPC ansprechbar sind. Am Marktplatz/Stadtplatz soll ein kleiner Markt sein, d.h. dort sind viel mehr NPCs. Die Verkäufer des Markts haben auch aufgaben! Am Fußballfeld keine Fußgänger. Dort wird Fußball gespielt. Und das zweite lange sehr schmale Fußballfeld muß aus der Karte entfernt werden“. **Abweichung von N20 (GDD: nur Lehrkräfte als Auftraggeber):** Marktverkäufer (und NPCs in Gebäuden) dürfen Aufträge stellen; Entscheidung des Game Directors. Gebäude betreten: eigener Thread. | LW-5 bis LW-7 (`LEBENDIGE_WELT.md`) |
| L-E12 | „Go mit allen Empfehlungen“ (16.12.2026): Marktstände, Verkäufer und Fußballer im bestehenden Stil (Abstimmung mit dem Optik-Thread); Verkäuferaufträge nur Stufe 1, Größen 3/5/10, Prüfvorlage, bis zur Freigabe abgeschaltet; die Spielfigur greift nicht ins Fußballspiel ein, kann den Ball aber anstoßen; Reihenfolge LW-5, LW-6, LW-7 als Draft-PRs; Textpool der Fußgängersätze zur Freigabe. | LW-5 umgesetzt |
| L-E13 | „freigegeben“ (16.12.2026) auf die Vorlage zu PR #64 und den 40 Fußgängersätzen: LW-5 abgenommen und zum Merge freigegeben; die 40 Sätze (`/mnt/project-files/lw/LW-6-fussgaenger-saetze.md`) unverändert übernommen, Verteilung wie vorgeschlagen (etwa jede dritte Person Ortshinweis, Lehrkrafthinweise selten). Titel der Personen im Dialog neutral („Jemand aus Zahlenheim“, „Team Blau/Hell“, vorläufig). | LW-6 umgesetzt |
| L-E14 | Umsetzung LW-7 (16.12.2026, im Rahmen von L-E11/L-E12, vorläufig): Verkäufer als Anbieterart `npc` der Schnittstelle „Gebäude betretbar“ (#65), nicht in `providers` und nicht auf der Minimap; sechs fiktive Namen, Begrüßungen und Aufträge zur Abnahme; Aufträge `offered: false` bis zur fachlichen Freigabe; 20 zusätzliche Marktbesucher. Zur Entscheidung beim Game Director: Abnahme der Namen, Texte und Prüfvorlage; Freischaltung. | LW-7 umgesetzt, Freigabe offen |
| L-F1 | „Markt freischalten“ (16.12.2026) auf die Vorlage zu PR #66/#67 mit Prüfvorlage der sechs Marktaufträge: Namen, Begrüßungen, Auftragstexte und Prüfvorlage abgenommen; alle sechs Marktaufträge `offered: true`. CURRICULUM-Status unverändert (keine ausdrückliche Katalogfreigabe wie M-F4). | LW-7 freigeschaltet |
| L-E15 | Game Director per Entscheidungskarten (16.12.2026), jeweils nach Empfehlung: L-E3 Verkehrsfahrzeuge nicht besteigbar; L-E4 gesteuertes Fahrzeug hält vor Fußgängern, kein Ausweichen; L-E5 Optik bleibt (Farbvarianten, umgefärbte Spielfigur); L-E7 Umgebungsgeräusche zurückgestellt; L-E8 Ampeln bleiben (vier Einmündungen, Phasen unverändert); L-E9 54 Fußgänger (24/10/20). Damit sind L-E1 bis L-E9 entschieden; Werte zur Fahrzeuggeschwindigkeit (L-E2) bleiben vorläufig. | dokumentiert |
| L-E10 | „Alles mergen was geht“ (16.12.2026, 14:18): LW-1 (#55), LW-2 (#56) und LW-3 (#57) werden ohne das laut AGENTS.md vorgesehene unabhängige Codex-Review gemergt; Entscheidung des Game Directors. Die PRs waren nur durch Claude selbst geprüft (nicht unabhängig). Vorläufige Werte und die Vorschläge L-E3 bis L-E9 bleiben offen; iPad-Test offen. | Merge #55 → #56 → #57; Codex-Review wird nicht nachgeholt (QS-E1) |
| L-E0 | Auftrag des Game Directors vom 16.12.2026: „Die Spielwelt soll lebendig sein. Baue das.“ Umsetzung dessen, was GDD 4.3 und Z15–Z29, Z56 bereits festlegen; Konzeptlücken werden einzeln vorgelegt. Kein Mathematikinhalt. | Pakete LW-0 bis LW-4 (`LEBENDIGE_WELT.md`) |

**Vorschläge zur Entscheidung durch den Game Director (nicht entschieden):** L-E2 Geschwindigkeiten, L-E3 Verkehrsfahrzeuge nicht einsteigbar, L-E4 gesteuertes Fahrzeug gegenüber Fußgängern (K-H), L-E5 Optik von Verkehrsfahrzeugen und Fußgängern, L-E6 Fußgängerdialoge, L-E7 Umgebungsgeräusche, L-E8 Ampelstandorte und Phasen, L-E9 Zahl der Fußgänger (`LEBENDIGE_WELT.md` Abschnitt 6). L-E4 und L-E5 sind in LW-3 nach Empfehlung vorläufig umgesetzt.

**Technische Festlegungen in LW-1 (keine Konzeptänderung, zur Prüfung im Review):** Fahrspurgraph aus dem Straßennetz der Kartenquelle (Rechtsverkehr, ein Viertel der Straßenbreite neben der Mittellinie); Fußgängergassen und Feldwege ohne Verkehr; kinematische Bahnfolge statt Fahrphysik; Kreuzungsfreigabe je Zufahrt mit Rang Hauptstraße vor Nebenstraße (Z17); Wenden nur an Sackgassen und nach 5 s Blockade durch Spielfigur oder abgestelltes Fahrzeug; Verkehrsfahrzeuge als weiche Sperren für das gesteuerte Fahrzeug (Z20, wie H-1); Verkehr im E2E-Build nur mit `?verkehr=an`.

**Technische Festlegungen in LW-3 (keine Konzeptänderung, zur Prüfung im Review):** Gehwegnetz aus dem Fahrspurgraphen mit Überwegen an Kreuzungen; Fahrzeuge halten nur für Fußgänger auf dem Überweg, Wartende an der Bordsteinkante halten keinen Verkehr auf; Haltelinie 24 px vor dem Kreuzungsrand; Spuren über Parkplätzen am Fahrbahnrand gesperrt; Kreuzungsfreigabe endet mit dem Heck, Einfahrt nur mit Platz bis zur nächsten Haltelinie; gegenseitige Blockaden zuerst durch Wenden gelöst.

## Optik Zahlenheim (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| O-E0 | Auftrag des Game Directors vom 16.12.2026: „Überarbeite die Optik. Das soll hochwertiger ausschauen.“ Umsetzung im Rahmen von `STYLE_GUIDE_ZAHLENHEIM.md` und Palette v2; kein Mathematikinhalt, keine Änderung an Kollision, Spielmechanik oder Kartendaten. Abgrenzung zu L-E0 (Verkehr, Fußgänger, Animationen). | Pakete O-1 bis O-5 (`OPTIK_ZAHLENHEIM.md`) |
| O-E1 | Rollout der Pixel-Art auf die ganze Karte gestaffelt: zuerst Laufzeit-Muster in den bestehenden Chunk-Texturen (AP-E05), danach einzelne Wahrzeichen über die Asset-Pipeline. Auf der Entscheidungskarte vorgeschlagen und empfohlen; der Game Director hat die Skizze mit „Go“ freigegeben (16.12.2026), die Karte wurde danach mit der Empfehlung geschlossen. | O-1, O-2; Wahrzeichen später |
| O-E2 | Porträts der sieben fehlenden Lehrkräfte nach dem Weg von R-08: Prompts aus dem Repository (`docs/zahlenheim/optik/o5-portraet-prompts.md`, B-02), Bilderzeugung durch den Game Director in ChatGPT (AP-E01), skriptgestützte Nachbearbeitung auf 128 × 128 und Palette v2, Abnahme je Porträt (16.12.2026, „Wir gehen vor, wie du mir das empfiehlst“). | O-5 |
| O-E3 | HUD-Titel nur „Zahlenheim“ ohne Prototyp-Hinweis; der Entwicklungsstand bleibt im Menü (16.12.2026). | O-4 |
| O-F1 | Gestalterische Abnahme O-1 bis O-4 durch den Game Director („passt alles“, 16.12.2026) nach Vorlage der Bilder (Boden/Dächer, Ausstattung, Lehrkraftfiguren, HUD und Dialog) und der O-5-Prompts. Nicht enthalten: Merge-Freigabe, Codex-Review, Messung auf dem iPad, O-E2 und die noch nicht erzeugten Porträts. | #58–#62 |
| O-F2 | Merge-Freigabe des Game Directors für #58 bis #62 in Reihenfolge (16.12.2026, Entscheidungskarte „Jetzt mergen“); der Codex-Review entfällt für diese Pakete wie bei L-E10. | Merge #58–#62 |
| O-F3 | Gestalterische Abnahme der sieben Porträts aus O-5 und Merge-Freigabe für #63 durch den Game Director („go“, 16.12.2026). | #63 |
| OV-E0 | Auftrag des Game Directors vom 16.12.2026: Optik „ein bisschen zu pixelig“, glatter und moderner gestalten; vor allem die Spielfiguren überarbeiten („wirken ein bisschen wild“), alle Straßen sauber ziehen (Löcher und Fehler), danach generell über die Karte gehen. Ändert den mit O-E0/O-E1 freigegebenen Pixel-Stil; Mathematik, Kollision, Spielmechanik und Kartendaten unverändert. Abgrenzung: Weltdichte, Türen und Fahrzeuge in einem eigenen Auftrag. | Pakete OV-1 bis OV-3 (`OPTIK_ZAHLENHEIM.md` Abschnitt 7) |
| OV-E1 | Stilrichtung „glatter und moderner“: Vorschlag A „glatt/modern“ (Kantenglättung, Verläufe, weiche Schatten, Figuren in Schrägansicht mit Gesicht) mit Empfehlung; Alternativen B „feinere Pixel-Art“ und „erst nur Straßen und Figuren“. Entscheidung an Claude delegiert („Entscheide du“, 16.12.2026) → **Vorschlag A** gewählt (Empfehlung). Rückfall `?stil=pixel` bleibt. Gestalterische Abnahme offen. | OV-2, OV-3 |

**Erledigt:** Die sieben Porträts nach O-E2 sind geliefert, eingebunden und abgenommen (O-F3, #63).

**Technische Festlegungen in O-1 (keine Konzeptänderung, zur Prüfung im Review):** Stil `pixel` nur für die Karte `zahlenheim`; freie Farben der Kartendaten werden der nächsten Farbe der Palette v2 zugeordnet; Schlagschatten 4 px nach Südosten in N0 mit 35 % (Stilleitfaden 2–4 px, ASSET_PRODUCTION 1.4); Viertel-Tönungen (Z55) bleiben als 10-%-Schicht erhalten.

## Betretbare Gebäude Zahlenheim (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| G-E0 | Auftrag des Game Directors vom 16.12.2026: „In alle beschrifteten Gebäude soll man hineingehen können. Dort sollen NPC sein, die Aufgaben passend zum Gebäude/der Umgebung stellen.“ Damit sind **Z34 und K-S für Zahlenheim aufgehoben**; N17 und N50 gelten wieder (bewusstes Betreten über die Aktionstaste, separate Innenräume). Z09 bleibt: Lehrkräfte stehen im Freien. Die Aufgaben-NPCs sind fiktive Stadtbewohner, keine Lehrkräfte (N05). | Pakete GB-0 bis GB-4 (`GEBAEUDE_INNENRAEUME.md`) |
| G-E1 | Aufgaben der NPCs aus **vorhandenen Generatorfamilien**, passend zum Gebäude ausgewählt; nur Dialog und Auftragstext beziehen sich auf das Gebäude (Entscheidungskarte, abweichend von der Empfehlung „neue Sachaufgaben“). Zuordnung wie vorgeschlagen bestätigt („go“, 16.12.2026). | `src/missions/npcRecipes.ts` |
| G-E2 | Betreten führt in einen **begehbaren Innenraum** (Raumkarte), nicht nur in einen Dialog (Entscheidungskarte, Empfehlung). | `src/interiors` |
| G-E3 | Alte Werkstatt, Labor und Eiskeller **vorerst nicht betretbar** (Schauplätze späterer Spezialmissionen und besonderer Orte; Entscheidungskarte, Empfehlung). 17 Gebäude. | Katalog |
| G-F1 | „freischalten“ (16.12.2026): Namen, Begrüßungen und Auftragstexte der 17 Aufgaben-NPCs abgenommen; Aufträge angeboten (`offered: true`). Keine neue fachliche Freigabe einzelner Generatorfamilien; CURRICULUM-Status unverändert. | GB-4 |
| G-E5 | „mehr NPC in den Innenräumen“ (16.12.2026): je Raum zwei weitere Personen, eine Kollegin oder ein Kollege mit eigenem Auftrag (vorhandene Familien, Stufe 1, anderer Pool als der Haupt-NPC) und ein Besuch nur mit Gespräch. Ausgestaltung nach Empfehlung (Entscheidungskarte), bestätigt mit G-F2. | 51 Personen in 17 Räumen |
| G-F2 | „freischalten, mergen“ (16.12.2026): Ausgestaltung G-E5 bestätigt, Texte der 17 weiteren Aufträge abgenommen und angeboten; Merge von #65 ohne Codex-Review freigegeben (wie L-E10, O-F2). | Merge #65 |
| G-E4 | Aufträge der NPCs: **vorläufige XP, kein Stern**; Sterne und Meisterabzeichen bleiben an die Lehrkräfte gebunden (Entscheidungskarte, Empfehlung). | `awardsStar: false` |

**Technische Festlegungen in GB-1 bis GB-3 (keine Konzeptänderung, zur Prüfung im Review):** Innenräume außerhalb der Kartenfläche mit eigener Kollision; fünf Raumvorlagen; Türen mittig an der zur Straße bzw. zum Platz gewandten Seite (Schule um 24 px versetzt), Rathaus mit zwei Türen in einen Raum; Reichweite 28 px; Rückkehr vor die benutzte Tür; Verkehr und Fußgänger laufen weiter, die Spielfigur ist im Innenraum für sie nicht vorhanden; NPC-Aufträge bis zur Abnahme `offered: false` (wie M-E5).

## iPad-Test und Review-Verzicht (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| QS-F1 | Der Game Director hat den physischen iPad-Test durchgeführt: „der iPad-Test ist gemacht, passt“ (16.12.2026). Damit gilt der bisher offene iPad-Test für die gemergten Pakete der Missionen (MA, MB, Prüfliste `PRUEFLISTE_MISSIONEN_IPAD.md`, offen seit M-F3), der lebendigen Spielwelt (LW-1 bis LW-3, LW-5 bis LW-7), der Optik (O-1 bis O-5) und der betretbaren Gebäude (GB-1 bis GB-4) als **bestanden**. Gerät, iPadOS- und Safari-Version sowie der geprüfte Stand sind nicht erfasst (wie TECH-01); ein schriftliches Protokoll zur Prüfliste liegt dem Repository nicht bei. | iPad-Test erledigt; keine fachliche Freigabe, keine Änderung am Katalogstatus in `CURRICULUM.md`; XP- und Sternwerte bleiben vorläufig (M-F3) |
| QS-E1 | Das laut AGENTS.md vorgesehene unabhängige Codex-Review wird für die gemergten Pakete **LW** (LW-1 bis LW-3, LW-5 bis LW-7; #55–#57, #64, #66, #67), **O** (O-1 bis O-5; #58–#63) und **GB** (GB-0 bis GB-4; #65) **nicht nachgeholt**; bewusste Entscheidung des Game Directors per Entscheidungskarte (16.12.2026), erweitert L-E10, O-F2 und G-F2. Die Pakete sind nur durch Claude selbst geprüft (nicht unabhängig). | Kein Codex-Review offen für LW, O und GB; die technischen Festlegungen in LW-1, LW-3, O-1 und GB-1 bis GB-3 bleiben ungeprüft im Sinne von AGENTS.md. Künftige Pakete: Regel aus AGENTS.md gilt unverändert |

## Türen, Weltdichte und Fahrzeuge (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| W-E1 | Weltdichte nach dem Vorbild klassischer Pokémon-Städte, Entscheidungskarte 16.12.2026: **„deutlich ruhiger“** (gegen die Empfehlung „Pokémon-Dichte, gleichmäßig“, rund 60). Rund 35 Personen statt 54: 23 auf Gehwegen, 6 auf Plätzen, 6 Marktbesucher statt 20. **Löst L-E9 ab.** Markt und Fußballplatz bleiben wie entschieden (L-E12, L-E14, Verkehr 20 Autos L-E2 unverändert). | Paket W-1 (`LEBENDIGE_WELT.md`, Abschnitt 10) |
| F-E1 | Auftrag des Game Directors vom 16.12.2026: „ein paar neue Fahrzeuge“. Arten nach der Empfehlung „Mix: Verkehr und fahrbar“ umgesetzt, **Entscheidungskarte noch offen** (Stand bei Erstellung von F-1): im Verkehr Bus, Lieferwagen und Traktor (Zahl der Verkehrsfahrzeuge bleibt 20, L-E2); fahrbar Fahrrad (Schule) und Traktor (Bauernhof). Fahrwerte und Mischung vorläufig. | Paket F-1 (`LEBENDIGE_WELT.md`, Abschnitt 11) |
| T-E1 | Auftrag des Game Directors vom 16.12.2026: Türen sollen „beim Draufgehen aufgehen, nicht nochmal extra klicken“, wie in alten Zelda- oder Pokémon-Spielen. Damit ist **N50 für Zahlenheim geändert**: Betreten und Verlassen geschehen durch Hineinlaufen in die Tür (Außentür bzw. Türöffnung des Innenraums), nicht mehr über die Aktionstaste; Innenräume bleiben separate Spielräume. G-E0 gilt sonst weiter. | Paket T-1 (`GEBAEUDE_INNENRAEUME.md`, Abschnitt T-1) |

**Technische Festlegungen in T-1 (keine Konzeptänderung, zur Prüfung im Review):** Auslösung, wenn die Steuerrichtung durch die Tür zeigt (Skalarprodukt ≥ 0,6) und die Spielfigur höchstens 10 px vor dem Berührpunkt der Tür steht bzw. in die Türöffnung des Raums läuft; nach jedem Durchgang ist die Automatik gesperrt, bis die Steuerung losgelassen oder deutlich anders gelenkt wird (kein Hin-und-her bei gehaltener Richtung); Tür und Ausgang sind keine Ziele der Aktionstaste mehr („Betreten“/„Verlassen“ entfallen); seitlich benachbarte Türen (Bäckerei/Eisdiele) können beim Entlanglaufen an der Fassade ausgelöst werden.

**Technische Festlegungen in W-1 (keine Konzeptänderung, zur Prüfung im Review):** Gehwegfußgänger nach festen Anteilen je Viertel (Altstadt 7, Schule/Wohnen 6, Freizeit 4, Gewerbe 3, Ortsrand 3); jeder bummelt um seinen Startpunkt und kehrt ab 560 px Entfernung um, bis er wieder näher als 280 px ist; Platzfußgänger reihum je einer auf den übrigen Plätzen (größte zuerst), der Markt erhält nur seine Marktbesucher.

**Technische Festlegungen in F-1 (keine Konzeptänderung, zur Prüfung im Review):** Fahrzeugart `kind` je Fahrzeug (`VEHICLE_PARAMS`); Verkehrssimulation mit Länge und Breite je Fahrzeug (Abstände, Haltelinie, Ausfahrt- und Sackgassenkapazität); Verkehrsmischung fest aus der Reihenfolge (2 Busse, 3 Lieferwagen, 1 Traktor von 20), Höchstgeschwindigkeit je Art (Bus 110, Lieferwagen 130, Traktor 70 px/s); Kartendaten: `VehicleSpec.kind` (kleinwagen/traktor/fahrrad), zwei zusätzliche Fahrzeugspawns (16 statt 14); Grafiken über die Serienpipeline (`scripts/assets/serie/fahrzeuge2.mjs`, je Art 32 Richtungen, abgestelltes Fahrrad ohne Figur), Sprite-Atlas 512 × 2048 statt 512 × 1024; Sollbestand 415 Dateien.

## Spielsystem Zahlenheim (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| S-E0 | Auftrag des Game Directors vom 16.12.2026: „Kompletter Abschnitt Spielsystem bitte umsetzen“ (XP, Sterne, Ränge, Spielstandscode, K-E, K-G, Abenteuerbuch, Entdeckerkarte, Meisterabzeichen, Spezialmissionen, besondere Orte, K-C). **Die Roadmap-Pause nach D25 ist für die Pakete SP-0 bis SP-8 aufgehoben**; für alles andere gilt sie weiter. | Pakete SP-0 bis SP-8 (`SPIELSYSTEM.md`) |
| S-E1 | XP und Ränge endgültig (Entscheidungskarte, Empfehlung): je Aufgabe 10/5/2 · Stufe; Spezialmission 100 XP, besonderer Ort 50 XP, freiwilliger Entdeckungsort 20 XP (jeweils einmalig); Ränge 2–10 ab 100, 400, 1 000, 2 200, 4 000, 7 000, 12 000, 20 000, 32 000 XP. Ersetzt die Kennzeichnung „vorläufig“ in `balancing.ts`; die Sternschwelle 80 % bleibt nach GDD 7.4 in Spieltests zu prüfen. | SP-1; GDD 8.1, 8.2, 16 Nr. 6 |
| S-E2 | Spielstandscode kurz mit Prüfsumme (Entscheidungskarte, Empfehlung): Bitfolge mit Version, Crockford-Base32 in Vierergruppen, Prüfsumme gegen Tippfehler, kein Manipulationsschutz. | SP-2; GDD 16 Nr. 10 |
| S-E3 | K-E (Entscheidungskarte, Empfehlung): Fortschritt zusätzlich im `sessionStorage` des Tabs (übersteht Neuladen, verfällt beim Schließen); dauerhaft nur der Code; Erinnerung laufend statt nur am „Spielende“. Kein `localStorage`, keine Cookies. | SP-2; K-E entschieden |
| S-E4 | K-G (Entscheidungskarte, Empfehlung): Schülerinnen und Schüler legen den Code selbst ohne Namen ab (Notizen-App, Foto, Heft); die Schule sammelt keine Codes. Bewertung des Hostings in `DATENSCHUTZ.md`; Abstimmung mit dem Datenschutzbeauftragten vor der Erprobung empfohlen. | `DATENSCHUTZ.md`; K-G entschieden (Hosting-Abstimmung offen) |
| S-E5 | K-C (Entscheidungskarte, Empfehlung): Liefer-, Such-, Erkundungs- und Rätselauftrag als Wege in der Welt; Abholen/Abgeben/Erreichen automatisch beim Hinkommen, Suchkreis statt Punkt, Rätsel als Aufgaben vor Ort im Aufgabenoverlay. Zugangsrätsel der besonderen Orte nach demselben Muster. | SP-6; K-C entschieden |
| S-E6 | Spezialmissionen (Entscheidungskarte, Empfehlung): feste Abfolge ohne Größen- und Stufenwahl, Aufgaben der Stufe 1 der Lehrkraft, Hilfen wie gewohnt; abgeschlossen mit dem letzten Schritt ohne Mindestleistung; 100 XP. Rest von K-D entschieden. | SP-7 |
| S-E7 | K-B (Entscheidungskarte, Empfehlung): Minimap bleibt im HUD und zeigt aktive Missionsziele nur während der Mission; keine Pfeile, keine Route (N28). | SP-5; K-B entschieden |

**Vorschläge ohne eigene Karte (zur Prüfung durch den Game Director):** Weltenwechsel bricht eine aktive Mission ab (K-A, Teil); Lehrkraft gilt beim ersten Gespräch als entdeckt; Orte beim Betreten eines Umkreises von 72 px; Stufe n + 1 nach dem Stern auf Stufe n (GDD 7.4), Stufenwahl im Annahmedialog. Zusammenhang mit dem Thread „Stufen 2 und 3“: Freischaltung durch Stern, bis zum Spielstand nur in der Sitzung (dort per Karte entschieden) – mit SP-2 dauerhaft über den Code.

## Abnahme Spielsystem (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| S-F1 | Der Game Director hat am 17.12.2026 auf die Zusammenfassung des Koordinators („Gib das Go zum Mergen. Nimm die Prüfvorlage ab … Bestätige, dass Rätsel und Spezialmissionen nur ihre feste Belohnung geben“) mit „Go“ geantwortet: Merge der Pakete SP-0 bis SP-8, Abnahme von `PRUEFVORLAGE_SPIELSYSTEM.md` (acht Spezialmissionen A1–A8, Zugangsrätsel Eiskeller und Labor, Texte des Abenteuerbuchs) ohne Änderungen, Bestätigung der Annahme aus SP-6. | Alle acht Spezialmissionen `offered: true`; Aufgaben in Zugangsrätseln und Spezialmissionen ohne Aufgaben-XP, nur feste Belohnung 50 bzw. 100 XP (endgültig). Ohne Review nach AGENTS.md (wie QS-E1); CURRICULUM-Status unverändert. |

## Ausbau der Spezialmissionen (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| SM-E1 | Der Game Director hat am 17.12.2026 „Bestehende acht ausbauen“ gewählt (Auftrag „baue die Spezialmissionen“): Schritte in Innenräumen, Eiskeller, Labor und Alte Werkstatt als betretbare Räume nach ihrer Entdeckung, Zwischendialoge, Mathematik unverändert. | Ziele bei Personen in Gebäuden; drei besondere Räume (löst G-E3 ab); neue Abläufe und Texte in `PRUEFVORLAGE_SPEZIALMISSIONEN.md`, abgenommen (SM-F1) |
| SM-E2 | Lehrkräfte mit startbarer Spezialmission tragen ein Abzeichen (goldener Stern mit Ausrufezeichen). | Teil von SM-E1 |
| SM-E3 | Der genaue Zielpunkt des laufenden Schritts ist in der Welt markiert (Pfeil mit Ring), weil Minimap und Karte bei Zielen in Gebäuden nur die Tür zeigen. Kein Richtungspfeil (N28 bleibt). | Teil von SM-E1 |
| SM-E4 | Zwischendialoge pausieren die Welt und gehen mit „Weiter“ weiter. | Teil von SM-E1 |
| SM-F1 | Der Game Director hat am 18.12.2026 die Prüfvorlage `PRUEFVORLAGE_SPEZIALMISSIONEN.md` (Abläufe, Schauplätze, Zwischendialoge, besondere Räume) ohne Änderungen abgenommen („go“). | Prüfvorlage gilt als abgenommene Fassung; Mathematik unverändert (S-F1), keine neue fachliche Freigabe nötig |

## Generatorfamilien Herr Winkel und Frau Zufall (16.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| ZW-A1 | Auftrag des Game Directors vom 16.12.2026: „Setze bitte, Herr Winkel und Frau Zufall, die Generatorfamilien um“, nach dem Muster der übrigen Lehrkräfte; Go zur vorgelegten Skizze (ZW-0 bis ZW-3, alle Familien mit Niveau 1 bis 3, Rezepte Stufe 1 `offered: false`). Hebt für diese Familien den Satz „kein Generatorbau“ aus M-E10 auf. | `GENERATOREN_WINKEL_ZUFALL.md` |
| Z-E1 | Eingabeformen der neuen Familien: **nur Zahl und Auswahl** (Entscheidungskarte, Empfehlung). Keine Koordinatenpaar-Eingabe, kein Ziehen zum Ordnen, kein Antippen im Gitter; Reihenfolgen und Bildpunkte werden als Auswahl gestellt. | ZW-1 bis ZW-3 |
| ZW-F1 | Der Game Director hat Prüfvorlagen und Dialogtexte von `frau-zufall-s1` und `herr-winkel-s1` abgenommen, die Freischaltung und den Merge freigegeben (Entscheidungskarte „Abnehmen, freischalten, mergen“, 16.12.2026). Damit sind Familienzuschnitt, Varianten, Rezepte, Titel und Beschreibungen angenommen. Merge ohne Codex-Review (wie L-E10, O-F2, G-F2). | beide Rezepte `offered: true`; alle acht Lehrkräfte bieten einen Auftrag an. Katalogstatus in `CURRICULUM.md` unverändert (keine ausdrückliche Freigabe einzelner Katalogeinträge, wie M-F5) |

## Dokumentation auf Ist-Stand (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| DOK-E0 | Auftrag des Game Directors vom 17.12.2026: Alle Hinweise auf frühere Bauvorhaben (Meilensteine, Roadmaps, Phasenpläne) entfernen; „wir bauen gerade komplett anders, als wir ursprünglich geplant hatten“, und es wird so weitergebaut. | Die Roadmap-Pause (D25) und der Phasenplan (Phase 0–7, P2.4/P2.5, WORLD-01 bis REL-01) sind aufgehoben. Gebaut wird nach einzelnen Aufträgen des Game Directors. |
| DOK-E1 | Alte Doku-Historie wird gelöscht, nicht archiviert; die Git-Historie reicht (Entscheidungskarte, Empfehlung). | `ROADMAP.md` und `DESIGN_SYSTEM.md` entfernt; `TASKS.md` ist die Liste offener Punkte; Prüfprotokolle je Phase aus `TESTING.md`, Modellzuordnungen aus `AGENTS.md` und der historische Teil von `CURRICULUM.md` entfernt; `README.md`, `ARCHITECTURE.md`, `GDD.md` und `WORLD_ZAHLENHEIM.md` beschreiben den Ist-Stand. `DECISIONS.md` und `CHANGELOG.md` bleiben als Historie. Im Spiel entfallen „Technischer Prototyp“ und „Kartenprototyp – provisorische Karte“. |

## Innenräume, Türrichtung und Markierung der Lehrkräfte (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| IR-E1 | Auftrag des Game Directors vom 17.12.2026: Die Innenräume sollen so aussehen, dass man erkennt, in welchem Gebäude man ist. Jeder der 17 Räume erhält eine eigene Einrichtung, eigenen Boden, eigene Wandfarbe und ein Namensschild; die fünf Sammelvorlagen aus GB-1 dienen nur noch als Kennzeichnung im Katalog. | Paket IR-1 (`GEBAEUDE_INNENRAEUME.md`, Abschnitt IR-1) |
| IR-E2 | Auftrag des Game Directors vom 17.12.2026: Wer in eine Tür hineingeht, betritt den Raum in derselben Richtung. Die Innentür liegt auf derselben Seite wie die Außentür; die Raumaufteilung wird gespiegelt bzw. gedreht. Präzisiert T-E1. | Paket IR-2 |
| LK-E1 | Auftrag des Game Directors vom 17.12.2026: Lehrkräfte werden mit bewegten, blinkenden Pfeilen als besondere Figuren markiert; gefundene Lehrkräfte erscheinen auf der Karte. Entscheidungskarte „Wann soll der Pfeil zu sehen sein?“: **„Immer, Gefundene ruhiger“** (Empfehlung): unentdeckte Lehrkräfte tragen einen gelb-orange blinkenden, wippenden Pfeil, gefundene einen ruhigen weißen. **Ändert G3** („keine gebackenen Marker“) insoweit, als Lehrkräfte in der Welt nun markiert sind; die Minimap zeigt Lehrkräfte weiterhin erst nach dem ersten Gespräch. S-E7/N28 (keine Navigationspfeile oder Routen) bleiben unberührt: Der Pfeil steht über der Figur und zeigt keinen Weg. | Pakete LK-1 (Pfeil, `src/scenes/lehrkraftPfeil.ts`), LK-2 (größere Kartenmarke mit Anfangsbuchstaben auf Minimap und Entdeckerkarte, Name auf der Entdeckerkarte, `src/ui/lehrkraftMarke.ts`) |

**Technische Festlegungen in IR-1/IR-2/LK-1/LK-2 (keine Konzeptänderung, zur Prüfung im Review):** Normrahmen 320 × 192 px mit freiem Türgang (u 124–196, v ab 112); Räume mit Tür im Osten oder Westen stehen hochkant (224 × 352 px einschließlich Wänden); Startpunkt im Raum 24 px vor dem Ausgang, Blick in Laufrichtung; Namensschild über dem Raum außerhalb der Wand; Pfeilspitze 12 px über dem Figurmittelpunkt, Wippen und Blinken allein aus den Simulationsschritten (Blinken im 30-Schritte-Takt), Tiefe 9 (über Figuren und Fahrzeugen, unter der Spielfigur); Kartenmarke Raute mit Anfangsbuchstaben des Nachnamens, Größe 2,6 Einheiten.

## Verteilung der Lehrkräfte und Freiflächen (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| VL-A1 | Auftrag des Game Directors vom 17.12.2026: Lehrkräfte gleichmäßig an sinnvolle Plätze verteilen; die zwei am Marktplatz (Rathaus) bleiben, die zwei am Supermarkt und Baumarkt stehen zu nah beieinander; freie Flächen der Karte mit sinnvollen Dingen füllen. Go zur vorgelegten Skizze („go“). | VL-E1, VL-E2 |
| VL-E1 | Frau Maß steht auf dem **Bauernhof** (Hofplatz vor der Scheune, 3200 \| 2930) statt am Baumarkt (Entscheidungskarte, Empfehlung). Verteilung: Altstadt 2, Schul- und Wohnviertel 2, Gewerbegebiet 2, Freizeit 1, grüner Ortsrand 1. Herr Komma bleibt am Supermarkt (die geplante Verschiebung zur Mitte entfällt, dort liegen die Parkplätze). Die Spezialmission „Die falsche Lieferung“ beginnt am Hof; Texte und weitere Schritte (Lager, Hof der Autowerkstatt) bleiben unverändert (K-R: Standort = Ausgangspunkt). | ändert Z08 für Frau Maß; `orte.ts`, WORLD_ZAHLENHEIM.md 6, GDD 14.2/14.3 |
| VL-E2 | Freiflächen mit vorhandener Ausstattung gefüllt, bewusst locker und ohne zusätzliche Personen (W-E1): F1 Streuobstwiese südlich von Freibad und Stadtpark, F2 Spielplatz am Vereinsheim, F3 Baumreihe auf dem Grünstreifen im Gewerbegebiet, F4 Wertstoffhof am Bahndamm, F5 Pfarrgarten südlich der Kirche, F6 Heckenstücke am Feldrand. Die Collider-Obergrenze 480 (Kanal „beide“) bleibt eingehalten (479); der Gehweggraph der Fußgänger bleibt unverändert. | `ausstattung.ts`; Collider-Zahlen in den Tests |

## Tor beim Fußballspiel (17.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| FB-A1 | Auftrag des Game Directors vom 17.12.2026: Wer beim Fußballspiel auf dem Fußballplatz mit der Spielfigur ein Tor schießt, bekommt Sonder-XP bzw. einen Sonderpunkt. Löst „Ball anstoßen ohne Folgen“ aus LW-5 ab. | `SPIELSYSTEM.md` 3.1, 4, 6; `LEBENDIGE_WELT.md` LW-5 |
| FB-E1 | Belohnung (Entscheidungskarte, abweichend von der Empfehlung „10 XP je Tor für die ersten 10 Tore“): **das erste Tor einmalig 30 XP und die Auszeichnung „Volltreffer“**, jedes weitere Tor nur die Einblendung „Tor!“. Ein Tor zählt, wenn die Spielfigur den Ball zuletzt berührt hat (beide Tore). Volltreffer wird im Spielstandscode gesichert (Version 2, Version 1 bleibt lesbar) und zählt nicht zum Meisterabzeichen. | `src/traffic/football.ts`, `src/progress/model.ts`, `src/progress/code.ts` |

## Auffällige Gebäudetüren (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TG-A1 | Auftrag des Game Directors vom 19.12.2026: Die Türen der betretbaren Gebäude sind zu unauffällig; sie sollen eher wie bei Rollenspielen auf Handheld-Konsolen aussehen. Eigene Gestaltung in Palette v2, keine fremden Grafiken oder Marken. Go zur vorgelegten Skizze mit Vorher-Nachher-Bildern („go“). | Paket TG-1 (`src/scenes/tuerOptik.ts`, `interiorView.ts`) |
| TG-E1 | Leuchten (Entscheidungskarte, Empfehlung, mit dem Go übernommen): **nur in Spielernähe**. Die Fußmatte bekommt einen weichen weißen Rahmen, solange die Spielfigur zu Fuß draußen höchstens 112 px entfernt ist; Zyklus 96 Simulationsschritte. Bewusst weiß und langsamer als der gelb-orange blinkende Lehrkraft-Pfeil (LK-E1), damit beide unterscheidbar bleiben. Verschlossene besondere Räume (SM-E1) leuchten nicht. | eine Grafik für alle Matten, nur bei Annäherung neu gezeichnet |
| TG-E2 | Auftrag des Game Directors vom 19.12.2026: Auch die Gebäude werden optisch an die Türen angepasst, „noch mehr den Gebäudetypen“ entsprechend, und es handelt sich um eine **bayerische Kleinstadt**. Gebäude erscheinen in Schrägansicht: vorn (Süden) eine Fassade innerhalb des Grundrisses, darüber das Dach; Gestaltung je Gebäudeart (`src/world/spec/fassaden.ts`). **Ersetzt** im Style Guide die reine Dachaufsicht „ohne perspektivische Fassaden“; Kamera (Z51) und Orientierung (Z57) bleiben unberührt. | Paket TG-2 |
| TG-E3 | Türen, die nicht vorn liegen (Entscheidungskarte, Empfehlung): **Fassade vorn, Türen bleiben**. Nord- und Seitentüren bleiben als Eingang mit Vordach (TG-1); Wege, Innenräume (IR-2) und Spezialmissionen unverändert. | |
| TG-F1 | Merge-Go des Game Directors (Entscheidungskarte „Ja, beide mergen“, 19.12.2026, bestätigt im Projektchat): Türen (#107) und Gebäude (#110) nacheinander mergen, sobald `CI-Ergebnis` grün ist. Ohne Codex-Review; iPad-Sichtprüfung offen. | |

**Technische Festlegungen in TG-1 (keine Konzeptänderung, zur Prüfung im Review):** Fassadenfeld 34 × 16 px in der Gebäudekante, Fußmatte 20 × 7 px vor der Stufe; Form in Türkoordinaten und je Türseite gedreht; Vordach bei allen Gebäuden rot-weiß; Eiskeller-Tür um 10 px verschoben (Versatz −30), damit das Fassadenfeld nicht über die Gebäudeecke ragt.

## Navi für Spezialmissionen (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| ZW-A1 | Auftrag des Game Directors vom 19.12.2026: Missionen „gehen nicht weiter“, wenn man zu einer anderen Person muss; auf der Karte soll klar sein, wohin. Befund: Schrittmotor intakt (alle acht Missionen im Spiel mit Laufen durchgespielt); Ursache ist die Wegfindung (flüchtige Einblendung, kleine Minimap-Marke, keine Marke an Zieltüren, Rathaus-Westtür hinter dem Obststand, Laboreingang nur über das Nordtor des Bibliotheksgartens). | Pakete ZW-1 (Leiste, Route, Pfeil, Türwahl) und Tests |
| ZW-E1 | Entscheidungskarte „Wie soll das Spiel den Weg zum nächsten Missionsziel zeigen?“: **„Navi komplett“** (Empfehlung): dauerhafte Auftragsleiste, Route auf Minimap und Entdeckerkarte, Richtungspfeil entlang der Route, Marke über der Zieltür, Tür mit dem meisten Platz davor. **Ändert N28, S-E7 und SM-E3** für laufende Spezialmissionen: Route und Richtungspfeil sind dort ausdrücklich gewollt. Für die übrigen Aufträge bleibt N28 unverändert. | `src/game/navi.ts`, `src/scenes/naviPfeil.ts`, Auftragsleiste im HUD; `SPIELSYSTEM.md` 7.8 |
| ZW-A2 | Der Pfeil kreist um die Spielfigur statt am Bildschirmrand zu stehen: So zeigt er die tatsächliche Laufrichtung, auch wenn das Ziel schon im Bild ist, aber hinter einem Zaun liegt. Marktstände bleiben, wo sie sind (Welt-Thread). | Umsetzungsdetail von ZW-E1 |

## Weltenauswahl im Stil des Spiels (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| WA-A1 | Auftrag des Game Directors vom 19.12.2026: Die Weltenauswahl auf der Startseite an die Optik des restlichen Spiels anpassen. Go zur vorgelegten Skizze („go“). | WA-1 |
| WA-1 | Bilder der Weltenauswahl aus dem Spiel im glatten Stil (OV-E1) statt Ausschnitten der Pixel-Weltschicht: Hintergrund Marktplatz, Welt 1 Marktplatz mit Brunnen, Platzhalter Schulhof, Freibad, Bauernhof (entsättigt). Die Startseite bleibt auch bei `?stil=pixel` im glatten Stil (Rückfall nur für die Karte). Welt 1 mit Porträtreihe der acht Lehrkräfte (O-5, dekorativ). Tasten und Eingabefeld wie Menü und Anbieterdialog (O-4). Pixelschrift-Titel, Panelrahmen, Baustellenband, Ablauf und Testkennungen unverändert. Gestalterische Abnahme: WA-F1. | `src/ui/weltenauswahl.ts`, `styles.css`, `spielsystem.css`, `scripts/startbilder.mjs`, `art/start/`, Sollbestand 420 |
| WA-F1 | 19.12.2026: Game Director nach Vorlage von Ergebnis und Screenshots „Go“: gestalterische Abnahme und Merge-Freigabe (bei grünem `CI-Ergebnis`). iPad-Blick steht aus. | Merge PR #106 |

## Bruch-Eingabe wie am Schultaschenrechner (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| BR-A1 | Auftrag des Game Directors vom 19.12.2026 (Screenshots): Bei Ergebnis 0 bzw. 1 „0 Eintel“/„1 Eintel“ eingeben zu müssen ist unsinnig, 0 und 1 müssen direkt eingebbar sein; bei negativen Ergebnissen steht das Minus vor dem Bruch. Nachtrag: „frei tippen“ wie am in der Schule verwendeten Taschenrechner. | BR-E1 |
| BR-E1 | Go zur vorgelegten Skizze („Setze um, wie du es empfiehlst“): Bruchaufgaben haben eine Eingabezeile im Stil des Schultaschenrechners (Mathe-Modus): ohne Bruchtaste eine ganze Zahl, Bruchtaste legt die Bruchvorlage an (getippte Ziffern → Zähler, Cursor → Nenner), Vorzeichentaste (−) vor Zahl bzw. Bruch, ▲▼ bzw. Pfeiltasten wechseln Zähler/Nenner, DEL/AC. Zahlaufgaben erhalten dieselbe Vorzeichenlogik. Auswertung unverändert (alte Schreibweisen n/1 weiter gültig). Nicht enthalten: gemischte Zahlen (AF18 bleibt offen) und Einfügen mitten in einer Zahl. Eigene Tastengestaltung ohne Markenbezug. Ergänzt T137. | `src/ui/taskOverlay/answer.ts`, `overlay.ts`, `overlay.css`; Meldung „Zähler/Nenner fehlt.“ in `src/math/validation.ts`; MATH_VALIDATION.md |
| BR-E2 | Nachtrag des Game Directors vom 19.12.2026: Tastatur des Schultaschenrechners möglichst nachbauen, damit die Schülerinnen und Schüler das Tippen auf dem Rechner mitüben. Entscheidungskarte: **„Kernbereich originalgetreu“** (Empfehlung) statt komplettem Tastenfeld oder reiner Optik: Zahlenblock 5 × 4 und Steuerkreuz wie am Rechner, Bruchtaste und (−) an ihrem Platz, nicht nutzbare Tasten sichtbar ausgegraut, übrige Funktionstasten weggelassen; „=“ prüft die Antwort. Eigene Gestaltung ohne Markenbezug. | `src/ui/taskOverlay/overlay.ts` (`buildKeypad`), `overlay.css` |
| BR-E3 | Nachtrag des Game Directors vom 19.12.2026: Das Antwortfeld soll wie das des Taschenrechners funktionieren; auf Rückfrage „dann go“ für die Display-Optik: graugrüne Anzeige mit Bruch in natürlicher Schreibweise statt weißer Kästchen, leere Stellen als Platzhalterkästchen. Funktion unverändert (BR-E1). | `src/ui/taskOverlay/overlay.ts` (`gma-ov-lcd`), `overlay.css` |

## Erkundung beleben (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| BE-A1 | Auftrag des Game Directors vom 19.12.2026: Die Spielwelt bleibt so groß (kein Zoom, kein Beschnitt); stattdessen wird sie belebter, „Die Schüler müssen bei der Erkundung was erleben können!“. Go für die Pakete BE-1 (Traktor und Tiere am Ortsrand), BE-2 (Zug mit Bahnübergang), BE-3 (Reaktionen der Welt, übernimmt LW-4) und BE-4 (kleine Begebenheiten ohne Mathematik). | `LEBENDIGE_WELT.md` 12 |
| BE-A2 | Umsetzung BE-1 im Rahmen des Go: Traktor auf Acker Ost (Acker Süd bleibt für den Parcours frei), 4 Kühe, 6 Schafe, 5 Enten, 1 Hund; Tiere zählen nicht als Personen (W-E1 unverändert); Kühe, Schafe und Hund ansprechbar mit kurzen Sätzen; keine neuen Asset-Dateien. Werte vorläufig. | `src/leben/`, `src/scenes/leben/` |
| BE-A3 | Umsetzung BE-2 im Rahmen des Go: Zug alle 90 s (erste Fahrt nach 15 s), abwechselnd Süd/Nord, immer auf dem stadtseitigen Gleis (Sichtbarkeit); Warnlichter am vorhandenen gesperrten Übergang statt beweglicher Schranke, weil dort keine Autos queren. Werte vorläufig. | `LEBENDIGE_WELT.md` 12.1 |
| BE-A4 | Umsetzung BE-3 im Rahmen des Go: 4 Vogelschwärme (auch im Fahrzeug aufschreckbar), Fischsprünge im Weiher, Glitzern auf allen Wasserflächen, wehende Rathausfahnen, 3 schaukelnde Kinder, 4 Schwimmende; Kinder und Schwimmende als reine Darstellung außerhalb der Personenzahl W-E1. LW-4 ist damit erledigt. | `LEBENDIGE_WELT.md` 12.2 |
| BE-A5 | Umsetzung BE-4 im Rahmen des Go: sechs Begebenheiten nach `PRUEFVORLAGE_BEGEBENHEITEN.md` (Texte und fiktive Namen zur Abnahme offen), je einmalig 20 XP, mehrere gleichzeitig möglich, laufender Stand nur in der Sitzung. Speicherung in den für BE-4 reservierten Bits 84–89 der Codeversion 3 (BS-E1); Version 3 entsteht jetzt auch bei einer erledigten Begebenheit, ohne beides bleibt Version 2. Die sechs Personen sind feste Figuren außerhalb W-E1. Baumkrone der alten Linde als Darstellung ohne Kollision. | `LEBENDIGE_WELT.md` 12.3, `SPIELSYSTEM.md` 4 |
| BE-F1 | Der Game Director hat am 20.12.2026 per Entscheidungskarte („Sind die Texte der sechs Begebenheiten (BE-4) abgenommen?“ → „Ja, abgenommen“) die Texte und fiktiven Namen in `PRUEFVORLAGE_BEGEBENHEITEN.md` abgenommen. | Prüfvorlage gilt als abgenommene Fassung; keine Mathematik betroffen |

## Belohnungsspiele (19.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| BS-A1 | Auftrag des Game Directors vom 19.12.2026: Ideen für Spiele außerhalb der Mathematik als Belohnung, wenn man bestimmte XP erreicht hat (Beispiel Zeitfahren). Aus der Skizze gewählt: „2 und 3“ = Zeitfahren und Geschicklichkeitsparcours (ohne Torwandschießen). | `BELOHNUNGSSPIELE.md` |
| BS-E1 | Belohnungsspiele sind freiwillige Extras: Freischaltung über XP-Grenzen (Ortsrunde 1 000, Parkrunde und Parcours 2 200, Feldwegrunde 4 000 XP), keine XP, Medaillen Bronze/Silber/Gold, beste Medaille im Spielstandscode (Version 3), Bestzeit nur in der Sitzung, keine Ranglisten. Präzisiert N25 (Ränge sperren weiterhin keine Spielbereiche), N13/N71 (Zeit zählt nur im Zeitfahren, nie in der Mathematik) und N32 (nur vorhandene Mechaniken). Freischaltgrenzen, Zeitmarken und Texte als Vorschlag der Entwicklung, Abnahme offen. | `SPIELSYSTEM.md` 4, `BELOHNUNGSSPIELE.md` |

## HUD modernisieren (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| HUD-A1 | Auftrag des Game Directors vom 20.12.2026: „Passe das HUD modernen Spielgewohnheiten an.“ Skizze mit Ist-Screenshots vorgelegt (HUD-1 bis HUD-5), „passt grundsätzlich“; Ergänzung „Modernisiere auch den Joystick unten links. Der soll optisch auch an den Rest des Spiels angepasst sein“ als Go für alle Pakete gelesen. | Pakete HUD-1 bis HUD-5 |
| HUD-1 | Statusblock oben links: Weltname mit aktuellem Ortsteil (Altstadt, Schulviertel, Gewerbegebiet, Sport und Freizeit, Grüner Ortsrand – aus den Gebieten der Weltbeschreibung), beim Wechsel kurz groß eingeblendet; Rangabzeichen, Rangtitel, XP-Balken bis zum nächsten Rang, „+n XP“ bei Zuwachs (nur mit Fortschritt, also nicht in Diedorf). | `src/ui/hudModern.ts`, `hud.ts`, `hud-modern.css` |
| HUD-2 | Minimap zeigt einen Ausschnitt um die Spielfigur (Norden oben; mindestens 1200 px, bei Zahlenheim ein Drittel der Kartenbreite), am Kartenrand angehalten, etwas größer, mit Rahmen. Ziele außerhalb als orange Pfeilmarke am Rand. Tippen öffnet die Karte im Abenteuerbuch. Die Abbildung Welt → Leinwand steht in `data-s`, `data-ox`, `data-oy` (Tests). | `src/ui/minimap.ts` |
| HUD-3 | „Menü“ und „Buch“ als Pixel-Symbolknöpfe (48 px, 44 px bei geringer Höhe) links neben der Minimap; Text bleibt für Bildschirmleser, Tasten Esc und B unverändert. | `hud.ts`, `hud-modern.css` |
| HUD-4 | Touch: Joystick schwebend (Aufsetzen in der linken unteren Bildhälfte holt ihn unter den Daumen, Loslassen bringt ihn zurück), gestaltet wie die übrigen Bedienelemente (dunkle Fläche, Kontur, gelber Knopf wie die Tasten, Richtungsmarken). Aktionstasten als Daumentasten im Bogen (Haupttaste L groß unten rechts, P links daneben, E darüber) mit Pixel-Symbol statt Tastenbuchstabe; im Fahrzeug Gas und Bremse als Pedale. Am Rechner bleiben die Tastenbuchstaben und die bisherige Spalte. Kleiner Tacho während der Fahrt. | `src/input/touch.ts`, `hud.ts`, `hud-modern.css`, `zoomGuard.ts` |
| HUD-5 | Auftragsleiste kompakter im Pixelrahmen mit Entfernung zum Ziel („noch 140 m“, auf 10 m gerundet) und Klappe zum Einklappen auf die Kopfzeile. Einblendungen rücken auf schmalen Bildschirmen unter die Leisten. | `hud.ts`, `hud-modern.css` |
| HUD-A2 | Umsetzungsdetail: spielinterner Maßstab 20 Weltpixel = 1 m für Tacho und Entfernung (Auto höchstens 47 km/h, Traktor 20 km/h, Fahrrad 34 km/h). Nicht für Aufgaben verwendet; vom Game Director nicht gesondert entschieden. | `PX_PRO_METER` in `hudModern.ts` |

## Tutorial am Spielanfang (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TU-A1 | Auftrag des Game Directors vom 20.12.2026: „Baue ein kleines Tutorial am Anfang des Spiels. Überlege, was sinnvollerweise erklärt werden soll.“ Go zur vorgelegten Skizze („go“) mit allen Empfehlungen. | TU-1 |
| TU-E1 | **Präzisiert N29 und Z10:** Ein neues Spiel in Zahlenheim beginnt mit einem kurzen Mitmach-Tutorial in sieben Schritten (Laufen, Lehrkraft finden, Auftrag annehmen, Aufgabe lösen, Belohnung, Abenteuerbuch, Spielstand sichern). Es bleibt freiwillig: jederzeit „Tutorial überspringen“, „Ausblenden“ je Schritt, erneut abrufbar über „Tutorial ansehen“ im Menü. Startpunkt Marktplatz und freie Erkundung bleiben (Z10). Keine Einführungsmission mit eigener Handlung; der erste Auftrag ist ein gewöhnlicher Auftrag von Frau Bruchmann. | `src/tutorial/`, `src/ui/tutorial.ts`; `SPIELSYSTEM.md` 11 |
| TU-E2 | Jeder Schritt endet erst, wenn das Kind die Handlung selbst ausgeführt hat (keine Bildtafeln); Texte getrennt für Touch und Tastatur, höchstens drei kurze Sätze; das gerade gebrauchte Bedienelement wird hervorgehoben. **Ändert N28** für den Tutorialschritt „Lehrkraft finden“: Navi-Pfeil und Route (ZW-E1) führen dort zu Frau Bruchmann; sonst bleibt N28 wie bisher. | TU-1 |
| TU-E3 | „Nur beim ersten Start“ ohne dauerhafte Speicherung (N21, S-E3): Das Tutorial startet, wenn beim Betreten von Zahlenheim kein Fortschritt vorliegt. Wer einen Spielstandscode lädt, bekommt es nicht. Laufender Schritt bzw. „fertig“ und bereits gezeigte Ersthinweise liegen im `sessionStorage` des Tabs (`gma.tutorial`, `gma.tutorial.hinweise`) und verfallen mit dem Tab; der Spielstandscode bleibt unverändert. Abweichung von der Skizze (dort: Merker im Code): Ein Bit im Code hätte eine neue Codeversion verlangt, ohne Nutzen, weil ein geladener Code ohnehin nie leer ist. | TU-1; `DATENSCHUTZ.md` |
| TU-E4 | Türen und Gebäude, Fahrzeuge, Spezialmissionen und Belohnungsspiele sind nicht Teil des Tutorials. Für Fahrzeug und Innenraum erscheint in einem neuen Spiel beim ersten Kontakt je eine einmalige Einblendung; Spezialmissionen und Belohnungsspiele haben bereits eigene Einblendungen. | TU-1 |

## Spezialmissionen als Geschichten (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| SG-A1 | Auftrag des Game Directors vom 20.12.2026: „Überarbeite die Spezialmissionen. Diese sollen in sich selbst eine konsistente Geschichte sein. Da besonders gut arbeiten, wichtig für Spielspaß.“ Rückfragen entscheidet Claude selbst („du entscheidest über Rückfragen selbst“); die folgenden Punkte sind solche Entscheidungen und mit der Prüfvorlage zur Abnahme vorgelegt. | `PRUEFVORLAGE_SPEZIALMISSIONEN.md` (Entwurf) |
| SG-E1 | Titel (N45) und Eigenarten (N44) bleiben; jede Geschichte baut auf Titel und Eigenart auf (z. B. Herr Winkel „erträgt nichts Schiefes“ und lernt am Ende von der schiefen Linde). Neue Abläufe, Schauplätze und Texte; die Aufgaben bleiben in den freigegebenen Familien der Stufe 1 der Lehrkraft, 4 oder 5 Aufgaben je Mission. | ersetzt die Texte und Abläufe aus SM-F1; `spezialKatalog.ts` |
| SG-E2 | Aufbau jeder Geschichte: Ausgangsproblem in der Einleitung, Spur über mindestens drei Schauplätze mit Hinweisen, eine Wendung, Mathematik als Schlüssel, Auflösung in einem Finale. Zahlen in Dialogen gehören zur Geschichte und sind nachgerechnet; die Aufgaben bleiben zufällig erzeugt und widersprechen der Geschichte nicht. | Test `spezialmissionen.test.ts` (Finale, Rückblick, drei Schauplätze) |
| SG-E3 | Mehrzeilige Szenen (`Szene` = eine oder mehrere Gesprächszeilen) für `gespraech` und `abholGespraech`; die Person am Ziel eröffnet die Szene. | `spezial.ts` |
| SG-E4 | Finale (`finale`) nach dem letzten Schritt: erscheint, sobald die Welt nach der Ergebnisübersicht wieder läuft, ohne Zielmarke und Navi-Pfeil; erst danach gilt die Mission als abgeschlossen (100 XP unverändert). Kopfzeile „Spezialmission geschafft: …“. Ein Abbruch im Finale ist nicht vorgesehen; Neuladen beginnt wie bisher von vorn (N87). | `spezial.ts`, `hud.ts` |
| SG-E5 | Rückblick (`rueckblick`) im Abenteuerbuch beim Eintrag der Lehrkraft, erst nach dem Abschluss. Kein neuer Spielstandsinhalt (abgeleitet aus `special`). | `abenteuerbuch.ts` |
| SG-E6 | Einkleidung der Aufgabentexte passend zum Ort übernimmt der Thread „NPC-Aufgaben an Umgebung anpassen“ (Szenen für Generatoren). Die Spezialmissionen setzen die Szenen nach dessen Merge; bis dahin passt die Auswahl der Familien je Schritt zur Szene. | offener Punkt in `TASKS.md` |

## Gebäude mit Zweck (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| GZ-A1 | Auftrag des Game Directors vom 20.12.2026: „Es gibt immer noch Gebäude, die keinen Zweck erfüllen. Baue das alles aus.“ Rückfragen hat er an Claude abgegeben („du entscheidest über Rückfragen selbst“); GZ-E1 bis GZ-E4 sind danach nach Empfehlung entschieden, nicht einzeln vom Game Director. | `GEBAEUDE_INNENRAEUME.md` Abschnitt GZ |
| GZ-E1 | „Ohne Zweck“ sind die 16 Gebäude ohne Beschriftung, die weder Wohnhaus noch Bürgerhaus sind (Pfarrhaus, Geschäftszeile Nordost, zehn Gewerbehallen, Stall, zwei Hütten), dazu die drei Spezialräume ohne Auftrag. Die Gebäude bekommen eine Nutzung als Beschriftung: Pfarrhaus, Post, Druckerei, Getränkemarkt, Schreinerei, Fahrradladen, Gärtnerei, Feuerwehr, Kletterhalle, Spielzeugfabrik, Busdepot, Solarfirma, Radiosender, Stall, Anglerhütte, Försterhütte. Wohn- und Bürgerhäuser bleiben Wohnhäuser ohne Innenraum (Wohnen ist ihr Zweck; gut 35 weitere Räume würden die Orientierung verwässern). Erweitert G-E0 auf 33 Gebäude mit Aufträgen. | `ZWECK_LABELS` in `bebauung.ts`, `catalog.ts` |
| GZ-E2 | Jedes dieser Gebäude ist betretbar (Tür zur nächsten Straße, vom Startpunkt erreichbar), hat einen eigenen Raum (IR-1) und drei Personen wie G-E5: Haupt-NPC und Kollegin bzw. Kollege mit je einem Auftrag, Besuch nur mit Gespräch. Alle Personen fiktiv (N05). | `catalog.ts`, `rooms.ts`, `interiorView.ts` |
| GZ-E3 | Alte Werkstatt, Labor und Eiskeller bekommen nach ihrer Entdeckung je eine zusätzliche Person mit Auftrag (Konstruktionen und Spiegelung, Terme und Gleichungen, ganze Zahlen). Haupt-NPC ohne Auftrag, Sperre (`sperrOrt`) und Spezialmissionen bleiben unverändert (SM-E1). | `catalog.ts`, `npcRecipes.ts` |
| GZ-E4 | Die 35 neuen Aufträge werden angeboten, sind aber **nicht** vom Game Director abgenommen (`vorlaeufig: true` statt `freigegeben`). Generatoren nur aus Familien, die ein Lehrkraft-Auftrag der Stufe 1 nutzt, Niveau 1, kein Stern (G-E1, G-E4). Kein fachlicher Freigabestatus. | `npcRecipes.ts`; Abnahme in `TASKS.md` |

## Fahrzeuge an die Spieloptik angleichen (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| FZ-A1 | Auftrag des Game Directors vom 20.12.2026: „Die Fahrzeuge passen optisch nicht zum Rest des Spiels.“ Rückfragen ausdrücklich an Claude delegiert („du entscheidest über rückfragen selbst“). | FZ-1 |
| FZ-E1 | Im glatten Stil werden alle Fahrzeuge (Kleinwagen, Lieferwagen, Bus, Traktor, Fahrrad, Feldtraktor) wie die Figuren zur Laufzeit gezeichnet (Canvas, vierfache Auflösung) statt als Atlas-Sprites. Sie drehen sich stufenlos mit der Fahrtrichtung; der weiche Schatten fällt immer nach Südosten. Pixel-Stil und Atlas bleiben unverändert. Entschieden von Claude nach Delegation (FZ-A1). | `src/scenes/glatt/fahrzeugGlatt.ts`, `glattFahrzeuge.ts`; `OPTIK_ZAHLENHEIM.md` 8 |
| FZ-E2 | Kleinwagen im glatten Stil in sechs Lacken statt zwei (blau, creme, grün, gelb, türkis, lila), deterministisch aus der Reihenfolge; Rot bleibt der Spielfigur vorbehalten. Entschieden von Claude nach Delegation (FZ-A1). | `KLEINWAGEN_LACKE` |

## Langsamere Spielfigur (20.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| LG-A1 | Auftrag des Game Directors vom 20.12.2026: „die spielfigur kann zu schnell laufen.“ Rückfragen entscheidet Claude nach Empfehlung. | – |
| LG-E1 | **Ändert F5 (Fußdurchquerung):** Die Spielfigur läuft zu Fuß mit `PLAYER.speed` = **80 px/s** statt 120 px/s. Im HUD-Maßstab (20 px = 1 m, HUD-A2) sind das 14 km/h (zügiges Joggen) statt 22 km/h (schneller als das Fahrrad im Alltag wirkt). Die Figur bleibt schneller als die Fußgänger (32–48 px/s) und läuft etwa im Tempo der Fußballer (62–82 px/s). Verhältnis zu den Fahrzeugen: Auto 3,3-fach, Fahrrad 2,4-fach, Traktor 1,4-fach schneller; damit lohnt sich das Einsteigen spürbar. West–Ost-Querung zu Fuß ≈ 65 s (Planungsrichtwert neu 55–75 s), Fahrzeug unverändert 15–30 s. Kein Sprint, keine Beschleunigungsphase (unverändert direkte Steuerung); Joystick und Tastatur nutzen denselben Wert, Joystick-Teilausschlag skaliert wie bisher. Reichweiten (48 px Ansprechen, 44 px Einsteigen) und Laufanimation (8 Simulationsschritte je Bild) bleiben. | `src/config.ts`; Test `tests/unit/world/zahlenheim.test.ts` (Durchquerung 55–75 s); `WORLD_ZAHLENHEIM.md` 3, `GDD.md` Größenrichtwerte. Vom Game Director nach dem Spieltest zu bestätigen. |

## NPC-Aufgaben passend zur Umgebung (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| NS-A1 | Auftrag des Game Directors vom 20.12.2026: „die gestellten mathe-aufgaben von npcs sollen auf ihre Umgebung/Situation angepasst sein.“ Rückfragen entscheidet die Entwicklung nach Empfehlung. | `GEBAEUDE_INNENRAEUME.md` NS-1 |
| NS-E1 | **Präzisiert G-E1:** Die Aufgaben der Gebäude-NPCs und Marktverkäufer kommen weiter aus vorhandenen Generatorfamilien, werden aber über eine Szene je Ort eingekleidet (Text, Hilfen, Lösungsweg, Längeneinheit, plausible Größenbereiche). Generatoren, Zahlen, Antworten und Auswertung bleiben unverändert; Lehrkraft-Aufträge haben keine Szene. Nur Niveau 1. Unpassende Ziehungen werden verworfen und neu gezogen. | `src/missions/szenen/`, `RecipeEntry.szene` |
| NS-E2 | **Ändert die mit G-E1/L-E14 bestätigte Zuordnung** an fünf Stellen, weil sich die Familie nicht sinnvoll einkleiden lässt: M06-PROP-01 entfällt bei Supermarkt, Tankstellen-Kollege, Freibad-Kiosk und Markt Gewürze (ersetzt durch M06-PROP-02, beim Supermarkt ersatzlos); Freibad M06-GEO-06 → M05-GEO-02. | `npcRecipes.ts`, `marktRecipes.ts` |
| NS-E3 | Die Aufträge bleiben angeboten (`offered` unverändert), weil Stefan den Auftrag erteilt hat und dieselben Rechnungen schon freigeschaltet waren. Die neuen Texte sind **nicht fachlich freigegeben**; Abnahme über die Prüfvorlage (Projektordner `ns/`). Kein Codex-Review; die Selbstprüfung der Entwicklung ist nicht unabhängig. | `TASKS.md` |
| NS-A2 | Folgeauftrag des Koordinators zu NS-A1 (Stefan, 20.12.2026: „die gestellten mathe-aufgaben von npcs sollen auf ihre Umgebung/Situation angepasst sein“): Szenen auch für die neuen Gebäude (GZ) und die Schritte der Spezialmissionen. | `GEBAEUDE_INNENRAEUME.md` NS-2 |
| NS-E4 | **Ändert die GZ-Zuordnung** an fünf Stellen, weil sich die Familie nicht stimmig einkleiden lässt: Pfarrhaus M05-DAT-04 → M05-GRO-03, Getränkemarkt-Pfand M06-PROP-01 → M06-PROP-02, Solarfirma-Watt M05-DAT-03 → M06-PROP-02 (Titel „Module und Messwerte“), Stall-Melk M05-DAT-03 → M05-GRO-02, Anglerhütte M05-DAT-04 → M05-GRO-03; Beschreibungen angepasst. | `npcRecipes.ts` |
| NS-E5 | 18 Aufgabenschritte der Spezialmissionen erhalten eine Szene passend zum bestehenden Dialog; Dialoge bleiben unverändert. Ohne Einkleidung bleiben „vergleich“ (Herr Komma, M06-PROP-01) und „prüfen“ (Frau Zufall, M05-DAT-02). Nicht fachlich freigegeben, kein Codex-Review, Selbstprüfung nicht unabhängig. | `spezialKatalog.ts` |

## Tastenbelegung am Rechner (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TB-A1 | Auftrag des Game Directors vom 21.12.2026: „Belegung der Tasten auf der Tastatur bei Spielen auf PC modernen Spielgewohnheiten anpassen.“ Skizze mit Entscheidungen 1–6 nach Empfehlung freigegeben („Go“, 13:31 UTC). | – |
| TB-E1 | **Ändert ZD-30/EXT-01 und T37 für die Tastatur (Touch unverändert):** zu Fuß `E` = Interaktion (Sprechen, Einsteigen, Öffnen, Untersuchen); im Fahrzeug `W`/↑ = Gas, `S`/↓ = Bremse und nach Stillstand gehalten rückwärts (0,3 s wie bisher), `A`/`D`, ←/→ = Lenken, `E` = Aussteigen (Stillstand). `E` erzeugt beide Flanken (action1, action3; jeweils nur in einem Zustand wirksam), `W`/`S` halten Gas/Bremse ohne Flanke. Schutz vor Altzuständen (R04, EXT-01) bleibt: beim Einsteigen gehaltenes W bzw. S/Leertaste wirkt erst nach vollständigem Loslassen. | `src/input/keyboard.ts`, `InputState.pulse`, `setAction(…, edge)`, `core.ts` (`ContextAction.key`) |
| TB-E2 | `L` und `P` entfallen ersatzlos (keine Zweitbelegung). `F` wird nicht belegt. | Hinweise nennen je Aktion eine Taste |
| TB-E3 | Leertaste = Bremse ohne Rückwärtsgang (wirkt wie gehaltenes S, zählt aber nicht als Bewegung). In der Pause bleibt die Leertaste den Schaltflächen. | `keyboard.ts` |
| TB-E4 | Kein Sprint auf Shift (LG-E1 bleibt). Tab bleibt Fokuswechsel (Bedienung ohne Maus), das Buch bleibt auf `B`. `M` öffnet das Buch auf dem Kartenreiter, ein zweites `M` schließt es. | `hud.ts` |
| TB-E5 | Zwischendialog einer Spezialmission: zusätzlich `E` (Enter und Leertaste über die fokussierte Schaltfläche „Weiter“); Esc wie bisher. | `hud.ts` |
| TB-E6 | Tasten in Eingabefeldern (`input`, `textarea`, `select`, `contenteditable`) und mit Strg/Cmd/Alt lösen keine Spielaktion aus; das Aufgabenfenster fängt weiterhin alle Tasten ab. | `isEditableTarget` (keyboard.ts), Test `spielsystem-tastenbelegung.spec.ts` |
| TB-E7 | Auftrag des Game Directors vom 25.12.2026: Bewegung mit WASD oder Pfeiltasten, Aktionstasten K, L, O, P; Variante „A“ gewählt, Menü und Buch per Taste. **Ändert TB-E1 bis TB-E5:** `L` = Interaktion und Aussteigen, `K` = Bremse ohne Rückwärtsgang, `O` = Karte, `P` = Buch, `Esc` = Menü; `W`/`S` bleiben Gas und Bremse/rückwärts. `E`, Leertaste, `M` und `B` bleiben Zweittasten, weil K, L, O, P neben der Hand auf den Pfeiltasten schlecht erreichbar sind. **Von Claude ergänzt:** `I` als zweite Menütaste (Esc beendet in manchen Browsern das Vollbild); `L`/`E` schließt Gespräche, in denen nichts zu wählen ist; Tastenkürzel stehen am Menü- und Buchknopf. | `keyboard.ts`, `hud.ts`, `core.ts` (`ContextAction.key`) |

## Neu beginnen (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| NB-A1 | Auftrag des Game Directors vom 21.12.2026: „Es soll im Menü noch einen Button geben in dem man resetten kann und von vorne beginnen kann.“ Skizze mit Empfehlungen per „Go“ bestätigt. | `SPIELSYSTEM.md` 4.5 |
| NB-E1 | „Neu beginnen“ setzt **alles** zurück, nicht je Welt: Es gibt nur einen gemeinsamen Spielstand und einen Code. Gelöscht werden Fortschritt, Tab-Sicherung und Tutorial-Merker; danach lädt die Seite neu. Ein Reset je Welt bräuchte einen geteilten Spielstand und ist erst mit Welt 2 sinnvoll zu entscheiden. | `src/ui/neuBeginnen.ts` |
| NB-E2 | Nach dem Reset startet Welt 1 wieder mit dem Tutorial (wie ein neues Spiel). | `src/tutorial/merker.ts` |
| NB-E3 | Sicherheitsabfrage mit zwei Tipps an verschiedenen Stellen. Der aktuelle Code wird zum Notieren angezeigt, der Fokus liegt auf „Abbrechen“, und bei ungesichertem Fortschritt kommt eine Warnung dazu. Kein Eintippen eines Bestätigungsworts, weil das auf dem iPad für Kinder umständlich ist. | `src/ui/hud.ts` |
| NB-E4 | Nach dem Reset erscheint die Weltenauswahl, kein direkter Start in Welt 1. | `src/main.ts` unverändert |

## Welt 2 Termstadt (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| W2-A1 | Auftrag des Game Directors vom 21.12.2026: „Fangen wir nun mit Welt 2 an.“ Skizze mit Paketen W2-0 bis W2-9 und Entscheidungen W-E1 bis W-E10 vorgelegt; Go am 21.12.2026 („go“) für alle Empfehlungen. Ein kurz erwogener Gesamtrahmen für vier Welten (Welt 4 als eigene Schule) wurde verworfen: „bleiben wir bei unserem ursprünglichen Plan“; N05 und die Weltenreihe nach N08/N47 bleiben unverändert. | `WORLD_TERMSTADT.md`, `CURRICULUM_TERMSTADT.md` |
| W-E1 | **Bestätigt N08:** Termstadt wiederholt das Grundwissen 5 bis 7 und richtet sich an Jahrgangsstufe 8. Die Angabe „Grundwissen 7“ auf der Weltenkarte wird in W2-2 auf „Grundwissen 5–7“ angeglichen. | `src/ui/weltenauswahl.ts` (W2-2) |
| W-E2 | **Bestätigt N23 für Jahrgangsstufe 7:** nur die gemeinsamen Inhalte der Wahlpflichtfächergruppen I und II/III. Dreieckskonstruktionen, Kongruenzsätze, Raumgeometrie und weitere Inhalte nur der Gruppe I gehören nicht zu Termstadt, auch nicht als Distraktor. | `CURRICULUM_TERMSTADT.md` Abschnitt 5 |
| W-E3 | Die Lehrkraft-Aufträge in Termstadt drehen sich um das neue Grundwissen 7. Das Grundwissen 5/6 kommt über die Vernetzung auf Stufe 3 (E-01c) und über die Aufträge der Gebäude-Personen (vorhandene Generatorfamilien) in die Welt. | W2-6, W2-7 |
| W-E4 | Alle acht Lehrkräfte aus Zahlenheim kehren zurück (N39), dazu kommen vier neue, zusammen zwölf (N33). Spezialgebiete in Termstadt: Ziffer Potenzen; Maß Zehnerpotenzen und Vorsilben; Komma Prozente im Alltag; Unbekannt Terme, Gleichungen, Ungleichungen; Winkel Winkel an parallelen Geraden; Kubik Flächeninhalt mit Determinanten; Zufall Kenngrößen; Bruchmann Brüche in Gleichungen; neu: Ortslinien, Parallelverschiebung und Vektoren, Zinsrechnung, indirekte Proportionalität. | `CURRICULUM_TERMSTADT.md` Abschnitt 4 |
| W-E5 | Namen der neuen Lehrkräfte (**vorläufig**): Frau Zirkel (Ortslinien), Herr Pfeil (Parallelverschiebung, Vektoren), Herr Zins (Zinsrechnung), Frau Kehrwert (indirekte Proportionalität). Eigenarten werden in W2-6 vorgeschlagen. | `WORLD_TERMSTADT.md` Abschnitt 6 |
| W-E6 | Termstadt ist eine fiktive Flussstadt mit sechs Stadtbereichen (Altstadt, Burgberg, Bahnhofsviertel, Neubausiedlung, Gewerbehafen, Sportpark und Badesee). Richtwert 6400 × 4800 Weltpixel (+56 % Fläche gegenüber Zahlenheim); größer erst nach dem iPad-Test zum Grafikspeicher. | `WORLD_TERMSTADT.md` |
| W-E7 | Ein Spielstandscode für alle Welten: neue Codeversion 4 mit gemeinsamem XP-Konto und einem Block je Welt; Codes der Versionen 1 bis 3 bleiben gültig. Das Format wird für alle vier Welten ausgelegt, damit Achsenburg und Wurzelburg keine weitere Version brauchen. | W2-2, `SPIELSYSTEM.md` |
| W-E8 | **Entscheidet K-I:** Im Abenteuerbuch gibt es einen Eintrag je Person mit Reitern für die Welten; eine Lehrkraft gilt je Welt als entdeckt. | W2-2 |
| W-E9 | Ortslinien und Konstruktionen in Termstadt zunächst nur als Zahl und Auswahl (wie Z-E1), kein Zeichnen, kein interaktiver Zirkel (E-05a). | W2-5 |
| W-E10 | Vorgehen: zuerst ein Vertikalschnitt (Grundkarte und Herr Unbekannt Stufe 1), dann in der Breite. Termstadt ist bis zur Abnahme durch den Game Director nur intern über `?welt=termstadt` erreichbar; die Weltenauswahl zeigt Welt 2 weiter als „In Arbeit“. Die interne Freischaltung über `?welt=<id>` wird für alle vier Welten ausgelegt. | W2-2, W2-3 |
| W2-Q1 | Quellenbefund: Im Beispiel zum Zentralwert der Grundlegenden Inhalte 7 (II/III S. 21, I S. 32) passt die sortierte Liste nicht zur Tabelle; aus den Tabellenwerten ergibt sich 163 cm statt 162 cm. Generatoren und Hilfen übernehmen das Beispiel nicht. | `CURRICULUM_TERMSTADT.md` |
| W2-S1 | Stand nach W2-0 und W2-1: Katalog mit 40 Referenzkompetenzen GW7-01 bis GW7-40 und 6 Kandidaten EZ7-01 bis EZ7-06 (Aufnahme nach E-02 offen), **nicht fachlich freigegeben**; Weltkonzept und Stadtplan-Skizze zur Abnahme. Kein Code geändert. | `TASKS.md` |
| W2-F1 | Abnahme durch den Game Director am 21.12.2026 („alles go“): Weltkonzept `WORLD_TERMSTADT.md` und Katalog `CURRICULUM_TERMSTADT.md` als Planungsgrundlage abgenommen; alle sechs Ergänzungen EZ7-01 bis EZ7-06 in den Zielumfang aufgenommen (E-02; Zielumfang neu in Jgst. 7: 46); Trennung GW7-27/GW7-28 bestätigt. **Keine fachliche Freigabe** der Kompetenzen; sie bleiben fachlich zu prüfen. Kumulative Schnittmengenregel WK-E1 (Planung Welten 3 und 4) gilt auch für Termstadt. | `CURRICULUM_TERMSTADT.md`, `TASKS.md` |
| W2-A2 | Aufträge des Game Directors vom 21.12.2026: „baue die Welt 2 so, dass sie begehbar ist“ und „baue alles was du für die matheaufgaben von welt 2 brauchst“. Der erste Auftrag umfasst Weltstart für mehrere Welten und die Karte (W2-2 teilweise, W2-3), der zweite W2-4 bis W2-6. **Keine fachliche Freigabe.** | `WORLD_TERMSTADT.md` 2.1 |
| W2-E1 | **Ändert W-E10 (Annahme von Claude, bis zur Abnahme vorläufig):** Damit Termstadt im Spiel begehbar ist, ist Welt 2 in der Weltenauswahl wählbar, mit „Erkunden“ und dem Hinweis „noch ohne Aufträge“. Seit W2-6 „Spielen“. | `src/ui/weltenauswahl.ts`, `src/world/maps/index.ts` |
| W2-E2 | **Annahme von Claude, vorläufig:** Es läuft immer nur eine Welt. Beim Wechsel in eine andere Welt wird die laufende beendet; XP und Fortschritt bleiben, Position und ein begonnener Auftrag nicht. Die Zahl der Autos und Fußgänger wächst mit der Wurzel der Kartenfläche. | `src/main.ts`, `src/world/welten.ts` |
| W2-E3 | **Annahme von Claude, vorläufig; präzisiert W-E7:** Version 4 des Spielstandscodes ist seit FA-E5 durch die Spielfigur belegt. Die Weltblöcke stehen deshalb in **Version 5**, mit Inhaltsbits für alle drei weiteren Welten und festen Plätzen je Welt (GDD 8.5). Sie wird nur bei Fortschritt außerhalb Zahlenheims geschrieben; mit Termstadt hat der Code 40 bis 48 Zeichen. Lehrkräfte haben ab Welt 2 je Welt eine eigene Kennung (`termstadt-herr-ziffer`). | `src/progress/welten.ts`, `code.ts` |
| W2-E4 | **Umsetzung W-E8:** Der Weltreiter erscheint nur bei Personen, die in mehreren sichtbaren Welten auftreten; Termstadt erscheint im Buch erst, wenn man dort ist oder etwas erreicht hat (N36). | `src/ui/abenteuerbuch.ts` |
| W2-E5 | **Annahme von Claude, vorläufig:** Eingaben W2-4. Hochzahl: Basis steht fest, eingegeben wird nur die Hochzahl. Koordinaten: zwei Felder, als Spaltenvektor oder als Punkt. Intervall: Klammer je Rand wählbar, ∞ als Taste; falsche Klammer gilt als falsche Antwort. | `src/ui/taskOverlay/`, `src/math/validation.ts` |
| W2-E6 | **Annahme von Claude, vorläufig:** Zinsen nur als Jahreszinsen; Mehrwertsteuer mit 19 % und 7 %; keine Aufgabe zu 0⁰ außer „nicht definiert“; das fehlerhafte amtliche Beispiel zum Zentralwert (W2-Q1) kommt nicht vor. | `src/math/generators/termstadt/` |
| W2-E7 | **Annahme von Claude, vorläufig:** Einstufung der Niveau-3-Varianten als vernetzend (E-01b) für die 22 Familien. M07-ORT-01 hat keine vernetzende Variante; die Quote erfüllt M07-ORT-02. | `src/missions/stufenRecipes.ts` |
| W2-E8 | Die 36 Aufträge werden **vorläufig angeboten** (`offered: true`), obwohl die Prüfvorlage noch nicht abgenommen ist. Grundlage: Auftrag des Game Directors vom 21.12.2026 („entscheide offene fragen selbst und merge alles deploy anschließend“). Das ist eine Ausnahme von der Regel `offered: false` bis zur Abnahme und **keine fachliche Freigabe**. | `src/missions/termstadtRecipes.ts` |
| W2-A3 | Auftrag des Game Directors vom 22.12.2026: „Termstadt ausbauen mit betretbaren Gebäuden, besonderen Orten und Spezialmissionen.“ Umfasst W2-7 und W2-8. **Keine fachliche Freigabe, kein Merge-Go.** | `WORLD_TERMSTADT.md` 2.1, 8 |
| W2-E9 | **Annahme von Claude, vorläufig:** Besondere Orte nach dem Weltkonzept, mit zwei Abweichungen: Die Flussinsel entfällt, weil es keine Fähre gibt, dafür zählt die Burgruine. Der Brückenkeller liegt im Torturm an der Steinbrücke. Mühlrad und Lastkahn liegen als reine Darstellung im Wasser (`WASSER_AUSSTATTUNG`), begrenzt werden sie von der Wasserfläche. Vier Lehrkräfte (Bruchmann, Kubik, Zirkel, Zins) stehen wenige Schritte neben ihrem bisherigen Platz, damit die neuen Türen frei sind. | `src/progress/orteWelten.ts`, `src/world/maps/orteWelten.ts` |
| W2-E10 | **Annahme von Claude, vorläufig:** Personenaufträge, Zugangsrätsel und Spezialmissionen sind im Code wie W2-E8 und W34-E1 vor der Abnahme angeboten. Das ist eine Ausnahme von der Regel `offered: false` bis zur Abnahme; über sie entscheidet der Game Director mit dem Merge-Go. Aufgaben der Personen und Rätsel stammen aus vorhandenen Familien der Jahrgangsstufen 5/6 (W-E3), die der Spezialmissionen aus Stufe 1 der jeweiligen Lehrkraft (S-E6). | `PRUEFVORLAGE_TERMSTADT.md` |

## Welten 3 und 4 Achsenburg und Wurzelburg (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| W34-A1 | Auftrag des Game Directors vom 21.12.2026: „Baue auch Welt 3 und Welt 4“. Grundlage bleibt die Weltenreihe nach N08/N47 und N05 (W2-A1). Skizze mit Paketen W3-0 bis W3-8, W4-0 bis W4-8 und den Entscheidungen WK-E1 bis WK-E3, AB-E1 bis AB-E4 und WB-E1 bis WB-E4 vorgelegt; Go am 21.12.2026 („Go“) für alle Empfehlungen, zunächst nur für die Doku-Pakete W3-0, W3-1, W4-0 und W4-1. | `CURRICULUM_ACHSENBURG.md`, `CURRICULUM_WURZELBURG.md`, `WORLD_ACHSENBURG.md`, `WORLD_WURZELBURG.md` |
| WK-E1 | **Präzisiert N23 für die Welten 2 bis 4 (kumulative Schnittmenge):** Ein Inhalt gehört in die erste Welt, deren Grundwissen ihn für beide Wahlpflichtfächergruppen abdeckt. Dreiecke (Konstruktion, Kongruenz) und Schrägbilder von Prismen und Pyramiden (I in Jgst. 7, II/III in Jgst. 8) kommen nach Achsenburg; die lineare Funktion y = mx + t (I in Jgst. 8, II/III in Jgst. 9) kommt nach Wurzelburg. Inhalte, die II/III erst in Jahrgangsstufe 10 lernt (u. a. quadratische Funktionen, Raumgeometrie), kommen in keiner Welt vor. | `CURRICULUM_TERMSTADT.md` 5, `CURRICULUM_ACHSENBURG.md` 1/5, `CURRICULUM_WURZELBURG.md` 1/5 |
| WK-E2 | Reihenfolge: zuerst nur die Doku-Pakete W3-0/W3-1 und W4-0/W4-1. Gebaut wird erst, wenn der Termstadt-Vertikalschnitt und die Mehrwelten-Technik W2-2 auf `main` sind; Welt 4 nach Welt 3. Die Mehrwelten-Technik wird nicht doppelt gebaut (W-E7, W-E10). | W3-2, W4-2 |
| WK-E3 | **Präzisiert E-07 und AF13:** In Achsenburg und Wurzelburg nutzen die Schülerinnen und Schüler ihren eigenen Schulrechner; die Aufgabe zeigt auf den Stufen 2 und 3 nur „Taschenrechner erlaubt“. Es gibt keinen eingebauten Rechner. Gerundete Ergebnisse werden mit vorgegebener Rundungsstelle exakt geprüft (E-05j). | W3-3, W4-3 |
| AB-E1 | Achsenburg ist eine fiktive Stadt am Burgberg, gebaut wie ein Koordinatensystem: x- und y-Achse als Hauptstraßen, Start am Ursprungsplatz, neun Stadtbereiche, Koordinaten als Spielprinzip (Schilder, Hausnummern). | `WORLD_ACHSENBURG.md` |
| AB-E2 | Achsenburg hat 16 Lehrkräfte: die zwölf aus Termstadt und vier neue (Namen **vorläufig**): Herr Gerade (Funktionen), Frau Scheitel (Extremwerte quadratischer Terme), Frau Raute (Vierecke), Herr Binom (binomische Formeln). Wiederkehrend mit neuem Stoff u. a. Bruchmann (Bruchterme), Unbekannt (Gleichungen mit Produkten), Winkel (Dreiecke), Zufall (Vierfeldertafel, Baumdiagramm), Kubik (Schrägbilder); Feinzuordnung in `CURRICULUM_ACHSENBURG.md` 4. | W3-5 |
| AB-E3 | Neu in Achsenburg ist eine Standseilbahn auf den Burgberg als feste Strecke, technisch wie der Zug aus BE-2; kein neues Fahrzeugsystem. | W3-6 |
| AB-E4 | Größenrichtwert Achsenburg etwa 30 % über Termstadt (7300 × 5500 Weltpixel), festgelegt erst nach dem iPad-Test zum Grafikspeicher. | W3-2 |
| WB-E1 | Wurzelburg ist eine fiktive Waldstadt um einen Burgfelsen an einem See mit den Wurzelgängen als geheimen Orten; durchgehend Tagesbeleuchtung (N19), Laternen in den Gängen als fester Raumstil; kein neues Fahrzeugsystem. | `WORLD_WURZELBURG.md` |
| WB-E2 | Wurzelburg hat 20 Lehrkräfte: die 16 aus Achsenburg und vier neue (Namen **vorläufig**): Frau Wurzel (Quadratwurzeln), Frau Strahl (zentrische Streckung, Strahlensätze), Herr Kathete (Pythagoras), Frau Kreisel (Kreis). Wiederkehrend mit neuem Stoff u. a. Winkel (Sinus, Kosinus, Tangens), Unbekannt (Gleichungssysteme), Gerade (y = mx + t), Zufall (Wahrscheinlichkeit), Kubik (Pythagoras in Körpern). | W4-5 |
| WB-E3 | Bei Wurzelaufgaben ist die teilweise radizierte Form verlangt; eine gleichwertige, nicht vereinfachte Eingabe ist eine Formkorrektur (`needs_form`), nicht falsch. Eingabe über eine Wurzeltaste in der Schulrechner-Tastatur (BR-E2). | W4-3 |
| WB-E4 | Die Wurzelgänge sind eigene Innenräume mit nur einem Ausgang (dem Eingang). N51 bleibt erhalten, es entsteht keine Abkürzung, die wie Schnellreise wirkt (N58). | W4-2 |
| W34-F1 | Go des Game Directors vom 21.12.2026 („alles go“) zu PR #125: Weltkonzepte, Lehrkraftzuordnungen und Stadtplan-Skizzen von Achsenburg und Wurzelburg nach Empfehlung abgenommen; die Kandidaten EZ8-01 bis EZ8-03, EZ9-01 und EZ9-03 bis EZ9-05 werden nach Empfehlung aufgenommen (E-02), EZ9-02 bleibt bis zur Prüfung des Fachlehrplans 9 II/III offen. **Die Mathematik ist damit nicht fachlich freigegeben:** Alle Kompetenzen GW8 und GW9 und die aufgenommenen Ergänzungen bleiben „fachlich zu prüfen“ (Einzelprüfung über die Prüfvorlagen der Generatoren). | `CURRICULUM_ACHSENBURG.md` 6, `CURRICULUM_WURZELBURG.md` 6 |
| W34-S1 | Stand nach W3-0, W3-1, W4-0 und W4-1: Kataloge mit 28 Referenzkompetenzen GW8-01 bis GW8-28 (3 Kandidaten EZ8) und 34 Referenzkompetenzen GW9-01 bis GW9-34 (5 Kandidaten EZ9), **nicht fachlich freigegeben**; Weltkonzepte und Stadtplan-Skizzen zur Abnahme. Kein Code geändert. Die Weltenkarten zeigen noch „Grundwissen 8“ und „Grundwissen 9“; die Angleichung an „Grundwissen 5–8“ und „5–9“ gehört zu W2-2 (wie W-E1). | `TASKS.md` |
| W34-A2 | Auftrag des Game Directors vom 21.12.2026: „bue die welt 3 so, dass sie begehbar ist“ und „bue die welt 4 so, dass sie begehbar ist“. Gelesen als: beide Karten betreten und erkunden, noch ohne Lehrkräfte, Aufträge und Innenräume. Für die Karten W3-2 und W4-2 löst das die Reihenfolge aus WK-E2 ab (nicht erst nach dem Termstadt-Vertikalschnitt). | W3-2, W4-2 |
| W34-S2 | Umsetzung, **zur Abnahme**: Achsenburg 7296 × 5504, Wurzelburg 8192 × 6144 (Richtwerte auf das 16-px-Raster gerundet); der iPad-Test zum Grafikspeicher (AB-E4) steht weiter aus. Die Achsenburger Stadtkoordinaten zählen in Einheiten von 160 px ab dem Achsenstein, y wächst nach Norden. Die Talstation der Standseilbahn steht am Fuß des Burgbergs statt in der Altstadt. Die Schlucht in Wurzelburg lässt sich auch südlich über den Buchenweg umgehen. | W3-2, W4-2 |
| W34-A3 | Auftrag des Game Directors vom 21.12.2026: „implementiere alles was noch nicht enthalten ist“, grafisch an Welt 1 orientiert, die neuen Städte mit eigenem Charme. Umfasst W3-3 bis W3-7 und W4-3 bis W4-7 und hebt die Reihenfolge WK-E2 für diese Pakete auf. Danach: „überwache alles. entscheide offene fragen selbst und merge alles deploy anschließend“ (Merge- und Deploy-Freigabe). **Keine fachliche Freigabe.** | `WORLD_ACHSENBURG.md`, `WORLD_WURZELBURG.md` |
| W34-E1 | **Annahme von Claude, vorläufig:** Aufträge, Personenaufträge und Spezialmissionen beider Welten werden vor der Abnahme angeboten (wie W2-E8), zu schalten über `WELTEN34_ANGEBOTEN`. Einzelprüfung über `PRUEFVORLAGE_WELTEN34.md` und die Prüfvorlagen je Rezept. | `src/missions/welten34Recipes.ts` |
| W34-E2 | **Annahme von Claude, vorläufig:** Einstufung der Niveau-3-Varianten als vernetzend (E-01b) für 34 Familien; `M09-ZAH-01` hat keine, die Quote erfüllen die anderen Familien des Rezepts. | `src/missions/stufenRecipes.ts` |
| W34-E3 | **Annahme von Claude, vorläufig:** keine neuen Eingabeformen; Konstruktionen, Graphen und Schrägbilder als Zahl oder Auswahl (wie Z-E1, E-05a). Aufgaben sind ohne Taschenrechner lösbar; Kreisaufgaben rechnen mit Vielfachen von π oder mit 22/7. | `src/math/generators/welten34/` |
| W34-E4 | **Annahme von Claude, vorläufig:** Spezialmissionen nach dem ersten Stern wie in Zahlenheim; ein Meisterabzeichen gibt es weiter nur für Zahlenheim. | `src/progress/model.ts` |

## Figurenauswahl (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| FA-A1 | Auftrag des Game Directors vom 21.12.2026: „Füge eine Auswahl hinzu: Figur männlich/weiblich, Frisur, Farbe Oberteil, Farbe Hose, Farbe Schuhe.“ Skizze mit F1–F4 vorgelegt, „Go“ = alles nach Empfehlung. | – |
| FA-E1 | **Löst N24 für das Aussehen ab:** Die Spielerin bzw. der Spieler stellt die Spielfigur zusammen: Körperform männlich/weiblich, 8 Frisuren (Schirmmütze, Kurz, Seitenscheitel, Stacheln, Locken, Lang, Zopf, Dutt; „Stacheln“ neu), 4 Hauttöne, 6 Haarfarben, je 8 Farben für Oberteil, Hose und Schuhe. Unterschiedliche Fähigkeiten gibt es weiterhin nicht. Vorausgewählt ist die bisherige Figur (männlich, Schirmmütze, rote Jacke). | `src/progress/figur.ts`, `src/scenes/glatt/figurAussehen.ts`, `figurGlatt.ts` |
| FA-E2 | (F1) Männlich/weiblich ändert nur die Körperform (schmalere Schultern, leichte Taille, Wimpern); alle Frisuren stehen beiden offen. Die Figur hat jetzt Schuhe (auch die Standardfigur, schwarz). Oberteile nur in Akzentfarben und Weiß, die Fußgänger nie tragen, damit die Spielfigur in der Menge erkennbar bleibt (Regel aus LW-3). Alle Farben aus Palette v2. | Test `figurenauswahl.test.ts` |
| FA-E3 | (F2) Haut- und Haarfarbe werden zusätzlich zu den fünf beauftragten Punkten angeboten. | – |
| FA-E4 | (F3) Die Auswahl „Wer bist du?“ erscheint beim Neubeginn von Welt 1 vor dem Tutorial (kein Fortschritt, keine Figur, kein Tutorialmerker im Tab), mit vorausgewählter Standardfigur; ein Tipp auf „Los geht's“ genügt. Wer einen Code lädt, wird nicht gefragt. Ändern jederzeit im Menü („Figur ändern“, mit Abbrechen). Nur im glatten Stil; der Pixel-Stil (Rückfall) behält die feste Figur. Im E2E-Build nur mit `?figur=an`. | `src/ui/figurenauswahl.ts`, `src/main.ts`, `hud.ts` |
| FA-E5 | (F4) Das Aussehen steht im Spielstandscode, **Version 4** (18 Bit Figur + 4 reservierte Bit, 140 Bit = 28 Zeichen in sieben Vierergruppen). Version 4 wird nur bei einer von der Standardfigur abweichenden Figur geschrieben; sonst bleibt der kürzere Code (Version 2 bzw. 3). Codes der Versionen 1–3 bleiben gültig und laden die Standardfigur. Die Figur gilt als zu sichernder Fortschritt (Hinweis „nicht gesichert“), zählt aber nicht gegen ein neues Spiel (Tutorial). | `src/progress/code.ts`, `model.ts`; `SPIELSYSTEM.md` 4.2 |
| FA-E6 | Grafikspeicher: Es lebt genau eine Spielertextur (rund 0,9 MB); beim Wechsel wird sie ersetzt und die alte freigegeben. Das Fahrrad mit Fahrer zeigt Oberteil- und Haarfarbe sowie die Mütze nur bei der Frisur „Schirmmütze“. Review durch Claude, nicht unabhängig (M-E9). | `glattFiguren.ts`, `glattFahrzeuge.ts` |

## Einführung mit Mia (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TU-A2 | Auftrag des Game Directors vom 21.12.2026: „implementiere das tutorial besser in das spiel“. Go zur vorgelegten Skizze („go“) „Dein erster Tag in Zahlenheim“ mit der Figur Mia. | TU-2 |
| TU-E5 | **Ersetzt die Darstellung aus TU-E1 und TU-E2:** Statt eines Kastens „Schritt n von 7“ führt Mia, ein fiktives Kind aus Zahlenheim ohne gezeichnetes Porträt, in der Spielwelt vom Brunnen zum ersten Auftrag und verabschiedet sich mit zwei Zielen. Danach steht sie am Brunnen und gibt Tipps. Freiwilligkeit, Startpunkt und freie Erkundung bleiben (N29, Z10). Der Navi-Pfeil (Ausnahme zu N28) führt zu Mia und dann zu Frau Bruchmann. | `src/tutorial/`, `src/ui/tutorial.ts`, `src/scenes/miaView.ts` |
| TU-E6 | Der erste Auftrag steht fest (3 Aufgaben, Stufe 1). Stufen, Größen, Sterne und Spezialmission erscheinen ab dem nächsten Gespräch. Rechenaufgaben, XP-Regeln und Spielstandscode sind unverändert. | `hud.ts` |
| TU-E7 | Das Abenteuerbuch ist Mias Geschenk nach dem ersten Auftrag; vorher sind Knopf und Tasten ohne Funktion. Überspringen gibt alles sofort frei. | `hud.ts`, `gma.tutorial.buch` |
| TU-E8 | Der XP-Balken füllt sich nach jedem Auftrag erst bei der Rückkehr in die Stadt, damit der Zuwachs zu sehen ist (gilt auch außerhalb der Einführung). | `hud.ts` |
| TU-E9 | Umsetzungsdetails, vom Game Director nicht gesondert entschieden: „Ausblenden“ entfällt, weil die Sprechblase nichts verdeckt, was bedient werden muss; bei offenem Dialog oder Aufgabenfenster ist „Einführung überspringen“ gesperrt und nach dem Schließen wieder da. TU-E3 (Merker nur im Tab) und TU-E4 gelten weiter. Review durch Claude, nicht unabhängig (M-E9). | TU-2 |
| TU-F1 | Texte der Einführung (Mia, Frau Bruchmann, Eingabezeilen, Tipps, Einblendungen) am 21.12.2026 vom Game Director abgenommen, Sprechblase im Panel-Stil der Dialoge („passt“), Merge-Go zu PR #131. Der Test auf einem echten iPad steht aus. | `PRUEFVORLAGE_TUTORIAL.md` |

## Anforderungsniveau Zahlenheim (AN-1, 21.12.2026, Game Director)
Umsetzung durch Claude nach eigener Prüfung gegen den LehrplanPLUS Realschule, Mathematik 5 und 6 (abgerufen am 21.12.2026). Vom Game Director am 21.12.2026 abgenommen (AN-F1).

| ID | Entscheidung | Folge |
|---|---|---|
| AN-A1 | Auftrag des Game Directors vom 21.12.2026: „überprüfe ob die gestellten aufgaben in welt 1 dem anforderungsniveau/können eines schülers der 7. klasse realschule bayern ensprechen, wenn nicht, passe an!“ | – |
| AN-E1 | Lesart: Zahlenheim bleibt Grundwissen der Jahrgangsstufen 5 und 6 (N08, N23). Maßstab ist, was eine Schülerin oder ein Schüler der 7. Klasse davon sicher können soll. Stoff der 7. Klasse kommt nicht dazu. Angepasst wird, was auf Grundschulniveau liegt, keinen Rechenschritt verlangt oder ohne Taschenrechner (E-07) unnötig sperrig ist. Einfache Grundaufgaben auf Niveau 1 bleiben, wenn sie zum Grundwissen gehören. | `tests/unit/anforderungsniveau.test.ts` |
| AN-E2 | Ganze Zahlen: M05-INT-01, -02 und -03 verlangen auf den angepassten Niveaus negative Zahlen. INT-03 Niveau 2 „Kisten und Flaschen“ (nur natürliche Zahlen) ist durch Quiz- und Kontoaufgaben ersetzt. Die Null kommt in INT-02 selten vor, bleibt aber wegen GW5-05 vertreten. Der Blumenstand rechnet mit der Standkasse statt mit Tulpenzahlen. | `int01.ts` bis `int03.ts`, `katalog.ts` |
| AN-E3 | Brüche: kleinster gemeinsamer Nenner höchstens 60 statt 120, Erweiterungsfaktor höchstens 12, Ergebnis null nur noch in etwa jeder 20. Aufgabe. | `frac01.ts`, `frac02.ts` |
| AN-E4 | Größen: Einheit wählen mit Ablenkern derselben Größenart; „Maßzahl und Maßeinheit“ als gleiche Größe in anderer Einheit; Rechnen in Kommaschreibweise statt „4 ℓ + 8 ℓ“, keine Cent-Beträge; Dreisatz nie mit gleicher Anzahl. | `gro01.ts`, `gro03.ts`, `gro05.ts`, `bausteine.ts`, `katalog.ts` |
| AN-E5 | Rechenschritt statt Ablesen: Kästchen mit 2 bis 5 cm Kantenlänge (GEO-03), zwei Werte zusammen gegen einen dritten statt größter/kleinster Wert (DAT-01), Längen- und Winkeltreue mit Umfang bzw. Teilwinkel (SYM-01), Radien und Preise mit Komma (FIG-03, ALG-01). | jeweiliger Generator, Antwortart `dezimal` in `zwHelpers.ts` |
| AN-E6 | Kontexte: Klassen 7a bis 7c und „7./8. Klassen“ statt 5a bis 6b. | `dat01.ts`, `dat02.ts`, `dat04.ts`, `frac03.ts`, `katalog.ts` |
| AN-F1 | Der Game Director hat die Prüfvorlage zu AN-1 und damit AN-E1 bis AN-E6 abgenommen („passt“, 21.12.2026). | Merge freigegeben; Katalogstatus in `CURRICULUM.md` unverändert |

## Erfolgsanimation nach Missionen (21.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| EA-A1 | Auftrag des Game Directors vom 21.12.2026: „ist eine mission erfolgreich beendet, soll eine kurze animation wie in gta san andreas erscheinen“. | – |
| EA-1 | Umsetzung (Go des Game Directors am 21.12.2026: „passe alles so an wie du es für richtig hältst, go“; Gestaltung dem Entwickler überlassen): großer Schriftzug „MISSION GESCHAFFT!“ in der vorhandenen Pixelschrift mit Titel und hochzählenden XP, etwa 4 s nach der Rückkehr in die Welt. Nur das Prinzip der Vorlage, keine fremde Schrift, Grafik oder Melodie. Gilt für alle vollständig bearbeiteten Aufträge (auch ohne Stern) und für Spezialmissionen nach dem Finale; nicht für Abbrüche, Zwischenschritte, Zugangsrätsel, Begebenheiten und Belohnungsspiele. Kein Ton, solange keine Audioimplementierung beauftragt ist (ZH-R08). | `src/ui/missionErfolg.ts`, `missionErfolg.css`, `hud.ts`, `einblendungen.ts` |

## Platzhalter-Porträts der neuen Lehrkräfte (22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| PP-A1 | Auftrag des Game Directors vom 22.12.2026: „setze für die Portrais Platzhalter ein“. | – |
| PP-1 | Umsetzung, abgenommen (PP-F1): zwölf skriptgezeichnete Porträts (128 × 128, Palette v2, Hintergrund S4/S3 wie O-5) nach dem Aussehen der Spielfiguren. Endung `_v0` kennzeichnet Platzhalter; für sie gilt die Mindestzahl von 16 Farben nicht. Endgültige Porträts kommen als `_v1`. Die Porträtreihe der Weltenauswahl zeigt weiter nur die acht Lehrkräfte Zahlenheims. | `scripts/portraet-platzhalter.mjs`, `src/ui/portraits.ts` |
| PP-F1 | Der Game Director hat die zwölf Porträts am 23.12.2026 anhand der Übersicht für Version 1.0 freigegeben („passt“). Endgültige Bilder nach IM-5 können später jederzeit einzeln folgen, sie sind keine Voraussetzung für 1.0. | `RELEASE_CHECKLISTE.md`, `TASKS.md` |

## Lehrkraftporträts vereinheitlichen (LP, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| LP-A1 | Auftrag des Game Directors vom 25.12.2026: „passe alles bilder der lehrkräfte an. auch in welt 1 sollen sie im stil der anderen welten sein. am startbildschirm sollen die lehrkäfte auch bei den anderen welten zu sehen sein, die gefundenen in farbe die noch unbekannten ausgegraut“. | Ersetzt die Porträts aus O-5 und R-08 im Spiel; ändert die Porträtreihe aus WA-1 |
| LP-1 | Umsetzung, abgenommen (LP-F1): Die acht Porträts aus Zahlenheim sind im Stil von PP-1 neu gezeichnet (`_v2`). Haar, Brille, Kleidung und Kennzeichen folgen den bisherigen Porträts, damit die Personen erkennbar bleiben. Die zwölf Porträts der Welten 2 bis 4 sind unverändert. Die Fassungen `_v1` bleiben als Quellen im Repository, werden aber nicht mehr ausgeliefert. Damit entfällt der Weg über einzelne ChatGPT-Bilder (IM-5), solange der Game Director nichts anderes entscheidet. | `scripts/portraet-platzhalter.mjs`, `src/ui/portraits.ts`, `seiten.ts` |
| LP-2 | Umsetzung, abgenommen (LP-F1): Jede Weltkarte der Startseite zeigt die Porträts ihrer Lehrkräfte (8, 12, 16, 20) und „x von y Lehrkräften gefunden“. Gefunden heißt wie im Abenteuerbuch: in dieser Welt angesprochen. Wer in mehreren Welten auftritt, wird je Welt einzeln gezählt. Der Stand folgt der Sitzung und einem geladenen Code. | `weltenauswahl.ts`, `styles.css` |
| LP-F1 | Game Director am 25.12.2026: „ich gebe alles frei. überwache den merge und deploye anschließend“. Die acht Porträts und die Startseite sind damit gestalterisch abgenommen, der Merge von #208 ist freigegeben. | #208 |

## Spielstandssicherung (22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| SV-A1 | Auftrag des Game Directors vom 22.12.2026: „Spielstandssicherung verbessern. Aktuell gilt ein Spielstand bereits beim Anzeigen des Codes als gesichert, selbst wenn dieser anschließend nicht kopiert wird.“ | – |
| SV-E1 | Umsetzung, **zur Abnahme**: Gesichert ist ein Stand erst nach gelungenem Kopieren, nach „Ich habe den Code notiert“ (für Heft und Foto, S-E4) oder nach dem Laden eines Codes. Vermerkt wird genau der Stand, zu dem der Code gehört. Ob ein kopierter Code auch eingefügt wird, kann das Spiel nicht prüfen; der Text fordert dazu auf. Speicherort und Datenflüsse bleiben unverändert (S-E3, N21). | `store.ts`, `hud.ts` |
| SV-E2 | Ändert sich der Fortschritt bei offenem Code (Figur ändern), wird der angezeigte Code sofort erneuert und gilt wieder als ungesichert. | `hud.ts` |
| SV-E3 | Der Dauertest läuft nur auf Anforderung und nicht in der CI, weil er Minuten bis Stunden dauert. Er ersetzt den Test auf einem echten iPad nicht. | `tests/e2e/dauer/`, `PRUEFLISTE_SPIELSTAND_IPAD.md` |
| AR-S01 | Behebung des Codex-Befunds S01 im Auftrag des Game Directors vom 22.12.2026 („Arbeite die Befunde ab“): Das Laden eines Codes beendet die laufende Spielinstanz und vergisst die Tutorial-Merker, also wie in einem neuen Tab. Position und angefangener Auftrag gehen dabei verloren, wie schon beim Weltwechsel. | `main.ts`, `SPIELSYSTEM.md` 4.3 |
| AR-S02 | Behebung des Codex-Befunds S02: Die Bestätigung zum Ersetzen ist an Code und Stand gebunden und verfällt beim Schließen von Formular oder Auswahl. | `weltenauswahl.ts` |

## Fachfreigabe Mathematik (FA-1, 22.12.2026, Game Director)
Vorbereitung und Ergebnis der fachlichen Freigabe; maßgeblich sind FF-F3 und FF-F4. Die Kürzel FA-E1 bis FA-E6 der Figurenauswahl (21.12.2026) sind davon unabhängig, deshalb hier „FF“.

| ID | Entscheidung | Folge |
|---|---|---|
| FF-A1 | Auftrag des Game Directors vom 22.12.2026: „Alle mathematischen Qualitätsbefunde Q01–Q18 abschließend fachlich abnehmen“, „Mathematische Schreibweisen korrigieren, beispielsweise 1x statt x“, „Sämtliche Aufgaben, Hinweise, Musterlösungen und geometrischen Abbildungen fachlich freigeben“. Umsetzung bereitet vor, der Game Director nimmt ab. | Prüfvorlagen, `scripts/fachfreigabe.mjs` |
| FF-E1 | Umsetzung, abgenommen mit FF-F4: einheitliche Schreibregeln für alle Welten. | `MATH_STYLE_GUIDE.md`, `schreibweise.ts`, `schreibweisen.test.ts` |
| FF-E2 | Umsetzung, abgenommen mit FF-F4: 142 von 646 Varianten zeigen geänderten Text oder eine geänderte Abbildung. Andere Zahlen oder Antworten bei gleichem Seed haben nur: M05-DAT-02 und M05-DAT-03 (Größenordnungen), M06-ALG-01 Schwimmbad, Kino und Fahrrad (Beträge), M06-ALG-03 `loesen-dezimal` (Koeffizient nie ±1), M06-PROP-01 `graph-auswahl` (fallender Graph als Ablenker), M06-GEO-05 `giebelwand-einheiten` (Giebel immer oben), M07-POT-02 `gleiche-basis-negativ-produkt` und `-quotient`, M09-KRE-02 `zusammengesetzte-figur` (realistische Laufbahn). Die Prüfsumme K07 und Fingerprints in `math-generators-alg-b.test.ts` sind deshalb neu gesetzt. | jeweiliger Generator |
| FF-F1 | Der Game Director hat am 22.12.2026 drei Fragen entschieden („1-3 Go“): (1) ganze Geldbeträge als „8 €“ statt „8,00 €“, überall; (2) Klassen 20 bis 32 Kinder, Schulen 300 bis 800, Vereine 40 bis 300 Mitglieder und 200 bis 1200 € auf Niveau 2 passen (Q13, Q14); (3) `term-zuordnung` bleibt ohne Grundmenge (Q07). | `geldText` in `groHelpers.ts`, `schreibweisen.test.ts` |
| FF-F2 | Merge von PR #139 vor der Abnahme von Q01–Q18: Go des Game Directors am 22.12.2026 („Wie du empfiehlst“, „Dan merge“). Das ist **keine** fachliche Abnahme. | PR #139 |
| FF-F3 | Der Game Director hat die Qualitätsbefunde Q01–Q18 am 22.12.2026 anhand der Vorlage `abnahme-q01-q18.pdf` fachlich abgenommen („Q01–Q18 passt“), bei Q15 wie dort beschrieben nur das Literzeichen. Den übrigen Bestand regelt FF-F4. | `REQUIREMENTS.md` Abschnitt 2 |
| FF-F4 | Der Game Director hat am 22.12.2026 den in den Vorlagen gezeigten Aufgabenbestand **fachlich freigegeben** („passt alles“, Antwort auf die Vorher/Nachher-Liste und die Vorlagen `freigabe-<welt>.pdf`): 97 Familien mit 646 Varianten samt Hinweisen, Musterlösungen und Abbildungen in allen vier Welten, dazu die Schreibregeln (FF-E1) und die geänderten Varianten (FF-E2). Die Vorlagen zeigen je Variante eine Aufgabe. **Nicht** umfasst: die 32 neuen Familien M05-GW und M06-GW (GK), Auftragstexte, Szenen, Vernetzungseinstufung, Räume und Spezialmissionen sowie der Status der einzelnen Kompetenzen in den Fachkatalogen. | `TASKS.md`, Fachkataloge |

## Rechtsseiten und Lizenzen (22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| RT-E1 | Das Spiel wird vom Game Director privat betrieben. | Impressum und Datenschutzhinweise nach DSGVO; für den Einsatz im Unterricht bleibt die Abstimmung nach KDG offen |
| RT-E2 | Der Name „Grand Math Auto“ bleibt. | keine Umbenennung |
| RT-E3 | Vergleiche mit einem anderen Spiel werden aus den beschreibenden Dokumenten entfernt. Dieses Register, wörtliche Aufträge und Herkunftsnachweise der Bilder bleiben unverändert. | `README.md`, `GDD.md`, `STYLE_GUIDE_ZAHLENHEIM.md`, `WORLD_ZAHLENHEIM.md`, `ASSET_PRODUCTION.md` |
| RT-1 | Umsetzung nach Go des Game Directors: Rechtsseiten, Lizenztexte und „Bank“ statt „Sparkasse“. Impressum und Datenschutz erscheinen erst mit vollständigen Angaben, damit keine Platzhalter veröffentlicht werden. Texte ohne rechtliche Prüfung. | `src/rechtliches/`, `scripts/viteRechtsseiten.ts`, `scripts/verify-prod-build.mjs` |
| RT-E4 | Die Rechtsseiten enthalten nur allgemeine Angaben und nichts über den Game Director („Nur allgemeine Sachen, nichts über mich“, 22.12.2026). **Ersetzt den Teil von RT-1 zu Impressum und Betreiberangaben.** | allgemeine Datenschutzseite sofort sichtbar, kein Impressum, Lizenzseite ohne Namen; rechtliche Zulässigkeit offen (`TASKS.md`) |

## Durchspielbarkeit und Meisterabzeichen (MB-1, 22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| MB-A1 | Auftrag des Game Directors vom 22.12.2026: „Sicherstellen, dass alle Missionen bis zum Meisterabzeichen vollständig durchspielbar sind“ und „Alle kritischen Fehler beseitigen und einen unabhängigen Abschlussreview durchführen“. | – |
| MB-1 | Umsetzung: Meisterabzeichen je Welt nach N41 und Gesamtauszeichnung nach N26. **Ersetzt den zweiten Teil von W34-E4** (Abzeichen nur für Zahlenheim). Keine zusätzlichen XP. | `src/progress/model.ts`, `src/ui/abenteuerbuch.ts` |
| MB-2 | **Annahme von Claude:** Auch im Reiter „Auszeichnungen“ erscheinen nur bekannte Welten (wie W-E8, N36); die Gesamtauszeichnung zeigt „x von 4“. | `src/ui/abenteuerbuch.ts` |

## Grundwissenskatalog vervollständigen (GK, 22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| GK-A1 | Auftrag des Game Directors vom 22.12.2026: „Alle 108 vorgesehenen Kompetenzen mit den tatsächlich vorhandenen Aufgaben abgleichen“, „Fehlende und nur teilweise abgedeckte Kompetenzen ergänzen“, „Noch fehlende Aufgabenformen umsetzen, insbesondere die Eingabe gemischter Zahlen“. Skizze GK-0 bis GK-6 vorgelegt, per Karte „Go für alle Pakete“. | `CURRICULUM.md` 3 |
| GK-E1 | Regeln aus der genehmigten Skizze: (a) Gemischte Zahl: Das Vorzeichen gilt für die ganze Zahl; ein wertgleicher unechter Bruch zählt nicht als Fehler, sondern führt zum Formhinweis. (b) Mehrere Felder: richtig nur, wenn alle Felder stimmen. (c) Schätzen: richtig ist jeder Wert in einem festgelegten Bereich, den die Musterlösung nennt. (d) Neue Aufgaben erscheinen erst nach Abnahme der Prüfvorlagen im Spiel. | `src/math/validation.ts`, `definitions.ts`, `stufenRecipes.ts` |
| GK-1 | Umsetzung, **zur Abnahme**: 32 Familien, 24 zunächst gesperrte Rezepte, Einstufung „vernetzend“ in `VERNETZUNG`. Abgenommen mit GK-F1. | `src/math/generators/grundwissen/`, `stufenRecipes.ts` |
| GK-2 | **Annahme von Claude**, umgesetzt mit GK-F1: Bei der Freischaltung kommen die Familien in die vorhandenen Aufträge s1 bis s3, damit es je Lehrkraft und Stufe bei einem Auftrag und einem Stern bleibt. | `definitions.ts`, `stufenRecipes.ts` |
| GK-F1 | Abnahme durch den Game Director am 22.12.2026 („Mergen“, danach „Fachlich abgenommen“) auf Grundlage der acht Prüfvorlagen (24 Rezepte). Die 32 Familien gehören jetzt zu den Aufträgen s1 bis s3; die getrennten Rezepte `-gw-s…` entfallen. Folge: In diesen Aufträgen mischen sich alte und neue Familien, ausgeglichen über die Pooleinträge. Die Auftragsbeschreibungen sind um einen Satz ergänzt (Formulierung von Claude nach den Dialogtexten der Prüfvorlagen). Den älteren Bestand regeln FF-F3 und FF-F4. | `CURRICULUM.md` 3, `MISSIONEN_ZAHLENHEIM.md` 6.3 |

## Codex-Abschlussreview: Tests und Statusangaben (CR, 22.12.2026)
Auftrag des Game Directors vom 22.12.2026: „Arbeite die Befunde ab“ (Review auf `d0a83bf`). Hier nur T01 und D01 bis D03; keine fachliche Freigabe.

| ID | Umsetzung | Ort |
|---|---|---|
| CR-1 | T01: Bytegleichheit gilt für die Referenzversion ImageMagick 6.9.12-98 und bleibt in der CI Pflicht. Der Pixelvergleich wird getrennt berichtet und gilt für jede 6er-Version. Der Bestand bleibt unverändert, weil er auf dem Zielrunner bytegleich ist. | `regression.mjs`, `assets-serie.test.ts`, `ASSET_PRODUCTION.md` 12.6 |
| CR-2 | D01: Der Freigabestand steht an einer Stelle, getrennt nach Aufgabenfamilie, Kompetenz und Auftrag (FF-F4, GK-F1, M-F4, W2-E8, W34-E1). | `README.md` „Prüfstand“ |
| CR-3 | D02: Aussagegrenzen der Durchspieltests benannt; ein kurzer Durchlauf läuft zusätzlich über die Oberfläche. | `TESTING.md`, `spielsystem-durchlauf.spec.ts` |
| CR-4 | D03: Die Overlay-Schleifen prüfen alle Familien der Registry. Folge: 312 zusätzliche Tests je Browserprojekt. | `tests/e2e/overlay/` |

## Mathematikbefunde des Abschlussreviews (CR, 22.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| CR-M1 | Auftrag des Game Directors vom 22.12.2026, die Befunde des unabhängigen Codex-Reviews abzuarbeiten; offene Detailfragen entscheidet Claude („Du triffst alle offenen Entscheidungen“). Das ist **keine** fachliche Abnahme der geänderten Aufgaben. | `codex-review-mathe.test.ts`, `TASKS.md` |
| CR-M2 | **Von Claude entschieden:** Im Schrägbild auf Karopapier wird die Länge der Tiefenkante halbiert und auf der Kästchendiagonalen abgetragen, wie in der Zeichnung der Grundlegenden Inhalte 5, S. 12 (Zirkel). Die hinteren Eckpunkte liegen deshalb nicht auf Gitterpunkten. Das passt zu T81. | `M05-GW-08` |
| CR-M3 | **Von Claude entschieden:** Zahlfelder nehmen weiterhin keine Brüche an, nennen die Schreibweise aber vorab. Grund: Aufgaben wie „als Dezimalzahl schreiben“ wären sonst durch Abschreiben des Bruchs lösbar, und das Tastenfeld hat dort keine Bruchtaste. | `overlay.ts`, `validation.ts` |
| CR-F1 | Der Game Director hat die geänderten Aufgaben zu M01 bis M05 am 22.12.2026 anhand der Vorher/Nachher-Übersicht **fachlich abgenommen** („passt“): `M05-GW-08` (Schrägbilder), `M06-GW-08` `kleinste-zahl`, `M06-GW-17` `grundmenge-waehlen` und den Eingabehinweis an Zahlfeldern. Der Status anderer Kompetenzen ändert sich nicht. | `CURRICULUM.md`, Projektordner `review/` |

## Stabilität und Vorbereitung der Version 1.0 (ST, 23.12.2026)
Auftrag des Game Directors vom 23.12.2026: „Bereite alles vor, dass man das Spiel als Version 1.0 veröffentlichen kann.“ Hier die Punkte 5 bis 7 des Codex-Reviews (iPad-Stabilität, Spielstände, technische Fehler) und die technische Release-Vorbereitung.

| ID | Umsetzung | Ort |
|---|---|---|
| ST-1 | Phaser zeichnet `Graphics` und Container auch außerhalb des Bildausschnitts. `nurImAusschnitt` überspringt sie über `willRender`; `visible` bleibt unberührt, damit Spiellogik und Tests es weiter auswerten können. Canvas-Rückseiten von Texturen werden nach dem Hochladen freigegeben; nach einem Verlust der Grafikausgabe zeichnet der Chunk-Renderer sie neu. | `src/scenes/sichtpruefung.ts`, `canvasTextur.ts`, `chunkRenderer.ts` |
| ST-2 | **Annahme von Claude:** Der Hinweis erscheint erst, wenn zwei Prüfungen im Abstand von 2 s kein neues Bild sehen, und nie bei verdeckter Seite. | `src/ui/stillstand.ts` |
| ST-3 | Eine fehlgeschlagene Tab-Sicherung wird gemeldet statt verschwiegen. S-E3 bleibt: keine dauerhafte Ablage im Browser. | `src/progress/sitzung.ts`, `hud.ts` |
| ST-4 | Seitenlängen eines Vielecks stehen außen, sofern außen eindeutig ist. Höhen und Mittellinien behalten ihre bisherige Platzwahl. | `svgZusatz.ts` |
| ST-5 | **Annahme von Claude:** Bis zur Freigabe heißt der Stand `1.0.0-rc.1`, damit iPad-Protokolle einen eindeutigen Stand nennen und keine ungeprüfte Fassung „1.0.0“ heißt. Die Umstellung auf `1.0.0` ist der letzte Schritt der Release-Checkliste. | `package.json`, `src/rechtliches/links.ts`, `RELEASE_CHECKLISTE.md` |
| ST-6 | Nachprüfung der Korrekturen #145 bis #149 durch eine Claude-Sitzung, die nicht Autor war (**nicht unabhängig** im Sinne von M-E9): Runden auf Zehntel in 1494 Aufgaben durch Ausprobieren aller Zahlen bestätigt; Schrägbild und Grundmenge an Beispielen gelesen; 2776 Abbildungen im Browser auf überlappende oder abgeschnittene Texte vermessen, ein weiterer Fall gefunden (ST-4); Spielstandstests zu S01 und S02 bestanden. | – |

## Sternregel und Freischaltungen (SR, 23.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| SR-E1 | Entscheidungskarte „Welche Regel soll künftig für einen Stern gelten?“: **„Hilfen zählen, ein Patzer frei“** (Empfehlung). Eine Aufgabe zählt für den Stern, wenn sie ohne Musterlösung und mit höchstens einem Fehlversuch gelöst ist; Hinweise und Formkorrekturen sind erlaubt; bei Auswahlaufgaben zählt nur die erste Antwort. Nötig sind 2 von 3, 4 von 5 bzw. 8 von 10. **Ändert N67, D26 (Sternwertung) und M-E3.** XP (S-E1) bleiben unverändert. | `balancing.ts`, `evaluation.ts`, Ergebnisübersicht, GDD 7.3/7.4 |
| SR-E2 | Entscheidungskarte „Sollen die Belohnungsspiele je einen Rang früher freigeschaltet werden?“: **„Ja, einen Rang früher“** (Empfehlung). Ortsrunde ab 400, Parkrunde und Parcours ab 1 000, Feldwegrunde ab 2 200 XP. **Ändert die Grenzen aus BS-E1**, Ränge und XP bleiben. | `belohnung.ts`, `BELOHNUNGSSPIELE.md` 2 |
| SR-F1 | Der Game Director hat am 23.12.2026 die Texte der Ergebnisübersicht und Mias Tipp zur neuen Sternregel abgenommen („Alles abgenommen, merge bei grüner CI“). | PR #150 |

## Bedienung, Einführung und Barrierearmut (BA, 23.12.2026)
Auftrag des Game Directors vom 23.12.2026: Version 1.0 vorbereiten und den Codex-Review abarbeiten; hier die Punkte 12, 13 und 18. Die Umsetzung stammt von Claude und ist **noch nicht abgenommen**.

| ID | Umsetzung | Ort |
|---|---|---|
| BA-1 | Hauptaktionen müssen ohne Scrollen sichtbar sein, Maßstab 1080 × 700 (iPad quer mit Safari-Leisten). Dialogaktionen haften unten, Menü mit den Schaltflächen zuerst. | `hud.ts`, `styles.css` |
| BA-2 | Systemschrift mindestens 14 px, Trefferflächen mindestens 44 px auf dem iPad. Karten: `roofDark` mit Kontur statt `roof`, weil sich Dach und Wiese in der Helligkeit kaum unterschieden (Kontrast 1,1 : 1). | `hud-modern.css`, `spielsystem.css`, `minimap.ts`, `entdeckerkarte.ts` |
| BA-3 | Fehlermeldungen sagen, was zu tun ist, und sind nicht nur am Text oder an der Farbe erkennbar. Die Meldung zur Codelänge nennt nicht mehr die zulässigen Längen, sondern die gezählten Zeichen. | `code.ts`, `weltenauswahl.ts`, `overlay.ts` |
| BA-4 | Anzeigedauer nach Textlänge, 3 bis 8 Sekunden. | `einblendungen.ts` |
| BA-5 | „Bewegung reduzieren“ gilt auch für das HUD. | `hud-modern.css` |
| BA-6 | Geänderte und neue Sätze von Mia, abgenommen mit BA-F1; sonst bleibt TU-F1 bestehen. | `texte.ts`, `PRUEFVORLAGE_TUTORIAL.md` |
| BA-7 | In der Einführung wird nur hervorgehoben, wohin Mia führt; die Sprechblase verdeckt weder Einblendungen noch Menü- und Buchknopf. | `src/ui/tutorial.ts`, `tutorial.css`, `tests/e2e/touch/barrierearmut.spec.ts` |
| BA-8 | Verdeckter Inhalt im Aufgabenfenster wird mit „Mehr anzeigen ▼“ angezeigt; Abbildungen werden nicht verkleinert, damit ihre Beschriftung lesbar bleibt (geändert durch KW-4-3: Verkleinern bis 14 px Schrift erlaubt). | `overlay.ts`, `overlay.css`, `tests/e2e/overlay/mehr-anzeigen.spec.ts` |
| BA-F1 | Mias geänderte Sätze am 23.12.2026 vom Game Director abgenommen („Alles abgenommen, merge bei grüner CI“). Der Test auf einem echten iPad steht aus. | `PRUEFVORLAGE_TUTORIAL.md` |

## Lehrplanabgleich und Begründungsaufgaben (LA, 23.12.2026, Game Director)
Auftrag des Game Directors vom 23.12.2026: Codex-Review für Version 1.0 abarbeiten, hier die Punkte 1 bis 4. Die fachliche Abnahme steht in LA-F1.

| ID | Entscheidung | Folge |
|---|---|---|
| LA-1 | Umsetzung: Grundlegende Inhalte und Fachlehrpläne 7 bis 9 beider Gruppen visuell abgeglichen. **Empfehlung:** EZ9-02 (Ähnlichkeit) nicht aufnehmen, weil sie nur in Gruppe I steht (N23). | `CURRICULUM_SOURCES.md` letzter Abschnitt |
| LA-2 | Umsetzung von AF19 (c): Bausteine in die Lücken einer Begründung setzen (`gaps`), fünf Familien für die Jahrgangsstufen 6 bis 9. Abgenommen (LA-F1). | `src/math/generators/begruenden/`, `MATH_VALIDATION.md` |
| LA-3 | Umsetzung: drei Familien für Teilaspekte des Grundwissens 7 bis 9, die der Abgleich als nicht geübt gezeigt hat. Abgenommen (LA-F1). | `src/math/generators/ergaenzungen.ts` |
| LA-4 | **Von Claude geändert, abgenommen (LA-F1):** In `M07-ALG-02` `zahlenraetsel` heißt es „zur Zahl selbst“ statt „zum Einfachen der Zahl“. Zahlen und Lösung sind gleich. | `src/math/generators/termstadt/terme.ts` |
| LA-5 | **Von Claude geändert, abgenommen (LA-F1):** Durchsicht der 56 Spezialmissionen; alle Rechnungen in den Geschichten stimmen. Angepasst sind drei Sätze (Frage beim Gerücht, zweimal die Klammer im vorgelesenen Term) und die Schreibweise vierstelliger Zahlen nach E-03e. | `src/missions/spezialTermstadt.ts`, `spezialWelten.ts` |
| LA-6 | Umsetzung: Fachsprache, Verfahren und Zeichen der Jahrgangsstufen 7 bis 9 stichprobenartig mit den Schulbüchern (Westermann, I und II/III) verglichen, keine inhaltliche Abweichung. In `M07-BEG-01` heißt der Außenwinkel jetzt γ′. **Empfehlung:** Vorsilben Exa bis Atto (GW7-07) und y = mx + t als gegebene Darstellung (GW8-22) beibehalten. | `CURRICULUM_SOURCES.md` letzter Abschnitt |

## Durchspielprüfung und ortsbezogene Aufgaben (DP, OA, 23.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| DP-A1 | Auftrag des Game Directors vom 23.12.2026: Codex-Review für Version 1.0 abarbeiten, hier Punkt 11 (alle Welten durchspielen), 14 (Spezialmissionen) und 16 (Gebäude und Nebenfiguren). Das ist **keine** Abnahme der Texte. | `TASKS.md` |
| OA-E1 | **Von Claude entschieden (vorläufig):** Die 62 Aufträge der Welten 2 bis 4 ohne Szene werden wie in NS-1 und NS-2 eingekleidet. Sie bleiben angeboten, weil sie es schon waren (wie NS-E3); die neuen Sachtexte sind nicht fachlich freigegeben. | `katalogWelten.ts`, `PRUEFVORLAGE_ORTSAUFGABEN.md` |
| OA-E2 | **Von Claude entschieden (vorläufig):** `M06-PROP-01` entfällt an vier Orten (Grund wie NS-E2): Alte Weinpresse jetzt `M05-GRO-02`, Förderturm, Tropfsteinhöhle und Bootsverleih jetzt `M05-GRO-03`. | `orteWelten.ts` |

## Welten 2 bis 4 immersiver (IM, 23.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| IM-A1 | Auftrag des Game Directors vom 23.12.2026: „Baue die Welten 2, 3 und 4 noch immersiver.“ Skizze mit fünf Paketen vorgelegt, per Karte „Go für alle fünf Pakete“: IM-1 bewegte Wahrzeichen, IM-2 Termstadt (Fähre, Hafen, Badesee), IM-3 Achsenburg und Wurzelburg beleben, IM-4 je Welt sechs Begebenheiten ohne Mathematik (20 XP), IM-5 endgültige Porträts. | `LEBENDIGE_WELT.md` 13 |
| IM-1 | Umsetzung, **zur Abnahme**: Wahrzeichen bewegen sich als reine Darstellung über den vorhandenen Gebäuden. **Von Claude entschieden:** Das Riesenrad steht aufrecht auf seinem Podest, statt wie bisher als rundes Dach von oben zu erscheinen. | `src/leben/wahrzeichen.ts`, `src/scenes/leben/wahrzeichenView.ts` |
| IM-2 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Die Fähre liegt zwischen Ostbrücke und Hafen (x = 5312). Mitfahren wie bei der Standseilbahn: Einstieg durch Draufgehen, keine Steuerung, keine Schnellreise, keine XP. Sie wartet acht Sekunden und kommt früher, wenn am anderen Ufer jemand steht. Boote sind reine Darstellung und warten vor der fahrenden Fähre. | `src/leben/fluss.ts`, `src/scenes/leben/flussView.ts` |
| IM-3 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Personen auf Festplätzen und in den Weinbergen folgen denselben Bewegungsregeln wie die Tiere und zählen nicht zum Fußgängerbudget. Sie sind nicht ansprechbar. Für 44 namenlose Wohn- und Lagerhäuser ohne Innenraum entstehen begehbare Gärten und Höfe. | `src/leben/stimmung.ts`, `src/scenes/leben/stimmungView.ts`, `src/world/maps/stadtbau.ts` |
| IM-4 | Umsetzung, Texte abgenommen (IM-F1) (`PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md`). **Von Claude entschieden:** 20 XP je Begebenheit wie in Zahlenheim (zusammen 360 XP); die erledigten Begebenheiten stehen als 18-Bit-Block in Codeversion 5, angekündigt durch das bisher reservierte Inhaltsbit 89, ohne neue Codeversion; eine erledigte Begebenheit gilt als begonnene Welt; das Abenteuerbuch zählt nur die Begebenheiten sichtbarer Welten. | `LEBENDIGE_WELT.md` 13.4, `SPIELSYSTEM.md` 4.2 |
| IM-6 | Abschluss nach dem Merge: Die Ansichten aus IM-1 bis IM-4 nutzen `nurImAusschnitt` und `canvasTextur` (ST-1); Boote, Badezone und Marken der Begebenheiten werden nur im Bildausschnitt gezeichnet, die Lampen der Lichterketten sind Bilder statt Vektorkreise. | `src/scenes/leben/`, `LEBENDIGE_WELT.md` 13 |
| IM-F1 | Der Game Director hat am 23.12.2026 mit „Alles abgenommen, merge bei grüner CI“ die Texte und fiktiven Namen der 18 Begebenheiten in `PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md` abgenommen. | Prüfvorlage |
| IM-5 | Porträts nach dem Weg O-E2: Prompts aus dem Repository, Bilderzeugung durch den Game Director, Nachbearbeitung per Skript, Abnahme je Porträt. Bis dahin bleiben die Platzhalter (PP-1), für Version 1.0 freigegeben (PP-F1). | `docs/portraets/im5-portraet-prompts.md` |
| LA-F1 | Abnahme durch den Game Director am 23.12.2026 („Alles abgenommen, merge bei grüner CI“) auf Grundlage der sechs Vorlagen im Projektordner `mathe-1-0/`: die acht neuen Familien (LA-2, LA-3), die übrigen 84 Kompetenzen der Jahrgangsstufen 5 und 6 und alle 115 der Jahrgangsstufen 7 bis 9, Auftragstexte, Vernetzungseinstufung, Personenaufträge und Spezialmissionen aller vier Welten samt LA-4 und LA-5. Die Empfehlungen gelten: Vorsilben Exa bis Atto bleiben (GW7-07), y = mx + t bleibt in Achsenburg gegebene Darstellung (GW8-22), EZ9-02 wird nicht aufgenommen. **Nicht** umfasst: Räume, Orte, Karten, Begrüßungen, Porträts, iPad-Prüfung. Umsetzung: Die acht Familien stehen in den Aufträgen; ab Jahrgangsstufe 7 erhält jede Lehrkraft nur die Varianten ihres Fachgebiets, auf Stufe 3 als nicht vernetzend (Zuordnung von Claude). | `src/missions/zusatzAufgaben.ts`, `CURRICULUM*.md`, `README.md` |
| OA-F1 | Der Game Director hat die 62 Ortsaufgaben samt der vier getauschten Familien am 23.12.2026 anhand der Prüfvorlage **abgenommen** („Alles abgenommen, merge bei grüner CI“). Der Status der Kompetenzen in `CURRICULUM.md` ändert sich dadurch nicht. | `PRUEFVORLAGE_ORTSAUFGABEN.md`, `TASKS.md` |
| DP-E1 | **Von Claude vorgeschlagen, vom Game Director am 23.12.2026 abgenommen** („ja“): Herr Zins in Achsenburg bekommt die Geschichte „Die geschenkte Kiste“ (fünf Kisten zum Preis von vier sind 20 Prozent Ersparnis, nicht 25). Grund: „Rauf und runter“ doppelte die Pointe von „Zwanzig rauf, zwanzig runter“ (Herr Komma, Termstadt). | `spezialWelten.ts`, `PRUEFVORLAGE_WELTEN34.md` |

## Termstadt spürbar beleben (TB, 24.12.2026, Game Director)
| Nr. | Entscheidung | Fundstelle |
|---|---|---|
| TB-A1 | Auftrag des Game Directors vom 24.12.2026, die Welten je Stadtabschnitt lebhafter zu machen, bei gleich flüssigem Spiel. Skizze für Termstadt mit „Go“ freigegeben: TB-1 x-Platz und Altstadt, TB-2 Volksfest im Ostteil des Auwaldparks, TB-3 Bahnhofsviertel, TB-4 Badesee und Stadion, TB-5 Neubausiedlung, TB-6 Hafen und Burgberg. Reine Kulisse ohne neue Aufgaben. | `LEBENDIGE_WELT.md` 16 |
| TB-1 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** vier Blumenkübel und drei Bänke auf dem x-Platz weichen Marktständen und Cafétischen; Personen mit festem Platz sind nicht ansprechbar. | `src/leben/kulissenTermstadt.ts`, `src/scenes/leben/kulissenView.ts` |
| TB-2 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Fahrgeschäfte sind nicht betretbar; auf dem Festgelände entfallen die Parkbäume, zwei Bänke rücken in den Westteil. | `src/leben/kulissenTermstadt.ts`, `src/leben/wahrzeichen.ts` |
| TB-3 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Taxis sind Kulisse und nicht fahrbar; der Bahnhofsgarten wird mitgestaltet. | `src/leben/kulissenTermstadt.ts` |
| TB-4 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Publikum steht südlich außerhalb des Zauns, damit das Fußballspiel frei bleibt; das Volleyballfeld liegt östlich des Sees. | `src/leben/kulissenTermstadt.ts` |
| TB-5 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Der Bagger ist Kulisse und nicht fahrbar; Kinder sind verkleinerte Figuren. | `src/leben/kulissenTermstadt.ts` |
| TB-6 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Gabelstapler und Lastwagen sind Kulisse, stehen fest und sind nicht fahrbar; das Ritterlager kommt ohne Waffen aus. | `src/leben/kulissenTermstadt.ts` |
| TB-7 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** gilt für alle Welten; am Aussehen ändert sich nichts. | `src/leben/kulissenTermstadt.ts` |

## iPad-Test der Vorabfassung (24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| IP-F1 | Der Game Director hat die Vorabfassung `1.0.0-rc.1` auf dem iPad getestet: „iPad Tests waren gut“ (24.12.2026). Damit gelten die offenen iPad-Prüfpunkte aus `RELEASE_CHECKLISTE.md` Abschnitt 3 und `TASKS.md` als erledigt. Die Rückmeldung ist pauschal; Einzelbefunde, Gerät, iPadOS-Version und Messwerte sind nicht festgehalten. Gestalterische Abnahmen, Praxistest mit Klassen sowie Datenschutz und Recht bleiben offen. | `RELEASE_CHECKLISTE.md`, `TASKS.md` |

## Wurzelburg je Stadtabschnitt beleben (24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| WL-A0 | Auftrag des Game Directors vom 24.12.2026: Jede Spielwelt Abschnitt für Abschnitt ansehen und lebhafter machen, Jahrmarkt mit Fahrgeschäften, belebte Plätze; bei den Welten 2 bis 4 darf mehr geändert werden, Laden und Bildrate bleiben flüssig, lieber kleine Merges. Hier: Welt 4 in den Paketen WL-1 bis WL-6. | `LEBENDIGE_WELT.md` 14 |
| WL-A1 | Technik, **von Claude gewählt**: Ruhende Kulissen werden in die Kartenkacheln gemalt, bewegte Szenen bei der ersten Sichtbarkeit gebaut. Keine Bilddateien. Mathematik, Aufträge und Wege bleiben unverändert. | `src/scenes/chunks/kulissen/`, `src/scenes/leben/wurzelburg/` |

## Anforderungsniveau Wurzelburg (NW-1, 24.12.2026)
Auftrag des Game Directors vom 24.12.2026: prüfen, ob die Aufgaben in Welt 2, 3 und 4 dem Niveau der Altersstufe entsprechen. Hier Welt 4 (Zielgruppe Jahrgangsstufe 10, Grundwissen 5 bis 9). Fachlich abgenommen am 24.12.2026 (NG-F1).

| ID | Entscheidung | Folge |
|---|---|---|
| NW-A1 | Befund: Die Familien `M09` passen inhaltlich zu Jahrgangsstufe 9 und zum gemeinsamen Stoff beider Wahlpflichtfächergruppen (N23, WK-E1). Zu leicht waren die 44 Aufträge der Personen und die acht Rätselorte (nur Familien der Jahrgangsstufen 5 und 6, Niveau 1) sowie Anteile in den Aufträgen von sechs Lehrkräften. | `PRUEFVORLAGE_ORTSAUFGABEN.md` |
| NW-E1 | **Von Claude entschieden (vorläufig):** Personen und Rätselorte in Wurzelburg stellen nur Aufgaben der Jahrgangsstufen 7 bis 9, mindestens eine Familie je Ort aus 8 oder 9. Das ändert die in OA-F1 abgenommenen Texte für Welt 4; neun Auftragstitel und elf Begrüßungen sind an das neue Thema angepasst. | `orteWelten.ts`, `koennenWelten.ts`, `katalogWurzelburg.ts`, `src/progress/orteWelten.ts` |
| NW-E2 | **Von Claude entschieden (vorläufig):** Die Aufträge und Spezialmissionen von Frau Bruchmann, Frau Maß, Frau Zirkel, Herrn Zins, Frau Kehrwert und Frau Raute enthalten statt der Familien aus 5 und 6 solche aus 7. Die Geschichten bleiben, zwei Schritte sind sprachlich angepasst. | `welten34Recipes.ts`, `spezialWelten.ts` |
| NW-E3 | **Von Claude entschieden (vorläufig):** Quadratzahlen bleiben ohne Taschenrechner im bekannten Bereich: pythagoreische Tripel ohne 26, 29 und 34, Raumdiagonalen bis 20 cm. Das setzt W34-E3 um. | `bau.ts`, `m09Geometrie.ts` |
| NW-E4 | **Von Claude entschieden (vorläufig):** Zu einfache oder unrealistische Varianten geändert (`leiter` mit glaubhaften Längen, `radius-gesucht` nur noch aus dem Flächeninhalt) und sechs Varianten ergänzt, darunter Hypotenuse als Wurzelterm, Winkel aus einem Seitenverhältnis und Tarifvergleich mit linearen Funktionen. Vernetzend eingestuft sind `raute-diagonalen`, `flaeche-aus-umfang` und `tarife-vergleichen`. | `CURRICULUM_WURZELBURG.md` 8, `stufenRecipes.ts` |

## Zahlenheim behutsam weiter belebt (ZB, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| ZB-A1 | Auftrag des Game Directors vom 24.12.2026: jede Welt Abschnitt für Abschnitt ansehen, Markt- und Stadtplätze immersiver, dabei flüssig wie bisher. „Die Welt 1 passt im Großen und Ganzen schon, da wirklich nur sehr klein, sehr wohl dosiert vorgehen.“ Kleine PRs je Abschnitt. | `LEBENDIGE_WELT.md` 15 |
| ZB-1 | Umsetzung Altstadt, **zur Abnahme**. **Von Claude entschieden:** Marktwaren, sprudelnder Brunnen, Wimpelketten, zwei Schirme der Eisdiele und ein Maibaum auf dem Kirchplatz; keine zusätzlichen Personen (W-E1), keine neue Kollision. | `src/leben/akzente.ts`, `src/scenes/leben/akzenteView.ts` |
| ZB-2 | Umsetzung Freizeit und Schulviertel, **zur Abnahme**. **Von Claude entschieden:** Stadtparkteich und Sprungturm standen im Abenteuerbuch, waren in der Welt aber nicht vorhanden; beide sind ergänzt. Der Teich ersetzt drei Bäume und ist fest. Hüpfkästchen auf dem Schulhof, zwei Schirme im Freibad. | `src/world/maps/zahlenheim/plaetze.ts`, `src/leben/akzente.ts` |
| ZB-3 | Umsetzung Gewerbegebiet und grüner Ortsrand, **zur Abnahme**. **Von Claude entschieden:** Grenzstein (Aufschrift „17 89“, frei erfunden) und Frosch nach den vorhandenen Texten des Abenteuerbuchs, dazu Fernrohr, Schilf, Hühner, Strohballen und Einkaufswagen. Die Hühner sind nicht ansprechbar. | `src/leben/akzente.ts`, `src/scenes/leben/akzenteView.ts` |

## Weitere Geschichten (GE-1, 24.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| GE-A1 | Auftrag des Game Directors vom 24.12.2026: „Füge außerdem noch mehr solche Geschichten wie die geschenkte Kiste in den Spielwelten ein.“ Zahlenheim „nur sehr klein, sehr wohl dosiert“, kleine Merges. | Ein PR je Welt |
| GE-E1 | **Von Claude entschieden, zur Abnahme:** Die Geschichten ersetzen nichts, sondern kommen dazu: höchstens eine weitere je Lehrkraft, frei nach deren Spezialmission, einmalig 50 XP. Sie zählen nicht für das Meisterabzeichen, damit erreichte Abzeichen gültig bleiben. Umfang: 2 in Zahlenheim, je 4 in den Welten 2 bis 4. | `src/missions/geschichten.ts`, `SPIELSYSTEM.md` 7.10 |
| GE-E2 | **Von Claude entschieden, zur Abnahme:** Speicherung in Codeversion 5 über das bisher reservierte Inhaltsbit 90 mit 20 Bit (je Welt fünf feste Plätze), ohne neue Codeversion. Alte Codes bleiben ladbar. Einen Code mit Geschichten kann eine ältere Fassung des Spiels nicht laden. | `src/progress/code.ts`, `SPIELSYSTEM.md` 4.2 |
| GE-E3 | Aufgaben nur aus den Familien der Stufe 1 der jeweiligen Lehrkraft, keine neuen Generatoren. Die Texte sind vor der Abnahme im Code angeboten (wie W2-E10); wirksam wird das erst mit dem Merge-Go. Nichts ist fachlich freigegeben. | `PRUEFVORLAGE_GESCHICHTEN.md` |
| GE-F1 | Game Director am 24.12.2026: „Entscheide alles Merge alles in einer sinnvollen Reihenfolge und Deploye“. Merge-Go für alle vier Pakete; GE-E1 bis GE-E3 gelten damit wie umgesetzt. Das war keine fachliche Freigabe; die Aufgaben sind mit NG-F1 abgenommen. | `PRUEFVORLAGE_GESCHICHTEN.md` |
| GE-F2 | Game Director am 24.12.2026 zur Prüfvorlage der 14 Geschichten: „passt“. Texte, Dialogzahlen und Aufgaben der Geschichten sind damit fachlich abgenommen, ebenso GE-E1 bis GE-E3. Die in NG-F1 noch offenen Erzähltexte der Geschichten sind damit erledigt. | `PRUEFVORLAGE_GESCHICHTEN.md` |

## Anforderungsniveau Achsenburg (NA, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| NA-A1 | Auftrag des Game Directors vom 24.12.2026: prüfen, „ob die Aufgaben in Welt 2, 3 und 4 auch wirklich dem Niveau der Altersstufe der Kinder entspricht“. Hier Achsenburg; Termstadt und Wurzelburg laufen getrennt. | `TASKS.md` |
| NA-E1 | **Von Claude entschieden (vorläufig):** Maßstab sind die Beispiele der „Grundlegenden Inhalte 8“ (II/III) für die Zielgruppe Jgst. 9 mit Grundwissen 5 bis 8. Niveau 1 ist eine Grundaufgabe der Jgst. 8 mit mindestens einem echten Rechenschritt, Niveau 2 und 3 erreichen die Beispiele. Umfang (N23, WK-E1) und Lösbarkeit ohne Taschenrechner bleiben. | `CURRICULUM_ACHSENBURG.md` |
| NA-E2 | **Von Claude entschieden (vorläufig):** In Lehrkraft-Aufträgen und Spezialmissionen entfallen Familien der Jgst. 5 und 6. Ersatz: Ziffer `M07-POT-02`, Bruchmann `M07-ALG-04`, Komma `M07-PRO-01`, Winkel und Raute `M07-WIN-02`, Zufall `M08-HFK-01`, Zirkel `M07-ORT-02`, Kehrwert `M07-IND-01`, Gerade `M08-FKT-01`; ersatzlos bei Pfeil und Zins; Maß zusätzlich `M07-DET-01`. Bewusst behalten: `M06-GEO-02` bis `M06-GEO-04` (Maß) und `M06-GEO-06` (Kubik) als Grundlage für Vierecke und Schrägbilder. | `welten34Recipes.ts`, `spezialWelten.ts` |
| NA-E3 | **Von Claude geändert, abgenommen (NG-F1):** Terme und Gleichungen. `POT-01` klammer-mal-potenz, exponent-gesucht, fehlender-faktor, neu negativer-exponent; `ALG-01` plusklammer, minusklammer, zwei-variablen, klammer-in-klammer, vereinfachen-und-einsetzen; `GLE-01` produkt-von-summen, grundmenge, mit-binomischer-formel, sonderfall; `BIN-01` ausmultiplizieren, summen-multiplizieren, variable-ausklammern, koeffizient-gesucht; `BIN-02` faktorisieren, neu hohe-potenzen; `EXT-01` extremwert-ablesen, art-des-extremwerts, ergaenzung-mit-faktor, groesste-flaeche; `BRG-01` definitionsmenge, einfache-bruchgleichung, definitionsmenge-zwei-nenner, zwei-nenner. | `m08Algebra.ts` |
| NA-E4 | **Von Claude geändert, abgenommen (NG-F1):** Funktionen und Daten. `FKT-01` funktionswert, x-gesucht, wertemenge, vorschrift-zur-tabelle, indirekte-zuordnung; `GER-01` orthogonal; `DAT-01` tafel-ergaenzen (vorher tafel-ein-schritt), tafel-anteil (vorher tafel-zwei-schritte), baum-mit-haeufigkeiten mit gezeichnetem Baumdiagramm, gewinnchance; `HFK-01` relativ-als-bruch, relativ-in-prozent, absolut-aus-prozent, zwei-serien. Baumdiagramme mit langen Beschriftungen haben breitere Spalten. | `m08Funktionen.ts`, `svgZusatz.ts` |
| NA-E5 | **Von Claude geändert, abgenommen (NG-F1):** Geometrie. `DRE-02` dritter-winkel-zuerst; `VIE-01` teildreiecke, winkel-trapez, seite-aus-umfang; `RAU-01` pyramide-hoehe, verzerrungsmassstab. | `m08Geometrie.ts` |
| NA-M1 | Merge-Auftrag des Game Directors vom 24.12.2026 („Entscheide alles Merge alles in einer sinnvollen Reihenfolge und Deploye“) für NA-1 und NA-E6. Die fachliche Abnahme folgte getrennt (NG-F1). | `TASKS.md` |
| NA-E6 | **Von Claude geändert, abgenommen (NG-F1):** Die 40 Personen in Gebäuden stellen je eine Familie der Jgst. 5/6 (mit bisheriger Einkleidung) und eine der Jgst. 7/8, auf Niveau 1. 14 Auftragstitel sind angepasst. Die sechs Rätselorte enthalten je eine Aufgabe der Jgst. 7/8. | `katalogAchsenburg.ts`, `koennenWelten.ts`, `orteWelten.ts`, `PRUEFVORLAGE_ORTSAUFGABEN.md` |

## Anforderungsniveau Termstadt (AT, 24.12.2026)
Auftrag des Game Directors vom 24.12.2026: prüfen, ob die Aufgaben der Welten 2 bis 4 dem Niveau der Altersstufe entsprechen. Umsetzung für Termstadt durch Claude nach Prüfung aller 24 Familien `M07-…` gegen die Fachlehrpläne 7 (I und II/III) und die Grundlegenden Inhalte 7 (abgerufen am 24.12.2026). Fachlich abgenommen am 24.12.2026 (NG-F1).

| ID | Umsetzung | Ort |
|---|---|---|
| AT-E1 | Fehlende Grundform ergänzt: Gleichungen, bei denen beide Seiten zuerst zusammengefasst werden (Fachlehrplan 7 LB 4 II/III bzw. LB 6 I; GI 7 II/III S. 13, Beispiel 5x + 6 − 7x = −9 + 3 · 4). Neue Variante `gleichung-zusammenfassen` in `M07-ALG-02` Niveau 2. | `termstadt/terme.ts` |
| AT-E2 | Rechenschritt statt Ablesen (wie AN-E5): Punkt verschieben mit negativen Koordinaten; Umfang oder Flächeninhalt des Bildrechtecks (`bildrechteck` ersetzt `bildstrecke`); Winkelhalbierendenpaar in zwei Schritten oder über w₁ ⊥ w₂; Umkreis und Inkreis über ein Teildreieck; Koeffizient nur mit ±1 oder negativer Zahl, dazu `gleichartig-erkennen`; bei der indirekten Proportionalität steht die Antwort nicht mehr im Text. | `termstadt/vektoren.ts`, `ortslinien.ts`, `terme.ts`, `zuordnungen.ts`, `ergaenzungen.ts` |
| AT-E3 | Ohne Taschenrechner (E-07): Kapital aus dem Endbetrag nur mit ganzen Prozentsätzen. | `termstadt/zuordnungen.ts` |
| AT-E4 | Kontexte (wie AN-E6): „Jugendliche“ statt „Kinder“, Klasse 7a statt 5a, Turnhalle schmücken höchstens 12 Stunden, Ablenker „Endbetrag“ statt „Kontonummer“. | `termstadt/daten.ts`, `zuordnungen.ts` |

## Ladebildschirm (LB, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| LB-A1 | Auftrag des Game Directors vom 24.12.2026: „Bau einen Ladebildschirm vielleicht am Anfang ein. Man weiß nämlich dann nicht genau, wie weit das ist.“ | LB-1 |
| LB-1 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Der Balken zeigt erreichte Schritte statt geschätzter Zeit: beim Öffnen die empfangenen Bytes des Programms, beim Betreten einer Welt Karte, Bilder und erstes Bild. Keine künstliche Wartezeit und kein Weltbild, weil die Bilder der Weltenauswahl für die Welten 2 bis 4 noch Motive aus Zahlenheim zeigen. | `scripts/viteLadeanzeige.ts`, `src/ui/ladebildschirm.ts` |

## Achsenburg je Stadtabschnitt beleben (AL, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| AL-A1 | Auftrag des Game Directors vom 24.12.2026: Stadtabschnitte der Welten 2 bis 4 immersiver und lebhafter, flüssig wie bisher, kleine PRs. Skizze für Achsenburg mit fünf Paketen vorgelegt, per Karte „Go für alle fünf Pakete“: AL-1 Jahrmarkt und Messe, AL-2 Altstadt und Bahnhof, AL-3 Burgberg und Weinberge, AL-4 Park, Sport und Baggersee, AL-5 Gitterviertel und Gewerbe. Die Fahrgeschäfte sind Kulisse, keine Mitfahrt. | `LEBENDIGE_WELT.md` 17 |
| AL-1 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Statisten zählen wie der Festbesuch (IM-3) nicht zum Fußgängerbudget und sind nicht ansprechbar. | `src/world/maps/achsenburg/belebung/`, `src/scenes/leben/kulissenView.ts` |
| AL-2 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Der Wochenmarkt ist Kulisse ohne ansprechbare Verkäuferinnen und Verkäufer, damit keine neuen Aufträge entstehen. | `belebung/altstadt.ts` |
| AL-3 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Am Winzerhof wird ein „Traubenfest“ mit Traubensaft gefeiert statt eines Weinfests, weil das Spiel sich an Kinder richtet. | `belebung/burgberg.ts` |
| AL-4 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Die Spielstandtafel am Sportplatz zeigt fest 2 : 1 und ist nicht mit dem Fußballspiel verbunden. Tore und Spielfläche der Bühne sind begehbar, damit keine Wege zugehen. | `belebung/freizeit.ts` |
| AL-5 | Umsetzung, **zur Abnahme**. **Von Claude entschieden:** Vorgärten liegen direkt an der Hauswand und sind begehbar, damit auf den schmalen Grünstreifen niemand hängen bleibt. | `belebung/ostviertel.ts` |
| AT-E5 | Die 27 Personen in den Gebäuden stellten nur Grundwissen 5/6 auf Niveau 1 (W-E3). Jetzt stammt je Person eine Aufgabenart aus 5/6 und eine aus der Jahrgangsstufe 7, ebenfalls Niveau 1 und zum Ort eingekleidet; W-E3 gilt insoweit nicht mehr. 13 Auftragstitel sind angepasst. Die Mischung hat der Koordinator gewählt, nachdem der Game Director am 24.12.2026 offene Entscheidungen und Merges übertragen hat („Entscheide alles Merge alles in einer sinnvollen Reihenfolge und Deploye“). Das ist **keine fachliche Abnahme** der Aufgaben. | `orteTermstadt.ts`, `koennenTermstadt.ts`, `szenen/katalogTermstadt.ts` |

## Fachliche Abnahme der neuen Aufgaben (NG, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| NG-F1 | Game Director am 24.12.2026, 21:17 UTC: „Abgenommen“, als Antwort auf den Hinweis „Offen bleibt deine fachliche Abnahme der neuen Aufgaben“. Das gilt für die Aufgaben aus AT-E1 bis AT-E5 (Termstadt), NA-1 und NA-E6 (Achsenburg), NW-1 (Wurzelburg) und für die Aufgaben der weiteren Geschichten (GE-1), jeweils in der Fassung der Sammelrunde #191. Nicht genannt und weiter offen: Erzähltexte der Geschichten, Ladebildschirm und die Belebung der Welten. | `CURRICULUM_*.md`, `PRUEFVORLAGE_ORTSAUFGABEN.md`, `PRUEFVORLAGE_GESCHICHTEN.md`, `TASKS.md` |

## Ton (TO, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TO-A1 | Aufträge des Game Directors vom 24.12.2026 (MEZ 25.12.): „Baue mit Suno AI eine Titelmelodie“, „Nun erstelle den Sound für das Spiel. Du hast freie Hand. Arbeite alles selbstständig durch, merge und deploye“ und „Baue mit Suno auch Musik, die du im Spiel benötigst“. | Hebt die Zurückstellung aus L-E7 auf; N91, N95, N96 und Z60 bis Z66 gelten. |
| TO-1 | Geräusche umgesetzt, **abgenommen am 25.12.2026** (Game Director: „alles abgenommen“; Prüfung am iPad noch offen). **Von Claude entschieden:** Alle Geräusche werden im Browser berechnet (keine Klangdateien, keine fremden Aufnahmen, keine Ladezeit). Vorgabe an, Schalter auf dem Startbildschirm und im Menü, Einstellung im `sessionStorage` des Tabs. Kein Klang für falsche Antworten (K-K). Bei offenen Aufgaben, Dialogen und im Menü sind Schritte, Motor und Vögel still (Z66, K-K). Phasers Tonmanager bleibt aus (ZH-R08). | `src/ton/`, `WORLD_ZAHLENHEIM.md` 15 |
| TO-E1 | Entscheidung des Game Directors vom 25.12.2026 per Karte: „Eigene Musik von Claude“ statt der mit Suno erzeugten Stücke. | Grund: Die Lieder entstanden im kostenlosen Suno-Tarif, der nur persönliche, nicht kommerzielle Nutzung erlaubt; das Spiel ist öffentlich. Kein Suno-Stück liegt im Repository. |
| TO-2 | Musik umgesetzt, **abgenommen am 25.12.2026** (Game Director: „alles abgenommen“; Prüfung am iPad noch offen): Titelstück auf dem Startbildschirm und ein Stück je Welt, von Claude als Noten geschrieben und im Browser berechnet (keine Dateien, keine Aufnahmen). **Von Claude entschieden:** eigener Schalter „Musik“, Vorgabe an; während der Aufgaben schweigt die Musik (Z66) und läuft danach an derselben Stelle weiter. | `src/ton/partituren.ts`, `src/ton/musik.ts` |
| TO-E2 | Auftrag des Game Directors vom 25.12.2026: „überarbeite die musik, sie soll hochwertiger klingen, streng dich richtig an! sie soll sich an gta san andreas orientieren“. | Gelesen als Stilvorgabe (Autoradio der 90er an der Westküste, je Sender ein eigener Stil). Melodien, Texte und Aufnahmen aus dem Spiel oder anderen Werken werden nicht verwendet (Z53). |
| TO-3 | Musik neu geschrieben und Klangerzeugung ersetzt, **abgenommen am 25.12.2026** (Game Director: „Passt so“). **Von Claude entschieden:** Startbildschirm G-Funk, Zahlenheim Country, Termstadt Funk, Achsenburg Hip-Hop mit Jazzharmonien, Wurzelburg langsamer G-Funk; Stereo mit 32 kHz; Berechnung in einem Worker. Die Stücke aus TO-2 sind ersetzt, das Verhalten (Schalter, Pause bei Aufgaben) bleibt. | `src/ton/partituren.ts`, `src/ton/klangerzeuger.ts`, `src/ton/mischpult.ts` |
| TO-E3 | Auftrag des Game Directors vom 25.12.2026: „verbessere die Soundeffekte, die müssen sehr gut sein, streng dich an“. | Offene Entscheidungen trifft Claude („Triff offene Entscheidungen“). |
| TO-4 | Geräusche neu geschrieben und Ortsgeräusche (Z60) umgesetzt, **abgenommen am 25.12.2026 (AW-F1)**. **Von Claude entschieden:** weiterhin alles im Browser berechnet, in einem Worker (Z53); mehrere Fassungen je Klang, nie dieselbe zweimal hintereinander; Lautstärke und Seite nach Entfernung und Richtung; Nachhall in Innenräumen; die Musik tritt bei großen Erfolgsklängen kurz zurück; bei mehreren gleichzeitigen Erfolgsmeldungen klingt nur die ranghöchste; Spielmechaniken lösen Klänge über `core.klang` aus. Unverändert: kein Klang für falsche Antworten (K-K), Ruhe bei Aufgaben, Dialogen und Menü (Z66). | `src/ton/`, `WORLD_ZAHLENHEIM.md` 15 |
| TO-5 | Auftrag des Game Directors vom 25.12.2026: „Der Ton soll standardmäßig aus sein.“ Ersetzt die Vorgabe „an“ aus TO-1 und TO-2. **Von Claude entschieden:** gilt für Musik und Geräusche; eine im Tab bereits gespeicherte Wahl bleibt gültig; ausgeschaltet wird weder ein AudioContext angelegt noch etwas berechnet. | `src/ton/einstellungen.ts` |

## Effizienz (EF, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| EF-E1 | Auftrag des Game Directors vom 24.12.2026: Code auf Effizienz prüfen. Befundskizze mit drei Paketen vorgelegt, Antwort „go, arbeite wie du empfiehlst“: EF-1 CI aufteilen, EF-2 Phaser als eigene Datei, EF-3 Code aufräumen. Programmteile werden nicht erst während des Spiels nachgeladen, damit ein WLAN-Aussetzer das Spiel nicht stört. | drei PRs in dieser Reihenfolge |
| EF-1 | Umsetzung: Ein CI-Lauf dauerte 47 bis 51 Minuten, davon 36 Minuten WebKit in einem Job; die drei Chromium-Teile waren ungleich lang (8, 18, 22 Minuten), weil Playwright nach Testzahl und nicht nach Dauer teilt. **Von Claude entschieden:** Spiel- und Overlay-Tests werden getrennt aufgeteilt; die Browser-Tests warten weiterhin auf erfolgreiche Unit-Tests. | `ci.yml`, `ci-gate.test.ts`, `TESTING.md` |
| EF-2 | Umsetzung: Phaser liegt in einer eigenen Datei, deren Name sich nur mit der Phaser-Version ändert (geprüft: bei geändertem Spielcode bleibt der Name gleich). Der erste Start wird dadurch nicht schneller. | `vite.config.ts` |
| EF-3 | Umsetzung: Gemeinsame Grundformen in `src/scenes/grundformen.ts`; die Pinsel der drei Welten behalten ihre eigenen Standardwerte und Farben. 18 unbenutzte Szenen aus `katalogWelten.ts` entfernt. **Von Claude entschieden:** Die Kulissensysteme der drei Welten bleiben getrennt; eine Zusammenlegung brächte kein Tempo und viel Risiko für das Aussehen. | `grundformen.ts`, `katalogWelten.ts` |

## Ordnerstruktur und Dateien aufräumen (AU, 24.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| AU-A1 | Auftrag des Game Directors vom 24.12.2026: „Räume die Ordnerstruktur/Dateien auf.“ Skizze mit Löschliste vorgelegt, Antwort: „go, arbeite wie du empfiehlst“. Drei Pakete: AU-1 löschen, AU-2 zusammenlegen, AU-3 Dokumentation nach `docs/` verschieben und Einträge bis 14.12.2026 ins Archiv. `src/` bleibt unverändert gegliedert. | `CHANGELOG.md` |
| AU-1 | Umsetzung: 104 Zwischenstand-Bilder, `INTEGRATION_LEHRKRAEFTE.md` und drei Hilfsskripte gelöscht. Ältere Einträge nennen sie weiterhin; die Dateien stehen in der Git-Historie (Stand `38014c2`). | `WORLD_ZAHLENHEIM.md` 6 |
| AU-2 | Umsetzung: `PRUEFLISTE_{SPIELSTAND,BEDIENUNG,MISSIONEN}_IPAD.md` → `PRUEFLISTE_IPAD.md`; `PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md` → `PRUEFVORLAGE_BEGEBENHEITEN.md`; `GENERATOREN_WINKEL_ZUFALL.md` → `TASK_GENERATORS.md`; `{geometry,zuordnung,prozentstreifen}-visual-check.mjs` → `abbildungen-visual-check.mjs`. Ältere Einträge nennen die alten Namen. Abgenommene Texte sind unverändert übernommen. | `CHANGELOG.md` |
| AU-3 | Umsetzung: Im Wurzelverzeichnis bleiben acht Markdown-Dateien, 32 liegen jetzt unter `docs/`. Entscheidungen und Changelog bis 14.12.2026 stehen im Wortlaut unverändert in `docs/archiv/`; die Entscheidungen gelten weiter. **Erweitert CI-02:** Auch Markdown direkt in `docs/{archiv,betrieb,grafik,mathe,pruefung,spiel,welten}/` zählt als reine Dokumentation. Ordner, aus denen Tests oder Skripte lesen, laufen weiter vollständig. | `README.md`, `scripts/ci-classify.mjs`, `ci-classify.test.ts` |

## Aufgaben aus dem Buchabgleich (BU, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| BU-A1 | Auftrag des Game Directors vom 24.12.2026: alle Lehrbücher durchgehen, passende Aufgaben analysieren und die Aufgaben im Spiel gegebenenfalls anpassen. Befundliste mit fünf Paketen und zwei Korrekturen vorgelegt; gewählt am 25.12.2026: „Alle fünf Pakete“. Jedes Paket ist ein eigener Pull Request. | Pakete BU-1 bis BU-5; `docs/mathe/CURRICULUM_SOURCES.md` |
| BU-E1 | **Von Claude entschieden (vorläufig):** Übernommen werden nur Aufgabentypen und Niveau, keine Texte, Zahlen oder Abbildungen der Bücher. Neue Aufgaben stehen in eigenen Familien; bestehende Familien ändern sich nur durch BU-E2. Nicht aufgenommen: Stoff nur der Wahlpflichtfächergruppe I, Stoff der Jgst. 10 sowie ggT und kgV. | `buchabgleich.ts`, `zusatzAufgaben.ts` |
| BU-E2 | **Von Claude geändert, abgenommen (BU-F1):** `M05-INT-01` und `M05-INT-03` Niveau 1 ohne Null als Zahl, `M05-INT-03` ohne Faktor 1 und −1. `M05-INT-02` bleibt (Null selten und gewollt, AN-E2). `M08-BRG-01` `loesung-ausgeschlossen` ohne Zähler 0. | `int01.ts`, `int03.ts`, `m08Algebra.ts` |
| BU-1 | **Umgesetzt, fachlich abgenommen (BU-F1):** Gleichungen aus Texten für Achsenburg, Familie `M08-SAC-01` mit acht Varianten. | `docs/mathe/CURRICULUM_ACHSENBURG.md`, Prüfvorlage über `scripts/fachfreigabe.mjs --buch` |
| BU-2 | **Umgesetzt, fachlich abgenommen (BU-F1):** Terme aus Mustern und Texten, Familien `M06-MUS-01` und `M07-MUS-01` mit je sechs Varianten. Einstufung auf Stufe 3 in Zahlenheim: `platten-mit-rand` und `tarif-ab-wann` gelten als vernetzend. | `buchabgleich/muster.ts`, `stufenRecipes.ts` |
| BU-3 | **Umgesetzt, fachlich abgenommen (BU-F1):** Fehler finden in allen vier Welten, fünf Familien `M06-FEH-01`, `M06-FEH-02`, `M07-FEH-01`, `M08-FEH-01`, `M09-FEH-01` mit 26 Varianten. Nach einem Fehler wird folgerichtig weitergerechnet, damit genau eine Zeile falsch ist; „Alle Zeilen sind richtig“ ist immer eine mögliche Antwort. Auf Stufe 3 in Zahlenheim zählen die Varianten als übrige, nicht als vernetzende. | `buchabgleich/fehler.ts`, `zusatzAufgaben.ts`, `zwHelpers.ts` |
| BU-4 | **Umgesetzt, fachlich abgenommen (BU-F1):** Anwendungen für Wurzelburg, Familie `M09-ANW-01` mit neun Varianten. Alle Zahlen sind so gewählt, dass sie ohne Taschenrechner aufgehen; bei Radumdrehungen gilt π ≈ 22/7. | `buchabgleich/anwendungen.ts`, `zusatzAufgaben.ts` |
| BU-5 | **Umgesetzt, fachlich abgenommen (BU-F1):** Rückwärts rechnen und Alltag, Familien `M05-RUE-01`, `M05-ALT-01`, `M06-ALT-01` und `M07-RUE-01` mit 16 Varianten. Uhrzeiten werden in zwei Feldern (Stunden, Minuten) eingegeben. Auf Stufe 3 in Zahlenheim gelten `kontostand-am-anfang`, `spaetestens-losgehen` und `rabatt-auf-rabatt` als vernetzend. | `buchabgleich/rueckwaerts.ts`, `stufenRecipes.ts`, `zusatzAufgaben.ts` |
| BU-F1 | Game Director am 25.12.2026 zu den offenen Vorlagen: „alles abgenommen“. Fachlich abgenommen sind damit die 71 Varianten der 13 neuen Familien aus der Prüfvorlage (BU-1 bis BU-5) und die Korrekturen BU-E2. Der Status der Kompetenzen in den Lehrplandateien ändert sich dadurch nicht. | Prüfvorlage `pruefvorlage-alle-pakete.pdf` |

## Mehr Fahrzeuge in den Welten 2 bis 4 (FZ-2, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| FZ-A2 | Auftrag des Game Directors vom 25.12.2026: in den Welten 2, 3 und 4 noch mehr Fahrzeuge verteilen, weitere Fahrzeugtypen erzeugen, „je höher die Spielwelt, desto mehr Typen“. Skizze vorgelegt, per Entscheidungskarte „Go, wie skizziert“. | Paket FZ-2 |
| FZ-E3 | Arten je Welt 5, 8, 11, 15; jede Welt behält die Arten der vorigen. Im Verkehr 20, 32, 40, 48 Fahrzeuge, fahrbar 16, 26, 30, 34. Verkehrsfahrzeuge bleiben nicht einsteigbar (L-E3). Kein Feuerwehrauto, weil Rot der Spielfigur vorbehalten bleibt. | `VERKEHR_ANZAHL`, `VERKEHRSMISCHUNG`, `src/world/maps/fahrzeuge.ts` |

**Technische Festlegungen in FZ-2 (keine Konzeptänderung):** Die Zusatzfahrzeuge werden nach der Ausstattung angehängt, dadurch bleiben alle übrigen Kartenteile unverändert. Texturen entstehen nur für Arten, die in der Welt vorkommen. Offene Fahrzeuge (Fahrrad, Motorroller, Cabrio, Quad) fahren nicht im Verkehr, weil auf ihnen nur die Spielfigur gezeichnet wird. Der Pixel-Stil (`?stil=pixel`) erhält keine neuen Atlasbilder. Fahrwerte sind vorläufig.

## Versionen nach Datum (VB, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| VB-1 | Auftrag des Game Directors: Versionen heißen `JJJJ.MM.TT`; bei mehreren Veröffentlichungen an einem Tag kommt `-a`, `-b`, `-c` … dazu. **Ersetzt ST-5** (`1.0.0-rc.1`, geplante Version 1.0.0). **Auslegung von Claude:** Die erste Veröffentlichung des Tages hat keinen Buchstaben, die zweite `-a`. Es zählen der Start des Pages-Laufs in deutscher Zeit und nur erfolgreiche Läufe. Builds ohne Veröffentlichung zeigen „Entwicklung“. Die erzeugten Abnahmevorschauen nennen keine Version mehr. | `scripts/spielversion.mjs`, `pages.yml`, `vite.config.ts`, `docs/betrieb/RELEASE_CHECKLISTE.md` |

## Ankleidezimmer (KS, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| KS-A1 | Auftrag des Game Directors vom 25.12.2026: das Menü ausbauen, in dem man seine Figur individualisiert; „entscheide alles du, überrasche mich“, optisch passend zum Spiel. Die folgenden Punkte hat Claude nach dieser Delegation entschieden; Rückmeldung des Game Directors am 25.12.2026 nach der Veröffentlichung: „Ist super geworden!“ | – |
| KS-E1 | Zubehör über die Grundfigur (FA-E1) hinaus: Kopf, Brille, Muster, Hals, Rücken, Hosenschnitt und eine gemeinsame Zubehörfarbe. Gezeichnet im glatten Stil mit Palette v2; Oberteilfarben bleiben der Spielfigur vorbehalten. | `src/scenes/glatt/figurZubehoer.ts` |
| KS-E2 | Elf besondere Teile werden durch Fortschritt freigespielt, der Rest ist sofort frei. Reine Zierde, keine Fähigkeiten (N24 gilt weiter). Abgeleitet statt gespeichert; verschlossene Teile kann man kurz anprobieren. | `src/progress/kleidung.ts` |
| KS-E3 | Zubehör steht im Spielstandscode, Version 5, im letzten freien Inhaltsbit (28 Bit). Figuren ohne Zubehör behalten ihren bisherigen Code, alle alten Codes bleiben gültig. Der Code wächst nur mit Zubehör (in Zahlenheim 32 statt 28 Zeichen). | `src/progress/code.ts` |
| KS-E4 | Die Vorschau dreht sich nicht mehr von selbst; der Spiegel zeigt die Rückseite. Ändert FA-1. | `src/ui/ankleidezimmer.ts` |
| KS-E5 | Die Spielertextur wächst von rund 0,9 auf 1,4 MB (Rand für Hüte und Flügel); weiterhin lebt genau eine. Ändert FA-E6. | `glattFiguren.ts` |

## Belohnungsspiele in den Welten 2 bis 4 (BS-2, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| BS-A2 | Auftrag des Game Directors vom 25.12.2026: „Baue in den Spielwelten 2, 3 und 4 weiter motivierende Spielmechaniken ein, ähnlich dem Zeitfahren in Spielwelt 1“, offene Entscheidungen an Claude delegiert. | je Welt ein eigenes Paket |
| BS-E2 | **Von Claude entschieden:** Jede Welt bekommt etwas Eigenes: Termstadt Kurierfahrten, Achsenburg Sammeln und Geschicklichkeit, Wurzelburg Rennen gegen Computergegner. Regeln wie in BS-E1: freiwillig, keine XP, Medaillen, Freischaltung ab 400, 1 000 und 2 200 XP; Bestleistungen nur für die Sitzung. | `src/belohnung/spielart.ts`, `docs/spiel/BELOHNUNGSSPIELE.md` 7 |
| BS-E3 | **Von Claude entschieden, abgenommen am 25.12.2026 (AW-F1):** drei Spiele, Platz 4 im Spielstandscode bleibt frei. Ballonjagd zu Fuß, Traubenlese mit freier Route, Hütchenkurs mit Strafsekunden. Medaillengrenzen aus Testfahrten auf der echten Karte ohne Verkehr abgeleitet (Gold etwa ein Viertel über der Testzeit bzw. unter der Testpunktzahl). | `src/belohnung/achsenburg/`, `docs/spiel/BELOHNUNGSSPIELE.md` 8 |

## Kurierfahrten in Termstadt (TK, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| TK-A1 | Auftrag des Game Directors vom 25.12.2026: in den Welten 2, 3 und 4 weitere motivierende Spielmechaniken ähnlich dem Zeitfahren; „Triff offene Entscheidungen“. Die folgenden Punkte hat Claude nach dieser Delegation entschieden; abgenommen am 25.12.2026 (AW-F2). | – |
| TK-E1 | Termstadt bekommt Kurierfahrten: laden, Reihenfolge selbst planen, anhalten, ausliefern. Achsenburg und Wurzelburg erhalten andere Spielarten, damit jede Welt etwas Eigenes hat. | `docs/spiel/BELOHNUNGSSPIELE.md` 9 |
| TK-E2 | Gewertet wird allein das Trinkgeld (5, 3 oder 1 € je nach Pünktlichkeit, Abzug je Rempler). Zu spät heißt weniger Trinkgeld, nie Abbruch. Keine XP, Freischaltung wie in Zahlenheim ab 400, 1 000 und 2 200 XP (BS-E1, SR-E2). | `src/belohnung/termstadt/` |

## Rennen und Gespensterjagd in Wurzelburg (WR, 25.12.2026, Game Director)
Auftrag des Game Directors vom 25.12.2026: in den Welten 2, 3 und 4 weitere motivierende Spielmechaniken ähnlich dem Zeitfahren einbauen und offene Entscheidungen selbst treffen. Die folgenden Festlegungen hat der umsetzende Agent in diesem Rahmen getroffen.

| ID | Entscheidung | Status |
|---|---|---|
| WR-A1 | Wurzelburg bekommt Rennen gegen Computergegner (Wertung nach Platz) und eine Verfolgung; Termstadt Kurierfahrten, Achsenburg Sammeln und Geschicklichkeit | umgesetzt |
| WR-A2 | Gegner stoßen nie mit der Spielfigur zusammen, sie weichen aus; keine Schäden, keine Ranglisten (N89) | umgesetzt |
| WR-A3 | Der Verkehr ruht und ist unsichtbar, solange ein Rennen oder die Gespensterjagd läuft; er kehrt erst zurück, wenn kein Fahrzeug auf der Spielfigur stünde | umgesetzt |
| WR-A4 | Freischaltung wie in Zahlenheim bei 400, 1 000 und 2 200 XP; Tempo der Gegner und Zeitmarken abgenommen am 25.12.2026 (AW-F1) | umgesetzt |

## Mehr begehbare Gebäude in Achsenburg und Wurzelburg (GO, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| GO-A1 | Auftrag des Game Directors vom 25.12.2026: „noch sind viele Gebäude nicht begehbar, baue dass sinnvoll aus“, „Triff offene Entscheidungen, Merge dann und deploye“. Die folgenden Punkte hat Claude nach dieser Delegation entschieden; Texte und Aufträge abgenommen am 25.12.2026 (AW-F1). | Pakete GO-1, GO-2 |
| GO-E1 | Nicht jedes Haus wird begehbar, sondern je Stadt 13 Betriebe und 9 bis 10 Wohnhäuser, verteilt auf alle Stadtteile mit Häuserblöcken. Begehbare Häuser tragen ein Schild, alle anderen bleiben Kulisse. | `orteBetriebe34.ts`, `haeuserAchsenburg.ts`, `haeuserWurzelburg.ts` |
| GO-E2 | Betriebe haben eine Person mit Auftrag (vorhandene Familien, Niveau 1, kein Stern) und einen Gast, Wohnhäuser nur Gespräche. | `docs/welten/GEBAEUDE_INNENRAEUME.md` GO |
| GO-E3 | Die neuen Räume sind von Anfang an offen, zählen für kein Abzeichen und stehen nicht im Spielstand. Der Spielstandscode bleibt unverändert. | – |

## Gespräche in Achsenburg (25.12.2026, EZ-3)
Auftrag des Game Directors vom 25.12.2026: alle gesprochenen Texte überarbeiten, eine stimmige Welt erzählen, jede Person ansprechbar machen; offene Entscheidungen trifft Claude. Grundlage: `docs/welten/ERZAEHLGERUEST.md`. **Texte abgenommen am 25.12.2026 (AW-F1).**

| ID | Entscheidung | Ort |
|---|---|---|
| EZ3-E1 | Rahmen: Heute ist „Achsentag“, das Fest um den Achsenstein. Er verbindet Jahrmarkt, Wochenmarkt, Traubenfest, Theaterprobe und Fußballspiel. Klara Lot bleibt Nebenfigur (höchstens jede sechste Person). | `src/characters/gespraeche/achsenburg.ts` |
| EZ3-E2 | Stadtgeschichte ohne Auftrag und Belohnung: Der Burgtorschlüssel fehlt seit hundertundeinem Jahr. Die Burgvögtin ließ ihn in den Achsenstein mauern und sicherte sechs Türen mit je drei Aufgaben. Das erklärt die Rätselorte. | ebenda |
| EZ3-E3 | Ortshinweise nennen Stadtkoordinaten. Sie werden aus den Kartendaten eingesetzt, nicht von Hand geschrieben. | `tests/unit/gespraeche-achsenburg.test.ts` |

## Sprechende Figuren (EZ, 25.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| EZ-A1 | Auftrag des Game Directors vom 25.12.2026: gesprochene Texte aller NPCs überarbeiten, stimmige Welt und Geschichten, jeder NPC ansprechbar, mit Hinweisen zu Lehrkräften und Orten, Spielmechanik und Welt; „Triff offene Entscheidungen“. Die folgenden Punkte hat Claude nach dieser Delegation entschieden; Texte abgenommen am 25.12.2026 (AW-F1). | `docs/welten/ERZAEHLGERUEST.md` |
| EZ-E1 | Roter Faden aller Welten ist die Stadtsage der erfundenen Landvermesserin Klara Lot. Kein Auftrag, keine Belohnung, keine Pflicht; N07 und N34 gelten weiter. | Erzählgerüst Abschnitt 1 |
| EZ-E2 | **Ändert IM-3, TB-1 und AL-1:** Personengruppen und Personen mit festem Platz sind ansprechbar. Lehrkräfte, Aufträge und Fahrzeuge haben bei ähnlichem Abstand Vorrang. | `src/game/core.ts` |
| EZ-E3 | **Ersetzt L-E13** (40 feste Sätze): je Welt eigene Rollen mit mehreren Sätzen. Hinweise nennen nur, was noch nicht gefunden ist; sie werden per Test gegen die Kartendaten geprüft. Der Gesprächsstand gilt nur für die Sitzung. | `src/characters/gespraeche/`, `tests/unit/gespraeche.test.ts` |
| EZ-2 | Texte für Zahlenheim. Zehn Begrüßungen in Gebäuden geändert, alle übrigen abgenommenen Begrüßungen bleiben und erhalten Folgesätze. | `gespraeche/zahlenheim.ts`, `src/interiors/catalog.ts` |
| EZ-T | Texte für Termstadt. Eigenes Motiv der Stadt: „Was die eine Seite bekommt, bekommt auch die andere“ (zwei Ufer), dazu Klara Lots x für die Flussbreite, die sie nicht messen konnte. Alle Begrüßungen bleiben. Acht in Kulissen gemalte Personen sind über `Statist.gemalt` ansprechbar, ohne neue Figur. | `gespraeche/termstadt.ts`, `src/leben/kulissen.ts`, `kulissenTermstadt.ts` |
| BS-A2 | Auftrag des Game Directors vom 25.12.2026: „Baue in den Spielwelten 2, 3 und 4 weiter motivierende Spielmechaniken ein, ähnlich dem Zeitfahren in Spielwelt 1“, offene Entscheidungen an Claude delegiert. | je Welt ein eigenes Paket |
| BS-E2 | **Von Claude entschieden:** Jede Welt bekommt etwas Eigenes: Termstadt Kurierfahrten, Achsenburg Sammeln und Geschicklichkeit, Wurzelburg Rennen gegen Computergegner. Regeln wie in BS-E1: freiwillig, keine XP, Medaillen, Freischaltung ab 400, 1 000 und 2 200 XP; Bestleistungen nur für die Sitzung. | `src/belohnung/spielart.ts`, `docs/spiel/BELOHNUNGSSPIELE.md` 7 |

## Wurzelburg erzählt (EZ-4, 25.12.2026)
Auftrag des Game Directors vom 25.12.2026: Texte aller NPCs überarbeiten, eine stimmige Welt mit stimmigen Geschichten, jeder NPC ansprechbar; offene Entscheidungen selbst treffen. Gerüst und Regeln: `docs/welten/ERZAEHLGERUEST.md`.

| ID | Entscheidung | Folge |
|---|---|---|
| EZ-W4-1 | **Von Claude entschieden, Texte abgenommen am 25.12.2026 (AW-F1):** Wurzelburg bereitet das Waldfest vor (schon in der Begebenheit `wb-brief` erwähnt). Die Alte Wurzel bekommt ihren 256. Jahresring; 256 = 16² passt zum Stoff der Welt und zu Klara Lots „jungem Baum“. Das Fest bleibt Vorbereitung und findet im Spiel nicht statt. | `gespraeche/wurzelburg.ts`, `orteWelten.ts` |
| EZ-W4-2 | **Von Claude entschieden:** Geschichten über mehrere Personen (Kurbel, Ruderboot, Festkuchen, Festboot) lösen sich nur im Gespräch, ohne Auftrag und ohne Spielstand. Aufträge, Szenen und Aufgabenfamilien der Personen sind unverändert; geändert sind nur Begrüßungen. | – |
| EZ-W4-3 | **Von Claude entschieden:** Gemalte Personen werden über ihren Platz ansprechbar (`gemalt` in `STATISTEN`), ohne zusätzliche Figur und ohne zusätzliches Hindernis. Nicht ansprechbar bleiben Personen im Festzelt, auf Booten und in Fahrgeschäften. | `statistenWurzelburg.ts` |

## Weitere begehbare Häuser in Zahlenheim und Termstadt (HB-1, 25.12.2026)
| ID | Festlegung | Fundstelle |
|---|---|---|
| HB-A1 | Auftrag des Game Directors vom 25.12.2026: „noch sind viele Gebäude nicht begehbar, baue dass sinnvoll aus“, „Triff offene Entscheidungen“. Die folgenden Festlegungen hat Claude entschieden. | Paket HB-1 |
| HB-E1 | Ausgebaut werden 19 Häuser in Zahlenheim und 26 in Termstadt, nicht alle. Nur beschriftete Häuser haben eine Tür; die übrigen Wohnhäuser bleiben Kulisse. Ändert GZ-E1 (Wohn- und Bürgerhäuser ohne Innenraum). | `src/interiors/haeuserZahlenheim.ts`, `haeuserTermstadt.ts` |
| HB-E2 | Betriebe haben eine Person mit Auftrag aus vorhandenen Familien auf Niveau 1, ohne Stern (wie G-E4); in Termstadt je eine Familie der Jgst. 5/6 und der Jgst. 7 (AT-E5). Wohnhäuser haben nur Gespräche. | `src/missions/npcRecipes.ts`, `src/missions/szenen/katalogHaeuser.ts` |
| HB-E3 | Die Häuser stehen nicht im Spielstandscode und zählen für kein Abzeichen. | `src/interiors/haeuser.ts` |
| HB-E4 | Mehrere Häuser dürfen dieselbe Einrichtung mit anderem Farbton nutzen; die Regel „jeder Raum ein eigenes Design“ (IR-1) gilt weiter für die übrigen Räume. | `src/interiors/roomsHaeuser.ts` |
| HB-E5 | Texte folgen dem Erzählgerüst (EZ-1): höchstens 170 Zeichen, Hinweise passen zur Karte, eine Geschichte je Welt (goldene Null, hölzernes x). Texte und Aufgabenrahmen abgenommen am 25.12.2026 (AW-F1). | `tests/unit/haeuser.test.ts` |

## Symbol für Browser-Tab und Homebildschirm (IC-1, 25.12.2026)
Auftrag des Game Directors vom 25.12.2026; offene Entscheidungen hat er an Claude übertragen.

| ID | Entscheidung | Grundlage |
|---|---|---|
| IC-E1 | Motiv: Comic-Collage in drei Feldern (Spielfigur, Stadt mit π-Sonne, rotes Auto) mit dicken Konturen und „GMA“ in Blockschrift. Der Game Director hat den ersten Entwurf (Auto zwischen Rechentasten) abgelehnt und eine Anlehnung an die Symbole der GTA-Reihe gewünscht. Übernommen ist nur die Stilrichtung; Figuren, Buchstaben und Bilder sind eigene Zeichnungen, ohne fremde Logos, Schriften oder Vorlagen (GR-08, GR-15). | `art/symbol/symbol.svg` |
| IC-E2 | Im Tab eine vereinfachte Fassung nur mit dem „M“, weil die Collage bei 16 Pixeln nicht lesbar wäre. | `art/symbol/favicon.svg` |
| IC-E3 | Kein Web-App-Manifest: Für das Symbol am iPad ist es nicht nötig, und das Verhalten vom Homebildschirm gestarteter Seiten (Spielstand, Links auf die Rechtsseiten) soll unverändert bleiben. | `scripts/viteSymbole.ts` |

## Abnahme des Ausbaus vom 25.12.2026 (AW)
| ID | Entscheidung | Folge |
|---|---|---|
| AW-F1 | Game Director am 25.12.2026, 15:37 UTC: „Alles abgenommen“, als Antwort auf die Liste „Texte und Aufträge: vier Gesprächs- und zwei Gebäude-Threads; am iPad ausprobieren: Soundeffekte, Spiele in Achsenburg und Wurzelburg, Icon“. Abgenommen sind damit die Texte der sprechenden Figuren (EZ-2, EZ-T, EZ-3, EZ-4), Texte und Aufträge der neuen Gebäude (HB-1, GO-1, GO-2), die Geräusche (TO-4), die Belohnungsspiele in Achsenburg (BS-E3) und Wurzelburg (WR) mit ihren Wertungsgrenzen und das Symbol (IC-1). Der Status der Kompetenzen in `CURRICULUM*.md` ändert sich dadurch nicht. | `TASKS.md` |
| AW-F2 | Game Director am 25.12.2026, 15:39 UTC: „Kurierfahrten passen“. Fristen, Trinkgeldgrenzen und Texte der Kurierfahrten in Termstadt (TK-1) sind damit abgenommen. | `TASKS.md`, `docs/spiel/BELOHNUNGSSPIELE.md` 9 |

## Mathematische Qualitätssicherung (QM, 28.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| QM-A1 | Auftrag des Game Directors vom 28.12.2026: mathematische Qualitätssicherung und Missionsoptimierung (Antwortprüfung, Wiederholungen, Passung der Aufträge, Spezialmissionen, Rückmeldungen, Tests, Spieltest, Dokumentation, README). „Keine eigenmächtige Veröffentlichung, kein Merge und keine eigenmächtige fachliche Freigabe.“ | `docs/pruefung/QUALITAETSBERICHT_2026-12-28.md` |
| QM-E1 | **Von Claude entschieden:** Schätzaufgaben tragen in den Aufgabendaten, ob eine Anzahl oder eine gemessene Größe gesucht ist. Bei Anzahlen führt eine Nachkommastelle ungleich null zu `needs_form` mit Hinweis, nicht zu einem Fehlversuch durch Runden; 750,0 gilt. | `types.ts`, `validation.ts`, `docs/mathe/MATH_VALIDATION.md` |
| QM-E2 | **Von Claude entschieden:** Der akzeptierte Bereich einer Schätzaufgabe folgt aus den Annahmen, die Hinweis und Musterlösung nennen. | Schätzgeneratoren |
| QM-E3 | **Von Claude entschieden:** Neben dem Fingerprint gibt es den Rechenkern: Generator, Variante und Zahlen ohne Namen, Farben und austauschbare Gegenstände. Zwei Aufgaben mit gleichem Rechenkern kommen in einem Auftrag nur vor, wenn auch nach 40 Versuchen keine andere gefunden wurde. Gleiche Ergebnisse allein sind kein Ausschluss. | `src/math/rechenkern.ts`, `src/missions/generation.ts` |
| QM-E4 | **Von Claude entschieden:** Die Auswahl bevorzugt noch nicht benutzte Varianten (bis zu 12 Versuche). Varianten der Jahrgangsstufen 7 bis 9 sollen mindestens etwa zehn verschiedene Rechenkerne haben. | Generatoren M07 bis M09 |
| QM-E5 | **Von Claude entschieden:** Titel und Beschreibung eines Auftrags decken alle Familien seines Pools ab; der Pool bleibt, damit keine Kompetenz verloren geht. Nur auf Stufe 3 in Wurzelburg (Bruchmann, Raute, Scheitel) sind Zusatzfamilien auf passende Varianten beschränkt. | `docs/pruefung/UEBERSICHT_LEHRKRAEFTE.md` |
| QM-E6 | **Von Claude entschieden:** Denkanstöße bei falschen Antworten sind von der Prüfung getrennt; sie ändern nur den Text zum Ergebnis `incorrect`, nie Bewertung, XP oder Stern. Eine Fehlerdiagnose erscheint nur, wenn sie aus der Eingabe folgt. Jede Familie braucht einen Text. | `src/math/rueckmeldung.ts`, `rueckmeldungTexte.ts` |
| QM-D1 | **Von Claude entschieden:** Jede Spezialmission und jede Geschichte enthält mindestens eine feste Kernaufgabe mit den Zahlen der Handlung. Ihr Ergebnis steht vorher in keinem Dialog. Belohnung, Freischaltung und Spielstandscode sind unverändert. Szenen für Übungsaufgaben nur, wenn sie der Geschichte nicht widersprechen. | `src/missions/kernaufgaben/`, `docs/pruefung/PRUEFVORLAGE_KERNAUFGABEN.md` |
| QM-W1 | **Von Claude entschieden:** Poller sperren den Weg, aber kein Gespräch. | `sichtColliders` in `worldMap.ts` |
| QM-F1 | Game Director am 28.12.2026, 23:44 UTC: „freigegeben merge und deploye“, als Antwort auf die Übersicht der offenen Punkte zu PR #229. Fachlich freigegeben sind damit die 96 Kernaufgaben, die geänderten Aufgaben, Dialoge und Rückmeldungen aus QM-1; Merge und Veröffentlichung sind beauftragt. Zu den dort genannten Einzelpunkten (sechs neue Missionstitel, Handlung bei Chor und Schnitzeljagd, „Prozentpunkte“ in Jgst. 8, Dreiecksungleichung bei Frau Zirkel, Fehlersuche auf Stufe 1 bei Herrn Kathete) hat er nichts Abweichendes genannt; sie bleiben wie umgesetzt. Die Missionen bleiben angeboten. Nicht einzeln genannt waren die Beschreibungen der Lehrkraft-Aufträge. Neue Aufgabenfamilien für einseitige Stufen sind nicht Teil davon. Der Status der Kompetenzen in den Lehrplandateien ändert sich nicht. | `PRUEFVORLAGE_KERNAUFGABEN.md`, `TASKS.md` |
| QM-F2 | Game Director am 29.12.2026, 05:30 UTC: „passt“, als Antwort auf den Hinweis zu den Auftragstexten. Damit sind auch die 102 angepassten Beschreibungen der Lehrkraft-Aufträge abgenommen (in QM-F1 nicht einzeln genannt). | `docs/pruefung/UEBERSICHT_LEHRKRAEFTE.md`, `TASKS.md` |
| QM-F3 | Game Director am 29.12.2026, 05:37 UTC: „ipad test erfolgt“, nach der Bitte, auf Version 2026.12.29 eine Spezialmission mit Skizze zu spielen. Der iPad-Test zu QM-1 gilt damit als durchgeführt; Mängel hat er nicht genannt. Umfang, Gerät, iPadOS-Version und Messwerte sind nicht festgehalten. Andere offene iPad-Punkte in `TASKS.md` (Bildrate, neue Räume, Ladebildschirm) sind davon nicht berührt. | `TASKS.md`, `README.md` |

## Korrekturen aus dem Spieltest Wurzelburg: Rückmeldungen und Aufgabenfenster (KW-4, 30.12.2026)
Paket P4 des Auftrags vom 30.12.2026. Der Game Director hat der Skizze am 30.12.2026 mit „go“ zugestimmt. Texte und Skizzen sind abgenommen (KW-4-F2).

| ID | Entscheidung | Folge |
|---|---|---|
| KW-4-E6 | Game Director (Skizze, E6): Skizzen maßstäblich nach den Angaben; wo das nicht lesbar geht, steht „nicht maßstäblich“ dabei. Bei den Strahlensatz-Skizzen ist es für alle möglichen Zahlen lesbar, ein Hinweis kommt deshalb nicht vor. Winkel und Drehung sind nicht gegeben und werden so gewählt, dass die Punkte weit genug auseinanderliegen. | `strahlenfigur`, `flussfigur` in `m09Geometrie.ts`, `tests/unit/strahlensatz-skizzen.test.ts` |
| KW-4-1 | Technische Festlegung: Eine falsche Auswahl erhält nur dann eine Diagnose, wenn sie genau dem Ergebnis eines typischen Fehlers entspricht. Führen zwei verschiedene Fehler zum selben Wert (−x² mit negativem x), bleibt der allgemeine Denkanstoß (QM-E6 gilt weiter). | `FEHLWAHLEN` in `rueckmeldung.ts` |
| KW-4-2 | Technische Festlegung: Nach der Musterlösung bleibt die eigene falsche Wahl erkennbar, aber deutlich anders als die richtige Antwort. | `overlay.ts`, `overlay.css` |
| KW-4-3 | Entscheidungskarte vom 30.12.2026 „Dürfen andere Abbildungen verkleinert werden, damit sie ganz sichtbar sind?“: **„Ja, Schrift mindestens 14 px“** (Empfehlung). **Ändert BA-8.** Die Grenze gilt auch für tiefgestellte Zeichen und Achsenzahlen. Reicht das nicht, bleibt „Mehr anzeigen“. Die Größe ändert sich nicht mehr, sobald eine Rückmeldung oder Hilfe erscheint. | `abbildungEinpassen` in `overlay.ts`, `figure.ts` |
| KW-4-F1 | Game Director am 30.12.2026, 14:02 UTC: „Beides Merge-Go“ zu PR #231 und PR #235. Das gibt den Merge bei grünem `CI-Ergebnis` frei, keine Veröffentlichung. Die Abnahme der Texte und Skizzen ist darin nicht genannt (siehe KW-4-F2). | `TASKS.md` |
| KW-4-F2 | Game Director am 30.12.2026, 20:12 UTC: „abgenommen“, als Antwort auf die Bitte um fachliche Abnahme der vier Denkanstöße und der Strahlensatz-Skizzen (Prüfvorlage zu PR #231). Weitere Aufgaben oder Texte sind davon nicht berührt, ebenso wenig eine Veröffentlichung. Der Blick auf dem iPad steht aus. | `TASKS.md` |

## Klicks bei Antworten mit Formeln (KW-5, 30.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| KW-5-A1 | Game Director am 30.12.2026, 15:03 UTC, Entscheidungskarte „Soll ich den neuen Klickfehler bei Antworten mit Hochzahlen beheben?“: „Ja, als eigenen Draft-PR“. Klicks nimmt nur die Schaltfläche selbst an, nicht die Teile ihrer Formel. Aufgaben und Texte sind unverändert. | `overlay.css`, `tests/e2e/overlay/antwort-treffer.spec.ts` |

## Aufgabenmischung (AM, 30.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| AM-A1 | Game Director am 30.12.2026, 09:30 UTC: „go“ zur Skizze „Korrekturen aus dem Spieltest Wurzelburg“ mit den Empfehlungen E1 bis E7. Für Paket P3 gelten E4 (AM-E2) und E5 (AM-E3). | `CHANGELOG.md` AM-1 |
| AM-E1 | Ausgeglichen werden Aufgabentypen (Familie und Variante) statt Pooleinträge; unter Einträgen mit einem noch freien Typ gewinnt der am wenigsten genutzte. **Von Claude entschieden:** Reichen die übrigen Typen nicht, werden auf Stufe 3 mehr als ⌈n/2⌉ Aufgaben vernetzend (die Quote AF03 ist ein Mindestwert). Ersetzt QM-E4 für die Auswahl. | `src/missions/generation.ts` |
| AM-E2 | E4: Gemieden werden die Rechnungen der letzten 30 gestellten Aufgaben, über Aufträge, Rätsel und Spezialmissionen hinweg, nicht im Spielstandscode. **Von Claude entschieden:** Es zählen nur gezeigte Aufgaben, nicht der Rest eines abgebrochenen Auftrags. | `src/missions/controller.ts` |
| AM-E3 | E5: Bei kleinem Vorrat darf sich ein Typ wiederholen, mit anderen Zahlen und nicht direkt nacheinander. Reicht auch das nicht, kommt die am längsten zurückliegende Aufgabe. Kernaufgaben (QM-D1) sind fest und davon ausgenommen. | `src/missions/generation.ts` |

## Bewegung an Hindernissen (P1, Spieltest Wurzelburg, 30.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| P1-A1 | Auftrag des Game Directors vom 30.12.2026 (Korrekturen aus dem Spieltest Wurzelburg), Go zur Skizze am selben Tag: Die Figur gleitet bei Versatz ab 35 % der Trefferbreite an freistehenden kleinen Hindernissen vorbei, genau frontal darf sie stehen bleiben, nie durch Hindernisse oder Wände, Türen öffnen weiter beim Draufgehen. Alle vier Welten, draußen und in Räumen, Tastatur und Joystick gleich. | `seitlichAusweichen` in `src/world/collision.ts`, `src/entities/player.ts`, `tests/unit/bewegung.test.ts` |
| P1-E1 | **Von Claude entschieden:** „Klein“ heißt höchstens 80 px (etwa 4 m) quer zur Laufrichtung. Breitere Einrichtung (lange Theken, Regale), Container ab 84 px, Hauswände und die meisten Zäune halten die Figur wie bisher auf, damit sie dort nicht ungewollt weit zur Seite läuft. | `KLEIN_BREITE` |
| P1-E2 | **Von Claude entschieden:** Als frontal gilt ein Versatz unter 15 % der halben Trefferbreite. Ist eine Seite versperrt (Tisch an der Wand), weicht die Figur zur freien Seite aus, wenn höchstens 30 px fehlen, dann auch bei frontalem Auftreffen. Lenkt der Joystick deutlich zu einer Seite, gilt diese. | `FRONTAL_ANTEIL`, `EINSEITIG_MAX`, `SEITE_GEWOLLT` |

## Einstieg und Führung (P2, Spieltest Wurzelburg, 30.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| P2-A1 | Auftrag des Game Directors vom 30.12.2026 (Korrekturen aus dem Spieltest Wurzelburg), Go zur Skizze am selben Tag (dort E1 bis E3): Begrüßung mit erstem Ziel in den Welten 2 bis 4, höchstens zwei Sätze, überspringbar, nur bei leerem Fortschritt der Welt, Zahlenheim behält Mia. Aufträge nennen das Gebäude, die Zielmarke hat eigene Form und Farbe. Stern, Freischaltung und Rang stehen direkt in „Mission geschafft!“ (erweitert EA-1). E wirkt erst etwa 0,5 s nach dem Öffnen eines Gesprächs. | `src/tutorial/willkommen.ts`, `src/ui/hud.ts`, `src/missions/spezial.ts`, `src/scenes/spezialMarke.ts` |
| P2-E1 | **Von Claude entschieden:** Die Begrüßung ist ein Fenster ohne Figur. Erstes Ziel ist die nächste Lehrkraft am Startpunkt. Es steht in der Auftragsleiste und als Marke auf Minimap und Karte; ein Navi-Pfeil kommt nicht dazu, weil N28 ihn außerhalb von Spezialmission und Einführung ausschließt. | `willkommen.ts`, `hud.ts` |
| P2-E2 | **Von Claude entschieden:** Das Spiel hängt „Ort: …“ an, wenn der Auftragstext das Gebäude nicht nennt. Die Auftragsdaten bleiben dadurch unverändert, und neue Missionen sind automatisch abgedeckt. | `mitGebaeude` |
| P2-E3 | **Von Claude entschieden:** Zielmarke als violette Stecknadel mit violettem Ring; Gelb und Weiß bleiben den Lehrkräften. Der Navi-Pfeil an der Figur bleibt orange. | `spezialMarke.ts` |
| P2-E4 | **Von Claude entschieden:** Die Schutzzeit gilt für L, E, Enter und Leertaste. Esc und Tippen auf die Schaltfläche wirken sofort. | `GESPRAECH_SCHUTZ_MS` |
| P2-E5 | **Von Claude entschieden:** Mit zusätzlichen Zeilen bleibt „Mission geschafft!“ länger stehen, höchstens 8 s. Bricht ein Fenster die Anzeige früh ab, kommen die Zeilen als Einblendung nach. Ränge aus Entdeckungen, freigeschaltete Belohnungsspiele und Kleidung bleiben Einblendungen. | `missionErfolg.ts`, `einblendungen.ts` |
| P2-F1 | Game Director am 30.12.2026, 11:02 UTC: „Abnehmen und mergen“ auf der Entscheidungskarte zu PR #234. Abgenommen sind damit die drei Begrüßungen und die um den Ort ergänzten Auftragstexte; der Merge ist bei grünem `CI-Ergebnis` freigegeben, eine Veröffentlichung nicht. Der Blick auf dem iPad steht aus. | `docs/pruefung/PRUEFVORLAGE_EINSTIEG.md`, `TASKS.md` |

## Rangaufstieg und Namen auf der Karte (P5, Spieltest Wurzelburg, 30.12.2026)
| ID | Entscheidung | Folge |
|---|---|---|
| P5-A1 | Auftrag des Game Directors vom 30.12.2026 (Korrekturen aus dem Spieltest Wurzelburg), Go zur Skizze am selben Tag (dort E7): Die große Karte zeigt Viertel und wichtige Gebäude, keine Straßennamen. Namen überdecken sich nicht und sind bei 1180×820 lesbar, unentdeckte Orte bleiben verborgen (N36). Der neue Rang geht nicht in der Warteschlange unter. | `src/ui/entdeckerkarte.ts`, `einblendungen.ts`, `missionErfolg.ts`, `tests/unit/kartennamen.test.ts` |
| P5-E1 | **Von Claude entschieden:** Ein neuer Rang steht im gelben Schild mit Rangabzeichen, in „Mission geschafft!“ als erste Zeile (erweitert P2), sonst als Einblendung vor allen wartenden Meldungen und mindestens 5 s. Eine gerade sichtbare Meldung wird nicht abgebrochen. | `einreihen`, `RANG_DAUER_MS` |
| P5-E2 | **Von Claude entschieden:** Auswahl der wichtigen Gebäude (12 bis 15 je Welt) nach Orientierung und Missionszielen. Nicht aufgenommen sind Räume, die erst nach einer Entdeckung offen sind, und Gebäude, die so heißen wie ein zu entdeckender Ort (Alte Werkstatt, Wasserturm, Spiegelkabinett …), auch nicht nach der Entdeckung. | `WICHTIGE_GEBAEUDE` |
| P5-E3 | **Von Claude entschieden:** Vorrang bei wenig Platz: gefundene Lehrkräfte, Viertel, Gebäude. Passt ein Gebäudename nicht ohne Überdeckung, entfällt er. Sind alle Lehrkräfte gefunden, fehlen einzelne Gebäudenamen. | `namenSetzen` |

## Repository absichern (RS, 30.12.2026, Game Director)
| ID | Entscheidung | Folge |
|---|---|---|
| RS-A1 | Auftrag des Game Directors vom 30.12.2026: Dependabot deckt zusätzlich npm ab, wöchentlich. **Ersetzt T115, soweit dort npm-Updates ausgeschlossen sind.** Die Pakete bleiben exakt gepinnt, kein Auto-Merge; jeder Update-PR braucht das Merge-Go. Tag, Zeitzone und Obergrenze (fünf offene PRs) sind wie bei den Actions gewählt. | `.github/dependabot.yml`, `TESTING.md` |
