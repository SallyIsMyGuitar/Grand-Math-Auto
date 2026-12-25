// TO-2: Spielt die Musikstücke (Z64). Ein Stück wird einmal im Hintergrund berechnet (OfflineAudioContext) und läuft dann als
// Schleife: kein Herunterladen und während des Spiels kaum Rechenzeit. Nur das aktuelle Stück liegt im Speicher (6 bis 12 MB).

import type { Ausgabe } from './ausgabe';
import type { TonEinstellungen } from './einstellungen';
import { PARTITUREN, type Klangfarbe, type Stueck } from './partituren';
import { setzen, type Satz, type Schlag } from './satz';

export const ABTASTRATE = 32000;
/** Länge der einzeln berechneten Abschnitte. */
const ABSCHNITT_S = 4;
/** Ausklang nach dem Abschnitt: längster Ton (ein Takt) und Echo. */
const NACHKLANG_S = 5;
const BLENDE_S = 0.25;

interface Farbe {
  readonly wellen: readonly { readonly art: OscillatorType; readonly faktor: number; readonly anteil: number; readonly cent?: number }[];
  readonly tiefpass: number;
  readonly anstieg: number;
  /** Zupfklänge verklingen, die übrigen halten bis zum Ende des Tons. */
  readonly verklingt: boolean;
  /** Anteil im Echo. */
  readonly echo: number;
}
const FARBEN: Readonly<Record<Klangfarbe, Farbe>> = {
  leitstimme: { wellen: [{ art: 'square', faktor: 1, anteil: 0.45 }, { art: 'triangle', faktor: 1, anteil: 0.6, cent: 6 }], tiefpass: 2400, anstieg: 0.015, verklingt: false, echo: 0.3 },
  zupf: { wellen: [{ art: 'triangle', faktor: 1, anteil: 0.9 }, { art: 'sawtooth', faktor: 1, anteil: 0.18, cent: 5 }], tiefpass: 2800, anstieg: 0.005, verklingt: true, echo: 0.2 },
  marimba: { wellen: [{ art: 'sine', faktor: 1, anteil: 1 }, { art: 'sine', faktor: 4, anteil: 0.2 }], tiefpass: 6000, anstieg: 0.004, verklingt: true, echo: 0.25 },
  akkordeon: { wellen: [{ art: 'sawtooth', faktor: 1, anteil: 0.35, cent: -7 }, { art: 'sawtooth', faktor: 1, anteil: 0.35, cent: 7 }, { art: 'square', faktor: 2, anteil: 0.08 }], tiefpass: 2200, anstieg: 0.03, verklingt: false, echo: 0.12 },
  flaeche: { wellen: [{ art: 'triangle', faktor: 1, anteil: 1, cent: -4 }, { art: 'triangle', faktor: 2, anteil: 0.3, cent: 4 }], tiefpass: 1200, anstieg: 0.25, verklingt: false, echo: 0 },
  bass: { wellen: [{ art: 'triangle', faktor: 1, anteil: 1 }, { art: 'square', faktor: 1, anteil: 0.12 }], tiefpass: 700, anstieg: 0.008, verklingt: true, echo: 0 },
};
const SCHLAEGE: Readonly<Record<Schlag, { readonly hz: number; readonly dauer: number; readonly laut: number }>> = {
  g: { hz: 90, dauer: 0.16, laut: 0.4 },
  k: { hz: 1800, dauer: 0.11, laut: 0.16 },
  h: { hz: 7500, dauer: 0.04, laut: 0.1 },
};

function einplanen(ctx: BaseAudioContext, satz: Satz, echoZeit: number): void {
  const aus = ctx.destination;
  // Je Klangfarbe ein Filter und ein Echo statt je Ton: weniger Knoten, schnelleres Berechnen.
  const wege = new Map<Klangfarbe, AudioNode>();
  const weg = (farbe: Klangfarbe): AudioNode => {
    const vorhanden = wege.get(farbe);
    if (vorhanden) return vorhanden;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = FARBEN[farbe].tiefpass;
    f.connect(aus);
    for (const [n, anteil] of [[1, FARBEN[farbe].echo], [2, FARBEN[farbe].echo / 2]] as const) {
      if (anteil === 0) continue;
      const v = ctx.createDelay(2);
      v.delayTime.value = echoZeit * n;
      const g = ctx.createGain();
      g.gain.value = anteil;
      f.connect(v).connect(g).connect(aus);
    }
    wege.set(farbe, f);
    return f;
  };
  for (const t of satz.toene) {
    const farbe = FARBEN[t.farbe];
    const ende = t.ab + t.dauer;
    const pegel = ctx.createGain();
    pegel.gain.setValueAtTime(0, t.ab);
    pegel.gain.linearRampToValueAtTime(t.laut, t.ab + farbe.anstieg);
    let stop: number;
    if (farbe.verklingt) {
      stop = ende + 0.25;
      pegel.gain.exponentialRampToValueAtTime(0.0005, stop);
    } else {
      stop = ende + 0.06;
      pegel.gain.setValueAtTime(t.laut, Math.max(t.ab + farbe.anstieg, ende - 0.05));
      pegel.gain.linearRampToValueAtTime(0, stop);
    }
    pegel.connect(weg(t.farbe));
    for (const w of farbe.wellen) {
      const o = ctx.createOscillator();
      o.type = w.art;
      o.frequency.value = t.hz * w.faktor;
      o.detune.value = w.cent ?? 0;
      const a = ctx.createGain();
      a.gain.value = w.anteil;
      o.connect(a).connect(pegel);
      o.start(t.ab);
      o.stop(stop);
    }
  }
  const rauschen = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate);
  const r = rauschen.getChannelData(0);
  for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
  for (const s of satz.schlaege) {
    const { hz, dauer, laut } = SCHLAEGE[s.art];
    const pegel = ctx.createGain();
    pegel.gain.setValueAtTime(laut, s.ab);
    pegel.gain.exponentialRampToValueAtTime(0.0005, s.ab + dauer);
    pegel.connect(aus);
    if (s.art === 'g') {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(hz, s.ab);
      o.frequency.exponentialRampToValueAtTime(hz / 2, s.ab + dauer);
      o.connect(pegel);
      o.start(s.ab);
      o.stop(s.ab + dauer);
    } else {
      const q = ctx.createBufferSource();
      q.buffer = rauschen;
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = hz;
      q.connect(f).connect(pegel);
      q.start(s.ab);
      q.stop(s.ab + dauer);
    }
  }
}

/** Töne und Schläge, die in [von, bis) beginnen, mit Zeiten ab `von`. */
const abschnitt = (satz: Satz, von: number, bis: number): Satz => {
  const darin = <T extends { readonly ab: number }>(liste: readonly T[]): T[] =>
    liste.filter((t) => t.ab >= von && t.ab < bis).map((t) => ({ ...t, ab: t.ab - von }));
  return { toene: darin(satz.toene), schlaege: darin(satz.schlaege), dauer: bis - von };
};

/** Berechnet ein Stück als nahtlose Schleife: Der Ausklang des Endes liegt über dem Anfang, die Lautstärke ist angeglichen. */
export async function berechnen(stueck: Stueck): Promise<AudioBuffer> {
  const p = PARTITUREN[stueck];
  const satz = setzen(p);
  const laenge = Math.round(satz.dauer * ABTASTRATE);
  const schleife = new AudioBuffer({ length: laenge, numberOfChannels: 1, sampleRate: ABTASTRATE });
  const ziel = schleife.getChannelData(0);
  // In Abschnitten: Die Rechenzeit wächst mit der Zahl der gleichzeitig eingeplanten Töne, ein ganzes Stück dauert ein Vielfaches.
  for (let ab = 0; ab < satz.dauer; ab += ABSCHNITT_S) {
    const teil = abschnitt(satz, ab, ab + ABSCHNITT_S);
    const offline = new OfflineAudioContext(1, (ABSCHNITT_S + NACHKLANG_S) * ABTASTRATE, ABTASTRATE);
    einplanen(offline, teil, 45 / p.bpm);
    const roh = (await offline.startRendering()).getChannelData(0);
    const versatz = Math.round(ab * ABTASTRATE);
    for (let i = 0; i < roh.length; i++) ziel[(versatz + i) % laenge]! += roh[i]!;
  }
  let quadrate = 0;
  for (const v of ziel) quadrate += v * v;
  const faktor = p.pegel / Math.sqrt(quadrate / laenge);
  for (let i = 0; i < laenge; i++) ziel[i]! *= faktor;
  return schleife;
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
        // Ohne OfflineAudioContext bleibt dieses Stück still; andere Stücke und das Spiel laufen weiter.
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
