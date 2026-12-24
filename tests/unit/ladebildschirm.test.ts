// LB-1: Ladeskript im gebauten index.html und Balkenanteile beim Betreten einer Welt.
import { describe, expect, it } from 'vitest';
import { ladeskript, ladeskriptEinsetzen } from '../../scripts/viteLadeanzeige';
import { bilderAnteil, WELT_SCHRITTE } from '../../src/ui/ladebildschirm';

const SEITE = `<head>
    <script type="module" crossorigin src="./assets/index-a.js"></script>
    <link rel="modulepreload" crossorigin href="./assets/teil-b.js">
    <link rel="stylesheet" crossorigin href="./assets/index-c.css">
</head>`;

describe('Ladeskript', () => {
  it('ersetzt Modul und Vorablade-Verweise, vor dem Stylesheet, mit den Größen aus dem Build', () => {
    const html = ladeskriptEinsetzen(SEITE, (url) => (url.includes('index') ? 300 : 100));
    expect(html).not.toMatch(/type="module"|modulepreload/);
    expect(html).toContain('[{"url":"./assets/index-a.js","bytes":300},{"url":"./assets/teil-b.js","bytes":100}]');
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('rel="stylesheet"'));
  });
  it('bricht den Build ab, wenn das Modul-Skript fehlt', () => {
    expect(() => ladeskriptEinsetzen('<head></head>', () => 1)).toThrow('nicht gefunden');
  });
  it('ist gültiges JavaScript und kann den Skriptblock nicht vorzeitig schließen', () => {
    const js = ladeskript([{ url: './</script>.js', bytes: 1 }]);
    expect(js).not.toContain('</script>');
    expect(() => new Function(js)).not.toThrow();
  });
});

describe('Balkenanteile beim Betreten einer Welt', () => {
  it('steigen mit jedem Schritt; die Bilder füllen den Bereich dazwischen', () => {
    const s = WELT_SCHRITTE;
    expect([0, s.begonnen, s.karte, s.bilder, s.fertig]).toEqual([0, s.begonnen, s.karte, s.bilder, s.fertig].sort((a, b) => a - b));
    expect(bilderAnteil(0)).toBeCloseTo(s.karte);
    expect(bilderAnteil(1)).toBeCloseTo(s.bilder);
    expect(bilderAnteil(7)).toBeCloseTo(s.bilder);
  });
});
