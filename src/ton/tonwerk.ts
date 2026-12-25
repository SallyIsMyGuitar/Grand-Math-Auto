// TO-1/TO-4: Spielt die Geräusche über die Web-Audio-Schnittstelle, unabhängig von Phaser (dort bleibt `noAudio`, ZH-R08).
// Zwei Wege: Bedienung und Erfolg klingen immer; alles aus der Spielwelt hängt an `weltPuls` und verstummt von selbst,
// sobald die Welt steht (Dialog, Menü, Aufgaben; Z66).

import type { Ausgabe } from './ausgabe';
import type { TonEinstellungen } from './einstellungen';
import { RANG, SAMMELZEIT_MS, type Einzelklang, type Klangart, type KlangName, type Schleifenklang } from './klaenge';
import { geraeuscheRechnen } from './rechenwerk';

/** Ohne neuen Puls verstummt die Spielwelt nach dieser Zeit. */
const NACHLAUF_S = 0.3;
/** Leiser als dies ist unhörbar. */
const STILL = 0.004;
/** Höchstzahl gleichzeitig klingender Weltgeräusche; darüber entfallen neue. */
const STIMMEN = 24;

interface Schleife {
  readonly klang: Schleifenklang;
  readonly quelle: AudioBufferSourceNode;
  readonly pegel: GainNode;
  readonly seite: StereoPannerNode;
  laut: number;
}

interface Ausgaenge {
  readonly bedienung: GainNode;
  readonly welt: GainNode;
  readonly hall: GainNode;
}

/** Kurzer Nachhall für Innenräume: abklingendes Rauschen, links und rechts verschieden. */
function raumantwort(ctx: BaseAudioContext): AudioBuffer {
  const n = Math.floor(ctx.sampleRate * 1.1);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let k = 0; k < 2; k++) {
    const x = b.getChannelData(k);
    let tief = 0;
    for (let i = 0; i < n; i++) {
      const t = i / ctx.sampleRate;
      // Höhen verklingen schneller als Tiefen.
      tief += (Math.random() * 2 - 1 - tief) * (0.12 + 0.6 * Math.exp(-t / 0.12));
      x[i] = t < 0.008 ? 0 : tief * Math.exp(-t / 0.22);
    }
  }
  return b;
}

export class Tonwerk {
  private readonly klaenge = new Map<KlangName, AudioBuffer[]>();
  private readonly zuletzt = new Map<KlangName, number>();
  private readonly schleifen = new Map<string, Schleife>();
  private ausgaenge: Ausgaenge | null = null;
  private wartend: { readonly name: Einzelklang; readonly art: Klangart } | null = null;
  private laedt = false;
  private stimmen = 0;
  private raum = 0;

  constructor(
    private readonly einstellungen: TonEinstellungen,
    private readonly ausgabe: Ausgabe,
    private readonly rechnen: typeof geraeuscheRechnen = geraeuscheRechnen,
  ) {
    einstellungen.onChange(() => {
      if (this.einstellungen.an('geraeusche')) this.laden();
      else {
        this.wartend = null;
        this.weltStille();
      }
    });
  }

  /** Klänge berechnen lassen (einmal je Seite); bei der ersten Bedienung mit eingeschalteten Geräuschen. */
  laden(): void {
    if (this.laedt || !this.einstellungen.an('geraeusche') || !this.ausgabe.ctx) return;
    this.laedt = true;
    this.rechnen((name, puffer) => {
      const fassungen = this.klaenge.get(name);
      if (fassungen) fassungen.push(puffer);
      else this.klaenge.set(name, [puffer]);
    }).catch(() => {
      // Ohne Worker fehlen die übrigen Klänge; das Spiel läuft weiter.
    });
  }

  /** Bedienung und Erfolg. Klänge mit Rang werden kurz gesammelt, nur der wichtigste klingt. */
  spiele(name: Einzelklang, art: Klangart = {}): void {
    if (!this.bereit) return;
    const rang = RANG[name];
    if (rang === undefined) {
      this.ausgeben(name, art, 'bedienung');
      return;
    }
    if (this.wartend !== null) {
      if (rang > RANG[this.wartend.name]!) this.wartend = { name, art };
      return;
    }
    this.wartend = { name, art };
    setTimeout(() => {
      const k = this.wartend;
      this.wartend = null;
      if (k && this.bereit) this.ausgeben(k.name, k.art, 'bedienung');
    }, SAMMELZEIT_MS);
  }

  /** Einzelnes Geräusch der Spielwelt (Schritt, Tür, Tier). */
  spieleWelt(name: Einzelklang, art: Klangart = {}): void {
    if (this.bereit && this.stimmen < STIMMEN && (art.laut ?? 1) > 0.01) this.ausgeben(name, art, 'welt');
  }

  /**
   * Dauergeräusch der Spielwelt unter einem eigenen Schlüssel einstellen: beginnt bei Bedarf, gleitet zu den neuen Werten und
   * endet, sobald es unhörbar wird. `traege` = Übergangszeit in Sekunden.
   */
  schleife(schluessel: string, klang: Schleifenklang, { laut = 1, tempo = 1, seite = 0 }: Klangart, traege = 0.12): void {
    const ctx = this.ausgabe.ctx;
    if (!ctx || !this.bereit) return;
    const t = ctx.currentTime;
    let s = this.schleifen.get(schluessel);
    if (s && (s.klang !== klang || laut < STILL)) {
      this.schleifeAus(schluessel, traege);
      s = undefined;
    }
    if (laut < STILL) return;
    if (!s) {
      const puffer = this.klaenge.get(klang)?.[0];
      if (!puffer) return;
      s = this.beginnen(ctx, klang, puffer);
      s.quelle.playbackRate.value = tempo;
      s.seite.pan.value = seite;
      this.schleifen.set(schluessel, s);
    }
    if (laut !== s.laut) s.pegel.gain.setTargetAtTime(laut, t, traege);
    s.laut = laut;
    s.quelle.playbackRate.setTargetAtTime(tempo, t, Math.min(traege, 0.08));
    s.seite.pan.setTargetAtTime(seite, t, 0.1);
  }

  schleifeAus(schluessel: string, traege = 0.05): void {
    const s = this.schleifen.get(schluessel);
    if (!s) return;
    const t = this.ausgabe.ctx?.currentTime ?? 0;
    this.schleifen.delete(schluessel);
    s.pegel.gain.cancelScheduledValues(t);
    s.pegel.gain.setTargetAtTime(0, t, traege);
    s.quelle.stop(t + 6 * traege);
  }

  /** Die Spielwelt läuft; ohne weitere Aufrufe blendet sie sich aus. */
  weltPuls(): void {
    const ctx = this.ausgabe.ctx;
    if (!ctx || !this.bereit) return;
    const g = this.ziele(ctx).welt.gain;
    const t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(1, t, 0.05);
    g.setTargetAtTime(0, t + NACHLAUF_S, 0.1);
  }

  /** Nachhall der Umgebung: 0 im Freien bis 1 in Kirche und Halle. */
  raumklang(anteil: number): void {
    this.raum = anteil;
    const ctx = this.ausgabe.ctx;
    if (this.ausgaenge && ctx) this.ausgaenge.hall.gain.setTargetAtTime(anteil, ctx.currentTime, 0.05);
  }

  /** Alle Dauergeräusche beenden (Verlassen der Welt, Ton aus). */
  weltStille(): void {
    for (const schluessel of [...this.schleifen.keys()]) this.schleifeAus(schluessel);
  }

  private get bereit(): boolean {
    return this.ausgabe.ctx?.state === 'running' && this.einstellungen.an('geraeusche');
  }

  private ausgeben(name: Einzelklang, { laut = 1, tempo = 1, seite = 0 }: Klangart, weg: 'bedienung' | 'welt'): void {
    const ctx = this.ausgabe.ctx;
    const fassungen = this.klaenge.get(name);
    if (!ctx || !fassungen) return;
    const quelle = ctx.createBufferSource();
    quelle.buffer = fassungen[this.fassung(name, fassungen.length)]!;
    quelle.playbackRate.value = tempo;
    const pegel = ctx.createGain();
    pegel.gain.value = laut;
    let letzter: AudioNode = pegel;
    quelle.connect(pegel);
    if (seite !== 0) {
      const p = ctx.createStereoPanner();
      p.pan.value = seite;
      pegel.connect(p);
      letzter = p;
    }
    letzter.connect(this.ziele(ctx)[weg]);
    if (weg === 'welt') this.stimmen++;
    quelle.onended = () => {
      letzter.disconnect();
      if (weg === 'welt') this.stimmen--;
    };
    quelle.start();
  }

  /** Zufällige Fassung, nie dieselbe zweimal nacheinander. */
  private fassung(name: KlangName, anzahl: number): number {
    if (anzahl === 1) return 0;
    const alt = this.zuletzt.get(name) ?? -1;
    const i = alt < 0 ? Math.floor(Math.random() * anzahl) : (alt + 1 + Math.floor(Math.random() * (anzahl - 1))) % anzahl;
    this.zuletzt.set(name, i);
    return i;
  }

  private beginnen(ctx: AudioContext, klang: Schleifenklang, puffer: AudioBuffer): Schleife {
    const quelle = ctx.createBufferSource();
    quelle.buffer = puffer;
    quelle.loop = true;
    const pegel = ctx.createGain();
    pegel.gain.value = 0;
    const seite = ctx.createStereoPanner();
    quelle.connect(pegel).connect(seite).connect(this.ziele(ctx).welt);
    quelle.onended = () => seite.disconnect();
    // An zufälliger Stelle beginnen: Zwei gleiche Schleifen laufen nie im Gleichtakt.
    quelle.start(0, Math.random() * puffer.duration);
    return { klang, quelle, pegel, seite, laut: 0 };
  }

  private ziele(ctx: AudioContext): Ausgaenge {
    if (this.ausgaenge) return this.ausgaenge;
    // Begrenzer: Auch wenn vieles zugleich klingt, übersteuert nichts.
    const summe = ctx.createDynamicsCompressor();
    summe.threshold.value = -9;
    summe.knee.value = 6;
    summe.ratio.value = 12;
    summe.attack.value = 0.002;
    summe.release.value = 0.12;
    summe.connect(ctx.destination);
    const bedienung = ctx.createGain();
    bedienung.connect(summe);
    const welt = ctx.createGain();
    welt.gain.value = 0;
    welt.connect(summe);
    const hall = ctx.createGain();
    hall.gain.value = this.raum;
    const falter = ctx.createConvolver();
    falter.buffer = raumantwort(ctx);
    welt.connect(hall).connect(falter).connect(summe);
    this.ausgaenge = { bedienung, welt, hall };
    return this.ausgaenge;
  }
}
