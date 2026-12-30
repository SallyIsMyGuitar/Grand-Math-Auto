// QM-E3: Misst die Aufgabenvielfalt aller angebotenen Missionsrezepte (Lehrkräfte, Personen, Markt, Zugangsrätsel).
// Aufruf: node scripts/aufgabenvielfalt.mjs [--seeds=200] [--rezept=<Teil der ID>] [--seed=<Präfix>] [--bericht=<Datei.json>]
// --teil=1/4 misst nur jedes vierte Rezept (vier Läufe nebeneinander).
// Je Rezept und Größe (3, 5, 10): Missionen mit mathematisch gleicher Aufgabe (rechenkern), Missionen mit derselben
// Aufgabenvariante mehr als nötig oft, Zahl verschiedener Varianten je Mission. Reine Messung, verändert nichts.
// AM-1: dazu Aufträge mit doppeltem Aufgabentyp (Familie und Variante), davon vermeidbar (der Vorrat des Rezepts hätte
// gereicht) und Aufträge mit demselben Typ direkt nacheinander.
// --sitzungen=N misst stattdessen N Spielsitzungen je Welt: 8 Aufträge nacheinander über den MissionController (Lehrkräfte
// Stufe 1 mit 5 Aufgaben, jeder vierte Auftrag ein Zugangsrätsel) und zählt Aufgaben, deren Rechnung unter den letzten 30
// gestellten schon vorkam.
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wert = (name, sonst) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? sonst;
const seeds = Number(wert('seeds', '200'));
const filter = wert('rezept', '');
const praefix = wert('seed', 'vielfalt');
const bericht = wert('bericht', '');
const sitzungen = Number(wert('sitzungen', '0'));
const [teil, teile] = wert('teil', '1/1').split('/').map(Number);

const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const m = await server.ssrLoadModule('/src/missions/index.ts');
  const { rechenkern } = await server.ssrLoadModule('/src/math/rechenkern.ts');
  const { generateTask } = await server.ssrLoadModule('/src/math/registry.ts');
  const { entryMatches, minVernetzend } = await server.ssrLoadModule('/src/missions/pool.ts');
  const { einkleiden } = await server.ssrLoadModule('/src/missions/szenen/index.ts');
  const typ = (t) => `${t.generatorId}|${t.variant}`;
  const typenJeEintrag = new Map();
  /** Erreichbare Aufgabentypen eines Pooleintrags, unabhängig von der Auswahl aus 600 eigenen Seeds bestimmt. */
  const typenVon = (e, stage) => {
    const k = JSON.stringify([e, stage]);
    if (!typenJeEintrag.has(k)) {
      const typen = new Set();
      for (let i = 0; i < 600; i++) {
        if (e.variants && typen.size === e.variants.length) break;
        const t = generateTask(e.generatorId, e.generatorLevel, `vorrat-${i}`, stage);
        if (!entryMatches(e, t)) continue;
        const x = e.szene === undefined ? t : einkleiden(t, e.szene);
        if (x) typen.add(typ(x));
      }
      typenJeEintrag.set(k, typen);
    }
    return typenJeEintrag.get(k);
  };
  /** Reicht der Vorrat für n verschiedene Typen, auch mit der Vernetzungsquote (E-01b)? */
  const vorratReicht = (r, n) => {
    const alle = new Set(r.pool.flatMap((e) => [...typenVon(e, r.stage)]));
    const v = new Set(r.pool.filter((e) => e.vernetzend).flatMap((e) => [...typenVon(e, r.stage)]));
    return alle.size >= n && (v.size === 0 || v.size >= minVernetzend(n));
  };
  const weltVon = (id) => ['termstadt', 'achsenburg', 'wurzelburg'].find((w) => id.includes(w)) ?? 'zahlenheim';

  if (sitzungen > 0) {
    const { zugangsRezepte } = await server.ssrLoadModule('/src/missions/zugang.ts');
    const { createRandom } = await server.ssrLoadModule('/src/math/random.ts');
    const alle = [...m.missionRecipes, ...zugangsRezepte];
    for (const welt of ['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg']) {
      const lehrkraefte = m.missionRecipes.filter((r) => r.offered && r.stage === 1 && r.awardsStar !== false && weltVon(r.id) === welt);
      const raetsel = zugangsRezepte.filter((r) => weltVon(r.id) === welt);
      const z = { welt, lehrkraefte: lehrkraefte.length, sitzungen, mitWiederholung: 0, aufgaben: 0, wiederholt: 0, vermeidbarDoppelt: 0, nacheinander: 0 };
      const beispiele = new Map();
      for (let s = 0; s < sitzungen; s++) {
        const zufall = createRandom(`${praefix}-sitzung-${welt}-${s}`);
        let n = 0;
        const c = new m.MissionController({ recipes: alle, createSeed: () => `${praefix}-${welt}-${s}-${n++}` });
        const gestellt = [];
        let wiederholt = 0;
        for (let a = 0; a < 8; a++) {
          const r = zufall.pick(a % 4 === 3 ? raetsel : lehrkraefte);
          const erg = c.accept(r.providerId, { recipeId: r.id, size: 5 });
          if (!erg.ok) throw new Error(`${r.id}: ${erg.detail}`);
          const tasks = c.state.mission.tasks.map((t) => t.task);
          if (new Set(tasks.map(typ)).size < tasks.length && vorratReicht(r, tasks.length)) z.vermeidbarDoppelt++;
          while (c.state.status === 'active') {
            const t = c.state.mission.tasks[c.state.mission.currentIndex].task;
            const kern = rechenkern(t);
            if (gestellt.slice(-30).some((g) => g.kern === kern)) {
              wiederholt++;
              beispiele.set(typ(t), (beispiele.get(typ(t)) ?? 0) + 1);
            }
            if (gestellt.at(-1)?.typ === typ(t)) z.nacheinander++;
            gestellt.push({ kern, typ: typ(t) });
            for (let h = 0; h < 3; h++) c.update(m.requestHelp(c.state));
            c.update(m.nextTask(m.skipTask(c.state)));
          }
          c.update(m.returnToWorld(c.state));
        }
        z.aufgaben += gestellt.length;
        z.wiederholt += wiederholt;
        if (wiederholt > 0) z.mitWiederholung++;
      }
      console.log(JSON.stringify(z), [...beispiele].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, k]) => `${t} ${k}-mal`).join(', '));
    }
  }

  const zeilen = [];
  for (const r of (sitzungen > 0 ? [] : m.missionRecipes).filter((x) => x.offered && x.id.includes(filter)).filter((_, i) => i % teile === teil - 1)) {
    for (const n of r.fixedSize ? [r.fixedSize] : [3, 5, 10]) {
      const def = m.missionDefinition(r, n);
      const z = { rezept: r.id, stufe: r.stage, groesse: n, missionen: seeds, mitWiederholung: 0, wiederholungen: 0, variantenMittel: 0, haeufigsteVariante: 0, typDoppelt: 0, vermeidbar: 0, nacheinander: 0, fehler: 0 };
      const reicht = vorratReicht(r, n);
      for (let s = 0; s < seeds; s++) {
        let tasks;
        try {
          tasks = m.generateMissionTasks(def, `${praefix}-${s}`);
        } catch {
          z.fehler++;
          continue;
        }
        const kerne = new Set(tasks.map(rechenkern));
        if (kerne.size < n) z.mitWiederholung++;
        z.wiederholungen += n - kerne.size;
        const je = new Map();
        for (const t of tasks) je.set(`${t.generatorId}|${t.variant}`, (je.get(`${t.generatorId}|${t.variant}`) ?? 0) + 1);
        z.variantenMittel += je.size / seeds;
        if (je.size < n) z.typDoppelt++;
        if (je.size < n && reicht) z.vermeidbar++;
        if (tasks.some((t, i) => i > 0 && typ(t) === typ(tasks[i - 1]))) z.nacheinander++;
        z.haeufigsteVariante += Math.max(...je.values()) / seeds;
      }
      z.variantenMittel = Math.round(z.variantenMittel * 100) / 100;
      z.haeufigsteVariante = Math.round(z.haeufigsteVariante * 100) / 100;
      zeilen.push(z);
    }
  }
  for (const n of [3, 5, 10]) {
    const g = zeilen.filter((z) => z.groesse === n);
    if (g.length === 0) continue;
    const summe = (k) => g.reduce((a, z) => a + z[k], 0);
    console.log(`${n} Aufgaben: ${g.length} Rezepte, ${summe('missionen')} Missionen, ${summe('mitWiederholung')} mit Wiederholung, ${summe('fehler')} Fehler, im Mittel ${(summe('variantenMittel') / g.length).toFixed(2)} Varianten, häufigste Variante ${(summe('haeufigsteVariante') / g.length).toFixed(2)}-mal`);
  }
  // AM-1: Aufgabentypen je Welt, getrennt nach Lehrkräften und Personen/Markt.
  const gruppen = new Map();
  for (const z of zeilen) {
    const r = m.missionRecipes.find((x) => x.id === z.rezept);
    const welt = z.rezept.startsWith('npc-') ? 'Personen' : weltVon(z.rezept);
    const k = `${r.awardsStar === false && welt !== 'Personen' ? 'Markt u. a.' : welt}, ${z.groesse} Aufgaben`;
    const g = gruppen.get(k) ?? { auftraege: 0, typDoppelt: 0, vermeidbar: 0, nacheinander: 0 };
    g.auftraege += z.missionen;
    for (const f of ['typDoppelt', 'vermeidbar', 'nacheinander']) g[f] += z[f];
    gruppen.set(k, g);
  }
  if (gruppen.size) console.table(Object.fromEntries(gruppen));
  if (zeilen.length) console.table([...zeilen].sort((a, b) => b.mitWiederholung - a.mitWiederholung).slice(0, 15));
  if (bericht) writeFileSync(bericht, JSON.stringify({ seeds, praefix, zeilen }, null, 1));
} finally {
  await server.close();
}
