/**
 * RT-1 – Inhalte der Rechtsseiten als eigenständige HTML-Dateien (ohne JavaScript lesbar). Erzeugt werden sie beim Build
 * durch `scripts/viteRechtsseiten.ts`. Die Texte sind Entwürfe ohne rechtliche Prüfung (DECISIONS.md RT-1).
 */
import { ANGABEN, type Betreiberangaben } from './angaben';
import { RECHTSSEITEN, verfuegbareSeiten, type Rechtsseite } from './links';

/** Dateinamen der mitgelieferten Lizenztexte, relativ zur Startseite. */
export const LIZENZTEXTE = {
  phaser: 'lizenzen/phaser.txt',
  katex: 'lizenzen/katex.txt',
  katexSchriften: 'lizenzen/katex-schriften.txt',
  pressStart2P: 'lizenzen/press-start-2p.txt',
} as const;

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const lizenzen = (): string => `
<h2>Grand Math Auto</h2>
<p>© 2026 Stefan Späth. Alle Rechte vorbehalten. Ausgenommen sind die unten genannten fremden Bestandteile.</p>
<p>Alle Personen, Städte und Betriebe im Spiel sind erfunden. Ähnlichkeiten mit wirklichen Personen oder Orten sind nicht beabsichtigt.</p>
<h2>Bilder</h2>
<p>Die Porträts der acht Lehrkräfte in Zahlenheim wurden mit KI-Bildgenerierung (ChatGPT) erstellt und nachbearbeitet. Sie zeigen keine wirklichen Personen.</p>
<h2>Fremde Bestandteile</h2>
<ul>
<li><strong>Phaser</strong> (Spiel-Engine) © 2024 Richard Davey, Phaser Studio Inc., MIT-Lizenz. <a href="./${LIZENZTEXTE.phaser}">Lizenztext mit enthaltenen Bibliotheken</a></li>
<li><strong>KaTeX</strong> (Formelsatz) © 2013–2020 Khan Academy and other contributors, MIT-Lizenz. <a href="./${LIZENZTEXTE.katex}">Lizenztext</a></li>
<li><strong>KaTeX-Schriften</strong> © 2009–2010 Design Science, Inc., © 2014–2018 Khan Academy, SIL Open Font License 1.1. <a href="./${LIZENZTEXTE.katexSchriften}">Lizenztext</a></li>
<li><strong>Press Start 2P</strong> (Titelschrift) © 2012 The Press Start 2P Project Authors, SIL Open Font License 1.1. <a href="./${LIZENZTEXTE.pressStart2P}">Lizenztext</a></li>
</ul>`;

const kontakt = (a: Betreiberangaben): string => `<p>${[a.name, ...(a.anschrift ?? [])].map(esc).join('<br>')}</p>
<p>E-Mail: <a href="mailto:${esc(a.email ?? '')}">${esc(a.email ?? '')}</a><br>Weiterer Kontakt: ${esc(a.zweiterKontakt ?? '')}</p>`;

const impressum = (a: Betreiberangaben): string => `
<h2>Anbieter</h2>
${kontakt(a)}
<p>Dieses Spiel ist ein privates, nicht kommerzielles Projekt.</p>`;

const datenschutz = (a: Betreiberangaben): string => `
<h2>Kurz gesagt</h2>
<p>Das Spiel fragt nicht nach deinem Namen und hat keine Benutzerkonten, keine Werbung, kein Tracking und keine Cookies. Dein Fortschritt bleibt auf deinem Gerät.</p>
<h2>1. Verantwortlich</h2>
${kontakt(a)}
<h2>2. Aufruf der Seite</h2>
<p>Beim Aufruf überträgt dein Browser technisch notwendige Daten an den Server: IP-Adresse, Zeitpunkt, abgerufene Datei und Angaben zum Browser. Ohne diese Daten lässt sich die Seite nicht ausliefern und nicht vor Angriffen schützen. Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO.</p>
<p>Anbieter des Servers: ${esc(a.hosting?.anbieter ?? '')}</p>
<p>${esc(a.hosting?.grundlage ?? '')}</p>
<p>${esc(a.hosting?.speicherdauer ?? '')}</p>
<h2>3. Speicher in deinem Browser</h2>
<p>Damit dein Fortschritt ein Neuladen übersteht, legt das Spiel ihn im Sitzungsspeicher (sessionStorage) des Tabs ab, ebenso den Stand der Einführung. Diese Daten verlassen dein Gerät nicht und werden gelöscht, wenn du den Tab schließt oder „Neu beginnen“ wählst. Das ist für die gewünschte Funktion unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).</p>
<h2>4. Spielstandscode</h2>
<p>Der Code enthält nur Spieldaten wie XP, Sterne und das Aussehen der Spielfigur. Er enthält keinen Namen und keine Gerätekennung. Schreib deinen Namen nicht dazu.</p>
<h2>5. Deine Rechte</h2>
<p>Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung (Art. 15 bis 18). <strong>Du kannst der Verarbeitung nach Art. 21 DSGVO aus Gründen, die sich aus deiner besonderen Situation ergeben, widersprechen.</strong> Wende dich dafür an die oben genannte Adresse.</p>
<p>Du kannst dich außerdem beim Bayerischen Landesamt für Datenschutzaufsicht beschweren: Promenade 18, 91522 Ansbach, <a href="https://www.lda.bayern.de">www.lda.bayern.de</a>.</p>
<h2>6. Automatisierte Entscheidungen</h2>
<p>Es gibt keine automatisierten Entscheidungen und keine Profilbildung.</p>
<p>Stand: ${esc(a.stand ?? '')}</p>`;

const INHALT: Readonly<Record<Rechtsseite, (a: Betreiberangaben) => string>> = { impressum, datenschutz, lizenzen };

const STIL = `:root{color-scheme:light dark}body{margin:0 auto;max-width:42rem;padding:24px max(20px,env(safe-area-inset-left)) 48px;font:17px/1.55 system-ui,sans-serif;color:#22252a;background:#fbf8f0;overflow-wrap:anywhere}h1{font-size:1.7rem;margin:0 0 .5rem}h2{font-size:1.15rem;margin:1.8rem 0 .3rem}p{margin:.5rem 0}li{margin:.7rem 0}a{color:#0b5a8a}@media(prefers-color-scheme:dark){body{color:#ece7da;background:#1d1b22}a{color:#8ecbf0}}`;

/** Alle derzeit vollständigen Seiten als Dateiname → HTML. */
export function rechtsseiten(a: Betreiberangaben = ANGABEN): Record<string, string> {
  return Object.fromEntries(
    verfuegbareSeiten(a).map((s) => [
      `${s}.html`,
      `<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${RECHTSSEITEN[s]} – Grand Math Auto</title>
<style>${STIL}</style>
</head>
<body>
<main>
<h1>${RECHTSSEITEN[s]}</h1>
<p>Zum Weiterspielen schließe diesen Tab.</p>
${INHALT[s](a).trim()}
</main>
</body>
</html>
`,
    ]),
  );
}
