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
  readonly npc: InteriorNpcSpec;
}

/**
 * 17 betretbare Gebäude (G-E3: Alte Werkstatt, Labor und Eiskeller bleiben als Schauplätze späterer Spezialmissionen bzw.
 * besonderer Orte geschlossen). Die Türseiten sind so gewählt, dass die Tür zur nächsten Straße bzw. zum Platz zeigt und
 * vom Startpunkt zu Fuß erreichbar ist (Test `interiors.test.ts`).
 */
export const ENTERABLE_BUILDINGS: readonly EnterableBuildingSpec[] = [
  {
    id: 'innen-baeckerei',
    label: 'Bäckerei',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-baeckerei', side: 'S' }],
    npc: { id: 'npc-baeckerei', displayName: 'Bäckerin Frau Krume', greeting: 'Grüß dich! Die Bleche sind frisch aus dem Ofen. Ich teile sie in gleich große Stücke, und dabei kommen jede Menge Brüche heraus.', look: 11 },
  },
  {
    id: 'innen-eisdiele',
    label: 'Eisdiele',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-eisdiele', side: 'N' }],
    npc: { id: 'npc-eisdiele', displayName: 'Eisverkäufer Herr Waffel', greeting: 'Hallo! Eine Kugel, zwei Kugeln oder gleich einen ganzen Becher? Beim Portionieren muss ich viel rechnen.', look: 23 },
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
  },
  {
    id: 'innen-kirche',
    label: 'Kirche',
    template: 'saal',
    doors: [{ buildingId: 'bau-alt-kirche', side: 'N' }],
    npc: { id: 'npc-kirche', displayName: 'Mesner Herr Glock', greeting: 'Psst, nicht so laut! Ich kümmere mich um Glocken, Kerzen und Uhrzeiten. Hilfst du mir beim Messen und Umrechnen?', look: 41 },
  },
  {
    id: 'innen-schule',
    label: 'Schule',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-schule', side: 'S', offset: -24 }],
    npc: { id: 'npc-schule', displayName: 'Hausmeister Herr Besen', greeting: 'Servus! Ich muss neue Böden verlegen und Fußleisten anbringen. Dafür brauche ich Umfang und Flächeninhalt.', look: 52 },
  },
  {
    id: 'innen-bibliothek',
    label: 'Stadtbibliothek',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-bibliothek', side: 'S' }],
    npc: { id: 'npc-bibliothek', displayName: 'Bibliothekarin Frau Seite', greeting: 'Willkommen in der Stadtbibliothek! Bücher, Regale, Ausleihfristen: Hier wird viel gemessen und umgerechnet.', look: 64 },
  },
  {
    id: 'innen-supermarkt',
    label: 'Supermarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-supermarkt', side: 'N' }],
    npc: { id: 'npc-supermarkt', displayName: 'Kassiererin Frau Bon', greeting: 'Hallo! Doppelt so viel Ware, doppelt so hoher Preis? Hilf mir bei Preisen, Mengen und Rabatten.', look: 75 },
  },
  {
    id: 'innen-baumarkt',
    label: 'Baumarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-baumarkt', side: 'N' }],
    npc: { id: 'npc-baumarkt', displayName: 'Verkäufer Herr Dübel', greeting: 'Grüß Gott! Zäune, Fliesen, Bretter: Bei mir wird gemessen, bevor gesägt wird.', look: 88 },
  },
  {
    id: 'innen-lager',
    label: 'Lager',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-lager', side: 'S' }],
    npc: { id: 'npc-lager', displayName: 'Lagerist Herr Palette', greeting: 'Vorsicht, Stapler! Ich packe Kartons und wiege Lieferungen. Rechnest du mit?', look: 93 },
  },
  {
    id: 'innen-autowerkstatt',
    label: 'Autowerkstatt',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-autowerkstatt', side: 'N' }],
    npc: { id: 'npc-autowerkstatt', displayName: 'Mechanikerin Frau Schraube', greeting: 'Hallo! Arbeitszeit, Ersatzteile, Ölmengen: In der Werkstatt hängt alles zusammen.', look: 104 },
  },
  {
    id: 'innen-tankstelle',
    label: 'Tankstelle',
    template: 'laden',
    doors: [{ buildingId: 'bau-ne-tankstelle', side: 'O' }],
    npc: { id: 'npc-tankstelle', displayName: 'Tankwart Herr Zapf', greeting: 'Volltanken bitte? Je mehr Liter, desto höher der Preis. Das rechnen wir gemeinsam aus.', look: 117 },
  },
  {
    id: 'innen-vereinsheim',
    label: 'Vereinsheim',
    template: 'saal',
    doors: [{ buildingId: 'bau-sw-vereinsheim', side: 'O' }],
    npc: { id: 'npc-vereinsheim', displayName: 'Kassier Herr Tor', greeting: 'Servus im Vereinsheim! Tore, Gegentore, Punkte: Die Tabelle steckt voller Plus und Minus.', look: 128 },
  },
  {
    id: 'innen-sporthalle',
    label: 'Sporthalle',
    template: 'halle',
    doors: [{ buildingId: 'bau-sw-sporthalle', side: 'W' }],
    npc: { id: 'npc-sporthalle', displayName: 'Trainerin Frau Pfiff', greeting: 'Auf geht’s! Bevor wir die Linien neu ziehen, brauche ich Umfang und Flächeninhalt der Spielfelder.', look: 139 },
  },
  {
    id: 'innen-freibad',
    label: 'Freibad',
    template: 'laden',
    doors: [{ buildingId: 'bau-sw-freibad-gebaeude', side: 'O' }],
    npc: { id: 'npc-freibad', displayName: 'Bademeister Herr Welle', greeting: 'Hallo! Wassertemperatur, Beckenmaße, Liter: Im Freibad wird ständig gemessen.', look: 150 },
  },
  {
    id: 'innen-scheune',
    label: 'Scheune',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-scheune', side: 'N' }],
    npc: { id: 'npc-scheune', displayName: 'Landwirt Herr Halm', greeting: 'Grüß dich! Meine Felder sind schief und krumm. Hilfst du mir, ihre Flächen zu berechnen?', look: 161 },
  },
  {
    id: 'innen-bauernhof',
    label: 'Bauernhof',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-haupthaus', side: 'N' }],
    npc: { id: 'npc-bauernhof', displayName: 'Bäuerin Frau Acker', greeting: 'Servus auf dem Hof! Beete, Weiden und Anteile der Ernte: Hier wird geteilt und gemessen.', look: 172 },
  },
  {
    id: 'innen-laden',
    label: 'Laden',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-laden-sw', side: 'W' }],
    npc: { id: 'npc-laden', displayName: 'Ladenbesitzerin Frau Groschen', greeting: 'Hereinspaziert! In meinem kleinen Laden zählt jeder Cent, und das Wechselgeld muss stimmen.', look: 183 },
  },
];
