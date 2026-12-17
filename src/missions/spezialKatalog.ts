// Spezialmissionen Zahlenheim, Paket A (SP-7, GDD 14.3, SPIELSYSTEM.md 7.5): sechs Lehrkräfte mit freigegebenen
// Stufe-1-Generatoren. ENTWURF: Handlung, Texte, Schauplätze und Aufgabenfolgen sind zur Abnahme durch den Game Director;
// bis dahin `offered: false` (wie M-E5). Paket B (Herr Winkel, Frau Zufall) seit Freigabe ihrer Generatoren (ZW-F1).
// Schauplätze: Ausgangspunkt ist der Standort der Lehrkraft (K-R); alle Zielpunkte liegen im Freien, zu Fuß erreichbar
// und abseits der Gebäudetüren (Test `spezialmissionen.test.ts`). Aufgaben ausschließlich Stufe 1 (S-E6).
import { recipeEntries } from './definitions';
import type { Spezialmission } from './spezial';

export const spezialmissionen: readonly Spezialmission[] = [
  {
    id: 'spezial-herr-ziffer',
    lehrkraft: 'herr-ziffer',
    titel: 'Inventurchaos',
    einleitung: 'Nach dem Schulfest liegt unser Material überall herum! Findest du die Heftkiste und den Kreidekarton? Dann zählen wir zusammen nach.',
    abschluss: 'Inventurchaos gelöst! Herr Ziffer hat jetzt wieder alles im Griff, sogar die Krümel.',
    offered: false,
    schritte: [
      { id: 'heftkiste', art: 'suchen', auftrag: 'Such die Heftkiste in der Nähe des Schulhofs.', gegenstand: 'Heftkiste', ziel: { x: 1060, y: 1010 }, zielName: 'Schulhof' },
      { id: 'kreide', art: 'suchen', auftrag: 'Such den Kreidekarton bei der Sporthalle.', gegenstand: 'Kreidekarton', ziel: { x: 1300, y: 2116 }, zielName: 'Sporthalle' },
      { id: 'zurueck', art: 'liefern', auftrag: 'Bring beides zu Herrn Ziffer.', abholen: { x: 1300, y: 2116 }, abholName: 'Sporthalle', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer' },
      { id: 'bestand', art: 'mathematik', auftrag: 'Berechne mit Herrn Ziffer die Bestände.', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer', aufgaben: { pool: recipeEntries(['M05-INT-01', 'M05-INT-02', 'M05-INT-03'], 1), anzahl: 4 } },
    ],
  },
  {
    id: 'spezial-frau-bruchmann',
    lehrkraft: 'frau-bruchmann',
    titel: 'Die perfekte Pizza',
    einleitung: 'Heute gibt es Pizza für das Rathaus und für ein Picknick im Stadtpark. Erst rechnen wir die Bestellungen aus, dann lieferst du.',
    abschluss: 'Alle Pizzen sind perfekt aufgeteilt und pünktlich geliefert. Frau Bruchmann ist stolz auf dich!',
    offered: false,
    schritte: [
      { id: 'bestellung', art: 'mathematik', auftrag: 'Berechne mit Frau Bruchmann die Bestellungen.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann', aufgaben: { pool: recipeEntries(['M06-FRAC-01', 'M06-FRAC-02'], 1), anzahl: 2 } },
      { id: 'rathaus', art: 'liefern', auftrag: 'Hol die erste Pizza bei Frau Bruchmann ab.', abholen: { lehrkraft: true }, abholName: 'Bäckerei', ziel: { x: 2724, y: 1860 }, zielName: 'Rathaus' },
      { id: 'park', art: 'liefern', auftrag: 'Hol die Picknickpizza bei Frau Bruchmann ab.', abholen: { lehrkraft: true }, abholName: 'Bäckerei', ziel: { x: 1700, y: 3060 }, zielName: 'Stadtpark' },
      { id: 'teilen', art: 'raetsel', auftrag: 'Hilf beim Picknick, die Pizza gerecht zu teilen.', ziel: { x: 1700, y: 3060 }, zielName: 'Stadtpark', aufgaben: { pool: recipeEntries(['M06-FRAC-01', 'M06-FRAC-02'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-herr-komma',
    lehrkraft: 'herr-komma',
    titel: 'Schnäppchenjagd',
    einleitung: 'Wo ist es am günstigsten? Fahr zur Tankstelle und zum Wochenmarkt und vergleiche die Angebote. Danach rechnen wir alles nach.',
    abschluss: 'Schnäppchen gefunden! Herr Komma hat dank dir ganz genau verglichen.',
    offered: false,
    schritte: [
      { id: 'tankstelle', art: 'erkunden', auftrag: 'Fahr zur Tankstelle und schau dir die Preise an.', ziel: { x: 3820, y: 1900 }, zielName: 'Tankstelle' },
      { id: 'tank-vergleich', art: 'raetsel', auftrag: 'Vergleiche die Angebote an der Tankstelle.', ziel: { x: 3820, y: 1900 }, zielName: 'Tankstelle', aufgaben: { pool: recipeEntries(['M06-PROP-01', 'M06-PROP-02'], 1), anzahl: 2 } },
      { id: 'markt', art: 'erkunden', auftrag: 'Schau dir die Preise auf dem Wochenmarkt an.', ziel: { x: 2744, y: 1930 }, zielName: 'Wochenmarkt' },
      { id: 'rechnen', art: 'mathematik', auftrag: 'Rechne mit Herrn Komma aus, wo es am günstigsten ist.', ziel: { lehrkraft: true }, zielName: 'Herr Komma', aufgaben: { pool: recipeEntries(['M06-PROP-03', 'M05-GRO-05'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-mass',
    lehrkraft: 'frau-mass',
    titel: 'Die falsche Lieferung',
    einleitung: 'Die Werkstatt hat die falschen Ersatzteile bekommen! Wir prüfen die Maße, holen die richtigen Teile im Lager und bringen sie hin.',
    abschluss: 'Die richtigen Teile sind angekommen und passen genau. Frau Maß hat nachgemessen: perfekt!',
    offered: false,
    schritte: [
      { id: 'pruefen', art: 'mathematik', auftrag: 'Prüfe mit Frau Maß die Maße der Ersatzteile.', ziel: { lehrkraft: true }, zielName: 'Frau Maß', aufgaben: { pool: recipeEntries(['M05-GRO-01', 'M05-GRO-02'], 1), anzahl: 2 } },
      { id: 'lieferung', art: 'liefern', auftrag: 'Hol die richtigen Teile im Lager ab.', abholen: { x: 3296, y: 780 }, abholName: 'Lager', ziel: { x: 3760, y: 1530 }, zielName: 'Hof der Autowerkstatt' },
      { id: 'einbau', art: 'raetsel', auftrag: 'Prüfe an der Werkstatt, ob alles passt.', ziel: { x: 3760, y: 1530 }, zielName: 'Hof der Autowerkstatt', aufgaben: { pool: recipeEntries(['M05-GRO-03', 'M05-GRO-04'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-kubik',
    lehrkraft: 'frau-kubik',
    titel: 'Platzprobleme',
    einleitung: 'Eine neue Lieferung Kisten kommt, aber passt sie auf unsere Lagerfläche? Miss die Fläche aus, dann holen wir die Kisten.',
    abschluss: 'Alle Kisten passen auf die Lagerfläche, und es ist sogar noch Platz übrig. Frau Kubik strahlt!',
    offered: false,
    schritte: [
      { id: 'flaeche', art: 'erkunden', auftrag: 'Schau dir die Lagerfläche hinter der Werkstatt an.', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche' },
      { id: 'ausmessen', art: 'raetsel', auftrag: 'Berechne, wie viel Platz auf der Lagerfläche ist.', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche', aufgaben: { pool: recipeEntries(['M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03'], 1), anzahl: 2 } },
      { id: 'kisten', art: 'liefern', auftrag: 'Hol die Kisten im Lager ab.', abholen: { x: 3296, y: 780 }, abholName: 'Lager', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche' },
      { id: 'stapeln', art: 'mathematik', auftrag: 'Rechne mit Frau Kubik nach, wie die Kisten hineinpassen.', ziel: { lehrkraft: true }, zielName: 'Frau Kubik', aufgaben: { pool: recipeEntries(['M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-herr-unbekannt',
    lehrkraft: 'herr-unbekannt',
    titel: 'Das Geheimlabor',
    einleitung: 'Hinter der Bibliothek gibt es einen alten Laboreingang. Den Code dazu habe ich auf einem Zettel im Garten versteckt. Findest du ihn?',
    abschluss: 'Der Laboreingang ist offen! Was dahinter liegt, verrät Herr Unbekannt nur in Rätseln.',
    offered: false,
    schritte: [
      { id: 'zettel', art: 'suchen', auftrag: 'Such den Zettel im Bibliotheksgarten.', gegenstand: 'Zettel mit Rätseln', ziel: { x: 1760, y: 760 }, zielName: 'Bibliotheksgarten' },
      { id: 'eingang', art: 'erkunden', auftrag: 'Geh zum Laboreingang hinter der Bibliothek.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang' },
      { id: 'code', art: 'raetsel', auftrag: 'Knack den Code am Laboreingang.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang', aufgaben: { pool: recipeEntries(['M06-ALG-01', 'M06-ALG-02', 'M06-ALG-03'], 1), anzahl: 3 } },
    ],
  },
  {
    id: 'spezial-herr-winkel',
    lehrkraft: 'herr-winkel',
    titel: 'Alles krumm!',
    einleitung: 'In Zahlenheim ist über Nacht alles schief geworden! Schau dir das Rathaus und die alte Linde an und rück mit Mathematik alles wieder gerade.',
    abschluss: 'Alles wieder gerade! Herr Winkel misst nach und nickt zufrieden.',
    offered: false,
    schritte: [
      { id: 'rathaus', art: 'erkunden', auftrag: 'Geh zum Rathaus. Da hängt etwas schief.', ziel: { x: 2724, y: 1860 }, zielName: 'Rathaus' },
      { id: 'rathaus-raetsel', art: 'raetsel', auftrag: 'Bestimme Figuren und Winkel am Rathaus.', ziel: { x: 2724, y: 1860 }, zielName: 'Rathaus', aufgaben: { pool: recipeEntries(['M05-FIG-01', 'M05-FIG-02', 'M05-WIN-01', 'M05-WIN-02'], 1), anzahl: 2 } },
      { id: 'linde', art: 'erkunden', auftrag: 'Geh zur alten Linde am Spielplatz.', ziel: { ort: 'ort-entdeckung-linde' }, zielName: 'Alte Linde' },
      { id: 'linde-raetsel', art: 'raetsel', auftrag: 'Rück den Spielplatz mit Koordinaten und Spiegelungen wieder gerade.', ziel: { ort: 'ort-entdeckung-linde' }, zielName: 'Alte Linde', aufgaben: { pool: recipeEntries(['M05-KOS-01', 'M06-SYM-01', 'M06-SYM-02'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-zufall',
    lehrkraft: 'frau-zufall',
    titel: 'Der verschwundene Würfel',
    einleitung: 'Mein Glückswürfel ist weg! Zuletzt habe ich ihn irgendwo beim Sportgelände gesehen. Findest du ihn und bringst ihn mir zurück?',
    abschluss: 'Der Würfel ist wieder da! Frau Zufall würfelt gleich eine Sechs, das ist bestimmt kein Zufall.',
    offered: false,
    schritte: [
      { id: 'wuerfel', art: 'suchen', auftrag: 'Such den Glückswürfel beim Sportgelände.', gegenstand: 'Glückswürfel', ziel: { x: 760, y: 2700 }, zielName: 'Sportgelände' },
      { id: 'zurueck', art: 'liefern', auftrag: 'Bring den Würfel zu Frau Zufall.', abholen: { x: 760, y: 2700 }, abholName: 'Sportgelände', ziel: { lehrkraft: true }, zielName: 'Frau Zufall' },
      { id: 'pruefen', art: 'mathematik', auftrag: 'Prüfe mit Frau Zufall, ob der Würfel noch richtig fällt.', ziel: { lehrkraft: true }, zielName: 'Frau Zufall', aufgaben: { pool: recipeEntries(['M05-DAT-01', 'M05-DAT-02', 'M05-KOM-01'], 1), anzahl: 3 } },
    ],
  },
];
