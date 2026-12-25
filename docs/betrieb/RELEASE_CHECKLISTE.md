# Release-Checkliste für den regulären Schuleinsatz

**Stand:** 25.12.2026. **Noch nicht freigegeben.** Versionen heißen nach dem Datum der Veröffentlichung (VB-1, Abschnitt 5); eine Version „1.0.0“ gibt es nicht mehr. Merge, Veröffentlichung und Release löst nur der Game Director aus. Einzelheiten zu offenen Punkten stehen in `TASKS.md`.

## 1. Inhalt
- [ ] Alle vorgesehenen Pull Requests gemergt, CI auf `main` grün
- [x] Aufgaben, Kompetenzen, Aufträge und Spezialmissionen aller vier Welten abgenommen (LA-F1, OA-F1)
- [ ] Räume, Orte, Karten und Begrüßungen der Welten 2 bis 4 abgenommen (`TASKS.md`)
- [x] Porträts der zwölf Lehrkräfte der Welten 2 bis 4 freigegeben (PP-F1)
- [x] Sternregel entschieden (SR-E1, SR-F1)

## 2. Technik
- [x] Leistung und Speicher in der ausgelieferten Darstellung gemessen (ST-1)
- [x] Hinweis bei stehengebliebenem Spiel (ST-2) und bei gestörter Tab-Sicherung (ST-3)
- [ ] Korrekturen des Codex-Reviews durch eine unabhängige Stelle nachgeprüft (bisher nur durch eine zweite Claude-Sitzung, ST-6)
- [ ] `npm audit` ohne offene Befunde im letzten CI-Lauf

## 3. Echtes iPad (Game Director)
Aktuellen Stand veröffentlichen (Abschnitt 5), dann `docs/pruefung/PRUEFLISTE_IPAD.md`:
- [x] Teil A: Speichern und Wiederherstellen
- [x] Teil B: 45 Minuten durch alle vier Welten
- [x] Teil C: Bedienung und Lesbarkeit

Grundlage ist die pauschale Rückmeldung des Game Directors vom 24.12.2026 („iPad Tests waren gut“, IP-F1). Ein ausgefülltes Protokoll mit Gerät, iPadOS-Version und Messwerten liegt nicht vor.

## 4. Datenschutz und Recht
Offener Stand, keine rechtliche Bewertung:
- [ ] **Impressum und Verantwortliche:** Es gibt kein Impressum, und die Datenschutzseite nennt auf Wunsch keine persönlichen Angaben (RT-E4). Ob das Angebot so betrieben werden darf, ist rechtlich nicht geprüft. Alternative: Betrieb durch Schule oder Schulträger.
- [ ] **KDG:** Freigabe des Schuleinsatzes durch die Datenschutzbeauftragte oder den Datenschutzbeauftragten des Schulträgers (`docs/betrieb/DATENSCHUTZ.md`)
- [ ] **Hosting:** GitHub Pages protokolliert IP-Adressen und liegt außerhalb der EU; Entscheidung über den Anbieter
- [ ] **Name:** „Grand Math Auto“ bleibt (RT-E2); rechtliche Namensprüfung steht aus
- [ ] **Bilder und Logo:** Rechteinventar vollständig (`docs/grafik/ASSET_PRODUCTION.md`)

## 5. Veröffentlichen
1. **Merge** nach grüner CI, dann CI auf `main` abwarten.
2. **Workflow „GitHub Pages (manuell)“** starten und freigeben. Die Version entsteht dabei von selbst, im Code ist nichts zu ändern.
3. **Kontrolle online:** Startbildschirm zeigt die Version aus der Zusammenfassung des Laufs, jede Welt startet, ein Spielstandscode aus der vorherigen Version lässt sich laden.

**Version (VB-1):** Die erste Veröffentlichung eines Tages heißt `2026.12.25`, die zweite `2026.12.25-a`, die dritte `2026.12.25-b` und so weiter. Es zählt der Tag, an dem der Lauf startet (deutsche Zeit), auch wenn die Freigabe erst später folgt. Abgebrochene, fehlgeschlagene und nicht freigegebene Läufe verbrauchen keinen Buchstaben. Lokale Builds und Testbuilds zeigen „Entwicklung“.

**Rückweg:** Bei einem schweren Fehler den fehlerhaften Merge per Pull Request zurücknehmen und erneut veröffentlichen. Der Workflow veröffentlicht nur den aktuellen Stand von `main`.
