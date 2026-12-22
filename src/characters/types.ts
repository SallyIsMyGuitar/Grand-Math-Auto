/**
 * Charakterdaten der Lehrkräfte (ZH-20, Integrationskonzept Lehrkräfte ZH-19).
 *
 * Der Katalog ist **weltunabhängig** (N39: Aussehen und Persönlichkeit bleiben beim Wiederauftreten erhalten) und enthält
 * bewusst **weder Koordinaten noch mathematische Spezialgebiete**: Der Standort steht ausschließlich in der Weltkarte
 * (`WorldSpecV2.places`, Art `lehrkraft`, Verweis `ref`); die fachliche Zuordnung steht ausschließlich in GDD Abschnitt 14.2 und
 * dem Grundwissenskatalog (E-08, K-J) und ist nicht implementiert.
 */

/** Stabile Kennung einer Lehrkraft; ab Welt 2 mit Weltvorsatz (`termstadt-herr-ziffer`, siehe `personVon`); zugleich `PlaceSpec.ref` und `Provider.id` (z. B. `herr-ziffer`). */
export type CharacterId = string;

/**
 * Platzhalter-Kennzeichen je Eigenart (N44). Reine Darstellungshinweise für die vorläufige Vektorfigur (G8, ZH-22);
 * sie sind weder Assets noch eine Palettenentscheidung (K-K). Z50 (2D-Retro-Pixel-Art) bleibt das verbindliche Ziel.
 */
export type TeacherAccessory = 'zaehlstriche' | 'pizzastueck' | 'preisschild' | 'massband' | 'geodreieck' | 'kiste' | 'fragezeichen' | 'wuerfel'
  | 'zirkel' | 'pfeil' | 'muenze' | 'kehrpfeil'
  | 'lineal' | 'klammern' | 'gipfel' | 'raute' | 'leiter' | 'spaten' | 'kreisel' | 'lupe';
export const TEACHER_ACCESSORIES: readonly TeacherAccessory[] = [
  'zaehlstriche', 'pizzastueck', 'preisschild', 'massband', 'geodreieck', 'kiste', 'fragezeichen', 'wuerfel',
  'zirkel', 'pfeil', 'muenze', 'kehrpfeil',
  'lineal', 'klammern', 'gipfel', 'raute', 'leiter', 'spaten', 'kreisel', 'lupe',
];

export interface TeacherLook {
  /** Hauptfarbe der vorläufigen Figur (0xRRGGBB). Farbe ist nie das einzige Unterscheidungsmerkmal; dafür dient `accessory`. */
  color: number;
  accessory: TeacherAccessory;
}

export interface TeacherCharacter {
  id: CharacterId;
  /** Fiktiver Anzeigename (N05, Z08); wird erst im Dialog nach der ersten Begegnung gezeigt (N36). */
  displayName: string;
  /** Kurze humorvolle Begrüßung im Dialogfenster (N10, N65: Text ohne Sprachausgabe). Reiner Charaktertext (G9): kein Auftrag. */
  greeting: string;
  /** Eigenart (N44, K-R) als Dokumentation der Textgrundlage; wird nicht angezeigt. */
  quirk: string;
  /** Rätselhafter Hinweis für das Abenteuerbuch (N36, N78). Optional; wird erst mit dem Abenteuerbuch befüllt. */
  hint?: string;
  look: TeacherLook;
}
