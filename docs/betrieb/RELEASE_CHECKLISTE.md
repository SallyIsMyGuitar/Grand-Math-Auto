# Release-Checkliste Version 1.0.0

**Stand:** 24.12.2026, Version `1.0.0-rc.1` (Vorabfassung). **Noch nicht freigegeben.** Merge, Veröffentlichung und Release löst nur der Game Director aus. Einzelheiten zu offenen Punkten stehen in `TASKS.md`.

## 1. Inhalt
- [ ] Alle Pull Requests für 1.0 gemergt, CI auf `main` grün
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
Vorabfassung veröffentlichen (Abschnitt 5, Schritt 1), dann `docs/pruefung/PRUEFLISTE_IPAD.md`:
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
1. **Vorabfassung:** nach grüner CI auf `main` den Workflow „GitHub Pages (manuell)“ starten und freigeben. Startbildschirm zeigt `1.0.0-rc.1`. Danach Abschnitt 3.
2. **Korrekturen** aus den iPad-Tests einarbeiten, bei Bedarf `1.0.0-rc.2`.
3. **Version setzen** (eigener Pull Request): `npm version 1.0.0 --no-git-tag-version`, danach `GMA_WRITE_REPORT=1 npx vitest run tests/unit/prop-report.test.ts tests/unit/geometry-report.test.ts`; in `CHANGELOG.md` die Abschnitte „Unveröffentlicht“ unter „1.0.0“ mit Datum zusammenfassen; Stand in `README.md` anpassen.
4. **Merge** nach grüner CI, dann Workflow „GitHub Pages (manuell)“ für diesen Commit.
5. **Kontrolle online:** Startbildschirm zeigt „Version 1.0.0“, jede Welt startet, ein Spielstandscode aus der Vorabfassung lässt sich laden.
6. **Tag und Release** `v1.0.0` auf demselben Commit anlegen.

**Rückweg:** Bei einem schweren Fehler den fehlerhaften Merge per Pull Request zurücknehmen und erneut veröffentlichen. Der Workflow veröffentlicht nur den aktuellen Stand von `main`.
