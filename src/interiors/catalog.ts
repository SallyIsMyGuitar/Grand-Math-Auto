// Betretbare Gebäude Zahlenheims (GB-0/GB-1, Entscheidungen G-E0 bis G-E4, docs/welten/GEBAEUDE_INNENRAEUME.md).
// Reine Daten: welches beschriftete Gebäude über welche Seite betreten wird, welche Raumvorlage der Innenraum nutzt und
// welcher Aufgaben-NPC dort steht. Alle Personen sind fiktiv (N05); Lehrkräfte bleiben im Freien (Z09).

import { ORTE_WELTEN } from './orteWelten';
import { ORTE_FOLGEWELTEN } from '../progress/orteWelten';
import { raumFuer } from './roomsWelten';
import { HAEUSER } from './haeuser';
import { RAEUME_HAEUSER } from './roomsHaeuser';
import { ROOM_DESIGNS, type RoomDesign } from './rooms';

/** Seite des Gebäudegrundrisses, an der die Tür liegt. */
export type DoorSide = 'N' | 'S' | 'O' | 'W';

/** Raumvorlagen der Innenräume (G-E2): wenige Vorlagen für alle Gebäude. */
export type RoomTemplate = 'laden' | 'halle' | 'saal' | 'werkstatt' | 'stall';

/** Aufgaben-NPC eines Innenraums: fiktive Person, Missionsanbieter über `id` (= `MissionRecipe.providerId`). */
export interface InteriorNpcSpec {
  readonly id: string;
  readonly displayName: string;
  readonly greeting: string;
  /** Variante der Passantengrafik (LW-3), nur Darstellung. */
  readonly look: number;
}

/** Ein betretbares Gebäude: ein Innenraum, eine oder mehrere Türen (Rathaus: zwei Gebäudeteile). */
export interface EnterableBuildingSpec {
  /** Stabile ID des Innenraums. */
  readonly id: string;
  /** Anzeigename (= Beschriftung des Gebäudes). */
  readonly label: string;
  readonly template: RoomTemplate;
  /** Türen: Gebäude-ID der Karte (`BuildingSpec.id`), Seite und Versatz aus der Seitenmitte (px, Standard 0). */
  readonly doors: readonly { readonly buildingId: string; readonly side: DoorSide; readonly offset?: number }[];
  /** Haupt-NPC mit Auftrag. */
  readonly npc: InteriorNpcSpec;
  /**
   * Weitere Personen im Raum (G-E5): zuerst eine Kollegin oder ein Kollege mit eigenem Auftrag, dann eine Besucherin oder ein
   * Besucher nur mit Gespräch. Ob jemand einen Auftrag hat, entscheidet allein der Rezeptkatalog (`npcRecipes.ts`).
   */
  readonly extras?: readonly InteriorNpcSpec[];
  /**
   * Besonderer Raum (Spezialmissionen): erst betretbar, wenn dieser Ort im Fortschritt entdeckt ist (Zugangsrätsel gelöst bzw.
   * Ort aufgefunden) oder solange eine Spezialmission in den Raum führt.
   */
  readonly sperrOrt?: string;
  /** Karte des Eintrags (`WorldSpec.id`); ohne Angabe Zahlenheim. Gebäude-IDs sind nur innerhalb einer Karte eindeutig. */
  readonly welt?: string;
  /** Einrichtung, falls sie nicht unter `id` in `ROOM_DESIGNS` steht. */
  readonly design?: RoomDesign;
}

/**
 * 36 betretbare Gebäude: 17 beschriftete Gebäude mit Aufgaben-NPCs (G-E0), drei besondere Räume (Alte Werkstatt, Labor,
 * Eiskeller, SM-E1), die erst nach ihrer Entdeckung offen sind, und 16 Gebäude, die vorher keinen Zweck hatten (GZ-E1). Die Türseiten sind so gewählt, dass die Tür zur nächsten Straße bzw. zum Platz zeigt und
 * vom Startpunkt zu Fuß erreichbar ist (Test `interiors.test.ts`).
 */
export const ENTERABLE_BUILDINGS: readonly EnterableBuildingSpec[] = [
  {
    id: 'innen-baeckerei',
    label: 'Bäckerei',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-baeckerei', side: 'S' }],
    npc: { id: 'npc-baeckerei', displayName: 'Bäckerin Frau Krume', greeting: 'Grüß dich! Die Bleche sind frisch aus dem Ofen. Ich teile sie in gleich große Stücke, und dabei kommen jede Menge Brüche heraus.', look: 11 },
    extras: [
      { id: 'npc-baeckerei-geselle', displayName: "Geselle Herr Teig", greeting: "Morgens um vier geht’s los: Mehl abwiegen, Teig teilen, Preise ausrechnen. Machst du mit?", look: 201 },
      { id: 'npc-baeckerei-kundin', displayName: "Kundin", greeting: "Sechs Brezen, bitte. Oder acht? Und wem gehört eigentlich die getigerte Katze vor dem Ofen?", look: 212 },
    ],
  },
  {
    id: 'innen-eisdiele',
    label: 'Eisdiele',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-eisdiele', side: 'N' }],
    npc: { id: 'npc-eisdiele', displayName: 'Eisverkäufer Herr Waffel', greeting: 'Hallo! Eine Kugel, zwei Kugeln oder gleich einen ganzen Becher? Beim Portionieren muss ich viel rechnen.', look: 23 },
    extras: [
      { id: 'npc-eisdiele-kollegin', displayName: "Kollegin Frau Sahne", greeting: "Ich schneide die Eistorten. Wie viele Stücke werden das wohl?", look: 223 },
      { id: 'npc-eisdiele-gast', displayName: "Gast", greeting: "Zitrone mit Schokolade? Das ist meine Lieblingskombination!", look: 234 },
    ],
  },
  {
    id: 'innen-rathaus',
    label: 'Rathaus',
    template: 'saal',
    doors: [
      { buildingId: 'bau-alt-rathaus-west', side: 'S' },
      { buildingId: 'bau-alt-rathaus-ost', side: 'S' },
    ],
    npc: { id: 'npc-rathaus', displayName: 'Frau Stempel', greeting: 'Willkommen im Rathaus von Zahlenheim! Ich verwalte Listen, Pläne und Stadtkarten, da muss jede Rechnung stimmen.', look: 37 },
    extras: [
      { id: 'npc-rathaus-kaemmerer', displayName: "Kämmerer Herr Akte", greeting: "Im Haushalt der Stadt gibt es Einnahmen und Ausgaben. Plus und Minus müssen genau stimmen.", look: 245 },
      { id: 'npc-rathaus-buerger', displayName: "Bürger", greeting: "Ich warte auf meinen neuen Ausweis. Nummer 37 ist dran, ich habe die 41.", look: 256 },
    ],
  },
  {
    id: 'innen-kirche',
    label: 'Kirche',
    template: 'saal',
    doors: [{ buildingId: 'bau-alt-kirche', side: 'N' }],
    npc: { id: 'npc-kirche', displayName: 'Mesner Herr Glock', greeting: 'Psst, nicht so laut! Ich kümmere mich um Glocken, Kerzen und Uhrzeiten. Hilfst du mir beim Messen und Umrechnen?', look: 41 },
    extras: [
      { id: 'npc-kirche-organistin', displayName: "Organistin Frau Taste", greeting: "Ich baue ein Modell unserer Kirche und lasse neue Fenster planen. Hilfst du mir beim Zeichnen und Rechnen?", look: 267 },
      { id: 'npc-kirche-besucherin', displayName: "Besucherin", greeting: "Der Turm ist wirklich hoch. Ob man von oben bis zum Weiher schauen kann?", look: 278 },
    ],
  },
  {
    id: 'innen-schule',
    label: 'Schule',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-schule', side: 'S', offset: -24 }],
    npc: { id: 'npc-schule', displayName: 'Hausmeister Herr Besen', greeting: 'Servus! Ich muss neue Böden verlegen und Fußleisten anbringen. Dafür brauche ich Umfang und Flächeninhalt.', look: 52 },
    extras: [
      { id: 'npc-schule-sekretaerin', displayName: "Sekretärin Frau Liste", greeting: "Klassenlisten, Stundenpläne, Elternbriefe: Bei mir muss jede Zahl sitzen.", look: 289 },
      { id: 'npc-schule-schueler', displayName: "Schüler", greeting: "Ich warte auf meinen Bruder. Der hat heute sieben Stunden, ich nur fünf.", look: 300 },
    ],
  },
  {
    id: 'innen-bibliothek',
    label: 'Stadtbibliothek',
    template: 'saal',
    doors: [{ buildingId: 'bau-nw-bibliothek', side: 'S' }],
    npc: { id: 'npc-bibliothek', displayName: 'Bibliothekarin Frau Seite', greeting: 'Willkommen in der Stadtbibliothek! Bücher, Regale, Ausleihfristen: Hier wird viel gemessen und umgerechnet.', look: 64 },
    extras: [
      { id: 'npc-bibliothek-praktikant', displayName: "Praktikant Herr Index", greeting: "In der Rätselecke stecken Terme und Gleichungen. Traust du dir das zu?", look: 311 },
      { id: 'npc-bibliothek-leserin', displayName: "Leserin", greeting: "Psst! Ich lese gerade das spannendste Kapitel.", look: 322 },
    ],
  },
  {
    id: 'innen-supermarkt',
    label: 'Supermarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-supermarkt', side: 'N' }],
    npc: { id: 'npc-supermarkt', displayName: 'Kassiererin Frau Bon', greeting: 'Hallo! Doppelt so viel Ware, doppelt so hoher Preis? Hilf mir bei Preisen, Mengen und Rabatten.', look: 75 },
    extras: [
      { id: 'npc-supermarkt-leiter', displayName: "Filialleiter Herr Regal", greeting: "Die Lieferung ist da. Ich muss Mengen und Gewichte prüfen, bevor alles ins Regal kommt.", look: 333 },
      { id: 'npc-supermarkt-kunde', displayName: "Kunde", greeting: "Wo sind hier bloß die Nudeln? Ich laufe schon die dritte Runde.", look: 344 },
    ],
  },
  {
    id: 'innen-baumarkt',
    label: 'Baumarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-baumarkt', side: 'N' }],
    npc: { id: 'npc-baumarkt', displayName: 'Verkäufer Herr Dübel', greeting: 'Grüß Gott! Zäune, Fliesen, Bretter: Bei mir wird gemessen, bevor gesägt wird.', look: 88 },
    extras: [
      { id: 'npc-baumarkt-zuschnitt', displayName: "Frau Leiste vom Zuschnitt", greeting: "Ich säge Platten in jede Form. Dafür brauche ich die Flächeninhalte.", look: 355 },
      { id: 'npc-baumarkt-heimwerker', displayName: "Heimwerker", greeting: "Für mein Gartenhaus brauche ich noch Schrauben. Ziemlich viele Schrauben.", look: 366 },
    ],
  },
  {
    id: 'innen-lager',
    label: 'Lager',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-lager', side: 'S' }],
    npc: { id: 'npc-lager', displayName: 'Lagerist Herr Palette', greeting: 'Vorsicht, Stapler! Ich packe Kartons und wiege Lieferungen. Rechnest du mit?', look: 93 },
    extras: [
      { id: 'npc-lager-fahrerin', displayName: "Fahrerin Frau Stapel", greeting: "Meine Tour hat heute zwölf Stationen. Ladung und Strecke muss ich genau planen.", look: 377 },
      { id: 'npc-lager-azubi', displayName: "Auszubildender", greeting: "Ich lerne gerade, wie man Paletten richtig stapelt. Gar nicht so einfach!", look: 388 },
    ],
  },
  {
    id: 'innen-autowerkstatt',
    label: 'Autowerkstatt',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-autowerkstatt', side: 'N' }],
    npc: { id: 'npc-autowerkstatt', displayName: 'Mechanikerin Frau Schraube', greeting: 'Hallo! Arbeitszeit, Ersatzteile, Ölmengen: In der Werkstatt hängt alles zusammen.', look: 104 },
    extras: [
      { id: 'npc-autowerkstatt-azubi', displayName: "Azubi Herr Kolben", greeting: "Ich lese Messwerte ab und rechne sie um. Das üben wir zusammen!", look: 399 },
      { id: 'npc-autowerkstatt-kundin', displayName: "Kundin", greeting: "Mein Auto quietscht beim Bremsen. Hoffentlich ist es nichts Schlimmes.", look: 410 },
    ],
  },
  {
    id: 'innen-tankstelle',
    label: 'Tankstelle',
    template: 'laden',
    doors: [{ buildingId: 'bau-ne-tankstelle', side: 'O' }],
    npc: { id: 'npc-tankstelle', displayName: 'Tankwart Herr Zapf', greeting: 'Volltanken bitte? Je mehr Liter, desto höher der Preis. Das rechnen wir gemeinsam aus.', look: 117 },
    extras: [
      { id: 'npc-tankstelle-kassiererin', displayName: "Kassiererin Frau Münz", greeting: "Heute gibt es Rabatt auf die Autowäsche. Rechnest du mit mir die Preise aus?", look: 421 },
      { id: 'npc-tankstelle-fahrer', displayName: "Autofahrer", greeting: "Einmal Säule drei, bitte. Und einen Kaffee für unterwegs.", look: 432 },
    ],
  },
  {
    id: 'innen-vereinsheim',
    label: 'Vereinsheim',
    template: 'saal',
    doors: [{ buildingId: 'bau-sw-vereinsheim', side: 'O' }],
    npc: { id: 'npc-vereinsheim', displayName: 'Kassier Herr Tor', greeting: 'Servus im Vereinsheim! Tore, Gegentore, Punkte: Die Tabelle steckt voller Plus und Minus.', look: 128 },
    extras: [
      { id: 'npc-vereinsheim-jugendtrainer', displayName: "Jugendtrainer Herr Flanke", greeting: "Wer spielt wie lange? Ich teile die Spielzeit gerecht auf.", look: 443 },
      { id: 'npc-vereinsheim-fan', displayName: "Vereinsfan", greeting: "Am Sonntag ist das Derby gegen Termstadt. Da muss ein Sieg her!", look: 454 },
    ],
  },
  {
    id: 'innen-sporthalle',
    label: 'Sporthalle',
    template: 'halle',
    doors: [{ buildingId: 'bau-sw-sporthalle', side: 'W' }],
    npc: { id: 'npc-sporthalle', displayName: 'Trainerin Frau Pfiff', greeting: 'Auf geht’s! Bevor wir die Linien neu ziehen, brauche ich Umfang und Flächeninhalt der Spielfelder.', look: 139 },
    extras: [
      { id: 'npc-sporthalle-hausmeisterin', displayName: "Hausmeisterin Frau Matte", greeting: "Matten, Kästen und Böden: Ich muss wissen, wie viel Fläche alles braucht.", look: 465 },
      { id: 'npc-sporthalle-turnerin', displayName: "Turnerin", greeting: "Noch zehn Rollen vorwärts, dann ist mein Training geschafft.", look: 476 },
    ],
  },
  {
    id: 'innen-freibad',
    label: 'Freibad',
    template: 'laden',
    doors: [{ buildingId: 'bau-sw-freibad-gebaeude', side: 'O' }],
    npc: { id: 'npc-freibad', displayName: 'Bademeister Herr Welle', greeting: 'Hallo! Wassertemperatur, Beckenmaße, Liter: Im Freibad wird ständig gemessen.', look: 150 },
    extras: [
      { id: 'npc-freibad-kiosk', displayName: "Kioskwirtin Frau Pommes", greeting: "Pommes, Eis und Limo: Je mehr Portionen, desto höher der Preis.", look: 487 },
      { id: 'npc-freibad-schwimmer', displayName: "Schwimmer", greeting: "Ich bin heute schon zwanzig Bahnen geschwommen!", look: 498 },
    ],
  },
  {
    id: 'innen-scheune',
    label: 'Scheune',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-scheune', side: 'N' }],
    npc: { id: 'npc-scheune', displayName: 'Landwirt Herr Halm', greeting: 'Grüß dich! Meine Felder sind schief und krumm. Hilfst du mir, ihre Flächen zu berechnen?', look: 161 },
    extras: [
      { id: 'npc-scheune-helfer', displayName: "Helfer Herr Ballen", greeting: "Heuballen wiegen und stapeln, Futter aufteilen: Hilf mir beim Rechnen!", look: 509 },
      { id: 'npc-scheune-katze-besitzerin', displayName: "Nachbarin", greeting: "Hast du meinen Kater gesehen? Getigert, ziemlich rund, und er hört auf Kasimir. Also, eigentlich hört er nicht.", look: 520 },
    ],
  },
  {
    id: 'innen-bauernhof',
    label: 'Bauernhof',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-haupthaus', side: 'N' }],
    npc: { id: 'npc-bauernhof', displayName: 'Bäuerin Frau Acker', greeting: 'Servus auf dem Hof! Beete, Weiden und Anteile der Ernte: Hier wird geteilt und gemessen.', look: 172 },
    extras: [
      { id: 'npc-bauernhof-sohn', displayName: "Hofsohn Herr Trecker", greeting: "Ich ziehe einen neuen Zaun um die Weide und zeichne den Hofplan. Rechnest du mit?", look: 531 },
      { id: 'npc-bauernhof-gast', displayName: "Hofladen-Kundin", greeting: "Die Eier hier sind die besten im ganzen Landkreis.", look: 542 },
    ],
  },
  {
    id: 'innen-laden',
    label: 'Laden',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-laden-sw', side: 'W' }],
    npc: { id: 'npc-laden', displayName: 'Ladenbesitzerin Frau Groschen', greeting: 'Hereinspaziert! In meinem kleinen Laden zählt jeder Cent, und das Wechselgeld muss stimmen.', look: 183 },
    extras: [
      { id: 'npc-laden-lieferant', displayName: "Lieferant Herr Kiste", greeting: "Ich bringe den Nachschub. Mehr Kisten, mehr Gewicht, mehr Kosten.", look: 553 },
      { id: 'npc-laden-stammkunde', displayName: "Stammkunde", greeting: "Ich komme jeden Tag hierher. Frau Groschen weiß schon, was ich will, bevor ich es weiß.", look: 564 },
    ],
  },
  // SM-E1: besondere Räume. Gesprächspersonen ohne Auftrag (kein Rezept in `npcRecipes.ts`), fiktiv (N05).
  {
    id: 'innen-alte-werkstatt',
    label: 'Alte Werkstatt',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-verlassene-werkstatt', side: 'W' }],
    sperrOrt: 'ort-besonderer-werkstatt',
    npc: { id: 'npc-alte-werkstatt', displayName: 'Tüftler Herr Rost', greeting: 'Oh, Besuch! Du hast leise angeklopft, sehr gut. Früher war das die Werkstatt der Stadt. Heute repariere ich hier die alten Maschinen, Schraube für Schraube.', look: 575 },
    // GZ-E3: nach der Entdeckung zusätzlich eine Person mit Auftrag.
    extras: [
      { id: 'npc-alte-werkstatt-lehrling', displayName: 'Lehrling Frau Zahnrad', greeting: 'In der Schublade lagen alte Baupläne mit Zirkelbögen und Spiegelachsen. Hilfst du mir, sie zu entschlüsseln?', look: 608 },
    ],
  },
  {
    id: 'innen-eiskeller',
    label: 'Eiskeller',
    template: 'stall',
    // TG-1: -30 statt -40, damit Fassadenfeld und Vordach der Tür ganz auf der Gebäudewand liegen.
    doors: [{ buildingId: 'bau-so-eiskeller', side: 'W', offset: -30 }],
    sperrOrt: 'ort-besonderer-unterirdisch',
    npc: { id: 'npc-eiskeller', displayName: 'Heimatforscher Herr Frost', greeting: 'Brrr, willkommen! Früher lagerte man hier im Winter Eisblöcke für den Sommer. Heute lagere ich alte Geschichten über Zahlenheim.', look: 586 },
    extras: [
      { id: 'npc-eiskeller-helferin', displayName: 'Helferin Frau Firn', greeting: 'Ich messe jeden Tag die Temperatur hier unten. Draußen plus, drinnen minus: Rechnest du mit?', look: 619 },
    ],
  },
  {
    id: 'innen-labor',
    label: 'Labor',
    template: 'halle',
    doors: [{ buildingId: 'bau-so-labor', side: 'W', offset: -40 }],
    sperrOrt: 'ort-besonderer-labor',
    npc: { id: 'npc-labor', displayName: 'Laborantin Frau Pipette', greeting: 'Pst, nichts anfassen! Hier forscht Herr Unbekannt an Rätseln, die noch niemand gelöst hat.', look: 597 },
    extras: [
      { id: 'npc-labor-assistent', displayName: 'Assistent Herr Formel', greeting: 'Auf der Tafel stehen lauter Terme. Vereinfachen, einsetzen, Gleichungen lösen: Das ist meine Aufgabe.', look: 630 },
    ],
  },
  // GZ-E1/GZ-E2: Gebäude, die vorher keinen Zweck hatten, mit Nutzung, Innenraum, Aufgaben-NPC, Kollegin bzw. Kollege mit
  // Auftrag und Besuch nur mit Gespräch (wie G-E5). Alle Personen fiktiv (N05).
  {
    id: 'innen-pfarrhaus',
    label: 'Pfarrhaus',
    template: 'saal',
    doors: [{ buildingId: 'bau-alt-pfarrhaus', side: 'N' }],
    npc: { id: 'npc-pfarrhaus', displayName: 'Pfarrsekretärin Frau Kalender', greeting: 'Grüß Gott! Bald ist Pfarrfest. Ich habe lange Listen über Kuchen, Mithelfende und Gäste, aber noch keinen Überblick.', look: 641 },
    extras: [
      { id: 'npc-pfarrhaus-pfarrer', displayName: 'Pfarrer Herr Segen', greeting: 'Der Gemeindesaal bekommt einen neuen Boden, und der Pfarrbrief muss in den Druck. Packen wir es an?', look: 652 },
      { id: 'npc-pfarrhaus-ministrantin', displayName: 'Ministrantin', greeting: 'Ich darf beim Pfarrfest die Tombola machen. Hoffentlich gewinnt jemand den Hauptpreis!', look: 663 },
    ],
  },
  {
    id: 'innen-post',
    label: 'Post',
    template: 'laden',
    doors: [{ buildingId: 'bau-alt-geschaefte-nordost', side: 'N' }],
    npc: { id: 'npc-post', displayName: 'Postbeamtin Frau Marke', greeting: 'Hallo! Jedes Paket kommt auf die Waage. Gramm, Kilogramm, Porto: Da muss alles stimmen.', look: 674 },
    extras: [
      { id: 'npc-post-bote', displayName: 'Briefträger Herr Bote', greeting: 'Meine Tour führt durch ganz Zahlenheim, und überall wird erzählt. Wie lange brauche ich wohl heute?', look: 685 },
      { id: 'npc-post-kunde', displayName: 'Kunde', greeting: 'Dieses Paket geht zu meiner Oma. Hoffentlich ist es nicht zu schwer.', look: 696 },
    ],
  },
  {
    id: 'innen-druckerei',
    label: 'Druckerei',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-logistik', side: 'S' }],
    npc: { id: 'npc-druckerei', displayName: 'Drucker Herr Letter', greeting: 'Hier rattern die Maschinen! Ich drucke Plakate für das Stadtfest, groß, größer, am größten.', look: 707 },
    extras: [
      { id: 'npc-druckerei-grafikerin', displayName: 'Grafikerin Frau Raster', greeting: 'Ich entwerfe Logos und Muster. Spiegelbilder sehen besonders schön aus.', look: 718 },
      { id: 'npc-druckerei-kundin', displayName: 'Kundin', greeting: 'Ich hole die Einladungen für unsere Hochzeit ab. Zweihundert Stück!', look: 729 },
    ],
  },
  {
    id: 'innen-getraenkemarkt',
    label: 'Getränkemarkt',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-nord', side: 'S', offset: 80 }],
    npc: { id: 'npc-getraenkemarkt', displayName: 'Marktleiterin Frau Sprudel', greeting: 'Kisten, Flaschen, Liter: Ich muss genau wissen, wie viel noch im Lager steht.', look: 740 },
    extras: [
      { id: 'npc-getraenkemarkt-pfand', displayName: 'Herr Pfand am Leergut', greeting: 'Am Pfandautomaten kommt jede Flasche zurück. Da rechne ich den ganzen Tag.', look: 751 },
      { id: 'npc-getraenkemarkt-kunde', displayName: 'Kunde', greeting: 'Drei Kisten Apfelschorle für das Fußballturnier. Passt das ins Auto?', look: 762 },
    ],
  },
  {
    id: 'innen-schreinerei',
    label: 'Schreinerei',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-schreinerei', side: 'S' }],
    npc: { id: 'npc-schreinerei', displayName: 'Schreinermeister Herr Hobel', greeting: 'Servus! Ein schiefer Winkel, und der Schrank wackelt. Bei mir wird jeder Winkel genau bestimmt.', look: 773 },
    extras: [
      { id: 'npc-schreinerei-gesellin', displayName: 'Gesellin Frau Säge', greeting: 'Ich schneide Bretter und Platten zu. Wie viel Holz brauche ich für dieses Regal?', look: 784 },
      { id: 'npc-schreinerei-kunde', displayName: 'Kunde', greeting: 'Ich warte auf mein neues Bücherregal. Seit Montag. Welcher Montag, weiß ich nicht mehr.', look: 795 },
    ],
  },
  {
    id: 'innen-fahrradladen',
    label: 'Fahrradladen',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-halle-mitte-1', side: 'S' }],
    npc: { id: 'npc-fahrradladen', displayName: 'Mechanikerin Frau Speiche', greeting: 'Hallo! Räder, Felgen, Speichen: Ohne Radius und Durchmesser passt hier gar nichts.', look: 806 },
    extras: [
      { id: 'npc-fahrradladen-kette', displayName: 'Verkäufer Herr Kette', greeting: 'Ich plane Radtouren für unsere Kundschaft. Wie weit ist es bis zum Weiher?', look: 817 },
      { id: 'npc-fahrradladen-kundin', displayName: 'Kundin', greeting: 'Mein Fahrrad hat einen Platten. Irgendetwas Spitzes steckt im Reifen.', look: 828 },
    ],
  },
  {
    id: 'innen-gaertnerei',
    label: 'Gärtnerei',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-mitte-2', side: 'S' }],
    npc: { id: 'npc-gaertnerei', displayName: 'Gärtnerin Frau Blüte', greeting: 'Willkommen im Gewächshaus! Ich teile die Beete auf: ein Teil Tomaten, ein Teil Kräuter, ein Teil Blumen.', look: 839 },
    extras: [
      { id: 'npc-gaertnerei-samen', displayName: 'Gärtner Herr Samen', greeting: 'Rote, gelbe oder blaue Blumen, groß oder klein: Wie viele verschiedene Sträuße kann ich binden?', look: 850 },
      { id: 'npc-gaertnerei-kundin', displayName: 'Kundin', greeting: 'Ich suche Kräuter für meinen Balkon. Basilikum duftet einfach herrlich.', look: 861 },
    ],
  },
  {
    id: 'innen-feuerwehr',
    label: 'Feuerwehr',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-ost', side: 'S' }],
    npc: { id: 'npc-feuerwehr', displayName: 'Kommandant Herr Schlauch', greeting: 'Achtung, Feuerwehr! Auf dem Einsatzplan hat jeder Hydrant seine Koordinaten. Hilfst du uns beim Planen?', look: 872 },
    extras: [
      { id: 'npc-feuerwehr-leiter', displayName: 'Feuerwehrfrau Frau Leiter', greeting: 'Schläuche, Leitern, Einsatzzeiten: Bei einer Übung muss jede Minute stimmen.', look: 883 },
      { id: 'npc-feuerwehr-kind', displayName: 'Jugendfeuerwehr', greeting: 'Ich bin bei der Jugendfeuerwehr! Nächste Woche dürfen wir den Schlauch ausrollen.', look: 894 },
    ],
  },
  {
    id: 'innen-kletterhalle',
    label: 'Kletterhalle',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-sued-1', side: 'N' }],
    npc: { id: 'npc-kletterhalle', displayName: 'Trainerin Frau Griff', greeting: 'Hoch hinaus! Die neue Kletterwand besteht aus vielen Flächen. Wie groß ist sie insgesamt?', look: 905 },
    extras: [
      { id: 'npc-kletterhalle-seil', displayName: 'Routenbauer Herr Seil', greeting: 'Ich sortiere die Klettergriffe nach ihrer Form. Dreiecke, Rauten, Trapeze: alles dabei.', look: 916 },
      { id: 'npc-kletterhalle-kletterin', displayName: 'Kletterin', greeting: 'Die gelbe Route habe ich geschafft. Morgen versuche ich die rote!', look: 927 },
    ],
  },
  {
    id: 'innen-spielzeugfabrik',
    label: 'Spielzeugfabrik',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-sued-2', side: 'N' }],
    npc: { id: 'npc-spielzeugfabrik', displayName: 'Fabrikant Herr Klotz', greeting: 'Bauklötze, Spielwürfel, Schachteln: Für jedes Spielzeug brauchen wir die passende Menge Pappe und Farbe.', look: 938 },
    extras: [
      { id: 'npc-spielzeugfabrik-wuerfel', displayName: 'Spieleerfinderin Frau Würfel', greeting: 'Ich erfinde neue Brettspiele. Wie viele Möglichkeiten gibt es wohl, die Figuren aufzustellen?', look: 949 },
      { id: 'npc-spielzeugfabrik-besucher', displayName: 'Besucher', greeting: 'Hier werden die Kreisel gemacht, die ich zu Hause habe. Wie cool ist das denn?', look: 960 },
    ],
  },
  {
    id: 'innen-busdepot',
    label: 'Busdepot',
    template: 'halle',
    doors: [{ buildingId: 'bau-ne-halle-sued-3', side: 'S' }],
    npc: { id: 'npc-busdepot', displayName: 'Busfahrerin Frau Linie', greeting: 'Hier parken die Stadtbusse über Nacht. Ich plane die Fahrzeiten, damit niemand an der Haltestelle friert.', look: 971 },
    extras: [
      { id: 'npc-busdepot-takt', displayName: 'Disponent Herr Takt', greeting: 'Wie viele Fahrgäste steigen ein, wie viele aus? Meine Zählungen zeigen es.', look: 982 },
      { id: 'npc-busdepot-fahrgast', displayName: 'Fahrgast', greeting: 'Ich habe meinen gestreiften Schal im Bus vergessen. Ob ihn jemand gefunden hat?', look: 993 },
    ],
  },
  {
    id: 'innen-solarfirma',
    label: 'Solarfirma',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-ne-halle-ost-2', side: 'W' }],
    npc: { id: 'npc-solarfirma', displayName: 'Ingenieurin Frau Sonne', greeting: 'Auf das Dach der Schule kommen Solarmodule. Wie viel Fläche passt drauf, und wie viel Strom spart das?', look: 1004 },
    extras: [
      { id: 'npc-solarfirma-watt', displayName: 'Elektriker Herr Watt', greeting: 'Mein Stromtagebuch zeigt, wann die Sonne am meisten liefert. Liest du mit?', look: 1015 },
      { id: 'npc-solarfirma-kunde', displayName: 'Hausbesitzer', greeting: 'Ich möchte auch Solarmodule auf mein Dach. Lohnt sich das wohl?', look: 1026 },
    ],
  },
  {
    id: 'innen-radiosender',
    label: 'Radiosender',
    template: 'saal',
    doors: [{ buildingId: 'bau-ne-halle-ost-3', side: 'W' }],
    npc: { id: 'npc-radiosender', displayName: 'Moderatorin Frau Funk', greeting: 'Psst, gleich sind wir auf Sendung! Unsere große Umfrage ist fertig, aber wer liest mir die Ergebnisse vor?', look: 1037 },
    extras: [
      { id: 'npc-radiosender-regler', displayName: 'Techniker Herr Regler', greeting: 'Musik, Nachrichten, Wetter: Ich plane jede Sendeminute.', look: 1048 },
      { id: 'npc-radiosender-gast', displayName: 'Studiogast', greeting: 'Ich darf gleich im Radio von unserem Schulkonzert erzählen. Ich bin so aufgeregt!', look: 1059 },
    ],
  },
  {
    id: 'innen-stall',
    label: 'Stall',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-stall', side: 'W' }],
    npc: { id: 'npc-stall', displayName: 'Stallmeisterin Frau Hafer', greeting: 'Muuuh! Die Kühe haben Hunger. Jede bekommt ihren Anteil am Futter, keine Kuh soll zu kurz kommen.', look: 1070 },
    extras: [
      { id: 'npc-stall-melk', displayName: 'Melker Herr Eimer', greeting: 'Jeden Morgen schreibe ich auf, wie viel Milch die Kühe geben. Mal mehr, mal weniger.', look: 1081 },
      { id: 'npc-stall-kind', displayName: 'Hofbesuch', greeting: 'Das kleine Kälbchen heißt Luna. Ich durfte es streicheln!', look: 1092 },
    ],
  },
  {
    id: 'innen-anglerhuette',
    label: 'Anglerhütte',
    template: 'werkstatt',
    doors: [{ buildingId: 'bau-so-angelhuette', side: 'O' }],
    npc: { id: 'npc-anglerhuette', displayName: 'Angler Herr Köder', greeting: 'Petri Heil! In meinem Fangbuch stehen alle Fische vom Weiher. Hilfst du mir beim Auswerten?', look: 1103 },
    extras: [
      { id: 'npc-anglerhuette-rute', displayName: 'Anglerin Frau Rute', greeting: 'Der Weiher ist an manchen Stellen ganz schön tief. Ich messe die Tiefen mit dem Lot.', look: 1114 },
      { id: 'npc-anglerhuette-gast', displayName: 'Spaziergänger', greeting: 'Hier ist es so ruhig. Nur die Enten schnattern ab und zu.', look: 1125 },
    ],
  },
  {
    id: 'innen-foersterhuette',
    label: 'Försterhütte',
    template: 'stall',
    doors: [{ buildingId: 'bau-so-aussichtshuette', side: 'N' }],
    npc: { id: 'npc-foersterhuette', displayName: 'Försterin Frau Fichte', greeting: 'Grüß dich im Wald! Ich zeichne eine neue Wanderkarte. Dafür brauche ich Maßstab und gerade Wege.', look: 1136 },
    extras: [
      { id: 'npc-foersterhuette-specht', displayName: 'Vogelkundler Herr Specht', greeting: 'Ich zähle die Vögel am Aussichtspunkt und trage ihre Nester in meine Karte ein.', look: 1147 },
      { id: 'npc-foersterhuette-wanderin', displayName: 'Wanderin', greeting: 'Von hier oben sieht man bis zur Kirche. Die Pause habe ich mir verdient!', look: 1158 },
    ],
  },
];

/** W2-7, W3-6, W4-6: betretbare Gebäude und verschlossene Räume der Welten 2 bis 4. */
export const ENTERABLE_WELTEN: readonly EnterableBuildingSpec[] = ORTE_WELTEN.map((o) => {
  const design = raumFuer(o.welt, o.raum);
  const sperrOrt = ORTE_FOLGEWELTEN.find((p) => p.raetsel?.raum === o.id)?.id;
  const look = [...o.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
  return {
    id: o.id,
    welt: o.welt,
    label: o.label,
    template: 'saal' as const,
    doors: [{ buildingId: o.buildingId, side: o.side }],
    npc: { id: o.person.id, displayName: o.person.name, greeting: o.person.text, look },
    extras: [{ id: o.gast.id, displayName: o.gast.name, greeting: o.gast.text, look: look + 37 }],
    ...(sperrOrt ? { sperrOrt } : {}),
    ...(design ? { design } : {}),
  };
});

/** HB-1: Wohnhäuser und kleine Betriebe aller Welten (`haeuser.ts`), von Anfang an offen. */
export const ENTERABLE_HAEUSER: readonly EnterableBuildingSpec[] = HAEUSER.map((h) => {
  const design = RAEUME_HAEUSER[h.raum] ?? (h.welt === 'zahlenheim' ? ROOM_DESIGNS[h.raum] : raumFuer(h.welt, h.raum));
  return {
    id: h.id,
    welt: h.welt,
    label: h.label,
    template: 'saal' as const,
    doors: [{ buildingId: h.bau, side: h.tuer, ...(h.versatz === undefined ? {} : { offset: h.versatz }) }],
    npc: h.personen[0]!,
    extras: h.personen.slice(1),
    ...(design ? { design: { ...design, ...h.ton } } : {}),
  };
});
