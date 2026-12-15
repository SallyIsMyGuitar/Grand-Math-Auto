/**
 * Bestandsvergleich der Serienregression (GRAFIK-04.2; GIF-Unterscheidung GRAFIK-04.2.2).
 *
 * merkmale(p): SHA-256 der Bytes, der dekodierten Pixel und – bei GIF – der Frame-Verzögerungen. PNG: Pixel als
 * RGBA mit 8 Bit; GIF: alle Frames nach -coalesce als RGBA, Frame-Anzahl und Verzögerungen (%T) getrennt.
 * vergleiche(): zählt (n.menge, n.pixel, n.bytes) und klassifiziert jede Abweichung als „nur in …“, „Pixel ≠“, „Frame-Verzögerung ≠“ oder „Bytes ≠ (Pixel
 * und Verzögerungen gleich)“. Ob eine reine Byteabweichung ein Fehler ist, entscheidet pixelReicht: Für den
 * Determinismusvergleich zweier Läufe ist sie immer ein Fehler.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { im } from '../lib/image.mjs';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

export function merkmale(p) {
  const bytes = sha(readFileSync(p));
  if (p.endsWith('.png')) return { bytes, pixel: sha(im('convert', [p, '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 28 })), verzoegerung: '' };
  if (p.endsWith('.gif')) {
    const pixel = sha(im('convert', [p, '-coalesce', '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 28 }));
    const frames = String(im('identify', ['-format', '%T:%wx%h;', p], { encoding: 'utf8' })).split(';').filter(Boolean).map((t) => t.split(':'));
    return { bytes, pixel: `${pixel}|${frames.map((t) => t[1]).join(',')}`, verzoegerung: frames.map((t) => t[0]).join(',') };
  }
  return { bytes, pixel: bytes, verzoegerung: '' };
}

export function vergleiche(a, b, nameA, nameB, pixelReicht) {
  const fehler = [], hinweise = [], n = { menge: 0, pixel: 0, bytes: 0 };
  for (const f of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(f), y = b.get(f);
    if (!x) { n.menge++; fehler.push(`${f}: nur in ${nameB}`); }
    else if (!y) { n.menge++; fehler.push(`${f}: nur in ${nameA}`); }
    else {
      const art = [];
      if (x.pixel !== y.pixel) art.push('Pixel');
      if (x.verzoegerung !== y.verzoegerung) art.push(`Frame-Verzögerung (${x.verzoegerung} ≠ ${y.verzoegerung})`);
      if (art.length) { n.pixel++; fehler.push(`${f}: ${art.join(' und ')} ${nameA} ≠ ${nameB}`); }
      else if (x.bytes !== y.bytes) { n.bytes++; (pixelReicht ? hinweise : fehler).push(`${f}: Bytes ${nameA} ≠ ${nameB} (Pixel und Verzögerungen gleich)`); }
    }
  }
  return { fehler, hinweise, n };
}

const anzahl = (k) => `${k} ${k === 1 ? 'Datei' : 'Dateien'}`;
/** Statusangabe eines Vergleichs, die genau das geprüfte Ergebnis wiedergibt (GR-56, auf die Serie übertragen). */
export function status({ n }) {
  if (!n.menge && !n.pixel && !n.bytes) return 'bytegleich (damit pixelgleich)';
  return [n.menge && `${anzahl(n.menge)} nur auf einer Seite (fehlend bzw. zusätzlich)`, n.pixel && `${anzahl(n.pixel)} mit Pixel- oder Verzögerungsabweichung`,
    n.bytes && `${anzahl(n.bytes)} mit Byteabweichung bei gleichen Pixeln und Verzögerungen`].filter(Boolean).join(', ');
}
export { anzahl };
