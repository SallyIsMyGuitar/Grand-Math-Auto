import type { WeltGespraeche } from './typen';

/** EZ – Gespräche in Wurzelburg. Grundbestand, bis die Texte dieser Welt geschrieben sind; ohne Ortsangaben, damit nichts falsch ist. */
export const WURZELBURG_GESPRAECHE: WeltGespraeche = {
  fussgaenger: [
    { name: 'Jemand aus Wurzelburg', saetze: ['Hallo! Schön, dass du Wurzelburg besuchst.', 'Schau ruhig in die Häuser hinein. Viele Türen stehen offen.'] },
    { name: 'Jemand mit Einkaufstasche', saetze: ['Ich wollte nur kurz Brötchen holen. Das war vor zwei Stunden.', 'Hast du dich verlaufen? Im Abenteuerbuch ist eine Karte der ganzen Stadt.'] },
    { name: 'Jemand in Eile', saetze: ['Wenn du rennst, bist du schneller da. Wenn du gehst, siehst du mehr.', 'Der gelbe Pfeil über dem Kopf? Daran erkennst du hier die Lehrkräfte.'] },
  ],
  fussball: ['Nicht jetzt, wir haben gleich Anstoß!', 'Unser Torwart hält alles. Außer die Bälle, die reingehen.'],
  viertel: {},
  gruppen: {},
  feste: [],
  weitere: {},
  lehrkraefte: {},
  orte: {},
};
