// TO-3: Berechnet ein Musikstück außerhalb des Hauptthreads.

import { mischen } from './mischpult';
import { PARTITUREN, type Stueck } from './partituren';

const bereich = self as unknown as { onmessage: (e: MessageEvent<Stueck>) => void; postMessage(daten: unknown, uebergabe: Transferable[]): void };
bereich.onmessage = ({ data }) => {
  const m = mischen(PARTITUREN[data]);
  bereich.postMessage(m, [m.links.buffer, m.rechts.buffer]);
};
