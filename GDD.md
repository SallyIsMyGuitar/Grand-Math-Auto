# Grand Math Auto (GMA) – Game Design Document

**Stand:** 09.12.2026 · **Status:** Verbindliches Zielkonzept nach der konzeptionellen Neuausrichtung (DECISIONS.md D25, N01–N100), präzisiert durch D26 und D27 (fachliche Konsolidierung Zahlenheim, E-01 bis E-10) · **Game Director:** Stefan Späth

Dieses Dokument ist die zentrale, verbindliche Quelle für das **Zielkonzept** von Grand Math Auto. Es beschreibt, was das Spiel werden soll, nicht, was bereits implementiert ist. Der tatsächliche Implementierungsstand steht in `README.md`, `ARCHITECTURE.md`, `TASKS.md` und `CHANGELOG.md`.

Die Verweise in eckigen Klammern (z. B. [N08]) führen zu den Einzelentscheidungen in `DECISIONS.md`, Abschnitt „Konzeptionelle Neuausrichtung“. N01–N49 wurden gemeinsam mit dem Game Director beschlossen, N50–N100 im Auftrag des Game Directors durch den konzeptionellen Berater ergänzt. Bei Widersprüchen entscheidet der Game Director; offene Punkte (Abschnitt 16) sind durch dieses Dokument nicht stillschweigend entschieden.

**Verbindlichkeit (D26, 09.12.2026):** Festlegungen ohne Kennzeichen sind verbindlich; der Game Director hat N50–N100 einschließlich N-XP und N-RANG gesammelt bestätigt. Als **vorläufig** gekennzeichnete Werte bleiben vorläufig, als **fachlich zu prüfen** gekennzeichnete Inhalte brauchen die fachliche Freigabe durch den Game Director, **offene** Punkte bleiben offen. Die Präzisierungen aus D26 (Verweise [D26]) haben Vorrang vor dem ursprünglichen Wortlaut der N-Entscheidungen.

**Fachliche Konsolidierung (D27, 09.12.2026):** Die Entscheidungen E-01 bis E-10 (Verweise [E-xx]) präzisieren Umfang, Schwierigkeitsstufen, Notation, Taschenrechnernutzung und Lehrkräftezuordnung; sie haben Vorrang vor abweichenden früheren Angaben. Sie sind **Zielkonzept**: Keine dieser Entscheidungen ist bisher technisch umgesetzt. Der Grundwissenskatalog steht in `CURRICULUM.md`, das Qualitäts- und Anforderungsregister in `REQUIREMENTS.md`.

Die frühere Fassung dieses Dokuments (Konzeptbaseline 0.1.0 vom 02.12.2026 mit realen Städten, Auftragsterminals, Profilfilter und automatischer Browserspeicherung) ist durch die Neuausrichtung ersetzt. Sie bleibt über die Git-Historie und die Entscheidungen D01–D24 nachvollziehbar.

**Spielwelt Zahlenheim (D28, 09.12.2026):** Die Entscheidungen Z01–Z67 (Verweise [Z..]) legen Stadtcharakter, Stadtbereiche, Straßennetz, Lehrkraftstandorte, Fahrzeuge, Verkehr, Fußgänger, Entdeckungen, Spezialmissionsgrundsätze, Grafikstil und Audio von Zahlenheim fest. Die zusammenhängende Beschreibung steht im Teildokument `WORLD_ZAHLENHEIM.md`; dieses Dokument enthält dazu nur Zusammenfassungen und Verweise. Die Entscheidungen sind **Zielkonzept, nicht implementiert**.

## 1. Spielidentität und Zielgruppe
- **Spielidentität:** Gewaltfreie, missionsbasierte Open-World-Sandbox nach dem Vorbild von GTA 2. Grand Math Auto ist primär ein Spiel mit integrierter Mathematik, kein klassisches Lernprogramm mit spielerischer Oberfläche [N01].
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
- Direkter Einstieg ohne Tutorial, Einführungsmission oder verpflichtende Erklärungen [N29].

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

Diese Struktur ersetzt die frühere Aufteilung nach realen Städten und die zwischenzeitlich diskutierte zusammenhängende Einzelstadt [N08].

### 4.2 Gestaltung
- Keine Nachbildung realer Städte, Schulgebäude oder Lehrkräfte [N05].
- Geheimnisvolle Retro-Städte mit skurrilem Humor und GTA-2-Charme [N06].
- Zunehmende Stadtgröße; einheitlicher Grafikstil und wiederverwendbare Bausteine. Unterschiede entstehen hauptsächlich durch Kartenlayouts, Lehrkräfte, Missionen und Geheimnisse [N09].
- Ungewöhnliche Schauplätze, versteckte Orte und geheime Zugänge [N05].
- Startpunkt auf einem zentralen, gut erreichbaren Platz [N52].
- Weltgrenzen durch natürliche Hindernisse und gesperrte Verkehrswege; keine unsichtbaren Wände, keine endlose Karte [N35].
- Keine Schnellreise innerhalb einer Stadt [N58].
- Spielwelt Zahlenheim: `WORLD_ZAHLENHEIM.md` [Z01–Z67].

### 4.3 Lebendigkeit
Reduzierte, aber lebendige Spielwelt: selbstständig fahrender Verkehr, funktionierende Ampeln, einzelne einfache Fußgänger und Umgebungsgeräusche. Dialoge hauptsächlich mit Lehrkräften. Keine komplexen Tagesabläufe, Wettereffekte, Zufallsereignisse oder Tag-Nacht-Wechsel [N19].

Für Zahlenheim präzisiert: automatischer Verkehr mit Ampeln, vereinfachter Vorfahrt und Verkehrsdichte je Viertel [Z15–Z22]; selbstständig umherlaufende Fußgänger mit kurzen, teilweise humorvollen Dialogen und Hinweisen auf besondere Orte, aber ohne Auftraggeberrolle [Z23–Z29]; konstante Tagesbeleuchtung [Z58, Z59]. Einzelheiten: `WORLD_ZAHLENHEIM.md`, Abschnitte 10 und 11.

### 4.4 Gebäude und Innenräume
- Nur ausgewählte Gebäude sind betretbar; die übrigen dienen als Kulisse [N17].
- Betreten bewusst über eine Aktionstaste; Innenräume sind separate Spielräume [N50]. Zahlenheim: Türen öffnen beim Draufgehen, ohne Aktionstaste [T-E1].
- Beim Verlassen kehrt die Spielfigur zum ursprünglichen Eingang zurück [N51].
- Innenräume können Lehrkräfte, Missionen und Geheimnisse beherbergen [N17].
- **Zahlenheim (G-E0, 16.12.2026):** 17 beschriftete Gebäude sind betretbar, mit je einem Aufgaben-NPC (`GEBAEUDE_INNENRAEUME.md`); Lehrkräfte bleiben im Freien. *Historischer Stand vor G-E0:* In der ersten vollständigen Erprobungsversion gibt es keine betretbaren Innenräume und keine separaten Innenraumkarten [Z34, K-S]; Lehrkräfte stehen im Freien [Z09]. Orte und Missionen, die einen Innenraum nahelegen, werden als Außeninteraktionen umgesetzt (Abschnitt 14.3, 14.4) [K-S]. Die erste vollständige Erprobungsversion enthält alle fünf besonderen Orte und alle acht Spezialmissionen; erforderliche Innenrauminteraktionen werden durch mathematische Zugangsrätsel und Außeninteraktionen ersetzt [K-S, R05; konzeptionell festgelegt, nicht implementiert]. N17, N50 und N51 sind dafür zurückgestellt, nicht aufgehoben; betretbare Innenräume bleiben eine mögliche spätere Erweiterung und sind keine Voraussetzung für das Meisterabzeichen [K-S].

### 4.5 Besondere Orte
Manche Orte werden durch bloßes Auffinden entdeckt, andere durch eine mathematische Herausforderung zugänglich [N15]. Nach der Entdeckung erscheinen sie mit Bild, Name und kurzer Beschreibung im Abenteuerbuch [N79].

**Zahlenheim [K-Q]:** Es wird zwischen den fünf **besonderen Orten** (Abschnitt 14.4; Voraussetzung für das Meisterabzeichen) und etwa sieben **zusätzlichen freiwilligen Entdeckungsorten** (keine Voraussetzung) unterschieden; zusammen etwa zwölf Entdeckungsorte (Richtwert) [Z36, K-Q]. Alle werden im Abenteuerbuch dokumentiert.

### 4.6 Weltenwechsel
Über das Hauptmenü. Alle vier Welten sind grundsätzlich frei zugänglich. Der Fortschritt bleibt beim Wechsel erhalten; ein gemeinsames Abenteuerbuch umfasst alle Welten [N22]. Ränge sperren keine Spielbereiche [N04, N25].

## 5. Lehrkräfte und Charaktere
- **Einzige Auftraggeber** sind Lehrkräfte. Auftragsterminals entfallen aus dem Zielkonzept [N20].
- Feste Standorte, fiktive Namen, individuelles Aussehen, mathematische Spezialgebiete, kurze humorvolle Dialoge und wiederholbare Missionen [N10].
- Jede Lehrkraft hat eine charakteristische Eigenart, einen passenden Aufenthaltsort und individuellen Humor; keine komplexen Hintergrundgeschichten oder Beziehungen zwischen Charakteren [N34].
- Kurze Textdialoge ohne Sprachausgabe [N65].
- **Entdeckung:** Der Lehrkräfteeintrag wird bei der ersten Begegnung freigeschaltet und durch mathematische Leistungen vervollständigt [N03]. Unentdeckte Lehrkräfte erscheinen anonym mit Silhouette, Fragezeichen und rätselhaftem Hinweis; Name, Aussehen und genauer Standort bleiben verborgen [N36, N78].
- **Wiederkehrende Lehrkräfte:** Bekannte Lehrkräfte kehren in größeren Spielwelten zurück, neue kommen hinzu. Aussehen und Persönlichkeit bleiben erhalten, die mathematischen Inhalte werden erweitert. Fortschritt und Spezialmissionen werden je Welt getrennt geführt [N39].
- **Spielfigur:** Eine feste Spielfigur; keine Charakterauswahl, kein Charaktereditor, keine unterschiedlichen Fähigkeiten [N24].

## 6. Missionen und Spezialmissionen
### 6.1 Missionsablauf
- Höchstens eine aktive Mission gleichzeitig [N59].
- Annahme nach kurzer Beschreibung und ausdrücklicher Bestätigung [N60].
- Abbruch jederzeit möglich, ohne Verlust bereits dauerhaft erworbener Fortschritte [N61].
- Abschluss mit kurzer Ergebnisübersicht: Leistung, XP und gegebenenfalls neuer Stern [N62].
- Missionsgegenstände werden automatisch im Hintergrund verwaltet; kein separates Inventar [N64].
- Missionsziele erscheinen als temporäre Markierungen auf der Entdeckerkarte; keine automatische Routenberechnung, keine permanenten Richtungspfeile [N28].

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
- **Zahlenheim:** Der amtliche Quellenkatalog umfasst 105 Referenzkompetenzen der Jahrgangsstufen 5 und 6, der amtliche Zielumfang 102, davon 7 mit bewusst eingeschränktem Prüfumfang. Hinzu kommen 6 zugelassene ergänzende Fachlehrplaninhalte (EZ-01 bis EZ-06, kein amtliches Grundwissen) [K-M]; der gesamte Zielumfang umfasst damit **108** Kompetenzen (`CURRICULUM.md`). Die fachliche Einzelprüfung und Freigabe des Katalogs steht aus.
- **Hohlmaße und Zeit [E-04]:** Deziliter und Zentiliter gehören zum Aufgabenbestand, ebenso das Jahr (1 a = 365 d, ohne Schaltjahre) und die Umrechnung zwischen Hohlmaß und Raummaß.
- **Jahrgangsabgrenzung [E-10]:** Aufgaben, Antwortoptionen und Distraktoren setzen keine Kenntnisse späterer Jahrgangsstufen voraus (z. B. „umgekehrt proportional“ weder als Option noch in Hinweisen oder Musterlösungen in Zahlenheim).
- **Notation und Aufgabenqualität [E-03, E-09]:** verbindlich nach `MATH_STYLE_GUIDE.md` (Abschnitt D27) und den Akzeptanzkriterien AK1–AK8 in `REQUIREMENTS.md`.
- Kumulatives Grundwissen je Welt (Abschnitt 4.1) [N08].
- Dynamisch generierte Aufgaben mit fachlich geprüften Parametern, bei jeder Wiederholung neu erzeugt [N37, N72].
- Weiterhin gültige fachliche Regeln zu Notation, Antwortformaten und Validierung: `MATH_STYLE_GUIDE.md`, `MATH_VALIDATION.md`, `TASK_GENERATORS.md` (dort als historisch gekennzeichnete Abschnitte ausgenommen). Quellen: `CURRICULUM_SOURCES.md`.
- **Begriff Grundwissen [D26]:** bezeichnet im Projekt die gemeinsamen Inhalte der amtlichen Dokumente „Grundlegende Inhalte“ des LehrplanPLUS. Die genaue fachliche Abgrenzung ist Teil der offenen Grundwissenszuordnung (Abschnitt 16, Punkt 1); für Zahlenheim ist sie durch E-02 und E-05h präzisiert.

### 7.2 Schwierigkeitsstufen
Drei aufeinander aufbauende Stufen je Lehrkraft; der mathematische Fortschritt wird je Lehrkraft und Spielwelt geführt [N12, N37]. **Begriff [D26]:** „Schwierigkeitsstufe“ (kurz „Stufe“) meint in diesem Dokument immer diese Missionsstufe. Die Stufen 1–3 der Generatorfamilien in `TASK_GENERATORS.md` heißen „Generatorniveau“. Ihre Zuordnung zu den Schwierigkeitsstufen ist durch E-01 konzeptionell entschieden (K-J), aber nicht implementiert.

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
- Schon die Nutzung von Hinweis 1 schließt die Wertung als selbstständig gelösten Erstversuch aus; zwischen Hinweis 1 und Hinweis 2 gibt es keine XP-Abstufung [D26].
- Selbstständiges Lösen bringt mehr XP [N13].
- Keine Minuspunkte, keine verlorenen Leben, keine Zeitlimits; Zeit ist kein Bewertungskriterium [N13, N71].

### 7.4 Übungsfortschritt und mathematisches Können
Übungsfortschritt und Können werden getrennt [N30]:
- Jede vollständig bearbeitete Mathematikmission bringt XP.
- Sterne und Schwierigkeitsaufstiege erfordern eine Mindestleistung: mindestens 80 % der Aufgaben beim ersten Versuch ohne Hilfestellung richtig [N67].

| Missionsgröße | Mindestleistung für einen Stern |
|---|---|
| Kurzauftrag | 3 von 3 |
| Standardauftrag | 4 von 5 |
| Großauftrag | 8 von 10 |

Die pädagogische Eignung dieser Schwelle ist in praktischen Spieltests zu prüfen (vorläufig).

**Wertung von Lösungsversuchen [D26]:** Die differenzierte Antwortvalidierung (`MATH_VALIDATION.md`) bleibt erhalten.

| Ergebnis der Prüfung | Wertung |
|---|---|
| Leere oder ungültige Eingabe (`invalid_input`) | kein Lösungsversuch; der Erstversuch bleibt erhalten |
| Mathematisch richtig, aber in unzulässiger Form (`needs_form`, z. B. nicht vollständig gekürzter Bruch, wenn vollständiges Kürzen verlangt ist) | getrennt von falschen Ergebnissen erfasst; kein richtiger Erstversuch |
| Mathematisch falsch (`incorrect`), auch durch Tippfehler | Fehlversuch |
| Richtig (`correct`) als erste gewertete Eingabe ohne Hinweis | richtiger Erstversuch, zählt für den Stern |

Folge: Beim Kurzauftrag (3 von 3) verhindert bereits eine Formkorrektur den Stern.

### 7.5 Eingabe
Das bestehende Aufgabenoverlay und die mathematische Bildschirmtastatur sollen möglichst weiterverwendet werden [N74]. Ob und in welchem Umfang dies technisch möglich ist, wird in der technischen Bestandsaufnahme geklärt.

**Aufgabenformen für schwer automatisierbare Kompetenzen [E-05]** (Zielkonzept, nicht implementiert; Anforderungen AF05–AF20 in `REQUIREMENTS.md`):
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
- Straßen und Gebäude von Anfang an sichtbar.
- Eingetragen werden aktuelle Position, entdeckte Lehrkräfte, entdeckte besondere Orte und aktive Missionsziele.
- Unentdeckte Standorte bleiben verborgen.

## 10. Fahrzeuge und Spielweltinteraktion
- Fahrzeuge sind Fortbewegungsmittel und Bestandteil bestimmter Missionen; kein Fahrzeughandel, keine Garage, kein Sammelsystem [N18].
- Wenige wiederverwendbare Fahrzeugtypen mit unterschiedlichen Fahreigenschaften [N53].
- Frei verfügbare, geparkte Fahrzeuge; keine Fahrzeugentwendung [N54].
- Keine Schäden, kein Treibstoff, keine Reparaturen [N55].
- Gewaltfreie Kollisionen ohne Verletzungen oder Bestrafungen [N56].
- Kamera: bestehende Top-down-Perspektive mit automatischer Verfolgung der Spielfigur [N57].
- **Zahlenheim:** vier Fahrzeugtypen (Kleinwagen, Sportwagen, Transporter, Traktor) mit gemeinsamer Fahrzeuglogik und unterschiedlichen Parametern [Z12]; nur abgestellte Fahrzeuge nutzbar, keine Übernahme fahrender Fahrzeuge [Z13]; unbemerkte Rückkehr abgestellter Fahrzeuge an ihren Ursprungsort, ausgeschlossen für Fahrzeuge, die gerade benutzt oder für eine laufende Mission benötigt werden, auch außerhalb des sichtbaren Kartenausschnitts [Z14]. Einzelheiten: `WORLD_ZAHLENHEIM.md`, Abschnitt 9.

## 11. Benutzeroberfläche und Bedienung
- **HUD:** minimalistisch und kontextabhängig: Steuerung, Aktionsbuttons und direkter Zugang zum Abenteuerbuch. Missionsinformationen nur während aktiver Missionen [N27].
- **Hauptmenü:** Neues Spiel, Spielstand laden, Einstellungen [N84]. Weltenauswahl mit vier Städten und Angabe der enthaltenen Grundwissensjahrgänge [N85].
- **Einstellungen:** Musik und Geräusche getrennt ein- und ausschaltbar [N91].
- **Spielbeginn:** direkt, ohne Tutorial [N29].
- **Plattform:** iPad im Querformat primär, Desktop weiterhin unterstützt [N92]. Die vorhandene Touch- und Tastatursteuerung ist in `README.md` beschrieben.

## 12. Spielstand und Datenschutz
- **Spielstand ausschließlich über einen kopierbaren Spielstandscode.** Kein automatisches dauerhaftes Speichern im Browser als reguläres Spielstandssystem, keine Benutzerkonten, keine serverseitige Speicherung [N21].
- Der Code ist versioniert und kompakt und enthält sämtliche dauerhaften Fortschritte [N86]. Fahrzeugpositionen und laufende Missionen werden nicht gespeichert [N87].
- Beim Spielende erscheint ein deutlicher Hinweis, den Spielstandscode zu sichern [N88]. Was „Spielende“ in einer Web-App bedeutet und wie mit ungesichertem Fortschritt umgegangen wird, ist offen (K-E).
- Keine Anmeldung, keine Spielernamen, keine personenbezogenen Daten, keine Online-Ranglisten [N89].

## 13. Grafik, Atmosphäre und Audio
- **Grafikstil:** einheitliche Retro-Pixelgrafik in Anlehnung an GTA 2. Ausschließlich eigenständige oder rechtmäßig lizenzierte Grafikressourcen; keine fremden GTA-Assets [N93].
- **Grafikressourcen:** wiederverwendbare Gebäude-, Straßen-, Fahrzeug- und Figurenbausteine [N94].
- **Atmosphäre und Humor:** geheimnisvolle Retro-Städte, skurrile Charaktere und Situationen statt kindlicher Gestaltung [N06, N97].
- **Animationen:** wenige funktionale Animationen, keine aufwendigen Zwischensequenzen [N98].
- **Musik:** dezente instrumentale Hintergrundmusik, abschaltbar [N95].
- **Geräusche:** Fahrzeuge, Schritte, Interaktionen und kurze Erfolgssignale [N96].
- **Zahlenheim:** 2D-Retro-Pixel-Art in fester senkrechter Vogelperspektive, GTA 1 und GTA 2 nur als spielmechanische und atmosphärische Inspiration, konstante Tagesbeleuchtung [Z50–Z59]; Umgebungs-, Fahrzeug-, Schritt- und Naturgeräusche, optionale Retro-Musik, getrennt einstellbar, akustische Zurücknahme während Mathematikaufgaben, keine Sprachausgabe in der ersten Ausbaustufe [Z60–Z67]. Einzelheiten und offene Details: `WORLD_ZAHLENHEIM.md`, Abschnitte 14 und 15.

## 14. Konkrete Konzeption von Zahlenheim (Welt 1)
Zunächst wird ausschließlich Zahlenheim entwickelt und praktisch erprobt. Erst nach erfolgreicher Erprobung wird das Konzept auf weitere Welten übertragen [N33].

### 14.1 Stadtaufbau
Die Spielweltgestaltung von Zahlenheim ist in `WORLD_ZAHLENHEIM.md` beschrieben [D28, Z01–Z67]. Zusammenfassung:
- Gewachsene, fiktive bayerische Kleinstadt; kleinste der vier Welten [Z01, Z03].
- Fünf Stadtbereiche in verbindlicher grober Anordnung [Z02, Z06]:

| Lage | Stadtbereich | Besondere Gebäude und Orte [Z07] |
|---|---|---|
| Zentrum | Altstadt und Marktplatz | Rathaus, Marktplatz mit Brunnen, Kirche, Bäckerei, Eisdiele |
| Nordwesten | Schul- und Wohnviertel | Schule, Stadtbibliothek, Wohnhäuser, Spielplatz |
| Nordosten | Gewerbegebiet | Supermarkt, Baumarkt, Tankstelle, Autowerkstatt |
| Südwesten | Freizeit- und Sportbereich | Fußballplatz, Vereinsheim, Freibad, Sporthalle |
| Südosten | Grüner Ortsrand | Bauernhof, Weiher, kleines Waldstück, Feld- und Wanderwege, Aussichtshügel |

- Richtwerte: etwa 60 Gebäude, etwa 20 Straßen, Durchquerung zu Fuß in etwa drei bis vier Minuten; keine technischen Grenzwerte [Z03]. **Klarstellung 11.12.2026 (Runde A, F5 – DECISIONS.md „Technisches Kartenfundament Zahlenheim“):** Der Durchquerungsrichtwert von drei bis vier Minuten ist **nicht mehr der aktuelle Planungsrichtwert**; maßgeblich sind Weltgröße 5120 × 3840 Weltpixel, Durchquerung zu Fuß etwa 30–50 Sekunden und mit dem Fahrzeug etwa 15–30 Sekunden.
- Hybrides Straßennetz mit umlaufender Hauptverbindung, verwinkelten Altstadtgassen, regelmäßigeren Straßen im Wohn- und Gewerbegebiet sowie Fußwegen und versteckten Abkürzungen [Z04, Z35].
- Startpunkt auf dem Marktplatz [Z10]; natürliche Kartengrenzen und Straßensperren [Z11].

*Historischer Stand (N48, N49; abgelöst durch D28):* Stadtzentrum mit Pizzeria und Supermarkt, Gewerbegebiet mit Lagerhalle, Autowerkstatt und Baustelle, Freizeitbereich mit Stadtpark und Spielhalle, Stadtrand mit Geheimlabor; überwiegend rechtwinkliges Straßennetz mit regelmäßigen Häuserblöcken, Sackgassen, Hinterhöfen, schmalen Fußwegen und versteckten Abkürzungen.

### 14.2 Lehrkräfte
Namen und grundlegende Charakterkonzepte sind beschlossen und bleiben unverändert [N43, N44, E-08]. Die Spezialgebiete sind durch E-08 verbindlich festgelegt. Jede Kompetenz des Zielumfangs hat genau eine hauptverantwortliche Lehrkraft (Zuordnung in `CURRICULUM.md`); Überschneidungen sind zulässig, besonders bei vernetzenden Aufgaben [E-01c]. Unterschiedliche fachliche Umfänge sind ausdrücklich zulässig. Die Spezialgebiete sind **keine bestätigte vollständige Abdeckung** des Grundwissens 5 + 6: Die fachliche Einzelprüfung des Katalogs steht aus. Die Zuordnung mehrdeutiger Kompetenzen am zentralen mathematischen Lernziel ist vom Game Director bestätigt [K-L]. Im gesamten Zielumfang (108) verteilen sich die Hauptzuständigkeiten auf Herrn Komma 23, Herrn Ziffer 19, Frau Kubik 18, Herrn Winkel 17, Herrn Unbekannt 9, Frau Maß 9, Frau Bruchmann 8 und Frau Zufall 5.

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

**Geltung:** Diese Tabelle ist die einzige aktuelle Lehrkräftetabelle. Spezialgebiete und Kompetenzzahlen folgen D27/E-08 und K-L; die vollständige Zuordnung aller 108 Kompetenzen steht ausschließlich in `CURRICULUM.md`, die Spalte „Spezialgebiet“ ist eine Zusammenfassung. Die Standorte folgen Z08 (D28); Lehrkräfte stehen im Freien [Z09], Stadtbereiche in `WORLD_ZAHLENHEIM.md`, Abschnitt 6. Die Eigenarten nach N44 sind durch K-R vollständig bestätigt; die Schauplätze der Spezialmissionen sind an die Standorte angepasst (Abschnitt 14.3).

*Historisch (N43, durch Z08 ersetzt, nicht mehr verbindlich):* Aufenthaltsorte Herr Ziffer – Lagerhalle, Frau Bruchmann – Pizzeria, Herr Komma – Supermarkt, Frau Maß – Autowerkstatt, Herr Winkel – Stadtpark, Frau Kubik – Baustelle, Herr Unbekannt – Geheimlabor, Frau Zufall – Spielhalle.

### 14.3 Spezialmissionen
Die konkrete mathematische und technische Ausarbeitung erfolgt später [N45]. Grundsätze nach D28: konkrete Orte der Spielwelt, Mathematik erforderlich, überschaubare Wege, keine Zeitlimits, keine Strafen, kombinierbare Missionstypen, individuelle humorvolle Geschichten [Z43–Z49]. Titel und Persönlichkeiten bleiben unverändert; die Schauplätze sind an die Standorte nach Z08 angepasst [K-R]. Der feste Standort der Lehrkraft ist Ausgangspunkt der Mission, nicht zwingend der einzige Schauplatz; Spezialmissionen dürfen weitere Orte in Zahlenheim einbeziehen [K-R]. Konkrete Abläufe, Aufgabenfolgen, Dialoge und Belohnungen sind offen (K-C).

| Lehrkraft | Mission | Handlung | Schauplatz (Ausgangspunkt) [K-R] |
|---|---|---|---|
| Herr Ziffer | Inventurchaos | Verstreutes Schulmaterial finden und Bestände berechnen | Schule und Schulmaterial |
| Frau Bruchmann | Die perfekte Pizza | Pizzabestellungen berechnen und ausliefern | Bäckerei |
| Herr Komma | Schnäppchenjagd | Geschäfte anfahren und Angebote vergleichen | Supermarkt |
| Frau Maß | Die falsche Lieferung | Passende Ersatzteile anhand ihrer Maße finden und transportieren | Bauernhof (Ausgangspunkt, VL-E1) |
| Herr Winkel | Alles krumm! | Orte in der Stadt aufsuchen und geometrische Rätsel lösen | Marktplatz |
| Frau Kubik | Platzprobleme | Berechnen, welche Kisten auf eine Lagerfläche passen [K-S] | Lagerfläche im Außenbereich der Autowerkstatt |
| Herr Unbekannt | Das Geheimlabor | Durch mathematische Rätsel den Laboreingang öffnen; Interaktion am Laboreingang im Freien mit Missionsdialog [K-S] | Ausgangspunkt Stadtbibliothek |
| Frau Zufall | Der verschwundene Würfel | Einen versteckten Würfel finden und kombinatorische Aufgaben lösen | Vereinsheim |

*Historischer Wortlaut der angepassten Handlungen (N45, vor K-R/K-S):* Inventurchaos – „Verstreute Waren finden und Bestände berechnen“; Alles krumm! – „Orte im Stadtpark aufsuchen und geometrische Rätsel lösen“; Platzprobleme – „Berechnen, welche Kisten in einen Lagerraum passen“; Das Geheimlabor – „Durch mathematische Rätsel einen geheimen Raum öffnen“.

### 14.4 Besondere Orte

| Ort | Zugang |
|---|---|
| Versteckter Hinterhof | durch Auffinden |
| Geheimer Aussichtspunkt | durch Auffinden |
| Verlassene Werkstatt | durch Auffinden |
| Unterirdischer Raum | durch mathematisches Rätsel; versteckter Zugang im Freien mit Zugangsrätsel [K-S] |
| Geheimes Forschungslabor | durch mathematisches Rätsel; abgelegenes Laborgebäude mit Zugangsrätsel im Außenbereich [K-S] |

Diese fünf Orte sind die **besonderen Orte** von Zahlenheim; ihre Entdeckung ist Voraussetzung für das Meisterabzeichen [N41, K-Q]. Nach erfolgreicher Lösung eines Zugangsrätsels gilt der Ort als entdeckt; die Spielfigur betritt keinen Innenraum [K-S]. Der Geheime Aussichtspunkt darf am selben Schauplatz wie der Aussichtshügel (Z07) liegen; die Ausgestaltung erfolgt beim Levelentwurf [K-Q]. Dazu kommen etwa sieben **zusätzliche freiwillige Entdeckungsorte** (Richtwert), die beim Levelentwurf festgelegt werden und keine Voraussetzung für das Meisterabzeichen sind; mögliche Kategorien (Beispiele, keine Festlegung): Sehenswürdigkeiten, ungewöhnliche Orte, versteckte Besonderheiten, interessante Aussichtspunkte, mathematische Besonderheiten [K-Q]. Die Mechanik der mathematischen Zugänge ist offen (K-C). Die Orte sind unabhängig von den Spezialmissionen entdeckbar. Gleichartige Schauplätze und Missionsorte (z. B. Geheimlabor von Herrn Unbekannt und Geheimes Forschungslabor, Autowerkstatt von Frau Maß und Verlassene Werkstatt) sind bei der späteren Ausarbeitung eindeutig voneinander abzugrenzen [N46]. *Hinweis D28: Die Beispiele beziehen sich auf die früheren Aufenthaltsorte nach N43. Seit Z08 und K-R beginnt „Das Geheimlabor“ an der Stadtbibliothek und führt zu einem Laboreingang, „Platzprobleme“ spielt an der Autowerkstatt; die Abgrenzung zum Geheimen Forschungslabor und zur Verlassenen Werkstatt erfolgt beim Levelentwurf.*

## 15. Abgrenzung des Funktionsumfangs
**Nicht Bestandteil des Zielkonzepts:**
- Gewalt, Fahrzeugentwendung, Fahrzeugschäden, Treibstoff, Reparaturen, Strafen [N54–N56]; Polizei, Verfolgungsjagden, Tankmechanik [Z21]; Übernahme fahrender Fahrzeuge [Z13].
- Wirtschaftssystem, Shops, Währungen außer XP, Ansehenssystem [N03, N66].
- Fahrzeughandel, Garage, Fahrzeugsammlung, separates Inventar [N18, N64].
- Auftragsterminals und andere Auftraggeber als Lehrkräfte [N20].
- Charakterauswahl, Charaktereditor, unterschiedliche Fähigkeiten [N24].
- Tutorial, Einführungsmission, verpflichtende Erklärungen [N29].
- Übergeordnete Handlung, lineare Story, komplexe Hintergrundgeschichten oder Charakterbeziehungen [N07, N34].
- Komplexe Tagesabläufe, Wetter, Zufallsereignisse, Tag-Nacht-Wechsel [N19].
- Schnellreise innerhalb einer Stadt, automatische Routenberechnung, permanente Richtungspfeile [N28, N58].
- Zeitlimits, Minuspunkte, verlorene Leben [N13, N71].
- Zusätzliche Schwierigkeitsstufe nach dem dritten Stern [N42].
- Auswahl der Wahlpflichtfächergruppe [N23].
- Automatische dauerhafte Browserspeicherung als reguläres Spielstandssystem, Benutzerkonten, serverseitige Speicherung, Online-Ranglisten, Mehrspielermodus [N21, N89, N90].
- Sprachausgabe, aufwendige Zwischensequenzen, aufwendige individuelle Minispiele [N32, N65, N98].
- Nachbildung realer Städte, Schulgebäude oder Lehrkräfte [N05].

Weiterhin gültige Projektgrenzen (`AGENTS.md`): keine Laufzeit-KI, kein Tracking, keine Werbung, kein Backend, keine neuen Abhängigkeiten ohne begründete Freigabe.

## 16. Offene konzeptionelle und fachliche Punkte
**Stand 16.12.2026 (S-E0 bis S-E7):** Nr. 6 (XP-Balancing und Ranggrenzen), Nr. 8 (Belohnungen), Nr. 9 (Abenteuerbuch), Nr. 10 (Spielstandscode) sowie K-B, K-C, K-E und K-G sind für Zahlenheim entschieden; Umsetzung in den Paketen SP-1 bis SP-8 (`SPIELSYSTEM.md`, `DATENSCHUTZ.md`). Bis zum Merge der Pakete gilt der Ist-Stand der jeweiligen Abschnitte.

Die folgenden Punkte sind ausdrücklich offen und nicht durch dieses Dokument entschieden:
1. Vollständige fachliche Grundwissenszuordnung anhand des LehrplanPLUS (gemeinsame Inhalte I und II/III). *Für Zahlenheim liegt seit D27 ein Katalog mit 105 Referenzkompetenzen und Zuständigkeiten vor (`CURRICULUM.md`); die fachliche Einzelprüfung und Freigabe stehen aus. Für die Welten 2–4 ist nichts zugeordnet.*
2. Endgültige Anzahl und Themenverteilung der Lehrkräfte. *Für Zahlenheim durch E-08 präzisiert (acht Lehrkräfte mit verbindlichen Spezialgebieten); für die Welten 2–4 offen.*
3. Konkrete Inhalte und Gestaltung der Welten 2–4.
4. Konkrete Kartengrößen und Kartenlayouts. *Für Zahlenheim liegen Richtwerte (u. a. mittlere Kartengröße) und die verbindliche grobe Anordnung der fünf Stadtbereiche vor (Z03, Z06); konkrete Kartenabmessungen, Kartenentwurf und Kartendaten fehlen.*
5. Mathematische Ausarbeitung der Spezialmissionen.
6. XP-Balancing und Ranggrenzen.
7. Praktische Validierung der Sternschwelle (80 %).
8. Belohnungsdetails für besondere Orte und Spezialmissionen.
9. Konkrete technische Umsetzung des Abenteuerbuchs.
10. Technisches Format des Spielstandscodes.
11. Detaillierte Zielarchitektur.
12. Wiederverwendbarkeit einzelner vorhandener Implementierungsmodule.
13. Neue Roadmap und Entwicklungsreihenfolge.

**Klärungsbedarf aus den Konsistenzprüfungen** (nicht entschieden; Details, Abhängigkeiten und späteste Entscheidungszeitpunkte in `DECISIONS.md`, Abschnitte „Konzeptionelle Neuausrichtung“ und „Bereinigung nach der Konsistenzprüfung“). K-E, K-F und K-G sind spätestens vor der ersten praktischen Erprobung mit Schülerinnen und Schülern zu klären:
- K-A: Rückkehr ins Hauptmenü für den Weltenwechsel während einer laufenden Sitzung (N22, N84), ob es zusätzlich ein Pausenmenü im Spiel gibt, Weltenwechsel bei aktiver Mission und Erhalt des Fortschritts beim Wechsel innerhalb der Sitzung.
- K-B: Minimap im HUD: Das vorhandene HUD enthält eine Minimap; N27 nennt sie nicht, N28/N80 verorten die Karte im Abenteuerbuch. Ohne Minimap müsste bei Spezialmissionen mit Liefer-, Such- oder Erkundungsanteil das Abenteuerbuch geöffnet werden, was die Welt pausiert (N83).
- K-C: Konkrete Spielmechanik der Missionstypen Liefer-, Such-, Erkundungs- und Rätselauftrag sowie der mathematischen Zugänge zu besonderen Orten. Ihre Rolle (nur in Spezialmissionen) ist durch D26 geklärt.
- K-D: Auswahl von Missionsgröße und Schwierigkeitsstufe im Annahmedialog (Bedienablauf); zusätzlich, ob Spezialmissionen eine eigene Größen- oder Stufenwahl haben. *Für die wiederholbaren Missionen am 15.12.2026 entschieden (M-E2, `MISSIONEN_ZAHLENHEIM.md`): Wahl im Annahmedialog; die Frage zu Spezialmissionen bleibt offen.*
- K-E: Umgang mit nicht gesichertem Fortschritt, da der Spielstand ausschließlich über den Code erhalten bleibt: Bedeutung von „Spielende“, Neuladen der Seite, Verwerfen eines Hintergrund-Tabs durch iPadOS, Erhalt der Einstellungen (N21, N86, N88, N91).
- K-F: Darstellung der noch nicht entwickelten Welten 2–4 in der Weltenauswahl während der Entwicklung und Erprobung von Zahlenheim (N22, N33, N85).
- K-G: Datenschutzbewertung des Hostings und des Schuleinsatzes nach KDG, einschließlich Ablage des Spielstandscodes (N21, N89).
- K-H: Verhalten bei Kollisionen von Fahrzeugen mit Fußgängern und Lehrkräften (N19, N56). *Für automatische Fahrzeuge durch Z18 und Z20 präzisiert; für das von der Spielfigur gesteuerte Fahrzeug offen.*
- K-I: Abenteuerbucheinträge wiederkehrender Lehrkräfte (N36, N39, N77); erst für Welt 2 relevant.
- K-K: Geltung der gestalterischen Detailvorgaben aus `DESIGN_SYSTEM.md`, u. a. zu Fehlersounds und Umgebungsgeräuschen (N93–N98).

**Klärungsbedarf aus der fachlichen Konsolidierung (D27) – seit 09.12.2026 entschieden:**
- K-J: Zuordnung von Schwierigkeitsstufen zu Generatorfamilien und Generatorniveaus (N37) durch E-01 konzeptionell entschieden (Hybridmodell, Abschnitt 7.2); nur die technische Umsetzung steht aus.
- K-L: Zuordnung mehrdeutiger Kompetenzen am zentralen Lernziel bestätigt (GW5-01 Herr Ziffer; GW6-09, GW6-10, GW6-12, GW6-13, GW6-16, EZ-03 Herr Komma).
- K-M: EZ-01 bis EZ-06 in den Zielumfang aufgenommen (gesamt 108).
- K-N: Eingabe gemischter Zahlen über drei Felder (Abschnitt 7.5).
- K-O: Kein sichtbarer Begriff „ggT“ in Zahlenheim; vorhandene Vorkommen sind Korrekturbedarf Q16.
- K-P: Tausendergliederung ab fünf Stellen.

**Entschiedener Klärungsbedarf aus der Spielweltkonzeption** (D28, K-Q bis K-S; am 09.12.2026 vom Game Director entschieden, Details in `DECISIONS.md`, Abschnitt „Entscheidungen zu K-Q bis K-S“):
- K-Q *(entschieden)*: fünf besondere Orte als Voraussetzung für das Meisterabzeichen, etwa sieben zusätzliche freiwillige Entdeckungsorte (Abschnitte 4.5, 8.4, 14.4).
- K-R *(entschieden)*: Persönlichkeiten und Spezialmissionstitel unverändert, Schauplätze an Z08 angepasst (Abschnitte 14.2, 14.3).
- K-S *(entschieden)*: keine betretbaren Innenräume in der ersten vollständigen Erprobungsversion, Außeninteraktionen (Abschnitte 4.4, 14.3, 14.4).

**Weiterhin offen** sind außerdem die fachliche Abnahme der vorhandenen Generatorfamilien, die technische Umsetzung von E-01 bis E-10, die Korrektur der Qualitätsbefunde Q01–Q18 (`REQUIREMENTS.md`), die Bedienlösung der Eingabe gemischter Zahlen (AF18; die fachlichen Detailfragen sind durch R02–R04 entschieden), die verbleibenden Teile von O14 (die unabhängige amtliche Quellenprüfung durch Codex ist abgeschlossen, D27) sowie die fachliche und praktische Abnahme von P2.3.
