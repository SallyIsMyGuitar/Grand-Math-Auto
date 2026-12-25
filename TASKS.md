# Offene Punkte

Schlanke Liste dessen, was am tatsächlichen Stand des Spiels noch fehlt oder geprüft werden muss. Neue Arbeit entsteht aus Aufträgen des Game Directors; erledigte Punkte werden gestrichen, die Herleitung steht in `DECISIONS.md` und `CHANGELOG.md`.

Stand: 24.12.2026

## Prüfen und abnehmen
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Geräteprofil erfassen | Gerät, iPadOS- und Safari-Version des iPad-Tests vom 24.12.2026 (IP-F1) nachtragen | `TESTING.md` |
| Quellenabgleich O14 | Amtliche PDF-Sichtprüfung der Grundlegenden Inhalte 5 und 6 | `docs/mathe/CURRICULUM_SOURCES.md` |
| Sternregel, XP und Freischaltgrenzen (SR-E1, SR-E2) | Praktische Erprobung mit Schülerinnen und Schülern; Beobachtungsbogen liegt vor (Kürzel statt Namen) | `GDD.md` 16, `docs/spiel/SPIELSYSTEM.md` |
| Quelltext-Kommentare zu NG-F1 | Hinweise „vorläufig“ und „nicht freigegeben“ in `orteWelten.ts`, `orteTermstadt.ts`, `szenen/katalog*.ts`, `geschichten.ts` und `welten34/bau.ts` bei der nächsten Codeänderung anpassen (keine Wirkung im Spiel) | `DECISIONS.md` NG-F1 |
| Figurenauswahl | Farbpalette und Frisur „Stacheln“ sowie Zubehör, Looks und Bedingungen zum Freispielen (KS-1) abnehmen, auf dem iPad ansehen | `docs/spiel/SPIELSYSTEM.md` 9b, `docs/pruefung/PRUEFVORLAGE_SPIELSYSTEM.md` |
| Gespräche Achsenburg (EZ-3) | Texte zum Achsentag und zum Burgtorschlüssel lesen und abnehmen | `src/characters/gespraeche/achsenburg.ts`, `docs/welten/WORLD_ACHSENBURG.md` 1.1 |
| Belohnungsspiele | Zeitmarken und Texte abnehmen (BS-E1) | `docs/spiel/BELOHNUNGSSPIELE.md` |
| Weitere Häuser (HB-1) | Texte der 103 neuen Figuren und Sachtexte der 25 neuen Aufträge abnehmen; Räume auf dem iPad ansehen | `docs/welten/GEBAEUDE_INNENRAEUME.md` Abschnitt HB-1 |
| Belohnungsspiele Achsenburg | Medaillengrenzen, Texte und Spielgefühl von Ballonjagd, Traubenlese und Hütchenkurs am iPad abnehmen (BS-E3) | `docs/spiel/BELOHNUNGSSPIELE.md` 8 |
| Kurierfahrten Termstadt (TK-1) | Fristen, Trinkgeldgrenzen und Texte abnehmen, auf dem iPad mit Verkehr fahren | `docs/spiel/BELOHNUNGSSPIELE.md` 9 |
| Rennen in Wurzelburg | Tempo der Gegner, Zeitmarken der Gespensterjagd und Texte auf dem iPad prüfen und abnehmen (WR) | `docs/spiel/BELOHNUNGSSPIELE.md` 10 |
| Sprechende Figuren in Zahlenheim | Texte der Personen abnehmen (EZ-2) | `docs/welten/ERZAEHLGERUEST.md` |
| Sprechende Figuren in Termstadt | Texte der Personen abnehmen (EZ-T) | `src/characters/gespraeche/termstadt.ts` |
| Gebäude mit Zweck | Namen und Begrüßungen der 16 neuen Gebäude und der drei zusätzlichen Personen in den Spezialräumen abnehmen; Räume ansehen (Aufträge abgenommen, LA-F1) | `docs/welten/GEBAEUDE_INNENRAEUME.md` Abschnitt GZ |
| Neue Gebäude in Achsenburg und Wurzelburg (GO-1, GO-2) | Räume ansehen, Texte der Personen und die 26 Aufträge abnehmen | `docs/welten/GEBAEUDE_INNENRAEUME.md` Abschnitt GO |

## Freigabe für den Schuleinsatz
Alle offenen Schritte bis zur Freigabe stehen geordnet in `docs/betrieb/RELEASE_CHECKLISTE.md`.

## Technik
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Befunde des Codex-Reviews | Unabhängiger Abschlussreview vom 22.12.2026 (Stand `d0a83bf`) liegt vor: für den regulären Schuleinsatz noch nicht geeignet. Alle Befunde sind bearbeitet (T01, D01 bis D03: CR-1 bis CR-4; M01 bis M05: CR-M1 bis CR-M3, fachlich abgenommen mit CR-F1; S01, S02, B01, B02: `CHANGELOG.md`). Nachgeprüft durch eine zweite Claude-Sitzung (ST-6); eine Nachprüfung durch Codex oder eine andere unabhängige Stelle steht aus | `DECISIONS.md`, MB-A1 |

## Welt und Gestaltung
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Abnahme BE-1 bis BE-3 | Traktor, Tiere, Tiersätze, Zug, Vögel, Kleinanimationen ansehen (Texte der Begebenheiten BE-4 abgenommen, BE-F1) | `docs/welten/LEBENDIGE_WELT.md` 12 |
| Abnahme ZB-1 | Marktwaren, Brunnen, Wimpel, Schirme und Maibaum in der Altstadt Zahlenheims ansehen | `docs/welten/LEBENDIGE_WELT.md` 15 |
| Abnahme ZB-2 | Stadtparkteich, Sprungturm, Schirme und Hüpfkästchen in Zahlenheim ansehen | `docs/welten/LEBENDIGE_WELT.md` 15 |
| Abnahme ZB-3 | Weiher, Hühner, Grenzstein, Fernrohr und Einkaufswagen in Zahlenheim ansehen | `docs/welten/LEBENDIGE_WELT.md` 15 |
| Abnahme IM-1 | Bewegte Wahrzeichen der Welten 2 bis 4 ansehen | `docs/welten/LEBENDIGE_WELT.md` 13 |
| Abnahme IM-2 | Fähre, Hafen und Badesee in Termstadt ansehen | `docs/welten/LEBENDIGE_WELT.md` 13.2 |
| Abnahme AL-1 bis AL-5 | Alle Stadtabschnitte in Achsenburg ansehen, Bildrate auf dem iPad | `docs/welten/LEBENDIGE_WELT.md` 17 |
| Abnahme IM-3 | Festplätze, Weinberge, Wurzelwald, See und Gärten ansehen | `docs/welten/LEBENDIGE_WELT.md` 13.3 |
| Abnahme WL-1 bis WL-6 | Belebte Stadtabschnitte Wurzelburgs ansehen, Bildrate auf dem iPad prüfen (Kirmes, Wurzelplatz, Strandbad) | `docs/welten/LEBENDIGE_WELT.md` 14 |
| Abnahme LB-1 | Ladebildschirm auf dem iPad ansehen (Safari, erster Aufruf ohne Cache) | `DECISIONS.md` LB |
| Abnahme TB-1 | Termstadt: Markt auf dem x-Platz, Kirchhof und Hinterhof ansehen, Bildrate am iPad | `docs/welten/LEBENDIGE_WELT.md` 16.1 |
| Abnahme TB-2 | Termstadt: Volksfest im Auwaldpark ansehen, Bildrate am iPad | `docs/welten/LEBENDIGE_WELT.md` 16.2 |
| Abnahme TB-3 | Termstadt: Bahnsteig, Bahnhofplatz, Taxistand und Bahnhofsgarten ansehen | `docs/welten/LEBENDIGE_WELT.md` 16.3 |
| Abnahme TB-4 | Termstadt: Strand, Volleyball, Eiswagen und Tribünen ansehen | `docs/welten/LEBENDIGE_WELT.md` 16.4 |
| Abnahme TB-5 | Termstadt: Baustelle, Pausenhof und Spielplatz ansehen | `docs/welten/LEBENDIGE_WELT.md` 16.5 |
| Abnahme TB-6 | Termstadt: Fischmarkt, Containerhof, Werkhof und Ritterlager ansehen | `docs/welten/LEBENDIGE_WELT.md` 16.6 |
| Abnahme TB-7 | Termstadt: Bildrate am Volksfest und an der Kirmes auf dem iPad | `docs/welten/LEBENDIGE_WELT.md` 16.7 |
| Abnahme TO-4 | Neue Geräusche am iPad anhören: Lautstärke im Verhältnis zur Musik, Motoren, Schritte, Ortsgeräusche, Bildrate, Ton nach Bildschirmsperre | `DECISIONS.md` TO-4 |

## Welt 2 Termstadt
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Texte Termstadt | Begrüßungen, Buchhinweise und Namen der vier neuen Lehrkräfte abnehmen | `src/characters/termstadt.ts`, `src/progress/texte.ts` |
| Offen aus W2-7 und W2-9 | eigene Belohnungsspiele | `docs/welten/WORLD_TERMSTADT.md` 11 |
| Gebäude und Orte abnehmen (W2-7, W2-8) | Räume, besondere Orte und Begrüßungen ansehen; Personenaufträge und Spezialmissionen sind abgenommen (LA-F1) | `docs/pruefung/PRUEFVORLAGE_TERMSTADT.md` |

## Welten 3 und 4 Achsenburg und Wurzelburg
| Punkt | Worum es geht | Verweis |
|---|---|---|
| Abnahme Achsenburg und Wurzelburg | Rundgang des Game Directors (Karten, Räume, Orte, Begrüßungen; Aufträge und Spezialmissionen sind abgenommen, LA-F1) | `DECISIONS.md` W34-A3, W34-S2, `docs/pruefung/PRUEFVORLAGE_WELTEN34.md` |

## Organisation und Datenschutz
| Punkt | Worum es geht | Verweis |
|---|---|---|
| KDG-Bewertung | Hosting und Schuleinsatz mit dem Datenschutzbeauftragten abstimmen (K-G) | `docs/betrieb/DATENSCHUTZ.md` |
| Impressum und Datenschutzhinweise | Klären, ob das Angebot ohne Impressum und ohne Nennung des Verantwortlichen betrieben werden darf oder ein anderer Träger es übernimmt (RT-E4); Texte rechtlich prüfen lassen | `docs/betrieb/DATENSCHUTZ.md` |
| Rechte und Einwilligungen | Titelbild, Logo, Namensprüfung vor einer Veröffentlichung für Schulen | `docs/grafik/ASSET_PRODUCTION.md` |
