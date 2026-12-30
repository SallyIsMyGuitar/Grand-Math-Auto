import { ACCESS_REACH, ENTER_DISTANCE, PLAYER, PROVIDER_REACH } from '../config';
import { createPlayer, stepPlayer, type PlayerState } from '../entities/player';
import { DOOR_OUTSIDE_GAP, ROOM_DOOR_W, deriveInteriors, type Door, type Interior } from '../interiors';
import { createVehicle, stepVehicle, VEHICLE_PARAMS, type VehicleInput, type VehicleState } from '../entities/vehicle';
import { Gespraeche, type Rolle, type Tippziel } from '../characters/gespraeche';
import { STATISTEN } from '../leben/kulissen';
import { buildLaneGraph } from '../traffic/laneGraph';
import { FootballSim } from '../traffic/football';
import { LebenSim, tierSatz } from '../leben';
import { MIA_ID, MIA_NAME, MIA_PLATZ, MIA_RADIUS, Mia } from '../tutorial/mia';
import { MIA_TIPPS } from '../tutorial/texte';
import { BEGEBENHEIT_PREFIX, BEGEBENHEITEN_JE_WELT, Begebenheiten } from '../leben/begebenheiten';
import { MARKET_VISITORS, PEDESTRIAN_COUNT, PEDESTRIAN_RADIUS, PedestrianSim } from '../traffic/pedestrians';
import { VERKAEUFER_RADIUS, marktVerkaeufer, type MarktVerkaeufer } from '../markt/verkaeufer';
import { TRAFFIC_CAR_COUNT, VERKEHRSMISCHUNG, VERKEHR_ANZAHL } from '../traffic/config';
import { buildWalkGraph } from '../traffic/walkGraph';
import { TrafficSim, type TrafficObstacle } from '../traffic/simulation';
import { circleOverlapsAny, segmentClear, type Colliders } from '../world/collision';
import { SEILBAHN_TERRAIN, SeilbahnSim } from '../leben/seilbahn';
import { WELT_IDS, type WeltId } from '../world/welten';
import { flussbett, FlussSim } from '../leben/fluss';
import { ZUGANGS_TUEREN, ortVonZugang, zugangsAnbieter } from '../missions/zugang';
import { POSTEN_PREFIX, SPIELE_JE_WELT, type Pose } from '../belohnung/katalog';
import type { VehicleKind } from '../entities/vehicle';
import type { Einzelklang, Klangart } from '../ton/klaenge';
import type { Provider, ProviderKind, Rect, Vec2 } from '../world/types';
import { belebungsFaktor } from '../world/welten';
import { vehicleHardColliders, vehicleSoftColliders, type WorldMap } from '../world/worldMap';

export type PlayMode = 'onFoot' | 'driving';

/** Eingabe pro Simulationsschritt (aus InputState abgeleitet). */
export interface InputFrame {
  axisX: number;
  axisY: number;
  /** Lenkung im Fahrzeug (-1 links … +1 rechts), nur horizontale Anteile. */
  steer: number;
  /** Interaktion (Tastatur L, Touch untere Taste): seit dem letzten Schritt gedrückt (Flanke). Nur zu Fuß wirksam (Einsteigen, Anbieterinteraktion). */
  action1Pressed: boolean;
  /** Bremse (Tastatur S/↓/K, Touch untere Taste) wird gehalten: im Fahrzeug Bremsen, nach Stillstand bei weiterem Halten Rückwärtsfahren (EXT-01). */
  action1Held: boolean;
  /** Gas (Tastatur W/↑, Touch mittlere Taste) wird gehalten: Beschleunigen im Fahrzeug. */
  action2Held: boolean;
  /** Aussteigen (Tastatur L, Touch obere Taste): seit dem letzten Schritt gedrückt (Flanke). Nur im Fahrzeug und nur im Stillstand wirksam: Aussteigen. */
  action3Pressed: boolean;
  /** Zahl der vollständigen P-Freigaben über alle Eingabequellen. */
  throttleReleaseCount: number;
  /** Zahl der vollständigen L-Freigaben über alle Eingabequellen. */
  brakeReleaseCount: number;
}

export const NO_INPUT: InputFrame = {
  axisX: 0, axisY: 0, steer: 0, action1Pressed: false, action1Held: false, action2Held: false, action3Pressed: false,
  throttleReleaseCount: 0, brakeReleaseCount: 0,
};

/**
 * EXT-01: Dauer (Sekunden), die L nach dem Stillstand weiter gehalten werden muss, bevor das Fahrzeug rückwärts fährt.
 * Verhindert, dass ein Bremsen bis zum Stillstand ohne Pause in die Rückwärtsfahrt übergeht.
 */
export const REVERSE_HOLD_SECONDS = 0.3;

export interface ContextAction {
  slot: 'action1' | 'action2' | 'action3';
  /** Tastaturkürzel, für die Anzeige. */
  key: 'L' | 'W' | 'S';
  label: string;
  enabled: boolean;
}

/** Beschriftung der unteren Aktionstaste je Anbieterart. */
export const PROVIDER_ACTION_LABEL: Record<ProviderKind, string> = { teacher: 'Sprechen', terminal: 'Öffnen', npc: 'Sprechen', passant: 'Sprechen', raetsel: 'Untersuchen' };

/**
 * Türen öffnen beim Draufgehen (T-1, Game Director 16.12.2026): Wer zu Fuß gegen eine Außentür bzw. in die Türöffnung des
 * Innenraums läuft, betritt bzw. verlässt das Gebäude ohne Aktionstaste, wie in klassischen Top-down-Spielen.
 * Auslösung: Steuerrichtung zeigt durch die Tür (Skalarprodukt mit der Türrichtung ≥ `DOOR_PUSH_DOT`) und die Spielfigur
 * steht höchstens `DOOR_TRIGGER` px vor dem Berührpunkt der Tür (Außentür) bzw. in der Türöffnung (Innentür).
 */
export const DOOR_PUSH_DOT = 0.6;
export const DOOR_TRIGGER = 10;

/** LW-6: So lange bleibt eine angesprochene Person nach dem Gespräch noch stehen (Sekunden Spielzeit). */
export const TALK_HOLD_SECONDS = 2.5;

/** LW-6: ID-Präfixe der bewegten Gesprächspartner (nie in Kartendaten oder Missionsrezepten). */
const PASSANT_PREFIX = 'passant:';
const FUSSBALL_PREFIX = 'fussball:';
const TIER_PREFIX = 'tier:';
/** EZ-1: Personengruppen (`LebenSim.personen`) und Personen mit festem Platz (`STATISTEN`). */
const GRUPPEN_PREFIX = 'person:';
const FESTE_PREFIX = 'statist:';
/** EZ-1: Personen aus der Menge stehen hinter Lehrkräften, Aufträgen und Fahrzeugen zurück (Zuschlag auf den Abstand, px). */
const MENGE_ZUSCHLAG = 16;

/**
 * Auswahl bei gleichem Abstand: Fahrzeug vor Lehrkraft bzw. Aufgaben-NPC vor Terminal vor bewegter Person, danach
 * nach ID.
 */
const TIE_RANK = { vehicle: 0, teacher: 1, npc: 1, terminal: 2, raetsel: 2, passant: 4 } as const;

/** Ziel der unteren Aktionstaste zu Fuß. */
export type InteractionTarget =
  | { kind: 'vehicle'; vehicle: VehicleState }
  | { kind: 'provider'; provider: Provider };

interface Candidate {
  target: InteractionTarget;
  dist: number;
  rank: number;
  id: string;
}

/** Nächstes Ziel zuerst; bei Gleichstand Fahrzeug vor Lehrkraft vor Terminal, danach kleinere ID. */
function compareCandidates(a: Candidate, b: Candidate): number {
  return a.dist - b.dist || a.rank - b.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** Bewusst ausgelöste Anbieterinteraktion, die das HUD als Dialog öffnen soll. */
export interface InteractionRequest {
  provider: Provider;
  /** Erste Begegnung mit dieser Lehrkraft in der laufenden Sitzung (Entdeckung). */
  firstDiscovery: boolean;
}

export interface GameCoreOptions {
  /**
   * Automatischer Verkehr (LW-1). Nur für Karten mit semantischer Quelle (WorldSpec v2, d. h. Zahlenheim); Standard aus,
   * damit bestehende Tests und die Diedorf-Fixture unverändert bleiben. Das Spiel schaltet ihn in `createApp` ein.
   */
  traffic?: boolean;
  /** Seed des Verkehrs (Tests). */
  trafficSeed?: string;
  /** Zahl der Verkehrsfahrzeuge (Tests); sonst `VERKEHR_ANZAHL` der Welt. */
  trafficCount?: number;
  /** Fußgänger (LW-3); Standard wie `traffic`. */
  pedestrians?: boolean;
  /** Zahl der Fußgänger (Tests); sonst `PEDESTRIAN_COUNT` mal `belebungsFaktor` der Karte. */
  pedestrianCount?: { sidewalk: number; plaza: number };
  /** Zahl der zusätzlichen Marktbesucher (LW-7, Tests); sonst `MARKET_VISITORS`. */
  marketVisitors?: number;
  /**
   * Betretbare Gebäude (GB-1, G-E0): Innenräume aus dem Gebäudekatalog, sofern die Karte die Gebäude enthält. Standard an;
   * Karten ohne passende Gebäude (Diedorf-Fixture) erhalten ohnehin keine.
   */
  interiors?: boolean;
  /** Fußballspiel auf dem Fußballplatz (LW-5); Standard wie `traffic`. */
  football?: boolean;
  /** BE-1: Traktor und Tiere am Ortsrand; Standard wie `traffic`. */
  leben?: boolean;
  /** BE-4: kleine Begebenheiten der Welt; Standard wie `leben`. */
  begebenheiten?: boolean;
  /** Einführung am Spielanfang: Mia am Marktbrunnen (TU-2, nur Zahlenheim), Begrüßung in den übrigen Spielwelten (P2); Standard aus. */
  mia?: boolean;
  /** Streckenposten der Belohnungsspiele (BS-E1); Standard an, auf den Karten der vier Spielwelten. */
  belohnung?: boolean;
}

/** Halbmesser einer Lehrkraft als Hindernis für den Verkehr (wie die weiche Sperre, ZH-23). */
const TEACHER_OBSTACLE_RADIUS = 8;

/** WR-1: So lange (s) gilt eine Verkehrspause ohne Erneuerung; so weit (px) steht der Verkehr danach mindestens entfernt. */
const VERKEHRSRUHE_S = 0.25;
const VERKEHR_ABSTAND = 120;

/** Spiellogik ohne Phaser-Abhängigkeit (testbar). */
export class GameCore {
  readonly player: PlayerState;
  readonly vehicles: VehicleState[];
  readonly providers: readonly Provider[];
  /** Entdeckte Lehrkräfte der laufenden Sitzung. Bewusst weder gespeichert noch mit XP verknüpft (GAME-05). */
  readonly discoveredTeacherIds = new Set<string>();
  /** SP-6: Türen der Rätselorte (Eiskeller, Labor), nicht in `providers` (Minimap). */
  readonly raetselTueren: readonly Provider[];
  /** SP-6: Orte, deren Zugangsrätsel gelöst ist; ihre Tür ist danach nicht mehr ansprechbar. Vom Fortschritt gesetzt. */
  readonly geloesteRaetsel = new Set<string>();
  /** EZ-1: im Fortschritt entdeckte Orte; Fußgänger geben nur Hinweise auf noch unentdeckte. */
  readonly entdeckteOrte = new Set<string>();
  /** EZ-1: Wer in dieser Welt was erzählt, samt Gesprächsstand der Sitzung. */
  readonly gespraeche: Gespraeche;
  /** EZ-1: Ziele der Hinweise von Fußgängern. */
  private readonly tippOrte: readonly Tippziel[];
  /** EZ-1: Mit Personen an Ständen spricht man über die Theke hinweg; nur Gebäude trennen. */
  private readonly hauswaende: Colliders;
  /** SM-E1: Innenräume, deren Tür verschlossen bleibt (besondere Räume vor ihrer Entdeckung). Von der Anwendung gesetzt. */
  readonly gesperrteRaeume = new Set<string>();
  mode: PlayMode = 'onFoot';
  activeVehicleId: string | null = null;
  /** Wird true, solange die Spielfigur oder das Fahrzeug ein Hindernis berührt. */
  touchingObstacle = false;
  /**
   * Gas gesperrt: P war beim Einsteigen bereits aktiv. Die Sperre endet erst, wenn P (alle Quellen) einmal
   * vollständig losgelassen wurde; Autorepeat erzeugt kein Loslassen und hebt sie daher nicht auf (R04).
   */
  private throttleLockedAt: number | null = null;
  /**
   * Bremse/Rückwärts gesperrt: L war beim Einsteigen bereits aktiv (das Einsteigen geschieht mit L). Die Sperre endet erst,
   * wenn L (alle Quellen) einmal vollständig losgelassen wurde (EXT-01, analog zu P).
   */
  private brakeLockedAt: number | null = null;
  /** Sekunden, die L bei Stillstand oder Rückwärtsrollen ununterbrochen gehalten wird (ohne P); steuert den Rückwärtsgang. */
  private reverseHold = 0;
  /**
   * Freigabezähler von L beim letzten Fahrschritt (ZH-R18). Ändert er sich, wurde L (alle Quellen) seitdem vollständig
   * losgelassen, auch wenn es vor dem nächsten Schritt schon wieder gedrückt ist (Pause, Reset, schnelles Neudrücken):
   * Die Haltezeit beginnt dann neu.
   */
  private lastBrakeReleaseCount = 0;
  /** Ausgelöste, vom HUD noch nicht übernommene Interaktion. Solange sie ansteht, läuft die Simulation nicht weiter. */
  private pendingInteraction: InteractionRequest | null = null;

  /** WR-1: Restzeit der Verkehrspause (s) und Fahrzeuge der Computergegner. */
  private ruheRest = 0;
  private rennKoerper: readonly { x: number; y: number; r: number }[] = [];
  /** Automatischer Verkehr (LW-1); null ohne Verkehr. */
  readonly traffic: TrafficSim | null;
  /** Fußgänger (LW-3); null ohne Fußgänger. */
  readonly pedestrians: PedestrianSim | null;
  /** Marktverkäuferinnen und -verkäufer (LW-7), Anbieterart `npc`; leer ohne Marktplatz. Nicht in `providers` (Minimap). */
  readonly marketVendors: readonly MarktVerkaeufer[];
  /** Betretbare Innenräume (GB-1), leer ohne passende Gebäude. */
  readonly interiors: readonly Interior[];
  /** Aktueller Innenraum oder null im Freien. */
  interiorId: string | null = null;
  /** Tür, durch die der aktuelle Innenraum betreten wurde (Rückkehrposition). */
  private enteredDoor: Door | null = null;
  /** T-1: Steuerrichtung beim letzten Türdurchgang; solange sie gehalten wird, löst keine Tür aus. */
  private doorLockDir: Vec2 | null = null;
  /** Fußballspiel (LW-5); null ohne Fußballplatz oder ohne Option. */
  readonly football: FootballSim | null;
  /** BE-1: Traktor und Tiere am Ortsrand; null ohne Kartenquelle oder ohne Option. */
  readonly leben: LebenSim | null;
  /** W3-6: Standseilbahn; null auf Karten ohne Trasse. */
  readonly seilbahn: SeilbahnSim | null;
  /** IM-2: Fähre und Boote auf dem Fluss; null auf Karten ohne Fluss. */
  readonly fluss: FlussSim | null;
  /** BE-4: kleine Begebenheiten mit ihren Personen; null auf Testkarten oder ohne Option. */
  readonly begebenheiten: Begebenheiten | null;
  /** TU-2: Mia führt durch die Einführung und gibt danach Tipps; null ohne Option. */
  readonly mia: Mia | null;
  /** P2: Welt mit Begrüßung und erstem Ziel statt Mia; null in Zahlenheim, auf Testkarten oder ohne Option. */
  readonly begruessung: WeltId | null;
  /** BS-E1: Streckenposten der Belohnungsspiele (Anbieterart `npc`), nicht in `providers`. Leer auf Testkarten. */
  readonly belohnungsPosten: readonly Provider[];
  /** BS-E1: Hörer nach jedem ausgeführten Simulationsschritt (Belohnungsspiele zählen in Simulationszeit). */
  readonly schrittHoerer = new Set<(dt: number) => void>();
  /** TO-1: Hörer beim Ansprechen einer Person, eines Tiers oder eines Orts (Anbieter-ID). */
  readonly gespraechHoerer = new Set<(id: string) => void>();
  /** TO-4: Hörer für Klänge, die Spielmechaniken über `klang` auslösen. */
  readonly klangHoerer = new Set<(name: Einzelklang, art?: Klangart) => void>();

  constructor(readonly map: WorldMap, options: GameCoreOptions = {}) {
    this.player = createPlayer(map.data.spawn.x, map.data.spawn.y);
    this.vehicles = map.data.vehicles.map((v) => createVehicle(v.id, v.x, v.y, v.heading, v.kind ?? 'kleinwagen'));
    this.providers = map.data.providers;
    const spec = map.spec;
    this.gespraeche = Gespraeche.fuer(spec?.id);
    this.tippOrte = (spec?.places ?? []).filter((p) => this.gespraeche.daten.orte[p.id]).map(({ id, x, y }) => ({ id, x, y }));
    this.hauswaende = (spec?.buildings ?? []).map((b) => b.rect);
    this.marketVendors = marktVerkaeufer(spec, map.data.providers, map.playerColliders);
    this.raetselTueren = ZUGANGS_TUEREN.flatMap((t) => {
      const ort = spec?.places?.find((p) => p.id === t.ortId);
      return ort ? [{ id: zugangsAnbieter(t.ortId), kind: 'raetsel' as const, displayName: t.name, x: ort.x, y: ort.y, greeting: t.text, concealed: true }] : [];
    });
    this.mia = options.mia && spec?.id === 'zahlenheim' ? new Mia() : null;
    const r = VERKAEUFER_RADIUS;
    const vendorRects = this.marketVendors.map(({ provider: p }) => ({ x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r }));
    // W2-2: größere Welten erhalten mehr Fußgänger (Verkehr je Welt fest: `VERKEHR_ANZAHL`); für Zahlenheim ist der Faktor genau 1.
    const belebung = belebungsFaktor(map.data.width, map.data.height);
    if (this.mia) vendorRects.push({ x: MIA_PLATZ.x - r, y: MIA_PLATZ.y - r, w: 2 * r, h: 2 * r });
    const welt = WELT_IDS.find((w) => w === spec?.id);
    this.begruessung = options.mia && welt && !this.mia ? welt : null;
    const lanes = spec && (options.traffic || options.pedestrians) ? buildLaneGraph(spec) : null;
    this.traffic = options.traffic && lanes ? new TrafficSim(lanes, options.trafficSeed, options.trafficCount ?? (welt ? VERKEHR_ANZAHL[welt] : TRAFFIC_CAR_COUNT), VERKEHRSMISCHUNG[welt ?? 'zahlenheim']) : null;
    const withPeople = options.pedestrians ?? options.traffic ?? false;
    this.pedestrians = withPeople && spec && lanes
      ? new PedestrianSim(buildWalkGraph(lanes, spec, map.playerColliders), spec.plazas ?? [], spec.areas ?? [], map.playerColliders,
        options.trafficSeed ? `${options.trafficSeed}-fussgaenger` : undefined, options.pedestrianCount ?? { sidewalk: Math.round(PEDESTRIAN_COUNT.sidewalk * belebung), plaza: Math.round(PEDESTRIAN_COUNT.plaza * belebung) },
        { plazaId: 'markt', visitors: options.marketVisitors ?? MARKET_VISITORS, blockers: vendorRects })
      : null;
    const field = (options.football ?? options.traffic ?? false) ? spec?.plazas?.find((p) => p.id === 'fussballplatz') : undefined;
    this.football = field ? new FootballSim(field.rect, options.trafficSeed ? `${options.trafficSeed}-fussball` : undefined) : null;
    this.leben = (options.leben ?? options.traffic ?? false) && spec ? new LebenSim(spec, map.playerColliders, options.trafficSeed ? `${options.trafficSeed}-leben` : undefined) : null;
    this.begebenheiten = (options.begebenheiten ?? options.leben ?? options.traffic ?? false) && welt ? new Begebenheiten(BEGEBENHEITEN_JE_WELT[welt]) : null;
    const trasse = spec?.terrain?.find((t) => t.id === SEILBAHN_TERRAIN)?.rect;
    this.seilbahn = trasse ? new SeilbahnSim(trasse) : null;
    const bett = flussbett(spec);
    this.fluss = bett ? new FlussSim(bett, this.leben !== null) : null;
    this.interiors = options.interiors === false ? [] : deriveInteriors(spec).interiors;
    this.belohnungsPosten = options.belohnung !== false && welt
      ? SPIELE_JE_WELT[welt].map((b) => ({ id: POSTEN_PREFIX + b.id, kind: 'npc' as const, displayName: b.postenName, x: b.posten.x, y: b.posten.y, greeting: b.einleitung }))
      : [];
  }

  /**
   * BS-E1: stellt ein Fahrzeug der Art an der Startposition bereit und setzt die Spielfigur hinein (nur zu Fuß im Freien).
   * Genommen wird das nächstgelegene Fahrzeug dieser Art; es bleibt danach dort, wo die Fahrt endet. Liefert seine ID.
   */
  inFahrzeugSetzen(kind: VehicleKind, pose: Pose): string | null {
    if (this.mode !== 'onFoot' || this.interiorId !== null || this.faehrtMit) return null;
    const passend = this.vehicles.filter((v) => v.kind === kind);
    if (passend.length === 0) return null;
    const d = (v: VehicleState): number => Math.hypot(v.x - pose.x, v.y - pose.y);
    const v = passend.reduce((a, b) => (d(b) < d(a) || (d(b) === d(a) && b.id < a.id) ? b : a));
    v.x = pose.x;
    v.y = pose.y;
    v.heading = pose.heading;
    v.speed = 0;
    this.mode = 'driving';
    this.activeVehicleId = v.id;
    this.player.x = v.x;
    this.player.y = v.y;
    this.player.facing = v.heading;
    this.throttleLockedAt = null;
    this.brakeLockedAt = null;
    this.reverseHold = 0;
    this.touchingObstacle = false;
    return v.id;
  }

  /** BS-2: stellt die Spielfigur für ein Belohnungsspiel zu Fuß an die Startposition (nur zu Fuß im Freien). */
  zuFussStellen(pose: Pose): boolean {
    if (this.mode !== 'onFoot' || this.interiorId !== null || this.faehrtMit) return false;
    this.player.x = pose.x;
    this.player.y = pose.y;
    this.player.facing = pose.heading;
    return true;
  }

  /** TO-4: Spielmechaniken lösen hier einen Klang aus (z. B. `einsammeln`, `countdown`); ohne Ton geschieht nichts. */
  klang(name: Einzelklang, art?: Klangart): void {
    for (const h of [...this.klangHoerer]) h(name, art);
  }

  /** Aktueller Innenraum (null im Freien). */
  get currentInterior(): Interior | null {
    return this.interiorId === null ? null : (this.interiors.find((i) => i.id === this.interiorId) ?? null);
  }

  /** Kollision der Spielfigur zu Fuß: im Innenraum dessen Wände und Einrichtung, sonst die Karte. */
  private footColliders(): Colliders {
    return this.currentInterior?.colliders ?? this.map.playerColliders;
  }

  /** Was ein Gespräch verhindert: im Freien alles außer Pollern (über sie hinweg spricht man), im Innenraum alles. */
  private gespraechsColliders(): Colliders {
    return this.currentInterior?.colliders ?? this.map.sichtColliders ?? this.map.playerColliders;
  }

  /** Alle NPCs aller Innenräume (GB-2, G-E5). */
  get interiorProviders(): Provider[] {
    return this.interiors.flatMap((i) => i.people.map((p) => p.provider));
  }

  /** Alle Außentüren. */
  get doors(): Door[] {
    return this.interiors.flatMap((i) => i.doors);
  }

  /** Position auf der Karte: im Innenraum der Türpunkt, durch den er betreten wurde (Minimap). */
  overworldPosition(): Vec2 {
    if (this.interiorId !== null && this.enteredDoor) return { ...this.enteredDoor.outside };
    return { x: this.player.x, y: this.player.y };
  }

  /**
   * T-1: Tür beim Draufgehen. Nach jedem Durchgang bleibt die Automatik gesperrt, bis die Steuerung losgelassen oder deutlich
   * in eine andere Richtung gelenkt wird; so führt eine weiter gehaltene Richtung nicht sofort wieder hinaus bzw. hinein.
   */
  private autoDoor(ax: number, ay: number): void {
    const len = Math.hypot(ax, ay);
    if (len < 0.3) {
      this.doorLockDir = null;
      return;
    }
    const dx = ax / len;
    const dy = ay / len;
    if (this.doorLockDir) {
      if (dx * this.doorLockDir.x + dy * this.doorLockDir.y >= DOOR_PUSH_DOT) return;
      this.doorLockDir = null;
    }
    const inside = this.currentInterior;
    if (inside) {
      // IR-2: Innentür in der Wand auf der Seite der Außentür; hinaus geht es in Richtung `exitDir`.
      const e = inside.exitDir;
      if (dx * e.x + dy * e.y < DOOR_PUSH_DOT) return;
      const rx = this.player.x - inside.exit.x;
      const ry = this.player.y - inside.exit.y;
      // Quer zur Tür innerhalb der Öffnung, längs bis an die Türöffnung herangelaufen.
      if (Math.abs(rx * e.y - ry * e.x) > ROOM_DOOR_W / 2) return;
      if (rx * e.x + ry * e.y < -1) return;
      if (this.leaveInterior()) this.doorLockDir = { x: dx, y: dy };
      return;
    }
    for (const door of this.doors) {
      // Richtung in das Gebäude hinein = entgegen der Blickrichtung beim Verlassen.
      const nx = -Math.cos(door.outsideFacing);
      const ny = -Math.sin(door.outsideFacing);
      if (dx * nx + dy * ny < DOOR_PUSH_DOT) continue;
      // Berührpunkt: Spielfigur steht mit ihrem Radius an der Gebäudekante vor dem Türblatt.
      const tx = door.outside.x + nx * DOOR_OUTSIDE_GAP;
      const ty = door.outside.y + ny * DOOR_OUTSIDE_GAP;
      if (Math.hypot(this.player.x - tx, this.player.y - ty) > DOOR_TRIGGER) continue;
      if (this.enterInterior(door)) this.doorLockDir = { x: dx, y: dy };
      return;
    }
  }

  /** Betreten durch eine Außentür (nur zu Fuß, im Freien). */
  enterInterior(door: Door): boolean {
    const interior = this.interiors.find((i) => i.id === door.interiorId);
    if (!interior || this.mode !== 'onFoot' || this.interiorId !== null || this.gesperrteRaeume.has(interior.id)) return false;
    this.interiorId = interior.id;
    this.enteredDoor = door;
    this.player.x = interior.entry.x;
    this.player.y = interior.entry.y;
    // IR-2: Blick in den Raum, also in dieselbe Richtung, in der die Spielfigur durch die Außentür ging.
    this.player.facing = Math.atan2(-interior.exitDir.y, -interior.exitDir.x);
    this.touchingObstacle = false;
    return true;
  }

  /** Verlassen durch die Innentür: zurück vor die Tür, durch die der Raum betreten wurde. */
  leaveInterior(): boolean {
    const interior = this.currentInterior;
    if (!interior) return false;
    const door = this.enteredDoor ?? interior.doors[0];
    this.interiorId = null;
    this.enteredDoor = null;
    if (door) {
      this.player.x = door.outside.x;
      this.player.y = door.outside.y;
      this.player.facing = door.outsideFacing;
    }
    this.touchingObstacle = false;
    return true;
  }

  get activeVehicle(): VehicleState | null {
    if (this.activeVehicleId === null) return null;
    return this.vehicles.find((v) => v.id === this.activeVehicleId) ?? null;
  }

  step(dt: number, input: InputFrame): void {
    // Eine ausgelöste Interaktion hält die Welt an, bis das HUD sie übernommen hat (auch innerhalb desselben Bildes).
    if (this.pendingInteraction) return;
    const wasDriving = this.mode === 'driving';
    if (input.action1Pressed) {
      if (this.mode === 'onFoot') {
        const target = this.getInteractionTarget();
        if (target?.kind === 'provider') {
          this.beginInteraction(target.provider);
          return;
        }
        // Ein beim Einsteigen bereits gehaltenes P ist kein bewusstes Gas (R04), ein gehaltenes L keine bewusste Bremse/Rückwärts (EXT-01).
        if (target?.kind === 'vehicle' && this.tryEnter()) {
          this.throttleLockedAt = input.action2Held ? input.throttleReleaseCount : null;
          this.brakeLockedAt = input.action1Held ? input.brakeReleaseCount : null;
          this.reverseHold = 0;
          this.lastBrakeReleaseCount = input.brakeReleaseCount;
        }
      }
      // Im Fahrzeug hat L keine Flankenwirkung mehr (EXT-01): Aussteigen liegt allein auf E.
    }
    // E gilt nur, wenn das Fahrzeug schon zu Beginn dieses Schritts gefahren wurde (kein Aussteigen im Einsteigeschritt),
    // und nur im Stillstand mit freiem Ausstieg (tryExit prüft beides). Die Flanke wird nie vorgehalten.
    if (wasDriving && input.action3Pressed) this.tryExit();

    const vehicle = this.activeVehicle;
    if (this.mode === 'driving' && vehicle) {
      if (!input.action2Held || this.throttleLockedAt !== input.throttleReleaseCount) this.throttleLockedAt = null;
      if (!input.action1Held || this.brakeLockedAt !== input.brakeReleaseCount) this.brakeLockedAt = null;
      const driveInput = this.driveInput(vehicle, input, dt);
      this.touchingObstacle = stepVehicle(vehicle, driveInput, dt, vehicleHardColliders(this.map), VEHICLE_PARAMS[vehicle.kind], this.softColliders());
      this.player.x = vehicle.x;
      this.player.y = vehicle.y;
      this.player.facing = vehicle.heading;
    } else if (this.faehrtMit) {
      this.touchingObstacle = false;
    } else {
      this.touchingObstacle = stepPlayer(this.player, input.axisX, input.axisY, dt, this.footColliders());
      if (this.interiorId === null && this.pushPlayerOutOf(this.dynamicBodies())) this.touchingObstacle = true;
      this.autoDoor(input.axisX, input.axisY);
      const len = Math.hypot(input.axisX, input.axisY);
      if (this.interiorId === null && !this.doorLockDir && len >= 0.3) {
        this.seilbahn?.einsteigen(this.player, input.axisX / len);
        this.fluss?.einsteigen(this.player, input.axisY / len);
      }
    }
    this.seilbahnSchritt(dt);
    this.flussSchritt(dt);
    // Im Innenraum ist die Spielfigur für Fußgänger, Fußballer und Verkehr nicht vorhanden (die Welt läuft weiter).
    const onFoot = this.mode === 'onFoot' && this.interiorId === null && !this.faehrtMit ? { x: this.player.x, y: this.player.y, r: PLAYER.radius } : null;
    this.pedestrians?.step(dt, onFoot, this.vehicleCircles());
    this.football?.step(dt, onFoot);
    this.mia?.step(dt, onFoot);
    this.leben?.step(dt, onFoot, this.lebenHindernisse(onFoot), this.interiorId === null ? { x: this.player.x, y: this.player.y } : null);
    if (this.verkehrRuht) this.verkehrsruhe(dt);
    else this.traffic?.step(dt, this.trafficObstacles());
    if (this.interiorId === null) this.begebenheiten?.update(this.player.x, this.player.y);
    for (const h of [...this.schrittHoerer]) h(dt);
  }

  /**
   * WR-1: Straßen für ein Rennen freihalten. Der Verkehr macht Pause und ist weder zu sehen noch im Weg; `koerper` (Fahrzeuge
   * der Computergegner) halten Fußgänger am Überweg auf. Gilt nur kurz und wird während eines Rennens in jedem Schritt erneuert.
   */
  verkehrAnhalten(koerper: readonly { x: number; y: number; r: number }[] = []): void {
    this.ruheRest = VERKEHRSRUHE_S;
    this.rennKoerper = koerper;
  }

  get verkehrRuht(): boolean {
    return this.ruheRest > 0;
  }

  /** Die Pause endet erst, wenn kein Verkehrsfahrzeug mehr dort steht, wo gerade die Spielfigur ist. */
  private verkehrsruhe(dt: number): void {
    this.ruheRest = Math.max(0, this.ruheRest - dt);
    if (this.ruheRest > 0) return;
    this.rennKoerper = [];
    const nah = this.traffic?.cars.some((c) => Math.hypot(c.x - this.player.x, c.y - this.player.y) < VERKEHR_ABSTAND) ?? false;
    if (nah) this.ruheRest = VERKEHRSRUHE_S;
  }

  /** Sitzt die Spielfigur gerade in der Standseilbahn? */
  get inSeilbahn(): boolean {
    return this.seilbahn?.fahrgast != null;
  }

  /** Fährt die Spielfigur gerade mit Standseilbahn oder Fähre? Dann ruhen Steuerung und Interaktionen bis zum Ausstieg. */
  get faehrtMit(): boolean {
    return this.inSeilbahn || (this.fluss?.fahrgast ?? false);
  }

  private flussSchritt(dt: number): void {
    const fluss = this.fluss;
    if (!fluss) return;
    const ufer = fluss.step(dt, this.mode === 'onFoot' && this.interiorId === null ? this.player : null);
    if (fluss.fahrgast) {
      const f = fluss.faehre();
      this.player.x = f.x - 6;
      this.player.y = f.y;
      this.player.facing = fluss.lage === 0 || fluss.richtung > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (ufer) {
      const a = fluss.anleger(ufer);
      this.player.x = a.x;
      this.player.y = a.y;
      this.player.facing = ufer === 'nord' ? -Math.PI / 2 : Math.PI / 2;
      // Weiter gehaltene Richtung zum Wasser führt nicht sofort zurück auf die Fähre (wie bei den Türen, T-1).
      this.doorLockDir = { x: 0, y: ufer === 'nord' ? 1 : -1 };
    }
  }

  private seilbahnSchritt(dt: number): void {
    const bahn = this.seilbahn;
    if (!bahn) return;
    const station = bahn.step(dt);
    if (bahn.fahrgast !== null) {
      const w = bahn.wagen()[bahn.fahrgast];
      this.player.x = w.x;
      this.player.y = w.y;
      this.player.facing = -Math.PI / 2;
    } else if (station) {
      const b = bahn.bahnsteig(station);
      this.player.x = b.x;
      this.player.y = b.y;
      this.player.facing = Math.PI;
      // Weiter gehaltenes „nach rechts“ führt nicht sofort wieder in den Wagen (wie bei den Türen, T-1).
      this.doorLockDir = { x: 1, y: 0 };
    }
  }

  /** Kreise aller Fahrzeuge (Verkehr, gesteuertes und abgestellte Fahrzeuge) für die Fußgänger. */
  private vehicleCircles(): { x: number; y: number; r: number }[] {
    const out = this.traffic && !this.verkehrRuht ? this.traffic.bodyCircles() : [...this.rennKoerper];
    for (const v of this.vehicles) {
      const r = VEHICLE_PARAMS[v.kind].width / 2;
      const half = VEHICLE_PARAMS[v.kind].length / 2 - r;
      for (const off of [-half, 0, half]) out.push({ x: v.x + Math.cos(v.heading) * off, y: v.y + Math.sin(v.heading) * off, r });
    }
    return out;
  }

  /** BE-1: Wofür der Traktor anhält: Spielfigur zu Fuß, alle Fahrzeuge der Spielfigur und die Tiere. */
  private lebenHindernisse(onFoot: { x: number; y: number; r: number } | null): { x: number; y: number; r: number }[] {
    const out = onFoot ? [onFoot] : [];
    for (const v of this.vehicles) out.push({ x: v.x, y: v.y, r: VEHICLE_PARAMS[v.kind].length / 2 });
    if (this.leben) out.push(...this.leben.tiere.kreise(), ...this.leben.personen.kreise());
    return out;
  }

  /** Bewegte Körper, aus denen die Spielfigur zu Fuß herausgeschoben wird: Verkehrsfahrzeuge, Fußgänger und Fußballer. */
  private dynamicBodies(): { x: number; y: number; r: number }[] {
    const vendors = this.marketVendors.map(({ provider: p }) => ({ x: p.x, y: p.y, r: VERKAEUFER_RADIUS }));
    for (const b of this.begebenheiten?.personen ?? []) vendors.push({ x: b.person.x, y: b.person.y, r: VERKAEUFER_RADIUS });
    if (this.mia) vendors.push({ x: this.mia.x, y: this.mia.y, r: MIA_RADIUS });
    return [...(this.verkehrRuht ? [] : (this.traffic?.bodyCircles() ?? [])), ...(this.pedestrians?.circles() ?? []), ...(this.football?.circles() ?? []), ...(this.leben?.kreise() ?? []), ...vendors];
  }

  /**
   * Weiche Sperren des gesteuerten Fahrzeugs: Lehrkräfte (H-1) und Verkehrsfahrzeuge (Z20: Abbremsen bzw. Anhalten ohne Schaden,
   * ohne Rückprall). Ohne Verkehr unverändert die Sperren der Karte.
   */
  private softColliders(): Colliders | undefined {
    const soft = vehicleSoftColliders(this.map);
    if (!this.traffic && !this.pedestrians && !this.leben && !this.mia) return soft;
    const base: readonly Rect[] = soft === undefined ? [] : 'rects' in soft ? soft.rects : soft;
    return [...base, ...(this.verkehrRuht ? [] : (this.traffic?.carRects() ?? [])), ...(this.pedestrians?.barrierRects() ?? []), ...(this.leben?.rechtecke() ?? []), ...this.miaRechteck()];
  }

  /** TU-2: Fahrzeuge halten vor Mia an wie vor einer Lehrkraft. */
  private miaRechteck(): Rect[] {
    const m = this.mia;
    return m ? [{ x: m.x - MIA_RADIUS, y: m.y - MIA_RADIUS, w: 2 * MIA_RADIUS, h: 2 * MIA_RADIUS }] : [];
  }

  /**
   * Spielfigur zu Fuß aus Verkehrsfahrzeugen herausschieben (Fahrzeuge halten zwar vor ihr an, können sie aber z. B. beim
   * Abbiegen seitlich berühren). Nie in ein festes Hindernis: Dann bleibt die Figur stehen. Keine Verletzung, kein Schaden.
   */
  private pushPlayerOutOf(bodies: readonly { x: number; y: number; r: number }[]): boolean {
    const p = this.player;
    let touched = false;
    for (const c of bodies) {
      const dx = p.x - c.x;
      const dy = p.y - c.y;
      const min = c.r + PLAYER.radius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      touched = true;
      const d = Math.sqrt(d2) || 1;
      const nx = d2 > 0 ? dx / d : 1;
      const ny = d2 > 0 ? dy / d : 0;
      const x = c.x + nx * min;
      const y = c.y + ny * min;
      if (!circleOverlapsAny(x, y, PLAYER.radius, this.map.playerColliders)) {
        p.x = x;
        p.y = y;
      }
    }
    return touched;
  }

  /** Hindernisse für den Verkehr: Spielfigur bzw. ihr Fahrzeug, abgestellte Fahrzeuge, Lehrkräfte (Z18). */
  private trafficObstacles(): TrafficObstacle[] {
    const out: TrafficObstacle[] = [];
    if (this.mode === 'onFoot' && this.interiorId === null) out.push({ x: this.player.x, y: this.player.y, r: PLAYER.radius, kind: 'player' });
    for (const v of this.vehicles) {
      const r = VEHICLE_PARAMS[v.kind].width / 2;
      const half = VEHICLE_PARAMS[v.kind].length / 2 - r;
      const kind = v.id === this.activeVehicleId ? 'player' : 'static';
      const cos = Math.cos(v.heading);
      const sin = Math.sin(v.heading);
      for (const off of [-half, 0, half]) out.push({ x: v.x + cos * off, y: v.y + sin * off, r, kind });
    }
    for (const p of this.providers) out.push({ x: p.x, y: p.y, r: TEACHER_OBSTACLE_RADIUS, kind: 'static' });
    if (this.mia) out.push({ x: this.mia.x, y: this.mia.y, r: MIA_RADIUS, kind: 'static' });
    // Fußgänger halten den Verkehr nur auf dem Überweg auf (Z18).
    for (const c of this.pedestrians?.trafficBlockers() ?? []) out.push({ x: c.x, y: c.y, r: PEDESTRIAN_RADIUS, kind: 'pedestrian' });
    return out;
  }

  /**
   * EXT-01: Fahrzeugeingabe aus den Aktionstasten. Es gibt nur die vorhandene Fahrzeugphysik (`stepVehicle`), keine neue Mechanik:
   * - L gehalten (nicht gesperrt): Bremse hat Vorrang vor jedem Vorwärtsgas. Fährt das Fahrzeug vorwärts, bremst die Handbremse
   *   (wie bisher). Bei Stillstand oder Rückwärtsrollen und weiterem Halten von L (ohne P) fährt es nach `REVERSE_HOLD_SECONDS`
   *   rückwärts (`throttle = -1`; die Geschwindigkeit begrenzt `maxReverse`). Ein gleichzeitig gehaltenes P verhindert die
   *   Rückwärtsfahrt (widersprüchliche Eingabe: nur bremsen).
   * - Sonst P gehalten (nicht gesperrt): Vorwärtsgas.
   */
  private driveInput(v: VehicleState, input: InputFrame, dt: number): VehicleInput {
    const brake = input.action1Held && this.brakeLockedAt === null;
    if (input.brakeReleaseCount !== this.lastBrakeReleaseCount) {
      // L wurde zwischenzeitlich vollständig losgelassen: die volle Haltezeit beginnt mit diesem Schritt neu (ZH-R18).
      this.lastBrakeReleaseCount = input.brakeReleaseCount;
      this.reverseHold = 0;
    } else if (!brake || v.speed > 0 || input.action2Held) this.reverseHold = 0;
    else this.reverseHold += dt;
    if (brake) {
      const reversing = this.reverseHold >= REVERSE_HOLD_SECONDS;
      return { throttle: reversing ? -1 : 0, steer: input.steer, handbrake: !reversing };
    }
    return { throttle: input.action2Held && this.throttleLockedAt === null ? 1 : 0, steer: input.steer, handbrake: false };
  }

  /**
   * Zugangspunkte rund um das Fahrzeug in Vorzugsreihenfolge (links, rechts, hinten, vorn).
   * Dieselben Punkte dienen als Einstiegsziel und als Ausstiegsposition.
   */
  accessPoints(v: VehicleState): Vec2[] {
    const side = VEHICLE_PARAMS[v.kind].width / 2 + PLAYER.radius + 4;
    const end = VEHICLE_PARAMS[v.kind].length / 2 + PLAYER.radius + 4;
    const cos = Math.cos(v.heading);
    const sin = Math.sin(v.heading);
    return [
      { x: v.x - sin * side, y: v.y + cos * side }, // links (aus Fahrersicht, in Bildschirmrichtung)
      { x: v.x + sin * side, y: v.y - cos * side },
      { x: v.x - cos * end, y: v.y - sin * end },
      { x: v.x + cos * end, y: v.y + sin * end },
    ];
  }

  /**
   * Nutzbare Zugangspunkte in Vorzugsreihenfolge: innerhalb der Karte, für die Spielfigur frei und
   * vom Fahrzeugmittelpunkt auf geradem Weg erreichbar (keine Wand/kein Zaun dazwischen).
   */
  usableAccessPoints(v: VehicleState): Vec2[] {
    const { width, height } = this.map.data;
    const center: Vec2 = { x: v.x, y: v.y };
    return this.accessPoints(v).filter(
      (p) =>
        p.x >= 0 &&
        p.y >= 0 &&
        p.x <= width &&
        p.y <= height &&
        !circleOverlapsAny(p.x, p.y, PLAYER.radius, this.map.playerColliders) &&
        segmentClear(center, p, PLAYER.radius, this.map.playerColliders),
    );
  }

  /** Kann die Spielfigur das Fahrzeug erreichen? Abstand genügt nicht: der Weg muss frei sein. */
  canEnterVehicle(v: VehicleState): boolean {
    if (Math.hypot(v.x - this.player.x, v.y - this.player.y) > ENTER_DISTANCE) return false;
    const from: Vec2 = { x: this.player.x, y: this.player.y };
    return this.usableAccessPoints(v).some(
      (p) =>
        Math.hypot(p.x - from.x, p.y - from.y) <= ACCESS_REACH && segmentClear(from, p, PLAYER.radius, this.map.playerColliders),
    );
  }

  /** Erreichbare Fahrzeuge in Auswahlreihenfolge: nächstes zuerst, bei Gleichstand kleinere ID (unabhängig von der Kartenreihenfolge). */
  private reachableVehicles(): Candidate[] {
    if (this.mode !== 'onFoot' || this.interiorId !== null || this.faehrtMit) return [];
    return this.vehicles
      .filter((v) => this.canEnterVehicle(v))
      .map((vehicle): Candidate => ({
        target: { kind: 'vehicle', vehicle },
        dist: this.distanceKey(vehicle.x, vehicle.y),
        rank: TIE_RANK.vehicle,
        id: vehicle.id,
      }))
      .sort(compareCandidates);
  }

  /** Nächstgelegenes erreichbares Fahrzeug (nur zu Fuß); gleiche Regel wie in getInteractionTarget(). */
  nearbyVehicle(): VehicleState | null {
    const best = this.reachableVehicles()[0]?.target;
    return best?.kind === 'vehicle' ? best.vehicle : null;
  }

  tryEnter(): boolean {
    if (this.mode !== 'onFoot') return false;
    const v = this.nearbyVehicle();
    if (!v) return false;
    this.mode = 'driving';
    this.activeVehicleId = v.id;
    this.player.x = v.x;
    this.player.y = v.y;
    return true;
  }

  /**
   * Erste nutzbare Ausstiegsposition: Zielposition frei und Weg vom Fahrzeugmittelpunkt dorthin
   * frei von Kollisionsobjekten (kein Aussteigen durch Zäune). Ist die bevorzugte Seite blockiert,
   * wird die nächste Seite genommen. Null, wenn keine Seite nutzbar ist.
   */
  findExitPosition(v: VehicleState): Vec2 | null {
    return this.usableAccessPoints(v)[0] ?? null;
  }

  /**
   * Stillstand im Sinne des Aussteigens: Geschwindigkeit exakt 0 (die Fahrphysik erreicht 0 exakt, siehe
   * `approach` in vehicle.ts). Beschriftung und Ausstiegsberechtigung verwenden diese eine Bedingung.
   */
  isStopped(): boolean {
    const v = this.activeVehicle;
    return this.mode === 'driving' && !!v && v.speed === 0;
  }

  canExit(): boolean {
    const v = this.activeVehicle;
    if (!v || !this.isStopped()) return false;
    return this.findExitPosition(v) !== null;
  }

  tryExit(): boolean {
    const v = this.activeVehicle;
    if (this.mode !== 'driving' || !v || !this.canExit()) return false;
    const pos = this.findExitPosition(v);
    if (!pos) return false;
    v.speed = 0;
    this.player.x = pos.x;
    this.player.y = pos.y;
    this.mode = 'onFoot';
    this.activeVehicleId = null;
    return true;
  }

  /** Anbieter in Reichweite und ohne Hindernis auf der Strecke, Poller ausgenommen (nur zu Fuß, nie im Fahrzeug). */
  canInteractWith(p: Provider): boolean {
    if (this.mode !== 'onFoot') return false;
    // Anbieter im Freien nur im Freien, Aufgaben-NPCs nur in ihrem Innenraum.
    if ((p.interiorId ?? null) !== this.interiorId) return false;
    if (Math.hypot(p.x - this.player.x, p.y - this.player.y) > PROVIDER_REACH) return false;
    const vonDerMenge = p.id.startsWith(GRUPPEN_PREFIX) || p.id.startsWith(FESTE_PREFIX);
    return segmentClear({ x: this.player.x, y: this.player.y }, { x: p.x, y: p.y }, vonDerMenge ? 4 : PLAYER.radius, vonDerMenge ? this.hauswaende : this.gespraechsColliders());
  }

  /**
   * Ziel der unteren Aktionstaste zu Fuß. Bei mehreren Möglichkeiten gewinnt das nächste Ziel (Abstand zum Mittelpunkt,
   * auf 1/1000 px gerundet); bei Gleichstand Fahrzeug vor Lehrkraft vor Terminal, danach die kleinere ID. Das Ergebnis
   * hängt nicht von der Reihenfolge der Kartendaten ab.
   */
  getInteractionTarget(): InteractionTarget | null {
    if (this.mode !== 'onFoot' || this.faehrtMit) return null;
    const candidates: Candidate[] = this.reachableVehicles();
    const inside = this.currentInterior;
    const tueren = this.raetselTueren.filter((t) => !this.geloesteRaetsel.has(ortVonZugang(t.id) ?? ''));
    const outside = [...this.providers, ...this.marketVendors.map((v) => v.provider), ...tueren, ...this.belohnungsPosten, ...this.movingProviders()];
    for (const provider of inside ? inside.people.map((p) => p.provider) : outside) {
      if (this.canInteractWith(provider)) {
        const zuschlag = provider.id.startsWith(GRUPPEN_PREFIX) || provider.id.startsWith(FESTE_PREFIX) ? MENGE_ZUSCHLAG * 1000 : 0;
        candidates.push({ target: { kind: 'provider', provider }, dist: this.distanceKey(provider.x, provider.y) + zuschlag, rank: TIE_RANK[provider.kind], id: provider.id });
      }
    }
    candidates.sort(compareCandidates);
    return candidates[0]?.target ?? null;
  }

  /**
   * LW-6, EZ-1: Fußgänger, Fußballer, Personengruppen, Personen mit festem Platz und Tiere in Reichweite als
   * Gesprächspartner ohne Auftrag. Die Einträge entstehen bei jeder Abfrage neu an der aktuellen Position; welcher Satz an
   * der Reihe ist, entscheidet erst `beginInteraction`.
   */
  private movingProviders(): Provider[] {
    const out: Provider[] = [];
    const near = (x: number, y: number): boolean => Math.hypot(x - this.player.x, y - this.player.y) <= PROVIDER_REACH;
    const person = (id: string, rolle: Rolle, x: number, y: number): void => void out.push({ id, kind: 'passant', displayName: rolle.name, x, y, greeting: rolle.saetze[0]!, saetze: rolle.saetze });
    for (const p of this.pedestrians?.people ?? []) if (near(p.x, p.y)) person(PASSANT_PREFIX + p.id, this.gespraeche.fussgaenger(p.id), p.x, p.y);
    for (const [i, p] of (this.football?.players ?? []).entries()) {
      if (!near(p.x, p.y)) continue;
      const team = p.team === 0 ? 'Blau' : 'Hell';
      person(FUSSBALL_PREFIX + p.id, { name: p.keeper ? `Torwart, Team ${team}` : `Team ${team}`, saetze: [this.gespraeche.fussballSatz(i), this.gespraeche.fussballSatz(i + 3)] }, p.x, p.y);
    }
    for (const [i, p] of (this.leben?.personen.tiere ?? []).entries()) if (near(p.x, p.y)) person(GRUPPEN_PREFIX + p.id, this.gespraeche.mitglied(p.id) ?? this.gespraeche.vertretung(i), p.x, p.y);
    if (this.leben) for (const [i, p] of (STATISTEN[this.map.spec?.id ?? ''] ?? []).entries()) if (near(p.x, p.y)) person(`${FESTE_PREFIX}${i}`, this.gespraeche.fester(i), p.x, p.y);
    for (const t of this.leben?.tiere.tiere ?? []) {
      if (!near(t.x, t.y)) continue;
      const rolle = this.gespraeche.mitglied(t.id) ?? (t.name && t.art !== 'ente' ? { name: t.name, saetze: [tierSatz(t.art, Number(t.id.split('-').pop()))] } : null);
      if (rolle) person(TIER_PREFIX + t.id, rolle, t.x, t.y);
    }
    // BE-4: Personen der Begebenheiten; ihr Satz hängt vom Stand der Begebenheit ab.
    for (const b of this.begebenheiten?.personen ?? []) {
      if (!near(b.person.x, b.person.y)) continue;
      out.push({ id: BEGEBENHEIT_PREFIX + b.id, kind: 'passant', displayName: b.person.name, x: b.person.x, y: b.person.y, greeting: this.begebenheiten!.satz(b.id) });
    }
    if (this.mia && near(this.mia.x, this.mia.y)) out.push({ id: MIA_ID, kind: 'passant', displayName: MIA_NAME, x: this.mia.x, y: this.mia.y, greeting: '' });
    return out;
  }

  /**
   * Ist der Anbieter für Übersichtsflächen (Minimap) aufgedeckt? Reiner Lesezustand: Anbieter ohne `concealed` sind
   * immer aufgedeckt (Diedorf); verborgene Lehrkräfte erst nach dem ersten Gespräch (`discoveredTeacherIds`).
   * Beeinflusst weder Ansprechbarkeit noch Interaktionsziel (siehe `getInteractionTarget`).
   */
  isRevealed(provider: Provider): boolean {
    return !provider.concealed || this.discoveredTeacherIds.has(provider.id);
  }

  /** Abstand zur Spielfigur, auf 1/1000 px gerundet (Gleichstand ohne Gleitkomma-Zufall). */
  private distanceKey(x: number, y: number): number {
    return Math.round(Math.hypot(x - this.player.x, y - this.player.y) * 1000);
  }

  private beginInteraction(provider: Provider): void {
    const firstDiscovery = provider.kind === 'teacher' && !this.discoveredTeacherIds.has(provider.id);
    if (firstDiscovery) this.discoveredTeacherIds.add(provider.id);
    // Erst der Satz, dann die Wirkung: Das Ansprechen kann den Stand einer Begebenheit ändern.
    const satz = this.naechsterSatz(provider);
    if (provider.kind === 'passant') {
      // Die angesprochene Person bleibt stehen und schaut zur Spielfigur (während des Dialogs steht die Welt ohnehin).
      const { x, y } = this.player;
      if (provider.id.startsWith(PASSANT_PREFIX)) this.pedestrians?.talkTo(provider.id.slice(PASSANT_PREFIX.length), x, y, TALK_HOLD_SECONDS);
      if (provider.id.startsWith(FUSSBALL_PREFIX)) this.football?.talkTo(provider.id.slice(FUSSBALL_PREFIX.length), x, y, TALK_HOLD_SECONDS);
      if (provider.id.startsWith(GRUPPEN_PREFIX)) this.leben?.personen.talkTo(provider.id.slice(GRUPPEN_PREFIX.length), x, y, TALK_HOLD_SECONDS);
      if (provider.id.startsWith(TIER_PREFIX)) this.leben?.tiere.talkTo(provider.id.slice(TIER_PREFIX.length), x, y, TALK_HOLD_SECONDS);
      if (provider.id.startsWith(BEGEBENHEIT_PREFIX)) this.begebenheiten?.angesprochen(provider.id.slice(BEGEBENHEIT_PREFIX.length));
    }
    const wer = satz === provider.greeting ? provider : { ...provider, greeting: satz };
    this.pendingInteraction = { provider: wer, firstDiscovery };
    for (const h of [...this.gespraechHoerer]) h(provider.id);
  }

  /** EZ-1: Was die Person bei diesem Ansprechen sagt; zählt ihren Gesprächsstand weiter. */
  private naechsterSatz(p: Provider): string {
    if (p.id === MIA_ID && this.mia) return this.mia.naechsterTipp(MIA_TIPPS);
    if (p.id.startsWith(PASSANT_PREFIX) && p.saetze) {
      const { x, y } = this.player;
      return this.gespraeche.naechsterMitTipp(p.id, p.saetze, {
        viertel: this.map.spec?.areas?.find((a) => a.rects.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h))?.id ?? null,
        lehrkraefte: this.providers.filter((q) => q.kind === 'teacher' && !this.discoveredTeacherIds.has(q.id)),
        orte: this.tippOrte.filter((o) => !this.entdeckteOrte.has(o.id)),
        standort: { x, y },
      });
    }
    // BE-4: Solange eine Begebenheit läuft, zählt nur ihr eigener Satz.
    if (p.id.startsWith(BEGEBENHEIT_PREFIX) && !this.begebenheiten?.istErledigt(p.id.slice(BEGEBENHEIT_PREFIX.length))) return p.greeting;
    const saetze = p.saetze ?? this.gespraeche.daten.weitere[p.id];
    if (!saetze) return p.greeting;
    return this.gespraeche.naechster(p.id, p.saetze ? saetze : [p.greeting, ...saetze]);
  }

  /** Steht eine ausgelöste Interaktion an? Solange ja, führt step() nichts aus. */
  get hasPendingInteraction(): boolean {
    return this.pendingInteraction !== null;
  }

  /** Übergibt die anstehende Interaktion (genau einmal) und gibt die Simulation wieder frei. */
  takeInteraction(): InteractionRequest | null {
    const request = this.pendingInteraction;
    this.pendingInteraction = null;
    return request;
  }

  /** Kontextabhängige Aktionstasten für das HUD (höchstens zwei). */
  getContextActions(): ContextAction[] {
    if (this.mode === 'driving') {
      const v = this.activeVehicle;
      return [
        { slot: 'action3', key: 'L', label: 'Aussteigen', enabled: this.canExit() },
        { slot: 'action2', key: 'W', label: 'Beschleunigen', enabled: true },
        { slot: 'action1', key: 'S', label: v && v.speed > 0 ? 'Bremsen' : 'Rückwärts', enabled: true },
      ];
    }
    const target = this.getInteractionTarget();
    if (target?.kind === 'vehicle') return [{ slot: 'action1', key: 'L', label: 'Einsteigen', enabled: true }];
    if (target?.kind === 'provider') {
      return [{ slot: 'action1', key: 'L', label: PROVIDER_ACTION_LABEL[target.provider.kind], enabled: true }];
    }
    return [];
  }

  /** Punkt, dem die Kamera folgt. */
  getCameraTarget(): Vec2 {
    return { x: this.player.x, y: this.player.y };
  }
}
