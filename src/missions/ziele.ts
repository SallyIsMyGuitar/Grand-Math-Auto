// Aktive Missionsziele in der Welt (SP-5/SP-6, S-E5, S-E7). Die Missionsmechanik setzt sie, Minimap und Entdeckerkarte
// zeigen sie als temporäre Zielmarken. Keine Speicherung: Ziele gelten nur, solange der Auftrag läuft.

/** Art des Ziels: bestimmt Form und Beschriftung der Marke. */
export type ZielArt = 'abholen' | 'abgeben' | 'suchen' | 'erkunden' | 'raetsel';

export interface MissionsZiel {
  readonly id: string;
  readonly art: ZielArt;
  readonly x: number;
  readonly y: number;
  /** Suchkreis in Weltpixeln (nur `suchen`): Die Marke zeigt den Bereich, nicht den genauen Fundort. */
  readonly radius?: number;
  /** Kurzer Text für Bildschirmleser und Legende, z. B. „Paket abgeben bei der Bäckerei“. */
  readonly titel: string;
}

/** Lesende Sicht auf Zielmarken (Minimap, Entdeckerkarte). */
export interface ZielQuelle {
  readonly aktuell: readonly MissionsZiel[];
}

/** BE-4: mehrere Quellen gemeinsam anzeigen (Spezialmission und Begebenheiten). */
export function zieleVereinen(...quellen: readonly (ZielQuelle | null | undefined)[]): ZielQuelle {
  const q = quellen.filter((x): x is ZielQuelle => !!x);
  return {
    get aktuell() {
      return q.length === 1 ? q[0]!.aktuell : q.flatMap((x) => x.aktuell);
    },
  };
}

export class Missionsziele implements ZielQuelle {
  private liste: readonly MissionsZiel[] = [];
  private readonly hoerer = new Set<(z: readonly MissionsZiel[]) => void>();

  get aktuell(): readonly MissionsZiel[] {
    return this.liste;
  }

  setzen(ziele: readonly MissionsZiel[]): void {
    this.liste = ziele.map((z) => ({ ...z }));
    for (const h of this.hoerer) h(this.liste);
  }

  leeren(): void {
    if (this.liste.length) this.setzen([]);
  }

  onChange(h: (z: readonly MissionsZiel[]) => void): () => void {
    this.hoerer.add(h);
    return () => this.hoerer.delete(h);
  }
}
