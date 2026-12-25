// TO-1: Tonausgabe über die Web-Audio-Schnittstelle, unabhängig von Phaser (dort bleibt `noAudio`, ZH-R08). Der AudioContext
// entsteht erst bei einer Bedienung mit eingeschaltetem Ton: iPadOS gibt Ton nur nach einer Berührung frei. Ist die Seite im
// Hintergrund, ruht er.

import { VEHICLE_PARAMS, type VehicleKind } from '../entities/vehicle';
import { KLAENGE, RANG, SAMMELZEIT_MS, type KlangName, type Teilklang } from './klaenge';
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
  private ctx: AudioContext | null = null;
  private ausgang: GainNode | null = null;
  private rauschen: AudioBuffer | null = null;
  private motor: Motor | null = null;
  private wartend: KlangName | null = null;
  private gestoert = false;

  constructor(
    private readonly einstellungen: TonEinstellungen,
    private readonly kontext: () => AudioContext = () => new AudioContext(),
  ) {
    einstellungen.onChange(() => {
      if (this.einstellungen.an('geraeusche')) this.freischalten();
      else this.verstummen();
    });
  }

  /** Bei jeder Bedienung: AudioContext anlegen oder nach einer Unterbrechung (Anruf, Bildschirmsperre) wieder starten. */
  freischalten(): void {
    if (this.gestoert || !this.einstellungen.an('geraeusche')) return;
    try {
      if (!this.ctx) {
        // Ton als Beiwerk: Er mischt sich mit anderer Wiedergabe und beachtet die Stummschaltung des iPads.
        const sitzung = (navigator as { audioSession?: { type: string } }).audioSession;
        if (sitzung) sitzung.type = 'ambient';
        this.ctx = this.kontext();
        this.ausgang = this.ctx.createGain();
        this.ausgang.gain.value = GESAMTLAUTSTAERKE;
        this.ausgang.connect(this.ctx.destination);
        this.rauschen = rauschenErzeugen(this.ctx);
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    } catch {
      this.gestoert = true; // Ohne Tonausgabe läuft das Spiel stumm weiter.
    }
  }

  /** Seite im Hintergrund (`true`) bzw. wieder sichtbar. */
  ruhen(ruht: boolean): void {
    if (!this.ctx) return;
    if (ruht) void this.ctx.suspend().catch(() => {});
    else this.freischalten();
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
    // Kurz nachlaufen lassen, damit das Abschalten nicht knackt; danach kostet der Ton keine Rechenzeit mehr.
    setTimeout(() => {
      if (!this.einstellungen.an('geraeusche')) this.ruhen(true);
    }, 500);
  }

  private ausgeben(name: KlangName): void {
    if (this.ctx && this.ausgang && this.rauschen) klangEinplanen(this.ctx, this.ausgang, KLAENGE[name], this.ctx.currentTime, this.rauschen);
  }

  private motorBauen(ctx: AudioContext, kind: VehicleKind): Motor {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const pegel = ctx.createGain();
    pegel.gain.value = 0;
    filter.connect(pegel).connect(this.ausgang!);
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
