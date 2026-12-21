# Prüfvorlage Tutorial am Spielanfang (TU-E1 bis TU-E4)

Stand: 20.12.2026 · Status: **zur Abnahme durch den Game Director** (Texte, Reihenfolge, Ersthinweise). Quelle der Texte: `src/tutorial/texte.ts`. Screenshots: Projektordner `tutorial/`.

Rahmen: Zahlenheim, neues Spiel ohne Spielstandscode; jederzeit „Tutorial überspringen“, „Ausblenden“; im Menü „Tutorial ansehen“. Kopfzeile jeder Sprechblase: „Tutorial · Schritt n von 7“.

## Schritte

### 1 – Laufen
- **iPad:** Willkommen in Zahlenheim! Leg den Daumen auf den Joystick links unten und schieb ihn in eine Richtung, um zu laufen.
- **Rechner:** Willkommen in Zahlenheim! Lauf mit W, A, S, D oder mit den Pfeiltasten.
- **Weiter, wenn:** etwa drei Figurenbreiten gelaufen
- **Hervorgehoben:** joystick

### 2 – Lehrkraft finden
- **iPad:** Der orange Pfeil an deiner Figur führt dich zu Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil über dem Kopf. Stell dich neben sie und tippe auf „Sprechen“.
- **Rechner:** Der orange Pfeil an deiner Figur führt dich zu Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil über dem Kopf. Stell dich neben sie und drück E zum Sprechen.
- **Weiter, wenn:** Gespräch mit einer Lehrkraft geöffnet
- **Hervorgehoben:** action1

### 3 – Auftrag annehmen
- **iPad:** Lehrkräfte haben Aufträge für dich. Wähle für den Anfang den Kurzauftrag mit 3 Aufgaben und tippe auf „Annehmen“.
- **Rechner:** Lehrkräfte haben Aufträge für dich. Wähle für den Anfang den Kurzauftrag mit 3 Aufgaben und klick auf „Annehmen“.
- **Weiter, wenn:** Auftrag angenommen (Dialog ohne Annahme geschlossen → zurück)
- **Hervorgehoben:** dialog-size-3, dialog-accept

### 4 – Aufgabe lösen (im Aufgabenfenster)
- **iPad:** Tippe deine Lösung ins Tastenfeld. Für einen Bruch: Bruchtaste, Zähler, mit ▼ in den Nenner, dann „=“. Stimmt es nicht, darfst du es noch einmal versuchen oder dir Hilfe holen.
- **Rechner:** Tippe deine Lösung ein, einen Bruch zum Beispiel als 3/4. Mit Enter prüfst du. Stimmt es nicht, darfst du es noch einmal versuchen oder dir Hilfe holen.
- **Weiter, wenn:** alle Aufgaben bearbeitet (Abbruch → zurück zu 2)

### 5 – Belohnung (Ergebnisübersicht)
- **iPad:** Geschafft! Für jeden Auftrag bekommst du XP. Mit genug XP steigst du im Rang auf, und ein Stern schaltet die nächste Stufe frei. Tippe auf „Weiterspielen“.
- **Rechner:** Geschafft! Für jeden Auftrag bekommst du XP. Mit genug XP steigst du im Rang auf, und ein Stern schaltet die nächste Stufe frei. Klick auf „Weiterspielen“.
- **Weiter, wenn:** „Weiterspielen“

### 6 – Abenteuerbuch öffnen
- **iPad:** Jetzt schauen wir ins Abenteuerbuch. Tippe oben rechts auf das Buch.
- **Rechner:** Jetzt schauen wir ins Abenteuerbuch. Drück B oder klick oben rechts auf das Buch.
- **Weiter, wenn:** Buch offen
- **Hervorgehoben:** buch-button

### 6 – Abenteuerbuch ansehen
- **iPad:** Hier findest du deinen Rang, alle Lehrkräfte und die Karte von Zahlenheim. Schließ das Buch, wenn du fertig bist.
- **Rechner:** Hier findest du deinen Rang, alle Lehrkräfte und die Karte von Zahlenheim. Schließ das Buch (B oder Esc), wenn du fertig bist. Mit M kommst du jederzeit direkt zur Karte.
- **Weiter, wenn:** Buch geschlossen

### 7 – Menü öffnen
- **iPad:** Ganz wichtig: Dein Fortschritt bleibt nur mit deinem Spielstandscode erhalten. Tippe oben rechts auf das Menü.
- **Rechner:** Ganz wichtig: Dein Fortschritt bleibt nur mit deinem Spielstandscode erhalten. Drück Esc oder klick oben rechts auf das Menü.
- **Weiter, wenn:** Menü offen
- **Hervorgehoben:** menu-button

### 7 – Spielstand sichern
- **iPad:** Tippe auf „Spielstand sichern“.
- **Rechner:** Klick auf „Spielstand sichern“.
- **Weiter, wenn:** Code angezeigt (Menü geschlossen → zurück)
- **Hervorgehoben:** menu-save

### 7 – Code ablegen (mit „Fertig“)
- **iPad:** Das ist dein Code. Kopier ihn oder schreib ihn ab, aber ohne deinen Namen. Beim nächsten Mal lädst du ihn auf dem Startbildschirm. Viel Spaß in Zahlenheim!
- **Rechner:** Das ist dein Code. Kopier ihn oder schreib ihn ab, aber ohne deinen Namen. Beim nächsten Mal lädst du ihn auf dem Startbildschirm. Viel Spaß in Zahlenheim!
- **Weiter, wenn:** „Fertig“ oder Menü geschlossen
- **Hervorgehoben:** save-copy

## Ersthinweise (einmalig, nur in einem neuen Spiel)

### Erstes Fahrzeug in Reichweite
- **Titel:** Ein Fahrzeug!
- **iPad:** Tippe auf „Einsteigen“. Gas, Bremse und Aussteigen findest du dann rechts unten.
- **Rechner:** E: Einsteigen und Aussteigen · W: Gas · S oder Leertaste: Bremsen · A/D: Lenken

### Erster Innenraum
- **Titel:** Du bist drinnen!
- **iPad:** Hier warten oft Aufgaben. Zum Hinausgehen läufst du wieder durch die Tür.
- **Rechner:** Hier warten oft Aufgaben. Zum Hinausgehen läufst du wieder durch die Tür.

## Beim Überspringen
- Einblendung „Tutorial übersprungen“, Zusatz „Du findest es jederzeit im Menü.“

## Abnahme
- [ ] Texte passen für Jgst. 5/6
- [ ] Reihenfolge und Umfang passen
- [ ] Ersthinweise passen
- [ ] Auf einem echten iPad durchgespielt
