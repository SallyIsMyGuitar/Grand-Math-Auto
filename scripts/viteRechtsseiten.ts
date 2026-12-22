/**
 * RT-1 – Vite-Plugin: legt die Rechtsseiten (src/rechtliches) und die vollständigen Lizenztexte der ausgelieferten
 * Fremdbestandteile in den Build und stellt sie im Entwicklungsserver bereit. Die Texte stammen aus den installierten Paketen
 * und passen damit immer zur ausgelieferten Version.
 */
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { LIZENZTEXTE, rechtsseiten } from '../src/rechtliches/seiten';

const lies = (pfad: string): string => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8');

/** Holt den Blockkommentar mit `merkmal` aus einer Quelldatei; bricht den Build ab, falls er nach einem Update fehlt. */
function kommentar(pfad: string, merkmal: string): string {
  const block = lies(pfad).match(/\/\*[\s\S]*?\*\//g)?.find((b) => b.includes(merkmal));
  if (!block) throw new Error(`Lizenzhinweis „${merkmal}“ fehlt in ${pfad}`);
  return block
    .replace(/^\/\*[\s*]*|\s*\*\/$/g, '')
    .replace(/^ \* ?/gm, '')
    .trim();
}

export function lizenztexte(): Record<string, string> {
  const ofl = lies('art/schrift/press-start-2p/OFL.txt');
  const oflText = ofl.slice(ofl.indexOf('This Font Software is licensed'));
  const trenner = `\n\n${'-'.repeat(60)}\n`;
  const phaser = [
    lies('node_modules/phaser/LICENSE.md').trim(),
    `Enthalten in Phaser: EventEmitter3\n\n${lies('node_modules/eventemitter3/LICENSE').trim()}`,
    `Enthalten in Phaser: Matter.js\n\n${kommentar('node_modules/phaser/src/physics/matter-js/lib/license.js', 'Permission is hereby granted')}`,
    `Enthalten in Phaser: Earcut\n\n${kommentar('node_modules/phaser/src/geom/polygon/Earcut.js', 'ISC License')}`,
    `Enthalten in Phaser: Simplify.js\n\n${kommentar('node_modules/phaser/src/geom/polygon/Simplify.js', 'Copyright (c) 2017, Vladimir Agafonkin')}`,
  ];
  return {
    [LIZENZTEXTE.phaser]: `${phaser.join(trenner)}\n`,
    [LIZENZTEXTE.katex]: lies('node_modules/katex/LICENSE'),
    // Copyright-Vermerk aus den Namenstabellen der KaTeX-Schriftdateien; das Paket liefert selbst keinen OFL-Text mit.
    [LIZENZTEXTE.katexSchriften]: `Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)\nCopyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),\nwith Reserved Font Names beginning with KaTeX_ (KaTeX_Main, KaTeX_Math, KaTeX_AMS and others).\n\n${oflText}`,
    [LIZENZTEXTE.pressStart2P]: ofl,
  };
}

export function viteRechtsseiten(): Plugin {
  const dateien = (): Record<string, string> => ({ ...rechtsseiten(), ...lizenztexte() });
  return {
    name: 'gma-rechtsseiten',
    generateBundle() {
      for (const [fileName, source] of Object.entries(dateien())) this.emitFile({ type: 'asset', fileName, source });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? '').split('?')[0]!.slice(1);
        const inhalt = Object.entries(dateien()).find(([datei]) => datei === name)?.[1];
        if (inhalt === undefined) return next();
        res.setHeader('Content-Type', `${name.endsWith('.html') ? 'text/html' : 'text/plain'}; charset=utf-8`);
        res.end(inhalt);
      });
    },
  };
}
