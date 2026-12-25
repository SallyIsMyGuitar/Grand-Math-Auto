// TO-1: Geräusche über die Web-Audio-Schnittstelle, unabhängig von Phaser (dort bleibt `noAudio`, ZH-R08).

import { VEHICLE_PARAMS, type VehicleKind } from '../entities/vehicle';
import { KLAENGE, RANG, SAMMELZEIT_MS, type KlangName, type Teilklang } from './klaenge';
import type { Ausgabe } from './ausgabe';
import type { TonEinstellungen } from './einstellungen';

const GESAMTLAUTSTAERKE = 1;
/** Der Bandfilter lässt nur einen kleinen Teil des Rauschens durch; der Faktor gleicht die Lautstärke den Tönen an. */
const RAUSCH_AUSGLEICH = 5;
/** Ohne neue Meldung verstummt der Motor nach dieser Zeit (Pause, Menü, Aufgaben, Weltenauswahl). */
const MOTOR_NACHLAUF_S = 0.2;

/** Grundton in Hz und Lautstärke je Fahrzeugart; das Fahrrad hat keinen Motor. */
const MOTOR: Readonly<Record<VehicleKind, { readonly hz: number; readonly laut: number } | null>> = {
  kleinwagen: { hz: 58, laut: 0.05 },
  lieferwagen: { hz: 50, laut: 0.05 },
  bus: { hz: 42, laut: 0.055 },
  traktor: { hz: 34, laut: 0.07 },
  fahrrad: null,
  motorroller: { hz: 96, laut: 0.04 },
  taxi: { hz: 56, laut: 0.05 },
  muellwagen: { hz: 38, laut: 0.06 },
  cabrio: { hz: 66, laut: 0.055 },
  quad: { hz: 78, laut: 0.05 },
  kipplaster: { hz: 36, laut: 0.06 },
  gelaendewagen: { hz: 46, laut: 0.06 },
  wohnmobil: { hz: 44, laut: 0.055 },
  holztransporter: { hz: 34, laut: 0.06 },
  postauto: { hz: 54, laut: 0.05 },
};

interface Motor {
  readonly kind: VehicleKind;
  readonly toene: readonly OscillatorNode[];
  readonly filter: BiquadFilterNode;
  readonly pegel: GainNode;
}

/** Klang in einen Audiograph einplanen (auch für einen OfflineAudioContext, Hörprobe). */
export function klangEinplanen(ctx: BaseAudioContext, ziel: AudioNode, klang: readonly Teilklang[], start: number, rauschen: AudioBuffer): void {
  for (const t of klang) {
    const ab = start + t.ab;
    const ende = ab + t.dauer;
    const pegel = ctx.createGain();
    pegel.gain.setValueAtTime(0, ab);
    pegel.gain.linearRampToValueAtTime(t.quelle === 'rauschen' ? t.laut * RAUSCH_AUSGLEICH : t.laut, ab + Math.min(0.008, t.dauer / 4));
    pegel.gain.exponentialRampToValueAtTime(0.0001, ende);
    pegel.connect(ziel);
    let quelle: AudioScheduledSourceNode;
    let hoehe: AudioParam;
    if (t.quelle === 'rauschen') {
      const q = ctx.createBufferSource();
      q.buffer = rauschen;
      q.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.Q.value = 0.8;
      hoehe = band.frequency;
      q.connect(band).connect(pegel);
      quelle = q;
    } else {
      const q = ctx.createOscillator();
      q.type = t.quelle;
      hoehe = q.frequency;
      q.connect(pegel);
      quelle = q;
    }
    hoehe.setValueAtTime(t.hz, ab);
    if (t.bis !== undefined) hoehe.exponentialRampToValueAtTime(t.bis, ende);
    quelle.onended = () => pegel.disconnect();
    quelle.start(ab);
    quelle.stop(ende + 0.01);
  }
}

export function rauschenErzeugen(ctx: BaseAudioContext): AudioBuffer {
  const puffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate / 2), ctx.sampleRate);
  const daten = puffer.getChannelData(0);
  for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
  return puffer;
}

export class Tonwerk {
  private ausgang: GainNode | null = null;
  private rauschen: AudioBuffer | null = null;
  private motor: Motor | null = null;
  private wartend: KlangName | null = null;

  constructor(
    private readonly einstellungen: TonEinstellungen,
    private readonly ausgabe: Ausgabe,
  ) {
    einstellungen.onChange(() => {
      if (!this.einstellungen.an('geraeusche')) this.verstummen();
    });
  }

  private get ctx(): AudioContext | null {
    return this.ausgabe.ctx;
  }

  spiele(name: KlangName): void {
    if (!this.bereit) return;
    const rang = RANG[name];
    if (rang === undefined) {
      this.ausgeben(name);
      return;
    }
    if (this.wartend !== null) {
      if (rang > RANG[this.wartend]!) this.wartend = name;
      return;
    }
    this.wartend = name;
    setTimeout(() => {
      const k = this.wartend;
      this.wartend = null;
      if (k && this.bereit) this.ausgeben(k);
    }, SAMMELZEIT_MS);
  }

  /** Motor für den laufenden Simulationsschritt; ohne weitere Aufrufe verstummt er von selbst. */
  fahren(kind: VehicleKind, tempo: number): void {
    const werte = MOTOR[kind];
    const ctx = this.ctx;
    if (!this.bereit || !ctx || !werte) {
      this.motorAus();
      return;
    }
    if (this.motor?.kind !== kind) {
      this.motorAus();
      this.motor = this.motorBauen(ctx, kind);
    }
    const m = this.motor!;
    const anteil = Math.min(1, Math.abs(tempo) / VEHICLE_PARAMS[kind].maxSpeed);
    const t = ctx.currentTime;
    const hz = werte.hz * (1 + 1.5 * anteil);
    m.toene.forEach((o, i) => o.frequency.setTargetAtTime(hz * (i + 1), t, 0.08));
    m.filter.frequency.setTargetAtTime(260 + 520 * anteil, t, 0.08);
    m.pegel.gain.cancelScheduledValues(t);
    m.pegel.gain.setTargetAtTime(werte.laut * (0.55 + 0.45 * anteil), t, 0.06);
    m.pegel.gain.setTargetAtTime(0, t + MOTOR_NACHLAUF_S, 0.06);
  }

  motorAus(): void {
    const m = this.motor;
    if (!m) return;
    this.motor = null;
    const t = m.pegel.context.currentTime;
    m.pegel.gain.cancelScheduledValues(t);
    m.pegel.gain.setTargetAtTime(0, t, 0.05);
    for (const o of m.toene) o.stop(t + 0.4);
    m.toene[0]!.onended = () => m.pegel.disconnect();
  }

  private get bereit(): boolean {
    return this.ctx?.state === 'running' && this.einstellungen.an('geraeusche');
  }

  private verstummen(): void {
    this.wartend = null;
    this.motorAus();
  }

  private ausgeben(name: KlangName): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.rauschen ??= rauschenErzeugen(ctx);
    klangEinplanen(ctx, this.ziel(ctx), KLAENGE[name], ctx.currentTime, this.rauschen);
  }

  private ziel(ctx: AudioContext): GainNode {
    if (!this.ausgang) {
      this.ausgang = ctx.createGain();
      this.ausgang.gain.value = GESAMTLAUTSTAERKE;
      this.ausgang.connect(ctx.destination);
    }
    return this.ausgang;
  }

  private motorBauen(ctx: AudioContext, kind: VehicleKind): Motor {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const pegel = ctx.createGain();
    pegel.gain.value = 0;
    filter.connect(pegel).connect(this.ziel(ctx));
    // Grundton und Oktave, leicht verstimmt: klingt voller und ist auch auf kleinen Lautsprechern hörbar.
    const toene = (['sawtooth', 'square'] as const).map((type, i) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.detune.value = i * 9;
      o.connect(filter);
      o.start();
      return o;
    });
    return { kind, toene, filter, pegel };
  }
}
