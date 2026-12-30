# Datenschutzbewertung nach KDG (K-G, SP-0)

**Stand:** 22.12.2026 · **Status:** Bewertung durch die Entwicklung als Grundlage für den Game Director und den Datenschutzbeauftragten des Schulträgers; **keine Rechtsberatung und keine Freigabe**. Entscheidung zur Ablage des Spielstandscodes: S-E4 (`DECISIONS.md`).

## 1. Rahmen
- Einsatz an Schulen in kirchlicher Trägerschaft; maßgeblich ist das Gesetz über den Kirchlichen Datenschutz (KDG).
- Projektgrenzen (AGENTS.md, GDD 12, N21, N89): keine Anmeldung, keine Spielernamen, keine Benutzerkonten, kein Backend, kein Tracking, keine Werbung, keine Online-Ranglisten, keine Laufzeit-KI.
- Betreiber ist der Game Director privat (RT-E1). Für das Angebot selbst gilt die DSGVO, für den Einsatz im Unterricht das KDG.
- Startbildschirm und Menü verlinken eine allgemeine Datenschutzseite und die Lizenzen (`src/rechtliches`). Sie nennen auf Wunsch des Game Directors keinen Betreiber (RT-E4). Es gibt kein Impressum; Verantwortlicher, Kontakt und Betroffenenrechte (Art. 13 DSGVO) fehlen. Ob das zulässig ist, ist nicht geprüft.

## 2. Datenflüsse
| Fluss | Daten | Personenbezug | Bewertung |
|---|---|---|---|
| Abruf der Seite über GitHub Pages | IP-Adresse, Zeitpunkt, Browserkennung beim Anbieter | ja (IP-Adresse) | GitHub protokolliert laut eigener Dokumentation die IP-Adresse jedes Besuchs einer Pages-Seite aus Sicherheitsgründen, unabhängig von einer Anmeldung. Das Spiel selbst erhebt nichts. Anbieter mit Sitz in den USA (Microsoft). |
| Spiel im Browser | Spielzustand im Arbeitsspeicher | nein | Keine Übertragung an Server. |
| Tab-Sicherung (S-E3) | Spielstandscode im `sessionStorage` des Tabs | nein | Bleibt auf dem Gerät, verfällt beim Schließen des Tabs; kein Cookie, kein `localStorage`. Technisch für die vom Nutzer gewünschte Funktion erforderlich. |
| Tutorial-Merker (TU-E3, TU-E7) | laufender Schritt der Einführung bzw. „fertig“, gezeigte Ersthinweise, Abenteuerbuch erhalten, begrüßte Welten im `sessionStorage` des Tabs | nein | Wie die Tab-Sicherung: bleibt auf dem Gerät, verfällt mit dem Tab, keine Kennung. |
| Toneinstellung (TO-1) | Eigene Wahl für Musik und Geräusche (Vorgabe aus, TO-5) im `sessionStorage` des Tabs | nein | Wie die Tab-Sicherung: bleibt auf dem Gerät, verfällt mit dem Tab, keine Kennung. |
| Spielstandscode | XP, Sterne, Entdeckungen, Spezialmissionen, Medaillen der Belohnungsspiele, Aussehen der Spielfigur als Auswahlnummern (Bitfolge) | nein, solange ohne Namen | Enthält keine Kennung der Person und keine Gerätekennung. Die Figurenauswahl (FA-E1) fragt nach keinem Namen und keinem Foto; männlich/weiblich bestimmt nur die Körperform der Spielfigur und wird nicht als Angabe zur Person behandelt oder ausgewertet. |
| Ablage des Codes (S-E4) | Code, von der Schülerin oder dem Schüler selbst | nein | Notizen-App, Foto oder Heft, ohne Namen. Die Schule verarbeitet keine Lernstandsdaten. |

## 3. Risiken und Hinweise
1. **Hosting:** Die IP-Protokollierung durch GitHub ist eine Verarbeitung durch einen Drittanbieter außerhalb der EU. Für die Erprobung im Unterricht empfiehlt sich die Abstimmung mit dem Datenschutzbeauftragten des Schulträgers; Alternative wäre ein Hosting beim Schulträger oder einem Anbieter mit Auftragsverarbeitungsvertrag (nicht beauftragt).
2. **Codes mit Namen:** Sammelt eine Lehrkraft Codes mit Namen (Liste, OneNote, Teams), entstehen personenbezogene Leistungsdaten, die die Schule verarbeitet. Das ist mit S-E4 ausdrücklich nicht vorgesehen.
3. **Geteilte Geräte:** Leihgeräte (Jgst. 10) behalten die Tab-Sicherung nur bis zum Schließen des Tabs; personenbezogene Daten fallen nicht an. Zusätzlich löscht „Neu beginnen“ im Menü (NB-E1) die Tab-Sicherung und die Tutorial-Merker sofort, ohne dass der Tab geschlossen werden muss. Es entstehen dabei keine neuen Daten.
4. **Externe Inhalte:** Das Spiel lädt keine Inhalte von Drittservern (Schriften und Bilder werden mit ausgeliefert). Die Lizenzseite und die Lizenztexte gehören zum Spiel selbst (RT-1).

## 4. Hinweistext für Schulen (Entwurf zur Abnahme)
> Grand Math Auto speichert keine Namen und legt keine Konten an. Dein Fortschritt steht in einem Spielstandscode. Schreib ihn dir auf oder mach ein Foto davon, aber ohne deinen Namen. Wenn du die Seite schließt, ohne den Code zu sichern, ist der Fortschritt weg.

## 5. Quellen
- GitHub Docs, „What is GitHub Pages?“, Abschnitt „Data collection“: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages (abgerufen 16.12.2026).
- GitHub General Privacy Statement: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement.
