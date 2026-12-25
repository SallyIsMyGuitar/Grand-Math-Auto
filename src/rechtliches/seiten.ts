/**
 * RT-1 – Inhalte der Rechtsseiten als eigenständige HTML-Dateien (ohne JavaScript lesbar). Erzeugt werden sie beim Build
 * durch `scripts/viteRechtsseiten.ts`. Die Texte sind allgemein gehalten, nennen keinen
 * Betreiber (RT-E4) und sind nicht rechtlich geprüft (RT-1).
 */
import { RECHTSSEITEN, SEITEN, type Rechtsseite } from './links';
import { SYMBOL_VERWEISE } from './symbolverweise';

/** Dateinamen der mitgelieferten Lizenztexte, relativ zur Startseite. */
export const LIZENZTEXTE = {
  phaser: 'lizenzen/phaser.txt',
  katex: 'lizenzen/katex.txt',
  katexSchriften: 'lizenzen/katex-schriften.txt',
  pressStart2P: 'lizenzen/press-start-2p.txt',
} as const;

const lizenzen = (): string => `
<h2>Grand Math Auto</h2>
<p>Alle Rechte vorbehalten. Ausgenommen sind die unten genannten fremden Bestandteile.</p>
<p>Alle Personen, Städte und Betriebe im Spiel sind erfunden. Ähnlichkeiten mit wirklichen Personen oder Orten sind nicht beabsichtigt.</p>
<h2>Bilder</h2>
<p>Die Porträts der Lehrkräfte wurden mit KI-Unterstützung (Claude) als Zeichenprogramm für dieses Spiel geschrieben. Sie zeigen keine wirklichen Personen.</p>
<h2>Musik und Geräusche</h2>
<p>Die Musikstücke wurden mit KI-Unterstützung (Claude) als Noten für dieses Spiel geschrieben. Musik und Geräusche berechnet dein Browser selbst, Aufnahmen sind nicht enthalten.</p>
<h2>Fremde Bestandteile</h2>
<ul>
<li><strong>Phaser</strong> (Spiel-Engine) © 2024 Richard Davey, Phaser Studio Inc., MIT-Lizenz. <a href="./${LIZENZTEXTE.phaser}">Lizenztext mit enthaltenen Bibliotheken</a></li>
<li><strong>KaTeX</strong> (Formelsatz) © 2013–2020 Khan Academy and other contributors, MIT-Lizenz. <a href="./${LIZENZTEXTE.katex}">Lizenztext</a></li>
<li><strong>KaTeX-Schriften</strong> © 2009–2010 Design Science, Inc., © 2014–2018 Khan Academy, SIL Open Font License 1.1. <a href="./${LIZENZTEXTE.katexSchriften}">Lizenztext</a></li>
<li><strong>Press Start 2P</strong> (Titelschrift) © 2012 The Press Start 2P Project Authors, SIL Open Font License 1.1. <a href="./${LIZENZTEXTE.pressStart2P}">Lizenztext</a></li>
</ul>`;

const datenschutz = (): string => `
<h2>Kurz gesagt</h2>
<p>Das Spiel fragt nicht nach deinem Namen. Es hat keine Benutzerkonten, keine Werbung, kein Tracking und keine Cookies. Dein Fortschritt bleibt auf deinem Gerät.</p>
<h2>Aufruf der Seite</h2>
<p>Das Spiel wird über GitHub Pages ausgeliefert, einen Dienst von GitHub in den USA. Beim Aufruf überträgt dein Browser technisch notwendige Daten wie die IP-Adresse, den Zeitpunkt und Angaben zum Browser. GitHub speichert die IP-Adresse aus Sicherheitsgründen. Mehr dazu steht in der <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a> (englisch).</p>
<p>Das Spiel selbst sendet keine Spieldaten und lädt keine Inhalte von anderen Anbietern.</p>
<h2>Speicher in deinem Browser</h2>
<p>Damit dein Fortschritt ein Neuladen übersteht, legt das Spiel ihn im Sitzungsspeicher (sessionStorage) des Tabs ab, ebenso den Stand der Einführung und ob du Musik oder Geräusche ausgeschaltet hast. Diese Daten verlassen dein Gerät nicht. Sie werden gelöscht, wenn du den Tab schließt oder im Menü „Neu beginnen“ bestätigst.</p>
<h2>Spielstandscode</h2>
<p>Der Code enthält nur Spieldaten wie XP, Sterne und das Aussehen der Spielfigur. Er enthält keinen Namen und keine Gerätekennung. Schreib deinen Namen nicht dazu.</p>`;

const INHALT: Readonly<Record<Rechtsseite, () => string>> = { datenschutz, lizenzen };

const STIL = `:root{color-scheme:light dark}body{margin:0 auto;max-width:42rem;padding:24px max(20px,env(safe-area-inset-left)) 48px;font:17px/1.55 system-ui,sans-serif;color:#22252a;background:#fbf8f0;overflow-wrap:anywhere}h1{font-size:1.7rem;margin:0 0 .5rem}h2{font-size:1.15rem;margin:1.8rem 0 .3rem}p{margin:.5rem 0}li{margin:.7rem 0}a{color:#0b5a8a}@media(prefers-color-scheme:dark){body{color:#ece7da;background:#1d1b22}a{color:#8ecbf0}}`;

/** Alle Seiten als Dateiname → HTML. */
export function rechtsseiten(): Record<string, string> {
  return Object.fromEntries(
    SEITEN.map((s) => [
      `${s}.html`,
      `<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8">
${SYMBOL_VERWEISE}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${RECHTSSEITEN[s]} – Grand Math Auto</title>
<style>${STIL}</style>
</head>
<body>
<main>
<h1>${RECHTSSEITEN[s]}</h1>
<p>Zum Weiterspielen schließe diesen Tab.</p>
${INHALT[s]().trim()}
</main>
</body>
</html>
`,
    ]),
  );
}
