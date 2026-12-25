import { koordinate } from '../../world/maps/achsenburg';
import { placesFuer } from '../../world/maps/orteWelten';
import type { Rolle, WeltGespraeche } from './typen';

/**
 * EZ – Gespräche in Achsenburg (Welt 3), nach `docs/welten/ERZAEHLGERUEST.md`.
 *
 * Heute ist Achsentag, das Fest rund um Jahrmarkt, Traubenfest und Theater: Vor langer Zeit setzte Klara Lot den Achsenstein.
 * Daneben erzählt sich die Stadt die Geschichte vom Burgtorschlüssel, der seit hundertundeinem Jahr fehlt. Die Auflösung
 * kennt die Burgführung: Die Burgvögtin mochte keine Schlüssel mehr. Sie ließ ihn in den Achsenstein mauern und sicherte sechs
 * Türen (die Rätselorte) stattdessen mit je drei Aufgaben.
 *
 * `{kennung}` steht für die Stadtkoordinate eines Orts oder einer Lehrkraft (`ort-achsenburg-<kennung>`). Sie kommt aus der
 * Karte und stimmt deshalb auch nach einem Umzug.
 */
type Zeile = readonly [name: string, ...saetze: string[]];

const KOORDINATEN: ReadonlyMap<string, string> = new Map(placesFuer('achsenburg').map((p) => [p.id.replace('ort-achsenburg-', ''), koordinate(p.x, p.y)]));

const mitKoordinaten = (text: string): string =>
  text.replace(/\{([a-z-]+)\}/g, (_, id: string) => {
    const k = KOORDINATEN.get(id);
    if (!k) throw new Error(`Unbekannter Ort in den Gesprächen von Achsenburg: ${id}`);
    return k;
  });
const rolle = ([name, ...saetze]: Zeile): Rolle => ({ name, saetze: saetze.map(mitKoordinaten) });
const jede = <A, B>(werte: Readonly<Record<string, A>>, f: (wert: A) => B): Record<string, B> => Object.fromEntries(Object.entries(werte).map(([id, w]) => [id, f(w)]));

/** Personengruppen und feste Plätze nach der Kennung in `STIMMUNG.achsenburg.personen`; je Person ein Eintrag, danach reihum. */
const GRUPPEN: Readonly<Record<string, readonly Zeile[]>> = {
  // --- Jahrmarkt -------------------------------------------------------------------------------------------------------
  jahrmarkt: [
    ['Kim vom Festkomitee', 'Willkommen zum Achsentag! Heute feiert die Stadt ihren Achsenstein. Der ist zwar aus Stein, freut sich aber sehr.', 'Am Achsenstein ist Markt, am Winzerhof Traubenfest, im Park wird geprobt. Lauf einfach los!'],
    ['Luca mit Lebkuchenherz', 'Auf meinem Herz steht „Du bist mein Ursprung“. In Achsenburg ist das ein großes Kompliment.'],
    ['Juno', 'Frau Zufall steht bei der Losbude, {frau-zufall}. Sie würfelt sogar um den Platz in der Schlange.'],
    ['Alex', 'Das Spiegelkabinett bei {spiegelkabinett} musst du sehen! Ich habe mich siebenmal gegrüßt und jedes Mal zurückgewinkt.'],
    ['Robin auf Karussellpause', 'Das Karussell bei {karussell} dreht sich, seit ich denken kann. Mir dreht sich seitdem alles.'],
    ['Toni vom Fundbüro', 'Heute gefunden: drei Schals, ein Gebiss, kein Schlüssel. Nach dem vom Burgtor fragt trotzdem jeder.', 'Der Burgtorschlüssel fehlt seit hundertundeinem Jahr. Wenn du es genauer wissen willst, frag die Führung oben im Burghof.'],
    ['Mika', 'Wer in den Buden und Häusern hilft, sammelt XP. Geh einfach durch eine Tür und sprich die Leute an.'],
    ['Noa', 'Einmal Riesenrad, und du verstehst die Stadt. Zwei Straßen, ein Kreuz, und in der Mitte der Stein.'],
    ['Sam mit Zuckerwatte', 'Ich wollte nur probieren. Jetzt klebe ich an allem, was ich anfasse. Gib mir lieber nicht die Hand.'],
    ['Charlie', 'Hier sind wir weit links vom Achsenstein. Deshalb beginnen die Hausnummern mit einem Minus. Beleidigt ist niemand.'],
    ['Janne', 'Beim Dosenwerfen gilt: Nicht wer am meisten trifft, ist am besten. Man muss auch wissen, wie oft jemand geworfen hat.'],
    ['Micha', 'Ich spare mir das Geld fürs Riesenrad und fahre Standseilbahn. Die Aussicht ist besser, und die Fahrt kostet nichts.'],
  ],
  'jahrmarkt-stand-1': [['Eli an der Losbude', 'Ich nehme das Los ganz unten. Das hat bestimmt noch niemand gesehen.'], ['Kaya an der Losbude', 'Drei Nieten und ein Radiergummi. Der Radiergummi ist immerhin nützlich.'], ['Nico an der Losbude', 'Frag Frau Niete ruhig nach den Nieten. Sie sagt dir genau, wie viele es sind.'], ['Quinn an der Losbude', 'Mein Horoskop sagt: Heute gewinnst du. Mein Geldbeutel sagt etwas anderes.']],
  'jahrmarkt-stand-2': [['Bo am Spiegelkabinett', 'Ich warte auf meinen Bruder. Er ist seit einer Viertelstunde drin. Seine Spiegelbilder kamen schon zweimal vorbei.'], ['Sascha am Spiegelkabinett', 'Der Trick im Spiegelkabinett: Schau auf den Boden, nicht in die Spiegel.'], ['Lou am Spiegelkabinett', 'Im Spiegel habe ich den Scheitel rechts. Ich weiß jetzt nicht mehr, wer von uns falsch liegt.'], ['Pepe am Spiegelkabinett', 'Mein Spiegelbild hat eine Sekunde später gewinkt als ich. Seitdem winke ich nicht mehr.']],
  'jahrmarkt-stand-3': [['Jona am Dosenwerfen', 'Neun von zehn Dosen! Die zehnte ist angeklebt, sage ich dir.'], ['Fips am Dosenwerfen', 'Ich habe vorbeigeworfen und trotzdem getroffen. Leider meinen Onkel.'], ['Ari am Dosenwerfen', 'Herr Scheppert stapelt die Dosen schneller, als ich werfen kann. Das ist der eigentliche Wettkampf.'], ['Luan am Dosenwerfen', 'Üben hilft. Bei den Lehrkräften ist es genauso: Mehr Aufgaben am Stück bringen mehr XP.']],
  'jahrmarkt-stand-4': [['Merle an der Zuckerwatte', 'Zuckerwatte ist fast nur Luft. Deshalb darf man auch zwei.'], ['Taylor an der Zuckerwatte', 'Die Wolke da oben sieht aus wie meine Zuckerwatte. Oder umgekehrt.'], ['Bente an der Zuckerwatte', 'Frau Fluff war früher Chemikerin. Sagt sie. Die Zuckerwatte leuchtet jedenfalls verdächtig rosa.'], ['Rike an der Zuckerwatte', 'Danach fahre ich Kettenkarussell. Oder davor. Davor ist besser.']],
  'kasse-schaukel-1': [['Mo, ganz vorne', 'Gleich bin ich dran! Ich stehe hier, seit die Schlange nur aus mir bestand.']],
  'kasse-schaukel-2': [['Tjark, dahinter', 'Die Schiffschaukel fährt vor und zurück und kommt nie irgendwo an. Wie mein Schulbus.']],
  'kasse-ketten-1': [['Ilka, ganz vorne', 'Beim Kettenkarussell fliegt man außen am weitesten. Ich nehme innen.']],
  'kasse-ketten-2': [['Levi, in der Mitte', 'Vor mir eine, hinter mir einer. Ich bin der Ursprung dieser Schlange!']],
  'kasse-ketten-3': [['Smilla, ganz hinten', 'Letzter Platz heißt: Alle anderen testen vorher, ob die Ketten halten.']],
  'kasse-scooter-1': [['Henry am Autoscooter', 'Im Autoscooter darf man rempeln, auf der x-Achse nicht. Den Unterschied sollte man kennen.']],
  'kasse-rad-1': [['Yuna am Riesenrad', 'Von ganz oben sieht man bis zum Baggersee. Die Insel darin liegt bei {insel}, und ein Damm führt hinüber.']],
  'kasse-rad-2': [['Matti am Riesenrad', 'Ich habe Höhenangst. Aber ich habe auch eine Fahrkarte. Jetzt streiten die beiden.']],
  'scooter-1': [['Emmi am Zaun', 'Der blaue Wagen gewinnt. Ich weiß nur nicht, was.']],
  'scooter-2': [['Paul am Zaun', 'Fünf Wagen und immer gibt es einen Stau. Genau wie am Ursprungsplatz.']],
  'scooter-3': [['Greta am Zaun', 'Ich schaue nur zu. Seit vier Fahrten. Mit der fünften fange ich vielleicht an.']],
  'ballons-1': [['Ballonverkauf Süd', 'Luftballons! Leicht wie Luft, aber teurer!', 'Gestern ist mir einer davongeflogen. Er war zuletzt über dem Burgberg. Dort oben landet hier alles.']],
  'ballons-2': [['Ballonverkauf Mitte', 'Achsentag-Ballons! Vorne ein x, hinten ein y. Je nachdem, wie der Wind steht.']],
  'imbiss-1': [['Hungriger Gast', 'Einmal Pommes, bitte! Ach so, du arbeitest gar nicht hier.']],
  'imbiss-2': [['Noch hungrigerer Gast', 'Die Gurkenscheiben zähle ich nach. Vertrauen ist gut, sechs Scheiben sind besser.']],
  'imbiss-3': [['Unentschlossener Gast', 'Süß oder salzig? Ich stehe hier schon so lange, dass ich beides brauche.']],
  'tisch-1': [['Uli am Stehtisch', 'Wir streiten über den Burgtorschlüssel. Ich sage: Die Burgvögtin hat ihn damals verloren.', 'Obwohl, wer eine ganze Burg in Ordnung hält, verliert doch keinen Schlüssel. Hm.']],
  'tisch-2': [['Gerrit am Stehtisch', 'Verloren? Niemals! Ich sage: Sie hat ihn versteckt. Und zwar mit Absicht.', 'Oben im Burghof erzählt die Führung die ganze Geschichte. Aber Uli will ja nicht den Berg hinauf.']],
  'tisch-3': [['Dana am Stehtisch', 'Stehtische sind ehrlich. Wer müde ist, geht heim.']],
  'tisch-4': [['Ole am Stehtisch', 'Ich habe die Brotzeit durch zwei geteilt. Es waren leider drei Leute.']],

  // --- Messe -----------------------------------------------------------------------------------------------------------
  messe: [
    ['Messegast mit Tasche', 'Hier zeigen sie moderne Messgeräte. Klara Lot hatte damals nur eine lange Schnur und viel Geduld.'],
    ['Messegast mit Prospekten', 'Ich habe elf Kugelschreiber und keinen Zettel.'],
    ['Messegast auf der Suche', 'Halle I sind Stände, Halle II ist Technik, Halle III sind Zahlen. Ich suche Halle IV. Dort soll es Kuchen geben.'],
    ['Messegast mit Plan', 'Zwei Zahlen, und du findest jeden Ort: zuerst rechts oder links, dann hoch oder runter. Minus heißt links oder unten.'],
    ['Messegast in Eile', 'Entschuldigung, ich habe einen Termin um drei. Ich weiß bloß nicht, ob gestern oder heute.'],
  ],
  'messe-stand-1': [['Gast am blauen Pavillon', 'Hier gibt es Lineale mit einer Null in der Mitte. In Achsenburg ein Verkaufsschlager.']],
  'messe-stand-2': [['Gast am orangen Pavillon', 'Sie verkaufen Kompasse, die immer zum Achsenstein zeigen. Einer zeigt zum Imbiss. Den will ich.']],
  'messe-stand-3': [['Gast am grünen Pavillon', 'Statistiker Herr Balkendia in Halle III weiß, wie viele wir heute sind. Winke ihm, dann zählt er dich mit.']],
  'messe-buehne-1': [['Fan des Solarmobils', 'Ein Auto, das mit Sonne fährt! Bei Nacht ist es ein sehr schönes Standbild.']],
  'messe-buehne-2': [['Noch ein Fan', 'Das Solarmobil darf man nur ansehen. Fahren kannst du mit allem, wo beim Näherkommen „Einsteigen“ steht.']],
  'messe-tisch': [['Pause am Getränkewagen', 'Meine Füße haben heute die Strecke von hier bis Unendlich zurückgelegt. Mindestens zweimal.']],

  // --- Weinberge -------------------------------------------------------------------------------------------------------
  'weinlese-1': [['Lesehilfe, oberste Reihe', 'Die oberste Terrasse liegt bei {terrasse}. Mehr Sonne, mehr Süße, mehr Muskelkater.']],
  'weinlese-2': [['Lesehilfe mit Schere', 'Zwei Trauben in den Korb, eine in den Mund. So habe ich es gelernt.']],
  'weinlese-3': [['Lesehilfe an der Mittelreihe', 'Herr Gerade steht zwischen den Terrassen, {herr-gerade}. Er prüft, ob unsere Reihen gerade sind. Mit einem Auge.']],
  'weinlese-4': [['Lesehilfe mit Strohhut', 'Unsere Trauben werden Saft, nichts als Saft. Das Traubenfest unten am Winzerhof ist ja für alle.']],
  'weinlese-5': [['Lesehilfe am Hang', 'Die Straße schlängelt sich, damit sie nicht so steil ist. Geradeaus wäre kürzer, aber das sagen auch nur Leute mit Quad.']],
  'weinlese-6': [['Lesehilfe, letzte Reihe', 'Früher kurbelten drei Männer an der Alten Weinpresse bei {weinpresse}. Heute hat sie Ruhestand und quietscht nur noch für Besuch.']],
  traubenfest: [
    ['Festgast Ayla', 'Zum Achsentag gibt es den ersten Saft des Jahres. Ein Glas geht traditionell an den Achsenstein. Er trinkt langsam.'],
    ['Festgast Benno', 'Im Weinkeller bei {weinkeller} lagern sieben Fässer. Einen Schlüssel gibt es nicht, nur drei Aufgaben an der Tür.'],
    ['Festgast Cleo', 'Der Kellermeister sagt, die Katze sei nur zu Besuch. Seit elf Jahren.'],
    ['Festgast Deniz', 'Mit dem Quad kommst du die Serpentine am besten hinauf. Und hinunter. Hinunter geht es allerdings immer.'],
    ['Festgast Emre', 'Ich tanze erst, wenn die Musik spielt. Es spielt keine Musik? Welch ein Glück.'],
    ['Festgast Fanny', 'Herr Pfeil wartet immer noch auf seine Trauben. Er steht am Güterbahnhof, {herr-pfeil}, und schaut sehr genau in eine Richtung.'],
    ['Festgast Gil', 'Hinter den Hügeln hört die Stadt auf. Dahinter kommen noch mehr Hügel. Ich habe nachgesehen.'],
  ],
  'saft-1': [['Durstiger Gast', 'Rot oder weiß? Beim Traubensaft ist das die einzige schwere Frage.']],
  'saft-2': [['Sehr durstiger Gast', 'Ein halbes Glas ist halb voll oder halb leer. Meines ist ganz leer, da gibt es nichts zu deuten.']],
  'fest-1': [['Gast mit großem Glas', 'Setz dich! Ach nein, hier ist besetzt. Dort auch. Und da liegt eine Breze.']],
  'fest-2': [['Gast mit Breze am Festtisch', 'Ich halte drei Plätze frei, für die ganze Familie. Sie kommt seit elf Uhr gleich.', 'Meine Uroma hat bei der Burgvögtin gearbeitet. Sie sagte immer: Die mochte keine verschlossenen Tore.']],
  'fest-3': [['Gast mit gutem Gedächtnis', 'Früher war der Saft süßer. Früher war ich allerdings auch sieben.']],
  'fest-4': [['Gast mit vielen Geschichten', 'Sechs Türen in der Stadt haben Aufgaben statt Schlüssel. Eine gehört zum Weinkeller hier.', 'Die anderen fünf: Burg, Rathaus, Wasserturm, Fliesenhandel und Bühne. Meistens musst du hinten ums Haus.']],

  // --- Altstadt --------------------------------------------------------------------------------------------------------
  wochenmarkt: [
    ['Marktbesuch mit Korb', 'Heute ist Achsentag! Vor langer Zeit hat Klara Lot hier den Achsenstein gesetzt und gesagt: „Ab jetzt ist hier null.“'],
    ['Marktbesuch mit Netz', 'Verlaufen? Such ein Hausschild. Die erste Zahl sagt, wie weit rechts vom Stein du bist, die zweite, wie weit oben.'],
    ['Marktbesuch in Eile', 'Ich wollte nur Tomaten. Jetzt habe ich Käse, Blumen und einen Hut. Tomaten waren aus.'],
    ['Marktbesuch mit Stock', 'Leg dein Ohr an den Achsenstein. Manchmal klappert es darin. Die Leute sagen, das sei der Wind.', 'Wind in einem Stein! Ich bin alt, aber nicht dumm. Da liegt etwas drin.'],
    ['Marktbesuch mit Fragen', 'Herr Unbekannt steht vor dem Rathaus, {herr-unbekannt}. Ich habe ihn nach seinem Vornamen gefragt. Er sagte: „x“.'],
    ['Marktbesuch mit Kassenzettel', 'Herr Komma steht am Kaufhaus, {herr-komma}, und rechnet Rabatte nach. Bei ihm traut sich niemand zu schummeln.'],
    ['Marktbesuch am Rathaus', 'Bürgermeisterin Frau Null hält zum Achsentag eine Rede. Sie beginnt bei null und hört nicht so bald auf.'],
    ['Marktbesuch mit Uhr', 'Hinter dem Rathaus, bei {uhrwerk}, tickt es in der Wand. Wer die drei Aufgaben an der Tür schafft, darf zum Uhrwerk.'],
    ['Marktbesuch mit Tüte', 'Das Brot ist von Herrn Laib. Die Hälfte habe ich auf dem Weg gegessen, und von der Hälfte dann noch einmal die Hälfte.'],
    ['Marktbesuch mit Stadtplan', 'Im Menü findest du dein Abenteuerbuch. Es merkt sich Orte und Lehrkräfte besser als ich.'],
    ['Marktbesuch mit Rad', 'Fahrräder findest du am Bahnhof, am Jahrmarkt und im Stadtpark. Geh nah heran und steig auf.'],
    ['Marktbesuch in Sonntagskleidung', 'Oben auf der Burg gibt es heute eine Führung. Die Standseilbahn bringt dich hinauf, sie startet nördlich von hier.'],
  ],
  'markt-1': [['Kundschaft am Nordstand', 'Ich hätte gerne ein Pfund. Wovon, entscheide ich, wenn ich dran bin.']],
  'markt-2': [['Kundschaft mit Sonderwunsch', 'Haben Sie das auch in quadratisch? In Achsenburg darf man das fragen.']],
  'markt-3': [['Kundschaft mit Kleingeld', 'Passend zahlen ist Ehrensache. Moment. Eins, zwei, drei … jetzt hast du mich herausgebracht.']],
  'markt-4': [['Kundschaft am Südstand', 'Acht Stände, vier oben, vier unten. Wer sich in der Mitte teilt, bekommt zweimal denselben Markt.']],
  'markt-5': [['Kundschaft mit langer Liste', 'Auf meiner Liste steht nur noch ein Wort, und das kann ich nicht lesen.']],
  'markt-6': [['Kundschaft im Gespräch', 'Pst, ich verhandle. Er will vier, ich will zwei. Wir treffen uns bestimmt bei drei.']],
  'musik-1': [['Straßenmusik, erste Stimme', 'Unser Lied heißt „Von null aufwärts“. Jede Strophe ist einen Ton höher. Mehr als acht schaffen wir nicht.']],
  'musik-2': [['Straßenmusik, zweite Stimme', 'Unser zweites Lied geht so: „Vögtin, Vögtin, wo ist er bloß, der Schlüssel zu dem Burgtorschloss?“ Mehr Text gibt es nicht.']],
  'musik-hoert-1': [['Mitsummender Gast', 'Ich kenne das Lied! Also, den Refrain. Also, das „La“.']],
  'musik-hoert-2': [['Klatschender Gast', 'Ich klatsche auf die geraden Zahlen, mein Nachbar auf die ungeraden. Zusammen sind wir ein Dauerton.']],
  'cafe-1': [['Gast mit Tortenstück', 'Frau Bruchmann steht gleich hier, {frau-bruchmann}. Sie hat mein Tortenstück nachgemessen. Es war ein ehrliches Achtel.']],
  'cafe-2': [['Gast mit Kakao', 'Das Café heißt „Zum Steigungsdreieck“. Der Boden ist aber gerade. Ich habe eine Murmel dabei, ich weiß das.']],
  'cafe-3': [['Gast mit Breze', 'Schau dir diese Breze an: links wie rechts. Fast. Den Rest erledige ich.']],

  // --- Bahnhof ---------------------------------------------------------------------------------------------------------
  bahnhofplatz: [
    ['Reisegast aus Termstadt', 'Ich bin extra zum Achsentag gekommen. Bei uns in Termstadt gibt es einen Fluss, hier gibt es zwei Achsen. Man kann nicht alles haben.'],
    ['Reisegast mit Rucksack', 'Herr Zins steht vor der Bank, {herr-zins}. Er hat mir Zinsen erklärt, und jetzt will ich mein Sparschwein aufwecken.'],
    ['Reisegast am Brunnen', 'Eine Münze im Bahnhofsbrunnen soll Glück bringen. Dem Brunnen bringt sie auf jeden Fall etwas.'],
    ['Reisegast mit Hut', 'Zimmer null im Hotel Nullstelle ist immer belegt. Vielleicht gibt es das Zimmer gar nicht, und niemand traut sich, es zu sagen.'],
    ['Reisegast mit Zeitung', 'In der Zeitung steht: „Burgtorschlüssel bleibt verschwunden.“ Das stand letztes Jahr auch schon drin.'],
    ['Reisegast in Gedanken', 'Wenn du bei einem Auftrag nicht weißt, wohin, schau auf den Pfeil neben dir und auf die Karte. Der Pfeil hat mehr Geduld als ich.'],
  ],
  'reise-1': [['Reisende Person mit Koffer', 'Mein Koffer hat Rollen, ich nicht. Deshalb ist er meistens zuerst da.']],
  'reise-2': [['Wartende Person', 'Der Zug nach Unendlich steht auf keiner Tafel. Trotzdem fragt jeden Tag jemand danach. Heute war ich es.']],
  'reise-3': [['Person mit viel Gepäck', 'Drei Koffer für zwei Tage. Man weiß nie, ob man plötzlich vier Tage bleibt.']],
  'reise-4': [['Person mit Fotoapparat', 'Du bist im Bild. Bleib ruhig, du machst es besser.', 'Das schönste Foto gibt es am Ende der x-Achse, {achsenende}. Da steht ein Schild: Baustelle bis Unendlich.']],
  'kiosk-1': [['Kundschaft am Kiosk', 'Ich lese alle Zeitungen auf einmal. Also die Titelseiten. Durch die Scheibe.']],
  'kiosk-2': [['Stammgast am Kiosk', 'Einen Schlüsselanhänger vom Burgtor habe ich schon. Den Schlüssel dazu verkaufen sie leider nicht.']],
  'taxi-1': [['Taxi eins, in Pause', 'Bahnhof bis Ursprung? Neunzehn nach rechts, zwölf nach unten. Ich habe Pause, aber rechnen kann ich noch.']],
  'taxi-2': [['Taxi zwei, in Pause', 'Unsere Taxis stehen heute still. Nimm eines der freien Fahrräder, da ist mehr frische Luft drin.']],

  // --- Burgberg --------------------------------------------------------------------------------------------------------
  burghof: [
    ['Rüstung ohne Pferd', 'Mein Pferd ist im Stau. Es ist nämlich ein Bus.'],
    ['Festgast mit Klemmbrett', 'Zum Achsentag schlagen wir das Ritterlager auf. Gekämpft wird nur um das letzte Stück Kuchen.'],
    ['Hilfe im Ritterlager', 'Hinter der Burg, bei {verlies}, führt eine Eisentür ins Verlies. Drei Aufgaben sind ins Schloss geritzt.'],
    ['Ausrufer-Kostüm', 'Hört, hört! Ich habe vergessen, was. Aber laut war es!'],
    ['Burggast', 'Herr Winkel steht im Hof, {herr-winkel}. Er hat jede Ecke nachgemessen. Die Burg hat bestanden.'],
    ['Zeltwache', 'Drei Zelte, und in jedem schnarcht jemand. Ich bewache die Ruhe, so gut es geht.'],
    ['Burggast mit Rüstung', 'Unter dem Helm hört man nichts. Sprich ruhig weiter, ich nicke dann.'],
  ],
  'fuehrung-leitung': [[
    'Burgführung',
    'Willkommen in der Burg! Vor hundertundeinem Jahr war der Torschlüssel plötzlich weg. Ein Jahr lang kletterten alle über die Mauer.',
    'Dann ließ die Burgvögtin das Schloss ausbauen. „Eine Burg für alle braucht keinen Schlüssel“, sagte sie. Seitdem steht das Tor offen.',
    'Und wer hatte den Schlüssel? Sie selbst! Sie ließ ihn in den Achsenstein mauern, genau bei null. Deshalb klappert es darin.', 'Verrate es bitte nicht weiter. Sonst macht niemand mehr meine Führung mit.',
  ]],
  'fuehrung-1': [['Gast der Führung', 'Ich mache diese Führung zum dritten Mal. Beim Ende bekomme ich immer Gänsehaut.']],
  'fuehrung-2': [['Kletterfreudiger Gast', 'Ein Jahr lang über die Mauer! Mein Urgroßvater war danach Stadtmeister im Klettern.']],
  'fuehrung-3': [['Zweifelnder Gast', 'Ein Schlüssel im Stein? Ich glaube das erst, wenn ich es klappern höre.']],
  'fuehrung-4': [['Gast in der letzten Reihe', 'Was hat sie gesagt? Ich habe nur „Schlüssel“ und „null“ verstanden.']],
  schmied: [['Schmiede im Burghof', 'Ich habe versucht, den Burgtorschlüssel nachzumachen. Er passt perfekt. Nur ein Schloss hat das Tor nicht mehr.']],
  'feuer-1': [['Person am Lagerfeuer', 'Setz dich, das Feuer reicht für zwei. Die Bratwurst leider nur für einen.']],
  'aussicht-1': [['Person am Münzfernrohr', 'Ich sehe die ganze Stadt als Gitter. Und da unten winkt jemand. Ach nein, das ist Wäsche.', 'Frau Zirkel steht auch hier oben, {frau-zirkel}. Sie sieht in allem ein Dreieck. Auch in mir.']],
  drachen: [['Person mit Drachen', 'Der Drachen steht genau über mir. Wenn die Schnur reißt, ist er unterwegs nach Wurzelburg.']],
  ausflug: [
    ['Ausflugsgast mit Decke', 'Von hier oben sieht man das große Kreuz der zwei Achsen. Klara Lot soll hier oben gesessen und es sich ausgedacht haben.'],
    ['Ausflugsgast mit Käsebrot', 'Die Schafe schauen mein Käsebrot an. Dabei ist es Kuhkäse. Das ist doch peinlich.'],
    ['Ausflugsgast mit Karte', 'Das alte Fernrohr steht weiter unten bei {fernrohr}. An klaren Tagen sieht man angeblich bis nach Zahlenheim.'],
    ['Ausflugsgast mit müden Beinen', 'Hinauf bin ich gelaufen. Hinunter fahre ich mit der Standseilbahn, die Bergstation ist bei {bergstation}. Man lernt dazu.'],
    ['Ausflugsgast mit Gitarre', 'Ich kann drei Akkorde. Der Wind kann einen. Zusammen sind wir eine Band.'],
  ],

  burgschaf: [
    ['Schaf Abszissa', 'Mäh! Das Schaf geht nur nach links oder rechts.'],
    ['Schaf Ordinata', 'Määäh. Dieses Schaf läuft am liebsten bergauf und bergab.'],
    ['Schaf Nulli', 'Mäh. Nulli steht genau in der Mitte der Herde und findet das richtig so.'],
    ['Schaf Zinne', 'Mäh! Das Schaf schaut zur Burg, als würde sie ihm gehören.'],
    ['Schaf Krone', 'Määh. Zwischen den Zähnen hängt ein Stück Drachenschnur.'],
    ['Schaf Schlüsselblume', 'Mäh! Das Schaf kaut. Nein, es ist nicht der Schlüssel. Es ist Klee.'],
  ],

  // --- Stadtpark und Bühne ---------------------------------------------------------------------------------------------
  stadtpark: [
    ['Spaziergang ohne Hund', 'Ich gehe jeden Tag mit dem Hund. Er ist heute zu Hause geblieben, aber Gewohnheit ist Gewohnheit.'],
    ['Spaziergang zu zweit, allein', 'Meine Verabredung sagte: „Treffen wir uns bei minus fünf.“ Minus fünf und was? Jetzt suche ich den ganzen Streifen ab.'],
    ['Joggende Person', 'Kann nicht … reden … noch … drei Runden. Ach was. Pause!'],
    ['Person mit Buch', 'Auf der Freilichtbühne proben sie „Der unbekannte Dritte“. Es geht um einen verschwundenen Schlüssel. Kommt dir das bekannt vor?'],
    ['Person mit Brotresten', 'Der Teich hat vier rechte Winkel. Die Enten drehen trotzdem Kreise. Künstlernaturen.'],
    ['Person auf Wiesensuche', 'Manche Leute hier brauchen einfach nur kurz Hilfe, ganz ohne Rechnen. Jonas zum Beispiel sucht seinen Drachen.'],
  ],
  'ente-1': [['Entenfan', 'Die mit dem dunklen Kopf heißt Quotient. Sie teilt nie.']],
  'ente-2': [['Entenfan mit Fernglas', 'Drei Küken auf einen Streich! Vorgestern waren es noch Eier.']],
  'ente-3': [['Neue im Entenfanclub', 'Ich dachte, wir treffen uns zum Schach. Aber die Enten sind auch nett.']],
  'eis-1': [['Vorne am Eiswagen', 'Drei Kugeln: Traube, Traube und zur Abwechslung Traube. Es ist schließlich Achsentag.']],
  'eis-2': [['Mitte am Eiswagen', 'Die Schlange wird immer kürzer. Mein Hunger wird immer länger.']],
  'eis-3': [['Hinten am Eiswagen', 'Wenn du schon wartest, warte mit mir. Gemeinsam ist es dieselbe Zeit, aber netter.']],
  'spielplatz-1': [['Kind an der Rutsche', 'Ich rutsche erst, wenn du wegschaust. Nein, doch hinschauen!']],
  'spielplatz-2': [['Kind am Klettergerüst', 'Von oben bin ich größer als Papa. Unten ist er wieder dran.']],
  'spielplatz-3': [['Kind am Sandkasten', 'Ich grabe nach dem Burgschlüssel! Bis jetzt: zwei Schaufeln und ein halber Keks.']],
  'theater-1': [['Hauptrolle auf der Bühne', 'Ich spiele die Burgvögtin! Mein erster Satz ist: „Wo ist mein Schlüssel?“ Mein letzter auch. Dazwischen wird gesucht.']],
  'theater-2': [['Erste verdächtige Rolle', 'Ich war es nicht! Das ist mein ganzer Text. Aber ich sage ihn sehr oft.']],
  'theater-3': [['Zweite verdächtige Rolle', 'Ich war es auch nicht! Ein Unterschied von einem Wort, und trotzdem eine ganz andere Rolle.']],
  'theater-4': [['Unbekannte dritte Rolle', 'Wer ich bin, erfährt man erst am Schluss. Mir haben sie es auch noch nicht gesagt.', 'Hinter der Bühne geht es in den Requisitenkeller, {requisiten}. Ohne drei Aufgaben kommt keiner an die falschen Bärte.']],

  // --- Sportplatz ------------------------------------------------------------------------------------------------------
  'fan-1': [['Fan mit Schal', 'Auf der Tafel steht 2 zu 1. Schon die ganze Zeit. Ich glaube, sie klemmt. Pssst, wir führen!']],
  'fan-2': [['Fan ohne Stimme', '(Krächzen.) Das sollte „Tor“ heißen.']],
  'fan-3': [['Fan mit Taktiktafel', 'Frau Scheitel steht am Platz, {frau-scheitel}. Bei jedem hohen Ball ruft sie „Jetzt!“, genau wenn er ganz oben ist.']],
  'fan-4': [['Fan der anderen Mannschaft', 'Ich bin für Hell. Mein Schal ist blau, aber der war im Angebot.']],
  'fan-5': [['Fan mit Bratwurst', 'Zum Achsentag spielen Links gegen Rechts: alle westlich der y-Achse gegen alle östlich davon. Nur das Rathaus streitet noch.']],

  // --- Baggersee und Kieswerk ------------------------------------------------------------------------------------------
  seestrand: [
    ['Badegast am Ufer', 'Auf die Insel bei {insel} kommst du trocken: Von diesem Ufer führt ein Damm hinüber.'],
    ['Badegast mit Handtuch', 'Das Wasser ist herrlich. Sagen alle, die schon drin sind.'],
    ['Badegast mit Schnorchel', 'Ich habe unter Wasser gesucht: kein Schlüssel, aber eine sehr beleidigte Karpfendame.'],
  ],
  suedstrand: [
    ['Badegast mit Buch', 'Hier wurde der Kies für halb Achsenburg geholt. Aus dem Loch wurde der See. Manchmal ist ein Loch das Beste an der Sache.'],
    ['Badegast mit Sonnenhut', 'Ich drehe mich alle zehn Minuten um einen rechten Winkel. So werde ich überall gleich braun.'],
    ['Badegast mit Luftmatratze', 'Aufgepustet habe ich sie schon. Jetzt brauche ich erst einmal selbst Luft.'],
    ['Badegast mit Kühltasche', 'Frau Maß steht am Kieswerk, {frau-mass}. Sie misst Kieshaufen. Die Kieshaufen rutschen dabei leider weiter.'],
    ['Badegast mit Steinen', 'Flache Steine springen am besten. Mein Rekord ist vier. Mein Bruder behauptet, der letzte zähle nicht.'],
    ['Badegast mit Kies im Schuh', 'Sand hat jeder. Wir haben Kies! Den findet man wenigstens wieder.'],
  ],
  'volley-1': [['Volleyball, Seite links', 'Komm später wieder, wir haben Matchball! Seit einer halben Stunde.']],
  'volley-2': [['Volleyball, hinten links', 'Ich rufe immer „Meiner!“. Fangen muss ihn dann jemand anderes.']],
  'volley-3': [['Volleyball, hinten rechts', 'Das Netz ist unsere y-Achse. Wer drüber greift, wechselt das Vorzeichen.']],
  'volley-4': [['Volleyball, Seite rechts', 'Verloren wird hier nicht. Man gewinnt nur manchmal weniger.']],
  'burg-1': [['Kind mit Eimer', 'Das ist die Burg Achsenburg! Mit offenem Tor, wie in echt.']],
  'burg-2': [['Kind mit Schaufel', 'Wir teilen uns die Arbeit: einmal Türme, einmal Graben. Ich baue den Graben. Der Graben ist viel wichtiger, sagt aber keiner.']],
  'strandeis-1': [['Badegast am Eiswagen', 'Kies in den Zehen, Eis in der Hand. Mehr Urlaub geht nicht.']],
  'strandeis-2': [['Tropfender Badegast', 'Mein Eis tropft, ich tropfe. Wir passen gut zusammen.']],
  'kieswerk-1': [['Pause am Bagger', 'Eine Schaufel hin, eine Schaufel her. Der Haufen bleibt gleich groß. Frag mich nicht, wer das geplant hat.']],
  'kieswerk-2': [['Schicht im Kieswerk', 'Das alte Förderband am Förderturm, {foerderturm}, lief früher Tag und Nacht. Geh hinein, Frau Winde erzählt gern davon.']],

  // --- Gitterviertel ---------------------------------------------------------------------------------------------------
  schulhof: [
    ['Kind in der Pause', 'Herr Ziffer steht auf dem Schulhof, {herr-ziffer}. Er zählt, wie oft wir ihn fragen, was er zählt.'],
    ['Kind mit Pausenbrot', 'Unser Referat geht über Klara Lot. Angeblich fehlte ihr nach Achsenburg nur noch der Weg zum Meer. Also ab nach Wurzelburg!'],
    ['Kind mit Plan', 'Ein Stern bringt dich weiter: Dann gibt dir die Lehrkraft schwerere Aufgaben. Und eine Geschichte hat sie auch noch.'],
  ],
  'huepfen-1': [['Kind am Hüpfspiel', 'Man darf nicht auf die Linien treten. In dieser Stadt ist das wirklich schwer.']],
  'huepfen-2': [['Kind auf einem Bein', 'Ich stehe auf einem Bein, bis die Pause vorbei ist. Red mit mir, das lenkt ab!']],
  'pause-tt-1': [['Tischtennis, linke Seite', 'Zehn beide! Wer jetzt trifft, führt. Wer nicht trifft, sagt, die Sonne war schuld.']],
  'pause-tt-2': [['Tischtennis, rechte Seite', 'Die Sonne war schuld!']],
  wasserturm: [
    ['Person am Beet', 'Der Wasserturm steht bei {wasserturm}. Unten klemmt ein Ventilrad. Mit drei gelösten Aufgaben geht die Tür auf, sagt Herr Pegel.'],
    ['Person aus dem Viertel', 'Unsere Straßen heißen nach ihren Zahlen. Der Gitterweg 11 liegt elf rechts vom Achsenstein. Der Postbote weint vor Glück.'],
    ['Person mit Gießkanne', 'Oben auf dem Turm sieht das Viertel aus wie ein Schachbrett. Mein Haus ist ein schwarzes Feld.'],
  ],
  'schach-1': [['Schachspiel, Weiß', 'Turm nach vorne. Oder doch der Springer? Ich ziehe morgen.']],
  'schach-2': [['Schachspiel, Schwarz', 'Er überlegt seit gestern. Ich habe inzwischen einen Pullover gestrickt.']],
  'schach-3': [['Schachspiel, Ratschläge', 'Ich mische mich ja nicht ein. Aber der Springer, der Springer!', 'Auch auf dem Schachbrett hat jedes Feld seine Koordinate. Weiß behauptet, das habe nichts mit Mathe zu tun.']],
  'turm-tt-1': [['Tischtennis am Turm', 'Der Ball ist im Beet. Schon wieder. Das Beet ist unser dritter Mitspieler.']],
  'turm-tt-2': [['Tischtennis mit Rückenwind', 'Mit Wind von hinten bin ich unschlagbar. Leider wechseln wir gleich die Seiten.']],

  // --- Gewerbegebiet ---------------------------------------------------------------------------------------------------
  'fliesen-1': [['Pause am Gabelstapler', 'Eine Palette Rauten, eine Palette Drachen. Letzte Woche bestellte jemand „irgendwas mit Ecken“.']],
  'fliesen-2': [['Kundschaft beim Mosaik', 'Hinter dem Haus, bei {mosaikhof}, liegt der Mosaik-Hof. Am Tor fehlen drei Fliesen, und die kosten dich drei Aufgaben.', 'Frau Raute steht auch hier, {frau-raute}. Sie sagt dir sofort, wie viele Ecken du hast.']],
  'baumarkt-1': [['Kundschaft mit Blumentopf', 'Diese Pflanze braucht wenig Licht, wenig Wasser und keine Gespräche. Wir verstehen uns.']],
  'baumarkt-2': [['Kundschaft mit Setzlingen', 'Frau Kubik steht vor dem Baumarkt, {frau-kubik}. Sie hat mir gezeigt, wie die Pflanzen in den Kofferraum passen. In Gedanken.']],
  'grill-1': [['Vorne am Grill', 'Ich kam wegen einer Schraube. Geblieben bin ich wegen der Bratwurst.']],
  'grill-2': [['Mitte am Grill', 'Eine Schraube habe ich auch vergessen. Man trifft hier lauter Gleichgesinnte.']],
  'grill-3': [['Am Stehtisch beim Grill', 'Zweimal messen, einmal sägen, dreimal essen. So wird das Regal gerade.']],
  'lager-1': [['Lagerarbeit, Halle West', 'Kiste A steht auf B, B auf C. Und was brauche ich? Genau. Immer C.']],
  'lager-2': [['Lagerarbeit mit Liste', 'Jede Palette hat zwei Zahlen: Gang und Fach. Vertauschst du sie, stehst du vor Badeenten.']],
  'lager-3': [['Lagerarbeit, Halle Ost', 'Heute gehen zehntausend Programmhefte raus, frisch aus der Druckerei. Der Schulleiter bekommt keine Luft mehr.']],
  'lager-4': [['Lagerarbeit in Pause', 'Herr Binom steht bei der Druckerei, {herr-binom}. Er sagt zu allem zwei Dinge. Deshalb dauert die Pause doppelt so lang.']],
};

/** Was man im jeweiligen Viertel erzählt. */
const VIERTEL: Readonly<Record<string, readonly string[]>> = {
  'viertel-altstadt': [
    'Du bist in der Altstadt. Von hier aus wird alles gezählt: rechts und oben plus, links und unten minus.',
    'Der Stein in der Mitte heißt Achsenstein. Leg mal dein Ohr daran. Ich sage nichts weiter.',
    'Heute ist Achsentag, da ist die ganze Stadt auf den Beinen. Meine tun schon weh.',
    'Die Zirkelgasse ist gerade, die Linealgasse auch. Bei der Namensvergabe war wohl schon Feierabend.',
    'Ich wohne vier links und zwei oben. Meine Schwiegermutter vier rechts und zwei unten. Weiter weg war nichts frei.',
    'Viele Häuser hier stehen offen. Geh hinein und frag, ob jemand Hilfe braucht. Oft gibt es dafür XP.',
    'Frau Null im Rathaus unterschreibt mit einem Kreis. Fälschen kann das jeder, aber keiner traut sich.',
  ],
  'viertel-bahnhofsviertel': [
    'Hier im Bahnhofsviertel sind die Hausnummern links negativ und oben positiv. Man gewöhnt sich daran.',
    'Am Bahnübergang gilt: Schranke unten heißt warten. Der Zug hat immer Vorfahrt, auch wenn er zu spät ist.',
    'Am Güterbahnhof steht Herr Pfeil, {herr-pfeil}. Frag ihn nach dem Weg, und du bekommst zwei Zahlen und eine Richtung.',
    'Das Hotel Nullstelle hat null Sterne. Aus Prinzip, sagt der Portier. Die Betten sind weich.',
    'Der Brunnen am Bahnhof glitzert. Lauter Wünsche in kleiner Münze.',
  ],
  'viertel-burgberg': [
    'Autos dürfen hier nicht hinauf. Deshalb hört man die Schafe so gut.',
    'Zwischen den Bäumen steht eine Hütte mit einem Fernrohr, {fernrohr}. Frau Linse lässt dich hindurchschauen.',
    'Das Burgtor steht offen, Tag und Nacht. Warum, erzählt dir die Führung im Hof.',
    'Bei der Standseilbahn zieht der eine Wagen den anderen hoch. Schwer ist es nur für die Fahrgäste mit Kuchen.',
  ],
  'viertel-weinberge': [
    'Hinauf geht es in Kurven, hinunter auch. Herr Gerade leidet jedes Mal.',
    'Heute ist Traubenfest am Winzerhof. Es gibt Saft, Bänke und sehr lange Familiengeschichten.',
    'Die Alte Weinpresse ist eine der ältesten Maschinen der Stadt. Von 1720! Damals gab es noch nicht einmal Pausenbrot in Dosen.',
    'Siehst du die Vogelscheuche? Die Vögel haben sich längst mit ihr angefreundet.',
  ],
  'viertel-jahrmarkt': [
    'Mein Tipp für den Jahrmarkt: zuerst fahren, dann essen. Den Fehler macht man nur einmal.',
    'Drei Messehallen und jede hat ihre eigene Chefin oder ihren eigenen Chef. Alle drei suchen Helfer.',
    'Auf dem Jahrmarkt kommt der Zufall bei Frau Zufall zu Wort. Du findest sie an der Losbude.',
    'Das Riesenrad war früher kleiner. Oder ich war größer. Nein, das kann nicht sein.',
  ],
  'viertel-gitterviertel': [
    'Hier kreuzt sich alles im rechten Winkel. Wer sich verläuft, macht das mit Absicht.',
    'Mitten auf der Gitterkreuzung, {gitterkreuzung}, stand früher eine einzelne Kuh. Heute steht dort der Verkehr. Die Kuh war leiser.',
    'Die Druckerei hat heute Sonderschicht. Jemand hat eine Hochzahl falsch gelesen.',
    'Meine Nachbarin wohnt genau drei Einheiten über mir. Beim Klopfen an die Decke hilft das leider nichts.',
    'Am Wasserturm wird Schach mit großen Figuren gespielt. Ein Spiel dauert ungefähr einen Sommer.',
  ],
  'viertel-baggersee': [
    'Links baden, rechts baggern. So einfach ist die Gegend hier.',
    'In der Gärtnerei hilft Frau Kehrwert, {frau-kehrwert}. Jeder Samen bekommt bei ihr genau eine Pflanze zugeteilt.',
    'Auf der Insel im See wohnen Enten. Sie nehmen Besuch an, aber keine Übernachtungen.',
    'Der Förderturm sieht verlassen aus. Drinnen läuft aber noch ein Band, und zwar immer gleich schnell.',
  ],
  'viertel-stadtpark': [
    'Im Park wird geprobt, am Sportplatz gejubelt und im Parkcafé gerechnet. Ich gehe einfach im Kreis.',
    'Das Theaterstück spielt vor hundert Jahren. Die Kostüme sind echt, die Bärte nicht.',
    'Die Schläge der Rathausuhr hört man bis hierher. Dann weiß man, dass man schon wieder zu spät ist.',
    'Die Enten im Teich kennen mich. Ich kenne sie nicht. Das ist mir ein bisschen unangenehm.',
  ],
  'viertel-gewerbegebiet': [
    'Hier wird gearbeitet! Also dort drüben. Ich habe gerade Pause.',
    'Links Fliesen, rechts Bretter. Mehr braucht ein Haus nicht. Gut, vielleicht noch ein Dach.',
    'Der Fliesenhandel hat einen Hof, den kaum jemand kennt. Hintenherum, mehr sage ich nicht.',
    'Vor dem Baumarkt stehen Fahrzeuge zum Einsteigen. Ein Cabrio ist auch dabei. Aber nicht für Bretter!',
  ],
};

/** Spielerinnen und Spieler auf dem Sportplatz. */
const FUSSBALL: readonly string[] = [
  'Heute spielt Links gegen Rechts, wie jedes Jahr am Achsentag. Danach essen alle zusammen.',
  'Unsere Taktik? Der Ball soll zum Tor. Der Ball weiß das nur noch nicht.',
  'Frau Scheitel hat uns gezeigt, wo ein hoher Ball seinen höchsten Punkt hat. Getroffen haben wir trotzdem den Zaun.',
  'Die Spielstandtafel klemmt seit drei Jahren. Für uns steht es immer 2 zu 1.',
  'Unser Trainer sagt: „Dreiecke bilden!“ Seitdem suchen wir die dritte Ecke.',
  'Schieß ihn ruhig her! Wir verlieren sowieso alle zehn Minuten einen Ball.',
];


/** Fußgängerinnen und Fußgänger: eigene Sätze; Hinweise und Viertel kommen dazwischen von selbst. */
const FUSSGAENGER: readonly Zeile[] = [
  ['Jemand mit Stadtplan', 'Zwei Zahlen, und du findest hier jedes Haus. Erst rechts oder links, dann hoch oder runter.', 'Ich habe die Zahlen einmal vertauscht. Es wurde ein sehr langer Spaziergang.'],
  ['Jemand mit gelbem Schal', 'Siehst du einen gelben Pfeil über jemandem? Dann hast du eine Lehrkraft gefunden.', 'Mein Schal ist auch gelb. Mich hat trotzdem noch niemand nach Bruchtermen gefragt.'],
  ['Jemand mit Einkaufskorb', 'Ein gelbes Ausrufezeichen heißt: Hier braucht jemand Hilfe. Das bringt dir XP.', 'Ich hätte auch gern ein Ausrufezeichen. Mein Korb ist nämlich schwer.'],
  ['Jemand mit Thermoskanne', 'Warmer Traubensaft mit Zimt. Zum Achsentag darf es etwas Besonderes sein.', 'Kalt schmeckt er auch. Dann heißt er aber nur noch Traubensaft.'],
  ['Jemand mit Notizblock', 'Zwei von drei, vier von fünf oder acht von zehn Aufgaben geschafft: Dafür gibt es einen Stern.', 'Hinweise darfst du ruhig nehmen. Nur mit der Musterlösung zählt die Aufgabe nicht für den Stern.'],
  ['Jemand ohne Schirm', 'Es wird heute nicht regnen. Das sage ich so lange, bis es stimmt.', 'Mein Schirm wartet zu Hause. Er wäre lieber mitgekommen.'],
  ['Jemand mit Trompetenkoffer', 'Heute Abend spiele ich im Hotel, ganz leise. Zimmer null hat sich beschwert, dabei wohnt dort angeblich niemand.', 'In dem Koffer ist übrigens mein Pausenbrot. Die Trompete liegt im Hotel.'],
  ['Jemand mit staubigen Schuhen', 'Klara Lot soll jeden Weg hier abgelaufen sein, immer mit ihrer Schnur. Ich schaffe nicht einmal die y-Achse.', 'Meine Oma sagt, die Schnur sei rot gewesen. Mein Opa sagt blau. Seitdem reden sie über andere Dinge.'],
  ['Jemand beim Telefonieren', 'Ja, ich bin gleich da! Ich stehe quasi vor der Tür! (Pssst. Ich stehe nicht vor der Tür.)', 'Wo ich bin? Bei minus irgendwas. Bis gleich!'],
  ['Jemand mit vielen Schlüsseln', 'Zwanzig Schlüssel, und keiner passt am Burgtor. Dabei ist das Tor offen. Es geht mir ums Prinzip.', 'Ich habe einundzwanzig Türen. Die letzte steht zum Glück offen, wie das Burgtor.'],
  ['Jemand mit Wanderstock', 'Zu Fuß siehst du mehr, mit dem Fahrzeug bist du schneller. Geparkte Fahrzeuge darf hier jeder benutzen.', 'Aussteigen geht nur im Stand. Das habe ich mir nicht ausgesucht, das ist so.'],
  ['Jemand mit Kopfhörern', 'Was? Ach so, hallo! Ich höre gerade „Von null aufwärts“. Die Straßenmusik spielt es besser.', 'Der Refrain geht mir nicht mehr aus dem Kopf. Er besteht aus einem Ton.'],
  ['Jemand mit Backblech', 'Herr Laib hat sich bei den Brezen verrechnet. Jetzt gibt es an jeder Ecke eine übrige.', 'Falls du eine Breze siehst, die niemandem gehört: Doch, mir.'],
  ['Jemand mit Abenteuerlust', 'Neue Orte bringen XP, auch die kleinen. Es lohnt sich, um jede Ecke zu schauen.', 'In dieser Stadt gibt es besonders viele Ecken. Ich komme kaum hinterher.'],
  ['Jemand mit Dienstausweis', 'Ich prüfe die Hausnummern. Heute hing eine falsch herum. Aus der 6 wurde eine 9, und die Post war empört.', 'Ein vergessenes Minus ist noch schlimmer. Dann steht das Haus plötzlich auf der anderen Seite der Stadt.'],
  ['Jemand auf Schnäppchenjagd', 'Im Kaufhaus muss alles raus. Ich bin auch schon rausgegangen.', 'Drei Paar Socken zum Preis von drei Paar Socken! Da habe ich sofort zugegriffen.'],
  ['Jemand mit Fernweh', 'Am Ende der x-Achse steht: Baustelle bis Unendlich. Ich bringe den Leuten dort manchmal Kuchen.', 'Sie kommen gut voran, sagen sie. Es sei nur noch ein bisschen.'],
  ['Jemand mit gutem Rat', 'Lies erst die ganze Frage und dann die Antworten. Das hat mir viel Ärger erspart, auch beim Einkaufen.', 'Bei Auswahlaufgaben zählt für den Stern die erste Antwort. Also ruhig Zeit lassen, es drängt dich niemand.'],
  ['Jemand mit Laufschuhen', 'Einmal um die Ringstraße! Danach brauche ich eine Bank. Nicht die von Herrn Zins, eine zum Sitzen.', 'Gestern hat mich ein Traktor überholt. Er hat freundlich gegrüßt.'],
  ['Jemand mit Blumenstrauß', 'Der Strauß ist für die Führung auf der Burg. Die Geschichte vom Schlüssel erzählt sie so schön.', 'Ich kenne das Ende. Aber ich verrate es nicht, sonst brauche ich noch einen Strauß.'],
  ['Jemand mit Sammelalbum', 'Alle Lehrkräfte, Sterne, Spezialmissionen und besonderen Orte: Dafür gibt es das Meisterabzeichen von Achsenburg.', 'Mir fehlt noch fast alles. Aber das Album ist schon sehr schön.'],
  ['Jemand mit Regenjacke', 'Meine Nachbarin sagt Sonne, mein Knie sagt Regen. Ich ziehe die Jacke nur halb an.', 'Bisher führt meine Nachbarin. Das Knie ist beleidigt.'],
  ['Jemand mit leerer Leine', 'Mein Hund und Traubi aus dem Weinberg sind beste Freunde. Jetzt will er auch nur noch Trauben.', 'Er wartet daheim auf mich. Ich bringe ihm eine Traube mit. Eine!'],
  ['Jemand vom Stadtfest', 'Heute ist Achsentag! Jahrmarkt im Westen, Traubenfest im Nordosten, Theater im Süden. Und ich habe Dienst.', 'Um null Uhr ist Schluss. Um was denn auch sonst, in dieser Stadt.'],
  ['Jemand mit Speicherstift', 'Vergiss nicht, im Menü den Spielstand zu sichern. Mit dem Code machst du später genau dort weiter.', 'Ich habe meinen Code auf einen Zettel geschrieben. Jetzt sichere ich den Zettel.'],
  ['Jemand beim Zählen', 'Vierzehn, fünfzehn, sechzehn. So viele Lehrkräfte sind in der Stadt! Ich dachte erst, es sei ein Ausflug.', 'Einige kennst du bestimmt schon aus Zahlenheim oder Termstadt. Sie kommen ganz schön herum.'],
  ['Jemand mit Kuchenform', 'Frau Bruchmann hat meinen Kuchen gelobt. Er war in acht gleiche Teile geschnitten. Geschmeckt hat er ihr auch.', 'Beim nächsten Mal schneide ich zwölf. Man muss sich steigern.'],
  ['Jemand auf Wohnungssuche', 'Ich suche eine Wohnung mit positiven Koordinaten. Die negativen sind genauso schön, sagt der Makler. Und günstiger.', 'Heute sehe ich mir eine an, die genau auf der Achse liegt. Angeblich etwas laut.'],
  ['Jemand mit Theaterkarte', 'Heute Abend spielen sie „Der unbekannte Dritte“. Ich tippe auf den Gärtner. Es ist immer der Gärtner.', 'Es kommt gar kein Gärtner vor? Dann ist er besonders verdächtig.'],
  ['Jemand mit kaltem Kaffee', 'Der war heiß, als ich losgegangen bin. Dann habe ich an jeder Ecke jemanden getroffen.', 'Jetzt dich auch noch. Aber es freut mich, wirklich.'],
  ['Jemand mit Geduld', 'Eine Eingabe daneben? Kein Drama. Schau sie dir noch einmal an, Minuspunkte gibt es hier nicht.', 'Wer ohne Hinweis gleich beim ersten Versuch richtig liegt, bekommt extra XP. Aber sicher ist schöner als schnell.'],
  ['Jemand mit Umzugskarton', 'Wir ziehen um, genau eine Einheit nach rechts. Den Karton trage ich trotzdem schon zum achten Mal.', 'Vielleicht hätten wir einfach die Hausnummer umhängen sollen.'],
  ['Jemand mit Lupe', 'Am Achsenstein ist eine geflickte Stelle. Da hat jemand nachträglich gemauert, das sieht man.', 'Fragt man im Rathaus, lächelt Frau Null nur. Sie weiß etwas.'],
  ['Jemand mit Schulranzen', 'Beim ersten Stern hat die Lehrkraft eine Spezialmission für dich. Mit richtiger Geschichte!', 'Nach Stufe eins kommt Stufe zwei, dann Stufe drei. Die Sterne muss man sich einzeln holen.'],
  ['Jemand mit Kinderwagen', 'Der Kleine schläft nur, wenn es geradeaus geht. Zum Glück haben wir zwei sehr lange Straßen.', 'An der Baustelle bis Unendlich wacht er immer auf. Dann drehen wir um.'],
  ['Jemand mit Sonnenbrille', 'Ich bin unerkannt unterwegs. Ach, du kennst mich gar nicht? Dann funktioniert es ja.', 'Bitte verrate niemandem, dass du mich getroffen hast. Wen auch immer.'],
  ['Jemand mit Malkasten', 'Ich male jedes Jahr zum Achsentag den Achsenstein. Dieses Jahr zum ersten Mal von hinten.', 'Er sieht von hinten genauso aus. Aber ich habe mehr Schatten gemalt.'],
  ['Jemand mit Postkarte', 'Ich schreibe nach Wurzelburg: „Hier ist alles gerade.“ Die Antwort lautet jedes Mal: „Hier ist alles Wald.“', 'Klara Lot wollte dort das Ende ihrer Schnur festbinden. So erzählt man es sich am Bahnhof.'],
  ['Jemand mit Ohrwurm', '„Vögtin, Vögtin, wo ist er bloß …“ Entschuldige. Die Straßenmusik ist schuld.', 'Der Schlüssel, nicht der Ohrwurm. Den Ohrwurm habe ich ja.'],
  ['Jemand mit Türklinke', 'Bei vielen Häusern gehst du einfach gegen die Tür, und schon bist du drin. Anklopfen ist trotzdem höflich.', 'Diese Klinke habe ich seit gestern in der Hand. Irgendwo fehlt sie jetzt.'],
  ['Jemand mit Rangliste', 'Vom Neuling bis zur Legende, alles mit XP. Ich bin seit Jahren Neuling und sehr zufrieden damit.', 'Neulinge dürfen alles fragen. Legenden müssen immer alles wissen.'],
  ['Jemand auf dem Heimweg', 'Ich gehe heim. Das sage ich seit drei Stunden, aber heute ist überall etwas los.', 'Noch einmal kurz zum Jahrmarkt. Dann aber wirklich.'],
];

/** Hinweis je Lehrkraft, solange sie noch nicht gefunden ist. */
const LEHRKRAEFTE: Readonly<Record<string, string>> = {
  'herr-ziffer': 'Auf dem Schulhof am Schulzentrum zählt jemand laut Hochzahlen. Das muss Herr Ziffer sein, etwa bei {herr-ziffer}.',
  'frau-bruchmann': 'Vor dem Café „Zum Steigungsdreieck“ teilt jemand Torten mit dem Lineal. Such Frau Bruchmann bei {frau-bruchmann}.',
  'herr-komma': 'Am Kaufhaus steht Herr Komma und prüft jedes Preisschild. Du findest ihn bei {herr-komma}.',
  'frau-mass': 'Im Kieswerk schimpft jemand mit einem Kieshaufen. Das ist Frau Maß, sie steht bei {frau-mass}.',
  'herr-winkel': 'Wer im Burghof so kerzengerade steht, kann nur Herr Winkel sein. Schau bei {herr-winkel} nach.',
  'frau-kubik': 'Vor dem Baumarkt stapelt jemand Kisten nur mit den Augen. Frau Kubik, ganz sicher, bei {frau-kubik}.',
  'herr-unbekannt': 'Vor dem Rathaus steht jemand und sagt nicht, wer er ist. Frag nach Herrn Unbekannt bei {herr-unbekannt}.',
  'frau-zufall': 'An der Losbude auf dem Jahrmarkt klappern Würfel. Frau Zufall steht bei {frau-zufall}, vermutlich.',
  'frau-zirkel': 'Oben am Aussichtspunkt zeichnet Frau Zirkel die halbe Stadt in ihr Heft. Geh zu {frau-zirkel}.',
  'herr-pfeil': 'Am Güterbahnhof zeigt jemand immer mit dem ganzen Arm. Herr Pfeil steht bei {herr-pfeil}.',
  'herr-zins': 'Vor der Bank im Bahnhofsviertel hört man jemanden Prozente murmeln: Herr Zins, bei {herr-zins}.',
  'frau-kehrwert': 'Bei der Gärtnerei sortiert Frau Kehrwert Samen, jedem genau eine Pflanze. Sie steht bei {frau-kehrwert}.',
  'herr-gerade': 'In den Weinbergen läuft jemand quer durch die Kurven. Das ist Herr Gerade, such ihn bei {herr-gerade}.',
  'herr-binom': 'An der Druckerei sagt jemand alles doppelt und zweifach. Herr Binom steht bei {herr-binom}.',
  'frau-scheitel': 'Am Sportplatz schaut Frau Scheitel jedem hohen Ball nach. Du triffst sie bei {frau-scheitel}.',
  'frau-raute': 'Vor dem Fliesenhandel zählt Frau Raute Ecken. Geh zu {frau-raute}, und halte deine Ellbogen bereit.',
};

/** Hinweis je besonderem Ort oder Entdeckungsort, solange er noch nicht entdeckt ist. */
const ORTE: Readonly<Record<string, string>> = {
  achsenstein: 'Den Achsenstein mitten auf dem Ursprungsplatz solltest du einmal von Süden ansehen. Dort ist genau null.',
  bergstation: 'Fahr mit der Standseilbahn bis zur Bergstation, {bergstation}. Einsteigen kannst du vor der Talstation.',
  insel: 'Auf die Insel im Baggersee führt ein schmaler Damm vom Ostufer. Sie liegt bei {insel}.',
  foerderturm: 'Der Förderturm im Kieswerk quietscht bis hierher. Er steht bei {foerderturm}.',
  weinpresse: 'Unterhalb der Weinberge steht die Alte Weinpresse, bei {weinpresse}. Sie ist älter als jede Hausnummer.',
  spiegelkabinett: 'Vor dem Spiegelkabinett auf dem Jahrmarkt, {spiegelkabinett}, grüßen die Leute sich gern selbst.',
  verlies: 'Hinter der Burg, auf der Nordseite, gibt es eine Eisentür zum Burgverlies. Such bei {verlies}.',
  weinkeller: 'Am Weinkeller neben dem Winzerhof hängen drei Aufgaben an der Tür. Er liegt bei {weinkeller}.',
  wasserturm: 'Der Wasserturm im Gitterviertel lässt nur Leute herein, die drei Aufgaben schaffen. Geh zu {wasserturm}.',
  uhrwerk: 'Geh einmal ganz um das Rathaus herum. Auf der Rückseite, bei {uhrwerk}, geht es zum Uhrwerk.',
  mosaikhof: 'Der Fliesenhandel hat einen versteckten Mosaik-Hof. Die Tür ist auf der Nordseite, bei {mosaikhof}.',
  requisiten: 'Hinter der Bühne im Stadtpark führt eine Tür in den Requisitenkeller, bei {requisiten}.',
  bahnhofsbrunnen: 'Auf dem Bahnhofplatz steht ein Brunnen voller Münzen. Schau ihn dir von Süden an, bei {bahnhofsbrunnen}.',
  fernrohr: 'Am Westhang des Burgbergs steht ein Fernrohr in einer Hütte. Du findest es bei {fernrohr}.',
  burgtor: 'Geh durch das Burgtor, bei {burgtor}. Es steht offen, und das hat eine Geschichte.',
  terrasse: 'Steig in den Weinbergen bis zur obersten Terrasse, {terrasse}. Die Trauben dort sind die süßesten.',
  karussell: 'Das Karussell auf dem Jahrmarkt dreht sich bei {karussell}. Schau einmal nur auf die Mitte.',
  parkteich: 'Am Teich im Stadtpark, {parkteich}, wohnen Enten mit sehr eigenen Ansichten.',
  freilichtbuehne: 'Von der letzten Reihe der Freilichtbühne, {freilichtbuehne}, sieht man die Probe am besten.',
  seestrand: 'Der Strand am Baggersee ist aus Kies. Die beste Stelle ist bei {seestrand}, gleich am Damm.',
  gitterkreuzung: 'Stell dich an die Kreuzung im Gitterviertel, {gitterkreuzung}. In alle vier Richtungen sieht es gleich aus.',
  achsenende: 'Geh die x-Achse nach Osten, am Gitterviertel vorbei, bis sie bei {achsenende} aufhört. Da steht etwas von Unendlich.',
};

/** Folgesätze der Lehrkräfte (`achsenburg-<kennung>`). */
const WEITERE_LEHRKRAEFTE: Readonly<Record<string, readonly string[]>> = {
  'herr-ziffer': ['Zehn hoch vier Programmhefte habe ich bestellt. Seitdem grüßt mich die Druckerei nur noch sehr vorsichtig.', 'Herr Binom sagt alles zweimal. Ich zähle mit. Er ist mein zuverlässigster Kollege.'],
  'frau-bruchmann': ['Bürgermeisterin Frau Null hat hier einen Stammtisch. Im Nenner hätte ich sie trotzdem nicht gern.', 'Frau Kubik wollte ein Stück Torte vom Rand, von der Mitte und von innen. Das nennt sie Körperkunde.'],
  'herr-komma': ['Frau Zufall hat mir ein Los geschenkt. Der Preis war gut, der Gewinn war ein Radiergummi.', 'Neun von zehn Kunden sind zufrieden. Der zehnte ist der Bruder der Verkäuferin.'],
  'frau-mass': ['Drei Meter hoch, sagte ich. Dann kam der Bagger. Jetzt sind es zwei Meter und viel Verdruss.', 'Klara Lot hat eine ganze Stadt mit einer Schnur vermessen. Diese Frau hatte bestimmt keinen Kies.'],
  'herr-winkel': ['Frau Zirkel sitzt oben am Aussichtspunkt. Wir winken uns zu, sie im Bogen, ich im rechten Winkel.', 'Man hat mir hier ein Holzdreieck geliefert, das in eine Handtasche passt. Reden wir nicht darüber.'],
  'frau-kubik': ['Frau Raute ist gleich nebenan. Sie sieht Flächen, ich sehe Räume. Zusammen könnten wir ein Haus bauen.', 'Der Pappdrache im Theater hat jetzt eine Kiste nach Maß. Er schläft darin sehr tief.'],
  'herr-unbekannt': ['Die Bürgermeisterin heißt Null, und ich heiße Unbekannt. Unsere Besprechungen sind kurz.', 'Wenn dich jemand fragt: Du hast mich nicht gesehen. Oder du hast x gesehen. Das genügt.'],
  'frau-zufall': ['Ich treffe dich in jeder Stadt. Dreimal ist Zufall, viermal ist ein Ausflugsplan.', 'Losverkäuferin Frau Niete ist die ehrlichste Person, die ich kenne. Sie warnt sogar vor sich selbst.'],
  'frau-zirkel': ['Herr Winkel sagt, mein Rahmen sei schief. Er hatte recht. Es fehlte eine Seite, nicht das Talent.', 'Klara Lot soll genau hier die zwei großen Straßen gezeichnet haben. Ein Kreis hätte mir besser gefallen.'],
  'herr-pfeil': ['Ein Waggon Trauben stand einmal bei fünf und drei statt bei drei und fünf. Die Reihenfolge ist alles!', 'Herr Gerade und ich gehen manchmal spazieren. Er wählt die Steigung, ich die Richtung.'],
  'herr-zins': ['In Zimmer null des Hotels liegt angeblich mein Erspartes. Es hat sich seither nicht verändert.', 'Herr Komma und ich teilen uns das Mittagessen. Er berechnet den Rabatt, ich den Nachschlag.'],
  'frau-kehrwert': ['Gärtner Herr Setzling pflanzt nach Gefühl. Ich pflanze nach Tabelle. Seine Gurken sind leider größer.', 'Im Hotel hatte ein Gast zwei Zimmer. Zwei! Ich konnte die ganze Nacht nicht schlafen.'],
  'herr-gerade': ['Diese Serpentinen! Wer hat sie erfunden? Jemand mit sehr viel Zeit und einem müden Esel.', 'Bei der Lese stand ein Pfosten schief. Winzerin Frau Rebe sagt, nur ich hätte es gesehen. Eben!'],
  'herr-binom': ['Druckerin Frau Raster und ich, Farbe und Papier, wir verstehen uns blendend und prächtig.', 'Neulich fehlten Fliesen, zwölf Stück und keine weniger. Man vergisst so leicht die Mitte.'],
  'frau-scheitel': ['Der tiefste Punkt der Stadt ist der Grund vom Baggersee. Ich war dort. Es ist nass.', 'Das Riesenrad mag ich nur an einer Stelle. Du ahnst, welche.'],
  'frau-raute': ['Händler Herr Fuge liefert genau, was man bestellt. Darum bestelle ich jetzt sehr, sehr genau.', 'Ein Quadrat ist auch nur eine Raute, die gerade steht. Sag das bitte nicht Herrn Winkel.'],
};

/** Folgesätze der Personen in Gebäuden (`npc-ab-<kennung>`), zuerst die Hauptperson, dann der Gast. */
const WEITERE_GEBAEUDE: Readonly<Record<string, readonly [person: string, gast: string]>> = {
  rathaus: ['Der Achsenstein klappert? Das muss der Wind sein. Oder das Alter. Nächste Frage, bitte!', 'Frau Null weiß, was im Achsenstein ist. Sie verrät es aber nicht einmal dem Stadtrat.'],
  kaufhaus: ['Die Umfrage zur Zufriedenheit läuft wieder. Diesmal frage ich mehr als zehn Leute, versprochen.', 'Die Socken gibt es auch mit Kreisen. Die hat Frau Zirkel alle schon gekauft.'],
  cafe: ['Zum Achsentag kommt Frau Null mit acht Gästen. Die Torte ist schon eingeteilt, Frau Bruchmann war sehr streng.', 'Nach dem dritten Stück wird die Steigung zur Theke deutlich steiler.'],
  baeckerei: ['Zum Achsentag backe ich Brezen mit Kreuz in der Mitte. Eine Achse für Salz, eine für Butter.', 'Bei der einen Breze ist links mehr Salz. Die nehme ich.'],
  kirche: ['Der Kellermeister hat heute Geburtstag. Sein Alter sagt er nur als Rätsel, ich habe mich schon einmal verrechnet.', 'Auf der Burg soll es eine Führung geben, die zu dem Eintrag passt. Ich gehe nachher hinauf.'],
  bibliothek: ['Das Tagebuch der Burgvögtin steht bei Regal null. Es ist seit Wochen ausgeliehen, und zwar an diesen Tisch.', 'Die letzte Seite fehlt. Jemand hat stattdessen einen Apfelkern hineingelegt.'],
  apotheke: ['Heute gehen vor allem Pflaster für Hüpfspiele und Tee für heisere Fußballfans.', 'Sie sagt, gegen Rechenfehler hilft Üben. Gibt es das auch als Saft?'],
  buchladen: ['Das Textbuch zum „Unbekannten Dritten“ ist ausverkauft. Die letzte Seite wollte jeder zuerst lesen.', 'Es war übrigens nicht der Gärtner. Ups.'],
  bahnhof: ['Zum Achsentag hält der Zug mit besonders viel Gefühl. Die Schranke kennt trotzdem keine Gnade.', 'Man hat mir geraten, zu Fuß bis Unendlich zu gehen. Die Baustelle sei aber noch nicht fertig.'],
  gueterbahnhof: ['Herr Pfeil steht den ganzen Tag draußen und zeigt. Die Lokführerin fährt inzwischen einfach hinterher.', 'Heute geht eine Ladung Traubensaft nach Wurzelburg. Gegen Kirmesdurst.'],
  sparkasse: ['Herr Zins war mein erster Kunde. Er wollte kein Konto, er wollte über Konten reden.', 'Vierzehn Wochen noch! Bis dahin nehme ich die Räder, die in der Stadt stehen.'],
  hotel: ['Zimmer null? Dort übt jemand Trompete. Mehr darf ich nicht sagen, das Haus ist sehr diskret.', 'Beim Frühstück fehlte eine Breze. Dafür lag ein Notenblatt auf dem Tisch.'],
  'burg-palas': ['Auf der alten Zeichnung hat das Tor noch ein Schloss. Heute ist dort nur ein Loch, in dem ein Spatz wohnt.', 'Die Burgvögtin lächelt auf dem Bild. So schaut nur jemand, der etwas versteckt hat.'],
  'burg-palas-unten': ['Am Ende der Strichliste steht: „Ab hier zähle ich nicht mehr, das Essen ist gut.“', 'Aufgaben statt Schlüssel, das war klug. Einen Schlüssel kann man verlieren, das Rechnen nur vergessen.'],
  talstation: ['Zum Achsentag fahren alle zur Burg hinauf. Hinunter wollen sie erst, wenn die Geschichte vom Schlüssel aus ist.', 'Ich fahre jetzt zum vierten Mal. Die Aussicht wird einfach nicht schlechter.'],
  fernrohr: ['Nachts richte ich das Rohr auf die Sterne. Am Tag schaue ich, ob in Zahlenheim schon das Stadtfest aufgebaut wird.', 'Meine Mama steht im Garten und winkt. Ich glaube, ich soll heimkommen.'],
  winzerhof: ['Herr Gerade nennt meine Reihe krumm. Ich nenne sie lebhaft. Der Saft schmeckt aus beiden gleich.', 'Traubi hat heute schon einen halben Korb geschafft. Im Bauch, nicht auf dem Rücken.'],
  weinkeller: ['Ja, ich habe heute Geburtstag. Nein, ich sage nicht, wie alt ich werde. Aber es gibt ein Rätsel dazu.', 'Mrrr. (Die Katze legt eine Pfote auf das Fass. Es gehört jetzt ihr.)'],
  kelter: ['Die Kurbel hat drei Griffe, für jeden der drei Männer einen. Der vierte Mann hat gesungen.', 'Über das Klettern hat er mehr erzählt als über die Arbeit. Ein Jahr lang, jeden Sonntag.'],
  losbude: ['Frau Zufall hat mich gebeten, die Lose gut zu mischen. Seitdem mischt sie selbst.', 'Mit dem Radiergummi habe ich meine Losnummer wegradiert. Vielleicht gilt sie dann noch einmal.'],
  spiegelkabinett: ['Heute habe ich vierzig Gäste hineingelassen und achtzig hinausgehen sehen. Spiegelbilder zahlen keinen Eintritt.', 'Da vorne ist der Ausgang! Nein. Das war wieder ich.'],
  schiessbude: ['Der Riesenteddy sitzt noch da. Er schaut mich an, wenn ich falsch zähle.', 'Ich werfe nächstes Mal mit links. Dann habe ich wenigstens eine Ausrede.'],
  zuckerwatte: ['Rosa ist heute aus, sagt die Wolke. Also gibt es Weiß mit guter Laune.', 'Jetzt klebt auch mein Ohr!'],
  'messe-1': ['Klara Lots Messschnur hätte ich gern ausgestellt. Aber die liegt vermutlich irgendwo in Wurzelburg.', 'Ein Kunde wollte einen eckigen Zirkel. Ich habe ihn an die Druckerei verwiesen.'],
  'messe-2': ['Wenn eine Lampe ausfällt, merkt es keiner. Wenn alle ausfallen, merkt es jeder. Ich mag den Mittelweg.', 'Als es piepte, kam sofort jemand aus dem Rathaus und hat mir einen Kugelschreiber geschenkt. Meinen zwölften.'],
  'messe-3': ['Wer zweimal kommt, steht zweimal im Diagramm. Wer beim Imbiss bleibt, fehlt. Statistik ist Charaktersache.', 'Jetzt war ich dreimal draußen. Die Balken werden immer schöner.'],
  schulzentrum: ['Herr Ziffer hat alle Parkettstäbe gezählt. Danach hat er sie noch einmal gezählt, zur Freude.', 'Heute führen wir gegen die Parallelklasse. Zum Glück spielt Herr Pfeil nicht bei ihnen mit.'],
  druckerei: ['Zehntausend Programmhefte! Die Maschine glüht, und Herr Binom bringt Kaffee und Kuchen.', 'Frau Raster sagt, falsch herum gedruckt heißt jetzt Kunst. Ich habe schon drei verkauft.'],
  wasserturm: ['Früher musste man den Schlüssel im Rathaus holen. Die drei Aufgaben sind viel zuverlässiger.', 'Von oben erkennt man die zwei großen Achsen. Und meinen Balkon. Dort trocknet noch die Wäsche.'],
  kieswerk: ['Frau Maß möchte, dass die Haufen stillhalten. Ich habe es ihnen gesagt.', 'Nach der Dusche war der Laster plötzlich blau. Das wussten wir beide nicht mehr.'],
  foerderturm: ['Mit diesem Kies wurden die halbe x-Achse und der ganze Ursprungsplatz gebaut. Darauf bin ich ein bisschen stolz.', 'Heute ist Freitag! Oder? Bitte sag, dass heute Freitag ist.'],
  gaertnerei: ['Frau Kehrwert teilt jedem Samen eine Pflanze zu. Die Tomaten halten sich nicht daran, aber sie bemüht sich.', 'Dann nehme ich eben Karotten. Das sind immerhin auch Wurzeln.'],
  buehne: ['Paula spielt die Königin und ihre Krone spielt verrückt. Bei jedem Windstoß ist sie weg.', 'Meine Rolle hat keinen Namen. Im Heft steht nur: „Dritter, unbekannt.“ Das macht mich nervös.'],
  parkcafe: ['Sechs Gäste zu viel, sechs Suppen zu wenig. An manchen Tagen rechnet man besser zweimal.', 'Eine Ente ist mir bis hierher gefolgt. Sie wartet draußen auf mein Kuchenstück.'],
  sportheim: ['Die Spielstandtafel klemmt bei 2 zu 1. Beide Mannschaften bitten mich, sie nicht zu reparieren.', 'Mit Handschuhen kann man übrigens keine Breze teilen. Ich habe es versucht.'],
  fliesenhandel: ['Frau Raute hat Quadrate gewollt und Rauten bekommen. Jetzt steht sie täglich vor der Tür und gibt Nachhilfe.', 'Gar kein rechter Winkel, auch nicht beim Handtuchhalter! Herr Fuge schwitzt schon.'],
  baumarkt: ['Das kleine Holzdreieck für die Burg war mein Fehler. Seitdem frage ich immer: Und wie lang?', 'Aus dem Regal ist jetzt ein Vogelhaus geworden. Der Vogel findet es schief, aber gemütlich.'],
  'rathaus-unten': ['Wenn die Bürgermeisterin zu lange redet, lasse ich die Glocke etwas lauter schlagen. Das ist abgesprochen.', 'Kiek, kiek! (Er dreht den Kopf genau im Takt des Pendels.)'],
  'fliesenhandel-unten': ['Die Leute sagen, das Muster habe eine Bedeutung. Ich lege es nur. Aber ich lächle dabei.', 'Vielleicht hat eine Ente die Raute. Fragen kann man ja mal.'],
  'buehne-unten': ['Der Schlüssel im Stück ist aus Pappe. Den echten wollte uns die Burgführung nicht verraten.', '(Der Drache liegt jetzt in einer Kiste nach Maß. Er wirkt etwas weniger grimmig.)'],
  // Neue Räume und Wohnhäuser (GO-1, GO-2)
  zirkelschmiede: ['Der Achsentag ist mein liebster Tag. Nur das Eckige an dieser Stadt bereitet mir Sorgen.', 'Mein Zirkel klemmt. Seitdem sind meine Kreise eher Eier.'],
  schreibwaren: ['Heute gehen vor allem Lineale. Jemand hat gefragt, ob es sie auch für Kurven gibt.', 'Der Reiter mit den Orten hat noch viele Lücken. Heute schaffe ich mindestens eine.'],
  kino: ['Letzte Woche saßen zwei Leute auf Platz sieben. Ich habe den Film angehalten, bis das geklärt war.', 'Im Film verschwindet auch ein Schlüssel. Ich sage nur: Achte auf die Dame mit dem Schlüsselbund.'],
  schneiderei: ['Die Kostüme fürs Theater sind von mir. Der Umhang der Burgvögtin hat vierzehn Taschen, alle leer.', 'Vielleicht passt der Schlüssel zu meinem alten Fahrradschloss. Das wäre auch schön.'],
  toepferei: ['Zum Achsentag forme ich kleine Achsensteine. Sie wackeln, aber sie kommen von Herzen.', 'Mein erster Krug steht im Regal ganz hinten. Man sagt, er sei eine Vase. Oder ein Hut.'],
  reisebuero: ['Beliebt ist auch die Fahrt ans Meer nach Wurzelburg. Klara Lot ist den Weg noch zu Fuß gegangen.', 'Ich habe den Bauleuten dort eine Postkarte versprochen. Von weiter vorne.'],
  modellbahn: ['Sogar der Achsenstein ist dabei, so groß wie ein Reiskorn. Klappern tut er bei uns nicht.', 'Ich bin auch im Modell, am Bahnsteig. Dort bin ich endlich einmal pünktlich.'],
  stellwerk: ['Einmal ist der Zug wirklich fast im Weinberg gelandet. Die Trauben waren sehr beeindruckt.', 'Heute winke ich jedem Zug. Bisher hat einer zurückgehupt.'],
  imkerei: ['Am Achsentag bekommen die Bienen frei. Sie haben sich entschieden, trotzdem zu arbeiten.', 'Eine Biene hat Herrn Gerade überholt, in lauter Schleifen. Das hat ihn schwer getroffen.'],
  limonade: ['Das neue Getränk heißt „Achsensprudel“. Es blubbert nach oben und nach rechts.', 'Ich prüfe jede Flasche einzeln. Hicks. Entschuldigung. Jede.'],
  feuerwehr: ['Zum Achsentag stehen wir am Lagerfeuer im Burghof bereit. Vor allem wegen der Bratwurst.', 'Die Katze sitzt heute wieder oben. Ich glaube, sie mag unsere Leiter.'],
  tierarzt: ['Traubi aus dem Weinberg hat Bauchweh. Die Behandlung lautet: drei Tage keine Trauben.', 'Der Trichter kommt bald ab. Bello hat sich aber schon daran gewöhnt, dass alle lächeln.'],
  spielecafe: ['Das große Schach am Wasserturm hat noch kein Ende gefunden. Wir wetten hier auf nächsten Sommer.', 'Ich verliere gern. So lernt man, wie die anderen gewinnen.'],
};

/** Folgesätze in den Wohnhäusern (`npc-ab-haus-<name>`), in der Reihenfolge der Personen. */
const WEITERE_HAEUSER: Readonly<Record<string, readonly string[]>> = {
  ursprung: ['Die Mitte hebe ich für den Achsenstein auf. Er hat sich noch nie beschwert.', 'Früher haben wir am Burgtor geklopft. Heute gehen alle einfach hinein. Das Klopfen fehlt mir ein wenig.', 'Beim Umzug darf ich nicht rennen. Quadrate rollen nicht, sagt Mama.'],
  atelier: ['Das Schwierigste ist die Schnur in ihrer Hand. Sie passt nicht ganz auf das Bild.', 'Jetzt juckt es am Ohr. Klara Lot hatte es bestimmt leichter.'],
  spurensuche: ['Eine Spur führt in die Bibliothek, eine in die Kirche. Und beide führen zu einem Stein. Mehr sage ich nicht.', 'In mein Heft habe ich geschrieben: „Stein klappert.“ Dreimal unterstrichen.'],
  tueftlerin: ['Als Nächstes baue ich einen Wecker, der nur an geraden Tagen klingelt. An den anderen schlafe ich.', 'Die Katze ist wieder da. Sie hat jetzt auf den Knopf gedrückt.'],
  sternguckerin: ['Nachts sehe ich bis zum Meer bei Wurzelburg. Dort blinkt etwas, alle paar Sekunden. Kein Stern, sagt Jannis.', 'Das Blinken ist der Leuchtturm. Aber Oma nennt ihn trotzdem Stern, und ich lasse sie.'],
  karo: ['Emil sucht im Kleiderschrank. Da ist der Schlüssel nicht. Glaube ich.', 'Ich habe im Kleiderschrank einen Keks gefunden. Die Suche hat sich gelohnt.', 'Den Spielschlüssel habe ich vorhin aus der Suppe geholt. Psst, sie sollen noch ein bisschen suchen.'],
  wg: ['Heute wäre Malte dran. Malte sagt, Ole wäre dran. Ole sagt, ich hätte ein schönes Lächeln.', 'Das letzte Stück Pizza hatte einen sehr großen Nenner. Man konnte es kaum sehen.', 'Beim ersten Mal habe ich den Code nicht aufgeschrieben. Beim zweiten Mal den Zettel mitgewaschen.'],
  schauspielerin: ['Die Schwester im Stück bin ich, der Bote auch und der Baum. Als Baum bekomme ich den meisten Applaus.', 'Heute habe ich aus Versehen zu laut geflüstert. Das Publikum hat meinen Text mitgesprochen.'],
  weinberg: ['Zum Saft hat sie immer gelächelt und gefragt, ob man Mauern auch leise öffnen kann. Seltsame Frau, sehr nett.', 'Ich zähle die Stufen jedes Mal nach. Einmal waren es einundachtzig, da habe ich eine doppelt genommen.'],
};

/** Folgesätze der Streckenposten (`belohnung:achsenburg-<spiel>`). */
const WEITERE_POSTEN: Readonly<Record<string, readonly string[]>> = {
  ballonjagd: ['Ich habe jetzt Knoten geübt. Der Wind leider auch.'],
  traubenlese: ['Herr Gerade wollte die Kisten in einer Linie aufstellen. Der Berg war dagegen.'],
  huetchenkurs: ['Die Hütchen habe ich heute früh gerade gerückt. Bitte lass sie wenigstens einmal so stehen.'],
};

/** Sätze nach einer erledigten Begebenheit (`beg:<id>`). */
const WEITERE_BEGEBENHEITEN: Readonly<Record<string, readonly string[]>> = {
  'ab-krone': ['Die Krone ist jetzt mit zwei Gummibändern gesichert. Eine Königin muss vorbereitet sein.'],
  'ab-traubi': ['Traubi träumt. Seine Pfoten laufen, der Rest liegt. Bei der Lese ist es umgekehrt.'],
  'ab-paket': ['Auf der Burg glänzt jetzt die Ritterrüstung. Man soll sich darin spiegeln können.'],
  'ab-brief': ['Frau Niete hat geantwortet: ein Los und viele Grüße. Es war eine Niete, aber eine sehr nette.'],
  'ab-fernglas': ['Mit dem Fernglas sehe ich die Baustelle bis Unendlich. Sie machen gerade Pause.'],
  'ab-drachen': ['Das Schaf hat mir noch ein Stück Schnur übrig gelassen. Ich hebe es als Andenken auf.'],
};

export const ACHSENBURG_GESPRAECHE: WeltGespraeche = {
  fertig: true,
  fussgaenger: FUSSGAENGER.map(rolle),
  fussball: FUSSBALL,
  viertel: jede(VIERTEL, (saetze) => saetze.map(mitKoordinaten)),
  gruppen: jede(GRUPPEN, (zeilen) => zeilen.map(rolle)),
  feste: [],
  weitere: Object.fromEntries([
    ...Object.entries(WEITERE_LEHRKRAEFTE).map(([id, saetze]) => [`achsenburg-${id}`, saetze]),
    ...Object.entries(WEITERE_GEBAEUDE).flatMap(([id, [person, gast]]) => [[`npc-ab-${id}`, [person]], [`npc-ab-${id}-gast`, [gast]]]),
    ...Object.entries(WEITERE_HAEUSER).flatMap(([name, saetze]) => saetze.map((satz, i) => [`npc-ab-haus-${name}${i === 0 ? '' : `-${i + 1}`}`, [satz]])),
    ...Object.entries(WEITERE_POSTEN).map(([id, saetze]) => [`belohnung:achsenburg-${id}`, saetze]),
    ...Object.entries(WEITERE_BEGEBENHEITEN).map(([id, saetze]) => [`beg:${id}`, saetze]),
  ]),
  lehrkraefte: Object.fromEntries(Object.entries(LEHRKRAEFTE).map(([id, text]) => [`achsenburg-${id}`, mitKoordinaten(text)])),
  orte: Object.fromEntries(Object.entries(ORTE).map(([id, text]) => [`ort-achsenburg-${id}`, mitKoordinaten(text)])),
};
