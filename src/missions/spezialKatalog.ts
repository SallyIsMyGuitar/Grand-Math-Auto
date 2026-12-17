// Spezialmissionen Zahlenheim (SP-7, GDD 14.3, SPIELSYSTEM.md 7.5): je Lehrkraft eine Mission aus festen Schritten mit
// Aufgaben der Stufe 1 aus ihren freigegebenen Familien (S-E6). Grundfassung abgenommen (S-F1, 17.12.2026).
// SM-E1 (17.12.2026): Ausbau mit Schritten in Innenräumen (Ziele bei Personen, `{ npc }`), dem Geheimlabor als betretbarem
// Finale und Zwischendialogen (`gespraech`, `abholGespraech`). Neue Texte und Abläufe als ENTWURF zur Abnahme durch den Game
// Director (PRUEFVORLAGE_SPEZIALMISSIONEN.md); Aufgabenfamilien und Aufgabenzahlen unverändert.
// Ausgangspunkt ist der Standort der Lehrkraft (K-R). Ziele im Freien sind zu Fuß erreichbar und liegen abseits der
// Gebäudetüren; Ziele in Gebäuden sind Personen des Gebäudekatalogs (Test `spezialmissionen.test.ts`).
import { recipeEntries } from './definitions';
import type { Spezialmission } from './spezial';

export const spezialmissionen: readonly Spezialmission[] = [
  {
    id: 'spezial-herr-ziffer',
    lehrkraft: 'herr-ziffer',
    titel: 'Inventurchaos',
    einleitung: 'Nach dem Schulfest liegt unser Material überall herum! Findest du die Heftkiste und den Kreidekarton? Dann zählen wir zusammen nach.',
    abschluss: 'Inventurchaos gelöst! Herr Ziffer hat jetzt wieder alles im Griff, sogar die Krümel.',
    offered: true,
    schritte: [
      { id: 'heftkiste', art: 'suchen', auftrag: 'Such die Heftkiste in der Nähe des Schulhofs.', gegenstand: 'Heftkiste', ziel: { x: 1060, y: 1010 }, zielName: 'Schulhof' },
      {
        id: 'hausmeister', art: 'erkunden', auftrag: 'Frag Hausmeister Herrn Besen in der Schule nach dem Kreidekarton.', ziel: { npc: 'npc-schule' }, zielName: 'Hausmeister in der Schule',
        gespraech: { sprecher: 'Hausmeister Herr Besen', text: 'Der Kreidekarton? Den hat Frau Matte für das Sportfest in die Sporthalle mitgenommen. Schau mal dort nach!' },
      },
      {
        id: 'kreide', art: 'suchen', auftrag: 'Such den Kreidekarton in der Sporthalle.', gegenstand: 'Kreidekarton', ziel: { npc: 'npc-sporthalle-hausmeisterin' }, zielName: 'Sporthalle',
        gespraech: { sprecher: 'Hausmeisterin Frau Matte', text: 'Ach, der gehört der Schule? Nimm ihn ruhig mit. Die Linien für das Sportfest sind längst gezogen.' },
      },
      { id: 'zurueck', art: 'liefern', auftrag: 'Bring beides zu Herrn Ziffer.', abholen: { npc: 'npc-sporthalle-hausmeisterin' }, abholName: 'Sporthalle', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer' },
      {
        id: 'bestand', art: 'mathematik', auftrag: 'Berechne mit Herrn Ziffer die Bestände.', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer', aufgaben: { pool: recipeEntries(['M05-INT-01', 'M05-INT-02', 'M05-INT-03'], 1), anzahl: 4 },
        gespraech: { sprecher: 'Herr Ziffer', text: 'Heftkiste und Kreide, wunderbar! Jetzt zählen wir nach: Was ist noch da, was fehlt, und was haben wir zu viel?' },
      },
    ],
  },
  {
    id: 'spezial-frau-bruchmann',
    lehrkraft: 'frau-bruchmann',
    titel: 'Die perfekte Pizza',
    einleitung: 'Heute gibt es Pizza für das Rathaus und für ein Picknick im Stadtpark. Erst rechnen wir die Bestellungen aus, dann lieferst du.',
    abschluss: 'Alle Pizzen sind perfekt aufgeteilt und pünktlich geliefert. Frau Bruchmann ist stolz auf dich!',
    offered: true,
    schritte: [
      { id: 'bestellung', art: 'mathematik', auftrag: 'Berechne mit Frau Bruchmann die Bestellungen.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann', aufgaben: { pool: recipeEntries(['M06-FRAC-01', 'M06-FRAC-02'], 1), anzahl: 2 } },
      {
        id: 'rathaus', art: 'liefern', auftrag: 'Hol die erste Pizza bei Frau Bruchmann ab.', abholen: { lehrkraft: true }, abholName: 'Bäckerei', ziel: { npc: 'npc-rathaus' }, zielName: 'Frau Stempel im Rathaus',
        gespraech: { sprecher: 'Frau Stempel', text: 'Endlich! Die Sitzung dauert heute ewig, da kommt die Pizza gerade recht. Grüß mir Frau Bruchmann!' },
      },
      { id: 'park', art: 'liefern', auftrag: 'Hol die Picknickpizza bei Frau Bruchmann ab.', abholen: { lehrkraft: true }, abholName: 'Bäckerei', ziel: { x: 1700, y: 3060 }, zielName: 'Stadtpark' },
      {
        id: 'teilen', art: 'raetsel', auftrag: 'Hilf beim Picknick, die Pizza gerecht zu teilen.', ziel: { x: 1700, y: 3060 }, zielName: 'Stadtpark', aufgaben: { pool: recipeEntries(['M06-FRAC-01', 'M06-FRAC-02'], 1), anzahl: 2 },
        gespraech: { sprecher: 'Picknickgruppe', text: 'Lecker, die Pizza ist da! Aber wie teilen wir sie gerecht auf? Hilfst du uns beim Rechnen?' },
      },
    ],
  },
  {
    id: 'spezial-herr-komma',
    lehrkraft: 'herr-komma',
    titel: 'Schnäppchenjagd',
    einleitung: 'Wo ist es am günstigsten? Frag an der Tankstelle und im Supermarkt nach den Angeboten und schau auf dem Wochenmarkt vorbei. Danach rechnen wir alles nach.',
    abschluss: 'Schnäppchen gefunden! Herr Komma hat dank dir ganz genau verglichen.',
    offered: true,
    schritte: [
      {
        id: 'tankstelle', art: 'erkunden', auftrag: 'Frag Tankwart Herrn Zapf an der Tankstelle nach seinen Angeboten.', ziel: { npc: 'npc-tankstelle' }, zielName: 'Tankstelle',
        gespraech: { sprecher: 'Tankwart Herr Zapf', text: 'Angebote? Jede Menge! Aber Vorsicht: Nicht jede Großpackung ist auch ein Schnäppchen. Rechne lieber nach.' },
      },
      { id: 'tank-vergleich', art: 'raetsel', auftrag: 'Vergleiche die Angebote an der Tankstelle.', ziel: { npc: 'npc-tankstelle' }, zielName: 'Tankstelle', aufgaben: { pool: recipeEntries(['M06-PROP-01', 'M06-PROP-02'], 1), anzahl: 2 } },
      {
        id: 'supermarkt', art: 'erkunden', auftrag: 'Schau dir im Supermarkt die Preise an der Kasse an.', ziel: { npc: 'npc-supermarkt' }, zielName: 'Supermarkt',
        gespraech: { sprecher: 'Kassiererin Frau Bon', text: 'Diese Woche gibt es überall Prozente. Schreib dir die Preise auf, Herr Komma rechnet bestimmt gern mit dir nach.' },
      },
      { id: 'markt', art: 'erkunden', auftrag: 'Schau dir die Preise auf dem Wochenmarkt an.', ziel: { x: 2744, y: 1930 }, zielName: 'Wochenmarkt' },
      { id: 'rechnen', art: 'mathematik', auftrag: 'Rechne mit Herrn Komma aus, wo es am günstigsten ist.', ziel: { lehrkraft: true }, zielName: 'Herr Komma', aufgaben: { pool: recipeEntries(['M06-PROP-03', 'M05-GRO-05'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-mass',
    lehrkraft: 'frau-mass',
    titel: 'Die falsche Lieferung',
    einleitung: 'Die Werkstatt hat die falschen Ersatzteile bekommen! Wir prüfen die Maße, klären die Sache im Baumarkt, holen die richtigen Teile im Lager und bringen sie hin.',
    abschluss: 'Die richtigen Teile sind angekommen und passen genau. Frau Maß hat nachgemessen: perfekt!',
    offered: true,
    schritte: [
      { id: 'pruefen', art: 'mathematik', auftrag: 'Prüfe mit Frau Maß die Maße der Ersatzteile.', ziel: { lehrkraft: true }, zielName: 'Frau Maß', aufgaben: { pool: recipeEntries(['M05-GRO-01', 'M05-GRO-02'], 1), anzahl: 2 } },
      {
        id: 'baumarkt', art: 'erkunden', auftrag: 'Frag im Baumarkt bei Verkäufer Herrn Dübel nach, was schiefgelaufen ist.', ziel: { npc: 'npc-baumarkt' }, zielName: 'Baumarkt',
        gespraech: { sprecher: 'Verkäufer Herr Dübel', text: 'Oje, da hat jemand Millimeter und Zentimeter verwechselt! Die richtigen Teile liegen schon im Lager bereit.' },
      },
      {
        id: 'lieferung', art: 'liefern', auftrag: 'Hol die richtigen Teile bei Lagerist Herrn Palette ab.', abholen: { npc: 'npc-lager' }, abholName: 'Lager', ziel: { npc: 'npc-autowerkstatt' }, zielName: 'Autowerkstatt',
        abholGespraech: { sprecher: 'Lagerist Herr Palette', text: 'Hier, die Teile mit dem roten Etikett. Diesmal ist alles nachgemessen. Ab damit in die Autowerkstatt!' },
        gespraech: { sprecher: 'Mechanikerin Frau Schraube', text: 'Na endlich, die richtigen Teile! Bevor ich sie einbaue, prüfen wir zusammen, ob wirklich alles passt.' },
      },
      { id: 'einbau', art: 'raetsel', auftrag: 'Prüfe in der Autowerkstatt, ob alles passt.', ziel: { npc: 'npc-autowerkstatt' }, zielName: 'Autowerkstatt', aufgaben: { pool: recipeEntries(['M05-GRO-03', 'M05-GRO-04'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-kubik',
    lehrkraft: 'frau-kubik',
    titel: 'Platzprobleme',
    einleitung: 'Eine neue Lieferung Kisten kommt, aber passt sie auf unsere Lagerfläche? Miss die Fläche aus, dann holen wir die Kisten.',
    abschluss: 'Alle Kisten passen auf die Lagerfläche, und es ist sogar noch Platz übrig. Frau Kubik strahlt!',
    offered: true,
    schritte: [
      { id: 'flaeche', art: 'erkunden', auftrag: 'Schau dir die Lagerfläche hinter der Werkstatt an.', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche' },
      { id: 'ausmessen', art: 'raetsel', auftrag: 'Berechne, wie viel Platz auf der Lagerfläche ist.', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche', aufgaben: { pool: recipeEntries(['M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03'], 1), anzahl: 2 } },
      {
        id: 'kisten', art: 'liefern', auftrag: 'Hol die Kisten bei Fahrerin Frau Stapel im Lager ab.', abholen: { npc: 'npc-lager-fahrerin' }, abholName: 'Lager', ziel: { x: 3836, y: 1420 }, zielName: 'Lagerfläche',
        abholGespraech: { sprecher: 'Fahrerin Frau Stapel', text: 'Die Kisten für Frau Kubik? Stehen bereit. Ich bin gespannt, ob die wirklich alle auf die Fläche passen!' },
      },
      { id: 'stapeln', art: 'mathematik', auftrag: 'Rechne mit Frau Kubik nach, wie die Kisten hineinpassen.', ziel: { lehrkraft: true }, zielName: 'Frau Kubik', aufgaben: { pool: recipeEntries(['M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-herr-unbekannt',
    lehrkraft: 'herr-unbekannt',
    titel: 'Das Geheimlabor',
    einleitung: 'Hinter der Bibliothek gibt es einen alten Laboreingang. Den Code dazu kennt nur mein Zettel, und den hat jemand in der Bibliothek gefunden. Findest du ihn?',
    abschluss: 'Du hast das Geheimlabor gefunden! Was Herr Unbekannt dort erforscht, verrät er weiterhin nur in Rätseln.',
    offered: true,
    schritte: [
      {
        id: 'zettel', art: 'suchen', auftrag: 'Such den Zettel in der Stadtbibliothek. Frag in der Rätselecke nach.', gegenstand: 'Zettel mit Rätseln', ziel: { npc: 'npc-bibliothek-praktikant' }, zielName: 'Stadtbibliothek',
        gespraech: { sprecher: 'Praktikant Herr Index', text: 'Psst, der Zettel lag zwischen den Rätselheften. Darauf steht nur: „Laboreingang hinter der Bibliothek“. Klingt geheimnisvoll!' },
      },
      { id: 'eingang', art: 'erkunden', auftrag: 'Geh zum Laboreingang hinter der Bibliothek.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang' },
      { id: 'code', art: 'raetsel', auftrag: 'Knack den Code am Laboreingang.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang', aufgaben: { pool: recipeEntries(['M06-ALG-01', 'M06-ALG-02', 'M06-ALG-03'], 1), anzahl: 3 } },
      {
        id: 'labor', art: 'erkunden', auftrag: 'Der Code verrät, wo das Labor wirklich liegt: in der Waldlichtung. Geh hinein!', ziel: { npc: 'npc-labor' }, zielName: 'Labor in der Waldlichtung',
        gespraech: { sprecher: 'Laborantin Frau Pipette', text: 'Du hast den Code geknackt? Dann herzlich willkommen im Geheimlabor! Hier forscht Herr Unbekannt an Rätseln, die noch niemand gelöst hat.' },
      },
    ],
  },
  {
    id: 'spezial-herr-winkel',
    lehrkraft: 'herr-winkel',
    titel: 'Alles krumm!',
    einleitung: 'In Zahlenheim ist über Nacht alles schief geworden! Schau dir das Rathaus und die alte Linde an und rück mit Mathematik alles wieder gerade.',
    abschluss: 'Alles wieder gerade! Herr Winkel misst nach und nickt zufrieden.',
    offered: true,
    schritte: [
      {
        id: 'rathaus', art: 'erkunden', auftrag: 'Geh ins Rathaus. Da hängt etwas schief.', ziel: { npc: 'npc-rathaus' }, zielName: 'Rathaus',
        gespraech: { sprecher: 'Frau Stempel', text: 'Gut, dass du kommst! Das Stadtwappen hängt schief und auf dem Stadtplan ist alles verzogen. Kannst du das wieder geraderücken?' },
      },
      { id: 'rathaus-raetsel', art: 'raetsel', auftrag: 'Bestimme Figuren und Winkel im Rathaus.', ziel: { npc: 'npc-rathaus' }, zielName: 'Rathaus', aufgaben: { pool: recipeEntries(['M05-FIG-01', 'M05-FIG-02', 'M05-WIN-01', 'M05-WIN-02'], 1), anzahl: 2 } },
      { id: 'linde', art: 'erkunden', auftrag: 'Geh zur alten Linde am Spielplatz.', ziel: { ort: 'ort-entdeckung-linde' }, zielName: 'Alte Linde' },
      { id: 'linde-raetsel', art: 'raetsel', auftrag: 'Rück den Spielplatz mit Koordinaten und Spiegelungen wieder gerade.', ziel: { ort: 'ort-entdeckung-linde' }, zielName: 'Alte Linde', aufgaben: { pool: recipeEntries(['M05-KOS-01', 'M06-SYM-01', 'M06-SYM-02'], 1), anzahl: 2 } },
    ],
  },
  {
    id: 'spezial-frau-zufall',
    lehrkraft: 'frau-zufall',
    titel: 'Der verschwundene Würfel',
    einleitung: 'Mein Glückswürfel ist weg! Frag im Vereinsheim nach, vielleicht hat ihn dort jemand gesehen. Findest du ihn und bringst ihn mir zurück?',
    abschluss: 'Der Würfel ist wieder da! Frau Zufall würfelt gleich eine Sechs, das ist bestimmt kein Zufall.',
    offered: true,
    schritte: [
      {
        id: 'vereinsheim', art: 'erkunden', auftrag: 'Frag im Vereinsheim bei Kassier Herrn Tor nach dem Würfel.', ziel: { npc: 'npc-vereinsheim' }, zielName: 'Vereinsheim',
        gespraech: { sprecher: 'Kassier Herr Tor', text: 'Ein Würfel? Die Kinder haben beim Training damit ausgelost, wer anfängt. Schau mal draußen auf dem Sportgelände!' },
      },
      { id: 'wuerfel', art: 'suchen', auftrag: 'Such den Glückswürfel beim Sportgelände.', gegenstand: 'Glückswürfel', ziel: { x: 760, y: 2700 }, zielName: 'Sportgelände' },
      { id: 'zurueck', art: 'liefern', auftrag: 'Bring den Würfel zu Frau Zufall.', abholen: { x: 760, y: 2700 }, abholName: 'Sportgelände', ziel: { lehrkraft: true }, zielName: 'Frau Zufall' },
      {
        id: 'pruefen', art: 'mathematik', auftrag: 'Prüfe mit Frau Zufall, ob der Würfel noch richtig fällt.', ziel: { lehrkraft: true }, zielName: 'Frau Zufall', aufgaben: { pool: recipeEntries(['M05-DAT-01', 'M05-DAT-02', 'M05-KOM-01'], 1), anzahl: 3 },
        gespraech: { sprecher: 'Frau Zufall', text: 'Mein Würfel! Aber ist er noch fair? Wir würfeln ein paar Mal und werten aus. Zufall ist schließlich Mathematik!' },
      },
    ],
  },
];
