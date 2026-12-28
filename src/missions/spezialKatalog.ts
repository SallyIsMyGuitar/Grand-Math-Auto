// Spezialmissionen Zahlenheim (SP-7, GDD 14.3, docs/spiel/SPIELSYSTEM.md 7.5): je Lehrkraft eine Mission aus festen Schritten mit
// Aufgaben der Stufe 1 aus ihren freigegebenen Familien (S-E6). Grundfassung abgenommen (S-F1), Ausbau mit Innenräumen und
// Zwischendialogen abgenommen (SM-F1).
// SG-1 (20.12.2026): Jede Mission erzählt eine in sich geschlossene Geschichte: Ausgangsproblem in der Einleitung, Spur über
// mehrere Schauplätze mit Hinweisen und einer Wendung, Mathematik als Schlüssel zur Lösung, Auflösung im Finale (`finale`) und
// Rückblick im Abenteuerbuch (`rueckblick`). Titel bleiben (N45, K-R). Texte und Abläufe sind ENTWURF zur Abnahme durch den
// Game Director (docs/pruefung/PRUEFVORLAGE_SPEZIALMISSIONEN.md); Aufgaben weiter nur aus den freigegebenen Familien der Stufe 1.
// QM-D1: Die Rechnung, an der die Handlung hängt, ist eine Kernaufgabe (kernaufgaben/zahlenheim.ts) mit den Zahlen der
// Geschichte; ihr Ergebnis steht vorher in keinem Text. Übungsaufgaben davor erzeugen die Generatoren. Sie bekommen nur dann
// eine Szene, wenn deren Zahlen der Geschichte nicht widersprechen. Diese Fassung ist noch nicht fachlich freigegeben.
// Ausgangspunkt ist der Standort der Lehrkraft (K-R). Ziele im Freien sind zu Fuß erreichbar und liegen abseits der
// Gebäudetüren; Ziele in Gebäuden sind Personen des Gebäudekatalogs (Test `spezialmissionen.test.ts`).
import { recipeEntries } from './definitions';
import { kernEintraege } from './kernaufgaben';
import type { Spezialmission } from './spezial';
import type { RecipeEntry } from './types';

/** NS-2: Aufgaben eines Schritts in der Szene seines Schauplatzes (src/missions/szenen), passend zum Dialog. */
const inSzene = (szene: string, entries: readonly RecipeEntry[]): RecipeEntry[] => entries.map((e) => ({ ...e, szene }));

/** Ostufer des Weihers am Hofweg, abseits der Türen (Kühe in „Die falsche Lieferung“). */
const WEIHER_UFER = { x: 3712, y: 2988 } as const;

/** Lagerfläche hinter der Autowerkstatt (K-S). */
const LAGERFLAECHE = { x: 3836, y: 1420 } as const;

export const spezialmissionen: readonly Spezialmission[] = [
  {
    id: 'spezial-herr-ziffer',
    lehrkraft: 'herr-ziffer',
    titel: 'Inventurchaos',
    einleitung:
      'Inventur im Materialraum! Laut meiner Liste müssten noch 6 Kartons Kreide da sein. Im Regal stehen aber viel mehr! Woher kommen die? Zahlen lügen nicht, also hat sich irgendwo ein Fehler versteckt. Hilfst du mir, ihn zu finden?',
    abschluss: 'Inventurchaos gelöst: kein Kreidedieb, nur ein falsches Vorzeichen!',
    rueckblick:
      'Im Materialraum standen 24 Kartons Kreide mehr, als die Inventurliste erlaubte. Die Spur führte über das Sekretariat in die Sporthalle: Frau Mattes Rückgabe war mit Minus statt mit Plus eingetragen worden.',
    offered: true,
    schritte: [
      {
        id: 'nachzaehlen', art: 'raetsel', auftrag: 'Zähl mit Hausmeister Herrn Besen in der Schule die Kreide nach.', ziel: { npc: 'npc-schule' }, zielName: 'Hausmeister in der Schule',
        gespraech: { sprecher: 'Hausmeister Herr Besen', text: 'Ich habe dreimal gezählt und dreimal etwas anderes herausbekommen! Vier Bretter, auf jedem gleich viele Kartons, und oben liegen auch noch welche. Erst eine Aufgabe zum Warmwerden, dann rechnest du das Regal aus.' },
        aufgaben: { pool: [...inSzene('materialraum', recipeEntries(['M05-INT-02'], 1)), ...kernEintraege(['zh-inventur-regal'])], anzahl: 2 },
      },
      {
        id: 'sekretariat', art: 'erkunden', auftrag: 'Frag Sekretärin Frau Liste, ob neue Kreide bestellt wurde.', ziel: { npc: 'npc-schule-sekretaerin' }, zielName: 'Sekretariat der Schule',
        gespraech: { sprecher: 'Sekretärin Frau Liste', text: '30 Kartons? Neue Kreide ist das nicht, seit dem Sommer ist keine bestellt worden. Aber warte: Frau Matte aus der Sporthalle hat sich für das Sportfest 12 Kartons ausgeliehen. Frag doch sie!' },
      },
      {
        id: 'liste', art: 'liefern', auftrag: 'Frag Hausmeisterin Frau Matte in der Sporthalle nach den 12 Kartons.', abholen: { npc: 'npc-sporthalle-hausmeisterin' }, abholName: 'Sporthalle', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer',
        abholGespraech: { sprecher: 'Hausmeisterin Frau Matte', text: 'Natürlich habe ich alle 12 Kartons zurückgebracht! Euer Inventurhelfer hat die Rückgabe gleich eingetragen. Hier ist meine Kopie der Liste. Bring sie Herrn Ziffer.' },
        gespraech: { sprecher: 'Herr Ziffer', text: 'Zeig mal her … Ausleihe: minus 12. Rückgabe: minus 12?! Da ist er, der Fehler! Eine Rückgabe kommt dazu, das muss plus 12 heißen.' },
      },
      {
        id: 'nachrechnen', art: 'mathematik', auftrag: 'Rechne mit Herrn Ziffer aus, wie groß der Fehler auf der Liste ist.', ziel: { lehrkraft: true }, zielName: 'Herr Ziffer',
        gespraech: { sprecher: 'Herr Ziffer', text: 'Plus für alles, was dazukommt, minus für alles, was weggeht! Wir rechnen eine Aufgabe zum Warmwerden. Dann will ich es genau wissen: Erklärt dieses eine Vorzeichen alle Kartons, die zu viel im Regal stehen?' },
        aufgaben: { pool: [...recipeEntries(['M05-INT-01', 'M05-INT-03'], 1), ...kernEintraege(['zh-inventur-vorzeichen'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Herr Ziffer', text: 'Die Liste war um 24 Kartons zu klein. 6 plus 24 sind 30, und genau so viele stehen im Regal! Die Gegenprobe: 30 minus 12 sind 18, und 18 plus 12 sind wieder 30.' },
      { sprecher: 'Herr Ziffer', text: 'Kein Karton kam dazu, keiner ging verloren. Merk dir: Ein Vorzeichen an der falschen Stelle macht mehr Chaos als jeder Kreidedieb.' },
    ],
  },
  {
    id: 'spezial-frau-bruchmann',
    lehrkraft: 'frau-bruchmann',
    titel: 'Die perfekte Pizza',
    einleitung:
      'Zum Stadtfest backe ich eine Riesenpizza für ganz Zahlenheim! Frau Stempel im Rathaus hat schon verteilt, wer welches Stück bekommt. Und jetzt streiten sich Sportverein und Wasserwacht. Eine Pizza, über die gestritten wird, ist keine perfekte Pizza. Kannst du das klären?',
    abschluss: 'Die perfekte Pizza: gleich viel für beide Vereine und Frieden beim Stadtfest!',
    rueckblick:
      'Sportverein und Wasserwacht stritten um die Stadtfestpizza: drei Achtel gegen sechs Sechzehntel. Mit Erweitern und Kürzen zeigte sich, dass beide genau gleich viel bekommen.',
    offered: true,
    schritte: [
      {
        id: 'rathaus', art: 'erkunden', auftrag: 'Frag Frau Stempel im Rathaus, wie sie die Pizza verteilt hat.', ziel: { npc: 'npc-rathaus' }, zielName: 'Frau Stempel im Rathaus',
        gespraech: { sprecher: 'Frau Stempel', text: 'Ach, der Pizzastreit! Laut meinem Plan bekommt der Sportverein drei Achtel der Pizza und die Wasserwacht sechs Sechzehntel. Ich habe mir das gut überlegt, aber beide beschweren sich. Hör sie dir an!' },
      },
      {
        id: 'vereinsheim', art: 'erkunden', auftrag: 'Hör dir im Vereinsheim an, was Kassier Herr Tor vom Sportverein sagt.', ziel: { npc: 'npc-vereinsheim' }, zielName: 'Vereinsheim',
        gespraech: { sprecher: 'Kassier Herr Tor', text: 'Drei Achtel! Das sind gerade mal drei Stücke für unsere ganze Mannschaft. Die Wasserwacht bekommt sechs Stücke, doppelt so viele. Das ist ein klares Foul!' },
      },
      {
        id: 'freibad', art: 'erkunden', auftrag: 'Hör dir im Freibad an, was Bademeister Herr Welle von der Wasserwacht sagt.', ziel: { npc: 'npc-freibad' }, zielName: 'Freibad',
        gespraech: { sprecher: 'Bademeister Herr Welle', text: 'Sechs Sechzehntel? Hast du gesehen, wie winzig Sechzehntel-Stücke sind? Der Sportverein bekommt viel größere Stücke. Da gehen wir ja glatt baden!' },
      },
      {
        id: 'erweitern', art: 'mathematik', auftrag: 'Kläre mit Frau Bruchmann, wer recht hat.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann',
        gespraech: { sprecher: 'Frau Bruchmann', text: 'Drei große Stücke gegen sechs kleine. Wer hat recht? Wir üben erst am Blechkuchen aus der Bäckerei. Dann vergleichst du die beiden Anteile der Riesenpizza.' },
        aufgaben: { pool: [...inSzene('baeckerei', recipeEntries(['M06-FRAC-01'], 1)), ...kernEintraege(['zh-pizza-vergleich'])], anzahl: 2 },
      },
      {
        id: 'rest', art: 'mathematik', auftrag: 'Rechne mit Frau Bruchmann aus, wie viel Pizza für alle anderen bleibt.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann',
        gespraech: { sprecher: 'Frau Bruchmann', text: 'Der Streit ist geklärt! Aber wie viel bleibt für alle anderen Gäste? Dafür addieren und subtrahieren wir Brüche: erst noch einmal am Blechkuchen, dann an der Riesenpizza.' },
        aufgaben: { pool: [...inSzene('baeckerei', recipeEntries(['M06-FRAC-02'], 1)), ...kernEintraege(['zh-pizza-rest'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Frau Bruchmann', text: 'Erweitert man drei Achtel mit 2, erhält man sechs Sechzehntel. Beide Vereine bekommen also genau gleich viel Pizza, nur anders geschnitten!' },
      { sprecher: 'Frau Bruchmann', text: 'Zusammen sind das zwölf Sechzehntel, also drei Viertel. Ein Viertel bleibt für alle anderen. Damit niemand mehr Stücke zählt, schneide ich die ganze Pizza in Sechzehntel: sechs für jeden Verein. Perfekt!' },
    ],
  },
  {
    id: 'spezial-herr-komma',
    lehrkraft: 'herr-komma',
    titel: 'Schnäppchenjagd',
    einleitung:
      'Siehst du das Plakat am Supermarkt? „Limo-Knaller: 6 Flaschen für 5,40 €. 25 % billiger als an der Tankstelle!“ Klingt gut. Zu gut? Ich vergleiche nie nur einen Preis. Hilf mir, das echte Schnäppchen von Zahlenheim zu finden!',
    abschluss: 'Schnäppchen gefunden: Frau Groschens Laden schlägt jedes Plakat!',
    rueckblick:
      'Ein Plakat versprach 25 % Ersparnis. Nach Besuchen an der Tankstelle, im Laden von Frau Groschen und im Supermarkt stand fest: Die Großpackung war teurer als sechs einzelne Flaschen, am günstigsten war der kleine Laden.',
    offered: true,
    schritte: [
      {
        id: 'tankstelle', art: 'raetsel', auftrag: 'Frag Kassiererin Frau Münz an der Tankstelle nach dem Limopreis.', ziel: { npc: 'npc-tankstelle-kassiererin' }, zielName: 'Tankstelle',
        gespraech: { sprecher: 'Kassiererin Frau Münz', text: 'Eine Flasche Zitronenlimo kostet bei mir 1,20 €. Ob die Großpackung vom Plakat wirklich billiger ist? Rechne es lieber selbst nach! Zum Üben habe ich noch eine andere Aufgabe für dich.' },
        aufgaben: { pool: [...inSzene('tankstelle', recipeEntries(['M06-PROP-02'], 1)), ...kernEintraege(['zh-limo-tankstelle'])], anzahl: 2 },
      },
      {
        id: 'laden', art: 'erkunden', auftrag: 'Frag Ladenbesitzerin Frau Groschen in ihrem kleinen Laden nach dem Preis.', ziel: { npc: 'npc-laden' }, zielName: 'Laden von Frau Groschen',
        gespraech: { sprecher: 'Ladenbesitzerin Frau Groschen', text: 'Bei mir gibt es keine Plakate und keine Prozente, nur einen ehrlichen Preis: Vier Flaschen Zitronenlimo kosten 3 €, und jede Flasche kostet gleich viel. Schreib dir das ruhig auf!' },
      },
      {
        id: 'supermarkt', art: 'erkunden', auftrag: 'Schau dich im Supermarkt um und frag Kassiererin Frau Bon.', ziel: { npc: 'npc-supermarkt' }, zielName: 'Supermarkt',
        gespraech: { sprecher: 'Kassiererin Frau Bon', text: 'Psst, das hast du nicht von mir: Hinten im Regal stehen dieselben Flaschen auch einzeln, für 0,80 € das Stück. Das steht natürlich nicht auf dem Plakat.' },
      },
      {
        id: 'vergleich', art: 'mathematik', auftrag: 'Vergleiche mit Herrn Komma die Preise für sechs Flaschen.', ziel: { lehrkraft: true }, zielName: 'Herr Komma',
        gespraech: { sprecher: 'Herr Komma', text: 'Drei Läden, vier Preise, und jeder gilt für eine andere Menge. So kann man nicht vergleichen! Nach einer Aufgabe zum Warmwerden rechnen wir alles auf sechs Flaschen um.' },
        aufgaben: { pool: [...inSzene('supermarkt', recipeEntries(['M06-PROP-01', 'M06-PROP-03'], 1)), ...kernEintraege(['zh-limo-einzeln', 'zh-limo-laden'])], anzahl: 3 },
      },
    ],
    finale: [
      { sprecher: 'Herr Komma', text: 'Schauen wir auf sechs Flaschen: Tankstelle 7,20 €, Großpackung 5,40 €, sechs einzelne Flaschen aus dem Supermarkt 4,80 €, Frau Groschens Laden 4,50 €.' },
      { sprecher: 'Herr Komma', text: 'Das Plakat hat nicht gelogen: 25 % von 7,20 € sind 1,80 €, und 7,20 € minus 1,80 € sind 5,40 €. Es hat nur mit dem teuersten Preis verglichen. Das echte Schnäppchen gibt es im kleinen Laden. Ein Angebot ist erst ein Schnäppchen, wenn du es mit allen Preisen verglichen hast!' },
    ],
  },
  {
    id: 'spezial-frau-mass',
    lehrkraft: 'frau-mass',
    titel: 'Die falsche Lieferung',
    einleitung:
      'Alarm auf dem Hof! Heute früh kam der neue Weidezaun, und der reicht hinten und vorne nicht. Durch die Lücke sind die Kühe ausgebüxt! Ich messe alles vor der Benutzung, aber diesmal hat mich keiner gefragt. Hilfst du mir, die Sache aufzuklären?',
    abschluss: 'Die falsche Lieferung ist geklärt: 80 m Zaun, und alle Kühe sind zurück!',
    rueckblick:
      'Der neue Weidezaun war viel zu kurz, und die Kühe büxten zum Weiher aus. Schuld war ein Hofplan im Maßstab 1 : 1000: Aus 8 cm auf dem Plan hätten 80 m Zaun werden müssen, nicht 8 m.',
    offered: true,
    schritte: [
      {
        id: 'trecker', art: 'erkunden', auftrag: 'Frag Hofsohn Herrn Trecker im Bauernhaus, was er bestellt hat.', ziel: { npc: 'npc-bauernhof-sohn' }, zielName: 'Bauernhaus',
        gespraech: { sprecher: 'Hofsohn Herr Trecker', text: 'Ich habe genau nach Plan bestellt! Auf dem Hofplan ist die neue Weideseite 8 cm lang, also habe ich 8 m Zaun gekauft. Hier, nimm den Plan mit. Aber such zuerst die Kühe, die sind Richtung Weiher gelaufen!' },
      },
      {
        id: 'kuehe', art: 'suchen', auftrag: 'Such die ausgebüxten Kühe am Weiher.', gegenstand: 'Kuhglocke', ziel: WEIHER_UFER, zielName: 'Weiher',
        gespraech: { sprecher: 'Kuh Berta', text: 'Muuuh! (Die Kühe grasen zufrieden am Weiher. Kuh Berta hat ihre Glocke verloren. Bis der Zaun steht, bleiben sie lieber hier.)' },
      },
      {
        id: 'baumarkt', art: 'raetsel', auftrag: 'Zeig Verkäufer Herrn Dübel im Baumarkt den Hofplan.', ziel: { npc: 'npc-baumarkt' }, zielName: 'Baumarkt',
        gespraech: { sprecher: 'Verkäufer Herr Dübel', text: '8 m Zaun für eine ganze Weide? Das reicht ja kaum für einen Hasenstall! Zeig mal den Plan … Da steht doch: Maßstab 1 : 1000. Wir üben kurz das Umrechnen, dann bestimmst du die Zaunlänge und die Zahl der Rollen.' },
        aufgaben: { pool: [...recipeEntries(['M05-GRO-02'], 1), ...kernEintraege(['zh-zaun-weideseite', 'zh-zaun-rollen'])], anzahl: 3 },
      },
      {
        id: 'rollen', art: 'liefern', auftrag: 'Hol den richtigen Zaun bei Lagerist Herrn Palette ab.', abholen: { npc: 'npc-lager' }, abholName: 'Lager', ziel: { lehrkraft: true }, zielName: 'Frau Maß',
        abholGespraech: { sprecher: 'Lagerist Herr Palette', text: 'Herr Dübel hat angerufen: 80 m Weidezaun für Frau Maß. Hier sind die vier Rollen zu je 20 m, genau wie von dir ausgerechnet. Die alte 8-m-Bestellung nehme ich zurück.' },
        gespraech: { sprecher: 'Frau Maß', text: 'Vier Rollen! Bevor hier auch nur ein Pfosten eingeschlagen wird, rechnen wir nach. Du kennst mich ja: erst eine Aufgabe zu Größen, dann die Probe am Hofplan.' },
      },
      {
        id: 'nachmessen', art: 'mathematik', auftrag: 'Mach mit Frau Maß die Probe am Hofplan.', ziel: { lehrkraft: true }, zielName: 'Frau Maß',
        aufgaben: { pool: [...recipeEntries(['M05-GRO-03'], 1), ...kernEintraege(['zh-zaun-probe'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Frau Maß', text: '8 cm auf dem Plan sind im Maßstab 1 : 1000 in Wirklichkeit 8000 cm, also 80 m. Bestellt wurden 8 m. Die Lieferung war gar nicht falsch, die Bestellung war es!' },
      { sprecher: 'Frau Maß', text: 'Die Probe stimmt auch: Jede Rolle ist auf dem Plan 2 cm lang, vier Rollen ergeben 8 cm. Der Zaun steht, und Kuh Berta ist wieder auf der Weide. Ab heute wird auf diesem Hof jeder Plan zweimal gemessen!' },
    ],
  },
  {
    id: 'spezial-frau-kubik',
    lehrkraft: 'frau-kubik',
    titel: 'Platzprobleme',
    einleitung:
      'Morgen kommen acht Paletten Winterreifen für die Werkstatt. Ich sage: Die passen auf unsere Lagerfläche. Frau Schraube sagt: Nie im Leben! Wir haben gewettet. Hilfst du mir, die Wette zu gewinnen?',
    abschluss: 'Platzprobleme gelöst: neun Plätze für acht Paletten!',
    rueckblick:
      'Frau Kubik wettete, dass acht Paletten Winterreifen auf die Lagerfläche passen. Erst musste ein altes Blechschild zu Herrn Rost in die Alte Werkstatt, dann zeigte die Rechnung: Auf 4 m mal 3 m passen drei Reihen mit je drei Paletten, also neun.',
    offered: true,
    schritte: [
      {
        id: 'werkstatt', art: 'erkunden', auftrag: 'Hör dir in der Autowerkstatt an, was Mechanikerin Frau Schraube sagt.', ziel: { npc: 'npc-autowerkstatt' }, zielName: 'Autowerkstatt',
        gespraech: { sprecher: 'Mechanikerin Frau Schraube', text: 'Acht Paletten auf diese kleine Fläche? Nie im Leben! Außerdem liegt da hinten noch das riesige alte Blechschild von der Tankstelle herum. Schau dir das Chaos selbst an.' },
      },
      {
        id: 'flaeche', art: 'raetsel', auftrag: 'Miss die Lagerfläche hinter der Werkstatt aus.', ziel: LAGERFLAECHE, zielName: 'Lagerfläche',
        gespraech: { sprecher: 'Zettel von Frau Kubik', text: 'Lagerfläche: 4 m lang, 3 m breit, teilweise mit quadratischen Steinplatten ausgelegt. Erst die Flächen berechnen, dann weitersehen!' },
        aufgaben: { pool: [...inSzene('lagerflaeche', recipeEntries(['M05-GEO-03'], 1)), ...kernEintraege(['zh-paletten-flaeche'])], anzahl: 2 },
      },
      {
        id: 'schild', art: 'liefern', auftrag: 'Schaff das alte Blechschild weg. Tüftler Herr Rost in der Alten Werkstatt kann es bestimmt gebrauchen.', abholen: LAGERFLAECHE, abholName: 'Lagerfläche', ziel: { npc: 'npc-alte-werkstatt' }, zielName: 'Alte Werkstatt',
        gespraech: { sprecher: 'Tüftler Herr Rost', text: 'Ein dreieckiges Blechschild! Genau so eins habe ich gesucht. Daraus baue ich einen Spoiler für meine Seifenkiste. Aber reicht das Blech? Rechnest du mit mir nach?' },
      },
      {
        id: 'blech', art: 'raetsel', auftrag: 'Berechne mit Herrn Rost, wie viel Blech das Schild hat.', ziel: { npc: 'npc-alte-werkstatt' }, zielName: 'Alte Werkstatt',
        aufgaben: { pool: kernEintraege(['zh-paletten-blech']), anzahl: 1 },
      },
      {
        id: 'paletten', art: 'mathematik', auftrag: 'Rechne mit Frau Kubik aus, ob die Paletten passen.', ziel: { lehrkraft: true }, zielName: 'Frau Kubik',
        gespraech: { sprecher: 'Frau Kubik', text: 'Das Schild ist weg, und Herr Rost hat genug Blech für seinen Spoiler. 12 m² sind frei! Aber halbe Paletten gibt es nicht, der Flächeninhalt allein reicht also nicht. Nach einer Aufgabe zum Warmwerden kommt die entscheidende Frage: Wie viele Paletten passen darauf?' },
        aufgaben: { pool: [...recipeEntries(['M05-GEO-01'], 1), ...kernEintraege(['zh-paletten-plaetze'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Frau Kubik', text: 'Eine Palette ist 1,2 m lang und 0,8 m breit. Auf 4 m Länge passen drei Paletten nebeneinander, das sind 3,6 m. Auf 3 m Breite passen drei Reihen, das sind 2,4 m.' },
      { sprecher: 'Frau Kubik', text: 'Drei mal drei macht neun Plätze für acht Paletten. Wette gewonnen! Und der neunte Platz bleibt frei für Herrn Rosts nächsten Fund.' },
      { sprecher: 'Mechanikerin Frau Schraube', text: 'Na gut, na gut, ich gebe einen Kuchen aus. Aber nur, weil so schön gerechnet wurde!' },
    ],
  },
  {
    id: 'spezial-herr-unbekannt',
    lehrkraft: 'herr-unbekannt',
    titel: 'Das Geheimlabor',
    einleitung:
      'Psst. Vor langer Zeit habe ich ein Labor versteckt und den Weg dorthin als Rätsel auf einen Zettel geschrieben. Dummerweise habe ich den Zettel in der Bibliothek verloren. Und wo das Labor ist, habe ich … vergessen. Ganz bestimmt. Findest du es?',
    abschluss: 'Das Geheimlabor ist gefunden, und Herr Unbekannt hat dich die ganze Zeit getestet!',
    rueckblick:
      'Ein verlorener Rätselzettel führte zum Laboreingang hinter der Bibliothek. Der Raum war leer, doch Herr Frost im Eiskeller kannte den Weg zum echten Labor in der Waldlichtung. Dort wartete ein Brief: Herr Unbekannt hatte nichts vergessen.',
    offered: true,
    schritte: [
      {
        id: 'zettel', art: 'suchen', auftrag: 'Such den Rätselzettel in der Stadtbibliothek. Frag in der Rätselecke nach.', gegenstand: 'Rätselzettel', ziel: { npc: 'npc-bibliothek-praktikant' }, zielName: 'Stadtbibliothek',
        gespraech: { sprecher: 'Praktikant Herr Index', text: 'Ein Zettel voller x und Gleichungen? Der lag zwischen den Rätselheften! Hinten drauf steht: „Der Eingang liegt hinter den Büchern. Öffnen kann ihn nur, wer x kennt: x = 7.“' },
      },
      {
        id: 'schloss', art: 'raetsel', auftrag: 'Geh zum Laboreingang hinter der Bibliothek und knack das Zahlenschloss.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang',
        gespraech: { sprecher: 'Altes Zahlenschloss', text: 'An der Tür hängt ein verrostetes Zahlenschloss. Darauf sind Terme eingraviert. Der letzte gehört zum x vom Rätselzettel. Nur wer richtig rechnet, bekommt die Tür auf.' },
        aufgaben: { pool: [...inSzene('laboreingang', recipeEntries(['M06-ALG-01', 'M06-ALG-02'], 1)), ...kernEintraege(['zh-labor-schloss'])], anzahl: 2 },
      },
      {
        id: 'umgezogen', art: 'erkunden', auftrag: 'Schau nach, was hinter der Tür ist.', ziel: { ort: 'ort-mission-laboreingang' }, zielName: 'Laboreingang',
        gespraech: { sprecher: 'Zettel hinter der Tür', text: 'Klick! Bei 25 springt das Schloss auf, und die Tür knarrt. Dahinter: ein leerer, staubiger Raum und ein Zettel an der Wand: „Labor umgezogen! Wer mich sucht, frage den, der weiß, wo früher das Eis lag.“' },
      },
      {
        id: 'eiskeller', art: 'erkunden', auftrag: 'Wo früher das Eis lag: Frag Heimatforscher Herrn Frost im Eiskeller am Südhang.', ziel: { npc: 'npc-eiskeller' }, zielName: 'Eiskeller',
        gespraech: [
          { sprecher: 'Heimatforscher Herr Frost', text: 'Herr Unbekannt? Natürlich kenne ich den! Vor Jahren hat er seine Geräte hier bei mir im Kühlen gelagert. Dann ist alles ins Labor in der Waldlichtung gezogen.' },
          { sprecher: 'Heimatforscher Herr Frost', text: 'Ein seltsamer Mann. Die Miete hat er mir nie in Euro bezahlt, sondern in Rätseln. Viel Glück an seiner Tür!' },
        ],
      },
      {
        id: 'passwort', art: 'raetsel', auftrag: 'Geh ins Labor in der Waldlichtung.', ziel: { npc: 'npc-labor' }, zielName: 'Labor in der Waldlichtung',
        gespraech: { sprecher: 'Laborantin Frau Pipette', text: 'Halt! Hier kommt niemand weiter ohne Passwort. Und das Passwort ist die Lösung einer Gleichung. Eine zum Üben, dann die echte. Herr Unbekannt besteht darauf.' },
        aufgaben: { pool: [...inSzene('labor-passwort', recipeEntries(['M06-ALG-03'], 1)), ...kernEintraege(['zh-labor-passwort'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Laborantin Frau Pipette', text: '13, das Passwort stimmt! Willkommen im Geheimlabor. Oh, auf dem Labortisch liegt ein Brief. Er ist an dich gerichtet!' },
      { sprecher: 'Brief von Herrn Unbekannt', text: 'Wenn du das liest, hast du mein Labor gefunden. Ich muss etwas gestehen: Vergessen hatte ich gar nichts. 13 Jahre habe ich gewartet, daher das Passwort. Ich wollte wissen, wer klug genug ist, meinen Rätseln zu folgen.' },
      { sprecher: 'Brief von Herrn Unbekannt', text: 'Willkommen im Club der Rätsellöser! Gesucht war x. Gefunden habe ich: dich.' },
    ],
  },
  {
    id: 'spezial-herr-winkel',
    lehrkraft: 'herr-winkel',
    titel: 'Alles krumm!',
    einleitung:
      'Hast du den Sturm heute Nacht gehört? Seitdem ist in Zahlenheim alles krumm und schief! Das halte ich nicht aus. Hilf mir, die Stadt mit Geometrie wieder geradezurücken. Fang im Rathaus an, da ist es am schlimmsten.',
    abschluss: 'Alles wieder gerade! Nur die alte Linde darf schief bleiben.',
    rueckblick:
      'Nach einer Sturmnacht war Zahlenheim schief: das Stadtwappen im Rathaus, die Zeiger der Kirchturmuhr, das Klettergerüst am Spielplatz. Mit Geraden, Winkeln und Spiegelungen wurde alles gerichtet, und Herr Winkel lernte von der alten Linde, dass schief auch schön sein kann.',
    offered: true,
    schritte: [
      {
        id: 'rathaus', art: 'raetsel', auftrag: 'Geh ins Rathaus. Dort hat der Sturm am schlimmsten gewütet.', ziel: { npc: 'npc-rathaus' }, zielName: 'Rathaus',
        gespraech: { sprecher: 'Frau Stempel', text: 'Gut, dass du kommst! Der Sturm hat das Fenster aufgedrückt. Das Stadtwappen hängt schief, und der große Stadtplan ist ganz durcheinander. Welche Straßen waren parallel, welche senkrecht?' },
        aufgaben: { pool: inSzene('rathaus-stadtplan', recipeEntries(['M05-FIG-01', 'M05-FIG-02'], 1)), anzahl: 2 },
      },
      {
        id: 'kirche', art: 'raetsel', auftrag: 'Schau in der Kirche bei Mesner Herrn Glock vorbei.', ziel: { npc: 'npc-kirche' }, zielName: 'Kirche',
        gespraech: { sprecher: 'Mesner Herr Glock', text: 'Psst! Der Sturm hat die Zeiger der Kirchturmuhr verbogen. Ich habe sie abmontiert, hier liegen sie. Lauter seltsame Winkel! Hilf mir, sie zu bestimmen, dann biege ich sie zurück. Danach stellen wir die Uhr auf 4 Uhr, denn um vier läute ich.' },
        aufgaben: { pool: [...inSzene('kirche-uhr', recipeEntries(['M05-WIN-01', 'M05-WIN-02'], 1)), ...kernEintraege(['zh-krumm-uhr'])], anzahl: 2 },
      },
      {
        id: 'linde', art: 'raetsel', auftrag: 'Geh zum Spielplatz an der alten Linde.', ziel: { ort: 'ort-entdeckung-linde' }, zielName: 'Alte Linde',
        gespraech: [
          { sprecher: 'Kind am Spielplatz', text: 'Der Sturm hat unser Klettergerüst verbogen! Früher sah es auf beiden Seiten gleich aus, wie gespiegelt. Jetzt fehlt rechts ein Haltegriff. Hilfst du uns, das wieder hinzubekommen?' },
          { sprecher: 'Kind am Spielplatz', text: 'Nur die alte Linde, die war schon immer schief. Die hat der Sturm nicht kleingekriegt.' },
        ],
        aufgaben: { pool: [...inSzene('spielplatz', recipeEntries(['M06-SYM-02'], 1)), ...kernEintraege(['zh-krumm-griff'])], anzahl: 2 },
      },
      { id: 'bericht', art: 'erkunden', auftrag: 'Erzähl Herrn Winkel auf dem Marktplatz, dass alles wieder gerade ist.', ziel: { lehrkraft: true }, zielName: 'Herr Winkel' },
    ],
    finale: [
      { sprecher: 'Herr Winkel', text: 'Das Wappen hängt gerade. Um 4 Uhr standen die Zeiger der Kirchturmuhr genau im Winkel von 120° zueinander. Und der neue Haltegriff sitzt im Punkt P′(4 | 3), das Klettergerüst ist wieder symmetrisch. Wunderbar!' },
      { sprecher: 'Herr Winkel', text: 'Und die alte Linde? Schief seit dreihundert Jahren und trotzdem fester als alles andere. Hm. Vielleicht muss doch nicht alles ganz gerade sein.' },
      { sprecher: 'Herr Winkel', text: 'Aber das Stadtwappen schon!' },
    ],
  },
  {
    id: 'spezial-frau-zufall',
    lehrkraft: 'frau-zufall',
    titel: 'Der verschwundene Würfel',
    einleitung:
      'Mein Glückswürfel ist weg! Seit zwanzig Jahren lose ich damit im Verein alles aus: wer anfängt, wer welches Trikot bekommt, wer den Kuchen anschneidet. Zufall? Bestimmt nicht, da steckt jemand dahinter! Hilfst du mir, den Fall zu lösen?',
    abschluss: 'Der Würfel ist zurück, und verzaubert war er nicht: nur Zufall!',
    rueckblick:
      'Frau Zufalls Glückswürfel wanderte vom Training ins Freibad und landete am Kiosk, wo er dreimal hintereinander eine Sechs zeigte. Verzaubert war er nicht: Bei 216 möglichen Ergebnissen ist dreimal Sechs selten, aber möglich.',
    offered: true,
    schritte: [
      {
        id: 'training', art: 'raetsel', auftrag: 'Frag Jugendtrainer Herrn Flanke im Vereinsheim nach dem Würfel.', ziel: { npc: 'npc-vereinsheim-jugendtrainer' }, zielName: 'Vereinsheim',
        gespraech: { sprecher: 'Jugendtrainer Herr Flanke', text: 'Der Würfel? Den hatten wir gestern beim Training. Wir haben ausgelost, wer welche Hose und welches Trikot bekommt. Weißt du, wie viele Möglichkeiten es da gibt?' },
        aufgaben: { pool: inSzene('vereinsheim-training', recipeEntries(['M05-KOM-01'], 1)), anzahl: 1 },
      },
      {
        id: 'freibad', art: 'raetsel', auftrag: 'Nach dem Training waren die Kinder im Freibad. Frag Bademeister Herrn Welle.', ziel: { npc: 'npc-freibad' }, zielName: 'Freibad',
        gespraech: { sprecher: 'Bademeister Herr Welle', text: 'Ein Würfel? Im Fundbüro liegt keiner. Gestern war hier viel los, schau dir nur mein Besucherdiagramm an! Hilf mir beim Auswerten, dann überlege ich, wer ihn haben könnte.' },
        aufgaben: { pool: inSzene('freibad-besucher', recipeEntries(['M05-DAT-01'], 1)), anzahl: 2 },
      },
      {
        id: 'kiosk', art: 'liefern', auftrag: 'Herr Welle hat einen Verdacht: Frag Kioskwirtin Frau Pommes.', abholen: { npc: 'npc-freibad-kiosk' }, abholName: 'Kiosk im Freibad', ziel: { lehrkraft: true }, zielName: 'Frau Zufall',
        abholGespraech: [
          { sprecher: 'Kioskwirtin Frau Pommes', text: 'Oh, der gehört Frau Zufall? Den haben die Kinder hier liegen lassen. Ich habe damit Gratis-Eis ausgewürfelt: Bei einer Sechs gibt es eine Kugel umsonst.' },
          { sprecher: 'Kioskwirtin Frau Pommes', text: 'Und stell dir vor: Dreimal hintereinander kam die Sechs! Der Würfel ist verzaubert, sag ich dir. Bring ihn lieber schnell zurück.' },
        ],
        gespraech: { sprecher: 'Frau Zufall', text: 'Mein Glückswürfel! Danke! Aber was höre ich da: dreimal hintereinander eine Sechs? Verzaubert? Das prüfen wir! Erst ein Diagramm zum Warmwerden, davon habe ich immer welche dabei. Dann zählen wir, was bei drei Würfen alles herauskommen kann.' },
      },
      {
        id: 'pruefen', art: 'mathematik', auftrag: 'Prüfe mit Frau Zufall, ob der Würfel verzaubert ist.', ziel: { lehrkraft: true }, zielName: 'Frau Zufall',
        aufgaben: { pool: [...recipeEntries(['M05-DAT-02'], 1), ...kernEintraege(['zh-wuerfel-dreimal'])], anzahl: 2 },
      },
    ],
    finale: [
      { sprecher: 'Frau Zufall', text: 'Bei drei Würfen gibt es 6 · 6 · 6 = 216 mögliche Ergebnisse, und nur eines davon ist dreimal die Sechs. Das ist selten, aber es kann passieren. Ganz ohne Zauberei!' },
      { sprecher: 'Frau Zufall', text: 'Mein Würfel hatte also einfach einen richtig guten Tag. Und ich auch: Ich habe ihn wieder! Den Namen Glückswürfel behält er trotzdem.' },
    ],
  },
];
