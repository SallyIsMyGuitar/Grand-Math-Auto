/**
 * LB-1 – Vite-Plugin: echter Ladefortschritt vor dem Start. Das Programm ist die mit Abstand größte Datei (rund 3,5 MB, etwa
 * 1 MB übertragen); bis es da war, blieb der Bildschirm leer. Statt des Modul-Skripts steht im Build ein kurzes Skript, das die
 * Programmdateien über `fetch` lädt, den Balken nach den empfangenen Bytes füllt und danach das Modul startet. Das Modul kommt
 * dann aus dem Browser-Cache. Scheitert `fetch`, lädt der Browser das Modul wie bisher selbst.
 * Die Größen stammen aus dem Build, weil `Content-Length` bei komprimierter Übertragung nicht zu den gelesenen Bytes passt.
 * Der Entwicklungsserver bleibt unverändert.
 */
import type { Plugin } from 'vite';

export interface Programmdatei {
  readonly url: string;
  readonly bytes: number;
}

/** Anteil des Balkens für die Übertragung; der Rest steht für das Starten des Programms. */
export const ANTEIL_UEBERTRAGUNG = 0.9;

/** Klassisches Skript für den Seitenkopf. `dateien[0]` ist das Startmodul. */
export function ladeskript(dateien: readonly Programmdatei[]): string {
  return `(function () {
  var dateien = ${JSON.stringify(dateien).replace(/</g, '\\u003c')};
  var gesamt = 0, geladen = 0;
  dateien.forEach(function (d) { gesamt += d.bytes; });
  function zeigen() {
    var el = document.getElementById('laden');
    if (!el || !gesamt) return;
    var anteil = Math.min(1, geladen / gesamt) * ${ANTEIL_UEBERTRAGUNG};
    var prozent = Math.round(anteil * 100);
    el.style.setProperty('--laden-anteil', String(anteil));
    el.querySelector('[data-laden="prozent"]').textContent = prozent + ' %';
    el.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', String(prozent));
  }
  function gescheitert() {
    var el = document.getElementById('laden');
    if (!el) return;
    el.dataset.fehler = '';
    el.querySelector('[data-laden="text"]').textContent = 'Das Spiel konnte nicht geladen werden. Prüfe die Internetverbindung.';
    var knopf = el.querySelector('[data-laden="neu"]');
    knopf.hidden = false;
    knopf.onclick = function () { location.reload(); };
  }
  function starten() {
    var s = document.createElement('script');
    s.type = 'module';
    s.crossOrigin = '';
    s.src = dateien[0].url;
    s.onerror = gescheitert;
    document.head.appendChild(s);
  }
  function lesen(d) {
    return fetch(d.url).then(function (r) {
      if (!r.ok || !r.body) return;
      var leser = r.body.getReader();
      return (function weiter() {
        return leser.read().then(function (t) {
          if (t.done) return;
          geladen += t.value.length;
          zeigen();
          return weiter();
        });
      })();
    });
  }
  document.addEventListener('DOMContentLoaded', zeigen);
  Promise.all(dateien.map(lesen)).then(starten, starten);
})();`;
}

/** Ersetzt Modul-Skript und Vorablade-Verweise des gebauten `index.html` durch das Ladeskript. */
export function ladeskriptEinsetzen(html: string, groesse: (url: string) => number): string {
  const modul = /[ \t]*<script type="module"[^>]*\ssrc="([^"]+)"[^>]*><\/script>\n?/;
  const start = html.match(modul)?.[1];
  if (!start) throw new Error('Ladeanzeige: Modul-Skript in index.html nicht gefunden');
  const vorab = /[ \t]*<link rel="modulepreload"[^>]*\shref="([^"]+)"[^>]*>\n?/g;
  const urls = [start, ...[...html.matchAll(vorab)].map((m) => m[1]!)];
  const skript = `    <script>${ladeskript(urls.map((url) => ({ url, bytes: groesse(url) })))}</script>\n`;
  // Vor dem Stylesheet: Ein Skript dahinter würde erst nach dessen Übertragung laufen.
  return html.replace(vorab, '').replace(modul, () => skript);
}

export function viteLadeanzeige(): Plugin {
  return {
    name: 'gma-ladeanzeige',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle || !ctx.path.endsWith('/index.html')) return html;
        return ladeskriptEinsetzen(html, (url) => {
          const datei = bundle[url.replace(/^\.?\//, '')];
          if (datei?.type !== 'chunk') throw new Error(`Ladeanzeige: ${url} fehlt im Build`);
          return Buffer.byteLength(datei.code);
        });
      },
    },
  };
}
