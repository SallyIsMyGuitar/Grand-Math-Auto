# Grand Math Auto (GMA) – Game Design Document

**Stand:** 21.12.2026 · **Game Director:** Stefan Späth

Dieses Dokument beschreibt, was Grand Math Auto ist und werden soll. Für Zahlenheim (Welt 1) ist der größte Teil gebaut; was tatsächlich im Spiel steckt, steht in `README.md`, die Details in den Teildokumenten (`docs/welten/WORLD_ZAHLENHEIM.md`, `docs/mathe/MISSIONEN_ZAHLENHEIM.md`, `docs/spiel/SPIELSYSTEM.md`, `docs/welten/LEBENDIGE_WELT.md`, `docs/welten/GEBAEUDE_INNENRAEUME.md`, `docs/grafik/OPTIK_ZAHLENHEIM.md`), offene Punkte in `TASKS.md`.

Die Verweise in eckigen Klammern (z. B. [N08], [E-01], [Z08], [G-E0]) führen zu den Einzelentscheidungen in `DECISIONS.md`. Bei Widersprüchen entscheidet der Game Director. Als **vorläufig** gekennzeichnete Werte bleiben vorläufig, als **fachlich zu prüfen** gekennzeichnete Inhalte brauchen die fachliche Freigabe durch den Game Director. Spätere Entscheidungen haben Vorrang vor dem ursprünglichen Wortlaut früherer Entscheidungen.

Der Grundwissenskatalog steht in `docs/mathe/CURRICULUM.md`, das Qualitäts- und Anforderungsregister in `docs/spiel/REQUIREMENTS.md`, die Spielwelt Zahlenheim im Teildokument `docs/welten/WORLD_ZAHLENHEIM.md`.

## 1. Spielidentität und Zielgruppe
- **Spielidentität:** Gewaltfreie, missionsbasierte Open-World-Sandbox. Grand Math Auto ist primär ein Spiel mit integrierter Mathematik, kein klassisches Lernprogramm mit spielerischer Oberfläche [N01].
- **Zielgruppe:** Schülerinnen und Schüler der bayerischen Realschule, Jahrgangsstufen 7 bis 10. Jede Spielwelt wiederholt kumulativ das Grundwissen der vorangegangenen Jahrgangsstufen [N08].
- **Fachliche Grundlage:** Die gemeinsamen mathematischen Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III nach LehrplanPLUS als verbindlicher Mindestumfang; keine Auswahl der Wahlpflichtfächergruppe [N23, N75]. Sinnvolle Ergänzungen aus dem Fachlehrplan sind zulässig, einzelne Inhalte sind bewusst ausgeschlossen [E-02, E-05h] (Abschnitt 7.1).
- **Plattform:** iPad im Querformat als primäre Zielplattform, Desktop weiterhin unterstützt [N92].
- **Spielmodus:** Ausschließlich Einzelspieler [N90]. Keine Anmeldung, keine Spielernamen, keine Online-Ranglisten [N89].
- **Handlung:** Keine übergeordnete Hintergrundgeschichte und keine lineare Handlung. Kleine, unabhängige Geschichten entstehen durch Begegnungen und Missionen [N07].
- **Sprache:** Ausschließlich Hochdeutsch [N99].

## 2. Designprinzipien
- Spielspaß und mathematischer Mehrwert vor Funktionsumfang; möglichst einfache, robuste und realistische technische Umsetzung [N100].
- Freie Wahl: Aufträge, Missionsgrößen, Spielwelten und Wiederholungen sind frei wählbar [N02, N11, N22, N42].
- Konstruktive Fehlerkultur: Korrektur erlaubt, Hilfen verfügbar, keine Minuspunkte, keine verlorenen Leben, keine Zeitlimits [N13, N69–N71].
- Gewaltfreiheit in allen Mechaniken: keine Fahrzeugentwendung, keine Schäden, gewaltfreie Kollisionen ohne Verletzungen oder Bestrafungen [N54–N56].
- Fachliche Korrektheit nach LehrplanPLUS und schulüblichen Schreibweisen [N75].
- Wiederverwendbare Bausteine statt Einzellösungen: gemeinsame Gebäude, Fahrzeuge, Straßen, Mechaniken und Missionstypen [N09, N32, N94].
- Kein Wirtschaftssystem, keine Shops, keine Währungen außer XP [N03, N66].
- Direkter Einstieg ohne Einführungsmission oder verpflichtende Erklärungen; eine kurze Einführung mit der Figur Mia ist jederzeit überspringbar; die Welten 2 bis 4 begrüßen mit zwei Sätzen und einem ersten Ziel [N29, TU-E5, P2].

## 3. Zentraler Spielkreislauf
**Erkunden → Entdecken → Mathematik lösen → Belohnung erhalten → Fortschritt im Abenteuerbuch dokumentieren → weiter erkunden.**

1. **Erkunden:** Zu Fuß oder mit einem frei verfügbaren Fahrzeug durch die Stadt bewegen [N18, N54].
2. **Entdecken:** Lehrkräfte und besondere Orte finden; Entdeckungen werden im Abenteuerbuch eingetragen [N03, N15, N16].
3. **Mathematik lösen:** Bei einer Lehrkraft eine Mission auswählen, ausdrücklich annehmen und bearbeiten [N60].
4. **Belohnung erhalten:** XP, gegebenenfalls Stern, Entdeckung oder Abzeichen; kurze Ergebnisübersicht [N62, N66].
5. **Fortschritt dokumentieren:** Das Abenteuerbuch hält Lehrkräfte, Orte, Sterne, Rang und Auszeichnungen fest [N76–N81].
6. **Weiter erkunden:** Neue Lehrkräfte, Orte und Spezialmissionen suchen oder Missionen wiederholen [N42].

## 4. Spielwelten
### 4.1 Struktur
Vier eigenständige, vollständig fiktive Städte mit kumulativem Grundwissen [N05, N08, N47]:

| Spielwelt | Stadt | Grundwissen | Zielgruppe |
|---|---|---|---|
| Welt 1 | Zahlenheim | 5 + 6 | Jahrgangsstufe 7 |
| Welt 2 | Termstadt | 5 + 6 + 7 | Jahrgangsstufe 8 |
| Welt 3 | Achsenburg | 5 + 6 + 7 + 8 | Jahrgangsstufe 9 |
| Welt 4 | Wurzelburg | 5 + 6 + 7 + 8 + 9 | Jahrgangsstufe 10 |

**Termstadt (Welt 2):** Konzept in `docs/welten/WORLD_TERMSTADT.md`, Fachkatalog Jahrgangsstufe 7 in `docs/mathe/CURRICULUM_TERMSTADT.md` (W-E1 bis W-E10, 21.12.2026); Karte mit zwölf Lehrkräften, 36 Aufträgen, 27 Innenräumen, acht besonderen Orten und zwölf Spezialmissionen (W2-3 bis W2-8); Katalog, Aufträge und Spezialmissionen abgenommen (LA-F1).

**Achsenburg (Welt 3) und Wurzelburg (Welt 4):** Konzepte in `docs/welten/WORLD_ACHSENBURG.md` und `docs/welten/WORLD_WURZELBURG.md`, Fachkataloge der Jahrgangsstufen 8 und 9 in `docs/mathe/CURRICULUM_ACHSENBURG.md` und `docs/mathe/CURRICULUM_WURZELBURG.md` (WK-E1 bis WK-E3, AB-E1 bis AB-E4, WB-E1 bis WB-E4, 21.12.2026); beide Welten sind mit Lehrkräften, Aufträgen, Räumen und Spezialmissionen spielbar (W34-A3), Kataloge, Aufträge und Spezialmissionen sind abgenommen (LA-F1). Die Zuordnung der Inhalte zu den Welten folgt der kumulativen Schnittmenge der Wahlpflichtfächergruppen (WK-E1).



### 4.2 Gestaltung
- Keine Nachbildung realer Städte, Schulgebäude oder Lehrkräfte [N05].
- Geheimnisvolle Retro-Städte mit skurrilem Humor [N06].
- Zunehmende Stadtgröße; einheitlicher Grafikstil und wiederverwendbare Bausteine. Unterschiede entstehen hauptsächlich durch Kartenlayouts, Lehrkräfte, Missionen und Geheimnisse [N09].
- Ungewöhnliche Schauplätze, versteckte Orte und geheime Zugänge [N05].
- Startpunkt auf einem zentralen, gut erreichbaren Platz [N52].
- Weltgrenzen durch natürliche Hindernisse und gesperrte Verkehrswege; keine unsichtbaren Wände, keine endlose Karte [N35].
- Keine Schnellreise innerhalb einer Stadt [N58].
- Spielwelt Zahlenheim: `docs/welten/WORLD_ZAHLENHEIM.md` [Z01–Z67].

### 4.3 Lebendigkeit
Reduzierte, aber lebendige Spielwelt: selbstständig fahrender Verkehr, funktionierende Ampeln, einzelne einfache Fußgänger und Umgebungsgeräusche. Dialoge hauptsächlich mit Lehrkräften. Keine komplexen Tagesabläufe, Wettereffekte, Zufallsereignisse oder Tag-Nacht-Wechsel [N19].

Für Zahlenheim präzisiert: automatischer Verkehr mit Ampeln, vereinfachter Vorfahrt und Verkehrsdichte je Viertel [Z15–Z22]; selbstständig umherlaufende Fußgänger mit kurzen, teilweise humorvollen Dialogen und Hinweisen auf besondere Orte, aber ohne Auftraggeberrolle [Z23–Z29]; konstante Tagesbeleuchtung [Z58, Z59]. Einzelheiten: `docs/welten/WORLD_ZAHLENHEIM.md`, Abschnitte 10 und 11.

### 4.4 Gebäude und Innenräume
- Nur ausgewählte Gebäude sind betretbar; die übrigen dienen als Kulisse [N17].
- Betreten bewusst über eine Aktionstaste; Innenräume sind separate Spielräume [N50]. Zahlenheim: Türen öffnen beim Draufgehen, ohne Aktionstaste [T-E1].
- Beim Verlassen kehrt die Spielfigur zum ursprünglichen Eingang zurück [N51].
- Innenräume können Lehrkräfte, Missionen und Geheimnisse beherbergen [N17].
- **Zahlenheim (G-E0, 16.12.2026):** 17 beschriftete Gebäude sind betretbar, jedes mit eigener Einrichtung und einem Aufgaben-NPC (`docs/welten/GEBAEUDE_INNENRAEUME.md`) [IR-E1]; man betritt den Raum in Gehrichtung [IR-E2]. Alte Werkstatt, Eiskeller und Labor sind nach ihrer Entdeckung betretbar, die Spezialmissionen führen in Gebäude [SM-E1]. Lehrkräfte bleiben im Freien.

### 4.5 Besondere Orte
Manche Orte werden durch bloßes Auffinden entdeckt, andere durch eine mathematische Herausforderung zugänglich [N15]. Nach der Entdeckung erscheinen sie mit Bild, Name und kurzer Beschreibung im Abenteuerbuch [N79].

**Zahlenheim [K-Q]:** Es wird zwischen den fünf **besonderen Orten** (Abschnitt 14.4; Voraussetzung für das Meisterabzeichen) und etwa sieben **zusätzlichen freiwilligen Entdeckungsorten** (keine Voraussetzung) unterschieden; zusammen etwa zwölf Entdeckungsorte (Richtwert) [Z36, K-Q]. Alle werden im Abenteuerbuch dokumentiert.

### 4.6 Weltenwechsel
Über das Hauptmenü. Alle vier Welten sind grundsätzlich frei zugänglich. Der Fortschritt bleibt beim Wechsel erhalten; ein gemeinsames Abenteuerbuch umfasst alle Welten [N22]. Ränge sperren keine Spielbereiche [N04, N25].

## 5. Lehrkräfte und Charaktere
- **Auftraggeber** sind die Lehrkräfte (mit Sternen und Stufen). In Zahlenheim kommen Aufgaben-NPCs in den Gebäuden und die Verkäuferinnen und Verkäufer auf dem Wochenmarkt hinzu, deren Aufträge XP, aber keine Sterne bringen [G-E4, L-E11]. Auftragsterminals gibt es nicht [N20].
- Feste Standorte, fiktive Namen, individuelles Aussehen, mathematische Spezialgebiete, kurze humorvolle Dialoge und wiederholbare Missionen [N10].
- Jede Lehrkraft hat eine charakteristische Eigenart, einen passenden Aufenthaltsort und individuellen Humor; keine komplexen Hintergrundgeschichten oder Beziehungen zwischen Charakteren [N34].
- Kurze Textdialoge ohne Sprachausgabe [N65].
- **Entdeckung:** Der Lehrkräfteeintrag wird bei der ersten Begegnung freigeschaltet und durch mathematische Leistungen vervollständigt [N03]. Unentdeckte Lehrkräfte erscheinen anonym mit Silhouette, Fragezeichen und rätselhaftem Hinweis; Name, Aussehen und genauer Standort bleiben verborgen [N36, N78].
- **Wiederkehrende Lehrkräfte:** Bekannte Lehrkräfte kehren in größeren Spielwelten zurück, neue kommen hinzu. Aussehen und Persönlichkeit bleiben erhalten, die mathematischen Inhalte werden erweitert. Fortschritt und Spezialmissionen werden je Welt getrennt geführt [N39].
- **Spielfigur:** Eine Spielfigur, deren Aussehen die Spielerin bzw. der Spieler zusammenstellt (Körperform männlich/weiblich, Frisur, Haut- und Haarfarbe, Farbe von Oberteil, Hose und Schuhen, dazu Zubehör, das teils durch Fortschritt freigespielt wird); keine unterschiedlichen Fähigkeiten [N24, FA-E1, KS-E2].

## 6. Missionen und Spezialmissionen
### 6.1 Missionsablauf
- Höchstens eine aktive Mission gleichzeitig [N59].
- Annahme nach kurzer Beschreibung und ausdrücklicher Bestätigung [N60].
- Abbruch jederzeit möglich, ohne Verlust bereits dauerhaft erworbener Fortschritte [N61].
- Abschluss mit kurzer Ergebnisübersicht: Leistung, XP und gegebenenfalls neuer Stern [N62].
- Missionsgegenstände werden automatisch im Hintergrund verwaltet; kein separates Inventar [N64].
- Missionsziele erscheinen als temporäre Markierungen auf der Entdeckerkarte; keine automatische Routenberechnung, keine permanenten Richtungspfeile [N28]. Ausnahme seit ZW-E1 (19.12.2026): Spezialmissionen haben ein Navi mit Route und Richtungspfeil, solange sie laufen (`docs/spiel/SPIELSYSTEM.md` 7.8).

### 6.2 Missionsgrößen
Drei frei wählbare Größen für die wiederholbaren Mathematikmissionen [N11, D26]:

| Größe | Aufgaben |
|---|---:|
| Kurzauftrag | 3 |
| Standardauftrag | 5 |
| Großauftrag | 10 |

### 6.3 Missionstypen
Fünf wiederverwendbare Mechaniken; alle enthalten mathematische Herausforderungen. Keine aufwendigen individuellen Minispiele [N32].

| Typ | Kurzbeschreibung |
|---|---|
| Mathematikauftrag | Aufgabenserie bei der Lehrkraft |
| Lieferauftrag | Gegenstand oder Information zu einem Ziel bringen, verbunden mit Aufgaben |
| Suchauftrag | Gegenstände oder Personen in der Stadt finden, verbunden mit Aufgaben |
| Erkundungsauftrag | Orte aufsuchen, verbunden mit Aufgaben |
| Rätselauftrag | Mathematische Rätsel lösen, um etwas zu öffnen oder freizuschalten |

**Verwendung der Typen [D26]:** Wiederholbare Missionen sind ausschließlich Mathematikaufträge, also Aufgabenserien bei der jeweiligen Lehrkraft. Liefer-, Such-, Erkundungs- und Rätselauftrag sind den individuellen Spezialmissionen vorbehalten; eine Spezialmission kann mehrere Typen kombinieren. Alle fünf Typen bleiben Bestandteil des Zielkonzepts.

Die Kurzbeschreibungen erläutern die Typbezeichnungen; die konkrete Spielmechanik je Typ wird bei der Ausarbeitung festgelegt (Abschnitt 16, K-C).

### 6.4 Wiederholbare Mathematikmissionen und Spezialmissionen
- Jede Lehrkraft bietet wiederholbare Mathematikmissionen in drei Schwierigkeitsstufen an [N10, N12]. Sie bestehen ausschließlich aus mathematischen Aufgabenserien bei der Lehrkraft [D26].
- Zusätzlich bietet jede Lehrkraft eine individuelle **Spezialmission** an. Sie wird nach dem ersten Stern der Lehrkraft freigeschaltet [N38], ist einmalig erfolgreich abzuschließen und nach einem Abbruch erneut startbar [N31, N63].
- Spezialmissionen entstehen durch unterschiedliche Geschichten, Schauplätze und Kombinationen der fünf Missionstypen [N32]. Nur in Spezialmissionen kommen Liefer-, Such-, Erkundungs- und Rätselauftrag vor [D26].
- Bei wiederkehrenden Lehrkräften gibt es je Welt eine eigene Spezialmission [N39].

## 7. Mathematik und Didaktik
### 7.1 Inhalte
- Gemeinsame Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III; verbindliche fachliche Prüfung anhand des LehrplanPLUS erforderlich [N23, N75].
- **Fachlicher Umfang [E-02]:** Die amtlichen Grundwissensdokumente bilden grundsätzlich den verbindlichen fachlichen Mindestumfang. Sinnvolle ergänzende Inhalte des LehrplanPLUS sind zulässig, insbesondere wenn sie einen mathematischen oder didaktischen Mehrwert bieten, bereits durch fachlich geeignete Generatoren abgedeckt werden und keine Inhalte späterer Jahrgangsstufen voraussetzen. Eine vollständige Abdeckung des Fachlehrplans ist nicht erforderlich.
- **Bewusst ausgeschlossen [E-05h]:** Primfaktorzerlegung (GW5-11), Teilermengen und ggT (GW5-13), Vielfachenmengen und kgV (GW5-14) – eine bewusste Abweichung vom amtlichen Grundwissen. Primzahlen und Teilbarkeitsregeln bleiben enthalten; interne Hilfsverfahren wie die ggT-Berechnung zum Kürzen sind nicht betroffen.
- **Zahlenheim:** Der amtliche Quellenkatalog umfasst 105 Referenzkompetenzen der Jahrgangsstufen 5 und 6, der amtliche Zielumfang 102, davon 7 mit bewusst eingeschränktem Prüfumfang. Hinzu kommen 6 zugelassene ergänzende Fachlehrplaninhalte (EZ-01 bis EZ-06, kein amtliches Grundwissen) [K-M]; der gesamte Zielumfang umfasst damit **108** Kompetenzen (`docs/mathe/CURRICULUM.md`). Die fachliche Einzelprüfung und Freigabe des Katalogs steht aus.
- **Hohlmaße und Zeit [E-04]:** Deziliter und Zentiliter gehören zum Aufgabenbestand, ebenso das Jahr (1 a = 365 d, ohne Schaltjahre) und die Umrechnung zwischen Hohlmaß und Raummaß.
- **Jahrgangsabgrenzung [E-10]:** Aufgaben, Antwortoptionen und Distraktoren setzen keine Kenntnisse späterer Jahrgangsstufen voraus (z. B. „umgekehrt proportional“ weder als Option noch in Hinweisen oder Musterlösungen in Zahlenheim).
- **Notation und Aufgabenqualität [E-03, E-09]:** verbindlich nach `docs/mathe/MATH_STYLE_GUIDE.md` (Abschnitt D27) und den Akzeptanzkriterien AK1–AK8 in `docs/spiel/REQUIREMENTS.md`.
- Kumulatives Grundwissen je Welt (Abschnitt 4.1) [N08].
- Dynamisch generierte Aufgaben mit fachlich geprüften Parametern, bei jeder Wiederholung neu erzeugt [N37, N72].
- Weiterhin gültige fachliche Regeln zu Notation, Antwortformaten und Validierung: `docs/mathe/MATH_STYLE_GUIDE.md`, `docs/mathe/MATH_VALIDATION.md`, `docs/mathe/TASK_GENERATORS.md`. Quellen: `docs/mathe/CURRICULUM_SOURCES.md`.
- **Begriff Grundwissen [D26]:** bezeichnet im Projekt die gemeinsamen Inhalte der amtlichen Dokumente „Grundlegende Inhalte“ des LehrplanPLUS. Die genaue fachliche Abgrenzung ist Teil der offenen Grundwissenszuordnung (Abschnitt 16, Punkt 1); für Zahlenheim ist sie durch E-02 und E-05h präzisiert.

### 7.2 Schwierigkeitsstufen
Drei aufeinander aufbauende Stufen je Lehrkraft; der mathematische Fortschritt wird je Lehrkraft und Spielwelt geführt [N12, N37]. **Begriff [D26]:** „Schwierigkeitsstufe“ (kurz „Stufe“) meint in diesem Dokument immer diese Missionsstufe. Die Stufen 1–3 der Generatorfamilien in `docs/mathe/TASK_GENERATORS.md` heißen „Generatorniveau“. Ihre Zuordnung zu den Schwierigkeitsstufen folgt E-01 (K-J) und ist über die Auftragsrezepte der Stufen 1–3 umgesetzt (`docs/mathe/MISSIONEN_ZAHLENHEIM.md`).

| Stufe | Aufgabenstruktur |
|---|---|
| 1 | Einzelne grundlegende Aufgabentypen |
| 2 | Gemischte Aufgabentypen innerhalb des Spezialgebiets |
| 3 | Kombination mehrerer mathematischer Verfahren (gezielte Vernetzung [E-01]) |

**Hybridmodell [E-01]:** Generatorniveaus bleiben technische Eigenschaften der einzelnen Generatorfamilien. Die didaktischen Schwierigkeitsstufen werden durch lehrkraftbezogene Aufgabenpools bzw. Rezeptdaten definiert; bestehende Generatorfamilien werden möglichst wiederverwendet.
- **Variantenfilter [E-01a]:** Eine Mission darf Aufgaben gezielt nach Generatorfamilie, Generatorniveau und optionaler Variante auswählen. Die konkreten Parameter bleiben zufällig und seedbasiert; ohne Variantenfilter bleibt das bisherige Generatorverhalten erhalten.
- **Vernetzung auf Stufe 3 [E-01b]:** Mindestens 50 % der Aufgaben verbinden mehrere mathematische Verfahren innerhalb einer Aufgabe sinnvoll (Kurzauftrag mindestens 2 von 3, Standardauftrag 3 von 5, Großauftrag 5 von 10). Die übrigen Aufgaben dürfen anspruchsvolle Einzelaufgaben sein. Mehr gleichartige Rechenschritte gelten nicht als Vernetzung.
- **Über Lehrkraftgrenzen [E-01c]:** Auf Stufe 3 dürfen Kompetenzen anderer Lehrkräfte einbezogen werden; das Spezialgebiet der auftraggebenden Lehrkraft bleibt im Mittelpunkt.
- **Darstellung [E-03d]:** Auf Stufe 1 wird der Malpunkt zwischen Koeffizient und Variable sowie vor Klammern ausdrücklich gesetzt, auf den Stufen 2 und 3 weggelassen, sofern eindeutig; maßgeblich ist die Schwierigkeitsstufe, nicht das Generatorniveau.

Der Stern einer Stufe schaltet die nächste Stufe frei [N68]. Alle erreichten Stufen bleiben frei wiederholbar; nach dem dritten Stern gibt es keine weitere Stufe [N42]. Erworbene Sterne und Stufen bleiben dauerhaft erhalten [N73].

### 7.3 Fehlerkultur und Hilfen
- Mehrere Lösungsversuche sind möglich [N13, N69].
- Gestufte Hilfen [N70, D26]: **Hinweis 1** gibt einen kleinen mathematischen Denkanstoß, **Hinweis 2** eine konkretere mathematische Hilfestellung, danach steht die **Musterlösung** zur Verfügung.
- Schon die Nutzung von Hinweis 1 schließt die Wertung als selbstständig gelösten Erstversuch aus (volle XP), nicht aber die Zählung für den Stern [SR-E1]; zwischen Hinweis 1 und Hinweis 2 gibt es keine XP-Abstufung [D26].
- Selbstständiges Lösen bringt mehr XP [N13].
- Keine Minuspunkte, keine verlorenen Leben, keine Zeitlimits; Zeit ist kein Bewertungskriterium [N13, N71].

### 7.4 Übungsfortschritt und mathematisches Können
Übungsfortschritt und Können werden getrennt [N30]:
- Jede vollständig bearbeitete Mathematikmission bringt XP.
- Sterne und Schwierigkeitsaufstiege erfordern eine Mindestleistung: genügend geschaffte Aufgaben je Auftrag [N67, geändert durch SR-E1]. Geschafft ist eine Aufgabe, wenn sie ohne Musterlösung und mit höchstens einem Fehlversuch gelöst ist. Hinweise und Formkorrekturen sind erlaubt. Bei Auswahlaufgaben zählt nur die erste Antwort, damit sich der Stern nicht erraten lässt.

| Missionsgröße | Mindestleistung für einen Stern |
|---|---|
| Kurzauftrag | 2 von 3 |
| Standardauftrag | 4 von 5 |
| Großauftrag | 8 von 10 |

Die pädagogische Eignung dieser Regel ist in praktischen Spieltests zu prüfen (vorläufig).

**Wertung von Lösungsversuchen [D26]:** Die differenzierte Antwortvalidierung (`docs/mathe/MATH_VALIDATION.md`) bleibt erhalten.

| Ergebnis der Prüfung | Wertung |
|---|---|
| Leere oder ungültige Eingabe (`invalid_input`) | kein Lösungsversuch; der Erstversuch bleibt erhalten |
| Mathematisch richtig, aber in unzulässiger Form (`needs_form`, z. B. nicht vollständig gekürzter Bruch, wenn vollständiges Kürzen verlangt ist) | getrennt von falschen Ergebnissen erfasst; kein richtiger Erstversuch, zählt nach der Korrektur für den Stern |
| Mathematisch falsch (`incorrect`), auch durch Tippfehler | Fehlversuch; einer je Aufgabe ist für den Stern erlaubt, bei Auswahlaufgaben keiner |
| Richtig (`correct`) als erste gewertete Eingabe ohne Hinweis | richtiger Erstversuch: volle XP, zählt für den Stern |

Selbstständigkeit wird über die XP belohnt (10 statt 5 XP je Aufgabe und Stufe), nicht über den Stern.

### 7.5 Eingabe
Das bestehende Aufgabenoverlay und die mathematische Bildschirmtastatur sollen möglichst weiterverwendet werden [N74]. Ob und in welchem Umfang dies technisch möglich ist, wird in der technischen Bestandsaufnahme geklärt.

**Aufgabenformen für schwer automatisierbare Kompetenzen [E-05]** (Zielkonzept, nicht implementiert; Anforderungen AF05–AF20 in `docs/spiel/REQUIREMENTS.md`):
- **Konstruktionen:** erkennen, beurteilen, richtige Konstruktion auswählen, Konstruktionsschritte ordnen, Eigenschaften prüfen; kein interaktiver Zirkel, kein interaktives Lineal [E-05a].
- **Achsenspiegelung und Koordinatensystem:** Koordinaten in allen vier Quadranten ablesen und eingeben, Punkte durch Antippen im Gitternetz eintragen, Bildfiguren auswählen, Eigenschaften prüfen; eine wiederverwendbare Gitterkomponente, auch für grafische Wertetabellen; kein freies Zeichnen [E-05b, E-05d].
- **Schrägbilder:** Würfel und Quader erkennen und beurteilen, richtige und fehlerhafte Darstellungen unterscheiden [E-05c].
- **Diagramme:** Säulen-, Balken-, Kreis- und Liniendiagramme ablesen, auswerten, beurteilen, Datensätzen zuordnen, fehlende Werte ergänzen; kein Diagrammeditor [E-05e].
- **Kombinatorik:** Anzahl der Möglichkeiten bestimmen; Baumdiagramme auswerten, beurteilen, auswählen und ergänzen; kein Baumdiagrammeditor [E-05f].
- **Begründungen:** richtige Begründung auswählen, Gegenbeispiele bestimmen, Argumente und Rechenschritte ergänzen; jede der drei Handlungen wird gesondert nachgewiesen, jedes gültige Gegenbeispiel wird akzeptiert; keine KI-basierte Freitextbewertung [E-05g, AF19].
- **Periodische Dezimalzahlen:** erkennen, richtige Darstellung auswählen, zugehörigen Bruch eingeben; kein Eingabefeld für den Periodenstrich [E-05i].
- **Runden:** eindeutig angegebene Rundungsstelle, exakte Prüfung des gerundeten Ergebnisses, keine allgemeine Toleranz [E-05j, E-06].
- **Lösungsmengen:** vorgegebene Mengenklammern, Eingabefeld für ganzzahlige oder rationale Lösungen, ausdrückliche Auswahl der leeren Lösungsmenge; kein Mengeneditor [E-05k].
- **Gemischte Zahlen:** strukturierte Eingabe in drei Feldern (Ganzzahlanteil, Zähler, Nenner) in der Anordnung der mathematischen Schreibweise, touchgeeignet; wird eine gemischte Zahl verlangt, ist ein gleichwertiger unechter Bruch eine Formkorrektur (`needs_form`) [K-N]. Das Vorzeichen gilt für die ganze gemischte Zahl (−2 3/4 = −11/4); ein leeres Ganzzahlfeld ist eine ungültige Eingabe ohne Wertung; ein unechter Bruchanteil wird zuerst auf seinen Wert geprüft (2 5/3 statt 3 2/3: Formkorrektur; 2 4/3: falsch) [K-N, R02–R04].
- **Tausendergliederung:** Darstellung ab fünf ganzzahligen Stellen gegliedert (10 000), vierstellige Zahlen ungegliedert (2500); Eingaben ohne Gliederung bleiben zulässig [E-03e, K-P].
- **Begriff „ggT“:** wird in sichtbaren Inhalten von Zahlenheim nicht verwendet; Kürzen wird über gemeinsame Teilbarkeit erklärt [K-O].

Die eigenständige praktische Konstruktion, das Zeichnen von Schrägbildern und Diagrammen und die freie sprachliche Formulierung vollständiger Begründungen sind damit **bewusst nur teilweise** abgedeckt.

### 7.6 Taschenrechner
**Verbindliche Projektregel [E-07]**, keine amtliche Einzelvorgabe des LehrplanPLUS:

| Spielwelt | Stufe 1 | Stufe 2 | Stufe 3 |
|---|---|---|---|
| Zahlenheim | nein | nein | nein |
| Termstadt | nein | nein | nein |
| Achsenburg | nein | aufgabenabhängig zulässig | aufgabenabhängig zulässig |
| Wurzelburg | nein | aufgabenabhängig zulässig | aufgabenabhängig zulässig |

In Achsenburg und Wurzelburg ist der Taschenrechner der eigene Schulrechner; die Aufgabe zeigt nur an, ob er erlaubt ist, einen eingebauten Rechner gibt es nicht (WK-E3).

Die konkrete Aufgabe gibt an, ob ein Taschenrechner verwendet werden darf. In Zahlenheim und Termstadt müssen sämtliche Aufgaben ohne Taschenrechner sinnvoll lösbar sein; Schwierigkeit entsteht durch mathematisches Denken, nicht durch unangemessen aufwendige Zahlenrechnungen.

## 8. Fortschritt, XP, Ränge und Sterne
### 8.1 XP
- Ein globales XP-Konto über alle Welten [N40]. Schwierigere Aufgaben bringen mehr XP [N04].
- XP werden bei vollständig abgeschlossenen Missionen gutgeschrieben; kein zusätzlicher Bonus für den Missionsumfang [N-XP].

**Vorgeschlagenes XP-Balancing (vorläufig, nicht validiert) [N-XP, präzisiert durch D26]:** Die Stufen sind Schwierigkeitsstufen (Abschnitt 7.2). „Beim ersten Versuch selbstständig richtig“ heißt: erste gewertete Eingabe richtig, ohne Hinweis. „Nach Korrektur oder Hinweis richtig“ umfasst richtige Lösungen nach einem Fehlversuch, nach einer Formkorrektur oder nach Hinweis 1 oder 2, ohne Unterschied zwischen den Hinweisen.

| Aufgabenbearbeitung | Stufe 1 | Stufe 2 | Stufe 3 |
|---|---:|---:|---:|
| Beim ersten Versuch selbstständig richtig | 10 XP | 20 XP | 30 XP |
| Nach Korrektur oder Hinweis richtig | 5 XP | 10 XP | 15 XP |
| Mit Musterlösung abgeschlossen | 2 XP | 4 XP | 6 XP |

### 8.2 Ränge
Zehn feste Ränge mit individuellen Titeln und Abzeichen in einheitlichem Grafikstil; Aufstieg durch XP; keine Einschränkung des Spielzugangs [N25, N40, N-RANG]:

1. Neuling · 2. Spurensucher · 3. Entdecker · 4. Abenteurer · 5. Tüftler · 6. Knobler · 7. Könner · 8. Experte · 9. Meister · 10. Legende

Die XP-Grenzen werden im Rahmen des Balancings festgelegt (offen).

### 8.3 Sterne
Drei Sterne je Lehrkraft und Welt, je einer pro gemeisterter Schwierigkeitsstufe [N14, N39]. Sterne sind weltbezogen, XP und Rang global.

### 8.4 Spielziel und Auszeichnungen
- **Meisterabzeichen** je Welt (vier insgesamt). Voraussetzung: alle Lehrkräfte gefunden, alle Sterne erworben, alle Spezialmissionen abgeschlossen, alle besonderen Orte entdeckt [N26, N41]. Für Zahlenheim sind das die fünf besonderen Orte nach Abschnitt 14.4; zusätzliche freiwillige Entdeckungsorte und betretbare Innenräume sind keine Voraussetzung [K-Q, K-S].
- **Gesamtauszeichnung** für die Vervollständigung aller vier Welten, also für alle vier Meisterabzeichen [N26, D26].
- Missionen bleiben danach wiederholbar [N26].
- Belohnungen sind ausschließlich XP, Sterne, Entdeckungen und Abzeichen [N66].

### 8.5 Spielumfang (Richtwerte)

| Spielwelt | Lehrkräfte | Besondere Orte | Sterne |
|---|---:|---:|---:|
| Welt 1 – Zahlenheim | 8 | 5 | 24 |
| Welt 2 – Termstadt | 12 | 8 | 36 |
| Welt 3 – Achsenburg | 16 | 12 | 48 |
| Welt 4 – Wurzelburg | 20 | 15 | 60 |
| Gesamt | 56 | 40 | 168 |

56 Lehrkraftbegegnungen mit ebenso vielen Spezialmissionen bei 20 individuellen Charakteren [N33, N39]. Die endgültige Anzahl der Lehrkräfte ergibt sich aus der fachlichen Themenzuordnung [N33].

Für Zahlenheim gilt nach K-Q: Die Spalte „Besondere Orte“ zählt nur die fünf besonderen Orte (N46). Zusätzlich gibt es etwa sieben freiwillige Entdeckungsorte (Richtwert), die in dieser Tabelle nicht mitgezählt werden; die Tabelle bleibt unverändert [N33, Z36, K-Q].

## 9. Abenteuerbuch und Entdeckerkarte
Das Abenteuerbuch ist das zentrale Fortschritts- und Sammelsystem für alle Welten [N03, N22].
- **Aufbau:** Gesamtübersicht und Detailansichten je Spielwelt [N76].
- **Lehrkräfteeinträge:** Porträt, Name, Spezialgebiet, Sterne und Spezialmissionsstatus [N77]; unentdeckt mit Silhouette, Fragezeichen und rätselhaftem Hinweis [N78].
- **Orte:** Bild, Name und kurze Beschreibung nach der Entdeckung [N79]; in Zahlenheim für die besonderen Orte und die zusätzlichen freiwilligen Entdeckungsorte [K-Q]. Besondere Orte mit Zugangsrätsel gelten nach erfolgreicher Lösung als entdeckt [K-S].
- **Auszeichnungen:** eigene Übersicht für Ränge und Meisterabzeichen [N81].
- **XP, Rang und Entdeckungsfortschritt** werden ausschließlich im Abenteuerbuch angezeigt [N27].
- **Spielpause:** Beim Öffnen des Abenteuerbuchs pausiert die Spielwelt [N83].
- **Benachrichtigungen:** kurze Einblendungen bei neuen Entdeckungen und Auszeichnungen [N82]. Dazu gehört auch ein Rangaufstieg; die Einblendung widerspricht N27 nicht [D26].

**Entdeckerkarte** (Bestandteil des Abenteuerbuchs, je Welt eine eigene Karte) [N16, N80]:
- Straßen und Gebäude von Anfang an sichtbar, dazu die Namen der Viertel und wichtiger Gebäude, keine Straßennamen [P5].
- Eingetragen werden aktuelle Position, entdeckte Lehrkräfte, entdeckte besondere Orte und aktive Missionsziele.
- Unentdeckte Standorte bleiben verborgen.

## 10. Fahrzeuge und Spielweltinteraktion
- Fahrzeuge sind Fortbewegungsmittel und Bestandteil bestimmter Missionen; kein Fahrzeughandel, keine Garage, kein Sammelsystem [N18].
- Wenige wiederverwendbare Fahrzeugtypen mit unterschiedlichen Fahreigenschaften [N53].
- Frei verfügbare, geparkte Fahrzeuge; keine Fahrzeugentwendung [N54].
- Keine Schäden, kein Treibstoff, keine Reparaturen [N55].
- Gewaltfreie Kollisionen ohne Verletzungen oder Bestrafungen [N56].
- Kamera: bestehende Top-down-Perspektive mit automatischer Verfolgung der Spielfigur [N57].
- **Zahlenheim:** vier Fahrzeugtypen (Kleinwagen, Sportwagen, Transporter, Traktor) mit gemeinsamer Fahrzeuglogik und unterschiedlichen Parametern [Z12]; nur abgestellte Fahrzeuge nutzbar, keine Übernahme fahrender Fahrzeuge [Z13]; unbemerkte Rückkehr abgestellter Fahrzeuge an ihren Ursprungsort, ausgeschlossen für Fahrzeuge, die gerade benutzt oder für eine laufende Mission benötigt werden, auch außerhalb des sichtbaren Kartenausschnitts [Z14]. Einzelheiten: `docs/welten/WORLD_ZAHLENHEIM.md`, Abschnitt 9.

## 11. Benutzeroberfläche und Bedienung
- **HUD:** minimalistisch und kontextabhängig: Steuerung, Aktionsbuttons und direkter Zugang zum Abenteuerbuch. Missionsinformationen nur während aktiver Missionen [N27].
- **Hauptmenü:** Neues Spiel, Spielstand laden, Einstellungen [N84]. Weltenauswahl mit vier Städten und Angabe der enthaltenen Grundwissensjahrgänge [N85].
- **Einstellungen:** Musik und Geräusche getrennt ein- und ausschaltbar, anfangs aus [N91, TO-5].
- **Spielbeginn:** auf dem Marktplatz; ein neues Spiel beginnt mit einer kurzen, überspringbaren Einführung durch das Kind Mia, im Menü erneut abrufbar [N29, TU-E5].
- **Plattform:** iPad im Querformat primär, Desktop weiterhin unterstützt [N92]. Die vorhandene Touch- und Tastatursteuerung ist in `README.md` beschrieben.

## 12. Spielstand und Datenschutz
- **Spielstand ausschließlich über einen kopierbaren Spielstandscode.** Kein automatisches dauerhaftes Speichern im Browser als reguläres Spielstandssystem, keine Benutzerkonten, keine serverseitige Speicherung [N21].
- Der Code ist versioniert und kompakt und enthält sämtliche dauerhaften Fortschritte [N86]. Fahrzeugpositionen und laufende Missionen werden nicht gespeichert [N87].
- Beim Spielende erscheint ein deutlicher Hinweis, den Spielstandscode zu sichern [N88]. Was „Spielende“ in einer Web-App bedeutet und wie mit ungesichertem Fortschritt umgegangen wird, ist offen (K-E).
- Keine Anmeldung, keine Spielernamen, keine personenbezogenen Daten, keine Online-Ranglisten [N89].

## 13. Grafik, Atmosphäre und Audio
- **Grafikstil:** einheitliche Retro-Pixelgrafik. Ausschließlich eigenständige oder rechtmäßig lizenzierte Grafikressourcen; keine Grafiken aus anderen Spielen [N93].
- **Grafikressourcen:** wiederverwendbare Gebäude-, Straßen-, Fahrzeug- und Figurenbausteine [N94].
- **Atmosphäre und Humor:** geheimnisvolle Retro-Städte, skurrile Charaktere und Situationen statt kindlicher Gestaltung [N06, N97].
- **Animationen:** wenige funktionale Animationen, keine aufwendigen Zwischensequenzen [N98].
- **Musik:** dezente instrumentale Hintergrundmusik, abschaltbar [N95].
- **Geräusche:** Fahrzeuge, Schritte, Interaktionen und kurze Erfolgssignale [N96].
- **Zahlenheim:** 2D-Retro-Pixel-Art in fester senkrechter Vogelperspektive, konstante Tagesbeleuchtung [Z50–Z59]; Umgebungs-, Fahrzeug-, Schritt- und Naturgeräusche, optionale Retro-Musik, getrennt einstellbar, akustische Zurücknahme während Mathematikaufgaben, keine Sprachausgabe in der ersten Ausbaustufe [Z60–Z67]. Einzelheiten und offene Details: `docs/welten/WORLD_ZAHLENHEIM.md`, Abschnitte 14 und 15.

## 14. Konkrete Konzeption von Zahlenheim (Welt 1)
Zunächst wird ausschließlich Zahlenheim entwickelt und praktisch erprobt. Erst nach erfolgreicher Erprobung wird das Konzept auf weitere Welten übertragen [N33].

### 14.1 Stadtaufbau
Die Spielweltgestaltung von Zahlenheim ist in `docs/welten/WORLD_ZAHLENHEIM.md` beschrieben [D28, Z01–Z67]. Zusammenfassung:
- Gewachsene, fiktive bayerische Kleinstadt; kleinste der vier Welten [Z01, Z03].
- Fünf Stadtbereiche in verbindlicher grober Anordnung [Z02, Z06]:

| Lage | Stadtbereich | Besondere Gebäude und Orte [Z07] |
|---|---|---|
| Zentrum | Altstadt und Marktplatz | Rathaus, Marktplatz mit Brunnen, Kirche, Bäckerei, Eisdiele |
| Nordwesten | Schul- und Wohnviertel | Schule, Stadtbibliothek, Wohnhäuser, Spielplatz |
| Nordosten | Gewerbegebiet | Supermarkt, Baumarkt, Tankstelle, Autowerkstatt |
| Südwesten | Freizeit- und Sportbereich | Fußballplatz, Vereinsheim, Freibad, Sporthalle |
| Südosten | Grüner Ortsrand | Bauernhof, Weiher, kleines Waldstück, Feld- und Wanderwege, Aussichtshügel |

- Richtwerte: etwa 60 Gebäude, etwa 20 Straßen, Durchquerung zu Fuß in etwa drei bis vier Minuten; keine technischen Grenzwerte [Z03]. **Klarstellung 11.12.2026 (Runde A, F5 – DECISIONS.md „Technisches Kartenfundament Zahlenheim“):** Der Durchquerungsrichtwert von drei bis vier Minuten ist **nicht mehr der aktuelle Planungsrichtwert**; maßgeblich sind Weltgröße 5120 × 3840 Weltpixel, Durchquerung zu Fuß etwa 55–75 Sekunden (seit LG-E1, 20.12.2026: Gehtempo 80 px/s; vorher 30–50 s) und mit dem Fahrzeug etwa 15–30 Sekunden.
- Hybrides Straßennetz mit umlaufender Hauptverbindung, verwinkelten Altstadtgassen, regelmäßigeren Straßen im Wohn- und Gewerbegebiet sowie Fußwegen und versteckten Abkürzungen [Z04, Z35].
- Startpunkt auf dem Marktplatz [Z10]; natürliche Kartengrenzen und Straßensperren [Z11].


### 14.2 Lehrkräfte
Namen und grundlegende Charakterkonzepte sind beschlossen und bleiben unverändert [N43, N44, E-08]. Die Spezialgebiete sind durch E-08 verbindlich festgelegt. Jede Kompetenz des Zielumfangs hat genau eine hauptverantwortliche Lehrkraft (Zuordnung in `docs/mathe/CURRICULUM.md`); Überschneidungen sind zulässig, besonders bei vernetzenden Aufgaben [E-01c]. Unterschiedliche fachliche Umfänge sind ausdrücklich zulässig. Die Spezialgebiete sind **keine bestätigte vollständige Abdeckung** des Grundwissens 5 + 6: Die fachliche Einzelprüfung des Katalogs steht aus. Die Zuordnung mehrdeutiger Kompetenzen am zentralen mathematischen Lernziel ist vom Game Director bestätigt [K-L]. Im gesamten Zielumfang (108) verteilen sich die Hauptzuständigkeiten auf Herrn Komma 23, Herrn Ziffer 19, Frau Kubik 18, Herrn Winkel 17, Herrn Unbekannt 9, Frau Maß 9, Frau Bruchmann 8 und Frau Zufall 5.

| Lehrkraft | Spezialgebiet [E-08] | Standort im Freien [Z08] | Kompetenzen (Hauptzuständigkeit) [D27] | Eigenart [N44, K-R] |
|---|---|---|---:|---|
| Herr Ziffer | Natürliche und ganze Zahlen; Grundrechenarten und Rechengesetze; Potenzen und Quadratzahlen; Primzahlen und Teilbarkeitsregeln; Runden natürlicher Zahlen (ohne die nach E-05h ausgeschlossenen Inhalte) | Schule (Schul- und Wohnviertel) | 19 | zählt alles, was ihm begegnet |
| Frau Bruchmann | Bruchbegriffe und Bruchvorstellungen; Bruchrechnung; Kürzen und Erweitern; alle vier Grundrechenarten mit Brüchen; gemischte Zahlen; Bruchteile und Bestimmung des Ganzen | Bäckerei (Altstadt) | 8 | akzeptiert ausschließlich exakt geschnittene Pizzastücke |
| Herr Komma | Dezimalzahlen; periodische Dezimalzahlen; Runden von Dezimalzahlen; direkte Proportionalität und Zuordnungen; Dreisatz; Prozentrechnung | Supermarkt (Gewerbegebiet) | 23 | vergleicht ständig Preise und Sonderangebote |
| Frau Maß | Maßzahl und Maßeinheit; Längen-, Massen-, Zeit- und Geldeinheiten; Hohlmaße; Maßstab | Bauernhof (grüner Ortsrand, VL-E1) | 9 | vermisst jeden Gegenstand, bevor sie ihn benutzt |
| Herr Winkel | Geometrische Grundbegriffe; ebene Figuren und ihre Eigenschaften; Winkel und Lagebeziehungen; Koordinatensystem; Achsenspiegelung und Symmetrie; Verständnis geometrischer Konstruktionen | Marktplatz (Altstadt) | 17 | kann schief stehende Gegenstände nicht ertragen |
| Frau Kubik | Umfang und Flächeninhalt; Oberfläche und Volumen; geometrische Körper; Schrägbilder; Flächen- und Raumeinheiten; Umrechnung zwischen Raummaß und Hohlmaß | Autowerkstatt (Gewerbegebiet) | 18 | möchte jeden verfügbaren Raum optimal ausnutzen |
| Herr Unbekannt | Terme und Termwerte; numerische und grafische Wertetabellen; Termumformungen und Äquivalenz; Gleichungen; Grundmengen und Lösungsmengen im algebraischen Kontext | Stadtbibliothek (Schul- und Wohnviertel) | 9 | spricht gerne in Rätseln, besitzt ein geheimnisvolles Labor |
| Frau Zufall | Daten und Diagramme; Vierfeldertafeln; kombinatorische Aufgaben und Baumdiagramme | Vereinsheim (Freizeit- und Sportbereich) | 5 | trifft alltägliche Entscheidungen mit einem Würfel |
| **Summe** | | | **108** | |

**Geltung:** Diese Tabelle ist die einzige aktuelle Lehrkräftetabelle. Spezialgebiete und Kompetenzzahlen folgen D27/E-08 und K-L; die vollständige Zuordnung aller 108 Kompetenzen steht ausschließlich in `docs/mathe/CURRICULUM.md`, die Spalte „Spezialgebiet“ ist eine Zusammenfassung. Die Standorte folgen Z08 (D28); Lehrkräfte stehen im Freien [Z09], Stadtbereiche in `docs/welten/WORLD_ZAHLENHEIM.md`, Abschnitt 6. Die Eigenarten nach N44 sind durch K-R vollständig bestätigt; die Schauplätze der Spezialmissionen sind an die Standorte angepasst (Abschnitt 14.3).


### 14.3 Spezialmissionen
Umgesetzt als Wege in der Welt mit Schritten und Zugangsrätseln (`docs/spiel/SPIELSYSTEM.md`, Abschnitt 7) [S-E5, S-E6]. Grundsätze nach D28: konkrete Orte der Spielwelt, Mathematik erforderlich, überschaubare Wege, keine Zeitlimits, keine Strafen, kombinierbare Missionstypen, individuelle humorvolle Geschichten [Z43–Z49]. Titel und Persönlichkeiten bleiben unverändert; die Schauplätze sind an die Standorte nach Z08 angepasst [K-R]. Der feste Standort der Lehrkraft ist Ausgangspunkt der Mission, nicht zwingend der einzige Schauplatz; Spezialmissionen dürfen weitere Orte in Zahlenheim einbeziehen [K-R]. Abläufe, Dialoge und Finale stehen in `src/missions/spezialKatalog.ts` und `docs/pruefung/PRUEFVORLAGE_SPEZIALMISSIONEN.md` (SG-E1 bis SG-E5, Entwurf zur Abnahme).

| Lehrkraft | Mission | Handlung | Schauplatz (Ausgangspunkt) [K-R] |
|---|---|---|---|
| Herr Ziffer | Inventurchaos | Im Materialraum stehen 24 Kartons Kreide zu viel; die Spur führt über Sekretariat und Sporthalle zu einem falschen Vorzeichen [SG-E1] | Schule und Schulmaterial |
| Frau Bruchmann | Die perfekte Pizza | Streit um die Stadtfestpizza: drei Achtel gegen sechs Sechzehntel, mit Erweitern geschlichtet [SG-E1] | Bäckerei |
| Herr Komma | Schnäppchenjagd | Ein Limo-Plakat verspricht 25 %; Preisvergleich an Tankstelle, Laden und Supermarkt entlarvt die Großpackung [SG-E1] | Supermarkt |
| Frau Maß | Die falsche Lieferung | Der Weidezaun ist zu kurz, die Kühe sind ausgebüxt; ein Hofplan im Maßstab 1 : 1000 klärt, dass die Bestellung falsch war [SG-E1] | Bauernhof (Ausgangspunkt, VL-E1) |
| Herr Winkel | Alles krumm! | Nach einer Sturmnacht Stadtwappen, Kirchturmuhr und Klettergerüst geraderücken; nur die alte Linde bleibt schief [SG-E1] | Marktplatz |
| Frau Kubik | Platzprobleme | Wette mit Frau Schraube: Passen acht Paletten Winterreifen auf die Lagerfläche? [K-S, SG-E1] | Lagerfläche im Außenbereich der Autowerkstatt |
| Herr Unbekannt | Das Geheimlabor | Rätselzettel, Zahlenschloss, leerer Raum, Hinweis im Eiskeller; im Labor wartet ein Brief: Herr Unbekannt hat nichts vergessen [SM-E1, SG-E1] | Ausgangspunkt Stadtbibliothek |
| Frau Zufall | Der verschwundene Würfel | Der Glückswürfel wandert vom Training ins Freibad zum Kiosk und zeigt dreimal die Sechs; Zählen statt Zauberei [SG-E1] | Vereinsheim |


### 14.4 Besondere Orte

| Ort | Zugang |
|---|---|
| Versteckter Hinterhof | durch Auffinden |
| Geheimer Aussichtspunkt | durch Auffinden |
| Verlassene Werkstatt | durch Auffinden |
| Unterirdischer Raum | durch mathematisches Rätsel; versteckter Zugang im Freien mit Zugangsrätsel [K-S] |
| Geheimes Forschungslabor | durch mathematisches Rätsel; abgelegenes Laborgebäude mit Zugangsrätsel im Außenbereich [K-S] |

Diese fünf Orte sind die **besonderen Orte** von Zahlenheim; ihre Entdeckung ist Voraussetzung für das Meisterabzeichen [N41, K-Q]. Nach erfolgreicher Lösung eines Zugangsrätsels gilt der Ort als entdeckt; Alte Werkstatt, Eiskeller und Labor sind danach als Räume betretbar [SM-E1]. Der Geheime Aussichtspunkt darf am selben Schauplatz wie der Aussichtshügel (Z07) liegen; die Ausgestaltung erfolgt beim Levelentwurf [K-Q]. Dazu kommen etwa sieben **zusätzliche freiwillige Entdeckungsorte** (Richtwert), die beim Levelentwurf festgelegt werden und keine Voraussetzung für das Meisterabzeichen sind; mögliche Kategorien (Beispiele, keine Festlegung): Sehenswürdigkeiten, ungewöhnliche Orte, versteckte Besonderheiten, interessante Aussichtspunkte, mathematische Besonderheiten [K-Q]. Die Mechanik der mathematischen Zugänge ist offen (K-C). Die Orte sind unabhängig von den Spezialmissionen entdeckbar. Gleichartige Schauplätze und Missionsorte (z. B. Geheimlabor von Herrn Unbekannt und Geheimes Forschungslabor, Autowerkstatt von Frau Maß und Verlassene Werkstatt) sind bei der späteren Ausarbeitung eindeutig voneinander abzugrenzen [N46]. *Hinweis D28: Die Beispiele beziehen sich auf die früheren Aufenthaltsorte nach N43. Seit Z08 und K-R beginnt „Das Geheimlabor“ an der Stadtbibliothek und führt zu einem Laboreingang, „Platzprobleme“ spielt an der Autowerkstatt; die Abgrenzung zum Geheimen Forschungslabor und zur Verlassenen Werkstatt erfolgt beim Levelentwurf.*

## 15. Abgrenzung des Funktionsumfangs
**Nicht Bestandteil des Zielkonzepts:**
- Gewalt, Fahrzeugentwendung, Fahrzeugschäden, Treibstoff, Reparaturen, Strafen [N54–N56]; Polizei, Verfolgungsjagden, Tankmechanik [Z21]; Übernahme fahrender Fahrzeuge [Z13].
- Wirtschaftssystem, Shops, Währungen außer XP, Ansehenssystem [N03, N66].
- Fahrzeughandel, Garage, Fahrzeugsammlung, separates Inventar [N18, N64].
- Auftragsterminals [N20].
- Unterschiedliche Fähigkeiten der Spielfigur [N24]; das Aussehen ist seit FA-E1 wählbar.
- Einführungsmission, verpflichtende Erklärungen [N29] (die freiwillige Einführung nach TU-E5 ist Bestandteil).
- Übergeordnete Handlung, lineare Story, komplexe Hintergrundgeschichten oder Charakterbeziehungen [N07, N34].
- Komplexe Tagesabläufe, Wetter, Zufallsereignisse, Tag-Nacht-Wechsel [N19].
- Schnellreise innerhalb einer Stadt, automatische Routenberechnung, permanente Richtungspfeile [N28, N58] (Ausnahmen: Navi der laufenden Spezialmission, ZW-E1; Weg zu Mia und Frau Bruchmann in der Einführung, TU-E5).
- Zeitlimits, Minuspunkte, verlorene Leben [N13, N71].
- Zusätzliche Schwierigkeitsstufe nach dem dritten Stern [N42].
- Auswahl der Wahlpflichtfächergruppe [N23].
- Automatische dauerhafte Browserspeicherung als reguläres Spielstandssystem, Benutzerkonten, serverseitige Speicherung, Online-Ranglisten, Mehrspielermodus [N21, N89, N90].
- Sprachausgabe, aufwendige Zwischensequenzen, aufwendige individuelle Minispiele [N32, N65, N98].
- Nachbildung realer Städte, Schulgebäude oder Lehrkräfte [N05].

Weiterhin gültige Projektgrenzen (`AGENTS.md`): keine Laufzeit-KI, kein Tracking, keine Werbung, kein Backend, keine neuen Abhängigkeiten ohne begründete Freigabe.

## 16. Offene konzeptionelle und fachliche Punkte
Entschieden und für Zahlenheim umgesetzt sind unter anderem XP und Ränge, Sterne, Abenteuerbuch, Spielstandscode, Entdeckerkarte, Spezialmissionen, Minimap mit Zielmarken und betretbare Gebäude (`docs/spiel/SPIELSYSTEM.md`, `docs/welten/GEBAEUDE_INNENRAEUME.md`). Offen sind:
1. Fachliche Einzelprüfung und Freigabe des Grundwissenskatalogs (`docs/mathe/CURRICULUM.md`); bisher sind 24 Kompetenzen freigegeben (M-F4, GK-F1).
2. Inhalte, Lehrkräfte und Gestaltung der Welten 2–4 (Termstadt, Achsenburg, Wurzelburg). Für Termstadt liegen Weltkonzept und Fachkatalog als Entwurf vor (`docs/welten/WORLD_TERMSTADT.md`, `docs/mathe/CURRICULUM_TERMSTADT.md`), ebenso für Achsenburg und Wurzelburg (`docs/welten/WORLD_ACHSENBURG.md`, `docs/mathe/CURRICULUM_ACHSENBURG.md`, `docs/welten/WORLD_WURZELBURG.md`, `docs/mathe/CURRICULUM_WURZELBURG.md`); alle drei Welten sind vorläufig spielbar, Abnahme und fachliche Prüfung stehen aus.
3. Praktische Validierung der Sternregel (SR-E1) und des XP-Balancings mit Schülerinnen und Schülern.
4. Strukturiert ergänzte Begründungen (AF19 c, `docs/spiel/REQUIREMENTS.md`); die übrigen neuen Aufgabenformen einschließlich gemischter Zahlen sind mit GK-1 umgesetzt.
5. Bedienung der neuen Eingabeformen auf einem echten iPad (GK-1). Aufgaben und Q01–Q18 sind fachlich abgenommen (FF-F3, FF-F4, GK-F1).
6. Datenschutzbewertung des Hostings und des Schuleinsatzes nach KDG (K-G, `docs/betrieb/DATENSCHUTZ.md`).
7. ~~Abenteuerbucheinträge wiederkehrender Lehrkräfte (K-I)~~ – entschieden durch W-E8: ein Eintrag je Person mit Reitern je Welt; Umsetzung in W2-2.
8. ~~Ortsgeräusche je Viertel~~ – umgesetzt mit TO-4.

