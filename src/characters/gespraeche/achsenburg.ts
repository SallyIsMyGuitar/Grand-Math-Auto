/**
 * Gespräche in Achsenburg (Welt 3): alle Personen im Freien außer Lehrkräften und Begebenheiten.
 *
 * Roter Faden: Heute ist Achsentag, das Stadtfest zu Ehren der Baumeisterin Ada Achs. Vor gut hundert Jahren setzte sie den
 * Achsenstein und vermaß die Stadt von dort aus neu. Sie versteckte sechs Türen mit je drei Aufgaben (die Rätselorte), und
 * seit ihrer Zeit fehlt der Schlüssel zum Burgtor. Wer viele Leute fragt, findet im Burghof und am Achsenstein die Lösung.
 *
 * `{kennung}` steht für die Stadtkoordinate eines Orts oder einer Lehrkraft (`ort-achsenburg-<kennung>`). Sie kommt aus der
 * Karte und stimmt deshalb auch nach einem Umzug. Alle Personen sind fiktiv (N05).
 */

/** Name und Sätze einer Person; die Sätze folgen bei erneutem Ansprechen aufeinander. */
export type Rolle = readonly [name: string, ...saetze: string[]];

/** Personengruppen und feste Plätze nach der Kennung in `STIMMUNG.achsenburg.personen`; je Person ein Eintrag, danach reihum. */
export const ACHSENBURG_ROLLEN: Readonly<Record<string, readonly Rolle[]>> = {
  // --- Jahrmarkt -------------------------------------------------------------------------------------------------------
  jahrmarkt: [
    ['Kim vom Festkomitee', 'Willkommen zum Achsentag! Heute feiern wir Ada Achs, die Baumeisterin, die unsere Stadt vermessen hat.', 'Am Achsenstein ist Markt, am Winzerhof Traubenfest, im Park wird geprobt. Lauf einfach los!'],
    ['Luca mit Lebkuchenherz', 'Auf meinem Herz steht „Du bist mein Ursprung“. In Achsenburg ist das ein großes Kompliment.'],
    ['Juno', 'Frau Zufall steht bei der Losbude, {frau-zufall}. Sie würfelt sogar um den Platz in der Schlange.'],
    ['Alex', 'Das Spiegelkabinett bei {spiegelkabinett} musst du sehen! Ich habe mich siebenmal gegrüßt und jedes Mal zurückgewinkt.'],
    ['Robin auf Karussellpause', 'Das Karussell bei {karussell} dreht sich, seit ich denken kann. Mir dreht sich seitdem alles.'],
    ['Toni vom Fundbüro', 'Heute gefunden: drei Schals, ein Gebiss, kein Schlüssel. Nach dem vom Burgtor fragt trotzdem jeder.', 'Der Schlüssel fehlt seit hundertundeinem Jahr. Wenn du es genauer wissen willst, frag oben im Burghof.'],
    ['Mika', 'Wer in den Buden und Häusern hilft, sammelt XP. Geh einfach durch eine Tür und sprich die Leute an.'],
    ['Noa', 'Einmal Riesenrad, und du verstehst die Stadt. Zwei Straßen, ein Kreuz, und in der Mitte der Stein.'],
    ['Sam mit Zuckerwatte', 'Ich wollte nur probieren. Jetzt klebe ich an allem, was ich anfasse. Gib mir lieber nicht die Hand.'],
    ['Charlie', 'Hier sind wir weit links vom Achsenstein. Deshalb beginnen die Hausnummern mit einem Minus. Beleidigt ist niemand.'],
    ['Janne', 'Beim Dosenwerfen gilt: Nicht wer am meisten trifft, ist am besten. Man muss auch wissen, wie oft jemand geworfen hat.'],
    ['Micha', 'Ich spare mir das Geld fürs Riesenrad und fahre Standseilbahn. Die Aussicht ist besser, und die Fahrt kostet nichts.'],
  ],
  'jahrmarkt-stand-1': [['Eli an der Losbude', 'Ich nehme das Los ganz unten. Das hat bestimmt noch niemand gesehen.'], ['Kaya an der Losbude', 'Drei Nieten und ein Radiergummi. Der Radiergummi ist immerhin nützlich.'], ['Nico an der Losbude', 'Frag Frau Niete ruhig nach den Nieten. Sie sagt dir genau, wie viele es sind.'], ['Quinn an der Losbude', 'Mein Horoskop sagt: Heute gewinnst du. Mein Geldbeutel sagt etwas anderes.']],
  'jahrmarkt-stand-2': [['Bo am Spiegelkabinett', 'Ich warte auf meinen Bruder. Er ist seit einer Viertelstunde drin. Seine Spiegelbilder kamen schon zweimal vorbei.'], ['Sascha am Spiegelkabinett', 'Der Trick im Spiegelkabinett: Schau auf den Boden, nicht in die Spiegel.'], ['Lou am Spiegelkabinett', 'Im Spiegel habe ich den Scheitel rechts. Ich weiß jetzt nicht mehr, wer von uns falsch liegt.'], ['Pepe am Spiegelkabinett', 'Ada Achs soll Spiegel geliebt haben. Links und rechts vom Achsenstein hat sie die Stadt fast gleich geplant.']],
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
  'tisch-1': [['Uli am Stehtisch', 'Wir streiten über den Burgtorschlüssel. Ich sage: Ada Achs hat ihn verloren.', 'Eine Frau, die eine ganze Stadt vermisst, verliert doch keinen Schlüssel. Hm. Da ist etwas dran.']],
  'tisch-2': [['Gerrit am Stehtisch', 'Verloren? Niemals! Ich sage: Sie hat ihn versteckt. Und zwar mit Absicht.', 'Oben im Burghof erzählt die Führung die ganze Geschichte. Aber Uli will ja nicht den Berg hinauf.']],
  'tisch-3': [['Dana am Stehtisch', 'Stehtische sind ehrlich. Wer müde ist, geht heim.']],
  'tisch-4': [['Ole am Stehtisch', 'Ich habe die Brotzeit durch zwei geteilt. Es waren leider drei Leute.']],

  // --- Messe -----------------------------------------------------------------------------------------------------------
  messe: [
    ['Messegast mit Tasche', 'Auf der Messe zeigen sie, was die Stadt baut. Angefangen hat alles mit Ada Achs, einem Stein und einer sehr langen Schnur.'],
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
  'weinlese-6': [['Lesehilfe, letzte Reihe', 'Drei Männer kurbelten früher an der Alten Weinpresse bei {weinpresse}. Heute steht sie im Museum und genießt den Ruhestand.']],
  traubenfest: [
    ['Festgast Ayla', 'Zum Achsentag gibt es den ersten Saft des Jahres. Ein Glas geht traditionell an den Achsenstein. Er trinkt langsam.'],
    ['Festgast Benno', 'Im Weinkeller bei {weinkeller} lagern sieben Fässer. Die Tür hat Ada Achs gebaut: drei Aufgaben, sonst bleibt sie zu.'],
    ['Festgast Cleo', 'Der Kellermeister sagt, die Katze sei nur zu Besuch. Seit elf Jahren.'],
    ['Festgast Deniz', 'Mit dem Quad kommst du die Serpentine am besten hinauf. Und hinunter. Hinunter geht es allerdings immer.'],
    ['Festgast Emre', 'Ich tanze erst, wenn die Musik spielt. Es spielt keine Musik? Welch ein Glück.'],
    ['Festgast Fanny', 'Herr Pfeil wartet immer noch auf seine Trauben. Er steht am Güterbahnhof, {herr-pfeil}, und schaut sehr genau in eine Richtung.'],
    ['Festgast Gil', 'Hinter den Hügeln hört die Stadt auf. Dahinter kommen noch mehr Hügel. Ich habe nachgesehen.'],
  ],
  'saft-1': [['Durstiger Gast', 'Rot oder weiß? Beim Traubensaft ist das die einzige schwere Frage.']],
  'saft-2': [['Sehr durstiger Gast', 'Ein halbes Glas ist halb voll oder halb leer. Meines ist ganz leer, da gibt es nichts zu deuten.']],
  'fest-1': [['Tante am Festtisch', 'Setz dich! Ach nein, der Platz ist für Kusine Vera. Der auch. Und der auch.']],
  'fest-2': [['Kusine Vera', 'Ich sitze gar nicht so breit! Die Tante übertreibt.', 'Meine Uroma kannte Ada Achs. Sie sagte immer: Die Ada mochte keine verschlossenen Tore.']],
  'fest-3': [['Onkel am Festtisch', 'Früher war der Saft süßer. Früher war ich allerdings auch sieben.']],
  'fest-4': [['Nachbar am Festtisch', 'Sechs Türen hat die Baumeisterin versteckt, eine davon hier im Weinkeller. Die anderen findest du in der Burg, im Rathaus, im Wasserturm, beim Fliesenhandel und unter der Bühne.']],

  // --- Altstadt --------------------------------------------------------------------------------------------------------
  wochenmarkt: [
    ['Marktbesuch mit Korb', 'Heute ist Achsentag! Ada Achs hat genau hier den Achsenstein gesetzt, und seither beginnt die Stadt bei null.'],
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
  'markt-4': [['Kundschaft am Südstand', 'Acht Stände, vier oben, vier unten. Ada Achs hätte das gefallen, sie mochte es spiegelgleich.']],
  'markt-5': [['Kundschaft mit langer Liste', 'Auf meiner Liste steht nur noch ein Wort, und das kann ich nicht lesen.']],
  'markt-6': [['Kundschaft im Gespräch', 'Pst, ich verhandle. Er will vier, ich will zwei. Wir treffen uns bestimmt bei drei.']],
  'musik-1': [['Straßenmusik, erste Stimme', 'Unser Lied heißt „Von null aufwärts“. Jede Strophe ist einen Ton höher. Mehr als acht schaffen wir nicht.']],
  'musik-2': [['Straßenmusik, zweite Stimme', 'Früher sangen die Kinder hier: „Ada, Ada, wo ist er bloß, der Schlüssel zu dem Burgtorschloss?“ Die zweite Strophe hat niemand aufgeschrieben.']],
  'musik-hoert-1': [['Mitsummender Gast', 'Ich kenne das Lied! Also, den Refrain. Also, das „La“.']],
  'musik-hoert-2': [['Klatschender Gast', 'Ich klatsche auf die geraden Zahlen, mein Mann auf die ungeraden. Zusammen sind wir ein Dauerton.']],
  'cafe-1': [['Gast mit Tortenstück', 'Frau Bruchmann steht gleich hier, {frau-bruchmann}. Sie hat mein Tortenstück nachgemessen. Es war ein ehrliches Achtel.']],
  'cafe-2': [['Gast mit Kakao', 'Das Café heißt „Zum Steigungsdreieck“. Der Boden ist aber gerade. Ich habe eine Murmel dabei, ich weiß das.']],
  'cafe-3': [['Gast mit Breze', 'Schau dir diese Breze an: links wie rechts. Fast. Den Rest erledige ich.']],

  // --- Bahnhof ---------------------------------------------------------------------------------------------------------
  bahnhofplatz: [
    ['Reisegast aus Termstadt', 'Ich bin extra zum Achsentag gekommen. Bei uns in Termstadt gibt es einen Fluss, hier gibt es zwei Achsen. Man kann nicht alles haben.'],
    ['Reisegast mit Rucksack', 'Herr Zins steht vor der Bank, {herr-zins}. Er hat mir Zinsen erklärt, und jetzt will ich mein Sparschwein aufwecken.'],
    ['Reisegast am Brunnen', 'Eine Münze im Bahnhofsbrunnen soll Glück bringen. Dem Brunnen bringt sie auf jeden Fall etwas.'],
    ['Reisegast mit Hut', 'Zimmer null im Hotel Nullstelle ist immer belegt. Man sagt, Ada Achs habe es bis heute gemietet.'],
    ['Reisegast mit Zeitung', 'In der Zeitung steht: „Burgtorschlüssel bleibt verschwunden.“ Das stand letztes Jahr auch schon drin.'],
    ['Reisegast in Gedanken', 'Wenn du bei einem Auftrag nicht weißt, wohin, schau auf den Pfeil neben dir und auf die Karte. Der Pfeil hat mehr Geduld als ich.'],
  ],
  'reise-1': [['Reisende Person mit Koffer', 'Mein Koffer hat Rollen, ich nicht. Deshalb ist er meistens zuerst da.']],
  'reise-2': [['Wartende Person', 'Der Zug nach Unendlich steht auf keiner Tafel. Trotzdem fragt jeden Tag jemand danach. Heute war ich es.']],
  'reise-3': [['Person mit viel Gepäck', 'Drei Koffer für zwei Tage. Man weiß nie, ob man plötzlich vier Tage bleibt.']],
  'reise-4': [['Person mit Fotoapparat', 'Du bist im Bild. Bleib ruhig, du machst es besser.', 'Das schönste Foto gibt es am Ende der x-Achse, {achsenende}. Da steht ein Schild: Baustelle bis Unendlich.']],
  'kiosk-1': [['Kundschaft am Kiosk', 'Ich lese alle Zeitungen auf einmal. Also die Titelseiten. Durch die Scheibe.']],
  'kiosk-2': [['Stammgast am Kiosk', 'Einen Schlüsselanhänger vom Burgtor habe ich schon. Den Schlüssel dazu verkaufen sie leider nicht.']],
  'taxi-1': [['Taxi, Fahrer in Pause', 'Bahnhof bis Ursprung? Neunzehn nach rechts, zwölf nach unten. Ich habe Pause, aber rechnen kann ich noch.']],
  'taxi-2': [['Taxi, Fahrerin in Pause', 'Unsere Taxis stehen heute still. Nimm eines der freien Fahrräder, da ist mehr frische Luft drin.']],

  // --- Burgberg --------------------------------------------------------------------------------------------------------
  burghof: [
    ['Ritter ohne Pferd', 'Mein Pferd ist im Stau. Es ist nämlich ein Bus.'],
    ['Burgfräulein mit Klemmbrett', 'Zum Achsentag schlagen wir das Ritterlager auf. Gekämpft wird nur um das letzte Stück Kuchen.'],
    ['Knappe', 'Hinter der Burg, bei {verlies}, führt eine Eisentür ins Verlies. Drei Aufgaben sind ins Schloss geritzt. Ada Achs mochte so etwas.'],
    ['Herold', 'Hört, hört! Ich habe vergessen, was. Aber laut war es!'],
    ['Burggast', 'Herr Winkel steht im Hof, {herr-winkel}. Er hat jede Ecke nachgemessen. Die Burg hat bestanden.'],
    ['Zeltwache', 'Drei Zelte, und in jedem schnarcht jemand. Ich bewache die Ruhe, so gut es geht.'],
    ['Burggast mit Rüstung', 'Unter dem Helm hört man nichts. Sprich ruhig weiter, ich nicke dann.'],
  ],
  'fuehrung-leitung': [[
    'Burgführung',
    'Willkommen am Burgtor! Vor hundertundeinem Jahr war der Schlüssel plötzlich weg. Ein ganzes Jahr lang musste jeder über die Mauer klettern.',
    'Dann ließ Ada Achs das Schloss ausbauen. „Eine Burg für alle braucht keinen Schlüssel“, sagte sie. Seitdem steht das Tor offen.',
    'Und wer den Schlüssel genommen hat? Sie selbst! Er liegt im Achsenstein, genau bei null. Deshalb klappert es darin. Aber verrate es nicht, sonst fragt mich keiner mehr.',
  ]],
  'fuehrung-1': [['Gast der Führung', 'Ich mache diese Führung zum dritten Mal. Beim Ende bekomme ich immer Gänsehaut.']],
  'fuehrung-2': [['Kletterfreudiger Gast', 'Ein Jahr lang über die Mauer! Mein Urgroßvater war danach Stadtmeister im Klettern.']],
  'fuehrung-3': [['Zweifelnder Gast', 'Ein Schlüssel im Stein? Ich glaube das erst, wenn ich es klappern höre.']],
  'fuehrung-4': [['Gast in der letzten Reihe', 'Was hat sie gesagt? Ich habe nur „Schlüssel“ und „null“ verstanden.']],
  schmied: [['Schmiedin', 'Ich habe versucht, den Burgtorschlüssel nachzumachen. Er passt perfekt. Nur ein Schloss hat das Tor nicht mehr.']],
  'feuer-1': [['Person am Lagerfeuer', 'Setz dich, das Feuer reicht für zwei. Die Bratwurst leider nur für einen.']],
  'aussicht-1': [['Person am Münzfernrohr', 'Ich sehe die ganze Stadt als Gitter. Und da unten winkt jemand. Ach nein, das ist Wäsche.', 'Frau Zirkel steht auch hier oben, {frau-zirkel}. Sie sieht in allem ein Dreieck. Auch in mir.']],
  drachen: [['Person mit Drachen', 'Der Drachen steht genau über mir. Wenn die Schnur reißt, ist er unterwegs nach Wurzelburg.']],
  ausflug: [
    ['Ausflugsgast mit Decke', 'Von hier oben sieht man das große Kreuz der zwei Achsen. Ada Achs soll hier jeden Abend gesessen und ihre Stadt angeschaut haben.'],
    ['Ausflugsgast mit Käsebrot', 'Die Schafe schauen mein Käsebrot an. Dabei ist es Kuhkäse. Das ist doch peinlich.'],
    ['Ausflugsgast mit Karte', 'Das alte Fernrohr steht weiter unten bei {fernrohr}. An klaren Tagen sieht man angeblich bis nach Zahlenheim.'],
    ['Ausflugsgast mit müden Beinen', 'Hinauf bin ich gelaufen. Hinunter fahre ich mit der Standseilbahn, die Bergstation ist bei {bergstation}. Man lernt dazu.'],
    ['Ausflugsgast mit Gitarre', 'Ich kann drei Akkorde. Der Wind kann einen. Zusammen sind wir eine Band.'],
  ],

  // --- Stadtpark und Bühne ---------------------------------------------------------------------------------------------
  stadtpark: [
    ['Spaziergang mit Hund im Kopf', 'Ich gehe jeden Tag mit dem Hund. Er ist heute zu Hause geblieben, aber Gewohnheit ist Gewohnheit.'],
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
  'theater-1': [['Darstellerin der Ada Achs', 'Ich spiele Ada Achs! Mein erster Satz ist: „Wo ist hier null?“ Dann falle ich über den Stein. Das steht so im Text.']],
  'theater-2': [['Der erste Verdächtige', 'Ich war es nicht! Das ist mein ganzer Text. Aber ich sage ihn sehr oft.']],
  'theater-3': [['Die zweite Verdächtige', 'Ich war es auch nicht! Ein Unterschied von einem Wort, und trotzdem eine ganz andere Rolle.']],
  'theater-4': [['Der unbekannte Dritte', 'Wer ich bin, erfährt man erst am Schluss. Mir haben sie es auch noch nicht gesagt.', 'Unter der Bühne liegt der Requisitenkeller, die Tür ist hinten bei {requisiten}. Ohne drei gelöste Aufgaben kommt keiner an die falschen Bärte.']],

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
  'burg-1': [['Baumeisterin der Sandburg', 'Das ist die Burg Achsenburg! Mit offenem Tor, wie in echt.']],
  'burg-2': [['Baumeister der Sandburg', 'Sie baut die Türme, ich baue den Graben. Der Graben ist viel wichtiger, sagt aber keiner.']],
  'strandeis-1': [['Badegast am Eiswagen', 'Kies in den Zehen, Eis in der Hand. Mehr Urlaub geht nicht.']],
  'strandeis-2': [['Tropfender Badegast', 'Mein Eis tropft, ich tropfe. Wir passen gut zusammen.']],
  'kieswerk-1': [['Baggerfahrer im Kieswerk', 'Eine Schaufel hin, eine Schaufel her. Der Haufen bleibt gleich groß. Frag mich nicht, wer das geplant hat.']],
  'kieswerk-2': [['Arbeiterin im Kieswerk', 'Das alte Förderband am Förderturm, {foerderturm}, lief früher Tag und Nacht. Geh hinein, Frau Winde erzählt gern davon.']],

  // --- Gitterviertel ---------------------------------------------------------------------------------------------------
  schulhof: [
    ['Kind in der Pause', 'Herr Ziffer steht auf dem Schulhof, {herr-ziffer}. Er zählt, wie oft wir ihn fragen, was er zählt.'],
    ['Kind mit Pausenbrot', 'Wir schreiben ein Referat über Ada Achs. Ich mache die Kindheit, Jule macht den Schlüssel. Jule hat es leichter, da weiß keiner was.'],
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
  'schach-3': [['Schachspiel, Ratschläge', 'Ich mische mich ja nicht ein. Aber der Springer, der Springer!', 'Auch auf dem Schachbrett hat jedes Feld seine Koordinate. Ada Achs soll sehr gut gespielt haben.']],
  'turm-tt-1': [['Tischtennis am Turm', 'Der Ball ist im Beet. Schon wieder. Das Beet ist unser dritter Mitspieler.']],
  'turm-tt-2': [['Tischtennis mit Rückenwind', 'Mit Wind von hinten bin ich unschlagbar. Leider wechseln wir gleich die Seiten.']],

  // --- Gewerbegebiet ---------------------------------------------------------------------------------------------------
  'fliesen-1': [['Fahrerin des Gabelstaplers', 'Eine Palette Rauten, eine Palette Drachen. Letzte Woche bestellte jemand „irgendwas mit Ecken“.']],
  'fliesen-2': [['Kundschaft beim Mosaik', 'Hinter dem Haus, bei {mosaikhof}, liegt der Mosaik-Hof. Das Muster stammt von Ada Achs. Am Tor fehlen drei Fliesen, und die kosten dich drei Aufgaben.', 'Frau Raute steht auch hier, {frau-raute}. Sie sagt dir sofort, wie viele Ecken du hast.']],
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

/** Fußgängerinnen und Fußgänger je Stadtviertel (Kennung ohne `viertel-`): Es zählt, wo man sie anspricht. */
export const ACHSENBURG_VIERTEL: Readonly<Record<string, readonly (readonly string[])[]>> = {
  altstadt: [
    ['Du bist in der Altstadt. Von hier aus wird alles gezählt: rechts und oben plus, links und unten minus.'],
    ['Der Stein in der Mitte heißt Achsenstein. Leg mal dein Ohr daran. Ich sage nichts weiter.'],
    ['Heute ist Achsentag, da ist die ganze Stadt auf den Beinen. Meine tun schon weh.'],
    ['Die Zirkelgasse ist gerade, die Linealgasse auch. Bei der Namensvergabe war wohl schon Feierabend.'],
    ['Ich wohne vier links und zwei oben. Meine Schwiegermutter vier rechts und zwei unten. Weiter weg war nichts frei.'],
    ['Viele Häuser hier stehen offen. Geh hinein und frag, ob jemand Hilfe braucht. Oft gibt es dafür XP.'],
    ['Frau Null im Rathaus unterschreibt mit einem Kreis. Fälschen kann das jeder, aber keiner traut sich.'],
  ],
  bahnhofsviertel: [
    ['Hier im Bahnhofsviertel sind die Hausnummern links negativ und oben positiv. Man gewöhnt sich daran.'],
    ['Am Bahnübergang gilt: Schranke unten heißt warten. Der Zug hat immer Vorfahrt, auch wenn er zu spät ist.'],
    ['Am Güterbahnhof steht Herr Pfeil, {herr-pfeil}. Frag ihn nach dem Weg, und du bekommst zwei Zahlen und eine Richtung.'],
    ['Das Hotel Nullstelle hat null Sterne. Aus Prinzip, sagt der Portier. Die Betten sind weich.'],
    ['Der Brunnen am Bahnhof glitzert. Lauter Wünsche in kleiner Münze.'],
  ],
  burgberg: [
    ['Autos dürfen hier nicht hinauf. Deshalb hört man die Schafe so gut.'],
    ['Zwischen den Bäumen steht eine Hütte mit einem Fernrohr, {fernrohr}. Frau Linse lässt dich hindurchschauen.'],
    ['Das Burgtor steht offen, Tag und Nacht. Warum, erzählt dir die Führung im Hof.'],
    ['Bei der Standseilbahn zieht der eine Wagen den anderen hoch. Schwer ist es nur für die Fahrgäste mit Kuchen.'],
  ],
  weinberge: [
    ['Hinauf geht es in Kurven, hinunter auch. Herr Gerade leidet jedes Mal.'],
    ['Heute ist Traubenfest am Winzerhof. Es gibt Saft, Bänke und Onkel, die lange Geschichten erzählen.'],
    ['Die Alte Weinpresse ist eine der ältesten Maschinen der Stadt. Sie quietscht nur noch, wenn Besuch kommt.'],
    ['Siehst du die Vogelscheuche? Die Vögel haben sich längst mit ihr angefreundet.'],
  ],
  jahrmarkt: [
    ['Mein Tipp für den Jahrmarkt: zuerst fahren, dann essen. Den Fehler macht man nur einmal.'],
    ['Drei Messehallen und jede hat ihre eigene Chefin oder ihren eigenen Chef. Alle drei suchen Helfer.'],
    ['Auf dem Jahrmarkt kommt der Zufall bei Frau Zufall zu Wort. Du findest sie an der Losbude.'],
    ['Das Riesenrad war früher kleiner. Oder ich war größer. Nein, das kann nicht sein.'],
  ],
  gitterviertel: [
    ['Hier kreuzt sich alles im rechten Winkel. Wer sich verläuft, macht das mit Absicht.'],
    ['Mitten auf der Gitterkreuzung, {gitterkreuzung}, hat Ada Achs ihr Picknick gemacht. Damals gab es noch keine Autos.'],
    ['Die Druckerei hat heute Sonderschicht. Jemand hat eine Hochzahl falsch gelesen.'],
    ['Meine Nachbarin wohnt genau drei Einheiten über mir. Beim Klopfen an die Decke hilft das leider nichts.'],
    ['Am Wasserturm wird Schach mit großen Figuren gespielt. Ein Spiel dauert ungefähr einen Sommer.'],
  ],
  baggersee: [
    ['Links baden, rechts baggern. So einfach ist die Gegend hier.'],
    ['In der Gärtnerei hilft Frau Kehrwert, {frau-kehrwert}. Jeder Samen bekommt bei ihr genau eine Pflanze zugeteilt.'],
    ['Auf der Insel im See wohnen Enten. Sie nehmen Besuch an, aber keine Übernachtungen.'],
    ['Der Förderturm sieht verlassen aus. Drinnen läuft aber noch ein Band, und zwar immer gleich schnell.'],
  ],
  stadtpark: [
    ['Im Park wird geprobt, am Sportplatz gejubelt und im Parkcafé gerechnet. Ich gehe einfach im Kreis.'],
    ['Das Theaterstück spielt vor hundert Jahren. Die Kostüme sind echt, die Bärte nicht.'],
    ['Die Schläge der Rathausuhr hört man bis hierher. Dann weiß man, dass man schon wieder zu spät ist.'],
    ['Die Enten im Teich kennen mich. Ich kenne sie nicht. Das ist mir ein bisschen unangenehm.'],
  ],
  gewerbegebiet: [
    ['Hier wird gearbeitet! Also dort drüben. Ich habe gerade Pause.'],
    ['Links Fliesen, rechts Bretter. Mehr braucht ein Haus nicht. Gut, vielleicht noch ein Dach.'],
    ['Der Fliesenhandel hat einen Hof, den kaum jemand kennt. Hintenherum, mehr sage ich nicht.'],
    ['Vor dem Baumarkt stehen Fahrzeuge zum Einsteigen. Ein Cabrio ist auch dabei. Aber nicht für Bretter!'],
  ],
};

/** Spielerinnen und Spieler auf dem Sportplatz. */
export const ACHSENBURG_FUSSBALL: readonly string[] = [
  'Heute spielt Links gegen Rechts, wie jedes Jahr am Achsentag. Danach essen alle zusammen.',
  'Unsere Taktik? Der Ball soll zum Tor. Der Ball weiß das nur noch nicht.',
  'Frau Scheitel hat uns gezeigt, wo ein hoher Ball seinen höchsten Punkt hat. Getroffen haben wir trotzdem den Zaun.',
  'Die Spielstandtafel klemmt seit drei Jahren. Für uns steht es immer 2 zu 1.',
  'Unser Trainer sagt: „Dreiecke bilden!“ Seitdem suchen wir die dritte Ecke.',
  'Schieß ihn ruhig her! Wir verlieren sowieso alle zehn Minuten einen Ball.',
];

/** Burgschafe: Namen und Sätze. */
export const ACHSENBURG_SCHAFE: readonly Rolle[] = [
  ['Schaf Abszissa', 'Mäh! Das Schaf geht nur nach links oder rechts.'],
  ['Schaf Ordinata', 'Määäh. Dieses Schaf läuft am liebsten bergauf und bergab.'],
  ['Schaf Nulli', 'Mäh. Nulli steht genau in der Mitte der Herde und findet das richtig so.'],
  ['Schaf Zinne', 'Mäh! Das Schaf schaut zur Burg, als würde sie ihm gehören.'],
  ['Schaf Krone', 'Määh. Zwischen den Zähnen hängt ein Stück Drachenschnur.'],
  ['Schaf Schlüsselblume', 'Mäh! Das Schaf kaut. Nein, es ist nicht der Schlüssel. Es ist Klee.'],
];
