# Grundwissenskatalog

**Stand 09.12.2026 – Konsolidierung Zahlenheim nach den Entscheidungen E-01 bis E-10 und K-L bis K-P (DECISIONS.md D27).** Dieses Dokument enthält den amtlichen Quellenkatalog des Grundwissens der Jahrgangsstufen 5 und 6 (105 Referenzkompetenzen), die zugelassenen ergänzenden Fachlehrplaninhalte (6), den daraus beschlossenen GMA-Zielumfang für Zahlenheim (108) und die Abdeckungsmatrix der vorhandenen Generatorfamilien.

**Status:** Der Katalog ist **nicht fachlich freigegeben.** Die Zerlegung in 105 Kompetenzen, die Statusangaben und die Zuordnungen beruhen auf dem fachlichen Analysebericht „Zahlenheim-Grundwissensanalyse“ vom 09.12.2026 (geprüfter Stand `main` @ `751052cc4b173ee93a50d6479ba0bdd2c332684f`) und auf D27. Die Zuständigkeiten (K-L) und die Aufnahme der Ergänzungen (K-M) sind konzeptionell entschieden. Die fachliche Einzelprüfung und endgültige Abnahme jeder Kompetenz durch den Game Director stehen aus. Keine Zeile dieses Katalogs ist fachlich freigegeben; die Aufnahme einer Kompetenz oder Ergänzung in den Zielumfang ist keine fachliche Freigabe ihrer Generatoren.

**Abgrenzung Zielkonzept und Ist-Stand:** Spalten zu Zielumfang, Hauptlehrkraft und zulässigen Aufgabenformen beschreiben das **beschlossene Zielkonzept**. Die Spalten „Vorhandene Generatorfamilien“ und „Abdeckung“ beschreiben ausschließlich den **tatsächlich implementierten Stand** (`0.9.0-prototype`). Beschlossene, aber nicht implementierte Aufgabenformen erhöhen die Abdeckung nicht.

## 1. Fachlicher Umfang (E-02, E-05h)
Vier Kategorien werden konsequent unterschieden:

| Kategorie | Bedeutung | Umfang |
|---|---|---|
| Amtliches Grundwissen | Inhalte der amtlichen Dokumente „Grundlegende Inhalte“ (GI) Mathematik 5 und 6 der Realschule; bildet grundsätzlich den verbindlichen fachlichen Mindestumfang (E-02) | 105 Referenzkompetenzen (GW5-01 bis GW5-50, GW6-01 bis GW6-55) |
| Amtlicher GMA-Zielumfang | amtliches Grundwissen ohne die bewusst ausgeschlossenen Kompetenzen; umfasst auch Kompetenzen mit bewusst eingeschränktem Prüfumfang | 102 Referenzkompetenzen (95 verpflichtend vorgesehen, 7 bewusst eingeschränkt) |
| Zugelassene Ergänzungen | sinnvolle ergänzende Inhalte des Fachlehrplans (LehrplanPLUS) mit mathematischem oder didaktischem Mehrwert, ohne Inhalte späterer Jahrgangsstufen (E-02); **kein amtliches Grundwissen** | 6 ergänzende Fachlehrplaninhalte EZ-01 bis EZ-06, verbindlich aufgenommen (K-M, Abschnitt 8) |
| **Gesamter GMA-Zielumfang** | amtlicher Zielumfang und zugelassene Ergänzungen | **108** (95 + 7 + 6) |
| Bewusst ausgeschlossen | ausdrückliche Abweichung vom amtlichen Grundwissen durch den Game Director (E-05h); hat Vorrang vor der allgemeinen Grundwissensregel | GW5-11, GW5-13, GW5-14 |

Eine vollständige Abdeckung des Fachlehrplans ist nicht erforderlich (E-02). Die ausgeschlossenen Kompetenzen bleiben im Quellenkatalog sichtbar. Die 105 Referenzzeilen sind eine **projektinterne Gliederung** des amtlichen Grundwissens, keine amtlich vorgegebene Anzahl einzelner Kompetenzen. Die Spalte „Grundwissenskompetenz“ fasst die amtlichen Inhalte zusammen; ausdrücklich als projektseitig gekennzeichnete Aufgabenhandlungen oder Erweiterungen sind kein amtlicher Wortlaut.

**Quellen** (Einzelheiten und Prüfumfang in `CURRICULUM_SOURCES.md`): GI Mathematik 5, Realschule, Stand 23.04.2025, 19 Seiten; GI Mathematik 6, Realschule, Stand 19.04.2024, 24 Seiten; Zeichenkatalog Mathematik 5–10, Stand 12.07.2022, 5 Seiten. Die Seitenangaben „GI 5 S. x“ und „GI 6 S. x“ entsprechen PDF-Index und aufgedruckter Seitenzahl.

## 2. Legende
**Referenz-ID:** stabile fachliche Referenz (GW5-nn, GW6-nn) aus dem Analysebericht; keine technische ID. Die Lernbereichsangabe folgt dem Fachlehrplan.

**Dimension 1 – Amtliche Grundlage:** Alle 105 Einträge in Abschnitt 4 sind **amtliches Grundwissen**. Ergänzende Fachlehrplaninhalte stehen getrennt in Abschnitt 8 (Kennung EZ).

**Dimension 2 – GMA-Zielumfang:** *verpflichtend* (verpflichtend vorgesehen) · *eingeschränkt* (bewusst eingeschränkter Prüfumfang nach E-05) · *ausgeschlossen* (bewusst ausgeschlossen, E-05h) · *zugelassene Ergänzung* (zugelassene ergänzende Kompetenz nach K-M, nur Abschnitt 8).

**Dimension 3 – Tatsächliche technische Abdeckung** durch die vorhandenen 25 Generatorfamilien, gemessen an der amtlichen Kompetenz: *VOLL* · *TEILWEISE* · *FEHLT* · *PRÜFUNG OFFEN*. Die Werte stammen aus dem Analysebericht; nach dem unabhängigen Review (Befund A01) und dem unabhängigen Nachreview (N01, N04–N06, N10) wurden einzelne Einstufungen am Code und an den amtlichen Quellen nachgeprüft und korrigiert (Abschnitte 3a und 3b). Für eine Kompetenz mit eingeschränktem Prüfumfang darf künftig höchstens „VOLL (eingeschränkter Zielumfang)“ angegeben werden; eine vollständige Abdeckung der ursprünglichen amtlichen Kompetenz wird dadurch nicht behauptet.

**Dimension 4 – Fachliche Freigabe:** *Offen* · *Korrekturbedarf* (mindestens ein Qualitätsbefund aus `REQUIREMENTS.md` betrifft die abdeckende Familie; die Regel gilt gleichermaßen für die Ergänzungen in Abschnitt 8) · *Fachlich freigegeben* (nur bei ausdrücklicher Freigabe des Game Directors; derzeit GW6-04 und GW6-05, M-F4).

**Dimension 5 – Fachliche Zuständigkeit:** genau eine Hauptlehrkraft je aufgenommener Kompetenz nach den Spezialgebieten aus E-08; ausgeschlossene Kompetenzen haben keine Hauptlehrkraft. Vernetzungen stehen in Abschnitt 7.

**Zulässige Aufgabenformen** (Codes). Grundlage sind die Entscheidungen E-05a bis E-05k und der vorhandene Antwortvertrag. Die Codes Z, B und A geben eine fachliche Eignungseinschätzung wieder und legen die konkrete Aufgabenform nicht fest.

| Code | Aufgabenform | Grundlage | Technischer Stand |
|---|---|---|---|
| Z | Zahleneingabe (ganze Zahl oder Dezimalzahl) | vorhandener Antwortvertrag | vorhanden |
| B | Brucheingabe | vorhandener Antwortvertrag | vorhanden |
| A | Auswahl aus vorgegebenen Antworten (auch Abbildungen, Begründungen, Darstellungen) | vorhandener Antwortvertrag; E-05a–c, e–g, i | vorhanden (Single Choice) |
| K | Koordinatenpaar eingeben | E-05b, E-05d | nicht vorhanden (AF06) |
| G | Punkt durch Antippen im Gitternetz bestimmen | E-05b, E-05d | nicht vorhanden (AF07) |
| R | Konstruktionsschritte in die richtige Reihenfolge bringen | E-05a | nicht vorhanden (AF09) |
| L | strukturierte Lösungsmenge (vorgegebene Mengenklammern, Eingabefeld, Auswahl der leeren Menge) | E-05k | nicht vorhanden (AF05) |
| E | fehlende Werte oder Einträge in Diagramm oder Baumdiagramm ergänzen | E-05e, E-05f | nicht vorhanden (AF10) |
| M | gemischte Zahl in drei getrennten Feldern (Ganzzahlanteil, Zähler, Nenner) | K-N | nicht vorhanden (AF18) |

Die Anforderungen AF01–AF20 und die Qualitätsbefunde Q01–Q18 stehen in `REQUIREMENTS.md`.

## 3. Zählungen
Statuszählungen nach Kompetenzen; sie sind ungewichtet und keine Aussage über fachlichen Anteil oder Entwicklungsaufwand. Die Werte wurden aus den Tabellen in Abschnitt 4 maschinell ausgezählt und mit dem Analysebericht (Kapitel 1, 5 und 6.1) abgeglichen.

**Amtlicher Gesamtumfang, beschlossener Zielumfang und tatsächliche Abdeckung:**

| Umfang | Kompetenzen | VOLL | TEILWEISE | FEHLT | PRÜFUNG OFFEN |
|---|---:|---:|---:|---:|---:|
| Amtlicher Quellenkatalog Jgst. 5 | 50 | 12 | 12 | 26 | 0 |
| Amtlicher Quellenkatalog Jgst. 6 | 55 | 11 | 22 | 22 | 0 |
| **Amtlicher Quellenkatalog gesamt** | 105 | 23 | 34 | 48 | 0 |
| davon bewusst ausgeschlossen (E-05h) | 3 | 0 | 0 | 3 | 0 |
| **Amtlicher GMA-Zielumfang** | 102 | 23 | 34 | 45 | 0 |
| davon verpflichtend vorgesehen | 95 | 23 | 34 | 38 | 0 |
| davon bewusst eingeschränkter Prüfumfang | 7 | 0 | 0 | 7 | 0 |
| **Zugelassene Ergänzungen** (EZ-01 bis EZ-06, kein amtliches Grundwissen) | 6 | 4 | 2 | 0 | 0 |
| **Gesamter GMA-Zielumfang** | 108 | 27 | 36 | 45 | 0 |

„VOLL“ und „TEILWEISE“ bei den Ergänzungen beziehen sich auf den ergänzenden Inhalt selbst (Abschnitt 8); die Abdeckung des amtlichen Grundwissens erhöht sich dadurch nicht.

**Hauptzuständigkeit im gesamten Zielumfang** (K-L bestätigt; Abdeckungsspalten über alle Kompetenzen der Lehrkraft einschließlich Ergänzungen):

| Hauptlehrkraft | amtlicher Zielumfang | davon eingeschränkt | Ergänzungen | **Gesamt** | VOLL | TEILWEISE | FEHLT | PRÜFUNG OFFEN | Generatorfamilien mit Hauptbezug |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Herr Ziffer | 19 | 0 | 0 | 19 | 4 | 8 | 7 | 0 | M05-INT-01/02/03; M06-ALG-02 nur teilweise (GW5-07/08) |
| Frau Bruchmann | 8 | 0 | 0 | 8 | 1 | 3 | 4 | 0 | M06-FRAC-01/02 |
| Herr Komma | 22 | 1 | 1 (EZ-03) | 23 | 7 | 10 | 6 | 0 | M06-PROP-01/02/03, M05-GRO-05 |
| Frau Maß | 7 | 0 | 2 (EZ-01, EZ-02) | 9 | 6 | 3 | 0 | 0 | M05-GRO-01/02/03/04 |
| Herr Winkel | 17 | 4 | 0 | 17 | 0 | 1 | 16 | 0 | keine (M06-PROP-01 nur teilweise für GW5-34) |
| Frau Kubik | 15 | 1 | 3 (EZ-04 bis EZ-06) | 18 | 9 | 3 | 6 | 0 | M05-GEO-01/02/03, M06-GEO-01 bis 06 |
| Herr Unbekannt | 9 | 0 | 0 | 9 | 0 | 8 | 1 | 0 | M06-ALG-01/02/03; M06-PROP-01 nur teilweise (GW6-39) |
| Frau Zufall | 5 | 1 | 0 | 5 | 0 | 0 | 5 | 0 | keine |
| **Summe** | 102 | 7 | 6 | **108** | 27 | 36 | 45 | 0 | – |

Ohne Ergänzungen (nur amtlicher Zielumfang) gelten die Abdeckungswerte VOLL 23, TEILWEISE 34, FEHLT 45, PRÜFUNG OFFEN 0; von den Ergänzungen sind vier VOLL (Herr Komma +1, Frau Maß +1, Frau Kubik +2) und zwei TEILWEISE (Frau Maß: EZ-01; Frau Kubik: EZ-06).

| Jgst. | Lernbereich | Kompetenzen | ausgeschlossen | VOLL | TEILWEISE | FEHLT | PRÜFUNG OFFEN |
|---|---|---:|---:|---:|---:|---:|---:|
| 5 | LB 1 – Natürliche Zahlen | 15 | 3 | 0 | 5 | 10 | 0 |
| 5 | LB 2 – Ganze Zahlen | 8 | 0 | 4 | 3 | 1 | 0 |
| 5 | LB 3 – Geometrische Grundvorstellungen | 12 | 0 | 0 | 1 | 11 | 0 |
| 5 | LB 4 – Größen | 7 | 0 | 5 | 2 | 0 | 0 |
| 5 | LB 5 – Umfang und Flächeninhalt | 4 | 0 | 3 | 1 | 0 | 0 |
| 5 | LB 6 – Auswertung von Daten | 4 | 0 | 0 | 0 | 4 | 0 |
| 6 | LB 1 – Rationale Zahlen | 19 | 0 | 1 | 8 | 10 | 0 |
| 6 | LB 2 – Achsenspiegelung und Symmetrie | 7 | 0 | 0 | 0 | 7 | 0 |
| 6 | LB 3 – Flächeninhalt | 5 | 0 | 4 | 1 | 0 | 0 |
| 6 | LB 4 – Raumgeometrie | 4 | 0 | 0 | 0 | 4 | 0 |
| 6 | LB 5 – Terme und Gleichungen | 9 | 0 | 0 | 8 | 1 | 0 |
| 6 | LB 6 – Direkte Proportionalität | 11 | 0 | 6 | 5 | 0 | 0 |

Fachliche Freigabe (Stand 16.12.2026: GW6-04 und GW6-05 freigegeben, M-F4):

| Umfang | Einträge | fachlich freigegeben | Korrekturbedarf | Offen |
|---|---:|---:|---:|---:|
| Amtlicher Quellenkatalog | 105 | 2 | 23 | 80 (davon die drei ausgeschlossenen Kompetenzen) |
| Amtlicher GMA-Zielumfang | 102 | 2 | 23 | 77 |
| Zugelassene Ergänzungen | 6 | 0 | 5 | 1 |
| Gesamter GMA-Zielumfang | 108 | 2 | 28 | 78 |

*Änderung nach der fachlichen Abnahme (M-F4, 16.12.2026):* GW6-04 und GW6-05 wechseln von „Korrekturbedarf“ zu „Fachlich freigegeben“. Q16 ist behoben (MA-1), der Game Director hat die Prüfvorlage des Rezepts `frau-bruchmann-s1` abgenommen (M-F1) und die beiden Kompetenzen ausdrücklich fachlich freigegeben. Technische Abdeckung (Dimension 3) und offene Anforderungen bleiben unverändert, insbesondere die Eingabe gemischter Zahlen für GW6-05 (AF18).

*Nachtrag Q-Befunde (16.12.2026, ohne Statusänderung):* In der Spalte „Q-Befunde“ ist der Bearbeitungsstand von Q11, Q15 und Q16 vermerkt. Q11 ist mit MB-4 korrigiert (kein sichtbares „umgekehrt proportional“, auch nicht als Distraktor), Q15 mit MB-2 für das Literzeichen (ℓ, mℓ, hℓ); dℓ, cℓ und das Jahr bleiben offen (AF12). Beide Korrekturen sind mit der Freischaltung der Aufträge angenommen (M-F5). Q16 ist behoben und abgenommen (MA-1, M-F1, M-F4). Eine fachliche Freigabe der betroffenen Katalogeinträge hat der Game Director nicht erteilt; ihr Status bleibt „Korrekturbedarf“, weil Q12, Q13, Q14, Q18, Q02 sowie die offenen Teile von Q15 weiter gelten oder die Freigabe aussteht. Die Zählung oben ist unverändert.

*Änderung gegenüber dem ersten Stand von D27 (22 Korrekturbedarf):* GW6-04 und GW6-05 wechseln von „Offen“ zu „Korrekturbedarf“, weil der neue Qualitätsbefund Q16 (sichtbarer Begriff „ggT“, Entscheidung K-O) ihre abdeckenden Familien M06-FRAC-01 und M06-FRAC-02 betrifft (Regel in Dimension 4). Alle übrigen Freigabestatus sind unverändert.

*Änderung nach dem unabhängigen Review (Befund A02):* EZ-01 und EZ-03 wechseln von „Offen“ zu „Korrekturbedarf“. Q15 betrifft ihre abdeckenden Familien M05-GRO-01 und M05-GRO-05 nachweislich (Literzeichen „l“ statt „ℓ“, siehe Abschnitt 3a); die Regel aus Dimension 4 gilt auch für die Ergänzungen. Die amtlichen Freigabestatus sind unverändert (GW6-04 und GW6-05 bleiben nach R01 „Korrekturbedarf“).

*Änderung nach dem unabhängigen Nachreview (N02, N03):* GW6-19 wechselt von „Offen“ zu „Korrekturbedarf“, weil der neue Qualitätsbefund Q17 (Hinweis zur Division durch Dezimalzahlen) die abdeckende Variante „loesen-dezimal“ von M06-ALG-03 betrifft; GW6-44 war bereits „Korrekturbedarf“ (Q10) und erhält zusätzlich Q17. Q18 (altersgerechte Vergleichsgrößen) betrifft EZ-01, das wegen Q15 bereits „Korrekturbedarf“ hat. Neu: amtlich 25 Korrekturbedarf, 80 offen; Gesamtzielumfang 30 Korrekturbedarf, 78 offen.

### 3a. Änderungen der Einstufungen nach dem unabhängigen Review (A01, A02)
Gegenüber dem geprüften Stand `7efb99d` wurden die folgenden Einstufungen einzeln am Generatorcode (`main` @ `751052c`, Anwendungscode unverändert) nachgeprüft und geändert. Zeilenangaben beziehen sich auf diesen Stand. Weitere Einträge wurden auf denselben Fehlertyp geprüft (VOLL trotz fehlender Aufgabenhandlung; Status ohne Codebeleg) und blieben unverändert; die Prüfung ist im Anschluss an die Tabelle dokumentiert.

| Kompetenz | Dimension | Bisher | Neu | Begründung | Codebeleg bzw. Befund |
|---|---|---|---|---|---|
| GW6-38 | Abdeckung | VOLL | TEILWEISE | Die Kompetenz verlangt das Anlegen einer Wertetabelle. Die Variante „wertetabelle“ gibt vier x-Werte und drei Termwerte vor; gesucht ist nur ein fehlender Termwert. Selbstständiges Anlegen (x-Werte wählen, mehrere Termwerte berechnen und eintragen) wird nicht geprüft. | `src/math/generators/alg01.ts` 338–353 (`wertetabelle`: `kandidaten.slice(0, 4)`, eine Zeile „?“, Aufgabentext „Berechne den fehlenden Termwert.“, `answerType: 'number'`) |
| GW6-44 | Abdeckung | VOLL | TEILWEISE | Vorhanden: Lösen über G mit Anzeige „L = {Eingabefeld}“ (Varianten „loesen-addition“, „loesen-multiplikation“, „loesen-dezimal“); leere Lösungsmenge als eigene Auswahlaufgabe (Variante „grundmengenpruefung“, Optionen stets L = ∅ und drei einelementige Mengen). Nicht vorhanden: Probe als Aufgabenhandlung (nur Schritt der Musterlösung) und die leere Lösungsmenge als Antwortmöglichkeit beim Lösen selbst. Die geplante strukturierte Eingabe nach AF05 ist Zielform und wird nicht als vorhandene Abdeckung gezählt. Der bisherige Eintrag war zudem widersprüchlich (VOLL mit eingetragener fehlender Aufgabenform). | `alg03.ts` 21–23 (Renderer-Metadaten `loesungsmenge`), 202–217, 248–263, 307–323 (`loesungsmenge: 'wert'`), 437–493 und 541–561 (`grundmengenpruefung`, `answerType: 'single_choice'`), 139–164, 625, 730 (Probe nur in `solution`); `src/ui/taskOverlay/overlay.ts` 342–345 (Mengenklammern um das Eingabefeld), `answer.ts` 39 |
| GW6-19 | Abdeckung (Begründung) | TEILWEISE (Begründung: „Divisor als Dezimalzahl nicht nachgewiesen“) | TEILWEISE (Begründung korrigiert) | Die Division durch eine Dezimalzahl ist eingebettet nachgewiesen: In „loesen-dezimal“ (Multiplikationsfall) ist der Koeffizient a = ±k/2 mit k = 1 … 9; bei ungeradem k ist der Divisor eine Dezimalzahl (0,5; 1,5; … 4,5); Hinweis 2 verlangt „Dividiere beide Seiten durch a“. Es fehlen eigenständige Divisionsaufgaben, Divisoren mit anderen Dezimalstellen und die ausdrückliche Anwendung von „Komma verschieben“. Status bleibt TEILWEISE. | `alg03.ts` 298–305 (`makeRational(±halbe, 2)`), 326–332 (Hinweise) |
| EZ-01 | Abdeckung | VOLL | TEILWEISE | Nach der Präzisierung des Game Directors umfasst EZ-01 eigenständiges Schätzen und das Beurteilen der Plausibilität. M05-GRO-01 stellt ausschließlich Auswahlaufgaben (passende Einheit, plausible Größenangabe, Vergleich); eine eigenständig erzeugte Schätzung wird nicht erhoben. | `gro01.ts` 6–14 (Dateikopf: „Alle Aufgaben sind Single-Choice-Aufgaben …“; „Schätzaufgaben werden als Auswahl … gestellt“); Varianten „einheit-waehlen“ (108), „masszahl-einheit“ (162) |
| EZ-01 | Fachliche Freigabe | Offen | Korrekturbedarf | Q15 betrifft M05-GRO-01: Literzeichen „l“, „ml“, „hl“ statt „ℓ“, „mℓ“, „hℓ“ in Aufgaben, Hinweisen und Erklärungen. | `gro01.ts` 89–90, 112, 147, 212, 291–303, 371–372; Q15 |
| EZ-03 | Fachliche Freigabe | Offen | Korrekturbedarf | Q15 betrifft M05-GRO-05: Einheit „l“ im Kontext Hohlmaß. | `gro05.ts` 128; Q15 |

**Geprüft und unverändert** (Stand nach A01; durch das Nachreview für GW5-43, GW5-46, GW6-39, GW6-49 und EZ-06 überholt, siehe Abschnitt 3b) (gleicher Fehlertyp ausgeschlossen): Alle übrigen VOLL-Einträge wurden mit den Variantenlisten der abdeckenden Familien abgeglichen, insbesondere GW5-36/37/39/40 (M05-GRO-01/02), GW5-42 (M05-GRO-04: Verkleinerung „karte“, „wirkliche-laenge“; Vergrößerung „vergroesserung“, „massstab-vergroesserung“), GW6-04 (M06-FRAC-01: „kuerzen“, „erweitern-faktor“, „erweitern-zielnenner“), GW6-46 bis GW6-50 und GW6-52/53 (M06-PROP-01/02/03), EZ-02 (M05-GRO-03), EZ-04 und EZ-05 (M05-GEO-01 Niveau 2: fehlende Seite aus dem Umfang, Umfang von Vielecken; M05-GEO-02 Niveau 2: fehlende Seite aus dem Flächeninhalt), EZ-06 (M06-GEO-05). Kein weiterer VOLL-Eintrag nennt eine fehlende Aufgabenform. Die TEILWEISE-Einträge mit eingebetteter Abdeckung (GW5-18, GW6-17, GW6-18) sind durch Varianten belegt (M05-INT-01; `alg01.ts` 234–262 `termwert-dezimal`; M06-GEO-06 Niveau 2 Quader mit Dezimalmaßen). Die FEHLT-Einträge wurden per Stichwortsuche gegengeprüft (Volumen, Runden, Betrag, Primzahl, Teilbarkeit, gemischte Zahl, Kehrwert, Raumeinheiten); keine Variante prüft diese Handlungen. *Historischer Hinweis, durch N01 entschieden (Abschnitt 3b):* M06-PROP-01 („graph-ablesen“) lässt einen Wertepaaranteil an einem Proportionalitätsgraphen ablesen; dies ist bei GW5-34 als TEILWEISE berücksichtigt, bei GW6-39 (grafische Wertetabelle eines Terms) nicht. Ob diese Variante auch GW6-39 teilweise abdeckt, ist eine fachliche Einordnung für den Game Director (`DECISIONS.md`, D27, „Weiterhin offen nach D27“).

### 3b. Änderungen nach dem unabhängigen Nachreview (N01–N17, Stand `862a31d`)
Vom Game Director bestätigte Ergebnisse des unabhängigen Codex-Nachreviews einschließlich der unabhängigen amtlichen Quellenprüfung (`CURRICULUM_SOURCES.md`, Abschnitt „Unabhängige Quellenprüfung (Codex)“). Zeilenangaben beziehen sich auf `main` @ `751052c`; der Anwendungscode ist unverändert. Die Einstufungen GW6-19, GW6-38, GW6-44 und EZ-01 (TEILWEISE, Abschnitt 3a) bleiben erhalten.

**Abdeckung und fachlicher Status:**

| Kompetenz | Befund | Dimension | Bisher | Neu | Begründung | Code- bzw. Quellenbeleg |
|---|---|---|---|---|---|---|
| GW6-39 | N01 | Abdeckung | FEHLT | TEILWEISE | Die Variante „graph-ablesen“ verlangt, zu einem vorgegebenen x-Wert den y-Wert an einem Graphen abzulesen. Nicht abgedeckt: Ablesen vollständiger Wertepaare, selbstständiges Eintragen von Punkten, die volle Breite grafischer Wertetabellen; die Variante ist auf direkt proportionale Zuordnungen beschränkt. | `prop01.ts` 547–586; GI 6 S. 17 (sieben Wertepaare einer Termwertetabelle auf einem Gitter) |
| GW5-43 | N04 | Abdeckung | PRÜFUNG OFFEN | TEILWEISE | Vorhanden sind einfache und mehrstufige Umrechnungen einzelner Flächenangaben; Umrechnungen gemischter Flächenangaben fehlen. Seiten in verschiedenen Längeneinheiten (M05-GEO-02 „einheiten-gemischt“) sind kein Nachweis gemischter Flächenangaben. | `geo03.ts` 89–159; `geo02.ts` 174–193; GI 5 S. 16 (5 km² 12 a = 50 012 a) |
| GW6-49 | N05 | Abdeckung | VOLL | TEILWEISE | Vorhanden: Auswahl einer vorgegebenen Verhältnisgleichung („verhaeltnisgleichung-auswahl“) und Lösen einer vorgegebenen Gleichung („verhaeltnisgleichung-sachkontext“ mit vorgegebener Formel u. a.). Nicht vorhanden: selbstständiges Aufstellen. GI 6 S. 22 zeigt Bilden und Lösen; das eigenständige Aufstellen ist Bestandteil der bestätigten projektinternen Zielkompetenz. | `prop02.ts` 505–523, 713–724; GI 6 S. 22; FLP M6 LB 6 |
| EZ-06 | N06 | Abdeckung | VOLL | TEILWEISE | Die Aufgaben geben die Zerlegung in Teilfiguren vor („Die Figur besteht aus …“); die selbstständige Wahl geeigneter Teilfiguren fehlt. | `geo08.ts` 56–100, 124–143, 259–283; FLP M6 LB 3 (LIS-Export M6 S. 2: Zerlegen in geeignete Teilfiguren); Methode GI 5 S. 16 |
| GW5-46 | N10 | Generatorbeleg | M05-GEO-03, M05-GEO-01 (Niveau 3), M06-GEO-05 | M05-GEO-03 (Niveau 2: „l-form“; Niveau 3: „ergaenzung“, „aussparung“, „sachaufgabe-grundstueck“), M06-GEO-05 | M05-GEO-01 Niveau 3 („l-form-zerlegt“, „l-form-umfang“) fragt den Umfang in cm ab, nicht den Flächeninhalt. VOLL bleibt durch M05-GEO-03 (Niveau 2: „l-form“; Niveau 3: „ergaenzung“, „aussparung“, „sachaufgabe-grundstueck“; `geo03.ts` 256–258, 383–388: Flächeninhalt zusammengesetzter Figuren) und M06-GEO-05 belegt. Zerlegen ist amtlich (GI 5 S. 16), Ergänzen projektseitig zugelassener Lösungsweg. | `geo01.ts` 256–266; `geo03.ts` 223, 276, 320, 362; GI 5 S. 16 |
| GW6-19 | N02 | Fachliche Freigabe | Offen | Korrekturbedarf | Q17 betrifft die abdeckende Variante „loesen-dezimal“. | `alg03.ts` 283–337 (insbesondere 325–332); GI 6 S. 9 |
| GW6-44 | N02 | Q-Befunde | Q10 | Q10, Q17 | Status bleibt „Korrekturbedarf“. | wie GW6-19 |
| EZ-01 | N03 | Q-Befunde | Q15 | Q15, Q18 | Status bleibt „Korrekturbedarf“; Q18 betrifft die Teilhandlung Plausibilitätsbeurteilung. | `gro01.ts` 298–303 |

**Beschreibungen und Quellenzuordnungen ohne Statusänderung** (Abdeckung jeweils am Code geprüft; kein vorhandener Generator erhebt die ergänzten Inhalte, deshalb bleibt der Status):

| Kompetenz | Befund | Änderung | Abdeckung |
|---|---|---|---|
| GW5-24 | N17 | Zugehörigkeit und Nichtzugehörigkeit eines Punkts zu einer Geraden mit ∈ und ∉ ergänzt (GI 5 S. 8) | FEHLT (unverändert; keine Geometriegrundbegriffe im Generatorbestand) |
| GW5-25 | N17 | Lagebeziehung „nicht senkrecht“ ergänzt (GI 5 S. 8) | FEHLT (unverändert) |
| GW6-21 | N13 | vollständige Eigenschaftsliste nach GI 6 S. 10 (geraden-, kreis-, parallelentreu, Umkehrbarkeit, Fixpunktgerade, Fixgeraden, Kongruenz; Flächentreue als Folge der Kongruenz) | FEHLT (unverändert; kein Generator zur Achsenspiegelung) |
| GW6-32 | N14 | amtliche Reihe m³, dm³, cm³, mm³ (GI 6 S. 15) von der projektinternen Erweiterung bis km³ (AF12) getrennt | FEHLT (unverändert) |
| GW6-05 | N16 | GI 6 S. 3 belegt die gemischte Zahl als Ergebnis; gemischte Zahlen als Operanden sind projektinterne Erweiterung | TEILWEISE (unverändert) |
| GW6-10 | N16 | GI 6 S. 5 (Dezimaldarstellung) und ergänzende Prozentbezüge S. 6, 8, 22 getrennt | FEHLT (unverändert) |
| GW6-42 | N16 | Beispiele GI 6 S. 19 von den aus den Rechengesetzen abgeleiteten Handlungen Ausmultiplizieren und Ausklammern getrennt; ergänzend GI 5 S. 4, FLP M6 LB 5 | TEILWEISE (unverändert) |
| GW6-45 | N16 | Graphbeispiele GI 6 S. 20 und Tabellenbezüge S. 21 bzw. FLP M6 LB 6 getrennt; Füllgraph, Preisstaffel, diskrete Zuordnung als projektseitige Aufgabenhandlungen gekennzeichnet | TEILWEISE (unverändert) |
| GW6-44 | N12 | Quellenhinweis: Die amtliche Einsetzprobe auf GI 6 S. 19 enthält einen Druckfehler (−3 + 8 = −5 statt 5); das Verfahren der Probe bleibt gültig | TEILWEISE (unverändert) |
| GW6-41, GW6-46 | A03 | Rückverweis auf AF19; die vorhandene Auswahl eines vorgegebenen Gegenbeispiels ist nicht dessen eigenständige Bestimmung; „VOLL“ bei GW6-46 bezieht sich nur auf Erkennen und Quotientengleichheit | TEILWEISE bzw. VOLL (unverändert) |

## 4. Katalog und Abdeckungsmatrix

### Jahrgangsstufe 5 (GI 5, Stand 23.04.2025)

#### LB 1 – Natürliche Zahlen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-01 | 5 | LB 1 | Zahlenmengen ℕ, ℕ₀, ℤ, Grundmenge G, Lösungsmenge L und leere Menge kennen; Zeichen ∈, ∉, =, ≠, <, ≤, >, ≥ verwenden | GI 5 S. 2 | verpflichtend | Herr Ziffer | A | M06-ALG-03 (Grundmengenprüfung) | TEILWEISE | Zugehörigkeit zu ℕ/ℕ₀/ℤ, ∈/∉, Vergleichszeichen | – | – | Offen |
| GW5-02 | 5 | LB 1 | Fachbegriffe der Grundrechenarten (Summand/Summe, Minuend/Subtrahend/Differenz, Faktor/Produkt, Dividend/Divisor/Quotient) zuordnen | GI 5 S. 2 | verpflichtend | Herr Ziffer | A | – | FEHLT | Begriffszuordnung | – | – | Offen |
| GW5-03 | 5 | LB 1 | Potenz, Basis und Exponent benennen; Potenzen natürlicher Zahlen berechnen | GI 5 S. 2 | verpflichtend | Herr Ziffer | Z, A | – | FEHLT | Potenzwerte, Basis/Exponent | kleine Basen und Exponenten (ohne Taschenrechner, E-07) | – | Offen |
| GW5-04 | 5 | LB 1 | Quadratzahlen 1² bis 20² sicher abrufen | GI 5 S. 3 | verpflichtend | Herr Ziffer | Z | – | FEHLT | Abruf, auch rückwärts | – | – | Offen |
| GW5-05 | 5 | LB 1 | Rechnen mit 0; Division durch 0 ist nicht definiert | GI 5 S. 3 | verpflichtend | Herr Ziffer | Z, A | M05-INT-01/02/03 (0 als Operand) | TEILWEISE | „Division durch 0 nicht definiert“ | Antwort „nicht definiert“ nur als Auswahl darstellbar | – | Offen |
| GW5-06 | 5 | LB 1 | Rechenreihenfolge: Klammern von innen nach außen (auch eckige), Potenz vor Punkt vor Strich | GI 5 S. 3 | verpflichtend | Herr Ziffer | Z | M05-INT-03 | TEILWEISE | Potenzen, eckige Klammern in ℕ₀ | – | Q01 | Korrekturbedarf |
| GW5-07 | 5 | LB 1 | Kommutativ- und Assoziativgesetz zum vorteilhaften Rechnen nutzen | GI 5 S. 3 | verpflichtend | Herr Ziffer | Z, A | M06-ALG-02 | TEILWEISE | vorteilhaftes Rechnen mit Zahlen | GI 5: mit Zahlen; ALG-02 arbeitet mit Variablen | – | Offen |
| GW5-08 | 5 | LB 1 | Distributivgesetz (Multiplikation und Division über Summe und Differenz) zum vorteilhaften Rechnen nutzen | GI 5 S. 4 | verpflichtend | Herr Ziffer | Z, A | M06-ALG-02 | TEILWEISE | Zahlenbeispiele, Divisionsformen | – | – | Offen |
| GW5-09 | 5 | LB 1 | Natürliche Zahlen auf Zehner, Hunderter, Tausender … runden | GI 5 S. 4 | verpflichtend | Herr Ziffer | Z | – | FEHLT | Rundungsaufgaben | Rundungsstelle eindeutig angeben; exakte Prüfung, keine Toleranz (E-05j) | – | Offen |
| GW5-10 | 5 | LB 1 | Primzahlen erkennen; die ersten zehn Primzahlen kennen | GI 5 S. 4 | verpflichtend | Herr Ziffer | A, Z | – | FEHLT | Erkennen, Angeben | 1 ist keine Primzahl | – | Offen |
| GW5-11 | 5 | LB 1 | Natürliche Zahlen in Primfaktoren zerlegen, auch in Potenzschreibweise | GI 5 S. 4 | ausgeschlossen | – | – | – | FEHLT | – (ausgeschlossen) | bewusst ausgeschlossen (E-05h) | – | Offen |
| GW5-12 | 5 | LB 1 | Teilbarkeit durch 2, 3, 5, 9, 25 und durch Stufenzahlen entscheiden | GI 5 S. 5 | verpflichtend | Herr Ziffer | A, Z | – | FEHLT | Ja/Nein-Entscheidung, Ziffer ergänzen | 4 und 6 nicht in den GI | – | Offen |
| GW5-13 | 5 | LB 1 | Teilermengen angeben; ggT über Teilermengen bestimmen | GI 5 S. 5 | ausgeschlossen | – | – | – | FEHLT | – (ausgeschlossen) | bewusst ausgeschlossen (E-05h); interner ggT zum Kürzen unberührt | – | Offen |
| GW5-14 | 5 | LB 1 | Vielfachenmengen angeben; kgV über Vielfachenmengen bestimmen | GI 5 S. 5 | ausgeschlossen | – | – | – | FEHLT | – (ausgeschlossen) | bewusst ausgeschlossen (E-05h) | – | Offen |
| GW5-15 | 5 | LB 1 | Anzahl von Möglichkeiten mit Baumdiagramm bestimmen (Zählprinzip) | GI 5 S. 19 | verpflichtend | Frau Zufall | Z, A, E | M05-KOM-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Anzahl bestimmen, Baumdiagramm auswerten, auswählen, ergänzen | kein Baumdiagrammeditor (E-05f) | – | Offen |

#### LB 2 – Ganze Zahlen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-16 | 5 | LB 2 | Ganze Zahlen an der Zahlengeraden darstellen und vergleichen; Gegenzahl bestimmen | GI 5 S. 13 | verpflichtend | Herr Ziffer | Z, A | M05-INT-01 (Niveau 2) | TEILWEISE | Gegenzahl, Ordnen, Ablesen an der Zahlengeraden | – | – | Offen |
| GW5-17 | 5 | LB 2 | Betrag einer ganzen Zahl angeben | GI 5 S. 13 | verpflichtend | Herr Ziffer | Z | – | FEHLT | Betrag bestimmen | – | – | Offen |
| GW5-18 | 5 | LB 2 | Vorzeichen und Rechenzeichen unterscheiden | GI 5 S. 13 | verpflichtend | Herr Ziffer | A | M05-INT-01 (implizit) | TEILWEISE | ausdrückliche Unterscheidung | – | – | Offen |
| GW5-19 | 5 | LB 2 | Ganze Zahlen addieren | GI 5 S. 13–14 | verpflichtend | Herr Ziffer | Z | M05-INT-01 | VOLL | – | – | – | Offen |
| GW5-20 | 5 | LB 2 | Subtrahieren als Addieren der Gegenzahl | GI 5 S. 14 | verpflichtend | Herr Ziffer | Z | M05-INT-01 | VOLL | – | – | – | Offen |
| GW5-21 | 5 | LB 2 | Klammern um Vorzeichen auflösen, Summen vereinfacht schreiben | GI 5 S. 14 | verpflichtend | Herr Ziffer | Z | M05-INT-01 (Niveau 3) | TEILWEISE | Auflösen von Vorzeichenklammern ausdrücklich | – | – | Offen |
| GW5-22 | 5 | LB 2 | Vorzeichenregeln für Multiplikation und Division | GI 5 S. 15 | verpflichtend | Herr Ziffer | Z | M05-INT-02 | VOLL | – | – | – | Offen |
| GW5-23 | 5 | LB 2 | Rechenreihenfolge und Rechengesetze auf ganze Zahlen anwenden | GI 5 S. 3, 13–15 | verpflichtend | Herr Ziffer | Z | M05-INT-03 | VOLL | – | – | Q01 | Korrekturbedarf |

#### LB 3 – Geometrische Grundvorstellungen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-24 | 5 | LB 3 | Punkt, Strecke, Halbgerade und Gerade unterscheiden und bezeichnen; Zugehörigkeit und Nichtzugehörigkeit eines Punkts zu einer Geraden mit ∈ und ∉ angeben | GI 5 S. 8 | verpflichtend | Herr Winkel | A | M05-FIG-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Bezeichnungen zuordnen (mit Abbildung); Lage eines Punkts zu einer Geraden mit ∈/∉ beurteilen | Notation nach E-03b | – | Offen |
| GW5-25 | 5 | LB 3 | Parallel, nicht parallel, senkrecht, nicht senkrecht und Schnittpunkt erkennen und notieren | GI 5 S. 8 | verpflichtend | Herr Winkel | A | M05-FIG-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | ∥ und ⊥ sowie deren Verneinung erkennen und notieren | – | – | Offen |
| GW5-26 | 5 | LB 3 | Abstand eines Punktes von einer Geraden als Länge des Lots | GI 5 S. 8 | verpflichtend | Herr Winkel | Z, A | M05-FIG-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Abstand im Gitter ablesen | kein Messen oder Zeichnen | – | Offen |
| GW5-27 | 5 | LB 3 | Kreislinie, Mittelpunkt, Radius, Durchmesser, Kreisfläche und Kreissektor | GI 5 S. 9 | verpflichtend | Herr Winkel | Z, A | M05-FIG-03 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Beziehung r und d, Begriffe | keine Kreisberechnung (spätere Jgst.) | – | Offen |
| GW5-28 | 5 | LB 3 | Dreiecksarten mit ihren Eigenschaften | GI 5 S. 9 | verpflichtend | Herr Winkel | A | M05-FIG-04 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Klassifizieren (mit Abbildung) | – | – | Offen |
| GW5-29 | 5 | LB 3 | Vierecksarten (Quadrat, Rechteck, Raute, Parallelogramm, Drachenviereck, gleichschenkliges Trapez) mit Eigenschaften | GI 5 S. 10 | verpflichtend | Herr Winkel | A | M05-FIG-04 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Klassifizieren, Eigenschaften | Rautenseite a (E-03c) | – | Offen |
| GW5-30 | 5 | LB 3 | Quader, Würfel, Prisma, Pyramide, Zylinder, Kegel und Kugel erkennen und benennen | GI 5 S. 10 | verpflichtend | Frau Kubik | A | – | FEHLT | Körper benennen (Abbildungstyp fehlt) | – | – | Offen |
| GW5-31 | 5 | LB 3 | Scheitel, Schenkel und Bezeichnung von Winkeln gegen den Uhrzeigersinn | GI 5 S. 11 | verpflichtend | Herr Winkel | A | M05-WIN-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Scheitel, Schenkel, ∢ASB | – | – | Offen |
| GW5-32 | 5 | LB 3 | Winkelarten (spitz, recht, stumpf, gestreckt, überstumpf, Vollwinkel) | GI 5 S. 11 | verpflichtend | Herr Winkel | A | M05-WIN-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Klassifizieren nach Größe | Messen und Zeichnen nur Fachlehrplan | – | Offen |
| GW5-33 | 5 | LB 3 | Scheitelwinkel sind gleich groß, Nebenwinkel ergänzen sich zu 180° | GI 5 S. 11 | verpflichtend | Herr Winkel | Z | M05-WIN-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Winkelgröße berechnen | – | – | Offen |
| GW5-34 | 5 | LB 3 | Punkte in allen vier Quadranten ablesen und eintragen; Ursprung | GI 5 S. 12 | verpflichtend | Herr Winkel | K, G | M05-KOS-01 (ZW, Prüfvorlage abgenommen ZW-F1); M06-PROP-01 (Niveau 2, nur I. Quadrant) | TEILWEISE | vier Quadranten, Koordinateneingabe, Eintragen | keine Zeichenwerkzeuge (E-05d) | – | Offen |
| GW5-35 | 5 | LB 3 | Schrägbild von Würfel und Quader auf Karopapier | GI 5 S. 12 | eingeschränkt | Frau Kubik | A | – (M06-GEO-06 zeigt Schrägbilder) | FEHLT | Schrägbilder erkennen und beurteilen | eigenständiges Zeichnen bewusst nur teilweise abgedeckt (E-05c) | – | Offen |

#### LB 4 – Größen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-36 | 5 | LB 4 | Größe als Maßzahl und Maßeinheit verstehen | GI 5 S. 6 | verpflichtend | Frau Maß | A | M05-GRO-01 | VOLL | – | – | Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW5-37 | 5 | LB 4 | Geldbeträge in € und ct umrechnen | GI 5 S. 6 | verpflichtend | Frau Maß | Z | M05-GRO-02 | VOLL | – | – | – | Offen |
| GW5-38 | 5 | LB 4 | Zeiteinheiten a, d, h, min, s umrechnen | GI 5 S. 6 | verpflichtend | Frau Maß | Z | M05-GRO-02 | TEILWEISE | Jahr (1 a = 365 d) | Schaltjahre unberücksichtigt (E-04); Monat weiterhin ausgeschlossen (T62) | Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW5-39 | 5 | LB 4 | Masseneinheiten t, kg, g, mg umrechnen | GI 5 S. 6 | verpflichtend | Frau Maß | Z | M05-GRO-02 | VOLL | – | – | – | Offen |
| GW5-40 | 5 | LB 4 | Längeneinheiten km, m, dm, cm, mm umrechnen | GI 5 S. 7 | verpflichtend | Frau Maß | Z | M05-GRO-02 | VOLL | – | – | – | Offen |
| GW5-41 | 5 | LB 4 | Hohlmaße hℓ, ℓ, dℓ, cℓ, mℓ umrechnen | GI 5 S. 7 | verpflichtend | Frau Maß | Z | M05-GRO-02 | TEILWEISE | dℓ, cℓ; Zeichen ℓ | dℓ und cℓ gehören zum Zielumfang (E-04) | Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW5-42 | 5 | LB 4 | Maßstab als Verkleinerung (1 : 25 000) und Vergrößerung (4 : 1) anwenden | GI 5 S. 7 | verpflichtend | Frau Maß | Z | M05-GRO-04 | VOLL | – | maßstabsgetreues Zeichnen nur Fachlehrplan (T65) | Q03 | Korrekturbedarf |

#### LB 5 – Umfang und Flächeninhalt

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-43 | 5 | LB 5 | Flächeneinheiten km², ha, a, m², dm², cm², mm² umrechnen, auch gemischte Angaben | GI 5 S. 16 | verpflichtend | Frau Kubik | Z | M05-GEO-03 (Varianten „einheiten-einfach“, „mehrstufig-einheiten“), M05-GEO-02 (Niveau 3) | TEILWEISE | Umrechnung gemischter Flächenangaben (GI 5 S. 16: 5 km² 12 a = 50 012 a); Seiten in verschiedenen Längeneinheiten (M05-GEO-02 „einheiten-gemischt“) sind kein Nachweis | – | Q03, Q04 | Korrekturbedarf |
| GW5-44 | 5 | LB 5 | Umfang von Rechteck und Quadrat berechnen | GI 5 S. 16 | verpflichtend | Frau Kubik | Z | M05-GEO-01 | VOLL | – | – | Q04 | Korrekturbedarf |
| GW5-45 | 5 | LB 5 | Flächeninhalt von Rechteck und Quadrat berechnen | GI 5 S. 16 | verpflichtend | Frau Kubik | Z | M05-GEO-02 | VOLL | – | – | – | Offen |
| GW5-46 | 5 | LB 5 | Flächeninhalt zusammengesetzter Figuren durch Zerlegen in Teilflächen bestimmen (GI 5 S. 16); Ergänzen als projektseitig zugelassener Lösungsweg | GI 5 S. 16 | verpflichtend | Frau Kubik | Z | M05-GEO-03 (Niveau 2: „l-form“; Niveau 3: „ergaenzung“, „aussparung“, „sachaufgabe-grundstueck“), M06-GEO-05 | VOLL | – | – | Q04 | Korrekturbedarf |

#### LB 6 – Auswertung von Daten

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW5-47 | 5 | LB 6 | Daten in Säulen- und Balkendiagrammen ablesen und darstellen | GI 5 S. 17 | eingeschränkt | Frau Zufall | Z, A, E | M05-DAT-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Ablesen, Auswerten, Zuordnen, Ergänzen (Abbildungstyp fehlt) | eigenständiges Erstellen bewusst nur teilweise abgedeckt; kein Diagrammeditor (E-05e) | – | Offen |
| GW5-48 | 5 | LB 6 | Anteile im Kreisdiagramm ablesen und deuten | GI 5 S. 17 | verpflichtend | Frau Zufall | Z, A, E | M05-DAT-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Anteile ablesen | kein Diagrammeditor (E-05e) | – | Offen |
| GW5-49 | 5 | LB 6 | Entwicklungen im Liniendiagramm ablesen | GI 5 S. 18 | verpflichtend | Frau Zufall | Z, A, E | M05-DAT-03 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Ablesen, Veränderung | kein Diagrammeditor (E-05e) | – | Offen |
| GW5-50 | 5 | LB 6 | Vierfeldertafel ausfüllen und auswerten | GI 5 S. 18 | verpflichtend | Frau Zufall | Z | M05-DAT-04 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | fehlende Felder bestimmen | – | – | Offen |

### Jahrgangsstufe 6 (GI 6, Stand 19.04.2024)

#### LB 1 – Rationale Zahlen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-01 | 6 | LB 1 | Zähler, Nenner; echte und unechte Brüche, gemischte Zahlen umwandeln | GI 6 S. 2 (Anwendung S. 3–4) | verpflichtend | Frau Bruchmann | B, M, A | – | FEHLT | echt/unecht, Umwandeln in gemischte Zahl | Eingabe gemischter Zahlen in drei Feldern entschieden (K-N), nicht implementiert (AF18) | – | Offen |
| GW6-02 | 6 | LB 1 | Bruch als Teil eines Ganzen, Anteil mehrerer Ganzer, Quotient, relative Häufigkeit und Operator | GI 6 S. 2 | verpflichtend | Frau Bruchmann | B, A | M06-FRAC-01 (Niveau 2, Raster), M05-GRO-02 (Alltagsbruch) | TEILWEISE | Quotient, relativer Anteil, Operator | – | – | Offen |
| GW6-03 | 6 | LB 1 | Bruchzahlen (auch negative) an der Zahlengeraden darstellen und vergleichen | GI 6 S. 2 | verpflichtend | Frau Bruchmann | B, A | – | FEHLT | Ablesen, Vergleichen | – | – | Offen |
| GW6-04 | 6 | LB 1 | Brüche erweitern und kürzen | GI 6 S. 3 | verpflichtend | Frau Bruchmann | B | M06-FRAC-01 | VOLL | – | sichtbarer Begriff „ggT“ in Hinweisen und Musterlösungen zu ersetzen (K-O) | Q16 (behoben, abgenommen M-F1) | Fachlich freigegeben |
| GW6-05 | 6 | LB 1 | Gleich- und ungleichnamige Brüche sowie gemischte Zahlen addieren und subtrahieren | GI 6 S. 3 (gemischte Zahl als Ergebnis) | verpflichtend | Frau Bruchmann | B, M | M06-FRAC-02 | TEILWEISE | gemischte Zahlen | Gemischte Zahlen als Operanden sind eine projektinterne Erweiterung der Zielhandlung (amtlich nur als Ergebnis belegt); Eingabe gemischter Zahlen entschieden (K-N), nicht implementiert (AF18); sichtbarer Begriff „ggT“ in Musterlösungen zu ersetzen (K-O) | Q16 (behoben, abgenommen M-F1) | Fachlich freigegeben |
| GW6-06 | 6 | LB 1 | Brüche multiplizieren (auch mit ganzen Zahlen, gemischten Zahlen, negativen Brüchen) | GI 6 S. 4 | verpflichtend | Frau Bruchmann | B | M06-FRAC-03 (MS-5, positive Brüche, nicht abgenommen) | FEHLT | vollständig | – | – | Offen |
| GW6-07 | 6 | LB 1 | Brüche dividieren mit dem Kehrwert (auch gemischte Zahlen, negative Brüche) | GI 6 S. 4 | verpflichtend | Frau Bruchmann | B | M06-FRAC-03 (MS-5, positive Brüche, nicht abgenommen) | FEHLT | vollständig | – | – | Offen |
| GW6-08 | 6 | LB 1 | Stellenwerte z, h, t, zt von Dezimalzahlen | GI 6 S. 5 | verpflichtend | Herr Komma | Z, A | – | FEHLT | Ziffer an einer Stelle | – | – | Offen |
| GW6-09 | 6 | LB 1 | Bruch in Dezimalzahl umwandeln (Stufenzahl-Nenner, Erweitern, Division); endliche und periodische Ergebnisse | GI 6 S. 5 | eingeschränkt | Herr Komma | Z, A | – | FEHLT | endliche Ergebnisse; periodische Darstellung erkennen und auswählen | keine Eingabe des Periodenstrichs; eigenständige Eingabe periodischer Dezimalzahlen nicht verpflichtend (E-05i) | – | Offen |
| GW6-10 | 6 | LB 1 | Wichtige Bruchteile (1/2, 1/4, 3/4, 1/5, 1/10 …) als Dezimalzahl und Prozent kennen | GI 6 S. 5 (Dezimaldarstellung); Prozentbezüge ergänzend GI 6 S. 6, 8, 22 | verpflichtend | Herr Komma | Z, B, A | – | FEHLT | Zuordnen Bruch, Dezimalzahl, Prozent | – | – | Offen |
| GW6-11 | 6 | LB 1 | Bruchteil einer Größe und das Ganze aus einem Bruchteil bestimmen | GI 6 S. 6 | verpflichtend | Frau Bruchmann | Z, B | M05-GRO-02 (Niveau 2), M05-GRO-05 | TEILWEISE | Ganzes aus Bruchteil | – | – | Offen |
| GW6-12 | 6 | LB 1 | Prozent als Hundertstel; 1 %, 25 %, 315 % | GI 6 S. 6, S. 8 | verpflichtend | Herr Komma | Z, B, A | M06-PROP-03 | TEILWEISE | Bruch ↔ Prozent, über 100 % | Überschneidung mit GW6-51 | – | Offen |
| GW6-13 | 6 | LB 1 | Endliche Dezimalzahl in Bruch umwandeln und kürzen | GI 6 S. 7 | verpflichtend | Herr Komma | B | – | FEHLT | vollständig | – | – | Offen |
| GW6-14 | 6 | LB 1 | Rein periodische Dezimalzahlen in Brüche umwandeln (wie im GI-Beispiel) | GI 6 S. 7 | verpflichtend | Herr Komma | B, A | – | FEHLT | vollständig | Umfang des GI-Beispiels fachlich prüfen; kein Periodenstrich-Eingabefeld (E-05i) | – | Offen |
| GW6-15 | 6 | LB 1 | Dezimalzahlen auf Einer, Zehntel, Hundertstel runden, auch negative | GI 6 S. 7 | verpflichtend | Herr Komma | Z | – | FEHLT | vollständig | Rundungsstelle eindeutig angeben; exakte Prüfung, keine Toleranz (E-05j) | – | Offen |
| GW6-16 | 6 | LB 1 | Darstellungswechsel grafisch, Bruch, Dezimalzahl und Prozent | GI 6 S. 8 | verpflichtend | Herr Komma | Z, B, A | M06-PROP-03 (Niveau 2, Prozentstreifen), M06-FRAC-01 (Niveau 2) | TEILWEISE | Dezimalzahl ↔ Prozent ↔ Bruch | – | – | Offen |
| GW6-17 | 6 | LB 1 | Dezimalzahlen addieren und subtrahieren | GI 6 S. 8 | verpflichtend | Herr Komma | Z | eingebettet (M06-ALG-01/03 Niveau 2, GRO) | TEILWEISE | eigenständiges Üben | – | – | Offen |
| GW6-18 | 6 | LB 1 | Dezimalzahlen multiplizieren (Kommaregel) | GI 6 S. 8 | verpflichtend | Herr Komma | Z | eingebettet (M06-GEO-06 Niveau 2, PROP) | TEILWEISE | eigenständiges Üben | – | – | Offen |
| GW6-19 | 6 | LB 1 | Durch Dezimalzahlen dividieren (Komma verschieben) | GI 6 S. 9 | verpflichtend | Herr Komma | Z | eingebettet: M06-ALG-03 (Niveau 2, Variante „loesen-dezimal“, Divisor ±k,5) | TEILWEISE | eigenständiges Üben; Divisoren mit anderen Dezimalstellen; Verfahren „Komma verschieben“ ausdrücklich | – | Q17 | Korrekturbedarf |

#### LB 2 – Achsenspiegelung und Symmetrie

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-20 | 6 | LB 2 | Punkte und Figuren an einer Achse spiegeln | GI 6 S. 10 | eingeschränkt | Herr Winkel | K, G, A | M06-SYM-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Bildpunkt bestimmen, Bildfigur auswählen | kein vollständiges freies Zeichnen (E-05b) | – | Offen |
| GW6-21 | 6 | LB 2 | Eigenschaften der Achsenspiegelung: längen-, winkel-, geraden-, kreis- und parallelentreu; umkehrbar; Fixpunktgerade (Spiegelachse) und Fixgeraden; Original- und Bildfigur kongruent (daraus folgt Flächentreue); Umlaufsinn kehrt sich um; Verbindungsstrecke ⊥ Achse und von ihr halbiert | GI 6 S. 10 | verpflichtend | Herr Winkel | A | M06-SYM-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Aussagen beurteilen | – | – | Offen |
| GW6-22 | 6 | LB 2 | Mittelsenkrechte einer Strecke konstruieren | GI 6 S. 11 | eingeschränkt | Herr Winkel | R, A | M06-KON-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Konstruktionsschritte ordnen, richtige Konstruktion wählen, Eigenschaften prüfen | kein interaktiver Zirkel, kein Lineal; eigenständige Konstruktion nicht vollständig abgedeckt (E-05a) | – | Offen |
| GW6-23 | 6 | LB 2 | Senkrechte errichten und Lot fällen | GI 6 S. 11 | eingeschränkt | Herr Winkel | R, A | M06-KON-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | wie GW6-22 | wie GW6-22 (E-05a) | – | Offen |
| GW6-24 | 6 | LB 2 | Winkelhalbierende konstruieren | GI 6 S. 12 | eingeschränkt | Herr Winkel | R, A | M06-KON-01 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | wie GW6-22 | wie GW6-22 (E-05a) | – | Offen |
| GW6-25 | 6 | LB 2 | Achsensymmetrie gleichschenkliger, gleichschenklig-rechtwinkliger und gleichseitiger Dreiecke | GI 6 S. 12 | verpflichtend | Herr Winkel | Z, A | M06-SYM-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Achsenanzahl, Winkel 45° | – | – | Offen |
| GW6-26 | 6 | LB 2 | Symmetrieachsen besonderer Vierecke angeben | GI 6 S. 12 | verpflichtend | Herr Winkel | Z, A | M06-SYM-02 (ZW, Prüfvorlage abgenommen ZW-F1) | FEHLT | Achsenanzahl | – | – | Offen |

#### LB 3 – Flächeninhalt

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-27 | 6 | LB 3 | Flächeninhalt des Dreiecks A = ½ · g · h | GI 6 S. 13 | verpflichtend | Frau Kubik | Z, A | M06-GEO-01 | VOLL | – | Notation g/h bzw. a/h_a kontextabhängig (E-03a); Konsistenzprüfung offen (O14) | – | Offen |
| GW6-28 | 6 | LB 3 | Flächeninhalt des Parallelogramms A = g · h | GI 6 S. 13 | verpflichtend | Frau Kubik | Z, A | M06-GEO-02 | VOLL | – | wie GW6-27 | – | Offen |
| GW6-29 | 6 | LB 3 | Flächeninhalt des Trapezes A = ½ · (a + c) · h; Mittellinie m = ½ · (a + c) | GI 6 S. 13 | verpflichtend | Frau Kubik | Z | M06-GEO-03 | TEILWEISE | Mittellinie m | – | – | Offen |
| GW6-30 | 6 | LB 3 | Flächeninhalt von Drachenviereck und Raute A = ½ · e · f | GI 6 S. 13 | verpflichtend | Frau Kubik | Z | M06-GEO-04 | VOLL | – | Rautenseite a (E-03c), Streckenlänge (E-03b) | Q04, Q05 | Korrekturbedarf |
| GW6-31 | 6 | LB 3 | Oberfläche von Würfel und Quader; Netze | GI 6 S. 14 | verpflichtend | Frau Kubik | Z | M06-GEO-06 | VOLL | – | O für Oberfläche und Ursprung amtlich belegt | Q06 | Korrekturbedarf |

#### LB 4 – Raumgeometrie

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-32 | 6 | LB 4 | Raumeinheiten m³, dm³, cm³, mm³ mit Umwandlungszahl 1000 (amtliche Reihe); projektinterne Erweiterung bis km³ (AF12) | GI 6 S. 15 | verpflichtend | Frau Kubik | Z | – | FEHLT | vollständig | – | – | Offen |
| GW6-33 | 6 | LB 4 | Raummaß und Hohlmaß umrechnen (1 ℓ = 1 dm³, 1 mℓ = 1 cm³) | GI 6 S. 15 | verpflichtend | Frau Kubik | Z | – | FEHLT | vollständig (setzt dℓ und hℓ voraus) | Zielumfang nach E-04 | – | Offen |
| GW6-34 | 6 | LB 4 | Volumen von Würfel und Quader V = a³; V = a · b · c | GI 6 S. 15 | verpflichtend | Frau Kubik | Z | – | FEHLT | vollständig (Schrägbilddarstellung wiederverwendbar) | – | – | Offen |
| GW6-35 | 6 | LB 4 | Volumen und Oberfläche zusammengesetzter Quaderkörper | GI 6 S. 16 | verpflichtend | Frau Kubik | Z | – | FEHLT | vollständig | – | – | Offen |

#### LB 5 – Terme und Gleichungen

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-36 | 6 | LB 5 | Term mit Variable; zu jeder Variablen gehört eine Grundmenge | GI 6 S. 17 | verpflichtend | Herr Unbekannt | A | M06-ALG-03 (Niveau 2, Grundmengenprüfung) | TEILWEISE | Grundmenge bei Termen | – | Q07 | Korrekturbedarf |
| GW6-37 | 6 | LB 5 | Termwerte für Einsetzungen aus G berechnen | GI 6 S. 17 | verpflichtend | Herr Unbekannt | Z, B | M06-ALG-01 | TEILWEISE | Grundmengenangabe | Malpunkt nach E-03d | Q07, Q08, Q09, Q12 | Korrekturbedarf |
| GW6-38 | 6 | LB 5 | Numerische Wertetabelle zu einem Term anlegen | GI 6 S. 17 | verpflichtend | Herr Unbekannt | Z | M06-ALG-01 (Niveau 3, nur Ergänzen) | TEILWEISE | Wertetabelle selbstständig anlegen (x-Werte wählen, mehrere Termwerte berechnen und eintragen); bisher nur ein fehlender Termwert in vorbereiteter Tabelle | – | Q07, Q08 | Korrekturbedarf |
| GW6-39 | 6 | LB 5 | Wertepaare im Koordinatensystem darstellen bzw. ablesen (grafische Wertetabelle) | GI 6 S. 17 | verpflichtend | Herr Unbekannt | K, G | M06-PROP-01 (Niveau 2, „graph-ablesen“, nur direkt proportionale Zuordnungen) | TEILWEISE | Ablesen vollständiger Wertepaare; Eintragen von Punkten; grafische Wertetabellen zu Termen allgemein (GI 6 S. 17: sieben Wertepaare auf einem Gitter) | Gitterkomponente wie GW5-34 (E-05d) | – | Offen |
| GW6-40 | 6 | LB 5 | Terme zu Texten und Skizzen aufstellen | GI 6 S. 18 | verpflichtend | Herr Unbekannt | A | M06-ALG-01 (Zuordnung, Geometrie) | TEILWEISE | Term selbst aufstellen (nur Auswahl vorhanden) | keine freie Termeingabe vorgesehen | Q08, Q09 | Korrekturbedarf |
| GW6-41 | 6 | LB 5 | Äquivalenz bezüglich G über Wertevergleich; Gegenbeispiel widerlegt sie | GI 6 S. 18 | verpflichtend | Herr Unbekannt | A, Z | M06-ALG-02 (Niveau 3, Gegenbeispiel) | TEILWEISE | Wertevergleich mit Tabelle; eigenständiges Bestimmen eines Gegenbeispiels und strukturierte Vervollständigung (AF19) | Begründungen nach E-05g und AF19; vorhanden ist nur die Auswahl eines vorgegebenen Gegenbeispiels (M06-ALG-02 „gegenbeispiel“), nicht dessen eigenständige Bestimmung | – | Offen |
| GW6-42 | 6 | LB 5 | Termumformungen: Zusammenfassen (Beispiele GI 6 S. 19); Ausmultiplizieren und Ausklammern als aus den Rechengesetzen abgeleitete Aufgabenhandlungen (auch mit Potenzen, negativen Zahlen) | GI 6 S. 19; ergänzend GI 5 S. 4 (Distributivgesetz) und FLP M6 LB 5 | verpflichtend | Herr Unbekannt | A | M06-ALG-02 | TEILWEISE | nur Auswahl; ohne Potenzen | – | – | Offen |
| GW6-43 | 6 | LB 5 | Äquivalenz von Gleichungen (gleiche Lösungsmenge bzgl. G) | GI 6 S. 19 | verpflichtend | Herr Unbekannt | A | – | FEHLT | äquivalente Gleichung auswählen | – | – | Offen |
| GW6-44 | 6 | LB 5 | Gleichungen x + b = c und a · x = c lösen; Lösungsmenge unter G angeben, auch L = { }; Probe | GI 6 S. 19 (Quellenhinweis: amtliche Probe „−3 + 8 = −5“ ist ein Druckfehler, richtig −3 + 8 = 5) | verpflichtend | Herr Unbekannt | L, Z, B | M06-ALG-03 | TEILWEISE | Probe als eigene Aufgabenhandlung (bisher nur in der Musterlösung); leere Lösungsmenge beim Lösen selbst (bisher nur Auswahl in der Variante „grundmengenpruefung“) | Lösungsmenge nach E-05k; die strukturierte Eingabe nach AF05 ist Zielform und kein Abdeckungsmaßstab | Q10, Q17 | Korrekturbedarf |

#### LB 6 – Direkte Proportionalität

| Referenz-ID | Jgst. | Lernbereich | Grundwissenskompetenz | Quelle | GMA-Zielumfang | Hauptlehrkraft | Zulässige Aufgabenformen | Vorhandene Generatorfamilien | Abdeckung | Fehlende Aufgabenformen/Inhalte | Einschränkungen | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GW6-45 | 6 | LB 6 | Zuordnungen in Text, Tabelle und Graph beschreiben und deuten (projektseitige Aufgabenhandlungen: Füllgraph, Preisstaffel, diskrete Zuordnung) | GI 6 S. 20 (Graphbeispiele); Tabellenbezüge GI 6 S. 21 bzw. FLP M6 LB 6 | verpflichtend | Herr Komma | A, Z | M06-PROP-01 | TEILWEISE | Füllgraphen, Preisstaffel | – | – | Offen |
| GW6-46 | 6 | LB 6 | Direkte Proportionalität erkennen; Quotientengleichheit | GI 6 S. 21 | verpflichtend | Herr Komma | A, Z | M06-PROP-01 | VOLL | – | „VOLL“ bezieht sich nur auf Erkennen und Quotientengleichheit; Begründungen nach E-05g/AF19: vorhanden nur Auswahl (auch eines vorgegebenen Gegenbeispiels), eigenständiges Gegenbeispiel und strukturierte Vervollständigung nicht implementiert; Schreibweise ~ (Tilde); kein sichtbares „umgekehrt proportional“ (E-10; bisher in einer Musterlösungsbegründung, Q11) | Q11 (korrigiert MB-4, M-F5) | Korrekturbedarf |
| GW6-47 | 6 | LB 6 | Proportionalitätsfaktor k = P : W mit Einheit bestimmen | GI 6 S. 21 | verpflichtend | Herr Komma | Z | M06-PROP-01 (Niveau 2) | VOLL | – | – | – | Offen |
| GW6-48 | 6 | LB 6 | Graph der direkten Proportionalität ist (Teil einer) Ursprungshalbgerade | GI 6 S. 21 | verpflichtend | Herr Komma | A | M06-PROP-01 (Niveau 2/3) | VOLL | – | – | – | Offen |
| GW6-49 | 6 | LB 6 | Verhältnisgleichung aufstellen und lösen | GI 6 S. 22 | verpflichtend | Herr Komma | Z, A | M06-PROP-02 | TEILWEISE | selbstständiges Aufstellen der Verhältnisgleichung (vorhanden: Auswahl einer vorgegebenen und Lösen einer vorgegebenen Gleichung) | – | Q12, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW6-50 | 6 | LB 6 | Dreisatz anwenden | GI 6 S. 22 (auch S. 6) | verpflichtend | Herr Komma | Z | M06-PROP-02, M05-GRO-05 | VOLL | – | – | Q12, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW6-51 | 6 | LB 6 | p % = p/100; Prozentangaben als Bruch und Dezimalzahl, auch Dezimalprozent | GI 6 S. 22 | verpflichtend | Herr Komma | Z, B, A | M06-PROP-03 | TEILWEISE | Dezimalprozent (3,6 %) | Überschneidung mit GW6-12 | – | Offen |
| GW6-52 | 6 | LB 6 | Grundwert, Prozentwert, Prozentsatz unterscheiden | GI 6 S. 22 | verpflichtend | Herr Komma | A | M06-PROP-03 (Niveau 1) | VOLL | – | – | – | Offen |
| GW6-53 | 6 | LB 6 | Prozentwert berechnen | GI 6 S. 23 | verpflichtend | Herr Komma | Z | M06-PROP-03 | VOLL | – | amtlicher Druckfehler GI 6 S. 23 nicht übernehmen | Q13, Q14, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW6-54 | 6 | LB 6 | Prozentsatz berechnen | GI 6 S. 23 | verpflichtend | Herr Komma | Z | M06-PROP-03 | TEILWEISE | nicht ganzzahlige Prozentsätze | bisher nur ganzzahliges p | Q13, Q14, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| GW6-55 | 6 | LB 6 | Grundwert berechnen, auch mit Dezimalprozentsatz | GI 6 S. 24 | verpflichtend | Herr Komma | Z | M06-PROP-03 | TEILWEISE | Dezimalprozentsatz | – | Q13, Q14, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |

## 5. Bewusst ausgeschlossene Kompetenzen (E-05h)
| Referenz-ID | Kompetenz | Quelle | Hinweis |
|---|---|---|---|
| GW5-11 | Primfaktorzerlegung, auch in Potenzschreibweise | GI 5 S. 4 | weder verpflichtender noch optionaler Aufgabenbestand von Zahlenheim |
| GW5-13 | Teilermengen und ggT über Teilermengen | GI 5 S. 5 | dito |
| GW5-14 | Vielfachenmengen und kgV über Vielfachenmengen | GI 5 S. 5 | dito |

Bewusste Entscheidung des Game Directors und **Abweichung vom amtlichen Grundwissen.** Primzahlen (GW5-10) und Teilbarkeitsregeln (GW5-12) bleiben enthalten. Interne mathematische Hilfsverfahren, z. B. die Berechnung des ggT zum Kürzen von Brüchen, sind nicht betroffen; bestehende Algorithmen werden nicht entfernt. Nach K-O wird der Begriff „ggT“ bzw. „größter gemeinsamer Teiler“ in allen für Spielerinnen und Spieler sichtbaren Inhalten von Zahlenheim (Aufgabenstellungen, Hinweise, Musterlösungen, Rückmeldungen) vermieden; stattdessen werden verständliche Formulierungen zur gemeinsamen Teilbarkeit und zum Kürzen verwendet. Die vorhandenen sichtbaren Vorkommen in M06-FRAC-01 und M06-FRAC-02 sind offener technischer Korrekturbedarf (Q16).

## 6. Bewusst eingeschränkter Prüfumfang (E-05)
Diese sieben Kompetenzen gehören zum Zielumfang. Ihre eigenständige praktische Ausführung (Zeichnen, Konstruieren, Darstellen, Eingabe der Periode) wird bewusst nicht vollständig geprüft. Eine künftige Abdeckung gilt nur für den eingeschränkten Zielumfang, nie für die ursprüngliche amtliche Kompetenz.

| Referenz-ID | Kompetenz | Geprüfter Zielumfang | Bewusst nicht vollständig geprüft | Entscheidung |
|---|---|---|---|---|
| GW5-35 | Schrägbild von Würfel und Quader | Schrägbilder erkennen und beurteilen; richtige und fehlerhafte Darstellungen unterscheiden | Zeichnen, interaktives Ergänzen | E-05c |
| GW5-47 | Säulen- und Balkendiagramm | ablesen, auswerten, beurteilen, Datensätzen zuordnen, fehlende Werte ergänzen | eigenständiges Erstellen; kein Diagrammeditor | E-05e |
| GW6-09 | Bruch in Dezimalzahl umwandeln (auch periodisch) | endliche Ergebnisse eingeben; periodische Dezimalzahlen erkennen und richtige Darstellung auswählen | eigenständige Eingabe einer periodischen Dezimalzahl; kein Periodenstrich-Eingabefeld | E-05i |
| GW6-20 | Achsenspiegelung | Bildpunkte per Koordinateneingabe oder Antippen bestimmen; richtige Bildfigur auswählen; Eigenschaften prüfen | vollständiges freies Zeichnen | E-05b |
| GW6-22 | Mittelsenkrechte konstruieren | Konstruktionen erkennen, beurteilen und auswählen; Schritte ordnen; Eigenschaften prüfen | eigenständige Konstruktion; kein interaktiver Zirkel, kein Lineal | E-05a |
| GW6-23 | Senkrechte errichten, Lot fällen | wie GW6-22 | wie GW6-22 | E-05a |
| GW6-24 | Winkelhalbierende konstruieren | wie GW6-22 | wie GW6-22 | E-05a |

Weitere bewusste Teilabdeckungen ohne eigene Katalogzeile:
- **Mathematische Begründungen (E-05g):** Richtige Begründungen auswählen, Gegenbeispiele selbst bestimmen, Argumente und Rechenschritte ergänzen; keine KI-basierte Freitextbewertung. Die eigenständige sprachliche Formulierung vollständiger Begründungen bleibt nur teilweise abgedeckt. Betrifft vor allem GW6-41 und GW6-46 sowie die Kompetenzerwartung „begründen“ des Fachlehrplans. Prüfbare Anforderungen für alle drei Aufgabenhandlungen – (1) Auswahl einer richtigen mathematischen Begründung, (2) eigenständiges Bestimmen eines Gegenbeispiels mit strukturierter Eingabe, (3) strukturierte Vervollständigung einer Begründung –: AF19 in `REQUIREMENTS.md`. Eine reine Auswahlaufgabe gilt nicht als Umsetzung aller drei Handlungen; die vorhandene Auswahl eines vorgegebenen Gegenbeispiels (M06-ALG-02, M06-PROP-01) ist nicht dessen eigenständige Bestimmung. Rückverweise bei GW6-41 und GW6-46.
- **Diagramme allgemein (E-05e):** Auch bei Kreis- und Liniendiagrammen (GW5-48, GW5-49) gibt es keinen Diagrammeditor; diese GI-Kompetenzen verlangen nur Ablesen und Deuten und sind deshalb nicht eingeschränkt.
- **Baumdiagramme (E-05f):** kein Baumdiagrammeditor; GW5-15 wird über Bestimmen, Auswerten, Auswählen und Ergänzen geprüft und ist als verpflichtend geführt.
- **Koordinatensystem (E-05d):** keine vollständigen geometrischen Zeichenwerkzeuge; Ablesen und Eintragen (GW5-34, GW6-39) sind vollständig vorgesehen.

## 7. Fachliche Zuständigkeit und Vernetzung (E-08, E-01c)
**Grundsatz:** Jede aufgenommene Kompetenz hat genau eine Hauptlehrkraft. Unterschiedliche Umfänge sind zulässig; es gibt keine künstliche Gleichverteilung (E-08). Vernetzende Aufgaben über Lehrkraftgrenzen hinweg sind auf Stufe 3 zulässig, solange das Spezialgebiet der auftraggebenden Lehrkraft im Mittelpunkt bleibt (E-01c).

**Zuordnungsentscheidungen bei mehrdeutigen Kompetenzen** (am zentralen mathematischen Lernziel orientiert; vom Game Director bestätigt, K-L, 09.12.2026). Die Spalte „Alternative“ dokumentiert die ursprünglich geprüfte Möglichkeit; sie bleibt als Vernetzungsmöglichkeit nach E-01c bestehen.

| Referenz-ID | Zugeordnet | Alternative | Begründung |
|---|---|---|---|
| GW5-01 | Herr Ziffer | Herr Unbekannt (Grund- und Lösungsmengen im algebraischen Kontext) | Zentrales Lernziel in GI 5 LB 1 sind Zahlenmengen und Vergleichszeichen; der algebraische Gebrauch von G und L ist in GW6-36 und GW6-44 erfasst. |
| GW6-09 | Herr Komma | Frau Bruchmann | Ziel ist die Dezimaldarstellung einschließlich periodischer Dezimalzahlen (E-08: Herr Komma). |
| GW6-10 | Herr Komma | Frau Bruchmann | Ziel ist das Kennen der Dezimal- und Prozentdarstellung wichtiger Bruchteile. |
| GW6-12 | Herr Komma | Frau Bruchmann | Prozent als Schreibweise von Hundertsteln; inhaltliche Überschneidung mit GW6-51 (Herr Komma, Prozentrechnung). |
| GW6-13 | Herr Komma | Frau Bruchmann (Kürzen) | GI 6 S. 7 behandelt die Umwandlung im Abschnitt Dezimalzahlen; Ziel ist das Verständnis der Dezimalzahl als Bruch. |
| GW6-16 | Herr Komma | Frau Bruchmann | GI 6 S. 8 im Abschnitt Dezimalzahlen; Ziel ist der Wechsel zu Dezimalzahl und Prozent. |
| EZ-03 | Herr Komma | Frau Maß | Zentrales Lernziel von M05-GRO-05 ist der Dreisatz (E-08: Herr Komma); Größen sind Kontext. |

**Fachliche Überschneidungen und Vernetzungsmöglichkeiten** (keine Hauptzuständigkeit):

| Referenz-ID | Hauptlehrkraft | Vernetzung mit | Gegenstand |
|---|---|---|---|
| GW5-01 | Herr Ziffer | Herr Unbekannt | Grund- und Lösungsmengen |
| GW5-07, GW5-08 | Herr Ziffer | Herr Unbekannt | Rechengesetze mit Variablen (GW6-42) |
| GW5-16, GW6-03 | Herr Ziffer bzw. Frau Bruchmann | gegenseitig | Zahlengerade für ganze Zahlen und Bruchzahlen |
| GW5-30, GW5-35 | Frau Kubik | Herr Winkel | geometrische Grundbegriffe |
| GW5-34, GW6-39 | Herr Winkel bzw. Herr Unbekannt | gegenseitig, Herr Komma | Koordinatensystem, grafische Wertetabelle, Graph der direkten Proportionalität (GW6-48); gemeinsame Gitterkomponente (E-05d) |
| GW5-43, GW6-33 | Frau Kubik | Frau Maß | Umrechnen von Einheiten; Hohlmaße (GW5-41) |
| GW6-09, GW6-10, GW6-12, GW6-13, GW6-16, GW6-51 | Herr Komma | Frau Bruchmann | Darstellungswechsel Bruch – Dezimalzahl – Prozent |
| GW6-11 | Frau Bruchmann | Frau Maß, Herr Komma | Bruchteile von Größen; Dreisatz |
| GW6-50 | Herr Komma | Frau Maß | Dreisatz mit Größen (M05-GRO-05) |

## 8. Zugelassene ergänzende Fachlehrplaninhalte (E-02, K-M)
Vorhandene Generatorfamilien decken Inhalte ab, die nur im Fachlehrplan stehen (Analysebericht Kapitel 5.3). Nach E-02 sind solche Inhalte zulässig, wenn sie mathematischen oder didaktischen Mehrwert bieten, durch fachlich geeignete Generatoren abgedeckt sind und keine Inhalte späterer Jahrgangsstufen voraussetzen. Der Game Director hat alle sechs Einträge am 09.12.2026 **verbindlich in den Zielumfang von Zahlenheim aufgenommen** (K-M). Sie sind **kein amtliches Grundwissen** und werden deshalb getrennt vom amtlichen Quellenkatalog (Abschnitt 4) geführt; der gesamte Zielumfang umfasst 108 Kompetenzen (102 amtlich, 6 Ergänzungen). Die Aufnahme ist **keine fachliche Freigabe** der Generatoren; Qualitätsbefunde und Freigabestatus bleiben bestehen. EZ-01 umfasst nach Präzisierung des Game Directors eigenständiges Schätzen und das Beurteilen der Plausibilität (AF20). *(Historisch: Im ersten Stand von D27 waren die Einträge Kandidaten und zählten nicht zum Zielumfang.)*

| Kennung | Amtliche Grundlage | Inhalt | Quelle | GMA-Zielumfang | Hauptlehrkraft | Generatorfamilien | Abdeckung | Q-Befunde | Fachliche Freigabe |
|---|---|---|---|---|---|---|---|---|---|
| EZ-01 | Ergänzender Fachlehrplaninhalt | Größenvorstellungen, Schätzen und Plausibilität | FLP M5 LB 4 | zugelassene Ergänzung | Frau Maß | M05-GRO-01 | TEILWEISE | Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen), Q18 | Korrekturbedarf |
| EZ-02 | Ergänzender Fachlehrplaninhalt | Rechnen mit Größen | FLP M5 LB 4, FLP M6 LB 1 | zugelassene Ergänzung | Frau Maß | M05-GRO-03 | VOLL | Q02, Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| EZ-03 | Ergänzender Fachlehrplaninhalt | Dreisatz mit Größen bereits in Jgst. 5 | FLP M5 LB 4 (GI erst in Jgst. 6: GW6-50) | zugelassene Ergänzung | Herr Komma | M05-GRO-05 | VOLL | Q15 (ℓ korrigiert MB-2, M-F5; dℓ, cℓ, Jahr offen) | Korrekturbedarf |
| EZ-04 | Ergänzender Fachlehrplaninhalt | Umfang von Vielecken | FLP M5 LB 5 | zugelassene Ergänzung | Frau Kubik | M05-GEO-01 (Niveau 2) | VOLL | Q04 | Korrekturbedarf |
| EZ-05 | Ergänzender Fachlehrplaninhalt | Umkehraufgaben zu Umfang und Flächeninhalt (Seite gesucht) | FLP M5 LB 5 | zugelassene Ergänzung | Frau Kubik | M05-GEO-01, M05-GEO-02 | VOLL | Q04 | Korrekturbedarf |
| EZ-06 | Ergänzender Fachlehrplaninhalt | Flächeninhalt zerlegbarer Vielecke aus Dreiecken, Parallelogrammen und Trapezen | FLP M6 LB 3 (Methode in GI 5 S. 16) | zugelassene Ergänzung | Frau Kubik | M06-GEO-05 | TEILWEISE | – | Offen |

Fehlende Aufgabenhandlungen der Ergänzungen: EZ-01 eigenständiges Schätzen (AF20; Abschnitt 3a); EZ-06 selbstständige Wahl geeigneter Teilfiguren, die Zerlegung ist bisher vorgegeben (N06; Abschnitt 3b). „VOLL“ und „TEILWEISE“ beziehen sich hier auf den ergänzenden Inhalt selbst, nicht auf eine amtliche Grundwissenskompetenz. Die Abdeckung dieser Familien wird nicht als GI-Abdeckung gezählt; im gesamten Zielumfang (Abschnitt 3) wird sie getrennt ausgewiesen.

**Inhalte nur im Fachlehrplan ohne Generator** (nicht im Katalog, zur Abgrenzung; Analysebericht Kapitel 3.3): in M5 andere Zahlensysteme, Zehnerpotenzschreibweise großer Zahlen, exponentielles Wachstum, schriftliche Rechenverfahren (ob sie als Grundwissen gemeint sind, ist fachlich unsicher), Winkel messen und zeichnen, Ecken/Kanten/Flächen, Netze in Jgst. 5, Kopfgeometrie, Schätzen und Plausibilität (soweit nicht EZ-01), Dreisatz in Jgst. 5 (soweit nicht EZ-03), maßstabsgetreues Zeichnen, Daten kritisch analysieren; in M6 Abbilden mit Software, Füllgraphen zeichnen, Grundmengenwechsel bei Gleichungen über das GI-Beispiel hinaus. Eine Aufnahme wäre eine neue Ergänzung nach E-02 und ist nicht beantragt.

## 9. Abdeckungsregel (präzisiert durch D27)
- Jede Kompetenz des gesamten Zielumfangs (108: 102 amtlich, 6 Ergänzungen) muss mindestens einer fachlich abgenommenen Aufgabenfamilie zugeordnet sein; für eingeschränkte Kompetenzen gilt dies für den eingeschränkten Zielumfang (Abschnitt 6).
- Jede Familie muss zur amtlichen Quelle oder, bei Ergänzungen, zum Fachlehrplan zurückverfolgbar sein.
- Keine Inhalte späterer Jahrgangsstufen, auch nicht als Distraktor (E-02, E-10).
- Alle Aufgaben müssen ohne Taschenrechner sinnvoll lösbar sein (E-07, Projektregel für Zahlenheim).
- Akzeptanzkriterien für Aufgaben: `REQUIREMENTS.md`, Abschnitt 1.

---

## Historischer Stand (bis 09.12.2026)
Die folgenden Abschnitte bleiben als Nachweis unverändert erhalten. Soweit sie dem Katalog oben widersprechen, gilt der Katalog oben (D27).

> **Hinweis 08.12.2026 (D25):** Nach der konzeptionellen Neuausrichtung umfasst das Spiel ausschließlich die **gemeinsamen** Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III, kumulativ je fiktiver Spielwelt: Zahlenheim 5 + 6, Termstadt 5–7, Achsenburg 5–8, Wurzelburg 5–9 (N08, N23, N47). Die Zuordnung zu realen Städten und die profilspezifischen Inhalte in der Tabelle unten sind historisch. Die vollständige fachliche Zuordnung anhand des LehrplanPLUS ist offen.
>
> **Ergänzung 09.12.2026 (D26):** Ebenfalls historisch und durch N23 abgelöst sind der Absatz „Verbindlicher Umfang“ (profilspezifische Inhalte, Abdeckung aller Inhalte 5–9 I und II/III) und im Katalogschema die Profilzugehörigkeit als Filterkriterium („Profilfilter aus Metadaten ableiten“). Die Profilangabe „alle“ in den Umsetzungsabschnitten beschreibt den implementierten Stand. Ob die Abdeckungsregel unverändert für die gemeinsamen Inhalte gilt, wird mit der offenen Grundwissenszuordnung geklärt (GDD Abschnitt 16, Punkt 1). „Grundwissen“ bezeichnet die gemeinsamen Inhalte der amtlichen „Grundlegenden Inhalte“ (DECISIONS.md D26).
**Status (historisch, bis 09.12.2026): offen; Strukturvorlage, kein vollständiger fachlich geprüfter Katalog.** Die Spaltenangaben je Zeile beschreiben den historischen Stand zum Zeitpunkt der jeweiligen Umsetzung; P2.2.1 bis P2.2.5 sind inzwischen abgeschlossen, gemergt und deployed – vom Game Director bestätigt (DECISIONS.md D24). Der Quellenabgleich O14 (Geometrie) bleibt offen.

*Historisch (Konzeptbaseline 02.12.2026, abgelöst durch N23, D25):* Verbindlicher Umfang: offizielles Grundwissen 5–9 der bayerischen Realschule. 5/6 gemeinsam; 7–9 gemeinsame und profilspezifische Inhalte I sowie II/III. Alle Inhalte sollen in der ersten vollständigen Version abgedeckt sein. Quellen siehe CURRICULUM_SOURCES.md.

| Stadt | Jahrgang | Profil | Quellenextraktion | Freigabe |
|---|---|---|---|---|
| Diedorf | 5 | gemeinsam | offen | offen |
| Diedorf | 6 | gemeinsam | offen | offen |
| Friedberg | 7 | I / II/III | offen | offen |
| Gersthofen | 8 | I / II/III | offen | offen |
| Augsburg | 9 | I / II/III | offen | offen |

## Katalogschema je Eintrag (Vorschlag)
Stabile Themen-ID, Jahrgang, Profilzugehörigkeit, Originalbezeichnung, Quelle und Seite, konkret geforderte Inhalte, Voraussetzungen, zulässige Aufgabenformen, Taschenrechnerregel, Generator-IDs für Grundlagen/Anwendung/Vernetzung, Tests, Reviewstatus, fachliche Freigabe. Gemeinsame Inhalte nur einmal definieren, Profilfilter aus Metadaten ableiten *(Profilfilter historisch, abgelöst durch N23)*. Keine Zuordnung ohne Quellenbeleg.

## Abdeckungsregel (historisch; präzisiert durch D27, siehe Abschnitt 9 oben)
*(Geltung für das Zielkonzept im Rahmen der offenen Grundwissenszuordnung zu bestätigen; bezogen auf die gemeinsamen Inhalte nach N23.)*
Jedes offizielle Grundwissenselement muss mindestens einer geprüften Aufgabenfamilie zugeordnet sein. Jede Familie muss zur Quelle zurückverfolgbar sein. Nicht sinnvoll automatisierbare Elemente ausdrücklich markieren und mit Game Director eine fachlich geeignete Aufgabenform entscheiden. Keine Inhalte aus späteren Jahrgängen zur künstlichen Steigerung der Schwierigkeit. Abdeckungsmatrix erst nach Quellenprüfung erstellen.

## Umsetzung P2.2.1 (04.12.2026)
Für die mathematische Basisengine implementierte Themen-IDs (stabil, JSON-kompatibel):

| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M5-LB2 | 5 | LB 2 Ganze Zahlen | S. 13–15 | alle | implementiert (M05-INT-01/02/03); zur fachlichen Abnahme bereit, nicht freigegeben |
| RS-M6-LB1 | 6 | LB 1 Rationale Zahlen | S. 3–4 | alle | implementiert (M06-FRAC-01/02); zur fachlichen Abnahme bereit, nicht freigegeben |
| RS-M5-LB4 | 5 | LB 4 Größen | S. 6–7 | alle | implementiert (M05-GRO-01/02/03/04/05); zur fachlichen Abnahme bereit, nicht freigegeben |

15 der 25 Generatorfamilien des P2.2-Katalogs sind implementiert (M05-INT-01/02/03, M06-FRAC-01/02, M05-GRO-01 bis M05-GRO-05); die übrigen 15 Familien sind geplant und nicht implementiert. Die vollständige Quellen-/Themenmatrix der Jahrgangsstufen 5–9 (EDU-02) bleibt offen; die Profiltrennung (I / II/III) greift erst ab Jahrgangsstufe 7.

## Umsetzung P2.2.3 (05.12.2026)
| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M5-LB5 | 5 | LB 5 Umfang und Flächeninhalt ebener Figuren | S. 16 (laut P2.2.1-Nachweis; nicht erneut geprüft; *09.12.2026 an GI 5 S. 16 bestätigt, D27/O14*) | alle | implementiert (M05-GEO-01/02/03); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben; Quellenabgleich offen |
| RS-M6-LB3 | 6 | LB 3 Flächeninhalt ebener Figuren | S. 14 (O = 6·a·a, laut P2.2.1-Nachweis; nicht erneut geprüft; *korrigiert 09.12.2026: S. 13–14 – Flächenformeln S. 13, Oberfläche mit Netzen S. 14; D27/O14*) | alle | implementiert (M06-GEO-01 bis 06); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben; Quellenabgleich offen |

## Umsetzung P2.2.4 Teil A (05.12.2026)
| Themen-ID | Jahrgang | LehrplanPLUS-Lernbereich | Grundlegende Inhalte | Profile | Status |
|---|---|---|---|---|---|
| RS-M6-LB5 | 6 | LB 5 Terme und Gleichungen | PDF nicht heruntergeladen; Fachlehrplan online abgerufen (LB 5, ca. 15 Std.); ISB-Übersicht Gleichungen (l311733) abgerufen (PDF nicht heruntergeladen) | alle | implementiert (M06-ALG-01/02/03); zur unabhängigen Prüfung und fachlichen Abnahme bereit, nicht freigegeben |

Mit P2.2.4 (Teile A und B) sind 22 Generatorfamilien implementiert (5 aus P2.2.1, 5 aus P2.2.2, 9 aus P2.2.3, 3 aus P2.2.4: M06-ALG-01 Terme und Termwerte, M06-ALG-02 Termumformungen und Termäquivalenz, M06-ALG-03 Gleichungen und Sachaufgaben). Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.

Mit P2.2.3 waren 19 Generatorfamilien implementiert (5 aus P2.2.1, 5 aus P2.2.2, 9 aus P2.2.3). Der Satz „15 der 25 Generatorfamilien …“ oben war schon vor P2.2.3 nicht mit den fünf aufgezählten plus fünf Größenfamilien (zusammen 10) vereinbar; die Gesamtzahl des geplanten P2.2-Katalogs ist hier nicht neu festgestellt. Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.

## Umsetzung P2.2.5 Teil A (06.12.2026)
Thema **RS-M6-LB6 „Direkte Proportionalität“**, Jahrgangsstufe 6, Profil „alle“, ohne Taschenrechner. Grundlage: Fachlehrplan Mathematik 6 (Realschule), Lernbereich 6 (abgerufen 06.12.2026) und Grundlegende Inhalte Mathematik 6 (Stand 19.04.2024), S. 20–22 (siehe CURRICULUM_SOURCES.md).

| Familie | Kompetenzerwartung (LehrplanPLUS LB6) | Grundlegende Inhalte 6 |
|---|---|---|
| M06-PROP-01 | „erkennen direkt proportionale Zuordnungen aus grafischen und tabellarischen Darstellungen sowie in mathematischen Aussagen und Sachsituationen, begründen die direkte Proportionalität und verwenden dabei die Begriffe verhältnis- bzw. quotientengleich, direkt proportional, Proportionalitätsfaktor und Ursprungshalbgerade“; „beschreiben Zuordnungen … auch mithilfe verschiedener Darstellungsformen (grafisch und tabellarisch)“ | S. 20–21: Zuordnungen als Füllgraphen, Preisstaffel, mitgelieferte Getränke; Definition der direkten Proportionalität, Quotientengleichheit, k = P : W, Ursprungshalbgerade |
| M06-PROP-02 | „stellen die direkte Proportionalität grafisch, tabellarisch und sprachlich dar und nutzen den Dreisatz und Verhältnisgleichungen zur Berechnung fehlender Größen auch in Sachverhalten“ | S. 22: Berechnung fehlender Werte mit Verhältnisgleichung und mit Dreisatz |
| M06-PROP-03 (Teil B) | „identifizieren den Prozentsatz, Grundwert und Prozentwert in Sachverhalten und nutzen den Dreisatz und Verhältnisgleichungen bei der rechnerischen Ermittlung von Prozentwert, Grundwert und Prozentsatz“ | S. 22–23: Prozentbegriff, GW/PW/p, Prozentwert, Prozentsatz, Grundwert |

Abgrenzung (Teil A): keine Prozentrechnung (Teil B), keine indirekte Proportionalität als Aufgabentyp (nur als begründetes Gegenbeispiel), keine Zinsrechnung, keine mehrstufigen prozentualen Veränderungen, keine Rundung, keine formalen Bruchgleichungsumformungen.

## Umsetzung P2.2.5 Teil B – Prozentrechnung (06.12.2026; Datumsbereinigung, siehe CHANGELOG.md 0.8.0-prototype)
M06-PROP-03 setzt die vierte Kompetenzerwartung des Lernbereichs 6 um (GI 6, S. 22–24: Prozentbegriff, GW/PW/p, Prozentwert-, Prozentsatz- und Grundwertberechnung mit Verhältnisgleichung und Dreisatz). Alle drei Grundaufgaben kommen in mehreren Stufen vor: Stufe 1 einfache Prozentsätze (10 %, 20 %, 25 %, 50 %, 75 %), Erkennen der drei Grundgrößen, einfache Berechnungen; Stufe 2 allgemeinere Prozentsätze, alle drei Grundaufgaben mit Dezimalkomma, Ablesen am Prozentstreifen; Stufe 3 einstufige Rabatte und Preissteigerungen, Sportstatistik, Anteile von Personengruppen, Füllstände mit Einheitenumrechnung.

Mit P2.2.5 Teil B sind **25 Generatorfamilien** implementiert (5 P2.2.1, 5 P2.2.2, 9 P2.2.3, 3 P2.2.4, 3 P2.2.5) und **75 000 Generatorinstanzen** geprüft. Abgrenzung: keine Zinsrechnung, keine mehrstufigen prozentualen Veränderungen (Rabatt auf Rabatt), keine Rückwärtsrechnung mit verändertem Grundwert, keine Rundung, keine Inhalte späterer Jahrgangsstufen. Die vollständige Quellen-/Themenmatrix (EDU-02) bleibt offen.
