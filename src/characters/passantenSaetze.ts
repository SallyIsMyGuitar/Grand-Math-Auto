/**
 * LW-6: Sätze der ansprechbaren Fußgänger und Fußballer (von Stefan am 16.12.2026 freigegeben, DECISIONS L-E13).
 * Jede Person sagt immer denselben Satz; die Auswahl hängt nur von ihrer ID ab (deterministisch, ohne Zufallsquelle).
 * Etwa jede dritte Person gibt einen Ortshinweis (Gruppe C), selten einen Hinweis auf die Lehrkräfte (Gruppe D).
 */

/** A: Alltag, teilweise humorvoll (Z26). */
export const SAETZE_ALLTAG: readonly string[] = [
  'Schönes Wetter heute. Oder es wird gleich regnen. Eins von beiden ganz sicher.',
  'Ich wollte nur kurz Brötchen holen. Das war vor zwei Stunden.',
  'Pass auf beim Über-die-Straße-Gehen. Erst links, dann rechts, dann noch mal links.',
  'Ich zähle meine Schritte. Bis eben waren es 4 327. Jetzt hab ich mich verzählt.',
  'Hast du meinen Hund gesehen? Er ist klein, braun und hört auf keinen Namen.',
  'Zahlenheim ist klein, aber man verläuft sich trotzdem jeden Tag.',
  'Ich gehe immer im Kreis um den Block. Das ist mein Sportprogramm.',
  'Der Bus kommt pünktlich. Das sagt zumindest der Fahrplan.',
  'Ich hab heute schon dreimal „Hallo“ gesagt. Du bist Nummer vier.',
  'Psst. Ich warte hier auf jemanden. Ich weiß nur nicht mehr, auf wen.',
  'Ein guter Tag beginnt mit einem Frühstück. Meiner beginnt mit einem zweiten Frühstück.',
  'Wenn du rennst, bist du schneller da. Wenn du gehst, siehst du mehr.',
];

/** B: Mathe mit Augenzwinkern (Z26). */
export const SAETZE_MATHE: readonly string[] = [
  'Ich hab ein halbes Brot gekauft und ein halbes Brot. Jetzt hab ich ein ganzes. Glaube ich.',
  'Drei Äpfel kosten so viel wie ein Kilo Birnen. Frag mich nicht, warum.',
  'Meine Uhr geht fünf Minuten vor. Deshalb bin ich immer zehn Minuten zu spät.',
  'Ein Viertel meines Einkaufs ist Schokolade. Die anderen drei Viertel auch.',
  'Ich hab mal ausgerechnet, wie viele Pflastersteine der Marktplatz hat. Dann hab ich aufgehört.',
  'Rechnen ist wie Radfahren. Am Anfang wackelt’s, dann geht’s von allein.',
];

/** C: Hinweise auf Orte der Karte (Z27). */
export const SAETZE_ORTE: readonly string[] = [
  'Am Marktplatz plätschert der Brunnen. Da treffen sich alle.',
  'In der Stadtbibliothek ist es so still, dass man die Seiten umblättern hört.',
  'Im Freibad ist das Wasser im Sommer warm. Na ja, fast warm.',
  'Hinter der Altstadt soll es einen versteckten Hinterhof geben. Ich hab ihn nie gefunden.',
  'Die Eisdiele hat heute eine neue Sorte. Ich hab vergessen, welche.',
  'Auf dem Fußballplatz wird jeden Tag gespielt. Der Spielstand ist immer unentschieden. Behaupten beide Mannschaften.',
  'Im Stadtpark gibt es die besten Bänke zum Ausruhen.',
  'An der Tankstelle gibt es auch Eis. Für Autos nicht, für Menschen schon.',
  'Oben am Aussichtspunkt steht eine Hütte. Von dort sieht man ganz Zahlenheim.',
  'Die alte Werkstatt am Bahndamm ist verlassen. Angeblich klappert es dort nachts.',
  'Im Wald gibt es ein Forschungslabor. Was die da erforschen? Keine Ahnung.',
  'Am Weiher steht eine kleine Hütte. Dort kann man Enten zählen.',
  'Das Rathaus hat zwei Flügel. Fliegen kann es trotzdem nicht.',
  'Die Bäckerei duftet schon morgens um sechs. Ich steh extra früher auf.',
];

/** D: Hinweise auf die Lehrkräfte (selten). */
export const SAETZE_LEHRKRAEFTE: readonly string[] = [
  'Die Lehrerinnen und Lehrer in Zahlenheim haben immer ein paar Aufgaben dabei. Frag sie einfach.',
  'Frau Bruchmann teilt alles gerecht auf. Sogar Kuchen.',
  'Herr Winkel steht immer ganz gerade. Ich glaube, er misst dabei.',
];

/** E: Fußballer (nur auf dem Fußballplatz). */
export const SAETZE_FUSSBALL: readonly string[] = [
  'Nicht jetzt, wir haben gleich Anstoß!',
  'Der Ball ist rund, das Spiel dauert so lange, bis jemand Hunger hat.',
  'Unser Torwart hält alles. Außer die Bälle, die reingehen.',
  'Willst du mitspielen? Dann schieß den Ball mal zu uns!',
  'Wir spielen Blau gegen Hell. Wer gewinnt, entscheidet der Ball.',
];

/** Stabiler 32-Bit-Hash (FNV-1a) einer ID. */
function hash(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Gruppe eines Fußgängers: von 12 Fällen 4 × Ort (C), 1 × Lehrkräfte (D), 7 × Alltag oder Mathe (A/B). */
export function passantenGruppe(id: string): 'A' | 'B' | 'C' | 'D' {
  const g = hash(id) % 12;
  if (g < 4) return 'C';
  if (g === 4) return 'D';
  return g < 9 ? 'A' : 'B';
}

/** Satz eines Fußgängers (immer derselbe für dieselbe ID). */
export function passantenSatz(id: string): string {
  const pool = { A: SAETZE_ALLTAG, B: SAETZE_MATHE, C: SAETZE_ORTE, D: SAETZE_LEHRKRAEFTE }[passantenGruppe(id)];
  return pool[Math.floor(hash(id) / 12) % pool.length]!;
}

/** Satz eines Fußballers (immer derselbe für dieselbe ID). */
export function fussballSatz(id: string): string {
  return SAETZE_FUSSBALL[hash(id) % SAETZE_FUSSBALL.length]!;
}
