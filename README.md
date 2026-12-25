# Grand Math Auto

Ein gewaltfreies Open-World-Spiel für die bayerische Realschule: Städte erkunden, skurrile Lehrkräfte finden und mit Mathematik weiterkommen.

**[▶ Im Browser spielen](https://sallyismyguitar.github.io/Grand-Math-Auto/)** · ohne Anmeldung, ohne Installation · am besten auf dem iPad im Querformat, auch am Computer

| Zahlenheim | Termstadt |
|---|---|
| ![Marktplatz von Zahlenheim mit Brunnen, Marktständen und Lehrkräften](docs/readme/zahlenheim.jpg) | ![x-Platz in Termstadt mit Café, Buchladen und Brunnen](docs/readme/termstadt.jpg) |
| **Achsenburg** | **Wurzelburg** |
| ![Ursprungsplatz in Achsenburg mit Achsenstein und eingezeichneten Koordinatenachsen](docs/readme/achsenburg.jpg) | ![Kirmesplatz in Wurzelburg mit Riesenrad und Autoscooter](docs/readme/wurzelburg.jpg) |

**Inhalt:** [Spiel](#das-spiel) · [Welten](#die-vier-welten) · [Mathematik](#mathematik) · [Unterricht und Datenschutz](#unterricht-und-datenschutz) · [Steuerung](#steuerung) · [Prüfstand](#prüfstand) · [Entwicklung](#entwicklung) · [Dokumentation](#dokumentation)

## Das Spiel
Du läufst oder fährst durch eine fiktive Stadt, triffst Lehrkräfte mit eigenem Spezialgebiet und löst ihre Aufträge. Was du findest und schaffst, steht im **Abenteuerbuch**.

- **Aufträge:** 3, 5 oder 10 Aufgaben in drei Stufen. Jede Stufe bringt einen Stern, der Stern schaltet die nächste Stufe frei.
- **Spezialmissionen und Geschichten:** Nach dem ersten Stern führt jede Lehrkraft durch Stadt und Gebäude, mit Navi, Rätseln und einem eigenen Finale. Manche erzählen danach noch eine weitere Geschichte.
- **Lebendige Städte:** Verkehr mit Ampeln, Fußgänger, Tiere, Märkte, betretbare Gebäude, versteckte Orte und kleine Begebenheiten am Wegrand.
- **Fahrzeuge:** Autos, Fahrräder und Traktoren stehen frei bereit, ab Termstadt auch Motorroller, ab Achsenburg Cabrio und Quad, in Wurzelburg Geländewagen und Wohnmobil. Zusammenstöße bleiben harmlos.
- **Fortschritt:** XP, zehn Ränge, ein Meisterabzeichen je Welt. In Zahlenheim werden mit XP Zeitfahren und ein Geschicklichkeitsparcours freigeschaltet.
- **Eigene Figur:** Aussehen und Kleidung lassen sich im Ankleidezimmer wählen, einige Teile werden durch Fortschritt freigespielt.
- **Musik und Geräusche:** Jede Stadt hat ihr eigenes Musikstück. Beides ist anfangs aus und lässt sich auf dem Startbildschirm und im Menü getrennt einschalten.

## Die vier Welten
Alle Welten sind von Anfang an offen. Das Grundwissen wächst von Stadt zu Stadt.

| Welt | Stadt | Zielgruppe | Grundwissen aus | Lehrkräfte | Betretbare Räume | Orte zum Entdecken |
|---|---|---|---|---:|---:|---:|
| 1 | **Zahlenheim**, bayerische Kleinstadt | Jgst. 7 | Jgst. 5 und 6 | 8 | 55 | 12 |
| 2 | **Termstadt**, Stadt am Fluss | Jgst. 8 | Jgst. 5 bis 7 | 12 | 53 | 16 |
| 3 | **Achsenburg**, gebaut wie ein Koordinatensystem | Jgst. 9 | Jgst. 5 bis 8 | 16 | 62 | 22 |
| 4 | **Wurzelburg**, Waldstadt mit Burg und See | Jgst. 10 | Jgst. 5 bis 9 | 20 | 67 | 27 |

Viele Lehrkräfte kehren in den nächsten Welten zurück. Insgesamt gibt es 20 verschiedene. Einige Räume öffnen sich erst, wenn ihr Ort entdeckt ist.

## Mathematik
![Aufgabe zum Flächeninhalt eines Dreiecks mit Skizze, Eingabefeld und Bildschirmtastatur](docs/readme/aufgabe.jpg)

- **Grundlage:** gemeinsame Grundwissensinhalte der Wahlpflichtfächergruppen I und II/III nach LehrplanPLUS Realschule, mit einzelnen Ergänzungen und bewussten Ausschlüssen ([Katalog](docs/mathe/CURRICULUM.md)).
- **Umfang:** 150 Aufgabenfamilien (Jgst. 5: 38, 6: 43, 7: 27, 8: 19, 9: 23). Die Aufgaben entstehen bei jedem Auftrag neu.
- **Hilfen:** zwei gestufte Hinweise, danach die Musterlösung.
- **Fehler sind erlaubt:** kein Zeitlimit bei Aufgaben, keine Minuspunkte. Für einen Stern müssen 2 von 3, 4 von 5 oder 8 von 10 Aufgaben geschafft sein, Hinweise sind erlaubt ([Regeln](docs/spiel/SPIELSYSTEM.md)).

## Unterricht und Datenschutz
- **Keine Konten, keine Namen, kein Tracking, keine Werbung, keine KI im laufenden Spiel.** Das Spiel hat keinen eigenen Server.
- **Spielstand:** Der Fortschritt steckt in einem Code, den die Schülerinnen und Schüler im Menü kopieren oder abschreiben, bitte **ohne Namen**. Ohne Code ist der Stand weg, sobald der Tab geschlossen wird.
- **Hosting:** GitHub Pages protokolliert IP-Adressen beim Abruf der Seite. Die Freigabe für den Schuleinsatz nach KDG und die Prüfung des fehlenden Impressums stehen noch aus ([Datenschutzbewertung](docs/betrieb/DATENSCHUTZ.md)).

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

`?touch=1` an der Adresse erzwingt die Touch-Bedienung, `?touch=0` blendet sie aus. `?stil=pixel` zeigt die ältere Pixel-Grafik.

## Prüfstand
Das Spiel ist in allen vier Welten spielbar, für den **regulären Schuleinsatz aber noch nicht freigegeben**. Maßgeblich sind die Entscheidungen in [`DECISIONS.md`](DECISIONS.md) (Kürzel in Klammern).

| Bereich | Stand |
|---|---|
| Aufgabenfamilien | alle 150 fachlich abgenommen: 97 (FF-F4), 32 (GK-F1), 8 (LA-F1), 13 (BU-F1); spätere Änderungen mit CR-F1, NG-F1 und BU-F1 |
| Kompetenzen der Fachkataloge | alle 108 der Jgst. 5 und 6 (M-F4, GK-F1, LA-F1), alle 115 der Jgst. 7 bis 9 (LA-F1) |
| Aufträge, Spezialmissionen, Geschichten | in allen vier Welten abgenommen (u. a. LA-F1, NG-F1, GE-F2) |
| Gestaltung | Räume, Orte und Begrüßungen der Welten 2 bis 4 teilweise offen |
| Technik | automatische Tests bei jeder Codeänderung; Durchlauf bis zum Meisterabzeichen nur simuliert geprüft (MB-1); unabhängige Nachprüfung der Review-Korrekturen offen |
| iPad | Test am 24.12.2026 bestanden (IP-F1), ohne Protokoll; Musik und Geräusche dort noch zu prüfen |
| Schuleinsatz | Erprobung mit Klassen, KDG-Freigabe, Impressum und Namensprüfung offen |

Alle offenen Punkte: [`TASKS.md`](TASKS.md) und [Release-Checkliste](docs/betrieb/RELEASE_CHECKLISTE.md).

## Entwicklung
TypeScript, Phaser, Vite, KaTeX und SVG; Tests mit Vitest und Playwright. Benötigt Node.js ab 22.12 (`.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:5173
```

Auf dem iPad im selben WLAN testen: `npm run dev -- --host`, dann die angezeigte Netzwerkadresse in Safari öffnen.

| Befehl | Zweck |
|---|---|
| `npm run check` | Typprüfung, Unit-Tests und regulärer Build |
| `npm run typecheck` / `npm test` | nur Typprüfung / nur Unit-Tests |
| `npm run build` | regulärer Build nach `dist/`; nur dieser wird veröffentlicht |
| `npm run preview` | regulären Build lokal ausliefern |
| `npm run build:e2e` | Testbuild mit Testschnittstelle nach `dist-e2e/`; nie veröffentlichen |
| `npm run test:e2e` | alle Browser-Tests; einzeln mit `test:e2e:chromium`, `test:e2e:canvas`, `test:e2e:webkit` |

Browser für die Tests installieren: `npx playwright install chromium`. Ein vorhandenes Chromium lässt sich mit `GMA_CHROMIUM_PATH=/Pfad/zu/chrome` nutzen, WebKit läuft nur mit `GMA_WEBKIT=1`. Einzelheiten: [`TESTING.md`](TESTING.md).

**Mitarbeit:** Die Arbeitsweise steht in [`AGENTS.md`](AGENTS.md). Änderungen kommen als Pull Request gegen `main`; der Check `CI-Ergebnis` muss grün sein. Reine Textänderungen an der Dokumentation überspringen die technischen Prüfungen.

**Veröffentlichung:** nur von Hand über Actions → „GitHub Pages (manuell)“, nur von `main` und nur nach erfolgreicher CI für denselben Commit. Die Online-Fassung kann deshalb hinter `main` liegen. Die Version ist das Datum der Veröffentlichung (`2026.12.25`, am selben Tag danach `2026.12.25-a`, `-b`, …) und entsteht im Workflow. Nötige Repository-Einstellungen: [`TESTING.md`](TESTING.md), Abschnitt „Pages und Deployment-Einstellungen“.

## Dokumentation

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
| [`docs/welten/`](docs/welten) | die vier Welten, Verkehr, Tiere, Kulissen, Gebäude |
| [`docs/spiel/`](docs/spiel) | XP, Sterne, Spielstandscode, Spezialmissionen, Belohnungsspiele, Anforderungen |
| [`docs/grafik/`](docs/grafik) | Stil, Grafik-Pipeline, Herkunft und Rechte der Bilder |
| [`docs/pruefung/`](docs/pruefung) | iPad-Prüfliste und Prüfvorlagen |
| [`docs/betrieb/`](docs/betrieb) | Release-Checkliste, Datenschutz |
| [`docs/portraets/`](docs/portraets), [`docs/termstadt/`](docs/termstadt), [`docs/achsenburg/`](docs/achsenburg), [`docs/wurzelburg/`](docs/wurzelburg), [`docs/readme/`](docs/readme) | Bilder und Stadtpläne |
| [`docs/abnahme/`](docs/abnahme), [`docs/assets/`](docs/assets), [`docs/zahlenheim/`](docs/zahlenheim) | von Skripten und Tests genutzt; nicht verschieben |

## Lizenzen
Verwendete Bibliotheken und die Herkunft von Musik, Geräuschen und Porträts nennt die Seite „Lizenzen“ im Spiel. Das Repository selbst enthält keine Lizenz für Code, Grafik und Aufgaben.
