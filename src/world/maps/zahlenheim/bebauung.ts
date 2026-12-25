import type { BuildingStyle, LotSpec, RectSpec, RoofKind } from '../../spec/types';
import { HAUS_LABELS } from '../../../interiors/haeuser';
import type { MapKit } from './kit';

/**
 * Bebauung der Zahlenheimer Grundstücke (Paket 3). Jedes Grundstück trägt genau ein Gebäude über seinem vollen
 * Grundriss; damit bleibt die Kollisionsgeometrie der Paket-2-Karte unverändert (Kollisionskanäle, Erreichbarkeit und
 * Physik-Replays gelten unverändert). Die Gliederung in einzelne Häuser geschieht darstellend über Gebäudeteile
 * (`bays`) und Brandmauern. Die Gebäudemodule sind wiederverwendbar; Landmarken erhalten eigene Module und
 * Beschriftungen (Z07, Z31, Z32, Z33).
 */

/** Ziegeldächer einer bayerischen Kleinstadt in mehreren Tönen (Darstellung, keine verbindliche Palette). */
const DACH: readonly number[] = [0xb8603f, 0xa9542f, 0xc4724c, 0x9e4f34, 0xcf7f57, 0x8f4a30];
/** Fassaden: Putz in den hellen Tönen einer bayerischen Kleinstadt (Weiß, Creme, Ocker, Apricot, Hellblau; TG-2). */
const WAND: readonly number[] = [0xfbf3de, 0xf0e1c7, 0xd4ae6e, 0xebc09b, 0xfbf3de, 0xc9edf0];
/** Industrie- und Hallendächer. */
const HALLE: readonly number[] = [0x6f7478, 0x5f6468, 0x7a7f83, 0x686d71];
const HOLZ = 0xc3a878;
const SANDSTEIN = 0xd6c6a6;
const INDUSTRIE_WAND = 0xcfd2d4;

/** Stabile Streuung aus der Grundstücks-ID (kein Zufall, gleiche Karte ergibt gleiche Farben). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0);
}

const pick = <T>(arr: readonly T[], seed: string, salt = 0): T => arr[(hash(seed) + salt * 7919) % arr.length] as T;

const buildingId = (lotId: string): string => `bau-${lotId.replace(/^lot-/, '')}`;

/**
 * GZ-E1: Gebäude, die vorher ohne Nutzung waren (Gewerbehallen, Pfarrhaus, Geschäftszeile, Stall, Hütten), tragen ihre Nutzung
 * als Beschriftung; jedes ist betretbar und hat einen Innenraum mit Aufgaben-NPCs (`interiors/catalog.ts`). Wohn- und
 * Bürgerhäuser bleiben Wohnhäuser ohne Beschriftung.
 */
export const ZWECK_LABELS: Readonly<Record<string, string>> = {
  'lot-alt-pfarrhaus': 'Pfarrhaus',
  'lot-alt-geschaefte-nordost': 'Post',
  'lot-ne-logistik': 'Druckerei',
  'lot-ne-halle-nord': 'Getränkemarkt',
  'lot-ne-schreinerei': 'Schreinerei',
  'lot-ne-halle-mitte-1': 'Fahrradladen',
  'lot-ne-halle-mitte-2': 'Gärtnerei',
  'lot-ne-halle-ost': 'Feuerwehr',
  'lot-ne-halle-sued-1': 'Kletterhalle',
  'lot-ne-halle-sued-2': 'Spielzeugfabrik',
  'lot-ne-halle-sued-3': 'Busdepot',
  'lot-ne-halle-ost-2': 'Solarfirma',
  'lot-ne-halle-ost-3': 'Radiosender',
  'lot-so-stall': 'Stall',
  'lot-so-angelhuette': 'Anglerhütte',
  'lot-so-aussichtshuette': 'Försterhütte',
};

export interface ModuleOptions {
  roof: RoofKind;
  wall: number;
  roofColor: number;
  pattern?: BuildingStyle['pattern'];
  ridge?: 'h' | 'v';
  storeys?: number;
  bays?: number;
  features?: BuildingStyle['features'];
  label?: string;
}

/**
 * Gebäudemodul auf ein Grundstück setzen. Standard: Grundriss = Grundstück; nur mit ausdrücklichem `footprint` (innerhalb
 * des Grundstücks) bleibt Fläche für ein Vorfeld frei (Tankstelle).
 */
export function build(k: MapKit, lot: LotSpec, module: string, o: ModuleOptions, footprint?: RectSpec): void {
  const label = o.label ?? ZWECK_LABELS[lot.id] ?? HAUS_LABELS.get(buildingId(lot.id));
  const style: BuildingStyle = {
    module,
    roof: o.roof,
    wall: o.wall,
    roofColor: o.roofColor,
    ...(o.pattern ? { pattern: o.pattern } : {}),
    ...(o.ridge ? { ridge: o.ridge } : {}),
    ...(o.storeys !== undefined ? { storeys: o.storeys } : {}),
    ...(o.bays !== undefined ? { bays: o.bays } : {}),
    ...(o.features ? { features: [...o.features] } : {}),
    ...(label ? { label } : {}),
  };
  k.buildings.push({ id: buildingId(lot.id), lotId: lot.id, typeId: module, rect: { ...(footprint ?? lot.rect) }, style });
}

/** Reihenhauszeile: Anzahl der Gebäudeteile aus der Länge entlang des Firsts. */
export const baysOf = (lot: LotSpec, ridge: 'h' | 'v', max = 4): number => {
  const len = ridge === 'h' ? lot.rect.w : lot.rect.h;
  return Math.min(max, Math.max(1, Math.round(len / 150)));
};

/** Gewöhnliches Wohnhaus (Satteldach, Schornstein, Gauben). */
export function wohnhaus(k: MapKit, lot: LotSpec): void {
  const ridge: 'h' | 'v' = lot.rect.w >= lot.rect.h ? 'h' : 'v';
  build(k, lot, 'wohnhaus', {
    roof: 'sattel',
    ridge,
    wall: pick(WAND, lot.id, 1),
    roofColor: pick(DACH, lot.id),
    storeys: 2,
    bays: baysOf(lot, ridge),
    features: ['schornstein', 'gaube'],
  });
}

/** Altstadt-Bürgerhaus (steiles Satteldach, schmale Gebäudeteile, Schornsteine). */
export function buergerhaus(k: MapKit, lot: LotSpec): void {
  const ridge: 'h' | 'v' = lot.rect.w >= lot.rect.h ? 'h' : 'v';
  build(k, lot, 'buergerhaus', {
    roof: 'sattel',
    ridge,
    wall: pick(WAND, lot.id, 2),
    roofColor: pick(DACH, lot.id, 3),
    storeys: 3,
    bays: baysOf(lot, ridge, 3),
    features: ['schornstein', 'gaube'],
  });
}

/** Gewerbehalle: Flachdach mit Lichtkuppeln und Rolltor. */
export function halle(k: MapKit, lot: LotSpec, label?: string): void {
  build(k, lot, 'gewerbehalle', {
    roof: 'flach',
    pattern: 'dach',
    wall: INDUSTRIE_WAND,
    roofColor: pick(HALLE, lot.id),
    storeys: 1,
    features: ['lichtkuppel', 'tor'],
    ...(label ? { label } : {}),
  });
}

/** Ordnet jedem Grundstück sein Gebäudemodul zu und legt es an. */
export function addBuildings(k: MapKit): void {
  for (const lot of k.lots) {
    switch (lot.purpose) {
      case 'wohnhaeuser':
        wohnhaus(k, lot);
        break;
      case 'buergerhaeuser':
      case 'buergerhaus':
        buergerhaus(k, lot);
        break;
      case 'geschaefte':
        build(k, lot, 'geschaeftshaus', {
          roof: 'sattel',
          ridge: 'h',
          wall: pick(WAND, lot.id, 4),
          roofColor: pick(DACH, lot.id, 2),
          storeys: 3,
          bays: 2,
          features: ['schornstein', 'markise', 'schild'],
        });
        break;
      case 'laden':
        build(k, lot, 'laden', {
          roof: 'sattel',
          ridge: 'h',
          wall: pick(WAND, lot.id, 5),
          roofColor: pick(DACH, lot.id, 4),
          storeys: 2,
          features: ['markise', 'schild'],
          label: 'Laden',
        });
        break;
      case 'kirche':
        build(k, lot, 'kirche', {
          roof: 'sattel',
          ridge: 'h',
          wall: SANDSTEIN,
          roofColor: 0x8a4a33,
          storeys: 3,
          features: ['turm', 'uhr', 'kreuz', 'schornstein'],
          label: 'Kirche',
        });
        break;
      case 'pfarrhaus':
        build(k, lot, 'pfarrhaus', {
          roof: 'sattel',
          ridge: 'v',
          wall: 0xefe6d0,
          roofColor: 0xa9542f,
          storeys: 2,
          features: ['schornstein', 'gaube'],
        });
        break;
      case 'rathaus':
        build(k, lot, 'rathaus', {
          roof: 'walm',
          ridge: 'v',
          wall: 0xe8dcc0,
          roofColor: 0xa04f34,
          storeys: 3,
          features: ['turm', 'uhr', 'fahne', 'schornstein'],
          label: 'Rathaus',
        });
        break;
      case 'baeckerei':
        build(k, lot, 'baeckerei', {
          roof: 'sattel',
          ridge: 'v',
          wall: 0xf0ead9,
          roofColor: 0xb8603f,
          storeys: 2,
          features: ['markise', 'schild', 'schornstein'],
          label: 'Bäckerei',
        });
        break;
      case 'eisdiele':
        build(k, lot, 'eisdiele', {
          roof: 'sattel',
          ridge: 'v',
          wall: 0xf4efe2,
          roofColor: 0xc4724c,
          storeys: 2,
          features: ['markise', 'schild', 'schornstein'],
          label: 'Eisdiele',
        });
        break;
      case 'schule':
        build(k, lot, 'schule', {
          roof: 'sattel',
          ridge: 'h',
          wall: 0xe8dcc0,
          roofColor: 0xa9542f,
          storeys: 2,
          bays: 3,
          features: ['gaube', 'vordach', 'schornstein'],
          label: 'Schule',
        });
        break;
      case 'bibliothek':
        build(k, lot, 'bibliothek', {
          roof: 'walm',
          ridge: 'h',
          wall: 0xefe6d0,
          roofColor: 0x9e4f34,
          storeys: 2,
          features: ['vordach', 'schornstein'],
          label: 'Stadtbibliothek',
        });
        break;
      case 'supermarkt':
        build(k, lot, 'supermarkt', {
          roof: 'flach',
          pattern: 'dach',
          wall: INDUSTRIE_WAND,
          roofColor: 0x7a7f83,
          storeys: 1,
          features: ['lichtkuppel', 'vordach'],
          label: 'Supermarkt',
        });
        break;
      case 'baumarkt':
        build(k, lot, 'baumarkt', {
          roof: 'flach',
          pattern: 'dach',
          wall: INDUSTRIE_WAND,
          roofColor: 0x686d71,
          storeys: 1,
          features: ['lichtkuppel', 'tor'],
          label: 'Baumarkt',
        });
        break;
      case 'gewerbehalle':
        halle(k, lot);
        break;
      case 'lager':
        build(k, lot, 'lager', {
          roof: 'flach',
          pattern: 'dach',
          wall: 0xc4c7c9,
          roofColor: 0x5f6468,
          storeys: 1,
          features: ['tor'],
          label: 'Lager',
        });
        break;
      case 'autowerkstatt':
        build(k, lot, 'werkstatt', {
          roof: 'flach',
          pattern: 'dach',
          wall: 0xd4d7d9,
          roofColor: 0x6f7478,
          storeys: 1,
          features: ['tor', 'lichtkuppel'],
          label: 'Autowerkstatt',
        });
        break;
      case 'verlassene_werkstatt':
        build(k, lot, 'werkstatt', {
          roof: 'pult',
          pattern: 'dach',
          wall: 0xb9b2a4,
          roofColor: 0x6b6257,
          storeys: 1,
          features: ['tor'],
          label: 'Alte Werkstatt',
        });
        break;
      case 'tankstelle':
        // Verkaufsgebäude (Shop) am Westrand des Grundstücks; östlich davon das Vorfeld mit Überdachung und Tankinseln
        // (Ausstattung, begehbar und befahrbar bis auf die Zapfsäulen).
        build(k, lot, 'tankstelle', {
          roof: 'flach',
          pattern: 'dach',
          wall: 0xe8e2d2,
          roofColor: 0x8a8f93,
          storeys: 1,
          features: ['vordach', 'lichtkuppel'],
          label: 'Tankstelle',
        }, { x: lot.rect.x, y: lot.rect.y, w: 224, h: 80 });
        break;
      case 'vereinsheim':
        build(k, lot, 'vereinsheim', {
          roof: 'sattel',
          ridge: 'h',
          wall: 0xe0c9a0,
          roofColor: 0xb8603f,
          storeys: 1,
          bays: 2,
          features: ['vordach', 'schornstein'],
          label: 'Vereinsheim',
        });
        break;
      case 'sporthalle':
        build(k, lot, 'sporthalle', {
          roof: 'walm',
          ridge: 'h',
          wall: 0xdccdb0,
          roofColor: 0x8f4a30,
          storeys: 1,
          features: ['vordach', 'lichtkuppel'],
          label: 'Sporthalle',
        });
        break;
      case 'freibad':
        build(k, lot, 'freibad', {
          roof: 'flach',
          pattern: 'dach',
          wall: 0xe8e4d8,
          roofColor: 0x7a7f83,
          storeys: 1,
          features: ['vordach'],
          label: 'Freibad',
        });
        break;
      case 'bauernhof':
        bauernhof(k, lot);
        break;
      case 'nebengebaeude':
        build(k, lot, 'huette', {
          roof: 'pult',
          ridge: lot.rect.w >= lot.rect.h ? 'h' : 'v',
          wall: HOLZ,
          roofColor: 0x6b6257,
          storeys: 1,
          features: ['vordach'],
        });
        break;
      case 'eiskeller':
        build(k, lot, 'eiskeller', {
          roof: 'zelt',
          wall: 0xb9b2a4,
          roofColor: 0x6b6257,
          storeys: 1,
          features: ['tor'],
          label: 'Eiskeller',
        });
        break;
      case 'labor':
        build(k, lot, 'labor', {
          roof: 'flach',
          pattern: 'dach',
          wall: 0xbfc6c9,
          roofColor: 0x5f6468,
          storeys: 1,
          features: ['lichtkuppel', 'tor'],
          label: 'Labor',
        });
        break;
      default:
        wohnhaus(k, lot);
        break;
    }
  }
}

/** Bauernhof: Wohnhaus, Scheune und Stall unterscheiden sich in Dachform, Farbe und Details. */
function bauernhof(k: MapKit, lot: LotSpec): void {
  if (lot.name?.includes('Scheune')) {
    build(k, lot, 'scheune', {
      roof: 'sattel',
      ridge: 'h',
      wall: HOLZ,
      roofColor: 0x7a5230,
      storeys: 1,
      features: ['tor'],
      label: 'Scheune',
    });
    return;
  }
  if (lot.name?.includes('Stall')) {
    build(k, lot, 'stall', {
      roof: 'pult',
      ridge: 'h',
      wall: 0xcbb891,
      roofColor: 0x6e5a41,
      storeys: 1,
      features: [],
    });
    return;
  }
  build(k, lot, 'bauernhaus', {
    roof: 'sattel',
    ridge: 'h',
    wall: 0xe0c9a0,
    roofColor: 0xa9542f,
    storeys: 2,
    features: ['schornstein', 'gaube', 'vordach'],
    label: 'Bauernhof',
  });
}
