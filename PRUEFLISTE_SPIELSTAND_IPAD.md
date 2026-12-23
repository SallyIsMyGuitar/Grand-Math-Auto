# Prüfliste: Spielstand und Belastung auf dem iPad (SV-5)

**Stand:** 23.12.2026 · **Status: noch nicht durchgeführt.** Die automatischen Tests (Chromium, WebKit-Emulation, Dauertest) ersetzen diese Prüfung nicht.

**Automatischer Dauertest (23.12.2026, ausgelieferte Darstellung, Chromium auf einem Rechner ohne Grafikkarte):** 45 Minuten in einem Tab, 42 Runden durch alle vier Welten. Kein Fehler, kein Neuladen, kein Verlust; JS-Speicher 27 → 33,1 MB, Texturen gleichbleibend 164 (berechnet 105,2 MB). Bildrate, Akku und Speichergrenze eines iPads misst er nicht.

**Früherer Dauertest (22.12.2026, Chromium auf einem Rechner ohne Grafikkarte):** 30 Minuten in einem Tab, 23 Runden durch alle vier Welten, 92 Aufträge gelöst, 92-mal Code kopiert. Kein Fehler, kein Neuladen, kein Verlust; JS-Speicher 27 → 31 MB, Texturen gleichbleibend 93. Dieser Lauf nutzte den Pixel-Stil, nicht die ausgelieferte Darstellung.

**Gerät:** ein schulübliches iPad, wie es die Schülerinnen und Schüler nutzen, im Querformat, Safari, ohne Tastatur. Keine Namen notieren.

| Angabe | Eintrag |
|---|---|
| iPad-Modell und Baujahr | |
| iPadOS-Version | |
| Datum, Uhrzeit | |
| Version (steht unten auf dem Startbildschirm und im Menü) | |

## Teil A: Speichern und Wiederherstellen (etwa 15 Minuten)

Vorbereitung: Spiel in Safari öffnen, Welt 1 beginnen, einen Kurzauftrag lösen. XP und Sterne notieren: ______

| Nr. | Schritt | Erwartet | ja / nein |
|---|---|---|---|
| A1 | Menü → „Spielstand sichern“, Code nur ansehen, „Weiterspielen“, Menü wieder öffnen | „Du hast neuen Fortschritt, der noch nicht gesichert ist.“ steht weiterhin da | |
| A2 | „Spielstand sichern“ → „Code kopieren“ | „Kopiert. …“, der gelbe Hinweis verschwindet | |
| A3 | Code in die Notizen-App einfügen | Code ist vollständig und stimmt mit der Anzeige überein | |
| A4 | Weiteren Ort entdecken, Menü öffnen | Der Hinweis auf ungesicherten Fortschritt ist wieder da | |
| A5 | „Spielstand sichern“ → „Ich habe den Code notiert“ | „Gesichert. …“, der Hinweis verschwindet | |
| A6 | Seite in Safari neu laden, Welt 1 wählen | XP und Sterne unverändert | |
| A7 | Zu einer anderen App wechseln, iPad 5 Minuten sperren, zurückkehren | Spiel läuft weiter oder lädt neu, Fortschritt unverändert | |
| A8 | Code sichern, Tab schließen, Spiel in neuem Tab öffnen, „Spielstand laden“, Code aus den Notizen einfügen | „Spielstand geladen: …“ mit richtigen XP und Sternen | |
| A8a | iPad ganz ausschalten und neu starten, Spiel in neuem Tab öffnen, denselben Code laden | wie A8 | |
| A9 | Neuer Tab: Code von Hand eintippen, dabei ein Zeichen falsch | Fehlermeldung, nichts wird übernommen | |
| A10 | Mit ungesichertem Fortschritt den Tab schließen und neu öffnen | Fortschritt ist weg (so vorgesehen). Notieren, ob Safari vorher nachfragt: ______ | |

## Teil B: Belastungstest (45 Minuten, eine Schulstunde)

Vorbereitung: iPad auf mindestens 50 % geladen, vom Ladegerät getrennt, übliche Apps im Hintergrund offen lassen. Spielstand vorher sichern. Alles in **einem** Tab spielen, ohne neu zu laden.

| Minute | Tätigkeit | Ruckler (keine / einzelne / ständig) | Neu geladen oder abgestürzt? | Akku in % |
|---|---|---|---|---|
| 0 | Start in Welt 1 | | | |
| 0–10 | Zahlenheim: mit dem Auto durch alle Viertel, zwei Gebäude, ein Auftrag | | | |
| 10–20 | Über „Zur Weltenauswahl“ nach Termstadt: Rundfahrt, ein Auftrag, Code kopieren | | | |
| 20–30 | Achsenburg: Rundfahrt, ein Auftrag, einmal App-Wechsel | | | |
| 30–40 | Wurzelburg (größte Karte): Rundfahrt, ein Auftrag, Code kopieren | | | |
| 40–45 | Zurück nach Zahlenheim, freies Fahren | | | |

- [ ] Kein Absturz, kein Neuladen von selbst („Diese Webseite wurde neu geladen, da ein Problem aufgetreten ist“)
- [ ] Steuerung am Ende so flüssig wie am Anfang
- [ ] Der Hinweis „Das Spiel ist stehen geblieben“ ist nie erschienen (sonst Welt und Minute notieren)
- [ ] iPad höchstens handwarm
- [ ] XP und Sterne am Ende vollständig; der zuletzt kopierte Code lässt sich in einem neuen Tab laden

**Bestanden**, wenn alle fünf Punkte erfüllt sind. Lädt die Seite von selbst neu: Welt, Minute und letzte Tätigkeit notieren und prüfen, ob der Fortschritt danach noch da ist.

## Ergebnis
| Teil | Ergebnis | Befund |
|---|---|---|
| A Speichern und Wiederherstellen | | |
| B Belastungstest | | |
