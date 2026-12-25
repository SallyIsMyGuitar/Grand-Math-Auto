// TO-3/TO-4: Ein Worker berechnet Musikstücke und Geräusche außerhalb des Hauptthreads; das Spiel ruckelt dabei nicht.
// Er lebt nur für eine Berechnung, danach ist sein Speicher wieder frei.

import { RATE } from './klangerzeuger';
import type { KlangName } from './klaenge';
import type { Stueck } from './partituren';
import type { Antwort, Auftrag } from './tonWorker';
import TonWorker from './tonWorker?worker&inline';

function puffer(kanaele: readonly Float32Array<ArrayBuffer>[]): AudioBuffer {
  const b = new AudioBuffer({ length: kanaele[0]!.length, numberOfChannels: kanaele.length, sampleRate: RATE });
  kanaele.forEach((k, i) => b.copyToChannel(k, i));
  return b;
}

function rechnen(auftrag: Auftrag, empfangen: (a: Antwort) => void): Promise<void> {
  return new Promise((fertig, gescheitert) => {
    const worker = new TonWorker();
    worker.onmessage = ({ data }: MessageEvent<Antwort>) => {
      empfangen(data);
      if (!data.fertig) return;
      worker.terminate();
      fertig();
    };
    worker.onerror = (e) => {
      worker.terminate();
      gescheitert(new Error(e.message));
    };
    worker.postMessage(auftrag);
  });
}

export async function musikRechnen(stueck: Stueck): Promise<AudioBuffer> {
  let schleife: AudioBuffer | null = null;
  await rechnen({ stueck }, (a) => {
    if (a.kanaele) schleife = puffer(a.kanaele);
  });
  return schleife!;
}

/** Liefert die Klänge einzeln, sobald sie fertig sind: Die Bedienung klingt sofort, die Umgebung etwas später. */
export const geraeuscheRechnen = (empfangen: (name: KlangName, puffer: AudioBuffer) => void): Promise<void> =>
  rechnen({ stueck: null }, (a) => {
    if (a.kanaele) empfangen(a.name!, puffer(a.kanaele));
  });
