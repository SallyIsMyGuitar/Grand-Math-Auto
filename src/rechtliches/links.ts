/** RT-1 – Links zu den Rechtsseiten auf dem Startbildschirm und im Menü. Unvollständige Seiten werden nicht verlinkt. */
import { ANGABEN, datenschutzBereit, impressumBereit, type Betreiberangaben } from './angaben';

export type Rechtsseite = 'impressum' | 'datenschutz' | 'lizenzen';

export const RECHTSSEITEN: Readonly<Record<Rechtsseite, string>> = {
  impressum: 'Impressum',
  datenschutz: 'Datenschutz',
  lizenzen: 'Lizenzen',
};

export function verfuegbareSeiten(a: Betreiberangaben = ANGABEN): Rechtsseite[] {
  return [...(impressumBereit(a) ? ['impressum' as const] : []), ...(datenschutzBereit(a) ? ['datenschutz' as const] : []), 'lizenzen'];
}

/** Neuer Tab, damit das laufende Spiel und die Tab-Sicherung erhalten bleiben. */
export function rechtslinks(praefix: string, a: Betreiberangaben = ANGABEN): string {
  const links = verfuegbareSeiten(a).map((s) => `<a href="./${s}.html" target="_blank" rel="noopener" data-testid="${praefix}-${s}">${RECHTSSEITEN[s]}</a>`);
  return `<nav class="rechtslinks" data-testid="${praefix}-rechtslinks" aria-label="Rechtliche Hinweise">${links.join('')}</nav>`;
}
