import type { FahrbareArt } from '../../entities/vehicle';
import type { PatternKind } from '../renderModel';
import type { ObstacleKind, Provider, Vec2 } from '../types';

/**
 * WorldSpec v2 (ZH-01): die **eine semantische Quelle** einer Karte. Alles Weitere (v1-Sicht, Collider je Kanal,
 * Index, Darstellungsmodell, Chunks) wird deterministisch daraus abgeleitet und nie unabhängig gepflegt.
 * Koordinaten in Weltpixeln, y wächst nach unten.
 */
export const WORLD_SPEC_SCHEMA_VERSION = 2;

/** Straßenklassen mit Regelbreite (Runde A). Abweichungen nur mit dokumentierter Ausnahme (`rule: 'width'`). */
export type RoadClass = 'haupt' | 'quartier' | 'gewerbe' | 'altstadt' | 'fussgaenger' | 'feldweg';
export const ROAD_CLASSES: readonly RoadClass[] = ['haupt', 'quartier', 'gewerbe', 'altstadt', 'fussgaenger', 'feldweg'];
export const ROAD_CLASS_WIDTH: Readonly<Record<RoadClass, number>> = {
  haupt: 96,
  quartier: 64,
  gewerbe: 80,
  altstadt: 64,
  fussgaenger: 48,
  feldweg: 48,
};
/** Fahrbar = mit dem Fahrzeug befahrbare Straßenklasse; `fussgaenger` ist reine Fußfläche. */
export const ROAD_CLASS_DRIVABLE: Readonly<Record<RoadClass, boolean>> = {
  haupt: true,
  quartier: true,
  gewerbe: true,
  altstadt: true,
  fussgaenger: false,
  feldweg: true,
};

export type AreaKind = 'altstadt' | 'schul_wohnviertel' | 'gewerbegebiet' | 'freizeit_sport' | 'gruener_ortsrand';
export const AREA_KINDS: readonly AreaKind[] = ['altstadt', 'schul_wohnviertel', 'gewerbegebiet', 'freizeit_sport', 'gruener_ortsrand'];

export type TerrainKind =
  | 'gras'
  | 'wald'
  | 'wasser'
  | 'bahn'
  | 'acker'
  | 'huegel'
  // Oberflächen (nie fest, reine Bodendarstellung; Paket 2)
  | 'asphalt'
  | 'pflaster'
  | 'kies'
  | 'schotter'
  | 'sportrasen'
  | 'park'
  | 'hof'
  | 'garten'
  | 'liegewiese'
  | 'baustelle';
export const TERRAIN_KINDS: readonly TerrainKind[] = [
  'gras', 'wald', 'wasser', 'bahn', 'acker', 'huegel',
  'asphalt', 'pflaster', 'kies', 'schotter', 'sportrasen', 'park', 'hof', 'garten', 'liegewiese', 'baustelle',
];

/**
 * Kollisionskanal eines Objekts (ZH-03): `beide` blockiert Fußgänger und Fahrzeuge, `fahrzeug` nur Fahrzeuge
 * (unsichtbare Sperrlinie), `fussgaenger` nur die Spielfigur, `keiner` ist reine Darstellung.
 */
export type CollisionChannel = 'beide' | 'fahrzeug' | 'fussgaenger' | 'keiner';
export const COLLISION_CHANNELS: readonly CollisionChannel[] = ['beide', 'fahrzeug', 'fussgaenger', 'keiner'];

export interface RectSpec {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AreaSpec {
  id: string;
  kind: AreaKind;
  /** Anzeigename des Ortsteils im HUD; ohne Angabe gilt der Name der Gebietsart. */
  name?: string;
  /** Gebiet als Vereinigung achsenparalleler Rechtecke. */
  rects: RectSpec[];
}

export interface TerrainSpec {
  id: string;
  kind: TerrainKind;
  rect: RectSpec;
  /** true: Spielfigur und Fahrzeuge werden blockiert (Wald, Wasser, Bahntrasse …). */
  solid: boolean;
}

/** Gerades Straßen- bzw. Wegsegment, beschrieben über Mittellinie und Ausdehnung entlang der Achse. */
export interface RoadSpec {
  id: string;
  name?: string;
  roadClass: RoadClass;
  /** `h`: Verlauf West–Ost, Mittellinie ist eine y-Koordinate; `v`: Nord–Süd, Mittellinie ist eine x-Koordinate. */
  axis: 'h' | 'v';
  /** Koordinate der Mittellinie quer zur Achse. */
  at: number;
  /** Beginn und Ende entlang der Achse (from < to). */
  from: number;
  to: number;
  /** Breite; nur mit Ausnahme `rule: 'width'` abweichend von der Klassenbreite zulässig. */
  width?: number;
  /** Gehwege beidseitig (Standard) oder keine. */
  sidewalks?: 'both' | 'none';
}

/** Oberfläche eines Platzes (nur Darstellung). */
export type PlazaSurface = 'pflaster' | 'hof' | 'park' | 'sport' | 'bad' | 'wiese';
export const PLAZA_SURFACES: readonly PlazaSurface[] = ['pflaster', 'hof', 'park', 'sport', 'bad', 'wiese'];

/** Bodenmosaik eines Platzes (nur Darstellung): Achsenkreuz mit Teilstrichen oder Jahresringe mit Wurzelsträngen. */
export type PlatzMotiv = 'achsenkreuz' | 'jahresringe';
export const PLATZ_MOTIVE: readonly PlatzMotiv[] = ['achsenkreuz', 'jahresringe'];

/** Stadtstil der Welt: Farben von Boden, Straßen und Plätzen (nur Darstellung). Ohne Angabe gilt der Stil Zahlenheims. */
export type Stadtstil = 'achsenburg' | 'wurzelburg';
export const STADTSTILE: readonly Stadtstil[] = ['achsenburg', 'wurzelburg'];

/** Platz (z. B. Marktplatz). `carFree` verlangt eine Absperrung über `enclosure` (Poller-Linien). */
export interface PlazaSpec {
  id: string;
  name?: string;
  rect: RectSpec;
  /** Oberfläche für die Darstellung (Standard `pflaster`). */
  surface?: PlazaSurface;
  motiv?: PlatzMotiv;
  carFree: boolean;
  /** IDs von `barriers`, die den Platz fahrzeugdicht umschließen. */
  enclosure?: string[];
}

/**
 * Poller-Linie (ZH-03): sichtbare Poller mit Fußgängerlücken (Ziel ≈ 32 px) und einer durchgehenden unsichtbaren
 * Sperrlinie, die ausschließlich Fahrzeuge blockiert. Achsenparallel von `a` nach `b`.
 */
export interface BarrierSpec {
  id: string;
  a: Vec2;
  b: Vec2;
  /** Kantenlänge eines Pollers in px (Standard 8). */
  postSize?: number;
  /** Ziel-Lückenbreite zwischen Pollern in px (Standard 32). */
  gap?: number;
}

/**
 * Baugrundstück (Paket 2/3): semantisch reservierte Fläche eines Gebäudes bzw. einer Gebäudegruppe. Grundstücke
 * überlappen weder einander noch Verkehrsflächen. Im Kartenprototyp trägt jedes Grundstück ein provisorisches Gebäude,
 * das Paket 3 durch die Bebauung ersetzt.
 */
export interface LotSpec {
  id: string;
  name?: string;
  area: AreaKind;
  rect: RectSpec;
  /** Zweck der Reservierung (z. B. `schule`, `wohnhaus`); frei, aber stabil. */
  purpose: string;
}

/**
 * Dachform aus der Draufsicht (Paket 3). Die Formen sind in der senkrechten Vogelperspektive an First, Kehlen und
 * Traufkanten erkennbar: `sattel` (Firstlinie), `walm` (verkürzter First mit Walmflächen), `pult` (First an einer
 * Traufe), `flach` (Attika, Lichtkuppeln) und `zelt` (pyramidale Eindeckung).
 */
export type RoofKind = 'sattel' | 'walm' | 'pult' | 'flach' | 'zelt';
export const ROOF_KINDS: readonly RoofKind[] = ['sattel', 'walm', 'pult', 'flach', 'zelt'];

/** Erkennbare Dach- und Fassadendetails eines Gebäudes (Paket 3), rein darstellend. */
export type BuildingFeature =
  | 'schornstein'
  | 'gaube'
  | 'vordach'
  | 'markise'
  | 'schild'
  | 'uhr'
  | 'kreuz'
  | 'turm'
  | 'lichtkuppel'
  | 'tor'
  | 'silo'
  | 'fahne'
  /** Rundes, gestreiftes Dach (Karussell). */
  | 'rondell'
  /** Aufrecht stehendes Riesenrad auf einem Podest; das Rad dreht sich in der Szene (IM-1). */
  | 'riesenrad'
  /** Schwenkender Ausleger, umlaufender Lichtkegel und Förderband: nur bewegte Teile in der Szene (IM-1). */
  | 'kran'
  | 'leuchtfeuer'
  | 'foerderband'
  /** Dreiflügeliger Rotor über dem Turm. */
  | 'windrad'
  /** Sichtbares Holzfachwerk an der Vorderfassade (Wurzelburg). */
  | 'fachwerk'
  /** Bewachsenes Dach mit Moospolstern (Wurzelburg). */
  | 'moos'
  /** Helle Gesimse, Pilaster und blaue Läden (Achsenburg). */
  | 'gesims'
  /** Kupferkuppel mit Laterne in der Dachmitte (Achsenburg). */
  | 'kuppel';
export const BUILDING_FEATURES: readonly BuildingFeature[] = [
  'schornstein', 'gaube', 'vordach', 'markise', 'schild', 'uhr', 'kreuz', 'turm', 'lichtkuppel', 'tor', 'silo', 'fahne', 'rondell', 'riesenrad', 'kran', 'leuchtfeuer', 'foerderband', 'windrad',
  'fachwerk', 'moos', 'gesims', 'kuppel',
];

/**
 * Semantische Gebäudedaten (Paket 3): ein wiederverwendbares Gebäudemodul (`module`) bestimmt mit Dachform, Farben und
 * Details die Darstellung; die Kollision bleibt der Gebäudegrundriss. Keine Spielfunktion, keine neuen Mechaniken.
 */
export interface BuildingStyle {
  /** Wiederverwendbares Gebäudemodul (Katalogkennung, z. B. `wohnhaus`, `rathaus`). */
  module: string;
  roof: RoofKind;
  /** Fassadenfarbe 0xRRGGBB (sichtbar als Traufkante). */
  wall: number;
  /** Dachfarbe 0xRRGGBB. */
  roofColor: number;
  /** Dachmuster (Darstellung); Standard `ziegel`. */
  pattern?: PatternKind;
  /** Firstrichtung; Standard: entlang der längeren Gebäudeseite. */
  ridge?: 'h' | 'v';
  /** Geschosse (Metadaten für Dokumentation, steuert Anzahl der Schornsteine und Gauben). */
  storeys?: number;
  /** Gebäudeteile entlang des Firsts (1–4): Reihenhauszeilen und Brandmauern, rein darstellend. */
  bays?: number;
  features?: BuildingFeature[];
  /** Beschriftung ausgewählter Gebäude (Z31). */
  label?: string;
}

export interface BuildingSpec {
  id: string;
  /** Grundstück, auf dem das Gebäude steht (muss vollständig darin liegen). */
  lotId?: string;
  /** Gebäudemodul (entspricht `style.module`, sofern gesetzt). */
  typeId?: string;
  rect: RectSpec;
  /** true: provisorischer Grundriss, nicht Teil der freigegebenen Bebauung. */
  provisional?: boolean;
  /** Paket 3: semantische Gebäudedaten für die Darstellung. */
  style?: BuildingStyle;
}

/**
 * Grafische Ausstattung (Paket 3): Bäume, Laternen, Bänke, Marktstände, Brunnen und ähnliche Details. Standardmäßig
 * reine Darstellung (`channel: 'keiner'`); ein Kanal kann ausdrücklich gesetzt werden. Massive Objekte (Brunnen,
 * Marktstände, Bäume, Container …) tragen einen Kollisionskanal und optional eine eigene Kollisionsfläche (`collider`).
 */
export type DecorationKind =
  | 'baum'
  | 'strauch'
  | 'laterne'
  | 'bank'
  | 'marktstand'
  | 'brunnen'
  | 'blumenkuebel'
  | 'fahrradstaender'
  | 'sporttor'
  | 'container'
  | 'palette'
  | 'hecke'
  | 'liege'
  // Spielplatz und Tankstelle (ZH-R11)
  | 'schaukel'
  | 'rutsche'
  | 'wippe'
  | 'sandkasten'
  | 'klettergeruest'
  | 'zapfsaeule'
  | 'tankdach'
  // Wahrzeichen im Wasser (Termstadt, W2-7)
  | 'lastkahn'
  | 'muehlrad'
  /** Sockel eines Hafenkrans; der Ausleger bewegt sich in der Szene (IM-1). */
  | 'hafenkran'
  /**
   * Kulisse. Mit `motiv` malt `src/scenes/chunks/kulissen` das Bild in die Kartenkachel (WL-1); ohne `motiv` ist sie nur das
   * Hindernis (Marktstand, Tisch, Fahrgeschäft), gezeichnet wird in der Szene (TB, AL).
   */
  | 'kulisse';
export const DECORATION_KINDS: readonly DecorationKind[] = [
  'baum', 'strauch', 'laterne', 'bank', 'marktstand', 'brunnen', 'blumenkuebel', 'fahrradstaender', 'sporttor',
  'container', 'palette', 'hecke', 'liege', 'schaukel', 'rutsche', 'wippe', 'sandkasten', 'klettergeruest', 'zapfsaeule', 'tankdach', 'lastkahn', 'muehlrad', 'hafenkran', 'kulisse',
];
/** Ausstattung, die im Wasser liegen darf; die Kollision bleibt die der Wasserfläche. */
export const WASSER_AUSSTATTUNG: readonly DecorationKind[] = ['lastkahn', 'muehlrad', 'hafenkran'];

/**
 * Freihaltebereich um den Spielerstart (px, Radius): Kein Ausstattungsobjekt – auch kein nicht kollidierendes – darf ihn
 * berühren, damit die Spielfigur nie sichtbar in einem Marktstand o. Ä. startet (ZH-R02).
 */
export const PLAYER_START_CLEARANCE = 48;

export interface DecorationSpec {
  id: string;
  kind: DecorationKind;
  /** Sichtbare Fläche (Darstellung). */
  rect: RectSpec;
  /** Kollisionskanal; Standard `keiner` (reine Darstellung, Spielphysik unverändert). */
  channel?: CollisionChannel;
  /**
   * Kollisionsfläche (nur mit Kanal ≠ `keiner`), vollständig innerhalb von `rect`; Standard: `rect`. Erlaubt passende
   * Collider, z. B. nur den Stamm eines Baums statt der Krone (ZH-R02).
   */
  collider?: RectSpec;
  /** Farbvariante 0–9 (deterministisch, rein darstellend). Bäume: 6 Zypresse, 7 Obstblüte, 8 Herbstlaub, 9 Blutbuche. */
  variant?: number;
  /** Nur `kulisse`: Name des Bildes. */
  motiv?: string;
}

/**
 * Ort in der Spielwelt (Paket 3): reservierter Lehrkraftstandort, besonderer Ort oder zusätzlicher Entdeckungsort.
 * Reine Ortsangabe mit Markierung; es gibt keine neue Interaktionsmechanik.
 */
/**
 * Ortsarten. `missionsort` ist ein Schauplatz einer Spezialmission im Freien (z. B. der Laboreingang der Mission „Das
 * Geheimlabor“, K-S); er ist weder ein besonderer Ort (Meisterabzeichen) noch ein freiwilliger Entdeckungsort.
 */
export type PlaceKind = 'lehrkraft' | 'besonderer_ort' | 'entdeckung' | 'missionsort';
export const PLACE_KINDS: readonly PlaceKind[] = ['lehrkraft', 'besonderer_ort', 'entdeckung', 'missionsort'];

export interface PlaceSpec {
  id: string;
  kind: PlaceKind;
  name: string;
  x: number;
  y: number;
  /** Stabile Kennung des zugehörigen Inhalts (z. B. `herr-ziffer`), optional. */
  ref?: string;
  /** Fachbereich bzw. Kurzbeschreibung für Dokumentation und Abenteuerbuch, optional. */
  note?: string;
}

export interface PropSpec {
  id: string;
  kind: ObstacleKind;
  rect: RectSpec;
  /** Kollisionskanal; Standard `beide`. */
  channel?: CollisionChannel;
}

export interface ParkingSpec {
  id: string;
  x: number;
  y: number;
  heading: number;
}

/** Fahrzeugspawn: entweder an einem Parkplatz (Pose wird abgeleitet) oder mit eigener Pose. */
/** F-1: fahrbare Fahrzeugarten in Kartendaten (ohne Angabe Kleinwagen). */
export type DrivableKind = FahrbareArt;

export type VehicleSpec =
  | { id: string; type: 'car'; kind?: DrivableKind; parkingId: string }
  | { id: string; type: 'car'; kind?: DrivableKind; x: number; y: number; heading: number };

/** Wendefläche (Runde B): mindestens 96 × 96 px (`minimal`), regulär 128 × 128 px. */
export interface TurnAreaSpec {
  id: string;
  rect: RectSpec;
  size?: 'regular' | 'minimal';
}

export type ExceptionRule = 'grid' | 'width';
export const EXCEPTION_RULES: readonly ExceptionRule[] = ['grid', 'width'];

/** Ausdrücklich dokumentierte Abweichung von einer Regel (ZH-01): Objekt, Regel, Begründung. */
export interface SpecException {
  ref: string;
  rule: ExceptionRule;
  reason: string;
}

export interface WorldSpecV2 {
  schemaVersion: 2;
  id: string;
  displayName: string;
  /** Kurzer Weltname für den HUD-Titel (O-E3). Fehlt er, zeigt der HUD `displayName` und bei `placeholder` den Prototyp-Hinweis. */
  hudTitle?: string;
  placeholder: boolean;
  width: number;
  height: number;
  /** Planungsraster in px (16). Abweichungen sind nur Hinweise, keine Fehler. */
  grid: number;
  borderThickness: number;
  playerStart: Vec2;
  stadtstil?: Stadtstil;
  /** Gehwegbreite (Standard 24). */
  sidewalkWidth?: number;
  exceptions?: SpecException[];
  areas?: AreaSpec[];
  terrain?: TerrainSpec[];
  roads?: RoadSpec[];
  plazas?: PlazaSpec[];
  barriers?: BarrierSpec[];
  lots?: LotSpec[];
  buildings?: BuildingSpec[];
  /** Grafische Ausstattung (Paket 3). */
  decorations?: DecorationSpec[];
  /** Lehrkraftstandorte, besondere Orte und Entdeckungsorte (Paket 3). */
  places?: PlaceSpec[];
  props?: PropSpec[];
  parking?: ParkingSpec[];
  vehicles?: VehicleSpec[];
  turnAreas?: TurnAreaSpec[];
  /** Lehrkräfte/Terminals (v1-Format); für den technischen Kartenrahmen leer. */
  providers?: Provider[];
}
