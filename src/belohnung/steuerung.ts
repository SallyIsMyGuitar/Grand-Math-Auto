// Steuerung der Belohnungsspiele im laufenden Spiel (BS-E1): Start am Streckenposten, Fahrzeug bereitstellen, Ablauf in
// Simulationszeit, Zielmarke auf der Minimap, Abbruch beim Aussteigen, Medaille in den Fortschritt. Ohne Phaser und DOM.

import type { GameCore } from '../game/core';
import type { Missionsziele } from '../missions/ziele';
import { BELOHNUNG_AB_XP, BELOHNUNG_TITEL, belohnungFrei, type BelohnungsId } from '../progress/belohnung';
import { rankFor } from '../progress/ranks';
import type { ProgressStore } from '../progress/store';
import { belohnungsspiel, POSTEN_PREFIX, type Belohnungsspiel, type EigenesSpiel, type Parcours, type Zeitfahren } from './katalog';
import { BelohnungsLauf, type BelohnungsMeldung } from './motor';
import { zeitText, type EigeneMeldung, type EigenerLauf } from './spielart';

export type SteuerungsMeldung =
  | { readonly art: 'start'; readonly spiel: Belohnungsspiel }
  | { readonly art: 'abgebrochen'; readonly spiel: Belohnungsspiel }
  | (BelohnungsMeldung & { readonly spiel: Zeitfahren | Parcours; readonly bestzeit?: number | null })
  /** BS-2: Meldung einer eigenen Spielart; `bestwert` nur beim Ende. */
  | (EigeneMeldung & { readonly spiel: EigenesSpiel; readonly bestwert?: number | null });

export type Startpruefung = { readonly ok: true } | { readonly ok: false; readonly grund: string };

/** Spielkennung eines Streckenpostens (Anbieter-ID) oder null. */
export function spielVonPosten(providerId: string): Belohnungsspiel | null {
  return providerId.startsWith(POSTEN_PREFIX) ? (belohnungsspiel(providerId.slice(POSTEN_PREFIX.length)) ?? null) : null;
}

export { zeitText };

/** Laufendes Spiel: Zahlenheims Ablauf oder eine eigene Spielart (BS-2). */
export interface EigenerStand {
  readonly spiel: EigenesSpiel;
  readonly lauf: EigenerLauf;
}

export class BelohnungsSteuerung {
  private laufend: BelohnungsLauf | null = null;
  private eigener: EigenerStand | null = null;
  private fahrzeugId: string | null = null;
  /** Bestzeiten bzw. Bestwerte der Sitzung (nicht im Spielstandscode, BS-E1). */
  private readonly bestzeiten = new Map<BelohnungsId, number>();
  private readonly hoerer = new Set<(m: SteuerungsMeldung) => void>();
  private readonly offSchritt: () => void;
  private zielSchluessel = '';

  constructor(
    private readonly core: GameCore,
    private readonly progress: ProgressStore,
    private readonly ziele: Missionsziele | null = null,
    /** Liefert einen Grund, warum gerade nicht gestartet werden kann (z. B. laufende Spezialmission), sonst null. */
    private readonly sperre: () => string | null = () => null,
  ) {
    const h = (dt: number): void => this.schritt(dt);
    core.schrittHoerer.add(h);
    this.offSchritt = () => core.schrittHoerer.delete(h);
  }

  /** Laufendes Zeitfahren bzw. laufender Parcours (Zahlenheim). */
  get lauf(): BelohnungsLauf | null {
    return this.laufend;
  }

  /** Laufende eigene Spielart (Welten 2 bis 4). */
  get eigenerLauf(): EigenerStand | null {
    return this.eigener;
  }

  /** Laufendes Spiel gleich welcher Art. */
  get aktivesSpiel(): Belohnungsspiel | null {
    return this.laufend?.spiel ?? this.eigener?.spiel ?? null;
  }

  bestzeit(id: BelohnungsId): number | null {
    return this.bestzeiten.get(id) ?? null;
  }

  onMeldung(h: (m: SteuerungsMeldung) => void): () => void {
    this.hoerer.add(h);
    return () => this.hoerer.delete(h);
  }

  startbar(id: BelohnungsId): Startpruefung {
    if (!belohnungFrei(this.progress.state.xp, id)) {
      return { ok: false, grund: `Freigeschaltet ab Rang „${rankFor(BELOHNUNG_AB_XP[id]).titel}“ (${BELOHNUNG_AB_XP[id].toLocaleString('de-DE')} XP). Sammle weiter XP bei den Lehrkräften!` };
    }
    if (this.aktivesSpiel) return { ok: false, grund: 'Es läuft schon ein Belohnungsspiel.' };
    const s = this.sperre();
    if (s) return { ok: false, grund: s };
    if (this.core.mode !== 'onFoot' || this.core.interiorId !== null) return { ok: false, grund: 'Starten kannst du nur zu Fuß am Streckenposten.' };
    return { ok: true };
  }

  starten(id: BelohnungsId): boolean {
    const spiel = belohnungsspiel(id);
    if (!spiel || !this.startbar(id).ok) return false;
    if (spiel.fahrzeug === null) {
      if (!this.core.zuFussStellen(spiel.start)) return false;
      this.fahrzeugId = null;
    } else {
      const fahrzeug = this.core.inFahrzeugSetzen(spiel.fahrzeug, spiel.start);
      if (!fahrzeug) return false;
      this.fahrzeugId = fahrzeug;
    }
    if (spiel.art === 'eigen') this.eigener = { spiel, lauf: spiel.neuerLauf(this.core) };
    else this.laufend = new BelohnungsLauf(spiel);
    this.zielSetzen();
    this.melden({ art: 'start', spiel });
    return true;
  }

  abbrechen(): void {
    const spiel = this.aktivesSpiel;
    if (!spiel) return;
    this.beenden();
    this.melden({ art: 'abgebrochen', spiel });
  }

  destroy(): void {
    this.offSchritt();
    if (this.aktivesSpiel) this.ziele?.leeren();
    this.laufend = null;
    this.eigener = null;
    this.hoerer.clear();
  }

  private beenden(): void {
    this.laufend = null;
    this.eigener = null;
    this.fahrzeugId = null;
    this.zielSchluessel = '';
    this.ziele?.leeren();
  }

  private schritt(dt: number): void {
    if (this.eigener) {
      this.eigenerSchritt(dt, this.eigener);
      return;
    }
    const l = this.laufend;
    if (!l) return;
    const v = this.core.activeVehicle;
    if (this.core.mode !== 'driving' || !v || v.id !== this.fahrzeugId) {
      this.abbrechen();
      return;
    }
    for (const m of l.schritt(dt, v)) {
      if (m.art === 'ziel') {
        let bestzeit: number | null = null;
        if (m.zeit !== null) {
          const alt = this.bestzeiten.get(l.spiel.id);
          bestzeit = alt === undefined ? m.zeit : Math.min(alt, m.zeit);
          this.bestzeiten.set(l.spiel.id, bestzeit);
        }
        this.beenden();
        this.melden({ ...m, spiel: l.spiel, bestzeit });
        this.progress.recordMedal(l.spiel.id, m.medaille);
        return;
      }
      this.melden({ ...m, spiel: l.spiel });
    }
    this.zielSetzen();
  }

  private eigenerSchritt(dt: number, { spiel, lauf }: EigenerStand): void {
    const core = this.core;
    const v = core.activeVehicle ?? null;
    const zuFuss = spiel.fahrzeug === null;
    // Aussteigen, bei Spielen zu Fuß Einsteigen oder ein Gebäude betreten, bricht ab.
    const dabei = zuFuss ? core.mode === 'onFoot' && core.interiorId === null : core.mode === 'driving' && v !== null && v.id === this.fahrzeugId;
    if (!dabei) {
      this.abbrechen();
      return;
    }
    const ort = zuFuss ? core.player : v!;
    for (const m of lauf.schritt({ dt, core, fahrzeug: zuFuss ? null : v, x: ort.x, y: ort.y, beruehrt: core.touchingObstacle })) {
      if (m.art === 'ende') {
        let bestwert: number | null = null;
        if (m.wert !== undefined && spiel.bestwert) {
          const alt = this.bestzeiten.get(spiel.id);
          bestwert = alt === undefined ? m.wert : spiel.bestwert.besser === 'klein' ? Math.min(alt, m.wert) : Math.max(alt, m.wert);
          this.bestzeiten.set(spiel.id, bestwert);
        }
        this.beenden();
        this.melden({ ...m, spiel, bestwert });
        this.progress.recordMedal(spiel.id, m.medaille);
        return;
      }
      this.melden({ ...m, spiel });
    }
    this.zielSetzen();
  }

  private zielSetzen(): void {
    if (this.eigener) {
      const { spiel, lauf } = this.eigener;
      const ziele = lauf.ziele;
      const key = ziele.map((z) => `${Math.round(z.x)},${Math.round(z.y)}`).join('|');
      if (!this.ziele || key === this.zielSchluessel) return;
      this.zielSchluessel = key;
      this.ziele.setzen(ziele.map((z, i) => ({ id: `belohnung-${spiel.id}-${i}`, art: 'erkunden' as const, x: z.x, y: z.y, titel: z.titel ?? BELOHNUNG_TITEL[spiel.id] })));
      return;
    }
    const l = this.laufend;
    const z = l?.ziel;
    if (!l || !z || !this.ziele) return;
    const key = `${z.x},${z.y}`;
    if (key === this.zielSchluessel) return;
    this.zielSchluessel = key;
    this.ziele.setzen([{ id: `belohnung-${l.spiel.id}`, art: 'erkunden', x: z.x, y: z.y, titel: BELOHNUNG_TITEL[l.spiel.id] }]);
  }

  private melden(m: SteuerungsMeldung): void {
    for (const h of [...this.hoerer]) h(m);
  }
}
