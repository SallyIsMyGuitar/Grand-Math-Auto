// QM-E3: Misst die Aufgabenvielfalt aller angebotenen Missionsrezepte (Lehrkräfte, Personen, Markt, Zugangsrätsel).
// Aufruf: node scripts/aufgabenvielfalt.mjs [--seeds=200] [--rezept=<Teil der ID>] [--seed=<Präfix>] [--bericht=<Datei.json>]
// --teil=1/4 misst nur jedes vierte Rezept (vier Läufe nebeneinander).
// Je Rezept und Größe (3, 5, 10): Missionen mit mathematisch gleicher Aufgabe (rechenkern), Missionen mit derselben
// Aufgabenvariante mehr als nötig oft, Zahl verschiedener Varianten je Mission. Reine Messung, verändert nichts.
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
const [teil, teile] = wert('teil', '1/1').split('/').map(Number);

const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const m = await server.ssrLoadModule('/src/missions/index.ts');
  const { rechenkern } = await server.ssrLoadModule('/src/math/rechenkern.ts');
  const zeilen = [];
  for (const r of m.missionRecipes.filter((x) => x.offered && x.id.includes(filter)).filter((_, i) => i % teile === teil - 1)) {
    for (const n of r.fixedSize ? [r.fixedSize] : [3, 5, 10]) {
      const def = m.missionDefinition(r, n);
      const z = { rezept: r.id, stufe: r.stage, groesse: n, missionen: seeds, mitWiederholung: 0, wiederholungen: 0, variantenMittel: 0, haeufigsteVariante: 0, fehler: 0 };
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
  console.table([...zeilen].sort((a, b) => b.mitWiederholung - a.mitWiederholung).slice(0, 15));
  if (bericht) writeFileSync(bericht, JSON.stringify({ seeds, praefix, zeilen }, null, 1));
} finally {
  await server.close();
}
