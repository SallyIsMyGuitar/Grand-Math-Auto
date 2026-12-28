// Frau Zufall in Termstadt: Kenngrößen (M07-DAT-01, GW7-39), Stichproben, Aussagekraft und manipulative Darstellungen
// (M07-DAT-02, GW7-40, EZ7-03, EZ7-04).
// Das fehlerhafte amtliche Beispiel zum Zentralwert wird nicht verwendet (docs/mathe/CURRICULUM_TERMSTADT.md, Quellenbefund).

import type { TabelleFigure } from '../../types';
import type { RandomSource } from '../../random';
import { LB7, aussagen, dez, dezK, eine, m07, optionen, r, satz, schritt, tip } from './helpers';
import type { Aussage, ZwDraft } from './helpers';
import { shuffle } from '../helpers';

interface Reihe {
  readonly id: string;
  readonly text: string;
  readonly einheit: string | null;
  readonly min: number;
  readonly max: number;
}

const REIHEN: readonly Reihe[] = [
  { id: 'weitsprung', text: 'Beim Zielwerfen erreicht eine Gruppe diese Punktzahlen', einheit: null, min: 2, max: 20 },
  { id: 'schulweg', text: 'So viele Minuten dauert der Schulweg einiger Jugendlicher', einheit: 'min', min: 4, max: 30 },
  { id: 'temperatur', text: 'Das sind die Mittagstemperaturen einiger Tage in °C', einheit: '°C', min: 8, max: 28 },
  { id: 'groesse', text: 'Das sind die Körpergrößen einer Gruppe in cm', einheit: 'cm', min: 148, max: 172 },
  { id: 'buecher', text: 'So viele Bücher haben einige Jugendliche im letzten Jahr gelesen', einheit: null, min: 0, max: 15 },
];

const liste = (w: readonly number[]): string => w.join('; ');
const sortiert = (w: readonly number[]): number[] => [...w].sort((a, b) => a - b);
const mitEinheit = (x: string, q: Reihe): string => (q.einheit === null ? x : `${x} ${q.einheit}`);

function werte(rand: RandomSource, q: Reihe, n: number): number[] {
  return Array.from({ length: n }, () => rand.int(q.min, q.max));
}

function modalwert(rand: RandomSource): ZwDraft {
  for (;;) {
    const q = rand.pick(REIHEN);
    const m = rand.int(q.min, q.max);
    const rest = werte(rand, q, 5);
    const w = shuffle([m, m, m, ...rest], rand);
    const h = (x: number): number => w.filter((y) => y === x).length;
    if (w.some((x) => x !== m && h(x) >= h(m))) continue;
    return {
      variant: 'modalwert',
      params: { reihe: q.id, werte: w, einheit: q.einheit },
      prompt: `${q.text}: ${liste(w)}. Bestimme den Modalwert.`,
      antwort: { art: 'zahl', wert: m },
      hint1: tip('Der Modalwert ist der Wert, der am häufigsten vorkommt.'),
      hint2: tip('Zähle, wie oft jeder Wert vorkommt. Eine sortierte Liste hilft dabei.'),
      solution: [satz(`Sortiert: ${liste(sortiert(w))}.`), satz(`Der Wert ${m} kommt mit ${h(m)}-mal am häufigsten vor. Der Modalwert ist ${mitEinheit(String(m), q)}.`)],
    };
  }
}

function spannweite(rand: RandomSource): ZwDraft {
  for (;;) {
    const q = rand.pick(REIHEN);
    const w = werte(rand, q, 7);
    const s = sortiert(w);
    const sp = s[6]! - s[0]!;
    if (sp < 3) continue;
    return {
      variant: 'spannweite',
      params: { reihe: q.id, werte: w, einheit: q.einheit },
      prompt: `${q.text}: ${liste(w)}. Bestimme die Spannweite.`,
      antwort: { art: 'zahl', wert: sp },
      hint1: tip('Suche den größten und den kleinsten Wert.'),
      hint2: tip('Die Spannweite ist der Unterschied zwischen dem größten und dem kleinsten Wert.'),
      solution: [satz(`Größter Wert: ${s[6]}, kleinster Wert: ${s[0]}.`), schritt('Spannweite:', `${s[6]} - ${s[0]} = ${sp}`)],
    };
  }
}

function mittel(rand: RandomSource): ZwDraft {
  for (;;) {
    const q = rand.pick(REIHEN.filter((x) => x.id !== 'groesse'));
    const n = rand.pick([4, 5, 5, 6, 8]);
    const w = werte(rand, q, n);
    const sum = w.reduce((a, b) => a + b, 0);
    const m = r(sum, n);
    if (![1, 2, 4, 5].includes(m.d) || new Set(w).size < 3) continue;
    return {
      variant: 'arithmetisches-mittel',
      params: { reihe: q.id, werte: w, einheit: q.einheit },
      prompt: `${q.text}: ${liste(w)}. Berechne das arithmetische Mittel.`,
      antwort: { art: 'dezimal', wert: m },
      hint1: tip('Addiere zuerst alle Werte.'),
      hint2: tip(`Dividiere die Summe durch die Anzahl der Werte. Es sind ${n} Werte.`),
      solution: [schritt('Summe:', `${w.join(' + ')} = ${sum}`), schritt('Durch die Anzahl dividieren:', `${sum} : ${n} = ${dezK(m)}`), satz(`Das arithmetische Mittel beträgt ${mitEinheit(dez(m), q)}.`)],
    };
  }
}

function zentralwert(rand: RandomSource, gerade: boolean): ZwDraft {
  for (;;) {
    const q = rand.pick(REIHEN);
    const n = gerade ? rand.pick([6, 8]) : rand.pick([5, 7, 9]);
    const w = werte(rand, q, n);
    const s = sortiert(w);
    const k = Math.floor(n / 2);
    const z = gerade ? r(s[k - 1]! + s[k]!, 2) : r(s[k]!);
    // Der mittlere Wert der unsortierten Liste soll nicht zufällig richtig sein.
    if (new Set(w).size < 4 || (gerade ? s[k - 1] === s[k] : w[k] === s[k])) continue;
    return {
      variant: gerade ? 'zentralwert-gerade-anzahl' : 'zentralwert',
      params: { reihe: q.id, werte: w, einheit: q.einheit },
      prompt: `${q.text}: ${liste(w)}. Bestimme den Zentralwert.`,
      antwort: { art: 'dezimal', wert: z },
      hint1: tip('Ordne die Werte zuerst der Größe nach.'),
      hint2: tip(gerade ? `Bei ${n} Werten gibt es zwei mittlere Werte. Der Zentralwert liegt genau in der Mitte zwischen ihnen.` : `Bei ${n} Werten steht der Zentralwert an der ${k + 1}. Stelle der geordneten Liste.`),
      solution: gerade
        ? [satz(`Geordnet: ${liste(s)}.`), schritt('Mitte der beiden mittleren Werte:', `(${s[k - 1]} + ${s[k]}) : 2 = ${dezK(z)}`), satz(`Der Zentralwert ist ${mitEinheit(dez(z), q)}.`)]
        : [satz(`Geordnet: ${liste(s)}.`), satz(`In der Mitte steht ${s[k]}. Der Zentralwert ist ${mitEinheit(dez(z), q)}.`)],
    };
  }
}

const HAEUFIG = [
  { id: 'geschwister', spalte: 'Anzahl der Geschwister', wer: 'Personen', start: 0, schritt: 1 },
  { id: 'noten', spalte: 'Note', wer: 'Arbeiten', start: 1, schritt: 1 },
  { id: 'tore', spalte: 'Tore je Spiel', wer: 'Spiele', start: 0, schritt: 1 },
  { id: 'medien', spalte: 'Ausgeliehene Bücher', wer: 'Personen', start: 1, schritt: 1 },
] as const;

function haeufigkeitstabelle(rand: RandomSource): ZwDraft {
  for (;;) {
    const q = rand.pick(HAEUFIG);
    const x = [0, 1, 2, 3, 4].map((i) => q.start + i * q.schritt);
    const h = x.map(() => rand.int(1, 7));
    const n = h.reduce((a, b) => a + b, 0);
    const sum = x.reduce((a, v, i) => a + v * h[i]!, 0);
    const m = r(sum, n);
    if (![1, 2, 4, 5].includes(m.d) || ![10, 12, 16, 20, 25].includes(n)) continue;
    const figure: TabelleFigure = { kind: 'tabelle', spalten: [q.spalte, ...x.map(String)], zeilen: [[`Anzahl der ${q.wer}`, ...h.map(String)]] };
    return {
      variant: 'mittel-haeufigkeitstabelle',
      params: { kontext: q.id, x, h },
      prompt: 'Die Häufigkeitstabelle zeigt das Ergebnis einer Erhebung. Berechne das arithmetische Mittel.',
      figure,
      antwort: { art: 'dezimal', wert: m },
      hint1: tip('Jeder Wert kommt so oft vor, wie seine Häufigkeit angibt. Multipliziere Wert und Häufigkeit.'),
      hint2: tip(`Dividiere die Summe der Produkte durch die Gesamtzahl. Es sind insgesamt ${n} ${q.wer}.`),
      solution: [schritt('Summe aller Werte:', `${x.map((v, i) => `${v} \\cdot ${h[i]}`).join(' + ')} = ${sum}`), schritt('Gesamtzahl:', `${h.join(' + ')} = ${n}`), schritt('Arithmetisches Mittel:', `${sum} : ${n} = ${dezK(m)}`)],
    };
  }
}

function fehlenderWert(rand: RandomSource): ZwDraft {
  for (;;) {
    const q = rand.pick(REIHEN.filter((x) => x.id !== 'groesse'));
    const n = rand.pick([4, 5]);
    const w = werte(rand, q, n);
    const sum = w.reduce((a, b) => a + b, 0);
    if (sum % n !== 0) continue;
    const m = sum / n;
    const fehlt = w[n - 1]!;
    const bekannt = w.slice(0, -1);
    const s = sum - fehlt;
    return {
      variant: 'fehlender-wert',
      params: { reihe: q.id, bekannt, m, einheit: q.einheit },
      prompt: `${q.text}: ${liste(bekannt)} und ein weiterer Wert. Das arithmetische Mittel aller ${n} Werte ist ${m}. Berechne den fehlenden Wert.`,
      antwort: { art: 'zahl', wert: fehlt },
      hint1: tip('Aus Mittelwert und Anzahl kannst du die Summe aller Werte berechnen.'),
      hint2: tip('Die Summe aller Werte ist:', `${n} \\cdot ${m} = ${sum}`),
      solution: [schritt('Summe aller Werte:', `${n} \\cdot ${m} = ${sum}`), schritt('Summe der bekannten Werte:', `${bekannt.join(' + ')} = ${s}`), schritt('Fehlender Wert:', `${sum} - ${s} = ${fehlt}`)],
    };
  }
}

// ---------------------------------------------------------------------------------------------------------------------

const STICHPROBEN: readonly { frage: string; gut: string; schlecht: readonly string[]; grund: string }[] = [
  { frage: 'Eine Schule mit 600 Jugendlichen will das Lieblingsessen in der Mensa ermitteln.', gut: 'aus jeder Klasse 4 ausgeloste Jugendliche', schlecht: ['alle Jugendlichen der Klasse 7a', 'die ersten 30 in der Schlange am Pizzatag', 'alle Mitglieder der Koch-AG'], grund: 'Alle Klassen sind vertreten und das Los entscheidet.' },
  { frage: 'Eine Stadt will wissen, wie oft die Einwohnerinnen und Einwohner Bus fahren.', gut: '500 ausgeloste Personen aus dem Einwohnerverzeichnis', schlecht: ['500 Personen an der Bushaltestelle', '500 Personen im Parkhaus', 'alle Beschäftigten des Busunternehmens'], grund: 'Jede Person hat die gleiche Chance, befragt zu werden.' },
  { frage: 'Ein Verlag fragt, wie viele Bücher Jugendliche im Monat lesen.', gut: 'ausgeloste Jugendliche aus verschiedenen Schulen und Klassen', schlecht: ['Jugendliche in der Stadtbibliothek', 'Jugendliche bei einer Lesenacht', 'die Kinder der Angestellten des Verlags'], grund: 'Vielleser und Wenigleser haben die gleiche Chance, befragt zu werden.' },
  { frage: 'Ein Betrieb will prüfen, wie viele der 10 000 Schrauben eines Tages fehlerhaft sind.', gut: '200 Schrauben, über den ganzen Tag zufällig entnommen', schlecht: ['die ersten 200 Schrauben am Morgen', '200 Schrauben von einer einzigen Maschine', '5 Schrauben, die auffällig glänzen'], grund: 'Die Auswahl ist zufällig, groß genug und über den Tag verteilt.' },
  { frage: 'Eine Zeitung will wissen, welche Sportart in der Region am beliebtesten ist.', gut: '800 zufällig ausgewählte Personen aus der ganzen Region', schlecht: ['800 Personen im Fußballstadion', 'alle Mitglieder des Schwimmvereins', '800 Personen vor der Eissporthalle'], grund: 'Die Befragten sind nicht schon wegen einer Sportart am Ort.' },
  { frage: 'Der Elternbeirat möchte wissen, wie lange der Schulweg an der Schule dauert.', gut: 'aus jeder Jahrgangsstufe gleich viele ausgeloste Jugendliche', schlecht: ['alle, die mit dem Zug kommen', 'die 20, die morgens als Erste da sind', 'alle, die in derselben Straße wohnen'], grund: 'Jugendliche mit kurzen und langen Wegen haben die gleiche Chance.' },
  { frage: 'Ein Schwimmbad will wissen, wie zufrieden seine Gäste sind.', gut: 'an verschiedenen Tagen und Uhrzeiten jeder 20. Gast', schlecht: ['alle Gäste mit Jahreskarte', '50 Gäste an einem einzigen Vormittag', 'alle, die sich an der Kasse beschweren'], grund: 'Die Auswahl hängt nicht von der Meinung ab und verteilt sich auf viele Zeiten.' },
  { frage: 'Ein Obsthof will den Anteil fauler Äpfel in 80 vollen Kisten schätzen.', gut: 'aus jeder Kiste 5 zufällig gezogene Äpfel', schlecht: ['alle Äpfel aus der obersten Kiste', 'aus jeder Kiste die 5 schönsten Äpfel', '10 Äpfel, die auf dem Boden liegen'], grund: 'Jede Kiste ist vertreten und der Zufall entscheidet.' },
  { frage: 'Eine Gemeinde fragt, ob ein neuer Spielplatz gebaut werden soll.', gut: '300 ausgeloste Personen aller Altersgruppen', schlecht: ['300 Eltern vor dem Kindergarten', 'alle Mitglieder des Seniorenclubs', 'die Kinder auf dem alten Spielplatz'], grund: 'Alle Altersgruppen haben die gleiche Chance, befragt zu werden.' },
  { frage: 'Die Schülerzeitung will wissen, wie viel Zeit Jugendliche der Schule am Handy verbringen.', gut: '100 ausgeloste Jugendliche der ganzen Schule', schlecht: ['alle Mitglieder der Computer-AG', '100 Personen, die auf eine Online-Umfrage antworten', 'nur die Klassen der Jahrgangsstufe 5'], grund: 'Alle Jugendlichen der Schule haben die gleiche Chance, ausgelost zu werden.' },
  { frage: 'Ein Radiosender will die beliebteste Musikrichtung in Bayern ermitteln.', gut: '1000 zufällig ausgewählte Personen aus ganz Bayern', schlecht: ['1000 Personen auf einem Rockkonzert', 'alle, die beim Sender anrufen', 'alle Mitglieder einer Blaskapelle'], grund: 'Die Befragten wurden nicht wegen einer Musikrichtung ausgewählt.' },
  { frage: 'Eine Bäckerei will das mittlere Gewicht ihrer 2000 Semmeln prüfen.', gut: '100 Semmeln, zufällig aus allen Blechen entnommen', schlecht: ['alle Semmeln vom ersten Blech', 'die 100 größten Semmeln', '3 Semmeln aus der Auslage'], grund: 'Alle Bleche kommen vor und die Größe spielt bei der Auswahl keine Rolle.' },
];

function stichprobe(rand: RandomSource): ZwDraft {
  const s = rand.pick(STICHPROBEN);
  return {
    variant: 'stichprobe-waehlen',
    params: { frage: s.frage },
    prompt: `${s.frage} Wähle die repräsentative Stichprobe aus.`,
    antwort: { art: 'auswahl', optionen: optionen(s.gut, s.schlecht) },
    hint1: tip('Eine repräsentative Stichprobe ist ein verkleinertes Bild der Gesamtheit.'),
    hint2: tip('Frage dich bei jeder Auswahl: Wird eine Gruppe bevorzugt oder vergessen?'),
    solution: [satz(s.grund), satz(`Repräsentativ ist: ${s.gut}.`)],
  };
}

const STICHPROBE_WAHR: readonly Aussage[] = [
  ['Eine repräsentative Stichprobe ist ein verkleinertes Bild der Gesamtheit.', 'Wichtige Merkmale kommen in gleichen Anteilen vor.'],
  ['Eine zufällige Auswahl hilft, dass keine Gruppe bevorzugt wird.', 'Jede Person hat die gleiche Chance.'],
  ['Aus einer repräsentativen Stichprobe kann man auf die Gesamtheit schließen.', 'Dafür wird sie erhoben.'],
  ['Eine sehr kleine Stichprobe kann ein falsches Bild ergeben.', 'Einzelne ungewöhnliche Antworten fallen stark ins Gewicht.'],
  ['Auch eine große Stichprobe kann ein falsches Bild ergeben.', 'Zum Beispiel, wenn nur eine bestimmte Gruppe befragt wird.'],
  ['Alle Personen der Gesamtheit sollen die gleiche Chance haben, ausgewählt zu werden.', 'Dann wird keine Gruppe bevorzugt.'],
  ['Wer nur im Stadion fragt, bekommt zum Thema Sport ein verzerrtes Ergebnis.', 'Dort trifft man vor allem Sportfans.'],
  ['Eine Stichprobe ist ein Teil der Gesamtheit.', 'Es werden nicht alle befragt oder geprüft.'],
  ['Zwei Stichproben aus derselben Gesamtheit können verschiedene Ergebnisse liefern.', 'Durch den Zufall werden andere Personen ausgewählt.'],
  ['Das Ergebnis einer Stichprobe ist eine Schätzung für die Gesamtheit.', 'Den genauen Wert kennt man erst, wenn alle befragt sind.'],
  ['Bei freiwilligen Umfragen im Internet sind oft nicht alle Gruppen passend vertreten.', 'Manche Gruppen nehmen seltener teil.'],
];
const STICHPROBE_FALSCH: readonly Aussage[] = [
  ['Eine Stichprobe ist immer repräsentativ, wenn sie groß genug ist.', 'Auch eine große Stichprobe kann eine Gruppe bevorzugen.'],
  ['Für eine repräsentative Stichprobe muss man alle befragen.', 'Dann wäre es keine Stichprobe, sondern die Gesamtheit.'],
  ['Am besten befragt man nur die eigenen Freunde.', 'Freunde sind keine zufällige Auswahl.'],
  ['Wer freiwillig antwortet, vertritt immer die Meinung aller.', 'Oft antworten nur Personen mit besonders starkem Interesse.'],
  ['Der Ort der Befragung spielt keine Rolle.', 'Am Stadion trifft man zum Beispiel vor allem Sportfans.'],
];

const stichprobeAussage = (rand: RandomSource): ZwDraft =>
  aussagen(rand, { variant: 'stichprobe-aussage', thema: 'Es geht um Stichproben.', wahr: STICHPROBE_WAHR, falsch: STICHPROBE_FALSCH, gesucht: 'wahr', hint1: 'Repräsentativ bedeutet: Die Stichprobe spiegelt die Gesamtheit wider.', hint2: 'Wichtig sind die zufällige Auswahl und eine ausreichende Größe.' });

function ausreisser(rand: RandomSource): ZwDraft {
  const [text, basis, gross] = rand.pick([
    ['In einer kleinen Firma verdienen fünf Beschäftigte im Monat (in €)', [2600, 2700, 2800, 2900], [9000, 12000, 15000]],
    ['Fünf Jugendliche bekommen im Monat Taschengeld (in €)', [18, 20, 22, 24], [100, 120, 150]],
    ['Fünf Freunde brauchen für den Schulweg (in min)', [6, 8, 9, 10], [60, 70, 75]],
    ['Fünf Jugendliche haben im Sommer so viele Bücher gelesen', [1, 2, 3, 4], [30, 40, 45]],
  ] as const);
  const g = rand.pick(gross);
  const w = shuffle([...basis, g], rand);
  const sum = w.reduce((a, b) => a + b, 0);
  return {
    variant: 'ausreisser',
    params: { werte: w },
    prompt: `${text}: ${liste(w)}. Wähle aus: Welche Kenngröße beschreibt einen typischen Wert am besten?`,
    antwort: { art: 'auswahl', optionen: optionen('der Zentralwert, denn er wird vom sehr großen Wert kaum beeinflusst', ['das arithmetische Mittel, denn es ist immer am genauesten', 'die Spannweite, denn sie nutzt den größten Wert', 'der größte Wert, denn er fällt am meisten auf']) },
    hint1: tip('Ein Wert ist viel größer als die anderen. Welche Kenngröße verändert er stark?'),
    hint2: tip('Berechne arithmetisches Mittel und Zentralwert und vergleiche sie mit den Werten der Liste.'),
    solution: [schritt('Arithmetisches Mittel:', `${sum} : 5 = ${dezK(r(sum, 5))}`), satz(`Vier der fünf Werte liegen unter dem arithmetischen Mittel. Der Zentralwert ${basis[2]} liegt mitten unter den üblichen Werten.`)],
  };
}

function mittelAenderung(rand: RandomSource): ZwDraft {
  for (;;) {
    const n = rand.pick([4, 5, 9]);
    const m = rand.int(5, 20);
    const neu = rand.int(m + 5, m + 60);
    if ((n * m + neu) % (n + 1) !== 0) continue;
    const m2 = (n * m + neu) / (n + 1);
    return {
      variant: 'mittel-mit-neuem-wert',
      params: { n, m, neu },
      prompt: `${n} Werte haben das arithmetische Mittel ${m}. Der Wert ${neu} kommt dazu. Berechne das neue arithmetische Mittel.`,
      antwort: { art: 'zahl', wert: m2 },
      hint1: tip('Berechne zuerst die Summe der alten Werte.'),
      hint2: tip(`Die Summe der ${n} Werte ist ${n} · ${m} = ${n * m}. Jetzt sind es ${n + 1} Werte.`),
      solution: [schritt('Alte Summe:', `${n} \\cdot ${m} = ${n * m}`), schritt('Neue Summe:', `${n * m} + ${neu} = ${n * m + neu}`), schritt('Neues arithmetisches Mittel:', `${n * m + neu} : ${n + 1} = ${m2}`), satz(`Ein einzelner großer Wert hebt das arithmetische Mittel von ${m} auf ${m2}.`)],
    };
  }
}

function achseGekuerzt(rand: RandomSource): ZwDraft {
  const e = rand.pick([5, 10, 20, 50]);
  const start = e * rand.int(8, 19);
  const a = rand.int(1, 3);
  const k = rand.pick([2, 3, 4]);
  const [x, y] = [start + a * e, start + a * k * e];
  const [firma, ding] = rand.pick([['Eine Firma', 'verkaufte Geräte'], ['Ein Verein', 'Mitglieder'], ['Eine App', 'Downloads'], ['Ein Kino', 'Besucher']] as const);
  return {
    variant: 'gekuerzte-achse',
    params: { start, x, y, ding },
    prompt: `${firma} zeigt in einem Säulendiagramm die Anzahl „${ding}“: im letzten Jahr ${x}, in diesem Jahr ${y}. Die Hochachse beginnt aber erst bei ${start}. Berechne, wievielmal so hoch die zweite Säule gezeichnet ist wie die erste.`,
    antwort: { art: 'zahl', wert: k },
    hint1: tip(`Die gezeichnete Säule beginnt bei ${start}, nicht bei 0. Wie hoch ist sie dann?`),
    hint2: tip('Die gezeichneten Höhen entsprechen:', `${x} - ${start} = ${x - start},\\quad ${y} - ${start} = ${y - start}`),
    solution: [schritt('Gezeichnete Höhen:', `${x} - ${start} = ${x - start},\\quad ${y} - ${start} = ${y - start}`), schritt('Vergleich:', `${y - start} : ${x - start} = ${k}`), satz(`Die zweite Säule ist ${k}-mal so hoch gezeichnet. In Wirklichkeit ist der Wert nur um ${y - x} gestiegen. Das Diagramm täuscht.`)],
  };
}

const TRICK_WAHR: readonly Aussage[] = [
  ['Beginnt die Hochachse nicht bei 0, wirken Unterschiede größer.', 'Der untere Teil der Säulen fehlt.'],
  ['Ungleiche Abstände auf der Rechtsachse können einen Verlauf verfälschen.', 'Eine Kurve wirkt dann steiler oder flacher.'],
  ['Fehlt die Beschriftung der Achsen, kann man die Werte nicht prüfen.', 'Ohne Skala sind keine Werte ablesbar.'],
  ['Werden Bilder in Höhe und Breite verdoppelt, wirkt der Wert viermal so groß.', 'Der Flächeninhalt wird viermal so groß.'],
  ['Zeigt ein Diagramm nur einen kleinen Zeitraum, kann der Eindruck täuschen.', 'Der längere Verlauf kann ganz anders aussehen.'],
  ['Wird die Hochachse stark gestaucht, wirkt eine Kurve flacher.', 'Große Änderungen sehen dann klein aus.'],
  ['Auch ein Diagramm mit richtigen Zahlen kann einen falschen Eindruck vermitteln.', 'Entscheidend ist auch die Darstellung.'],
  ['Zwei Diagramme mit denselben Daten können sehr verschieden wirken.', 'Der Eindruck hängt von der Einteilung der Achsen ab.'],
  ['Schräg von vorn gezeichnete Kreisdiagramme können Anteile verzerren.', 'Vordere Teile wirken größer als gleich große hintere Teile.'],
  ['Fehlt die Angabe, wie viele Personen befragt wurden, ist das Diagramm schwer zu beurteilen.', '50 % können 5 von 10 oder 500 von 1000 Personen sein.'],
];
const TRICK_FALSCH: readonly Aussage[] = [
  ['Ein Diagramm mit genauen Zahlen kann nie täuschen.', 'Auch mit richtigen Zahlen kann die Darstellung täuschen.'],
  ['Es ist egal, bei welchem Wert die Hochachse beginnt.', 'Der Beginn der Achse verändert den Eindruck stark.'],
  ['Bunte Säulen sind immer ein Zeichen für falsche Werte.', 'Farben ändern die Werte nicht.'],
  ['Eine steile Kurve bedeutet immer einen großen Zuwachs.', 'Das hängt von der Einteilung der Achsen ab.'],
  ['Je größer das Diagramm gedruckt ist, desto größer sind die Werte.', 'Entscheidend ist die Skala, nicht die Druckgröße.'],
];

const trickAussage = (rand: RandomSource): ZwDraft =>
  aussagen(rand, { variant: 'diagramm-aussage', thema: 'Diagramme können einen falschen Eindruck vermitteln.', wahr: TRICK_WAHR, falsch: TRICK_FALSCH, gesucht: 'wahr', hint1: 'Achte auf Achsen, Skalen und Bildgrößen.', hint2: 'Frage dich: Verändert sich der Eindruck, obwohl die Zahlen gleich bleiben?' });

export const dat01s7 = m07('M07-DAT-01', LB7.daten, [
  eine(modalwert, spannweite),
  eine(mittel, (rand) => zentralwert(rand, false)),
  eine((rand) => zentralwert(rand, true), haeufigkeitstabelle, fehlenderWert),
]);
export const dat02s7 = m07('M07-DAT-02', LB7.daten, [
  eine(stichprobe, stichprobeAussage),
  eine(ausreisser, trickAussage),
  eine(achseGekuerzt, mittelAenderung),
]);
