// TO-2/TO-3: Spielt die Musikstücke (Z64). Ein Stück wird einmal in einem Worker berechnet und läuft dann als Schleife: kein
// Herunterladen, das Spiel ruckelt dabei nicht. Nur das aktuelle Stück liegt im Speicher (rund 20 MB, Stereo).

import type { Ausgabe } from './ausgabe';
import type { TonEinstellungen } from './einstellungen';
import { RATE } from './klangerzeuger';
import type { Mischung } from './mischpult';
import MusikWorker from './musikWorker?worker&inline';
import type { Stueck } from './partituren';

const BLENDE_S = 0.25;

/** Der Worker lebt nur für eine Berechnung; danach ist sein Speicher wieder frei. */
export function berechnen(stueck: Stueck): Promise<AudioBuffer> {
  return new Promise<AudioBuffer>((fertig, gescheitert) => {
    const worker = new MusikWorker();
    worker.onmessage = ({ data }: MessageEvent<Mischung>) => {
      worker.terminate();
      const schleife = new AudioBuffer({ length: data.links.length, numberOfChannels: 2, sampleRate: RATE });
      schleife.copyToChannel(data.links, 0);
      schleife.copyToChannel(data.rechts, 1);
      fertig(schleife);
    };
    worker.onerror = (e) => {
      worker.terminate();
      gescheitert(new Error(e.message));
    };
    worker.postMessage(stueck);
  });
}

interface Wiedergabe {
  readonly quelle: AudioBufferSourceNode;
  readonly pegel: GainNode;
  /** Zeitpunkt des Schleifenbeginns auf der Uhr des AudioContext. */
  readonly beginn: number;
}

export class Musik {
  private stueck: Stueck | null = null;
  private bereit: { readonly stueck: Stueck; readonly schleife: AudioBuffer; stelle: number } | null = null;
  private inArbeit: Stueck | null = null;
  private laeuft: Wiedergabe | null = null;
  private pausiert = false;

  constructor(
    private readonly einstellungen: TonEinstellungen,
    private readonly ausgabe: Ausgabe,
    private readonly rechnen: (stueck: Stueck) => Promise<AudioBuffer> = berechnen,
  ) {
    einstellungen.onChange(() => this.abgleichen());
  }

  /** Welches Stück gerade zu hören ist (Tests). */
  get hoerbar(): Stueck | null {
    return this.laeuft ? (this.bereit?.stueck ?? null) : null;
  }

  /** Stück für Startbildschirm oder Welt; dasselbe Stück läuft ohne Neubeginn weiter. */
  setzen(stueck: Stueck): void {
    this.stueck = stueck;
    this.abgleichen();
  }

  /** Während der Aufgaben schweigt die Musik (Z66) und läuft danach an derselben Stelle weiter. */
  pausieren(pausiert: boolean): void {
    this.pausiert = pausiert;
    this.abgleichen();
  }

  /** Nach jeder Bedienung und jeder Änderung: startet, wechselt oder verstummt passend zum Zustand. */
  abgleichen(): void {
    const ctx = this.ausgabe.ctx;
    const stueck = this.stueck;
    // Ist das neue Stück noch in Arbeit, verstummt das alte: In einer Welt spielt nie die Musik einer anderen.
    const passt = this.bereit !== null && this.bereit.stueck === stueck;
    if (!ctx || stueck === null || !this.einstellungen.an('musik') || this.pausiert || !passt) this.anhalten();
    if (!ctx || stueck === null || !this.einstellungen.an('musik')) return;
    if (!passt) this.vorbereiten(stueck);
    else if (!this.pausiert && !this.laeuft) this.starten(ctx);
  }

  private vorbereiten(stueck: Stueck): void {
    if (this.inArbeit !== null) return; // danach gleicht `finally` erneut ab
    this.inArbeit = stueck;
    this.bereit = null;
    void this.rechnen(stueck)
      .then((schleife) => {
        this.bereit = { stueck, schleife, stelle: 0 };
      })
      .catch(() => {
        // Ohne Worker bleibt dieses Stück still; andere Stücke und das Spiel laufen weiter.
        if (this.stueck === stueck) this.stueck = null;
      })
      .finally(() => {
        this.inArbeit = null;
        this.abgleichen();
      });
  }

  private starten(ctx: AudioContext): void {
    const { schleife, stelle } = this.bereit!;
    const quelle = ctx.createBufferSource();
    quelle.buffer = schleife;
    quelle.loop = true;
    const pegel = ctx.createGain();
    pegel.gain.setValueAtTime(0, ctx.currentTime);
    pegel.gain.linearRampToValueAtTime(1, ctx.currentTime + BLENDE_S);
    quelle.connect(pegel).connect(ctx.destination);
    quelle.onended = () => pegel.disconnect();
    quelle.start(0, stelle);
    this.laeuft = { quelle, pegel, beginn: ctx.currentTime - stelle };
  }

  private anhalten(): void {
    const w = this.laeuft;
    const ctx = this.ausgabe.ctx;
    if (!w || !ctx) return;
    this.laeuft = null;
    const t = ctx.currentTime;
    if (this.bereit) this.bereit.stelle = (t - w.beginn) % this.bereit.schleife.duration;
    w.pegel.gain.cancelScheduledValues(t);
    w.pegel.gain.setTargetAtTime(0, t, BLENDE_S / 4);
    w.quelle.stop(t + BLENDE_S);
  }
}
