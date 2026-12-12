import Phaser from 'phaser';
import { idlePose, teacherFigureShapes, type FigureShape } from '../characters/figure';
import type { TeacherLook } from '../characters/types';

/** Tiefe der Lehrkraftfiguren: über der Chunk-Ebene (0), unter Fahrzeug (5) und Spielfigur (10) – wie die übrigen Anbietergrafiken. */
export const TEACHER_FIGURE_DEPTH = 4;

/** Zeichnet Formen der vorläufigen Vektorfigur auf ein Phaser-Graphics (Ursprung = Objektposition). */
export function drawFigureShapes(g: Phaser.GameObjects.Graphics, shapes: readonly FigureShape[]): void {
  for (const s of shapes) {
    if (s.t === 'line') {
      g.lineStyle(s.width, s.color, 1);
      g.beginPath();
      s.pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();
      continue;
    }
    g.fillStyle(s.fill, s.alpha ?? 1);
    const stroke = 'stroke' in s ? s.stroke : undefined;
    if (stroke) g.lineStyle(stroke.width, stroke.color, 1);
    if (s.t === 'ellipse') g.fillEllipse(s.cx, s.cy, s.rx * 2, s.ry * 2);
    else if (s.t === 'rect') {
      g.fillRect(s.x, s.y, s.w, s.h);
      if (stroke) g.strokeRect(s.x, s.y, s.w, s.h);
    } else if (s.t === 'circle') {
      g.fillCircle(s.cx, s.cy, s.r);
      if (stroke) g.strokeCircle(s.cx, s.cy, s.r);
    } else {
      g.fillPoints(s.pts, true);
      if (stroke) g.strokePoints(s.pts, true);
    }
  }
}

/**
 * Lehrkraftfigur in der Welt (ZH-22): vorläufige Vektorgrafik (G8) mit deterministischer Ruhe-Animation.
 * Die Pose hängt allein von den Simulationsschritten ab (`update(steps)`); ohne neue Schritte (Pause, Dialog, Overlay) bleibt
 * die Zeichnung unverändert und wird nicht neu erzeugt. Kein Zeitgeber, keine Wanduhr, kein Zufall.
 */
export class TeacherFigure {
  readonly gfx: Phaser.GameObjects.Graphics;
  /** Zuletzt gezeichneter Posenindex (−1 vor der ersten Zeichnung). */
  poseIndex = -1;

  constructor(
    scene: Phaser.Scene,
    readonly id: string,
    private readonly look: TeacherLook,
    x: number,
    y: number,
  ) {
    this.gfx = scene.add.graphics();
    this.gfx.setPosition(x, y);
    this.gfx.setDepth(TEACHER_FIGURE_DEPTH);
    this.update(0);
  }

  /** Stellt die Pose für den Simulationsschritt `steps` ein; zeichnet nur bei einem Posenwechsel neu. */
  update(steps: number): void {
    const pose = idlePose(this.id, steps);
    if (pose.index === this.poseIndex) return;
    this.poseIndex = pose.index;
    this.gfx.clear();
    drawFigureShapes(this.gfx, teacherFigureShapes(this.look, pose));
  }
}
