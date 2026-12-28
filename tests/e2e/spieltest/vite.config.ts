// Build des Spieltests: Testschnittstelle wie im E2E-Build (Positionen lesen, Teleport), Inhalte wie im ausgelieferten Spiel.
import { fileURLToPath } from 'node:url';
import { defineConfig, type UserConfig } from 'vite';
import basis from '../../../vite.config';
import { DIST } from './einstellungen';

const KATALOG = fileURLToPath(new URL('./regulaererKatalog.ts', import.meta.url));

export default defineConfig((umgebung) => {
  const c = (basis as unknown as (u: typeof umgebung) => UserConfig)({ ...umgebung, mode: 'e2e' });
  return {
    ...c,
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    plugins: [
      { name: 'gma-spieltest-katalog', enforce: 'pre', resolveId: (id: string) => (/(^|\/)testing\/fixtureMissions(\.ts)?$/.test(id) ? KATALOG : null) },
      ...(c.plugins ?? []),
    ],
    build: { ...c.build, outDir: DIST, emptyOutDir: true, rolldownOptions: { ...c.build?.rolldownOptions, input: { main: 'index.html' } } },
  };
});
