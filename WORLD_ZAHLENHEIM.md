# Spielwelt Zahlenheim (Welt 1) – Spielweltbeschreibung

**Stand:** 09.12.2026 · **Status:** Zielkonzept, **nicht implementiert** · **Grundlage:** DECISIONS.md D28 (Z01–Z67; Entscheidungen K-Q bis K-S) · **Game Director:** Stefan Späth

Dieses Dokument beschreibt die Spielwelt Zahlenheim als **Zielkonzept**. Es beschreibt, wie Zahlenheim werden soll, nicht, was bereits implementiert ist. Der tatsächliche Stand des Prototyps steht in Abschnitt 17 und in `ARCHITECTURE.md`. Es gibt noch **keinen Kartenentwurf und keine Kartendaten** für Zahlenheim.

Verweise in eckigen Klammern führen zu den Einzelentscheidungen in `DECISIONS.md`: [Z..] Abschnitt „Spielwelt Zahlenheim (D28)“, [N..] Abschnitt „Konzeptionelle Neuausrichtung“, [D26] Abschnitt „Bereinigung nach der Konsistenzprüfung“.

## 0. Zuständigkeiten und Lesart
| Dokument | Zuständigkeit |
|---|---|
| `DECISIONS.md`, D28 | Normativer Wortlaut der Entscheidungen Z01–Z67, Herkunft, Kennzeichen, Vorrang gegenüber früheren Entscheidungen, Entscheidungen K-Q bis K-S |
| `WORLD_ZAHLENHEIM.md` (dieses Dokument) | Zusammenhängende Beschreibung der Spielwelt Zahlenheim; Teildokument des `GDD.md` für Abschnitt 14 (Welt 1), soweit es die Spielweltgestaltung betrifft; Abgleich mit dem vorhandenen Prototyp |
| `GDD.md` | Weltübergreifende Regeln des Zielkonzepts (Spielidentität, Missionen, Didaktik, Fortschritt, Abenteuerbuch, Menüs, Spielstand) sowie Lehrkräfte, Spezialgebiete, Spezialmissionen und besondere Orte von Zahlenheim |
| `CURRICULUM.md`, `MATH_STYLE_GUIDE.md`, `REQUIREMENTS.md` (sofern vorhanden) | Fachliche Inhalte; nicht Gegenstand dieses Dokuments |
| `DESIGN_SYSTEM.md` | Gestalterische Detailvorgaben, soweit sie nach K-K gelten |
| `STYLE_GUIDE_ZAHLENHEIM.md` | Verbindliches grafisches Stilkonzept für Zahlenheim (GRAFIK-01, `DECISIONS.md` GR-01 bis GR-17; Zielbild Variante C) |
| `ASSET_PRODUCTION.md` | Asset-Produktionssystem (GRAFIK-03) und Assetliste des Vertikalschnitts (GRAFIK-04) |

**Lesart der Kennzeichen in diesem Dokument:**
- Ohne Kennzeichen: **verbindliche Festlegung** des Zielkonzepts.
- **Richtwert:** vorläufiger Gestaltungsrichtwert, keine technische Grenze und keine Abnahmebedingung.
- **Beispiel (illustrativ):** veranschaulicht eine Entscheidung, legt aber keinen Inhalt fest.
- **Offen:** technische oder gestalterische Frage, die später entschieden wird; nicht durch dieses Dokument entschieden.
- **Bestand:** tatsächlich im Prototyp vorhanden (nur in Abschnitt 17).

Bei Widersprüchen zwischen diesem Dokument und `DECISIONS.md` gilt der Wortlaut in `DECISIONS.md`; bei Widersprüchen zwischen Entscheidungen entscheidet der Game Director.

## 1. Stadtcharakter und Spielgefühl
- Zahlenheim ist eine gewachsene **bayerische Kleinstadt** mit historischem Stadtkern, neueren Wohngebieten, kleinem Gewerbegebiet und grünem Ortsrand [Z01].
- Zahlenheim ist **fiktiv** und kein maßstabsgetreuer Nachbau eines realen Orts [Z01, N05]. Straßennamen, Gebäude und Personen sind ebenfalls fiktiv [N05].
- Zahlenheim ist die erste vollständig auszuarbeitende und die kleinste der vier Spielwelten [Z03, N09, N33].
- Spielgefühl: frei erkundbare, gewaltfreie Kleinstadt mit spielmechanischer Inspiration durch GTA 1 und GTA 2, eigener Spielidentität, skurrilem Humor und Retro-Charme [N01, N06, Z53]. Die Welt wirkt lebendig, bleibt aber übersichtlich und ruhig genug für die Mathematik [N19, Z15, Z23, Z57].
- Leitprinzipien: Gewaltfreiheit, Mathematik im Mittelpunkt, Einfachheit und Robustheit vor Funktionsumfang, möglichst hohe Wiederverwendung vorhandener Systeme [N01, N100].

## 2. Räumliche Gliederung
Zahlenheim besteht aus fünf klar erkennbaren Stadtbereichen [Z02] in verbindlicher grober Anordnung [Z06]:

| Lage | Stadtbereich |
|---|---|
| Zentrum | Altstadt und Marktplatz |
| Nordwesten | Schul- und Wohnviertel |
| Nordosten | Gewerbegebiet |
| Südwesten | Freizeit- und Sportbereich |
| Südosten | Grüner Ortsrand |

Altstadt und Marktplatz liegen zentral und bilden das Herz der Stadt; der Marktplatz ist ein wichtiger Orientierungspunkt [Z05].

**Schematische Übersicht** (konzeptionell, nicht maßstabsgetreu; keine Straßenführung, keine Gebäudepositionen):

```text
                               Norden
          +----------------------+----------------------+
          |  NORDWESTEN          |  NORDOSTEN           |
          |  Schul- und          |  Gewerbegebiet       |
          |  Wohnviertel         |                      |
          |            +---------+---------+            |
 Westen   |            |  ZENTRUM          |            |   Osten
          |            |  Altstadt und     |            |
          |            |  Marktplatz       |            |
          |            +---------+---------+            |
          |  SÜDWESTEN           |  SÜDOSTEN            |
          |  Freizeit- und       |  Grüner Ortsrand     |
          |  Sportbereich        |                      |
          +----------------------+----------------------+
                               Süden
```

Die genaue Straßenführung, die Grenzen der Stadtbereiche und die Position einzelner Gebäude werden erst beim späteren Kartenentwurf festgelegt [Z06] (**offen**).

## 3. Größenrichtwerte
Alle Werte sind **Richtwerte**, keine verbindlichen technischen Grenzwerte und keine Abnahmekriterien [Z03]. **Klarstellung 11.12.2026 (Leveldesign-Runde A, F5 in DECISIONS.md):** Die Angabe „Durchquerung zu Fuß drei bis vier Minuten“ ist durch Weltgröße 5120 × 3840 Weltpixel, Fußdurchquerung ≈ 30–50 s und Fahrzeugdurchquerung ≈ 15–30 s ersetzt (Z03 bleibt als historischer Stand erhalten).

| Größe | Richtwert |
|---|---|
| Kartengröße | mittel (zugleich kleinste der vier Spielwelten) |
| Gebäude | etwa 60 |
| Straßen | etwa 20 |
| Durchquerung zu Fuß | etwa drei bis vier Minuten |

Die **fünf Stadtbereiche** sind keine Richtwerte, sondern verbindlich beschlossen [Z02, Z06]; ihre konkreten Abmessungen und Grenzen sind offen.

**Offen:** Die konkreten Kartenabmessungen (nicht die Größenkategorie „mittel“), Weltkoordinaten, Maßstab und konkrete Bewegungsgeschwindigkeiten werden später anhand der vorhandenen Engine abgestimmt [Z03]. Die Zahl der besonderen Orte und Entdeckungsorte ist in Abschnitt 12 behandelt.

## 4. Straßennetz
Hybrides Straßennetz [Z04]:
- gut befahrbare, **umlaufende Hauptverbindung** zwischen den Stadtbereichen,
- engere, **verwinkelte Gassen** im historischen Stadtkern,
- **regelmäßigere Straßen** im Wohn- und Gewerbegebiet,
- zusätzliche **Fußwege und Abkürzungen**, auch versteckte, zwischen den Vierteln [Z04, Z35].

Das Straßennetz soll eine spätere einfache Umsetzung des automatischen Straßenverkehrs ermöglichen [Z04]. Straßen tragen Straßennamen [Z31] (fiktiv nach N05; konkrete Namen **offen**).

Z04 löst das „überwiegend rechtwinklige Straßennetz“ aus N49 für Zahlenheim ab; Fußwege und versteckte Abkürzungen aus N49 bleiben erhalten (DECISIONS.md D28, „Vorrang und abgelöste Angaben“).

## 5. Stadtviertel und besondere Gebäude
Besondere Gebäude und Sehenswürdigkeiten je Stadtbereich [Z07] mit visuellen Leitbildern [Z30]:

| Stadtbereich | Besondere Gebäude und Orte [Z07] | Visuelles Leitbild [Z30] |
|---|---|---|
| Altstadt und Marktplatz (Zentrum) | Rathaus, Marktplatz mit Brunnen, Kirche, Bäckerei, Eisdiele | Ziegeldächer, gepflasterte Gassen, Brunnen, Kirche, Rathaus, kleinere Geschäfte |
| Schul- und Wohnviertel (Nordwesten) | Schule, Stadtbibliothek, Wohnhäuser, Spielplatz | Schule, Bibliothek, Einfamilienhäuser, Gärten, Spielplatz |
| Gewerbegebiet (Nordosten) | Supermarkt, Baumarkt, Tankstelle, Autowerkstatt | größere Gebäude, breite Straßen, Parkplätze, Supermarkt, Baumarkt, Werkstatt |
| Freizeit- und Sportbereich (Südwesten) | Fußballplatz, Vereinsheim, Freibad, Sporthalle | Fußballplatz, Vereinsheim, Freibad, Sporthalle, Grünflächen |
| Grüner Ortsrand (Südosten) | Bauernhof, Weiher, kleines Waldstück, Feld- und Wanderwege, Aussichtshügel | Bauernhof, Wiesen, Weiher, Waldstück, Aussichtshügel, Feldwege |

Grundsätze:
- Weitere gewöhnliche Gebäude dienen der Atmosphäre und räumlichen Gestaltung [Z07].
- Nicht jedes Gebäude benötigt eine Spielfunktion; die Existenz eines Gebäudes begründet keinen Anspruch auf einen betretbaren Innenraum [Z07].
- *Aufgehoben durch G-E0 (16.12.2026): 17 beschriftete Gebäude sind betretbar, siehe `GEBAEUDE_INNENRAEUME.md`. Historischer Wortlaut:* **Keine betretbaren Innenräume in der ersten vollständigen Erprobungsversion** von Zahlenheim, keine separaten Innenraumkarten [Z34, K-S]. Orte und Missionen, die einen Innenraum nahelegen, werden als **Außeninteraktionen** umgesetzt (Abschnitte 12 und 13). Die erste vollständige Erprobungsversion enthält alle fünf besonderen Orte und alle acht Spezialmissionen; erforderliche Innenrauminteraktionen werden durch mathematische Zugangsrätsel und Außeninteraktionen ersetzt [K-S, R05; konzeptionell festgelegt, nicht implementiert]. N17, N50 und N51 (ausgewählte betretbare Gebäude, Innenräume als separate Spielräume) sind für diese Ausbaustufe zurückgestellt, nicht aufgehoben; betretbare Innenräume bleiben eine mögliche spätere Erweiterung und sind weder für die Erprobungsversion noch für das Meisterabzeichen erforderlich [K-S].
- Jedes Stadtviertel hat eine erkennbare visuelle Identität [Z30]; Farben unterscheiden Stadtviertel und wichtige Objekte [Z55].
- Besondere Gebäude erhalten individuelle Grafiken, gewöhnliche Gebäude verwenden wiederverwendbare grafische Bausteine [Z32, Z33, N94].
- Ausgewählte Gebäude tragen Beschriftungen [Z31]; welche, ist **offen**.
- Die Tankstelle ist Kulisse: Es gibt keine Tankmechanik [Z21, N55].

Die Leitbilder sind gestalterische Vorgaben; Grafikdateien und Assets werden später erstellt [Z30].

## 6. Lehrkraftstandorte
| Lehrkraft | Fester Standort | Stadtbereich |
|---|---|---|
| Herr Ziffer | Schule | Schul- und Wohnviertel |
| Frau Bruchmann | Bäckerei | Altstadt |
| Herr Komma | Supermarkt | Gewerbegebiet |
| Frau Maß | Bauernhof (Hofplatz vor der Scheune) [VL-E1] | Grüner Ortsrand |
| Herr Winkel | Marktplatz | Altstadt |
| Frau Kubik | Autowerkstatt | Gewerbegebiet |
| Herr Unbekannt | Stadtbibliothek | Schul- und Wohnviertel |
| Frau Zufall | Vereinsheim | Freizeit- und Sportbereich |

Quelle: [Z08], für Frau Maß geändert durch [VL-E1]. Verteilung: Altstadt 2, Schul- und Wohnviertel 2, Gewerbegebiet 2, Freizeit- und Sportbereich 1, grüner Ortsrand 1. Der grüne Ortsrand bleibt daneben der Bereich für versteckte Entdeckungen.

Aufenthaltsverhalten [Z09]:
- Lehrkräfte stehen an festen Standorten **im Freien** und werden direkt angesprochen, ohne ein Gebäude zu betreten.
- Kleine Idle-Animationen sind vorgesehen.
- Keine wechselnden Aufenthaltsorte, keine komplexen Tagesabläufe; Lehrkräfte sind zuverlässig auffindbar.

Lehrkräfte bleiben die einzigen regulären Auftraggeber [N20, D26]. **Fachliche Spezialgebiete** sind nicht Gegenstand dieses Dokuments; maßgeblich sind die fachliche Konsolidierung `DECISIONS.md` D27/E-08 mit der Kompetenzzuordnung in `CURRICULUM.md` und die gemeinsame Lehrkräftetabelle in `GDD.md` Abschnitt 14.2. Für die Standorte bleibt Z08 maßgeblich; die Aufenthaltsorte nach N43 sind historisch und durch Z08 ersetzt, die Eigenarten nach N44 gelten unverändert (bestätigt durch K-R). Namen, Charakterkonzepte und Eigenarten bleiben unverändert [N43, N44, K-R]. Z08 ersetzt nur die **Aufenthaltsorte** aus N43/N48. Die Schauplätze der Spezialmissionen sind an die neuen Standorte angepasst (Abschnitt 13) [K-R].

## 7. Startpunkt
- Beim **erstmaligen Betreten** von Zahlenheim startet die Spielfigur auf dem **Marktplatz**; von dort ist die Stadt frei erkundbar [Z10, N52].
- Kein eigenes Wohnhaus, keine verpflichtende Einführungsmission [Z10, N29].
- Z10 legt nicht fest, wie spätere Spielstände oder Rückkehrpositionen behandelt werden (Bezug K-A, K-E).

## 8. Kartengrenzen
Kombination aus natürlichen Grenzen und gesperrten Ausfallstraßen [Z11, N35]:
- Wald, Gewässer, dichte Vegetation, unpassierbares Gelände,
- glaubwürdige Straßensperren an Ausfallstraßen,
- keine sichtbar künstlichen Kartenränder, keine unsichtbaren Wände, keine endlose Karte [Z11, N35].

Mögliche spätere Weltübergänge bleiben Teil des offenen Weltwechselkonzepts (K-A). Nach N22 erfolgt der Weltenwechsel über das Hauptmenü; Z11 ändert daran nichts.

## 9. Fahrzeugtypen und Fahrzeugzugang
**Fahrzeugtypen** [Z12, N53]:

| Nr. | Typ |
|---|---|
| 1 | Kleinwagen |
| 2 | Sportwagen |
| 3 | Transporter |
| 4 | Traktor |

- Alle vier Typen verwenden dieselbe grundlegende Fahrzeuglogik und unterscheiden sich durch Parameter für Geschwindigkeit, Beschleunigung und Wendigkeit [Z12]. Konkrete Parameter sind **offen**.
- Fahrräder und Busse sind keine verpflichtenden steuerbaren Fahrzeugtypen für Zahlenheim [Z12].

**Fahrzeugzugang** [Z13, N54]:
- Ausschließlich **abgestellte** Fahrzeuge an Parkplätzen, Straßenrändern oder vor Gebäuden sind nutzbar; fahrende Fahrzeuge können nicht übernommen werden.
- Keine gewaltsame Fahrzeugübernahme, kein Fahrzeugbesitz, keine Garage [Z13, N18].
- Keine Schäden, kein Treibstoff, keine Reparaturen [N55, Z20, Z21].

**Rückkehr abgestellter Fahrzeuge** [Z14]:
- Nach dem Aussteigen bleibt das Fahrzeug zunächst am Abstellort stehen.
- Später kann es unbemerkt an seinen ursprünglichen Standort zurückkehren: nicht innerhalb des sichtbaren Kartenausschnitts, ohne sichtbares Verschwinden und ohne sichtbares Erscheinen.
- **Keine Rücksetzung** eines Fahrzeugs, das gerade von der Spielfigur benutzt wird oder für eine laufende Mission benötigt wird – **auch dann nicht, wenn es außerhalb des sichtbaren Kartenausschnitts liegt** [Z14, präzisiert durch Review-Korrektur B01].
- Die konkrete Rücksetzlogik (z. B. Erkennung des sichtbaren Ausschnitts, Kennzeichnung missionsgebundener Fahrzeuge) ist **offen** (spätere technische Konzeption).
- Fahrzeugpositionen werden nicht gespeichert [N87].

## 10. Straßenverkehr
| ID | Festlegung |
|---|---|
| Z15 | Dynamischer automatischer Straßenverkehr mit unterschiedlichen Fahrtrouten |
| Z16 | Funktionierende Ampeln an wichtigen Kreuzungen |
| Z17 | Vereinfachte Vorfahrtsregeln und gegenseitige Rücksichtnahme |
| Z18 | Automatische Fahrzeuge halten vor Hindernissen und Fußgängern |
| Z19 | Unterschiedliche Verkehrsdichte je Stadtviertel |
| Z20 | Kollisionen führen zum Abbremsen oder Anhalten, ohne Fahrzeugschäden |
| Z21 | Keine Polizei, Verfolgungsjagden, Strafen oder Tankmechanik |
| Z22 | Parkplätze und abgestellte Fahrzeuge an sinnvollen Standorten |

- Die Verkehrssimulation dient Atmosphäre und Spielgefühl [Z15–Z22, N19].
- **Nicht vorgesehen:** vollständige Straßenverkehrssimulation, komplexe Überholmanöver, vollständige Umsetzung realer Verkehrsregeln, Fahrzeugschäden oder Verletzungen.
- **Offen** (technische Konzeption): Anzahl gleichzeitig aktiver Fahrzeuge, Fahrspuren, Routenmodelle, Kollisionsregeln und Ampelphasen.
- K-H (Kollisionen von Fahrzeugen mit Fußgängern und Lehrkräften) ist durch Z18 und Z20 für automatische Fahrzeuge und für Fahrzeugkollisionen präzisiert, bleibt aber für das von der Spielfigur gesteuerte Fahrzeug gegenüber Fußgängern und Lehrkräften offen.
- **Umsetzungsstand (16.12.2026, LW-1, Draft-PR, nicht abgenommen):** automatischer Verkehr mit Fahrspurgraph, Routenwahl, Dichte je Straßenklasse, vereinfachter Vorfahrt, Halten und weichen Kollisionen umgesetzt; Ampeln (Z16) an den vier Einmündungen der Ausfallstraßen in den Ring mit LW-2 (Draft-PR). Vorläufige Werte und offene Entscheidungen: `LEBENDIGE_WELT.md`.

## 11. Fußgänger
| ID | Festlegung |
|---|---|
| Z23 | Selbstständig umherlaufende Fußgänger |
| Z24 | Unterschiedliche Kleidung und Erscheinungsbilder |
| Z25 | Vorgegebene, variierende Laufwege |
| Z26 | Kurze individuelle, teilweise humorvolle Dialoge |
| Z27 | Manche Fußgänger geben Hinweise auf besondere Orte |
| Z28 | Keine komplizierten Tagesabläufe oder personenbezogenen Verhaltenssimulationen |
| Z29 | Unterschiedliche Fußgängerdichte je Stadtviertel |

- Fußgänger beleben die Welt auch außerhalb aktiver Missionen.
- Fußgänger sind **keine regulären mathematischen Auftraggeber**; Lehrkräfte bleiben die regulären Auftraggeber [N20, D26].
- Keine komplexe Lebenssimulation, keine Verletzungen, keine Gewaltmechaniken [N19, N56].
- Dialoge sind kurze Textdialoge ohne Sprachausgabe [N65, Z67].
- **Umsetzungsstand (16.12.2026, LW-3, Draft-PR, nicht abgenommen):** Z23, Z24 (vorläufig als umgefärbte Spielfigur), Z25, Z28 und Z29 umgesetzt; Z26 und Z27 (Dialoge, Hinweise) nicht umgesetzt. Einzelheiten: `LEBENDIGE_WELT.md` Abschnitt 5.
- Z23–Z29 präzisieren N19 („einzelne einfache Fußgänger“, „Dialoge hauptsächlich mit Lehrkräften“) für Zahlenheim.
- **Offen:** Anzahl, Laufwegmodell, Dichtewerte je Viertel, Dialogtexte.

## 12. Entdeckungen
| ID | Festlegung | Kennzeichen |
|---|---|---|
| Z36 | Insgesamt etwa zwölf Entdeckungsorte: genau fünf besondere Orte [N46] und etwa sieben zusätzliche freiwillige Entdeckungsorte [K-Q] | fünf besondere Orte **verbindlich**; „etwa sieben“ und „etwa zwölf“ **Richtwerte**; historischer Wortlaut „Etwa zwölf besondere Entdeckungsorte“ präzisiert durch K-Q und B03 |
| Z37 | Verteilung über alle fünf Stadtbereiche | |
| Z38 | Einige Entdeckungen abseits der Hauptstraßen | |
| Z39 | Hinweise durch Fußgängerdialoge | |
| Z40 | Dokumentation der Entdeckungen im Abenteuerbuch | |
| Z41 | Keine verpflichtende Reihenfolge und kein Zeitdruck | |
| Z42 | Keine zufällig wechselnden Entdeckungsorte | |

**Struktur der Entdeckungsorte [K-Q]:** Zahlenheim erhält insgesamt etwa zwölf Entdeckungsorte (Richtwert) in zwei Gruppen:

| Gruppe | Anzahl | Orte | Meisterabzeichen | Zugang |
|---|---|---|---|---|
| **Besondere Orte** [N46] | 5 | Versteckter Hinterhof, Geheimer Aussichtspunkt, Verlassene Werkstatt, Unterirdischer Raum, Geheimes Forschungslabor | **Voraussetzung** [N41] | Hinterhof, Aussichtspunkt, Werkstatt durch Auffinden; Unterirdischer Raum (versteckter Zugang im Freien) und Geheimes Forschungslabor (abgelegenes Laborgebäude) durch mathematisches Zugangsrätsel im Freien [N46, K-S] |
| **Zusätzliche freiwillige Entdeckungsorte** | etwa 7 (**Richtwert**) | werden beim konkreten Levelentwurf festgelegt (**offen**) | **keine** Voraussetzung | offen (Levelentwurf, K-C) |

- **Mögliche Kategorien der zusätzlichen Orte (Beispiele, keine Festlegung):** Sehenswürdigkeiten, ungewöhnliche Orte, versteckte Besonderheiten, interessante Aussichtspunkte, mathematische Besonderheiten. Die ursprünglichen Beispiele zu Z36 (Aussichtspunkte, versteckte Gärten, historische Bauwerke, mathematische Besonderheiten, ungewöhnliche Orte) sind ebenfalls nur illustrativ.
- **Gemeinsame Eigenschaften:** Alle Entdeckungsorte werden im Abenteuerbuch dokumentiert (Bild, Name, kurze Beschreibung [N79]; Entdeckerkarte [N16, N80]); keine verpflichtende Reihenfolge, kein Zeitdruck, keine zufällig wechselnden Standorte; Verteilung über die gesamte Stadt [Z37–Z42, K-Q].
- Die fünf besonderen Orte bleiben unabhängig von Spezialmissionen entdeckbar; bestehende mathematische Zugangsbedingungen bleiben grundsätzlich erhalten [N46, K-Q]. Nach erfolgreicher Lösung eines Zugangsrätsels gilt der Ort als entdeckt; die Spielfigur betritt keinen Innenraum [K-S].
- Der Geheime Aussichtspunkt [N46] darf am selben Schauplatz wie der Aussichtshügel [Z07] liegen; die Ausgestaltung erfolgt beim Levelentwurf [K-Q].
- Die weltübergreifende Richtwerttabelle (N33, GDD 8.5) bleibt bestehen; ihre Spalte „Besondere Orte“ zählt die zusätzlichen freiwilligen Entdeckungsorte nicht mit [K-Q].
- **Offen:** konkrete zusätzliche Orte und Positionen aller Entdeckungsorte (Levelentwurf), räumliche Abgrenzung gleichartiger Schauplätze, die nach N46 konzeptionell eindeutig zu unterscheiden sind (Spezialmission „Das Geheimlabor“ und besonderer Ort Geheimes Forschungslabor; Lehrkraftstandort Autowerkstatt und besonderer Ort Verlassene Werkstatt), technische Umsetzung und Mechanik der mathematischen Zugänge (K-C).

**Voraussetzungen für das Meisterabzeichen Zahlenheim** (N41, präzisiert durch K-Q): alle acht Lehrkräfte gefunden, alle 24 Sterne erworben, alle acht Spezialmissionen abgeschlossen, alle fünf besonderen Orte entdeckt. Zusätzliche freiwillige Entdeckungsorte und betretbare Innenräume sind **keine** Voraussetzung [K-Q, K-S].

## 13. Grundsätze für Spezialmissionen
| ID | Festlegung |
|---|---|
| Z43 | Spezialmissionen nutzen konkrete Orte der Spielwelt |
| Z44 | Mathematik ist für die Lösung des Auftrags erforderlich |
| Z45 | Fahrten und Wege bleiben überschaubar |
| Z46 | Keine Zeitlimits |
| Z47 | Keine Strafen bei falschen Antworten |
| Z48 | Verschiedene Missionstypen dürfen kombiniert werden |
| Z49 | Spezialmissionen besitzen individuelle, humorvolle Geschichten |

**Abgrenzung reguläre Mathematikmissionen und Spezialmissionen** (unverändert nach D25/D26):

| | Reguläre Mathematikmission | Spezialmission |
|---|---|---|
| Auftraggeber | Lehrkraft | Lehrkraft |
| Inhalt | ausschließlich mathematische Aufgabenserie bei der Lehrkraft [D26/B01] | individuelle Geschichte an konkreten Orten [Z43, Z49, N32] |
| Missionstypen | nur Mathematikauftrag | Liefer-, Such-, Erkundungs- und Rätselauftrag, kombinierbar [D26/B01, Z48] |
| Wiederholbarkeit | frei wiederholbar [N42] | einmalig erfolgreich abzuschließen, nach Abbruch erneut startbar [N31, N63] |
| Freischaltung | Stufe 1 sofort, weitere Stufen über Sterne [N68] | nach dem ersten Stern der Lehrkraft [N38] |
| Zeitlimits, Strafen | keine [N13, N71] | keine [Z46, Z47] |

**Beispiele (illustrativ, nicht als Missionsinhalte freigegeben):** Zutaten für die Bäckerei berechnen und eine Lieferung abholen; geometrische Hinweise in der Altstadt auswerten; mathematisch relevante Informationen an unterschiedlichen Orten sammeln; mehrere mathematische Ergebnisse zu einem Zielhinweis verbinden.

Die Freischaltvoraussetzung (erster Stern der Lehrkraft) ist durch N38 entschieden. **Offen:** konkrete Missionsabläufe, Belohnungen und Spielmechanik der Missionstypen (K-C), Missionsnavigation und Minimap (K-B), Größen- oder Stufenwahl bei Spezialmissionen (K-D). Die konkrete mathematische und spielmechanische Ausarbeitung der Spezialmissionen bleibt Gegenstand von K-C.

**Spezialmissionen und Schauplätze [K-R, K-S]:** Persönlichkeiten (N44) und Titel (N45) bleiben unverändert; die Schauplätze sind an die Standorte nach Z08 angepasst. Der feste Standort einer Lehrkraft ist Ausgangspunkt ihrer Mission, nicht zwingend der einzige Schauplatz; Spezialmissionen dürfen weitere Orte in Zahlenheim einbeziehen.

| Lehrkraft | Eigenart [N44] | Spezialmission [N45] | Schauplatz (Ausgangspunkt) [K-R] |
|---|---|---|---|
| Herr Ziffer | zählt alles | Inventurchaos | Schule und Schulmaterial |
| Frau Bruchmann | besteht auf exakt geschnittenen Pizzastücken | Die perfekte Pizza | Bäckerei |
| Herr Komma | vergleicht Preise und Angebote | Schnäppchenjagd | Supermarkt |
| Frau Maß | vermisst alles vor der Benutzung | Die falsche Lieferung | Bauernhof (Ausgangspunkt, VL-E1); Lager und Hof der Autowerkstatt als weitere Schauplätze |
| Herr Winkel | erträgt nichts Schiefes | Alles krumm! | Marktplatz |
| Frau Kubik | nutzt jeden Raum optimal | Platzprobleme | Lagerfläche im Außenbereich der Autowerkstatt [K-S] |
| Herr Unbekannt | spricht in Rätseln, besitzt ein geheimnisvolles Labor | Das Geheimlabor | Ausgangspunkt Stadtbibliothek; Interaktion am Laboreingang mit Missionsdialog [K-S] |
| Frau Zufall | entscheidet mit einem Würfel | Der verschwundene Würfel | Vereinsheim |

Die erste vollständige Erprobungsversion enthält alle acht Spezialmissionen [K-S, R05]; Innenrauminteraktionen werden durch mathematische Zugangsrätsel und Außeninteraktionen ersetzt (konzeptionell festgelegt, nicht implementiert). Die Kurzhandlungen stehen in `GDD.md` 14.3; sie sind nur hinsichtlich der räumlichen Zuordnung und der Außeninteraktionen angepasst. Neue Missionsabläufe, Aufgabenfolgen, Dialoge oder Belohnungen sind nicht festgelegt (K-C).

## 14. Grafischer Stil
| ID | Festlegung |
|---|---|
| Z50 | Einheitlicher 2D-Retro-Pixel-Art-Stil |
| Z51 | Feste senkrechte Vogelperspektive |
| Z52 | Keine isometrische oder frei drehbare Kamera |
| Z53 | Eigenständige Grafiken statt übernommener GTA-Grafiken |
| Z54 | Gut erkennbare Fahrzeuge und Spielfiguren |
| Z55 | Farben unterscheiden Stadtviertel und wichtige Objekte |
| Z56 | Kleine Animationen für Wasser, Vegetation, Figuren und Fahrzeuge |
| Z57 | Keine grafischen Effekte, die die Orientierung erschweren |
| Z58 | Konstante Tagesbeleuchtung |
| Z59 | Kein dynamischer Tag-Nacht-Wechsel oder Wetterwechsel in Zahlenheim |

- GTA 1 und GTA 2 dienen ausschließlich als spielmechanische und atmosphärische Inspiration. **Keine Übernahme** geschützter Grafiken, Karten, Fahrzeugdesigns, Logos oder Audioinhalte [Z53, N93].
- Z50–Z59 präzisieren N57, N93, N94 und N98. Z59 widerspricht N19 nicht: Wetter und Tag-Nacht-Wechsel bleiben auch für die übrigen Welten ausgeschlossen, solange keine andere Entscheidung vorliegt.
- Farbe ist nie das einzige Unterscheidungsmerkmal (vorläufige Arbeitsgrundlage nach `DESIGN_SYSTEM.md`).
- *Historisch (bis 12.12.2026):* **Offen:** Sprite-Größen, Tile-Größen, Farbpaletten, Renderingverfahren, Asset-Pipeline; Geltung der Pixelmaße und Palette aus `DESIGN_SYSTEM.md` (K-K). Zu berücksichtigen sind die Darstellung auf Schüler-iPads (Retina-Auflösung, Leistung) und die vorhandene Engine (Abschnitt 17).
- **Präzisierung GRAFIK-01 (12.12.2026, `DECISIONS.md` GR-01 bis GR-14):** Das verbindliche Stilkonzept steht in `STYLE_GUIDE_ZAHLENHEIM.md`. Optische Anlehnung an GTA 1 und GTA 2 ist ausdrücklich zulässig, bei eigenständiger Identität und ohne übernommene GTA-Assets (GR-01, präzisiert Z53). Vorläufige Ausgangswerte: 1 Grafikpixel = 1 Weltpixel, 16-px-Kacheln, Figuren 16 × 24 px, Porträts 128 × 128 px (GR-02); Grundpalette 32–48 Farben, endgültig nach den Styleframes (GR-05). Zu erproben: ganzzahlige Skalierung bei weiterhin 360 Weltpixeln sichtbarer Höhe (GR-03), 32 vorgerenderte Fahrzeugrichtungen (GR-04), vier gegen acht Laufrichtungen (GR-11). Reale Gebäude, Orte und Sehenswürdigkeiten, insbesondere aus Augsburg, dürfen als gestalterische Vorlage dienen; Zahlenheim bleibt fiktiv (Z01), Lehrkräfte bleiben vollständig fiktiv (GR-08). Besondere Gebäude dürfen detaillierter sein (GR-09), Akzentfarben sind auch in der Welt zulässig (GR-10). Grafik ändert weder Kollisionsgeometrie noch Spielmechanik (GR-12); fester Zoom der Spielwelt, Zoom in Lesekontexten bleibt (GR-13); Vektorgrafik ist nicht der Endstil (GR-14). Weiter offen: Renderingverfahren und Asset-Pipeline (Erprobung), endgültige Palette. **Nicht implementiert.** **Ergänzung 13.12.2026 (GR-27 bis GR-31):** Palette v2 mit 45 Farben freigegeben; befahrbare Altstadtgassen erhalten Asphalt, „gepflasterte Gassen“ (Abschnitt 4) gilt für Plätze und Fußgängergassen; Referenzassets GRAFIK-04.1 erzeugt (`ASSET_PRODUCTION.md` Abschnitt 8), nicht im Spiel integriert.

## 15. Audio
| ID | Festlegung |
|---|---|
| Z60 | Dezente Umgebungsgeräusche je Stadtviertel |
| Z61 | Motor- und Fahrgeräusche |
| Z62 | Schritte und einfache Interaktionsgeräusche |
| Z63 | Naturgeräusche am Ortsrand |
| Z64 | Optionale instrumentale Hintergrundmusik mit Retro-Charakter |
| Z65 | Musik und Geräusche separat einstellbar |
| Z66 | Während Mathematikaufgaben wird die Spielwelt akustisch zurückgenommen |
| Z67 | Keine Sprachausgabe in der ersten Ausbaustufe |

- Audio dient der Atmosphäre und darf nicht von mathematischen Aufgaben ablenken.
- Nur eigenständige oder entsprechend lizenzierte Audioinhalte [Z53, N93].
- Z60–Z67 präzisieren N91, N95 und N96; Z67 entspricht N65.

**Geklärt und offen:**

| Thema | Geklärt durch Z60–Z67 | Weiterhin offen |
|---|---|---|
| Umgebung während Aufgaben | wird akustisch zurückgenommen [Z66] | ob „zurückgenommen“ leiser oder stumm bedeutet; damit Geltung von „Umgebung während Aufgaben still“ aus `DESIGN_SYSTEM.md` (K-K) |
| Einstellungen | Musik und Geräusche getrennt einstellbar [Z65, N91] | Bedienform (Schalter oder Lautstärke); dauerhafte Speicherung der Einstellungen im Browser (K-E) |
| Fehlersounds | – | „keine negativen Fehlersounds“ aus `DESIGN_SYSTEM.md` (K-K) |
| Erfolgssignale | – (kurze Erfolgssignale nach N96) | Gestaltung |
| Technik | – | Audioarchitektur, Musikstücke, Geräuschdateien, Verhalten auf iPads (z. B. Audiofreigabe erst nach Nutzerinteraktion) |

## 16. Offene Gestaltungs- und Architekturfragen
**Aus D28 entschieden (09.12.2026, Game Director; Details in `DECISIONS.md`, „Entscheidungen zu K-Q bis K-S“):**
- **K-Q** *(entschieden)*: fünf besondere Orte als Voraussetzung für das Meisterabzeichen, etwa sieben zusätzliche freiwillige Entdeckungsorte (Abschnitt 12).
- **K-R** *(entschieden)*: Persönlichkeiten und Titel unverändert, Schauplätze an Z08 angepasst (Abschnitt 13).
- **K-S** *(entschieden)*: Außeninteraktionen statt betretbarer Innenräume in der ersten vollständigen Erprobungsversion (Abschnitte 5, 12, 13). Für Z34 bezeichnet „erste Ausbaustufe“ diese Erprobungsversion; Z67 ist von K-S nicht berührt.

**Offene Gestaltungsfragen aus K-Q bis K-S:** konkrete zusätzliche Entdeckungsorte und Positionen aller Orte; räumliche Abgrenzung gleichartiger Schauplätze beim Levelentwurf (Laboreingang der Spezialmission „Das Geheimlabor“ und besonderer Ort Geheimes Forschungslabor sowie aktive Autowerkstatt als Lehrkraftstandort und besonderer Ort Verlassene Werkstatt sind konzeptionell eindeutig zu unterscheiden [N46]); Mechanik von Zugangsrätseln und Missionsdialogen (K-C).

**Bestehende projektweite offene Punkte mit Bezug zu Zahlenheim (unverändert offen):** K-A (Haupt- und Pausenmenü, Weltwechsel, auch Weltübergänge nach Z11), K-B (Minimap), K-C (Spezialmissionsmechaniken), K-D (Missionsgröße und Schwierigkeit), K-E (Spielstand, Erhalt von Einstellungen), K-F (noch nicht fertiggestellte Welten), K-G (Hosting und Datenschutz), K-H (Fahrzeugkollisionen mit Fußgängern und Lehrkräften; teilweise präzisiert), K-K (gestalterische Detailvorgaben; teilweise präzisiert), XP- und Sternbalancing. K-J wird ausschließlich in der fachlichen Konsolidierung (D27) behandelt.

**Offene technische Fragen (spätere technische Konzeption):**
- Konkrete Kartenabmessungen (Größenkategorie „mittel“ als Richtwert festgelegt), Maßstab, Weltkoordinaten, Geh- und Fahrgeschwindigkeiten [Z03, Z12].
- Kartenformat für Stadtbereiche, Straßennamen, Beschriftungen, Parkplätze, Fahrspuren, Ampeln, Laufwege und Entdeckungsorte.
- Rendering großer Karten und Pixel-Art-Darstellung auf Schüler-iPads.
- Rücksetzlogik abgestellter Fahrzeuge [Z14].
- Verkehrs- und Fußgängermodell, Kollisionsregeln, Ampelphasen [Z15–Z29].
- Audioarchitektur [Z60–Z67].

## 17. Abgleich mit dem vorhandenen Prototyp
> **Hinweis 12.12.2026:** Die Bestandsaufnahme unten ist historisch (Stand vor Zahlenheim Paket 1–4). Seitdem sind Kartenfundament, Straßennetz und Bebauung (PR #34, `d8f50fe`) sowie die Lehrkraft-Integration (Paket 4, PR #36, `c4a714c`) gemergt und veröffentlicht; Zahlenheim ist die öffentliche Standardwelt. Die Darstellung verwendet programmgesteuerte Muster (ZD-09) und vorläufige Vektorfiguren (G8, P4-05); Pixel-Art nach `STYLE_GUIDE_ZAHLENHEIM.md` ist nicht implementiert. Physische iPad-Abnahme von Paket 4 offen. Verkehr, Fußgänger, Ampeln, Audio und Entdeckungssystem bleiben nicht vorhanden. Einzelheiten: `DECISIONS.md` (ZD-01 ff., P4-01 bis P4-10).

Ausschließlich lesende Bestandsaufnahme am Code von `main` @ `751052c` (Anwendungscode unverändert bis `main` @ `8e80c92`; Anwendungscode-Stand `f8782e8`, `0.9.0-prototype`). Sie dient der Transparenz über die Differenz zwischen Zielkonzept und Prototyp und ist **keine** Implementierungsarchitektur, keine Aufwandsschätzung und keine Roadmap.

### 17.1 Befund am Code
| Bereich | Tatsächlicher Bestand | Fundstelle |
|---|---|---|
| Kartenformat | JSON-Karte (`MapData`): rechteckige Welt (`width`, `height`), achsenparallele Rechtecke für Straßen (nur Lage und Ausrichtung), Gehwege, Gebäude (nur `id`), Hindernisse (`tree`, `water`, `fence`), Fahrzeugspawns (`type: 'car'`), Anbieter (`teacher`, `terminal`), ein Spawnpunkt. Validierung beim Laden (`buildWorldMap`) und in Unit-Tests. Einzige Karte: Testkarte 1600 × 1200 Weltpixel mit 3 Straßen, 20 Gebäuden, 2 Fahrzeugen, 1 Lehrkraft, 1 Terminal; Name aus dem früheren Konzept („Diedorf (Testkarte)“). Keine Stadtbereiche, Straßennamen, Gebäudetypen, Beschriftungen, Parkplätze, Fahrspuren oder Ampeln. | `src/world/types.ts`, `src/world/worldMap.ts`, `src/world/maps/diedorf-test.json` |
| Kartenbegrenzung | Umlaufender, kollidierender Rand (`borderThickness`, 16 px), als Heckenstreifen gezeichnet; Kamera auf die Karte begrenzt. | `src/world/collision.ts` (`borderRects`), `src/scenes/worldRenderer.ts`, `src/scenes/GameScene.ts` |
| Rendering | Phaser 3.90; Welt programmgesteuert als **eine** statische `Graphics`-Ebene aus Flächen; Spielfigur, Fahrzeuge und Lehrkraft als einfache Formen; keine Sprites, Tilesets, Texturen oder Animationen; `antialias: true`, `roundPixels: true`. ARCHITECTURE.md vermerkt, dass größere Karten eine Umstellung auf Texturen oder Tilemap brauchen. | `src/scenes/worldRenderer.ts`, `src/app.ts` |
| Kamera | Feste Draufsicht ohne Rotation, Verfolgung der Spielfigur bzw. des Fahrzeugs mit Glättung; fester Zoom aus der Bildschirmhöhe (sichtbare Welthöhe 360 Weltpixel, Viertelstufen). | `src/game/camera.ts`, `src/scenes/GameScene.ts`, `src/config.ts` |
| Spielfigur | Kreis (Radius 8), freie analoge Bewegung, 120 Weltpixel/s, Kollisionsauflösung gegen Rechtecke. | `src/entities/player.ts`, `src/config.ts` |
| Kollision | Kreis gegen achsenparallele Rechtecke; Hindernisse sind Gebäude, Hindernisobjekte und Kartenrand. Fahrzeuge sind für die Spielfigur und untereinander **keine** Hindernisse; Anbieter sind nicht körperlich. Kollisionsreaktion des gesteuerten Fahrzeugs nur gegen statische Hindernisse (`resolveVehicleCollisions`): bei starkem frontalem Aufprall (Ausrichtung > 0,7, Tempo > 20) Umkehr mit einem Viertel der Geschwindigkeit, sonst Dämpfung; keine Schäden. Keine Kollisionsregeln für automatischen Verkehr. | `src/world/collision.ts`, `src/world/worldMap.ts`, `src/entities/vehicle.ts` (`resolveVehicleCollisions` Z. 124, Reaktion Z. 158–160) |
| Fahrzeuge | Eine generische Fahrzeugphysik (`stepVehicle`) mit Parametersatz (`VehicleParams`); nur ein Parametersatz `CAR`; Spawntyp nur `car`. **Einstieg:** Abstand und Erreichbarkeit über vier Zugangspunkte mit freiem Weg (`canEnterVehicle`, `usableAccessPoints`); `tryEnter` prüft **keinen** Stillstand des Zielfahrzeugs. **Ausstieg:** nur bei Geschwindigkeit exakt 0 (`isStopped`, `canExit`) und freier Ausstiegsposition; `tryExit` setzt die Geschwindigkeit auf 0. Simuliert wird nur das aktive Fahrzeug (`stepVehicle` im Fahrmodus); alle übrigen Fahrzeuge stehen, weil es keinen automatischen Verkehr gibt – dass nur stehende Fahrzeuge betreten werden, ergibt sich daraus, ist aber nicht ausdrücklich abgesichert. Keine Unterscheidung abgestellter und fahrender Fahrzeuge, keine Missionsbindung, keine Rückkehrlogik; keine Schäden, kein Treibstoff; kein Rückwärtsgang über die Steuerung in `main` (EXT-01; auf dem Branch `feature/zahlenheim-characters` am 12.12.2026 umgesetzt, nicht gemergt, DECISIONS.md ZD-30). | `src/game/core.ts` (`update` Z. 109–123, `canEnterVehicle` Z. 168, `tryEnter` Z. 197, `isStopped` Z. 221, `canExit` Z. 226, `tryExit` Z. 232), `src/entities/vehicle.ts` |
| Steuerung | Tastatur (WASD/Pfeile, L, P, Esc), virtueller Joystick, zwei kontextabhängige Aktionstasten; zentrale `InputState`, Sperre und Reset bei Pause. Phase 1 nach physischem iPad-Test abgenommen (D19). | `src/input/*`, `src/ui/hud.ts` |
| NPC und Interaktion | Stationäre Anbieter (Lehrkraft, Terminal) mit Reichweite 48 px und freier Sichtlinie, bewusste Auslösung über L, Dialog mit Begrüßung und Missionsangebot, Welt pausiert. Entdeckte Lehrkräfte nur für die Sitzung. Keine Fußgänger, keine Bewegung von Figuren, keine Idle-Animationen. | `src/game/core.ts`, `src/ui/hud.ts` |
| Lehrkraft- und Missionslogik | `MissionController` mit Zustandsmodell, zwei Missionsdefinitionen (Lehrkraft: Bruchrechnung, Terminal: gemischt; je fünf Aufgaben, Generatorniveau 1, Typ nur `math_challenge`), Aufgabenoverlay mit Bildschirmtastatur, zwei Hinweisen, Musterlösung, Abschluss, Abbruch, Wiederholung. P2.3 technisch freigegeben (D26). | `src/missions/*`, `src/ui/taskOverlay/*` |
| Minimap | Canvas-Minimap im HUD mit Straßen, Gebäuden, Hindernissen, Fahrzeugen, Anbietermarkern und Spielfigur. | `src/ui/minimap.ts` |
| Audio | Nicht vorhanden (kein Audiomodul, keine Audiodateien). | – |
| Verkehr, Fußgänger, Ampeln | Nicht vorhanden (kein Modul `traffic`). | – |
| Tests und Freigaben | Unit-Tests u. a. zu Kollision, Spielkern, Karte, Spielfigur, Fahrzeug, Eingabe, Anbietern und Missionen; Browser-Tests zu Spiel, Touch, Anbietern und Missionsabläufen. Phase 1 fachlich und praktisch abgenommen (D19, D21); P2.3 technisch freigegeben, fachliche Abnahme und physischer iPad-Test offen. | `tests/unit`, `tests/e2e`, `TESTING.md`, `TASKS.md` |

### 17.2 Zuordnung der Anforderungen
| Kategorie | Anforderungen (Z-IDs) |
|---|---|
| **Bereits vorhanden und grundsätzlich wiederverwendbar** | Feste senkrechte Draufsicht ohne Rotation mit automatischer Verfolgung (Z51, Z52; N57); Tastatur- und Touchsteuerung mit Joystick und Kontexttasten; Fahrzeuginteraktion mit Erreichbarkeitsprüfung beim Einstieg und Stillstandsprüfung beim Ausstieg, bestehende Fahrzeugphysik und Kollisionsreaktion auf statische Hindernisse ohne Schäden (Grundlage für Z12, Z13, Z20; keine gewaltsame Übernahme, keine Polizei oder Tankmechanik Z21); bewusste Ansprache stationärer Lehrkräfte im Freien mit Spielpause (Z09 ohne Idle-Animation); Missionskern und Aufgabenoverlay für reguläre Mathematikmissionen (Abgrenzung zu Z43–Z49 nach D26); zentraler Pausezustand als Anknüpfungspunkt für Z66; keine Innenräume (Z34), konstante Beleuchtung ohne Tag-Nacht-Wechsel, Wetter oder orientierungserschwerende Effekte (Z57–Z59) |
| **Vorhanden, aber anzupassen oder zu erweitern** | Kartenformat und Kartenvalidierung (Stadtbereiche Z02/Z06, hybrides Straßennetz Z04, Gebäudetypen und besondere Gebäude Z07, Straßennamen und Beschriftungen Z31, Parkplätze Z22, Fußwege Z35, Entdeckungsorte Z36–Z42, Start auf dem Marktplatz Z10); Kartengrenzen (künstlicher Heckenrand → natürliche Grenzen und Straßensperren Z11); Fahrzeugphysik (vier Parametersätze und Fahrzeugtypen Z12); Fahrzeugzugang (ausdrückliche Beschränkung des Einstiegs auf abgestellte Fahrzeuge und Unterscheidung abgestellter und automatisch fahrender Fahrzeuge Z13; Schutz missionsgebundener Fahrzeuge und Fahrzeugrückkehr Z14); Kollision (zielkonforme Reaktionen nach Z20, Fahrzeuge als Hindernisse für Verkehr Z18); Anbieterdaten (acht Lehrkräfte an festen Standorten Z08, Idle-Animation Z09); Dialogfenster (Fußgängerdialoge Z26, Z27); bewusste Interaktion mit stationären Anbietern als möglicher Anknüpfungspunkt für Außeninteraktionen an Orten (K-S; Mechanik offen, K-C); Rendering (Pixel-Art, Sprites, Animationen Z50, Z54–Z56); Minimap (Zielkonzept offen, K-B) |
| **Noch nicht vorhanden** | Automatischer Straßenverkehr, Routen, Ampeln, Vorfahrt, Verkehrsdichte (Z15–Z19, Z22); vollständige Zielmechanik für Fahrzeugrückkehr (Z14) und dynamische Verkehrskollisionen (Z18, Z20); Fußgänger mit Laufwegen, Erscheinungsbildern und Dichte (Z23–Z29); Entdeckungssystem mit fünf besonderen Orten und etwa sieben zusätzlichen Entdeckungsorten und Abenteuerbuch (Z36–Z42, K-Q; N76–N83); mathematische Zugangsrätsel und Missionsdialoge im Freien (K-S); Spezialmissionen und Missionstypen außer Mathematikauftrag (Z43–Z49); eigene Grafiken und Assets (Z30, Z32, Z33, Z50, Z53); Audio (Z60–Z67); Karte von Zahlenheim (Z01–Z07, Z11) |
| **Technische Prüfung erforderlich** | Konkrete Kartenabmessungen und Maßstab im Verhältnis zu Geh- und Fahrgeschwindigkeit (Z03; rechnerischer Hinweis: drei bis vier Minuten bei derzeit 120 Weltpixel/s entsprächen 21 600–28 800 Weltpixeln Weglänge, die Testkarte ist 1600 Weltpixel breit; keine Festlegung); Rendering großer Karten auf Schüler-iPads (statische `Graphics`-Ebene, Tilemap, Texturen) und Pixel-Art-Darstellung (`antialias`); Anzahl gleichzeitig simulierter Fahrzeuge und Fußgänger auf iPads; Erkennung des sichtbaren Kartenausschnitts für Z14; Audiowiedergabe auf iPads (Z60–Z66); Weiterverwendung der Minimap (K-B) |

## 18. Referenzen auf Z01–Z67
| Abschnitt | Entscheidungen |
|---|---|
| 1 Stadtcharakter | Z01, Z03, Z53, Z57 |
| 2 Räumliche Gliederung | Z02, Z05, Z06 |
| 3 Größenrichtwerte | Z03 |
| 4 Straßennetz | Z04, Z31, Z35 |
| 5 Stadtviertel und Gebäude | Z07, Z21, Z30–Z34, Z55; K-S |
| 6 Lehrkraftstandorte | Z08, Z09 |
| 7 Startpunkt | Z10 |
| 8 Kartengrenzen | Z11 |
| 9 Fahrzeuge | Z12, Z13, Z14 |
| 10 Straßenverkehr | Z15–Z22 |
| 11 Fußgänger | Z23–Z29 |
| 12 Entdeckungen | Z36–Z42; K-Q, K-S |
| 13 Spezialmissionen | Z43–Z49; K-R, K-S |
| 14 Grafischer Stil | Z50–Z59 |
| 15 Audio | Z60–Z67 |
| 16 Offene Fragen | K-Q, K-R, K-S (entschieden); Z03, Z12, Z14, Z15–Z29, Z60–Z67 |
| 17 Abgleich | Z01–Z67 (Zuordnung in 17.2) |
