// Texte des Abenteuerbuchs (SP-4, SPIELSYSTEM.md 6). ENTWURF zur Abnahme durch den Game Director: Rätselhinweise für
// unentdeckte Lehrkräfte (N36, N78), Kurzfassungen der Spezialgebiete (E-08, GDD 14.2) und Ortsbeschreibungen (N79).
// Fiktive Inhalte (N05); keine realen Personen, Marken oder Orte.

import type { TeacherId, ZahlenheimTeacherId } from './model';

/** Rätselhafter Hinweis für die Silhouette einer noch unentdeckten Lehrkraft; verrät weder Namen noch genauen Standort. */
export const LEHRKRAFT_HINWEISE: Readonly<Record<TeacherId, string>> = {
  'herr-ziffer': 'Jemand zählt auf dem Schulhof die Pausenbrote. Und die Krümel gleich mit.',
  'frau-bruchmann': 'Wo es nach frischem Teig duftet, wird jedes Stück genau nachgemessen.',
  'herr-komma': 'Vor einem großen Laden vergleicht jemand Preise, bis die Sonderangebote vorbei sind.',
  'frau-mass': 'Zwischen Brettern und Schrauben wird nichts benutzt, bevor es vermessen ist.',
  'herr-winkel': 'Mitten in der Altstadt rückt jemand alles gerade, was schief steht.',
  'frau-kubik': 'Auf einem Hof voller Kisten passt angeblich immer noch eine mehr hin.',
  'herr-unbekannt': 'Zwischen Bücherregalen spricht jemand in Rätseln. Was er wohl hinter dem Haus versteckt?',
  'frau-zufall': 'Am Sportgelände entscheidet ein Würfel, was als Nächstes passiert.',
  // Termstadt (W2-6, Entwurf)
  'termstadt-herr-ziffer': 'Auf einem Pausenhof südlich des Flusses werden die Zahlen immer größer. Oder winzig klein.',
  'termstadt-frau-bruchmann': 'Wo Kuchen verkauft wird, wacht jemand darüber, dass wirklich gerecht geteilt wird.',
  'termstadt-herr-komma': 'Vor einem großen Geschäft rechnet jemand nach, was die Sachen vor dem Rabatt gekostet haben.',
  'termstadt-frau-mass': 'Hoch über der Stadt misst jemand Entfernungen, für die kein Maßband lang genug ist.',
  'termstadt-herr-winkel': 'Wo zwei Schienen nebeneinander liegen, freut sich jemand über jeden gleich großen Winkel.',
  'termstadt-frau-kubik': 'Zwischen bunten Containern sucht jemand nach der besten Lücke.',
  'termstadt-herr-unbekannt': 'Vor alten Akten stellt jemand Fragen, deren Antwort immer x heißt.',
  'termstadt-frau-zufall': 'Am Spielfeldrand führt jemand genau Buch über jedes Tor.',
  'termstadt-frau-zirkel': 'Bei einem Turm auf dem Berg hat alles den gleichen Abstand.',
  'termstadt-herr-pfeil': 'Am Hafen wird geschoben, immer geradeaus und nie im Kreis.',
  'termstadt-herr-zins': 'In der Nähe des Bahnhofs wächst Geld. Sehr langsam, aber jemand schaut dabei zu.',
  'termstadt-frau-kehrwert': 'Auf einer Baustelle gilt: je mehr Hände, desto weniger Zeit.',
};

/** Kurzfassung des Spezialgebiets (E-08) für den Lehrkräfteeintrag (N77). */
export const LEHRKRAFT_SPEZIALGEBIETE: Readonly<Record<TeacherId, string>> = {
  'herr-ziffer': 'Natürliche und ganze Zahlen, Rechengesetze, Potenzen, Teilbarkeit',
  'frau-bruchmann': 'Brüche, Bruchrechnung, gemischte Zahlen',
  'herr-komma': 'Dezimalzahlen, Zuordnungen, Dreisatz, Prozent',
  'frau-mass': 'Größen, Einheiten, Maßstab',
  'herr-winkel': 'Figuren, Winkel, Koordinatensystem, Symmetrie',
  'frau-kubik': 'Umfang, Flächeninhalt, Oberfläche, Volumen',
  'herr-unbekannt': 'Terme, Wertetabellen, Gleichungen',
  'frau-zufall': 'Daten, Diagramme, Kombinatorik',
  // Termstadt (CURRICULUM_TERMSTADT.md 4)
  'termstadt-herr-ziffer': 'Potenzen und Potenzgesetze',
  'termstadt-frau-bruchmann': 'Gleichungen mit Brüchen und Dezimalzahlen',
  'termstadt-herr-komma': 'Prozente im Alltag, vermehrter und verminderter Grundwert',
  'termstadt-frau-mass': 'Zehnerpotenzen und Vorsilben',
  'termstadt-herr-winkel': 'Winkel an parallelen Geraden, Winkelsummen',
  'termstadt-frau-kubik': 'Flächeninhalte mit Determinanten',
  'termstadt-herr-unbekannt': 'Terme, Gleichungen, Ungleichungen',
  'termstadt-frau-zufall': 'Statistische Kenngrößen, Stichproben',
  'termstadt-frau-zirkel': 'Ortslinien und Ortsbereiche',
  'termstadt-herr-pfeil': 'Parallelverschiebung und Vektoren',
  'termstadt-herr-zins': 'Zinsrechnung',
  'termstadt-frau-kehrwert': 'Indirekte Proportionalität',
};

/** Titel der Spezialmissionen (GDD 14.3). */
export const SPEZIALMISSION_TITEL: Readonly<Record<ZahlenheimTeacherId, string>> = {
  'herr-ziffer': 'Inventurchaos',
  'frau-bruchmann': 'Die perfekte Pizza',
  'herr-komma': 'Schnäppchenjagd',
  'frau-mass': 'Die falsche Lieferung',
  'herr-winkel': 'Alles krumm!',
  'frau-kubik': 'Platzprobleme',
  'herr-unbekannt': 'Das Geheimlabor',
  'frau-zufall': 'Der verschwundene Würfel',
};

/** Kurze Beschreibung je Entdeckungsort (N79), erst nach der Entdeckung sichtbar. */
export const ORT_BESCHREIBUNGEN: Readonly<Record<string, string>> = {
  'ort-besonderer-hinterhof': 'Ein stiller Hof zwischen alten Mauern. Hier zählt jemand heimlich die Pflastersteine.',
  'ort-besonderer-aussichtspunkt': 'Von hier oben sieht man ganz Zahlenheim. Die Straßen sehen fast aus wie ein Koordinatensystem.',
  'ort-besonderer-werkstatt': 'Verlassen und voller altem Werkzeug. Angeblich klappert es hier nachts noch.',
  'ort-besonderer-unterirdisch': 'Der alte Eiskeller am Südhang: kühl, dunkel und lange verschlossen.',
  'ort-besonderer-labor': 'Ein abgelegenes Laborgebäude in der Waldlichtung. Was hier erforscht wurde, weiß niemand genau.',
  'ort-entdeckung-marktbrunnen': 'Das Herz des Marktplatzes. Wer hineinschaut, sieht sein Spiegelbild und manchmal ein paar Münzen.',
  'ort-entdeckung-kirchturmuhr': 'Sie schlägt jede Viertelstunde. Wer mitzählt, weiß immer, wie spät es ist.',
  'ort-entdeckung-stadtpark': 'Enten, Seerosen und ein kleiner Steg. Ein guter Ort zum Nachdenken.',
  'ort-entdeckung-sprungturm': 'Drei Meter, fünf Meter, zehn Meter. Von oben sieht das Becken viel kleiner aus.',
  'ort-entdeckung-weiher': 'Am Hofweg liegt der Weiher. Die Frösche quaken hier fast im Takt.',
  'ort-entdeckung-linde': 'Die alte Linde ist älter als die Schule. Ihr Stamm lässt sich kaum umarmen.',
  'ort-entdeckung-grenzstein': 'Ein verwitterter Stein mit eingemeißelten Zahlen. Wer hat ihn wohl hier gesetzt?',
};
