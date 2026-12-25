/**
 * IC-1 – Vite-Plugin: legt die Symbole für Browser-Tab und Homebildschirm (art/symbol/, erzeugt mit scripts/symbole.mjs) unter
 * festen Namen neben index.html und bindet sie dort ein. Feste Namen, weil auch die Rechtsseiten darauf verweisen; relative
 * Pfade, damit sie unter dem GitHub-Pages-Projektpfad funktionieren. Einen Ordner public/ gibt es nicht (ASSET_PRODUCTION 3.3).
 */
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { SYMBOL_VERWEISE } from '../src/rechtliches/symbolverweise';

const TYPEN: Record<string, string> = { png: 'image/png', svg: 'image/svg+xml' };
export const SYMBOLDATEIEN = ['favicon.svg', 'favicon-32.png', 'icon-192.png', 'apple-touch-icon.png'] as const;

const lies = (name: string): Buffer => readFileSync(new URL(`../art/symbol/${name}`, import.meta.url));

/** Ersetzt den leeren Platzhalter in index.html durch die Verweise; bricht den Build ab, falls er fehlt. */
export function symboleEinsetzen(html: string): string {
  const platzhalter = '<!-- symbole -->';
  if (!html.includes(platzhalter)) throw new Error(`${platzhalter} in index.html nicht gefunden`);
  return html.replace(platzhalter, SYMBOL_VERWEISE);
}

export function viteSymbole(): Plugin {
  return {
    name: 'gma-symbole',
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => (ctx.path.endsWith('/index.html') ? symboleEinsetzen(html) : html),
    },
    generateBundle() {
      for (const fileName of SYMBOLDATEIEN) this.emitFile({ type: 'asset', fileName, source: lies(fileName) });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = SYMBOLDATEIEN.find((d) => `/${d}` === (req.url ?? '').split('?')[0]);
        if (!name) return next();
        res.setHeader('Content-Type', TYPEN[name.split('.').pop()!]!);
        res.end(lies(name));
      });
    },
  };
}
