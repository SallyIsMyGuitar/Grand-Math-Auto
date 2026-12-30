# Spielsystem Zahlenheim (SP-0)

**Stand:** 20.12.2026 · **Status:** Entscheidungen S-E0 bis S-E7 vom Game Director getroffen (`DECISIONS.md`, Abschnitt „Spielsystem“); Pakete SP-0 bis SP-8 umgesetzt und gemergt, Prüfvorlagen abgenommen (S-F1, SM-F1). Spätere Ergänzungen (Navi, Begebenheiten, Belohnungsspiele) stehen in den jeweiligen Abschnitten. Teildokument des GDD (Abschnitte 6.4, 8, 9, 12, 14.3, 14.4).

Ist-Stand, Zielkonzept und offene Punkte sind getrennt. Geplante Funktionen gelten erst nach dem Merge des jeweiligen Pakets als implementiert.

## 1. Ist-Stand vor SP-1 (`main` @ `b87b658`)
- Wiederholbare Mathematikaufträge bei allen acht Lehrkräften auf Stufe 1, außer Herrn Winkel und Frau Zufall (keine Generatoren). Aufträge der Aufgaben-NPCs und Marktverkäufer ohne Stern (G-E4).
- `evaluateMission` berechnet XP und Stern für die Ergebnisübersicht; **nichts wird gespeichert**. Werte in `src/missions/balancing.ts` als vorläufig gekennzeichnet.
- `GameCore.discoveredTeacherIds` merkt sich angesprochene Lehrkräfte nur für die laufende Sitzung („Neu entdeckt!“ im Dialog).
- Orte in `src/world/maps/zahlenheim/orte.ts`: acht Lehrkraftstandorte, fünf besondere Orte, ein Missionsort (Laboreingang), sieben freiwillige Entdeckungsorte, jeweils mit Koordinaten; keine Entdeckungslogik.
- Alte Werkstatt, Labor und Eiskeller sind geschlossene Gebäude (G-E3).
- Kein Fortschrittsmodell, kein Spielstandscode, kein Abenteuerbuch, keine Entdeckerkarte, keine Spezialmissionen, kein Meisterabzeichen. Das HUD hat eine Minimap.

## 2. Entscheidungen (Kurzfassung)
| ID | Inhalt |
|---|---|
| S-E0 | Auftrag „Kompletter Abschnitt Spielsystem bitte umsetzen“ (16.12.2026), umgesetzt in SP-0 bis SP-8. |
| S-E1 | XP und Ranggrenzen endgültig (Abschnitt 3). |
| S-E2 | Spielstandscode kurz mit Prüfsumme (Abschnitt 4). |
| S-E3 | K-E: Tab-Sicherung im `sessionStorage` plus Code (Abschnitt 4.4). |
| S-E4 | K-G: Code wird von den Schülerinnen und Schülern selbst ohne Namen abgelegt (`docs/betrieb/DATENSCHUTZ.md`). |
| S-E5 | K-C: Spezialmissionen als Wege in der Welt (Abschnitt 7). |
| S-E6 | Spezialmissionen: Abschluss zählt, 100 XP, Aufgaben der Stufe 1 (Abschnitt 7.3). |
| S-E7 | K-B: Minimap bleibt und zeigt aktive Missionsziele (Abschnitt 6). |

## 3. XP, Ränge, Sterne (SP-1)
### 3.1 XP (S-E1)
| Quelle | XP |
|---|---:|
| Aufgabe richtig im ersten Versuch ohne Hilfe | 10 · Stufe |
| Aufgabe nach Korrektur oder Hinweis richtig | 5 · Stufe |
| Aufgabe mit Musterlösung | 2 · Stufe |
| Spezialmission abgeschlossen (einmalig) | 100 |
| Weitere Geschichte abgeschlossen (einmalig, GE-1) | 50 |
| Besonderer Ort entdeckt (einmalig) | 50 |
| Freiwilliger Entdeckungsort entdeckt (einmalig) | 20 |
| Erstes Tor der Spielfigur beim Fußballspiel (einmalig, FB-E1) | 30 |
| Lehrkraft entdeckt | 0 |

XP werden nur bei vollständig abgeschlossener Mission gutgeschrieben; ein Abbruch bringt nichts (N61). Missionen bleiben wiederholbar und bringen jedes Mal XP. Aufträge ohne Stern (Aufgaben-NPCs, Markt) bringen XP. Ein globales XP-Konto über alle Welten (N40).

### 3.2 Ränge (S-E1)
| Rang | Titel | ab XP |
|---:|---|---:|
| 1 | Neuling | 0 |
| 2 | Spurensucher | 100 |
| 3 | Entdecker | 400 |
| 4 | Abenteurer | 1 000 |
| 5 | Tüftler | 2 200 |
| 6 | Knobler | 4 000 |
| 7 | Könner | 7 000 |
| 8 | Experte | 12 000 |
| 9 | Meister | 20 000 |
| 10 | Legende | 32 000 |

Abschätzung: alle Sterne Zahlenheims im Standardauftrag und alle einmaligen Belohnungen ≈ 3 500–4 000 XP (Rang 5–6; Modellrechnung vom 23.12.2026 mit angenommenen Lernprofilen), mit Aufträgen der Gebäude und des Markts mehr. Ränge sperren nichts (N25).

### 3.3 Sterne und Freischaltung
- Drei Sterne je Lehrkraft und Welt, je Stufe einer (N14). Stern bei 2 von 3, 4 von 5 bzw. 8 von 10 geschafften Aufgaben (SR-E1, GDD 7.4): ohne Musterlösung und mit höchstens einem Fehlversuch gelöst, Hinweise erlaubt, bei Auswahlaufgaben zählt nur die erste Antwort. Nur bei Aufträgen von Lehrkräften.
- Stufe 1 ist immer wählbar; Stufe n + 1 nach dem Stern auf Stufe n (GDD 7.4 „Schwierigkeitsaufstiege“). Stufenwahl im Annahmedialog als Zeile über der Größenwahl; gesperrte Stufen sichtbar mit Hinweis.
- Die Spezialmission einer Lehrkraft wird mit ihrem ersten Stern freigeschaltet (N38).
- Rezepte der Stufen 2 und 3 entstehen im Thread „Stufen 2 und 3“; das Fortschrittsmodell nimmt jede Stufe, für die ein angebotenes Rezept existiert.

## 4. Spielstandscode (SP-2)
### 4.1 Inhalt (N86, N87)
Version; XP; je Lehrkraft der Welt: entdeckt, drei Sterne, Spezialmission abgeschlossen; je Entdeckungsort (5 besondere, 7 freiwillige): entdeckt; Auszeichnung „Volltreffer“ (FB-E1); beste Medaille je Belohnungsspiel (BS-E1, Version 3); Aussehen der Spielfigur (FA-E5, Version 4, und KS-1, Version 5, nur Auswahlnummern). Nicht enthalten: Position, Fahrzeuge, laufende Mission, Einstellungen, Namen oder sonstige personenbezogene Daten (N89). Meisterabzeichen und Rang werden abgeleitet, nicht gespeichert.

### 4.2 Format (S-E2)
- Bitfolge Version 2: Version (8 Bit), XP (20 Bit, Obergrenze 1 048 575), Zahlenheim: 8 × (1 + 3 + 1) Bit Lehrkräfte, 12 Bit Orte, 4 Bit Auszeichnungen (Volltreffer, 3 reserviert); Prüfsumme CRC-16 über die Nutzdaten; zusammen 100 Bit = 20 Zeichen. Codes der Version 1 (ohne Auszeichnungsbits, bis 17.12.2026) werden weiter gelesen. Erweiterung für weitere Welten über eine neue Version.
- Version 3 (BS-E1, `docs/spiel/BELOHNUNGSSPIELE.md` 4): zusätzlich 8 Bit „Begebenheiten“ (BE-4: 6 Bit erledigte Begebenheiten in Katalogreihenfolge, 2 reserviert) und 4 × 2 Bit Medaillen; 120 Bit = 24 Zeichen in sechs Vierergruppen. Wird nur geschrieben, wenn eine Medaille oder eine erledigte Begebenheit vorliegt; sonst bleibt Version 2.
- Version 4 (FA-E5): die 100 Bit der Version 3, dazu 18 Bit Spielfigur (Geschlecht 1, Frisur 3, Haut 2, Haar 3, Oberteil 3, Hose 3, Schuhe 3 Bit; Reihenfolge `FIGUR_FELDER`) und 4 reservierte Bit; 140 Bit = 28 Zeichen in sieben Vierergruppen. Wird nur bei einer eigenen Figur geschrieben; Codes der Versionen 1–3 laden die Standardfigur.
- Version 5 (W2-E3): die 84 Bit der Version 2, 8 Inhaltsbits (Zusatz, Spielfigur, Termstadt, Achsenburg, Wurzelburg, Begebenheiten der Welten 2 bis 4, weitere Geschichten, Ausstattung der Spielfigur), danach nur die angekündigten Teile: Zusatz 16 Bit wie Version 3, Spielfigur 18 Bit, Begebenheiten der Welten 2 bis 4 18 Bit (IM-4), weitere Geschichten 20 Bit (GE-1, je Welt fünf Plätze), Ausstattung 28 Bit (KS-1: 22 Bit in der Reihenfolge `AUSSTATTUNG_FELDER`, 6 reserviert; unbekannte Teile werden weggelassen), je Welt Lehrkräfte × 5 Bit und Orte mit festen Plätzen (`WELT_PLAETZE`); auf volle Vierergruppen aufgefüllt. Nur bei Fortschritt außerhalb Zahlenheims mit einer weiteren Geschichte oder mit Ausstattung (dann mindestens 32 Zeichen). Alle Inhaltsbits sind vergeben, ein weiterer Block braucht Version 6; mit Termstadt 40 bis 48 Zeichen.
- Version 6 (BS-2): wie Version 5, dazu nach den Inhaltsbits 8 weitere Inhaltsbits (Bit 1 gesetzt, 7 reserviert) und 24 Bit Medaillen der Welten 2 bis 4 (je Welt vier Plätze zu 2 Bit, Reihenfolge `WELT_BELOHNUNGEN`). Entsteht nur mit einer Medaille aus diesen Welten; Codes der Versionen 1 bis 5 bleiben lesbar.
- Darstellung in Crockford-Base32 (ohne I, L, O, U), Vierergruppen mit Bindestrich, Präfix `GMA`: z. B. `GMA-1A2B-…`. Eingabe toleriert Klein- und Großschreibung, Leerzeichen, fehlende Bindestriche sowie O→0 und I/L→1.
- Prüfsumme erkennt Tippfehler; kein Manipulationsschutz (ohne Server ohnehin nicht möglich).
- Unbekannte Version oder falsche Prüfsumme: verständliche Meldung, nichts wird übernommen.

### 4.3 Bedienung
- Spielmenü: „Spielstand sichern“ zeigt den Code groß und gegliedert, Knopf „Kopieren“ (Zwischenablage, Rückfall: Text markieren) und den Hinweis, den Code ohne Namen in der Notizen-App, als Foto oder im Heft aufzubewahren (S-E4).
- Gesichert (SV-E1): Das Anzeigen allein sichert nichts. Der Stand gilt erst nach gelungenem Kopieren oder nach „Ich habe den Code notiert“ als gesichert; der Bereich zeigt das an. Ändert sich der Fortschritt bei offenem Code (Figur ändern), wird der Code sofort erneuert (SV-E2).
- Startbildschirm: „Spielstand laden“ mit Eingabefeld; ein gültiger Code ersetzt den Fortschritt dieser Sitzung, bei ungesichertem Fortschritt erst nach Bestätigung. Die Bestätigung gilt nur für den Code und den Stand, zu denen die Warnung erschien; sie verfällt beim Ändern des Codes und beim Schließen von Formular oder Auswahl (AR-S02).
- Nach dem Laden beginnt jede Welt neu wie in einem neuen Tab, auch die zuvor geöffnete: Startposition, kein laufender Auftrag, keine laufende Spezialmission, keine begonnene Einführung (AR-S01). Ohne Ladevorgang wird dieselbe Welt unverändert fortgesetzt.
- Erinnerung (N88): Nach jedem neuen Stern, jeder Spezialmission und jedem Rangaufstieg erscheint in der Einblendung der Zusatz „Spielstand im Menü sichern“. Im Menü ist ungesicherter Fortschritt markiert.

### 4.4 Ungesicherter Fortschritt (S-E3, K-E)
- Der Fortschritt wird bei jeder Änderung zusätzlich im `sessionStorage` des Tabs abgelegt (Schlüssel `gma.sitzung`, Inhalt = Spielstandscode). Er übersteht Neuladen und in der Regel das Verwerfen eines Hintergrund-Tabs durch iPadOS, verfällt beim Schließen des Tabs. Auf dem iPad zu prüfen.
- Kein `localStorage`, keine Cookies, keine dauerhafte Speicherung (N21).
- Beim Verlassen der Seite mit ungesichertem Fortschritt fragt der Browser nach (`beforeunload`), soweit er das zulässt.
- „Spielende“ (N88) ist in der Web-App jeder Weg aus dem Spiel; die Erinnerung erfolgt deshalb laufend (4.3), nicht erst am Ende.

### 4.5 Neu beginnen (NB-E1 bis NB-E4, 21.12.2026)
- Im Menü steht ganz unten, abgesetzt von den übrigen Knöpfen, „Neu beginnen“ (Nebenaktion, rote Schrift).
- Der erste Tipp öffnet die Sicherheitsabfrage „Wirklich von vorne beginnen?“. Sie enthält eine Aufzählung, was gelöscht wird, den Hinweis, vorher den Spielstandscode zu notieren, den aktuellen Code mit „Code kopieren“, bei ungesichertem Fortschritt eine zusätzliche Warnung sowie „Abbrechen“ (hat den Fokus) und „Ja, alles löschen“ (rot). Das Anzeigen des Codes vermerkt den Stand nicht als gesichert, gelungenes Kopieren schon (SV-E1). Beim erneuten Öffnen des Menüs ist die Abfrage zu. Alle Knöpfe sind mindestens 48 px hoch.
- „Ja, alles löschen“ setzt den gesamten Fortschritt aller Welten zurück (ein Spielstand, ein Code, NB-E1). Gelöscht werden die Tab-Sicherung (`gma.sitzung`, `gma.sitzung.gesichert`) und die Tutorial-Merker (`gma.tutorial`, `gma.tutorial.hinweise`, `gma.tutorial.buch`). Danach lädt die Seite ohne Rückfrage neu, sodass Weltzustand, laufende Spezialmissionen und Belohnungsspiele verschwinden. Es folgt die Weltenauswahl (NB-E4), und Welt 1 beginnt mit dem Tutorial (NB-E2).
- Umsetzung: `src/ui/neuBeginnen.ts` (`spielNeuBeginnen`), `sitzungLoeschen` (`src/progress/sitzung.ts`), `merkerLoeschen` (`src/tutorial/merker.ts`), Menü in `src/ui/hud.ts`, CSS in `src/ui/spielsystem.css`. Tests: `tests/unit/neu-beginnen.test.ts`, `tests/e2e/cross/spielsystem-neubeginn.spec.ts`.

## 5. Entdeckungen und Einblendungen (SP-3)
- Lehrkraft: entdeckt beim ersten Gespräch (wie bisher `firstDiscovery`), jetzt im Fortschritt gespeichert.
- Orte: entdeckt, wenn die Spielfigur (zu Fuß oder im Fahrzeug) in den Umkreis von 72 px kommt. Der Marktbrunnen liegt am Startpunkt und wird deshalb gleich zu Beginn entdeckt (erste Einblendung). Unterirdischer Raum und Geheimes Forschungslabor erst nach gelöstem Zugangsrätsel (Abschnitt 7.4).
- Unentdeckte besondere Orte und Entdeckungsorte haben keine sichtbare Markierung in der Welt.
- Einblendung oben mittig, 3 bis 8 s je nach Textlänge (BA-4), nicht während eines Overlays (wird danach gezeigt): „Neuer Ort entdeckt: …“, „Stern erhalten: …“, „Neuer Rang: …“, „Spezialmission freigeschaltet: …“, „Meisterabzeichen <Welt>!“ und „Gesamtauszeichnung: alle vier Meisterabzeichen!“ (N82, MB-1), „Tor! Auszeichnung „Volltreffer““ mit „+30 XP“ beim ersten und „Tor!“ bei jedem weiteren Tor der Spielfigur (FB-E1). `role="status"`, keine Pause. Ein neuer Rang ist hervorgehoben (gelbes Schild mit Rangabzeichen), steht vor allen wartenden Meldungen und bleibt mindestens 5 s; in „Mission geschafft!“ ist er die erste Zeile (P5).
- Erfolgsanimation (EA-1): Nach einem abgeschlossenen Auftrag oder einer Spezialmission (nach dem Finale) erscheint in der Welt etwa 4 s lang groß „MISSION GESCHAFFT!“ mit Titel und hochzählenden XP. Keine Pause, keine Bedienung; öffnet sich ein Overlay, endet sie ohne Wiederholung. Stern, freigeschaltete Spezialmission und Rang dieses Abschlusses stehen als Zeilen darin (P2, dann bis 8 s); bei frühem Abbruch folgen sie als Einblendung. Übrige Einblendungen folgen danach.

## 6. Abenteuerbuch und Entdeckerkarte (SP-4, SP-5)
- HUD-Knopf „Buch“ neben „Menü“, Taste P (auch B); O (auch M) öffnet die Karte. Öffnen pausiert die Welt (N83) über den gemeinsamen Pausenmechanismus des HUD; Fokusfalle, Esc schließt.
- Reiter: **Übersicht** (Rang mit Titel, XP, Fortschritt bis zum nächsten Rang, Sterne x/24, Orte x/5 und x/7, Spezialmissionen x/8), **Lehrkräfte** (entdeckt: Porträt, Name, Spezialgebiet, Sterne je Stufe, Spezialmission gesperrt/frei/abgeschlossen; unentdeckt: Silhouette, „?“ und Rätselhinweis, N78), **Orte** (entdeckt: Name, kurze Beschreibung; unentdeckt: „???“), **Karte** (Entdeckerkarte), **Auszeichnungen** (zehn Ränge, Meisterabzeichen je bekannter Welt mit vier Bedingungen, Gesamtauszeichnung „x von 4“ (MB-1), besondere Auszeichnung „Volltreffer“, FB-E1).
- Tor beim Fußballspiel (FB-E1): Ein Tor zählt für die Spielfigur, wenn sie den Ball zuletzt berührt hat (beide Tore; ein Abpraller an der Bande ändert daran nichts, ein Schuss eines Fußballers danach schon). Das erste Tor bringt einmalig 30 XP und die Auszeichnung „Volltreffer“; weitere Tore nur die Einblendung „Tor!“. Volltreffer zählt nicht zum Meisterabzeichen.
- XP und Rang erscheinen nur im Abenteuerbuch und in Einblendungen (N27).
- Entdeckerkarte: Straßen und Gebäude von Anfang an; eigene Position, entdeckte Lehrkräfte, entdeckte Orte, aktive Missionsziele (N80). Unentdeckte Standorte nie sichtbar. Dazu die Namen der Viertel und wichtiger Gebäude (P5, `WICHTIGE_GEBAEUDE`), ohne Überdeckung untereinander und mit den Marken; Vorrang haben gefundene Lehrkräfte, dann Viertel, dann Gebäude.
- Minimap (S-E7): bleibt; zeigt zusätzlich aktive Missionsziele als Marken, nur solange die Mission läuft. Seit ZW-E1 (19.12.2026) zeigen Minimap und Entdeckerkarte während einer Spezialmission zusätzlich die Route des Navis (Abschnitt 7.8); für andere Aufträge gibt es weiterhin keine Pfeile und keine Route.
- Texte zur Abnahme durch den Game Director: acht Rätselhinweise für unentdeckte Lehrkräfte, zwölf Ortsbeschreibungen.

## 7. Spezialmissionen und Mechanik (SP-6, SP-7)
### 7.1 Ablauf
- Freigeschaltet nach dem ersten Stern der Lehrkraft; Angebot im Dialog der Lehrkraft als eigener Block unter dem Mathematikauftrag. Höchstens eine aktive Mission insgesamt (N59).
- Eine Spezialmission ist eine feste Folge von Schritten. Ein Schritt hat ein Ziel in der Welt und optional Aufgaben (Aufgabenoverlay wie gewohnt, Hilfen, Musterlösung).
- Abbruch jederzeit über das Spielmenü („Spezialmission abbrechen“) oder bei der Lehrkraft; danach erneut startbar (N63). Fortschritt innerhalb einer Spezialmission wird nicht gespeichert (N87).

### 7.2 Schrittarten (S-E5, K-C)
| Typ | Mechanik |
|---|---|
| Liefern | Abholen am Ort A und Abgeben am Ort B geschehen automatisch beim Hinkommen (kein Inventar, N64). |
| Suchen | Suchkreis (Radius etwa 200 px) auf Minimap und Entdeckerkarte; der Gegenstand ist in der Welt sichtbar und wird beim Hinkommen gefunden. |
| Erkunden | Markierter Ort; erreicht beim Hinkommen. |
| Rätsel | Aufgabenfolge vor Ort; „öffnet“ etwas bei vollständiger Bearbeitung. |
| Mathematik | Aufgabenfolge bei der Lehrkraft. |

Ziele erscheinen als temporäre Marken auf Minimap und Entdeckerkarte. Beim Erreichen eines Ziels mit Aufgaben öffnet sich das Aufgabenoverlay automatisch.

### 7.3 Wertung (S-E6)
- Keine Größen- und Stufenwahl; Aufgaben aus den Generatoren der Stufe 1 der Lehrkraft; jede Aufgabe muss bearbeitet werden (auch mit Musterlösung).
- Abgeschlossen ist die Mission mit dem letzten Schritt, ohne Mindestleistung. Belohnung: 100 XP einmalig, Eintrag im Abenteuerbuch. Bei Wiederholung nach Abschluss nicht erneut angeboten.

### 7.3a Kernaufgaben (QM-D1, 28.12.2026, freigegeben mit QM-F1)
- Jede der 56 Spezialmissionen und 14 Geschichten enthält mindestens eine Kernaufgabe: Die Spielerin oder der Spieler berechnet die Größe, von der die Handlung abhängt, mit den Zahlen aus dem Dialog. Dazu kommen Übungsaufgaben aus den Stufe-1-Familien.
- Das Ergebnis nennt vorher niemand; Finale und Abenteuerbuch greifen es auf. Hinweise, Musterlösung und Belohnung wie bisher.
- Quelle: `src/missions/kernaufgaben/`; Prüfvorlage `docs/pruefung/PRUEFVORLAGE_KERNAUFGABEN.md`, neu erzeugen mit `node scripts/geschichtenvorlage.mjs <zieldatei>`.

### 7.4 Besondere Orte
| Ort | Zugang |
|---|---|
| Versteckter Hinterhof, Geheimer Aussichtspunkt, Verlassene Werkstatt | Auffinden (Umkreis) |
| Unterirdischer Raum (Eiskeller) | Zugangsrätsel an der Tür: drei Aufgaben (Stufe 1, gemischte Familien mit freigegebenen Rezepten), danach entdeckt |
| Geheimes Forschungslabor | Zugangsrätsel am Laboreingang in der Waldlichtung, drei Aufgaben, danach entdeckt |

Zugangsrätsel sind keine Missionen mit Stern; abbrechbar, beliebig oft startbar, bis sie gelöst sind. Seit SM-E1 sind Eiskeller, Labor und Alte Werkstatt betretbare Räume, sobald ihr Ort entdeckt ist (Abschnitt 7.7).

### 7.6 Umsetzung SP-6 (Ist)
- Schrittmotor `src/missions/spezial.ts` (`SpezialMotor`): Ziel erreicht im Umkreis von 56 px (zu Fuß oder im Auto); Aufgabenschritte starten beim Hineinkommen ins Ziel, nach einem Abbruch erst beim nächsten Hineinkommen. Suchkreis 200 px, gegenüber dem Fundort fest versetzt; der Gegenstand ist als Kiste sichtbar. Ziele als temporäre Marken (SP-5).
- Start im Dialog der Lehrkraft (Block „Spezialmission“), Abbruch dort oder im Menü. Nichts wird gespeichert; Neuladen beginnt von vorn.
- Zugangsrätsel `src/missions/zugang.ts`: Türen „Alte Kellertür“ und „Verschlossener Laboreingang“ (Aktion „Untersuchen“, nicht auf der Minimap). Drei Aufgaben aus drei verschiedenen freigegebenen Familien der Stufe 1: Eiskeller M05-INT-01, M05-GRO-02, M06-FRAC-01; Labor M06-ALG-01, M06-PROP-01, M05-GEO-01.
- **Bestätigt (S-F1):** Aufgaben in Zugangsrätseln und Spezialmissionen bringen keine Aufgaben-XP; es gilt nur die feste Belohnung (50 bzw. 100 XP). Die Abschlussübersicht sagt das.
- Werkstatt: wird wie Hinterhof und Aussichtspunkt durch Auffinden entdeckt (SP-3).
- Texte der Türen und Rezepte abgenommen (S-F1).

### 7.5 Die acht Spezialmissionen (SP-7, abgenommen S-F1)
Titel und Handlung nach GDD 14.3. Jede Mission erhält bis zur Abnahme `offered: false` und eine Prüfvorlage. Herr Winkel und Frau Zufall folgen, sobald ihre Generatoren freigegeben sind.

Ist (SP-7, Paket A): sechs Entwürfe in `src/missions/spezialKatalog.ts` (Ziffer, Bruchmann, Komma, Maß, Kubik, Unbekannt), je drei bis vier Schritte und drei bis vier Aufgaben aus den freigegebenen Stufe-1-Familien der Lehrkraft. Alle Ziele im Freien, zu Fuß erreichbar, abseits der Türen. Prüfvorlage: `docs/pruefung/PRUEFVORLAGE_SPIELSYSTEM.md` (auch Zugangsrätsel und Texte des Abenteuerbuchs).

Ist (SP-7, Paket B): „Alles krumm!“ (Herr Winkel: Rathaus, alte Linde) und „Der verschwundene Würfel“ (Frau Zufall: Sportgelände, Vereinsheim) mit den seit ZW-F1 freigegebenen Stufe-1-Familien, Damit sind alle acht Spezialmissionen angelegt.

Ist (S-F1, 17.12.2026): Prüfvorlage abgenommen, alle acht Spezialmissionen werden angeboten (`offered: true`).

### 7.7 Ausbau mit Innenräumen (SM-E1 bis SM-E4, abgenommen SM-F1)
- **Ziele in Gebäuden (SM-E1):** Ortsangabe `{ npc }` = Person aus dem Gebäudekatalog. Der Motor löst sie auf den Standort der Person im Raum auf (`raumZielpunkt`); die Marke auf Minimap und Entdeckerkarte steht vor der ersten Außentür, ohne Suchkreis. Gesuchte Gegenstände liegen neben der Person. Der Schrittmotor läuft auch im Innenraum. Jede der acht Missionen führt in mindestens ein Gebäude; Ablauf und Texte in `docs/pruefung/PRUEFVORLAGE_SPEZIALMISSIONEN.md`.
- **Besondere Räume (SM-E1):** `innen-alte-werkstatt`, `innen-eiskeller`, `innen-labor` im Gebäudekatalog mit `sperrOrt`; je eine Gesprächsperson ohne Auftrag. `GameCore.gesperrteRaeume` hält die Tür verschlossen, bis der Ort im Fortschritt entdeckt ist; die Anwendung öffnet einen Raum zusätzlich, solange ein Schritt der laufenden Spezialmission hineinführt (`SpezialMotor.zielRaeume`). „Das Geheimlabor“ endet im Labor.
- **Markierung (SM-E2, SM-E3):** goldener Stern mit Ausrufezeichen über Lehrkräften mit startbarer Spezialmission; orangefarbener Pfeil mit Ring am genauen Zielpunkt des laufenden Schritts (nicht bei Suchzielen). `src/scenes/spezialMarke.ts`.
- **Zwischendialoge (SM-E4):** `gespraech` (am Ziel, bei Liefern beim Abgeben) und `abholGespraech` je Schritt. Das HUD zeigt sie als eigenes Fenster mit „Weiter“ (auch Esc), die Welt pausiert; danach Abholen, Aufgaben oder nächster Schritt. Nach abgebrochenen Aufgaben erscheint das Gespräch nicht noch einmal.
- Mathematik unverändert: dieselben Familien und Aufgabenzahlen wie in der abgenommenen Fassung (S-F1).

### 7.8 Navi zum Missionsziel (ZW-E1, 19.12.2026)
Befund (19.12.2026): Der Schrittmotor lief in allen acht Missionen, aber der nächste Auftrag stand nur wenige Sekunden in einer Einblendung, die Minimap-Marke war klein, und zwei Ziele lagen hinter Hindernissen (Rathaus-Westtür hinter dem Obststand des Wochenmarkts, Laboreingang im umzäunten Bibliotheksgarten). Der Game Director hat „Navi komplett“ gewählt.
- **Auftragsleiste:** oben links unter dem Weltnamen, solange eine Spezialmission läuft: Titel, „Schritt x von n“, aktueller Auftrag. Liegt das Ziel in einem Gebäude und nennt der Text es nicht, folgt „Ort: …“ (P2). Tippen öffnet das Abenteuerbuch auf der Karte. Veraltete Schritt-Einblendungen, die sich während der Aufgaben angesammelt haben, werden durch die neue ersetzt.
- **Route:** `src/game/navi.ts` rechnet auf einem Belegungsraster der Spielfigur (8 px, Kartenkollision plus Händler am Wochenmarkt) ein Entfernungsfeld zum Ziel und daraus die Route. Minimap und Entdeckerkarte zeigen sie als orange Linie; die Zielmarke liegt obenauf, mit hellem Hof, auf der Minimap leicht pulsierend.
- **Navi-Pfeil:** kreist um die Spielfigur bzw. ihr Fahrzeug und zeigt entlang der Route (fernster frei erreichbarer Routenpunkt bis 56 px voraus), vor einer Tür in die Tür hinein. Im falschen Innenraum zeigt er zum Ausgang, im Zielraum zur Person, jeweils um die Einrichtung herum (DP-1). Kein Pfeil am Ziel, während einer Pause und innerhalb eines Suchkreises (gesucht wird selbst). `src/scenes/naviPfeil.ts`.
- **Tür des Zielgebäudes:** Bei mehreren Türen gilt die mit dem meisten Platz davor (`Navi.besteTuer`), beim Rathaus also die Osttür. Minimap-Marke, Route und Türmarke in der Welt (violette Stecknadel mit Ring über der Tür, P2) zeigen dieselbe Tür.
- Im Fahrzeug folgt die Route Wegen für Fußgänger (Näherung).
- Tests: `tests/unit/navi.test.ts` spielt alle acht Missionen durch, wobei die Spielfigur nur dem Navi-Pfeil folgt (echte Kollision, Türen beim Draufgehen, kein Teleport); E2E `spielsystem-navi.spec.ts` folgt dem Pfeil mit der Tastatur in die Schule.

### 7.9 Geschichten (SG-E1 bis SG-E6, 20.12.2026, Entwurf)
- Jede der acht Missionen erzählt eine in sich geschlossene Geschichte: Ausgangsproblem in der Einleitung, Spur über mindestens drei Schauplätze, Wendung, Mathematik als Schlüssel, Auflösung im Finale. Titel und Eigenarten bleiben (N44, N45). Texte und Abläufe: `docs/pruefung/PRUEFVORLAGE_SPEZIALMISSIONEN.md` (zur Abnahme).
- **Szenen (SG-E3):** `gespraech` und `abholGespraech` nehmen eine oder mehrere Zeilen (`Szene`); jede Zeile ist ein eigenes Fenster mit „Weiter“, Porträt, wenn eine Lehrkraft spricht.
- **Finale (SG-E4):** `finale` erscheint nach dem letzten Schritt, sobald die Welt wieder läuft (nicht über der Ergebnisübersicht). `SpezialMotor.imFinale`: keine Zielmarken, kein Navi-Ziel, Auftragsleiste mit Schlusshinweis. Erst nach der letzten Zeile meldet der Motor `abgeschlossen` (100 XP, Einblendung `abschluss`).
- **Rückblick (SG-E5):** `rueckblick` steht nach dem Abschluss im Abenteuerbuch beim Eintrag der Lehrkraft.
- Aufgaben: 4 oder 5 je Mission aus den freigegebenen Stufe-1-Familien, je Schritt passend zur Szene gewählt; Einkleidung der Aufgabentexte folgt mit den Generatorszenen (SG-E6).

### 7.10 Weitere Geschichten (GE-1, 24.12.2026, abgenommen)
- `src/missions/geschichten.ts`: kurze Geschichten in der Art von „Die geschenkte Kiste“ mit einem naheliegenden Denkfehler, drei Schauplätzen, vier Aufgaben (Stufe 1 der Lehrkraft) und Finale. Gleicher Schrittmotor wie die Spezialmissionen, Kennzeichen `geschichte`.
- Höchstens eine je Lehrkraft, angeboten im Dialog nach abgeschlossener Spezialmission (`SpezialMotor.dialogAngebot`); goldener Stern über der Lehrkraft und Einblendung weisen darauf hin. Anzeige „Geschichte: …“ statt „Spezialmission: …“.
- Einmalig 50 XP (`XP_REWARD.geschichte`), Eintrag mit Rückblick im Abenteuerbuch, kein Einfluss auf das Meisterabzeichen.
- Neue Geschichten: Kennung am Ende der Welt in `WELT_GESCHICHTEN` ergänzen (höchstens fünf je Welt, Teil des Spielstandscodes).

## 8. Meisterabzeichen (SP-8)
Meisterabzeichen Zahlenheim, wenn alle acht Lehrkräfte entdeckt, alle 24 Sterne erworben, alle acht Spezialmissionen abgeschlossen und alle fünf besonderen Orte entdeckt sind (N26, N41, K-Q). Abgeleitet aus dem Fortschritt; Einblendung beim Erreichen.

Seit MB-1 (22.12.2026) gilt dieselbe Regel in jeder Welt: Termstadt 12 Lehrkräfte, 36 Sterne, 12 Spezialmissionen, 8 besondere Orte; Achsenburg 16, 48, 16, 12; Wurzelburg 20, 60, 20, 15. Alle vier Abzeichen ergeben die Gesamtauszeichnung (N26). `tests/unit/durchspielbar.test.ts` simuliert jede Welt bis zum Abzeichen (ohne Oberfläche, mit den Sollantworten der Generatoren); einen kurzen Durchlauf über die Oberfläche prüft `spielsystem-durchlauf.spec.ts`. Aussagegrenzen: `TESTING.md`, „Durchspielbarkeit“.

Stand SP-8 (17.12.2026, vor den Stufen 2 und 3; inzwischen bieten alle Lehrkräfte aller Welten drei Stufen an): Ableitung, Ereignis und Einblendung seit SP-1/SP-3; das Abenteuerbuch zeigt die vier Bedingungen mit Stand („Sterne: 17 von 24“). Alle acht Spezialmissionen werden seit S-F1 angeboten.

## 9a. Einführung mit Mia (TU-A2, TU-E5 bis TU-E9, 21.12.2026)
- **Wann:** beim Betreten von Zahlenheim ohne Fortschritt (neues Spiel). Nicht nach dem Laden eines Codes. Der laufende Schritt übersteht Neuladen im Tab (`sessionStorage`, `src/tutorial/merker.ts`); im Menü „Einführung ansehen“ startet sie von vorn, Mia kommt dann zur Spielfigur. Im E2E-Build nur mit `?tutorial=an`.
- **Mia** (`src/tutorial/mia.ts`, Darstellung `src/scenes/miaView.ts`): fiktives Kind mit türkiser Jacke am Marktbrunnen. Sie läuft auf Wegen des Navis voraus und wartet, wenn die Spielfigur zurückbleibt; nach dem ersten Auftrag folgt sie ihr, aus großer Entfernung erscheint sie in der Nähe. Ansprechbar wie andere Personen, Hindernis für Spielfigur und Fahrzeuge. Mit geladenem Code und nach der Einführung steht sie am Brunnen und gibt bei jedem Ansprechen reihum einen von sechs Tipps.
- **Ablauf** (`src/tutorial/ablauf.ts`, reine Zustandsmaschine): Ankommen (Mia winkt; Joystick pulsiert bzw. Tastenkappen WASD, bis 64 px gelaufen sind) · Mitgehen zu Frau Bruchmann (mit Navi-Pfeil und Route) · erster Auftrag · Rechnen · Freuen (XP) · Buch als Geschenk · Spielstand sichern · Abschied mit zwei Zielen. Ein abgebrochener Auftrag führt zu Frau Bruchmann zurück. Der erste Auftrag zählt auch bei einer anderen Lehrkraft.
- **Erster Auftrag:** Der Dialog zeigt nur „Dein erster Auftrag“ mit 3 Aufgaben der Stufe 1; Frau Bruchmann hat dafür eine eigene Begrüßung. Stufen, Größen, Sterne und Spezialmission erscheinen ab dem nächsten Gespräch.
- **Rechnen:** Im Aufgabenfenster steht eine Zeile zur Eingabe, passend zu Aufgabentyp und Gerät; sie verschwindet mit der ersten richtigen Antwort.
- **XP-Balken:** Zuwachs während einer Pause (Aufgabenfenster, Dialog) erscheint erst nach der Rückkehr in die Stadt. Das gilt für alle Aufträge.
- **Abenteuerbuch:** Knopf, Tasten B und M sowie Minimap öffnen es erst ab dem Geschenk; nach dem Überspringen sofort. Beim Wiederholen bleibt es da.
- **Anzeige** (`src/ui/tutorial.ts`, `tutorial.css`, Texte `src/tutorial/texte.ts`): Sprechblase im Pixelrahmen der Dialoge (Name in „Press Start 2P“, gelbe Taste) über Mias Kopf, nur in der laufenden Welt, nie über Dialogen. Während der Erfolgsanimation (EA-1) schweigt sie, danach spricht Mia. Ist Mia nicht im Bild (Innenraum, Fahrzeug), steht die Blase oben in der Mitte. „Weiter“ (auch Enter oder Mia ansprechen) nur bei Sätzen ohne Handlung. „Einführung überspringen“ steht unter dem Statusblock; bei offenem Dialog oder Aufgabenfenster ist es wie das übrige HUD gesperrt. Das gebrauchte HUD-Element pulsiert gelb, ohne Bewegung bei `prefers-reduced-motion`.
- **Ersthinweise** (nur in einem neuen Spiel, einmalig je Tab): erstes Fahrzeug in Reichweite, erster Innenraum; über die vorhandenen Einblendungen.
- **Welten 2 bis 4 (P2):** statt Mia ein Begrüßungsfenster mit erstem Ziel (`src/tutorial/willkommen.ts`), nur bei leerem Fortschritt der Welt und einmal je Tab. Das Ziel bleibt in der Auftragsleiste und auf der Karte, bis eine Lehrkraft der Welt angesprochen ist. Texte: `docs/pruefung/PRUEFVORLAGE_EINSTIEG.md`. E2E `spielsystem-einstieg.spec.ts`.
- Texte (abgenommen, TU-F1): `docs/pruefung/PRUEFVORLAGE_TUTORIAL.md`. Tests: `tests/unit/tutorial.test.ts`, E2E `spielsystem-tutorial.spec.ts`.

## 9b. Figurenauswahl (FA-E1 bis FA-E6, KS-1)
- **Wann:** „Wer bist du?“ beim Neubeginn von Welt 1 vor dem Tutorial (kein Fortschritt, keine gewählte Figur, kein Tutorialmerker im Tab); jederzeit im Menü „Figur ändern“ (mit „Abbrechen“, Esc schließt). Nicht nach dem Laden eines Codes. Nur im glatten Stil; im E2E-Build nur mit `?figur=an`.
- **Grundfigur** (`src/progress/figur.ts`, Farben und Namen in `src/scenes/glatt/figurAussehen.ts`): männlich/weiblich (Körperform), 8 Frisuren, 4 Hauttöne, 6 Haarfarben, je 8 Farben für Oberteil, Hose, Schuhe. Vorausgewählt die Standardfigur.
- **Ausstattung** (KS-1, `figurZubehoer.ts`): 12 Kopfbedeckungen, 6 Brillen, 9 Muster, 4 Teile für den Hals, 6 für den Rücken, 3 weitere Hosenschnitte und eine gemeinsame Zubehörfarbe (8). Reine Zierde ohne Wirkung auf Tempo, XP oder Aufgaben.
- **Freispielen** (`src/progress/kleidung.ts`): elf Teile sind anfangs verschlossen. Ob ein Teil frei ist, folgt aus dem Fortschritt und wird nicht gespeichert; eine Einblendung meldet „Neu für deine Figur: …“ (nicht beim Laden eines Codes).

| Teil | Bedingung |
|---|---|
| Zauberhut | eine Spezialmission |
| Zylinder | 12 Sterne |
| Doktorhut | ein Meisterabzeichen |
| Goldene Krone | alle vier Meisterabzeichen |
| Sternenbrille / Flügel | 3 / 6 Begebenheiten |
| Rennbrille / Goldmedaille | eine Medaille / Gold in einem Belohnungsspiel |
| Nummer 10 | ein Tor auf dem Fußballplatz |
| Umhang | 3 Spezialmissionen |
| Raketen | Rang „Tüftler“ (2200 XP) |

- **Fenster** (`src/ui/figurenauswahl.ts`, Bühne `src/ui/ankleidezimmer.ts`): links die Figur im Ankleidezimmer, der Spiegel zeigt die Rückseite; Wischen oder „Drehen“ dreht, Tippen lässt sie hüpfen, „Laufen“ an/aus, „Rückgängig“ nimmt Änderungen einzeln zurück. Rechts sieben Reiter; jede Kachel zeigt das Teil an der eigenen Figur. Verschlossene Teile tragen ein Schloss; Antippen zeigt sie 2,6 s an der Figur und nennt die Bedingung mit Stand. „Looks“ (`figurLooks.ts`) sind zwölf fertige Zusammenstellungen, die Körper und Haare nicht ändern; „Zufall“ zieht nur freie Teile. Ohne Sprung, Funken und Durchrattern bei `prefers-reduced-motion`. Tasten mindestens 44 px, Radiogruppen und Reiter mit Pfeiltasten.
- **Wirkung:** Spielertextur je Aussehen (`gma-gl-spieler-<Schlüssel>`), Wechsel sofort. Der Rahmen ist oben 8 und seitlich je 3 Weltpixel größer als bei anderen Figuren (Hüte, Flügel), der Anker bleibt; Grafikspeicher rund 1,4 MB. Fahrrad mit Fahrer im gleichen Aussehen, von oben mit Hut und Rückenteil. Speicherung im Code (4.2, Version 4 bzw. 5) und damit in der Tab-Sicherung. „Neu beginnen“ (Reset) leert auch die Figur.
- Tests: `tests/unit/figurenauswahl.test.ts`, `tests/unit/kleidung.test.ts`, E2E `spielsystem-figur.spec.ts`.

## 9. Pakete
| Paket | Inhalt | Akzeptanzkriterien | Modell |
|---|---|---|---|
| SP-0 | diese Spezifikation, `docs/betrieb/DATENSCHUTZ.md`, DECISIONS S-E0–S-E7 | Ist/Ziel getrennt, Entscheidungen eingetragen | Opus 5.5, hoch |
| SP-1 | `src/progress/`: Fortschrittsmodell, XP-Buchung, Ränge, Sterne je Stufe, Freischaltung, Stufenwahl im Dialog | Unit-Tests für XP-Quellen, alle Ranggrenzen, Stern je Stufe, Freischaltung, Abbruch ohne XP | Opus 5.5, hoch |
| SP-2 | Spielstandscode, Menü „Spielstand sichern“, Start „Spielstand laden“, Tab-Sicherung | Rundweg für beliebige Zustände, Prüfsumme erkennt Einzel- und Vertauschungsfehler, E2E Chromium/WebKit | Opus 5.5, hoch |
| SP-3 | Entdeckungen, Einblendungen, Markierungen unentdeckter Orte entfernt | E2E je Ortsart, keine Einblendung während eines Overlays | Sonnet 5.5, mittel |
| SP-4 | Abenteuerbuch | Pause, Fokusfalle, Touchziele ≥ 44 pt, nichts Unentdecktes sichtbar | Sonnet 5.5, mittel |
| SP-5 | Entdeckerkarte, Zielmarken auf der Minimap | nur Entdecktes und aktive Ziele sichtbar | Sonnet 5.5, mittel |
| SP-6 | Schrittmotor, Zugangsrätsel Eiskeller und Labor, Werkstatt | Unit-Tests je Schrittart, E2E Zugangsrätsel | Opus 5.5, hoch |
| SP-7 | Spezialmissionen (A: sechs Lehrkräfte; B: Winkel, Zufall) | je Mission vollständig spielbar im Test, Prüfvorlage | Sonnet 5.5, mittel |
| SP-8 | Meisterabzeichen, Abschlussdoku | Test „alles erfüllt“ und jede fehlende Bedingung | Sonnet 5.5, mittel |

Review: durch Claude, nicht unabhängig im Sinne von AGENTS.md (wie M-E9, QS-E1), sofern der Game Director nichts anderes bestimmt.

## 10. Offen
- K-A teilweise: Weltenwechsel bricht eine aktive Mission ab (Vorschlag, ohne eigene Karte); Pausenmenü besteht.
- K-F (Welten 2–4 in der Auswahl), K-H, K-I, K-K bleiben unberührt.
- Physischer iPad-Test von Tab-Sicherung und Zwischenablage (`docs/pruefung/PRUEFLISTE_IPAD.md`).
