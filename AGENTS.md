# Arbeitsanweisungen für Entwicklerinnen, Entwickler und KI-Agenten
Verbindliche Arbeitsweise für Grand Math Auto.

## Ablauf
1. Vor Arbeitsbeginn `README.md`, `GDD.md`, `ARCHITECTURE.md`, `TASKS.md` und die fachlich relevanten Teildokumente lesen.
2. Neue Arbeit entsteht aus einem Auftrag des Game Directors. Vor größeren Änderungen eine kurze Skizze (Umfang, Pakete, Akzeptanzkriterien, offene Entscheidungen mit Empfehlung) vorlegen und auf das Go warten. Keine eigenmächtigen Konzeptänderungen; Entscheidungen werden einzeln mit Empfehlung vorgelegt.
3. Arbeit auf einem eigenen Branch, Ergebnis als Draft-PR gegen `main`. Größere Vorhaben in kleine Pakete teilen, bei Bedarf gestapelt mit festgelegter Merge-Reihenfolge.
4. Gemergt wird nur auf ausdrückliches Go des Game Directors und bei grünem Check `CI-Ergebnis`.
5. Tests schreiben und ausführen; Ergebnisse und nicht ausgeführte Prüfungen wahrheitsgemäß berichten. Ein unabhängiges Review (Codex) wird eingeholt, wenn der Game Director es verlangt; ein Review durch denselben Agenten ist als nicht unabhängig zu kennzeichnen (M-E9, QS-E1).
6. Mathematik erst nach Freigabe durch den Game Director als fachlich freigegeben kennzeichnen. Neue Aufträge bleiben `offered: false`, bis der Game Director die Prüfvorlage (`scripts/pruefvorlage.mjs`) abgenommen hat.
7. Dokumentation, `DECISIONS.md`, `CHANGELOG.md` und `TASKS.md` (offene Punkte) im selben PR mitpflegen. Neue Dokumente kommen in den passenden Ordner unter `docs/` (Übersicht in `README.md`), nicht ins Wurzelverzeichnis (AU-3). Die Doku beschreibt den tatsächlichen Stand; geplante Funktionen nie als implementiert darstellen.

## Rollen
Game Director: Stefan Späth (Auftrag, Entscheidungen, fachliche Freigabe, Merge-Go). KI-Agenten setzen um und dokumentieren. Codex: unabhängige technische Reviews auf Anforderung.

## Inhaltliche Leitplanken
- Lehrkräfte, Städte und Schauplätze sind fiktiv (N05); keine realen Personen nachbilden. Reale Gebäude und Orte, insbesondere aus Augsburg, dürfen als gestalterische Vorlage dienen; reale Schulgebäude nur stilisiert, ohne interne Raumpläne und sicherheitsrelevante Details; keine realen Marken oder Logos (GR-08, GR-15).
- Mathematik: gemeinsame Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III (N23), Notation nach `docs/mathe/MATH_STYLE_GUIDE.md`, Jahrgangsabgrenzung nach E-10.
- Grafik nach `docs/grafik/STYLE_GUIDE_ZAHLENHEIM.md` und `docs/grafik/ASSET_PRODUCTION.md` (Palette v2, Ausgabeordnerverfahren GR-54 bis GR-58).

## CI
Pull Requests, die nur Markdown-Dateien im Wurzelverzeichnis oder in den Doku-Ordnern `docs/{archiv,betrieb,grafik,mathe,pruefung,spiel,welten}/` ändern, laufen im Dokumentationsmodus (technische Jobs übersprungen, nicht technisch geprüft); alles andere und jeder Push auf `main` läuft vollständig. Diese Dateien dürfen von Build, Code, Tests oder Skripten nicht gelesen werden. Rulesets, Environment- und Pages-Einstellungen ändert nur der Game Director. Details: `TESTING.md`.

## Grenzen
Keine Laufzeit-KI, Accounts, Tracking, Werbung, Backend, Gewalt oder neue Abhängigkeiten ohne begründete Freigabe. Keine echten personenbezogenen Spielerdaten. Keine ungeklärten Assets oder Porträts veröffentlichen. Keine Quellenprüfung, Tests oder Freigaben behaupten, die nicht stattgefunden haben. Mathematische Fehler sind Releaseblocker.

## Übergabeformat
Paket-ID; geänderte Dateien; Entscheidungen; Testbefehle und tatsächliche Ergebnisse; bekannte Risiken; offene Fragen; Reviewstatus; nächste Schritte.
