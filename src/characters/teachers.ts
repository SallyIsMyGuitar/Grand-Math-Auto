import type { CharacterId, TeacherCharacter } from './types';

/**
 * Katalog der acht Lehrkräfte von Zahlenheim (Z08, N43, N44, K-R). **Platzhaltertexte** (G2): Begrüßungen sind Entwürfe
 * nach den bestätigten Eigenarten und noch nicht vom Game Director freigegeben. Namen, Eigenarten und die Reihenfolge
 * entsprechen GDD Abschnitt 14.2; alle Namen sind fiktiv (N05).
 *
 * Nicht enthalten, mit Absicht: Standorte (Quelle: `places`) und Spezialgebiete (Quelle: GDD Abschnitt 14.2 und Grundwissenskatalog).
 */
export const TEACHERS: readonly TeacherCharacter[] = [
  {
    id: 'herr-ziffer',
    displayName: 'Herr Ziffer',
    greeting: 'Guten Tag! Eins, zwei, drei … Moment, ich zähle noch die Fenster der Schule. Ich bin bei dreiundzwanzig.',
    quirk: 'zählt alles, was ihm begegnet',
    look: { color: 0x4f7fb8, accessory: 'zaehlstriche' },
  },
  {
    id: 'frau-bruchmann',
    displayName: 'Frau Bruchmann',
    greeting: 'Willkommen! Bei mir muss jedes Stück gleich groß sein, sonst bleibt der Ofen aus.',
    quirk: 'akzeptiert ausschließlich exakt geschnittene Pizzastücke',
    look: { color: 0xc8705a, accessory: 'pizzastueck' },
  },
  {
    id: 'herr-komma',
    displayName: 'Herr Komma',
    greeting: 'Hallo! Ich vergleiche gerade drei Preisschilder. Keines ist wirklich günstig, aber eines ist weniger teuer.',
    quirk: 'vergleicht ständig Preise und Sonderangebote',
    look: { color: 0x5e9e6e, accessory: 'preisschild' },
  },
  {
    id: 'frau-mass',
    displayName: 'Frau Maß',
    greeting: 'Stopp, erst messen, dann reden! Ich habe gerade ausgemessen, wie weit du von mir entfernt stehst.',
    quirk: 'vermisst jeden Gegenstand, bevor sie ihn benutzt',
    look: { color: 0xd49a3a, accessory: 'massband' },
  },
  {
    id: 'herr-winkel',
    displayName: 'Herr Winkel',
    greeting: 'Oh nein, das Schild dort drüben hängt schief! Ich kann gar nicht wegsehen.',
    quirk: 'kann schief stehende Gegenstände nicht ertragen',
    look: { color: 0x8e5bc9, accessory: 'geodreieck' },
  },
  {
    id: 'frau-kubik',
    displayName: 'Frau Kubik',
    greeting: 'Hallo! Siehst du, wie viel Platz hier noch ungenutzt ist? Da passen bestimmt noch ein paar Kisten hin.',
    quirk: 'möchte jeden verfügbaren Raum optimal ausnutzen',
    look: { color: 0x6c7a89, accessory: 'kiste' },
  },
  {
    id: 'herr-unbekannt',
    displayName: 'Herr Unbekannt',
    greeting: 'Wer ich bin? Das ist eine Frage, die ein Rätsel verdient. Komm später wieder, vielleicht verrate ich es dir.',
    quirk: 'spricht gerne in Rätseln, besitzt ein geheimnisvolles Labor',
    look: { color: 0x3f4a73, accessory: 'fragezeichen' },
  },
  {
    id: 'frau-zufall',
    displayName: 'Frau Zufall',
    greeting: 'Grüß dich! Ob ich dir antworte, entscheidet mein Würfel … Er sagt: Ja.',
    quirk: 'trifft alltägliche Entscheidungen mit einem Würfel',
    look: { color: 0xb8567c, accessory: 'wuerfel' },
  },
];

const BY_ID: ReadonlyMap<CharacterId, TeacherCharacter> = new Map(TEACHERS.map((t) => [t.id, t]));

/** Lehrkraft des Katalogs oder `undefined` (kein Wurf). */
export function getTeacher(id: CharacterId): TeacherCharacter | undefined {
  return BY_ID.get(id);
}
