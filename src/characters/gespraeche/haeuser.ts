// HB-1: Folgesätze der Personen in den zusätzlichen Häusern (`src/interiors/haeuser*.ts`), eingebunden unter `weitere` der
// jeweiligen Welt. Die Begrüßung steht beim Haus. Je Haus eine Zeile pro Person in derselben Reihenfolge wie dort.

type HausSaetze = Readonly<Record<string, readonly (readonly string[])[]>>;

const jePerson = (kurz: string, haeuser: HausSaetze): Record<string, readonly string[]> =>
  Object.fromEntries(Object.entries(haeuser).flatMap(([haus, personen]) => personen.map((saetze, i) => [`npc-${kurz}-haus-${haus}${i === 0 ? '' : `-${i + 1}`}`, saetze] as const)));

export const HAEUSER_WEITERE_ZAHLENHEIM = jePerson('zh', {
  apotheke: [
    ['Fürs Stadtfest stelle ich Pflaster bereit. Sehr viele Pflaster. Es soll wieder getanzt werden.'],
    ['Aussteigen geht übrigens nur, wenn das Fahrzeug steht. Das weiß ich jetzt auch. Daher der zweite Muskelkater.'],
    ['Ihr Traubenzucker war genau geviertelt. Die Krümel hat sie auch noch verteilt.'],
  ],
  gasthof: [
    ['Ohne die Null heißen wir nur noch „Zur Goldenen“. Gestern fragte einer, zur goldenen was denn.', 'Falls du herumkommst: Halt bitte die Augen offen. Sie ist rund, golden und rollt vermutlich gut.'],
    ['Mein Großvater hat sie damals aufgehängt. Er sagte immer: Null ist nicht nichts, Null ist unser Wirtshaus.'],
    ['Seitdem esse ich die Suppe mit schrägem Kopf. Dann passt es wieder.'],
  ],
  anzeiger: [
    ['Neulich stand „Stadtfets“ auf den Plakaten. Das war die Druckerei, nicht wir! Ich möchte das betonen.'],
    ['Eine Kundin beim Friseur will etwas Goldenes gesehen haben. Rollend! Ich schreibe es lieber mit Fragezeichen.'],
    ['Drei der fünf haben eine verschlossene Tür mit einem Rätsel davor. Das macht es für die Zeitung spannend und für mich anstrengend.'],
  ],
  friseur: [
    ['Herr Winkel wollte einen Scheitel mit genau neunzig Grad. Seine Haare wollten nicht.'],
    ['Die Kinder riefen: „Unser Reifen!“ Es klang nach Kindergarten. Der ist oben an der Nordseite des Schulviertels.'],
  ],
  museum: [
    ['Ihr alter Grenzstein steht noch immer am Südhang. Ausstellen kann ich ihn nicht. Ich habe es versucht, er ist sehr schwer.'],
    ['Ich passe hier auf, dass niemand etwas anfasst. Die Ritter halten sich am besten daran.'],
    ['Eine Eins mit Null ist zehnmal so viel wert. Seitdem sehe ich Nullen mit anderen Augen.'],
  ],
  tierarzt: [
    ['Kater Kasimir war auch schon hier. Unter fünf verschiedenen Namen, jedes Mal mit einem anderen Menschen.'],
    ['Er hat die Waage gesehen und ist gegangen. Jetzt sitzt er unter dem Auto und denkt nach.'],
    ['Gestern lief er so lange im Rad, dass ich vom Zuschauen müde war.'],
  ],
  kindergarten: [
    ['Eine goldene Null vom Gasthof, sagst du? Dann bringen wir sie nach dem Mittagsschlaf zurück. Hoffentlich ohne Fingerfarbe.'],
    ['Ich habe sie nicht geklaut! Sie ist von allein gerollt, und ich bin nur sehr schnell mitgelaufen.'],
    ['Wenn ich groß bin, werde ich auch ein Schild. Oder Feuerwehr. Eins von beiden.'],
  ],
  musikschule: [
    ['Eine ganze Pause ist übrigens auch Musik. Sie ist das Lieblingsstück meiner Nachbarn.'],
    ['Zum Stadtfest darf ich richtig laut. Die Nachbarn verreisen an dem Tag. Zufall, sagen sie.'],
    ['Das Stadtfestlied kann ich auch. Es hat ja nur die eine Strophe.'],
  ],
  detektivin: [
    ['Kleine Fußabdrücke, Goldstaub, eine Rollspur. Entweder ein sehr reicher Zwerg oder der Kindergarten.', 'Mein Rat für jeden Fall: Reden hilft. Wer Leute zweimal anspricht, erfährt mehr.'],
    ['Falsch getippt ist nicht schlimm. Du probierst es einfach noch einmal. So lösen wir hier alle Fälle.'],
  ],
  torwaechter: [
    ['Neulich habe ich dort geklopft. Drinnen wurde es ganz still. Dann hat jemand „Miau“ gesagt, aber nicht sehr überzeugend.'],
    ['Hu. (Das war die Kurzfassung.)'],
  ],
  schneiderei: [
    ['Herr Elle auf dem Markt verkauft uns die Stoffe. Er misst mit der Elle, ich mit dem Maßband. Wir reden nicht darüber.'],
    ['Die kurze Hose trägt jetzt der Kirchturmhahn. Nein, Spaß. Die trage ich.'],
  ],
  zwillinge: [
    ['Wenn ich hundert bin, ist Paul auch hundert, aber immer noch sieben Minuten jünger.'],
    ['Beim Verstecken zähle ich bis hundert. Pia sagt, ich überspringe die Siebziger. Stimmt.'],
    ['Zwei Kinder, vier Socken, davon nie zwei gleiche. Das kann mir keiner erklären.'],
  ],
  sammler: [
    ['Über dreitausend Knöpfe habe ich schon. Kein einziger gehört zu einer Jacke, die ich noch besitze.'],
    ['Stufe zwei gibt es erst nach dem ersten Stern. Bei meinem Mann ist es umgekehrt: erst Stufe, dann stolpern.'],
  ],
  malerin: [
    ['In einem Punkt am Horizont treffen sich alle Linien. Dort möchte ich einmal Kaffee trinken.'],
    ['Mir juckt die Nase. Bitte erzähl niemandem, dass ich gesprochen habe.'],
  ],
  grosseltern: [
    ['Danach musste sie von vorn anfangen. Meine Oma sagte: Deshalb zählt man bei uns bis heute lieber zweimal.'],
    ['Lehrkräfte erkennst du am gelben Pfeil. Zu meiner Zeit erkannte man sie am Lehrerkoffer.'],
    ['Ich habe vier gegessen. Bitte sag es keinem.'],
  ],
  tueftler: [
    ['Als Nächstes baue ich einen Wecker, der einen schlafen lässt. Die Nachfrage ist riesig.'],
    ['Piep. Rechni kann zehn Sprachen. Alle heißen Piep. Piep.'],
  ],
  'fussball-wg': [
    ['Dein erstes Tor vergisst du nie. Das Spiel übrigens auch nicht, dafür gibt es eine Auszeichnung.'],
    ['Beim Derby gegen Termstadt halte ich alle zehn. Das habe ich mir auf den Handschuh geschrieben.'],
    ['Ich habe dreimal hintereinander verloren. Reiner Zufall, sagt Frau Zufall. Sie lächelt dabei so.'],
  ],
  teichhaus: [
    ['Bitte kein Brot füttern! Davon bekommen Enten Bauchweh. Und Selbstbewusstsein.'],
    ['Der Hut gehört übrigens mir. Die Enten wollen ihn behalten.'],
  ],
  rennfahrerin: [
    ['Bei jedem Rennen gibt es Medaillen: Bronze, Silber, Gold. XP nicht. Wir fahren hier für die Ehre.'],
    ['Du darfst es so oft probieren, wie du magst. Gespeichert wird nur die beste Medaille.'],
  ],
});

export const HAEUSER_WEITERE_TERMSTADT = jePerson('ts', {
  fahrradfabrik: [
    ['Wir bauen links genauso viele Speichen ein wie rechts. In dieser Stadt achtet man auf so etwas.'],
    ['Einmal habe ich vergessen zu bremsen. Seitdem hat die Halle ein Tor mehr.'],
  ],
  nudelfabrik: [
    ['Wir haben versucht, das x wegzulassen. Drei Tage später stand Herr Unbekannt vor der Tür.'],
    ['Montags teste ich Spiralen, dienstags Schleifen. Mittwochs habe ich frei und koche Reis.'],
  ],
  recyclinghof: [
    ['Äpfel und Birnen kommen übrigens auch getrennt. Zum Obsthändler auf den x-Platz.'],
    ['Meine Frau sagt, ich darf hier nur noch mit leeren Händen hinein und hinaus.'],
  ],
  moebelwerk: [
    ['Dann sitzt das Theater ohne x da und das Filmstudio ohne Sessel. Immerhin haben beide Seiten gleich viel Ärger.'],
    ['Beim Kleben war ich sehr gründlich. Nur beim Lesen nicht.'],
  ],
  eisfabrik: [
    ['Zum Volksfest liefern wir zwei Wagen Eis, für jedes Ufer einen. Sonst schmilzt die Freundschaft.'],
    ['Er hat mir einmal zugehört, bis er ganz weich wurde. Der Eimer Vanille, meine ich.'],
  ],
  filmstudio: [
    ['Das Theater vermisst ein x? Das hier ist eine Mühle! Na gut, nach der letzten Klappe bekommt es das zurück.', 'Für den fehlenden Sessel sitze ich jetzt auf einer Kiste. Künstlerisch ist das ein Gewinn.'],
    ['Mein Text lautet: „Es klappert.“ Ich übe ihn seit einer Woche in verschiedenen Stimmungen.'],
  ],
  seilerei: [
    ['Klara Lots lange Schnur soll aus unserer Werkstatt sein. Mein Urgroßvater hat nie eine Rechnung geschrieben. Schade.'],
    ['Barfuß ginge es. Aber dann friert der Knoten.'],
  ],
  schiffsladen: [
    ['Ein Kompass zeigt nach Norden. Wohin du willst, musst du leider selbst wissen.'],
    ['Auf der Fähre stehe ich am liebsten vorn. Dann bin ich zuerst drüben.'],
  ],
  grossbaeckerei: [
    ['Das Festzelt will tausend Semmeln. Wir backen tausendundeine. Eine ist immer für die Nachtschicht.'],
    ['Mittags frühstücke ich. Abends auch. Man gewöhnt sich an alles.'],
  ],
  uhrmacher: [
    ['Zwanzig Uhren, zwanzig Meinungen. Um Punkt zwölf wird es hier sehr laut.'],
    ['Seit sie kaputt ist, komme ich pünktlicher. Ich frage nämlich ständig jemanden.'],
  ],
  blumenladen: [
    ['Für die Steinbrücke binde ich zwei gleiche Girlanden. Eine für jedes Geländer, sonst gibt es Ärger.'],
    ['Sie wird die Blumen nachzählen, das weiß ich. Deshalb habe ich es auch getan.'],
  ],
  apotheke: [
    ['Zum Volksfest verkaufe ich Magentropfen. Zwei Größen: ein Knödel oder drei Knödel.'],
    ['Oben soll man bis zum Hafen sehen. Ich würde vermutlich nur meine Schuhe sehen.'],
  ],
  theater: [
    ['Im Stück suchen alle zwei Stunden lang nach x. Diesmal müssen wir nicht einmal schauspielern.'],
    ['Drüben im Filmstudio sollen sie ein seltsames Windrad haben. Ich habe da so eine Ahnung.'],
    ['Ich flüstere auch zu Hause. Meine Katze kennt inzwischen vier Theaterstücke.'],
  ],
  friseur: [
    ['Links so kurz wie rechts, das ist in Termstadt Pflicht. Beim Pony bin ich dann frei.'],
    ['Er bekommt jeden Monat ein bisschen mehr Haare. Er nennt das Zinsen.'],
  ],
  musikschule: [
    ['Wenn der Zug Verspätung hat, warten wir mit dem Schlussakkord. Neulich zwanzig Minuten.'],
    ['Mein Flötenlehrer sagt, ich pfeife wie eine Dampflok. Ich nehme das als Lob.'],
  ],
  reisebuero: [
    ['Beliebt ist auch Achsenburg. Dort hat jeder Ort Koordinaten, sogar die Eisdiele. Man verläuft sich sehr genau.'],
    ['Ich warte auf meinen Flug. Der Flughafen ist noch nicht gebaut, sagt Frau Fernweh.'],
  ],
  fahrschule: [
    ['Regel drei: Aussteigen erst, wenn du stehst. Regel vier habe ich vergessen, sie war aber wichtig.'],
    ['Herr Kupplung bremst immer mit. Er hat auf seiner Seite gar kein Pedal.'],
  ],
  gartenhaus: [
    ['Manche kamen absichtlich zu spät. Es gab ja Pfannkuchen.'],
    ['Ich habe an die Wand geklopft. Es hat zurückgeklopft. Seitdem klopfe ich nicht mehr.'],
  ],
  kartograf: [
    ['Danach ging sie nach Achsenburg, um die Welt von oben zu sehen. Ich bin hiergeblieben. Oben zieht es.'],
    ['An manchen Orten steht ein Rätsel vor der Tür. Tante sagt, das sei höflicher als ein Schloss.'],
  ],
  burgblick: [
    ['Neulich stand der Burgberg an einer anderen Stelle. Dann habe ich gemerkt: Ich hatte die Staffelei verschoben.'],
    ['Als Nächstes male ich „Nacht“. Dafür brauche ich deutlich mehr Farbe.'],
  ],
  gleisblick: [
    ['Meine Züge fahren pünktlich. Es steigt allerdings auch nie jemand ein.'],
    ['Papa, der Güterzug hat meinen Keks geladen! Bitte alle Weichen stellen!'],
  ],
  'siedlung-familie': [
    ['In der Neubausiedlung kennt jeder jeden. Nur den Nachbarn von Haus Nummer x kennt noch niemand.'],
    ['Ich stelle mich immer zweimal an. Einmal für mich und einmal zum Üben.'],
    ['Auf Seite zwölf steht jetzt Apfelstrudel und darunter mein Rang. Beides ist mir gelungen.'],
  ],
  'siedlung-wg': [
    ['Zu sechst wären wir in einer halben Stunde fertig. Leider hätten dann nicht alle Platz.'],
    ['Du findest sie auf dem Bauplatz am Ende der Siedlung. Sie trägt den gelben Pfeil, nicht den gelben Helm.'],
    ['Morgen beginne ich wirklich. Den Stift habe ich schon gespitzt. Alle zwölf.'],
  ],
  fanwohnung: [
    ['Beim Derby gegen Zahlenheim trage ich alle Schals gleichzeitig. Man sieht dann nur noch meine Nase.'],
    ['Ich bin heimlich für Zahlenheim. Aber nur ein bisschen, die haben schönere Schals.'],
  ],
  seehaus: [
    ['Er heißt Herbert. Wir haben eine Abmachung: Er schwimmt links, ich schwimme rechts.'],
    ['Die Brille habe ich nur gefunden, weil ich sie nicht aufhatte. Frag nicht.'],
  ],
  strandhaus: [
    ['Wer der Täter ist, weiß ich selbst noch nicht. Ich habe ihn erst einmal x genannt.'],
    ['Prrr. (Kapitel acht darfst du lesen. Kapitel sieben bleibt warm.)'],
  ],
});
