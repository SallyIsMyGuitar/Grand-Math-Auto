# Vorbereitung GRAFIK-06 und GRAFIK-07 (Entwurf, nicht beauftragt)

> **Hinweis zur Nummerierung (13.12.2026):** Der Game Director hat die Nummer **GRAFIK-06 für den Startbildschirm mit Weltenauswahl** vergeben (`ASSET_PRODUCTION.md` Abschnitt 15, GR-47). Die beiden folgenden Vorschläge („Erweiterung über den Vertikalschnitt hinaus“ und „Rollout und Bereinigung“) behalten bis zu einer Festlegung durch den Game Director ihre bisherigen Überschriften; ihre endgültige Nummer ist offen.

Beide Pakete sind **nicht begonnen** und brauchen einen gesonderten Auftrag des Game Directors. Die Roadmap bleibt pausiert (D25). Voraussetzung ist jeweils die physische iPad-Abnahme von GRAFIK-05 (`pruefliste-ipad.md`) mit den Entscheidungen E1/E2, T-V32 und T-L4/8.

## GRAFIK-06 – Erweiterung über den Vertikalschnitt hinaus (Vorschlag)
**Ziel:** Altstadt um den Marktplatz vollständig in Pixel-Art, damit der Stilbruch an den Rändern des Vertikalschnitts entfällt.
- **Generische Ableitung aus dem RenderModel statt fester Komposition:** Boden (`plaza`, `road`, `sidewalk`, Grünflächen) und Dächer (`building` mit Gebäudetyp) werden kachelweise aus den semantischen Flächen abgeleitet; Sonderbauten (Kirche, Rathaus) bleiben individuelle Assets. Die feste Inventarliste aus `scripts/assets/serie/komposition.mjs` wird dadurch ersetzt.
- **Einbacken in die bestehenden Chunk-Texturen** (AP-E05) über dieselbe Overlay-Schnittstelle (`ChunkOverlay`); statt eines Gesamtbilds je Region werden Kacheln beim Backen gezeichnet (Speicher konstant, keine Tilemap).
- **Assets:** Kirche, Pfarrhaus-Umfeld, Bäume und Hecken, Straßenkreuzungen mit Bordsteinen, Zebrastreifen-Markierung (nur Grafik, keine Verkehrsmechanik), weitere Dachfarbvarianten je Viertel (Palette v2, Viertelvarianten laut `ASSET_PRODUCTION.md`).
- **Lehrkräfte:** übrige sechs Weltfiguren (16 × 24, 4 Ruhebilder) und Porträts aus ChatGPT-Quellen (je ein Prompt wie B-02).
- **Abnahme:** Prüfliste 4.5, Referenzkomposition je Viertel, Messung auf dem Schüler-iPad.

## GRAFIK-07 – Rollout und Bereinigung (Vorschlag)
- Ganze Spielwelt in Pixel-Art; Vektorgrafik der Spielwelt entfällt (G8, Z50: Vektorgrafik ist nicht der Endstil).
- Bereinigung: alte Muster (`src/scenes/chunks/patterns.ts`) und Vektorfiguren nur entfernen, wenn keine Testfixture sie braucht (Diedorf bleibt technische Fixture).
- Veröffentlichung erst nach gestalterischer Gesamtfreigabe; vorher Lizenzprüfung der ausgelieferten Schrift (OFL-Hinweis im Menü ist umgesetzt, Lizenztext liegt im Repository) und Assetregister vollständig.
- Atlas-Budget prüfen (Ziel laut `ASSET_PRODUCTION.md`: Weltatlas ≤ 1024 × 1024, Download ≤ 500 KB).

## Offene Entscheidungen für beide Pakete
1. E1 oder E2 (nach Messung).
2. Reihenfolge der Viertel nach der Altstadt.
3. Modell- und Werkzeugzuordnung (AGENTS.md, Modellauswahl).
4. Ob GRAFIK-05 vor GRAFIK-06 in `main` gemergt wird (bisher: separater Branch bis zur Abnahme, GR-25).
