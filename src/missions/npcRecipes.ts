// Aufträge der Aufgaben-NPCs in den betretbaren Gebäuden (GB-3, Entscheidungen G-E1 und G-E4,
// GEBAEUDE_INNENRAEUME.md Abschnitt 4). Vorhandene Generatorfamilien auf Generatorniveau 1, passend zum Gebäude
// ausgewählt (G-E1); nur Titel und Beschreibung beziehen sich auf das Gebäude. Kein Stern (G-E4).
//
// Namen, Begrüßungen und Auftragstexte vom Game Director abgenommen und freigeschaltet („freischalten“, 16.12.2026,
// DECISIONS.md G-F1). Die Aufgaben stammen aus denselben Familien und demselben Niveau wie die Lehrkraft-Aufträge der Stufe 1.

import type { GeneratorId } from '../math/types';
import type { MissionRecipe } from './types';

interface NpcAuftrag {
  readonly npc: string;
  /** Vom Game Director abgenommen und angeboten (G-F1, G-F2). Neue Aufträge bis zur Abnahme ohne das Feld. */
  readonly freigegeben?: true;
  readonly topicId: MissionRecipe['topicId'];
  readonly title: string;
  readonly description: string;
  readonly generators: readonly GeneratorId[];
}

const AUFTRAEGE: readonly NpcAuftrag[] = [
  {
    npc: 'npc-baeckerei',
    freigegeben: true,
    topicId: 'RS-M6-LB1',
    title: 'Blechkuchen und Brüche',
    description: 'Frau Krume teilt ihre Bleche in gleich große Stücke. Kürze und erweitere Brüche, addiere und subtrahiere sie.',
    generators: ['M06-FRAC-01', 'M06-FRAC-02'],
  },
  {
    npc: 'npc-eisdiele',
    freigegeben: true,
    topicId: null,
    title: 'Kugeln, Becher und Anteile',
    description: 'Herr Waffel portioniert Eis: Addiere und subtrahiere Brüche und rechne mit dem Dreisatz.',
    generators: ['M06-FRAC-02', 'M05-GRO-05'],
  },
  {
    npc: 'npc-rathaus',
    freigegeben: true,
    topicId: null,
    title: 'Listen und Stadtpläne',
    description: 'Frau Stempel braucht saubere Rechnungen: Rechne mit ganzen Zahlen nach „Punkt vor Strich“ und arbeite mit dem Maßstab.',
    generators: ['M05-INT-03', 'M05-GRO-04'],
  },
  {
    npc: 'npc-kirche',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: 'Glocken, Kerzen und Zeiten',
    description: 'Herr Glock misst und plant: Rechne Größen in andere Einheiten um und rechne mit Größen.',
    generators: ['M05-GRO-02', 'M05-GRO-03'],
  },
  {
    npc: 'npc-schule',
    freigegeben: true,
    topicId: 'RS-M5-LB5',
    title: 'Böden und Fußleisten',
    description: 'Herr Besen renoviert Räume: Berechne Umfang und Flächeninhalt von Rechtecken und Quadraten.',
    generators: ['M05-GEO-01', 'M05-GEO-02'],
  },
  {
    npc: 'npc-bibliothek',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: 'Bücher und Regalmeter',
    description: 'Frau Seite misst Regale und Fristen: Wähle passende Einheiten und rechne Größen um.',
    generators: ['M05-GRO-01', 'M05-GRO-02'],
  },
  {
    npc: 'npc-supermarkt',
    freigegeben: true,
    topicId: 'RS-M6-LB6',
    title: 'Preise, Mengen und Rabatte',
    description: 'Frau Bon prüft Preise: Erkenne direkte Proportionalität, rechne mit dem Dreisatz und bestimme Prozentangaben.',
    generators: ['M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03'],
  },
  {
    npc: 'npc-baumarkt',
    freigegeben: true,
    topicId: 'RS-M5-LB5',
    title: 'Zäune, Fliesen und Bretter',
    description: 'Herr Dübel misst, bevor gesägt wird: Berechne Umfang und Flächeninhalt, auch von zusammengesetzten Figuren.',
    generators: ['M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03'],
  },
  {
    npc: 'npc-lager',
    freigegeben: true,
    topicId: null,
    title: 'Kartons und Lieferungen',
    description: 'Herr Palette packt und wiegt: Berechne Oberflächeninhalte von Würfeln und Quadern und rechne mit Größen.',
    generators: ['M06-GEO-06', 'M05-GRO-03'],
  },
  {
    npc: 'npc-autowerkstatt',
    freigegeben: true,
    topicId: null,
    title: 'Arbeitszeit und Ersatzteile',
    description: 'Frau Schraube kalkuliert Reparaturen: Rechne mit dem Dreisatz und mit direkt proportionalen Zuordnungen.',
    generators: ['M05-GRO-05', 'M06-PROP-02'],
  },
  {
    npc: 'npc-tankstelle',
    freigegeben: true,
    topicId: null,
    title: 'Liter und Preise',
    description: 'Herr Zapf rechnet beim Tanken mit: Erkenne direkte Proportionalität und rechne mit dem Dreisatz.',
    generators: ['M05-GRO-05', 'M06-PROP-01'],
  },
  {
    npc: 'npc-vereinsheim',
    freigegeben: true,
    topicId: 'RS-M5-LB2',
    title: 'Tore, Punkte und Tabellen',
    description: 'Herr Tor führt die Tabelle: Addiere, subtrahiere, multipliziere und dividiere ganze Zahlen.',
    generators: ['M05-INT-01', 'M05-INT-02'],
  },
  {
    npc: 'npc-sporthalle',
    freigegeben: true,
    topicId: null,
    title: 'Spielfelder und Linien',
    description: 'Frau Pfiff zieht neue Linien: Berechne Umfänge und Flächeninhalte zusammengesetzter Flächen.',
    generators: ['M05-GEO-01', 'M06-GEO-05'],
  },
  {
    npc: 'npc-freibad',
    freigegeben: true,
    topicId: null,
    title: 'Temperaturen und Becken',
    description: 'Herr Welle misst im Freibad: Rechne mit ganzen Zahlen, rechne Größen um und berechne Oberflächeninhalte von Quadern.',
    generators: ['M05-INT-01', 'M05-GRO-02', 'M06-GEO-06'],
  },
  {
    npc: 'npc-scheune',
    freigegeben: true,
    topicId: 'RS-M6-LB3',
    title: 'Schiefe und krumme Felder',
    description: 'Herr Halm vermisst seine Felder: Berechne Flächeninhalte von Dreiecken, Parallelogrammen, Trapezen, Drachenvierecken und Rauten.',
    generators: ['M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04'],
  },
  {
    npc: 'npc-bauernhof',
    freigegeben: true,
    topicId: null,
    title: 'Beete, Weiden und Ernteanteile',
    description: 'Frau Acker teilt ihr Land: Berechne Flächen zusammengesetzter Figuren und kürze oder erweitere Brüche.',
    generators: ['M05-GEO-03', 'M06-FRAC-01'],
  },
  {
    npc: 'npc-laden',
    freigegeben: true,
    topicId: null,
    title: 'Kasse und Wechselgeld',
    description: 'Frau Groschen rechnet an der Kasse: Rechne mit ganzen Zahlen nach „Punkt vor Strich“ und rechne mit Größen.',
    generators: ['M05-INT-03', 'M05-GRO-03'],
  },
  // Weitere Personen mit eigenem Auftrag (G-E5), je Raum eine Kollegin oder ein Kollege. Abgenommen und freigeschaltet (G-F2).
  {
    npc: 'npc-baeckerei-geselle',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: "Mehl, Zucker und Brezen",
    description: "Herr Teig wiegt Zutaten ab und bäckt in großen Mengen: Rechne mit Größen und mit dem Dreisatz.",
    generators: ['M05-GRO-03', 'M05-GRO-05'],
  },
  {
    npc: 'npc-eisdiele-kollegin',
    freigegeben: true,
    topicId: null,
    title: "Eistorten in Stücken",
    description: "Frau Sahne schneidet Eistorten: Kürze und erweitere Brüche und rechne mit Größen.",
    generators: ['M06-FRAC-01', 'M05-GRO-03'],
  },
  {
    npc: 'npc-rathaus-kaemmerer',
    freigegeben: true,
    topicId: 'RS-M5-LB2',
    title: "Einnahmen und Ausgaben",
    description: "Herr Akte prüft den Haushalt der Stadt: Addiere, subtrahiere, multipliziere und dividiere ganze Zahlen.",
    generators: ['M05-INT-01', 'M05-INT-02'],
  },
  {
    npc: 'npc-kirche-organistin',
    freigegeben: true,
    topicId: null,
    title: "Modelle und Fenster",
    description: "Frau Taste baut ein Kirchenmodell und plant Fenster: Arbeite mit dem Maßstab und berechne Flächeninhalte von Drachenvierecken und Rauten.",
    generators: ['M05-GRO-04', 'M06-GEO-04'],
  },
  {
    npc: 'npc-schule-sekretaerin',
    freigegeben: true,
    topicId: null,
    title: "Listen und Stundenpläne",
    description: "Frau Liste ordnet Klassen und Zeiten: Rechne mit ganzen Zahlen nach „Punkt vor Strich“ und rechne Größen um.",
    generators: ['M05-INT-03', 'M05-GRO-02'],
  },
  {
    npc: 'npc-bibliothek-praktikant',
    freigegeben: true,
    topicId: 'RS-M6-LB5',
    title: "Die Rätselecke",
    description: "Herr Index hat Rätsel aus der Rätselecke: Berechne Termwerte und löse einfache Gleichungen.",
    generators: ['M06-ALG-01', 'M06-ALG-03'],
  },
  {
    npc: 'npc-supermarkt-leiter',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: "Lieferscheine prüfen",
    description: "Herr Regal kontrolliert die Lieferung: Rechne mit Größen und mit dem Dreisatz.",
    generators: ['M05-GRO-03', 'M05-GRO-05'],
  },
  {
    npc: 'npc-baumarkt-zuschnitt',
    freigegeben: true,
    topicId: 'RS-M6-LB3',
    title: "Platten im Zuschnitt",
    description: "Frau Leiste sägt Platten zu: Berechne Flächeninhalte von Parallelogrammen und zusammengesetzten Flächen.",
    generators: ['M06-GEO-02', 'M06-GEO-05'],
  },
  {
    npc: 'npc-lager-fahrerin',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: "Touren und Ladung",
    description: "Frau Stapel plant ihre Tour: Rechne Größen um und rechne mit dem Dreisatz.",
    generators: ['M05-GRO-02', 'M05-GRO-05'],
  },
  {
    npc: 'npc-autowerkstatt-azubi',
    freigegeben: true,
    topicId: 'RS-M5-LB4',
    title: "Messwerte ablesen",
    description: "Herr Kolben übt mit Messwerten: Wähle passende Einheiten und rechne Größen um.",
    generators: ['M05-GRO-01', 'M05-GRO-02'],
  },
  {
    npc: 'npc-tankstelle-kassiererin',
    freigegeben: true,
    topicId: null,
    title: "Rabatt an der Kasse",
    description: "Frau Münz rechnet Angebote aus: Bestimme Prozentangaben und rechne mit Größen.",
    generators: ['M06-PROP-03', 'M05-GRO-03'],
  },
  {
    npc: 'npc-vereinsheim-jugendtrainer',
    freigegeben: true,
    topicId: null,
    title: "Spielzeiten und Anteile",
    description: "Herr Flanke teilt Spielzeiten auf: Rechne mit ganzen Zahlen nach „Punkt vor Strich“ und addiere und subtrahiere Brüche.",
    generators: ['M05-INT-03', 'M06-FRAC-02'],
  },
  {
    npc: 'npc-sporthalle-hausmeisterin',
    freigegeben: true,
    topicId: null,
    title: "Matten und Kästen",
    description: "Frau Matte misst Geräte aus: Berechne Flächeninhalte von Rechtecken und Oberflächeninhalte von Würfeln und Quadern.",
    generators: ['M05-GEO-02', 'M06-GEO-06'],
  },
  {
    npc: 'npc-freibad-kiosk',
    freigegeben: true,
    topicId: null,
    title: "Pommes, Eis und Limo",
    description: "Frau Pommes rechnet am Kiosk: Erkenne direkte Proportionalität und rechne mit dem Dreisatz.",
    generators: ['M06-PROP-01', 'M05-GRO-05'],
  },
  {
    npc: 'npc-scheune-helfer',
    freigegeben: true,
    topicId: null,
    title: "Heu und Futter",
    description: "Herr Ballen wiegt und teilt: Rechne mit Größen und kürze oder erweitere Brüche.",
    generators: ['M05-GRO-03', 'M06-FRAC-01'],
  },
  {
    npc: 'npc-bauernhof-sohn',
    freigegeben: true,
    topicId: null,
    title: "Zäune und Hofplan",
    description: "Herr Trecker zieht Zäune und zeichnet den Hof: Berechne Umfänge und arbeite mit dem Maßstab.",
    generators: ['M05-GEO-01', 'M05-GRO-04'],
  },
  {
    npc: 'npc-laden-lieferant',
    freigegeben: true,
    topicId: null,
    title: "Nachschub für den Laden",
    description: "Herr Kiste bringt Ware: Rechne mit direkt proportionalen Zuordnungen und mit dem Dreisatz.",
    generators: ['M06-PROP-02', 'M05-GRO-05'],
  },
];

/** Rezept-ID eines NPC-Auftrags: `<npc-id>-s1`. */
export const npcRecipeId = (npcId: string): string => `${npcId}-s1`;

/** NPC-Aufträge der Stufe 1 (angeboten nach Abnahme, G-F1/G-F2; ohne Stern). */
export const npcMissionRecipes: readonly MissionRecipe[] = AUFTRAEGE.map((a) => ({
  id: npcRecipeId(a.npc),
  type: 'math_challenge',
  providerId: a.npc,
  topicId: a.topicId,
  title: a.title,
  description: a.description,
  stage: 1,
  pool: a.generators.map((generatorId) => ({ generatorId, generatorLevel: 1 })),
  distinctGenerators: false,
  offered: a.freigegeben === true,
  awardsStar: false,
}));
