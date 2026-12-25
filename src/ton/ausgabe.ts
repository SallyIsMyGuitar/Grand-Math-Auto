// TO-1/TO-2: Gemeinsamer AudioContext für Geräusche und Musik. Er entsteht erst bei einer Bedienung mit eingeschaltetem Ton:
// iPadOS gibt Ton nur nach einer Berührung frei. Er ruht, wenn die Seite im Hintergrund oder alles ausgeschaltet ist.

import { TON_ARTEN, type TonEinstellungen } from './einstellungen';

export class Ausgabe {
  private kontext: AudioContext | null = null;
  private gestoert = false;

  constructor(
    private readonly einstellungen: TonEinstellungen,
    private readonly erzeugen: () => AudioContext = () => new AudioContext(),
  ) {
    einstellungen.onChange(() => {
      if (this.gewuenscht) this.freischalten();
      // Kurz nachlaufen lassen, damit das Abschalten nicht knackt; danach kostet der Ton keine Rechenzeit mehr.
      else setTimeout(() => {
        if (!this.gewuenscht) this.ruhen(true);
      }, 500);
    });
  }

  get ctx(): AudioContext | null {
    return this.kontext;
  }

  /** Bei jeder Bedienung: AudioContext anlegen oder nach einer Unterbrechung (Anruf, Bildschirmsperre) wieder starten. */
  freischalten(): void {
    if (this.gestoert || !this.gewuenscht) return;
    try {
      this.kontext ??= this.erzeugen();
      if (this.kontext.state !== 'running') void this.kontext.resume().catch(() => {});
    } catch {
      this.gestoert = true; // Ohne Tonausgabe läuft das Spiel stumm weiter.
    }
  }

  /** Seite im Hintergrund (`true`) bzw. wieder sichtbar. */
  ruhen(ruht: boolean): void {
    if (!this.kontext) return;
    if (ruht) void this.kontext.suspend().catch(() => {});
    else this.freischalten();
  }

  private get gewuenscht(): boolean {
    return TON_ARTEN.some((art) => this.einstellungen.an(art));
  }
}
