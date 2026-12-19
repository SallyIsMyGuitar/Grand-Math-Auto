// Steuerung der Belohnungsspiele im laufenden Spiel (BS-E1): Start am Streckenposten, Fahrzeug bereitstellen, Ablauf in
// Simulationszeit, Zielmarke auf der Minimap, Abbruch beim Aussteigen, Medaille in den Fortschritt. Ohne Phaser und DOM.

import type { GameCore } from '../game/core';
import type { Missionsziele } from '../missions/ziele';
import { BELOHNUNG_AB_XP, BELOHNUNG_TITEL, belohnungFrei, type BelohnungsId } from '../progress/belohnung';
import { rankFor } from '../progress/ranks';
import type { ProgressStore } from '../progress/store';
import { belohnungsspiel, POSTEN_PREFIX, type Belohnungsspiel } from './katalog';
import { BelohnungsLauf, type BelohnungsMeldung } from './motor';

export type SteuerungsMeldung =
  | { readonly art: 'start'; readonly spiel: Belohnungsspiel }
  | { readonly art: 'abgebrochen'; readonly spiel: Belohnungsspiel }
  | (BelohnungsMeldung & { readonly spiel: Belohnungsspiel; readonly bestzeit?: number | null });

export type Startpruefung = { readonly ok: true } | { readonly ok: false; readonly grund: string };

/** Spielkennung eines Streckenpostens (Anbieter-ID) oder null. */
export function spielVonPosten(providerId: string): Belohnungsspiel | null {
  return providerId.startsWith(POSTEN_PREFIX) ? (belohnungsspiel(providerId.slice(POSTEN_PREFIX.length)) ?? null) : null;
}

/** Zeit als „0:27,4“. */
export function zeitText(sekunden: number): string {
  const zehntel = Math.floor(sekunden * 10 + 1e-6);
  const m = Math.floor(zehntel / 600);
  const s = Math.floor((zehntel % 600) / 10);
  return `${m}:${String(s).padStart(2, '0')},${zehntel % 10}`;
}

export class BelohnungsSteuerung {
  private laufend: BelohnungsLauf | null = null;
  private fahrzeugId: string | null = null;
  /** Bestzeiten der Sitzung (nicht im Spielstandscode, BS-E1). */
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

  get lauf(): BelohnungsLauf | null {
    return this.laufend;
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
    if (this.laufend) return { ok: false, grund: 'Es läuft schon ein Belohnungsspiel.' };
    const s = this.sperre();
    if (s) return { ok: false, grund: s };
    if (this.core.mode !== 'onFoot' || this.core.interiorId !== null) return { ok: false, grund: 'Starten kannst du nur zu Fuß am Streckenposten.' };
    return { ok: true };
  }

  starten(id: BelohnungsId): boolean {
    const spiel = belohnungsspiel(id);
    if (!spiel || !this.startbar(id).ok) return false;
    const fahrzeug = this.core.inFahrzeugSetzen(spiel.fahrzeug, spiel.start);
    if (!fahrzeug) return false;
    this.fahrzeugId = fahrzeug;
    this.laufend = new BelohnungsLauf(spiel);
    this.zielSetzen();
    this.melden({ art: 'start', spiel });
    return true;
  }

  abbrechen(): void {
    const l = this.laufend;
    if (!l) return;
    this.beenden();
    this.melden({ art: 'abgebrochen', spiel: l.spiel });
  }

  destroy(): void {
    this.offSchritt();
    if (this.laufend) this.ziele?.leeren();
    this.laufend = null;
    this.hoerer.clear();
  }

  private beenden(): void {
    this.laufend = null;
    this.fahrzeugId = null;
    this.zielSchluessel = '';
    this.ziele?.leeren();
  }

  private schritt(dt: number): void {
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

  private zielSetzen(): void {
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
