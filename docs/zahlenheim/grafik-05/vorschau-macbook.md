# GRAFIK-05 – Lokale Vorschau auf dem MacBook und Abruf vom iPad (GR-25, AP-E07)

Der Vertikalschnitt wird **nicht öffentlich** bereitgestellt. Die Geräteabnahme läuft über einen lokalen Vite-Server auf dem MacBook im selben WLAN wie das Schüler-iPad.

## Einmalig
1. Node.js 22 oder neuer installieren (z. B. Installer von nodejs.org oder `brew install node`).
2. Terminal öffnen, Repository holen und Branch auschecken:
   ```bash
   git clone https://github.com/SallyIsMyGuitar/Grand-Math-Auto.git
   cd Grand-Math-Auto
   git checkout claude/grafik-05-integration
   npm ci
   ```

## Bei jeder Abnahme
1. Aktuellen Stand holen und bauen:
   ```bash
   git pull
   npm ci
   npm run build
   npm run preview
   ```
   `npm run preview` startet mit `--host`; die Ausgabe nennt zwei Adressen, z. B. `Local: http://localhost:4173/` und `Network: http://192.168.178.23:4173/`.
2. Am MacBook im Browser `http://localhost:4173/` öffnen: Zahlenheim startet am westlichen Marktplatz.
3. Am iPad (gleiches WLAN) in Safari die **Network**-Adresse eingeben. Für die Messung im Querformat halten.
4. Beenden mit `Ctrl + C` im Terminal.

## Hinweise und Fehlerquellen
- **iPad erreicht den Server nicht:** macOS-Firewall fragt beim ersten Start, ob „node“ eingehende Verbindungen annehmen darf → „Erlauben“. Andernfalls Systemeinstellungen → Netzwerk → Firewall → Optionen.
- **Schul-WLAN mit Client-Isolation:** Geräte sehen sich gegenseitig nicht. Dann einen persönlichen Hotspot oder ein separates WLAN ohne Isolation verwenden.
- **Verwaltetes iPad (Jamf):** Ist Safari eingeschränkt oder sind nur freigegebene Domains erlaubt, kann die lokale IP-Adresse blockiert sein. Dann das Profil des Testgeräts prüfen (Systembetreuung).
- **Port belegt:** `npm run preview -- --port 4180` und die neue Adresse verwenden.
- Der Stand enthält keine Spielerdaten, kein Tracking und keine externen Abrufe; die Assets werden vom MacBook ausgeliefert.
- Keine Veröffentlichung: nicht über GitHub Pages oder andere öffentliche Dienste bereitstellen (AP-E07).

## Checkliste vor dem Start
- [ ] Branch `claude/grafik-05-integration`, `git pull` ausgeführt
- [ ] `npm run build` ohne Fehler
- [ ] MacBook und iPad im selben WLAN, Firewall-Freigabe erteilt
- [ ] iPad-Modell und iPadOS-Version notiert (Prüfliste)
