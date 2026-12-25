// TO-3/TO-4: Berechnet ein Musikstück oder alle Geräusche außerhalb des Hauptthreads.

import { ALLE_KLAENGE, berechnen } from './geraeusche';
import type { KlangName } from './klaenge';
import { mischen } from './mischpult';
import { PARTITUREN, type Stueck } from './partituren';

/** `stueck` null: alle Geräusche. */
export interface Auftrag {
  readonly stueck: Stueck | null;
}
export interface Antwort {
  readonly name?: KlangName;
  readonly kanaele?: readonly Float32Array<ArrayBuffer>[];
  readonly fertig: boolean;
}

const bereich = self as unknown as { onmessage: (e: MessageEvent<Auftrag>) => void; postMessage(daten: Antwort, uebergabe: Transferable[]): void };
const senden = (a: Antwort): void => bereich.postMessage(a, (a.kanaele ?? []).map((k) => k.buffer));
bereich.onmessage = ({ data: { stueck } }) => {
  if (stueck) {
    const m = mischen(PARTITUREN[stueck]);
    senden({ kanaele: [m.links, m.rechts], fertig: true });
    return;
  }
  for (const name of ALLE_KLAENGE) for (const kanaele of berechnen(name)) senden({ name, kanaele, fertig: false });
  senden({ fertig: true });
};
