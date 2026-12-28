# Grand Math Auto

**Vier Städte, 20 skurrile Lehrkräfte und jede Menge Mathematik.** Grand Math Auto ist ein gewaltfreies Open-World-Spiel für die bayerische Realschule. Du erkundest Städte zu Fuß und mit Fahrzeugen, hilfst ihren Bewohnerinnen und Bewohnern und kommst mit Rechnen, Zeichnen und Nachdenken weiter.

**[▶ Jetzt im Browser spielen](https://sallyismyguitar.github.io/Grand-Math-Auto/)** · ohne Anmeldung · ohne Installation · am besten auf dem iPad im Querformat, auch am Computer

| Zahlenheim | Termstadt |
|---|---|
| ![Marktplatz von Zahlenheim mit Brunnen, Marktständen und Lehrkräften](docs/readme/zahlenheim.jpg) | ![x-Platz in Termstadt mit Café, Buchladen und Brunnen](docs/readme/termstadt.jpg) |
| **Achsenburg** | **Wurzelburg** |
| ![Ursprungsplatz in Achsenburg mit Achsenstein und eingezeichneten Koordinatenachsen](docs/readme/achsenburg.jpg) | ![Kirmesplatz in Wurzelburg mit Riesenrad und Autoscooter](docs/readme/wurzelburg.jpg) |

> **Stand:** Alle vier Welten sind spielbar. Für den regulären Schuleinsatz ist das Spiel noch nicht freigegeben, Einzelheiten stehen im [Prüfstand](#prüfstand).

## Inhalt
- **Das Spiel:** [Spielprinzip](#spielprinzip) · [Welten](#die-vier-welten) · [Lehrkräfte](#lehrkräfte-und-spezialgebiete) · [Missionen](#missionen) · [Hilfen](#hinweise-und-musterlösungen) · [Fortschritt](#erfahrungspunkte-sterne-und-ränge) · [Erkunden](#erkunden) · [Belohnungsspiele](#belohnungsspiele) · [Steuerung](#steuerung) · [Spielstand](#spielstand-speichern-und-laden)
- **Für Lehrkräfte:** [Einsatz im Unterricht](#einsatz-im-mathematikunterricht) · [Datenschutz](#datenschutz) · [Prüfstand](#prüfstand)
- **Für die Entwicklung:** [Architektur](#technische-architektur) · [Installation](#lokale-installation) · [Befehle](#entwicklungsbefehle) · [Tests](#tests-und-qualitätssicherung) · [Dokumentation](#weiterführende-dokumentation) · [Lizenzen](#lizenzen-und-verwendete-technologien)

## Spielprinzip
1. **Erkunden:** Laufe oder fahre durch die Stadt und finde die Lehrkräfte.
2. **Auftrag annehmen:** Wähle Stufe und Länge. Die Aufgaben entstehen jedes Mal neu.
3. **Stern verdienen:** Ein Stern öffnet die nächste Stufe und die Spezialmission der Lehrkraft.
4. **Geschichten lösen:** In Spezialmissionen hängt die Handlung von deiner Rechnung ab.
5. **Weiterkommen:** Sammle Erfahrungspunkte, entdecke Orte und hol dir das Meisterabzeichen jeder Stadt.

Es gibt keine Gewalt, kein Zeitlimit bei Aufgaben und keine Minuspunkte.

## Die vier Welten
Alle Welten sind von Anfang an offen. Das Grundwissen wächst von Stadt zu Stadt.

| Welt | Stadt | Gedacht für | Grundwissen aus | Mathematische Schwerpunkte |
|---:|---|---|---|---|
| 1 | **Zahlenheim**, bayerische Kleinstadt | Jgst. 7 | Jgst. 5 und 6 | Ganze Zahlen, Brüche, Dezimalzahlen, Größen und Maßstab, Prozente und Dreisatz, Flächen und Körper, Terme und Gleichungen, Daten |
| 2 | **Termstadt**, Stadt am Fluss | Jgst. 8 | Jgst. 5 bis 7 | Potenzen, Gleichungen und Ungleichungen, Prozent- und Zinsrechnung, indirekte Proportionalität, Parallelverschiebung, Ortslinien, Flächeninhalte mit Determinanten |
| 3 | **Achsenburg**, gebaut wie ein Koordinatensystem | Jgst. 9 | Jgst. 5 bis 8 | Binomische Formeln, Bruchterme, Extremwerte, Funktionen und Geraden, Kongruenz, Vierecke, Zufallsexperimente |
| 4 | **Wurzelburg**, Waldstadt mit Burg und See | Jgst. 10 | Jgst. 5 bis 9 | Quadratwurzeln, zentrische Streckung, Satz des Pythagoras, Sinus, Kosinus und Tangens, Kreis, lineare Funktionen, Gleichungssysteme, Wahrscheinlichkeit |

**Was es in jeder Stadt gibt:**

| | Zahlenheim | Termstadt | Achsenburg | Wurzelburg | Gesamt |
|---|---:|---:|---:|---:|---:|
| Standorte von Lehrkräften | 8 | 12 | 16 | 20 | 56 |
| Spezialmissionen | 8 | 12 | 16 | 20 | 56 |
| Weitere Geschichten | 2 | 4 | 4 | 4 | 14 |
| Gebäude auf der Karte | 73 | 131 | 154 | 200 | 558 |
| Betretbare Räume | 55 | 53 | 62 | 67 | 237 |
| Orte zum Entdecken | 12 | 16 | 22 | 27 | 77 |
| Bereitstehende Fahrzeuge | 16 | 26 | 30 | 34 | 106 |
| Belohnungsspiele | 4 | 3 | 3 | 4 | 14 |

Die Aufgaben beruhen auf den gemeinsamen Grundwissensinhalten der Wahlpflichtfächergruppen I und II/III nach LehrplanPLUS Realschule. Auswahl, Ergänzungen und bewusste Ausschlüsse stehen im [Aufgabenkatalog](docs/mathe/CURRICULUM.md).

## Lehrkräfte und Spezialgebiete
20 verschiedene Lehrkräfte bringen je ein Fachgebiet und eine Eigenart mit. Viele triffst du in späteren Städten mit schwierigerem Stoff wieder.

| Lehrkraft | Zahlenheim | Termstadt | Achsenburg | Wurzelburg |
|---|---|---|---|---|
| **Herr Ziffer** | Natürliche und ganze Zahlen, Rechengesetze, Potenzen, Teilbarkeit | Potenzen und Potenzgesetze | Potenzen in Produkten | Zahlenmengen und Potenzen |
| **Frau Bruchmann** | Brüche, Bruchrechnung, gemischte Zahlen | Gleichungen mit Brüchen und Dezimalzahlen | Bruchterme und Bruchgleichungen | Bruchterme und Bruchgleichungen |
| **Herr Komma** | Dezimalzahlen, Zuordnungen, Dreisatz, Prozent | Prozente im Alltag, vermehrter und verminderter Grundwert | Relative Häufigkeit und Prozente | Wahrscheinlichkeit bei Anteilen |
| **Frau Maß** | Größen, Einheiten, Maßstab | Zehnerpotenzen und Vorsilben | Flächeninhalte von Vielecken | Flächeninhalte und Streckungen |
| **Herr Winkel** | Figuren, Winkel, Koordinatensystem, Symmetrie | Winkel an parallelen Geraden, Winkelsummen | Dreiecke: Existenz und Kongruenz | Dreiecke, Sinus, Kosinus, Tangens |
| **Frau Kubik** | Umfang, Flächeninhalt, Oberfläche, Volumen | Flächeninhalte mit Determinanten | Schrägbilder und Oberflächen von Prismen und Pyramiden | Satz des Pythagoras in Körpern |
| **Herr Unbekannt** | Terme, Wertetabellen, Gleichungen | Terme, Gleichungen, Ungleichungen | Terme zusammenfassen, Gleichungen mit Produkten | Lineare Gleichungssysteme |
| **Frau Zufall** | Daten, Diagramme, Kombinatorik | Statistische Kenngrößen, Stichproben | Zufallsexperimente, Vierfeldertafel, Baumdiagramm | Wahrscheinlichkeit |
| **Frau Zirkel** | – | Ortslinien und Ortsbereiche | Konstruktionen an Dreieck und Kreis | Ortslinien und Konstruktionen |
| **Herr Pfeil** | – | Parallelverschiebung und Vektoren | Vektoren, Punkte und Geraden | Vektoren, Strecken und Geraden |
| **Herr Zins** | – | Zinsrechnung | Prozente und Zinsen | Prozente, Zinsen und Gleichungen |
| **Frau Kehrwert** | – | Indirekte Proportionalität | Funktionsbegriff | Zuordnungen und Funktionen |
| **Herr Gerade** | – | – | Funktionen und Geraden | Lineare Funktionen |
| **Herr Binom** | – | – | Ausmultiplizieren, Ausklammern, binomische Formeln | Binomische Formeln |
| **Frau Scheitel** | – | – | Extremwerte quadratischer Terme, binomische Formeln | Extremwerte quadratischer Terme, binomische Formeln |
| **Frau Raute** | – | – | Vierecke und Winkel | Vierecke und Winkel |
| **Herr Kathete** | – | – | – | Satz des Pythagoras |
| **Frau Wurzel** | – | – | – | Quadratwurzeln |
| **Frau Kreisel** | – | – | – | Kreis und Kreisteile |
| **Frau Strahl** | – | – | – | Zentrische Streckung, Strahlensätze |

## Missionen
| Art | Wer oder wo | Umfang | Belohnung |
|---|---|---|---|
| **Aufträge der Lehrkräfte** | 56 Standorte, je drei Stufen | 3, 5 oder 10 Aufgaben | XP und ein Stern je Stufe |
| **Aufträge in Stadt und Gebäuden** | 237 Aufträge, zum Beispiel in Bäckerei, Feuerwehr oder auf dem Markt | 3, 5 oder 10 Aufgaben der Stufe 1 | XP |
| **Spezialmissionen** | eine je Lehrkraft und Stadt | Geschichte mit mehreren Stationen | einmalig 100 XP |
| **Weitere Geschichten** | 14, jeweils nach einer Spezialmission | Geschichte mit mehreren Stationen | einmalig 50 XP |
| **Zugangsrätsel** | 20 verschlossene Orte | 3 Aufgaben | der Ort öffnet sich, einmalig 50 XP |

### Schwierigkeitsstufen
| Stufe | Anspruch |
|---:|---|
| 1 | Grundlagen und einfache Anwendungen mit klarem Rechenweg |
| 2 | gemischte Anwendungen, verschiedene Darstellungen, Umkehraufgaben |
| 3 | mehrschrittige Aufgaben, Transfer und Verbindung mehrerer Verfahren |

Stufe 1 ist sofort offen. Der Stern einer Stufe öffnet die nächste. Eine Mission stellt dieselbe Rechnung nicht einfach mit anderem Namen noch einmal.

### Spezialmissionen und Geschichten
![Kernaufgabe aus der Spezialmission „Die Lücke im Hof“ mit einer Skizze des quadratischen Hofs](docs/readme/spezialmission.jpg)

In jeder Spezialmission und jeder Geschichte berechnest du mindestens eine Größe, von der die Handlung abhängt. Bei „Die Lücke im Hof“ hat Herr Binom zu wenig Fliesen bestellt, weil er (3 + 2)² mit 3² + 2² verwechselt. Erst deine Rechnung zeigt, was fehlt. Verraten wird das Ergebnis vorher nicht. Ein Navi führt dich zu den Stationen, am Ende wartet ein eigenes Finale.

## Hinweise und Musterlösungen
- **Denkanstoß:** Eine falsche Antwort führt zu einer kurzen Rückmeldung, die zur Aufgabe passt.
- **Zwei gestufte Hinweise:** Sie helfen beim Ansatz, ohne die Lösung zu nennen.
- **Musterlösung:** Danach lässt sich der Lösungsweg Schritt für Schritt ansehen.
- **Verschiedene Eingaben:** Zahlen und Brüche wie am Schultaschenrechner, Auswahl, Koordinaten, Intervalle, Lösungsmengen, Reihenfolgen, Lücken in Begründungen und Punkte im Gitter.

![Aufgabe zum Flächeninhalt eines Dreiecks mit Skizze, Eingabefeld und Bildschirmtastatur](docs/readme/aufgabe.jpg)

## Erfahrungspunkte, Sterne und Ränge
| Bearbeitung einer Aufgabe | XP |
|---|---:|
| im ersten Versuch und ohne Hilfe richtig | 10 · Stufe |
| nach Korrektur oder Hinweis richtig | 5 · Stufe |
| mit Musterlösung bearbeitet | 2 · Stufe |

- **Stern:** Dafür müssen 2 von 3, 4 von 5 oder 8 von 10 Aufgaben geschafft sein. Geschafft heißt: ohne Musterlösung und mit höchstens einem Fehlversuch. Hinweise sind erlaubt, bei Auswahlaufgaben zählt die erste Antwort.
- **Ränge:** Zehn Ränge führen vom Neuling bis zur Legende (ab 32 000 XP).
- **Meisterabzeichen:** Es gibt eines je Stadt, wenn alle Lehrkräfte, Sterne, Spezialmissionen und besonderen Orte geschafft sind.

Alle Regeln stehen im [Spielsystem](docs/spiel/SPIELSYSTEM.md).

## Erkunden
### Abenteuerbuch und Entdeckerkarte
![Abenteuerbuch mit Lehrkräften, Spezialgebieten, Sternen und Rückblick auf eine Spezialmission](docs/readme/abenteuerbuch.jpg)

Das Abenteuerbuch sammelt Lehrkräfte, Orte, Auszeichnungen und Rückblicke auf gelöste Geschichten. Noch nicht gefundene Lehrkräfte erscheinen als Silhouette mit einem Rätselhinweis. Auf der Entdeckerkarte tauchen Orte erst auf, wenn du sie gefunden hast.

### Fahrzeuge
Acht Fahrzeugarten lassen sich fahren. Zusammenstöße bleiben harmlos.

| Fahrzeug | Steht bereit in |
|---|---|
| Auto, Fahrrad, Traktor | allen vier Städten |
| Motorroller | Termstadt, Achsenburg, Wurzelburg |
| Cabrio, Quad | Achsenburg, Wurzelburg |
| Geländewagen, Wohnmobil | Wurzelburg |

### Lebendige Städte
Verkehr mit Ampeln, Fußgängerinnen und Fußgänger, Tiere und Märkte beleben die Straßen. In jeder Stadt warten sechs kleine Begebenheiten am Wegrand. Das Aussehen der Spielfigur lässt sich ändern, einige Kleidungsstücke werden durch Fortschritt freigespielt. Musik und Geräusche sind anfangs aus und lassen sich getrennt einschalten.

## Belohnungsspiele
Ab 400, 1 000 oder 2 200 XP werden 14 freiwillige Spiele ohne Mathematik frei. Sie bringen Medaillen, aber keine XP.

| Stadt | Spiele |
|---|---|
| Zahlenheim | Zeitfahren auf Ortsrunde, Parkrunde und Feldwegrunde, Geschicklichkeitsparcours |
| Termstadt | Kurierfahrten: Pizzablitz, Blumenkurier, Paketrunde |
| Achsenburg | Ballonjagd auf dem Jahrmarkt, Traubenlese am Weinberg, Hütchenkurs am Baggersee |
| Wurzelburg | Rennen: Großer Altstadtring, Seerunde, Windpark-Rallye; Fang Frau Schauder! |

## Steuerung
| Aktion | iPad | Tastatur |
|---|---|---|
| Laufen | Joystick | `W` `A` `S` `D` oder Pfeiltasten |
| Sprechen, einsteigen, untersuchen | untere Taste | `L` (auch `E`) |
| Gebäude betreten und verlassen | in die Tür laufen | in die Tür laufen |
| Gas geben | mittlere Taste | `W` oder Pfeil hoch |
| Bremsen, nach dem Stillstand rückwärts | untere Taste (halten) | `S` oder Pfeil runter (halten) |
| Nur bremsen | – | `K` (auch `Leertaste`) |
| Lenken | Joystick | `A` `D` oder Pfeil links/rechts |
| Aussteigen (im Stillstand) | obere Taste | `L` (auch `E`) |
| Abenteuerbuch | Buch-Knopf | `P` (auch `B`) |
| Karte | Minimap antippen | `O` (auch `M`) |
| Menü öffnen, Fenster schließen | Menü-Knopf | `Esc` (Menü auch `I`) |

`?touch=1` an der Adresse erzwingt die Touch-Bedienung, `?touch=0` blendet sie aus.

## Spielstand speichern und laden
1. Im Menü „Spielstand sichern“ öffnen.
2. Den Code kopieren oder abschreiben, bitte **ohne Namen** daneben.
3. Beim nächsten Mal auf dem Startbildschirm „Spielstand laden“ wählen und den Code eingeben.

Der Code gilt für alle vier Städte. Ohne Code geht der Fortschritt verloren, sobald der Tab geschlossen wird.

## Einsatz im Mathematikunterricht
- **Wiederholen von Grundwissen:** Jede Stadt greift Stoff aus früheren Jahrgangsstufen auf, zum Beispiel Zahlenheim zum Start in Jahrgangsstufe 7.
- **Differenzieren:** Stufe und Länge eines Auftrags wählen die Schülerinnen und Schüler selbst.
- **Kurze Einheiten:** Ein Auftrag mit drei Aufgaben lässt sich als kurze Übung einsetzen.
- **Über Fehler sprechen:** Fehlersuche in Schülerrechnungen und Begründungen mit Lücken eignen sich für das Gespräch in der Klasse.

Das Spiel wertet nichts für Lehrkräfte aus und ist kein Leistungsnachweis. Eine Erprobung mit Klassen steht noch aus.

## Datenschutz
- Keine Konten, keine Namen, kein Tracking, keine Werbung und keine KI im laufenden Spiel.
- Der Fortschritt bleibt im geöffneten Tab und im Code, einen eigenen Server gibt es nicht.
- GitHub Pages protokolliert beim Abruf der Seite IP-Adressen.
- Die Freigabe für den Schuleinsatz nach KDG und die Prüfung des fehlenden Impressums stehen noch aus ([Datenschutzbewertung](docs/betrieb/DATENSCHUTZ.md)).

## Prüfstand
Das Spiel ist für den **regulären Schuleinsatz noch nicht freigegeben**. Maßgeblich sind die Entscheidungen in [`DECISIONS.md`](DECISIONS.md) (Kürzel in Klammern).

| Bereich | Stand |
|---|---|
| Aufgabenfamilien | alle 150 in ihrer Fassung vom 25.12.2026 fachlich abgenommen (FF-F4, GK-F1, LA-F1, BU-F1). **Die Änderungen vom 28.12.2026 (QM-1) sind geprüft, aber nicht fachlich freigegeben.** |
| Kompetenzen der Fachkataloge | alle 108 der Jgst. 5 und 6 (M-F4, GK-F1, LA-F1) und alle 115 der Jgst. 7 bis 9 (LA-F1) abgenommen |
| Spezialmissionen und Geschichten | frühere Fassung abgenommen (LA-F1, NG-F1, GE-F2); die 96 neuen Kernaufgaben und überarbeiteten Texte **noch nicht freigegeben** ([Prüfvorlage](docs/pruefung/PRUEFVORLAGE_KERNAUFGABEN.md)) |
| Gestaltung | Räume, Orte und Begrüßungen der Welten 2 bis 4 teilweise offen |
| Technik | automatische Tests bei jeder Codeänderung; Nachprüfung durch Codex oder eine andere unabhängige Stelle offen |
| iPad | Test am 24.12.2026 bestanden (IP-F1), ohne Protokoll; spätere Änderungen dort noch zu prüfen |
| Schuleinsatz | Erprobung mit Klassen, KDG-Freigabe, Impressum und Namensprüfung offen |

Alle offenen Punkte: [`TASKS.md`](TASKS.md) und [Release-Checkliste](docs/betrieb/RELEASE_CHECKLISTE.md).

## Technische Architektur
Das Spiel läuft vollständig im Browser. Mathematik, Missionen und Fortschritt sind von der Darstellung getrennt und ohne Browser testbar.

| Bereich | Aufgabe |
|---|---|
| `src/math` | 150 Aufgabenfamilien (Jgst. 5: 38, 6: 43, 7: 27, 8: 19, 9: 23), Antwortprüfung, Rückmeldungen, Hinweise und Lösungen |
| `src/missions` | 405 Aufträge, Spezialmissionen, Geschichten, 96 Kernaufgaben |
| `src/progress` | XP, Sterne, Ränge, Spielstandscode |
| `src/world`, `src/interiors`, `src/traffic` | Karten, Räume, Verkehr |
| `src/scenes`, `src/ui` | Darstellung mit Phaser, Aufgabenfenster und Menüs |

Die 405 Aufträge setzen sich aus 168 Aufträgen der Lehrkräfte (56 Standorte mal drei Stufen) und 237 Aufträgen weiterer Personen zusammen. Mehr dazu in [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Lokale Installation
Benötigt wird Node.js ab Version 22.12.

```bash
git clone https://github.com/SallyIsMyGuitar/Grand-Math-Auto.git
cd Grand-Math-Auto
npm ci
npm run dev        # http://localhost:5173
```

Auf dem iPad im selben WLAN testen: `npm run dev -- --host`, dann die angezeigte Netzwerkadresse in Safari öffnen.

## Entwicklungsbefehle
| Befehl | Zweck |
|---|---|
| `npm run check` | Typprüfung, Unit-Tests und regulärer Build |
| `npm run typecheck` / `npm test` | nur Typprüfung / nur Unit-Tests |
| `npm run build` | regulärer Build nach `dist/`; nur dieser wird veröffentlicht |
| `npm run preview` | regulären Build lokal ausliefern |
| `npm run build:e2e` | Testbuild mit Testschnittstelle nach `dist-e2e/`; nie veröffentlichen |
| `npm run test:e2e` | alle Browser-Tests; einzeln mit `test:e2e:chromium`, `test:e2e:canvas`, `test:e2e:webkit` |
| `npm run test:dauer` | Dauertest in einem Tab |
| `npm run test:spieltest` | automatisierter Spieltest durch alle vier Städte |
| `node scripts/aufgabenvielfalt.mjs` | misst Wiederholungen und Varianten in allen Aufträgen |

Browser für die Tests installieren: `npx playwright install chromium`. Ein vorhandenes Chromium lässt sich mit `GMA_CHROMIUM_PATH=/Pfad/zu/chrome` nutzen, WebKit läuft nur mit `GMA_WEBKIT=1`.

**Mitarbeit:** Die Arbeitsweise steht in [`AGENTS.md`](AGENTS.md). Änderungen kommen als Pull Request gegen `main`; der Check `CI-Ergebnis` muss grün sein.

**Veröffentlichung:** nur von Hand über Actions → „GitHub Pages (manuell)“, nur von `main` und nach erfolgreicher CI. Die Online-Fassung kann deshalb hinter `main` liegen. Ihre Version ist das Datum der Veröffentlichung.

## Tests und Qualitätssicherung
Stand 28.12.2026, Einzelheiten im Qualitätsbericht:

| Prüfung | Ergebnis |
|---|---|
| Unit-Tests (Vitest) | 4966 bestanden, darunter unabhängige Kontrollrechnungen zu allen 150 Aufgabenfamilien |
| Browser-Tests (Playwright) | Chromium, Canvas-Fallback und WebKit laufen bei jeder Codeänderung in der CI |
| Automatisierter Spieltest | 31 Minuten durch alle vier Städte: 449 Missionen, 1750 Aufgaben, kein Fehler im Spiel |
| Aufgabenvielfalt | in 121 500 erzeugten Missionen keine Rechnung doppelt (vorher in 6158) |

Automatische Tests ersetzen weder die fachliche Freigabe noch die Erprobung im Unterricht.

Teststrategie und iPad-Prüfliste: [`TESTING.md`](TESTING.md). Ergebnisse der letzten Mathematikprüfung: [Qualitätsbericht vom 28.12.2026](docs/pruefung/QUALITAETSBERICHT_2026-12-28.md).

## Weiterführende Dokumentation
| Dokument | Inhalt |
|---|---|
| [`GDD.md`](GDD.md) | Spielkonzept |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Aufbau des Codes |
| [`TESTING.md`](TESTING.md) | Teststrategie, CI, Veröffentlichung |
| [`DECISIONS.md`](DECISIONS.md) | Entscheidungen ab 15.12.2026, ältere in [`docs/archiv/`](docs/archiv) |
| [`TASKS.md`](TASKS.md) | offene Punkte |
| [`CHANGELOG.md`](CHANGELOG.md) | Änderungen ab 15.12.2026, ältere in [`docs/archiv/`](docs/archiv) |
| [`AGENTS.md`](AGENTS.md) | Arbeitsweise für Entwicklerinnen, Entwickler und KI-Agenten |

| Ordner | Inhalt |
|---|---|
| [`docs/mathe/`](docs/mathe) | Lehrplankataloge, Schreib- und Prüfregeln, Generatoren, Aufträge |
| [`docs/spiel/`](docs/spiel) | XP, Sterne, Spielstandscode, Spezialmissionen, Belohnungsspiele |
| [`docs/welten/`](docs/welten) | die vier Welten, Verkehr, Tiere, Gebäude |
| [`docs/pruefung/`](docs/pruefung) | Qualitätsbericht, Übersicht der Lehrkräfte, Prüfvorlagen, iPad-Prüfliste |
| [`docs/grafik/`](docs/grafik) | Stil, Grafik-Pipeline, Herkunft und Rechte der Bilder |
| [`docs/betrieb/`](docs/betrieb) | Release-Checkliste, Datenschutz |
| [`docs/portraets/`](docs/portraets), [`docs/termstadt/`](docs/termstadt), [`docs/achsenburg/`](docs/achsenburg), [`docs/wurzelburg/`](docs/wurzelburg), [`docs/readme/`](docs/readme) | Bilder und Stadtpläne |
| [`docs/abnahme/`](docs/abnahme), [`docs/assets/`](docs/assets), [`docs/zahlenheim/`](docs/zahlenheim) | von Skripten und Tests genutzt; nicht verschieben |

## Lizenzen und verwendete Technologien
| Technologie | Verwendung | Lizenz |
|---|---|---|
| [Phaser](https://phaser.io) 3.90 | Spiel-Engine | MIT |
| [KaTeX](https://katex.org) 0.19 | Formelsatz | MIT, Schriften SIL OFL 1.1 |
| Press Start 2P | Titelschrift | SIL OFL 1.1 |
| TypeScript, Vite, Vitest, Playwright | Entwicklung und Tests | nicht Teil des Spiels |

Die Seite „Lizenzen“ im Spiel nennt alle Lizenztexte und die Herkunft von Musik, Geräuschen und Porträts. Das Repository selbst enthält keine Lizenz für Code, Grafik und Aufgaben.
