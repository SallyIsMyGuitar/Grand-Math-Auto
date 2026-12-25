// TO-1: Toneinstellungen (N91, Z65). Sie liegen wie die Tab-Sicherung im `sessionStorage` des Tabs: kein `localStorage`, keine
// Cookies, keine personenbezogenen Daten (N21, docs/betrieb/DATENSCHUTZ.md). „Neu beginnen“ ändert sie nicht.
// TO-5: Vorgabe aus. Gespeichert wird erst mit der ersten Wahl, danach stehen die ausgeschalteten Tonarten in der Ablage.

export const TON_SCHLUESSEL = 'gma.ton';

/** Getrennt schaltbare Tonarten. */
export const TON_ARTEN = ['musik', 'geraeusche'] as const;
export type TonArt = (typeof TON_ARTEN)[number];

export const TON_NAMEN: Readonly<Record<TonArt, string>> = { musik: 'Musik', geraeusche: 'Geräusche' };

function speicher(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

export class TonEinstellungen {
  private readonly aus = new Set<TonArt>(TON_ARTEN);
  private readonly hoerer = new Set<() => void>();

  constructor(private readonly ablage: Pick<Storage, 'getItem' | 'setItem'> | null = speicher()) {
    try {
      const gespeichert = this.ablage?.getItem(TON_SCHLUESSEL)?.split(',');
      if (gespeichert) for (const art of TON_ARTEN) if (!gespeichert.includes(`${art}:aus`)) this.aus.delete(art);
    } catch {
      // Speicher gesperrt: Es gilt die Vorgabe (aus).
    }
  }

  an(art: TonArt): boolean {
    return !this.aus.has(art);
  }

  setzen(art: TonArt, an: boolean): void {
    if (this.an(art) === an) return;
    if (an) this.aus.delete(art);
    else this.aus.add(art);
    try {
      this.ablage?.setItem(TON_SCHLUESSEL, [...this.aus].map((a) => `${a}:aus`).join(','));
    } catch {
      // Speicher gesperrt: Die Einstellung gilt nur für diese Seite.
    }
    for (const h of [...this.hoerer]) h();
  }

  onChange(h: () => void): () => void {
    this.hoerer.add(h);
    return () => this.hoerer.delete(h);
  }
}

/** Eine Einstellung für Startbildschirm, Menü und alle Spielinstanzen der Seite. */
export const tonEinstellungen = new TonEinstellungen();
