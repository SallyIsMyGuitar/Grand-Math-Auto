# Prüfvorlage: Kleine Begebenheiten in allen vier Welten (abgenommen)

**Status:** Zahlenheim abgenommen am 20.12.2026 (BE-F1), Termstadt, Achsenburg und Wurzelburg am 23.12.2026 (IM-F1). Ohne Mathematik, alle Namen sind fiktiv. Jede Begebenheit gibt es einmal, sie bringt **20 XP** und einen Eintrag im Abenteuerbuch.
Ablauf: Person mit gelbem **!** ansprechen → Ziel erscheint in der Welt (leuchtender Ring) und auf Minimap und Entdeckerkarte → hingehen → bei „Suchen“ zurück zur Person.
Quelle der Texte: `src/leben/begebenheiten.ts` und `src/leben/begebenheitenWelten.ts`.

## Zahlenheim

| Nr. | Titel | Wer, wo | Bitte (Dialog) | Ziel | Am Ziel (Einblendung) | Dank (Dialog) |
|---|---|---|---|---|---|---|
| 1 | Minka sitzt fest | Lena, am Schulhof | „Hilfe! Meine Katze Minka ist zur alten Linde am Spielplatz gelaufen und kommt nicht mehr herunter. Kannst du nach ihr schauen?“ | Alte Linde am Spielplatz | „Du rufst leise. Minka klettert herunter und schnurrt. Bring Lena die gute Nachricht!“ | „Minka ist wieder da! Danke, du bist echt mutig.“ |
| 2 | Wo ist Strolch? | Herr Albers, am Kirchplatz | „Mein Hund Strolch ist ausgebüxt. Er schaut so gern den Schafen zu. Vielleicht ist er auf der Streuobstwiese hinter dem Stadtpark?“ | Streuobstwiese (Strolch sitzt dort) | „Strolch wedelt mit dem Schwanz und läuft dir hinterher.“ (Hund folgt der Spielfigur) | „Strolch! Da bist du ja. Vielen Dank, dass du ihn zurückgebracht hast.“ |
| 3 | Ball verschossen | Tim, am Fußballplatz | „Mist, unser Ersatzball ist über den Zaun bis zum Freibad geflogen. Holst du ihn uns?“ | Weg am Freibad (Ball liegt dort) | „Da ist der Ball! Ein bisschen nass, aber heil. Ab zurück zu Tim!“ | „Super, danke! Jetzt können wir weiterkicken.“ |
| 4 | Ein dringendes Paket | Frau Eilig (Paketbotin), vor dem Supermarkt | „Puh, so viele Pakete heute! Bringst du dieses hier zur Autowerkstatt? Abgeben kannst du es im Hof.“ | Hof der Autowerkstatt | „Paket abgegeben! In der Werkstatt freut man sich über die Ersatzteile.“ | (keine Rückkehr nötig) |
| 5 | Post für den Bauernhof | Herr Stempel (Briefträger), am Rathaus | „Ich schaffe meine Runde heute nicht mehr. Bringst du diesen Brief zum Bauernhof? Der Briefkasten hängt am Wohnhaus.“ | Briefkasten am Bauernhof (Hofweg) | „Der Brief steckt im Briefkasten. Auftrag erledigt!“ | (keine Rückkehr nötig) |
| 6 | Der Drachen | Ben, am Weiher | „Mein Drachen ist abgestürzt, irgendwo oben auf dem Aussichtshügel. Allein traue ich mich da nicht hoch. Holst du ihn?“ | Aussichtshügel (Drachen liegt im Gras) | „Gefunden! Der Drachen hat nur ein paar Grashalme im Schwanz. Bring ihn Ben!“ | „Mein Drachen! Und er ist nicht mal kaputt. Danke!“ |

Unterwegs erinnert die Person beim Ansprechen an das Ziel (z. B. „Minka sitzt in der alten Linde am Spielplatz. Bitte schau nach ihr!“). Nach dem Erledigen sagen die Personen:
- Lena: „Minka schläft jetzt in der Sonne. Danke nochmal!“
- Herr Albers: „Strolch bleibt jetzt brav bei mir. Danke nochmal!“
- Tim: „Der Ball ist wieder im Spiel. Danke nochmal!“
- Frau Eilig: „Danke nochmal für deine Hilfe mit dem Paket!“
- Herr Stempel: „Danke nochmal, dass du den Brief gebracht hast!“
- Ben: „Morgen lasse ich ihn wieder steigen. Danke nochmal!“

Einblendungen: beim Start Titel und „Ziel: … · auf der Karte markiert“, am Ziel der Text aus der Tabelle (bei Suchaufträgen mit „Zurück zu …“), beim Abschluss „Begebenheit geschafft: Titel · +20 XP“.

**Abnahme (BE-F1, 20.12.2026):** Der Game Director hat die Texte und fiktiven Namen dieser Vorlage ohne Änderungen abgenommen. 20 XP je Begebenheit und Speicherung im Spielstandscode wie umgesetzt (BE-A5).

## Termstadt

### 1. Der Hut am anderen Ufer
- **Person:** Frau Welle · **Ziel:** Südufer an der Fähre
- **Bitte:** „Mein Hut ist mir auf der Fähre davongeflogen! Jetzt liegt er drüben am Südufer. Setzt du mit der Fähre über und holst ihn mir?“
- **Erinnerung:** „Mein Hut liegt am Südufer, gleich beim Anleger. Die Fähre bringt dich hin.“
- **Am Ziel (Einblendung):** „Da liegt der Hut, eine Möwe wollte gerade einziehen. Zurück zu Frau Welle!“
- **Dank:** „Mein guter Hut! Danke, ohne ihn erkennt mich hier niemand.“
- **Danach:** „Der Hut sitzt jetzt fest. Danke nochmal!“

### 2. Krümel ist weg
- **Person:** Herr Tann · **Ziel:** Bäume am Stadtgraben
- **Bitte:** „Mein Hund Krümel hat den Zug gehört und ist losgerannt. Bestimmt sitzt er bei den Bäumen am alten Stadtgraben. Suchst du ihn?“
- **Erinnerung:** „Krümel ist sicher bei den Bäumen am alten Stadtgraben.“
- **Am Ziel (Einblendung):** „Krümel bellt einmal und trottet dir hinterher.“
- **Dank:** „Krümel, du Ausreißer! Vielen Dank, dass du ihn gefunden hast.“
- **Danach:** „Beim nächsten Zug halte ich Krümel fest. Danke nochmal!“

### 3. Ruder für das Bootshaus
- **Person:** Frau Flink · **Ziel:** Bootshaus am Badesee
- **Bitte:** „Das Schiff ist da, und ich habe noch zwanzig Pakete! Bringst du dieses hier zum Bootshaus am Badesee?“
- **Erinnerung:** „Das Paket gehört zum Bootshaus am Badesee.“
- **Am Ziel (Einblendung):** „Paket abgegeben! Endlich gibt es wieder Ruder für alle Boote.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Danke nochmal, du hast mir einen langen Weg erspart!“

### 4. Ball über die Tribüne
- **Person:** Emil (Kind) · **Ziel:** Uferweg am Fluss
- **Bitte:** „Ich habe voll über die Tribüne geschossen! Der Ball ist bis zum Uferweg am Fluss gerollt. Holst du ihn?“
- **Erinnerung:** „Der Ball liegt irgendwo auf dem Uferweg am Fluss.“
- **Am Ziel (Einblendung):** „Der Ball liegt kurz vor dem Wasser. Glück gehabt! Zurück zu Emil.“
- **Dank:** „Danke! Nächstes Mal ziele ich auf das Tor.“
- **Danach:** „Seitdem habe ich nur noch die Latte getroffen. Danke nochmal!“

### 5. Ein Brief für den Kirchhof
- **Person:** Herr Marke · **Ziel:** Briefkasten am Kirchhof
- **Bitte:** „Meine Tasche ist leer, nur dieser Brief ist noch übrig. Er gehört in den Briefkasten am Kirchhof. Nimmst du ihn mit?“
- **Erinnerung:** „Der Brief gehört in den Briefkasten am Kirchhof.“
- **Am Ziel (Einblendung):** „Der Brief ist eingeworfen. Er roch ein bisschen nach Pfefferminz.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Feierabend, dank dir! Danke nochmal.“

### 6. Schlüssel bei den Enten
- **Person:** Nina (Kind) · **Ziel:** Uferweg bei den Enten
- **Bitte:** „Mein Fahrradschlüssel ist weg! Ich war vorhin am Fluss und habe den Enten zugeschaut. Schaust du dort nach?“
- **Erinnerung:** „Der Schlüssel muss am Uferweg liegen, wo ich den Enten zugeschaut habe.“
- **Am Ziel (Einblendung):** „Etwas glitzert im Kies: der Schlüssel! Bring ihn Nina.“
- **Dank:** „Juhu, danke! Schieben wäre ein weiter Weg gewesen.“
- **Danach:** „Der Schlüssel hängt jetzt an einer Schnur. Danke nochmal!“

## Achsenburg

### 1. Die Krone der Königin
- **Person:** Paula (Kind) · **Ziel:** Teich im Stadtpark
- **Bitte:** „Gleich ist Probe, und meine Pappkrone ist weggeweht! Sie ist Richtung Teich geflogen. Ohne Krone bin ich keine Königin!“
- **Erinnerung:** „Meine Krone ist zum Teich im Stadtpark geflogen.“
- **Am Ziel (Einblendung):** „Die Krone liegt am Ufer. Nur eine Zacke ist nass. Zurück zu Paula!“
- **Dank:** „Meine Krone! Hiermit ernenne ich dich zum Ritter oder zur Ritterin.“
- **Danach:** „Die Probe war königlich. Danke nochmal!“

### 2. Traubi im Weinberg
- **Person:** Frau Rebstock · **Ziel:** Serpentine im Weinberg
- **Bitte:** „Mein Hund Traubi hilft bei der Weinlese. Leider frisst er mehr, als er trägt. Er steckt irgendwo an der Serpentine im Weinberg. Holst du ihn?“
- **Erinnerung:** „Traubi ist irgendwo an der Serpentine im Weinberg.“
- **Am Ziel (Einblendung):** „Traubi hat eine blaue Schnauze und folgt dir sehr zufrieden.“
- **Dank:** „Traubi! Du bist ja ganz blau um die Schnauze. Danke fürs Bringen!“
- **Danach:** „Traubi macht jetzt ein Verdauungsschläfchen. Danke nochmal!“

### 3. Ein Paket für die Burg
- **Person:** Herr Karton · **Ziel:** Burghof
- **Bitte:** „Dieses Paket muss hinauf zur Burg, aber mein Rücken macht nicht mehr mit. Bringst du es in den Burghof? Die Standseilbahn fährt fast bis hin.“
- **Erinnerung:** „Das Paket muss in den Burghof. Nimm ruhig die Standseilbahn.“
- **Am Ziel (Einblendung):** „Paket abgegeben! Darin war Politur für die Ritterrüstung.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Mein Rücken bedankt sich. Und ich mich auch!“

### 4. Post für den Jahrmarkt
- **Person:** Frau Umschlag · **Ziel:** Losbude auf dem Jahrmarkt
- **Bitte:** „Ein Brief für die Losbude! Aber wenn ich zum Jahrmarkt gehe, komme ich erst morgen zurück. Bringst du ihn hin?“
- **Erinnerung:** „Der Brief gehört zur Losbude auf dem Jahrmarkt.“
- **Am Ziel (Einblendung):** „Brief abgegeben! Zum Glück ist es keine Niete.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Danke nochmal! Und, bist du Karussell gefahren?“

### 5. Das vergessene Fernglas
- **Person:** Herr Weitblick · **Ziel:** Insel im Baggersee
- **Bitte:** „Hier oben ist die beste Aussicht der Stadt, und mein Fernglas liegt auf der Insel im Baggersee! Ich habe dort Enten beobachtet. Holst du es mir?“
- **Erinnerung:** „Mein Fernglas liegt auf der Insel im Baggersee. Ein Damm führt hinüber.“
- **Am Ziel (Einblendung):** „Das Fernglas hängt an einem Ast. Eine Ente schaut von der falschen Seite hinein.“
- **Dank:** „Wunderbar! Jetzt sehe ich sogar, wo ich es vergessen hatte.“
- **Danach:** „Ich sehe alles, sogar die Enten auf der Insel. Danke nochmal!“

### 6. Der Drachen bei den Schafen
- **Person:** Jonas (Kind) · **Ziel:** Schafwiese am Burgberg
- **Bitte:** „Mein Drachen ist abgehauen! Er ist bis zum Burgberg geflogen, zur Wiese mit den Schafen. Holst du ihn mir zurück?“
- **Erinnerung:** „Der Drachen liegt auf der Schafwiese am Burgberg.“
- **Am Ziel (Einblendung):** „Ein Schaf hat am Schwanz geknabbert, sonst ist alles heil. Zurück zu Jonas!“
- **Dank:** „Da ist er ja! Der Schwanz ist kürzer, jetzt fliegt er bestimmt schneller.“
- **Danach:** „Er fliegt wieder. Ich halte jetzt mit beiden Händen fest!“

## Wurzelburg

### 1. Die Laterne an der Höhle
- **Person:** Frau Moos · **Ziel:** Tropfsteinhöhle
- **Bitte:** „Ich habe meine Laterne an der Tropfsteinhöhle stehen lassen. Heute Abend zähle ich die Rehe, da brauche ich Licht. Holst du sie mir?“
- **Erinnerung:** „Die Laterne steht vor der Tropfsteinhöhle.“
- **Am Ziel (Einblendung):** „Die Laterne brennt sogar noch. Zurück zu Frau Moos!“
- **Dank:** „Danke dir! Die Rehe freuen sich auch, die mögen es gemütlich.“
- **Danach:** „Heute waren es acht Rehe. Oder eines, das sehr schnell ist.“

### 2. Fussel am Strand
- **Person:** Herr Anker · **Ziel:** Westende des Strands
- **Bitte:** „Mein Hund Fussel ist kein Seehund, aber er glaubt es. Er ist bestimmt wieder am Strand. Bringst du ihn mir zurück?“
- **Erinnerung:** „Fussel ist sicher am Strand und schaut aufs Wasser.“
- **Am Ziel (Einblendung):** „Fussel schüttelt sich, jetzt bist du auch nass. Er kommt mit.“
- **Dank:** „Fussel! Du riechst nach Algen. Danke fürs Zurückbringen!“
- **Danach:** „Fussel träumt jetzt vom Meer. Danke nochmal!“

### 3. Pfote auf der Kirmes
- **Person:** Mila (Kind) · **Ziel:** Mandelbude auf der Kirmes
- **Bitte:** „Meine Katze Pfote ist weg! Sie liebt den Duft von gebrannten Mandeln. Ob sie auf der Kirmes ist?“
- **Erinnerung:** „Pfote ist bestimmt bei den gebrannten Mandeln auf der Kirmes.“
- **Am Ziel (Einblendung):** „Pfote sitzt vor der Bude und hat Zucker am Bart. Bring sie Mila!“
- **Dank:** „Pfote! Du klebst ja überall. Danke, dass du sie gefunden hast!“
- **Danach:** „Pfote putzt sich seit einer Stunde. Danke nochmal!“

### 4. Hämmer für den Steinmetz
- **Person:** Herr Schnur · **Ziel:** Steinmetz im Steinbruch
- **Bitte:** „Uff, dieses Paket ist schwer. Es soll zum Steinmetz im Steinbruch. Du siehst kräftig aus. Bringst du es hin?“
- **Erinnerung:** „Das Paket gehört zum Steinmetz im Steinbruch.“
- **Am Ziel (Einblendung):** „Paket abgegeben! Kein Wunder, dass es schwer war: lauter Hämmer.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Danke nochmal! Meine Arme sind wieder gleich lang.“

### 5. Ein Brief an die Waldschule
- **Person:** Frau Siegel · **Ziel:** Hof der Waldschule
- **Bitte:** „Dieser Brief ist für die Waldschule. Auf dem Umschlag steht ‚Eilt sehr‘, und das steht da seit Montag. Bringst du ihn hin?“
- **Erinnerung:** „Der Brief muss auf den Hof der Waldschule.“
- **Am Ziel (Einblendung):** „Brief abgegeben! Darin war die Einladung zum Waldfest.“
- **Dank:** keine Rückkehr nötig
- **Danach:** „Danke nochmal! Jetzt eilt nichts mehr.“

### 6. Der Eimer auf dem Badesteg
- **Person:** Ole (Kind) · **Ziel:** Badesteg
- **Bitte:** „Ich baue die größte Sandburg am ganzen See! Aber mein Eimer steht noch vorne auf dem Badesteg. Holst du ihn mir?“
- **Erinnerung:** „Der Eimer steht vorne auf dem Badesteg.“
- **Am Ziel (Einblendung):** „Im Eimer sitzt ein kleiner Krebs. Du setzt ihn ins Wasser und nimmst den Eimer mit.“
- **Dank:** „Super, danke! Du darfst in der Burg wohnen, wenn sie fertig ist.“
- **Danach:** „Die Burg hat jetzt vier Türme. Danke nochmal!“
