// ST-2: Hinweis, wenn das Spiel stehen bleibt. Ein Fehler in der Bildschleife oder ein verlorener WebGL-Kontext, den das
// Gerät nicht zurückgibt, hinterließ bisher ein eingefrorenes Bild ohne Meldung. Jetzt erscheint der Spielstandscode mit einer
// Taste zum Neuladen. Läuft das Spiel von selbst weiter, verschwindet der Hinweis wieder. Es wird nichts übertragen.

import './stillstand.css';
import type Phaser from 'phaser';
import { encodeProgress, type ProgressStore } from '../progress';

export const PRUEFABSTAND_MS = 2000;
/** Aufeinanderfolgende Prüfungen ohne neues Bild, bis der Hinweis erscheint (rund 4 bis 6 Sekunden). */
export const PRUEFUNGEN = 2;

export interface Bildlage {
  /** Bildschleife soll laufen (schläft in der Weltenauswahl). */
  readonly laeuft: boolean;
  /** Seite im Vordergrund (im Hintergrund hält der Browser die Bilder an). */
  readonly sichtbar: boolean;
  /** Fortlaufende Bildnummer. */
  readonly bild: number;
  readonly kontextWeg: boolean;
}

/** Reine Entscheidung, ohne DOM und Phaser. */
export class Stillstandspruefung {
  private bild = -1;
  private ohneBild = 0;

  /** true, solange das Spiel als stehen geblieben gilt. */
  pruefe(l: Bildlage): boolean {
    if (!l.laeuft || !l.sichtbar) {
      this.ohneBild = 0;
      this.bild = -1;
      return false;
    }
    this.ohneBild = l.kontextWeg || l.bild === this.bild ? this.ohneBild + 1 : 0;
    this.bild = l.bild;
    return this.ohneBild >= PRUEFUNGEN;
  }
}

/** Überwacht eine Spielinstanz. Liefert die Funktion zum Beenden. */
export function stillstandUeberwachen(game: Phaser.Game, progress: ProgressStore, neuLaden: () => void = () => window.location.reload()): () => void {
  const pruefung = new Stillstandspruefung();
  let hinweis: HTMLElement | null = null;
  let vorherFokus: Element | null = null;
  const schliessen = (): void => {
    if (!hinweis) return;
    hinweis.remove();
    hinweis = null;
    if (vorherFokus instanceof HTMLElement) vorherFokus.focus({ preventScroll: true });
  };
  const timer = window.setInterval(() => {
    const steht = pruefung.pruefe({
      laeuft: game.loop.running,
      sichtbar: !document.hidden,
      bild: game.loop.frame,
      kontextWeg: (game.renderer as Partial<Phaser.Renderer.WebGL.WebGLRenderer>).contextLost === true,
    });
    if (!steht) schliessen();
    else if (!hinweis) {
      vorherFokus = document.activeElement;
      hinweis = anzeigen(progress, neuLaden);
    }
  }, PRUEFABSTAND_MS);
  return () => {
    window.clearInterval(timer);
    schliessen();
  };
}

function anzeigen(progress: ProgressStore, neuLaden: () => void): HTMLElement {
  const root = document.createElement('div');
  root.className = 'stillstand';
  root.dataset['testid'] = 'stillstand';
  root.setAttribute('role', 'alertdialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'stillstand-titel');
  root.setAttribute('aria-describedby', 'stillstand-text');
  root.innerHTML = `
    <div class="menu-panel">
      <h2 id="stillstand-titel">Das Spiel ist stehen geblieben</h2>
      <p id="stillstand-text">Dein Fortschritt ist nicht weg. Schreib dir zur Sicherheit diesen Code auf und lade das Spiel dann neu. Ein angefangener Auftrag beginnt von vorn.</p>
      <p class="save-code" data-testid="stillstand-code"></p>
      <button type="button" class="menu-resume" data-testid="stillstand-neu">Neu laden</button>
    </div>`;
  root.querySelector('[data-testid="stillstand-code"]')!.textContent = encodeProgress(progress.state);
  const knopf = root.querySelector<HTMLButtonElement>('[data-testid="stillstand-neu"]')!;
  knopf.addEventListener('click', neuLaden);
  root.addEventListener('keydown', (e) => e.stopPropagation());
  document.body.append(root);
  knopf.focus({ preventScroll: true });
  return root;
}
