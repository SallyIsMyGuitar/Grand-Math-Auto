// Betretbare Gebäude Zahlenheims (GB-0/GB-1, Entscheidungen G-E0 bis G-E4, GEBAEUDE_INNENRAEUME.md).
// Reine Daten: welches beschriftete Gebäude über welche Seite betreten wird, welche Raumvorlage der Innenraum nutzt und
// welcher Aufgaben-NPC dort steht. Alle Personen sind fiktiv (N05); Lehrkräfte bleiben im Freien (Z09).

/** Seite des Gebäudegrundrisses, an der die Tür liegt. */
export type DoorSide = 'N' | 'S' | 'O' | 'W';

/** Raumvorlagen der Innenräume (G-E2): wenige Vorlagen für alle Gebäude. */
export type RoomTemplate = 'laden' | 'halle' | 'saal' | 'werkstatt' | 'stall';

/** Aufgaben-NPC eines Innenraums: fiktive Person, Missionsanbieter über `id` (= `MissionRecipe.providerId`). */
export interface InteriorNpcSpec {
  readonly id: string;
  readonly displayName: string;
  readonly greeting: string;
  /** Variante der Passantengrafik (LW-3), nur Darstellung. */
  readonly look: number;
}

/** Ein betretbares Gebäude: ein Innenraum, eine oder mehrere Türen (Rathaus: zwei Gebäudeteile). */
export interface EnterableBuildingSpec {
  /** Stabile ID des Innenraums. */
  readonly id: string;
  /** Anzeigename (= Beschriftung des Gebäudes). */
  readonly label: string;
  readonly template: RoomTemplate;
  /** Türen: Gebäude-ID der Karte (`BuildingSpec.id`), Seite und Versatz aus der Seitenmitte (px, Standard 0). */
  readonly doors: readonly { readonly buildingId: string; readonly side: DoorSide; readonly offset?: number }[];
  /** Haupt-NPC mit Auftrag. */
  readonly npc: InteriorNpcSpec;
  /**
   * Weitere Personen im Raum (G-E5): zuerst eine Kollegin oder ein Kollege mit eigenem Auftrag, dann eine Besucherin oder ein
   * Besucher nur mit Gespräch. Ob jemand einen Auftrag hat, entscheidet allein der Rezeptkatalog (`npcRecipes.ts`).
   */
  readonly extras?: readonly InteriorNpcSpec[];
  /**
   * Besonderer Raum (Spezialmissionen): erst betretbar, wenn dieser Ort im Fortschritt entdeckt ist (Zugangsrätsel gelöst bzw.
   * Ort aufgefunden) oder solange eine Spezialmission in den Raum führt.
   */
  readonly sperrOrt?: string;
}

/**
 * 20 betretbare Gebäude: 17 beschriftete Gebäude mit Aufgaben-NPCs (G-E0) und drei besondere Räume (Alte Werkstatt, Labor,
 * Eiskeller, SM-E1), die erst nach ihrer Entdeckung offen sind. Die Türseiten sind so gewählt, dass die Tür zur nächsten Straße bzw. zum Platz zeigt und
 * vom Startpunkt zu Fuß erreichbar ist (Test `interiors.test.ts`).
 */
export const ENTERABLE_BUILDINGS: readonly EnterableBuildingSpec[] = [
  {
    id: 'innen-baeckerei',
    label: 'Bäckerei',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-baeckerei', side: 'S' }],
    npc: { id: 'npc-baeckerei', displayName: 'Bäckerin Frau Krume', greeting: 'Grüß dich! Die Bleche sind frisch aus dem Ofen. Ich teile sie in gleich große Stücke, und dabei kommen jede Menge Brüche heraus.', look: 11 },
    extras: [
      { id: 'npc-baeckerei-geselle', displayName: "Geselle Herr Teig", greeting: "Morgens um vier geht’s los: Mehl abwiegen, Teig teilen, Preise ausrechnen. Machst du mit?", look: 201 },
      { id: 'npc-baeckerei-kundin', displayName: "Kundin", greeting: "Ich nehme sechs Brezen. Oder doch lieber acht? Hier riecht es einfach zu gut.", look: 212 },
    ],
  },
  {
    id: 'innen-eisdiele',
    label: 'Eisdiele',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-eisdiele', side: 'N' }],
    npc: { id: 'npc-eisdiele', displayName: 'Eisverkäufer Herr Waffel', greeting: 'Hallo! Eine Kugel, zwei Kugeln oder gleich einen ganzen Becher? Beim Portionieren muss ich viel rechnen.', look: 23 },
    extras: [
      { id: 'npc-eisdiele-kollegin', displayName: "Kollegin Frau Sahne", greeting: "Ich schneide die Eistorten. Wie viele Stücke werden das wohl?", look: 223 },
      { id: 'npc-eisdiele-gast', displayName: "Gast", greeting: "Zitrone mit Schokolade? Das ist meine Lieblingskombination!", look: 234 },
    ],
  },
  {
    id: 'innen-rathaus',
    label: 'Rathaus',
    template: 'saal',
    doors: [
      { buildingId: 'bau-alt-rathaus-west', side: 'S' },
      { buildingId: 'bau-alt-rathaus-ost', side: 'S' },
    ],
    npc: { id: 'npc-rathaus', displayName: 'Frau Stempel', greeting: 'Willkommen im Rathaus von Zahlenheim! Ich verwalte Listen, Pläne und Stadtkarten, da muss jede Rechnung stimmen.', look: 37 },
    extras: [
      { id: 'npc-rathaus-kaemmerer', displayName: "Kämmerer Herr Akte", greeting: "Im Haushalt der Stadt gibt es Einnahmen und Ausgaben. Plus und Minus müssen genau stimmen.", look: 245 },
      { id: 'npc-rathaus-buerger', displayName: "Bürger", greeting: "Ich warte auf meinen neuen Ausweis. Nummer 37 ist dran, ich habe die 41.", look: 256 },
    ],
  },
  {
    id: 'innen-kirche',
    label: 'Kirche',
    template: 'saal',
    doors: [{ buildingId: 'bau-alt-kirche', side: 'N' }],
    npc: { id: 'npc-kirche', displayName: 'Mesner Herr Glock', greeting: 'Psst, nicht so laut! Ich kümmere mich um Glocken, Kerzen und Uhrzeiten. Hilfst du mir beim Messen und Umrechnen?', look: 41 },
    extras: [
      { id: 'npc-kirche-organistin', displayName: "Organistin Frau Taste", greeting: "Ich baue ein Modell unserer Kirche und lasse neue Fenster planen. Hilfst du mir beim Zeichnen und Rechnen?", look: 267 },
      { id: 'npc-kirche-besucherin', displayName: "Besucherin", greeting: "Der Turm ist wirklich hoch. Ob man von oben bis zum Weiher schauen kann?", look: 278 },
    ],
  },
  {
    id: 'innen-schule',
    label: 'Schule',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-schule', side: 'S', offset: -24 }],
    npc: { id: 'npc-schule', displayName: 'Hausmeister Herr Besen', greeting: 'Servus! Ich muss neue Böden verlegen und Fußleisten anbringen. Dafür brauche ich Umfang und Flächeninhalt.', look: 52 },
    extras: [
      { id: 'npc-schule-sekretaerin', displayName: "Sekretärin Frau Liste", greeting: "Klassenlisten, Stundenpläne, Elternbriefe: Bei mir muss jede Zahl sitzen.", look: 289 },
      { id: 'npc-schule-schueler', displayName: "Schüler", greeting: "Ich warte auf meinen Bruder. Der hat heute sieben Stunden, ich nur fünf.", look: 300 },
    ],
  },
  {
    id: 'innen-bibliothek',
    label: 'Stadtbibliothek',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-bibliothek', side: 'S' }],
    npc: { id: 'npc-bibliothek', displayName: 'Bibliothekarin Frau Seite', greeting: 'Willkommen in der Stadtbibliothek! Bücher, Regale, Ausleihfristen: Hier wird viel gemessen und umgerechnet.', look: 64 },
    extras: [
      { id: 'npc-bibliothek-praktikant', displayName: "Praktikant Herr Index", greeting: "In der Rätselecke stecken Terme und Gleichungen. Traust du dir das zu?", look: 311 },
      { id: 'npc-bibliothek-leserin', displayName: "Leserin", greeting: "Psst! Ich lese gerade das spannendste Kapitel.", look: 322 },
    ],
  },
  {
    id: 'innen-supermarkt',
    label: 'Supermarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-supermarkt', side: 'N' }],
    npc: { id: 'npc-supermarkt', displayName: 'Kassiererin Frau Bon', greeting: 'Hallo! Doppelt so viel Ware, doppelt so hoher Preis? Hilf mir bei Preisen, Mengen und Rabatten.', look: 75 },
    extras: [
      { id: 'npc-supermarkt-leiter', displayName: "Filialleiter Herr Regal", greeting: "Die Lieferung ist da. Ich muss Mengen und Gewichte prüfen, bevor alles ins Regal kommt.", look: 333 },
      { id: 'npc-supermarkt-kunde', displayName: "Kunde", greeting: "Wo sind hier bloß die Nudeln? Ich laufe schon die dritte Runde.", look: 344 },
    ],
  },
  {
    id: 'innen-baumarkt',
    label: 'Baumarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-baumarkt', side: 'N' }],
    npc: { id: 'npc-baumarkt', displayName: 'Verkäufer Herr Dübel', greeting: 'Grüß Gott! Zäune, Fliesen, Bretter: Bei mir wird gemessen, bevor gesägt wird.', look: 88 },
    extras: [
      { id: 'npc-baumarkt-zuschnitt', displayName: "Frau Leiste vom Zuschnitt", greeting: "Ich säge Platten in jede Form. Dafür brauche ich die Flächeninhalte.", look: 355 },
      { id: 'npc-baumarkt-heimwerker', displayName: "Heimwerker", greeting: "Für mein Gartenhaus brauche ich noch Schrauben. Ziemlich viele Schrauben.", look: 366 },
    ],
  },
  {
    id: 'innen-lager',
    label: 'Lager',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-lager', side: 'S' }],
    npc: { id: 'npc-lager', displayName: 'Lagerist Herr Palette', greeting: 'Vorsicht, Stapler! Ich packe Kartons und wiege Lieferungen. Rechnest du mit?', look: 93 },
    extras: [
      { id: 'npc-lager-fahrerin', displayName: "Fahrerin Frau Stapel", greeting: "Meine Tour hat heute zwölf Stationen. Ladung und Strecke muss ich genau planen.", look: 377 },
      { id: 'npc-lager-azubi', displayName: "Auszubildender", greeting: "Ich lerne gerade, wie man Paletten richtig stapelt. Gar nicht so einfach!", look: 388 },
    ],
  },
  {
    id: 'innen-autowerkstatt',
    label: 'Autowerkstatt',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-autowerkstatt', side: 'N' }],
    npc: { id: 'npc-autowerkstatt', displayName: 'Mechanikerin Frau Schraube', greeting: 'Hallo! Arbeitszeit, Ersatzteile, Ölmengen: In der Werkstatt hängt alles zusammen.', look: 104 },
    extras: [
      { id: 'npc-autowerkstatt-azubi', displayName: "Azubi Herr Kolben", greeting: "Ich lese Messwerte ab und rechne sie um. Das üben wir zusammen!", look: 399 },
      { id: 'npc-autowerkstatt-kundin', displayName: "Kundin", greeting: "Mein Auto quietscht beim Bremsen. Hoffentlich ist es nichts Schlimmes.", look: 410 },
    ],
  },
  {
    id: 'innen-tankstelle',
    label: 'Tankstelle',
    template: 'laden',
    doors: [{ buildingId: 'bau-ne-tankstelle', side: 'O' }],
    npc: { id: 'npc-tankstelle', displayName: 'Tankwart Herr Zapf', greeting: 'Volltanken bitte? Je mehr Liter, desto höher der Preis. Das rechnen wir gemeinsam aus.', look: 117 },
    extras: [
      { id: 'npc-tankstelle-kassiererin', displayName: "Kassiererin Frau Münz", greeting: "Heute gibt es Rabatt auf die Autowäsche. Rechnest du mit mir die Preise aus?", look: 421 },
      { id: 'npc-tankstelle-fahrer', displayName: "Autofahrer", greeting: "Einmal Säule drei, bitte. Und einen Kaffee für unterwegs.", look: 432 },
    ],
  },
  {
    id: 'innen-vereinsheim',
    label: 'Vereinsheim',
    template: 'saal',
    doors: [{ buildingId: 'bau-sw-vereinsheim', side: 'O' }],
    npc: { id: 'npc-vereinsheim', displayName: 'Kassier Herr Tor', greeting: 'Servus im Vereinsheim! Tore, Gegentore, Punkte: Die Tabelle steckt voller Plus und Minus.', look: 128 },
    extras: [
      { id: 'npc-vereinsheim-jugendtrainer', displayName: "Jugendtrainer Herr Flanke", greeting: "Wer spielt wie lange? Ich teile die Spielzeit gerecht auf.", look: 443 },
      { id: 'npc-vereinsheim-fan', displayName: "Vereinsfan", greeting: "Am Sonntag ist das Derby. Da muss ein Sieg her!", look: 454 },
    ],
  },
  {
    id: 'innen-sporthalle',
    label: 'Sporthalle',
    template: 'halle',
    doors: [{ buildingId: 'bau-sw-sporthalle', side: 'W' }],
    npc: { id: 'npc-sporthalle', displayName: 'Trainerin Frau Pfiff', greeting: 'Auf geht’s! Bevor wir die Linien neu ziehen, brauche ich Umfang und Flächeninhalt der Spielfelder.', look: 139 },
    extras: [
      { id: 'npc-sporthalle-hausmeisterin', displayName: "Hausmeisterin Frau Matte", greeting: "Matten, Kästen und Böden: Ich muss wissen, wie viel Fläche alles braucht.", look: 465 },
      { id: 'npc-sporthalle-turnerin', displayName: "Turnerin", greeting: "Noch zehn Rollen vorwärts, dann ist mein Training geschafft.", look: 476 },
    ],
  },
  {
    id: 'innen-freibad',
    label: 'Freibad',
    template: 'laden',
    doors: [{ buildingId: 'bau-sw-freibad-gebaeude', side: 'O' }],
    npc: { id: 'npc-freibad', displayName: 'Bademeister Herr Welle', greeting: 'Hallo! Wassertemperatur, Beckenmaße, Liter: Im Freibad wird ständig gemessen.', look: 150 },
    extras: [
      { id: 'npc-freibad-kiosk', displayName: "Kioskwirtin Frau Pommes", greeting: "Pommes, Eis und Limo: Je mehr Portionen, desto höher der Preis.", look: 487 },
      { id: 'npc-freibad-schwimmer', displayName: "Schwimmer", greeting: "Ich bin heute schon zwanzig Bahnen geschwommen!", look: 498 },
    ],
  },
  {
    id: 'innen-scheune',
    label: 'Scheune',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-scheune', side: 'N' }],
    npc: { id: 'npc-scheune', displayName: 'Landwirt Herr Halm', greeting: 'Grüß dich! Meine Felder sind schief und krumm. Hilfst du mir, ihre Flächen zu berechnen?', look: 161 },
    extras: [
      { id: 'npc-scheune-helfer', displayName: "Helfer Herr Ballen", greeting: "Heuballen wiegen und stapeln, Futter aufteilen: Hilf mir beim Rechnen!", look: 509 },
      { id: 'npc-scheune-katze-besitzerin', displayName: "Nachbarin", greeting: "Hast du hier irgendwo eine getigerte Katze gesehen?", look: 520 },
    ],
  },
  {
    id: 'innen-bauernhof',
    label: 'Bauernhof',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-haupthaus', side: 'N' }],
    npc: { id: 'npc-bauernhof', displayName: 'Bäuerin Frau Acker', greeting: 'Servus auf dem Hof! Beete, Weiden und Anteile der Ernte: Hier wird geteilt und gemessen.', look: 172 },
    extras: [
      { id: 'npc-bauernhof-sohn', displayName: "Hofsohn Herr Trecker", greeting: "Ich ziehe einen neuen Zaun um die Weide und zeichne den Hofplan. Rechnest du mit?", look: 531 },
      { id: 'npc-bauernhof-gast', displayName: "Hofladen-Kundin", greeting: "Die Eier hier sind die besten im ganzen Landkreis.", look: 542 },
    ],
  },
  {
    id: 'innen-laden',
    label: 'Laden',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-laden-sw', side: 'W' }],
    npc: { id: 'npc-laden', displayName: 'Ladenbesitzerin Frau Groschen', greeting: 'Hereinspaziert! In meinem kleinen Laden zählt jeder Cent, und das Wechselgeld muss stimmen.', look: 183 },
    extras: [
      { id: 'npc-laden-lieferant', displayName: "Lieferant Herr Kiste", greeting: "Ich bringe den Nachschub. Mehr Kisten, mehr Gewicht, mehr Kosten.", look: 553 },
      { id: 'npc-laden-stammkunde', displayName: "Stammkunde", greeting: "Ich komme jeden Tag hierher. Frau Groschen kennt mich schon.", look: 564 },
    ],
  },
  // SM-E1: besondere Räume. Gesprächspersonen ohne Auftrag (kein Rezept in `npcRecipes.ts`), fiktiv (N05).
  {
    id: 'innen-alte-werkstatt',
    label: 'Alte Werkstatt',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-verlassene-werkstatt', side: 'W' }],
    sperrOrt: 'ort-besonderer-werkstatt',
    npc: { id: 'npc-alte-werkstatt', displayName: 'Tüftler Herr Rost', greeting: 'Oh, Besuch! Hier stand früher die Werkstatt der Stadt. Ich repariere die alten Maschinen, Schraube für Schraube.', look: 575 },
  },
  {
    id: 'innen-eiskeller',
    label: 'Eiskeller',
    template: 'stall',
    // TG-1: -30 statt -40, damit Fassadenfeld und Vordach der Tür ganz auf der Gebäudewand liegen.
    doors: [{ buildingId: 'bau-so-eiskeller', side: 'W', offset: -30 }],
    sperrOrt: 'ort-besonderer-unterirdisch',
    npc: { id: 'npc-eiskeller', displayName: 'Heimatforscher Herr Frost', greeting: 'Brrr! Früher hat man hier im Winter Eisblöcke eingelagert, damit es im Sommer kühle Getränke gab.', look: 586 },
  },
  {
    id: 'innen-labor',
    label: 'Labor',
    template: 'halle',
    doors: [{ buildingId: 'bau-so-labor', side: 'W', offset: -40 }],
    sperrOrt: 'ort-besonderer-labor',
    npc: { id: 'npc-labor', displayName: 'Laborantin Frau Pipette', greeting: 'Pst, nichts anfassen! Hier forscht Herr Unbekannt an Rätseln, die noch niemand gelöst hat.', look: 597 },
  },
];
