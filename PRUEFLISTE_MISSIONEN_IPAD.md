# Prüfliste: Mathematikauftrag Frau Bruchmann auf dem iPad (MA-5)

**Stand:** 15.12.2026 · **Gilt für:** MA-1 bis MA-4 (Rezept `frau-bruchmann-s1`, Größen 3/5/10, Ergebnis mit XP und Stern). Die automatischen Tests (Chromium, WebKit-Emulation) ersetzen diese Prüfung nicht (`TESTING.md`). Durchführung gemeinsam mit der offenen Grafik-Abnahme.

**Gerät:** echtes iPad im Querformat, Safari, aktuelles iPadOS, ohne externe Tastatur (zusätzlich ein Durchgang mit Tastatur, falls vorhanden). Zu notieren: iPad-Modell, iPadOS-Version, Datum, geprüfte Version (Commit bzw. Pages-Lauf).

## A. Fachliche Abnahme (vorab, am Rechner oder ausgedruckt)
- [ ] Prüfvorlage erzeugen: `node scripts/pruefvorlage.mjs <neuer-ordner> --pdf` und je Aufgabe „freigegeben“ oder Befund eintragen (30 Aufgaben, alle Varianten).
- [ ] Kürzungshinweise ohne „ggT“ (Q16) fachlich passend für Jgst. 6.
- [ ] Dialogtexte freigegeben: Beschreibung und die drei Größenbezeichnungen.
- [ ] Befunde als Issue oder Eintrag in `REQUIREMENTS.md` festgehalten; Rezept erst danach als fachlich freigegeben markieren.

## B. Angebot im Dialog
- [ ] Bäckerei aufsuchen, „Sprechen“ antippen: Dialog „Frau Bruchmann“ mit „Bruchrechnung – Stufe 1“ und Beschreibung.
- [ ] Drei Größen sichtbar, „Standardauftrag · 5 Aufgaben“ vorausgewählt; Auswahl ohne Farbe erkennbar (●/○, Rahmen).
- [ ] Jede Größe lässt sich mit einem Finger sicher treffen (kein Fehlantippen der Nachbarschaltfläche).
- [ ] Nach „Schließen“ und erneutem Öffnen ist wieder „Standard“ gewählt.
- [ ] Die anderen sieben Lehrkräfte zeigen nur ihre Begrüßung, kein Angebot und kein „Annehmen“.
- [ ] Menü: Text „Mathematikaufträge gibt es bei den Lehrkräften.“

## C. Ablauf je Größe
Für 3, 5 und 10 Aufgaben jeweils:
- [ ] „Annehmen“ öffnet die Aufgaben; Fortschrittsanzeige zeigt die gewählte Anzahl; Welt steht still.
- [ ] Bildschirmtastatur des Spiels (nicht die iPadOS-Tastatur) für Brüche (BR-E1): ganze Zahl ohne Bruchtaste (0, 1), Bruchtaste legt Zähler/Nenner an, (−) setzt das Minus vor den Bruch, ▲▼ wechselt das Feld, DEL löst einen leeren Nenner auf, AC leert; Tastenfeld im Rechneraufbau (BR-E2): Steuerkreuz wechselt Zähler/Nenner, „=“ prüft, ausgegraute Tasten reagieren nicht.
- [ ] Bei 10 Aufgaben passt die Fortschrittsanzeige in die Kopfzeile, nichts wird abgeschnitten.

## D. Ergebnisübersicht (MA-3)
- [ ] Kurzauftrag alle richtig im ersten Versuch: „Richtig im ersten Versuch: 3 von 3“, „Erhaltene XP: 30“, „★ Stern erreicht!“.
- [ ] Standardauftrag mit zwei Musterlösungen: kein Stern, Hinweistext „Für den Stern zählen 3 von 5 Aufgaben, du brauchst 4. …“ (SR-E1).
- [ ] Ergebnisblock und Statistik ohne Scrollen lesbar oder sauber scrollbar; „Weiterspielen“ erreichbar.

## E. Abbruch, Rückkehr, Wiederholung
- [ ] Abbruch mit Rückfrage; „Weiter bearbeiten“ erhält Eingabe und Hilfestufe; Bestätigen führt in die Welt ohne Auswertung.
- [ ] Nach „Weiterspielen“ bzw. Abbruch: Spielfigur an derselben Stelle, Joystick und Aktionsknöpfe reagieren sofort, nichts „klebt“.
- [ ] Auftrag mehrmals hintereinander annehmbar, jeweils neue Aufgaben.

## F. System und Robustheit
- [ ] App-Wechsel bzw. Sperren während eines Auftrags: nach Rückkehr derselbe Stand, keine doppelte Eingabe.
- [ ] Doppeltipp und Pinch lösen keinen Seitenzoom aus (Issue #35).
- [ ] Hoch- und Querformat wechseln während des Dialogs und während der Aufgaben: Bedienelemente bleiben erreichbar (Hochformat B-02 offen, nur Funktion prüfen).
- [ ] Keine spürbaren Ruckler beim Öffnen und Schließen des Aufgabenfensters.

## Ergebnis
| Bereich | Ergebnis | Befund |
|---|---|---|
| A Fachliche Abnahme | | |
| B Angebot im Dialog | | |
| C Ablauf je Größe | | |
| D Ergebnisübersicht | | |
| E Abbruch, Rückkehr, Wiederholung | | |
| F System und Robustheit | | |
