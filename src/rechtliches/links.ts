/** RT-1 – Links zu den Rechtsseiten auf dem Startbildschirm und im Menü. Die Seiten enthalten keine Angaben zu Personen (RT-E4). */
export type Rechtsseite = 'datenschutz' | 'lizenzen';

export const RECHTSSEITEN: Readonly<Record<Rechtsseite, string>> = {
  datenschutz: 'Datenschutz',
  lizenzen: 'Lizenzen',
};

export const SEITEN = Object.keys(RECHTSSEITEN) as Rechtsseite[];

/** Neuer Tab, damit das laufende Spiel und die Tab-Sicherung erhalten bleiben. */
export function rechtslinks(praefix: string): string {
  const links = SEITEN.map((s) => `<a href="./${s}.html" target="_blank" rel="noopener" data-testid="${praefix}-${s}">${RECHTSSEITEN[s]}</a>`);
  return `<nav class="rechtslinks" data-testid="${praefix}-rechtslinks" aria-label="Rechtliche Hinweise">${links.join('')}</nav>`;
}
