import Phaser from 'phaser';
import { COLORS, PLAYER } from '../config';
import { CAR } from '../entities/vehicle';
import type { MapData } from '../world/types';

/** Zeichnet die statische Testkarte programmgesteuert (Platzhaltergrafik, einfache Flächen). */
export function drawWorld(g: Phaser.GameObjects.Graphics, map: MapData): void {
  const t = map.borderThickness;

  // Grünfläche inkl. Rand
  g.fillStyle(COLORS.hedge, 1);
  g.fillRect(-t, -t, map.width + 2 * t, map.height + 2 * t);
  g.fillStyle(COLORS.grass, 1);
  g.fillRect(0, 0, map.width, map.height);
  // dezente Rasenstreifen als Flächenstruktur
  g.fillStyle(COLORS.grassDark, 0.35);
  for (let y = 0; y < map.height; y += 64) g.fillRect(0, y, map.width, 32);

  g.fillStyle(COLORS.sidewalk, 1);
  for (const s of map.sidewalks) g.fillRect(s.x, s.y, s.w, s.h);

  g.fillStyle(COLORS.road, 1);
  for (const r of map.roads) g.fillRect(r.x, r.y, r.w, r.h);

  // Mittellinien (gestrichelt)
  g.fillStyle(COLORS.roadMarking, 1);
  for (const r of map.roads) {
    if (r.horizontal) {
      const y = r.y + r.h / 2 - 2;
      for (let x = r.x; x < r.x + r.w; x += 48) g.fillRect(x, y, 24, 4);
    } else {
      const x = r.x + r.w / 2 - 2;
      for (let y = r.y; y < r.y + r.h; y += 48) g.fillRect(x, y, 4, 24);
    }
  }

  // Hindernisse
  for (const o of map.obstacles) {
    if (o.kind === 'water') {
      g.fillStyle(COLORS.water, 1);
      g.fillRect(o.x, o.y, o.w, o.h);
      g.lineStyle(2, 0xffffff, 0.6);
      g.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
    } else if (o.kind === 'tree') {
      g.fillStyle(COLORS.trunk, 1);
      g.fillRect(o.x + o.w / 2 - 3, o.y + o.h / 2 - 3, 6, 6);
      g.fillStyle(COLORS.tree, 1);
      g.fillCircle(o.x + o.w / 2, o.y + o.h / 2, o.w / 2);
      g.lineStyle(2, COLORS.hedge, 1);
      g.strokeCircle(o.x + o.w / 2, o.y + o.h / 2, o.w / 2);
    } else {
      g.fillStyle(COLORS.trunk, 1);
      g.fillRect(o.x, o.y, o.w, o.h);
    }
  }

  // Gebäude (Draufsicht: Dach mit First)
  for (const b of map.buildings) {
    g.fillStyle(COLORS.wall, 1);
    g.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
    g.fillStyle(COLORS.roof, 1);
    g.fillRect(b.x, b.y, b.w, b.h);
    g.fillStyle(COLORS.roofDark, 1);
    if (b.w >= b.h) g.fillRect(b.x + 4, b.y + b.h / 2 - 2, b.w - 8, 4);
    else g.fillRect(b.x + b.w / 2 - 2, b.y + 4, 4, b.h - 8);
  }
}

export function createPlayerGraphic(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.player, 1);
  g.fillCircle(0, 0, PLAYER.radius);
  g.lineStyle(2, COLORS.playerOutline, 1);
  g.strokeCircle(0, 0, PLAYER.radius);
  g.fillStyle(COLORS.playerOutline, 1);
  g.fillTriangle(PLAYER.radius + 3, 0, PLAYER.radius - 3, -4, PLAYER.radius - 3, 4);
  g.setDepth(10);
  return g;
}

export function createVehicleGraphic(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const l = CAR.length;
  const w = CAR.width;
  g.fillStyle(COLORS.vehicle, 1);
  g.fillRoundedRect(-l / 2, -w / 2, l, w, 5);
  g.lineStyle(2, COLORS.vehicleDark, 1);
  g.strokeRoundedRect(-l / 2, -w / 2, l, w, 5);
  g.fillStyle(COLORS.vehicleDark, 1);
  g.fillRect(-10, -w / 2 + 3, 14, w - 6);
  g.fillStyle(COLORS.glass, 1);
  g.fillRect(5, -w / 2 + 3, 6, w - 6);
  g.setDepth(5);
  return g;
}
